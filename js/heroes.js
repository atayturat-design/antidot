// Пять своих героев на выбор перед каждой главой: по 4 способности и своя территория.
(()=>{
const V=(x=0,y=0,z=0)=>new V3(x,y,z),TAU=Math.PI*2;
const basic=(color,o={})=>new THREE.MeshBasicMaterial({color,fog:false,...o});
const hex=c=>parseInt(c.slice(1),16);
const HEROES={
 max:{n:'Классика',c:'#c8b8a8',d:'Прежний герой: способности из магазина и прежние территории на выбор'},
 echo:{n:'Эхо',c:'#3ad6c8',d:'Крадёт приёмы заражённых и бьёт ими же',ab:['steal','glaive','mend','wisp'],dom:'h_echo'},
 kastet:{n:'Кастет',c:'#ffa22a',d:'Ближний бой: тяжёлые кулаки и напор',ab:['combo','quake','rush','wind'],dom:'h_kastet'},
 vozhak:{n:'Вожак',c:'#5adc6a',d:'Зовёт зверей из тени. Каждый призыв стоит здоровья',ab:['wolf','raven','snake','bear'],dom:'h_vozhak'},
 shtil:{n:'Штиль',c:'#4aa8ff',d:'Управляет расстоянием: не подпустить, отбросить, стянуть',ab:['ward','push','pull','ray'],dom:'h_shtil'},
 zhnec:{n:'Жнец',c:'#e0304a',d:'Разрезы и метки: пометил — собрал жатву',ab:['cut','web','mark','reap'],dom:'h_zhnec'}};
const kit=()=>HEROES[store.kit]?store.kit:'max';
const color=()=>hex(HEROES[kit()].c);

// ---------- общее ----------
const live=()=>foes.filter(e=>!e.k.fixed&&!window.DOMAIN?.hid?.(e));
const dist=(e,p=pos)=>Math.hypot(e.m.g.position.x-p.x,e.m.g.position.z-p.z);
const near=(r,p=pos)=>live().filter(e=>dist(e,p)<r).sort((q,w)=>dist(q,p)-dist(w,p));
const mid=e=>center(e,V());
const fwd=()=>[Math.sin(S.yaw),Math.cos(S.yaw)];
const cone=(r,half)=>{const[fx,fz]=fwd();return near(r).filter(e=>{const dx=e.m.g.position.x-pos.x,dz=e.m.g.position.z-pos.z,d=Math.hypot(dx,dz)||1;return d<1.4||(dx*fx+dz*fz)/d>half})};
const push=(e,fx,fz,v)=>{if(e.k.big)return;const dx=e.m.g.position.x-fx,dz=e.m.g.position.z-fz,d=Math.hypot(dx,dz)||1;e.kb={x:dx/d*v,z:dz/d*v}};
const stun=(e,t)=>{e.stun=Math.max(e.stun||0,e.k.big?t*.35:t)};
const hit=(e,d,o={})=>{if(foes.includes(e))damage(e,d,o)};
const ring=(c,size,dur=.4,p=pos)=>shock(V(p.x,.12,p.z),c,size,dur,true);
const face=e=>{if(e){S.face=Math.atan2(e.m.g.position.x-pos.x,e.m.g.position.z-pos.z);hero.g.rotation.y=S.face}else S.face=S.yaw};
const act=(n,d)=>{S.act={n,t:0,d}};
const target=(r=16)=>aim(.3)||near(r)[0];
const none=()=>{say('Некого бить',700);return false};

// отложенные удары и то, что живёт несколько секунд
const later=[],things=[];
const after=(t,f)=>later.push({t,f});
function thing(t,tick,mesh,end){const q={t,tick,mesh,end};if(mesh)scene.add(mesh);things.push(q);return q}
function drop(q){const i=things.indexOf(q);if(i<0)return;things.splice(i,1);if(q.mesh)scene.remove(q.mesh);q.end?.()}

// ---------- звери из тени ----------
const hide_=basic(0x05060a),eyeM=basic(0x7cff8c);
const G={ball:new THREE.SphereGeometry(1,10,7),box:new THREE.BoxGeometry(1,1,1),cone:new THREE.ConeGeometry(1,1,6)};
const part=(g,geo,x,y,z,sx,sy,sz,m=hide_,rx=0,rz=0)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);q.scale.set(sx,sy,sz);q.rotation.set(rx,0,rz);g.add(q);return q};
const eyes=(g,y,z,w,s)=>{for(const k of[-1,1])part(g,G.ball,k*w,y,z,s,s,s,eyeM)};
const BEAST={
 wolf(){const g=new THREE.Group();part(g,G.ball,0,.62,0,.26,.28,.55);part(g,G.ball,0,.9,.55,.2,.19,.23);part(g,G.cone,0,.86,.82,.1,.3,.1,hide_,Math.PI/2);for(const k of[-1,1]){part(g,G.cone,k*.11,1.14,.5,.07,.24,.07);for(const z of[-.32,.32])part(g,G.box,k*.17,.24,z,.1,.5,.11)}part(g,G.cone,0,.8,-.68,.11,.55,.11,hide_,-2);eyes(g,.95,.74,.08,.035);return g},
 raven(){const g=new THREE.Group();part(g,G.ball,0,0,0,.14,.13,.3);part(g,G.cone,0,0,.36,.06,.2,.06,hide_,Math.PI/2);g.userData.wing=[-1,1].map(k=>{const w=new THREE.Group();part(w,G.box,k*.34,0,0,.68,.025,.26);g.add(w);return w});eyes(g,.06,.24,.07,.028);return g},
 bear(){const g=new THREE.Group();part(g,G.ball,0,1.15,-.1,.75,.85,.95);part(g,G.ball,0,1.75,.65,.46,.42,.44);part(g,G.ball,0,1.62,1.05,.22,.18,.22);for(const k of[-1,1]){part(g,G.ball,k*.3,2.16,.6,.14,.16,.1);for(const z of[-.6,.45])part(g,G.box,k*.5,.42,z,.32,.85,.36)}eyes(g,1.86,1.04,.17,.06);return g}};
