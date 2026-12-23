// Раскрытие всех территорий: чёрные поля кино, круг печатей, стягивающийся свет, взрывной купол и столб.
// У каждой территории своя большая декорация: вырастает при раскрытии и висит над ареной, пока территория идёт.
(()=>{
const basic=(color,o={})=>new THREE.MeshBasicMaterial({color,fog:false,...o}),clear=(color,op,o={})=>basic(color,{transparent:true,opacity:op,depthWrite:false,side:THREE.DoubleSide,...o}),
 light=(color,op,o={})=>clear(color,op,{blending:THREE.AdditiveBlending,...o});
const hex=c=>parseInt(c.slice(1),16),lite=()=>document.body.classList.contains('lite');
const M=(p,g,m,x=0,y=0,z=0,sx=1,sy=sx,sz=sx)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.scale.set(sx,sy,sz);q.userData.noflash=true;p.add(q);return q};
const G_=(p,x=0,y=0,z=0)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g};
const box=cube,cone=new THREE.ConeGeometry(.5,1,5),ball=new THREE.IcosahedronGeometry(1,1),circ=new THREE.CircleGeometry(1,40),
 torus=(r,t,n=64,arc=6.2832)=>new THREE.TorusGeometry(r,t,5,n,arc),ring=(a_,b_,n=64)=>new THREE.RingGeometry(a_,b_,n),
 tri=(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,1,0,-.35,-.6,0,.55,-.3,0],3));return g})();

