// Наши территории: у каждой свой знак под ногами, свой всплеск раскрытия вместо общего купола со столбом,
// своя работа камеры и дополнительное убранство, пока территория стоит.
(()=>{
const O=DOMAIN.op,TAU=Math.PI*2,lite=()=>document.body.classList.contains('lite'),few=n=>lite()?Math.ceil(n*.5):n;
const basic=(color,o={})=>new THREE.MeshBasicMaterial({color,fog:false,...o}),clear=(color,op,o={})=>basic(color,{transparent:true,opacity:op,depthWrite:false,side:THREE.DoubleSide,...o}),
 light=(color,op)=>clear(color,op,{blending:THREE.AdditiveBlending});
const G={box:new THREE.BoxGeometry(1,1,1),cone:new THREE.ConeGeometry(1,1,6),oct:new THREE.OctahedronGeometry(1,0),ball:new THREE.IcosahedronGeometry(1,1),
 cyl:new THREE.CylinderGeometry(1,1,1,40,1,true),ring:new THREE.RingGeometry(.92,1,64).rotateX(-Math.PI/2),thin:new THREE.RingGeometry(.975,1,64).rotateX(-Math.PI/2),
 quad:new THREE.PlaneGeometry(1,1),tri:new THREE.CircleGeometry(1,3),half:new THREE.CircleGeometry(1,40,0,Math.PI),disc:new THREE.CircleGeometry(1,40)};
const d_=new THREE.Object3D;
const add=(p,geo,mat)=>{const m=new THREE.Mesh(geo,mat);m.userData.noflash=true;p.add(m);return m};
// множество одинаковых деталей одним вызовом отрисовки: set(i,место,поворот,размер)
function many(p,geo,mat,n){const m=new THREE.InstancedMesh(geo,mat,n);m.frustumCulled=false;m.userData.noflash=true;p.add(m);
 m.set=(i,x,y,z,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0)=>{d_.position.set(x,y,z);d_.rotation.set(rx,ry,rz,'YXZ');d_.scale.set(sx,sy,sz);d_.updateMatrix();m.setMatrixAt(i,d_.matrix)};
 m.done=()=>{m.instanceMatrix.needsUpdate=true};return m}
const R=(i,k=1)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v)};  // постоянное «случайное» число
const E=k=>1-Math.pow(1-clamp(k,0,1),3);
const shake=v=>{S.shake=Math.max(S.shake,v)};
// камера не уходит в стену
const aim=(an,r,y,ly,fov,roll=0)=>{O.view(an,r,y,ly,fov,roll);const from=new V3(pos.x,pos.y+1.5,pos.z),to=camera.position.clone().sub(from),len=to.length();to.divideScalar(len);
 const t=ray(from,to,len,'cam').t;if(t<len-.05){camera.position.copy(from).addScaledVector(to,Math.max(1.4,t-.3));camera.lookAt(pos.x,pos.y+1.6,pos.z)}};
const close=(u,an)=>aim(an-u*.5,2.5-u*.5,.5+u*.5,1.5,50-u*8,-.09);
function sigil(draw){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.translate(256,256);x.strokeStyle=x.fillStyle='#fff';x.lineCap='round';
 const ring=(r,w=3)=>{x.lineWidth=w;x.beginPath();x.arc(0,0,r,0,7);x.stroke()},line=(a,b,c_,d,w=3)=>{x.lineWidth=w;x.beginPath();x.moveTo(a,b);x.lineTo(c_,d);x.stroke()},
 around=(n,f)=>{for(let i=0;i<n;i++){x.save();x.rotate(i/n*TAU);f(i);x.restore()}};draw(x,ring,line,around);return new THREE.CanvasTexture(c)}

