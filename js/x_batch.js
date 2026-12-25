// Склейка фигур: все куски одного материала рисуются одним вызовом (каждый кусок — «кость» на своём месте).
// Только на время кадра: игра видит прежние куски, может прятать их, отрывать и менять им материал.
// Выключить: window.NO_BATCH=1.
(()=>{
const draw=renderer.render.bind(renderer),batches=new Map,mats=new Map,I=new THREE.Matrix4,ZERO=new THREE.Matrix4().multiplyScalar(0);
const box=new THREE.Group,frustum=new THREE.Frustum,pv=new THREE.Matrix4,ball=new THREE.Sphere,a=new V3,hid=[];
const none=THREE.Object3D.prototype.onBeforeRender;
const ok=o=>{if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||o.onBeforeRender!==none||o.renderOrder)return false;const m=o.material,g=o.geometry;
 if(Array.isArray(m)||m.transparent||!(m.isMeshToonMaterial||m.isMeshBasicMaterial||m.isMeshLambertMaterial||m.isMeshStandardMaterial||m.isMeshPhongMaterial))return false;
 const p=g.attributes?.position;if(!p||p.count>6000||g.morphAttributes.position||g.drawRange.count!==Infinity||g.drawRange.start)return false;
 for(const k in g.attributes){const t=g.attributes[k];if(t.isInterleavedBufferAttribute||!(t.array instanceof Float32Array))return false}return true};
// материалы, различающиеся только цветом, склеиваются вместе: цвет уходит в вершины
const look=m=>[m.type,m.side,m.map?.uuid,m.gradientMap?.uuid,m.emissive?.getHex(),m.emissiveIntensity,m.vertexColors,m.flatShading,m.fog,m.toneMapped,m.depthWrite,m.depthTest,m.wireframe,m.alphaTest,m.opacity,m.roughness,m.metalness,m.userData.noPhoto,m.customProgramCacheKey?.(),m.onBeforeCompile.toString()].join('|');
const proxy=src=>{const k=look(src);let m=mats.get(k);if(!m){m=src.clone();m.skinning=true;m.vertexColors=true;m.color.setHex(0xffffff);m.onBeforeCompile=src.onBeforeCompile;m.customProgramCacheKey=src.customProgramCacheKey;mats.set(k,m)}return m};
const glow=m=>m.emissive?m.emissive.getHex():0;
function build(list){const src=list[0].material,first=list[0].geometry,names=Object.keys(first.attributes).filter(n=>n!=='color'),data={},idx=[],bone=[],parts=[];let base=0;
 for(const n of names)data[n]=[];const col=[];
 list.forEach((o,i)=>{const g=o.geometry,m=o.material,c=m.color,own=m.vertexColors&&g.attributes.color,count=g.attributes.position.count,flip=o.matrixWorld.determinant()<0;
  for(const n of names){const t=g.attributes[n].array;for(let k=0;k<t.length;k++)data[n].push(t[k])}
  const ix=g.index,len=ix?ix.count:count;for(let k=0;k+2<len;k+=3){const x=ix?ix.getX(k):k,y=ix?ix.getX(k+1):k+1,z=ix?ix.getX(k+2):k+2;idx.push(base+x,base+(flip?z:y),base+(flip?y:z))}
  for(let k=0;k<count;k++){bone.push(i,0,0,0);col.push(c.r*(own?own.getX(k):1),c.g*(own?own.getY(k):1),c.b*(own?own.getZ(k):1))}base+=count;
  parts.push({o,g,m,r:c.r,gr:c.g,b:c.b,e:glow(m),ver:g.attributes.position.version,on:true});o.userData.batched=true});
 const geo=new THREE.BufferGeometry;for(const n of names)geo.setAttribute(n,new THREE.Float32BufferAttribute(data[n],first.attributes[n].itemSize));
 const w=new Float32Array(base*4);for(let i=0;i<base;i++)w[i*4]=1;
 geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
 geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(bone,4));geo.setAttribute('skinWeight',new THREE.BufferAttribute(w,4));geo.setIndex(idx);
 const mesh=new THREE.SkinnedMesh(geo,proxy(src));mesh.frustumCulled=false;mesh.raycast=()=>{};
 mesh.bind(new THREE.Skeleton(list.slice(),list.map(()=>new THREE.Matrix4)),I);
 return{mesh,parts}}
