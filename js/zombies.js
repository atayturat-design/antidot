// Заражённые: скелет с суставами, много видов, живая походка, замах и удар, разные смерти.
const zrng=s=>()=>(s=s*48271%2147483647)/2147483647;
// o: cloth, skin, fat, thin, armL, hunch, features
function zombieProto(o,seed){const R=zrng(seed*977+13),root=named(new THREE.Group(),'b'),C=o.cloth||[M.zcloth,M.cloth2,M.cloth4,M.cloth3,M.cloth5][seed%5],S_=o.skin||M.zskin,th=o.thin?.75:1,fat=o.fat||1,al=o.armL||1;
 const hips=named(piv(root,0,.88,0),'hips');mk(hips,ball,M.pants,0,0,0,.2*th*fat,.14,.15*fat);
 for(const[i,s]of[[0,-1],[1,1]]){const l=named(piv(hips,s*.12*fat,-.02,0),'l'+i),k=named(piv(l,0,-.42,0),'k'+i),f=named(piv(k,0,-.41,0),'f'+i);mk(l,capsule(.095*th,.3),M.pants,0,-.21,0,fat,1,fat);const torn=R()<.45;mk(k,capsule(.07*th,.3),torn?S_:M.pants,0,-.2,0);if(torn){mk(k,cyl,M.pants,0,-.05,0,.092*th,.09,.092*th);mk(k,cube,M.gore,.03,-.2,.06,.05,.09,.03)}mk(f,ball,M.boot,0,-.02,.06,.085,.065,.16)}
 const chest=named(piv(hips,0,.06,0),'chest');mk(chest,capsule(.14*th,.2),C,0,.17,0,fat,1,.8*fat);mk(chest,ball,C,0,.37,-.02,.27*th*fat,.2,.19*fat);mk(chest,ball,C,0,.43,-.11,.2*th,.15,.15);
 for(let i=0;i<5;i++)mk(chest,cube,C,(R()-.5)*.36*fat,.02+R()*.04,(R()-.5)*.24,.05,.1+R()*.13,.015,(R()-.5)*.5,R()*3,(R()-.5)*.5);
 if(R()<.55||o.ribs){mk(chest,ball,M.gore,.07,.27,.14*fat,.11,.13,.06);for(let i=0;i<3;i++)mk(chest,cube,M.bone,.07,.21+i*.055,.2*fat,.15,.018,.02,0,0,-.15)}
 else for(let i=0;i<2;i++)mk(chest,ball,M.gore,(R()-.5)*.3,.15+R()*.25,.15*fat,.05,.06,.03);
 if(R()<.4)for(let i=0;i<4;i++)mk(chest,limb,M.bone,(R()-.5)*.05,.16+i*.09,-.2*fat,.025,.08,.025,-1.1);
 const neck=named(piv(chest,0,.52,.03),'neck');mk(neck,capsule(.055*th,.09),S_,0,.05,0);
 const head=named(piv(neck,0,.14,.02),'head');mk(head,ball,S_,0,.04,0,.15,.175,.155);mk(head,ball,S_,0,-.02,.05,.12,.1,.11);
 const big=R()<.2;for(const s of[-1,1]){mk(head,ball,M.boot,s*.062,.055,.128,.048,.038,.03);mk(head,ball,eyeMat,s*.062,.055,.148,big&&s>0?.04:.026,big&&s>0?.04:.018,.018)}
 mk(head,cube,M.gore,0,-.052,.135,.1,.045,.03);for(let i=-2;i<3;i++)mk(head,cube,M.bone,i*.022,-.035,.153,.012,.028,.012);
 const jaw=named(piv(head,0,-.055,.04),'jaw');mk(jaw,ball,S_,0,-.045,.05,.09,.04,.09);for(let i=-1;i<2;i+=2)mk(jaw,cube,M.bone,i*.025,-.012,.125,.013,.03,.012);
 const hair=o.hair??Math.floor(R()*5);
 if(hair===0)for(let i=0;i<9;i++){const a=R()*6.28;mk(head,capsule(.014,.1+R()*.14),M.hair,Math.sin(a)*.14,.04-R()*.08,Math.cos(a)*.12-.05,1,1,1,(R()-.5)*.5,0,(R()-.5)*.6)}
 if(hair===1)mk(head,cap,M.hair,0,.06,-.015,.165,.18,.17,-.35);
 if(hair===2){mk(head,cap,C,0,.05,-.03,.19,.215,.2,-.5);mk(chest,ball,C,0,.5,-.17,.15,.11,.09)}
 if(hair===3){mk(head,ball,M.gore,.06,.18,-.02,.09,.05,.09);mk(head,ball,M.bone,.065,.2,-.01,.05,.025,.05)}
 const lost=o.lost??(R()<.18?Math.floor(R()*2):-1);
 for(const[i,s]of[[0,-1],[1,1]]){const sh=named(piv(chest,s*.27*th*fat,.42,0),'s'+i),el=named(piv(sh,0,-.3*al,0),'e'+i),hd=named(piv(el,0,-.29*al,0),'h'+i);mk(sh,ball,C,0,0,0,.09*th);mk(sh,capsule(.066*th,.2*al),C,0,-.14*al,0);
  if(lost===i){mk(el,ball,M.gore,0,-.02,0,.062);mk(el,limb,M.bone,0,-.1,0,.022,.13,.022)}
  else{mk(el,capsule(.05*th,.22*al),S_,0,-.14*al,0);if(R()<.4)mk(el,cube,M.gore,0,-.12,.045,.05,.1,.02);mk(hd,ball,S_,0,-.04,0,.055,.065,.03);for(let j=-1;j<2;j++){mk(hd,limb,S_,j*.032,-.11,.012,.014,.09,.014,-.25,0,j*.18);mk(hd,limb,M.bone,j*.036,-.165,.032,.008,.05,.008,-.6,0,j*.18)}}}
 o.extra?.({root,hips,chest,neck,head,jaw,get:n=>root.getObjectByName(n)},R,C);
 return bake(root)}
