// Модели всех людей: жители открытого мира, персонажи сюжета и катсцен, торговец, незнакомцы,
// люди-противники и заражённые полицейские и врачи. Тела, одежда, волосы и кожа — MakeHuman (CC0),
// x_models_people_data.js; шапки, вещи, цвета и грязь — здесь. Полицейские и врачи — на теле заражённых
// из x_zmodel_data.js. Меняются только меши на костях: кости, позы и хитбоксы прежние.
(()=>{
if(!window.PEOPLE_DATA||!window.BL||window.PEOPLE_OFF)return;
const D=PEOPLE_DATA,{toon}=BL;
const SM=hero.t.children.find(toon)?.material;if(!SM)return;
const bytes=t=>{const s=atob(t),b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return b};
const u16=t=>new Uint16Array(bytes(t).buffer),i8=t=>new Int8Array(bytes(t).buffer);

// ---------- материалы: атлас (кожа, ткань, обувь, глаза) и волосы с прозрачностью ----------
// кожа, ткань и волосы на одном холсте 2048×2048: тогда волосы и голова — один меш и один вызов отрисовки
const CAN=document.createElement('canvas');CAN.width=CAN.height=2048;const ATLAS=new THREE.Texture(CAN);ATLAS.anisotropy=2;
{const cx=CAN.getContext('2d');let left=2;const load=(src,x,y,w,h)=>{const img=new Image();img.onload=()=>{cx.drawImage(img,x,y,w,h);if(!--left)ATLAS.needsUpdate=true};img.src=src};
 load(D.atlas,0,0,2048,1024);load(D.hair,0,1024,1024,1024)}
const pplRim={value:new THREE.Color(.26,.33,.44)};
function material(map,o){const m=new THREE.MeshToonMaterial({map,vertexColors:true,gradientMap:SM.gradientMap,side:THREE.DoubleSide,...o});
 // свет по краю и немного собственного цвета: в темноте человека видно
 m.onBeforeCompile=s=>{s.uniforms.pplRim=pplRim;s.fragmentShader='uniform vec3 pplRim;\n'+s.fragmentShader.replace('#include <fog_fragment>',
  'float pv=1.-saturate(dot(normalize(vViewPosition),normal));\ngl_FragColor.rgb+=diffuseColor.rgb*.2+pplRim*pow(pv,2.6)*.55;\n#include <fog_fragment>')};
 m.customProgramCacheKey=()=>'ppl';return m}
const MAT=material(ATLAS,{alphaTest:.45});

// ---------- чтение деталей ----------
const topos={};
function topo(n){let t=topos[n];if(t)return t;const q=D.topo[n];
 return topos[n]={i:u16(q.i),uv:u16(q.u),m:u16(q.m),r:bytes(q.r),x:q.x,k:q.k&&bytes(q.k)}}
const shapes={};
function shapeOf(n,arch){const key=n+'@'+arch;let s=shapes[key];if(s)return s;const e=D.pos[n],q=u16(e.q),nv=q.length/3,P=new Float32Array(nv*3),d=arch===e.ref?null:e.d[arch],db=d&&i8(d[1]);
 for(let i=0;i<nv*3;i++){const a=i%3;P[i]=e.lo[a]+q[i]/65535*(e.hi[a]-e.lo[a])+(d?db[i]/127*d[0][a]:0)}
 // нормали: совпадающие вершины сглаживаются вместе
 const t=topo(n),N=new Float32Array(nv*3),weld=new Int32Array(nv),seen=new Map();
 for(let v=0;v<nv;v++){const k=q[v*3]+','+q[v*3+1]+','+q[v*3+2];let w=seen.get(k);if(w===undefined){w=v;seen.set(k,v)}weld[v]=w}
 for(let f=0;f<t.i.length;f+=3){const a=t.i[f]*3,b=t.i[f+1]*3,c=t.i[f+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
  for(const v of[t.i[f],t.i[f+1],t.i[f+2]]){const w=weld[v]*3;N[w]+=nx;N[w+1]+=ny;N[w+2]+=nz}}
 for(let v=0;v<nv;v++){const w=weld[v]*3,l=Math.hypot(N[w],N[w+1],N[w+2])||1;N[v*3]=N[w]/l;N[v*3+1]=N[w+1]/l;N[v*3+2]=N[w+2]/l}
 return shapes[key]={P,N,nv}}

// ---------- цвет: приглушённый, с грязью и кровью ----------
const _c=new THREE.Color();
const rgb=(h,mute=0)=>{_c.setHex(h);const l=_c.r*.3+_c.g*.55+_c.b*.15;return[_c.r+(l-_c.r)*mute,_c.g+(l-_c.g)*mute,_c.b+(l-_c.b)*mute]};
const shade=(c,k)=>_c.setHex(c).multiplyScalar(k).getHex();
const hsh=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)};
function vnoise(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),f=v=>v*v*(3-2*v),u=f(x-X),v=f(y-Y),w=f(z-Z),L=(a,b,t)=>a+(b-a)*t;
 return L(L(L(hsh(X,Y,Z),hsh(X+1,Y,Z),u),L(hsh(X,Y+1,Z),hsh(X+1,Y+1,Z),u),v),L(L(hsh(X,Y,Z+1),hsh(X+1,Y,Z+1),u),L(hsh(X,Y+1,Z+1),hsh(X+1,Y+1,Z+1),u),v),w)}
function seedOf(id){let h=0;for(const c of id)h=(h*31+c.charCodeAt(0))%9973;return h/97}

// ---------- сетка под одну кость ----------
class Mesh_{constructor(hair){this.h=hair;this.p=[];this.n=[];this.u=[];this.c=[]}
 v(p,n,u,v,c){this.p.push(p[0],p[1],p[2]);this.n.push(n[0],n[1],n[2]);this.u.push(u,v);this.c.push(c[0],c[1],c[2])}
 geo(){return mergeGeo([this])}}
function mergeGeo(list){const P=[],N=[],U=[],C=[];for(const M of list){for(const v of M.p)P.push(v);for(const v of M.n)N.push(v);for(const v of M.c)C.push(v);
  for(let i=0;i<M.u.length;i+=2)M.h?U.push(M.u[i]*.5,M.u[i+1]*.5):U.push(M.u[i],.5+M.u[i+1]*.5)}
 const g=new THREE.BufferGeometry(),a=(k,d,s)=>g.setAttribute(k,new THREE.Float32BufferAttribute(d,s));a('position',P,3);a('normal',N,3);a('uv',U,2);a('color',C,3);g.computeBoundingSphere();return g}
// ---------- детали: примитивы с цветом ----------
// брусок со снятыми фасками (26 граней вместо 6): сумки, ранцы, подсумки не выглядят кирпичами
function chamfer(k=.17){const h=.5,q=h-k,P=[],N=[],V=(a,s)=>{const p=[s[0]*q,s[1]*q,s[2]*q];p[a]=s[a]*h;return p};
 const tri=(a,b,c)=>{const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
  if(n[0]*(a[0]+b[0]+c[0])+n[1]*(a[1]+b[1]+c[1])+n[2]*(a[2]+b[2]+c[2])<0){[b,c]=[c,b];n=n.map(x=>-x)}const l=Math.hypot(...n)||1;for(const p of[a,b,c]){P.push(...p);N.push(n[0]/l,n[1]/l,n[2]/l)}};
 const quad=(a,b,c,d)=>{tri(a,b,c);tri(a,c,d)},S=[-1,1];
 for(let a=0;a<3;a++){const b=(a+1)%3,c=(a+2)%3,at=(sa,sb,sc)=>{const s=[0,0,0];s[a]=sa;s[b]=sb;s[c]=sc;return s};
  for(const sa of S)quad(V(a,at(sa,-1,-1)),V(a,at(sa,1,-1)),V(a,at(sa,1,1)),V(a,at(sa,-1,1)));
  for(const sa of S)for(const sb of S)quad(V(a,at(sa,sb,-1)),V(a,at(sa,sb,1)),V(b,at(sa,sb,1)),V(b,at(sa,sb,-1)))}
 for(const x of S)for(const y of S)for(const z of S)tri(V(0,[x,y,z]),V(1,[x,y,z]),V(2,[x,y,z]));
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));return g}
const unit={bv:chamfer(),s0:new THREE.IcosahedronGeometry(1,0),b:new THREE.BoxGeometry(1,1,1),s:new THREE.IcosahedronGeometry(1,1),c:new THREE.CylinderGeometry(1,1,1,6),
 d:new THREE.SphereGeometry(1,14,6,0,Math.PI*2,0,Math.PI*.55),n:new THREE.ConeGeometry(1,1,7),t:new THREE.TorusGeometry(1,.16,4,12),h:new THREE.TorusGeometry(1,.11,4,10,Math.PI),o:new THREE.OctahedronGeometry(1,0)};
const frustums={};
const frustum=(a,b,from=0,len=Math.PI*2)=>{const k=[a,b,from,len].join();return frustums[k]||(frustums[k]=new THREE.CylinderGeometry(a,b,1,16,2,true,from,len))};
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_p=new V3,_s=new V3;
// набор деталей по костям
function Bag(){const q={};const add=(bone,g,c,x,y,z,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0)=>{(q[bone]||(q[bone]=[])).push([g,c,new THREE.Matrix4().compose(_p.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz)),_s.set(sx,sy,sz))]);return A};
 const A={q,
  b:(bone,c,x,y,z,sx,sy,sz,rx,ry,rz)=>add(bone,[sx,sy??sx,sz??sx].filter(v=>v>=.07).length>1?unit.bv:unit.b,c,x,y,z,sx,sy,sz,rx,ry,rz),
  s:(bone,c,x,y,z,sx,sy,sz,rx,ry,rz)=>add(bone,Math.max(sx,sy??sx,sz??sx)<.06?unit.s0:unit.s,c,x,y,z,sx,sy,sz,rx,ry,rz),
  d:(bone,c,x,y,z,sx,sy,sz,rx,ry,rz)=>add(bone,unit.d,c,x,y,z,sx,sy,sz,rx,ry,rz),
  c:(bone,c,x,y,z,r,h,rz_,rx=0,ry=0,rz=0)=>add(bone,unit.c,c,x,y,z,r,h,rz_??r,rx,ry,rz),
  n:(bone,c,x,y,z,r,h,rz_,rx=0,ry=0,rz=0)=>add(bone,unit.n,c,x,y,z,r,h,rz_??r,rx,ry,rz),
  t:(bone,c,x,y,z,sx,sy,sz,rx,ry,rz)=>add(bone,unit.t,c,x,y,z,sx,sy,sz,rx,ry,rz),
  o:(bone,c,x,y,z,sx,sy,sz,rx,ry,rz)=>add(bone,unit.o,c,x,y,z,sx,sy,sz,rx,ry,rz),
  h:(bone,c,x,y,z,sx,sy,sz,rx,ry,rz)=>add(bone,unit.h,c,x,y,z,sx,sy,sz,rx,ry,rz),
  // открытая юбка или пола: верхний радиус 1, нижний k
  f:(bone,c,x,y,z,rx_,h,rz_,k=1.4,from,len)=>add(bone,frustum(1,k,from,len),c,x,y,z,rx_,h,rz_),
  // лямка: брусок от точки к точке
  line(bone,c,a,b,w,t=w){const v=new V3(...b).sub(new V3(...a)),l=v.length(),m=new V3(...a).addScaledVector(v,.5),e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),v.normalize()));return add(bone,unit.b,c,m.x,m.y,m.z,w,l,t,e.x,e.y,e.z)}};
 return A}
