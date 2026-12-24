// Мини-боссы «Чистых»: у каждого своё раскрытие территории (камера, поза, заставка) и своё убранство.
(()=>{
const TAU=Math.PI*2,KS=['lynx','kai','inga','gromov','mark','sablin'];
const up=(u,a,b)=>sm01(clamp((u-a)/(b-a),0,1));

// ---- общая геометрия (создаётся один раз) ----
const boxG=cube,planeG=new THREE.PlaneGeometry(1,1),flatG=new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2),
 ringG=new THREE.TorusGeometry(1,.012,4,56),thickG=new THREE.TorusGeometry(1,.06,5,40),discG=new THREE.CircleGeometry(1,32),
 pyrG=new THREE.ConeGeometry(.7,1,4).translate(0,.5,0),coneG=new THREE.CylinderGeometry(.12,1,1,18,1,true).translate(0,-.5,0),
 pipeG=new THREE.CylinderGeometry(1,1,1,10).translate(0,.5,0),petalG=new THREE.CircleGeometry(.09,5),
 ribG=new THREE.TorusGeometry(1,.028,5,20,Math.PI*.62),heartG=new THREE.SphereGeometry(1,16,12),tipG=new THREE.ConeGeometry(1,1,16),
 bandG=new THREE.CylinderGeometry(1,1,1,40,1,true),dmy=new THREE.Object3D(),V=new V3,T=new V3;
const tex=(w,h,draw)=>{let t;return()=>{if(!t){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);t=new THREE.CanvasTexture(c)}return t}};
const hazard=tex(256,32,(x,w,h)=>{x.fillStyle='#d8e83a';x.fillRect(0,0,w,h);x.fillStyle='#10140a';for(let i=-32;i<w;i+=32){x.beginPath();x.moveTo(i,h);x.lineTo(i+16,h);x.lineTo(i+48,0);x.lineTo(i+32,0);x.fill()}});
const veins=tex(512,512,(x,w)=>{x.translate(256,256);x.strokeStyle='#ff3450';x.lineCap='round';for(let i=0;i<14;i++){let an=i/14*TAU,px=0,py=0;for(let j=0;j<8;j++){const nx=px+Math.cos(an)*31,ny=py+Math.sin(an)*31;x.lineWidth=11-j*1.25;x.beginPath();x.moveTo(px,py);x.lineTo(nx,ny);x.stroke();if(j%2){x.lineWidth=Math.max(1,6-j*.7);x.beginPath();x.moveTo(nx,ny);x.lineTo(nx+Math.cos(an+1)*30,ny+Math.sin(an+1)*30);x.stroke()}px=nx;py=ny;an+=Math.sin(i*7+j*3)*.55}}});
const keys=tex(512,512,(x)=>{x.translate(256,256);for(let i=0;i<48;i++){const a0=i/48*TAU,a1=a0+TAU/48*.9;x.fillStyle=i%2?'#e8d8f4':'#b890d0';x.beginPath();x.arc(0,0,250,a0,a1);x.arc(0,0,170,a1,a0,true);x.fill();if(i%7!==2&&i%7!==6){x.fillStyle='#14041c';x.beginPath();x.arc(0,0,216,a1-.03,a1+.06);x.arc(0,0,170,a1+.06,a1-.03,true);x.fill()}}});

// ---- мелкие строители: материалы кладутся в список и потом освобождаются ----
function kit(bag){const mat_=(c,op=1,o={})=>{const m=new THREE.MeshBasicMaterial({color:c,fog:false,transparent:op<1||!!o.map||!!o.blending,opacity:op,depthWrite:op>=1&&!o.map&&!o.blending,side:THREE.DoubleSide,...o});bag.push(m);return m};
 const add=(par,g,m,x=0,y=0,z=0,sx=1,sy=sx,sz=sx)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.scale.set(sx,sy,sz);q.userData.noflash=true;par.add(q);return q};
 const many=(par,g,m,n)=>{const q=new THREE.InstancedMesh(g,m,n);q.frustumCulled=false;q.userData.noflash=true;bag.push(q);par.add(q);return q};
 const glowS=(par,s,color,op,x,y,z)=>{const p=glow(s,{color,opacity:op});p.position.set(x,y,z);par.add(p);bag.push(p.material);return p};
 const lit=(c,op)=>mat_(c,op,{blending:THREE.AdditiveBlending});
 return{mat_,add,many,glowS,lit}}
const put=(m,i,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0)=>{dmy.position.set(x,y,z);dmy.scale.set(sx,sy,sz);dmy.rotation.set(rx,ry,rz);dmy.updateMatrix();m.setMatrixAt(i,dmy.matrix)};
const done=m=>m.instanceMatrix.needsUpdate=true;

