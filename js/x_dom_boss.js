// Территории сюжетных боссов (шестеро «Чистых» — в x_dom_mini.js): у каждого своё раскрытие (постановка, камера, фигуры, цвет, звук) и своё убранство.
(()=>{
if(typeof BOSS==='undefined'||!window.DOMAIN||!DOMAIN.PROP)return;
const TAU=6.2832,hex=c=>parseInt(c.slice(1),16),sm=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},seg=(u,a0,b0)=>sm((u-a0)/(b0-a0));
const lite=()=>document.body.classList.contains('lite');

// ---------- заготовки: склейка деталей в один вызов отрисовки ----------
const G={box:new THREE.BoxGeometry(1,1,1),cyl:new THREE.CylinderGeometry(.5,.5,1,8),cone:new THREE.ConeGeometry(.5,1,6),ball:new THREE.SphereGeometry(.5,9,7),tor:new THREE.TorusGeometry(.5,.06,5,18),arc:new THREE.TorusGeometry(.5,.07,5,12,Math.PI),oct:new THREE.OctahedronGeometry(.5)};
const flat={};for(const k in G)flat[k]=G[k].index?G[k].toNonIndexed():G[k];
const mx=new THREE.Matrix4(),nm=new THREE.Matrix3(),qq=new THREE.Quaternion(),eu=new THREE.Euler(),vp=new V3,vs=new V3,vn=new V3,col=new THREE.Color;
function merge(list){const P=[],C=[];for(const[g,c,x=0,y=0,z=0,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0]of list){const geo=flat[g],p=geo.attributes.position,n=geo.attributes.normal;
  mx.compose(vp.set(x,y,z),qq.setFromEuler(eu.set(rx,ry,rz)),vs.set(sx,sy,sz));nm.getNormalMatrix(mx);col.setHex(c);
  for(let i=0;i<p.count;i++){vn.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();const sh=clamp(.72+vn.y*.28+vn.x*.14+vn.z*.08,.42,1.12);vp.fromBufferAttribute(p,i).applyMatrix4(mx);P.push(vp.x,vp.y,vp.z);C.push(col.r*sh,col.g*sh,col.b*sh)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeBoundingSphere();return g}
const solid=()=>new THREE.MeshBasicMaterial({vertexColors:true,fog:false,side:THREE.DoubleSide});
const light=(o={})=>new THREE.MeshBasicMaterial({vertexColors:true,fog:false,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,...o});
const paint=(color,op=1,o={})=>new THREE.MeshBasicMaterial({color,fog:false,transparent:true,opacity:op,depthWrite:false,side:THREE.DoubleSide,...o});
const tex=(draw,c)=>{const cv=document.createElement('canvas');cv.width=cv.height=512;const x=cv.getContext('2d');x.translate(256,256);x.strokeStyle=x.fillStyle=c;x.lineCap='round';draw(x,c);const t=new THREE.CanvasTexture(cv);return t};
const circle=(x,r,w,fill)=>{x.lineWidth=w;x.beginPath();x.arc(0,0,r,0,TAU);fill?x.fill():x.stroke()};
const line=(x,w,...p)=>{x.lineWidth=w;x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.stroke()};
const poly=(x,...p)=>{x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.closePath();x.fill()};
const around=(x,n,f)=>{for(let i=0;i<n;i++){x.save();x.rotate(i/n*TAU);f(i);x.restore()}};
const rnd_=i=>{const v=Math.sin(i*91.7+13.1)*43758.5;return v-Math.floor(v)};
const planeF=new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2),planeV=new THREE.PlaneGeometry(2,2);
const mesh=(p,g,m,x=0,y=0,z=0)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.userData.noflash=true;p.add(q);return q};
const inst=(p,g,m,n)=>{const q=new THREE.InstancedMesh(g,m,n);q.frustumCulled=false;q.userData.noflash=true;p.add(q);return q};
const D=new THREE.Object3D;
const put=(im,i,x,y,z,s=1,ry=0,rx=0,rz=0,sy=s,sz=s)=>{D.position.set(x,y,z);D.rotation.set(rx,ry,rz);D.scale.set(Math.max(1e-4,s),Math.max(1e-4,sy),Math.max(1e-4,sz));D.updateMatrix();im.setMatrixAt(i,D.matrix);im.instanceMatrix.needsUpdate=true};
const free=g=>{g.parent?.remove(g);g.traverse(o=>{if(!o.material)return;if(o.isSprite){o.material.dispose();return}if(!Object.values(G).includes(o.geometry)&&o.geometry!==planeF&&o.geometry!==planeV)o.geometry.dispose();o.material.map?.dispose();o.material.dispose()});};

// ---------- рисунки на полу ----------
const FLOOR={
 alpha(x){circle(x,244,8);circle(x,214,3);around(x,8,()=>{x.save();x.translate(0,-175);circle(x,24,1,1);x.globalCompositeOperation='destination-out';x.translate(10,-6);circle(x,22,1,1);x.restore()});around(x,12,i=>{x.save();x.translate(i%2?16:-16,-105);circle(x,11,1,1);for(let j=-1;j<=1;j++){x.beginPath();x.arc(j*11,-17-(j?0:4),5,0,TAU);x.fill()}x.restore()});for(let j=-1;j<=1;j++)line(x,9-Math.abs(j)*3,-60+j*26,-62,30+j*26,58)},
 butcher(x){x.globalAlpha=.55;for(let i=-4;i<=4;i++){line(x,3,i*56,-250,i*56,250);line(x,3,-250,i*56,250,i*56)}x.globalAlpha=1;x.fillStyle='#7a0410';for(let i=0;i<26;i++){const a_=rnd_(i)*TAU,r=40+rnd_(i+9)*190;x.save();x.translate(Math.sin(a_)*r,Math.cos(a_)*r);circle(x,7+rnd_(i+3)*26,1,1);for(let j=0;j<5;j++){x.beginPath();x.arc((rnd_(i*7+j)-.5)*80,(rnd_(i*11+j)-.5)*80,3+rnd_(j+i)*5,0,TAU);x.fill()}x.restore()}circle(x,42,8);around(x,8,()=>line(x,5,0,-8,0,-40))},
 driver(x){circle(x,190,5);circle(x,222,5);around(x,48,()=>line(x,9,0,-180,0,-232));x.lineWidth=14;around(x,24,()=>line(x,14,-10,-252,10,-240));circle(x,70,6);line(x,8,0,0,0,-52);line(x,8,0,0,36,12);around(x,12,()=>line(x,4,0,-62,0,-70))},
 chief(x){x.globalAlpha=.45;for(let i=-6;i<=6;i++){line(x,2,i*40,-250,i*40,250);line(x,2,-250,i*40,250,i*40)}x.globalAlpha=1;around(x,8,()=>{x.fillRect(-7,-212,14,40);x.fillRect(-20,-199,40,14)});circle(x,150,4);x.lineWidth=6;x.beginPath();x.moveTo(-145,0);for(const[a_,b_]of[[-80,0],[-62,-20],[-42,0],[-22,0],[-6,-95],[14,70],[30,0],[70,-26],[92,0],[145,0]])x.lineTo(a_,b_);x.stroke()},
 boss(x){x.lineWidth=3;const h=34;for(let r=-5;r<=5;r++)for(let c=-5;c<=5;c++){const px=c*h*1.73+(r&1)*h*.87,py=r*h*1.5;if(Math.hypot(px,py)>225)continue;x.beginPath();for(let i=0;i<=6;i++){const a_=i/6*TAU;x[i?'lineTo':'moveTo'](px+Math.sin(a_)*h*.9,py+Math.cos(a_)*h*.9)}x.globalAlpha=.35+rnd_(r*11+c)*.65;x.stroke()}x.globalAlpha=1;circle(x,242,9);circle(x,70,6)},
 zarubin(x){x.globalAlpha=.8;for(let r=40;r<=240;r+=40){x.lineWidth=3;x.strokeRect(-r*.72,-r*.72,r*1.44,r*1.44)}line(x,3,-250,0,250,0);line(x,3,0,-250,0,250);x.fillStyle='#ff2a3a';x.font='900 92px sans-serif';x.textAlign='center';x.fillText('17',0,32);around(x,4,()=>{x.fillRect(-10,-232,20,54);x.fillRect(-27,-215,54,20)})}};

// ---------- знак в небе ----------
const SIGN={
 alpha(x){circle(x,170,1,1);x.globalCompositeOperation='destination-out';x.save();x.translate(72,-42);circle(x,146,1,1);x.restore();x.globalCompositeOperation='source-over';x.fillStyle='#e8f6ff';poly(x,-6,200,20,120,6,74,40,40,30,-30,60,6,92,-44,96,28,150,66,140,86,88,82,76,120,96,200)},
 butcher(x){for(const s of[-1,1]){x.save();x.rotate(s*.72);x.fillStyle='#c8c4c8';poly(x,-12,-200,78,-188,78,-40,-12,-40);x.fillStyle='#4a1c10';x.fillRect(-12,-40,30,200);x.fillStyle='#000';x.beginPath();x.arc(48,-166,13,0,TAU);x.fill();x.fillStyle='#a00818';poly(x,78,-110,78,-40,-12,-40,-12,-78,20,-66,44,-96);x.restore()}},
 driver(x){circle(x,190,16);around(x,60,i=>line(x,i%5?3:10,0,-178,0,i%5?-164:-148));line(x,18,0,0,0,-100);line(x,10,0,0,-22,-150);x.font='900 52px monospace';x.textAlign='center';x.fillText('00:00',0,92)},
 chief(x){circle(x,190,20);circle(x,150,5);around(x,7,()=>{circle_(x,0,-92,40)});circle_(x,0,0,46);x.fillRect(-12,-220,24,40)},
 boss(x){x.lineWidth=14;x.beginPath();x.ellipse(0,0,140,212,0,0,TAU);x.stroke();x.beginPath();x.arc(-6,-58,54,0,TAU);x.fill();x.lineWidth=58;x.beginPath();x.arc(-4,28,70,-1.6,2.1);x.stroke();line(x,8,-4,30,-40,100,6,160,-10,206)},
 zarubin(x){x.lineWidth=14;x.strokeRect(-180,-180,360,360);x.fillStyle='#ff2a3a';x.fillRect(-42,-138,84,276);x.fillRect(-138,-42,276,84);x.lineWidth=5;x.strokeRect(-210,-210,420,420)}};
function circle_(x,px,py,r){x.beginPath();x.arc(px,py,r,0,TAU);x.fill()}

// ---------- сооружения по кругу: [тело, свечение] ----------
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).flat();
const BUILD={
 alpha:()=>[[['oct',0x1c2436,0,.4,0,2.6,1.4,2.2],['oct',0x141a2a,.9,.3,.5,1.4,.9,1.2],['box',0x0e1422,0,1.55,0,.7,1.4,.8,-.35],['box',0x0e1422,0,2.45,.45,.55,.6,.55,-.8],['cone',0x0e1422,0,2.95,.72,.34,.7,.34,.65],...many(2,i=>[['cone',0x0e1422,i?.18:-.18,2.9,.34,.16,.4,.16,-.3],['box',0x0e1422,i?.25:-.25,.9,.45,.16,.9,.18]]),['cone',0x0e1422,0,1.2,-.7,.34,1.3,.34,-2.2],...many(3,j=>[['cone',0x0a1020,-1.5,1.4+j*.9,-.6,1.7-j*.45,1.6,1.7-j*.45]])],
   [['ball',0xffe070,.12,2.55,.74,.09],['ball',0xffe070,-.12,2.55,.74,.09]]],
 butcher:()=>[[['box',0x2a1810,-1.3,2,0,.28,4,.28],['box',0x2a1810,1.3,2,0,.28,4,.28],['box',0x3a2416,0,4.1,0,3.4,.28,.34],...many(3,i=>{const x=(i-1)*.8,h=2.1+(i%2)*.5;return[['cyl',0x70686c,x,(4+h)/2,0,.06,4-h,.06],['arc',0xc8c0c4,x,h-.16,0,.4,.4,.4,0,0,Math.PI],['ball',0x6a0c14,x,h-.95,0,.6,1.35,.5],['box',0x9a8474,x,h-.62,.2,.1,.55,.1]]}),['box',0x4a2c1c,0,.55,.7,1.7,.3,.8],['box',0x2a1810,0,.25,.7,1.4,.5,.55],['box',0xd0ccd0,.25,.95,.7,.7,.42,.08,0,0,.4],['box',0x3a1408,-.25,.8,.7,.4,.14,.12,0,0,.4]],
   [['ball',0x900818,0,.08,.3,2.4,.04,1.6]]],
 driver:()=>[[['cyl',0x3a3420,0,2.6,0,.22,5.2,.22],['box',0x1c1a12,0,.15,0,1.1,.3,1.1],['box',0x14120c,0,4.6,0,.75,1.5,.45],['cyl',0x2a2616,0,3.1,.2,.14,1.1,.14,0,0,1.57],...many(6,i=>[['box',i%2?0x14120c:0xd8b018,-1.5+i*.55,2.1,.35,.55,.2,.1,0,0,.0]]),['box',0x3a3420,-1.8,1.3,.35,.16,2.6,.16],['box',0x6a5c28,0,.08,1.1,4,.1,.16],['box',0x6a5c28,0,.08,1.7,4,.1,.16],...many(5,i=>[['box',0x241c10,-1.6+i*.8,.04,1.4,.3,.06,1.1]])],
   [['ball',0xff3018,0,5,.26,.42],['ball',0xffd21f,0,4.3,.26,.42],['ball',0x806010,0,4.6,.2,1.5,2.4,.3]]],
 chief:()=>[[['box',0x2c4434,0,.7,0,2.1,.16,.95],['box',0xb8ccb4,0,.9,0,1.9,.26,.85],['box',0x8aa890,-.6,1.08,0,.55,.14,.7],['ball',0x6a8a72,.15,1.08,0,1.3,.45,.55],...many(4,i=>[['cyl',0x1c2c20,i<2?-.95:.95,.35,i%2?-.4:.4,.08,.7,.08]]),['cyl',0x90a898,1.35,1.4,.3,.06,2.8,.06],['box',0x90a898,1.35,2.8,.3,.55,.05,.05],['box',0x4a7a40,1.55,2.5,.3,.24,.45,.14],...many(3,i=>[['box',0x5a7a66,-1.6+i*.05,1.5,-.9+i*.62,.06,2.2,.58,0,(i%2?.3:-.3)],['cyl',0x26362a,-1.6,1.3,-1.2+i*.62,.07,2.6,.07]])],
   [['box',0xb8ff4a,1.55,2.45,.39,.16,.3,.02],['box',0x50a020,0,1.02,.44,1.6,.03,.02],['ball',0x204810,0,2.9,0,.5]]],
 boss:()=>[[['cyl',0x123a32,0,.35,0,2.4,.7,2.4],['cyl',0x0c2a24,0,.8,0,2,.2,2],['cyl',0x123a32,0,4.7,0,2.2,.5,2.2],['cone',0x0c2a24,0,5.3,0,1.6,.8,1.6],['ball',0x04140f,0,2.9,0,.55,.65,.5],['ball',0x04140f,0,2.1,.05,.75,1.15,.55],['cyl',0x04140f,0,1.5,.2,.2,.7,.2,.7],...many(4,i=>[['cyl',0x2a6a5c,Math.sin(i*1.57+.78)*.95,2.6,Math.cos(i*1.57+.78)*.95,.09,3.8,.09]]),['cyl',0x1c4c42,1.3,2.2,0,.16,4.2,.16],['cyl',0x1c4c42,.9,4.3,0,.16,1,.16,0,0,1.57]],
   [['cyl',0x0a3c30,0,2.7,0,1.8,3.6,1.8],['tor',0x60ffd0,0,.95,0,1.9,1.9,1.9,1.57],['tor',0x60ffd0,0,4.45,0,1.9,1.9,1.9,1.57],...many(7,i=>[['ball',0x90ffe0,(rnd_(i)-.5)*1.2,1.2+i*.45,(rnd_(i+4)-.5)*1.2,.09]])]],
 zarubin:()=>[[['box',0xdce4ec,0,2.8,0,2.6,5.6,.3],['box',0x8a96a4,-1.3,2.8,.18,.08,5.6,.06],['box',0x8a96a4,1.3,2.8,.18,.08,5.6,.06],['box',0x8a96a4,0,5.6,.1,2.8,.2,.5],['box',0x2a323c,0,3.5,.18,1.7,.9,.04],['box',0xf8fcff,0,3.5,.22,.06,.9,.02],['box',0xc81828,0,4.65,.2,.85,.24,.04],['box',0xc81828,0,4.65,.2,.24,.85,.04],['box',0xaab4c0,0,1,.45,1.5,.08,.6],['cyl',0x8a96a4,0,.5,.45,.1,1,.1],...many(3,i=>[['cyl',0xe0f0ff,-.4+i*.4,1.25,.45,.14,.4,.14]])],
   [['box',0x405060,0,.06,.4,2.8,.04,.9],['box',0xff2a3a,0,2.2,.19,2.3,.05,.02],['ball',0xff2a3a,-.4,1.5,.45,.12],['ball',0xff2a3a,.4,1.5,.45,.12]]]};
