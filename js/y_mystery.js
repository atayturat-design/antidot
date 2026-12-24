// Открытый мир: «Ночные загадки» у площади. Три новых жителя и четыре загадки:
// щиток (логика), радио (настройка на слух), сейф (код по граффити), ящики на плитах (физика).
// Прогресс: meta.myst={got:{},done:{},freq,code,paid}.
(()=>{
const st_=()=>meta.myst||(meta.myst={got:{},done:{},freq:Math.round(rnd(1070,880))/10,code:[0,1,2].map(()=>1+Math.floor(Math.random()*9)),paid:false});
const HUBX=0,HUBZ=-3;
// ---------- жители ----------
const PEOPLE={
 arkady:{n:'Аркадий',role:'часовщик, чинит всё, что тикает и искрит',at:[-13,-12],c:0x4a3a6a,
  idle:['Часы на площади стоят с того самого дня. Обидно.','Тише. Я слушаю, как город тикает.']},
 vera:{n:'Вера',role:'радистка с наушниками на шее',at:[13,-14],c:0x1c5a5a,girl:true,
  idle:['Эфир не пустой. Он просто шепчет.','Если слышишь своё имя в помехах — выключай.']},
 matvey:{n:'Дед Матвей',role:'сторож, помнит три цвета и ни одной даты',at:[-13,10],c:0x5a4a2a,
  idle:['Я сторожил банк. Банка нет, а привычка осталась.','Красное, жёлтое, синее. Так и живу.']}};
// ---------- загадки ----------
const QUEST={
 fuse:{who:'arkady',n:'Свет для часов',offer:['Часы встали, потому что щиток сошёл с ума.','Девять ламп, и каждая тянет за собой соседние. Зажги все — отдам запчасти.'],hint:'Зажгите все лампы на щитке',done:'Тикают! Слышишь? Город снова знает, который час.',rw:{coins:60,part:3}},
 radio:{who:'vera',n:'Голос в эфире',offer:['Кто-то третью ночь передаёт одно и то же.','Крути настройку, пока не стихнут помехи. Он назовёт, где тайник.'],hint:'Поймайте волну на приёмнике, затем найдите тайник',done:'Значит, он был настоящий. Спасибо, что дослушал за меня.',rw:{coins:80,gren:2,med:1}},
 safe:{who:'matvey',n:'Три цвета',offer:['Сейф мой, а код — на стенах. Ребятня намалевала.','Порядок простой: красный, жёлтый, синий. Найди цифры и открой.'],hint:'Найдите три цифры на щитах и откройте сейф',done:'Открыл! А я двадцать ночей крутил наугад.',rw:{coins:140,scrap:5,chem:3}},
 crates:{who:'arkady',n:'Противовес',after:'fuse',offer:['Под часами есть люк. Держит его противовес.','Сдвинь три ящика на три плиты. Толкай собой — они тяжёлые, но послушные.'],hint:'Поставьте три ящика на три плиты',done:'Люк открыт. Там лежало кое-что получше гаек.',rw:{coins:120,part:4,cloth:4}}};
const CHEST={coins:60,part:2};
const g_=[];let lvl=null,site=null,crates=[],plates=[],signs=[],boards={},beacon=null,near=null,plateT=0;

const E=(tag,id,par=document.body,text)=>{const e=document.createElement(tag);if(id)e.id=id;if(text!==undefined)e.textContent=text;par.append(e);return e};
E('style',null,document.head,`#mbox{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:30;width:min(440px,94vw);max-height:94vh;overflow:auto;display:flex;flex-direction:column;gap:8px;align-items:stretch;padding:14px;border-radius:12px;background:linear-gradient(#1b1216,#0b0709);border:1px solid #ffffff30;color:#eadfd2;font:600 15px Rubik,sans-serif;box-shadow:0 8px 40px #000b}
#mbox[hidden]{display:none}#mbox b{font-size:19px;color:#ffd66a}#mbox small{color:#b9aaa4}#mbox p{margin:0;line-height:1.35}
#mbox button{min-height:44px;border-radius:9px;background:linear-gradient(#2a1d22,#140c0f);border:1px solid #ffffff38;color:#eadfd2;font:800 16px Rubik,sans-serif}#mbox button.go{background:linear-gradient(#e8243a,#8c0214);border-color:#ff8a90}
#mbox .m-grid{display:grid;grid-template-columns:repeat(3,64px);gap:8px;justify-content:center}#mbox .m-grid button{height:56px;font-size:22px}#mbox .m-grid button.on{background:linear-gradient(#ffe69a,#e08e00);color:#2a1800;box-shadow:0 0 14px #ffc030}
#mbox input[type=range]{width:100%;height:34px}#mbox .m-bar{height:12px;border-radius:6px;background:#000a;overflow:hidden}#mbox .m-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#c0071c,#ffd21f,#6dffb0)}
#mbox .m-code{display:flex;gap:12px;justify-content:center}#mbox .m-code button{width:64px;font-size:28px}
#mtrack{position:fixed;left:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 196px);max-width:250px;z-index:4;pointer-events:none;font:700 12px Rubik,sans-serif;color:#ffe9a8;background:#0009;border-left:3px solid #ffd21f;padding:4px 8px}#mtrack[hidden]{display:none}
@media(orientation:portrait){#mtrack{bottom:auto;top:30%}}`);
const box=E('div','mbox');box.hidden=true;
const track=E('div','mtrack',$('hud'));track.hidden=true;

function close(){box.hidden=true;box.replaceChildren();clearInterval(radioT);if(S.mode==='owdlg'){S.mode='shop';setMode('play')}}
function open_(title,sub){audio();setMode('owdlg');box.hidden=false;box.replaceChildren();E('b',null,box,title);if(sub)E('small',null,box,sub)}
const btn=(text,fn,go,par=box)=>{const b=E('button',null,par,text);if(go)b.className='go';b.onclick=()=>{SFX.click();fn()};return b};

function reward(r){const out=[];if(r.coins){coins(r.coins);out.push(`${r.coins} монет`)}if(r.gren){meta.gren+=r.gren;out.push(`гранаты ×${r.gren}`)}
 if(window.CRAFT)for(const k of['scrap','cloth','chem','part','med','bandage'])if(r[k])CRAFT.give(k,r[k]);save();return out.join(', ')}
function solve(id){const s=st_();if(s.done[id])return;s.done[id]=true;const q=QUEST[id];reward(q.rw);SFX.pick();say(`Загадка решена: ${q.n}`,2600);chat([['H',q.done]]);save();refresh();
 if(!s.paid&&Object.keys(QUEST).every(k=>s.done[k])){s.paid=true;coins(300);meta.armor=Math.min(4,(meta.armor||0)+1);st=STAT();S.hp=st.max;if(window.CRAFT){CRAFT.give('med',2);CRAFT.give('part',5)}save();setTimeout(()=>say('Все ночные загадки решены! Броня крепче, +300 монет',3600),2800)}}

// ---------- разговор ----------
function talk(id){const p=PEOPLE[id],s=st_();open_(p.n,p.role);
 const a=p.a;a.turn(Math.atan2(pos.x-a.g.position.x,pos.z-a.g.position.z));
 const mine=Object.entries(QUEST).filter(([,q])=>q.who===id&&(!q.after||s.done[q.after]));
 const next=mine.find(([k])=>!s.done[k]);
 if(!next){E('p',null,box,p.idle[Math.floor(Math.random()*p.idle.length)]);btn('До встречи',close);return}
 const[k,q]=next;
 if(s.got[k]){E('p',null,box,q.hint+'.');btn('Иду',close,true);return}
 for(const t of q.offer)E('p',null,box,t);
 btn('Берусь',()=>{s.got[k]=true;save();close();refresh();say(q.hint,2600)},true);btn('Не сейчас',close)}

// ---------- щиток ----------
let lamps=null;
function fuseStart(){lamps=Array(9).fill(true);const flip=i=>{const x=i%3,y=i/3|0;for(const[a,b]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const u=x+a,v=y+b;if(u>=0&&u<3&&v>=0&&v<3)lamps[v*3+u]=!lamps[v*3+u]}};
 // перемешиваем ходами игрока, поэтому решение всегда есть
 do{for(let i=0;i<9;i++)if(Math.random()<.5)flip(i)}while(lamps.every(Boolean));return flip}
function fuse(){const flip=fuseStart();open_('Щиток','Каждая кнопка переключает себя и соседей. Нужно, чтобы горели все девять.');
 const grid=E('div',null,box);grid.className='m-grid';
 const paint=()=>[...grid.children].forEach((b,i)=>{b.className=lamps[i]?'on':'';b.textContent=lamps[i]?'●':'○'});
 for(let i=0;i<9;i++)btn('',()=>{flip(i);SFX.block();paint();if(lamps.every(Boolean)){close();solve('fuse')}},false,grid);
 paint();btn('Отойти',close);window.MYST.flip=flip}
// ---------- радио ----------
let radioT=0;
function radio(){const s=st_();open_('Приёмник','Крутите настройку. Чем тише помехи и чаще сигнал, тем ближе.');
 const val=E('p',null,box);val.style.cssText='font-size:30px;text-align:center';
 const r=E('input',null,box);r.type='range';r.min=880;r.max=1070;r.value=880;r.setAttribute('aria-label','Частота');
 const bar=E('div',null,box);bar.className='m-bar';const fill_=E('i',null,bar);const sub=E('p',null,box,'Шипение…');
 const near_=()=>Math.max(0,1-Math.abs(r.value/10-s.freq)/4);
 const paint=()=>{val.textContent=(r.value/10).toFixed(1)+' МГц';const k=near_();fill_.style.width=Math.round(k*100)+'%';sub.textContent=k>.93?'«…тайник у фонаря… повторяю…» Держите волну!':k>.6?'Кто-то говорит. Почти.':k>.2?'Сквозь треск пробивается голос.':'Шипение…'};
 r.oninput=paint;paint();let hold=0,n=0;
 clearInterval(radioT);radioT=setInterval(()=>{if(box.hidden)return clearInterval(radioT);const k=near_();n++;
  if(typeof snd==='function'){if(k<.93&&n%2===0)snd('noise',1800+k*900,600,.12,.05*(1-k));if(k>.15&&n%Math.max(1,Math.round(7-k*6))===0)snd('sine',420+k*500,420+k*500,.07,.07)}
  hold=k>.93?hold+1:0;if(hold>9){s.tuned=true;save();close();refresh();say('Голос назвал место: тайник отмечен лучом',2800)}},150);
 btn('Отойти',close)}
// ---------- сейф ----------
function safe(){const s=st_();open_('Сейф','Порядок цветов: красный, жёлтый, синий.');
 const val=[0,0,0],row=E('div',null,box);row.className='m-code';
 ['#ff5a5a','#ffd21f','#6ab8ff'].forEach((c,i)=>{const b=btn('0',()=>{val[i]=(val[i]+1)%10;b.textContent=val[i]},false,row);b.style.color=c});
 const note=E('p',null,box,'');
 btn('Открыть',()=>{if(val.every((v,i)=>v===s.code[i])){close();solve('safe')}else{SFX.block();const ok=val.filter((v,i)=>v===s.code[i]).length;note.textContent=`Не поддаётся. Щёлкнуло замков: ${ok} из 3.`}},true);
 btn('Отойти',close)}

// ---------- постройка на уровне ----------
const M_=(c,k=.3)=>mat(c,k);
const C_={wood:M_(0x8a6030),dark:M_(0x2a2e34,.5),steel:M_(0x6a727c,.6),plate:M_(0x33586a,.5),gold:M_(0xd0a030),post:M_(0x1c1c20,.4)};
const lit=c=>new THREE.MeshBasicMaterial({color:c});
const lampOff=lit(0x55151a),lampOn=lit(0x6dffb0);
const add=(x,z,ry=0)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;levelG.add(g);g_.push(g);return g};
const solidAt=(x,z,hx,hz,top)=>{const o={x,z,hx,hz,top};SOL.push(o);return o};
const face=(x,z)=>Math.atan2(HUBX-x,HUBZ-z);
function textBoard(x,z,digit,color){const c=document.createElement('canvas');c.width=c.height=128;const k=c.getContext('2d');k.fillStyle='#e8e2d4';k.fillRect(0,0,128,128);k.fillStyle=color;k.beginPath();k.arc(64,64,54,0,7);k.fill();
 k.fillStyle='#fff';k.strokeStyle='#14060a';k.lineWidth=8;k.font='900 86px Rubik,sans-serif';k.textAlign='center';k.textBaseline='middle';k.strokeText(digit,64,70);k.fillText(digit,64,70);
 const g=add(x,z,face(x,z));mk(g,cube,C_.post,0,.8,0,.1,1.6,.1);const t=new THREE.CanvasTexture(c);mk(g,new THREE.PlaneGeometry(.9,.9),new THREE.MeshBasicMaterial({map:t,side:THREE.DoubleSide}),0,1.75,.06);solidAt(x,z,.12,.12,2.2);signs.push(g)}
function spotAt(x,z,r){return OPENW.spot?OPENW.spot(x,z,r):[x,z]}
// свободная площадка для ящиков
function yard(){for(let d=18;d<60;d+=3)for(let i=0;i<24;i++){const a=i/24*Math.PI*2,x=HUBX+Math.sin(a)*d,z=HUBZ+Math.cos(a)*d;if(free(x,z,4.6))return[x,z]}return spotAt(18,14,3)}
function build(){lvl=levelG;g_.length=0;signs=[];crates=[];plates=[];boards={};const s=st_();
 for(const id in PEOPLE){const p=PEOPLE[id];if(!p.a){p.a=new Actor(!!p.girl);const m=p.a.m,cm=mat(p.c,.55);m.g.traverse(q=>{if(q.isMesh&&(q.material===M.shirt||q.material===M.dress))q.material=cm});if(m.gun)m.gun.visible=false;m.g.userData.ribbon.visible=false;
    p.a.pose('idle');p.a.j=[...p.a.to];
    const ic=document.createElement('canvas');ic.width=ic.height=64;const k=ic.getContext('2d');k.font='900 52px Rubik,sans-serif';k.textAlign='center';k.textBaseline='middle';k.lineWidth=9;k.strokeStyle='#140306';k.strokeText('?',32,35);k.fillStyle='#c9a0ff';k.fillText('?',32,35);
    p.icon=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(ic),transparent:true,depthWrite:false}));p.icon.scale.set(.55,.55,1);scene.add(p.icon)}
  const[x,z]=spotAt(p.at[0],p.at[1],.7);p.a.g.position.set(x,0,z);p.a.g.rotation.y=face(x,z);solidAt(x,z,.3,.3,1.8)}
 // щиток с лампой возле часовщика
 {const[x,z]=spotAt(-16,-9,.8),g=add(x,z,face(x,z));mk(g,cube,C_.post,0,.55,0,.14,1.1,.14);mk(g,cube,C_.steel,0,1.3,0,.9,.8,.25);mk(g,cube,C_.dark,0,1.3,.13,.75,.65,.03);
  const bulbs=[];for(let i=0;i<9;i++)bulbs.push(mk(g,ball,lampOff,(i%3-1)*.2,1.5-(i/3|0)*.2,.17,.055));solidAt(x,z,.4,.4,1.7);boards.fuse={x,z,bulbs}}
 // приёмник у радистки
 {const[x,z]=spotAt(16,-11,.8),g=add(x,z,face(x,z));mk(g,cube,C_.wood,0,.4,0,1,.8,.6);mk(g,cube,C_.dark,0,1,0,.75,.42,.35);mk(g,cyl,C_.gold,-.2,1,.19,.09,.03,.09,Math.PI/2);mk(g,cube,lampOn,.18,1.06,.19,.2,.08,.02);mk(g,cyl,C_.steel,.28,1.6,0,.012,.9,.012,0,0,-.25);solidAt(x,z,.5,.4,1.3);boards.radio={x,z}}
 // тайник из эфира
 {const[x,z]=spotAt(34,-30,1),g=add(x,z,face(x,z));mk(g,cube,C_.dark,0,.3,0,.9,.6,.6);const lid=mk(g,cube,C_.steel,0,.65,0,.96,.14,.66);lid.userData.keep=true;mk(g,cube,C_.gold,0,.42,.31,.16,.18,.04);mk(g,cyl,C_.post,.8,1.4,0,.06,2.8,.06);mk(g,ball,lit(0xffd98a),.8,2.85,0,.16);solidAt(x,z,.5,.4,.75);boards.cache={x,z,g,lid}}
 // сейф и три щита с цифрами
 {const[x,z]=spotAt(-15,14,.9),g=add(x,z,face(x,z));mk(g,cube,C_.steel,0,.65,0,1,1.3,.8);const door=mk(g,cube,C_.dark,0,.65,.42,.8,1.05,.06);door.userData.keep=true;mk(g,cyl,C_.gold,0,.7,.49,.18,.07,.18,Math.PI/2);solidAt(x,z,.5,.5,1.3);boards.safe={x,z,door}}
 [[-30,4,'#b81826'],[26,12,'#b08400'],[6,-34,'#1a5ab8']].forEach(([x,z,c],i)=>{const[u,v]=spotAt(x,z,.8);textBoard(u,v,String(s.code[i]),c)});
 // ящики и плиты
 {const[cx,cz]=yard();site={x:cx,z:cz};
  for(const[i,[px,pz,bx,bz]]of[[-2.4,-2.4,-2.4,.6],[2.4,-2.4,.6,-1],[0,2.6,2.2,1.4]].entries()){
   const pl=add(cx+px,cz+pz);mk(pl,cube,C_.plate,0,.03,0,1.4,.06,1.4);const lamp=mk(pl,cube,lampOff,0,.07,0,.5,.03,.5);plates.push({x:cx+px,z:cz+pz,lamp,g:pl});
   const g=add(cx+bx,cz+bz);mk(g,cube,C_.wood,0,.55,0,1.1,1.1,1.1);for(const k of[-1,1]){mk(g,cube,C_.dark,0,.55+k*.48,0,1.16,.12,1.16);mk(g,cube,C_.dark,k*.54,.55,0,.08,1.14,.14,0,0,.7)}
   crates.push({g,x:cx+bx,z:cz+bz,x0:cx+bx,z0:cz+bz,i,col:solidAt(cx+bx,cz+bz,.55,.55,1.1)})}
  const g=add(cx-4,cz+3.6);mk(g,cube,C_.post,0,.45,0,.16,.9,.16);mk(g,ball,lit(0xff5040),0,1,0,.14);solidAt(cx-4,cz+3.6,.14,.14,1.1);boards.reset={x:cx-4,z:cz+3.6};
  const hatch=add(cx,cz);mk(hatch,cube,C_.dark,0,.02,0,1.2,.05,1.2);boards.hatch=mk(hatch,cube,C_.steel,0,.07,0,1,.06,1);boards.hatch.userData.keep=true}
 if(s.done.crates)plates.forEach((p,i)=>{const c=crates[i];place_(c,p.x,p.z)});
 refresh();NAV.build();NAV.flow(pos.x,pos.z)}
