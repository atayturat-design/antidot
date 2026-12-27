// Вид боссов и мини-боссов: свой силуэт, свечение, появление и своя поза, когда враг раскрывает территорию.
// Только внешность: хитбоксы, урон и здоровье не трогаются. Геометрии общие и не пересоздаются.
(()=>{
const lite=()=>document.body.classList.contains('lite');
const cone=new THREE.ConeGeometry(1,1,6),tor=new THREE.TorusGeometry(1,.06,5,28),thin=new THREE.TorusGeometry(1,.022,4,40),octa=new THREE.OctahedronGeometry(1,0),ringG=new THREE.RingGeometry(.86,1,40).rotateX(-Math.PI/2),tickG=new THREE.PlaneGeometry(.07,.3).rotateX(-Math.PI/2),pillarG=new THREE.CylinderGeometry(.55,.8,1,12,1,true);
const solid={},lit={};
const S_=c=>solid[c]||(solid[c]=mat(c,.55));
const G_=c=>lit[c]||(lit[c]=new THREE.MeshBasicMaterial({color:c,fog:false}));
const clear=(c,o)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,side:THREE.DoubleSide,fog:false,blending:THREE.AdditiveBlending});

// ---------- детали ----------
function kit(m){const L_={parts:[],live:[],dome:-1,intro:-1,t:0};
 const add=(par,geo,ma,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0)=>{const q=new THREE.Mesh(geo,ma);q.position.set(x,y,z);q.scale.set(sx,sy,sz);q.rotation.set(rx,ry,rz);q.userData.noflash=q.userData.keep=true;par.add(q);L_.parts.push(q);return q};
 const aura=(par,c,x,y,z,s,o=.55)=>{const q=glow(s*.85,{color:c,opacity:o*.7});q.position.set(x,y,z);q.userData.noflash=q.userData.keep=true;par.add(q);return q};
 const live=(q,f)=>{L_.live.push([q,f,q.position.clone(),q.rotation.clone(),q.scale.clone()]);return q};
 return{add,aura,live,L_}}
// кольцо предметов, которое кружит вокруг точки; при раскрытии территории разлетается шире и крутится быстрее
const orbit=(K,par,n,r,y,sp,make,tilt=0)=>{for(let i=0;i<n;i++){const o=make(i),a0=i/n*6.283;K.live(o,(q,L_,k)=>{L_.ang=L_.ang||0;const an=a0+L_.t*sp+L_.spin*sp*3,rr=r*(1+k*.55);q.position.set(Math.cos(an)*rr,y+Math.sin(L_.t*2+i)*r*.08+Math.sin(an)*rr*tilt+k*r*.25,Math.sin(an)*rr);q.rotation.y=-an})}};
// полы плаща, качаются и взлетают
const tails=(K,par,c,n,w,len,y,z,flare=.16)=>{for(let i=0;i<n;i++){const u=i-(n-1)/2,q=K.add(par,cube,S_(c),u*w,y-len/2,z,w*.92,len*(1-Math.abs(u)*.09),.025,flare,0,u*.05);K.live(q,(o,L_,k,b,r)=>{o.rotation.x=r.x+Math.sin(L_.t*3+i)*.09+k*(.55+Math.sin(L_.t*11+i*1.7)*.18)})}};
const eyes=(K,head,c,x,y,z,s=1)=>{for(const k of[-1,1]){K.add(head,ball,G_(c),k*x,y,z,.032*s,.02*s,.014*s);K.aura(head,c,k*x,y,z+.01,.2*s,.85)}};

