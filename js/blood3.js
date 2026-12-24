// Кровь 3: рисованные пятна и лужи на земле и стенах, дуги по направлению удара, раны на телах, следы ног, разрубленные пополам.
// Только зрелище: урон, здоровье и шансы, влияющие на бой, не меняются.
(()=>{
const lite=()=>document.body.classList.contains('lite');
const rdt=dt=>S.stop>0?Math.min(.05,dt*6):dt;
const UP=new V3(0,1,0),V=new V3(),W=new V3(),N=new V3(),Q=new THREE.Quaternion(),M4=new THREE.Matrix4(),ZERO=new THREE.Matrix4().makeScale(0,0,0),o3=new THREE.Object3D();
const pick=a=>a[Math.random()*a.length|0];

// ================= АТЛАС: 4×4 клетки, всё рисуется один раз =================
const CELL={blob:[0,1,2,3],streak:[4,5],pool:[6,7],print:8,smear:9,burst:10,drip:11,hole:12,slash:13,tear:14,mist:15};
const atlas=(()=>{const C=256,c=document.createElement('canvas');c.width=c.height=C*4;const x=c.getContext('2d');
 let seed=91;const r=(a=1,b=0)=>b+(a-b)*((seed=seed*48271%2147483647)/2147483647);
 const ink=(k,a=1)=>`rgba(${k|0},${k*.012|0},${k*.07|0},${a})`;
 const oval=(px,py,rx,ry,an,col)=>{x.fillStyle=col;x.beginPath();x.ellipse(px,py,Math.max(.5,rx),Math.max(.5,ry),an,0,7);x.fill()};
 // неровное пятно с плавным краем
 const blob=(px,py,rad,rough,col,n=17)=>{const p=[];for(let i=0;i<n;i++){const an=i/n*6.2832,k=rad*(1+r(rough,-rough)+(r()<.14?rough*1.3:0));p.push([px+Math.cos(an)*k,py+Math.sin(an)*k])}
  x.fillStyle=col;x.beginPath();const m=i=>[(p[i%n][0]+p[(i+1)%n][0])/2,(p[i%n][1]+p[(i+1)%n][1])/2];x.moveTo(...m(n-1));for(let i=0;i<n;i++)x.quadraticCurveTo(...p[i],...m(i));x.fill()};
 // капля, вытянутая от центра, с хвостиком
 const ray_=(px,py,an,from,to,w,col)=>{const cs=Math.cos(an),sn=Math.sin(an);x.strokeStyle=col;x.lineCap='round';x.lineWidth=w*.7;x.beginPath();x.moveTo(px+cs*from,py+sn*from);x.lineTo(px+cs*to,py+sn*to);x.stroke();oval(px+cs*to,py+sn*to,w*1.5,w,an,col)};
 // мокрый блик
 const gloss=(px,py,rad,a=.2)=>{x.strokeStyle=`rgba(255,170,170,${a})`;x.lineCap='round';x.lineWidth=rad*.1;x.beginPath();x.arc(px,py,rad*.6,3.5,4.5);x.stroke();oval(px+rad*.18,py-rad*.42,rad*.07,rad*.045,.3,`rgba(255,205,205,${a*1.4})`);oval(px-rad*.5,py+rad*.1,rad*.04,rad*.03,0,`rgba(255,190,190,${a})`)};
 const cell=(i,f)=>{x.save();x.translate(i%4*C,(i/4|0)*C);x.beginPath();x.rect(0,0,C,C);x.clip();f();x.restore()};
 // 0-3: кляксы с брызгами
 for(const i of CELL.blob)cell(i,()=>{for(let k=0;k<11;k++){const an=r(6.3),to=r(112,62);ray_(128,128,an,30,to,r(6,2),ink(r(82,60),.92));if(r()<.6)oval(128+Math.cos(an)*(to+12),128+Math.sin(an)*(to+12),r(4,1.5),r(4,1.5),0,ink(70,.9))}
  blob(128,128,r(62,52),.24,ink(78,.95));blob(128+r(8,-8),128+r(8,-8),38,.3,ink(52,.85));for(let k=0;k<22;k++){const an=r(6.3),d=r(118,66);oval(128+Math.cos(an)*d,128+Math.sin(an)*d,r(3.6,1),r(3.6,1),0,ink(r(80,56),.9))}
  gloss(118,118,52,.17)});
 // 4-5: полоса по направлению удара (летит снизу вверх по клетке)
 for(const i of CELL.streak)cell(i,()=>{blob(128,196,32,.34,ink(72,.93));for(let k=0;k<26;k++){const d=r(176,10),sp=(r(1,-1))*(14+d*.22),px=128+sp,py=196-d,w=r(6,1.6)*(1-d/300);oval(px,py,w,w*r(4.5,1.8),Math.atan2(sp,d*2.2),ink(r(84,58),.92))}
  for(let k=0;k<4;k++){const sp=r(30,-30);x.strokeStyle=ink(66,.85);x.lineWidth=r(9,3);x.lineCap='round';x.beginPath();x.moveTo(128+sp*.2,190);x.quadraticCurveTo(128+sp*.5,130,128+sp,r(120,30));x.stroke()}gloss(126,194,28,.16)});
 // 6-7: лужа — тёмная середина, гуще к краю, блики
 for(const i of CELL.pool)cell(i,()=>{blob(128,128,100,.13,ink(62,.93),21);for(let k=0;k<6;k++){const an=r(6.3),d=r(82,64);blob(128+Math.cos(an)*d,128+Math.sin(an)*d,r(34,18),.18,ink(62,.93),11)}
  x.globalCompositeOperation='source-atop';const g=x.createRadialGradient(128,128,10,128,128,118);g.addColorStop(0,ink(30,.95));g.addColorStop(.6,ink(44,.7));g.addColorStop(.85,ink(88,.55));g.addColorStop(1,ink(58,.5));x.fillStyle=g;x.fillRect(0,0,C,C);x.globalCompositeOperation='source-over';
  gloss(128,128,100,.16);gloss(150,156,52,.09);for(let k=0;k<9;k++){const an=r(6.3),d=r(124,108);oval(128+Math.cos(an)*d,128+Math.sin(an)*d,r(5,2),r(5,2),0,ink(66,.9))}});
 // 8: отпечаток подошвы (носок вверх)
 cell(CELL.print,()=>{const col=ink(66,.95);blob(128,92,48,.07,col,13);oval(128,128,36,52,0,col);oval(130,206,36,32,0,col);x.globalCompositeOperation='destination-out';x.strokeStyle='#000';x.lineWidth=9;for(let k=0;k<4;k++){x.beginPath();x.moveTo(84,62+k*30);x.lineTo(128,78+k*30);x.lineTo(172,62+k*30);x.stroke()}x.lineWidth=7;for(let k=0;k<2;k++){x.beginPath();x.moveTo(94,196+k*20);x.lineTo(166,196+k*20);x.stroke()}for(let k=0;k<30;k++)oval(r(180,76),r(236,40),r(8,2),r(8,2),0,`rgba(0,0,0,${r(.8,.3)})`);x.globalCompositeOperation='source-over'});
 // 9: волочение — рваные продольные мазки
 cell(CELL.smear,()=>{for(let k=0;k<22;k++){const px=128+r(44,-44),w=r(13,3);x.strokeStyle=ink(r(80,46),r(.85,.45));x.lineWidth=w;x.lineCap='round';x.beginPath();x.moveTo(px+r(10,-10),r(246,190));x.quadraticCurveTo(px+r(22,-22),128,px+r(16,-16),r(70,10));x.stroke()}});
 // 10: выплеск в воздухе, летит вправо
 cell(CELL.burst,()=>{for(let k=0;k<20;k++){const an=r(.75,-.75),to=r(196,70);x.strokeStyle=ink(r(104,70),.9);x.lineWidth=r(9,2)*(1-to/300);x.lineCap='round';x.beginPath();x.moveTo(40,128);x.quadraticCurveTo(40+Math.cos(an)*to*.6,128+Math.sin(an)*to*.45,40+Math.cos(an)*to,128+Math.sin(an)*to*.75);x.stroke();oval(40+Math.cos(an)*to,128+Math.sin(an)*to*.75,r(10,3),r(6,2),an,ink(92,.95))}
  blob(56,128,26,.4,ink(80,.95),13);for(let k=0;k<60;k++){const an=r(1,-1),d=r(208,40);oval(40+Math.cos(an)*d,128+Math.sin(an)*d*.75,r(4,1),r(3,1),an,ink(r(100,64),.9))}});
 // 11: потёк (растёт вниз)
 cell(CELL.drip,()=>{x.fillStyle=ink(70,.95);x.beginPath();x.moveTo(94,4);x.quadraticCurveTo(128,26,120,70);x.lineTo(118,210);x.quadraticCurveTo(100,246,128,250);x.quadraticCurveTo(156,246,138,210);x.lineTo(136,70);x.quadraticCurveTo(132,24,164,4);x.fill();oval(121,228,7,10,0,'rgba(255,180,180,.3)');x.fillStyle='rgba(255,150,150,.14)';x.fillRect(122,40,5,160)});
 // 12: входное отверстие
 cell(CELL.hole,()=>{for(let k=0;k<9;k++){const an=r(6.3);ray_(128,128,an,24,r(100,50),r(9,3),ink(r(90,66),.95))}blob(128,128,56,.26,ink(84,1));blob(128,128,34,.22,ink(48,1),11);oval(128,128,19,17,0,'rgba(8,0,0,1)');gloss(122,122,50,.3)});
 // 13: рубленый разрез
 cell(CELL.slash,()=>{const lens_=(h,col,dy=0)=>{x.fillStyle=col;x.beginPath();x.moveTo(8,128+dy);x.quadraticCurveTo(128,128-h+dy,248,120+dy);x.quadraticCurveTo(128,128+h+dy,8,128+dy);x.fill()};
  for(let k=0;k<14;k++){const px=r(220,36);x.strokeStyle=ink(r(88,62),.92);x.lineWidth=r(11,3);x.lineCap='round';x.beginPath();x.moveTo(px,128);x.lineTo(px+r(10,-10),128+r(100,26));x.stroke()}
  lens_(62,ink(88,.97));lens_(40,ink(46,1));lens_(20,'rgba(10,0,0,1)',-2);x.strokeStyle='rgba(255,170,165,.4)';x.lineWidth=4;x.beginPath();x.moveTo(40,134);x.quadraticCurveTo(128,160,216,128);x.stroke()});
 // 14: рваная рана
 cell(CELL.tear,()=>{for(let k=0;k<12;k++)ray_(128,128,r(6.3),30,r(114,60),r(10,3),ink(r(88,62),.95));blob(128,128,72,.4,ink(80,1),19);blob(128,128,46,.45,ink(42,1),15);blob(120,134,24,.5,'rgba(12,0,0,1)',11);for(let k=0;k<7;k++)oval(128+r(36,-36),128+r(36,-36),r(8,3),r(5,2),r(3),ink(120,.9));oval(146,112,9,4,.8,'rgba(190,170,140,.9)');gloss(120,118,66,.28)});
 // 15: облако мелких капель
 cell(CELL.mist,()=>{for(let k=0;k<170;k++){const an=r(6.3),d=Math.pow(r(),.7)*116;const s=r(6,1.2)*(1-d/170);oval(128+Math.cos(an)*d,128+Math.sin(an)*d,s*r(2.4,1),s,an,ink(r(108,62),r(.95,.6)))}});
 const t=new THREE.CanvasTexture(c);t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return t})();

// ================= СЛОЙ ПЛАШЕК: один вызов отрисовки на всё =================
function layer(n,opt,flat){const g=new THREE.PlaneGeometry(2,2);if(flat)g.rotateX(-Math.PI/2);
 const at=new THREE.InstancedBufferAttribute(new Float32Array(n*3),3);at.setUsage(THREE.DynamicDrawUsage);g.setAttribute('aC',at);
 const m=new THREE.MeshBasicMaterial({map:atlas,transparent:true,depthWrite:false,side:THREE.DoubleSide,...opt});
 m.onBeforeCompile=s=>{s.vertexShader='attribute vec3 aC;varying float vA;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvUv=vUv*.25+aC.xy;vA=aC.z;');s.fragmentShader='varying float vA;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.a*=vA;if(diffuseColor.a<.03)discard;')};
 m.customProgramCacheKey=()=>'blood3';
 const mesh=new THREE.InstancedMesh(g,m,n);mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);for(let i=0;i<n;i++)mesh.setMatrixAt(i,ZERO);mesh.count=0;scene.add(mesh);
 const set=(i,mat,cell,a=1)=>{mesh.setMatrixAt(i,mat);at.setXYZ(i,(cell%4)*.25,.75-(cell/4|0)*.25,a);if(i>=mesh.count)mesh.count=i+1;mesh.instanceMatrix.needsUpdate=true;at.needsUpdate=true};
 return{mesh,set,clear(){mesh.count=0}}}

