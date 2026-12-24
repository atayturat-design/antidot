// guns3 — эффекты оружия и боя: вспышки, трассеры, гильзы, дым, искры, следы, взрывы, клинки, отдача, звук.
// Только зрелище: урон, перезарядки и шансы не меняются. Все частицы — из заранее созданных пулов, три вызова отрисовки.
(()=>{
const lite=()=>document.body.classList.contains('lite');
const R=(a,b)=>a+Math.random()*(b-a);

// ================= КАРТИНКА ЧАСТИЦ: 8 форм в одном полотне =================
const atlas=(()=>{const C=128,cv=document.createElement('canvas');cv.width=C*4;cv.height=C*2;const x=cv.getContext('2d');
 const cell=(i,f)=>{x.save();x.translate((i%4)*C+C/2,(i/4|0)*C+C/2);f();x.restore()};
 const dot=(px,py,r,stops)=>{const g=x.createRadialGradient(px,py,0,px,py,r);for(const[k,c]of stops)g.addColorStop(k,c);x.fillStyle=g;x.beginPath();x.arc(px,py,r,0,7);x.fill()};
 let s=11;const sr=()=>(s=(s*16807)%2147483647)/2147483647;
 // 0 мягкий свет
 cell(0,()=>dot(0,0,62,[[0,'rgba(255,255,255,1)'],[.25,'rgba(255,255,255,.75)'],[1,'rgba(255,255,255,0)']]));
 // 1 клуб дыма
 cell(1,()=>{for(let i=0;i<34;i++){const a=sr()*6.28,d=sr()*34,r=14+sr()*18,v=170+sr()*85|0;dot(Math.cos(a)*d,Math.sin(a)*d,r,[[0,`rgba(${v},${v},${v},.5)`],[.7,`rgba(${v},${v},${v},.22)`],[1,`rgba(${v},${v},${v},0)`]])}});
 // 2 язык огня
 cell(2,()=>{for(let i=0;i<26;i++){const a=sr()*6.28,d=sr()*30,r=10+sr()*20;dot(Math.cos(a)*d,Math.sin(a)*d,r,[[0,'rgba(255,255,255,.85)'],[.55,'rgba(225,225,225,.4)'],[1,'rgba(200,200,200,0)']])}});
 // 3 звезда вспышки
 cell(3,()=>{dot(0,0,30,[[0,'rgba(255,255,255,1)'],[1,'rgba(255,255,255,0)']]);x.fillStyle='#fff';for(let i=0;i<9;i++){const l=i%3?30+sr()*14:52+sr()*9,w=i%3?5:8;x.save();x.rotate(i/9*6.283+sr()*.3);x.beginPath();x.moveTo(0,-w);x.lineTo(l,0);x.lineTo(0,w);x.fill();x.restore()}});
 // 4 штрих (искра, трассер, порез)
 cell(4,()=>{x.scale(1,.2);dot(0,0,61,[[0,'rgba(255,255,255,1)'],[.45,'rgba(255,255,255,.85)'],[1,'rgba(255,255,255,0)']])});
 // 5 кольцо
 cell(5,()=>{const g=x.createRadialGradient(0,0,34,0,0,62);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.7,'rgba(255,255,255,.95)');g.addColorStop(.82,'rgba(255,255,255,.5)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,62,0,7);x.fill()});
 // 6 копоть с трещинами
 cell(6,()=>{for(let i=0;i<22;i++){const a=sr()*6.28,d=sr()*26,r=12+sr()*20;dot(Math.cos(a)*d,Math.sin(a)*d,r,[[0,'rgba(255,255,255,.7)'],[1,'rgba(255,255,255,0)']])}x.strokeStyle='rgba(255,255,255,.9)';x.lineCap='round';for(let i=0;i<11;i++){let an=i/11*6.283,px=0,py=0;x.beginPath();x.moveTo(0,0);for(let k=0;k<4;k++){an+=sr()*.8-.4;px+=Math.cos(an)*14.5;py+=Math.sin(an)*14.5;x.lineTo(px,py)}x.lineWidth=2+sr()*2;x.stroke()}});
 // 7 осколок
 cell(7,()=>{x.fillStyle='#fff';x.beginPath();x.moveTo(-34,-20);x.lineTo(8,-38);x.lineTo(40,4);x.lineTo(6,36);x.lineTo(-28,18);x.fill()});
 const t=new THREE.CanvasTexture(cv);t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;return t})();

const VS=`attribute vec3 iPos,iVel;attribute vec4 iCol,iDat;varying vec2 vUv;varying vec4 vCol;
void main(){vCol=iCol;float cell=iDat.y,size=iDat.x,rot=iDat.z,st=iDat.w;
 vUv=vec2((mod(cell,4.)+uv.x)/4.,1.-(floor(cell/4.)+1.-uv.y)/2.);
 vec2 q=position.xy;float c=cos(rot),s=sin(rot);
 if(st<0.){vec2 r=vec2(c*q.x-s*q.y,s*q.x+c*q.y)*size;gl_Position=projectionMatrix*viewMatrix*vec4(iPos+vec3(r.x,0.,r.y),1.);return;}
 vec4 mv=viewMatrix*vec4(iPos,1.);
 if(st>0.){vec3 vv=(viewMatrix*vec4(iVel,0.)).xyz;float l=length(vv.xy);vec2 d=l>1e-4?vv.xy/l:vec2(c,s);
  float len=size+l*st;mv.xy+=d*q.x*len+vec2(-d.y,d.x)*q.y*size;}
 else mv.xy+=vec2(c*q.x-s*q.y,s*q.x+c*q.y)*size;
 gl_Position=projectionMatrix*mv;}`;
const FS=`uniform sampler2D map;varying vec2 vUv;varying vec4 vCol;void main(){vec4 t=texture2D(map,vUv);float a=t.a*vCol.a;if(a<.012)discard;gl_FragColor=vec4(vCol.rgb*t.rgb,a);}`;

function layer(n,add,order){
 const base=new THREE.PlaneGeometry(1,1),g=new THREE.InstancedBufferGeometry();g.index=base.index;g.setAttribute('position',base.attributes.position);g.setAttribute('uv',base.attributes.uv);
 const at=(name,k)=>{const a_=new THREE.InstancedBufferAttribute(new Float32Array(n*k),k);a_.setUsage(THREE.DynamicDrawUsage);g.setAttribute(name,a_);return a_};
 const P=at('iPos',3),V=at('iVel',3),C=at('iCol',4),D=at('iDat',4);g.instanceCount=0;
 const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{map:{value:atlas}},vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,polygonOffset:order<3,polygonOffsetFactor:-5}));
 m.frustumCulled=false;m.renderOrder=order;m.visible=false;m.userData.noflash=true;scene.add(m);
 const list=Array.from({length:n},()=>({on:false}));let next=0,live=0;
 function emit(){let q=list[next];for(let i=0;i<n&&q.on;i++){next=(next+1)%n;q=list[next]}next=(next+1)%n;if(!q.on)live++;
  q.on=true;q.x=q.y=q.z=q.vx=q.vy=q.vz=0;q.t=0;q.d=.3;q.s0=.2;q.s1=.2;q.r=q.g=q.b=1;q.r2=-1;q.a=1;q.rot=Math.random()*6.283;q.spin=0;q.cell=0;q.st=0;q.gr=0;q.drag=0;q.floor=false;q.in=0;q.hold=0;return q}
 function tick(dt){let k=0;if(live)for(const q of list){if(!q.on)continue;q.t+=dt;if(q.t<0)continue;const u=q.t/q.d;if(u>=1){q.on=false;live--;continue}
   if(q.drag){const f=Math.exp(-q.drag*dt);q.vx*=f;q.vy*=f;q.vz*=f}q.vy-=q.gr*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;
   if(q.floor&&q.y<.04){q.y=.04;if(q.vy<0){q.vy*=-.35;q.vx*=.55;q.vz*=.55;q.spin*=.4}}q.rot+=q.spin*dt;
   const e=1-(1-u)*(1-u),size=q.s0+(q.s1-q.s0)*e,al=q.a*(q.in&&u<q.in?u/q.in:u<q.hold?1:1-(u-q.hold)/(1-q.hold));
   P.array[k*3]=q.x;P.array[k*3+1]=q.y;P.array[k*3+2]=q.z;V.array[k*3]=q.vx;V.array[k*3+1]=q.vy;V.array[k*3+2]=q.vz;
   const c=k*4;if(q.r2<0){C.array[c]=q.r;C.array[c+1]=q.g;C.array[c+2]=q.b}else{C.array[c]=q.r+(q.r2-q.r)*u;C.array[c+1]=q.g+(q.g2-q.g)*u;C.array[c+2]=q.b+(q.b2-q.b)*u}C.array[c+3]=al;
   D.array[c]=size;D.array[c+1]=q.cell;D.array[c+2]=q.rot;D.array[c+3]=q.st;k++}
  g.instanceCount=k;m.visible=k>0;if(k)for(const a_ of[P,V,C,D]){a_.updateRange.count=k*a_.itemSize;a_.needsUpdate=true}}
 return{emit,tick,clear(){for(const q of list)q.on=false;live=0;g.instanceCount=0;m.visible=false},get live(){return live}}}

const ground=layer(40,false,1.5),mist=layer(220,false,3),fire_=layer(320,true,4);
const col=(q,h,h2)=>{q.r=(h>>16&255)/255;q.g=(h>>8&255)/255;q.b=(h&255)/255;if(h2!==undefined){q.r2=(h2>>16&255)/255;q.g2=(h2>>8&255)/255;q.b2=(h2&255)/255}return q};
const at=(q,p)=>{q.x=p.x;q.y=p.y;q.z=p.z;return q};

// ---- кирпичики ----
function glowAt(p,size,color,dur=.08,a=1,cell=0){const q=at(fire_.emit(),p);col(q,color);q.d=dur;q.s0=size*.75;q.s1=size*1.15;q.a=a;q.cell=cell;return q}
function smokeAt(p,color,s0,s1,dur,a,vx=0,vy=.4,vz=0,drag=1.5){const q=at(mist.emit(),p);col(q,color);q.cell=1;q.d=dur;q.s0=s0;q.s1=s1;q.a=a;q.in=.08;q.vx=vx;q.vy=vy;q.vz=vz;q.drag=drag;q.spin=R(-1.2,1.2);return q}
function sparks(p,n,dx,dy,dz,sp,color=0xffd070,dur=.32,w=.045){if(lite())n=Math.ceil(n/2);for(let i=0;i<n;i++){const q=at(fire_.emit(),p);col(q,color,0xff3000);q.cell=4;q.st=.035;q.d=dur*R(.6,1.4);q.s0=w*R(.8,1.5);q.s1=w*.4;q.gr=13;q.drag=1.6;q.floor=true;q.hold=.35;
  q.vx=(dx+R(-.75,.75))*sp*R(.35,1);q.vy=(dy+R(-.35,.95))*sp*R(.35,1);q.vz=(dz+R(-.75,.75))*sp*R(.35,1)}}
function chips(p,n,color,sp,size,dx=0,dz=0){if(lite())n=Math.ceil(n/2);for(let i=0;i<n;i++){const q=at(mist.emit(),p);col(q,color);q.cell=7;q.d=R(.6,1.3);q.s0=q.s1=size*R(.5,1.5);q.gr=14;q.floor=true;q.hold=.75;q.spin=R(-14,14);q.vx=(dx+R(-1,1))*sp*R(.3,1);q.vy=R(.4,1.3)*sp;q.vz=(dz+R(-1,1))*sp*R(.3,1)}}
function ring(p,color,s0,s1,dur,a=.8,flat=true){const q=at(fire_.emit(),p);col(q,color);q.cell=5;q.d=dur;q.s0=s0;q.s1=s1;q.a=a;q.st=flat?-1:0;if(flat)q.y=Math.max(.06,p.y);return q}
function scorch(x,z,size,color=0x060302,a=.82,dur=18){const q=ground.emit();q.x=x;q.z=z;q.y=.045+Math.random()*.008;col(q,color);q.cell=6;q.st=-1;q.d=dur;q.s0=size*.9;q.s1=size;q.a=a;q.hold=.75}
// отсвет на полу — дешёвая замена источнику света
function floorLight(x,z,size,color,dur,a){if(lite())return;const q=fire_.emit();q.x=x;q.z=z;q.y=.07;col(q,color);q.st=-1;q.d=dur;q.s0=size;q.s1=size*1.15;q.a=a}

// ================= ЗВУК (поверх записанных) =================
const can=()=>ac&&opt.snd;
function noiz(type,f0,f1,dur,vol,delay=0,q=1,echo=false){if(!can())return;const n=ac.currentTime+delay,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;s.loop=true;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,n);f.frequency.exponentialRampToValueAtTime(Math.max(20,f1),n+dur);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(vol,n+.004);g.gain.exponentialRampToValueAtTime(.0001,n+dur);s.connect(f);f.connect(g);g.connect(bus);if(echo)g.connect(wet);s.start(n,Math.random());s.stop(n+dur+.05)}
function beep(type,f0,f1,dur,vol,delay=0,echo=false){if(!can())return;const n=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,n);o.frequency.exponentialRampToValueAtTime(Math.max(1,f1),n+dur);g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(vol,n+.004);g.gain.exponentialRampToValueAtTime(.0001,n+dur);o.connect(g);g.connect(bus);if(echo)g.connect(wet);o.start(n);o.stop(n+dur+.05)}
const last={},gate=(k,ms)=>{const n=performance.now();if(n-(last[k]||0)<ms)return false;last[k]=n;return true};
const SND={
 kick(w){if(!gate('kick',60))return;if(w==='shotgun'){beep('sine',90,28,.34,.5);noiz('lowpass',900,70,.75,.2,.05,.7,true)}else if(w==='rifle'){beep('sine',120,45,.09,.2);noiz('highpass',3800,2000,.03,.12)}else if(w==='pistol'){beep('sine',130,40,.14,.3);noiz('lowpass',1500,200,.4,.09,.05,.7,true)}},
 ric(){if(!gate('ric',260)||Math.random()<.45)return;const f=R(1900,3400);beep('sine',f,f*R(.35,.55),R(.18,.34),.035,.01,true)},
 tink(){if(!gate('tink',90))return;const f=R(3600,5200);beep('triangle',f,f*.96,.04,.03,.42);beep('triangle',f*1.22,f*1.18,.05,.02,.54)},
 magOut(){noiz('bandpass',2600,1200,.05,.3,0,3);beep('square',420,210,.05,.06,.01);noiz('lowpass',700,150,.1,.2,.33)},
 magIn(){noiz('bandpass',1500,700,.06,.4,0,3);beep('sine',180,90,.08,.2);noiz('highpass',3200,2400,.025,.18,.05)},
 slide(){noiz('bandpass',3200,1400,.06,.32,0,4);noiz('bandpass',1800,3800,.05,.34,.09,4);beep('square',950,700,.03,.05,.13)},
 shell(){noiz('bandpass',1100,600,.05,.34,0,4);beep('triangle',720,430,.05,.09,.015)},
 ready(){beep('triangle',1500,2100,.05,.07);beep('triangle',2300,2300,.04,.045,.05)},
 draw(w){if(w==='katana'){noiz('bandpass',1800,7500,.28,.2,0,5);beep('sine',2900,3300,.45,.035,.12,true)}else if(w==='axe'){noiz('lowpass',900,200,.18,.26);beep('sine',210,120,.12,.14,.08)}else if(w==='knife'){noiz('bandpass',3000,6500,.12,.16,0,4)}else{noiz('bandpass',2000,900,.05,.24,0,3);noiz('bandpass',2800,1600,.05,.22,.1,3);if(w==='shotgun')beep('sine',150,70,.09,.14,.1)}},
 whoosh(w){noiz('bandpass',w==='axe'?350:700,w==='axe'?1400:3600,w==='axe'?.26:.15,w==='axe'?.3:.18,.02,1.6)},
 cut(w){if(!gate('cut',70))return;if(w==='axe'){beep('sine',120,36,.22,.42);noiz('lowpass',800,90,.18,.3)}else{noiz('highpass',5200,2200,.07,.16);beep('triangle',2500,1500,.09,.03,0,true)}},
 boom(){if(!gate('boom3',140))return;beep('sine',70,22,1.1,.6);noiz('lowpass',420,45,1.7,.34,.06,.8,true);for(let i=0;i<9;i++)noiz('bandpass',R(900,3600),R(300,800),R(.02,.06),R(.05,.12),R(.18,1.05),5);beep('sine',5200,5000,.9,.012,.1)},
 thud(big){if(!gate('thud',110))return;beep('sine',big?70:105,30,big?.32:.16,big?.4:.2);noiz('lowpass',600,90,big?.3:.14,big?.26:.14)}};

