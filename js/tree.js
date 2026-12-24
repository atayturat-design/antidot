// Прокачка героя: три ветки по пять уровней, у каждого героя своя.
(()=>{
const COST=[150,250,400,600,900];
const BR={
 might:{n:'Сила',c:'#ff5a48',d:'урон +6% за уровень',top:'5: каждый пятый удар двойной'},
 guard:{n:'Стойкость',c:'#5ab0ff',d:'получаемый урон −5% за уровень',top:'5: раз в главу смертельный удар не убивает'},
 will:{n:'Воля',c:'#c77aff',d:'перезарядка быстрее на 6% за уровень',top:'5: главу начинаете с половиной шкалы территории'}};
const kit=()=>window.HERO_KITS?.kit()||'max';
const tree=(k=kit())=>{const t=meta.tree||(meta.tree={});return t[k]||(t[k]={might:0,guard:0,will:0})};
let hits=0,saved=false,fill=false;
const dmgPrev=damage;damage=function(e,d,o={}){if(!o.summon){const l=tree().might;d*=1+.06*l;if(l>=5&&++hits%5===0)d*=2}dmgPrev(e,d,o)};
const hurtPrev=hurt;hurt=function(d){const l=tree().guard;d*=1-.05*l;
 if(l>=5&&!saved&&S.mode==='play'&&S.inv<=0&&!(S.castT>0)&&S.hp<=d*2.6){saved=true;S.inv=2;S.hp=Math.max(S.hp,st.max*.25);say('Стойкость: вы устояли',1800);SFX.block();screenBlood(3);return}hurtPrev(d)};
const updPrev=update;update=function(dt){updPrev(dt);if(S.mode!=='play'||window.HERO_KITS?.need)return;const l=tree().will;
 if(fill){fill=false;if(l>=5)S.meter=Math.max(S.meter||0,50)}
 if(l)for(const k in S.cds)if(k!=='domain'&&S.cds[k]>0)S.cds[k]-=dt*.064*l};
for(const name of['chapter','startSurvival']){const prev=window[name];window[name]=function(...q){const r=prev(...q);saved=false;fill=true;return r}}

const style=document.createElement('style');style.textContent=`
#m-tree{width:min(100%,340px);flex:none;min-height:40px;font-weight:800;text-transform:uppercase;border:0;background:linear-gradient(90deg,#10203a,#1a3a6c,#10203a);color:#fff;box-shadow:inset 0 0 0 1px #5ab0ff88}
#tree{position:fixed;inset:0;z-index:40;overflow:auto;background:#070203f4;display:flex;flex-direction:column;align-items:center;justify-content:safe center;gap:10px;padding:14px}
#tree[hidden]{display:none}#tree h3{margin:0;font-style:italic;text-transform:uppercase}#tree .who,#tree .cols{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;width:min(100%,720px)}
#tree button{border:0;background:#160c10;color:#eee;font:inherit;padding:8px 12px;box-shadow:inset 0 0 0 1px #ffffff22}
#tree .who button.sel{box-shadow:inset 0 0 0 2px var(--c);color:var(--c)}
#tree .cols>button{flex:1 1 190px;max-width:230px;display:flex;flex-direction:column;gap:6px;box-shadow:inset 0 0 0 2px var(--c)}
#tree .cols b{color:var(--c);font-size:17px;text-transform:uppercase}#tree .cols span{font-size:11.5px;line-height:1.35}#tree .cols i{font-style:normal;letter-spacing:4px;color:var(--c);font-size:18px}`;document.head.append(style);
const ov=document.createElement('div');ov.id='tree';ov.hidden=true;ov.innerHTML='<h3>Прокачка</h3><div class="who"></div><div class="cols"></div><p></p><button class="x">Закрыть</button>';document.body.append(ov);
let sel='max';
function draw(){const H=window.HERO_KITS?.HEROES||{max:{n:'Классика',c:'#c8b8a8'}},t=tree(sel);
 ov.querySelector('.who').replaceChildren(...Object.entries(H).map(([k,h])=>{const b=document.createElement('button');b.textContent=h.n;b.style.setProperty('--c',h.c);b.classList.toggle('sel',k===sel);b.onclick=()=>{sel=k;draw()};return b}));
 ov.querySelector('.cols').replaceChildren(...Object.entries(BR).map(([id,q])=>{const l=t[id],b=document.createElement('button');b.dataset.b=id;b.style.setProperty('--c',q.c);b.innerHTML='<b></b><i></i><span></span><span></span><strong></strong>';const c=b.children;c[0].textContent=q.n;c[1].textContent='●'.repeat(l)+'○'.repeat(5-l);c[2].textContent=q.d;c[3].textContent=q.top;c[4].textContent=l>=5?'Готово':COST[l]+' монет';b.onclick=()=>buy(sel,id);return b}));
 ov.querySelector('p').textContent=`Монет: ${meta.coins}`}
function buy(k,id){const t=tree(k),l=t[id];if(l>=5)return false;if(meta.coins<COST[l]){say('Не хватает монет',1200);SFX.click();return false}meta.coins-=COST[l];t[id]=l+1;save();SFX.gong();if(!ov.hidden)draw();return true}
const btn=document.createElement('button');btn.id='m-tree';btn.textContent='Прокачка героя';document.querySelector('#menu .trio').before(btn);
btn.onclick=()=>{sel=kit();draw();ov.hidden=false};ov.querySelector('.x').onclick=()=>ov.hidden=true;
const modePrev=setMode;setMode=function(m){if(m!=='menu')ov.hidden=true;modePrev(m)};
window.TREE={BR,COST,tree,buy};
})();