// ================= ПЯТНА НА ЗЕМЛЕ И СТЕНАХ =================
const NS=1000,stain=layer(NS,{polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,opacity:.96},true);stain.mesh.renderOrder=1;
let si=0;const grow=[],owner=new Int32Array(NS);
const slot=()=>{const i=si%(lite()?450:NS);owner[i]=++si;return i};
const flat=(x,y,z,hx,hz,ry)=>{o3.position.set(x,y,z);o3.rotation.set(0,ry,0);o3.scale.set(hx,1,hz);o3.updateMatrix();return o3.matrix};
// hx,hz — полуразмеры; ry поворачивает так, что «верх» клетки смотрит против оси z
function mark(x,y,z,hx,hz,ry,cell,a=1){const i=slot();stain.set(i,flat(x,y+.043+(i%50)*.00022,z,hx,hz,ry),cell,a);return i}
// пятно, которое растекается
function spread(x,y,z,r,cell,dur,from=.18,delay=0,asp=1){const i=slot(),ry=rnd(6.3),yy=y+.041+(i%50)*.00022;stain.set(i,ZERO,cell,1);grow.push({i,id:owner[i],x,y:yy,z,r,ry,cell,dur,from,t:-delay,asp,wall:null});if(grow.length>90)grow.shift()}
// направление полёта (dx,dz) → поворот полосы
const along=(dx,dz)=>Math.atan2(-dx,-dz);
const pools=[];
const floorAt=y=>y>0&&y<.3?y:S.open&&S.by>1&&y>1?S.by+.015:0;
function pool(x,y,z,r){if(pools.some(p=>S.t-p.t<8&&Math.hypot(x-p.x,z-p.z)<p.r*.5))r*=.55;const cell=pick(CELL.pool);spread(x,y,z,r*1.15,cell,3.2+r,.14);
 for(let i=0;i<(lite()?1:3);i++){const a=rnd(6.3),d=r*rnd(.95,.55);spread(x+Math.sin(a)*d,y,z+Math.cos(a)*d,r*rnd(.55,.3),pick(CELL.pool),rnd(3,1.8),.05,rnd(2.2,.7))}
 // ручеёк уползает в сторону
 if(r>.8&&!lite()){const a=rnd(6.3),l=r*rnd(1.1,.7),d=r*.8+l*.6;spread(x+Math.sin(a)*d,y,z+Math.cos(a)*d,l,CELL.drip,5,.1,1.6,.22);const q=grow[grow.length-1];q.ry=along(Math.sin(a),Math.cos(a))+Math.PI;q.creep=[Math.sin(a),Math.cos(a)]}
 pools.push({x,z,r,t:S.t});if(pools.length>24)pools.shift()}
