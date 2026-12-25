// Модели окружения: дома, многоэтажки, дороги, машины, деревья, заборы, ящики, мебель, ориентиры районов.
// Всё строится кодом из простых форм, цвет — в вершинах. Неподвижное склеивается в один меш на кусок карты,
// каждая вещь — в один меш, поэтому вызовов отрисовки не больше прежнего. Коллизии и порядок случайных чисел не меняются.
const worldG=()=>G;
(()=>{
const PI=Math.PI,HP=PI/2;

// ---------------- формы ----------------
const raw=g=>{if(g.index)g=g.toNonIndexed();return{p:g.attributes.position.array,n:g.attributes.normal.array}};
const flatN=g=>{if(g.index)g=g.toNonIndexed();g.computeVertexNormals();return raw(g)};
function tris(list){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(list),3));g.computeVertexNormals();return raw(g)}
const SH={
 box:raw(new THREE.BoxGeometry(1,1,1)),
 q:raw(new THREE.PlaneGeometry(1,1)),                       // стоит, смотрит в +z
 top:raw(new THREE.PlaneGeometry(1,1).rotateX(-HP)),        // лежит, смотрит вверх
 cyl:raw(new THREE.CylinderGeometry(1,1,1,8,1)),
 cyl12:raw(new THREE.CylinderGeometry(1,1,1,12,1)),
 pipe:raw(new THREE.CylinderGeometry(1,1,1,6,1,true)),
 taper:raw(new THREE.CylinderGeometry(.6,1,1,6,1,true)),
 cone:raw(new THREE.ConeGeometry(1,1,7,1,true)),
 ball:flatN(new THREE.IcosahedronGeometry(1,0)),
 sph:raw(new THREE.SphereGeometry(1,10,7)),
 oct:flatN(new THREE.OctahedronGeometry(1,0)),
 disc:raw(new THREE.CircleGeometry(1,8)),
 hoop:raw(new THREE.CylinderGeometry(1,1,1,9,1,true)),
 blade:raw(new THREE.ConeGeometry(1,1,3,1,true)),
 // только перед и верх — для подоконников, карнизов и полок на стене
 ledge:tris([-.5,-.5,.5, .5,-.5,.5, .5,.5,.5, -.5,-.5,.5, .5,.5,.5, -.5,.5,.5, -.5,.5,.5, .5,.5,.5, .5,.5,-.5, -.5,.5,.5, .5,.5,-.5, -.5,.5,-.5]),
 dome:raw(new THREE.SphereGeometry(1,10,4,0,PI*2,0,HP)),
 ring:raw(new THREE.TorusGeometry(1,.22,4,12)),
 // двускатная крыша: конёк вдоль x, основание на y=0
 gable:tris([-.5,0,.5, .5,0,.5, .5,1,0, -.5,0,.5, .5,1,0, -.5,1,0, .5,0,-.5, -.5,0,-.5, -.5,1,0, .5,0,-.5, -.5,1,0, .5,1,0,
  -.5,0,-.5, -.5,0,.5, -.5,1,0, .5,0,.5, .5,0,-.5, .5,1,0]),
 // вальмовая: конёк короче основания
 hip:tris([-.5,0,.5, .5,0,.5, .28,1,0, -.5,0,.5, .28,1,0, -.28,1,0, .5,0,-.5, -.5,0,-.5, -.28,1,0, .5,0,-.5, -.28,1,0, .28,1,0,
  -.5,0,-.5, -.5,0,.5, -.28,1,0, .5,0,.5, .5,0,-.5, .28,1,0])};

// ---------------- сборщик ----------------
const pool=[]; // буферы отданных кусков: следующий кусок берёт самый большой
class Bin{constructor(cap=600){const b=cap>600&&pool.pop();this.len=0;if(b){this.cap=b[0].length/3;[this.p,this.n,this.c]=b}else{this.cap=cap;this.p=new Float32Array(cap*3);this.n=new Int8Array(cap*3);this.c=new Uint8Array(cap*3)}}
 free(){if(this.cap>=3000&&pool.length<24){pool.push([this.p,this.n,this.c]);pool.sort((a,b)=>a[0].length-b[0].length)}this.len=this.cap=0}
 room(k){if(this.len+k<=this.cap)return;while(this.cap<this.len+k)this.cap*=2;const p=new Float32Array(this.cap*3),n=new Int8Array(this.cap*3),c=new Uint8Array(this.cap*3),L=this.len*3;p.set(this.p.subarray(0,L));n.set(this.n.subarray(0,L));c.set(this.c.subarray(0,L));this.p=p;this.n=n;this.c=c}
 geo(){const g=new THREE.BufferGeometry(),L=this.len*3;g.setAttribute('position',new THREE.BufferAttribute(this.p.slice(0,L),3));g.setAttribute('normal',new THREE.BufferAttribute(this.n.slice(0,L),3,true));g.setAttribute('color',new THREE.BufferAttribute(this.c.slice(0,L),3,true));g.computeBoundingSphere();return g}}

const VC=mat(0xffffff,.1,{vertexColors:true});
// то же с лёгким собственным светом: для комнат и вещей, которые должны читаться в темноте
const VCL=mat(0xffffff,.1,{vertexColors:true});{const was=VCL.onBeforeCompile;VCL.onBeforeCompile=(s,r)=>{was.call(VCL,s,r);s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vColor*.09;')};VCL.customProgramCacheKey=()=>'r.1|lit'}
const GL=new THREE.MeshBasicMaterial({vertexColors:true});
// такие же, но без фототекстуры кладки (x_gfx4): машины, мебель, ящики, металл
const soften=m=>{const c=mat(0xffffff,.1,{vertexColors:true});c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey;c.userData.noPhoto=true;return c};
const VCS=soften(VC),VCLS=soften(VCL);
let soft=false;const smooth=f=>{const was=soft;soft=true;f();soft=was};

let stat=new Map,sink=null,base=null; // sink — отдельная модель; base — матрица родителя
function target(glow,x,z){const q=glow?1:soft?2:0;if(sink)return sink[q>1?0:q]||(sink[q>1?0:q]=new Bin);const k=(((L.x>100?Math.floor((x+40)/80):0)+16)*64+Math.floor(z/45)+16)*4+q;let b=stat.get(k);if(!b){b=new Bin(q?600:3000);b.kind=q;stat.set(k,b)}return b}
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_v=new V3,_s=new V3,_n=new THREE.Matrix3();
let cr=0,cg=0,cb=0;
// мрачная гамма: всё, что не светится, чуть серее, а светлое — глуше
const tone=(v,l)=>{v+=(l-v)*.3;return v>110?110+(v-110)*.62:v};
const rgb=(h,glow)=>{cr=h>>16&255;cg=h>>8&255;cb=h&255;if(glow)return;const l=.3*cr+.59*cg+.11*cb;cr=tone(cr,l);cg=tone(cg,l);cb=tone(cb,l)};
function push(glow,P,N,M4){const e=M4.elements;_n.getNormalMatrix(M4);const m=_n.elements,T=target(glow,e[12],e[14]),count=P.length/3;T.room(count);
 const op=T.p,on=T.n,oc=T.c,e0=e[0],e1=e[1],e2=e[2],e4=e[4],e5=e[5],e6=e[6],e8=e[8],e9=e[9],e10=e[10],tx=e[12],ty=e[13],tz=e[14];let o=T.len*3,la=2,lb=2,lc=2,u=0,v=0,w=0;
 for(let i=0,L=P.length;i<L;i+=3){const x=P[i],y=P[i+1],z=P[i+2],a=N[i],b=N[i+1],c=N[i+2];
  op[o]=e0*x+e4*y+e8*z+tx;op[o+1]=e1*x+e5*y+e9*z+ty;op[o+2]=e2*x+e6*y+e10*z+tz;
  if(a!==la||b!==lb||c!==lc){la=a;lb=b;lc=c;u=m[0]*a+m[3]*b+m[6]*c;v=m[1]*a+m[4]*b+m[7]*c;w=m[2]*a+m[5]*b+m[8]*c;const k=127/(Math.sqrt(u*u+v*v+w*w)||1);u*=k;v*=k;w*=k}
  on[o]=u;on[o+1]=v;on[o+2]=w;oc[o]=cr;oc[o+1]=cg;oc[o+2]=cb;o+=3}
 T.len+=count}
// форма, цвет, центр, размеры, повороты
function A(shape,col,x,y,z,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0,glow=false){if(shape==='ball'&&sx<.2)shape='oct';const s=SH[shape];rgb(col,glow);
 _m.compose(_v.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz,'YXZ')),_s.set(sx,sy,sz));if(base)_m.premultiply(base);push(glow,s.p,s.n,_m)}
const B=(col,x,y,z,w,h,d,ry=0,rx=0,rz=0)=>A('box',col,x,y,z,w,h,d,rx,ry,rz);
const G=(col,x,y,z,w,h,d,ry=0,rx=0,rz=0)=>A('box',col,x,y,z,w,h,d,rx,ry,rz,true); // светится
const Q=(col,x,y,z,w,h,ry=0,glow=false,rz=0)=>A('q',col,x,y,z,w,h,1,0,ry,rz,glow);
const F=(col,x,y,z,w,d,ry=0)=>A('top',col,x,y,z,w,1,d,0,ry,0);
const S=(col,x,y,z,w,h,d)=>A('ledge',col,x,y,z,w,h,d);
function at(x,y,z,ry,fn){const was=base;base=new THREE.Matrix4().makeRotationY(ry).setPosition(x,y,z);if(was)base.premultiply(was);fn();base=was}
// усечённая призма: низ wb×db, верх wt×dt (сдвиг верха по z — dz)
function frustum(col,x,y,z,wb,db,wt,dt,h,dz=0){const a=wb/2,b=db/2,c=wt/2,d=dt/2,P=[[-a,0,-b],[a,0,-b],[a,0,b],[-a,0,b],[-c,h,dz-d],[c,h,dz-d],[c,h,dz+d],[-c,h,dz+d]];
 const out=[];for(const f of[[3,2,6,7],[1,0,4,5],[2,1,5,6],[0,3,7,4],[7,6,5,4]])for(const i of[0,1,2,0,2,3])out.push(...P[f[i]]);
 const s=tris(out);rgb(col);_m.makeTranslation(x,y,z);if(base)_m.premultiply(base);push(false,s.p,s.n,_m)}
// профиль сбоку (точки [z,y]) вытянут по ширине w
const profCache=new Map;
function profile(col,key,pts,w,x=0,y=0,z=0,sx=1,sy=1,sz=1){let s=profCache.get(key);if(!s){const v=pts.map(([a,b])=>new THREE.Vector2(a,b)),T=THREE.ShapeUtils.triangulateShape(v,[]),out=[];
  let area=0;for(let i=0;i<v.length;i++){const p=v[i],q=v[(i+1)%v.length];area+=p.x*q.y-q.x*p.y}
  for(const t of T){const[a,b,c]=t.map(i=>v[i]);const ccw=(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)>0,[p,q,r_]=ccw?[a,b,c]:[a,c,b];
   out.push(.5,p.y,p.x, .5,r_.y,r_.x, .5,q.y,q.x, -.5,p.y,p.x, -.5,q.y,q.x, -.5,r_.y,r_.x)}
  for(let i=0;i<v.length;i++){let p=v[i],q=v[(i+1)%v.length];if(area<0)[p,q]=[q,p];out.push(.5,p.y,p.x, -.5,q.y,q.x, -.5,p.y,p.x, .5,p.y,p.x, .5,q.y,q.x, -.5,q.y,q.x)}
  s=tris(out);
  // наружу: проверяем первую боковую грань
  profCache.set(key,s)}
 rgb(col);_m.makeScale(w*sx,sy,sz).setPosition(x,y,z);if(base)_m.premultiply(base);push(false,s.p,s.n,_m)}
// отдельная модель: всё, что добавит fn, становится одним-двумя мешами
function model(fn,lit=true,sm=true){const was=sink,wb=base;sink=[];base=null;fn();const out=[];sink.forEach((b,i)=>{if(!b)return;const m=new THREE.Mesh(b.geo(),i?GL:sm?(lit?VCLS:VCS):lit?VCL:VC);m.userData.own=true;out.push(m)});sink=was;base=wb;return out}
const add=(group,fn,lit,sm)=>{for(const m of model(fn,lit,sm))group.add(m);return group};
// склеить обычные меши группы (в том числе вставленные вложенной моделью) в один цветной
function bake(group,lit=true,sm=false){const list=group.children.filter(o=>o.isMesh&&!o.isInstancedMesh&&!o.children.length&&!o.material.map&&!o.material.transparent&&!o.userData.keep&&(o.material.isMeshToonMaterial||o.material.isMeshBasicMaterial));
 if(list.length<2)return group;const bins=[new Bin,new Bin];
 for(const o of list){o.updateMatrix();const g=o.geometry,glow=o.material.isMeshBasicMaterial,Bn=bins[glow?1:0],P=g.attributes.position,N=g.attributes.normal,C=o.material.vertexColors&&g.attributes.color,I=g.index?g.index.array:null,n=I?I.length:P.count,col=o.material.color,e=o.matrix.elements;
  _n.getNormalMatrix(o.matrix);const m=_n.elements;Bn.room(n);let j=Bn.len*3;
  for(let k=0;k<n;k++){const i=I?I[k]:k,x=P.getX(i),y=P.getY(i),z=P.getZ(i),a=N?N.getX(i):0,b=N?N.getY(i):1,c=N?N.getZ(i):0;
   Bn.p[j]=e[0]*x+e[4]*y+e[8]*z+e[12];Bn.p[j+1]=e[1]*x+e[5]*y+e[9]*z+e[13];Bn.p[j+2]=e[2]*x+e[6]*y+e[10]*z+e[14];
   const u=m[0]*a+m[3]*b+m[6]*c,v=m[1]*a+m[4]*b+m[7]*c,w=m[2]*a+m[5]*b+m[8]*c,s=127/(Math.hypot(u,v,w)||1);Bn.n[j]=u*s;Bn.n[j+1]=v*s;Bn.n[j+2]=w*s;
   const dn=C&&C.normalized?1/255:1,r_=C?C.getX(i)*dn:1,g_=C?C.getY(i)*dn:1,b_=C?C.getZ(i)*dn:1; /* r128 не делит сам */Bn.c[j]=Math.min(255,col.r*r_*255);Bn.c[j+1]=Math.min(255,col.g*g_*255);Bn.c[j+2]=Math.min(255,col.b*b_*255);j+=3}
  Bn.len+=n;group.remove(o)}
 bins.forEach((b,i)=>{if(!b.len)return;const m=new THREE.Mesh(b.geo(),i?GL:sm?(lit?VCLS:VCS):lit?VCL:VC);m.userData.own=true;group.add(m)});return group}

// ---------------- общая склейка уровня ----------------
function flush(into){for(const b of stat.values()){if(!b.len)continue;const m=new THREE.Mesh(b.geo(),b.kind===1?GL:b.kind===2?VCS:VC);m.userData.own=true;m.userData.noflash=true;m.matrixAutoUpdate=false;into.add(m);b.free()}stat=new Map}
const LIFT={wall:0x3c4046,metal:0x2c333b,rock:0x3a4044,wood:0x3a2c20,trunk:0x2a221c,gun:0x30343a,barrel:0x3a2a2c}; // было почти чёрное
const finPrev=finish;finish=function(into=levelG){const WG=worldG(); // G внутри этого файла — светящийся брусок, куски мира берём так
 if(cut&&into===levelG)for(const key in WG)if(cut(key.split('|')[0]))delete WG[key];
 // обычные куски мира тоже уходят в общий цветной меш: вместо 8–15 вызовов на кусок — один
 // земля и плоские цветные заливки (без подсветки контура) остаются как были
 for(const key in WG){const k=key.split('|')[0],m=M[k];if(!m||!m.isMeshToonMaterial||m.map||/^(ground|path|white|red|room|floor)$/.test(k))continue;rgb(LIFT[k]||m.color.getHex());
  for(const g of WG[key]){const P=g.attributes.position.array,N=g.attributes.normal.array,Bn=target(false,P[0],P[2]),n=P.length/3;Bn.room(n);const o=Bn.len*3;Bn.p.set(P,o);
   for(let i=0;i<N.length;i+=3){Bn.n[o+i]=N[i]*127;Bn.n[o+i+1]=N[i+1]*127;Bn.n[o+i+2]=N[i+2]*127;Bn.c[o+i]=cr;Bn.c[o+i+1]=cg;Bn.c[o+i+2]=cb}
   Bn.len+=n;g.dispose()}
  delete WG[key]}
 finPrev(into);if(!(hold&&into===levelG))flush(into)};
let hold=false; // в главах всё копится до конца постройки и склеивается один раз
let cut=null,lv=null;const CUT={},TH_=()=>lv||theme; // тема ещё старая, пока глава строится // x_maps2: старые коробки главы выбрасываются, SOL не трогаем
const beginPrev=begin;begin=function(b){stat=new Map;beginPrev(b)};

// ---------------- вспомогательное ----------------
const hash=(x,z,k=0)=>{const s=Math.sin(x*12.9898+z*78.233+k*37.719)*43758.5453;return s-Math.floor(s)};
function rng(x,z,k=0){let s=1+(hash(x,z,k)*2147483000|0);return()=>(s=s*16807%2147483647)/2147483647}
const pick=(a,u)=>a[Math.min(a.length-1,u*a.length|0)];
const openW=()=>L.x>100;
const distId=(x,z)=>openW()&&window.OPENW?.distAt?OPENW.distAt(x,z)?.id:'';
const LIT=[0xffd98a,0xffd98a,0xffc468,0xfff0c8,0x8ac0ff,0xff9060];

// ================= ДОМА =================
const PAL={
 panel:[0x454b54,0x55504a,0x3e4a4a,0x4c4650,0x5c5850],
 brick:[0x4a2a22,0x5a3426,0x42302a,0x3a2226,0x56422e],
 shop:[0x51452e,0x2e4440,0x4a3038,0x34405a,0x54402c],
 plaster:[0x6a645c,0x596468,0x6a6050,0x58606e],
 indu:[0x2e3c40,0x4a3426,0x3a4232,0x3c3c42],
 cottage:[0x4a3624,0x34442e,0x4e2e26,0x2e3c4a,0x58503e],
 office:[0x26343c,0x2a2e3c,0x1e3836],
 burnt:[0x1a1210,0x140e0e,0x221612]};
const STYLE={hosp:['plaster','panel'],clinic:['plaster'],park:['brick'],ind:['indu'],res:['panel','brick','panel','shop'],hub:['shop','brick'],mart:['shop','shop','brick'],school:['brick','panel'],depot:['indu','shop'],port:['indu','plaster'],
 forest:['cottage'],rangers:['cottage'],stadium:['panel'],tower:['office'],labz:['office'],avenue:['panel','shop','brick'],bridgez:['brick','plaster'],garages:['indu'],graves:['brick'],burnz:['burnt'],home:['cottage','brick'],private:['cottage'],freight:['indu'],docks:['indu','brick'],dump:['indu','burnt'],'':['brick','panel','shop']};
const FRAME={panel:0x8a8a84,brick:0x8a7a64,shop:0x8c806a,plaster:0x9a968c,indu:0x2a2c2e,cottage:0x968a70,office:0x14181c,burnt:0x0c0808};
const shade=(c,k)=>{const f=v=>Math.min(255,v*k|0);return f(c>>16&255)<<16|f(c>>8&255)<<8|f(c&255)};

// окно на стене, смотрящей в +z локальных координат: (u,y) — центр
function windowAt(u,y,z,style,wall,lit,R,sill){const fr=FRAME[style],w=style==='office'?1.9:style==='indu'?1.5:.98,h=style==='indu'?.8:style==='office'?1.5:1.24;
 Q(fr,u,y,z+.012,w+.16,h+.16);
 if(style==='burnt'){Q(0x050303,u,y,z+.02,w,h);if(R()<.3)Q(0x2a1408,u,y-h*.25,z+.024,w*.7,h*.2,0,false,R()-.5);return}
 const t=R();
 Q(lit?pick(LIT,R()):t<.1?0x05070a:pick([0x16242e,0x1c2c38,0x101a22],R()),u,y,z+.02,w,h,0,lit);
 Q(fr,u,y,z+.024,.05,h);if(style!=='office')Q(fr,u,y+h*.18,z+.024,w,.05);
 if(t<.1){Q(0x2a3a44,u-w*.22,y+h*.2,z+.026,w*.5,.04,0,false,.7);Q(0x2a3a44,u+w*.18,y-h*.15,z+.026,w*.6,.04,0,false,-.5)}
 else if(t<.19){Q(0x4a3018,u,y+.2,z+.028,w+.2,.2,0,false,R()*.4-.2);Q(0x3e2814,u,y-.25,z+.03,w+.2,.2,0,false,R()*.4-.2)}
 else if(t<.34&&style!=='office'&&style!=='indu'){const c=pick([0x5a2a2a,0x2a3a5a,0x6a6046,0x2e4a38],R());Q(c,u-w*.3,y,z+.022,w*.36,h);if(R()<.5)Q(c,u+w*.3,y,z+.022,w*.36,h)}
 if(sill)S(fr,u,y-h/2-.09,z+.07,w+.24,.09,.14)}

