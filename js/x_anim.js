// Движения, снятые с настоящих клипов (x_anim_data.js, Quaternius, CC0), поверх прежних поз.
// Заражённые: стойка, шаг, бег, замах когтями, реакция на попадание, подъём из земли, смерть крупных.
// Герой и люди: шаг и бег ногами, боевая стойка, выпад при ударе, рывок, урон, смерть.
// Только позы: урон, тайминги, хитбоксы и модели не трогаются.
(()=>{
if(!window.ANIMDATA||window.NO_XA)return;
const Q=THREE.Quaternion,N=['hips','chest','neck','head','s0','e0','h0','s1','e1','h1','l0','k0','f0','l1','k1','f1'],C={};
const I=Object.fromEntries(N.map((n,i)=>[n,i]));
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
for(const[name,c]of Object.entries(ANIMDATA)){const q=new Int8Array(bytes(c.q)),p=new Int16Array(bytes(c.p)),F=[];
 for(let f=0;f<c.n;f++)F.push(N.map((_,i)=>{const o=(f*16+i)*4;return new Q(q[o],q[o+1],q[o+2],q[o+3]).normalize()}));
 C[name]={F,p:Array.from(p,v=>v/1000),n:c.n,d:c.d,loop:!!c.l}}
window.ANIMDATA=null;
const pose=()=>({q:N.map(()=>new Q),x:0,y:0,z:0});
const MIR=[0,1,2,3,7,8,9,4,5,6,13,14,15,10,11,12];
// поза клипа в доле u (0..1); mir — зеркально, rough — без сглаживания между кадрами (для дальних)
function sample(name,u,o,mir,rough){const c=C[name];let f;if(!(u>=0||u<0))u=0;if(c.loop){f=((u%1)+1)%1*c.n}else f=clamp(u,0,1)*(c.n-1);
 let a_=Math.floor(f)%c.n,b_=c.loop?(a_+1)%c.n:Math.min(c.n-1,a_+1),k=f-Math.floor(f);if(rough){a_=k<.5?a_:b_;k=0}
 for(let i=0;i<16;i++){const q=o.q[i],s=mir?MIR[i]:i;q.copy(c.F[a_][s]);if(k)q.slerp(c.F[b_][s],k);if(mir){q.y=-q.y;q.z=-q.z}}
 for(let i=0;i<3;i++){const v=lerp(c.p[a_*3+i],c.p[b_*3+i],k)*.83;if(i===0)o.x=mir?-v:v;else if(i===1)o.y=v;else o.z=v}return o}
const mix=(o,b,w)=>{if(w<=0)return o;for(let i=0;i<16;i++)o.q[i].slerp(b.q[i],w);o.x=lerp(o.x,b.x,w);o.y=lerp(o.y,b.y,w);o.z=lerp(o.z,b.z,w);return o};
const A=pose(),B=pose(),H=pose(),H0=pose();
const v1=new V3,v2=new V3,v3=new V3,q1=new Q,q2=new Q,q3=new Q,ID=new Q,E=new THREE.Euler;
const ss=sm01,D=(y,z)=>v3.set(0,y,z||0);
// где окажется нижняя стопа (для прижатия к земле): тазобедренные точки (±sx,hy,0), бедро a, голень b
function lowest(q0,q1_,k0,k1,sx,a_,b_){let m=9;for(const[i,l,k]of[[0,q0,k0],[1,q1_,k1]]){v1.set(0,-a_,0).applyQuaternion(l);q3.copy(l).multiply(k);v2.set(0,-b_,0).applyQuaternion(q3);m=Math.min(m,v1.y+v2.y)}return m}
// добавка «удар»: разница клипа с его первым кадром
function additive(name,u,bone,i,w){q1.copy(H0.q[i]).invert().premultiply(H.q[i]);q2.copy(ID).slerp(q1,w);bone.quaternion.multiply(q2)}
const hitSample=(name,u)=>{sample(name,u,H);sample(name,0,H0)};

// ================= ЗАРАЖЁННЫЕ =================
const UP=['chest','neck','head'],ARMS=['s0','e0','h0','s1','e1','h1'],LEGS=['l0','k0','f0','l1','k1','f1'];
const put=(j,o,list,w)=>{if(w>0)for(const n of list){const b=j[n];if(b)b.quaternion.slerp(o.q[I[n]],Math.min(1,w))}};
// доля удара k (0..1, урон на .53) -> доля клипа когтей (контакт около .37)
const warp=k=>k<.42?k/.42*.28:k<.54?.28+(k-.42)/.12*.11:.39+(k-.54)/.46*.61;
const zPrev=zombieAnim;zombieAnim=function(m,e,dt,v){zPrev(m,e,dt,v);if(!dt)return;const j=m.j,st_=m.style;
 if(S.fin?.e===e)return;
 const x=m.xanim||(m.xanim={ph:Math.random(),t:Math.random()*9,side:Math.random()<.5,go:0,run:0,wa:Math.random()<.5,lastJ:0,head:false});
 x.t+=dt;const rough=(m.g.position.x-pos.x)**2+(m.g.position.z-pos.z)**2>256,sc=Math.sqrt(m.scale||1);
 x.go+=(clamp(v/1.1,0,1)-x.go)*Math.min(1,dt*8);x.run+=((st_==='run'?1:clamp((v-3.1)/1.2,0,1))-x.run)*Math.min(1,dt*6);
 // длина шага клипа: нога не должна скользить
 x.ph+=dt*v/sc/lerp(1.7,2.5,x.run);
 if(st_!=='crawl'&&st_!=='leap'){
  sample('zidle',x.t/2.6,A,x.side,rough);
  if(x.go>.01){sample('zwalk',x.ph+.23,B,x.side,rough);if(x.run>.01){const t=sample(st_==='run'&&x.wa?'sprint':'jog',x.ph+.15,H,false,rough);mix(B,t,x.run)}mix(A,B,x.go)}
  // хромой тянет ногу
  if(m.per.limp>=0){const i=m.per.limp;A.q[I['l'+i]].slerp(ID,.55);A.q[I['k'+i]].slerp(ID,.5)}
  const busy=e.scream>0||e.spit>0||e.climb>0||e.stun>0;
  put(j,A,LEGS,.95);put(j,A,['hips'],.8);
  j.hips.position.y=lerp(j.hips.position.y,.88+A.y*.8,.9);
  if(!busy){put(j,A,UP,x.run>.5?.65:.75);if(x.run>.5){j.chest.rotation.x+=.04;j.head.rotation.x-=.08}
   j.head.rotation.z+=m.per.tilt*.6;
   const free=(st_==='walk'||st_==='run')&&m.per.arms===2,half=(st_==='walk'&&m.per.arms===1)||st_==='fat'&&false;
   if(free)put(j,A,ARMS,.85);else if(half)put(j,A,['s0','e0','h0'],.85);
   else if(st_==='walk'||st_==='run')put(j,A,ARMS,.25)}
  // замах и удар когтями
  if(e.atk>0&&(st_==='walk'||st_==='run'||st_==='fat')){const k=1-e.atk/.7,w=ss(k/.14)*ss((1-k)/.18),mir=x.side;
   sample('zatk',warp(k),B,mir);put(j,B,['chest'],w*.2);j.chest.rotation.x-=.45*Math.sin(clamp((k-.45)/.55,0,1)*Math.PI);
   // бьющая рука идёт по клипу, вторая сохраняет прежний двуручный замах — удар виден заранее
   const one=mir?ARMS.slice(3):ARMS.slice(0,3),two=mir?ARMS.slice(0,3):ARMS.slice(3);put(j,B,one,w*.85);put(j,B,two,w*.3);put(j,B,['neck','head'],w*.35);if(x.go<.6){put(j,B,LEGS,w*.45);j.hips.position.y=lerp(j.hips.position.y,.88+B.y*.25,w)}
   // слой живости (anim2.js) добавит свой рывок поверх — вычитаем часть, чтобы не складывался вдвое
   const go_=Math.sin(clamp((k-.42)/.45,0,1)*Math.PI);j.chest.rotation.x-=.5*go_;j.hips.position.y+=.08*go_}
  // стопы на земле
  if(!e.climb&&!m.g.position.y&&!(e.stun>0)){q1.copy(j.hips.quaternion);const lo=lowest(q2.copy(j.l0.quaternion),j.l1.quaternion,j.k0.quaternion,j.k1.quaternion,0,.42,.41);
   const want=.05+.02-lo;j.hips.position.y=clamp(want,j.hips.position.y-lerp(.1,.02,x.run),j.hips.position.y+.16)}
 }
 // встаёт из земли: поднимается, а не выезжает лифтом
 const age=m.per.age;if(!e.cine&&!e.noRise&&st_!=='crawl'&&age<1){const w=1-ss((age-.7)/.3);sample('rise',.46+Math.min(1,age/.85)*.54,B,false,rough);
  put(j,B,N.filter(n=>j[n]),w);j.hips.position.y=lerp(j.hips.position.y,.88+B.y,w);m.b.position.y=-(1-ss(age/.45))*.55*w;j.jaw.rotation.x+=.3*w}
 // попадание: голова и грудь отлетают
 if(e.jolt>0){if(e.jolt>x.lastJ)x.head=Math.random()<.45;const name=x.head?'hitH':'hitC',w=Math.min(1,e.jolt*1.4)*(e.k.big?.35:1);
  hitSample(name,(1-e.jolt)*.8+.12);additive(name,0,j.chest,I.chest,w);additive(name,0,j.head,I.head,w);additive(name,0,j.neck,I.neck,w);j.hips.position.y-=w*.04}
 x.lastJ=e.jolt||0};
// крупные (боссы) падают по клипу смерти, остальные — тряпичной куклой (x_ragdoll.js)
const zdPrev=zombieDie;zombieDie=function(m,e,dt){const j=m.j;if(!e.k.big||e.revive||m.style==='crawl')return zdPrev(m,e,dt);
 if(!e.xdie){e.xdie={q:N.map(n=>j[n].quaternion.clone()),y:j.hips.position.y,mir:Math.random()<.5,thud:false};m.b.rotation.set(0,0,0);m.b.position.set(0,0,0)}
 const d=e.xdie,u=Math.min(1,e.t/2.3),w=ss(e.t/.2);sample('death',u,A,d.mir);
 N.forEach((n,i)=>{j[n].quaternion.copy(d.q[i]).slerp(A.q[i],w)});j.jaw.rotation.set(.6*w,0,0);
 j.hips.position.set(A.x*.8,lerp(d.y,Math.max(.16,.88+A.y),w),A.z);m.b.position.y=0;
 if(!d.thud&&u>.46){d.thud=true;const p=m.g.position;shock(a.set(p.x,.1,p.z),0x3a2a1a,3.2,.45,true);burst(a,22,0x2a1c12,4,.16);S.shake=Math.max(S.shake,.3);snd('noise',300,40,.4,.35)}};

// ================= ГЕРОЙ И ЛЮДИ =================
// средний наклон корпуса клипа, чтобы брать только покачивание
const mean={};for(const n of['walk','jog','sprint']){let x=0,y=0,z=0;const c=C[n];for(const f of c.F){E.setFromQuaternion(q1.copy(f[0]).multiply(f[1]),'YXZ');x+=E.x;y+=E.y;z+=E.z}mean[n]=[x/c.n,y/c.n,z/c.n]}
const OFF={walk:.25,jog:.15,sprint:.15};
const home=h=>{if(!h.xmoved)return;h.xmoved=false;h.legs.forEach((l,i)=>l.position.set(i?.14:-.14,.92,0));h.t.position.set(0,.95,0)};
// ноги: бедро = таз клипа · бедро, колено и стопа как в клипе
function legs(h,o,w){if(w<=0)return;h.legs.forEach((l,i)=>{q1.copy(o.q[0]).multiply(o.q[I['l'+i]]);l.quaternion.slerp(q1,w);l.userData.k.quaternion.slerp(o.q[I['k'+i]],w);l.userData.f.quaternion.slerp(o.q[I['f'+i]],w)})}
const ground=h=>{const[l,r]=h.legs;return .07-(.92+lowest(l.quaternion,r.quaternion,l.userData.k.quaternion,r.userData.k.quaternion,.14,.43,.42))};
const prev=heroAnim;heroAnim=function(h,dt,sp,aiming,s=S){home(h);for(const l of h.legs){l.rotation.y=0;l.userData.k.rotation.y=l.userData.k.rotation.z=0;l.userData.f.rotation.y=l.userData.f.rotation.z=0}
 prev(h,dt,sp,aiming,s);
 if(!dt||s.fin||s.ride||s.punch||s===S&&(S.castT>0||S.clash||S.dead))return;
 const x=h.xa||(h.xa={move:0,air:0,dash:0,cyc:0,hy:.915,t:Math.random()*5});x.t+=dt;
 const air=s.ground===false,melee=WPN[s.w||'pistol'].melee,swing=melee&&s.swing>0&&s.swingD,moving=sp>.5&&!air&&!s.dash;
 const ease=(k,to,r)=>x[k]+=(to-x[k])*Math.min(1,dt*r);
 ease('move',moving?1:0,12);ease('air',air?1:0,10);ease('dash',s.dash?1:0,22);
 if(x.move>.01){const jog=clamp((sp-1.8)/1.6,0,1),spr_=clamp((sp-5.8)/1.2,0,1),u=h.ph/6.2832,main=spr_>.5?'sprint':jog>.5?'jog':'walk';
  sample('walk',u+OFF.walk,A);if(jog>0)mix(A,sample('jog',u+OFF.jog,B),jog);if(spr_>0)mix(A,sample('sprint',u+OFF.sprint,B),spr_);
  // плечи идут против таза; при прицеливании — еле заметно
  E.setFromQuaternion(q1.copy(A.q[0]).multiply(A.q[1]),'YXZ');const M_=mean[main],k=x.move*(aiming?.2:.65);
  h.t.rotation.y+=clamp(E.y-M_[1],-.4,.4)*k;h.t.rotation.z+=clamp(E.z-M_[2],-.25,.25)*k*.6;h.head.rotation.y-=clamp(E.y-M_[1],-.4,.4)*k}
 if(x.air>.01){sample('jumpL',x.t/C.jumpL.d,A);const vy=s===S?vel.y:s.vy||0;const w=x.air*(vy<0?.75:.35);legs(h,A,w)}
 if(x.dash>.01){sample('slide',x.t*.9,A);legs(h,A,x.dash*.9);h.b.position.y-=.16*x.dash;h.t.rotation.x-=.18*x.dash}
 heroLegs(h,x,dt,sp,aiming,s,melee,swing,air);
 if(s.flinch>0){const n=s.flinch>.5?'hitC':'hitH';hitSample(n,(1-s.flinch)*.9+.08);const w=Math.min(1,s.flinch*1.5);additive(n,0,h.t,I.chest,w);additive(n,0,h.head,I.head,w);h.b.position.z-=.07*w}
 if(s.reloadT>0&&!melee){const u=clamp(1-s.reloadT/WPN[s.w||'pistol'].re,0,1),w=Math.sin(u*Math.PI)*.45;hitSample('preload',u);additive('preload',0,h.head,I.head,w);additive('preload',0,h.t,I.chest,w*.6)}};
// смерть героя: удар, колени, падение навзничь
const hdPrev=heroDeath;heroDeath=function(dt){const h=hero;if(!S.dead){home(h);h.xfrom={l:h.legs.map(l=>[l.quaternion.clone(),l.userData.k.quaternion.clone()]),t:h.t.quaternion.clone(),y:h.b.position.y,ry:h.b.rotation.y}}
 hdPrev(dt);const d=h.xfrom;if(!d)return;const u=Math.min(1,S.dead/2),w=ss(S.dead/.22);sample('death',u,A);
 h.b.rotation.set(0,d.ry*(1-w),0);h.b.position.set(0,0,0);h.b.scale.set(1,1,1);h.xmoved=true;
 const hy=Math.max(.17,.92+lerp(d.y,A.y,w)),hq=A.q[0];v3.set(A.x*w,hy,A.z*w);
 h.legs.forEach((l,i)=>{l.position.set(i?.14:-.14,0,0).applyQuaternion(hq).add(v3);q1.copy(hq).multiply(A.q[I['l'+i]]);l.quaternion.copy(d.l[i][0]).slerp(q1,w);l.userData.k.quaternion.copy(d.l[i][1]).slerp(A.q[I['k'+i]],w);l.userData.f.quaternion.copy(A.q[I['f'+i]])});
 h.t.position.set(0,.03,0).applyQuaternion(hq).add(v3);q1.copy(hq).multiply(A.q[1]);h.t.quaternion.copy(d.t).slerp(q1,w);h.head.quaternion.copy(A.q[2]).multiply(A.q[3]);
 // руки: сгибы из клипа, в осях корпуса
 h.arm.forEach((m,i)=>{const sd=i?1:-1,qs=A.q[I['s'+i]],qe=q2.copy(qs).multiply(A.q[I['e'+i]]);v1.set(sd*.3,.5,0);v2.set(0,-.3,0).applyQuaternion(qs).add(v1);m.u.position.lerp(v1,w);m.u.quaternion.slerp(qs,w);m.f.position.lerp(v2,w);m.f.quaternion.slerp(qe,w);v1.set(0,-.31,0).applyQuaternion(qe).add(v2);m.h.position.lerp(v1,w);m.h.quaternion.slerp(qe,w)})};
const rc=resetCombat;resetCombat=function(){rc();home(hero);hero.xfrom=null;if(hero.xa)hero.xa.move=hero.xa.air=hero.xa.dash=0,hero.xa.cyc=0;hero.t.quaternion.identity()};
// ================= ПОХОДКА: опорная стопа стоит на земле, ноги и таз считаются от неё =================
const TAU=6.2832,X1=new V3(1,0,0),Y1=new V3(0,1,0),ik1=new V3,ik2=new V3,ik3=new V3,ik4=new V3,ikM=new THREE.Matrix4,qT=new Q,qK=new Q,qF=new Q,qI=new Q,mI=new THREE.Matrix4;
// две кости: из root дотянуться до target, колено/локоть смотрит в сторону pole; пишет поворот верхней кости в q, вернёт сгиб
function solve2(root,target,a,b,pole,q){ik1.subVectors(target,root);const d=clamp(ik1.length(),Math.abs(a-b)+.03,a+b-.0015);ik1.normalize();
 ik2.crossVectors(pole,ik1);if(ik2.lengthSq()<1e-6)ik2.copy(X1);ik2.normalize();
 const al=Math.acos(clamp((a*a+d*d-b*b)/(2*a*d),-1,1));ik3.copy(ik1).applyAxisAngle(ik2,-al).negate();ik4.crossVectors(ik2,ik3);
 q.setFromRotationMatrix(ikM.makeBasis(ik2,ik3,ik4));return Math.PI-Math.acos(clamp((a*a+b*b-d*d)/(2*a*b),-1,1))}
// размеры стопы: глубина подошвы, носок и пятка от сустава
function footBox(f,sole,toe,heel){if(f.userData.box)return f.userData.box;const all=new THREE.Box3;for(const o of f.children)if(o.isMesh&&o.material.side!==THREE.BackSide){o.updateMatrix();o.geometry.computeBoundingBox();all.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrix))}
 return f.userData.box=all.isEmpty()?{s:sole,t:toe,h:heel}:{s:-all.min.y,t:all.max.z,h:-all.min.z}}
