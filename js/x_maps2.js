// Второй круг карт: метро, больница, лаборатория, мост, архив перестроены заново.
// Старые коробки постройки выбрасываются (MAPS.CUT), коллизии SOL остаются теми же.
(()=>{
if(!window.MAPS?.T)return;
const{A,B,G,Q,F,at,frustum,pick,shade,rng,keep,smooth}=MAPS.T,CH_=MAPS.CHAPTER,CUT=MAPS.CUT,PI=Math.PI,HP=PI/2;
const ball=(c,x,y,z,sx,sy=sx,sz=sx)=>A('ball',c,x,y,z,sx,sy,sz);
const cyl=(c,x,y,z,r,h,rx=0,ry=0,rz=0)=>A('cyl',c,x,y,z,r,h,r,rx,ry,rz);
const cyl12=(c,x,y,z,r,h,rx=0,ry=0,rz=0)=>A('cyl12',c,x,y,z,r,h,r,rx,ry,rz);
const pipe=(c,x,y,z,r,h,rx=0,ry=0,rz=0)=>A('pipe',c,x,y,z,r,h,r,rx,ry,rz);
const glow1=(c,x,y,z,r,h)=>A('cyl',c,x,y,z,r,h,r,0,0,0,true);
const disc=(c,x,y,z,r,ry=0,glow=false)=>A('disc',c,x,y,z,r,r,1,0,ry,0,glow);

// ---------------- надписи: все на уровень — одним мешем с одним атласом ----------------
let signs=[];const atlas={};
function sign(text,x,y,z,w,h,ry=0,fg='#e8e4d8',bg='#1c2a34'){signs.push({text,x,y,z,w,h,ry,fg,bg})}
function emit(key){if(!signs.length)return;const W=512,RH=64,rows=signs.length;let tex=atlas[key];
 if(!tex){const c=document.createElement('canvas');c.width=W;let H=64;while(H<rows*RH)H*=2;c.height=H;const k=c.getContext('2d');
  signs.forEach((s,i)=>{const y=i*RH,pw=Math.min(W,Math.round(RH*s.w/s.h));k.fillStyle=s.bg;k.fillRect(0,y,pw,RH);k.strokeStyle=s.fg;k.lineWidth=3;k.strokeRect(5,y+5,pw-10,RH-10);
   k.fillStyle=s.fg;let f=40;k.textAlign='center';k.textBaseline='middle';do{k.font=`bold ${f}px sans-serif`;f-=2}while(k.measureText(s.text).width>pw-24&&f>12);k.fillText(s.text,pw/2,y+RH/2+2)});
  tex=atlas[key]=new THREE.CanvasTexture(c)}
 const P=[],U=[],TH_=tex.image.height;
 signs.forEach((s,i)=>{const u1=Math.min(W,Math.round(RH*s.w/s.h))/W,v1=1-i*RH/TH_,v0=1-(i+1)*RH/TH_,cs=Math.cos(s.ry),sn=Math.sin(s.ry),p=(a,b)=>[s.x+a*cs,s.y+b,s.z-a*sn],hw=s.w/2,hh=s.h/2;
  P.push(...p(-hw,-hh),...p(hw,-hh),...p(hw,hh),...p(-hw,-hh),...p(hw,hh),...p(-hw,hh));U.push(0,v0,u1,v0,u1,v1,0,v0,u1,v1,0,v1)});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.computeBoundingSphere();
 const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:tex,color:0xb8b8b8}));m.material.userData.noPhoto=true;m.userData.own=true;m.userData.noflash=true;levelG.add(m);signs=[]}
function chapter(k,fn){CUT[k]=()=>true;CH_[k]=R=>{signs=[];smooth(()=>fn(R));emit(k)}}

// ================= ЛЕС И ДОРОГА ДОМОЙ: крупные ориентиры у тропы =================
const extra=(k,fn)=>{const prev=CH_[k];CH_[k]=R=>{prev?.(R);signs=[];smooth(()=>fn(R));emit(k)}};
const post=(x,z,r=.3,top=3)=>SOL.push({x,z,r,top});
// ближайшее к нужному место, где оба столба арки не попадают в уже стоящее
const spotZ=(z,dx,r)=>{for(let k=0;k<14;k++){const v=z+(k&1?-1:1)*Math.ceil(k/2)*1.2;if(free(road(v)-dx,v,r)&&free(road(v)+dx,v,r))return v}return null};
function roadArch(z,text,warm){const v=spotZ(z,3.3,.35);if(v==null)return;const x=road(v);
 at(x,0,v,0,()=>{for(const q of[-3.3,3.3]){cyl(0x5a3e26,q,2.45,0,.24,4.9);for(const y of[.5,4.1])cyl(0x2e2014,q,y,0,.28,.14);A('cone',0x3a2a1a,q,5.15,0,.34,.5,.34);for(const u of[-.55,.55])B(0x3a2a1a,q+u*.6,.45,0,.14,1.1,.14,0,0,u)
     ;const w=q<0?.45:-.45;B(0x2a2420,q+w,3.3,.15,.3,.06,.3);G(warm,q+w,3.05,.15,.22,.38,.22);B(0x2a2420,q+w,2.82,.15,.26,.06,.26)}
   B(0x5a3e26,0,4.72,0,7.6,.3,.34,0,0,.012);B(0x4a3220,0,3.72,0,6.6,.2,.24);for(const q of[-2,2])B(0x3a2a1a,q,4.2,0,.1,.9,.1);B(0x6a4a2a,0,4.22,-.02,3.9,.82,.1);
   for(const q of[-2.9,2.9])B(0x3a2a1a,q,4.25,.02,.14,1.0,.14,0,0,q<0?-.8:.8);ball(0xd0c8b0,0,5.05,.1,.2,.24,.2);for(const q of[-1,1]){B(0xb8b098,q*.42,5.3,.1,.62,.07,.07,0,0,q*.5);B(0xb8b098,q*.52,5.52,.1,.3,.05,.05,0,0,q*1.2)}});
 sign(text,x,4.22,v+.05,3.7,.68,0,'#f0e2b8','#3a2814');for(const q of[-3.3,3.3])post(x+q,v)}
function fireTower(z,side){const v=z,x=road(v)+side*6.2;at(x,0,v,0,()=>{const H=8;
  for(const a of[-1,1])for(const b of[-1,1]){B(0x54381e,a*1.25,H/2,b*1.25,.24,H+.2,.24,0,b*-.05,a*.05)}
  for(let y=1.4;y<H;y+=2.2)for(const f of[-1,1]){B(0x3a2814,0,y,f*1.25,2.7,.12,.1);B(0x3a2814,f*1.25,y,0,.1,.12,2.7);B(0x3a2814,0,y+1.1,f*1.25,3.2,.08,.08,0,0,.72*f);B(0x3a2814,f*1.25,y+1.1,0,.08,.08,3.2,0,.72*f,0)}
  B(0x5a3e26,0,H+.1,0,3.6,.2,3.6);for(const f of[-1,1]){B(0x4a3220,0,H+.75,f*1.75,3.6,.9,.1);B(0x4a3220,f*1.75,H+.75,0,.1,.9,3.6);G(0xffc86a,0,H+1.7,f*1.45,1.8,.7,.05);G(0xffc86a,f*1.45,H+1.7,0,.05,.7,1.8)}
  for(const a of[-1,1])for(const b of[-1,1])B(0x3a2814,a*1.55,H+1.6,b*1.55,.16,2,.16);A('cone',0x5a1c14,0,H+3.3,0,3,1.5,3,0,PI/4,0);pipe(0x2a2e32,0,H+4.4,0,.04,1.2);G(0xff2818,0,H+5.05,0,.28,.28,.28);
  for(let y=.3;y<H;y+=.4)B(0x6a4a2a,-side*1.45,y,.3,.06,.06,.6);for(const q of[0,.6])B(0x54381e,-side*1.45,H/2,q,.08,H,.08)});
 for(const a of[-1.25,1.25])for(const b of[-1.25,1.25])if(free(x+a,v+b,.2))post(x+a,v+b,.22,8);
 sign('ПОЖАРНАЯ ВЫШКА № 3',x-side*1.83,8.75,v,2.6,.45,-side*HP,'#f0e2b8','#3a2814')}
function heliWreck(z,side,R){const x=road(z)+side*6.4;if(!free(x,z,2.4))return heliWreck(z-2.4,side,R);at(x,0,z,side*-.6,()=>{const c=0x4a5638,d=0x2e3624;
  ball(c,0,1.25,0,1.35,1.2,2.1);ball(0x16242a,0,1.45,1.45,1.05,.8,1.0);for(const q of[-.5,0,.5])B(d,q,1.5,2.32,.07,.9,.07,0,-.4,0);B(d,0,2.45,-.2,1.5,.45,2.2);
  A('taper',c,0,2.9,-3.4,.55,4.6,.55,-HP+.55,0,0);B(d,0,4.55,-5.5,.12,1.7,.7,0,.3,0);B(d,0,3.9,-5.2,1.6,.08,.5);for(let k=0;k<4;k++)B(0x1c1e20,.14,4.6,-5.55,.04,1.9,.16,0,k*PI/4,0);
  cyl(0x22262a,0,2.95,-.1,.16,.7);B(0x1c1e20,1.9,3.2,-.1,4.6,.05,.34,.25,0,.1);B(0x1c1e20,-1.2,2.7,.9,3.2,.05,.34,-.9,0,-.32);B(0x1c1e20,-.6,.25,3.1,3.8,.05,.32,.6,0,0);
  for(const s of[-1,1]){B(0x1c1e20,s*1.05,.12,0,.12,.12,3.4);for(const q of[-.8,.9])B(0x1c1e20,s*.92,.45,q,.09,.75,.09,0,0,s*.35)}Q(0xc8c4b0,1.352,1.3,-.1,.9,.5,HP);B(0x9a1c14,1.36,1.3,-.1,.02,.34,.1);B(0x9a1c14,1.36,1.3,-.1,.02,.1,.34);
  for(let i=0;i<14;i++){const a=R()*6.28,r=1.8+R()*2;A('oct',pick([0x2e3624,0x1c1e20,0x4a5638],R()),Math.sin(a)*r,.12,Math.cos(a)*r,.16+R()*.3,.08,.14+R()*.2)}
  for(let i=0;i<9;i++)G(pick([0xff6a10,0xc83004,0xffa030],R()),(R()-.5)*1.8,.2+R()*.5,-1.8+(R()-.5),.12+R()*.14,.2+R()*.3,.12)});
 post(x,z,1.7,3)}
function litCottage(z,side,R){const x=road(z)+side*7.4;if(!free(x,z,3.2))return litCottage(z-3,side,R);at(x,0,z,-side*HP,()=>{const w=0x8a7458;
  B(0x5e5a50,0,.25,0,5.6,.5,4.6);B(w,0,1.9,0,5.4,2.9,4.4);for(let y=.8;y<3.3;y+=.34)Q(0x5a4a36,0,y,2.203,5.4,.035);
  for(const s of[-1,1]){B(0x5a1c14,0,4.15,s*1.25,6.2,.18,2.9,0,s*.5,0);B(w,s*2.62,3.75,0,.14,.9,2.4)}B(0x3a120c,0,4.86,0,6.3,.16,.3);B(0x6a5a4a,1.6,4.9,-.6,.5,1.3,.5);
  for(const a of[-1.6,1.6]){G(0xffcc70,a,1.85,2.215,1.15,1.2,.02);B(0x3a2814,a,1.85,2.24,.07,1.2,.03);B(0x3a2814,a,1.85,2.24,1.15,.07,.03);for(const q of[-.8,.8])B(0x2e4a40,a+q,1.85,2.26,.34,1.28,.06);B(0xb8ae94,a,1.17,2.3,1.4,.09,.2)}
  B(0x4a2e18,0,1.5,2.23,1.0,2.1,.08);B(0xb08a3a,.32,1.45,2.3,.08,.14,.06);B(0x54381e,0,3.0,2.75,2.0,.1,1.1,0,.25,0);for(const s of[-.9,.9])B(0x54381e,s,1.6,3.2,.12,2.7,.12);G(0xffd890,0,2.7,2.45,.18,.26,.18)});
 for(const k of[-1.6,0,1.6])post(x,z+k,2.3,3)}
extra('forest',R=>{roadArch(L.z1-13,'ЗАПОВЕДНИК «ТИХИЙ БОР»',0xffc86a);heliWreck(38,1,R);fireTower(16,-1)});
extra('home',R=>{roadArch(L.z1-17,'СОСНОВКА · ДОМ РЯДОМ',0xffd890);litCottage(54,-1,R);fireTower(22,1);litCottage(-52,1,R)});

// ================= МЕТРО =================
function track(x,hw,R){F(0x141410,x,.026,-15,hw*2+1.1,140);
 for(let z=52;z>-80;z-=1.05)B(pick([0x2a1c12,0x33241a,0x241a12],R()),x,.036,z,hw*2+.75,.02,.3);
 for(const s of[-hw,hw]){B(0x2a2420,x+s,.05,-15,.15,.02,140);B(0x9a9ea2,x+s,.085,-15,.065,.05,140)}
 for(let i=0;i<50;i++)A('oct',pick([0x33322c,0x4a463c,0x22221e],R()),x+(R()-.5)*(hw*2+1),.05,44-R()*116,.08+R()*.07,.05,.08+R()*.07)}
