// Открытый мир: у каждой комнаты свой характер — квартира, детская, клиника, убежище, разгром, память.
// Всё склеено в одну сетку с цветом по вершинам (плюс огоньки и одна надпись): до трёх вызовов отрисовки на этаж.
// Только украшения: без столкновений, на стенах не толще 25 см, на полу — плоское и низкое.
(()=>{
const T=.2,DOOR=2.4,TAU=6.283;
const lit=new THREE.MeshToonMaterial({vertexColors:true,emissive:0x16120f}),glow=new THREE.MeshBasicMaterial({vertexColors:true,fog:false});
lit.userData.noPhoto=true; // мебель и декор — гладкие, без кирпичной фактуры
const BOX=new THREE.BoxGeometry(1,1,1).toNonIndexed().attributes.position.array;
const BL=0x4a0508,BL2=0x6e0a0e,WOOD=0x6a4628,DARK=0x1c1612,WHITE=0xc8c4b8,PAPER=0xd2c8ac,METAL=0x6a747c,GOLD=0xb08a3a,RED=0x9a1c20,BLUE=0x3a5a8a,GREEN=0x4a7a4a,PINK=0xb06a7a,YEL=0xc8a030,FLAME=0xffb040;

// ---------- склейка ----------
const m4=new THREE.Matrix4(),eu=new THREE.Euler(),qu=new THREE.Quaternion(),vp=new THREE.Vector3(),vs=new THREE.Vector3(),col=new THREE.Color(),v=new THREE.Vector3();
const bag=()=>({p:[],c:[]});
function box(b,x,y,z,w,h,d,c,rx=0,ry=0,rz=0){m4.compose(vp.set(x,y,z),qu.setFromEuler(eu.set(rx,ry,rz)),vs.set(w,h,d));col.setHex(c);
 for(let i=0;i<BOX.length;i+=3){v.set(BOX[i],BOX[i+1],BOX[i+2]).applyMatrix4(m4);b.p.push(v.x,v.y,v.z);b.c.push(col.r,col.g,col.b)}}
const tri=(b,c,...a)=>{col.setHex(c);b.p.push(...a);for(let i=0;i<3;i++)b.c.push(col.r,col.g,col.b)};
// восьмигранник со скошенными краями вместо кубика: мешки, обувь, банки, игрушки, свечи
const OCT=(()=>{const rings=[[-.5,.8],[-.3,1],[.28,1],[.5,.72]].map(([y,k])=>Array.from({length:8},(_,i)=>{const a=(i+.5)/8*TAU;return[Math.sin(a)*k*.54,y,Math.cos(a)*k*.54]})),out=[];
 for(let j=0;j<3;j++)for(let i=0;i<8;i++){const a=rings[j][i],b=rings[j][(i+1)%8],c=rings[j+1][i],d=rings[j+1][(i+1)%8];out.push(...a,...b,...c,...b,...d,...c)}
 for(let i=1;i<7;i++)out.push(...rings[3][0],...rings[3][i],...rings[3][i+1],...rings[0][0],...rings[0][i+1],...rings[0][i]);return out})();
function blob(b,x,y,z,w,h,d,c,rx=0,ry=0,rz=0){m4.compose(vp.set(x,y,z),qu.setFromEuler(eu.set(rx,ry,rz)),vs.set(w,h,d));col.setHex(c);
 for(let i=0;i<OCT.length;i+=3){v.set(OCT[i],OCT[i+1],OCT[i+2]).applyMatrix4(m4);b.p.push(v.x,v.y,v.z);b.c.push(col.r,col.g,col.b)}}
function mesh(g,b,mat){if(!b.p.length)return;const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(b.p,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(b.c,3));geo.computeVertexNormals();geo.computeBoundingSphere();
 const m=new THREE.Mesh(geo,mat);m.userData.own=true;g.add(m)} // own — мир сам освободит при пересборке

// ---------- надписи ----------
const WORDS={flat:['Я ВЕРНУСЬ К УЖИНУ'],kid:['МАМА СКОРО ПРИДЁТ'],med:['МЕСТ БОЛЬШЕ НЕТ','НЕ ВХОДИТЬ'],fort:['НЕ ОТКРЫВАЙТЕ','МЫ НА КРЫШЕ','ТИШЕ. ОНИ СЛЫШАТ'],wreck:['БЕГИ','ОНИ ВНУТРИ'],memo:['Я ЖДУ ТЕБЯ ДОМА','ПРОСТИ МЕНЯ']};
const texts={},textG=new THREE.PlaneGeometry(1,.25);
function textMat(s,color){const k=s+color;if(texts[k])return texts[k];const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');
 x.font='bold 64px Rubik, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle=color;const f=Math.min(1,490/x.measureText(s).width);
 x.translate(256,56);x.scale(f,1);x.fillText(s,0,0);for(let i=0;i<9;i++){const px=((i*97+s.length*31)%440)-220,h=14+(i*37%34);x.fillRect(px,16,3,h);x.beginPath();x.arc(px+1.5,16+h,3,0,7);x.fill()}
 return texts[k]=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false})}

