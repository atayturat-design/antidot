// Фигуры: герой, враги, актёры катсцен. Все смотрят вдоль +Z.
const capG={};
function capsule(r,l){const k=r+'_'+l;if(capG[k])return capG[k];const p=[];for(let i=0;i<=5;i++){const a=-Math.PI/2+i/5*Math.PI/2;p.push(new THREE.Vector2(Math.max(.0001,Math.cos(a)*r),Math.sin(a)*r-l/2))}for(let i=0;i<=5;i++){const a=i/5*Math.PI/2;p.push(new THREE.Vector2(Math.max(.0001,Math.cos(a)*r),Math.sin(a)*r+l/2))}return capG[k]=new THREE.LatheGeometry(p,10)}
const ball=new THREE.SphereGeometry(1,14,10),half=new THREE.SphereGeometry(1,14,8,0,6.284,0,1.65),cap=new THREE.SphereGeometry(1,18,10,0,6.284,0,1.62);
const mk=(par,g,m,x,y,z,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(rx,ry,rz);par.add(o);return o};
const piv=(par,x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);par.add(g);return g};
const shadowG=new THREE.CircleGeometry(1,20).rotateX(-Math.PI/2),shadowM=new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.35,depthWrite:false});
const blobShadow=(g,s)=>{const m=mk(g,shadowG,shadowM,0,.03,0,s);m.userData.noflash=true;return m};
const limbs=(g,y,x,r,l,m,foot)=>[-1,1].map(s=>{const a=piv(g,s*x,y,0),k=piv(a,0,-l,0);mk(a,capsule(r,l*.8),m,0,-l/2,0);mk(k,capsule(r*.85,l*.8),foot?m:M.skin,0,-l/2,0);if(foot)mk(k,ball,foot,0,-l+.02,.08,r*1.05,r*.8,r*1.9);a.userData.k=k;return a});

const legGeo=[0,1,2,3].map(i=>{const a=.65+i*.62,x=Math.sin(a),z=Math.cos(a);return new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new V3(0,0,0),new V3(x*.45,.42,z*.45),new V3(x*.85,.25,z*.85),new V3(x*1.15,-.42,z*1.15)]),9,.042,5)});
function makeSpider(s){const g=new THREE.Group(),b=piv(g,0,.45,0);blobShadow(g,.8);
 mk(b,ball,M.spider,0,0,.1,.27,.2,.3);mk(b,ball,M.spider2,0,.2,-.5,.4,.36,.5);mk(b,ball,M.red,0,.5,-.5,.13,.07,.2);
 for(const[x,y,r]of[[.08,.07,.055],[-.08,.07,.055],[.17,.04,.035],[-.17,.04,.035]])mk(b,ball,eyeMat,x,y,.37,r);
 for(const k of[-1,1])mk(b,limb,M.white,k*.07,-.14,.38,.035,.17,.035,Math.PI);
 const legs=[];for(const k of[-1,1])legGeo.forEach((q,i)=>{const p=piv(b,k*.12,0,.1);p.scale.x=k;mk(p,q,M.spider2,0,0,0);legs.push([p,i+(k>0?0:1)])});
 g.scale.setScalar(s);return{g,b,anim(e,dt,v){const p=e.ph+=dt*v*3/s;for(const[l,i]of legs){l.rotation.y=Math.sin(p+i*Math.PI)*.28;l.position.y=Math.max(0,Math.cos(p+i*Math.PI))*.1}b.position.y=.45+Math.sin(p*2)*.03}}}

function makeFly(){const g=new THREE.Group(),b=piv(g,0,2.3,0),sh=blobShadow(g,.45);
 mk(b,ball,M.fly,0,0,0,.36,.33,.38);mk(b,ball,eyeMat,0,.06,.24,.19);mk(b,ball,M.boot,0,.06,.4,.08);mk(b,capsule(.1,.35),M.fly,0,-.28,-.22,1,1,1,.8);
 const w=[-1,1].map(k=>{const p=piv(b,k*.12,.25,-.05);mk(p,ball,M.wing,k*.42,.1,-.1,.45,.03,.2);return p});
 return{g,b,anim(e,dt){e.ph+=dt;w.forEach((p,i)=>p.rotation.z=(i?1:-1)*(.3+Math.sin(e.ph*38)*.6));b.position.y=2.3+Math.sin(e.ph*2.5)*.35}}}