function wagon(x,z,len,R){const paint=pick([0x2c4c6e,0x335a50,0x2c4c6e],R()),cream=0xa8a494,red=0x7a2a22,ends=len/2;
 at(x,0,z,0,()=>{
  // рама, тележки, колёса
  B(0x1a1c20,0,.6,0,2.4,.22,len-.1);for(const e of[-1,1]){const zc=e*(ends-2);B(0x24262a,0,.38,zc,2.1,.2,2.3);for(const q of[-.7,.7])for(const s of[-1,1]){cyl12(0x14161a,s*1.02,.34,zc+q,.33,.16,0,0,HP);disc(0x6a7076,s*1.106,.34,zc+q,.13,s*HP)}
    B(0x14161a,0,.55,e*(ends+.2),.5,.2,.5)}
  B(0x2a2420,0,.73,0,2.5,.04,len-.1);
  // борта: низ, верхний пояс, простенки, окна и двери
  const doors=[-len/4,len/4],isDoor=u=>doors.some(d=>Math.abs(u-d)<.8);
  for(const s of[-1,1]){const X=s*1.27;let from=-ends;
    for(const d of[...doors,ends+.65]){const to=d-.65,L_=to-from,c=(from+to)/2;if(L_>.1){B(paint,X,1.08,c,.09,.72,L_);B(cream,X+s*.05,1.42,c,.02,.09,L_);B(red,X+s*.05,.86,c,.02,.16,L_);
       const n=Math.max(1,Math.round(L_/1.5)),w=L_/n;for(let i=0;i<=n;i++)B(paint,X,1.86,from+i*w,.09,.86,i&&i<n?.2:.16);
       for(let i=0;i<n;i++){const u=from+(i+.5)*w;B(0x8a9096,X,1.5,u,.11,.06,w-.14);B(0x8a9096,X,2.22,u,.11,.06,w-.14);B(0x8a9096,X,1.92,u,.1,.04,w-.14)}}
     from=d+.65}
    B(paint,X,2.46,0,.09,.34,len);B(cream,X+s*.05,2.32,0,.02,.07,len);
    for(const d of doors){const open=(d>0)===(s>0);for(const h of[-1,1]){const u=d+h*(open?.92:.31);const xx=X+s*(open?.07:0);B(shade(paint,.75),xx,1.05,u,.06,.6,.6);B(shade(paint,.75),xx,2.22,u,.06,.14,.6);for(const e of[-.27,.27])B(shade(paint,.75),xx,1.75,u+e,.06,.82,.08);B(0x8a9096,xx+s*.035,1.45,u,.01,.05,.4)}
       for(const e of[-.66,.66])B(0x14161a,X,1.53,d+e,.12,1.6,.07);F(0x8a7a20,s*1.14,.756,d,.2,1.24)}}
  // салон: диваны, спинки, поручни, свет
  for(const s of[-1,1]){let from=-ends+.25;for(const d of[...doors,ends+.55]){const to=d-.8,L_=to-from,c=(from+to)/2;if(L_>.5){B(0x6a3028,s*.98,1.03,c,.46,.14,L_);B(0x4a241e,s*1.0,.85,c,.36,.22,L_-.1);B(0x6a3028,s*1.17,1.34,c,.1,.46,L_)}from=d+.8}
    for(const d of doors)for(const e of[-.78,.78])pipe(0xb0b4b8,s*.74,1.55,d+e,.025,1.6);pipe(0xb0b4b8,s*.72,2.28,0,.022,len-.6,HP)}
  G(0xc8b878,0,2.56,0,.22,.03,len-1.2);
  // торцы с кабиной, фарами и номером
  for(const e of[-1,1]){const zz=e*ends;B(paint,0,1.08,zz,2.55,.72,.1);B(paint,0,2.38,zz,2.55,.5,.1);for(const a of[-1.2,-.4,.4,1.2])B(paint,a,1.78,zz,.16,.72,.1);
    B(red,0,.9,zz+e*.056,2.55,.18,.01);for(const a of[-.85,.85]){disc(0x2a2e32,a,1.14,zz+e*.058,.2,e>0?0:PI);disc(0xfff0c0,a,1.14,zz+e*.064,.12,e>0?0:PI,true)}
    B(0x14161a,0,2.42,zz+e*.06,.9,.26,.02);G(0xffb030,0,2.42,zz+e*.075,.5,.1,.005)}
  // крыша
  frustum(0x454a52,0,2.62,0,2.66,len+.04,1.9,len-.5,.3);for(let i=-2;i<=2;i++)B(0x2a2e34,0,2.97,i*len/5.5,1.0,.12,.9);
  // следы
  for(let i=0;i<5;i++)for(const s of[-1,1])if(R()<.3)Q(0x3a0a0c,s*1.322,.9+R()*.4,(R()-.5)*(len-1),.3+R()*.5,.15+R()*.2,s*HP,false,R())})}
function turnstile(x,z){B(0x8a9096,x,.55,z,.2,1.1,1.0);B(0x3a3e44,x,1.13,z,.26,.08,1.08);B(0x6a2420,x,.75,z,.22,.14,1.02);G(0xff3020,x,1.0,z+.51,.08,.08,.02);
 for(const a of[0,2.1,-2.1])pipe(0xc0c4c8,x+.34,.86+Math.cos(a)*.0,z+Math.sin(a)*.14,.028,.5,0,0,HP+Math.cos(a)*.3)}
chapter('metro',R=>{const tile=0x8a8c74,dark=0x22261c;
 for(const x of[-1.7,1.7])track(x,.7,R);for(const x of[-4.6,4.6])track(x,.75,R);
 // контактный рельс, жёлтые линии у края
 for(const s of[-1,1]){B(0x4a3020,s*6.1,.09,-15,.14,.1,136);B(0x14161a,s*6.1,.16,-15,.22,.03,136);F(0x9a8420,s*9.45,.03,-15,.18,112);F(0x8a8a80,s*9.75,.03,-15,.28,112);for(let z=40;z>-72;z-=.9)F(0x6a601c,s*10.4,.031,z,.5,.45)}
 // платформы за краем пути: настил, край, стена с плиткой и названиями
 for(const s of[-1,1]){
  B(0x55544a,s*13.3,.5,-17,4.2,1.0,126);B(0x8a867a,s*11.25,1.02,-17,.14,.08,126);B(0x9a7a14,s*11.55,1.012,-17,.4,.03,126);
  for(let z=44;z>-79;z-=1.4)Q(0x2a2c26,s*11.19,.45,z,.05,.9,-s*HP);Q(0x6a6a5a,s*11.188,.78,-17,126,.14,-s*HP);
  B(tile,s*15.7,4.2,-17,.6,6.4,128);const w=s*15.39;
  Q(0x6a2a20,w-s*.004,2.5,-17,126,.5,-s*HP);Q(0x2e3a2a,w-s*.004,1.25,-17,126,.5,-s*HP);for(const y of[1.75,3.1,3.75,4.4,5.05,5.7])Q(dark,w-s*.006,y,-17,126,.035,-s*HP);for(let z=44;z>-79;z-=1.3)Q(dark,w-s*.008,3.6,z,.03,4.2,-s*HP);
  for(let z=36;z>-72;z-=18){ // ниши-арки, афиши, названия
   Q(0x161a14,w-s*.012,2.6,z-7,3.6,3.2,-s*HP);disc(0x161a14,w-s*.011,4.2,z-7,1.8,-s*HP);for(const d of[-1.95,1.95])B(0x6a6a5a,w-s*.1,2.6,z-7+d,.24,3.2,.3);
   B(0x14161a,w-s*.06,4.6,z,.08,1.1,5.4);sign('ВОСТОЧНАЯ',w-s*.12,4.6,z,5,.82,-s*HP,'#e8e4d0','#16262e');
   for(const[d,c]of[[4,0x7a3a2a],[6,0x3a5a6a]]){Q(c,w-s*.014,2.5,z+d,1.3,1.7,-s*HP);Q(0xc8c0a8,w-s*.018,2.9,z+d,1.0,.4,-s*HP);Q(0x1a1a18,w-s*.018,2.2,z+d,.9,.6,-s*HP)}
   // скамья и урна на платформе
   B(0x4a2e16,s*14.6,1.48,z+1,.6,.1,2.4);B(0x4a2e16,s*14.95,1.85,z+1,.08,.5,2.4);for(const d of[-1,1])B(0x22262a,s*14.6,1.23,z+1+d,.55,.46,.08);cyl(0x3a3e42,s*14.5,1.35,z+3,.24,.7)}
  // турникеты
  for(const z of[24.5,2])for(let i=0;i<4;i++)turnstile(s*(11.9+i*.85),z);
  for(const z of[24.5,2]){B(0x2a2e32,s*13.6,3.2,z,3.9,.5,.14);sign('ВХОД  ›',s*13.6,3.2,z+.08,2.6,.42,0,'#ffe0a0','#3a1a10')}
  // эскалатор наверх
  for(const z0 of[14,-30]){for(let i=0;i<14;i++){const zz=z0-i*.55,y=1.05+i*.36;B(0x55585c,s*13.8,y,zz,1.9,.12,.55);B(0x2a2e32,s*13.8,y-.18,zz-.27,1.9,.36,.03);Q(0xb89018,s*13.8,y+.065,zz+.26,1.8,.05,0)}
    for(const d of[-1.05,1.05]){B(0x8a9096,s*13.8+d,4.3,z0-3.6,.1,.5,8.9,0,.58);B(0x14161a,s*13.8+d,4.82,z0-3.6,.16,.1,9,0,.58);B(0x3a3e44,s*13.8+d,2.3,z0-3.6,.14,1.0,8.6,0,.58)}
    B(0x14161a,s*13.8,6.6,z0-8,3.2,1.8,.4);B(0x22262a,s*13.8,4.4,z0+.9,2.6,.55,.1);sign('ВЫХОД В ГОРОД ↑',s*13.8,4.4,z0+.97,2.4,.36,0,'#d8ffe0','#10402c')}
 }
 // колонны (те же коллизии) и своды тоннеля
 for(let z=38;z>-76;z-=9){
  for(const s of[-1,1]){const x=s*7.4;B(0x3a3e32,x,.14,z,1.0,.28,1.0);B(0x7a7e68,x,3,z,.66,6,.66);for(const y of[1.0,1.9,2.8,3.7,4.6])B(0x2a2e22,x,y,z,.672,.04,.672);B(0x8a6a1c,x,1.45,z,.69,.18,.69);
    B(0x55584a,x,5.6,z,1.0,.3,1.0);B(0x55584a,x,5.9,z,1.5,.3,1.3)}
  for(let i=0;i<=12;i++){const a=i/12*PI,x=Math.cos(a)*11.4,y=5.2+Math.sin(a)*3;B(0x2e3222,x,y,z,3.1,.34,.7,0,0,a+HP)}
  B(0x22261c,0,6.15,z,23,.24,.3);for(const s of[-1,1]){pipe(0x4a3a22,s*9.8,6.4,z-4.5,.14,9,HP);pipe(0x2a3a3a,s*10.3,6.1,z-4.5,.09,9,HP)}
  if(z<38){B(0x14161a,0,5.92,z+4.5,.5,.14,2.2);G(0xd8e8b0,0,5.83,z+4.5,.34,.04,2.0)}}
 // вагоны на тех же местах
 for(const[x,z,len]of[[-4.6,14,12],[4.6,-20,14],[-4.6,-44,10]])wagon(x,z,len,rng(x,z,61));
 // ориентир 1: табло станции с буквой М над путями
 {const z=27.2;for(const s of[-1,1])pipe(0x2a2e32,s*3.4,6.0,z,.05,1.8);B(0x14161a,0,4.75,z,8.4,1.0,.24);B(0x7a1a14,-3.5,4.75,z+.14,1.0,.9,.04);
  for(const[a,y,rz]of[[-.26,4.75,0],[-.09,4.86,.62],[.09,4.86,-.62],[.26,4.75,0]])G(0xfff0d8,-3.5+a,y,z+.18,.09,.5,.02,0,0,rz);
  sign('ст. ВОСТОЧНАЯ  ·  ВЫХОДА НЕТ',.55,4.75,z+.14,6.6,.62,0,'#ffe8c0','#14222a')}
 // ориентир 2: вокзальные часы
 {const x=0,z=17,y=4.7;pipe(0x2a2e32,x,6.2,z,.06,1.8);cyl12(0x22262a,x,y,z,.72,.3,HP);disc(0xc8c4b0,x,y,z+.16,.6,0,true);for(let i=0;i<12;i++){const a=i/12*PI*2;Q(0x14161a,x+Math.sin(a)*.5,y+Math.cos(a)*.5,z+.165,.04,.1,0,false,-a)}
  Q(0x14161a,x+.1,y+.13,z+.17,.05,.36,0,false,-.65);Q(0x14161a,x-.16,y,z+.172,.34,.05)}
 // ориентир 3: сошедший вагон и завал в конце тоннеля, семафоры
 at(-1,.2,-75,.5,()=>{B(0x2c4c6e,0,2,0,3,2.6,9,0,0,.28);for(let a=-3.4;a<4;a+=1.5)for(const s of[-1,1])G(a>0?0x243848:0xc8b878,s*1.53-.1,2.45+s*.42,a,.03,.7,1.0,0,0,.28)});
 for(let i=0;i<40;i++)A('ball',pick([0x3a3c30,0x2a2c24,0x4a463a],R()),(R()-.5)*20,R()*1.6,-74.5-R()*3,.5+R()*1.4,.4+R(),.5+R(),R()*3,R()*3);
 for(const x of[-8.6,8.6]){pipe(0x2a2e32,x,1.6,-70,.08,3.2);B(0x14161a,x,3.4,-70,.4,.9,.25);disc(0xff2a1c,x,3.62,-69.86,.13,0,true);disc(0x0e3018,x,3.18,-69.86,.13)}
 B(0x1c2018,0,7,-78,26,3,2);
 // мелочь: чемоданы, бумаги, кровь
 for(let i=0;i<22;i++){const x=(R()<.5?-1:1)*(6.6+R()*3),z=34-R()*96;if(i<8)B(pick([0x4a2a1c,0x2a3a4a,0x3a3a2a],R()),x,.09,z,.5,.16,.34,R()*3);else F(pick([0x8a8674,0x6a665a],R()),x,.034,z,.2,.28,R()*6)}
 for(let i=0;i<9;i++)disc(0x2a0608,(R()-.5)*16,.0,-R()*50+30,0)});

// ================= БОЛЬНИЦА =================
const WHITE=0x9a9c9e,STEEL=0x8a9298,TEAL=0x2e6a66;
function bed(x,z,R){const blanket=pick([0x3a6a78,0x5a7a68,0x78545c,0x40546e],R());at(x,0,z,0,()=>{
 for(const a of[-.44,.44]){for(const b of[-.98,.98]){pipe(WHITE,a,b<0?.62:.5,b,.032,b<0?1.24:1.0);ball(STEEL,a,b<0?1.26:1.02,b,.05);cyl(0x14161a,a,.07,b,.075,.06,0,0,HP)}B(WHITE,a,.5,0,.05,.09,1.96);pipe(STEEL,a*1.08,.92,.12,.022,1.1,HP);for(const q of[-.4,.1,.62])pipe(STEEL,a*1.08,.76,q,.016,.34)}
 for(const b of[-.98,.98])for(const y of b<0?[.86,1.04,1.18]:[.74,.95])pipe(WHITE,0,y,b,.022,.88,0,0,HP);
 B(0x6a6e72,0,.56,0,.84,.05,1.94);B(0xb8b6b0,0,.68,0,.82,.18,1.9);B(0xc8c6c0,0,.83,-.68,.56,.13,.36,(R()-.5)*.3);
 B(blanket,(R()-.5)*.06,.8,.3,.88,.08,1.22,(R()-.5)*.1);B(0xc0beb6,0,.85,-.32,.86,.03,.14);for(const s of[-1,1])B(shade(blanket,.8),s*.43,.66,.34,.03,.26,1.1);
 B(0xb8b4a0,0,.88,1.02,.34,.42,.02);Q(0x1a1c20,0,.98,1.032,.26,.03);for(let i=0;i<3;i++)Q(0x6a2420,-.02,.9-i*.07,1.034,.22,.015);
 if(R()<.45){F(0x4a0a0e,(R()-.5)*.4,.846,.1+R()*.5,.3+R()*.3,.3+R()*.4,R()*3)}})}