// ---------------- декорации ----------------
// back — висит в небе перед героем, floor — стоит вокруг центра арены; tick(t,k): t время, k раскрытие 0..1
const BUILD={
 stop(back,floor,c){const dark=basic(0x140a04),gold=basic(c),face=G_(back);M(face,circ,clear(0x0c0603,.82),0,0,-.1,6);M(face,ring(5.7,6.15),gold);M(face,ring(4.5,4.62),gold);M(face,ring(6.5,6.6),light(c,.5));
  for(let i=0;i<60;i++){const a_=i/60*6.2832,big=i%5===0,q=M(face,box,big?basic(0xfff0d0):gold,Math.sin(a_)*5.2,Math.cos(a_)*5.2,0,big?.22:.07,big?.85:.35,.05);q.rotation.z=-a_}
  const hand=(len,w,col)=>{const p=G_(face,0,0,.2);M(p,box,basic(col),0,len/2-.4,0,w,len,.1);M(p,cone,basic(col),0,len-.3,0,w*2.4,.9,.1);return p},h1=hand(3.3,.3,0xffd890),h2=hand(4.9,.16,0xffffff),h3=hand(5.3,.05,0xff3040);M(face,circ,gold,0,0,.3,.45);
  const gears=[[-7.6,-2.2,2.3],[7.4,1.8,1.8],[6.2,-4.2,1.2]].map(([x,y,r])=>{const g=G_(back,x,y,-.6);M(g,torus(r*.8,r*.14,36),dark);M(g,ring(r*.93,r*.98,36),gold);for(let i=0;i<12;i++){const a_=i/12*6.2832,q=M(g,box,dark,Math.sin(a_)*r,Math.cos(a_)*r,0,r*.24,r*.3,.2);q.rotation.z=-a_}for(let i=0;i<3;i++)M(g,box,gold,0,0,.05,r*1.6,.08,.05).rotation.z=i*1.047;return g});
  return(t,k)=>{const spin=(1-k)*18;h1.rotation.z=-spin*.5-.9;h2.rotation.z=-spin*2+1.05;h3.rotation.z=-Math.floor(t)*.2*(k>=1?0:1)-spin*4;gears.forEach((g,i)=>g.rotation.z=(i%2?-1:1)*(spin+t*.05))}},
 blood(back,floor,c){M(back,circ,basic(0x050002),0,0,.1,4.2);M(back,ring(4.2,4.45),basic(0xff3040),0,0,.12);const cor=glow(22,{color:0xff1020,opacity:.55});back.add(cor);
  const rays=G_(back,0,0,-.2);for(let i=0;i<28;i++){const a_=i/28*6.2832,l=i%2?3.4:1.8,q=M(rays,cone,light(0xc00818,.7),Math.sin(a_)*(4.4+l/2),Math.cos(a_)*(4.4+l/2),0,.34,l,.05);q.rotation.z=-a_}
  const drips=Array.from({length:14},(_,i)=>{const x=-3.6+i*.55,y=-Math.sqrt(Math.max(0,17.6-x*x));return{q:M(back,box,basic(0x8a0210),x,y,.05,.14,1,.05),y,p:Math.random()*6}});
  const spikes=Array.from({length:30},(_,i)=>{const a_=i/30*6.2832,r=11+(i%3)*1.4,h=2+(i*7%5)*.8,q=M(floor,cone,basic(i%3?0x3a0008:0x8a0414),Math.sin(a_)*r,0,Math.cos(a_)*r,.9,h,.9);q.rotation.set(-Math.cos(a_)*.28,0,Math.sin(a_)*.28);return{q,h,d:i/30}});
  return(t,k)=>{rays.rotation.z=t*.09;cor.scale.setScalar(22+Math.sin(t*3)*2);for(const d of drips){const l=((t*.7+d.p)%2);d.q.scale.y=.2+l*1.6;d.q.position.y=d.y-d.q.scale.y/2}
   for(const s of spikes){const u=clamp(k*1.8-s.d*.8,0,1),e=1-Math.pow(1-u,3);s.q.position.y=-s.h/2+e*s.h+Math.sin(t*2+s.d*30)*.06}}},
 puppet(back,floor,c){const wood=basic(0x2a1406),skin=basic(0x0e0604),gold=basic(c),hands=[-1,1].map(s=>{const g=G_(back,s*5.4,1,0);M(g,box,skin,0,0,0,2.4,2.1,.8);M(g,box,skin,s*.2,2.2,0,1.5,2.6,.7);M(g,torus(.9,.12,24),gold,0,1.2,.1).rotation.x=Math.PI/2;
   const fingers=Array.from({length:4},(_,i)=>{const a_=G_(g,-.9+i*.6,-1,0);M(a_,box,skin,0,-.65,0,.46,1.4,.5);const b_=G_(a_,0,-1.35,0);M(b_,box,skin,0,-.6,0,.38,1.25,.42);M(b_,ball,gold,0,0,0,.24);M(b_,box,light(0xffe090,.55),0,-6.6,0,.035,11,.035);return[a_,b_]});
   const cross=G_(g,0,4.1,0);M(cross,box,wood,0,0,0,4,.32,.32);M(cross,box,wood,0,0,0,.32,.32,2.6);for(const x of[-1.9,1.9])M(cross,box,light(0xffe090,.45),x,-2,0,.03,4,.03);return{g,fingers,cross,s}});
  const curtain=Array.from({length:18},(_,i)=>{const x=-13+i*1.53;return Math.abs(x)<8?null:M(back,cone,basic(i%2?0x3a040a:0x5a0812),x,-1,-1.5,2.2,17,.5)});
  return(t,k)=>{for(const h of hands){h.g.position.y=1+(1-k)*14+Math.sin(t*1.4+h.s)*.45;h.cross.rotation.y=Math.sin(t*.9+h.s)*.5;h.g.rotation.z=h.s*Math.sin(t*1.1)*.09;h.fingers.forEach(([a_,b_],i)=>{const w=Math.sin(t*3.4+i*.9+h.s)*.3;a_.rotation.x=w;b_.rotation.x=.4+w})}}},
 mirror(back,floor,c){const core=glow(9,{color:0xd8f4ff,opacity:.8});back.add(core);M(back,ring(2.2,2.32),light(0xffffff,.8));
  const shards=Array.from({length:70},(_,i)=>{const q=M(back,tri,light(i%3?c:0xffffff,i%4?.34:.7));return{q,r:2.6+(i%7)*1.05,a:i*2.39,s:.4+(i*13%9)*.12,w:(i%2?1:-1)*(.12+(i%5)*.05)}});
  const frames=[0,1,2].map(i=>M(back,torus(3.4+i*2.3,.07,6),basic(i%2?0xffffff:c)));
  const pillars=Array.from({length:12},(_,i)=>{const a_=i/12*6.2832,g=G_(floor,Math.sin(a_)*13,0,Math.cos(a_)*13);const q=M(g,new THREE.OctahedronGeometry(1,0),light(c,.3),0,2,0,.6,3.2,.6);M(g,new THREE.OctahedronGeometry(1,0),light(0xffffff,.55),0,2,0,.18,2.4,.18);return g});
  return(t,k)=>{for(const s of shards){const a_=s.a+t*s.w+(1-k)*5,r=s.r*(.2+k*.8)+(1-k)*14;s.q.position.set(Math.cos(a_)*r,Math.sin(a_)*r*.62,Math.sin(a_*2+t)*.8);s.q.rotation.set(t*s.w*6,t*s.w*4,a_);s.q.scale.setScalar(s.s)}
   frames.forEach((f,i)=>{f.rotation.z=(i%2?-1:1)*t*.25+i;f.scale.setScalar(k)});pillars.forEach((g,i)=>{g.position.y=-7*(1-clamp(k*1.6-i*.04,0,1))+Math.sin(t*1.7+i)*.25;g.rotation.y=t*.4})}},
 shrine(back,floor,c){const red=basic(0x8a100a),black=basic(0x0c0404),gold=basic(0xd8a040);
  const moon=glow(20,{color:0xff3018,opacity:.45});back.add(moon);M(back,ring(5.2,5.5),light(0xff5030,.9));M(back,ring(6.1,6.18),light(0xffb080,.7));
  const cuts=Array.from({length:7},(_,i)=>{const q=M(back,box,light(i%2?0xffffff:0xff3020,.95),rnd(4,-4),rnd(3,-3),.3,.01,.1,.02);q.rotation.z=rnd(1.4,-1.4);return{q,p:i*.37}});
  const gates=Array.from({length:12},(_,i)=>{const a_=i/12*6.2832,g=G_(floor,Math.sin(a_)*12.6,0,Math.cos(a_)*12.6);g.rotation.y=a_;for(const s of[-1,1])M(g,new THREE.CylinderGeometry(.17,.22,4.6,7),red,s*1.3,2.3,0);M(g,box,black,0,4.75,0,4,.26,.42);M(g,box,red,0,4.45,0,3.5,.24,.3);M(g,box,red,0,3.6,0,2.9,.2,.24);M(g,box,gold,0,4,.02,.32,.6,.1);return g});
  const lamps=Array.from({length:18},(_,i)=>{const g=G_(floor);M(g,box,basic(0xffa040),0,0,0,.28,.36,.28);M(g,box,black,0,.22,0,.36,.07,.36);const l=glow(1.5,{color:0xff6020,opacity:.6});g.add(l);return{g,a:i*2.39,r:4+(i%6)*1.5,h:2.4+(i%5)*.7}});
  return(t,k)=>{gates.forEach((g,i)=>g.position.y=-6*(1-clamp(k*1.7-i*.06,0,1)));for(const l of lamps){const a_=l.a+t*.12;l.g.position.set(Math.sin(a_)*l.r,l.h*k+Math.sin(t*2+l.a)*.3,Math.cos(a_)*l.r);l.g.scale.setScalar(k)}
   for(const s of cuts){const u=(t*1.3+s.p)%1.9;s.q.visible=u<.34&&k>.7;s.q.scale.x=Math.min(1,u*9)*11;s.q.scale.y=.14*(1-u*2.6)}}},
 shadows(back,floor,c){const ink=basic(0x04010a),edge=light(c,.35),head=G_(back,0,-1.4,0);
  const solid=(g,x,y,z,sx,sy,sz,rz=0,p=head)=>{const q=M(p,g,ink,x,y,z,sx,sy,sz);q.rotation.z=rz;const o=M(p,g,edge,x,y,z-.15,sx*1.09,sy*1.09,sz*1.09);o.rotation.z=rz;return q};
  solid(ball,0,1.4,0,3.4,3,2);for(const s of[-1,1]){solid(cone,s*2.5,4.5,-.2,2,3.8,1,-s*.34);solid(cone,s*3.4,.4,-.2,1.6,3,1,s*1.9)}solid(box,0,.1,1.2,2.6,1.7,2);solid(ball,0,.5,2.3,.6,.42,.5);
  const jaw=G_(head,0,-.7,.8);solid(box,0,-.9,.5,2.2,.7,1.7,0,jaw);for(let i=0;i<6;i++){const x=-1+i*.4;M(head,cone,basic(0xe8e0ff),x,-.95,2.15,.24,.7,.2).rotation.z=Math.PI;M(jaw,cone,basic(0xe8e0ff),x+.1,-.35,1.35,.2,.55,.2)}
  const eyes=[-1,1].map(s=>{const e=M(head,box,basic(0xff2848),s*1.35,2,1.95,1.1,.28,.1);e.rotation.z=s*.32;const l=glow(3.4,{color:0xff2040,opacity:.85});l.position.set(s*1.35,2,2.2);head.add(l);return[e,l]});
  const arms=Array.from({length:16},(_,i)=>{const a_=i/16*6.2832,g=G_(floor,Math.sin(a_)*12,0,Math.cos(a_)*12),seg=[];let p=g;for(let j=0;j<6;j++){const n=G_(p,0,j?.95:0,0);M(n,box,ink,0,.5,0,.55-j*.075,1.1,.55-j*.075);M(n,box,edge,0,.5,-.05,.62-j*.08,1,.2);seg.push(n);p=n}return{g,seg,i}});
  return(t,k)=>{head.scale.setScalar(.3+k*.95);head.position.y=-9*(1-k)-1.4+Math.sin(t*1.3)*.3;jaw.rotation.x=.18+Math.max(0,Math.sin(t*1.7))*.4+(k<1?.5:0);for(const[e,l]of eyes){e.scale.y=Math.max(.03,clamp(k*3-2,0,1))*.28;l.material.opacity=.85*clamp(k*3-2,0,1)}
   for(const a_ of arms){a_.g.position.y=-6*(1-clamp(k*1.6-a_.i*.04,0,1));a_.seg.forEach((n,j)=>{n.rotation.x=Math.sin(t*2+a_.i+j*.7)*.2;n.rotation.z=Math.cos(t*1.6+a_.i*2+j*.6)*.2})}}},
 future(back,floor,c){const rings=[6.2,4.9,3.6].map((r,i)=>{const g=G_(back);M(g,torus(r,.09,72),basic(i===1?0xffffff:c));for(let j=0;j<24;j++){const a_=j/24*6.2832,q=M(g,box,light(c,.8),Math.cos(a_)*r,Math.sin(a_)*r,0,j%6?.28:.7,.07,.07);q.rotation.z=a_}return g});
  const iris=G_(back);M(iris,circ,clear(0x04201a,.9),0,0,-.1,2.4);M(iris,ring(1.7,2.2),light(c,.8));M(iris,ring(.9,1,6),basic(0xffffff));const pupil=M(iris,circ,basic(0x000000),0,0,.05,.75),spark=glow(3,{color:0xe0fff4,opacity:.9});spark.position.set(.5,.5,.2);iris.add(spark);
  const lines=Array.from({length:4},(_,i)=>M(floor,ring(3+i*3.2,3.08+i*3.2,6),light(c,.55),0,.12+i*.004,0));for(const l of lines)l.rotation.x=-Math.PI/2;
  const bits=Array.from({length:40},(_,i)=>({q:M(floor,box,light(i%3?c:0xffffff,.7)),a:i*2.39,r:5+(i%8),p:Math.random()*6}));
  return(t,k)=>{rings.forEach((g,i)=>{g.rotation.set(Math.sin(t*.7+i*2)*(.5+i*.25)+(1-k)*6,Math.cos(t*.5+i)*(.6+i*.2)+(1-k)*4,t*(i%2?-.4:.3));g.scale.setScalar(k)});iris.scale.set(k,k*(Math.abs(t%3.6-3.4)<.09?.1:1),1);pupil.position.x=Math.sin(t*.8)*.5;
   lines.forEach((l,i)=>{l.rotation.z=(i%2?-1:1)*t*.2;l.scale.setScalar(k)});for(const b_ of bits){const y=(t*.9+b_.p)%6;b_.q.position.set(Math.sin(b_.a)*b_.r,6-y,Math.cos(b_.a)*b_.r);b_.q.scale.set(.05,.35*k,.05)}}},
 grave(back,floor,c){const moon=M(back,circ,basic(0xf0e4d8),0,.5,-.3,4);M(back,circ,basic(0x1a0810),1.5,1.4,-.25,3.6);const halo=glow(20,{color:0xd01830,opacity:.45});halo.position.z=-.6;back.add(halo);
  const n=26,steel=basic(0xbfc4d4,{side:THREE.DoubleSide}),crown=new THREE.InstancedMesh(SWORDS.bladeG,steel,n),hilts=new THREE.InstancedMesh(box,basic(0x14080c),n*2),o=new THREE.Object3D;crown.frustumCulled=hilts.frustumCulled=false;floor.add(crown,hilts);
  const cross=Array.from({length:22},(_,i)=>{const a_=i/22*6.2832,r=13+(i%3),g=G_(floor,Math.sin(a_)*r,0,Math.cos(a_)*r);g.rotation.set(rnd(.16,-.16),a_,rnd(.2,-.2));const h=1.6+(i*5%4)*.4;M(g,box,basic(0x0c080e),0,h/2,0,.22,h,.14);M(g,box,basic(0x0c080e),0,h*.74,0,h*.55,.18,.14);return g});
  return(t,k)=>{for(let i=0;i<n;i++){const a_=i/n*6.2832+t*.22,r=9.5+(1-k)*12,y=7.6+Math.sin(t*1.6+i*1.3)*.45+(1-k)*14;o.position.set(Math.sin(a_)*r,y,Math.cos(a_)*r);o.rotation.set(Math.PI/2,a_,0,'YXZ');o.scale.setScalar(2);o.updateMatrix();crown.setMatrixAt(i,o.matrix);
     for(let j=0;j<2;j++){o.position.y=y+(j?.45:-.15);o.scale.set(j?.1:.7,j?.6:.09,j?.1:.14);o.rotation.set(0,a_,0);o.updateMatrix();hilts.setMatrixAt(i*2+j,o.matrix)}}
   crown.instanceMatrix.needsUpdate=hilts.instanceMatrix.needsUpdate=true;moon.scale.setScalar(4*k+.01);cross.forEach((g,i)=>g.position.y=-4*(1-clamp(k*1.8-i*.03,0,1)))}}};