function makeRobot(){const g=new THREE.Group(),b=piv(g,0,0,0);blobShadow(g,1.9);
 const legs=[-1,1].map(k=>{const a=piv(b,k*.85,2.7,0),q=piv(a,0,-1.2,0);mk(a,capsule(.3,.9),M.robo2,0,-.6,0);mk(q,capsule(.46,.7),M.robo,0,-.6,0);mk(q,ball,M.robo2,0,-1.25,.25,.6,.32,.85);a.userData.k=q;return a});
 const t=piv(b,0,2.8,0);mk(t,ball,M.robo2,0,0,0,.95,.5,.65);mk(t,ball,M.robo,0,1.35,0,1.55,1.25,1.1);mk(t,ball,M.robo2,0,1.2,.7,.75,.65,.5);mk(t,ball,eyeMat,0,1.2,1.1,.32,.32,.16);
 const head=piv(t,0,2.7,.1);mk(head,ball,M.robo,0,.1,0,.55,.6,.55);mk(head,cube,eyeMat,0,.15,.48,.75,.15,.2);mk(head,limb,M.robo2,.35,.75,0,.06,.8,.06);
 const arms=[-1,1].map(k=>{mk(t,ball,M.robo2,k*1.65,2,0,.68);const a=piv(t,k*1.75,1.8,0);mk(a,capsule(.27,.9),M.robo2,0,-.6,0);mk(a,capsule(.45,.7),M.robo,0,-1.6,.1);mk(a,new THREE.CylinderGeometry(.24,.3,.7,12),M.gun,0,-2.3,.1);return a});
 return{g,b,legs,head,arms,anim(e,dt,v){const p=e.ph+=dt*v*1.4;legs.forEach((l,i)=>{l.rotation.x=Math.sin(p+i*Math.PI)*.45;l.userData.k.rotation.x=Math.max(0,-Math.cos(p+i*Math.PI))*.5});b.position.y=Math.abs(Math.cos(p))*.15;t.rotation.z=Math.sin(p)*.05;arms.forEach((a,i)=>a.rotation.x=lerp(a.rotation.x,e.aim>0?-1.45:Math.sin(p+i*Math.PI)*.35,dt*6))}}}