const protos={};
const BONES=['hips','chest','neck','head','jaw','l0','l1','k0','k1','f0','f1','s0','s1','e0','e1','h0','h1'];
function makeUndead(type,o,scale,style){const n=Math.floor(Math.random()*(o.n||4)),id=type+n;const pr=protos[id]||(protos[id]=zombieProto(o,n+1+type.length*7));
 const g=new THREE.Group(),b=pr.clone(true);g.add(b);blobShadow(g,.55*(o.fat||1));g.scale.setScalar(scale*(o.n===1?1:rnd(1.07,.93)));
 const j={};for(const q of BONES)j[q]=b.getObjectByName(q);
 const per={limp:Math.random()<.35?(Math.random()<.5?0:1):-1,arms:Math.floor(Math.random()*3),tw:rnd(6),lean:rnd(.18,-.05),tilt:rnd(.3,-.3),age:0};
 const m={g,b,j,legs:[j.l0,j.l1],t:j.chest,head:j.head,arms:[j.s0,j.s1],hands:[j.h0,j.h1],style,per,scale,
  anim(e,dt,v=0){zombieAnim(m,e,dt,v)},die(e,dt){zombieDie(m,e,dt)}};return m}
const rot=(o,x,y=0,z=0)=>o.rotation.set(x,y,z);
function zombieAnim(m,e,dt,v){const{j,per,style}=m,s=m.scale;per.age+=dt;const t=per.age+per.tw;
 e.ph+=dt*v*(style==='run'?2.1:style==='fat'?2.2:2.9)/Math.sqrt(s);const p=e.ph,sn=Math.sin(p),cs=Math.cos(p),go=clamp(v/1.5,0,1),br=Math.sin(t*2.3);
 const rise=e.cine||e.noRise?1:sm01(per.age/.8);m.b.position.set(0,-(1-rise)*1.55,0);rot(m.b,0);
 let hy=.88,hx=0,hz=sn*.09*go,cx=.3+per.lean,cy=-sn*.16*go,cz=sn*.05*go+Math.sin(t*1.1)*.04,nx=-.12,hdx=Math.sin(p*2-.9)*.08*go+br*.03,hdz=per.tilt+Math.sin(t*.9)*.14,hdy=Math.sin(t*.7)*.2,jx=.12+Math.max(0,Math.sin(t*3.1))*.16;
 if(Math.sin(t*1.9)>.965){hdy+=Math.sin(t*47)*.3;hdz+=Math.sin(t*39)*.2}
 const L=[0,1].map(i=>{const q=p+i*Math.PI,lim=per.limp===i;const a=-Math.sin(q)*(lim?.25:.62)*go,k=Math.max(0,Math.cos(q))*(lim?.35:1.05)*go+.1;return[a,k,lim?.2:0]});
 // руки: плечо [x,z], локоть
 const A=[0,1].map(i=>{const sd=i?1:-1,w=Math.sin(p*.8+i*2.4)*.16+Math.sin(t*1.6+i*3)*.08;
  if(per.arms===0||(per.arms===1&&i===0))return[-1.35+w,sd*.1,-.35+w*.6,-.2];
  if(per.arms===1)return[.1+w,sd*.18,-.15,0];
  return[-.55+w*1.6,sd*.3,-.9+w,-.4]});
 hy+=Math.abs(cs)*.055*go-.02*go;
 if(style==='run'){cx=.75;nx=-.55;cy=-sn*.3*go;jx=.45;for(const i of[0,1]){const q=p+i*Math.PI;L[i]=[-Math.sin(q)*1.05*go-.2,Math.max(0,Math.cos(q))*1.7*go+.2,0];A[i]=[Math.sin(q)*1.25*go-.25,(i?1:-1)*.2,-1.25,0]}hy+=Math.abs(cs)*.08*go}
 if(style==='crawl'){hy=.22;hx=1.35;cx=.05+Math.abs(sn)*.12;nx=-.75;hdx-=.45;cy=sn*.3;for(const i of[0,1]){const q=p*.8+i*Math.PI,k=Math.max(0,Math.sin(q));A[i]=[-2.55+k*-.25+Math.cos(q)*.5,(i?1:-1)*(.35+k*.2),-.25-Math.max(0,-Math.cos(q))*1.1,0];L[i]=[.1+Math.sin(q*.5+i)*.1,.25+i*.35,(i?.2:-.2)]}}
 if(style==='fat'){cx=-.05;hz=sn*.2*go;cz=-sn*.1;nx=.1;for(const i of[0,1])A[i]=[-.35+Math.sin(p+i*3)*.25,(i?1:-1)*.75,-.5,0];const pu=1+Math.sin(t*4)*.035;j.chest.scale.set(pu,1,pu*pu)}
 if(style==='leap'){hy=.55+Math.abs(sn)*.12*go;cx=.95;nx=-.85;for(const i of[0,1]){const q=p+i*.5;L[i]=[-1.1-Math.sin(q)*.6*go,2+Math.cos(q)*.4*go,0];A[i]=[-1.05-Math.sin(q+2)*.7*go,(i?1:-1)*.35,-.3,0]}}
 if(style==='scream'){cx=.1;A[0]=[.25,-.45,-.3,0];A[1]=[.25,.45,-.3,0];if(e.scream>0){const k=Math.sin(clamp(1-e.scream/1.1,0,1)*Math.PI);cx=-.35*k;nx=-.6*k;jx=.95*k;hdz+=Math.sin(t*40)*.15*k;A[0]=[-1.2*k,-1.35*k,-.3,0];A[1]=[-1.2*k,1.35*k,-.3,0]}}
 if(style==='riot'){A[1]=[-1.15,.05,-.9,0];cx=.22;cy*=.4}
 if(style==='soldier'){A[0]=[-1.0,-.12,-.75,0];A[1]=[-1.35,-.45,-.35,0];cx=.2;if(e.cd>0&&e.cd<.45)cx=.05}
 if(style==='spit'){jx=.3+br*.1;if(e.spit>0){const k=1-e.spit/.6;cx=key([[0,[.3]],[.55,[-.35]],[.75,[.85]],[1,[.3]]],k)[0];nx=key([[0,[0]],[.55,[-.5]],[.75,[.35]],[1,[0]]],k)[0];jx=k>.5?1:.2}}
 // замах и удар
 if(e.atk>0){const k=1-e.atk/.7,q=key([[0,[0,0,0,0,0]],[.42,[-2.75,-.35,-.6,.15,0]],[.56,[-.65,.75,-.15,1,.22]],[.75,[-.45,.7,-.3,.6,.18]],[1,[0,0,0,0,0]]],k),w=k<.75?1:1-(k-.75)/.25;
  for(const i of[0,1]){A[i][0]=lerp(A[i][0],q[0],w);A[i][2]=lerp(A[i][2],q[2],w);A[i][1]=(i?1:-1)*.25}cx+=q[1]*w;jx=lerp(jx,q[3],w);m.b.position.z=q[4]*(style==='crawl'?1.6:1);nx-=q[1]*.4*w}
 // получил пулю
 if(e.jolt>0){e.jolt=Math.max(0,e.jolt-dt*5);const k=e.jolt;cx-=k*.55;cy+=(e.jside||0)*k*.6;hdx-=k*.6;m.b.position.z-=k*.1;jx+=k*.4}
 if(e.stun>0){cx=.45+Math.sin(t*9)*.15;cz=Math.sin(t*7)*.25;hdz=Math.sin(t*8)*.45;A[0]=[.1,-.25,-.2,0];A[1]=[.1,.25,-.2,0]}
 if(e.climb>0){e.climb-=dt;A[0]=[-2.7+Math.sin(t*12)*.3,-.2,-.4,0];A[1]=[-2.7-Math.sin(t*12)*.3,.2,-.4,0];cx=.15}
 if(rise<1){A[0]=[-2.9+rise*1.4,-.2,-.3,0];A[1]=[-2.6+rise*1.2,.2,-.3,0];cx=.6*(1-rise)+cx*rise;nx-=.5*(1-rise)}
 j.hips.position.y=hy;rot(j.hips,hx,0,hz);rot(j.chest,cx,cy,cz);rot(j.neck,nx);rot(j.head,hdx,hdy,hdz);rot(j.jaw,jx);
 for(const i of[0,1]){const[a,k,z]=L[i];rot(j['l'+i],a-hx*(style==='crawl'?0:1),0,z+(i?-hz:-hz));rot(j['k'+i],k);rot(j['f'+i],-(a+k)*.55);const q=A[i];rot(j['s'+i],q[0],0,q[1]);rot(j['e'+i],q[2]);rot(j['h'+i],q[3]||0)}}
