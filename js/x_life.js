// Живые движения героя и новый мотоцикл (модель — x_moto_data.js).
// Посадка и слезание с байка, руки на руле, крутящиеся колёса и наклон в поворотах;
// простой (осмотр оружия, оглядывается), наклон в беге и торможении, подбор с земли, хромота при ранении.
(()=>{
if(!window.BL)return;
const{geoFrom,toon}=BL,h_=hero,ease=t=>sm01(clamp(t,0,1));
// ---- модель ----
const bike={steer:null,wheels:[],roll:0,lean:0,turn:0,yaw:0};
if(window.MOTO_DATA){const D=MOTO_DATA,SM=hero.t.children.find(toon)?.material;
 if(SM){const geo=n=>geoFrom(D.parts,n,D.col),mesh=(par,n)=>{const q=new THREE.Mesh(geo(n),SM);q.userData.keep=q.userData.noflash=true;par.add(q);return q};
  for(const c of[...moto.children])if(!c.isSprite)moto.remove(c);
  const tilt=new THREE.Group();moto.add(tilt);mesh(tilt,'body');
  // вилка поворачивается вокруг рулевой колонки
  const st=new THREE.Group();st.position.set(0,1.0,.43);tilt.add(st);const f=mesh(st,'fork');f.position.set(0,-1.0,-.43);
  const wheel=(par,y,z)=>{const q=mesh(par,'wheel');q.position.set(0,y,z);return q};
  bike.wheels=[wheel(tilt,.42,-.68),wheel(st,-.58,.25)];bike.steer=st;bike.tilt=tilt;
  for(const c of moto.children)if(c.isSprite){c.position.set(0,1.02,.7);c.scale.set(.7,.7,1)}}}
// ---- посадка и слезание ----
const MOUNT=.85,OFF=.65;let act=null; // {k:'on'|'off',t,d}
const yawDir=()=>[Math.cos(moto.rotation.y),-Math.sin(moto.rotation.y)]; // вбок от байка (+x байка)
toggleRide=function(){if(act)return;
 if(!S.ride){S.ride=true;act={k:'on',t:0,d:MOUNT};const[sx,sz]=yawDir();act.side=(pos.x-moto.position.x)*sx+(pos.z-moto.position.z)*sz>=0?1:-1;
  act.from=[pos.x,pos.z,S.face];pos.set(moto.position.x,pos.y,moto.position.z);vel.set(0,0,0);S.face=hero.g.rotation.y=moto.rotation.y;SFX.tick?.()}
 else{act={k:'off',t:0,d:OFF,side:1};vel.set(0,0,0)}};
// ---- добавочные движения поверх обычных ----
const L={idle:0,pv:0,acc:0,pick:0,yaw:0,bank:0,w:new V3,l:new V3};
const tmp=new V3;
function toTorso(h,x,y,z){const c=Math.cos(moto.rotation.y),s=Math.sin(moto.rotation.y);tmp.set(moto.position.x+x*c+z*s,moto.position.y+y,moto.position.z-x*s+z*c);return h.t.worldToLocal(tmp)}
function riding(h,dt){const t=act?act.t/act.d:1,on=!act||act.k==='on'?t:1-t,side=act?act.side:1;
 const sit=act?ease((on-.35)/.65):1,swing=act?Math.sin(clamp((on-.12)/.7,0,1)*Math.PI):0;
 // стоит сбоку -> перекидывает ногу -> садится
 const stand=1-ease(on/.7);
 h.b.position.x=side*.62*stand;h.b.position.z=-.22*sit;h.b.position.y=lerp(0,-.1,sit)+swing*.1;h.b.rotation.x=0;h.b.rotation.z=-side*.14*swing;
 const sp=Math.hypot(vel.x,vel.z),lean=.22+.3*clamp(sp/9,0,1);
 h.t.rotation.set(lean*sit+swing*.28,side*.25*swing,side*.2*swing);
 h.legs.forEach((l,i)=>{const sx=i?1:-1,k=l.userData.k,f=l.userData.f,over=sx===side; // дальняя от подхода нога перекидывается
  let hip=-1.32*sit,knee=1.38*sit,out=sx*.3*sit;
  if(act&&!over){hip=lerp(hip,-1.25,swing);knee=lerp(knee,1.7,swing);out=lerp(out,-side*1.15,swing)}
  l.rotation.set(hip,0,out);k.rotation.x=knee;f.rotation.x=-(hip+knee)*.8});
 h.head.rotation.set(-lean*.7*sit+swing*.3,side*.35*stand,0);
 h.g.updateMatrixWorld(true);
 const grab=ease(on/.45),gun=!act&&(S.recoil>0||input.fire),vib=Math.sin(S.t*47)*.004*clamp(sp/3,.3,1);
 const hand=(i,gx)=>{const p=toTorso(h,gx,1.15+vib,.30-bike.turn*gx*.35);const rest=[i?.34:-.34,0,.08];
  return[lerp(rest[0],p.x,grab),lerp(rest[1],p.y,grab),lerp(rest[2],p.z,grab)]};
 // правая рука героя — отрицательная сторона
 if(!gun){const r=hand(0,-.34);ik(h.arm[0],r[0],r[1],r[2],-1);h.wp.visible=false}
 const l=hand(1,.34);ik(h.arm[1],l[0],l[1],l[2],1)}
function extra(h,dt,sp,aiming){
 const busy=aiming||S.swing>0||S.reloadT>0||S.act||S.punch||S.dash||S.fin||S.castT>0||S.ground===false||S.mode!=='play'||S.sawT>S.t;
 const acc=(sp-L.pv)/Math.max(dt,.001);L.pv=sp;L.acc+=(clamp(acc/30,-1,1)-L.acc)*Math.min(1,dt*8);
 if(S.fin||S.ground===false)return;
 // разгон — вперёд, резкое торможение — корпус назад, колени пружинят
 h.t.rotation.x+=L.acc*(L.acc<0?.34:.16);
 if(L.acc<-.15){const k=-L.acc;h.b.position.y-=.07*k;for(const l of h.legs){l.rotation.x-=.18*k;l.userData.k.rotation.x+=.34*k}}
 // крен в повороте на бегу
 const dy=angDiff(S.face,L.yaw)/Math.max(dt,.001);L.yaw=S.face;L.bank+=((sp>2?clamp(dy*sp*.006,-.16,.16):0)-L.bank)*Math.min(1,dt*7);
 h.b.rotation.z=-L.bank;h.head.rotation.z+=L.bank*.6;
 // ранен: сгибается, держится за бок, припадает на ногу
 const hurt=S.mode==='play'&&S.hp>0&&S.hp<(st?.max||100)*.3;
 if(hurt){const br=Math.sin(S.t*4.2);h.t.rotation.x+=.14+br*.025;h.t.rotation.z+=.07;h.head.rotation.x+=.1;
  if(sp>.5){h.b.position.y-=Math.max(0,Math.sin(h.ph))*.07;h.legs[1].userData.k.rotation.x+=Math.max(0,Math.sin(h.ph))*.25}
  if(!busy&&!WPN[S.w]?.melee&&sp<3.5)ik(h.arm[1],.13,.2+br*.008,.17,1)}
 // подбор с земли: быстрый наклон с рукой вниз
 if(L.pick>0){L.pick=Math.max(0,L.pick-dt);const k=Math.sin((1-L.pick/.55)*Math.PI);
  if(!busy){h.t.rotation.x+=.75*k;h.b.position.y-=.3*k;for(const l of h.legs){l.rotation.x-=.75*k;l.userData.k.rotation.x+=1.35*k;l.userData.f.rotation.x-=.55*k}
   h.head.rotation.x+=.2*k;ik(h.arm[1],lerp(.34,.14,k),lerp(0,-.3,k),lerp(.05,.52,k),1)}}
 // простой: то осмотрит оружие, то оглянется, то разомнёт плечи
 L.idle=sp<.3&&!busy&&!hurt?L.idle+dt:0;
 if(L.idle>3.5){const c=(L.idle-3.5)%11,n=Math.floor((L.idle-3.5)/11)%3,k=c<2.8?ease(c/.45)*ease((2.8-c)/.45):0;if(k>0){
  if(n===0){h.wp.position.x+=.1*k;h.wp.position.y+=.14*k;h.wp.position.z-=.06*k;h.wp.rotation.y+=.85*k;h.wp.rotation.z+=Math.sin(c*3.2)*.55*k;h.head.rotation.x+=.3*k;h.head.rotation.y+=-.12*k;
   const p=h.wp.position;ik(h.arm[0],p.x,p.y,p.z,-1);if(!WPN[S.w]?.melee)ik(h.arm[1],lerp(.34,p.x+.16,k),lerp(0,p.y-.02,k),lerp(.05,p.z+.05,k),1)}
  else if(n===1){h.head.rotation.y=Math.sin(c/2.8*Math.PI*2)*.95*k;h.t.rotation.y+=Math.sin(c/2.8*Math.PI*2)*.32*k}
  else{h.t.rotation.x-=.16*k;h.head.rotation.x-=.22*k;h.head.rotation.z+=Math.sin(c*2.6)*.3*k;h.b.position.y+=.015*k}}}}
const prevAnim=heroAnim;heroAnim=function(h,dt,sp,aiming,s){prevAnim(h,dt,sp,aiming,s);if(h!==h_||(s&&s!==S)||!dt)return;
 if(S.ride&&!S.fin){riding(h,dt);L.idle=0}else{h.legs[0].rotation.y=h.legs[1].rotation.y=0;h.b.position.z=0;extra(h,dt,sp,aiming)}};
const prevPick=SFX.pick;SFX.pick=function(...a){if(S.mode==='play'&&!S.ride&&Math.hypot(vel.x,vel.z)<3)L.pick=.55;return prevPick.apply(this,a)};
// во время посадки герой не ходит
const prevUpdate=update;update=function(dt){if(!act)return prevUpdate(dt);
 const x=pos.x,z=pos.z,yaw=moto.rotation.y;vel.set(0,0,0);prevUpdate(dt);if(!act)return;pos.x=x;pos.z=z;vel.set(0,0,0);S.face=hero.g.rotation.y=yaw;moto.rotation.y=yaw;
 act.t+=dt;if(act.t>=act.d){const k=act.k,side=act.side;act=null;
  if(k==='on'){SFX.growl();say('Поехали',800)}
  else{S.ride=false;const c=Math.cos(yaw),s=Math.sin(yaw),p=tmp.set(moto.position.x+c*.62*side,0,moto.position.z-s*.62*side);collide(p,.4);pos.x=p.x;pos.z=p.z;hero.b.position.set(0,0,0);hero.b.rotation.set(0,0,0);for(const l of hero.legs)l.rotation.set(0,0,0)}}};
// колёса, руль и наклон
const prevRide=rideTick;rideTick=function(dt){const yaw=moto.rotation.y;if(act){if(!S.ride){act=null}return}prevRide(dt);
 if(!bike.steer)return;const sp=S.ride?Math.hypot(vel.x,vel.z):0,d=S.ride?angDiff(moto.rotation.y,bike.yaw)/Math.max(dt,.001):0;bike.yaw=moto.rotation.y;
 bike.turn+=(clamp(d*.16,-.45,.45)-bike.turn)*Math.min(1,dt*9);bike.lean+=(clamp(-d*sp*.012,-.38,.38)-bike.lean)*Math.min(1,dt*6);
 bike.roll+=sp*dt/.43;for(const w of bike.wheels)w.rotation.x=bike.roll;bike.steer.rotation.y=bike.turn;bike.tilt.rotation.z=bike.lean;
 if(S.ride){hero.b.rotation.z=bike.lean;hero.b.position.x=-Math.sin(bike.lean)*.6}};
window.LIFE={get act(){return act},L,bike};
})();