const PACK={wolf:{sp:9,dmg:16,rate:.6,reach:1.1,t:10},bear:{sp:5,dmg:46,rate:1.1,reach:1.9,t:9,area:2.6}};
function beast(kind,side=1,power=1){const k=PACK[kind],g=BEAST[kind]();g.position.set(pos.x+Math.cos(S.yaw)*1.4*side,0,pos.z-Math.sin(S.yaw)*1.4*side);burst(V(g.position.x,.6,g.position.z),26,0x0a1a0c,4,.16);ring(0x5adc6a,2.6,.4,g.position);
 let cd=.3,ph=0;g.userData.beast=1;thing(k.t,(q,dt)=>{const p=g.position,e=cmd==='come'?null:cmd==='guard'?near(6)[0]:near(24,p)[0],to=e?e.m.g.position:V(pos.x+Math.cos(S.yaw)*1.6*side,0,pos.z-Math.sin(S.yaw)*1.6*side),dx=to.x-p.x,dz=to.z-p.z,d=Math.hypot(dx,dz)||1,stop=e?e.k.r+k.reach:.4;cd-=dt;
  if(cmd==='come'&&d<2.5){q.t+=dt*.7;heal(st.max*.012*dt)}
  if(d>stop){const s=Math.min(d-stop,k.sp*(cmd==='attack'?1.25:1)*dt);p.x+=dx/d*s;p.z+=dz/d*s;ph+=dt*14;p.y=Math.abs(Math.sin(ph))*.12;g.rotation.y=Math.atan2(dx,dz)}
  else if(e&&cd<=0){cd=k.rate;g.rotation.y=Math.atan2(dx,dz);burst(mid(e),12,0x7cff8c,4,.08);SFX.flesh();if(k.area){ring(0x5adc6a,k.area*1.6,.3,to);for(const o of near(k.area,to))hit(o,k.dmg*power)}else hit(e,k.dmg*power)}},
  g,()=>burst(V(g.position.x,.7,g.position.z),22,0x0a1a0c,4,.15))}
function ravens(n=3,power=1){near(20).slice(0,n).forEach((e,i)=>{const g=BEAST.raven(),from=V(pos.x+rnd(1.5,-1.5),3.4+i*.4,pos.z+rnd(1.5,-1.5));g.position.copy(from);let t=0;
 thing(1.2,(q,dt)=>{t+=dt*1.8;const to=foes.includes(e)?mid(e):g.position;g.position.lerpVectors(from,to,Math.min(1,t*t));g.lookAt(to);g.userData.wing.forEach((w,j)=>w.rotation.z=Math.sin(t*26)*(j?1:-1)*.7);
  if(t>=1){burst(g.position,16,0x7cff8c,5,.09);SFX.slash();hit(e,38*power);stun(e,.8);drop(q)}},g)})}
function snake(e){const g=new THREE.Group(),seg=Array.from({length:16},(_,i)=>part(g,G.ball,0,0,0,.14-i*.004,.14-i*.004,.14-i*.004));const head=seg[0];head.scale.set(.2,.15,.24);eyes(head,.5,.7,.5,.18);let t=0,dot=0;
 thing(4,(q,dt)=>{if(!foes.includes(e))return drop(q);t+=dt;const p=e.m.g.position,r=e.k.r+.12,h=e.k.h*1.6;g.position.set(p.x,0,p.z);seg.forEach((s,i)=>{const a=t*3-i*.55,up=Math.min(1,t*2.5);s.position.set(Math.cos(a)*r,(h-i*h/17)*up,Math.sin(a)*r)});stun(e,.2);if((dot+=dt)>.8){dot=0;hit(e,12)}},g)}

// ---------- команды стае: потяните кнопку ----------
let cmd='attack';
const CMD={attack:['Атаковать','↑'],guard:['Охранять','↓'],come:['Ко мне','↔']};
function command(c){if(!CMD[c])return;cmd=c;say('Стая: '+CMD[c][0].toLowerCase(),900);SFX.click();buzz(30);ring(0x5adc6a,c==='guard'?6:c==='come'?3:11,.4)}
const vcmd=document.createElement('button');vcmd.id='vcmd';vcmd.hidden=true;$('hud').append(vcmd);MOVABLE.push('vcmd');
{let from=null;vcmd.addEventListener('pointerdown',v=>{v.preventDefault();if(editing)return;from=[v.clientX,v.clientY];vcmd.setPointerCapture?.(v.pointerId)});
 vcmd.addEventListener('pointerup',v=>{if(!from)return;const dx=v.clientX-from[0],dy=v.clientY-from[1];from=null;
  command(Math.hypot(dx,dy)<18?{attack:'guard',guard:'come',come:'attack'}[cmd]:Math.abs(dx)>Math.abs(dy)?'come':dy<0?'attack':'guard')});
 vcmd.addEventListener('pointercancel',()=>from=null)}
// приручить ослабевшего особо опасного
const tameB=document.createElement('button');tameB.id='vtame';tameB.textContent='Приручить';tameB.hidden=true;$('hud').append(tameB);
const tameable=()=>near(7).find(e=>!e.k.big&&!e.k.human&&!BOSS[e.kind]&&e.hp<e.max*(e.elite?.6:.25));
let tameAt=-99;
function tame(){const e=tameable();if(!e||S.mode!=='play'||S.t-tameAt<20)return false;tameAt=S.t;const g=KIND[e.kind].make().g,power=e.elite?1.8:1,at=e.m.g.position.clone();g.position.copy(at);if(!g.parent)scene.add(g);
 const eye=glow(2,{color:0x5adc6a,opacity:.6});eye.position.y=e.k.h;g.add(eye);damage(e,1e9,{summon:true});burst(V(at.x,1,at.z),30,0x5adc6a,5,.12);ring(0x5adc6a,4,.5,at);SFX.growl();say('Приручён!',1200);
 let cd=.5,ph=0;g.userData.beast=1;g.userData.tamed=1;thing(20,(q,dt)=>{const p=g.position,t=cmd==='come'?null:cmd==='guard'?near(6)[0]:near(24,p)[0],to=t?t.m.g.position:V(pos.x-Math.cos(S.yaw)*2,0,pos.z+Math.sin(S.yaw)*2),dx=to.x-p.x,dz=to.z-p.z,d=Math.hypot(dx,dz)||1,stop=t?t.k.r+.9:.4;cd-=dt;
  if(d>stop){const s=Math.min(d-stop,5*dt);p.x+=dx/d*s;p.z+=dz/d*s;ph+=dt*11;p.y=Math.abs(Math.sin(ph))*.1;g.rotation.y=Math.atan2(dx,dz)}else if(t&&cd<=0){cd=.8;g.rotation.y=Math.atan2(dx,dz);burst(mid(t),10,0x7cff8c,4,.08);SFX.flesh();hit(t,22*power)}},g,()=>burst(V(g.position.x,1,g.position.z),22,0x0a1a0c,4,.15));return true}
