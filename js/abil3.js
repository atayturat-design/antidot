// abil3 — зрелище способностей и территорий. Только вид: урон, сроки и перезарядки не трогаются.
// Всё из пулов: две «тучи» частиц (по одному вызову отрисовки), декали на земле, столбы света и накладки на экран.
(()=>{
const lite=()=>document.body.classList.contains('lite');
const TAU=6.2832,hx=c=>typeof c==='string'?parseInt(c.slice(1),16):c,R_=()=>Math.random();
const cvs=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);return new THREE.CanvasTexture(c)};
const lazy=f=>{let t;return()=>t||(t=f())};

// ================= ЧАСТИЦЫ =================
// рисунки: 0 свет, 1 дым, 2 искра, 3 осколок, 4 крест, 5 кольцо, 6 квадрат, 7 капля
const GLOW=0,SMOKE=1,SPARK=2,SHARD=3,PLUS=4,RING=5,SQ=6,DROP=7;
const atlas=cvs(512,256,x=>{const at=(i,f)=>{x.save();x.translate((i%4)*128+64,Math.floor(i/4)*128+64);f();x.restore()};
 const radial=(px,py,r,a0,a1=0,mid=.5)=>{const g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,`rgba(255,255,255,${a0})`);g.addColorStop(mid,`rgba(255,255,255,${(a0+a1)*.45})`);g.addColorStop(1,`rgba(255,255,255,${a1})`);x.fillStyle=g;x.beginPath();x.arc(px,py,r,0,TAU);x.fill()};
 x.fillStyle=x.strokeStyle='#fff';
 at(0,()=>radial(0,0,62,1,0,.35));
 at(1,()=>{for(let i=0;i<22;i++){const an=i*2.4,r=8+(i%5)*7;radial(Math.cos(an)*r,Math.sin(an)*r,20+(i%3)*5,.55)}});
 at(2,()=>{radial(0,0,26,1);x.fillStyle='#fff';for(let i=0;i<4;i++){x.rotate(TAU/4);x.beginPath();x.moveTo(0,-7);x.lineTo(62,0);x.lineTo(0,7);x.fill()}});
 at(3,()=>{x.fillStyle='#fff';x.beginPath();x.moveTo(-4,-58);x.lineTo(34,18);x.lineTo(-10,56);x.lineTo(-30,4);x.fill();x.fillStyle='rgba(255,255,255,.5)';x.beginPath();x.moveTo(-4,-58);x.lineTo(34,18);x.lineTo(2,0);x.fill()});
 at(4,()=>{radial(0,0,60,.4);x.fillStyle='#fff';x.fillRect(-13,-44,26,88);x.fillRect(-44,-13,88,26)});
 at(5,()=>{for(const[w,a]of[[18,.25],[9,.6],[4,1]]){x.lineWidth=w;x.strokeStyle=`rgba(255,255,255,${a})`;x.beginPath();x.arc(0,0,52,0,TAU);x.stroke()}});
 at(6,()=>{x.lineWidth=9;x.strokeRect(-38,-38,76,76);x.fillStyle='#fff';x.fillRect(-14,-14,28,28)});
 at(7,()=>{x.fillStyle='#fff';x.beginPath();x.moveTo(62,0);x.quadraticCurveTo(10,-24,-40,-16);x.arc(-40,0,16,-1.57,1.57,true);x.quadraticCurveTo(10,24,62,0);x.fill()});
});
const VS=`attribute vec3 iPos;attribute vec3 iVel;attribute vec4 iCol;attribute vec4 iS;varying vec2 vU;varying vec4 vC;
void main(){vec4 mv=viewMatrix*vec4(iPos,1.);vec2 p=position.xy*iS.x;float a=iS.z;
 if(iS.w>0.){vec3 v=(viewMatrix*vec4(iVel,0.)).xyz;if(length(v.xy)>.001)a=atan(v.y,v.x);p.x*=1.+iS.w*min(length(iVel),30.)*.3;p.y*=.3;}
 float c=cos(a),s=sin(a);mv.xy+=vec2(c*p.x-s*p.y,s*p.x+c*p.y);gl_Position=projectionMatrix*mv;
 vC=iCol;vC.a*=iS.y>.5&&iS.y<1.5?smoothstep(1.+iS.x*1.5,4.+iS.x*3.,-mv.z):smoothstep(.9,3.2,-mv.z);float t=iS.y,col=mod(t,4.),row=floor(t/4.);vU=vec2((uv.x+col)*.25,(uv.y+1.-row)*.5);}`;
const FS='uniform sampler2D map;varying vec2 vU;varying vec4 vC;void main(){float a=texture2D(map,vU).a*vC.a;if(a<.01)discard;gl_FragColor=vec4(vC.rgb,a);}';
function cloud(N,blend,order){
 const quad=new THREE.PlaneGeometry(1,1),g=new THREE.InstancedBufferGeometry();g.index=quad.index;g.setAttribute('position',quad.attributes.position);g.setAttribute('uv',quad.attributes.uv);
 const attr=(n,k)=>{const a_=new THREE.InstancedBufferAttribute(new Float32Array(N*k),k);a_.setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,a_);return a_};
 const P=attr('iPos',3),V=attr('iVel',3),C=attr('iCol',4),Sz=attr('iS',4);
 const mesh=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{map:{value:atlas}},vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:false,blending:blend}));
 mesh.frustumCulled=false;mesh.renderOrder=order;mesh.visible=false;scene.add(mesh);
 const q=Array.from({length:N},()=>({l:0,m:1,x:0,y:0,z:0,vx:0,vy:0,vz:0}));let next=0,live=0;
 return{N,
  add(x,y,z,vx,vy,vz,color,o){const p=q[next=(next+1)%(lite()?N>>1:N)];if(!(p.l>0))live++;p.x=x;p.y=y;p.z=z;p.vx=vx;p.vy=vy;p.vz=vz;
   p.r=(color>>16&255)/255;p.g=(color>>8&255)/255;p.b=(color&255)/255;
   p.l=p.m=o.life||.5;p.wait=o.wait||0;p.s0=o.s||.2;p.s1=o.s1??p.s0*.2;p.a=o.a??1;p.tile=o.t||0;p.rot=o.rot??R_()*TAU;p.spin=o.spin||0;p.grav=o.g||0;p.drag=o.drag||0;p.st=o.st||0;p.floor=o.floor!==false;p.fin=o.fin||0;return p},
  tick(dt){if(!live){mesh.visible=false;return}live=0;let n=0;for(const p of q){if(!(p.l>0))continue;if(p.wait>0){p.wait-=dt;live++;continue}p.l-=dt;if(p.l<=0)continue;live++;
     if(p.drag){const f=Math.max(0,1-p.drag*dt);p.vx*=f;p.vy*=f;p.vz*=f}p.vy-=p.grav*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.rot+=p.spin*dt;
     if(p.floor&&p.y<.04){p.y=.04;p.vy*=-.3;p.vx*=.6;p.vz*=.6;p.spin*=.5}
     const k=1-p.l/p.m,i3=n*3,i4=n*4;P.array[i3]=p.x;P.array[i3+1]=p.y;P.array[i3+2]=p.z;V.array[i3]=p.vx;V.array[i3+1]=p.vy;V.array[i3+2]=p.vz;
     C.array[i4]=p.r;C.array[i4+1]=p.g;C.array[i4+2]=p.b;C.array[i4+3]=p.a*Math.min(1,(1-k)*2.2)*(p.fin?Math.min(1,k/p.fin):1);
     Sz.array[i4]=p.s0+(p.s1-p.s0)*(1-(1-k)*(1-k));Sz.array[i4+1]=p.tile;Sz.array[i4+2]=p.rot;Sz.array[i4+3]=p.st;n++}
   g.instanceCount=n;mesh.visible=n>0;for(const a_ of[P,V,C,Sz]){a_.updateRange.count=n*a_.itemSize;a_.needsUpdate=true}},
  clear(){for(const p of q)p.l=0;live=0;mesh.visible=false}}}
const lit=cloud(760,THREE.AdditiveBlending,6),ink=cloud(360,THREE.NormalBlending,5);
const many=n=>lite()?Math.ceil(n*.4):n;
// веер из точки: n штук со скоростью sp, up — подброс
function spray(sys,x,y,z,n,color,sp,o={}){for(let i=many(n);i>0;i--){const an=R_()*TAU,el=R_()*(o.el??1.2)-(o.down||0),v=sp*(.35+R_()*.65),c=Math.cos(el);sys.add(x,y,z,Math.cos(an)*c*v,Math.sin(el)*v+(o.up||0),Math.sin(an)*c*v,color,{...o,s:(o.s||.2)*(.6+R_()*.8),life:(o.life||.5)*(.6+R_()*.7)})}}
// кольцо частиц по земле наружу (или внутрь при sp<0)
function ringOut(sys,x,y,z,n,color,r,sp,o={}){const N=many(n);for(let i=0;i<N;i++){const an=i/N*TAU+R_()*.2;sys.add(x+Math.cos(an)*r,y,z+Math.sin(an)*r,Math.cos(an)*sp,o.up||0,Math.sin(an)*sp,color,o)}}
// ломаная молния из светящихся черт
function arc(p,q,color,jit=.35,w=.16,life=.22){const d=p.distanceTo(q),n=Math.max(3,Math.ceil(d/(lite()?1.4:.6)));let X=p.x,Y=p.y,Z=p.z;for(let i=1;i<=n;i++){const k=i/n,j=i<n?jit:0,nx=p.x+(q.x-p.x)*k+rnd(j,-j),ny=p.y+(q.y-p.y)*k+rnd(j,-j),nz=p.z+(q.z-p.z)*k+rnd(j,-j),vx=nx-X,vy=ny-Y,vz=nz-Z,l=Math.hypot(vx,vy,vz)||1,len=l*1.3;
  // отрезок: капля, повёрнутая вдоль хода разряда
  lit.add((X+nx)/2,(Y+ny)/2,(Z+nz)/2,vx/l*.01,vy/l*.01,vz/l*.01,color,{life:life*(.7+R_()*.6),s:len,s1:len,t:DROP,st:.0001,floor:false});
  lit.add(nx,ny,nz,0,0,0,color,{life:life*.8,s:w*2.4,s1:w,a:.7,floor:false});X=nx;Y=ny;Z=nz}}

