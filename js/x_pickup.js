// Всё, что упало на землю, берётся только кнопкой «Подобрать»: она забирает всё рядом.
// Источники (патроны, аптечки, кучи, болты) дают список {p,take}; хлам с убитых лежит мешочками здесь.
(()=>{
const R=2.6,LIFE=90,MAX=24,sources=[],bags=[];
const rag=mat(0x8a7a5a,.8),tie=mat(0x6a4020,.6);
function bag(p,y,what,give){
 let q=bags.find(q=>Math.abs(q.y-y)<1&&Math.hypot(q.g.position.x-p.x,q.g.position.z-p.z)<1.4);
 if(!q){const g=new THREE.Group();mk(g,ball,rag,0,.15,0,.22,.17,.2);mk(g,cube,tie,0,.32,0,.09,.09,.09,0,.7,0);const l=glow(1.1,{color:0x9ae0ff,opacity:.55});l.position.y=.4;g.add(l);
  g.position.set(p.x,y,p.z);scene.add(g);bags.push(q={g,y,t:0,what:{},give});if(bags.length>MAX)scene.remove(bags.shift().g)}
 q.t=0;for(const k in what)q.what[k]=(q.what[k]||0)+what[k]}
const drop=q=>{scene.remove(q.g);const i=bags.indexOf(q);if(i>=0)bags.splice(i,1)};
sources.push(()=>bags.map(q=>({p:q.g.position,take(){for(const k in q.what)q.give(k,q.what[k]);drop(q)}})));

const btn=document.createElement('button');btn.id='grab';btn.hidden=true;$('hud').append(btn);
const css=document.createElement('style');css.textContent='#grab{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 62px);min-height:46px;padding:0 20px;border-radius:99px;border:2px solid #9ae0ff;background:#06202eee;color:#e4f8ff;font:inherit;font-weight:800;font-size:14px;white-space:nowrap;z-index:5}#grab:active{transform:translateX(-50%) scale(.92);filter:brightness(1.5)}#grab[hidden]{display:none}';document.head.append(css);
const near=()=>{const out=[];for(const s of sources)for(const q of s())if(Math.hypot(q.p.x-pos.x,q.p.z-pos.z)<R&&Math.abs(q.p.y-pos.y)<2.2)out.push(q);return out};
const busy=()=>S.mode!=='play'||S.castT>0||!!S.fin;
function grab(){if(busy())return;const l=near();if(!l.length)return;for(const q of l)q.take();SFX.click();buzz(15);save();scan=0}
btn.addEventListener('pointerdown',e=>{e.preventDefault();if(!editing)grab()});
addEventListener('keydown',e=>{if(e.code==='KeyV'&&!e.repeat)grab()});
let scan=0;
const updPrev=update;update=function(dt){updPrev(dt);
 for(const q of[...bags])if((q.t+=dt)>LIFE)drop(q);
 if((scan-=dt)>0&&!busy())return;scan=.15;
 const n=busy()?0:near().length;if(btn.hidden===!!n)btn.hidden=!n;
 if(n){const t=n>1?`Подобрать ×${n}`:'Подобрать';if(btn.textContent!==t)btn.textContent=t}};
const clearPrev=resetCombat;resetCombat=function(){for(const q of[...bags])drop(q);btn.hidden=true;clearPrev()};
const modePrev=setMode;setMode=function(m){modePrev(m);if(m!=='play')btn.hidden=true};
window.PICKUP={source:f=>sources.push(f),bag,near,grab,bags,LIFE};
})();
