// Девять глав: мост, архив, горящий город, отряд «Чистые» в сюжете, новые выборы и новые враги по главам.
(()=>{
const{basic,clear}=HZ,D3=DOMAIN,{Man,Kid,Boy,set,C1,C2}=D3.actors,PI_=Math.PI;
Object.assign(TH,{bridge:{c:[0x7f9fae,0x14222c,0xf0f6ea,0x3a525e,0xff2a1c],d:.024},archive:{c:[0xb8ccca,0x18282e,0xffffff,0x6a8488,0xff2a1c],d:.03},burn:{c:[0xf08a3a,0x2c0c08,0xfff0b0,0x6a2814,0xfff0d0],d:.026}});

// ---- преграда, которая открывается после своего шага ----
let gate=null,gateT=0;
function setGate(open,now){if(!gate)return;gate.open=open;gate.sol.on=!open;NAV.build();if(now){gateT=open?1:0;gate.move(gateT)}}
const wallOf=(x,z,hx,hz)=>{const o={x,z,hx,hz,top:99,on:true};SOL.push(o);return o};

// ---- мост ----
const water=new THREE.MeshBasicMaterial({color:0x2c4650,fog:true});
function buildBridge(){seed=41;begin({x:8.4,z0:-64,z1:62});
 const w=new THREE.Mesh(new THREE.PlaneGeometry(400,400).rotateX(-PI_/2),water);w.position.y=.015;w.userData.own=true;levelG.add(w);
 const deck=new THREE.Mesh(new THREE.BoxGeometry(18.6,.06,170),M.path);deck.position.y=.03;deck.userData.own=true;levelG.add(deck);
 for(let z=-84;z<84;z+=4){for(const s of[-1,1]){box('metal',s*9.1,.6,z,.12,1.2,.12);box('metal',s*9.1,1.15,z+2,.1,.1,4);box('metal',s*9.1,.65,z+2,.06,.06,4)}if(z%8===0)box('white',0,.075,z,.16,.02,2.4)}
 for(const z of[34,-28])for(const s of[-1,1]){box('metal',s*9.9,11,z,1.1,22,1.4);box('metal',0,19,z,20,.9,.9);for(const k of[-1,1])for(let i=1;i<6;i++){const l=i*5.4,h=20-i*.4,len=Math.hypot(l,h);box('metal',s*9.5,h/2+.6,z+k*l/2,.09,len,.09,0,-k*Math.atan2(l,h))}lampGlow(s*9.9,22.4,z,4,0xff4030,.9)}
 for(const[x,z,r]of[[-4,48,.3],[4.6,40,2.8],[-5,26,.1],[3.4,-14,1.2],[-4.6,-24,.4],[5,-52,2.6]])car('metal',x,z,r);
 for(const q of[[4,30,5,.8,1.3],[-4.4,14,5,.8,1.3],[-4,-32,4.5,.8,1.3],[4.4,-36,4.5,.8,1.3],[-4.4,-46,4.5,.8,1.3],[4.6,-44,.8,3,1.3]])wall(...q);
 for(const[x,z]of[[6.8,46],[-7,36],[7,20],[-7,-10],[6.8,-24],[-7,-40],[7,-48]])barrel(x,z);for(const[x,z]of[[-7,52],[7,34],[-6.6,6],[6.6,-18],[-7,-54]])crate(x,z);
 for(let z=54,i=0;z>-66;z-=15,i++)lamp(i%2?8.3:-8.3,z,i%3!==2);
 // пульт подъёмного пролёта
 box('metal',6.6,.7,10.6,1.2,1.4,.6);solid(6.6,10.6,.6,.3,1.4);lampGlow(6.6,1.7,10.4,2.4,0x9affc0);
 for(let i=0;i<9;i++){const h=9+sr()*20;box('wall',-60+i*15,h/2,-118,9,h,8);if(sr()<.7)box('win',-60+i*15,h*.6,-113.9,1,1.2,.1)}
 finish();
 const leaf=new THREE.Group();leaf.position.set(0,.05,-3);const m=mk(leaf,cube,M.metal,0,0,-5.5,18.4,.5,11);for(let i=-3;i<4;i++)mk(leaf,cube,M.wood,i*2.6,-.3,-5.5,.3,.3,11);mk(leaf,cube,M.white,0,.27,-5.5,.16,.02,9);levelG.add(leaf);m.userData.keep=true;
 gate={lvl:'bridge',step:2,sol:wallOf(0,-4,9,1.4),move:u=>{leaf.rotation.x=1.15*(1-u);leaf.position.y=u>.98?-.24:.05}};gateT=0;gate.move(0)}

// ---- архив: белые палаты под лабораторией ----
const labelTex={};function label(t,x,y,z,s,ry=0,c='#ff2a3a'){const q=document.createElement('canvas');q.width=128;q.height=64;const k=q.getContext('2d');k.fillStyle=c;k.font='bold 54px sans-serif';k.textAlign='center';k.fillText(t,64,52);const m=new THREE.Mesh(new THREE.PlaneGeometry(s*2,s),new THREE.MeshBasicMaterial({map:labelTex[t+c]||(labelTex[t+c]=new THREE.CanvasTexture(q)),transparent:true,fog:false,side:THREE.DoubleSide}));m.position.set(x,y,z);m.rotation.y=ry;m.userData.own=true;levelG.add(m)}
function buildArchive(){seed=87;begin({x:15,z0:-52,z1:42});ribbon(()=>0,-52,42,14.8);
 for(const s of[-1,1])for(let z=42;z>-56;z-=6){box('wall',s*15.8,2.6,z,.6,5.2,6);box('white',s*15.4,3.6,z,.05,.12,4.4)}for(const z of[43,-53.5])for(const s of[-1,1])box('wall',s*9.5,2.6,z,13,5.2,.6);
 for(let z=38;z>-52;z-=9){box('metal',0,5.4,z,32,.3,.3);lampGlow(z%18?-4:4,5,z,5,0xe8fffa,.55)}
 // палаты по бокам
 for(const z of[30,18,-2,-14])for(const s of[-1,1]){const x=s*11.6;wall(x,z+4.5,6.4,.35,3.2);box('glass',s*8.4,1.5,z+2.6,.08,3,1.6);
  box('metal',x+s*1.4,.5,z+1.4,1.1,.14,2.2);box('white',x+s*1.4,.66,z+1.4,1,.14,2);box('metal',x+s*1.4,1,z+2.5,1.1,.9,.06);solid(x+s*1.4,z+1.4,.55,1.1,.8);label(String(s>0?17+(18-z)/4|0:21+(30-z)/6|0),s*8.35,3.5,z+4.2,.7,s>0?-PI_/2:PI_/2,s>0&&z===18?'#ff2a3a':'#2a5a60')}
 // стеллажи архива
 for(const[x,z,ry]of[[-4,24,0],[4,10,0],[-4.4,6,1],[4.6,-8,1],[-3.6,-18,0],[8,-28,0],[-8,-28,0],[4,-40,1],[-6,-40,1]]){const w_=ry?4.6:1,d_=ry?1:5;box('wood',x,1.4,z,w_,2.8,d_);for(let i=0;i<3;i++)box('white',x,.7+i*.8,z,w_+.06,.34,d_*.86);solid(x,z,w_/2,d_/2,2.8)}
 for(const[x,z]of[[1,32],[-7,12],[7,-4],[0,-24],[-11,-34],[11,-36]])barrel(x,z);for(const[x,z]of[[6,34],[-6,-6],[2,-30],[12,-44]])crate(x,z);
 box('metal',0,2,-53,5,4,.4);lampGlow(0,3,-52.4,6,0x8affc0,.7);finish()}

// ---- горящий квартал ----
let fires=[];
function buildBurn(){seed=66;begin({x:12.5,z0:-66,z1:62});ribbon(()=>0,-80,80,7);
 for(const s of[-1,1])for(let z=70;z>-84;){const d=8+sr()*6,h=7+sr()*15;building(s*18,z-d/2,10,d,h,s);if(sr()<.75)lampGlow(s*13,h*(.4+sr()*.5),z-d/2,7+sr()*5,0xff8020,.5);z-=d+(sr()<.3?3:.2)}
 for(const[x,z,r]of[[-4,44,.5],[5,30,1.9],[-6,-8,.2],[6,-26,2.4],[-5,-52,1.3]])car('metal',x,z,r);
 for(const q of[[-8,36,6,.7,1.4],[8,16,6,.7,1.4],[-7,8,.7,5,1.6],[7,-18,5,.7,1.3],[-8,-30,5,.7,1.6],[9,-44,5,.7,1.4]])wall(...q);
 for(const[x,z]of[[8,42],[-9,22],[9,4],[-9,-20],[9,-34],[-9,-46]])barrel(x,z);for(const[x,z]of[[-9,50],[9,24],[-3,-22],[9,-56]])crate(x,z);
 for(let z=52,i=0;z>-66;z-=17,i++)lamp(i%2?9.5:-9.5,z,false);
 // арка: огонь стоит стеной, пока не собьёт вода
 for(const s of[-1,1])box('wall',s*9.2,4,-6,7,8,2.4);box('wall',0,8.6,-6,26,2.4,2.4);solid(9.2,-6,3.5,1.2);solid(-9.2,-6,3.5,1.2);
 box('red',3.4,.6,10,.5,1.2,.5);solid(3.4,10,.3,.3,1.2);box('wall',0,5,-76,26,10,4);finish();
 fires=[[-3,38,1.5],[4,20,1.6],[-4,-16,1.6],[3,-31,1.4],[-9,-38,1.8],[6,-48,1.5]].map(([x,z,r])=>{const g=new THREE.Group();g.position.set(x,0,z);const f=mk(g,HZ.circG,clear(0xff7020,.55),0,.09,0,r);const l=glow(r*3.4,{color:0xff8020,opacity:.6});l.position.y=.9;g.add(l);levelG.add(g);return{x,z,r,l,f}});
 const fw=new THREE.Group();fw.position.set(0,0,-6);const fl=[];for(let i=0;i<7;i++){const l=glow(4.6,{color:i%2?0xff7020:0xffb040,opacity:.75});l.position.set(-4.8+i*1.6,1.6,0);fw.add(l);fl.push(l)}levelG.add(fw);
 gate={lvl:'burn',step:2,sol:wallOf(0,-6,5.8,1),fl,move:u=>{fw.visible=u<.97;for(const l of fl){l.position.y=1.6*(1-u*.8);l.material.opacity=.75*(1-u)}}};gateT=0;gate.move(0)}
for(const[k,f]of[['bridge',buildBridge],['archive',buildArchive],['burn',buildBurn]])LEVELS[k]=f;
for(const k in LEVELS){const p=LEVELS[k];LEVELS[k]=()=>{gate=null;fires=[];p()}}

let burnT=0,dropT=4;
const updPrev=update;update=function(dt){updPrev(dt);if(S.mode!=='play'||S.surv)return;
 if(gate){const to=gate.open?1:0;if(gateT!==to){gateT=clamp(gateT+(to?1:-1)*dt*.6,0,1);gate.move(gateT)}else if(gate.fl&&!gate.open)gate.fl.forEach((l,i)=>l.scale.setScalar(4.6+Math.sin(S.t*9+i*2)*.7))}
 if(S.ch!==7)return;const stopped=S.domain>0;
 for(const f of fires){f.l.scale.setScalar(f.r*(3.2+Math.sin(S.t*8+f.x)*.35));if(!stopped&&Math.random()<dt*3)burst(a.set(f.x+rnd(f.r,-f.r)*.6,rnd(1.6,.2),f.z+rnd(f.r,-f.r)*.6),1,0xffa040,2,.08);if(!stopped&&S.t>burnT&&HZ.inCircle(f.x,f.z,f.r)){burnT=S.t+.7;hurt(5)}}
 // с крыш падают горящие балки
 if(!stopped&&!S.fin&&(dropT-=dt)<0){dropT=rnd(8,5);const x=clamp(pos.x+vel.x*.8+rnd(1.5,-1.5),-11,11),z=pos.z+vel.z*.8;const m=new THREE.Group();mk(m,cube,M.wood,0,0,0,.4,.4,3.2);const l=glow(3,{color:0xff8020});m.add(l);m.position.set(x,14,z);m.rotation.set(.4,rnd(3),0);HZ.circle(x,z,2,0xff8030,1.15,()=>HZ.boom(x,z,2,0xff8030,12));HZ.add({g:m,tick(dt_,o){m.position.y=Math.max(.2,14-10.5*o.t*o.t);m.rotation.z+=dt_*2;return o.t>1.7}})}};
const stepPrev=startStep;startStep=function(i,again){if(gate&&CH[S.ch].level===gate.lvl&&!S.surv){const o=i>=gate.step;if(!!gate.open!==o){setGate(o,again||i>gate.step);if(o&&!again)SFX.slam?.()}}stepPrev(i,again)};

// ---- катсцены ----
const at=(x,z,th,o)=>({at:'world',th,...o,on(){Girl.hide();o.on?.()}});
SCENES.labin=()=>[
 at(0,0,'lab',{mus:'tense',fade:'in',d:5,c:[4,1.2,44,0,3,0,3,2.4,46,0,6,-20],f:52,t:'Три часа до рассвета. За мостом стоит «Рассвет», лаборатория, которую боялись даже врачи.',on(){Hero.at(0,41,PI_,'idle').go(0,37.5,4.6)}}),
 {who:'H',t:'Вера, что внутри, кроме дозы?',c:[-1.1,1.6,35.4,0,1.45,37.5,-.8,1.55,35.7,0,1.45,37.5],f:32,on(){Hero.at(0,37.5,PI_,'idle')}},
 {who:'V',t:'Тот, кого я не смогла похоронить. Вы поймёте, когда упадёт щит. Простите, что молчала.',c:[1.4,1.6,35.2,0,1.45,37.5,1,1.55,35.6,0,1.45,37.5],f:32,sfx:'radio',on(){Hero.pose('sad',3)},fade:'out'}];
SCENES.burn=()=>[
 at(0,0,'burn',{mus:'sad',fade:'in',d:5.4,c:[-5,1,62,0,4,20,-3,2.2,60,0,7,10],f:54,t:'Час до рассвета. Туннель выводит в старый квартал. Он горит третий день, и тушить его некому.',on(){Hero.at(0,60,PI_,'idle').go(0,56,5)}}),
 {who:'G',t:'{H}… почему так тихо? Я говорю, говорю, а ты не отвечаешь.',c:[-1.1,1.6,54,0,1.45,56,-.8,1.55,54.3,0,1.45,56],f:32,sfx:'radio',on(){Hero.at(0,56,PI_,'hold');holdVial(true)}},
 {who:'H',t:'Я здесь. Доза у меня. Ещё час, и я открою дверь.',c:[1,1.55,54.2,0,1.45,56,.7,1.5,54.6,0,1.45,56],f:30},
 {who:'B',t:'У меня, семнадцатый. Уже у меня.',d:4.2,c:[1.6,1.5,58.6,-.2,1.5,50,1.3,1.5,58,-.2,1.5,50],f:38,mus:'boss',sfx:'zap',flash:true,on(){holdVial(false);Hero.pose('guard',9);Cine.prop('sablin',-.4,51,0)}},
 {who:'B',t:'Я Саблин. Восемнадцатый. Мне перелили твою кровь, и к утру она кончится. Хочешь дозу — догоняй.',c:[.6,1.6,53.2,-.4,1.5,51,.3,1.6,52.9,-.4,1.55,51],f:34,on(){Cine.clearProps();Cine.prop('sablin',-.4,51,0)}},
 {d:2.6,t:'',c:[1.6,1.5,58.6,-.2,1.5,46,1.3,1.6,58,-.2,1.5,20],f:44,sfx:'jump',on(){Cine.clearProps();const p=Cine.prop('sablin',-.4,51,PI_);p.v=11},fade:'out'}];
SCENES.homein=()=>[
 at(0,0,'home',{mus:'sad',fade:'in',d:5.2,c:[road(82)+4,1.2,86,road(70),2.5,60,road(82)+2.6,2,84.6,road(60),6,40],f:52,t:'Двадцать минут до рассвета. Над лесом уже светлеет.',on(){holdVial(true);Hero.at(road(82),84,PI_,'idle').go(road(80),80.5,4.6)}}),
 {who:'G',t:'{H}, за дверью кто-то стоит. Говорит, что врач. Говорит, что ждёт семнадцатого.',c:[road(80)-1.1,1.6,78.4,road(80),1.45,80.5,road(80)-.8,1.55,78.8,road(80),1.45,80.5],f:32,sfx:'radio',mus:'tense',on(){Hero.at(road(80),80.5,PI_,'hold')}},
 {who:'H',t:'Не открывай. Кто бы ни просил. Я уже еду.',c:[road(80)+1,1.55,78.6,road(80),1.45,80.5,road(80)+.7,1.5,79,road(80),1.45,80.5],f:30,fade:'out'}];

// ---- кем были «Чистые» ----
const Woman=new Actor(true);Woman.m.g.userData.ribbon.visible=false;D3.crew.push(Woman);D3.who={lynx:Woman,inga:Woman};
const bx=D3.box;Object.assign(D3.SETS,{
 lynx(){bx(0,.6,-2.6,6,1.2,.4);for(const x of[-2,0,2])bx(x,2.4,-3.4,1,3,.3)},
 kai(){for(const x of[-2.4,2.4])bx(x,1.6,-2.6,.3,3.2,.3);bx(0,3.1,-2.6,5.6,.3,.3);for(let i=0;i<3;i++)bx(0,1+i*.4,-2.8,2,.08,.1,0xa0b0c8)},
 inga(){D3.SETS.lab();bx(0,2.4,-3.2,1.6,1.4,.1,0xb8d8c0);bx(0,2.4,-3.1,.08,1.4,.1)},
 gromov(){for(let i=0;i<5;i++)bx(-2.4+i*1.2,.4+(i%2)*.4,-1.9,1.15,.75,.6);bx(2.6,2.2,-2.6,.15,4.4,.15);bx(2,3.9,-2.6,1.3,.8,.05,0x8a5a20)},
 mark(){for(let i=0;i<4;i++){bx(-2.4+i*1.6,.5,-2.2,.7,1,.5);bx(-2.4+i*1.6,1.3,-2.4,.7,.7,.06,0xd8c8a0)}bx(0,.12,0,1.6,.24,1.2)},
 sablin(){bx(-1.9,.5,-1.6,1,.3,2.1);bx(1.9,.5,-1.6,1,.3,2.1);bx(-1.9,.72,-1.6,.9,.16,1.8,0xb0b8c0);bx(1.9,.72,-1.6,.9,.16,1.8,0xb0b8c0);bx(0,1.9,-1.6,3.8,.03,.03,0xc02030)}});
Object.assign(D3.BIO,{
 lynx:['Лада стреляла по мишеням за сборную. Зарубин обещал вылечить её брата, если она станет его глазами.','Скажите, в кого стрелять. И не говорите зачем.','V','На рукаве белая повязка. Она заметит вас раньше, чем вы её. Прячьтесь от луча!'],
 kai:['Кай учил детей фехтованию. Из всей группы сыворотку выдержал только учитель.','Пуля не спрашивает, кто перед ней. Клинок спрашивает.','I','Профессор велел привести тебя живым. Про целым он не говорил.'],
 inga:['Инга была медсестрой в той самой клинике. Она держала семнадцатого за руку, пока ему стирали память.','Я просто делала уколы. Кто-то же должен был их делать.','N','Вы меня не помните. Так и было задумано. Закатайте рукав.'],
 gromov:['Капитан Громов получил приказ держать мост, пока не придёт смена. Смена не пришла.','За мостом живых нет. Мне так сказали. Значит, стрелять можно во всех.','O','Стой. Дальше моста никто не проходит. Ни мёртвый, ни живой.'],
 mark:['Марк дирижировал оркестром, пока его не попросили сыграть для заражённых. Они слушали.','Они не чудовища. Они просто сбились с ритма. Я веду их, как умею.','Q','Вы опоздали к началу. Садитесь. Или ложитесь.'],
 sablin:['Восемнадцатый был здоров и никуда не спешил. Ему сказали: «Перельём немного чужой крови».','Во мне бьются два сердца. Моё и того, кто спит за стенкой.','B','Знаешь, каково жить на чужой крови? Каждое утро просыпаешься в долг.']});

// ---- новые главы ----
const steps3=CH[3].steps;steps3[steps3.length-1].txt='Выйди через ворота к мосту';
steps3.splice(3,0,{t:'kill',kind:'inga',at:[6,-36],txt:'Победи сестру Ингу',mus:'boss',foe:{max:2,rate:5,k:{zombie:1}},say:[['V','Это Инга… Она работала с Зарубиным. Не дайте ей уколоть вас.']]});
CH[1].steps.splice(3,0,{t:'kill',kind:'lynx',at:[-3,-44],txt:'Победи снайпера Рысь',mus:'boss',foe:{max:2,rate:5,k:{zombie:1}},say:[['L','Семнадцатый. К больнице тебя велено не пускать. Улица заминирована.'],['H','Почему «семнадцатый»?']]});
Object.assign(CH[1].steps.find(s=>s.kind==='butcher'),{at:[0,-60]});
const last=CH[1].steps[CH[1].steps.length-1];last.p=[5,-68];
BOSS.lynx.end=[['L','Профессор вколол мне твою кровь… Мы все на ней держимся, семнадцатый.'],['H','Какой профессор?'],['V','Она включила таймер на зарядах! Бегите к больнице!']];
CH[2].steps.splice(2,0,{t:'kill',kind:'kai',at:[0,-30],txt:'Победи мечника Кая',mus:'boss',foe:{max:2,rate:5,k:{zombie:1}},say:[['K','Там человек с мечом! Он смотрит на нас!'],['V','Спереди он отбивает пули. Клинок, способности или удар в спину.']]});
CH[4].intro='labin';CH[5].intro='homein';
CH.splice(4,0,{name:'Мост',intro:'gate',level:'bridge',th:'bridge',start:[0,57],mus:'tense',steps:[
 {t:'goto',p:[4.6,12.5],r:2.8,txt:'Дойди до пульта моста',foe:{max:6,rate:1.6,k:{pure:1.4,runner:2,drone:.8,zombie:2}},say:[['V','Лаборатория на том берегу. Мост держат «Чистые». Это люди, и они стреляют из укрытий.'],['H','Пролёт поднят. Как его опустить?'],['V','Пульт справа, у края.']]},
 {t:'hold',p:[4.6,12.5],r:9,time:26,txt:'Держись, пока опускается пролёт',mus:'fight',foe:{max:8,rate:1.1,k:{pure:1,leech:1.4,zombie:3,runner:1,drone:.8}},say:[['H','Идёт. Медленно, но идёт.']]},
 {t:'goto',p:[0,-20],r:3,txt:'Перейди на другую сторону',foe:{max:7,rate:1.4,k:{pure:1.2,burner:.9,leech:1.2,zombie:2}}},
 {t:'kill',kind:'gromov',at:[0,-40],txt:'Победи капитана Громова',mus:'boss',foe:{max:2,rate:5,k:{zombie:1}},say:[['V','Щит спереди не пробить. Обойдите его или заставьте врезаться!']]},
 {t:'goto',p:[0,-59],r:3.4,txt:'Сойди с моста',foe:{max:4,rate:2,k:{zombie:2,leech:1}},say:[['O','…Пропустить его. Это… приказ.']]}]});
CH.splice(6,0,{name:'Архив',intro:'antidote',level:'archive',th:'archive',start:[0,38],mus:'sad',steps:[
 {t:'get',m:'card',items:[[11,17],[-11,-3.4]],txt:'Найди ключи от туннеля',foe:{max:6,rate:1.6,k:{prism:1.2,crawler:2,ghost:1.4,leech:1}},say:[['V','Здесь держали всех пятьдесят. Ключи от туннеля оставались в палатах.'],['H','Палата семнадцать… Я знаю этот потолок. Я считал на нём трещины.']]},
 {t:'hold',p:[0,-12],r:9,time:24,txt:'Держись, пока открывается дверь',mus:'fight',foe:{max:8,rate:1.1,k:{prism:1,twin:.8,crawler:2,ghost:1,pure:.6}},say:[['H','Слышишь музыку?'],['V','В архиве нет музыки. Там кто-то есть.']]},
 {t:'kill',kind:'mark',at:[0,-34],txt:'Победи дирижёра Марка',mus:'boss',foe:{max:4,rate:3,k:{zombie:2,crawler:1}},say:[['V','Его урон уходит в толпу. Сначала заставьте хор замолчать!']]},
 {t:'goto',p:[0,-49],r:3,txt:'Уходи в туннель',foe:{max:5,rate:1.8,k:{prism:1,zombie:2}}}]});
CH.splice(7,0,{name:'Горящий город',intro:'burn',level:'burn',th:'burn',start:[0,56],mus:'run',steps:[
 {t:'goto',p:[0,24],r:3,txt:'Догони Саблина',foe:{max:7,rate:1.4,k:{burner:1.2,runner:2,thief:.5,burrow:1}},say:[['H','Доза у него. Если он уйдёт, всё было зря.'],['V','Смотрите вверх! Крыши рушатся!']]},
 {t:'hold',p:[2,9],r:8,time:24,txt:'Держись, пока вода гасит огонь у арки',mus:'fight',foe:{max:8,rate:1,k:{burner:1,twin:.7,runner:2,pure:1,drone:.8}},say:[['H','Гидрант ещё живой. Огонь у арки сядет, и я пройду.']]},
 {t:'goto',p:[0,-20],r:3,txt:'Пройди через арку',foe:{max:7,rate:1.4,k:{burner:1,burrow:1,pure:1,prism:.7}}},
 {t:'kill',kind:'sablin',at:[0,-42],txt:'Победи Саблина и верни дозу',mus:'boss',foe:{max:2,rate:6,k:{zombie:1}},say:[['V','У него всё то же, что у вас. Не стойте на месте!']]},
 {t:'goto',p:[0,-62],r:3.4,txt:'Уходи из города',foe:{max:6,rate:1.4,k:{runner:2,burner:.8,zombie:2}},say:[['H','Доза целая. {G}, я иду.']]}]});
// новые заражённые в старых главах
[[0,{burrow:.6}],[1,{thief:.5,burrow:.6,drone:.4}],[2,{twin:.7,leech:1}],[3,{leech:1,twin:.6,prism:.4}],[5,{prism:.8,drone:.8,pure:.6}],[8,{burrow:1,thief:.4,twin:.6,pure:.6}]].forEach(([i,add])=>{CH[i].steps.forEach((s,j)=>{if(s.foe.max>1&&s.t!=='kill'&&!(i===0&&j===0))Object.assign(s.foe.k,add)})});

// ---- выборы, тайники, записки ----
const good=(k,v)=>()=>{meta.flags[k]=1;meta.flags.kind=(meta.flags.kind||0)+1;v?.()};
CHOICES.splice(4,0,['У конца моста трое с белыми повязками. Капитана больше нет, сыворотка кончается, оружие они опустили.',['Отпустить их','Сказать, что за мостом есть живые. Они это запомнят.',good('men')],['Забрать патроны','+14 пистолетных патронов. Без оружия им не выжить.',()=>{meta.flags.men=0;meta.res.pistol=(meta.res.pistol||0)+14}]]);
CHOICES.push(['В палате двадцать три за стеклом сидит живая женщина. Замок открывается вашей кровью.',['Открыть палату','Порезать ладонь. Она уйдёт с вами в туннель.',good('cell')],['Идти дальше','Сказать Вере номер палаты и не оборачиваться.',()=>meta.flags.cell=0]],
 ['Саблин ещё дышит. Доза снова у вас, его сыворотке осталось до утра.',['Перевязать его','Он просил не дозу, а утро. Пусть увидит.',good('sab')],['Оставить','Он бы вас не пожалел.',()=>meta.flags.sab=0]]);
SECRETS.splice(4,0,[[-7.4,44,'coins'],[7.4,-30,'note']]);SECRETS.splice(6,0,[[12.6,32,'coins'],[-12.5,-46,'note']],[[-11.4,40,'coins'],[11.2,-28,'note']]);
NOTES.push('Записка: «Чистым колоть кровь семнадцатого раз в сутки. Пропуск — смерть».','Записка: «Марку нужны ноты. Заражённые идут на звук ровно, как солдаты».','Записка: «Восемнадцатый спрашивает, кто донор. Не отвечать».');
CHOICES[1][0]='По рации {G}: «Скажи честно, ты справишься?»';

// ---- старые сохранения: главы сдвинулись ----
if(!(store.v>=3)){const M3=[0,1,2,3,5,8],was=store.ch||0;store.ch=M3[was]??0;if(was)store.step=0;store.open=Math.max(store.ch,M3[store.open||0]??8);const sec={};for(const k in meta.sec){const m=/^([45])-(.+)$/.exec(k);sec[m?(m[1]==='4'?'5-':'8-')+m[2]:k]=meta.sec[k]}for(const k in meta.sec)delete meta.sec[k];Object.assign(meta.sec,sec);store.v=3;save()}
if(S.mode==='menu')menuScene();
})();