const place_=(c,x,z)=>{c.x=c.col.x=x;c.z=c.col.z=z;c.g.position.set(x,0,z)};

// куда сейчас идти по взятой загадке
function target(){const s=st_();for(const k in QUEST){if(!s.got[k]||s.done[k])continue;
  if(k==='fuse')return{q:QUEST[k],...boards.fuse,t:'щиток'};
  if(k==='radio')return s.tuned?{q:QUEST[k],x:boards.cache.x,z:boards.cache.z,t:'тайник'}:{q:QUEST[k],x:boards.radio.x,z:boards.radio.z,t:'приёмник'};
  if(k==='safe')return{q:QUEST[k],x:boards.safe.x,z:boards.safe.z,t:'сейф'};
  return{q:QUEST[k],x:site.x,z:site.z,t:'ящики'}}return null}
// всё, что видно, по сохранённому прогрессу
function refresh(){if(!boards.fuse)return;const s=st_();
 for(const b of boards.fuse.bulbs)b.material=s.done.fuse?lampOn:lampOff;
 boards.cache.lid.rotation.x=s.done.radio?-1.2:0;boards.cache.lid.position.z=s.done.radio?-.3:0;
 boards.safe.door.position.x=s.done.safe?.6:0;boards.hatch.visible=!s.done.crates;
 if(beacon){scene.remove(beacon);beacon=null}const t=target();if(t){beacon=pillar(0xc9a0ff);beacon.position.set(t.x,7,t.z);scene.add(beacon)}}