tameB.addEventListener('pointerdown',v=>{v.preventDefault();tame()});

// ---------- приёмы, украденные Эхо ----------
const MOVE={
 claw:{n:'Когти',go(k){const l=cone(4,.4);for(let i=-1;i<2;i++)DOMAIN.slash(V(pos.x+Math.sin(S.face+i*.4)*2,1.2,pos.z+Math.cos(S.face+i*.4)*2),2.4,0x3ad6c8);for(const e of l)hit(e,56*k)}},
 lunge:{n:'Бросок',go(k){const e=target();if(!e)return;const from=pos.clone(),d=Math.max(0,dist(e)-e.k.r-.7),[dx,dz]=[e.m.g.position.x-pos.x,e.m.g.position.z-pos.z],l=Math.hypot(dx,dz)||1;face(e);pos.x+=dx/l*d;pos.z+=dz/l*d;collide(pos,.38);bolt(V(from.x,1,from.z),V(pos.x,1,pos.z),boltBlue,.14,.3,.1);S.inv=Math.max(S.inv,.5);hit(e,74*k);stun(e,1.2)}},
 volley:{n:'Залп',go(k){const l=near(22);if(!l.length)return;for(let i=0;i<5;i++)after(i*.1,()=>{const e=l[i%l.length];if(!foes.includes(e))return;bolt(V(pos.x,1.4,pos.z),mid(e),boltBlue,.07,.16,.15);SFX.shot();hit(e,28*k)})}},
 blast:{n:'Взрыв',go(k){const e=target();const p=e?e.m.g.position:pos;ring(0x3ad6c8,7,.45,p);burst(V(p.x,1,p.z),34,0x3ad6c8,9,.13);SFX.boom();S.shake=.6;for(const o of near(4.5,p)){hit(o,62*k);push(o,p.x,p.z,9)}}},
 roar:{n:'Рёв великана',go(k){ring(0xffffff,13,.55);ring(0x3ad6c8,16,.7);SFX.growl();S.shake=.9;for(const e of near(7)){hit(e,84*k);push(e,pos.x,pos.z,11);stun(e,1.5)}}}};
Object.assign(MOVE,{
 speed:{n:'Скорость',trait:1,go(){S.hspeed=8;ring(0x3ad6c8,4,.4);SFX.jump()}},
 armor:{n:'Броня',trait:1,go(){S.harmor=8;ring(0xbfe8ff,4,.4);SFX.block()}},
 jump:{n:'Прыжок',trait:1,go(){S.hjump=10;S.inv=Math.max(S.inv,.4);ring(0x3ad6c8,3,.4);SFX.jump()}}});
const traitOf=e=>e.elite==='armor'||/sold|police|brute|shield|guard|army/.test(e.kind)?'armor':e.elite==='rage'||/run|dog|wolf|fast/.test(e.kind)?'speed':/fly|spider|jump|leap|crow|bat/.test(e.kind)?'jump':null;
const slots=[];let load=0;
const slotBox=document.createElement('div');slotBox.id='eslots';slotBox.hidden=true;slotBox.innerHTML='<button></button><button></button><button></button><i><b></b></i>';$('hud').append(slotBox);
function useSlot(i){const m=slots[i];if(!m||S.mode!=='play'||S.castT>0)return;slots.splice(i,1);act('chain',.5);face(target());const k=load>=70?1.5:1;MOVE[m].go(k);say(MOVE[m].n+(k>1?' ×1,5':''),900)}
[...slotBox.querySelectorAll('button')].forEach((b,i)=>b.addEventListener('pointerdown',v=>{v.preventDefault();useSlot(i)}));
addEventListener('keydown',e=>{const i=['Digit5','Digit6','Digit7'].indexOf(e.code);if(i>=0&&!e.repeat)useSlot(i)});
function overload(){say('Перегрузка! Чужие приёмы бьют по вам',2000);const n=slots.length;slots.length=0;load=0;S.cds.h_steal=10;SFX.glass();SFX.boom();S.shake=1;screenBlood(3);burst(V(pos.x,1.2,pos.z),40,0x3ad6c8,8,.14);ring(0xff3040,6,.5);S.hp=Math.max(1,S.hp-st.max*(.08+.04*n))}
const trait_n={};
const moveOf=e=>{const t=traitOf(e);if(t&&(trait_n[t]=!trait_n[t]))return t;return attackOf(e)},attackOf=e=>e.k.big||BOSS[e.kind]?'roar':/bloat|bomb/.test(e.kind)?'blast':/spit|police|caller|scream|shoot|medic/.test(e.kind)?'volley':/run|dog|crawl|jump|leap/.test(e.kind)?'lunge':'claw';