// ================= ВСПЫШКА НА ЭКРАНЕ =================
const veil=document.createElement('div');veil.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:2;opacity:0;background:radial-gradient(ellipse at 50% 50%,#ffd08000 30%,#ff8a2c70 75%,#c0300090)';document.body.insertBefore(veil,$('hud'));
const flashScreen=(a,ms)=>veil.animate?.([{opacity:a},{opacity:0}],{duration:ms,easing:'ease-out'});

// ================= КАМЕРА: пружина отдачи =================
const K={p:0,pv:0,r:0,rv:0,z:0,zv:0,tr:0,t:0};
const kick=(pitch,roll,back)=>{K.pv+=pitch;K.rv+=roll;K.zv+=back};
const camPrev=cam;cam=function(dt){camPrev(dt);if(S.mode!=='play'||S.fin||S.castT>0||S.clash){K.p=K.pv=K.r=K.rv=K.z=K.zv=K.tr=0;return}
 const h=Math.min(dt,.033);for(const[v,vv,k,d]of[['p','pv',210,19],['r','rv',170,15],['z','zv',150,17]]){K[vv]+=(-k*K[v]-d*K[vv])*h;K[v]+=K[vv]*h}
 K.t+=dt;K.tr=Math.max(0,K.tr-dt*1.7);const t2=K.tr*K.tr;
 camera.rotateX(K.p+t2*.035*Math.sin(K.t*47));camera.rotateY(t2*.028*Math.sin(K.t*39+2));camera.rotateZ(K.r+t2*.05*Math.sin(K.t*31+4));camera.translateZ(K.z)};

// ================= ОРУЖИЕ В РУКАХ: крупнее и с бликами =================
const basic=c=>new THREE.MeshBasicMaterial({color:c});
const mats={steel:basic(0x9fb0c4),dim:basic(0x5d6b80),edge:basic(0xf2f8ff),red:basic(0xff2a3c),brass:basic(0xd9a84a),warm:basic(0xc9793a)};
function accent(k,m,parts){const g=hero.models[k];if(!g)return;const list=parts.map(([sx,sy,sz,x,y,z,rx=0])=>{const q=cube.clone().toNonIndexed();q.applyMatrix4(new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,0,0)),new V3(sx,sy,sz)));return q});
 const mesh=new THREE.Mesh(merge(list),mats[m]);mesh.userData.noflash=true;g.add(mesh);for(const q of list)q.dispose()}
