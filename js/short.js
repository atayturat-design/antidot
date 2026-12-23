// Бои короче: меньше ждать на удержании, меньше собирать, волны выживания быстрее.
(()=>{for(const c of CH)for(const s of c.steps){if(s.t==='hold'&&s.time)s.time=Math.round(s.time*.55);if((s.t==='get'||s.t==='cores')&&s.items?.length>2)s.items=s.items.slice(0,2)}
const tickPrev=survivalTick;survivalTick=function(dt){if(S.waveT>20)S.waveT=20;tickPrev(dt)};
})();