// одна стена дома: все этажи, начиная с y0; колонки как у прежней расстановки
function facade(len,h,style,wall,R,lit,opt){const P=opt.rows,cols=opt.cols;
 let ci=0;
 for(let yi=0;yi<P.length;yi++){const y=P[yi];
  for(let i=0;i<cols.length;i++){const a=cols[i],nearDoor=yi===0&&Math.abs(a)<1.9;
   if(opt.shopFloor&&yi===0)continue;
   const on=lit[ci++];
   windowAt(a,y,0,style,wall,on,R,!nearDoor&&style!=='office');
   if(style==='cottage'&&!nearDoor){const sh=shade(wall,1.5);for(const s of[-1,1])Q(sh,a+s*.77,y,.02,.34,1.32)}
   if(style==='panel'&&yi>0&&(i+opt.bal)%3===0&&R()<.85){const c=pick([0x4a5660,0x5a4a40,0x6a6a62,0x3a4a3a],R());
    B(0x2a2e34,a,y-.74,.34,1.5,.1,.68);B(c,a,y-.36,.66,1.5,.66,.05);for(const s of[-1,1])B(c,a+s*.73,y-.36,.34,.05,.66,.64);
    if(R()<.4){B(shade(c,.8),a,y+.34,.66,1.5,.74,.04);Q(0x1c2c38,a,y+.34,.69,1.3,.62)}
    else if(R()<.5)B(pick([0x8a8478,0x6a1a1a,0x2a4a7a],R()),a+.2,y-.2,.71,.5,.5,.03)}
   else if(!nearDoor&&yi>0&&R()<.07){B(0x8a8c8a,a,y-.95,.17,.64,.38,.32);A('ring',0x1a1c1e,a,y-.95,.345,.13,.13,.13)}
   if(style==='brick'){S(shade(wall,1.45),a,y+.76,.04,1.24,.16,.08);S(shade(wall,1.45),a,y+.88,.05,.18,.2,.1)}}
  if(yi>0||!opt.shopFloor){
   if(style==='brick'||style==='plaster')S(shade(wall,1.3),0,y+1.14,.035,len,.12,.08);
   if(style==='panel')Q(shade(wall,.55),0,y+1.2,.008,len,.06);
   if(style==='office')Q(shade(wall,1.6),0,y+1.2,.016,len,.22);
   if(style==='cottage')for(let k=-1;k<3;k++)Q(shade(wall,.62),0,y+k*.4,.006,len,.035)}}
 if(style==='panel'){const n=Math.max(1,Math.round(len/4.4));for(let i=1;i<n;i++)Q(shade(wall,.55),-len/2+i*len/n,h/2,.009,.06,h)}
 if(style==='office')for(let u=-len/2+.5;u<len/2;u+=2.2)B(shade(wall,1.5),u,h/2,.05,.12,h,.1);
 if(style==='indu'){for(let u=-len/2+.35;u<len/2-.2;u+=.62)Q(shade(wall,1.25),u,h/2,.03,.16,h-.2);
  if(R()<.5){const u=R()<.5?-len/2+.7:len/2-.7;for(const s of[-.22,.22])B(0x14171a,u+s,h/2,.16,.05,h,.05);for(let y=.5;y<h;y+=.45)Q(0x14171a,u,y,.16,.46,.04)}}
 else if(R()<.75){const u=(R()<.5?-1:1)*(len/2-.55);A('pipe',0x23272c,u,h/2,.1,.07,h,.07);A('pipe',0x23272c,u,.14,.22,.07,.34,.07,.9)}
 // цоколь и пятна
 if(style!=='burnt')B(shade(wall,.6),0,.28,.02,len,.56,.06);
 for(let i=0;i<2;i++)if(R()<.45)Q(shade(wall,R()<.5?.72:1.22),(R()-.5)*(len-2),.7+R()*(h-1.6),.004+i*.001,.8+R()*1.8,.5+R()*1.3,0,false,(R()-.5)*.5);
 if(R()<.22)Q(pick([0x8a1018,0x9a8a70,0x1a5a4a],R()),(R()-.5)*(len-2.4),1.2+R()*.5,.03,1.6+R(),.14,0,false,(R()-.5)*.35)}

function shopFront(len,wall,R){const n=Math.max(1,Math.floor(len/3.4)),step=(len-.6)/n,c=pick([0x8a2a24,0x1f5a4a,0x2a4a7a,0x8a6418,0x5a2a5a],R());
 B(shade(wall,.55),0,1.55,.02,len,3.1,.04);
 for(let i=0;i<n;i++){const u=-len/2+.3+step*(i+.5),w=step-.4;if(Math.abs(u)<1.9)continue;
  Q(0x14202a,u,1.45,.05,w,1.9);Q(0x6a6a66,u,1.45,.055,.07,1.9);Q(0x6a6a66,u,2.0,.055,w,.07);B(0x2a2a2c,u,.42,.08,w+.1,.14,.12);
  if(R()<.3)Q(0xffcf80,u+w*.22,1.2,.052,w*.42,1.2,0,true);else if(R()<.6)Q(0x05080a,u-w*.2,1.15,.053,w*.5,1.1,0,false,.25)}
 // вывеска и козырьки в полоску
 B(0x17161a,0,2.92,.09,len-.8,.56,.12);for(let u=-len/2+1;u<len/2-1;u+=.42)if(R()<.72)Q(c,u,2.92,.155,.26,.3);
 for(let i=0;i<n;i++){const u=-len/2+.3+step*(i+.5),w=step-.3;if(Math.abs(u)<1.9||R()<.25)continue;const k=Math.max(3,Math.round(w/.36));
  for(let s=0;s<k;s++)B(s%2?0x9a948a:c,u-w/2+(s+.5)*w/k,2.48,.45,w/k,.05,.9,0,.36)}}

function entrance(wall,R){Q(0x0c0d0f,0,1.2,.04,1.9,2.4);for(const s of[-1,1]){B(0x3a2616,s*.47,1.12,.06,.9,2.22,.06);Q(0x2a1a0e,s*.47,1.5,.095,.62,.8);Q(0x2a1a0e,s*.47,.6,.095,.62,.6);B(0xb89a50,s*.12,1.12,.11,.06,.2,.06)}
 for(const s of[-1,1])B(shade(wall,1.5),s*1.04,1.25,.1,.2,2.5,.2);B(shade(wall,1.5),0,2.56,.1,2.3,.16,.2);B(0x22252a,0,2.78,.55,2.6,.12,1.1,0,.06);G(0xffd890,0,2.69,.5,.4,.06,.16);B(0x4a4a48,0,.06,.45,2.5,.12,.9);B(0x3a3a3a,0,.03,1.05,2.9,.06,.5)}

function parapet(w,d,top,col){for(const s of[-1,1]){B(col,0,top+.3,s*(d/2-.12),w,.6,.24);B(col,s*(w/2-.12),top+.3,0,.24,.6,d-.48);B(shade(col,1.4),0,top+.62,s*(d/2-.12),w+.12,.08,.36);B(shade(col,1.4),s*(w/2-.12),top+.62,0,.36,.08,d-.24)}}
function roofStuff(w,d,top,R,rich){const n=rich?3:2;for(let i=0;i<n;i++){const u=(R()-.5)*(w-3),v=(R()-.5)*(d-3),t=R();
  if(t<.28){B(0x2e3236,u,top+.5,v,1.3,1,1);B(0x14161a,u,top+1.04,v,1.5,.1,1.2);Q(0x14161a,u,top+.5,v+.51,.8,.5)}
  else if(t<.46){for(const s of[-1,1])for(const k of[-1,1])B(0x1a1c1e,u+s*.6,top+.5,v+k*.6,.1,1,.1);A('cyl12',0x4a3826,u,top+1.7,v,.9,1.5,.9);A('cone',0x22262a,u,top+2.75,v,1,.6,1)}
  else if(t<.66){B(0x22242a,u,top+1.2,v,.06,2.4,.06);for(let k=0;k<3;k++)B(0x22242a,u,top+1.5+k*.35,v,.9-k*.2,.04,.04)}
  else if(t<.8){B(0x2a2c30,u,top+.35,v,.08,.7,.08);A('dome',0x9a9a96,u,top+.85,v,.55,.22,.55,-1.1,R()*6)}
  else{A('pipe',0x3a3e44,u,top+.6,v,.22,1.2,.22);A('cyl',0x14161a,u,top+1.25,v,.34,.12,.34)}}}
function pitched(w,d,top,shape,color,R,wall){const long=w>=d,len=long?w:d,sp=long?d:w,h=1.2+sp*.2;at(0,top,0,long?0:HP,()=>{
  B(shade(color,.6),0,.08,0,len+.5,.16,sp+.5);A(shape,color,0,.16,0,len+.34,h,sp+.34);
  for(let k=1;k<4;k++){const y=.16+h*k/4,z=(sp+.34)/2*(1-k/4),lw=shape==='hip'?(len+.34)*(1-.44*k/4):len+.34;for(const s of[-1,1])B(shade(color,1.5),0,y+.02,s*(z+.02),lw,.07,.09)}
  B(shade(color,1.7),0,h+.18,0,(shape==='hip'?(len+.34)*.56:len+.34),.12,.18);
  if(shape==='gable')for(const s of[-1,1]){Q(shade(wall,.5),s*((len+.34)/2+.012),h*.4,0,.7,.7,s*HP);Q(0x1c2c38,s*((len+.34)/2+.02),h*.4,0,.5,.5,s*HP)}
  for(let i=0,n=1+(R()<.5);i<n;i++){const u=(i?-1:1)*len*(.18+R()*.15),z=sp*.2;B(shade(wall,.8),u,.16+h*.75,z,.55,h*.8,.55);B(0x14100e,u,.2+h*1.15,z,.7,.12,.7)}})}

const colsOf=len=>{const a=[];for(let u=-len/2+1.6;u<len/2-1.1;u+=2.2)a.push(u);return a};
const block=(x,z,w,d,h)=>{
 const id=distId(x,z),R=rng(x,z,3),style=pick(STYLE[id]||STYLE[''],hash(x,z,1)),wall=pick(PAL[style],hash(x,z,2)),W=w-.5,D=d-.5;
 // порядок случайных чисел мира такой же, как раньше: по одному на окно и один на крышу
 const rows=[];for(let y=2.3;y<h-.9;y+=2.4)rows.push(y);const cw=colsOf(w),cd=colsOf(d),lit=[[],[],[],[]];
 const shopFloor=style==='shop'&&rows.length>1;
 rows.forEach((y,yi)=>{for(let i=0;i<cw.length;i++)for(const s of[0,1]){const on=sr()<.14;if(!(shopFloor&&yi===0))lit[s][lit[s].length]=on}
  for(let i=0;i<cd.length;i++)for(const s of[0,1]){const on=sr()<.14;if(!(shopFloor&&yi===0))lit[2+s][lit[2+s].length]=on}});
 sr();
 // дверь у домов внутри города ставит owtower — там рисовать свою не нужно
 const enter=Math.abs(x)+w/2<=L.x-.5&&z-d/2>=L.z0+.5&&z+d/2<=L.z1-.5&&w>=5&&d>=5&&openW();
 const near=!openW()||(Math.abs(x)<L.x&&z>L.z0&&z<L.z1); // дома за краем карты видны только издали
 at(x,0,z,0,()=>{
  B(wall,0,h/2,0,W,h,D);
  const sides=[[0,D/2,0,cw,W,0],[0,-D/2,PI,cw,W,1],[W/2,0,HP,cd,D,2],[-W/2,0,-HP,cd,D,3]];
  for(const[u,v,ry,cols,len,k]of sides){
   // задняя сторона дальних домов не видна
   if(!near&&((k===0&&z>0)||(k===1&&z<0)||(k===2&&x>0)||(k===3&&x<0))&&Math.max(Math.abs(x)-L.x,z-L.z1,L.z0-z)>0)continue;
   at(u,0,v,ry,()=>{facade(len,h,style,wall,R,lit[k],{rows,cols,bal:(hash(x,z,k)*3)|0,shopFloor});
    if(shopFloor)shopFront(len,wall,R);
    if(k===0&&!enter)entrance(wall,R);
    else if(style==='indu'&&k===2&&len>6){Q(0x14171a,0,1.5,.05,3.2,3);for(let y=.3;y<3;y+=.34)Q(0x2a2e32,0,y,.056,3.1,.05);for(const s of[-1,1])B(0xb08a18,s*1.7,1.5,.08,.16,3,.12)}})}
  // углы
  if(style==='brick'||style==='plaster'||style==='shop')for(const a of[-1,1])for(const b of[-1,1])B(shade(wall,1.35),a*(W/2-.02),h/2,b*(D/2-.02),.34,h,.34);
  if(style==='cottage')for(const a of[-1,1])for(const b of[-1,1])B(shade(wall,1.6),a*W/2,h/2,b*D/2,.18,h,.18);
  // верх и крыша
  B(shade(wall,1.3),0,h+.1,0,W+.3,.22,D+.3);const top=h+.2,u=R();
  if(style==='cottage')pitched(W,D,top,u<.65?'gable':'hip',pick([0x3a1a18,0x1e2a2a,0x2a2018,0x32222a],R()),R,wall);
  else if(style==='brick'&&u<.6)pitched(W,D,top,u<.3?'gable':'hip',pick([0x301816,0x1a2224,0x241c1c],R()),R,wall);
  else if(style==='indu'){const n=Math.max(2,Math.round(W/3.6)),s=W/n;for(let i=0;i<n;i++){const c=-W/2+s*(i+.5);A('gable',0x23282a,c,top,0,D,1.1,s,0,HP);Q(0x3a5a62,c,top+.4,D/2+.01,s*.3,.4)}if(u<.5){A('pipe',0x2e2624,W*.3,top+2.4,-D*.25,.45,4.8,.45);A('ring',0x8a2a18,W*.3,top+4.7,-D*.25,.47,.47,.47,HP)}}
  else if(style==='burnt'){for(let i=0;i<12;i++){const s=i%4,t=R()-.5,hh=.3+R()*2.2;B(shade(wall,.8+R()*.5),s<2?t*(W-1.4):(s===2?1:-1)*(W/2-.2),top+hh/2,s<2?(s?1:-1)*(D/2-.2):t*(D-1.4),s<2?.7+R()*1.2:.4,hh,s<2?.4:.7+R()*1.2)}
   for(let i=0;i<5;i++)B(0x0a0605,(R()-.5)*W*.7,top+.4+R(),(R()-.5)*D*.7,.18,.18,2+R()*3,R()*6,(R()-.5)*.8)}
  else{B(0x1a1a1e,0,top+.04,0,W-.3,.08,D-.3);parapet(W,D,top,shade(wall,.85));roofStuff(W,D,top+.08,R,near)
   if(style==='office'){G(0xff3a28,0,top+2.7,0,.16,.16,.16);B(0x1a1c20,0,top+1.35,0,.08,2.7,.08)}}})};
CITY.block=block;

// крыльцо у домов, куда можно войти: ступени, козырёк, фонарик, табличка
if(window.OWROOMS){const fin=OWROOMS.finish;OWROOMS.finish=function(){fin();
 const list=OWROOMS.list;for(const t of list){const[x0,z0]=OWROOMS.W(t,0,t.HD),R=rng(x0,z0,9);
  at(x0,0,z0,t.rot,()=>{B(0x4a4a46,0,.05,.55,3.2,.1,1.1);B(0x3a3a38,0,.02,1.3,3.6,.04,.5);
   for(const s of[-1,1]){B(0x5a564c,s*1.45,1.32,.1,.18,2.64,.14);B(0x14161a,s*1.78,2.1,.1,.16,.3,.14);G(0xffd890,s*1.78,2.1,.19,.09,.18,.03)}
   B(0x26292e,0,2.82,.6,3.3,.1,1.2,0,.08);for(const s of[-1,1])B(0x26292e,s*1.5,2.62,.42,.07,.07,.9,0,-.45);
   G(0x2a4a9a,-1.9,2.6,.07,.56,.4,.03);G(0xd8e0f0,-1.9,2.6,.09,.08,.24,.02);
   if(R()<.5){B(0x3a2a1a,2.1,.34,.34,.7,.62,.5);A('ball',0x16261a,2.1,.82,.34,.36,.3,.3)}})}
 flush(levelG)}}

// дома глав с улицы (город, горящий квартал): фасад смотрит на дорогу
building=function(x,z,w,d,h,side){
 const burn=TH_()==='burn'||L.x===12.5&&L.z0===-66,R=rng(x,z,5),style=burn?(hash(x,z)<.6?'burnt':'brick'):pick(['brick','panel','shop','brick','plaster'],hash(x,z,1)),wall=pick(PAL[style],hash(x,z,2));
 const lit=[];const rows=[];for(let y=2.6;y<h-1.5;y+=2.5)rows.push(y);const cols=[];for(let a=-d/2+1.3;a<d/2-.8;a+=2)cols.push(a);
 rows.forEach(()=>cols.forEach(()=>lit.push(sr()<.2)));
 const f=x-side*w/2;
 at(x,0,z,0,()=>{B(wall,0,h/2,0,w,h,d);
  B(shade(wall,1.3),0,h+.12,0,w+.2,.24,d+.1);
  if(style==='brick'&&hash(x,z,7)<.6)pitched(w,d,h+.24,'hip',0x241618,R,wall);else if(style==='burnt')for(let i=0;i<8;i++){const hh=.4+R()*2.4;B(shade(wall,1+R()*.4),-side*(w/2-.3),h+hh/2,(R()-.5)*(d-1),.5,hh,.6+R()*1.4)}
  else{parapet(w,d,h+.2,shade(wall,.85));roofStuff(w,d,h+.2,R,true)}});
 at(f,0,z,-side*HP,()=>{
  facade(d,h,style,wall,R,lit,{rows,cols,bal:(hash(x,z,3)*3)|0,shopFloor:false});
  if(style==='shop'){shopFront(d,wall,R)}else if(!burn){Q(0x0c0d0f,0,1.1,.03,1.5,2.2);B(0x3a2616,0,1.05,.04,1.2,2.06,.05);B(0x22252a,0,2.4,.3,1.9,.1,.6)}});
 solid(x,z,w/2,d/2)};

// сельский дом в лесу и у конца дороги
house=function(x,z,D=1){const Z=v=>z+v*D,wall=0x4a3a28,R=rng(x,z,11);
 B(wall,x,1.5,z,7,3,5);for(let y=.2;y<3;y+=.3)for(const s of[-1,1]){Q(shade(wall,.6),x,y,z+s*2.512,7,.035,s>0?0:PI);Q(shade(wall,.6),x+s*3.512,y,z,5,.035,s*HP)}
 for(const a of[-3.5,3.5])for(const b of[-2.5,2.5])B(0x6a5a40,x+a,1.5,z+b,.22,3,.22);
 at(x,3,z,0,()=>pitched(7,5,0,'gable',0x3a1a16,R,wall));
 B(0x3a3026,x,.1,Z(3.2),7,.2,1.6);for(let a=-3.2;a<3.4;a+=.4)B(0x2a2018,x+a,.21,Z(3.2),.03,.02,1.6);
 for(const a of[-3.3,3.3,-.4]){B(0x6a5a40,x+a,1.5,Z(3.8),.16,3,.16);B(0x6a5a40,x+a,.12,Z(3.8),.3,.24,.3)}
 for(const s of[-1,1]){B(0x5a4a34,x+s*2.1-.4*(s<0),1.0,Z(3.82),2.3,.07,.07);for(let a=0;a<2.3;a+=.38)B(0x5a4a34,x+(s<0?-3.3:1)+a,.62,Z(3.82),.06,.76,.06)}
 B(0x2a201c,x,3,Z(3.3),7.4,.14,1.8,0,.12*D);
 box('win',x-1.7,1.7,Z(2.53),1.4,1,.05);for(const a of[-.72,0,.72])B(0x9a8a68,x-1.7+a,1.7,Z(2.57),.09,1.14,.06);for(const b of[-.55,0,.55])B(0x9a8a68,x-1.7,1.7+b,Z(2.57),1.54,.08,.06);
 for(const s of[-1,1])B(0x1f3a34,x-1.7+s*1.05,1.7,Z(2.55),.46,1.16,.07);B(0x6a1a1a,x-1.7,1.02,Z(2.66),1.3,.16,.2);
 B(0x6a5a40,x+1.3,1.2,Z(2.52),1.34,2.3,.06);B(0x42281a,x+1.3,1.15,Z(2.57),1.1,2.1,.06);for(const b of[.65,1.65])B(0x2e1c10,x+1.3,b,Z(2.61),.76,.64,.03);B(0xc8a850,x+1.72,1.15,Z(2.63),.09,.09,.06);
 solid(x,z,3.5,2.5);lampGlow(x-1.7,1.7,Z(2.8),5);lampGlow(x+1.3,2.6,Z(3.4),2)};

