// Всё готовим один раз при запуске, под заставкой: карты глав, город, модели заражённых и боссов, шейдеры и фактуры.
// Тогда первый заход на карту не замирает.
(()=>{
const boot=document.getElementById('boot');if(!boot||!window.bootDone){window.bootDone?.();return}
const texSeen=new Set(),baked=new Set();
// прошлая загрузка не дошла до конца (телефону не хватило памяти) — в этот раз грузим только самое нужное
// вылет во время загрузки или боя запоминается: до следующей версии игра грузит только нужное и берёт меньше памяти
let light=false;try{const ver=typeof VER==='string'?VER:'1',L=localStorage;if(L.antidot_boot==='1'||L.antidot_live==='1')L.antidot_safe=ver;light=L.antidot_safe===ver;L.antidot_boot='1';delete L.antidot_live}catch(e){}
// «идёт бой»: свёрнутая или закрытая игра флаг снимает, вылет — нет
const alive=on=>{try{if(on)localStorage.antidot_live='1';else delete localStorage.antidot_live}catch(e){}};
setInterval(()=>alive(S.mode==='play'&&!document.hidden),1000);addEventListener('pagehide',()=>alive(false));document.addEventListener('visibilitychange',()=>{if(document.hidden)alive(false)});
// компилируем шейдеры и отдаём видеокарте всё, что сейчас на сцене, даже вне кадра
function bake(){const undo=[];scene.traverse(o=>{if(o.isLight)return;if(o.isMesh||o.isPoints||o.isLine){if(o.geometry)baked.add(o.geometry);undo.push([o,o.frustumCulled]);o.frustumCulled=false
  for(const m of[].concat(o.material)){const t=m.map;if(t&&!texSeen.has(t)&&t.image){texSeen.add(t);renderer.initTexture(t)}}}});
 try{renderer.compile(scene,camera);renderer.render(scene,camera)}finally{for(const[o,v]of undo)o.frustumCulled=v}}
const steps=[];
if(!light)CH.forEach((c,i)=>steps.push([`Карта ${i+1} из ${CH.length}`,()=>{loadLevel(i);window.WARM?.();bake()}]));
if(!light)steps.push(['Город',()=>{window.OPENW?.warm?.();window.WARM?.();bake()}]);
const kinds=Object.keys(KIND);
for(let i=0;!light&&i<kinds.length;i+=4)steps.push(['Заражённые и боссы',()=>{const g=new THREE.Group();for(const k of kinds.slice(i,i+4)){try{const m=KIND[k].make();if(m?.g)g.add(m.g)}catch(e){}}scene.add(g);try{bake()}finally{scene.remove(g)}}]);
// общие материалы (кровь, кость, желчь…) появляются только посреди боя — их шейдеры, и склеенные тоже, готовим заранее
if(!light)steps.push(['Материалы',()=>{const g=new THREE.Group,box=new THREE.BoxGeometry(.1,.1,.1);for(const m of Object.values(M))if(m?.isMeshToonMaterial)for(let i=0;i<3;i++){const o=new THREE.Mesh(box,m);o.position.set(pos.x+i*.2,1,pos.z-3);g.add(o)}
 scene.add(g);try{bake()}finally{scene.remove(g);box.dispose()}}]);
// территории (свои и боссов) раскрываются один раз под заставкой: шейдеры и фактуры готовятся сейчас, а не в бою.
// Ничего не сохраняется и не пишется на экран.
function quiet(fn){const keep=[say,chat],mode=S.mode,m=JSON.stringify(meta),{meta:_,...rest}=store,st=JSON.stringify(rest),disk=localStorage.antidot,hero_={...S};say=()=>{};chat=()=>{};
 try{S.mode='play';fn()}catch(e){console.error('preload territory',e)}finally{
  try{window.DOMAIN?.stop(true);if(S.domain>0){S.domain=0;endDomain(true)}S.bossDom=0;clearAll()}catch(e){console.error(e)}
  S.mode=mode;[say,chat]=keep;
  for(const k in S){const v=S[k];if(v===null||typeof v!=='object')S[k]=hero_[k]}
  // всё, что успело записаться, возвращаем как было
  const{meta:__,...now}=store;if(JSON.stringify(now)!==st){for(const k in now)delete store[k];Object.assign(store,JSON.parse(st))}
  if(JSON.stringify(meta)!==m){for(const k in meta)delete meta[k];Object.assign(meta,JSON.parse(m))}store.meta=meta;
  if(disk===undefined)localStorage.removeItem('antidot');else localStorage.antidot=disk}}
function frames(k){for(let i=0;i<k;i++){S.inv=1e9;update(.25);fxTick(.25);if(i%3===2)bake()}bake()}
if(!light)for(const k of Object.keys(window.DOMAIN?.LIST||{}))steps.push(['Территории',()=>quiet(()=>{S.kind=k;openDomain();frames(6)})]);
if(!light)for(const k of Object.keys(window.BOSS||(typeof BOSS!=='undefined'?BOSS:{})))if(KIND[k])steps.push(['Территории боссов',()=>quiet(()=>{const e=spawn(k,[pos.x,pos.z-6]);bossDomain(e);frames(12)})]);
// всё оружие и все приёмы тоже по разу под заставкой
const play=k=>{for(let i=0;i<k;i++){S.inv=1e9;update(.1);effects(.1);if(i%3===2)bake()}bake()};
const dummies=()=>{for(let i=0;i<3;i++){const e=spawn('zombie',[pos.x+i-1,pos.z-2]);e.born=1;e.hp=e.max=1e6}};
if(!light)steps.push(['Оружие',()=>quiet(()=>{dummies();for(const w of Object.keys(WPN)){meta.own[w]=1;meta.mag[w]=WPN[w].mag||0;S.w=w;S.cool=0;S.swing=0;input.fire=true;play(4);input.fire=false}})]);
if(!light)for(const id of['dash','pulse','chain','heal','shadow','rage','gren'])steps.push(['Приёмы',()=>quiet(()=>{dummies();meta.ab[id]=1;S.cds={};S.tired=0;S.meter=100;useAb(id);play(9)})]);
if(!light)for(const k of Object.keys(window.RELICT?.list||{}))steps.push(['Реликты',()=>quiet(()=>{dummies();RELICT.give(k);S.cds={};useAb('relic');play(14)})]);
if(!light)steps.push(['Колосс',()=>quiet(()=>{dummies();S.hp=st.max;S.cds={};S.colK=99;SHADOWS.colossus();play(40)})]);
if(!light&&window.FINALS)for(const k of Object.keys(window.DOMAIN?.LIST||{}))steps.push(['Финалы',()=>quiet(()=>{dummies();const pick=window.NO_PICK;window.NO_PICK=1;try{FINALS.go(k);play(6)}finally{window.NO_PICK=pick;FINALS.reset()}})]);
if(!light&&window.FINALS)for(const k of Object.keys(FINALS.SHORT))steps.push(['Мечи',()=>quiet(()=>{dummies();FINALS.lend(k,10);play(2);input.fire=true;play(8);input.fire=false;FINALS.reset();SWORDS.lend(k,.01,1);play(2)})]);
let n=0;// шейдеры и фактуры остаются готовыми, а формы того, чего нет на экране, из памяти видеокарты убираем: загрузятся за миг
const trim=()=>{const live=new Set;scene.traverse(o=>{if(o.geometry)live.add(o.geometry)});const used=new Set;for(const g of live)for(const k in g.attributes)used.add(g.attributes[k]);
 for(const g of baked)if(!live.has(g)&&!Object.values(g.attributes).some(a=>used.has(a)))g.dispose();baked.clear()};
const done=()=>{try{menuScene()}catch(e){console.error(e)}try{trim()}catch(e){console.error(e)}window.PRELOADED=String(store.gfx);try{delete localStorage.antidot_boot}catch(e){}bootDone()};
// между шагами даём экрану нарисовать полосу
const next=()=>{if(n>=steps.length||window.PRELOAD_STOP)return done();const[name,fn]=steps[n];bootProgress(n/steps.length,`${name}… ${Math.round(n/steps.length*100)}%`);
 requestAnimationFrame(()=>setTimeout(()=>{try{fn();if(n%4===3)trim()}catch(e){console.error('preload',name,e)}n++;next()},0))};
if(document.readyState==='complete')next();else addEventListener('load',next);
})();
