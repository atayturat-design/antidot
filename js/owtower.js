// Открытый мир: во все здания можно зайти. Этажи, лестницы, стены и потолок, жильцы и их задания.
// Мир плоский, поэтому этаж — это высота пола под героем, а вещи и двери включаются по этажам.
(()=>{
const FH=3,T=.2,DOOR=2.4,SIZES=[[7.5,6],[6.5,5.2],[5.8,4.6],[5,4]]; // полуширина и полуглубина высотки: сначала самая просторная
let K=null,rooms=[],seed=77;const r=()=>(seed=seed*16807%2147483647)/2147483647,rr=(a,b)=>a+r()*(b-a);
const flat=(c,e=.1)=>new THREE.MeshToonMaterial({color:c,emissive:c,emissiveIntensity:e});
const M={wall:[0x6a7480,0x86705e,0x70806a].map(c=>flat(c,.05)),inner:[0x9a8e7c,0x8a7a80,0x7a8a86,0x9a826a].map(c=>flat(c)),slab:flat(0x5a4a3c),ceil:flat(0x7a746a),stair:flat(0x7a6650),rail:flat(0x252b33),dark:flat(0x1a2028),door:flat(0x5a3a20),glass:new THREE.MeshBasicMaterial({color:0x26445a}),night:new THREE.MeshBasicMaterial({color:0x3a5a80,fog:false}),lit:new THREE.MeshBasicMaterial({color:0xffd890,fog:false}),red:new THREE.MeshBasicMaterial({color:0xff4030,fog:false}),gold:new THREE.MeshBasicMaterial({color:0xffd040,fog:false})};

// ---------- здание: центр, поворот к двери, полуширины в своих осях ----------
const ROT=[[0,1,0],[Math.PI/2,0,1],[Math.PI,-1,0],[-Math.PI/2,0,-1]]; // поворот, косинус, синус
function W(t,u,v){return[t.x+u*t.co+v*t.si,t.z-u*t.si+v*t.co]}
function Lc(t,p){const dx=p.x-t.x,dz=p.z-t.z;return[dx*t.co-dz*t.si,dx*t.si+dz*t.co]}
const box=(g,m,u,y,v,w,h,d,rx=0)=>K.box_(g,m,u,y,v,w,h,d,0,rx);
const local=(t,parent=levelG)=>{const g=K.group(t.x,t.z,t.rot,parent);return g};
const sub=g=>K.group(0,0,0,g);
const sol=(t,u,v,hu,hv,list,top=40)=>{const[x,z]=W(t,u,v),c={x,z,hx:t.si?hv:hu,hz:t.si?hu:hv,top};SOL.push(c);t.cols.push(c);list?.push(c);return c};
const side=i=>i%2?1:-1; // пролёт с этажа i на i+1: чётные слева, нечётные справа

function make(x,z,rot,HW,HD,top,roof,flats){const[a,co,si]=ROT[rot];
 const t={x,z,rot:a,co,si,HW,HD,SW:roof&&HW>=6?2.3:1.85,top,roof,ZS:HD-1.6,hy:0,lvl:0,inside:false,built:false,cols:[],caps:[],door:[],floors:[],woke:{},looted:false,residents:[],col:(r()*4)|0,flats};
 // стены общие для всех этажей
 for(const s of[-1,1]){sol(t,s*(HW-T/2),0,T/2,HD);sol(t,s*(DOOR/2+(HW-DOOR/2)/2),HD-T/2,(HW-DOOR/2)/2,T/2)}
 sol(t,0,-(HD-T/2),HW,T/2);sol(t,0,HD-T/2,DOOR/2,T/2,t.door).on=false; // пока снаружи, проём открыт
 if(top>0)for(const s of[-1,1]){sol(t,s*(HW-t.SW),0,.08,t.ZS+.25);for(const e of[-1,1]){const c=sol(t,s*(HW-(t.SW+.2)/2),e*(t.ZS+.25),(t.SW-.13)/2,.08);c.on=e<0;t.caps.push({c,e})}}
 rooms.push(t);return t}

// ---------- обычные дома города (их рисует CITY) ----------
let blocks=[];
function take(x,z,w,d,h){if(Math.abs(x)+w/2>L.x-.5||z-d/2<L.z0+.5||z+d/2>L.z1-.5||w<5||d<5)return false;
 const ph={x,z,hx:w/2,hz:d/2,top:40};SOL.push(ph);blocks.push({x,z,w,d,h,ph});return true}
// дверь — со стороны, где свободнее всего
function finish(){seed=501;
 for(const b of blocks){SOL.splice(SOL.indexOf(b.ph),1)}
 for(const b of blocks){const half=[[b.w/2,b.d/2],[b.d/2,b.w/2]];let best=-1,rot=0;
  for(let i=0;i<4;i++){const[,co,si]=ROT[i],[hu,hv]=half[i%2];let n=0;for(const k of[.8,1.6,2.6,3.6])for(const u of[-.7,0,.7]){const v=hv+k,x=b.x+u*co+v*si,z=b.z-u*si+v*co;if(Math.abs(x)<L.x-.5&&z>L.z0+.5&&z<L.z1-.5&&free(x,z,.4))n++}
   const toRoad=-(Math.abs(b.x+si*hv)+Math.abs(b.z+co*hv))*.001;if(n+toRoad>best){best=n+toRoad;rot=i}}
  const[hu,hv]=half[rot%2],HW=hu-.25,HD=hv-.25;
  let n=clamp(Math.floor((b.h+.6)/FH),1,5);if(HW<3.1||HD<3.2)n=1;
  const t=make(b.x,b.z,rot,HW,HD,n-1,false,true);
  // дверь поверх стены снаружи
  const g=local(t);box(g,M.dark,0,1.2,HD+.03,DOOR,2.4,.04);for(const s of[-1,1])box(g,M.door,s*(DOOR/2+.08),1.25,HD+.08,.16,2.5,.1);box(g,M.door,0,2.5,HD+.08,DOOR+.36,.16,.1);box(g,M.lit,0,2.72,HD+.14,.5,.14,.08);K.pack(g);t.outDoor=g;
  const leaf=local(t);box(leaf,M.door,0,1.18,HD+.09,DOOR-.2,2.32,.05);box(leaf,M.gold,DOOR/2-.4,1.1,HD+.13,.09,.09,.05);K.pack(leaf);t.leaf=leaf}
 residents();blocks=[]}

// ---------- высотки ----------
function tower(cx,cz,f,TW,TD){const t=make(cx,cz,f>0?0:2,TW,TD,5,true,false),{HW,HD}=t,N=5,H=N*FH,wm=M.wall[(r()*3)|0];
 const out=local(t);for(const s of[-1,1])box(out,wm,s*(HW-.12),H/2,0,.24,H,HD*2);box(out,wm,0,H/2,-(HD-.12),HW*2,H,.24);
 {const w=HW-DOOR/2;for(const s of[-1,1])box(out,wm,s*(DOOR/2+w/2),FH/2,HD-.12,w,FH,.24);box(out,wm,0,(FH+2.4+H-FH)/2,HD-.12,DOOR,H-2.4,.24)}
 for(let i=0;i<N;i++){box(out,M.dark,0,i*FH+.05,0,HW*2+.16,.16,HD*2+.16);
  for(const u of[-5.6,-3.9,-2.2,2.2,3.9,5.6].filter(u=>Math.abs(u)<HW-.6))for(const s of[-1,1]){if(!i&&s>0&&Math.abs(u)<2)continue;box(out,r()<.16?M.lit:M.glass,u,i*FH+1.65,s*(HD+.01),1,1.25,.05);box(out,M.dark,u,i*FH+.98,s*(HD+.07),1.2,.1,.14)}
  if(i)box(out,M.glass,0,i*FH+1.65,HD+.01,1,1.25,.05);
  for(const v of[-4,-2,0,2,4].filter(v=>Math.abs(v)<HD-.6))for(const s of[-1,1])box(out,r()<.12?M.lit:M.glass,s*(HW+.01),i*FH+1.65,v,.05,1.25,1)}
 box(out,M.dark,0,2.6,HD+.5,DOOR+1,.14,1);box(out,M.lit,0,2.47,HD+.3,.5,.08,.2);if(window.MAPS){out.clear();MAPS.towerOut(out,t,FH,DOOR)}else K.pack(out);t.out=out;return t}

function place(D,avoid,kit){K=kit;seed=77;
 const room=(x,z,TW,TD)=>{for(let a=-TW-.8;a<=TW+.8;a+=1.1)for(let b=-TD-.8;b<=TD+.8;b+=1.13)if(!free(x+a,z+b,.6))return false;return true};
 const lots=D.filter(d=>d.id!=='hub'&&!/forest|park|rangers|graves|private|stadium|dump/.test(d.id)),done=new Set;
 for(const[TW,TD]of SIZES)for(const d of lots){if(done.has(d))continue;seed=911+Math.round((d.x0+200)*13+(d.z0+200)*7+TW*31);
  for(let i=0;i<1500;i++){const x=rr(d.x0+TW+.5,d.x1-TW-.5),z=rr(d.z0+TD+.5,d.z1-TD-.5),way=f=>[.8,1.5,2.3,3].every(b=>free(x,z+f*(TD+b),.7));
   if(Math.abs(Math.abs(x)-24)<TW+3.4||Math.abs(Math.abs(z)-27)<TD+3.4||rooms.some(t=>t.roof&&Math.hypot(t.x-x,t.z-z)<28)||avoid.some(([a,b,q])=>Math.abs(x-a)<TW+q*.8&&Math.abs(z-b)<TD+q*.8))continue;
   const f=way(1)?1:way(-1)?-1:0;if(!f||!room(x,z,TW,TD))continue; // дешёвые отказы — раньше проверки free()
   tower(x,z,f,TW,TD);done.add(d);break}}
 for(const t of rooms)if(t.roof)avoid.push([t.x,t.z,t.HW+2],[...W(t,0,t.HD+2.5),2.5])}

// ---------- внутренности: строятся, когда подходишь ----------
function interior(t){t.built=true;const{HW,HD,ZS,top,SW}=t,wm=M.inner[t.col],keep=seed;seed=1000+Math.round((t.x+200)*7+(t.z+200)*13);
 const winRow=(g,along,fix,len)=>{const n=Math.max(1,Math.floor(len/3.2)),step=len/n,P=(a,y,w,h,m=wm,dd=T)=>along?box(g,m,a,y,fix,w,h,dd):box(g,m,fix,y,a,dd,h,w);
  P(0,.5,len,1);P(0,2.65,len,.7);for(let i=0;i<n;i++){const c=-len/2+step*(i+.5),half=(step-1.3)/2;for(const s of[-1,1])P(c+s*(.65+half/2),1.65,half,1.3);
   const out=fix+Math.sign(fix)*.03;along?box(g,M.night,c,1.65,out,1.3,1.3,.02):box(g,M.night,out,1.65,c,.02,1.3,1.3);
   const inn=fix-Math.sign(fix)*.02;P(c,1.65,.07,1.3,M.door,T+.02);P(c,1.02,1.45,.08,M.door,T+.12);P(c,2.3,1.45,.07,M.door,T+.06)}};
 for(let i=0;i<=top;i++){const g=local(t),roof=t.roof&&i===top,F={g,items:[]};g.position.y=i*FH+(i?0:.08);t.floors.push(F); // первый пол чуть выше уличного мусора
  const base=sub(g),hole=i?side(i-1):0;F.base=base;
  if(top){for(const s of[-1,1]){if(s===hole){for(const e of[-1,1])box(base,M.slab,s*(HW-SW/2),-.08,e*(ZS+HD)/2,SW,.16,HD-ZS)}else box(base,M.slab,s*(HW-SW/2),-.08,0,SW,.16,HD*2)}
   box(base,roof?M.dark:M.slab,0,-.08,0,(HW-SW)*2,.16,HD*2)}else box(base,M.slab,0,-.08,0,HW*2,.16,HD*2);
  for(let u=-HW+1;u<HW-1;u+=1.25)if(!hole||Math.abs(u)<HW-SW-.05)box(base,M.dark,u,.012,0,.03,.01,HD*2);
  if(i<top){const s=side(i),n=10;for(let k=0;k<n;k++){const v=(i%2?-1:1)*(ZS-(k+.5)*2*ZS/n);box(base,M.stair,s*(HW-(SW+.25)/2),(k+1)*FH/n/2,v,SW-.3,(k+1)*FH/n,2*ZS/n)}}
  if(top)for(const s of[-1,1]){box(base,M.rail,s*(HW-SW),1,0,.07,.07,ZS*2+.5);for(let v=-ZS;v<=ZS+.01;v+=ZS/3)box(base,M.rail,s*(HW-SW),.5,v,.05,1,.05)}
  K.pack(base);
  const walls=sub(g);F.walls=walls;
  if(roof){for(const s of[-1,1]){box(walls,M.wall[1],s*(HW-.12),.55,0,.24,1.1,HD*2);box(walls,M.wall[1],0,.55,s*(HD-.12),HW*2,1.1,.24)}
   const au=-HW*.45,av=-HD*.72;box(walls,M.rail,au,2.2,av,.09,4.4,.09);box(walls,M.rail,au,3.6,av,1.4,.05,.05);box(walls,M.red,au,4.45,av,.16,.16,.16);box(walls,M.wall[0],HW*.4,.7,av,1.8,1.4,1.4)}
  else{for(const s of[-1,1])winRow(walls,false,s*(HW-T/2),HD*2);winRow(walls,true,-(HD-T/2),HW*2);
   if(i)winRow(walls,true,HD-T/2,HW*2);else{const w=HW-DOOR/2,z=HD-T/2;for(const s of[-1,1]){box(walls,wm,s*(DOOR/2+w/2),1.5,z,w,3,T);box(walls,M.door,s*(DOOR/2+.06),1.2,z,.14,2.4,T+.08)}box(walls,wm,0,2.7,z,DOOR,.6,T)}
   // плинтус, ковёр, лампа под потолком
   for(const s of[-1,1]){box(walls,M.door,s*(HW-T-.02),.08,0,.04,.16,HD*2);box(walls,M.door,0,.08,s*(HD-T-.02),HW*2,.16,.04)}
   box(walls,i%2?M.wall[1]:M.wall[2],0,.02,0,Math.min(3,HW),.012,2.2);box(walls,M.lit,0,2.93,0,.55,.08,.55)}
  K.pack(walls);window.MAPS?.towerFloor(t,i,walls,base,roof);
  // мебель посередине и у задней стены, площадки у лестниц свободны
  const mid=top?HW-SW-.35:HW-.8,deep=top?Math.min(ZS-.5,HD-2.4):HD-1.3;
  const furn=(u,v,hu,hv,h,hp,build,ch=.35)=>{const q=sub(g),[x,z]=W(t,u,v);build(q,u,v);K.pack(q);const o=K.breakable({x,z,y:i*FH,h,hp,chip:0x8a5a30,g:q,col:{x,z,hx:t.si?hv:hu,hz:t.si?hu:hv,top:i*FH+h},break(o){o.g.visible=false;o.col.on=false;K.debris(o.x,o.y+h*.7,o.z,K.C.wood,10,.4);SFX.crack?.();K.loot(o.x,o.z,ch)}});F.items.push(o)};
  const P=(q,m,x,y,z,w,h,d)=>K.box_(q,m,x,y,z,w,h,d),C=K.C;
  const table=(u,v)=>furn(u,v,.6,.4,.82,50,(q,a,b)=>{if(window.MAPS)return MAPS.brk.furn(q,'table',a,b);P(q,C.wood,a,.78,b,1.2,.09,.8);for(const s of[-.5,.5])for(const e of[-.3,.3])P(q,C.wood2,a+s,.37,b+e,.09,.74,.09);P(q,M.lit,a+.3,.95,b,.14,.24,.14);P(q,C.metal,a-.25,.93,b,.4,.24,.05)});
  const shelf=(u,v)=>furn(u,v,.7,.28,2,80,(q,a,b)=>{if(window.MAPS)return MAPS.brk.furn(q,'shelf',a,b);for(const y of[.1,.7,1.3,1.95])P(q,C.wood,a,y,b,1.4,.08,.5);for(const s of[-.7,.7])P(q,C.wood2,a+s,1,b,.08,2,.52);for(let k=0;k<6;k++)P(q,[C.red,C.white,C.metal][k%3],a-.5+k*.19,[.28,.88,1.48][k%3],b,.1,.28,.3)},.6);
  const bed=(u,v)=>furn(u,v,.6,.85,.65,70,(q,a,b)=>{if(window.MAPS)return MAPS.brk.furn(q,'bed',a,b);P(q,C.wood2,a,.28,b,1.2,.28,1.7);P(q,C.cloth,a,.5,b+.12,1.14,.18,1.35);P(q,C.white,a,.52,b-.62,.85,.18,.38);P(q,C.wood2,a,.66,b-.85,1.24,.75,.09)});
  const sofa=(u,v)=>furn(u,v,.95,.45,.8,70,(q,a,b)=>{if(window.MAPS)return MAPS.brk.furn(q,'sofa',a,b);P(q,C.cloth,a,.28,b,1.9,.4,.9);P(q,C.cloth,a,.65,b-.35,1.9,.55,.22);for(const s of[-.9,.9])P(q,C.wood2,a+s,.45,b,.18,.5,.9)});
  const fridge=(u,v)=>furn(u,v,.4,.38,1.7,90,(q,a,b)=>{if(window.MAPS)return MAPS.brk.furn(q,'fridge',a,b);P(q,C.white,a,.85,b,.8,1.7,.75);P(q,C.chrome,a+.28,1.1,b+.39,.06,.5,.04);P(q,C.tyre,a,1.15,b+.385,.76,.03,.02)},.7);
  if(!roof&&mid>.55){const back=-(t.HD-T-.45),lr=mid>1.5?mid*.55:0;
   const set=[[shelf,table],[bed,fridge],[fridge,shelf],[table,bed],[shelf,bed]][(i+t.col)%5];
   if(!top){set[0](-lr,back+(set[0]===bed?.5:0));if(lr>1)set[1](lr,back+(set[1]===bed?.5:0))}
   else{set[0](-lr,Math.max(-deep,back+.6));if(lr>.8&&!t.residents.some(p=>p.f===i))set[1](lr,Math.min(deep,.9))}
   if(top&&mid>2.8){const far=Math.min(deep,HD-2.4),other=[[bed,sofa],[fridge,table],[sofa,shelf],[shelf,bed],[table,fridge]][(i+t.col)%5];other[0](-lr,far);if(!t.residents.some(p=>p.f===i))other[1](lr,-far);table(-lr,0);if(lr>2.6)shelf(lr,0)}}
  if(roof){const chest=sub(g);P(chest,C.wood2,1,.3,1,1.1,.6,.7);P(chest,C.gold,1,.62,1,1.14,.06,.74);P(chest,M.lit,1,.4,1.37,.2,.2,.02);K.pack(chest);t.chestG=chest}}
 if(!t.roof){const lid=local(t);lid.position.y=(top+1)*FH;box(lid,M.ceil,0,.06,0,HW*2,.12,HD*2);K.pack(lid);t.lid=lid}
 seed=keep}

// ---------- жильцы и их места ----------
const mine=()=>Object.entries(OPENW.NPC).filter(([,n])=>n.room);
const near=(p,minTop,used)=>{let best=null,bd=1e9;for(const t of rooms){if(t.top<minTop||used?.has(t))continue;const d=Math.hypot(t.x-p[0],t.z-p[1]);if(d<bd){bd=d;best=t}}return best};
const steps=()=>{const a=[];for(const q of Object.values(OPENW.Q))for(const s of q.st)if(s.t==='floor'||s.t==='sweep')a.push([q,s]);return a};
function residents(){const used=new Set();
 for(const[id,n]of mine()){const t=near(n.room.near,n.room.f,used)||near(n.room.near,n.room.f);if(!t)continue;used.add(t);const p={id,t,f:n.room.f,u:0,v:.3};t.residents.push(p);n.at0=n.at0||n.at;n.at=[t.x,t.z];n.home=p}
 for(const[q,s]of steps()){const same=q.st.find(v=>v!==s&&v.room&&v.near+''===s.near+''),t=same?.room||near(s.near,s.f,used)||near(s.near,s.f)||near(s.near,0);if(!t)continue;used.add(t);s.room=t;s.lvl=Math.min(s.f,t.top);s.p=[t.x,t.z]}}

// ---------- задания на этажах ----------
let item=null,foesOf=null;
const itemG=new THREE.Group();{const b=new THREE.Mesh(cube,M.gold);b.scale.set(.4,.3,.3);const beam=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,2.4,8,1,true),new THREE.MeshBasicMaterial({color:0xffd040,transparent:true,opacity:.25,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));beam.position.y=1;b.userData.noflash=beam.userData.noflash=true;itemG.add(b,beam)}
function quests(dt,t){const od=OPENW.data();itemG.visible=false;
 for(const[q,s]of steps()){const p=od.q[q.id];if(!p||p.done||q.st[p.st]!==s||!s.room)continue;const T_=s.room;
  if(s.t==='floor'){if(t!==T_||t.lvl!==s.lvl)continue;const[x,z]=W(T_,0,-.4);if(!itemG.parent||itemG.parent!==scene)scene.add(itemG);itemG.position.set(x,s.lvl*FH+.6,z);itemG.rotation.y+=dt*2;itemG.visible=true;
   if(Math.hypot(pos.x-x,pos.z-z)<1.3&&Math.abs(pos.y-s.lvl*FH)<.8){SFX.pick();burst(new V3(x,s.lvl*FH+1,z),20,0xffd040,4,.08);itemG.visible=false;say(s.got||'Нашлось. Вернитесь к жильцу',2400);OPENW.advance(q)}}
  else{if(t!==T_||t.lvl!==s.lvl||Math.abs(t.hy-s.lvl*FH)>.1){if(foesOf?.q===q.id&&t!==T_){for(const e of foesOf.list)if(foes.includes(e)){foes.splice(foes.indexOf(e),1);scene.remove(e.m.g)}foesOf=null}continue}
   if(foesOf?.q!==q.id){foesOf={q:q.id,list:[]};for(let i=0;i<s.n;i++){const[x,z]=W(T_,(i-(s.n-1)/2)*.9,-1.2);const e=spawn(i===2?'runner':'zombie',[x,z]);e.cd=1.2;e.bite=1.1+i*.3;foesOf.list.push(e)}SFX.growl();say(`Этаж занят: ${s.n} заражённых`,1800)}
   else if(foesOf.list.every(e=>!foes.includes(e)&&!window.HELD?.has(e))){foesOf=null;say(s.got||'Этаж чист',2000);OPENW.advance(q)}}}}

// ---------- ход ----------
const inT=(t,p,m=0)=>{const[u,v]=Lc(t,p);return Math.abs(u)<t.HW-m&&Math.abs(v)<t.HD-m};
function heroFloor(t){const[u,v]=Lc(t,pos),{HW,ZS,top}=t,s=!top?0:u<-(HW-t.SW)?-1:u>HW-t.SW?1:0;
 if(s){const k=clamp((ZS-v)/(ZS*2),0,1);for(let i=0;i<top;i++){if(side(i)!==s||t.hy<i*FH-.1||t.hy>(i+1)*FH+.1)continue;const y=(i+(i%2?1-k:k))*FH;if(Math.abs(y-t.hy)<.9)t.hy=y}}
 else t.hy=Math.round(t.hy/FH)*FH;
 return t.hy}
let lock=null;const arenaOn=()=>{const a=window.RITUAL?.arena;return a&&!a.open?a:null};
const colPrev=collide;collide=function(p,rad,step){const res=colPrev(p,rad,step);if(!S.open)return res;
 if(lock&&arenaOn()){res.floor=Math.max(res.floor,lock);return res}
 for(const t of rooms)if(Math.abs(p.x-t.x)<16&&Math.abs(p.z-t.z)<16&&inT(t,p)){res.floor=Math.max(res.floor,p===pos?heroFloor(t):t.hy);break}return res};

function tick(dt){const cx=camera.position.x,cz=camera.position.z;let now=null;
 for(const t of rooms){const dist=Math.hypot(t.x-pos.x,t.z-pos.z),reach=Math.max(t.HW,t.HD);
  const inside=dist<reach+2&&inT(t,pos,.05),shown=Math.abs(t.x-cx)<60&&Math.abs(t.z-cz)<60;
  if(!inside&&t.hy)t.hy=0;const lvl=inside?clamp(Math.floor(t.hy/FH+.45),0,t.top):0;t.lvl=lvl;
  if(t.outDoor){t.outDoor.visible=shown&&!inside;const[dx,dz]=W(t,0,t.HD);t.leaf.visible=shown&&!inside&&Math.hypot(pos.x-dx,pos.z-dz)>2.4}
  if(t.out)t.out.visible=shown&&!inside;
  if(inside&&S.ride){S.ride=false;const[x,z]=W(t,DOOR,t.HD+1.2);moto.position.set(x,0,z);say('Мотоцикл остался у входа',1400)}
  if(!inside&&!t.inside)continue;
  if(!t.built)interior(t);
  for(const c of t.cols)c.noCam=inside;for(const c of t.door)c.on=inside&&lvl>0;
  for(const q of t.caps)q.c.on=inside?(lvl%2?q.e>0:q.e<0):q.e<0;
  const flatFloor=Math.abs(t.hy-lvl*FH)<.2;
  t.floors.forEach((F,i)=>{const here=inside&&i===lvl,below=inside&&i===lvl-1,above=inside&&i===lvl+1;
   F.g.visible=here||below||above;F.base.visible=here||below||above&&flatFloor;F.walls.visible=here||below&&!flatFloor||above&&!flatFloor;
   for(const o of F.items){o.col.on=!o.dead&&here;o.g.visible=!o.dead&&(here||below)}});
  if(t.lid)t.lid.visible=inside&&lvl===t.top;
  if(inside){now=t;
   if(lvl>0&&S.ow)S.ow.spawnT=Math.max(S.ow.spawnT,2); // наверх с улицы никто не лезет
   if(t.roof&&(lvl===2||lvl===4)&&!t.residents.some(p=>p.f===lvl)&&!t.woke[lvl]&&Math.abs(t.hy-lvl*FH)<.1){t.woke[lvl]=1;const[x,z]=W(t,0,-1.6),e=spawn(lvl===4?'runner':'zombie',[x,z]);e.cd=1.5;e.bite=1.2;SFX.growl()}
   if(lvl===t.top&&!t.looted&&(t.roof||t.top>1)){const[x,z]=t.roof?W(t,1,1):W(t,0,-.8);if(Math.hypot(pos.x-x,pos.z-z)<1.5){t.looted=true;if(t.chestG)t.chestG.visible=false;const c=Math.round(t.roof?rnd(320,200):rnd(90,50));meta.coins+=c;meta.res.pistol=(meta.res.pistol||0)+(t.roof?24:8);if(t.roof)S.hp=st.max;window.CRAFT?.find(t.roof?8:4);say(t.roof?`Крыша! Тайник: ${c} монет, патроны, здоровье полное`:`Нашлась заначка: ${c} монет и патроны`,2600);SFX.coin();burst(new V3(x,t.hy+.9,z),30,0xffd040,5,.1);save()}}
   if(!t.inside&&t.top)say(t.roof?'Высотка: лестницы у боковых стен, на крыше тайник':'Подъезд: лестницы у боковых стен',2200)}
  t.inside=inside}
 S.by=now?now.hy:0;S.room=now?roomBox(now):null;
 // жильцы стоят на своих этажах
 for(const[id,n]of mine()){const a=OPENW.actors[id],p=n.home;if(!a||!p)continue;const[x,z]=W(p.t,p.u,p.v),on=now===p.t&&p.t.lvl===p.f;
  a.g.position.set(x,p.f*FH,z);a.g.visible=on&&!a.gone;if(on)a.g.rotation.y=Math.atan2(pos.x-x,pos.z-z)}
 quests(dt,now)}
const roomBox=t=>{const hx=(t.si?t.HD:t.HW)-.42,hz=(t.si?t.HW:t.HD)-.42,flatFloor=Math.abs(t.hy-t.lvl*FH)<.2,open=t.roof&&t.lvl===t.top;
 return{x:t.x,z:t.z,hx,hz,y0:t.hy,y1:open?t.hy+6:t.hy+(flatFloor?2.82:2.5)}};
const updPrev=update;update=function(dt){updPrev(dt);const A=S.open&&arenaOn();if(A){if(lock===null){lock=S.by||0;A.g.position.y=lock;if(window.DOMAIN?.root)DOMAIN.root.position.y=lock}S.room=S.houseRoom=null;return}lock=null;if(S.open&&S.mode==='play')tick(dt);else if(!S.open){S.by=0;S.room=S.houseRoom=null;itemG.visible=false}};

// ---------- камера в комнате: всегда внутри стен и под потолком ----------
let fov0=0;const back=new V3,look=new V3;
const camPrev=cam;cam=function(dt){camPrev(dt);const q=S.open&&(S.room||S.houseRoom);
 if(!q||!['play','pause','count'].includes(S.mode)){if(fov0){camera.fov=fov0;camera.updateProjectionMatrix();fov0=0;hero.g.visible=true}return}
 const fx=Math.sin(S.yaw),fz=Math.cos(S.yaw),cx=v=>clamp(v,q.x-q.hx,q.x+q.hx),cz=v=>clamp(v,q.z-q.hz,q.z+q.hz);
 const px=cx(pos.x-fz*.42),pz=cz(pos.z+fx*.42),py=Math.min(q.y1-.1,pos.y+1.85);back.copy(dir).negate();
 let far=q.hx>6?3.8:3.1;for(const[p,v,lo,hi]of[[px,back.x,q.x-q.hx,q.x+q.hx],[pz,back.z,q.z-q.hz,q.z+q.hz]])if(Math.abs(v)>1e-4)far=Math.min(far,((v>0?hi:lo)-p)/v);
 far=Math.max(0,far);const lift=Math.max(0,1.7-far)*.55;
 camera.position.set(px+back.x*far,clamp(py+back.y*far+lift,q.y0+.5,q.y1),pz+back.z*far);
 look.copy(camera.position).add(dir);camera.lookAt(look);
 if(!fov0)fov0=camera.fov;if(camera.fov!==74){camera.fov=74;camera.updateProjectionMatrix()}
 hero.g.visible=far>.5||lift>.6;
 dome.position.copy(camera.position);skyG.position.set(camera.position.x,0,camera.position.z)};

const insideAny=(x,z)=>rooms.some(t=>Math.abs(x-t.x)<16&&Math.abs(z-t.z)<16&&inT(t,{x,z},-.4));
window.OWTOWER={place,get list(){return rooms.filter(t=>t.roof)},FH,N:5};
window.OWROOMS={take,finish,inside:insideAny,reset(){rooms=[];blocks=[];foesOf=null;
  // прошлая постройка не должна влиять на новую
  if(OPENW.Q){for(const[,s]of steps()){delete s.room;delete s.lvl;delete s.p}for(const[,n]of mine()){if(n.at0)n.at=n.at0;delete n.home}}},get list(){return rooms},W,kit:k=>K=k};
})();
