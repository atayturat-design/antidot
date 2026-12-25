// Модели особых врагов и боссов (x_models_foes_data.js): туши, людоеды, заражённые собаки, пауки, шершни, теневые звери, киборг-Страж.
// Только внешность: кости, анимации, хитбоксы и урон прежние.
(()=>{
if(!window.ZFOES||window.BL_OFF)return;
const D=window.ZFOES,V3_=THREE.Vector3;
const raw=(s,T)=>new T(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
const cache=new Map();
function geo(part){let g=cache.get(part);if(g)return g;const[p,u,i,b,n]=part,q=raw(p,Int16Array),t=raw(u,Int16Array),m=raw(n,Int8Array),P=new Float32Array(q.length),U=new Float32Array(t.length),N=new Float32Array(m.length);
 for(let k=0;k<q.length;k++){const a=k%3;P[k]=b[a]+q[k]/32000*(b[a+3]-b[a]);N[k]=m[k]/127}for(let k=0;k<t.length;k++)U[k]=t[k]/30000;
 g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(new THREE.BufferAttribute(raw(i,Uint16Array),1));g.computeBoundingSphere();g.computeBoundingBox();cache.set(part,g);return g}
const tex=new THREE.TextureLoader().load(D.tex);tex.anisotropy=4;
const skins={};
const skin=c=>skins[c]||(skins[c]=new THREE.MeshToonMaterial({color:c,map:tex,gradientMap:ramp,side:THREE.DoubleSide}));
const flats={};
const C=c=>flats[c]||(flats[c]=new THREE.MeshToonMaterial({color:c,gradientMap:ramp,side:THREE.DoubleSide}));
const G={};
const glowM=c=>G[c]||(G[c]=new THREE.MeshBasicMaterial({color:c,fog:false}));
const COL={blood:0x4e0309,wet:0x7a0712,bone:0xb5a98c,iron:0x34373d,rust:0x4a2414,leather:0x2b170c,cloth:0x17181c,coat:0x8d918c,black:0x08080a,hair:0x100b09,khaki:0x2f331f,army:0x1d2416,green:0x8aff30,steel:0x8b929c};
const add=(par,g,m,x=0,y=0,z=0,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0)=>{const q=new THREE.Mesh(g,m);q.position.set(x,y,z);q.scale.set(sx,sy,sz);q.rotation.set(rx,ry,rz);par.add(q);return q};
const bead=new THREE.SphereGeometry(1,7,5);
const lamp=(par,c,x,y,z,sx,sy=sx,sz=sx)=>{const q=add(par,bead,c===0?eyeMat:glowM(c),x,y,z,sx,sy,sz);q.userData.noflash=q.userData.keep=true;return q};

// ---------- общие формы деталей ----------
const box=new THREE.BoxGeometry(1,1,1),cyl=new THREE.CylinderGeometry(1,1,1,9),taper=new THREE.CylinderGeometry(.7,1,1,9),spike=new THREE.ConeGeometry(1,1,6),torus=new THREE.TorusGeometry(1,.14,4,12),lump=new THREE.IcosahedronGeometry(1,0),cone_=new THREE.ConeGeometry(1,1,7),hemi=new THREE.SphereGeometry(1,14,7,0,6.284,0,1.55);
// рваный подол: полоса вокруг оси с зубчатым низом
const rags={};
function rag(seed,r0,r1,len,a0=0,a1=6.283){const key=[seed,r0,r1,len,a0,a1].join();if(rags[key])return rags[key];let s=seed*97+11;const R=()=>(s=s*48271%2147483647)/2147483647;
 const n=22,rows=4,P=[],I=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n,cut=len*(i%2?.62+R()*.3:.85+R()*.3);for(let k=0;k<=rows;k++){const t=k/rows,r=r0+(r1-r0)*t+Math.sin(a*7+k)*.012*t;P.push(Math.sin(a)*r,-cut*t,Math.cos(a)*r*.82)}}
 for(let i=0;i<n;i++)for(let k=0;k<rows;k++){if(k===rows-1&&R()<.2)continue;const a=i*(rows+1)+k,b=a+rows+1;I.push(a,b,a+1,b,b+1,a+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);const o=g.toNonIndexed();o.computeVertexNormals();g.dispose();return rags[key]=o}
const tubes={};
const tube=(key,pts,r)=>tubes[key]||(tubes[key]=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new V3_(...p))),14,r,6));
// пряди волос
function hair(g,n,len,R){for(let i=0;i<n;i++){const a=1.5+i/n*3.3,x=Math.sin(a)*.09,z=Math.cos(a)*.085,l=len*(.6+R()*.5);add(g,spike,C(COL.hair),x*1.18,.13-l/2,z-.015,.016,l,.01,(Math.cos(a)<0?.16:-.1),0,x*1.2+Math.PI)}}
const rng=s=>()=>(s=s*48271%2147483647)/2147483647;

// ---------- одежда: часть треугольников тела становится тканью (чуть выше кожи), треугольников не прибавляется ----------
const meatG=new THREE.IcosahedronGeometry(1,1);{const p=meatG.attributes.position;for(let i=0;i<p.count;i++){const k=.75+Math.abs(Math.sin(p.getX(i)*7+p.getY(i)*5+p.getZ(i)*3))*.45;p.setXYZ(i,p.getX(i)*k,p.getY(i)*k*1.2,p.getZ(i)*k)}meatG.computeVertexNormals()}
const clothM=new THREE.MeshToonMaterial({vertexColors:true,gradientMap:ramp,side:THREE.DoubleSide});
const hsh=(x,y,z)=>{const v=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return v-Math.floor(v)};
function noise(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),f=t=>t*t*(3-2*t),u=f(x-X),v=f(y-Y),w=f(z-Z),L=(a,b,t)=>a+(b-a)*t,h=(i,j,k)=>hsh(X+i,Y+j,Z+k);
 return L(L(L(h(0,0,0),h(1,0,0),u),L(h(0,1,0),h(1,1,0),u),v),L(L(h(0,0,1),h(1,0,1),u),L(h(0,1,1),h(1,1,1),u),v),w)}
const tmpC=new THREE.Color(),BL=new THREE.Color(0x3a0306),DIRT=new THREE.Color(0x0c0906);
// цвет ткани в точке: основа, складки, грязь, пятна крови (blood — сколько)
function stain(base,x,y,z,blood){tmpC.set(base).multiplyScalar(.72+noise(x*23,y*9,z*23)*.55);const d=noise(x*6+3,y*6,z*6);if(d>.55)tmpC.lerp(DIRT,(d-.55)*1.7);const b=noise(x*8.5+11,y*7,z*8.5);if(b>1-blood)tmpC.lerp(BL,clamp((b-1+blood)*5,0,.92));return tmpC}
const dressed={};
function dress(key,g,rules){let c=dressed[key];if(c)return c;const I=g.index.array,P=g.attributes.position.array,N=g.attributes.normal.array,skinI=[],V=[],Nn=[],K=[];
 for(let t=0;t<I.length;t+=3){const a=I[t],b=I[t+1],d=I[t+2];let x=0,y=0,z=0,nz=0;for(const v of[a,b,d]){x+=P[v*3]/3;y+=P[v*3+1]/3;z+=P[v*3+2]/3;nz+=N[v*3+2]/3}
  const r=rules.find(r=>r.sel(x,y,z,nz)&&!(r.holes&&hsh(x*9,y*9,z*9)<r.holes));
  if(!r){skinI.push(a,b,d);continue}
  for(const v of[a,b,d]){const px=P[v*3],py=P[v*3+1],pz=P[v*3+2],nx=N[v*3],ny=N[v*3+1],n2=N[v*3+2];V.push(px+nx*r.off,py+ny*r.off,pz+n2*r.off);Nn.push(nx,ny,n2);const col=stain(r.col,px,py,pz,r.blood);K.push(col.r,col.g,col.b)}}
 const skinG=new THREE.BufferGeometry();for(const n of['position','normal','uv'])skinG.setAttribute(n,g.attributes[n]);skinG.setIndex(skinI);skinG.computeBoundingSphere();skinG.computeBoundingBox();
 let cl=null;if(V.length){cl=new THREE.BufferGeometry();cl.setAttribute('position',new THREE.Float32BufferAttribute(V,3));cl.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));cl.setAttribute('color',new THREE.Float32BufferAttribute(K,3));cl.computeBoundingSphere();cl.computeBoundingBox()}
 return dressed[key]={skin:skinI.length?skinG:null,cloth:cl}}
// ставит часть тела на кость, уже «одетую»
function skinned(bone,key,g,mt,rules){const d=rules.length?dress(key,g,rules):{skin:g},out=[];for(const[gm,m]of[[d.skin,mt],[d.cloth,clothM]])if(gm){const q=new THREE.Mesh(gm,m);own(bone,q);out.push(q)}return out}
// гардероб: rules(часть, скелет) — список кусков одежды на этой части
const PANTS=(col,o={})=>(n,sk)=>{const r={col,off:o.off??.012,blood:o.blood??.3},waist=o.waist??.11;
 if(n==='hips')return[{...r,sel:(x,y)=>y<waist}];if(n==='chest')return[{...r,sel:(x,y)=>y<waist-.08}];
 if(n==='l0'||n==='l1')return[{...r,holes:o.holes??.06,sel:(x,y)=>y>-sk.lt*(o.thigh??2)}];
 if((n==='k0'||n==='k1')&&o.cut!==0)return[{...r,holes:.1,sel:(x,y,z)=>y>-sk.ls*((o.cut??.55)+hsh(Math.round(Math.atan2(x,z)*3),1,n==='k0'?2:5)*.3)}];return[]};