function drip(x,z){at(x,0,z,0,()=>{for(const a of[0,1.57])B(STEEL,0,.05,0,.56,.04,.05,a);pipe(STEEL,0,1.0,0,.022,1.95);B(STEEL,0,1.96,0,.36,.025,.025);
 for(const s of[-.14,.14]){B(s<0?0x8ac8d8:0xc86a5a,s,1.76,0,.15,.27,.07);B(0xd8d8d0,s,1.89,0,.04,.03,.04)}pipe(0xc8c8c0,-.1,1.34,.03,.008,.6,0,0,.16);B(0x2a3238,.03,1.15,.04,.16,.2,.08);G(0x40e080,.03,1.18,.085,.09,.04,.005)})}
function screen(x,z,ry,R){const c=pick([0x8aa49a,0x9aa0a8,0x7a9a98],R());at(x,0,z,ry,()=>{for(let i=-1;i<=1;i++)at(i*.56,0,i?.06:0,i*-.2,()=>{for(const a of[-.26,.26]){pipe(STEEL,a,.92,0,.02,1.82);cyl(0x14161a,a,.04,0,.05,.05,0,0,HP)}B(STEEL,0,1.8,0,.54,.035,.035);B(STEEL,0,.28,0,.54,.035,.035);B(c,0,1.04,0,.48,1.46,.018);for(const q of[-.12,.12]){Q(shade(c,.75),q,1.04,.012,.03,1.4);Q(shade(c,.75),q,1.04,-.012,.03,1.4,PI)}
  if(R()<.3){Q(0x4a0a0e,(R()-.5)*.2,.8+R()*.6,.014,.2,.3,0,false,R());Q(0x4a0a0e,(R()-.5)*.2,.8+R()*.6,-.014,.2,.3,PI,false,R())}})})}
function gurney(x,z,R){at(x,0,z,0,()=>{for(const a of[-.4,.4])for(const b of[-.85,.85]){pipe(STEEL,a,.42,b,.028,.68);cyl(0x14161a,a,.09,b,.09,.07,0,0,HP)}
 for(const a of[-.4,.4])B(STEEL,a,.3,0,.04,.04,1.7);B(STEEL,0,.78,0,.9,.06,1.98);B(0x2a4a52,0,.86,0,.84,.1,1.92);for(const s of[-1,1])pipe(STEEL,s*.46,.98,.1,.018,1.2,HP);
 // тело под простынёй
 B(0xb8b6ae,0,.97,.12,.66,.13,1.55);ball(0xb8b6ae,0,1.03,-.7,.17,.17,.2);ball(0xaeaca4,0,1.03,-.2,.3,.14,.36);for(const a of[-.14,.14]){ball(0xaeaca4,a,1.02,.45,.13,.1,.42);ball(0xb8b6ae,a,1.06,.88,.08,.14,.08)}
 if(R()<.8){F(0x5a0c10,.05,1.105,-.1,.3,.34,R()*3);Q(0x5a0c10,.334,.97,-.05,.3,.12,HP)}})}
function pillar(x,z,n){cyl12(0x3a5a58,x,.14,z,.6,.28);cyl12(0x9a9ca0,x,2.75,z,.45,5.5);cyl12(TEAL,x,.75,z,.462,1.1);cyl12(0xc0beb4,x,1.34,z,.472,.08);cyl12(0x6a7a7c,x,5.5,z,.62,.3);B(0x55606a,x,5.78,z,1.3,.26,1.3);
 B(0x8a1a14,x,1.9,z+.46,.2,.52,.14);B(0xc0c4c8,x,2.2,z+.46,.08,.1,.08);Q(0xc0bcb0,x,2.75,z+.462,.5,.36);Q(0x8a1a14,x,2.75,z+.468,.08,.24);Q(0x8a1a14,x,2.75,z+.47,.24,.08)}
// окно в стене: рама, тёмное стекло, жалюзи
function win(u,y,w,h,R,lit){Q(0xc0c2c4,u,y,.012,w+.16,h+.16);Q(lit?0xc8b878:0x0c141a,u,y,.016,w,h,0,lit);Q(0xc0c2c4,u,y,.02,.06,h);Q(0xc0c2c4,u,y+h*.18,.02,w,.05);B(0xb0b0a8,u,y-h/2-.1,.06,w+.24,.08,.14);
 if(R()<.6){const n=1+(R()*5|0);for(let i=0;i<n;i++)Q(0x8a8e88,u+(R()-.5)*.04,y+h/2-.09-i*.12,.024,w*.96,.07)}else if(!lit)Q(0x24343e,u-w*.2,y-h*.1,.022,.1,h*.6,0,false,-.5)}
function hospWall(x,z,w,d,h){const along=w>d,len=along?w:d,th=along?d:w,R=rng(x,z,63);
 at(x,0,z,along?0:HP,()=>{if(h<1.6){B(0x8a9298,0,h-.05,0,len+.06,.1,th+.08);B(TEAL,0,(h-.1)/2,0,len,h-.1,th*.9);for(let u=-len/2+.4;u<len/2;u+=1.2)for(const s of[-1,1])Q(0x1a4440,u,h/2,s*th*.452,.04,h-.2,s>0?0:PI);return}
  B(0x989690,0,h/2,0,len,h,th*.9);B(TEAL,0,.65,0,len+.02,1.3,th);B(0x2a3434,0,.09,0,len+.05,.18,th+.05);B(0xb8bab8,0,1.34,0,len+.05,.1,th+.09);B(0x55606a,0,h+.06,0,len+.12,.16,th+.14);
  for(const s of[-1,1])at(0,0,s*th/2,s>0?0:PI,()=>{for(let u=-len/2+.5;u<len/2;u+=.5)Q(0x1c4a46,u,.72,.012,.018,1.1);Q(0x1c4a46,0,.75,.012,len,.018);
    let i=0;for(let u=-len/2+1.4;u<len/2-1.1;u+=2.6,i++){if(i%3===1){Q(0x2a3236,u,1.15,.018,1.3,2.3);Q(0x6a747a,u,1.12,.022,1.14,2.18);for(const a of[-.29,.29]){Q(0x0e161a,u+a,1.72,.026,.3,.4);B(0x3a4044,u+a*.2,1.15,.05,.04,.22,.06)}Q(0x1a1c1e,u,1.1,.026,.03,2.16);Q(0xc0bcb0,u,2.55,.02,.7,.24);Q(0x8a1a14,u,2.55,.024,.5,.05)}
      else if(h>2.6&&s>0||h>2.6&&R()<.6)win(u,2.15,1.5,1.0,R,R()<.12)}
    for(let k=0;k<2;k++)if(R()<.6)Q(0x3a080c,(R()-.5)*(len-1),.5+R()*1.6,.028+k*.002,.25+R()*.7,.12+R()*.4,0,false,(R()-.5)*1.2)});
  });SOL.push({x,z,hx:w/2,hz:d/2,top:h})}
function redCross(x,y,z,s,ry=0){at(x,y,z,ry,()=>{B(0xc8c8c4,0,0,-.08,s*1.5,s*1.5,.14);G(0xc81a18,0,0,.02,s*.36,s*1.1,.04);G(0xc81a18,0,0,.025,s*1.1,s*.36,.04)})}
function ambulance(x,z,ry){at(x,0,z,ry,()=>{B(0xb8b8b0,0,1.5,-.6,2.2,1.9,3.6);B(0xb8b8b0,0,1.05,1.9,2.1,1.0,1.4);frustum(0xb8b8b0,0,1.55,1.7,2.1,1.0,1.9,.5,.75,-.1);Q(0x14242e,0,1.95,2.22,1.8,.55);for(const s of[-1,1]){Q(0x8a1a14,s*1.106,1.35,-.6,3.6,.28,s*HP);Q(0x8a1a14,s*1.11,2.0,-.6,.22,.7,s*HP);Q(0x8a1a14,s*1.112,2.0,-.6,.7,.22,s*HP);for(const b of[-1.6,1.6])cyl12(0x101214,s*1.0,.45,b,.45,.3,0,0,HP)}
  G(0xff3020,-.5,2.55,1.0,.5,.18,.3);G(0x3060c0,.5,2.55,1.0,.5,.18,.3);G(0xfff0c0,-.75,1.0,2.62,.3,.16,.03);G(0xfff0c0,.75,1.0,2.62,.3,.16,.03)})}
const BEDS=[[-10,18],[-14,19],[-17,12],[13,18],[17,12],[-16,-4],[16,0],[5,-10],[-3,-12],[17,-13]];
{const prev=wall;wall=function(x,z,w,d,h){if(MAPS.theme()!=='hospital')return prev(x,z,w,d,h);smooth(()=>hospWall(x,z,w,d,h))}}
chapter('hospital',R=>{
 // пол: светлая и тёмная плитка, дорожки-указатели
 for(let x=-20;x<=20;x+=2)for(let z=-43;z<=37;z+=2){const k=((x+z)/2|0)&1;if(R()<.9)F(k?pick([0x4a5058,0x525860],R()):pick([0x2c343c,0x323a42],R()),x,.0235,z,1.94,1.94)}
 for(const[x,c]of[[-.3,0x8a1a18],[.3,0x1a6a48]]){F(c,x+1,.0265,18,.22,26);F(c,x+1,.0268,-20,.22,30)}
 // стены по краям: штукатурка, окна в два этажа, карнизы
 for(const s of[-1,1]){const X=s*22;B(0x84828a,X,3.6,-3,1,7.2,86);B(0x3a5a5c,s*21.46,.9,-3,.1,1.8,86);B(0xb8bab8,s*21.44,1.86,-3,.14,.14,86);B(0x55606a,X,7.35,-3,1.4,.34,86);B(0x55606a,s*21.46,3.55,-3,.16,.2,86);
  at(s*21.49,0,0,-s*HP,()=>{for(let z=36;z>-46;z-=4){const u=s*z;for(const y of[2.7,5.2])win(u,y,1.5,1.5,R,R()<.1)}});
  for(let z=32;z>-46;z-=16){B(0x55606a,s*21.35,3.6,z-2,.4,7.2,.5);redCross(s*21.2,6.3,z+4,.8,-s*HP)}}
 // торцы
 for(const[z,ry]of[[40,PI],[-46,0]]){B(0x84828a,0,3.8,z,42,7.6,1);at(0,0,z+(ry?-.51:.51),ry,()=>{Q(0x3a5a5c,0,.9,.001,42,1.8);for(let u=-18;u<=18;u+=4)if(Math.abs(u)>4)for(const y of[2.7,5.3])win(u,y,1.6,1.5,R,R()<.1)})}
 // двери операционной
 for(const s of[-1,1]){B(0x6a8a8c,s*1.25,1.6,-45.35,2.4,3.2,.14);G(0x8ac8c0,s*1.25,2.3,-45.26,.8,.8,.01);B(0xc0c4c8,s*.25,1.5,-45.24,.08,.9,.06)}B(0x2a3236,0,3.4,-45.3,5.4,.4,.3);sign('ОПЕРАЦИОННАЯ',0,4.1,-45.3,5,.8,0,'#ffe0e0','#6a1014');redCross(0,5.6,-45.3,1.1);
 // колонны и койки на прежних местах
 for(const[x,z]of[[-18,30],[18,28],[2,18],[-9,0],[14,-2],[-17,-22],[18,-30],[0,-32]]){pillar(x,z)}
 BEDS.forEach(([x,z],i)=>{const q=rng(x,z,65),out=x<0?-.62:.62;if(i===2||i===6||i===8)gurney(x,z,q);else{bed(x,z,q);drip(x-out,z-.82)}if(i%2===0)screen(x+out,z+.1,HP,q)});
 // регистратура у стены перед входом
 {const z=24.36;B(0x5a7a7a,-8.5,.56,z+.2,8,1.12,.4);B(0xc0bcb0,-8.5,1.16,z+.24,8.2,.08,.52);for(let u=-12;u<=-5;u+=1.4){Q(0x34504e,u,.56,z+.406,.06,1.0);Q(0x8a1a14,u+.7,.6,z+.408,.34,.08);Q(0x8a1a14,u+.7,.6,z+.41,.08,.34)}
  Q(0x0e1a20,-8.5,2.0,z+.012,7.6,1.5);for(let u=-12.3;u<=-4.7;u+=1.9)B(0xc0c2c4,u,2.0,z+.05,.08,1.56,.08);B(0xc0c2c4,-8.5,2.78,z+.05,7.8,.1,.1);
  for(const u of[-10.6,-6.8]){B(0x14181c,u,1.46,z+.14,.6,.42,.08);G(0x4a90a0,u,1.46,z+.186,.5,.32,.005);B(0x2a2e32,u,1.23,z+.16,.1,.1,.1);B(0xb8b4a0,u+.8,1.23,z+.24,.4,.05,.3,.3)}
  B(0x1c3438,-8.5,3.15,z+.16,5.4,.6,.2);sign('РЕГИСТРАТУРА',-8.5,3.15,z+.27,5,.52,0,'#eaf6f0','#1c4a44')}
 // стулья ожидания и плакаты
 for(let i=0;i<8;i++){const x=7.4+i*.82,z=24.58,c=i%4===2?0x55606a:0x3a5a7a;if(i===5){B(c,x,.14,z+.5,.62,.1,.5,.6,0,1.4);continue}B(c,x,.5,z,.66,.08,.44);B(c,x,.86,z-.18,.66,.56,.06);for(const a of[-.28,.28])B(0x8a9298,x+a,.25,z,.05,.5,.38)}
 // проём: козырёк приёмного отделения и подвесные лампы
 for(const x of[-3.2,5.2]){B(0x55606a,x,1.9,24,.5,3.8,.9);B(0x8a1a14,x,2.6,24.46,.3,.8,.04)}B(0x2a3a3e,1,4.1,24,9,.9,.5);sign('ПРИЁМНОЕ ОТДЕЛЕНИЕ',1.6,4.1,24.27,6.6,.66,0,'#ffffff','#7a1418');redCross(-2.5,4.1,24.3,.55);
 for(const z of[31,16,6,-6,-18,-30])for(const x of[-7,7]){pipe(0x2a2e32,x,5.2,z,.02,1.4);B(0x6a747a,x,4.46,z,.4,.12,1.9);G(z===16&&x>0?0x222a30:0xd8e8f0,x,4.38,z,.28,.04,1.7)}
 // ориентир 1: главный корпус с огромным крестом за дальней стеной
 B(0x6a6874,0,9,-56,34,18,8);B(0x55545e,0,18.4,-56,35,.8,9);for(let y=9;y<16;y+=2.6)for(let u=-15;u<16;u+=2.5){if(Math.abs(u)<4.5)continue;Q(R()<.18?0xd8c890:0x10141e,u,y,-51.98,1.3,1.6,0,R()<.18)}
 redCross(0,13.6,-51.9,3.6);sign('ГОРОДСКАЯ БОЛЬНИЦА № 2',0,9.4,-51.9,15,1.5,0,'#eef4ff','#10202c');
 // ориентир 2: труба котельной и водонапорный бак, 3: скорые за стеной
 cyl12(0x6a3a30,-27,9,10,1.4,18);for(let y=13;y<19;y+=2)cyl12(0xc0bcb0,-27,y,10,1.45,.7);
 for(const a of[-1.4,1.4])for(const b of[-1.4,1.4])pipe(0x3a4044,27+a,5.5,6+b,.14,11);cyl12(0x6a747a,27,12.6,6,2.6,3.4);A('cone',0x3a4044,27,15,6,2.8,1.6,2.8);redCross(24.3,12.6,6,1,-HP);
 for(const[x,z,r]of[[-25,26,.3],[26,-10,-1.2],[-26,-28,2.6]])ambulance(x,z,r);
 // мусор
 for(let i=0;i<150;i++)F(pick([0xa8a69a,0x8a8a80,0x6a7a80],R()),(R()-.5)*40,.029+R()*.004,-42+R()*78,.14+R()*.16,.2+R()*.16,R()*6)});

