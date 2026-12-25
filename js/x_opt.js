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
  for(let i=0;i<p.count;i++){const k=Math.round(p.getX(i)/cell)+','+Math.round(p.getY(i)/cell)+','+Math.round(p.getZ(i)/cell);let f=first.get(k);if(f===undefined)first.set(k,f=i);rep[i]=f}
  const ix=g.index,n=ix?ix.count:p.count,out=[];
  for(let i=0;i+2<n;i+=3){const a=rep[ix?ix.getX(i):i],b=rep[ix?ix.getX(i+1):i+1],c=rep[ix?ix.getX(i+2):i+2];if(a!==b&&b!==c&&a!==c)out.push(a,b,c)}
  if(out.length&&out.length<n*.75){l=new THREE.BufferGeometry;for(const k in g.attributes)l.setAttribute(k,g.attributes[k]);l.setIndex(out);l.boundingSphere=g.boundingSphere.clone();
   const free=()=>{g.removeEventListener('dispose',free);l.dispose();lods.delete(g)};g.addEventListener('dispose',free)}}
 lods.set(g,l);return l}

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
window.OPT={lod};
})();