const SHORTS=(col,o={})=>PANTS(col,{thigh:.55,cut:0,waist:.08,holes:0,...o});
const COAT=(col,o={})=>(n,sk)=>{const r={col,off:.022,blood:o.blood??.26};
 if(n==='chest')return[{...r,sel:(x,y,z)=>!(z>.04&&Math.abs(x)<.028+Math.max(0,y-.22)*.16)}];if(n==='s0'||n==='s1')return[{...r,sel:()=>true}];
 if(n==='e0'||n==='e1')return[{...r,sel:(x,y)=>y>-sk.lf*.62}];if(n==='hips')return[{...r,sel:(x,y)=>y>-.05}];return[]};
const APRON=(col,o={})=>n=>{const r={col,off:.03,blood:.5};
 if(n==='chest')return[{...r,sel:(x,y,z,nz)=>z>0&&nz>.25&&Math.abs(x)<.21&&y<.4}];if(n==='hips')return[{...r,sel:(x,y,z,nz)=>z>0&&nz>.1&&Math.abs(x)<.25}];
 if(n==='l0'||n==='l1')return[{...r,sel:(x,y,z,nz)=>z>0&&nz>.3&&y>-.24}];return[]};
// цельная пола (халат, фартук): гладкая поверхность с чуть неровным низом
const skirts={};
function skirt(key,col,r0,r1,len,a0,a1,blood=.3){let g=skirts[key];if(g)return g;const n=28,rows=5,P=[],K=[],I=[];
 for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n,cut=len*(1+(hsh(i,len,r0)-.5)*.16);for(let k=0;k<=rows;k++){const t=k/rows,r=r0+(r1-r0)*t+Math.sin(a*9)*.014*t,x=Math.sin(a)*r,y=-cut*t,z=Math.cos(a)*r*.84;P.push(x,y,z);const c=stain(col,x,y,z,blood+t*.1);K.push(c.r,c.g,c.b)}}
 for(let i=0;i<n;i++)for(let k=0;k<rows;k++){const a=i*(rows+1)+k,b=a+rows+1;I.push(a,b,a+1,b,b+1,a+1)}
 g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(K,3));g.setIndex(I);g.computeVertexNormals();return skirts[key]=g}
// суставы: комок плоти внутри, чтобы при замахе не было щелей
const PLUG={s:[.085,.042],e:[.052,.03],l:[.095,.05],k:[.066,.035]};
function plugs(j,troll,lost){for(const n in PLUG)for(const i of[0,1]){if(lost.includes(i)&&n==='e')continue;const q=add(j[n+i],lump,C(0x2a110e),0,0,0,PLUG[n][troll?0:1]);q.userData.foe=true}}
// ---------- снаряжение по костям (строится один раз на вид и клонируется) ----------
const gearCache={};
function gear(kind,sk,make){let c=gearCache[kind];if(!c){c=gearCache[kind]={};const at=b=>c[b]||(c[b]=new THREE.Group());make(at,sk,rng(kind.length*131+kind.charCodeAt(0)));
  for(const b in c){bake(c[b]);c[b].traverse(o=>{if(o.isMesh&&o.material.isMeshBasicMaterial)o.userData.noflash=true})}}return c}

const cleaver=(g,x,y,z)=>{add(g,cyl,C(COL.leather),x,y,z+.02,.025,.24,.025,Math.PI/2);add(g,box,C(COL.iron),x,y-.11,z+.33,.026,.34,.42);add(g,box,C(COL.steel),x,y-.29,z+.33,.012,.03,.42);add(g,box,C(COL.wet),x,y-.22,z+.36,.03,.11,.3);add(g,torus,C(COL.black),x,y-.02,z+.47,.035,.035,.035,0,Math.PI/2)};
const chainG=(g,x,y,z,n,ry=0)=>{for(let i=0;i<n;i++)add(g,torus,C(COL.iron),x,y-i*.075,z,.042,.055,.042,0,ry+(i%2)*1.57)};
const claws=(at,len,c=COL.bone)=>{for(const i of[0,1]){const s=i?1:-1;for(let k=0;k<4;k++)add(at('h'+i),spike,C(c),-s*.012,-.17-len/2,.075-k*.038,.013,len,.013,-.35,0,Math.PI)}};
const spine=(at,sk,n,len,R)=>{for(let i=0;i<n;i++){const t=i/(n-1),l=len*(.55+Math.sin(t*3)*.45);add(at('chest'),spike,C(COL.bone),(R()-.5)*.03,.02+t*(sk.nk[0]-.06),-.15-Math.sin(t*2.6)*.03-l*.3,.028,l,.028,-1.15+t*.55)}};