// то, что теперь лежит по форме головы и тела, а не примитивом
const SHELL=new Set(['scarf','beard','mustache','stubble','mask','halfmask','beanie','cap','flat','kerchief','ushanka','helmet','beret','cape','tails','armor','belt','pouches','pauldron','vest','coat','skirt','apron','gloves','boots','shoes','lips','wrinkles','brows','cuffs','ponytail','bun','longhair','braid','pigtails','mop']);
const HATS={cap:1,flat:1,ushanka:1,helmet:1,beanie:1,kerchief:1,hood:1,policecap:1,nursecap:0,beret:1,tophat:0};
function accessories(list){const a=Bag();for(const[n,...p]of list||[])if(!SHELL.has(n)&&A_[n])A_[n](a,...p);return a}
// ---------- причёски, шапки, одежда, вещи. Голова: центр (0,.03,0), радиус ~.17, лицо z=+.16 ----------
const A_={
 pendant(a,c){for(const s of[-1,1])a.line('torso',c,[s*.075,.64,.1],[0,.47,.172],.007);a.s('torso',c,0,.455,.176,.018,.024,.01)},
 cap(a,c){a.d('head',c,0,.085,-.005,.19,.17,.2).b('head',shade(c,.7),0,.1,.205,.2,.022,.12,.12).s('head',shade(c,1.3),0,.255,0,.022)},
 flat(a,c){a.d('head',c,0,.11,.005,.2,.11,.22,.16).b('head',shade(c,.8),0,.115,.19,.19,.025,.09,.18)},
 ushanka(a,c,f=0x6a5a48){a.d('head',c,0,.1,-.01,.205,.2,.215).t('head',f,0,.11,-.01,.178,.188,.3,Math.PI/2).b('head',f,0,.165,.175,.2,.1,.05,-.25).s('head',c,0,.305,-.01,.03);for(const s of[-1,1])a.s('head',f,s*.19,-.005,-.02,.048,.15,.1,0,0,-s*.12)},
 helmet(a,c){a.d('head',c,0,.07,-.005,.215,.2,.225).c('head',shade(c,.8),0,.08,-.005,.228,.025,.238).b('head',shade(c,1.2),0,.245,-.005,.035,.04,.2)},
 beret(a,c){a.s('head',c,.035,.2,-.01,.2,.07,.2,0,0,-.2).c('head',c,.06,.27,-.01,.012,.04)},
 beanie(a,c){a.d('head',c,0,.075,-.01,.192,.2,.202).t('head',shade(c,.8),0,.09,-.01,.182,.192,.2,Math.PI/2).s('head',c,0,.29,-.01,.045)},
 hood(a,c){a.q.head||(a.q.head=[]);for(const k of[1,.93])a.q.head.push([new THREE.SphereGeometry(1,16,10,Math.PI/2+.85,Math.PI*2-1.7,0,2.3),k<1?shade(c,.55):c,new THREE.Matrix4().compose(new V3(0,.04,-.015),new THREE.Quaternion(),new V3(.225*k,.26*k,.235*k))]);a.f('torso',c,0,.68,-.02,.15,.12,.14,1.7)},
 kerchief(a,c){a.d('head',c,0,.065,-.02,.2,.215,.21,-.35).n('head',c,0,-.04,-.215,.11,.2,.05,.35+Math.PI).s('head',shade(c,.8),.02,-.13,.12,.04,.03,.03)},
 bun(a,c){a.s('head',c,0,.13,-.2,.085,.08,.075)},
 ponytail(a,c){a.s('head',c,0,.12,-.19,.06).n('head',c,0,-.06,-.25,.07,.34,.055,Math.PI+.25)},
 pigtails(a,c,r){for(const s of[-1,1]){a.s('head',r,s*.17,.06,-.08,.035).n('head',c,s*.21,-.07,-.09,.055,.25,.05,Math.PI,0,s*.3)}},
 braid(a,c,r=0x8a1a2a){for(let i=0;i<6;i++)a.s('head',c,(i%2-.5)*.025,.02-i*.07,-.19-i*.008,.05-i*.003,.048,.04);a.s('head',r,0,-.41,-.24,.03)},
 longhair(a,c){a.s('head',c,0,-.03,-.09,.19,.24,.11);for(const s of[-1,1])a.s('head',c,s*.155,-.05,.02,.045,.17,.07)},
 mop(a,c){for(let i=0;i<11;i++){const u=i*2.4;a.s('head',c,Math.sin(u)*.11,.17+(i%3)*.022,Math.cos(u)*.11-.02,.085,.065,.085)}},
 glasses(a,c=0x8a9098){for(const s of[-1,1])a.t('head',c,s*.064,.038,.178,.032,.026,.025).line('head',c,[s*.104,.042,.175],[s*.172,.05,.02],.009);a.b('head',c,0,.044,.182,.05,.009,.009)},
 goggles(a,c=0x3a2a18){for(const s of[-1,1])a.c('head',c,s*.065,.14,.165,.042,.03,.042,Math.PI/2-.3).s('head',0x6ab0c0,s*.065,.145,.182,.03,.03,.012);a.t('head',c,0,.13,-.005,.185,.19,.1,Math.PI/2+.1)},
 mask(a,c){a.s('head',c,0,-.06,.128,.115,.068,.06);for(const s of[-1,1])a.line('head',shade(c,.8),[s*.1,-.04,.13],[s*.175,.02,0],.008)},
 gasmask(a){a.s('head',0x33383c,0,-.055,.13,.115,.09,.075);for(const s of[-1,1])a.c('head',0x6a727a,s*.09,-.09,.16,.04,.055,.04,Math.PI/2,0,s*.5).t('head',0x14181c,s*.064,.045,.17,.042,.042,.06).s('head',0x8ac0d0,s*.064,.045,.165,.036,.036,.012)},
 beard(a,c,long=0){a.s('head',c,0,-.095,.11,.12,.07,.07).s('head',c,0,-.068,.158,.075,.028,.025);for(const s of[-1,1])a.s('head',c,s*.125,-.045,.07,.045,.08,.06);
  if(long)a.n('head',c,0,-.12-long/2,.135,.105,long,.055,Math.PI+.12)},
 mustache(a,c){for(const s of[-1,1])a.s('head',c,s*.04,-.045,.168,.052,.018,.022,0,0,-s*.25)},
 stubble(a){a.s('head',0x3a2a24,0,-.1,.095,.105,.052,.078)},
 wrinkles(a){for(const y of[.118,.14])a.b('head',0x5a3a30,0,y,.156-(y-.118)*.4,.13,.006,.01);for(const s of[-1,1])a.line('head',0x5a3a30,[s*.045,-.02,.168],[s*.08,-.075,.155],.006)},
 lips(a,c=0x7a2030){a.s('head',c,0,-.072,.156,.04,.013,.012)},
 brows(a,c){for(const s of[-1,1])a.b('head',c,s*.064,.09,.168,.075,.02,.018,0,0,-s*.12)},
 headphones(a,c=0x14161a,k=0xd8a030){a.h('head',c,0,.03,-.02,.182,.205,.16);for(const s of[-1,1])a.c('head',k,s*.182,.02,-.02,.048,.04,.048,0,0,Math.PI/2);a.line('head',c,[.23,.0,-.02],[.11,-.08,.15],.012).s('head',c,.1,-.08,.16,.022)},
 // --- туловище: грудь z≈+.14, спина z≈-.2, ширина ±.3 ---
 scarf(a,c,tail=.36){a.t('torso',c,0,.68,-.01,.13,.12,.3,Math.PI/2).b('torso',c,.09,.68-tail/2,.15,.08,tail,.035,-.04,0,.08).b('torso',shade(c,.7),.09,.69-tail,.152,.09,.05,.04)},
 tie(a,c){a.n('torso',c,0,.36,.155,.045,.34,.012,Math.PI).s('torso',c,0,.56,.15,.03,.026,.018)},
 collar(a,c){for(const s of[-1,1])a.b('torso',c,s*.075,.625,.11,.1,.045,.02,-.45,0,s*.5)},
 lapels(a,c){for(const s of[-1,1])a.line('torso',c,[s*.04,.28,.145],[s*.13,.6,.11],.07,.025);for(let i=0;i<3;i++)a.s('torso',0x14100e,0,.24-i*.09,.13,.016)},
 buttons(a,c=0xc8a040){for(let i=0;i<5;i++)a.s('torso',c,0,.54-i*.11,.155-(i>2)*.02,.016)},
 coat(a,c,len=.55,flare=1.45){a.f('torso',c,0,.05-len/2,-.035,.242,len,.19,flare,.22,Math.PI*2-.44);a.c('torso',shade(c,.7),0,.06,-.035,.248,.055,.196)},
 skirt(a,c,len=.5,flare=1.7){a.f('torso',c,0,.06-len/2,-.035,.19,len,.15,flare).c('torso',shade(c,.6),0,.06,-.035,.197,.055,.157)},
 apron(a,c,len=.5){a.f('torso',c,0,.08-len/2,0,.22,len,.235,1.15,-1,2).c('torso',shade(c,.6),0,.1,-.035,.228,.035,.18);for(const s of[-1,1])a.line('torso',shade(c,.6),[s*.1,.46,.15],[s*.09,.66,.05],.028,.012)},
 vest(a,c,stripe){a.f('torso',c,0,.3,-.04,.272,.46,.2,.85,.35,Math.PI*2-.7);if(stripe)for(const y of[.14,.24])a.f('torso',stripe,0,y,-.04,.26-(.24-y)*.4,.045,.19,.97,.35,Math.PI*2-.7)},
 pockets(a,c){for(const s of[-1,1])a.b('torso',c,s*.13,.36,.14,.1,.1,.02).b('torso',shade(c,.8),s*.13,.415,.143,.104,.024,.028).b('torso',c,s*.13,.04,.14,.11,.11,.03)},
 belt(a,c=0x3a2410){a.c('torso',c,0,.08,-.035,.235,.07,.19).b('torso',0xb89040,0,.08,.157,.07,.055,.02)},
 pouches(a,c){for(const x of[-.2,-.07,.09,.21])a.b('torso',c,x,.04,.14-Math.abs(x)*.3,.09,.12,.07)},
 toolbelt(a){a.c('torso',0x8a9098,.25,-.08,.03,.018,.22).b('torso',0x8a9098,.25,.035,.03,.04,.05,.07).line('torso',0xc03020,[-.25,.05,.02],[-.27,-.19,.04],.03)},
 backpack(a,c){a.b('torso',c,0,.34,-.32,.36,.46,.17).b('torso',shade(c,1.25),0,.25,-.42,.26,.2,.06).c('torso',shade(c,.7),0,.62,-.31,.07,.4,.07,0,0,Math.PI/2)},
 satchel(a,c,s=1){a.b('torso',c,s*.29,-.02,0,.11,.2,.24).b('torso',shade(c,.7),s*.31,.05,0,.09,.08,.25)},
 cross(a,c=0xd8b050,y=.38){a.b('torso',c,0,y,.175,.028,.13,.014).b('torso',c,0,y+.025,.175,.09,.028,.014).line('torso',0x2a2018,[-.09,.65,.08],[0,y+.07,.17],.01).line('torso',0x2a2018,[.09,.65,.08],[0,y+.07,.17],.01)},
 redcross(a,x=.14,y=.42){a.b('torso',0xe8e4da,x,y,.155,.11,.11,.012).b('torso',0xc01828,x,y,.163,.026,.085,.008).b('torso',0xc01828,x,y,.163,.085,.026,.008)},
 stetho(a){a.line('torso',0x1a1c20,[-.09,.64,.09],[-.05,.3,.17],.018).line('torso',0x1a1c20,[.09,.64,.09],[.07,.4,.165],.018).c('torso',0xc0c8d0,-.05,.28,.175,.035,.025,.035,Math.PI/2)},
 medals(a){for(let i=0;i<3;i++)a.b('torso',i?0x2a5aa0:0xa01828,-.2+i*.06,.47,.158,.04,.05,.01).s('torso',0xd8b040,-.2+i*.06,.43,.162,.02,.024,.01)},
 bandolier(a){for(let i=0;i<8;i++){const k=(i+.5)/8;a.c('torso',0xc89830,-.24+.46*k,.6-.52*k,.165+.02*k,.016,.085,.016,0,0,.73)}},
 epaulets(a,c=0xc8a040){for(const s of[-1,1])a.b('torso',c,s*.17,.6,-.01,.09,.02,.08,0,0,-s*.2)},
 belly(a,c,k=1){a.s('torso',c,0,.19,-.02,.19*k,.21,.14*k)},
 armband(a,c,s=1){a.c(s>0?'uarm1':'uarm0',c,0,-.11,0,.112,.06,.112)},
 // --- руки, ноги ---
 cuffs(a,c){for(const i of[0,1])a.c('farm'+i,c,0,-.25,0,.058,.06,.062)},
 gloves(a,c){for(const i of[0,1])a.s('hand'+i,c,0,-.055,.005,.055,.075,.048).c('hand'+i,c,0,.0,0,.053,.05)},
 boots(a,c){for(const i of[0,1])a.b('foot'+i,c,0,-.025,.045,.135,.095,.23).b('foot'+i,shade(c,.5),0,-.072,.045,.145,.025,.245).c('shin'+i,c,0,-.34,0,.085,.14,.09)},
 shoes(a,c){for(const i of[0,1])a.b('foot'+i,c,0,-.035,.04,.115,.07,.2).s('foot'+i,c,0,-.035,.14,.058,.037,.05)},
 knees(a,c){for(const i of[0,1])a.s('shin'+i,c,0,-.02,.075,.075,.085,.04)},
 watch(a){a.c('farm1',0x2a2a30,0,-.26,0,.062,.035,.066).c('farm1',0xd8c060,.06,-.26,0,.03,.015,.03,0,0,Math.PI/2)},
 // --- в руке (кисть смотрит вниз) ---
 cane(a){a.c('hand0',0x3a2410,0,-.42,.06,.018,.74).t('hand0',0x3a2410,0,-.04,.02,.045,.045,.06,0,Math.PI/2)},
 book(a,c){a.b('hand1',c,.0,-.09,.05,.05,.17,.13).b('hand1',0xd8d0b8,.004,-.09,.056,.04,.155,.128)},
 wrench(a){a.b('hand0',0x9aa2aa,0,-.17,.02,.028,.26,.02).t('hand0',0x9aa2aa,0,-.32,.02,.042,.042,.1)},
 lantern(a){a.line('hand0',0x3a2a18,[0,-.06,.02],[0,-.17,.03],.01).c('hand0',0x3a2a18,0,-.18,.03,.06,.03).c('hand0',0xffd860,0,-.25,.03,.048,.11).c('hand0',0x3a2a18,0,-.32,.03,.06,.03)},
 brush(a){a.c('hand0',0x8a5a30,0,-.12,.04,.01,.22,.01,.5).s('hand0',0xc02030,0,-.22,-.01,.018,.035,.018,.5)},
 cleaver(a){a.c('hand0',0x3a2410,0,-.07,.02,.022,.12).b('hand0',0xa8b0b8,0,-.21,.06,.02,.17,.13).b('hand0',0x7a0810,.012,-.23,.08,.004,.09,.07)},
 case_(a,c=0x2a3a2a){a.b('hand1',c,.01,-.19,0,.08,.19,.28).t('hand1',shade(c,.6),0,-.075,0,.05,.05,.1,0,Math.PI/2)}};

// ---------- цвета и кто есть кто ----------
const SK={pale:0xb88a74,fair:0xa9765c,tan:0x956048,dark:0x6e4430,old:0x9c7462,sick:0x8a8478};
const HR={black:0x14100e,brown:0x3a2214,chest:0x55301a,red:0x7a2e14,blond:0xb08a48,gray:0x8a8684,white:0xc8c4bc,ash:0x6a5a48};
const S_=(id,base,c,acc,o={})=>({id,base,c,acc,female:['cf','c2f','c3f','sf','docf','oldf','wf'].includes(base),...o});

const NPCS={
 klava:S_('klava','oldf',{skin:SK.old,hair:HR.gray,top:0x7a3e68,pants:0x3a2a38,extra:0x5a2a48},[['kerchief',0x2a5a50],['glasses',0xb09050],['wrinkles'],['skirt',0x4a2a44,.62,1.6],['apron',0xb8ac90,.42],['shoes',0x2a1a18]],{w:1.22,stoop:.7,sleeve:'long'}),
 tema:S_('tema','c2m',{skin:SK.fair,hair:HR.chest,top:0x2a7aa0,pants:0x2a3050,shoe:0xb83028},[['mop',HR.chest],['buttons',0xe8e0d0],['pockets',0x1e5a78],['backpack',0xc07820],['shoes',0xb83028]],{hs:1.22,sleeve:'long'}),
 boris:S_('boris','bald',{skin:SK.fair,top:0x4a5e38,pants:0x33322c,legs:0x33322c},[['mustache',HR.ash],['brows',HR.ash],['glasses',0x303438],['belly',0x4a5e38,1.15],['collar',0xc8c0a8],['toolbelt'],['boots',0x2a2018]],{w:1.24,sleeve:'short'}),
 lida:S_('lida','docf',{skin:SK.pale,hair:HR.red,top:0xc4c2b8,pants:0x3a6a72,top2:0x2a8a80},[['ponytail',HR.red],['lips'],['redcross'],['armband',0xc01828],['satchel',0x8a2028],['shoes',0x3a4a50]],{}),
 gena:S_('gena','c3m',{skin:SK.fair,hair:HR.black,top:0xc08818,pants:0x3a4030,arm1:0x8a6010},[['headphones'],['glasses',0x20242a],['stubble'],['vest',0x3a3a2c],['backpack',0x2c3438],['boots',0x2c2418]],{w:.86,sleeve:'long'}),
 sonya:S_('sonya','c3f',{skin:SK.pale,hair:HR.black,top:0x8a1c30,pants:0x2a2430,arm1:0x8a1c30},[['beret',0x1a1a22],['scarf',0xd8a830,.5],['lips'],['apron',0x6a6458,.34],['brush'],['boots',0x241818]],{sleeve:'long',w:.92}),
 step:S_('step','oldm',{skin:SK.old,hair:HR.gray,top:0x2e3a58,pants:0x20263a,extra:0x1a2038},[['cap',0x1c2644],['mustache',HR.white],['brows',HR.white],['wrinkles'],['lapels',0x1a2038],['buttons'],['epaulets',0x8a1820],['boots',0x14100e]],{w:1.08,stoop:.25}),
 liza:S_('liza','cf',{skin:SK.pale,hair:HR.blond,top:0xb02040,pants:0x3a3050,legs:0xc8b8b0,shoe:0x5a1020},[['pigtails',HR.blond,0xe8e0d0],['skirt',0xb02040,.36,1.9],['collar',0xf0e8d8],['backpack',0x2a7a5a],['shoes',0x5a1020]],{hs:1.24,sleeve:'short'}),
 marina:S_('marina','docf',{skin:SK.tan,hair:HR.black,top:0xa8b0bc,pants:0x2a3040,top2:0x3a7a8a},[['bun',HR.black],['mask',0x8ac8d8],['stetho'],['coat',0xa8b0bc,.5,1.3],['pockets',0x98a0ac],['shoes',0x2a2a30]],{}),
 gosha:S_('gosha','cm',{skin:SK.tan,hair:HR.black,top:0x3e6420,pants:0x2a2a22,legs:0x2a2a22},[['ushanka',0x5a4428,0x8a7050],['stubble'],['mustache',HR.black],['belly',0x3e6420,1.3],['coat',0x34541c,.44,1.35],['lapels',0x8a7050],['satchel',0x6a4a20],['satchel',0x4a3418,-1],['boots',0x2a2014]],{w:1.3,sleeve:'long'}),
 yusup:S_('yusup','wm',{skin:SK.dark,hair:HR.black,top:0x1c4470,top2:0xc86018,pants:0x24304a},[['helmet',0xc8a020],['beard',HR.black],['brows',HR.black],['vest',0xd86a14,0xd8d8c8],['gloves',0x3a2a18],['boots',0x241a10]],{w:1.3,sleeve:'short'}),
 tamara:S_('tamara','wf',{skin:SK.fair,hair:HR.ash,top:0x8a3c10,top2:0x2a3038,pants:0x2c3440,legs:0x2c3440},[['helmet',0xd8d4c8],['goggles'],['bun',HR.ash],['wrinkles'],['toolbelt',0x3a2a14],['gloves',0x8a6a20],['boots',0x1e1a14]],{w:1.12,sleeve:'long'}),
 ilya:S_('ilya','oldm',{skin:SK.fair,hair:HR.brown,top:0x18161e,pants:0x121016,extra:0x18161e,arm2:0x18161e},[['beard',HR.brown,.26],['mustache',HR.brown],['coat',0x18161e,.82,1.5],['skirt',0x100e16,.8,1.5],['beanie',0x141218],['cross'],['boots',0x100c0a]],{w:1.06}),
 anna:S_('anna','sf',{skin:SK.fair,hair:HR.chest,top:0x52306a,top2:0xd8d0c0,pants:0x2a2038},[['bun',HR.chest],['glasses',0x6a2a2a],['lips'],['skirt',0x3a2450,.56,1.35],['book',0x8a2a1a],['shoes',0x2a1820]],{}),
 krot:S_('krot','sol',{skin:SK.tan,top:0x3a4a24,pants:0x2c3620,top2:0x1e2416},[['helmet',0x3a4420],['stubble'],['brows',HR.black],['vest',0x252c18],['pouches',0x39401e],['bandolier'],['epaulets',0x8a8a50],['knees',0x1a1e12],['gloves',0x1a1a14],['boots',0x14120e]],{w:1.16}),
 matvey:S_('matvey','oldm',{skin:SK.old,hair:HR.white,top:0x56565e,pants:0x2e2a2a,extra:0x4a2a1a},[['flat',0x3a3a42],['beard',HR.white],['brows',HR.white],['wrinkles'],['vest',0x3a3026],['cane'],['shoes',0x2a2420]],{stoop:1.15,w:.9}),
 fedor:S_('fedor','cow',{skin:SK.tan,hair:HR.ash,top:0x3a5024,top2:0x6a5a30,pants:0x3a2c18,extra:0x8a2a18},[['ushanka',0x4a3a20,0x9a8460],['beard',HR.ash,.13],['brows',HR.ash],['backpack',0x4a4a28],['belt'],['gloves',0x2a1c10],['boots',0x2a1e10]],{w:1.18}),
 kira:S_('kira','c2f',{skin:SK.tan,hair:HR.black,top:0xb81c28,pants:0x1a1c24,shoe:0xe0e0d8},[['ponytail',HR.black],['cap',0xe8e4da],['lips'],['armband',0xf0f0e8],['watch'],['shoes',0xe0e0d8]],{w:.88,sleeve:'short'}),
 zhora:S_('zhora','wm',{skin:SK.fair,hair:HR.brown,top:0x55606e,top2:0x22324a,pants:0x22324a},[['cap',0x1c2028],['stubble'],['brows',HR.brown],['apron',0x2a3a55,.46],['toolbelt',0x3a2a1a],['wrench'],['boots',0x1c140c]],{w:1.05,sleeve:'short'}),
 nyura:S_('nyura','oldf',{skin:SK.old,hair:HR.white,top:0x2c2a34,pants:0x1c1a22,extra:0x3a3644},[['hood',0x26242e],['wrinkles'],['brows',HR.white],['skirt',0x1e1c24,.7,1.7],['scarf',0x4a5a54,.4],['cane'],['boots',0x121014]],{w:1.18,stoop:1.3}),
 zoya:S_('zoya','wf',{skin:SK.pale,hair:HR.blond,top:0x6a5418,top2:0xd89010,pants:0x3a3a34,legs:0x3a3a34},[['kerchief',0xc8a018],['braid',HR.blond],['vest',0xe07010,0xf0f0d8],['lips'],['case_',0x2a2a20],['boots',0x2a2418]],{}),
 osip:S_('osip','oldm',{skin:SK.tan,hair:HR.white,top:0x1c525a,pants:0x2a2e28,extra:0x1c525a,arm2:0x1c525a},[['beanie',0x9a4a18],['beard',HR.white,.1],['mustache',HR.white],['brows',HR.white],['wrinkles'],['coat',0xc8a018,.34,1.25],['boots',0x1a2a20]],{stoop:.5,w:1.02}),
 arkasha:S_('arkasha','cm',{skin:SK.pale,hair:HR.red,top:0x4a2c78,pants:0x2c2c3a,legs:0x2c2c3a},[['longhair',HR.red],['glasses',0x14141a],['headphones',0x2a2a30,0x40b0a0],['pockets',0x3a2260],['satchel',0x2a3428],['shoes',0x1c1c24]],{w:.84,sleeve:'long'}),
 pasha:S_('pasha','c2m',{skin:SK.fair,hair:HR.brown,top:0x24487a,pants:0x2a2a30},[['cap',0x1a2c50],['scarf',0xa82820,.3],['pockets',0x1a345a],['backpack',0x4a4238],['boots',0x241c14]],{hs:1.14,sleeve:'long'})};

