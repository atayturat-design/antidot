// Катана и топор: один взмах снимает не больше 60% полного здоровья обычного врага, даже с улучшениями. Стоит сразу после finish.js, чтобы добивание видело уже ограниченный урон.
(()=>{
const CAP=.6,dmgPrev=damage;
damage=function(e,d,o={}){
 if(!o.black&&!o.summon&&(o.melee==='axe'||o.melee==='katana'&&o.dir)&&!e.k.big&&!e.k.fixed){
  if(e.swingT!==S.lastSwing||e.swingD===undefined){e.swingT=S.lastSwing;e.swingD=0}
  d=Math.min(d,Math.max(0,Math.floor(e.max*CAP)-e.swingD));e.swingD+=d;if(d<=0)return}
 dmgPrev(e,d,o)};
})();