// шаг: темп (циклов в секунду), доля опоры d и путь стопы за опору D; D = v*d/f — поэтому стопа не скользит
function stride(v,len,out){const r=clamp((v-2.2)/1.6,0,1),f=lerp(Math.max(.55,v/1.05),1.7+.1*v,r),d=clamp(len*f/v,.07,.64);out.r=r;out.f=f;out.d=d;out.D=v*d/f;return out}
// одна нога в доле цикла u: x — вдоль движения, lift — отрыв, pitch — наклон стопы (носком вниз +)
function footAt(u,g,liftW,liftR,fwd,o){// пятка отрывается только на ходу вперёд; спиной и боком опора симметрична относительно таза
 const front=g.D*lerp(.5,lerp(.5,.42,fwd),g.r),off=lerp(.2,.95,g.r)*fwd,on=-.18*(1-g.r)*fwd;
 if(u<g.d){const k=u/g.d,q=clamp((k-.55)/.45,0,1);o.x=front-g.D*k;o.lift=0;o.pitch=off*q*q+on*(1-clamp(k/.22,0,1));o.st=1;return o}
 const t=(u-g.d)/(1-g.d),t2=t*t,t3=t2*t,end=front-g.D,m=-g.D/g.d*(1-g.d)*.16;
 o.x=(2*t3-3*t2+1)*end+(t3-2*t2+t)*m+(-2*t3+3*t2)*front+(t3-t2)*m;// на бегу пятка сразу идёт вверх (захлёст), иначе задняя нога волочится и бег похож на выпад
 o.lift=lerp(liftW*Math.sin(Math.PI*Math.pow(t,.72)),liftR*Math.sin(Math.PI*Math.pow(t,.55)),g.r);
 o.pitch=lerp(off,on,ss(t*1.5))+Math.sin(Math.PI*t)*.2*g.r*fwd;o.st=Math.max(1-ss(t/.22),ss((t-.72)/.28));return o}