// ---------- способности ----------
const AB_={
 steal:{n:'Кража',cd:4,d:'Забрать приём или свойство врага в одну из трёх ячеек. Жадность перегружает',go(){
   if(slots.length>=3){say('Все ячейки заняты — потратьте приём',1000);return false}
   const e=target(12);if(!e)return none();face(e);act('chain',.4);const c=mid(e);bolt(V(pos.x,1.4,pos.z),c,boltBlue,.1,.35,.25);burst(c,18,0x3ad6c8,4,.09);SFX.glass();hit(e,26);const m=moveOf(e);slots.push(m);load+=38;say(`Украдено: ${MOVE[m].n}`,1300);if(load>=100)after(.35,overload);return true}},
 glaive:{n:'Клинок',cd:5,d:'Широкий взмах перед собой',go(){face(target(6));act('chain',.4);SFX.slash();for(let i=-2;i<3;i++)after((i+2)*.03,()=>DOMAIN.slash(V(pos.x+Math.sin(S.face+i*.35)*2.3,1.2,pos.z+Math.cos(S.face+i*.35)*2.3),2.2,0x8afff0));for(const e of cone(4.2,.25))hit(e,48);return true}},
 mend:{n:'Штопка',cd:40,d:'Вернуть четверть здоровья',go(){if(S.hp>=st.max){say('Здоровье полное',700);return false}act('heal',.8);heal(st.max*.25);ring(0x3ad6c8,3,.6);burst(V(pos.x,1,pos.z),26,0x3ad6c8,3,.09);SFX.heal();return true}},
 wisp:{n:'Призрак',cd:30,d:'Светлячок-помощник стреляет 8 секунд',go(){act('summon',.5);const g=new THREE.Group();part(g,G.ball,0,0,0,.13,.13,.13,basic(0xd0fffa));g.add(glow(1.6,{color:0x3ad6c8}));let t=0,cd=.4;
   thing(8,(q,dt)=>{t+=dt;g.position.set(pos.x+Math.cos(t*2.4)*1.1,pos.y+2+Math.sin(t*4)*.15,pos.z+Math.sin(t*2.4)*1.1);if((cd-=dt)<0){const e=near(18)[0];if(e){cd=.55;bolt(g.position.clone(),mid(e),boltBlue,.05,.12,.1);hit(e,17)}}},g,()=>burst(g.position,16,0x3ad6c8,4,.08));return true}},

 combo:{n:'Серия',cd:5,d:'Пять быстрых ударов по ближайшему',go(){const e=target(4.5);if(!e||dist(e)>4.5){say('Подойдите ближе',700);return false}face(e);S.inv=Math.max(S.inv,.5);
   for(let i=0;i<5;i++)after(i*.14,()=>{const q=foes.includes(e)?e:near(4)[0];if(!q)return;face(q);S.act={n:'chain',t:.1,d:.3};const c=mid(q);c.x+=rnd(.3,-.3);c.y+=rnd(.4,-.3);burst(c,9,0xffa22a,5,.08);shock(c,0xffd080,i>3?2.4:1,.18);SFX.flesh();S.shake=Math.max(S.shake,.18);hit(q,i>3?34:15);if(i>3)push(q,pos.x,pos.z,8)});return true}},
 quake:{n:'Молот',cd:11,d:'Удар в землю: сбивает всех вокруг',go(){act('rage',.6);after(.18,()=>{ring(0xffa22a,11,.5);ring(0x1a0a00,8,.6);burst(V(pos.x,.3,pos.z),40,0x6a4020,8,.15);SFX.boom();S.shake=1;buzz([60,30,100]);for(const e of near(5.5)){hit(e,56);push(e,pos.x,pos.z,9);stun(e,1.6)}});return true}},
 rush:{n:'Таран',cd:6,d:'Рывок сквозь врагов, урон им и неуязвимость',go(){const dx=Math.hypot(vel.x,vel.z)>.5?Math.atan2(vel.x,vel.z):S.yaw;S.face=dx;S.dash={t:.3,x:Math.sin(dx),z:Math.cos(dx),sp:27};S.inv=Math.max(S.inv,.55);SFX.jump();const done=new Set;
   thing(.32,()=>{burst(V(pos.x,.8,pos.z),3,0xffa22a,2,.11);for(const e of near(1.7))if(!done.has(e)){done.add(e);hit(e,36);push(e,pos.x,pos.z,10);stun(e,.8)}});return true}},
 wind:{n:'Злость',cd:35,d:'Здоровье +15% и 6 секунд удары сильнее в полтора раза',go(){act('rage',.6);heal(st.max*.15);ring(0xffa22a,4,.5);SFX.growl();S.hfury=6;return true}},

 wolf:{n:'Волк',cd:9,hp:.08,d:'Волк рвёт врагов 10 секунд',go(){act('summon',.5);SFX.growl();beast('wolf');return true}},
 raven:{n:'Вороны',cd:7,hp:.08,d:'Три ворона бьют сверху и оглушают',go(){if(!near(20).length)return none();act('summon',.4);ravens(3);return true}},
 snake:{n:'Змея',cd:10,hp:.08,d:'Обвивает врага на 4 секунды',go(){const e=target();if(!e)return none();face(e);act('summon',.4);snake(e);SFX.spit();return true}},
 bear:{n:'Медведь',cd:35,hp:.3,d:'Огромный зверь бьёт по площади 9 секунд',go(){act('summon',.7);SFX.growl();S.shake=.7;beast('bear',-1);return true}},

 ward:{n:'Барьер',cd:22,d:'4 секунды урон не проходит, враги не подойдут',go(){act('rage',.4);SFX.block();const m=new THREE.Mesh(new THREE.SphereGeometry(2,24,14),basic(0x4aa8ff,{transparent:true,opacity:.16,side:THREE.DoubleSide,depthWrite:false}));let t=0;
   thing(4,(q,dt)=>{t+=dt;S.inv=Math.max(S.inv,.15);m.position.set(pos.x,pos.y+1,pos.z);m.scale.setScalar(1+Math.sin(t*7)*.025);for(const e of near(2.4))if(!e.k.big){const dx=e.m.g.position.x-pos.x,dz=e.m.g.position.z-pos.z,l=Math.hypot(dx,dz)||1;e.m.g.position.x=pos.x+dx/l*2.4;e.m.g.position.z=pos.z+dz/l*2.4}},m,()=>ring(0x4aa8ff,5,.4));return true}},
 push:{n:'Волна',cd:7,d:'Отбрасывает всех перед вами',go(){face(target(9));act('chain',.4);SFX.boom();S.shake=.5;for(let i=1;i<5;i++)after(i*.045,()=>ring(0x4aa8ff,i*1.7,.3,V(pos.x+Math.sin(S.face)*i*1.7,0,pos.z+Math.cos(S.face)*i*1.7)));for(const e of cone(9,.45)){hit(e,38);push(e,pos.x,pos.z,15);stun(e,.7)}return true}},
 pull:{n:'Омут',cd:11,d:'Стягивает врагов в одну точку',go(){const[fx,fz]=fwd(),t=aim(.25),c=t?t.m.g.position.clone():V(pos.x+fx*6,0,pos.z+fz*6);act('summon',.4);SFX.gong();let n=0;
   thing(1.3,(q,dt)=>{if((n-=dt)<0){n=.2;ring(0x4aa8ff,7,.25,c)}for(const e of near(8,c))if(!e.k.big){const p=e.m.g.position,dx=c.x-p.x,dz=c.z-p.z,l=Math.hypot(dx,dz)||1,s=Math.min(Math.max(0,l-.5),10*dt);p.x+=dx/l*s;p.z+=dz/l*s;stun(e,.15)}},null,()=>{burst(V(c.x,1,c.z),30,0x4aa8ff,8,.12);ring(0xffffff,6,.35,c);SFX.boom();for(const e of near(3.2,c))hit(e,46)});return true}},
 ray:{n:'Луч',cd:13,d:'Пробивает всех на линии',go(){face(aim(.3));act('chain',.6);SFX.flash();S.shake=.6;const fx=Math.sin(S.face),fz=Math.cos(S.face),from=V(pos.x+fx*.6,pos.y+1.35,pos.z+fz*.6),to=V(pos.x+fx*26,pos.y+1.35,pos.z+fz*26);bolt(from,to,boltBlue,.34,.35,.04);bolt(from,to,boltBlue,.12,.5,.35);
   for(const e of live()){const dx=e.m.g.position.x-pos.x,dz=e.m.g.position.z-pos.z,along=dx*fx+dz*fz;if(along>0&&along<26&&Math.abs(dx*fz-dz*fx)<e.k.r+.8)hit(e,82)}return true}},

 cut:{n:'Разрез',cd:3,d:'Разрез по цели на расстоянии',go(){const e=target(18);if(!e)return none();face(e);act('chain',.35);const c=mid(e);DOMAIN.slash(c,2.8,0xe0304a);SFX.slash();hit(e,e.hmark?66:44);return true}},
 web:{n:'Сеть',cd:10,d:'Много разрезов по области',go(){const e=target(18);if(!e)return none();face(e);act('chain',.5);const c=e.m.g.position.clone();ring(0xe0304a,8,.5,c);
   for(let i=0;i<5;i++)after(i*.11,()=>{for(let j=0;j<3;j++)DOMAIN.slash(V(c.x+rnd(3,-3),rnd(2.2,.3),c.z+rnd(3,-3)),rnd(3.4,1.6),j?0xe0304a:0xffffff);SFX.slash();for(const o of near(4,c))hit(o,o.hmark?19:13)});return true}},
 mark:{n:'Метка',cd:12,d:'Помечает до пяти врагов: разрезы по ним сильнее',go(){const l=near(20).slice(0,5);if(!l.length)return none();act('summon',.4);SFX.gong();for(const e of l){if(e.hmark)e.m.g.remove(e.hmark);e.hmark=glow(1.1,{color:0xff2040});e.hmark.position.y=e.k.h*2+.4;e.hmark.userData.noflash=1;e.m.g.add(e.hmark);bolt(V(pos.x,1.6,pos.z),mid(e),boltRed,.03,.25,.3)}return true}},
 reap:{n:'Жатва',cd:14,d:'Подрывает все метки и лечит за убитых',go(){const l=live().filter(e=>e.hmark);if(!l.length){say('Сначала поставьте метки',900);return false}act('rage',.6);SFX.boom();S.shake=.8;let dead=0;for(const e of l){const c=mid(e);DOMAIN.slash(c,3.6,0xffffff);DOMAIN.slash(c,3,0xe0304a);burst(c,20,0x8a0a10,7,.12);e.m.g.remove(e.hmark);e.hmark=null;hit(e,95);if(!foes.includes(e))dead++}
   if(dead){heal(st.max*.05*dead);burst(V(pos.x,1.2,pos.z),20,0xe0304a,3,.08)}return true}}};