// ---------- образы ----------
// J — суставы модели: chest, head, h0 (кисть), arm (плечи)
const LOOKS={
 alpha:{c:0x9ad0ff,d(K,J){const moon=K.add(J.chest,tor,G_(0xdcefff),0,.78,-.34,.62,.62,.62);K.live(moon,(q,L_,k,b,r,s)=>q.scale.copy(s).multiplyScalar(1+k*.55+Math.sin(L_.t*2)*.03));K.aura(J.chest,0x9ad0ff,0,.78,-.4,2.1,.35);
   for(let i=0;i<11;i++){const u=(i-5)/5;K.add(J.chest,cone,S_(i%2?0x2a3444:0x141c28),u*.5,.62-Math.abs(u)*.16,-.14-(i%3)*.04,.085,.36+(i%2)*.14,.085,-.7,0,-u*.8)}
   for(const s of[-1,1]){K.add(J.head,cone,S_(0xd8d0c0),s*.13,.3,-.04,.05,.36,.05,-.5,0,-s*.55);K.add(J.head,cone,S_(0xd8d0c0),s*.26,.42,-.12,.026,.22,.026,-.7,0,-s*1.3);for(const h of[J.h0,J.h1])K.add(h,cone,G_(0xc0e0ff),s*.04,-.17,.05,.016,.2,.016,2.6,0,0)}
   eyes(K,J.head,0x9ad0ff,.062,.055,.178,1.2)}},
 butcher:{c:0xff3040,d(K,J){K.add(J.head,cube,S_(0x3a3a40),0,.05,.13,.3,.24,.09);for(let i=-1;i<=1;i++)K.add(J.head,cube,S_(0x101014),i*.07,.0,.182,.018,.11,.01);K.add(J.head,cube,G_(0xff2030),0,.07,.182,.22,.022,.01);K.aura(J.head,0xff2030,0,.07,.2,.34,.7);
   K.add(J.chest,cube,S_(0x4a2014),0,.02,.215,.46,.72,.03);K.add(J.chest,cube,S_(0x5a0810),.04,-.08,.234,.24,.34,.008,0,0,.25);
   for(const s of[-1,1]){K.add(J.chest,cube,S_(0x6a6a74),s*.44,.68,0,.26,.1,.34,0,0,-s*.3);for(let i=0;i<3;i++)K.add(J.chest,cone,S_(0x9a9aa4),s*(.38+i*.07),.8-i*.03,0,.035,.18,.035,0,0,-s*.5);
    const chain=new THREE.Group();chain.position.set(s*.46,.62,-.14);J.chest.add(chain);for(let i=0;i<6;i++)K.add(chain,tor,S_(0x8a8a94),0,-i*.09,0,.045,.06,.045,0,i%2*1.57,0);K.add(chain,thin,G_(0xd8d8e0),0,-.64,0,.11,.11,.11);K.add(chain,cube,S_(0x6a0a12),0,-.84,0,.14,.24,.1,0,0,.3);K.live(chain,(q,L_,k)=>{q.rotation.z=Math.sin(L_.t*2.2+s)*.13+s*k*1.15;q.rotation.x=Math.sin(L_.t*1.7)*.1-k*.4})}
   K.add(J.h0,cube,S_(0x8a8a94),0,-.56,.22,.05,.7,.46);K.add(J.h0,cube,G_(0xff4050),0,-.56,.455,.056,.7,.018)}},
 driver:{c:0xffd21f,d(K,J){K.add(J.head,cyl,S_(0x18223a),0,.21,0,.23,.11,.23);K.add(J.head,cube,S_(0x101828),0,.17,.2,.3,.025,.14);K.add(J.head,cube,G_(0xffd21f),0,.23,.23,.08,.05,.012);eyes(K,J.head,0xffe060,.062,.055,.178);
   const lamp=K.add(J.chest,cyl,G_(0xfff0a0),0,.3,.24,.11,.05,.11,1.57);K.live(lamp,(q,L_,k,b,r,s)=>q.scale.copy(s).multiplyScalar(1+k*.6));K.add(J.chest,tor,S_(0x4a4030),0,.3,.25,.14,.14,.14);K.aura(J.chest,0xffe070,0,.3,.34,1.1,.6);
   for(const s of[-1,1]){const rail=new THREE.Group();rail.position.set(s*.16,.3,-.3);J.chest.add(rail);for(const d of[-.09,.09])K.add(rail,cube,S_(0x6a6048),d,.55,0,.04,1.25,.05);for(let i=0;i<6;i++)K.add(rail,cube,S_(0x3a2a18),0,.06+i*.2,0,.3,.05,.07);K.add(rail,cube,G_(0xff3020),0,1.22,0,.09,.09,.09);K.live(rail,(q,L_,k)=>{q.rotation.z=-s*(.45+k*.75);q.rotation.x=-.15-k*.2})}
   K.add(J.h1,cube,S_(0x3a3428),0,-.22,.02,.16,.22,.16);K.add(J.h1,ball,G_(0xffe890),0,-.22,.02,.06,.08,.06);K.aura(J.h1,0xffd21f,0,-.22,.02,.7,.6)}},
 chief:{c:0xb8ff4a,d(K,J){const halo=new THREE.Group();halo.position.set(0,.5,-.04);J.head.add(halo);K.add(halo,tor,S_(0x8a9a90),0,0,0,.3,.3,.3,1.57);orbit(K,halo,6,.3,0,.9,()=>K.add(halo,ball,G_(0xeaffc0),0,0,0,.035,.02,.035));K.aura(halo,0xb8ff4a,0,0,0,.95,.4);
   K.add(J.head,cyl,S_(0xd8e0d8),0,.2,0,.2,.07,.2);K.add(J.head,cyl,G_(0xf0ffe0),0,.16,.19,.06,.02,.06,1.57);
   for(const[x,a]of[[-.2,.45],[.02,.02],[.22,-.45]]){const s=new THREE.Group();s.position.set(x,.45,-.34);s.rotation.z=a;J.chest.add(s);K.add(s,cyl,S_(0xc8d0d8),0,.2,0,.07,.5,.07);K.add(s,cyl,G_(0x8aff30),0,.14,0,.078,.3,.078);K.add(s,cube,S_(0x6a7078),0,.5,0,.18,.025,.04);K.add(s,cyl,S_(0x6a7078),0,.55,0,.02,.1,.02);K.add(s,cone,S_(0xd8d8e0),0,-.22,0,.02,.34,.02,3.14)}
   tails(K,J.chest,0xc0c8bc,5,.13,.95,-.12,-.2);eyes(K,J.head,0xb8ff4a,.062,.055,.178)}},
 boss:{c:0x60ffd0,big:1,d(K,J){const t=J.chest;const dome=K.add(t,ball,clear(0x60ffd0,.22),0,2.5,-1.15,.95,1.25,.95);const core=K.add(t,octa,G_(0xc0fff0),0,2.45,-1.15,.34,.55,.34);K.live(core,(q,L_,k,b,r,s)=>{q.rotation.y=L_.t*1.4+L_.spin*4;q.scale.copy(s).multiplyScalar(1+k*.7+Math.sin(L_.t*5)*.08)});K.aura(t,0x60ffd0,0,2.45,-1.2,3.6,.4);
   for(let i=0;i<3;i++){const g=K.add(t,thin,G_(i?0x60ffd0:0xffffff),0,1.3,0,2.3+i*.35,2.3+i*.35,2.3+i*.35,1.57);K.live(g,(q,L_,k,b,r,s)=>{q.rotation.x=1.57+Math.sin(L_.t*.8+i*2)*.45*(1+k);q.rotation.y=Math.cos(L_.t*.6+i*2)*.45*(1+k);q.scale.copy(s).multiplyScalar(1+k*.35)})}
   for(const s of[-1,1]){K.add(t,cyl,S_(0x1a3a34),s*2.05,3.4,-.1,.24,1.7,.24,0,0,-s*.3);K.add(t,octa,G_(0x60ffd0),s*2.32,4.45,-.1,.3,.62,.3);K.aura(t,0x60ffd0,s*2.32,4.45,-.1,1.5,.7)}
   orbit(K,t,5,2.5,1.6,.7,()=>K.add(t,octa,clear(0xc0fff0,.75),0,0,0,.14,.42,.08))}},
 zarubin:{c:0xff2a3a,d(K,J){for(const s of[-1,1])K.add(J.chest,cube,S_(0xf0f4f8),s*.2,.74,-.05,.05,.34,.24,-.15,0,-s*.55);
   tails(K,J.chest,0xe8eef4,6,.12,1.15,-.1,-.2);const cross=new THREE.Group();cross.position.set(0,1.05,-.36);J.chest.add(cross);K.add(cross,cube,G_(0xff2a3a),0,0,0,.08,.5,.03);K.add(cross,cube,G_(0xff2a3a),0,.06,0,.34,.08,.03);K.add(cross,thin,G_(0xffffff),0,0,0,.38,.38,.38);K.aura(cross,0xff2a3a,0,0,0,1.2,.45);K.live(cross,(q,L_,k,b,r,s)=>{q.rotation.z=k*Math.sin(L_.t*7)*.15;q.scale.copy(s).multiplyScalar(1+k*.8)});
   orbit(K,J.chest,6,.78,.2,1.1,()=>{const g=new THREE.Group();J.chest.add(g);K.add(g,cube,S_(0xe8f0f8),0,.06,0,.03,.26,.012);K.add(g,cube,S_(0x6a7078),0,-.12,0,.035,.14,.025);K.add(g,cube,G_(0xffffff),.018,.07,0,.006,.26,.014);return g},.25);eyes(K,J.head,0xff2a3a,.062,.055,.19)}},
 lynx:{c:0x8affd8,d(K,J){for(const s of[-1,1]){K.add(J.head,cone,S_(0x0c1a16),s*.14,.33,-.02,.06,.24,.04,0,0,-s*.35);K.add(J.head,cone,G_(0x8affd8),s*.175,.47,-.02,.012,.09,.012,0,0,-s*.35)}
   K.add(J.head,cyl,S_(0x101010),.07,.05,.2,.045,.09,.045,1.57);K.add(J.head,ball,G_(0x8affd8),.07,.05,.25,.032,.032,.012);K.aura(J.head,0x8affd8,.07,.05,.27,.32,.9);
   for(let i=0;i<9;i++){const u=(i-4)/4;K.add(J.chest,cone,S_(i%2?0x1c3a30:0x0e241e),u*.34,.56-Math.abs(u)*.08,-.13,.07,.24,.07,3.14+.3,0,-u*.6)}tails(K,J.chest,0x142a22,5,.11,.8,.45,-.21,.22);
   for(const s of[-1,1])K.add(J.chest,cube,S_(0x8a9a90),s*.09,.34,-.27,.03,.62,.03,0,0,s*.6)}},
 kai:{c:0x7ab0ff,d(K,J){for(let i=0;i<4;i++){const s=i<2?-1:1,g=new THREE.Group();g.position.set(0,.32,-.24);J.chest.add(g);K.add(g,cube,G_(0xbfd8ff),0,.5,0,.035,.72,.012);K.add(g,cube,S_(0x101626),0,.04,0,.05,.22,.03);K.add(g,cube,S_(0xc8a040),0,.155,0,.11,.02,.06);const a=s*(.55+(i%2)*.55);K.live(g,(q,L_,k)=>{q.rotation.z=a*(1+k*.45)+Math.sin(L_.t*2+i)*.04;q.position.z=-.24-k*.25;q.position.y=.32+k*.3})}
   K.add(J.chest,cube,S_(0x223a6a),-.34,.6,0,.2,.07,.28,0,0,.35);K.add(J.chest,cube,S_(0x2a4a80),-.39,.52,0,.16,.06,.24,0,0,.7);tails(K,J.head,0x3a70d0,2,.07,.55,.06,-.2,.6);eyes(K,J.head,0x7ab0ff,.06,.05,.185);K.aura(J.chest,0x7ab0ff,0,.5,-.3,1.4,.3)}},
 inga:{c:0xa8ff60,d(K,J){K.add(J.head,ball,S_(0xe8e4d8),0,.09,-.05,.23,.2,.22);tails(K,J.head,0xe8e4d8,3,.14,.55,.1,-.19,.3);K.add(J.head,cube,G_(0xff3040),0,.24,.11,.1,.028,.02,-.5);K.add(J.head,cube,G_(0xff3040),0,.24,.11,.028,.1,.02,-.5);
   for(const s of[-1,1]){K.add(J.chest,cyl,S_(0x3a4a30),s*.11,.28,-.27,.085,.5,.085);K.add(J.chest,cyl,G_(0xa8ff60),s*.11,.32,-.27,.092,.2,.092);K.add(J.chest,tor,S_(0x101010),s*.17,.55,-.13,.14,.14,.14,0,1.57)}
   orbit(K,J.chest,5,.66,-.1,.7,()=>{const g=new THREE.Group();J.chest.add(g);K.add(g,cyl,clear(0xd8ffe0,.6),0,0,0,.05,.16,.05);K.add(g,cyl,G_(0x8aff40),0,-.03,0,.035,.09,.035);K.add(g,cyl,S_(0x6a6a70),0,.1,0,.035,.04,.035);return g});eyes(K,J.head,0xa8ff60,.06,.05,.185)}},
 gromov:{c:0xffb050,d(K,J){for(const s of[-1,1]){K.add(J.chest,ball,S_(0x5a3a18),s*.42,.6,0,.22,.13,.25);K.add(J.chest,cube,G_(0xffb050),s*.42,.7,0,.2,.02,.04);for(let i=-1;i<=1;i++)K.add(J.chest,cone,S_(0x9a9aa4),s*.45,.75,i*.12,.035,.13,.035)}
   K.add(J.head,cube,G_(0xff8020),0,.06,.2,.27,.045,.02);K.aura(J.head,0xffa040,0,.06,.22,.4,.7);K.add(J.chest,cube,S_(0x3a3018),0,.3,-.31,.46,.5,.2);K.add(J.chest,cube,G_(0xff3020),.14,.45,-.42,.04,.04,.02);
   K.add(J.chest,cyl,S_(0x8a8a8a),-.18,.95,-.34,.014,.95,.014);const flag=K.add(J.chest,cube,S_(0x8a2a10),.03,1.28,-.34,.42,.24,.012);K.live(flag,(q,L_,k)=>{q.rotation.y=Math.sin(L_.t*4)*.25+k*Math.sin(L_.t*13)*.2});for(let i=0;i<3;i++)K.add(J.chest,cyl,G_(0xffd060),.08+i*.07,.42,.2,.025,.015,.025,1.57);tails(K,J.chest,0x2a1c10,4,.14,.6,-.02,-.2)}},
 mark:{c:0xe070ff,d(K,J){for(const s of[-1,1])K.add(J.chest,cube,S_(0x2a1438),s*.17,.72,-.1,.05,.36,.2,-.25,0,-s*.65);tails(K,J.chest,0x1c0c28,2,.17,1.05,-.02,-.22,.3);
   for(const h of[J.h1]){K.add(h,cyl,G_(0xffffff),0,-.04,.24,.011,.5,.011,1.57);K.aura(h,0xe070ff,0,-.04,.48,.34,.9)}
   orbit(K,J.chest,7,.8,.55,.8,i=>{const g=new THREE.Group();J.chest.add(g);K.add(g,ball,G_(i%2?0xe070ff:0xffffff),0,0,0,.055,.04,.03,0,0,.5);K.add(g,cube,G_(0xe070ff),.05,.11,0,.014,.22,.014);K.add(g,cube,G_(0xe070ff),.085,.2,0,.07,.025,.014,0,0,-.5);return g},.2);eyes(K,J.head,0xe070ff,.06,.05,.185)}},
 sablin:{c:0xff4860,d(K,J){const h=K.add(J.chest,octa,G_(0xff2040),0,.34,.23,.075,.1,.045);K.live(h,(q,L_,k,b,r,s)=>q.scale.copy(s).multiplyScalar(1+Math.max(0,Math.sin(L_.t*7))**6*.45+k*.9));K.aura(J.chest,0xff4860,0,.34,.3,.8,.7);
   for(let i=0;i<7;i++){const u=(i-3)/3,q=K.add(J.head,cone,G_(i%2?0xff4860:0xffd0d8),u*.2,.33-Math.abs(u)*.07,-.02,.028,.2-Math.abs(u)*.08,.028,0,0,-u*.7);K.live(q,(o,L_,k,b)=>{o.position.y=b.y+Math.sin(L_.t*3+i)*.015+k*.14})}
   tails(K,J.chest,0x4a0814,6,.13,1.2,.52,-.23,.24);for(const s of[-1,1])K.add(J.chest,cube,S_(0x6a1020),s*.33,.6,0,.24,.06,.3,0,0,-s*.3);
   orbit(K,J.chest,9,.95,.1,-.6,()=>K.add(J.chest,octa,clear(0xff6880,.8),0,0,0,.035,.13,.014),.35)}},
 bruiser:{c:0xff7020,mini:1,d(K,J){K.add(J.chest,tor,S_(0x6a6a74),0,.66,0,.27,.27,.42,1.57);for(let i=0;i<5;i++)K.add(J.chest,cone,S_(0x9a9aa4),(i%2)*.08-.04,.62-i*.13,-.24,.055,.24,.055,-1.57);for(const s of[-1,1]){K.add(J.chest,cube,S_(0x4a4a52),s*.42,.66,0,.24,.09,.3,0,0,-s*.3);K.add(J.chest,cube,G_(0xff7020),s*.44,.72,0,.18,.015,.04,0,0,-s*.3)}for(const h of[J.h0,J.h1]){K.add(h,cube,S_(0x3a3a42),0,-.04,0,.19,.17,.19);K.add(h,cube,G_(0xff7020),0,-.04,.1,.14,.025,.012)}eyes(K,J.head,0xff7020,.062,.055,.178)}},
 wanted:{c:0xff2030,mini:1,d(K,J){const h=K.add(J.chest,ball,G_(0xff1028),0,.3,.21,.1,.11,.06);K.live(h,(q,L_,k,b,r,s)=>q.scale.copy(s).multiplyScalar(1+Math.max(0,Math.sin(L_.t*6))**4*.55));K.aura(J.chest,0xff2030,0,.3,.3,1.1,.7);for(let i=0;i<5;i++)K.add(J.chest,thin,S_(0xd8d0c0),0,.3,.21,.13+i*.012,.04+i*.03,.1);eyes(K,J.head,0xff2030,.062,.055,.178)}},
 double:{c:0xc07aff,mini:1,d(K,J){orbit(K,J.chest,6,.6,.1,1.3,()=>K.add(J.chest,octa,clear(0xc07aff,.75),0,0,0,.035,.15,.015),.3);eyes(K,J.head,0xc07aff,.06,.05,.185);tails(K,J.chest,0x1a0a2a,3,.13,.75,.45,-.22,.22);K.aura(J.chest,0xc07aff,0,.3,-.25,1.2,.35)}}};