// падения: навзничь, лицом вниз, на колени, с разворотом
function zombieDie(m,e,dt){const{j}=m,t=e.t;if(e.dk===undefined){e.dk=Math.floor(Math.random()*4);if(m.style==='crawl')e.dk=1;e.fl=[rnd(1,-1),rnd(1,-1),rnd(1,-1),rnd(1,-1),rnd(1,-1)];e.from=BONES.map(q=>[j[q].rotation.x,j[q].rotation.y,j[q].rotation.z]);e.hy=j.hips.position.y}
 const F=e.fl,k=sm01(t/.55),fall=Math.min(1,(t/.55)**2),bounce=t>.55?Math.max(0,Math.sin((t-.55)*14))*.09*Math.max(0,1-(t-.55)*3):0,d=e.dk;
 const to={chest:[0,F[0]*.3,F[1]*.25],neck:[0,0,0],head:[F[2]*.4,F[3]*.6,F[4]*.5],jaw:[.7,0,0],l0:[F[1]*.4,0,-.18],l1:[F[2]*.4,0,.2],k0:[.3+Math.abs(F[3])*.5,0,0],k1:[.2,0,0],s0:[-2.3+F[0],0,-.8],s1:[-1+F[1]*1.4,0,.9],e0:[-.6,0,0],e1:[-.3,0,0]};
 if(d===1){to.s0=[-2.7,0,-.4];to.s1=[-2.5,0,.5];to.head=[-.5,F[3],0]}
 BONES.forEach((q,i)=>{const a=e.from[i],b=to[q]||[0,0,0];if(q!=='hips')j[q].rotation.set(lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k))});
 let rx=0,ry=0,rz=0,y=0,z=0,hy=e.hy,hxr=e.from[0][0];
 if(m.style==='crawl'){m.b.position.y=Math.max(-.05,-t*.2);return}
 if(d===0){rx=-1.52*fall;y=.16*fall;z=-.25*k}
 else if(d===1){rx=1.5*fall;y=.17*fall;z=.2*k}
 else if(d===2){const a=sm01(t/.35),b=sm01((t-.35)/.45);hy=lerp(e.hy,.45,a);for(const i of[0,1]){j['l'+i].rotation.x=-.35*a*(1-b);j['k'+i].rotation.x=2.1*a*(1-b*.8)}rx=1.45*b*b;y=.12*b}
 else{rz=(F[0]>0?1:-1)*1.5*fall;ry=F[1]*2.4*k;y=.2*fall}
 m.b.rotation.set(rx,ry,rz);m.b.position.set(0,y+bounce,z);j.hips.position.y=hy;j.hips.rotation.set(hxr*(1-k),0,0)}

