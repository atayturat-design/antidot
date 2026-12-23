// Раскрытие территории: чёрная волна по земле, двенадцать часовых столбов, молнии по краю купола, застывшие дождь и камни.
(()=>{
const B=makeBolts(),root=new THREE.Group();root.visible=false;scene.add(root);
const basic=(color,o={})=>new THREE.MeshBasicMaterial({color,fog:false,...o});
// чёрная лужа с красной кромкой
const pool=new THREE.Mesh(new THREE.CircleGeometry(1,64).rotateX(-Math.PI/2),basic(0x050004,{transparent:true,opacity:.8,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-.5}));pool.renderOrder=-2;pool.position.y=.008;
const rim=new THREE.Mesh(new THREE.RingGeometry(.93,1,80).rotateX(-Math.PI/2),basic(0xff1830,{transparent:true,depthWrite:false,side:THREE.DoubleSide}));rim.position.y=.03;root.add(pool,rim);
// столбы-часы
const ROM=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'],stoneM=basic(0x0d0206),goldM=basic(0xffc070),pillars=ROM.map((n,i)=>{const g=new THREE.Group(),a_=i/12*6.2832;
 const body=new THREE.Mesh(new THREE.CylinderGeometry(.34,.62,4.4,4),stoneM);body.position.y=2.2;const tip=new THREE.Mesh(new THREE.ConeGeometry(.46,1,4),stoneM);tip.position.y=4.9;
 const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.font='900 70px serif';x.textAlign='center';x.textBaseline='middle';x.shadowColor='#ff2038';x.shadowBlur=18;x.fillStyle='#ffe0b0';x.fillText(n,64,68);
 const num_=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,fog:false}));num_.position.y=6.1;num_.scale.setScalar(1.7);
 const band=new THREE.Mesh(new THREE.TorusGeometry(.5,.05,6,4),goldM);band.rotation.x=Math.PI/2;band.position.y=2.6;g.add(body,tip,num_,band);g.userData={a:a_,num:num_,up:false};root.add(g);return g});
// камни и капли, застывшие в воздухе
const rockG=new THREE.DodecahedronGeometry(1,0),rocks=Array.from({length:60},()=>{const m=new THREE.Mesh(rockG,stoneM);root.add(m);return{m,v:0}});
const dropM=basic(0xcfe0ff,{transparent:true,opacity:.75}),dropG=new THREE.BoxGeometry(.018,.5,.018),drops=new THREE.InstancedMesh(dropG,dropM,220),o=new THREE.Object3D();drops.frustumCulled=false;root.add(drops);
function scatter(){for(const r of rocks){const an=rnd(6.3),d=rnd(13,2.5);r.h=rnd(5.5,.5);r.m.position.set(Math.sin(an)*d,0,Math.cos(an)*d);r.m.scale.setScalar(rnd(.24,.05));r.m.rotation.set(rnd(3),rnd(3),rnd(3));r.v=0}
 for(let i=0;i<220;i++){const an=rnd(6.3),d=rnd(12,1.5);o.position.set(Math.sin(an)*d,rnd(8,.4),Math.cos(an)*d);o.rotation.set(0,0,.12);o.updateMatrix();drops.setMatrixAt(i,o.matrix)}drops.instanceMatrix.needsUpdate=true}
