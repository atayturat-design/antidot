// Падение тела: у убитых заражённых с человеческим скелетом суставы — точки с весом (Верле),
// кости поворачиваются вслед за точками. Ноги подкашиваются, тело валится, бьётся о землю и затихает.
(()=>{
const N=['hips','neck','head','top','s0','e0','h0','s1','e1','h1','l0','k0','f0','l1','k1','f1'];
const I=Object.fromEntries(N.map((n,i)=>[n,i]));
const RAD=[.14,.13,.12,.1,.1,.07,.05,.1,.07,.05,.12,.08,.06,.12,.08,.06];
const RIGID=[['hips','l0'],['hips','l1'],['l0','l1'],['hips','neck'],['neck','s0'],['neck','s1'],['s0','s1'],['s0','l0'],['s1','l1'],['neck','head'],['head','top'],['neck','top',.7],
 ['s0','e0'],['e0','h0'],['s1','e1'],['e1','h1'],['l0','k0'],['k0','f0'],['l1','k1'],['k1','f1'],
 ['s0','l1',.5],['s1','l0',.5],['hips','s0',.6],['hips','s1',.6]];
const FAR=[['s0','h0',.55],['s1','h1',.55],['l0','f0',.6],['l1','f1',.6],['hips','head',.85],['k0','k1',.9],['neck','h0',.3],['neck','h1',.3],['f0','f1',.9]];
const v=new V3,w=new V3,u=new V3,r=new V3,f_=new V3,qa=new THREE.Quaternion(),qb=new THREE.Quaternion(),m4=new THREE.Matrix4(),Y=new V3(0,1,0);

function init(e){const m=e.m,j=m.j,g=m.g;g.updateWorldMatrix(true,true);
 const P=N.map(n=>n==='top'?j.head.localToWorld(new V3(0,.16,0)):j[n].getWorldPosition(new V3));
 const fin=S.fin?.e===e?S.fin:null,floor=g.position.y>.6+(S.by||0)||fin?(S.by||0):g.position.y;
 const scale=g.scale.y||1;
 let dx=g.position.x-pos.x,dz=g.position.z-pos.z;if(fin){dx=fin.ux;dz=fin.uz}const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;
 // сила: обычное падение, отбрасывание взрывом или ударом, подброс в добивании
 const kb=e.kb?Math.min(9,Math.hypot(e.kb.x,e.kb.z)):0;let push=2.1,lift=.4;if(kb>2){push=Math.min(6,kb*.6);lift=2.6;dx=e.kb.x/Math.hypot(e.kb.x,e.kb.z);dz=e.kb.z/Math.hypot(e.kb.x,e.kb.z)}
 if(fin){push=fin.push?.v??(fin.fly?3.6:1.9);lift=fin.push?.up??(fin.fly?2.2:.3)}e.kb=null;
 const top=P[I.top].y-floor||1.7,side=rnd(1.1,-1.1),H=1/120;
 const Q=P.map((p,i)=>{const k=clamp((p.y-floor)/top,0,1),s=.25+k*1.15;let vx=dx*push*s+rnd(.35,-.35),vy=lift*(.5+k*.6),vz=dz*push*s+rnd(.35,-.35);
  if(i===I.s0){vx+=-dz*side;vz+=dx*side}if(i===I.s1){vx-=-dz*side*.5;vz-=dx*side*.5}
  return new V3(p.x-vx*H,p.y-vy*H,p.z-vz*H)});
 // колени подламываются вперёд (туда, куда смотрел)
 const yaw=g.rotation.y,fx=Math.sin(yaw),fz=Math.cos(yaw);for(const n of['k0','k1']){Q[I[n]].x-=fx*1.4*H;Q[I[n]].z-=fz*1.4*H}Q[I.hips].y+=1.2*H;
 const len=a=>P[I[a[0]]].distanceTo(P[I[a[1]]]);
 const R={P,Q,floor,scale,C:RIGID.map(a=>[I[a[0]],I[a[1]],len(a),a[2]||1]),F:FAR.map(a=>[I[a[0]],I[a[1]],len(a)*a[2]]),t:0,acc:0,calm:0,thud:false,
  child:{neck:j.head.position.clone().normalize(),s0:j.e0.position.clone().normalize(),e0:j.h0.position.clone().normalize(),s1:j.e1.position.clone().normalize(),e1:j.h1.position.clone().normalize(),
   l0:j.k0.position.clone().normalize(),k0:j.f0.position.clone().normalize(),l1:j.k1.position.clone().normalize(),k1:j.f1.position.clone().normalize()}};
 m.b.rotation.set(0,0,0);m.b.position.set(0,0,0);g.rotation.x=g.rotation.z=0;j.jaw.rotation.set(.55,0,0);for(const n of['f0','f1','h0','h1'])j[n].rotation.set(0,0,0);
 return R}

function step(R,h){const{P,Q}=R;R.t+=h;let move=0;
 for(let i=0;i<P.length;i++){const p=P[i],q=Q[i],vx=(p.x-q.x)*.996,vy=(p.y-q.y)*.996,vz=(p.z-q.z)*.996;q.copy(p);p.x+=vx;p.y+=vy-15*h*h;p.z+=vz;move+=Math.abs(vx)+Math.abs(vy)+Math.abs(vz)}
 for(let it=0;it<6;it++){
  for(const[a,b,d,k]of R.C){const p=P[a],q=P[b];v.subVectors(q,p);const l=v.length()||1e-5,c=(l-d)/l*.5*k;p.addScaledVector(v,c);q.addScaledVector(v,-c)}
  for(const[a,b,d]of R.F){const p=P[a],q=P[b];v.subVectors(q,p);const l=v.length()||1e-5;if(l<d){const c=(l-d)/l*.3;p.addScaledVector(v,c);q.addScaledVector(v,-c)}}
  for(let i=0;i<P.length;i++){const p=P[i],q=Q[i],y=R.floor+RAD[i]*R.scale;if(p.y<y){const vy=p.y-q.y;p.y=y;q.y=y+vy*.18;q.x+=(p.x-q.x)*.22;q.z+=(p.z-q.z)*.22;
     if(!R.thud&&(i===I.neck||i===I.hips)&&vy<-.012){R.thud=true;burst(w.set(p.x,R.floor+.1,p.z),14,0x2a1c12,3,.12);GORE.splat(p.x,R.floor,p.z,rnd(.6,.4),rnd(1.2,.9),rnd(6));snd('noise',420,60,.18,.22)}}}}
 // суставы гнутся только в свою сторону: колени вперёд, локти назад
 r.subVectors(P[I.l1],P[I.l0]).normalize();u.subVectors(P[I.neck],P[I.hips]).normalize();f_.crossVectors(r,u).normalize();
 for(const[a,b,c,s]of[[I.l0,I.k0,I.f0,1],[I.l1,I.k1,I.f1,1],[I.s0,I.e0,I.h0,-1],[I.s1,I.e1,I.h1,-1]]){w.addVectors(P[a],P[c]).multiplyScalar(.5);v.subVectors(P[b],w);const d=v.dot(f_)*s;if(d<0)P[b].addScaledVector(f_,-d*s*.3)}
 // стены
 const p=P[I.hips];v.set(p.x,R.floor,p.z);collide(v,.25,R.floor);const ox=v.x-p.x,oz=v.z-p.z;if((ox||oz)&&Math.hypot(ox,oz)<1)for(let i=0;i<P.length;i++){P[i].x+=ox;P[i].z+=oz}
 R.calm=move<.02?R.calm+h:0}

function basis(q,right,up){u.copy(up).normalize();r.copy(right).addScaledVector(u,-right.dot(u)).normalize();f_.crossVectors(r,u);return q.setFromRotationMatrix(m4.makeBasis(r,u,f_))}
function local(bone,q){bone.parent.getWorldQuaternion(qb).invert();bone.quaternion.copy(qb.multiply(q));bone.updateWorldMatrix(false,false)}
function aim(bone,rest,a,b){bone.parent.getWorldQuaternion(qb).invert();v.subVectors(b,a).applyQuaternion(qb).normalize();bone.quaternion.setFromUnitVectors(rest,v);bone.updateWorldMatrix(false,false)}
function pose(e,R){const j=e.m.j,P=R.P;e.m.g.updateWorldMatrix(true,true);
 w.copy(P[I.hips]);j.hips.parent.worldToLocal(w);j.hips.position.copy(w);
 u.subVectors(P[I.neck],P[I.hips]).clone();const up=w.subVectors(P[I.neck],P[I.hips]).clone();
 local(j.hips,basis(qa,v.subVectors(P[I.l1],P[I.l0]).clone(),up));
 local(j.chest,basis(qa,v.subVectors(P[I.s1],P[I.s0]).clone(),up));
 aim(j.neck,R.child.neck,P[I.neck],P[I.head]);aim(j.head,Y,P[I.head],P[I.top]);
 for(const i of[0,1]){aim(j['s'+i],R.child['s'+i],P[I['s'+i]],P[I['e'+i]]);aim(j['e'+i],R.child['e'+i],P[I['e'+i]],P[I['h'+i]]);
  aim(j['l'+i],R.child['l'+i],P[I['l'+i]],P[I['k'+i]]);aim(j['k'+i],R.child['k'+i],P[I['k'+i]],P[I['f'+i]])}}

function die(e,dt){const R=e.rag||(e.rag=init(e));
 // тело лежит неподвижно — не считаем; потом его забирает земля
 if(e.t>4.8)return;
 if(R.calm<.35){R.acc=Math.min(.1,R.acc+dt);while(R.acc>=1/120){step(R,1/120);R.acc-=1/120}}
 pose(e,R)}
const spawnPrev=spawn;spawn=function(kind,at){const e=spawnPrev(kind,at),j=e.m?.j;
 if(j&&!e.k.big&&!e.k.fixed&&N.every(n=>n==='top'||j[n])&&!window.NO_RAG){const old=e.m.die;e.m.die=(q,dt)=>{if(q.revive||!old)return old?.(q,dt);die(q,dt)}}
 return e};
})();
