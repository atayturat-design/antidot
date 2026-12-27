// Окружение: мусор, кровь, тела, провода, вывески, окна, огонь и дым, туман, пепел, крысы, птицы, небо и дальний план.
// Всё чисто декоративное: ни SOL, ни поиск пути не трогаются. Статика склеена по кускам, живое — инстансы и точки.
(()=>{
const TAU=Math.PI*2,HP=Math.PI/2;
let R_=1;const seed_=s=>R_=(s*9973)%2147483647||1,r=()=>(R_=R_*16807%2147483647)/2147483647,rr=(a,b)=>a+r()*(b-a),pick=a=>a[r()*a.length|0];
const lite=()=>true;

// ---- что где ----
const CFG={
 forest:{sky:'forest',part:'leaf',fogp:.13,birds:10,crows:5,rats:0,stars:1,clouds:.3},
 city:{sky:'city',part:'ash',fogp:.06,birds:12,crows:6,rats:8,stars:.35,clouds:.45},
 metro:{sky:'',part:'dust',fogp:.08,birds:0,crows:0,rats:14,stars:0,clouds:0,indoor:6.4},
 hospital:{sky:'city',part:'dust',fogp:.1,birds:6,crows:3,rats:9,stars:.8,clouds:.35},
 bridge:{sky:'city',part:'ash',fogp:.2,birds:16,crows:7,rats:0,stars:.6,clouds:.45},
 lab:{sky:'plant',part:'ash',fogp:.07,birds:6,crows:2,rats:6,stars:.3,clouds:.4},
 archive:{sky:'',part:'paper',fogp:.07,birds:0,crows:0,rats:10,stars:0,clouds:0,indoor:5.75},
 burn:{sky:'burn',part:'cinder',fogp:.05,birds:8,crows:0,rats:6,stars:0,clouds:.6},
 home:{sky:'forest',part:'leaf',fogp:.12,birds:14,crows:6,rats:0,stars:.45,clouds:.35}};

// ---- общие формы и материалы ----
const BASE={box:cube,cyl:new THREE.CylinderGeometry(1,1,1,7,1),ball:new THREE.IcosahedronGeometry(1,0),cone:new THREE.ConeGeometry(1,1,5,1),tube:new THREE.CylinderGeometry(1,1,1,8,1,true),ring:new THREE.TorusGeometry(1,.28,5,10)};
for(const k in BASE){const g=BASE[k].index?BASE[k].toNonIndexed():BASE[k];BASE[k]={p:g.attributes.position.array,n:g.attributes.normal.array}}
const solidM=mat(0xffffff,.07,{vertexColors:true}),flatM=new THREE.MeshBasicMaterial({vertexColors:true}),lineM=new THREE.LineBasicMaterial({color:0x050607});

// атлас пятен: брызги, лужа, волочение, ладонь / грязь, следы, трещины, вода
const decalTex=(()=>{const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');seed_(7);
 const dot=(a,b,q)=>{x.beginPath();x.arc(a,b,q,0,TAU);x.fill()};x.fillStyle=x.strokeStyle='#fff';x.lineCap='round';
 const cell=(i,f)=>{x.save();x.translate((i%4)*256+128,(i/4|0)*256+128);f();x.restore()};
 cell(0,()=>{dot(0,0,34);for(let i=0;i<26;i++){const a=r()*TAU,d=rr(20,112),q=rr(2,13)*(1-d/150);dot(Math.cos(a)*d,Math.sin(a)*d,q);if(i%3===0){x.lineWidth=q*.8;x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(a)*d,Math.sin(a)*d);x.stroke()}}});
 cell(1,()=>{dot(0,0,62);for(let i=0;i<15;i++){const a=i/15*TAU;dot(Math.cos(a)*rr(40,70),Math.sin(a)*rr(40,70),rr(18,38))}for(let i=0;i<10;i++)dot(rr(-115,115),rr(-115,115),rr(2,8))});
 cell(2,()=>{for(let j=0;j<9;j++){x.globalAlpha=rr(.4,.95);x.lineWidth=rr(4,16);const o=rr(-30,30);x.beginPath();x.moveTo(-122+rr(0,30),o*1.3);x.bezierCurveTo(-40,o+rr(-16,16),40,o+rr(-16,16),122-rr(0,60),o*.6);x.stroke()}x.globalAlpha=1;dot(-92,0,32)});
 cell(3,()=>{x.beginPath();x.ellipse(0,26,34,40,0,0,TAU);x.fill();for(let i=0;i<5;i++){const a=-2.55+i*.45+(i?0:-.35),l=i?rr(62,86):50;x.lineWidth=17;x.beginPath();x.moveTo(Math.cos(a)*26,22+Math.sin(a)*30);x.lineTo(Math.cos(a)*l,18+Math.sin(a)*l);x.stroke()}x.globalAlpha=.55;for(let i=0;i<5;i++){x.lineWidth=rr(5,11);const u=rr(-26,26);x.beginPath();x.moveTo(u,50);x.lineTo(u+rr(-5,5),rr(84,124));x.stroke()}});
 cell(4,()=>{const g=x.createRadialGradient(0,0,8,0,0,126);g.addColorStop(0,'rgba(255,255,255,.75)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;dot(0,0,126);x.fillStyle='#fff';for(let i=0;i<70;i++){x.globalAlpha=rr(.08,.26);const a=r()*TAU,d=r()*88;dot(Math.cos(a)*d,Math.sin(a)*d,rr(2,7))}x.globalAlpha=1});
 cell(5,()=>{for(let i=0;i<5;i++){const u=-100+i*50,v=i%2?22:-22;x.beginPath();x.ellipse(u,v,19,11,0,0,TAU);x.fill();dot(u-27,v,7)}});
 cell(6,()=>{for(let i=0;i<7;i++){let a=r()*TAU,u=0,v=0;x.lineWidth=5;x.beginPath();x.moveTo(0,0);for(let k=0;k<6;k++){a+=rr(-.7,.7);u+=Math.cos(a)*20;v+=Math.sin(a)*20;x.lineTo(u,v)}x.stroke()}});
 cell(7,()=>{x.globalAlpha=.85;x.beginPath();x.ellipse(0,0,112,76,0,0,TAU);x.fill();dot(46,32,52);dot(-58,-22,46);x.globalAlpha=1;x.lineWidth=3;x.beginPath();x.ellipse(-20,-6,50,30,0,3.4,5.2);x.stroke()});
 const t=new THREE.CanvasTexture(c);t.anisotropy=2;return t})();
const decalM=new THREE.MeshBasicMaterial({map:decalTex,vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4});

// атлас надписей: 2 столбца по 8 строк; [текст, цвет букв, фон или 0 (надпись краской)]
const SIGNS=[
 ['АПТЕКА','#d8ffe0','#10402c'],['ПРОДУКТЫ 24','#ffe8b0','#5a2410'],['КАРАНТИН','#141008','#d8a818'],['НЕ ВХОДИТЬ','#ffffff','#7a0c12'],
 ['ОНИ СЛЫШАТ','#a40c14',0],['СПАСИТЕ НАС','#d8d0c0',0],['НЕ ОТКРЫВАЙ','#a40c14',0],['БОЛЬНИЦА →','#eaf2ff','#14305a'],
 ['ГОСТИНИЦА','#ff5868','#180a12'],['МЕТРО','#ff4a40','#12141a'],['ВЫХОД','#dfffe4','#0c4a24'],['БИООПАСНОСТЬ','#141008','#d8a818'],
 ['АРХИВ №17','#22343a','#cfd8d4'],['ОЗЕРО 2 км','#eef4ff','#16406a'],['ЗДЕСЬ ЖИВЫЕ','#d8d0c0',0],['ПРИВИВКИ — ТУТ','#16303a','#c8d8d0']];
const signTex=(()=>{const c=document.createElement('canvas');c.width=1024;c.height=1024;const x=c.getContext('2d');seed_(11);x.textAlign='center';x.textBaseline='middle';
 SIGNS.forEach(([t,fg,bg],i)=>{const u=(i%2)*512,v=(i/2|0)*128;x.save();x.beginPath();x.rect(u,v,512,128);x.clip();
  if(bg){x.fillStyle=bg;x.fillRect(u+4,v+4,504,120);x.strokeStyle=fg;x.lineWidth=5;x.strokeRect(u+14,v+14,484,100);x.fillStyle='rgba(0,0,0,.35)';for(let k=0;k<50;k++){x.beginPath();x.arc(u+r()*512,v+r()*128,rr(1,9),0,TAU);x.fill()}
   // потёки ржавчины, болты, отбитый угол
   for(let k=0;k<12;k++){x.fillStyle='rgba(96,44,12,.34)';x.fillRect(u+rr(10,500),v+rr(4,60),rr(2,7),rr(16,64))}x.fillStyle='#15110d';for(const a of[30,482])for(const b of[28,100]){x.beginPath();x.arc(u+a,v+b,6,0,TAU);x.fill()}
   x.clearRect(u,v,4,128);const cu=r()<.5?4:508,k_=cu<200?1:-1;x.save();x.globalCompositeOperation='destination-out';x.beginPath();x.moveTo(u+cu,v+4);x.lineTo(u+cu+k_*rr(24,50),v+4);x.lineTo(u+cu,v+rr(26,48));x.fill();x.restore()}
  let s=78;x.font=`800 ${s}px Rubik,sans-serif`;const w=x.measureText(t).width;if(w>450)x.font=`800 ${s*450/w|0}px Rubik,sans-serif`;x.fillStyle=fg;x.fillText(t,u+256,v+66);
  if(!bg){for(let k=0;k<9;k++){const a=u+rr(60,450);x.fillRect(a,v+rr(70,96),rr(2,5),rr(10,34))}}x.restore()});
 const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t})();
const signM=new THREE.MeshBasicMaterial({map:signTex,transparent:true,alphaTest:.12,side:THREE.DoubleSide,color:0xc8c8c8}),neonM=new THREE.MeshBasicMaterial({map:signTex,transparent:true,alphaTest:.12,side:THREE.DoubleSide,fog:false});

// ---- сборщик статики ----
const _m=new THREE.Matrix4(),_p=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_v=new V3(),_s=new V3(),_n=new THREE.Matrix3(),_c=new THREE.Color();
class Build{constructor(){this.c={};this.parent=null}
 bin(kind,z){const k=kind+'|'+Math.floor(z/45);return this.c[k]||(this.c[k]={kind,p:[],n:[],col:[],uv:[]})}
 // форма, цвет, место, размеры, повороты; glow — без освещения
 add(shape,color,x,y,z,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0,glow=false){const b=BASE[shape];_m.compose(_v.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz,'YXZ')),_s.set(sx,sy,sz));if(this.parent)_m.premultiply(this.parent);_n.getNormalMatrix(_m);
  const B=this.bin(glow?'flat':'solid',_m.elements[14]);_c.setHex(color);for(let i=0;i<b.p.length;i+=3){_v.set(b.p[i],b.p[i+1],b.p[i+2]).applyMatrix4(_m);B.p.push(_v.x,_v.y,_v.z);_v.set(b.n[i],b.n[i+1],b.n[i+2]).applyMatrix3(_n).normalize();B.n.push(_v.x,_v.y,_v.z);B.col.push(_c.r,_c.g,_c.b)}return this}
 group(x,y,z,ry,f){const was=this.parent;this.parent=new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry,0)),new V3(1,1,1));if(was)this.parent.premultiply(was);f();this.parent=was}
 quad(kind,pts,uv,color){const z=pts[0].z,B=this.bin(kind,z);_c.setHex(color);for(const i of[0,1,2,0,2,3]){const p=pts[i];B.p.push(p.x,p.y,p.z);B.uv.push(...uv[i]);B.col.push(_c.r,_c.g,_c.b)}}
 // пятно на земле (cell из атласа)
 decal(cell,x,y,z,w,d,ry,color){const u=(cell%4)/4,v=cell<4?.5:0,c=Math.cos(ry),s=Math.sin(ry),P=(a,b)=>{const q=new V3(x+a*c+b*s,y,z-a*s+b*c);return this.parent?q.applyMatrix4(this.parent):q};
  this.quad('decal',[P(-w/2,d/2),P(w/2,d/2),P(w/2,-d/2),P(-w/2,-d/2)],[[u,v],[u+.25,v],[u+.25,v+.5],[u,v+.5]],color)}
 // пятно на стене, смотрит по ry
 wall(cell,x,y,z,w,h,ry,color,roll=0){const u=(cell%4)/4,v=cell<4?.5:0,c=Math.cos(ry),s=Math.sin(ry),cr=Math.cos(roll),sr_=Math.sin(roll),P=(a,b)=>{const a2=a*cr-b*sr_,b2=a*sr_+b*cr;return new V3(x+a2*c,y+b2,z-a2*s)};
  this.quad('decal',[P(-w/2,-h/2),P(w/2,-h/2),P(w/2,h/2),P(-w/2,h/2)],[[u,v],[u+.25,v],[u+.25,v+.5],[u,v+.5]],color)}
 sign(i,x,y,z,w,ry=0,neon=false,roll=0){const h=w/4,u=(i%2)*.5,v=1-((i/2|0)+1)*.125,c=Math.cos(ry),s=Math.sin(ry),cr=Math.cos(roll),sr_=Math.sin(roll),P=(a,b)=>{const a2=a*cr-b*sr_,b2=a*sr_+b*cr;return new V3(x+a2*c,y+b2,z-a2*s)};
  this.quad(neon?'neon':'sign',[P(-w/2,-h/2),P(w/2,-h/2),P(w/2,h/2),P(-w/2,h/2)],[[u,v],[u+.5,v],[u+.5,v+.125],[u,v+.125]],0xffffff)}
 wire(x0,y0,z0,x1,y1,z1,sag=.6,n=10){const B=this.bin('line',(z0+z1)/2);let a=[x0,y0,z0];for(let i=1;i<=n;i++){const k=i/n,b=[lerp(x0,x1,k),lerp(y0,y1,k)-Math.sin(k*Math.PI)*sag,lerp(z0,z1,k)];B.p.push(...a,...b);a=b}}
 finish(into){for(const k in this.c){const B=this.c[k],g=new THREE.BufferGeometry(),F=(n,a,s)=>a.length&&g.setAttribute(n,new THREE.BufferAttribute(new Float32Array(a),s));F('position',B.p,3);F('normal',B.n,3);F('color',B.col,3);F('uv',B.uv,2);g.computeBoundingSphere();
   const m=B.kind==='line'?new THREE.LineSegments(g,lineM):new THREE.Mesh(g,{solid:solidM,flat:flatM,decal:decalM,sign:signM,neon:neonM}[B.kind]);m.userData.own=true;m.userData.noflash=true;m.userData.w2=true;m.matrixAutoUpdate=false;if(B.kind==='decal')m.renderOrder=-1;into.add(m)}this.c={}}}

