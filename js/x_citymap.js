// Большая карта города «остров»: море, островки, районы неправильной формы с рисунком, кривые дороги.
// Только картинка: мир и координаты не меняются. Всё рисуется один раз в запасной холст.
(()=>{
if(!window.OPENW?.skin)return;
const TAU=Math.PI*2;

// ---------- изгиб карты ----------
// перекрёстки сетки (мировые X и Z) и их место на картинке-образце (984×1038)
const XS=[-130,-77,-24,24,77,130],ZS=[-139,-85,-27,27,85,139];
const PT=[
 [[88,104],[265,44],[398,62],[580,48],[706,50],[938,78]],
 [[100,255],[218,283],[455,232],[552,292],[758,278],[900,240]],
 [[62,448],[272,428],[388,410],[600,424],[722,470],[930,458]],
 [[108,562],[232,598],[442,606],[566,630],[746,550],[872,636]],
 [[68,766],[305,802],[394,746],[585,790],[680,762],[916,738]],
 [[88,936],[250,968],[454,962],[522,972],[744,968],[908,920]]];
const DX=PT.map(r=>r.map((p,i)=>p[0]*.3008-148-XS[i])),DZ=PT.map((r,j)=>r.map(p=>p[1]*.3025-157-ZS[j]));
const cr=(a,b,c,d,t)=>b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
const cell=(v,S)=>{if(v<=S[0])return[0,0];if(v>=S[5])return[4,1];let i=0;while(v>S[i+1])i++;return[i,(v-S[i])/(S[i+1]-S[i])]};
const lim=i=>i<0?0:i>5?5:i;
function off(G,x,z){const[i,t]=cell(x,XS),[j,u]=cell(z,ZS),row=k=>{const r=G[lim(k)];return cr(r[lim(i-1)],r[i],r[i+1],r[lim(i+2)],t)};return cr(row(j-1),row(j),row(j+1),row(j+2),u)}
const wx=(x,z)=>x+off(DX,x,z)+1.3*Math.sin(z/8.5+x/29),wz=(x,z)=>z+off(DZ,x,z)+1.3*Math.sin(x/9.5+z/31);
// обратный перевод (касание по карте): метод Ньютона
function unwarp(u,v){let x=u,z=v;for(let i=0;i<24;i++){const a=wx(x,z)-u,b=wz(x,z)-v;if(Math.abs(a)+Math.abs(b)<.01)break;
  const e=.5,p=(wx(x+e,z)-a-u)/e,q=(wx(x,z+e)-a-u)/e,r=(wz(x+e,z)-b-v)/e,s=(wz(x,z+e)-b-v)/e,det=p*s-q*r;
  if(Math.abs(det)<.05){x-=a*.5;z-=b*.5}else{x-=(a*s-q*b)/det*.8;z-=(p*b-a*r)/det*.8}}return[x,z]}

// ---------- рисунок ----------
let cache=null,cacheKey='';
function paint({D,unlocked,HUB,SAFE,BOUNDS,PAD,MS}){
 const key=D.map(d=>+unlocked(d)).join('');if(cache&&key===cacheKey)return cache;
 const K=2,W=(BOUNDS.x+PAD)*2*MS,H=(BOUNDS.z1-BOUNDS.z0+PAD*2)*MS,c=document.createElement('canvas');c.width=W*K;c.height=H*K;
 const g=c.getContext('2d');g.scale(K,K);g.lineJoin=g.lineCap='round';
 let seed=11;const R=(a=1,b=0)=>b+(seed=seed*48271%2147483647)/2147483647*(a-b);
 const P=(x,z)=>[(wx(x,z)+BOUNDS.x+PAD)*MS,(wz(x,z)-BOUNDS.z0+PAD)*MS];
 const path=(pts,close)=>{g.beginPath();pts.forEach((p,i)=>g[i?'lineTo':'moveTo'](p[0],p[1]));if(close)g.closePath()};
 const fill=(pts,col)=>{path(pts,1);g.fillStyle=col;g.fill()};
 const stroke=(pts,col,w,close,dash)=>{path(pts,close);g.strokeStyle=col;g.lineWidth=w;g.setLineDash(dash||[]);g.stroke();g.setLineDash([])};
 const seg=(a,b,step=3)=>{const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/step));return Array.from({length:n+1},(_,i)=>P(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))};
 const poly=q=>q.flatMap((a,i)=>seg(a,q[(i+1)%q.length]).slice(0,-1));
 const disc=(p,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(p[0],p[1],r,0,TAU);g.fill()};

 // море и волны
 g.fillStyle='#15374a';g.fillRect(0,0,W,H);g.strokeStyle='#4f7e92';g.lineWidth=1.6;
 for(let y=14;y<H;y+=34)for(let x=(y/34%2)*26+8;x<W;x+=58){const u=x+R(14,-14),v=y+R(9,-9);g.globalAlpha=R(.7,.3);g.beginPath();g.arc(u,v,6,.35,Math.PI-.35);g.stroke();g.beginPath();g.arc(u+11,v,6,.35,Math.PI-.35);g.stroke()}
 g.globalAlpha=1;
 // берег: мелководье, песок, земля
 const shore=(pts)=>{stroke(pts,'#1c5568',30,1);stroke(pts,'#2b7486',17,1);stroke(pts,'#c9ae7a',8,1)};
 const edge=[];{const X=BOUNDS.x,Z=BOUNDS.z1,sides=[[[-X,-Z],[X,-Z]],[[X,-Z],[X,Z]],[[X,Z],[-X,Z]],[[-X,Z],[-X,-Z]]];
  for(const[a,b]of sides){const n=30;for(let i=0;i<n;i++){const t=i/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,k=R(4.5,.5)+2*Math.sin(i*.8);edge.push(P(x+(Math.abs(x)>X-1?Math.sign(x)*k:0),z+(Math.abs(z)>Z-1?Math.sign(z)*k:0)))}}}
 shore(edge);fill(edge,'#26301f');
 // островки (точки образца)
 for(const[ix,iy,rx,ry]of[[38,232,27,48],[42,702,25,40],[636,36,54,22],[948,410,23,52],[948,832,29,33],[322,1002,58,24],[768,1000,30,21]]){
  const cx=ix*W/984,cy=iy*H/1038,isle=Array.from({length:14},(_,i)=>{const a=i/14*TAU,k=R(1.15,.8);return[cx+Math.cos(a)*rx*k*.9,cy+Math.sin(a)*ry*k*.9]});
  shore(isle);fill(isle,'#35492a');for(let i=0;i<9;i++)disc([cx+R(rx,-rx)*.45,cy+R(ry,-ry)*.45],R(6,3),i%2?'#4f7a3e':'#2f5a30')}

 // районы
 for(const d of D){const open=unlocked(d);seed=1009+d.c*97+d.r*389;
  const x0=d.x0+(d.c?0:.5),x1=d.x1-(d.c<4?0:.5),z0=d.z0+(d.r?0:.5),z1=d.z1-(d.r<4?0:.5);
  // границы по серединам улиц, чтобы не было щелей
  const bx=[-130,-77,-24,24,77,130],bz=[-139,-85,-27,27,85,139],ax=bx[d.c],ex=bx[d.c+1],az=bz[d.r],ez=bz[d.r+1];
  const shape=poly([[ax,az],[ex,az],[ex,ez],[ax,ez]]);
  // u,v — доли района от 0 до 1
  const X=u=>x0+(x1-x0)*u,Z=v=>z0+(z1-z0)*v,at=(u,v)=>P(X(u),Z(v));
  const rect=(u,v,w,h,col,a=0)=>{const cx=X(u),cz=Z(v),s=Math.sin(a),k=Math.cos(a);fill(poly([[-w,-h],[w,-h],[w,h],[-w,h]].map(([p,q])=>[cx+(p*k-q*s)/2,cz+(p*s+q*k)/2])),col)};
  const house=(u,v,w,h,col,a=0)=>{rect(u+.012,v+.018,w,h,'#00000066',a);rect(u,v,w,h,col,a);rect(u,v,w*.55,h*.45,'#00000030',a)};
  const frame=(u,v,w,h,col='#e8dcc455',lw=2.5)=>{const cx=X(u),cz=Z(v);stroke(poly([[cx-w/2,cz-h/2],[cx+w/2,cz-h/2],[cx+w/2,cz+h/2],[cx-w/2,cz+h/2]]),col,lw,1)};
  const line=(q,col,w,dash)=>stroke(q.slice(1).flatMap((b,i)=>seg([X(q[i][0]),Z(q[i][1])],[X(b[0]),Z(b[1])])),col,w,0,dash);
  const oval=(u,v,rx,rz,col,lw)=>{const pts=Array.from({length:40},(_,i)=>{const a=i/40*TAU;return P(X(u)+Math.cos(a)*rx,Z(v)+Math.sin(a)*rz)});lw?stroke(pts,col,lw,1):fill(pts,col)};
  const specks=(n,cols,a,b)=>{for(let i=0;i<n;i++)disc(at(R(),R()),R(b,a),cols[R(cols.length)|0])};
  const trees=(n,a=3,b=7,area)=>{for(let i=0;i<n;i++){const u=R(),v=R();if(area&&!area(u,v))continue;const p=at(u,v),r=R(b,a);disc([p[0]+2,p[1]+3],r,'#0006');disc(p,r,['#1f4a2a','#2a5c32','#356e3a','#244f30'][R(4)|0]);disc([p[0]-r*.25,p[1]-r*.3],r*.4,'#5a94503a')}};
  const rows=(nu,nv,u0,v0,du,dv,fn)=>{for(let j=0;j<nv;j++)for(let i=0;i<nu;i++)fn(u0+i*du,v0+j*dv,i,j)};

  g.save();path(shape,1);g.clip();
  g.fillStyle=d.col;g.fillRect(0,0,W,H);
  for(let i=0;i<60;i++)disc(at(R(),R()),R(18,5),R()<.5?'#00000018':'#ffffff0a');
  ART[d.id]?.({rect,house,frame,line,oval,specks,trees,rows,at,disc,R,g,fill,stroke,X,Z,P});
  specks(70,['#00000050','#ffffff22','#8a9a6a40'],.8,2);
  // тень по краю и светлая кайма
  stroke(shape,'#00000070',34,1);stroke(shape,'#e8dcc43c',24,1);stroke(shape,'#00000050',20,1);
  if(!open){g.fillStyle='#17141260';g.fillRect(0,0,W,H)}
  g.restore()}

 // дороги: кайма, асфальт, машины, прерывистая разметка
 seed=4242;
 const roads=[...[-77,-24,24,77].map(v=>seg([v,BOUNDS.z0-5],[v,BOUNDS.z1+5],2)),...[-85,-27,27,85].map(v=>seg([-BOUNDS.x-5,v],[BOUNDS.x+5,v],2))];
 for(const[col,w,dash]of[['#0b0a09',25],['#4b453a',18],['#c6b682',2,[8,11]]])for(const r of roads)stroke(r,col,w,0,dash);
 for(const r of roads)for(let i=2;i<r.length-3;i+=4+(R(6)|0)){const a=r[i],b=r[i+1],an=Math.atan2(b[1]-a[1],b[0]-a[0]),s=R()<.5?4.5:-4.5;g.save();g.translate(a[0],a[1]);g.rotate(an);g.fillStyle=['#a9a49a','#8c8880','#c4bfb4','#7a6258'][R(4)|0];g.fillRect(-4.5,s-2.5,9,5);g.restore()}
 // безопасный круг у метро
 {const pts=Array.from({length:48},(_,i)=>P(HUB[0]+Math.cos(i/48*TAU)*SAFE,HUB[1]+Math.sin(i/48*TAU)*SAFE));stroke(pts,'#8affb088',2.5,1)}
 cache=c;cacheKey=key;return c}