const CAST={
 trader:S_('trader','oldm',{skin:SK.old,hair:HR.gray,top:0x5a4a30,pants:0x33302a,extra:0x3a2a18},[['ushanka',0x3a2c1c,0x8a7458],['beard',HR.gray,.17],['mustache',HR.gray],['wrinkles'],['coat',0x4a3c26,.36,1.3],['bandolier'],['gloves',0x2a1c10],['boots',0x1e160e]],{w:1.14}),
 girl:S_('girl','cf',{skin:SK.pale,hair:HR.black,top:0x2a2030,pants:0x1a141e,legs:0x2a1c24,shoe:0x140c10},[['longhair',HR.black],['lips',0x9a2438],['skirt',0x221a28,.66,1.9],['bowtie',0xb01828],['belt',0xff00ff],['pendant',0xff00ff],['buttons',0xb01828],['shoes',0x140c10]],{w:.95,sleeve:'short'}),
 man:S_('man','sm',{skin:SK.fair,hair:HR.brown,top:0x3a4250,top2:0xc8c4b8,pants:0x2a303a,extra:0x6a1a20},[['stubble'],['satchel',0x4a3018],['shoes',0x18120e]],{w:1.04}),
 memgirl:S_('memgirl','cf',{skin:SK.fair,hair:HR.chest,top:0xd8a028,pants:0x3a3050,legs:0xd8cabc,shoe:0x8a2028},[['pigtails',HR.chest,0xd82838],['skirt',0xd8a028,.34,2],['collar',0xf4ecdc],['shoes',0x8a2028]],{hs:1.24,sleeve:'short'}),
 memboy:S_('memboy','cm',{skin:SK.fair,hair:HR.blond,top:0x3a78b0,pants:0x33405a,legs:SK.fair},[['buttons',0xf0e8d8],['belt',0x5a3a18],['shoes',0x3a2418]],{hs:1.24,sleeve:'short'}),
 woman:S_('woman','c2f',{skin:SK.pale,hair:HR.chest,top:0x3a6a50,pants:0x33303a},[['longhair',HR.chest],['lips'],['lapels',0x2a5040],['skirt',0x2c4a3c,.55,1.5],['shoes',0x241a18]],{sleeve:'long',w:.95}),
 timka:S_('timka','c2m',{skin:SK.tan,hair:HR.black,top:0x8a6a14,pants:0x2c3020},[['cap',0xb83020],['scarf',0x2a6a50,.26],['backpack',0x3a4a60],['boots',0x2a1c10]],{hs:1.24,sleeve:'long'})};

// «кем был босс»: в воспоминаниях один и тот же актёр играет разных людей — у каждого свой облик
const MEM={
 zarubin:S_('m_zarubin','docm',{skin:SK.old,hair:HR.gray,top:0xc4c4bc,pants:0x34343c,top2:0x3a4a5a,arm1:0xc4c4bc},[['glasses',0x2a2a30],['wrinkles'],['tie',0x6a1a20],['coat',0xc4c4bc,.6,1.3],['pockets',0xb4b4ac],['shoes',0x18120e]],{}),
 alpha:S_('m_alpha','cow',{skin:SK.tan,hair:HR.gray,top:0x2e4a26,top2:0x7a6a48,pants:0x3a3020,extra:0x6a3a1a},[['flat',0x3a4020],['beard',HR.gray,.1],['mustache',HR.gray],['wrinkles'],['coat',0x2e4a26,.4,1.3],['belt'],['boots',0x2a1e10]],{w:1.12}),
 butcher:S_('m_butcher','chef',{skin:SK.fair,hair:HR.chest,top:0xc8c0b0,pants:0x33302c,extra:0xa02830},[['mustache',HR.chest],['brows',HR.chest],['apron',0x8a1c24,.55],['belly',0xc8c0b0,1.3],['boots',0x241c14]],{w:1.34}),
 driver:S_('m_driver','oldm',{skin:SK.fair,hair:HR.ash,top:0x22304c,pants:0x1a2236,extra:0x141c30},[['cap',0x182240],['mustache',HR.ash],['stubble'],['lapels',0x141c30],['buttons'],['armband',0xd89020],['boots',0x14100e]],{w:1.06}),
 chief:S_('m_chief','bald',{skin:SK.pale,top:0x3a7a72,pants:0x2a5a58,legs:0x2a5a58},[['glasses',0xb0b8c0],['brows',HR.ash],['coat',0xd8d8d0,.55,1.3],['vest',0xd8d8d0],['stetho'],['mask',0x8ac8d8],['shoes',0x20242a]],{sleeve:'long'}),
 kai:S_('m_kai','c3m',{skin:SK.fair,hair:0x0c0c14,top:0xc8ccd4,pants:0x22345e,arm1:0xc8ccd4},[['ponytail',0x0c0c14],['belt',0x2a4a8a],['cuffs',0x2a4a8a],['shoes',0x1a1c28]],{sleeve:'long'}),
 gromov:S_('m_gromov','sol',{skin:SK.tan,top:0x4a4628,top2:0x2e2a18,pants:0x343220},[['policecap',0x3a3a20],['mustache',HR.gray],['wrinkles'],['epaulets'],['medals'],['belt'],['boots',0x17100a]],{w:1.18}),
 mark:S_('m_mark','sm',{skin:SK.pale,hair:0x1a1020,top:0x1a1424,top2:0xe8e4ec,pants:0x141018,extra:0x1a1424},[['longhair',0x1a1020],['bowtie',0x7a2a9a],['tails',0x1a1424],['shoes',0x0c080e]],{w:.92}),
 sablin:S_('m_sablin','c3m',{skin:SK.sick,hair:0x0e0808,top:0x6a1c24,pants:0x2a2a34},[['stubble'],['satchel',0x3a2a1a],['armband',0xd8d0c0,-1],['shoes',0x1a1210]],{w:.96,sleeve:'short'}),
 lynx:S_('m_lynx','c3f',{skin:SK.fair,hair:HR.blond,top:0x1a7a6a,pants:0x22303a},[['ponytail',HR.blond],['cap',0x1a5a4a],['lips'],['armband',0xf0f0e8],['shoes',0xe0e0d8]],{sleeve:'long',w:.95}),
 inga:S_('m_inga','docf',{skin:SK.pale,hair:0x3a1a10,top:0xbcc8c0,pants:0x3a6a60,top2:0x5a8a70},[['bun',0x3a1a10],['nursecap'],['lips'],['coat',0xbcc8c0,.45,1.25],['redcross'],['shoes',0x2a3a34]],{})};

// случайные выжившие (событие «крик»)
const SURVIVORS=[
 S_('sv0','c2m',{skin:SK.fair,hair:HR.brown,top:0xb8862a,pants:0x2c3038},[['beanie',0x2a4a6a],['backpack',0x3a3a30],['boots',0x241c14]],{sleeve:'long'}),
 S_('sv1','c2f',{skin:SK.tan,hair:HR.black,top:0x3a6a50,pants:0x33283a},[['kerchief',0x2a6a58],['satchel',0x4a2a1a],['boots',0x241818]],{sleeve:'long'}),
 S_('sv2','bald',{skin:SK.dark,top:0x8a3a2a,pants:0x33302a,legs:0x33302a},[['beard',HR.black],['vest',0x3a3a2a],['boots',0x1e1a14]],{w:1.18,sleeve:'short'}),
 S_('sv3','oldf',{skin:SK.old,hair:HR.gray,top:0x5a3a6a,pants:0x3a2a30},[['wrinkles'],['glasses'],['skirt',0x5a3a2a,.55,1.5],['shoes',0x201814]],{w:1.1,stoop:.6}),
 S_('sv4','sf',{skin:SK.pale,hair:HR.blond,top:0x2a4a7a,top2:0xd0c8b8,pants:0x2a2a34},[['lips'],['scarf',0x2a5a8a],['case_',0x5a3018],['shoes',0x1c1418]],{})];

// ---------- незнакомцы открытого мира (скелет героя): тёмные, но каждый со своим силуэтом ----------
const MYST={
 0x60c8ff:S_('my_noshadow','sm',{skin:0x5a6670,hair:0x0a0a0e,top:0x101218,top2:0x3a4450,pants:0x0c0e12,extra:0x08090c},[['coat',0x101218,.55,1.3],['flat',0x14161c],['shoes',0x08080a]],{}),
 0xffd060:S_('my_lantern','cf',{skin:0x8a7a70,hair:0x2a2018,top:0x8a8470,pants:0x3a342a,legs:0x6a6458},[['longhair',0x2a2018],['skirt',0x8a8470,.55,1.9],['lantern']],{hs:1.22,scale:.72,sleeve:'short'}),
 0x7affb0:S_('my_watch','oldm',{skin:0x6a6660,hair:0x9a9a92,top:0x1e3028,pants:0x14201c,extra:0x6a5a28},[['mustache',0x9a9a92],['coat',0x1e3028,.62,1.4],['glasses',0xc8a840],['cross',0xc8a840,.3],['helmet',0x14140e],['cane']],{w:.9,stoop:.6}),
 0xff4050:S_('my_butcher','chef',{skin:0x70584c,hair:0x3a3430,top:0x6a645c,pants:0x1a1616,extra:0x5a0a10},[['apron',0x4a1014,.55],['beard',0x3a3430],['brows',0x3a3430],['mask',0x2a2024],['cleaver'],['belly',0x6a645c,1.25],['boots',0x14100e]],{w:1.38}),
 0xd8d0c0:S_('my_post','c2m',{skin:0x8a8a80,hair:0x2a2620,top:0x3a4a62,pants:0x222a38},[['cap',0x2a3a58],['coat',0x34425a,.4,1.25],['satchel',0x6a4a24],['buttons'],['boots',0x14100e]],{w:.92,stoop:.4})};

// ---------- люди-противники (скелет героя) ----------
const FOES={
 pure:[S_('pure','ninja',{skin:SK.sick,top:0x9aa0a0,top2:0x6a7276,pants:0x80888a,extra:0x8a1420,shoe:0x1a1c1e,hand:0x2a2e30},
   [['gasmask'],['hood',0x8a9092],['belt',0x2a2e30],['pouches',0x50565a],['armband',0xc01828],['gloves',0x2a2e30],['boots',0x22262a],['backpack',0x5a6266]],{})],
 lynx:[S_('lynx','c3f',{skin:SK.pale,hair:0x1a2420,top:0x2a5a4c,pants:0x1c342c,arm1:0x1c342c,hand:0x0e1a16},
   [['hood',0x23483c],['mask',0x10201c],['ears',0x23483c,0x8affd8],['cape',0x1e3c32],['belt'],['pouches',0x2a4438],['gloves',0x10201c],['boots',0x14221c]],{w:.95,sleeve:'long'})],
 kai:[S_('kai','ninja',{skin:SK.fair,hair:0x0c0c14,top:0x22345e,top2:0x3a4e80,pants:0x161e36,extra:0x7ab0ff,hand:SK.fair},
   [['ponytail',0x0c0c14],['coat',0x1c2a4c,.62,1.55],['belt',0x7ab0ff],['pauldron',0x3a4e80],['cuffs',0xc8d0e0],['boots',0x0e1220]],{w:1})],
 inga:[S_('inga','docf',{skin:SK.pale,hair:0x3a1a10,top:0x6e7a56,pants:0x333a2a,top2:0x566044,hand:0x40584c},
   [['bun',0x3a1a10],['nursecap'],['mask',0xc8d0c0],['goggles'],['coat',0x6e7a56,.55,1.35],['apron',0x34403a,.55],['redcross',.13,.46],['syringes'],['gloves',0x40584c],['boots',0x20241a]],{sleeve:'long'})],
 gromov:[S_('gromov','vik',{skin:SK.tan,hair:HR.gray,top:0x5a4424,pants:0x33281a,legs:0x33281a,extra:0x8a6a30,arm1:0x5a4424},
   [['helmet',0x4a4028],['armor',0x4a3a1e],['bandolier'],['medals'],['epaulets',0xffb050],['knees',0x2a2214],['gloves',0x1e160c],['boots',0x17100a]],{w:1.16,sleeve:'long'})],
 mark:[S_('mark','sm',{skin:0xc0a8a0,hair:0x1a1020,top:0x2e1a44,top2:0xe8e0e8,pants:0x1e1230,extra:0xe070ff,hand:0xe8e0e8},
   [['tophat',0x1a0e28,0xe070ff],['halfmask'],['tails',0x2e1a44],['bowtie',0xe070ff],['gloves',0xe8e0e8],['shoes',0x100a18]],{})],
 sablin:[S_('sablin','c3m',{skin:0x9a7a72,hair:0x0e0808,top:0x4a0e18,pants:0x24101a,arm1:0x4a0e18},
   [['longhair',0x0e0808],['coat',0x3a0a14,.66,1.6],['tubes',0xff4860],['mutant'],['stubble'],['belt',0x1a0a0e],['boots',0x14080a]],{w:1.08,sleeve:'short'})]};