// ---- собака ----
function makeDog(){const g=new THREE.Group(),b=piv(g,0,0,0);blobShadow(g,.6);const t=piv(b,0,.52,0);mk(t,ball,M.zskin,0,0,.18,.2,.21,.28);mk(t,ball,M.zskin,0,-.02,-.2,.16,.17,.24);mk(t,capsule(.12,.34),M.zskin,0,-.01,0,1,1,1,Math.PI/2);for(let i=0;i<4;i++)mk(t,cube,M.bone,.14,.02,.2-i*.085,.02,.17,.025,0,0,.35);mk(t,ball,M.gore,.1,0,.08,.09,.13,.2);for(let i=0;i<6;i++)mk(t,limb,M.hair,0,.2,.3-i*.11,.03,.1,.03,-.6);
 const head=piv(t,0,.1,.44);mk(head,ball,M.zskin,0,.02,.04,.13,.12,.13);mk(head,cube,M.zskin,0,0,.2,.11,.08,.18);for(const s of[-1,1]){mk(head,ball,eyeMat,s*.06,.06,.13,.025);mk(head,limb,M.zskin,s*.08,.14,0,.04,.12,.02,-.4,0,-s*.4);for(let i=0;i<3;i++)mk(head,limb,M.bone,s*.045,-.045,.17+i*.045,.009,.04,.009,Math.PI)}
 const jaw=piv(head,0,-.05,.08);mk(jaw,cube,M.zskin,0,-.02,.1,.09,.035,.16);
 const tail=piv(t,0,.08,-.4);mk(tail,limb,M.zskin,0,0,-.17,.035,.34,.035,-Math.PI/2);
 const legs=[[-.14,.24],[.14,.24],[-.13,-.24],[.13,-.24]].map(([x,z])=>{const a=piv(t,x,-.06,z),k=piv(a,0,-.22,0);mk(a,capsule(.055,.14),M.zskin,0,-.11,0);mk(k,capsule(.036,.17),M.zskin,0,-.11,0);mk(k,ball,M.gore,0,-.22,.03,.05,.03,.07);return[a,k]});bake(g);
 let age=0;return{g,b,anim(e,dt,v=0){age+=dt;const p=e.ph+=dt*v*2.3,go=clamp(v/3,0,1),rise=e.cine?1:sm01(age/.6);b.position.set(0,-(1-rise)*.9,0);b.rotation.set(0,0,0);legs.forEach(([a,k],i)=>{const q=p+(i>1?2.4:0)+(i%2?.45:0);a.rotation.x=Math.sin(q)*1.05*go+(i>1?.25:-.1);k.rotation.x=(i>1?-.5:.35)+Math.max(0,Math.cos(q))*1.1*go*(i>1?-1:1)});t.position.y=.52+Math.abs(Math.sin(p))*.12*go;t.rotation.x=Math.cos(p)*.14*go;head.rotation.set(-t.rotation.x*.6+Math.sin(age*2)*.06,Math.sin(age*1.3)*.15,0);jaw.rotation.x=.25+Math.max(0,Math.sin(age*7))*.2;tail.rotation.set(.3+Math.sin(p)*.25,Math.sin(age*5)*.4,0);
  if(e.atk>0){const k=1-e.atk/.7,q=key([[0,[0,0,0]],[.4,[-.35,-.15,.2]],[.57,[.3,.55,1]],[1,[0,0,0]]],k);t.rotation.x+=q[0];b.position.z=q[1];b.position.y+=q[2]*.3;jaw.rotation.x=.2+q[2]*.7}
  if(e.jolt>0){e.jolt=Math.max(0,e.jolt-dt*5);t.rotation.x-=e.jolt*.4;head.rotation.y+=e.jolt*.5}},
  die(e){const k=sm01(e.t/.4);b.rotation.z=1.55*k;b.position.y=.12*k;legs.forEach(([a,kn],i)=>{a.rotation.x=(i>1?.7:-.7)*k;kn.rotation.x=.4*k});jaw.rotation.x=.8}}}