function growTick(dt){for(let k=grow.length-1;k>=0;k--){const q=grow[k];if(owner[q.i]!==q.id){grow.splice(k,1);continue}if((q.t+=dt)<0)continue;const u=Math.min(1,q.t/q.dur),e=q.from+(1-q.from)*(1-(1-u)*(1-u));
  if(q.wall){// потёк по стене: верх на месте, конец ползёт вниз
   const w=q.wall,h=q.r*e;M4.makeBasis(w.right,w.n,w.down).setPosition(q.x,q.y-h,q.z);M4.scale(V.set(q.asp,1,h));stain.set(q.i,M4,q.cell,.95)}
  else if(q.creep){const l=q.r*e,off=q.r*(1-e);stain.set(q.i,flat(q.x-q.creep[0]*off,q.y,q.z-q.creep[1]*off,q.r*q.asp,l,q.ry),q.cell,.95)}
  else stain.set(q.i,flat(q.x,q.y,q.z,q.r*e,q.r*e*q.asp,q.ry),q.cell,1);
  if(u>=1)grow.splice(k,1)}}

// ---- стены ----
let wallAt=-9,meshes=null,meshesOf=null;const rc=new THREE.Raycaster(),faces=new WeakMap();
function levelMeshes(){if(meshesOf!==levelG||!meshes){meshesOf=levelG;meshes=[];levelG.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.geometry.attributes.position)meshes.push(o)})}return meshes}
// где у препятствия видимая поверхность: один луч на каждую грань, ответ запоминается
function surface(s,p,n){let m=faces.get(s);if(!m)faces.set(s,m=new Map());const key=(n.x>.5?0:n.x<-.5?1:n.z>.5?2:3)+'|'+Math.round(n.x?p.z:p.x)+'|'+Math.round(p.y);let d=m.get(key);
 if(d===undefined){if(S.t-wallAt<.12)return null;wallAt=S.t;rc.set(V.copy(p).addScaledVector(n,.55),W.copy(n).negate());rc.near=0;rc.far=1.5;const h=rc.intersectObjects(levelMeshes(),false)[0];d=h?h.distance-.55:null;m.set(key,d)}
 return d}