// ================= ЛАБОРАТОРИЯ =================
const STAIN=0x7a868c,DARK=0x1c2226,GREEN=0x40d890,YEL=0xa88a18;
function biohazard(x,y,z,s,ry=0){at(x,y,z,ry,()=>{disc(YEL,0,0,.01,s);for(let i=0;i<3;i++){const a=i*2.094;disc(0x14100a,Math.sin(a)*s*.42,Math.cos(a)*s*.42,.016,s*.34);disc(YEL,Math.sin(a)*s*.54,Math.cos(a)*s*.54,.022,s*.24)}disc(0x14100a,0,0,.028,s*.14)})}
function flask(x,y,z,c,s,R){if(R()<.5){A('cone',c,x,y+s*.5,z,s*.45,s,s*.45,0,0,0,true);cyl(0x9ab0b4,x,y+s*1.1,z,s*.1,s*.4)}else{A('oct',c,x,y+s*.34,z,s*.36,s*.36,s*.36,0,0,0,true);cyl(0x9ab0b4,x,y+s*.8,z,s*.09,s*.45)}}
// резервуар со светящейся жидкостью и тем, что в нём плавает
function vat(x,z,r,y0,h,c,R){cyl12(STAIN,x,y0+.14,z,r+.08,.28);cyl12(STAIN,x,y0+h-.12,z,r+.08,.24);glow1(shade(c,.72),x,y0+h/2,z,r*.82,h-.45);
 for(let i=0;i<6;i++){const a=i/6*PI*2+.5;pipe(0x3a4448,x+Math.cos(a)*r,y0+h/2,z+Math.sin(a)*r,.045,h-.3)}cyl12(0x3a4448,x,y0+h/2,z,r+.02,.06);
 for(const s of[-1,1]){const zz=z+s*r*.86;B(0x0a2a1c,x,y0+h*.5,zz,r*.34,h*.3,.04);ball(0x0a2a1c,x+.04,y0+h*.7,zz,r*.16,r*.2,.05);for(const a of[-1,1])B(0x0a2a1c,x+a*r*.2,y0+h*.56,zz,r*.09,h*.24,.04,0,0,a*.4);
  for(let i=0;i<4;i++)ball(shade(c,1.4),x+(R()-.5)*r,y0+.4+R()*(h-.9),zz,.035)}
 A('dome',0x55646c,x,y0+h,z,r*.9,r*.4,r*.9);pipe(0x55646c,x,y0+h+r*.4,z,.07,.6)}
function cabinet(x,z,ry,w,h,R){at(x,0,z,ry,()=>{B(0x55646a,0,h/2,0,w,h,.6);for(const f of[-1,1])at(0,0,f*.3,f>0?0:PI,()=>{Q(0x0e1a1e,0,h*.66,.008,w-.14,h*.5);for(const y of[h*.5,h*.66,h*.82]){B(0x8a9aa0,0,y,.02,w-.14,.03,.02);for(let u=-w/2+.2;u<w/2-.15;u+=.2)if(R()<.75)Q(pick([0x3a9a6a,0x9a7a2a,0x4a7aa0,0x8a3a5a],R()),u,y+.12,.014,.1,.18)}Q(0x8a9aa0,0,h*.66,.026,.04,h*.5);Q(0x2a363a,-w*.25,h*.2,.008,w*.42,h*.3);Q(0x2a363a,w*.25,h*.2,.008,w*.42,h*.3);for(const a of[-.06,.06])B(0xc0c4c8,a,h*.24,.03,.03,.14,.03)})})}
function console_(R){ // длина 6 по x, глубина 2.6
 B(0xb4bcbc,0,.5,0,6,1.0,2.6);B(0x14181c,0,.06,0,6.06,.12,2.66);
 for(const f of[-1,1])at(0,0,f*.72,f>0?0:PI,()=>{B(0x55666e,0,1.1,.22,5.8,.1,.8,0,.34);
  for(let u=-2.7;u<2.8;u+=.34)for(let v=0;v<3;v++)if(R()<.7){const c=pick([0x40e080,0xffb020,0xff4030,0x60c8ff,0x8a9096],R());G(c,u,1.14+v*.072,.42-v*.2,.11,.03,.08,0,.34)}
  for(const u of[-2,0,2]){B(0x14181c,u,1.86,-.06,1.6,1.0,.12);G(0x0e3a34,u,1.86,.005,1.44,.84,.01);for(let i=0;i<5;i++)G(u===0?0xff5040:GREEN,u-.6+R()*.3,1.56+i*.14,.015,.3+R()*.8,.025,.005);B(0x2a3238,u,1.3,-.08,.14,.2,.08)}});
 B(0xa0aaac,0,1.9,0,5.9,1.4,.5);for(const x of[-3,-1,1,3])B(0x55646c,x,1.9,0,.14,1.4,.6);B(0x55646c,0,2.62,0,6.06,.12,.7);for(let u=-2.4;u<3;u+=1.2){cyl(0x22282c,u,2.72,0,.1,.12);G(0xff8020,u,2.82,0,.1,.08,.1)}}
function benches(R){ // лабораторные столы 6×2.6 и стеллаж посередине
 for(const s of[-1,1]){const z=s*.82;B(0x8a9aa0,0,.94,z,5.96,.1,.9);for(const x of[-2.85,-.95,.95,2.85])B(0x3a4a52,x,.45,z,.14,.9,.82);B(0x4a5a62,0,.55,z-s*.3,5.8,.7,.08);B(0x3a4a52,0,.2,z,5.8,.05,.7);
  for(let u=-2.6;u<2.7;u+=.42){const q=R();if(q<.55)flask(u,.99,z+(R()-.5)*.4,pick([0x30c878,0xc8a020,0x3090c0,0xb04070],R()),.26+R()*.16,R);else if(q<.68){B(0x22282c,u,1.02,z,.26,.06,.3);B(0x22282c,u,1.2,z-.1,.08,.36,.08);B(0x2a3238,u,1.34,z,.08,.08,.28);cyl(0x8a9096,u,1.22,z+.1,.04,.2,.5)}else if(q<.8){B(0x6a5a3a,u,1.03,z,.36,.06,.14);for(let i=0;i<4;i++)pipe(pick([0x40c880,0xc86040],R()),u-.12+i*.08,1.18,z,.022,.26)}}}
 for(const x of[-2.9,-1,1,2.9])B(0x55646a,x,1.3,0,.1,2.6,.5);for(const y of[.9,1.55,2.1,2.58]){B(0x6a7a82,0,y,0,5.94,.06,.56);if(y<2.5)for(let u=-2.7;u<2.8;u+=.24)if(R()<.6){const h=.18+R()*.22;cyl(pick([0x2a6a4a,0x6a4a1a,0x2a4a6a,0x9aaab0],R()),u,y+.03+h/2,(R()-.5)*.2,.07,h)}}}
function servers(R){ // 2.6 по x, 6 по z
 for(let z=-2.5;z<3;z+=1.0){B(0x9aa4a8,0,1.25,z,2.4,2.5,.9);B(0x55646c,0,2.55,z,2.56,.1,.96);for(const s of[-1,1])at(s*1.201,0,z,s*HP,()=>{Q(0x0a0e12,0,1.3,.004,.78,2.2);for(let y=.4;y<2.4;y+=.2){Q(0x3a464e,0,y,.008,.74,.03);for(let i=0;i<3;i++)if(R()<.55)G(pick([0x40e080,0x40e080,0xffb020,0x40a0ff],R()),-.26+R()*.52,y+.08,.012,.05,.035,.004)}})}
 for(const x of[-.7,0,.7])pipe(x?0x6a5a1c:0x2a5a6a,x,2.72,0,.09,6,HP)}
function tankRow(R){ // 2.6 по x, 6 по z
 B(0x8a969a,0,.28,0,2.6,.56,6);B(YEL,0,.54,0,2.64,.06,6.04);for(let z=-2.8;z<3;z+=.5){Q(0x14100a,1.322,.54,z,.24,.06,HP);Q(0x14100a,-1.322,.54,z,.24,.06,-HP)}
 for(const z of[-1.95,0,1.95])vat(0,z,.84,.56,2.2,z?GREEN:0x50c8c0,R);
 for(const s of[-1,1]){pipe(0x6a5a1c,s*1.1,.8,0,.07,5.8,HP);for(const z of[-.98,.98]){cyl(0x8a9298,s*1.1,.8,z,.12,.14,HP);A('ring',0x9a2418,s*1.24,1.05,z,.13,.13,.3,0,HP)}}}
function endPanel(w,h,R){G(0x35484e,0,h/2+.1,0,w,h-.2,.01);G(0x56686e,0,h-.06,0,w+.06,.08,.03);for(const s of[-1,1])G(0x2fae7c,s*(w/2+.02),h/2,0,.05,h-.1,.03);
 for(let y=.45;y<h-.55;y+=.24){G(0x1a282e,0,y,.008,w-.5,.11,.004);for(let i=0;i<5;i++)if(R()<.45)G(pick([0x40e080,0xffb020,0x40a0ff],R()),-w/2+.45+i*(w-.9)/4,y,.014,.08,.045,.002)}
 G(0x8aa0a0,0,h-.34,.008,w-.7,.24,.004);for(let i=-3;i<4;i++)G(i&1?0x1a1410:0xa88a18,i*(w-.3)/7,.2,.008,(w-.3)/7,.14,.004)}
function ends(half,w,h,alongZ,R){for(const s of[-1,1])alongZ?at(0,0,s*half,s>0?0:PI,()=>endPanel(w,h,R)):at(s*half,0,0,s*HP,()=>endPanel(w,h,R))}
const EQUIP=[tankRow,console_,benches,servers,tankRow,console_];
function bigTank(x,z,r,h,R){const face=x>0?-HP:HP;
 for(let i=0;i<8;i++){const a=i/8*PI*2;pipe(0x2a343a,x+Math.cos(a)*r*.92,.45,z+Math.sin(a)*r*.92,.14,.9)}cyl12(0x3a464e,x,.95,z,r*.98,.2);
 cyl12(0xaab4b8,x,.95+(h-.95)/2,z,r,h-.95);for(let y=2.4;y<h;y+=1.9)cyl12(0x8a9aa2,x,y,z,r+.04,.14);A('dome',0xb4bec2,x,h,z,r,r*.45,r);cyl(0x3a464e,x,h+r*.45,z,.4,.5);pipe(0x6a5a1c,x*.93,h+r*.5,z,.18,Math.abs(x)*.14+2,0,0,HP);
 A('ring',0x9aa6ac,x,h*.98,z,r,r,.4,HP);
 for(const ry of[0,face])at(x,0,z,ry,()=>{ // смотровое окно, лестница, табличка
  B(0x2a343a,0,h*.42,r*.985,.9,h*.5,.12);G(0x30c884,0,h*.42,r*.985+.064,.62,h*.46,.01);for(let y=.2;y<.66;y+=.11)B(0x8a9aa2,0,h*y,r*.985+.08,.9,.07,.04);for(let i=0;i<5;i++)disc(0x80ffc0,(R()-.5)*.4,h*(.22+R()*.4),r*.985+.072,.04,0,true)});
 at(x,0,z,face*.45,()=>{for(const s of[-.24,.24])B(0x14181c,s,h/2,r+.08,.05,h,.05);for(let y=.4;y<h;y+=.45)B(0x14181c,0,y,r+.08,.48,.04,.04)});
 at(x,0,z,face*1.35,()=>{biohazard(0,2.6,r+.04,.55);Q(0xc0bcb0,0,1.6,r+.03,1.3,.4);Q(0x14181c,0,1.6,r+.036,1.0,.1)});
 at(x,0,z,face*-.5,()=>{cyl(0x8a9298,0,1.5,r+.12,.22,.2,HP);A('ring',0x9a2418,0,1.5,r+.3,.34,.34,.35);disc(0xc8c4b0,0,2.4,r+.06,.24);Q(0x8a1a14,.05,2.44,r+.07,.03,.18,0,false,-.8)});}