// ---------- кнопки ----------
const IDS=Object.keys(AB_),ICON={1:'right:104px;bottom:104px',2:'right:104px;bottom:184px',3:'right:184px;bottom:264px',4:'right:184px;bottom:184px'};
const btns=[1,2,3,4].map(i=>{const e=document.createElement('button');e.id='ab-h'+i;e.className='ab hab';e.hidden=true;e.innerHTML='<i></i><span></span><em></em>';$('hud').append(e);MOVABLE.push('ab-h'+i);
 e.addEventListener('pointerdown',v=>{v.preventDefault();if(!editing)cast(i-1)});return e});
addEventListener('keydown',e=>{const i=['Digit1','Digit2','Digit3','Digit4'].indexOf(e.code);if(i>=0&&!e.repeat)cast(i)});
function cast(i){const h=HEROES[kit()];if(!h.ab||S.mode!=='play'||S.castT>0||S.fin||S.clash||S.pick)return;audio();if(S.tired>0){say('Вы выдохлись — подождите',700);return}
 const id=h.ab[i],q=AB_[id],key='h_'+id,free=S.dom2?.k===h.dom;
 if(S.cds[key]>0)return;
 const price=q.hp&&!free?Math.round(st.max*q.hp):0;
 if(price&&S.hp<=price){say('Не хватает здоровья на призыв',1000);return}
 const ok=q.go();if(!ok)return;
 if(price){S.hp-=price;screenBlood(1)}
 S.cds[key]=q.cd*(free?.3:1)}

const useBase=useAb;useAb=function(id){const h=HEROES[kit()];
 if(!h.ab){useBase(id);if(id==='domain'&&S.pick)for(const b of document.querySelectorAll('#dpick>div button'))b.hidden=Object.values(HEROES).some(q=>q.dom&&DOMAIN.LIST[q.dom].n===b.children[0].textContent);return}
 if(id!=='domain')return;
 if(S.mode!=='play'||DOMAIN.active()||S.castT>0||S.fin||S.punch||S.clash)return;audio();
 if(S.tired>0){say('Вы выдохлись — подождите',700);return}
 if(!meta.dom?.[h.dom]){say('Территорию надо купить в магазине: 1200 монет',1800);SFX.click();return}
 if(S.meter<100){say(`Шкала территории: ${Math.floor(S.meter)}%`,900);return}
 if(S.bossDom>0&&DOMAIN.clash){S.meter=0;S.kind=h.dom;DOMAIN.clash(h.dom,false);return}
 const go=()=>{S.meter=0;DOMAIN.cast(h.dom)};if(DOMAIN.ritual)DOMAIN.ritual(h.dom,go);else go()};

const HIDE=['dash','pulse','chain','heal','shadow','rage','gren','ten','art','next'];
const hudPrev=hudCombat;hudCombat=function(){hudPrev();const h=HEROES[kit()];
 if(!h.ab){for(const b of btns)b.hidden=true;return}
 if(!editing)for(const id of HIDE){const e=$('ab-'+id);if(e)e.hidden=true}
 btns.forEach((e,i)=>{const id=h.ab[i],q=AB_[id],left=Math.max(0,S.cds['h_'+id]||0);e.hidden=false;
  e.style.setProperty('--h',h.c);e.children[0].style.setProperty('--k',(left/q.cd).toFixed(3));const label=q.n,num_=left>0?String(Math.ceil(left)):'';
  if(e.children[1].textContent!==label)e.children[1].textContent=label;if(e.children[2].textContent!==num_)e.children[2].textContent=num_;e.classList.toggle('wait',left>0)})};
