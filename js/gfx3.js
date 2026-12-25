// Графика 3: фактура земли и стен, лужи и отражения, пятна света от фонарей и огня, живое небо, дымка,
// лучи, светлячки, брызги дождя, подсветка героя и врагов, цветокоррекция. Без новых источников света
// и без пост-обработки; в быстрой графике (body.lite) тяжёлое выключено.
(()=>{
const N_LAMP=4,lite=()=>document.body.classList.contains('lite');

// ---- общая фактура: R — мелкое зерно, G — крупные пятна, B — трещины (бесшовная) ----
const noise=(()=>{const S_=256,c=document.createElement('canvas');c.width=c.height=S_;const x=c.getContext('2d'),img=x.createImageData(S_,S_),d=img.data;
 let s=4242;const r=()=>(s=s*16807%2147483647)/2147483647;
 const lat=n=>{const a=new Float32Array(n*n);for(let i=0;i<a.length;i++)a[i]=r();return(u,v)=>{const X=u*n,Y=v*n,i=X|0,j=Y|0,fx=X-i,fy=Y-j,sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy),g=(p,q)=>a[(q%n)*n+p%n];
   const t=g(i,j)+(g(i+1,j)-g(i,j))*sx,b=g(i,j+1)+(g(i+1,j+1)-g(i,j+1))*sx;return t+(b-t)*sy}};
 const a=lat(64),b=lat(128),e=lat(5),f=lat(11),g=lat(23),wx=lat(9),wy=lat(9),K=7,P=[];for(let i=0;i<K*K;i++)P.push([(i%K+r())/K,((i/K|0)+r())/K]);
 for(let py=0;py<S_;py++)for(let px=0;px<S_;px++){const u=px/S_,v=py/S_,i=(py*S_+px)*4;
  const qu=u+(wx(u,v)-.5)*.11,qv=v+(wy(u,v)-.5)*.11;let m1=9,m2=9;const ci=Math.floor(qu*K),cj=Math.floor(qv*K);
  for(let oy=-1;oy<2;oy++)for(let ox=-1;ox<2;ox++){const gi=((ci+ox)%K+K)%K,gj=((cj+oy)%K+K)%K,p=P[gj*K+gi],dx=p[0]-gi/K+(ci+ox)/K-qu,dy=p[1]-gj/K+(cj+oy)/K-qv,q=Math.hypot(dx,dy);if(q<m1){m2=m1;m1=q}else if(q<m2)m2=q}
  d[i]=(a(u,v)*.55+b(u,v)*.45)*255;d[i+1]=(e(u,v)*.55+f(u,v)*.3+g(u,v)*.15)*255;d[i+2]=Math.max(0,1-(m2-m1)*K*9)*(f((u+.37)%1,(v+.61)%1)>.45?255:60);d[i+3]=255}
 x.putImageData(img,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=2;return t})();

// ---- общие параметры шейдеров ----
const U={uTex:{value:noise},uT:{value:0},uQ:{value:1},uStyle:{value:0},uRain:{value:0},uWet:{value:0},uHaze:{value:.2},uDet:{value:1},uGnd:{value:1},
 uSky:{value:new THREE.Color()},uSunC:{value:new THREE.Color()},uSunD:{value:new V3(-.3,.25,-.92).normalize()},uScat:{value:.5},
 uLP:{value:Array.from({length:N_LAMP},()=>new THREE.Vector4(0,-99,0,1))},uLC:{value:Array.from({length:N_LAMP},()=>new V3)}};
const enemyRim={value:new THREE.Color(1,.2,.16)},heroRim={value:new THREE.Color(.45,.72,1)};

const V_PARS='varying vec3 vGw;varying vec3 vGn;\n';
const V_MAIN=normal=>`#include <fog_vertex>
{vec4 gw=vec4(transformed,1.);vec3 gn=${normal?'objectNormal':'vec3(0.,1.,0.)'};
#ifdef USE_INSTANCING
gw=instanceMatrix*gw;gn=mat3(instanceMatrix)*gn;
#endif
vGw=(modelMatrix*gw).xyz;vGn=normalize(mat3(modelMatrix)*gn);}`;
const F_PARS=`varying vec3 vGw;varying vec3 vGn;
uniform sampler2D uTex;uniform float uT,uQ,uStyle,uRain,uHaze,uDet,uScat,uGnd,uWet;uniform vec3 uSky,uSunC,uSunD;uniform vec4 uLP[${N_LAMP}];uniform vec3 uLC[${N_LAMP}];
float ghash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4375.5);}
`;
// дымка у земли и свет в тумане со стороны луны
const FOG=`#ifdef USE_FOG
{float ff=1.-exp(-fogDensity*fogDensity*fogDepth*fogDepth);
ff+=(1.-ff)*uHaze*exp(-max(vGw.y,0.)*.75)*smoothstep(7.,34.,fogDepth);
vec3 vd=normalize(vGw-cameraPosition);float sc=max(dot(vd,uSunD),0.);
vec3 fc=fogColor+uSunC*(sc*sc*sc*sc)*uScat;
gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,ff);}
#endif`;
// фактура поверхности и пятна света
const SURF=`float gPud=0.;float gTx=.5;
if(uQ>.5){
 float up=step(.6,vGn.y);
 vec3 col=gl_FragColor.rgb;
 if(up>.5&&vGw.y<.14){
  vec2 p=vGw.xz;vec3 a=texture2D(uTex,p*.061).rgb,b=texture2D(uTex,p*.37+.31).rgb,c=texture2D(uTex,p*.127+.63).rgb;float n=a.g,f=b.r,cr=c.b;gTx=f;
  float far=1.-smoothstep(16.,40.,length(vGw-cameraPosition));vec3 k=col;
  if(uStyle<.5){ // земля, мох, листья
   k*=.5+.9*n;k*=.68+.66*f;
   k=mix(k,k*vec3(.55,1.22,.62),smoothstep(.52,.68,c.g));
   k=mix(k,k*vec3(1.55,.9,.55),smoothstep(.72,.8,b.r)*far*.8);
   gPud=smoothstep(.37,.3,n)*.7;
  }else if(uStyle<1.5){ // мокрый асфальт
   k*=.6+.55*n;k*=.72+.56*f;k*=1.-cr*smoothstep(.5,.66,c.g)*.55*far;
   gPud=smoothstep(.45,.385,n);
  }else if(uStyle<2.5){ // плитка
   vec2 g=p/1.25,id=floor(g),e=abs(fract(g)-.5);float h=ghash(id);
   k*=.8+.34*h;k*=.82+.36*f;k*=1.-smoothstep(.465,.49,max(e.x,e.y))*.5*far;
   k*=1.-cr*step(.72,h)*.55*far;
   k*=.66+.6*smoothstep(.25,.7,n);
   gPud=smoothstep(.38,.31,n)*.8;
  }else if(uStyle<3.5){ // выжженная земля с тлеющими трещинами
   k*=.42+.6*n;k*=.7+.6*f;
   k+=vec3(1.,.3,.04)*cr*smoothstep(.45,.62,c.g)*(.75+.35*sin(uT*2.3+p.x*1.7+p.y));
  }else{k*=1.+(.82+.36*f-1.)*uDet;k*=1.+(.8+.4*n-1.)*uDet;}
  if(gPud>0.){
   vec3 V=normalize(cameraPosition-vGw);float fr=pow(1.-clamp(V.y,0.,1.),3.);
   float wave=.5+.5*sin(p.y*2.3+a.r*9.+uT*.9)*sin(p.x*.7+n*7.);
   vec3 rf=k*.32+uSky*(.1+.75*fr)+uSunC*pow(max(dot(reflect(-V,vec3(0.,1.,0.)),uSunD),0.),24.)*.45;
   rf*=.82+.36*wave;
   if(uRain>.5){vec2 g=p*2.1,id=floor(g),o=fract(g)-.5;float h=ghash(id),t=fract(uT*1.6+h*7.);
    rf+=vec3(.16,.2,.24)*(1.-smoothstep(0.,.05,abs(length(o+vec2(h-.5,fract(h*13.)-.5)*.4)-t*.34)))*(1.-t)*far;}
   k=mix(k,rf,gPud*uDet);
  }
  col=k*uGnd;
 }else{
  float u=vGw.x+vGw.z;vec2 p=vec2(u,vGw.y);
  float n=texture2D(uTex,p*.083).g,f=texture2D(uTex,vec2(u*.33,vGw.y*.07)).r;gTx=f;
  float k=(.62+.76*n)*(.66+.68*f);
  col*=1.+(k-1.)*uDet;
  if(abs(vGn.y)<.3){ // кладка на крупных стенах
   float row=floor(vGw.y/.36),m=max(step(.9,fract(vGw.y/.36)),step(.955,fract(u/.82+mod(row,2.)*.5)));
   float far=1.-smoothstep(9.,24.,length(vGw-cameraPosition));
   col*=1.-m*.32*far*uDet;col+=uSky*m*.018*far*uDet;
  }
  col*=1.-(1.-smoothstep(0.,1.5,vGw.y))*.42*(1.-up);
  col+=uSky*(.02+.055*smoothstep(2.,13.,vGw.y))*(.35+f)*(1.-up*.5);
 }
 vec3 wn=normalize(vGn),acc=vec3(0.);
 for(int i=0;i<${N_LAMP};i++){vec3 d=uLP[i].xyz-vGw;float q=dot(d,d)/(uLP[i].w*uLP[i].w);
  if(q<1.){float a=(1.-q)*(1.-q);acc+=uLC[i]*a*(.3+.7*max(dot(wn,normalize(d)),0.));}}
 acc/=1.+dot(acc,vec3(.5));
 gl_FragColor.rgb=col+acc*(col*.6+.04+.045*gTx)*(1.+gPud*.5);
 // мокрая земля: фонари отражаются вытянутыми дорожками
 float wd_=length(vGw-cameraPosition);
 if(up>.5&&vGw.y<.14&&uWet>0.&&wd_<30.){
  vec3 vv=normalize(vGw-cameraPosition),rr=vec3(vv.x,-vv.y,vv.z);
  rr=normalize(rr+vec3((gTx-.5)*.09,0.,(texture2D(uTex,vGw.xz*.9).r-.5)*.09));
  vec3 ref=vec3(0.);
  for(int i=0;i<${N_LAMP};i++){vec3 d=uLP[i].xyz-vGw;float t=max(dot(d,rr),0.);vec3 q=d-rr*t;
   ref+=uLC[i]*exp(-(dot(q.xz,q.xz)*5.+q.y*q.y*.35));}
  float fr=(.3+.7*pow(1.-clamp(-vv.y,0.,1.),3.))*(1.-smoothstep(20.,30.,wd_));
  gl_FragColor.rgb+=ref*fr*uWet*(.7+gPud*2.2+gTx*.5);
  gl_FragColor.rgb+=uSky*fr*uWet*.1*(.4+gPud);
 }
}
`;

// ---- материалы мира: копии с фактурой (персонажей не задевают) ----
const worldMats=new Map(),mine=new WeakSet();
function patch(m,surf){const prev=m.onBeforeCompile,key=m.customProgramCacheKey;
 m.onBeforeCompile=(s,r)=>{prev.call(m,s,r);Object.assign(s.uniforms,U);const toon=s.vertexShader.includes('#include <beginnormal_vertex>')&&surf;
  s.vertexShader=V_PARS+s.vertexShader.replace('#include <fog_vertex>',V_MAIN(toon));
  s.fragmentShader=F_PARS+s.fragmentShader.replace('#include <fog_fragment>',(surf?(m.userData.noPhoto?SURF.replace('if(abs(vGn.y)<.3){','if(false){'):SURF):'')+FOG)}; // гладкие материалы (x_maps) — без кладки
 m.customProgramCacheKey=()=>(key?key.call(m):'')+(m.userData.noPhoto?'|nm':'')+(surf?'|gx':'|gf');m.needsUpdate=true;mine.add(m)}
patch(M.ground,true);patch(M.path,true);
function worldOf(m){if(mine.has(m))return m;let w=worldMats.get(m);if(w!==undefined)return w;
 w=m;if(m.fog&&!m.map?.isVideoTexture&&m!==winMat){
  if(m.isMeshToonMaterial){w=m.clone();w.color=m.color;w.onBeforeCompile=m.onBeforeCompile;w.customProgramCacheKey=m.customProgramCacheKey;patch(w,true)}
  else if(m.isMeshBasicMaterial&&(m.map||m.vertexColors)){patch(m,false)}}
 worldMats.set(m,w);return w}
const dressed=new WeakSet();
function dressWorld(){for(const root of[levelG,sets]){root.traverse(o=>{if(!o.isMesh||dressed.has(o))return;dressed.add(o);if(!Array.isArray(o.material))o.material=worldOf(o.material)})}}

// ---- подсветка краёв: враги — тревожным светом, герой — холодным ----
// «рисовка»: объёмный свет ступенями, фактура ткани и кожи, пятна крови — на всех фигурах
const DRAW=(lift,gore)=>`float nz=texture2D(uTex,vOp.xy*2.7+vOp.zz*1.9).r,nb=texture2D(uTex,vOp.zy*1.35+vOp.xx*.9+.37).g,nw=texture2D(uTex,vec2((vOp.x+vOp.z)*9.,vOp.y*1.1)).r;
float kl=dot(normal,vec3(-.51,.66,.55)),band=smoothstep(.08,.16,kl)*.55+smoothstep(.56,.64,kl)*.45;
vec3 dc=diffuseColor.rgb;
gl_FragColor.rgb*=.62+.75*band;
gl_FragColor.rgb+=(dc*${lift.toFixed(2)}+vec3(.018,.02,.024))*(.25+band);
gl_FragColor.rgb*=(.72+.56*nz)*(.86+.28*nw);
${gore?'':'gl_FragColor.rgb+=vec3(.035,.048,.075)*(band+.25)*nz;'}
${gore?'gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.34,.012,.02)*(.5+band),smoothstep(.62,.68,nb)*.85);':''}
`;
function rimMat(src,uni,k,pow,fogK,lift,gore){const m=src.clone();m.color=src.color;
 m.onBeforeCompile=s=>{s.uniforms.rimC=uni;s.uniforms.uTex=U.uTex;s.vertexShader='varying vec3 vOp;\n'+s.vertexShader.replace('#include <fog_vertex>','#include <fog_vertex>\nvOp=position;');
  s.fragmentShader='uniform vec3 rimC;uniform sampler2D uTex;varying vec3 vOp;\n'+s.fragmentShader.replace('#include <fog_fragment>',
  DRAW(lift,gore)+`float nv=1.-saturate(dot(normalize(vViewPosition),normal));
gl_FragColor.rgb+=rimC*(pow(nv,${pow.toFixed(1)})*${k.toFixed(2)}+.008);
#ifdef USE_FOG
gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,(1.-exp(-fogDensity*fogDensity*fogDepth*fogDepth))*${fogK.toFixed(2)});
#endif`)};
 m.customProgramCacheKey=()=>'gr|'+k+'|'+pow+'|'+fogK+'|'+lift+'|'+gore;mine.add(m);return m}
function rimSet(uni,k,pow,fogK,lift,gore){const cache=new Map();return m=>{if(!m||!m.isMeshToonMaterial||m.transparent||mine.has(m))return m;let v=cache.get(m);if(!v){v=rimMat(m,uni,k,pow,fogK,lift,gore);cache.set(m,v)}return v}}
const foeMat=rimSet(enemyRim,.62,3.3,.74,.55,true),heroMat=rimSet(heroRim,1.1,2.8,1,.3,false);
function lightFoe(e){e.m.g.traverse(o=>{if(o.isMesh)o.material=foeMat(o.material)});for(const p of e.mats)p[1]=foeMat(p[1])}
const seenFoe=new WeakSet();
const lightHero=()=>hero.g.traverse(o=>{if(o.isMesh&&o.material!==hitMat)o.material=heroMat(o.material)});

// алые кольца под ногами врагов: один вызов отрисовки на всех
const ringTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,4,32,32,32);
 g.addColorStop(0,'rgba(255,255,255,.18)');g.addColorStop(.55,'rgba(255,255,255,.1)');g.addColorStop(.74,'rgba(255,255,255,.95)');g.addColorStop(.86,'rgba(255,255,255,.25)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const flatPlane=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),dum=new THREE.Object3D();
const inst=(geo,m,n)=>{const o=new THREE.InstancedMesh(geo,m,n);o.frustumCulled=false;o.count=0;o.userData.noflash=true;scene.add(o);return o};
const RING_N=40,ringM=new THREE.MeshBasicMaterial({map:ringTex,color:0xff2018,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6});
const rings=inst(flatPlane,ringM,RING_N);rings.renderOrder=1;
function ringTick(){let n=0;if(!S.fin&&S.mode!=='cine'&&S.mode!=='menu')for(const e of foes){if(n>=RING_N)break;const g=e.m.g;
  if(!seenFoe.has(e)){seenFoe.add(e);lightFoe(e)}
  if(e.k.fixed||e.hp<=0||!g.visible||e.m.ghost)continue;const d=Math.max(e.k.r*3.6,1.4)*(1+Math.sin(U.uT.value*5+e.ph)*.06);
  dum.position.set(g.position.x,.05,g.position.z);dum.rotation.set(0,0,0);dum.scale.set(d,1,d);dum.updateMatrix();rings.setMatrixAt(n++,dum.matrix)}
 rings.count=n;if(n)rings.instanceMatrix.needsUpdate=true}

// ---- небо: тучи, заря у горизонта, ореол светила ----
dome.material=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,vertexColors:true,uniforms:U,
 vertexShader:'varying vec3 vc;varying vec3 vd;void main(){vc=color;vd=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D uTex;uniform float uT,uQ,uDet;uniform vec3 uSunC,uSunD;varying vec3 vc;varying vec3 vd;
void main(){vec3 d=normalize(vd),c=vc;float y=max(d.y,0.),s=max(dot(d,uSunD),0.);
if(uQ>.5){vec2 p=d.xz/(y+.22);float n=texture2D(uTex,p*.11+vec2(uT*.0035,uT*.0012)).g*.7+texture2D(uTex,p*.31-vec2(uT*.006,0.)).g*.3;
 float cl=smoothstep(.47,.7,n)*smoothstep(.01,.14,y),ed=smoothstep(.47,.55,n)-smoothstep(.55,.68,n);
 c=mix(c,c*.42,cl*uDet);c+=uSunC*max(ed,0.)*(.05+.3*s*s*s)*smoothstep(.02,.2,y)*uDet;
 c*=1.-smoothstep(.25,.9,y)*.3*uDet;
 c+=uSunC*(exp(-y*9.)*(.03+.1*s*s)+pow(s,48.)*.18+pow(s,7.)*.05)*uDet;}
gl_FragColor=vec4(c,1.);}`});

// ---- лучи света ----
const shaftTex=(()=>{const c=document.createElement('canvas');c.width=64;c.height=128;const x=c.getContext('2d');for(let i=0;i<64;i++){const k=Math.pow(Math.sin(i/63*Math.PI),2.2)*(.75+.25*Math.sin(i*.55));const g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.3,`rgba(255,255,255,${k*.9})`);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(i,0,1,128)}return new THREE.CanvasTexture(c)})();
const RAY_N=7,rayM=new THREE.MeshBasicMaterial({map:shaftTex,transparent:true,opacity:.1,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,side:THREE.DoubleSide});
const rays=inst(new THREE.PlaneGeometry(1,1).translate(0,.5,0),rayM,RAY_N);
const RAY=Array.from({length:RAY_N},(_,i)=>[(i*7.3)%24,(i*13.1+3)%34,1.4+(i*.77)%2.2,(i*1.7)%6]);
const wrap=(v,c,h)=>((v-c+h)%(2*h)+2*h)%(2*h)-h+c;
function rayTick(h,tilt){const cx=camera.position.x+Math.sin(S.yaw)*17,cz=camera.position.z+Math.cos(S.yaw)*17;let n=0;
 for(let i=0;i<RAY_N;i++){const q=RAY[i],x=wrap(q[0],cx,12),z=wrap(q[1],cz,17),dx=x-camera.position.x,dz=z-camera.position.z,d=Math.hypot(dx,dz);
  const fade=clamp((d-6)/6,0,1)*clamp((17-Math.abs(z-cz))/4,0,1)*clamp((12-Math.abs(x-cx))/4,0,1);if(fade<=0)continue;
  dum.position.set(x,-.3,z);dum.rotation.set(0,Math.atan2(dx,dz),tilt+Math.sin(U.uT.value*.23+q[3])*.04,'YXZ');dum.scale.set(q[2]*fade*(.85+.15*Math.sin(U.uT.value*.6+q[3]*3)),h,1);dum.updateMatrix();rays.setMatrixAt(n++,dum.matrix)}
 dum.rotation.order='XYZ';rays.count=n;if(n)rays.instanceMatrix.needsUpdate=true}

// ---- светлячки / тлеющие искры в воздухе ----
const FLY_N=56,flyP=new Float32Array(FLY_N*3),flyG=new THREE.BufferGeometry();flyG.setAttribute('position',new THREE.BufferAttribute(flyP,3));
const flyM=new THREE.PointsMaterial({color:0xc8ff80,size:.16,map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
const flies=new THREE.Points(flyG,flyM);flies.frustumCulled=false;flies.visible=false;scene.add(flies);
const FLY=Array.from({length:FLY_N},()=>[rnd(24),rnd(2.6,.25),rnd(24),rnd(6.28),rnd(1.3,.4)]);
function flyTick(rise){const t=U.uT.value;for(let i=0;i<FLY_N;i++){const q=FLY[i],a=t*q[4]+q[3],blink=Math.sin(a*2.3)>-.55;
  flyP[i*3]=wrap(q[0]+Math.sin(a*.7)*1.1,pos.x,12);flyP[i*3+1]=blink?(rise?(q[1]*2+t*q[4]*rise)%6:q[1]+Math.sin(a*1.3)*.25):-5;flyP[i*3+2]=wrap(q[2]+Math.cos(a*.6)*1.1,pos.z,12)}
 flyG.attributes.position.needsUpdate=true}

// ---- брызги дождя ----
const SPL_N=46,splM=new THREE.MeshBasicMaterial({color:0x9fc4e0,transparent:true,opacity:.34,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});
const splash=inst(new THREE.RingGeometry(.7,1,10).rotateX(-Math.PI/2),splM,SPL_N);
const SPL=Array.from({length:SPL_N},()=>({x:0,z:0,t:Math.random()*.4}));
function splashTick(dt){for(let i=0;i<SPL_N;i++){const q=SPL[i];if((q.t+=dt)>.4){q.t%=.4;const d=rnd(16,1.5),a=S.yaw+rnd(1.2,-1.2);q.x=pos.x+Math.sin(a)*d+rnd(3,-3);q.z=pos.z+Math.cos(a)*d+rnd(3,-3)}
  const s=.04+q.t*.5*(1-q.t);dum.position.set(q.x,.06,q.z);dum.rotation.set(0,0,0);dum.scale.set(s,1,s);dum.updateMatrix();splash.setMatrixAt(i,dum.matrix)}splash.count=SPL_N;splash.instanceMatrix.needsUpdate=true}

// ---- цветокоррекция поверх кадра (обычный слой, без смешивания) ----
const grade=document.createElement('div');grade.id='grade';
{const st_=document.createElement('style');st_.textContent=`#grade{position:fixed;inset:0;pointer-events:none;background:linear-gradient(180deg,var(--gt,#0000) 0%,#0000 34%,#0000 70%,var(--gb,#0000) 100%),radial-gradient(ellipse 75% 72% at 50% 52%,#0000 52%,var(--ge,#0008) 100%)}@media (orientation:portrait){#grade{background:linear-gradient(180deg,var(--gt,#0000) 0%,var(--gt,#0000) 12%,#0000 48%,#0000 72%,var(--gb,#0000) 100%),radial-gradient(ellipse 100% 62% at 50% 56%,#0000 50%,var(--ge,#0008) 100%)}}body.lite #grade{display:none}`;document.head.append(st_);$('c').after(grade)}

// ---- настроение по месту: стиль земли, дымка, лучи, живность, цвета кадра ----
// s: 0 земля, 1 мокрый асфальт, 2 плитка, 3 гарь, 4 ровный пол
const look=(s,haze,o={})=>({s,haze,scat:.22,det:1,gnd:1,ray:0,rayC:0xffffff,rayH:12,tilt:.32,fly:0,flyC:0xc8ff80,wet:0,top:'#04080c66',bot:'#0000',edge:'#000000a0',...o});
const LOOK={
 forest:look(0,.2,{ray:.085,rayC:0xd8ffe4,fly:1,flyC:0xc8ff70,top:'#02100c80',bot:'#02080855',edge:'#000a08b8'}),
 home:look(0,.28,{gnd:.76,ray:.09,rayC:0xc8d8ff,fly:1,flyC:0xffd070,top:'#040a2070',edge:'#02041cb0'}),
 city:look(1,.14,{scat:.1,gnd:.7,ray:.05,rayC:0xffc070,wet:1,top:'#14060270',bot:'#08040a55',edge:'#100400b0'}),
 metro:look(1,.26,{scat:.25,ray:.06,rayC:0xd8ffa0,rayH:6.4,tilt:.08,det:1,top:'#04060088',edge:'#030500c0'}),
 hospital:look(2,.24,{gnd:.88,ray:.055,rayC:0xd8c8ff,rayH:9,tilt:.18,top:'#0a042078',edge:'#08021cb4'}),
 bridge:look(1,.32,{scat:.24,gnd:.86,wet:1,top:'#04101c70',bot:'#02081050',edge:'#020a16b0'}),
 lab:look(2,.22,{ray:.05,rayC:0xffa080,top:'#18000670',bot:'#14000440',edge:'#140004b8'}),
 archive:look(2,.16,{gnd:.7,scat:.2,ray:.06,rayC:0xd0fff4,rayH:5.7,tilt:.08,top:'#02101488',edge:'#000c10c0'}),
 burn:look(3,.24,{scat:.25,fly:1.4,flyC:0xff8a28,top:'#1a020088',bot:'#10020055',edge:'#1c0300c0'}),
 dawn:look(0,.3,{ray:.1,rayC:0xffd8a0,fly:1,flyC:0xfff0b0,top:'#2a0c0440',edge:'#1c0804a0'}),
 cabin:look(4,.05,{det:.5,scat:.2,top:'#0000',edge:'#00000090'}),cabinDawn:look(4,.05,{det:.5,scat:.2,top:'#0000',edge:'#00000080'}),labroom:look(2,.06,{det:.8,scat:.2,top:'#0000',edge:'#000000a0'})};
const OW_BASE={hub:'city',mart:'city',res:'city',school:'city',depot:'city',avenue:'city',private:'home',home:'home',garages:'city',freight:'city',ind:'lab',tower:'lab',labz:'lab',hosp:'hospital',clinic:'hospital',park:'forest',forest:'forest',rangers:'forest',graves:'forest',dump:'forest',stadium:'forest',port:'bridge',docks:'bridge',bridgez:'bridge',burnz:'burn'};
for(const id in OW_BASE){const b=LOOK[OW_BASE[id]];LOOK['ow_'+id]={...b,wet:['port','docks','bridgez'].includes(id)?1:0,gnd:Math.max(b.gnd,1.14),det:.72,haze:b.haze*.7,ray:b.ray*.8,rayH:12,tilt:.3,s:['garages','freight','depot','school','res'].includes(id)?1:id==='tower'?1:b.s}}
// свои арены территорий и боссов не трогаем: лишь лёгкая фактура
const PLAIN=look(4,.06,{det:.35,scat:.15,top:'#0000',edge:'#00000090'});
let cur=PLAIN,curName='',rainOn=false;
function mood(){const n=theme;cur=LOOK[n]||PLAIN;curName=n;const L_=cur;
 U.uStyle.value=L_.s;U.uHaze.value=L_.haze;U.uScat.value=L_.scat;U.uDet.value=L_.det;U.uGnd.value=L_.gnd;U.uRain.value=L_.wet;
 U.uSunC.value.copy(moon.material.color);U.uSky.value.copy(scene.fog.color).lerp(moon.material.color,.25);
 if(!LOOK[n])U.uScat.value=0,U.uSunC.value.multiplyScalar(.35);
 rayM.color.setHex(L_.rayC);rayM.opacity=L_.ray;flyM.color.setHex(L_.flyC);
 const hot=n==='burn'||n==='ow_burnz'||n==='lab'||n==='domain'||n==='ow_ind';
 enemyRim.value.setRGB(1,hot?.74:.17,hot?.24:.14);ringM.color.setHex(hot?0xffc030:0xff2018);
 heroRim.value.setRGB(.45,.72,1).lerp(moon.material.color,.3);
 grade.style.setProperty('--gt',L_.top);grade.style.setProperty('--gb',L_.bot);grade.style.setProperty('--ge',L_.edge);
 srcT=0}

// ---- пятна света: ближайшие фонари, огни и вспышка выстрела ----
let src=[],srcT=0,srcKey=null,srcCount=-1,lampT=0,flashT=0,flashDur=.1,lastRecoil=0;
const flashL={x:0,y:0,z:0,r:9,c:new THREE.Color(0xffa850),k:1};
const col_=new THREE.Color();
let glows=[];const wp=new V3;
function collect(){src=[];glows=[];const seen=[];const add=(x,y,z,r,c,k,f)=>{if(y<-2||Math.abs(x)>400)return;for(const q of seen)if((q.x-x)**2+(q.z-z)**2<2.2&&Math.abs(q.y-y)<2){q.r=Math.max(q.r,r);return}const o={x,y,z,r,c:new THREE.Color(c),k,f};seen.push(o);src.push(o)};
 const W=levelG.userData.w2;
 if(W){for(const f of W.fire)add(f[0],f[1]+f[3]*.6,f[2],4.5+f[3]*5,0xff6a18,1.15,1);for(const l of W.lamps){if(l[3]<.8)continue;add(l[0],l[1],l[2],3.6+l[3]*1.7,l[4],l[5]===4?.9:.75,l[5]===3||l[5]===5?2:0)}}
 levelG.traverse(o=>{if(o.isSprite&&o.scale.x>=1.6&&o.material.blending===THREE.AdditiveBlending){add(o.position.x,o.position.y,o.position.z,3.6+Math.min(o.scale.x,9)*1.15,o.material.color,.75,0);glows.push([o,o.userData.g3o??=o.material.opacity])}})}
// ореол фонаря у самой камеры не должен застилать весь экран молоком
function glowTick(){for(const[o,op]of glows)o.material.opacity=op*clamp((o.getWorldPosition(wp).distanceTo(camera.position)-o.scale.x*.6)/(o.scale.x*1.2),.06,1)}
const near=[];
function lampTick(dt){
 const W=levelG.userData.w2,key=levelG.uuid+curName;if(key!==srcKey||(srcT-=dt)<0){const c=levelG.children.length;if(key!==srcKey||c!==srcCount){collect();srcCount=c}srcKey=key;srcT=2;lampT=0}
 const cx=pos.x+Math.sin(S.yaw)*7,cz=pos.z+Math.cos(S.yaw)*7;
 if((lampT-=dt)<0){lampT=.25;near.length=0;for(const q of src){q.d=Math.hypot(q.x-cx,q.z-cz)-q.r;if(q.d<22)near.push(q)}near.sort((a,b)=>a.d-b.d)}
 const t=U.uT.value,LP=U.uLP.value,LC=U.uLC.value,on=!!LOOK[curName]&&S.mode!=='cine';let i=0;
 if(flashT>0){flashT-=dt;const k=clamp(flashT/flashDur,0,1)*flashL.k;LP[0].set(flashL.x,flashL.y,flashL.z,flashL.r);LC[0].set(flashL.c.r*k,flashL.c.g*k,flashL.c.b*k);i=1}
 if(on)for(let j=0;j<near.length&&i<N_LAMP;j++){const q=near[j];let k=q.k*clamp((22-q.d)/6,0,1);
  if(q.f===1)k*=.82+.13*Math.sin(t*11+q.x*7)+.08*Math.sin(t*23+q.z);else if(q.f===2&&Math.sin(t*9+q.x)*Math.sin(t*3.7+q.z)>.55)k*=.25;
  LP[i].set(q.x,q.y,q.z,q.r);LC[i].set(q.c.r*k,q.c.g*k,q.c.b*k);i++}
 for(;i<N_LAMP;i++){LP[i].set(0,-99,0,1);LC[i].set(0,0,0)}}
// вспышка света по миру: для выстрелов и чужих взрывов — GFX3.flash(x,y,z,цвет,радиус,секунды,сила)
function flash(x,y,z,c=0xffa850,r=9,dur=.1,k=1){if(flashT>0&&flashL.k>k)return;flashL.x=x;flashL.y=y;flashL.z=z;flashL.r=r;flashL.k=k;flashL.c.set(c);flashT=flashDur=dur}

// ---- всё вместе ----
const themePrev=applyTheme;applyTheme=function(n,to,k){themePrev(n,to,k);mood()};
// страховка от лагов: если телефон долго держит меньше 40 кадров, до следующей главы гаснут фактура и лучи, потом половина крови
let prevT=0,avg=16,slowT=0,tired=false,low=false;
function watch(){const now=performance.now(),d=now-prevT;prevT=now;if(S.mode!=='play'||document.hidden||d>250){slowT=0;return}avg+=(d-avg)*.05;if(avg>24){if((slowT+=d)>2500){if(tired)low=true;tired=true;slowT=0}}else slowT=0}
function tick(dt){U.uT.value+=dt;watch();const q=!lite()&&!tired;U.uQ.value=q?1:0;
 if(theme!==curName)mood();
 if(levelG.children.length!==dressN||levelG!==dressG){dressN=levelG.children.length;dressG=levelG;dressT=0}
 if((dressT-=dt)<0){dressT=1;dressWorld();lightHero()}
 ringTick();
 const playing=S.mode!=='cine'&&S.mode!=='menu',open=q&&playing&&!S.bossDom&&!(S.domain>0);
 if(S.recoil>lastRecoil+.01&&S.mode==='play'){const h=Math.sin(S.face),v=Math.cos(S.face);flash(pos.x+h*1.5,pos.y+1.5,pos.z+v*1.5,0xffa040,9,.11,1.15)}lastRecoil=S.recoil;
 if(q)lampTick(dt);
 if(S.mode!=='cine')glowTick();
 // дождь у воды
 const wet=cur.wet&&curName!=='city'&&open;if(wet&&!rain.visible){rain.visible=true;rainOn=true}else if(!wet&&rainOn){rainOn=false;if(curName!=='city')rain.visible=false}
 splash.visible=open&&rain.visible;if(splash.visible)splashTick(dt);
 rays.visible=open&&cur.ray>0;rayM.opacity=cur.ray*(camera.aspect<1?.45:1);skyG.children[1].material.opacity=camera.aspect<1?.12:.26;if(rays.visible)rayTick(cur.rayH,cur.tilt);
 flies.visible=q&&open&&cur.fly>0;if(flies.visible)flyTick(cur.fly>1?.7:0);
 grade.style.display=S.mode==='menu'?'none':''}
let dressT=0,dressN=-1,dressG=null;
rain.material.opacity=.36;rain.material.color.set(0xbcd4ea);
const fxPrev=fxTick;fxTick=function(dt){fxPrev(dt);tick(dt)};
const loadPrev=loadLevel;loadLevel=function(i){tired=false;low=false;avg=16;slowT=0;loadPrev(i);dressWorld();lightHero();mood()};
dressWorld();lightHero();mood();
window.GFX3={flash,U,get tired(){return tired},get low(){return low}};
})();
// пепел и искры круглые: без картинки частица у самой камеры выглядела оранжевым квадратом
{const a=scene.getObjectByName('ash');if(a){const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),gr=x.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'#fff');gr.addColorStop(.55,'#fffc');gr.addColorStop(1,'#fff0');x.fillStyle=gr;x.fillRect(0,0,32,32);a.material.map=new THREE.CanvasTexture(c);a.material.transparent=true;a.material.depthWrite=false;a.material.needsUpdate=true}}