// ---------- позы раскрытия территории ----------
// Боссы: замах → удар (1.45 с, вместе с волной) → тяжёлая стойка. Кадр:
// [грудь x,y, голова x,z, пасть, нога0 бедро,колено, нога1 бедро,колено, рука0 вперёд,в стороны,локоть, рука1 ...]
// плюс время и способ прихода в кадр: 0 — плавно, 1 — резкий удар
const N0=[.2,0,0,0,.15, 0,.1,0,.1, -.3,.2,-.3, -.3,.2,-.3];
const BK={
 alpha:[[0,N0],[.55,[.85,0,.45,0,.1, -.9,1.5,-.6,1.2, .7,.55,-.5, .7,.55,-.5]],[1.2,[1,0,.6,0,0, -1.1,1.8,-.7,1.4, 1,.7,-.8, 1,.7,-.8]],
  [1.45,[-.6,0,-1,0,.95, -.15,.15,.15,.1, .75,1.3,-.15, .75,1.3,-.15],1],[2.5,[-.5,0,-.85,0,.8, -.2,.2,.15,.1, .65,1.15,-.25, .65,1.15,-.25]]],
 butcher:[[0,N0],[.5,[0,-.35,.1,0,.2, -.2,.4,.2,.2, -.9,.3,-.8, .5,.5,-1]],[1.2,[-.55,0,-.3,0,.3, -.55,.5,.35,.2, -3,.15,-.9, -2.9,.15,-.9]],
  [1.45,[1,0,.1,0,.9, -1,1.3,.45,.7, -.55,.15,-.1, -.55,.15,-.1],1],[2.15,[.9,0,0,0,.6, -1,1.25,.45,.7, -.5,.2,-.15, -.5,.2,-.15]],[2.7,[-.15,.2,-.35,0,.85, -.2,.2,.15,.1, -1.3,.7,-1, -.2,.5,-.4]]],
 driver:[[0,N0],[.55,[-.15,-.2,-.15,0,.1, 0,.15,0,.15, -3.05,.15,-.05, .15,.25,-.3]],[1.15,[-.35,0,-.2,0,.3, -.35,.7,.3,.5, -.2,1.55,-.2, -.2,1.55,-.2]],
  [1.45,[.6,0,-.35,0,.85, -1,1,.65,.35, -1.55,-.15,0, -1.55,-.15,0],1],[2.5,[.45,0,-.25,0,.5, -.9,.9,.6,.3, -1.45,0,-.2, -1.45,0,-.2]]],
 chief:[[0,N0],[.55,[-.1,0,.1,0,.1, 0,.05,0,.05, -1.15,.15,-1.95, -1.15,.15,-1.95]],[1.15,[.05,0,.25,.45,.2, 0,.05,0,.05, -1.3,.35,-1.9, -1.3,.35,-1.9]],
  [1.45,[-.45,0,-.3,-.4,.8, -.1,.1,.1,.1, -1.6,1.3,-.25, -1.6,1.3,-.25],1],[2.5,[-.15,0,.05,.35,.35, 0,.05,0,.05, -1.15,.35,-1.55, -1.15,.35,-1.55]]],
 zarubin:[[0,N0],[.6,[.5,0,.35,0,0, -.4,.6,.2,.4, -.9,-.2,-1.7, .3,.3,-.3]],[1.2,[.2,.25,.2,0,0, -.3,.3,.2,.2, -1.6,.1,-1.4, .4,.5,-.6]],
  [1.45,[-.35,0,-.3,.2,.5, -.3,.2,.25,.1, -3.05,.12,-.05, .65,.55,-.4],1],[2.5,[-.2,0,-.15,.15,.25, -.3,.2,.25,.1, -3,.12,-.1, .55,.3,-.9]]],
 boss:[[0,N0],[.55,[.55,0,.3,0,0, -.7,1.1,-.7,1.1, -.4,.7,-1.4, -.4,.7,-1.4]],[1.15,[-.4,0,-.4,0,0, -.1,.1,.1,.1, -2.8,.45,-.5, -2.8,.45,-.5]],
  [1.45,[.85,0,-.2,0,0, -1.2,1.9,-.9,1.6, -.6,.35,0, -.6,.35,0],1],[1.9,[.8,0,-.2,0,0, -1.15,1.8,-.85,1.5, -.6,.4,0, -.6,.4,0]],[2.45,[-.25,0,-.3,0,0, 0,.1,0,.1, -.7,1.5,0, -.7,1.5,0]]],
 bruiser:[[0,N0],[.5,[.45,0,.35,0,0, -1.2,1.7,.1,.2, -1.1,-.35,-1.9, -1.1,-.35,-1.9]],[.85,[.55,0,.35,0,.2, -.7,1,.2,.4, -1.1,-.35,-1.9, -1.1,-.35,-1.9]],
  [1.45,[-.4,0,-.55,0,.85, -.6,.8,.35,.5, -.8,1.15,-1.7, -.8,1.15,-1.7],1],[2.5,[-.3,0,-.4,0,.7, -.55,.7,.3,.45, -.8,1.05,-1.7, -.8,1.05,-1.7]]]};