chapter('lab',R=>{
 // пол: стальные плиты, решётки, разметка опасной зоны
 for(let x=-24;x<=24;x+=4)for(let z=-46;z<=40;z+=4){if(Math.abs(x)<3)continue;F(pick([0x243034,0x283438,0x202a2e],R()),x,.0232,z,3.9,3.9);if(R()<.1){for(let i=-3;i<4;i++)F(0x0a1012,x+i*.3,.025,z,.12,1.8)}}
 for(const s of[-3.15,3.15])for(let z=42;z>-48;z-=1.3)F(((z/1.3|0)&1)?0x14100a:0x9a7c14,s,.031,z,.36,1.3);for(let z=40;z>-48;z-=3)F(0x3a484c,0,.03,z,5.6,.12);
 // стены: панели, окна наблюдения, трубы
 for(const s of[-1,1]){B(0x4a585e,s*26,2.6,-6,.6,5.2,96);B(0x2a343a,s*25.66,.35,-6,.1,.7,96);B(0x8a9aa2,s*25.66,4.9,-6,.14,.18,96);
  at(s*25.69,0,0,-s*HP,()=>{for(let z=40;z>-54;z-=6){const u=s*z;Q(0x1c262a,u+3,2.6,.004,.1,4.8);if(((z+2)/6&1)===0){Q(0x8a9aa2,u,2.3,.008,4.3,1.9);Q(0x0e3430,u,2.3,.012,4.0,1.66,0,true);Q(0x8a9aa2,u,2.3,.016,.08,1.66);for(const a of[-1.2,1.1]){Q(0x041210,u+a,1.9,.02,.7,.86);disc(0x041210,u+a,2.5,.02,.24)}}
    else{Q(0x6a7a82,u,1.5,.008,2,2.8);Q(0x2a343a,u,1.5,.012,.06,2.8);biohazard(u,3.6,.02,.55);G(0xff4030,u+1.3,2.6,.02,.12,.2,.01)}}});
  for(const[y,c,r]of[[3.7,0x6a5a1c,.16],[4.25,0x2a5a6a,.12],[.95,0x7a3a1c,.1]])pipe(c,s*25.4,y,-6,r,96,HP);for(let z=40;z>-54;z-=8)for(const y of[3.7,4.25])cyl(0x8a9298,s*25.4,y,z,.2,.2,HP)}
 // большие резервуары и установки (коллизии прежние)
 for(const[x,z,r,h]of[[-18,30,3,7],[19,26,3.4,9],[-20,8,3,8],[20,-4,3,7],[-19,-34,3.4,10],[20,-32,3,8]])bigTank(x,z,r,h,rng(x,z,67));
 [[-8,24,0],[9,16,1],[-12,-2,1],[10,2,0],[-9,-16,0],[9,-38,1]].forEach(([x,z,ry],i)=>{const q=rng(x,z,69),kind=EQUIP[i];
  // пульты и столы рисуются вдоль x, баки и серверы — вдоль z
  const alongX=kind===console_||kind===benches;at(x,0,z,alongX?(ry?0:HP):(ry?HP:0),()=>{kind(q);if(kind===console_)ends(3.02,2.3,2.4,false,q);else if(kind===benches)ends(3.0,1.0,2.6,false,q);else if(kind===servers)ends(2.96,2.3,2.5,true,q)})});
 // трубные мосты (опоры на прежних местах)
 for(const z of[34,12,-10]){for(const x of[-13,13]){B(0x3a464e,x,3.4,z,.34,6.8,.34);B(YEL,x,.7,z,.4,1.2,.4);for(const y of[.4,.8,1.2])B(0x14100a,x,y,z,.42,.16,.42)}
  for(const y of[6.0,6.9])B(0x3a464e,0,y,z,50,.14,.5);for(let x=-24;x<25;x+=2)B(0x3a464e,x,6.45,z,.07,1.2,.07,0,0,(x/2&1)?.7:-.7);
  for(const[y,c,r]of[[6.34,0x6a5a1c,.22],[7.25,0x2a5a6a,.26],[5.72,0x7a3a1c,.14]]){pipe(c,0,y,z+.05,r,50,0,0,HP);for(let x=-20;x<24;x+=7)cyl(0x8a9298,x,y,z+.05,r+.08,.2,0,0,HP)}}
 // вывеска на ближнем мосту
 B(DARK,0,5.0,34.3,11.4,1.0,.2);for(const x of[-4.5,4.5])pipe(DARK,x,5.75,34.3,.05,.7);biohazard(-4.9,5.0,34.42,.45);biohazard(4.9,5.0,34.42,.45);sign('ЛАБОРАТОРИЯ «ВЕКТОР» · СЕКТОР Б',0,5.0,34.42,8.6,.7,0,'#ffe080','#141c1c');
 // ориентир 1: реакторный корпус с гигантской камерой за дальним краем
 B(0x34424a,0,7,-58,34,14,12);for(let x=-15;x<16;x+=3)Q(0x22282c,x,7,-51.98,.14,14);
 cyl12(0x55646c,0,1.2,-49.6,3.2,2.4);glow1(0x1c8a5c,0,7.4,-49.6,2.3,10);for(let i=0;i<8;i++){const a=i/8*PI*2;pipe(0x2a343a,Math.cos(a)*2.5,7.4,-49.6+Math.sin(a)*2.5,.14,10)}for(const y of[4.5,8,11])cyl12(0x55646c,0,y,-49.6,2.62,.3);
 cyl12(0x55646c,0,13,-49.6,3,1.4);A('dome',0x55646c,0,13.7,-49.6,3,1.6,3);B(0x041a10,0,7,-47.24,1.2,4,.06);ball(0x041a10,0,9.6,-47.24,.7,.8,.06);for(const s of[-1,1])B(0x041a10,s*.9,7.6,-47.24,.3,2.6,.06,0,0,s*.5);
 for(const x of[-12,12]){biohazard(x,9,-51.9,2.2);for(let y=3;y<6;y+=1.4)for(let u=-3;u<4;u+=2)G(0x2a8a6a,x+u,y,-51.95,1.2,.5,.04)}
 lampGlow(0,8,-46,8,0x40ff90,.45);
 // ориентир 2: две криокамеры-башни за стенами
 for(const[x,z]of[[-31,16],[31,0]]){cyl12(0x3a464e,x,2,z,3,4);glow1(0x1c8a5c,x,9,z,2.2,10);for(let i=0;i<6;i++){const a=i/6*PI*2;pipe(0x2a343a,x+Math.cos(a)*2.35,9,z+Math.sin(a)*2.35,.16,10)}for(const y of[6,9,12])cyl12(0x55646c,x,y,z,2.5,.3);cyl12(0x55646c,x,14.6,z,2.9,1.3);A('dome',0x55646c,x,15.2,z,2.9,1.4,2.9);G(0xff4030,x,17,z,.4,.4,.4)}
 // ориентир 3: градирни и трубы вдали
 for(const x of[-30,30]){cyl12(0x4a565e,x,8,-72,6,16);cyl12(0x6a767e,x,17,-72,5,2.4)}
 for(let i=0;i<7;i++){const x=-60+i*20,h=24+i%3*8;A('taper',0x3a4248,x,h/2,-90,3.2,h,3.2);for(const y of[h-1,h-4])cyl12(0x7a2a1c,x,y,-90,2.2,.9);G(0xff3020,x,h+.3,-90,.6,.3,.6)}
 // светящиеся люки под решётками
 for(const s of[-1,1])for(const z of[31,20,7,-10,-27]){const x=s*5.4;F(0x8a969c,x,.027,z,2.5,2.5);A('top',0x1fa46c,x,.031,z,1.9,1,1.9,0,0,0,true);for(let i=-3;i<4;i++)F(0x1c262a,x+i*.28,.036,z,.08,2.0);for(const d of[-1.1,1.1])for(let i=-1;i<2;i++)F(0x9a7c14,x+i*.7,.037,z+d,.4,.16)}
 // капли, бумага, осколки
 for(let i=0;i<120;i++){const x=(R()-.5)*46,z=-44+R()*82;if(i<20)disc(0,x,0,z,0);else F(pick([0x8ab0a8,0x8a8a80,0x5a7a72],R()),x,.029+R()*.004,z,.08+R()*.14,.12+R()*.16,R()*6)}
 for(const[x,z,r]of[[-5,18,1.1],[6,-6,1.5],[-6,-30,1.2]]){for(let i=0;i<7;i++)F(0x1a6a44,x+(R()-.5)*r,.027+i*.0002,z+(R()-.5)*r,r*(.4+R()*.5),r*(.3+R()*.4),R()*3)}});

// ================= МОСТ =================
const CONC=0x6c6a66,CONC2=0x55534f,OLIVE=0x3e462c;
function pylon(z){for(const s of[-1,1]){const x=s*10.4;
 B(CONC2,x,-.3,z,3.2,1.8,5);B(CONC,x,.9,z,2.6,.7,4);frustum(CONC,x,1.2,z,2.3,3.2,1.7,2.4,11);frustum(CONC,x,12.2,z,1.7,2.4,1.3,1.8,11);B(CONC2,x,23.5,z,1.8,.8,2.4);
 for(let y=2.2;y<6;y+=.62)B(y%1.24<.62?0x9a2418:0xb8b4a8,x-s*.04,y,z,2.3-(y-1.2)*.05+.06,.62,3.2-(y-1.2)*.07+.06);
 G(0xff3020,x,24.3,z,.5,.6,.5);B(CONC2,x-s*1.1,9,z,.5,.5,2.6)}
 for(const[y,h]of[[11.4,1.5],[20.6,1.2]]){B(CONC,0,y,z,19.6,h,1.4);B(CONC2,0,y+h/2+.08,z,19.8,.18,1.6);for(let x=-8;x<9;x+=1.6)B(CONC2,x,y,z+.72,.14,h,.08)}
 for(const s of[-1,1])B(CONC2,s*5,16,z,.7,12.2,.7,0,0,s*.86)}
function tower(x,z,face){for(const a of[-.8,.8])for(const b of[-.8,.8])pipe(0x3a3e30,x+a,1.9,z+b,.1,3.8);for(const b of[-.8,.8])for(const s of[-1,1])B(0x3a3e30,x,1.9,z+b,.07,4.1,.07,0,0,s*.4);
 B(0x4a4434,x,3.9,z,2.3,.16,2.3);B(OLIVE,x,4.45,z,2.1,.95,2.1);for(const a of[-.98,.98])for(const b of[-.98,.98])B(0x2a2e22,x+a,5.3,z+b,.1,.8,.1);frustum(0x2a3022,x,5.7,z,2.7,2.7,.5,.5,.55);
 for(let i=0;i<10;i++)B(0x5a5238,x-.9+(i%5)*.45,5.0,z+(i<5?1.06:-1.06),.42,.2,.2,(i%3-1)*.1);
 G(0xfff4c8,x+face*.9,5.25,z+.6,.3,.34,.34);B(0x1a1c1e,x+face*.7,5.25,z+.6,.24,.4,.4);
 B(0x2a2e22,x+face*1.06,4.5,z,.04,.4,.9);Q(0xc0bcb0,x+face*1.085,4.5,z,.7,.2,face*HP)}
function sacks(x,z,len,rows,R){for(let r=0;r<rows;r++)for(let u=-len/2+.3+(r%2)*.28;u<len/2-.2;u+=.56)B(pick([0x5a5238,0x4a4630,0x64583a],R()),x,.12+r*.2,z+u,.5,.2,.58,(R()-.5)*.25)}
function jersey(u,z){at(u,0,z,0,()=>{B(CONC2,0,.14,0,1.8,.28,.66);frustum(CONC,0,.28,0,1.76,.54,1.76,.28,.7)})}
function apc(x,z,ry){at(x,0,z,ry,()=>{for(const s of[-1,1]){for(const b of[-1.35,0,1.35]){cyl12(0x101214,s*.86,.48,b,.48,.34,0,0,HP);disc(0x3a4028,s*1.04,.48,b,.2,s*HP)}B(OLIVE,s*.9,1.0,0,.26,.14,4.1)}
  frustum(OLIVE,0,.62,0,1.56,3.9,1.96,4.2,.5);frustum(0x4a5232,0,1.12,-.2,1.96,3.8,1.46,3.1,.66);frustum(0x343c26,0,1.78,-.3,1.1,1.3,.86,1.0,.4);pipe(0x1c1e18,0,2.02,.85,.07,1.5,HP);B(0x1c1e18,0,2.26,-.6,.4,.12,.4);
  for(const a of[-.4,.4])Q(0x14242e,a,1.55,1.588,.5,.18,0);for(const a of[-.7,.7])G(0xfff0c0,a,.98,2.12,.22,.14,.03);for(const s of[-1,1]){Q(0xc0bcb0,s*.9,1.34,-.9,.55,.34,s*HP);Q(0x9a2418,s*.905,1.34,-.9,.12,.26,s*HP);B(0x2a2e22,s*.9,1.3,.4,.06,.36,.8)}
  pipe(0x1a1c18,-.6,2.5,-1.6,.015,1.6)})}