const LOOK={
 // Толстяк: гнойные наросты, вспоротое брюхо
 bloater:{model:'troll',tint:0xc4d0ac,h:1.9,wear:[PANTS(0x1d1b16,{cut:.35})],make(at,sk,R){for(let i=0;i<26;i++){const a=R()*6.283,y=.03+R()*.5,bk=Math.cos(a)<0,r=.3+Math.sin(y*5)*.04,s=.028+R()*.045;const b=at('chest');add(b,lump,C(0x6c7a22),Math.sin(a)*r,y,Math.cos(a)*(bk?.22:.29),s,s,s*.8);add(b,bead,glowM(0xa6e83a),Math.sin(a)*(r+s*.6),y+s*.3,Math.cos(a)*((bk?.22:.29)+s*.6),s*.42)}
   const h=at('hips');add(h,lump,C(COL.blood),.05,.1,.25,.14,.1,.07);}},
 // Мясник: мешок на голове, кожаный фартук в крови, тесак и крюк на цепи
 butcher:{model:'troll',tint:0xd4aa98,h:1.82,wear:[APRON(0x3a1c10),PANTS(0x17140f,{blood:.45})],skirts:sk=>[['hips',[['apron',0x3a1c10,.3,.36,.5,-1.2,1.2,.55],[0,.04,.04]]]],make(at,sk,R){const c=at('chest'),h=at('hips');for(const s of[-1,1])add(c,box,C(COL.black),s*.17,.56,.16,.05,.34,.02,.55,0,s*.18);
   const hd=at('head');add(hd,hemi,C(0x5a4a34),0,.14,.0,.14,.15,.145);add(hd,rag(8,.138,.16,.17),C(0x5a4a34),0,.14,0);for(let i=-3;i<4;i++)add(hd,box,C(COL.black),i*.022,.055,.142,.006,.03,.006,0,0,i*.2);add(hd,torus,C(COL.black),0,.0,0,.148,.148,.16,Math.PI/2);
   add(at('head'),bead,glowM(0xff2418),-.045,.085,.14,.016,.011,.008);add(at('head'),bead,glowM(0xff2418),.045,.085,.14,.016,.011,.008);
   cleaver(at('h1'),.0,-.1,0);const g=at('h0');chainG(g,0,-.12,.03,6);add(g,tube('hook',[[0,-.56,.03],[0,-.68,.03],[0,-.74,.1],[0,-.7,.17],[0,-.63,.17]],.017),C(COL.steel));add(g,spike,C(COL.steel),0,-.59,.17,.017,.08,.017);
   for(const s of['s0','s1'])add(at(s),torus,C(COL.iron),0,-.16,0,.12,.12,.2,Math.PI/2)}},
 // Громила: цепи и железные наручи
 bruiser:{model:'troll',tint:0xc0ac9c,h:1.85,wear:[PANTS(0x171a22,{cut:.45})],make(at,sk,R){for(const i of[0,1]){add(at('e'+i),taper,C(COL.iron),0,-sk.lf*.7,0,.1,.2,.1,Math.PI);for(let k=0;k<6;k++)add(at('e'+i),spike,C(COL.steel),Math.sin(k)*.11,-sk.lf*.7,Math.cos(k)*.11,.018,.07,.018,Math.cos(k)*1.57,0,-Math.sin(k)*1.57)}
   const c=at('chest');for(let i=0;i<13;i++){const u=i/12-.5;add(c,torus,C(COL.iron),u*.56,.34+u*.34,.31-u*u*.3,.042,.055,.042,0,i%2*1.2,-.95)}add(c,rag(2,.2,.24,.2,2.2,4.1),C(COL.blood),0,.55,0);spine(at,sk,5,.18,R)}},
 // Сросшиеся: три головы на одной туше, швы
 twin:{model:'troll',tint:0xa8bcb4,h:1.8,wear:[PANTS(0x231a12,{cut:.3})],heads:'skinny',make(at,sk,R){const c=at('chest');for(let i=0;i<9;i++){add(c,box,C(COL.black),.02+Math.sin(i)*.02,.04+i*.055,.31-i*i*.002,.11,.012,.012,0,0,(R()-.5)*.6)}add(c,lump,C(COL.blood),.02,.26,.27,.03,.27,.05)}},
 // Главврач: долговязый, в рваном халате, в маске и с зеркалом на лбу, пила и шприц
 chief:{model:'skinny',tint:0xd0d8c0,h:1.84,wear:[COAT(0x8c9084),PANTS(0x151a1c,{cut:.85,holes:0})],skirts:sk=>[['hips',[['chiefcoat',0x8c9084,.19,.3,.74,.38,5.9,.3],[0,.12,-.005]]]],make(at,sk,R){const c=at('chest'),h=at('hips'),hd=at('head'),top=sk.nk[0];
   for(const i of[0,1]){add(at('e'+i),rag(13+i,.066,.082,.16),C(COL.coat),0,.02,0)}
   add(hd,box,C(0x6d8a80),0,.1,.118,.1,.07,.02);add(hd,box,C(COL.blood),.02,.09,.13,.05,.04,.004);for(const s of[-1,1])add(hd,torus,C(COL.black),s*.06,.13,.04,.07,.07,.03,0,s*1.2);
   add(hd,torus,C(COL.black),0,.2,.01,.105,.105,.1,Math.PI/2);add(hd,cyl,C(COL.steel),0,.235,.1,.055,.012,.055,Math.PI/2-.25);add(hd,cyl,C(COL.black),0,.236,.108,.012,.014,.012,Math.PI/2-.25);
   const s=at('h1');add(s,box,C(COL.leather),0,-.09,.04,.03,.09,.05);add(s,box,C(COL.steel),0,-.34,.09,.008,.44,.12,-.1);for(let i=0;i<9;i++)add(s,spike,C(COL.steel),0,-.16-i*.043,.142+i*.004,.008,.035,.016,1.57);add(s,box,C(COL.wet),0,-.42,.1,.011,.16,.11,-.1);
   const q=at('h0');add(q,cyl,C(0xc8d8d8),0,-.15,.05,.035,.2,.035,1.2);add(q,cyl,glowM(0x9aff40),0,-.15,.05,.029,.15,.029,1.2);add(q,cyl,C(COL.steel),0,-.215,.21,.006,.15,.006,1.2)}},
 // Зарубин: мертвец в лабораторном халате, очки, трубки с красным
 zarubin:{model:'demon',tint:0xeadcd4,h:1.8,wear:[COAT(0x9a9c94),PANTS(0x101116,{cut:.85,holes:0})],skirts:sk=>[['hips',[['zarcoat',0x9a9c94,.19,.32,.8,.34,5.94,.24],[0,.12,0]]]],make(at,sk,R){const c=at('chest'),h=at('hips'),hd=at('head'),top=sk.nk[0];
   for(const i of[0,1]){add(at('e'+i),rag(23+i,.06,.085,.2),C(0xb6b9b4),0,.01,0)}
   for(const s of[-1,1]){add(hd,torus,C(COL.steel),s*.043,.103,.17,.028,.028,.03);add(c,box,C(COL.coat),s*.085,top-.14,.17,.07,.23,.02,-.25,s*.3,s*.35);
     add(c,tube('vein'+s,[[s*.07,.12,-.14],[s*.3,.3,-.24],[s*.28,top,-.18],[s*.06,top+.08,.02]],.018),glowM(0xc01020));add(c,cyl,C(COL.iron),s*.09,.17,-.19,.055,.26,.055);add(c,cyl,glowM(0xd01828),s*.09,.19,-.19,.058,.11,.058)}
   add(hd,box,C(COL.steel),0,.104,.172,.032,.006,.006);claws(at,.11)}},
 // Вожак стаи: хребет из костей, рога, когти
 alpha:{model:'thin',tint:0xbccce0,h:1.8,wear:[SHORTS(0x17100c)],make(at,sk,R){spine(at,sk,9,.3,R);claws(at,.19);const hd=at('head');for(const s of[-1,1]){add(hd,tube('horn'+s,[[s*.06,.17,.02],[s*.14,.27,-.02],[s*.17,.38,-.1],[s*.13,.46,-.16]],.022),C(COL.bone));add(hd,spike,C(COL.bone),s*.12,.49,-.19,.022,.09,.022,-.9)}
   for(const i of[0,1])for(let k=0;k<3;k++)add(at('s'+i),spike,C(COL.bone),(i?1:-1)*.085,-.02-k*.08,-.03,.026,.17-k*.03,.026,0,0,(i?-1:1)*(1.1+k*.25));add(at('hips'),rag(31,.17,.22,.3),C(COL.leather),0,.06,0)}},
 // Машинист: фуражка, ремни, тяжёлый разводной ключ и цепи
 driver:{model:'skinny',tint:0xc4ac9c,h:1.82,wear:[PANTS(0x141c2c,{cut:.6,holes:0})],make(at,sk,R){const c=at('chest'),h=at('hips'),hd=at('head'),top=sk.nk[0];add(hd,cyl,C(0x101a2e),0,.235,-.005,.108,.06,.112);add(hd,cyl,C(0x101a2e),0,.27,-.005,.125,.025,.13,-.08);add(hd,box,C(COL.black),0,.212,.11,.15,.012,.08,.2);add(hd,bead,glowM(0xffb020),0,.243,.108,.02,.018,.008);
   add(c,rag(41,.16,.19,top-.02,1,5.3),C(0x141c2c),0,top,-.005);add(h,rag(42,.19,.24,.42),C(0x141c2c),0,.14,0);for(const s of[-1,1])add(c,box,C(COL.leather),s*.075,top*.55,.162,.035,top*.9,.012,0,0,s*.22);
   for(const i of[0,1]){chainG(at('e'+i),(i?1:-1)*.06,-sk.lf*.6,0,6,.3);add(at('e'+i),torus,C(COL.iron),0,-sk.lf*.85,0,.062,.062,.12,Math.PI/2)}
   const w=at('h1');add(w,cyl,C(COL.rust),0,-.1,.27,.028,.74,.028,Math.PI/2);add(w,torus,C(COL.iron),0,-.1,.69,.09,.09,.22,0,Math.PI/2,.5);add(w,box,C(COL.iron),0,-.1,.6,.07,.1,.1);add(w,box,C(COL.wet),0,-.04,.69,.075,.05,.09)}},
 // Крикунья: спутанные волосы, разорванная пасть, лохмотья
 screamer:{model:'demon',tint:0xf0dce6,h:1.76,wear:[SHORTS(0x2a0c12)],make(at,sk,R){const hd=at('head');hair(hd,30,.55,R);add(hd,lump,C(COL.black),0,.035,.135,.036,.05,.035);add(hd,bead,glowM(0xb0101c),0,.03,.15,.022,.033,.012);for(let i=0;i<8;i++){const a=i/8*6.283;add(hd,spike,C(COL.bone),Math.sin(a)*.03,.035+Math.cos(a)*.042,.17,.006,.025,.006,0,0,Math.PI+a)}
   add(at('hips'),rag(51,.16,.34,.62),C(0x34101a),0,.15,0);add(at('chest'),rag(52,.15,.16,.24,1.4,4.9),C(0x34101a),0,sk.nk[0],0);claws(at,.1,COL.black)}},
 // Крикун: то же, но с рогатым наростом и горящим горлом
 caller:{model:'demon',tint:0xe89c96,h:1.8,wear:[SHORTS(0x2a0609)],make(at,sk,R){const hd=at('head');for(const s of[-1,1]){add(hd,tube('call'+s,[[s*.07,.17,0],[s*.16,.24,-.03],[s*.19,.36,0],[s*.13,.42,.06]],.024),C(COL.bone))}add(hd,lump,C(COL.black),0,.03,.135,.04,.055,.035);add(hd,bead,glowM(0xff2838),0,.025,.152,.025,.038,.012);
   add(at('neck'),lump,C(0x8a1420),0,.05,.06,.075,.085,.06);add(at('neck'),bead,glowM(0xff3048),0,.05,.105,.035,.045,.02);add(at('hips'),rag(53,.16,.27,.45),C(COL.blood),0,.14,0);spine(at,sk,6,.14,R)}},
 // Плевун: кислотные мешки
 spitter:{model:'demon',tint:0xc4dca0,h:1.76,wear:[SHORTS(0x17180f)],make(at,sk,R){const n=at('neck'),c=at('chest'),top=sk.nk[0];add(n,lump,C(0x5c7a18),0,.0,.07,.1,.095,.09);add(n,bead,glowM(0x9cf028),0,.0,.145,.055,.05,.03);
   for(let i=0;i<13;i++){const x=(R()-.5)*.3,y=top*.25+R()*top*.7,f=i<6?1:-1,s=.028+R()*.04;add(c,lump,C(0x5c7a18),x,y,f*.14,s,s,s*.8);add(c,bead,glowM(0x9cf028),x,y+s*.25,f*(.14+s*.65),s*.45)}add(at('head'),spike,glowM(0x9cf028),.015,-.05,.15,.012,.13,.012,Math.PI);add(at('hips'),rag(61,.16,.2,.3),C(COL.cloth),0,.1,0)}},
 // Прыгун: длинные когти, жилистый
 leaper:{model:'thin',tint:0xe8c4bc,h:1.78,wear:[SHORTS(0x14151a)],make(at,sk,R){claws(at,.22);spine(at,sk,6,.13,R);add(at('hips'),rag(71,.17,.2,.24),C(COL.cloth),0,.07,0)}},
 // Топляк: в иле, костяные наросты
 burrow:{model:'thin',tint:0xccb08c,h:1.76,wear:[SHORTS(0x20160c,{blood:.15})],make(at,sk,R){claws(at,.16,0x8a7a5a);spine(at,sk,7,.34,R);for(let i=0;i<20;i++){const b=['chest','hips','head','s0','s1','l0','l1'][i%7];add(at(b),lump,C(i%2?0x2a1c10:0x3c2c18),(R()-.5)*.14,b==='head'?.14+R()*.07:(R()-.4)*.25,(R()-.5)*.2,.045+R()*.035)}for(const s of[-1,1])add(at('head'),spike,C(COL.bone),s*.05,.0,.17,.016,.12,.016,2.3,0,s*-.4)}}};