// Каждая запись: sig — знак под ногами; cam(u) — камера раскрытия; fx(g) — всплеск (T секунды после взрыва);
// dec(g) — убранство арены (t секунды, k появление 0..1). fx и dec возвращают функцию кадра.
const K={
// ===== Остановленный рассвет: солнце встаёт рывками, кольца времени щёлкают и замирают =====
stop:{
 sig:(x,ring,line,around)=>{ring(246,6);ring(150,3);around(60,i=>line(0,-236,0,i%5?-222:-200,i%5?3:9));around(12,()=>{x.beginPath();x.moveTo(0,-192);x.lineTo(14,-164);x.lineTo(0,-150);x.lineTo(-14,-164);x.fill()});line(0,0,0,-140,10);line(0,0,92,46,14)},
 // камера идёт скачками, как секундная стрелка
 cam(u){if(u<.34)return close(u,.5);const s=Math.min(8,Math.floor((u-.34)/.66*11)),k=s/8;aim(1.5-k*1.9,3.6+k*6,.8+k*3.4,1.9+k*.8,48+k*18,(s%2?.04:-.04)*(1-k))},
 fx(g){const sun=add(g,G.half,basic(0xffb050)),core=add(g,G.half,basic(0xfff0c8)),rays=many(g,G.tri,light(0xffc070,.34),18),
   rings=many(g,G.thin,light(0xffdc90,.9),9),bits=many(g,G.box,light(0xfff0d0,.9),few(90)),n=bits.count;
  return T=>{const step=Math.floor(Math.min(T,1.15)/.13),k=Math.min(1,step/8);sun.position.set(0,0,-9);core.position.set(0,0,-8.95);sun.scale.setScalar(.5+k*5.2);core.scale.setScalar(.3+k*3.4);
   for(let i=0;i<18;i++){const a=-1.45+i/17*2.9,l=k*(i%2?11:7.5);rays.set(i,Math.sin(a)*l*.55,Math.cos(a)*l*.55,-9.1,l*.07,l*.55,1,0,0,-a)}rays.done();
   for(let i=0;i<9;i++){const r=i<step?1.4+i*1.55:.001;rings.set(i,0,.14+i*.012,0,r,1,r)}rings.done();
   const fr=E(Math.min(T,1.15)/.9);for(let i=0;i<n;i++){const a=i*2.4,r=1+R(i)*11*fr;bits.set(i,Math.sin(a)*r,.3+R(i,2)*5*fr,Math.cos(a)*r,.04,.22+R(i,3)*.3,.04,R(i,4)*3,a,R(i,5)*3)}bits.done()}},
 dec(g){const n=few(12),glass=many(g,G.cone,clear(0xffd890,.55),n*2),frame=many(g,G.box,basic(0x3a2208),n*2),sand=many(g,G.box,light(0xffd070,.9),few(120)),m=sand.count;
  return(t,k)=>{for(let i=0;i<n;i++){const a=i/n*TAU+.26,x=Math.sin(a)*9.8,z=Math.cos(a)*9.8,y=(3.4+R(i)*1.6)*k,tl=.35*Math.sin(i*3.1);
     for(let j=0;j<2;j++){const s=j?1:-1;glass.set(i*2+j,x,y+s*.42,z,.42*k,.8*k,.42*k,j?Math.PI:0,0,tl);frame.set(i*2+j,x,y+s*.86,z,1.05*k,.09*k,1.05*k,0,a,tl)}}glass.done();frame.done();
   for(let i=0;i<m;i++){const a=i/m*TAU,r=7.2+R(i)*1.2;sand.set(i,Math.sin(a)*r,.6+R(i,2)*2.4*k,Math.cos(a)*r,.05*k)}sand.done()}}},

// ===== Кровавое море: вал сходится к герою и взрывается спиралью гейзеров =====
blood:{
 sig:(x,ring,line,around)=>{ring(246,8);ring(206,2);around(3,()=>{x.lineWidth=18;x.beginPath();for(let i=0;i<=60;i++){const a=i/60*4.4,r=14+i*3.2;x[i?'lineTo':'moveTo'](Math.sin(a)*r,-Math.cos(a)*r)}x.stroke()});
  around(18,()=>{x.beginPath();x.arc(0,-226,11,0,Math.PI);x.lineTo(0,-250);x.fill()})},
 // камера у самой крови, потом взмывает вместе с гейзерами
 cam(u){if(u<.4)return aim(-1.6+u,3.4,.28,1.2+u,58,.1);const k=sm01((u-.4)/.6);aim(-1.2+k*1.3,3.4+k*7,.28+k*k*6,1.6+k*1.2,58+k*16,.1*(1-k))},
 fx(g){const wall=add(g,G.cyl,clear(0x8a0212,.85)),crest=add(g,G.ring,light(0xff2838,1)),n=few(28),gey=many(g,G.cone,clear(0xa20416,.92),n),cap=many(g,G.ball,basic(0x6a000c),n),drops=many(g,G.ball,basic(0xc0101e),few(90)),m=drops.count;
  return T=>{const inw=clamp(T/.8,0,1),r=Math.max(.4,15*(1-inw*inw)),h=1.4+inw*3.2;wall.visible=crest.visible=T<.82;wall.scale.set(r,h,r);wall.position.y=h/2;crest.scale.set(r,1,r);crest.position.y=h;
   for(let i=0;i<n;i++){const a=i*.62,rr=1.8+i/n*11,q=clamp((T-.8-i*.022)/.5,0,1),up=Math.sin(q*Math.PI)*(5.5+R(i)*3),x=Math.sin(a)*rr,z=Math.cos(a)*rr;
     gey.set(i,x,up/2,z,up?.34+R(i,2)*.3:0,up,up?.34+R(i,2)*.3:0);cap.set(i,x,up,z,up?.3:0)}gey.done();cap.done();
   const b=Math.max(0,T-.8);for(let i=0;i<m;i++){const a=i*2.4,v=2+R(i)*9,y=(5+R(i,2)*9)*b-11*b*b,s=b&&y>0?.06+R(i,3)*.1:0;drops.set(i,Math.sin(a)*v*b,Math.max(0,y),Math.cos(a)*v*b,s,s*2,s)}drops.done()}},
 dec(g){const n=few(150),up=many(g,G.ball,basic(0xd01424),n),eddy=many(g,G.box,clear(0x3a0006,.9),few(96)),m=eddy.count;
  // капли падают вверх, по морю крутится водоворот
  return(t,k)=>{for(let i=0;i<n;i++){const a=i*2.4,r=2+R(i)*12,y=(R(i,2)*7+t*(.5+R(i,3)))%7,s=.07*k*(1-y/8);up.set(i,Math.sin(a)*r,y,Math.cos(a)*r,s,s*2.6,s)}up.done();
   for(let i=0;i<m;i++){const arm=i%4,j=(i/4|0)/(m/4),r=1.5+j*11,a=arm*TAU/4+j*4.2-t*.9;eddy.set(i,Math.sin(a)*r*k,.3,Math.cos(a)*r*k,.22*(1-j*.5),.04,1.1,0,a+1.2,0)}eddy.done()}}},

// ===== Театр кукол: три прожектора по очереди, маска спускается, залп конфетти =====
puppet:{
 sig:(x,ring,line,around)=>{ring(246,6);ring(232,2);ring(96,4);around(10,()=>{x.beginPath();x.moveTo(0,-224);x.lineTo(30,-160);x.lineTo(0,-104);x.lineTo(-30,-160);x.closePath();x.lineWidth=5;x.stroke();line(0,-96,0,-52,4)});
  line(-70,0,70,0,12);line(0,-70,0,70,12);for(const s of[-1,1])line(s*70,0,s*40,80,3)},
 // вид из зала: прямой наезд, затем кран вверх под колосники
 cam(u){if(u<.3)return aim(0,7.5-u*9,1.3,1.6,40+u*10);const k=sm01((u-.3)/.7);aim(.05,4.8+k*4.4,1.3+k*k*5.4,2.2+Math.sin(k*Math.PI)*1.8,44+k*22)},
 fx(g){const spots=[-1,0,1].map(s=>{const c=add(g,G.cone,light(0xffe8a0,s?.18:.05));c.position.set(s*4.2,5,s?-1.5:0);c.scale.set(1.9,10,1.9);return c}),
   mask=new THREE.Group();g.add(mask);const face=add(mask,G.ball,basic(0xf0e0c8));face.scale.set(1.9,2.4,.6);for(const s of[-1,1]){const e=add(mask,G.ball,basic(0x0c0402));e.scale.set(.5,.22,.2);e.position.set(s*.72,.5,.56);e.rotation.z=s*.3;
     const st=add(mask,G.box,basic(0xffe090));st.scale.set(.035,12,.035);st.position.set(s*1.3,8,0)}const lip=add(mask,G.ball,basic(0x9a0c1c));lip.scale.set(.8,.24,.2);lip.position.set(0,-.95,.56);
   const n=few(170),conf=[0xd01830,0xffd24a,0xfff0d8].map(c=>many(g,G.quad,basic(c,{side:THREE.DoubleSide}),Math.ceil(n/3)));
  return T=>{spots.forEach((c,i)=>c.visible=T>.12+i*.3);mask.position.set(0,13-E((T-.25)/.8)*8.4,-5.2);mask.rotation.z=Math.sin(T*5)*.12*Math.max(0,1.6-T);
   const b=Math.max(0,T-1.1);conf.forEach((q,c)=>{for(let i=0;i<q.count;i++){const s=i%2?1:-1,j=i*3+c,vx=-s*(2+R(j)*6),vy=7+R(j,2)*7,y=1+vy*b-7*b*b*(1+R(j,4)),z=-2+(R(j,3)-.5)*9*b;
       q.set(i,s*7+vx*b,Math.max(.12,y),z,b?.16:0,b?.09:0,1,y>.12?T*9+j:-Math.PI/2,j,y>.12?T*7:0)}q.done()})}},
 dec(g){const n=few(12),body=many(g,G.cone,basic(0x1c0c06),n),head=many(g,G.ball,basic(0xe8d0b0),n),limbs=many(g,G.box,basic(0x3a2008),n*4),str=many(g,G.box,basic(0xffe090),n*3);
  // подвешенные куклы дёргаются на нитях
  return(t,k)=>{for(let i=0;i<n;i++){const a=i/n*TAU+.13,x=Math.sin(a)*10.4,z=Math.cos(a)*10.4,tx=Math.cos(a),tz=-Math.sin(a),tw=Math.sin(Math.floor(t*4+i*1.7)*2.3),y=3.2+(1-k)*9+tw*.3;
     body.set(i,x,y,z,.42,1.2,.3);head.set(i,x,y+.86,z,.3,.34,.3);
     for(let j=0;j<4;j++){const s=j%2?1:-1,leg=j>1,lift=Math.sin(t*3+i+j*2)*.5+.6,ox=s*(leg?.22:.5),ly=leg?y-.95:y+.15;limbs.set(i*4+j,x+tx*ox,ly,z+tz*ox,.11,.8,.11,0,a,s*(leg?.18:lift))}
     for(let j=0;j<3;j++){const ox=(j-1)*.5,h=12-y;str.set(i*3+j,x+tx*ox,y+h/2+(j===1?1.1:.4),z+tz*ox,.012,h,.012)}}body.done();head.done();limbs.done();str.done()}}},

// ===== Зеркальный зал: стекло лопается от героя, осколки складываются в калейдоскоп =====
mirror:{
 sig:(x,ring,line,around)=>{ring(246,4);around(12,i=>{x.lineWidth=3;x.beginPath();x.moveTo(0,0);x.lineTo(64,-235);x.lineTo(-64,-235);x.closePath();x.stroke();if(i%2){x.globalAlpha=.3;x.beginPath();x.moveTo(0,-70);x.lineTo(26,-140);x.lineTo(0,-210);x.lineTo(-26,-140);x.fill();x.globalAlpha=1}})},
 // камера делает полный переворот, как отражение
 cam(u){if(u<.3)return close(u,-.7);const k=sm01((u-.3)/.7);aim(-.9+k*1.1,2.6+k*7,1.2+k*2.8,1.7+k,44+Math.sin(k*Math.PI)*34+k*14,(1-k)*TAU)},
 fx(g){const n=few(110),sh=many(g,G.tri,light(0x9ae4ff,.5),n),edge=many(g,G.tri,light(0xffffff,.85),few(36)),m=edge.count,kal=new THREE.Group();g.add(kal);kal.position.set(0,4.2,-8);
   const petals=many(kal,G.tri,light(0x60c8ff,.3),24),star=many(kal,G.box,light(0xffffff,.8),12);
  return T=>{const b=E(T/1.1),hang=T*.25;for(let i=0;i<n;i++){const a=i*2.4,el=R(i)*1.3,r=1+(2+R(i,2)*9)*b+hang;sh.set(i,Math.sin(a)*Math.cos(el)*r,.3+Math.sin(el)*r*.75,Math.cos(a)*Math.cos(el)*r,.18+R(i,3)*.5,.18+R(i,3)*.5,1,T*R(i,4)*5,a,T*R(i,5)*4)}sh.done();
   for(let i=0;i<m;i++){const a=i/m*TAU,r=.2+b*13;edge.set(i,Math.sin(a)*r,.18,Math.cos(a)*r,.5,.5,1,-Math.PI/2,a,0)}edge.done();
   const o=E((T-.5)/.7);kal.visible=o>0;kal.rotation.z=T*1.4;for(let i=0;i<24;i++){const a=i/24*TAU,r=(i%2?3.4:2)*o;petals.set(i,Math.cos(a)*r,Math.sin(a)*r,i%2?0:.05,1.15*o,1.15*o,1,0,0,a+(i%2?Math.PI:0))}petals.done();
   for(let i=0;i<12;i++){const a=i/12*TAU;star.set(i,Math.cos(a)*2.6*o,Math.sin(a)*2.6*o,.1,5.2*o,.035,.03,0,0,a)}star.done()}},
 dec(g){const n=few(16),gem=many(g,G.oct,light(0x8ad8ff,.55),n),twin=many(g,G.oct,clear(0x8ad8ff,.16),n),tile=many(g,G.tri,light(0xd8f8ff,.2),36);
  // кристаллы и их отражения под полом, на полу узор калейдоскопа
  return(t,k)=>{for(let i=0;i<n;i++){const a=i/n*TAU+t*.22,r=7.5+(i%2)*3,x=Math.sin(a)*r,z=Math.cos(a)*r,y=2.6+Math.sin(t*1.5+i)*.7,s=(.3+R(i)*.3)*k;gem.set(i,x,y,z,s,s*2.4,s,0,t*1.6+i,0);twin.set(i,x,.16,z,s*1.4,.02,s*1.4,0,-t*1.6-i,0)}gem.done();twin.done();
   for(let i=0;i<36;i++){const lv=i/12|0,a=(i%12)/12*TAU+(lv%2?-1:1)*t*.18,r=(3+lv*3.6)*k,s=(.7+lv*.35)*k*(.8+Math.sin(t*2+i)*.2);tile.set(i,Math.sin(a)*r,.13+lv*.004,Math.cos(a)*r,s,s,1,-Math.PI/2,a,0)}tile.done()}}},

// ===== Святилище разрезов: мир режут крест-накрест, разлетаются бумажные печати =====
shrine:{
 sig:(x,ring,line,around)=>{ring(246,9);ring(214,2);for(let i=0;i<4;i++){const a=i*TAU/8;line(Math.cos(a)*240,Math.sin(a)*240,-Math.cos(a+.16)*240,-Math.sin(a+.16)*240,i%2?5:11)}around(8,()=>{x.lineWidth=3;x.strokeRect(-20,-206,40,62);for(let j=0;j<4;j++)line(-11,-194+j*13,11,-190+j*13,4)})},
 // монтаж резкими склейками, каждая со своим наклоном
 cam(u){if(u<.26)return aim(1.5,2.2,1.55,1.5,38,.16);if(u<.46)return aim(-1.35,2.8,.4,1.7,52,-.2);if(u<.64)return aim(Math.PI+.35,4.2,2.3,1.4,62,.09);const k=sm01((u-.64)/.36);aim(.12-k*.12,3.2+k*7.4,.4+k*2.6,2+k*.8,50+k*22)},
 fx(g){const n=11,black=many(g,G.quad,clear(0x0a0000,.96),n),hot=many(g,G.quad,light(0xff3818,1),n),paper=many(g,G.quad,basic(0xf0dcb0,{side:THREE.DoubleSide}),few(60)),ink=many(g,G.quad,basic(0xb01008,{side:THREE.DoubleSide}),paper.count);
  return T=>{for(let i=0;i<n;i++){const big=i>8,at=big?1.12+(i-9)*.07:.06+i*.11,a=T-at,l=big?34:8+R(i)*10,open=a<0?0:Math.min(1,a*11),th=a<0?0:(big?1.5:.6)*Math.max(.04,1-a*(big?1.3:1.7)),
     x=big?0:(R(i,2)-.5)*15,y=big?3.2:1+R(i,3)*5,z=big?-6:-2-R(i,4)*7,rz=big?(i===9?.6:-.6):(R(i,5)-.5)*2.6;
     black.set(i,x,y,z,l*open,th*.55,1,0,0,rz);hot.set(i,x,y,z+.03,l*open*.96,th*.16,1,0,0,rz)}black.done();hot.done();
   const b=Math.max(0,T-1.1);for(let i=0;i<paper.count;i++){const a=i*2.4,r=1+(1+R(i)*10)*E(b/.8),y=b?.6+R(i,2)*6+b*(R(i,3)*2-1):-5,x=Math.sin(a)*r,z=Math.cos(a)*r,rx=Math.sin(T*6+i)*.8,ry=a+T*3;
     paper.set(i,x,y,z,.3,.75,1,rx,ry,0);ink.set(i,x,y,z,.07,.5,1,rx,ry,0)}paper.done();ink.done()}},
 dec(g){const n=few(28),paper=many(g,G.quad,basic(0xe8d0a0,{side:THREE.DoubleSide}),n),ink=many(g,G.quad,basic(0xa80c06,{side:THREE.DoubleSide}),n),rope=many(g,G.box,basic(0x2a0c06),n),embers=many(g,G.box,light(0xff6030,.95),few(70));
  // круг верёвки с бумажными печатями
  return(t,k)=>{for(let i=0;i<n;i++){const a=i/n*TAU,y=3.3+Math.sin(a*6)*.25+(1-k)*8,x=Math.sin(a)*9,z=Math.cos(a)*9,sw=Math.sin(t*2.2+i)*.35;rope.set(i,x,y+.5,z,TAU*9/n+.1,.09,.09,0,a,0);
     paper.set(i,x,y,z,.36,.9,1,sw,a,0);ink.set(i,x*.997,y,z*.997,.08,.62,1,sw,a,0)}paper.done();ink.done();rope.done();
   for(let i=0;i<embers.count;i++){const a=i*2.4,r=3+R(i)*11,y=(R(i,2)*5+t*(.6+R(i,3)))%5,s=.06*k;embers.set(i,Math.sin(a+t*.1)*r,y,Math.cos(a+t*.1)*r,s,s*3,s)}embers.done()}}},

// ===== Бездна десяти теней: чернила растекаются корнями и встают шипами =====
shadows:{
 sig:(x,ring,line,around)=>{ring(246,5);around(10,i=>{x.lineWidth=7;x.beginPath();x.moveTo(0,-40);x.quadraticCurveTo(52,-130,0,-188);x.quadraticCurveTo(-30,-215,10,-240);x.stroke();x.beginPath();x.ellipse(34,-170,13,5,0,0,7);x.fill()});ring(40,8)},
 // взгляд из самой лужи: камера тонет и поднимается
 cam(u){if(u<.36)return aim(.9-u,2.6,1.5-u*3.4,1.6+u,56,-.12);const k=sm01((u-.36)/.64);aim(.55-k*1.1,3+k*6,.3+k*k*4.6,2.4-k*.6+Math.sin(k*Math.PI),56+k*16,-.12*(1-k))},
 fx(g){const root_=many(g,G.quad,clear(0x05010c,.96),few(9)*14),glowR=many(g,G.quad,light(0x6a48ff,.5),root_.count),N=root_.count/14|0,n=few(60),spk=many(g,G.cone,basic(0x07030f),n),rim=many(g,G.cone,light(0x7a58ff,.35),n);
  return T=>{for(let i=0;i<N;i++){let x=0,z=0;for(let j=0;j<14;j++){const k=i*14+j,a=i/N*TAU+Math.sin(j*.9+i*3)*.55,q=clamp((T-j*.045)*9,0,1),l=1.05*q,w=(1-j/15)*.55*q,cx=x+Math.sin(a)*l/2,cz=z+Math.cos(a)*l/2;
       root_.set(k,cx,.15,cz,w,l*1.15,1,-Math.PI/2,a,0);glowR.set(k,cx,.14,cz,w*1.9,l*1.15,1,-Math.PI/2,a,0);x+=Math.sin(a)*l;z+=Math.cos(a)*l}}root_.done();glowR.done();
   for(let i=0;i<n;i++){const ring=i%3,at=.7+ring*.18,a=i*2.4+ring,r=3.2+ring*3.6+R(i),q=clamp((T-at)/.14,0,1),back=clamp((T-at-.75)/.5,0,1),h=(1.6+R(i,2)*3.4)*E(q)*(1-back),x=Math.sin(a)*r,z=Math.cos(a)*r,tx=Math.cos(a)*.35,tz=-Math.sin(a)*.35;
     spk.set(i,x,h/2,z,h?.3:0,h,h?.3:0,tx,0,tz);rim.set(i,x,h*.5,z,h?.4:0,h*1.06,h?.4:0,tx,0,tz)}spk.done();rim.done()}},
 dec(g){const n=few(70),leaf=many(g,G.tri,basic(0x0a0418,{side:THREE.DoubleSide}),n),wisp=many(g,G.ball,light(0x9a80ff,.85),few(30)),tail=many(g,G.cone,light(0x5a38d0,.45),wisp.count);
  // чёрные перья поднимаются, кругом бродят блуждающие огни
  return(t,k)=>{for(let i=0;i<n;i++){const a=i*2.4+t*.08,r=3+R(i)*11,y=(R(i,2)*6+t*(.35+R(i,3)*.4))%6,s=.2*k;leaf.set(i,Math.sin(a)*r,y,Math.cos(a)*r,s*.4,s,1,t*2+i,i,t+i)}leaf.done();
   for(let i=0;i<wisp.count;i++){const s=i%2?1:-1,a=i/wisp.count*TAU+s*t*.4,r=8+(i%3)*2,y=1.2+Math.sin(t*2+i)*.7,q=.16*k;wisp.set(i,Math.sin(a)*r,y,Math.cos(a)*r,q);tail.set(i,Math.sin(a-s*.07)*r,y,Math.cos(a-s*.07)*r,q*.8,q*8,q*.8,Math.PI/2,a-s*Math.PI/2,0)}wisp.done();tail.done()}}},

// ===== Око грядущего: сканирующие шестигранники и послеобразы героя; камера перематывает назад =====
future:{
 sig:(x,ring,line,around)=>{const hex_=(r,w)=>{x.lineWidth=w;x.beginPath();for(let i=0;i<=6;i++){const a=i/6*TAU;x[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}x.stroke()};hex_(246,7);hex_(214,2);hex_(130,4);around(6,()=>{line(0,-130,0,-206,3);x.beginPath();x.arc(0,-172,9,0,7);x.fill()});
  x.lineWidth=7;x.beginPath();x.moveTo(-92,0);x.quadraticCurveTo(0,-74,92,0);x.quadraticCurveTo(0,74,-92,0);x.stroke();x.beginPath();x.arc(0,0,26,0,7);x.fill()},
 // облёт вперёд, потом перемотка назад и отъезд
 cam(u){if(u<.3)return close(u,1.1);const k=(u-.3)/.7,swing=k<.45?sm01(k/.45):k<.62?1-sm01((k-.45)/.17)*.7:.3-sm01((k-.62)/.38)*.3;aim(swing*2.4,3+sm01(k)*6.8,1+sm01(k)*3.2,1.8+sm01(k)*.7,52+sm01(k)*18,k>.45&&k<.62?.14:0)},
 fx(g){const hexG=new THREE.RingGeometry(.94,1,6).rotateX(-Math.PI/2),grid=many(g,hexG,light(0x4affc8,.6),few(60)),scan=add(g,G.cyl,light(0x4affc8,.28)),line=add(g,G.thin,light(0xffffff,.95)),
   n=few(8),body=many(g,G.cone,light(0x4affc8,.3),n),head=many(g,G.ball,light(0x4affc8,.4),n);
  return T=>{const r=E(T/1.2)*14+.3;scan.visible=line.visible=T<1.5;scan.scale.set(r,.9,r);scan.position.y=.5;line.scale.set(r,1,r);line.position.y=.96;
   for(let i=0;i<grid.count;i++){const q=Math.sqrt((i+.5)/grid.count)*13,a=i*2.4,on=r>q?E((r-q)/2):0,s=.95*on;grid.set(i,Math.sin(a)*q,.14+(on<1?(1-on)*.8:0),Math.cos(a)*q,s,1,s)}grid.done();
   for(let i=0;i<n;i++){const a=i/n*TAU,rr=E((T-.25)/.9)*(3.2+(i%2)*2),show=T>.25?1:0,x=Math.sin(a)*rr,z=Math.cos(a)*rr;body.set(i,x,.72,z,.36*show,1.45*show,.26*show,0,a,0);head.set(i,x,1.62,z,.2*show)}body.done();head.done()}},
 dec(g){const n=few(14),fr=many(g,G.box,light(0x4affc8,.55),n*4),fill=many(g,G.quad,light(0x4affc8,.08),n),data=many(g,G.box,light(0xd0fff0,.8),few(80));
  // «кадры» возможных будущих кружат и мигают
  return(t,k)=>{for(let i=0;i<n;i++){const a=i/n*TAU+t*.12,x=Math.sin(a)*10,z=Math.cos(a)*10,y=3+Math.sin(t+i*2)*.9,w=1.7*k*((t*1.4+i*.73)%3<.18?.08:1),h=1.15*k,tx=Math.cos(a),tz=-Math.sin(a);
     for(let j=0;j<4;j++){const vert=j>1,s=j%2?1:-1;fr.set(i*4+j,x+(vert?tx*s*w/2:0),y+(vert?0:s*h/2),z+(vert?tz*s*w/2:0),vert?.05:w,vert?h:.05,.05,0,a,0)}fill.set(i,x,y,z,w,h,1,0,a,0)}fr.done();fill.done();
   for(let i=0;i<data.count;i++){const a=i*2.4,r=4+R(i)*10,y=6-(R(i,2)*6+t*(1+R(i,3)))%6;data.set(i,Math.sin(a)*r,y,Math.cos(a)*r,.045*k,.3*k,.045*k)}data.done()}}},

// ===== Кладбище клинков: только постановка — лучи от удара, искры о сталь, камера за падающим мечом =====
grave:{
 sig:(x,ring,line,around)=>{ring(246,6);ring(120,3);around(16,i=>{x.beginPath();x.moveTo(0,i%2?-236:-200);x.lineTo(10,-132);x.lineTo(-10,-132);x.fill();line(-24,-132,24,-132,6);line(0,-132,0,-104,5)});around(5,()=>line(0,-20,12,-108,4))},
 // взгляд в небо на клинок, обрушение вместе с ним, затем медленный отъезд понизу
 cam(u){if(u<.3){const k=sm01(u/.3);return aim(.28-k*.1,4.4,.5,7-k*2,62,.05)}if(u<.62){const k=sm01((u-.3)/.32);return aim(.18+k*.2,4.4-k*.6,.5-k*.15,5-k*3.6,62-k*14,.05-k*.2)}
  const k=sm01((u-.62)/.38);aim(.38-k*1.1,3.8+k*6.4,.35+k*3.4,1.4+k*1.1,48+k*24,-.15*(1-k))},
 fx(g){const rays=many(g,G.quad,light(0xff2038,.85),few(22)),sparks=many(g,G.box,light(0xffd8a0,.95),few(110)),ring=many(g,G.thin,light(0xff4050,.9),3),n=rays.count,m=sparks.count;
  return T=>{const b=Math.max(0,T-1.15),q=E(b/.45),fade=clamp(1-(b-.5),0,1);for(let i=0;i<n;i++){const a=i/n*TAU+R(i)*.2,l=(6+R(i,2)*9)*q;rays.set(i,Math.sin(a)*(l/2+1),.16,-5+Math.cos(a)*(l/2+1),b?(.12+R(i,3)*.22)*fade:0,l,1,-Math.PI/2,a,0)}rays.done();
   for(let i=0;i<m;i++){const a=i*2.4,v=3+R(i)*10,vy=4+R(i,2)*9,y=vy*b-10*b*b,on=b&&y>0?1:0,x=Math.sin(a)*v*b,z=-5+Math.cos(a)*v*b;sparks.set(i,x,y,z,.04*on,.55*on,.04*on,Math.PI/2-Math.atan2(vy-20*b,v),a,0)}sparks.done();
   for(let i=0;i<3;i++){const r=b>i*.14?E((b-i*.14)/.6)*(10+i*4):0;ring.set(i,0,.2+i*.02,-5,r||.001,1,r||.001)}ring.done()}}}
};

// ---------------- показ ----------------
const made={};
function get(k){if(made[k])return made[k];const fx=new THREE.Group(),dec=new THREE.Group();fx.visible=dec.visible=false;scene.add(fx,dec);const q=K[k];
 return made[k]={fx,dec,fxT:q.fx(fx),decT:q.dec?.(dec),tex:sigil(q.sig)}}
// общий купол, столб и знак из stage.js — для наших территорий заменяются своими
const stageFx=scene.children.find(o=>o.isGroup&&o.children.some(c=>c.isInstancedMesh&&c.count===56)),base=stageFx?.children[0]?.material.map;
let cur=null,dk=null,dt_=0,clock=0,swapped=false;
function stopFx(){if(cur){cur.m.fx.visible=false;cur=null}}
function stopDec(){if(dk){made[dk].dec.visible=false;dk=null;dt_=0}}
const sig=map=>{if(!stageFx)return;for(const i of[0,1]){const m=stageFx.children[i].material;if(m.map!==map){m.map=map;m.needsUpdate=true}}};
function tick(dt){
 if(S.mode==='pause')return;if(S.mode!=='play'){stopFx();stopDec();return}
 clock+=dt;const casting=S.castT>0&&!S.clash&&!(S.bossDom>0),k=S.kind||'stop',t=casting?DCAST-S.castT:0;
 if(casting&&K[k]){sig(get(k).tex);swapped=true;
  if(t>=.95&&!cur){const m=get(k);cur={k,m,T:0};m.fx.position.set(pos.x,0,pos.z);m.fx.rotation.y=S.cast0;m.fx.visible=true}}
 else if(swapped){sig(base);swapped=false}
 if(cur){cur.T=casting?Math.max(0,t-.95):cur.T+dt;
  // вспышка раскрытия гаснет сама, чтобы не мешать бою
  const gone=clamp((cur.T-2.2)/.5,0,1);cur.m.fx.scale.set(1,Math.max(.001,1-gone),1);cur.m.fxT(cur.T);
  if(stageFx&&cur.T<1.1)for(const i of[3,4,5,6])stageFx.children[i].visible=false;
  if(gone>=1||S.clash||!casting&&!DOMAIN.active())stopFx()}
 const on=casting?(t>=.95?k:null):S.clash?null:S.domain>0?'stop':S.dom2?.k;
 if(on&&K[on]?.dec){if(dk!==on){stopDec();get(on);dk=on;const c=S.dom2?S.dom2.root.position:pos;made[on].dec.position.set(c.x,0,c.z);made[on].dec.visible=true}
  dt_+=dt;made[dk].decT(clock,E(dt_/1.4))}else stopDec()}

// камера раскрытия у каждой своя (сами сцены из worlds.js остаются)
for(const k in K)if(O.SC[k])O.SC[k].cam=K[k].cam;
const fxPrev=fxTick;fxTick=function(dt){fxPrev(dt);tick(Math.min(.05,S.stop>0?dt*20:dt))};
const clearPrev=resetCombat;resetCombat=function(){stopFx();stopDec();if(swapped){sig(base);swapped=false}clearPrev()};
window.DOMOURS={K,get cur(){return cur},get dec(){return dk}};
})();