// неподвижные части декорации склеиваются по материалу — меньше вызовов отрисовки на телефоне
function squash(root,tick){const sig=()=>{const m=new Map();root.traverse(o=>{if(o.isMesh)m.set(o,[...o.position.toArray(),...o.scale.toArray(),o.rotation.x,o.rotation.y,o.rotation.z,o.visible].join())});return m};
 tick(.3,.25);const a_=sig();tick(2.17,.7);const b_=sig();tick(5.51,1);const c_=sig(),groups=[];root.traverse(o=>groups.push(o));
 for(const g of groups){const by=new Map();for(const q of g.children)if(q.isMesh&&!q.isInstancedMesh&&!q.children.length&&a_.get(q)===b_.get(q)&&b_.get(q)===c_.get(q)){if(!by.has(q.material))by.set(q.material,[]);by.get(q.material).push(q)}
  for(const[mat,list]of by){if(list.length<2)continue;const pts=[];for(const q of list){q.updateMatrix();const geo=(q.geometry.index?q.geometry.toNonIndexed():q.geometry.clone()).applyMatrix4(q.matrix);pts.push(geo.attributes.position.array);geo.dispose();g.remove(q)}
   const all=new Float32Array(pts.reduce((n,x)=>n+x.length,0));let at=0;for(const x of pts){all.set(x,at);at+=x.length}const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(all,3));M(g,geo,mat)}}}
