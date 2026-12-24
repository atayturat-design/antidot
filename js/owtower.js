// Открытый мир: высотки, по которым можно подниматься. Пять этажей и крыша, лестницы у боковых стен.
// Мир плоский, поэтому этаж — это высота пола под героем, а вещи и двери включаются по этажам.
(()=>{
const HW=5,HD=4,FH=3,N=5,T=.26,DOOR=2.4,ZS=2.2,TOP=40; // N этажей + крыша
let towers=[],seed=77;const r=()=>(seed=seed*16807%2147483647)/2147483647,rr=(a,b)=>a+r()*(b-a);
const flat=c=>new THREE.MeshToonMaterial({color:c,emissive:c,emissiveIntensity:.05});
const M={wall:[0x6a7480,0x86705e,0x70806a].map(flat),inner:flat(0x8a8274),slab:flat(0x4a423a),stair:flat(0x6a5a48),rail:flat(0x252b33),dark:flat(0x1a2028),glass:new THREE.MeshBasicMaterial({color:0x26445a}),lit:new THREE.MeshBasicMaterial({color:0xffd890,fog:false}),red:new THREE.MeshBasicMaterial({color:0xff4030,fog:false})};
const side=i=>i%2?1:-1; // пролёт с этажа i на i+1: чётные слева, нечётные справа

function tower(K,cx,cz,f){const {C,box_,group,pack,breakable,loot}=K,wm=M.wall[(r()*3)|0];
 const X=x=>cx+x,Z=z=>cz+z*f; // z>0 — сторона двери
 const t={x:cx,z:cz,f,hy:0,lvl:0,inside:false,cols:[],caps:[],door:[],floors:[],items:[],looted:false,woke:{}};
 const sol=(x,z,hx,hz,list,top=TOP)=>{const c={x:X(x),z:Z(z),hx,hz,top};SOL.push(c);t.cols.push(c);list?.push(c);return c};
 // стены, общие для всех этажей
 for(const s of[-1,1]){sol(s*(HW-T/2),0,T/2,HD);sol(s*(DOOR/2+(HW-DOOR/2)/2),HD-T/2,(HW-DOOR/2)/2,T/2)}
 sol(0,-(HD-T/2),HW,T/2);
 sol(0,HD-T/2,DOOR/2,T/2,t.door); // проём: снаружи вход, выше первого этажа закрыт
 for(const s of[-1,1]){sol(s*(HW-1.85),0,.08,ZS+.25); // перила
  for(const e of[-1,1])t.caps.push({c:sol(s*(HW-1.02),e*(ZS+.25),.86,.08),e});} // закрытый конец лестницы: чётные этажи — сзади, нечётные — спереди

 const box=(g,m,x,y,z,w,h,d,rx=0,rz=0)=>box_(g,m,X(x),y,Z(z),w,h,d,0,rx*f,rz);
 // ---- снаружи ----
 const out=group(0,0);const H=N*FH;
 for(const s of[-1,1])box(out,wm,s*(HW-T/2),H/2,0,T,H,HD*2);box(out,wm,0,H/2,-(HD-T/2),HW*2,H,T);
 {const w=HW-DOOR/2;for(const s of[-1,1])box(out,wm,s*(DOOR/2+w/2),FH/2,HD-T/2,w,FH,T);box(out,wm,0,(FH+2.4+H-FH)/2,HD-T/2,DOOR,H-2.4,T)}
 for(let i=0;i<N;i++){box(out,M.dark,0,i*FH+.05,0,HW*2+.16,.16,HD*2+.16);
  for(const x of[-3.4,-1.7,1.7,3.4])for(const s of[-1,1]){if(!i&&s>0&&Math.abs(x)<2)continue;box(out,r()<.16?M.lit:M.glass,x,i*FH+1.65,s*(HD+.01),1,1.25,.05);box(out,M.dark,x,i*FH+.98,s*(HD+.07),1.2,.1,.14)}
  if(i)box(out,M.glass,0,i*FH+1.65,HD+.01,1,1.25,.05);
  for(const z of[-2,0,2])for(const s of[-1,1])box(out,r()<.12?M.lit:M.glass,s*(HW+.01),i*FH+1.65,z,.05,1.25,1)}
 box(out,M.dark,0,2.6,HD+.5,DOOR+1,.14,1);box(out,M.lit,0,2.47,HD+.3,.5,.08,.2);
 pack(out);t.out=out;
 // ---- этажи ----
 const winWall=(g,s)=>{const x=s*(HW-T/2);box(g,M.inner,x,.5,0,T,1,HD*2);box(g,M.inner,x,2.65,0,T,.7,HD*2);for(const z of[-3.4,-1,1.4,3.6])box(g,M.inner,x,1.65,z,T,1.3,z<0?1.2:.8)};
 const endWall=(g,s,door)=>{const z=s*(HD-T/2);for(const x of[-3.6,3.6])box(g,M.inner,x,1.5,z,2.8,3,T);if(door){box(g,M.inner,0,2.7,z,DOOR+2,.6,T);for(const x of[-1.7,1.7])box(g,M.inner,x,1.2,z,1,2.4,T)}else{box(g,M.inner,0,.5,z,4.4,1,T);box(g,M.inner,0,2.65,z,4.4,.7,T);box(g,M.inner,0,1.65,z,.5,1.3,T)}};
 for(let i=0;i<=N;i++){const g=group(0,0);g.position.y=i*FH;const roof=i===N,walls=[],F={g,walls,items:[]};t.floors.push(F);
  // пол с проёмом над лестницей снизу
  const base=group(0,0,0,g),hole=i?side(i-1):0;
  for(const s of[-1,1]){if(s===hole){for(const e of[-1,1])box(base,M.slab,s*(HW-.92),-.08,e*(ZS+HD)/2,1.85,.16,HD-ZS)}else box(base,M.slab,s*(HW-.92),-.08,0,1.85,.16,HD*2)}
  box(base,roof?M.dark:M.slab,0,-.08,0,(HW-1.85)*2,.16,HD*2);for(let x=-2.5;x<3;x+=1.25)box(base,M.dark,x,.01,0,.03,.01,HD*2);
  if(!roof){const s=side(i);for(let k=0;k<10;k++){const z=(i%2?-1:1)*(ZS-(k+.5)*ZS/5);box(base,M.stair,s*(HW-1.05),(k+1)*FH/20,z,1.55,(k+1)*FH/10,ZS/5)}}
  for(const s of[-1,1]){box(base,M.rail,s*(HW-1.85),1,0,.07,.07,ZS*2+.5);for(let z=-ZS;z<=ZS;z+=.73)box(base,M.rail,s*(HW-1.85),.5,z,.05,1,.05)}
  pack(base);
  if(roof){for(const[nx,nz]of[[1,0],[-1,0],[0,1],[0,-1]]){const q=group(0,0,0,g);box(q,wm,nx*(HW-.13),.55,nz*(HD-.13),nx?T:HW*2,1.1,nz?T:HD*2);pack(q)}
   const a=group(0,0,0,g);box(a,M.rail,-2,2.2,-3,.09,4.4,.09);box(a,M.rail,-2,3.6,-3,1.4,.05,.05);box(a,M.red,-2,4.45,-3,.16,.16,.16);box(a,wm,1.8,.7,-2.8,1.4,1.4,1.2);pack(a)}
  else for(const[nx,nz]of[[1,0],[-1,0],[0,-1],[0,1]]){const q=group(0,0,0,g);nx?winWall(q,nx):endWall(q,nz,nz>0&&!i);pack(q);walls.push({q,nx,nz:nz*f})}
  // мебель по этажам, вся ломается
  const furn=(x,z,hx,hz,h,hp,build,ch=.35)=>{const q=group(0,0,0,g);build(q,X(x),Z(z));pack(q);const o=breakable({x:X(x),z:Z(z),y:i*FH,h,hp,chip:0x8a5a30,g:q,col:{x:X(x),z:Z(z),hx,hz,top:i*FH+h},break(o){o.g.visible=false;o.col.on=false;K.debris(o.x,o.y+h*.7,o.z,C.wood,10,.4);SFX.crack?.();loot(o.x,o.z,ch)}});F.items.push(o)};
  const P=(q,m,x,y,z,w,h,d)=>box_(q,m,x,y,z,w,h,d);
  const table=(x,z)=>furn(x,z,.7,.45,.82,50,(q,a,b)=>{P(q,C.wood,a,.78,b,1.4,.09,.9);for(const s of[-.6,.6])for(const u of[-.35,.35])P(q,C.wood2,a+s,.37,b+u,.09,.74,.09);P(q,M.lit,a+.4,.95,b,.14,.24,.14);P(q,C.metal,a-.3,.95,b,.5,.34,.05)});
  const shelf=(x,z)=>furn(x,z,.85,.3,2,80,(q,a,b)=>{for(const y of[.1,.7,1.3,1.95])P(q,C.wood,a,y,b,1.7,.08,.55);for(const s of[-.85,.85])P(q,C.wood2,a+s,1,b,.08,2,.57);for(let k=0;k<8;k++)P(q,[C.red,C.white,C.metal][k%3],a-.65+k*.18,[.28,.88,1.48][k%3],b,.1,.28,.3)},.6);
  const sofa=(x,z)=>furn(x,z,.95,.45,.8,70,(q,a,b)=>{P(q,C.cloth,a,.28,b,1.9,.4,.9);P(q,C.cloth,a,.65,b-.35*f,1.9,.55,.22);for(const s of[-.9,.9])P(q,C.wood2,a+s,.45,b,.18,.5,.9)});
  // мебель только посередине: площадки у лестниц свободны
  if(!roof){const set=[[[-.9,-1.3,shelf],[.9,.3,table]],[[.9,-1.2,sofa],[-.9,.6,table]],[[-.9,-1.2,sofa],[.9,.9,shelf]],[[0,-.2,table],[0,-1.6,shelf]],[[-.6,-1.5,shelf],[.6,1,sofa]]][i];for(const[x,z,fn]of set)fn(x,z)}
  else{const chest=group(0,0,0,g);P(chest,C.wood2,X(1),.3,Z(1),1.1,.6,.7);P(chest,C.gold,X(1),.62,Z(1),1.14,.06,.74);P(chest,M.lit,X(1),.4,Z(1)+.37*f,.2,.2,.02);pack(chest);t.chest={x:X(1),z:Z(1),g:chest}}}
 towers.push(t);return t}

function place(D,avoid,K){towers=[];seed=77;
 const room=(x,z)=>{for(let a=-6;a<=6;a+=1.2)for(let b=-5;b<=5;b+=1.25)if(!free(x+a,z+b,.6))return false;return true};
 for(const d of D){if(d.id==='hub'||/forest|park|rangers|graves|private|stadium|dump/.test(d.id))continue;seed=911+Math.round((d.x0+200)*13+(d.z0+200)*7);
  for(let i=0;i<350;i++){const x=rr(d.x0+7,d.x1-7),z=rr(d.z0+7,d.z1-7),way=f=>[4.8,5.5,6.3,7].every(b=>free(x,z+f*b,.7)),f=way(1)?1:way(-1)?-1:0;
   if(!f||Math.abs(Math.abs(x)-24)<9.5||Math.abs(Math.abs(z)-27)<9||towers.some(t=>Math.hypot(t.x-x,t.z-z)<22)||avoid.some(([a,b,q])=>Math.hypot(x-a,z-b)<q+6.5)||!room(x,z))continue;
   tower(K,x,z,f);break}}
 for(const t of towers)avoid.push([t.x,t.z,8],[t.x,t.z+t.f*6.5,2.5])}

const inT=(t,p,m=0)=>Math.abs(p.x-t.x)<HW-m&&Math.abs(p.z-t.z)<HD-m;
// высота пола под героем: на лестнице растёт вместе с шагом
function heroFloor(t){const dx=pos.x-t.x,z=(pos.z-t.z)*t.f,s=dx<-(HW-1.85)?-1:dx>HW-1.85?1:0;
 if(s){const k=clamp((ZS-z)/(ZS*2),0,1);for(let i=0;i<N;i++){if(side(i)!==s||t.hy<i*FH-.1||t.hy>(i+1)*FH+.1)continue;const y=(i+(i%2?1-k:k))*FH;if(Math.abs(y-t.hy)<.9)t.hy=y}}
 else t.hy=Math.round(t.hy/FH)*FH;
 return t.hy}
const colPrev=collide;collide=function(p,rad,step){const res=colPrev(p,rad,step);if(!S.open)return res;
 for(const t of towers)if(inT(t,p)){res.floor=Math.max(res.floor,p===pos?heroFloor(t):t.hy);break}return res};

function tick(dt){let base=0;const cx=camera.position.x,cz=camera.position.z;
 for(const t of towers){const inside=inT(t,pos,.05),near=Math.abs(t.x-cx)<60&&Math.abs(t.z-cz)<60;
  if(!inside&&t.hy){t.hy=0}
  const lvl=inside?clamp(Math.floor(t.hy/FH+.45),0,N):0;t.lvl=lvl;
  for(const c of t.cols)c.noCam=inside;
  for(const c of t.door)c.on=inside&&lvl>0;
  for(const q of t.caps)q.c.on=inside?(lvl%2?q.e>0:q.e<0):q.e<0;
  t.floors.forEach((F,i)=>{F.g.visible=inside&&(i===lvl||i===lvl-1);for(const o of F.items){o.col.on=!o.dead&&inside&&i===lvl;o.g.visible=!o.dead}
   if(F.g.visible)for(const w of F.walls)w.q.visible=i===lvl&&!(w.nx?(cx-t.x)*w.nx>HW-.6:(cz-t.z)*w.nz>HD-.6)});
  t.out.visible=near&&!inside;
  if(inside){base=t.hy;
   if(lvl>0&&S.ow)S.ow.spawnT=Math.max(S.ow.spawnT,2); // наверх с улицы никто не лезет
   if((lvl===2||lvl===4)&&!t.woke[lvl]&&Math.abs(t.hy-lvl*FH)<.1){t.woke[lvl]=1;const e=spawn(lvl===4?'runner':'zombie',[t.x,t.z-t.f*1.8]);e.cd=1.5;e.bite=1.2;SFX.growl()}
   if(lvl===N&&!t.looted&&Math.hypot(pos.x-t.chest.x,pos.z-t.chest.z)<1.5){t.looted=true;t.chest.g.visible=false;const c=Math.round(rnd(320,200));meta.coins+=c;meta.res.pistol=(meta.res.pistol||0)+24;S.hp=st.max;say(`Крыша! Тайник: ${c} монет, патроны, здоровье полное`,2600);SFX.gong();burst(new V3(t.chest.x,t.hy+.9,t.chest.z),34,0xffd040,5,.1);save()}
   if(!t.inside)say('Высотка: лестницы у боковых стен, на крыше тайник',2600)}
  t.inside=inside}
 S.by=base}
const updPrev=update;update=function(dt){updPrev(dt);if(S.open&&S.mode==='play')tick(dt);else if(!S.open)S.by=0};
window.OWTOWER={place,get list(){return towers},FH,N};
})();
