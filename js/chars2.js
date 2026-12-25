// Детализация фигур: герой, заражённые всех видов, люди-боссы, машины и всё оружие в руках.
// Все детали висят на костях (двигаются и отрываются вместе с ними); на кость приходится один-два меша
// с цветом в вершинах, геометрии кэшируются — вызовов отрисовки почти не прибавляется.
(()=>{
const SM=mat(0xffffff,.45,{vertexColors:true}),
 GL=new THREE.MeshBasicMaterial({vertexColors:true,fog:false});
const ico=new THREE.IcosahedronGeometry(1,0),ico1=new THREE.IcosahedronGeometry(1,1),
 cy6=new THREE.CylinderGeometry(1,1,1,6,1),cn5=new THREE.ConeGeometry(1,1,5),
 tor=new THREE.TorusGeometry(1,.14,4,10),ring=new THREE.TorusGeometry(1,.07,4,14),
 skirtG={};
const skirt=(a,b)=>skirtG[a+'_'+b]||(skirtG[a+'_'+b]=new THREE.CylinderGeometry(a,b,1,10,1,true));

// палитра: тёмный силуэт и приглушённые акценты
const C={blk:0x060709,dk:0x0c0e11,dk2:0x14171b,cloth:0x101318,navy:0x101a30,olive:0x1c2416,brown:0x241408,leather:0x2c190c,
 wood:0x2e1c0e,metal:0x252b33,steel:0x56606c,edge:0xb8c2cc,rust:0x4a220f,gore:0x560810,gore2:0x86101a,flesh:0x2a0c0e,
 bone:0xb4ab94,dbone:0x5c5646,brass:0x9a7426,red:0xb41622,coat:0x6c7076,sheet:0x8a8e90,sick:0x1c2420,hair:0x050505};

// ---------- сборщик деталей ----------
const _p=new V3,_s=new V3,_a=new V3,_b=new V3,_qq=new THREE.Quaternion(),_eu=new THREE.Euler(),UP=new V3(0,1,0),_nm=new THREE.Matrix3(),_col=new THREE.Color();
const mtx=(x,y,z,sx,sy,sz,rx=0,ry=0,rz=0)=>new THREE.Matrix4().compose(_p.set(x,y,z),_qq.setFromEuler(_eu.set(rx,ry,rz)),_s.set(sx,sy,sz));
function paint(parts){let n=0;const src=parts.map(([g])=>g.index?g.toNonIndexed():g);for(const g of src)n+=g.attributes.position.count;
 const P=new Float32Array(n*3),N=new Float32Array(n*3),K=new Float32Array(n*3),v=new V3;let o=0;
 src.forEach((g,i)=>{const[,color,m]=parts[i],p=g.attributes.position,q=g.attributes.normal;_nm.getNormalMatrix(m);_col.setHex(color);
  for(let j=0;j<p.count;j++,o+=3){v.fromBufferAttribute(p,j).applyMatrix4(m);P[o]=v.x;P[o+1]=v.y;P[o+2]=v.z;v.fromBufferAttribute(q,j).applyMatrix3(_nm).normalize();N[o]=v.x;N[o+1]=v.y;N[o+2]=v.z;K[o]=_col.r;K[o+1]=_col.g;K[o+2]=_col.b}
  if(g!==parts[i][0])g.dispose()});
 const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(P,3));r.setAttribute('normal',new THREE.BufferAttribute(N,3));r.setAttribute('color',new THREE.BufferAttribute(K,3));return r}

function painter(L){const P={
 add(g,c,m){L.push([g,c,m]);return P},
 b:(c,x,y,z,w,h,d,rx,ry,rz)=>P.add(cube,c,mtx(x,y,z,w,h,d,rx,ry,rz)),
 o:(c,x,y,z,sx,sy=sx,sz=sx,rx,ry,rz)=>P.add(ico1,c,mtx(x,y,z,sx,sy,sz,rx,ry,rz)),
 g:(c,x,y,z,sx,sy=sx,sz=sx,rx,ry,rz)=>P.add(ico,c,mtx(x,y,z,sx,sy,sz,rx,ry,rz)),
 c:(c,x,y,z,r,h,rx,ry,rz,r2=r)=>P.add(cy6,c,mtx(x,y,z,r,h,r2,rx,ry,rz)),
 k:(c,x,y,z,r,h,rx,ry,rz,r2=r)=>P.add(cn5,c,mtx(x,y,z,r,h,r2,rx,ry,rz)),
 t:(c,x,y,z,rX,rY=rX,rx=0,ry=0,rz=0,th=1)=>P.add(tor,c,mtx(x,y,z,rX,rY,Math.min(rX,rY)*th,rx,ry,rz)),
 hoop:(c,x,y,z,rX,rZ,thick=1)=>P.add(ring,c,mtx(x,y,z,rX,rZ,Math.min(rX,rZ)*thick,Math.PI/2)),
 sk:(c,x,y,z,top,bot,h,rx,ry,rz,sz=1)=>P.add(skirt(top,bot),c,mtx(x,y,z,1,h,sz,rx,ry,rz)).add(skirt(bot*.97,top*.97),c,mtx(x,y,z,-1,h,sz,rx,ry,rz)),
 // брусок между двумя точками: ремни, трубки, ручки
 line(c,x1,y1,z1,x2,y2,z2,w,d=w){_a.set(x1,y1,z1);_b.set(x2,y2,z2);const len=_a.distanceTo(_b);_p.copy(_a).add(_b).multiplyScalar(.5);_b.sub(_a).normalize();_qq.setFromUnitVectors(UP,_b);return P.add(cube,c,new THREE.Matrix4().compose(_p,_qq,_s.set(w,len,d)))},
 path(c,pts,w,d=w){for(let i=1;i<pts.length;i++)P.line(c,...pts[i-1],...pts[i],w,d);return P},
 chain(c,x1,y1,z1,x2,y2,z2,n,r=.022){for(let i=0;i<n;i++){const k=(i+.5)/n;P.t(c,lerp(x1,x2,k),lerp(y1,y2,k),lerp(z1,z2,k),r,r*1.4,0,i%2?1.4:0,Math.atan2(-(x2-x1),y2-y1))}return P},
 // лоскуты по кольцу, свисают вниз
 rags(c,R,n,y,rx,rz,len,w=.05,a0=0,a1=6.283){for(let i=0;i<n;i++){const a=a0+(a1-a0)*(i+R()*.8)/n,l=len*(.45+R()*.9);P.add(cn5,c,new THREE.Matrix4().compose(_p.set(Math.sin(a)*rx,y-l/2,Math.cos(a)*rz),_qq.setFromEuler(_eu.set((R()-.5)*.25,a,Math.PI+(R()-.5)*.3,'YXZ')),_s.set(w*(.6+R()*.8),l,.012)))}return P},
 // рана: тёмная мякоть, рваные края, кость
 wound(x,y,z,s,R,ry=0){const q=Math.sin(ry),w=Math.cos(ry);P.g(C.gore,x,y,z,s,s*1.25,s*.45,0,ry,R()*3);P.g(C.flesh,x+w*s*.5,y-s*.6,z-q*s*.5,s*.6,s*.7,s*.35,0,ry,R()*3);P.b(C.gore2,x+(R()-.5)*s,y-s*1.6,z,s*.22,s*1.5,s*.2,0,ry,(R()-.5)*.4);if(R()<.6)P.b(C.bone,x+q*s*.4,y,z+w*s*.4,s*1.3,s*.22,s*.2,0,ry,(R()-.5)*.8);return P},
 stitch(x1,y1,z1,x2,y2,z2,n,c=C.dbone){P.line(C.gore,x1,y1,z1,x2,y2,z2,.014,.008);for(let i=0;i<n;i++){const k=(i+.5)/n,x=lerp(x1,x2,k),y=lerp(y1,y2,k),z=lerp(z1,z2,k),dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy)||1;P.line(c,x-dy/l*.025,y+dx/l*.025,z+.006,x+dy/l*.025,y-dx/l*.025,z+.006,.007)}return P}};
 return P}

const cache={};
// rig: rg(кость) — обычные детали, rg(кость,true) — светящиеся
function rig(){const map=new Map(),f=(bone,lit)=>{let r=map.get(bone);if(!r)map.set(bone,r={s:[],l:[]});return painter(lit?r.l:r.s)};
 f.done=(key,noflash)=>{if(key)key+=":"+map.size;let i=0;const got=key&&cache[key],made=[];
  for(const[bone,r]of map){const g=got?got[i]:[r.s.length?paint(r.s):null,r.l.length?paint(r.l):null];made.push(g);i++;
   g.forEach((q,k)=>{if(!q)return;const m=new THREE.Mesh(q,k?GL:SM);m.userData.det=1;if(noflash)m.userData.noflash=true;bone.add(m)})}
  if(key&&!got)cache[key]=made};
 f.map=map;return f}

window.RIG=rig;
// ореолы вокруг глаз
const plane=new THREE.PlaneGeometry(1,1),haloMs={};
function haloM(color){const k=color??'eye';if(haloMs[k])return haloMs[k];const m=new THREE.MeshBasicMaterial({map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,opacity:.85});if(color===undefined)m.color=eyeMat.color;else m.color.setHex(color);return haloMs[k]=m}
const haloG={};
function halo(par,color,x,y,z,s){const key=[x,y,z,s].join();let g=haloG[key];if(!g){const list=(x?[-x,x]:[0]).map(v=>{const q=plane.clone();q.scale(s,s*.72,1);q.translate(v,y,z);return q}).map(q=>q.index?q.toNonIndexed():q);
  let n=0;for(const q of list)n+=q.attributes.position.count;const P=new Float32Array(n*3),U=new Float32Array(n*2);let o=0;for(const q of list){P.set(q.attributes.position.array,o*3);U.set(q.attributes.uv.array,o*2);o+=q.attributes.position.count}
  g=haloG[key]=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2))}
 const m=new THREE.Mesh(g,haloM(color));m.userData.noflash=true;m.userData.det=1;par.add(m);return m}

const zr=s=>()=>(s=s*48271%2147483647)/2147483647;