const BV=new Array(N0.length);
function boss(kind,t){const K=BK[kind]||BK.bruiser;let i=K.length-1;while(i>0&&K[i][0]>t)i--;const a=K[i],b=K[i+1];
 if(!b)for(let n=0;n<BV.length;n++)BV[n]=a[1][n];else{let u=clamp((t-a[0])/(b[0]-a[0]),0,1);u=b[2]?u*u*u:u*u*(3-2*u);for(let n=0;n<BV.length;n++)BV[n]=lerp(a[1][n],b[1][n],u)}
 // дрожь тела после удара
 if(t>1.45){const q=Math.max(0,1-(t-1.45)/.9);BV[0]+=Math.sin(t*38)*.05*q;BV[2]+=Math.sin(t*31)*.06*q;BV[1]+=Math.sin(t*23)*.025}
 return BV}
const beat=(t,a,w=.18)=>sm01((t-a)/w);
// люди: кисти [x,y,z] левой и правой руки
const HPOSE={
 lynx:t=>({l:[-.2,.82,.24],r:[.1,.72,.3],chest:.3,head:-.2,turn:-.5}),
 kai:t=>{const s=beat(t,1.3,.12);return{l:[lerp(.16,-.85,s),lerp(.5,.42,s),lerp(.36,.1,s)],r:[lerp(-.16,.85,s),lerp(.4,.42,s),lerp(.38,.1,s)],chest:lerp(.25,-.1,s),head:lerp(.2,-.1,s),turn:0}},
 inga:t=>({l:[-.03,.5,.34],r:[.03,.5,.34],chest:.16,head:.34,turn:0}),
 gromov:t=>({l:[-.4,1.15,.08],r:[.16,.66,.22],chest:-.22,head:-.25,turn:.15}),
 mark:t=>{const a=Math.sin(t*6.3),b=Math.cos(t*6.3);return{l:[-.46-a*.16,.75+b*.22,.26],r:[.4+a*.2,.72-b*.26,.3],chest:-.1+a*.05,head:-.12,turn:a*.22}},
 sablin:t=>{const s=beat(t,1.4,.3);return{l:[lerp(-.06,-.82,s),lerp(.36,.72,s),lerp(.26,.1,s)],r:[lerp(-.3,.82,s),lerp(.1,.72,s),lerp(.1,.1,s)],chest:lerp(.28,-.3,s),head:lerp(.4,-.35,s),turn:0}},
 double:t=>({l:[-.75,.9,.1],r:[.75,.9,.1],chest:-.2,head:-.3,turn:0})};
