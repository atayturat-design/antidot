// Настоящие миры внутри территорий и новые заставки раскрытия с героем в кадре.
(()=>{
const V=(x=0,y=0,z=0)=>new V3(x,y,z),TAU=Math.PI*2;
const basic=(color,o={})=>new THREE.MeshBasicMaterial({color,fog:false,...o}),clear=(color,op,o={})=>basic(color,{transparent:true,opacity:op,depthWrite:false,side:THREE.DoubleSide,...o});
const G={box:new THREE.BoxGeometry(1,1,1),cyl:new THREE.CylinderGeometry(1,1,1,10),cone:new THREE.ConeGeometry(1,1,7),ball:new THREE.SphereGeometry(1,14,10),ring:new THREE.TorusGeometry(1,.035,6,56),
 thick:new THREE.TorusGeometry(1,.11,8,48),disc:new THREE.CircleGeometry(1,48),plane:new THREE.PlaneGeometry(1,1),tri:new THREE.CircleGeometry(1,3)};
const lite=()=>document.body.classList.contains('lite'),few=n=>lite()?Math.ceil(n/2):n;
const M=(par,geo,mat,x=0,y=0,z=0,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0)=>{const q=new THREE.Mesh(geo,mat);q.position.set(x,y,z);q.scale.set(sx,sy,sz);q.rotation.set(rx,ry,rz);par.add(q);return q};
const dummy=new THREE.Object3D;
// много одинаковых мелочей одним вызовом отрисовки
function inst(par,geo,mat,n,place){const m=new THREE.InstancedMesh(geo,mat,n),set=i=>{dummy.position.set(0,0,0);dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);place(i,dummy);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)};for(let i=0;i<n;i++)set(i);m.frustumCulled=false;m.refresh=()=>{for(let i=0;i<n;i++)set(i);m.instanceMatrix.needsUpdate=true};par.add(m);return m}
// неподвижные детали одного цвета склеиваются в одну: меньше работы телефону
function compact(group){const by=new Map();for(const o of[...group.children])if(o.isMesh&&!o.isInstancedMesh&&!o.material.map&&!o.userData.keep){let l=by.get(o.material);if(!l)by.set(o.material,l=[]);l.push(o)}
 for(const[mat,l]of by){if(l.length<2)continue;const pos_=[];for(const o of l){o.updateMatrix();const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();q.applyMatrix4(o.matrix);const a=q.attributes.position.array;for(let i=0;i<a.length;i++)pos_.push(a[i]);q.dispose();group.remove(o)}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos_,3));geo.computeBoundingSphere();group.add(new THREE.Mesh(geo,mat))}return group}