// ---- предметы ----
const BLOOD=[0x2e0206,0x3d040a,0x22010a,0x4a060c],DARK=[0x0b0c0e,0x121214,0x16110e,0x0e1214],CLOTH=[0x17131c,0x10161a,0x1c1410,0x201012,0x141a14];
const blood=(B,x,y,z,s,cell=r()<.5?0:1)=>B.decal(cell,x,y+r()*.006,z,s,s*rr(.7,1.15),r()*6,pick(BLOOD));
function litter(B,x,y,z){const t=r()*9|0,a=r()*6,si=Math.sin(a),co=Math.cos(a),P=(u,v)=>[x+u*co+v*si,z-u*si+v*co];
 if(t<=1){const c=pick([0xaaa696,0x8a867a,0xbcb8a8]),w=rr(.18,.32),d=rr(.24,.4),h=y+.015+r()*.02;B.add('box',c,x,h,z,w,.008,d,rr(-.1,.1),a,rr(-.1,.1));for(let i=0;i<3;i++){const[u,v]=P(-.01,-d*.24+i*d*.2);B.add('box',0x3a3a36,u,h+.007,v,w*(i?.7:.45),.004,d*.05,0,a)}}
 else if(t===2){const c=pick([0x2a5a40,0x6a4a18,0x3a5868]),[nx,nz]=P(0,.15),[cx,cz]=P(0,.205);B.add('cyl',c,x,y+.05,z,.048,.2,.048,HP,a);B.add('cyl',c,nx,y+.05,nz,.02,.09,.02,HP,a);B.add('cyl',0xb0aa98,cx,y+.05,cz,.023,.025,.023,HP,a);B.add('cyl',0xc8c0a0,x,y+.05,z,.05,.07,.05,HP,a)}
 else if(t===3){const c=pick([0x8a2a22,0x6a747c,0x9a8a28]);B.add('cyl',c,x,y+.045,z,.045,.12,.045,HP,a);for(const s of[-.062,.062]){const[u,v]=P(0,s);B.add('cyl',0xa8aeb2,u,y+.045,v,.04,.012,.04,HP,a)}}
 else if(t===4)for(let i=0;i<4;i++){const br=r()<.5;B.add('box',br?pick([0x7a3e2c,0x8a4a36]):pick([0x605c56,0x76726a]),x+rr(-.3,.3),y+.03,z+rr(-.3,.3),br?.16:rr(.06,.14),rr(.04,.08),br?.08:rr(.05,.12),rr(-.3,.3),r()*6,rr(-.3,.3))}
 else if(t===5){const l=rr(.5,1.3);B.add('box',pick([0x6a4a2a,0x54381e]),x,y+.035,z,.1,.04,l,rr(-.04,.04),a);for(const s of[-.38,.38]){const[u,v]=P(0,s*l);B.add('cyl',0x8a9096,u,y+.08,v,.008,.05,.008)}const[u,v]=P(.09,l*.2);B.add('box',0x5a3c22,u,y+.02,v,.05,.02,l*.5,0,a+.3)}
 else if(t===6){const c=pick([0x3a2a44,0x24404c,0x4a3420,0x501c22,0x34442a]);B.add('box',c,x,y+.02,z,rr(.26,.46),.035,rr(.2,.4),0,a);for(let i=0;i<3;i++){const[u,v]=P(rr(-.22,.22),rr(-.2,.2));B.add('ball',c,u,y+.02,v,rr(.06,.13),.035,rr(.05,.11),0,r()*6)}}
 else if(t===7){const c=pick([0x8a6e46,0x6a7a80]),w=rr(.18,.3),[u,v]=P(w*.62,0);B.add('box',c,x,y+.05,z,w,.1,w*.7,0,a);B.add('box',0x4a3a24,x,y+.103,z,w*.16,.006,w*.72,0,a);B.add('box',c,u,y+.03,v,w*.4,.012,w*.7,0,a,.4)}
 else for(let i=0;i<5;i++)B.add('cone',0x8ab0b8,x+rr(-.35,.35),y+.008,z+rr(-.35,.35),rr(.02,.06),.012,rr(.04,.1),0,r()*6,0,true)}
// лежащее тело: низкий силуэт
function corpse(B,x,y,z,ry=r()*6,sheet=false){const c=pick(CLOTH),sk=pick([0x241c1a,0x1c1a1c,0x2a1a18]);blood(B,x+rr(-.3,.3),y+.004,z+rr(-.3,.3),rr(1.5,2.4),1);
 B.group(x,y,z,ry,()=>{
  if(sheet){B.add('ball',0x8a867c,0,.12,0,.34,.17,.62);B.add('ball',0x8a867c,0,.14,-.66,.17,.14,.19);B.add('ball',0x7c786e,0,.08,.66,.22,.1,.42);for(const s of[-1,1])B.add('box',sk,s*.09,.06,1.08,.11,.11,.14);B.decal(0,.05,.3,-.1,.6,.6,r()*6,BLOOD[1]);return}
  B.add('box',c,0,.13,-.16,.46,.22,.62,0,rr(-.15,.15));B.add('box',c,0,.11,.24,.36,.18,.3);B.add('ball',sk,rr(-.1,.1),.14,-.66,.15,.14,.17);
  for(const s of[-1,1]){const a=s*rr(.2,2.3);B.add('box',c,s*.24+Math.sin(a)*.22,.08,-.34+Math.cos(a)*.22,.11,.1,.48,0,a);B.add('ball',sk,s*.24+Math.sin(a)*.5,.06,-.34+Math.cos(a)*.5,.06,.04,.08,0,a);
   const u=s*rr(.02,.6);B.add('box',0x0d0e11,s*.12+Math.sin(u)*.26,.09,.4+Math.cos(u)*.26,.16,.15,.52,0,u);const w=u+rr(-.6,.6);B.add('box',0x0d0e11,s*.12+Math.sin(u)*.52+Math.sin(w)*.2,.08,.4+Math.cos(u)*.52+Math.cos(w)*.2,.13,.12,.44,0,w);B.add('box',0x050506,s*.12+Math.sin(u)*.52+Math.sin(w)*.44,.11,.4+Math.cos(u)*.52+Math.cos(w)*.44,.14,.17,.16,0,w)}
  B.add('box',0x3a0308,rr(-.12,.12),.245,-.2+rr(-.2,.2),.2,.012,.24,0,r()*3)})}
function suitcase(B,x,y,z){const c=pick([0x3a1c14,0x14222e,0x2a2412,0x301820]),a=r()*6;B.group(x,y,z,a,()=>{B.add('box',c,0,.1,0,.62,.19,.42);B.add('box',0x6a5a40,-.18,.1,0,.05,.2,.43);B.add('box',0x6a5a40,.18,.1,0,.05,.2,.43);B.add('box',0x080808,0,.11,.24,.18,.05,.06);if(r()<.6){B.add('box',c,0,.03,-.4,.62,.05,.4,.1);for(let i=0;i<5;i++)B.add('box',pick([0x6a665c,0x41202a,0x20304a,0x8a8274]),rr(-.5,.5),.03+i*.006,rr(-.9,-.3),rr(.2,.4),.02,rr(.15,.34),0,r()*6)}})}
function bag(B,x,y,z){const s=rr(.8,1.15);for(let i=0;i<3;i++){const u=x+rr(-.4,.4)*(i>0),v=z+rr(-.4,.4)*(i>0),h=(i?rr(.14,.2):.24)*s;B.add('ball',pick([0x0a0b0d,0x101216,0x14161c]),u,y+h*.8,v,h*1.2,h,h*1.1,r(),r()*6,r());B.add('cone',0x0a0b0d,u,y+h*1.8,v,.06,.12,.06)}}
function rubble(B,x,y,z,s){B.decal(4,x,y+.003,z,s*3,s*3,r()*6,0x000000);for(let i=0;i<9;i++)B.add(r()<.5?'box':'ball',pick([0x14100e,0x1e1a18,0x0c0b0c,0x241a14]),x+rr(-s,s),y+rr(.02,.11),z+rr(-s,s),rr(.07,.24),rr(.05,.15),rr(.07,.26),rr(-.5,.5),r()*6,rr(-.5,.5));B.add('cyl',0x2a1c14,x,y+.14,z,.02,s*1.7,.02,HP-.12,r()*6)}
function branch(B,x,y,z){const a=r()*6,l=rr(.8,2.2),c=pick([0x0d0b09,0x14100c]);B.add('cyl',c,x,y+.07,z,rr(.04,.09),l,rr(.04,.09),HP,a);for(let i=0;i<3;i++){const k=rr(-.4,.4)*l,b=a+rr(.6,1.2)*(r()<.5?-1:1);B.add('cyl',c,x+Math.sin(a)*k+Math.sin(b)*.22,y+.1,z+Math.cos(a)*k+Math.cos(b)*.22,.022,.5,.022,HP-.2,b)}}
function bush(B,x,y,z,s,c){for(let i=0;i<9;i++){const a=i*.7+r(),d=rr(.05,.3)*s;B.add('cone',c,x+Math.cos(a)*d,y+.16*s,z+Math.sin(a)*d,.06*s,rr(.25,.5)*s,.025*s,Math.sin(a)*.7,0,-Math.cos(a)*.7)}}
// брошенная машина (только там, куда игрок не дойдёт)
function wreck(B,x,z,ry,burnt){const c=burnt?pick([0x0c0806,0x140a06]):pick([0x0e1216,0x1a0e10,0x10160f,0x181410]),lift=burnt?-.08:0;B.group(x,lift,z,ry,()=>{B.add('box',c,0,.62,0,1.8,.5,4.1);B.add('box',c,0,.95,.1,1.7,.24,3.8);B.add('box',c,0,1.34,-.3,1.5,.5,1.9);B.add('box',c,0,1.62,-.3,1.34,.1,1.6);
 for(const s of[-1,1]){B.add('box',burnt?0x020202:0x2a3c44,s*.76,1.36,-.3,.02,.32,1.6,0,0,0,true);B.add('box',0x050506,s*.82,.35,1.35,.3,.7,.72);B.add('box',0x050506,s*.82,.35,-1.35,.3,.7,.72);B.add('box',burnt?0x1a1008:0x8a8470,s*.55,.7,2.07,.3,.14,.04,0,0,0,true);B.add('box',0x50080c,s*.6,.75,-2.07,.26,.12,.04,0,0,0,true)}
 B.add('box',burnt?0x020202:0x2a3c44,0,1.38,.68,1.34,.42,.03,-.55,0,0,true);if(r()<.6)B.add('box',c,1.35,.8,.2,.08,.8,1.2,0,.9)})
 ;B.decal(4,x,.012,z,5,6.5,ry,0x000000)}
function skeletonPole(B,x,z,h){B.add('cyl',0x0c0a08,x,h/2,z,.14,h,.14);B.add('box',0x0c0a08,x,h-.3,z,1.6,.12,.12);B.add('box',0x0c0a08,x,h-.9,z,1.2,.1,.1)}

