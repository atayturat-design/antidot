// Открытый мир: мелочи во всех районах, живность света и случайный «сброс с неба». Ещё номер версии и быстрое обновление приложения.
(()=>{
const TAU=6.283,NATURE=/forest|park|rangers|graves|private|stadium|dump/;
let seed=911;const r=()=>(seed=seed*16807%2147483647)/2147483647,rr=(a,b)=>a+r()*(b-a);
let mute=false; // x_maps2 рисует вещь сам: здесь только случайные числа и коллизии
const B=(k,x,y,z,w,h,d,ry=0,rx=0,rz=0)=>{if(!mute)box(k,x,y,z,w,h,d,ry,rx,rz)};
const P=(k,g,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0)=>{if(!mute)put(k,place(g,x,y,z,rx,ry,rz,sx,sy,sz))};
// простые формы: мелочь не должна тяжелить телефон
const lump=new THREE.IcosahedronGeometry(1,0),spike=new THREE.ConeGeometry(1,1,3,1,true),stick=new THREE.CylinderGeometry(.25,1,1,3,1,true),disc=new THREE.CylinderGeometry(1,1,1,7,1),mush=new THREE.SphereGeometry(1,7,4,0,TAU,0,1.6);
// ---- отдельные вещи ----
const bush=(x,z,s)=>{for(let i=0;i<5;i++)P('leaf',lump,x+rr(-.5,.5)*s,rr(.2,.55)*s,z+rr(-.5,.5)*s,rr(.35,.6)*s,rr(.3,.5)*s,rr(.35,.6)*s,r(),r()*6);for(let i=0;i<4;i++)P('trunk',stick,x+rr(-.4,.4)*s,.4*s,z+rr(-.4,.4)*s,.03,rr(.6,1.1)*s,.03,rr(-.5,.5),0,rr(-.5,.5))};
const tuft=(x,z,k)=>{for(let i=0;i<6;i++)P(k,spike,x+rr(-.25,.25),rr(.1,.2),z+rr(-.25,.25),.025,rr(.22,.5),.025,rr(-.35,.35),0,rr(-.35,.35))};
const log=(x,z)=>{const a=r()*TAU,l=rr(2,3.6);P('trunk',disc,x,.28,z,.28,l,.28,Math.PI/2,a);for(const s of[-1,1])P('wood',disc,x+Math.sin(a)*l/2*s,.28,z+Math.cos(a)*l/2*s,.24,.03,.24,Math.PI/2,a);P('trunk',limb,x+Math.sin(a)*.4,.6,z+Math.cos(a)*.4,.07,.6,.07,.4,a);for(const s of[-.3,.3])SOL.push({x:x+Math.sin(a)*l*s,z:z+Math.cos(a)*l*s,r:.4,top:.6})};
const stump=(x,z)=>{P('trunk',cone,x,.3,z,.42,.6,.42);P('wood',disc,x,.61,z,.25,.03,.25);for(let i=0;i<4;i++)P('trunk',limb,x+Math.sin(i*1.6)*.45,.08,z+Math.cos(i*1.6)*.45,.09,.6,.09,1.4,i*1.6);SOL.push({x,z,r:.4,top:.6})};
const shrooms=(x,z)=>{for(let i=0;i<5;i++){const u=x+rr(-.4,.4),w=z+rr(-.4,.4),h=rr(.08,.22);P('white',disc,u,h/2,w,.025,h,.025);P(r()<.6?'red':'white',mush,u,h,w,h*.55,h*.4,h*.55)}};
const rubble=(x,z)=>{for(let i=0;i<9;i++){const s=rr(.07,.26);P(r()<.7?'rock':'wall',lump,x+rr(-.9,.9),s*.5,z+rr(-.9,.9),s,s*.7,s*rr(.7,1.5),r()*3,r()*6)}for(let i=0;i<3;i++)B('metal',x+rr(-.7,.7),.12,z+rr(-.7,.7),rr(.6,1.3),.05,.05,r()*TAU,0,rr(-.2,.2))};
const bags=(x,z)=>{for(let i=0;i<4;i++){const u=x+rr(-.6,.6),w=z+rr(-.6,.6),s=rr(.18,.3);P('gun',lump,u,s*.7,w,s,s*.85,s,r(),r()*6);P('gun',spike,u,s*1.55,w,.07,.14,.07)}for(let i=0;i<3;i++)B('wood',x+rr(-1.1,1.1),.14,z+rr(-1.1,1.1),rr(.3,.55),.28,rr(.3,.5),r()*TAU)};
const tires=(x,z)=>{const n=2+(r()*3|0);for(let i=0;i<n;i++){P('gun',disc,x+rr(-.05,.05),.11+i*.22,z+rr(-.05,.05),.42,.2,.42);P('metal',disc,x,.11+i*.22,z,.2,.21,.2)}SOL.push({x,z,r:.45,top:n*.22})};
const cones_=(x,z)=>{for(let i=0;i<3;i++){const u=x+i*.8,fall=r()<.35;P('red',cone,u,fall?.14:.32,z,.17,.62,.17,fall?1.5:0,r()*6);if(!fall){P('white',disc,u,.34,z,.12,.08,.12);B('red',u,.02,z,.4,.04,.4)}}};
const sheet=(x,z)=>{const a=r()*TAU,s=Math.sin(a),c=Math.cos(a);P('white',blob,x,.14,z,.33,.16,.8,0,a);P('white',blob,x+s*.75,.17,z+c*.75,.17,.17,.2);for(const d of[-.12,.12])B('gun',x-s*.95+c*d,.08,z-c*.95-s*d,.13,.13,.3,a);P('red',disc,x+c*.3,.008,z-s*.3,rr(.4,.7),.006,rr(.4,.7))};
const dumpster=(x,z)=>{const a=r()<.5?0:Math.PI/2,w=a?1.1:2.1,d=a?2.1:1.1;B('metal',x,.75,z,w,1.05,d);B('gun',x,1.34,z,w+.08,.08,d+.08);for(const i of[-1,1])for(const j of[-1,1])P('gun',disc,x+i*w*.4,.13,z+j*d*.4,.13,.12,.13,0,0,Math.PI/2);solid(x,z,w/2,d/2,1.4)};
const dead=(x,z)=>{const h=rr(2.6,4.5);P('trunk',cone,x,h/2,z,.22,h,.22,rr(-.08,.08),0,rr(-.08,.08));for(let i=0;i<4;i++){const a=i*1.7+r(),y=h*rr(.45,.95),l=rr(.7,1.5);P('trunk',limb,x+Math.sin(a)*l*.4,y+l*.25,z+Math.cos(a)*l*.4,.06,l,.06,1,a)}SOL.push({x,z,r:.3,top:99})};
const puddle=(x,z)=>{P('glass',disc,x,.012,z,rr(.6,1.5),.004,rr(.4,1.1),0,r()*6)};
const post=(x,z)=>{P('wood',disc,x,3,z,.11,6,.11);B('wood',x,5.6,z,1.6,.09,.09);for(const s of[-.7,0,.7]){P('glass',disc,x+s,5.72,z,.05,.14,.05);B('gun',x+s,5.55,z+4,.015,.015,8,0,.03)}SOL.push({x,z,r:.16,top:99})};

// ---- что где встречается: [вещь, сколько на район, радиус места, только проходимое] ----
const WILD=[[(x,z)=>bush(x,z,rr(.8,1.4)),38,.9,'bush'],[(x,z)=>tuft(x,z,'leaf'),80,.3,'tuft'],[shrooms,16,.4,'shrooms'],[log,7,2,'log'],[stump,9,.8,'stump'],[dead,8,1,'dead'],[(x,z)=>rock(x,z,rr(.4,.8)),12,1],[rubble,6,1,'rubble']];
const TOWN=[[rubble,16,1,'rubble'],[bags,8,1,'bags'],[cones_,7,1.4,'cones'],[tires,7,.8,'tires'],[sheet,6,1,'sheet'],[dumpster,5,1.6,'dumpster'],[puddle,18,.8],[(x,z)=>tuft(x,z,'wood'),28,.3,'tuft'],[dead,3,1,'dead'],[post,6,.6,'post'],[(x,z)=>bush(x,z,.7),9,.7,'bush']];
window.OWDETAIL=(d,avoid)=>{seed=911+Math.round((d.x0+200)*31+(d.z0+200)*7);const list=NATURE.test(d.id)?WILD:TOWN;
 const ok=(x,z,rad)=>Math.abs(Math.abs(x)-24)>4.2+rad&&Math.abs(Math.abs(z)-27)>4.2+rad&&free(x,z,rad+.5)&&!avoid.some(([a,b,q])=>Math.hypot(x-a,z-b)<q+rad);
 const k0=store.gfx==='fast'?.35:store.gfx==='mid'?.65:1;
 let n=0;for(const[make,count0,rad,name]of list){const own=name&&window.MAPS?.junk;const count=Math.round(count0*k0);for(let i=0,k=0;i<count*6&&k<count;i++){const x=rr(d.x0+1.5,d.x1-1.5),z=rr(d.z0+1.5,d.z1-1.5);if(!ok(x,z,rad))continue;const had=SOL.length;mute=!!own;make(x,z);mute=false;if(own)MAPS.junk(name,x,z,SOL.slice(had));k++;n++}}return n};

// ================= СБРОС С НЕБА =================
const beamM=new THREE.MeshBasicMaterial({color:0xff5030,transparent:true,opacity:.28,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,side:THREE.DoubleSide});
const mk_=(g,m,x,y,z,sx,sy,sz)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.userData.noflash=true;return o};
const drop=new THREE.Group(),crateG=new THREE.Group(),chute=mk_(new THREE.SphereGeometry(1,10,5,0,TAU,0,1.3),new THREE.MeshToonMaterial({color:0x9a2a22,side:THREE.DoubleSide}),0,2.6,0,1.5,1.1,1.5);
const boxM=new THREE.MeshToonMaterial({color:0x4a5a30}),bandM=new THREE.MeshBasicMaterial({color:0xffd060});
crateG.add(mk_(cube,boxM,0,.45,0,1.1,.9,.9),mk_(cube,bandM,0,.45,0,1.14,.12,.94),mk_(cube,bandM,0,.45,0,.14,.94,.94));
for(const s of[-1,1])for(const t of[-1,1]){const l=mk_(cube,bandM,s*.6,1.6,t*.55,.015,2,.015);l.rotation.set(-t*.3,0,s*.4);l.userData.line=1;crateG.add(l)}
const beam=mk_(new THREE.CylinderGeometry(.5,.9,60,10,1,true),beamM,0,30,0,1,1,1);
crateG.add(chute);drop.add(crateG,beam);drop.visible=false;scene.add(drop);
const D_={wait:45,on:false,h:0,t:0};
const end=()=>{D_.on=false;drop.visible=false;D_.wait=rnd(120,80)};
function launch(){for(let i=0;i<30;i++){const a=rnd(TAU),d=rnd(38,22),x=pos.x+Math.sin(a)*d,z=pos.z+Math.cos(a)*d;
  if(Math.abs(x)>L.x-4||z<L.z0+4||z>L.z1-4||!free(x,z,1.4))continue;
  drop.position.set(x,0,z);drop.visible=true;Object.assign(D_,{on:true,h:22,t:100,landed:false});chute.visible=true;
  say(`Сброс с неба! Красный луч, ${Math.round(d)} м`,3000);SFX.gong();return true}return false}
function tick(dt){if(!S.open||S.mode!=='play'){if(!S.open&&D_.on)end();return}
 if(!D_.on){if(!S.fin&&!(S.domain>0)&&!foes.some(e=>e.k.big||e.owBoss)&&(D_.wait-=dt)<=0&&!launch())D_.wait=8;return}
 D_.h=Math.max(0,D_.h-dt*4.5);crateG.position.y=D_.h;crateG.rotation.y=D_.h*.25;beamM.opacity=.2+Math.sin(S.t*4)*.08;
 const x=drop.position.x,z=drop.position.z,d=Math.hypot(pos.x-x,pos.z-z);
 if(!D_.landed&&D_.h<=0){D_.landed=true;chute.visible=false;burst(new V3(x,.3,z),24,0x8a7a60,6,.15);S.shake=Math.max(S.shake,.3);SFX.boom();
  for(let i=0;i<2&&foes.length<9;i++){const a=i*1.6+rnd(1);if(free(x+Math.sin(a)*3,z+Math.cos(a)*3,.5))spawn(i===3?'runner':'zombie',[x+Math.sin(a)*3,z+Math.cos(a)*3])}}
 if(D_.landed&&d<1.9){const c=Math.round(rnd(160,90));meta.coins+=c;meta.res.pistol=(meta.res.pistol||0)+16;S.hp=Math.min(st.max,S.hp+30);say(`Припасы: ${c} монет, патроны и бинты`,2600);SFX.coin();burst(new V3(x,.8,z),30,0xffd040,5,.1);save();end()}
 else if((D_.t-=dt)<=0){say('Сброс растащили без вас',1800);end()}}
const updPrev=update;update=function(dt){updPrev(dt);tick(dt)};
const clearPrev=resetCombat;resetCombat=function(){clearPrev();if(D_.on)end()};
window.OWDROP={launch,state:D_,drop};

// ================= ВЕРСИЯ И ОБНОВЛЕНИЕ ПРИЛОЖЕНИЯ =================
const VER='24.12-30';window.VER=VER;
const tag=document.createElement('div');tag.id='ver';tag.textContent='версия '+VER;tag.style.cssText='position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 3px);transform:translateX(-50%);z-index:41;pointer-events:none;font:700 11px Rubik,sans-serif;color:#8fa0b0;display:none';document.body.appendChild(tag);
setInterval(()=>tag.style.display=S.mode==='menu'||S.mode==='pause'?'block':'none',300);
if('serviceWorker' in navigator&&navigator.serviceWorker.controller){let had=false;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)return;had=true;const go=()=>{if(S.mode==='menu')location.reload();else setTimeout(go,2000)};go()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)navigator.serviceWorker.getRegistration().then(g=>g?.update()).catch(()=>{})})}
})();
