// Красота: кадры чёрной молнии, сборка купола, часы и застывшие враги, дым, вспышки и следы ударов.
(()=>{
const softTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return new THREE.CanvasTexture(c)};
// ---- временные частицы: у каждой своя функция жизни ----
const live=[];
function fx(obj,dur,step,parent=scene){parent.add(obj);const q={obj,t:0,dur,step,parent};live.push(q);step(obj,0,0);if(live.length>140)kill(live[0]);return q}
function kill(q){q.parent.remove(q.obj);q.obj.material?.dispose?.();const i=live.indexOf(q);if(i>=0)live.splice(i,1)}
const sprite=(map,color,o={})=>new THREE.Sprite(new THREE.SpriteMaterial({map,color,transparent:true,depthWrite:false,...o}));
function smoke(p,color,size,dur,rise=.8,op=.5,spread=.3){const s=sprite(softTex,color);const v=new V3(rnd(spread,-spread),rise*rnd(1.2,.6),rnd(spread,-spread));s.position.copy(p);fx(s,dur,(o,k,dt)=>{o.position.addScaledVector(v,dt);o.scale.setScalar(size*(.4+k*1.2));o.material.opacity=op*(1-k)})}
function ember(p,color,dur,v,size=.05,grav=0){const m=new THREE.Mesh(cube,new THREE.MeshBasicMaterial({color,transparent:true,fog:false}));m.position.copy(p);fx(m,dur,(o,k,dt)=>{v.y-=grav*dt;o.position.addScaledVector(v,dt);if(o.position.y<.03){o.position.y=.03;v.set(0,0,0)}o.rotation.x+=dt*7;o.rotation.y+=dt*5;o.scale.setScalar(size*(1-k*.7));o.material.opacity=Math.min(1,(1-k)*2)})}

// ================= ОРУЖИЕ =================
const lamp=new THREE.PointLight(0xffb060,0,11,2);scene.add(lamp);
const starTex=tex(128,128,x=>{x.translate(64,64);for(const[n,r,w,c]of[[7,62,9,'#ff9a20'],[5,44,11,'#ffe080'],[4,26,12,'#ffffff']])for(let i=0;i<n;i++){x.rotate(6.2832/n+.21);x.fillStyle=c;x.beginPath();x.moveTo(0,-w/2);x.lineTo(r*rnd(1,.7),0);x.lineTo(0,w/2);x.fill()}});
const arcTex=tex(256,256,x=>{const g=x.createLinearGradient(20,0,236,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.6,'#fff');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.moveTo(12,170);x.quadraticCurveTo(128,0,244,170);x.quadraticCurveTo(128,66,12,170);x.fill()});
function muzzleFx(){// вспышку, дым и искры рисует guns3 из общих пулов; здесь остаётся только отсвет
 if(window.GUNS3){hero.g.updateMatrixWorld(true);const q=hero.muz.getWorldPosition(lamp.position);q.x+=Math.sin(S.face)*.4;q.z+=Math.cos(S.face)*.4;lamp.intensity=S.w==='shotgun'?5:3;return}
 hero.g.updateMatrixWorld(true);const p=hero.muz.getWorldPosition(new V3),f=new V3(Math.sin(S.face),0,Math.cos(S.face)),big=S.w==='shotgun',w=S.w==='rifle';
 const st_=sprite(starTex,0xffffff,{blending:THREE.AdditiveBlending,rotation:rnd(6.3),depthTest:false});st_.position.copy(p).addScaledVector(f,.12);fx(st_,.07,(o,k)=>{o.scale.setScalar((big?2.1:w?.8:1.1)*(.7+k*.7));o.material.opacity=1-k*k});
 lamp.position.copy(p).addScaledVector(f,.4);lamp.intensity=big?5:3;
 for(let i=0;i<(big?7:w?1:3);i++)smoke(p.clone().addScaledVector(f,.15+i*.09),0x9a9a9a,big?.8:.36,rnd(.9,.45),.6,.4,big?.8:.25);
 for(let i=0;i<(big?10:4);i++)ember(p.clone(),0xffd070,rnd(.22,.1),f.clone().multiplyScalar(rnd(16,7)).add(new V3(rnd(3,-3),rnd(3,-2),rnd(3,-3))),.05)}
function slashMark(p,color,size,rot){const s=sprite(arcTex,color,{rotation:rot,depthTest:false});s.position.copy(p);fx(s,.22,(o,k)=>{o.scale.set(size*(.7+k*.8),size*(.9-k*.4),1);o.material.opacity=1-k*k})}
const WP={swingSeen:0,draw:0,spin:0,w:null};
const fireBase=fire;fire=function(t){const c0=S.cool;fireBase(t);if(!(S.cool>c0))return;
 if(!WPN[S.w].melee){muzzleFx();return}
 const n=S.comboN||0,k=S.w==='katana',f=new V3(Math.sin(S.face),0,Math.cos(S.face)),p=new V3(pos.x,pos.y+1.15,pos.z).addScaledVector(f,k?1.5:1);
 slashMark(p,k?0xff3048:0xffffff,k?3.6:2.2,[.15,Math.PI-.3,-1.45][n]);
 // третий удар — добивающий: выпад, волна по земле
 if(n===2){shock(a.set(pos.x+f.x*1.6,.05,pos.z+f.z*1.6),k?0xff3040:0xdddddd,k?4:2.6,.35,true);S.shake=Math.max(S.shake,.25);for(let i=0;i<8;i++)ember(new V3(pos.x+f.x*1.6,.1,pos.z+f.z*1.6),0x20180f,.7,new V3(rnd(3,-3),rnd(4,2),rnd(3,-3)),.09,12)}};
// движения героя поверх основной анимации: выпад, приседание, отдача всем телом, прокрутка при смене оружия
const animBase=heroAnim;heroAnim=function(h,dt,sp,aiming,s=S){animBase(h,dt,sp,aiming,s);
 const w=s.w||'pistol',melee=WPN[w].melee;
 if(melee&&s.swing>0){const p=clamp(1-s.swing/s.swingD,0,1),q=key([[0,[0,0]],[.22,[-.09,.05]],[.52,[.34,.13]],[.72,[.3,.1]],[1,[0,0]]],p),n=(s.comboN||0)%3;
  h.b.position.z=q[0];h.b.position.y-=q[1]*(n===2?1.6:1);h.legs[0].rotation.x-=q[0]*1.5;h.legs[1].rotation.x+=q[0]*1.1;h.legs[0].userData.k.rotation.x+=q[1]*3;
  h.wp.scale.setScalar(1+Math.sin(p*Math.PI)*.12)}
 else{h.b.position.z=0;h.wp.scale.setScalar(1)}
 if(!melee&&s.recoil>0){const r=Math.min(2,s.recoil);h.b.position.z=-r*(w==='shotgun'?.07:.025);h.t.rotation.x-=r*(w==='shotgun'?.09:.03)}
 if(h===hero){if(WP.w!==w){WP.w=w;WP.spin=(w==='pistol'||w==='knife')?.42:0}
  if(WP.spin>0){WP.spin-=dt;h.wp.rotateX(-sm01(1-WP.spin/.42)*6.2832)}
  // пистолет прокручивается в конце перезарядки, дробовик и винтовка дёргаются при досылании
  if(s.reloadT>0&&!melee){const p=1-s.reloadT/WPN[w].re;if(w==='pistol'&&p>.86)h.wp.rotateZ(sm01((p-.86)/.14)*6.2832);else if(p>.8&&p<.92){const j=Math.sin((p-.8)/.12*Math.PI);h.wp.rotateX(-j*.22);h.t.rotation.x+=j*.07}}}
 h.wp.updateMatrix()};

// ---- способности: тени, лечение ----
let cloneSeen=0,healT=0;
function abilityTick(dt){
 for(const k of clones){const p=k.h.g.position;if(!k.born){k.born=1;shock(a.set(p.x,.05,p.z),0x300008,2.2,.6,true);for(let i=0;i<14;i++)smoke(new V3(p.x+rnd(.5,-.5),rnd(1.6),p.z+rnd(.5,-.5)),0x14000a,.9,rnd(1,.5),1.2,.8)}
  if(Math.random()<dt*22)smoke(new V3(p.x+rnd(.35,-.35),rnd(1.5),p.z+rnd(.35,-.35)),k.t<1?0x400010:0x14000a,.5,.6,1,.6);k.h.g.scale.setScalar(Math.min(1,(5-k.t)*4,k.t*2.5+.1))}
 if(S.act?.n==='heal'){healT+=dt;for(let i=0;i<2;i++){const an=healT*14+i*Math.PI,y=(healT*2.6)%2.1;ember(new V3(pos.x+Math.cos(an)*.6,y,pos.z+Math.sin(an)*.6),0x8affb0,.5,new V3(0,.7,0),.07);}}else healT=0;
 if(S.rage>0&&Math.random()<dt*14)smoke(new V3(pos.x+rnd(.3,-.3),rnd(1.4,.2),pos.z+rnd(.3,-.3)),0x6a0810,.4,.7,1.1,.55)}

// ================= ЧЁРНАЯ МОЛНИЯ =================
let sparkT=0;
// трещины и камни в мире
const crackM=new THREE.MeshBasicMaterial({color:0x040001,transparent:true,depthWrite:false}),crackR=new THREE.MeshBasicMaterial({color:0xff1024,transparent:true,depthWrite:false,fog:false});
// все куски трещин — два слепка вместо сотни отдельных кубиков; разом не больше двух трещин
const cracks=[],unit=cube.toNonIndexed().attributes.position,tmpO=new THREE.Object3D,tmpV=new V3;
function groundCracks(c){const g=new THREE.Group();g.position.set(c.x,.04,c.z);const bm=crackM.clone(),rm=crackR.clone(),pts=new Map([[rm,[]],[bm,[]]]);for(let i=0;i<11;i++){let x=0,z=0,an=i/11*6.2832+rnd(.3,-.3);for(let s=0;s<5;s++){an+=rnd(.6,-.6);const len=rnd(1,.45),nx=x+Math.sin(an)*len,nz=z+Math.cos(an)*len,w=.19*(1-s/5.5);for(const[m,ww,y]of[[rm,w*1.9,0],[bm,w,.006]]){tmpO.position.set((x+nx)/2,y,(z+nz)/2);tmpO.scale.set(ww,.004,len+w);tmpO.rotation.y=an;tmpO.updateMatrix();const out=pts.get(m);for(let v=0;v<unit.count;v++){tmpV.fromBufferAttribute(unit,v).applyMatrix4(tmpO.matrix);out.push(tmpV.x,tmpV.y,tmpV.z)}}x=nx;z=nz}}
 for(const[m,list]of pts){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(list,3));g.add(new THREE.Mesh(geo,m))}
 cracks.push(g);if(cracks.length>2)scene.remove(cracks.shift());
 fx(g,3.4,(o,k)=>{o.scale.setScalar(Math.min(1,.25+k*9));bm.opacity=Math.min(1,(1-k)*2.5);rm.opacity=Math.max(0,1-k*2.2)})}
