// Рисовка: мелочи под ногами и плащ героя.
(()=>{
const lite=()=>document.body.classList.contains('lite'),PLACE=/^(forest|city|metro|hospital|bridge|lab|home|burn|archive|dawn|ow_.*)$/;
const hash=(i,j,k)=>{const v=Math.sin(i*127.1+j*311.7+k*74.7)*43758.5453;return v-Math.floor(v)};
const toon=(c)=>new THREE.MeshToonMaterial({color:c,side:THREE.DoubleSide});

// ---- мусор, камни, осколки, трава, старая кровь: пять вызовов отрисовки, клетки «едут» вместе с героем ----
const CELL=2.6,R=6,N=(R*2+1)**2;
const blade=(()=>{const P=[];for(let i=0;i<7;i++){const a=i*2.4,r=.02+i*.018,x=Math.sin(a)*r,z=Math.cos(a)*r,h=.12+(i%3)*.07;P.push(x-.018,0,z,x+.018,0,z,x+Math.sin(a)*.07,h,z+Math.cos(a)*.07)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();return g})();
const paper=(()=>{const g=new THREE.PlaneGeometry(.24,.32,2,2);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,hash(i,3,1)*.035);g.computeVertexNormals();return g})();
const stain=new THREE.CircleGeometry(.5,9).rotateX(-Math.PI/2);{const p=stain.attributes.position;for(let i=1;i<p.count;i++){const k=.45+hash(i,9,2);p.setXYZ(i,p.getX(i)*k,0,p.getZ(i)*k)}}
const mk_=(g,m,n)=>{const o=new THREE.InstancedMesh(g,m,n);o.frustumCulled=false;o.userData.noflash=true;o.visible=false;scene.add(o);return o};
const SETS=[
 {o:mk_(paper,toon(0x8d877a),N),p:.34,y:.012,s:[.7,1.5],city:1},
 {o:mk_(new THREE.DodecahedronGeometry(.075),toon(0x4a4a50),N*2),p:.8,y:.02,s:[.35,1.5],n:2,flat:.6},
 {o:mk_(new THREE.CylinderGeometry(.034,.034,.13,7).rotateZ(Math.PI/2),toon(0x6a7a80),N),p:.16,y:.035,s:[.8,1.3],city:1},
 {o:mk_(blade,toon(0x39452a),N*2),p:.75,y:0,s:[.7,1.7],n:2},
 {o:mk_(stain,new THREE.MeshBasicMaterial({color:0x2a0206,transparent:true,opacity:.55,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}),N),p:.15,y:.006,s:[.5,1.8]}];
const d=new THREE.Object3D();let ci=1e9,cj=1e9,th='';
function fill(){const town=!/forest/.test(theme);
 SETS.forEach((q,k)=>{let n=0;const show=q.city?town:true;
  if(show)for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++)for(let m=0;m<(q.n||1);m++){const i=ci+a,j=cj+b,h=t=>hash(i,j,k*13+m*5+t);
   if(h(0)>q.p*(k===3&&town?.3:1))continue;const sc=lerp(q.s[0],q.s[1],h(1));
   d.position.set((i+h(2))*CELL,q.y,(j+h(3))*CELL);d.rotation.set(0,h(4)*6.283,0);d.scale.set(sc,sc*(q.flat||1),sc);d.updateMatrix();q.o.setMatrixAt(n++,d.matrix)}
  q.o.count=n;q.o.instanceMatrix.needsUpdate=true})}

// ---- плащ героя: чёрные полы с серебряной кромкой, развеваются на бегу ----
const cloth=toon(0x07080b),trim=new THREE.MeshBasicMaterial({color:0x5a6472,side:THREE.DoubleSide});
function strip(w0,w1,len){const g=new THREE.Group(),seg=[];let par=g;for(let i=0;i<3;i++){const a=lerp(w0,w1,i/3),b=lerp(w0,w1,(i+1)/3),h=len/3,q=new THREE.Group();q.position.y=i?-h:0;
  const geo=new THREE.BufferGeometry(),tip=i===2?h*.35:0;geo.setAttribute('position',new THREE.Float32BufferAttribute([-a/2,0,0,a/2,0,0,b/2,-h,0,-a/2,0,0,b/2,-h,0,-b/2,-h-tip,0],3));geo.computeVertexNormals();
  const m=new THREE.Mesh(geo,cloth);m.userData.noflash=true;q.add(m);
  const e=new THREE.Mesh(cube,trim);e.scale.set(.008,h,.008);e.position.set(-(a+b)/4,-h/2,0);e.rotation.z=-Math.atan2((b-a)/2,h);e.userData.noflash=true;q.add(e);
  par.add(q);seg.push(q);par=q}return{g,seg}}
const tails=[[-.15,.13,.17,.78,.28],[0,.16,.2,.88,0],[.15,.13,.17,.78,-.28]].map(([x,a,b,l,ry])=>{const t=strip(a,b,l);t.g.position.set(x,.08,-.15);t.g.rotation.y=ry;t.x=x;return t});
let dressed=null,last=new V3,v=0,T=0;
function cape(dt){const t=hero?.t;if(!t)return;if(dressed!==t){for(const q of tails)t.add(q.g);dressed=t}
 const sp=Math.hypot(hero.g.position.x-last.x,hero.g.position.z-last.z)/Math.max(dt,.001);last.copy(hero.g.position);v+=(Math.min(sp,9)-v)*Math.min(1,dt*7);T+=dt*(2+v);
 tails.forEach((q,i)=>{q.g.visible=true;q.seg.forEach((s,k)=>{s.rotation.x=(k?.04:.1)+v*(k?.055:.075)+Math.sin(T*1.7-k*1.1+i*1.9)*(.025+v*.022);s.rotation.z=k?0:-q.x*.35})})}

const fxPrev=fxTick;fxTick=function(dt){fxPrev(dt);
 const half=document.body.classList.contains('mid'),on=!lite()&&PLACE.test(theme)&&!(S.domain>0)&&!S.bossDom&&S.mode!=='menu';
 SETS.forEach((q,k)=>q.o.visible=on&&!(half&&(k===1||k===3))); // в средней — без камней и травы
 if(on){const i=Math.round(pos.x/CELL),j=Math.round(pos.z/CELL);if(i!==ci||j!==cj||th!==theme){ci=i;cj=j;th=theme;fill()}}
 cape(dt)};
window.DRAWN={SETS,tails};
})();
