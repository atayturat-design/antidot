// Кровь на максимум: струи с гравитацией, кляксы на земле, фонтан из убитого, ошмётки, следы ботинок.
(()=>{
const inst=(geo,color,n,op=1)=>{const m=new THREE.InstancedMesh(geo,new THREE.MeshBasicMaterial({color,transparent:op<1,opacity:op,depthWrite:op>=1,polygonOffset:true,polygonOffsetFactor:-3}),n);m.frustumCulled=false;scene.add(m);const o=new THREE.Object3D();o.scale.setScalar(0);o.updateMatrix();for(let i=0;i<n;i++)m.setMatrixAt(i,o.matrix);return m};
const o=new THREE.Object3D();
// капли
const ND=280,drops=inst(new THREE.OctahedronGeometry(1,0),0x8a050f,ND),D=Array.from({length:ND},()=>({p:new V3,v:new V3,l:0,s:0,y:0}));let di=0,liveD=false;
// куски
const NC=60,chunks=inst(new THREE.DodecahedronGeometry(1,0),0x4a050a,NC),C=Array.from({length:NC},()=>({p:new V3,v:new V3,l:0,s:0,y:0,r:0}));let ci=0,liveC=false;
// кляксы: рваные пятна с брызгами
const sh=new THREE.Shape();for(let i=0;i<22;i++){const a=i/22*6.2832,r=i%2?.55+Math.random()*.2:(i%6?.8:1.5)+Math.random()*.3;sh[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}
const NS=240,splats=inst(new THREE.ShapeGeometry(sh).rotateX(-Math.PI/2),0x5a040c,NS,.88);let si=0;splats.renderOrder=1;
const splat=(x,y,z,sx,sz,ry)=>{const i=si++%NS;o.position.set(x,y+.034+(i%30)*.0003,z);o.rotation.set(0,ry,0);o.scale.set(sx,1,sz);o.updateMatrix();splats.setMatrixAt(i,o.matrix);splats.instanceMatrix.needsUpdate=true};
const floorOf=e=>{const y=e.m.g.position.y;return y>0&&y<.25?y:0};
function spray(p,dir,n,sp,y=0){for(let i=0;i<n;i++){const q=D[di++%ND];q.p.copy(p);const s=rnd(sp,sp*.3);q.v.set(dir.x*s+rnd(1.6,-1.6),rnd(3.6,-.5),dir.z*s+rnd(1.6,-1.6));q.l=rnd(1.3,.7);q.s=rnd(.048,.018);q.y=y}liveD=true}
function gibs(p,dir,n,y=0){for(let i=0;i<n;i++){const q=C[ci++%NC];q.p.copy(p);q.p.y+=rnd(.4,-.4);q.v.set(dir.x*rnd(5,1)+rnd(2,-2),rnd(6,2),dir.z*rnd(5,1)+rnd(2,-2));q.l=rnd(3.5,2.2);q.s=rnd(.11,.045);q.y=y;q.r=rnd(6)}liveC=true}
const fountains=[],pools=[],mist=[];
const mistG=new THREE.IcosahedronGeometry(1,0);for(let i=0;i<10;i++){const m=new THREE.Mesh(mistG,new THREE.MeshBasicMaterial({color:0x8a0612,transparent:true,opacity:.5,depthWrite:false}));m.visible=false;scene.add(m);mist.push({m,t:1,s:1})}let mi=0;
const cloud=(p,s)=>{const q=mist[mi++%mist.length];q.m.position.copy(p);q.t=0;q.s=s;q.m.visible=true};
window.GORE={spray,gibs,splat,cloud,splatMesh:splats,
 burst(p,dir,power=1,y=0){spray(p,dir,30*power|0,6,y);gibs(p,dir,6*power|0,y);GORE.cloud(p,.5*power);GORE.splat(p.x+dir.x,y,p.z+dir.z,.8*power,1.3*power,Math.atan2(dir.x,dir.z))},
 fountain(e,h,t=1.2){fountains.push({e,h,t,max:t})},
 pool(x,z,r){pools.push({x,z,r});if(pools.length>12)pools.shift()}};
const dmgPrev=damage;damage=function(e,d,opt={}){const was=e.hp;dmgPrev(e,d,opt);if(e.hp>=was||e.k.fixed||was<=0)return;
 const p=center(e,new V3),dir=opt.dir?opt.dir.clone().setY(0):new V3(p.x-pos.x,0,p.z-pos.z);if(dir.lengthSq()<1e-4)dir.set(0,0,1);dir.normalize();
 const y=floorOf(e),hard=opt.crit||opt.melee||opt.black,dead=e.hp<=0;
 spray(p,dir,hard?16:8,hard?6.5:4.5,y);
 if(Math.random()<(hard?.8:.4))GORE.splat(p.x+dir.x*rnd(2.2,.7),y,p.z+dir.z*rnd(2.2,.7),rnd(.35,.15),rnd(.8,.3),Math.atan2(dir.x,dir.z));
 if(opt.melee)GORE.cloud(p,.3);
 if(!dead)return;
 GORE.burst(p,dir,e.k.big?2:hard?1.2:1,y);GORE.fountain(e,e.k.h*.75,e.k.big?2:1.2);
 const g=e.m.g.position,r=e.k.big?2.6:rnd(1.5,1);puddle(g,r);GORE.pool(g.x,g.z,r);
 for(let i=0;i<5;i++){const a=rnd(6.3),k=rnd(2.6,.8);GORE.splat(g.x+Math.sin(a)*k,y,g.z+Math.cos(a)*k,rnd(.4,.1),rnd(.5,.15),a)}
 if(g.distanceTo(pos)<2.8)screenBlood(2)};
let wet=0,step=0,foot=1;const last=new V3;
const fxPrev=fxTick;fxTick=function(dt){fxPrev(dt);const rd=S.stop>0?dt*6:dt;
 if(liveD){liveD=false;D.forEach((q,i)=>{if(q.l<=0)return;q.l-=rd;q.v.y-=14*rd;q.p.addScaledVector(q.v,rd);if(q.p.y<=q.y+.03){q.l=0;if(Math.random()<.3)GORE.splat(q.p.x,q.y,q.p.z,rnd(.16,.05),rnd(.3,.08),Math.atan2(q.v.x,q.v.z))}
   const on=q.l>0;if(on)liveD=true;o.position.copy(q.p);o.rotation.set(0,Math.atan2(q.v.x,q.v.z),0);o.rotation.order='YXZ';o.rotation.x=-Math.atan2(q.v.y,Math.hypot(q.v.x,q.v.z));o.scale.set(on?q.s*.7:0,on?q.s*.7:0,on?q.s*(1+q.v.length()*.3):0);o.updateMatrix();drops.setMatrixAt(i,o.matrix)});o.rotation.order='XYZ';drops.instanceMatrix.needsUpdate=true}
 if(liveC){liveC=false;C.forEach((q,i)=>{if(q.l<=0)return;q.l-=rd;const moving=q.p.y>q.y+q.s*.6||Math.abs(q.v.y)>.6;if(moving){q.v.y-=15*rd;q.p.addScaledVector(q.v,rd);q.r+=rd*9;if(q.p.y<q.y+q.s*.6){q.p.y=q.y+q.s*.6;q.v.y*=-.32;q.v.x*=.55;q.v.z*=.55;if(Math.abs(q.v.y)>.5)GORE.splat(q.p.x,q.y,q.p.z,q.s*2.2,q.s*3,rnd(6.3))}}
   const on=q.l>0,k=on?Math.min(1,q.l*2):0;if(on)liveC=true;o.position.copy(q.p);o.rotation.set(q.r,q.r*.7,0);o.scale.setScalar(q.s*k);o.updateMatrix();chunks.setMatrixAt(i,o.matrix)});chunks.instanceMatrix.needsUpdate=true}
 for(const f of[...fountains]){f.t-=rd;const g=f.e.m.g;if(f.t<=0||!g.parent){fountains.splice(fountains.indexOf(f),1);continue}const k=f.t/f.max;if(Math.random()<k){const h=f.h*Math.max(.15,k*k);a.set(g.position.x,g.position.y+h,g.position.z);const an=f.max*9+f.t*3;spray(a,new V3(Math.sin(an)*.25,0,Math.cos(an)*.25),3,3,floorOf(f.e))}}
 for(const q of mist)if(q.m.visible){q.t+=rd*3;q.m.scale.setScalar(q.s*(.4+q.t*1.6));q.m.material.opacity=.5*(1-q.t);if(q.t>=1)q.m.visible=false}
 // следы: прошёл по луже — оставляет отпечатки
 if(S.mode!=='play'||window.BLOOD3)return;if(pools.some(p=>Math.hypot(pos.x-p.x,pos.z-p.z)<p.r*.8))wet=9;
 const moved=Math.hypot(pos.x-last.x,pos.z-last.z);last.copy(pos);if(wet>0&&pos.y-(S.by||0)<.25&&moved<1&&(step+=moved)>.55){step=0;wet--;foot=-foot;const f=S.face||0;splat(pos.x+Math.cos(f)*.13*foot,pos.y,pos.z-Math.sin(f)*.13*foot,.07,.13,f)}};
const clearPrev=resetCombat;resetCombat=function(){fountains.length=pools.length=0;wet=0;const z=new THREE.Matrix4().makeScale(0,0,0);for(const m of[drops,chunks,splats]){for(let i=0;i<m.count;i++)m.setMatrixAt(i,z);m.instanceMatrix.needsUpdate=true}for(const q of D)q.l=0;for(const q of C)q.l=0;for(const q of mist)q.m.visible=false;clearPrev()};
})();