// ---- экранные заставки ----
const css=document.createElement('style');css.textContent=`
body.mdc #hud,body.mdc #hud *,body.mdc #nums,body.mdc #msg,body.mdc #card,body.mdc #bintro{visibility:hidden!important}
#mdfx,#mdttl{position:fixed;pointer-events:none}#mdfx{inset:0;z-index:13;overflow:hidden}#mdfx[hidden],#mdttl[hidden]{display:none}#mdfx i{position:absolute;display:block}
#mdttl{z-index:14;left:0;right:0;bottom:17%;text-align:center;color:#fff;text-shadow:0 0 18px var(--c),0 4px 0 #000}
#mdttl small{display:block;font-size:11px;letter-spacing:.4em;text-transform:uppercase;color:var(--c)}#mdttl b{display:block;font-size:clamp(26px,8vw,44px);text-transform:uppercase}
#mdttl[data-k=lynx] b{font-weight:300;letter-spacing:.34em;animation:mdq 2s both}@keyframes mdq{0%,30%{opacity:0;letter-spacing:.9em}100%{opacity:1}}
#mdttl[data-k=kai]{bottom:auto;top:14%;right:6%;left:auto;writing-mode:vertical-rl}#mdttl[data-k=kai] b{font-family:serif;font-size:34px;border-right:3px solid var(--c);padding:0 8px;animation:mdcut .25s 1.65s both}@keyframes mdcut{from{clip-path:inset(0 0 100% 0)}to{clip-path:inset(0)}}
#mdttl[data-k=inga]{bottom:13%}#mdttl[data-k=inga] b{color:#10140a;text-shadow:none;background:repeating-linear-gradient(-45deg,#d8e83a 0 18px,#a8c020 18px 36px);padding:4px 0;animation:mdside .5s .5s both}@keyframes mdside{from{translate:-110% 0}to{translate:0}}
#mdttl[data-k=gromov] b{font-family:monospace;font-weight:900;border:4px double var(--c);display:inline-block;padding:2px 14px;rotate:-4deg;animation:mdst .28s .9s both}@keyframes mdst{from{opacity:0;scale:3}to{opacity:1;scale:1}}
#mdttl[data-k=mark]{bottom:auto;top:12%}#mdttl[data-k=mark] b{font-family:serif;font-style:italic;font-weight:400;animation:mdfade 1.6s .4s both}@keyframes mdfade{from{opacity:0;translate:0 14px}to{opacity:1;translate:0}}
#mdttl[data-k=sablin] b{animation:mdbeat .76s .2s infinite}@keyframes mdbeat{0%,30%,100%{scale:1}8%{scale:1.22}18%{scale:1.04}24%{scale:1.14}}`;
document.head.append(css);
const el=(id,h='')=>{const e=document.createElement('div');e.id=id;e.hidden=true;e.innerHTML=h;document.body.append(e);return e};
const fx=el('mdfx','<i></i><i></i><i></i><i></i>'),ttl=el('mdttl','<small>Расширение территории</small><b></b>'),I=[...fx.children];
const css_=(i,s)=>I[i].style.cssText=s;

// ================= РАСКРЫТИЯ =================
// у каждого: make() строит, run(u,dt) двигает предметы, позу, камеру и экран
const arms=(h,l,r)=>{ik(h.arm[0],l[0],l[1],l[2],-1);ik(h.arm[1],r[0],r[1],r[2],1);if(h.held)h.held.position.copy(h.arm[1].h.position)};
// камера в координатах врага: +z — в сторону героя
function shot(A,x,y,z,lx,ly,lz,fov){const s=Math.sin(A.yaw),c=Math.cos(A.yaw),p=A.p;A.eye.set(p.x+x*c+z*s,y,p.z-x*s+z*c);A.look.set(p.x+lx*c+lz*s,ly,p.z-lx*s+lz*c);A.fov=fov}