// ================= МАШИНЫ =================
const PAINT={metal:[0x2e4a68,0x6a2024,0x3a5a42,0x5a5a62,0x8a7a50,0x283a44,0x7a4a20],barrel:[0x702428,0x2a5080,0x4a6a3a,0x8a6a20,0x54386a],white:[0xb8b6ae,0xc0b8a0],rock:[0x3a4044,0x4a3a30]};
const PROF={sedan:[[-2.08,.42],[2.08,.42],[2.12,.72],[1.98,.9],[1.05,1.02],[-1.35,1.04],[-2.06,.98],[-2.12,.7]],
 hatch:[[-1.9,.42],[2.05,.42],[2.1,.74],[1.94,.92],[.98,1.04],[-1.9,1.08],[-1.98,.7]],
 pickup:[[-2.12,.46],[2.08,.46],[2.14,.82],[1.9,1.04],[.9,1.1],[-.5,1.1],[-.5,.92],[-2.12,.92]]};
function wheel(x,z,r=.38){const s=Math.sign(x);A('cyl',0x0a0b0d,x,r,z,r,.3,r,0,0,HP);A('disc',0x8a949c,x+s*.156,r,z,r*.52,r*.52,1,0,s*HP,0);A('disc',0x2a2e32,x+s*.162,r,z,r*.18,r*.18,1,0,s*HP,0)}
// машина смотрит носом в +z; glass — отдельным куском (бьётся у разрушаемых)
function carBody(kind,paint,police){const dark=shade(paint,.55);
 if(kind==='van'){profile(paint,'van',[[-2.1,.45],[2.05,.45],[2.14,.95],[1.9,1.2],[1.35,2.05],[-2.05,2.1],[-2.14,1.9],[-2.14,.6]],1.9);}
 else{profile(paint,kind,PROF[kind],1.84);
  if(kind==='pickup'){frustum(paint,0,1.04,.28,1.76,1.56,1.56,1.02,.68,-.12);for(const s of[-1,1])B(paint,s*.87,1.08,-1.3,.1,.34,1.66);B(paint,0,1.08,-2.07,1.84,.34,.1);B(0x14161a,0,.94,-1.3,1.66,.04,1.56)}
  else if(kind==='hatch')frustum(paint,0,1.0,-.6,1.76,2.6,1.52,1.9,.66,-.12);
  else frustum(paint,0,1.0,-.34,1.76,2.5,1.5,1.5,.64,-.1)}
 for(const s of[-1,1]){for(const z of[1.35,-1.35]){Q(0x050506,s*.935,.55,z,1,.54,s*HP);wheel(s*.9,z)}
  B(dark,s*.93,.52,0,.04,.2,1.7);Q(0x0c0d10,s*.924,.78,.45,.02,.5,s*HP);Q(0x0c0d10,s*.924,.78,-.55,.02,.5,s*HP);B(0x9aa0a6,s*.94,.9,.2,.04,.05,.18);B(paint,s*1.02,1.12,.82,.2,.14,.12);
  G(0xfff0c0,s*.62,.72,2.13,.34,.15,.04);G(0xc82014,s*.66,.78,kind==='van'?-2.16:-2.13,.3,.13,.04)}
 B(0x121418,0,.5,2.1,1.92,.22,.16);B(0x121418,0,.5,-2.1,1.92,.22,.16);B(0x8a949c,0,.6,2.19,1.3,.05,.03);Q(0x14161a,0,.78,2.135,.8,.2);Q(0xb8b8b0,0,.52,2.185,.46,.14);Q(0xb8b8b0,0,.52,-2.185,.46,.14,PI);
 if(police){B(0x1a3a8a,0,.74,-.1,1.87,.16,2.6);G(0x2a50ff,-.34,1.72,-.4,.5,.14,.26);G(0xff2a1c,.34,1.72,-.4,.5,.14,.26);B(0xc8c8c8,0,1.69,-.4,1.3,.08,.3)}}
function carGlass(kind,c=0x1c3440){
 if(kind==='van'){A('q',c,0,1.62,1.655,1.66,.86,1,-.56);for(const s of[-1,1]){Q(c,s*.956,1.62,.82,.78,.56,s*HP);Q(shade(c,.7),s*.956,1.62,-.2,.9,.5,s*HP)}return}
 const P=kind==='pickup'?{y:1.38,f:.86,b:-.32,side:[[.3,.72]],wf:1.46,sf:-.42,sb:.2}:kind==='hatch'?{y:1.33,f:.5,b:-1.76,side:[[-.1,.72],[-1.02,.8]],wf:1.46,sf:-.5,sb:.14}:{y:1.32,f:.71,b:-1.41,side:[[.14,.72],[-.72,.74]],wf:1.44,sf:-.55,sb:.62};
 A('q',c,0,P.y,P.f+.006,P.wf,.6,1,P.sf);A('q',c,0,P.y,P.b-.006,P.wf,.56,1,P.sb,PI);
 for(const s of[-1,1])for(const[z,w]of P.side)A('q',c,s*.822,P.y+.01,z,w,.44,1,0,s*HP,s*.19)}
const carKind=(u,open)=>u<.4?'sedan':u<.6?'hatch':u<.78?'pickup':u<.92?'van':'police';
function carModel(x,z,mt){const u=hash(x,z,13),kind=carKind(u,openW());const pal=PAINT[mt]||PAINT.metal;return{kind:kind==='police'?'sedan':kind,police:kind==='police',paint:kind==='police'?0xb8b8b4:pick(pal,hash(x,z,14))}}
CITY.car=function(mt,x,z,ry,big){const m=carModel(x,z,mt);smooth(()=>at(x,0,z,ry,()=>{const was=base;base=base.clone().scale(_s.set(big,big,big));carBody(m.kind,m.paint,m.police);carGlass(m.kind);base=was}))};
CITY.bus=function(x,z,n){const was=soft;soft=true;const R=rng(x,z,15),paint=pick([0x9a6a14,0x2a5a7a,0x6a7a3a,0x8a2a22],R());
 at(x,0,z,n?HP:0,()=>{B(paint,0,1.62,0,2.56,2.1,7.9);frustum(shade(paint,1.2),0,2.67,0,2.56,7.9,2.2,7.5,.3);B(0x14161a,0,.6,0,2.6,.24,7.94);B(0xc8c0a8,0,1.35,0,2.6,.12,7.92);
  for(const s of[-1,1]){for(let a=-3;a<=2.6;a+=1.35){const lit=sr()<.12;Q(lit?0xffd98a:0x16242e,s*1.292,2.1,-a,1.14,.74,s*HP,lit);Q(0x0c0d10,s*1.29,1.5,-a-.67,.05,2,s*HP)}
   for(const z of[2.7,-2.7]){Q(0x050506,s*1.296,.7,z,1.2,.66,s*HP);wheel(s*1.16,z,.48)}G(0xfff0c0,s*.9,1,3.97,.4,.18,.04);G(0xc82014,s*.95,1,-3.97,.3,.3,.04)}
  Q(0x16242e,0,2.05,3.956,2.3,1.0);Q(0x16242e,0,2.15,-3.956,2.2,.8,PI);G(0xffb030,0,2.7,3.96,1.2,.2,.03);Q(0x0a0b0d,1.294,1.45,2.9,1.0,2.1,HP);Q(0x2a3c48,1.3,1.6,2.9,.8,1.4,HP);for(let i=0;i<3;i++)B(0x2a2e32,(R()-.5),3.02,(R()-.5)*5,.9,.14,1.1)});soft=was};

// ================= ПРИРОДА =================
const treeKind=u=>u<.42?'pine':u<.7?'oak':u<.85?'birch':'dead';
tree=function(x,z,s,solid_=true){const h=(9+sr()*6)*s,r=.38*s,a=sr()*6,tx=(sr()-.5)*.1,tz=(sr()-.5)*.1;for(let i=2;i<5;i++){sr();sr()}
 const R=rng(x,z,17),far=!solid_,kind=treeKind(hash(x,z,18));
 const root=c=>{for(let i=0;i<3;i++)A('taper',c,x+Math.cos(a+i*2.1)*r*1.15,.26,z+Math.sin(a+i*2.1)*r*1.15,r*.55,.7,r*.55,Math.sin(a+i*2.1)*.6,0,-Math.cos(a+i*2.1)*.6)};
 if(kind==='pine'){const tr=0x1c1410,lf=pick([0x0f2018,0x142418,0x0c1c1c,0x1a2416],R());A('taper',tr,x,h*.42,z,r*.9,h*.84,r*.9,tx*.4,a,tz*.4);if(!far)root(tr);
  const n=far?4:6;for(let i=0;i<n;i++){const k=i/n,y=h*(.34+k*.66),w=(2.5-k*1.9)*s*(.85+R()*.3);A('cone',i%2?shade(lf,1.25):lf,x+(R()-.5)*.2,y,z+(R()-.5)*.2,w,h*.2,w,(R()-.5)*.12,R()*6,(R()-.5)*.12)}}
 else if(kind==='birch'){const tr=0x8a8a80;A('taper',tr,x,h*.45,z,r*.55,h*.9,r*.55,tx,a,tz);for(let i=0;i<(far?3:7);i++){const y=h*(.08+i*.1),q=r*.55*(1-y/h*.45);A('pipe',0x14100e,x,y,z,q*1.04,.05+R()*.1,q*1.04,tx,a,tz)}
  const lf=pick([0x4a3c12,0x3a3010,0x28381a],R());for(let i=0;i<(far?3:6);i++){const b=a+i*2.4,y=h*(.62+i*.065),l=(1.5-i*.12)*s;A('pipe',tr,x+Math.sin(b)*l*.4,y,z+Math.cos(b)*l*.4,.04*s,l,.04*s,.9,b);A('ball',i%2?shade(lf,1.3):lf,x+Math.sin(b)*l*.8,y+l*.45,z+Math.cos(b)*l*.8,.9*s,.75*s,.9*s,R(),R()*6)}
  A('ball',lf,x,h*.98,z,.8*s,1.1*s,.8*s,R(),R()*6)}
 else{const dead=kind==='dead',tr=dead?0x14100e:0x1a120e,hh=dead?h*.78:h;A('taper',tr,x,hh/2,z,r,hh,r,tx,a,tz);if(!far)root(tr);
  const lf=pick([0x132216,0x1a2614,0x26200e,0x0e1a14],R());
  for(let i=0;i<(far?4:6);i++){const y=hh*(.4+i*.1),b=a+i*2.4,l=(2.8-i*.25)*s,t=.95,ex=x+Math.sin(b)*Math.sin(t)*l,ez=z+Math.cos(b)*Math.sin(t)*l,ey=y+Math.cos(t)*l;
   A('pipe',tr,(x+ex)/2,(y+ey)/2,(z+ez)/2,.1*s,l,.1*s,t,b);
   if(!dead&&i>0)A('ball',i%2?shade(lf,1.3):lf,ex,ey+.3*s,ez,1.45*s,1*s,1.45*s,R(),R()*6);
   else if(dead&&!far)for(const k of[-.7,.7])A('pipe',tr,ex+Math.sin(b+k)*.3*s,ey+.35*s,ez+Math.cos(b+k)*.3*s,.035*s,1*s,.035*s,.7,b+k)}
  if(!dead)A('ball',lf,x,hh,z,1.7*s,1.25*s,1.7*s,R(),R()*6)}
 if(solid_)SOL.push({x,z,r:r*1.05,top:99})};

rock=function(x,z,s){const rx=sr()*.4,ry=sr()*6,rz=sr()*.4,R=rng(x,z,19),c=pick([0x262a2c,0x2e2c28,0x202628],R());
 A('ball',c,x,s*.18,z,s,s*.55,s*.9,rx,ry,rz);A('ball',shade(c,1.3),x+Math.cos(ry)*s*.3,s*.42,z+Math.sin(ry)*s*.2,s*.45,s*.32,s*.5,ry,rx,rz);
 for(let i=0;i<3;i++){const a=ry+i*2.1,k=s*(.18+R()*.16);A('ball',shade(c,.8+R()*.4),x+Math.cos(a)*s*.85,k*.4,z+Math.sin(a)*s*.8,k,k*.7,k,R(),R()*6)}
 if(TH_()==='forest'||TH_()==='home')A('ball',0x1a2a14,x,s*.5,z,s*.55,s*.16,s*.5,0,ry);
 SOL.push({x,z,r:s*.85,top:s*.7})};

// ================= СТЕНЫ, ЯЩИКИ, БОЧКИ, ФОНАРИ =================
const indoors=()=>TH_()==='hospital'||TH_()==='archive'||TH_()==='labroom';
wall=function(x,z,w,d,h){const along=w>d,len=along?w:d,th=along?d:w,R=rng(x,z,21),kind=indoors()?'in':TH_()==='forest'||TH_()==='home'||TH_().startsWith('dawn')?'stone':h<1.6?'barrier':'brick';
 at(x,0,z,along?0:HP,()=>{
  const faces=f=>{for(const s of[-1,1])at(0,0,s*th/2,s>0?0:PI,f)};
  if(kind==='in'){const c=TH_()==='hospital'?0x4a5262:0x5a5e58;B(c,0,h/2,0,len,h,th*.92);B(shade(c,.62),0,.62,0,len+.02,1.24,th);B(shade(c,1.4),0,1.28,0,len+.04,.09,th+.04);B(shade(c,1.3),0,h-.05,0,len+.06,.14,th+.08);
   faces(()=>{for(let u=-len/2+1;u<len/2-.6;u+=2.4){Q(shade(c,.75),u,.62,.012,1.7,.84);if(h>2.5&&R()<.3){Q(0x9a968a,u,2.1+R()*.3,.014,.6,.8,0,false,(R()-.5)*.3)}}if(R()<.7)Q(0x3a0a0c,(R()-.5)*(len-1),.9+R(),.016,.5+R(),.4,0,false,R())})}
  else if(kind==='stone'){B(0x1e201e,0,h*.45,0,len-.1,h*.9,th*.8);for(let row=0,y=.17;y<h;row++,y+=.34)for(let u=-len/2+.3+(row%2)*.28;u<len/2-.15;u+=.6){const c=pick([0x34363a,0x3c382e,0x2c3234,0x403c36],R());B(c,u,Math.min(y,h-.15),0,.52+R()*.08,.3,th+R()*.08-.04,(R()-.5)*.12)}
   for(let i=0;i<4;i++)A('ball',0x16240f,(R()-.5)*len*.8,h,(R()-.5)*th*.5,.3,.09,.24)}
  else if(kind==='barrier'){const n=Math.max(1,Math.round(len/1.9)),s=len/n;for(let i=0;i<n;i++){const u=-len/2+s*(i+.5),c=pick([0x55565a,0x4a4c50,0x5e5a54],R());at(u,0,(R()-.5)*.06,(R()-.5)*.05,()=>{B(shade(c,.8),0,.14,0,s-.06,.28,th+.12);frustum(c,0,.28,0,s-.08,th,s-.08,th*.5,h-.28);
     for(let k=0;k<3;k++)for(const f of[-1,1])Q(k%2?0xc8c0b0:0x9a2418,-s*.28+k*s*.28,h*.62,f*(th*.37),s*.2,h*.22,f>0?0:PI,false,.5);B(0x2a2c2e,s*.3,h+.04,0,.08,.08,.2)})}}
  else{const c=pick([0x7a4a3a,0x806050,0x68544a,0x6a665e],R());B(c,0,h/2,0,len,h,th);B(0x9a968a,0,h-.07,0,len+.1,.14,th+.14);B(0x55544e,0,.2,0,len+.06,.4,th+.08);
   faces(()=>{for(let y=.62,row=0;y<h-.1;y+=.28,row++){Q(shade(c,.55),0,y,.006,len,.035);if(row<12)for(let u=-len/2+.4+(row%2)*.3;u<len/2-.3;u+=.66)if(R()<.3)Q(shade(c,R()<.5?.75:1.3),u,y-.14,.008,.56,.22)}
    for(let i=0;i<2;i++)if(R()<.55)Q(pick([0x6a6258,0x7a7264],R()),(R()-.5)*(len-1.2),.8+R()*(h-1.6),.012+i*.002,.6+R()*1.1,.4+R()*.8,0,false,(R()-.5)*.4);
    if(h>1.8&&R()<.5){const u=(R()-.5)*(len-1.4);Q(0xb8ae94,u,1.6,.018,.62,.84,0,false,(R()-.5)*.2);Q(0x7a1018,u,1.82,.022,.46,.16)}});
   for(let u=-len/2+.35;u<len/2-.2;u+=.72)if(R()<.6){const hh=.12+R()*.42;B(shade(c,.9),u,h+hh/2,(R()-.5)*.04,.6,hh,th,(R()-.5)*.1)}}});
 SOL.push({x,z,hx:w/2,hz:d/2,top:h})};

function crateModel(s,R,kind){ // в начале координат, основание на y=0
 if(kind==='case'){const c=pick([0x3a4a50,0x4a4434,0x50424a],R());B(c,0,s/2,0,s,s,s);for(const y of[.04,.96])B(0x1a1c20,0,s*y,0,s*1.05,s*.1,s*1.05);for(const a of[-1,1])for(const b of[-1,1])B(0x8a9096,a*s*.48,s/2,b*s*.48,s*.1,s*1.02,s*.1);
  for(let i=0;i<4;i++)at(0,0,0,i*HP,()=>{for(let k=-2;k<3;k++)Q(0xc8a018,k*s*.17,s*.5,s*.505,s*.09,s*.2,0,false,-.6);B(0x14161a,0,s*.74,s*.51,s*.3,s*.07,s*.03)});return}
 const c=pick([0x5a3c20,0x624428,0x4a3420],R()),e=shade(c,.62);B(c,0,s/2,0,s*.94,s*.94,s*.94);
 for(const a of[-1,1])for(const b of[-1,1]){B(e,a*s*.46,s/2,b*s*.46,s*.11,s*1.01,s*.11);B(e,0,s/2+b*s*.445,a*s*.46,s*.82,s*.12,s*.1);B(e,a*s*.46,s/2+b*s*.445,0,s*.1,s*.12,s*.82)}
 for(let i=0;i<4;i++)at(0,0,0,i*HP,()=>{for(let k=-1;k<2;k++)Q(shade(c,.72),k*s*.21,s/2,s*.473,s*.025,s*.82);B(e,0,s/2,s*.475,s*.1,s*1.04,s*.025,0,0,(i%2?1:-1)*.78)});
 for(let k=-1;k<2;k++)F(shade(c,.72),k*s*.21,s*.972,0,s*.025,s*.84);if(R()<.6)Q(0x8a1a14,s*.14,s*.62,s*.49,s*.2,s*.13,0,false,.1)}
const crateKind=()=>TH_()==='lab'||TH_()==='metro'||TH_()==='archive'||TH_()==='labroom'?'case':'wood';
crate=function(x,z,s=1.1){const R=rng(x,z,23);smooth(()=>at(x,0,z,0,()=>crateModel(s,R,crateKind())));SOL.push({x,z,hx:s/2,hz:s/2,top:s})};

function barrelModel(R){const c=pick([0x3a1a14,0x1a3230,0x3a3418,0x26222c],R());A('hoop',c,0,.58,0,.4,1.14,.4);for(const y of[.05,.38,.8,1.13])A('hoop',shade(c,1.55),0,y,0,.43,.055,.43);A('disc',0x14161a,0,1.14,0,.41,.41,1,-HP);A('cyl',0x8a9096,.16,1.175,.08,.06,.03,.06);
 for(let i=0;i<3;i++)at(0,0,0,i*2.09,()=>{Q(0xc8a018,0,.58,.404,.24,.24,0,false,.785);Q(0x14100a,0,.58,.408,.05,.13)})}
barrel=function(x,z){const g=add(new THREE.Group(),()=>barrelModel(rng(x,z,25)));const r=new THREE.Mesh(cyl,eyeMat);r.scale.set(.425,.07,.425);r.position.y=.93;g.add(r);g.position.set(x,0,z);levelG.add(g);const o={x,z,r:.45,top:1.15,g,on:true,barrel:true};SOL.push(o);barrels.push(o)};