// актёр катсцен: полный набор суставов
function makeHuman(girl){const g=new THREE.Group(),b=piv(g,0,0,0),sh=blobShadow(g,.5);const W=girl?M.dress:M.shirt,eye=new THREE.MeshBasicMaterial({color:0xffffff,fog:false});
 const legs=limbs(b,.92,girl?.1:.14,girl?.085:.125,.44,girl?M.skin:M.pants,M.boot),t=piv(b,0,.95,0);
 if(girl){mk(t,capsule(.17,.28),W,0,.3,0,1.05,1,.8);mk(t,new THREE.CylinderGeometry(.15,.36,.56,14),W,0,-.12,0);mk(t,ball,W,0,.5,0,.24,.11,.15)}
 else{mk(t,ball,M.pants,0,.02,0,.24,.17,.18);mk(t,capsule(.24,.28),W,0,.33,0,1.08,1,.8);mk(t,ball,W,0,.52,0,.33,.15,.2)}
 const head=piv(t,0,girl?.76:.8,0);mk(t,capsule(.06,.12),M.skin,0,.64,0);mk(head,ball,M.skin,0,.03,.01,.165,.2,.175);const eyes=[-1,1].map(k=>mk(head,ball,eye,k*.062,.045,.158,.026,.034,.02));
 let ribbon=null;const strips=[];const rib=par=>{const r=piv(par,0,0,0);for(const k of[-1,1])strips.push(mk(r,capsule(.022,.24),M.band,k*.05,-.13,-.03,1,1,.5,.2,0,k*.25));mk(r,ball,M.band,0,0,0,.05,.045,.05);return r};
 if(girl){mk(head,cap,M.hair,0,.055,-.015,.193,.205,.2,-.42);mk(head,ball,M.hair,.05,.17,.09,.12,.05,.08,.5,0,-.35);const tail=piv(head,0,.12,-.17);mk(tail,capsule(.075,.5),M.hair,0,-.27,-.06,1,1,1,.12);mk(head,capsule(.05,.2),M.hair,-.15,-.06,.03);mk(head,capsule(.05,.2),M.hair,.15,-.06,.03);ribbon=rib(tail);g.userData.tail=tail}
 else{mk(head,cap,M.hair,0,.05,-.01,.188,.2,.196,-.4);[[-.09,.19,.08,.09,.045,.07,.4,0,.5],[.02,.23,.06,.1,.05,.1,.3,0,-.1],[.1,.19,.06,.09,.045,.08,.3,0,-.55],[-.04,.22,-.07,.12,.05,.1,-.4,0,.1],[.08,.17,-.12,.08,.06,.08,-.8,0,-.3]].forEach(q=>mk(head,ball,M.hair,...q))}
 const arms=[-1,1].map(k=>{const a=piv(t,k*(girl?.25:.33),.5,0),e=piv(a,0,-.28,0);mk(a,capsule(girl?.05:.07,.22),girl?M.skin:W,0,-.14,0);mk(e,capsule(girl?.042:.055,.22),M.skin,0,-.13,0);mk(e,ball,M.skin,0,-.29,0,.05,.065,.04);a.userData.e=e;return a});
 let gun=null;if(!girl){gun=piv(t,0,.3,-.26);gun.rotation.order='ZXY';gun.rotation.set(Math.PI/2,0,.55);mk(gun,cube,M.gun,0,0,0,.07,.12,.5);mk(gun,cube,M.gun,0,-.03,-.35,.05,.13,.22);mk(gun,cyl,M.gun,0,.02,.42,.022,.4,.022,Math.PI/2);mk(gun,cube,M.gun,0,-.14,.04,.05,.2,.09);const r=rib(arms[1]);r.position.set(.06,-.12,0);g.userData.ribbon=r;r.visible=false}
 else g.userData.ribbon=ribbon;
 const bite=glow(.26,{color:0xff2010,opacity:0});bite.position.set(0,-.12,.05);arms[0].userData.e.add(bite);
 const hand=piv(arms[1].userData.e,0,-.3,.03);if(girl)g.scale.setScalar(.94);return{g,b,t,head,arms,legs,eyes,eye,strips,bite,hand,gun,sh}}
// генератор-ядро для главы 4
function makeCore(){const g=new THREE.Group(),b=piv(g,0,0,0);blobShadow(g,1.3);mk(b,cyl,M.metal,0,.3,0,1.1,.6,1.1);mk(b,cyl,M.metal,0,3.2,0,.9,.3,.9);for(let i=0;i<4;i++){const a=i*1.571+.78;mk(b,cyl,M.metal,Math.cos(a)*.8,1.75,Math.sin(a)*.8,.1,2.8,.1)}const c=mk(b,ball,eyeMat,0,1.75,0,.5);const l=glow(4.5,{color:0xffb090});l.position.y=1.75;g.add(l);return{g,b,anim(e,dt){e.ph+=dt;c.scale.setScalar(.5+Math.sin(e.ph*4)*.06);l.material.opacity=.7+Math.sin(e.ph*4)*.25}}}

const KIND={
 zombie:{make:()=>makeZombie(1),hp:40,sp:2.7,dmg:10,r:.42,h:1.15,hit:.55},
 spider:{make:()=>makeSpider(1),hp:26,sp:4.6,dmg:7,r:.5,h:.5,hit:.6},
 fly:{make:makeFly,hp:32,sp:3,dmg:8,r:.45,h:2.3,hit:.55,fly:true,range:11},
 brute:{make:()=>makeZombie(1.75),hp:190,sp:2.1,dmg:24,r:.75,h:1.9,hit:.95},
 chief:{make:()=>makeZombie(2.5),hp:1150,sp:2.3,dmg:26,r:1.05,h:2.7,hit:1.3,big:true,name:'Главврач'},
 core:{make:makeCore,hp:300,sp:0,dmg:0,r:1.2,h:1.75,hit:1.1,fixed:true},
 boss:{make:makeRobot,hp:1600,sp:2,dmg:28,r:1.5,h:4,hit:1.9,big:true,name:'Страж «Рассвета»'}};
