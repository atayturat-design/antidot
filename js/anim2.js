// Слой живости поверх анимаций: пружины, инерция, реакция на попадания, взгляд на героя, смерть людей, камера.
(()=>{
// пружина: s=[значение, скорость]
const spr=(s,to,k,d,dt)=>{dt=Math.min(dt,.033);s[1]+=((to-s[0])*k-s[1]*d)*dt;s[0]+=s[1]*dt;return s[0]};
const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));

// ---- герой и люди: крен в поворотах, инерция корпуса, замах всем телом, отдача, осмотр на месте ----
const heroPrev=heroAnim;heroAnim=function(h,dt,sp,aiming,s=S){h.b.position.z=0;h.b.rotation.z=0;h.b.scale.set(1,1,1);heroPrev(h,dt,sp,aiming,s);if(!dt||s===S&&S.fin)return;
 const q=h.a2||(h.a2={bank:[0,0],lean:[0,0],head:[0,0],sq:[0,0],tw:[0,0],arm:[0,0],vf:0,vs:0,face:s.face||0,still:0,t:0,step:0,air:false});q.t+=dt;
 const f=s.face||0,vx=s.vx||0,vz=s.vz||0,fw=vx*Math.sin(f)+vz*Math.cos(f),sd=vx*Math.cos(f)-vz*Math.sin(f);
 const af=clamp((fw-q.vf)/dt,-30,30),as=clamp((sd-q.vs)/dt,-30,30),turn=clamp(wrap(f-q.face)/dt,-9,9);q.vf=fw;q.vs=sd;q.face=f;
 const bank=spr(q.bank,clamp(-sd*.035-turn*sp*.011,-.28,.28),90,11,dt),lean=spr(q.lean,clamp(af*.011+fw*.02,-.24,.26),80,10,dt),tw=spr(q.tw,clamp(-turn*.075,-.5,.5),110,12,dt);
 h.b.rotation.z=bank;h.t.rotation.x+=lean;h.t.rotation.y+=tw;h.head.rotation.y+=-tw*1.4+turn*.03;h.head.rotation.z+=-bank*.8;
 // голова и хвост повязки догоняют тело
 const hd=spr(q.head,-lean*.7,60,6,dt);h.head.rotation.x+=hd;h.tail.rotation.y+=clamp(-turn*.12-sd*.08,-.7,.7);h.tail2.rotation.y=clamp(-turn*.18+Math.sin(q.t*8)*sp*.04,-.8,.8);
 // приземление сплющивает, прыжок вытягивает
 const air=s.ground===false;if(q.air&&!air)q.sq[1]-=2.4;if(!q.air&&air)q.sq[1]+=1.6;q.air=air;const sq=spr(q.sq,0,220,13,dt);h.b.scale.set(1-sq*.5,1+sq,1-sq*.5);
 // удар клинком: замах, выпад, докрутка
 if(s.swing>0&&s.swingD){const p=1-s.swing/s.swingD,dir=(s.comboN||0)%3===1?-1:1,wind=Math.sin(clamp(p/.28,0,1)*Math.PI),go=Math.sin(clamp((p-.22)/.62,0,1)*Math.PI);
  h.t.rotation.y+=dir*(-.45*wind+.5*go);h.t.rotation.x+=-.18*wind+.3*go;h.b.position.z+=-.1*wind+.34*go;h.b.position.y+=-.13*go;h.head.rotation.y-=dir*(-.3*wind+.3*go);
  if(go>0){h.legs[0].rotation.x-=go*.55;h.legs[0].userData.k.rotation.x+=go*.5;h.legs[1].rotation.x+=go*.45}}
 // выстрел толкает всё тело
 const rc=s.recoil||0;if(rc>(q.rc||0)+.3){q.arm[1]-=3.2;h.a2.sq[1]-=.5}q.rc=rc;const kick=spr(q.arm,0,260,16,dt);h.t.rotation.x+=kick;h.b.position.z+=kick*.35;
 // бежит: пыль из-под ног и пружинистый шаг
 if(sp>2&&!air){const n=Math.floor((h.ph+1.57)/Math.PI);if(n!==q.step){q.step=n;if(h===hero)burst(a.set(pos.x-vx*.06,.08,pos.z-vz*.06),3,0x6a5a4a,1.4,.08)}h.b.position.y+=Math.abs(Math.sin(h.ph))*.035;h.t.rotation.z+=Math.sin(h.ph)*.05}
 // стоит: переминается, оглядывается
 q.still=sp<.3&&!aiming&&!(s.swing>0)?q.still+dt:0;if(q.still>2.5){const c=(q.still-2.5)%7,k=sm01((q.still-2.5)/.8);h.head.rotation.y+=Math.sin(clamp(c/3,0,1)*Math.PI*2)*.6*k;h.t.rotation.y+=Math.sin(clamp(c/3,0,1)*Math.PI*2)*.14*k;h.b.position.x+=Math.sin(q.t*1.1)*.035*k;h.b.rotation.z+=Math.sin(q.t*1.1)*.02*k}
 // ранен — тяжело дышит
 if(h===hero&&S.hp<st.max*.35){h.t.rotation.x+=.1+Math.sin(q.t*5.5)*.05;h.head.rotation.x+=Math.sin(q.t*5.5-1)*.04}};

