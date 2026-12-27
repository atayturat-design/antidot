// Мир: материалы, небо, постройка уровней и декораций, столкновения, лучи.
const V3=THREE.Vector3,rnd=(a=1,b=0)=>b+Math.random()*(a-b),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
let seed=5;const sr=()=>(seed=seed*16807%2147483647)/2147483647;
const L={x:16,z0:-60,z1:60}; // границы текущего уровня
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(62,1,.1,400);
scene.fog=new THREE.FogExp2(0xffffff,.03);
const hemi=new THREE.HemisphereLight(0xffffff,0x444444,.7),sun=new THREE.DirectionalLight(0xffffff,.7);
sun.position.set(-30,40,-60);scene.add(hemi,sun);

// контровой свет: край фигуры подсвечен цветом тумана
const rim={value:new THREE.Color(1,1,1)};
// свет фигур и предметов: погасшие и далёкие лампы пропускаются целиком (раньше считались на каждом пикселе),
// от горящих — мягкий широкий блик и узкий «влажный» (степени считаются умножением, это дешевле pow)
{const C=THREE.ShaderChunk,k='lights_toon_pars_fragment',at='reflectedLight.directDiffuse += irradiance * BRDF_Diffuse_Lambert( material.diffuseColor );',top='vec3 irradiance = getGradientIrradiance( geometry.normal, directLight.direction ) * directLight.color;';
 if(C[k]?.includes(at)&&C[k].includes(top))C[k]=C[k].replace(top,'if(!directLight.visible)return;\n'+top).replace(at,at+`
 {float nl=dot(geometry.normal,directLight.direction);if(nl>0.){
  float nh=saturate(dot(geometry.normal,normalize(directLight.direction+geometry.viewDir))),lum=dot(material.diffuseColor,vec3(.333));
  float h2=nh*nh,h4=h2*h2,h8=h4*h4,h16=h8*h8,h32=h16*h16;
  reflectedLight.directSpecular+=directLight.color*saturate(nl)*(h32*h8*h4*h2*(.085+lum*.34)+h8*nh*(.016+lum*.07));}}`)}
const ramp=(()=>{const c=document.createElement('canvas');c.width=64;c.height=1;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,64,0);
 // мягкий переход света в тень вместо четырёх ступеней
 for(const[p,k]of[[0,'#5c5c5c'],[.24,'#6e6e6e'],[.44,'#949494'],[.58,'#c4c4c4'],[.74,'#e8e8e8'],[1,'#ffffff']])g.addColorStop(p,k);x.fillStyle=g;x.fillRect(0,0,64,1);
 const t=new THREE.CanvasTexture(c);t.minFilter=t.magFilter=THREE.LinearFilter;t.generateMipmaps=false;return t})();
function mat(c,k=.12,o={}){const m=new THREE.MeshToonMaterial({gradientMap:ramp,color:c,...o});if(k)m.onBeforeCompile=s=>{s.uniforms.rimC=rim;s.fragmentShader='uniform vec3 rimC;\n'+s.fragmentShader.replace('#include <fog_fragment>',`float rk=pow(1.-saturate(dot(normalize(vViewPosition),normal)),2.6)*(.45+.55*normal.y);gl_FragColor.rgb+=rimC*max(rk,0.)*${k.toFixed(2)};\n#include <fog_fragment>`)};m.customProgramCacheKey=()=>'r'+k;return m}
const F=.75,M={
 ground:mat(0,0),path:mat(0,0),trunk:mat(0x0a0c0e),leaf:mat(0x0c0f10),rock:mat(0x0d1012,.2),wall:mat(0x0c0e10,.06),wood:mat(0x101214,.06),metal:mat(0x0b0d10,.3),glass:mat(0x33454c,.8),barrel:mat(0x141012,.3),
 skin:mat(0x0b0a0b,F),shirt:mat(0x08090b,F),pants:mat(0x07080a,F),boot:mat(0x050607,.4),band:mat(0xd01f2c,.2),gun:mat(0x050607,.6),hair:mat(0x060506,F),dress:mat(0x0c0b0e,F),
 zskin:mat(0x08090b,.5),zcloth:mat(0x07080a,.4),spider:mat(0x07070a,.6),spider2:mat(0x050508,.6),wing:mat(0x20262a,0,{side:THREE.DoubleSide,transparent:true,opacity:.7}),fly:mat(0x08080a,.6),
 robo:mat(0x07080a,.6),robo2:mat(0x050608,.4),white:mat(0xffffff,0),red:mat(0xff3b30,0),room:mat(0x7d5b3e,0),floor:mat(0x3a281c,0)};
const winMat=new THREE.MeshBasicMaterial({color:0xffd98a});
const eyeMat=new THREE.MeshBasicMaterial({fog:false}),hitMat=new THREE.MeshBasicMaterial({color:0xffffff}),shotMat=new THREE.MeshBasicMaterial({color:0xfff6c8,fog:false}),ballMat=new THREE.MeshBasicMaterial({color:0xff5040,fog:false});
//  цвета: туман, небо, луна/солнце, земля, глаза; густота тумана
const TH={
 forest:{c:[0x6f9f92,0x102a30,0xf0fae0,0x3e5f56,0xff2a1c],d:.03},
 city:{c:[0xbc8650,0x2e1a10,0xfff0c8,0x6b4a26,0xff2a1c],d:.026},
 hospital:{c:[0x9c8cd0,0x20183c,0xf0e6ff,0x453a70,0xb8ff4a],d:.034},
 lab:{c:[0xc8543c,0x2a0814,0xffe0a8,0x69261f,0xffffff],d:.027},
 home:{c:[0x5c7ab8,0x0c1434,0xffe9d0,0x33466e,0xff2a1c],d:.028},
 dawn:{c:[0xffb27c,0x5b7fc0,0xfff6d8,0x8a5a44,0xff2a1c],d:.02},
 cabin:{c:[0x7fa6b8,0x1c3044,0xf0fae0,0x2c3f44,0xff2a1c],d:.012},
 cabinDawn:{c:[0xffbe8c,0x6f8cc4,0xfff6d8,0x5a3a30,0xff2a1c],d:.012},
 labroom:{c:[0x4fae96,0x0c2a28,0xd8fff0,0x1c4a42,0xff2a1c],d:.05}};
