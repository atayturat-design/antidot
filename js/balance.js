// Баланс: территории слабее и продаются за монеты, враги и мини-боссы сильнее.
(()=>{
const PRICE=1200,NERF=.65;
const owned_=k=>!!meta?.dom?.[k],any=()=>Object.keys(DOMAIN.LIST).some(owned_);
// ---- территории слабее ----
let inDom=0;
const guard=f=>f&&function(...x){inDom++;try{return f.apply(this,x)}finally{inDom--}};
for(const m of Object.values(DOMAIN.MODE)){m.tick=guard(m.tick);m.final=guard(m.final);m.end=guard(m.end)}
for(const n of['cut','pickMirror'])if(DOMAIN.play?.[n])DOMAIN.play[n]=guard(DOMAIN.play[n]);
const dmgPrev=damage;damage=function(e,d,o={}){if(!S.clash&&(S.domain>0||inDom||S.dom2&&o.black))d*=NERF;dmgPrev(e,d,o)};
// ---- покупка ----
const useBase=useAb;useAb=function(id){
 if(id==='domain'&&S.mode==='play'&&!any()){audio();say(`Территорию надо купить в магазине: ${PRICE} монет`,1800);SFX.click();return}
 useBase(id);
 if(id==='domain'&&S.pick){const btns=[...document.querySelectorAll('#dpick>div button')];for(const b_ of btns){const k=Object.keys(DOMAIN.LIST).find(k=>DOMAIN.LIST[k].n===b_.children[0].textContent),ok=owned_(k);b_.disabled=!ok;b_.style.opacity=ok?'':'.38';b_.style.order=ok?0:1;b_.children[1].textContent=ok?DOMAIN.LIST[k].d:`Не куплена · ${PRICE} монет в магазине`}}};
const drawPrev=drawShop;drawShop=function(){const mine=shopTab==='dom';drawPrev();
 const tab=el('button','Территории',mine?'on':'');tab.onclick=()=>{shopTab='dom';chestMsg='';drawShop()};$('tabs').append(tab);
 if(!mine)return;
 $('goods').replaceChildren(...Object.entries(DOMAIN.LIST).map(([k,v])=>item(v.n,v.d,PRICE,()=>{(meta.dom??={})[k]=1},owned_(k)?'Куплено':'')))};
// ---- враги сильнее ----
const spawnPrev=spawn;spawn=function(kind,at){const e=spawnPrev(kind,at);if(e.k.fixed)return e;
 const hp=e.k.human?1.5:e.k.big||BOSS[e.kind]?1.2:1.3;e.hp=e.max=e.max*hp;e.sp*=e.k.human?1.1:e.k.big?1.04:1.08;return e};
const hurtPrev=hurt;hurt=function(d){hurtPrev(d*1.25*(foes.some(e=>e.k.human&&e.hp>0)?1.15:1))};
})();
