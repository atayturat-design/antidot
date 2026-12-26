// Экономия на дальнем: редкая анимация, упрощённые зомби, скрытие того, что целиком в тумане.
// Чёткость не трогаем. Выключить: window.NO_OPT=1.
(()=>{
// без проверки журнала шейдеров телефон не ждёт компиляцию посреди кадра
if(window.renderer!==null&&typeof renderer!=="undefined"&&renderer.debug)renderer.debug.checkShaderErrors=false;
if(window.NO_OPT)return;
const dist2=o=>(o.position.x-camera.position.x)**2+(o.position.z-camera.position.z)**2;

// 1. дальние шевелятся реже: за 14 м через кадр, за 22 м раз в три кадра (время не теряется)
const seen=new WeakSet;let frame=0;
function throttle(e){const m=e.m;if(seen.has(m)||!m.anim)return;seen.add(m);const anim=m.anim;let acc=0,n=Math.random()*3|0;
 m.anim=function(e_,dt,v){const d=dist2(m.g),step=e_.k?.big||e_.atk>0||S.fin?1:d>484?3:d>196?2:1;
  acc+=dt;if(step>1&&++n%step)return;const t=acc;acc=0;return anim.call(this,e_,t,v)}}
const updPrev=update;update=function(dt){for(const e of foes)throttle(e);updPrev(dt)};

// 2. упрощённая форма для дальних: близкие вершины склеиваются, сами вершины остаются общими
const lods=new WeakMap;
function lod(g){let l=lods.get(g);if(l!==undefined)return l;l=null;const p=g.attributes.position;
 if(p&&p.count>150&&g.groups.length<2&&!g.morphAttributes.position&&g.drawRange.count===Infinity){
  if(!g.boundingSphere)g.computeBoundingSphere();const cell=g.boundingSphere.radius/11,first=new Map,rep=new Uint32Array(p.count);
  // ключ числом: строки на каждую вершину давали рывок, когда заражённый впервые уходил вдаль
  for(let i=0;i<p.count;i++){const k=(Math.round(p.getX(i)/cell)+5e4)+(Math.round(p.getY(i)/cell)+5e4)*1e5+(Math.round(p.getZ(i)/cell)+5e4)*1e10;let f=first.get(k);if(f===undefined)first.set(k,f=i);rep[i]=f}
  const ix=g.index,n=ix?ix.count:p.count,out=[];
  for(let i=0;i+2<n;i+=3){const a=rep[ix?ix.getX(i):i],b=rep[ix?ix.getX(i+1):i+1],c=rep[ix?ix.getX(i+2):i+2];if(a!==b&&b!==c&&a!==c)out.push(a,b,c)}
  if(out.length&&out.length<n*.75){l=new THREE.BufferGeometry;for(const k in g.attributes)l.setAttribute(k,g.attributes[k]);l.setIndex(out);l.boundingSphere=g.boundingSphere.clone();
   const free=()=>{g.removeEventListener('dispose',free);l.dispose();lods.delete(g)};g.addEventListener('dispose',free)}}
 lods.set(g,l);return l}

// 2а. у моделей заражённых каждый треугольник хранил свои три вершины (~49 тыс. на одного вместо ~10 тыс.).
// Полностью одинаковые вершины делаем общими: картинка та же, а видеокарте в разы меньше работы и памяти.
const shared=new WeakSet;
function share(g){if(shared.has(g))return;shared.add(g);
 if(g.index||g.groups.length||g.morphAttributes.position||g.drawRange.count!==Infinity)return;
 const names=Object.keys(g.attributes),list=names.map(n=>g.attributes[n]),p=g.attributes.position;
 if(!p||p.count<300||list.some(a=>a.isInterleavedBufferAttribute||!(a.array instanceof Float32Array)||a.usage!==THREE.StaticDrawUsage))return;
 const bits=list.map(a=>new Uint32Array(a.array.buffer,a.array.byteOffset,a.array.length)),n=p.count,index=new(n>65535?Uint32Array:Uint16Array)(n),keep=[],seen=new Map;
 const same=(i,j)=>{for(let q=0;q<list.length;q++){const s=list[q].itemSize,b=bits[q];for(let k=0;k<s;k++)if(b[i*s+k]!==b[j*s+k])return false}return true};
 for(let i=0;i<n;i++){let h=0;for(let q=0;q<list.length;q++){const s=list[q].itemSize,b=bits[q];for(let k=0;k<s;k++)h=Math.imul(h^b[i*s+k],0x5bd1e995)^(h>>>15)}
  let bin=seen.get(h),at=-1;if(!bin)seen.set(h,bin=[]);for(const u of bin)if(same(keep[u],i)){at=u;break}
  if(at<0){at=keep.length;keep.push(i);bin.push(at)}index[i]=at}
 if(keep.length>n*.75)return;
 names.forEach((name,q)=>{const s=list[q].itemSize,from=list[q].array,to=new Float32Array(keep.length*s);for(let u=0;u<keep.length;u++)for(let k=0;k<s;k++)to[u*s+k]=from[keep[u]*s+k];g.setAttribute(name,new THREE.BufferAttribute(to,s,list[q].normalized))});
 g.setIndex(new THREE.BufferAttribute(index,1))}
const shareAll=root=>root?.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh&&!o.isInstancedMesh)share(o.geometry)});
const undeadPrev=makeUndead;makeUndead=function(...a){const z=undeadPrev(...a);shareAll(z?.g);return z};
const spawnPrev=spawn;spawn=function(...a){const e=spawnPrev(...a);shareAll(e?.m?.g);return e};

// 3. всё это только на время кадра: игра видит прежние формы и ничего не теряет
const swapped=[],hidden=[],p=new V3,draw=renderer.render.bind(renderer);
function simplify(o){if(o.isMesh&&!o.userData.batched&&!o.isSkinnedMesh&&!o.isInstancedMesh){const l=lod(o.geometry);if(l){swapped.push(o,o.geometry);o.geometry=l}}}
function fogged(o,far){const g=o.geometry;if(!o.visible||!o.isMesh||o.isInstancedMesh||!o.frustumCulled||!o.material.fog)return;
 if(!g.boundingSphere)g.computeBoundingSphere();const e=o.matrixWorld.elements,r=g.boundingSphere.radius*o.matrixWorld.getMaxScaleOnAxis();
 p.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld);if(Math.hypot(p.x-camera.position.x,p.z-camera.position.z)-r>far){o.visible=false;hidden.push(o)}}
renderer.render=(s,c)=>{if(s===scene&&c===camera&&!S.fin){
  if(S.mode==='play')for(const e of foes)if(!e.k.big&&dist2(e.m.g)>196)e.m.g.traverse(simplify);
  const d=s.fog?.density;if(d){const far=2.4/d;levelG.traverseVisible(o=>fogged(o,far))}}
 try{draw(s,c)}finally{for(let i=0;i<swapped.length;i+=2)swapped[i].geometry=swapped[i+1];for(const o of hidden)o.visible=true;swapped.length=hidden.length=0}};
window.OPT={lod,share};
})();