let theme='forest';

const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const glow=(s,o={})=>{const p=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending,...o}));p.scale.setScalar(s);return p};

const domeGeo=new THREE.SphereGeometry(200,24,16);domeGeo.setAttribute('color',new THREE.BufferAttribute(new Float32Array(domeGeo.attributes.position.count*3),3));
const dome=new THREE.Mesh(domeGeo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false}));dome.renderOrder=-3;scene.add(dome);
const moon=new THREE.Mesh(new THREE.CircleGeometry(20,48),new THREE.MeshBasicMaterial({fog:false,depthWrite:false}));moon.renderOrder=-1;
const halo=glow(110,{opacity:.55});halo.renderOrder=-2;const skyG=new THREE.Group();skyG.add(moon,halo);scene.add(skyG);
moon.position.set(-50,44,-150);moon.lookAt(0,0,0);halo.position.copy(moon.position);

const mists=[];const _ca=new THREE.Color(),_cb=new THREE.Color(),_cc=new THREE.Color();
function applyTheme(name,to,k=0){theme=name;const A=TH[name],B=TH[to||name],mix=(i,t)=>t.setHex(A.c[i]).lerp(_cc.setHex(B.c[i]),k);
 mix(0,scene.fog.color);scene.fog.density=lerp(A.d,B.d,k);mix(3,M.ground.color);mix(0,M.path.color).lerp(M.ground.color,.62);mix(4,eyeMat.color);mix(2,moon.material.color);halo.material.color.copy(moon.material.color);
 mix(0,_ca);mix(1,_cb);rim.value.copy(_ca).lerp(moon.material.color,.3);
 const p=domeGeo.attributes.position,q=domeGeo.attributes.color;for(let i=0;i<p.count;i++){_cc.copy(_ca).lerp(_cb,clamp((p.getY(i)-8)/150,0,1));q.setXYZ(i,_cc.r,_cc.g,_cc.b)}q.needsUpdate=true;
 for(const m of mists)m.material.color.copy(scene.fog.color);hemi.intensity=.9;sun.intensity=.45}
// склейка геометрий, чтобы лес рисовался за несколько вызовов
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler();
const place=(g,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>{g=g.index?g.toNonIndexed():g.clone();g.applyMatrix4(_m.compose(new V3(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz,'YXZ')),new V3(sx,sy,sz)));return g};
function merge(list){let n=0;for(const g of list)n+=g.attributes.position.count;const p=new Float32Array(n*3),q=new Float32Array(n*3);let o=0;for(const g of list){p.set(g.attributes.position.array,o);q.set(g.attributes.normal.array,o);o+=g.attributes.position.array.length}const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(p,3));r.setAttribute('normal',new THREE.BufferAttribute(q,3));return r}

const SOL=[]; // препятствия: {x,z,r,top} или {x,z,hx,hz,top}
let G={},levelG=new THREE.Group(),barrels=[];scene.add(levelG);
// детали складываются в куски по 45 м, чтобы не рисовать то, что за спиной
const put=(k,g)=>{const c=k+'|'+Math.floor(g.attributes.position.array[2]/45);(G[c]=G[c]||[]).push(g)};
function begin(b){levelG.traverse(o=>{if(o.isMesh&&o.userData.own)o.geometry.dispose()});scene.remove(levelG);levelG=new THREE.Group();scene.add(levelG);G={};SOL.length=0;barrels=[];Object.assign(L,b)}
function finish(into=levelG){for(const c in G){const k=c.split('|')[0],m=new THREE.Mesh(merge(G[c]),k==='win'?winMat:M[k]);m.userData.own=true;m.matrixAutoUpdate=false;into.add(m)}G={}}
const cone=new THREE.CylinderGeometry(.55,1,1,9,1),limb=new THREE.CylinderGeometry(.25,1,1,6,1),blob=new THREE.IcosahedronGeometry(1,1),cube=new THREE.BoxGeometry(1,1,1);
function tree(x,z,s,solid=true){const h=(9+sr()*6)*s,r=.38*s,a=sr()*6;put('trunk',place(cone,x,h/2,z,(sr()-.5)*.1,a,(sr()-.5)*.1,r,h,r));
 for(let i=0;i<3;i++)put('trunk',place(cone,x+Math.cos(a+i*2.1)*r*1.1,.25,z+Math.sin(a+i*2.1)*r*1.1,0,0,0,r*.6,.8,r*.6));
 for(let i=0;i<5;i++){const y=h*(.4+i*.13),b=a+i*2.4,l=(2.6-i*.25)*s,t=.95;put('trunk',place(limb,x+Math.sin(b)*Math.sin(t)*l/2,y+Math.cos(t)*l/2,z+Math.cos(b)*Math.sin(t)*l/2,t,b,0,.12*s,l,.12*s));
  if(i>1)put('leaf',place(blob,x+Math.sin(b)*l*.8,y+l*.65,z+Math.cos(b)*l*.8,sr(),sr(),0,1.5*s,.9*s,1.5*s))}
 if(solid)SOL.push({x,z,r:r*1.05,top:99})}