// ================= ДЕКАЛИ НА ЗЕМЛЕ =================
const ringText=(x,r,txt,size)=>{x.font=`900 ${size}px serif`;x.textAlign='center';x.textBaseline='middle';const n=txt.length;for(let i=0;i<n;i++){const an=i/n*TAU;x.save();x.translate(Math.sin(an)*r,-Math.cos(an)*r);x.rotate(an);x.fillText(txt[i],0,0);x.restore()}};
const circle=(x,r,w)=>{x.lineWidth=w;x.beginPath();x.arc(0,0,r,0,TAU);x.stroke()};
const poly=(x,n,r,step=1,rot=0,w=4)=>{x.lineWidth=w;x.beginPath();for(let i=0;i<=n;i++){const an=i*step/n*TAU+rot;x[i?'lineTo':'moveTo'](Math.sin(an)*r,-Math.cos(an)*r)}x.stroke()};
const spoke=(x,n,r0,r1,w,f)=>{for(let i=0;i<n;i++){const an=i/n*TAU;x.lineWidth=w;x.beginPath();x.moveTo(Math.sin(an)*r0,-Math.cos(an)*r0);x.lineTo(Math.sin(an)*r1,-Math.cos(an)*r1);x.stroke();f?.(an)}};
const round=draw=>lazy(()=>cvs(512,512,x=>{x.translate(256,256);x.strokeStyle=x.fillStyle='#fff';x.lineCap='round';x.lineJoin='round';draw(x)}));
const jag=(x,an,len,w,steps=6)=>{let px=0,py=0;for(let s=0;s<steps;s++){an+=rnd(.6,-.6);const nx=px+Math.cos(an)*len/steps,ny=py+Math.sin(an)*len/steps;x.lineWidth=Math.max(1,w*(1-s/steps));x.beginPath();x.moveTo(px,py);x.lineTo(nx,ny);x.stroke();if(s>1&&s<steps-1&&R_()<.6){x.lineWidth=Math.max(1,w*.3);x.beginPath();x.moveTo(nx,ny);x.lineTo(nx+Math.cos(an+1)*len*.14,ny+Math.sin(an+1)*len*.14);x.stroke()}px=nx;py=ny}};
const TX={
 ring:round(x=>{const g=x.createRadialGradient(0,0,150,0,0,252);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.86,'rgba(255,255,255,.75)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(-256,-256,512,512);circle(x,226,9)}),
 crack:round(x=>{for(let i=0;i<11;i++)jag(x,i/11*TAU+rnd(.2),rnd(245,170),16,7);circle(x,40,8)}),
 scorch:round(x=>{for(let i=0;i<150;i++){const an=rnd(TAU),r=rnd(1)**1.6*200,s=rnd(52,10)*(1-r/260),g=x.createRadialGradient(Math.cos(an)*r,Math.sin(an)*r,0,Math.cos(an)*r,Math.sin(an)*r,s);g.addColorStop(0,'rgba(255,255,255,.34)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(-256,-256,512,512)}for(let i=0;i<20;i++)jag(x,rnd(TAU),rnd(250,150),7,5)}),
 reticle:round(x=>{circle(x,190,14);circle(x,150,4);spoke(x,4,120,250,18);for(let i=0;i<4;i++){x.rotate(TAU/4);x.beginPath();x.moveTo(0,-112);x.lineTo(-30,-170);x.lineTo(30,-170);x.fill()}}),
 heal:round(x=>{circle(x,236,8);circle(x,196,3);for(let i=0;i<8;i++){const an=i/8*TAU;x.save();x.translate(Math.sin(an)*216,-Math.cos(an)*216);x.fillRect(-5,-16,10,32);x.fillRect(-16,-5,32,10);x.restore()}x.lineWidth=7;x.beginPath();[[-190,0],[-90,0],[-60,-50],[-20,70],[20,-95],[55,30],[80,0],[190,0]].forEach((p,i)=>x[i?'lineTo':'moveTo'](p[0],p[1]));x.stroke()}),
 veins:round(x=>{for(let i=0;i<9;i++)jag(x,i/9*TAU,240,22,9);circle(x,62,20);circle(x,236,4)}),
 vortex:round(x=>{for(let i=0;i<5;i++){x.save();x.rotate(i/5*TAU);for(let s=0;s<28;s++){const k=s/28,an=k*3.4,r=26+k*220;x.globalAlpha=1-k*.85;x.beginPath();x.arc(Math.cos(an)*r,Math.sin(an)*r,17*(1-k)+3,0,TAU);x.fill()}x.restore()}circle(x,238,5)}),
 claws:round(x=>{for(let i=0;i<4;i++){x.save();x.rotate(i*TAU/4+.5);for(const o of[-34,0,34]){x.beginPath();x.moveTo(o-12,-240);x.quadraticCurveTo(o+22,-150,o,-70);x.quadraticCurveTo(o+2,-160,o-12,-240);x.fill()}x.restore()}circle(x,58,7)}),
 // ---- печати территорий героя ----
 stop:round(x=>{circle(x,244,8);circle(x,196,3);circle(x,96,4);spoke(x,60,214,236,3);spoke(x,12,200,240,11);ringText(x,166,['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'],34);poly(x,12,142,5,0,3);x.lineWidth=15;x.beginPath();x.moveTo(0,0);x.lineTo(62,-52);x.stroke();x.lineWidth=8;x.beginPath();x.moveTo(0,0);x.lineTo(-18,-132);x.stroke()}),
 blood:round(x=>{circle(x,244,10);circle(x,214,3);for(let i=0;i<14;i++){x.save();x.rotate(i/14*TAU);x.beginPath();x.moveTo(0,-210);x.quadraticCurveTo(22,-160,0,-148);x.quadraticCurveTo(-22,-160,0,-210);x.fill();x.restore()}for(const r of[128,96])circle(x,r,4);x.beginPath();x.moveTo(0,-92);x.quadraticCurveTo(84,28,0,62);x.quadraticCurveTo(-84,28,0,-92);x.fill();poly(x,3,128,1,3.14159,6)}),
 puppet:round(x=>{circle(x,244,6);circle(x,224,14);poly(x,8,224,3,0,3);x.lineWidth=22;x.beginPath();x.moveTo(-150,0);x.lineTo(150,0);x.moveTo(0,-150);x.lineTo(0,150);x.stroke();for(const[a_,b_]of[[-150,0],[150,0],[0,-150],[0,150]]){x.beginPath();x.arc(a_,b_,24,0,TAU);x.fill()}circle(x,60,8);circle(x,116,3)}),
 mirror:round(x=>{circle(x,244,4);poly(x,6,240,1,0,8);poly(x,6,200,1,.52,4);poly(x,3,200,1,0,3);poly(x,3,200,1,1.047,3);spoke(x,6,60,240,3);poly(x,6,70,1,0,6);for(let i=0;i<6;i++){x.save();x.rotate(i/6*TAU+.26);x.beginPath();x.moveTo(0,-176);x.lineTo(16,-140);x.lineTo(0,-104);x.lineTo(-16,-140);x.fill();x.restore()}}),
 shrine:round(x=>{circle(x,244,12);circle(x,180,4);for(const[an,l,w]of[[.75,250,15],[-.75,250,15],[1.57,190,6],[0,190,6]]){x.save();x.rotate(an);x.beginPath();x.moveTo(-l,0);x.quadraticCurveTo(0,-w,l,0);x.quadraticCurveTo(0,w,-l,0);x.fill();x.restore()}ringText(x,212,'斬斬斬斬斬斬斬斬',38)}),
 shadows:round(x=>{circle(x,244,7);circle(x,206,3);for(let i=0;i<10;i++){const an=i/10*TAU;x.save();x.translate(Math.sin(an)*172,-Math.cos(an)*172);x.rotate(an);x.beginPath();x.moveTo(-26,18);x.lineTo(-20,-26);x.lineTo(-7,-6);x.lineTo(7,-6);x.lineTo(20,-26);x.lineTo(26,18);x.lineTo(0,32);x.fill();x.restore()}poly(x,10,128,3,0,4);circle(x,56,9);x.beginPath();x.ellipse(0,0,16,44,0,0,TAU);x.fill()}),
 future:round(x=>{circle(x,244,5);circle(x,222,2);spoke(x,48,224,242,3);for(const s of[-1,1]){x.lineWidth=9;x.beginPath();x.moveTo(-170,0);x.quadraticCurveTo(0,s*170,170,0);x.stroke()}circle(x,58,12);circle(x,18,20);for(let i=0;i<3;i++){x.lineWidth=6;x.beginPath();x.arc(0,0,190,i*2.1,i*2.1+1.3);x.stroke()}}),
 // ---- печати боссов ----
 alpha:round(x=>{circle(x,240,8);x.beginPath();x.arc(0,0,110,0,TAU);x.fill();x.globalCompositeOperation='destination-out';x.beginPath();x.arc(52,-26,96,0,TAU);x.fill();x.globalCompositeOperation='source-over';for(let i=0;i<16;i++){x.save();x.rotate(i/16*TAU);x.beginPath();x.moveTo(-18,-232);x.lineTo(0,-170);x.lineTo(18,-232);x.fill();x.restore()}}),
 butcher:round(x=>{circle(x,240,16);circle(x,190,4);for(let i=0;i<8;i++){x.save();x.rotate(i/8*TAU);x.lineWidth=9;x.beginPath();x.moveTo(0,-186);x.lineTo(0,-130);x.arc(20,-130,20,3.14,0,true);x.stroke();x.restore()}x.save();x.rotate(.6);x.fillRect(-18,-100,36,150);x.fillRect(-18,-104,86,70);x.restore()}),
 driver:round(x=>{circle(x,240,10);for(const s of[-52,52]){x.lineWidth=13;x.beginPath();x.moveTo(s,-232);x.lineTo(s,232);x.stroke()}x.lineWidth=18;for(let y=-200;y<=200;y+=50){x.beginPath();x.moveTo(-88,y);x.lineTo(88,y);x.stroke()}ringText(x,196,'КОНЕЧНАЯ • КОНЕЧНАЯ • ',26)}),
 chief:round(x=>{circle(x,240,9);circle(x,196,3);x.fillRect(-34,-112,68,224);x.fillRect(-112,-34,224,68);spoke(x,24,200,232,5)}),
 boss:round(x=>{circle(x,240,6);for(let i=0;i<10;i++){const an=i/10*TAU;x.save();x.translate(Math.sin(an)*186,-Math.cos(an)*186);circle(x,36,6);circle(x,12,5);x.restore()}poly(x,10,150,3,0,3);x.lineWidth=12;x.beginPath();x.ellipse(0,0,56,96,0,0,TAU);x.stroke();circle(x,26,12)}),
 zarubin:round(x=>{circle(x,240,5);circle(x,200,12);poly(x,4,196,1,0,4);poly(x,4,196,1,.785,4);x.fillRect(-20,-90,40,180);x.fillRect(-90,-20,180,40);ringText(x,222,'СЕМНАДЦАТЫЙ • ОБРАЗЕЦ 17 • ',24)}),
 lynx:round(x=>{circle(x,240,4);circle(x,170,2);spoke(x,4,40,250,5);for(const r of[90,130])circle(x,r,2);for(const s of[-1,1]){x.beginPath();x.moveTo(s*30,0);x.quadraticCurveTo(s*96,-52,s*176,-24);x.quadraticCurveTo(s*100,22,s*30,0);x.fill()}}),
 kai:round(x=>{circle(x,232,20);for(let i=0;i<8;i++){x.save();x.rotate(i/8*TAU);x.beginPath();x.moveTo(-9,-60);x.lineTo(0,-214);x.lineTo(9,-60);x.fill();x.fillRect(-20,-70,40,9);x.restore()}circle(x,34,8)}),
 inga:round(x=>{circle(x,240,12);for(let i=0;i<3;i++){x.save();x.rotate(i/3*TAU);x.lineWidth=26;x.beginPath();x.arc(0,-84,76,.5,5.78);x.stroke();x.restore()}circle(x,52,13);spoke(x,36,204,226,4)}),
 gromov:round(x=>{circle(x,240,8);poly(x,5,210,2,0,10);circle(x,212,4);for(let i=0;i<5;i++){x.save();x.rotate(i/5*TAU+.628);x.beginPath();x.moveTo(-26,-150);x.lineTo(0,-192);x.lineTo(26,-150);x.fill();x.restore()}circle(x,50,14)}),
 mark:round(x=>{for(const r of[240,212,184])circle(x,r,3);x.font='120px serif';x.textAlign='center';x.textBaseline='middle';x.fillText('♫',0,8);ringText(x,150,'♪♩♪♫♪♩♪♫♪♩♪♫',34)}),
 sablin:round(x=>{circle(x,240,10);for(const s of[1,.55]){x.save();x.scale(s,s);x.lineWidth=16/s;x.beginPath();x.moveTo(0,130);x.bezierCurveTo(-210,-10,-110,-190,0,-80);x.bezierCurveTo(110,-190,210,-10,0,130);x.stroke();x.restore()}for(let i=0;i<8;i++)jag(x,i/8*TAU+.2,236,5,7)}),
};
const planeG=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
const DEC=Array.from({length:26},()=>{const m=new THREE.Mesh(planeG,new THREE.MeshBasicMaterial({map:TX.ring(),transparent:true,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-3}));m.visible=false;m.renderOrder=2;scene.add(m);return{m,t:0,d:0}});
let di=0;
// o: grow (начальная доля размера), spin, a, add, follow (функция -> [x,z]), in (доля на появление), keep
function decal3(tex,x,z,size,color,dur,o={}){let q=null;for(let i=0;i<DEC.length;i++){const c=DEC[di=(di+1)%DEC.length];if(!c.m.visible){q=c;break}}if(!q)q=DEC.find(c=>!c.keep)||DEC[0];
 const m=q.m,mm=m.material;mm.map=TX[tex]();mm.color.setHex(color);mm.blending=o.add===false?THREE.NormalBlending:THREE.AdditiveBlending;mm.opacity=0;m.position.set(x,(o.y??.2)+(di%8)*.004,z);m.rotation.y=o.rot??R_()*TAU;m.visible=true;
 q.t=0;q.d=dur;q.s=size;q.grow=o.grow??.4;q.spin=o.spin||0;q.a=o.a??1;q.follow=o.follow||null;q.in=o.in??.12;q.keep=o.keep||false;q.gen=(q.gen||0)+1;m.scale.setScalar(size*q.grow||.01);return q}
function decTick(dt){for(const q of DEC){const m=q.m;if(!m.visible)continue;q.t+=dt;const k=q.t/q.d;if(k>=1){m.visible=false;q.keep=false;continue}
 const g=sm01(q.t/q.in);m.scale.setScalar(Math.max(.01,q.s*(q.grow+(1-q.grow)*g)));m.material.opacity=q.a*Math.min(1,(1-k)*3)*Math.min(1,q.t/q.in*2);m.rotation.y+=q.spin*dt;if(q.follow){const p=q.follow();m.position.x=p[0];m.position.z=p[1]}}}
const drop=(q,gen)=>{if(q&&q.gen===gen&&q.m.visible){q.t=Math.max(q.t,q.d-.4)}};
const hold=(...a_)=>{const q=decal3(...a_);return{q,g:q.gen,off(){drop(this.q,this.g)}}};

// ================= СТОЛБЫ СВЕТА =================
const fadeTex=cvs(8,128,x=>{const g=x.createLinearGradient(0,128,0,0);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(255,255,255,.4)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,8,128)});
const tubeG=new THREE.CylinderGeometry(1,1,1,20,1,true).translate(0,.5,0);
const addMat=(o={})=>new THREE.MeshBasicMaterial({map:fadeTex,transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,...o});
const PIL=Array.from({length:8},()=>{const m=new THREE.Mesh(tubeG,addMat());m.visible=false;m.renderOrder=4;scene.add(m);return{m}});let pil=0;
function pillar(x,z,color,r,h,dur,a_=.7,grow=1){const q=PIL[pil=(pil+1)%PIL.length];q.m.position.set(x,0,z);q.m.material.color.setHex(color);q.m.visible=true;q.t=0;q.d=dur;q.r=r;q.h=h;q.a=a_;q.g=grow;q.m.scale.set(r,h,r)}
function pilTick(dt){for(const q of PIL){if(!q.m.visible)continue;q.t+=dt;const k=q.t/q.d;if(k>=1){q.m.visible=false;continue}const i=sm01(q.t/.12);q.m.scale.set(q.r*(1+k*q.g*.8)*(.4+.6*i),q.h*i,q.r*(1+k*q.g*.8)*(.4+.6*i));
 // сквозь столб, в котором стоит камера, не видно игры — гасим его вблизи
 const d=Math.hypot(camera.position.x-q.m.position.x,camera.position.z-q.m.position.z);q.m.material.opacity=q.a*(1-k*k)*clamp((d-q.r-1.5)/3,0,1)}}

// ================= НАКЛАДКИ НА ЭКРАН =================
const css=document.createElement('style');css.textContent=`#abfx{position:fixed;inset:0;pointer-events:none;overflow:hidden}#abfx i{position:absolute;inset:0;opacity:0;display:block}
#abfx .v{background:radial-gradient(ellipse 78% 74% at 50% 48%,transparent 56%,var(--c) 112%)}
#abfx .l{inset:-20%;background:repeating-conic-gradient(from 3deg,transparent 0 5deg,var(--c) 5.5deg,transparent 6.4deg 11deg);-webkit-mask-image:radial-gradient(ellipse at 50% 50%,transparent 26%,#000 62%);mask-image:radial-gradient(ellipse at 50% 50%,transparent 26%,#000 62%)}
#abfx .x:before,#abfx .x:after{content:"";position:absolute;left:-30%;right:-30%;top:50%;height:10px;margin-top:-5px;background:linear-gradient(90deg,transparent,var(--c) 30%,#fff 50%,var(--c) 70%,transparent);border-radius:50%;box-shadow:0 0 22px var(--c)}
#abfx .x:before{transform:rotate(24deg)}#abfx .x:after{transform:rotate(-24deg)}
#abfx .s{background:linear-gradient(100deg,var(--c) 0,transparent 34%,transparent 66%,var(--e) 100%)}
body.lite #abfx .l{display:none}`;document.head.append(css);
const ov=document.createElement('div');ov.id='abfx';document.body.insertBefore(ov,$('hud'));
const layer=c=>{const e=document.createElement('i');e.className=c;ov.append(e);return e};
const vig=layer('v'),lines=layer('l'),xx=layer('x'),split=layer('s'),vigKeep=layer('v');
const hexCss=c=>'#'+c.toString(16).padStart(6,'0');
const veil=(el,color,op,ms,o={})=>{el.style.setProperty('--c',hexCss(color));el.animate([{opacity:0,transform:`scale(${o.s0||1})`},{opacity:op,offset:o.peak||.18},{opacity:0,transform:`scale(${o.s1||1})`}],{duration:ms,easing:'ease-out'})};
// постоянная кромка (заражение, территория босса)
let keepV=-1,keepC=0;const keep=(color,op)=>{if(color!==keepC){keepC=color;vigKeep.style.setProperty('--c',hexCss(color))}op=Math.round(op*40)/40;if(op!==keepV){keepV=op;vigKeep.style.opacity=op}};

// ================= ЛЕНТА ЗА РЫВКОМ =================
function ribbon(color,N=20){const g=new THREE.BufferGeometry(),P=new Float32Array(N*6),C=new Float32Array(N*6),idx=[];for(let i=0;i<N-1;i++){const a_=i*2;idx.push(a_,a_+1,a_+2,a_+1,a_+3,a_+2)}g.setIndex(idx);
 g.setAttribute('position',new THREE.BufferAttribute(P,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('color',new THREE.BufferAttribute(C,3).setUsage(THREE.DynamicDrawUsage));
 const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));m.frustumCulled=false;m.visible=false;scene.add(m);
 const pts=[],col=new THREE.Color(color);
 return{push(x,y0,y1,z){pts.unshift({x,y0,y1,z,t:0});if(pts.length>N)pts.pop()},
  tick(dt){for(const p of pts)p.t+=dt;while(pts.length&&pts[pts.length-1].t>.26)pts.pop();m.visible=pts.length>1;if(!m.visible)return;
   for(let i=0;i<N;i++){const p=pts[Math.min(i,pts.length-1)],k=Math.max(0,1-p.t/.26)*(1-i/N)*.7,o=i*6;P[o]=p.x;P[o+1]=p.y0;P[o+2]=p.z;P[o+3]=p.x;P[o+4]=p.y1;P[o+5]=p.z;C[o]=C[o+3]=col.r*k;C[o+1]=C[o+4]=col.g*k;C[o+2]=C[o+5]=col.b*k}
   g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=true},clear(){pts.length=0;m.visible=false}}}
const trailA=ribbon(0x66ccff),trailB=ribbon(0xffffff);
// силуэты из gfx3/polish при рывке лезли в камеру и закрывали обзор — вместо них лента и штрихи
const oldGhosts=scene.children.filter(o=>o.isGroup&&o.children.length===3&&o.children.every(c=>c.isMesh&&c.material.blending===THREE.AdditiveBlending&&c.material.color.getHex()===0x7a48ff));

const juiceSmoke=scene.children.filter(o=>o.isMesh&&o.geometry.type==='IcosahedronGeometry'&&o.material.color.getHex()===0x140812);
// остаточные образы рывка: каждый третий — остальные только мешали обзору и стоили сотни вызовов отрисовки
const imagePrev=afterImage;let imageN=0;afterImage=function(c){if(c===0x202838&&imageN++%3)return;imagePrev(c)};
// ================= СПОСОБНОСТИ =================
const V=(x,y,z)=>new V3(x,y,z),tmp=new V3,tmp2=new V3;
const ahead=()=>[Math.sin(S.face||0),Math.cos(S.face||0)];
let dashing=null,punchSeen=null,chainHits=null,healT=0,rageT=0,beat=0;

function dashStart(){const d=S.dash;dashing={x:pos.x,z:pos.z,dx:d.x,dz:d.z};
 decal3('ring',pos.x,pos.z,4.4,0x8ad8ff,.55,{grow:.15});decal3('crack',pos.x,pos.z,2.6,0x6ab8ff,.9,{a:.6});
 for(let i=many(14);i>0;i--)ink.add(pos.x+rnd(.4,-.4),rnd(.5,.1),pos.z+rnd(.4,-.4),-d.x*rnd(6,1)+rnd(2,-2),rnd(1.6),-d.z*rnd(6,1)+rnd(2,-2),0x6a6a78,{t:SMOKE,s:.35,s1:1.1,life:rnd(.7,.35),a:.55,drag:3});
 spray(lit,pos.x,1,pos.z,14,0x8ad8ff,6,{s:.16,t:SPARK,life:.3});veil(lines,0x9ae0ff,.34,330,{s0:.9,s1:1.25,peak:.2});veil(vig,0x1a6aa8,.5,360)}
function dashTick(dt){const d=S.dash;if(d){if(!dashing)dashStart();trailA.push(pos.x,pos.y+.55,pos.y+1.0,pos.z);trailB.push(pos.x,pos.y+1.32,pos.y+1.46,pos.z);
   for(let i=many(5);i>0;i--)lit.add(pos.x+rnd(1,-1),pos.y+rnd(1.9,.1),pos.z+rnd(1,-1),-d.x*16,0,-d.z*16,R_()<.5?0xffffff:0x6ac8ff,{life:rnd(.22,.1),s:.22,t:DROP,st:.5,a:.85,floor:false})}
  else if(dashing){const q=dashing;dashing=null;decal3('ring',pos.x,pos.z,3.2,0xffffff,.35,{grow:.2,a:.8});
   for(let i=many(10);i>0;i--)ink.add(pos.x,rnd(.3,.05),pos.z,q.dx*rnd(5,1)+rnd(2.5,-2.5),rnd(1.2),q.dz*rnd(5,1)+rnd(2.5,-2.5),0x6a5a52,{t:SMOKE,s:.3,s1:1,life:rnd(.6,.3),a:.5,drag:3.5});
   lit.add(pos.x,1.1,pos.z,0,0,0,0x8ad8ff,{t:RING,s:.4,s1:2.6,life:.25,a:.6,floor:false})}
 trailA.tick(dt);trailB.tick(dt);for(const g of oldGhosts)g.visible=false;
 // фиолетовые комья пыли из juice закрывали героя
 for(const m of juiceSmoke)if(m.visible&&m.material.color.getHex()===0x3a2a5a)m.visible=false}

// «Пульс»: метка на цели, заряд в кулаке, двойная ударная волна
function pulseTick(dt){const p=S.punch;if(!p){punchSeen=null;return}
 if(!punchSeen||punchSeen.p!==p){const e=p.e;punchSeen={p,done:false,flash:false};const g=e.m.g.position;decal3('reticle',g.x,g.z,3.4,0xff2848,p.d0+.2,{grow:1.8,spin:7,in:p.d0,follow:()=>[g.x,g.z]})}
 hero.g.updateMatrixWorld(true);const f=hero.arm[0].h.getWorldPosition(tmp);
 if(!p.done){for(let i=many(4);i>0;i--){const an=R_()*TAU,el=rnd(1,-1),r=rnd(1.2,.6),ox=Math.cos(an)*r,oy=el*r*.6,oz=Math.sin(an)*r;lit.add(f.x+ox,f.y+oy,f.z+oz,-ox*7,-oy*7,-oz*7,R_()<.6?0xff2040:0xffffff,{life:.13,s:.1,t:DROP,st:.3,floor:false})}
  lit.add(f.x,f.y,f.z,0,0,0,0xff1830,{life:.07,s:.75,a:.8,floor:false})}
 else if(!punchSeen.done){punchSeen.done=true;if(!p.c)return;const c=p.c,[fx,fz]=ahead(),strong=p.combo;
  lit.add(c.x,c.y,c.z,0,0,0,0xffffff,{t:GLOW,s:2.6,s1:.6,life:.13,a:.95,floor:false});
  lit.add(c.x,c.y,c.z,0,0,0,0xff2a40,{t:RING,s:.5,s1:4.6,life:.3,floor:false});
  lit.add(c.x,c.y,c.z,0,0,0,0xffffff,{t:RING,s:.4,s1:6.8,life:.36,wait:.11,a:.85,floor:false});
  for(let i=many(26);i>0;i--)lit.add(c.x,c.y,c.z,fx*rnd(16,5)+rnd(5,-5),rnd(5,-3),fz*rnd(16,5)+rnd(5,-5),i%3?0xff2a3a:0xffe0d0,{life:rnd(.34,.16),s:.16,t:DROP,st:.35,drag:3,g:6});
  decal3('ring',c.x,c.z,5.5,0xff2030,.45,{grow:.1});decal3('crack',c.x,c.z,strong?5:3.6,0x300006,3,{add:false,a:.9,grow:.6});decal3('crack',c.x,c.z,strong?5:3.6,0xff2030,.6,{grow:.6});
  veil(vig,0xb00818,.55,260);veil(lines,0xffffff,.22,200,{s0:1.2,s1:.95})}
 else if(p.flash&&!punchSeen.flash){punchSeen.flash=true;const c=p.c;spray(lit,c.x,c.y,c.z,40,0xff1030,13,{s:.2,t:DROP,st:.3,life:.55,g:8});spray(ink,c.x,c.y,c.z,22,0x08000a,8,{s:.3,t:SHARD,life:.8,g:12,spin:12});
  decal3('veins',c.x,c.z,9,0xff0a20,1.4,{grow:.3});veil(vig,0x5a0010,.85,700)}}

// «Цепь»: столб в каждую цель, разряды по пути, ожог под ногами
function chainFx(list){hero.g.updateMatrixWorld(true);let p=hero.arm[0].h.getWorldPosition(V(0,0,0));spray(lit,p.x,p.y,p.z,18,0x8ad8ff,5,{s:.18,t:SPARK,life:.3});
 list.forEach(([q,f],i)=>{arc(p,q,0x9ae0ff,.34,.13,.26+i*.02);arc(p,q,0x2a6aff,.6,.1,.18);
  pillar(f.x,f.z,0x4aa8ff,.34,9,.34,.9,.4);decal3('crack',f.x,f.z,3,0x8ad8ff,.8,{grow:.5});decal3('scorch',f.x,f.z,2.2,0x020814,3.5,{add:false,a:.8});
  lit.add(q.x,q.y,q.z,0,0,0,0xbfe8ff,{s:1.7,s1:.4,life:.18,floor:false});lit.add(q.x,q.y,q.z,0,0,0,0x4aa8ff,{t:RING,s:.3,s1:2.6,life:.28,wait:i*.02,floor:false});
  spray(lit,q.x,q.y,q.z,10,0xbfe8ff,7,{s:.14,t:DROP,st:.3,life:.3,g:10});p=q});
 veil(vig,0x1a5ac8,.55,340);S.shake=Math.max(S.shake,.4)}

// «Лечение»: зелёный столб, печать с пульсом, кресты вверх
function healStart(){healT=.9;decal3('heal',pos.x,pos.z,4.6,0x4aff8a,1.5,{spin:1.6,grow:.2,follow:()=>[pos.x,pos.z]});decal3('ring',pos.x,pos.z,7,0x8affc0,.6,{grow:.1});
 pillar(pos.x,pos.z,0x2aff80,.85,4.5,1,.5,.2);veil(vig,0x0a9a4a,.62,800);for(let i=0;i<many(16);i++){const an=i*2.4,r=.45+R_()*.8;lit.add(pos.x+Math.cos(an)*r,rnd(1.4,.1),pos.z+Math.sin(an)*r,0,rnd(2,.9),0,i%3?0x7affb0:0xe0fff0,{t:PLUS,s:rnd(.34,.18),s1:.1,life:rnd(1,.6),wait:i*.035,rot:0,floor:false})}}
function healTick(dt){if(!(healT>0))return;healT-=dt;const t=(1-healT)*11;for(let i=0;i<2;i++){const an=t+i*Math.PI,y=((1-healT)*2.4)%2.2;lit.add(pos.x+Math.cos(an)*.62,pos.y+y,pos.z+Math.sin(an)*.62,0,.5,0,i?0x8affc0:0x2aff70,{s:.26,life:.34,floor:false})}}

// «Заражение»: вены по земле, багровый жар от тела, стук сердца
function rageStart(){decal3('veins',pos.x,pos.z,6.5,0xff1028,1.6,{grow:.15});decal3('veins',pos.x,pos.z,6.5,0x200004,4,{add:false,a:.85,grow:.15});pillar(pos.x,pos.z,0xc00818,.9,5,.6,.75);
 lit.add(pos.x,1.2,pos.z,0,0,0,0xff1028,{t:RING,s:.5,s1:6,life:.4,floor:false});spray(lit,pos.x,1,pos.z,34,0xff1830,9,{s:.18,t:DROP,st:.3,life:.5,drag:2});spray(ink,pos.x,.3,pos.z,10,0x1a0004,4,{s:.35,s1:.9,t:SMOKE,life:.6,a:.4,drag:2,el:.3});veil(vig,0xc00010,.8,700);beat=0}
function rageTick(dt){const on=S.rage>0&&S.mode==='play';if(!on)return false;rageT+=dt;
 for(let i=many(2);i>0;i--)if(R_()<dt*40){const an=R_()*TAU;lit.add(pos.x+Math.cos(an)*.42,pos.y+rnd(1.5,.1),pos.z+Math.sin(an)*.42,0,rnd(2.4,.9),0,R_()<.7?0xff1024:0xff8040,{life:rnd(.5,.25),s:.13,t:DROP,st:.6,floor:false})}
 if(R_()<dt*9)ink.add(pos.x+rnd(.3,-.3),pos.y+rnd(1.4,.4),pos.z+rnd(.3,-.3),0,.9,0,0x2a0006,{t:SMOKE,s:.2,s1:.55,life:.6,a:.3,floor:false});
 hero.g.updateMatrixWorld(true);if(hero.head){const h=hero.head.getWorldPosition(tmp),[fx,fz]=ahead();for(const s of[-.075,.075])lit.add(h.x+fx*.19+fz*s,h.y+.05,h.z+fz*.19-fx*s,0,0,0,0xff2030,{life:.06,s:.17,floor:false})}
 if((beat-=dt)<0){beat=.62;decal3('ring',pos.x,pos.z,3.4,0xff1028,.5,{grow:.3,a:.7,follow:()=>[pos.x,pos.z]})}
 return true}

// «Двойник»: тень поднимается из красного водоворота
const seenClones=new Map();
cloneM.color.setHex(0x2a0208);cloneM.opacity=.9;
function cloneTick(dt){
 for(const k of clones){const g=k.h.g.position;let s=seenClones.get(k);
  if(!s){s={x:g.x,z:g.z,cd:k.cd,pool:hold('vortex',g.x,g.z,2.6,0xff1838,6,{spin:-3.5,keep:true,follow:()=>[g.x,g.z]})};seenClones.set(k,s);
   pillar(g.x,g.z,0xb00820,.7,4,.55,.85);decal3('ring',g.x,g.z,4,0xff2040,.5,{grow:.1});spray(ink,g.x,.7,g.z,10,0x14000a,3,{s:.3,s1:.8,t:SMOKE,life:.6,a:.55,drag:2.5});spray(lit,g.x,1,g.z,20,0xff2040,6,{s:.14,t:SHARD,life:.5,spin:9});veil(vig,0x7a0418,.5,450)}
  s.x=g.x;s.z=g.z;const ry=k.h.g.rotation.y,fx=Math.sin(ry),fz=Math.cos(ry);
  for(const e of[-.075,.075])lit.add(g.x+fx*.2+fz*e,1.68,g.z+fz*.2-fx*e,0,0,0,0xff3040,{life:.07,s:.19,floor:false});
  if(R_()<dt*16)lit.add(g.x+rnd(.35,-.35),rnd(1.5,.1),g.z+rnd(.35,-.35),0,rnd(1.3,.4),0,0xc00820,{life:.5,s:.14,t:SHARD,spin:8,floor:false});
  if(R_()<dt*12)ink.add(g.x+rnd(.3,-.3),rnd(.9,.1),g.z+rnd(.3,-.3),0,.6,0,0x10000a,{t:SMOKE,s:.4,s1:.9,life:.6,a:.6,floor:false});
  if(k.cd>s.cd+.2){const cx=g.x+fx*1.1,cz=g.z+fz*1.1;for(let i=0;i<many(12);i++){const an=ry-1.2+i*.22;lit.add(g.x+Math.sin(an)*1.25,1.2+Math.sin(i*.3)*.15,g.z+Math.cos(an)*1.25,Math.cos(an)*6,0,-Math.sin(an)*6,i%3?0xff2040:0xffffff,{life:.2,s:.22,t:DROP,st:.25,wait:i*.006,floor:false})}spray(lit,cx,1.2,cz,7,0xff5060,5,{s:.14,t:SPARK,life:.22})}
  s.cd=k.cd}
 for(const[k,s]of seenClones)if(!clones.includes(k)){seenClones.delete(k);s.pool.off();ringOut(lit,s.x,1,s.z,20,0xff1838,1.6,-5,{life:.3,s:.16,t:DROP,st:.3,floor:false});spray(ink,s.x,1,s.z,12,0x14000a,3,{s:.4,s1:1.1,t:SMOKE,life:.7,a:.7});decal3('ring',s.x,s.z,2.4,0xff1838,.4,{grow:1})}}

// ---- граната и взрывы ----
const nadeSeen=new Map(),bandG=new THREE.TorusGeometry(1,.18,6,14),leverG=new THREE.BoxGeometry(.3,1.2,.3),nadeM=new THREE.MeshBasicMaterial({color:0x3a4a2a}),bandM=new THREE.MeshBasicMaterial({color:0xff3020}),ledM=new THREE.MeshBasicMaterial({color:0xffe0a0});
function nadeTick(dt){
 for(const n of nades){let s=nadeSeen.get(n);const m=n.m,p=m.position;
  if(!s){s={t:0,x:p.x,z:p.z};nadeSeen.set(n,s);m.material=nadeM;m.scale.setScalar(.19);const band=new THREE.Mesh(bandG,bandM);band.scale.setScalar(1.02);band.rotation.x=Math.PI/2;const lever=new THREE.Mesh(leverG,ledM);lever.position.set(.3,1,0);lever.rotation.z=-.4;m.add(band,lever);s.glow=m.children[0];
   s.ring=hold('reticle',p.x,p.z,8,0xff5020,1.6,{spin:2.5,a:.6,keep:true,grow:.5,in:.3,follow:()=>[p.x,p.z]})}
  s.t+=dt;s.x=p.x;s.z=p.z;m.rotation.x+=dt*11;m.rotation.z+=dt*7;const blink=Math.sin(s.t*s.t*46)>0;bandM.color.setHex(blink?0xffffff:0xff3020);if(s.glow)s.glow.scale.setScalar(blink?9:4);
  ink.add(p.x,p.y,p.z,rnd(.3,-.3),.5,rnd(.3,-.3),0x8a8078,{t:SMOKE,s:.16,s1:.55,life:.45,a:.5});
  lit.add(p.x,p.y,p.z,rnd(1,-1),rnd(2),rnd(1,-1),blink?0xffe0a0:0xff6020,{life:.22,s:.16,t:SPARK,g:8})}
 for(const[n,s]of nadeSeen)if(!nades.includes(n)){nadeSeen.delete(n);s.ring.off();for(const c of[...n.m.children])if(c.geometry===bandG||c.geometry===leverG)n.m.remove(c)}}
function boom(p,r){const x=p.x,z=p.z,y=Math.max(.5,p.y),k=r/4;
 lit.add(x,y+.4,z,0,0,0,0xfff0c0,{s:r*1.5,s1:r*.5,life:.14,floor:false});lit.add(x,y,z,0,0,0,0xff8a20,{s:r*.9,s1:r*1.5,life:.3,a:.8,floor:false});
 lit.add(x,y+.3,z,0,0,0,0xffd080,{t:RING,s:.6,s1:r*2.4,life:.32,floor:false});
 for(let i=many(24);i>0;i--){const an=R_()*TAU,v=rnd(r*1.7,.5);lit.add(x,y,z,Math.cos(an)*v,rnd(r*1.3,.5),Math.sin(an)*v,[0xffb040,0xff6a10,0xd02808][i%3],{life:rnd(.5,.22),s:rnd(.9,.45)*k,s1:rnd(2,1.2)*k,drag:5,a:.85})}
 for(let i=many(14);i>0;i--){const an=R_()*TAU,v=rnd(r*.9,.3);ink.add(x+Math.cos(an)*.4,rnd(1.2,.3),z+Math.sin(an)*.4,Math.cos(an)*v,rnd(2.8,.6),Math.sin(an)*v,i%3?0x1c1414:0x3a2c28,{t:SMOKE,life:rnd(1.5,.8),s:.6*k,s1:rnd(2.6,1.6)*k,a:.62,drag:2.2,wait:rnd(.14),spin:rnd(1,-1)})}
 for(let i=many(26);i>0;i--){const an=R_()*TAU,v=rnd(12,3);lit.add(x,y,z,Math.cos(an)*v,rnd(11,2),Math.sin(an)*v,i%2?0xffd070:0xff7a20,{life:rnd(.7,.3),s:.13,t:DROP,st:.35,g:18})}
 for(let i=many(16);i>0;i--){const an=R_()*TAU,v=rnd(8,2);ink.add(x,y*.5,z,Math.cos(an)*v,rnd(9,3),Math.sin(an)*v,0x120c0a,{life:rnd(1.6,.9),s:rnd(.3,.12),t:SHARD,g:20,spin:rnd(14,-14)})}
 decal3('scorch',x,z,r*1.35,0x080402,7,{add:false,a:.92,grow:.7,y:.17});decal3('crack',x,z,r*1.3,0xff7a20,.9,{grow:.5});decal3('ring',x,z,r*2.1,0xffb060,.4,{grow:.1});
 const d=Math.hypot(pos.x-x,pos.z-z);if(d<14)veil(vig,0xff6010,.6*(1-d/18),300)}
const explodePrev=explode;explode=function(p,r,d,own){const at=p.clone();explodePrev(p,r,d,own);boom(at,r)};

// ---- когда способность сработала ----
const useBase=useAb;useAb=function(id){const cd=S.cds?.[id]||0,rage=S.rage,dmgList=id==='chain'?[]:null;chainHits=dmgList;
 useBase(id);chainHits=null;
 if(S.mode!=='play'||!((S.cds?.[id]||0)>cd+.01))return;
 if(id==='chain'&&dmgList.length)chainFx(dmgList);
 else if(id==='heal')healStart();
 else if(id==='rage'&&S.rage>0)rageStart();
 else if(id==='ten'){const an=S.face||0;lit.add(pos.x,1.4,pos.z,0,0,0,0x7a58ff,{t:RING,s:.5,s1:3.4,life:.35,floor:false});spray(lit,pos.x+Math.sin(an)*.5,1.3,pos.z+Math.cos(an)*.5,22,0x9a78ff,5,{s:.16,t:SHARD,spin:8,life:.45,drag:2});decal3('claws',pos.x,pos.z,4,0x8a68ff,.7,{spin:4,grow:.2})}
 else if(id==='gren')spray(lit,pos.x,1.6,pos.z,10,0xff8040,4,{s:.14,t:SPARK,life:.25})};

// ================= ЗВЕРИ ТЕНЕЙ =================
const beasts=new Map();
function beastTick(dt){const live=window.SHADOWS?.live;if(!live)return;
 for(const q of live){const g=q.g.position;let s=beasts.get(q);const big=(q.r||1)*(q.sc||1);
  if(!s){s={x:g.x,y:g.y,z:g.z,step:0,big};beasts.set(q,s);const x=q.pool.position.x,z=q.pool.position.z;
   decal3('vortex',x,z,3.2*big+1,0x7a58ff,1.3,{spin:5,grow:.2,a:.9,y:.19});decal3('claws',x,z,3*big+1,0xb8a0ff,.8,{grow:.4});
   for(let i=many(16);i>0;i--){const an=R_()*TAU,r=rnd(1.2,.3)*big;lit.add(x+Math.cos(an)*r,.1,z+Math.sin(an)*r,-Math.sin(an)*4,rnd(6,2),Math.cos(an)*4,i%3?0x6a48ff:0xd8c8ff,{life:rnd(.7,.3),s:.18,t:DROP,st:.4,drag:2.5})}
   spray(ink,x,.4*big,z,6+big*3,0x0a0618,3,{s:.3*big,s1:.7*big,t:SMOKE,life:.7,a:.45,drag:2,el:.6});if(big>1.8){veil(vig,0x3a18a8,.62,800);decal3('crack',x,z,7,0x6a48ff,1.2)}}
  const dx=g.x-s.x,dz=g.z-s.z,v=Math.hypot(dx,dz)/Math.max(dt,.001),h=(q.g.userData.aura?.[1]||1)*.6*(q.sc||1);
  // за быстрым зверем тянется фиолетовое пламя и чернильный след
  if(v>4&&v<60){if(R_()<dt*40)ink.add(g.x+rnd(.4,-.4)*big,g.y+rnd(h,.2),g.z+rnd(.4,-.4)*big,-dx*4,.4,-dz*4,0x0c0620,{t:SMOKE,s:.3*big,s1:.7*big,life:.4,a:.4,floor:false});
   for(let i=many(2);i>0;i--)lit.add(g.x+rnd(.4,-.4)*big,g.y+rnd(h,.15),g.z+rnd(.4,-.4)*big,-dx/dt*.45,0,-dz/dt*.45,0x7a58ff,{life:.2,s:.2*Math.min(2,big),t:DROP,st:.35,a:.8,floor:false});
   if((s.step-=dt)<0&&big>1.3&&g.y<.6){s.step=.16;decal3('claws',g.x,g.z,1.6*big,0x6a48ff,.7,{rot:Math.atan2(dx,dz),grow:.8})}}
  else if(R_()<dt*6*big)lit.add(g.x+rnd(.8,-.8)*big,g.y+rnd(h*1.6,.2),g.z+rnd(.8,-.8)*big,0,rnd(1,.3),0,0x8a68ff,{life:.7,s:.14,floor:false});
  s.x=g.x;s.y=g.y;s.z=g.z}
 for(const[q,s]of beasts)if(!live.includes(q)){beasts.delete(q);if(S.mode!=='play')continue;ringOut(lit,s.x,s.y+.7,s.z,16,0x7a58ff,1.4*s.big,-4*s.big,{life:.3,s:.18,t:DROP,st:.3,floor:false});lit.add(s.x,s.y+.8,s.z,0,0,0,0x9a78ff,{t:RING,s:1.8*s.big,s1:.2,life:.3,floor:false})}}

// ================= ТЕРРИТОРИИ ГЕРОЯ =================
const HUE={stop:[0xffc070,0xfff0d0],blood:[0xff1830,0x8a0010],puppet:[0xffd24a,0xfff0b0],mirror:[0x8ad8ff,0xffffff],shrine:[0xff4a2a,0xffd0c0],shadows:[0x7a58ff,0xd8c8ff],future:[0x4affc8,0xe0fff4],grave:[0xd8d0e8,0xd01830],h_echo:[0x3ad6c8,0xd0fff8],h_kastet:[0xffa22a,0xffe8c0],h_vozhak:[0x5adc6a,0xd8ffd8],h_shtil:[0x4aa8ff,0xe0f0ff],h_zhnec:[0xe0304a,0xffd0d0]};
// ---- второе небо: медленно вращающийся узор поверх купола ----
const skyPaint=(draw)=>lazy(()=>{const t=cvs(1024,512,draw);t.wrapS=THREE.RepeatWrapping;return t});
const soft=(x,px,py,r,c,a_)=>{const g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');x.globalAlpha=a_;x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2);x.globalAlpha=1};
// всё повторяется по ширине без шва
const wrap=(w,f)=>{f(0);f(-w);f(w)};
const SKY2={
 stop:skyPaint((x,w,h)=>{x.strokeStyle='#ffd8a0';for(let i=0;i<7;i++){const px=(i+.5)*w/7,py=h*(.22+(i%3)*.08),r=34+(i*17)%40;x.globalAlpha=.55;x.lineWidth=4;x.beginPath();x.arc(px,py,r,0,TAU);x.stroke();for(let k=0;k<12;k++){const an=k/12*TAU;x.beginPath();x.moveTo(px+Math.sin(an)*r*.78,py-Math.cos(an)*r*.78);x.lineTo(px+Math.sin(an)*r,py-Math.cos(an)*r);x.stroke()}x.lineWidth=6;x.beginPath();x.moveTo(px,py);x.lineTo(px+Math.sin(i)*r*.7,py-Math.cos(i)*r*.7);x.stroke()}x.globalAlpha=1}),
 blood:skyPaint((x,w,h)=>{for(let j=0;j<5;j++){x.strokeStyle=j%2?'#ff2030':'#8a0414';x.lineWidth=14-j*2;x.globalAlpha=.6-j*.07;x.beginPath();for(let i=0;i<=w;i+=8){const y=h*(.14+j*.075)+Math.sin(i/w*TAU*(3+j))*18+Math.sin(i/w*TAU*(7+j*2))*7;x[i?'lineTo':'moveTo'](i,y)}x.stroke()}x.globalAlpha=1;for(let i=0;i<60;i++){const px=rnd(w),py=rnd(h*.45),l=rnd(70,14),g=x.createLinearGradient(0,py,0,py+l);g.addColorStop(0,'rgba(120,0,10,0)');g.addColorStop(1,'rgba(255,40,50,.8)');x.fillStyle=g;x.fillRect(px,py,3,l);x.beginPath();x.arc(px+1.5,py+l,3.5,0,TAU);x.fill()}}),
 puppet:skyPaint((x,w,h)=>{for(let i=0;i<40;i++){const px=rnd(w),py=rnd(h*.5,h*.1);x.strokeStyle='rgba(255,220,120,.4)';x.lineWidth=2;x.beginPath();x.moveTo(px,0);x.lineTo(px,py);x.stroke();if(i%3===0){x.fillStyle='rgba(255,210,90,.75)';x.beginPath();x.arc(px,py,9,0,TAU);x.fill();x.fillRect(px-5,py+8,10,24);x.lineWidth=5;x.strokeStyle='rgba(255,210,90,.75)';x.beginPath();x.moveTo(px-20,py+14);x.lineTo(px,py+16);x.lineTo(px+20,py+6);x.moveTo(px-10,py+52);x.lineTo(px,py+30);x.lineTo(px+12,py+50);x.stroke()}else soft(x,px,py,14,'#ffe090',.8)}}),
 mirror:skyPaint((x,w,h)=>{for(let i=0;i<34;i++){const px=rnd(w),py=rnd(h*.5,h*.04),r=rnd(54,12),an=rnd(TAU);x.save();x.translate(px,py);x.rotate(an);const g=x.createLinearGradient(-r,0,r,0);g.addColorStop(0,'rgba(120,200,255,0)');g.addColorStop(.5,'rgba(230,250,255,.5)');g.addColorStop(1,'rgba(120,200,255,.08)');x.fillStyle=g;x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=2;x.beginPath();x.moveTo(0,-r);x.lineTo(r*.45,r*.3);x.lineTo(-r*.3,r*.7);x.closePath();x.fill();x.stroke();x.restore()}}),
 shrine:skyPaint((x,w,h)=>{for(let i=0;i<22;i++){const px=rnd(w),py=rnd(h*.46,h*.05),l=rnd(220,60),an=rnd(1.1,-1.1);x.save();x.translate(px,py);x.rotate(an);x.fillStyle=i%3?'rgba(255,70,30,.75)':'rgba(255,230,220,.9)';x.beginPath();x.moveTo(-l/2,0);x.quadraticCurveTo(0,-5,l/2,0);x.quadraticCurveTo(0,5,-l/2,0);x.fill();x.restore()}for(let i=0;i<120;i++)soft(x,rnd(w),rnd(h*.55),rnd(7,2),'#ff6a30',.9)}),
 shadows:skyPaint((x,w,h)=>{for(let i=0;i<30;i++)wrap(w,o=>soft(x,(i*173)%w+o,h*(.2+(i%5)*.06),70+(i%4)*20,i%2?'#5a30c8':'#2a1470',.34));for(let i=0;i<16;i++){const px=rnd(w),py=rnd(h*.46,h*.12),s=rnd(1.4,.7);x.fillStyle=i%2?'#ff3858':'#e8e0ff';x.shadowColor=x.fillStyle;x.shadowBlur=14;for(const d of[-13,13]){x.beginPath();x.ellipse(px+d*s,py,9*s,3.5*s,d>0?-.3:.3,0,TAU);x.fill()}x.shadowBlur=0}}),
 future:skyPaint((x,w,h)=>{x.strokeStyle='rgba(74,255,200,.34)';x.lineWidth=2;for(let i=0;i<32;i++){x.beginPath();x.moveTo(i*w/32,h*.08);x.lineTo(i*w/32,h*.55);x.stroke()}for(let j=0;j<6;j++){x.beginPath();x.moveTo(0,h*(.1+j*.09));x.lineTo(w,h*(.1+j*.09));x.stroke()}x.font='bold 20px monospace';x.fillStyle='rgba(190,255,235,.75)';for(let i=0;i<46;i++)x.fillText(`${rnd(15)|0}.${rnd(9)|0} с`,rnd(w),rnd(h*.5,h*.1))})};
const skyG=new THREE.SphereGeometry(20.5,48,20,0,TAU,0,Math.PI*.56);
// горизонту — больше места на картинке: камера смотрит низко
const lift=(g,p)=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,Math.pow(Math.max(0,u.getY(i)),p))};
lift(skyG,.34);
const sky2=new THREE.Mesh(skyG,new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,fog:false,side:THREE.BackSide,blending:THREE.AdditiveBlending,map:fadeTex}));sky2.visible=false;sky2.renderOrder=-1;scene.add(sky2);
// ---- стена по краю арены ----
const wallTex=cvs(256,64,(x,w,h)=>{const g=x.createLinearGradient(0,h,0,0);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.18,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h);for(let i=0;i<60;i++){x.fillStyle=`rgba(255,255,255,${rnd(.7,.2)})`;x.fillRect(rnd(w),rnd(h,h*.2),2,rnd(22,6))}});wallTex.wrapS=THREE.RepeatWrapping;wallTex.repeat.set(8,1);
const wall=new THREE.Mesh(tubeG,addMat({map:wallTex,side:THREE.BackSide}));wall.visible=false;wall.renderOrder=3;scene.add(wall);
const arena=(x,z,color,r,h,op)=>{wall.visible=!lite();wall.position.set(x,0,z);wall.scale.set(r,h,r);wall.material.color.setHex(color);wall.material.opacity=op};

const active=()=>S.domain>0?'stop':S.dom2?S.dom2.k:null;
let inside=null,castK=null,castStage=0,sigil=null,floorS=null,floorS2=null,amb=0,insideT=0;
const center0=V(0,0,0);
// погода внутри: то, что видно всегда
const WEATHER={
 stop(c){const x=c.x+rnd(9,-9),z=c.z+rnd(9,-9);lit.add(x,rnd(5,.2),z,0,.05,0,R_()<.6?0xffd890:0xffffff,{life:rnd(2.6,1.4),s:rnd(.16,.06),s1:.05,t:R_()<.25?SPARK:GLOW,a:.85,fin:.3,floor:false})},
 blood(c){const x=c.x+rnd(11,-11),z=c.z+rnd(11,-11);if(R_()<.6)lit.add(x,.15,z,0,rnd(1.3,.5),0,R_()<.5?0xff2030:0xa00818,{life:rnd(1.6,.8),s:rnd(.18,.07),a:.85,fin:.2,floor:false});else lit.add(x,rnd(8,5),z,0,-rnd(9,6),0,0xd01020,{life:.75,s:.1,t:DROP,st:.3,floor:false});if(R_()<.1)lit.add(x,.2,z,0,0,0,0xff2030,{t:RING,s:.1,s1:1.2,life:.6,a:.7,floor:false})},
 puppet(c){const x=c.x+rnd(9,-9),z=c.z+rnd(9,-9);lit.add(x,rnd(6,3),z,rnd(.5,-.5),-rnd(1.2,.6),rnd(.5,-.5),R_()<.7?0xffd24a:0xff5030,{life:rnd(3,1.8),s:rnd(.14,.07),s1:.08,t:SQ,spin:rnd(6,-6),a:.9,fin:.2});if(R_()<.12)lit.add(x,4.5,z,0,-.01,0,0xffe090,{life:.5,s:1.6,s1:1.6,t:DROP,st:.0001,a:.5,floor:false,rot:1.5708})},
 mirror(c){const x=c.x+rnd(10,-10),z=c.z+rnd(10,-10);lit.add(x,rnd(4.5,.3),z,0,rnd(.4,-.2),0,R_()<.6?0x9ae4ff:0xffffff,{life:rnd(1.4,.6),s:rnd(.3,.1),t:R_()<.5?SPARK:SHARD,spin:rnd(3,-3),a:.8,fin:.45,floor:false})},
 shrine(c){const x=c.x+rnd(11,-11),z=c.z+rnd(11,-11);if(R_()<.65)lit.add(x,rnd(5,2),z,rnd(2.4,.8),-rnd(1.2,.5),rnd(.8,-.8),R_()<.7?0xff3a20:0xff9a80,{life:rnd(2.4,1.4),s:rnd(.15,.08),s1:.07,t:SHARD,spin:rnd(8,-8),fin:.15});else lit.add(x,.1,z,0,rnd(2.4,.8),0,0xff8a30,{life:rnd(1.2,.6),s:.09,a:.9,floor:false})},
 shadows(c){const x=c.x+rnd(11,-11),z=c.z+rnd(11,-11);if(R_()<.45)ink.add(x,.2,z,rnd(.4,-.4),rnd(.9,.3),rnd(.4,-.4),0x0c0624,{t:SMOKE,life:rnd(2,1.2),s:.5,s1:1.5,a:.55,fin:.3,floor:false});else lit.add(x,rnd(3,.2),z,rnd(.6,-.6),rnd(.5,-.1),rnd(.6,-.6),R_()<.85?0x8a68ff:0xff3858,{life:rnd(2,1),s:rnd(.16,.08),fin:.3,floor:false})},
 future(c){const x=c.x+rnd(10,-10),z=c.z+rnd(10,-10);lit.add(x,rnd(5,.3),z,0,-rnd(1.4,.5),0,R_()<.7?0x4affc8:0xe0fff4,{life:rnd(1.5,.8),s:rnd(.13,.06),s1:.05,t:R_()<.5?SQ:DROP,st:R_()<.5?.6:0,a:.8,fin:.3,floor:false,rot:0})}};
const WRATE={stop:20,blood:22,puppet:16,mirror:14,shrine:18,shadows:16,future:22};

function charge(k,t,dt){const[c,c2]=HUE[k]||HUE.shrine;
 if(castK!==k){castK=k;castStage=0;sigil?.off();sigil=hold(k in TX?k:'shrine',pos.x,pos.z,5,c,DCAST+.4,{grow:.15,spin:2.2,in:.7,keep:true,y:.22});decal3('ring',pos.x,pos.z,9,c,.9,{grow:1,a:.5,in:.6});veil(vig,c,.45,1100,{peak:.7})}
 if(t<.95){hero.g.updateMatrixWorld(true);const h=hero.arm[0].h.getWorldPosition(tmp),h2=hero.arm[1].h.getWorldPosition(tmp2);h.add(h2).multiplyScalar(.5);
  for(let i=many(3);i>0;i--)if(R_()<dt*45){const an=R_()*TAU,r=rnd(2.6,1.6),y=rnd(2.4,.1),life=.34;lit.add(pos.x+Math.cos(an)*r,y,pos.z+Math.sin(an)*r,(h.x-pos.x-Math.cos(an)*r)/life,(h.y-y)/life,(h.z-pos.z-Math.sin(an)*r)/life,R_()<.7?c:c2,{life,s:.1,t:DROP,st:.3,floor:false})}
  lit.add(h.x,h.y,h.z,0,0,0,c,{life:.06,s:.35+t*.7,a:.75,floor:false});if(R_()<dt*9){const an=R_()*TAU,r=rnd(2.2,1.2);lit.add(pos.x+Math.cos(an)*r,.2,pos.z+Math.sin(an)*r,0,3,0,c,{life:.7,s:.16,t:DROP,st:1,floor:false})}}
 else if(!castStage){castStage=1;pillar(pos.x,pos.z,c,.9,16,1.1,.75,1.2);ringOut(lit,pos.x,.4,pos.z,46,c,1,16,{life:.8,s:.34,t:DROP,st:.25,drag:1.4,floor:false});ringOut(lit,pos.x,.2,pos.z,30,c2,.6,9,{life:1,s:.2,up:2,floor:false});
  spray(lit,pos.x,1.2,pos.z,40,c2,11,{s:.16,t:SHARD,spin:9,life:.9,up:4,g:6});lit.add(pos.x,1.4,pos.z,0,0,0,c,{t:RING,s:1,s1:14,life:.55,floor:false});veil(vig,c,.75,900);veil(lines,c2,.3,500,{s0:.9,s1:1.3})}}

function enter(k){inside=k;insideT=0;amb=0;const[c]=HUE[k]||HUE.shrine;center0.set(pos.x,0,pos.z);if(S.dom2)center0.copy(S.dom2.root.position);sigil?.off();sigil=null;
 floorS=hold(k in TX?k:'shrine',center0.x,center0.z,17,c,60,{spin:.09,a:k==='shadows'?.34:.17,keep:true,grow:.2,in:.8,y:.21});
 floorS2=hold(k in TX?k:'shrine',center0.x,center0.z,6.5,c,60,{spin:-.5,a:k==='shadows'?.3:.14,keep:true,grow:.3,in:.6,y:.23});
 ringOut(lit,center0.x,.3,center0.z,36,c,2,10,{life:1.1,s:.26,drag:1,floor:false});
 if(SKY2[k]&&!lite()){sky2.material.map=SKY2[k]();sky2.material.opacity=0;sky2.visible=true}else sky2.visible=false}
function leave(){const k=inside,[c,c2]=HUE[k]||HUE.shrine;inside=null;floorS?.off();floorS2?.off();floorS=floorS2=null;sky2.visible=false;wall.visible=false;
 if(S.mode!=='play')return;
 // купол осыпается осколками, свет уходит в героя
 for(let i=many(90);i>0;i--){const an=R_()*TAU,el=rnd(1.2,.1),r=rnd(13,8);lit.add(center0.x+Math.cos(an)*Math.cos(el)*r,Math.sin(el)*r+1,center0.z+Math.sin(an)*Math.cos(el)*r,rnd(1.5,-1.5),-rnd(2),rnd(1.5,-1.5),R_()<.7?c:c2,{life:rnd(1.3,.6),s:rnd(.45,.14),s1:.1,t:SHARD,spin:rnd(9,-9),g:9,a:.9})}
 decal3('ring',pos.x,pos.z,14,c,.7,{grow:1,a:.8});ringOut(lit,pos.x,1,pos.z,30,c,7,-14,{life:.45,s:.22,t:DROP,st:.3,floor:false});veil(vig,c,.6,700)}
// удар внутри территории: у каждой свой отклик
let fxBudget=0;
const HIT={
 stop(p){lit.add(p.x,p.y+.5,p.z,0,0,0,0xffd890,{t:RING,s:.9,s1:.3,life:.35,floor:false});spray(lit,p.x,p.y,p.z,5,0xfff0c0,3,{s:.13,t:SPARK,life:.3})},
 blood(p){spray(lit,p.x,p.y,p.z,9,0xff1828,5,{s:.14,t:DROP,st:.3,g:16,life:.55});lit.add(p.x,.2,p.z,0,0,0,0xff2030,{t:RING,s:.3,s1:2.2,life:.4,floor:false})},
 puppet(p){lit.add(p.x,p.y+3,p.z,0,-.01,0,0xffe090,{life:.3,s:3.2,s1:3.2,t:DROP,st:.0001,rot:1.5708,floor:false,a:.8});spray(lit,p.x,p.y+.3,p.z,6,0xffd24a,4,{s:.16,t:SQ,spin:9,life:.5,g:8})},
 mirror(p){spray(lit,p.x,p.y,p.z,9,0xd8f4ff,6,{s:.24,t:SHARD,spin:12,g:12,life:.55});lit.add(p.x,p.y,p.z,0,0,0,0xffffff,{t:SPARK,s:1.4,s1:.2,life:.16,floor:false})},
 shrine(p){const an=rnd(3.14);for(const s of[-1,1])lit.add(p.x,p.y,p.z,0,0,0,s>0?0xffffff:0xff3a18,{life:.18,s:.5,s1:3,t:SPARK,rot:an+(s>0?0:.12),floor:false});spray(lit,p.x,p.y,p.z,6,0xff3a18,5,{s:.14,t:SHARD,spin:9,g:10,life:.5})},
 shadows(p){for(let i=many(6);i>0;i--)lit.add(p.x+rnd(.5,-.5),.1,p.z+rnd(.5,-.5),0,rnd(6,3),0,0x7a58ff,{life:rnd(.4,.22),s:.2,t:DROP,st:.5,drag:3,floor:false});spray(ink,p.x,p.y,p.z,4,0x0a0420,2,{s:.3,s1:.9,t:SMOKE,life:.5,a:.7})},
 future(p){spray(lit,p.x,p.y,p.z,8,0x4affc8,4,{s:.14,t:SQ,life:.4,drag:3,rot:0});lit.add(p.x,p.y,p.z,0,0,0,0xe0fff4,{t:RING,s:1.4,s1:.3,life:.28,floor:false})}};
// ---- финал: один большой знак ----
function finale(k){const[c,c2]=HUE[k]||HUE.shrine,x=pos.x,z=pos.z,all=foes.filter(e=>!e.k.fixed&&Math.hypot(e.m.g.position.x-x,e.m.g.position.z-z)<22).slice(0,12);
 decal3(k in TX?k:'shrine',x,z,30,c,1.3,{grow:.08,spin:1.2,in:.55,y:.24,a:.5});pillar(x,z,c,1,18,.9,.5,1.2);veil(vig,c,.7,800);
 if(k==='stop'){ringOut(lit,x,1.3,z,60,c,1,26,{life:.7,s:.3,t:DROP,st:.25,floor:false});for(let i=0;i<3;i++)lit.add(x,3,z,0,0,0,i?c:c2,{t:RING,s:1,s1:18+i*4,life:.45,wait:i*.12,floor:false})}
 else if(k==='blood'){for(let j=0;j<3;j++)ringOut(lit,x,.2,z,44,j?0xc00818:0xff2838,1+j*.6,11+j*2,{life:1.1,s:.5,t:DROP,st:.2,up:7-j*1.5,g:14,wait:j*.14})}
 else if(k==='puppet'){for(const e of all){const p=e.m.g.position;lit.add(p.x,6,p.z,0,-.01,0,0xffe090,{life:.45,s:7,s1:7,t:DROP,st:.0001,rot:1.5708,floor:false});spray(lit,p.x,1.4,p.z,14,c,7,{s:.2,t:SQ,spin:10,life:.7,g:9})}veil(xx,c2,.5,350)}
 else if(k==='mirror'){for(const e of all){const p=e.m.g.position;spray(lit,p.x,1.3,p.z,20,c2,10,{s:.34,t:SHARD,spin:12,life:.8,g:11})}for(let i=0;i<10;i++){const an=i/10*TAU;spray(lit,x+Math.sin(an)*9.5,2.8,z+Math.cos(an)*9.5,8,c,6,{s:.4,t:SHARD,spin:8,life:1,g:10})}}
 else if(k==='shrine'){veil(xx,0xff2a10,1,520,{peak:.12,s0:.3,s1:1.15});spray(lit,x,2,z,80,0xff3a20,16,{s:.22,t:SHARD,spin:10,life:1,drag:2,g:5})}
 else if(k==='shadows'){ringOut(lit,x,.6,z,56,c,13,-15,{life:.75,s:.3,t:DROP,st:.3,floor:false});spray(ink,x,1,z,24,0x0a0420,9,{s:.8,s1:2.4,t:SMOKE,life:1.1,a:.6,drag:2,wait:.7});for(const e of all){const p=e.m.g.position;HIT.shadows(V(p.x,1,p.z))}}
 else{for(let i=0;i<4;i++)lit.add(x,1.6,z,0,0,0,i%2?c2:c,{t:RING,s:24,s1:.5,life:.55,wait:i*.11,floor:false});for(const e of all){const p=e.m.g.position;spray(lit,p.x,1.3,p.z,14,c,6,{s:.18,t:SQ,life:.6,drag:3,rot:0})}}}
for(const k in DOMAIN.MODE){const f=DOMAIN.MODE[k].final;DOMAIN.MODE[k].final=function(d){finale(k);return f.call(this,d)}}
const wakePrev=DOMAIN.wake;DOMAIN.wake=function(){finale('stop');return wakePrev?.()};

function domainTick3(dt){
 if(S.castT>0){const t=DCAST-S.castT,k=S.kind||'stop';charge(k,t,dt);return}
 castK=null;const k=active();
 if(inside&&inside!==k)leave();if(!k){if(sigil){sigil.off();sigil=null}return}
 if(!inside)enter(k);insideT+=dt;const[c]=HUE[k]||HUE.shrine;
 if(S.dom2)center0.copy(S.dom2.root.position);
 amb+=dt*(WRATE[k]||16)*(lite()?.35:1);for(;amb>=1;amb--)WEATHER[k]?.(center0);
 fxBudget=Math.min(8,fxBudget+dt*16);
 if(sky2.visible){sky2.position.set(center0.x,0,center0.z);sky2.rotation.y+=dt*(k==='future'?-.14:.045);sky2.material.opacity=Math.min(1,insideT)*(.6+Math.sin(insideT*1.7)*.12)}
 // стена по краю: у куполов и у бескупольных арен
 if(k!=='stop')arena(center0.x,center0.z,c,15,2+Math.sin(insideT*2.2)*.3,Math.min(.5,insideT*.6));else wall.visible=false}

// ================= ТЕРРИТОРИИ БОССОВ =================
const bPaint=(c,draw)=>lazy(()=>{const t=cvs(1024,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h*.62);g.addColorStop(0,'rgba(0,0,0,.94)');g.addColorStop(.55,c);g.addColorStop(.9,c);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,w,h);draw(x,w,h)});t.wrapS=THREE.RepeatWrapping;return t});
// горизонт на этой полусфере — нижний край картинки (y=h)
const each=(n,w,f)=>{for(let i=0;i<n;i++)f((i+.5)*w/n,i)};
const BSKY={
 alpha:bPaint('rgba(30,70,130,.8)',(x,w,h)=>{for(const px of[w*.25,w*.75]){soft(x,px,h*.45,120,'#bfe4ff',.6);x.fillStyle='#f0f8ff';x.beginPath();x.arc(px,h*.45,44,0,TAU);x.fill()}for(let i=0;i<90;i++){x.fillStyle='rgba(220,240,255,.7)';x.fillRect(rnd(w),rnd(h*.6),2,2)}x.fillStyle='rgba(2,5,12,.95)';each(36,w,(px,i)=>{const t=h*(.62+(i%3)*.06);x.beginPath();x.moveTo(px-22,h);x.lineTo(px,t);x.lineTo(px+22,h);x.fill()});x.fillStyle='#ffe070';each(18,w,(px,i)=>{x.fillRect(px,h*(.82+(i%3)*.04),5,3);x.fillRect(px+11,h*(.82+(i%3)*.04),5,3)})}),
 butcher:bPaint('rgba(130,14,16,.82)',(x,w,h)=>{x.strokeStyle='rgba(10,2,2,.95)';each(22,w,(px,i)=>{const b_=h*(.46+(i*7%5)*.07);x.lineWidth=4;x.beginPath();x.moveTo(px,0);x.lineTo(px,b_);x.arc(px+13,b_,13,3.14,0,true);x.stroke();if(i%2){x.fillStyle='rgba(30,2,4,.95)';x.beginPath();x.ellipse(px+4,b_+56,19,46,.15,0,TAU);x.fill();x.fillStyle='rgba(255,50,50,.5)';x.fillRect(px-2,b_+100,4,rnd(46,10))}})}),
 driver:bPaint('rgba(96,76,8,.8)',(x,w,h)=>{for(let j=0;j<3;j++){x.strokeStyle='rgba(255,225,90,.5)';x.lineWidth=5-j;x.beginPath();x.moveTo(0,h*(.48+j*.09));x.lineTo(w,h*(.48+j*.09));x.stroke()}each(14,w,(px,i)=>{soft(x,px,h*.6,48,'#ffe890',.7);x.fillStyle='#fff6c0';x.fillRect(px-18,h*.57,36,22);x.fillStyle='rgba(8,6,0,.95)';x.fillRect(px+30,h*.3,9,h*.7)});x.fillStyle='rgba(255,210,31,.8)';x.font='bold 30px monospace';each(4,w,px=>x.fillText('КОНЕЧНАЯ',px-70,h*.36))}),
 chief:bPaint('rgba(40,110,50,.78)',(x,w,h)=>{each(8,w,(px,i)=>{soft(x,px,h*.36,70,'#d8ff80',.6);x.fillStyle='#efffcc';x.fillRect(px-40,h*.33,80,12);x.fillStyle='rgba(2,14,4,.9)';x.fillRect(px-46,h*.55,92,h*.45);x.fillStyle='rgba(184,255,74,.8)';x.fillRect(px-7,h*.62,14,40);x.fillRect(px-20,h*.62+13,40,14)})}),
 boss:bPaint('rgba(10,100,82,.8)',(x,w,h)=>{each(11,w,(px,i)=>{x.strokeStyle='rgba(150,255,230,.55)';x.lineWidth=4;x.strokeRect(px-30,h*.36,60,h*.6);soft(x,px,h*.66,54,'#60ffd0',.45);x.fillStyle='rgba(1,12,10,.92)';x.beginPath();x.ellipse(px,h*.7,13,30,(i%3-1)*.2,0,TAU);x.fill();x.beginPath();x.arc(px,h*.7-38,11,0,TAU);x.fill();for(let k=0;k<6;k++){x.strokeStyle='rgba(200,255,240,.6)';x.lineWidth=2;x.beginPath();x.arc(px+rnd(22,-22),rnd(h*.94,h*.4),rnd(5,2),0,TAU);x.stroke()}})}),
 zarubin:bPaint('rgba(208,218,232,.85)',(x,w,h)=>{x.strokeStyle='rgba(60,70,90,.7)';x.lineWidth=2;for(let i=0;i<w;i+=64){x.beginPath();x.moveTo(i,h*.3);x.lineTo(i,h);x.stroke()}for(let j=h*.34;j<h;j+=56){x.beginPath();x.moveTo(0,j);x.lineTo(w,j);x.stroke()}x.fillStyle='rgba(255,42,58,.9)';each(6,w,px=>{x.fillRect(px-9,h*.44,18,56);x.fillRect(px-28,h*.44+19,56,18)});x.fillStyle='rgba(20,24,34,.85)';x.font='bold 34px serif';each(6,w,px=>x.fillText('17',px+50,h*.7))}),
 lynx:bPaint('rgba(24,100,86,.7)',(x,w,h)=>{each(30,w,(px,i)=>{x.fillStyle='rgba(1,12,10,.93)';x.fillRect(px-6,h*(.3+(i%5)*.07),12,h)});each(9,w,(px,i)=>{const py=h*(.6+(i%3)*.08);soft(x,px,py,40,'#8affd8',.5);x.fillStyle='#d0fff0';for(const s of[-1,1]){x.beginPath();x.ellipse(px+s*17,py,11,4,-s*.35,0,TAU);x.fill()}})}),
 kai:bPaint('rgba(36,60,120,.8)',(x,w,h)=>{for(const px of[w*.3,w*.8]){soft(x,px,h*.46,140,'#7ab0ff',.5);x.fillStyle='#e8f0ff';x.beginPath();x.arc(px,h*.46,58,0,TAU);x.fill()}each(34,w,(px,i)=>{x.save();x.translate(px,h*(.74+(i%3)*.05));x.rotate((i%5-2)*.1);x.fillStyle='rgba(200,220,255,.85)';x.beginPath();x.moveTo(-4,60);x.lineTo(0,-70-(i%4)*16);x.lineTo(5,60);x.fill();x.fillStyle='rgba(4,8,18,.95)';x.fillRect(-18,52,36,9);x.fillRect(-4,60,8,60);x.restore()})}),
 inga:bPaint('rgba(74,106,48,.75)',(x,w,h)=>{each(20,w,(px,i)=>{x.fillStyle=i%2?'rgba(190,220,160,.34)':'rgba(120,150,100,.42)';x.fillRect(px-22,h*.36,44,h)});x.strokeStyle='rgba(10,20,6,.9)';x.lineWidth=6;x.beginPath();x.moveTo(0,h*.36);x.lineTo(w,h*.36);x.stroke();x.fillStyle='rgba(220,255,150,.9)';x.font='bold 44px sans-serif';each(5,w,px=>x.fillText('☣',px,h*.3))}),
 gromov:bPaint('rgba(130,80,26,.8)',(x,w,h)=>{each(6,w,(px,i)=>{const g=x.createLinearGradient(px,h,px+(i%2?1:-1)*130,0);g.addColorStop(0,'rgba(255,232,180,.6)');g.addColorStop(1,'rgba(255,200,100,0)');x.fillStyle=g;x.beginPath();x.moveTo(px-6,h);x.lineTo(px+(i%2?1:-1)*130-40,0);x.lineTo(px+(i%2?1:-1)*130+40,0);x.lineTo(px+6,h);x.fill()});x.fillStyle='rgba(14,8,2,.95)';each(16,w,(px,i)=>x.fillRect(px-34,h*(.8+(i%3)*.04),68,h));x.strokeStyle='rgba(14,8,2,.95)';x.lineWidth=4;x.beginPath();for(let i=0;i<=w;i+=16){x.lineTo(i,h*.76);x.lineTo(i+8,h*.72)}x.stroke()}),
 mark:bPaint('rgba(100,36,126,.8)',(x,w,h)=>{each(16,w,(px,i)=>{const g=x.createLinearGradient(px-32,0,px+32,0);g.addColorStop(0,'rgba(30,2,40,.95)');g.addColorStop(.5,'rgba(130,40,150,.9)');g.addColorStop(1,'rgba(30,2,40,.95)');x.fillStyle=g;x.fillRect(px-32,0,64,h*(.3+Math.abs(Math.sin(i*.8))*.24))});each(7,w,(px,i)=>{soft(x,px,h*.66,70,'#f4d8ff',.45);x.fillStyle='rgba(244,216,255,.95)';x.font='56px serif';x.fillText(i%2?'♫':'♪',px-16,h*(.62+(i%3)*.06))})}),
 sablin:bPaint('rgba(130,14,34,.82)',(x,w,h)=>{x.strokeStyle='rgba(255,72,96,.65)';for(let i=0;i<34;i++){let px=rnd(w),py=rnd(h*.2);x.lineWidth=rnd(6,2);x.beginPath();x.moveTo(px,py);for(let k=0;k<8;k++){px+=rnd(36,-36);py+=rnd(48,18);x.lineTo(px,py)}x.stroke()}each(4,w,px=>soft(x,px,h*.56,100,'#ff4860',.6))})};
