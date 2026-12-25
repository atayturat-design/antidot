// Всё готовим один раз при запуске, под заставкой: карты глав, город, модели заражённых и боссов, шейдеры и фактуры.
// Тогда первый заход на карту не замирает.
(()=>{
const boot=document.getElementById('boot');if(!boot||!window.bootDone){window.bootDone?.();return}
const texSeen=new Set();
// компилируем шейдеры и отдаём видеокарте всё, что сейчас на сцене, даже вне кадра
function bake(){const undo=[];scene.traverse(o=>{if(o.isLight)return;if(o.isMesh||o.isPoints||o.isLine){undo.push([o,o.frustumCulled]);o.frustumCulled=false
  for(const m of[].concat(o.material)){const t=m.map;if(t&&!texSeen.has(t)&&t.image){texSeen.add(t);renderer.initTexture(t)}}}});
 try{renderer.compile(scene,camera);renderer.render(scene,camera)}finally{for(const[o,v]of undo)o.frustumCulled=v}}
const steps=[];
CH.forEach((c,i)=>steps.push([`Карта ${i+1} из ${CH.length}`,()=>{loadLevel(i);window.WARM?.();bake()}]));
steps.push(['Город',()=>{window.OPENW?.warm?.();window.WARM?.();bake()}]);
const kinds=Object.keys(KIND);
for(let i=0;i<kinds.length;i+=4)steps.push(['Заражённые и боссы',()=>{const g=new THREE.Group();for(const k of kinds.slice(i,i+4)){try{const m=KIND[k].make();if(m?.g)g.add(m.g)}catch(e){}}scene.add(g);try{bake()}finally{scene.remove(g)}}]);
let n=0;const done=()=>{try{menuScene()}catch(e){console.error(e)}window.PRELOADED=String(store.gfx);bootDone()};
// между шагами даём экрану нарисовать полосу
const next=()=>{if(n>=steps.length||window.PRELOAD_STOP)return done();const[name,fn]=steps[n];bootProgress(n/steps.length,`${name}… ${Math.round(n/steps.length*100)}%`);
 requestAnimationFrame(()=>setTimeout(()=>{try{fn()}catch(e){console.error('preload',name,e)}n++;next()},0))};
if(document.readyState==='complete')next();else addEventListener('load',next);
})();