// пистолет здесь не трогаем: его модель заменяется отдельно (models3)
accent('rifle','steel',[[.012,.012,.46,.039,.117,.1],[.012,.012,.46,-.039,.117,.1],[.022,.022,.34,0,.095,.52],[.042,.042,.04,0,.07,.76]]);
accent('shotgun','steel',[[.016,.016,.56,0,.112,.52],[.05,.05,.03,0,.08,.815]]);
accent('shotgun','warm',[[.066,.014,.22,0,.064,-.24,.2],[.092,.012,.18,0,.058,.42]]);
accent('katana','edge',[0,1,2,3,4,5,6,7].map(i=>{const k=i/8;return[.02,.012,.152,0,k*k*.11-(.03-k*.006),.17+i*.14,-k*.22]}));
accent('katana','red',[[.084,.084,.014,0,0,.112]]);
accent('axe','edge',[[.036,.085,.305,0,.29,.6]]);accent('axe','red',[[.066,.035,.08,0,0,-.06],[.066,.035,.08,0,0,-.2]]);
accent('knife','edge',[[.018,.012,.3,0,-.026,.24]]);
accent('crossbow','brass',[[.075,.02,.3,0,.05,.05]]);
const animPrev=heroAnim;heroAnim=function(h,dt,sp,aiming,s=S){animPrev(h,dt,sp,aiming,s);if(h!==hero)return;const w=s.w||'pistol';h.wp.scale.multiplyScalar(w==='katana'?1.1:w==='axe'?1.3:w==='pistol'||w==='knife'?1.38:1.22);h.wp.updateMatrix()};