// ---- общие россыпи ----
const inGap=(W,z)=>W.gap&&z>W.gap[0]&&z<W.gap[1];
function spot(W,pad=.35,xm=L.x-.4){for(let i=0;i<12;i++){const x=(r()-.5)*2*xm,z=rr(L.z0+1,L.z1-1);if(!inGap(W,z)&&free(x,z,pad))return[x,z]}return null}
function scatter(W,n,f,pad,xm){for(let i=0;i<n;i++){const p=spot(W,pad,xm);if(p)f(p[0],p[1])}}
const area=()=>(L.x*2)*(L.z1-L.z0)/100; // сотни квадратных метров
function ground_(W,o){const{B,y}=W,a=area();
 scatter(W,a*(o.dirt??1.4)|0,(x,z)=>B.decal(4,x,y-.012+r()*.004,z,rr(2.5,6),rr(2.5,6),r()*6,r()<.6?0x000000:o.tint??0x1a1410),0);
 scatter(W,Math.min(300,a*(o.litter??3))|0,(x,z)=>litter(B,x,y,z),.2);
 scatter(W,o.blood??30,(x,z)=>{blood(B,x,y,z,rr(.6,2.4));if(r()<.35){const an=r()*6;B.decal(2,x+Math.cos(an)*1.8,y+.008,z-Math.sin(an)*1.8,3.4,.9,an,pick(BLOOD))}if(r()<.3)B.decal(5,x+rr(-2,2),y+.01,z+rr(-2,2),2.6,1,r()*6,BLOOD[1])},.1);
 scatter(W,o.corpses??6,(x,z)=>{corpse(B,x,y-.02,z);if(r()<.5){const an=r()*6;B.decal(2,x+Math.cos(an)*2,y+.006,z-Math.sin(an)*2,3.8,1,an,BLOOD[0])}},1,L.x-1.2)}
// кровь и ладони на стенах-препятствиях
function wallBlood(W,n){const{B}=W,walls=SOL.filter(o=>o.hx&&o.top>=2.5&&(o.hx>1.4||o.hz>1.4));if(!walls.length)return;for(let i=0;i<n;i++){const o=pick(walls),long=o.hx>o.hz,s=r()<.5?-1:1;
  const x=long?o.x+rr(-o.hx+.6,o.hx-.6):o.x+s*(o.hx+.07),z=long?o.z+s*(o.hz+.07):o.z+rr(-o.hz+.6,o.hz-.6),ry=long?(s>0?0:Math.PI):s*HP,t=r();
  if(t<.45)B.wall(3,x,rr(.8,1.7),z,.55,.6,ry,pick(BLOOD),rr(-.5,.5));else if(t<.8)B.wall(0,x,rr(.7,2),z,rr(1,1.9),rr(1,1.9),ry,pick(BLOOD),r()*6);else B.wall(2,x,rr(.7,1.6),z,2,.8,ry,BLOOD[0],-HP+rr(-.2,.2))}}
// провод свисает, на конце искрит
function sparkWire(W,x,y,z,len){const x1=x+rr(-.5,.5),z1=z+rr(-.5,.5);W.B.wire(x,y,z,x1,y-len,z1,-.15,6);W.spark.push([x1,y-len,z1,r()*7])}
function lampAt(W,x,y,z,size,color,mode=0){W.lamps.push([x,y,z,size,color,mode,r()*20])}
const fire=(W,x,y,z,s,smoke=true)=>{W.fire.push([x,y,z,s,r()]);if(smoke)W.smoke.push([x,y+s,z,s*1.6,r()])};

// ---- природа: лес и дорога домой ----
function nature(W,home){const{B,y}=W;
 ground_(W,{dirt:1.1,litter:1.1,blood:home?34:24,corpses:home?9:5,tint:0x0a1208});
 scatter(W,90,(x,z)=>{if(Math.abs(x-road(z))>2.2)branch(B,x,0,z)},.3);
 scatter(W,260,(x,z)=>{if(Math.abs(x-road(z))>2.4)bush(B,x,0,z,rr(.6,1.3),pick([0x0a1410,0x101c14,0x16180e,0x0c1012]))},.1);
 scatter(W,70,(x,z)=>{for(let i=0;i<4;i++){const u=x+rr(-.3,.3),v=z+rr(-.3,.3),h=rr(.06,.16);B.add('cyl',0x8a8474,u,h/2,v,.018,h,.018);B.add('cone',r()<.5?0x6a1410:0x9a8a60,u,h+.03,v,.06,.07,.06)}},.2);
 scatter(W,26,(x,z)=>{B.add('cyl',0x17110c,x,.14,z,rr(.22,.36),.28,rr(.22,.36),0,r());B.add('cyl',0x3a2c1c,x,.285,z,.18,.012,.18)},.5);
 // брошенный лагерь
 for(let i=0;i<(home?3:2);i++){const p=spot(W,1.6,L.x-3);if(!p)continue;const[x,z]=p,c=pick([0x1e2a20,0x3a1a14,0x14202e]);B.group(x,0,z,r()*6,()=>{B.add('box',c,0,.09,0,1.7,.07,2,.08,0,.06);B.add('box',c,.5,.19,-.2,.8,.05,1.6,0,.2,.4);B.add('cyl',0x50504a,-.9,.04,.7,.02,1.4,.02,HP,.5);for(let k=0;k<7;k++)B.add('ball',0x141618,1.6+Math.cos(k)*.4,.06,Math.sin(k)*.4,.11,.09,.11);B.add('box',0x050404,1.6,.05,0,.5,.07,.09,0,.6);B.add('box',0x050404,1.6,.08,0,.5,.07,.09,0,2.1)});
  suitcase(B,x+rr(-2,2),0,z+rr(-2,2));W.smoke.push([x+1.6,.3,z,.5,r()]);lampAt(W,x+1.6,.15,z,.9,0xff5010,1)}
 // вдоль дороги: следы бегства
 for(let z=L.z0+4;z<L.z1-4;z+=home?7:13){const s=r()<.5?-1:1,x=road(z)+s*rr(1.8,3.4);if(!free(x,z,.5))continue;if(r()<.6)suitcase(B,x,y-.02,z);else{B.add('ring',0x08090a,x,.1,z,.3,.3,.3,HP,0,r());B.add('box',0x2a2c2e,x+.6,.05,z+.4,.5,.05,.06,0,r()*6)}}
 // столбы и провода за краями
 for(const s of[-1,1])for(let z=L.z0-8;z<L.z1+14;z+=17){const x=s*(L.x+1.1),h=8.4+r()*.6;skeletonPole(B,x,z,h);if(z+17<L.z1+14){B.wire(x-.7,h-.3,z,x-.7,h-.3,z+17,rr(.4,1.1));B.wire(x+.7,h-.3,z,x+.7,h-.3,z+17,rr(.4,1.1))}}
 // дальняя просека: брошенные машины на дороге за краем карты
 for(const[z0,d]of[[L.z0-5,-1],[L.z1+5,1]])for(let i=0;i<3;i++){const z=z0+d*i*6.5;if(W.house&&Math.abs(z-W.house)<14)continue;wreck(B,road(z)+(i%2?1.7:-1.5),z,Math.atan(Math.cos(z*.055)*.33)+rr(-.4,.4),r()<.3)}
 // указатели на обочине (за пределами дорожки, доски выше головы)
 for(const[z,i]of home?[[60,13],[8,14],[-52,3],[-84,13]]:[[40,2],[-2,4],[-40,3]]){let s=r()<.5?-1:1,x=road(z)+s*3.1;if(!free(x,z,.6))x=road(z)-s*3.1;const a=rr(-.25,.25),q=rr(-.12,.12);B.add('cyl',0x120e0a,x,1.2,z,.06,2.4,.06);B.group(x,2.35,z,a,()=>B.add('box',0x120e0a,0,0,.03,1.96,.54,.06,0,0,q));B.sign(i,x+Math.sin(a)*.07,2.35,z+Math.cos(a)*.07,1.9,a,false,q)}
 // глаза в чаще и гнилушки
 for(let i=0;i<26;i++){const s=i%2?1:-1;W.eyes.push([s*(L.x+rr(2.5,9)),rr(.5,1.9),rr(L.z0,L.z1),r()*20])}
 scatter(W,26,(x,z)=>lampAt(W,x,rr(.08,.2),z,.34,home?0xffc070:0x60ffc8,2),.2);
 if(W.house){const hz=W.house,hx=road(-104);for(const s of[-1,1]){B.add('cyl',0x14100c,hx+s*2.6,.16,hz+4.6,.2,.32,.2);B.add('cone',0x1c2a14,hx+s*2.6,.42,hz+4.6,.24,.3,.24)}B.sign(6,hx+1.3,2.45,hz+2.58,1.1);B.decal(3,hx+1.3,.205,hz+3.2,.7,.7,0,BLOOD[0]);B.wall(3,hx+.9,1.3,hz+2.6,.4,.45,0,BLOOD[1],.3)}}

// ---- улица: фасады города и горящего квартала ----
function facades(W,burn){const{B}=W,list=SOL.filter(o=>o.hx===5&&Math.abs(o.x)===18);
 const gaps=[];
 for(const o of list){const s=Math.sign(o.x),f=o.x-s*5,ry=-s*HP,z0=o.z-o.hz,z1=o.z+o.hz,d=o.hz*2;
  // цоколь, карниз, водосток, пилястры
  B.add('box',0x131417,f-s*.04,.25,o.z,.1,.5,d);B.add('box',0x1a1c20,f-s*.12,3.35,o.z,.28,.16,d);B.add('box',0x1a1c20,f-s*.1,6.2,o.z,.2,.1,d);
  B.add('cyl',0x17191c,f-s*.14,4.5,z0+.3,.08,9,.08);
  // витрина или подъезд на первом этаже
  const zc=o.z+rr(-d*.12,d*.12),w=Math.min(3.6,d-2.4);
  B.add('box',0x040506,f-s*.03,1.55,zc,.05,2.1,w,0,0,0,true);B.add('box',0x22252a,f-s*.09,2.65,zc,.14,.14,w+.2);for(let k=-1;k<2;k++)B.add('box',0x22252a,f-s*.08,1.55,zc+k*w/2,.08,2.1,.07);
  if(r()<.55)for(let i=0;i<7;i++)B.add('cone',0x7a98a0,f-s*.07,rr(.7,2.4),zc+rr(-w/2,w/2),.03,rr(.2,.55),.14,rr(-.4,.4),0,rr(-.3,.3),true);
  if(r()<.4){for(let i=0;i<3;i++)B.add('box',0x2a1e12,f-s*.12,.9+i*.6+rr(-.1,.1),zc,.06,.18,w+.3,rr(-.14,.14))}
  const si=pick([0,1,8,1,0,3,15]);if(r()<.75){const neon=r()<.45;B.add('box',0x0a0b0d,f-s*.08,3,zc,.1,.66,2.5);B.sign(si,f-s*.16,3,zc,2.4,ry,neon)}
  // козырёк с рваным краем
  if(r()<.4){B.add('box',pick([0x40100e,0x10283a,0x2a2c14]),f-s*.34,2.5,zc,.7,.05,w,0,0,s*.3);for(let i=0;i<6;i++)B.add('box',0x200a0a,f-s*.66,2.23-r()*.08,zc-w/2+i*w/6+.2,.02,rr(.12,.3),.3)}
  // балконы, кондиционеры, окна
  for(let y=4.6;y<10;y+=2.5)for(let z=z0+1.2;z<z1-1;z+=2){const t=r();
   B.add('box',0x1e2126,f-s*.07,y-.72,z,.16,.08,1.16);
   if(t<.13){B.add('box',0x15171a,f-s*.45,y-.8,z,.9,.1,1.5);B.add('box',0x15171a,f-s*.88,y-.3,z,.04,.05,1.5);for(let i=0;i<6;i++)B.add('box',0x15171a,f-s*.88,y-.55,z-.7+i*.28,.03,.5,.03);if(r()<.5)B.add('box',pick([0x5a564c,0x40141a,0x1a2c40]),f-s*.9,y-.55,z+rr(-.4,.4),.02,rr(.5,.9),.45,0,0,rr(-.1,.1))}
   else if(t<.24){B.add('box',0x3a3e42,f-s*.2,y-.9,z,.3,.36,.6);B.add('ring',0x101214,f-s*.36,y-.9,z,.11,.11,.11,0,HP)}
   else if(t<.36)B.add('box',pick([0x2a1014,0x14222a,0x2c2a1c]),f-s*.085,y,z+rr(-.25,.25),.03,1.15,.35,rr(-.08,.08));
   else if(t<.44){for(let i=0;i<2;i++)B.add('box',0x2a1e12,f-s*.11,y+rr(-.35,.35),z,.05,.16,1.25,rr(-.3,.3))}
   else if(t<.5){B.add('box',0x090808,f-s*.075,y+.55,z,.02,.9,1.4,0,0,0,true);if(burn&&r()<.8){fire(W,f-s*.25,y-.4,z,rr(.45,.8),r()<.5);B.add('box',0xff7a18,f-s*.09,y,z,.02,1.1,.8,0,0,0,true)}else if(!burn&&r()<.35){lampAt(W,f-s*.2,y,z,2,0xffc870,3)}}}
  if(r()<.5)B.wall(0,f-s*.06,rr(1,2.2),rr(z0+1,z1-1),rr(1.2,2.4),rr(1.2,2.4),ry,pick(BLOOD),r()*6);
  for(let i=0;i<2;i++)if(r()<.55)B.wall(3,f-s*.065,rr(.9,1.8),rr(z0+1,z1-1),.5,.55,ry,pick(BLOOD),rr(-.5,.5));
  if(r()<.45)B.sign(pick([4,5,6,14]),f-s*(.17+r()*.02),rr(1.1,2.1),rr(z0+1.6,z1-1.6),rr(2.2,3.2),ry,false,rr(-.1,.1));
  if(r()<.4)sparkWire(W,f-s*.6,rr(5.5,7),rr(z0+1,z1-1),rr(1.2,2.2));
  // мусор у стены
  if(r()<.6)bag(B,f-s*.55,0,rr(z0+1,z1-1));else{const z=rr(z0+1,z1-1);B.add('box',0x16241c,f-s*.4,.3,z,.7,.55,1.1,rr(-.03,.03),0,0);B.add('box',0x0c1410,f-s*.75,.12,z+.9,.75,.05,1,0,.4);bag(B,f-s*1,0,z-1)}
  gaps.push([s,z0,z1])}
 // провода и гирлянды через улицу
 for(let z=L.z1-4;z>L.z0+4;z-=rr(5,10)){const y0=rr(8,11),y1=rr(8,11),x=L.x+.5;B.wire(-x,y0,z,x,y1,z+rr(-4,4),rr(.5,1.6),14);if(r()<.45)B.wire(-x,y0-.4,z+1,x,y1-.6,z-2,rr(.9,2),14);
  if(r()<.2){const u=rr(-5,5);B.add('box',0x0a0c0d,u,8.1,z,.34,.9,.3);lampAt(W,u,7.9,z+.18,.55,0xffb020,4)}}}