function rock(x,z,s){put('rock',place(blob,x,s*.18,z,sr()*.4,sr()*6,sr()*.4,s,s*.55,s*.9));SOL.push({x,z,r:s*.85,top:s*.7})}
function wall(x,z,w,d,h){put('wall',place(cube,x,h/2,z,0,0,0,w,h,d));SOL.push({x,z,hx:w/2,hz:d/2,top:h});const n=w>d;for(let i=0;i<3;i++)put('wall',place(cube,x+(n?(i-1)*w*.3:0),h+.15+i*.08,z+(n?0:(i-1)*d*.3),0,0,0,n?w*.22:d&&w,.4+i*.2,n?d:d*.22))}
function crate(x,z,s=1.1){put('wood',place(cube,x,s/2,z,0,0,0,s,s,s));for(const k of[-1,1])put('wood',place(cube,x,s/2+k*s*.44,z,0,0,0,s*1.07,s*.12,s*1.07));SOL.push({x,z,hx:s/2,hz:s/2,top:s})}
// препятствия разложены по клеткам: при постройке города free() зовётся сотни тысяч раз
const FG={c:new Map,n:0,last:null};
const clear1=(o,x,z,r)=>o.hx?Math.abs(x-o.x)>o.hx+r||Math.abs(z-o.z)>o.hz+r:(x-o.x)*(x-o.x)+(z-o.z)*(z-o.z)>(o.r+r)*(o.r+r);
function free(x,z,r){if(FG.n>SOL.length||FG.n&&SOL[FG.n-1]!==FG.last){FG.c.clear();FG.n=0}
 for(;FG.n<SOL.length;FG.n++){const o=FG.last=SOL[FG.n],hx=o.hx||o.r,hz=o.hx?o.hz:o.r;for(let i=Math.floor((o.x-hx)/8);i<=Math.floor((o.x+hx)/8);i++)for(let j=Math.floor((o.z-hz)/8);j<=Math.floor((o.z+hz)/8);j++){const k=i*4096+j;let l=FG.c.get(k);if(!l)FG.c.set(k,l=[]);l.push(o)}}
 for(let i=Math.floor((x-r)/8);i<=Math.floor((x+r)/8);i++)for(let j=Math.floor((z-r)/8);j<=Math.floor((z+r)/8);j++){const l=FG.c.get(i*4096+j);if(l)for(let q=0;q<l.length;q++)if(!clear1(l[q],x,z,r))return false}
 return true}
const box=(k,x,y,z,w,h,d,ry=0,rx=0,rz=0)=>put(k,place(cube,x,y,z,rx,ry,rz,w,h,d));
const cyl=new THREE.CylinderGeometry(1,1,1,14,1),sph=new THREE.SphereGeometry(1,14,9),roof=new THREE.CylinderGeometry(.001,1,1,4,1).rotateY(Math.PI/4);
const solid=(x,z,hx,hz,top=99)=>SOL.push({x,z,hx,hz,top});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(500,500).rotateX(-Math.PI/2),M.ground);scene.add(ground);
const motes=(()=>{const n=90,p=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=rnd(22,-22);p[i*3+1]=rnd(6,.3);p[i*3+2]=rnd(22,-22)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));const m=new THREE.Points(g,new THREE.PointsMaterial({size:.13,map:glowTex,transparent:true,depthWrite:false,opacity:.8}));m.frustumCulled=false;scene.add(m);return m})();
for(let i=0;i<9;i++){const m=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,transparent:true,opacity:.2,depthWrite:false,fog:false}));m.scale.set(rnd(34,20),rnd(6,3.5),1);m.userData.o=[rnd(26,-26),rnd(2,.6),rnd(-6,-34),rnd(.5,.15)];scene.add(m);mists.push(m)}
// дождь: отрезки вокруг камеры
const rain=(()=>{const n=420,p=new Float32Array(n*6);for(let i=0;i<n;i++){const x=rnd(12,-12),y=rnd(12),z=rnd(12,-12);p.set([x,y,z,x-.06,y+.5,z],i*6)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));const m=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.28,fog:false}));m.frustumCulled=false;m.visible=false;scene.add(m);return m})();
function weather(dt){const c=camera.position,t=performance.now()/1000;motes.position.set(c.x,Math.sin(t*.4)*.4,c.z);for(const m of mists){const o=m.userData.o;m.position.set(c.x+((o[0]+t*o[3]*2+40)%80)-40,o[1],c.z+o[2]);m.material.opacity=.2*Math.min(1,Math.max(0,(Math.hypot(m.position.x-c.x,o[2])-10)/10))}
 if(rain.visible){const a=rain.geometry.attributes.position,p=a.array;for(let i=0;i<p.length;i+=6){p[i+1]-=dt*17;if(p[i+1]<-6)p[i+1]+=14;p[i+4]=p[i+1]+.5}a.needsUpdate=true;rain.position.copy(c)}}