const flashBase=blackFlash;blackFlash=function(p){flashBase(p);const c=p.c.clone();hero.g.updateMatrixWorld(true);sparkT=1.2;
 groundCracks(c);for(let i=0;i<22;i++){const an=rnd(6.3),v=rnd(5,1.5);ember(new V3(c.x+Math.sin(an),.1,c.z+Math.cos(an)),i%3?0x1c1612:0x050204,rnd(1.6,.8),new V3(Math.sin(an)*v,rnd(8,3),Math.cos(an)*v),rnd(.24,.07),15)}
 for(let i=0;i<34;i++)ember(c.clone(),i%2?0xff1830:0x080003,rnd(1.3,.5),new V3(rnd(9,-9),rnd(8,-3),rnd(9,-9)),rnd(.09,.03),4);
 for(let i=0;i<16;i++)smoke(new V3(c.x+rnd(1,-1),rnd(.5),c.z+rnd(1,-1)),0x0a0004,rnd(2,1),rnd(1.8,1),.7,.7,1.6)};
function flashTick(rd){if(sparkT<=0)return;sparkT-=rd;if(Math.random()<rd*40){hero.g.updateMatrixWorld(true);const f=hero.arm[0].h.getWorldPosition(new V3);smoke(f,Math.random()<.5?0x12000a:0x8a0614,.45,.5,.5,.8);ember(f,0xff1830,.4,new V3(rnd(2,-2),rnd(2,-1),rnd(2,-2)),.04)}}

