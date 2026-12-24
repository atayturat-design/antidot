// Враги сильнее: больше здоровья и натиска, прыжковые атаки, ярость раненых, вторая фаза боссов.
(()=>{
const V=(x=0,y=0,z=0)=>new V3(x,y,z);
const off=()=>window.NO_HARD;
// в главах заражённых больше и приходят они чаще
if(!off()){const seen=new Set;for(const c of CH)for(const s of c.steps||[]){const f=s.foe;if(f&&!seen.has(f)){seen.add(f);if(f.max>0){f.max+=3;f.rate*=.75}}}}
const spawnPrev=spawn;spawn=function(kind,at){const e=spawnPrev(kind,at);if(off()||e.k.fixed)return e;
 const boss=!!BOSS[e.kind];e.hp=e.max=e.max*(boss?1.3:1.35);if(!boss)e.sp*=1.1;e.lunge=rnd(6,2);return e};
const hurtPrev=hurt;hurt=function(d){hurtPrev(off()?d:d*1.25)};
const updPrev=update;update=function(dt){updPrev(dt);if(off()||S.mode!=='play'||S.castT>0||S.fin||S.clash||S.domain>0)return;
 for(const e of[...foes]){if(e.k.fixed||e.hp<=0)continue;const p=e.m.g.position,d=Math.hypot(pos.x-p.x,pos.z-p.z);
  if(BOSS[e.kind]){if(!e.phase2&&e.hp<e.max*.5){e.phase2=true;e.sp*=1.3;say(`${e.k.name||BOSS[e.kind].n}: вторая фаза`,2200);SFX.growl();SFX.gong();S.shake=1;shock(V(p.x,.12,p.z),0xff2030,18,.7,true);burst(V(p.x,2,p.z),50,0x8a0a10,10,.18);
     for(let i=0;i<3;i++)spawn('zombie',[p.x+Math.sin(i*2.1)*2.5,p.z+Math.cos(i*2.1)*2.5])}continue}
  if(e.k.big||e.k.human||e.stun>0)continue;
  // раненый звереет
  if(!e.mad&&e.hp<e.max*.35){e.mad=true;e.sp*=1.35;burst(V(p.x,e.k.h,p.z),10,0xff2030,3,.08)}
  // прыжок: сначала замах с красной вспышкой, потом бросок
  if(e.wind>0){if((e.wind-=dt)<=0){const dx=pos.x-p.x,dz=pos.z-p.z,l=Math.hypot(dx,dz)||1;e.kb={x:dx/l*13,z:dz/l*13};e.pounce=.35;SFX.growl()}}
  else if(e.pounce>0){e.pounce-=dt;if(d<e.k.r+1&&canHit(e,d)){hurtFrom(p,9);e.pounce=0}}
  else if((e.lunge-=dt)<=0&&d>2.6&&d<6.5&&foes.filter(q=>q.wind>0).length<2){e.lunge=rnd(8,4.5);e.wind=.55;shock(V(p.x,.12,p.z),0xff1020,3,.5,true);burst(V(p.x,e.k.h*1.6,p.z),8,0xff2030,2,.07)}}};
})();