// куда поставить сустав стопы, чтобы носок (или пятка) оставался на точке опоры
function ankle(box,pitch,o){const c=Math.cos(pitch),n=Math.sin(pitch);if(pitch>=0){o.y=box.s*c+box.t*n;o.z=box.t*(1-c)+box.s*n}else{o.y=box.s*c-box.h*n;o.z=box.s*n-box.h*(1-c)}return o}
const G={},FT=[{},{}],AK={},T=[new V3,new V3],HIP=[new V3,new V3],yawF=[0,0],pit=[0,0],stW=[0,0],POLE=new V3;

// ---- герой ----
const STAND={idle:[.02,-.03,.14,.915],gun:[.17,-.19,.15,.896],knife:[.19,-.17,.17,.886],blade:[.22,-.2,.17,.886]};
function heroLegs(h,x,dt,sp,aiming,s,melee,swing,air){const w=1-Math.max(x.air,x.dash);if(air||w<.02){x.hy=.92;if(sp>.5)x.cyc=.1;return}
 const b=h.b,sc=h.g.scale.y||1,byaw=b.rotation.y,m=x.move;
 let vx=s.vx||0,vz=s.vz||0;const ry=h.g.rotation.y,face=s.face||0;if(!vx&&!vz&&sp){vx=Math.sin(face)*sp;vz=Math.cos(face)*sp}
 const lx=vx*Math.cos(ry)-vz*Math.sin(ry),lz=vx*Math.sin(ry)+vz*Math.cos(ry),v=Math.hypot(lx,lz)/sc,dx=v>.01?lx/sc/v:0,dz=v>.01?lz/sc/v:1;
 const fwd=clamp(dx*Math.sin(byaw)+dz*Math.cos(byaw),0,1),side=Math.abs(dx*Math.cos(byaw)-dz*Math.sin(byaw));
 const moving=sp>.5&&v>.3;if(moving){stride(v,(.66+.12*(h.hm?.r||0)*fwd)*(1-.3*side)*(.8+.2*fwd),G);x.cyc+=dt*G.f;h.ph=TAU*x.cyc+Math.PI/2}
 const P=STAND[melee?((s.w||'')==='knife'?'knife':'blade'):aiming?'gun':'idle'];
 let hy=P[3]+Math.sin(x.t*2.1)*.004;
 // выпад при ударе стоя
 let lunge=0;if(swing){const p=1-s.swing/s.swingD;lunge=ss(p/.22)*ss((1-p)/.3)*(1-m)}
 const lead=(s.comboN||0)%3===1?0:1;
 for(let i=0;i<2;i++){const sd=i?1:-1,box=footBox(h.legs[i].userData.f,.07,.15,.07);
  let z=i?P[0]:P[1],la=P[2],yw=i?.06:-.32;if(lunge){z=lerp(z,i===lead?.36:-.3,lunge);la=lerp(la,.18,lunge)}
  // стойка: в осях бёдер
  const cy=Math.cos(byaw),sy=Math.sin(byaw);T[i].set(sd*la*cy+z*sy,box.s,-sd*la*sy+z*cy);yawF[i]=byaw+yw;pit[i]=0;stW[i]=1;
  if(m>.01&&moving){const F=footAt(((x.cyc+i*.5)%1+1)%1,G,.08,.27+.24*(h.hm?.r||0),fwd,FT[i]),A_=ankle(box,F.pitch,AK),lat=sd*(.115+.06*side),fx=Math.sin(byaw),fz=Math.cos(byaw);
   T[i].lerp(ik1.set(dx*F.x+cy*lat+fx*A_.z,A_.y+F.lift,dz*F.x-sy*lat+fz*A_.z),m);yawF[i]=lerp(yawF[i],byaw+sd*.06,m);pit[i]=F.pitch*m;stW[i]=lerp(1,F.st,m)}}
 if(m>.01&&moving){const c=Math.cos(2*TAU*(x.cyc-G.d/2));hy=lerp(hy,lerp(.915+.012*c,.93-(.012+.02*(h.hm?.r||0))*c,G.r),m)}
 if(lunge)hy=lerp(hy,.83,lunge);
 // приземление: короткий присед
 const sq=h.hm?Math.sin(Math.min(1,h.hm.sq)*1.57):0;hy-=sq*.14;
 // таз не выше, чем достаёт опорная нога
 b.updateMatrix();let cap_=2;for(let i=0;i<2;i++){HIP[i].set(i?.14:-.14,.92,0).applyMatrix4(b.matrix);const hx=T[i].x-HIP[i].x/sc,hz=T[i].z-HIP[i].z/sc,max=T[i].y+Math.sqrt(Math.max(.2,.848*.848-hx*hx-hz*hz));cap_=Math.min(cap_,lerp(2,max,stW[i]*stW[i]))}
 hy=Math.min(hy,cap_);hy=Math.max(hy,.8);
 x.hy+=(hy-x.hy)*Math.min(1,dt*30);if(x.hy>cap_)x.hy=cap_;
 b.position.y=lerp(b.position.y,x.hy-.92*b.scale.y,w);b.updateMatrix();mI.copy(b.matrix).invert();qI.copy(b.quaternion).invert();
 h.legs.forEach((l,i)=>{const k=l.userData.k,f=l.userData.f;
  ik4.copy(T[i]).multiplyScalar(1).applyMatrix4(mI);const tx=ik4.x,ty=ik4.y,tz=ik4.z;POLE.set(Math.sin(yawF[i]-byaw),0,Math.cos(yawF[i]-byaw));
  const bend=solve2(l.position,ik3.set(tx,ty,tz).clone(),.43,.42,POLE,qT);
  l.quaternion.slerp(qT,w);qK.setFromAxisAngle(X1,bend);k.quaternion.slerp(qK,w);
  // стопа лежит по земле, как бы ни был согнут корпус
  qF.copy(qT).multiply(qK).invert().multiply(qI).multiply(q3.setFromAxisAngle(Y1,yawF[i])).multiply(q2.setFromAxisAngle(X1,pit[i]));f.quaternion.slerp(qF,w)});
 // корпус чуть вперёд, без «приседа»
 if(!s.dash){const fv=moving?dx*Math.sin(byaw)+dz*Math.cos(byaw):0,lean=(moving?clamp(.04+.024*v*fv,-.06,.17):.05)-(aiming&&!melee?(s.pitch||0)*.3:0),old=h.t.rotation.x,k=(swing?.25:.85)*w;
  h.t.rotation.x=lerp(old,lean+(aiming&&!melee?.04:.2)*(h.hm?.r||0),k);h.head.rotation.x+=(old-h.t.rotation.x)*.75}}