// =====================================================================
// ЗАРАЖЁННЫЕ
// =====================================================================
function zdress(type,o,seed,root,rg){
 const R=zr(seed*3571+101),n=(seed-1-type.length*7)&3,th=o.thin?.75:1,f=o.fat||1,al=o.armL||1,get=q=>root.getObjectByName(q);
 const J={};for(const q of BONES)J[q]=get(q);
 const hips=rg(J.hips),chest=rg(J.chest),neck=rg(J.neck),head=rg(J.head),jaw=rg(J.jaw),chestL=rg(J.chest,true),headL=rg(J.head,true);
 const arm=i=>J['h'+i].children.length?{s:rg(J['s'+i]),e:rg(J['e'+i]),h:rg(J['h'+i])}:null;
 const stump=i=>J['h'+i].children.length?null:rg(J['e'+i]);
 const leg=i=>({l:rg(J['l'+i]),k:J['f'+i].children.length?rg(J['k'+i]):null,f:J['f'+i].children.length?rg(J['f'+i]):null});
 const w=.27*th*f,d=.19*f,sd=i=>i?1:-1,skin=C.sick;

 // ---- общее: ремень, рваный подол, позвоночник, ключицы, раны, следы на ногах ----
 const tone=[C.cloth,C.navy,C.brown,C.dk2,0x200a12][seed%5];
 if(type!=='screamer'&&type!=='bloater'){hips.hoop(C.leather,0,.045,0,.19*th*f,.14*f,1.5).b(C.brass,0,.045,.145*f,.05,.035,.012);hips.rags(tone,R,9,.03,.19*th*f,.145*f,.17,.055)}
 chest.rags(tone,R,7,.1,.15*th*f,.125*f,.16,.045);
 for(let i=0;i<5;i++)chest.g(C.dbone,0,.08+i*.085,-.16*f-(i>2?.06*f:0),.022,.018,.028);
 for(const s of[-1,1]){chest.line(skin,0,.5,.1*f,s*w*.85,.47,.06*f,.024);neck.line(skin,s*.03,.12,.02,s*.05,-.01,.05*f,.016)}
 neck.hoop(C.gore,0,.035,.002,.062*th,.062*th,2);
 for(let i=0;i<2;i++){const s=R()<.5?-1:1;chest.wound(s*(.06+R()*.1)*f,.12+R()*.26,.155*f+.012,.028+R()*.022,R)}
 // лицо: брови, скулы, нос, уши, кровь изо рта
 for(const s of[-1,1]){head.b(C.blk,s*.064,.097,.145,.085,.026,.05,0,0,s*.28);head.g(skin,s*.1,.005,.11,.038,.03,.04);head.g(skin,s*.152,.035,0,.02,.042,.028);head.g(C.blk,s*.085,-.04,.112,.03,.045,.02)}
 head.k(C.blk,0,.018,.163,.018,.055,.35,0,0).b(C.gore2,.035,-.085,.145,.012,.06,.008,0,0,.15).b(C.gore,-.02,-.07,.15,.02,.035,.008);
 jaw.b(C.gore2,.012,-.075,.11,.014,.07,.008);for(let i=-2;i<3;i++)if(i)jaw.k(C.dbone,i*.02,-.008,.12+(2-Math.abs(i))*.006,.007,.025,0,0,0);
 halo(J.head,undefined,.062,.056,.168,type==='walker'||type==='runner'?.13:.16);
 for(const i of[0,1]){const q=leg(i),A=arm(i),S_=stump(i),s=sd(i);
  q.l.b(C.blk,0,-.1-R()*.1,.092*th*f,.09,.012,.012,0,0,(R()-.5)*.5);if(R()<.5)q.l.wound(s*.03,-.2-R()*.12,.09*th*f,.024,R);
  if(q.k){q.k.g(tone,0,-.02,.06*th,.06,.07,.035);q.k.rags(C.blk,R,6,-.27,.08*th,.08*th,.14,.035);if(R()<.3)q.k.line(C.coat,-.08*th,-.2,.03,.08*th,-.27,.05,.035,.1*th)}
  if(q.f){q.f.b(C.dk2,0,-.075,.07,.16,.03,.3);q.f.b(C.blk,0,.035,.02,.13,.03,.13);q.f.b(C.dbone,0,.012,.17,.05,.008,.07,-.5)}
  if(A){A.s.rags(tone,R,5,-.17*al,.068*th,.068*th,.12,.03);A.s.hoop(C.blk,0,-.21*al,0,.069*th,.069*th,2);
   A.e.g(C.gore,0,0,-.035,.035,.04,.03);if(R()<.5)A.e.hoop(R()<.5?C.coat:C.gore2,0,-.19*al,0,.056*th,.056*th,3);if(R()<.4)A.e.line(C.gore2,.02,-.04,.05*th,-.01,-.24*al,.048*th,.012,.006);
   A.h.g(C.gore,.01,-.07,.022,.03,.035,.012)}
  if(S_){S_.g(C.gore2,0,-.04,.01,.05,.04,.05).rags(C.gore,R,6,0,.045,.045,.13,.025).line(C.gore2,.02,-.02,0,.05,-.2,.02,.009)}}

 const spikes=(P,k,y0,dy,z,h,r=.025,tilt=-1.1)=>{for(let i=0;i<k;i++){const big=1-Math.abs(i-k/2)/k;P.k(C.dbone,0,y0+i*dy,z-h*.3*big,r*big*1.4,h*(.6+big),tilt-.3,0,0)}};
 const claws=(len,c=C.bone)=>{for(const i of[0,1]){const A=arm(i);if(!A)continue;for(let k=-1;k<2;k++){A.h.k(c,k*.034,-.17-len/2,.042,.011,len,-2.85,0,k*.14)}A.h.k(c,-sd(i)*.06,-.07,.04,.01,len*.7,-2.6,0,-sd(i)*.5)}};
 const vest=(c,y=.24,h=.3,wide=.36)=>{chest.b(c,0,y,d*.93,wide*f,h,.05).b(c,0,y,-d*.9,wide*f,h,.05);for(const s of[-1,1]){chest.line(c,s*.11,y+h/2,d*.9,s*.13,.53,.02,.07,.03);chest.line(c,s*.13,.53,.02,s*.11,y+h/2,-d*.85,.07,.03);chest.b(c,s*wide*f*.52,y-.05,0,.03,.12,d*1.7)}};
 const pouches=(c,y,k,z)=>{for(let i=0;i<k;i++){const x=(i-(k-1)/2)*.1;chest.b(c,x,y,z,.078,.095,.045).b(C.dk2,x,y+.045,z+.005,.084,.022,.052).g(C.brass,x,y+.025,z+.032,.01)}};
 const bandage=(P,y,r,k=3)=>{for(let i=0;i<k;i++)P.hoop(i===1?C.gore2:C.coat,0,y-i*.028,0,r,r,2.6)};

 if(type==='walker'){
  if(n===0){ // офисный клерк: галстук, воротник, подтяжки
   chest.line(C.red,0,.46,d*.98,.015,.14,d*.92,.05,.014).k(C.red,.018,.115,d*.92,.034,.075,Math.PI,0,0,.008).g(C.gore2,0,.47,d*.98,.028,.028,.018);
   for(const s of[-1,1]){chest.b(C.coat,s*.055,.49,d*.85,.085,.03,.04,.25,0,-s*.55);chest.line(C.leather,s*.12,.06,d*.82,s*.1,.5,d*.7,.028,.012)}
   for(const i of[0,1]){const A=arm(i);A&&A.e.hoop(C.coat,0,-.25,0,.056,.056,2.5)}head.b(C.steel,.062,.06,.172,.07,.006,.006).t(C.steel,-.062,.055,.168,.035,.03)}
  if(n===1){ // турист: рюкзак, скатка, лямки, фонарь на груди
   chest.b(C.olive,0,.24,-d-.09,.34,.36,.17).b(C.dk2,0,.14,-d-.19,.24,.14,.05).c(C.brown,0,.46,-d-.09,.075,.42,0,0,Math.PI/2).hoop(C.blk,0,.3,-d-.09,.18,.1,1);
   for(const s of[-1,1]){chest.line(C.leather,s*.14,.5,-d*.9,s*.15,.47,d*.75,.045,.02).line(C.leather,s*.15,.47,d*.75,s*.13,.12,d*.9,.045,.02);chest.t(C.steel,s*.17,.5,-d-.09,.03)}
   chest.line(C.leather,-.14,.3,d*.96,.14,.3,d*.96,.03,.012).wound(.1*f,.2,d*.9,.04,R)}
  if(n===2){ // пациент: больничная рубаха, трубка капельницы, браслет
   hips.sk(C.sheet,0,-.17,0,.19,.26,.42,0,0,0,.72);hips.rags(C.sheet,R,10,-.36,.24,.17,.13,.05);hips.b(C.gore,.05,-.2,.175,.09,.14,.012,-.12);
   chest.b(C.sheet,0,.2,d*.92,.3,.34,.02).g(C.gore,-.05,.16,d*.95,.07,.09,.012).g(C.gore2,-.03,.08,d*.96,.03,.05,.01);
   const A=arm(0);if(A){A.e.line(C.steel,0,-.12,.06,-.06,-.34,.1,.012).b(C.coat,-.06,-.37,.1,.04,.07,.02).hoop(C.sheet,0,-.24,0,.055,.055,4)}
   neck.line(C.steel,.05,.02,.05,.11,-.14,.16,.01);bandage(head,.14,.158,2)}
  if(n===3){ // рабочий: жилет со светоотражателями, каска, арматура в боку
   vest(0x4a2a06,.24,.32);for(const y of[.15,.3])chestL.b(0x6a6450,0,y,d*.93+.028,.34*f,.02,.006);
   head.sk(0x6a4a08,0,.2,0,.09,.17,.09).g(0x6a4a08,0,.225,0,.11,.06,.11).b(0x6a4a08,0,.16,.14,.18,.018,.07);
   chest.line(C.rust,.34,.02,.02,-.3,.3,-.12,.026).b(C.gore2,.13,.11,.02,.05,.07,.06).b(C.gore,-.14,.22,-.07,.05,.06,.05);hips.b(C.leather,.17,-.01,.06,.08,.12,.07).b(C.steel,.17,.08,.07,.02,.09,.02)}}
 if(type==='runner'){ // бегун: спортивная куртка с лампасами, капюшон по ветру, длинные когти
  chest.b(0x300a10,0,.25,d*.9,.2,.3,.035).line(C.steel,0,.45,d*1.02,0,.1,d*.98,.012);
  for(const s of[-1,1]){chest.line(C.red,s*w*.82,.44,d*.45,s*.13*th,.04,.09,.022,.012);const q=leg(s<0?0:1);q.l.line(C.red,s*.096*th,0,0,s*.096*th,-.4,0,.01,.03);q.k&&q.k.line(C.red,s*.072*th,0,0,s*.072*th,-.36,0,.01,.025);q.f&&q.f.b(C.red,0,-.04,.11,.19*th,.022,.09)}
  chest.g(0x300a10,0,.5,-d*.9,.13,.09,.11).rags(0x300a10,R,7,.5,.12,d+.08,.34,.06,2.1,4.2);head.hoop(C.red,0,.1,-.005,.155,.162,1);
  head.line(C.red,-.06,.1,-.16,-.13,-.04,-.34,.028,.008).line(C.red,-.04,.1,-.16,-.06,-.1,-.3,.024,.008);claws(.1)}
 if(type==='brute'){ // громила: горы мышц, комбинезон, цепи, железный ошейник
  for(const s of[-1,1]){chest.o(skin,s*w*.72,.47,-.06,.14,.12,.13).o(skin,s*w*.5,.56,-.12,.09,.08,.09).line(C.navy,s*.14,.1,d,s*.16,.52,d*.45,.07,.028).g(C.brass,s*.14,.2,d+.02,.022);
   const i=s<0?0:1,A=arm(i);if(A){A.s.o(skin,0,-.02,0,.135,.12,.135).o(skin,0,-.17*al,.02,.095,.12,.095).k(C.dbone,s*.07,.08,-.02,.035,.14,0,0,-s*.6);A.e.o(skin,0,-.11*al,0,.085,.13,.085).hoop(C.metal,0,-.23*al,0,.08,.08,3.4);A.h.o(skin,0,-.07,0,.085,.085,.07);for(let k=-1;k<2;k++)A.h.g(C.dbone,k*.045,-.11,.06,.022)}}
  chest.b(C.navy,0,.09,d*.9,.34*f,.22,.05).b(C.blk,0,.12,d*.9+.03,.14,.08,.012);
  chest.chain(C.steel,-w,.46,d*.7,w*.6,.04,d+.01,11,.028).chain(C.steel,-w,.46,-d*.7,w*.6,.06,-d,8,.028);
  neck.hoop(C.metal,0,.05,0,.11,.11,2.8);neck.chain(C.steel,0,.04,.11,.05,-.14,.2*f,4);
  chest.o(C.flesh,.19,.55,-.14,.11,.1,.1).g(C.gore2,.22,.6,-.16,.05).g(C.gore,.12,.59,-.18,.04);spikes(chest,5,.12,.1,-d-.05,.12,.035);
  head.stitch(-.12,.14,.11,.02,.19,.1,4).b(C.metal,0,-.09,.125,.19,.05,.05)}
 if(type==='crawler'){ // ползун: гребень позвонков, голые рёбра, кишки из пояса
  spikes(chest,8,-.02,.07,-d-.01,.13,.028);for(const s of[-1,1])for(let i=0;i<4;i++)chest.line(C.bone,s*.03,.1+i*.08,-d*.95,s*(w*.9),.06+i*.08,-d*.2,.014);
  for(let k=0;k<3;k++){const x=(k-1)*.07;hips.path(k===1?C.gore2:C.gore,[[x,0,.02],[x*1.9,-.13,-.05+k*.03],[x*.8,-.26,-.14],[x*2.4,-.34,-.24-k*.05]],.035-k*.004)}
  hips.g(C.flesh,0,-.06,0,.15,.09,.11);head.wound(-.09,.14,.08,.045,R,-.6);claws(.09)}
 if(type==='bloater'){ // толстяк: гнойники, лопнувшие подтяжки, швы
  for(let i=0;i<16;i++){const a=R()*6.283,y=.03+R()*.4,r=.022+R()*.04,x=Math.sin(a)*(.34+R()*.03),z=Math.cos(a)*(y<.3&&Math.cos(a)>0?.39:.33);chest.g(C.flesh,x,y,z*.97,r*1.5,r*1.5,r);chestL.g(i%3?0x4a8a10:0x78c020,x*1.03,y,z*1.04,r*.75)}
  chest.stitch(-.16,.26,.395,.14,.04,.385,7);chestL.b(0x6ab018,-.01,.15,.402,.018,.14,.008,0,0,.9);
  for(const s of[-1,1]){chest.line(C.leather,s*.2,.55,.05,s*.27,.3,.27,.055,.02);chest.line(C.leather,s*.27,.3,.27,s*.25,.2,.33,.05,.016)}
  hips.hoop(C.leather,0,.03,.02,.31,.27,1.4).b(C.brass,.1,0,.29,.09,.07,.02,.3,0,.5);hips.rags(C.dk2,R,14,.02,.29,.25,.2,.08);
  neck.o(skin,0,.01,.04,.13,.07,.12);head.g(C.flesh,.1,-.04,.07,.06,.065,.06);headL.g(0x6ab018,.13,-.03,.1,.022)}
 if(type==='spitter'){ // плевун: раздутый кислотный зоб, трубки, потёки
  neckGlow(rg(J.neck,true));for(const s of[-1,1]){chest.o(C.olive,s*.09,.36,-d-.07,.085,.14,.08);chestL.g(0x5aa018,s*.09,.34,-d-.135,.04,.07,.03);chest.path(C.olive,[[s*.09,.46,-d-.08],[s*.13,.62,-.08],[s*.05,.6,.08]],.022)}
  for(let i=0;i<5;i++){const x=(R()-.5)*.2;chestL.b(0x58981a,x,.3-R()*.18,d*.95+.012,.012,.05+R()*.09,.006)}
  jaw.o(C.flesh,0,-.085,.06,.085,.06,.07);for(const s of[-1,1])jaw.path(C.acidD||0x3a5a10,[[s*.05,-.02,.12],[s*.07,-.12,.14],[s*.06,-.2,.12]],.012);
  headL.g(0x8aff30,0,-.06,.14,.03,.018,.012);claws(.06,0x4a6a20)}
 function neckGlow(P){P.g(0x9ae030,0,.01,.232,.028,.04,.016);neck.hoop(C.blk,0,.035,.085,.1,.085,1.6).line(C.blk,-.02,.13,.13,.03,-.07,.17,.012)}
 if(type==='screamer'){ // крикунья: рваное платье, длинные пряди, разорванный рот
  hips.rags(0x1a0812,R,16,-.42,.3,.3,.34,.085);hips.hoop(C.blk,0,.02,0,.14,.11,1.5);
  for(let i=0;i<14;i++){const a=1.5+i/13*3.3,x=Math.sin(a)*.15,z=Math.cos(a)*.15;head.path(C.hair,[[x*.7,.17,z*.7],[x,.02,z],[x*1.35+(R()-.5)*.08,-.28-R()*.22,z*1.3-.03]],.017,.008)}
  for(const s of[-1,1]){head.path(C.hair,[[s*.05,.18,.12],[s*.13,.08,.14],[s*.155,-.2-R()*.1,.11]],.014,.008);head.line(C.gore2,s*.05,-.05,.14,s*.12,-.015,.095,.016,.008);head.line(C.blk,s*.062,.035,.158,s*.07,-.06,.14,.012,.004)}
  jaw.b(C.blk,0,-.022,.1,.09,.05,.06);headL.g(0x8a1020,0,-.066,.118,.04,.024,.02);
  chest.stitch(-.08,.45,d,.07,.3,d*1.03,5).line(C.sheet,-w*.8,.43,d*.6,-.02,.34,d*1.02,.022,.01);
  for(const i of[0,1]){const A=arm(i);if(A){A.s.rags(0x1a0812,R,6,-.14,.075,.075,.3,.04);A.e.hoop(C.gore2,0,-.24,0,.042,.042,3);A.e.chain(C.steel,0,-.25,0,sd(i)*.04,-.43,0,3,.018)}}claws(.11)}
 if(type==='riot'){ // боец оцепления: наплечники, наколенники, трещины на забрале, щит в царапинах
  vest(C.navy,.24,.34,.4);pouches(C.dk2,.13,3,d+.05);chest.b(C.coat,0,.37,d+.032,.17,.045,.01);
  for(const s of[-1,1]){const i=s<0?0:1,A=arm(i),q=leg(i);if(A){A.s.o(C.metal,s*.02,.02,0,.11,.085,.11).o(C.navy,s*.03,-.07,0,.092,.05,.095).b(C.coat,s*.115,-.02,0,.012,.05,.07);A.e.b(C.metal,0,-.13,.055,.08,.17,.04);A.h.b(C.blk,0,-.04,0,.12,.13,.07)}
   q.k&&q.k.o(C.metal,0,0,.08,.085,.1,.05).b(C.navy,0,-.19,.072,.12,.22,.035)}
  hips.b(C.blk,-.19,-.1,0,.03,.32,.04,0,0,-.1).b(C.dk2,.18,-.04,.03,.07,.13,.09);
  head.hoop(C.navy,0,.09,0,.205,.215,1.4).b(C.blk,0,-.06,.14,.2,.1,.05).line(C.edge,.02,.09,.183,.08,-.01,.183,.005).line(C.edge,.055,.045,.184,.11,.055,.175,.004);
  // щит (на локте riot повёрнут плашмя: высота идёт вдоль z, лицо смотрит в -y)
  const e=rg(J.e1),X=(x,h,t=0)=>[-.04+x,-.291-t,.12+h];
  e.b(C.coat,...X(0,.2),.34,.006,.075).b(C.blk,...X(0,.2,.004),.26,.006,.03).b(C.steel,...X(0,.36),.3,.008,.07).line(C.gore2,...X(-.2,-.05),...X(-.05,-.32),.035,.006).line(C.gore2,...X(-.14,.02),...X(.02,-.22),.02,.006).line(C.edge,...X(.08,-.3),...X(.22,-.1),.008,.006);
  for(const x of[-.3,.3])e.b(C.metal,...X(x,0),.03,.012,1.04);for(const x of[-.26,.26])for(const h of[-.47,.47])e.g(C.steel,...X(x,h,.004),.022)}
 if(type==='leaper'){ // прыгун: костяные лезвия на локтях и коленях, жилы, клыки
  spikes(chest,7,.04,.075,-d-.02,.17,.032);
  for(const s of[-1,1]){const i=s<0?0:1,A=arm(i),q=leg(i);chest.o(skin,s*.12,.44,-.1,.09,.08,.09).k(C.dbone,s*.17,.52,-.11,.03,.16,-.5,0,-s*.5);
   if(A){A.s.o(skin,0,-.13*al,0,.075,.13,.075);A.e.k(C.bone,0,.05,-.09,.03,.24,-.8,0,0,.012).line(C.gore2,0,-.02,.05,s*.02,-.28*al,.045,.014,.006)}
   q.k&&q.k.k(C.bone,0,.06,.09,.028,.16,.7,0,0).o(skin,0,-.13,-.02,.07,.11,.075);head.k(C.bone,s*.045,-.075,.145,.012,.075,Math.PI,0,-s*.15)}
  claws(.18)}
 if(type==='doctor'){ // врач: халат, стетоскоп, бейдж, маска на подбородке
  for(const s of[-1,1]){chest.b(C.coat,s*.115*f,.23,d*.9,.11,.46,.045,0,s*.2,s*.05).line(C.coat,s*.03,.3,d+.02,s*.09,.53,d*.55,.06,.018);hips.b(C.coat,s*.13,-.2,.07,.15,.4,.03,-.14,s*.45,s*.1);hips.b(C.coat,s*.19,-.2,-.01,.03,.42,.17,0,0,s*.12)}
  hips.b(C.coat,0,-.21,-.15,.33,.45,.03,.16);hips.rags(C.coat,R,10,-.39,.2,.16,.1,.05);hips.g(C.gore,-.11,-.2,.135,.055,.09,.012);
  chest.g(C.gore2,.11,.14,d+.01,.05,.07,.014).b(C.sheet,-.12,.33,d+.035,.075,.05,.008).b(C.red,-.12,.33,d+.04,.045,.012,.008).b(C.red,-.12,.33,d+.04,.012,.038,.008).line(C.steel,.11,.27,d+.04,.11,.37,d+.04,.012);
  chest.path(C.metal,[[-.07,.5,d*.7],[-.08,.36,d+.05],[-.02,.2,d+.055],[.06,.34,d+.05],[.07,.5,d*.7]],.016);chest.c(C.steel,-.02,.19,d+.06,.033,.018,Math.PI/2,0,0);
  jaw.b(0x5a7478,0,-.075,.12,.13,.07,.03);for(const s of[-1,1])jaw.line(C.sheet,s*.065,-.06,.12,s*.14,.06,.02,.007);
  for(const i of[0,1]){const A=arm(i);A&&A.e.hoop(C.coat,0,-.06,0,.062,.062,4)}}
 if(type==='police'){ // патрульный: погоны, портупея, кобура, рация, значок
  chest.b(C.navy,0,.25,d*.91,.32,.3,.035);for(const s of[-1,1]){chest.b(C.navy,s*w*.8,.54,0,.13,.028,.09,0,0,-s*.28).g(C.brass,s*w*.82,.565,0,.018).b(C.dk2,s*.1,.29,d+.025,.09,.075,.012)}
  chest.line(C.blk,w*.6,.49,d*.75,-.14,.05,d+.02,.04,.014).b(C.blk,-.13,.43,d+.015,.07,.09,.05).line(C.blk,-.13,.47,d,-.13,.56,d*.8,.012).c(C.brass,-.11,.36,d+.045,.028,.008,Math.PI/2,0,0);
  hips.hoop(C.blk,0,.045,0,.2,.15,2).b(C.blk,.19,-.08,.02,.06,.17,.1).b(C.metal,.195,.02,.02,.035,.05,.06).b(C.blk,-.18,-.02,.08,.07,.1,.05).t(C.steel,-.19,-.03,-.07,.035);
  for(let i=0;i<3;i++)chest.g(C.brass,0,.17+i*.085,d+.03,.011);head.hoop(C.blk,0,.165,.005,.172,.175,1.5).c(C.brass,0,.2,.172,.026,.01,Math.PI/2,0,0)}
 if(type==='soldier'){ // военный: бронежилет, подсумки, очки на каске, ранец с антенной, винтовка
  vest(C.olive,.24,.32,.38);pouches(C.dk2,.14,3,d+.055);
  chest.b(C.olive,0,.27,-d-.08,.3,.34,.13).b(C.dk2,0,.2,-d-.155,.2,.13,.04).line(C.blk,.11,.4,-d-.12,.16,.95,-d-.2,.011).g(C.coat,-.15,.45,d+.03,.035,.048,.035).line(C.brass,.1,.44,d+.03,.13,.36,d+.03,.026,.008);
  head.hoop(C.olive,0,.085,0,.2,.208,1.5).b(C.blk,0,.175,.14,.24,.05,.05);for(const s of[-1,1]){headL.g(0x2a7048,s*.06,.175,.168,.028,.022,.01);head.line(C.blk,s*.15,.09,.06,s*.05,-.12,.1,.012)}
  for(const s of[-1,1]){const i=s<0?0:1,q=leg(i),A=arm(i);q.k&&q.k.o(C.olive,0,0,.075,.075,.085,.045);q.l.b(C.olive,s*.1,-.2,0,.04,.14,.12);A&&A.s.b(C.olive,s*.08,-.05,0,.02,.09,.09)}
  const g=rg(J.h0);g.b(C.metal,0,.14,.04,.055,.14,.08).b(C.wood,0,.23,.03,.06,.08,.12).c(C.blk,0,-.5,.045,.016,.22,0,0,0).c(C.metal,0,-.6,.045,.026,.05,0,0,0).b(C.blk,0,-.2,-.035,.03,.18,.04).b(C.metal,0,-.33,.11,.03,.03,.06).k(C.edge,0,-.66,.015,.016,.18,Math.PI,0,0,.005);g.g(C.red,0,-.22,.1,.014)}

 // ================= БОССЫ-ЗАРАЖЁННЫЕ =================
 if(type==='chief'){ // Главврач: лобное зеркало, стетоскоп, костяная пила, шприцы в спине, рваный халат
  head.hoop(C.metal,0,.135,0,.162,.168,1.2).c(C.steel,0,.175,.165,.055,.018,Math.PI/2,0,0).c(C.blk,0,.175,.176,.014,.006,Math.PI/2,0,0);headL.t(0xffd0b0,0,.175,.178,.048,.048);
  head.line(C.gore2,-.1,.17,.1,.02,.07,.15,.012,.006);for(let i=-3;i<4;i++)head.b(C.dbone,i*.026,-.035,.168,.003,.06,.003);
  chest.path(C.metal,[[-.08,.5,d*.7],[-.1,.33,d+.07],[-.02,.12,d+.08],[.08,.3,d+.07],[.08,.5,d*.7]],.022).c(C.steel,-.02,.11,d+.09,.045,.022,Math.PI/2,0,0);
  chest.line(0x3a0810,0,.47,d+.04,.02,.1,d+.045,.055,.012);
  for(let i=0;i<5;i++){const x=(i-2)*.1,y=.4+(i%2)*.09,tx=x*1.7;chest.line(C.sheet,x,y,-d,tx,y+.2,-d-.2,.04).line(C.steel,tx,y+.2,-d-.2,tx*1.16,y+.27,-d-.27,.012);chestL.line(i%2?0x60c030:0xc02030,x*1.15,y+.04,-d-.042,tx*.92,y+.17,-d-.172,.052)}
  hips.rags(0x3a3e44,R,14,-.26,.28,.19,.3,.085);for(const s of[-1,1]){const i=s<0?0:1,A=arm(i);if(A){A.s.o(C.coat,0,-.03,0,.105,.09,.105).rags(C.coat,R,7,-.14,.085,.085,.2,.04);A.e.stitch(0,-.03,.065,0,-.26,.06,5);A.e.hoop(C.gore2,0,-.24,0,.058,.058,3)}}
  if(arm(1)){const g=rg(J.h1);g.b(C.wood,0,-.1,.04,.05,.13,.06).line(C.steel,0,-.14,.05,0,-.55,.14,.014,.13);for(let i=0;i<10;i++)g.k(C.edge,0,-.18-i*.037,.129+i*.0083,.014,.04,1.57,0,0,.006);g.g(C.gore2,0,-.45,.13,.012,.07,.05)}
  claws(.13)}
 if(type==='alpha'){ // Вожак стаи: грива, волчьи шкуры, черепа на ремнях, хвост, огромные когти
  for(let i=0;i<34;i++){const a=(R()-.5)*3.8+3.14,y=.3+R()*.3,x=Math.sin(a)*(w*(.6+R()*.5)),z=Math.cos(a)*d*1.1;chest.k(i%5?C.hair:0x1a120c,x,y+.04,z-.02,.035,.16+R()*.14,-.9-R()*.5,0,-x*1.6,.02)}
  for(let i=0;i<10;i++){const a=i/10*6.283;neck.k(C.hair,Math.sin(a)*.11,.02,Math.cos(a)*.1-.03,.03,.16,Math.cos(a)*1.9-.4,0,-Math.sin(a)*1.9,.02)}
  chest.line(C.leather,-w,.5,d*.5,w*.7,.02,d,.06,.02);for(let i=0;i<3;i++){const k=.2+i*.28,x=lerp(-w,w*.7,k),y=lerp(.5,.02,k);chest.g(C.bone,x,y,d+.06,.045,.038,.038).b(C.dbone,x,y-.038,d+.07,.034,.026,.03);for(const s of[-1,1])chestL.g(0x8a1018,x+s*.016,y+.005,d+.096,.008)}
  hips.path(C.hair,[[0,0,-.13],[0,-.12,-.34],[0,-.32,-.45],[.04,-.5,-.58]],.075);hips.k(C.hair,.06,-.58,-.65,.05,.2,-2.4,0,0);hips.rags(0x1a120c,R,12,.02,.23,.18,.34,.09);
  for(const s of[-1,1]){const i=s<0?0:1,A=arm(i),q=leg(i);if(A){A.s.o(0x1a120c,0,.01,0,.13,.1,.13).k(C.bone,s*.08,.09,0,.028,.16,0,0,-s*.9);A.e.rags(C.hair,R,8,-.06,.07,.07,.2,.04)}q.k&&q.k.rags(C.hair,R,7,-.15,.085,.085,.16,.04);head.k(C.bone,s*.05,-.08,.15,.016,.09,Math.PI,0,-s*.25)}
  head.g(C.dk,0,-.02,.15,.07,.05,.08);claws(.2)}
 if(type==='butcher'){ // Мясник: кожаный фартук, крюки на цепи, маска из мешковины, тесак с зазубринами
  chest.b(C.leather,0,.16,d+.022,.36,.5,.02);hips.b(C.leather,0,-.22,.19,.4,.46,.022,-.1);hips.rags(C.leather,R,8,-.42,.19,.21,.1,.07,-1,1);
  for(let i=0;i<9;i++)chest.g(i%2?C.gore:C.gore2,(R()-.5)*.3,.0+R()*.36,d+.038,.02+R()*.045,.02+R()*.06,.008);for(let i=0;i<4;i++)hips.b(C.gore2,(R()-.5)*.3,-.22-R()*.15,.205,.018,.08+R()*.14,.008,-.1);
  for(const s of[-1,1])chest.line(C.leather,s*.15,.4,d+.03,s*.09,.56,.02,.035,.015);
  chest.chain(C.steel,-w,.48,d*.6,-.05,.02,d+.05,10,.027);for(const[x,y]of[[-.2,.22],[-.11,.08]])chest.line(C.steel,x,y,d+.07,x,y-.12,d+.075,.014).t(C.steel,x+.028,y-.12,d+.075,.03,.03);
  hips.chain(C.steel,.24,.04,.04,.27,-.2,.06,5).line(C.wood,.28,-.2,.06,.28,-.3,.06,.035).b(C.steel,.28,-.4,.06,.02,.18,.09).g(C.gore,.28,-.47,.08,.014,.04,.05);
  head.g(C.brown,0,.06,.0,.17,.19,.176).b(C.brown,0,-.03,.12,.2,.14,.09).stitch(-.02,.18,.14,.03,-.08,.172,7);head.hoop(C.leather,0,-.09,0,.13,.13,2);
  for(const s of[-1,1])head.b(C.blk,s*.062,.055,.162,.075,.048,.022);headL.g(0xff5030,-.062,.055,.176,.017).g(0xff5030,.062,.055,.176,.017);
  for(const s of[-1,1]){const i=s<0?0:1,A=arm(i);if(A){A.s.o(skin,0,-.1,0,.1,.14,.1).hoop(C.sheet,0,-.25,0,.08,.08,3);A.e.o(skin,0,-.1,0,.075,.12,.075).hoop(C.leather,0,-.23,0,.064,.064,3.4)}}
  const g=rg(J.h0);for(let i=0;i<5;i++)g.g(C.gore2,.026,-.3-i*.06,.14+(i%2)*.07,.008,.035,.03);g.c(C.blk,0,-.27,.04,.035,.04,0,0,0);for(let i=0;i<4;i++)g.k(C.edge,0,-.25-i*.11,-.06,.028,.06,-1.57,0,0,.008)}
 if(type==='driver'){ // Машинист: путейский жилет, противогаз, фонарь на поясе, шланги, гаечный ключ
  vest(0x3a1c04,.25,.34,.4);for(const y of[.14,.34])chestL.b(0xb8882a,0,y,d*.93+.029,.39,.018,.006);
  head.o(C.dk2,0,-.035,.13,.105,.095,.07).c(C.metal,0,-.085,.195,.052,.07,Math.PI/2+.3,0,0).c(C.blk,0,-.095,.232,.042,.014,Math.PI/2+.3,0,0);for(const s of[-1,1]){head.t(C.brass,s*.062,.055,.172,.042,.042,0,0,0,1.6);head.line(C.blk,s*.1,.05,.11,s*.15,.06,-.05,.02,.01)}
  for(const s of[-1,1])chest.path(C.blk,[[s*.03,.52,.19],[s*.17,.44,d+.05],[s*.19,.24,d*.7],[s*.12,.2,-d-.06]],.035);chest.c(C.rust,0,.25,-d-.11,.11,.38,0,0,0).g(C.rust,0,.44,-d-.11,.11,.06,.11).hoop(C.brass,0,.3,-d-.11,.115,.115,1.4).t(C.steel,0,.52,-d-.11,.05);
  hips.hoop(C.leather,0,.05,0,.23,.18,2).chain(C.steel,-.23,.04,.07,-.27,-.14,.1,4).b(C.metal,-.28,-.17,.11,.12,.02,.12).b(C.metal,-.28,-.33,.11,.12,.02,.12);for(const x of[-.335,-.225])for(const z of[.055,.165])hips.line(C.metal,x,-.17,z,x,-.33,z,.012);rg(J.hips,true).g(0xffb040,-.28,-.25,.11,.045,.065,.045);
  for(const s of[-1,1]){const i=s<0?0:1,A=arm(i),q=leg(i);A&&(A.s.o(C.navy,0,-.02,0,.11,.085,.11),A.h.b(C.leather,0,-.05,0,.13,.13,.08));q.k&&q.k.hoop(C.leather,0,-.2,0,.09,.09,2.5)}
  const g=rg(J.h0);g.t(C.steel,0,-.93,.0,.1,.1,0,Math.PI/2,0,1.8).b(C.blk,0,-.3,0,.09,.2,.09);for(let i=0;i<3;i++)g.g(C.gore2,(i-1)*.07,-.87,.07,.025,.05,.018)}
 if(type==='zarubin'){ // Профессор Зарубин: баллон с вакциной, трубки в венах, алые жилы, светящееся сердце
  chest.b(C.metal,0,.24,-d-.12,.3,.36,.12);for(const s of[-1,1]){chestL.c(0xd01830,s*.08,.26,-d-.21,.045,.3,0,0,0);chest.c(C.steel,s*.08,.42,-d-.21,.055,.045,0,0,0).c(C.steel,s*.08,.1,-d-.21,.055,.045,0,0,0);
   chest.path(C.blk,[[s*.08,.44,-d-.21],[s*.16,.66,-.18],[s*.16,.6,.02],[s*.06,.53,.08]],.028);const i=s<0?0:1,A=arm(i);if(A){chest.path(C.blk,[[s*.08,.1,-d-.2],[s*.28,.14,-.14],[s*w,.34,-.07]],.022);A.s.line(C.gore2,0,0,.08,0,-.29,.075,.016,.008);const L_=rg(J['s'+i],true);L_.path(0xe02030,[[s*.02,-.02,.082],[-s*.02,-.12,.084],[s*.015,-.2,.08],[0,-.28,.074]],.008,.004);rg(J['e'+i],true).path(0xe02030,[[0,-.02,.058],[s*.02,-.1,.06],[-s*.01,-.19,.058],[0,-.27,.054]],.007,.004);A.e.k(C.bone,s*.05,-.02,-.08,.026,.2,-.9,0,-s*.3)}}
  chestL.g(0xff2038,-.06,.33,d+.055,.042,.05,.03);for(const[x,y]of[[-.17,.45],[.04,.47],[-.02,.16],[-.19,.2],[.11,.25]])chestL.line(0xc01428,-.06,.33,d+.05,x,y,d+.042,.008,.004);chest.t(C.gore,-.06,.33,d+.05,.062,.072,0,0,0,2);
  for(const s of[-1,1]){chest.line(C.coat,s*.03,.28,d+.05,s*.13,.55,d*.4,.075,.02);for(let i=0;i<3;i++)chest.k(C.gore2,s*(.3+i*.13),.62+i*.12,-.17-i*.04,.025,.18,-.6,0,-s*(1.7+i*.2))}
  hips.rags(0x34383e,R,18,-.32,.3,.22,.34,.09);head.line(C.gore2,.04,.18,.11,.09,.07,.145,.01,.005);for(let i=0;i<7;i++)head.path(C.sheet,[[(i-3)*.035,.2,-.03],[(i-3)*.055,.19+R()*.04,-.14],[(i-3)*.08,.08+R()*.08,-.23]],.014,.006);
  claws(.17,0x8a1420)}
}

