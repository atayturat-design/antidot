// Эффекты поверх игры: купол территории с часами, новая чёрная молния, отрыв конечностей, звук и вибрация, живая камера.
AB.domain.cd=60;AB.domain.d='«Остановленный рассвет»: вас накрывает купол, время замирает на 5 секунд, каждый выстрел попадает сам';
const DCAST=2.6,DLEN=15,DR=24;

// ================= ЗВУК =================
function tone(type,f0,f1,dur,vol,delay=0,echo=false){if(!ac||!opt.snd)return;const n=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,n);o.frequency.exponentialRampToValueAtTime(Math.max(1,f1),n+dur);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(vol,n+.004);g.gain.exponentialRampToValueAtTime(.0001,n+dur);o.connect(g);g.connect(bus);if(echo)g.connect(wet);o.start(n);o.stop(n+dur+.05)}
function nz(kind,f0,f1,dur,vol,delay=0,echo=false,q=1,attack=.003){if(!ac||!opt.snd)return;const n=ac.currentTime+delay,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;s.loop=true;f.type=kind;f.Q.value=q;f.frequency.setValueAtTime(f0,n);f.frequency.exponentialRampToValueAtTime(Math.max(20,f1),n+dur);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(vol,n+attack);g.gain.exponentialRampToValueAtTime(.0001,n+dur);s.connect(f);f.connect(g);g.connect(bus);if(echo)g.connect(wet);s.start(n,Math.random());s.stop(n+dur+.05)}
Object.assign(SFX,{
 shot(){nz('highpass',2500,1500,.04,.5);nz('lowpass',5000,300,.22,.42,0,true);tone('sine',180,42,.16,.55);tone('square',240,60,.07,.12);tone('triangle',2100,1500,.03,.07,.07);tone('triangle',1400,900,.03,.06,.11);buzz(35)},
 gun2(){nz('highpass',1800,900,.06,.6);nz('lowpass',3200,80,.6,.75,0,true);tone('sine',110,26,.45,.8);tone('square',90,30,.25,.22);nz('bandpass',1400,700,.07,.22,.36,false,4);nz('bandpass',2200,900,.08,.25,.5,false,4);buzz(80)},
 slash(){const k=S.w==='katana';nz('bandpass',k?900:1500,k?6500:8000,k?.2:.13,.5,0,false,3,k?.09:.05);tone('triangle',k?3300:4200,k?2400:3000,k?.35:.16,.06,.05,true);buzz(15)},
 flesh(){nz('lowpass',1400,120,.16,.55);nz('bandpass',600,250,.2,.3,.03,false,6);tone('sine',150,45,.13,.4);buzz([25,20,45])},
 rip(){nz('bandpass',900,180,.35,.6,0,false,5);tone('sawtooth',130,40,.2,.14);for(let i=0;i<4;i++)nz('highpass',1800,900,.025,.3,i*.03)},
 tick(){tone('square',2400,2200,.025,.08,0,true)},tock(){tone('square',1600,1500,.03,.08,0,true)},
 gong(){for(const[f,v]of[[98,.4],[147,.22],[233,.14],[392,.08]])tone('sine',f,f*.985,3,v,0,true);nz('lowpass',600,60,1.5,.5,0,true)}});
const hurtBase=hurt;hurt=function(d){const h=S.hp;hurtBase(d);if(S.hp<h)buzz([90,40,90])};