// ================= ТЕРРИТОРИЯ =================
// плитки купола слетаются снизу вверх
const tiles=[];{const R=DR-.25,r=1.75;for(let el=.03,row=0;el<1.55;el+=r*1.5/R,row++){const n=Math.max(1,Math.round(6.2832*R*Math.cos(el)/(r*1.74)));for(let i=0;i<n;i++)tiles.push({el,az:(i+(row%2)*.5)/n*6.2832,j:rnd(1)})}}
const hexG=new THREE.CircleGeometry(1,6),tileA=new THREE.InstancedMesh(hexG,new THREE.MeshBasicMaterial({color:0xff1830,side:THREE.DoubleSide,fog:false}),tiles.length),tileB=new THREE.InstancedMesh(hexG,new THREE.MeshBasicMaterial({color:0x0a0006,side:THREE.DoubleSide,fog:false}),tiles.length);tileA.frustumCulled=tileB.frustumCulled=false;tileA.visible=tileB.visible=false;scene.add(tileA,tileB);
const dummy=new THREE.Object3D();
function setTiles(k,c){for(let i=0;i<tiles.length;i++){const q=tiles[i],u=clamp((k*1.14-q.el/1.5708-q.j*.05)/.13,0,1),far=(1-u)*(1-u)*9;for(const[m,rad,sz]of[[tileA,0,1.78],[tileB,.07,1.6]]){const R=DR-.25+far-rad,cr=Math.cos(q.el)*R;dummy.position.set(c.x+Math.sin(q.az)*cr,Math.sin(q.el)*R,c.z+Math.cos(q.az)*cr);dummy.lookAt(c.x,0,c.z);dummy.rotateZ((1-u)*3);dummy.scale.setScalar(u>0?sz*u:.0001);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)}}tileA.instanceMatrix.needsUpdate=tileB.instanceMatrix.needsUpdate=true}
// убранство внутри: кольца, маятник, застывшие цифры, трещины на часах
const deco=new THREE.Group();domainG.add(deco);
const gold=new THREE.MeshBasicMaterial({color:0xffc070,fog:false}),dark=new THREE.MeshBasicMaterial({color:0x160206,fog:false});
const rings=[[10.6,.09],[11.8,.05],[13.2,.13]].map(([r,w],i)=>{const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.TorusGeometry(r,w,8,90),i===1?gold:dark));for(let n=0;n<12;n++){const an=n/12*6.2832,m=new THREE.Mesh(new THREE.OctahedronGeometry(w*3.5),gold);m.position.set(Math.cos(an)*r,Math.sin(an)*r,0);g.add(m)}skyC.add(g);return g});
const pend=new THREE.Group();{const rod=new THREE.Mesh(cube,dark);rod.scale.set(.22,7,.15);rod.position.y=-3.5;const d=new THREE.Mesh(new THREE.CircleGeometry(1.5,36),gold);d.position.y=-7.6;d.position.z=.1;const d2=new THREE.Mesh(new THREE.RingGeometry(.7,.95,36),dark);d2.position.set(0,-7.6,.2);pend.add(rod,d,d2);pend.position.set(0,0,-.4);skyC.add(pend)}
const crackTex=tex(512,512,x=>{x.translate(256,256);x.lineCap='round';for(let i=0;i<15;i++){let px=0,py=0,an=i/15*6.2832;for(let s=0;s<7;s++){an+=rnd(.7,-.7);const nx=px+Math.cos(an)*rnd(52,22),ny=py+Math.sin(an)*rnd(52,22);x.strokeStyle='#fff';x.lineWidth=8-s;x.beginPath();x.moveTo(px,py);x.lineTo(nx,ny);x.stroke();if(s>1&&Math.random()<.5){x.lineWidth=2;x.beginPath();x.moveTo(nx,ny);x.lineTo(nx+rnd(50,-50),ny+rnd(50,-50));x.stroke()}px=nx;py=ny}}});
const glassCrack=new THREE.Mesh(new THREE.CircleGeometry(9.1,48),new THREE.MeshBasicMaterial({map:crackTex,transparent:true,opacity:0,fog:false,depthWrite:false}));glassCrack.position.z=.75;skyC.add(glassCrack);
const nTex=['XII','III','VI','IX','I','VII','V','X'].map(t=>tex(128,128,x=>{x.font='bold 70px serif';x.textAlign='center';x.textBaseline='middle';x.shadowColor='#ff3020';x.shadowBlur=18;x.fillStyle='#ffe4b8';x.fillText(t,64,66)}));
const nums_=[];for(let i=0;i<26;i++){const s=sprite(nTex[i%8],0xffffff,{fog:false,rotation:rnd(.6,-.6)});const an=rnd(6.3),r=rnd(14,4);s.userData={x:Math.sin(an)*r,z:Math.cos(an)*r,y:rnd(7,1.2)};s.scale.setScalar(rnd(1.2,.6));nums_.push(s);deco.add(s)}
// застывшие враги: кольца времени и маленький циферблат над головой
const miniTex=faceTex,held=new Map(),marks=[];
function chainUp(e){const g=new THREE.Group(),h=e.k.h,r=Math.max(.55,e.k.r*1.4);for(const[y,tl]of[[h*.75,.35],[h*1.25,-.3]]){const m=new THREE.Mesh(new THREE.TorusGeometry(r,.035,6,40),gold);m.position.y=y;m.rotation.set(Math.PI/2+tl,0,0);m.userData.ring=1;g.add(m)}const cl=sprite(miniTex,0xffffff,{fog:false});cl.position.y=h*1.75+.45;cl.scale.setScalar(.55);g.add(cl);scene.add(g);held.set(e,{g,t:0})}
function markHit(p){const g=new THREE.Group(),an=rnd(3.14);for(const[col,w,l]of[[0xff1830,.16,1.7],[0xffffff,.05,1.9]]){const s=sprite(softTex,col,{fog:false,rotation:an,depthTest:false});s.scale.set(l,w,1);g.add(s)}g.position.copy(p).add(new V3(rnd(.3,-.3),rnd(.4,-.4),rnd(.3,-.3)));scene.add(g);marks.push(g);if(marks.length>30)scene.remove(marks.shift())}
function detonate(){for(const g of marks){const p=g.position.clone();slashMark(p,0xff2038,2.6,rnd(6.3));for(let i=0;i<4;i++)ember(p,0xff2038,.6,new V3(rnd(5,-5),rnd(5,-2),rnd(5,-5)),.06,6);scene.remove(g)}marks.length=0}
function breakClock(){skyC.updateWorldMatrix(true,false);const c=skyC.getWorldPosition(new V3);for(let i=0;i<14;i++){const an=i/14*6.2832,m=new THREE.Mesh(new THREE.CircleGeometry(9,6,an,6.2832/14),new THREE.MeshBasicMaterial({map:faceTex,side:THREE.DoubleSide,transparent:true,fog:false}));m.position.copy(c);m.rotation.y=DOM.yaw+Math.PI;const side=new V3(Math.cos(an),Math.sin(an),0).applyEuler(m.rotation),v=side.multiplyScalar(rnd(3.5,1.5)).add(new V3(rnd(1,-1),rnd(2),rnd(1,-1))),spin=rnd(2,-2);fx(m,2.4,(o,k,dt)=>{v.y-=5*dt;o.position.addScaledVector(v,dt);o.rotation.x+=spin*dt;o.rotation.z+=spin*.6*dt;o.material.opacity=Math.min(1,(1-k)*2)})}}
let crackT=0,groundDone=false;
function territoryTick(rd,dt){
 if(S.castT>0){const t=DCAST-S.castT,k=clamp((t-.95)/1.4,0,1);
  // пока складывают пальцы — энергия стягивается к рукам
  if(t<.95&&Math.random()<rd*60){const an=rnd(6.3),r=rnd(2.2,1),h=new V3(pos.x+Math.sin(an)*r,rnd(2.4),pos.z+Math.cos(an)*r);ember(h,Math.random()<.6?0xff2038:0xffc070,.45,new V3(pos.x,1.5,pos.z).sub(h).multiplyScalar(2.1),.05)}
  if(k>0&&!groundDone){groundDone=true;for(let i=0;i<3;i++)groundCracks({x:pos.x+rnd(4,-4),z:pos.z+rnd(4,-4)});groundCracks(pos)}
  tileA.visible=tileB.visible=k>0&&(S.kind||'stop')==='stop';if(tileA.visible){setTiles(Math.pow(k,1.25),DOM.c);if(Math.random()<rd*50){const an=rnd(6.3),r=rnd(14,3);ember(new V3(pos.x+Math.sin(an)*r,.05,pos.z+Math.cos(an)*r),0x1a0408,rnd(1.6,.8),new V3(0,rnd(5,2),0),rnd(.22,.08))}}}
 else{groundDone=false;tileA.visible=tileB.visible=false}
 const on=domainG.visible;
 if(on){const t=DOM.t,left=Math.max(0,S.domain),frozen=Math.min(t,1.15);
  rings.forEach((g,i)=>g.rotation.z=(i%2?-1:1)*(frozen*(2.4-i*.5)+Math.max(0,t-1.15)*.05));
  pend.rotation.z=Math.sin(frozen*4.6)*.55;
  for(const s of nums_){const u=s.userData;s.position.set(u.x,u.y+Math.max(0,1.15-t)*7+Math.sin(t*.8+u.x)*.05,u.z)}
  crackT=clamp((1.4-left)/1.4,0,1);glassCrack.material.opacity=crackT>0?.95:0;glassCrack.scale.setScalar(.15+crackT*.85);if(crackT>0){skyC.position.x+=rnd(.05,-.05)*crackT;skyC.position.y=9.5+rnd(.1,-.1)*crackT}
  for(const e of foes)if(!held.has(e)&&!e.k.fixed&&e.m.g.position.distanceTo(DOM.c)<DR)chainUp(e)}
 for(const[e,h]of held){if(!on||!foes.includes(e)){scene.remove(h.g);held.delete(e);if(on){const p=center(e,new V3);for(let i=0;i<12;i++)ember(p,0xffc070,.7,new V3(rnd(4,-4),rnd(4,-1),rnd(4,-4)),.07,5);shock(p,0xffc070,2.4,.3)}continue}
  h.t+=dt;h.g.position.copy(e.m.g.position);const k=Math.min(1,h.t/.35);h.g.scale.setScalar(2-k);h.g.children.forEach((m,i)=>{if(m.userData.ring)m.rotation.z=Math.min(h.t,.6)*(i?-6:6)})}}