// ---- заражённые ----
const N=()=>({hit:[0,0],side:[0,0],head:[0,0],arm:[0,0],yaw:0,last:null,sq:[0,0]});
function zombie(e){const m=e.m,j=m.j,anim=m.anim.bind(m),die=m.die?.bind(m),q=e.a2=N();
 m.anim=(e_,dt,v=0)=>{anim(e_,dt,v);if(!dt)return;const g=m.g,p=g.position,crawl=m.style==='crawl';
  // корпус догоняет поворот, а не прыгает
  if(q.last!==null)q.yaw=clamp(q.yaw+wrap(q.last-g.rotation.y),-1.6,1.6);q.last=g.rotation.y;q.yaw*=Math.exp(-dt*9);m.b.rotation.y=q.yaw;
  const dx=pos.x-p.x,dz=pos.z-p.z,d=Math.hypot(dx,dz),look=clamp(wrap(Math.atan2(dx,dz)-g.rotation.y-q.yaw),-1,1);
  if(!e.cine&&d<14&&!crawl){j.head.rotation.y+=look*.6;j.neck.rotation.y=look*.3}else j.neck.rotation.y=0;
  const h=spr(q.hit,0,120,9,dt),s=spr(q.side,0,100,8,dt),hd=spr(q.head,0,90,6,dt),ar=spr(q.arm,0,60,4.5,dt);
  j.chest.rotation.x+=-h*.9;j.chest.rotation.y+=s*1.1;j.chest.rotation.z+=s*.4;j.head.rotation.x+=-hd*1.3;j.head.rotation.z+=s*.7;j.hips.rotation.y=s*.4;
  for(const i of[0,1]){const sd=i?1:-1;j['s'+i].rotation.x+=ar*(i?1:.6);j['s'+i].rotation.z+=sd*Math.abs(ar)*.6+s*.4;j['e'+i].rotation.x+=ar*.7-Math.abs(h)*.3}
  m.b.position.z-=h*.12;
  // походка: плечи против таза, шаг с подъёмом колена, раскачка
  const go=clamp(v/2,0,1),ph=e.ph;if(go&&!crawl){j.chest.rotation.y+=Math.sin(ph)*.16*go;j.hips.rotation.y-=Math.sin(ph)*.14*go;j.chest.rotation.x+=Math.abs(Math.sin(ph))*.09*go;j.head.rotation.x-=Math.abs(Math.sin(ph-.6))*.13*go;for(const i of[0,1]){const w=Math.max(0,Math.cos(ph+i*Math.PI));j['k'+i].rotation.x+=w*w*.45*go;j['f'+i].rotation.x-=w*.35*go}}
  // удар: отклоняется назад и бросается всем телом
  if(e.atk>0){const k=1-e.atk/.7,back=Math.sin(clamp(k/.45,0,1)*Math.PI),go_=Math.sin(clamp((k-.42)/.45,0,1)*Math.PI);j.chest.rotation.x+=-.45*back+.55*go_;j.head.rotation.x+=.35*back-.5*go_;j.jaw.rotation.x+=.6*go_;m.b.position.z+=-.18*back+.42*go_;j.hips.position.y-=.12*go_;j.l0.rotation.x-=.7*go_;j.k0.rotation.x+=.6*go_}
  // почти мёртв — хромает и клонится
  if(e.hp<e.max*.4&&!e.k.big&&!crawl){j.chest.rotation.z+=.18+Math.sin(ph)*.1;j.hips.position.y-=.07+Math.max(0,Math.sin(ph))*.07;j.head.rotation.z-=.25}};
 if(die)m.die=(e_,dt)=>{if(!q.dead){const p=m.g.position,dx=p.x-pos.x,dz=p.z-pos.z,l=Math.hypot(dx,dz)||1;q.dead={x:dx/l,z:dz/l,spin:rnd(2.4,-2.4),f:[0,1,2,3,4].map(()=>rnd(1,-1)),hy:p.y}}die(e_,dt);const t=e_.t,k=q.dead,fade=Math.exp(-t*3.2);
  // тело несёт по инерции удара, конечности болтаются, в конце судорога
  if(t<.9){const push=Math.max(0,1-t/.5)*3.2;m.g.position.x+=k.x*push*dt;m.g.position.z+=k.z*push*dt;m.g.rotation.y+=k.spin*fade*dt}
  const w=Math.sin(t*17)*fade*(t<1.4?1:0),tw=t>1&&t<1.9&&Math.sin(t*23)>.8?.16:0;
  j.s0.rotation.x+=w*k.f[0]*.9+tw;j.s1.rotation.x+=Math.sin(t*14+1)*fade*k.f[1]*.9;j.e0.rotation.x+=w*.5;j.e1.rotation.x-=w*.4;j.head.rotation.z+=Math.sin(t*12)*fade*.6*k.f[2];j.l0.rotation.x+=w*.4*k.f[3]+tw*.6;j.l1.rotation.x-=w*.35*k.f[4];j.k1.rotation.x+=tw;j.jaw.rotation.x+=tw*2}}