// ================= КУПОЛ И ЧАСЫ =================
const canvasTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return new THREE.CanvasTexture(c)};
const ROMAN=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
const faceTex=canvasTex(1024,1024,x=>{const C=512;const g=x.createRadialGradient(C,C,40,C,C,500);g.addColorStop(0,'#ffcf9a');g.addColorStop(.55,'#c22818');g.addColorStop(1,'#2a0408');x.fillStyle=g;x.beginPath();x.arc(C,C,500,0,7);x.fill();x.strokeStyle='#ffe2b0';for(const[r,w]of[[490,14],[455,4],[330,3],[150,3]]){x.lineWidth=w;x.beginPath();x.arc(C,C,r,0,7);x.stroke()}for(let i=0;i<60;i++){const a_=i/60*6.2832,r=i%5?438:420;x.lineWidth=i%5?3:11;x.beginPath();x.moveTo(C+Math.sin(a_)*r,C-Math.cos(a_)*r);x.lineTo(C+Math.sin(a_)*455,C-Math.cos(a_)*455);x.stroke()}x.fillStyle='#fff0d0';x.font='bold 66px serif';x.textAlign='center';x.textBaseline='middle';ROMAN.forEach((t,i)=>{const a_=i/12*6.2832;x.save();x.translate(C+Math.sin(a_)*380,C-Math.cos(a_)*380);x.rotate(a_);x.fillText(t,0,0);x.restore()});x.lineWidth=2;for(let i=0;i<24;i++){const a_=i/24*6.2832;x.beginPath();x.moveTo(C+Math.sin(a_)*150,C-Math.cos(a_)*150);x.lineTo(C+Math.sin(a_+.18)*330,C-Math.cos(a_+.18)*330);x.stroke()}});
const wallTex=canvasTex(1024,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#05000a');g.addColorStop(.5,'#2a0410');g.addColorStop(1,'#7a1010');x.fillStyle=g;x.fillRect(0,0,w,h);for(let i=0;i<260;i++){x.fillStyle=`rgba(255,${180+rnd(75)|0},160,${rnd(.9,.2)})`;x.fillRect(rnd(w),rnd(h*.6),rnd(3,1),rnd(3,1))}
 for(let i=0;i<11;i++){const cx=(i+.5)*w/11,cy=h*(.52+(i%3)*.09),r=rnd(38,22);x.strokeStyle='rgba(255,190,130,.55)';x.lineWidth=3;x.beginPath();x.arc(cx,cy,r,0,7);x.stroke();for(let k=0;k<12;k++){const a_=k/12*6.2832;x.beginPath();x.moveTo(cx+Math.sin(a_)*r*.8,cy-Math.cos(a_)*r*.8);x.lineTo(cx+Math.sin(a_)*r,cy-Math.cos(a_)*r);x.stroke()}for(const l of[.5,.75]){const a_=rnd(6.3);x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.sin(a_)*r*l,cy-Math.cos(a_)*r*l);x.stroke()}}});
wallTex.wrapS=THREE.RepeatWrapping;wallTex.repeat.set(2,1);
const flat=o=>new THREE.MeshBasicMaterial(Object.assign({fog:false,transparent:true,depthWrite:false},o));
domainG.clear();
const bubble=new THREE.Group();bubble.visible=false;scene.add(bubble);
const shellIn=new THREE.Mesh(new THREE.SphereGeometry(1,48,24),new THREE.MeshBasicMaterial({map:wallTex,side:THREE.BackSide,fog:false}));
const shellOut=new THREE.Mesh(new THREE.SphereGeometry(1.004,48,24),new THREE.MeshBasicMaterial({color:0x030003,fog:false}));
const edge=new THREE.Mesh(new THREE.TorusGeometry(1,.022,8,80).rotateX(Math.PI/2),boltRed);edge.position.y=.01;
const cracks=new THREE.Mesh(new THREE.IcosahedronGeometry(1.01,2),new THREE.MeshBasicMaterial({color:0xff1830,wireframe:true,transparent:true,opacity:.6,fog:false}));
bubble.add(shellIn,shellOut,edge,cracks);
const full=shellIn.geometry,wallMat=shellIn.material,blackMat=new THREE.MeshBasicMaterial({color:0x030004,side:THREE.DoubleSide,fog:false});
function closeDome(k){if(shellIn.geometry!==full)shellIn.geometry.dispose();const th=Math.PI/2*(1-k);if(k>=1){shellIn.geometry=full;shellIn.material=wallMat;edge.position.y=.01;edge.scale.setScalar(1);return}
 shellIn.geometry=new THREE.SphereGeometry(1,48,18,0,6.2832,th,Math.PI-th);shellIn.material=blackMat;edge.position.y=Math.cos(th);edge.scale.setScalar(Math.max(.03,Math.sin(th)))}