lamp=function(x,z,lit){const k=x>0?-1:1,c=0x22262c;
 A('cyl',c,x,.18,z,.2,.36,.2);A('cyl',shade(c,1.6),x,.4,z,.13,.08,.13);A('pipe',c,x,2.75,z,.085,4.7,.085);A('cyl',shade(c,1.6),x,3.6,z,.11,.09,.11);
 B(c,x+k*.3,5.1,z,.68,.09,.09,0,0,k*.42);B(c,x+k*.95,5.22,z,.76,.09,.09);B(c,x+k*.3,4.8,z,.5,.05,.05,0,0,k*.75);
 frustum(c,x+k*1.4,5.05,z,.62,.34,.34,.2,.2);lit?G(0xffe0a8,x+k*1.4,5.04,z,.44,.05,.24):B(0x4a5258,x+k*1.4,5.03,z,.44,.04,.24);
 if(lit){lampGlow(x+k*1.4,4.95,z,4.5);const m=new THREE.Mesh(coneG,shaftMat);m.position.set(x+k*1.4,2.5,z);levelG.add(m)}SOL.push({x,z,r:.15,top:99})};
const coneG=new THREE.ConeGeometry(2,5,16,1,true);

// ================= МЕЛОЧИ УЛИЦЫ (открытый мир) =================
function fenceDraw(cx,cz,len,h,hor){const R=rng(cx,cz,27),wood=h<1.2||/forest|park|rangers|private|home|graves/.test(distId(cx,cz));
 at(cx,0,cz,hor?0:HP,()=>{const c=wood?0x4a3826:0x3a4048;
  for(let a=-len/2;a<=len/2+.01;a+=2){B(shade(c,.7),a,(h+.1)/2,0,wood?.14:.1,h+.1,wood?.14:.1);if(!wood)A('ball',0x9aa0a6,a,h+.16,0,.07,.07,.07);else A('cone',shade(c,.7),a,h+.2,0,.12,.14,.12)}
  if(wood){for(const y of[h*.34,h*.76])B(shade(c,.8),0,y,0,len,.09,.05);for(let a=-len/2+.16;a<len/2-.05;a+=.25){if(R()<.07)continue;const hh=h*(.86+R()*.14);B(shade(c,.8+R()*.45),a,hh/2+.04,.045,.14,hh,.035,0,0,R()<.08?.18:0)}}
  else{for(const y of[h*.18,h*.92])B(c,0,y,0,len,.06,.06);for(let a=-len/2+.2;a<len/2-.1;a+=.28)B(c,a,h*.55,0,.035,h*.82,.035);for(let a=-len/2+.2;a<len/2-.1;a+=.28)A('cone',c,a,h*1.0,0,.05,.12,.05)}})}
function benchDraw(x,z,ry){const n=ry?1:0;at(x,0,z,n?HP:0,()=>{for(const a of[-.74,.74]){B(0x1a1c20,a,.25,0,.08,.5,.46);B(0x1a1c20,a,.72,-.24,.08,.5,.07,0,-.12);B(0x1a1c20,a,.66,.02,.07,.05,.46)}
  for(let k=0;k<3;k++)B(k%2?0x5a3a20:0x4e321c,0,.5,-.16+k*.17,1.8,.05,.14);for(let k=0;k<2;k++)B(0x54361e,0,.74+k*.2,-.27-k*.025,1.8,.14,.04,0,-.12)})}
function tentDraw(x,z){const R=rng(x,z,29),c=pick([0x2a4a3a,0x3a4430,0x4a3a28,0x2c3c4c],R());at(x,0,z,0,()=>{
  for(const a of[-1.45,1.45])for(const b of[-1.45,1.45])B(0x8a8478,a,.6,b,.07,1.2,.07);
  A('hip',c,0,1.12,0,3.3,.95,3.3);for(const s of[-1,1]){B(shade(c,1.3),0,1.1,s*1.62,3.34,.18,.04);B(shade(c,1.3),s*1.62,1.1,0,.04,.18,3.34)}
  B(shade(c,.75),0,.62,-1.5,2.9,.96,.05);for(const s of[-1,1])B(shade(c,.75),s*1.5,.62,-.5,.05,.96,2);
  for(const s of[-1,1]){Q(0xd8d0c0,s*1.53,.8,-.5,.6,.6,s*HP);Q(0xa01a20,s*1.54,.8,-.5,.44,.14,s*HP);Q(0xa01a20,s*1.54,.8,-.5,.14,.44,s*HP)}
  B(0x22262c,0,.42,0,.9,.06,2);for(const a of[-.4,.4])for(const b of[-.9,.9])B(0x22262c,a,.22,b,.05,.44,.05);B(0x9a968c,0,.52,0,.84,.14,1.94);B(0x6a1c20,0,.6,.28,.86,.06,1.3);B(0xc8c4b8,0,.63,-.76,.6,.12,.34);B(0x8a9096,.9,.7,-.9,.03,1.4,.03);A('ball',0x9ac8c0,.9,1.45,-.9,.09,.15,.09)})}
function stallDraw(x,z,col){const R=rng(x,z,31),c=col==='red'?0x9a2a22:col==='barrel'?0x2a5a7a:col==='wood'?0x8a6a1c:col==='glass'?0x2a6a4a:0x6a2a6a;at(x,0,z,0,()=>{
  for(const a of[-1.4,1.4])for(const b of[-.9,.9])B(0x3a2a1a,a,1.2,b,.1,2.4,.1);
  for(let i=0;i<8;i++){const u=-1.4+i*.4;B(i%2?0xb8b0a0:c,u,2.46,0,.4,.07,2.34,0,.14);B(i%2?0xb8b0a0:c,u,2.19,1.19,.4,.24,.03)}
  B(0x4a3420,0,.46,.6,2.8,.92,.6);for(let i=0;i<9;i++)Q(0x2e2012,-1.28+i*.32,.46,.906,.035,.9);B(0x6a5034,0,.95,.6,2.96,.07,.72);
  for(let i=0;i<5;i++){const u=-1.1+i*.55;B(0x54381c,u,1.04,.6,.46,.12,.46);const goods=pick([0xc04a14,0x8a1a20,0x4a7a22,0xb89a20,0x6a2a5a],R());for(let k=0;k<5;k++)A('ball',goods,u+(k%3-1)*.12,1.15+(k>2?.08:0),.6+(k%2-.5)*.18,.08,.08,.08)}
  B(0x54381c,-.9,.25,-.4,.6,.5,.6);B(0x54381c,.7,.2,-.5,.7,.4,.5);A('ball',0x5a4a2a,0,.3,-.6,.34,.3,.3);B(0x14161a,0,1.95,1.02,1.4,.34,.05);for(let i=0;i<6;i++)Q(c,-.55+i*.22,1.95,1.05,.13,.18)})}
function sandbagDraw(x,z,hor,list){const R=rng(x,z,33);for(const[px,py,pz,ry]of list){const c=pick([0x5a5238,0x4a4630,0x64583a],R());at(px,py,pz,(hor?0:HP)+(R()-.5)*.16+ry*.3,()=>{B(c,0,0,0,.66,.27,.46);for(const s of[-1,1])frustum(c,s*.36,-.11,0,.12,.4,.06,.3,.2);B(shade(c,.55),0,.138,0,.62,.012,.04)})}}
function containerDraw(x,z,ry,k,level){const R=rng(x,z,35+level),n=ry?1:0,c=k==='barrel'?0x7a2a1a:k==='rock'?0x2a4a6a:pick([0x3a5a3a,0x6a5418,0x4a3a5a],R()),y=1.3+level*2.6;
 at(x,y,z,n?HP:0,()=>{B(c,0,0,0,5.9,2.45,2.4);for(const s of[-1,1]){for(let a=-2.6;a<=2.6;a+=.42)B(shade(c,1.25),a,0,s*1.215,.2,2.2,.05);B(shade(c,.55),0,1.2,s*1.22,6,.14,.08);B(shade(c,.55),0,-1.2,s*1.22,6,.14,.08);
   for(const e of[-1,1])B(shade(c,.55),e*2.96,0,s*1.2,.14,2.55,.14)}
  for(const z_ of[-.6,.6]){Q(shade(c,.7),2.96,0,z_,1.14,2.2,HP);for(const q of[-.3,.3])B(0x8a9096,2.99,0,z_+q,.04,2.3,.05);B(0x8a9096,3,-.2,z_,.05,.06,.5)}
  Q(0xd8d0c0,-1.2,.5,1.245,1.2,.24);Q(0xd8d0c0,-1.45,.16,1.245,.7,.14)})}
function cordonBlock(u,v,hor,red){at(u,0,v,hor?0:HP,()=>{frustum(0x5a5c60,0,0,0,2.24,.68,2.2,.34,1.1);for(const f of[-1,1])for(let k=0;k<3;k++)A('q',k%2?0xc8c0b0:0xb02418,-.6+k*.6,.62,f*.27,.3,.46,1,f*-.16,f>0?0:PI,.55);
  S(red?0xb02418:0xc8c0b0,0,1.3,.02,2.1,.18,.14);Q(red?0xb02418:0xc8c0b0,0,1.3,-.06,2.1,.18,PI);if(red)G(0xff5a18,0,1.46,0,.14,.12,.14)})}

// ================= ДОРОГИ =================
const ASPH=0x1b1d21,WALK=0x33353a,KERB=0x66665f,PAINT_=0x8a8674,YELL=0x8a6a1c;
function roadRun(horiz,c,len,R,cross){ // дорога вдоль x (horiz) или z с центром на линии c, концы ±len
 const P=(u,v)=>horiz?[u,c+v]:[c+v,u],RECT=(col,u,v,lu,lv,y,ry=0)=>{const[x,z]=P(u,v);F(col,x,y,z,horiz?lu:lv,horiz?lv:lu,ry)};
 const lift=horiz?.001:0,inCross=(u,m=0)=>cross.some(k=>Math.abs(u-k)<4+m);
 for(let u=-len;u<len;u+=14){const w=Math.min(14,len-u),m=u+w/2;RECT(ASPH,m,0,w,8,.014+lift);
  // колеи, заплатки, трещины
  for(const s of[-2.2,2.2])RECT(0x17181c,m,s+(R()-.5)*.3,w,.9,.0165+lift);
  for(let i=0;i<2;i++)if(R()<.6)RECT(R()<.5?0x111216:0x282a2e,u+R()*w,(R()-.5)*5,1+R()*2.6,.8+R()*1.6,.018+lift+i*.0003,(R()-.5)*.12);
  for(let i=0;i<3;i++){let a=u+R()*w,b=(R()-.5)*7,an=R()*6.28;for(let k=0;k<4;k++){const l=.3+R()*.6,na=a+Math.cos(an)*l,nb=b+Math.sin(an)*l,[x,z]=P((a+na)/2,(b+nb)/2);F(0x050607,x,.0192+lift,z,l+.04,.035+R()*.03,-Math.atan2(horiz?nb-b:na-a,horiz?na-a:nb-b));a=na;b=nb;an+=(R()-.5)*1.6}}}
 // разметка
 for(let u=-len+1.5;u<len;u+=4){if(inCross(u,3)||R()<.12)continue;RECT(PAINT_,u,(R()-.5)*.04,1.9,.14,.0215+lift)}
 for(const s of[-3.62,3.62])for(let u=-len;u<len;u+=6){if(inCross(u+3,3))continue;RECT(PAINT_,u+3,s,5.6-R()*1.2,.1,.021+lift)}
 // бордюры, тротуары, люки, ливнёвки
 for(const s of[-1,1]){for(let u=-len;u<len;u+=4){const m=u+2;if(inCross(m,2))continue;
   const[x,z]=P(m,s*4.1);if(R()<.06)continue;B(R()<.1?0x8a6a1c:KERB,x,.045,z,horiz?3.94:.2,.09,horiz?.2:3.94);
   RECT(WALK,m,s*5.05,4,1.7,.0235+lift);for(let k=-1;k<=1;k++)RECT(0x222428,m+k*1.33,s*5.05,.045,1.7,.0255+lift);RECT(0x222428,m,s*5.05,4,.045,.026+lift);
   if(R()<.14)RECT(0x2a2c30,m+(R()-.5)*2,s*(4.6+R()),.9+R(),.6+R()*.6,.027+lift,R()*.5);
   RECT(0x0e0f12,m,s*3.85,4,.24,.022+lift)}
  for(let u=-len+9+s*3;u<len;u+=23){if(inCross(u,2))continue;RECT(0x050607,u,s*3.82,.8,.34,.028+lift);for(let k=-2;k<3;k++)RECT(0x55585c,u+k*.15,s*3.82,.05,.34,.029+lift)}}
 for(let u=-len+12;u<len;u+=31){if(inCross(u,2))continue;const[x,z]=P(u,(R()-.5)*4);A('cyl12',0x34373b,x,.021+lift,z,.5,.006,.5);A('cyl12',0x131417,x,.0235+lift,z,.4,.006,.4);for(let k=-1;k<2;k++)F(0x34373b,x+k*.2,.028+lift,z,.05,.55)}}
function streets(){const X=130,Z=139,R=rng(1,2,37),xs=[-77,-24,24,77],zs=[-85,-27,27,85];
 for(const x of xs)roadRun(false,x,Z,R,zs);for(const z of zs)roadRun(true,z,X,R,xs);
 for(const x of xs)for(const z of zs){F(ASPH,x,.0175,z,8.2,8.2);
  // переходы и стоп-линии со всех четырёх сторон
  for(const s of[-1,1]){for(let a=-3.2;a<3.3;a+=.9){F(0x969280,x+a,.031,z+s*5.6,.45,2.2);F(0x969280,x+s*5.6,.031,z+a,2.2,.45)}F(PAINT_,x+s*2,.032,z+s*7.2,3.6,.24);F(PAINT_,x+s*7.2,.032,z-s*2,.24,3.6);
   for(const t of[-1,1]){B(KERB,x+s*4.1,.045,z+t*5,.2,.09,1.9);B(KERB,x+s*5,.045,z+t*4.1,1.9,.09,.2);F(WALK,x+s*5.05,.0245,z+t*5.05,1.9,1.9)}}
  A('cyl12',0x34373b,x+1.4,.033,z-1.2,.55,.006,.55);A('cyl12',0x131417,x+1.4,.036,z-1.2,.44,.006,.44)}}

// ================= МЕБЕЛЬ И ВЕЩИ (разрушаемые) =================
const WOOD=0x6a4628,WOOD2=0x452c18,CLOTH=[0x7a2830,0x2a4a6a,0x4a5a34,0x6a4a6a],WHITE=0xc0bcb0;
function furnDraw(kind,R){const cl=pick(CLOTH,R());
 if(kind==='table'){B(WOOD,0,.78,0,1.2,.07,.8);B(WOOD2,0,.72,0,1.06,.07,.66);for(const a of[-.52,.52])for(const b of[-.32,.32])frustum(WOOD2,a,0,b,.06,.06,.1,.1,.74);
  G(0xffd890,.3,.99,0,.16,.14,.16);A('cyl',0x2a2c30,.3,.85,0,.03,.14,.03);frustum(0x8a5a2a,.3,1.0,0,.26,.26,.14,.14,.14);
  B(WHITE,-.25,.825,.06,.3,.02,.22,.3);A('cyl',0x3a6a7a,-.08,.89,-.2,.05,.15,.05);A('cyl',0xb8b0a0,-.4,.86,-.15,.055,.09,.055)}
 else if(kind==='shelf'){for(const y of[.1,.7,1.3,1.95])B(WOOD,0,y,0,1.4,.07,.48);for(const s of[-.7,.7])B(WOOD2,s,1,0,.08,2,.52);B(WOOD2,0,1.02,0,1.36,1.94,.02); // книги с обеих сторон
  for(const f of[-1,1])for(const y of[.135,.735,1.335]){let u=-.62;while(u<.55){const w=.06+R()*.09,h=.26+R()*.22;if(R()<.16){u+=.14;continue}B(pick([0x8a2420,0x2a4a6a,0xb8a878,0x3a5a34,0x5a3a5a,0x14181c],R()),u+w/2,y+h/2,f*.11,w,h,.19,0,0,R()<.1?.25:0);u+=w+.008}}
  B(0x8a7a5a,.3,2.09,0,.34,.22,.26);A('ball',0x2a5a2a,-.4,2.14,0,.16,.18,.16)}
 else if(kind==='bed'){B(WOOD2,0,.26,0,1.2,.22,1.72);for(const a of[-.55,.55])for(const b of[-.8,.8])B(0x2a1a0e,a,.09,b,.1,.18,.1);B(0x9a968a,0,.43,0,1.14,.14,1.66);B(cl,0,.52,.2,1.18,.09,1.22);B(shade(cl,1.35),0,.55,-.4,1.19,.06,.16);for(const s of[-1,1])B(shade(cl,.8),s*.595,.4,.2,.03,.26,1.22);
  B(WHITE,-.02,.56,-.64,.8,.14,.34,.06);B(WOOD,0,.62,-.86,1.26,.72,.08);B(WOOD2,0,1.0,-.86,1.34,.08,.11);B(WOOD,0,.4,.87,1.26,.36,.06)}
 else if(kind==='sofa'){B(shade(cl,.75),0,.24,0,1.9,.3,.9);for(const a of[-.82,.82])for(const b of[-.34,.34])B(0x1a100a,a,.05,b,.09,.1,.09);for(let i=0;i<3;i++){B(cl,-.53+i*.53,.45,.08,.5,.14,.7,(R()-.5)*.06);B(shade(cl,1.12),-.53+i*.53,.74,-.27,.5,.42,.18,0,-.12)}
  B(shade(cl,.75),0,.62,-.4,1.9,.6,.1);for(const a of[-.62,0,.62]){Q(shade(cl,.55),a+.31,.62,-.452,.025,.52,PI);Q(shade(cl,.92),a,.62,-.452,.5,.42,PI)}for(const s of[-.87,.87]){B(shade(cl,.85),s,.5,.04,.16,.34,.86);A('pipe',shade(cl,.95),s,.68,.04,.09,.86,.09,HP)}B(0xb89a40,.5,.6,.02,.32,.28,.1,.4,-.3,.3)}
 else if(kind==='fridge'){B(WHITE,0,.87,0,.78,1.7,.72);B(0x8a8880,0,1.2,.366,.76,.03,.01);for(const y of[1.45,.75])B(0x5a626a,.27,y,.39,.05,.36,.05);B(0x14161a,0,.03,0,.74,.06,.66);for(let i=0;i<4;i++)Q(pick([0xc04a14,0x2a6aa0,0xd8c020,0x6a9a3a],R()),(R()-.6)*.4,1.45+(R()-.5)*.4,.364,.09,.11);B(0x54381c,0,1.82,0,.4,.2,.3);for(let y=.45;y<1.55;y+=.11)Q(0x2a2e32,0,y,-.364,.58,.025,PI);for(const a of[-.29,.29])Q(0x2a2e32,a,.98,-.366,.025,1.14,PI);Q(0x14161a,0,.2,-.364,.7,.22,PI)}
 else if(kind==='chair'){B(WOOD,0,.46,0,.5,.07,.5);for(const a of[-.2,.2])for(const b of[-.2,.2])B(WOOD2,a,.22,b,.06,.44,.06)}}
// кровать и стулья в домике стоят по-своему
function houseBed(back,R){const cl=pick(CLOTH,R());B(WOOD2,0,.27,0,1.5,.24,1.9);for(const a of[-.68,.68])for(const b of[-.9,.9])B(0x2a1a0e,a,.1,b,.12,.2,.12);B(0x9a968a,0,.46,0,1.42,.16,1.84);B(cl,0,.56,-back*.24,1.46,.08,1.36);B(shade(cl,1.35),0,.59,back*.4,1.47,.06,.16);
 for(const s of[-.34,.34])B(WHITE,s,.6,back*.68,.56,.14,.34,s*.2);B(WOOD,0,.72,back*.96,1.58,.84,.09);B(WOOD2,0,1.16,back*.96,1.66,.09,.13);B(WOOD,0,.45,-back*.96,1.58,.42,.07)}
