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
function solve(f,dt){const w=f.K.w||f.K.wp||(f.K.gun?null:'knife');if(!w||f.K.gun||!WPN[S.w]?.melee)return;const h=hero,A=h.arm[0];
 h.g.updateMatrixWorld(true);const L=length()*h.wp.getWorldScale(P).z;
 h.wp.getWorldPosition(G);h.wp.getWorldQuaternion(Q);D.set(0,0,1).applyQuaternion(Q);
 const two=w!=='knife'&&P.set(0,0,w==='axe'?.2:-.16).applyQuaternion(h.wp.quaternion).add(h.wp.position).distanceTo(h.arm[1].h.position)<.14;
 const off=f.clip||(f.clip=new V3),want=T.set(0,0,0);
 if(foes.includes(f.e)&&f.e.m.j){const B=body(f);(f.e.m.j.chest||f.e.m.j.hips).getWorldPosition(C);
  // кисть и рукоять наружу — отступаем от жертвы
  D2.set(G.x-C.x,0,G.z-C.z);if(D2.lengthSq()<1e-4)D2.set(-f.ux,0,-f.uz);D2.normalize();
  for(let i=0;i<10&&(inside(P.copy(G).add(want),B)||inside(P.addScaledVector(D,.07),B)||inside(P.addScaledVector(D,-.16),B));i++)want.addScaledVector(D2,.06);
  // клинок вышел с другой стороны — оттягиваем, чтобы острие осталось в теле
  let s1=-1,s2=-1;for(let s=.08;s<=L;s+=.07)if(inside(P.copy(G).add(want).addScaledVector(D,s),B)){if(s1<0)s1=s;s2=s}
  if(s1>=0&&L-s2>.14)want.addScaledVector(D,-clamp(L-s1-.24,0,.45))}
 // сразу отходим, плавно возвращаемся
 off.lerp(want,want.lengthSq()>off.lengthSq()?Math.min(1,dt*30):Math.min(1,dt*7));
 if(off.lengthSq()>1e-5){h.t.worldToLocal(P.copy(G).add(off));ik(A,P.x,P.y,P.z,-1);h.wp.position.copy(A.h.position);h.g.updateMatrixWorld(true);h.wp.getWorldPosition(G)}
 // острие не ниже пола: поднимаем клинок вокруг руки
 const floor=pos.y+.05;if(G.y+D.y*L<floor){const dy=clamp((floor-G.y)/L,-.999,.999),n=Math.hypot(D.x,D.z)||1,k=Math.sqrt(1-dy*dy);D2.set(D.x/n*k,dy,D.z/n*k);
  Qp.setFromUnitVectors(D,D2).multiply(Q);h.wp.parent.getWorldQuaternion(Q).invert();h.wp.quaternion.copy(Q.multiply(Qp))}
 if(two){P.set(0,0,w==='axe'?.2:-.16).applyQuaternion(h.wp.quaternion).add(h.wp.position);ik(h.arm[1],P.x,P.y,P.z,1)}}
const updPrev=update;update=function(dt){updPrev(dt);if(S.fin)solve(S.fin,dt)};
})();