function barrel(x,z){const g=new THREE.Group(),b=new THREE.Mesh(cyl,M.barrel);b.scale.set(.42,1.15,.42);b.position.y=.58;const r=new THREE.Mesh(cyl,eyeMat);r.scale.set(.44,.14,.44);r.position.y=.75;g.add(b,r);g.position.set(x,0,z);levelG.add(g);const o={x,z,r:.45,top:1.15,g,on:true,barrel:true};SOL.push(o);barrels.push(o)}
function lampGlow(x,y,z,s,c=0xffc070,o=.7){const l=glow(s,{color:c,opacity:o});l.position.set(x,y,z);levelG.add(l);return l}
function grass(n,x,z0,z1,skip){const g=new THREE.ConeGeometry(.045,1,3,1).translate(0,.5,0),im=new THREE.InstancedMesh(g,M.leaf,n),o=new THREE.Object3D();for(let i=0;i<n;i++){let a,b,t=0;do{a=(sr()-.5)*2*x;b=z0+sr()*(z1-z0)}while(skip&&skip(a,b)&&t++<5);o.position.set(a,0,b);o.rotation.set((sr()-.5)*.7,sr()*6,(sr()-.5)*.7);o.scale.set(1,.16+sr()*.36,1);o.updateMatrix();im.setMatrixAt(i,o.matrix)}im.frustumCulled=false;levelG.add(im)}
const cabG=new THREE.CylinderGeometry(.42,.72,1,4,1).rotateY(Math.PI/4);
// машина; ry — поворот, ok — целая
function car(k,x,z,ry=0,solidOn=true,big=1){const c=Math.cos(ry),s=Math.sin(ry),P=(a,b)=>[x+a*c+b*s,z-a*s+b*c],b2=(m,a,y,b,w,h,d)=>{const q=P(a*big,b*big);box(m,q[0],y*big,q[1],w*big,h*big,d*big,ry)};
 if(window.CITY){CITY.car(k,x,z,ry,big);if(solidOn){const n=Math.abs(s)>.7;solid(x,z,(n?2.1:1)*big,(n?1:2.1)*big,1.15*big)}return}
 b2(k,0,.62,0,1.8,.5,4.2);b2(k,0,.95,.1,1.7,.25,3.9);{const q=P(0,-.25*big);put(k,place(cabG,q[0],1.36*big,q[1],0,ry,0,1.12*big,.66*big,1.75*big));for(const a of[-1,1]){const w=P(a*.64,-.25);box('glass',w[0],1.36*big,w[1],.03*big,.36*big,1.35*big,ry,0,a*.3)}const w1=P(0,.72),w2=P(0,-1.22);box('glass',w1[0],1.36*big,w1[1],1.1*big,.4*big,.03*big,ry,-.62);box('glass',w2[0],1.36*big,w2[1],1.1*big,.4*big,.03*big,ry,.62)}b2(k,0,.5,2.1,1.85,.25,.2);b2(k,0,.5,-2.1,1.85,.25,.2);
 for(const a of[-.85,.85])for(const b of[-1.35,1.35]){const q=P(a*big,b*big);put(k,place(cyl,q[0],.36*big,q[1],0,ry,Math.PI/2,.38*big,.26*big,.38*big))}
 if(solidOn){const n=Math.abs(s)>.7;solid(x,z,(n?2.1:1)*big,(n?1:2.1)*big,1.15*big)}}
// дом с горящим окном; дверь смотрит на +z
function house(x,z,D=1){const Z=v=>z+v*D;box('wall',x,1.5,z,7,3,5);put('wood',place(roof,x,4.2,z,0,0,0,5.6,2.6,4.4));box('wood',x+2,4.6,z,.7,2.4,.7);box('wood',x,.1,Z(3.2),7,.2,1.6);for(const a of[-3.3,3.3])box('wood',x+a,1.5,Z(3.8),.16,3,.16);box('wood',x,3,Z(3.3),7.4,.14,1.8,0,.12*D);
 box('win',x-1.7,1.7,Z(2.52),1.4,1,.06);box('wood',x-1.7,1.7,Z(2.56),.08,1,.06);box('wood',x-1.7,1.7,Z(2.56),1.4,.08,.06);box('wood',x+1.3,1.15,Z(2.53),1.1,2.1,.08);solid(x,z,3.5,2.5);lampGlow(x-1.7,1.7,Z(2.8),5);lampGlow(x+1.3,2.6,Z(3.4),2)}
function lamp(x,z,lit){put('metal',place(cyl,x,2.6,z,0,0,0,.07,5.2,.07));const k=x>0?-1:1;box('metal',x+k*.7,5.15,z,1.5,.08,.08);box('metal',x+k*1.4,5.08,z,.5,.12,.22);if(lit){lampGlow(x+k*1.4,4.95,z,4.5);const c=new THREE.Mesh(new THREE.ConeGeometry(2,5,16,1,true),shaftMat);c.position.set(x+k*1.4,2.5,z);levelG.add(c)}SOL.push({x,z,r:.15,top:99})}
const shaftMat=new THREE.MeshBasicMaterial({color:0xffd9a0,transparent:true,opacity:.09,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,fog:false});
function building(x,z,w,d,h,side){box('wall',x,h/2,z,w,h,d);box('wall',x,h+.3,z,w*.4,.8,d*.4);const f=x-side*(w/2+.03);for(let y=2.6;y<h-1.5;y+=2.5)for(let a=-d/2+1.3;a<d/2-.8;a+=2){if(sr()<.2)box('win',f,y,z+a,.06,1.2,.9);else box('wood',f,y,z+a,.08,1.3,1)}solid(x,z,w/2,d/2)}