function houseShelf(R){for(const y of[.1,.75,1.4,2.05])B(WOOD,0,y,0,.6,.07,1.7);for(const z of[-.85,.85])B(WOOD2,0,1.05,z,.62,2.1,.08);for(const y of[.135,.785,1.435]){let v=-.78;while(v<.68){const w=.05+R()*.08,h=.28+R()*.24;if(R()<.18){v+=.15;continue}B(pick([0x8a2420,0x2a4a6a,0xb8a878,0x3a5a34,0x5a3a5a],R()),0,y+h/2,v+w/2,.36,h,w);v+=w+.008}}}
function houseChair(s){B(WOOD,0,.46,0,.5,.06,.5);B(shade(WOOD,1.3),0,.5,0,.4,.03,.4);for(const a of[-.2,.2])for(const b of[-.2,.2])B(WOOD2,a,.22,b,.055,.44,.055);for(const b of[-.2,.2])B(WOOD2,s*.22,.76,b,.055,.62,.055);for(const y of[.74,.98])B(WOOD,s*.22,y,0,.04,.13,.46)}
function vendDraw(R){const c=pick([0x9a2420,0x2a4a8a,0x2a6a4a],R());B(c,0,1,0,1,2,.75);B(shade(c,1.4),0,2.03,0,1.04,.08,.79);B(0x14161a,0,.04,0,1.04,.08,.79);Q(0x0c1418,-.14,1.25,.38,.66,1.16);for(const y of[.9,1.25,1.6]){Q(0x5a626a,-.14,y-.14,.386,.62,.03);for(let i=0;i<4;i++)if(R()<.8)Q(pick([0xc04a14,0x2a8ac0,0xd8c020,0x6a9a3a,0xd0d0d0],R()),-.37+i*.155,y-.02,.39,.09,.2)}
 B(0x0a0b0d,0,.36,.38,.72,.3,.05);B(0x8a949c,.34,1.2,.385,.18,.56,.03);for(let i=0;i<4;i++)G(0x60d8ff,.34,1.38-i*.1,.405,.08,.04,.01);G(0xfff0c0,0,1.93,.385,.82,.14,.02);Q(shade(c,.6),0,1.0,-.378,.8,1.6,PI);for(let y=.2;y<.6;y+=.08)Q(0x0a0b0d,0,y,-.382,.6,.035,PI);Q(0xb8b4a0,.2,1.5,-.382,.3,.2,PI)}

// ---------- разрушаемые вещи открытого мира ----------
const BK={
 crate(g,s,x,z){add(g,()=>crateModel(s,rng(x,z,39),'wood'))},
 car(body,glass,x,z,big){const m=carModel(x,z,'barrel');const sc=()=>{base=new THREE.Matrix4().makeScale(big,big,big)};
  add(body,()=>{sc();carBody(m.kind,m.paint,m.police)});add(glass,()=>{sc();carGlass(m.kind,0x3a6a84)})},
 vend(g,x,z){add(g,()=>vendDraw(rng(x,z,41)))},
 bed(g,back){add(g,()=>houseBed(back,rng(g.position.x,g.position.z,43)))},
 shelf(g){add(g,()=>houseShelf(rng(g.position.x,g.position.z,45)))},
 table(g){add(g,()=>{const R=rng(g.position.x,g.position.z,47);B(WOOD,0,.78,0,1.6,.08,1);B(WOOD2,0,.71,0,1.42,.07,.84);for(const a of[-.7,.7])for(const b of[-.4,.4])frustum(WOOD2,a,0,b,.07,.07,.12,.12,.74);
   G(0xffd890,.4,1.0,0,.17,.16,.17);A('cyl',0x2a2c30,.4,.86,0,.035,.16,.035);frustum(0x8a5a2a,.4,1.02,0,.3,.3,.16,.16,.15);for(let i=0;i<3;i++)A('cyl',WHITE,-.45+i*.3,.83,(R()-.5)*.4,.11,.015,.11);A('cyl',0x2a5a3a,-.1,.95,-.25,.05,.28,.05)})},
 chair(g,s){add(g,()=>houseChair(s))},
 // мебель в высотках
 furn(g,kind,x,z){add(g,()=>at(x,0,z,0,()=>furnDraw(kind,rng(x,z,49))))}};

// ================= ДОМИК (в него можно войти) =================
// внутри не кирпич, а обои и панели: свой цвет у каждого дома; показываются только вблизи
const HOUSEPAPER=[[0x8a7c62,0x4a3422,0x74674e],[0x5e6e6a,0x3a2c20,0x506058],[0x7e6256,0x41301f,0x6c5248],[0x8c8a7c,0x4e5248,0x7c7a6c]];
function houseLining(q,nx,nz,front,HW,HD,H){const len=nz?HW*2:HD*2,ry=nz?(nz>0?0:PI):nx*HP,off=nz?HD:HW,door=nz===front&&nz!==0,o=q.parent.position,[c,low,stripe]=HOUSEPAPER[Math.abs(Math.round(o.x*7+o.z*13))%4],half=len/2-.26,T_=.26,DW=2.4;
 for(const m of model(()=>at(0,0,0,ry,()=>at(0,0,off-T_-.004,PI,()=>{
  const piece=(x0,x1,y0,y1)=>{if(x1-x0<.02)return;const w=x1-x0,x=(x0+x1)/2;if(y0<.95){const t=Math.min(y1,.95);Q(low,x,(y0+t)/2,0,w,t-y0,0);for(let u=x0+.2;u<x1-.05;u+=.4)Q(shade(low,.7),u,(y0+t)/2,.002,.025,t-y0-.12,0);y0=t}
    if(y1>y0){Q(c,x,(y0+y1)/2,0,w,y1-y0,0);for(let u=x0+.25;u<x1-.05;u+=.34)Q(stripe,u,(y0+y1)/2,.002,.09,y1-y0,0)}};
  if(door){for(const[a,b]of[[-half,-DW/2],[DW/2,half]]){piece(a,b,.04,H);B(low,(a+b)/2,.97,.015,b-a,.07,.04)}piece(-DW/2,DW/2,2.42,H)}
  else{piece(-half,half,.04,1.08);piece(-half,half,2.14,H);let from=-half;for(const w of[-len/4,len/4]){piece(from,w-.67,1.08,2.14);from=w+.67}piece(from,half,1.08,2.14);B(low,0,.97,.015,half*2,.07,.04)}
  B(0x9a927e,0,H-.06,.02,half*2,.12,.05)})),true,true)){m.userData.keep=m.userData.lining=1;m.visible=false;q.add(m)}}
function houseWall(q,nx,nz,front,HW,HD,H,wall){houseLining(q,nx,nz,front,HW,HD,H);add(q,()=>{
 // наружная сторона стены: обшивка, наличники, ставни; локально смотрит в +z
 const len=nz?HW*2:HD*2,ry=nz?(nz>0?0:PI):nx*HP,off=nz?HD:HW,door=nz===front&&nz!==0;
 at(0,0,0,ry,()=>at(0,0,off+.002,0,()=>{
  const seg=(y)=>{if(door&&y<2.4)for(const s of[-1,1])Q(shade(wall,.62),s*(HW/2+.6),y,.004,HW-1.2,.04);else if(!door&&y>1.08&&y<2.14){for(const[a,w]of[[-len/2+(len/4-.65)/2,len/4-.65],[0,len/2-1.3],[len/2-(len/4-.65)/2,len/4-.65]])Q(shade(wall,.62),a,y,.004,w,.04)}else Q(shade(wall,.62),0,y,.004,len,.04)};
  for(let y=.55;y<H-.05;y+=.3)seg(y);
  if(!door)for(const c of[-len/4,len/4]){for(const s of[-1,1]){B(0x24403a,c+s*.9,1.6,.05,.34,1.06,.05);for(let k=-2;k<3;k++)Q(0x16282a,c+s*.9,1.6+k*.18,.08,.28,.03)}B(0x9a8e74,c,1.08,.08,1.6,.08,.16);B(0x9a8e74,c,2.13,.06,1.56,.1,.1);for(const s of[-1,1])B(0x9a8e74,c+s*.68,1.6,.04,.08,1.06,.07);B(0x6a1c20,c,.98,.12,1.1,.14,.18);for(let k=0;k<5;k++)A('ball',k%2?0x2a4a1c:0x3a5a24,c-.4+k*.2,1.1,.13,.11,.09,.09)}
  else{for(const s of[-1,1]){B(0x8a7a5a,s*1.5,1.25,.62,.13,2.5,.13);B(0x3a3026,s*1.5,.08,.62,.24,.16,.24);G(0xffd890,s*1.45,1.9,.08,.12,.2,.05)}B(0x3a1c18,0,2.66,.42,3.4,.1,1,0,.16);B(0x2a1410,0,2.56,.9,3.4,.14,.05);B(0x4a3c2a,0,.04,.5,3.2,.08,.9)}
  for(const s of[-1,1])B(0x9a8e74,s*(len/2-.08),H/2,.02,.16,H,.08)}))})}
function houseRoof(g,HW,HD,H,wall){add(g,()=>{const c=0x3a1c18,slope=z=>H+.72+(HD*.5-z)*.4466+.1; // высота ската над z
  for(const s of[-1,1])for(let k=0;k<6;k++){const z=HD*(1.02-k*.19);B(k%2?c:shade(c,1.4),0,slope(z),s*z,HW*2+.42,.05,HD*.2,0,s*.42)}
  B(shade(c,1.8),0,slope(0),0,HW*2+.4,.12,.3);for(const s of[-1,1])A('gable',shade(wall,.8),s*(HW-.06),H+.2,0,.14,HD*.35,HD*1.56);
  B(0x14100e,HW*.5,H+1.78,-HD*.3,.78,.14,.78);A('pipe',0x22262a,HW*.5,H+1.98,-HD*.3,.14,.3,.14)})}

// ================= ВЫСОТКИ =================
const TPAL=[0x5a626c,0x6e5a48,0x52645a,0x5c5266,0x70685a];
function towerOut(out,t,FH,DOOR,lit){const{HW,HD}=t,N=5,H=N*FH,R=rng(t.x,t.z,51),type=(hash(t.x,t.z,52)*3)|0,wall=pick(TPAL,hash(t.x,t.z,53)),trim=shade(wall,1.4),dark=0x1a2028;
 add(out,()=>{
  for(const s of[-1,1])B(wall,s*(HW-.12),H/2,0,.24,H,HD*2);B(wall,0,H/2,-(HD-.12),HW*2,H,.24);
  {const w=HW-DOOR/2;for(const s of[-1,1])B(wall,s*(DOOR/2+w/2),FH/2,HD-.12,w,FH,.24);B(wall,0,(FH+2.4+H-FH)/2,HD-.12,DOOR,H-2.4,.24)}
  const win=(u,y,len,fr)=>{const on=R()<.14;Q(fr,u,y,.012,1.16,1.4);Q(on?pick(LIT,R()):pick([0x1a2c3a,0x223648,0x101c28],R()),u,y,.022,.98,1.22,0,on);Q(fr,u,y,.028,.05,1.22);Q(fr,u,y+.22,.028,.98,.05);B(fr,u,y-.72,.07,1.24,.08,.16);
   const q=R();if(q<.1){Q(0x4a3018,u,y+.1,.034,1.2,.2,0,false,R()-.5)}else if(q<.24){Q(pick([0x6a2a2a,0x2a3a6a,0x7a7050],R()),u-.3,y,.026,.34,1.2)}};
  // стороны: [ширина, положение, поворот, колонки]
  const su=[-5.6,-3.9,-2.2,0,2.2,3.9,5.6].filter(u=>Math.abs(u)<HW-.6),sv=[-4,-2,0,2,4].filter(v=>Math.abs(v)<HD-.6);
  for(const[px,pz,ry,cols,len,k]of[[0,HD,0,su,HW*2,0],[0,-HD,PI,su,HW*2,1],[HW,0,HP,sv,HD*2,2],[-HW,0,-HP,sv,HD*2,3]])at(px,0,pz,ry,()=>{
   for(let i=0;i<N;i++){const y=i*FH+1.65;
    B(trim,0,i*FH+.05,.04,len+.1,.14,.1);
    for(const u of cols){if(k===0&&!i&&Math.abs(u)<2)continue;
     if(k===0&&u===0){continue}
     win(u,y,len,type===2?dark:trim);
     if(type===0&&i&&(k<2)&&(Math.abs(u)>1.5)&&((u>0)===(i%2===0)||R()<.3)){const c=pick([0x3a4a5a,0x6a4a3a,0x7a766a,0x34503e],R());B(dark,u,y-.8,.4,1.5,.1,.8);B(c,u,y-.38,.78,1.5,.74,.06);for(const s of[-1,1])B(c,u+s*.72,y-.38,.4,.06,.74,.76);if(R()<.35){Q(0x8a8478,u,y+.05,.82,.9,.02);for(let q=0;q<3;q++)Q(pick([0x8a1a1a,0xc8c0b0,0x2a4a7a],R()),u-.35+q*.35,y-.16,.821,.24,.4)}}
     else if(i&&R()<.08){B(0x8a8c8a,u,y-1,.2,.66,.38,.34);A('ring',0x1a1c1e,u,y-1,.375,.13,.13,.13)}}
    if(type===2)Q(trim,0,i*FH+2.55,.016,len,.26)}
   // лестничная клетка над входом
   if(k===0){B(shade(wall,.75),0,(FH+H)/2,.05,2.5,H-FH,.1);for(let i=1;i<N;i++){const on=i===2;Q(on?0xffe0a0:0x26445a,0,i*FH+1.6,.11,1.5,1.9,0,on);for(const a of[-.38,0,.38])Q(dark,a,i*FH+1.6,.114,.05,1.9);Q(dark,0,i*FH+1.6,.114,1.5,.05)}
    for(const s of[-1,1])B(trim,s*1.3,(FH+H)/2,.1,.16,H-FH,.2)}
   if(type===1){for(let u=-len/2+.18;u<len/2;u+=Math.max(1.7,(len-.36)/Math.max(1,Math.round(len/3.4))))B(trim,u,H/2+FH/2,.06,.3,H-FH,.12);for(let y=.4;y<FH-.2;y+=.32)for(const s of[-1,1])Q(shade(wall,.6),s*(len/4+.7),y,.006,len/2-1.4,.04)}
   else{for(let u=-len/2+.06;u<len/2;u+=(len-.12)/2)B(shade(wall,.7),u,H/2,.02,.1,H,.05)}
   if(k){const u=(k%2?1:-1)*(len/2-.4);A('pipe',0x23272c,u,H/2,.14,.09,H,.09)}
   B(shade(wall,.6),k===0?-(len/4+.7):0,.3,.03,k===0?len/2-1.4:len,.6,.08);if(k===0)B(shade(wall,.6),len/4+.7,.3,.03,len/2-1.4,.6,.08);
   B(trim,0,H-.12,.16,len+.3,.24,.34);B(wall,0,H+.45,-.12,len,.9,.24);B(trim,0,H+.94,-.12,len+.1,.1,.36)});
  // подъезд
  B(dark,0,2.66,HD+.55,DOOR+1.2,.16,1.1);B(trim,0,2.77,HD+.55,DOOR+1.3,.06,1.16);for(const s of[-1,1]){B(trim,s*(DOOR/2+.12),1.25,HD+.06,.22,2.5,.16);B(0x3a3e44,s*(DOOR/2+.5),1.3,HD+.95,.12,2.6,.12)}G(0xffd890,0,2.56,HD+.35,.6,.07,.22);G(0x2a4a9a,DOOR/2+.75,2.0,HD+.03,.62,.36,.03);G(0xd8e0f0,DOOR/2+.75,2.0,HD+.05,.1,.22,.02);
  // крыша: надстройка, бак, антенны
  B(shade(wall,.8),HW*.42,H+1.2,-HD*.4,2.2,1.7,1.9);B(dark,HW*.42,H+2.1,-HD*.4,2.4,.14,2.1);A('cyl12',0x4a3826,-HW*.45,H+1.9,-HD*.35,1.05,1.7,1.05);A('cone',0x22262a,-HW*.45,H+3.1,-HD*.35,1.15,.65,1.15);for(const a of[-.7,.7])for(const b of[-.7,.7])B(dark,-HW*.45+a,H+.6,-HD*.35+b,.12,1.2,.12);
  for(let i=0;i<3;i++){const u=(R()-.5)*HW*1.4;B(0x2a2e34,u,H+1.6,HD*.5,.06,2.4,.06);for(let q=0;q<3;q++)B(0x2a2e34,u,H+2+q*.35,HD*.5,.9-q*.2,.05,.05)}},true,false)}

// этаж высотки: обои, радиаторы, двери квартир, перила, ступени
// комната по этажу и теме x_rooms: жильё, детская, больничный этаж, склад, разгром, контора
const ROOM=['home','kid','clinic','store','wreck','office'];
const PAPERS={home:[0x86765e,0x66786a,0x76667a,0x886656],kid:[0x8a6a76,0x66809a,0x6a866e,0x968258],clinic:[0x868f89],store:[0x646058],wreck:[0x867c6c,0x6c7470],office:[0x84847c,0x8a8272]};
const tint={},tintMat=(c,glow)=>tint[c+''+!!glow]||(tint[c+''+!!glow]=glow?new THREE.MeshBasicMaterial({color:c}):new THREE.MeshToonMaterial({color:c,emissive:c,emissiveIntensity:.05}));
const INNER=[0x9a8e7c,0x8a7a80,0x7a8a86,0x9a826a];
function floorCover(kind,R,w,d){const y=.006;
 if(kind==='clinic'){F(0x505a56,0,y,0,w,d);for(let u=-w/2+1.2;u<w/2-.2;u+=1.2)F(0x3c4642,u,y+.002,0,.02,d);for(let v=-d/2+1.2;v<d/2-.2;v+=1.2)F(0x3c4642,0,y+.003,v,w,.02)}
 else if(kind==='office'){F(0x343c44,0,y,0,w,d);for(let u=-w/2+.4;u<w/2-.3;u+=.8)for(let v=-d/2+.4;v<d/2-.3;v+=.8)if((Math.round((u+v)/.8)&1))F(0x3e4650,u,y+.002,v,.79,.79)}
 else if(kind==='store'){F(0x45423c,0,y,0,w,d);for(const u of[-w*.28,w*.28])F(0x8a7018,u,y+.002,0,.1,d*.9);for(let k=0;k<7;k++)F(pick([0x2e2c28,0x54504a],R()),(R()-.5)*(w-1),y+.003+k*.0002,(R()-.5)*(d-1),.4+R(),.3+R()*.7,R()*3)}
 else{const c=kind==='wreck'?[0x3c2e20,0x342616,0x46362a]:[0x5a4028,0x503822,0x64482e];for(let u=-w/2+.2;u<w/2-.1;u+=.4)F(pick(c,R()),u,y+R()*.001,0,.38,d);
  for(let k=0;k<w*3;k++)F(0x1e140c,-w/2+.2+.4*(R()*w*2.5|0),y+.002,(R()-.5)*(d-.4),.38,.02);
  if(kind==='kid'){F(0x5a6a86,0,y+.004,0,2.6,2.0);F(0x8a6a58,0,y+.005,0,2.2,1.6)}else if(kind==='home'){F(0x4a1e20,0,y+.004,0,2.6,1.9);F(0x8a6a3a,0,y+.005,0,2.3,1.6);F(0x52242a,0,y+.006,0,2.1,1.4)}}}