// ---------- комната ----------
// R: {HW,HD (по внутренним стенам), fu — половина пола без лестничных проёмов, walls:{L,R,B,F:[[центр,полуширина]]}, door}
function build(g,R,theme,seed){
 let s=seed%2147483646+1;const r=()=>(s=s*16807%2147483647)/2147483647,rr=(a,b)=>a+r()*(b-a),pick=a=>a[r()*a.length|0];
 const A=bag(),E=bag(),{HW,HD,fu,walls}=R,low=store.gfx==='fast',N=n=>low?Math.ceil(n*.45):n;
 // всё настенное: a — вдоль стены, y — высота, off — отступ от стены
 const on=(w,a,y,wd,h,c,d=.03,rot=0,off=0,b=A)=>{if(w==='B')box(b,a,y,-HD+off+d/2,wd,h,d,c,0,0,rot);else if(w==='F')box(b,a,y,HD-off-d/2,wd,h,d,c,0,0,rot);else{const k=w==='L'?-1:1;box(b,k*(HW-off-d/2),y,a,d,h,wd,c,rot)}};
 // свободные куски стен вперемешку
 const slots=[];for(const w in walls)for(const[a,half]of walls[w])if(half>.3)slots.push({w,a,half,used:0});
 for(let i=slots.length-1;i>0;i--){const j=r()*(i+1)|0;[slots[i],slots[j]]=[slots[j],slots[i]]}
 let si=0;const slot=(min=.3)=>{for(;si<slots.length;si++)if(slots[si].half>=min)return slots[si++];return null};
 const each=(n,min,fn)=>{si=si%Math.max(1,slots.length);for(let i=0;i<n;i++){const q=slot(min);if(!q)break;fn(q,i)}};
 // ---- пол ----
 const FX=()=>rr(-fu,fu),FZ=()=>rr(-HD+.25,HD-.25);
 const edgeSpot=()=>{if(r()<.5)return[(r()<.5?-1:1)*rr(fu*.7,fu),rr(-HD+.3,HD-1.7)];return[rr(-fu,fu),-rr(HD*.6,HD-.25)]};
 const splat=(x,z,rad,c,y=.046)=>{const n=low?7:11,pts=[];for(let i=0;i<n;i++){const a=i/n*TAU,k=rad*rr(.55,1.25);pts.push([clamp(x+Math.sin(a)*k,-fu,fu),clamp(z+Math.cos(a)*k,-HD+.05,HD-.05)])}
  const cx=clamp(x,-fu,fu),cz=clamp(z,-HD+.05,HD-.05);for(let i=0;i<n;i++){const p=pts[i],q=pts[(i+1)%n];tri(A,c,cx,y,cz,p[0],y,p[1],q[0],y,q[1])}
  for(let i=N(3);i--;){const a=rr(0,TAU),k=rad*rr(1.3,2.1),dx=x+Math.sin(a)*k,dz=z+Math.cos(a)*k;if(Math.abs(dx)<fu&&Math.abs(dz)<HD-.1)box(A,dx,y,dz,rr(.04,.12),.004,rr(.04,.12),c,0,a)}};
 const trail=(x0,z0,x1,z1)=>{const L_=Math.hypot(x1-x0,z1-z0),a=Math.atan2(x1-x0,z1-z0),n=Math.ceil(L_/.45);
  for(let i=0;i<n;i++){const k=i/n;for(const sd of[-.12,.13])box(A,x0+(x1-x0)*k+Math.cos(a)*sd,.041+i%2*.001,z0+(z1-z0)*k-Math.sin(a)*sd,rr(.05,.14),.004,rr(.3,.55),r()<.5?BL:BL2,0,a+rr(-.12,.12))}splat(x1,z1,.5,BL,.048)};
 const flat=(x,z,w,d,c,ry=rr(0,TAU),y=.052)=>{if(Math.abs(x)<fu-Math.max(w,d)/2&&Math.abs(z)<HD-Math.max(w,d)/2)box(A,x,y,z,w,.012,d,c,0,ry)};
 const lump=(x,y,z,w,h,d,c,ry=0,rz=0)=>{if(Math.abs(x)<=fu&&Math.abs(z)<HD-.1)(Math.min(w,h,d)<.05?box:blob)(A,x,y,z,w,h,d,c,0,ry,rz)};
 // ---- настенное ----
 const dado=(c,top=.97,trim=DARK)=>{if(window.MAPS)return; // в высотках отделку стен даёт x_maps
  for(const w of['L','R','B','F']){const len=w==='L'||w==='R'?HD:HW,parts=w==='F'&&R.door?[[-(HW+DOOR/2+.2)/2,(HW-DOOR/2-.2)],[(HW+DOOR/2+.2)/2,(HW-DOOR/2-.2)]]:[[0,len*2]];
   for(const[a,wd]of parts){on(w,a,(top+.17)/2,wd,top-.17,c,.016);on(w,a,top,wd,.05,trim,.035)}}};
 const frame=(q,a,y,w,h,edge,inner,rot=0)=>{on(q.w,a,y,w,h,edge,.035,rot);on(q.w,a,y,w-.09,h-.09,inner,.012,rot,.035)};
 const photo=(q,a,y,rot=rr(-.04,.04))=>{const w=rr(.3,.48),h=rr(.34,.52);frame(q,a,y,w,h,pick([WOOD,DARK,GOLD]),PAPER,rot);on(q.w,a,y+h*.08,w*.2,h*.24,0x3a302a,.006,rot,.048);on(q.w,a,y-h*.17,w*.46,h*.3,0x3a302a,.006,rot,.048)};
 const clock=q=>{for(let i=0;i<4;i++){on(q.w,q.a,1.95,.48,.2,WOOD,.05-i*.001,i*Math.PI/4);on(q.w,q.a,1.95,.4,.165,PAPER,.012,i*Math.PI/4,.05+i*.0003)}for(let i=0;i<12;i++){const u=i/12*TAU;on(q.w,q.a+Math.sin(u)*.165,1.95+Math.cos(u)*.165,.012,.032,DARK,.006,q.w==='L'?u:-u,.063)}on(q.w,q.a,2.02,.025,.15,DARK,.006,0,.063);on(q.w,q.a+(q.w==='L'?-.05:.05),1.95,.12,.025,DARK,.006,0,.064)};
 const scratch=(q,a,y)=>{const t=(r()<.5?-1:1)*rr(.3,.8);for(let i=0;i<4;i++){on(q.w,a+i*.09,y+rr(-.05,.05),.025,rr(.45,.8),DARK,.006,t,.018);on(q.w,a+i*.09+.02,y,.012,rr(.3,.55),0x8a8070,.006,t,.019)}};
 const smear=(q,a,y,c=BL2)=>{const rad=rr(.14,.26);on(q.w,a,y,rad*1.5,rad*1.3,c,.006,rr(0,1),.02);for(let i=N(6);i--;)on(q.w,a+rr(-rad*1.6,rad*1.6),y+rr(-rad,rad*1.4),rr(.04,.1),rr(.04,.1),c,.006,rr(0,1.5),.021);
  for(let i=3;i--;){const h=rr(.2,.7);on(q.w,a+rr(-rad*.6,rad*.6),Math.max(h/2,y-h/2-rad*.4),rr(.02,.05),h,c,.006,0,.022)}};
 const hand=(q,a,y,k=1,rot=rr(-.5,.5))=>{const co=Math.cos(rot),sn=Math.sin(rot),P=(x,yy,w,h,an=0)=>on(q.w,a+(x*co-yy*sn)*k,y+(x*sn+yy*co)*k,w*k,h*k,BL2,.006,q.w==='L'?-(rot+an):rot+an,.022);
  P(0,0,.13,.13);for(let i=0;i<4;i++)P(-.052+i*.035,.12,.026,.12);P(-.1,.01,.03,.1,.9)};
 const candle=(x,z,h=rr(.12,.24))=>{if(Math.abs(x)>fu||Math.abs(z)>HD-.08)return;blob(A,x,h/2+.03,z,.065,h,.065,PAPER);blob(A,x,.037,z,.13,.012,.13,0x9a927e);box(A,x,h+.035,z,.008,.02,.008,DARK);blob(E,x,h+.085,z,.034,.085,.034,FLAME)};
 const atWall=(q,a,off)=>q.w==='B'?[a,-HD+off]:q.w==='F'?[a,HD-off]:q.w==='L'?[-HW+off,a]:[HW-off,a];
 const write=(kind,color)=>{const q=slots.filter(q=>q.half>.45&&q.w!=='F').sort((a,b)=>b.half-a.half)[0]||slots.find(q=>q.half>.45);if(!q)return;const i=slots.indexOf(q);slots.splice(i,1);
  const m=new THREE.Mesh(textG,textMat(pick(WORDS[kind]),color)),w=Math.min(2.4,q.half*2+.5),[x,z]=atWall(q,q.a,.045);m.position.set(x,1.72,z);m.scale.set(w,w,1);m.rotation.y={B:0,F:Math.PI,L:Math.PI/2,R:-Math.PI/2}[q.w];g.add(m)};

 if(theme===0){ // квартира: обои, фото, часы, обувь и посуда
  dado(pick([0x6a3a34,0x3a4a5a,0x55603a]));if(r()<.5)write('flat','#2a1810');
  each(1,.4,q=>clock(q));
  each(3,.35,q=>{const n=q.half>.65?2:1;for(let i=0;i<n;i++)photo(q,q.a+(n>1?i*.6-.3:0),1.55+rr(-.12,.2))});
  each(1,.4,q=>{on(q.w,q.a,1.75,.8,.06,WOOD,.06);for(let i=0;i<4;i++){const a=q.a-.3+i*.2;on(q.w,a,1.69,.03,.08,METAL,.09);if(i%2===0){on(q.w,a,1.32,.24,.66,pick([0x2a2a34,0x6a3028,0x34483a]),.1);on(q.w,a,1.69,.12,.1,DARK,.11)}}}); // вешалка
  for(let i=N(4);i--;){const[x,z]=edgeSpot(),c=pick([DARK,0x4a2a1a,RED]),a=rr(0,TAU);for(const k of[-.1,.1])lump(x+Math.cos(a)*k,.075,z-Math.sin(a)*k,.11,.1,.27,c,a)}
  for(let i=N(5);i--;){const x=rr(-fu*.8,fu*.8),z=rr(-HD*.7,HD*.6);flat(x,z,.3,.3,WHITE,0);flat(x,z,.3,.3,WHITE,Math.PI/4,.054)}
  for(let i=N(7);i--;)flat(FX(),FZ(),.22,.3,pick([PAPER,PAPER,BLUE,RED]));
  trail(rr(-fu*.6,fu*.6),HD*.6,rr(-fu*.8,fu*.8),-HD*.55);each(1,.3,q=>{hand(q,q.a-.1,1.25);hand(q,q.a+.15,.95)})}
 else if(theme===1){ // детская: рисунки, игрушки, рост, маленькие ладони
  const c=pick([0x8a5a70,0x4a6a90,0x6a8a6a]);dado(c,1,WHITE);write('kid','#7a1418');
  each(4,.35,q=>{const n=q.half>.6?2:1;for(let i=0;i<n;i++){const a=q.a+(n>1?i*.6-.3:0),y=1.45+rr(-.15,.35),t=rr(-.14,.14);on(q.w,a,y,.46,.36,0xe8e2cc,.012,t,.005);
     if(r()<.55){on(q.w,a,y-.05,.17,.14,pick([RED,BLUE,GREEN]),.006,t,.018);on(q.w,a,y+.045,.13,.13,BL2,.006,t+Math.PI/4,.0185)}else for(const[k,h]of[[-.09,.17],[.02,.14],[.11,.1]]){on(q.w,a+k,y-.07+h/2,.02,h,DARK,.006,t,.018);on(q.w,a+k,y-.05+h,.06,.06,pick([RED,BLUE,PINK]),.006,t+.7,.019)}
     on(q.w,a+.14,y+.1,.08,.08,YEL,.006,t,.02);on(q.w,a+.14,y+.1,.08,.08,YEL,.006,t+Math.PI/4,.021);on(q.w,a,y-.13,.38,.025,GREEN,.006,t,.022);on(q.w,a,y+.19,.1,.035,GOLD,.006,t+.4,.024)}});
  each(1,.3,q=>{on(q.w,q.a,.95,.16,1.5,PAPER,.015,0,.01);for(let i=0;i<9;i++)on(q.w,q.a,.45+i*.15,i%3?.07:.13,.018,DARK,.006,0,.027);on(q.w,q.a+.13,1.31,.1,.03,RED,.006,0,.03)});
  each(2,.3,q=>{hand(q,q.a-.12,rr(.55,.85),.65);hand(q,q.a+.12,rr(.5,.8),.65)});
  flat(0,HD*.15,1.9,1.5,c,0,.033);for(let i=0;i<6;i++)flat(-.6+i%3*.6,HD*.15-.3+(i/3|0)*.6,.45,.45,[YEL,RED,GREEN,BLUE,PINK,WHITE][i],0,.036);
  for(let i=N(9);i--;){const[x,z]=edgeSpot(),k=rr(.12,.2);lump(x,k/2+.03,z,k,k,k,pick([RED,YEL,BLUE,GREEN]),rr(0,TAU))}
  {const x=rr(.4,fu-.2)*(r()<.5?-1:1),z=-HD+.24,fur=0x8a6238; // плюшевый мишка у стены
   lump(x,.2,z,.3,.34,.2,fur);lump(x,.49,z+.02,.25,.23,.2,fur);for(const k of[-1,1]){lump(x+k*.1,.64,z,.09,.09,.07,fur);lump(x+k*.2,.24,z+.04,.1,.24,.1,fur,0,k*.6);lump(x+k*.14,.08,z+.17,.13,.11,.24,fur);lump(x+k*.06,.52,z+.125,.03,.03,.02,DARK)}lump(x,.45,z+.13,.09,.07,.05,PAPER);splat(x+.1,z+.25,.22,BL)}
  splat(FX()*.6,FZ()*.6,.35,BL)}
 else if(theme===2){ // клиника: плитка, кресты, шкафчик, капельницы, окровавленные простыни
  for(let x=-fu+.45,i=0;x<=fu-.4;x+=.9,i++)for(let z=-HD+.45,j=0;z<=HD-.4;z+=.9,j++)box(A,x,.028,z,.86,.006,.86,(i+j)%2?0x48544f:0x5a645f);
  dado(0x9ab4ac,1,0x3a6a5a);write('med','#8a1014');
  each(2,.35,q=>{on(q.w,q.a,1.8,.55,.55,WHITE,.03);on(q.w,q.a,1.8,.36,.12,0xc01820,.008,0,.03);on(q.w,q.a,1.8,.12,.36,0xc01820,.008,0,.031)});
  each(1,.45,q=>{on(q.w,q.a,1.5,.85,.8,WHITE,.06);for(const y of[1.3,1.62]){on(q.w,q.a,y-.11,.78,.04,METAL,.12,0,.06);for(let i=0;i<5;i++)if(r()<.75)on(q.w,q.a-.3+i*.15,y,.08,rr(.12,.2),pick([0x8a4a20,GREEN,WHITE,BLUE]),.07,0,.08)}});
  each(2,.3,q=>{const[x,z]=atWall(q,q.a,.2);if(Math.abs(x)>fu+.2)return;box(A,x,.95,z,.035,1.9,.035,METAL);box(A,x,.05,z,.34,.05,.05,METAL);box(A,x,.05,z,.05,.05,.34,METAL);box(A,x,1.9,z,.3,.03,.03,METAL);box(A,x+.11,1.72,z,.13,.24,.07,0x8a2024);box(A,x-.11,1.72,z,.13,.24,.07,0xa8c8c0);box(A,x+.11,1.25,z,.012,.72,.012,BL2)});
  each(2,.55,q=>{const[x,z]=atWall(q,q.a,.11);if(q.w==='F'&&R.door&&Math.abs(q.a)<DOOR/2+.6)return;const ry=q.w==='L'||q.w==='R'?Math.PI/2:0;box(A,x,.62,z,1,1.15,.14,0x5a7a6a,0,ry);box(A,x,.62,z,1.04,.08,.18,METAL,0,ry);splat(...atWall(q,q.a,.55),.4,BL)}); // носилки у стены
  for(let i=N(3);i--;){const x=rr(-fu*.7,fu*.7),z=rr(-HD*.6,HD*.5),a=rr(0,TAU);flat(x,z,.9,.6,0x8a887e,a,.056);splat(x+rr(-.2,.2),z+rr(-.15,.15),.24,BL,.066)}
  for(let i=N(12);i--;){const x=FX(),z=FZ();lump(x,.07,z,.06,.06,.13,pick([WHITE,0x8a4a20,BLUE]),rr(0,TAU))}
  for(let i=N(5);i--;)flat(FX(),FZ(),rr(.3,.6),.07,WHITE);
  trail(rr(-fu*.5,fu*.5),HD*.7,-rr(fu*.3,fu*.8),-HD*.5)}
 else if(theme===3){ // убежище: заколоченные окна, мешки, матрас, свечи, зарубки
  write('fort',r()<.5?'#8a1014':'#d8ceb0');
  for(const w of['L','R','B','F'])for(const a of R.windows[w]||[]){if(r()<.2)continue;for(let k=0;k<3;k++){const y=1.22+k*.42+rr(-.05,.05),t=rr(-.2,.2);on(w,a,y,1.6,.19,k%2?WOOD:0x7a5432,.045,t,.11+k*.004);if(!low)for(const e of[-.66,.66])on(w,a+e,y+(w==='L'?-1:1)*e*Math.tan(t),.04,.04,METAL,.02,0,.165)}}
  each(3,.5,q=>{if(q.w==='F'&&R.door&&Math.abs(q.a)<DOOR/2+.7)return;const n=Math.min(4,q.half*2/.5|0),ry=q.w==='L'||q.w==='R'?Math.PI/2:0;for(let k=0;k<2;k++)for(let i=0;i<n-k;i++){const[x,z]=atWall(q,q.a+(i-(n-k-1)/2)*.48,.14);blob(A,x,.13+k*.22,z,.52,.25,.3,(i+k)%2?0x8a7a52:0x75663f,0,ry+rr(-.1,.1),rr(-.06,.06))}}); // мешки
  each(2,.4,q=>{for(let gr=0;gr<(q.half>.75?3:2);gr++){const a=q.a-.45+gr*.36;for(let i=0;i<4;i++)on(q.w,a+i*.055,1.45,.018,.24,PAPER,.006,rr(-.08,.08),.02);on(q.w,a+.08,1.45,.28,.018,PAPER,.006,.55,.026)}});
  {const x=(r()<.5?-1:1)*Math.max(.7,fu-.8),z=clamp(-HD*.2,-HD+1.1,HD-1.8),a=rr(-.25,.25);flat(x,z,.95,1.8,0xa89c84,a,.056);flat(x,z+.32,1,1.1,pick([0x6a2028,0x2a4a5a,0x4a5a2a]),a,.07);lump(x,.12,z-.66,.55,.11,.34,WHITE,a);splat(x+rr(-.2,.2),z-.3,.18,BL,.079);
   for(const k of[.62,.74,.9])candle(x+(x<0?k:-k),z-.7+rr(-.2,.2))}
  for(let i=N(14);i--;){const[x,z]=edgeSpot();if(r()<.7)lump(x,.09,z,.11,.13,.11,pick([METAL,0x8a5a2a,RED]),rr(0,TAU));else lump(x,.06,z,.13,.07,.11,METAL,rr(0,TAU),.5)}
  {const q=slots.find(q=>q.w!=='F');if(q)for(let i=0;i<5;i++)candle(...atWall(q,q.a-.3+i*.15,.16+(i%2)*.1))}
  each(2,.3,q=>smear(q,q.a,rr(.7,1.2),BL))}
 else if(theme===4){ // разгром: щепки, стекло, когти, пятна, висящий провод
  write('wreck','#8a1014');
  each(3,.35,q=>scratch(q,q.a-.15,rr(1,1.8)));
  each(3,.3,q=>{smear(q,q.a+rr(-.1,.1),rr(.9,1.7));hand(q,q.a+rr(-.2,.2),rr(.8,1.4))});
  each(3,.35,q=>{const y=rr(1.1,2),a=q.a;on(q.w,a,y,.5,.36,0x4a3c32,.008,rr(0,.6),.004);on(q.w,a+.14,y+.1,.26,.3,0x3a2e26,.009,rr(0,1),.006);for(let i=4;i--;)on(q.w,a+rr(-.3,.3),y+rr(-.3,.3),.015,rr(.2,.45),DARK,.006,rr(-1.4,1.4),.016)});
  each(2,.4,q=>{photo(q,q.a,1.5,rr(.3,.8)*(r()<.5?-1:1));const[x,z]=atWall(q,q.a,.5);flat(x,z,.42,.34,WOOD);flat(x,z,.3,.22,PAPER,0,.064)});
  for(let i=N(5);i--;){const x=rr(-fu*.85,fu*.85),z=rr(-HD*.8,HD*.6);splat(x,z,rr(.3,.65),r()<.5?BL:BL2,.044+i*.0012)}
  trail(rr(-fu*.6,fu*.6),HD*.65,rr(-fu*.8,fu*.8),-HD*.6);
  for(let i=N(22);i--;){const x=FX(),z=FZ();lump(x,.06,z,rr(.3,.8),.035,rr(.05,.12),pick([WOOD,DARK,0x8a6238]),rr(0,TAU),rr(-.12,.12))}
  for(let i=N(20);i--;)flat(FX(),FZ(),rr(.06,.15),rr(.03,.1),0xa8d0d8);
  for(let i=N(12);i--;)flat(FX(),FZ(),.22,.3,PAPER);
  for(let i=N(10);i--;){const[x,z]=edgeSpot();lump(x,.1,z,rr(.14,.34),rr(.08,.18),rr(.14,.3),pick([0x8a8070,0x6a6058]),rr(0,TAU),rr(-.3,.3))}
  {const x=fu*.5*(r()<.5?-1:1),z=-HD*.35;box(A,x,2.74,z,.02,.44,.02,DARK);box(A,x+.05,2.49,z,.02,.14,.02,DARK,0,0,.7);box(A,x+.11,2.42,z,.14,.09,.14,DARK,0,0,.5);box(E,x+.12,2.37,z,.08,.05,.08,0xffe0a0,0,0,.5)}}
 else{ // память: снимок с чёрной лентой, свечи, сухие цветы, письма
  dado(0x2e2a3a,.9);write('memo','#d8ceb0');
  each(1,.4,q=>{const a=q.a;frame(q,a,1.5,.62,.76,GOLD,PAPER);on(q.w,a,1.58,.14,.18,0x3a302a,.006,0,.048);on(q.w,a,1.34,.32,.24,0x3a302a,.006,0,.048);on(q.w,a+(q.w==='L'?-.2:.2),1.78,.3,.07,0x08080a,.008,q.w==='L'||q.w==='R'?.75:-.75,.05);
    on(q.w,a,.98,Math.min(1.1,q.half*2),.06,WOOD,.2);for(const k of[-.42,-.3,.3,.42]){const[x,z]=atWall(q,a+k,.11),h=rr(.1,.22);box(A,x,1.01+h/2,z,.055,h,.055,PAPER);box(E,x,1.05+h,z,.032,.07,.032,FLAME,0,.7)}
    for(let i=0;i<9;i++)candle(...atWall(q,a+rr(-.55,.55),rr(.14,.45)));
    for(let i=N(40);i--;){const[x,z]=atWall(q,a+rr(-1,1),rr(.15,1.3));flat(x,z,.07,.05,pick([0x8a1420,0x6a0e18,0xa82838]),rr(0,TAU),.05+r()*.008)}});
  each(3,.3,q=>{const n=q.half>.6?3:2;for(let i=0;i<n;i++)photo(q,q.a+(i-(n-1)/2)*.42,1.45+i%2*.34)});
  each(2,.3,q=>{for(let i=0;i<6;i++){const a=q.a+rr(-.3,.3),y=rr(.9,2.1);on(q.w,a,y,.2,.26,i%3?PAPER:0xe8e2cc,.008,rr(-.3,.3),.006+i*.001);on(q.w,a,y+.1,.04,.04,RED,.006,0,.018)}});
  for(let i=N(10);i--;)flat(FX(),FZ(),.24,.17,PAPER);
  splat(rr(-fu*.6,fu*.6),rr(-HD*.3,HD*.5),.55,BL);each(1,.3,q=>smear(q,q.a,1.1,BL))}
 // общие следы: кровь у ног и на стенах — везде
 for(let i=N(2);i--;)splat(FX()*.9,FZ()*.9,rr(.14,.3),BL,.043);
 mesh(g,A,lit);mesh(g,E,glow)}

