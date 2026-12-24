// Физика мелочей: банки, бутылки, мячи и конусы катаются, отлетают от ног, пуль и взрывов.
// Сильно пнутый предмет оглушает заражённого. Бутылка бьётся и на миг отвлекает тех, кто рядом.
(()=>{
const KINDS=[
 {id:'can',g:new THREE.CylinderGeometry(.07,.07,.2,10),c:0x9a4a3a,r:.1,b:.35,f:.985,n:14},
 {id:'bottle',g:new THREE.LatheGeometry([[0,-.16],[.065,-.16],[.065,.04],[.025,.1],[.025,.17],[0,.17]].map(p=>new THREE.Vector2(...p)),10),c:0x4a8a5a,r:.09,b:.25,f:.975,n:10,brittle:true},
 {id:'ball',g:new THREE.SphereGeometry(.2,12,9),c:0xc87a2a,r:.2,b:.72,f:.993,n:5},
 {id:'cone',g:new THREE.CylinderGeometry(.04,.2,.5,10),c:0xd8561c,r:.22,b:.3,f:.95,n:8}];
const MAX=KINDS.reduce((s,k)=>s+k.n,0);
const items_=[],o3=new THREE.Object3D(),axis=new V3,q=new THREE.Quaternion(),d=new V3,prevPos=new V3;
for(const k of KINDS){k.mesh=new THREE.InstancedMesh(k.g,mat(k.c,.4),k.n);k.mesh.frustumCulled=false;k.mesh.visible=false;scene.add(k.mesh);
 for(let i=0;i<k.n;i++)items_.push({k,i,p:new V3,v:new V3,q:new THREE.Quaternion(),on:false,sleep:true,hitT:0})}
let lvl=null,recycleT=0;
const lie=k=>k.id==='can'||k.id==='bottle';
// кладём предмет на свободное место в кольце вокруг точки
function put_(it,cx,cz,near,far){for(let t=0;t<12;t++){const a=rnd(6.283),r=rnd(far,near),x=cx+Math.sin(a)*r,z=cz+Math.cos(a)*r;
  if(Math.abs(x)>L.x-1||z<L.z0+1||z>L.z1-1||!free(x,z,.3))continue;
  it.p.set(x,it.k.r,z);it.v.set(0,0,0);it.q.setFromEuler(new THREE.Euler(lie(it.k)&&Math.random()<.7?Math.PI/2:0,rnd(6.283),0,'YXZ'));
  if(it.k.id==='cone'){it.p.y=.25;it.q.identity()}if(it.k.id==='bottle'&&it.q.x===0)it.p.y=.16;it.on=true;it.sleep=true;return true}
 it.on=false;return false}
function scatter(){lvl=levelG;prevPos.copy(pos);for(const it of items_)put_(it,pos.x,pos.z,4,S.open?34:26);draw(true)}
function draw(all){for(const k of KINDS)k.dirty=all;for(const it of items_){if(!all&&!it.dirty)continue;it.dirty=false;o3.position.copy(it.p);o3.quaternion.copy(it.q);o3.scale.setScalar(it.on?1:0);o3.updateMatrix();it.k.mesh.setMatrixAt(it.i,o3.matrix);it.k.dirty=true}
 for(const k of KINDS)if(k.dirty){k.mesh.instanceMatrix.needsUpdate=true;k.dirty=false}}
function wake(it,vx,vy,vz){it.v.x+=vx;it.v.y+=vy;it.v.z+=vz;it.sleep=false}
function smash(it){it.on=false;it.dirty=true;burst(it.p,8,0x7ac89a,3,.05);SFX.glass?.();
 // звон отвлекает тех, кто рядом: замирают и смотрят в ту сторону
 let n=0;for(const e of foes){if(e.k.big||e.k.fixed||e.k.fly)continue;const p=e.m.g.position;if(Math.hypot(p.x-it.p.x,p.z-it.p.z)<7){e.stun=Math.max(e.stun||0,.7);e.m.g.rotation.y=Math.atan2(it.p.x-p.x,it.p.z-p.z);n++}}
 return n}
function step(it,dt){const k=it.k,v=it.v,p=it.p;it.hitT-=dt;
 v.y-=14*dt;const ox=p.x,oz=p.z;p.addScaledVector(v,dt);
 const before={x:p.x,z:p.z},res=collide(p,k.r,.2);
 if(res.hit){const nx=p.x-before.x,nz=p.z-before.z,l=Math.hypot(nx,nz);if(l>1e-4){const ux=nx/l,uz=nz/l,vn=v.x*ux+v.z*uz;if(vn<0){v.x-=ux*vn*(1+k.b);v.z-=uz*vn*(1+k.b);if(k.brittle&&vn<-5)return smash(it)}}}
 const floor=res.floor+(k.id==='cone'?.25:k.r);
 if(p.y<floor){p.y=floor;if(v.y<-1.6){if(k.brittle&&v.y<-6)return smash(it);if(it.hitT<=0){it.hitT=.15;clink(k,-v.y)}v.y=-v.y*k.b}else v.y=0;const f=Math.pow(k.f,dt*60);v.x*=f;v.z*=f}
 // катится: крутим вокруг оси поперёк движения
 const mx=p.x-ox,mz=p.z-oz,m=Math.hypot(mx,mz);if(m>1e-4){axis.set(mz/m,0,-mx/m);q.setFromAxisAngle(axis,m/Math.max(k.r,.12));it.q.premultiply(q)}
 const sp=Math.hypot(v.x,v.z);
 if(sp>5&&it.hitT<=0)for(const e of foes){if(e.k.big||e.k.fixed||e.k.fly)continue;const ep=e.m.g.position;if(Math.hypot(ep.x-p.x,ep.z-p.z)<e.k.r+k.r&&p.y<ep.y+1.8){e.stun=Math.max(e.stun||0,.6);damage(e,k.id==='ball'?14:6,{dir:d.set(v.x,0,v.z).normalize().clone()});v.x*=-.4;v.z*=-.4;v.y=2;it.hitT=.4;clink(k,6);break}}
 if(sp<.15&&Math.abs(v.y)<.15&&p.y<=floor+.01){v.set(0,0,0);it.sleep=true}
 it.dirty=true}
let lastClink=0;
function clink(k,power){const now=performance.now();if(now-lastClink<90||power<2)return;lastClink=now;if(typeof snd==='function')snd(k.id==='ball'?'sine':'square',k.id==='ball'?160:k.id==='cone'?220:900,k.id==='ball'?70:300,k.id==='ball'?.12:.05,Math.min(.09,power*.012))}
// толчок от идущего: герой и заражённые расшвыривают то, что под ногами
function kick(x,y,z,vx,vz,r,power){for(const it of items_){if(!it.on||Math.abs(it.p.y-y-it.k.r)>.9)continue;const dx=it.p.x-x,dz=it.p.z-z,dist=Math.hypot(dx,dz),min=r+it.k.r;if(dist>=min)continue;
 const ux=dist>1e-4?dx/dist:1,uz=dist>1e-4?dz/dist:0,sp=Math.hypot(vx,vz);it.p.x=x+ux*min;it.p.z=z+uz*min;
 if(sp>.8){if(it.sleep)clink(it.k,sp);wake(it,(ux*.5+vx/sp*.5)*sp*power-it.v.x*.6,Math.min(3,sp*.32),(uz*.5+vz/sp*.5)*sp*power-it.v.z*.6)}else it.dirty=true;it.sleep=false}}
const active=()=>S.mode==='play'&&!document.body.classList.contains('duel');
const prevUpd=update;update=function(dt){prevUpd(dt);if(!active())return;
 if(lvl!==levelG)scatter();
 kick(pos.x,pos.y,pos.z,vel.x,vel.z,.36,1.5);
 for(const e of foes){if(e.k.fixed||e.k.fly)continue;const p=e.m.g.position,l=e.lastAt||(e.lastAt={x:p.x,z:p.z});const vx=(p.x-l.x)/(dt||.016),vz=(p.z-l.z)/(dt||.016);l.x=p.x;l.z=p.z;if(Math.hypot(vx,vz)<12)kick(p.x,p.y,p.z,vx,vz,e.k.r,1.1)}
 for(const it of items_)if(it.on&&!it.sleep)step(it,dt);
 // в большом городе дальние предметы переезжают поближе
 if((recycleT-=dt)<0){recycleT=1;for(const it of items_)if(!it.on||Math.hypot(it.p.x-pos.x,it.p.z-pos.z)>48){if(put_(it,pos.x,pos.z,22,38))it.dirty=true}}
 draw(false)};
const prevTracer=tracer;tracer=function(a,b){prevTracer(a,b);if(!active())return;d.subVectors(b,a);const len=d.length();if(len<.01)return;d.divideScalar(len);
 for(const it of items_){if(!it.on)continue;const t=(it.p.x-a.x)*d.x+(it.p.y-a.y)*d.y+(it.p.z-a.z)*d.z;if(t<0||t>len+.3)continue;
  if(Math.hypot(a.x+d.x*t-it.p.x,a.y+d.y*t-it.p.y,a.z+d.z*t-it.p.z)>it.k.r+.22)continue;
  if(it.k.brittle){smash(it);continue}clink(it.k,8);wake(it,d.x*7,3.2,d.z*7)}};
const prevExplode=explode;explode=function(p,r,dm,own){prevExplode(p,r,dm,own);for(const it of items_){if(!it.on)continue;const dx=it.p.x-p.x,dz=it.p.z-p.z,l=Math.hypot(dx,dz);if(l>r*1.4)continue;const k=1-l/(r*1.5);wake(it,dx/(l||1)*13*k,5*k+2,dz/(l||1)*13*k)}};
const prevMode=setMode;setMode=function(m){prevMode(m);const show=m==='play'||m==='pause'||m==='over'||m==='owdlg'||m==='shop';for(const k of KINDS)k.mesh.visible=show&&!document.body.classList.contains('duel')};
const prevReset=resetCombat;resetCombat=function(){lvl=null;for(const k of KINDS)k.mesh.visible=false;prevReset()};
window.PHYS={items:items_,scatter,kick,smash};
})();