// пол-циферблат и большие часы
const floorC=new THREE.Mesh(new THREE.CircleGeometry(1,72).rotateX(-Math.PI/2),flat({map:faceTex,opacity:.9,polygonOffset:true,polygonOffsetFactor:-1}));floorC.scale.setScalar(14);floorC.position.y=.012;floorC.renderOrder=-1;
function hand(len,w,color){const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color,fog:false});const s=new THREE.Mesh(cube,m);s.scale.set(w,len,.12);s.position.y=len*.42;const t=new THREE.Mesh(new THREE.ConeGeometry(w*1.4,w*3,4),m);t.position.y=len*.95;g.add(s,t);return g}
const skyC=new THREE.Group();{const f=new THREE.Mesh(new THREE.CircleGeometry(9,72),flat({map:faceTex}));const rim=new THREE.Mesh(new THREE.TorusGeometry(9.2,.35,10,72),new THREE.MeshBasicMaterial({color:0x120204,fog:false}));const h=glow(34,{color:0xff4020,opacity:.6});h.position.z=-.6;skyC.add(h,f,rim)}
const hH=hand(5,.55,0x140204),hM=hand(8,.3,0x140204),hS=hand(8.6,.09,0xfff0d0);hH.position.z=.25;hM.position.z=.4;hS.position.z=.55;skyC.add(hH,hM,hS);
const fH=hand(6,.4,0xffd8a0),fM=hand(11,.2,0xffd8a0);for(const h of[fH,fM]){const w=new THREE.Group();w.rotation.x=-Math.PI/2;w.position.y=.05;w.add(h);domainG.add(w)}
// шестерни и осколки циферблатов
const gearM=new THREE.MeshBasicMaterial({color:0x1a0306,fog:false}),gears=[];
function gear(r){const g=new THREE.Group();g.add(new THREE.Mesh(new THREE.TorusGeometry(r,r*.14,8,36),gearM));for(let i=0;i<12;i++){const a_=i/12*6.2832;const t=new THREE.Mesh(cube,gearM);t.scale.set(r*.2,r*.32,r*.2);t.position.set(Math.cos(a_)*r*1.2,Math.sin(a_)*r*1.2,0);t.rotation.z=a_-Math.PI/2;g.add(t)}for(let i=0;i<3;i++){const s=new THREE.Mesh(cube,gearM);s.scale.set(r*2,r*.09,r*.09);s.rotation.z=i*1.047;g.add(s)}return g}
[[-13,12,3,3.2],[12.5,15,1,2.4],[-10,3.5,-9,1.6],[14,5,-6,2],[-16,7,-4,2.6]].forEach(([x,y,z,r],i)=>{const g=gear(r);g.position.set(x,y,z);g.rotation.y=-x*.05;g.userData.v=(i%2?1:-1)*.5/r;gears.push(g);domainG.add(g)});
const dmotes=[];for(let i=0;i<40;i++){const m=new THREE.Mesh(cube,boltRed);m.position.set(rnd(12,-12),rnd(9,.5),rnd(12,-12));m.scale.set(.04,rnd(.5,.15),.04);m.rotation.set(rnd(3),rnd(3),rnd(3));dmotes.push(m);domainG.add(m)}
domainG.add(floorC,skyC);
// осколки купола при разрушении
const chips=[],chipG=new THREE.BufferGeometry();chipG.setAttribute('position',new THREE.Float32BufferAttribute([0,1,0,-.8,-.5,0,.9,-.4,0],3));const chipM=new THREE.MeshBasicMaterial({color:0x2a0410,side:THREE.DoubleSide,fog:false}),chipR=new THREE.MeshBasicMaterial({color:0xff2038,side:THREE.DoubleSide,fog:false});
function breakDome(c){for(let i=0;i<90;i++){const m=new THREE.Mesh(chipG,i%4?chipM:chipR),a_=rnd(6.3),el=rnd(1.3,0),r=rnd(11,7);m.position.set(c.x+Math.sin(a_)*Math.cos(el)*r,Math.sin(el)*r,c.z+Math.cos(a_)*Math.cos(el)*r);m.scale.setScalar(rnd(1.2,.35));scene.add(m);chips.push({m,v:new V3(rnd(3,-3),rnd(3,-1),rnd(3,-3)),r:rnd(7,-7),t:rnd(1.5,.8)})}}

const DOM={t:0,c:new V3,yaw:0,tick:0};
castDomain=function(){const clash=S.bossDom>0;S.bossDom=0;$('msg').style.opacity=0;S.act={n:'cast',t:0,d:DCAST};S.castT=DCAST;S.cast0=S.yaw;DOM.t=0;DOM.c.set(pos.x,0,pos.z);DOM.yaw=S.yaw;bubble.position.copy(DOM.c);bubble.visible=false;S.gong=false;SFX.cast();buzz([40,60,40,60,120]);$('cast').hidden=false;$('castn').textContent='Остановленный рассвет';if(clash){$('cast').dataset.clash=1;$('casts').textContent='Битва территорий';for(const e of foes)if(e.k.big)e.stun=4}else{delete $('cast').dataset.clash;$('casts').textContent='Расширение территории'}};
openDomain=function(){$('cast').hidden=true;S.domain=DLEN;DOM.t=0;DOM.tick=0;applyTheme('domain');rain.visible=false;closeDome(1);bubble.visible=true;bubble.scale.setScalar(DR);cracks.visible=false;shellOut.visible=false;domainG.visible=true;domainG.position.copy(DOM.c);domainG.rotation.set(0,0,0);const f=Math.sin(DOM.yaw),g=Math.cos(DOM.yaw);skyC.position.set(f*17,9.5,g*17);skyC.rotation.y=DOM.yaw+Math.PI;
 shock(a.set(pos.x,.1,pos.z),0xff2030,22,.8,true);S.shake=.5;const fl=$('flash');fl.style.transition='none';fl.style.opacity=.9;fl.offsetWidth;fl.style.transition='opacity .6s';fl.style.opacity=0};
