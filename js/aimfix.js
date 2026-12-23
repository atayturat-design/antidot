// Попадания: если прицел лежит на модели врага и его видно с экрана, урон проходит — даже за рукой, ногой или невысоким укрытием.
(()=>{
const rc=new THREE.Raycaster,line=new THREE.Ray,o=new V3,f=new V3,q=new V3,list=[];
let key='',hitE=null,hitD=0;
function cross(){const k=S.t+'|'+S.yaw+'|'+S.pitch+'|'+foes.length;if(k===key&&(!hitE||foes.includes(hitE)))return hitE;key=k;hitE=null;hitD=48;
 line.origin.copy(camera.position);line.direction.copy(dir);
 for(const e of foes){const g=e.m.g;if(e.hp<=0||e.cloak||!g.visible||e.k.fixed&&e.kind!=='core'||window.DOMAIN?.hid?.(e))continue;
  if(line.distanceToPoint(center(e,q))>e.k.h*1.3+e.k.r+.3)continue;
  list.length=0;g.updateMatrixWorld(true);g.traverseVisible(m=>{if(m.isMesh&&!m.userData.noflash)list.push(m)});
  rc.set(camera.position,dir);rc.far=hitD;const h=rc.intersectObjects(list,false)[0];if(!h)continue;
  // тот, кто за спиной героя, и тот, кто за стеной, не в счёт
  if((h.point.x-pos.x)*Math.sin(S.yaw)+(h.point.z-pos.z)*Math.cos(S.yaw)<-.3)continue;
  if(ray(camera.position,dir,h.distance).t<h.distance-.25)continue;
  hitD=h.distance;hitE=e}
 return hitE}
const aimPrev=aim;aim=function(tol,skip){const e=cross();return e&&!skip?.includes(e)?e:aimPrev(tol,skip)};
// голова дальнего не должна забирать пулю у того, кто ближе и под прицелом
const headPrev=headHit;headHit=function(){const h=headPrev();if(h){const e=cross();if(e&&e!==h.e&&hitD<camera.position.distanceTo(h.p)-.5)return null}return h};
// дробовик вплотную мог промахнуться из-за смещения камеры
const firePrev=fire;fire=function(t){const w=S.w,e=w==='shotgun'?cross():null,hp=e?.hp,c0=S.cool;firePrev(t);
 if(!e||!(S.cool>c0)||e.hp!==hp||!foes.includes(e))return;const d=e.m.g.position.distanceTo(pos);if(d<13)damage(e,wDmg()*4.6*Math.max(.35,1-d/18),{dir:dir.clone()})};
window.AIMFIX={cross};
})();