const openBase=openDomain;openDomain=function(){openBase();glassCrack.material.opacity=0;for(let i=0;i<50;i++){const an=rnd(6.3),r=rnd(10,1);ember(new V3(pos.x+Math.sin(an)*r,rnd(6),pos.z+Math.cos(an)*r),i%2?0xffc070:0xff2038,rnd(1.4,.5),new V3(rnd(1,-1),rnd(1.5),rnd(1,-1)),.07)}};
const endBase=endDomain;endDomain=function(quiet){const was=domainG.visible;if(was&&!quiet){breakClock();detonate();S.slow=Math.max(S.slow||0,.6);S.shake=Math.max(S.shake,.5);buzz([50,40,120]);SFX.gong()}endBase(quiet)};

// ================= общее =================
const dmgBase2=damage;damage=function(e,d,o={}){if(e.hp<=0)return;const c=center(e,new V3);dmgBase2(e,d,o);
 if(S.domain>0&&!e.k.fixed)markHit(c);
 if(o.melee)slashMark(c,o.melee==='katana'?0xff2840:0xffffff,o.melee==='katana'?2.4:1.6,rnd(6.3));
 else if(o.dir&&!e.k.fixed)for(let i=0;i<(o.crit?9:4);i++)ember(c.clone(),i%3?0x8a0a10:0xc01420,rnd(.6,.3),o.dir.clone().multiplyScalar(rnd(7,2)).add(new V3(rnd(2,-2),rnd(3,0),rnd(2,-2))),rnd(.08,.04),13)};
const tickBase=fxTick;fxTick=function(dt){const rd=Math.min(.05,S.stop>0?dt*20:dt);tickBase(dt);
 for(const q of[...live]){q.t+=dt;const k=q.t/q.dur;if(k>=1){kill(q);continue}q.step(q.obj,k,dt)}
 lamp.intensity*=Math.pow(1e-9,dt);abilityTick(dt);territoryTick(rd,dt);flashTick(rd)};
const clearBase=resetCombat;resetCombat=function(){clearBase();while(live.length)kill(live[0]);for(const[,h]of held)scene.remove(h.g);held.clear();for(const g of marks)scene.remove(g);marks.length=0;tileA.visible=tileB.visible=false;sparkT=0;lamp.intensity=0};
})();