let CUR='walker';
const makePrev=makeUndead;makeUndead=function(type,o,scale,style){CUR=type;const m=makePrev(type,o,scale,style);return m};
const protoPrev=zombieProto;
zombieProto=function(o,seed){const root=protoPrev(o,seed),rg=rig();
 // старые меши костей переплавляем в тот же цветной меш — вызовов отрисовки меньше, чем было
 for(const n of BONES){const bone=root.getObjectByName(n);if(!bone)continue;const old=bone.children.filter(c=>c.isMesh&&!c.userData.noflash&&!c.userData.keep&&c.material!==eyeMat&&c.material.color&&!c.material.map);
  for(const c of old){c.updateMatrix();rg(bone).add(c.geometry,c.material===M.bone&&n==='chest'?0x807866:c.material.color.getHex(),c.matrix.clone())}
  if(old.length)bone.userData.old=old}
 zdress(CUR,o,seed,root,rg);
 for(const n of BONES){const bone=root.getObjectByName(n);if(bone?.userData.old){for(const c of bone.userData.old){bone.remove(c);c.geometry.dispose()}delete bone.userData.old}}
 rg.done();return root};
for(const k in protos)delete protos[k];

// добавляет фигуре детали поверх готовой модели
const deco=(kind,f)=>{const k=KIND[kind];if(!k)return;const prev=k.make;k.make=()=>{const m=prev();f(m);return m}};
// старые украшения, висевшие на корне фигуры, переносим на кость (чтобы двигались с анимацией)
const rehome=(g,bone,y,list)=>{for(const o of list){g.remove(o);o.position.y-=y;bone.add(o)}};
const extras=g=>g.children.filter(o=>!o.isGroup&&!o.userData.noflash||o.isSprite);
const CHY=.94,HDY=1.6;