Object.assign(A_,{
 ears(a,c,k){for(const s of[-1,1])a.n('head',c,s*.12,.31,-.03,.055,.16,.035,0,0,-s*.35).n('head',k,s*.115,.3,-.012,.022,.09,.01,0,0,-s*.35)},
 cape(a,c){a.f('torso',c,0,.23,-.06,.3,.84,.2,1.5,Math.PI*.5,Math.PI);for(let i=0;i<9;i++)a.n('torso',i%2?c:shade(c,1.35),-.4+i*.1,-.2,-.29-(i%2)*.02,.06,.2,.02,Math.PI)},
 pauldron(a,c){for(let i=0;i<4;i++)a.b('torso',i%2?c:shade(c,.7),-.25-i*.012,.6-i*.05,-.01,.13,.045,.22-i*.012,0,0,.5+i*.1)},
 nursecap(a){a.c('head',0xd8dccc,0,.225,0,.11,.085,.11,-.12).b('head',0xc01828,0,.235,.115,.02,.055,.008).b('head',0xc01828,0,.235,.115,.055,.02,.008)},
 syringes(a){for(let i=0;i<3;i++){const x=-.11+i*.11;a.c('torso',0xa8ff60,x,.1,.165,.018,.11).c('torso',0xc8d0d8,x,.18,.165,.006,.06)}},
 armor(a,c){a.b('torso',c,0,.4,.12,.46,.3,.1).b('torso',shade(c,.7),0,.17,.11,.36,.18,.08).b('torso',shade(c,.8),0,.38,-.24,.42,.42,.12);
  for(const s of[-1,1]){a.s('torso',c,s*.33,.56,-.02,.14,.11,.15).s('torso',shade(c,1.3),s*.36,.62,-.02,.05,.03,.05)}for(const i of[0,1])a.b('farm'+i,c,0,-.16,.035,.11,.19,.08).b('thigh'+i,c,0,-.2,.11,.14,.24,.05)},
 tophat(a,c,k){a.c('head',c,0,.262,-.01,.14,.24,.14).c('head',c,0,.147,-.01,.225,.022,.225).c('head',k,0,.177,-.01,.146,.045,.146)},
 halfmask(a){a.s('head',0xe8e4ec,.07,.04,.125,.085,.11,.06).b('head',0x1a1020,.064,.04,.183,.05,.018,.008)},
 tails(a,c){for(const s of[-1,1])a.b('torso',c,s*.1,-.3,-.23,.15,.68,.03,.22,0,s*.12).n('torso',c,s*.145,-.72,-.32,.075,.18,.016,Math.PI+.22,0,s*.12)},
 bowtie(a,c){for(const s of[-1,1])a.n('torso',c,s*.045,.6,.14,.035,.085,.015,0,0,s*Math.PI/2)},
 tubes(a,c){for(const s of[-1,1]){a.c('torso',0x8a929a,s*.11,.36,-.3,.062,.3).c('torso',c,s*.11,.36,-.355,.028,.22).line('torso',0x6a0a14,[s*.11,.52,-.3],[s*.3,.6,-.05],.035).line('torso',0x6a0a14,[s*.3,.6,-.05],[s*.34,.42,.06],.03)}},
 mutant(a){a.s('uarm0',0x3a1014,-.02,-.06,0,.11,.14,.11).s('farm0',0x3a1014,0,-.13,0,.085,.15,.085);for(let i=-1;i<2;i++)a.n('hand0',0xb4ab94,i*.03,-.15,.03,.014,.13,.014,Math.PI-.3,0,i*.2);a.n('uarm0',0x8a8472,-.11,.03,0,.03,.17,.03,0,0,1).n('uarm0',0x8a8472,-.11,-.11,-.03,.025,.13,.025,0,0,1.5)},
 badge(a){a.b('torso',0xd8a830,-.14,.46,.155,.06,.075,.014).b('torso',0xc8d0d8,.13,.47,.155,.09,.028,.012)},
 holster(a){a.b('thigh1',0x14161a,.1,-.1,0,.06,.19,.11).b('thigh1',0x2a2e34,.11,.02,-.02,.045,.08,.06,-.2)},
 policecap(a,c){a.c('head',c,0,.21,0,.19,.09,.19,-.08).d('head',c,0,.25,0,.215,.06,.215).c('head',0x0a0c10,0,.168,0,.194,.028,.196).b('head',0x0a0c10,0,.16,.205,.2,.018,.11,.22).s('head',0xd8a830,0,.215,.195,.03,.034,.012)},
 radio(a){a.b('torso',0x14161a,.17,.55,.13,.065,.12,.05).c('torso',0x14161a,.19,.65,.13,.008,.1).s('torso',0xff3030,.155,.615,.155,.012)},
 blood(a){for(const[b,x,y,z,r]of[['torso',.06,.34,.152,.07],['torso',-.11,.15,.135,.05],['torso',.02,.05,.14,.04],['head',.02,-.08,.162,.045],['farm0',0,-.2,.052,.035],['hand1',.0,-.06,.05,.04],['thigh0',.02,-.2,.11,.04]])a.s(b,0x5a060c,x,y,z,r,r*1.5,.012)},
 teeth(a){a.s('head',0x1a0406,0,-.07,.15,.06,.036,.02);for(let i=-2;i<3;i++)a.n('head',0xc8c0a8,i*.022,-.052,.168,.01,.026,.008,Math.PI).n('head',0xc8c0a8,i*.02,-.092,.165,.009,.02,.008)}});
const ZOMBIE={
 police:[S_('zpol0','sol',{skin:0x6a7a5c,top:0x46609a,pants:0x303c5c,top2:0x10162a,face:0x1a0a08},[['policecap',0x1a2848],['badge'],['belt',0x0e1014],['pouches',0x14161c],['holster'],['radio'],['blood'],['boots',0x0c0c10]],{}),
  S_('zpol1','c2m',{skin:0x78766a,hair:0x1a1410,top:0x506a9e,pants:0x2e3854,face:0x1a0a08},[['policecap',0x1a2848],['collar',0x2a3e6a],['tie',0x0c0e16],['badge'],['epaulets',0x6a7490],['belt',0x0e1014],['holster'],['blood'],['boots',0x0c0c10]],{sleeve:'long'})],
 doctor:[S_('zdoc0','docm',{skin:0x6a7a5c,hair:0x8a8a80,top:0xaeb2ac,pants:0x2a5a54,top2:0x2a6a60,face:0x1a0a08},[['coat',0xaeb2ac,.55,1.35],['pockets',0x9ea29c],['stetho'],['mask',0x6a9a9a],['blood'],['shoes',0x20242a]],{}),
  S_('zdoc1','docf',{skin:0x808a70,hair:0x3a2a1a,top:0xa4a8a6,pants:0x244a54,top2:0x2a6a60,face:0x1a0a08},[['coat',0xa4a8a6,.55,1.35],['redcross'],['stetho'],['blood'],['shoes',0x20242a]],{})]};

// ---------- сборка фигуры ----------
const ballG=new THREE.SphereGeometry(1,6,4).toNonIndexed();
const S0=1.05;   // рост людей рядом с героем
const BONE_KEYS=['torso','head','uarm0','uarm1','farm0','farm1','hand0','hand1','thigh0','thigh1','shin0','shin1','foot0','foot1'];
const DN=new V3(0,-1,0);
// развёртка «рабочей» фигуры: детали, цвета и переход в координаты каждой кости
function skeleton(spec,rig){const ch=D.chars[spec.id],a=D.arch[ch.a],J={};for(const k in a.J)J[k]=new V3(...a.J[k]).multiplyScalar(S0);
 const w=1+((spec.w||1)-1)*.3,C=new V3(...a.head).multiplyScalar(S0),R=a.r.map(v=>v*S0);
 const sy=J.S0.y,hy=J.H0.y,kt=(1.45-rig.hipY)/(sy-hy),sx=Math.abs(J.S1.x)*w,hx=Math.abs(J.H1.x)*w;
 const T={torso:p=>p.set(p.x*w,(p.y-hy)*kt+rig.hipY-.95,p.z*w),
  head:p=>p.sub(C).add(_p.set(0,.03,0))};
 const limb=(k,a_,b,len,w_)=>{const q=new THREE.Quaternion().setFromUnitVectors(_s.copy(b).sub(a_).normalize(),DN),ky=len/a_.distanceTo(b);
  T[k]=p=>{p.sub(a_).applyQuaternion(q);p.y*=ky;p.x*=w_;p.z*=w_;return p};return{q,ky}};
 const lw=1+(w-1)*.6;
 for(const i of[0,1]){
  limb('uarm'+i,J['S'+i],J['E'+i],rig.upper||J['S'+i].distanceTo(J['E'+i]),lw);
  const f=limb('farm'+i,J['E'+i],J['W'+i],rig.fore,lw),W=J['W'+i];
  T['hand'+i]=p=>{p.sub(W).applyQuaternion(f.q);p.y+=rig.handY;return p};
  limb('thigh'+i,J['H'+i],J['K'+i],rig.hipY-rig.kneeY,lw);
  const K=J['K'+i],A=J['A'+i],ks=(rig.kneeY-A.y)/(K.y-A.y);
  limb('shin'+i,K,A,rig.kneeY-A.y,lw);
  T['foot'+i]=p=>p.set((p.x-A.x)*lw,p.y-rig.footY,p.z-A.z)}
 return{ch,a,J,C,R,T,w,sx,hx,headY:J['S0'].y}}
// куда смотрит точка головы: доли радиуса от центра
function faceMarks(ch,arch){const n=ch.t.find(t=>t[0]==='e'),s=shapeOf(n,arch).P;let x=0,y=0,z=-9,k=0;
 for(let i=0;i<s.length;i+=3)if(s[i]>0){x+=s[i];y+=s[i+1];z=Math.max(z,s[i+2]);k++}return[x/k*S0,y/k*S0,z*S0]}

function applyBag(bag,out,fit,dirt,seed){const F=D.fabric,v=new V3;
 for(const k in bag.q){const M=out[k];if(!M||!fit[k])continue;for(const[g,c,m]of bag.q[k]){const q=g.index?g.toNonIndexed():g.clone();q.applyMatrix4(m);
   const p=q.attributes.position,col_=rgb(c,.18);
   for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);fit[k](v);p.setXYZ(i,v.x,v.y,v.z)}
   q.computeVertexNormals();const n=q.attributes.normal;
   for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),d=(1-dirt*vnoise(x*11+seed,y*11,z*11))*(n.getY(i)<-.3?.85:1);
    M.v([x,y,z],[n.getX(i),n.getY(i),n.getZ(i)],F[0]+F[2]*(((x+z)*4.3)%1+1)%1,F[1]+F[3]*((y*4.3)%1+1)%1,[col_[0]*d,col_[1]*d,col_[2]*d])}}}}

// ---------- поверхность туловища и ленты по ней ----------
const TAU=Math.PI*2,clamp_=(v,a,b)=>v<a?a:v>b?b:v;
function surface(p){let z0=9,z1=-9;for(let i=0;i<p.length;i+=3)if(p[i+1]>.02&&p[i+1]<.35){z0=Math.min(z0,p[i+2]);z1=Math.max(z1,p[i+2])}
 const zc=z0<z1?(z0+z1)/2:0,NA=24,cache={};
 const ring=j=>{if(cache[j])return cache[j];const y=j*.04,r=new Array(NA).fill(0);
  for(let i=0;i<p.length;i+=3){if(Math.abs(p[i+1]-y)>.045)continue;const x=p[i],z=p[i+2]-zc,k=(Math.round(Math.atan2(x,z)/TAU*NA)+NA)%NA;r[k]=Math.max(r[k],Math.hypot(x,z))}
  const q=r.map((v,k)=>{if(v)return v;for(let d=1;d<6;d++){const a=r[(k+d)%NA],b=r[(k+NA-d)%NA];if(a||b)return a&&b?(a+b)/2:a||b}return .13});
  return cache[j]=q.map((v,k)=>Math.max(v,(q[(k+1)%NA]+q[(k+NA-1)%NA])/2))};
 const rad=(a,y)=>{const Y=clamp_(y,0,.56)/.04,j=Math.floor(Y),ty=Y-j,K=((a/TAU*NA)%NA+NA)%NA,k=Math.floor(K),tk=K-k,L=r=>r[k]*(1-tk)+r[(k+1)%NA]*tk;return L(ring(j))*(1-ty)+L(ring(j+1))*ty};
 return{zc,rad,pt:(a,y,off)=>{const r=rad(a,y)+off;return[Math.sin(a)*r,y,zc+Math.cos(a)*r]}}}
// сетка точек: ряды сверху вниз, столбцы по кругу (спереди к +x)
function grid(M,G,color,dirt,seed){const F=D.fabric,rows=G.length-1,cols=G[0].length-1,N=[];
 for(let j=0;j<=rows;j++){N[j]=[];for(let i=0;i<=cols;i++){const a=G[j][Math.max(0,i-1)],b=G[j][Math.min(cols,i+1)],c=G[Math.max(0,j-1)][i],d=G[Math.min(rows,j+1)][i];
  const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-c[0],vy=d[1]-c[1],vz=d[2]-c[2];let n=[vy*uz-vz*uy,vz*ux-vx*uz,vx*uy-vy*ux],l=Math.hypot(...n);
  N[j][i]=l>1e-7?[n[0]/l,n[1]/l,n[2]/l]:[0,1,0]}}
 const put_=(j,i)=>{const q=G[j][i],c=color(i,j),d=1-dirt*vnoise(q[0]*11+seed,q[1]*11,q[2]*11)-.04*((i+j)&1);
  M.v(q,N[j][i],F[0]+F[2]*((i*.31)%1),F[1]+F[3]*((j*.37)%1),[c[0]*d,c[1]*d,c[2]*d])};
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){put_(j,i);put_(j+1,i);put_(j+1,i+1);put_(j,i);put_(j+1,i+1);put_(j,i+1)}}
const make=(rows,cols,f)=>{const G=[];for(let j=0;j<=rows;j++){const r=[];for(let i=0;i<=cols;i++)r.push(f(i/cols,j/rows,i,j));G.push(r)}return G};
// лямка или ремень по телу: точки [угол, высота]
function strap(M,S,path,w,color,off,dirt,seed,across){const c=rgb(color,.18),pts=[];
 for(let k=0;k<path.length-1;k++){const[a,y]=path[k],[b,z]=path[k+1];for(let i=0;i<(k===path.length-2?5:4);i++)pts.push([a+(b-a)*i/4,y+(z-y)*i/4])}
 const G=across?[pts.map(([a,y])=>S.pt(a,y+w/2,off)),pts.map(([a,y])=>S.pt(a,y-w/2,off))]
  :pts.map(([a,y])=>{const d=w/2/(S.rad(a,y)+off);return[S.pt(a-d,y,off),S.pt(a+d,y,off)]});
 grid(M,G,()=>c,dirt,seed)}
// ---------- подол: складки, неровный край; ниже бёдер две половины, привязанные к ногам ----------
function skirt(out,S,rig,hx,color,len,flare,open,dirt,seed,o={}){const c=rgb(color,.18),top=o.top??.1,hem=Math.max(.1-len,(rig.kneeY-.95)-.04),
  a0=o.a0??open,a1=o.a1??TAU-open,grow=clamp_((flare-1)*.1,.02,.07),off=o.off??.012,hipR=a=>Math.max(S.rad(a,.04),S.rad(a,.1)*.96);
 const fold=a=>Math.sin(a*11+seed*2)*.7+Math.sin(a*5-seed)*.3;
 const P=(a,y,under=0)=>{const t=clamp_((top-y)/(top-hem),0,1),w=clamp_((top-y)/.14,0,1),base=S.rad(a,Math.max(.04,y))*(1-w)+Math.max(hipR(a),S.rad(a,Math.max(.04,y))*(1-t))*w;
  const r=base+off*(.6+.4*w)+grow*Math.pow(t,1.3)+.014*Math.min(1,t*1.8)*fold(a)-under;return[Math.sin(a)*r,y,S.zc+Math.cos(a)*r]};
 const col=t=>a=>{const k=1-.22*t*Math.max(0,-fold(a))+.08*t*Math.max(0,fold(a));return[c[0]*k,c[1]*k,c[2]*k]};
 const jag=a=>.016*Math.sin(a*7+seed*3)+.014*(vnoise(a*4,seed,1)-.5);
 const part=(M,b0,b1,y0,y1,rows,cols,ragged,under,move)=>{const A=u=>b0+(b1-b0)*u;
  const G=make(rows,cols,(u,v)=>{const a=A(u),y=y0+(y1+(ragged?jag(a):0)-y0)*v,p=P(a,y,under*(1-v));return move?move(p):p});
  grid(M,G,(i,j)=>col(clamp_((top-(y0+(y1-y0)*j/rows))/(top-hem),0,1))(A(i/cols)),dirt,seed)};
 const cols=Math.max(3,Math.round((a1-a0)/TAU*20));
 if(o.rigid||top-hem<.22){part(out.torso,a0,a1,top,hem,4,cols,true,0);return}
 part(out.torso,a0,a1,top,-.085,3,cols,false,0);
 for(const i of[0,1]){const b0=i?a0:Math.max(a0,Math.PI-.1),b1=i?Math.min(a1,Math.PI+.1):a1;if(b1-b0<.15)continue;
  const sx=i?hx:-hx;part(out['thigh'+i],b0,b1,-.015,hem,4,Math.max(3,Math.round((b1-b0)/TAU*20)),true,.008+i*.002,p=>[p[0]-sx,p[1]+.95-rig.hipY,p[2]])}}