// разбитая машина: вдавленный капот, копоть, открытая дверь, осколки
function wrecked(x,z,ry,R){at(x,0,z,ry,()=>{B(0x1c1e20,0,1.18,1.55,1.5,.05,1.0,(R()-.5)*.1,-.7-R()*.3);B(0x0c0c0c,0,1.04,1.45,1.3,.1,.9);
  for(let i=0;i<9;i++){const s=R()<.5?-1:1;Q(pick([0x14100e,0x2a1c14,0x3a2010],R()),s*.93,.5+R()*.55,(R()-.5)*3.4,.3+R()*.6,.14+R()*.3,s*HP,false,R()*3)}
  for(const s of[-1,1])if(R()<.6)at(s*.9,0,.55,s*(.7+R()*.5),()=>{B(0x3a4048,s*.02,.78,-.5,.07,.62,1.0);B(0x14242e,s*.02,1.26,-.5,.03,.34,.86)});
  for(let i=0;i<22;i++)F(pick([0x9ac0c8,0x6a8a92],R()),(R()-.5)*3.4,.076+R()*.004,(R()-.5)*5.4,.05+R()*.1,.04+R()*.08,R()*6);
  cyl12(0x101214,1.5+R()*.4,.16,-1+R()*2,.38,.22);F(0x0a0806,(R()-.5),.0745,(R()-.5)*2,2.6,3.2,R()*3)})}
{const prev=CITY.car;CITY.car=function(m,x,z,ry,big){if(MAPS.theme()==='bridge'&&(Math.abs(x-4.6)<.05&&z===40||x===-4&&z===48))return smooth(()=>apc(x,z,ry));return prev.apply(this,arguments)}}
chapter('bridge',R=>{
 // полотно: швы, разметка, копоть
 for(let z=-80;z<84;z+=8){F(0x0c0e10,0,.072,z,18.4,.14);for(let x=-8.4;x<9;x+=.8)F(0x55585c,x,.0725,z,.3,.2,.4)}
 for(let z=-84;z<84;z+=4)F(0x9a968a,0,.074,z,.18,2.2);for(const s of[-1,1]){F(0x9a968a,s*7.9,.074,0,.14,168);F(0x8a7218,s*.34,.0738,0,.1,168)}
 // ограждение: бордюр, стойки, две трубы, местами проломлено
 for(const s of[-1,1]){const broken=z=>s>0?z>4&&z<12:z>-48&&z<-40;
  for(let z=-84;z<84;z+=4){const zc=z+2;if(broken(z)){B(CONC2,s*8.9,.1,zc,.5,.2,1.2,(R()-.5)*.5);pipe(0x3a4448,s*9.5,.5,zc,.07,3.4,HP+.3,s*.4);for(const d of[-1.6,1.6])B(0xc8a020,s*9.0,.62,zc+d,.08,1.0,.08,0,0,s*.3);B(0xc82a18,s*9.0,.86,zc,.03,.12,3.4,0,(R()-.5)*.1);continue}
    B(CONC,s*9.05,.19,zc,.56,.38,3.96);B(0x1a1c1e,s*8.76,.19,zc,.02,.14,3.6);for(const d of[0,2]){B(0x3a4448,s*9.1,.86,z+d+1,.14,.96,.14);B(0x8a7a20,s*9.02,1.0,z+d+1,.02,.14,.12)}
    for(const y of[.86,1.34])pipe(0x55646a,s*9.1,y,zc,y>1?.08:.055,4,HP)}
  // боковые мостки за перилами и фермы под ними
  B(0x34363a,s*10.5,-.02,0,2.4,.12,168);B(CONC2,s*11.75,.05,0,.3,.5,168)}
 // пилоны и ванты
 for(const z of[34,-28]){pylon(z);for(const s of[-1,1])for(const k of[-1,1])for(let i=1;i<6;i++){const l=i*5.4,h=22-i*.5,len=Math.hypot(l,h);B(0x1c2024,s*9.7,h/2+.8,z+k*l/2,.1,len,.1,0,-k*Math.atan2(l,h))}}
 // блокпост: ферма с надписью, прожекторы, вышки, мешки, блоки, шлагбаумы
 {const z=44.6;for(const s of[-1,1]){B(0x3a3e30,s*9.1,2.9,z,.34,5.8,.34);for(let y=.4;y<1.8;y+=.45)B(y%.9<.45?0xc8a020:0x14100a,s*9.1,y,z,.38,.24,.38)}
  for(const y of[4.6,5.8])B(0x3a3e30,0,y,z,18.4,.16,.3);for(let x=-8.6;x<9;x+=1.2)B(0x3a3e30,x,5.2,z,.08,1.3,.08,0,0,(Math.round((x+8.6)/1.2)&1)?.75:-.75);
  B(0x14181a,0,5.2,z+.2,9.6,1.0,.1);sign('СТОЙ! КАРАНТИН · БЛОКПОСТ',0,5.2,z+.27,9.2,.82,0,'#ffd860','#4a0e0a');
  for(const x of[-7,-5.6,5.6,7]){B(0x1a1c1e,x,4.34,z+.1,.5,.3,.34);G(0xfff4d0,x,4.32,z+.28,.4,.2,.02)}for(const x of[-8.6,8.6])G(0xff3020,x,6.1,z,.34,.34,.34)}
 for(const s of[-1,1]){tower(s*11,43,-s);
  // шлагбаум поднят
  B(0x3a3e30,s*8.75,.6,40.5,.34,1.2,.34);for(let i=0;i<8;i++)B(i%2?0xc82a18:0xc8c4b8,s*(8.7+i*.07),1.3+i*.54,40.5,.14,.56,.12,0,0,-s*.13);
  sacks(s*9.9,49,5,5,R);sacks(s*9.9,37,4,4,R);
  B(OLIVE,s*10.5,.6,54,1.6,1.1,2.4);frustum(0x4a5232,s*10.5,1.15,54,1.6,2.4,.1,2.4,.8);Q(0x1a1c14,s*10.5,.6,55.21,.9,.9);
  for(const z of[47,35.5])for(let i=0;i<3;i++)cyl(pick([0x5a2a1a,0x3a4a2a],R()),s*(10+i*.55),.48,z+(i&1)*.4,.27,.9)}
 tower(-11,-36,1);
 for(const s of[-1,1]){jersey(s*10.2,31);jersey(s*10.2,57);for(let u=30;u<58;u+=1.5)A('ring',0x55585c,s*11.4,.55,u,.34,.34,.3,0,HP)}
 // разбитые машины на прежних местах
 for(const[x,z,r]of[[4.6,40,2.8],[-5,26,.1],[3.4,-14,1.2],[-4.6,-24,.4],[5,-52,2.6]])if(!(x===4.6&&z===40))wrecked(x,z,r,rng(x,z,71));
 // пульт подъёмного пролёта
 B(0x34423a,6.6,.62,10.6,1.2,1.24,.6);B(0xc8a020,6.6,.12,10.6,1.26,.2,.66);B(0x55666a,6.6,1.3,10.66,1.16,.08,.62,0,.4);for(let i=0;i<4;i++)G([0x40e080,0xff4030,0xffb020,0x40e080][i],6.2+i*.27,1.37,10.74,.12,.05,.1,0,.4);pipe(0x2a2e32,7.1,2,10.4,.03,1.4);G(0x9affc0,7.1,2.72,10.4,.1,.1,.1);
 const leaf=levelG.children.find(o=>o.isGroup&&o.position.z===-3);
 if(leaf)MAPS.add(leaf,()=>{F(0x26282c,0,.262,-5.5,18.3,10.9);for(const s of[-1,1]){F(0x9a968a,s*7.9,.268,-5.5,.14,10.9);F(0x8a7218,s*.34,.268,-5.5,.1,10.9);B(0x3a4448,s*9.05,.5,-5.5,.2,.5,11);for(let z=-.6;z>-11;z-=1.6)B(0x55646a,s*9.05,1.0,z,.1,.6,.1);pipe(0x55646a,s*9.05,1.32,-5.5,.07,11,HP)}
  for(let i=0;i<18;i++)F(i%2?0x14100a:0xb89018,-8.5+i,.27,-10.5,.98,.8);for(let z=-1.4;z>-9.6;z-=2)F(0x9a968a,4,.268,z,.16,1.1),F(0x9a968a,-4,.268,z,.16,1.1);for(let x=-7.8;x<8;x+=2.6)B(0x1c2024,x,-.36,-5.5,.3,.2,10.8)},true,true);
 // ориентир: обрушенный соседний мост и сбитый вертолёт в воде
 for(const[x,z]of[[-38,30],[-38,-6]]){B(CONC2,x,6,z,5,14,5);B(CONC,x,13.4,z,8,1.4,6)}B(0x34383c,-38,14.4,44,8,1.1,24);B(0x34383c,-38,9,13,8,1.1,22,0,.52);B(0x34383c,-38,3,-20,8,1.1,20,0,-.38);for(let z=34;z<56;z+=3)for(const s of[-3.8,3.8])B(0x3a4448,-38+s,15.6,z,.16,1.4,.16);
 at(24,.4,14,-.7,()=>{ball(OLIVE,0,1,0,1.9,1.4,3.2);B(0x14242e,0,1.3,2.7,1.8,.8,.5,0,-.3);B(OLIVE,0,2.6,-4.4,.7,.7,5.4,0,.42);B(0x2a2e22,0,4.1,-6.8,.14,2.4,.7);B(0x14161a,0,2.5,0,.3,.6,.3);B(0x1a1c1e,0,2.85,0,13,.08,.5,.5,0,.09);B(0x1a1c1e,0,2.85,0,.5,.08,9,.5,.12);G(0xff6a10,.6,.9,-1.8,.7,.4,.5)});lampGlow(24,2.2,12,5,0xff8030,.6);
 // город на том берегу
 for(let i=0;i<17;i++){const x=-78+i*9.6+(R()-.5)*3,h=8+R()*24,w=5+R()*4,z=-116-R()*14,c=pick([0x20303a,0x283844,0x1a2830],R());B(c,x,h/2,z,w,h,6);if(R()<.4)A('gable',c,x,h,z,w,1+R()*2,6);else if(R()<.5)B(c,x,h+1.2,z,w*.4,2.4,3);
  for(let y=2;y<h-1;y+=2.4)for(let u=-w/2+.9;u<w/2-.6;u+=1.6)if(R()<.12)G(pick([0xc8a858,0x9ab8c8],R()),x+u,y,z+3.05,.6,.9,.02)}
 // корабли, буи, краны
 for(const[x,z]of[[34,-26],[-24,-64]])keep(()=>MAPS.T.MARK.ship[1](x,z,R));for(const[x,z]of[[30,40],[-22,6],[24,-70]]){cyl12(0xb0281c,x,.5,z,.8,1);A('cone',0xb0281c,x,1.5,z,.8,1,.8);G(0xff4030,x,2.1,z,.24,.24,.24)}
 for(const x of[-48,42])keep(()=>MAPS.T.MARK.crane[1](x,-96,R))});

// ================= АРХИВ =================
const BIND=[0x9a3a2e,0x3a6a80,0x86863a,0x44804e,0xb09c64,0x6a5484,0x5a6064,0xb07e40];
const WOODA=0x4a3420,WOODB=0x2e2014;
// корешки папок на полке: u — вдоль, смотрят в +z
function spines(u0,u1,y,z,R){for(let u=u0;u<u1-.08;){const w=.09+R()*.12;if(R()<.07){u+=w*2.4;continue}const h=.4+R()*.14,c=BIND[R()*BIND.length|0],uu=u+w/2;Q(c,uu,y+h/2,z,w*.9,h);if(R()<.6)Q(0x9a9684,uu,y+h*.66,z+.004,w*.62,.07);u+=w}}
// стеллаж длиной len вдоль x, две стороны; ящики сверху
function rack(len,h,R,two=true){const n=Math.max(1,Math.round(len/1.6)),w=len/n;B(WOODB,0,h/2,0,len,h,.1);
 for(let i=0;i<=n;i++)B(WOODA,-len/2+i*w,h/2,0,.09,h+.04,1.0);const rows=Math.round((h-.1)/.66);
 for(let r=0;r<=rows;r++){const y=.08+r*(h-.1)/rows;B(WOODA,0,y,0,len,.06,.98);if(r<rows)for(const f of two?[-1,1]:[1])at(0,0,0,f>0?0:PI,()=>spines(-len/2+.07,len/2-.07,y+.03,.44,R))}
 for(let i=0;i<n;i++){if(R()<.55)B(pick([0x7a6640,0x8a7450,0x5a5a50],R()),-len/2+(i+.5)*w,h+.17,(R()-.5)*.2,w*.6,.3,.6,(R()-.5)*.4)}}
function deskLamp(x,y,z){cyl(0x8a6a20,x,y+.03,z,.1,.04);pipe(0x8a6a20,x,y+.2,z,.015,.34);B(0x1c6a44,x,y+.38,z+.05,.34,.1,.16);G(0xffe0a0,x,y+.322,z+.06,.28,.012,.12);disc(0x6a5418,x,.03,z,0)}
function desk(x,z,ry,R){at(x,0,z,ry,()=>{B(WOODA,0,.76,0,1.7,.07,.56);B(WOODB,-.62,.38,0,.4,.74,.5);B(WOODB,.76,.38,0,.07,.74,.5);for(const y of[.2,.46,.66])B(0x8a7a40,-.62,y,.262,.12,.03,.02);
  F(0x2a4a3a,.1,.797,.02,.6,.4);F(0xc0bcae,.14,.8,.04,.24,.32,(R()-.5));for(let i=0;i<4;i++)B(BIND[R()*BIND.length|0],.62,.83+i*.07,(R()-.5)*.08,.32,.065,.24,(R()-.5)*.5);deskLamp(-.56,.79,-.04);
  B(0x3a2418,.1,.46,.52,.46,.07,.44,.3);B(0x3a2418,.16,.78,.74,.46,.5,.06,.3);for(const a of[-.18,.18])for(const b of[-.17,.17])B(0x1c140c,.1+a,.22,.52+b,.05,.44,.05)})}
// картотека вместо обычного ящика
function catalogue(s,R){B(WOODA,0,(s-.06)/2+.06,0,s*.96,s-.16,s*.96);B(WOODB,0,.05,0,s,.1,s);B(0x6a4a28,0,s-.035,0,s*1.04,.07,s*1.04);
 for(let k=0;k<4;k++)at(0,0,0,k*HP,()=>{for(let i=-1;i<2;i++)for(let j=0;j<3;j++){const u=i*s*.29,y=s*.22+j*s*.24;Q(0x6a4c2c,u,y,s*.482,s*.26,s*.21);Q(0xc8c0a4,u,y+s*.035,s*.485,s*.13,s*.06);Q(0x9a7a28,u,y-s*.045,s*.486,s*.07,s*.025)}});
 deskLamp(0,s,0)}
{const prev=crate;crate=function(x,z,s=1.1){if(MAPS.theme()!=='archive')return prev(x,z,s);smooth(()=>at(x,0,z,0,()=>catalogue(s,rng(x,z,73))));SOL.push({x,z,hx:s/2,hz:s/2,top:s})}}
function archWall(x,z,w,d,h){const R=rng(x,z,75);at(x,0,z,0,()=>{B(0x8a948c,0,h/2,0,w,h,d*.9);B(0x3a5a56,0,.6,0,w+.02,1.2,d);B(0xb8bcb4,0,1.24,0,w+.04,.08,d+.06);B(0x2a3432,0,h+.05,0,w+.1,.12,d+.1);
  for(const f of[-1,1])at(0,0,f*d/2,f>0?0:PI,()=>{for(let u=-w/2+.4;u<w/2;u+=.4)Q(0x25403c,u,.66,.008,.016,1.0);for(const y of[.45,.85])Q(0x25403c,0,y,.008,w,.016);
    // окошко палаты и список
    Q(0xb8bcb4,-1.2,2.05,.012,1.3,.9);Q(0x0c1618,-1.2,2.05,.016,1.14,.74);for(let i=-2;i<3;i++)Q(0x8a948c,-1.2+i*.23,2.05,.02,.03,.74);Q(0xc8c4b4,.6,2.0,.012,.5,.66);for(let i=0;i<5;i++)Q(0x2a2e30,.6,2.22-i*.1,.016,.36,.022);
    if(R()<.7)Q(0x3a0a0e,(R()-.5)*(w-1.5),.7+R(),.02,.3+R()*.5,.5,0,false,R())})});SOL.push({x,z,hx:w/2,hz:d/2,top:h})}
{const prev=wall;wall=function(x,z,w,d,h){if(MAPS.theme()!=='archive')return prev(x,z,w,d,h);smooth(()=>archWall(x,z,w,d,h))}}
function hangLamp(x,y,z,on=true){pipe(0x1c2022,x,y+.75,z,.015,1.2);cyl(0x8a6a20,x,y+.14,z,.09,.12);A('cone',0x1c5a3c,x,y,z,.46,.3,.46);on?A('disc',0xffe4a8,x,y-.152,z,.38,.38,1,HP,0,0,true):disc(0,x,y,z,0)}
chapter('archive',R=>{
 // пол: тёмный паркет и дорожка
 for(let x=-14.4;x<=14.4;x+=1.2)for(let z=-52;z<41;z+=3){F(pick([0x34281c,0x3c2e20,0x2c2218],R()),x,.0234,z+((x/1.2|0)&1)*1.5,1.16,2.94)}
 F(0x4a1c1a,0,.0262,-6,2.6,92);for(const s of[-1,1])F(0x8a6a2a,s*1.24,.0266,-6,.08,92);
 // стены по бокам: сплошные стеллажи под потолок
 for(const s of[-1,1]){B(0x4a544e,s*15.8,2.9,-5,.6,5.8,98);at(s*15.05,0,-5,-s*HP,()=>{const n=60,w=1.6,len=n*w;
   for(let i=0;i<=n;i++)B(WOODA,-len/2+i*w,2.3,0,.1,4.6,.5);for(let r=0;r<=6;r++){const y=.1+r*.74;B(WOODA,0,y,0,len,.07,.52);if(r<6)for(let i=0;i<n;i++)spines(-len/2+i*w+.08,-len/2+(i+1)*w-.08,y+.035,.2,R)}
   B(WOODB,0,4.72,0,len,.16,.6);for(let i=2;i<n;i+=6){Q(0xc8c4b0,-len/2+i*w,4.72,.31,.5,.14);if(i%12===2){ // лестница на рельсе
      at(-len/2+i*w+.5,0,.55,0,()=>{for(const a of[-.3,.3])B(0x8a6a3a,a,2.2,0,.07,4.5,.07,0,-.08);for(let y=.35;y<4.4;y+=.36)B(0x8a6a3a,0,y,.18-y*.08,.6,.05,.08)})}}
   B(0x55606a,0,4.42,.34,len,.05,.05)})}
 // торцы
 for(const z of[43,-53.5])for(const s of[-1,1]){B(0x5a645e,s*9.5,2.9,z,13,5.8,.6);at(s*9.5,0,z+(z>0?-.6:.6),z>0?PI:0,()=>rack(11,3.4,R,false))}
 // стеллажи в зале (коллизии прежние)
 for(const[x,z,ry]of[[-4,24,0],[4,10,0],[-4.4,6,1],[4.6,-8,1],[-3.6,-18,0],[8,-28,0],[-8,-28,0],[4,-40,1],[-6,-40,1]]){const q=rng(x,z,77);
  at(x,0,z,ry?0:HP,()=>{rack(ry?4.6:5,2.8,q);for(const s of[-1,1]){const e=s*((ry?4.6:5)/2+.05);B(0x6a5030,e,1.4,0,.03,2.7,.86);for(const y of[.5,1.4])B(WOODB,e+s*.02,y,0,.02,.06,.86);Q(0xc8c4b0,e,2.2,0,.56,.34,s*HP);Q(0x1c2426,e+s*.004,2.2,0,.4,.08,s*HP)}})}
 // палаты: стеклянные перегородки, койки, столы с лампами
 for(const z of[30,18,-2,-14])for(const s of[-1,1]){const x=s*11.6,q=rng(x,z,79),zz=z+2.6;
  for(const d of[-.8,0,.8])B(0x8a9a9c,s*8.4,1.5,zz+d,.1,3,.07);for(const y of[.06,1.1,2.96])B(0x8a9a9c,s*8.4,y,zz,.1,.1,1.66);for(const d of[-.4,.4]){Q(0x3a5a5c,s*8.4,.58,zz+d,.72,.96,-s*HP);Q(0x9ac0c4,s*8.39,2.1,zz+d,.06,1.3,-s*HP,false,.5)}
  bed(x+s*1.4,z+1.4,q);
  desk(s*13.9,z+3.95,PI,q);
  B(0x1a2a2c,s*8.34,3.5,z+4.2,.14,.76,1.5);sign('ПАЛАТА '+(s>0?17+(18-z)/4|0:21+(30-z)/6|0),s*8.25,3.5,z+4.2,1.34,.56,-s*HP,s>0&&z===18?'#ff4a4a':'#b8e8e0','#14282a')}
 // балки и подвесные лампы
 for(let z=38;z>-52;z-=9){B(0x2a3234,0,5.45,z,31,.34,.34);for(const x of[-9,9])for(const k of[-1,1])B(0x2a3234,x+k*.6,5.0,z,.14,1.3,.14,0,0,k*.8);for(const x of[-7,0,7])hangLamp(x,x?3.95:4.2,z-2,!(z===20&&x>0))}
 // ориентир 1: арка с вывеской над проходом
 for(const s of[-1,1]){B(WOODB,s*4.9,4.55,27,.34,1.9,.5)}B(WOODB,0,5.3,27,10.6,.34,.6);B(WOODB,0,3.86,27,9.9,.14,.55);at(0,3.92,27,0,()=>{for(let r=0;r<1;r++)for(const f of[-1,1])at(0,0,0,f>0?0:PI,()=>spines(-4.6,4.6,.02,.22,R))});B(WOODA,0,3.9,27,9.7,.05,.5);
 B(0x14201e,0,4.82,27.3,7.6,.72,.1);sign('АРХИВ · СЕКТОР 21 · ПАЦИЕНТЫ',0,4.82,27.36,7.2,.6,0,'#e8dcb0','#1c2c24');
 // ориентир 2: круглая гермодверь в конце зала
 {const z=-53;cyl12(0x55606a,0,2.7,z,2.9,.5,HP);cyl12(0x3a464e,0,2.7,z+.2,2.4,.3,HP);A('ring',0x8a949a,0,2.7,z+.42,1.2,1.2,.5);for(let i=0;i<6;i++){const a=i*PI/6;B(0x8a949a,0,2.7,z+.42,2.4,.14,.1,0,0,a)}cyl(0x8a949a,0,2.7,z+.5,.3,.3,HP);for(let i=0;i<12;i++){const a=i/12*PI*2;disc(0x8affc0,Math.sin(a)*2.65,2.7+Math.cos(a)*2.65,z+.27,.12,0,true)}B(0x2a3432,0,2.9,z-.2,6.6,5.8,.2)}
 // ориентир 3: большие часы и гора папок
 {const z=-9,y=4.5;pipe(0x2a2e32,0,5.1,z,.06,.7);cyl12(WOODB,0,y,z,.66,.34,HP);for(const f of[-1,1]){disc(0xd8d4c0,0,y,z+f*.175,.55,f>0?0:PI,true);Q(0x14161a,0,y+.18,z+f*.18,.05,.38,f>0?0:PI);Q(0x14161a,.12,y,z+f*.18,.26,.05,f>0?0:PI)}}
 // разбросанные дела
 for(let i=0;i<460;i++){const x=(R()-.5)*28,z=-51+R()*91;F(pick([0xc8c4b4,0xb0a888,0xa0a49c],R()),x,.028+R()*.006,z,.2+R()*.14,.28+R()*.14,R()*6);if(i<40)B(BIND[R()*BIND.length|0],x+.3,.06,z,.34,.07,.26,R()*6)}});