// ---- уровни ----
const road=z=>Math.sin(z*.055)*6;
function ribbon(f,z0,z1,w){const p=[];for(let z=z0;z<z1;z+=2){const a=f(z),b=f(z+2),e=z+2,y=.02;p.push(a-w,y,z,b-w,y,e,a+w,y,z,a+w,y,z,b-w,y,e,b+w,y,e)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p),3));g.computeVertexNormals();const m=new THREE.Mesh(g,M.path);m.userData.own=true;levelG.add(m)}
function buildForest(o){seed=o.seed;begin({x:26,z0:o.z0,z1:o.z1});const len=o.z1-o.z0;ribbon(road,o.z0-30,o.z1+30,1.7);
 if(o.house)house(...o.house);if(o.car)car('metal',o.car[0],o.car[1],.25);
 for(const w of o.wrecks||[])car('metal',...w);for(const b of o.barrels||[])barrel(...b);for(const w of o.walls||[])wall(...w);for(const c of o.crates||[])crate(...c);for(const r of o.rocks||[])rock(...r);
 const keep=o.keep||[];for(let i=0,n=0;i<2600&&n<len*.52;i++){const x=(sr()-.5)*51,z=o.z0+sr()*len;if(Math.abs(x-road(z))>3&&free(x,z,2.2)&&keep.every(k=>Math.hypot(x-k[0],z-k[1])>k[2])){tree(x,z,.75+sr()*.5);n++}}
 for(let z=o.z0-12;z<o.z1+12;z+=2.6)for(const s of[-1,1]){tree(s*(27.5+sr()*3),z+sr(),1+sr()*.5,false);if(sr()<.7)tree(s*(33+sr()*12),z+sr()*2,1.1+sr()*.6,false)}
 for(let x=-25;x<26;x+=3){tree(x+sr(),o.z1+(o.house&&o.house[1]>0?14:3)+sr()*6,1+sr()*.5,false);tree(x+sr(),o.z0-(o.house&&o.house[1]<0?14:3)-sr()*6,1+sr()*.5,false)}
 grass(Math.min(3600,len*24),28,o.z0-6,o.z1+6,(x,z)=>Math.abs(x-road(z))<1.7);finish()}
function buildCity(){seed=77;begin({x:12.5,z0:-76,z1:62});ribbon(()=>0,-90,90,7);
 for(const s of[-1,1])for(let z=70;z>-96;){const d=9+sr()*6;building(s*(13+5),z-d/2,10,d,8+sr()*22,s);z-=d+(sr()<.25?3:.2)}
 for(const[x,z,r]of[[3,46,.4],[-4,34,1.9],[5,22,-.3],[-6,12,.1],[4,-4,2.7],[-3,-48,.8],[6,-58,.2],[-8,-22,1.57]])car('metal',x,z,r);car('metal',-2,2,1.57,true,1.45);
 for(const w of[[-8,26,6,.7,1.3],[8,14,7,.7,1.3],[0,-14,5,.7,1.2],[-9,-36,5,.7,1.3],[9,-42,5,.7,1.3],[0,-66,6,.7,1.2]])wall(...w);
 for(const[x,z]of[[7,40],[-7,8],[2,-10],[9,-30],[-6,-56],[8,-20]])barrel(x,z);for(const[x,z]of[[9,34],[10,33],[-10,-2],[5,-32],[-6,-26],[10,-64]])crate(x,z);
 for(let z=54,i=0;z>-74;z-=16,i++)lamp(i%2?9.5:-9.5,z,i%3!==1);
 // блокпост с антенной
 for(let i=0;i<9;i++){const y=i*1.6;for(const a of[-1,1])for(const b of[-1,1])box('metal',a*(1.1-i*.1),y+.8,-27+b*(1.1-i*.1),.09,1.7,.09);box('metal',0,y+1.6,-27,2.2-i*.2,.07,.07);box('metal',0,y+1.6,-27,.07,.07,2.2-i*.2);box('metal',0,y+.8,-27+1.1-i*.1,.05,2.2,.05,0,0,.85)}solid(0,-27,1.1,1.1);levelG.userData.beacon=lampGlow(0,14.8,-27,5,0xff4030,1);box('wood',2.4,.5,-26,1.4,1,.8);solid(2.4,-26,.7,.4,1);lampGlow(2.4,1.3,-26,1.8,0x9affc0);
 // больница в конце улицы
 box('wall',0,9,-88,26,18,8);for(let y=4;y<17;y+=2.6)for(let x=-11;x<12;x+=2.2)if(sr()<.3)box('win',x,y,-83.95,1.1,1.3,.06);box('win',0,14.5,-83.9,.8,3,.1);box('win',0,14.5,-83.9,3,.8,.1);lampGlow(0,14.5,-83,9,0xffd98a,.6);box('wood',0,1.6,-83.9,4,3.2,.2);lampGlow(0,2,-83,5);solid(0,-88,13,8);
 grass(40,12,-76,62);finish()}