const OPEN={
// Рысь: тишина и оптический прицел. Сходится диафрагма, из пола лезут клинья, гасящие звук.
lynx:{make(K,g,A){const dark=K.mat_(0x06120f),edge=K.mat_(0x8affd8,.5),red=K.lit(0xff2030,.9);A.w=K.many(g,pyrG,dark,64);A.r=[0,1,2,3].map(i=>K.add(g,ringG,edge,0,1.2,1+i*1.1,1.4-i*.25));
  A.laser=K.add(g,boxG,red,0,1.05,0,.012,.012,.01);A.dot=K.glowS(g,.5,0xff2030,1,0,1.1,0);
  css_(0,'left:50%;top:50%;width:300vmax;height:300vmax;translate:-50% -50%;border-radius:50%;box-shadow:0 0 0 200vmax #000e;border:2px solid #8affd8');css_(1,'left:0;right:0;top:50%;height:1px;background:#8affd8aa');css_(2,'top:0;bottom:0;left:50%;width:1px;background:#8affd8aa')},
 run(u,A,h,m){for(let i=0;i<64;i++){const row=i>>4,an=(i%16)/16*TAU+row*.2,r=3.4+row*1.7,k=up(u,.18+row*.13,.34+row*.13);put(A.w,i,Math.sin(an)*r,-.02,Math.cos(an)*r,.5,.01+k*(.7+row*.35),.5,0,an+.785)}done(A.w);
  const aim=up(u,.45,.62);A.r.forEach((r,i)=>{r.rotation.z=u*(i%2?3:-3);r.scale.setScalar((1.6-i*.27)*(1.8-aim)*up(u,.4+i*.04,.55+i*.04)+.001)});
  const len=up(u,.55,.68)*A.dist;A.laser.scale.z=len+.01;A.laser.position.z=.6+len/2;A.dot.position.z=.6+len;A.dot.visible=A.laser.visible=u>.55;
  h.b.position.y-=.28*up(u,.05,.3);arms(h,[.05,.18,.55],[.2,.24,.3]);
  if(u<.45)shot(A,.5-u*.4,A.hy-.2,3.8-u*2.8,0,A.hy-.35,0,31-u*8);else{const k=up(u,.45,.9);shot(A,-.7,1.6+k*.7,-1.6-k*2.2,0,.9,A.dist*.6,62-k*14)}
  const s=u<.45?150-up(u,0,.3)*104:46+up(u,.45,.55)*26+up(u,.9,1)*200;I[0].style.width=I[0].style.height=s+'vmin';I[1].style.opacity=I[2].style.opacity=u>.3?1:0}},
// Кай: время замирает, лепестки висят в воздухе, один горизонтальный разрез.
kai:{make(K,g,A){const red=K.mat_(0x8a1c28),dark=K.mat_(0x0a0e1a),pale=K.mat_(0xdfe8ff),white=K.lit(0xffffff,.95);const t=A.tor=new THREE.Group();g.add(t);for(const s of[-1,1]){K.add(t,boxG,red,s*2.1,2,0,.32,4,.32);K.add(t,boxG,dark,s*2.1,.2,0,.5,.4,.5)}K.add(t,boxG,red,0,3.35,0,5,.22,.24);K.add(t,boxG,dark,0,4.15,0,6,.34,.4);t.position.z=-2.6;
  A.moon=K.add(g,discG,pale,0,0,-7,2.6);K.glowS(A.moon,3.2,0x7ab0ff,.55,0,0,-.05);A.p_=K.many(g,petalG,K.mat_(0xbcd4ff),90);A.seed=Array.from({length:90},()=>[rnd(5.5,-5.5),rnd(3.6,.15),rnd(5,-3),rnd(TAU)]);
  A.cut=K.add(g,boxG,white,0,1.15,.7,.01,.035,.02);A.wave=K.add(g,thickG,white,0,1.15,0,.01);A.wave.rotation.x=Math.PI/2;
  css_(0,'left:0;right:0;top:0;height:50%;background:#000b;transform:translateY(-101%)');css_(1,'left:0;right:0;bottom:0;height:50%;background:#000b;transform:translateY(101%)');css_(2,'left:-10%;width:120%;top:50%;height:4px;background:#fff;box-shadow:0 0 24px 6px #7ab0ff;rotate:-9deg;scale:0 1')},
 run(u,A,h,m){const c=up(u,.7,.78),after=up(u,.76,1);A.tor.position.y=-4.6+up(u,0,.4)*4.6;A.moon.position.y=1+up(u,0,.6)*5;
  A.seed.forEach(([x,y,z,r],i)=>{const d=after*after;put(A.p_,i,x+d*Math.sin(r)*3,Math.max(.05,y+(1-up(u,0,.3))*2.5-d*y*1.3),z+d*Math.cos(r)*3,1,1,1,r+d*6,r*2+d*4,r)});done(A.p_);
  A.cut.scale.x=.01+c*16;A.cut.scale.y=.05*(1-after)+.005;A.cut.visible=u>.7;A.wave.scale.setScalar(.01+after*12);A.wave.visible=u>.76;
  h.b.position.y-=.22*(1-after*.6);m.rotation.y+=-.45*(1-c);if(u<.7)arms(h,[-.22,.02,.2],[-.18,.08,.32]);else arms(h,[-.3,.05,.1],[-.2+c*.85,.32,.45-c*.3]);
  if(u<.45)shot(A,5.2-u*1.6,.8,2.2,0,1.5,-.3,42);else if(u<.7){const k=up(u,.45,.7);shot(A,.8-k*.3,A.hy-.2,3.4-k,0,A.hy-.35,0,36-k*6)}else shot(A,0,1.3+after*1.4,4.2+after*3.4,0,1.5,-1,58);
  const bar=up(u,.02,.2)*(1-up(u,.72,.8));I[0].style.transform=`translateY(${-101+bar*31}%)`;I[1].style.transform=`translateY(${101-bar*31}%)`;I[2].style.scale=`${up(u,.69,.73)} ${1-after}`}},
// Инга: карантин. Сверху падают шторы, ползёт газ, над всем встаёт крест.
inga:{make(K,g,A){const sheet=K.mat_(0xb8d8a0,.5),rail=K.mat_(0x1c2c10),green=K.mat_(0xa8ff60),red=K.mat_(0xff3040);A.c=[];for(let i=0;i<14;i++){const an=i/14*TAU,q=new THREE.Group();q.position.set(Math.sin(an)*4.6,14,Math.cos(an)*4.6);q.rotation.y=an;K.add(q,planeG,sheet,0,0,0,1.9,3.6,1);K.add(q,boxG,rail,0,1.85,0,2,.1,.1);K.add(q,boxG,green,0,-1.2,0,1.9,.09,.02);g.add(q);A.c.push(q)}
  const x=A.x=new THREE.Group();K.add(x,boxG,green,0,0,0,1.8,.55,.3);K.add(x,boxG,green,0,0,0,.55,1.8,.3);K.add(x,thickG,red,0,0,0,1.35);x.position.set(0,4.6,-1);g.add(x);
  A.gas=Array.from({length:16},(_,i)=>K.glowS(g,.1,0x6aa030,.34,0,.3,0));
  const band='left:-10%;width:120%;height:26px;background:repeating-linear-gradient(-45deg,#d8e83a 0 16px,#10140a 16px 32px);';css_(0,band+'top:9%;rotate:-5deg');css_(1,band+'bottom:8%;rotate:4deg');css_(2,'inset:0;background:radial-gradient(circle,#0000 40%,#5a9020cc)')},
 run(u,A,h,m){A.c.forEach((q,i)=>{const k=clamp((u-.1-((i*5)%14)*.033)*5,0,1);q.position.y=14-k*k*12.1;q.visible=k>0;q.rotation.z=k>=1?Math.sin(u*22+i)*.03*(1-u):0});
  A.x.scale.setScalar(.01+up(u,.55,.75)*(1+Math.sin(u*30)*.04));A.x.rotation.y=(1-up(u,.55,.85))*TAU;
  A.gas.forEach((s,i)=>{const an=i/16*TAU+u*1.4,r=.4+up(u,.25,1)*(2.4+i%3*1.2);s.position.set(Math.sin(an)*r,.3+(i%4)*.18,Math.cos(an)*r);s.scale.setScalar(.2+up(u,.25,.9)*1.9)});
  m.position.y=A.y+up(u,.4,.7)*.25;const k=up(u,.1,.5);arms(h,[-.55*k,.2+.45*k,.2],[.25*k,.15+.75*k,.25]);h.head.rotation.x=.25*(1-up(u,.6,.8));
  const d=up(u,0,.75);if(u<.75){const an=2.4*(1-d);shot(A,Math.sin(an)*(.8+d*3.4),10-d*7.4,Math.cos(an)*(.8+d*3.4),0,1.4,0,52)}else{const k2=up(u,.75,1);shot(A,0,2.6-k2*1.2,4.2-k2,0,1.4+k2*.5,0,52+k2*8)}
  I[0].style.translate=`${(1-up(u,.05,.2))*-110}% 0`;I[1].style.translate=`${(1-up(u,.1,.25))*110}% 0`;I[2].style.opacity=up(u,.3,.8)}},
// Громов: рубеж. Три волны мешков из земли, знамя, прожекторы, сигнальные ракеты.
gromov:{make(K,g,A){A.bags=K.many(g,boxG,K.mat_(0x6a5430),90);A.top=K.many(g,boxG,K.mat_(0x8a7044),90);const steel=K.mat_(0x1a1208),flag=K.mat_(0xd87820),gold=K.mat_(0xffe0a0),beam=K.lit(0xffd080,.2);
  const f=A.f=new THREE.Group();K.add(f,boxG,steel,0,2,0,.11,4.4,.11);A.cloth=[0,1,2,3].map(i=>K.add(f,boxG,flag,.3+i*.42,3.6,0,.42,1.05,.04));K.add(f,thickG,gold,1.05,3.6,.05,.28);K.add(f,boxG,gold,0,4.3,0,.22,.22,.22);f.position.set(-1.1,8,-.6);g.add(f);
  A.sl=[-1,1].map(s=>{const q=new THREE.Group();q.position.set(s*5,.2,-3);K.add(q,boxG,steel,0,0,0,.8,.5,.8);const b=K.add(q,coneG,beam,0,.2,0,1.3,13,1.3);b.rotation.x=Math.PI;g.add(q);return q});
  A.fl=[-1,0,1].map(i=>K.glowS(g,.01,0xff7020,1,i*3,0,-5));
  css_(0,'inset:0;background:radial-gradient(circle at 50% 60%,#0000 38%,#3a1c04d0)');css_(1,'left:0;right:0;top:0;height:9vh;background:#000');css_(2,'left:0;right:0;bottom:0;height:9vh;background:#000')},
 run(u,A,h,m){let n=0;for(let w=0;w<3;w++){const k=up(u,.22+w*.2,.3+w*.2),r=2.7+w*1.7,cnt=30;for(let i=0;i<cnt;i++,n++){const an=i/cnt*TAU,gap=Math.abs(Math.atan2(Math.sin(an),Math.cos(an)))<.42,s=gap?0:1,y=-1.1+k*1.34+Math.sin(k*Math.PI)*.25;put(A.bags,n,Math.sin(an)*r,y,Math.cos(an)*r,.62*s,.42*s,.45*s,0,an);put(A.top,n,Math.sin(an+.09)*r,y+.42,Math.cos(an+.09)*r,.52*s,.34*s,.4*s,0,an+.09)}
    if(k>0&&A.wave<=w){A.wave=w+1;S.shake=.8;SFX.slam?.();for(let i=0;i<6;i++){const an=i/6*TAU;burst(V.set(A.p.x+Math.sin(an)*r,.15,A.p.z+Math.cos(an)*r),4,0x8a6a3a,3,.14)}}}done(A.bags);done(A.top);
  const fk=up(u,.06,.2);A.f.position.y=8*(1-fk*fk);A.cloth.forEach((c,i)=>c.position.z=Math.sin(u*24-i*1.1)*.06*(i+1));
  A.sl.forEach((q,i)=>{const s=i?1:-1;q.rotation.z=s*(.75-up(u,.3,.9)*1.15)+Math.sin(u*7+i)*.08;q.visible=u>.3});
  A.fl.forEach((s,i)=>{const k=up(u,.6+i*.07,.95);s.position.y=k*9;s.scale.setScalar(k>0?1.1+Math.sin(u*60+i)*.3:.01)});
  h.b.position.y-=.14*up(u,.18,.24)*(1-up(u,.3,.4));const k=up(u,.35,.55);arms(h,[-.2,.1,.2],[.18,.2+k*.72,.3-k*.15]);h.head.rotation.x=-.2*k;
  if(u<.22){shot(A,-3,.4,2.4,-.2,2,0,52)}else{const k2=up(u,.22,1);shot(A,3.6-k2*2.6,1.2+k2*k2*2.8,2.6+k2*4.8,0,1.6,0,52+k2*8)}
  I[1].style.translate=`0 ${(up(u,0,.12)-1)*100}%`;I[2].style.translate=`0 ${(1-up(u,0,.12))*100}%`;I[0].style.opacity=up(u,0,.3)}},
// Марк: занавес, луч на дирижёра, орган растёт по нотам, клавиши под ногами.
mark:{make(K,g,A){const pipe=K.mat_(0x4a2262),cap_=K.mat_(0xb888d0),stick=K.mat_(0xffffff),beam=K.lit(0xe070ff,.15);A.pipes=Array.from({length:17},(_,i)=>{const j=i-8,q=new THREE.Group();q.position.set(j*.56,0,-3.2+Math.abs(j)*.16);K.add(q,pipeG,pipe,0,0,0,.2,1,.2);K.add(q,boxG,cap_,0,.02,.2,.26,.12,.04);g.add(q);return q});
  A.keys=K.add(g,flatG,K.mat_(0xffffff,.85,{map:keys()}),0,.14,0,.01,1,.01);A.spot=K.add(g,coneG,beam,0,9,0,2.3,9,2.3);
  A.baton=K.add(g,boxG,stick,0,1.3,.4,.02,.02,.7);A.notes=K.many(g,petalG,cap_,36);
  const cur='top:0;bottom:0;width:52%;background:repeating-linear-gradient(90deg,#1a0222 0 16px,#5a1270 30px,#1a0222 46px);';css_(0,cur+'left:0;border-right:3px solid #e070ff');css_(1,cur+'right:0;border-left:3px solid #e070ff');css_(2,'inset:0;background:radial-gradient(ellipse 46% 40% at 50% 48%,#0000 40%,#08000cee)')},
 run(u,A,h,m){A.pipes.forEach((q,i)=>{const k=up(u,.22+i*.026,.34+i*.026);q.scale.y=.01+k*(2.2+Math.abs(Math.sin((i-8)*.55))*3.2+(i%2)*.4)});
  const kk=up(u,.3,.85);A.keys.scale.set(.01+kk*5.5,1,.01+kk*5.5);A.keys.rotation.y=u*.8;A.spot.visible=u>.16;
  const beat=Math.sin(u*TAU*4.2),sw=up(u,.2,.35),rx=.22+Math.sin(u*TAU*2.1)*.22*sw,ry=.3+beat*.22*sw;arms(h,[-.42*sw,.2+Math.max(0,-beat)*.25*sw,.3],[rx,ry,.42]);h.head.rotation.x=beat*.08;
  A.baton.position.set(rx*1.2,A.y+.95+ry*.8,.75);A.baton.rotation.set(-.6-beat*.6,rx,0);
  for(let i=0;i<36;i++){const an=i*.7+u*4,r=1.3+(i%5)*.55,k=up(u,.35+i*.012,.55+i*.012);put(A.notes,i,Math.sin(an)*r,.4+((i*.37+u*2.5)%3.4),Math.cos(an)*r,k,k*.75,k,0,an,.5)}done(A.notes);
  if(u<.8){const k2=up(u,.12,.8);shot(A,0,.8+k2*.7,9.5-k2*4,0,2,-1,46)}else{const k2=up(u,.8,1);shot(A,0,1.5+k2*2,5.5+k2*3,0,2,-1,46+k2*16)}
  const open=up(u,.08,.34),x=(open*101);I[0].style.translate=`${-x}% 0`;I[1].style.translate=`${x}% 0`;I[2].style.opacity=up(u,.1,.3)*(1-up(u,.75,.95))}},
// Саблин: второе сердце. Вены ползут по полу толчками, рёбра смыкаются клеткой.
sablin:{make(K,g,A){const meat=K.mat_(0xc8142c),dark=K.mat_(0x5a0612),bone=K.mat_(0x8a6460),glowM=K.lit(0xff4860,.3);
  const ht=A.ht=new THREE.Group();for(const s of[-1,1])K.add(ht,heartG,meat,s*.62,.25,0,.85,1,.75);const tip=K.add(ht,tipG,meat,0,-.85,0,1.3,1.7,.7);tip.rotation.x=Math.PI;
  for(const[x,y,rz]of[[-.5,1.3,.4],[.15,1.45,-.15],[.85,1.1,-.8]]){const t=K.add(ht,pipeG,dark,x,y-.3,0,.2,.9,.2);t.rotation.z=rz}A.halo=K.add(ht,heartG,glowM,0,0,0,1.8);ht.position.set(0,3.6,-2.6);g.add(ht);
  A.ribs=[];for(const s of[-1,1])for(let i=0;i<5;i++){const p=new THREE.Group();p.position.set(s*4.4,.1,-3.6+i*.85);const r=K.add(p,ribG,bone,0,0,0,4.1);r.rotation.y=s>0?Math.PI:0;r.position.x=-s*4.1;r.scale.set(4.1,4.1,3);g.add(p);A.ribs.push([p,s,i])}
  A.veins=K.add(g,flatG,K.mat_(0xffffff,.95,{map:veins()}),0,.15,0,.01,1,.01);
  css_(0,'inset:0;background:radial-gradient(circle,#0000 30%,#8a0014e0)');css_(1,'inset:0;background:#ff1030;mix-blend-mode:multiply')},
 run(u,A,h,m,t){const x=(t%.76)/.76,b=Math.max(0,1-Math.abs(x-.08)*11)+Math.max(0,1-Math.abs(x-.26)*11)*.6,grow=up(u,.05,.55);
  A.ht.scale.setScalar(.05+grow*(1.15+b*.22));A.ht.position.y=1+grow*3;A.halo.scale.setScalar(1.5+b*.7);
  const v=.3+Math.floor(t/.76*2)*.9+b*.35;A.veins.scale.set(Math.min(7,v),1,Math.min(7,v));
  for(const[p,s,i]of A.ribs){const k=up(u,.3+i*.06,.62+i*.06);p.position.y=-4.5+k*4.6;p.visible=k>0;p.rotation.z=-s*(1-up(u,.55+i*.05,.85+i*.05))*.6}
  m.position.y=A.y+up(u,.1,.6)*1.1*(1-up(u,.88,1));m.rotation.x=-.25*up(u,.2,.6);const k=up(u,.15,.5);arms(h,[-.6*k,.35+.15*b,.1],[.6*k,.35+.15*b,.1]);h.head.rotation.x=-.45*k;
  if(u<.34){shot(A,.3,A.hy-.1,4.4-u*3,0,A.hy-.2+u*1.6,0,40-b*4)}else{const k2=up(u,.34,1),an=-.75+k2*1.2;shot(A,Math.sin(an)*(3.6+k2*4),.45+k2*1.8,Math.cos(an)*(3.6+k2*4),0,2.2+k2*.4,-.8,56-b*6)}
  I[0].style.opacity=.3+b*.7;I[1].style.opacity=b*.28}}};