const capG=new THREE.SphereGeometry(23,48,20,0,TAU,0,Math.PI*.5);
lift(capG,.45);
const cap=new THREE.Mesh(capG,new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,fog:false,side:THREE.BackSide,map:fadeTex}));cap.visible=false;cap.renderOrder=-4;scene.add(cap);
const BW={
 alpha:[18,c=>[0xbfe4ff,{s:.12,fin:.3},0,-.5]],butcher:[16,c=>[0xc01420,{s:.1,t:DROP,st:.4},7,-7]],driver:[14,c=>[0xffe070,{s:.14,t:DROP,st:.6,side:14},1.4,0]],
 chief:[14,c=>[0xb8ff4a,{s:.2,t:RING,a:.8},.1,.9]],boss:[16,c=>[0x80ffe0,{s:.14,t:RING,a:.85},.1,1.2]],zarubin:[18,c=>[0xffffff,{s:.13,t:PLUS,rot:0},4,-.8]],
 lynx:[10,c=>[c,{s:.14,t:DROP,st:.7,side:8},1.6,0]],kai:[14,c=>[0xbfd8ff,{s:.3,t:SPARK,fin:.4},2,-.2]],inga:[18,c=>[c,{s:.13,fin:.3},.2,.6]],
 gromov:[20,c=>[0xff9a30,{s:.11},.1,1.6]],mark:[14,c=>[c,{s:.17,t:SQ,spin:4},.2,.9]],sablin:[14,c=>[c,{s:.18,fin:.3},.2,.8]]};
