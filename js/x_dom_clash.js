// Столкновение территорий: два купола давят друг друга, по земле трещины обоих цветов, на экране фронт, камера и финал.
(()=>{
const lite=()=>document.body.classList.contains('lite');
const hex=c=>'#'+c.toString(16).padStart(6,'0'),ease=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};

// ---------- мир: купола и трещины (создаются один раз и переиспользуются) ----------
const uni=(color,sgn)=>({col:{value:new THREE.Color(color)},n:{value:new V3(0,0,1)},p0:{value:new V3},sgn:{value:sgn},t:{value:0},a:{value:1}});
const VS='varying vec3 w,nr,lp;void main(){lp=position;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;nr=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*q;}';
const shader=(u,fs,vs=VS)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});
// купол обрезан плоскостью фронта, у самой плоскости горит кромка
const DOME=`uniform vec3 col,n,p0;uniform float sgn,t,a;varying vec3 w,nr,lp;void main(){float s=dot(w-p0,n)*sgn;if(s>0.)discard;
 float rim=smoothstep(-1.1,0.,s),f=1.-abs(dot(normalize(nr),normalize(cameraPosition-w)));f*=f;
 float an=atan(lp.z,lp.x),g=max(step(.95,fract(lp.y*7.-t*.6+.04*sin(an*9.+t*5.))),step(.975,fract(an*3.8197+t*.05)));
 float al=(f*.13+g*.1*(1.-lp.y*.5)+rim*rim*.55+smoothstep(.06,0.,lp.y)*.3)*a;gl_FragColor=vec4(mix(col,vec3(1.),rim*rim*rim*.45),al);}`;
const domeG=new THREE.SphereGeometry(1,40,14,0,Math.PI*2,0,Math.PI/2);
const dome=sgn=>{const u=uni(0xffffff,sgn),m=new THREE.Mesh(domeG,shader(u,DOME));m.frustumCulled=false;m.renderOrder=3;m.visible=false;m.userData.noflash=true;scene.add(m);return{m,u}};
const mine=dome(1),theirs=dome(-1);
const crackTex=(()=>{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.strokeStyle='#fff';x.lineCap='round';
 const branch=(px,py,an,w,len)=>{for(let i=0;i<len&&w>.5;i++){const l=rnd(30,14),nx=px+Math.cos(an)*l,ny=py+Math.sin(an)*l;x.lineWidth=w;x.beginPath();x.moveTo(px,py);x.lineTo(nx,ny);x.stroke();px=nx;py=ny;an+=rnd(.7,-.7);w*=.82;if(Math.random()<.28)branch(px,py,an+(Math.random()<.5?1:-1)*rnd(1.3,.7),w*.6,4)}};
 for(let i=0;i<14;i++)branch(256,256,i/14*6.283+rnd(.3,-.3),rnd(9,6),12);return new THREE.CanvasTexture(c)})();
const fu={...uni(0xffffff,1),col2:{value:new THREE.Color},map:{value:crackTex},grow:{value:0}};
const floor=new THREE.Mesh(new THREE.PlaneGeometry(24,24).rotateX(-Math.PI/2),shader(fu,`uniform vec3 col,col2,n,p0;uniform sampler2D map;uniform float t,a,grow;varying vec3 w,nr,lp;void main(){
 float d=dot(w-p0,n),r=length(lp.xz)/12.;vec3 c=d>0.?col2:col;float k=texture2D(map,vec2(lp.x,-lp.z)/24.+.5).a*smoothstep(grow,grow-.15,r)*(1.-r);
 float seam=exp(-abs(d+.18*sin(dot(w.xz,vec2(n.z,-n.x))*5.+t*14.))*5.)*(1.-r);
 float al=(k*(.75+.35*sin(t*9.-r*18.))+seam*.55)*a;gl_FragColor=vec4(mix(c,vec3(1.),min(1.,seam+k*.25)),al);}`));
floor.position.y=.09;floor.frustumCulled=false;floor.renderOrder=2;floor.visible=false;floor.userData.noflash=true;scene.add(floor);

