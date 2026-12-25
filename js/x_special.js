// Особое свойство у каждого крафтового оружия: коса лечит за попадания, молот даёт стойкость, огнемёт разносит пожар.
(()=>{
const TEXT={scythe:'Жатва: удары косой понемногу лечат',hammer:'Стойкость: попал молотом — урон по тебе меньше',flamer:'Пожар: огонь перекидывается на соседей'};
const told={};let healT=-9,healN=0,guard=0;
const dmgPrev=damage;damage=function(e,d,o={}){const was=e.hp;dmgPrev(e,d,o);if(!(was>0)||!(e.hp<was)||e.peer)return;
 // коса: 1,5% здоровья за каждого задетого, не больше трёх за взмах
 if(o.melee==='scythe'){if(S.t-healT>.3){healT=S.t;healN=0}if(healN<3&&S.hp>0&&S.hp<st.max){healN++;S.hp=Math.min(st.max,S.hp+st.max*.015);burst(a.set(pos.x,pos.y+1.1,pos.z),5,0x60ff90,2.2,.07)}}
 // молот: две секунды стойкости
 if(o.melee==='hammer'){if(!(guard>S.t))shock(a.set(pos.x,pos.y+.1,pos.z),0x60d0ff,1.8,.3,true);guard=S.t+2}
 // огнемёт: пламя с погибшего переходит на двух ближайших
 if(o.burn&&e.hp<=0&&window.IGNITE){const p=e.m.g.position;let n=0;for(const q of foes){if(n>=2)break;if(q===e||q.hp<=0||q.m.g.position.distanceTo(p)>2.8)continue;IGNITE(q);burst(center(q,a),6,0xff8020,3,.08);n++}}};
const hurtPrev=hurt;hurt=function(d){hurtPrev(guard>S.t?d*.7:d)};
// подсказка при первом взятии в руки
const updPrev=update;update=function(dt){updPrev(dt);const w=S.w;if(S.mode!=='play'||S.fin||!TEXT[w]||told[w])return;told[w]=1;say(TEXT[w],2600)};
const clearPrev=resetCombat;resetCombat=function(){healT=-9;guard=0;clearPrev()};
})();