let bIn=null,bT=0,bAmb=0,bFloor=null,bCast=null,bBeat=0;
const bPos=V(0,0,0);
function bossLeave(){const c=hx(BOSS[bIn].c);bIn=null;bFloor?.off();bFloor=null;cap.visible=false;wall.visible=false;if(S.mode!=='play'||S.clash)return;
 for(let i=many(60);i>0;i--){const an=R_()*TAU,r=rnd(13,5);lit.add(bPos.x+Math.cos(an)*r,rnd(9,3),bPos.z+Math.sin(an)*r,rnd(2,-2),-rnd(3),rnd(2,-2),R_()<.8?c:0xffffff,{life:rnd(1.2,.6),s:rnd(.4,.14),t:SHARD,spin:rnd(9,-9),g:9})}
 decal3('ring',bPos.x,bPos.z,26,c,.7,{grow:.2,a:.8})}
function bossTick3(dt){
 const e=S.bossE,alive=e&&foes.includes(e)&&BOSS[e.kind],casting=alive&&$('bcast')&&!$('bcast').hidden;
 if(casting){const c=hx(BOSS[e.kind].c),p=e.m.g.position;
  if(!bCast){bCast={k:e.kind,x:p.x,z:p.z,t:0,s:hold(e.kind in TX?e.kind:'ring',p.x,p.z,7,c,3,{spin:2.6,grow:.1,in:1.4,keep:true,y:.22})};veil(vig,c,.55,2300,{peak:.85})}
  bCast.t+=dt;bCast.x=p.x;bCast.z=p.z;
  for(let i=many(3);i>0;i--)if(R_()<dt*30){const an=R_()*TAU,r=rnd(6,3),y=rnd(4,.1),l=.6;lit.add(p.x+Math.cos(an)*r,y,p.z+Math.sin(an)*r,-Math.cos(an)*r/l,(2.2-y)/l,-Math.sin(an)*r/l,c,{life:l,s:.2,t:DROP,st:.3,floor:false})}
  lit.add(p.x,p.y+1.8,p.z,0,0,0,c,{life:.07,s:1.2+bCast.t,a:.45,floor:false});return}
 if(bCast){const q=bCast,c=hx(BOSS[q.k].c);bCast=null;q.s.off();pillar(q.x,q.z,c,1.5,18,1.2,.75,1.4);ringOut(lit,q.x,.5,q.z,54,c,1.5,18,{life:.85,s:.4,t:DROP,st:.25,drag:1.3,floor:false});spray(lit,q.x,2,q.z,44,c,12,{s:.3,t:SHARD,spin:9,life:1,up:3,g:7});decal3('crack',q.x,q.z,14,c,2.2,{grow:.2});veil(vig,c,.8,900)}
 const on=alive&&S.bossDom>0&&!S.clash;
 if(bIn&&(!on||bIn!==e.kind))bossLeave();if(!on)return;
 const k=e.kind,c=hx(BOSS[k].c);
 if(!bIn){bIn=k;bT=0;bAmb=0;const p=e.m.g.position;bPos.set(p.x,0,p.z);  bFloor=hold(k in TX?k:'ring',bPos.x,bPos.z,19,c,90,{spin:.07,a:.24,keep:true,grow:.3,in:.8,y:.21});
  if(BSKY[k]){cap.material.map=BSKY[k]();cap.material.opacity=0;cap.visible=true}}
 bT+=dt;
 cap.position.set(bPos.x,-.2,bPos.z);cap.rotation.y+=dt*(k==='driver'?.22:.02);
 // небо босса смыкается, пока камера внутри; снаружи не мешает
 cap.material.opacity=Math.min(1,bT*1.4);
 arena(bPos.x,bPos.z,c,15,1.8+Math.sin(bT*2.4)*.3,Math.min(.5,bT*.5));
 const w=BW[k];if(w){bAmb+=dt*w[0]*(lite()?.35:1);for(;bAmb>=1;bAmb--){const[col,o,y0,vy]=w[1](c),x=bPos.x+rnd(11,-11),z=bPos.z+rnd(11,-11),side=o.side||0;
    lit.add(x,y0>3?rnd(y0,2):rnd(3,y0),z,side?(k==='driver'?side:rnd(side,-side)):rnd(.5,-.5),vy,side&&k!=='driver'?rnd(side,-side):rnd(.5,-.5),col,{life:side?.7:rnd(2,.9),floor:false,...o})}}
 if(k==='sablin'&&(bBeat-=dt)<0){bBeat=.9;decal3('ring',bPos.x,bPos.z,28,c,.75,{grow:.08,a:.55})}}