// ---------- ящики: толкаются телом героя вдоль одной оси ----------
const clearFor=(c,x,z)=>Math.abs(x)<L.x-.6&&z>L.z0+.6&&z<L.z1-.6&&SOL.every(o=>o===c.col||o.on===false||(o.hx?Math.abs(x-o.x)>=o.hx+.54||Math.abs(z-o.z)>=o.hz+.54:Math.hypot(x-o.x,z-o.z)>=o.r+.55))&&foes.every(e=>Math.hypot(x-e.m.g.position.x,z-e.m.g.position.z)>e.k.r+.55);
function push(dt){if(st_().done.crates||pos.y>.6)return;
 for(const c of crates){const dx=c.x-pos.x,dz=c.z-pos.z,ax=Math.abs(dx),az=Math.abs(dz);
  // герой вплотную к грани и идёт в неё
  const alongX=ax>az,gap=alongX?ax-.55:az-.55,side=alongX?az:ax,v=alongX?vel.x*Math.sign(dx):vel.z*Math.sign(dz);
  if(gap>.48||side>.75||v<1.2)continue;const step=Math.min(v,2.4)*dt*.75,nx=c.x+(alongX?Math.sign(dx)*step:0),nz=c.z+(alongX?0:Math.sign(dz)*step);
  if(clearFor(c,nx,nz)){place_(c,nx,nz);if((c.snd=(c.snd||0)-dt)<0){c.snd=.3;if(typeof snd==='function')snd('noise',300,90,.25,.08);burst(a.set(nx,.1,nz),3,0x8a7a5a,1.2,.06)}}}}