const texCache={};
function tex(id,w,h,draw){if(texCache[id])return texCache[id];const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return texCache[id]=new THREE.CanvasTexture(c)}
const clockTex=()=>tex('clock',512,512,x=>{x.clearRect(0,0,512,512);x.fillStyle='#1c1208';x.beginPath();x.arc(256,256,250,0,7);x.fill();x.strokeStyle='#ffc070';x.lineWidth=12;x.stroke();x.lineWidth=3;x.beginPath();x.arc(256,256,212,0,7);x.stroke();
 for(let i=0;i<60;i++){const a=i/60*TAU;x.lineWidth=i%5?3:9;x.beginPath();x.moveTo(256+Math.sin(a)*(i%5?232:222),256-Math.cos(a)*(i%5?232:222));x.lineTo(256+Math.sin(a)*244,256-Math.cos(a)*244);x.stroke()}
 x.fillStyle='#ffe0a8';x.font='bold 40px serif';x.textAlign='center';x.textBaseline='middle';['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].forEach((s,i)=>{const a=i/12*TAU;x.fillText(s,256+Math.sin(a)*184,256-Math.cos(a)*184)})});

// ================= миры =================
// w: group — в центре арены, prop() — то, что можно разбить, tick() — движение
const WORLD={
 stop(w){const gold=basic(0xc89048),dark=basic(0x1c1208),face=basic(0xffffff,{map:clockTex(),transparent:true});
  M(w.g,G.disc,face,0,.12,0,9,9,1,-Math.PI/2);
  const hands=[[.34,6.4],[.5,4.2]].map(([wd,l])=>{const p=new THREE.Group();p.position.y=.16;M(p,G.box,basic(0xffe8c0),0,0,l/2,wd,.04,l);w.g.add(p);return p});
  const air=Array.from({length:few(260)},()=>({x:rnd(17,-17),y:rnd(8,.3),z:rnd(17,-17),r:rnd(6)}));
  inst(w.g,G.box,clear(0xfff0d0,.7),air.length,(i,o)=>{const q=air[i];o.position.set(q.x,q.y,q.z);o.scale.set(.025,.28,.025)});
  const shards=Array.from({length:few(34)},()=>({a:rnd(TAU),r:rnd(17,7),y:rnd(7,1.5),s:rnd(.5,.15),t:rnd(6)}));
  inst(w.g,G.box,gold,shards.length,(i,o)=>{const q=shards[i];o.position.set(Math.sin(q.a)*q.r,q.y,Math.cos(q.a)*q.r);o.rotation.set(q.t,q.t*2,q.t*.5);o.scale.set(q.s,q.s*.3,q.s*1.6)});
  for(let i=0;i<8;i++){const a=i/8*TAU+.4,r=i%2?12:15.5;w.prop(Math.sin(a)*r,Math.cos(a)*r,.8,a+Math.PI,g=>{M(g,G.box,dark,0,3,0,1.5,6,1);M(g,G.cone,gold,0,6.7,0,1.2,1.4,1.2,0,Math.PI/4);M(g,G.disc,face,0,4.8,.52,.85);M(g,G.box,gold,0,5.05,.54,.06,.55,.02);M(g,G.box,gold,.2,4.8,.54,.42,.06,.02);M(g,G.ring,gold,0,2.2,.52,.5);M(g,G.box,gold,0,1.6,.52,.06,1.2,.03,0,0,.45);M(g,G.ball,gold,-.26,1.05,.52,.2,.2,.05)})}
  const pend=new THREE.Group();pend.position.set(0,13,-16.5);M(pend,G.box,gold,0,-5,0,.15,10,.15);M(pend,G.disc,gold,0,-10.4,0,1.6);pend.rotation.z=.38;w.g.add(pend);
  w.tick=(t)=>{const jerk=Math.floor(t)*.1047;hands[0].rotation.y=-jerk;hands[1].rotation.y=2-jerk/12}},

 blood(w){const n=lite()?30:48,sea=new THREE.PlaneGeometry(44,44,n,n);sea.rotateX(-Math.PI/2);const P=sea.attributes.position,col=new Float32Array(P.count*3);sea.setAttribute('color',new THREE.BufferAttribute(col,3));
  const m=new THREE.Mesh(sea,basic(0xffffff,{vertexColors:true,transparent:true,opacity:.82}));m.position.y=.2;m.frustumCulled=false;w.g.add(m);
  const bone=basic(0xd8c4a8),dk=basic(0x2a0004);
  for(let i=0;i<10;i++){const a=i/10*TAU,r=13.5;w.prop(Math.sin(a)*r,Math.cos(a)*r,.7,a+Math.PI,g=>{for(let j=0;j<6;j++){const u=j/5;M(g,G.cone,bone,0,.6+j*1.05,u*u*3.2,.42-u*.28,1.4,.42-u*.28,u*1.15)}M(g,G.ball,dk,0,.2,0,1,.5,1)})}
  inst(w.g,G.ball,bone,few(46),(i,o)=>{const a=i*2.4,r=6+(i*7%11);o.position.set(Math.sin(a)*r,.28,Math.cos(a)*r);o.scale.set(.22,.2,.26)});
  M(w.g,G.disc,basic(0x050000),0,10,-19,4.2);M(w.g,G.thick,basic(0xff3038),0,10,-18.9,4.3);
  const rain=Array.from({length:few(150)},()=>({x:rnd(16,-16),y:rnd(9),z:rnd(16,-16),v:rnd(9,5)}));
  const drops=inst(w.g,G.box,clear(0xc01020,.85),rain.length,(i,o)=>{const q=rain[i];o.position.set(q.x,q.y,q.z);o.scale.set(.035,.34,.035)});
  let odd=0;w.tick=(t,dt)=>{for(const q of rain){q.y-=q.v*dt;if(q.y<0)q.y=9}drops.refresh();if((odd^=1))return;
   for(let i=0;i<P.count;i++){const x=P.getX(i),z=P.getZ(i),d=Math.hypot(x,z),h=Math.sin(d*1.1-t*3)*.11+Math.sin(x*.7+t*1.7)*.07+Math.sin(z*.9-t*2.1)*.06;P.setY(i,h);const k=clamp(.34+h*2.2,.12,.9);col[i*3]=k;col[i*3+1]=k*.03;col[i*3+2]=k*.08}
   P.needsUpdate=true;sea.attributes.color.needsUpdate=true}},

 puppet(w){const wood=basic(0x3a2008),gold=basic(0xd8a030),red=[basic(0x8a1020),basic(0x52060f)],black=basic(0x0c0604),skin=basic(0xe8d0b0);
  inst(w.g,G.box,wood,24,(i,o)=>{o.position.set((i-11.5)*1.25,.11,0);o.scale.set(1.18,.03,Math.sqrt(Math.max(1,225-((i-11.5)*1.25)**2))*2)});
  const curtain=new THREE.Group();w.g.add(curtain);const folds=few(64);
  const cur=[0,1].map(k=>inst(curtain,G.cyl,red[k],folds/2,(i,o)=>{const a=Math.PI*.42+(i*2+k)/folds*Math.PI*1.16;o.position.set(Math.sin(a)*17,4.5,Math.cos(a)*17);o.scale.set(.66,9,.66)}));
  for(const s of[-1,1])M(w.g,G.box,gold,s*11,5,-13,.8,10,.8);M(w.g,G.box,gold,0,10,-13,23,.9,.9);inst(w.g,G.cone,red[0],18,(i,o)=>{o.position.set((i-8.5)*1.25,9,-13);o.scale.set(.7,1.3,.3);o.rotation.x=Math.PI});
  inst(w.g,G.ball,basic(0xffe8a0),24,(i,o)=>{const a=-1.3+i/23*2.6;o.position.set(Math.sin(a)*14.6,.3,Math.cos(a)*14.6);o.scale.setScalar(.14)});
  // зрители во тьме
  inst(w.g,G.ball,black,few(70),(i,o)=>{const row=i%3,a=-1.25+((i*13)%70)/70*2.5;o.position.set(Math.sin(a)*(17.5+row*1.3),.8+row*.9,Math.cos(a)*(17.5+row*1.3));o.scale.set(.42,.5,.42)});
  const hands=[-1,1].map(s=>{const h=new THREE.Group();h.position.set(s*6,11,-6);M(h,G.box,skin,0,0,0,2.2,.6,1.8);for(let i=0;i<4;i++){M(h,G.box,skin,(i-1.5)*.55,-.55,1,.36,1.3,.36,.6);M(h,G.box,basic(0xffe090),(i-1.5)*.55,-6,1.3,.02,10,.02)}compact(h);w.g.add(h);return h});
  for(let i=0;i<8;i++){const a=i/8*TAU+.2,r=11.5;w.prop(Math.sin(a)*r,Math.cos(a)*r,.6,a+Math.PI,g=>{M(g,G.box,wood,0,.15,0,1.3,.3,1.3);M(g,G.cyl,black,0,1.5,0,.34,1.6,.24);M(g,G.ball,skin,0,2.7,0,.36,.42,.34);M(g,G.box,black,0,2.75,.33,.34,.06,.03);for(const s of[-1,1]){M(g,G.box,wood,s*.62,1.9,0,.16,1.3,.16,0,0,s*.8);M(g,G.box,basic(0xffe090),s*1.05,5.4,0,.02,6,.02)}})}
  w.tick=t=>{curtain.rotation.y=Math.sin(t*.6)*.025;hands.forEach((h,i)=>{h.position.y=10.4+Math.sin(t*1.7+i*3)*.8;h.rotation.z=Math.sin(t*1.3+i*2)*.18})}},

 mirror(w){const glass=clear(0x9ad8f4,.26),edge=basic(0xe8faff),dark=basic(0x0a1a24),black=clear(0x02060a,.7);
  inst(w.g,G.tri,clear(0xd8f4ff,.3),few(90),(i,o)=>{const a=i*2.4,r=1.5+(i*5%14);o.position.set(Math.sin(a)*r,.13,Math.cos(a)*r);o.rotation.set(-Math.PI/2,0,i);o.scale.setScalar(.25+(i%5)*.13)});
  const panel=(x,z,face,h)=>w.prop(x,z,.7,face,g=>{M(g,G.plane,glass,0,h/2,0,2.4,h,1);for(const s of[-1,1])M(g,G.box,edge,s*1.22,h/2,0,.07,h,.07);M(g,G.box,edge,0,h,0,2.5,.09,.09);M(g,G.box,dark,0,.12,0,2.7,.24,.5);
   M(g,G.box,black,0,1,-.04,.6,1.3,.02);M(g,G.disc,black,0,1.95,-.04,.27);M(g,G.box,edge,-.5,h*.62,.02,.04,h*.5,.01,0,0,-.55)});
  for(let i=0;i<9;i++){const a=i/9*TAU;panel(Math.sin(a)*12,Math.cos(a)*12,a+Math.PI,4.6)}
  for(let i=0;i<9;i++){const a=(i+.5)/9*TAU;panel(Math.sin(a)*16,Math.cos(a)*16,a+Math.PI+.35,6.4)}
  const bits=Array.from({length:few(44)},()=>({a:rnd(TAU),r:rnd(16,5),y:rnd(9,3),s:rnd(.7,.2),v:rnd(.5,.1)}));
  let t0=0;const fly=inst(w.g,G.tri,clear(0xeafaff,.6),bits.length,(i,o)=>{const q=bits[i],a=q.a+t0*q.v*.3;o.position.set(Math.sin(a)*q.r,q.y+Math.sin(t0+i)*.4,Math.cos(a)*q.r);o.rotation.set(t0*q.v*3,t0*q.v*2,i);o.scale.setScalar(q.s)});
  w.tick=t=>{t0=t;fly.refresh()}},

 shadows(w){const black=basic(0x04020a),dim=basic(0x0d0820),red=basic(0xff3050),violet=basic(0x7a58ff);
  const hs=Array.from({length:few(56)},(_,i)=>({a:i*2.4,r:5+(i*7%12),p:rnd(6),h:rnd(2.6,1)}));let t0=0;
  const hand=(geo,n,f)=>inst(w.g,geo,black,hs.length*n,f);
  const at=(i,o,dy,dx)=>{const q=hs[i],sw=Math.sin(t0*1.6+q.p),h=q.h*(.75+sw*.25);o.position.set(Math.sin(q.a)*q.r+dx+sw*dy*.25,h*dy,Math.cos(q.a)*q.r);o.rotation.z=-sw*.28;return h};
  const arms=hand(G.cyl,1,(i,o)=>{const h=at(i,o,.5,0);o.scale.set(.1,h,.1)});
  const fingers=hand(G.cone,3,(i,o)=>{const j=i%3-1;const h=at(i/3|0,o,1,j*.16);o.position.y=h+.2;o.scale.set(.06,.45,.06);o.rotation.z-=j*.45});
  M(w.g,G.disc,basic(0xdcd0ff),6,9,-18,3);M(w.g,G.disc,black,7.2,9.7,-17.9,2.7);
  const eyes=Array.from({length:few(26)},()=>({a:rnd(TAU),r:rnd(20,16),y:rnd(5,.8),p:rnd(9)}));
  const ey=inst(w.g,G.ball,red,eyes.length*2,(i,o)=>{const q=eyes[i>>1],s=i&1?1:-1,open=Math.sin(t0*1.3+q.p)>-.8;o.position.set(Math.sin(q.a)*q.r+Math.cos(q.a)*s*.22,q.y,Math.cos(q.a)*q.r-Math.sin(q.a)*s*.22);o.scale.set(.1,open?.06:.008,.1)});
  inst(w.g,G.ring,violet,4,(i,o)=>{o.position.y=.14;o.rotation.x=Math.PI/2;o.scale.setScalar(3+i*3.6)});
  for(let i=0;i<9;i++){const a=i/9*TAU+.3,r=12.5;w.prop(Math.sin(a)*r,Math.cos(a)*r,.6,a,g=>{M(g,G.cone,black,0,2.6,0,.6,5.4,.6);for(let j=0;j<6;j++){const s=j%2?1:-1;M(g,G.cone,dim,s*.8,2+j*.55,0,.12,2.2-j*.2,.12,0,0,-s*(1.1+j*.05))}M(g,G.ball,violet,0,.15,0,.5,.1,.5)})}
  w.tick=t=>{t0=t;arms.refresh();fingers.refresh();ey.refresh()}},

 grave(w){const steel=basic(0xc8d0e0),dark=basic(0x2a0408),stone=basic(0x3c3a46),ash=basic(0xa8a4b4),N=few(150);
  const s=Array.from({length:N},(_,i)=>{const a=i*2.4,r=4+Math.sqrt(i/N)*14;return{x:Math.sin(a)*r,z:Math.cos(a)*r,rx:rnd(.28,-.28),rz:rnd(.28,-.28),ry:rnd(3),h:rnd(1.2,.8)}});
  const sword=(o,q,y,sx,sy,sz)=>{const up=V(0,y*q.h,0).applyEuler(dummy.rotation.set(q.rx,q.ry,q.rz));o.position.set(q.x+up.x,up.y,q.z+up.z);o.rotation.set(q.rx,q.ry,q.rz);o.scale.set(sx,sy*q.h,sz)};
  inst(w.g,G.box,steel,N,(i,o)=>sword(o,s[i],.8,.13,1.6,.03));inst(w.g,G.box,dark,N,(i,o)=>sword(o,s[i],1.62,.55,.09,.1));inst(w.g,G.box,dark,N,(i,o)=>sword(o,s[i],1.86,.07,.42,.07));
  M(w.g,G.box,steel,0,5,-17,1.4,10,.3,0,0,.08);M(w.g,G.box,dark,-.8,10.2,-17,4.4,.6,.6,0,0,.08);M(w.g,G.box,dark,-1,11.6,-17,.6,2.4,.6,0,0,.08);
  for(let i=0;i<9;i++){const a=i/9*TAU+.5,r=i%2?10:13;w.prop(Math.sin(a)*r,Math.cos(a)*r,.8,a+Math.PI,g=>{if(i%2){M(g,G.box,stone,0,1.1,0,1.5,2.2,.4);M(g,G.cyl,stone,0,2.2,0,.75,.4,.75,Math.PI/2)}else{M(g,G.box,stone,0,1.8,0,.4,3.6,.35);M(g,G.box,stone,0,2.6,0,1.8,.4,.35)}M(g,G.box,dark,0,.1,0,2,.2,1)})}
  const fl=Array.from({length:few(160)},()=>({x:rnd(17,-17),y:rnd(9),z:rnd(17,-17),p:rnd(6)}));let t0=0;
  const flakes=inst(w.g,G.box,ash,fl.length,(i,o)=>{const q=fl[i];o.position.set(q.x+Math.sin(t0+q.p)*.6,(q.y-t0*.7+900)%9,q.z);o.rotation.set(t0*2+q.p,q.p,t0);o.scale.set(.09,.012,.07)});
  w.tick=t=>{t0=t;flakes.refresh()}},

 // без купола: улица остаётся, вокруг вырастает своё
 shrine(w){const red=basic(0x9a140c),black=basic(0x0c0405),lamp=basic(0xffb060);w.gates=[];
  for(let i=0;i<4;i++){const a=i/4*TAU+Math.PI/4,x=Math.sin(a)*6.5,z=Math.cos(a)*6.5,g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=a;
   for(const s of[-1,1])M(g,G.cyl,red,s*1.5,2,0,.19,4,.19);M(g,G.box,black,0,4.2,0,4.4,.34,.5);M(g,G.box,red,0,3.5,0,3.6,.24,.3);compact(g);const sh=M(g,G.plane,clear(0xff4a2a,.16),0,1.9,0,2.8,3.6,1);w.g.add(g);w.gates.push({x:w.center.x+x,z:w.center.z+z,sheet:sh,cd:0})}
  for(let i=0;i<10;i++){const a=i/10*TAU,g=new THREE.Group();g.position.set(Math.sin(a)*11,0,Math.cos(a)*11);M(g,G.box,black,0,.8,0,.24,1.6,.24);M(g,G.box,lamp,0,1.9,0,.55,.6,.55);M(g,G.cone,black,0,2.45,0,.6,.5,.6,0,Math.PI/4);w.g.add(g);g.updateMatrix()}
  const lamps=new THREE.Group();for(const q of[...w.g.children])if(q.isGroup&&!w.gates.some(t=>t.sheet.parent===q)){q.updateMatrix();for(const m of[...q.children]){m.updateMatrix();m.applyMatrix4(q.matrix);lamps.add(m)}w.g.remove(q)}w.g.add(compact(lamps));
  const pt=Array.from({length:few(120)},()=>({x:rnd(14,-14),y:rnd(7),z:rnd(14,-14),p:rnd(6)}));let t0=0;
  const petals=inst(w.g,G.tri,clear(0xff5040,.9),pt.length,(i,o)=>{const q=pt[i];o.position.set(q.x+Math.sin(t0*1.4+q.p)*.8,(q.y-t0*.9+700)%7,q.z+t0*.3%2);o.rotation.set(t0*2+q.p,t0+q.p,0);o.scale.setScalar(.09)});
  w.tick=t=>{t0=t;petals.refresh()}},
 future(w){const c=basic(0x4affc8),dim=clear(0x4affc8,.35);
  const rings=[0,1,2].map(i=>{const g=new THREE.Group();g.position.y=9;M(g,G.ring,i?dim:c,0,0,0,6+i*2.6);for(let j=0;j<8;j++){const a=j/8*TAU;M(g,G.box,c,Math.cos(a)*(6+i*2.6),Math.sin(a)*(6+i*2.6),0,.3,.3,.3)}compact(g);w.g.add(g);return g});
  inst(w.g,G.box,dim,26,(i,o)=>{const k=(i%13-6)*2;o.position.set(i<13?k:0,.1,i<13?0:k);o.scale.set(i<13?.03:24,.012,i<13?24:.03)});
  w.tick=t=>rings.forEach((r,i)=>{r.rotation.set(t*.25*(i+1),t*.17*(3-i),t*.1)})}};

// ================= заставки: герой крупно, за спиной — знак его мира =================
const{SC,P,F,root,mesh,view,thud}=DOMAIN.op;
const shake=v=>{S.shake=Math.max(S.shake,v)};
const behind=(d,y=0)=>{const[f,g]=F();return V(-f*d,y,-g*d)};
// три плана: лицо снизу, боковой, отъезд на весь мир
const shots=u=>{if(u<.42){const k=u/.42;view(.32-k*.18,2.5-k*.35,.45+k*.2,1.45+k*.2,50-k*5,-.09)}else if(u<.68){const k=(u-.42)/.26;view(-1.15+k*.25,3.1,1.5,1.5,46,.07)}else{const k=sm01((u-.68)/.32);view(.25-k*.25,4+k*6.5,1.2+k*3,1.7+k*.6,56+k*14)}
 const from=V(pos.x,pos.y+1.5,pos.z),to=camera.position.clone().sub(from),len=to.length();to.divideScalar(len);const t=ray(from,to,len,'cam').t;if(t<len-.05){camera.position.copy(from).addScaledVector(to,Math.max(1.4,t-.3));camera.lookAt(pos.x,pos.y+1.6,pos.z)}};
const scene_=(init,tick)=>({init(o){o.g=new THREE.Group();root.add(o.g);const[f,g]=F();o.g.rotation.y=Math.atan2(f,g);o.parts={};init(o,o.g)},tick(o,u,dt){tick(o,u,dt||.016)},cam:shots});
// внутри o.g ось Z смотрит туда же, куда герой: всё «за спиной» — с отрицательным Z
const once=(o,k,u,at,fn)=>{if(u>at&&!o[k]){o[k]=1;fn()}};
const boom=(color,size)=>{thud(P(0,.15,0),color,size);SFX.boom();shake(1.1);buzz([80,40,160])};
SC.stop=scene_((o,g)=>{o.c=new THREE.Group();o.c.position.set(0,3.4,-4.5);M(o.c,G.disc,basic(0xffffff,{map:clockTex(),transparent:true}),0,0,0,4.2);M(o.c,G.thick,basic(0xc89048),0,0,0,4.3);
  o.h=[[.2,3.4],[.32,2.3]].map(([w,l])=>{const p=new THREE.Group();M(p,G.box,basic(0xffe8c0),0,l/2,.1,w,l,.05);o.c.add(p);return p});g.add(o.c)},
 (o,u)=>{o.c.scale.setScalar(.2+sm01(u*2.6)*.8);const s=u<.66?u*u*46:.66*.66*46;o.h[0].rotation.z=-s;o.h[1].rotation.z=-s/7;once(o,'stop',u,.66,()=>{boom(0xffc070,20);SFX.gong()})});
SC.blood=scene_((o,g)=>{o.sun=M(g,G.disc,basic(0x070000),0,0,-9,3.6);o.halo=M(g,G.thick,basic(0xff2030),0,0,-8.9,3.7);
  o.wave=Array.from({length:22},(_,i)=>M(g,G.cone,clear(i%2?0x9a0412:0x620108,.95),(i-10.5)*.8,0,-6.5-(i%3)*.5,1,1,.7));o.pool=M(g,G.disc,clear(0x8a0210,.95),0,.1,0,1,1,1,-Math.PI/2)},
 (o,u)=>{const y=-3+sm01(u*1.7)*8;o.sun.position.y=o.halo.position.y=y;o.pool.scale.setScalar(.3+sm01(u*2)*13);
  o.wave.forEach((q,i)=>{const h=Math.max(.01,sm01((u-.3-Math.abs(i-10.5)*.012)*2.4)*(4.5+Math.sin(i*2.1+u*9)*1.3));q.scale.y=h;q.position.y=h/2});once(o,'b',u,.62,()=>boom(0xff2030,22))});
SC.puppet=scene_((o,g)=>{const skin=basic(0xe8d0b0),str=basic(0xffe090);o.hands=[-1,1].map(s=>{const h=new THREE.Group();h.position.set(s*2.4,12,-3.5);M(h,G.box,skin,0,0,0,1.7,.5,1.4);for(let i=0;i<4;i++){M(h,G.box,skin,(i-1.5)*.43,-.5,.8,.3,1.1,.3,.6);M(h,G.box,str,(i-1.5)*.43,-4,1,.015,7,.015)}g.add(h);return h});
  o.cur=[-1,1].map(s=>{const c=new THREE.Group();for(let i=0;i<8;i++)M(c,G.cyl,basic(i%2?0x8a1020:0x50060e),s*i*.8,4.5,0,.5,9,.5);c.position.z=-6;g.add(c);return c});o.light=M(g,G.cone,clear(0xffe8a0,.2,{blending:THREE.AdditiveBlending}),0,5,0,2.2,10,2.2)},
 (o,u)=>{o.cur.forEach((c,i)=>c.position.x=(i?1:-1)*(9-sm01(u*2)*8.6));o.hands.forEach((h,i)=>{h.position.y=12-sm01((u-.18)*2.4)*6.4;h.rotation.z=Math.sin(u*14+i*3)*.2});o.light.visible=u>.4;once(o,'b',u,.4,()=>{thud(P(0,.15,0),0xffd24a,8);SFX.gong()});once(o,'c',u,.68,()=>boom(0xffd24a,18))});
SC.mirror=scene_((o,g)=>{o.big=new THREE.Group();o.big.position.set(0,0,-4);M(o.big,G.plane,clear(0xbfe8ff,.6),0,3.6,0,5,7.2,1);for(const s of[-1,1])M(o.big,G.box,basic(0xe8faff),s*2.55,3.6,0,.14,7.3,.14);M(o.big,G.box,basic(0xe8faff),0,7.25,0,5.2,.16,.16);
  M(o.big,G.box,clear(0x02060a,.75),0,1.7,.02,1,2.2,.02);M(o.big,G.disc,clear(0x02060a,.75),0,3.3,.02,.46);
  o.eyes=[-1,1].map(s=>M(o.big,G.box,basic(0x8ae8ff),s*.16,3.35,.05,.14,.05,.02));o.cr=Array.from({length:11},()=>{const q=M(o.big,G.box,basic(0xffffff),rnd(2,-2),rnd(6,1.5),.08,.035,rnd(2.6,1),.01,0,0,rnd(3.14));q.visible=false;return q});
  o.bits=Array.from({length:44},()=>{const q=M(g,G.tri,clear(0xeafaff,.85),0,0,0,rnd(.6,.2));q.visible=false;q.userData.v=V(rnd(9,-9),rnd(9,-2),rnd(12,2));q.userData.p=V(rnd(2,-2),rnd(6,1),-4);return q});g.add(o.big)},
 (o,u)=>{o.big.position.y=-7.5+sm01(u*2.8)*7.5;for(const e of o.eyes)e.visible=u>.34;o.cr.forEach((q,i)=>q.visible=u>.45+i*.018);once(o,'e',u,.34,()=>SFX.block());
  if(u>.68){const k=u-.68;o.big.visible=false;for(const q of o.bits){q.visible=true;const d=q.userData;q.position.copy(d.p).addScaledVector(d.v,k*2.2);q.position.y-=k*k*14;q.rotation.x=k*20;q.rotation.y=k*13}}once(o,'b',u,.68,()=>{boom(0x8ad8ff,20);SFX.glass()})});
SC.shadows=scene_((o,g)=>{const black=basic(0x04020a),red=basic(0xff2040);o.b=new THREE.Group();o.b.position.z=-6;M(o.b,G.ball,black,0,0,0,3.6,3.2,2);M(o.b,G.ball,black,0,-1.2,1.6,1.8,1.3,1.6);
  for(const s of[-1,1]){M(o.b,G.cone,black,s*2.6,3.2,0,.9,2.6,.9,0,0,-s*.3);for(let i=0;i<4;i++)M(o.b,G.cone,basic(0xe8e0ff),s*(.3+i*.32),-1.9,3-i*.22,.13,.7,.13,Math.PI)}o.eyes=[-1,1].map(s=>M(o.b,G.ball,red,s*1.25,.5,2,.42,.02,.2));g.add(o.b);
  o.arms=Array.from({length:16},(_,i)=>{const s=i%2?1:-1,a=new THREE.Group();M(a,G.cyl,black,0,1.4,0,.12,2.8,.12);for(let j=-1;j<2;j++)M(a,G.cone,black,j*.18,3,0,.07,.55,.07,0,0,-j*.5);a.position.set(s*(1.4+(i>>1)*.55),-3.4,-1.6-(i%3));a.rotation.z=-s*.25;g.add(a);return a})},
 (o,u)=>{o.b.position.y=-5+sm01((u-.12)*1.8)*9;o.eyes.forEach(e=>e.scale.y=.02+sm01((u-.45)*7)*.24);o.arms.forEach((a,i)=>a.position.y=-3.4+sm01((u-.06-i*.02)*4)*3.2);once(o,'g',u,.45,()=>{SFX.growl();shake(.7)});once(o,'b',u,.68,()=>boom(0x7a58ff,22))});
SC.grave=scene_((o,g)=>{const steel=basic(0xdfe8f4),dark=basic(0x2a0408);const make=(x,z,s)=>{const c=new THREE.Group();M(c,G.box,steel,0,.85,0,.14,1.7,.035);M(c,G.box,dark,0,1.72,0,.6,.09,.12);M(c,G.box,dark,0,1.98,0,.08,.45,.08);c.position.set(x,0,z);c.scale.setScalar(s);g.add(c);return c};
  o.big=make(0,-4.6,4.6);o.rain=Array.from({length:40},()=>{const c=make(rnd(8,-8),rnd(1,-9),rnd(1.3,.8));c.userData.at=rnd(.78,.42);c.rotation.z=rnd(.25,-.25);return c})},
 (o,u)=>{const k=clamp(u/.36,0,1);o.big.position.y=30-k*k*31;once(o,'h',u,.36,()=>{boom(0xffffff,16);SFX.block()});for(const c of o.rain){const q=clamp((u-c.userData.at)/.09,0,1);c.visible=q>0;c.position.y=14-q*q*14.4}once(o,'b',u,.7,()=>{boom(0xff3040,22);shake(1.3)})});
SC.shrine=scene_((o,g)=>{o.t=DOMAIN.temple();o.t.position.set(0,-8,-7);g.add(o.t);o.gates=[1,2,3].map(i=>{const q=new THREE.Group(),red=basic(0x9a140c);for(const s of[-1,1])M(q,G.cyl,red,s*1.8,2.2,0,.2,4.4,.2);M(q,G.box,basic(0x0c0405),0,4.6,0,5,.36,.5);M(q,G.box,red,0,3.9,0,4,.24,.3);q.position.set(0,-6,2.5-i*2.2);q.scale.setScalar(.7+i*.2);g.add(q);return q})},
 (o,u,dt)=>{o.t.position.y=-8+sm01(u/.6)*8;o.gates.forEach((q,i)=>q.position.y=-6+sm01((u-.1-i*.1)*4)*6);if(u>.5&&(o.cd=(o.cd||0)-dt)<0){o.cd=.07;DOMAIN.slash(P(rnd(6,-6),rnd(5,.8),rnd(6,-6)),rnd(8,3),Math.random()<.5?0xffffff:0xff3020);SFX.slash()}once(o,'b',u,.68,()=>boom(0xff4a2a,24))});
SC.future=scene_((o,g)=>{const c=basic(0x4affc8);o.eye=new THREE.Group();o.eye.position.set(0,3.8,-5);o.lids=M(o.eye,G.ring,c,0,0,0,3.6,.05,1);o.iris=M(o.eye,G.thick,c,0,0,0,1.3);M(o.eye,G.disc,basic(0x02140e),0,0,-.05,1.25);o.pup=M(o.eye,G.disc,basic(0xeafff8),0,0,.02,.45);
  o.orbit=[0,1,2].map(i=>M(o.eye,G.ring,clear(0x4affc8,.6),0,0,0,4+i*.9));g.add(o.eye)},
 (o,u)=>{const open=sm01((u-.14)*3);o.lids.scale.set(3.6,.05+open*2.3,1);o.iris.scale.y=o.pup.scale.y=.02;o.iris.scale.set(1.3,1.3*open+.02,1.3);o.pup.scale.set(.45,.45*open+.02,.45);o.orbit.forEach((r,i)=>{r.rotation.set(u*9*(i+1)*.5,u*6,i);r.visible=u>.35});o.pup.position.x=Math.sin(u*11)*.4*(u<.66?1:0);once(o,'o',u,.2,()=>SFX.gong());once(o,'b',u,.68,()=>boom(0x4affc8,22))});

window.WORLDS={WORLD,G,M,inst,compact,basic,clear};
})();
