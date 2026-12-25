// Рисовка «мрачное кино»: тёмные палитры, туман, мокрая земля, конусы света под фонарями, свечение и цветокоррекция кадра.
(()=>{
const lite=()=>document.body.classList.contains('lite'),PLACE=/^(forest|city|metro|hospital|bridge|lab|home|burn|archive|dawn|ow_.*)$/;
// ---- палитры мест: темнее и глуше, туман гуще ----
const c=new THREE.Color,h={};
const tone=(hex,k,sat)=>{c.setHex(hex).getHSL(h);return c.setHSL(h.h,h.s*sat,h.l*k).getHex()};
for(const n in TH){if(!PLACE.test(n))continue;const a=TH[n].c,dawn=n==='dawn';
 a[0]=tone(a[0],dawn?.8:.46,.8);a[1]=tone(a[1],dawn?.75:.36,.82);a[2]=tone(a[2],.9,1.1);a[3]=tone(a[3],.62,.75);TH[n].d*=dawn?1:1.14}
const themePrev=applyTheme;applyTheme=function(n,to,k){themePrev(n,to,k);const on=PLACE.test(n);
 if(on){hemi.intensity=.66;sun.intensity=.5;rim.value.multiplyScalar(1.35)}
 GFX3.U.uWet.value=on?(/city|bridge|metro|burn|ow_(port|docks|hub|avenue|mart|res|school|depot|garages|freight)/.test(n)?1:/hospital|lab|archive|ow_(hosp|clinic|tower)/.test(n)?.7:.3):0;
 winMat.color.setHex(0xffc878)};

// столб над целью и лучи не должны выгорать в свечении
goalMark.material.opacity=.1;goalMark.material.color.setHex(0xffd9a0);goalMark.scale.set(2,1,2);

// ---- конусы света в тумане под фонарями ----
const coneG=new THREE.CylinderGeometry(.09,1,1,20,1,true);coneG.translate(0,-.5,0);
const coneM=()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.FrontSide,fog:false,uniforms:{col:{value:new THREE.Color},k:{value:0}},
 vertexShader:'varying float vy;varying vec3 vn,vv;void main(){vy=-position.y;vec4 m=modelViewMatrix*vec4(position,1.);vn=normalize(normalMatrix*normal);vv=-m.xyz;gl_Position=projectionMatrix*m;}',
 fragmentShader:'uniform vec3 col;uniform float k;varying float vy;varying vec3 vn,vv;void main(){float e=abs(dot(normalize(vn),normalize(vv)));float a=k*e*e*(1.-vy*.85)*smoothstep(0.,.08,vy)*smoothstep(.6,3.5,length(vv));gl_FragColor=vec4(col*a,1.);}'});
const cones=Array.from({length:4},()=>{const m=new THREE.Mesh(coneG,coneM());m.userData.noflash=true;m.visible=false;m.frustumCulled=false;scene.add(m);return m});
const fxPrev=fxTick;fxTick=function(dt){fxPrev(dt);const U=GFX3.U,show=!lite()&&!document.body.classList.contains('mid')&&!GFX3.tired&&PLACE.test(theme)&&!(S.domain>0)&&!S.bossDom&&!S.fin;
 cones.forEach((m,i)=>{const p=U.uLP.value[i],l=U.uLC.value[i];m.visible=show&&p.y>2.6&&l.x+l.y+l.z>.05;if(!m.visible)return;
  m.position.set(p.x,p.y,p.z);const r=Math.min(3.2,p.y*.55);m.scale.set(r,p.y,r);m.material.uniforms.col.value.setRGB(l.x,l.y,l.z);m.material.uniforms.k.value=.36})};