const made={};let cur=null;
function get(k){if(made[k])return made[k];const root=new THREE.Group(),back=G_(root),floor=G_(root),c=hex(DOMAIN.LIST[k].c);const tick=BUILD[k](back,floor,c);squash(root,tick);root.visible=false;scene.add(root);return made[k]={root,back,floor,tick}}
function show(k){const d=get(k),an=S.cast0||0;d.root.position.set(pos.x,0,pos.z);d.back.position.set(Math.sin(an)*14.5,8.6,Math.cos(an)*14.5);d.back.rotation.y=an+Math.PI;d.root.visible=true;cur={k,d,t:0,out:0}}
function hide(){if(cur){cur.d.root.visible=false;cur=null}}

// ---------------- общее: круг печатей, стягивающийся свет, взрыв купола ----------------
const rune=(()=>{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.strokeStyle=x.fillStyle='#fff';x.translate(256,256);
 for(const[r,w]of[[246,7],[228,2],[170,3],[160,1],[84,4]]){x.lineWidth=w;x.beginPath();x.arc(0,0,r,0,7);x.stroke()}
 for(let i=0;i<24;i++){x.save();x.rotate(i/24*6.2832);x.translate(0,-199);x.lineWidth=4;x.beginPath();for(let j=0;j<4;j++){x.moveTo((i*7+j*11)%23-11,(j*13+i*3)%37-19);x.lineTo((i*5+j*17)%23-11,(j*19+i*11)%37-19)}x.stroke();x.restore()}
 x.lineWidth=2;for(let s=0;s<2;s++){x.beginPath();for(let i=0;i<=6;i++){const a_=i/6*6.2832*2+s*3.1416/3;x[i?'lineTo':'moveTo'](Math.sin(a_)*158,Math.cos(a_)*158)}x.stroke()}return new THREE.CanvasTexture(c)})();