// пылинки: цвет, размер, скорость вверх, кручение
const DUST={alpha:[0xc8e8ff,.13,.35,.15],butcher:[0xd01828,.14,-1.5,0],driver:[0xffd860,.12,.2,.8],chief:[0xb8ff4a,.16,.5,.1],boss:[0xa0fff0,.18,1,0],zarubin:[0xffffff,.09,.25,-.12]};

// ---------- убранство территории ----------
let dec=null;
function decor(k){if(dec&&dec.k===k)return dec;if(dec)free(dec.g);const c=BOSS[k].c,g=new THREE.Group();
 const floor=mesh(g,planeF,paint(0xffffff,0,{map:tex(FLOOR[k],c)}),0,.1,0);floor.scale.setScalar(14.6);floor.renderOrder=-2;
 const glowF=mesh(g,planeF,paint(0xffffff,0,{map:floor.material.map.clone(),blending:THREE.AdditiveBlending}),0,.115,0);glowF.material.map.needsUpdate=true;glowF.scale.setScalar(7);glowF.renderOrder=-1;
 const[body,lit]=BUILD[k](),n=10,A=inst(g,merge(body),solid(),n),B=inst(g,merge(lit),light(),n);
 const sign=mesh(g,planeV,paint(0xffffff,0,{map:tex(SIGN[k],c),depthTest:true}),0,13,-17);
 const halo=glow(16,{color:hex(c),opacity:.25});halo.position.set(0,13,-17.3);g.add(halo);
 const N=110,p=new Float32Array(N*3),pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(p,3));
 const dust=new THREE.Points(pg,new THREE.PointsMaterial({color:DUST[k][0],size:DUST[k][1],fog:false,transparent:true,opacity:.85,depthWrite:false,blending:THREE.AdditiveBlending}));dust.frustumCulled=false;g.add(dust);
 return dec={k,g,floor,glowF,A,B,sign,halo,dust,p,n,age:0}}