deco('bomber',m=>{const j=m.j;rehome(m.g,j.chest,CHY,extras(m.g));const rg=rig(),c=rg(j.chest),L_=rg(j.chest,true),h=rg(j.hips);
 for(const s of[-1,1]){c.line(C.leather,s*.12,.5,.17,s*.16,.06,.18,.045,.02).line(C.leather,s*.12,.5,-.18,s*.12,.5,.17,.045,.02);c.c(C.red,s*.17,.2,.2,.045,.24,0,0,0).c(C.metal,s*.17,.33,.2,.047,.025,0,0,0)}
 for(let i=0;i<4;i++)c.c(0x7a1018,-.09+i*.06,.14,.215,.028,.19,0,0,0);c.hoop(C.blk,0,.14,0,.22,.22,1.6).b(C.metal,0,.29,.22,.13,.08,.05);L_.g(0xff3020,.03,.3,.25,.018);
 c.path(C.brass,[[0,.33,.23],[.14,.45,.18],[.2,.55,-.05],[.05,.58,-.25]],.014);h.b(C.red,.2,-.02,0,.07,.14,.09);rg.done('bomber')});
deco('caller',m=>{const j=m.j;rehome(m.g,j.head,HDY,extras(m.g));const rg=rig(),c=rg(j.chest),h=rg(j.head),L_=rg(j.head,true),R=zr(77);
 // рупор на груди, рога и жуткий воротник
 c.c(C.metal,0,.24,.2,.06,.09,Math.PI/2,0,0).k(C.rust,0,.24,.31,.12,.15,-Math.PI/2,0,0);c.line(C.leather,-.2,.48,.08,0,.28,.2,.035,.015).line(C.leather,.2,.48,.08,0,.28,.2,.035,.015);
 for(let i=0;i<9;i++){const a=2+i/8*2.3;c.k(C.dbone,Math.sin(a)*.2,.56,Math.cos(a)*.17,.025,.24,Math.cos(a)*.7,0,-Math.sin(a)*.7)}
 for(const s of[-1,1]){h.path(C.dbone,[[s*.1,.14,0],[s*.19,.27,-.03],[s*.17,.41,-.08]],.034);h.k(C.bone,s*.16,.47,-.1,.022,.11,-.4,0,s*.2)}
 L_.t(0xff3050,0,-.06,.155,.045,.05);rg.done('caller')});
deco('medic',m=>{const j=m.j;rehome(m.g,j.chest,CHY,extras(m.g));const rg=rig(),c=rg(j.chest),h=rg(j.head),L_=rg(j.chest,true),hp=rg(j.hips);
 c.b(C.olive,0,.22,-.27,.34,.34,.14);L_.b(0x30c868,0,.22,-.345,.18,.055,.006).b(0x30c868,0,.22,-.345,.055,.18,.006);for(const s of[-1,1])c.line(C.leather,s*.14,.5,-.18,s*.16,.45,.17,.04,.018);
 c.line(C.leather,-.2,.45,.19,.21,.06,.19,.045,.015);for(let i=0;i<4;i++){const x=-.13+i*.085,y=.37-i*.072;c.c(C.sheet,x,y,.215,.016,.075,0,0,-.75);L_.c(0x40ff80,x,y,.228,.01,.04,0,0,-.75)}
 hp.b(C.olive,-.2,-.04,.05,.09,.14,.12).b(C.sheet,-.248,-.03,.05,.006,.07,.022).b(C.sheet,-.248,-.03,.05,.006,.022,.07);
 h.hoop(C.sheet,0,.125,0,.162,.166,2);h.b(C.red,0,.13,.166,.02,.055,.008).b(C.red,0,.13,.167,.055,.02,.008);rg.done('medic')});
deco('voice',m=>{const j=m.j;const band=extras(m.g);for(const o of band)o.scale.set(.17,.035,.17);rehome(m.g,j.neck,1.46,band);const rg=rig(),h=rg(j.head),c=rg(j.chest),hp=rg(j.hips),R=zr(91);
 // длинные чёрные волосы, белая рубаха — «она»
 for(let i=0;i<16;i++){const a=1.3+i/15*3.7,x=Math.sin(a)*.15,z=Math.cos(a)*.15;h.path(C.hair,[[x*.6,.19,z*.6],[x,.05,z],[x*1.2,-.22-R()*.2,z*1.2]],.022,.01)}
 for(const s of[-1,1])h.path(C.hair,[[s*.03,.2,.11],[s*.12,.1,.15],[s*.14,-.24,.14]],.02,.008);
 hp.sk(C.sheet,0,-.2,0,.17,.27,.48,0,0,0,.8);hp.rags(C.sheet,R,12,-.42,.25,.2,.15,.06);hp.g(C.gore,.07,-.22,.19,.05,.12,.012);c.b(C.sheet,0,.2,.17,.3,.36,.02).g(C.gore,.04,.3,.185,.05,.08,.008);rg.done('voice')});
deco('gold',m=>{const j=m.j,rg=rig(),h=rg(j.head,true),c=rg(j.chest,true),hp=rg(j.hips,true);
 h.hoop(0xfff0a0,0,.19,0,.13,.13,2);for(let i=0;i<7;i++){const a=i/7*6.283;h.k(0xfff0a0,Math.sin(a)*.13,.25,Math.cos(a)*.13,.025,.1,0,0,0)}
 c.o(0xffe070,0,.24,-.28,.17,.2,.14).hoop(0xb87810,0,.4,-.28,.09,.09,2.5).chain(0xfff0a0,-.17,.45,.16,.02,.2,.2,6,.028).chain(0xfff0a0,.02,.2,.2,.17,.45,.16,5,.028);for(let i=0;i<7;i++)hp.c(0xffe070,(i-3)*.055,.03-(i%2)*.04,.15,.03,.008,Math.PI/2,0,0);rg.done('gold',true)});
deco('shield',m=>{const s=m.x;if(!s)return;const rg=rig(),P=rg(s);
 for(const x of[-.43,.43])P.b(C.blk,x,1,.57,.05,1.38,.05);for(const y of[.33,1.67])P.b(C.blk,0,y,.57,.91,.05,.05);
 for(const x of[-.38,-.13,.13,.38])for(const y of[.38,1.62])P.g(C.steel,x,y,.6,.025);P.b(C.blk,0,1.5,.593,.4,.07,.012).b(C.steel,0,1.5,.6,.3,.014,.006);
 P.line(C.gore2,-.3,1.22,.597,-.05,.92,.597,.035,.004).line(C.gore2,-.2,1.25,.597,0,1,.597,.025,.004).line(C.gore,-.04,.93,.597,-.06,.6,.597,.022,.004).line(C.edge,.12,1.1,.596,.32,.95,.596,.008,.004);rg.done('shield')});
deco('burner',m=>{const j=m.j;rehome(m.g,j.chest,CHY,extras(m.g));const rg=rig(),c=rg(j.chest),h=rg(j.head),L_=rg(j.head,true),gun=rg(j.h0);
 c.b(C.metal,0,.21,-.2,.34,.4,.04);for(const s of[-1,1]){c.g(0x7a3008,s*.13,.5,-.27,.11,.07,.11).c(C.brass,s*.13,.57,-.27,.03,.05,0,0,0).hoop(C.blk,s*.13,.26,-.27,.115,.115,1.6)}
 c.path(C.blk,[[.13,.02,-.3],[.3,.02,-.18],[.32,.14,.06],[.22,.14,.3]],.04).b(C.leather,0,.22,.19,.32,.34,.035);
 h.g(C.dk2,0,.03,.06,.165,.19,.13).b(C.metal,0,.05,.185,.2,.085,.02).c(C.metal,0,-.07,.2,.045,.06,Math.PI/2,0,0);L_.b(0xff8a20,0,.05,.198,.15,.032,.004);
 gun.b(C.metal,0,-.18,.06,.1,.3,.12).c(C.blk,0,-.44,.06,.038,.26,0,0,0).c(C.rust,0,-.58,.06,.05,.05,0,0,0).c(C.rust,.08,-.2,.06,.05,.18,0,0,0);rg(j.h0,true).g(0x50a0ff,0,-.62,.1,.022,.04,.022);rg.done('burner')});
deco('burrow',m=>{const j=m.j;rehome(m.g,j.chest,CHY,extras(m.g));const rg=rig(),c=rg(j.chest),h=rg(j.head),R=zr(5),E=0x3a2816;
 for(let i=0;i<9;i++)c.g(E,(R()-.5)*.42,.14+R()*.4,-.16-R()*.07,.06+R()*.06,.045,.06);h.g(E,.05,.19,-.04,.11,.05,.1).b(C.dbone,0,-.075,.15,.13,.02,.02);
 for(const s of[-1,1]){const i=s<0?0:1;rg(j['s'+i]).g(E,0,0,0,.12,.08,.12);if(j['h'+i].children.length){const g=rg(j['h'+i]);g.o(E,0,-.08,0,.09,.09,.06);for(let k=-1;k<2;k++)g.k(C.bone,k*.055,-.27,.05,.024,.27,Math.PI-.25,0,k*.12,.012)}h.k(C.bone,s*.08,-.1,.13,.02,.11,2.2,0,-s*.5)}rg.done('burrow')});
