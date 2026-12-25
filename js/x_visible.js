// Заражённых всегда можно разглядеть: «тихий» не пропадает совсем, а появившийся во время территории не остаётся под землёй.
(()=>{
// «тихий»: вдали — бледный силуэт с горящими глазами (вблизи проявляется полностью, как раньше)
ghostM.color.setHex(0x86f0da);ghostM.opacity=.32;
const eyes=e=>e.m.g.traverse(o=>{if(o.isMesh&&o.userData.solid===eyeMat)o.material=eyeMat});
const revealPrev=reveal;reveal=function(e,on){const was=e.shown;revealPrev(e,on);if(e.m.ghost&&!on&&was!==e.shown)eyes(e)};

// во время территории враги стоят (anim получает dt=0), и выход из-под земли замирал — доигрываем его
let step=0;const updPrev=update;update=function(dt){step=dt;updPrev(dt);
 // в части подъездов крыша дома ниже потолка верхнего этажа: камера уходила над ней, и не было видно никого
 const q=S.room,h=q&&roofs.get(q.x+','+q.z);if(h)q.y1=Math.min(q.y1,h-.05)};
const roofs=new Map,takePrev=window.OWROOMS?.take;
if(takePrev)OWROOMS.take=function(x,z,w,d,h){const r=takePrev(x,z,w,d,h);if(r)roofs.set(x+','+z,h);return r};
const spawnPrev=spawn;spawn=function(kind,at){const e=spawnPrev(kind,at),m=e.m;if(e.m.ghost)eyes(e);if(!m.anim)return e;
 // в здании не вылезают из пола, а стоят сразу
 if(e.m.g.position.fy!==undefined||window.OWBREAK?.houses.some(h=>S.open&&Math.abs(e.m.g.position.x-h.x)<3.9&&Math.abs(e.m.g.position.z-h.z)<3.4))e.noRise=true;
 const anim=m.anim;let t=0;m.anim=function(q,dt,v){if(t<1){if(!dt&&S.domain>0)dt=step;t+=dt||0}return anim.call(this,q,dt,v)};return e};

// лестницы: заражённый идёт по ступеням, а не внутри них (p.sh — высота ступени под ним)
function stair(p){for(const t of window.OWROOMS?.list||[]){const dx=p.x-t.x,dz=p.z-t.z;if(!t.top||Math.abs(dx)>16||Math.abs(dz)>16)continue;
  const u=dx*t.co-dz*t.si,v=dx*t.si+dz*t.co;if(Math.abs(u)<=t.HW-t.SW||Math.abs(u)>=t.HW||Math.abs(v)>t.ZS)continue;
  const L=Math.round(p.fy/3),k=(t.ZS-v)/(2*t.ZS);
  for(const i of[L,L-1]){if(i<0||i>=t.top||(i%2?1:-1)!==Math.sign(u))continue;const y=(i+(i%2?1-k:k))*3;if(Math.abs(y-(p.sh??p.fy))<.9)return y}
  return null}
 return null}
const colPrev=collide;collide=function(p,rad,s_){const res=colPrev(p,rad,s_);if(p===pos||p.fy===undefined)return res;
 const h=stair(p);if(h===null)delete p.sh;else{p.sh=h;p.fy=Math.round(h/3)*3;res.floor=h}
 return res};
})();
// меню построено до загрузки новых моделей и карты — собираем его заново
if(S.mode==='menu')menuScene();