function wall(from,dir,size=.7,far=4.6){const d=W.copy(dir).normalize().clone();d.y+=rnd(.12,-.06);d.normalize();const h=ray(from,d,far),s=h.who;if(!s||s.barrel||s.top<1.1)return false;
 const p=from.clone().addScaledVector(d,h.t),n=new V3();
 if(s.hx){const ex=Math.abs(p.x-s.x)-s.hx,ez=Math.abs(p.z-s.z)-s.hz;if(ex>ez)n.set(Math.sign(p.x-s.x)||1,0,0);else n.set(0,0,Math.sign(p.z-s.z)||1)}else{if(s.r<.4)return false;n.set(p.x-s.x,0,p.z-s.z).normalize();size=Math.min(size,s.r*.7)}
 p.y=clamp(p.y,.3,Math.min(s.top-.15,2.4));const depth=surface(s,p,n);if(depth===null||depth>1||depth<-.3)return false;p.addScaledVector(n,-depth);
 if(s.hx){const ax=n.x?'z':'x',half=n.x?s.hz:s.hx;size=Math.min(size,half*.9);p[ax]=clamp(p[ax],s[ax]-half+size*.8,s[ax]+half-size*.8)}
 p.addScaledVector(n,.022+Math.random()*.012);
 const down=new V3(0,-1,0),right=new V3().crossVectors(n,down).normalize(),a=rnd(6.3);
 const i=slot();M4.makeBasis(right.clone().multiplyScalar(Math.cos(a)).addScaledVector(down,Math.sin(a)),n,down.clone().multiplyScalar(Math.cos(a)).addScaledVector(right,-Math.sin(a))).setPosition(p);M4.scale(V.set(size,1,size));stain.set(i,M4,pick(CELL.blob),1);
 // потёки растут вниз
 for(let k=0;k<(lite()?1:3);k++){const j=slot(),q=p.clone().addScaledVector(right,rnd(size*.5,-size*.5)).addScaledVector(n,.004);q.y-=rnd(size*.3,-size*.1);const len=Math.min(q.y*.5,rnd(.8,.25)*(size+.3));if(len<.08)continue;stain.set(j,ZERO,CELL.drip,1);
  grow.push({i:j,id:owner[j],x:q.x,y:q.y,z:q.z,r:len,asp:rnd(.11,.05),cell:CELL.drip,dur:rnd(3.5,1.6),from:.08,t:-rnd(.5),wall:{n,right,down}})}
 return true}

// ================= ДУГИ И СТРУИ =================
const NA=300,arcM=new THREE.InstancedMesh(new THREE.OctahedronGeometry(1,0),new THREE.MeshBasicMaterial({color:0x7c040d}),NA);arcM.frustumCulled=false;arcM.visible=false;scene.add(arcM);
const A=Array.from({length:NA},()=>({p:new V3,v:new V3,l:0,s:0,f:0,mark:0}));let ai=0,liveA=false;for(let i=0;i<NA;i++)arcM.setMatrixAt(i,ZERO);
function fly(p,vx,vy,vz,s,fl,mk_){const q=A[ai=(ai+1)%(lite()?150:NA)];q.p.copy(p);q.v.set(vx,vy,vz);q.l=1.6;q.s=s;q.f=fl;q.mark=mk_;liveA=true}
// струна крови: капли с одним направлением и разной скоростью вытягиваются в дугу
function rope(p,dir,sp,up,n,fl,width=.04){const jx=rnd(.5,-.5),jz=rnd(.5,-.5),uy=up+rnd(.5,-.5);for(let i=0;i<n;i++){const u=i/Math.max(1,n-1),k=.45+u*.62;fly(p,(dir.x*sp+jx)*k,uy*k+rnd(.14,-.14),(dir.z*sp+jz)*k,width*(1.15-u*.55)*rnd(1.1,.85),fl,i%4===2?1:0)}}
function arcTick(dt){if(!liveA){arcM.visible=false;return}liveA=false;for(let i=0;i<NA;i++){const q=A[i];if(q.l>0){q.l-=dt;q.v.y-=13*dt;q.p.addScaledVector(q.v,dt);
    if(q.p.y<=q.f+.03){q.l=0;if(q.mark){const h=Math.hypot(q.v.x,q.v.z),w=rnd(.13,.06)*(q.s/.04);mark(q.p.x,q.f,q.p.z,w,w*clamp(h*.45,1,3.2),along(q.v.x,q.v.z),h>2?pick(CELL.streak):pick(CELL.blob),.95)}}}
   if(q.l>0){liveA=true;o3.position.copy(q.p);o3.rotation.set(-Math.atan2(q.v.y,Math.hypot(q.v.x,q.v.z)),Math.atan2(q.v.x,q.v.z),0,'YXZ');const s=q.s;o3.scale.set(s*.62,s*.62,s*(1+q.v.length()*.34));o3.updateMatrix();arcM.setMatrixAt(i,o3.matrix)}else arcM.setMatrixAt(i,ZERO)}
 o3.rotation.order='XYZ';arcM.visible=true;arcM.instanceMatrix.needsUpdate=true}

// ================= ВЫПЛЕСКИ В ВОЗДУХЕ =================
const NP=36,puffs=layer(NP,{opacity:.96},false);puffs.mesh.renderOrder=3;
const P=Array.from({length:NP},()=>({p:new V3,q:new THREE.Quaternion,t:1,d:1,s:1,cell:0,v:new V3,off:0}));let pi_=0,liveP=false;
const qz=new THREE.Quaternion(),Z=new V3(0,0,1),qi=new THREE.Quaternion();
function puff(p,size,dur,cell,dir){const q=P[pi_=(pi_+1)%(lite()?14:NP)];q.p.copy(p);q.t=0;q.d=dur;q.s=size;q.cell=cell;let an=rnd(6.3);
 if(dir){V.copy(dir).applyQuaternion(qi.copy(camera.quaternion).invert());const l=Math.hypot(V.x,V.y);
  if(l>.3){an=Math.atan2(V.y,V.x);q.off=.62}else{q.cell=CELL.mist;q.off=0}q.v.copy(dir).multiplyScalar(1.3)}else{q.off=0;q.v.set(0,0,0)}
 q.q.copy(camera.quaternion).multiply(qz.setFromAxisAngle(Z,an));liveP=true}