deco('leech',m=>{const j=m.j;rehome(m.g,j.chest,0,[]);const s=extras(m.g);for(const o of s){m.g.remove(o);j.hips.add(o);o.position.set(0,o.isSprite?.15:.1,o.isSprite?0:-.1)}
 const rg=rig(),h=rg(j.head),p=rg(j.hips),L_=rg(j.head,true);
 h.t(C.gore2,0,-.04,.165,.085,.085,0,0,0,2);for(let i=0;i<10;i++){const a=i/10*6.283;h.k(C.bone,Math.sin(a)*.065,-.04+Math.cos(a)*.065,.19,.012,.055,Math.PI/2,0,a)}
 L_.g(0x8a0818,0,-.04,.16,.035);for(let i=0;i<5;i++)p.hoop(C.gore,0,.12-i*.0,-.02-i*.07,.2-i*.022,.16-i*.018,1.4);rg.done('leech')});
deco('twin',m=>{const j=m.j;rehome(m.g,j.chest,CHY,extras(m.g));const rg=rig(),c=rg(j.chest),R=zr(13);
 c.stitch(0,.04,.245,0,.56,.2,9);for(const s of[-1,1]){const x=s*.3,y=.68;c.line(C.sick,s*.17,.48,0,x,.63,.02,.11,.1).hoop(C.gore2,x*.93,.63,.03,.1,.1,2);
  c.b(C.blk,x,y+.15,.2,.19,.03,.04,0,0,-s*.25).b(C.blk,x,y+.005,.21,.11,.055,.02);for(let k=-2;k<3;k++)c.k(C.bone,x+k*.022,y+.022,.226,.009,.03,Math.PI,0,0);
  for(let i=0;i<6;i++)c.path(C.hair,[[x+(R()-.5)*.16,y+.19,-.01],[x+s*(R()*.1+.1),y+.04,-.07-R()*.08]],.012)}
 c.line(C.leather,-.34,.3,.23,.34,.3,.23,.06,.02).b(C.steel,0,.3,.247,.09,.08,.012);rg.done('twin')});
deco('prism',m=>{const j=m.j,rg=rig(),R=zr(29);
 const shard=(bone,x,y,z,len,rz,rx)=>{rg(bone).g(0x3a6a80,x,y,z,len*.22,len,len*.22,rx,R()*3,rz);rg(bone,true).g(0xa8ecff,x-Math.sin(rz)*len*.55,y+Math.cos(rz)*len*.55,z+Math.sin(rx)*len*.55,len*.09,len*.3,len*.09,rx,0,rz)};
 for(const s of[-1,1]){shard(j.chest,s*.22,.52,-.08,.19,-s*.6,-.4);shard(j.chest,s*.1,.34,-.22,.14,-s*.9,-1);shard(j['s'+(s<0?0:1)],s*.08,.02,0,.12,-s*1,0);shard(j['e'+(s<0?0:1)],s*.06,-.1,-.03,.08,-s*1.5,-.5)}
 shard(j.head,0,.22,-.04,.13,.15,-.3);shard(j.head,.09,.17,-.05,.09,-.6,-.2);rg(j.chest,true).g(0x78d0f0,0,.3,.21,.05,.07,.02);rg.done('prism')});
deco('thief',m=>{const j=m.j;rehome(m.g,j.chest,CHY,extras(m.g));const rg=rig(),c=rg(j.chest),h=rg(j.head),p=rg(j.hips),L_=rg(j.chest,true),R=zr(41);
 c.line(C.leather,-.18,.5,.12,0,.14,-.4,.05,.03).line(C.leather,.18,.5,.12,0,.14,-.4,.05,.03).c(C.brown,0,.4,-.32,.1,.07,0,0,0);for(let i=0;i<5;i++)c.c(C.brass,-.16+i*.08,.34-i*.045,.19,.018,.06,Math.PI/2,0,0);
 L_.g(0xffc830,.07,.44,-.3,.04,.012,.04).g(0xffc830,-.06,.46,-.34,.03,.012,.03);
 h.b(0x200a0a,0,-.035,.13,.23,.085,.07).k(0x200a0a,0,-.11,.135,.09,.09,Math.PI,0,0,.03);h.sk(C.dk2,0,.17,-.01,.11,.19,.1);h.b(C.dk2,0,.14,.15,.18,.016,.09,.2);
 p.b(C.brown,.19,-.03,.02,.09,.12,.1).b(C.brown,-.19,-.03,.04,.08,.1,.09).c(C.brass,-.19,.04,.04,.03,.012,0,0,0);rg.done('thief')});

// ---- собака ----
function dogDress(m){const t=m.b.children.find(o=>o.isGroup);if(!t)return;const gs=t.children.filter(o=>o.isGroup),head=gs[0],jaw=head?.children.find(o=>o.isGroup),tail=gs[1],legs=gs.slice(2,6);if(!head||!jaw)return;
 const rg=rig(),b=rg(t),h=rg(head),j=rg(jaw),R=zr(17);
 for(let i=0;i<9;i++){const z=.34-i*.085,y=(z>0?.19:.14)+.015;b.k(C.dbone,0,y,z,.022,.075,-.5,0,0).k(C.hair,(R()-.5)*.14,y-.03,z,.035,.13+R()*.07,-1,0,(R()-.5)*.8,.02)}
 for(let i=0;i<5;i++){b.t(C.dbone,-.01,-.01,.2-i*.095,.175-i*.008,.18-i*.008,0,0,0,.45)}b.g(C.flesh,.07,-.04,.02,.12,.13,.22).wound(-.19,.02,.14,.05,R,-1.57).wound(-.14,0,-.22,.04,R,-1.57);
 h.t(C.blk,0,-.03,-.06,.115,.11,0,0,0,2.6);for(let i=0;i<7;i++){const a=i/7*6.283;h.k(C.steel,Math.sin(a)*.13,-.03+Math.cos(a)*.125,-.06,.015,.06,0,0,-a)}h.g(C.brass,0,-.17,-.02,.03,.035,.01);
 h.g(C.blk,0,.005,.3,.04,.035,.03).b(C.gore,0,-.035,.21,.11,.012,.13).b(C.blk,0,.095,.12,.2,.025,.05);for(const s of[-1,1]){h.k(C.bone,s*.047,-.07,.27,.014,.075,Math.PI,0,0);j.k(C.bone,s*.04,.02,.16,.011,.05,0,0,0)}
 for(let i=0;i<5;i++)j.k(C.dbone,(i-2)*.017,.012,.175,.008,.03,0,0,0);j.b(C.gore2,0,-.005,.1,.06,.012,.13).line(C.sheet,.03,-.02,.14,.045,-.13,.13,.006);
 if(tail)rg(tail).k(C.hair,0,.04,-.3,.04,.14,-2,0,0).g(C.gore,0,0,-.08,.045,.045,.07);
 legs.forEach((a,i)=>{const k=a.children.find(o=>o.isGroup);rg(a).o(C.sick,0,-.05,0,.075,.12,.085);if(k){const q=rg(k);for(let n=-1;n<2;n++)q.k(C.bone,n*.028,-.245,.1,.01,.06,1.75,0,0);if(i%2)q.line(C.bone,.038,-.05,0,.036,-.17,0,.012)}});
 rg.done('dog');halo(head,undefined,.06,.062,.165,.12)}
const dogPrev=makeDog;makeDog=function(){const m=dogPrev();dogDress(m);return m};KIND.dog.make=makeDog;
deco('mimic',m=>{const box=m.x?.box;if(!box)return;const rg=rig(),P=rg(box);
 for(const x of[-.33,.33])for(const z of[-.285,.285])P.b(C.metal,x,.3,z,.06,.58,.025);P.b(C.blk,0,.55,.283,.7,.025,.012);for(let i=0;i<8;i++)P.k(C.bone,-.28+i*.08,.525,.29,.018,.06,Math.PI,0,0,.008);
 P.b(C.brass,0,.45,.295,.1,.12,.02).b(C.blk,0,.44,.308,.022,.05,.004).b(C.gore2,.2,.4,.281,.03,.22,.004).g(C.gore,.2,.29,.285,.035,.04,.006);rg.done('mimic')});

// =====================================================================
// ЛЮДИ: «Чистые» и их командиры
// =====================================================================
const person=(kind,f)=>deco(kind,m=>{const h=m.h;if(!h)return;const rg=rig(),c=parseInt((BOSS[kind]?.c||'#ffffff').slice(1),16);
 const P={rg,h,c,t:rg(h.t),tl:rg(h.t,true),hd:rg(h.head),hl:rg(h.head,true),R:zr(kind.length*97+3),
  legs:h.legs.map(l=>({h:rg(l),k:rg(l.userData.k),f:rg(l.userData.f),s:l===h.legs[0]?-1:1})),arm:h.arm.map((a,i)=>({u:rg(a.u),f:rg(a.f),h:rg(a.h),ul:rg(a.u,true),fl:rg(a.f,true),s:i?1:-1}))};
 f(P);rg.done(kind)});
// общая выкладка: ремень, подсумки, берцы, перчатки
function kit(P,cl=C.dk2,acc=C.leather){const{t,legs,arm}=P;
 t.hoop(acc,0,.04,0,.235,.185,1.8).b(C.steel,0,.04,.185,.07,.05,.015);for(const x of[-.15,.15])t.b(cl,x,0,.19,.09,.11,.05).b(C.blk,x,.048,.194,.096,.022,.056);
 for(const s of[-1,1])t.line(acc,s*.13,.06,.175,s*.17,.55,.14,.036,.014).line(acc,s*.17,.55,.14,s*.14,.45,-.2,.036,.014);
 for(const l of legs){l.h.hoop(acc,0,-.25,0,.128,.128,1.6).b(cl,l.s*.13,-.25,0,.05,.13,.11);l.k.o(cl,0,0,.1,.08,.09,.05);l.f.hoop(C.dk2,0,.09,0,.105,.105,2).b(C.dk2,0,-.11,.075,.23,.035,.39)}
 for(const a of arm){a.f.hoop(acc,0,-.19,0,.075,.075,2.6);a.h.b(C.blk,0,-.03,0,.13,.08,.1)}}

person('pure',P=>{const{t,tl,hd,hl,arm,legs}=P;kit(P,0x34383c,C.blk);
 // химзащита: респиратор с фильтрами, баллон, повязка
 hd.o(0x2a2e32,0,-.05,.14,.11,.09,.075);for(const s of[-1,1]){hd.c(C.metal,s*.085,-.08,.18,.04,.055,Math.PI/2,0,s*.5).c(C.blk,s*.097,-.086,.208,.03,.012,Math.PI/2,0,s*.5)}hd.hoop(C.blk,0,.0,0,.19,.19,1.2);hl.b(0xdfefff,0,.02,.213,.17,.012,.004);
 t.c(0x4a5056,.09,.3,-.32,.09,.42,0,0,0).c(0x4a5056,-.09,.3,-.32,.09,.42,0,0,0).g(C.steel,.09,.53,-.32,.07,.05,.07).g(C.steel,-.09,.53,-.32,.07,.05,.07).path(C.blk,[[.09,.55,-.32],[.2,.68,-.12],[.1,.66,.1],[.05,.7,.16]],.026);
 t.b(0x3a3e44,0,.33,.175,.34,.24,.05).b(C.sheet,0,.37,.205,.13,.09,.008);tl.b(0xc02030,0,.37,.212,.075,.018,.004).b(0xc02030,0,.37,.212,.018,.06,.004);
 for(const a of arm){a.u.hoop(C.sheet,0,-.13,0,.09,.09,3)}for(const l of legs)l.k.hoop(C.sheet,0,-.22,0,.11,.11,2)});

person('lynx',P=>{const{t,tl,hd,hl,arm,legs,h,R,c}=P,G1=0x10241e,G2=0x1c3428;kit(P,G1,C.blk);
 // маскхалат: лохмы, плащ, окуляр, хвост перьев
 t.rags(G1,R,22,.55,.34,.25,.34,.07).rags(G2,R,16,.36,.29,.23,.3,.05).rags(G1,R,14,.45,.3,.28,.85,.1,2,4.3);
 hd.rags(G2,R,13,.16,.21,.22,.17,.04,.9,5.4);for(const s of[-1,1]){hd.k(G1,s*.14,.31,-.04,.05,.17,0,0,-s*.35,.03).k(C.hair,s*.175,.4,-.045,.016,.1,0,0,-s*.45)}
 hd.o(C.dk,0,-.06,.12,.13,.085,.075);hd.c(C.metal,.065,.045,.185,.04,.07,Math.PI/2,0,0).line(C.blk,-.17,.08,.04,.04,.06,.19,.03,.012);hl.g(c,.065,.045,.224,.024,.024,.008);halo(h.head,c,0,.05,.235,.16).position.x=.065;
 for(const a of arm){a.u.rags(G2,R,9,-.04,.09,.09,.22,.035);a.f.rags(G1,R,6,-.03,.07,.07,.13,.03)}for(const l of legs){l.h.rags(G1,R,9,-.12,.13,.13,.26,.05)}
 t.line(C.brass,-.26,.52,.17,.2,.1,.19,.03,.012);for(let i=0;i<6;i++){const k=(i+.5)/6;t.c(C.brass,lerp(-.25,.19,k),lerp(.5,.11,k),.215,.014,.07,0,0,.8)}
 const r=P.rg(h.models.rifle),rl=P.rg(h.models.rifle,true);r.c(C.blk,0,.2,.12,.038,.34,Math.PI/2,0,0).c(C.metal,0,.2,.3,.05,.05,Math.PI/2,0,0).c(C.blk,0,.07,.85,.036,.2,Math.PI/2,0,0).line(C.metal,0,.04,.55,.1,-.16,.62,.018).line(C.metal,0,.04,.55,-.1,-.16,.62,.018);rl.g(c,0,.2,.33,.026,.026,.006);r.rags(G2,R,8,.1,.04,.45,.1,.03)});