function buildHospital(){seed=31;begin({x:21,z0:-44,z1:38});ribbon(()=>0,-44,38,20.5);
 for(const s of[-1,1])for(let z=36;z>-46;z-=8){box('wall',s*22,3.2,z,1,6.4+sr()*3,8);if(sr()<.5)box('win',s*21.45,3.6,z,.06,1.6,1.2)}for(let x=-20;x<21;x+=6){box('wall',x,3,40,6,6+sr()*3,1);if(Math.abs(x)>3)box('wall',x,4,-46,6,8,1)}
 for(const w of[[-12,24,18,.7,3.4],[13,24,16,.7,3.4],[-6,12,.7,14,3.4],[8,10,.7,10,3.2],[14.5,5,13,.7,3.4],[-15,5,11,.7,3],[0,-2,9,.7,1.2],[-12,-8,.7,10,3.4],[11,-8,.7,12,3.4],[-16,-14,9,.7,3.2],[4,-17,9,.7,3.4],[16,-20,9,.7,1.2],[-6,-24,.7,7,2.6]])wall(...w);
 for(const[x,z]of[[-10,18],[-14,19],[-17,12],[13,18],[17,12],[-16,-4],[16,0],[5,-10],[-3,-12],[17,-13]]){box('metal',x,.55,z,.95,.12,2.1);box('metal',x,.9,z-1,.95,.7,.06);box('metal',x,.7,z,.8,.16,1.9);for(const a of[-.4,.4])for(const b of[-.9,.9])box('metal',x+a,.27,z+b,.05,.55,.05);solid(x,z,.5,1.05,.8)}
 for(const[x,z]of[[-18,30],[18,28],[2,18],[-9,0],[14,-2],[-17,-22],[18,-30],[0,-32]]){put('wall',place(cyl,x,2.8,z,0,0,0,.45,5.6,.45));box('wall',x,5.5,z,1.3,.3,1.3);SOL.push({x,z,r:.48,top:99})}
 for(const[x,z]of[[4,28],[-3,8],[-17,-9],[7,-22],[-12,-32],[13,-32]])barrel(x,z);for(const[x,z]of[[-2,30],[18,8],[-19,1],[9,-27],[-18,-36]])crate(x,z);
 lampGlow(0,6,-45,10,0xd8b8ff,.5);box('wood',0,1.8,-45.4,5,3.6,.3);for(const p of[[-15,3.5,20],[15,3.5,14],[0,3.5,-20]])lampGlow(...p,4,0xc8a8ff,.4);grass(60,20,-43,37);finish()}
function buildLab(){seed=13;begin({x:25,z0:-48,z1:42});ribbon(()=>0,-48,60,3);
 for(const s of[-1,1])for(let z=42;z>-52;z-=6){box('wall',s*26,2.4,z,.6,4.8,6);box('metal',s*26,5,z,.1,.6,6)}
 for(const[x,z,r,h]of[[-18,30,3,7],[19,26,3.4,9],[-20,8,3,8],[20,-4,3,7],[-19,-34,3.4,10],[20,-32,3,8]]){put('metal',place(cyl,x,h/2,z,0,0,0,r,h,r));put('metal',place(sph,x,h,z,0,0,0,r,r*.5,r));for(let i=1;i<3;i++)put('wood',place(cyl,x,h*i/3,z,0,0,0,r*1.03,.2,r*1.03));SOL.push({x,z,r:r+.05,top:99})}
 for(const[x,z,ry]of[[-8,24,0],[9,16,1],[-12,-2,1],[10,2,0],[-9,-16,0],[9,-38,1]]){const w=ry?6:2.6,d=ry?2.6:6;box('metal',x,1.3,z,w,2.6,d);for(let i=-2;i<3;i++)ry?box('wood',x+i*1.2,1.3,z,.12,2.7,d+.08):box('wood',x,1.3,z+i*1.2,w+.08,2.7,.12);solid(x,z,w/2,d/2,2.6);crate(x+(ry?0:w/2+.7),z+(ry?d/2+.7:0),1.2)}
 for(const z of[34,12,-10]){box('metal',0,6.4,z,50,.35,.35);box('metal',0,7.1,z,50,.25,.25);for(const x of[-13,13]){box('metal',x,3.3,z,.3,6.6,.3);SOL.push({x,z,r:.25,top:99})}}
 for(const[x,z]of[[4,28],[-5,10],[14,8],[-15,-10],[5,-14],[-12,-26],[13,-24],[0,-40],[17,14]])barrel(x,z);
 box('wall',0,7,-58,34,14,12);box('win',0,9.5,-51.95,16,.35,.1);box('win',0,1.9,-51.95,3,3.4,.1);lampGlow(0,2.2,-51,9,0xffe0c0,.7);for(const x of[-9,9]){put('metal',place(cyl,x,14,-58,0,0,0,1.2,18,1.2));lampGlow(x,23.5,-58,7,0xff5030,.9)}solid(0,-58,17,6);
 for(let i=0;i<7;i++){const x=-60+i*20;put('metal',place(cyl,x,12,-90,0,0,0,3,24+i%3*8,3))}grass(500,24,-48,42);finish()}
const LEVELS={
 forest:()=>buildForest({seed:5,z0:-66,z1:61.5,house:[0,66,-1],car:[road(-60)+1,-60],wrecks:[[7,14,.9]],barrels:[[4,30],[-6,8],[9,-10],[-3,-34],[4,-50]],walls:[[-9,28,6,.7,2],[10,-28,.7,7,2.4],[13,-31,6,.7,2.6]],crates:[[-7,26],[8,-26],[12,34]],rocks:[[11,40,1.6],[-12,2,2],[-9,-42,1.8],[12,-6,1.5]],keep:[[0,56,9],[-13,31,3],[13,-24,4],[-11,-14,4],[2,-60,7]]}),
 city:buildCity,hospital:buildHospital,lab:buildLab,
 home:()=>buildForest({seed:23,z0:-104,z1:84,house:[road(-104),-111],wrecks:[[road(50)-1,50,1.4],[road(4)+1.5,4,1.7],[road(-46),-46,1.2]],barrels:[[3,64],[-2,40],[7,24],[-4,-4],[5,-24],[-7,-38],[0,-64],[6,-80]],walls:[[road(30)-3,30,5,.7,1.2],[road(-20)+3,-20,5,.7,1.2],[road(-70)-2,-70,5,.7,1.2]],crates:[[-8,20],[9,-34]],rocks:[[10,44,1.8],[-11,-30,2],[9,-60,1.6]],keep:[[road(-104),-104,9],[road(84),84,5]]})};