function street(W){const{B,y}=W;
 // разметка, переходы, люки
 for(let z=L.z1+20;z>L.z0;z-=5){B.add('box',0xb8b0a0,0,y-.014,z,.14,.012,2.2);if(r()<.4)B.add('box',0xa8a090,0,y-.012,z-1.8,.14,.012,rr(.2,.7),0,rr(-.3,.3))}
 for(const s of[-1,1]){B.add('box',0x8a8478,s*7,y-.012,(L.z0+L.z1)/2,.12,.012,L.z1-L.z0);for(let z=L.z0;z<L.z1;z+=3)B.add('box',0x202226,s*11.2,.035,z,.35,.07,2.9)}
 for(const z of[38,-4,-46])for(let x=-6;x<=6;x+=1.3)B.add('box',0xa49c8c,x+rr(-.04,.04),y-.01,z,.62,.012,rr(2,2.9))
 ;scatter(W,9,(x,z)=>{B.add('cyl',0x16181a,x,y-.005,z,.5,.02,.5);B.add('ring',0x2a2c2e,x,y,z,.5,.5,.1,HP)},.6,8);
 scatter(W,26,(x,z)=>B.decal(6,x,y-.004,z,rr(1.5,4),rr(1.5,4),r()*6,0x000000),0);
 scatter(W,14,(x,z)=>B.decal(7,x,y,z,rr(1.2,2.8),rr(1,2),r()*6,W.burn?0x0a0604:0x0c1a26),.2);
 scatter(W,14,(x,z)=>{B.add('ring',0x07080a,x,.11,z,.3,.3,.3,HP,0,r()*.3);B.add('box',0x2c2e32,x+.7,.05,z-.3,.55,.06,.3,0,r()*6)},.5);
 // пробка за краем карты
 for(let z=L.z1+4;z<L.z1+44;z+=6)for(const x of[-5,0,5])if(r()<.7)wreck(B,x+rr(-.7,.7),z+rr(-1.2,1.2),rr(-.3,.3)+(r()<.15?HP:0),W.burn||r()<.2);
 for(let i=0;i<5;i++){const x=rr(-8,8),z=L.z1+rr(6,34);if(W.burn||i<2)fire(W,x,1,z,rr(.9,1.6))}}
function city(W){W.y=.035;const{B,y}=W;ground_(W,{dirt:1.2,litter:3.4,blood:38,corpses:11});facades(W);street(W);wallBlood(W,30);
 // газеты у стен и ограждения на блокпосту (низкие)
 for(let i=0;i<22;i++){const u=rr(-4.6,4.6),z=-27+rr(-5,5);if(free(u,z,.4)){B.add('ball',0x3a3020,u,.13,z,.34,.15,.22,0,r()*6)}}
 for(let i=0;i<60;i++)B.add('cyl',0x9a8030,rr(-3,3),y,-24+rr(-4,3),.012,.06,.012,HP,r()*6,0,true);
 B.sign(2,0,4.4,-25.8,3,0);B.add('box',0x0c0d0f,0,4.4,-25.87,3.1,.8,.06);
 B.sign(7,-12.6,4.6,-60,3.2,HP);B.sign(7,12.6,4.6,-44,3.2,-HP);B.sign(2,-3.8,3.4,-83.75,3);B.sign(5,3.9,2.2,-83.75,3.4,0,false,.06);
 for(let i=0;i<10;i++){const x=rr(-6,6),z=rr(-83,-77);corpse(B,x,0,z,r()*6,i%2===0)}
 for(const[x,z]of[[-13,-70],[13,30]])fire(W,x,.4,z,1,true)}
function burning(W){W.burn=true;W.y=.035;const{B,y}=W;ground_(W,{dirt:2.2,litter:2,blood:18,corpses:8,tint:0x000000});facades(W,true);street(W);wallBlood(W,16);
 scatter(W,42,(x,z)=>rubble(B,x,0,z,rr(.4,.9)),.4);
 // обугленные балки и тлеющие угли
 scatter(W,34,(x,z)=>{const a=r()*6,l=rr(1.4,3);B.add('box',0x0a0605,x,.1,z,.18,.17,l,rr(-.05,.05),a);for(let i=0;i<5;i++){const k=rr(-.5,.5)*l;B.add('box',pick([0xff5a10,0xc02c04,0xff8c20]),x+Math.sin(a)*k,.19,z+Math.cos(a)*k,.07,.012,.14,0,a,0,true)}lampAt(W,x,.2,z,1,0xff6010,1)},.6);
 scatter(W,70,(x,z)=>{for(let i=0;i<7;i++)B.add('box',pick([0xff6a10,0x901c02,0x401004]),x+rr(-.6,.6),y+.002,z+rr(-.6,.6),rr(.03,.1),.008,rr(.02,.06),0,r()*6,0,true)},0);
 // огонь за стенами и в дальнем конце
 // горящие окна и балконы над тротуаром
 for(let z=L.z1-6;z>L.z0;z-=11){const s=r()<.5?-1:1,y0=rr(4.2,7);fire(W,s*12.75,y0,z,rr(.8,1.5));B.add('box',0xff7a18,s*12.94,y0+.4,z,.03,1.2,1,0,0,0,true);B.add('box',0x050302,s*12.86,y0-.2,z,.2,.14,1.3)}
 for(let i=0;i<6;i++)fire(W,rr(-10,10),rr(.3,2),L.z0-rr(6,9),rr(1.2,2.4),i%2===0);
 B.sign(5,-9,3.2,-4.7,3.4);B.sign(3,9,3,-4.7,3.2,0,false,-.1)}

// ---- метро ----
function metro(W){W.y=.035;const{B,y}=W;ground_(W,{dirt:2,litter:3.6,blood:34,corpses:9});wallBlood(W,10);
 // щебень, лужи, лоток с кабелями
 for(let i=0;i<700;i++){const x=rr(-L.x,L.x),z=rr(L.z0-4,L.z1+4);B.add('ball',pick([0x15160f,0x22241a,0x0d0e0a]),x,.02,z,rr(.03,.09),rr(.02,.05),rr(.03,.09),0,r()*6)}
 scatter(W,26,(x,z)=>B.decal(7,x,y+.015,z,rr(1.4,3.4),rr(1,2.4),r()*6,0x1c2a20),.2);
 for(const s of[-1,1]){const f=s*11.42;
  for(const[h,q]of[[4.3,.07],[4.55,.05],[4.75,.09],[.5,.16]])B.add('cyl',h<1?0x2a2014:0x0b0c0a,f-s*q,h,-18,q,128,q,HP);
  for(let z=44;z>-78;z-=6){B.add('box',0x15160f,f,2.6,z-3,.24,5.2,.4);B.add('box',0x3a3c2a,f-s*.12,4.3,z-3,.1,.7,.12);B.wire(f-s*.2,5.2,z,f-s*.2,5.2,z-6,rr(.5,1.3));
   if(r()<.5){const i=pick([9,10,4,6,3,5,14]);B.sign(i,f+s*-.06,rr(2,3.2),z-rr(1,2),2.6,-s*HP,false,rr(-.08,.08))}
   if(r()<.6)B.wall(3,f-s*.04,rr(.9,1.9),z-rr(0,5),.5,.55,-s*HP,pick(BLOOD),rr(-.6,.6));
   if(r()<.45)B.wall(0,f-s*.035,rr(1,2.6),z-rr(0,5),rr(1,2.4),rr(1,2.4),-s*HP,pick(BLOOD),r()*6);
   if(r()<.35)bag(B,s*10.6,0,z-rr(0,5));else if(r()<.4)suitcase(B,s*rr(8.6,10.4),0,z-rr(0,5))}}
 // потолок: своды, лампы, свисающие провода
 for(let z=42;z>-78;z-=4.5){B.add('box',0x0c0d08,0,6.32,z,23,.14,.3);const x=(Math.round(z/4.5)%2?-3.6:3.6),dead=r()<.25;B.add('box',0x22241a,x,6.18,z,.3,.1,1.9);B.add('box',dead?0x26281c:0xd8ffa8,x,6.11,z,.16,.06,1.7,0,0,0,true);if(!dead)lampAt(W,x,6,z,2.6,0x9ac850,r()<.35?3:5);else sparkWire(W,x,6.1,z,rr(1,2))}
 for(const x of[-7.4,7.4])for(let z=38;z>-76;z-=9){B.add('box',0x101108,x,5.9,z,.9,.2,.9);B.add('box',0xb89a10,x,.9,z,.74,.1,.74);B.add('box',0x1a1a10,x,.3,z,.76,.5,.76);if(r()<.6)B.wall(3,x+rr(-.2,.2),rr(1.1,1.8),z+.37,.4,.45,0,pick(BLOOD))}
 // поезда: кровь на окнах и бортах
 for(const[tx,tz,len]of[[-4.6,14,12],[4.6,-20,14],[-4.6,-44,10]])for(const s of[-1,1]){for(let i=0;i<9;i++)B.wall(r()<.7?3:0,tx+s*1.37,rr(1,2.3),tz+rr(-len/2+.6,len/2-.6),rr(.35,.8),rr(.4,.8),s*HP,pick(BLOOD),rr(-.6,.6));B.add('box',0x5a6030,tx+s*1.33,1.1,tz,.03,.12,len-.2);for(let i=0;i<4;i++)B.add('ring',0x050505,tx+s*1.1,.3,tz-len/2+1+i*(len-2)/3,.3,.3,.3,0,HP)}
 B.sign(9,0,4.9,-20,5,0,true);B.sign(10,0,4.6,-68,3.6,0,true);B.sign(9,-4.6,3.35,20.1,2);
 for(let i=0;i<70;i++)W.drip.push([rr(-10,10),rr(L.z0,L.z1),r()*9]);
 ceiling(W,23,L.z0-12,L.z1+14,6.45,0x0b0c08)}
function ceiling(W,w,z0,z1,y,c){for(let z=z0;z<z1;z+=20){const g=new THREE.PlaneGeometry(w,20).rotateX(HP),m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:c}));m.position.set(0,y,z+10);m.userData.own=m.userData.noflash=m.userData.w2=true;levelG.add(m)}}