function decorTick(dt){const d=dec;if(!d||!d.g.parent?.parent||!d.g.parent.parent.visible)return;d.age+=dt;const t=d.age,up=sm(t/1.2),g=d.g,w=g.parent.parent.position,ry=g.rotation.y,cs=Math.cos(ry),sn=Math.sin(ry);
 const dx=camera.position.x-w.x,dz=camera.position.z-w.z,cx=dx*cs-dz*sn,cz=dx*sn+dz*cs,few=lite();
 d.floor.material.opacity=.8*up;d.glowF.material.opacity=(.3+Math.sin(t*2.2)*.16)*up;d.glowF.rotation.y=t*(d.k==='zarubin'?0:.22);
 for(let i=0;i<d.n;i++){const an=(i+.5)/d.n*TAU,r=13.2+(i%2)*.9;let x=Math.sin(an)*r,z=Math.cos(an)*r;
  // внутри помещения сооружения прижимаются к стенам и не стоят перед самой камерой
  if(typeof L!=='undefined'){x=clamp(x+w.x,-L.x+1,L.x-1)-w.x;z=clamp(z+w.z,L.z0+1,L.z1-1)-w.z}
  const near=Math.hypot(x-cx,z-cz)<4.5,u=sm(t*1.4-i*.09),s=near||few&&i%2?0:(i%3===0?1.15:.95)*(d.k==='alpha'?1.2:1);
  put(d.A,i,x,(u-1)*5.5,z,s,an+Math.PI);put(d.B,i,x,(u-1)*5.5,z,s*(u>.6?1:1e-4),an+Math.PI)}
 d.B.material.opacity=.75+Math.sin(t*(d.k==='driver'?7:3))*.25;
 const beat=d.k==='butcher'?1+Math.pow(Math.max(0,Math.sin(t*4)),8)*.1:1;
 d.sign.material.opacity=sm((t-.4)/1)*.9;d.sign.scale.setScalar((2+up*3)*beat);d.sign.position.y=13+Math.sin(t*.8)*.35;d.halo.material.opacity=.2*up*beat;
 const[,,vy,spin]=DUST[d.k],N=d.p.length/3;for(let i=0;i<(few?50:N);i++){const r=2+rnd_(i)*12,an=rnd_(i+50)*TAU+t*spin*(.5+rnd_(i+9)),h=(rnd_(i+120)*7+t*vy*(.6+rnd_(i+7)*.8))%7;d.p[i*3]=Math.sin(an)*r;d.p[i*3+1]=h<0?h+7:h;d.p[i*3+2]=Math.cos(an)*r}d.dust.geometry.setDrawRange(0,few?50:N);d.dust.geometry.attributes.position.needsUpdate=true}