function free(B){for(const b of B.list){b.mesh.geometry.dispose();b.mesh.skeleton.boneTexture?.dispose();for(const p of b.parts)p.o.userData.batched=false}B.list=[]}
function scan(root,B){const groups=new Map;let sig='';
 const take=o=>{if(!ok(o))return;const k=look(o.material)+Object.keys(o.geometry.attributes).filter(n=>n!=='color').join();let g=groups.get(k);if(!g)groups.set(k,g=[]);g.push(o)};
 if(root===scene){for(const o of root.children)if(!o.children.length)take(o)}else root.traverse(take);
 for(const[k,g]of groups)if(g.length>2){sig+=k;for(const o of g)sig+=o.id+':'+o.geometry.id+':'+o.material.id+':'+o.material.color.getHex()+','}
 if(sig===B.sig)return;free(B);B.sig=sig;root.updateMatrixWorld(true);
 let r=0;const c=new V3().setFromMatrixPosition(root.matrixWorld);
 for(const g of groups.values())if(g.length>2){for(let i=0;i<g.length;i+=900){B.list.push(build(g.slice(i,i+900)))}for(const o of g)r=Math.max(r,a.setFromMatrixPosition(o.matrixWorld).distanceTo(c))}
 B.r=root===scene?1e4:r*1.3+2.5}
let frame=0;
// положения скрытого не пересчитываем: в городе это большая часть объектов (появится — пересчитается в тот же кадр)
function fresh(o,force){if(o.matrixAutoUpdate)o.updateMatrix();if(o.matrixWorldNeedsUpdate||force){if(o.parent)o.matrixWorld.multiplyMatrices(o.parent.matrixWorld,o.matrix);else o.matrixWorld.copy(o.matrix);o.matrixWorldNeedsUpdate=false;force=true}
 const c=o.children;for(let i=0;i<c.length;i++){const q=c[i];if(!q.visible)continue;if(q.isSkinnedMesh||q.isCamera||q.isLOD)q.updateMatrixWorld(force);else fresh(q,force)}}
function prepare(s,c){frame++;
 for(const[root,B]of batches)if(root!==s&&root.parent!==s){free(B);batches.delete(root)}
 frustum.setFromProjectionMatrix(pv.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse));
 for(const root of[s,...s.children]){if(root===box||(root===levelG&&S.open)||(S.fin&&(root===s||root===hero.g||root===S.fin.e.m.g))||!root.visible||!root.children.length)continue;
  let B=batches.get(root);if(!B){batches.set(root,B={list:[],sig:'',next:0,r:3})}
  if(frame>=B.next){B.next=frame+30+(root.id%17);scan(root,B)}
  if(!B.list.length)continue;
  ball.center.setFromMatrixPosition(root.matrixWorld);ball.radius=B.r;const seen=frustum.intersectsSphere(ball);
  for(const b of B.list){let any=false;const inv=b.mesh.skeleton.boneInverses;
   for(let i=0;i<b.parts.length;i++){const p=b.parts[i],o=p.o;let show=o.visible,q=o.parent;for(;q&&q!==root;q=q.parent)if(!q.visible){show=false;break}
    const m=o.material,mine=q!==null&&m===p.m&&o.geometry===p.g&&p.g.attributes.position.version===p.ver&&m.color.r===p.r&&m.color.g===p.gr&&m.color.b===p.b&&glow(m)===p.e,on=show&&mine&&m.visible;
    if(on!==p.on){p.on=on;inv[i].copy(on?I:ZERO)}
    // свой кусок не рисуем отдельно; изменённый (вспышка, рана) рисуется как раньше
    if(mine){hid.push(o,o.layers.mask);o.layers.mask=0;if(on)any=true}}
   if(any&&seen)box.add(b.mesh)}}}
renderer.render=(s,c)=>{if(s!==scene||c!==camera||window.NO_BATCH)return draw(s,c);
 const d=S.dom2,off=[];
 if(d&&d.t>.6&&DOMAIN.LIST[d.k]&&!DOMAIN.LIST[d.k].open&&!S.fin)for(const o of[levelG,...s.children.filter(o=>/^w2/.test(o.name))])if(o.visible){o.visible=false;off.push(o)}
 window.NO_PRUNE?s.updateMatrixWorld():fresh(s,false);prepare(s,c);s.add(box);
 const au=s.autoUpdate;s.autoUpdate=false;for(const o of box.children)o.updateMatrixWorld(true);
 try{draw(s,c)}finally{s.autoUpdate=au;for(const o of off)o.visible=true;for(let i=0;i<hid.length;i+=2)hid[i].layers.mask=hid[i+1];hid.length=0;s.remove(box);for(let i=box.children.length;i--;)box.remove(box.children[i])}};
window.BATCH={batches};
// совсем тяжело (эффекты уже выключены, а кадров всё мало): крови и искр вдвое меньше
const burstPrev=burst;burst=function(p,n,...rest){return burstPrev(p,window.GFX3?.low?Math.ceil(n/2):n,...rest)};
})();