// ---------- головные уборы по форме черепа: запас, ровный край, козырёк; волосы выше края срезаны ----------
const HAT={cap:[.37,.4,.13],flat:[.43,.36,.12],beanie:[.32,.46,.13],kerchief:[.42,.95,.1],ushanka:[.38,.45,.18],helmet:[.33,.3,.25],beret:[.52,.3,.13],policecap:[.45,.25,.1],tophat:[.42,.15,.1]};
function hat(M,type,color,R,ey,color2,dirt,seed){const[b,sl,m]=HAT[type],base=ey+b,rimAt=a=>{let e=Math.asin(clamp_(base,-.9,.9));for(let k=0;k<6;k++)e=(e+Math.asin(clamp_(base+sl*Math.min(0,Math.cos(e)*Math.cos(a)),-.9,.9)))/2;return e};
 const pts=[];for(let i=0;i<M.p.length;i+=3){const x=M.p[i]/R[0],y=(M.p[i+1]-.03)/R[1],z=M.p[i+2]/R[2],l=Math.hypot(x,y,z);if(y>base-sl-.3&&l<1.45)pts.push(x/l,y/l,z/l,l)}
 const sup=(x,y,z)=>{let r=.95;for(let i=0;i<pts.length;i+=4)if(pts[i]*x+pts[i+1]*y+pts[i+2]*z>.93&&pts[i+3]>r)r=pts[i+3];return Math.min(r,1.3)};
 const NC=18,NR=5,rr=[];for(let j=0;j<=NR;j++){const row=[];for(let i=0;i<NC;i++){const a=i/NC*TAU,e0=rimAt(a),e=e0+(Math.PI/2-e0)*j/NR;row.push(sup(Math.cos(e)*Math.sin(a),Math.sin(e),Math.cos(e)*Math.cos(a)))}
  rr.push(row.map((v,i)=>Math.max(v,(v+row[(i+1)%NC]+row[(i+NC-1)%NC])/3)))}
 // точка: a — по кругу, t — от края (0) к макушке (1), k — раздуть, up — поднять
 const P=(a,t,k=1,up=0,fw=0)=>{const e0=rimAt(a),e=e0+(Math.PI/2-e0)*t,i=((Math.round(a/TAU*NC)%NC)+NC)%NC,j=Math.round(t*NR),r=(rr[j][i]+m)*k;
  return[Math.cos(e)*Math.sin(a)*r*R[0],.03+(Math.sin(e)*r+up)*R[1],(Math.cos(e)*Math.cos(a)*r+fw)*R[2]]};
 const c=rgb(color,.18),dk=[c[0]*.7,c[1]*.7,c[2]*.7],c2=rgb(color2??color,.2);
 const shell=(rows,f,col)=>grid(M,make(rows,NC,(u,v)=>f(u*TAU,1-v)),(i,j)=>col?col(i,j,rows):c,dirt,seed);
 const visor=(half,len,drop,col)=>grid(M,make(2,8,(u,v)=>{const a=(u-.5)*2*half,q=P(a,0,1.0),f=Math.pow(Math.cos((u-.5)*Math.PI*.92),.6)*v;return[q[0]*(1+.06*v),q[1]+(.04-drop*v*v-.1*(u-.5)*(u-.5)*v)*R[1],q[2]+len*f*R[2]]}),()=>col,dirt,seed);
 if(type==='cap'){shell(5,(a,t)=>P(a,t,1,.1*Math.sin(t*Math.PI)*(.5+.5*Math.cos(a))),(i,j,n)=>j===n-0?dk:c);visor(1.0,.72,.22,dk)}
 else if(type==='flat'){shell(5,(a,t)=>P(a,t,1+.16*Math.sin(Math.min(1,t*1.6)*Math.PI),-.16*t*t,.2*Math.sin(t*Math.PI)));visor(.85,.4,.16,dk)}
 else if(type==='beanie'){shell(6,(a,t)=>P(a,t,t<.2?1.07:1,.14*t*t),(i,j,n)=>j>=n-1?dk:(i&1?c:[c[0]*.9,c[1]*.9,c[2]*.9]))}
 else if(type==='beret'){shell(5,(a,t)=>{const n=Math.round(t*5),k=[1.04,1.14,1.34,1.12,.66,.02][n],q=P(a,0),hi=P(a,1)[1];
   return[q[0]*k+.34*R[0]*Math.min(1,t*2),n===0?q[1]-.02*R[1]:n===1?q[1]+.02*R[1]:n===2?q[1]+.17*R[1]:hi+[-.06,.02,.05][n-3]*R[1]-Math.sin(a)*.16*R[1]*t,q[2]*k-.05*R[2]*t]},(i,j,n)=>j===n?dk:c)}
 else if(type==='kerchief'){shell(5,(a,t)=>P(a,t,1+.02*Math.sin(a*9)*(1-t)),(i,j,n)=>j>=n-1?c2:(i%3?c:[c[0]*.85,c[1]*.85,c[2]*.85]));
   grid(M,make(3,6,(u,v)=>{const a=Math.PI+(u-.5)*2.2*(1-v*.9),q=P(a,0,1.03);return[q[0]*(1-.3*v),q[1]-v*.95*R[1],q[2]*(1+.12*Math.sin(v*2.6))-.06*v*R[2]]}),()=>c,dirt,seed)}
 else if(type==='ushanka'){const fur=(i,j)=>{const k=.8+.45*hsh(i,j,seed);return[c2[0]*k,c2[1]*k,c2[2]*k]};
   shell(6,(a,t)=>P(a,t,t<.34?1.13:1,.08*Math.sin(t*Math.PI)),(i,j,n)=>j>=n-2?fur(i,j):c);
   for(const s of[-1,1])grid(M,make(3,5,(u,v)=>{const a=s*(1.05+1.25*(s>0?u:1-u)),q=P(a,0,1.14);return[q[0]*(1-.1*v*v),q[1]-v*(.95-.35*Math.abs(u-.5))*R[1],q[2]*(1-.08*v)]}),fur,dirt,seed)}
 else if(type==='helmet'){shell(5,(a,t)=>P(a,t,t<.01?1.13:1+.08*Math.sin(t*Math.PI),t<.01?-.02:-.03*t*t),(i,j,n)=>j>=n-0?dk:c);
   grid(M,make(1,NC,(u,v)=>v?P(u*TAU,0,1.13,-.02):P(u*TAU,0,1.01,.02)),()=>dk,dirt,seed);visor(.75,.24,.1,dk)}
 if(type==='kerchief')for(const s of[-1,1])   // концы по щекам сходятся под подбородком
   grid(M,make(5,4,(u,v)=>{const a=s*(1.05+1.1*(s>0?u:1-u)),q=P(a,0,1.1+.14*Math.sin(v*Math.PI)),w=v*v,x=q[0]/R[0],y=(q[1]-.03)/R[1],z=q[2]/R[2];
     return[(x*(1-w)+s*.04*w)*R[0],.03+(y+(-1.22-y)*v)*R[1],(z*(1-w)+(.55+.12*(s>0?u:1-u))*w)*R[2]]}),()=>c,dirt,seed)
 return{P}}
// манжета: закрывает рваный край на локте и запястье
function cuff(M,y0,y1,grow,skin,seed,cloth){const p=M.p,ym=(y0+y1)/2,NC=8,r=new Array(NC).fill(0);let near=-1,best=9;
 for(let j=0;j<p.length;j+=3){const y=p[j+1],d=Math.abs(y-ym);if(d<best&&!(cloth&&skin(M.u[j/3*2],M.u[j/3*2+1]))){best=d;near=j/3}if(d>.05)continue;const k=(Math.round(Math.atan2(p[j],p[j+2])/TAU*NC)+NC)%NC;r[k]=Math.max(r[k],Math.hypot(p[j],p[j+2]))}
 const got=r.filter(v=>v);if(near<0||got.length<4)return;const avg=got.reduce((a,b)=>a+b)/got.length,q=r.map(v=>clamp_(v||avg,avg*.85,Math.min(.075,avg*1.2)));
 const c=[M.c[near*3],M.c[near*3+1],M.c[near*3+2]],u=M.u[near*2],w=M.u[near*2+1],bare=skin(u,w),k=bare?1:.78;
 if(bare)return;   // на голой коже кольцо смотрится как кукольный шарнир: там стык прячут нахлёст и шарик сустава
 const G=make(2,NC,(uu,v,i,j)=>{const a=uu*TAU,rad=q[i%NC]+[0,grow,.001][j]*(bare?.4:1);return[Math.sin(a)*rad,y0+(y1-y0)*v,Math.cos(a)*rad]});
 const tmp=new Mesh_();grid(tmp,G,()=>[c[0]*k,c[1]*k,c[2]*k],.05,seed);for(let i=0;i<tmp.p.length/3;i++)M.v([tmp.p[i*3],tmp.p[i*3+1],tmp.p[i*3+2]],[tmp.n[i*3],tmp.n[i*3+1],tmp.n[i*3+2]],u,w,[tmp.c[i*3],tmp.c[i*3+1],tmp.c[i*3+2]])}

// наплечник: находящие друг на друга изогнутые пластины, светлые потёртые кромки, заклёпки
function pauldron(M,s,at,rx,rz,color,n=3,seed=0,trim){const c=rgb(color,.25),edge=rgb(trim??0x9a968c,.2),mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];
 for(let k=0;k<n;k++){const e0=-.15+k*.5,e1=e0+.72,g=1-k*.085,G=make(3,10,(u,v)=>{const w=(u-.5)*2,el=s>0?e1+(e0-e1)*v:e0+(e1-e0)*v,ph=w*1.35*(1-.12*(1-v));
     const lip=(s>0?v:1-v)>.99?1.07:1;return[at[0]+s*Math.sin(Math.min(1.45,1.45-el))*rx*g*lip*Math.cos(ph*.55),at[1]+Math.cos(Math.min(1.45,1.45-el))*rx*.78*g*lip-.015*w*w-k*.012,at[2]+Math.sin(ph)*rz*g*lip]});
  if(s<0)for(const row of G)row.reverse();
  grid(M,G,(i,j)=>{const worn=vnoise(i*1.3+seed+k,j*1.3,s)>.66?.45:0;return j===0||j===3||i===0||i===10?mix(c,edge,.75):mix(k&1?[c[0]*.75,c[1]*.75,c[2]*.75]:c,edge,worn)},.2,seed)}}