const DUR=3.1,env=t=>sm01(t/.45)*(1-sm01((t-DUR+.55)/.55));
const mix=(o,x,y,z,k)=>{o.rotation.x=lerp(o.rotation.x,x,k);o.rotation.y=lerp(o.rotation.y,y,k);o.rotation.z=lerp(o.rotation.z,z,k)};
const tmpA=new V3,tmpB=new V3;
function pose(m,kind,t,k){
 const H=m.h||m.hero;if(H){const h=H,p=(HPOSE[kind]||HPOSE.double)(t),
   // сначала собраться (руки к груди, пригнуться), потом резко раскрыться
   s=clamp((t-1.2)/.25,0,1),g=1-s*s*s,wind=sm01(t/.5);
  h.t.rotation.x=lerp(h.t.rotation.x,lerp(p.chest,.5*wind,g),k);h.t.rotation.y=lerp(h.t.rotation.y,p.turn*(1-g),k);h.head.rotation.x=lerp(h.head.rotation.x,lerp(p.head,.45*wind,g),k);
  h.arm.forEach((a_,i)=>{const q=i?p.r:p.l,sd=i?1:-1;tmpA.copy(a_.h.position);tmpB.set(lerp(q[0],sd*.1,g),lerp(q[1],.42,g),lerp(q[2],.32,g));tmpA.lerp(tmpB,k);ik(a_,tmpA.x,tmpA.y,tmpA.z,sd)});h.wp.position.copy(h.arm[0].h.position);if(kind==='kai'){h.wp.rotation.x=lerp(h.wp.rotation.x,-.2,k);h.wp.rotation.y=lerp(h.wp.rotation.y,-1.4*sm01((t-1.3)/.12),k)}else if(kind==='gromov')h.wp.rotation.x=lerp(h.wp.rotation.x,-1.45,k);return}
 const v=boss(kind,t),j=m.j;
 if(j){mix(j.chest,v[0],v[1],0,k);mix(j.head,v[2],0,v[3],k);if(j.neck)mix(j.neck,v[2]*.35,0,0,k);if(j.jaw)j.jaw.rotation.x=lerp(j.jaw.rotation.x,v[4],k);
  // присед считаем по длине ног, чтобы стопы оставались на земле
  const reach=()=>Math.max(...[0,1].map(i=>{const l=j['l'+i],kn=j['k'+i],f=j['f'+i];return l&&kn&&f?-kn.position.y*Math.cos(l.rotation.x)-f.position.y*Math.cos(l.rotation.x+kn.rotation.x):0})),was=reach();
  for(const i of[0,1]){const l=j['l'+i],kn=j['k'+i],f=j['f'+i],th=v[5+i*2],bend=v[6+i*2];if(l&&kn){mix(l,th,0,(i?1:-1)*.12,k);mix(kn,bend,0,0,k);if(f)mix(f,-(th+bend)*.55,0,0,k)}}
  if(j.hips)j.hips.position.y-=was-reach();
  [j.s0,j.s1].forEach((s,i)=>{const n=9+i*3,side=Math.sign(s.position.x)||(i?1:-1);mix(s,v[n],0,v[n+1]*side,k);mix(i?j.e1:j.e0,v[n+2],0,0,k)})}
 // Страж: своё тело из «труб» — торс, две руки и ноги с коленями
 else if(m.arms&&m.head){const t=m.t||m.head.parent,legs=m.legs||[];t.rotation.x=v[0]*k;m.head.rotation.x=v[2]*k;
  m.arms.forEach((a_,i)=>{const n=9+i*3;a_.rotation.x=lerp(a_.rotation.x,v[n],k);a_.rotation.z=v[n+1]*(i?1:-1)*k});
  const reach=()=>Math.max(...legs.map(l=>1.2*Math.cos(l.rotation.x)+1.25*Math.cos(l.rotation.x+l.userData.k.rotation.x))),was=legs.length&&reach();
  legs.forEach((l,i)=>{mix(l,v[5+i*2],0,0,k);mix(l.userData.k,v[6+i*2],0,0,k)});if(legs.length&&m.b)m.b.position.y-=was-reach()}}