// гильзы крупнее и лежат дольше
const debrisPrev=debris;debris=function(from,kind){debrisPrev(from,kind);const q=scraps[sci];q.m.scale.multiplyScalar(kind==='mag'?1.5:kind==='shell'?2.1:1.75);q.l=kind==='mag'?3.5:2.6;
 if(kind!=='mag'){q.v.multiplyScalar(1.15);if(!lite())glowAt(q.m.position,.22,0xffc860,.09,.7)}};

// ================= ВЫСТРЕЛ =================
const M_=new V3,F=new V3,P=new V3,aimEnd=new V3;let heat=0,shots=0,endT=-1,hasEnd=false;
function muzzle(w){hero.g.updateMatrixWorld(true);hero.muz.getWorldPosition(M_);
 F.set(Math.sin(S.face),0,Math.cos(S.face));if(hasEnd){F.copy(aimEnd).sub(M_);if(F.lengthSq()<.5)F.set(Math.sin(S.face),0,Math.cos(S.face));F.normalize()}
 const big=w==='shotgun',rf=w==='rifle';shots++;heat=Math.min(1.6,heat+(big?.8:rf?.16:.35));
 const rx=Math.cos(S.face),rz=-Math.sin(S.face);
 // ядро вспышки и звезда
 // чуть правее и впереди — чтобы вспышку не закрывала спина героя
 P.copy(M_).addScaledVector(F,.24);P.x-=rx*.16;P.z-=rz*.16;
 glowAt(P,big?2.7:rf?1.3:1.55,0xff8a28,big?.12:.085,.9);glowAt(P,big?1.1:.65,0xfff4d0,.07,1);
 glowAt(P,big?2.5:rf?1.35+(shots%2)*.5:1.7,0xffd880,.065,1,3);
 // языки пламени вперёд и вбок
 const tongue=(dx,dy,dz,len,wid,d=.06)=>{const q=at(fire_.emit(),P);col(q,0xffc060,0xff4000);q.cell=4;q.st=len/22;q.d=d;q.s0=wid;q.s1=wid*.5;q.vx=dx*22;q.vy=dy*22;q.vz=dz*22;q.x+=dx*len*.42;q.y+=dy*len*.42;q.z+=dz*len*.42;q.drag=60;q.hold=.4};
 tongue(F.x,F.y,F.z,big?2.6:rf?1.7:1.3,big?.8:.4,.075);
 for(const s of big?[-1,-.45,.45,1]:[-1,1])tongue(F.x*.6+rx*s*.8,F.y+R(-.1,.3),F.z*.6+rz*s*.8,big?R(1.1,1.7):R(.6,.85),big?.34:.24,.06);
 // искры и пороховой дым
 sparks(P,big?16:rf?2:5,F.x,F.y,F.z,big?15:10,0xffd880,big?.3:.18,.035);
 const n=lite()?(big?3:1):big?8:rf?1:3;for(let i=0;i<n;i++){const k=R(.1,big?1.3:.6);P.copy(M_).addScaledVector(F,k);const sp=big?R(2,7):R(1,3.5);smokeAt(P,i%2?0xb9b2aa:0x8d8680,.12,big?R(.9,1.4):R(.42,.66),R(.6,big?1.4:1),big?.38:.3,F.x*sp+R(-.5,.5),F.y*sp+R(.2,.8),F.z*sp+R(-.5,.5),3)}
 floorLight(M_.x+F.x*1.4,M_.z+F.z*1.4,big?8:rf?3.6:4.6,0xff8a30,big?.14:.08,big?.55:.34);
 if(big){flashScreen(.55,160);P.copy(M_).addScaledVector(F,1.1);ring(P,0xffd8a0,.25,1.7,.11,.3,false);if(pos.y-(S.by||0)<.3){for(let i=0;i<(lite()?3:8);i++){const a_=Math.atan2(F.x,F.z)+R(-.8,.8);P.set(pos.x+F.x*.8,.15,pos.z+F.z*.8);smokeAt(P,0x6a5c48,.2,R(.7,1.2),R(.5,.9),.32,Math.sin(a_)*R(2,6),R(.2,.8),Math.cos(a_)*R(2,6),4)}}}
 // отдача камеры
 if(big){kick(1.15,R(-.55,.55),7);buzz(60)}else if(rf){kick(.2,(shots%2?1:-1)*.16,.9)}else if(w==='crossbow'){kick(.35,.15,2)}else{kick(.45,R(-.2,.2),2)}
 SND.kick(w);if(w!=='crossbow')SND.tink();hasEnd=false}