function towerFloor(t,i,walls,base_,roof){const{HW,HD,ZS,SW,top}=t,R=rng(t.x+i*7,t.z,55),T=.2;
 if(roof){add(walls,()=>{for(const s of[-1,1]){B(0x8a9096,s*(HW-.12),1.14,0,.34,.08,HD*2+.1);B(0x8a9096,0,1.14,s*(HD-.12),HW*2+.1,.08,.34)}
   for(let k=0;k<3;k++){const u=HW*(-.1+k*.3),v=-HD+1.1;B(0x6a727a,u,.3,v,1,.6,.8);A('cyl12',0x14181c,u,.62,v,.32,.04,.32)}
   for(const s of[-1,1])A('pipe',0x3a3e44,s*(HW-.6),.18,0,.09,HD*1.4,.09,HP);A('dome',0xb0b0aa,-HW*.45,1.9,-HD*.55,.6,.24,.6,-1.2,.6);B(0x2a2e34,-HW*.45,1.4,-HD*.55,.08,1,.08);
   for(let k=0;k<10;k++)F(pick([0x14161a,0x22262c,0x3a2a1a],R()),(R()-.5)*(HW*2-1.4),.012+k*.0004,(R()-.5)*(HD*2-1.4),.4+R()*1.2,.4+R(),R()*3)},true,true);bake(walls,true,true);return}
 const n_=Math.max(0,window.OWROOMS?.list.indexOf(t)??0),kind=ROOM[(n_+i)%6],paper=pick(PAPERS[kind],((t.col+i)%4)/4);
 // стены комнаты — своим цветом, окна — тёмное стекло вместо голубых квадратов
 for(const o of walls.children){const m=o.material;if(!o.isMesh||!m.color)continue;const h=m.color.getHex();if(m.isMeshToonMaterial&&INNER.includes(h))o.material=tintMat(paper);else if(m.isMeshBasicMaterial&&h===0x3a5a80)o.material=tintMat(0x0b121a,true)}
 add(walls,()=>{
  let w_=0;for(const[px,pz,ry,len,door]of[[0,-(HD-T),0,HW*2-.2,false],[0,HD-T,PI,HW*2-.2,i===0],[HW-T,0,-HP,HD*2-.2,false],[-(HW-T),0,HP,HD*2-.2,false]])at(px,0,pz,ry,()=>{
   const n=Math.max(1,Math.floor((len+.2)/3.2)),step=(len+.2)/n,col=Array.from({length:n},(_,k)=>-(len+.2)/2+step*(k+.5)),parts=door?[[-(len/4+.65),(len-2.6)/2],[len/4+.65,(len-2.6)/2]]:[[0,len]];
   const free_=u=>!(door&&Math.abs(u)<1.4)&&(door||!col.some(c=>Math.abs(u-c)<.75)),kitchen=kind==='home'&&w_===2;w_++;
   // отражения в стёклах и переплёт
   if(!door)for(const c of col){G(0x1a2a3a,c-.3,1.78,-.112,.1,.95,.004,0,0,-.6);G(0x142230,c-.1,1.62,-.111,.04,.8,.004,0,0,-.6);B(0x4a3a28,c,1.66,-.1,1.3,.045,.03)}
   const low=(c,h)=>{for(const[u,w]of parts)Q(c,u,h/2,.01,w,h-.02)},rail=(c,y,th=.06,d=.05)=>{for(const[u,w]of parts)B(c,u,y,d/2+.005,w,th,d)};
   const each=(du,fn)=>{for(const[u0,w]of parts)for(let u=u0-w/2+du/2;u<u0+w/2-.04;u+=du)fn(u)};
   const radiators=()=>{if(!door)for(const c of col){for(let k=0;k<8;k++)B(0x9a9a94,c-.42+k*.12,.52,.1,.08,.56,.1);B(0x6a6e70,c,.22,.1,1,.04,.04)}};
   if(!door)for(const c of col)B(0x8a8478,c,.98,.09,1.5,.07,.18); // подоконники
   if(kind==='home'){if(kitchen){low(0x8a948c,1.55);for(let y=.31;y<1.55;y+=.31)for(const[u,w]of parts)Q(0x5a665e,u,y,.014,w,.014);each(.31,u=>Q(0x5a665e,u,.78,.016,.014,1.52));rail(0x4a3020,1.57)}else{low(shade(paper,.55),1.0);rail(0x4a3020,1.02);each(.5,u=>Q(shade(paper,.45),u,.5,.014,.035,.9))}
     each(.42,u=>{if(free_(u))Q(shade(paper,1.14),u,1.98,.008,.1,1.84)});radiators();
     const curtain=pick([0x6a2a30,0x2a3a5a,0x6a6046,0x3a5a44],R());if(!door)for(const c of col)if(R()<.75){B(0x3a2a1a,c,2.5,.08,1.9,.05,.05);for(const s of[-1,1])if(R()<.85)for(let k=0;k<3;k++)B(shade(curtain,k%2?1:.8),c+s*(.62+k*.11),1.72,.07+(k%2)*.03,.11,1.56,.04)}}
   else if(kind==='kid'){low(shade(paper,.66),.9);rail(0xb0a890,.92);for(let y=1.18,r_=0;y<2.8;y+=.34,r_++)each(.42,u=>{const uu=u+(r_&1)*.2;if(free_(uu))Q(r_&1?0xb8b098:shade(paper,1.3),uu,y,.008,.08,.08,0,false,PI/4)});
     each(1.05,u=>{if(free_(u)&&R()<.45){Q(0xb8b4a0,u,1.6+R()*.4,.016,.42,.32,0,false,(R()-.5)*.3);Q(pick([0x9a3a2a,0x3a6a8a,0x8a7a20],R()),u,1.62,.02,.2,.16,0,false,R()*3)}});radiators()}
   else if(kind==='clinic'){low(0x7c928c,1.62);for(let y=.33;y<1.6;y+=.32)for(const[u,w]of parts)Q(0x55706a,u,y,.014,w,.016);each(.32,u=>Q(0x55706a,u,.81,.016,.016,1.58));rail(0x2e5a54,1.66,.1);rail(0x8a9298,.92,.07,.11);radiators();
     each(2.7,u=>{if(free_(u)&&R()<.8){Q(0xb4b8b4,u,2.2,.014,.46,.46);Q(0x8a1a18,u,2.2,.02,.3,.09);Q(0x8a1a18,u,2.2,.022,.09,.3)}})}
   else if(kind==='store'){each(.3,u=>{Q(pick([0x54442e,0x4a3a26,0x5e4c34],R()),u,.8,.01,.28,1.58);Q(0x22180e,u+.145,.8,.013,.014,1.58)});rail(0x3a2c1a,1.62,.08);rail(0x8a7018,.04,.08,.02);
     each(1.6,u=>{if(!free_(u))return;for(const a of[-.55,.55])B(0x3a4046,u+a,1.1,.17,.05,2.2,.3);for(const y of[.55,1.25,1.95]){B(0x52585e,u,y,.18,1.16,.04,.32);for(const a of[-.3,.25])if(R()<.75){const h=.2+R()*.3;B(pick([0x6a5430,0x3a4a3a,0x4a4a4e,0x6a3a28],R()),u+a,y+h/2+.02,.18,.34+R()*.14,h,.26)}}});
     for(const c of col)if(!door&&R()<.5){Q(0xb8a820,c,2.55,.014,.5,.22);Q(0x14100a,c,2.55,.018,.3,.05)}}
   else if(kind==='wreck'){each(.9,u=>{if(R()<.55){const uu=u+(R()-.5)*.3,y=free_(uu)?.5+R()*2:.3+R()*.4,w=.3+R()*.6,h=.2+R()*.5;Q(0x3a3228,uu,y,.012,w,h,0,false,(R()-.5)*.6);for(let k=-h/2+.06;k<h/2-.03;k+=.09)Q(0x6a5a40,uu,y+k,.016,w*.8,.025)}
       if(free_(u)&&R()<.45){let x=u,y=2.7;for(let k=0;k<6;k++){const nx=x+(R()-.5)*.3,ny=y-.2-R()*.15;Q(0x1e1a14,(x+nx)/2,(y+ny)/2,.02,.018,Math.hypot(nx-x,ny-y),0,false,Math.atan2(nx-x,y-ny));x=nx;y=ny}}});rail(0x2a2016,.1,.12,.03)}
   else{low(0x3a4a58,1.12);rail(0x8a7a50,1.14);each(1.2,u=>Q(0x2c3844,u,.56,.014,.04,1.1));
     each(2.2,u=>{if(!free_(u))return;if(R()<.55){Q(0x5a4630,u,1.85,.014,1.1,.8);for(let k=0;k<7;k++)Q(pick([0xb8b4a0,0xa8a460,0x8aa0a8],R()),u-.4+(k%4)*.27,1.7+(k>3?.3:0)+R()*.05,.018,.2,.25,0,false,(R()-.5)*.3)}else{B(0x565c62,u,.7,.16,.7,1.4,.3);for(let y=.2;y<1.4;y+=.32){Q(0x3a4046,u,y+.14,.316,.6,.28);Q(0xb0b4b8,u,y+.2,.32,.14,.03)}}});radiators()}
   rail(shade(paper,.45),2.88,.08,.05);if(!door)rail(0x221a12,.09,.16,.04);
   if(R()<.45)Q(shade(paper,.72),(R()-.5)*(len-1.5),2.35+R()*.3,.018,.4+R()*.8,.2+R()*.3,0,false,R()-.5)});
  // светильник по комнате и мусор на полу
  A('cyl',0x2a2e34,0,2.9,0,.03,.16,.03);if(kind==='clinic'||kind==='office'){B(0x6a747c,0,2.84,0,.4,.1,1.5);G(0xbcccc8,0,2.78,0,.3,.02,1.4)}else if(kind==='store'){A('cone',0x2a3a32,0,2.66,0,.36,.26,.36);G(0xffd890,0,2.54,0,.14,.06,.14)}else{frustum(0x8a6a3a,0,2.72,0,.7,.7,.3,.3,.14);G(0xffe0a8,0,2.7,0,.4,.04,.4)}
  if(i===top&&!t.roof){G(0x3c3a35,0,2.99,0,HW*2-.3,.012,HD*2-.3);for(let v=-HD+1.4;v<HD-.6;v+=1.9)G(0x2a2824,0,2.98,v,HW*2-.3,.014,.16)}
  for(let k=0;k<14;k++)F(pick([0xa09a88,0x5a2a20,0x2a3a4a,0x7a6a40],R()),(R()-.5)*(HW-SW)*1.7,.024+k*.0004,(R()-.5)*(HD*2-1),.1+R()*.3,.08+R()*.24,R()*3)},true,true);
 for(const o of[...base_.children])if(o.isMesh&&o.material.color?.getHex()===0x1a2028)base_.remove(o); // полоски старого пола
 add(base_,()=>{
  floorCover(kind,R,(top?HW-SW:HW-T)*2-.04,(HD-T)*2-.04);
  if(i){const w=(top?HW-SW:HW)*2;G(0x3c3a35,0,-.172,0,w,.012,HD*2-.1);for(let v=-HD+1.4;v<HD-.6;v+=1.9)G(0x2a2824,0,-.182,v,w,.014,.16)}
  if(top&&i<top){const s=i%2?1:-1,n=10,w=SW-.3,u=s*(HW-(SW+.25)/2),dir=i%2?-1:1;
   for(let k=0;k<n;k++){const v=dir*(ZS-(k+.5)*2*ZS/n),y=(k+1)*3/n;B(0x8a7a62,u,y+.015,v,w+.06,.05,2*ZS/n+.04);B(0x5a4a38,u,y-.05,v+dir*ZS/n,w,.06,.03);
    B(0x252b33,s*(HW-SW+.03),y+.48,v,.05,.95,.05)}
   const slope=Math.atan2(3,2*ZS)*dir;B(0x5a3a20,s*(HW-SW+.03),1.5+.98+.15,0,.08,.08,Math.hypot(ZS*2,3),0,slope)}},true,true);
 bake(walls,true,true);bake(base_,true,true)}

// ================= ВЕЩИ ПОДБОРА =================
drop=function(p){const g=add(new THREE.Group(),()=>{B(0xd0ccc0,0,.5,0,.52,.36,.3);B(0x8a8880,0,.69,0,.54,.04,.32);B(0x3a3c40,0,.76,0,.22,.04,.05);for(const s of[-.1,.1])B(0x3a3c40,s,.72,0,.03,.08,.04);for(const s of[-1,1]){G(0xd82028,0,.5,s*.153,.24,.08,.006);G(0xd82028,0,.5,s*.153,.08,.24,.006)}});
 const l=glow(1.6,{color:0x9affb0,opacity:.6});l.position.y=.5;g.add(l);g.position.set(p.x,0,p.z);scene.add(g);packs.push({g,t:22,y:p.y})};
Object.assign(ITEM,{
 can(g){add(g,()=>{profile(0xa02a20,'can',[[-.2,.34],[.2,.34],[.22,.42],[.22,.82],[.14,.9],[-.22,.9],[-.22,.4]],.24);for(const s of[-1,1]){Q(0x6a1812,s*.123,.6,0,.04,.46,s*HP,false,.7);Q(0x6a1812,s*.123,.6,0,.04,.46,s*HP,false,-.7)}
   B(0x2a2c30,0,.95,-.06,.06,.05,.22);for(const s of[-.15,.03])B(0x2a2c30,0,.92,s,.05,.06,.04);A('cyl',0x22262a,0,.95,.15,.05,.12,.05,.4);A('cyl',0xc8a018,0,1.02,.18,.06,.04,.06,.4)})},
 note(g){add(g,()=>{at(0,.8,0,.2,()=>{B(0x5a3a1c,0,0,-.02,.42,.54,.02);B(0xd8d4c4,0,0,0,.36,.48,.012);B(0x8a9096,0,.25,.01,.14,.05,.03);for(let i=0;i<6;i++)Q(0x2a2a2e,-.02+(i%2)*.02,.13-i*.06,.009,.27-(i%3)*.04,.016);Q(0xa01a20,.07,-.16,.01,.11,.07,0,false,.3)})})},
 card(g){add(g,()=>{G(0x9adfd0,0,.8,0,.5,.32,.025);for(const s of[-1,1]){G(0x10242a,-.13,.82,s*.014,.13,.16,.002);for(let i=0;i<3;i++)G(0x1a3a40,.1,.87-i*.06,s*.014,.2,.022,.002);G(0xd8a020,.02,.69,s*.014,.42,.05,.002)}})}});
// мотоцикл
{for(const c of[...moto.children])if(c.isMesh)moto.remove(c);add(moto,()=>{for(const z of[-.68,.68]){A('ring',0x0c0d0f,0,.42,z,.34,.34,.55,0,HP);A('cyl12',0x8a949c,0,.42,z,.14,.09,.14,0,0,HP);for(let i=0;i<4;i++)B(0x8a949c,0,.42,z,.03,.6,.03,0,i*PI/4)}
  B(0x2a2e34,0,.55,-.05,.26,.3,.7);for(let i=0;i<4;i++)B(0x8a949c,0,.44+i*.07,.06,.34,.025,.34);
  A('sph',0xa01c20,0,.9,.22,.18,.16,.34);B(0x14100e,0,.88,-.3,.24,.1,.6);frustum(0xa01c20,0,.78,-.7,.24,.34,.12,.2,.2);G(0xff2a18,0,.9,-.89,.12,.07,.03);
  for(const s of[-.11,.11])A('pipe',0xb0b8c0,s,.72,.62,.035,.72,.035,-.38);B(0x1a1c20,0,1.08,.55,.8,.05,.05);for(const s of[-.38,.38])B(0x14100e,s,1.08,.55,.14,.075,.075);A('sph',0x8a949c,0,.98,.66,.13,.13,.12);G(0xfff0c0,0,.98,.78,.14,.14,.02);
  for(const s of[-.19,.19]){A('pipe',0x9aa2aa,s,.36,-.3,.055,.82,.055,HP);A('cyl',0x2a2c30,s,.36,-.74,.07,.1,.07,HP)}B(0xa01c20,0,.82,.72,.2,.05,.4,0,.25)})}

// ================= ПРЕДМЕТЫ ЗАДАНИЙ, ТАЙНИКИ, ПРИПАСЫ =================
function crateBox(w,h,d,col,band){B(col,0,h/2,0,w,h,d);for(const s of[-1,1]){B(band,s*w*.32,h/2,0,.07,h+.03,d+.03);B(shade(col,.7),s*(w/2+.02),h*.62,0,.04,.08,d*.4)}B(shade(col,1.3),0,h+.025,0,w+.02,.05,d+.02);B(0xc8a840,0,h*.68,d/2+.02,.1,.12,.03)}
const ITEM_={
 book(){at(0,.55,0,.2,()=>{B(0x7a1018,0,0,-.065,.42,.52,.025);B(0x7a1018,0,0,.065,.42,.52,.025);B(0x7a1018,-.205,0,0,.03,.52,.15);B(0xc8c0a8,.01,0,0,.39,.47,.1);G(0xd8a830,.02,.1,.079,.24,.05,.002);G(0xd8a830,.02,.01,.079,.16,.025,.002);B(0x2a5a3a,.1,-.32,0,.05,.14,.01)})},
 bear(){const c=0x6a4420,d=0x8a6438;ball(c,0,.4,0,.2,.24,.16);ball(d,0,.38,.11,.12,.16,.08);ball(c,0,.72,0,.17,.16,.15);ball(d,0,.68,.13,.08,.06,.06);ball(0x14100c,0,.7,.19,.025,.02,.02);for(const s of[-1,1]){ball(c,s*.13,.86,0,.07,.07,.05);ball(d,s*.13,.86,.035,.04,.04,.02);ball(c,s*.21,.45,.02,.07,.14,.07);ball(c,s*.11,.17,.05,.08,.09,.11);ball(d,s*.11,.15,.15,.05,.05,.02)}G(0x101010,-.06,.76,.14,.03,.03,.02);B(0xc8c4b8,.06,.76,.145,.06,.015,.01,0,0,.8);B(0xc8c4b8,.06,.76,.145,.06,.015,.01,0,0,-.8);B(0x9a1c20,0,.57,.1,.22,.05,.1)},
 med(){B(0xc8ccd0,0,.55,0,.52,.36,.3);B(0x8a9096,0,.74,0,.54,.04,.32);B(0x3a3c40,0,.81,0,.22,.04,.05);for(const s of[-.1,.1])B(0x3a3c40,s,.77,0,.03,.08,.04);for(const s of[-1,1]){G(0xd82028,0,.55,s*.153,.24,.08,.006);G(0xd82028,0,.55,s*.153,.08,.24,.006)}},
 candle(){A('cyl12',0x8a7a50,0,.26,0,.19,.03,.19);A('ring',0x8a7a50,.2,.29,0,.06,.06,.06,HP);A('cyl',0xb02030,0,.43,0,.11,.3,.11);for(const[a,h]of[[.08,.12],[-.06,.08]])B(0xc83848,a,.53-h/2,.085,.03,h,.02);B(0x14100c,0,.6,0,.012,.05,.012);G(0xffc040,0,.67,0,.05,.09,.05);G(0xfff0c0,0,.65,0,.028,.05,.056)},
 case(){B(0x1c5a3a,0,.45,0,.8,.45,.5);for(const y of[.25,.66])B(0x14181c,0,y,0,.82,.05,.52);for(const a of[-1,1]){B(0x8a9096,a*.39,.45,.24,.05,.46,.05);B(0xc8a840,a*.2,.56,.257,.08,.1,.02)}B(0x14181c,0,.74,0,.3,.04,.05);for(const s of[-.13,.13])B(0x14181c,s,.71,0,.03,.07,.04);G(0xd8e0d8,0,.45,.253,.24,.07,.004);G(0xd8e0d8,0,.45,.253,.07,.22,.004)},
 radio(){B(0x2a3224,0,.5,0,.55,.34,.2);B(0x14161a,0,.69,0,.57,.04,.22);for(let i=0;i<5;i++)B(0x0c0d0f,.08,.41+i*.05,.103,.3,.022,.008);A('cyl',0x8a9096,-.15,.55,.11,.07,.03,.07,HP);G(0x40ff90,-.15,.43,.105,.14,.05,.004);A('pipe',0x8a949c,.2,.95,0,.012,.55,.012,0,0,-.12);G(0xff4030,.235,1.23,0,.03,.03,.03);A('cyl',0x14161a,-.18,.73,0,.04,.05,.04)},
 gen(){B(0x3a4a2a,0,.62,0,1.6,.9,.95);B(0x1a1c1e,0,.1,0,1.75,.14,1.05);for(const a of[-.85,.85])for(const b of[-.52,.52])B(0x22262c,a,.66,b,.08,1.3,.08);for(const b of[-.52,.52])B(0x22262c,0,1.3,b,1.78,.08,.08);for(let i=0;i<7;i++)B(0x14161a,-.68+i*.1,.62,.485,.05,.62,.02);B(0x8a949c,.45,.72,.49,.55,.46,.03);for(let i=0;i<3;i++)G(0x40ff70,.27+i*.17,.82,.51,.07,.07,.01);A('cyl12',0x14161a,.5,1.5,0,.13,.75,.13);A('cyl12',0x0c0d0f,.5,1.9,0,.17,.08,.17);A('cyl12',0xa02a18,-.4,1.2,0,.3,.28,.3);A('ring',0x14161a,-.9,.3,.5,.22,.22,.3)},
 lamp(){for(let i=0;i<3;i++){const a=i*2.094;A('pipe',0x4a5258,Math.sin(a)*.35,.8,Math.cos(a)*.35,.045,1.75,.045,-Math.cos(a)*.38,0,Math.sin(a)*.38)}A('cyl',0x22262c,0,1.5,0,.09,.3,.09);A('cyl12',0x3a4048,0,1.75,0,.45,.42,.45,HP);A('ring',0x8a949c,0,1.75,.22,.44,.44,.4);G(0xfff4c0,0,1.75,.22,.62,.62,.012);for(const s of[-.16,.16])B(0x22262c,s,1.75,.235,.03,.66,.02);B(0x22262c,0,1.75,.235,.66,.03,.02)},
 gate(){B(0x3a2a1c,0,1.1,0,1.5,2.2,.24);for(let i=0;i<6;i++)B(0x1c1208,-.62+i*.25,1.1,.125,.02,2.16,.01);for(const y of[.35,1.1,1.7]){B(0x3a4048,0,y,.16,1.34,.13,.06);for(let a=-.6;a<.7;a+=.2)B(0x9aa0a6,a,y,.2,.035,.035,.02)}for(const s of[-.82,.82])B(0x55524a,s,1.18,0,.16,2.4,.34);B(0x55524a,0,2.42,0,1.82,.16,.34);B(0x3a4048,0,.9,.22,1.5,.1,.07,0,0,.5)},
 cache(){crateBox(.7,.46,.5,0x5a4020,0x3a4048);G(0xffd040,0,.45,.265,.3,.02,.004)},
 secret(){crateBox(.66,.4,.46,0x4a1c18,0xb08a30);A('cyl12',0x5a241c,0,.42,0,.23,.66,.23,0,0,HP);for(const s of[-.22,.22])A('cyl12',0xb08a30,s,.42,0,.238,.06,.238,0,0,HP);G(0xffd040,0,.4,.246,.08,.1,.01)},
 ammo(){B(0x46561f,0,0,0,.62,.32,.4);B(0x35421a,0,.17,0,.64,.04,.42);B(0x22262a,0,.22,0,.3,.03,.05);for(const s of[-.14,.14])B(0x22262a,s,.19,0,.03,.07,.04);for(const s of[-1,1]){G(0xffd21f,0,0,s*.203,.63,.06,.004);G(0xffd21f,-.16,.1,s*.204,.04,.08,.004);G(0xffd21f,-.08,.1,s*.204,.04,.08,.004);G(0xffd21f,0,.1,s*.204,.04,.08,.004);B(0x8a9096,s*.2,.13,.205,.05,.09,.02)}}};
