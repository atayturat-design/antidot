// Стрелка «откуда ударили» и переключатель кино-добиваний.
(()=>{
const st_=document.createElement('style');st_.textContent='#hfrom{position:fixed;left:50%;top:50%;width:0;height:0;z-index:6;pointer-events:none;opacity:0;transition:opacity .25s}#hfrom i{position:absolute;left:-26px;top:-128px;border-left:26px solid transparent;border-right:26px solid transparent;border-bottom:30px solid #ff1f33;filter:drop-shadow(0 0 6px #000)}';document.head.append(st_);
const el=document.createElement('div');el.id='hfrom';el.innerHTML='<i></i>';document.body.append(el);
let t=0;const prev=hurt;hurt=function(d){const before=S.hp;prev(d);const f=window.HURT_FROM;if(!f||S.hp>=before)return;
 el.style.transform=`rotate(${angDiff(S.yaw,Math.atan2(f.x-pos.x,f.z-pos.z))}rad)`;el.style.opacity=1;clearTimeout(t);t=setTimeout(()=>el.style.opacity=0,700)};
const b=document.createElement('button');b.id='o-fin';b.className=$('o-cam').className;const paint=()=>b.textContent='Кино-добивания: '+(store.fin!==false?'вкл':'выкл');
b.onclick=()=>{store.fin=store.fin===false;paint();save()};paint();$('o-cam').after(b);
})();