// ---- заражённые на ногах: шаг и бег (поверх всех прежних слоёв, чтобы колено не сгибалось второй раз) ----
function zombieLegs(e,dt,v){const m=e.m,j=m.j,g=m.g,p=g.position,x=m.xgait||(m.xgait={x:p.x,z:p.z,v:0,dx:0,dz:1,cyc:Math.random(),w:0,hy:.82});
 const sc=Math.max(.5,g.scale.x||1);let ux=(p.x-x.x)/dt,uz=(p.z-x.z)/dt;x.x=p.x;x.z=p.z;if(ux*ux+uz*uz>225)ux=uz=0;
 const ry=g.rotation.y,lx=ux*Math.cos(ry)-uz*Math.sin(ry),lz=ux*Math.sin(ry)+uz*Math.cos(ry),sp=Math.hypot(lx,lz)/sc;
 x.v+=(sp-x.v)*Math.min(1,dt*20);if(sp>.05){x.dx+=(lx/sc/sp-x.dx)*Math.min(1,dt*10);x.dz+=(lz/sc/sp-x.dz)*Math.min(1,dt*10)}
 const rise=!e.cine&&!e.noRise&&m.per.age<.9,go=v>.2&&sp>.2&&!(e.stun>0)&&!(e.climb>0)&&!rise&&!(p.y>(S.by||0)+.05&&!e.cine);
 x.w+=((go?1:0)-x.w)*Math.min(1,dt*10);if(x.w<.02||S.fin?.e===e)return;
 const run=m.style==='run'||v>3.2,vv=Math.max(.3,x.v),l=Math.hypot(x.dx,x.dz)||1,dx=x.dx/l,dz=x.dz/l,limp=m.per.limp,fat=m.style==='fat'?1.3:1;
 stride(vv,run?.66:.52,G);x.cyc+=dt*G.f;const fwd=clamp(dz,0,1),root=[j.l0.position,j.l1.position];
 const c=Math.cos(2*TAU*(x.cyc-G.d/2));let hy=lerp(.805+.016*c,.82-.022*c,G.r)+(run?0:Math.sin(x.cyc*TAU)*.008);
 for(let i=0;i<2;i++){const sd=i?1:-1,f=j['f'+i],box=footBox(f,.06,.14,.06),off=i?(limp>=0?.42:.5):0;
  const F=footAt(((x.cyc+off)%1+1)%1,G,limp===i?.025:.075,.24,fwd,FT[i]),A_=ankle(box,F.pitch,AK),lat=sd*.15*fat;
  T[i].set(dx*F.x+lat,A_.y+F.lift,dz*F.x+A_.z);yawF[i]=sd*(run?.05:.2);pit[i]=F.pitch;stW[i]=F.st}
 const hips=j.hips;m.b.updateMatrix();hips.updateMatrix();ikM.multiplyMatrices(m.b.matrix,hips.matrix);let cap_=2;
 for(let i=0;i<2;i++){HIP[i].copy(root[i]).applyMatrix4(ikM);const hx=T[i].x-HIP[i].x,hz=T[i].z-HIP[i].z,max=T[i].y+Math.sqrt(Math.max(.2,.828*.828-hx*hx-hz*hz))+(hips.position.y+m.b.position.y-HIP[i].y);cap_=Math.min(cap_,lerp(2,max,stW[i]*stW[i]))}
 hy=clamp(Math.min(hy,cap_),.72,.86);x.hy+=(hy-x.hy)*Math.min(1,dt*25);if(x.hy>cap_)x.hy=Math.max(.72,cap_);
 hips.position.y=lerp(hips.position.y,x.hy-m.b.position.y,x.w);hips.updateMatrix();
 mI.multiplyMatrices(m.b.matrix,hips.matrix).invert();qI.copy(m.b.quaternion).multiply(hips.quaternion).invert();
 for(let i=0;i<2;i++){const lg=j['l'+i],k=j['k'+i],f=j['f'+i];ik4.copy(T[i]).applyMatrix4(mI);const tg=ik3.clone().copy(ik4);
  POLE.set(Math.sin(yawF[i]),0,Math.cos(yawF[i])).applyQuaternion(qI);const bend=solve2(lg.position,tg,.42,.41,POLE,qT);
  lg.quaternion.slerp(qT,x.w);qK.setFromAxisAngle(X1,bend);k.quaternion.slerp(qK,x.w);
  qF.copy(qT).multiply(qK).invert().multiply(qI).multiply(q3.setFromAxisAngle(Y1,yawF[i])).multiply(q2.setFromAxisAngle(X1,pit[i]));f.quaternion.slerp(qF,x.w)}}