// ---- люди: подкашиваются и падают ----
function person(e){const h=e.m.h,anim=e.m.anim.bind(e.m);e.m.anim=(e_,dt,v)=>{anim(e_,dt,v);if(!dt)return;const q=e.a2,k=spr(q.hit,0,140,10,dt),s=spr(q.side,0,110,9,dt);h.t.rotation.x-=k*.7;h.t.rotation.y+=s*.8;h.head.rotation.x-=k*.6;h.b.position.z-=k*.1;
  // перед приёмом приседает и собирается
  if(e_.do&&e_.do.t<.35){const c=Math.sin(e_.do.t/.35*Math.PI);h.b.position.y-=c*.18;h.t.rotation.x+=c*.25}};
 e.m.die=(e_,dt)=>{const t=e_.t,a_=sm01(t/.35),b=sm01((t-.35)/.5);h.b.position.y=-.45*a_+.1*b;for(const[i,l]of h.legs.entries()){l.rotation.x=(i?-.2:-.5)*a_*(1-b);l.userData.k.rotation.x=1.9*a_*(1-b*.75)}h.b.rotation.x=1.45*b*b+(t>.85?Math.max(0,Math.sin((t-.85)*13))*-.07:0);h.t.rotation.set(.35*a_*(1-b),.4*a_,.2*a_);h.head.rotation.set(.6*a_-b*.9,.5*b,0);ik(h.arm[0],-.45,lerp(.15,.8,b),lerp(.15,-.1,b),-1);ik(h.arm[1],.5,lerp(.05,.7,b),.1,1);h.fl.visible=false}}