for(const k in BOSS)if(BUILD[k])DOMAIN.DECOR[k]=g=>{const d=decor(k),p=S.bossE.m.g.position;d.age=0;d.g.rotation.y=Math.atan2(pos.x-p.x,pos.z-p.z);g.add(d.g)};

// ---------- раскрытие: общая сцена ----------
// местные координаты: босс в нуле, +z смотрит на игрока
const veil=document.createElement('div');veil.id='xbdv';veil.hidden=true;document.body.append(veil);
const css=document.createElement('style');css.textContent=`#xbdv{position:fixed;inset:0;pointer-events:none;z-index:6}
#bcast[data-k] b{animation:xbd .7s both}
#bcast[data-k=butcher] b{animation:xbdDrop .45s .9s both cubic-bezier(.3,1.6,.5,1)}
#bcast[data-k=driver] b{animation:xbdSide .7s .5s both}
#bcast[data-k=zarubin] b{animation:xbd .1s 1.2s both;font-family:monospace;background:#000c;padding:0 .4em}
#bcast[data-k=chief] b{animation:xbdBlink .5s 4 both}
@keyframes xbd{from{opacity:0;transform:scale(1.4)}}
@keyframes xbdDrop{from{opacity:0;transform:translateY(-70px) scale(2.2)}}
@keyframes xbdSide{from{opacity:0;transform:translateX(-90vw) skewX(-30deg)}}
@keyframes xbdBlink{50%{opacity:.25}}`;document.head.append(css);
const tone=(type,f0,f1,t,v,echo)=>()=>snd(type,f0,f1,t,v,echo);
const all=(...f)=>()=>f.forEach(x=>x());
const jolt=(s,v)=>()=>{S.shake=Math.max(S.shake,s);if(v)buzz(v)};
const gnd=(p,c,draw,size)=>{const m=mesh(p,planeF,paint(0xffffff,0,{map:tex(draw,c)}),0,.14,0);m.scale.setScalar(size);return m};
const figs=(p,parts,n,glowParts)=>{const a_=inst(p,merge(parts),solid(),n),b_=glowParts&&inst(p,merge(glowParts),light(),n);return{a:a_,b:b_,put(i,...v){put(a_,i,...v);b_&&put(b_,i,...v)}}};
const rings=(p,n,c,add=true)=>{const g=merge([['tor',c,0,0,0,2,2,.5,1.57]]);return inst(p,g,light(add?{}:{blending:THREE.NormalBlending}),n)};

