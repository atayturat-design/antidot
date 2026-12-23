// Графика: «красивая» по умолчанию и уборка форм, которых уже нет на сцене.
(()=>{
const fast=()=>store.gfx==='fast';
const lights=scene.children.filter(o=>o.isPointLight),ash=scene.getObjectByName('ash');
function apply(){document.body.classList.toggle('lite',fast());for(const l of lights)l.visible=!fast();if(ash)ash.visible=!fast();resize();$('o-gfx').textContent='Графика: '+(fast()?'быстрая':'красивая')}
const resizePrev=resize;resize=function(){resizePrev();renderer.setPixelRatio(Math.min(devicePixelRatio||1,fast()?1.25:1.6)*quality);renderer.setSize(innerWidth,innerHeight,false)};
addEventListener('resize',()=>resize());
$('o-gfx').onclick=()=>{store.gfx=fast()?'high':'fast';quality=1;save();apply()};
apply();
// всё, что пропало со сцены, освобождаем из памяти видеокарты (понадобится снова — загрузится само)
let seen=new Set(),t=0;const fxPrev=fxTick;fxTick=function(dt){fxPrev(dt);if((t+=dt)<1.5)return;t=0;const now=new Set();scene.traverse(o=>{if(o.geometry)now.add(o.geometry)});for(const g of seen)if(!now.has(g))g.dispose();seen=now};
})();

// освобождаем видеопамять от моделей врагов, уже убранных со сцены (общие формы загрузятся снова сами)
(()=>{const live=new Set();let t=0;
const spawnPrev=spawn;spawn=function(kind,at){const e=spawnPrev(kind,at);live.add(e.m.g);return e};
const updPrev=update;update=function(dt){updPrev(dt);if((t+=dt)<3)return;t=0;for(const g of live)if(!g.parent){g.traverse(o=>{if(o.geometry?.type==='BufferGeometry')o.geometry.dispose()});live.delete(g)}};
// полосы добивания не должны висеть поверх паузы и магазина
const modePrev=setMode;setMode=function(m){modePrev(m);const b_=document.getElementById('finbars');if(b_)b_.style.display=m==='play'?'':'none'};
})();
