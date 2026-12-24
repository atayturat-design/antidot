// Вблизи заражённый тянется к герою: руки вперёд, корпус подаётся, челюсть щёлкает.
// Только поза поверх обычной анимации — урон, хитбоксы и добивания не меняются.
(()=>{
const spawnPrev=spawn;spawn=function(kind,at){const e=spawnPrev(kind,at),m=e.m,j=m?.j;
 if(!j||e.k.big||e.k.fixed||!['walk','run','fat'].includes(m.style))return e;
 const anim=m.anim.bind(m),side=Math.random()<.5?0:1;let w=0,t=Math.random()*6;
 m.anim=(e_,dt,v=0)=>{anim(e_,dt,v);if(!dt)return;t+=dt;const p=m.g.position,d=Math.hypot(pos.x-p.x,pos.z-p.z);
  const near=d<4.2&&!e.cine&&!e.idle&&!(e.atk>0)&&!(e.stun>0)&&!(e.climb>0)&&!S.fin;w+=((near?clamp((4.2-d)/2,0,1):0)-w)*Math.min(1,dt*5);if(w<.01)return;
  // одна рука тянется выше другой
  for(const i of[0,1]){const s=j['s'+i],q=j['e'+i],sd=i?1:-1,up=i===side?1:.6,grab=Math.sin(t*7+i*2.4);
   s.rotation.x=lerp(s.rotation.x,-1.62*up+grab*.16,w);s.rotation.z=lerp(s.rotation.z,sd*.16,w);q.rotation.x=lerp(q.rotation.x,-.28-Math.max(0,grab)*.35,w);j['h'+i].rotation.x=lerp(j['h'+i].rotation.x,-.45+grab*.4,w)}
  j.chest.rotation.x+=.16*w;j.neck.rotation.x-=.14*w;j.jaw.rotation.x+=(.25+Math.max(0,Math.sin(t*11))*.45)*w};
 return e};
})();