endDomain=function(quiet){$('dbar').hidden=true;bubble.visible=false;if(!domainG.visible)return;S.domain=0;domainG.visible=false;applyTheme(levelTheme());if(!quiet){breakDome(pos);shatter()}};
function domainTick(dt){
 for(const q of[...chips]){q.t-=dt;q.v.y-=14*dt;q.m.position.addScaledVector(q.v,dt);q.m.rotation.x+=q.r*dt;q.m.rotation.y+=q.r*.7*dt;if(q.t<0||q.m.position.y<0){scene.remove(q.m);chips.splice(chips.indexOf(q),1)}}
 if(S.castT>0){DOM.t=DCAST-S.castT;const k=clamp((DOM.t-.95)/1.4,0,1);bubble.visible=k>0&&(S.kind||'stop')==='stop';if(k>0&&(S.kind||'stop')==='stop'){if(!S.gong){S.gong=true;SFX.gong();buzz([100,50,200]);shock(a.set(pos.x,.05,pos.z),0x000000,DR,1.2,true);shock(a.set(pos.x,.05,pos.z),0xff1830,DR*.8,1,true)}bubble.scale.setScalar(DR);shellOut.visible=false;cracks.visible=false;closeDome(Math.pow(k,1.25));S.shake=Math.max(S.shake,.1)}return}
 if(!domainG.visible){if(bubble.visible&&!(S.domain>0))bubble.visible=false;return}
 DOM.t+=dt;const t=DOM.t,left=Math.max(0,S.domain);
 // стрелки бешено крутятся и замирают; дальше только редкие рывки
 const spin=t<1.1?(1-Math.pow(1-t/1.1,3))*31.416:31.416,jerk=Math.floor(Math.max(0,t-1.1)*1.6);hM.rotation.z=-spin;hH.rotation.z=-spin/12-1;hS.rotation.z=-spin*1.7-jerk*.105;fM.rotation.z=t*.5;fH.rotation.z=-t*.2;
 if(jerk>DOM.tick){DOM.tick=jerk;(jerk%2?SFX.tick:SFX.tock)()}
 const born=clamp(t/.7,0,1),pop=1+Math.sin(born*Math.PI)*.18;skyC.scale.setScalar(born*pop);floorC.scale.setScalar(14*born*pop);floorC.rotation.y=-t*.04;
 for(const g of gears)g.rotation.z+=g.userData.v*dt*(t<1.1?5:.35);
 for(const m of dmotes){m.position.y+=dt*(t<1.1?2.5:.12);if(m.position.y>10)m.position.y=.3;m.rotation.y+=dt*.4}
 wallTex.offset.x=t*.008;$('dbar').hidden=S.mode!=='play';$('dbar').firstChild.style.transform=`scaleX(${left/DLEN})`;
 if(left<1.1){cracks.visible=true;cracks.material.opacity=(1.1-left)*(.5+.5*Math.abs(Math.sin(t*24)));cracks.scale.setScalar(.985)}}
function castCamera(){const t=DCAST-S.castT,f=Math.sin(S.cast0),g=Math.cos(S.cast0),set=(ang,r,y,ly,fov)=>{camera.position.set(pos.x+Math.sin(S.cast0+ang)*r,pos.y+y,pos.z+Math.cos(S.cast0+ang)*r);camera.lookAt(pos.x,pos.y+ly,pos.z);if(Math.abs(camera.fov-fov)>.1){camera.fov=fov;camera.updateProjectionMatrix()}};
 if(t<.95){const k=sm01(t/.95);set(.55-k*.55,1.9-k*.75,1.35+k*.18,1.42,50-k*12)}
 else{const k=sm01((t-.95)/1.4),q=sm01((t-2.3)/.3);set(.25+k*.5-q*.75,6.2+k*1.3,2.2+k*.5,3.4+Math.sin(k*Math.PI)*3.2-q*1,70+Math.sin(k*Math.PI)*10)}
 if(S.shake>0){camera.position.x+=rnd(S.shake,-S.shake)*.15;camera.position.y+=rnd(S.shake,-S.shake)*.15}}