let on=false,out=0,step=-1,T=0;
const V=(x,y,z)=>new V3(root.position.x+x,y,root.position.z+z);
function start(){on=true;out=0;T=0;step=-1;root.visible=true;root.position.set(DOM.c.x,0,DOM.c.z);scatter();for(const g of pillars){g.userData.up=false;g.position.set(Math.sin(g.userData.a+DOM.yaw)*10.5,-7,Math.cos(g.userData.a+DOM.yaw)*10.5);g.rotation.set(0,g.userData.a+DOM.yaw+.78,0)}drops.visible=false}
function off(){on=false;out=0;root.visible=false;B.hide()}
function bolts(t){const s=Math.floor(T/.07);if(s===step)return;step=s;B.clear();const y0=.07;
 if(S.castT>0){const k=clamp((t-.95)/1.4,0,1);
  if(t<.95){const h=V(0,1.35,0);for(let i=0;i<7;i++){const an=rnd(6.3),r=rnd(3.5,1.5);B.bolt(V(Math.sin(an)*r,y0,Math.cos(an)*r),h.clone().add(new V3(rnd(.2,-.2),rnd(.2,-.2),rnd(.2,-.2))),.03+t*.04,.22,4)}}
  else{const R=Math.max(1,k*DR*.6);for(let i=0;i<9;i++){const an=rnd(6.3),r=R*rnd(1,.55);B.bolt(V(0,y0,0),V(Math.sin(an)*r,y0,Math.cos(an)*r),.2*(1-k*.4),.18,5)}
   // молнии по краю опускающегося купола
   const th=Math.PI/2*(1-Math.pow(k,1.25)),ey=Math.cos(th)*DR,er=Math.sin(th)*DR;if(k<1)for(let i=0;i<16;i++){const a0=i/16*6.2832+T*1.5,a1=a0+.45;B.bolt(V(Math.sin(a0)*er,ey,Math.cos(a0)*er),V(Math.sin(a1)*er,ey+rnd(2,-2),Math.cos(a1)*er),.34,.25,3,y0,false)}
   for(const g of pillars)if(g.userData.up&&Math.random()<.35)B.bolt(V(g.position.x,4.8,g.position.z),V(0,1.5,0),.07,.14,5)}}
 else if(out>0){for(const g of pillars)if(out<.4)B.bolt(V(g.position.x,y0,g.position.z),V(g.position.x*.5,rnd(6,1),g.position.z*.5),.12*(1-out*2),.25,4)}
 else for(let i=0;i<12;i+=1)if(Math.random()<(T<.5?1:.12)){const g=pillars[i],n=pillars[(i+1)%12];B.bolt(V(g.position.x,4.9,g.position.z),V(n.position.x,4.9,n.position.z),.09,.16,4)}
 B.show()}
function tick(dt){
 if(S.castT>0){if(!on&&(S.kind||'stop')==='stop')start()}else if(on&&!domainG.visible&&!out){out=.001;for(const r of rocks)r.v=rnd(1,-2)}
 if(!on)return;T+=dt;const casting=S.castT>0,t=casting?DCAST-S.castT:DOM.t,k=casting?clamp((t-.95)/1.4,0,1):1;
 const spread=casting?sm01(clamp((t-.55)/1.5,0,1)):1,fade=out?clamp(1-out/.9,0,1):1,R=Math.max(.01,spread*13.5);
 pool.scale.setScalar(R*(out?fade:1));rim.scale.setScalar(R*(out?1+out*1.6:1));rim.material.opacity=out?fade:casting?1:.55+.25*Math.sin(T*5);
 pillars.forEach((g,i)=>{const u=g.userData,at=1.05+i*.095;
  if(casting&&t>at){const q=clamp((t-at)/.2,0,1);g.position.y=-6.6*Math.pow(1-q,3);if(!u.up){u.up=true;const p=V(g.position.x,.05,g.position.z);shock(p,0xff1830,2.6,.45,true);burst(p,14,0x140a0c,6,.16);S.shake=Math.max(S.shake,.3);(i%2?SFX.tick:SFX.tock)();buzz(18)}}
  else if(!casting)g.position.y=out?-7*Math.pow(clamp(out/.9,0,1),2):0;
  u.num.material.opacity=u.up?fade:0});
 for(const r of rocks){const p=r.m.position;if(out){r.v-=18*dt;p.y=Math.max(.05,p.y+r.v*dt)}else if(casting){p.y=r.h*sm01(clamp((t-.9)/1.2,0,1))}else{p.y=r.h+Math.sin(T*.7+r.h*9)*.03}r.m.visible=p.y>.06}
 // дождь застывает в миг раскрытия
 drops.visible=!casting&&!out;dropM.opacity=.75*clamp(t*3,0,1);
 bolts(t);
 if(out){out+=dt;if(out>.9)off()}}
const openPrev=openDomain;openDomain=function(){openPrev();const f=$('flash');f.style.transition='none';f.style.opacity=.35;f.offsetWidth;f.style.transition='opacity .5s';f.style.opacity=0;
 const p=new V3(pos.x,1.2,pos.z);for(let i=0;i<3;i++)setTimeout(()=>{if(S.domain>0){shock(p,i===1?0x000000:0xffc070,10+i*5,.6);shock(a.set(pos.x,.06,pos.z),0xffc070,12+i*6,.8,true)}},i*130)};
const fxPrev=fxTick;fxTick=function(dt){fxPrev(dt);tick(Math.min(.05,S.stop>0?dt*20:dt))};
const clearPrev=resetCombat;resetCombat=function(){clearPrev();off()};
})();
