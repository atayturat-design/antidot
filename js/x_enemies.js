// Повадки заражённых: не все замечают героя сразу (спят, едят, стоят спиной), слышат выстрелы и бег,
// со спины их можно убрать тихо ножом, в зданиях ждут засады, группа заходит с боков.
// Число заражённых не растёт. Стены и этажи настоящие: сквозь них не ходят и не бьют.
// Выключается window.NO_STEALTH=1. Подключать после всех боевых файлов, перед perf.js.
(()=>{
const QUIET=3.2,KINDS=['zombie','runner'],FLANK=['zombie','runner','crawler','leaper','dog','brute'];
const off=()=>window.NO_STEALTH;
const hyp=Math.hypot;

// ---------- стены и этажи ----------
// есть ли между двумя точками стена (низкие вещи не в счёт); y — пол того, кто смотрит
function walled(x0,z0,x1,z1,y){const ax=Math.min(x0,x1),bx=Math.max(x0,x1),az=Math.min(z0,z1),bz=Math.max(z0,z1),dx=x1-x0,dz=z1-z0;
 for(const o of SOL){if(!o.hx||o.on===false||o.top<y+2.4||o.x+o.hx<ax||o.x-o.hx>bx||o.z+o.hz<az||o.z-o.hz>bz)continue;
  let lo=0,hi=1;
  if(Math.abs(dx)>1e-6){const u=(o.x-o.hx-x0)/dx,w=(o.x+o.hx-x0)/dx;lo=Math.max(lo,Math.min(u,w));hi=Math.min(hi,Math.max(u,w))}
  if(Math.abs(dz)>1e-6){const u=(o.z-o.hz-z0)/dz,w=(o.z+o.hz-z0)/dz;lo=Math.max(lo,Math.min(u,w));hi=Math.min(hi,Math.max(u,w))}
  if(lo<=hi)return true}
 return false}
const inRoom=(t,p)=>{const dx=p.x-t.x,dz=p.z-t.z;return Math.abs(dx*t.co-dz*t.si)<t.HW&&Math.abs(dx*t.si+dz*t.co)<t.HD};
function roomAt(p){const l=window.OWROOMS?.list;if(!l||!S.open)return null;for(const t of l)if(Math.abs(p.x-t.x)<16&&Math.abs(p.z-t.z)<16&&inRoom(t,p))return t;return null}
const houseAt=p=>S.open&&window.OWBREAK?.houses.find(h=>Math.abs(p.x-h.x)<3.9&&Math.abs(p.z-h.z)<3.4);
const baseY=e=>e.m.g.position.fy??0;
// заражённый на другом этаже: не виден, не ходит, не бьёт и сам неуязвим
const apart=(e,h)=>e.m.g.position.fy!==undefined&&Math.abs((e.m.g.position.sh??e.m.g.position.fy)-(S.by||0))>h;
const otherFloor=e=>apart(e,2.4);
// достаёт ли враг до героя: тот же этаж и между ними нет стены
function canReach(e){const p=e.m.g.position;
 if(apart(e,1.6))return false;
 if(p.fy===undefined&&(S.by||0)>1.5)return false;
 return !walled(p.x,p.z,pos.x,pos.z,baseY(e))}

// свой пол у каждого заражённого внутри здания, и на дома они не залезают
const colPrev=collide;collide=function(p,rad,step){const res=colPrev(p,rad,step);
 if(p===pos)return res;
 if(p.fy!==undefined)res.floor=p.fy;
 const h=res.hit;if(h&&h.houseWall)res.hit=h.tall||(h.tall={x:h.x,z:h.z,hx:h.hx,hz:h.hz,top:40});
 return res};
let marked=null;
function markWalls(){const hs=window.OWBREAK?.houses;if(!hs||marked===hs)return;marked=hs;for(const h of hs)for(const c of h.cols)c.houseWall=true}

// ---------- незаметившие ----------
const meals=[];
const meatG=new THREE.BoxGeometry(1,1,1);
function meal(x,y,z){const g=new THREE.Group(),P=(m,u,v,w,sx,sy,sz,ry=0)=>{const o=new THREE.Mesh(meatG,m);o.position.set(u,v,w);o.scale.set(sx,sy,sz);o.rotation.y=ry;o.userData.noflash=true;g.add(o)};
 P(M.pants,0,.1,0,.34,.2,.8,.3);P(M.gore,.04,.18,.18,.3,.12,.34,-.2);P(M.zskin,.14,.14,.52,.2,.18,.22);P(M.pants,-.2,.07,-.5,.13,.12,.5,-.4);P(M.bone,.1,.24,.06,.04,.04,.24,.5);
 g.position.set(x,y,z);levelG.add(g);meals.push(g);puddle(g.position,1.1);const i=meals.length-1;decal(x,z,.75,y);if(meals.length>5)levelG.remove(meals.shift());return g}
function makeIdle(e,type,h){const p=e.m.g.position;
 e.idle={type,h,sus:0,t:rnd(9),munch:rnd(2,.5)};e.noRise=true;e.stun=.2;e.m.g.rotation.y=h;
 if(e.mark)e.mark.visible=false;
 if(type==='feed'){const x=p.x+Math.sin(h)*.75,z=p.z+Math.cos(h)*.75;meal(x,p.y,z)}}
function wake(e,why){const I=e.idle;if(!I)return;e.idle=null;if(e.mark)e.mark.visible=true;
 e.stun=why==='ambush'?.1:.55;e.cd=Math.max(e.cd,.8);e.bite=Math.max(e.bite,.7);e.lunge=why==='ambush'?.25:rnd(4,2);
 num(a.copy(e.m.g.position).setY(e.m.g.position.y+2),'!','crit');SFX.growl();
 // рычание будит соседей рядом, но не через стену
 const p=e.m.g.position;for(const o of foes)if(o!==e&&o.idle){const q=o.m.g.position;if(hyp(p.x-q.x,p.z-q.z)<5&&Math.abs(p.y-q.y)<1.5&&!walled(p.x,p.z,q.x,q.z,baseY(e)))o.idle.call=rnd(.6,.25)}}
// шум: выстрел, взрыв, удар
function noise(x,z,rad){if(off())return;let n=0;for(const e of foes){if(!e.idle||otherFloor(e))continue;const p=e.m.g.position,d=hyp(p.x-x,p.z-z);
  if(d<(walled(x,z,p.x,p.z,baseY(e))?rad*.55:rad)){e.idle.call=.15+d*.018;n++}}
 return n}
const behind=e=>{const p=e.m.g.position,h=e.m.g.rotation.y,dx=pos.x-p.x,dz=pos.z-p.z,d=hyp(dx,dz)||1;return(dx*Math.sin(h)+dz*Math.cos(h))/d<-.2};
function sense(e,dt){const I=e.idle,p=e.m.g.position,dx=pos.x-p.x,dz=pos.z-p.z,d=hyp(dx,dz)||.01;
 I.t+=dt;if(I.call!==undefined&&(I.call-=dt)<=0)return wake(e);
 if(d>10||Math.abs(pos.y-p.y)>1.6){I.sus=0;return}
 const loud=hyp(vel.x,vel.z)>QUIET||!S.ground||S.dash>0||S.ride;
 const front=(dx*Math.sin(I.h)+dz*Math.cos(I.h))/d>.35;
 let r;
 if(I.type==='sleep')r=loud?3.4:1.05;
 else if(I.type==='feed')r=front?(loud?5:3.2):(loud?4:.85);
 else if(I.type==='lurk'){if(d>2.3&&d<5.5&&!walled(p.x,p.z,pos.x,pos.z,baseY(e))&&behind(e)===false&&(dx*Math.sin(S.face)+dz*Math.cos(S.face))>0){say('Засада!',900);return wake(e,'ambush')}r=1}
 else r=front?(loud?9:6.5):(loud?4.5:1.2);
 if(d<r&&!walled(p.x,p.z,pos.x,pos.z,baseY(e))){I.sus+=dt*(d<r*.5?3.5:1.8);if(I.sus>=1){if(I.type==='lurk')say('Засада!',900);return wake(e,I.type==='lurk'?'ambush':'')}}
 else I.sus=Math.max(0,I.sus-dt)}
// поза поверх обычной анимации
function pose(e,dt){const I=e.idle,j=e.m.j,g=e.m.g;g.rotation.y=I.h;const t=I.t,set=(n,x,y=0,z=0)=>j[n].rotation.set(x,y,z);
 e.m.b.position.set(0,0,0);e.m.b.rotation.set(0,0,0);
 if(I.type==='feed'){const bob=Math.sin(t*5.5),rip=Math.max(0,Math.sin(t*1.7));j.hips.position.y=.46;set('hips',.2);set('chest',.85+bob*.07-rip*.25,Math.sin(t*2.2)*.12);set('neck',.25+bob*.12-rip*.4);set('head',.25+bob*.16,Math.sin(t*3.1)*.2,Math.sin(t*9)*.08*rip);set('jaw',.25+Math.abs(Math.sin(t*9))*.4);
  set('l0',-1.5,0,-.2);set('k0',2.1);set('f0',-.5);set('l1',-.2,0,.2);set('k1',1.9);set('f1',.6);
  set('s0',-1.15+bob*.2,0,-.2);set('e0',-.5);set('s1',-1.05-bob*.2,0,.2);set('e1',-.7)}
 else if(I.type==='sleep'){const br=Math.sin(t*1.5);j.hips.position.y=.17;set('hips',-.25);set('chest',.5+br*.04,0,.12);set('neck',.55);set('head',.3+br*.03,0,.3);set('jaw',.3);
  set('l0',-1.3,0,-.22);set('k0',.12);set('f0',.3);set('l1',-1.75,0,.18);set('k1',1.25);set('f1',0);
  set('s0',-.1,0,-.25);set('e0',-.35);set('s1',-.45,0,.2);set('e1',-.7)}
 else{const sw=Math.sin(t*.9),tw=Math.sin(t*2.7)>.95?Math.sin(t*40)*.25:0;j.hips.position.y=.86;set('hips',0,0,sw*.05);set('chest',.25+Math.sin(t*1.8)*.03,sw*.07);set('neck',.4);set('head',.25,tw,.3*sw+tw);set('jaw',.2);
  set('l0',0,0,-.06);set('k0',.12);set('f0',-.06);set('l1',0,0,.06);set('k1',.12);set('f1',-.06);
  set('s0',.08+sw*.05,0,-.14);set('e0',-.18);set('s1',-.05-sw*.05,0,.14);set('e1',-.22)}}

// ---------- появление ----------
let ambient=false;
const stepPrev=stepTick;stepTick=function(dt){ambient=true;try{stepPrev(dt)}finally{ambient=false}};
// место впереди по ходу героя, чтобы незаметившего было видно
function ahead(){for(let i=0;i<14;i++){const an=S.yaw+rnd(.8,-.8),d=rnd(21,12),x=pos.x+Math.sin(an)*d,z=pos.z+Math.cos(an)*d;
  if(Math.abs(x)>L.x-1||z<L.z0+1||z>L.z1-1||!free(x,z,1.1)||window.OWROOMS?.inside(x,z)||houseAt({x,z})||!(NAV.f[NAV.id(x,z)]<70))continue;
  const got=window.OPENW?.campPos?.().some(c=>hyp(c.x-x,c.z-z)<11);if(got)continue;return[x,z]}return null}
const eligible=e=>KINDS.includes(e.kind)&&e.m.j&&!e.k.big&&!e.k.fixed&&!e.k.human&&!e.owBoss;
const spawnPrev=spawn;spawn=function(kind,at){const e=spawnPrev(kind,at);if(off()||e.k.fixed)return e;
 const p=e.m.g.position,t=roomAt(p);
 if(t){p.fy=t.hy;p.y=t.hy;e.room=t}
 if(!eligible(e))return e;
 if(t||at&&houseAt(p))makeIdle(e,Math.random()<.5?'feed':'sleep',rnd(3.14,-3.14));
 else if(ambient){
  if(S.open){const def=window.OPENW?.def?.();if(!def?.on&&!window.OPENW.esc?.()?.on&&Math.random()<.6){const q=ahead();if(q){p.set(q[0],0,q[1]);const away=Math.atan2(p.x-pos.x,p.z-pos.z)+rnd(1,-1);makeIdle(e,Math.random()<.45?'feed':Math.random()<.5?'sleep':'stand',away)}}}
  else{const s=cur();if(s&&(s.t==='goto'||s.t==='get')&&!s.time&&!S.surv&&Math.random()<.4)makeIdle(e,Math.random()<.5?'feed':'stand',Math.atan2(p.x-pos.x,p.z-pos.z)+rnd(.8,-.8))}}
 return e};

// ---------- засады в зданиях ----------
let visited=new Set;
const questRoom=(t,lvl)=>Object.values(window.OPENW?.Q||{}).some(q=>q.st.some(s=>s.room===t&&s.lvl===lvl));
function ambush(){const t=roomAt(pos);if(!t)return;const lvl=t.lvl||0;if(Math.abs((S.by||0)-lvl*3)>.1)return;
 const key=t.x.toFixed(1)+'|'+t.z.toFixed(1)+'|'+lvl;if(visited.has(key))return;visited.add(key);
 if(t.roof&&(lvl===2||lvl===4)||lvl===t.top&&t.roof)return; // там свои встречи
 if(t.residents.some(q=>q.f===lvl)||questRoom(t,lvl)||foes.length>=3||window.OPENW?.def?.()?.on||Math.random()>.32)return;
 const s=Math.random()<.5?-1:1,door=lvl===0&&Math.random()<.6,
  u=door?s*2.05:s*Math.max(.6,t.HW-(t.top?t.SW+.7:1)),v=door?t.HD-.85:-(t.HD-1.5);
 for(const[du,dv]of[[u,v],[-u,v],[u*.6,v],[u,v*.6]]){const[x,z]=OWROOMS.W(t,du,dv);if(!free(x,z,.3)||hyp(x-pos.x,z-pos.z)<2.4)continue;
  const e=spawn(Math.random()<.75?'zombie':'runner',[x,z]);if(!e.idle)return;
  const type=door?'lurk':Math.random()<.55?'feed':'sleep',h=Math.atan2(t.x-x,t.z-z);
  if(type!=='feed'&&meals.length&&e.idle.type==='feed')levelG.remove(meals.pop());
  e.idle.type=type;e.idle.h=type==='feed'?h+Math.PI:h;e.m.g.rotation.y=e.idle.h;
  if(type==='feed')meals.at(-1)?.position.set(x+Math.sin(e.idle.h)*.75,p_y(e),z+Math.cos(e.idle.h)*.75);
  return}}
const p_y=e=>e.m.g.position.y;

// ---------- тихое убийство ----------
let mark=null,backW=null,backT=0;
function target(){let best=null,bd=2.3;if(off()||S.mode!=='play'||S.fin||S.domain>0||S.ride)return null;
 for(const e of foes){if(!e.idle)continue;const p=e.m.g.position,d=hyp(p.x-pos.x,p.z-pos.z);
  if(d<bd&&Math.abs(p.y-pos.y)<1&&(e.idle.type==='sleep'||behind(e))&&!walled(pos.x,pos.z,p.x,p.z,baseY(e))){bd=d;best=e}}
 return best}
function takedown(e){const p=e.m.g.position;
 S.face=Math.atan2(p.x-pos.x,p.z-pos.z);hero.g.rotation.y=S.face;
 if(S.w!=='knife'&&meta.own.knife){backW=S.w;backT=.6;setWeapon('knife')}
 S.swingD=S.swing=.42;S.lastSwing=S.t;S.cool=.5;
 const ride=S.ride;S.ride=true; // без шумного добивания-ролика
 e.idle=null;if(e.mark)e.mark.visible=true;S.ride=ride;
 if(window.FIN?.back?.(e)){backW=null;return}
 S.ride=true;damage(e,e.hp*30+999,{melee:'knife',crit:true,quiet:true});
 S.ride=ride;S.stop=.07;buzz(45);SFX.flesh();say('Тихо',700)}
const actPrev=actionTick;actionTick=function(){mark=target();const b_=$('talk');
 if(mark&&!(S.open&&S.ow?.near)){if(b_.textContent!=='Тихо убить')b_.textContent='Тихо убить';if(b_.hidden)b_.hidden=false;return}
 // кнопку после себя возвращаем прежнему хозяину
 if(b_.textContent==='Тихо убить'){b_.textContent='';b_.hidden=true}
 actPrev();if(S.open&&!b_.hidden&&b_.textContent===''){b_.hidden=true}};
const doPrev=doAction;doAction=function(){if($('talk').textContent==='Тихо убить'){audio();if(mark&&foes.includes(mark))takedown(mark);return}doPrev()};

// ---------- урон ----------
const dmgPrev=damage;damage=function(e,d,o={}){
 if(off())return dmgPrev(e,d,o);
 if(d<1e4&&apart(e,1.6))return;
 if(o.melee&&!o.quiet){const p=e.m.g.position;if(walled(pos.x,pos.z,p.x,p.z,baseY(e)))return}
 let silent=!!o.quiet;
 if(e.idle){
  // нож в спину снимает сразу; катана и топор — только сильнее
  if(o.melee==='knife'&&(e.idle.type==='sleep'||behind(e))){d=Math.max(d,e.hp*30+999);silent=true;o={...o,crit:true}}
  else if(o.melee&&behind(e))d*=1.5;
  if(!silent)wake(e);else{e.idle=null;if(e.mark)e.mark.visible=true}}
 dmgPrev(e,d,o)};
const hurtPrev=hurt;hurt=function(d){hurtPrev(d)};
const firePrev=fire;fire=function(t){const c0=S.cool,w=S.w;firePrev(t);if(off()||!(S.cool>c0))return;
 if(!WPN[w].melee)noise(pos.x,pos.z,w==='shotgun'?30:w==='rifle'?24:21);else noise(pos.x,pos.z,3)};
window.NOISE=noise;
const explodePrev=explode;explode=function(p,r,d,own){noise(p.x,p.z,34);explodePrev(p,r,d,own)};

// ---------- обход с боков ----------
let order=0;
function flank(dt){let first=null,fd=1e9,n=0;
 for(const e of foes){if(e.idle||!FLANK.includes(e.kind)||otherFloor(e))continue;const p=e.m.g.position,d=hyp(p.x-pos.x,p.z-pos.z);if(d>16)continue;n++;if(d<fd){fd=d;first=e}}
 if(n<2)return;
 for(const e of foes){if(e===first||e.idle||!FLANK.includes(e.kind)||otherFloor(e))continue;
  if(e.blind||e.stun>0||e.atk>0||e.wind>0||e.pounce>0||e.leap||e.ps||e.held||e.heldBy)continue;
  const p=e.m.g.position,d=hyp(p.x-pos.x,p.z-pos.z);if(d<2.3||d>16)continue;
  const mx=p.x-e.px,mz=p.z-e.pz,m=hyp(mx,mz);if(!(m>=1e-4&&m<=.6))continue;
  if(!e.fs)e.fs=++order%2?1:-1;
  const q=e.fs*Math.min(1.2,(d-2.3)*.4),c_=Math.cos(q),s_=Math.sin(q),nx=mx*c_+mz*s_,nz=mz*c_-mx*s_;
  p.x=e.px+nx;p.z=e.pz+nz;const h=collide(p,e.k.r,.7);if(h.hit){e.fs=-e.fs;e.fw=1.2}
  e.m.g.rotation.y=Math.atan2(nx,nz)}}

// ---------- кадр ----------
let hint=false;
const updPrev=update;update=function(dt){
 if(off()||S.mode!=='play'||S.castT>0||S.fin){updPrev(dt);return}
 markWalls();
 for(const e of foes){const p=e.m.g.position;e.px=p.x;e.pz=p.z;
  // кто зашёл в здание с улицы, остаётся на своём этаже
  if(S.open){const t=e.room&&inRoom(e.room,p)?e.room:roomAt(p);if(t!==e.room||t&&p.fy===undefined){e.room=t;if(t){p.fy??=Math.max(0,Math.floor((p.y+.6)/3)*3)}else{delete p.fy;delete p.sh}}}
  if(otherFloor(e)){e.stun=Math.max(e.stun||0,.2);if(e.m.g.visible){e.m.g.visible=false;e.hidF=true}follow(e,dt)}
  else{if(e.hidF){e.hidF=false;e.m.g.visible=true}
   // застрял на ступенях у перил — нагоняет так же, как с другого этажа
   if(p.sh!==undefined&&apart(e,1)&&Math.abs(p.sh-e.ush)<.005)follow(e,dt);else e.up=0;e.ush=p.sh}
  if(e.idle){e.stun=.2;e.lunge=Math.max(e.lunge||0,3)}
  else if(!e.k.big&&!e.k.fly&&(e.atk>0||e.cd<=.1||e.bite<=.1||e.wind>0||e.pounce>0||e.lunge<=.1)){
   // за стеной или этажом выше — ни укуса, ни плевка, ни прыжка
   if(hyp(p.x-pos.x,p.z-pos.z)<14&&!canReach(e)){e.bite=Math.max(e.bite,.2);e.atk=0;e.wind=0;e.pounce=0;e.lunge=Math.max(e.lunge||0,.6);if(!e.k.range||hyp(p.x-pos.x,p.z-pos.z)<3)e.cd=Math.max(e.cd,.2);else e.cd=Math.max(e.cd,.25)}}}
 updPrev(dt);if(S.mode!=='play')return;
 if(backW&&(backT-=dt)<=0){if(S.w==='knife')setWeapon(backW);backW=null}
 flank(dt);
 for(const e of foes){const p=e.m.g.position;
  // никто не проходит сквозь стены, даже прыжком
  if(!e.k.big&&!e.k.fly&&!e.cloak&&e.px!==undefined&&(p.x!==e.px||p.z!==e.pz)&&walled(e.px,e.pz,p.x,p.z,baseY(e))){p.x=e.px;p.z=e.pz}
  const I=e.idle;if(!I)continue;
  if(!otherFloor(e))sense(e,dt);
  if(e.idle){pose(e,dt);const d=hyp(p.x-pos.x,p.z-pos.z);
   if(I.type==='feed'&&d<14&&(I.munch-=dt)<0){I.munch=rnd(1.8,.9);burst(a.set(p.x+Math.sin(I.h)*.6,p.y+.35,p.z+Math.cos(I.h)*.6),4,0x7a0a10,2,.06);if(d<9&&!otherFloor(e))snd('noise',700,160,.14,Math.max(.03,.16-d*.015))}
   if(!hint&&d<13&&!otherFloor(e)){hint=true;if(!meta.sec.stealth){meta.sec.stealth=1;save();say('Он вас не заметил. Идите медленно и зайдите со спины',3200)}}}}
 if(S.open)ambush()};
// ушли по лестнице — тот, кто гнался, поднимается следом
function follow(e,dt){const t=e.room,p=e.m.g.position;if(!t||e.idle||!t.top||!inRoom(t,pos))return;
 const hy=S.by||0,lvl=Math.round(hy/3);if(Math.abs(hy-lvl*3)>.05||Math.abs(p.fy-hy)>3.1)return;
 if((e.up=(e.up||0)+dt)<3)return;
 const up=hy>p.fy,f=up?lvl-1:lvl,sd=f%2?1:-1,[x,z]=OWROOMS.W(t,sd*(t.HW-t.SW-.55),(up===!(f%2)?-1:1)*t.ZS);
 if(hyp(x-pos.x,z-pos.z)<2.5)return;
 p.set(x,hy,z);p.fy=hy;delete p.sh;e.px=x;e.pz=z;e.up=0;e.stun=.3;e.bite=Math.max(e.bite,.8);num(a.set(x,hy+2,z),'!','crit');SFX.growl()}

const clearPrev=resetCombat;resetCombat=function(){for(const g of meals)levelG.remove(g);meals.length=0;visited=new Set;backW=null;mark=null;if($('talk').textContent==='Тихо убить'){$('talk').textContent='';$('talk').hidden=true}clearPrev()};
window.ENEMIES={makeIdle,wake,noise,walled,canReach,otherFloor,get mark(){return mark}};
})();