// ---------- экран ----------
const cv=document.createElement('canvas');cv.id='xclash';cv.hidden=true;cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:1';document.body.append(cv);
const g=cv.getContext('2d');let W=0,H=0;
const size=()=>{const s=lite()?.4:.6,w=Math.round(innerWidth*s),h=Math.round(innerHeight*s);if(w!==W||h!==H){cv.width=W=w;cv.height=H=h}};
let st_=null,end=null,clock=0,drawn=0;
const jag=(x0,y0,x1,y1,amp,n)=>{g.moveTo(x0,y0);for(let i=1;i<n;i++){const k=i/n;g.lineTo(x0+(x1-x0)*k+rnd(amp,-amp),y0+(y1-y0)*k+rnd(amp,-amp)*.5)}g.lineTo(x1,y1)};
const stroke=(col,w,a)=>{g.strokeStyle=col;g.lineWidth=w;g.globalAlpha=a;g.stroke()};
const word=(s,x,y,px,col,align='center')=>{g.font=`italic 800 ${px}px Rubik,system-ui,sans-serif`;g.textAlign=align;g.lineJoin='round';g.strokeStyle='#05020a';g.lineWidth=px*.2;g.strokeText(s,x,y);g.shadowColor=col;g.shadowBlur=px*.5;g.fillStyle='#fff';g.fillText(s,x,y);g.shadowBlur=0};
const sparks=[];
function front(c){const s=st_,t=c.t,u=H/400;g.clearRect(0,0,W,H);
 s.k+=(clamp(c.p/100,0,1)-s.k)*.2;const x=W*(.1+.8*s.k),lean=H*.12,slam=ease(t/.55),xt=x+lean,xb=x-lean;
 // половины давят с краёв, при раскрытии — въезжают и сталкиваются
 for(const[col,from,dir]of[[s.a,0,1],[s.b,W,-1]]){const off=(1-slam)*-dir*W*.6;const gr=g.createLinearGradient(from+off,0,(xt+xb)/2+off,0);gr.addColorStop(0,col);gr.addColorStop(.45,col+'00');gr.addColorStop(.8,col+'00');gr.addColorStop(1,col);
  g.globalAlpha=t<.9?.5-t*.35:.19;g.fillStyle=gr;g.beginPath();g.moveTo(from+off,0);g.lineTo(xt+off,0);g.lineTo(xb+off,H);g.lineTo(from+off,H);g.fill()}
 g.globalCompositeOperation='lighter';
 // фронт: три ломаные и ветви трещин в чужую сторону
 if(slam>.9){for(const[col,w,a,dx]of[[s.a,9,.28,-7],[s.b,9,.28,7],['#ffffff',2,.85,0]]){g.beginPath();jag(xt+dx*u,0,xb+dx*u,H,9*u,14);stroke(col,w*u,a)}
  for(let i=0,n=lite()?5:10;i<n;i++){const k=(i+rnd(.8,.1))/n,y=H*k,px=xt+(xb-xt)*k,dir=i%2?1:-1,len=W*rnd(.13,.03)*(1+Math.max(0,(dir>0?s.k-.5:.5-s.k))*2.4);g.beginPath();jag(px,y,px+dir*len,y+rnd(60,-60)*u,11*u,6);stroke(dir>0?s.a:s.b,3.2*u,.75);stroke('#ffffff',1*u,.6)}
  if(!lite()&&sparks.length<50)for(let i=0;i<3;i++){const k=Math.random(),dir=Math.random()<.5?1:-1;sparks.push({x:xt+(xb-xt)*k,y:H*k,vx:dir*rnd(420,90)*u,vy:rnd(150,-260)*u,l:rnd(.45,.2),c:dir>0?s.a:s.b})}}
 for(let i=sparks.length-1;i>=0;i--){const q=sparks[i];q.l-=1/30;if(q.l<=0){sparks.splice(i,1);continue}g.beginPath();g.moveTo(q.x,q.y);q.x+=q.vx/30;q.y+=q.vy/30;q.vy+=600*u/30;g.lineTo(q.x,q.y);stroke(q.c,2.5*u,Math.min(1,q.l*4))}
 g.globalCompositeOperation='source-over';
 // удар при столкновении и названия миров
 if(t>.5&&t<.9){g.globalAlpha=(.9-t)*2;g.fillStyle='#fff';g.fillRect(0,0,W,H)}
 if(t<2){const k=ease((t-.25)/.35),out=ease((t-1.7)/.3),px=Math.min(34*u,W*.045);g.globalAlpha=k*(1-out);
  word(s.na,W*.05-(1-k)*W*.4,H*.68,px,s.a,'left');word(s.nb,W*.95+(1-k)*W*.4,H*.82,px,s.b,'right');word('ПРОТИВ',W/2,H*.755,px*.55,'#ffffff')}
 g.globalAlpha=1}