// ---- виды ----
const lookZ={walker:{},runner:{thin:true,hair:0,armL:1.08},brute:{fat:1.25,hair:3},crawler:{hair:0,extra:({root,get},R)=>{for(const i of[0,1]){const k=get('k'+i);if(i===1||R()<.5){for(const o of k.children.filter(o=>o.isMesh))k.remove(o);get('f'+i).clear();mk(k,ball,M.gore,0,0,0,.08);mk(k,limb,M.bone,0,-.09,0,.025,.13,.025)}}}},
 bloater:{fat:1.75,hair:3,ribs:false,lost:-1,extra:({chest},R)=>{mk(chest,ball,M.zskin,0,.14,.12,.3,.28,.24);for(let i=0;i<9;i++){const a=R()*3-1.5;mk(chest,ball,M.acid,Math.sin(a)*.3,.05+R()*.4,Math.cos(a)*.3,.05+R()*.05)}}},
 spitter:{thin:true,hair:1,lost:-1,cloth:M.cloth3,extra:({neck,chest,jaw})=>{mk(neck,ball,M.acid,0,.04,.1,.13,.14,.12);mk(chest,ball,M.acid,0,.34,.17,.1,.12,.07);mk(jaw,limb,M.acid,0,-.13,.11,.014,.13,.014)}},
 screamer:{thin:true,cloth:M.cloth5,hair:0,extra:({hips,head},R,C)=>{mk(hips,new THREE.CylinderGeometry(.13,.34,.6,12,1,true),C,0,-.24,0);for(let i=0;i<10;i++){const a=2+R()*2.3;mk(head,capsule(.022,.36),M.hair,Math.sin(a)*.14,-.14,Math.cos(a)*.14,1,1,1,(R()-.5)*.3,0,(R()-.5)*.25)}}},
 riot:{cloth:M.cloth2,hair:9,lost:-1,extra:({head,chest,get})=>{mk(head,cap,M.metal,0,.06,0,.2,.2,.21);mk(head,cube,M.glass,0,.04,.17,.26,.1,.02);mk(chest,cube,M.metal,0,.27,.2,.36,.32,.05);const e=get('e1');mk(e,cube,M.metal,-.04,-.26,.12,.62,1.05,.05,1.55);mk(e,cube,M.white,-.04,-.26,.155,.4,.09,.02,1.55)}},
 leaper:{thin:true,armL:1.35,hair:1,cloth:M.zcloth,extra:({chest})=>{for(let i=0;i<5;i++)mk(chest,limb,M.bone,0,.08+i*.09,-.19,.03,.13,.03,-1.2)}},
 doctor:{cloth:M.cloth3,hair:1},police:{cloth:M.cloth2,hair:1,extra:({head,chest})=>{mk(head,cyl,M.cloth2,0,.19,0,.17,.08,.17);mk(head,cube,M.boot,0,.16,.16,.18,.02,.09);mk(chest,cube,M.brass,-.11,.36,.2,.05,.06,.02)}},
 soldier:{cloth:M.cloth2,hair:9,lost:-1,extra:({head,chest,get})=>{mk(head,cap,M.metal,0,.07,0,.195,.19,.205);mk(chest,cube,M.metal,0,.24,.17,.3,.26,.06);const h=get('h0');mk(h,cube,M.gun,0,-.14,.04,.07,.55,.11);mk(h,cube,M.gun,0,-.1,.14,.05,.09,.16)}}};