window.GUNS3={muzzle,kick};

// ---- трассер и следы на окружении ----
const nrm=new V3;
function surface(p){if(p.y<.09)return nrm.set(0,1,0);for(const o of SOL){if(o.on===false||p.y>o.top+.06)continue;const dx=p.x-o.x,dz=p.z-o.z;
  if(o.hx){const ex=Math.abs(dx)-o.hx,ez=Math.abs(dz)-o.hz;if(ex>.12||ez>.12)continue;if(ex>-.12)return nrm.set(Math.sign(dx),0,0);if(ez>-.12)return nrm.set(0,0,Math.sign(dz))}
  else{const d=Math.hypot(dx,dz);if(Math.abs(d-o.r)<.12){nrm.set(dx/d,0,dz/d);nrm.barrel=!!o.barrel;return nrm}}}return null}
function impact(p,n){const floor=n.y>.5;P.copy(p).addScaledVector(n,.08);
 glowAt(P,1.25,0xffb050,.12,1);glowAt(P,1.05,0xfff6e0,.09,1,3);
 sparks(P,floor?8:12,n.x,n.y,n.z,floor?6:8,0xffe090,.38,.055);
 chips(P,floor?4:6,floor?0x2e261e:0x6c6258,3.6,.11,n.x*1.4,n.z*1.4);
 const k=lite()?1:3;for(let i=0;i<k;i++)smokeAt(P,floor?0x8a7a64:0xa59c90,.1,R(.8,1.4),R(.7,1.3),.55,n.x*R(.5,2.4)+R(-.4,.4),R(.3,1),n.z*R(.5,2.4)+R(-.4,.4),3.2);
 if(floor)scorch(p.x,p.z,R(.35,.55),0x0a0705,.6,12);SND.ric()}
const tracerPrev=tracer;tracer=function(from,to){tracerPrev(from,to);
 // первый след выстрела задаёт направление вспышки
 aimEnd.copy(to);hasEnd=true;
 const dx=to.x-from.x,dy=to.y-from.y,dz=to.z-from.z,l=Math.hypot(dx,dy,dz);if(l<.8)return;const ux=dx/l,uy=dy/l,uz=dz/l,sp=95,skip=Math.min(1.1,l*.3);
 for(const[w,c,a]of[[.17,0xff7a18,.8],[.055,0xfff6d8,1]]){const q=fire_.emit();col(q,c);q.cell=4;q.st=.026;q.s0=q.s1=w;q.a=a;q.x=from.x+ux*skip;q.y=from.y+uy*skip;q.z=from.z+uz*skip;q.vx=ux*sp;q.vy=uy*sp;q.vz=uz*sp;q.d=Math.max(.035,(l-skip)/sp);q.hold=.95}
 if(!lite()&&gate('trail',50))for(let i=1,n=Math.min(5,l/2.5|0);i<=n;i++){const k=skip+(l-skip)*i/(n+1);P.set(from.x+ux*k,from.y+uy*k,from.z+uz*k);smokeAt(P,0xc8c0b4,.07,.34,R(.3,.55),.2,0,.25,0)}
 const s=l<60&&surface(to);if(s&&gate('imp3',22)){const n=s.clone();impact(to.clone(),n)}};

const firePrev=fire;fire=function(t){const w=S.w,c0=S.cool,def=WPN[w];hasEnd=false;firePrev(t);if(!(S.cool>c0))return;
 if(def.melee)swing(w);else muzzle(w)};