function platesTick(dt){const s=st_();let n=0;const used=new Set();
 for(const p of plates){const c=crates.find(c=>!used.has(c)&&Math.abs(c.x-p.x)<.45&&Math.abs(c.z-p.z)<.45);p.lamp.material=c?lampOn:lampOff;if(c){used.add(c);n++}}
 if(s.got.crates&&!s.done.crates&&n===plates.length){plateT+=dt;if(plateT>.5){plates.forEach((p,i)=>place_(crates[i],p.x,p.z));NAV.build();solve('crates')}}else plateT=0;return n}

// ---------- каждый кадр ----------
const on=()=>S.open&&!document.body.classList.contains('duel');
let navT=0;
const prevUpd=update;update=function(dt){prevUpd(dt);if(!on()||S.mode!=='play'){if(!S.open)track.hidden=true;return}
 if(lvl!==levelG)build();
 for(const id in PEOPLE){const p=PEOPLE[id],g=p.a.g,d=Math.hypot(g.position.x-pos.x,g.position.z-pos.z);g.visible=d<60;const s=st_();
  p.icon.visible=g.visible&&Object.entries(QUEST).some(([k,q])=>q.who===id&&!s.done[k]&&!s.got[k]&&(!q.after||s.done[q.after]));p.icon.position.set(g.position.x,2.35+Math.sin(S.t*3)*.07,g.position.z);
  if(g.visible){if(d<5)p.a.turn(Math.atan2(pos.x-g.position.x,pos.z-g.position.z));p.a.update(dt)}}
 push(dt);platesTick(dt);
 const t=target();track.hidden=!t;if(beacon)beacon.visible=!!t&&Math.hypot(beacon.position.x-pos.x,beacon.position.z-pos.z)>3;
 if(t){const d=Math.round(Math.hypot(t.x-pos.x,t.z-pos.z));const text=`${t.q.n}: ${t.t} — ${d} м`;if(track.textContent!==text)track.textContent=text}};