function packHud(){const k=kit(),play=S.mode==='play';slotBox.hidden=!(play&&k==='echo');if(!slotBox.hidden){[...slotBox.querySelectorAll('button')].forEach((b,i)=>{const t=slots[i]?MOVE[slots[i]].n:'';if(b.textContent!==t)b.textContent=t;b.classList.toggle('on',!!t)});const bar=slotBox.lastChild.firstChild;bar.style.transform=`scaleX(${clamp(load/100,0,1)})`;bar.style.background=load>=70?'#ff3040':'#3ad6c8'}
 const pack=k==='vozhak'&&things.some(q=>q.mesh?.userData.beast);vcmd.hidden=!(play&&(pack||editing&&k==='vozhak'));if(!vcmd.hidden){const t=CMD[cmd][1]+' '+CMD[cmd][0];if(vcmd.textContent!==t)vcmd.textContent=t}
 tameB.hidden=!(play&&k==='vozhak'&&S.t-tameAt>=20&&tameable())}

// ---------- силуэт: герой остаётся чёрным, у каждого свой знак ----------
let worn=null,signs=[];
function wear(){const k=kit();if(k===worn)return;worn=k;for(const s of signs)s.parent?.remove(s);signs=[];if(k==='max')return;const c=color(),m=basic(c);
 const add=(par,o)=>{o.userData.noflash=1;par.add(o);signs.push(o);return o};
 const halo=new THREE.Mesh(new THREE.RingGeometry(.5,.58,32).rotateX(-Math.PI/2),basic(c,{transparent:true,opacity:.6,depthWrite:false}));halo.position.y=.06;add(hero.g,halo);
 const sign=new THREE.Group();add(hero.g,sign);sign.userData.k=k;
 if(k==='echo')for(let i=0;i<3;i++){const a=i*TAU/3;part(sign,G.cone,Math.cos(a)*.55,1.7,Math.sin(a)*.55,.06,.2,.02,m)}
 if(k==='kastet')for(const a of hero.arm){const q=glow(.45,{color:c});add(a.h,q)}
 if(k==='vozhak'){const r=BEAST.raven();r.scale.setScalar(.75);r.position.set(.34,1.78,-.04);for(const w of r.userData.wing)w.rotation.z=w.children[0].position.x>0?-1.2:1.2;sign.add(r)}
 if(k==='shtil'){const q=new THREE.Mesh(new THREE.TorusGeometry(.3,.018,6,36),m);q.position.set(0,2.18,0);q.rotation.x=Math.PI/2;sign.add(q)}
 if(k==='zhnec'){part(sign,G.box,.05,1.3,-.34,.05,1.5,.05,basic(0x200408),0,.55);const q=new THREE.Mesh(new THREE.TorusGeometry(.5,.035,4,24,2.1),m);q.position.set(-.05,1.55,-.36);q.rotation.z=.9;sign.add(q)}}

// ---------- территории ----------
const grad=(x,w,h,stops)=>{const g=x.createLinearGradient(0,0,0,h);for(const[p,c]of stops)g.addColorStop(p,c);x.fillStyle=g;x.fillRect(0,0,w,h)};
const rings=(x,c,list)=>{x.strokeStyle=c;for(const[r,w]of list){x.lineWidth=w;x.beginPath();x.arc(256,256,r,0,7);x.stroke()}};
function arena(id,theme,info,sky,floor,mode){TH[id]={c:theme,d:.02};
 DOMAIN.add(id,{sign:[[-.12,.5,.42],[.12,.5,.42]],hd:.12,...info},{init(d){d.cd=.3;mode.init?.(d)},tick(d,dt){mode.tick(d,dt)},final(d){S.shake=1.1;mode.final(d)},end(d){mode.end?.(d)}},sky,floor)}
const inR=()=>DOMAIN.inR();
const beat=(d,dt,every,f)=>{if((d.cd-=dt)<0){d.cd=every;f(inR())}};
arena('h_echo',[0x1a6a66,0x041412,0xd0fff8,0x0a2a28,0x3ad6c8],{n:'Архив',d:'Эхо: украденные приёмы бьют сами, способности почти без перезарядки',c:'#3ad6c8',f:'Все голоса'},
 (x,w,h)=>{grad(x,w,h,[[0,'#010807'],[.4,'#0a3a38'],[.54,'#4ae0d0'],[.6,'#061c1a']]);for(let i=0;i<34;i++){const px=i*w/34,top=h*(.18+Math.random()*.2);x.fillStyle='#03100f';x.fillRect(px,top,w/40,h*.56-top);x.fillStyle='rgba(140,255,240,.7)';for(let y=top+8;y<h*.54;y+=14)x.fillRect(px+4,y,w/70,3)}},
 x=>{x.fillStyle='#062220';x.fillRect(0,0,512,512);rings(x,'#3ad6c8',[[240,6],[180,2],[90,4]]);x.strokeStyle='#1a7a70';x.lineWidth=2;for(let i=0;i<=512;i+=64){x.beginPath();x.moveTo(i,0);x.lineTo(i,512);x.moveTo(0,i);x.lineTo(512,i);x.stroke()}},
 {tick(d,dt){beat(d,dt,.9,l=>{if(!l.length)return;const keys=Object.keys(MOVE).filter(k=>k!=='lunge'&&!MOVE[k].trait),k=keys[Math.floor(Math.random()*keys.length)];face(l[0]);MOVE[k].go(.45)})},
  final(){for(const k of['claw','volley','blast','roar'])MOVE[k].go(.8)}});
arena('h_kastet',[0x7a4008,0x160a02,0xffe8c0,0x2a1606,0xffa22a],{n:'Ринг',d:'Кастет: удары сами находят врага и крепнут с каждым',c:'#ffa22a',f:'Гонг'},
 (x,w,h)=>{grad(x,w,h,[[0,'#0c0500'],[.42,'#4a2204'],[.55,'#ffb040'],[.6,'#1a0c02']]);x.fillStyle='#060200';for(let i=0;i<260;i++){const px=Math.random()*w,py=h*(.4+Math.random()*.15);x.beginPath();x.arc(px,py,7,0,7);x.fill();x.fillRect(px-9,py+5,18,30)}x.fillStyle='#fff0c0';for(let i=0;i<8;i++){x.beginPath();x.arc((i+.5)*w/8,h*.14,11,0,7);x.fill()}},
 x=>{x.fillStyle='#3a2008';x.fillRect(0,0,512,512);x.strokeStyle='#ffa22a';x.lineWidth=10;x.strokeRect(70,70,372,372);x.lineWidth=4;x.strokeRect(92,92,328,328);rings(x,'#ffd080',[[70,8]])},
 {init(d){d.n=0;d.cd=.4},tick(d,dt){S.hfury=Math.max(S.hfury||0,.2);beat(d,dt,.45,l=>{const e=l[0];if(!e)return;const c=mid(e);face(e);bolt(V(pos.x,1.3,pos.z),c,boltRed,.08,.12,.2);shock(c,0xffa22a,2,.22);burst(c,10,0xffd080,6,.09);SFX.flesh();hit(e,Math.min(34,13+d.n++*1.5));stun(e,.4)})},
  final(d){ring(0xffffff,20,.6);ring(0xffa22a,26,.8);SFX.gong();SFX.boom();for(const e of inR()){hit(e,70+Math.min(50,d.n*3));push(e,pos.x,pos.z,12);stun(e,2)}}});