// ---- декорации для катсцен (стоят далеко от уровней) ----
const SET={cabin:[1000,0],road:[1000,300],room:[1000,600]};
const sets=new THREE.Group();scene.add(sets);
(()=>{const[X]=SET.cabin,b=(k,x,y,z,w,h,d,ry=0,rx=0,rz=0)=>box(k,X+x,y,z,w,h,d,ry,rx,rz);
 b('floor',0,-.04,0,9,.1,7.4);for(let x=-4;x<4.5;x+=.8)b('wood',x,.012,0,.025,.01,7);
 // задняя стена: окно x -1.9…-.3, дверь x 2.3…3.4
 b('room',-3.2,1.6,-3.1,2.6,3.2,.2);b('room',1,1.6,-3.1,2.6,3.2,.2);b('room',-1.1,.5,-3.1,1.6,1,.2);b('room',-1.1,2.75,-3.1,1.6,.9,.2);b('room',4,1.6,-3.1,1.2,3.2,.2);b('room',2.85,2.75,-3.1,1.1,.9,.2);
 b('room',-4.5,1.6,0,.2,3.2,7);b('room',4.5,1.6,0,.2,3.2,7);
 for(const[x,y,w,h]of[[-1.1,1,1.8,.1],[-1.1,2.3,1.8,.1],[-1.95,1.65,.1,1.4],[-.25,1.65,.1,1.4],[-1.1,1.65,.06,1.3],[-1.1,1.65,1.6,.06],[2.28,1.15,.12,2.3],[3.42,1.15,.12,2.3],[2.85,2.32,1.26,.12]])b('wood',x,y,-2.98,w,h,.12);
 b('wood',3.95,1.13,-2.6,.08,2.2,1.05,-.25);for(let x=-3.6;x<4.5;x+=2.4)b('wood',x,3.15,0,.2,.25,7);
 b('floor',0,3.42,0,9.4,.1,8);
 // кровать
 b('wood',-1.7,.28,-2.2,2.3,.22,1.15);b('wood',-2.85,.6,-2.2,.1,1.2,1.2);b('wood',-.55,.4,-2.2,.1,.75,1.2);b('dress',-1.7,.47,-2.2,2.2,.2,1.05);b('glass',-2.5,.61,-2.2,.5,.14,.75);
 // стол, радио, лампа, полка
 b('wood',1.1,.78,-2.45,1.5,.07,.75);for(const x of[.45,1.75])for(const z of[-2.75,-2.15])b('wood',x,.38,z,.07,.76,.07);b('gun',.8,.97,-2.5,.55,.32,.22);b('gun',1,1.3,-2.55,.02,.6,.02,0,0,-.3);put('metal',place(cyl,1.5,.86,-2.5,0,0,0,.09,.12,.09).translate(X,0,0));b('win',1.5,1,-2.5,.09,.18,.09);
 b('wood',.9,2.1,-2.9,1.3,.06,.28);[[.5,.3],[.65,.38],[.78,.26],[1.2,.34]].forEach(([x,h])=>b('gun',x,2.13+h/2,-2.9,.1,h,.18));b('wood',-3.9,.45,-.5,.8,.9,1.6);b('wood',3.6,.3,.9,.7,.6,.7);
 finish(sets);const g=glow(3.4,{color:0xffa850,opacity:.7});g.position.set(X+1.5,1.15,-2.3);sets.add(g);SET.lamp=g;const r=glow(.7,{color:0xff3020});r.position.set(X+.95,1,-2.36);sets.add(r);SET.radio=r;
 const sm=shaftMat.clone();sm.color.set(0xffffff);sm.opacity=.035;const p=new THREE.BufferGeometry();const v=[[-1.9,1.05,-2.95],[-.3,1.05,-2.95],[-.3,2.25,-2.95],[-1.9,2.25,-2.95],[-2.3,0,.6],[.3,0,.6],[.5,.02,2.6],[-2.6,.02,2.6]].map(a=>[a[0]+X,a[1],a[2]]),t=[0,1,5,0,5,4,3,2,6,3,6,7,0,4,7,0,7,3,1,5,6,1,6,2];p.setAttribute('position',new THREE.BufferAttribute(new Float32Array(t.flatMap(i=>v[i])),3));const sh=new THREE.Mesh(p,sm);sh.visible=false;sets.add(sh);
 for(const[x,w]of[[-1.75,.62],[-.9,.62]])for(const[z,d]of[[-.15,.75],[.85,.95]]){const f=new THREE.Mesh(new THREE.PlaneGeometry(w,d).rotateX(-Math.PI/2),shaftMat.clone());f.material.color.set(0xcfe8ff);f.material.opacity=.3;f.position.set(X+x+z*.12,.03,z);sets.add(f)}SET.shaft=sm;
 // дорога: машина стоит, лес едет навстречу
 const[X2,Z2]=SET.road,mv=new THREE.Group();mv.position.set(X2,0,Z2);sets.add(mv);SET.mover=mv;seed=91;SOL.length=0;for(let i=0;i<34;i++){const s=i%2?1:-1;tree(s*(6+sr()*13),-90+i*5.4,.9+sr()*.6,false)}for(let i=0;i<23;i++)put('white',place(cube,0,.035,-90+i*8,0,0,0,.14,.01,2.6));put('floor',place(cube,0,.01,2,0,0,0,7,.02,184));for(const x of[-4.2,4.2])for(let i=0;i<46;i++)put('wood',place(cube,x,.35,-90+i*4,0,0,0,.1,.7,.1));finish(mv);const c2=mv.clone();c2.position.z-=184;SET.mover2=c2;sets.add(c2);
 const coneM=shaftMat.clone();coneM.opacity=.05;const cg=new THREE.Group();car('metal',0,0,Math.PI,false);finish(cg);cg.position.set(X2,0,Z2);sets.add(cg);SET.car=cg;for(const x of[-.65,.65]){const h=glow(1.3,{color:0xfff0c0});h.position.set(x,.75,-2.2);cg.add(h);const l=glow(1,{color:0xff2010});l.position.set(x,.8,2.2);cg.add(l);const co=new THREE.Mesh(new THREE.ConeGeometry(1.5,9,20,1,true).rotateX(Math.PI/2),coneM);co.position.set(x*1.3,.65,-6.6);cg.add(co)}
 seed=3;for(let i=0;i<16;i++){const h=14+sr()*34;put('wall',place(cube,X2-70+i*9.5,h/2-3,Z2-105,0,0,0,8,h,6));for(let j=0;j<4;j++)if(sr()<.6)put('win',place(cube,X2-70+i*9.5+(sr()-.5)*6,6+sr()*(h-9),Z2-101.8,0,0,0,.7,1,.1))}finish(sets);
 // комната лаборатории
 const[X3,Z3]=SET.room,q=(k,x,y,z,w,h,d,ry=0,rx=0,rz=0)=>box(k,X3+x,y,Z3+z,w,h,d,ry,rx,rz);q('metal',0,-.04,0,14,.1,16);for(let i=0;i<5;i++)for(const s of[-1,1]){q('metal',s*4.6,2.4,-6+i*3,.5,4.8,.5);put('metal',place(cyl,X3+s*3.4,1.3,Z3-5+i*3,0,0,0,.55,2.6,.55));put('win',place(cyl,X3+s*3.4,1.4,Z3-5+i*3,0,0,0,.57,.08,.57));q('metal',0,4.8,-6+i*3,9.6,.3,.3)}q('metal',0,2.4,-7.5,14,4.8,.3);put('metal',place(cyl,X3,.5,Z3-4,0,0,0,.55,1,.55));put('metal',place(cyl,X3,1.03,Z3-4,0,0,0,.7,.08,.7));finish(sets);
 const v1=new THREE.Group();const gl=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.3,10),new THREE.MeshBasicMaterial({color:0x7dffb0,fog:false}));v1.add(gl,glow(2.6,{color:0x40ff90}));v1.position.set(X3,1.4,Z3-4);sets.add(v1);SET.vial=v1;const col=new THREE.Mesh(new THREE.CylinderGeometry(.5,.7,4,16,1,true),shaftMat.clone());col.material.color.set(0x60ffb0);col.material.opacity=.16;col.position.set(X3,3,Z3-4);sets.add(col);SET.beam=col;
 SOL.length=0})();