person('kai',P=>{const{t,tl,hd,hl,arm,legs,h,R,c}=P,N1=0x101830,N2=0x1a2646;
 // мечник: хакама, ножны, самурайский наплечник, хвост волос
 t.hoop(N2,0,.06,0,.23,.18,3.6).b(N2,.06,0,.2,.06,.16,.03,0,0,.25).b(N2,-.02,-.02,.2,.05,.18,.03,0,0,-.15);
 for(const l of legs){l.h.sk(N1,0,-.2,0,.13,.17,.46);l.k.sk(N1,0,-.17,0,.15,.19,.38);l.k.rags(N1,R,7,-.35,.19,.19,.08,.05);l.f.hoop(C.sheet,0,.05,0,.102,.102,3)}
 t.line(C.blk,-.28,.02,.22,-.34,-.12,-.55,.06,.045).line(c,-.3,-.05,-.05,-.31,-.07,-.13,.066,.052).line(C.brass,-.28,.02,.22,-.285,.005,.17,.07,.055).line(C.sheet,-.27,.02,.24,-.25,.08,.36,.035);
 for(let i=0;i<4;i++)t.b(i%2?N2:0x26365e,-.36-i*.012,.54-i*.07,0,.14+i*.008,.06,.26-i*.01,0,0,.45+i*.12);t.b(C.brass,-.36,.57,0,.14,.015,.27,0,0,.45).line(C.leather,-.3,.56,.12,.2,.1,.19,.035,.015);
 hd.path(C.hair,[[0,.2,-.1],[0,.25,-.24],[0,.08,-.36],[.02,-.2,-.38]],.065,.05).rags(C.hair,R,6,-.18,.04,.4,.18,.035,2.8,3.5).hoop(C.sheet,0,.11,0,.185,.19,1.4);
 for(const s of[-1,1])hd.path(C.hair,[[s*.11,.17,.11],[s*.17,.02,.12],[s*.16,-.14,.11]],.022,.012);
 hl.line(c,.02,.1,.19,.09,-.02,.18,.008,.004);halo(h.head,c,.06,.05,.205,.11);
 for(const a of arm){a.u.sk(N1,0,-.19,0,.092,.12,.2);for(let i=0;i<3;i++)a.f.hoop(C.sheet,0,-.08-i*.045,0,.07,.07,2.4)}
 const k=P.rg(h.models.katana,true);for(let i=0;i<8;i++){const q=i/8;k.b(c,0,q*q*.11-.038+q*.008,.17+i*.14,.008,.006,.145,-q*.22)}});

person('inga',P=>{const{t,tl,hd,hl,arm,legs,h,R,c}=P;kit(P,0x2a3026,C.leather);
 // сестра: чепец с крестом, стеклянные окуляры, клеёнчатый фартук, сумка, шприцы
 hd.sk(C.sheet,0,.215,.02,.14,.19,.09,-.15).g(C.sheet,0,.25,.01,.15,.05,.15);hd.b(C.red,0,.22,.2,.022,.065,.008,-.3).b(C.red,0,.22,.2,.065,.022,.008,-.3);
 for(const s of[-1,1]){hd.t(C.metal,s*.062,.048,.188,.04,.04,0,0,0,1.8);hd.line(C.blk,s*.1,.05,.14,s*.17,.05,-.03,.018,.008)}hd.c(C.metal,0,-.085,.19,.038,.06,Math.PI/2+.4,0,0);halo(h.head,c,.062,.048,.21,.12);
 t.b(0x34403a,0,-.2,.34,.34,.62,.015,-.26).b(0x34403a,0,.24,.19,.24,.3,.015).g(C.gore,.07,-.18,.35,.055,.1,.008,-.26).g(C.gore2,-.05,-.36,.4,.035,.06,.008,-.26);
 for(const s of[-1,1])t.line(0x34403a,s*.09,.38,.2,s*.13,.58,.05,.03,.012);
 t.b(C.sheet,.36,-.08,0,.09,.2,.22).b(C.red,.41,-.08,0,.008,.11,.033).b(C.red,.41,-.08,0,.008,.033,.11).line(C.leather,.36,.02,.06,-.2,.56,.16,.035,.015);
 for(let i=0;i<4;i++){const x=-.17+i*.115;t.line(C.steel,x,.125,.21,x,.17,.215,.008);tl.b(c,x,.02,.242,.014,.05,.004)}
 for(const a of arm){a.u.hoop(C.red,0,-.11,0,.092,.092,2.8);a.f.hoop(0x40584c,0,-.2,0,.076,.076,5);a.h.b(0x40584c,0,-.02,0,.135,.11,.11)}
 const g=P.rg(h.models.pistol),gl=P.rg(h.models.pistol,true);g.c(C.steel,0,.15,.08,.028,.16,Math.PI/2,0,0).line(C.edge,0,.15,.16,0,.15,.27,.006);gl.c(c,0,.15,.08,.021,.1,Math.PI/2,0,0)});

person('gromov',P=>{const{t,tl,hd,hl,arm,legs,h,R,c}=P,A=0x3a2c18,B_=0x241c12;kit(P,B_,C.leather);
 // капитан: тяжёлая броня, рация с антеннами, пулемётная лента, медали, щетина
 t.b(A,0,.4,.2,.5,.26,.08).b(B_,0,.18,.185,.36,.16,.07).b(A,0,.63,0,.46,.08,.28);for(let i=0;i<4;i++)t.g(C.steel,-.19+i*.127,.5,.25,.018);
 t.b(B_,0,.34,-.37,.46,.5,.2).b(A,0,.2,-.49,.3,.18,.07).c(0x1c2416,0,.63,-.36,.09,.54,0,0,Math.PI/2).line(C.blk,.18,.55,-.4,.26,1.35,-.5,.016).line(C.blk,-.17,.55,-.4,-.2,1,-.46,.012);tl.g(0xff4020,.26,1.36,-.5,.025);
 for(let i=0;i<13;i++){const k=i/12,x=lerp(.3,-.2,k),y=lerp(.57,.06,k);t.c(C.brass,x,y,.265-k*.03,.018,.085,0,0,.82);t.b(C.blk,x,y-.028,.262-k*.03,.04,.014,.02,0,0,-.75)}
 for(let i=0;i<3;i++){t.b(i?C.brass:C.red,-.2+i*.05,.47,.247,.032,.045,.008).g(C.brass,-.2+i*.05,.44,.252,.016)}
 for(const a of arm){const s=a.s;a.u.o(A,s*.03,.01,0,.13,.1,.135).o(B_,s*.04,-.11,0,.11,.06,.115).b(c,s*.15,.02,0,.012,.03,.11);a.f.b(A,0,-.12,.06,.1,.18,.05)}
 for(const l of legs){l.h.b(A,0,-.18,.115,.15,.24,.05);l.k.b(A,0,-.22,.1,.13,.24,.05).o(C.metal,0,0,.12,.09,.09,.05)}
 hd.hoop(B_,0,.09,0,.24,.245,1.3).b(C.brass,0,.17,.225,.07,.055,.012).o(C.dk,0,-.09,.11,.12,.075,.09).line(C.wood,.05,-.07,.19,.11,-.085,.27,.022);hl.g(0xff6a20,.114,-.086,.276,.012);
 hd.line(C.gore2,-.1,.12,.16,-.04,-.02,.185,.012,.006);halo(h.head,c,.06,.05,.205,.11);
 if(h.shield){const s=P.rg(h.shield),sl=P.rg(h.shield,true);for(const x of[-.5,.5])s.b(B_,x,0,.03,.07,1.54,.07);for(const y of[-.74,.74])s.b(B_,0,y,.03,1.08,.07,.07);for(let i=0;i<5;i++)for(const x of[-.44,.44])s.g(C.steel,x,-.6+i*.3,.065,.025);
  s.b(C.blk,0,.6,.045,.46,.09,.02).line(C.gore,-.35,-.25,.042,-.2,-.62,.042,.04,.004).line(C.edge,.15,.2,.042,.38,-.02,.042,.01,.004).line(C.edge,.2,.24,.042,.36,.08,.042,.008,.004);sl.b(0xc8e8ff,0,.6,.058,.36,.03,.004)}
 const g=P.rg(h.models.rifle);g.c(C.metal,0,-.1,.17,.09,.09,0,0,Math.PI/2).c(C.blk,0,.07,.82,.04,.18,Math.PI/2,0,0).b(C.brass,.05,.06,.06,.006,.05,.14)});

person('mark',P=>{const{t,tl,hd,hl,arm,legs,h,R,c}=P,V=0x1c1026;
 // дирижёр: фрак с фалдами, бабочка, полумаска, белые перчатки, ноты
 for(const s of[-1,1]){t.line(V,s*.12,-.02,-.27,s*.24,-.98,-.46,.17,.02).k(V,s*.25,-1.06,-.48,.09,.18,Math.PI,0,-s*.1,.012);t.line(0x2e1a3c,s*.04,.24,.2,s*.19,.56,.16,.09,.02);t.k(C.sheet,s*.06,.555,.205,.035,.09,0,0,s*Math.PI/2,.018);t.line(C.brass,s*.2,.64,.0,s*.33,.56,0,.05,.09)}
 t.g(c,0,.555,.215,.024,.024,.018);for(let i=0;i<4;i++)t.g(C.brass,0,.44-i*.09,.19,.015);t.chain(C.brass,.03,.24,.2,.2,.12,.19,7,.017);
 hd.g(C.sheet,.075,.04,.15,.095,.12,.045).b(C.blk,.064,.055,.195,.055,.02,.008).line(C.gore2,.1,.02,.19,.12,-.1,.16,.008,.005).line(C.blk,-.02,.16,.17,.04,-.09,.17,.006,.004);halo(h.head,c,.062,.05,.208,.12);
 hd.path(C.hair,[[-.14,.12,-.06],[-.19,-.06,-.1],[-.17,-.2,-.12]],.05).path(C.hair,[[.14,.12,-.06],[.19,-.06,-.1],[.17,-.2,-.12]],.05).path(C.hair,[[0,.08,-.18],[0,-.18,-.22]],.11,.05);
 for(const a of arm){a.f.hoop(C.sheet,0,-.21,0,.078,.078,4);a.h.o(C.sheet,0,-.02,0,.07,.082,.058)}
 for(const l of legs){l.h.line(c,l.s*.125,-.02,0,l.s*.11,-.42,0,.012,.03);l.k.line(c,l.s*.102,-.02,0,l.s*.09,-.38,0,.012,.025);l.f.hoop(C.sheet,0,.06,0,.104,.104,2.4)}
 for(let i=0;i<6;i++){const a=i/6*6.283,x=Math.sin(a)*.52,y=.55+(i%3)*.2,z=Math.cos(a)*.45;tl.g(c,x,y,z,.028,.022,.015,0,0,.5).line(c,x+.025,y,z,x+.025,y+.1,z,.007).line(c,x+.025,y+.1,z,x+.06,y+.075,z,.012,.005)}
 const k=P.rg(h.models.knife),kl=P.rg(h.models.knife,true);k.line(C.sheet,0,0,.3,0,.0,.78,.012).g(C.wood,0,0,.02,.03,.03,.07);kl.g(c,0,0,.79,.018)});

person('sablin',P=>{const{t,tl,hd,hl,arm,legs,h,R,c}=P,W=0x2a0a12;kit(P,W,C.blk);
 // восемнадцатый: рваный плащ, жилы с его кровью, трубки, чужая правая рука, второе сердце
 t.rags(W,R,14,-.5,.4,.4,.4,.11,1,5.3);t.sk(W,0,.65,-.06,.17,.25,.16,-.2);
 for(const[x,y]of[[-.24,.5],[.12,.48],[-.02,.12],[-.22,.14],[.2,.26],[-.14,.6]])tl.path(c,[[-.1,.34,.21],[(x-.1)/2+.03,(y+.34)/2,.222],[x,y,.19]],.009,.004);t.t(C.gore,-.1,.34,.19,.09,.095,0,0,0,2);for(let i=0;i<3;i++)t.line(C.dbone,-.2,.27+i*.07,.2,-.02,.29+i*.07,.215,.016);
 for(const s of[-1,1]){t.c(C.metal,s*.11,.34,-.34,.06,.28,0,0,0).c(C.steel,s*.11,.5,-.34,.068,.04,0,0,0);tl.c(c,s*.11,.34,-.395,.028,.2,0,0,0);t.path(C.gore,[[s*.11,.52,-.34],[s*.2,.72,-.16],[s*.3,.6,0],[s*.34,.45,.06]],.026)}
 const r=arm[0];r.u.o(C.flesh,-.02,-.05,0,.12,.14,.12).k(C.dbone,-.11,.07,0,.035,.18,0,0,.7).k(C.dbone,-.12,-.08,-.04,.028,.14,0,0,1.3);r.f.o(C.flesh,0,-.12,0,.095,.15,.095).k(C.bone,-.03,-.06,-.11,.028,.2,-1,0,0);r.ul.path(c,[[-.06,0,.11],[0,-.1,.125],[-.03,-.2,.09]],.011,.005);r.fl.path(c,[[0,-.02,.095],[.03,-.12,.1],[0,-.23,.08]],.01,.005);for(let i=-1;i<2;i++)r.h.k(C.bone,i*.035,-.12,.04,.012,.11,-2.7,0,i*.2);
 arm[1].f.hoop(C.sheet,0,-.1,0,.072,.072,3).hoop(C.gore2,0,-.13,0,.07,.07,3);
 hd.path(C.hair,[[.03,.22,.1],[.13,.12,.15],[.14,-.02,.15]],.04,.018).line(C.gore2,-.09,.11,.17,-.03,-.06,.18,.01,.005).o(C.dk,0,-.075,.12,.12,.06,.07);hl.g(c,-.06,.05,.19,.02);halo(h.head,c,.06,.05,.205,.14);
 for(const l of legs){l.h.rags(W,R,6,-.08,.13,.13,.2,.05)}
 const k=P.rg(h.models.katana,true);for(let i=0;i<8;i++){const q=i/8;k.b(c,0,q*q*.11,.17+i*.14,.018,.009,.13,-q*.22)}});

// двойник и тени: тот же силуэт героя, но с клочьями тьмы
const mirror=(kind,big)=>deco(kind,m=>{const t=m.b.children.find(o=>o.isGroup&&Math.abs(o.position.y-.95)<.01);if(!t)return;const head=t.children.find(o=>o.isGroup&&Math.abs(o.position.y-.78)<.01);
 const rg=rig(),P=rg(t),R=zr(big?7:8),D=0x10020a;P.rags(D,R,14,.55,.33,.24,.7,.08,1.6,4.7).rags(D,R,10,.04,.25,.19,.42,.07);for(const s of[-1,1]){P.k(D,s*.34,.64,-.02,.07,.26,0,0,-s*.7,.05);if(big){P.k(D,s*.4,.55,-.05,.045,.2,0,0,-s*1.2);P.k(D,s*.2,.66,-.16,.05,.32,-.7,0,-s*.3)}}
 const L_=rg(t,true);L_.path(0xd01030,[[-.02,.5,.215],[-.08,.36,.222],[.02,.24,.19],[-.03,.1,.175]],.009,.004);if(big)L_.path(0xd01030,[[-.08,.36,.222],[-.2,.3,.18]],.008,.004);rg.done(kind);if(head)halo(head,0xff1830,.06,.05,.2,.13)});