function figure(spec,rig){const key=spec.id+'|'+rig.name;if(figCache[key])return figCache[key];
 const sk=skeleton(spec,rig),{ch,C,R,T}=sk,acc={};for(const[n,...p]of spec.acc||[])(acc[n]||(acc[n]=[])).push(p);
 const eye=faceMarks(ch,ch.a),ey=(eye[1]-C.y)/R[1],mouth=D.arch[ch.a].mouth;
 const out={},hairOut={},seed=seedOf(spec.id);for(const k of BONE_KEYS){out[k]=new Mesh_();hairOut[k]=new Mesh_(true)}
 const hatName=Object.keys(HAT).find(n=>acc[n]),HD=hatName&&HAT[hatName];
 const under=(x,y,z)=>y-(ey+HD[0]+Math.min(0,z)*HD[1]);   // >0 — под шапкой
 const col=s=>spec.c?.[s];
 // цвета частей
 const topC=rgb(col('top')??0x55606a,.22),panC=rgb(col('pants')??0x2c3038,.2),shoeC=rgb(acc.boots?.[0]?.[0]??acc.shoes?.[0]?.[0]??col('shoe')??0x2a1e18,.25);
 const hairC=rgb(col('hair')??0x2a1a10,.1),base=ch.s[0]==='a'&&ch.s!=='as'&&ch.s!=='as_m';
 const coatC=acc.coat&&rgb(acc.coat[0][0],.22),vestC=acc.vest&&rgb(acc.vest[0][0],.2),hipY_=sk.J.H0.y,shY=sk.J.S0.y,ankleY=sk.J.A0.y;
 const skinC=(()=>{if(!spec.tint)return[.93,.89,.86];return rgb(spec.tint)})();
 const gloveC=acc.gloves&&rgb(acc.gloves[0][0],.2);
 const dirt=spec.dirt??.22,blood=acc.blood?.9:spec.gore||0;
 function paint(c,x,y,z,role){const d=1-dirt*vnoise(x*9+seed,y*9,z*9)-(role===1||role===3?dirt*.9*Math.max(0,1-y/.75)*vnoise(x*5,y*5+seed,z*5):0);
  let r=c[0]*d,g=c[1]*d*.995,b=c[2]*d*.985;
  if(blood&&role!==5&&role!==7){const n=vnoise(x*8+seed*3,y*8,z*8)*.7+vnoise(x*23,y*23,z*23+seed)*.3;if(n>.82-blood*.12&&y<1.75){const k=Math.min(1,(n-(.82-blood*.12))*9);r+=(.34-r)*k;g+=(.03-g)*k;b+=(.03-b)*k}}
  return[r,g,b]}
 const P=[0,0,0],N=[0,0,0],v=new V3,nv_=new V3,n0=new V3;
 // вершина из фигуры в координаты кости
 const lim={};for(const i of[0,1]){lim['uarm'+i]=[-(rig.upper+.025),.055];lim['farm'+i]=[-(rig.fore+.008),.03];lim['thigh'+i]=[-(rig.hipY-rig.kneeY+.045),.1];lim['shin'+i]=[-(rig.kneeY-sk.J.A0.y+.04),.05]}
 function into(M,k,px,py,pz,nx,ny,nz,u,vv,c){v.set(px,py,pz);T[k](v);n0.set(px+nx*.01,py+ny*.01,pz+nz*.01);T[k](n0).sub(v).normalize();
  const L=lim[k];if(L){if(v.y<L[0])v.y=L[0];else if(v.y>L[1])v.y=L[1]}   // длинный треугольник не торчит за сустав
  M.v([v.x,v.y,v.z],[n0.x,n0.y,n0.z],u,vv,c)}
 for(const name of ch.t){const t=topo(name),S=shapeOf(name,ch.a),kind=name[0],body=kind==='b',hid=body&&bytes(ch.x);
  const src=S.P,nr=S.N,cnt=S.nv;
  const pos=new Float32Array(cnt*3);for(let i=0;i<cnt*3;i++)pos[i]=src[i]*S0;
  const colr=new Array(cnt),uvs=new Float32Array(cnt*2);
  for(let i=0;i<cnt;i++){const role=t.r[i];let x=pos[i*3],y=pos[i*3+1],z=pos[i*3+2],u=t.uv[i*2]/65535,w_=t.uv[i*2+1]/65535;
   if(body){const r=D.skins[ch.s][t.k[i]&3];u=r[0]+u*r[2];w_=r[1]+w_*r[3]}
   uvs[i*2]=u;uvs[i*2+1]=w_;
   let c=role===0?topC:role===1?panC:role===3?shoeC:role===4?skinC:role===5?[.95,.93,.9]:hairC;
   if(body&&t.k[i]===0){ // лицо: щетина, перчатки не здесь
    const qx=(x-C.x)/R[0],qy=(y-C.y)/R[1],qz=(z-C.z)/R[2];
    if((acc.stubble||acc.beard)&&qy<mouth+.22&&qz>-.1&&!(Math.abs(qx)<.34&&Math.abs(qy-mouth)<.09)){const k=.3*Math.min(1,(mouth+.22-qy)*6)*(.6+.8*hsh(i,1,seed));c=[c[0]*(1-k)+hairC[0]*k*.5,c[1]*(1-k)+hairC[1]*k*.5,c[2]*(1-k)+hairC[2]*k*.5]}
    if(acc.lips&&Math.abs(qx)<.3&&Math.abs(qy-mouth)<.075&&qz>.6)c=[c[0]*.95,c[1]*.84,c[2]*.85]}
   if(body&&t.k[i]===2&&gloveC)c=gloveC;
   let r_=body&&t.k[i]===2&&gloveC?0:role,out_=0;
   if(kind==='c'){ // пальто, жилет и голенища — это перекрашенная и чуть отставленная одежда
    const front=z>0&&Math.abs(x)<.03;
    if(acc.coat&&(role===0||y>hipY_+.02)&&!(front&&y>hipY_+.3)){c=coatC;r_=0;out_=.012}
    if(acc.boots&&y<ankleY+.24&&y<.6){c=shoeC;r_=3;out_=.012}}
   if(kind==='s')out_=.006;   // обувь чуть шире ступни — кожа не проступает
   if(out_){x+=nr[i*3]*out_;y+=nr[i*3+1]*out_;z+=nr[i*3+2]*out_;pos[i*3]=x;pos[i*3+1]=y;pos[i*3+2]=z}
   colr[i]=role===5?c:paint(c,x,y,z,r_);
  }
  let over=null;   // >0 — выше кромки шапки; у самой кромки волосы ещё и прижаты
  if(kind==='h'&&HD){over=new Float32Array(cnt);for(let i=0;i<cnt;i++){const qx=(pos[i*3]-C.x)/R[0],qy=(pos[i*3+1]-C.y)/R[1],qz=(pos[i*3+2]-C.z)/R[2],l=Math.hypot(qx,qy,qz),f=under(qx,qy,qz);over[i]=f-.04;
    if(f>(hatName==='kerchief'?-1.6:-.45)&&l>1.1){const k=hatName==='kerchief'?1:Math.min(1,(f+.45)/.3),s=1+(1.1/l-1)*k;pos[i*3]=C.x+qx*s*R[0];pos[i*3+2]=C.z+qz*s*R[2]}}}
  const hair=t.x===1;
  if(kind==='h'&&acc.hood)continue;   // под капюшоном волос не видно
  for(let f=0;f<t.i.length/3;f++){if(hid&&(hid[f>>3]>>(f&7)&1))continue;const mask=t.m[f],ids=[t.i[f*3],t.i[f*3+1],t.i[f*3+2]];
   let poly=ids.map(i=>[pos[i*3],pos[i*3+1],pos[i*3+2],nr[i*3],nr[i*3+1],nr[i*3+2],uvs[i*2],uvs[i*2+1],...colr[i],over?over[i]:0]);
   if(over&&poly.some(v=>v[11]>0)){const q=[];for(let k=0;k<3;k++){const a=poly[k],b=poly[(k+1)%3];if(a[11]<=0)q.push(a);if((a[11]<=0)!==(b[11]<=0)){const u=a[11]/(a[11]-b[11]);q.push(a.map((v,m)=>v+(b[m]-v)*u))}}if(q.length<3)continue;poly=q}
   for(let s=0;s<BONE_KEYS.length;s++){if(!(mask>>s&1))continue;const k=BONE_KEYS[s],M=(hair?hairOut:out)[k];
    for(let n=1;n<poly.length-1;n++)for(const v_ of[poly[0],poly[n],poly[n+1]])into(M,k,v_[0],v_[1],v_[2],v_[3],v_[4],v_[5],v_[6],v_[7],[v_[8],v_[9],v_[10]])}}
  // слои по форме: борода, шапки, маски, голенища
  const layer=(k,pick,off,color,role=0,shift,clamp_)=>{const F=D.fabric,c=rgb(color,.2);
   for(let f=0;f<t.i.length/3;f++){const ids=[t.i[f*3],t.i[f*3+1],t.i[f*3+2]];
    let cx=0,cy=0,cz=0;for(const i of ids){cx+=pos[i*3]/3;cy+=pos[i*3+1]/3;cz+=pos[i*3+2]/3}
    if(!(clamp_?ids.some(i=>pick(pos[i*3],pos[i*3+1],pos[i*3+2],t.m[f],t.k&&t.k[i])):pick(cx,cy,cz,t.m[f],t.k&&t.k[ids[0]])))continue;
    for(const i of ids){let x=pos[i*3]+nr[i*3]*off,y=pos[i*3+1]+nr[i*3+1]*off,z=pos[i*3+2]+nr[i*3+2]*off;if(shift){const d=shift(x,y,z);x+=d[0];y+=d[1];z+=d[2]}
     const g=role===7?.65+.7*hsh(Math.round(x*900),Math.round(y*500),Math.round(z*900)):1,pc=paint(c,x,y,z,role);
     into(out[k],k,x,y,z,nr[i*3],nr[i*3+1],nr[i*3+2],F[0]+F[2]*(((x+z)*4.3)%1+1)%1,F[1]+F[3]*((y*4.3)%1+1)%1,[pc[0]*g,pc[1]*g,pc[2]*g])}}};
  if(body){const Q=(x,y,z)=>[(x-C.x)/R[0],(y-C.y)/R[1],(z-C.z)/R[2]];
   const head=(fn,off,color,shift)=>layer('head',(x,y,z,m,isl)=>isl===0&&fn(...Q(x,y,z)),off,color,7,shift);
   const hc=col('hair')??0x2a1a10,lips=(x,y,z)=>Math.abs(x)<.34&&Math.abs(y-mouth)<.1&&z>.55;
   for(const[long=0]of acc.beard?[[acc.beard[0][1]||0]]:[]){const bc=shade(acc.beard[0][0],.9);
    head((x,y,z)=>y<mouth+.04&&y>-1.35&&z>-.05&&!lips(x,y,z),.011,bc,long&&((x,y,z)=>{const d=Math.max(0,(C.y+mouth*R[1])-y)/R[1];return[-x*d*.25,-d*long*.55,d*.015]}))}
   if(acc.mustache||acc.beard)head((x,y,z)=>y>mouth+.04&&y<mouth+.2&&Math.abs(x)<.44&&z>.6,.008,shade((acc.mustache||acc.beard)[0][0],.85));
   if(acc.mask)head((x,y,z)=>y<ey-.17&&y>-1.15&&z>-.15,.012,acc.mask[0][0]);
   if(acc.halfmask)head((x,y,z)=>x>0&&Math.abs(y-ey)<.3&&z>.45,.008,0xc8c4cc);
   if(acc.hood)head((x,y,z)=>z<.15&&y>-.75,.02,acc.hood[0][0]);
  }else if(kind==='c'){
   const J=sk.J,hy=J.H0.y,sy=J.S0.y,bit=(m,k)=>m>>BONE_KEYS.indexOf(k)&1;
  }
 }
 const body_=out.torso.p.slice(),S=surface(body_),hems=[];
 const full=Math.PI*2;
 if(acc.coat){const[c,len=.55,fl=1.45]=acc.coat[0];hems.push([c,len,fl,.13,{off:.016}]);strap(out.torso,S,[[0,.085],[Math.PI/2,.085],[Math.PI,.085],[Math.PI*1.5,.085],[full,.085]],.04,shade(c,.62),.013,dirt,seed,true)}
 for(const[c,len=.5,fl=1.7]of acc.skirt||[]){hems.push([c,len,fl,0,{}]);strap(out.torso,S,[[0,.095],[Math.PI/2,.095],[Math.PI,.095],[Math.PI*1.5,.095],[full,.095]],.03,shade(c,.7),.01,dirt,seed,true)}
 for(const[c,len=.5]of acc.apron||[]){
  grid(out.torso,make(5,6,(u,v)=>S.pt((u-.5)*(1.0+.7*v*v),.46-.36*v,.017+.004*Math.sin(u*9)*v)),()=>rgb(c,.18),dirt,seed);
  hems.push([c,len-.03,1.2,0,{a0:-1.05,a1:1.05,off:acc.skirt?.04:.022,top:.11}]);
  for(const s of[-1,1])strap(out.torso,S,[[s*.42,.45],[s*.5,.58],[s*1.2,.6]],.028,shade(c,.6),.02,dirt,seed);
  strap(out.torso,S,[[0,.1],[Math.PI/2,.1],[Math.PI,.1],[Math.PI*1.5,.1],[full,.1]],.028,shade(c,.6),.022,dirt,seed,true)}
 for(const[c,st]of acc.vest||[]){const top=sk.J.S0.y-sk.J.H0.y<.45?.47:.52,A=u=>.2+(full-.4)*u;
  const topY=a=>{const f=Math.atan2(Math.sin(a),Math.cos(a)),neck=Math.max(0,1-Math.abs(f)/.62),arm=Math.exp(-Math.pow((Math.abs(f)-Math.PI/2)/.42,2));return top-.17*neck-.2*arm};
  const col=rgb(c,.2),edge=rgb(shade(c,.6),.2);
  grid(out.torso,make(6,24,(u,v)=>{const a=A(u),y=topY(a)+(.055+.008*Math.sin(a*6+seed)-topY(a))*v;return S.pt(a,y,.014+.003*Math.sin(a*8)*v)}),(i,j)=>j===0||j===6||i===0||i===24?edge:col,dirt,seed);
  if(st)for(const y of[.13,.23])strap(out.torso,S,[[.2,y],[1.2,y],[2.2,y],[Math.PI,y],[4.1,y],[5.1,y],[full-.2,y]],.04,st,.021,dirt*.6,seed,true)}
 for(const[c]of acc.tails||[]){const k_=rgb(c,.18);for(const s of[-1,1])grid(out.torso,make(7,4,(u,v)=>{const w=s>0?u:1-u,a=Math.PI-s*(.06+w*(.85-.55*v)),y=.1-.6*v-(v===1?.05*(1-Math.abs(w-.3)):0),r=S.rad(a,clamp_(y,.06,.5))+.022+.05*v+.012*v*Math.sin(w*7);return[Math.sin(a)*r,y,S.zc+Math.cos(a)*r]}),
   (i,j)=>{const k=(i===0||i===4?.7:1)*(1-.2*(i&1)*(j/7));return[k_[0]*k,k_[1]*k,k_[2]*k]},dirt,seed)}
 for(const[c]of acc.armor||[]){const k_=rgb(c,.2),e=rgb(shade(c,1.9),.4);for(const back of[0,Math.PI])grid(out.torso,make(5,10,(u,v)=>{const a=back+(u-.5)*(1.9-.5*v),y=.53-.36*v-.06*Math.max(0,1-Math.abs(u-.5)*4)*(1-v),ridge=j=>0;return S.pt(a,y,.026+.012*Math.sin(v*Math.PI)+(Math.abs(u-.5)<.05?.008:0))}),
   (i,j)=>{if(i===0||i===10||j===0||j===5)return e;const k=(j===3?.62:1)*(vnoise(i*1.7,j*1.7+back,seed)>.68?1.35:1);return[k_[0]*k,k_[1]*k,k_[2]*k]},dirt,seed)}
 for(const[c,tail=.36]of acc.scarf||[]){const k_=rgb(c,.22),top=Math.min(.66,sk.J.S0.y-sk.J.H0.y+.2);
  grid(out.torso,make(3,16,(u,v)=>{const a=u*TAU,f=Math.max(0,Math.cos(a)),y=top+[.02,0,-.04,-.07][Math.round(v*3)]-.05*f*v,r=[.062,.092,.098,.085][Math.round(v*3)]+.006*Math.sin(a*7+v*5);return[Math.sin(a)*r*1.15,y,S.zc+Math.cos(a)*Math.max(r,(S.rad(a,.55)+.012)*v)]}),(i,j)=>{const k=(i&1?.86:1)*(j===3?.75:1);return[k_[0]*k,k_[1]*k,k_[2]*k]},dirt,seed);
  strap(out.torso,S,[[.3,top-.08],[.45,top-.08-tail*.5],[.42,top-.08-tail]],.06,c,.026,dirt,seed)}
 // ремни и лямки по телу
 const belt_=acc.belt?.[0]??acc.toolbelt?.[0];
 if(belt_||acc.toolbelt){const c=belt_?.[0]??(acc.toolbelt?0x5a3a18:0x3a2410);strap(out.torso,S,[[0,.085],[Math.PI/2,.085],[Math.PI,.085],[Math.PI*1.5,.085],[full,.085]],.05,c,.017,dirt,seed,true)}
 if(acc.backpack)for(const s of[-1,1])strap(out.torso,S,[[s*2.55,.42],[s*2.5,.57],[s*.55,.56],[s*.6,.4],[s*.75,.24]],.04,shade(acc.backpack[0][0],.6),.022,dirt,seed);
 for(const[c,s=1]of acc.satchel||[]){strap(out.torso,S,[[s*1.45,.09],[s*.55,.24],[-s*.25,.42],[-s*.7,.56]],.035,shade(c,.6),.024,dirt,seed);strap(out.torso,S,[[s*1.75,.09],[s*2.6,.27],[Math.PI+s*.3,.42],[Math.PI+s*.9,.56]],.035,shade(c,.6),.024,dirt,seed)}
 if(acc.bandolier)strap(out.torso,S,[[-.85,.55],[0,.36],[.55,.22],[1.2,.1]],.065,0x3a2410,.024,dirt,seed);
 if(acc.cape){const c=rgb(acc.cape[0][0],.2),fr=a=>Math.sin(a*9+seed)*.7+Math.sin(a*4)*.3;
  grid(out.torso,make(9,18,(u,v)=>{const a=Math.PI+(u-.5)*(2.5+.3*v),y=.58-.86*v+(v===1?.04*Math.sin(u*23+seed)+((Math.round(u*18)&1)?.035:-.02):0),r=S.rad(a,Math.max(.06,Math.min(.5,y)))+.03+.1*v+.03*v*fr(a);return[Math.sin(a)*r,y,S.zc+Math.cos(a)*r]}),
   (i,j)=>{const k=1-.3*Math.max(0,-fr(Math.PI+(i/18-.5)*2.6))*(j/9)-(vnoise(i*.7,j*.7,seed)>.72?.22:0);return[c[0]*k,c[1]*k,c[2]*k]},dirt,seed)}

 // накладные детали: старые примитивы, подогнанные под новые пропорции
 const bag=accessories(acc.helmet?spec.acc.filter(a=>a[0]!=='goggles'):spec.acc),F=D.fabric;
 const bands=[];{const p=out.torso.p;for(let i=0;i<p.length;i+=3){const b=Math.round((p[i+1]+.3)/.06);if(b<0||b>18)continue;const q=bands[b]||(bands[b]=[0,-9,9]);q[0]=Math.max(q[0],Math.abs(p[i]));q[1]=Math.max(q[1],p[i+2]);q[2]=Math.min(q[2],p[i+2])}}
 const band=y=>{let b=Math.round((Math.max(.02,Math.min(.56,y))+.3)/.06);return bands[b]||bands[b+1]||bands[b-1]||[.16,.1,-.12]};
 const radius=(k,y0,y1)=>{const p=out[k].p;let s=0,n=0;for(let i=0;i<p.length;i+=3)if(p[i+1]<=y0&&p[i+1]>=y1){s+=Math.hypot(p[i],p[i+2]);n++}return n?s/n:.05};
 const rad={uarm0:radius('uarm0',-.08,-.2),uarm1:radius('uarm1',-.08,-.2),farm0:radius('farm0',-.08,-.2),farm1:radius('farm1',-.08,-.2),thigh0:radius('thigh0',-.1,-.3),thigh1:radius('thigh1',-.1,-.3),shin0:radius('shin0',-.1,-.3),shin1:radius('shin1',-.1,-.3)};
 const OLD={uarm:.083,farm:.062,thigh:.115,shin:.095};
 const fit={head:p=>p.set(p.x*R[0]/.168,.03+(p.y-.03)*R[1]/.172,p.z*R[2]/.172),
  torso:p=>{if(p.y>.5)p.y=.5+(p.y-.5)*.45;const b=band(p.y),lo=p.y<.02,W=p.y>.3?.27:.235,fr=b[1]+.008,bk=b[2]-.008;
   p.x*=(b[0]+.008)/W*(lo?1.02:1);p.z=bk+(p.z+.2)/.355*(fr-bk);return p}};
 for(const k in OLD)for(const i of[0,1])fit[k+i]=p=>{const s=Math.max(.55,Math.min(1.1,(rad[k+i]+.004)/OLD[k]));p.x*=s;p.z*=s;return p};
 for(const i of[0,1]){fit['hand'+i]=p=>p.set(p.x,p.y+rig.handY+.055,p.z);fit['foot'+i]=p=>p}
 applyBag(bag,out,fit,dirt,seed);
 // шарики в суставах: при сгибе не открывается щель
 const ball=ballG;
 for(const i of[0,1])for(const k of['uarm','farm','thigh','shin']){const M=out[k+i],p=M.p;let r=0,n=0,near=-1,best=9;
  for(let j=0;j<p.length;j+=3){const y=p[j+1];if(Math.abs(y)<.035){const d=Math.hypot(p[j],p[j+2]);r+=d;n++;if(Math.abs(y)<best){best=Math.abs(y);near=j/3}}}
  if(n<4)continue;r=Math.min(r/n,k==='thigh'?.085:.07)*(k==='uarm'?.8:k==='shin'?.76:.84);
  const c=[M.c[near*3],M.c[near*3+1],M.c[near*3+2]],u=M.u[near*2],w_=M.u[near*2+1],s=ball.attributes.position,nn=ball.attributes.normal;
  for(let j=0;j<s.count;j++)M.v([s.getX(j)*r,s.getY(j)*r-(k==='uarm'?.012:0),s.getZ(j)*r],[nn.getX(j),nn.getY(j),nn.getZ(j)],u,w_,c)}
 const skinR=Object.values(D.skins[ch.s]),isSkin=(u,w)=>skinR.some(r=>u>=r[0]-.001&&u<=r[0]+r[2]+.001&&w>=r[1]-.001&&w<=r[1]+r[3]+.001);
 // короткий рукав: ровная подгибка поверх рваного края ткани
 for(const i of[0,1]){const M=out['uarm'+i];let low=0;for(let j=0;j<M.p.length/3;j++)if(!isSkin(M.u[j*2],M.u[j*2+1]))low=Math.min(low,M.p[j*3+1]);
  if(low<-.06&&low>-rig.upper+.07)cuff(M,low+.045,low-.004,.006,isSkin,seed,true)}
 for(const i of[0,1]){cuff(out['uarm'+i],-rig.upper+.045,-rig.upper-.012,.008,isSkin,seed);cuff(out['farm'+i],.022,-.048,.007,isSkin,seed);cuff(out['farm'+i],-rig.fore+.05,-rig.fore-.006,.008,isSkin,seed)}
 for(const[c,len,fl,open,o]of hems)skirt(out,S,rig,sk.hx,c,len,fl,open,dirt,seed,o);
 const pouch=acc.pouches?.[0]?.[0]??(acc.toolbelt?shade(acc.toolbelt[0][0]??0x5a3a18,1.2):null);
 if(pouch!==null){const bg=Bag();for(const a of[-.95,-.42,.5,1.05]){const p=S.pt(a,.035,.04);bg.b('torso',pouch,p[0],p[1],p[2],.075,.1,.052,0,a);const q=S.pt(a,.075,.048);bg.b('torso',shade(pouch,.75),q[0],q[1],q[2],.082,.035,.058,0,a)}
  applyBag(bg,out,{torso:p=>p},dirt,seed)}
 if(acc.belt||acc.toolbelt){const bg=Bag(),p=S.pt(0,.085,.024);bg.b('torso',0x9a8450,p[0],p[1],p[2],.06,.048,.018);applyBag(bg,out,{torso:q=>q},dirt,seed)}
 for(const[c]of acc.pauldron||[])for(const s of[-1,1])pauldron(out.torso,s,[s*(S.rad(s*Math.PI/2,.48)-.035),.51,S.zc],.105,.11,c,3,seed);
 if(hatName){const[c=0x3a3a40,c2]=acc[hatName][0];if(!['policecap','tophat'].includes(hatName)){const H=hat(out.head,hatName,c,R,ey,hatName==='ushanka'?c2??0x6a5a48:shade(c,.8),dirt,seed);
   if(hatName==='helmet'&&acc.goggles){const bg=Bag(),t=.2;for(const s of[-1,1]){const p=H.P(s*.33,t,1.04),q=H.P(s*.33,t,1.09);bg.c('head',acc.goggles[0][0]??0x3a2a18,p[0],p[1],p[2],.027,.02,.027,Math.PI/2-.25,0,0);bg.s('head',0x6ab0c0,q[0],q[1],q[2],.019,.019,.008,-.25)}
    applyBag(bg,out,{head:p=>p},0,seed);grid(out.head,make(1,18,(u,v)=>H.P(u*TAU,t+.05-.1*v,1.025)),()=>rgb(0x2a241c,.1),dirt,seed)}
   if(hatName==='kerchief'){const bg=Bag(),p=[0,.03-R[1]*.95,R[2]*.6];}}}
 const res={geo:{},mesh:{},S,sk,eye:[eye[0],eye[1]-C.y+.03,eye[2]-C.z]};
 for(const k of BONE_KEYS){const list=[out[k],hairOut[k]].filter(M=>M.p.length);if(list.length){res.mesh[k]=list;res.geo[k]=mergeGeo(list)}}
 return figCache[key]=res}