const fx=new THREE.Group();scene.add(fx);
const plane=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
const sigil=M(fx,plane,light(0xffffff,1,{map:rune}),0,.09,0),sigil2=M(fx,plane,light(0xffffff,.6,{map:rune}),0,.11,0),edge=M(fx,plane,light(0xffffff,0,{map:rune}),0,.07,0);
const domeM=light(0xffffff,0),dome_=M(fx,new THREE.SphereGeometry(1,32,12,0,6.2832,0,Math.PI/2),domeM),dome2M=light(0x000000,0,{blending:THREE.NormalBlending}),dome2=M(fx,dome_.geometry,dome2M);
const pillarM=light(0xffffff,0),pillarG=new THREE.CylinderGeometry(1,1,1,20,1,true),pillar_=M(fx,pillarG,pillarM),core=M(fx,pillarG,light(0xffffff,0));
const SN=56,streaks=new THREE.InstancedMesh(box,light(0xffffff,.9),SN),so=new THREE.Object3D,seeds=Array.from({length:SN},(_,i)=>({a:i*2.39,e:rnd(1.2,-.15),p:Math.random()}));streaks.frustumCulled=false;fx.add(streaks);
for(const q of[sigil,sigil2,edge,dome_,dome2,pillar_,core,streaks])q.visible=false;
const bars=document.createElement('div');bars.id='bars';bars.innerHTML='<i></i><i></i><u></u>';document.body.append(bars);
const lines=bars.lastChild;
let burstT=9,burstAt=new V3,was=false,clock=0;
function burstNow(p,c,big=1){burstT=0;burstAt.copy(p);domeM.color.setHex(c);pillarM.color.setHex(c);
 shock(a.set(p.x,.1,p.z),c,26*big,.8,true);shock(a.set(p.x,.12,p.z),0xffffff,15*big,.45,true);burst(a.set(p.x,.5,p.z),34,c,11,.16);burst(a.set(p.x,.3,p.z),20,0x100608,8,.2);S.shake=Math.max(S.shake,1);buzz([90,40,200]);
 lines.style.setProperty('--c','#'+c.toString(16).padStart(6,'0'));lines.className='';lines.offsetWidth;lines.className='go'}