function puffTick(dt){if(!liveP){puffs.clear();puffs.mesh.visible=false;return}liveP=false;let n=0;for(const q of P){if(q.t>=q.d)continue;q.t+=dt;const u=Math.min(1,q.t/q.d),k=q.s*(.45+.8*Math.sqrt(u));
  q.p.addScaledVector(q.v,dt*(1-u));q.p.y-=dt*u*1.6;o3.position.copy(q.p).add(V.set(q.off*k,0,0).applyQuaternion(q.q));o3.quaternion.copy(q.q);o3.scale.set(k,k,k);o3.updateMatrix();
  if(u<1){puffs.set(n++,o3.matrix,q.cell,u<.55?1:1-(u-.55)/.45);liveP=true}}
 puffs.mesh.count=n;puffs.mesh.visible=n>0;o3.quaternion.identity()}

// ================= РАНЫ НА ТЕЛАХ =================
// раны — плашки, прилепленные лучом к самой модели; все вместе — один вызов отрисовки
const NW=64,woundL=layer(NW,{polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4},false);woundL.mesh.renderOrder=2;
let wounds=[];const solidMeshes=(o,skip,out=[])=>{for(const c of o.children){if(c===skip||!c.visible)continue;if(c.isMesh&&!c.isInstancedMesh&&!c.material.transparent&&!c.userData.b3)out.push(c);if(c.children.length)solidMeshes(c,skip,out)}return out};
// луч из точки from по направлению d в модель; рана ложится на поверхность
function stick(owner_,meshList,from,d,w,h,cell,roll,life=1e9){rc.set(from,d);rc.near=0;rc.far=2.6;const hit=rc.intersectObjects(meshList,false)[0];if(!hit||!hit.face)return null;
 const bone=hit.object.parent;N.copy(hit.face.normal).transformDirection(hit.object.matrixWorld);if(N.dot(d)>0)N.negate();
 const up=Math.abs(N.y)>.93?V.set(0,0,1):UP,right=new V3().crossVectors(up,N).normalize(),top=new V3().crossVectors(N,right);
 const rt=right.clone().multiplyScalar(Math.cos(roll)).addScaledVector(top,Math.sin(roll)),tp=top.clone().multiplyScalar(Math.cos(roll)).addScaledVector(right,-Math.sin(roll));
 const world=new THREE.Matrix4().makeBasis(rt.multiplyScalar(w),tp.multiplyScalar(h),N.clone()).setPosition(hit.point.addScaledVector(N,.012));
 const q={owner:owner_,bone,mesh:hit.object,local:new THREE.Matrix4().copy(bone.matrixWorld).invert().multiply(world),cell,t:0,life};wounds.push(q);if(wounds.length>(lite()?28:NW)){const x=wounds.shift();if(x.owner!==hero&&x.owner.b3w)x.owner.b3w--}return{q,p:hit.point,n:N.clone()}}
// луч проверяет только одну часть тела (грудь, голову, плечо): это в разы дешевле, чем всю модель
const boneMeshes=b=>b.children.filter(c=>c.isMesh&&c.visible&&!c.material.transparent);
function woundEnemy(e,dir,type,big){const cap=lite()?2:e.k.big?8:4;if((e.b3w||0)>=cap)return null;const g=e.m.g;g.updateMatrixWorld(true);
 const j=e.m.j,r0=Math.random(),bone=j&&j[r0<.62?'chest':r0<.72?'hips':r0<.84?'head':r0<.92?'s0':'s1'];let list=bone?boneMeshes(bone):[];if(!list.length)list=solidMeshes(g,g.userData.sh);if(!list.length)return null;
 const s=g.scale.x,h=e.k.h*s;center(e,V);const cy=g.position.y+(e.k.fly?e.m.b.position.y:h*rnd(1.3,.8));
 const d=dir.clone().setY(rnd(.1,-.25)).normalize(),side=new V3(-d.z,0,d.x),from=new V3(g.position.x,cy,g.position.z).addScaledVector(side,rnd(.17,-.17)*(e.k.r/.45));
 if(j&&bone&&bone.children.includes(list[0])){list[0].geometry.boundingBox||list[0].geometry.computeBoundingBox();list[0].geometry.boundingBox.getCenter(from).applyMatrix4(list[0].matrixWorld);from.addScaledVector(side,rnd(.08,-.08)*s);from.y+=rnd(.1,-.08)*s}
 from.addScaledVector(d,-1.3);
 const size=(type==='slash'?rnd(.33,.25):type==='tear'?rnd(.25,.18):rnd(.14,.1))*(big?1.3:1)*Math.min(2.4,Math.max(.85,s));
 const r=stick(e,list,from,d,size,size*(type==='slash'?.55:1),CELL[type],type==='slash'?rnd(.7,-.7)+(Math.random()<.5?0:1.2):rnd(6.3));
 if(!r)return null;e.b3w=(e.b3w||0)+1;
 // потёк из раны вниз
 if(!lite()&&Math.random()<.6){const len=rnd(.22,.11)*Math.max(.9,s);stick(e,list,W.copy(r.p).addScaledVector(r.n,.5).setY(r.p.y-len*.9),N.copy(r.n).negate().clone(),size*.5,len,CELL.drip,0)}
 return r}
function woundHero(n,size,cell,life){hero.g.updateMatrixWorld(true);const list=solidMeshes(hero.t,hero.wp);for(let i=0;i<n;i++){
  if(wounds.filter(q=>q.owner===hero).length>=(lite()?5:14))wounds.splice(wounds.findIndex(q=>q.owner===hero),1);
  const a=S.face+(Math.random()<.72?0:Math.PI)+rnd(.9,-.9),d=new V3(Math.sin(a),rnd(.15,-.15),Math.cos(a)).normalize(),from=new V3(pos.x,pos.y+rnd(1.52,1.02),pos.z).addScaledVector(d,-1.2);
  const s=size*rnd(1.3,.7);stick(hero,list,from,d,s,s,cell==null?pick(CELL.blob):cell,rnd(6.3),life)}}