// ---- запуск и конец ----
let A=null,pend=null,root_=null;
function begin(e){end();const k=e.kind,o=OPEN[k],v=BOSS[k],bag=[],K=kit(bag),g=new THREE.Group(),p=e.m.g.position;
 A={e,k,o,bag,g,hero:hero.g.visible,p:p.clone(),y:p.y,t:0,wave:0,eye:new V3,look:new V3,fov:55,yaw:Math.atan2(pos.x-p.x,pos.z-p.z),dist:clamp(Math.hypot(pos.x-p.x,pos.z-p.z),3,20),root:root_,hid:false};
 g.position.set(p.x,0,p.z);g.rotation.y=A.yaw;scene.add(g);e.m.g.updateMatrixWorld(true);A.hy=e.m.h.head?e.m.h.head.getWorldPosition(V).y-p.y:1.9;o.make(K,g,A);
 ttl.dataset.k=k;ttl.style.setProperty('--c',v.c);ttl.lastChild.textContent=v.n;ttl.hidden=false;fx.hidden=false;document.body.classList.add('mdc');
 o.run(0,A,e.m.h||e.m,e.m.g,0)}
function end(){if(!A)return;hero.g.visible=A.hero;scene.remove(A.g);for(const m of A.bag)m.dispose();A.e.m.g.rotation.x=0;A=null;fx.hidden=ttl.hidden=true;for(let i=0;i<4;i++)I[i].style.cssText='';document.body.classList.remove('mdc')}
// вместо общих «четырнадцати предметов»: прячем общий купол, кольцо и луч и ведём своё раскрытие
for(const k of KS)DOMAIN.PROP[k]=(i,an,root)=>{if(i===0){root_=root;pend=k}if(i)return()=>{};
 return u=>{for(const c of root.children)c.visible=false;if(!A)return;A.t=u*2.3;A.e.m.g.position.y=A.y;A.e.m.g.rotation.x=0;A.o.run(u,A,A.e.m.h,A.e.m.g,A.t);A.hid=true}};
