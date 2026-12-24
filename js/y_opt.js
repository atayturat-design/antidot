// Оптимизация: то, что целиком утонуло в тумане, не рисуется.
(()=>{
const box=new THREE.Box3(),sph_=new THREE.Sphere(),off=new Set();let t=0,lvl=null;
// шар вокруг куска уровня считаем один раз: куски уровня стоят на месте
function bound(o){let b=o.userData.cull;if(b===undefined){o.updateMatrixWorld(true);box.setFromObject(o);if(box.isEmpty())return o.userData.cull=null;box.getBoundingSphere(sph_);b=o.userData.cull={x:sph_.center.x,z:sph_.center.z,r:sph_.radius}}return b}
function sweep(){if(lvl!==levelG){off.clear();lvl=levelG}
 // за этой чертой туман закрывает всё на 98 и больше процентов
 const far=Math.max(55,2/(scene.fog.density||.02)),x=camera.position.x,z=camera.position.z;
 for(const o of levelG.children){const b=bound(o);if(!b||b.r>60)continue;const out=Math.hypot(b.x-x,b.z-z)-b.r>far;
  // прячем только то, что видно, и возвращаем только то, что спрятали сами
  if(out){if(o.visible){o.visible=false;off.add(o)}}else if(off.delete(o))o.visible=true}}
// Склейка скоплений: пять и больше неподвижных деталей из одного материала в группе рисуются одним вызовом.
// Светящиеся, с картинкой, скрытые и помеченные keep не трогаем — ими управляет игра.
function weld(group){const by=new Map();for(const o of group.children){const m=o.material;if(!o.isMesh||o.isInstancedMesh||!o.visible||o.userData.keep||o.userData.own||o.children.length||!m.isMeshToonMaterial||m.map||m.transparent||m.vertexColors||!o.geometry.attributes.normal||o.scale.x*o.scale.y*o.scale.z<=0)continue;let l=by.get(m);if(!l)by.set(m,l=[]);l.push(o)}
 let saved=0;for(const[m,l]of by){if(l.length<5)continue;const parts_=l.map(o=>{o.updateMatrix();const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrix);return g});
  const q=new THREE.Mesh(merge(parts_),m);q.userData.own=true;q.matrixAutoUpdate=false;for(const g of parts_)g.dispose();for(const o of l)group.remove(o);group.add(q);saved+=l.length-1}
 return saved}
let welded=null,saved=0,wait=0;
function weldLevel(){welded=levelG;saved=0;for(const c of levelG.children)if(c.isGroup)saved+=weld(c)}
const prevUpd=update;update=function(dt){prevUpd(dt);if(welded===levelG)return;
 // ждём пару кадров, пока все модули достроят уровень
 if(++wait<3)return;wait=0;weldLevel()};
const prev=cam;cam=function(dt){prev(dt);if((t-=dt)>0)return;t=.25;if(S.mode==='cine'){for(const o of off)o.visible=true;off.clear();return}sweep()};
window.OPT={sweep,weld,weldLevel,get hidden(){return off.size},get saved(){return saved}};
})();