// ---------- свободные куски стен ----------
const cut=(a0,a1,len)=>[(a0+a1)/2,(a1-a0)/2];
function towerSpec(t,i){const{HW,HD,top,ZS,SW}=t,iw=HW-T,id=HD-T,door=!i,walls={},windows={};
 for(const w of['L','R','B','F']){const side=w==='L'||w==='R',len=(side?HD:HW)*2,lim=len/2-T,n=Math.max(1,Math.floor(len/3.2)),step=len/n,list=walls[w]=[];
  const add=(a0,a1)=>{a0=Math.max(a0,-lim);a1=Math.min(a1,lim);if(a1-a0>.6)list.push(cut(a0,a1))};
  if(w==='F'&&door){const e=DOOR/2+.2;for(const s of[-1,1]){const a0=s<0?-lim:e,a1=s<0?-e:lim,k=Math.max(1,Math.round((a1-a0)/1.8));for(let j=0;j<k;j++)add(a0+(a1-a0)*j/k+.05,a0+(a1-a0)*(j+1)/k-.05)}continue}
  windows[w]=side&&top?[]:Array.from({length:n},(_,k)=>-len/2+step*(k+.5));
  for(let k=0;k<=n;k++){const c=-len/2+step*k,h=(step-1.45)/2;
   if(side&&top){const a0=Math.max(c-h,-lim),a1=Math.min(c+h,lim);add(a0,Math.min(a1,-ZS-.1));add(Math.max(a0,ZS+.1),a1)} // у лестниц стены не трогаем
   else add(c-h,c+h)}}
 return{HW:iw,HD:id,fu:top?HW-SW-.12:iw-.1,walls,windows,door}}