arena('h_vozhak',[0x1c5a24,0x030c04,0xd8ffd8,0x08200c,0x5adc6a],{n:'Логово',d:'Вожак: вся стая выходит разом, призывы бесплатны',c:'#5adc6a',f:'Охота'},
 (x,w,h)=>{grad(x,w,h,[[0,'#010501'],[.42,'#0e3a14'],[.55,'#7aff90'],[.6,'#041004']]);x.fillStyle='#010602';for(let i=0;i<80;i++){const px=i*w/80+Math.random()*9,t=h*(.22+Math.random()*.2);x.beginPath();x.moveTo(px-22,h*.57);x.lineTo(px,t);x.lineTo(px+22,h*.57);x.fill()}x.fillStyle='#b0ffb8';for(let i=0;i<26;i++){const px=Math.random()*w,py=h*(.42+Math.random()*.12);x.fillRect(px,py,4,3);x.fillRect(px+11,py,4,3)}},
 x=>{x.fillStyle='#08180a';x.fillRect(0,0,512,512);x.fillStyle='#3a9a46';for(let i=0;i<60;i++){const px=Math.random()*512,py=Math.random()*512;x.beginPath();x.arc(px,py,9,0,7);x.fill();for(let k=-1;k<2;k++){x.beginPath();x.arc(px+k*10,py-13+Math.abs(k)*4,4,0,7);x.fill()}}rings(x,'#5adc6a',[[244,6]])},
 {init(d){beast('wolf',1,.4);beast('wolf',-1,.4);beast('bear',1,.35);d.cd=1},tick(d,dt){beat(d,dt,2.6,()=>ravens(2,.4))},
  final(){ravens(6,.6);ring(0x5adc6a,24,.8);SFX.growl();for(const e of inR()){hit(e,60);stun(e,1.5)}}});
arena('h_shtil',[0x1c4a8a,0x030a18,0xe0f0ff,0x0a1a34,0x4aa8ff],{n:'Тишина',d:'Штиль: все вокруг замирают, боссы вязнут',c:'#4aa8ff',f:'Прибой'},
 (x,w,h)=>{grad(x,w,h,[[0,'#010408'],[.4,'#0c2a58'],[.55,'#c8e8ff'],[.62,'#0a2040'],[1,'#030810']]);x.strokeStyle='rgba(200,232,255,.55)';x.lineWidth=2;for(let i=0;i<60;i++){const py=h*.57+Math.random()*h*.2,px=Math.random()*w;x.beginPath();x.moveTo(px,py);x.lineTo(px+30+Math.random()*70,py);x.stroke()}x.fillStyle='#eaf6ff';x.beginPath();x.arc(w*.5,h*.22,44,0,7);x.fill()},
 x=>{x.fillStyle='#08203c';x.fillRect(0,0,512,512);for(let r=30;r<256;r+=28)rings(x,r%56?'#4aa8ff':'#1a5a9a',[[r,2]])},
 {tick(d,dt){for(const e of inR())e.stun=Math.max(e.stun||0,e.k.big?.05:.25);if(Math.random()<dt*(inR().some(e=>e.k.big)?8:0))for(const e of inR())if(e.k.big)e.stun=Math.max(e.stun,.4);beat(d,dt,1.2,l=>{ring(0x4aa8ff,14,.9);for(const e of l)hit(e,11)})},
  final(){ring(0xffffff,28,.7);SFX.boom();for(const e of inR()){burst(mid(e),14,0x4aa8ff,7,.1);hit(e,100);push(e,pos.x,pos.z,14)}}});
arena('h_zhnec',[0x6a0a18,0x0c0204,0xffd0d0,0x200408,0xe0304a],{n:'Бойня',d:'Жнец: разрезы сыплются по всем вокруг',c:'#e0304a',f:'Последний колос'},
 (x,w,h)=>{grad(x,w,h,[[0,'#050002'],[.4,'#42040e'],[.54,'#ff3048'],[.6,'#120204']]);x.strokeStyle='#080001';x.lineWidth=3;for(let i=0;i<700;i++){const px=Math.random()*w,py=h*(.56+Math.random()*.04);x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+4,py-26,px+14,py-30-Math.random()*26);x.stroke()}x.lineWidth=14;x.beginPath();x.arc(w*.5,h*.24,66,.5,3.6);x.stroke()},
 x=>{x.fillStyle='#1c0408';x.fillRect(0,0,512,512);x.strokeStyle='#7a1020';x.lineWidth=2;for(let i=0;i<900;i++){const px=Math.random()*512,py=Math.random()*512;x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.random()*14-7,py-16);x.stroke()}rings(x,'#e0304a',[[244,7],[150,2]])},
 {tick(d,dt){beat(d,dt,.55,l=>{for(let i=0;i<3;i++)DOMAIN.slash(V(pos.x+rnd(9,-9),rnd(3,.4),pos.z+rnd(9,-9)),rnd(3,1.4),i?0xe0304a:0xffffff);if(!l.length)return;SFX.slash();for(const e of l.slice(0,6)){DOMAIN.slash(mid(e),2.2,0xe0304a);hit(e,e.hmark?17:11)}})},
  final(){SFX.slash();SFX.boom();for(const e of inR()){const c=mid(e);DOMAIN.slash(c,5,0xffffff);DOMAIN.slash(c,4,0xe0304a);hit(e,e.hmark?170:95)}}});

