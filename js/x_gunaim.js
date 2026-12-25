// Огнестрельные добивания: в момент смертельного выстрела ствол смотрит в голову, а не в грудь.
(()=>{
if(!window.FIN||window.NO_GUNAIM)return;
const HEAD=new V3,M=new V3,F=new V3,D=new V3,L=new V3,Q=new THREE.Quaternion,PQ=new THREE.Quaternion,DQ=new THREE.Quaternion,ID=new THREE.Quaternion;
const GAP=.14; // дуло не заходит в голову
function point(f,h,t,T){const w=t<T+.1?sm01((t-T+.28)/.2):1-sm01((t-T-.1)/.25);if(w<=0)return;
 const j=f.e.m.j;if(!j?.head)return;
 h.g.updateMatrixWorld(true);if(!f.hit){f.e.m.g.updateMatrixWorld(true);j.head.getWorldPosition(f.headAt||(f.headAt=new V3)).y+=.08}
 if(!f.headAt)return;HEAD.copy(f.headAt);
 const wp=h.wp,A=h.arm[0],B=h.arm[1];
 // где на оружии лежит левая рука (если держит его), чтобы вернуть её туда после поворота
 wp.updateMatrixWorld(true);B.h.getWorldPosition(L);wp.worldToLocal(L);const two=Math.hypot(L.x,L.y)<.14&&L.z>.08;
 // наводим по оси ствола (от рукояти, с поправкой на высоту дула): так устойчиво и в упор
 for(let i=0;i<3;i++){wp.updateMatrixWorld(true);h.muz.getWorldPosition(M);wp.worldToLocal(M);M.z=0;wp.localToWorld(M);wp.getWorldQuaternion(Q);F.set(0,0,1).applyQuaternion(Q);
  D.copy(HEAD).sub(M).normalize();DQ.setFromUnitVectors(F,D);DQ.slerp(ID,1-w);wp.parent.getWorldQuaternion(PQ);
  wp.quaternion.copy(PQ.invert().multiply(DQ.multiply(Q)));
  // дуло не в голове: отводим руку назад вдоль ствола
  wp.updateMatrixWorld(true);h.muz.getWorldPosition(M);wp.getWorldQuaternion(Q);F.set(0,0,1).applyQuaternion(Q);
  const near=D.copy(HEAD).sub(M).dot(F);
  if(near<GAP){wp.getWorldPosition(M).addScaledVector(F,(near-GAP)*w);wp.parent.worldToLocal(M);ik(A,M.x,M.y,M.z,-1);wp.position.copy(A.h.position)}}
 wp.updateMatrixWorld(true);
 if(two){wp.localToWorld(L);B.h.parent.worldToLocal(L);ik(B,L.x,L.y,L.z,1)}}
for(const K of FIN.KINDS){if(!K.gun&&K.wp!=='shotgun'&&K.wp!=='pistol'&&K.wp!=='rifle'&&K.wp!=='crossbow')continue;
 const pose=K.pose;if(!pose)continue;K.pose=(f,h,t)=>{pose(f,h,t);point(f,h,t,K.T)}}
})();