// ---- больница ----
function hospital(W){W.y=.035;const{B,y}=W;ground_(W,{dirt:1,litter:2.6,blood:42,corpses:12});wallBlood(W,46);
 // кафельные квадраты двора
 for(let x=-20;x<=20;x+=2.5)B.add('box',0x1c1834,x,y-.016,-3,.03,.008,81);for(let z=38;z>-44;z-=2.5)B.add('box',0x1c1834,0,y-.015,z,41,.008,.03);
 // шприцы, пузырьки, таблетки
 scatter(W,90,(x,z)=>{const a=r()*6;B.add('cyl',0xb8c4cc,x,y,z,.018,.16,.018,HP,a,0,true);B.add('cyl',0x8a90a0,x+Math.sin(a)*.13,y,z+Math.cos(a)*.13,.004,.1,.004,HP,a);for(let i=0;i<4;i++)B.add('ball',pick([0xd8d0e8,0xc04050,0x80c0a0]),x+rr(-.3,.3),y,z+rr(-.3,.3),.018,.01,.028,0,r()*6,0,true)},.2);
 // ряды мешков с телами
 for(const[cx,cz,n]of[[-13,-19,5],[10,28,5],[-9,33,3],[7,-32,4]])for(let i=0;i<n;i++){const x=cx+i*1.1,z=cz+rr(-.15,.15);if(!free(x,z,.3))continue;if(i%3===2)corpse(B,x,0,z,rr(-.15,.15),true);else{B.add('ball',0x0c0b12,x,.17,z,.34,.19,.98);B.add('box',0x4a4860,x,.35,z,.02,.012,1.5);B.add('box',0xb8b0a0,x+.04,.33,z+.7,.12,.012,.16);blood(B,x,y,z+rr(-.5,.5),1.2)}}
 // капельницы и простыни у коек
 for(const o of SOL.filter(o=>o.hx===.5&&o.hz===1.05)){const{x,z}=o;B.add('cyl',0x6a6880,x+.46,.95,z-.9,.018,1.9,.018);B.add('box',0x6a6880,x+.46,1.9,z-.9,.3,.02,.02);B.add('box',r()<.5?0x7a1a20:0x9ab0c0,x+.6,1.72,z-.9,.11,.24,.05,0,0,0,true);B.wire(x+.6,1.6,z-.9,x+.1,.82,z-.2,.3,6);
  B.add('box',0x6c6878,x,.8,z+.2,.84,.05,1.4);B.add('box',0x6c6878,x+.46,.55,z+.3,.05,.5,.9,0,0,.2);B.decal(1,x+rr(-.1,.1),.832,z+rr(-.4,.5),.7,.9,r()*6,BLOOD[0]);B.decal(7,x+.9,y+.01,z,1.2,1.6,r()*6,BLOOD[2])}
 // опрокинутые кресла-каталки
 scatter(W,7,(x,z)=>B.group(x,0,z,r()*6,()=>{B.add('ring',0x1c1c26,0,.07,0,.34,.34,.3,HP);B.add('ring',0x1c1c26,.55,.34,.2,.34,.34,.3,0,HP);B.add('box',0x14121c,.25,.12,.1,.5,.09,.5,0,0,.3);B.add('box',0x14121c,-.05,.2,-.3,.5,.34,.06,-.9)}),.9);
 // окна и вывески на внешних стенах
 for(const s of[-1,1])for(let z=36;z>-46;z-=8){const f=s*21.44,ry=-s*HP;for(let h=1.6;h<6;h+=2.6)for(const dz of[-2.4,2.4]){const lit=r()<.14;B.add('box',lit?0xc8b8ff:0x07060e,f,h,z+dz,.05,1.4,1.1,0,0,0,true);B.add('box',0x2a2448,f-s*.04,h,z+dz,.06,1.4,.06);B.add('box',0x2a2448,f-s*.04,h,z+dz,.06,.06,1.1);B.add('box',0x2a2448,f-s*.06,h-.76,z+dz,.14,.08,1.25);if(lit)lampAt(W,f-s*.3,h,z+dz,2.2,0xb0a0ff,3)}
   if(r()<.55)B.sign(pick([2,3,4,6,15]),f-s*.05,rr(2.6,3.2),z,2.8,ry,false,rr(-.07,.07));B.wall(r()<.5?3:0,f-s*.06,rr(1,2),z+rr(-3,3),1,1.1,ry,pick(BLOOD),rr(-.5,.5))}
 // красные кресты
 for(const[x,z]of[[-12,24.4],[13,24.4],[-16,-13.6],[4,-16.6]]){B.add('box',0xc8c4d8,x,2.3,z,.95,.95,.04);B.add('box',0x9a0c18,x,2.3,z+.03,.66,.22,.02,0,0,0,true);B.add('box',0x9a0c18,x,2.3,z+.03,.22,.66,.02,0,0,0,true)}
 B.sign(7,0,5.2,-44.9,6,0,true);B.sign(15,8,3,39.4,4,Math.PI);
 // свет над стенами, провода
 for(const[x,z]of[[-12,24],[13,24],[-6,12],[8,10],[-12,-8],[11,-8],[4,-17]]){B.add('box',0xe0d8ff,x,3.75,z,.6,.07,.14,0,0,0,true);lampAt(W,x,3.7,z,2,0x9080d8,3)}
 for(let z=34;z>-42;z-=11){B.wire(-21.5,rr(7,8),z,21.5,rr(7,8),z+rr(-5,5),rr(.6,1.5),16)}
 for(const[x,z]of[[-18,30],[18,28],[14,-2],[18,-30]])sparkWire(W,x+.55,5.5,z,rr(1.4,2.6))}

// ---- мост ----
function bridge(W){W.y=.07;W.gap=[-15,-2];const{B,y}=W;ground_(W,{dirt:1.3,litter:3,blood:30,corpses:9,tint:0x06101a});wallBlood(W,6);
 scatter(W,30,(x,z)=>{if(r()<.7)suitcase(B,x,y-.02,z);else{B.add('ring',0x0a0c0e,x,.16,z,.3,.3,.3,HP);B.add('box',0x3a4448,x+.5,.1,z,.5,.05,.05,0,r()*6)}},.45);
 scatter(W,24,(x,z)=>B.decal(6,x,y+.002,z,rr(1.5,4),rr(1.5,4),r()*6,0x000000),0);
 // гильзы и мешки на позициях «Чистых»
 for(const[cx,cz]of[[4,30],[-4.4,14],[-4,-32],[4.4,-36],[-4.4,-46]]){for(let i=0;i<40;i++)B.add('cyl',0xb89438,cx+rr(-2.4,2.4),y,cz+rr(.7,2),.012,.055,.012,HP,r()*6,0,true);for(let i=0;i<9;i++)B.add('ball',0x221e14,cx-2+i*.5,.16,cz+.52,.3,.13,.17,0,rr(-.2,.2))}
 // перила: тряпки, бордюр, отбойник
 for(const s of[-1,1]){B.add('box',0x20282c,s*8.95,.1,0,.3,.14,170);for(let i=0;i<14;i++){const z=rr(-70,66);B.add('box',pick([0x5a564c,0x40141a,0x1a2c40,0x6a1010]),s*9.02,.85,z,.04,rr(.3,.7),rr(.2,.5),rr(-.2,.2))}}
 // тросы и фонари пилонов
 for(const s of[-1,1]){B.wire(s*9.9,22,34,s*9.9,22,-28,7,24);B.wire(s*9.9,22,34,s*9.6,1.2,70,2,16);B.wire(s*9.9,22,-28,s*9.6,1.2,-68,2,16);for(let z=28;z>-24;z-=6){const k=(34-z)/62;B.wire(s*9.9,22-Math.sin(k*Math.PI)*7,z,s*9.3,1.2,z,0,1)}}
 B.sign(2,0,7.4,34,6,0);B.add('box',0x0a0c0e,0,7.4,33.9,6.2,1.6,.1);B.sign(3,0,7.4,-28,6,0);B.add('box',0x0a0c0e,0,7.4,-28.1,6.2,1.6,.1);B.wire(-9.6,8.2,34,9.6,8.2,34,.2,8);B.wire(-9.6,8.2,-28,9.6,8.2,-28,.2,8);
 // пробка за краями
 for(const[z0,d]of[[65,1],[-67,-1]])for(let i=0;i<4;i++)for(const x of[-5.6,-.2,5])if(r()<.66)wreck(B,x+rr(-.8,.8),z0+d*i*5.6,rr(-.5,.5),r()<.25);
 // в воде: утонувшие машины, сваи, обломки
 for(const[x,z,a]of[[-16,40,.7],[18,8,2.2],[-22,-18,1.3],[15,-48,.3]]){B.group(x,0,z,a,()=>{B.add('box',0x0a1014,0,.25,0,1.8,.7,3.4,.3,0,.2);B.add('box',0x0a1014,0,.8,-.3,1.4,.4,1.5,.3,0,.2)});B.decal(1,x,.03,z,7,7,a,0x0c1c26)}
 for(const s of[-1,1])for(let z=-76;z<76;z+=9.5){B.add('cyl',0x10181c,s*rr(11.5,13),rr(.2,.8),z+rr(-2,2),.28,rr(1.2,2.4),.28,rr(-.15,.15),0,rr(-.2,.2))}
 for(let i=0;i<180;i++){const s=r()<.5?-1:1;B.add('box',pick([0x141c1e,0x2a2418,0x0a0e10]),s*rr(10.5,34),.04,rr(-80,80),rr(.1,.6),.03,rr(.2,1.4),0,r()*6)}
 for(let i=0;i<8;i++){const x=rr(-10,10),z=L.z1+rr(8,20);corpse(B,x,.05,z)}
 for(const[x,z]of[[-5.6,70],[5,-74]])fire(W,x,1,z,1.3);for(const x of[-48,-18,24,55])W.smoke.push([x,8,-112,5,r()]);
 W.water=true}

// ---- лаборатория ----
function lab(W){W.y=.035;const{B,y}=W;ground_(W,{dirt:1.3,litter:2.2,blood:34,corpses:10});wallBlood(W,30);
 // решётки, разметка опасности, кабели по полу
 scatter(W,16,(x,z)=>{B.add('box',0x1c0c0c,x,y-.012,z,1.6,.02,1.6);for(let i=-3;i<4;i++)B.add('box',0x5a2a20,x+i*.22,y,z,.05,.016,1.5)},1);
 for(let z=40;z>-46;z-=1.1)for(const s of[-1,1])B.add('box',0xc89a14,s*3.2,y-.008,z,.2,.012,.55,0,.6*s);
 scatter(W,34,(x,z)=>{let a=r()*6,u=x,v=z;for(let i=0;i<6;i++){a+=rr(-.7,.7);B.add('cyl',0x0a0405,u+Math.sin(a)*.35,y+.02,v+Math.cos(a)*.35,.035,.76,.035,HP,a);u+=Math.sin(a)*.7;v+=Math.cos(a)*.7}},0);
 // светящиеся разливы
 scatter(W,12,(x,z)=>{B.decal(1,x,y+.012,z,rr(1,2.4),rr(1,2.4),r()*6,0x1c9a50);lampAt(W,x,.15,z,1.8,0x30ff80,2);B.add('cyl',0x22262a,x+.6,.12,z,.13,.4,.13,HP,r()*6);for(let i=0;i<5;i++)B.add('cone',0x9affc0,x+rr(-.6,.6),y+.01,z+rr(-.6,.6),.03,.015,.07,0,r()*6,0,true)},.8);
 // трубы, вентиляторы, знаки, маяки на стенах
 for(const s of[-1,1]){const f=s*25.7;for(const[h,q,c]of[[1.1,.22,0x2a100c],[1.75,.12,0x3a2a10],[3.6,.3,0x180a0c]])B.add('cyl',c,f-s*q,h,-4,q,100,q,HP);
  for(let z=39;z>-46;z-=6){B.add('cyl',0x5a2418,f-s*.3,3.6,z,.34,.16,.34,HP);B.add('cyl',0x1c0a0a,f-s*.22,2.4,z+2,.09,2.4,.09);
   if(r()<.4){B.sign(pick([11,2,3]),f-s*.62,2.7,z,2.6,-s*HP);B.add('box',0x100608,f-s*.56,2.7,z,.04,.75,2.7)}
   if(r()<.3){B.add('box',0x200808,f-s*.3,4.5,z,.3,.2,.3);lampAt(W,f-s*.55,4.5,z,3,0xff2010,4)}
   if(r()<.3)W.steam.push([f-s*.5,1.75,z+1,-s,r()]);
   B.wall(r()<.5?3:0,f-s*.06,rr(1,2.6),z+rr(-2,2),rr(.7,1.6),rr(.7,1.6),-s*HP,pick(BLOOD),rr(-1,1))}}
 // пробирки и бумаги у контейнеров
 for(const o of SOL.filter(o=>o.top===2.6))for(let i=0;i<14;i++){const x=o.x+rr(-o.hx-1,o.hx+1),z=o.z+rr(-o.hz-1,o.hz+1);if(free(x,z,.15))litter(B,x,y,z)}
 for(const z of[34,12,-10]){for(let x=-24;x<25;x+=6){B.wire(x,6.3,z,x+6,6.3,z,rr(.3,.9),7)}sparkWire(W,rr(-10,10),6.3,z,rr(.8,1.6));sparkWire(W,rr(-20,20),6.3,z,rr(1,2));B.sign(11,0,7.75,z,4,0,true)}
 B.sign(11,0,4.9,-51.8,7,0,true);B.sign(3,-9,3,-51.9,4);B.sign(2,9,3,-51.9,4);
 for(const[x,z]of[[-9,-60],[9,-60]])W.smoke.push([x,24,z,4,r()]);for(let i=0;i<7;i+=2)W.smoke.push([-60+i*20,24+i%3*4,-90,6,r()])}