function burstTick(dt){burstT+=dt;const k=burstT/.8,on=k<1;dome_.visible=dome2.visible=on;pillar_.visible=core.visible=burstT<.9;
 if(on){const e=1-Math.pow(1-k,4);dome_.position.set(burstAt.x,0,burstAt.z);dome2.position.copy(dome_.position);dome_.scale.setScalar(1+e*23);dome2.scale.setScalar(1+Math.max(0,e-.12)*23);domeM.opacity=.36*(1-k);dome2M.opacity=.45*(1-k)*Math.min(1,k*5)}
 if(pillar_.visible){const u=burstT/.9,w=(1-u)*(1-u);pillar_.position.set(burstAt.x,20,burstAt.z);core.position.copy(pillar_.position);pillar_.scale.set(.15+w*1.6,40,.15+w*1.6);core.scale.set(w*.3+.02,40,w*.3+.02);pillarM.opacity=.28*(1-u);core.material.opacity=.8*(1-u)}}

function stageTick(dt){
 const live=S.mode==='play'||S.mode==='pause';if(!live||S.mode==='pause'){if(!live){hide();bars.className='';for(const q of fx.children)q.visible=false;burstT=9;was=false}return}
 clock+=dt;const casting=S.castT>0&&!S.clash,t=casting?DCAST-S.castT:0,on=!S.clash&&(S.domain>0?'stop':S.dom2?.k),k=casting?S.kind||'stop':on;
 bars.className=casting?'on':'';
 const c=k&&DOMAIN.LIST[k]?hex(DOMAIN.LIST[k].c):0xffffff;
 // круг печатей под ногами и свет, стягивающийся в руки
 sigil.visible=sigil2.visible=casting;streaks.visible=casting&&t<.95;
 if(casting){const grow=1-Math.pow(1-clamp(t/.6,0,1),3),after=clamp((t-.95)/.6,0,1),size=grow*(5.5+after*11);sigil.material.color.setHex(c);sigil2.material.color.setHex(0xffffff);
  sigil.position.set(pos.x,.09,pos.z);sigil2.position.set(pos.x,.11,pos.z);sigil.scale.set(size,1,size);sigil2.scale.set(size*.55,1,size*.55);sigil.rotation.y=clock*1.6;sigil2.rotation.y=-clock*3;sigil.material.opacity=1-after*.75;sigil2.material.opacity=.7*(1-after);
  if(streaks.visible){streaks.material.color.setHex(c);for(let i=0;i<SN;i++){const s=seeds[i],u=(s.p+t*(1.4+t*1.8))%1,r=(1-u)*6+.25;so.position.set(pos.x+Math.cos(s.a)*Math.cos(s.e)*r,pos.y+1.35+Math.sin(s.e)*r,pos.z+Math.sin(s.a)*Math.cos(s.e)*r);so.lookAt(pos.x,pos.y+1.35,pos.z);so.scale.set(.025,.025,.15+u*.9);so.updateMatrix();streaks.setMatrixAt(i,so.matrix)}streaks.instanceMatrix.needsUpdate=true}
  if(t>=.95&&!was){was=true;burstNow(pos,c)}}else was=false;
 // декорация территории
 const want=casting?(t>=.95?k:null):on;
 if(want&&BUILD[want]&&cur?.k!==want){hide();show(want);if(!casting)cur.t=2}
 if(cur){cur.t+=dt;if(want===cur.k){cur.out=0}else cur.out+=dt;const open=clamp(cur.t/1.3,0,1),e=1-Math.pow(1-open,3),gone=clamp(cur.out/.6,0,1);
  cur.d.root.scale.set(1,1-gone,1);cur.d.back.scale.setScalar(Math.max(.01,(.2+e*.8)*(1-gone)));cur.d.tick(clock,e*(1-gone*.6));if(gone>=1)hide()}
 // печать по краю арены, пока территория стоит
 edge.visible=!!on&&!casting;if(edge.visible){edge.material.color.setHex(c);edge.material.opacity=.3+Math.sin(clock*2.4)*.08;const r=S.dom2?S.dom2.root.position:pos;edge.position.set(r.x,.07,r.z);edge.scale.set(29,1,29);edge.rotation.y=clock*.12}
 burstTick(dt)}