// ---- ползун и прыгун: кисти цепляются за землю ----
const AT=new V3,AR=new V3,AP=new V3,gQ=new Q,cQ=new Q,hQ=new Q;
// рука дотягивается кистью до точки (в осях самой фигуры), локоть смотрит в pole
function arm(g,j,i,target,pole,flat,w){const s=j['s'+i],el=j['e'+i],h=j['h'+i],ch=j.chest;ch.updateWorldMatrix(true,false);
 AT.copy(target).applyMatrix4(g.matrixWorld);ch.worldToLocal(AT);g.getWorldQuaternion(gQ);ch.getWorldQuaternion(cQ);
 AP.copy(pole).applyQuaternion(gQ).applyQuaternion(hQ.copy(cQ).invert());
 const bend=solve2(s.position,AT,el.position.length(),h.position.length(),AP,qT);qK.setFromAxisAngle(X1,bend);s.quaternion.slerp(qT,w);el.quaternion.slerp(qK,w);
 // ладонь лежит на земле пальцами вперёд
 if(flat){qF.copy(cQ).multiply(qT).multiply(qK).invert().multiply(gQ).multiply(q3.setFromAxisAngle(X1,-1.35));h.quaternion.slerp(qF,w)}}
// настоящая скорость фигуры в её осях: от неё идёт шаг, поэтому опоры не скользят
function track(x,g,dt){const p=g.position,sc=Math.max(.5,g.scale.x||1);let ux=(p.x-x.x)/dt,uz=(p.z-x.z)/dt;x.x=p.x;x.z=p.z;if(ux*ux+uz*uz>400)ux=uz=0;x.v+=(Math.hypot(ux,uz)/sc-x.v)*Math.min(1,dt*20);return x.v}
const HT=new V3,HP_=new V3,SH=new V3;
function crawler(e,dt){const m=e.m,j=m.j,g=m.g,x=m.xc||(m.xc={x:g.position.x,z:g.position.z,v:0,cyc:Math.random(),side:Math.random()<.5?0:1,sz:null});
 const v=track(x,g,dt);if(S.fin?.e===e||e.stun>0||e.climb>0||!e.cine&&!e.noRise&&m.per.age<.8)return;
 const D=.66,d=.6;if(v>.15)x.cyc+=dt*v*d/D;const t=x.cyc*TAU,sn=Math.sin(t),atk=e.atk>0?1-e.atk/.7:-1;
 j.chest.rotation.y+=.26*sn;j.chest.rotation.z+=.1*sn;j.hips.rotation.z-=.14*sn;j.hips.rotation.y-=.1*sn;j.head.rotation.x-=.22;j.head.rotation.z-=.12*sn;m.b.position.z+=.035*Math.sin(t*2);
 // замах: грудь поднимается над землёй, рука бьёт сверху
 const up=atk<0?0:Math.sin(clamp(atk/.56,0,1)*Math.PI);j.chest.rotation.x-=.5*up;j.head.rotation.x-=.2*up;
 // морда и грудь не уходят под землю: в конце удара прежний слой клевал вниз на полметра
 for(let i=0;;i++){const low=j.head.getWorldPosition(SH).y-g.position.y;if(low>.3||i>7)break;j.chest.rotation.x-=clamp((.34-low)*.7,.04,.3);if(i>2)j.neck.rotation.x-=.15}
 if(x.sz===null){j.chest.getWorldPosition(SH);g.worldToLocal(SH);x.sz=clamp(SH.z+.3,.1,.55)}
 for(let i=0;i<2;i++){const sd=i?1:-1,u=((x.cyc+i*.5)%1+1)%1,front=x.sz+.36;let z,y=.05;
  if(u<d)z=front-D*u/d;else{const k=(u-d)/(1-d);z=front-D+D*ss(k);y+=.3*Math.sin(Math.PI*k)}
  if(v<.15){z=front-.16-(i?.14:0);y=.05}
  HT.set(sd*(.4+(u<d?0:.14*Math.sin(Math.PI*(u-d)/(1-d)))),y,z);
  if(atk>=0&&i===x.side){const q=key([[0,[.34,.1,.1]],[.4,[.3,.82,.05]],[.56,[.12,.14,.8]],[.75,[.18,.08,.55]],[1,[.34,.08,.2]]],atk);HT.set(sd*q[0],q[1],x.sz+q[2])}
  arm(g,j,i,HT,HP_.set(sd,.75,-.25),!(atk>=0&&i===x.side&&atk<.55),e.cine||e.noRise?1:clamp((m.per.age-.8)/.25,0,1))}
 // ноги отталкиваются по очереди, как у лягушки
 for(const i of[0,1]){const sd=i?1:-1,push=Math.max(0,Math.sin(t+i*Math.PI));j['l'+i].rotation.set(.04-.12*push,0,sd*(.1+.42*push));j['k'+i].rotation.set(.12+.75*push,0,0)}}