// каждая постановка: build(группа) -> {upd(u), cam(u):[x,y,z, lx,ly,lz, fov], lift(u), cues:[[u,звук]], veil}
const SHOW={
 alpha(g){const moon=mesh(g,planeV,paint(0xffffff,0,{map:tex(SIGN.alpha,'#cfe8ff')}),0,2,-10),h=glow(14,{color:0x6aa0ff,opacity:.5});g.add(h);
  const wolf=figs(g,[['ball',0x3a507c,0,.75,0,.6,.6,1.3],['ball',0x3a507c,0,1.15,.65,.45,.45,.5],['cone',0x3a507c,0,1.1,.98,.22,.45,.22,1.57],...many(2,i=>[['cone',0x3a507c,i?.14:-.14,1.45,.58,.14,.34,.14],['box',0x24345c,i?.2:-.2,.3,.4,.12,.65,.14],['box',0x24345c,i?.2:-.2,.3,-.4,.12,.65,.14]]),['cone',0x3a507c,0,.95,-.85,.22,.8,.22,-1.9]],8,[['ball',0xffe070,.13,1.24,.92,.27],['ball',0xffe070,-.13,1.24,.92,.27],['box',0x3a70ff,0,1.1,0,.09,.07,1.25],['box',0x3a70ff,0,1.45,.6,.34,.05,.05],['box',0x3a70ff,0,1.1,0,.09,.09,1.3]]);
  const claws=gnd(g,'#bfe0ff',x=>{for(let j=-1;j<=1;j++){x.save();x.translate(j*90,0);x.rotate(.5);poly(x,0,-230,16,0,0,230,-16,0);x.restore()}},7);
  return{upd(u){const m=seg(u,0,.6);moon.position.y=1+m*5.8;moon.scale.setScalar(2+m*2.4);moon.material.opacity=m;h.position.copy(moon.position);h.position.z-=.3;
     for(let i=0;i<8;i++){const an=(i+.5)/8*TAU,k=seg(u,.2+i*.05,.45+i*.05),r=4.6-seg(u,.8,1)*.9;wolf.put(i,Math.sin(an)*r,-1.8+k*1.8+Math.sin(k*Math.PI)*.6,Math.cos(an)*r,1.5,an+Math.PI,-Math.sin(seg(u,.68,.82)*Math.PI/2)*.45)}
     claws.material.opacity=seg(u,.62,.68)*.9;claws.scale.setScalar(7+seg(u,.62,.75)*2)},
   cam:u=>[lerp(3,-3.4,sm(u)),lerp(2.2,4.6,seg(u,.55,1)),lerp(8.5,11,seg(u,.5,1)),0,lerp(3.2,1.2,seg(u,.2,.6)),-1,64],lift:u=>[seg(u,.1,.3)*.3,-.55*seg(u,.62,.75)],
   cues:[[0,tone('sine',190,520,.9,.4,true)],[.38,all(tone('sine',520,330,1,.42,true),tone('triangle',262,210,.9,.16,true))],[.62,all(()=>SFX.slash(),jolt(.7,[40,30,120]))],[.66,()=>SFX.growl()]],veil:'radial-gradient(circle at 50% 30%,#0000 30%,#04102aee 100%)'}},
 butcher(g){const hook=figs(g,[['cyl',0x8a848a,0,4.2,0,.09,6,.09],...many(7,i=>[['tor',0xa8a0a8,0,1.6+i*.8,0,.34,.34,.34,0,i%2?1.57:0]]),['arc',0xd8d0d4,0,.95,0,.9,.9,1.6,0,0,Math.PI],['cone',0xd8d0d4,.45,1.18,0,.14,.4,.14]],9);
  const cleav=figs(g,[['box',0xd4d0d8,0,2.6,0,1.7,2.4,.16],['box',0x8a0814,0,1.5,0,1.72,.45,.18],['cyl',0x4a1c10,.55,4.5,0,.34,1.5,.34],['cyl',0x140804,-.45,3.3,0,.34,.22,.34,1.57]],2);
  const blood=gnd(g,'#8a0410',x=>{circle(x,120,1,1);for(let i=0;i<40;i++){const a_=rnd_(i)*TAU,r=100+rnd_(i+3)*120;circle_(x,Math.sin(a_)*r,Math.cos(a_)*r,6+rnd_(i+8)*34)}},1);
  return{upd(u){for(let i=0;i<9;i++){const an=(i+.3)/9*TAU,k=clamp((u-.04-i*.045)*5,0,1),r=3.6+(i%3)*.7,bounce=k>=1?Math.abs(Math.sin((u-i*.045)*30))*.35*(1-u):0;hook.put(i,Math.sin(an)*r,11*(1-k*k)+bounce+(i%3)*.4,Math.cos(an)*r,1,an,0,Math.sin(u*14+i)*.07*(1-u))}
     for(let i=0;i<2;i++){const s=i?1:-1,k=seg(u,.56+i*.09,.66+i*.09);cleav.put(i,s*2.4,11-k*k*11.6,-.6,1,0,0,s*.3)}
     blood.material.opacity=.95*seg(u,.64,.7);blood.scale.setScalar(.5+seg(u,.64,1)*7)},
   cam:u=>[lerp(.4,3.4,sm(u)),lerp(10,1.3,seg(u,0,.6)),lerp(3.5,8.5,seg(u,.2,1)),0,lerp(0,2.6,seg(u,.1,.6)),0,lerp(48,64,u)],lift:u=>[0,.25*Math.sin(seg(u,.55,.75)*Math.PI)],
   cues:[...[.24,.34,.42,.5].map((t,i)=>[t,all(tone('square',900-i*90,240,.09,.18,true),tone('triangle',1800-i*140,900,.22,.1,true),jolt(.35))]),[.66,all(()=>SFX.slam(),tone('sawtooth',190,50,.5,.35,true),jolt(1.1,[120,40,120]))],[.75,all(()=>SFX.slam(),jolt(1.2))]],veil:'radial-gradient(circle,#0000 40%,#3a0004dd 100%)'}},
 driver(g){const rail=figs(g,[['box',0x8a7a30,-.9,.13,0,.14,.18,1.5],['box',0x8a7a30,.9,.13,0,.14,.18,1.5],['box',0x2c2010,0,.06,-.4,2.6,.1,.4],['box',0x2c2010,0,.06,.35,2.6,.1,.4]],16);
  const car=figs(g,[['box',0x26221a,0,1.7,0,2.3,2.3,4.3],['box',0x14120c,0,3,0,2.1,.3,4],['box',0xc8a414,0,1,0,2.34,.22,4.32],...many(2,i=>[['cyl',0x100e08,i?.95:-.95,.45,-1.4,.8,.25,.8,0,0,1.57],['cyl',0x100e08,i?.95:-.95,.45,1.4,.8,.25,.8,0,0,1.57]])],4,
    [...many(2,i=>many(3,j=>[['box',0xffe890,i?1.17:-1.17,2.15,-1.3+j*1.3,.03,.75,.8]])),['ball',0xfff4c0,-.7,1.2,2.18,.4],['ball',0xfff4c0,.7,1.2,2.18,.4]]);
  const beam=mesh(g,G.cone,paint(0xffe890,0,{blending:THREE.AdditiveBlending}),0,1.2,0);beam.rotation.x=-1.5708;beam.scale.set(3,9,3);
  const gate=figs(g,[['box',0xd8b018,0,0,0,3.6,.3,.2],...many(5,i=>[['box',0x14120c,-1.4+i*.7,0,.02,.3,.31,.22]])],2,[['ball',0xff2010,1.7,.25,.15,.34]]);
  return{upd(u){for(let i=0;i<16;i++){const k=clamp(u*3.6-Math.abs(i-8)*.09,0,1);rail.put(i,-3.4,(k-1)*.6,-12+i*1.55,k)}
     const z=-22+seg(u,.25,1)*34;for(let i=0;i<4;i++)car.put(i,-3.4,0,z-i*4.6,u>.22?1:0);beam.position.set(-3.4,1.2,z+6.6);beam.material.opacity=u>.22?.22:0;
     for(let i=0;i<2;i++){const s=i?1:-1,k=seg(u,.05,.3);gate.put(i,-3.4+s*1.8*.1,1.6,i?3.2:-7,1,0,0,s*(1-k)*1.45)}},
   cam:u=>[lerp(2,3.6,u),lerp(.8,3,seg(u,.6,1)),lerp(8.5,7,u),lerp(-3.2,-.8,seg(u,.55,.95)),1.7,lerp(-4,0,sm(u)),62],lift:u=>[0,.12*seg(u,.7,1)],
   cues:[[0,all(tone('square',1100,1100,.08,.14),tone('square',820,820,.3,.1))],[.2,all(tone('sawtooth',311,305,.9,.28,true),tone('sawtooth',370,362,.9,.22,true))],...[.34,.42,.5,.57,.63].map(t=>[t,all(tone('square',120,50,.11,.28),jolt(.45,35))]),[.72,all(()=>SFX.slam(),jolt(1,[60,30,160]))]],veil:'linear-gradient(90deg,#1a1400cc,#0000 30%,#0000 70%,#1a1400cc)'}},
 chief(g){const lamp=figs(g,[['cyl',0x2a3c30,0,0,0,2,.35,2],['cyl',0x4a6450,0,1.6,0,.16,3,.16]],3,[['cyl',0xe8ffd0,0,-.2,0,1.6,.06,1.6],['cone',0x1c3408,0,-2.6,0,3.4,4.8,3.4]]);
  const tile=figs(g,[['box',0x6a8a70,0,0,0,1.15,.05,1.15],['box',0x9ab89a,0,.02,0,.95,.05,.95]],49);
  const scr=figs(g,[['box',0x7a9a82,0,1.45,0,1.7,2.4,.06],['cyl',0x2a3c30,-.9,1.4,0,.09,2.8,.09],['cyl',0x2a3c30,.9,1.4,0,.09,2.8,.09],['box',0x2a3c30,0,2.7,0,1.9,.09,.09]],12);
  const syr=figs(g,[['cyl',0xc8d8c8,0,0,0,.22,.9,.22],['cyl',0x6aa020,0,-.1,0,.24,.5,.24],['box',0x6a7a6a,0,.55,0,.5,.07,.14],['cone',0xe8f8e0,0,-.75,0,.07,.6,.07,Math.PI]],10);
  return{upd(u){for(let i=0;i<49;i++){const x=i%7-3,z=(i/7|0)-3,k=seg(u,(Math.abs(x)+Math.abs(z))*.05,(Math.abs(x)+Math.abs(z))*.05+.14);tile.put(i,x*1.2,.14+(1-k)*.9,z*1.2,k,(1-k)*2)}
     for(let i=0;i<3;i++){const an=i/3*TAU+.5,k=seg(u,.12+i*.1,.42+i*.1);lamp.put(i,Math.sin(an)*2.6,9-k*3.4,Math.cos(an)*2.6,u>.12+i*.1?1:0,0,-Math.cos(an)*.25,Math.sin(an)*.25)}
     for(let i=0;i<12;i++){const an=i/12*TAU+seg(u,.3,1)*.9,k=seg(u,.3+i*.02,.55+i*.02),r=lerp(8,4.4,seg(u,.5,.85));scr.put(i,Math.sin(an)*r,(k-1)*3,Math.cos(an)*r,k,an)}
     for(let i=0;i<10;i++){const an=i/10*TAU-u*2,k=seg(u,.55,.68),stab=seg(u,.8+i*.008,.86+i*.008);syr.put(i,Math.sin(an)*lerp(3,1.9,stab),lerp(lerp(7,3,k),1.3,stab),Math.cos(an)*lerp(3,1.9,stab),k,an,-stab*1.1*Math.cos(an),stab*1.1*Math.sin(an))}},
   cam:u=>{const k=seg(u,.45,.95),an=sm(u)*2.2-1.1;return[Math.sin(an)*lerp(.6,7,k),lerp(12,3,k),Math.cos(an)*lerp(.6,7,k)+.3,0,lerp(0,1.8,k),0,58]},lift:u=>[seg(u,.5,.8)*.5,0],
   cues:[...[.04,.26,.46,.62].map(t=>[t,tone('sine',1320,1320,.11,.22,true)]),[.14,()=>SFX.slam()],[.34,()=>SFX.slam()],[.74,tone('sine',1320,1320,.75,.2)],[.84,all(tone('sawtooth',700,90,.3,.18),jolt(.8,[30,20,30,20,90]))]],veil:'radial-gradient(circle,#0000 35%,#021806e6 100%)'}},
 boss(g){const shard=figs(g,[['oct',0x2a9a80,0,2.2,0,.55,4.4,.1],['box',0xb0fff0,0,2.2,.07,.04,3.8,.02]],12);shard.a.material.transparent=true;shard.a.material.opacity=.6;shard.a.material.depthWrite=false;
  const shell=mesh(g,G.cyl,paint(0x40e0b0,0,{blending:THREE.AdditiveBlending}),0,2.6,0),cap=figs(g,[['cyl',0x123a32,0,0,0,4.2,.6,4.2],['tor',0x60ffd0,0,-.35,0,4,4,4,1.57]],2);
  const bub=inst(g,merge([['ball',0x80ffe0]]),light({opacity:.7}),40);
  return{upd(u){const close=seg(u,.05,.45),boom=seg(u,.74,1);for(let i=0;i<12;i++){const an=i/12*TAU,r=lerp(7,2.8,close)+boom*(5+i%3*1.5);shard.put(i,Math.sin(an)*r,(close-1)*4.6+boom*(2+i%4)*1.2,Math.cos(an)*r,1,an+boom*(i%2?3:-3),boom*2*(i%3-1),boom*1.6)}
     shell.material.opacity=.2*close*(1-boom);shell.scale.set(4,5.2*Math.max(.02,close),4);shell.position.y=2.6*close;
     cap.put(0,0,.3,0,seg(u,0,.2));cap.put(1,0,lerp(11,5.4,seg(u,.25,.5))+boom*9,0,u>.25?1:0,u*3);
     const fill=seg(u,.35,.7);for(let i=0;i<40;i++){const h=(rnd_(i)*5+u*(3+rnd_(i+3)*4))%5,an=rnd_(i+9)*TAU+boom*2,r=rnd_(i+19)*1.8*(1+boom*4);bub.count=40;put(bub,i,Math.sin(an)*r,h*fill+boom*rnd_(i)*3,Math.cos(an)*r,(.08+rnd_(i+5)*.18)*fill*(1-boom*.6))}},
   cam:u=>[Math.sin(u*1.4)*1.6,lerp(1,3.2,boom_(u)),lerp(lerp(10,4.6,seg(u,0,.7)),9,boom_(u)),0,2.1,0,lerp(58,48,seg(u,.3,.72))+boom_(u)*18],lift:u=>[seg(u,.3,.6)*1.6*(1-seg(u,.8,.95)),0],
   cues:[...[.06,.16,.26,.36,.45].map((t,i)=>[t,tone('sine',660*[1,1.25,1.5,1.875,2][i],660*[1,1.25,1.5,1.875,2][i],.7,.14,true)]),[.5,tone('sine',140,420,.8,.25,true)],[.74,all(()=>SFX.glass(),()=>SFX.boom(),jolt(1.2,[50,40,180]))]],veil:'radial-gradient(ellipse 45% 75% at 50% 50%,#0000 60%,#01140fe0 100%)'}},
 zarubin(g){const wall=figs(g,[['box',0xe8eef4,0,2.6,0,8.4,5.2,.3],...many(7,i=>[['box',0x9aa6b2,-3.6+i*1.2,2.6,.17,.04,5.2,.02]]),['box',0x9aa6b2,0,1.6,.17,8.4,.05,.02],['box',0x2a323c,0,3.2,.18,2,1,.03],['box',0xc81828,2.9,3.6,.19,.9,.26,.02],['box',0xc81828,2.9,3.6,.19,.26,.9,.02]],3);
  const scan=mesh(g,G.box,paint(0xff2a3a,0,{blending:THREE.AdditiveBlending}),0,0,0);scan.scale.set(8,.07,8);
  const fl=gnd(g,'#ffffff',FLOOR.zarubin,6);const tag=figs(g,[['box',0xff2a3a,0,0,0,.6,.16,.05],['box',0xff2a3a,0,0,0,.16,.6,.05]],16);
  return{upd(u){const P=[[0,-4.2,0],[-4.2,0,1.5708],[4.2,0,-1.5708]];P.forEach(([x,z,ry],i)=>{const t0=.08+i*.17,k=clamp((u-t0)/.06,0,1);wall.put(i,x,9*(1-k*k),z,u>t0?1:0,ry)});
     fl.material.opacity=seg(u,0,.15);const s=seg(u,.6,.92);scan.position.y=.2+Math.abs(Math.sin(s*TAU))*4.4;scan.material.opacity=u>.6&&u<.94?.75:0;
     for(let i=0;i<16;i++){const k=seg(u,.62+i*.012,.7+i*.012),an=i/16*TAU;tag.put(i,Math.sin(an)*2.4,.6+(i%4)*.75,Math.cos(an)*2.4,k*(1-seg(u,.9,1)),an)}},
   cam:u=>u<.25?[0,2,11,0,2,0,58]:u<.42?[0,2,8.6,0,2,0,52]:u<.6?[0,2,6.6,0,2,0,48]:[0,lerp(2,2.8,seg(u,.6,1)),lerp(5.6,8.5,seg(u,.8,1)),0,1.9,0,50],lift:()=>[0,0],
   cues:[...[.14,.31,.48].map(t=>[t,all(()=>SFX.slam(),tone('square',70,40,.16,.4),jolt(.85,70))]),[.6,tone('sine',980,980,.8,.2)],...[.66,.72,.78,.84].map(t=>[t,tone('square',2200,2200,.025,.12)]),[.92,all(tone('sine',220,220,.6,.3,true),jolt(.6))]],veil:'radial-gradient(circle,#0000 55%,#c8d4e0aa 100%)'}}};