const bdPrev=bossDomain;bossDomain=function(e){pend=null;bdPrev(e);const q=S.bossE;
 if(pend&&q&&q.kind===pend&&OPEN[pend]&&q.m.h){$('bcast').hidden=true;begin(q)}pend=null};
const updPrev=update;update=function(dt){updPrev(dt);if(!A)return;
 if(!A.root||!A.root.visible){end();return}
 if(S.mode==='play')S.shake=Math.min(S.shake,.5)};
const camPrev=cam;cam=function(dt){camPrev(dt);if(!A||S.mode!=='play')return;
 // герой не заслоняет кадр
 hero.g.visible=false;
 // не заезжать камерой в стены и дома
 T.copy(A.look);V.copy(A.eye).sub(T);const len=V.length()||1;V.divideScalar(len);const d=Math.max(1,Math.min(len,ray(T,V,len,'cam').t-.3));
 camera.position.copy(T).addScaledVector(V,d);if(S.shake>0){camera.position.x+=rnd(S.shake,-S.shake)*.12;camera.position.y+=rnd(S.shake,-S.shake)*.12}
 camera.lookAt(T);if(Math.abs(camera.fov-A.fov)>.1){camera.fov=A.fov;camera.updateProjectionMatrix()}dome.position.copy(camera.position)};