mirror('double',true);mirror('shade',false);

// =====================================================================
// МАШИНЫ И ТВАРИ
// =====================================================================
deco('spider',m=>{const rg=rig(),P=rg(m.b),R=zr(61),legs=m.b.children.filter(o=>o.isGroup);
 for(let i=0;i<26;i++){const a=R()*6.283,e=R()*1.3+.15,x=Math.sin(a)*Math.cos(e),z=Math.cos(a)*Math.cos(e),y=Math.sin(e);P.k(C.hair,x*.41,.2+y*.37,-.5+z*.51,.022,.13,z*.9,0,-x*.9)}
 for(let i=0;i<3;i++)P.g(C.gore2,0,.57-i*.05,-.4-i*.13,.07-i*.012,.02,.045);for(const s of[-1,1]){P.line(C.dbone,s*.09,-.03,.34,s*.13,-.14,.46,.04).k(C.bone,s*.1,-.22,.44,.022,.13,Math.PI,0,-s*.5)}
 for(let i=0;i<5;i++)P.g(C.sheet,(R()-.5)*.3,-.14-R()*.04,-.55-R()*.25,.05,.045,.05);
 for(const p of legs){const i=m.b.children.indexOf(p)%4,a=.65+[...legs].filter(q=>q.scale.x===p.scale.x).indexOf(p)*.62,x=Math.sin(a),z=Math.cos(a),q=rg(p);
  q.g(C.dk2,x*.45,.38,z*.45,.065).g(C.dk2,x*.86,.245,z*.86,.058).k(C.dbone,x*.47,.47,z*.47,.02,.11,0,0,-x*.3).k(C.dbone,x*1.17,-.45,z*1.17,.025,.13,Math.PI,0,0)}
 rg.done('spider');halo(m.b,undefined,.11,.08,.43,.2)});
deco('fly',m=>{const rg=rig(),P=rg(m.b),L_=rg(m.b,true),R=zr(62);
 for(let i=0;i<5;i++)P.hoop(C.dk2,0,-.2-i*.085,-.14-i*.08,.11-i*.012,.11-i*.012,2);P.k(C.dbone,0,-.68,-.62,.03,.22,-2.3,0,0);for(const s of[-1,1]){P.path(C.blk,[[s*.15,-.18,.1],[s*.34,-.34,.2],[s*.28,-.6,.3]],.03).k(C.bone,s*.26,-.66,.32,.02,.1,2.8,0,0);P.path(C.blk,[[s*.14,-.24,-.08],[s*.32,-.46,-.1],[s*.34,-.7,-.02]],.026);P.path(C.blk,[[s*.06,.28,.18],[s*.16,.46,.3],[s*.3,.5,.32]],.012);P.line(C.bone,s*.05,-.02,.4,s*.02,-.12,.52,.018)}
 for(let i=0;i<14;i++){const a=R()*6.283;P.k(C.hair,Math.sin(a)*.3,.14+R()*.14,Math.cos(a)*.2-.12,.016,.12,Math.cos(a)*.8,0,-Math.sin(a)*.8)}
 L_.g(0x8aff40,0,-.42,-.38,.04,.05,.04);rg.done('fly');const w=m.b.children.filter(o=>o.isGroup);w.forEach((g,i)=>{const q=rig(),s=i?1:-1,p=q(g);p.line(C.blk,0,.02,0,s*.75,.16,-.2,.016).line(C.blk,s*.2,.06,-.05,s*.7,.1,-.34,.01).line(C.blk,s*.4,.1,-.1,s*.82,.14,-.06,.01);q.done('flyw'+i)});halo(m.b,undefined,0,.06,.45,.55)});
deco('drone',m=>{const rg=rig(),P=rg(m.b),L_=rg(m.b,true);
 P.b(C.metal,0,.12,-.04,.3,.1,.3).b(C.dk2,0,.2,-.04,.18,.07,.2).line(C.blk,.1,.2,-.1,.16,.48,-.18,.014).t(C.metal,0,-.1,.27,.09,.09,0,0,0,2).c(C.metal,0,-.22,.02,.05,.14,0,0,0).c(C.blk,0,-.24,.16,.028,.22,Math.PI/2,0,0);
 for(const x of[-1,1])for(const z of[-1,1]){P.hoop(C.metal,x*.52,.1,z*.52,.31,.31,.7).c(C.dk2,x*.52,.05,z*.52,.055,.11,0,0,0);L_.g(z>0?0xff2030:0x40c0ff,x*.52,-.02,z*.52,.022)}
 for(const x of[-.18,.18])P.line(C.blk,x,-.08,.1,x*1.4,-.34,.14,.022).line(C.blk,x*1.4,-.34,.22,x*1.4,-.34,-.12,.022);
 P.b(0x6a5008,0,.165,.115,.26,.008,.035);for(let i=-2;i<3;i++)P.b(C.blk,i*.055,.171,.115,.02,.004,.05,0,.6);rg.done('drone')});
deco('turret',m=>{const t=m.b.children.find(o=>o.isGroup);if(!t)return;const rg=rig(),b=rg(m.b),P=rg(t),L_=rg(t,true);
 b.c(C.metal,0,.82,0,.09,.16,0,0,0).hoop(C.blk,0,.76,0,.13,.13,2);for(let i=0;i<3;i++){const x=Math.sin(i*2.1)*.52,z=Math.cos(i*2.1)*.52;b.c(C.dk2,x,.04,z,.09,.05,0,0,0).g(0x3a3020,x*.55,.08,z*.55+.12,.13,.08,.11)}
 P.b(0x241a0c,0,.02,.02,.5,.22,.36).b(C.metal,.3,-.02,-.04,.14,.22,.26).b(C.blk,-.26,.05,.05,.04,.16,.3);for(let i=0;i<6;i++)P.c(C.brass,.21,.12-i*.012,-.16+i*.055,.018,.07,0,0,.9);
 for(const s of[-1,1])P.c(C.blk,s*.055,-.06,.62,.03,.5,Math.PI/2,0,0).c(C.metal,s*.055,-.06,.86,.042,.07,Math.PI/2,0,0);P.c(C.metal,0,.02,.8,.09,.07,Math.PI/2,0,0).line(C.blk,-.14,.15,-.2,-.16,.55,-.28,.014);L_.g(0xffb050,-.16,.57,-.28,.024).b(0xffb050,0,.06,.205,.2,.016,.006);rg.done('turret')});
deco('boss',m=>{const rg=rig(),t=m.head.parent,T=rg(t),TL=rg(t,true),H=rg(m.head),HL=rg(m.head,true),gold=0x5a3c08;
 // Страж «Рассвета»: бронеплиты, поршни, выхлоп, эмблема восхода, предупреждающие полосы
 for(const s of[-1,1]){T.b(C.metal,s*.85,1.75,.85,.75,.9,.22,-.15,s*.45,s*.08).b(C.dk2,s*.9,2.02,.97,.5,.09,.04,-.15,s*.45,s*.08).o(C.dk2,s*1.72,2.15,0,.82,.55,.8).k(C.steel,s*2,2.72,0,.14,.55,0,0,-s*.5).k(C.steel,s*1.55,2.78,-.2,.12,.45,0,0,-s*.2);
  T.c(C.metal,s*.62,2.7,-.75,.17,1.3,-.25,0,0).c(C.rust,s*.62,3.34,-.91,.2,.18,-.25,0,0);TL.c(0xff6020,s*.62,3.43,-.933,.13,.03,-.25,0,0);
  T.path(C.blk,[[s*.6,.2,.45],[s*1.15,.55,.65],[s*1.25,1.2,.55]],.12);T.line(C.steel,s*.75,0,-.35,s*1.05,.9,-.6,.11);
  for(let i=0;i<5;i++)T.g(C.steel,s*(.5+i*.17),1.32+(i%2)*.02,1.02-i*.1,.06)}
 for(let i=0;i<7;i++){const a=-1.2+i*.4;TL.line(0xffa030,Math.sin(a)*.42,1.75+Math.cos(a)*.3,1.09,Math.sin(a)*.68,1.75+Math.cos(a)*.56,.95,.055,.02)}
 TL.t(0xff7020,0,1.2,1.21,.42,.42,0,0,0,.6);T.t(C.metal,0,1.2,1.15,.52,.52,0,0,0,1.6);for(let i=0;i<8;i++){const a=i/8*6.283;T.b(C.metal,Math.sin(a)*.58,1.2+Math.cos(a)*.58,1.14,.13,.13,.12,0,0,-a)}
 T.b(gold,0,.3,.66,1.3,.22,.06);for(let i=-3;i<4;i++)T.b(C.blk,i*.19,.3,.695,.07,.24,.012,0,0,-.6);
 H.b(C.metal,0,.36,.48,.95,.14,.3,.25).b(C.dk2,0,-.2,.42,.7,.22,.3);for(let i=-3;i<4;i++)H.b(C.blk,i*.085,-.2,.575,.035,.17,.012);for(const s of[-1,1])H.k(C.steel,s*.48,.55,0,.09,.6,0,0,-s*.55).c(C.metal,s*.56,.08,0,.18,.14,0,0,Math.PI/2);HL.g(0xff3020,.35,1.18,.1,.07);
 m.legs.forEach((l,i)=>{const k=l.userData.k,s=i?1:-1,a=rg(l),b=rg(k);a.line(C.steel,s*.3,0,-.1,s*.34,-1.1,-.15,.11).o(C.metal,0,-1.2,0,.42,.42,.42);b.b(C.dk2,0,-.55,.45,.6,.95,.14,-.06).b(gold,0,-.3,.55,.48,.09,.02,-.06).o(C.metal,0,0,.34,.3,.34,.2);for(let n=-1;n<2;n++)b.k(C.steel,n*.32,-1.32,1.05,.13,.36,1.75,0,0)});
 m.arms.forEach((ar,i)=>{const s=i?1:-1,a=rg(ar);a.line(C.steel,s*.3,-.2,-.15,s*.4,-1.45,-.05,.11).b(C.dk2,s*.45,-1.6,.1,.14,.85,.62).b(gold,s*.53,-1.4,.1,.02,.08,.5);for(const x of[-.14,.14])for(const z of[-.04,.24])a.c(C.blk,x,-2.66,.1+z-.1,.075,.45,0,0,0)});
 rg.done('boss')});

// актёр катсцены (герой): то же снаряжение
const humanPrev=makeHuman;makeHuman=function(girl){const m=humanPrev(girl);const rg=rig(),t=rg(m.t),R=zr(3);
 if(girl){t.hoop(C.red,0,.14,0,.185,.14,1.4).rags(0x120e14,R,14,-.38,.33,.33,.12,.08);t.b(C.sheet,0,.53,.13,.12,.035,.02)}
 else{t.hoop(C.leather,0,.05,0,.25,.2,1.8).b(C.brass,0,.05,.205,.08,.055,.015);for(const s of[-1,1])t.line(C.leather,s*.14,.06,.19,s*.2,.58,.13,.045,.016);t.line(C.leather,-.24,.56,.19,.22,.1,.205,.05,.016).hoop(0x300a10,0,.62,0,.11,.11,3.5);for(let i=0;i<5;i++){const k=(i+.5)/5;t.c(C.brass,lerp(-.22,.2,k),lerp(.54,.12,k),.228,.016,.07,0,0,.8)}
  t.rags(C.dk2,R,10,.02,.24,.19,.3,.08,1.6,4.7);for(const l of m.legs){const q=rg(l),k=rg(l.userData.k);q.hoop(C.leather,0,-.25,0,.13,.13,1.6);k.o(C.dk2,0,0,.1,.085,.1,.05).hoop(C.leather,0,-.3,0,.11,.11,2)}
  for(const a of m.arms){const e=rg(a.userData.e);e.hoop(C.leather,0,-.19,0,.063,.063,3)}}
 rg.done('human'+!!girl);return m};