const figCache={};
function put(bone,g,spec){if(!bone||!g)return null;const m=new THREE.Mesh(g,MAT);m.userData.bl=1;m.userData.pp=spec.id;bone.add(m);return m}
// bones: {torso,head,uarm:[2],farm:[2],hand:[2],thigh:[2],shin:[2],foot:[2]}; что сидит на одной кости, склеено в один меш
function build(B,spec,rig){const F=figure(spec,rig),out={},by=new Map();
 for(const k of BONE_KEYS){const m=/^([a-z]+)(\d)?$/.exec(k),bone=m[2]?B[m[1]][+m[2]]:B[k];if(!bone||!F.mesh[k])continue;if(!by.has(bone))by.set(bone,[]);by.get(bone).push(k)}
 for(const[bone,ks]of by){const key=ks.join();let g=ks.length>1?F.geo[key]:F.geo[ks[0]];if(!g)g=F.geo[key]=mergeGeo(ks.flatMap(k=>F.mesh[k]));const q=put(bone,g,spec);for(const k of ks)out[k]=q}
 return F}
const own=(o,keep)=>{for(const c of[...o.children])if(c.isMesh&&!keep(c))o.remove(c)};
// длины костей обоих скелетов игры
const ACTOR={name:'a',hipY:.92,kneeY:.48,upper:.28,fore:.3,handY:-.3,footY:.48};
const HERO={name:'h',hipY:.92,kneeY:.49,upper:.3,fore:.24,handY:.07,footY:.07};

// ---------- скелет актёра (makeHuman): жители и катсцены ----------
function dressHuman(m,spec,keepBasic){const e=m.arms.map(a=>a.userData.e),k=m.legs.map(l=>l.userData.k);
 const keep=c=>m.eyes.includes(c)||c.userData.keep||keepBasic&&c.material.isMeshBasicMaterial&&!c.userData.det&&!c.userData.pp;
 const tail=m.g.userData.tail;if(tail)own(tail,()=>false);
 for(const b of[m.t,m.head,...m.arms,...e,...m.legs,...k])own(b,keep);
 const F=figure(spec,ACTOR),sk=F.sk,stoop=spec.stoop||0;
 m.arms.forEach((a,i)=>{a.position.set((i?1:-1)*sk.sx,.5,-.01+stoop*.08)});m.legs.forEach((l,i)=>l.position.x=(i?1:-1)*sk.hx);
 m.head.position.set(0,(sk.C.y-sk.headY)+.5-.03-stoop*.06,sk.C.z+stoop*.13);
 build({torso:m.t,head:m.head,uarm:m.arms,farm:e,hand:e,thigh:m.legs,shin:k,foot:k},spec,ACTOR);
 if(stoop){const t=m.t.children.find(c=>c.userData.pp===spec.id&&c.material===MAT);if(t){const g=t.geometry.clone(),p=g.attributes.position.array;for(let i=0;i<p.length;i+=3){const u=Math.max(0,p[i+1]-.1);p[i+2]+=u*u*stoop*.42}g.computeBoundingSphere();t.geometry=g}}
 // свои белые «огоньки» глаз видны, только когда их перекрашивают по сюжету (заражение)
 m.eyes.forEach((q,i)=>{q.position.set((i?1:-1)*F.eye[0],F.eye[1],F.eye[2]+.006);q.scale.set(.0143,.0187,.011);q.userData.ey=.0187;q.userData.eyeHide=1;q.visible=false});
 m.g.userData.pp=spec.id}
const eyeTick=m=>{const show=m.eye.color.getHex()!==0xffffff;for(const q of m.eyes)q.visible=show};
// ---------- подключение: актёры катсцен, торговец, ребёнок ----------
let story2=0;
function castOf(e){const s=e.src;if(typeof Hero!=='undefined'&&e.m===Hero.m)return'hero';if(typeof Girl!=='undefined'&&e.m===Girl.m)return'girl';
 if(typeof trader!=='undefined'&&e.m===trader.userData.h)return'trader';if(/story2\.js/.test(s))return['man','memgirl','memboy'][story2++];
 if(/story3\.js/.test(s))return'woman';if(/quest\.js/.test(s))return'timka';if(/x_events\.js/.test(s))return'survivor';return null}
const human=[];  // кому мигать глазами
function dressCast(e){const who=castOf(e);e.who=who;if(!who||who==='hero')return;if(who==='survivor')return;
 dressHuman(e.m,CAST[who],who==='timka');human.push(e.m);
 if(who==='girl'&&e.m.g.userData.ribbon)e.m.g.userData.ribbon.position.set(0,-.02,-.06)}
for(const e of HUMANS)dressCast(e);
let seen=HUMANS.length;
// герой в катсценах — тот же чёрный боец, что и в игре
function cineHero(){const e=HUMANS.find(q=>q.who==='hero');if(!e)return;const m=e.m,el=m.arms.map(a=>a.userData.e),k=m.legs.map(l=>l.userData.k);
 const body=b=>b.children.find(c=>c.userData.bl);if(!body(hero.t))return;
 for(const b of[m.t,m.head,...m.arms,...el,...m.legs,...k])own(b,c=>m.eyes.includes(c));
 if(m.gun&&window.WPN_GEO){own(m.gun,()=>false);if(!m.gun.userData.pp){m.gun.userData.pp=1;m.gun.add(WPN_GEO.prop('rifle'))}}
 const copy=(from,to,y=0,s=1)=>{const src=body(from);if(!src)return;const q=new THREE.Mesh(src.geometry,src.material);q.position.y=y;q.scale.setScalar(s);q.userData.bl=1;to.add(q)};
 copy(hero.t,m.t);copy(hero.head,m.head,0,.86);m.head.position.set(0,.78,0);
 m.arms.forEach((a,i)=>{a.position.x=(i?1:-1)*.3;copy(hero.arm[i].u,a);copy(hero.arm[i].f,el[i]);copy(hero.arm[i].h,el[i],-.3)});
 m.legs.forEach((l,i)=>{copy(hero.legs[i],l);copy(hero.legs[i].userData.k,k[i]);copy(hero.legs[i].userData.f,k[i],-.43)});
 for(const q of m.eyes)q.visible=false}
cineHero();
// девушка — в своей одежде, но вся чёрная, как герой, и лицо тоже; лента и глаза заражения остаются цветными
// материал с тем же холодным блеском по краям, что у героя
const GIRL_MAT=material(ATLAS,{alphaTest:.45});GIRL_MAT.onBeforeCompile=s=>{s.uniforms.pplRim=pplRim;s.fragmentShader='uniform vec3 pplRim;\n'+s.fragmentShader.replace('#include <fog_fragment>',
 'float pv=1.-saturate(dot(normalize(vViewPosition),normal));\ngl_FragColor.rgb+=diffuseColor.rgb*.25+pplRim*(pow(pv,2.2)*1.15+.035);\n#include <fog_fragment>')};GIRL_MAT.customProgramCacheKey=()=>'pplg';
function blackGirl(){const m=HUMANS.find(q=>q.who==='girl')?.m;if(!m)return;
 m.g.traverse(o=>{const c=o.isMesh&&o.geometry.attributes.color;if(!c||o.userData.blk||o.material.isMeshBasicMaterial||m.eyes.includes(o))return;o.userData.blk=1;
  const g=o.geometry.clone(),a=g.attributes.color;for(let i=0;i<a.count;i++){const r=a.getX(i),gr=a.getY(i),bl=a.getZ(i);
   if(r>.4&&bl>.4&&gr<r*.6&&bl>r*.7)a.setXYZ(i,.2,.23,.3); // отделка: тёмная сталь
   else if(r>gr*2.2&&r>.2)a.setXYZ(i,.34,.02,.05); // бант, пуговицы, губы: тёмно-красные
   else{const l=.075+(r*.3+gr*.55+bl*.15)*.07;a.setXYZ(i,l,l,l*1.2)}}a.needsUpdate=true;o.geometry=g;o.material=GIRL_MAT})}
blackGirl();
const start=Cine.start;Cine.start=function(){cineHero();blackGirl();return start.apply(this,arguments)};
// перед кадром воспоминания переодеваем «взрослого» в нужного человека
const actorOf=who=>HUMANS.find(e=>e.who===who)?.m;
function memLook(s){const bio=window.DOMAIN?.BIO||(typeof DOMAIN!=='undefined'?DOMAIN.BIO:null);let k=bio&&s.t&&Object.keys(bio).find(k=>bio[k][0]===s.t);
 if(!k&&(s.who==='Z'||s.at==='memory'&&/Зарубин/.test(s.t||'')))k='zarubin';if(!k||!MEM[k])return;
 const m=actorOf(k==='lynx'||k==='inga'?'woman':'man');if(m&&m.g.userData.pp!==MEM[k].id){dressHuman(m,MEM[k]);if(m.g.userData.ribbon)m.g.userData.ribbon.visible=false}}
const nextP=Cine.next;Cine.next=function(){const s=this.shots[this.i+1];if(s)memLook(s);return nextP.apply(this,arguments)};
const poseP=Actor.prototype.pose;Actor.prototype.pose=function(p){
 if(p==='reach'){const e=HUMANS.find(q=>q.m===this.m);if(e&&(e.who==='survivor'||/x_events\.js/.test(e.src))){e.who='survivor';const s=SURVIVORS[Math.floor(Math.random()*SURVIVORS.length)];dressHuman(this.m,s);if(!human.includes(this.m))human.push(this.m)}}
 return poseP.apply(this,arguments)};

// жители открытого мира создаются по мере надобности: переодеваем, как только появились
function dressNpcs(){const actors=window.OPENW?.actors;if(!actors)return;
 for(const id in actors){const a=actors[id];if(a.ppDone)continue;const s=NPCS[id];if(!s)continue;a.ppDone=1;dressHuman(a.m,s);human.push(a.m);
  if(a.m.gun?.visible&&window.WPN_GEO){own(a.m.gun,()=>false);a.m.gun.add(WPN_GEO.prop('rifle'))}}}

// ---------- люди-противники: скелет героя ----------
const heroBones=h=>({torso:h.t,head:h.head,uarm:h.arm.map(a=>a.u),farm:h.arm.map(a=>a.f),hand:h.arm.map(a=>a.h),thigh:h.legs,shin:h.legs.map(l=>l.userData.k),foot:h.legs.map(l=>l.userData.f)});
// у героя плечи расставлены широко — людям ставим свои, рука тянется к той же точке
const ik0=ik;ik=function(arm,tx,ty,tz,side){const sx=arm.u.userData.sx;if(!sx)return ik0.apply(this,arguments);
 const d=side*(.3-sx);ik0(arm,tx+d,ty,tz,side);arm.u.position.x-=d;arm.f.position.x-=d;arm.h.position.x-=d};
function heroFit(h,spec){const F=figure(spec,HERO),sk=F.sk;
 h.arm.forEach(a=>a.u.userData.sx=sk.sx+.012);h.legs.forEach((l,i)=>l.position.x=(i?1:-1)*sk.hx);
 h.head.position.set(0,(sk.C.y-sk.headY)+.5-.03,sk.C.z);return F}
function dressFoe(h,spec,dropBasic){const B=heroBones(h);
 const keep=c=>c.userData.keep&&!c.userData.pp||c.userData.heart||!dropBasic&&c.material.isMeshBasicMaterial&&!c.userData.det&&!c.userData.pp;
 for(const b of Object.values(B).flat())own(b,keep);
 heroFit(h,spec);const F=build(B,spec,HERO);h.g.userData.pp=spec.id;return F}