function boom_(u){return seg(u,.74,.95)}

// ---------- подключение к общему раскрытию ----------
let act=null,made=null;
const scratch=new THREE.Group();
function open(k,r){end();if(made&&made.k!==k){free(made.g);made=null}if(!made){const g=new THREE.Group();g.visible=false;scene.add(g);made={k,g,sc:SHOW[k](g)}}
 const e=S.bossE,p=e.m.g.position;act={e,r,sc:made.sc,g:made.g,y:p.y,u:0,at:0,base:Math.atan2(pos.x-p.x,pos.z-p.z),beam:false};
 act.g.position.set(p.x,0,p.z);act.g.rotation.y=act.base;act.g.visible=true;made.sc.cues.sort((a0,b0)=>a0[0]-b0[0]);
 // общий пузырь и кольцо у всех одинаковые — убираем
 for(const m of r.children)m.visible=false;veil.style.background=made.sc.veil;veil.style.opacity=0;veil.hidden=false;const t=document.getElementById('bcast');if(t)t.dataset.k=k;frame(0)}
function end(){if(!act)return;act.g.visible=false;veil.hidden=true;act=null}
function frame(u){if(!act)return;act.u=u;if(!act.beam&&act.r.children.length){const last=act.r.children[act.r.children.length-1];if(last.geometry===cyl){last.visible=false;act.beam=true}}
 act.sc.upd(u);veil.style.opacity=Math.min(1,u*5)*(1-seg(u,.93,1)*.5);const c=act.sc.cues;while(act.at<c.length&&u>=c[act.at][0])c[act.at++][1]()}