// ---- свечение и цветокоррекция ----
const quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),qs=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);quad.frustumCulled=false;qs.add(quad);
const V='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const sm=(u,f)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:V,fragmentShader:'varying vec2 v;'+f,depthTest:false,depthWrite:false});
const bright=sm({t:{value:null},px:{value:new THREE.Vector2}},'uniform sampler2D t;uniform vec2 px;void main(){vec3 c=(texture2D(t,v+px).rgb+texture2D(t,v-px).rgb+texture2D(t,v+vec2(px.x,-px.y)).rgb+texture2D(t,v+vec2(-px.x,px.y)).rgb)*.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.56,.95,l),1.);}');
const blur=sm({t:{value:null},d:{value:new THREE.Vector2}},'uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316;c+=(texture2D(t,v+d*3.231).rgb+texture2D(t,v-d*3.231).rgb)*.07;gl_FragColor=vec4(c,1.);}');
const comp=sm({t:{value:null},a:{value:null},b:{value:null},T:{value:0},z:{value:null},bl:{value:1},px:{value:new THREE.Vector2},nf:{value:new THREE.Vector2(.1,400)},ink:{value:0},H:{value:0}},`uniform sampler2D t,a,b,z;uniform float T,ink,H,bl;uniform vec2 px,nf;
float lz(vec2 p){return nf.x*nf.y/(nf.y-texture2D(z,p).r*(nf.y-nf.x));}
float n(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 q=v-.5;float r=dot(q,q);
 vec3 c;c.r=texture2D(t,v+q*r*.002).r;c.g=texture2D(t,v).g;c.b=texture2D(t,v-q*r*.002).b;
 // резкость и чёрный контур по перепадам глубины — «нарисованный» вид
 vec2 ox=vec2(px.x*1.25,0.),oy=vec2(0.,px.y*1.25);
 c+=clamp(c-(texture2D(t,v+ox).rgb+texture2D(t,v-ox).rgb+texture2D(t,v+oy).rgb+texture2D(t,v-oy).rgb)*.25,-.08,.08)*.7;
 if(ink>0.){float m=lz(v),l1=lz(v-ox),r1=lz(v+ox),u1=lz(v+oy),d1=lz(v-oy);
  float e=max(abs(l1+r1-2.*m),abs(u1+d1-2.*m))/m;
  c*=1.-smoothstep(.022,.075,e)*(1.-smoothstep(22.,45.,m))*.9*ink;}
 c+=(texture2D(a,v).rgb*.55+texture2D(b,v).rgb*.55)*bl;
 c*=1.1;c+=.008;
 float l=dot(c,vec3(.299,.587,.114));
 c+=vec3(-.018,.004,.03)*(1.-smoothstep(0.,.45,l))+vec3(.045,.012,-.03)*smoothstep(.45,1.,l); // холодные тени, тёплый свет
 float red=clamp((c.r-max(c.g,c.b))*3.,0.,1.);c=mix(vec3(l),c,mix(.9,1.18,red));
 c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),.38);
 c*=1.-r*.7;
 c+=(n(v*vec2(1013.,761.)+fract(T))-.5)*.035;
 if(H>0.){float g=dot(c,vec3(.299,.587,.114)),rr=c.r-max(c.g,c.b);vec3 two=rr>.08?vec3(.95,.02,.06):g>.2?vec3(.96,.93,.9):vec3(.02,0.,.01);c=mix(c,two,H);}
 gl_FragColor=vec4(c,1.);}`);
let rt,ba,bb,ca,cb,W=0,H=0,hitT=0,odd=0;const H_=()=>H;const size=new THREE.Vector2;
const target=(w,h_,depth)=>{const r=new THREE.WebGLRenderTarget(w,h_,{depthBuffer:depth,stencilBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});if(depth&&renderer.capabilities.isWebGL2)r.depthTexture=new THREE.DepthTexture(w,h_,THREE.UnsignedIntType);return r};
function fit(){renderer.getDrawingBufferSize(size);if(size.x===W&&size.y===H)return;W=size.x;H=size.y;for(const r of[rt,ba,bb,ca,cb])r?.dispose();
 odd=0;const q=(k)=>target(Math.max(2,W/k|0),Math.max(2,H/k|0),false);rt=target(W,H,true);ba=q(4);bb=q(4);ca=q(10);cb=q(10)}
const draw=renderer.render.bind(renderer);
const pass=(m,to)=>{quad.material=m;renderer.setRenderTarget(to);draw(qs,qc)};
const smear=(src,tmp,w,h_)=>{blur.uniforms.t.value=src.texture;blur.uniforms.d.value.set(1/w,0);pass(blur,tmp);blur.uniforms.t.value=tmp.texture;blur.uniforms.d.value.set(0,1/h_);pass(blur,src)};
renderer.render=function(s,cam_){
 if(s!==scene||cam_!==camera||lite()||GFX3.tired||renderer.getRenderTarget())return draw(s,cam_);
 fit();renderer.setRenderTarget(rt);draw(s,cam_);
 const glow=!document.body.classList.contains('mid');comp.uniforms.bl.value=glow?1:0;
 // свечение пересчитывается через кадр: глазу не видно, а видеокарте вдвое меньше проходов
 if(glow&&(odd^=1)){bright.uniforms.t.value=rt.texture;bright.uniforms.px.value.set(1/W,1/H);pass(bright,ba);smear(ba,bb,ba.width,ba.height);
 bright.uniforms.t.value=ba.texture;bright.uniforms.px.value.set(1/ba.width,1/ba.height);pass(bright,ca);smear(ca,cb,ca.width,ca.height);smear(ca,cb,ca.width*.6,ca.height*.6)}
 comp.uniforms.t.value=rt.texture;comp.uniforms.z.value=rt.depthTexture||null;comp.uniforms.ink.value=rt.depthTexture?1:0;comp.uniforms.px.value.set(1/W,1/H_());comp.uniforms.nf.value.set(camera.near,camera.far);comp.uniforms.H.value=Math.min(1,Math.max(0,(hitT-performance.now())/90));comp.uniforms.a.value=ba.texture;comp.uniforms.b.value=ca.texture;comp.uniforms.T.value=performance.now()/97;
 pass(comp,null)};
if(PLACE.test(theme))applyTheme(theme);
window.CINEMA={cones,flash(ms){hitT=performance.now()+ms},get on(){return !lite()&&!GFX3.tired}};
})();