function item(kind,g){const f=ITEM_[kind];if(!f)return false;add(g,f);return true}
// костёр лагеря: камни, брёвна-сиденья, котелок, припасы
function campDraw(x,z){const R=rng(x,z,61);at(x,0,z,R()*6,()=>{for(let i=0;i<9;i++){const a=i/9*PI*2;ball(pick([0x44484a,0x383630,0x505050],R()),Math.sin(a)*.72,.08,Math.cos(a)*.72,.17,.12,.15)}
  F(0x0c0806,0,.03,0,1.2,1.2,.6);for(const s of[-1,1]){B(0x2a2c30,s*.7,.6,0,.06,1.2,.06,0,0,s*.14)}B(0x2a2c30,0,1.18,0,1.36,.05,.05);A('cyl12',0x14161a,0,.86,0,.2,.26,.2);A('ring',0x14161a,0,1.0,0,.18,.18,.3,HP);B(0x14161a,0,1.08,0,.02,.2,.02);
  for(const[a,d]of[[0,1.9],[2.2,2],[4.2,1.95]]){A('cyl',0x3a2616,Math.sin(a)*d,.2,Math.cos(a)*d,.2,1.4,.2,0,a,HP);for(const s of[-.7,.7])A('cyl',0x8a6a44,Math.sin(a)*d+Math.cos(a)*s,.2,Math.cos(a)*d-Math.sin(a)*s,.19,.02,.19,0,a,HP)}
  B(0x3a4a2a,1.9,.18,-1.1,.6,.36,.4,.5);B(0x8a2420,1.6,.45,-1.3,.26,.18,.2,.2);B(0x2a3a5a,-1.9,.14,-.9,1,.26,.5,-.6);A('cyl',0x3a4a5a,-1.9,.35,-.9,.14,.5,.14,0,-.6,HP)})}
// тайник в домике: окованный сундук
function chestDraw(chest,lid){for(const m of[...chest.children])if(m.isMesh)chest.remove(m);for(const m of[...lid.children])lid.remove(m);
 add(chest,()=>{B(0x4a2e18,0,.28,0,1,.55,.6);for(const s of[-.36,0,.36])B(0x3a4048,s,.28,0,.09,.57,.63);for(const s of[-.52,.52])B(0x2a1a0e,s,.3,0,.05,.3,.3);B(0xd0a830,0,.4,.31,.16,.2,.04);B(0x14100a,0,.38,.335,.04,.08,.01)});
 add(lid,()=>{B(0x5a3a22,0,.06,.3,1.04,.12,.64);A('cyl12',0x5a3a22,0,.1,.3,.14,1.02,.3,0,0,HP);for(const s of[-.36,0,.36]){A('cyl12',0x3a4048,s,.1,.3,.147,.09,.31,0,0,HP)}})}

// ================= ОРИЕНТИРЫ РАЙОНОВ (открытый мир) =================
// всё большое ставится только на свободном месте вдали от людей, тайников и дверей
function spotIn(d,avoid,R,rad,tries=500){for(let i=0;i<tries;i++){const x=d.x0+rad+1+R()*(d.x1-d.x0-rad*2-2),z=d.z0+rad+1+R()*(d.z1-d.z0-rad*2-2);
  if(Math.abs(Math.abs(x)-24)<5+rad||Math.abs(Math.abs(z)-27)<5+rad||Math.abs(Math.abs(x)-77)<5+rad||Math.abs(Math.abs(z)-85)<5+rad||!free(x,z,i<tries/2?rad+.9:rad*.85+.3))continue; // сначала просторное место, потом теснее
  if(avoid.some(([a,b,q])=>Math.hypot(x-a,z-b)<q+rad+1))continue;
  if((window.OWBREAK?.houses||[]).some(h=>Math.abs(x-h.x)<HW_+rad&&(z-h.z)*h.front>-4-rad&&(z-h.z)*h.front<8+rad))continue;
  avoid.push([x,z,rad+1]);return[x,z]}return null}
const HW_=6;
const ball=(c,x,y,z,sx,sy=sx,sz=sx)=>A('ball',c,x,y,z,sx,sy,sz);
const MARK={
 // [радиус, рисунок(x,z,R): рисует и ставит коллизию]
 ambulance:[2.6,(x,z,R)=>{const ry=R()<.5?0:HP;at(x,0,z,ry,()=>{carBody('van',0xc8c4b8);carGlass('van');for(const s of[-1,1]){Q(0xb01a20,s*.96,1.12,-.6,2.6,.16,s*HP);Q(0xb01a20,s*.96,1.62,-1.2,.5,.15,s*HP);Q(0xb01a20,s*.96,1.62,-1.2,.15,.5,s*HP)}G(0x2a60ff,-.4,2.18,.9,.4,.16,.3);G(0xff2a1c,.4,2.18,.9,.4,.16,.3)});solid(x,z,ry?2.2:1,ry?1:2.2,2)}],
 gurney:[1.4,(x,z,R)=>{at(x,0,z,R()*6,()=>{B(0x8a9096,0,.66,0,.8,.06,1.9);B(0xb8b4aa,0,.76,0,.74,.14,1.84);B(0x6a1018,.05,.84,.2,.5,.02,.6,.3);for(const a of[-.34,.34])for(const b of[-.8,.8]){B(0x8a9096,a,.36,b,.04,.62,.04);A('cyl',0x14161a,a,.08,b,.09,.05,.09,0,0,HP)}B(0x8a9096,.52,.9,-.8,.03,1.8,.03);B(0x9ac8d0,.52,1.7,-.8,.16,.24,.06)});SOL.push({x,z,r:.8,top:.9})}],
 gazebo:[3.2,(x,z,R)=>{A('cyl12',0x5a564c,x,.08,z,3,.16,3);for(let i=0;i<6;i++){const a=i*PI/3,u=x+Math.sin(a)*2.55,v=z+Math.cos(a)*2.55;A('cyl',0x9a968a,u,1.9,v,.14,3.6,.14);A('cyl',0x9a968a,u,.3,v,.22,.3,.22);SOL.push({x:u,z:v,r:.18,top:99})}A('cyl12',0x7a766c,x,3.75,z,2.9,.2,2.9);A('cone',0x1e3a34,x,4.75,z,3.3,1.8,3.3);ball(0x8a7a3a,x,5.75,z,.22,.3,.22)}],
 statue:[1.6,(x,z,R)=>{B(0x4a4c48,x,.35,z,2,.7,2);B(0x5a5c56,x,1.1,z,1.2,.9,1.2);const c=0x2e4a44;A('taper',c,x,2.1,z,.45,1.2,.34);A('sph',c,x,2.95,z,.22,.26,.22);B(c,x+.34,2.65,z,.14,.9,.14,0,0,-.9);B(c,x-.34,2.25,z,.14,.8,.14,0,0,.2);ball(0xc8c8c0,x+.1,3.18,z+.05,.09,.05,.09);solid(x,z,1,1,.9)}],
 playground:[4.2,(x,z,R)=>{F(0x4a3c28,x,.024,z,8,7);
   for(const a of[-3,-.6]){for(const s of[-.6,.6])B(0x8a2a22,x+a,1.3,z-1.6+s,.09,2.7,.09,0,s*.42);}B(0x8a2a22,x-1.8,2.55,z-1.6,2.6,.1,.1);for(const a of[-2.5,-1.1]){for(const s of[-.24,.24])B(0x8a9096,x+a+s,1.6,z-1.6,.025,1.9,.025);B(0x2a4a7a,x+a,.66,z-1.6,.6,.07,.26)}
   B(0x8a6a18,x+2.4,.9,z-1.4,.9,.1,.9);for(const a of[-.4,.4])for(const b of[-.4,.4])B(0x2a4a7a,x+2.4+a,.9,z-1.4+b,.09,1.8,.09);A('hip',0x8a2a22,x+2.4,1.8,z-1.4,1.2,.6,1.2);B(0x9aa2aa,x+2.4,.48,z+.1,.6,.06,2.2,0,.43);
   for(const s of[-1,1]){B(0x54361e,x-1.6,.14,z+1.8+s*1,2.1,.28,.14);B(0x54361e,x-1.6+s*1,.14,z+1.8,.14,.28,2.1)}F(0x8a7448,x-1.6,.1,z+1.8,1.9,1.9);A('cone',0x8a7448,x-1.8,.2,z+1.6,.5,.3,.5);
   for(const p of[[-1.8,-1.6,1.8,.8],[2.4,-1.4,.6,.6]])solid(x+p[0],z+p[1],p[2],p[3],1)}],
 goal:[4,(x,z)=>{for(const a of[-3,3]){B(0xc8c4bc,x+a,1.1,z,.12,2.2,.12);B(0x8a9096,x+a,1.1,z-1,.06,2.3,.06,0,.42);SOL.push({x:x+a,z,r:.12,top:99})}B(0xc8c4bc,x,2.22,z,6.1,.12,.12);for(let a=-2.7;a<=2.8;a+=.45)B(0x8a8a86,x+a,1.1,z-1,.012,2.3,.012,0,.42);for(let y=.3;y<2.1;y+=.36)B(0x8a8a86,x,y,z-1.45+y*.43,6,.012,.012)}],
 scoreboard:[3,(x,z)=>{for(const a of[-2,2]){B(0x2a2e34,x+a,2,z,.22,4,.22);SOL.push({x:x+a,z,r:.18,top:99})}B(0x14161a,x,4.4,z,5.4,2,.4);for(const s of[-1,1]){for(let i=0;i<3;i++)G(0xffb030,x-1.6+i*.34,4.6,z+s*.22,.2,.5,.02);for(let i=0;i<3;i++)G(0xff3a28,x+1+i*.34,4.6,z+s*.22,.2,.5,.02);G(0xd8e0d0,x,3.85,z+s*.22,3.6,.18,.02)}}],
 crane:[3,(x,z,R)=>{const c=0x8a6a14;for(const a of[-1.1,1.1])for(const b of[-1.1,1.1]){B(c,x+a,6,z+b,.22,12,.22);}for(let y=1.4;y<12;y+=2){for(const b of[-1.1,1.1]){B(c,x,y,z+b,2.2,.1,.1);B(c,x+b,y,z,.1,.1,2.2);B(c,x,y+1,z+b,.08,2.9,.08,0,0,.82)}}
   B(c,x,12.4,z,2.8,.6,2.8);B(0x1c2c38,x,13.1,z+.4,1.4,.9,1.4);B(c,x+4.5,12.7,z,12,.24,.5);B(c,x-2.6,12.7,z,3,.24,.5);B(0x3a3e44,x-3.6,12.2,z,1.4,1,1.2);B(c,x,14.4,z,.2,2,.2);B(c,x+2.6,14,z,5.6,.06,.06,0,0,-.5);
   B(0x14161a,x+9,10.4,z,.05,4.6,.05);B(0x8a9096,x+9,8,z,.4,.3,.2);G(0xff3a28,x+10.4,13,z,.2,.2,.2);solid(x,z,1.3,1.3,12)}],
 ship:[6,(x,z,R)=>{const c=0x3a1a18;at(x,0,z,R()<.5?0:PI,()=>{profile(c,'hull',[[-5.4,0],[3.8,0],[5.8,2.1],[-5.4,2.1]],3.2);profile(0x14161a,'deck',[[-5.4,2.1],[5.8,2.1],[5.9,2.45],[-5.45,2.45]],3.3);B(0xb8b4aa,0,3.35,-3.2,2.6,1.8,2.6);B(0x8a8a84,0,4.6,-3.4,2.2,.8,1.8);for(let i=-1;i<2;i++){G(0xffd890,1.31,3.5,-3.2+i*.7,.02,.4,.4);G(0x1c2c38,-1.31,3.5,-3.2+i*.7,.02,.4,.4)}A('cyl',0x8a2a18,0,5.6,-3.8,.4,1.4,.4);A('cyl',0x14161a,0,6.35,-3.8,.44,.2,.44);B(0x3a3e44,0,4.4,1.8,.14,4,.14);B(0x3a3e44,0,5.6,2.8,.08,.08,2.4,0,.35);
     for(let i=0;i<3;i++)B(pick([0x2a4a6a,0x7a2a1a,0x3a5a3a],R()),(R()-.5)*1.2,2.9,-.6+i*1.25,1.6,.9,1.15);for(let i=-4;i<5;i++){A('ring',0x0c0d0f,1.62,1.2,i*1.1,.3,.3,.3,0,HP);}});solid(x,z,1.7,5.6,2.4)}],
 bollards:[2.5,(x,z,R)=>{for(let i=0;i<3;i++){const u=x-1.6+i*1.6;A('cyl',0x14161a,u,.3,z,.24,.6,.24);A('cyl',0xb89018,u,.62,z,.3,.14,.3);SOL.push({x:u,z,r:.28,top:.7})}for(let i=0;i<14;i++)A('ball',0x3a3428,x-1.6+i*.24,.45-Math.sin(i/6.5*PI)**2*.2,z,.09,.07,.09);A('ring',0x4a3a24,x+1.9,.1,z+1,.4,.4,.5,HP);A('ring',0x4a3a24,x+1.9,.22,z+1,.3,.3,.5,HP)}],
 crypt:[2.8,(x,z,R)=>{const c=0x4a5054;B(c,x,1.5,z,3.4,3,2.8);A('gable',0x2a3034,x,3,z,3.2,1.2,3.8,0,HP);for(const a of[-1.55,-.75,.75,1.55])A('cyl',shade(c,1.4),x+a,1.45,z+1.55,.15,2.9,.15);B(shade(c,1.3),x,3,z+1.5,3.6,.24,.5);Q(0x050607,x,1.15,z+1.41,1.1,2.3);G(0x60ffb0,x,1.5,z+1.415,.06,.3,.01);B(shade(c,1.5),x,4.6,z+1.5,.14,.9,.14);B(shade(c,1.5),x,4.75,z+1.5,.5,.14,.14);solid(x,z,1.8,1.8,3)}],
 graveyard:[3,(x,z,R)=>{for(let i=0;i<3;i++)for(let j=0;j<2;j++){const u=x-1.8+i*1.8,v=z-1.4+j*2.8,c=pick([0x55595c,0x4a4e50,0x60605a],R()),k=R();
     if(k<.35){B(c,u,.75,v,.16,1.5,.16,0,0,(R()-.5)*.2);B(c,u,1.15,v,.7,.14,.14)}else if(k<.7){B(c,u,.45,v,.8,.9,.2,0,0,(R()-.5)*.2);A('cyl12',c,u,.9,v,.4,.2,.4,HP)}else{A('taper',c,u,.9,v,.34,1.8,.34,0,PI/4);ball(c,u,1.9,v,.16)}
     B(0x1a1612,u,.07,v+.8,.8,.14,1.3);if(R()<.4){A('cyl',0x8a7a50,u+.3,.2,v+1.4,.04,.14,.04);G(0xffb040,u+.3,.31,v+1.4,.04,.07,.04)}SOL.push({x:u,z:v,r:.45,top:1})}}],
 kiosk:[2,(x,z,R)=>{const c=pick([0x2a5a4a,0x6a2a2a,0x2a3a6a,0x6a5a20],R());B(c,x,1.2,z,2.6,2.4,2);B(shade(c,.6),x,2.5,z,2.9,.2,2.3);for(const s of[-1,1]){Q(0x14222c,x,1.55,z+s*1.012,2.1,1,s>0?0:PI);for(let i=0;i<7;i++)Q(pick([0xc04a14,0x2a8ac0,0xd8c020,0x6a9a3a,0xd0d0d0],R()),x-.9+i*.3,1.25,z+s*1.02,.16,.3,s>0?0:PI);B(0x8a8478,x,.98,z+s*1.12,2.3,.08,.26);G(s>0?0xffd890:0x8a6a3a,x,2.25,z+s*1.012,1.8,.22,.02)}solid(x,z,1.3,1,2.5)}],
 billboard:[2.6,(x,z,R)=>{for(const a of[-1.8,1.8]){B(0x2a2e34,x+a,1.6,z,.18,3.2,.18);SOL.push({x:x+a,z,r:.15,top:99})}B(0x2a2e34,x,4.2,z,5,2.3,.16);const c=pick([0x8a2a24,0x2a6a5a,0x8a6a14],R());for(const s of[-1,1]){Q(0xb8b0a0,x,4.2,z+s*.09,4.7,2,s>0?0:PI);Q(c,x-s*1.2,4.2,z+s*.095,1.8,1.6,s>0?0:PI);for(let i=0;i<4;i++)Q(0x22262c,x+s*1,4.75-i*.36,z+s*.096,2-(i%2)*.5,.16,s>0?0:PI);Q(0x6a6a66,x+s*(R()-.5)*3,3.6,z+s*.1,1,.9,s>0?0:PI,false,R()-.5)}}],
 busstop:[2.6,(x,z,R)=>{for(const a of[-1.7,1.7])for(const b of[-.6,.6]){B(0x22262c,x+a,1.25,z+b,.1,2.5,.1);SOL.push({x:x+a,z:z+b,r:.12,top:99})}B(0x2a5a7a,x,2.56,z,3.9,.12,1.7,0,.06);for(let i=0;i<3;i++)B(0x26404e,x-1.1+i*1.1,1.4,z-.62,1,1.7,.03);benchDraw(x,z-.2,0);solid(x,z-.2,.9,.3,.6);B(0x22262c,x+2.2,1.3,z+.6,.08,2.6,.08);B(0xc8a018,x+2.2,2.7,z+.6,.55,.55,.06)}],
 tower_water:[2.8,(x,z)=>{for(const a of[-1.6,1.6])for(const b of[-1.6,1.6]){B(0x2a2420,x+a*.9,3,z+b*.9,.22,6.2,.22,0,b*.05,-a*.05);SOL.push({x:x+a,z:z+b,r:.2,top:99})}for(const b of[-1.5,1.5]){B(0x2a2420,x,3,z+b,.1,4.6,.1,0,0,.72);B(0x2a2420,x+b,3,z,.1,4.6,.1,0,.72)}A('cyl12',0x4a3a2a,x,7.6,z,2.3,3,2.3);for(const y of[6.4,7.6,8.8])A('cyl12',0x1a1410,x,y,z,2.34,.12,2.34);A('cone',0x22262a,x,9.8,z,2.6,1.4,2.6)}],
 pylon:[2.2,(x,z)=>{for(const a of[-1,1])for(const b of[-1,1]){B(0x3a4048,x+a*.8,5,z+b*.8,.12,10.3,.12,0,-b*.075,a*.075);SOL.push({x:x+a*1.1,z:z+b*1.1,r:.15,top:99})}for(let y=1.5;y<10;y+=1.7){const w=2.2-y*.15;for(const b of[-w/2,w/2]){B(0x3a4048,x,y,z+b,w,.07,.07);B(0x3a4048,x+b,y,z,.07,.07,w)}}B(0x3a4048,x,10.4,z,4,.14,.14);B(0x3a4048,x,9.3,z,3,.14,.14);for(const a of[-1.9,-1.4,1.4,1.9])A('cyl',0x6a9a9a,x+a,10.15,z,.07,.3,.07)}],
 pipes:[3.2,(x,z,R)=>{for(let i=0;i<3;i++){A('cyl12',pick([0x4a2a1a,0x2a4a4a,0x4a4a3a],R()),x,.42,z-1+i,.4,5.4,.4,0,0,HP);for(const a of[-2.6,0,2.6])A('cyl12',0x1a1c20,x+a,.42,z-1+i,.45,.14,.45,0,0,HP)}A('cyl12',0x4a3a2a,x,1.1,z-.5,.4,5,.4,0,0,HP);A('ring',0xa02a18,x+1,1.62,z-.5,.3,.3,.3,HP);solid(x,z,2.8,1.45,1.4)}],
 silo:[2.6,(x,z,R)=>{A('cyl12',0x4a5254,x,3.5,z,2.1,7,2.1);A('dome',0x3a4244,x,7,z,2.1,1.2,2.1);for(const y of[1.4,3.5,5.6])A('cyl12',0x22282a,x,y,z,2.16,.16,2.16);for(const s of[-.25,.25])B(0x14161a,x+s,3.5,z+2.18,.05,7,.05);for(let y=.4;y<7;y+=.45)B(0x14161a,x,y,z+2.18,.5,.04,.04);Q(0xc8a018,x,3,z+2.13,1,.5);SOL.push({x,z,r:2.15,top:99})}],
 wagon:[4.4,(x,z,R)=>{const c=pick([0x4a241a,0x24382c,0x2c3240],R());B(c,x,1.85,z,8,2.2,2.5);A('cyl12',shade(c,.7),x,2.9,z,.6,8,2.1,0,0,HP);for(const s of[-1,1]){for(let a=-3.7;a<=3.7;a+=.74)B(shade(c,1.3),x+a,1.85,z+s*1.27,.12,2.15,.05);B(shade(c,.55),x,1.85,z+s*1.3,1.8,2,.06);for(const a of[-2.8,-2,2,2.8]){A('cyl12',0x14161a,x+a,.42,z+s*.95,.42,.2,.42,HP);A('cyl',0x8a9096,x+a,.42,z+s*1.07,.12,.04,.12,HP)}}B(0x14161a,x,.72,z,8.2,.2,1.8);F(0x6a625a,x,.02,z-.75,11,.14);F(0x6a625a,x,.02,z+.75,11,.14);solid(x,z,4.1,1.3,2.9)}],
 tires:[2,(x,z,R)=>{for(let i=0;i<9;i++){const u=x+(i%3-1)*.85+(R()-.5)*.2,v=z+((i/3|0)-1)*.8;for(let k=0,n=1+R()*3|0;k<n;k++)A('ring',0x0c0d0f,u,.12+k*.22,v,.32,.32,.5,HP)}solid(x,z,1.6,1.5,.6)}],
 swamp:[3.6,(x,z,R)=>{for(let i=0;i<5;i++)A('cyl12',i?0x12220e:0x0c180c,x+(R()-.5)*3.4,.012+i*.002,z+(R()-.5)*3,1.2+R()*1.4,.004,1+R()*1.2);for(let i=0;i<60;i++){const a=R()*6.28,d=2+R()*1.6,h=.4+R()*.8;B(pick([0x2a3a14,0x3a3a18,0x1e2e12],R()),x+Math.sin(a)*d,h/2,z+Math.cos(a)*d*.85,.035,h,.035,0,(R()-.5)*.4,(R()-.5)*.4);if(i%6===0)A('cyl',0x3a2212,x+Math.sin(a)*d,h+.06,z+Math.cos(a)*d*.85,.05,.2,.05)}
   for(let i=0;i<8;i++){const u=x+(R()-.5)*4,v=z+(R()-.5)*3.6;A('cyl',0x1e4a1c,u,.035,v,.22,.012,.22);if(R()<.4)G(0x9aff60,u,.1,v,.05,.05,.05)}B(0x1a140e,x+.6,.14,z-.4,2.6,.3,.3,.7,0,.06)}],
 well:[1.5,(x,z)=>{A('cyl12',0x3a3c40,x,.45,z,1,.9,1);A('cyl12',0x08101a,x,.92,z,.82,.02,.82);A('ring',0x55585c,x,.92,z,.92,.92,.6,HP);for(const s of[-.95,.95])B(0x4a3420,x+s,1.5,z,.14,1.6,.14);A('gable',0x3a1c16,x,2.25,z,2.5,.6,1.4);B(0x4a3420,x,1.9,z,1.9,.1,.1);B(0x8a7a5a,x,1.5,z,.03,.8,.03);A('cyl',0x54381c,x,1.05,z,.18,.28,.18);SOL.push({x,z,r:1.05,top:1})}],
 hay:[2.4,(x,z,R)=>{for(const[a,b,y]of[[-.8,0,0],[.8,.2,0],[0,.1,1]]){A('cyl12',0x6a5418,x+a,.6+y,z+b,.7,1.3,.7,HP,0,0);for(const s of[-.35,.35])A('cyl12',0x3a2c10,x+a,.6+y,z+b+s,.71,.06,.71,HP)}solid(x,z,1.5,.8,1.4)}],
 antenna:[2.2,(x,z)=>{B(0x3a4048,x,1,z,2.4,2,1.8);B(0x22262c,x,2.05,z,2.6,.12,2);A('dome',0xb0b0aa,x-.3,3,z,1.3,.5,1.3,-1.2,.5);B(0x2a2e34,x-.3,2.5,z-.2,.14,1,.14);B(0x2a2e34,x+.8,3.6,z,.07,3.2,.07);G(0x40ff90,x+.5,1.4,z+.91,.12,.12,.02);G(0xff3a28,x+.8,5.3,z,.12,.12,.12);solid(x,z,1.25,.95,2.1)}],
 watchpost:[2.6,(x,z)=>{for(const a of[-1.2,1.2])for(const b of[-1.2,1.2]){B(0x3a3426,x+a,1.9,z+b,.18,3.8,.18);SOL.push({x:x+a,z:z+b,r:.16,top:99})}B(0x4a3c28,x,3.85,z,3,.16,3);for(const s of[-1,1]){B(0x34402c,x,4.4,z+s*1.45,3,.9,.1);B(0x34402c,x+s*1.45,4.4,z,.1,.9,3)}for(const a of[-1.3,1.3])for(const b of[-1.3,1.3])B(0x3a3426,x+a,5,z+b,.1,2.2,.1);A('hip',0x22301c,x,6.05,z,3.5,.9,3.5);G(0xfff0c0,x+1.4,5,z+1.45,.34,.3,.12);for(const s of[-.3,.3])B(0x3a3426,x+s,1.9,z+1.5,.06,3.9,.06,0,-.08);for(let y=.4;y<3.6;y+=.45)B(0x3a3426,x,y,z+1.55-y*.04,.66,.05,.05)}]};