for(const k in BOSS)if(SHOW[k])DOMAIN.PROP[k]=(i,an,root)=>{if(i===0){open(k,root);return u=>frame(u)}return()=>{}};

// на время своей постановки глушим общий взрыв из stage.js
const bdPrev=bossDomain;bossDomain=function(e){if(!e||!SHOW[e.kind])return bdPrev(e);const had=S.bossDom;if(!(had>0))S.bossDom=1e-6;bdPrev(e);if(S.bossDom===1e-6)S.bossDom=had};
const updPrev=update;update=function(dt){updPrev(dt);if(!act)return;if(!act.r.visible){end();return}
 const[y,rx]=act.sc.lift(act.u),m=act.e.m.g;m.position.y=act.y+y;m.rotation.x=rx};
const camPrev=cam;cam=function(dt){camPrev(dt);if(!act||!S.bossShot||!act.r.visible)return;const q=act.g.position,[x,y,z,lx,ly,lz,fov]=act.sc.cam(act.u),s=Math.sin(act.base),c=Math.cos(act.base);
 let X=q.x+x*c+z*s,Z=q.z-x*s+z*c;if(typeof L!=='undefined'){X=clamp(X,-L.x+.6,L.x-.6);Z=clamp(Z,L.z0+.6,L.z1-.6)}
 const sh=(S.shake||0)*.22;camera.position.set(X+rnd(sh,-sh),Math.max(.4,y)+rnd(sh,-sh),Z+rnd(sh,-sh));camera.lookAt(q.x+lx*c+lz*s,ly,q.z-lx*s+lz*c);
 if(Math.abs(camera.fov-fov)>.05){camera.fov=fov;camera.updateProjectionMatrix()}dome.position.copy(camera.position)};
const fxPrev=fxTick;fxTick=function(dt){fxPrev(dt);if(act&&(S.mode==='menu'||!act.r.visible))end();if(S.mode!=='pause')decorTick(dt)};
const clearPrev=resetCombat;resetCombat=function(){end();clearPrev()};
})();