// ---------- сборка ----------
function joints(m){if(m.j){const j=m.j;return{chest:j.chest,head:j.head,h0:j.h0,h1:j.h1}}
 const H=m.h||m.hero;if(H){const h=H;return{chest:h.t,head:h.head,h0:h.arm[0].h,h1:h.arm[1].h}}
 if(m.arms&&m.head)return{chest:m.head.parent,head:m.head,h0:m.arms[0],h1:m.arms[1]};return null}
function dress(m,kind){const v=LOOKS[kind],J=v&&!m.look&&joints(m);if(!J)return m;const K=kit(m);v.d(K,J);const L_=K.L_;L_.kind=kind;L_.v=v;L_.spin=0;m.look=L_;
 const animPrev=m.anim;m.anim=function(e,dt,sp){animPrev.call(this,e,dt,sp);if(e.hp!==undefined&&!(e.hp>0))return;L_.t+=dt;let k=0;
  if(L_.dome>=0){L_.dome+=dt;if(L_.dome>DUR)L_.dome=-1;else{k=env(L_.dome);pose(m,kind,L_.dome,k)}}
  if(L_.intro>=0){L_.intro+=dt;const u=L_.intro;if(u>1.5){L_.intro=-1;for(const q of L_.parts)if(q.userData.s)q.scale.copy(q.userData.s)}else{const g=sm01((u-.15)/.8);for(const q of L_.parts){const s=q.userData.s||(q.userData.s=q.scale.clone());q.scale.copy(s).multiplyScalar(Math.max(.01,g))}if(L_.dome<0){k=sm01(u/.3)*(1-sm01((u-1)/.45));pose(m,kind,u,k)}}}
  L_.spin+=dt*k;if(!lite()||L_.dome>=0)for(const[q,f,b,r,s]of L_.live)f(q,L_,k,b,r,s)};
 return m}