// ---------- люди-боссы: вместо брусков и конусов из их «образов» — ткань и гнутые пластины ----------
function restyle(m,kind,F){const L_=m.look,h=m.h;if(!L_)return;const S=F.S,T=h.t,seed=seedOf(kind),TAU_=Math.PI*2;
 const drop=(...hex)=>{L_.parts=L_.parts.filter(q=>{if(q.parent!==T||!hex.includes(q.material.color?.getHex()))return true;T.remove(q);L_.live=L_.live.filter(l=>l[0]!==q);return false})};
 const add=(build_,pivotY)=>{const M=new Mesh_();build_(M);const g=M.geo(),q=new THREE.Mesh(g,MAT);if(pivotY!==undefined){g.translate(0,-pivotY,-S.zc);g.computeBoundingSphere();q.position.set(0,pivotY,S.zc)}
  q.userData.keep=q.userData.noflash=true;T.add(q);L_.parts.push(q);return q};
 // плащ: складки по кругу, рваный подол, колышется
 const cloak=(color,top,hem,half,wide,split=0)=>{const c=rgb(color,.2),fr=a=>Math.sin(a*10+seed)*.7+Math.sin(a*4.3)*.3;
  const q=add(M=>{for(const side of split?[-1,1]:[0])grid(M,make(8,split?8:18,(u,v)=>{const w=split?side*(split+u*(half-split)*(1-.35*v*v)):(u-.5)*2*half,a=Math.PI+(side<0?-1:1)*0+(split?(side<0?w:w):w),y=top+(hem-top)*v+(v===1?(Math.round(u*(split?8:18))&1?.05:-.01)*(split?.4:1):0),
      r=S.rad(a,clamp_(y,.06,.5))+.045+wide*v+.028*v*fr(a);return[Math.sin(a)*r,y,S.zc+Math.cos(a)*r]}).map(r=>side<0?r.reverse():r),
     (i,j)=>{const a=Math.PI+(i/(split?8:18)-.5)*half*2,k=(j===8?.55:1)*(1-.34*Math.max(0,-fr(a))*(j/8))*(vnoise(i*.8+seed,j*.8,side)>.7?.72:1);return[c[0]*k,c[1]*k,c[2]*k]},.22,seed)},top);
  L_.live.push([q,(o,l,k,b,r)=>{o.rotation.x=Math.sin(l.t*2.6)*.035+k*(.4+Math.sin(l.t*11)*.08)},q.position.clone(),q.rotation.clone(),q.scale.clone()])};
 // накидка на плечах с зубчатым краем
 const mantle=(color,y1,jag,k_=1)=>{const c=rgb(color,.2),sx=F.sk.sx+.085*k_;add(M=>grid(M,make(3,20,(u,v)=>{const a=u*TAU_,side=Math.abs(Math.sin(a)),y=[.66,.62,.56,y1+.05*side*side][Math.round(v*3)]+(v===1?(Math.round(u*20)&1?-jag:jag*.3):0),
    rx=[.085,.17,sx,sx+.015][Math.round(v*3)],rz=Math.max(rx*.5,S.rad(a,Math.min(.52,y))+.02+.02*v);return[Math.sin(a)*rx,y,S.zc+Math.cos(a)*rz]}),(i,j)=>{const k=j===3?(i&1?.62:.85):j===0?.7:i&1?1:.86;return[c[0]*k,c[1]*k,c[2]*k]},.25,seed))};
 const plates=(sides,color,n,rx,rz,trim)=>add(M=>{for(const s of sides)pauldron(M,s,[s*(F.sk.sx-.01),.51,S.zc],rx,rz,color,n,seed+s,trim)});
 if(kind==='lynx'){drop(0x142a22,0x1c3a30,0x0e241e,0x8a9a90);mantle(0x1e3c32,.43,.055);
  // два клинка крест-накрест в ножнах за спиной
  add(M=>{const bg=Bag(),z=S.zc-S.rad(Math.PI,.35)-.075;for(const s of[-1,1]){const rz=s*.62,at=d=>[-Math.sin(rz)*d,.3+Math.cos(rz)*d,z-(s>0?.022:0)];
     let p=at(-.04);bg.b('torso',0x10201c,p[0],p[1],p[2],.05,.54,.026,0,0,rz);p=at(-.3);bg.b('torso',0x6a7a72,p[0],p[1],p[2],.056,.04,.032,0,0,rz);p=at(.245);bg.b('torso',0x8a9a90,p[0],p[1],p[2],.11,.026,.036,0,0,rz);p=at(.33);bg.c('torso',0x2a1c14,p[0],p[1],p[2],.019,.15,.019,0,0,rz);p=at(.415);bg.s('torso',0x8a9a90,p[0],p[1],p[2],.024)}applyBag(bg,{torso:M},{torso:p=>p},.2,seed)})}
 if(kind==='kai')drop(0x223a6a,0x2a4a80);   // наплечники у него уже свои
 if(kind==='gromov'){drop(0x5a3a18,0xffb050,0x9a9aa4,0x2a1c10,0x3a3018);plates([-1,1],0x4a4430,3,.105,.11,0x9a8a60);cloak(0x33241a,.1,-.46,1.15,.06,.12);
  add(M=>{const bg=Bag();bg.b('torso',0x3c4028,0,.33,-.27,.34,.38,.13).b('torso',0x2a2c1c,0,.3,-.345,.22,.19,.04).c('torso',0x6a5a38,0,.56,-.27,.065,.38,.065,0,0,Math.PI/2);for(const x of[-.12,.12])bg.b('torso',0x241c10,x,.56,-.27,.03,.15,.15);applyBag(bg,{torso:M},{torso:p=>p},.3,seed)})}
 if(kind==='mark'){drop(0x2a1438,0x1c0c28);   // фалды фрака — из одежды фигуры
  // высокий концертный воротник
  const c=rgb(0x4a2068,.15),e=rgb(0xc890e0,.2);add(M=>grid(M,make(3,14,(u,v)=>{const a=Math.PI+(u-.5)*4.3,back=Math.pow(Math.max(0,-Math.cos(a)),.6),y=.585+(.07+.15*back)*(1-v),r=.1+.085*(1-v)*(.5+back*.5);return[Math.sin(a)*(r+.035),y,S.zc+Math.cos(a)*r]}),(i,j)=>j===0||i===0||i===14?e:c,.1,seed))}
 if(kind==='sablin'){drop(0x4a0814,0x6a1020);cloak(0x5a0a18,.57,-.56,1.45,.13);plates([-1,1],0x6a1020,4,.14,.135,0xc09848)}
}
// неподвижные детали образа на одной кости и из одного материала — одним мешем
function fuse(m){const L_=m.look;if(!L_)return;const live=new Set(L_.live.map(l=>l[0])),by=new Map();
 for(const q of L_.parts){if(live.has(q)||q.material.transparent||q.children.length)continue;const k=q.parent.uuid+q.material.uuid;(by.get(k)||by.set(k,[]).get(k)).push(q)}
 for(const list of by.values()){if(list.length<2)continue;const names=list[0].material===MAT?['position','normal','uv','color']:['position','normal'],data=names.map(()=>[]);
  for(const q of list){const g=q.geometry.index?q.geometry.toNonIndexed():q.geometry.clone();q.updateMatrix();g.applyMatrix4(q.matrix);names.forEach((n,i)=>{for(const v of g.attributes[n].array)data[i].push(v)})}
  const g=new THREE.BufferGeometry();names.forEach((n,i)=>g.setAttribute(n,new THREE.Float32BufferAttribute(data[i],n==='uv'?2:3)));g.computeBoundingSphere();
  const one=new THREE.Mesh(g,list[0].material);one.userData.keep=one.userData.noflash=true;list[0].parent.add(one);for(const q of list)q.parent.remove(q);L_.parts=L_.parts.filter(q=>!list.includes(q));L_.parts.push(one)}}
for(const k in FOES){const K=KIND[k];if(!K)continue;const make_=K.make;K.make=function(){const m=make_.apply(this,arguments),F=dressFoe(m.h,FOES[k][0]);restyle(m,k,F);fuse(m);return m}}

// незнакомец (одна фигура на всех, облик зависит от того, кто пришёл)
const figures=[];
const mkHero=makeHero;makeHero=function(){const h=mkHero.apply(this,arguments);if(/x_mystery\.js/.test(String(new Error().stack)))figures.push({h,c:0});return h};
function mysteryTick(){for(const f of figures){if(!f.h.g.visible)continue;const mask=f.h.head.children.filter(c=>c.userData.noflash&&c.material?.isMeshBasicMaterial);if(!mask.length)continue;
 const c=mask[0].material.color.getHex();if(c===f.c)continue;f.c=c;const s=MYST[c];
 if(!s){continue}  // двойник — это сам герой, его силуэт не меняем
 const B=heroBones(f.h);for(const b of Object.values(B).flat())own(b,q=>mask.includes(q)||q.userData.keep);
 const F=heroFit(f.h,s);build(B,s,HERO);for(const q of mask){q.position.x=Math.sign(q.position.x)*F.eye[0];q.position.y=F.eye[1];q.position.z=F.eye[2]+.01}f.h.g.scale.setScalar(s.scale||1)}}

// ---------- заражённые полицейские и врачи: то же тело, что у остальных заражённых, в форме и халате ----------
const zraw=(t,T)=>new T(bytes(t).buffer),zcache={};
function zgeo(part,c,key){const id=part+'|'+key;if(zcache[id])return zcache[id];const[p,u,i,b]=ZCITY.parts[part],q=zraw(p,Int16Array),t=zraw(u,Int16Array),P=new Float32Array(q.length),U=new Float32Array(t.length);
 for(let k=0;k<q.length;k++){const a=k%3;P[k]=b[a]+q[k]/10000*(b[a+3]-b[a])}for(let k=0;k<t.length;k++)U[k]=t[k]/10000;
 let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(new THREE.BufferAttribute(zraw(i,Uint16Array),1));g.computeVertexNormals();g=g.toNonIndexed();
 const pp=g.attributes.position,C=new Float32Array(pp.count*3),col_=c===null?[1,1,1]:rgb(c,.15).map(v=>Math.min(1,v*1.25));
 for(let k=0;k<pp.count;k++){const d=c===null?1:1-.3*vnoise(pp.getX(k)*11,pp.getY(k)*11,pp.getZ(k)*11);C.set([col_[0]*d,col_[1]*d,col_[2]*d],k*3)}
 g.setAttribute('color',new THREE.BufferAttribute(C,3));return zcache[id]=g}
let zmats=null;
function zombieMats(){if(zmats)return zmats;
 const skin=new THREE.Texture(),cloth=new THREE.Texture(),img=new Image();
 img.onload=()=>{skin.image=img;skin.needsUpdate=true;
  // для одежды — тот же атлас без зелени кожи: складки и пятна остаются, цвет задаёт форма
  const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const x=c.getContext('2d');x.drawImage(img,0,0);const d=x.getImageData(0,0,c.width,c.height),a=d.data;
  for(let i=0;i<a.length;i+=4){const r=a[i],g=a[i+1],b=a[i+2],l=Math.min(255,60+(r*.3+g*.55+b*.15)*2.3);if(r>g*1.55&&r>45){a[i]=Math.min(255,r*2);a[i+1]=g;a[i+2]=b}else a[i]=a[i+1]=a[i+2]=l}
  x.putImageData(d,0,0);cloth.image=c;cloth.needsUpdate=true};img.src=ZCITY.tex;
 const mk_=map=>new THREE.MeshToonMaterial({map,vertexColors:true,gradientMap:SM.gradientMap,side:THREE.DoubleSide});
 return zmats={skin:mk_(skin),cloth:mk_(cloth)}}
// халат заражённого врача: верх на тазу, полы разрезаны и идут за бёдрами
function zcoat(j,[c,len=.55,fl=1.45],id){let G=zcache['coat|'+id];
 if(!G){const L=j.l0.position,pts=[],ly=L.y+.03;for(const k of['hips','chest']){const p=zgeo(k,null,'surf').attributes.position,at=k==='chest'?j.chest.position:{x:0,y:0,z:0};for(let i=0;i<p.count;i++)pts.push(p.getX(i)+at.x,p.getY(i)+at.y-ly,p.getZ(i)+at.z)}
  const out={torso:new Mesh_(),thigh0:new Mesh_(),thigh1:new Mesh_()},S=surface(pts),hx=Math.abs(L.x),seed=seedOf(id);
  skirt(out,S,{hipY:.92,kneeY:.92+j.k0.position.y},hx,c,len,fl,.16,.34,seed,{top:.16,off:.022});
  G=zcache['coat|'+id]={};for(const k in out){const M=out[k];for(let i=0;i<M.p.length;i+=3){if(k==='torso')M.p[i+1]+=ly;else M.p[i+2]-=L.z}G[k]=M.geo()}}
 for(const[k,bone]of[['torso',j.hips],['thigh0',j.l0],['thigh1',j.l1]]){const m=new THREE.Mesh(G[k],MAT);m.userData.pp=id;bone.add(m)}}
const zPrev=makeUndead;makeUndead=function(type,o,scale,style){const z=zPrev.apply(this,arguments);const list=ZOMBIE[type];if(!list||window.BL_OFF||!window.ZCITY)return z;
 const vi=Math.floor(Math.random()*list.length),s=list[vi],j=z.j,Z=zombieMats(),acc={};for(const[n,...p]of s.acc)acc[n]=p;
 const mine=c=>c.isMesh&&!c.userData.noflash&&!c.userData.keep&&c.material!==eyeMat&&!c.material.isMeshBasicMaterial;
 // оторванное остаётся оторванным
 const gone=k=>/^[eh][01]/.test(k)?!j['h'+k[1]].children.some(mine):/^[kf][01]/.test(k)?!j['f'+k[1]].children.some(mine):false,lost=Object.keys(ZCITY.parts).filter(gone);
 const long=s.sleeve==='long'||type==='doctor',top=acc.coat?acc.coat[0]:s.c.top,pants=s.c.pants,shoe=acc.boots?.[0]??acc.shoes?.[0]??0x17120f;
 const colOf=k=>k==='head'||k==='neck'||k[0]==='h'&&k.length===2||k[0]==='e'&&!long?null:k[0]==='f'?shoe:k==='hips'||k[0]==='l'||k[0]==='k'?pants:top;
 for(const k in ZCITY.parts){const bone=j[k];if(!bone||lost.includes(k))continue;for(const c of bone.children.filter(mine))bone.remove(c);
  const c=colOf(k),m=new THREE.Mesh(zgeo(k,c,s.id),c===null?Z.skin:Z.cloth);m.userData.pp=s.id;bone.add(m)}
 for(const c of j.jaw.children.filter(mine))j.jaw.remove(c);
 // накладки формы
 const key=s.id+'|'+lost.join();let F=zcache[key];
 if(!F){F=zcache[key]={};const map={torso:'chest',head:'head',thigh1:'l1',uarm0:'s0',uarm1:'s1'},out={};for(const k in map)if(!lost.includes(map[k]))out[k]=new Mesh_();
  const bag=accessories(s.acc.filter(a=>a[0]!=='blood'&&a[0]!=='teeth'));
  const fit={head:p=>p.set(p.x*.73,.078+(p.y-.03)*.95,.055+p.z*.83),
   torso:p=>{p.y-=.08;if(p.y>.55){return p}const hi=Math.min(1,Math.max(0,p.y/.4));p.x*=.8+.12*hi;p.z=-.145+(p.z+.2)/.355*(.3+.035*hi);return p},
   thigh1:p=>p,uarm0:p=>p,uarm1:p=>p};
  applyBag(bag,out,fit,.3,seedOf(s.id));
  for(const k in out)if(out[k].p.length)F[map[k]]=out[k].geo()}
 for(const k in F){if(!j[k])continue;const m=new THREE.Mesh(F[k],MAT);m.userData.pp=s.id;j[k].add(m)}
 if(acc.coat)zcoat(j,acc.coat,s.id)
 return z};

const updPrev=update;update=function(dt){updPrev(dt);
 while(seen<HUMANS.length)dressCast(HUMANS[seen++]);
 dressNpcs();mysteryTick();for(const m of human)if(m.g.visible)eyeTick(m)};
const framePrev=Cine.frame;Cine.frame=function(dt){framePrev.apply(this,arguments);if(this.on)for(const m of human)eyeTick(m)};

window.PEOPLE_MODELS={figure,NPCS,CAST,MEM,memLook,SURVIVORS,MYST,FOES,ZOMBIE,dressHuman,dressFoe,dressNpcs,build,cineHero};
})();
