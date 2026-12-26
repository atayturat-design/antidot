// Вблизи заражённый тянется к герою: руки вперёд, корпус подаётся, челюсть щёлкает.
// Только поза поверх обычной анимации — урон, хитбоксы и добивания не меняются.
(()=>{
const spawnPrev=spawn;spawn=function(kind,at){const e=spawnPrev(kind,at),m=e.m,j=m?.j;
 if(!j||e.k.big||e.k.fixed||!['walk','run','fat'].includes(m.style))return e;
 const anim=m.anim.bind(m),side=Math.random()<.5?0:1;let w=0,t=Math.random()*6;
 m.anim=(e_,dt,v=0)=>{anim(e_,dt,v);if(!dt)return;t+=dt;const p=m.g.position,d=Math.hypot(pos.x-p.x,pos.z-p.z);
  const near=d<4.2&&!e.cine&&!e.idle&&!(e.atk>0)&&!(e.stun>0)&&!(e.climb>0)&&!S.fin;w+=((near?clamp((4.2-d)/2,0,1):0)-w)*Math.min(1,dt*5);if(w<.01)return;
  // одна рука тянется выше другой
  for(const i of[0,1]){const s=j['s'+i],q=j['e'+i],sd=i?1:-1,up=i===side?1:.6,grab=Math.sin(t*7+i*2.4);
   s.rotation.x=lerp(s.rotation.x,-1.62*up+grab*.16,w);s.rotation.z=lerp(s.rotation.z,sd*.16,w);q.rotation.x=lerp(q.rotation.x,-.28-Math.max(0,grab)*.35,w);j['h'+i].rotation.x=lerp(j['h'+i].rotation.x,-.45+grab*.4,w)}
  j.chest.rotation.x+=.16*w;j.neck.rotation.x-=.14*w;j.jaw.rotation.x+=(.25+Math.max(0,Math.sin(t*11))*.45)*w};
 return e};
})();
// модель «горожанина» (x_zmodel_data.js) вместо частей из шаров и капсул
(()=>{
if(!window.ZCITY)return;
const raw=(s,T)=>new T(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer),cache={};
// на шве развёртки вершины раздвоены: усредняем нормали, чтобы не было граней
function weld(g){const P=g.attributes.position.array,N=g.attributes.normal.array,at=new Map,key=k=>P[k].toFixed(4)+','+P[k+1].toFixed(4)+','+P[k+2].toFixed(4);
 for(let k=0;k<P.length;k+=3){const id=key(k),a=at.get(id)||at.set(id,[0,0,0]).get(id);for(let n=0;n<3;n++)a[n]+=N[k+n]}
 for(let k=0;k<P.length;k+=3){const a=at.get(key(k)),l=Math.hypot(...a)||1;for(let n=0;n<3;n++)N[k+n]=a[n]/l}}
function geo(part,fat){const key=part+fat;if(cache[key])return cache[key];const[p,u,i,b,c]=ZCITY.parts[part],q=raw(p,Int16Array),t=raw(u,Int16Array),P=new Float32Array(q.length),U=new Float32Array(t.length);
 const torso=/^(hips|chest)$/.test(part),limb=/^[lkse]/.test(part),w=torso?fat:limb?1+(fat-1)*.6:1;
 for(let k=0;k<q.length;k++){const a=k%3;P[k]=(b[a]+q[k]/10000*(b[a+3]-b[a]))*(a===1?1:w)}for(let k=0;k<t.length;k++)U[k]=t[k]/10000;
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(new THREE.BufferAttribute(raw(i,Uint16Array),1));g.computeVertexNormals();weld(g);if(c){const sh=raw(c,Uint8Array),C=new Float32Array(sh.length*3);for(let k=0;k<sh.length;k++)C.fill(sh[k]/255,k*3,k*3+3);g.setAttribute('color',new THREE.BufferAttribute(C,3))}const n=g.toNonIndexed();g.dispose();return cache[key]=n}
const tex=new THREE.TextureLoader().load(ZCITY.tex),mats={};
const mat=c=>mats[c]||(mats[c]=new THREE.MeshToonMaterial({color:c,map:tex,gradientMap:M.zskin.gradientMap||null,side:THREE.DoubleSide,vertexColors:true}));
const TINT=[0xffffff,0xb9c4ff,0xffc9b0,0xbfe0b4,0xd9d9d9];
const own=m=>m.isMesh&&!m.userData.noflash&&!m.userData.keep&&m.material!==eyeMat&&!m.material.isMeshBasicMaterial;
const prev=makeUndead;makeUndead=function(type,o,scale,style){const z=prev(type,o,scale,style);if(!['walker','runner','brute','crawler'].includes(type)||window.BL_OFF)return z;
 const j=z.j,m=mat(TINT[Math.floor(Math.random()*TINT.length)]),fat=Math.round(clamp(o.fat||1,1,1.5)*10)/10;
 // оторванные руки и ноги остаются обрубками
 const gone=k=>/^[eh][01]/.test(k)?!j['h'+k[1]].children.some(own):/^[kf][01]/.test(k)?!j['f'+k[1]].children.some(own):false,lost=Object.keys(ZCITY.parts).filter(gone);
 for(const k in ZCITY.parts){const bone=j[k];if(!bone||lost.includes(k))continue;for(const c of bone.children.filter(own))bone.remove(c);bone.add(new THREE.Mesh(geo(k,fat),m))}
 for(const c of j.jaw.children.filter(own))j.jaw.remove(c);
 return z};
})();
