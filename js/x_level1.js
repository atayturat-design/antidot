// Первая глава — знакомство с игрой: только обычные заражённые и пауки, их меньше, они слабее и медленнее,
// без прыжков, волн и мини-боссов. Остальные главы остаются трудными.
(()=>{
const plan=[[{zombie:1},4,2.6],[{zombie:4,spider:1},5,2.2],[{zombie:3,spider:1},6,1.6],[{zombie:1},3,3.5]];
CH[0].steps.forEach((s,i)=>{const p=plan[i];if(p)Object.assign(s.foe,{k:p[0],max:p[1],rate:p[2]})});
const first=()=>!S.open&&!S.surv&&S.ch===0&&!window.NO_HARD;
const spawnPrev=spawn;spawn=function(kind,at){const e=spawnPrev(kind,at);if(first()&&!e.k.fixed&&!e.k.big){e.hp=e.max=Math.round(e.k.hp*1.15);e.sp=e.k.sp*rnd(1,.88);e.lunge=1e9}return e};
const hurtPrev=hurt;hurt=function(d){hurtPrev(first()?d*.6:d)};
const tickPrev=chapterTick;chapterTick=function(dt){if(!first())tickPrev(dt)};
})();