const fxPrev=fxTick;fxTick=function(dt){fxPrev(dt);stageTick(Math.min(.05,S.stop>0?dt*20:dt))};
// боссы раскрываются тем же взрывом своего цвета
const bossPrev=bossDomain;bossDomain=function(e){const had=S.bossDom>0;bossPrev(e);const q=S.bossE;if(!had&&q&&foes.includes(q)&&typeof BOSS!=='undefined'&&BOSS[q.kind])burstNow(q.m.g.position,hex(BOSS[q.kind].c),.8)};
const clearPrev=resetCombat;resetCombat=function(){hide();bars.className='';for(const q of fx.children)q.visible=false;burstT=9;was=false;clearPrev()};

// ---------------- новое раскрытие «Кладбища клинков» ----------------
const O=DOMAIN.op;
O.SC.grave={init(o){const[f,g]=O.F(),add=m=>{m.userData.noflash=true;O.root.add(m);return m};
  o.cracks=Array.from({length:18},(_,i)=>{const p=new THREE.Group(),an=i/18*6.2832+rnd(.15,-.15);let x=0,z=0,d=an;for(let j=0;j<6;j++){d=an+rnd(.55,-.55);const l=rnd(2.6,1.6),q=M(p,box,basic(j<2?0xff6a50:0xd01020),x+Math.sin(d)*l/2,0,z+Math.cos(d)*l/2,.16-j*.02,.03,l);q.rotation.y=d;x+=Math.sin(d)*l;z+=Math.cos(d)*l}p.position.y=.14;add(p);return p});
  const n=lite()?44:80;o.n=n;o.bl=add(new THREE.InstancedMesh(SWORDS.bladeG,basic(0xd8dce8,{side:THREE.DoubleSide}),n));o.gd=add(new THREE.InstancedMesh(box,basic(0x1a0a10),n*2));o.bl.frustumCulled=o.gd.frustumCulled=false;o.d=new THREE.Object3D;
  o.sw=Array.from({length:n},(_,i)=>{const r=2.6+i/n*11,an=i*2.39;return{x:Math.sin(an)*r,z:Math.cos(an)*r,at:.14+i/n*.5,s:rnd(1.6,1),tx:rnd(.22,-.22),ry:rnd(6.3)}});
  o.big=SWORDS.blade(0xff2038,false);o.big.scale.setScalar(8);o.big.rotation.set(Math.PI/2,S.cast0,0,'YXZ');o.big.position.set(-f*5,40,-g*5);add(o.big);o.glow=add(glow(1,{color:0xff2038,opacity:.8}));o.glow.position.set(0,1.3,0)},
 tick(o,u,dt){const[f,g]=O.F(),d=o.d;o.cracks.forEach((p,i)=>p.scale.setScalar(Math.max(.01,sm01(clamp((u-i*.004)/.22,0,1)))));o.glow.scale.setScalar(u<.3?u*22:Math.max(.1,6.6-(u-.3)*14));
  o.sw.forEach((s,i)=>{const q=clamp((u-s.at)/.12,0,1),e=1-Math.pow(1-q,3),h=1.25*s.s,y=-h+e*h*1.95+Math.sin(q*Math.PI)*.7;
   d.position.set(s.x,y,s.z);d.rotation.set(Math.PI/2+s.tx,s.ry,0,'YXZ');d.scale.setScalar(s.s);d.updateMatrix();o.bl.setMatrixAt(i,d.matrix);
   for(let j=0;j<2;j++){d.position.set(s.x,y+(j?.22:-.09)*s.s,s.z);d.rotation.set(0,s.ry,0);d.scale.set((j?.07:.45)*s.s,(j?.42:.07)*s.s,(j?.07:.1)*s.s);d.updateMatrix();o.gd.setMatrixAt(i*2+j,d.matrix)}
   if(q>0&&!s.in){s.in=1;if(i%3===0){burst(O.P(s.x,.2,s.z),5,0x2a1c22,5,.12);S.shake=Math.max(S.shake,.3)}if(i%9===0)SFX.block()}});
  o.bl.instanceMatrix.needsUpdate=o.gd.instanceMatrix.needsUpdate=true;
  const k=clamp((u-.56)/.16,0,1);o.big.position.y=40-k*k*30.5;
  if(k>=1&&!o.boom){o.boom=true;const p=O.P(-f*5,.15,-g*5);O.thud(p,0xffffff,18);shock(p,0xff2038,28,.9,true);burst(O.P(-f*5,.6,-g*5),50,0x8a0410,13,.18);S.shake=1.5;SFX.boom();SFX.gong();buzz([60,30,220]);const fl=$('flash');fl.style.transition='none';fl.style.opacity=.5;fl.offsetWidth;fl.style.transition='opacity .45s';fl.style.opacity=0}},
 // сначала от самой земли снизу вверх, потом облёт и отъезд за спину
 cam(u){const k=sm01(u);O.view(.9-k*1.5,3.2+k*5,.35+k*k*4.2,1.7+Math.sin(u*Math.PI)*1.6,58+k*10,-.16*(1-k))}};