// ================= КЛИНКИ =================
const BL={knife:[0xdfe8ff,0x8090a8],katana:[0xff5064,0x90001c],axe:[0xffb060,0xa03000]};
let slamT=-1,sweepT=0;
function swing(w){const n=S.comboN||0,[c1,c2]=BL[w]||BL.knife,rad=(WPN[w].range||2)*(w==='knife'?.62:.66),side=n===1?1:-1,cnt=lite()?6:13;
 SND.whoosh(w);
 // веер штрихов вслед за клинком
 for(let i=0;i<cnt;i++){const u=i/(cnt-1),an=S.face+side*(u-.5)*2.4,q=fire_.emit(),vert=n===2;
  const rr=rad*R(.85,1.12);q.x=pos.x+Math.sin(vert?S.face+(u-.5)*.25:an)*(vert?rad*(.35+Math.sin(u*2.6)*.7):rr);q.z=pos.z+Math.cos(vert?S.face+(u-.5)*.25:an)*(vert?rad*(.35+Math.sin(u*2.6)*.7):rr);q.y=pos.y+(vert?2.35-u*u*2.1:1.12+(u-.5)*(n===1?.55:-.55)+R(-.06,.06));
  const tx=vert?Math.sin(S.face)*.5:Math.cos(an)*side,tz=vert?Math.cos(S.face)*.5:-Math.sin(an)*side,ty=vert?-1:(n===1?.23:-.23);
  q.vx=tx*3.2;q.vy=ty*3.2;q.vz=tz*3.2;q.drag=7;q.cell=4;q.st=.2;q.s0=(w==='axe'?.2:w==='katana'?.11:.08)*(.5+u);q.s1=.02;col(q,u>.7?0xffffff:c1,c2);q.d=.13+u*.1;q.t=-.03-u*.09;q.a=.35+u*.6;q.hold=.3}
 sweepT=.16;
 if(w==='katana')kick(.1,side*-.5,0);else if(w==='axe'){kick(-.35,side*-.7,-1.5);slamT=.17}else kick(.05,side*-.25,0)}
function slam(){const f=Math.sin(S.face),g=Math.cos(S.face),x=pos.x+f*1.7,z=pos.z+g*1.7;if(pos.y-(S.by||0)>.4)return;P.set(x,.12,z);
 ring(P,0xffb868,.4,4.2,.3,.6);chips(P,14,0x3a2c20,5.5,.13);sparks(P,9,0,.8,0,6,0xffc070,.3);
 for(let i=0;i<(lite()?3:9);i++){const an=i/9*6.283;smokeAt(P,0x6e5c46,.25,R(.8,1.5),R(.6,1.1),.42,Math.sin(an)*R(2,5),R(.2,1),Math.cos(an)*R(2,5),3.5)}
 scorch(x,z,R(1.5,1.9),0x050302,.8,9);kick(-.5,R(-.4,.4),2.5);SND.thud(true);buzz(45)}

// ================= ПОПАДАНИЯ И ПАДЕНИЯ =================
const dmgPrev=damage;damage=function(e,d,o={}){const was=e.hp;dmgPrev(e,d,o);if(!(was>0)||!(e.hp<was)||e.k.fixed&&e.kind!=='core'||o.summon)return;
 const p=e.m.g.position,dead=e.hp<=0,q2=e.a2;center(e,M_);const dist=Math.hypot(p.x-pos.x,p.z-pos.z)||1,ux=(p.x-pos.x)/dist,uz=(p.z-pos.z)/dist;
 if(o.melee){const w=S.w;if(gate('mhit',40)){const an=(S.comboN===2?1.45:S.comboN===1?.5:-.5)+R(-.2,.2),rx=Math.cos(S.yaw),rz=-Math.sin(S.yaw),L_=w==='knife'?1.3:2.3;
    P.set(M_.x-ux*.45,M_.y+R(-.2,.2),M_.z-uz*.45);for(const[wd,c]of[[.34,w==='axe'?0xff7020:0xff1c38],[.09,0xffffff]]){const q=at(fire_.emit(),P);col(q,c);q.cell=4;q.vx=-rx*Math.cos(an)*.01;q.vz=-rz*Math.cos(an)*.01;q.vy=Math.sin(an)*.01;q.st=L_/.01;q.s0=wd;q.s1=wd*.15;q.d=.17;q.hold=.35}
    glowAt(P,1,w==='axe'?0xffa050:0xffffff,.07,.85,3);sparks(P,w==='axe'?10:6,ux,.3,uz,6,w==='katana'?0xffb0b0:0xffe0b0,.26,.035)}
   SND.cut(w);kick(w==='axe'?-.3:-.1,R(-.35,.35),w==='axe'?1.2:.5)}
 else if(o.dir){if(gate('ghit',30)){P.set(M_.x-o.dir.x*.4,M_.y+(o.crit?e.k.h*.35:R(-.25,.2)),M_.z-o.dir.z*.4);
    glowAt(P,o.crit?1.25:.72,o.crit?0xffd860:0xffe8c0,.08,1,3);
    smokeAt(P,0x2a2226,.15,R(.55,.85),R(.35,.6),.55,o.dir.x*2+R(-.5,.5),R(.2,.8),o.dir.z*2+R(-.5,.5),3);
    chips(P,3,0x16121a,4,.085,o.dir.x*2,o.dir.z*2);
    if(o.crit){P.y=M_.y+e.k.h*.35;ring(P,0xfff0b0,.2,1.7,.2,.85,false);sparks(P,8,o.dir.x,.4,o.dir.z,8,0xfff0a0,.3);kick(.2,R(-.3,.3),1)}}}
 // тело отзывается на тяжёлые удары: качается, скользит, поднимает пыль
 const heavy=S.w==='shotgun'&&o.dir&&dist<7||o.melee==='axe'||o.black;
 if(heavy&&!e.k.big){if(q2){q2.hit[1]+=5;q2.head[1]+=4}
  if(dead&&e.kb){e.kb.x*=1.35;e.kb.z*=1.35}
  if(gate('skid',60)&&!e.k.fly)for(let i=0;i<(lite()?2:5);i++){P.set(p.x+R(-.3,.3),.12,p.z+R(-.3,.3));smokeAt(P,0x6a5c4a,.2,R(.6,1),R(.5,.9),.34,ux*R(.5,2.5),R(.2,.7),uz*R(.5,2.5),2.5)}}
 else if(q2&&!e.k.big&&o.dir){q2.hit[1]+=1.6}};