// ---------- выбор героя ----------
const style=document.createElement('style');style.textContent=`
.hab,#vcmd,#vtame,#eslots button{touch-action:none;font:inherit;color:#fff}
#eslots{position:absolute;left:50%;translate:-50% 0;bottom:calc(8px + env(safe-area-inset-bottom,0px));display:grid;grid-template-columns:repeat(3,64px);gap:6px}
#eslots button{height:44px;border:0;background:#08201ecc;box-shadow:inset 0 0 0 1px #3ad6c855;font-size:10.5px;font-weight:800;text-transform:uppercase;line-height:1.1;padding:2px}
#eslots button.on{background:#0e4a44;box-shadow:inset 0 0 0 2px #3ad6c8,0 0 12px #3ad6c8}
#eslots>i{grid-column:1/-1;height:4px;background:#000a}#eslots>i b{display:block;height:100%;transform-origin:left}
#vcmd{position:absolute;left:50%;translate:-50% 0;bottom:calc(10px + env(safe-area-inset-bottom,0px));min-width:130px;height:44px;border:0;border-radius:22px;background:#0c2410e0;box-shadow:inset 0 0 0 2px #5adc6a;font-weight:800;font-size:13px;text-transform:uppercase}
#vtame{position:absolute;left:50%;translate:-50% 0;bottom:calc(62px + env(safe-area-inset-bottom,0px));height:40px;padding:0 18px;border:0;border-radius:20px;background:#2a6a1a;box-shadow:0 0 16px #5adc6a;font-weight:800;text-transform:uppercase}
.hab{width:72px!important;height:72px!important;border-color:var(--h)!important;background:radial-gradient(circle at 50% 25%,color-mix(in srgb,var(--h) 55%,#000),#0b0507 72%)!important}
#ab-h1{${ICON[1]}}#ab-h2{${ICON[2]}}#ab-h3{${ICON[3]}}#ab-h4{${ICON[4]}}
@media(max-height:480px){#ab-h1{right:108px;bottom:90px}#ab-h2{right:190px;bottom:10px}#ab-h3{right:188px;bottom:90px}#ab-h4{right:108px;bottom:170px}}
#hpick{position:fixed;inset:0;z-index:40;overflow:auto;display:flex;flex-direction:column;align-items:center;justify-content:safe center;gap:10px;padding:14px;background:#070203ee}
#hpick[hidden]{display:none}#hpick h3{margin:0;font-style:italic;font-size:20px;text-transform:uppercase}
#hpick>div{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;width:min(100%,780px)}
#hpick button{display:flex;flex-direction:column;gap:3px;text-align:left;padding:9px 10px;border:0;background:#140a0e;box-shadow:inset 3px 0 0 var(--c),inset 0 0 0 1px #ffffff22;color:#eee;font:inherit}
#hpick button.sel{box-shadow:inset 3px 0 0 var(--c),inset 0 0 0 2px var(--c)}
#hpick b{color:var(--c);font-size:17px;text-transform:uppercase}#hpick span{font-size:11.5px;line-height:1.3;opacity:.85}#hpick small{font-size:10.5px;opacity:.6}
@media(orientation:portrait){#hpick>div{grid-template-columns:repeat(2,minmax(0,1fr))}}`;document.head.append(style);
const ov=document.createElement('div');ov.id='hpick';ov.hidden=true;ov.innerHTML='<h3>Кем идём?</h3><div></div>';document.body.append(ov);
let need=false;
for(const[k,h]of Object.entries(HEROES)){const b=document.createElement('button');b.dataset.k=k;b.style.setProperty('--c',h.c);b.innerHTML='<b></b><span></span><small></small>';b.children[0].textContent=h.n;b.children[1].textContent=h.d;
 b.children[2].textContent=h.ab?h.ab.map(i=>AB_[i].n).join(' · ')+' — территория «'+DOMAIN.LIST[h.dom].n+'»':'';
 b.onclick=()=>choose(k);ov.children[1].append(b)}
function choose(k){store.kit=k;slots.length=0;load=0;need=false;ov.hidden=true;save();wear();SFX.click();if(S.mode==='play')hudCombat()}
function ask(){if(window.NO_PICK)return;need=true}
function show(){ov.hidden=false;input.fire=false;input.x=input.y=0;touches.clear();stickHome();for(const b of ov.querySelectorAll('button'))b.classList.toggle('sel',b.dataset.k===kit())}
const chPrev=chapter;chapter=function(...q){ask();return chPrev(...q)};
const survPrev=startSurvival;startSurvival=function(){ask();return survPrev()};

// ---------- ход ----------
const updPrev=update;update=function(dt){
 if(need){if(ov.hidden)show();return}
 const leap=S.hjump>0&&input.jump&&S.air<.12;updPrev(dt);if(leap&&vel.y>0)vel.y=12.5;if(S.mode!=='play')return;wear();
 for(const q of[...later])if((q.t-=dt)<=0){later.splice(later.indexOf(q),1);q.f()}
 for(const q of[...things]){if(!things.includes(q))continue;q.tick?.(q,dt);if((q.t-=dt)<=0)drop(q)}
 if(S.hfury>0)S.hfury-=dt;
 if(load>0)load=Math.max(0,load-(5-slots.length)*dt);
 if(S.harmor>0)S.harmor-=dt;if(S.hjump>0)S.hjump-=dt;
 if(S.hspeed>0){S.hspeed-=dt;pos.x+=vel.x*dt*.5;pos.z+=vel.z*dt*.5;collide(pos,.38)}
 packHud();
 const sign=signs[signs.length>1?1:0];if(sign?.userData.k==='echo')sign.rotation.y+=dt*2};
const dmgPrev=damage;damage=function(e,d,o={}){if(S.hfury>0&&kit()==='kastet'&&!o.summon)d*=1.5;dmgPrev(e,d,o)};
const modePrev=setMode;setMode=function(m){modePrev(m);if(m!=='play'&&m!=='count'&&m!=='pause')ov.hidden=true;if(m==='menu'||m==='over')need=false};
const clearPrev=resetCombat;resetCombat=function(){for(const q of[...things])drop(q);later.length=0;slots.length=0;load=0;cmd='attack';tameAt=-99;S.hfury=S.hspeed=S.harmor=S.hjump=0;slotBox.hidden=vcmd.hidden=tameB.hidden=true;clearPrev()};
const hurtPrev=hurt;hurt=function(d){if(S.harmor>0)d*=.5;if(cmd==='guard'&&kit()==='vozhak'&&things.some(q=>q.mesh?.userData.beast))d*=.75;hurtPrev(d)};
window.HERO_KITS={HEROES,AB:AB_,MOVE,ravens,choose,cast,kit,slots,useSlot,command,tame,get cmd(){return cmd},get load(){return load},get need(){return need}};
})();
