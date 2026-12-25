// Добивания: оружие не уходит в землю, кисть не тонет в жертве, клинок не торчит насквозь.
(()=>{
const{KINDS}=FIN;
// катане нужно больше места: герой стоит чуть дальше
for(const K of KINDS)if((K.w||K.wp)==='katana'){const at=K.at;K.at=t=>{const[a_,r]=at(t);return[a_,r*1.2]}}
const q=new V3,G=new V3,D=new V3,P=new V3,C=new V3,D2=new V3,T=new V3,Q=new THREE.Quaternion,Qp=new THREE.Quaternion;
const vis=(o,top)=>{for(;o&&o!==top;o=o.parent)if(!o.visible)return false;return true};
// коробки тела жертвы (без обводки, теней и прозрачного)
function body(f){const e=f.e;if(!f.solid){f.solid=[];e.m.g.traverse(m=>{if(!m.isMesh||m.material.transparent||m.material.side===THREE.BackSide||/Circle|Plane|Ring/.test(m.geometry.type))return;m.geometry.computeBoundingBox();f.solid.push({m,inv:new THREE.Matrix4})})}
 e.m.g.updateMatrixWorld(true);const out=[];for(const s of f.solid)if(vis(s.m,e.m.g.parent)){s.inv.copy(s.m.matrixWorld).invert();out.push(s)}return out}
const inside=(p,l)=>l.some(s=>s.m.geometry.boundingBox.containsPoint(q.copy(p).applyMatrix4(s.inv)));
// длина оружия от руки до острия
const lens={};function length(){if(lens[S.w])return lens[S.w];const inv=hero.wp.matrixWorld.clone().invert(),m4=new THREE.Matrix4;let z=0;
 hero.wp.traverse(o=>{if(o.isMesh&&!o.material.transparent&&o.material.side!==THREE.BackSide&&vis(o,hero.wp.parent)){o.geometry.computeBoundingBox();const b=o.geometry.boundingBox.clone().applyMatrix4(m4.multiplyMatrices(inv,o.matrixWorld));z=Math.max(z,b.max.z)}});return lens[S.w]=clamp(z,.3,1.8)}
// вес удара: в момент попадания герой садится на колени и вкладывает корпус
function weight(f){const j=clamp(Math.max(f.jerk||0,(f.heave||0)*1.15),0,1),h=hero;if(j<=0)return;h.t.rotation.x+=.2*j;h.head.rotation.x-=.1*j;h.b.position.y-=.055*j;for(const l of h.legs){l.rotation.x-=.22*j;l.userData.k.rotation.x+=.45*j;l.userData.f.rotation.x-=.22*j}}
const R=new V3,G0=new V3;
function solve(f,dt){weight(f);const w=f.K.w||f.K.wp||(f.K.gun?null:'knife');if(!w||f.K.gun||!WPN[S.w]?.melee)return;const h=hero,A=h.arm[0];
 h.g.updateMatrixWorld(true);const L=length()*h.wp.getWorldScale(P).z;
 h.wp.getWorldPosition(G);h.wp.getWorldQuaternion(Q);D.set(0,0,1).applyQuaternion(Q);
 const two=w!=='knife'&&P.set(0,0,w==='axe'?.2:-.16).applyQuaternion(h.wp.quaternion).add(h.wp.position).distanceTo(h.arm[1].h.position)<.14;
 const off=f.clip||(f.clip=new V3),want=T.set(0,0,0);
 if(foes.includes(f.e)&&f.e.m.j){const B=body(f);(f.e.m.j.chest||f.e.m.j.hips).getWorldPosition(C);
  // кисть и рукоять наружу — отступаем от жертвы
  D2.set(G.x-C.x,0,G.z-C.z);if(D2.lengthSq()<1e-4)D2.set(-f.ux,0,-f.uz);D2.normalize();
  // удар сверху вниз: руку поднимаем вдоль клинка — вбок он уезжает в ногу героя
  if(D.y<-.2)D2.copy(D).negate();
  const held=()=>[-.28,-.18,-.09,0,.08].some(s=>s>-L&&inside(P.copy(G).add(want).addScaledVector(D,s),B));
  for(let i=0;i<16&&held();i++)want.addScaledVector(D2,.06);
  // клинок вышел с другой стороны — оттягиваем, чтобы острие осталось в теле
  let s1=-1,s2=-1;for(let s=.08;s<=L;s+=.07)if(inside(P.copy(G).add(want).addScaledVector(D,s),B)){if(s1<0)s1=s;s2=s}
  if(w!=='saw'&&s1>=0&&L-s2>.14)want.addScaledVector(D,-clamp(L-s1-.2,0,.75))}
 // сразу отходим, плавно возвращаемся
 off.lerp(want,want.lengthSq()>off.lengthSq()?Math.min(1,dt*30):Math.min(1,dt*7));
 if(off.lengthSq()>1e-5){R.copy(G).add(off);h.t.worldToLocal(P.copy(R));ik(A,P.x,P.y,P.z,-1);h.wp.position.copy(A.h.position);h.g.updateMatrixWorld(true);h.wp.getWorldPosition(G);
  // рука не дотянулась — отступает всё тело (в пределах короткого шага)
  R.sub(G);R.y=0;const l=R.length();if(l>.02){R.multiplyScalar(Math.min(1,.7/l));h.g.getWorldQuaternion(Qp).invert();R.applyQuaternion(Qp);h.b.position.x+=R.x;h.b.position.z+=R.z;h.g.updateMatrixWorld(true);h.wp.getWorldPosition(G)}}
 // острие не ниже пола: поднимаем клинок вокруг руки
 const floor=pos.y+.05;if(G.y+D.y*L<floor){const dy=clamp((floor-G.y)/L,-.999,.999),n=Math.hypot(D.x,D.z)||1,k=Math.sqrt(1-dy*dy);D2.set(D.x/n*k,dy,D.z/n*k);
  Qp.setFromUnitVectors(D,D2).multiply(Q);h.wp.parent.getWorldQuaternion(Q).invert();h.wp.quaternion.copy(Q.multiply(Qp))}
 if(two){P.set(0,0,w==='axe'?.2:-.16).applyQuaternion(h.wp.quaternion).add(h.wp.position);ik(h.arm[1],P.x,P.y,P.z,1)}}
// ---- второй проход: по уже готовой позе ----
// коробки ног героя
function legBoxes(l){if(!l.userData.solid){const list=l.userData.solid=[];l.traverse(m=>{if(!m.isMesh||m.material.transparent||m.material.side===THREE.BackSide||/Circle|Plane|Ring/.test(m.geometry.type))return;m.geometry.computeBoundingBox();list.push({m,inv:new THREE.Matrix4})})}
 l.updateMatrixWorld(true);for(const s of l.userData.solid)s.inv.copy(s.m.matrixWorld).invert();return l.userData.solid}
// внутри тела с запасом: касание самой кромки не считается
const sz=new V3;function deep(p,l){return l.some(s=>{const b=s.m.geometry.boundingBox;sz.setFromMatrixScale(s.m.matrixWorld);q.copy(p).applyMatrix4(s.inv);const mx=.018/sz.x,my=.018/sz.y,mz=.018/sz.z;
 return q.x>b.min.x+mx&&q.x<b.max.x-mx&&q.y>b.min.y+my&&q.y<b.max.y-my&&q.z>b.min.z+mz&&q.z<b.max.z-mz})}
// торчит ли клинок с другой стороны жертвы, если оттянуть его на p
function through(B,L,p){let enter=false,last=-1;for(let i=0;i<=20;i++){const s=-.1+(L+.1)*i/20;if(deep(P.copy(G).addScaledVector(D,s-p),B)){if(s>.08)enter=true;last=i}}return enter&&last<19}
function trim(f,dt){const w=f.K.w||f.K.wp||(f.K.gun?null:'knife');if(!w||f.K.gun||!WPN[S.w]?.melee)return;const h=hero,A=h.arm[0];
 h.g.updateMatrixWorld(true);const L=length()*h.wp.getWorldScale(P).z;h.wp.getWorldPosition(G);h.wp.getWorldQuaternion(Q);D.set(0,0,1).applyQuaternion(Q);
 // 1. откатываем клинок вдоль себя ровно настолько, чтобы острие осталось в теле
 const B=foes.includes(f.e)&&f.e.m.j?body(f):null,two=w!=='knife'&&P.set(0,0,w==='axe'?.2:-.16).applyQuaternion(h.wp.quaternion).add(h.wp.position).distanceTo(h.arm[1].h.position)<.14;
 G0.copy(G);
 const pull=v=>{R.copy(G0).addScaledVector(D,-v);h.t.worldToLocal(P.copy(R));ik(A,P.x,P.y,P.z,-1);h.wp.position.copy(A.h.position);h.g.updateMatrixWorld(true);h.wp.getWorldPosition(G);
  R.sub(G);R.y=0;const l=R.length();if(l>.02){R.multiplyScalar(Math.min(1,.5/l));h.g.getWorldQuaternion(Qp).invert();R.applyQuaternion(Qp);h.b.position.x+=R.x;h.b.position.z+=R.z;h.g.updateMatrixWorld(true);h.wp.getWorldPosition(G)}};
 const need=()=>{let v=0;if(B&&w!=='saw')while(v<.45&&through(B,L,v))v+=.025;return v};
 const n0=need();let v=n0>=(f.trim||0)?n0:Math.max(n0,f.trim-dt*.8);
 if(v>.005){pull(v);
  // рука дошла не точно туда — доводим
  for(let i=0;i<3;i++){const m=need();if(!m||v>.6)break;v+=m;pull(v)}
  if(two){P.set(0,0,w==='axe'?.2:-.16).applyQuaternion(h.wp.quaternion).add(h.wp.position);ik(h.arm[1],P.x,P.y,P.z,1)}}
 f.trim=v;
 // 2. нога на пути клинка отходит в сторону
 const sp=f.spread||(f.spread=[0,0]);
 for(let i=0;i<2;i++){const l=h.legs[i],sd=i?1:-1,set=v=>{l.rotation.z=sd*v;l.userData.f.rotation.z=-sd*v;l.position.x=sd*(.14+Math.min(.11,v*.22))};
  const cut=()=>{const B=legBoxes(l);for(let k=0;k<=20;k++){const s=-.11+(L+.11)*k/20;if(Math.abs(s)>.1&&inside(P.copy(G).addScaledVector(D,s),B))return true}return false};
  let v=0;set(0);while(v<.69&&cut()){v+=.07;set(v)}
  sp[i]=v>=sp[i]?v:Math.max(v,sp[i]-dt*1.6);set(sp[i]);if(sp[i]>0)h.xmoved=true}}
// 3. отвод не помог — чуть сдвигаем саму руку с клинком от ноги
function aside(f){const w=f.K.w||f.K.wp||(f.K.gun?null:'knife');if(!f.K.lie||!w||!WPN[S.w]?.melee||!f.spread)return;const h=hero,L=length()*h.wp.getWorldScale(P).z;
 h.wp.getWorldPosition(G);h.wp.getWorldQuaternion(Q);D.set(0,0,1).applyQuaternion(Q);
 const boxes=h.legs.map(legBoxes),cut=v=>{for(let k=0;k<=20;k++){const s=-.11+(L+.11)*k/20;if(Math.abs(s)>.1){P.copy(G).add(v).addScaledVector(D,s);if(boxes.some(B=>inside(P,B)))return true}}return false};
 if(!cut(C.set(0,0,0)))return;h.g.getWorldQuaternion(Qp);
 for(const n of[.05,.1,.15,.2])for(const[x,y,z]of[[-1,0,0],[0,1,0],[0,0,1],[1,0,0]]){C.set(x*n,y*n,z*n).applyQuaternion(Qp);if(cut(C))continue;
  R.copy(G).add(C);h.t.worldToLocal(P.copy(R));ik(h.arm[0],P.x,P.y,P.z,-1);h.wp.position.copy(h.arm[0].h.position);return}}
const updPrev=update;update=function(dt){updPrev(dt);const f=S.fin;if(f){solve(f,dt);trim(f,dt);aside(f)}};
})();