// кнопка действия
const actPrev=actionTick;actionTick=function(){actPrev();if(!on()||lvl!==levelG){near=null;return}const b=$('talk');
 // чужое действие важнее
 const mine=b.dataset.myst===b.textContent;if(!b.hidden&&b.textContent&&!mine){near=null;return}
 const s=st_(),at=(p,r=2.1)=>p&&Math.hypot(p.x-pos.x,p.z-pos.z)<r&&Math.abs(pos.y)<1;near=null;
 for(const id in PEOPLE){const g=PEOPLE[id].a.g.position;if(at({x:g.x,z:g.z})){near=['Спросить',()=>talk(id)];break}}
 if(!near){if(s.got.fuse&&!s.done.fuse&&at(boards.fuse))near=['Открыть щиток',fuse];
  else if(s.got.radio&&!s.done.radio&&!s.tuned&&at(boards.radio))near=['Настроить',radio];
  else if(s.tuned&&!s.done.radio&&at(boards.cache))near=['Открыть тайник',()=>{solve('radio');reward(CHEST)}];
  else if(s.got.safe&&!s.done.safe&&at(boards.safe))near=['Набрать код',safe];
  else if(!s.done.crates&&at(boards.reset,1.8))near=['Вернуть ящики',()=>{for(const c of crates)place_(c,c.x0,c.z0);SFX.click();NAV.build()}]}
 const t=near?near[0]:'';if(t){b.textContent=t;b.dataset.myst=t;b.hidden=false}else if(mine){b.textContent='';b.hidden=true}};
const doPrev=doAction;doAction=function(){const t=$('talk').textContent;if(near&&t===near[0]){audio();return near[1]()}doPrev()};
const prevMode=setMode;setMode=function(m){prevMode(m);if(m!=='owdlg'&&!box.hidden){box.hidden=true;clearInterval(radioT)}};
function cleanup(){lvl=null;near=null;track.hidden=true;for(const id in PEOPLE){const p=PEOPLE[id];if(p.a){p.a.g.visible=false;p.icon.visible=false}}if(beacon){scene.remove(beacon);beacon=null}}
const prevReset=resetCombat;resetCombat=function(){cleanup();box.hidden=true;prevReset()};
window.MYST={QUEST,PEOPLE,state:st_,talk,fuse,radio,safe,solve,get boards(){return boards},get crates(){return crates},get plates(){return plates},get site(){return site},place:place_};
})();