// прежние «кубики» из x_boss_look, вместо которых теперь есть настоящие детали
const DROP={butcher:{head:['cube'],h0:['cube'],chest:['cube','cone']},bruiser:{chest:['tor','cone','cube'],h0:['cube'],h1:['cube']},zarubin:{chest:['cube']},driver:{head:['cyl','cube']},chief:{head:['cyl']}};
const is=(g,n)=>n==='cube'?g===cube:n==='cyl'?g===cyl||g.type==='CylinderGeometry':n==='cone'?g.type==='ConeGeometry':g.type==='TorusGeometry';
function declutter(j,kind){if(kind==='butcher')j.chest.parent.traverse(c=>{if(c.isMesh&&c.userData.keep&&!c.userData.foe&&c.geometry===cube&&c.material.color){const h=c.material.color;if(h.r>.3&&h.g<.2){c.geometry=meatG;c.scale.multiplyScalar(.6)}}});if(kind==='chief'||kind==='zarubin')for(const c of[...j.chest.children])if(c.isMesh&&c.geometry===cube&&c.scale.z===.025)j.chest.remove(c);const d=DROP[kind];if(!d)return;for(const n in d)for(const c of[...j[n].children])if(c.isMesh&&c.userData.keep&&!c.userData.foe&&d[n].some(t=>is(c.geometry,t)))j[n].remove(c)}
// кости по пропорциям модели
function proportion(j,sk){for(const i of[0,1]){const s=i?1:-1;j['l'+i].position.set(s*sk.hx,-.02,0);j['k'+i].position.set(0,-sk.lt,0);j['f'+i].position.set(0,-sk.ls,0);j['s'+i].position.set(s*sk.sx,sk.sy,0);j['e'+i].position.set(0,-sk.lu,0);j['h'+i].position.set(0,-sk.lf,0)}
 j.neck.position.set(0,sk.nk[0],sk.nk[1]);j.head.position.set(0,sk.hd,.02)}
const strippable=c=>c.isMesh&&!c.userData.keep&&!c.userData.foe;
const own=(bone,m)=>{m.userData.foe=true;bone.add(m);return m};
const PARTS=['hips','chest','neck','head','s0','e0','h0','s1','e1','h1','l0','k0','f0','l1','k1','f1'];
function wear(m,kind){const L_=LOOK[kind],j=m.j;if(!L_||!j)return m;const H=D.hum[L_.model],sk=H.sk,mt=skin(L_.tint);
 // оторванная заранее рука остаётся обрубком
 const lost=[0,1].filter(i=>!j['h'+i].children.some(c=>c.isMesh&&!c.userData.keep));
 for(const n of[...PARTS,'jaw'])for(const c of j[n].children.filter(strippable))j[n].remove(c);
 proportion(j,sk);declutter(j,kind);
 for(const n of PARTS){if(!H.parts[n]||lost.some(i=>n==='e'+i||n==='h'+i))continue;const rules=(L_.wear||[]).flatMap(w=>w(n,sk));skinned(j[n],kind+n,geo(H.parts[n]),mt,rules)}
 plugs(j,L_.model==='troll',lost);
 for(const[bone,sk_]of L_.skirts?.(sk)||[]){const q=new THREE.Mesh(skirt(...sk_[0]),clothM);q.position.set(...sk_[1]);own(j[bone],q)}
 for(const i of lost){add(j['e'+i],lump,C(COL.blood),0,-.01,0,.065).userData.foe=true;add(j['e'+i],spike,C(COL.bone),0,-.09,0,.022,.13,.022,Math.PI).userData.foe=true}
 const g=gear(kind,sk,L_.make);for(const n in g){if(lost.some(i=>n==='h'+i))continue;for(const c of g[n].children){const q=c.clone();q.userData.foe=true;j[n].add(q)}}
 if(L_.heads){const other=D.hum[L_.heads],om=skin(L_.tint);for(const s of[-1,1]){const h=new THREE.Group();h.position.set(s*.25,sk.sy+.08,.07);h.rotation.set(.15,s*.35,-s*.35);h.scale.setScalar(.95);j.chest.add(h);own(h,new THREE.Mesh(geo(other.parts.head),om));for(const e of other.eyes)lamp(h,0,e[0],e[1],e[2],.019,.012,.008).userData.foe=true}}
 // глаза: у боссов переносим их прежние огни на новую морду
 const eyes=H.eyes.length?H.eyes:[[.04,.1,.12],[-.04,.1,.12]],ez=eyes[0][2],ey=eyes[0][1],ex=Math.abs(eyes[0][0]);
 let moved=false;for(const c of j.head.children){const p=c.position;if(c.userData.keep&&!c.userData.foe&&p.z>.14&&p.y>.04&&p.y<.07&&Math.abs(p.x)<.09&&p.x){p.set(Math.sign(p.x)*ex,ey,ez+(c.geometry===ball?0:.01));moved=true}}
 if(!moved&&kind!=='butcher')for(const e of H.eyes.length?eyes:[])lamp(j.head,0,e[0],e[1],e[2],.019,.012,.008).userData.foe=true;
 if(kind==='chief')for(const c of j.chest.children)if(c.isGroup&&c.userData.keep!==true&&c.position.z<-.3){c.scale.setScalar(.6);c.position.z=-.2;c.position.y=sk.nk[0]-.25}
 m.b.scale.setScalar(clamp(L_.h/sk.top,.85,1.12));m.foeLook=kind;return m}
const wrap=(kind,fn)=>{const K=KIND[kind];if(!K)return;const make=K.make;K.make=function(){const m=make.apply(this,arguments);try{fn(m,kind)}catch(err){console.error('foes',kind,err.message)}return m}};
for(const k in LOOK)wrap(k,wear);

// ---------- люди в броне: горожанин + снаряжение ----------
const helmet=(hd,c)=>{add(hd,hemi,C(c),0,.15,-.008,.128,.12,.138,-.12);add(hd,torus,C(c),0,.147,-.008,.126,.136,.1,Math.PI/2-.12)};
const vest=(c,col)=>{add(c,taper,C(col),0,.19,.0,.2,.33,.15);for(const x of[-.09,0,.09])add(c,box,C(COL.black),x,.1,.15,.07,.1,.05);for(const s of[-1,1])add(c,box,C(col),s*.1,.4,.02,.06,.1,.22)};
const rifle=g=>{add(g,box,C(COL.black),0,-.12,.08,.05,.09,.34);add(g,cyl,C(COL.iron),0,-.11,.42,.016,.36,.016,Math.PI/2);add(g,box,C(COL.black),0,-.2,.12,.035,.13,.06,.25);add(g,box,C(COL.leather),0,-.13,-.14,.04,.1,.14);add(g,box,C(COL.iron),0,-.06,.1,.02,.03,.16)};
const ARMY={
 soldier:(at)=>{helmet(at('head'),COL.army);vest(at('chest'),COL.army);rifle(at('h1'));add(at('hips'),torus,C(COL.black),0,.02,0,.155,.115,.2,Math.PI/2)},
 riot:(at)=>{const h=at('head');helmet(h,COL.iron);add(h,new THREE.CylinderGeometry(.13,.13,.12,14,1,true,-1,2),C(0x34506a),0,.1,.015);vest(at('chest'),0x14181e);for(const i of[0,1]){add(at('s'+i),hemi,C(0x14181e),(i?1:-1)*.01,.0,0,.1,.09,.11);add(at('k'+i),new THREE.CylinderGeometry(.08,.065,.3,8,1,true,-1.1,2.2),C(COL.iron),0,-.18,0)}},
 burner:(at)=>{const h=at('head');helmet(h,COL.rust);add(h,lump,C(COL.black),0,.06,.08,.085,.075,.065);for(const s of[-1,1]){add(h,cyl,C(0x60a0b0),s*.042,.11,.125,.03,.02,.03,Math.PI/2);add(h,cyl,C(COL.iron),s*.055,.035,.13,.028,.05,.028,1.2,0,s*.5)}vest(at('chest'),COL.rust);const g=at('h1');add(g,cyl,C(COL.iron),0,-.11,.3,.035,.56,.035,Math.PI/2);add(g,cyl,C(COL.rust),0,-.11,.55,.052,.09,.052,Math.PI/2);add(g,ball,glowM(0xffa030),0,-.11,.62,.025);
   add(at('chest'),tube('fuel',[[.14,.25,-.24],[.3,.1,-.1],[.28,-.1,.15],[.2,-.2,.3]],.022),C(COL.black))}};
function arm(m,kind){const j=m.j;if(!j)return m;const g=gear('army_'+kind,null,ARMY[kind]);for(const n in g)for(const c of g[n].children){const q=c.clone();q.userData.foe=true;j[n].add(q)}return m}
// солдат собран не из «горожанина»: переодеваем его в ту же модель
const CITY_T={soldier:0xe4f0c0,riot:0xc8d8ff,burner:0xffd8b0};
const cityCache={};
function city(m,kind){if(!window.ZCITY)return m;const j=m.j,mt=cityCache[kind]||(cityCache[kind]=new THREE.MeshToonMaterial({color:CITY_T[kind],map:new THREE.TextureLoader().load(ZCITY.tex),gradientMap:ramp,side:THREE.DoubleSide}));
 const lost=[0,1].filter(i=>!j['h'+i].children.some(c=>c.isMesh&&!c.userData.keep));
 for(const n in ZCITY.parts){const b=j[n];if(!b||lost.some(i=>n==='e'+i||n==='h'+i))continue;for(const c of b.children.filter(strippable))b.remove(c);const boot={col:0x0e0d0c,off:.016,blood:.08},rules=kind==='riot'||kind==='soldier'||kind==='burner'?n[0]==='f'?[{...boot,sel:()=>true}]:n[0]==='k'?[{...boot,sel:(x,y)=>y<-.2}]:[]:[];skinned(b,'city'+n,cityGeo(n),mt,rules)}
 for(const c of j.jaw.children.filter(strippable))j.jaw.remove(c);return m}