const LQ=['hips','chest','neck','head','s0','e0','h0','s1','e1','h1','l0','k0','f0','l1','k1','f1'];
function leaper(e,dt){const m=e.m,j=m.j,g=m.g,x=m.xl||(m.xl={x:g.position.x,z:g.position.z,v:0,cyc:Math.random(),t:Math.random()*9,land:0,mode:'',mix:1,from:LQ.map(()=>new Q),fy:.55,y:.55});
 const v=track(x,g,dt);x.t+=dt;if(S.fin?.e===e||e.stun>0||e.climb>0||!e.cine&&!e.noRise&&m.per.age<.8){x.mode='';return}
 const L_=e.leap,k=L_?L_.t/L_.d:0,mode=L_?(k<.3?'wind':'fly'):x.land>0?'land':'run';
 if(x.mode==='fly'&&!L_){x.land=.36;const p=g.position;shock(a.set(p.x,.1,p.z),0x3a2a1a,2,.32,true);burst(a,9,0x2a1c12,3,.11)}
 const now=L_?mode:x.land>0?'land':'run';x.land=Math.max(0,x.land-dt);
 if(now!==x.mode){if(x.mode){LQ.forEach((n,i)=>x.from[i].copy(x.last[i]));x.fy=x.y;x.mix=0}x.mode=now}
 const gait=now==='run',D=.62,d=.34;if(gait&&v>.3)x.cyc+=dt*v*d/D;const t=x.cyc*TAU,br=Math.sin(x.t*5.2),jolt=e.jolt>0?e.jolt:0;
 let hy,hipX,chestX,neckX,headX;const hands=[null,null],feet=[null,null];
 if(now==='run'){const go=clamp(v/1.2,0,1);hy=.56+go*.09*Math.sin(t+.9)+(1-go)*br*.012;hipX=.62+go*.14*Math.cos(t);chestX=.66-go*.2*Math.cos(t);neckX=-.75;headX=-.35+br*.06;
  // галоп: передние почти вместе, задние следом
  for(let i=0;i<2;i++){const sd=i?1:-1;for(const[list,off,fz,lat,lift]of[[hands,i?.1:0,.66,.3,.26],[feet,i?.62:.52,-.02,.19,.2]]){const u=((x.cyc+off)%1+1)%1;let z,y=0;
     if(go<.5){z=fz-.1+(i?.08:-.08)}else if(u<d)z=fz-D*u/d;else{const q=(u-d)/(1-d);z=fz-D+D*ss(q);y=lift*Math.sin(Math.PI*q)}
     list[i]=[sd*lat,y,z]}}}
 else if(now==='wind'){const q=ss(k/.22);hy=lerp(.55,.36,q);hipX=.7;chestX=.75;neckX=-.95;headX=-.5+Math.sin(x.t*45)*.08*q;
  for(let i=0;i<2;i++){const sd=i?1:-1;hands[i]=[sd*(.34+.14*q),.02,lerp(.55,.22,q)];feet[i]=[sd*.22,0,-.2]}}
 else if(now==='land'){const q=x.land/.36;hy=lerp(.58,.34,ss(q*1.4));hipX=.55;chestX=.65+.25*q;neckX=-.7-.3*q;headX=-.3;
  for(let i=0;i<2;i++){const sd=i?1:-1;hands[i]=[sd*(.32+.12*q),.02,.68];feet[i]=[sd*.24,0,-.1]}}
 else{hy=.74;hipX=.95;chestX=.2;neckX=-.85;headX=-.3}
 rot3(j.hips,hipX);rot3(j.chest,chestX-jolt*.45,(e.jside||0)*jolt*.4);rot3(j.neck,neckX);rot3(j.head,headX-jolt*.5);rot3(j.jaw,now==='run'?.25+Math.max(0,br)*.2:.85);
 j.hips.position.y=hy;m.b.position.z=0;
 if(now==='fly'){const f=(k-.3)/.7,in_=ss(f/.18),down=ss((f-.55)/.4);
  for(const i of[0,1]){const sd=i?1:-1;rot3(j['s'+i],lerp(-1.4,-2.85,in_)+1.55*down,0,sd*(.5-.3*down));rot3(j['e'+i],-.5+.35*in_);rot3(j['h'+i],-.3-.3*down);
   rot3(j['l'+i],lerp(-.6,1.15-(i?.25:0),in_)-(2.1-(i?.3:0))*down,0,sd*.12);rot3(j['k'+i],lerp(1.6,.35,in_)+1.3*down);rot3(j['f'+i],.6-.7*down)}}
 else{g.updateWorldMatrix(true,false);
  // задние ноги и руки дотягиваются до своих точек опоры
  const hips=j.hips;m.b.updateMatrix();hips.updateMatrix();mI.multiplyMatrices(m.b.matrix,hips.matrix).invert();qI.copy(m.b.quaternion).multiply(hips.quaternion).invert();
  for(let i=0;i<2;i++){const f=feet[i],lg=j['l'+i],kn=j['k'+i],ft=j['f'+i],box=footBox(ft,.06,.14,.06);ik4.set(f[0],f[1]+box.s,f[2]).applyMatrix4(mI);POLE.set((i?1:-1)*.5,.15,1).applyQuaternion(qI);
   const bend=solve2(lg.position,AR.copy(ik4),.42,.41,POLE,qT);lg.quaternion.copy(qT);kn.quaternion.setFromAxisAngle(X1,bend);ft.quaternion.copy(qT).multiply(kn.quaternion).invert().multiply(qI)}
  for(let i=0;i<2;i++){const h_=hands[i];arm(g,j,i,HT.set(h_[0],h_[1]+.06,h_[2]),HP_.set(i?1:-1,.5,-.5),true,1)}}
 // мягкий переход между фазами
 if(x.mix<1){x.mix=Math.min(1,x.mix+dt/.11);const w=ss(x.mix);LQ.forEach((n,i)=>{if(j[n]){q1.copy(x.from[i]).slerp(j[n].quaternion,w);j[n].quaternion.copy(q1)}});j.hips.position.y=lerp(x.fy,j.hips.position.y,w)}
 x.y=j.hips.position.y;x.last=x.last||LQ.map(()=>new Q);LQ.forEach((n,i)=>j[n]&&x.last[i].copy(j[n].quaternion))}