// ================= ОТКРЫТЫЙ МИР: фонтан, метро, ворота, таблички, мелочь, дверь и стёкла =================
const STONE=0x8a867a,STONE2=0x6c6a60,IRON=0x34383e;
const OW={
fountain(x,z){smooth(()=>at(x,0,z,0,()=>{const R=rng(x,z,81);
 for(let i=0;i<16;i++){const a=i/16*PI*2,c=Math.sin(a),s=Math.cos(a);B(i&1?STONE:0x7c786e,c*3.2,.34,s*3.2,1.3,.68,.42,a);B(0xa8a496,c*3.22,.73,s*3.22,1.36,.12,.56,a);if(R()<.4)Q(0x3a4a24,c*3.43,.2,s*3.43,.5+R()*.5,.3,a)}
 G(0x14343a,0,.5,0,5.4,.02,5.4);G(0x14343a,0,.502,0,5.4,.02,5.4,PI/4);for(let k=0;k<22;k++){const a=R()*6.28,d=.7+R()*2;G(k<14?0x2a5a62:0x6aa0a0,Math.sin(a)*d,.516,Math.cos(a)*d,.3+R()*.5,.004,.035,a+PI/2)}
 for(let k=0;k<14;k++){const a=R()*6.28,d=R()*2.4;F(pick([0x8a5a1a,0x6a3a10,0x4a5a20],R()),Math.sin(a)*d,.52,Math.cos(a)*d,.18,.12,R()*6)}
 cyl12(STONE2,0,.7,0,.9,.5);cyl12(STONE,0,1.35,0,.42,1.0);cyl12(0xa8a496,0,1.9,0,1.5,.18);cyl12(STONE2,0,1.76,0,1.15,.14);G(0x1c464c,0,2.0,0,2.5,.02,2.5);G(0x1c464c,0,2.002,0,2.5,.02,2.5,PI/4);
 cyl12(STONE,0,2.35,0,.24,.8);cyl12(0xa8a496,0,2.78,0,.7,.14);
 for(let i=0;i<8;i++){const a=i/8*PI*2;B(0x6a9aa0,Math.sin(a)*1.52,1.25,Math.cos(a)*1.52,.05,1.35,.02,a);B(0x5a8a90,Math.sin(a+.4)*1.6,.62,Math.cos(a+.4)*1.6,.34,.1,.06,a+.4)}
 // ангел с отбитым крылом
 frustum(0x9a968a,0,2.85,0,.56,.56,.3,.3,.7);ball(0x9a968a,0,3.72,0,.17);B(0x9a968a,0,3.45,0,.46,.14,.16);for(const s of[-1,1]){B(0x8a867a,s*.42,3.62,-.14,.6,.14,.05,s*.3,0,s*.6);if(s<0)B(0x8a867a,-.78,3.95,-.2,.5,.12,.05,-.3,0,-.9)}
 B(0x9a968a,.3,3.62,.12,.08,.5,.08,0,0,-.7)}))},
metro(x,z){smooth(()=>at(x,0,z,0,()=>{const R=rng(x,z,83);
 // ступени вниз и проём
 for(let i=0;i<9;i++){const k=1-i/10;F(shade(0x8a867a,k*k),0,.03+i*.001,2.7-i*.6,3.9,.56);F(0x2a2824,0,.034+i*.001,2.42-i*.6,3.9,.05);if(i<4)F(0x9a7a14,0,.036+i*.001,2.94-i*.6,3.8,.04)}
 // парапеты с перилами (коллизии прежние)
 for(const s of[-1,1]){B(STONE2,s*2.2,.5,0,.46,1.0,6);B(0xa8a496,s*2.2,1.04,0,.58,.1,6.1);for(let v=-2.9;v<3;v+=.36)B(IRON,s*2.2,1.33,v,.05,.5,.05);B(0xb08a2a,s*2.2,1.62,0,.09,.07,6);
   for(let v=-2.4;v<3;v+=1.2)Q(0x4a4840,s*2.44,.5,v,.04,.9,s*HP)}
 // задняя стена с плиткой и тёмным входом
 B(0x8a9082,0,1.7,-3.2,4.9,3.4,.5);for(let y=.3;y<3.3;y+=.3)Q(0x4a5246,0,y,-2.944,4.9,.016);for(let u=-2.1;u<2.3;u+=.42)Q(0x4a5246,u,1.7,-2.943,.016,3.3);
 Q(0x030405,0,1.15,-2.935,2.6,2.3);disc(0x030405,0,2.3,-2.934,1.3);Q(0x6a5a2a,0,.02,-2.93,2.6,.04);for(const s of[-1,1])B(0xa8a496,s*1.42,1.15,-2.92,.24,2.3,.1);G(0xe8d8a0,0,3.05,-2.92,1.6,.1,.04);
 // стеклянный козырёк на стальных опорах
 for(const s of[-1,1]){for(const v of[-2.9,2.9]){pipe(IRON,s*2.2,2.4,v,.07,2.7);ball(IRON,s*2.2,3.76,v,.09)}B(IRON,s*2.55,3.55,0,.1,.14,6.4);ball(0xc82014,s*2.2,3.95,2.9,.2);G(0xffc0a0,s*2.2,3.95,3.11,.1,.14,.02)}
 for(let v=-3.1;v<3.2;v+=.77){B(IRON,0,3.66,v,5.3,.07,.07);for(const s of[-1,1])B(0x2e4a50,s*1.3,3.72,v+.38,2.55,.02,.68,0,0,s*-.06)}B(IRON,0,3.8,0,.14,.14,6.4)}))},
parkGate(x,z){smooth(()=>at(x,0,z,0,()=>{const R=rng(x,z,85);
 for(const s of[-1,1]){const X=s*3;B(STONE2,X,.25,0,.8,.5,.8);B(STONE,X,2.0,0,.56,3.1,.56);for(let y=.9;y<3.4;y+=.5)for(const f of[-1,1]){Q(0x4a4840,X,y,f*.286,.56,.025,f>0?0:PI)}B(0xa8a496,X,3.66,0,.82,.22,.82);B(0x8a867a,X,3.9,0,.5,.3,.5);ball(0xffd890,X,4.22,0,.17);G(0xffd890,X,4.22,0,.16,.2,.16);A('cone',IRON,X,4.5,0,.24,.2,.24);
   for(let i=0;i<4;i++)A('ball',0x26361a,X+(R()-.5)*.5,.6+R()*2,.3,.12,.16,.06)}
 // кованая арка с пиками
 for(let i=0;i<14;i++){const a0=i/14*PI,a1=(i+1)/14*PI,p=a=>[-Math.cos(a)*2.75,3.45+Math.sin(a)*1.15],[x0,y0]=p(a0),[x1,y1]=p(a1),len=Math.hypot(x1-x0,y1-y0),an=Math.atan2(y1-y0,x1-x0);
   B(IRON,(x0+x1)/2,(y0+y1)/2,0,len+.04,.09,.09,0,0,an);if(i&1){pipe(IRON,x0,y0+.2,0,.025,.4);A('cone',IRON,x0,y0+.45,0,.06,.14,.06)}}
 B(IRON,0,3.0,0,5.4,.07,.07);for(let u=-2.4;u<2.5;u+=.4)pipe(IRON,u,3.2,0,.018,.4)}))},
// ворота сюжетной главы: свой вид у каждой
gate(x,z,id){const R=rng(x,z,87);smooth(()=>at(x,0,z,0,()=>{
 const post=(fn)=>{for(const s of[-1,1])fn(s*2.4,s)};
 if(id==='forest'){post(X=>{cyl(0x4a3420,X,1.9,0,.24,3.8);for(const y of[.6,3.2])cyl(0x2a1c10,X,y,0,.27,.12);A('cone',0x4a3420,X,4.0,0,.26,.4,.26)});B(0x54381e,0,3.75,0,5.6,.3,.3,0,0,.02);B(0x3a2814,0,3.45,0,4.8,.1,.14);for(const s of[-1,1])B(0x4a3420,s*1.9,3.3,0,.14,1.1,.14,0,0,s*.7);ball(0xc0b8a0,0,3.2,.1,.17,.2,.16);for(const s of[-1,1]){disc(0x14100a,s*.06,3.22,.27,.04);B(0x8a8274,s*.3,3.0,.05,.5,.05,.05,0,0,s*.5)}}
 else if(id==='hosp'||id==='clinic'){const c=id==='hosp'?0xb4b8b4:0x5a5e66;post(X=>{B(STONE2,X,.3,0,.7,.6,.7);B(c,X,2.0,0,.52,2.9,.52);for(let y=.9;y<3.4;y+=.36)for(const f of[-1,1])Q(shade(c,.6),X,y,f*.262,.52,.02,f>0?0:PI);for(let k=-1;k<2;k+=2)Q(shade(c,.6),X+k*.09,2.0,.263,.02,2.8);B(0x2e5a54,X,1.0,0,.55,.14,.55);B(0x8a9298,X,3.55,0,.7,.2,.7);G(0xd8f0e8,X,3.8,0,.22,.26,.22);B(0x55606a,X,3.98,0,.36,.08,.36)});
   B(0x3a4448,0,3.7,-.35,5.4,.14,1.5);B(0x55646a,0,3.62,.42,5.5,.2,.08);redCross(0,3.3,.06,.45);B(0x8a9298,0,3.3,0,5,.08,.08)}
 else if(id==='bridgez'||id==='labz'){const c=id==='labz'?0x8a9298:0x4a5248;post((X,s)=>{B(c,X,1.9,0,.5,3.8,.5);for(let y=.2;y<1.6;y+=.4)B(y%.8<.4?0xc8a020:0x14100a,X,y,0,.54,.2,.54);G(0xff3020,X,4.0,0,.24,.24,.24);B(c,X-s*.55,3.3,0,1.3,.09,.09,0,0,s*.75)});B(c,0,3.45,0,5.3,.14,.3);B(c,0,3.95,0,5.3,.14,.3);for(let u=-2.2;u<2.3;u+=.55)B(c,u,3.7,0,.06,.7,.06,0,0,(Math.round(u/.55)&1)?.8:-.8);for(const u of[-1.2,1.2]){B(0x1a1c1e,u,3.26,.12,.34,.22,.26);G(0xfff4d0,u,3.24,.26,.26,.14,.02)}
   if(id==='labz')biohazard(0,4.4,.05,.3);else for(const s of[-1,1])sacks(s*3.2,0,1.4,3,R)}
 else if(id==='burnz'){post((X,s)=>{B(0x1c1410,X,1.8,0,.4,3.6,.4,.3,0,s*.04);for(let i=0;i<6;i++)G(pick([0xff6a10,0xc83004],R()),X+(R()-.5)*.3,.3+R()*3,.21,.05,.1+R()*.2,.01)});B(0x1c1410,0,3.55,0,5.3,.26,.26,0,0,.07);B(0x241810,-1,3.9,0,2.6,.14,.14,0,0,-.2);for(let i=0;i<10;i++)A('oct',pick([0x241c18,0x14100e],R()),(R()<.5?-1:1)*(2+R()),.12,(R()-.5),.3,.16,.3)}
 else if(id==='home'){post((X,s)=>{B(0x6a4a2a,X,1.6,0,.3,3.2,.3);B(0x54381e,X,3.25,0,.4,.1,.4);G(0xffc870,X-s*.26,2.6,0,.18,.26,.18);B(0x2a2016,X-s*.26,2.78,0,.26,.06,.26);for(let u=.35;u<1.5;u+=.26)B(0x7a5a34,X+s*u,.6,0,.1,1.1,.05);B(0x5a3c20,X+s*.9,.9,0,1.4,.08,.07)});B(0x54381e,0,3.4,0,5.3,.14,.2);for(const s of[-1,1])B(0x6a4a2a,s*1.0,3.75,0,2.3,.1,.2,0,0,-s*.28)}
 else{post(X=>{B(STONE2,X,.3,0,.7,.6,.7);B(STONE,X,1.9,0,.5,3.6,.5);B(0xa8a496,X,3.76,0,.66,.14,.66);G(0xffd890,X,3.95,0,.2,.22,.2)});B(IRON,0,3.7,0,5.4,.2,.3);for(let u=-2;u<2.2;u+=.5)pipe(IRON,u,3.45,0,.02,.4)}
 }))},
signBack(x,y,z,w,ry){smooth(()=>at(x,y,z,ry,()=>{const h=w/4;B(0x23262a,0,0,-.05,w+.16,h+.16,.07);B(0x4a4e54,0,h/2+.1,-.04,w+.22,.05,.1);for(const s of[-.38,.38]){B(0x2e3236,s*w,h/2+.22,-.05,.05,.24,.05);B(0x2e3236,s*w,-h/2-.14,-.05,.05,.12,.05)}}))}};
// мелочь открытого мира: те же места и коллизии, что у owdetail, но с деталями и не чёрная
const JUNK={
bush(x,z,R,n){const k=1;for(let i=0;i<10;i++){const c=pick([0x2e3c1c,0x3c4a22,0x48502a,0x34421e],R()),u=x+(R()-.5)*1.1*k,y=.18+R()*.55,w=z+(R()-.5)*1.1*k;A('oct',c,u,y,w,.24+R()*.16,.17+R()*.14,.24+R()*.16,R(),R()*6,R())}for(let i=0;i<5;i++)A('pipe',0x3a2c1c,x+(R()-.5)*.6,.35,z+(R()-.5)*.6,.02,.8,.02,(R()-.5),0,(R()-.5))},
tuft(x,z,R){const c=pick([0x6a6434,0x55602c,0x7a6a3a],R());for(let i=0;i<6;i++)A('blade',c,x+(R()-.5)*.4,.14+R()*.08,z+(R()-.5)*.4,.035,.3+R()*.3,.014,(R()-.5)*.8,R()*3,(R()-.5)*.8)},
shrooms(x,z,R){for(let i=0;i<5;i++){const u=x+(R()-.5)*.8,w=z+(R()-.5)*.8,h=.07+R()*.14;A('pipe',0xb8b09a,u,h/2,w,.025,h,.025);A('dome',pick([0x8a3020,0x9a6a30,0x7a5a3a],R()),u,h,w,h*.6,h*.42,h*.6)}},
log(x,z,R,o){if(o.length<2)return;const[a,b]=o,dx=b.x-a.x,dz=b.z-a.z,ry=Math.atan2(dx,dz),l=Math.hypot(dx,dz)/.6;at((a.x+b.x)/2,0,(a.z+b.z)/2,ry,()=>{cyl(0x4a3626,0,.3,0,.29,l,HP);for(let v=-l/2+.3;v<l/2;v+=.5)cyl(0x2e2014,0,.3,v,.3,.07,HP);for(const s of[-1,1]){disc(0xa8845a,0,.3,s*(l/2+.005),.25,s>0?0:PI);disc(0x6a4a2a,0,.3,s*(l/2+.008),.14,s>0?0:PI);disc(0xa8845a,0,.3,s*(l/2+.011),.08,s>0?0:PI)}A('taper',0x3a2a1c,.2,.62,.3,.08,.45,.08,0,0,-.5);for(let i=0;i<3;i++)A('oct',0x3a4a1c,(R()-.5)*.2,.56,(R()-.5)*l*.7,.18,.06,.26)})},
stump(x,z,R){A('cyl12',0x4a3626,x,.3,z,.4,.6,.4);disc(0,x,.6,z,0);A('top',0xa8845a,x,.611,z,.5,1,.5,0,R(),0);A('top',0x7a5a36,x,.613,z,.3,1,.3,0,R()*3,0);A('top',0xa8845a,x,.615,z,.14,1,.14);for(let i=0;i<5;i++){const a=i*1.26+R();A('taper',0x3a2a1c,x+Math.sin(a)*.46,.09,z+Math.cos(a)*.46,.11,.55,.11,HP+.12,a,0)}},
dead(x,z,R){const h=2.8+R()*1.8,lean=(R()-.5)*.12,c=0x4a3c30;A('taper',c,x,h/2,z,.24,h,.24,0,0,lean);for(let i=0;i<5;i++){const a=i*1.7+R(),y=h*(.42+R()*.5),l=.6+R()*.9;A('taper',c,x+Math.sin(a)*l*.38,y+l*.24,z+Math.cos(a)*l*.38,.07,l,.07,1.0,a,0);A('pipe',0x3a2e24,x+Math.sin(a+.4)*l*.7,y+l*.55,z+Math.cos(a+.4)*l*.7,.018,l*.6,.018,.5,a+.9,0)}},
rubble(x,z,R){for(let i=0;i<8;i++){const brick=R()<.45,c=brick?pick([0x8a4a34,0x7a3e2c],R()):pick([0x76726a,0x5e5c56,0x8a867c],R()),sx=brick?.3:.16+R()*.3,sy=brick?.1:.08+R()*.16;B(c,x+(R()-.5)*1.7,sy/2+.01,z+(R()-.5)*1.7,sx,sy,brick?.15:.14+R()*.3,R()*3,(R()-.5)*.5,(R()-.5)*.5)}
  B(0x6a6862,x+.2,.12,z-.1,.8,.12,.55,R()*3,.18,.1);for(let i=0;i<3;i++)A('pipe',0x6a3a22,x+(R()-.5),.18,z+(R()-.5),.016,.6+R()*.6,.016,HP+(R()-.5)*.6,R()*6,0)},
bags(x,z,R){for(let i=0;i<3;i++){const u=x+(R()-.5)*1.1,w=z+(R()-.5)*1.1,s=.2+R()*.1,c=pick([0x2c3440,0x26382c,0x34343c],R());A('ball',c,u,s*.7,w,s,s*.85,s,R(),R()*6,R());A('ball',shade(c,1.25),u+.05,s*1.15,w,s*.5,s*.4,s*.55,R(),R()*6,0);A('cone',shade(c,1.3),u,s*1.62,w,.06,.14,.06,0,0,(R()-.5))}
  for(let i=0;i<2;i++){const u=x+(R()-.5)*2,w=z+(R()-.5)*2,sx=.34+R()*.24,h=.24+R()*.14,ry=R()*6;at(u,0,w,ry,()=>{B(0x8a6e46,0,h/2,0,sx,h,sx*.8);B(0xb8a070,0,h+.004,0,.08,.006,sx*.82);Q(0x3a2a1a,0,h*.6,sx*.402,sx*.5,.05);B(0x7a5e3a,sx*.6,h+.02,0,.24,.02,sx*.8,0,0,-.4)})}},
cones(x,z,R,o,fall){for(let i=0;i<3;i++){const u=x+i*.8,f=R()<.35;at(u,0,z,R()*6,()=>{B(0x1c1c1e,0,.025,0,.42,.05,.42);if(f){A('cone',0xc8641c,.3,.14,0,.14,.6,.14,0,0,-HP+.05);A('cyl',0xc8c4bc,.26,.14,0,.1,.09,.1,0,0,HP)}else{A('cone',0xc8641c,0,.36,0,.17,.64,.17);A('cyl',0xc8c4bc,0,.32,0,.108,.09,.108)}})}},
tires(x,z,R,o){const n=o.length?Math.round(o[0].top/.22):2;for(let i=0;i<n;i++){const u=x+(R()-.5)*.1,w=z+(R()-.5)*.1,y=.11+i*.22;A('ring',0x26282c,u,y,w,.34,.34,.46,HP);A('ring',0x3a3c42,u,y+.06,w,.34,.34,.12,HP);if(i===n-1){A('cyl',0x6a7076,u,y-.02,w,.17,.08,.17);A('cyl',0x22262a,u,y+.02,w,.07,.06,.07)}}},
sheet(x,z,R){const ry=R()*6;A('top',0x3a060a,x,.014,z,1.2,1,2.0,0,ry+.2,0);at(x,0,z,ry,()=>{B(0xa8a69c,0,.12,0,.56,.18,1.2,0);A('ball',0xaeaca2,0,.19,-.72,.2,.17,.22);A('ball',0x9a988e,0,.2,-.18,.32,.14,.4);for(const s of[-.14,.14]){A('ball',0x9a988e,s,.14,.5,.14,.11,.46);A('ball',0xa8a69c,s,.17,.92,.09,.16,.09)}for(const s of[-1,1]){B(0x96948a,s*.34,.04,.05,.2,.04,1.5,s*.05);B(0x14181c,s*.09,.08,1.08,.13,.12,.2)}B(0x5a0c10,.06,.213,-.1,.3,.004,.36,.5)})},
dumpster(x,z,R,o){const c=o.length&&o[0].hz>o[0].hx?HP:0,paint=pick([0x2a5a46,0x2c4a6a,0x6a4a2a],R());at(x,0,z,c,()=>{B(paint,0,.78,0,2.06,.98,1.04);B(shade(paint,1.25),0,1.28,0,2.16,.08,1.14);B(shade(paint,.6),0,.26,0,1.96,.1,.96);for(const s of[-1,1]){for(let u=-.8;u<.9;u+=.4)B(shade(paint,.72),u,.78,s*.53,.07,.88,.03);B(shade(paint,.55),s*1.08,1.02,0,.1,.12,1.0)}
  for(const s of[-.5,.5])at(s,1.33,-.5,0,()=>B(0x1c2024,0,.05+(s>0?.18:0),.5,1.0,.06,1.08,0,s>0?-.35:0));Q(0xc8c4b0,.55,.9,.548,.4,.24);Q(0x1c2024,.55,.9,.55,.3,.05);for(const a of[-.85,.85])for(const b of[-.4,.4])cyl(0x101214,a,.11,b,.11,.1,0,0,HP);
  for(let i=0;i<3;i++)A('ball',pick([0x2c3440,0x26382c],R()),(R()-.5)*1.2,1.32,.1+R()*.2,.24,.16,.24,R(),R()*6,0)})},
post(x,z,R){A('taper',0x4a3624,x,3,z,.15,6,.15);B(0x3a2a1a,x,5.6,z,1.7,.1,.1);for(const s of[-1,1])B(0x3a2a1a,x+s*.34,5.36,z,.62,.05,.06,0,0,s*.66);for(const s of[-.72,0,.72]){cyl(0x6a9a9a,x+s,5.74,z,.05,.14);for(let k=0;k<4;k++){const v=z+k*2+1,y=a=>5.74-Math.sin(a/8*PI)*.5,y0=y(k*2),y1=y(k*2+2);B(0x14161a,x+s,(y0+y1)/2,v,.015,.015,Math.hypot(2,y1-y0),0,-Math.atan2(y1-y0,2))}}Q(0xc8c4b0,x,1.9,z+.152,.22,.3);Q(0x2a2420,x,1.94,z+.154,.16,.03)}};
MAPS.ow=OW;
// мелочь рисуется, только когда район впервые показан: вход в мир не ждёт её постройки
let pending=[],waiting=[];
MAPS.junk=(name,x,z,added)=>{const f=JUNK[name];if(f)pending.push(()=>f(x,z,rng(x,z,89),added))};
MAPS.waiting=()=>waiting.length;
MAPS.defer=g=>{waiting=waiting.filter(q=>q.g.parent===levelG);if(pending.length)waiting.push({g,list:pending});pending=[]};
{const prev=update;update=function(dt){prev(dt);if(!S.open||!waiting.length)return;const i=waiting.findIndex(q=>q.g.visible&&q.g.parent===levelG);if(i<0)return;const[q]=waiting.splice(i,1);smooth(()=>{for(const f of q.list)f()});MAPS.flush(q.g)}}
// дверь и окно разрушаемого домика
MAPS.brk.door=(g,w,h=2.34)=>MAPS.add(g,()=>{const c=0x5a3c22,u=w/2;B(c,u,h/2+.01,0,w,h,.09);for(const f of[-1,1])at(u,0,f*.046,f>0?0:PI,()=>{for(const[y,hh]of[[.55,.66],[1.6,.9]])for(const a of[-1,1]){Q(shade(c,.62),a*w*.22,y,.004,w*.34,hh);Q(shade(c,1.14),a*w*.22,y,.008,w*.26,hh-.14)}
  for(let k=-.3;k<=.31;k+=.2)Q(shade(c,.8),k*w,h/2,.002,.012,h-.1);B(0x9a8a4a,f*w*.34,1.08,.03,.05,.14,.04);B(0x9a8a4a,f*(w*.34-.05),1.1,.06,.13,.04,.03);if(f>0){Q(0x14181c,0,2.12,.01,.16,.1);Q(0x8a1a14,.1,1.35,.012,.3,.05,0,false,.5)}});for(const y of[.35,1.2,2.05])B(0x2a2e32,.03,y,0,.06,.16,.12)},true,true);
MAPS.brk.pane=(g)=>MAPS.add(g,()=>{const fr=0xb0a890;G(0x0e1a24,0,1.6,0,1.28,.96,.04);for(const f of[-1,1])at(0,0,f*.026,f>0?0:PI,()=>{G(0x243c4e,-.3,1.66,.001,.1,.8,.002,0,0,-.6);G(0x1a2c3a,-.12,1.54,.001,.04,.66,.002,0,0,-.6)});
  for(const y of[1.12,2.08])B(fr,0,y,0,1.34,.06,.1);for(const x of[-.65,0,.65])B(fr,x,1.6,0,.06,1.0,.09);B(fr,0,1.78,0,1.28,.04,.08);B(0x8a8274,0,1.07,0,1.42,.05,.18)},true,true);
})();