const attached=o=>{while(o.parent)o=o.parent;return o===scene};
function woundTick(dt){let n=0;for(let i=0;i<wounds.length;i++){const q=wounds[i];q.t+=dt;if(q.t>q.life||!q.mesh.parent||!attached(q.bone)){if(q.owner!==hero&&q.owner.b3w)q.owner.b3w--;wounds.splice(i--,1);continue}
  let vis=true;for(let o=q.bone;o;o=o.parent)if(!o.visible){vis=false;break}if(!vis)continue;
  q.bone.updateWorldMatrix(true,false);M4.multiplyMatrices(q.bone.matrixWorld,q.local);woundL.set(n++,M4,q.cell,Math.min(1,(q.life-q.t)/3))}
 woundL.mesh.count=n;woundL.mesh.visible=n>0}

// ================= ПЕРЕХВАТ СТАРОЙ КРОВИ =================
decals.visible=false;if(GORE.splatMesh)GORE.splatMesh.visible=false;
decal=function(x,z,r,y=0){return mark(x,floorAt(y),z,r*1.55,r*1.55*rnd(1.25,.75),rnd(6.3),pick(CELL.blob),.95)};
puddle=function(p,r){pool(p.x,floorAt(p.y),p.z,r)};
const clearBloodPrev=clearBlood;clearBlood=function(){clearBloodPrev();wipe()};
bleed=function(p,big){V.set(rnd(1,-1),0,rnd(1,-1)).normalize();GORE.spray(p,V,big?9:4,big?3:2,0);if(big)puff(p,.55,.3,CELL.mist);for(let i=0;i<(big?3:1);i++)decal(p.x+rnd(.8,-.8),p.z+rnd(.8,-.8),rnd(.2,.07))};
GORE.splat=(x,y,z,sx,sz,ry)=>{const k=sz/sx,long=k>1.7;mark(x,floorAt(y),z,sx*(long?1.9:1.55),sz*(long?1.15:1.55),ry+Math.PI,long?pick(CELL.streak):pick(CELL.blob))};
GORE.cloud=(p,s)=>puff(p,s*1.25,.32,CELL.mist);
// красные «камешки» из общих частиц заменяем на мелкие вытянутые капли
const burstPrev=burst,RED=new Set([0x8a0a10,0x9a0a14,0x7a0a14,0x8a0410,0x5a0612]);
burst=function(p,n,hex,sp=4,sz=.08){if(!RED.has(hex))return burstPrev(p,n,hex,sp,sz);for(let i=0,m=Math.ceil(n*(lite()?.3:.6));i<m;i++)fly(p,rnd(sp,-sp)*.6,rnd(sp,-sp*.2)*.6,rnd(sp,-sp)*.6,rnd(.034,.016),floorAt(S.by||0),i%5?0:1);if(n>=10)puff(p,.4,.28,CELL.mist)};
const oldSever=rip;rip=function(e,name,dir){const bone=e.m.j?.[name],had=e.cut?.[name];const p=bone&&!had?bone.getWorldPosition(new V3):null;const r=oldSever(e,name,dir);
 if(r&&p){const d=dir||V.set(rnd(1,-1),0,rnd(1,-1)).normalize().clone();puff(p,.75,.34,CELL.burst,d);puff(p,.55,.4,CELL.mist);for(let i=0;i<(lite()?1:3);i++)rope(p,V.set(d.x+rnd(.8,-.8),0,d.z+rnd(.8,-.8)).normalize().clone(),rnd(4,1.5),rnd(4,1.5),10,0,.042)}return r};

// разруб пополам: верх тела отлетает, низ заваливается
function halve(e,dir){const j=e.m.j;if(!j?.chest||e.cut?.chest||e.cut?.head||e.cut?.s0||e.cut?.s1)return false;const p=j.chest.getWorldPosition(new V3);if(!rip(e,'chest',dir))return false;
 Object.assign(e.cut,{head:true,s0:true,s1:true,e0:true,e1:true});
 window.GORE2?.jet(j.chest,new V3(0,.04,0),new V3(0,1,0),2.2,1.2);
 puff(p,1.25,.42,CELL.burst,dir);puff(p,1,.5,CELL.mist);for(let i=0;i<(lite()?3:9);i++){const a=rnd(6.3);rope(p,V.set(Math.sin(a),0,Math.cos(a)).clone(),rnd(4.2,1),rnd(5,1.5),9,0,.048)}
 GORE.gibs(p,dir,8);S.shake=Math.max(S.shake,.45);num(p.setY(p.y+.5),'ПОПОЛАМ!','crit');return true}

