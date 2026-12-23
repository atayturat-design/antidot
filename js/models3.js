// Модели из Blender: заражённый «ходок» и пистолет героя. Формы в models3data.js, здесь цвета и подмена на костях.
(()=>{
if(typeof BL_DATA==='undefined')return;
const SKIN=0,CLOTH=1,PANTS=2,GLOW=13;
const bin=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
const cache={};
const geo=(name,pal)=>geoFrom(BL_DATA,name,pal);
function geoFrom(SRC,name,pal){const key=name+'|'+(SRC===BL_DATA?'z':SRC===window.BL_SET_SRC?'s':'h')+pal.join();if(cache[key])return cache[key];
 const d=SRC[name],p=new Int16Array(bin(d.p)),n=new Int8Array(bin(d.n)),c=new Uint8Array(bin(d.c)),ix=new Uint16Array(bin(d.i));
 const P=new Float32Array(ix.length*3),N=new Float32Array(ix.length*3),C=new Float32Array(ix.length*3),col=pal.map(h=>new THREE.Color(h));
 for(let i=0;i<ix.length;i++){const v=ix[i],k=col[c[v*2]],s=c[v*2+1]/100;for(let a=0;a<3;a++){P[i*3+a]=p[v*3+a]/2e4;N[i*3+a]=n[v*3+a]/127}C[i*3]=k.r*s;C[i*3+1]=k.g*s;C[i*3+2]=k.b*s}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.computeBoundingSphere();return cache[key]=g}
// порядок: кожа, рубаха, штаны, обувь, мясо, тьма, кость, волосы, ремень, металл, сталь, рукоять, кромка, точка прицела, чёрный, латунь
const BASE=[0x1b231f,0x2a2d31,0x0e1526,0x0d0e10,0x6e0a12,0x070809,0x9a917b,0x0c0908,0x2c190c,0x23262b,0x565c66,0x17181b,0x8a9099,0x60ff90,0x08090b,0xb88a2a];
const toon=m=>m.isMesh&&m.material.vertexColors&&!m.material.isMeshBasicMaterial;
// несколько тёмных комплектов одежды: силуэты остаются тёмными
const CLOTHES=[[0x2a2d31,0x0e1526],[0x131d33,0x141518],[0x2b1507,0x10141f],[0x240a12,0x17110c],[0x1b2420,0x101216]];
function swap(bone,g,mat){const old=bone.children.filter(toon);const m=old[0];if(!m)return null;m.geometry=g;m.position.set(0,0,0);m.rotation.set(0,0,0);m.scale.set(1,1,1);if(mat)m.material=mat;for(const o of old.slice(1))bone.remove(o);return m}
const TYPES=new Set(['walker','runner','brute','crawler','police','doctor']);
const box_=new THREE.Box3(),sz=new THREE.Vector3(),fit={};
const size=g=>{g.computeBoundingBox();return g.boundingBox.getSize(new THREE.Vector3())};
// новая деталь подгоняется под толщину прежней (толстые, худые); обрубки и оторванное не заменяются
function scaled(name,pal,old){const g=geo(name,pal),a=size(old),b=size(g);if(a.y<b.y*.6)return null;
 const q=v=>Math.round(clamp(v,.85,1.35)*10)/10,sx=q(a.x/b.x),sz_=q(a.z/b.z);if(sx===1&&sz_===1)return g;
 const key=g.uuid+sx+'_'+sz_;return fit[key]||(fit[key]=g.clone().scale(sx,1,sz_))}
const extra=(bone,g,m)=>{const x=new THREE.Mesh(g,m);bone.add(x);return x};
const prev=makeUndead;
makeUndead=function(type,o,scale,style){const z=prev(type,o,scale,style);if(!TYPES.has(type)||window.BL_OFF)return z;
 const j=z.j,pal=BASE.slice(),w=type==='police'?[0x101a33,0x0b1020]:type==='doctor'?[0x565b5e,0x14171c]:CLOTHES[Math.floor(Math.random()*CLOTHES.length)];pal[CLOTH]=w[0];pal[PANTS]=w[1];let mat=null;
 for(const k in BL_DATA){const bone=j[k],old=bone?.children.find(toon);if(!old)continue;const g=scaled(k,pal,old.geometry);if(g){mat=old.material;swap(bone,g)}}
 if(mat&&typeof BL_HUMAN!=='undefined'){const h=(n,p)=>geoFrom(BL_HUMAN,n,p);if(type==='police'){extra(j.head,h('cap',pal),mat)}if(type==='doctor')extra(j.hips,h('coat',[0,0x565b5e,0,0,0x5a0a10]),mat)}
 return z};
// пистолет в руке героя
function pistol(){const g=hero.models?.pistol;if(!g)return;const sl=g.userData.slide,mag=g.userData.mag,any=[g,sl].flatMap(x=>x?x.children:[]).find(toon);if(!any)return;const sm=any.material,pal=BASE;
 swap(g,geo('pbody',pal),sm);const dot=sl.children.filter(x=>x.isMesh&&x.material.isMeshBasicMaterial);swap(sl,geo('pslide',pal),sm);for(const x of dot)x.visible=false;
 if(mag){mag.geometry=geo('pmag',pal);mag.material=sm;mag.scale.set(1,1,1)}}
window.BL={geo,geoFrom,swap,toon,BASE};
})();
