// Внешность: заражённые разные (каски, кепки, галстуки, рюкзаки, ножи в спине),
// редкий «мародёр» со светящимся рюкзаком, у героя — чёрный шарф, который развевается по-настоящему.
(()=>{
const C={yellow:mat(0xc99a1a,.3),red:mat(0x8a1f22,.3),blue:mat(0x24406e,.3),green:mat(0x3d5a2a,.3),brown:mat(0x5a3b22,.25),
 grey:mat(0x555a60,.4),white:mat(0xb9b6ac,.3),black:mat(0x101114,.5),steel:mat(0x8b9096,.6),orange:mat(0xb8541c,.3)};
const glowM=new THREE.MeshBasicMaterial({color:0x8dffb0});
const pick=a=>a[Math.floor(Math.random()*a.length)];
const B=(p,m,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>mk(p,cube,m,x,y,z,w,h,d,rx,ry,rz);
const HEAD=[
 (h,c=pick([C.blue,C.red,C.green,C.black]))=>{mk(h,cap,c,0,.075,-.005,.17,.15,.17,-.15);B(h,c,0,.11,.17,.18,.02,.12,.15)},
 h=>{mk(h,cap,C.yellow,0,.08,0,.185,.19,.185,-.1);mk(h,cyl,C.yellow,0,.1,0,.2,.02,.2);B(h,C.white,0,.17,.14,.07,.05,.05)},
 h=>{for(const s of[-1,1]){B(h,C.black,s*.062,.058,.175,.07,.05,.012);B(h,C.black,s*.13,.058,.09,.012,.012,.17)}B(h,C.black,0,.062,.178,.05,.01,.01)},
 h=>{for(const s of[-1,1])mk(h,cyl,C.red,s*.165,.04,0,.055,.05,.055,0,0,Math.PI/2);mk(h,new THREE.TorusGeometry(.17,.016,6,14,Math.PI),C.black,0,.045,0,1)},
 h=>{mk(h,ball,C.black,0,-.04,.13,.085,.075,.05);mk(h,cyl,C.grey,0,-.06,.2,.04,.06,.04,Math.PI/2)}];
const CHEST=[
 (c,m=pick([C.red,C.blue,C.black]))=>{B(c,m,0,.42,.165,.06,.05,.02);B(c,m,0,.24,.17,.075,.32,.012,.04)},
 (c,m=pick([C.brown,C.green,C.blue,C.grey]))=>{B(c,m,0,.26,-.23,.3,.36,.14);B(c,C.black,0,.24,-.31,.2,.14,.05);for(const s of[-1,1])B(c,m,s*.13,.34,.03,.05,.3,.34,.15)},
 c=>{B(c,C.brown,.08,.3,-.2,.04,.05,.14);B(c,C.steel,.08,.3,-.29,.05,.02,.08)},
 c=>{B(c,C.white,.09,.3,.19,.09,.11,.015);B(c,C.blue,.09,.34,.2,.09,.025,.012)},
 c=>{for(const s of[-1,1])B(c,C.orange,s*.13,.25,.01,.12,.4,.36);B(c,C.white,0,.2,.19,.36,.035,.015)},
 c=>{B(c,C.brown,0,.22,.02,.4,.04,.36,0,0,.75);B(c,C.brown,.22,-.02,.02,.13,.15,.2)}];
const roll=()=>Math.random();
function decorate(m){const j=m.j;if(!j||!j.head||!j.chest)return;
 if(roll()<.45)pick(HEAD)(j.head);if(roll()<.6)pick(CHEST)(j.chest);
 // у кого-то порваны штаны — видны ремень и подсумок
 if(j.hips&&roll()<.3){mk(j.hips,cyl,C.brown,0,.07,0,.21,.04,.165);B(j.hips,C.black,.16,.02,.12,.09,.1,.05)}}
function loot(m){const c=m.j.chest;B(c,C.green,0,.28,-.25,.34,.4,.18);B(c,glowM,0,.3,-.35,.18,.05,.02);B(c,glowM,0,.3,-.35,.05,.18,.02);
 for(const s of[-1,1])mk(c,cyl,C.steel,s*.14,.52,-.25,.04,.12,.04)}

// мародёр: обычный заражённый с рюкзаком припасов
const plain=new Set(['zombie','runner','crawler','screamer','spitter','leaper']);
const spawnPrev=spawn;spawn=function(kind,at){const e=spawnPrev(kind,at),m=e.m;if(!m.j||!m.j.chest||e.k.big)return e;
 if(plain.has(kind)&&!window.NO_HARD&&!document.body.classList.contains('duel')&&Math.random()<.05){loot(m);e.carrier=true;e.sp*=1.12}
 else if(kind!=='bloater'&&kind!=='riot'&&kind!=='soldier')decorate(m);
 // только что добавленные детали тоже должны вспыхивать при попадании
 e.mats.length=0;m.g.traverse(o=>{if(o.isMesh&&!o.userData.noflash)e.mats.push([o,o.material])});return e};
const dmgPrev=damage;damage=function(e,d,o={}){dmgPrev(e,d,o);if(e.carrier&&e.hp<=0){e.carrier=false;const n=2+Math.floor(Math.random()*3),kinds=['scrap','cloth','chem','part'];
 if(window.CRAFT)for(let i=0;i<n;i++)CRAFT.give(pick(kinds));coins(15);say('Мародёр повержен: припасы в рюкзаке',1600);SFX.pick()}};

// ---------- шарф героя: цепочка точек с тяжестью и инерцией ----------
const N=7,SEG=.11,pts=Array.from({length:N},()=>({p:new V3,q:new V3}));
const geo=new THREE.BufferGeometry(),arr=new Float32Array(N*2*3),idx=[];
for(let i=0;i<N-1;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}
geo.setAttribute('position',new THREE.BufferAttribute(arr,3));geo.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(N*2*3),3));geo.setIndex(idx);
const scarf=new THREE.Mesh(geo,mat(0x1a1c22,.9,{side:THREE.DoubleSide}));scarf.frustumCulled=false;scarf.visible=false;scene.add(scarf);
const neck=new V3,back=new V3,d=new V3,side=new V3;let live=false,time=0;
function sim(dt){
 const show=hero.g.visible&&(S.mode==='play'||S.mode==='pause'||S.mode==='over');scarf.visible=show;if(!show){live=false;return}
 hero.t.updateWorldMatrix(true,false);neck.set(0,.56,-.13).applyMatrix4(hero.t.matrixWorld);
 back.set(-Math.sin(S.face),0,-Math.cos(S.face));side.set(-back.z,0,back.x);
 if(!live||pts[0].p.distanceToSquared(neck)>4){live=true;pts.forEach((o,i)=>{o.p.copy(neck).addScaledVector(back,i*SEG*.5);o.p.y-=i*SEG*.7;o.q.copy(o.p)})}
 const h=Math.min(dt,.033);time+=h;
 pts[0].p.copy(neck);
 for(let i=1;i<N;i++){const o=pts[i];d.subVectors(o.p,o.q).multiplyScalar(.9);o.q.copy(o.p);o.p.add(d);o.p.y-=6*h*h;
  // ветер: лёгкое полоскание и тяга назад
  o.p.addScaledVector(back,(2.2+Math.sin(time*3.1+i*.7))*h*h);o.p.addScaledVector(side,Math.sin(time*5.3+i*1.3)*1.6*h*h)}
 for(let k=0;k<3;k++)for(let i=1;i<N;i++){const a=pts[i-1].p,b=pts[i].p;d.subVectors(b,a);const l=d.length()||1e-5;b.copy(a).addScaledVector(d,SEG/l);
  // не входит в спину и в пол
  const inBody=(b.x-neck.x)*back.x+(b.z-neck.z)*back.z;if(b.y>pos.y+.55&&inBody<.03)b.addScaledVector(back,.03-inBody);if(b.y<pos.y+.04)b.y=pos.y+.04}
 for(let i=0;i<N;i++){const p=pts[i].p,w=.075*(1-i/N*.55);arr.set([p.x-side.x*w,p.y,p.z-side.z*w,p.x+side.x*w,p.y,p.z+side.z*w],i*6)}
 geo.attributes.position.needsUpdate=true;geo.computeVertexNormals()}
const camPrev=cam;cam=function(dt){camPrev(dt);sim(dt)};
window.LOOKS={decorate,loot,scarf};
})();