// ================= УДАРЫ И СМЕРТИ =================
const bodies=[];let halfAt=-9;
const dmgPrev=damage;damage=function(e,d,o={}){const was=e.hp;dmgPrev(e,d,o);if(!(was>0)||!(e.hp<was)||e.k.fixed)return;
 const p=center(e,new V3),dir=o.dir?o.dir.clone().setY(0):new V3(p.x-pos.x,0,p.z-pos.z);if(dir.lengthSq()<1e-4)dir.set(0,0,1);dir.normalize();
 const dead=e.hp<=0,y=floorAt(e.m.g.position.y),blade=o.melee==='katana'||o.melee==='knife'||o.melee==='axe',shot=!!o.dir&&!o.melee&&!o.black,side=new V3(-dir.z,0,dir.x),li=lite(),sh=shot&&S.w==='shotgun';
 const near=p.distanceTo(pos),heavy=o.crit||o.black||blade||sh;
 // вход и выход
 const type=blade?'slash':shot?'hole':'tear';const w=woundEnemy(e,dir,type,o.crit||o.melee==='axe');if((sh||o.black||dead)&&!li)woundEnemy(e,dir,dead?'tear':sh?'hole':type,dead);
 puff(V.copy(p).addScaledVector(dir,.12),(heavy?.8:.5)*(dead?1.25:1),dead?.36:.27,CELL.burst,blade?side.clone().multiplyScalar(Math.random()<.5?-1:1).addScaledVector(dir,.6).normalize():dir);
 if(shot&&w)puff(w.p,.26,.2,CELL.mist);
 if(blade){// кровь срывается с клинка веером поперёк удара
  const s=S.comboN%2?1:-1;for(let i=0;i<(li?2:dead?5:3);i++){const u=i/4;rope(p,V.copy(side).multiplyScalar(s*(1-u*.5)).addScaledVector(dir,.25+u*.8).normalize().clone(),rnd(5.5,3.2),rnd(4.6,.8)+(o.melee==='axe'?1.5:0),dead?11:8,y,dead?.046:.036)}}
 else if(shot){for(let i=0;i<(li?1:dead?4:2);i++)rope(p,V.copy(dir).addScaledVector(side,rnd(.28,-.28)).normalize().clone(),rnd(9,4.5),rnd(2.6,.2),dead?11:8,y,dead?.042:.032);
  // брызги обратно на стрелка
  rope(p,V.copy(dir).negate().addScaledVector(side,rnd(.7,-.7)).normalize().clone(),rnd(2.6,1.2),rnd(2.4,.8),5,y,.026)}
 else for(let i=0;i<(li?2:dead?8:3);i++){const a=rnd(6.3);rope(p,V.set(Math.sin(a),0,Math.cos(a)).addScaledVector(dir,.6).clone(),rnd(3.4,1.6),rnd(4,1),8,y,.04)}
 // полосы на земле вдоль удара
 const g=e.m.g.position;for(let i=0,n=(dead?li?3:7:li?1:2);i<n;i++){const t=.5+i*(dead?.42:.55)+rnd(.3),sp=rnd(.12+t*.14,-.12-t*.14),dx=dir.x+side.x*sp/t,dz=dir.z+side.z*sp/t,s=rnd(.3,.16)*(dead?1.25:.8)*(1-i*.07);
  mark(g.x+dx*t,y,g.z+dz*t,s,s*rnd(3,1.7),along(dx,dz),pick(CELL.streak),.97)}
 if(heavy||dead)wall(V.copy(p).clone(),dir,dead?rnd(1,.7):rnd(.55,.35),dead?4.8:3.2);
 else if(Math.random()<.4)wall(V.copy(p).clone(),dir,.3,2.6);
 // струя из раны бьёт несколько секунд
 if(w&&window.GORE2&&(heavy||dead)&&Math.random()<(dead?.85:.45)){const b=w.q.bone,inv=M4.copy(b.matrixWorld).invert(),off=w.p.clone().applyMatrix4(inv),n=w.n.clone().setY(w.n.y+.35).transformDirection(inv);GORE2.jet(b,off,n,dead?rnd(2.4,1.4):rnd(.9,.5),dead?.75:.4)}
 if(near<2.7&&(dead||blade))woundHero(dead?3:1,.055,null,22);
 if(!dead)return;
 // ---- смерть ----
 const big=e.k.big,head=e.cut?.head;
 if(head){// голова разлетелась: венец брызг и облако
  V.copy(p).setY(p.y+e.k.h*.4);puff(V,1.1,.45,CELL.mist);puff(V,1.15,.34,CELL.burst,dir);const q=V.clone();for(let i=0;i<(li?3:8);i++){const a=rnd(6.3);rope(q,V.set(Math.sin(a),0,Math.cos(a)).clone(),rnd(3,.8),rnd(5.5,2.5),7,y,.036)}
  for(let i=0;i<(li?3:9);i++){const a=rnd(6.3),r=rnd(1.7,.5);mark(g.x+dir.x*.8+Math.sin(a)*r,y,g.z+dir.z*.8+Math.cos(a)*r,rnd(.14,.07),rnd(.5,.25),along(Math.sin(a),Math.cos(a)),pick(CELL.streak))}}
 if(e.m.j&&!big&&!S.fin&&!e.revive){
  const blast=o.black||!o.dir&&!o.melee,cut=(n,d_)=>rip(e,n,d_||dir);
  if((o.melee==='katana'||o.melee==='axe')&&S.t-halfAt>2.5&&Math.random()<(o.melee==='axe'?.2:.3)){if(halve(e,dir))halfAt=S.t}
  else if(o.melee==='axe')cut(pick(['s0','s1','e0','e1','k0','k1']),side.clone().multiplyScalar(rnd(1,-1)<0?-1:1));
  else if(o.melee==='katana'&&Math.random()<.6)cut(pick(['s0','s1','e0','e1']),side);
  else if(sh&&near<6){cut(pick(['s0','s1','e0','e1']));if(near<4)cut(pick(['k0','k1','s0','s1']))}
  else if(blast&&!o.black)cut(pick(['s0','s1','k0','k1']))}
 if(sh&&near<7||o.black||blade){GORE.gibs(p,dir,li?3:big?12:6,y);puff(p,big?1.6:1.05,.45,CELL.mist)}
 if(!e.revive){bodies.push({e,t:0,x:g.x,z:g.z,pool:0,cough:rnd(1.1,.5),dir});if(bodies.length>10)bodies.shift()}};

