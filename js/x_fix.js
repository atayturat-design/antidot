// Стрелка «откуда ударили» и переключатель кино-добиваний.
(()=>{
const st_=document.createElement('style');st_.textContent='#hfrom{position:fixed;left:50%;top:50%;width:0;height:0;z-index:6;pointer-events:none;opacity:0;transition:opacity .25s}#hfrom i{position:absolute;left:-26px;top:-128px;border-left:26px solid transparent;border-right:26px solid transparent;border-bottom:30px solid #ff1f33;filter:drop-shadow(0 0 6px #000)}';document.head.append(st_);
const el=document.createElement('div');el.id='hfrom';el.innerHTML='<i></i>';document.body.append(el);
let t=0;const prev=hurt;hurt=function(d){const before=S.hp;prev(d);const f=window.HURT_FROM;if(!f||S.hp>=before)return;
 el.style.transform=`rotate(${angDiff(S.yaw,Math.atan2(f.x-pos.x,f.z-pos.z))}rad)`;el.style.opacity=1;clearTimeout(t);t=setTimeout(()=>el.style.opacity=0,700)};
const warn=el.cloneNode(true);warn.id='hwarn';document.body.append(warn);warn.style.cssText='';
st_.textContent+='#hwarn{position:fixed;left:50%;top:50%;width:0;height:0;z-index:6;pointer-events:none;opacity:0}#hwarn i{position:absolute;left:-18px;top:-122px;border-left:18px solid transparent;border-right:18px solid transparent;border-bottom:22px solid #ffb020;filter:drop-shadow(0 0 5px #000)}';
const updPrev=update;update=function(dt){updPrev(dt);let at=null,best=1e9;
 if(S.mode==='play'&&!S.fin&&!(S.castT>0))for(const e of foes){if(!(e.atk>.33)||e.peer)continue;const p=e.m.g.position,d=Math.hypot(p.x-pos.x,p.z-pos.z);if(!(d<e.k.r+2.2)||d>=best||Math.abs(p.y-pos.y)>1.6)continue;
  const a_=angDiff(Math.atan2(p.x-pos.x,p.z-pos.z),S.yaw);if(Math.abs(a_)<1.05)continue;e.atk+=dt*.4;best=d;at=a_}
 warn.style.opacity=at===null?0:1;if(at!==null)warn.style.transform=`rotate(${-at}rad)`};
const b=document.createElement('button');b.id='o-fin';b.className=$('o-cam').className;const paint=()=>b.textContent='Кино-добивания: '+(store.fin!==false?'вкл':'выкл');
b.onclick=()=>{store.fin=store.fin===false;paint();save()};paint();$('o-cam').after(b);
})();
// Дробовик по боссам — вдвое слабее: считается только урон самого выстрела.
(()=>{let shot=false;
const firePrev=fire;fire=function(t){shot=S.w==='shotgun';try{firePrev(t)}finally{shot=false}};
const dmgPrev=damage;damage=function(e,d,o){dmgPrev(e,shot&&(e.k.big||e.owBoss||BOSS[e.kind])?d*.5:d,o)};
})();