const rot3=(o,a_,b_=0,c_=0)=>o.rotation.set(a_,b_,c_);
const spPrev=spawn;spawn=function(kind,at){const e=spPrev(kind,at),m=e.m;if(m?.j){const an=m.anim.bind(m),f=m.style==='crawl'?crawler:m.style==='leap'?leaper:zombieLegs;let wait=0;
 m.anim=(e_,dt,v=0)=>{// дальше 18 м позу целиком считаем не чаще ~30 раз в секунду
  if(dt&&S.mode==='play'&&!S.fin){const p=m.g.position;if((p.x-pos.x)**2+(p.z-pos.z)**2>324){wait+=dt;if(wait<.028)return;dt=wait}wait=0}
  an(e_,dt,v);if(dt)f(e_,dt,v)}}return e};
// люди в катсценах идут настоящим шагом
const au=Actor.prototype.update;Actor.prototype.update=function(dt){au.call(this,dt);const w=Math.min(1,this.v/1.2);this.xw=(this.xw||0)+(w-(this.xw||0))*Math.min(1,dt*7);const k=this.xw,m=this.m;
 for(const l of m.legs){l.rotation.y=0;l.userData.k.rotation.y=l.userData.k.rotation.z=0}
 if(k<.02||Math.abs(this.j[10])>.15)return;sample('walk',this.ph/6.2832+.25,A);
 m.legs.forEach((l,i)=>{q1.copy(A.q[0]).multiply(A.q[I['l'+i]]);l.quaternion.slerp(q1,k*.95);l.userData.k.quaternion.slerp(A.q[I['k'+i]],k*.95)});
 if(this.to===POSE.idle)m.arms.forEach((s,i)=>{s.quaternion.slerp(A.q[I['s'+i]],k*.8);s.userData.e.quaternion.slerp(A.q[I['e'+i]],k*.8)});
 else for(const s of m.arms)s.userData.e.rotation.y=s.userData.e.rotation.z=0;
 const[l,r]=m.legs;m.b.position.y=lerp(m.b.position.y,.04-(.92+lowest(l.quaternion,r.quaternion,l.userData.k.quaternion,r.userData.k.quaternion,.14,.44,.44)),k*.7)};
})();