// тело: волочится — след, легло — растекается лужа, изо рта выплёскивается кровь
function bodyTick(dt){for(let i=bodies.length-1;i>=0;i--){const q=bodies[i],e=q.e,g=e.m.g;q.t+=dt;if(e.hp>0||!g.parent||q.t>3){bodies.splice(i,1);continue}
  const dx=g.position.x-q.x,dz=g.position.z-q.z,l=Math.hypot(dx,dz);if(l>.28&&l<2&&g.position.y<.5){mark(q.x+dx/2,0,q.z+dz/2,.3,l*.9,along(dx,dz),CELL.smear,.85);q.x=g.position.x;q.z=g.position.z}
  const bone=e.m.j?.hips;if(q.t>.75&&!q.pool){q.pool=1;const s=g.scale.x*(e.k.big?1.7:1);if(bone){(e.cut?.chest?bone:e.m.j.chest).getWorldPosition(V);pool(V.x,0,V.z,rnd(1,.75)*s)}else pool(g.position.x,0,g.position.z,rnd(1,.7)*s)}
  if(q.cough>0&&(q.cough-=dt)<=0&&bone&&!e.cut?.head){const h=e.m.j.head.getWorldPosition(new V3);h.y=Math.max(.12,h.y);for(let k=0;k<2;k++)rope(h,V.set(rnd(1,-1),0,rnd(1,-1)).normalize().clone(),rnd(1.4,.5),rnd(2.4,1),6,0,.022);mark(h.x,0,h.z,.28,.24,rnd(6),pick(CELL.blob))}}}

// ================= СЛЕДЫ НОГ И КАПЛИ С РАНЕНЫХ =================
const walk=new WeakMap();let heroDrip=0;
const inPool=(x,z)=>pools.some(p=>S.t-p.t>.7&&S.t-p.t<45&&Math.abs(x-p.x)<p.r&&Math.abs(z-p.z)<p.r&&Math.hypot(x-p.x,z-p.z)<p.r*.82);
function trail(key,x,y,z,w,size,isHero){let q=walk.get(key);if(!q){walk.set(key,q={x,z,d:0,wet:0,foot:1,drip:0});return}
 const dx=x-q.x,dz=z-q.z,l=Math.hypot(dx,dz);q.x=x;q.z=z;if(l<.001||l>1||y>.3)return;const max=isHero?14:8;
 if(inPool(x,z))q.wet=max;else if(q.wet>0){q.d+=l;if(q.d>.52*size){q.d=0;q.wet--;q.foot=-q.foot;const a=Math.atan2(dx,dz),f=q.foot*.13*size;mark(x+Math.cos(a)*f,floorAt(y),z-Math.sin(a)*f,.09*size*q.foot,.15*size,along(dx,dz),CELL.print,.35+.65*q.wet/max)}}
 if(w>.15&&(q.drip+=l*w)>(lite()?.9:.45)){q.drip=0;const s=rnd(.1,.045)*(1+w);mark(x+rnd(.18,-.18),floorAt(y),z+rnd(.18,-.18),s,s,rnd(6),pick(CELL.blob));if(w>.55&&Math.random()<.5)mark(x-dx*3,floorAt(y),z-dz*3,.1*size,.34*size,along(dx,dz),CELL.smear,.7)}}
let heroHp=0;
function walkTick(dt){
 for(const e of foes){if(e.k.fly||e.k.fixed)continue;const g=e.m.g.position;if(Math.abs(g.x-pos.x)>22||Math.abs(g.z-pos.z)>22)continue;trail(e,g.x,g.y,g.z,1-e.hp/e.max,Math.min(1.8,e.k.r/.45),false)}
 const low=1-S.hp/st.max;trail(hero,pos.x,pos.y,pos.z,low>.5?low:0,1,true);
 // раненый герой капает и на месте
 if(low>.65&&pos.y-(S.by||0)<.3&&(heroDrip-=dt)<0){heroDrip=rnd(1.1,.5);mark(pos.x+rnd(.28,-.28),floorAt(pos.y),pos.z+rnd(.28,-.28),.06,.06,rnd(6),pick(CELL.blob));fly(V.set(pos.x+rnd(.2,-.2),pos.y+1,pos.z+rnd(.2,-.2)),0,0,0,.022,floorAt(pos.y),0)}
 // подлечился — раны уходят
 if(S.hp>heroHp+1&&low<.2)for(const q of wounds)if(q.owner===hero&&q.life>1e8)q.life=q.t+3;heroHp=S.hp}
const hurtPrev=hurt;hurt=function(d){const was=S.hp;hurtPrev(d);if(!(S.hp<was))return;heroHp=S.hp;
 woundHero(was-S.hp>15?2:1,.08,Math.random()<.5?CELL.tear:CELL.slash,1e9);woundHero(1,.09,null,30);
 const p=V.set(pos.x,pos.y+1.25,pos.z).clone(),a=rnd(6.3),d_=V.set(Math.sin(a),0,Math.cos(a)).clone();puff(p,.55,.3,CELL.mist);rope(p,d_,rnd(2.6,1.2),rnd(2.5,.8),9,floorAt(pos.y),.03);mark(pos.x+d_.x*.7,floorAt(pos.y),pos.z+d_.z*.7,.16,.4,along(d_.x,d_.z),pick(CELL.streak))};

// ================= ОБЩЕЕ =================
function wipe(){si=0;owner.fill(0);grow.length=0;pools.length=0;bodies.length=0;wounds.length=0;stain.clear();woundL.clear();puffs.clear();for(const q of P)q.t=q.d;for(let i=0;i<NA;i++){A[i].l=0;arcM.setMatrixAt(i,ZERO)}arcM.instanceMatrix.needsUpdate=true;liveA=liveP=false;meshes=null;halfAt=wallAt=-9}
const fxPrev=fxTick;fxTick=function(dt){fxPrev(dt);const rd=rdt(dt);growTick(rd);arcTick(rd);puffTick(rd);bodyTick(rd);if(S.mode==='play')walkTick(dt);woundTick(rd)};
const resetPrev=resetCombat;resetCombat=function(){resetPrev();bodies.length=0;wounds.length=0;grow.length=0;woundL.clear();for(const q of P)q.t=q.d;for(let i=0;i<NA;i++){A[i].l=0;arcM.setMatrixAt(i,ZERO)}arcM.instanceMatrix.needsUpdate=true;liveA=true;walk.delete(hero)};
window.BLOOD3={mark,pool,wall,puff,rope,woundHero,halve,count:()=>({stains:stain.mesh.count,wounds:wounds.length,grow:grow.length})};
})();