function houseSpec(h){const iw=4-.26,id=3.5-.26,F=h.front; // в своих осях дома дверь всегда на +v
 return{HW:iw,HD:id,fu:iw-.1,door:true,windows:{L:[-1.75,1.75],R:[-1.75,1.75],B:[-2,2]},
  walls:{L:[[0,1],[-2.88,.36],[2.88,.36]],R:[[0,1],[-2.88,.36],[2.88,.36]],B:[[0,1.25],[-3.2,.5],[3.2,.5]],F:[[-2.6,1],[2.6,1]]}}}

// ---------- ход: украшаем то, что построено ----------
const done=new WeakSet;
function deco(){const list=window.OWROOMS?.list;if(list)for(let n=0;n<list.length;n++){const t=list[n];if(!t.built||done.has(t))continue;done.add(t);
  for(let i=0;i<=t.top;i++){if(t.roof&&i===t.top)continue;build(t.floors[i].walls,towerSpec(t,i),(n+i)%6,1009+n*131+i*977)}}
 const hs=window.OWBREAK?.houses;if(hs)for(let n=0;n<hs.length;n++){const h=hs[n];if(done.has(h)||!h.g.visible||Math.abs(h.x-pos.x)>30||Math.abs(h.z-pos.z)>30)continue;done.add(h);
  const g=new THREE.Group();g.position.y=.02;if(h.front<0)g.rotation.y=Math.PI;h.g.add(g);build(g,houseSpec(h),(n*5+2)%6,4001+n*313)}}
const prev=update;update=function(dt){prev(dt);if(S.open&&S.mode==='play')deco()};
window.XROOMS={build,towerSpec};
})();