const cityG={};
function cityGeo(n){if(cityG[n])return cityG[n];const[p,u,i,b]=ZCITY.parts[n],q=raw(p,Int16Array),t=raw(u,Int16Array),P=new Float32Array(q.length),U=new Float32Array(t.length);for(let k=0;k<q.length;k++){const a=k%3;P[k]=b[a]+q[k]/10000*(b[a+3]-b[a])}for(let k=0;k<t.length;k++)U[k]=t[k]/10000;
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('uv',new THREE.BufferAttribute(U,2));g.setIndex(new THREE.BufferAttribute(raw(i,Uint16Array),1));g.computeVertexNormals();return cityG[n]=g}
for(const k of Object.keys(ARMY))wrap(k,(m,kind)=>{city(m,kind);arm(m,kind)});

// ---------- общая замена «жёстких» тел ----------
const strip=(root,keepG)=>{const dead=[];root.traverse(o=>{if((o.isMesh||o.isSprite)&&o.material!==shadowM&&!o.userData.foe&&!(keepG&&keepG(o)))dead.push(o)});for(const o of dead)o.parent.remove(o)};
const part=(par,p,m)=>{const q=new THREE.Mesh(geo(p),m);return own(par,q)};

// ---- заражённая собака (собака и мимик): волк с нарисованными ранами ----
// Тело с лапами — одна сетка, её вершины тянутся за костями (без щелей). Голова, челюсть и хвост — жёсткие.
const DOG=D.cre.dog,dogW=(()=>{const q=atob(DOG.w),a=new Uint8Array(q.length);for(let i=0;i<q.length;i++)a[i]=q.charCodeAt(i);return a})();
const dogMat=()=>skin(0xb4a8a2),toothM=C(0xa8986c),boneM=C(0x6e5c46),dogEye=new THREE.MeshBasicMaterial({color:0x8e170d}),toothG=new THREE.ConeGeometry(1,1,4);
const mI=new THREE.Matrix4(),mm=Array.from({length:9},()=>new THREE.Matrix4()),mt=new THREE.Matrix4();
let ribG=null;
function ribsGeo(){if(ribG)return ribG;const P=[],N=[],I=[];for(const r of DOG.ribs){const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(r.map(v=>new THREE.Vector3(...v))),8,.0046,4),n=P.length/3;
  P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);for(const i of g.index.array)I.push(i+n)}
 ribG=new THREE.BufferGeometry();ribG.setAttribute('position',new THREE.Float32BufferAttribute(P,3));ribG.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));ribG.setIndex(I);return ribG}
// клочья свалявшейся шерсти по хребту и груди
let tuftG=null;const tuftM=C(0x1d1712);
function tufts(){if(tuftG)return tuftG;const g=geo(DOG.parts.skin),B=g.attributes.position.array,Bn=g.attributes.normal.array,P=[],N=[],seen=[],v=new THREE.Vector3(),d=new THREE.Vector3(),u=new THREE.Vector3(),w=new THREE.Vector3();
 for(let i=0,j=0;i<B.length;i+=3,j+=3){if(dogW[j]||dogW[j+2]<250)continue;v.set(B[i],B[i+1],B[i+2]);const up=Bn[i+1]>.6&&v.z>-.36,chest=Bn[i+2]>.55&&v.z>.16&&v.y<.06;if(!(up||chest)||seen.some(q=>q.distanceTo(v)<.047))continue;seen.push(v.clone());
  const h=Math.abs(Math.sin(i*12.9898)*43758.5453)%1,len=.035+h*.04;d.set(Bn[i]+(h-.5)*.7,Bn[i+1]*.55-(chest?.8:0),Bn[i+2]*.4-(up?.9:0)).normalize();u.set(1,0,0).cross(d).normalize();w.crossVectors(d,u);
  const tip=v.clone().addScaledVector(d,len),base=[0,1,2].map(k=>v.clone().addScaledVector(u,Math.cos(k*2.094)*.012).addScaledVector(w,Math.sin(k*2.094)*.012));
  for(let k=0;k<3;k++)for(const q of[base[k],base[(k+1)%3],tip]){P.push(q.x,q.y,q.z);N.push(Bn[i],Bn[i+1],Bn[i+2])}}
 tuftG=new THREE.BufferGeometry();tuftG.setAttribute('position',new THREE.Float32BufferAttribute(P,3));tuftG.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));return tuftG}
// кожа на костях: t, a0, k0 … a3, k3
function dogSkin(t,bones){const base=geo(DOG.parts.skin),g=base.clone(),q=new THREE.Mesh(g,dogMat()),B=base.attributes.position.array,Bn=base.attributes.normal.array,P=g.attributes.position.array,N=g.attributes.normal.array;
 const off=bones.map(o=>{const v=new THREE.Vector3();for(let c=o;c&&c!==t;c=c.parent)v.add(c.position);return v});
 g.attributes.position.setUsage(THREE.DynamicDrawUsage);g.attributes.normal.setUsage(THREE.DynamicDrawUsage);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,-.1,0),1.1);
 q.onBeforeRender=()=>{mI.copy(t.matrixWorld).invert();for(let i=1;i<9;i++)mm[i].multiplyMatrices(mI,bones[i].matrixWorld).multiply(mt.makeTranslation(-off[i].x,-off[i].y,-off[i].z));
  for(let v=0,j=0,w=0;v<P.length;v+=3,w+=3){const a=dogW[w],b=dogW[w+1],s=dogW[w+2]/255;
   if(!a&&!b){P[v]=B[v];P[v+1]=B[v+1];P[v+2]=B[v+2];N[v]=Bn[v];N[v+1]=Bn[v+1];N[v+2]=Bn[v+2];continue}
   const x=B[v],y=B[v+1],z=B[v+2],nx=Bn[v],ny=Bn[v+1],nz=Bn[v+2];let X=0,Y=0,Z=0,U=0,V=0,W=0;
   for(let h=0;h<2;h++){const k=h?b:a,f=h?1-s:s;if(!f)continue;if(!k){X+=x*f;Y+=y*f;Z+=z*f;U+=nx*f;V+=ny*f;W+=nz*f;continue}const e=mm[k].elements;
    X+=(e[0]*x+e[4]*y+e[8]*z+e[12])*f;Y+=(e[1]*x+e[5]*y+e[9]*z+e[13])*f;Z+=(e[2]*x+e[6]*y+e[10]*z+e[14])*f;
    U+=(e[0]*nx+e[4]*ny+e[8]*nz)*f;V+=(e[1]*nx+e[5]*ny+e[9]*nz)*f;W+=(e[2]*nx+e[6]*ny+e[10]*nz)*f}
   P[v]=X;P[v+1]=Y;P[v+2]=Z;N[v]=U;N[v+1]=V;N[v+2]=W}
  g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true};
 q.userData.keep=true;return own(t,q)}
const fangG={};
function fangs(par,list,up){let g=fangG[up];if(!g){const P=[],N=[],v=new THREE.Object3D(),src=toothG.toNonIndexed(),n3=new THREE.Matrix3();
  for(const s of[-1,1])for(const[x,y,z,l]of list){v.position.set(s*x,y+(up?l*.3:-l*.3),z);v.rotation.set(up?0:Math.PI,0,0);v.scale.set(l*.16,l*.68,l*.16);v.updateMatrix();const q=src.clone().applyMatrix4(v.matrix);
   P.push(...q.attributes.position.array);N.push(...q.attributes.normal.array)}
  g=fangG[up]=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3))}
 own(par,new THREE.Mesh(g,toothM))}
function dogWear(m){const t=m.b.children.find(o=>o.isGroup);if(!t)return m;const gs=t.children.filter(o=>o.isGroup),head=gs[0],jaw=head?.children.find(o=>o.isGroup),tail=gs[1],legs=gs.slice(2,6);if(!jaw||legs.length<4)return m;
 strip(m.g);const p=DOG.piv,d=(o,a,b)=>o.position.set(a[0]-b[0],a[1]-b[1],a[2]-b[2]),P=DOG.parts,mat=dogMat(),bones=[t];
 t.position.set(0,p.body[1],p.body[2]);d(head,p.head,p.body);d(jaw,p.jaw,p.head);d(tail,p.tail,p.body);
 ['f0','f1','b0','b1'].forEach((n,i)=>{const a=legs[i],k=a.children.find(o=>o.isGroup);d(a,p[n+'u'],p.body);d(k,p[n+'k'],p[n+'u']);bones.push(a,k)});
 dogSkin(t,bones);part(head,P.head,mat);part(tail,P.tail,mat);
 // пасть всегда приоткрыта
 const mouth=new THREE.Group();mouth.rotation.x=-.03;own(jaw,mouth);part(mouth,P.jaw,mat);fangs(mouth,DOG.teeth.jaw,true);fangs(head,DOG.teeth.head,false);
 own(t,new THREE.Mesh(ribsGeo(),boneM));own(t,new THREE.Mesh(tufts(),tuftM));
 for(const[x,y,z]of DOG.eyes){const q=add(head,bead,dogEye,x,y,z,.0095,.0095,.012);q.userData.noflash=q.userData.keep=true}return m}
const dogMake=makeDog;makeDog=function(){return dogWear(dogMake())};if(KIND.dog)KIND.dog.make=makeDog;