// выталкивание из препятствий; возвращает высоту пола под ногами
function collide(p,r,step=.65){let floor=0,hit=null;for(const o of SOL){if(o.on===false)continue;const dx=p.x-o.x,dz=p.z-o.z;
 if(o.hx){if(dx>=o.hx+r||dx<=-o.hx-r||dz>=o.hz+r||dz<=-o.hz-r)continue;const cx=clamp(dx,-o.hx,o.hx),cz=clamp(dz,-o.hz,o.hz),ex=dx-cx,ez=dz-cz,d=Math.hypot(ex,ez);if(d>=r)continue;if(p.y>=o.top-step){if(d<r*.6)floor=Math.max(floor,o.top);continue}
  hit=o;if(d>1e-4){p.x+=ex/d*(r-d);p.z+=ez/d*(r-d)}else{const a=o.hx-Math.abs(dx),b=o.hz-Math.abs(dz);if(a<b)p.x+=(dx<0?-1:1)*(a+r);else p.z+=(dz<0?-1:1)*(b+r)}}
 else{const R=o.r+r;if(dx>=R||dx<=-R||dz>=R||dz<=-R)continue;const d=Math.hypot(dx,dz)||1e-4;if(d>=R)continue;if(p.y>=o.top-step){if(d<o.r+r*.3)floor=Math.max(floor,o.top);continue}hit=o;p.x+=dx/d*(o.r+r-d);p.z+=dz/d*(o.r+r-d)}}
 p.x=clamp(p.x,-L.x,L.x);p.z=clamp(p.z,L.z0,L.z1);return{floor,hit}}
// расстояние по лучу до ближайшего препятствия
// луч камеры и прицела: без временных массивов (в городе это был главный источник мусора)
let SL=0,SH=0;
function slab(p,v,c,h){if(Math.abs(v)<1e-6){if(Math.abs(p-c)>h){SL=1;SH=0}return}const u=(c-h-p)/v,w=(c+h-p)/v;if(u<w){if(u>SL)SL=u;if(w<SH)SH=w}else{if(w>SL)SL=w;if(u<SH)SH=u}}
function ray(o,d,max,skip){let t=max,who=null;if(d.y<0){const g=-o.y/d.y;if(g<t)t=g}
 for(const s of SOL){if(s.on===false||s===skip||(s.noCam&&skip==='cam'))continue;let a;if(s.hx){SL=0;SH=t;slab(o.x,d.x,s.x,s.hx);slab(o.z,d.z,s.z,s.hz);slab(o.y,d.y,s.top/2,s.top/2);if(SL>SH)continue;a=SL}
 else{const x=o.x-s.x,z=o.z-s.z,A=d.x*d.x+d.z*d.z,B=x*d.x+z*d.z,C=x*x+z*z-s.r*s.r,D=B*B-A*C;if(D<0||A<1e-6)continue;a=(-B-Math.sqrt(D))/A;if(a<0||o.y+d.y*a>s.top)continue}
 if(a<t){t=a;who=s}}return{t,who}}