// =====================================================================
// ОРУЖИЕ В РУКАХ
// =====================================================================
function weapons(h,own){const M_=h.models,rg=rig(),U=k=>M_[k]&&rg(M_[k]),L_=k=>rg(M_[k],true);let p;
 if(p=U('pistol')){const sl=M_.pistol.userData.slide,s=rg(sl);
  for(let i=0;i<4;i++){for(const x of[-.035,.035])s.b(C.blk,x,.095,-.04+i*.016,.004,.045,.008)}s.b(C.steel,.034,.105,.11,.004,.022,.07).b(C.steel,0,.128,.08,.03,.008,.25).b(C.blk,0,.14,-.052,.04,.018,.016).c(C.blk,0,.095,.232,.018,.014,Math.PI/2,0,0);
  p.t(C.metal,0,-.005,.055,.032,.028,0,Math.PI/2,0,1.2).b(C.steel,0,-.004,.048,.008,.03,.008,.4);for(const x of[-.031,.031]){p.b(C.wood,x,-.033,-.006,.006,.095,.05,-.25);p.g(C.brass,x*1.15,-.02,-.003,.007)}
  p.b(C.metal,0,.028,.14,.04,.022,.14).b(C.blk,0,.012,.15,.03,.012,.1).g(C.metal,0,.085,-.072,.014,.02,.014).b(C.steel,0,-.095,.014,.058,.016,.085,-.25);L_('pistol').g(0x60ff90,0,.15,.215,.006)}
 if(p=U('rifle')){for(let i=0;i<8;i++)p.b(C.steel,0,.122,-.08+i*.052,.042,.012,.024);for(let i=0;i<4;i++)for(const x of[-.028,.028])p.b(C.blk,x,.06,.37+i*.055,.006,.032,.03);
  p.c(C.metal,0,.19,.06,.036,.19,Math.PI/2,0,0).c(C.blk,0,.19,.165,.042,.03,Math.PI/2,0,0).c(C.blk,0,.19,-.045,.04,.03,Math.PI/2,0,0).b(C.metal,0,.14,.01,.025,.05,.03).b(C.metal,0,.14,.12,.025,.05,.03).c(C.steel,0,.232,.06,.012,.025,0,0,0);L_('rifle').g(0xff3040,0,.19,-.063,.024,.024,.004);
  p.c(C.metal,0,.07,.775,.028,.07,Math.PI/2,0,0).b(C.blk,0,.07,.775,.062,.008,.04).b(C.steel,0,.115,.56,.012,.07,.014).b(C.blk,0,-.012,.36,.03,.07,.045,.25).t(C.metal,0,-.015,.06,.038,.032,0,Math.PI/2,0,1.2);
  p.b(C.blk,0,.0,-.335,.062,.17,.035).line(C.metal,0,-.035,-.33,0,-.02,-.12,.022).b(C.steel,.04,.075,.02,.008,.022,.09).b(C.blk,.052,.095,-.08,.025,.015,.03);
  p.path(C.leather,[[-.045,.0,-.3],[-.06,-.13,-.06],[-.055,-.13,.24],[-.035,.02,.52]],.012,.03);p.b(0x5a0a12,0,.06,.26,.082,.085,.02);
  const mag=M_.rifle.userData.mag;if(mag&&!mag.userData.det){mag.userData.det=1;const q=rg(mag);for(let i=0;i<3;i++)q.b(C.steel,0,-.28+i*.24,0,1.14,.045,1.04);q.b(C.blk,0,-.52,.06,1.25,.11,1.12)}}
 if(p=U('shotgun')){const pump=M_.shotgun.userData.pump,q=rg(pump);for(let i=0;i<5;i++)q.b(C.blk,0,-.018,.35+i*.035,.092,.02,.012);q.b(C.metal,0,.04,.3,.07,.02,.06);
  for(let i=0;i<5;i++){p.c(C.gore2,-.052,.052,-.07+i*.052,.019,.085,0,0,0).c(C.brass,-.052,.008,-.07+i*.052,.021,.022,0,0,0)}p.b(C.leather,-.045,.04,.035,.014,.05,.29);
  p.c(C.metal,0,.08,.815,.038,.04,Math.PI/2,0,0).c(C.blk,0,.08,.84,.022,.012,Math.PI/2,0,0).g(C.brass,0,.122,.77,.012);for(let i=0;i<5;i++)p.b(C.blk,0,.115,.34+i*.07,.042,.012,.02);
  p.b(C.blk,0,-.022,-.375,.07,.15,.022,.2).t(C.metal,0,-.014,.052,.036,.03,0,Math.PI/2,0,1.2).b(C.steel,.042,.06,.08,.004,.04,.11).hoop(C.steel,0,.052,.72,.045,.04,1.6)
   .line(C.brass,.043,.095,-.04,.043,.095,.18,.004,.008);for(let i=0;i<3;i++)p.g(C.steel,.043,.03,-.04+i*.09,.01)}
 if(p=U('knife')){p.b(C.blk,0,0,-.075,.052,.07,.02).g(C.steel,0,0,-.09,.022).b(C.metal,0,.045,.08,.028,.02,.04).b(C.metal,0,-.045,.085,.028,.02,.05);for(let i=0;i<5;i++)p.hoop(C.leather,0,0,-.05+i*.024,.001,.001,1).b(C.leather,0,0,-.048+i*.024,.052,.067,.009);
  p.b(C.edge,0,-.03,.23,.017,.008,.28).b(C.metal,0,.012,.23,.018,.014,.2);for(let i=0;i<5;i++)p.k(C.edge,0,.045,.13+i*.038,.007,.028,-.6,0,0);p.g(C.gore2,0,-.012,.33,.01,.022,.05).b(C.gore2,0,-.048,.3,.007,.035,.007)}
 if(p=U('katana')){const g=L_('katana');for(let i=0;i<8;i++){const k=i/8,y=k*k*.11,z=.17+i*.14;p.b(C.steel,0,y+.016-k*.004,z,.017,.012,.145,-k*.22).b(C.edge,0,y-.024+k*.006,z,.017,.01,.145,-k*.22);g.b(0xd01828,0,y+.002,z,.016,.0045,.13,-k*.22)}
  for(let i=0;i<6;i++)for(const s of[-1,1])p.g(C.sheet,s*.022,0,-.22+i*.056,.006,.016,.016);p.b(C.brass,0,0,.125,.03,.07,.028).c(C.brass,0,0,-.255,.033,.035,Math.PI/2,0,0).t(C.blk,0,0,.1,.066,.066,0,0,0,1.6);
  p.path(0x7a0c14,[[0,-.02,-.26],[.012,-.11,-.29],[-.008,-.2,-.27]],.011).g(0x9a1420,-.008,-.22,-.27,.022,.03,.022)}
 if(p=U('axe')){for(let i=0;i<5;i++)p.b(C.leather,0,0,-.13+i*.036,.072,.082,.018);p.b(C.metal,0,0,-.262,.08,.09,.03).b(C.steel,0,0,.6,.075,.1,.12);for(const z of[.5,.7])p.b(C.blk,0,0,z,.062,.075,.03);
  p.b(C.edge,0,.285,.6,.022,.02,.36).k(C.edge,0,.255,.44,.012,.1,-1.1,0,0,.04).k(C.edge,0,.255,.76,.012,.1,1.1,0,0,.04).k(C.metal,0,-.18,.6,.03,.17,Math.PI,0,0,.05).k(C.steel,0,0,.72,.022,.11,Math.PI/2,0,0);
  p.g(C.rust,.028,.12,.56,.004,.05,.06).g(C.gore2,.022,.24,.65,.008,.03,.08).b(C.gore2,.02,.17,.69,.004,.1,.014).g(C.gore,-.022,.23,.53,.008,.035,.06);for(const x of[-.03,.03])p.g(C.brass,x,.0,.6,.014);L_('axe').t(0xc02030,.027,.14,.6,.03,.03,0,Math.PI/2,0,.6)}
 if(p=U('crossbow')){for(const s of[-1,1]){p.line(C.sheet,s*.325,.04,.19,0,.075,.05,.006).c(C.steel,s*.32,.04,.19,.03,.03,0,0,0).line(C.wood,s*.04,.02,.36,s*.3,.02,.24,.024)}
  p.t(C.steel,0,.02,.44,.06,.05,0,0,0,1.2).b(C.blk,0,-.035,-.21,.06,.14,.1).b(C.metal,0,.05,.05,.03,.03,.07).c(C.metal,0,.14,.0,.024,.13,Math.PI/2,0,0).b(C.blk,0,.095,.0,.018,.06,.03);
  p.k(C.edge,0,.066,.44,.02,.07,Math.PI/2,0,0).b(C.gore2,0,.078,.07,.004,.03,.05).b(C.gore2,0,.066,.07,.035,.004,.05);for(let i=0;i<3;i++)p.line(C.wood,.048,-.03+i*.028,-.08,.048,-.03+i*.028,.2,.009).b(C.gore2,.048,-.03+i*.028,-.085,.006,.02,.035);p.b(C.leather,.048,-.0,.07,.012,.09,.02);L_('crossbow').g(0x60d0ff,0,.14,-.068,.016,.016,.003)}
 rg.done('wp',false);if(own)for(const k in M_)M_[k].traverse(o=>{if(o.userData.det&&o.isMesh&&(o.material===SM||o.material===GL))o.userData.noflash=true})}

// =====================================================================
// ГЕРОЙ
// =====================================================================
function dressHero(h){const rg=rig(),t=rg(h.t),tl=rg(h.t,true),hd=rg(h.head),hl=rg(h.head,true),R=zr(2024),V=0x141a20,V2=0x1c242c,SC=0x7a0c16;
 // разгрузка и воротник
 t.b(V,0,.34,.185,.36,.24,.055).b(V2,-.09,.41,.218,.12,.07,.02).b(C.red,-.09,.41,.231,.05,.014,.004).b(C.red,-.09,.41,.231,.014,.05,.004);
 for(let i=0;i<3;i++){const x=-.115+i*.115;t.b(V2,x,.22,.222,.092,.12,.05).b(C.blk,x,.278,.226,.098,.026,.058).g(C.brass,x,.25,.252,.009)}
 t.b(V,0,.36,-.175,.38,.3,.05);for(const s of[-1,1]){t.line(V,s*.14,.45,.2,s*.19,.66,.05,.085,.03).line(V,s*.19,.66,.05,s*.14,.5,-.19,.085,.03).b(V2,s*.215,.24,0,.035,.14,.27)}
 // патронташ через грудь
 t.line(C.leather,-.27,.57,.17,.23,.08,.215,.052,.018);for(let i=0;i<7;i++){const k=(i+.6)/8,x=lerp(-.27,.23,k),y=lerp(.57,.08,k),z=lerp(.212,.262,Math.sin(k*3.14));t.c(C.brass,x,y,z,.013,.062,0,0,.8);t.c(C.gore2,x+.022,y+.021,z,.014,.02,0,0,.8)}
 // наплечник и рваный красный шарф
 t.o(C.metal,-.33,.55,0,.13,.085,.14).o(V2,-.355,.49,0,.11,.05,.125).g(C.steel,-.34,.61,.07,.018).g(C.steel,-.37,.6,-.04,.018).b(C.red,-.425,.55,0,.012,.03,.13,0,0,.4);
 t.t(SC,0,.63,.01,.115,.1,Math.PI/2,0,0,3).t(SC,0,.595,.02,.14,.12,Math.PI/2+.2,0,0,2.4).line(SC,.08,.6,.13,.13,.43,.228,.07,.015).k(SC,.14,.39,.228,.04,.09,Math.PI,0,.3,.01).rags(SC,R,4,.6,.12,.17,.34,.07,2.6,3.7);
 // рюкзак: карманы, скатка, колбы антидота, фляга
 t.b(C.olive,0,.35,-.29,.33,.36,.14).b(V2,0,.24,-.37,.23,.14,.06).b(C.blk,0,.315,-.375,.25,.03,.07).c(0x241a10,0,.585,-.28,.068,.44,0,0,Math.PI/2);for(const s of[-1,1]){t.hoop(C.leather,s*.13,.585,-.28,.001,.001).line(C.leather,s*.13,.655,-.3,s*.13,.52,-.37,.028,.014).line(C.leather,s*.13,.52,-.37,s*.13,.2,-.37,.028,.012)}
 for(let i=0;i<3;i++){const x=-.07+i*.07;tl.c(i===1?0x40ffb0:0x20c088,x,.4,-.372,.018,.085,0,0,0);t.c(C.steel,x,.452,-.372,.022,.022,0,0,0).c(C.steel,x,.352,-.372,.022,.018,0,0,0)}t.b(C.leather,0,.4,-.385,.23,.018,.012);
 t.o(0x2a3428,.23,.14,-.19,.065,.085,.045).c(C.steel,.23,.235,-.19,.022,.025,0,0,0);
 // ремень, подсумки, полы куртки
 t.hoop(C.leather,0,.045,0,.242,.186,1.7).b(C.brass,0,.045,.188,.08,.058,.016).b(C.blk,0,.045,.198,.045,.032,.006);for(const x of[-.16,.16])t.b(V2,x,-.005,.19,.085,.11,.05).b(C.blk,x,.045,.195,.09,.022,.055);
 t.rags(0x0c1014,R,11,.03,.25,.195,.27,.1,1.4,4.9).rags(0x0c1014,R,4,.0,.26,.2,.14,.07,.6,1.3).rags(0x0c1014,R,4,.0,.26,.2,.14,.07,5,5.7);
 // голова: лицо, маска на шее, уши, пряди, серьга-жетон
 for(const s of[-1,1]){hd.g(C.blk,s*.158,.02,0,.025,.045,.03).b(C.blk,s*.064,.082,.168,.07,.018,.025,0,0,-s*.18).b(0xd8d8d8,s*.058,.046,.172,.032,.012,.008)}
 hd.k(C.blk,0,.01,.182,.02,.05,.3,0,0).line(C.gore2,.075,.04,.172,.105,-.04,.15,.008,.004).b(C.dk2,0,-.085,.135,.13,.05,.05);
 for(let i=0;i<9;i++){const a=1.9+i/8*2.5;hd.k(C.hair,Math.sin(a)*.17,-.02-R()*.04,Math.cos(a)*.17,.035,.11+R()*.07,Math.PI+(R()-.5)*.4,0,Math.sin(a)*.3,.02)}
 for(let i=0;i<5;i++)hd.k(C.hair,-.1+i*.05,.17-(i%2)*.02,.155,.03,.1,Math.PI-.55,0,(i-2)*.22+.25,.012);
 hd.g(C.blk,0,.07,-.19,.04,.035,.03);
 // руки: нашивки, ремни, наручи, бинт, часы, пальцы
 h.arm.forEach((a,i)=>{const s=i?1:-1,u=rg(a.u),f=rg(a.f),w=rg(a.h);
  u.o(0x0e1216,0,-.02,0,.1,.085,.1).hoop(C.leather,0,-.2,0,.086,.086,2).b(V2,s*.083,-.14,0,.02,.11,.09).b(C.red,s*.096,-.12,0,.006,.022,.07).rags(0x0c1014,R,6,-.27,.08,.08,.07,.035);
  if(i===0){f.o(V2,0,-.11,0,.074,.11,.078).hoop(C.leather,0,-.06,0,.072,.072,2.4).hoop(C.leather,0,-.17,0,.074,.074,2.4).b(C.steel,0,-.12,-.076,.05,.12,.014)}
  else{for(let k=0;k<4;k++)f.hoop(k===2?C.gore2:C.coat,0,-.07-k*.032,0,.065,.065,2.6);f.hoop(C.blk,0,-.245,0,.075,.075,3);rg(a.f,true).b(0x50ffc0,.078,-.245,0,.006,.026,.038)}
  for(let k=-1;k<2;k++)w.b(C.blk,k*.03,-.085,.008,.024,.055,.04,-.25);w.b(C.steel,0,-.035,-.045,.085,.03,.014)});
 // ноги: кобура, ножны, наколенники, шнуровка, подошвы
 h.legs.forEach((l,i)=>{const s=i?1:-1,q=rg(l),k=rg(l.userData.k),f=rg(l.userData.f);
  q.hoop(C.leather,0,-.14,0,.13,.13,1.5).hoop(C.leather,0,-.29,0,.124,.124,1.5);
  if(i){q.b(C.blk,.142,-.23,0,.06,.2,.13).b(C.metal,.148,-.1,-.02,.045,.09,.07,-.25).b(C.leather,.175,-.16,0,.012,.03,.14)}
  else{q.b(V2,-.142,-.24,.0,.055,.15,.12).b(C.blk,-.172,-.19,0,.012,.03,.125).g(C.brass,-.18,-.2,0,.009);k.b(C.blk,-.11,-.2,0,.035,.2,.06).b(C.wood,-.112,-.07,0,.028,.09,.035).g(C.steel,-.112,-.02,0,.02)}
  k.o(V2,0,-.01,.11,.085,.095,.05).b(C.metal,0,-.005,.158,.06,.07,.012).hoop(C.blk,0,-.03,0,.112,.112,1.6).rags(C.blk,R,5,-.27,.102,.102,.07,.04);
  f.hoop(C.dk2,0,.1,0,.107,.107,1.8).hoop(C.leather,0,.03,0,.104,.104,1.4).b(0x1a1410,0,-.112,.075,.235,.036,.4).o(C.dk2,0,-.055,.2,.09,.055,.07);for(let n=0;n<3;n++)f.b(C.coat,0,.05-n*.028,.1+n*.012,.07,.008,.012,0,0,n%2?.3:-.3)});
 rg.done('hero',true);
 halo(h.head,0xa0e8ff,.058,.046,.186,.055)}

const heroPrev=makeHero;makeHero=function(){const h=heroPrev();weapons(h);return h};
weapons(hero,true);dressHero(hero);
})();