const DIST_MARK={hosp:['ambulance','ambulance','gurney','gurney','billboard'],clinic:['ambulance','gurney','gurney','gazebo'],park:['gazebo','statue','statue','playground'],ind:['silo','silo','pipes','crane','pylon'],res:['playground','busstop','kiosk','billboard','tower_water'],
 hub:['kiosk','billboard','busstop'],mart:['kiosk','kiosk','kiosk','billboard','hay'],school:['playground','goal','statue','busstop'],depot:['busstop','busstop','kiosk','billboard','pipes'],port:['crane','ship','bollards','bollards','silo'],
 forest:['swamp','swamp','watchpost','well'],rangers:['watchpost','antenna','hay','well'],stadium:['scoreboard','goal','goal','kiosk'],tower:['antenna','antenna','pylon','watchpost'],labz:['silo','pipes','pipes','antenna'],avenue:['watchpost','billboard','busstop','ambulance'],
 bridgez:['bollards','statue','watchpost','crane'],garages:['tires','tires','tires','tower_water','pipes'],graves:['crypt','crypt','graveyard','graveyard','statue'],burnz:['pylon','tower_water','billboard'],home:['playground','well','busstop','billboard'],private:['well','well','hay','hay','tower_water'],
 freight:['wagon','wagon','silo','pylon','crane'],docks:['ship','crane','bollards','swamp','silo'],dump:['tires','tires','swamp','swamp','pylon']};
// особый настил под ногами в каждом районе: плитка, доски, бетонные плиты, листва…
const GROUND={hub:'cobble',mart:'cobble',hosp:'tile',clinic:'tile',school:'slab',stadium:'turf',park:'leaf',forest:'leaf',rangers:'leaf',graves:'leaf',private:'dirt',home:'slab',ind:'plate',labz:'plate',tower:'slab',depot:'slab',freight:'gravel',garages:'gravel',dump:'gravel',port:'plank',docks:'plank',bridgez:'slab',avenue:'slab',res:'slab',burnz:'ash'};
function groundDecor(d,R){const type=GROUND[d.id],cx=(d.x0+d.x1)/2,cz=(d.z0+d.z1)/2,W=d.x1-d.x0-6,H=d.z1-d.z0-6,at_=()=>[cx+(R()-.5)*W,cz+(R()-.5)*H];
 const y=()=>.0128+R()*.001;
 if(type==='cobble'||type==='tile'||type==='slab'){const cols=type==='cobble'?[0x34302a,0x2a2824,0x3c362c]:type==='tile'?[0x3a3e48,0x2c303a,0x46485a]:[0x2a2b2e,0x333438,0x232427];
  for(let i=0;i<(type==='cobble'?16:11);i++){const[x,z]=at_(),n=3+R()*3|0,m=3+R()*3|0,s=type==='cobble'?.46:type==='tile'?.8:1.3;for(let a=0;a<n;a++)for(let b=0;b<m;b++)if(R()<.78)F(pick(cols,R()),x+a*s+(type==='cobble'?(b%2)*s/2:0),y(),z+b*s,s*.9,s*.9,(R()-.5)*(type==='cobble'?.2:.04))}}
 else if(type==='plate'){for(let i=0;i<14;i++){const[x,z]=at_();F(0x26292e,x,y(),z,3,2);for(const a of[-1.4,1.4])for(const b of[-.9,.9])F(0x55585c,x+a,.0155,z+b,.12,.12);for(let k=-2;k<3;k++)F(0x34373c,x+k*.5,.0148,z,.07,1.7,.5)}
   for(let i=0;i<5;i++){const[x,z]=at_();for(let k=0;k<8;k++)F(k%2?0x14100a:0x8a6a14,x+k*.4,.016,z,.34,.34,.7)}}
 else if(type==='plank'){for(let i=0;i<10;i++){const[x,z]=at_();for(let k=0;k<9;k++){F(pick([0x34261a,0x2a1e14,0x3e2e1e],R()),x+k*.34,y(),z+(R()-.5)*.4,.3,3+R());}}}
 else if(type==='gravel'){for(let i=0;i<360;i++){const[x,z]=at_(),s=.04+R()*.09;A('blade',pick([0x34332e,0x22221f,0x44403a],R()),x,s*.3,z,s*1.3,s*.6,s,0,R()*3)}}
 else if(type==='leaf'||type==='turf'||type==='dirt'){const cols=type==='turf'?[0x1e3a14,0x26441a,0x18300f]:type==='leaf'?[0x3a2a0c,0x4a2410,0x2a2c10,0x54420e]:[0x3a2c18,0x2c2012,0x46361e];
  for(let i=0;i<420;i++){const[x,z]=at_();if(type==='leaf')F(pick(cols,R()),x,.018+R()*.012,z,.14+R()*.14,.07+R()*.08,R()*6);else if(i%2)for(let k=0;k<3;k++)A('blade',pick(cols,R()),x+(R()-.5)*.3,.09,z+(R()-.5)*.3,.035,.18+R()*.14,.035,(R()-.5)*.6,0,(R()-.5)*.6);else F(pick(cols,R()),x,y(),z,.6+R(),.4+R(),R()*6)}}
 else if(type==='ash'){for(let i=0;i<60;i++){const[x,z]=at_();F(pick([0x0a0807,0x1a1412,0x2a2422],R()),x,y(),z,.8+R()*2,.6+R()*1.4,R()*6);if(i%3===0)G(pick([0xff6a10,0xc83004],R()),x,.03,z,.06+R()*.08,.012,.06)}}}
function district(d,avoid){const R=rng(d.cx,d.cz,57),list=DIST_MARK[d.id]||[];
 groundDecor(d,R);
 // крупное первым, пока есть место
 for(const name of [...list].sort((a,b)=>MARK[b][0]-MARK[a][0])){const[rad,draw]=MARK[name],p=spotIn(d,avoid,R,rad);if(!p)continue;if(/crypt|graveyard|statue|gazebo|well|swamp/.test(name))draw(p[0],p[1],R);else smooth(()=>draw(p[0],p[1],R))}}

// ================= ГЛАВЫ: своё на каждой =================
// за краями — крупные ориентиры, внутри — только плоское или то, что дополняет уже стоящие предметы
const out=(side,z,dx)=>side*(L.x+dx);
const CHAPTER={
 forest(R){for(const[s,z,n]of[[-1,44,'watchpost'],[1,26,'tower_water'],[-1,-6,'pylon'],[1,-36,'watchpost'],[-1,-46,'hay'],[1,50,'well']])keep(()=>MARK[n][1](s*(L.x+4.5),z,R));
  for(let i=0;i<26;i++){const s=i%2?1:-1,x=s*(L.x+1.5+R()*5),z=L.z0+R()*(L.z1-L.z0),k=.8+R()*1.6;A('ball',0x22282a,x,k*.5,z,k,k*(.8+R()),k,R(),R()*6);A('ball',0x1a2a14,x,k*1.1,z,k*.6,k*.2,k*.6)}
  leaves(420,R,[0x3a2a0c,0x4a2410,0x2a2c10])},
 home(R){const cot=(x,z,ry)=>{const wall=pick(PAL.cottage,R());at(x,0,z,ry,()=>{B(wall,0,1.5,0,6,3,4.6);pitched(6,4.6,3,'gable',0x301816,R,wall);for(const a of[-1.6,1.4]){Q(0x8a7a5a,a,1.6,2.312,1.2,1.3);Q(R()<.4?0xffd98a:0x14222c,a,1.6,2.318,1,1.1,0,R()<.4);Q(0x8a7a5a,a,1.6,2.324,.06,1.1)}entrance(wall,R)})};
  for(let z=L.z0+20;z<L.z1-10;z+=34){const s=(z/34|0)%2?1:-1;cot(s*(L.x+6),z,-s*HP);MARK[pick(['hay','well','tower_water'],R())][1](-s*(L.x+4),z+9,R)}
  for(const s of[-1,1])for(let z=L.z0;z<L.z1;z+=9){fenceDraw(s*(L.x+.6),z+4.5,8,1.1,false)}
  leaves(520,R,[0x4a3a10,0x5a2a12,0x2a2c10])},
 city(R){for(const[x,z]of[[-27,40],[27,-8],[-27,-44]])keep(()=>MARK.tower_water[1](x,z,R));
  // тротуары с бордюрами
  for(const s of[-1,1]){for(let z=-90;z<80;z+=4){const skip=Math.abs(z+1-38)<2.5||Math.abs(z+1+4)<2.5||Math.abs(z+1+46)<2.5;if(!skip)B(R()<.1?YELL:KERB,s*7.25,.05,z+2,.22,.1,3.94);
     F(WALK,s*9.9,.024,z+2,5,3.96);for(const x of[8.1,9.3,10.5,11.7])F(0x222428,s*x,.0262,z+2,.045,3.96);F(0x222428,s*9.9,.0268,z+2.6,5,.045);if(R()<.2)F(0x2a2c30,s*(8+R()*3.6),.028,z+R()*4,.8+R()*1.4,.5+R(),R())}}
  roadDetail(-7,7,-90,80,R);
  bus_(-13.6,30);for(const[x,z,n]of[[-11,48,'kiosk'],[11.2,-60,'busstop']])keep(()=>{if(free(x,z,2.6)){MARK[n][1](x,z,R)}})},
 burn(R){for(const s of[-1,1])for(let z=-90;z<80;z+=4){if(Math.abs(z+1+6)<3)continue;B(KERB,s*7.25,.05,z+2,.22,.1,3.94,(R()-.5)*.06);F(0x2a2422,s*9.9,.024,z+2,5,3.96);for(const x of[8.4,10,11.6])F(0x14100e,s*x,.0262,z+2,.05,3.96)}
  roadDetail(-7,7,-90,80,R);for(const[x,z]of[[-24,30],[25,-30]])keep(()=>MARK.pylon[1](x,z,R));
  for(let i=0;i<40;i++){const x=(R()-.5)*22,z=L.z0+R()*(L.z1-L.z0);G(pick([0xff6a10,0xc83004,0xff9a30],R()),x,.032,z,.04+R()*.1,.01,.04+R()*.08)}}};
const YELL_=YELL;
function roadDetail(x0,x1,z0,z1,R){for(let i=0;i<60;i++){let a=x0+1+R()*(x1-x0-2),b=z0+R()*(z1-z0),an=R()*6.28;for(let k=0;k<4;k++){const l=.3+R()*.7,na=a+Math.cos(an)*l,nb=b+Math.sin(an)*l;F(0x050607,(a+na)/2,.0245,(b+nb)/2,l+.04,.03+R()*.035,-Math.atan2(nb-b,na-a));a=na;b=nb;an+=(R()-.5)*1.6}}
 for(let i=0;i<26;i++)F(R()<.5?0x121316:0x282a2e,x0+1+R()*(x1-x0-2),.0222+R()*.0006,z0+R()*(z1-z0),1+R()*2.4,.8+R()*2,(R()-.5)*.15)}
function leaves(n,R,cols){for(let i=0;i<n;i++){const z=L.z0+R()*(L.z1-L.z0),x=(typeof road==='function'?road(z):0)+(R()-.5)*7;F(pick(cols,R()),x,.026+R()*.008,z,.12+R()*.16,.07+R()*.09,R()*6)}
 for(let z=L.z0-6;z<L.z1+6;z+=1.6)for(const s of[-1,1]){const x=road(z)+s*(1.6+R()*.4);if(R()<.7)A('ball',pick([0x2a2a26,0x34302a,0x1e201e],R()),x,.04,z+R(),.08+R()*.1,.06,.08+R()*.1)}}
// огромные вещи за краями ставим с коллизией, но только если место свободно и вне игрового поля
function keep(f){const n=SOL.length;f();for(let i=SOL.length-1;i>=n;i--){const o=SOL[i];if(Math.abs(o.x)>L.x+1||o.z<L.z0-1||o.z>L.z1+1)SOL.splice(i,1)}}
function bus_(x,z){CITY_bus_dry(x,z)}
function CITY_bus_dry(x,z){const s=seed;CITY.bus(x,z,false);seed=s}

// дописываем главы после обычной постройки: стены и предметы на своих местах, здесь только новое
for(const k in LEVELS){const prev=LEVELS[k];LEVELS[k]=(...a)=>{const f=CHAPTER[k],was=hold;hold=!!f;cut=CUT[k]||null;lv=k;prev(...a);lv=null;cut=null;hold=was;if(!f)return;const s=seed;f(rng(k.length,k.charCodeAt(0),59));seed=s;if(!hold)flush(levelG)}}

// тайники кампании и стоянка торговца
{const prev=placeSecrets;placeSecrets=function(){prev();for(const s of secrets){for(const m of[...s.g.children])if(m.isMesh)s.g.remove(m);item('secret',s.g)}}}
{for(const m of[...trader.children])if(m.isMesh&&m.material===M.wood)trader.remove(m);add(trader,()=>{const x=0,z=0;for(let i=0;i<3;i++)B(0x2a1a0e,x,.08,z,.1,.1,.8,i*1.05);for(let i=0;i<8;i++){const a=i*PI/4;ball(0x44484a,Math.sin(a)*.5,.06,Math.cos(a)*.5,.12,.09,.11)}
  crateBox(.5,.4,.4,0x5a4020,0x3a4048);at(1.75,0,.3,.3,()=>crateBox(.55,.4,.42,0x46561f,0x22262a));at(1.5,0,-.7,-.4,()=>crateModel(.5,rng(1,2,63),'wood'));A('cyl',0x2a3a4a,-.9,.5,-.6,.2,1,.2);B(0x3a2a1a,.9,.14,0,.6,.28,.5)},false)}
const sm=f=>(...a)=>smooth(()=>f(...a));
window.MAPS={CHAPTER,CUT,theme:TH_,T:{A,B,G,Q,F,at,frustum,pick,shade,rng,keep,smooth,MARK},item,camp:campDraw,chest:chestDraw,VC,VCL,GL,model,add,bake,flush,streets,fence:sm(fenceDraw),bench:sm(benchDraw),tent:sm(tentDraw),stall:sm(stallDraw),sandbags:sm(sandbagDraw),container:sm(containerDraw),cordon:cordonBlock,
 brk:BK,house:houseWall,houseRoof,towerOut,towerFloor,district,kit:{A,B,G,Q,F,at}};
})();