// Прогрев шейдеров: без него первое раскрытие территории замирает на доли секунды (а то и дольше).
// Материалы не удаляются — иначе движок выбросил бы готовые программы вместе с территорией.
(()=>{
const geo=new THREE.BoxGeometry(.001,.001,.001);geo.setAttribute('color',new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count*3).fill(1),3));
const tex=new THREE.CanvasTexture(Object.assign(document.createElement('canvas'),{width:2,height:2}));
const B=o=>new THREE.MeshBasicMaterial(o),T=o=>new THREE.MeshToonMaterial(o),g=new THREE.Group();
const add=(m,inst,col)=>{const q=inst?new THREE.InstancedMesh(geo,m,1):new THREE.Mesh(geo,m);if(inst){q.setMatrixAt(0,new THREE.Matrix4);if(col)q.setColorAt(0,new THREE.Color)}q.frustumCulled=false;g.add(q)};
add(B({vertexColors:true,side:THREE.DoubleSide,fog:false}),1);
add(T({vertexColors:true,side:THREE.DoubleSide}),1);
add(B({map:tex,side:THREE.BackSide,transparent:true,fog:false}));
add(B({side:THREE.DoubleSide,transparent:true,fog:false}),1,1);
add(B({}));add(T({}));add(mat(0x808080,.45,{vertexColors:true}));
const pts=new THREE.Points(geo,new THREE.PointsMaterial({transparent:true,fog:false}));pts.frustumCulled=false;g.add(pts);
let done=false;
function warm(){if(done)return;done=true;camera.getWorldDirection(g.position).multiplyScalar(3).add(camera.position);scene.add(g);renderer.compile(scene,camera);renderer.render(scene,camera);scene.remove(g)}
const chPrev=chapter;chapter=function(...a){const r=chPrev(...a);warm();return r};
const updPrev=update;update=function(dt){updPrev(dt);if(!done&&S.mode==='play')warm()};
})();