// ---- архив ----
function archive(W){W.y=.035;const{B,y}=W;ground_(W,{dirt:.9,litter:2.6,blood:46,corpses:11,tint:0x18282c});wallBlood(W,44);
 // кафель
 for(let x=-15;x<=15;x+=1.5)B.add('box',0x39494c,x,y-.022,-5,.025,.008,96);for(let z=42;z>-52;z-=1.5)B.add('box',0x39494c,0,y-.02,z,30,.008,.025);
 // россыпи дел
 for(let i=0;i<520;i++){const x=rr(-L.x,L.x),z=rr(L.z0,L.z1);B.add('box',pick([0xc8c4b4,0xb0ac9c,0xd8d4c8,0xa89060]),x,y+r()*.03,z,.21,.006,.3,rr(-.1,.1),r()*6,rr(-.1,.1))}
 scatter(W,40,(x,z)=>{const a=r()*6;B.add('box',pick([0x6a5430,0x2a4a50,0x58201c]),x,y+.03,z,.3,.06,.4,0,a);B.add('box',0xd0ccbc,x+.04,y+.065,z,.24,.012,.34,0,a+.1)},.2);
 // стены: кровью, номера, разбитые окна наблюдения
 for(const s of[-1,1]){const f=s*15.44,ry=-s*HP;for(let z=39;z>-52;z-=6){B.add('box',0x1a2a2e,f,2,z,.04,1.3,2.6,0,0,0,true);B.add('box',0x8a9a9c,f-s*.04,2,z,.05,1.3,.06);for(const h of[1.32,2.68])B.add('box',0x8a9a9c,f-s*.06,h,z,.1,.08,2.75);
    for(let i=0;i<3;i++)if(r()<.7)B.wall(3,f-s*.07,rr(1.5,2.4),z+rr(-1.1,1.1),.45,.5,ry,pick(BLOOD),rr(-.6,.6));
    if(r()<.5)B.wall(0,f-s*.08,rr(.8,2.8),z+rr(-2.6,2.6),rr(1.2,2.6),rr(1.2,2.6),ry,pick(BLOOD),r()*6);
    if(r()<.55){const i=pick([12,2,12,2,12,2]),h=rr(3.4,4.4),u=z+rr(-1,1),q=rr(2.4,3.2);B.sign(i,s*14.66,h,u,q,ry,false,0);B.add('box',0x14181a,s*14.7,h,u,.05,q/4+.06,q+.06)}}}
 B.sign(12,-10.5,4.6,-53.15,4.5);B.sign(6,-5,4.6,-53.15,4);B.sign(3,5,4.6,-53.15,3.6);B.sign(10,0,4.6,42.65,2.6,Math.PI,true);
 // потолок: трубы, светильники, кабели
 for(const x of[-11,-3,6,12])B.add('cyl',0x2a3c40,x,5.5,-5,.11,96,.11,HP);
 for(let z=40;z>-52;z-=6){const x=r()<.5?-7:7,dead=r()<.2;B.add('box',0x8a9a9c,x,5.66,z,1.7,.08,.34);B.add('box',dead?0x3a4a4c:0xf0ffff,x,5.6,z,1.5,.05,.2,0,0,0,true);if(!dead)lampAt(W,x,5.45,z,2.4,0x90d8d0,r()<.4?3:5);else sparkWire(W,x+.8,5.6,z,rr(.9,1.8));B.wire(rr(-14,0),5.7,z,rr(0,14),5.7,z-rr(0,4),rr(.3,.9),12)}
 for(let i=0;i<18;i++){const x=rr(-14,14),z=rr(L.z0,L.z1);W.drip.push([x,z,r()*9])}
 ceiling(W,32,L.z0-4,L.z1+4,5.75,0x1a282c)}

const BUILD={forest:W=>{W.house=66;nature(W)},home:W=>{W.house=-111;nature(W,true)},city,burn:burning,metro,hospital,bridge,lab,archive};
const SEEDS={forest:3,home:5,city:7,burn:9,metro:13,hospital:17,bridge:19,lab:23,archive:29};
function dress(k){const f=BUILD[k],cfg=CFG[k];if(!f)return;seed_(SEEDS[k]);const W={k,cfg,B:new Build(),y:.035,lamps:[],fire:[],smoke:[],spark:[],eyes:[],drip:[],steam:[]};f(W);W.B.finish(levelG);levelG.userData.w2=W}
for(const k in LEVELS){const p=LEVELS[k];LEVELS[k]=(...a)=>{levelG.traverse(o=>{if(o.userData.w2&&o.geometry)o.geometry.dispose()});p(...a);dress(k)}}

// ======== живое: частицы ========
const TMPF=new THREE.Color();
const pts=(n,add)=>{const g=new THREE.BufferGeometry(),P=new Float32Array(n*3),C=new Float32Array(n*4),S_=new Float32Array(n);
 g.setAttribute('position',new THREE.BufferAttribute(P,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('col',new THREE.BufferAttribute(C,4).setUsage(THREE.DynamicDrawUsage));g.setAttribute('size',new THREE.BufferAttribute(S_,1).setUsage(THREE.DynamicDrawUsage));
 const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:{map:{value:glowTex},k:{value:600},fc:{value:scene.fog.color},fd:{value:0}},
  vertexShader:'attribute float size;attribute vec4 col;uniform float k,fd;varying vec4 vc;varying float vf;void main(){vc=col;vec4 p=modelViewMatrix*vec4(position,1.);vf=1.-exp(-fd*fd*p.z*p.z);gl_Position=projectionMatrix*p;gl_PointSize=p.z<-.3?min(size*k/-p.z,420.):0.;}',
  fragmentShader:`uniform sampler2D map;uniform vec3 fc;varying vec4 vc;varying float vf;void main(){float a=texture2D(map,gl_PointCoord).a*vc.a;if(a<.004)discard;gl_FragColor=${add?'vec4(vc.rgb,a*(1.-vf*.6))':'vec4(mix(vc.rgb,fc,vf),a)'};}`});
 const o=new THREE.Points(g,m);o.frustumCulled=false;let i=0;
 return{o,begin(){i=0},put(x,y,z,s,c,a){if(i>=n||a<=0)return;P[i*3]=x;P[i*3+1]=y;P[i*3+2]=z;C[i*4]=c.r;C[i*4+1]=c.g;C[i*4+2]=c.b;C[i*4+3]=a;S_[i]=s;i++},
  end(k){g.setDrawRange(0,i);for(const q of['position','col','size']){const t=g.attributes[q];t.updateRange.count=i*t.itemSize;t.needsUpdate=i>0}m.uniforms.k.value=k;m.uniforms.fd.value=scene.fog.density*.7}}};
const amb=new THREE.Group();amb.name='w2amb';scene.add(amb);
const dark=pts(130,false),lit=pts(520,true);amb.add(dark.o,lit.o);
const C=h=>new THREE.Color(h);
const cHot=C(0xffe890),cMid=C(0xff6a14),cRed=C(0x901004),cSm=C(0x0c0908),cSmB=C(0x1c100c),cStm=C(0xb0b4b8),cSpk=C(0xbfe4ff),cEye=C(0xff2414),cDrip=C(0x8ac0a0),cDust=C(0xc8d0b0),cCin=C(0xff7a20),cSplash=C(0x9ab0c0),cWat=C(0xc8e8ff),cL=new THREE.Color;

// листья, бумага, пепел: кувыркающиеся клочки вокруг камеры
const FN=90,flakes=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,.62),new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide}),FN);flakes.frustumCulled=false;amb.add(flakes);
const fl=Array.from({length:FN},()=>[rnd(30),rnd(1),rnd(30),rnd(6),rnd(1.4,.6)]);
const PART={leaf:{c:[0x5a3414,0x3a2a10,0x6a1c10,0x28240e],n:70,s:.11,fall:.5,wx:.9,wz:.35,h:8},ash:{c:[0x2a2624,0x4a443e,0x161414],n:60,s:.055,fall:.35,wx:.5,wz:.2,h:9},
 cinder:{c:[0x100a08,0x2a1a14,0x6a2008],n:90,s:.085,fall:.5,wx:1.3,wz:.4,h:10},dust:{c:[0x3a3a2c,0x565646],n:24,s:.03,fall:.08,wx:.1,wz:.05,h:5},paper:{c:[0xc8c4b4,0xa8a494],n:26,s:.13,fall:.3,wx:.15,wz:.1,h:5}};
let partKind='';
function setParts(k){if(k===partKind)return;partKind=k;const P=PART[k];if(!P)return;for(let i=0;i<FN;i++)flakes.setColorAt(i,TMPF.setHex(P.c[i%P.c.length]));flakes.instanceColor.needsUpdate=true}
const dum=new THREE.Object3D();
const wrap=(v,c,h)=>((v-c+h)%(2*h)+2*h)%(2*h)-h+c;
function flakeTick(t,P,cx,cz){const n=lite()?P.n*.7|0:P.n;flakes.count=n;for(let i=0;i<n;i++){const q=fl[i],a=t*q[4];
  dum.position.set(wrap(q[0]+t*P.wx*q[4]+Math.sin(a*1.3+q[3])*.7,cx,15),((q[1]*P.h-t*P.fall*q[4])%P.h+P.h)%P.h+.05,wrap(q[2]+t*P.wz*q[4]+Math.cos(a+q[3])*.6,cz,15));
  dum.rotation.set(a*1.7+q[3],a+q[3]*2,a*.6);dum.scale.setScalar(P.s*(.6+q[4]*.4));dum.updateMatrix();flakes.setMatrixAt(i,dum.matrix)}flakes.instanceMatrix.needsUpdate=true}

// стелющийся туман
const fogM=new THREE.MeshBasicMaterial({map:glowTex,transparent:true,opacity:.1,depthWrite:false}),GN=14,
 gfog=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-HP),fogM,GN);gfog.frustumCulled=false;gfog.renderOrder=2;amb.add(gfog);
const gf=Array.from({length:GN},()=>[rnd(48),rnd(48),rnd(17,8),rnd(.7,.2),rnd(1)]);
function fogTick(t,cx,cz){for(let i=0;i<GN;i++){const q=gf[i];dum.position.set(wrap(q[0]+t*q[3],cx,24),.16+q[4]*.55,wrap(q[1]+Math.sin(t*.07+i)*3,cz,24));dum.rotation.set(0,0,0);dum.scale.set(q[2],1,q[2]*.65);dum.updateMatrix();gfog.setMatrixAt(i,dum.matrix)}gfog.instanceMatrix.needsUpdate=true}

// крысы
const RN=14;
const mergeShapes=list=>{const p=[];const m=new THREE.Matrix4(),v=new V3;for(const[shape,x,y,z,sx,sy,sz,rx=0,ry=0]of list){const b=BASE[shape];m.compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,0,'YXZ')),new V3(sx,sy,sz));for(let i=0;i<b.p.length;i+=3){v.set(b.p[i],b.p[i+1],b.p[i+2]).applyMatrix4(m);p.push(v.x,v.y,v.z)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p),3));return g};
const ratG=mergeShapes([['ball',0,.09,0,.085,.08,.16],['ball',0,.09,.17,.05,.048,.07],['ball',.035,.14,.16,.022,.028,.01],['ball',-.035,.14,.16,.022,.028,.01],['box',0,.05,-.26,.018,.016,.24],['box',.03,.04,-.42,.013,.012,.13,0,-.4]]);
const rats=new THREE.InstancedMesh(ratG,new THREE.MeshBasicMaterial({color:0x07060a}),RN);rats.frustumCulled=false;amb.add(rats);
const rat=Array.from({length:RN},()=>({x:0,z:0,a:0,v:0,t:0,on:false}));
function freeNear(x,z,min,max,pad){for(let i=0;i<8;i++){const a=rnd(6.283),d=rnd(max,min),u=x+Math.sin(a)*d,w=z+Math.cos(a)*d;if(Math.abs(u)<L.x-.5&&w>L.z0+.5&&w<L.z1-.5&&free(u,w,pad))return[u,w]}return null}
function ratTick(dt,n,px,pz){rats.count=n;for(let i=0;i<n;i++){const q=rat[i];let dx=q.x-px,dz=q.z-pz,d=Math.hypot(dx,dz);
  if(!q.on||d>30){const p=freeNear(px,pz,q.on?14:6,24,.3);if(p){[q.x,q.z]=p;q.a=rnd(6.283);q.t=rnd(2);q.v=0;q.on=true}dx=q.x-px;dz=q.z-pz;d=Math.hypot(dx,dz)}
  q.t-=dt;if(d<4.5&&q.v<3){q.a=Math.atan2(dx,dz)+rnd(.8,-.8);q.v=rnd(6,4);q.t=rnd(1.2,.6)}else if(q.t<0){q.t=rnd(2.2,.3);q.v=Math.random()<.55?rnd(2.2,.8):0;q.a+=rnd(1.8,-1.8)}
  if(q.v){const u=q.x+Math.sin(q.a)*q.v*dt,w=q.z+Math.cos(q.a)*q.v*dt;if(Math.abs(u)<L.x&&w>L.z0&&w<L.z1&&free(u,w,.1)){q.x=u;q.z=w}else q.a+=Math.PI*rnd(1.3,.7)}
  dum.position.set(q.x,q.v?Math.abs(Math.sin(S.t*22+i))*.03:0,q.z);dum.rotation.set(0,q.a+(q.v?Math.sin(S.t*18+i)*.12:0),0);dum.scale.setScalar(q.on?1.05:0);dum.updateMatrix();rats.setMatrixAt(i,dum.matrix)}rats.instanceMatrix.needsUpdate=true}