const clearPrev=resetCombat;resetCombat=function(){end();clearPrev()};
// пауза и меню не должны оставлять заставку поверх
const modePrev=setMode;setMode=function(m){modePrev(m);if(A){const on=m==='play';fx.hidden=ttl.hidden=!on;document.body.classList.toggle('mdc',on)}};

// ================= УБРАНСТВО =================
// добавляется к прежнему; материалы общие на всё время игры, чтобы не копились
const keep=[],D=kit(keep),mats={};
const M_=(n,f)=>mats[n]||(mats[n]=f());
const live={};
const around=(n,r,f)=>{for(let i=0;i<n;i++){const an=i/n*TAU;f(Math.sin(an)*r,Math.cos(an)*r,an,i)}};
const DEC={
 lynx(g){const d=M_('ld',()=>D.mat_(0x081a16)),e=M_('le',()=>D.mat_(0x8affd8,.35)),red=M_('lr',()=>D.lit(0xff2030,.55));
  const w=D.many(g,pyrG,d,48);around(48,11.6,(x,z,an,i)=>put(w,i,x,0,z,.6,.7+(i%3)*.45,.6,0,an+.785));done(w);
  const ret=new THREE.Group();for(const r of[3.4,2.3,.7])D.add(ret,ringG,e,0,0,0,r);D.add(ret,boxG,e,0,0,0,8,.04,.04);D.add(ret,boxG,e,0,0,0,.04,8,.04);ret.position.set(0,10,0);ret.rotation.x=Math.PI/2;g.add(ret);
  const rays=[0,1,2].map(i=>{const q=new THREE.Group();q.position.y=3.2+i*.5;D.add(q,boxG,red,0,0,7,.02,.02,14);g.add(q);return q});
  return t=>{ret.rotation.z=t*.12;rays.forEach((q,i)=>{q.rotation.y=t*(.35+i*.13)*(i%2?-1:1)+i*2.1})}},
 kai(g){const red=M_('kr',()=>D.mat_(0x7a1822)),dark=M_('kd',()=>D.mat_(0x0a0e1a)),pet=M_('kp',()=>D.mat_(0xbcd4ff));
  around(4,12,(x,z,an)=>{const q=new THREE.Group();q.position.set(x,0,z);q.rotation.y=an;for(const s of[-1,1])D.add(q,boxG,red,s*1.9,2,0,.3,4,.3);D.add(q,boxG,red,0,3.3,0,4.5,.2,.22);D.add(q,boxG,dark,0,4.1,0,5.6,.3,.36);g.add(q)});
  const p=D.many(g,petalG,pet,80),s=Array.from({length:80},()=>[rnd(12,-12),rnd(6),rnd(12,-12),rnd(TAU)]);
  return t=>{s.forEach(([x,y,z,r],i)=>put(p,i,x+Math.sin(t*.8+r)*.7,6-((t*.55+y)%6),z+Math.cos(t*.6+r)*.7,1,1,1,t*1.3+r,r,t+r));done(p)}},
 inga(g){const tape=M_('it',()=>D.mat_(0xffffff,.92,{map:hazard()})),st=M_('is',()=>D.mat_(0x243418)),bag=M_('ib',()=>D.mat_(0xa8ff60,.75));const map=hazard();map.wrapS=THREE.RepeatWrapping;map.repeat.set(12,1);
  const band=D.add(g,bandG,tape,0,4.9,0,12.6,.32,12.6);
  const bags=[];around(8,10.4,(x,z,an)=>{const q=new THREE.Group();q.position.set(x,0,z);q.rotation.y=an;D.add(q,boxG,st,0,1.4,0,.07,2.8,.07);D.add(q,boxG,st,0,2.8,0,.8,.06,.06);for(const k of[-1,1])bags.push(D.add(q,boxG,bag,k*.34,2.45,0,.24,.42,.1));g.add(q)});
  return t=>{band.rotation.y=t*.25;bags.forEach((b,i)=>b.rotation.z=Math.sin(t*1.7+i)*.18)}},
 gromov(g){const st=M_('gs',()=>D.mat_(0x1a1208)),fl=M_('gf',()=>D.mat_(0xd87820)),beam=M_('gb',()=>D.lit(0xffd080,.09)),lamp=M_('gl',()=>D.mat_(0xffe8b0));
  const beams=[],flags=[];around(4,11.8,(x,z,an,i)=>{const q=new THREE.Group();q.position.set(x,0,z);D.add(q,boxG,st,0,.5,0,1,1,1);D.add(q,boxG,lamp,0,1.1,0,.5,.2,.5);const piv_=new THREE.Group();piv_.position.y=1.2;const b=D.add(piv_,coneG,beam,0,0,0,1.5,14,1.5);b.rotation.x=Math.PI;q.add(piv_);g.add(q);beams.push(piv_)});
  around(6,10.2,(x,z,an)=>{const q=new THREE.Group();q.position.set(x,0,z);q.rotation.y=an;D.add(q,boxG,st,0,1.9,0,.1,3.8,.1);for(let i=0;i<3;i++)flags.push([D.add(q,boxG,fl,.28+i*.4,3.3,0,.4,.8,.04),i,an]);g.add(q)});
  return t=>{beams.forEach((p,i)=>{p.rotation.z=Math.sin(t*.7+i*1.6)*.55;p.rotation.x=Math.cos(t*.55+i*2.3)*.4});for(const[m,i,an]of flags)m.position.z=Math.sin(t*5-i*1.1+an)*.07*(i+1)}},
 mark(g){const br=M_('mb',()=>D.mat_(0xf4d8ff)),kb=M_('mk',()=>D.mat_(0xffffff,.5,{map:keys()})),beam=M_('ms',()=>D.lit(0xe070ff,.1));
  const floor=D.add(g,flatG,kb,0,.13,0,9,1,9);const ch=new THREE.Group();for(const[r,y]of[[3,8.6],[1.9,9.3],[.9,9.9]]){const q=D.add(ch,thickG,br,0,y,0,r);q.rotation.x=Math.PI/2}around(12,3,(x,z)=>D.add(ch,boxG,br,x,8.3,z,.1,.45,.1));g.add(ch);
  const spots=[0,1,2].map(i=>D.add(g,coneG,beam,Math.sin(i*2.1)*3,8.6,Math.cos(i*2.1)*3,2,8.6,2));
  const n=D.many(g,petalG,br,40);
  return t=>{floor.rotation.y=t*.12;ch.rotation.y=-t*.3;spots.forEach((s,i)=>{s.rotation.z=Math.sin(t*.9+i*2)*.5;s.rotation.x=Math.cos(t*.7+i)*.4});for(let i=0;i<40;i++){const an=i*.63+t*.3,r=7+(i%4)*1.3;put(n,i,Math.sin(an)*r,1+((i*.53+t*.7)%5),Math.cos(an)*r,1.5,1.1,1.5,0,an,.5)}done(n)}},
 sablin(g){const bone=M_('sb',()=>D.mat_(0xb89a94)),vm=M_('sv',()=>D.mat_(0xffffff,.75,{map:veins()}));
  around(10,12,(x,z,an)=>{const q=new THREE.Group();q.position.set(x,0,z);q.rotation.y=an+Math.PI/2;const r=D.add(q,ribG,bone,0,0,0,1);r.position.x=-6;r.scale.set(6,6,2.4);g.add(q)});
  const v=D.add(g,flatG,vm,0,.14,0,12,1,12);
  return t=>{const b=Math.max(0,Math.sin(t*7))**6;v.scale.set(12+b*.7,1,12+b*.7);vm.opacity=.45+b*.5}}};
for(const k of KS){const base=DOMAIN.DECOR[k];DOMAIN.DECOR[k]=g=>{base?.(g);const q=new THREE.Group();g.add(q);live[k]={tick:DEC[k](q),t:0,q};live[k].tick(0)};
 const tp=BOSS[k].tick;BOSS[k].tick=(e,dt,root)=>{tp?.(e,dt,root);const l=live[k];if(l){l.t+=dt;l.tick(l.t)}};
 const hp=BOSS[k].hide;BOSS[k].hide=()=>{hp?.();const l=live[k];if(l){l.q.traverse(o=>{if(o.isInstancedMesh)o.dispose()});delete live[k]}}}
window.DOMMINI={get A(){return A},open:OPEN};
})();