window.STAGE={BUILD,show,hide,get cur(){return cur},burst:burstNow};

const css=document.createElement('style');css.textContent=`
#bars{position:fixed;inset:0;pointer-events:none;z-index:3;overflow:hidden}
#bars i{position:absolute;left:-2%;right:-2%;height:9vh;background:#000;transition:transform .25s ease-out}
#bars i:nth-child(1){top:0;transform:translateY(-105%)}#bars i:nth-child(2){bottom:0;transform:translateY(105%)}
#bars.on i{transform:none}
#bars u{position:absolute;inset:-30%;opacity:0;background:repeating-conic-gradient(from 3deg at 50% 50%,transparent 0 4deg,var(--c,#fff) 4.4deg,transparent 5.2deg 11deg);-webkit-mask:radial-gradient(circle,transparent 22%,#000 52%);mask:radial-gradient(circle,transparent 22%,#000 52%)}
#bars u.go{animation:speed .6s ease-out}
@keyframes speed{0%{opacity:.85;transform:scale(.7)}100%{opacity:0;transform:scale(1.35)}}
#cast:not([hidden]) b{display:inline-block;animation:slam .55s cubic-bezier(.2,1.6,.4,1) both .12s}
#cast:not([hidden]) small{display:inline-block;animation:slide .4s ease-out both}
@keyframes slam{0%{opacity:0;transform:scale(3.2) skewX(-14deg);letter-spacing:.5em}100%{opacity:1;transform:scale(1) skewX(0)}}
@keyframes slide{0%{opacity:0;transform:translateX(-60px)}100%{opacity:1;transform:none}}`;document.head.append(css);
})();