const thudded=new WeakSet();
function falls(){for(const e of dying){if(thudded.has(e)||e.t<.52||e.k.fly||e.k.fixed||e.revive||e.kind==='bloater')continue;thudded.add(e);const g=e.m.g;if(Math.abs(g.position.y)>.6)continue;
  const big=e.k.big||e.k.h>1.6,bx=g.position.x-Math.sin(g.rotation.y)*e.k.h*.7,bz=g.position.z-Math.cos(g.rotation.y)*e.k.h*.7;
  for(let i=0,n=lite()?3:big?14:7;i<n;i++){const an=i/n*6.283;P.set(bx+Math.sin(an)*.35,.12,bz+Math.cos(an)*.35);smokeAt(P,0x74654e,.2,big?R(1.1,2):R(.6,1.05),R(.6,1.1),.36,Math.sin(an)*R(1,big?4:2.4),R(.1,.5),Math.cos(an)*R(1,big?4:2.4),3)}
  if(big){P.set(bx,.1,bz);ring(P,0xc09060,.6,5,.4,.4);K.tr=Math.min(1,K.tr+.45)}SND.thud(big)}
 for(const e of foes)if(thudded.has(e))thudded.delete(e)}

// ================= ВЗРЫВЫ =================
const burns=[];
function blastFx(p,r){const s=clamp(r/3.3,.85,1.9),low=lite(),c=P.set(p.x,Math.max(.6,p.y),p.z);
 glowAt(c,r*1.7,0xfff0c8,.1,.95);glowAt(c,r*2.4,0xff6a18,.36,.6);glowAt(c,r*1.1,0xffffff,.07,1,3);
 // огненный шар: плотные клубы (обычное смешивание) с горячим сердцем
 for(let i=0,n=low?8:24;i<n;i++){const an=R(0,6.283),el=R(-.1,1.35),v=R(2,9)*s,vx=Math.cos(an)*Math.cos(el)*v,vy=Math.sin(el)*v+R(0,1.5),vz=Math.sin(an)*Math.cos(el)*v;
  const q=at(mist.emit(),c);col(q,i%3?0xff8a18:0xffd050,0x6a1402);q.cell=2;q.d=R(.4,.85);q.s0=.7*s;q.s1=R(1.7,3)*s;q.a=.95;q.hold=.35;q.vx=vx;q.vy=vy;q.vz=vz;q.drag=5.5;q.spin=R(-3,3);
  if(i%2){const h=at(fire_.emit(),c);col(h,0xffb840,0xff2000);h.cell=2;h.d=R(.16,.36);h.s0=.4*s;h.s1=R(1,1.9)*s;h.a=.75;h.vx=vx*1.1;h.vy=vy*1.1;h.vz=vz*1.1;h.drag=5;h.spin=R(-4,4)}}
 // чёрный столб дыма
 for(let i=0,n=low?5:18;i<n;i++){P.set(p.x+R(-.8,.8)*s,R(.3,1.4),p.z+R(-.8,.8)*s);const q=smokeAt(P,i%3?0x141010:0x2a201c,.7*s,R(1.9,3.4)*s,R(1.8,3.2),.68,R(-1,1),R(1,3.6),R(-1,1),1.2);q.t=-R(.05,.45)}
 P.set(p.x,Math.max(.6,p.y),p.z);sparks(P,low?14:38,0,.55,0,15*s,0xffd060,.75,.06);
 chips(P,low?7:18,0x120c0a,9*s,.16);
 // горящие обломки с огненными хвостами
 for(let i=0,n=low?2:6;i<n;i++){const an=R(0,6.283),v=R(3,7)*s;burns.push({x:p.x,y:.8,z:p.z,vx:Math.sin(an)*v,vy:R(4,8),vz:Math.cos(an)*v,t:R(1,1.8),e:0,fly:true,s:R(.7,1.1)})}
 P.set(p.x,.09,p.z);ring(P,0xffc070,1,r*3.1,.42,.75);ring(P,0xff5010,.5,r*2.2,.65,.45);P.y=1;ring(P,0xfff0d8,.5,r*1.8,.18,.28,false);
 floorLight(p.x,p.z,r*3.4,0xff7a20,.55,.65);
 scorch(p.x,p.z,r*1.35,0x000000,.95,24);scorch(p.x,p.z,r*.7,0x000000,.9,24);
 for(let i=0,n=low?2:5;i<n;i++){const an=R(0,6.283),d=i?R(.7,r*.6):0;burns.push({x:p.x+Math.sin(an)*d,y:.15,z:p.z+Math.cos(an)*d,t:R(2.5,4.5),e:0,s:i?R(.5,.8):1})}
 while(burns.length>16)burns.shift();
 const dist=Math.hypot(p.x-pos.x,p.z-pos.z),near=clamp(1.4-dist/22,0,1);K.tr=Math.min(1,K.tr+near);kick(near*.6,R(-1,1)*near,near*4);if(near>.3)flashScreen(near*.8,450);SND.boom();buzz(110)}
function burnTick(dt){for(let i=burns.length-1;i>=0;i--){const b=burns[i];b.t-=dt;if(b.t<0){burns.splice(i,1);continue}b.e-=dt;
  if(b.fly){b.vy-=14*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;if(b.y<.15){b.y=.15;b.vx=b.vy=b.vz=0;b.fly=false;b.s*=.55;b.t=Math.min(b.t+R(.4,1.2),2.5)}}
  if(b.e>0)continue;b.e=b.fly?.028:lite()?.13:.05;const fade=Math.min(1,b.t);P.set(b.x+R(-.35,.35)*b.s,b.y+.15,b.z+R(-.35,.35)*b.s);
  const q=at(fire_.emit(),P);col(q,0xffa830,0xc01800);q.cell=2;q.d=R(.25,.5);q.s0=1.05*b.s*fade;q.s1=.2;q.a=.9;q.vy=b.fly?.3:R(1.2,2.6);q.spin=R(-4,4);
  if(Math.random()<(b.fly?.4:.22)){P.y+=.4;smokeAt(P,0x181210,.25,R(.7,1.2)*b.s,R(.9,1.6),.4*fade,R(-.3,.3),R(.9,1.8),R(-.3,.3),.6)}
  if(!b.fly&&Math.random()<.12)sparks(P,1,0,1.5,0,2.5,0xffc050,.8,.035)}}