// ---- паук ----
const SPD=D.cre.spider;
function spiderWear(m){const b=m.b,legs=b.children.filter(o=>o.isGroup);if(legs.length<8)return m;strip(b);const mt=skin(0xb8a6a0);
 part(b,SPD.parts.body,mt);legs.forEach((p,i)=>{p.position.set(SPD.legs[i][0],0,SPD.legs[i][2]);p.scale.set(1,1,1);part(p,SPD.parts['leg'+i],mt)});
 // красные глаза и метка на брюхе
 for(const[x,y,r]of[[.045,-.14,.028],[-.045,-.14,.028],[.1,-.13,.017],[-.1,-.13,.017]])lamp(b,0,x,y,.4,r).userData.foe=true;
 add(b,lump,glowM(0x9a0712),0,.515,-.33,.035,.012,.11,-.15).userData.foe=true;return m}
const spiderMake=makeSpider;makeSpider=function(s){return spiderWear(spiderMake(s))};if(KIND.spider)KIND.spider.make=()=>makeSpider(1);

// ---- муха: гнилой шершень ----
const WSP=D.cre.wasp;
const wingM=new THREE.MeshBasicMaterial({color:0x9a7a70,transparent:true,opacity:.42,depthWrite:false,side:THREE.DoubleSide});
if(KIND.fly){const make=KIND.fly.make;KIND.fly.make=function(){const m=make.apply(this,arguments),wings=m.b.children.filter(o=>o.isGroup);if(wings.length<2)return m;strip(m.b);
 part(m.b,WSP.parts.body,skin(0xe0d0c0));wings.forEach((p,i)=>{p.position.set(...WSP.wings[i]);const w=part(p,WSP.parts['wing'+i],wingM);w.userData.noflash=true;w.scale.set(1.55,1,1.15)});
 for(const e of WSP.eyes)lamp(m.b,0,e[0]*1.5,e[1],e[2]+.01,.04,.05,.04).userData.foe=true;add(m.b,spike,C(COL.bone),0,-.2,-.74,.028,.22,.028,-2.3).userData.foe=true;return m}}

// ---------- киборг «Страж»: туша в железе вместо машины из капсул ----------
if(KIND.boss){const make=KIND.boss.make;KIND.boss.make=function(){const m=make.apply(this,arguments),T=D.hum.troll,sk=T.sk,P=T.parts,mt=skin(0xa49ca4);
 const t=m.head.parent;if(!t||!m.legs||!m.arms)return m;
 // убираем капсулы, свечение и украшения боссов оставляем
 for(const o of[t,m.head,...m.arms,...m.legs,...m.legs.map(l=>l.userData.k)])for(const c of o.children.filter(c=>c.isMesh&&!c.userData.keep&&!c.userData.noflash))o.remove(c);
 const pants=PANTS(0x14161c,{cut:.5,off:.014});const at=(par,p,x,y,z,k)=>{for(const q of skinned(par,'boss'+p,geo(P[p]),mt,pants(p,sk))){q.scale.setScalar(k);q.position.set(x,y,z)}};
 const F=(par,g,c,...a)=>{const q=add(par,g,C(c),...a);q.userData.foe=true;return q},W=(par,g,c,...a)=>{const q=add(par,g,glowM(c),...a);q.userData.foe=q.userData.noflash=true;return q};
 const LK=3.7,TK=3.2,AK=3;
 m.legs.forEach((l,i)=>{const k=l.userData.k,s=i?1:-1;l.position.x=s*.72;at(l,'l'+i,0,0,0,1.2/sk.lt);at(k,'k'+i,0,0,0,LK);at(k,'f'+i,0,-sk.ls*LK,0,LK);
  F(k,box,COL.iron,0,-.62,.34,.55,1.05,.14,-.04,0,0);F(k,box,COL.rust,0,-.62,.42,.34,.8,.05,-.04);F(k,cyl,COL.iron,0,0,.05,.3,.95,.3,0,0,Math.PI/2);F(l,cyl,COL.steel,s*.34,-.6,-.2,.07,1.25,.07,0,0,s*.06);for(let n=0;n<3;n++)F(k,spike,COL.steel,(n-1)*.2,-.15,.46,.06,.28,.06,1.57)});
 at(t,'hips',0,0,0,TK);at(t,'chest',0,.06*TK,0,TK);
 // реактор в груди, рёбра-клети и трубы
 F(t,torus,COL.iron,0,1.3,.98,.46,.46,.9);F(t,cyl,COL.black,0,1.3,.88,.42,.14,.42,Math.PI/2);W(t,ball,0xff3018,0,1.3,.93,.3,.3,.14);W(t,ball,0xffc080,0,1.3,1.05,.12,.12,.06);for(const s of[-1,1]){for(let n=0;n<4;n++)F(t,tube('rib'+s+n,[[s*.42,1.62-n*.27,.95],[s*.82,1.7-n*.27,.82],[s*1.05,1.66-n*.27,.35]],.055),COL.iron);
  F(t,cyl,COL.iron,s*.55,1.75,-.95,.24,1.4,.24,.15);F(t,cyl,COL.rust,s*.55,2.55,-1.06,.3,.2,.3,.15);W(t,ball,0xff5020,s*.55,2.68,-1.08,.19,.07,.19);
  F(t,tube('pipe'+s,[[s*.3,1.1,.95],[s*.9,.7,.95],[s*1.15,.9,.1],[s*.6,1.6,-.95]],.085),COL.black);
  F(t,hemi,COL.iron,s*1.4,2.0,0,.62,.55,.66,0,0,-s*.55);F(t,hemi,COL.rust,s*1.44,2.04,0,.45,.5,.7,0,0,-s*.55);for(let n=0;n<4;n++)F(t,spike,COL.steel,s*(1.35+n*.14),2.6-n*.17,(n%2-.5)*.4,.09,.5,.09,0,0,-s*(.3+n*.22))}
 // голова в железной клетке
 at(m.head,'head',0,-.45,0,3.6);F(m.head,torus,COL.iron,0,.34,.02,.5,.52,.3,Math.PI/2);for(const s of[-1,-.34,.34,1])F(m.head,box,COL.iron,s*.3,.05,.5-Math.abs(s)*.1,.04,.5,.04);
 W(m.head,box,0xff2818,0,.16,.52,.4,.045,.03);F(m.head,cyl,COL.steel,.36,.75,-.1,.03,.7,.03,0,0,-.2);W(m.head,ball,0xff2818,.43,1.1,-.1,.06);
 // руки: живая плоть, на концах пушки
 m.arms.forEach((a,i)=>{const s=i?1:-1;a.position.set(s*1.55,1.75,0);at(a,'s'+i,0,0,0,AK);at(a,'e'+i,0,-sk.lu*AK,0,AK);
  const y=-sk.lu*AK-.45;F(a,taper,COL.iron,0,y-.2,.06,.4,1,.4,Math.PI);for(let n=0;n<3;n++)F(a,torus,COL.rust,0,y+.12-n*.3,.06,.36+n*.02,.36+n*.02,.5,Math.PI/2);
  for(let n=0;n<4;n++){const q=n*1.571+.78;F(a,cyl,COL.black,Math.sin(q)*.16,y-.95,.06+Math.cos(q)*.16,.09,.75,.09);W(a,cyl,0xff4020,Math.sin(q)*.16,y-1.34,.06+Math.cos(q)*.16,.055,.02,.055)}
  F(a,tube('feed'+i,[[s*.1,-.3,-.45],[s*.55,-1,-.6],[s*.42,y-.4,-.2]],.09),COL.black)});
 m.foeLook='boss';return m}}

// ---------- техника и наросты ----------
function droneGear(m){const b=m.b;strip(b,o=>o===m.x||o.isSprite);const rot=[];
 const F=(g,c,...a)=>{const q=add(b,g,C(c),...a);q.userData.foe=true;return q};
 F(lump,0x20242a,0,0,0,.26,.13,.34);F(box,0x2c3038,0,.08,-.03,.26,.08,.36);F(box,COL.rust,0,.13,-.08,.13,.04,.2);F(cyl,COL.black,0,-.08,.24,.09,.1,.09,Math.PI/2);
 {const q=add(b,ball,eyeMat,0,-.08,.3,.055);q.userData.foe=q.userData.noflash=true}
 for(const[x,z]of[[-1,-1],[1,-1],[-1,1],[1,1]]){F(box,COL.iron,x*.27,.01,z*.27,.46,.035,.055,0,-x*z*.785);F(cyl,COL.black,x*.45,.04,z*.45,.055,.1,.055);F(torus,COL.iron,x*.45,.09,z*.45,.27,.27,.14,Math.PI/2);
  const r=F(box,0x6a7078,x*.45,.11,z*.45,.28,.006,.035);r.scale.set(.5,.006,.035);r.userData.noflash=true;rot.push(r);F(spike,COL.wet,x*.45,-.05,z*.45,.02,.1,.02,Math.PI)}
 F(cyl,COL.iron,0,-.17,.14,.022,.3,.022,Math.PI/2);F(box,COL.black,0,-.14,-.02,.09,.07,.14);for(const s of[-1,1]){F(cyl,0x3a4a20,s*.12,-.14,-.08,.045,.17,.045,Math.PI/2);F(box,COL.iron,s*.17,-.14,.0,.02,.02,.4)}
 const anim=m.anim;m.anim=function(e,dt,v){anim.call(this,e,dt,v);rot.forEach((r,i)=>{r.rotation.y+=dt*(38+i*3);r.scale.x=.5})}}
