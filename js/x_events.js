// Открытый мир: случайные события — крик о помощи, отключение света, караван припасов, сирена.
// Не чаще раза в пару минут; не начинаются при заданиях на ходу, сбросе с неба и рядом с целью сюжета.
(()=>{
const TAU=6.283;
const toon=c=>new THREE.MeshToonMaterial({color:c,emissive:c,emissiveIntensity:.12});
const lit=c=>new THREE.MeshBasicMaterial({color:c,fog:false});

// ---------- общие вещи: создаются один раз ----------
const beamM=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.24,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,side:THREE.DoubleSide});
const beam=new THREE.Mesh(new THREE.CylinderGeometry(.35,.6,30,8,1,true),beamM);beam.userData.noflash=true;beam.visible=false;scene.add(beam);
const part=(g,m,x,y,z,w,h,d)=>{const o=new THREE.Mesh(cube,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.userData.noflash=true;g.add(o);return o};
const pack=g=>{window.WORLDS?.compact(g);for(const m of g.children)if(m.isMesh&&!m.geometry.attributes.normal)m.geometry.computeVertexNormals()};
// щиток с рубильником
const panel=new THREE.Group(),panelLamp=lit(0xff3020);{const body=new THREE.Group();part(body,toon(0x4a5058),0,.8,0,1,1.6,.5);part(body,toon(0xc8a018),0,1.25,.27,.7,.18,.04);part(body,toon(0x101216),0,.75,.27,.55,.55,.04);part(body,toon(0x8a1018),.12,.8,.34,.09,.36,.09);pack(body);panel.add(body);part(panel,panelLamp,0,1.72,0,.22,.14,.22);panel.visible=false;scene.add(panel)}
// грузовик каравана, нос смотрит в +z
const truck=new THREE.Group();{const b=new THREE.Group(),green=toon(0x4a5a30),tarp=toon(0x6a5a3a),black=toon(0x0c0d0f),glass=toon(0x6a96a8);
 part(b,green,0,1.25,1.65,2.1,1.5,1.3);part(b,glass,0,1.6,2.32,1.8,.6,.04);part(b,green,0,.75,-.55,2.2,.35,3.3);part(b,tarp,0,1.75,-.7,2.1,1.6,2.9);
 part(b,toon(0x9a2a22),0,1.75,-2.17,.9,.24,.03);part(b,toon(0x9a2a22),0,1.75,-2.17,.24,.9,.03);
 for(const s of[-1,1]){for(const z of[1.6,-.6,-1.7])part(b,black,s*1.02,.42,z,.34,.84,.84);part(b,lit(0xfff0c0),s*.7,.95,2.32,.3,.2,.04);part(b,lit(0xff2818),s*.85,.75,-2.22,.25,.14,.03)}
 pack(b);truck.add(b);truck.visible=false;scene.add(truck)}
// темнота и газ — один слой поверх картинки, под кнопками
const veil=document.createElement('div');veil.id='owveil';veil.style.cssText='position:fixed;inset:0;pointer-events:none;display:none';document.body.insertBefore(veil,$('hud'));
const DARK='radial-gradient(ellipse 36% 62% at 50% 54%,#fff2c010 0,#00000000 38%,#000004b0 66%,#000003f2 100%)';
const GAS='radial-gradient(ellipse at center,#5a000830 0,#4a100ca0 60%,#2a0204e6 100%)';
const css=document.createElement('style');css.textContent=`
#owev{position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 108px);max-width:46vw;padding:4px 12px;border-radius:9px;background:#14070ae0;border:1px solid #ff405080;color:#ffe9c0;font:800 13px/1.3 Rubik,sans-serif;text-align:center;pointer-events:none;display:none}
#owev i{display:inline-block;font-style:normal;margin-right:6px;color:#ffd66a}
@keyframes owflick{0%,30%,60%{opacity:0}15%,45%,100%{opacity:1}}`;document.head.append(css);
const bar=document.createElement('div');bar.id='owev';bar.innerHTML='<i>▲</i><span></span>';document.body.append(bar);
const arrow=bar.firstChild,label=bar.lastChild;
let hero_=null;
function survivor(){if(hero_)return hero_;const a=new Actor(Math.random()<.5),c=mat(0xb8862a,.55);a.m.g.traverse(q=>{if(q.isMesh&&(q.material===M.shirt||q.material===M.dress))q.material=c});if(a.m.gun)a.m.gun.visible=false;a.m.g.userData.ribbon.visible=false;a.g.visible=false;return hero_=a}

// ---------- состояние ----------
const E={ev:null,wait:rnd(110,80),bag:[],barT:0};
const room=()=>S.room||S.houseRoom;
const ordinary=e=>!e.k.fixed&&!e.k.big&&!e.owBoss;
const dist=(x,z)=>Math.hypot(pos.x-x,pos.z-z);
const inB=(x,z,m=4)=>Math.abs(x)<L.x-m&&z>L.z0+m&&z<L.z1-m;
const calm=(x,z)=>inB(x,z)&&OPENW.unlocked(OPENW.distAt(x,z))&&Math.hypot(x,z+3)>27&&OPENW.campPos().every(c=>Math.hypot(c.x-x,c.z-z)>13)&&!window.OWROOMS?.inside(x,z);
function spotAround(min,max,rad){for(let i=0;i<60;i++){const a=rnd(TAU),r=rnd(max,min),x=pos.x+Math.sin(a)*r,z=pos.z+Math.cos(a)*r;if(calm(x,z)&&free(x,z,rad))return[x,z]}return null}
// заражённые события: общий потолок тот же, дальние уступают место
function send(ev,cx,cz,n,max=3){const quest=window.MYSTERY?.state.q?.foes;const far=foes.filter(e=>ordinary(e)&&!ev.foes.includes(e)&&!e.wanted&&!e.golden&&!quest?.includes(e)&&e.m.g.position.distanceTo(pos)>20);
 while(far.length&&foes.filter(ordinary).length+n>max){const e=far.pop();foes.splice(foes.indexOf(e),1);scene.remove(e.m.g)}
 const room_=Math.min(n,max-foes.filter(ordinary).length);let k=0;const dn=OPENW.distAt(cx,cz),lvl=Math.max(1,dn.dg);
 for(let i=0;i<40&&k<room_;i++){const a=rnd(TAU),r=rnd(10,6),x=cx+Math.sin(a)*r,z=cz+Math.cos(a)*r;
  if(!inB(x,z,1)||!free(x,z,.6)||dist(x,z)<6)continue;const e=OPENW.spawnKind(k===2?'runner':'zombie',[x,z],lvl);S.wave=OPENW.distAt(pos.x,pos.z).dg;e.cd=Math.max(e.cd,1.2);e.bite=1;ev.foes.push(e);k++}
 if(k)SFX.growl();return k}
const alive=ev=>ev.foes.filter(e=>foes.includes(e)||window.HELD?.has(e));
function reward(r,x,z,title){const got=[];if(r.coins){coins(r.coins);got.push(r.coins+' монет')}
 if(r.ammo){for(const k in meta.own)if(meta.own[k]&&WPN[k]&&!WPN[k].melee)meta.res[k]=(meta.res[k]||0)+(k==='shotgun'?Math.ceil(r.ammo/4):r.ammo);got.push('патроны')}
 if(r.gren){meta.gren+=r.gren;got.push('граната')}if(r.med){S.hp=st.max;got.push('здоровье')}
 say(`${title}: ${got.join(', ')}`,2800);SFX.coin();burst(new V3(x,1,z),30,0xffd040,5,.1);save()}
const mark=(ev,x,z,col)=>{ev.x=x;ev.z=z;beamM.color.setHex(col);beam.position.set(x,15,z);beam.visible=true};
const dark=on=>{veil.style.background=on?DARK:'';veil.style.animation=on?'owflick 1.1s steps(1,end)':'';veil.style.display=on?'block':'none';if(!on){hemi.intensity=.9;sun.intensity=.45}};

// ================= СОБЫТИЯ =================
// start возвращает false, если сейчас негде; tick возвращает текст строки или null, когда всё кончено
const EV={
// крик о помощи
cry:{start(ev){const p=spotAround(24,36,1.6);if(!p)return false;const a=survivor();a.g.position.set(p[0],0,p[1]);a.g.rotation.x=0;a.g.visible=true;a.pose('reach');
  mark(ev,p[0],p[1],0xffc040);ev.t=75;ev.hp=100;ev.on=false;ev.dead=0;say('«Помогите! Кто-нибудь!» Жёлтый луч',3200);SFX.gong();return true},
 tick(ev,dt){const a=survivor();a.update(dt);
  if(ev.dead){a.g.rotation.x=Math.max(-1.45,a.g.rotation.x-dt*3);return(ev.dead-=dt)<=0?null:'Вы не успели'}
  const d=dist(ev.x,ev.z);a.turn(Math.atan2(pos.x-ev.x,pos.z-ev.z));
  if(!ev.on&&d<15){ev.on=send(ev,ev.x,ev.z,3)>0;if(ev.on){a.pose('clutch');say('«Они вокруг! Не дайте им подойти!»',2200)}}
  let near=0;for(const e of foes)if(!e.sleep&&Math.hypot(e.m.g.position.x-ev.x,e.m.g.position.z-ev.z)<1.6)near++;
  if(ev.on){ev.hp-=dt*(1.6+near*7);if(!alive(ev).length){reward({coins:Math.round(rnd(200,140)),ammo:16,med:Math.random()<.3},ev.x,ev.z,'Выживший спасён');return null}}
  else ev.t-=dt;
  if(ev.hp<=0||ev.t<=0){ev.dead=5;const c=new V3(ev.x,1,ev.z);bleed(c,true);bleed(c,true);puddle(a.g.position,1.8);SFX.die();say('Крик оборвался',2400);return'Вы не успели'}
  return ev.on?`Спасите выжившего · жизнь ${Math.ceil(ev.hp)}`:`Зовут на помощь · ${Math.round(d)} м · ${Math.ceil(ev.t)} с`}},
// отключение света
dark:{start(ev){const p=spotAround(20,30,1.2);if(!p)return false;panel.position.set(p[0],0,p[1]);panel.rotation.y=Math.atan2(pos.x-p[0],pos.z-p[1]);panel.visible=true;panelLamp.color.setHex(0xff3020);
  ev.col={x:p[0],z:p[1],hx:.45,hz:.45,top:1.6};SOL.push(ev.col);mark(ev,p[0],p[1],0x60a0ff);ev.t=80;ev.hold=0;ev.next=7;ev.done=0;dark(true);say('Свет погас. Фонарь включён. Найдите щиток',3200);SFX.zap();return true},
 tick(ev,dt){hemi.intensity=.28;sun.intensity=.1;
  if(ev.done)return(ev.done-=dt)<=0?null:'Свет есть';
  ev.t-=dt;const d=dist(ev.x,ev.z);S.ow.spawnT=Math.max(S.ow.spawnT,2);
  if((ev.next-=dt)<=0){ev.next=11;send(ev,pos.x,pos.z,d<9?2:1)}
  if(d<2.4){if(!ev.hold)SFX.click();ev.hold+=dt;if(ev.hold>=4){ev.done=2;dark(false);beam.visible=false;panelLamp.color.setHex(0x40ff70);SFX.gong();reward({coins:180,ammo:16,gren:Math.random()<.35?1:0},ev.x,ev.z,'Свет включён')}}else ev.hold=Math.max(0,ev.hold-dt*2);
  if(!ev.done&&ev.t<=0){say('Свет вернулся сам. Припасы из щитка растащили',2600);return null}
  return d<2.4?`Держите рубильник · ${Math.max(0,Math.ceil(4-ev.hold))} с`:`Щиток · ${Math.round(d)} м · ${Math.ceil(ev.t)} с`}},
// караван припасов: грузовик едет по улице, пока вы рядом
car:{start(ev){
  const road=[];for(const x of[-24,24])road.push({x,z:pos.z,ax:0});for(const z of[-27,27])road.push({x:pos.x,z,ax:1});road.sort((a,b)=>dist(a.x,a.z)-dist(b.x,b.z));
  for(const r of road){if(dist(r.x,r.z)>34)continue;for(const s of Math.random()<.5?[1,-1]:[-1,1])for(const off of[10,16,22]){const dx=r.ax?s:0,dz=r.ax?0:s,x=r.x+dx*off,z=r.z+dz*off;
    let ok=calm(x,z);for(let k=-2;ok&&k<=40;k+=2)ok=inB(x+dx*k,z+dz*k,2)&&OPENW.unlocked(OPENW.distAt(x+dx*k,z+dz*k))&&free(x+dx*k,z+dz*k,1.15);
    if(!ok||dist(x,z)<10)continue;
    Object.assign(ev,{dx,dz,left:36,hp:100,t:45,waves:0,next:0,on:false,done:0,col:{x,z,hx:r.ax?2.3:1.1,hz:r.ax?1.1:2.3,top:2.5}});SOL.push(ev.col);
    truck.position.set(x,0,z);truck.rotation.set(0,Math.atan2(dx,dz),0);truck.visible=true;mark(ev,x,z,0x60ff90);say('Караван припасов! Проводите грузовик (зелёный луч)',3200);SFX.gong();return true}}
  return false},
 tick(ev,dt){
  if(ev.done)return(ev.done-=dt)<=0?null:(ev.hp>0?'Караван прошёл':'Грузовик разбит');
  const d=dist(ev.x,ev.z);if(d<12&&!ev.on){ev.on=true;say('«Держись рядом! Без прикрытия не поедем»',2400);Music.play('fight')}
  if(!ev.on){if((ev.t-=dt)<=0){say('Караван ушёл без прикрытия',2200);return null}return`Караван · ${Math.round(d)} м · ждёт ${Math.ceil(ev.t)} с`}
  S.ow.spawnT=Math.max(S.ow.spawnT,2);
  if((ev.next-=dt)<=0&&ev.waves<3&&alive(ev).length<2&&send(ev,ev.x+ev.dx*5,ev.z+ev.dz*5,ev.waves?3:2,4)){ev.waves++;ev.next=7}
  let hit=0;for(const e of alive(ev)){const q=Math.hypot(e.m.g.position.x-ev.x,e.m.g.position.z-ev.z);hit+=q<3.4?5:q<11?.8:0}
  ev.hp-=hit*dt;
  if(ev.hp<=0){ev.done=4;explode(new V3(ev.x,1.2,ev.z),5,60);say('Грузовик разбит. Груз пропал',2600);Music.play('tense');return'Грузовик разбит'}
  if(d<13&&ev.left>0){const v=Math.min(ev.left,1.7*dt);ev.left-=v;ev.x+=ev.dx*v;ev.z+=ev.dz*v;ev.col.x=ev.x;ev.col.z=ev.z;truck.position.set(ev.x,0,ev.z);beam.position.set(ev.x,15,ev.z)}
  if(d>45){say('Вы бросили караван',2200);return null}
  if(ev.left<=0&&!alive(ev).length){ev.done=3;Music.play('tense');reward({coins:Math.round(160+ev.hp*1.6),ammo:32,gren:1,med:ev.hp>70},ev.x,ev.z,'Караван доведён');return'Караван прошёл'}
  return`Груз цел на ${Math.ceil(ev.hp)}% · ${ev.left>0?(d<13?`осталось ${Math.ceil(ev.left)} м`:'подойдите ближе'):'отбейте грузовик'}`}},
// сирена: санобработка города, спасают только стены
siren:{start(ev){let best=null,bd=32;const look=(x,z)=>{const d=dist(x,z);if(d<bd&&inB(x,z,1)&&OPENW.unlocked(OPENW.distAt(x,z))){bd=d;best=[x,z]}};
  for(const t of window.OWROOMS?.list||[])look(...OWROOMS.W(t,0,t.HD+.7));for(const h of window.OWBREAK?.houses||[])look(h.x,h.z+h.front*4.1);
  if(!best||bd<7)return false;mark(ev,best[0],best[1],0xff3020);Object.assign(ev,{t:25,gas:0,next:0,howl:0,out:0});say('СИРЕНА! Газ с вертолётов. Бегите под крышу!',3400);return true},
 tick(ev,dt){const inside=!!room();if((ev.howl-=dt)<=0&&(ev.gas<=0||ev.gas>10)){ev.howl=2.4;snd('sawtooth',380,920,1.2,.07,1);snd('sawtooth',920,380,1.2,.05,1)}
  beam.visible=!inside;
  if(ev.t>0){ev.t-=dt;if(ev.t<=0){ev.gas=15;veil.style.background=GAS;veil.style.animation='';SFX.boom()}return inside?`Укрытие найдено · газ через ${Math.ceil(ev.t)} с`:`Укрытие · ${Math.round(dist(ev.x,ev.z))} м · ${Math.ceil(ev.t)} с`}
  ev.gas-=dt;veil.style.display=inside?'none':'block';
  if(!inside){ev.out+=dt;if((ev.next-=dt)<=0){ev.next=1.5;hurt(7);if(S.mode==='over'){$('res').textContent=$('res').textContent.replace('Заражённые оказались быстрее.','Газ не оставил шансов.');return null}}}
  if(ev.gas<=0){if(ev.out<4)reward({coins:ev.out<.5?150:80,ammo:16},pos.x,pos.z,'Переждали');else say('Газ рассеялся. Еле живы',2400);return null}
  return inside?`Переждите под крышей · ${Math.ceil(ev.gas)} с`:`ГАЗ! Внутрь! · ${Math.ceil(ev.gas)} с`}}};

function finish(){const ev=E.ev;if(!ev)return;E.ev=null;E.wait=rnd(220,150);
 if(ev.col){const i=SOL.indexOf(ev.col);if(i>=0)SOL.splice(i,1)}
 beam.visible=panel.visible=truck.visible=false;if(hero_)hero_.g.visible=false;if(ev.id==='dark'||ev.id==='siren')dark(false);bar.style.display='none'}
function start(id){if(E.ev||!S.open)return false;const ev={id,foes:[],x:0,z:0};if(!EV[id].start(ev))return false;E.ev=ev;if(ev.id==='cry'){const a=survivor();if(a.g.parent!==scene)scene.add(a.g)}return true}
// идёт задание на ходу, сброс, территория или герой в доме — не мешаем
const busy=()=>window.MYSTERY?.state.q||window.MYSTERY?.state.gold||window.MYSTERY?.state.star||OPENW.def()?.on||OPENW.esc()||window.OWDROP?.state.on||S.domain>0||S.clash||S.dom2||S.fin||room()||(S.by||0)>.5||foes.some(e=>!ordinary(e)&&!e.k.fixed);
function quietSpot(){const g=OPENW.goal(),d=OPENW.def();return Math.hypot(pos.x,pos.z+3)>24&&!(g&&dist(g.p[0],g.p[1])<22)&&!(d&&dist(d.x,d.z)<40)}
function tick(dt){const ev=E.ev;
 if(!ev){if(busy()||!quietSpot()||(E.wait-=dt)>0)return;
  if(!E.bag.length)E.bag=['cry','dark','car','siren'].sort(()=>Math.random()-.5);
  for(let i=E.bag.length-1;i>=0;i--)if(start(E.bag[i])){E.bag.splice(i,1);return}
  E.wait=10;return}
 if(S.domain>0||S.clash)return;
 if(OPENW.def()?.on||OPENW.esc()||(ev.id!=='siren'&&dist(ev.x,ev.z)>90)){finish();return}
 if(window.OWDROP&&!OWDROP.state.on)OWDROP.state.wait=Math.max(OWDROP.state.wait,25); // сброс с неба подождёт
 const text=EV[ev.id].tick(ev,dt);
 if(S.mode==='over')return finish();
 if(text===null||E.ev!==ev)return finish();
 if((E.barT-=dt)<=0){E.barT=.15;const dx=ev.x-pos.x,dz=ev.z-pos.z,fx=Math.sin(S.yaw),fz=Math.cos(S.yaw);
  arrow.style.transform=`rotate(${Math.round(Math.atan2(dz*fx-dx*fz,dx*fx+dz*fz)*57.3)}deg)`;if(label.textContent!==text)label.textContent=text}
 beamM.opacity=.2+Math.sin(S.t*5)*.08}

// новый район на своих ногах — маленькая находка разведчика, один раз на район
let seenT=4;
function explore(dt){if((seenT-=dt)>0)return;seenT=1.5;if(E.ev||busy()||S.horde||window.XNET?.N.on)return;const d=OPENW.distAt(pos.x,pos.z),o=OPENW.data(),v=o.visited||(o.visited={});if(!d?.id||v[d.id])return;
 v[d.id]=1;if(Object.keys(v).length<2){save();return}const part=Math.random()<.5?'scrap':'chem';coins(40);window.CRAFT?.give(part,2);seenT=6;say(`Разведан район: ${d.n}. +40 монет и припасы`,2600);SFX.pick();save()}
const updPrev=update;update=function(dt){updPrev(dt);if(S.open&&S.mode==='play'){tick(dt);explore(dt)}};
const clearPrev=resetCombat;resetCombat=function(){clearPrev();finish();E.wait=rnd(110,80)};
// в меню, на карте и в разговоре слой и строка спрятаны
let hidden=false;
const modePrev=setMode;setMode=function(m){modePrev(m);if(!E.ev)return;const off=m!=='play';if(off){if(!hidden){hidden=veil.style.display==='block';veil.style.display='none'}bar.style.display='none'}else{if(hidden)veil.style.display='block';hidden=false;bar.style.display='block'}};
const startPrev=start;start=function(id){const ok=startPrev(id);if(ok){bar.style.display='block';E.barT=0;label.textContent=''}return ok};
const X=OPENW.x,ovPrev=X.overlay;X.overlay=(x,P,k)=>{ovPrev?.(x,P,k);if(E.ev){const[a,b]=P(E.ev.x,E.ev.z);OPENW.diamond(x,a,b,11*k,'#ff5040')}};
window.OWEVENTS={state:E,start:id=>start(id),stop:finish};
})();