// вороны: стая в небе и те, что сидят на земле и взлетают
const BN=22,birdM=new THREE.MeshBasicMaterial({color:0x040406,side:THREE.DoubleSide});
const wingG=new THREE.BufferGeometry();wingG.setAttribute('position',new THREE.BufferAttribute(new Float32Array([0,0,.11, .62,0,-.08, 0,0,-.12, .3,0,.05, .62,0,-.08, 0,0,.11]),3));
const bodyG=mergeShapes([['ball',0,0,0,.09,.085,.22],['ball',0,.06,.2,.055,.055,.07],['cone',0,.055,.3,.022,.09,.022,HP],['box',0,.01,-.27,.11,.012,.18]]);
const bodies=new THREE.InstancedMesh(bodyG,birdM,BN),wings=new THREE.InstancedMesh(wingG,birdM,BN*2);bodies.frustumCulled=wings.frustumCulled=false;amb.add(bodies,wings);
const crow=Array.from({length:8},()=>({x:0,y:0,z:0,a:0,t:0,st:0}));
const flock=Array.from({length:BN},()=>({r:rnd(18,5),p:rnd(6.283),y:rnd(22,13),v:rnd(.34,.18),f:rnd(9,6)}));
const _bm=new THREE.Matrix4(),_w=new THREE.Matrix4(),_rz=new THREE.Matrix4();let bi=0;
function bird(x,y,z,a,flap,fold){dum.position.set(x,y,z);dum.rotation.set(0,a,0);dum.scale.setScalar(1);dum.updateMatrix();_bm.copy(dum.matrix);bodies.setMatrixAt(bi,_bm);
 for(const s of[0,1]){_w.makeScale((s?-1:1)*(fold?.3:1),1,1);_rz.makeRotationZ(s?-flap:flap);_w.premultiply(_rz).premultiply(_bm);wings.setMatrixAt(bi*2+s,_w)}bi++}
let fx0=0,fz0=0;
function birdTick(dt,t,nf,nc,px,pz){bi=0;fx0=lerp(fx0,px,Math.min(1,dt*.12));fz0=lerp(fz0,pz-14,Math.min(1,dt*.12));
 for(let i=0;i<nf;i++){const q=flock[i],an=q.p+t*q.v,x=fx0+Math.cos(an)*q.r,z=fz0+Math.sin(an)*q.r*.8;bird(x,q.y+Math.sin(t*.8+q.p)*1.2,z,Math.atan2(-Math.sin(an),Math.cos(an)*.8),Math.sin(t*q.f+q.p)*(Math.sin(t*.7+q.p*3)>.2?.6:.08)+.1,false)}
 for(let i=0;i<nc;i++){const q=crow[i];
  if(q.st===0){const p=freeNear(px,pz,9,24,.6);if(p){[q.x,q.z]=p;q.y=.12;q.a=rnd(6.283);q.st=1;q.t=rnd(2)}else continue}
  if(q.st===1){const d=Math.hypot(q.x-px,q.z-pz);if(d<6.5||S.recoil>0&&d<14){q.st=2;q.t=0;q.a=Math.atan2(q.x-px,q.z-pz)+rnd(.9,-.9)}else if(d>34)q.st=0;if((q.t-=dt)<-.6){q.t=rnd(3,.5);q.a+=rnd(1,-1)}bird(q.x,q.y+(q.t<0?-.02:0),q.z,q.a,-.35,true)}
  else{q.t+=dt;const v=3+q.t*3;q.x+=Math.sin(q.a)*v*dt;q.z+=Math.cos(q.a)*v*dt;q.y+=(3.6-Math.min(2.4,q.t))*dt;bird(q.x,q.y,q.z,q.a,Math.sin(t*19+i)*.8,false);if(q.t>6){q.st=3;q.t=rnd(14,6)}}
  if(q.st===3&&(q.t-=dt)<0)q.st=0}
 bodies.count=bi;wings.count=bi*2;bodies.instanceMatrix.needsUpdate=wings.instanceMatrix.needsUpdate=true}

// ======== небо и дальний план ========
const far=new THREE.Group();far.name='w2far';scene.add(far);
const farA=new THREE.MeshBasicMaterial({fog:false,side:THREE.DoubleSide}),farB=farA.clone(),winFar=new THREE.PointsMaterial({color:0xffd890,size:1.7,sizeAttenuation:false,fog:false,transparent:true,opacity:.85,depthWrite:false});
const HOR={};
function horizon(kind){if(HOR[kind])return HOR[kind];const g=new THREE.Group();seed_(kind.length*131+kind.charCodeAt(0));const lights=[];
 [[140,farA,1],[172,farB,1.45]].forEach(([R,m,hk],layer)=>{const p=[];const tri=(a,b,c)=>p.push(...a,...b,...c),at=(an,y,rad=R)=>[Math.sin(an)*rad,y,Math.cos(an)*rad],
   rect=(a0,a1,y0,y1)=>{tri(at(a0,y0),at(a1,y0),at(a1,y1));tri(at(a0,y0),at(a1,y1),at(a0,y1))};
  if(kind==='forest'){ // горы и ели
   if(layer){let h=20,an=0;while(an<TAU){const na=an+rr(.08,.2),nh=clamp(h+rr(-11,11),9,34);tri(at(an,-6),at(na,-6),at(na,nh));tri(at(an,-6),at(na,nh),at(an,h));an=na;h=nh}}
   else for(let an=0;an<TAU;an+=rr(.012,.026)){const w=rr(.012,.022),h=rr(6,14);tri(at(an-w,-4),at(an+w,-4),at(an,h));tri(at(an-w*.7,h*.35),at(an+w*.7,h*.35),at(an,h*1.2))}}
  else{for(let an=0;an<TAU;){const w=rr(.025,.07),h=rr(6,kind==='plant'?18:28)*hk*(r()<.08?1.6:1),a1=Math.min(TAU,an+w);rect(an,a1,-6,h);const t=r();
     {const k=r(),m=(an+a1)/2,W=a1-an,up=W*R*.5; // верх дома: скат, купол или пролом — без ровных кубиков
      if(k<.34)tri(at(an,h),at(a1,h),at(m,h+Math.min(7,up)));
      else if(k<.56)for(let i=0;i<8;i++){const u=Math.PI*i/8,v=Math.PI*(i+1)/8;tri(at(m,h),at(m-Math.cos(u)*W/2,h+Math.sin(u)*Math.min(8,up)),at(m-Math.cos(v)*W/2,h+Math.sin(v)*Math.min(8,up)))}
      else for(let i=0;i<5;i++)tri(at(an+W*i/5,h),at(an+W*(i+1)/5,h),at(an+W*(i+r())/5,h+rr(.5,5)))}
     if(t<.25)rect(an+w*.3,an+w*.7,h,h+rr(2,5));else if(t<.33){rect(an+w*.45,an+w*.55,h,h+rr(6,11));lights.push(...at(an+w*.5,h+10,R-1))}else if(t<.42&&kind==='burn'){tri(at(an,h),at(a1,h),at(an,h+rr(2,7)))}
     if(layer===0&&kind!=='burn')for(let i=0;i<6;i++)if(r()<.3)lights.push(...at(an+r()*w,rr(1,h-1),R-1));
     if(layer===0&&kind==='burn')for(let i=0;i<9;i++)if(r()<.5)lights.push(...at(an+r()*w,rr(1,h),R-1));
     an=a1+(r()<.3?rr(.008,.03):.002)}
    if(kind==='plant'){for(let i=0;i<9;i++){const an=r()*TAU,h=rr(24,44),w=.014;tri(at(an-w,0,R-2),at(an+w,0,R-2),at(an+w*.6,h,R-2));tri(at(an-w,0,R-2),at(an+w*.6,h,R-2),at(an-w*.6,h,R-2));lights.push(...at(an,h+1,R-3))}}}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p),3));const mesh=new THREE.Mesh(geo,m);mesh.frustumCulled=false;mesh.renderOrder=0;g.add(mesh)});
 if(lights.length){const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(lights),3));const q=new THREE.Points(geo,winFar);q.frustumCulled=false;g.add(q)}
 g.visible=false;far.add(g);return HOR[kind]=g}