// финал: проигравшая половина лопается на осколки, победный цвет заливает экран
function makeEnd(win){const s=st_,x=W*(.1+.8*s.k),x0=win>0?x:0,x1=win>0?W:x,sh=[];
 const tri=(a0,a1)=>{const nx=4,ny=3,pt=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)pt.push([a0+(a1-a0)*i/nx+(i&&i<nx?rnd(W*.04,-W*.04):0),H*j/ny+(j&&j<ny?rnd(H*.09,-H*.09):0)]);
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=j*(nx+1)+i;for(const t of[[pt[k],pt[k+1],pt[k+nx+2]],[pt[k],pt[k+nx+2],pt[k+nx+1]]]){const cx=(t[0][0]+t[1][0]+t[2][0])/3,cy=(t[0][1]+t[1][1]+t[2][1])/3;sh.push({p:t.map(q=>[q[0]-cx,q[1]-cy]),x:cx,y:cy,vx:(cx-x)*rnd(2.2,.6),vy:(cy-H/2)*rnd(1.6,.3)-rnd(H*.5),r:0,vr:rnd(5,-5),c:win>0?s.b:win<0?s.a:cx<x?s.a:s.b})}}};
 if(win)tri(x0,x1);else tri(0,W);
 return{win,t:0,x,sh,a:s.a,b:s.b}}
function finale(e,dt){e.t+=dt;const t=e.t,u=H/400,col=e.win>0?e.a:e.win<0?e.b:'#ffffff';g.clearRect(0,0,W,H);
 if(e.win){const k=ease(t/.45),edge=e.win>0?e.x+(W*1.1-e.x)*k:e.x-(e.x+W*.1)*k,from=e.win>0?0:W;g.globalAlpha=.55*(1-ease((t-.3)/.6));g.fillStyle=col;g.fillRect(Math.min(from,edge),0,Math.abs(edge-from),H);
  g.beginPath();jag(edge,0,edge,H,14*u,14);stroke('#ffffff',7*u,1-ease((t-.35)/.4))}
 const fade=1-ease((t-.6)/.7);
 for(const q of e.sh){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=H*2.4*dt;q.r+=q.vr*dt;const c=Math.cos(q.r),s=Math.sin(q.r);g.beginPath();for(let i=0;i<3;i++){const[px,py]=q.p[i],X=q.x+px*c-py*s,Y=q.y+px*s+py*c;i?g.lineTo(X,Y):g.moveTo(X,Y)}g.closePath();g.globalAlpha=.26*fade;g.fillStyle=q.c;g.fill();stroke('#ffffff',1.4*u,.8*fade)}
 const k=ease(t/.25);g.globalAlpha=k*(1-ease((t-1.2)/.35));const px=Math.min(52*u,W*.07)*(1.7-.7*k);
 word(e.win>0?'ТЕРРИТОРИЯ ВЗЯТА':e.win<0?'ТЕРРИТОРИЯ РАЗРУШЕНА':'НИЧЬЯ',W/2,H*.36,px,col);g.globalAlpha=1}

// ---------- ход ----------
const boss=()=>foes.includes(S.bossE)?S.bossE:foes.find(e=>BOSS[e.kind]);
function off(){st_=end=null;mine.m.visible=theirs.m.visible=floor.visible=false;cv.hidden=true;sparks.length=0;g.clearRect(0,0,W,H)}
function begin(c,e){const L=DOMAIN.LIST[c.k],a=DOMAIN.hex(L.c),b=DOMAIN.hex(BOSS[e.kind].c);off();
 st_={c,e,k:.5,a:hex(a),b:hex(b),na:L.n,nb:BOSS[e.kind].n,m:new V3,n:new V3(c.u.x,0,c.u.z)};
 mine.u.col.value.setHex(a);theirs.u.col.value.setHex(b);fu.col.value.setHex(a);fu.col2.value.setHex(b);
 document.querySelector('#ccracks path')?.setAttribute('stroke',hex(b));
 mine.m.visible=theirs.m.visible=floor.visible=true;cv.hidden=false;size()}