const und=(type,scale=1,style='walk',extra)=>()=>{const m=makeUndead(type,extra?{...lookZ[type],...extra}:lookZ[type],scale,style);return m};
function makeZombie(s){const r=Math.random();return und(s>1.3?'brute':r<.12?'doctor':r<.22?'police':'walker',s)()}
const boss=(name,s,f)=>und('walker',s,'walk')&&(()=>{const m=makeUndead(name,{n:1,fat:1.15,hair:name==='alpha'?0:3,lost:-1,cloth:name==='zarubin'?M.cloth3:M.zcloth,extra:f},s,'walk');return m});
KIND.zombie.make=()=>makeZombie(1);KIND.brute.make=und('brute',1.7);KIND.chief.make=boss('chief',2.3,({head,chest})=>{mk(head,cube,M.white,0,-.03,.155,.17,.09,.02);for(const s of[-1,1]){mk(chest,cube,M.cloth3,s*.13,.18,.17,.13,.56,.05,0,s*.25,s*.08);mk(chest,cube,M.cloth3,s*.16,-.2,.08,.17,.4,.04,-.15,s*.5,s*.12)}mk(chest,cube,M.brass,-.12,.34,.22,.06,.04,.02)});
KIND.bruiser.make=und('brute',1.95);
KIND.soldier.make=und('soldier',1.05,'soldier');
KIND.alpha.make=boss('alpha',2.1,({head,chest})=>{for(const s of[-1,1]){mk(head,limb,M.bone,s*.13,.26,0,.04,.36,.04,0,0,-s*.6);mk(head,limb,M.bone,s*.26,.38,0,.025,.2,.025,0,0,-s*1.3)}for(let i=0;i<8;i++)mk(chest,limb,M.hair,(i%4-1.5)*.11,.45-Math.floor(i/4)*.14,-.2,.05,.2,.05,-1)});
KIND.butcher.make=boss('butcher',2.2,({chest,get})=>{mk(chest,cube,M.gore,0,.16,.19,.32,.52,.03);const h=get('h0');mk(h,cube,M.wood,0,-.14,.02,.05,.26,.05);mk(h,cube,M.metal,0,-.42,.1,.04,.42,.3);mk(h,cube,M.white,0,-.42,.26,.045,.42,.03)});
KIND.driver.make=boss('driver',2.3,({head,get})=>{mk(head,cyl,M.cloth2,0,.2,0,.19,.1,.19);mk(head,cube,M.brass,0,.2,.19,.07,.05,.02);const h=get('h0');mk(h,cyl,M.metal,0,-.45,0,.04,.85,.04);mk(h,cube,M.metal,0,-.85,0,.26,.11,.13)});
KIND.zarubin.make=boss('zarubin',2.4,({head,chest,get})=>{mk(head,cube,M.metal,0,.06,.165,.2,.015,.02);for(const s of[-1,1]){mk(head,new THREE.TorusGeometry(.04,.008,6,14),M.metal,s*.062,.055,.17);mk(chest,limb,M.red,s*.34,.66,-.14,.07,.55,.07,-.4,0,-s*.75);mk(chest,limb,M.bone,s*.58,.9,-.24,.04,.3,.04,-.2,0,-s*1.7)}for(const s of[-1,1]){mk(chest,cube,M.cloth3,s*.14,.2,.17,.14,.6,.05,0,s*.25,s*.1);mk(chest,cube,M.cloth3,s*.18,-.26,.04,.18,.52,.04,-.12,s*.55,s*.16)}mk(chest,cube,M.cloth3,0,-.18,-.2,.4,.66,.04,.2)});
Object.assign(KIND,{
 runner:{make:und('runner',.98,'run'),hp:28,sp:4.5,dmg:8,r:.4,h:1.15,hit:.55},
 crawler:{make:und('crawler',1,'crawl'),hp:34,sp:2.1,dmg:11,r:.45,h:.45,hit:.6},
 bloater:{make:und('bloater',1.12,'fat'),hp:120,sp:1.7,dmg:15,r:.7,h:1.25,hit:.85},
 spitter:{make:und('spitter',1,'spit'),hp:44,sp:2.2,dmg:9,r:.45,h:1.2,hit:.55,range:11},
 screamer:{make:und('screamer',1,'scream'),hp:40,sp:2.4,dmg:7,r:.4,h:1.25,hit:.5},
 riot:{make:und('riot',1.06,'riot'),hp:95,sp:2,dmg:13,r:.52,h:1.2,hit:.65},
 leaper:{make:und('leaper',1,'leap'),hp:46,sp:3.3,dmg:13,r:.45,h:.8,hit:.6},
 dog:{make:makeDog,hp:22,sp:5,dmg:7,r:.45,h:.6,hit:.55}});