const starM=new THREE.PointsMaterial({color:0xffffff,size:1.6,sizeAttenuation:false,fog:false,transparent:true,depthWrite:false});
const stars=(()=>{const p=[];seed_(41);for(let i=0;i<420;i++){const a=r()*TAU,h=Math.pow(r(),.8)*.95+.08,c=Math.sqrt(1-Math.min(1,h*h));p.push(Math.sin(a)*c*188,h*188,Math.cos(a)*c*188)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p),3));const s=new THREE.Points(g,starM);s.frustumCulled=false;far.add(s);return s})();
const cloudTex=(()=>{const c=document.createElement('canvas');c.width=256;c.height=96;const x=c.getContext('2d');seed_(53);for(let i=0;i<70;i++){const u=rr(36,220),v=48+rr(-16,16)*(1-Math.abs(u-128)/128),q=rr(10,30),g=x.createRadialGradient(u,v,0,u,v,q);g.addColorStop(0,'rgba(255,255,255,.22)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(u-q,v-q,q*2,q*2)}return new THREE.CanvasTexture(c)})();
const cloudM=new THREE.MeshBasicMaterial({map:cloudTex,transparent:true,depthWrite:false,fog:false,opacity:.4,side:THREE.DoubleSide});
const clouds=new THREE.Group();far.add(clouds);
for(let i=0;i<14;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),cloudM),a=i/14*TAU+rnd(.3),y=rnd(80,26),rad=176;m.position.set(Math.sin(a)*rad,y,Math.cos(a)*rad);m.lookAt(0,y*.4,0);m.scale.set(rnd(120,60),rnd(30,14),1);m.renderOrder=-.5;clouds.add(m)}
const _a=new THREE.Color(),_b=new THREE.Color();
const themePrev=applyTheme;applyTheme=function(n,to,k){themePrev(n,to,k);
 const fog=scene.fog.color,A=TH[n],B=TH[to||n];_a.setHex(A.c[1]).lerp(_b.setHex(B.c[1]),k||0);
 farA.color.copy(fog).lerp(_a,.62).multiplyScalar(.72);farB.color.copy(fog).lerp(_a,.34).multiplyScalar(.93);
 cloudM.color.copy(_a).lerp(fog,.35).multiplyScalar(n==='burn'?.45:.8);if(n==='dawn'||to==='dawn'&&k>.5)cloudM.color.lerp(moon.material.color,.4);
 fogM.color.copy(fog).lerp(moon.material.color,.35);
 // небо с разводами туч и заревом вокруг светила
 const p=domeGeo.attributes.position,q=domeGeo.attributes.color;for(let i=0;i<p.count;i++){const x=p.getX(i)/200,y=p.getY(i)/200,z=p.getZ(i)/200;
  const cl=Math.sin(x*7+z*3+Math.sin(y*9))*Math.sin(z*6-x*2+y*14),gl=Math.pow(Math.max(0,x*-.3+y*.26+z*-.91),6);const s=1-Math.max(0,cl)*.3*clamp(y*4,0,1);
  _b.setRGB(q.getX(i),q.getY(i),q.getZ(i)).multiplyScalar(s).lerp(moon.material.color,gl*.3);q.setXYZ(i,_b.r,_b.g,_b.b)}q.needsUpdate=true};

// ======== декорации для катсцен ========
{const B=new Build();seed_(61);
 // хижина: ковёр, фотография, паутина, мусор, кровь
 const[X,Z]=SET.cabin;B.group(X,0,Z,0,()=>{
  B.add('box',0x3a1410,-.3,.014,.1,2.6,.012,1.7);B.add('box',0x6a4a24,-.3,.022,.1,2.3,.006,1.4);B.add('box',0x3a1410,-.3,.027,.1,2,.006,1.1);
  for(const[x,y,w,h]of[[.55,1.7,.36,.28],[1.55,1.62,.26,.34],[-3.1,1.75,.4,.3]]){B.add('box',0x1c1008,x,y,-2.98,w,h,.04);B.add('box',0x8a9a98,x,y,-2.955,w-.07,h-.07,.01);B.add('box',0x2a3a40,x,y-h*.14,-2.948,w-.1,h*.3,.006);B.add('ball',0x141414,x-.04,y,-2.945,.035,.04,.006);B.add('ball',0x141414,x+.05,y-.01,-2.945,.032,.038,.006)}
  for(const[x,s]of[[-4.35,1],[4.35,-1]])for(let i=0;i<5;i++){B.wire(x,3.1-i*.16,-2.95,x+s*(.9-i*.16),3.12,-2.95,.05,4);B.wire(x,3.1-i*.16,-2.95,x,3.12,-2.95+(.9-i*.16),.05,4)}
  for(let i=0;i<34;i++){const x=rr(-4,4),z=rr(-1.2,3);B.add('box',pick([0x5a4a30,0x2a1c10,0x8a8470]),x,.018,z,rr(.03,.14),.008,rr(.02,.08),0,r()*6)}
  for(let i=0;i<4;i++)B.add('cyl',0xb89438,1+rr(-.2,.5),.83,-2.3+rr(-.08,.08),.012,.06,.012,HP,r()*6);
  B.add('cyl',0x9ab0b8,.62,.875,-2.28,.045,.11,.045);B.add('box',0xc8c0b0,1.25,.822,-2.25,.24,.008,.18,0,.4);
  B.add('box',0x9a9488,-.3,.03,-1.45,.28,.02,.16,0,.7);B.decal(0,-.3,.045,-1.45,.34,.3,1,BLOOD[1]);B.decal(5,2.4,.02,-1.6,1.8,.7,HP,0x1a0c08);B.decal(4,-2,.016,1.6,2.4,2.4,0,0x000000);B.decal(4,3,.016,1,2,2,1,0x000000);
  for(let i=0;i<9;i++)B.add('box',pick([0x2a1a0e,0x1c120a]),-3.9+rr(-.2,.2),.96+(i%3)*.09,-1+i*.11,.55,.085,.085,0,rr(-.2,.2))});
 // комната лаборатории: кабели, бумаги, мониторы
 const[X3,Z3]=SET.room;B.group(X3,0,Z3,0,()=>{
  for(let i=0;i<150;i++){const x=rr(-4.2,4.2),z=rr(-6.8,6);B.add('box',pick([0x9aa8a4,0x788884,0x4a5a58]),x,.018+r()*.012,z,.18,.005,.26,0,r()*6)}
  for(const s of[-1,1]){for(let i=0;i<5;i++){B.wire(s*3.4,2.65,-5+i*3,s*4.4,4.6,-5+i*3+rr(-1,1),.2,5);B.wire(s*3.4,.05,-5+i*3,0,.05,-4,.0,6);B.add('cyl',0x20403c,s*3.4,2.66,-5+i*3,.65,.14,.65);B.add('cyl',0x20403c,s*3.4,.1,-5+i*3,.68,.2,.68)}
   for(let i=0;i<3;i++){const x=s*(1.6+i*.7);B.add('box',0x0a1414,x,2.3,-7.3,.62,.46,.06);B.add('box',i===1&&s>0?0xa0202a:0x2a8a70,x,2.3,-7.26,.52,.36,.01,0,0,0,true);for(let k=0;k<4;k++)B.add('box',0x9affd0,x-.08+rr(-.05,.05),2.42-k*.08,-7.25,rr(.14,.3),.018,.004,0,0,0,true)}}
  B.sign(11,0,3.6,-7.32,3.2);B.decal(0,1.2,.022,-2,1.6,1.6,1,BLOOD[0]);B.decal(2,-1.6,.022,1,3,.8,1.3,BLOOD[1]);B.wall(3,-4.32,1.5,-1.5,.5,.55,HP,BLOOD[1])});
 B.finish(sets);
 // дорога из катсцены: мусор, брошенные машины, столбы — едут вместе с лесом
 const RB=new Build();seed_(67);
 for(let z=-90;z<94;z+=1.7){const s=r()<.5?-1:1;litter(RB,s*rr(.4,3.3),.025,z);if(r()<.2)blood(RB,rr(-3,3),.03,z,rr(.8,2))}
 for(let i=0;i<7;i++){const z=-84+i*26,s=i%2?1:-1;wreck(RB,s*rr(5.3,5.9),z,rr(-.6,.6),i%3===0);if(i%2===0)corpse(RB,-s*rr(2.6,3.3),.02,z+9);else suitcase(RB,-s*3,.02,z+11)}
 for(let z=-88;z<94;z+=23){skeletonPole(RB,-6.4,z,7.6);RB.wire(-7.1,7.3,z,-7.1,7.3,z+23,.9);RB.wire(-5.7,7.3,z,-5.7,7.3,z+23,.7)}
 for(const[z,i]of[[-60,2],[10,13],[66,4]]){RB.add('cyl',0x0c0a08,4.9,1.1,z,.06,2.2,.06);RB.sign(i,4.9,2.3,z+.05,2,0);RB.add('box',0x0c0a08,4.9,2.3,z,2,.52,.05)}
 for(let i=0;i<150;i++){const s=r()<.5?-1:1;bush(RB,s*rr(4.5,11),0,rr(-90,94),rr(.8,1.8),0x0c1612)}
 const tmp=new THREE.Group();RB.finish(tmp);for(const m of tmp.children){m.userData.own=false}
 SET.mover.add(tmp);SET.mover2.add(tmp.clone())}

// ======== кадр ========
const bulbs=new THREE.Color();let T=0,last=null;
function reset(){for(const q of rat)q.on=false;for(const q of crow)q.st=0}
function tick(dt){T+=dt;const W=levelG.userData.w2,cut=camera.position.x>500;
 if(W!==last){last=W;reset();if(W){fx0=camera.position.x;fz0=camera.position.z-14}}
 const flat=levelG.scale.y<.6,cfg=W&&W.cfg,onLevel=!!W&&!cut&&!flat;
 amb.visible=(onLevel||cut&&!flat);far.visible=onLevel;
 skyG.visible=!(onLevel&&cfg.indoor);
 const k=renderer.domElement.height*.5/Math.tan(camera.fov*Math.PI/360)*(camera.zoom||1),cx=camera.position.x,cz=camera.position.z;
 // неон мигает
 const nb=Math.sin(T*23)>.93||Math.sin(T*3.1)*Math.sin(T*7.7)>.82?.3:1;neonM.color.setScalar(nb);
 if(!amb.visible)return;
 dark.begin();lit.begin();
 if(cut){flakes.visible=false;gfog.visible=rats.visible=bodies.visible=wings.visible=false;
  // пылинки в хижине, лаборатории и воспоминаниях; пузыри в колбах
  for(let i=0;i<46;i++){const q=fl[i];lit.put(wrap(q[0]+Math.sin(T*.2+q[3])*.5,cx,3.5),((q[1]*3+T*.04*q[4])%3)+.1,wrap(q[2]+Math.cos(T*.17+q[3])*.5,cz,3.5),.025,cDust,.16+.1*Math.sin(T+q[3]*5))}
  const[X3,Z3]=SET.room;if(Math.abs(cz-Z3)<40)for(let i=0;i<60;i++){const s=i%2?1:-1,j=(i>>1)%5,q=fl[i],ph=(q[1]+T*.22*q[4])%1;lit.put(X3+s*(3.4-.6)+Math.sin(q[3]*9+T*2)*.06,.3+ph*2.2,Z3-5+j*3+(q[3]/6-.5)*.8,.06,cWat,.45*(1-ph))}
  dark.end(k);lit.end(k);return}
 const px=S.mode==='play'?pos.x:cx,pz=S.mode==='play'?pos.z:cz-5,heavy=lite()?.65:1,near=(x,z,d)=>Math.abs(x-cx)<d&&Math.abs(z-cz)<d;
 setParts(cfg.part);flakes.visible=true;flakeTick(T,PART[cfg.part],cx,cz);
 gfog.visible=cfg.fogp>0;if(gfog.visible){fogM.opacity=cfg.fogp;fogTick(T,cx,cz)}
 rats.visible=cfg.rats>0;if(rats.visible)ratTick(dt,cfg.rats,px,pz);
 bodies.visible=wings.visible=cfg.birds+cfg.crows>0;if(bodies.visible)birdTick(dt,T,Math.round(cfg.birds*heavy),cfg.crows,px,pz);
 // огонь
 let n=0;for(const[x,y,z,s,o]of W.fire){if(!near(x,z,55)||++n>18)continue;const m=lite()?6:9;for(let i=0;i<m;i++){const ph=(i/m+T*(.9+o*.5)+o)%1,w=Math.sin(T*5+i*2.3+o*9)*s*.22*(1-ph*.4);
   cL.copy(cHot).lerp(cMid,Math.min(1,ph*2.2));if(ph>.45)cL.lerp(cRed,(ph-.45)*1.8);lit.put(x+w,y+ph*s*1.9,z+Math.cos(i*4.1+T*3)*s*.2,s*(1.25-ph*.85),cL,(1-ph)*.75)}
  lit.put(x,y+s*.5,z,s*4.2,cRed,.3+.06*Math.sin(T*11+o*20));
  for(let i=0;i<3;i++){const ph=(i/3+T*.35+o*3)%1;lit.put(x+Math.sin(ph*9+i)*s*.6+ph*1.5,y+ph*s*7,z+Math.cos(ph*7+i)*.5,.06,cCin,1-ph)}}
 // дым
 n=0;for(const[x,y,z,s,o]of W.smoke){if(!near(x,z,90)||++n>16)continue;for(let i=0;i<6;i++){const ph=(i/6+T*.085+o)%1;dark.put(x+ph*ph*s*5+Math.sin(ph*6+i+o*9)*s*.5,y+ph*s*8,z+Math.cos(ph*5+i*2)*s*.4,s*(.9+ph*3.4),W.burn?cSmB:cSm,Math.min(1,ph*6)*(1-ph)*.62)}}
 // пар из труб
 for(const[x,y,z,dir,o]of W.steam){if(!near(x,z,30))continue;const cyc=(T*.28+o*3)%1;if(cyc>.6)continue;for(let i=0;i<5;i++){const ph=(i/5+T*1.1+o)%1;dark.put(x+dir*ph*2.6,y+ph*ph*1.1,z+Math.sin(i*3+T)*.15*ph,.25+ph*1.1,cStm,(1-ph)*.3*Math.sin(cyc/.6*Math.PI))}}
 // искры с обрывов
 for(const[x,y,z,o]of W.spark){if(!near(x,z,34))continue;const per=1.6+(o%1.9),u=(T+o)%per;if(u>.55)continue;const seedk=Math.floor((T+o)/per);if(u<.12)lit.put(x,y,z,1.3,cSpk,1-u*7);
   for(let i=0;i<9;i++){const a=i*2.4+seedk*1.7,v=.5+((i*7+seedk*3)%5)*.28;lit.put(x+Math.cos(a)*v*u,y+Math.sin(i*5+seedk)*v*u-4.5*u*u,z+Math.sin(a)*v*u,.09,i%3?cSpk:cHot,1-u*1.8)}}
 // лампы: 1 тлеет, 2 дышит, 3 мигает, 4 маяк, 5 ровный
 for(const[x,y,z,s,c,mode,o]of W.lamps){if(!near(x,z,48))continue;let a=.32;
   if(mode===1)a=.22+.2*Math.abs(Math.sin(T*3+o)*Math.sin(T*7.3+o*2));else if(mode===2)a=.28+.16*Math.sin(T*1.6+o);else if(mode===3)a=Math.sin(T*1.3+o)>.55?(Math.sin(T*31+o*7)>0?.45:.04):.3;else if(mode===4)a=Math.pow(Math.max(0,Math.sin(T*4.2+o)),6)*.8+.05;
   cL.setHex(c);lit.put(x,y,z,s,cL,a)}
 // глаза в чаще
 for(const[x,y,z,o]of W.eyes){if(!near(x,z,42))continue;const u=Math.sin(T*.23+o*3);if(u<.35||Math.sin(T*1.9+o*11)>.96)continue;const s=x>0?-1:1,a=Math.min(1,(u-.35)*3);lit.put(x,y,z-.09,.17,cEye,a);lit.put(x+s*.02,y,z+.09,.17,cEye,a)}
 // капли с потолка
 for(const[x,z,o]of W.drip){if(!near(x,z,20))continue;const h=cfg.indoor||6,u=(T*.55+o)%1.6;if(u<1)lit.put(x,h-u*u*h,z,.07,cDrip,.8);else if(u<1.3)lit.put(x,.06,z,.12+(u-1)*1.2,cDrip,(1.3-u)*1.6)}
 // брызги дождя
 if(rain.visible&&!cfg.indoor)for(let i=0;i<(lite()?45:80);i++){const q=fl[i],ph=(T*2.6*q[4]+q[1])%1,c=Math.floor(T*2.6*q[4]+q[1]);lit.put(wrap(q[0]+c*7.31,cx,9),(W.y||0)+.06,wrap(q[2]+c*3.77,cz,9),.05+ph*.2,cSplash,(1-ph)*.5)}
 // блики на воде
 if(W.water)for(let i=0;i<70;i++){const q=fl[i],u=Math.max(0,Math.sin(T*q[4]*2.2+q[3]*7)),x=(i%2?1:-1)*(9.8+q[0]*.9);lit.put(x,.08,wrap(q[2]*2+T*.6,cz,30),.3+u*.3,cWat,u*u*u*.55)}
 dark.end(k);lit.end(k);
 // дальний план и небо
 const hk=cfg.sky;for(const h in HOR)HOR[h].visible=h===hk;if(hk)horizon(hk).visible=true;
 far.position.set(cx,0,cz);clouds.visible=cfg.clouds>0;clouds.rotation.y=T*.004;cloudM.opacity=cfg.clouds;
 const day=theme==='dawn'?.15:1;stars.visible=cfg.stars>0;starM.opacity=cfg.stars*day*(.75+.08*Math.sin(T*2.3));
 winFar.opacity=theme==='dawn'?.25:.75+.1*Math.sin(T*5)}
const fxPrev=fxTick;fxTick=function(dt){fxPrev(dt);tick(dt)};
const clearPrev=resetCombat;resetCombat=function(){reset();clearPrev()};

// уровень меню уже построен раньше этого файла — одеваем его и красим небо заново
{const c=CH[S.ch];if(c&&c.level in BUILD&&!levelG.userData.w2){dress(c.level);applyTheme(theme)}}
})();