function place(m,n,k,ra,rb,aa,ab){mine.m.position.set(m.x-n.x*(ra-1.6),0,m.z-n.z*(ra-1.6));theirs.m.position.set(m.x+n.x*(rb-1.6),0,m.z+n.z*(rb-1.6));mine.m.scale.set(ra,ra*.72,ra);theirs.m.scale.set(rb,rb*.72,rb);mine.u.a.value=aa;theirs.u.a.value=ab;
 for(const u of[mine.u,theirs.u,fu]){u.p0.value.copy(m);u.n.value.copy(n);u.t.value=clock}}
const fxPrev=fxTick;fxTick=function(dt){fxPrev(dt);
 const c=S.clash,live=S.mode==='play';
 if(c&&(!st_||st_.c!==c)){const e=boss();if(e)begin(c,e)}
 if(!st_)return;
 if(!live){if(S.mode==='pause'){cv.hidden=true}else off();return}
 const d=Math.min(.05,dt);clock+=d;cv.hidden=false;const s=st_;
 if(c){if(!c.z)return;s.m.set(c.z.x,0,c.z.z);s.n.set(Math.sin(c.z.a),0,Math.cos(c.z.a));
  const k=clamp(c.p/100,0,1),grow=ease((c.t-.1)/.6),shake=1+Math.sin(clock*31)*.012;
  place(s.m,s.n,k,(5.5+5*k)*(.2+.8*grow)*shake,(5.5+5*(1-k))*(.2+.8*grow)/shake,grow,grow);
  floor.position.set(s.m.x,.09,s.m.z);fu.grow.value=ease((c.t-.45)/1.4)*1.15;fu.a.value=grow;
  if((drawn-=d)<=0){drawn=1/32;size();front(c)}return}
 // битва кончилась: определяем исход по тому, что выставила игра
 if(!end){const win=S.third>0?0:S.bossDom>0?-1:1;end=makeEnd(win);end.m=s.m.clone();end.n=s.n.clone()}
 finale(end,d);const t=end.t,o=ease(t/.8),f=1-ease((t-.35)/.9),w=end.win;
 place(end.m,end.n,0,w>0?8+22*o:w<0?8*(1-o*.7):8+o*5,w<0?8+22*o:w>0?8*(1-o*.7):8+o*5,w<0?f*Math.abs(Math.sin(t*30))*(1-o):f,w>0?f*Math.abs(Math.sin(t*30))*(1-o):f);
 // победивший купол переезжает фронт
 mine.u.p0.value.addScaledVector(end.n,w*o*30);theirs.u.p0.value.addScaledVector(end.n,w*o*30);fu.a.value=f;
 if(t>1.6)off()};

// ---------- камера ----------
const eye=new V3,dirv=new V3,to=new V3,look=new V3,at=new V3;let side=1,sideFor=null;
const camPrev=cam;cam=function(dt){camPrev(dt);const c=S.clash;if(!c||S.mode!=='play'||S.fin)return;const e=boss();if(!e)return;
 const q=e.m.g.position;
 if(c.t<1.8){const dx=q.x-pos.x,dz=q.z-pos.z,l=Math.hypot(dx,dz)||1,px=-dz/l,pz=dx/l,far=clamp(l*.85,6,11),len=Math.hypot(far,1.2);
  eye.set((pos.x+q.x)/2,pos.y+1.5,(pos.z+q.z)/2);
  const room=s=>ray(eye,dirv.set(px*s*far/len,1.2/len,pz*s*far/len),len+.35,'cam').t-.3;
  if(sideFor!==c){sideFor=c;side=room(1)>=room(-1)?1:-1}
  const r=clamp(room(side),2.5,len),w=ease(c.t/.4)*(1-ease((c.t-1.35)/.45));
  to.set(eye.x+px*side*far/len*r,eye.y+1.2/len*r,eye.z+pz*side*far/len*r);
  camera.getWorldDirection(look).multiplyScalar(5).add(camera.position);camera.position.lerp(to,w);camera.lookAt(look.lerp(at.set(eye.x,eye.y-.2,eye.z),w))}
 const tense=c.t<.6?0:.012+Math.max(0,50-c.p)/1400;camera.position.x+=rnd(tense,-tense);camera.position.y+=rnd(tense,-tense)};
const clearPrev=resetCombat;resetCombat=function(){clearPrev();off()};
})();