for(const k of Object.keys(LOOKS)){const K=KIND[k];if(!K)continue;const make=K.make;K.make=function(){
 // Двойник не отдаёт свой скелет наружу — ловим его, пока модель создаётся
 const mh=makeHero;let hero;if(k==='double')makeHero=(...a_)=>hero=mh(...a_);let m;try{m=make.apply(this,arguments)}finally{makeHero=mh}
 if(hero)m.hero=hero;return dress(m,k)}}

// ---------- аура под ногами и появление ----------
const act=[];
function start(e){const L_=e.m.look;if(!L_||act.some(a_=>a_.e===e))return;const c=L_.v.c,r=Math.max(.8,e.k.r*1.5)*(L_.v.mini?.85:1),g=new THREE.Group(),m1=clear(c,.5),m2=clear(c,.35);m2.side=THREE.BackSide;
 const ring=new THREE.Mesh(ringG,m1);ring.scale.setScalar(r);g.add(ring);const marks=new THREE.Group();const n=L_.v.mini?6:12;for(let i=0;i<n;i++){const an=i/n*6.283,t=new THREE.Mesh(tickG,m1);t.position.set(Math.sin(an)*r*1.18,0,Math.cos(an)*r*1.18);t.rotation.y=an;t.scale.setScalar(Math.min(2,r));marks.add(t)}g.add(marks);
 const pil=new THREE.Mesh(pillarG,m2);const H=e.k.h*3.2;pil.scale.set(r,H,r);pil.position.y=H/2;g.add(pil);
 g.traverse(o=>o.userData.noflash=true);scene.add(g);act.push({e,g,ring,marks,pil,m1,m2,r,c,t:0,fx:0,H,domed:false});
 L_.intro=0;const p=e.m.g.position;shock(a.set(p.x,.14,p.z),c,r*4,.6,true);burst(a.set(p.x,.6,p.z),lite()?10:24,c,6,.11);S.shake=Math.max(S.shake,L_.v.mini?.25:.5)}