// ---------- что нарисовано в каждом районе ----------
const ART={
 forest:({trees,specks})=>{specks(90,['#17361f','#2f5c34'],4,10);trees(430,3,7)},
 rangers:({trees,line,oval,house})=>{trees(260,3,7);oval(.2,.55,7,6,'#5c4a2c');line([[0,.9],[.3,.72],[.45,.45],[.75,.4],[1,.12]],'#8a7648',4,[9,5]);line([[.45,.45],[.55,.75],[.5,1]],'#8a7648',3,[7,5]);house(.7,.62,7,5,'#8a6a48');house(.22,.56,5,4,'#9a8a68',.3)},
 stadium:({oval,line,trees,specks})=>{trees(90,3,6,(u,v)=>v>.82||u<.1);oval(.5,.5,23,20,'#6a6c70');oval(.5,.5,21,18,'#a8a89c',3);oval(.5,.5,18,15,'#9a4a30');oval(.5,.5,16,13,'#d8c0a055',1.5);oval(.5,.5,13,10.5,'#3f7a40');oval(.5,.5,4,3.5,'#d8e8c066',1.5);line([[.5,.32],[.5,.68]],'#d8e8c066',1.5);specks(40,['#c8c8c0','#8a8c90'],1,2.5)},
 tower:({oval,line,house,frame,disc,at})=>{for(const r of[20,13,7])oval(.5,.45,r,r,'#c8b0e044',1.5);for(let i=0;i<8;i++){const a=i/8*TAU;line([[.5,.45],[.5+Math.cos(a)*.5,.45+Math.sin(a)*.45]],'#c8b0e050',2)}frame(.5,.8,16,9);frame(.17,.65,7,14);frame(.84,.25,8,9);house(.82,.78,7,6,'#6a548a');disc(at(.5,.45),11,'#b8b0c8');disc(at(.5,.45),4,'#e05060')},
 labz:({oval,house,frame,trees,line})=>{trees(120,3,6,(u,v)=>Math.hypot(u-.5,v-.55)>.38);oval(.5,.55,19,19,'#2a5c58');oval(.5,.55,19,19,'#a8e0d455',2.5);frame(.5,.55,24,24,'#c8f0e850');house(.5,.35,20,6,'#5a9a90');house(.3,.6,6,16,'#4a8a82');house(.7,.6,6,16,'#4a8a82');oval(.5,.62,5,5,'#8fd8c8');line([[.5,.75],[.5,1]],'#9ac8c055',5)},
 avenue:({rows,rect,frame,house,line,R,trees})=>{rows(3,9,.14,.06,.13,.11,(u,v)=>{if(R()<.8)rect(u,v,4.6,2.2,['#9a9ca4','#6a6c74','#c0b8ac','#7a5048'][R(4)|0],R(.25,-.25))});line([[.55,0],[.5,.5],[.56,1]],'#20222a',16);line([[.55,0],[.5,.5],[.56,1]],'#c6b68266',1.5,[6,8]);house(.8,.2,12,9,'#666a78');frame(.8,.5,13,11);house(.8,.8,12,10,'#585c6a');trees(30,2,5,(u,v)=>u>.62&&u<.68)},
 hosp:({house,rect,line,trees,rows,frame})=>{trees(70,2,5,(u,v)=>u>.68&&v>.4);house(.34,.34,26,8,'#b4a8d8');house(.18,.62,8,22,'#c8c0e4');house(.54,.6,8,20,'#b4a8d8');house(.36,.66,11,7,'#d8d0ec');house(.8,.2,10,14,'#8a80b0');rect(.36,.34,2,6,'#c83848');rect(.36,.34,6,2,'#c83848');frame(.78,.78,14,12);rows(5,1,.1,.9,.09,0,(u,v)=>rect(u,v,2.4,4,'#d8d4e0'))},
 park:({trees,line,oval,disc,at})=>{trees(300,3,7);oval(.72,.68,15,9,'#2a6a80');oval(.74,.69,11,6,'#48a0b4');for(const q of[[[0,.3],[.22,.3]],[[.22,.3],[.55,.12],[1,.2]],[[.22,.3],[.3,.62],[.08,1]],[[.22,.3],[.55,.45],[.6,.8],[.8,1]],[[.22,.3],[.2,0]]])line(q,'#c8b888',4);disc(at(.22,.3),13,'#c8b888')},
 ind:({oval,line,house,disc,at,R,trees})=>{house(.2,.62,12,8,'#8a5038');house(.34,.84,16,7,'#6a3c2c');house(.76,.16,10,8,'#8a5a40');line([[0,.4],[.6,.4],[.6,.72],[1,.72]],'#d8904a',3.5);line([[.14,.4],[.14,.95],[.9,.95]],'#d8904a',2.5);line([[.36,.05],[.36,.4]],'#d8904a',2.5);for(const[u,v,r]of[[.7,.55,7],[.86,.4,5],[.6,.82,5.5],[.82,.82,4.5]]){oval(u+.02,v+.03,r,r,'#0007');oval(u,v,r,r,'#c06a38');oval(u,v,r*.55,r*.55,'#e09050')}for(let i=0;i<9;i++){const p=at(R(.95,.05),R(.95,.05));disc(p,R(8,5),i%3?'#4f7a48':'#d8d0c0')}},
 bridgez:({rect,house,line,rows,R,oval})=>{rect(.86,.5,16,60,'#1c5a70');line([[.66,0],[.7,.4],[.64,1]],'#b0b8bc',9);for(let i=0;i<7;i++)rect(.8,.08+i*.14,10,2,'#a89878');house(.34,.24,22,11,'#88a0ac');house(.34,.55,20,16,'#a0b4bc');house(.3,.84,18,9,'#6a8894');rows(1,14,.6,.05,0,.07,(u,v)=>rect(u,v,4,2,['#c8d0d4','#88949a','#5a6a74'][R(3)|0]))},
 garages:({rows,house,R,line,rect})=>{rows(8,3,.1,.12,.115,.2,(u,v)=>house(u,v,4.8,6.5,['#8a6448','#a08060','#6c5844','#98705a'][R(4)|0]));rows(7,2,.14,.74,.12,.14,(u,v)=>{if(R()<.8)house(u,v,4.6,5,'#b0a090')});line([[0,.64],[1,.62]],'#2a2018',8)},
 res:({house,rect,trees,line,rows,R})=>{trees(40,2,4);for(const[u,v,w,h]of[[.3,.14,22,6],[.14,.3,6,16],[.7,.3,6,22],[.56,.16,12,6],[.36,.55,20,6],[.22,.64,6,11],[.4,.82,24,6],[.83,.72,6,18]])house(u,v,w,h,['#7a8ab0','#8a90a8','#a8a8b4','#6a7698'][R(4)|0]);rows(4,1,.42,.36,.08,0,(u,v)=>rect(u,v,2,4,'#c8c8d0'));line([[0,.45],[1,.44]],'#242a36',5)},
 hub:({oval,line,disc,at,rows,rect,house,X,Z,P,g})=>{for(let i=0;i<14;i++){const a=i/14*TAU;line([[.5,.5],[.5+Math.cos(a)*.7,.5+Math.sin(a)*.7]],'#c8b08830',2)}for(const r of[22,12])oval(.5,.5,r,r,'#d8c09855',2);house(.14,.14,8,7,'#8a7858');house(.86,.16,8,9,'#7a6a50');house(.84,.86,10,7,'#8a7858');rows(4,1,.1,.9,.08,0,(u,v)=>rect(u,v,3,4,'#a89470'));oval(.5,.5,6,3.5,'#c8a860')},
 mart:({rows,house,R,rect,line,disc,at})=>{line([[0,.5],[1,.48]],'#3a2c18',7);rows(6,3,.14,.13,.14,.12,(u,v)=>{if(R()<.85)house(u,v,5,3.6,['#c85038','#3a8a78','#d0a030','#4a70b0','#e0d8c0'][R(5)|0])});rows(6,2,.14,.66,.14,.13,(u,v)=>{if(R()<.85)house(u,v,5,3.6,['#c85038','#3a8a78','#d0a030','#4a70b0','#e0d8c0'][R(5)|0])});for(let i=0;i<40;i++)disc(at(R(),R()),R(3,1.5),['#d0a030','#b86830','#e8dcc0'][R(3)|0])},
 clinic:({house,frame,trees,line,oval})=>{trees(70,2,5,(u,v)=>v>.7||u<.15);frame(.5,.45,40,34,'#c8c8ec40');house(.45,.34,24,7,'#7a7ca8');house(.3,.55,7,18,'#6a6c98');house(.68,.56,9,15,'#8486b0');frame(.82,.26,8,10);frame(.5,.62,9,9);line([[.5,.72],[.5,1]],'#b0b0d044',5);oval(.5,.62,2.5,2.5,'#9ac0d0')},
 graves:({rows,rect,R,line,house,trees})=>{rows(11,10,.07,.07,.087,.095,(u,v)=>{if(R()<.86){const a=R(.2,-.2),col=['#8a9498','#6a7478','#a0a8a8'][R(3)|0];rect(u,v+.02,2,3.6,'#14181a',a);rect(u,v,1,3,col,a);rect(u,v-.008,2.6,.9,col,a)}});line([[.5,0],[.48,1]],'#6a6258',5);line([[0,.52],[1,.5]],'#6a6258',4);house(.2,.2,8,6,'#8a8880');trees(22,3,6,(u,v)=>u<.1||u>.9||v>.9)},
 school:({house,rect,oval,line,trees})=>{trees(40,2,5,(u,v)=>u>.85||v>.88);rect(.3,.3,30,24,'#8a8470');house(.3,.18,28,7,'#d8c8a0');house(.1,.45,7,20,'#c8b890');house(.34,.32,8,7,'#c0ac80');oval(.62,.66,15,11,'#b85838');oval(.62,.66,12.5,8.5,'#e8d0b055',1.5);oval(.62,.66,10,6.5,'#4a8448');line([[.62,.53],[.62,.79]],'#e8f0d066',1.5);line([[0,.9],[1,.88]],'#2a343a',5)},
 depot:({rect,house,rows,R,line})=>{rect(.5,.5,48,48,'#2c2c28');rows(8,2,.1,.3,.115,.28,(u,v)=>{if(R()<.85){const col=['#d8d4c8','#b84838','#c8a040','#5a88a8','#a8a49c'][R(5)|0];house(u,v,3.4,10,col,.12);rect(u,v-.04,2.6,1.6,'#1c2228',.12)}line([[u+.055,v-.11],[u+.055,v+.11]],'#e8e0c044',1.2)});house(.5,.86,26,7,'#8a846c');house(.14,.84,8,8,'#6a6450')},
 port:({rect,house,rows,R,line,oval})=>{rect(.9,.5,12,60,'#163a52');rect(.5,.95,60,7,'#163a52');line([[.82,0],[.8,.9],[0,.88]],'#8a98a0',5);rows(5,6,.14,.14,.135,.12,(u,v)=>{if(R()<.8){const col=['#c85038','#3a8a78','#d0a030','#4a70b0','#b0b8c0'][R(5)|0];house(u,v,6,2.8,col);rect(u,v,.5,2.8,'#0004')}});line([[.66,.04],[.66,.3],[.96,.3]],'#e8c040',3.5);house(.9,.62,4.5,14,'#c8c8c0')},
 burnz:({house,frame,oval,specks,R,line})=>{specks(120,['#1a0a04','#2a1006','#8a3a18'],3,9);for(let i=0;i<9;i++){const u=R(.9,.1),v=R(.9,.1);frame(u,v,R(13,6),R(11,5),'#c8a89066')}for(let i=0;i<8;i++)oval(R(.9,.1),R(.9,.1),R(4,2),R(4,2),'#120604');house(.3,.3,9,8,'#4a2014',.2);house(.72,.7,11,7,'#3a180e',-.3);line([[0,.3],[.4,.5],[.55,.85],[1,.9]],'#e06820aa',2)},
 home:({rows,house,rect,R,line,trees})=>{line([[0,.5],[1,.48]],'#2c2030',7);line([[.5,0],[.52,1]],'#2c2030',6);rows(4,4,.14,.14,.24,.24,(u,v)=>{rect(u,v,10,10,R()<.5?'#4a5a34':'#5a4a40');house(u,v,6,5,['#a86a80','#8a78a8','#b08858','#789070'][R(4)|0],R(.3,-.3))});trees(45,2,4)},
 private:({rows,house,rect,frame,R,line,trees})=>{rows(3,3,.18,.18,.32,.32,(u,v)=>{rect(u,v,15,15,['#6a6030','#4a5a2a','#7a5a30','#58662c'][R(4)|0]);for(let k=-2;k<=2;k++)line([[u-.13,v+k*.045],[u+.13,v+k*.045]],'#00000038',2);frame(u,v,15,15,'#c8a86066',1.8);house(u+R(.05,-.05),v-.05,6,5,['#a86048','#8a8478','#b09058'][R(3)|0])});trees(35,2,4.5)},
 freight:({line,house,rect,rows,R,disc,at})=>{for(let i=0;i<5;i++){const v=.14+i*.16;for(let u=0;u<1;u+=.035)rect(u,v,.8,4,'#2a1e16');line([[0,v-.022],[1,v-.022]],'#b8a890',1.3);line([[0,v+.022],[1,v+.022]],'#b8a890',1.3)}rows(6,5,.1,.14,.16,.16,(u,v)=>{if(R()<.45)house(u,v,7,3,['#8a4a38','#5a6a48','#7a7268','#a08050'][R(4)|0])});house(.82,.9,14,6,'#8a7a68');disc(at(.14,.92),9,'#4f7a48')},
 docks:({rect,line,house,oval,frame})=>{rect(.5,.86,60,16,'#123246');rect(.14,.6,14,30,'#123246');for(const u of[.34,.56,.78])rect(u,.86,3.4,16,'#8a7458');for(const[u,v]of[[.45,.9],[.67,.84],[.14,.56]]){oval(u,v,2.6,5.5,'#c8c0b0');oval(u,v,1.2,3,'#7a5a48')}house(.34,.2,16,9,'#5a8090');house(.72,.22,13,11,'#48707e');house(.66,.52,18,8,'#6a8a90');frame(.4,.46,10,9);line([[0,.68],[1,.66]],'#8a98a0',4)},
 dump:({oval,specks,rect,R,line,house})=>{oval(.3,.32,14,11,'#5a5c60');oval(.68,.6,16,13,'#4a4434');oval(.66,.58,9,7,'#66603c');specks(260,['#a8a890','#6a6c70','#8a5a30','#b8a040','#3a3c30','#c8c8b8'],1,3.5);for(let i=0;i<45;i++)rect(R(.9,.1),R(.9,.1),R(4,1.5),R(2.5,1),['#8a8c90','#9a6a40','#506870','#2a2c24'][R(4)|0],R(3));line([[0,.85],[.4,.62],[.55,.2],[1,.1]],'#8a7a4866',6);house(.16,.82,9,6,'#7a6a48')}};

OPENW.skin({wx,wz,unwarp,paint});
})();