// удары босса по площади оставляют трещину и пыль
let shockT=0;
const shockPrev=shock;shock=function(p,color,size,dur,flat){shockPrev(p,color,size,dur,flat);
 if(bIn&&flat&&size>2&&size<9&&color===hx(BOSS[bIn].c)&&shockT<=0){shockT=.08;decal3('crack',p.x,p.z,size*1.1,color,.9,{grow:.5});decal3('scorch',p.x,p.z,size*.8,0x060304,3,{add:false,a:.75});spray(lit,p.x,.4,p.z,12,color,7,{s:.18,t:SHARD,spin:9,g:14,life:.6,up:3});spray(ink,p.x,.3,p.z,6,0x2a2020,2.5,{s:.5,s1:1.6,t:SMOKE,life:.8,a:.5,drag:2})}};

// ================= БИТВА ТЕРРИТОРИЙ =================
let clash=null,clashEnd=null;
const skyStop=lazy(()=>{const t=cvs(1024,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);[[0,'#0a0206'],[.34,'#4a1408'],[.5,'#ffb060'],[.57,'#2a0a04']].forEach(([p,c])=>g.addColorStop(p,c));x.fillStyle=g;x.fillRect(0,0,w,h);x.strokeStyle='#ffe0b0';for(const px of[w*.25,w*.75]){x.lineWidth=7;for(const r of[90,72]){x.beginPath();x.arc(px,h*.3,r,0,TAU);x.stroke()}for(let k=0;k<12;k++){const an=k/12*TAU;x.beginPath();x.moveTo(px+Math.sin(an)*56,h*.3-Math.cos(an)*56);x.lineTo(px+Math.sin(an)*72,h*.3-Math.cos(an)*72);x.stroke()}x.lineWidth=10;x.beginPath();x.moveTo(px,h*.3);x.lineTo(px+44,h*.3-28);x.moveTo(px,h*.3);x.lineTo(px-6,h*.3-64);x.stroke()}});return t});
const skyCache={};
const heroSky=k=>k==='stop'?skyStop():skyCache[k]||(DOMAIN.SKY[k]?(skyCache[k]=cvs(1024,512,DOMAIN.SKY[k])):null);
// небо босса в битве: тот же узор на тёмной основе
const foeSky=k=>skyCache['b_'+k]||(skyCache['b_'+k]=cvs(1024,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#040206');g.addColorStop(.5,BOSS[k].c);g.addColorStop(.58,'#050204');x.fillStyle=g;x.fillRect(0,0,w,h);x.drawImage(BSKY[k]().image,0,0,w,h*.56)}));
function clashTick3(dt){const q=S.clash,F=DOMAIN.clashFx;
 if(!q){if(clash){const w=clash;clash=null;split.style.opacity=0;if(S.mode!=='play')return;
   const win=w.p>50,col=win?w.their:w.mine,x=w.mx,z=w.mz;
   pillar(x,z,win?w.mine:w.their,1.6,18,1.1,.8,2);decal3(win?w.k:w.boss,x,z,26,win?w.mine:w.their,1.6,{grow:.1,spin:1.4,in:.5,y:.24});
   // разбитый купол проигравшего: крупные осколки его цвета
   for(let i=many(110);i>0;i--){const an=R_()*TAU,el=rnd(1.3),v=rnd(17,4);lit.add(x,2,z,Math.cos(an)*Math.cos(el)*v,Math.sin(el)*v,Math.sin(an)*Math.cos(el)*v,i%4?col:0xffffff,{life:rnd(1.6,.7),s:rnd(.6,.16),s1:.1,t:SHARD,spin:rnd(11,-11),g:11,drag:.8})}
   for(let i=0;i<3;i++)lit.add(x,2,z,0,0,0,i===1?0xffffff:col,{t:RING,s:1,s1:20+i*7,life:.6,wait:i*.1,floor:false});veil(vig,win?w.mine:w.their,.9,900);veil(xx,0xffffff,.8,420,{peak:.1,s0:.4,s1:1.2})}return}
 const boss=S.bossE&&BOSS[S.bossE.kind]?S.bossE:foes.find(e=>BOSS[e.kind]);if(!boss||!F)return;
 if(!clash){const mine=hx(DOMAIN.LIST[q.k].c),their=hx(BOSS[boss.kind].c);clash={k:q.k,boss:boss.kind,mine,their,p:q.p,mx:pos.x,mz:pos.z,a:0,step:q.p};
  const hs=heroSky(q.k),fs=foeSky(boss.kind);for(const[m,t]of[[F.mySky,hs],[F.theirSky,fs]]){m.material.map=t||F.grad;if(t)m.material.color.setHex(0xffffff);m.material.needsUpdate=true}
  if(hs){hs.wrapS=THREE.RepeatWrapping}
  split.style.setProperty('--c',hexCss(mine));split.style.setProperty('--e',hexCss(their))}
 const w=clash,b=boss.m.g.position;const m=q.z||{x:(pos.x+b.x)/2,z:(pos.z+b.z)/2};w.mx=m.x;w.mz=m.z;w.p=q.p;split.style.opacity=.3+Math.sin(q.t*7)*.07;
 // два луча давят друг в друга, на стыке — горящий шар
 w.a+=dt*(lite()?30:80);for(;w.a>=1;w.a--){const own=R_()<.5,fx=own?pos.x:b.x,fz=own?pos.z:b.z,dx=m.x-fx,dz=m.z-fz,d=Math.hypot(dx,dz)||1,v=16,y=rnd(1.75,1.05);
  lit.add(fx+rnd(.25,-.25),y,fz+rnd(.25,-.25),dx/d*v,0,dz/d*v,own?w.mine:w.their,{life:Math.max(.05,d/v),s:rnd(.34,.18),s1:.3,t:DROP,st:.3,a:.9,floor:false})}
 const pulse=1+Math.sin(q.t*24)*.18;
 lit.add(m.x,1.4,m.z,0,0,0,0xffffff,{life:.05,s:1.1*pulse,a:.9,floor:false});lit.add(m.x,1.4,m.z,0,0,0,q.p>=50?w.mine:w.their,{life:.05,s:2.8*pulse,a:.55,floor:false});
 for(let i=many(3);i>0;i--)if(R_()<dt*30)lit.add(m.x,1.4,m.z,rnd(9,-9),rnd(8,-2),rnd(9,-9),R_()<.5?w.mine:w.their,{life:rnd(.5,.2),s:.18,t:DROP,st:.35,g:14});
 // каждый толчок границы — волна в сторону проигрывающего
 if(q.p>w.step+1.5){lit.add(m.x,1.4,m.z,0,0,0,w.mine,{t:RING,s:.8,s1:6,life:.3,floor:false});spray(lit,m.x,1.4,m.z,14,w.mine,10,{s:.3,t:SHARD,spin:9,life:.5,g:9});decal3('ring',m.x,m.z,7,w.mine,.4,{grow:.2})}
 if(Math.abs(q.p-w.step)>1.5)w.step=q.p}

// ================= общий такт =================
const bfPrev=blackFlash;blackFlash=function(p){bfPrev(p);decal3('scorch',p.c.x,p.c.z,6,0x0a0002,5,{add:false,a:.9})};
const dmgPrev=damage;damage=function(e,d,o={}){const was=e.hp;if(chainHits&&was>0)chainHits.push([center(e,new V3),e.m.g.position.clone()]);
 dmgPrev(e,d,o);
 if(inside&&was>0&&e.hp<was&&fxBudget>=1&&!e.k.fixed){fxBudget--;HIT[inside]?.(center(e,tmp2))}};
const fxPrev=fxTick;fxTick=function(dt){fxPrev(dt);const d=Math.min(.05,S.stop>0?dt*6:dt);shockT-=d;
 if(S.mode==='play'){dashTick(d);pulseTick(d);nadeTick(d);cloneTick(d);beastTick(d);healTick(d);domainTick3(d);bossTick3(d);clashTick3(d);
  const rage=rageTick(d);if(rage)keep(0xb00010,.34+Math.sin(rageT*9)*.14);else if(bIn)keep(hx(BOSS[bIn].c),.2);else if(inside)keep((HUE[inside]||HUE.shrine)[0],.18);else keep(keepC,0);
  wallTex.offset.x+=d*.02}
 lit.tick(d);ink.tick(d);decTick(d);pilTick(d)};
function clearFx(){lit.clear();ink.clear();for(const q of DEC){q.m.visible=false;q.keep=false}for(const q of PIL)q.m.visible=false;trailA.clear();trailB.clear();
 seenClones.clear();nadeSeen.clear();beasts.clear();inside=null;castK=null;sigil=floorS=floorS2=bFloor=null;bIn=null;bCast=null;clash=null;dashing=null;punchSeen=null;healT=0;
 sky2.visible=cap.visible=wall.visible=false;split.style.opacity=0;keep(keepC,0);for(const e of ov.children)for(const a_ of e.getAnimations())a_.cancel()}
const clearPrev=resetCombat;resetCombat=function(){clearFx();clearPrev()};
const modePrev=setMode;setMode=function(m){modePrev(m);ov.style.display=m==='play'?'':'none'};
window.ABIL3={lit,ink,decal:decal3,pillar};
})();
