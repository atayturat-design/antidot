// Графика: «средняя» по умолчанию и уборка форм, которых уже нет на сцене.
(()=>{
// «красивой» графики больше нет: только средняя (по умолчанию) и быстрая; чёткость средней — прежняя полная
if(store.gfx!=='fast')store.gfx='mid';
const fast=()=>store.gfx==='fast',mid=()=>!fast();
const NEXT={mid:'fast',fast:'mid'},NAME={mid:'средняя',fast:'быстрая'};
const lights=scene.children.filter(o=>o.isPointLight),ash=scene.getObjectByName('ash');
function apply(){document.body.classList.toggle('lite',fast());document.body.classList.toggle('mid',mid());for(const l of lights)l.visible=!fast();if(ash)ash.visible=!fast();resize();$('o-gfx').textContent='Графика: '+NAME[store.gfx]}
const resizePrev=resize;resize=function(){resizePrev();renderer.setPixelRatio(Math.min(devicePixelRatio||1,fast()?1.15:1.6)*quality);renderer.setSize(innerWidth,innerHeight,false)};
addEventListener('resize',()=>resize());
$('o-gfx').onclick=()=>{store.gfx=NEXT[store.gfx]||'mid';quality=1;save();apply()};
apply();
// всё, что пропало со сцены, освобождаем из памяти видеокарты (понадобится снова — загрузится само)
let seen=new Set(),t=0;const fxPrev=fxTick;fxTick=function(dt){fxPrev(dt);if((t+=dt)<1.5)return;t=0;const now=new Set(),used=new Set();scene.traverse(o=>{const g=o.geometry;if(g&&!now.has(g)){now.add(g);for(const k in g.attributes)used.add(g.attributes[k])}});
 // формы с общими точками (одежда на том же теле) не трогаем, пока жив хоть один сосед
 for(const g of seen)if(!now.has(g)){let shared=false;for(const k in g.attributes)if(used.has(g.attributes[k]))shared=true;if(shared)now.add(g);else g.dispose()}seen=now};
})();

(()=>{
// полосы добивания не должны висеть поверх паузы и магазина
const modePrev=setMode;setMode=function(m){modePrev(m);const b_=document.getElementById('finbars');if(b_)b_.style.display=m==='play'?'':'none'};
})();

// счётчик кадров в приложении (в админке есть свой, подробный)
(()=>{if(document.querySelector('script[src="js/admin.js"]'))return;
const el=document.createElement('div');el.id='fpsapp';el.style.cssText='position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 2px);transform:translateX(-50%);z-index:40;pointer-events:none;font:800 12px Rubik,sans-serif;color:#9dffb0;text-shadow:0 1px 3px #000';document.body.appendChild(el);
const b=document.createElement('button');b.className='opt';b.id='o-fps';const name=()=>b.textContent='Счётчик кадров: '+(store.fps?'да':'нет');$('o-gfx').before(b);
let n=0,t0=performance.now();(function tick(now){requestAnimationFrame(tick);n++;if(now-t0>=1000){if(store.fps)el.textContent=Math.round(n*1000/(now-t0))+' к/с';n=0;t0=now}})(t0);
b.onclick=ev=>{ev.stopPropagation();store.fps=!store.fps;save();name();el.textContent='';};name()})();

// дальние фигуры, почти скрытые туманом, не рисуем (только на время кадра, игра их не теряет)
(()=>{const kind=new WeakMap,off=[],draw=renderer.render.bind(renderer);
const figure=o=>{let v=kind.get(o);if(v===undefined){let n=0,shadow=false;o.traverse(m=>{if(m.isMesh){n++;if(m.geometry.type==='CircleGeometry')shadow=true}});v=shadow&&n>=10;kind.set(o,v)}return v};
renderer.render=(s,c)=>{if(s===scene&&s.fog?.density&&!S.fin){const far=(store.gfx==='fast'?1.3:1.6)/s.fog.density;
  for(const o of s.children)if(o.visible&&o.isGroup&&o!==hero.g&&o!==levelG){const p=o.position;const q=(p.x-c.position.x)**2+(p.z-c.position.z)**2;if((q>far*far||q<.2&&S.mode==='play'&&c.position.y-p.y<3)&&figure(o)){o.visible=false;off.push(o)}}}
 draw(s,c);for(const o of off)o.visible=true;off.length=0}})();
