// Одновременно не больше 7 заражённых. Лишние ждут в запасе и выходят, когда освобождается место.
// Боссы, дикие тени и неподвижные цели не считаются.
(()=>{
const MAX=7,held=new Set;
const counts=e=>!e.k.fixed&&!BOSS[e.kind]&&e.kind!=='wild'&&!e.owBoss;
function hold(e){const i=foes.indexOf(e);foes.splice(i,1);scene.remove(e.m.g);held.add(e)}
function release(e){held.delete(e);const p=e.m.g.position;
 // не появляемся у героя под носом
 if(Math.hypot(p.x-pos.x,p.z-pos.z)<6){for(let i=0;i<16;i++){const a=rnd(6.283),r=rnd(14,8),x=pos.x+Math.sin(a)*r,z=pos.z+Math.cos(a)*r;if(!(S.by>1)&&free(x,z,.5)){p.set(x,0,z);break}}e.cd=Math.max(e.cd,1.2)}
 scene.add(e.m.g);foes.push(e)}
function limit(){let n=0;for(const e of foes)if(counts(e))n++;
 for(let i=foes.length-1;i>=0&&n>MAX;i--){const e=foes[i];if(!counts(e)||S.fin?.e===e||e.peer||e.nid!==undefined&&window.XNET?.N.guest)continue;hold(e);n--}
 for(const e of held){if(n>=MAX)break;if(e.hp<=0){held.delete(e);continue}release(e);n++}}
const updPrev=update;update=function(dt){updPrev(dt);if(S.mode==='play'&&!S.fin)limit()};
const clearPrev=resetCombat;resetCombat=function(){held.clear();clearPrev()};
window.HELD=held;window.LIMIT={MAX,limit};
})();