// ================= ЧЁРНАЯ МОЛНИЯ =================
const bfBase=blackFlash;blackFlash=function(p){bfBase(p);const c=p.c.clone();S.stop=.14;S.slow=.7;
 const d=new V3(Math.sin(S.face),0,Math.cos(S.face));for(const e of[...foes,...dying]){const q=e.m.g.position.distanceTo(c);if(q<4.5&&!e.k.big&&!e.k.fixed){const v=e===p.e?17:8;const away=e===p.e?d:e.m.g.position.clone().sub(c).setY(0).normalize();e.kb={x:away.x*v,z:away.z*v}}}
 const x=$('bfx');x.querySelector('small').textContent=S.chainBF>1?'×'+S.chainBF:'';x.classList.remove('go');x.offsetWidth;x.classList.add('go');$('msg').style.opacity=0};
// ================= ОТРЫВ КОНЕЧНОСТЕЙ =================
const limbsOff=[];
function stump(par,x,y,z,len){mk(par,ball,M.gore,x,y,z,.075);mk(par,limb,M.bone,x,y-len,z,.024,.11,.024)}
function rip(e,name,dir){if(S.fin&&S.w==='knife')return false;const j=e.m.j,bone=j&&j[name];if(!bone||(e.cut||(e.cut={}))[name])return false;
 const k=name.slice(-1);if((name[0]==='e'&&e.cut['s'+k])||(name[0]==='s'&&e.cut['e'+k])){if(name[0]==='e')return false}
 const flashed=e.flash>0;setFlash(e,false);e.m.g.updateMatrixWorld(true);
 const piece=bone.clone(true);bone.getWorldPosition(piece.position);bone.getWorldQuaternion(piece.quaternion);bone.getWorldScale(piece.scale);scene.add(piece);
 const gone=[];bone.traverse(o=>{if(o.isMesh)gone.push(o)});for(const o of gone)o.parent.remove(o);
 if(flashed)setFlash(e,true);e.cut[name]=true;
 if(name==='head')stump(j.neck,0,.11,0,-.03);else stump(bone,0,0,0,.08);
 const p=piece.position.clone(),away=dir||new V3(rnd(1,-1),0,rnd(1,-1)).normalize();limbsOff.push({m:piece,v:new V3(away.x*rnd(5,2)+rnd(1.5,-1.5),rnd(6,3),away.z*rnd(5,2)+rnd(1.5,-1.5)),r:new V3(rnd(12,-12),rnd(8,-8),rnd(12,-12)),t:7,drip:0});
 if(limbsOff.length>24){scene.remove(limbsOff.shift().m)}
 burst(p,18,0x8a0a10,5,.1);for(let i=0;i<5;i++)decal(p.x+rnd(1.2,-1.2),p.z+rnd(1.2,-1.2),rnd(.25,.08));SFX.rip();return true}
function dismember(e,o,dead){if(!e.m.j||e.k.fixed)return;const dir=o.dir?o.dir.clone().setY(0).normalize():null,any=l=>l[Math.floor(Math.random()*l.length)];
 if(o.melee==='knife')return;if(e.k.big){if(o.black&&Math.random()<.6)rip(e,any(['e0','e1']),dir);return}
 if(dead){if((o.crit&&Math.random()<.7)||(o.melee&&Math.random()<.35))rip(e,'head',dir);if(o.black||!o.dir&&!o.melee){for(const n of['s0','s1','k0','k1','head'])if(Math.random()<.5)rip(e,n,null)}else if(Math.random()<.45)rip(e,any(['s0','s1','e0','e1','k0','k1']),dir);return}
 const ch=o.black?.9:o.melee==='katana'?.3:o.melee?.18:S.w==='shotgun'?.22:o.crit?.15:.06;if(Math.random()>ch)return;
 if(Math.random()<.22&&!e.lame&&e.m.style!=='crawl'&&e.m.style!=='fat'){const n=any(['k0','k1']);if(rip(e,n,dir)){e.lame=true;e.m.style='crawl';e.k={...e.k,sp:Math.min(e.k.sp,4)*.55,h:.45,hit:.6};say('Ногу оторвало — ползёт',900)}}
 else rip(e,any(['e0','e1','s0','s1']),dir)}
