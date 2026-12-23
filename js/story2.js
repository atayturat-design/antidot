// Катсцены: кем был каждый босс, тайна Зарубина, и выборы, которые теперь возвращаются в финале.
(()=>{
SET.memory=[1000,900];
const stage=new THREE.Group();stage.position.set(1000,0,900);stage.visible=false;scene.add(stage);
const basic=(color,o={})=>new THREE.MeshBasicMaterial({color,fog:false,...o});
const floor=new THREE.Mesh(new THREE.CircleGeometry(9,48).rotateX(-Math.PI/2),basic(0x6a4c2c));floor.position.y=.01;stage.add(floor);
const beam=new THREE.Mesh(new THREE.ConeGeometry(3.4,9,24,1,true),basic(0xffe0a0,{transparent:true,opacity:.09,depthWrite:false,side:THREE.DoubleSide}));beam.position.y=4.5;stage.add(beam);
const back=new THREE.Mesh(new THREE.CylinderGeometry(11,11,8,40,1,true),basic(0x1c130a,{side:THREE.BackSide}));back.position.y=4;stage.add(back);
const props=new THREE.Group();stage.add(props);
const box=(x,y,z,sx,sy,sz,c=0x140c06)=>{const q=new THREE.Mesh(cube,basic(c));q.position.set(x,y,z);q.scale.set(sx,sy,sz);props.add(q);return q};
const SETS={
 alpha(){for(const x of[-3,3]){box(x,2,-3,.4,4,.4);for(let i=0;i<3;i++)box(x,2.6+i*.8,-3,2-i*.5,.3,.3)}},
 butcher(){box(0,.55,-1.2,3,1.1,.9);for(let i=-2;i<=2;i++){box(i*.8,3,-2.4,.04,1.6,.04);box(i*.8,2,-2.4,.3,.7,.25,0x4a0a10)}},
 driver(){box(0,1.6,-3,5,3.2,.3);for(const x of[-1.5,0,1.5])box(x,2.1,-2.8,1.1,.9,.05,0xffd880);box(0,.5,-1.6,1.6,1,.4)},
 chief(){box(-2,.5,-1.6,1.1,.3,2.2);box(-2,.75,-1.6,1,.2,1.6,0xb0a890);box(2,1,-2,1.6,2,.5);for(let i=0;i<4;i++)box(1.5+i*.33,2.15,-2,.18,.3,.18,0x9ab870)},
 boss(){box(-2,.5,-1.8,1,.3,1.8);box(-2,.8,-1.8,.9,.3,1.2,0x70a8a0);box(1.8,.4,-1,.5,.5,.5,0x8a3020);box(2.3,.25,-.7,.3,.3,.3,0x305a8a)},
 lab(){box(-2.2,.55,-1.8,1.2,.3,2.2);box(-2.2,.8,-1.8,1.1,.2,1.6,0xb0b8c0);box(1.8,.8,-2,2.2,1.6,.7);for(let i=0;i<6;i++)box(1+i*.32,1.85,-2,.14,.45,.14,i===5?0x60ff90:0x9ab0b8)}};
const set=k=>{while(props.children.length)props.remove(props.children[0]);SETS[k]?.()};
const Man=new Actor(false),Kid=new Actor(true),Boy=new Actor(false),CAST=[Man,Kid,Boy];Kid.g.scale.setScalar(.68);Boy.g.scale.setScalar(.64);for(const x of CAST){x.m.g.userData.ribbon.visible=false;if(x.m.gun)x.m.gun.visible=false}
const extras=()=>{for(const x of CAST)x.hide()};
const framePrev=Cine.frame.bind(Cine);Cine.frame=function(dt){framePrev(dt);if(!this.on)return;for(const x of CAST)if(x.g.visible)x.update(dt)};
const nextPrev=Cine.next.bind(Cine);Cine.next=function(){const s=this.shots[this.i+1];if(s){stage.visible=s.at==='memory';if(s.at){extras();Cine.clearProps()}}nextPrev()};
const stopPrev=Cine.stop.bind(Cine);Cine.stop=function(){stage.visible=false;extras();stopPrev()};

// общие кадры «воспоминания»
const C1=[2.6,1.7,3.6,0,1.1,-.6,1.4,1.55,2.8,0,1.15,-.6],C2=[-.9,1.6,1.6,0,1.35,-.4,-.6,1.55,1.3,0,1.35,-.4];
const mem=(k,text,who,line,pose='idle',pose2='sad',P=DOMAIN.who?.[k]||(k==='boss'?Boy:Man))=>[
 {at:'memory',th:'memory',fade:'in',mus:'sad',d:6.5,c:C1,f:40,t:text,on(){Girl.hide();Hero.hide();set(k);P.at(0,-.5,0,pose)}},
 {who,t:line,c:C2,f:34,on(){P.pose(pose2,3)},fade:'out'}];

// ---- кем был босс ----
const BIO={
 alpha:['Игнат двадцать лет был здесь лесником. «Прививку от простуды» сделал, чтобы не заразить внучку.','Если что-то пойдёт не так — собаки знают, что делать. К дому никого не пускать.','H','Это не зверь рычит. Это человек зовёт собак.'],
 butcher:['Борис держал мясную лавку. Когда закрылись магазины, раздавал всё соседям даром.','Доктор сказал: кто уколется, тот не заболеет. Колите меня первым, потом детей.','V','Осторожнее. Он всё ещё думает, что за спиной — голодные люди.'],
 driver:['Семён вывозил людей из города последним поездом. На третьей станции в вагоне закричали.','Двери не открою. Пусть лучше со мной, чем наружу.','H','Он до сих пор не пускает никого к выходу.'],
 chief:['Главврач первым понял, что в ампулах не прививка. Он пошёл к Зарубину и не вернулся прежним.','Уничтожьте партию. Всю. А если я изменюсь — заприте дверь и не слушайте меня.','V','Он просил меня запереть его. Я заперла. Простите нас обоих.'],
 boss:['Семь лет. Любил красную машинку и боялся уколов.','Мам, а после этого я правда никогда не заболею?','V','Не стреляйте ему в лицо. Пожалуйста. Просто… сделайте это быстро.'],
 zarubin:['','','','']};
const CAM=(x,z)=>[[x+3.4,.7,z+5.6,x,1.9,z,x+1.6,1,z+4,x,2.1,z],[x-1.4,2.1,z+3.2,x,2,z,x-1,2,z+2.6,x,2.1,z]];
function bossShots(k,[x,z]){const v=BOSS[k],[c1,c2]=CAM(x,z),th='b_'+k;
 const enter={at:'world',th,fade:'in',mus:'boss',d:4.2,c:c1,f:46,sfx:v.human?'cast':'growl',t:'',on(){Girl.hide();Hero.hide();const p=Cine.prop(k,x,z-1.4,0);p.v=.35},big:v.n,small:NAMES[v.who]};
 if(k==='zarubin')return[enter,
  {at:'memory',th:'memory',fade:'in',mus:'sad',d:7,c:C1,f:40,t:'Пять лет назад дочь Зарубина умерла за одну ночь. Обычная инфекция. Он был лучшим вирусологом города и не успел.',on(){set('lab');Man.at(.3,-.5,.3,'sad');Kid.at(-.9,-.7,.6,'idle')}},
  {who:'K',t:'Пап, ты же врач. Ты всё починишь, да?',c:[.4,1.2,1.4,-.7,.85,-.7,.1,1.15,1.1,-.7,.85,-.7],f:34},
  {who:'Z',t:'Я сделал так, чтобы тело не могло умереть. Забыл только спросить, что останется от человека.',c:C2,f:34,on(){Kid.hide();Man.at(0,-.5,0,'clutch')},fade:'out'},
  {at:'world',th,fade:'in',who:'Z',t:'Сыворотка кончилась, и я вколол вирус себе. А вы всё тот же. Здравствуй, семнадцатый.',c:c2,f:34,mus:'boss',on(){Cine.prop(k,x,z,0)}},
  {who:'H',t:'У меня есть имя. И меня ждут дома.',c:c1,f:46,on(){Cine.prop(k,x,z,0)},fade:'out'}];
 const[story,line,who,after]=BIO[k];
 return[enter,...mem(k,story,v.who,line),{at:'world',th,fade:'in',who,t:after,mus:'boss',c:c2,f:36,on(){Cine.prop(k,x,z,0)},fade:'out'}]}
let wait=null;
function playBoss(){const{k,at}=wait;wait=null;const hidden=foes.map(e=>[e.m.g,e.m.g.visible]);for(const[g]of hidden)g.visible=false;S.flat=true;levelG.scale.y=.035;input.fire=false;input.x=input.y=0;$('chat').hidden=true;const rainy=rain.visible;
 Cine.start(bossShots(k,at),()=>{for(const[g,v]of hidden)g.visible=v;S.flat=false;setMode('play');applyTheme(levelTheme());rain.visible=rainy;S.inv=1.5;Music.play('boss')})}
const stepPrev=startStep;startStep=function(i,again){wait=null;stepPrev(i,again);const s=cur();if(!again&&!S.surv&&s.t==='kill'&&BOSS[s.kind])wait={k:s.kind,at:s.at}};
const updPrev=update;update=function(dt){if(wait&&S.mode==='play'&&!S.fin&&!(S.castT>0)&&!DOMAIN.active()&&!S.clash){playBoss();return}updPrev(dt)};
DOMAIN.bossShots=bossShots;DOMAIN.BIO=BIO;DOMAIN.SETS=SETS;DOMAIN.box=box;DOMAIN.crew=CAST;DOMAIN.actors={Man,Kid,Boy,set,C1,C2};

// ---- тайна клиники: перед лабораторией ----
const gatePrev=SCENES.gate;SCENES.gate=()=>[
 {at:'memory',th:'memory',fade:'in',mus:'sad',d:6.5,c:C1,f:40,sfx:'radio',t:'В кабинете главврача щёлкает диктофон. Голос Зарубина.',on(){Girl.hide();Hero.hide();set('lab');Man.at(1,-.6,-.6,'idle')}},
 {who:'Z',t:'Пациент семнадцать. Три недели после инъекции. Изменений нет. Кровь убивает вирус.',c:C2,f:34,on(){Man.at(0,-.5,0,'show')}},
 {who:'Z',t:'Сыворотка из его крови держится в людях сутки. С ней они быстрее, сильнее… и раскрывают территории, как он. Набираю охрану. Назову их «Чистыми».',c:C2,f:32},
 {who:'Z',t:'Память ему сотрите. Пусть живёт. Когда понадобится — он сам придёт.',c:[1,1.55,1.5,0,1.35,-.4,.7,1.5,1.2,0,1.35,-.4],f:30,on(){Man.pose('idle',3)}},
 {who:'H',t:'Той зимой я три недели «болел гриппом» и ничего не помню. Значит, всё, что я умею, — это болезнь, которая во мне проиграла.',c:[.8,1.6,1.7,0,1.45,0,.5,1.55,1.3,0,1.45,0],f:34,on(){Man.hide();Hero.at(0,0,0,'sad')},fade:'out'},
 ...gatePrev()];

// ---- финал: исповедь Зарубина и то, что дали ваши выборы ----
const finalePrev=SCENES.finale;SCENES.finale=()=>[
 {at:'memory',th:'memory',fade:'in',mus:'sad',who:'Z',t:'Двери клиники открыл я. Пятидесяти было мало. Я искал второго такого, как вы, и отдал за это город. Убейте или оставьте — формулу знаю только я.',d:9,c:[1.6,1.9,2,0,.6,-.5,1,1.6,1.5,0,.6,-.5],f:40,on(){Girl.hide();set('lab');Man.at(0,-.5,0,'slump');Hero.at(1.4,.3,-2,'guard')}},
 {at:'memory',th:'memory',who:'H',t:'…',c:[-1.6,1.5,1.6,.7,1,-.1,-1.2,1.45,1.3,.7,1,-.1],f:38,on(){set('lab');Girl.hide();Man.at(0,-.5,0,'slump');Hero.at(1.4,.3,-2,'guard')},
  choice:[['Оставить ему жизнь','Ответы важнее мести. Он расскажет, как сделать лекарство.',()=>{meta.flags.spare=1;meta.flags.kind=(meta.flags.kind||0)+1;save();return after(true)}],['Уйти молча','Он это заслужил. Дома ждут.',()=>{meta.flags.spare=0;save();return after(false)}]]}];
const after=spare=>[
 {at:'memory',who:'Z',t:spare?'Пишите. Семнадцать кубиков крови на литр раствора… и простите, если сможете.':'Подождите… без меня вы не успеете… Подождите!',c:C2,f:34,on(){set('lab');Hero.hide();Man.at(0,-.5,0,'slump')},fade:'out'},
 ...(meta.flags.helped?[{at:'memory',th:'memory',fade:'in',who:'R',t:'Это тот, с обочины. У вашего дома собрались мертвецы — я увожу их. Вы мне тогда помогли.',c:C1,f:40,on(){set('');Hero.hide();Man.at(0,-.5,0,'reach')},fade:'out'}]:[]),
 ...(meta.flags.men?[{at:'memory',th:'memory',fade:'in',who:'R',t:'Говорит мост. Мы люди Громова. Дорога к озеру чистая, держим её до утра. Это вам за совет.',c:C1,f:40,on(){set('');Hero.hide();Man.at(0,-.5,0,'guard')},fade:'out'}]:[]),
 ...(meta.flags.sab?[{at:'memory',th:'memory',fade:'in',who:'B',t:'Семнадцатый… У твоего дома было ещё девять. Теперь ни одного. Мы в расчёте.',c:C1,f:40,on(){set('');Hero.hide();Man.at(0,-.5,0,'slump')},fade:'out'}]:[]),
 ...addTape(finalePrev())];
const epilogue=()=>{const f=meta.flags,l=[];
 if(f.kid)l.push('Тимка живёт у озера. Всем рассказывает, как вышел из метро за руку с человеком в красной ленте.');
 if(f.men)l.push('Люди Громова сняли белые повязки. Мост открыт для всех.');
 if(f.cell)l.push('Женщина из двадцать третьей палаты вспомнила своё имя. Её зовут Рита.');
 if(f.sab)l.push('Саблин дожил до полудня. Говорят, он смотрел на солнце и улыбался.');
 if(f.train)l.push('Люди из запертого вагона дошли до озера. Они первыми поставили там палатки.');
 if(f.file)l.push('Папку Зарубина прочитали по рации от первой строки до последней. Город узнал, кто это сделал.');
 if(f.spare)l.push('Зарубин диктует формулу из запертой палаты. Выходить он не просит.');
 l.push(f.vera?'Вера выбралась из изолятора. Подавители ещё действуют, и она ищет лекарство для себя.':'Изолятор Веры никто не открыл. От неё остались только записи.');
 return l.map((t,i)=>({at:'memory',th:'memory',fade:i?undefined:'in',mus:'sad',t,c:C1,f:40,on(){set('lab');Girl.hide();Hero.hide()}}))};
for(const k of['endA','endB','endC']){const prev=SCENES[k];SCENES[k]=()=>{let shots=prev();
 if(!meta.flags.vera)shots=shots.map(s=>s.who!=='V'?s:{...s,who:'R',t:'Запись Веры: «'+s.t+'»'}).map(s=>s.who==='G'&&/Мне нужен рецепт/.test(s.t||'')?{...s,t:'Вера не отвечает. Но записи остались. Я найду рецепт — у меня есть время до следующего рассвета.'}:s);
 const last=shots.length-1;return[...shots.slice(0,last),...epilogue(),{at:'world',th:'dawn',...shots[last]}]}}
})();