Object.assign(PAY,{runner:4,crawler:4,bloater:9,spitter:6,screamer:7,riot:9,leaper:7,dog:3});
// кто где водится
[{runner:1,dog:.7,crawler:.8},{runner:1,riot:.6,screamer:.4,bloater:.5},{crawler:1.4,spitter:.8,leaper:.8},{spitter:.8,screamer:.5,crawler:1},{riot:.9,leaper:.8,bloater:.7},{dog:1,runner:1.2,leaper:.7,bloater:.5,screamer:.3}].forEach((add,i)=>{for(const st_ of CH[i].steps)if(st_.foe.max>1)Object.assign(st_.foe.k,add)});
Object.assign(SURV.foe.k,{runner:2,crawler:1,bloater:.6,spitter:.8,screamer:.4,riot:.6,leaper:.8,dog:1});
const NEWS={runner:'Бегун. Быстрый и хрупкий.',dog:'Заражённые собаки. Ходят стаей.',crawler:'Ползун. Смотрите под ноги.',bloater:'Толстяк. Взрывается после смерти — отбегайте.',spitter:'Плевун. Бьёт кислотой издалека.',screamer:'Крикунья. Её крик разгоняет остальных.',riot:'Боец со щитом. Пули спереди почти не берут: клинок, граната или пульс.',leaper:'Прыгун. Увидели, что присел, — в сторону.',ghost:'«Тихий». Виден только вблизи.',soldier:'Заражённый военный. Стреляет.'};
function newKind(k){if(!NEWS[k]||meta.sec['z-'+k])return;meta.sec['z-'+k]=1;chat([[S.ch===0||S.ch===1&&S.step<3?'G':'V',NEWS[k]]])}