function end(i){const q=act[i];scene.remove(q.g);q.m1.dispose();q.m2.dispose();act.splice(i,1)}
function tick(dt){for(let i=act.length;i--;){const q=act[i],e=q.e,L_=e.m.look;if(!foes.includes(e)){end(i);continue}
  q.t+=dt;const p=e.m.g.position,open=L_.dome>=0?env(L_.dome):0;q.g.position.set(p.x,(S.by||0)+.05,p.z);
  q.marks.rotation.y+=dt*(.5+open*4);q.ring.scale.setScalar(q.r*(1+Math.sin(q.t*3)*.05+open*.9));q.marks.scale.setScalar(1+open*.9);q.m1.opacity=.34+Math.sin(q.t*4)*.1+open*.45;
  const col=Math.max(1-q.t/1.3,open*.8);q.pil.visible=col>.02;if(q.pil.visible){q.m2.opacity=col*.3;q.pil.scale.x=q.pil.scale.z=q.r*(1-.5*Math.min(1,q.t/1.3)+open*(.5+Math.sin(q.t*21)*.08))}
  if(open>.2&&(q.fx-=dt)<=0){q.fx=lite()?.3:.14;const an=rnd(6.283),rr=q.r*rnd(2.2,.9);burst(a.set(p.x+Math.sin(an)*rr,rnd(e.k.h*1.6,.1),p.z+Math.cos(an)*rr),lite()?1:3,q.c,3,.1);
   if(L_.dome>1.4&&!q.hit){q.hit=true;shock(a.set(p.x,.16,p.z),q.c,q.r*7,.7,true);shock(a.set(p.x,.18,p.z),0xffffff,q.r*3.5,.35,true);burst(a.set(p.x,e.k.h*.7,p.z),lite()?14:34,q.c,9,.12);S.shake=Math.max(S.shake,.6)}}
  if(open===0)q.hit=false}}
const fxPrev=fxTick;fxTick=function(dt){fxPrev(dt);if(S.mode!=='play'&&S.mode!=='cine')return;
 for(const e of foes){if(e.m.look){if(!e.lookOn){e.lookOn=1;start(e)}}else if(e.wanted){dress(e.m,'wanted');e.lookOn=0}}
 if(act.length)tick(S.stop>0?0:Math.min(.05,dt))};
const domPrev=bossDomain;bossDomain=function(e){const r=domPrev.apply(this,arguments),q=e||S.bossE;if(q?.m?.look&&foes.includes(q)){q.m.look.dome=0;q.m.look.intro=-1;for(const p of q.m.look.parts)if(p.userData.s)p.scale.copy(p.userData.s);if(!q.lookOn){q.lookOn=1;start(q)}}return r};
const clearPrev=resetCombat;resetCombat=function(){for(let i=act.length;i--;)end(i);clearPrev()};
window.BOSSLOOK={LOOKS,dress,act,open:e=>{if(e.m.look)e.m.look.dome=0}};
})();