wrap('drone',droneGear);
wrap('core',m=>{const b=m.b,F=(g,c,...a)=>{const q=add(b,g,C(c),...a);q.userData.foe=true;return q};
 for(let i=0;i<8;i++){const a=i*.785;F(tube('cab'+i,[[Math.cos(a)*.62,1.75+Math.sin(i*2)*.3,Math.sin(a)*.62],[Math.cos(a)*1.15,1.5,Math.sin(a)*1.15],[Math.cos(a)*1.25,.55,Math.sin(a)*1.25],[Math.cos(a)*1.9,.04,Math.sin(a)*1.9]],.075),i%3?0x14161a:0x6a1018)}
 for(const y of[.9,2.6])F(torus,COL.iron,0,y,0,.92,.92,.7,Math.PI/2);for(let i=0;i<22;i++){const a=i*2.4,y=.3+(i%7)*.45,s=.06+(i%4)*.03;F(lump,i%3?0x4a070d:0x2c0408,Math.cos(a)*.93,y,Math.sin(a)*.93,s,s*1.3,s)}
 for(let i=0;i<5;i++){const a=i*1.26;const q=add(b,bead,glowM(0xff3820),Math.cos(a)*1.02,.75+i*.42,Math.sin(a)*1.02,.055);q.userData.foe=q.userData.noflash=true}});
// пиявка: вместо красного шара — кольчатая тварь с присоской
wrap('leech',m=>{const red=[];m.g.traverse(c=>{if(c.isMesh&&c.material.color?.getHex()===0x9a1030)red.push(c)});for(const c of red)c.parent.remove(c);
 const g=new THREE.Group();g.position.set(0,.34,-.1);m.g.add(g);const F=(geo_,c,...a)=>{const q=add(g,geo_,C(c),...a);q.userData.foe=true;return q};
 for(let i=0;i<7;i++){const k=Math.sin((i+1)/8*Math.PI);F(lump,i%2?0x5a0814:0x3a040c,0,k*.06,.3-i*.1,.09+k*.09,.075+k*.075,.085);F(torus,0x1c0206,0,k*.06,.25-i*.1,.07+k*.08,.06+k*.065,.1)}
 F(torus,0x8a1824,0,0,.39,.08,.08,.3);for(let i=0;i<8;i++){const a=i*.785;F(spike,COL.bone,Math.cos(a)*.06,Math.sin(a)*.06,.41,.01,.07,.01,1.2,0,-a)}
 const anim=m.anim;let t=Math.random()*9;m.anim=function(e,dt,v){anim.call(this,e,dt,v);t+=dt;g.scale.z=1+Math.sin(t*7)*.14}});
// ---------- щит в руке ----------
const shieldGeos={};
const arc=(r,h,w)=>shieldGeos[[r,h,w]]||(shieldGeos[[r,h,w]]=new THREE.CylinderGeometry(r,r,h,12,1,true,-w/2,w));
function shieldMesh(k){const g=new THREE.Group(),R=.6;add(g,arc(R,.92,.95),C(0x222c38),0,0,-R);add(g,arc(R+.008,.14,.66),C(0x567890),0,.27,-R);
 for(const y of[-.46,.46])add(g,arc(R+.012,.035,.97),C(COL.iron),0,y,-R);add(g,arc(R+.01,.09,.95),C(COL.coat),0,.08,-R);add(g,arc(R+.014,.2,.16),C(COL.blood),.11,-.2,-R);add(g,arc(R+.016,.07,.3),C(COL.wet),.05,-.29,-R);
 for(const x of[-.22,.22])for(const y of[-.36,.38])add(g,bead,C(COL.steel),x,y,Math.cos(x/R)*R-R+.012,.018);
 add(g,cyl,C(COL.black),0,0,-.045,.02,.2,.02);for(const y of[-.09,.09])add(g,box,C(COL.black),0,y,-.022,.03,.03,.06);bake(g);g.scale.setScalar(k);return g}
const qT=new THREE.Quaternion(),vT=new V3_();
// щит висит на кисти и остаётся стоячим, куда бы ни двигалась рука
function holdShield(m){const j=m.j,hand=j.h1,s=shieldMesh(1);s.userData.riotShield=true;hand.add(s);s.traverse(o=>{o.userData.foe=true});
 const fit=()=>{qT.identity();for(let o=hand;o&&o!==m.g;o=o.parent)qT.premultiply(o.quaternion);s.quaternion.copy(qT).invert();s.position.set(-.1,-.04,.19).applyQuaternion(s.quaternion)};
 const anim=m.anim;m.anim=function(e,dt,v){anim.call(this,e,dt,v);j.s1.rotation.set(-.55,0,.08);j.e1.rotation.set(-.95,0,0);fit()};j.s1.rotation.x=-.55;j.e1.rotation.x=-.95;fit();return s}
wrap('riot',m=>{if(m.j)holdShield(m)});

// ---------- предметы вместо «кубиков» ----------
const bare=m=>{const dead=[];for(const o of[m.g,m.j.chest,m.j.hips,m.j.neck])for(const c of o.children)if(c.isMesh&&!c.userData.foe&&!c.material.map&&c.material!==shadowM&&c.material!==eyeMat&&c.geometry!==shadowG)dead.push(c);for(const c of dead)c.parent.remove(c)};
const rbox=(()=>{const g=new THREE.IcosahedronGeometry(1,2),p=g.attributes.position,f=v=>Math.sign(v)*Math.pow(Math.abs(v),.35)*.62;for(let i=0;i<p.count;i++)p.setXYZ(i,f(p.getX(i)),f(p.getY(i)),f(p.getZ(i)));g.computeVertexNormals();return g})();
const lump2=new THREE.IcosahedronGeometry(1,1);
const item=(par,build)=>{const g=new THREE.Group();build((geo_,c,...a)=>add(g,geo_,C(c),...a),(geo_,c,...a)=>{const q=add(g,geo_,glowM(c),...a);q.userData.noflash=true;return q},g);bake(g);for(const q of g.children){q.userData.foe=true;if(q.material.isMeshBasicMaterial)q.userData.noflash=true}for(const q of[...g.children])par.add(q)};
const strap=(F,key,pts,c=COL.leather,r=.018)=>F(tube(key,pts,r),c);
// ремень через плечо: спереди и сзади
const sash=(F,key,s)=>{strap(F,key+'f',[[s*.17,.5,.06],[s*.1,.38,.19],[-s*.02,.22,.21],[-s*.17,.02,.17]]);strap(F,key+'b',[[s*.17,.5,.06],[s*.1,.4,-.17],[-s*.04,.22,-.2],[-s*.17,.02,-.15]])};
wrap('bomber',m=>{if(!m.j)return;bare(m);item(m.j.chest,(F,W)=>{for(const s of[-1,1]){const x=s*.095;F(cyl,0x5a1210,x,.24,-.25,.085,.42,.085);F(hemi,0x5a1210,x,.45,-.25,.085,.075,.085);F(hemi,0x3a0c0a,x,.03,-.25,.085,.06,.085,Math.PI);F(torus,COL.coat,x,.3,-.25,.087,.087,.2,Math.PI/2);F(cyl,COL.iron,x,.545,-.25,.022,.06,.022);F(torus,COL.steel,x,.575,-.25,.035,.035,.1,Math.PI/2);sash(F,'bs'+s,s)}
   strap(F,'bhose',[[-.095,.56,-.25],[0,.64,-.22],[.095,.56,-.25]],COL.black,.016);
   for(let i=0;i<5;i++){const a=(i-2)*.3,x=Math.sin(a)*.21,z=Math.cos(a)*.205;F(cyl,i%2?0x8a1418:0x741014,x,.12,z,.032,.22,.032);F(cyl,COL.coat,x,.235,z,.012,.02,.012)}
   for(const y of[.06,.18])F(torus,COL.black,0,y,0,.232,.226,.14,Math.PI/2);F(taper,COL.iron,0,.3,.2,.055,.07,.04);W(bead,0xff3018,0,.305,.245,.022);
   strap(F,'bw1',[[-.12,.24,.19],[-.08,.34,.22],[-.02,.33,.22]],0x2050a0,.007);strap(F,'bw2',[[.12,.24,.19],[.09,.37,.21],[.02,.33,.22]],0xa08010,.007);strap(F,'bw3',[[.02,.31,.23],[.2,.42,.05],[.1,.55,-.2]],COL.black,.007)})});
const cross=(F,c,x,y,z,k,ry=0)=>{F(box,c,x,y,z,k,k*.32,.008,0,ry);F(box,c,x,y,z,k*.32,k,.008,0,ry)};
wrap('medic',m=>{if(!m.j)return;bare(m);for(const c of m.j.head.children.filter(c=>c.isMesh&&!c.userData.foe&&!c.userData.noflash&&!c.material.map&&c.material!==eyeMat))m.j.head.remove(c);
 item(m.j.head,F=>{F(arc(.112,.045,6.283),0xa8a89c,0,.15,0,1,1,1.08);cross(F,0xa01820,0,.152,.124,.036)});item(m.j.hips,F=>{const x=.23,z=.05,r=1.25,c=Math.cos(r),q=Math.sin(r),at=(geo_,col,dx,dy,dz,sx,sy,sz,rz=0)=>F(geo_,col,x+dx*c+dz*q,-.07+dy,z-dx*q+dz*c,sx,sy,sz,0,r,rz);
   at(rbox,0x2c3a22,0,0,0,.27,.19,.12);at(rbox,0x222e1a,0,.055,.008,.285,.085,.135);at(box,COL.leather,-.07,.02,.075,.022,.1,.012);at(box,COL.leather,.07,.02,.075,.022,.1,.012);at(box,COL.coat,0,-.02,.068,.09,.09,.008);
   at(box,0x1a9a48,0,-.02,.074,.066,.022,.006);at(box,0x1a9a48,0,-.02,.074,.022,.066,.006);at(torus,COL.black,0,.1,0,.05,.045,.05);for(let i=0;i<3;i++)at(lump,COL.blood,-.08+i*.06,-.07,.066,.02,.026,.008)});
  item(m.j.chest,F=>{sash(F,'med',1);for(let i=0;i<4;i++){const x=.1-i*.055,y=.33-i*.058,z=.215;F(cyl,0x9ab8b0,x,y,z,.016,.09,.016,0,0,-.8);F(cyl,i%2?0x2ac060:0x9a1820,x,y,z+.001,.018,.04,.018,0,0,-.8);F(cyl,COL.steel,x+.045,y+.043,z,.004,.045,.004,0,0,-.8);F(cyl,COL.iron,x-.038,y-.037,z,.02,.012,.02,0,0,-.8)}});
  item(m.j.s0,F=>{F(cyl,0xa8a89c,0,-.13,0,.082,.09,.082);cross(F,0x1a9a48,0,-.13,.084,.06);cross(F,0x1a9a48,-.084,-.13,0,.06,Math.PI/2)})});