// ---- пауки, псы, мухи и прочие без скелета человека ----
function beast(e){const m=e.m,anim=m.anim.bind(m),q=e.a2,base=m.b&&m.b.scale.clone();let tilt=0;m.anim=(e_,dt,v=0)=>{
 // сначала убрать свою прошлую добавку, чтобы она не накапливалась
 if(m.b){m.b.rotation.x+=tilt;tilt=0;m.b.scale.copy(base)}anim(e_,dt,v);if(!dt||!m.b)return;const k=spr(q.hit,0,150,9,dt),sq=spr(q.sq,0,200,10,dt);tilt=k*.6;m.b.rotation.x-=tilt;m.b.scale.x*=1+sq*.6;m.b.scale.y*=1-sq;m.b.scale.z*=1+sq*.6;if(e_.atk>0){const p=1-e_.atk/.7;m.b.scale.z*=1+Math.sin(clamp((p-.4)/.45,0,1)*Math.PI)*.35}}}
const spawnPrev=spawn;spawn=function(kind,at){const e=spawnPrev(kind,at);if(e.k.fixed||!e.m.anim)return e;if(e.m.j)zombie(e);else{e.a2=N();if(e.m.h)person(e);else beast(e)}
 if(!e.k.fly&&S.mode==='play'){const p=e.m.g.position;burst(a.set(p.x,.15,p.z),10,0x2a1c12,3.5,.13);shock(a.set(p.x,.1,p.z),0x3a2a1a,1.8,.35,true)}return e};
const dmgPrev=damage;damage=function(e,d,o={}){const was=e.hp;dmgPrev(e,d,o);const q=e.a2;if(!q||e.hp>=was)return;
 const p=e.m.g.position,dir=o.dir||{x:p.x-pos.x,z:p.z-pos.z},l=Math.hypot(dir.x,dir.z)||1,yaw=e.m.g.rotation.y,back=-(dir.x*Math.sin(yaw)+dir.z*Math.cos(yaw))/l,sd=(dir.x*Math.cos(yaw)-dir.z*Math.sin(yaw))/l;
 const pw=clamp((was-e.hp)/e.max*2.5+.35,.35,1.4)*(e.k.big?.3:1)*(o.melee?1.3:1);q.hit[1]+=(back>=0?1:-.7)*pw*6;q.side[1]+=(sd+rnd(.4,-.4))*pw*5;q.head[1]+=pw*7*(o.crit?1.7:1);q.arm[1]+=rnd(1,-1)*pw*9;q.sq[1]+=pw*2.2};

// ---- камера: крен при беге вбок, рывок приближает ----
let roll=0,wide=0;const camPrev=cam;cam=function(dt){camPrev(dt);if(S.mode!=='play'||S.fin||S.castT>0||S.clash){roll=wide=0;return}
 const side=vel.x*-Math.cos(S.yaw)+vel.z*Math.sin(S.yaw);roll+=(clamp(side*.006,-.035,.035)-roll)*Math.min(1,dt*7);camera.rotateZ(-roll);
 const want=S.dash?7:Math.hypot(vel.x,vel.z)>5?3:0;wide+=(want-wide)*Math.min(1,dt*(want>wide?14:5));const f=gameFov()+wide;if(Math.abs(camera.fov-f)>.15&&!S.back&&!(S.bfCam>0)){camera.fov=f;camera.updateProjectionMatrix()}};
// ---- катсцены: дыхание и мягкий перенос веса ----
const up=Actor.prototype.update;Actor.prototype.update=function(dt){up.call(this,dt);const m=this.m,t=Cine.T+(this.seed??=rnd(9)),w=1-Math.min(1,this.v);m.b.position.y+=Math.sin(t*2.1)*.008;m.t.scale.y=1+Math.sin(t*2.1)*.014;m.t.rotation.y+=Math.sin(t*.7)*.05*w;m.b.rotation.z=Math.sin(t*.9)*.018*w;m.head.rotation.y+=Math.sin(t*1.3)*.07*Math.max(0,Math.sin(t*.4));m.head.rotation.x+=Math.sin(t*2.1-.8)*.02};
})();