const explodePrev=explode;explode=function(p,r,d,own){const c=p.clone(),before=new Set(foes);explodePrev(p,r,d,own);
 booms[bi].material.opacity=0;booms[bi].visible=false;blastFx(c,r);
 // убитых взрывом отбрасывает от центра
 for(const e of before)if(e.hp<=0&&!e.k.big&&!e.k.fixed){const q=e.m.g.position,x=q.x-c.x,z=q.z-c.z,l=Math.hypot(x,z)||1,v=11*Math.max(.35,1-l/(r+1));e.kb={x:x/l*v,z:z/l*v}}};
const popPrev=popBarrel;popBarrel=function(b){if(!b.on)return;popPrev(b);P.set(b.x,.8,b.z);
 chips(P,8,0x5a140c,8,.3);
 for(let i=0;i<(lite()?4:12);i++){const q=at(fire_.emit(),P.set(b.x+R(-.2,.2),R(.3,.9),b.z+R(-.2,.2)));col(q,0xffc040,0xd02000);q.cell=2;q.d=R(.3,.65);q.s0=.8;q.s1=.3;q.vy=R(4,11);q.drag=2.5;q.spin=R(-3,3);q.t=-R(0,.12)}
 burns.push({x:b.x,y:.2,z:b.z,t:5,e:0,s:1.35})};

// ================= ПЕРЕЗАРЯДКА, СМЕНА ОРУЖИЯ, ДУЛЬНЫЙ ДЫМ =================
let relP=0,relW='';
function hands(){hero.g.updateMatrixWorld(true);return hero.muz.getWorldPosition(P).lerp(M_.set(pos.x,pos.y+1.25,pos.z),.45)}
function glint(size=.6,color=0xfff0c0){glowAt(hands(),size,color,.14,.9,3)}
function reloadTick(){if(!(S.reloadT>0)){if(relP>.5&&relW===S.w){SND.ready();glint(.8)}relP=0;return}
 const w=S.w,p=clamp(1-S.reloadT/WPN[w].re,0,1),was=relW===w?relP:0,hit=x=>was<x&&p>=x;relP=Math.max(.001,p);relW=w;
 if(w==='shotgun'){for(let i=0;i<4;i++)if(hit(.12+.66*(i+.5)/4)){SND.shell();glint(.45,0xff8060);kick(.06,.05,0)}if(hit(.84)){SND.slide();kick(.3,-.2,.8)}}
 else if(w==='crossbow'){if(hit(.35))SND.magOut();if(hit(.75))SND.magIn()}
 else{if(hit(.2)){SND.magOut();const h=hands();chips(h,1,0x20242c,.6,.22)}if(hit(.62)){SND.magIn();glint(.5,0xc0e0ff);kick(.12,.12,0)}if(hit(.83)){SND.slide();glint(.55);kick(.2,-.18,.6)}}}
let drawn=S.w;
function switchTick(){if(S.w===drawn)return;drawn=S.w;if(!S.w)return;SND.draw(S.w);const c=BL[S.w]?.[0]??0xfff0c0;const h=hands();glowAt(h,1.1,c,.22,.55);glowAt(h,.7,0xffffff,.16,.8,3);relP=0}
let wispT=0;
function wisps(dt){heat=Math.max(0,heat-dt*.55);sinceShot+=dt;if(heat<.3||sinceShot<.12||WPN[S.w]?.melee||(wispT-=dt)>0||lite())return;wispT=.06;hero.g.updateMatrixWorld(true);hero.muz.getWorldPosition(P);smokeAt(P,0xd0c8c0,.05,R(.22,.4),R(.5,.9),.26*Math.min(1,heat),R(-.15,.15),R(.6,1),R(-.15,.15),.5)}
let sinceShot=9,lastShots=0;
// хвост клинка
function sweep(dt){if(sweepT<=0)return;sweepT-=dt;const w=S.w;if(!WPN[w]?.melee||lite())return;hero.g.updateMatrixWorld(true);hero.muz.getWorldPosition(P);
 glowAt(P,w==='katana'?.55:.4,BL[w]?.[0]??0xffffff,.1,.7);if(Math.random()<.6){const q=at(fire_.emit(),P);col(q,0xffffff,BL[w]?.[1]??0x808080);q.cell=3;q.d=R(.15,.3);q.s0=R(.15,.32);q.s1=.04;q.vx=R(-1,1);q.vy=R(-1,1);q.vz=R(-1,1)}}
// хвосты гранат и вражеских сгустков
let trT=0;
function projectiles(dt){if((trT-=dt)>0)return;trT=.028;
 for(const n of nades){const p=n.m.position;smokeAt(p,0x8a8480,.1,.5,.6,.34,0,.3,0);glowAt(p,Math.sin(n.t*38)>0?.9:.35,0xff4028,.05,.9);const q=at(fire_.emit(),p);col(q,0xffc060,0xff2000);q.d=.18;q.s0=.22;q.s1=.04}
 if(!lite())for(let i=0;i<Math.min(balls.length,14);i++){const b=balls[i],p=b.m.position,q=at(fire_.emit(),p);col(q,0xff4030,0x500008);q.cell=2;q.d=.22;q.s0=.42;q.s1=.08;q.a=.7}}

const fxPrev=fxTick;fxTick=function(dt){fxPrev(dt);
 if(shots!==lastShots){lastShots=shots;sinceShot=0}
 if(S.mode==='play'){switchTick();reloadTick();wisps(dt);sweep(dt);projectiles(dt);if(slamT>0&&(slamT-=dt)<=0&&S.w==='axe'&&!S.fin)slam()}
 falls();burnTick(dt);ground.tick(dt);mist.tick(dt);fire_.tick(dt)};
const clearPrev=resetCombat;resetCombat=function(){clearPrev();ground.clear();mist.clear();fire_.clear();burns.length=0;heat=sweepT=relP=0;slamT=-1;K.p=K.pv=K.r=K.rv=K.z=K.zv=K.tr=0;drawn=S.w};
window.GUNS3.live=()=>ground.live+mist.live+fire_.live;
})();