const dmgBase=damage;damage=function(e,d,o={}){const was=e.hp;if(was<=0)return;dmgBase(e,d,o);if(e.hp<was){dismember(e,o,e.hp<=0);
 if(!e.k.big&&!e.k.fixed&&o.dir&&!e.kb){const v=o.melee==='katana'?5:o.melee?3:S.w==='shotgun'?7:o.crit?3.5:1.6;e.kb={x:o.dir.x*v,z:o.dir.z*v}}}};
function bodyTick(dt){
 for(const e of[...foes,...dying])if(e.kb){const p=e.m.g.position,k=e.kb;p.x+=k.x*dt;p.z+=k.z*dt;if(e.hp>0)collide(p,e.k.r);const f=Math.pow(.004,dt);k.x*=f;k.z*=f;if(Math.hypot(k.x,k.z)<.3)e.kb=null}
 for(const q of[...limbsOff]){q.t-=dt;const p=q.m.position;if(!q.rest){q.v.y-=16*dt;p.addScaledVector(q.v,dt);q.m.rotation.x+=q.r.x*dt;q.m.rotation.y+=q.r.y*dt;q.m.rotation.z+=q.r.z*dt;if((q.drip-=dt)<0){q.drip=.08;burst(p,2,0x8a0a10,1,.06)}
   if(p.y<.1){p.y=.1;if(Math.abs(q.v.y)>2){q.v.y*=-.3;q.v.x*=.5;q.v.z*=.5;q.r.multiplyScalar(.4);decal(p.x,p.z,rnd(.3,.15))}else{q.rest=true;puddle(p,rnd(.6,.35))}}}
  if(q.t<1.5)p.y-=dt*.25;if(q.t<0){scene.remove(q.m);limbsOff.splice(limbsOff.indexOf(q),1)}}}

// ================= ЖИВАЯ КАМЕРА И ПЫЛЬ =================
const CAM={kick:0,fov:0,bob:0,step:0,land:0,wasGround:true,rec:0};
const camBase=cam;cam=function(dt){
 if(S.castT>0&&S.mode!=='cine'){castCamera();return}
 camBase(dt);if(S.mode!=='play'||S.bfCam>0)return;
 const sp=Math.hypot(vel.x,vel.z),ground=S.ground!==false;
 if(S.recoil>CAM.rec+.5){CAM.kick=S.w==='shotgun'?.07:S.w==='rifle'?.014:.028;CAM.fov=S.w==='shotgun'?7:2}CAM.rec=S.recoil||0;
 if(S.dash)CAM.fov=Math.max(CAM.fov,13);if(S.punch&&!S.punch.done)CAM.fov=Math.max(CAM.fov,9);
 if(ground&&!CAM.wasGround){CAM.land=1;shock(a.set(pos.x,.05,pos.z),0x666666,1.3,.3,true)}CAM.wasGround=ground;
 if(ground&&sp>2){CAM.bob+=dt*sp*1.8;const n=Math.floor(CAM.bob/Math.PI);if(n!==CAM.step){CAM.step=n;burst(a.set(pos.x,.08,pos.z),3,0x55504a,.8,.07)}camera.position.y+=Math.sin(CAM.bob*2)*.028*Math.min(1,sp/4)}
 CAM.land=Math.max(0,CAM.land-dt*4);camera.position.y-=Math.sin(CAM.land*Math.PI)*.14;
 camera.rotation.x+=CAM.kick;camera.rotation.z+=clamp(-(vel.x*Math.cos(S.yaw)-vel.z*Math.sin(S.yaw))*.003,-.02,.02);
 CAM.kick*=Math.pow(.0005,dt);CAM.fov*=Math.pow(.004,dt);const fov=gameFov()+CAM.fov;if(Math.abs(camera.fov-fov)>.05){camera.fov=fov;camera.updateProjectionMatrix()}};
const fxBase=fxTick;fxTick=function(dt){fxBase(dt);domainTick(dt);bodyTick(dt)};
const resetBase=resetCombat;resetCombat=function(){resetBase();for(const q of limbsOff)scene.remove(q.m);for(const q of chips)scene.remove(q.m);limbsOff.length=chips.length=0;S.bfCam=0;bubble.visible=false;$('dbar').hidden=true;$('bfx').classList.remove('go')};