// ---- особые повадки; true — обычное движение пропустить ----
function special(e,dt,d,ux,uz){const q=e.k,p=e.m.g.position;
 if(e.kind==='screamer'){e.scream-=dt;if(e.cd<=0&&d<15){e.cd=rnd(9,7);e.scream=1.1;SFX.scream();shock(a.set(p.x,.1,p.z),0xff4060,8,.8,true);for(const o of foes)if(o!==e&&!o.k.fixed&&o.m.g.position.distanceTo(p)<9)o.haste=5}return e.scream>0}
 if(e.kind==='spitter'){if(e.spit>0){const before=e.spit;e.spit-=dt;if(before>.22&&e.spit<=.22){center(e,b);b.y+=.4;shootBall(b,11,q.dmg,.5);const l=balls[balls.length-1];l.m.material=acidMat;l.m.children[0].material.color.setHex(0x8aff30)}return true}if(d<q.range&&d>3&&!e.blind&&e.cd<=0){e.cd=rnd(3.6,2.6);e.spit=.6;return true}return d<q.range*.7&&!e.blind}
 if(e.kind==='leaper'){if(e.leap){const L_=e.leap;L_.t+=dt;const k=L_.t/L_.d;if(k<.3){return true}const f=(k-.3)/.7;p.x=lerp(L_.x,L_.tx,Math.min(1,f));p.z=lerp(L_.z,L_.tz,Math.min(1,f));p.y=Math.sin(Math.min(1,f)*Math.PI)*1.7;e.atk=Math.max(.01,.7*(1-clamp(f*.75+.15,0,1)));if(!L_.hit&&pos.distanceTo(p)<1.2){L_.hit=true;hurtFrom(p,q.dmg)}if(f>=1){e.leap=null;p.y=0;collide(p,q.r);e.atk=0;shock(a.set(p.x,.1,p.z),0x444444,1.6,.3,true)}return true}
  if(e.cd<=0&&d>3.5&&d<9&&!e.blind){e.cd=rnd(4,3);e.leap={t:0,d:.95,x:p.x,z:p.z,tx:p.x+ux*(d+.3),tz:p.z+uz*(d+.3)};SFX.growl();return true}}
 return false}
const acidMat=new THREE.MeshBasicMaterial({color:0x9aff30,fog:false});
function bloat(e){const p=e.m.g.position.clone();p.y=.8;shock(p,0x8aff30,4,.45);burst(p,26,0x6a9a18,6,.13);puddle(p,2);explode(p,3.6,70,true);if(pos.distanceTo(p)<3.6)hurt(18)}
SFX.scream=()=>{snd('sawtooth',900,1400,.5,.16,1);snd('sawtooth',1350,500,1,.12,1);snd('noise',5000,900,.9,.14,1)};
SFX.snarl=()=>snd('sawtooth',140,70,.28,.07,1);