const sackG=(()=>{const g=new THREE.IcosahedronGeometry(1,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.86+noise(x*2.6+5,y*2.6,z*2.6)*.34-Math.max(0,y)*.22;p.setXYZ(i,x*k,y<-.55?-.55+(y+.55)*.3:y*k,z*k)}g.computeVertexNormals();return g})();
wrap('thief',m=>{if(!m.j)return;bare(m);{const dead=m.j.head.children.filter(c=>c.isMesh&&!c.userData.foe&&!c.userData.noflash&&!c.material.map&&c.material!==eyeMat);for(const c of dead)m.j.head.remove(c)}
 item(m.j.head,F=>{F(hemi,0x17181c,0,.14,-.005,.125,.12,.138,-.1);F(torus,0x0e0f12,0,.145,-.005,.124,.134,.16,Math.PI/2-.1);F(arc(.116,.085,2.7),0x4a1210,0,.02,.012,1,1,1.12);F(cone_,0x4a1210,0,-.05,.118,.075,.08,.02,Math.PI)});item(m.j.chest,F=>{F(sackG,0x52401f,0,.2,-.36,.21,.26,.18,.15,0,.12);F(taper,0x52401f,.04,.49,-.31,.065,.12,.065,0,0,-.45);F(cone_,0x44341a,.085,.56,-.31,.085,.08,.085,Math.PI,0,-.45);F(torus,0x1c1006,.052,.512,-.31,.062,.062,.28,Math.PI/2,-.45);
   for(let i=0;i<7;i++)F(cyl,i%2?0xc89a18:0x9a7410,.07+Math.sin(i*2.3)*.04,.58+Math.cos(i*3.1)*.025,-.31+Math.sin(i*1.7)*.04,.026,.008,.026,Math.sin(i)*.9,0,Math.cos(i*2)*.9);
   sash(F,'th',1);sash(F,'th2',-1);F(box,0x2a1c0c,-.07,.15,-.53,.09,.08,.02,0,.25,.2);for(let i=0;i<4;i++)F(box,COL.black,-.11+i*.028,.195,-.54,.006,.022,.008,0,.25,.2)})});
const goldM=new THREE.MeshToonMaterial({color:0xd29c14,emissive:0x2a1a00,gradientMap:ramp,side:THREE.DoubleSide});
wrap('gold',m=>{if(!m.j)return;const dead=[];for(const o of[m.g,m.j.head,m.j.chest,m.j.hips,m.j.neck])for(const c of o.children)if(c.isMesh&&!c.userData.foe&&c.material!==shadowM&&c.material!==eyeMat&&!(c.geometry.type==='BufferGeometry'&&c.geometry.attributes.uv))dead.push(c);for(const c of dead)c.parent.remove(c);m.g.traverse(o=>{if(o.isMesh&&!o.userData.noflash&&o.material!==shadowM&&o.material!==eyeMat)o.material=goldM});
  item(m.j.head,(F,W)=>{F(cyl,0xffd438,0,.232,0,.108,.045,.112);for(let i=0;i<8;i++){const a=i*.785,x=Math.sin(a)*.105,z=Math.cos(a)*.108;F(cone_,0xffd438,x,.285,z,.022,.075,.022);W(bead,i%2?0xff2038:0x40c0ff,x*1.02,.234,z*1.02,.012)}});
  item(m.j.chest,F=>{for(let i=0;i<11;i++){const u=i/10-.5;F(torus,0xffe060,u*.26,.3+u*u*.7,.19-u*u*.12,.022,.028,.03,0,(i%2)*1.2,u*2)}F(cyl,0xffe060,0,.265,.2,.045,.012,.045,Math.PI/2)});
  item(m.j.hips,F=>{F(sackG,0x6a5320,.22,-.08,-.06,.12,.15,.11);F(torus,0x1c1006,.21,.05,-.06,.045,.045,.25,Math.PI/2);for(let i=0;i<6;i++)F(cyl,0xffd438,.21+Math.sin(i*2.1)*.04,.085+(i%3)*.015,-.06+Math.cos(i*2.1)*.04,.03,.009,.03,Math.sin(i),0,Math.cos(i*1.6))})});
wrap('voice',m=>{if(!m.j)return;bare(m);item(m.j.neck,F=>{F(torus,0x8a0c14,0,.04,0,.068,.072,.14,Math.PI/2);for(let i=0;i<5;i++)F(cone_,0x6a0610,(i-2)*.024,-.01-(i%2)*.012,.07,.012,.06+(i%2)*.03,.008,Math.PI)})});
// щитоносец: тело ОМОНа и настоящий щит, который идёт за рукой, пока его не сбили
wrap('shield',(m)=>{if(!m.j)return;city(m,'riot');arm(m,'riot');const s=m.x,j=m.j;if(!s)return;for(const c of[...s.children])s.remove(c);const q=shieldMesh(1.35);q.position.set(0,1,.55);q.traverse(o=>{o.userData.foe=true});s.add(q);
 const anim=m.anim;m.anim=function(e,dt,v){anim.call(this,e,dt,v);if(s.rotation.z)return;j.s1.rotation.set(-1.05,0,-.22);j.e1.rotation.set(-.5,0,0);j.h1.getWorldPosition(vT);m.g.worldToLocal(vT);s.position.set(vT.x*.35,vT.y-1,vT.z-.38)}});

// ---------- турель: тренога, поворотная голова, два ствола ----------
wrap('turret',m=>{const t=m.b.children.find(o=>o.isGroup);if(!t)return;const dead=[];for(const o of[m.b,t])for(const c of o.children)if(c.isMesh&&c.material!==shadowM)dead.push(c);for(const c of dead)c.parent.remove(c);
 item(m.b,F=>{for(let i=0;i<3;i++){const a=i*2.094+.5,x=Math.sin(a),z=Math.cos(a);strap(F,'tl'+i,[[x*.05,.8,z*.05],[x*.3,.56,z*.3],[x*.56,.05,z*.56]],0x2a3026,.04);strap(F,'tb'+i,[[x*.34,.45,z*.34],[x*.16,.3,z*.16],[0,.34,0]],COL.iron,.016);
     F(cyl,COL.black,x*.57,.03,z*.57,.085,.045,.085);F(spike,COL.steel,x*.64,.03,z*.64,.015,.09,.015,Math.cos(a)*2,0,-Math.sin(a)*2)}
   F(cyl,0x2a3026,0,.55,0,.045,.6,.045);F(cyl,COL.iron,0,.82,0,.1,.09,.1);F(torus,COL.black,0,.875,0,.1,.1,.5,Math.PI/2)});
 item(t,(F,W)=>{F(cyl,0x3a422e,0,.02,-.02,.19,.34,.19,Math.PI/2);F(hemi,0x3a422e,0,.02,-.19,.19,.11,.19,-Math.PI/2);F(taper,0x2a3022,0,.02,.19,.19,.08,.19,Math.PI/2);
   for(const s of[-1,1]){const x=s*.085;F(cyl,COL.black,x,.03,.34,.052,.3,.052,Math.PI/2);for(let i=0;i<5;i++)F(torus,COL.iron,x,.03,.22+i*.06,.053,.053,.09);F(cyl,COL.iron,x,.03,.62,.027,.34,.027,Math.PI/2);F(cyl,COL.black,x,.03,.8,.04,.07,.04,Math.PI/2);
     F(arc(.3,.3,1),0x4a5238,s*.3,.02,-.02,1,1,1,0,s*.75,0);F(cyl,COL.steel,s*.2,0,.02,.04,.07,.04,0,0,Math.PI/2)}
   F(cyl,0x4a3a14,.26,-.05,-.1,.11,.13,.11,0,0,Math.PI/2);for(let i=0;i<8;i++)F(cyl,0xb89030,.25-i*.012,.07+Math.sin(i*.45)*.06,-.02+i*.012,.014,.07,.014,0,0,1.2);
   F(box,COL.black,0,.22,.02,.1,.08,.15);W(cyl,0xff7020,0,.22,.1,.032,.012,.032,Math.PI/2);strap(F,'ant',[[-.1,.15,-.15],[-.13,.35,-.2],[-.14,.56,-.27]],COL.black,.008);W(bead,0xff3020,-.14,.57,-.275,.018);strap(F,'cab',[[0,-.1,-.15],[.1,-.25,-.3],[.05,-.4,-.14]],COL.black,.022)})});
window.FOEMODELS={wear,LOOK,geo,skin,noise};
})();
