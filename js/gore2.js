// Расчленение на максимум: разлёт головы от пули, жёсткие добивания, струи из ран, осколки, кровь на камере и оружии.
(()=>{
const rdt=dt=>S.stop>0?dt*6:dt;
const GUNS={pistol:1,rifle:1,shotgun:1};
const o3=new THREE.Object3D(),col=new THREE.Color(),V=new V3(),W=new V3(),Q=new THREE.Quaternion();
const zeroM=new THREE.Matrix4().makeScale(0,0,0);

// ================= ЧАСТИЦЫ =================
function inst(geo,n,color){const m=new THREE.InstancedMesh(geo,new THREE.MeshBasicMaterial({color:color??0xffffff}),n);m.frustumCulled=false;for(let i=0;i<n;i++){m.setMatrixAt(i,zeroM);if(color===undefined)m.setColorAt(i,col.setHex(0x55080e))}scene.add(m);return m}
// струи: капли с полной скоростью во все стороны
const NJ=360,jm=inst(new THREE.OctahedronGeometry(1,0),NJ,0x9c0612),J=Array.from({length:NJ},()=>({p:new V3,v:new V3,l:0,s:0}));let ji=0,liveJ=0;
function drop(p,vx,vy,vz,s){const q=J[ji++%NJ];q.p.copy(p);q.v.set(vx,vy,vz);q.l=rnd(1.4,.8);q.s=s||rnd(.044,.018);liveJ=1}
// твёрдые куски: острые осколки черепа и округлые ошмётки
function solid(geo,n){const m=inst(geo,n),a_=Array.from({length:n},()=>({p:new V3,v:new V3,r:new V3,w:new V3,l:0,sx:0,sy:0,sz:0,d:0,rest:false,hit:0}));return{m,a:a_,i:0,live:0}}
const shards=solid(new THREE.TetrahedronGeometry(1,0),120),lumps=solid(new THREE.IcosahedronGeometry(1,0),100);
function piece(sys,p,color,sx,sy,sz,vx,vy,vz,life=9){const k=sys.i++%sys.a.length,q=sys.a[k];q.p.copy(p);q.v.set(vx,vy,vz);q.r.set(rnd(6),rnd(6),rnd(6));q.w.set(rnd(16,-16),rnd(12,-12),rnd(16,-16));q.l=life*rnd(1.15,.85);q.sx=sx;q.sy=sy;q.sz=sz;q.d=0;q.rest=false;q.hit=0;sys.m.setColorAt(k,col.setHex(color));sys.m.instanceColor.needsUpdate=true;sys.live=1}
// веер кусков: вокруг направления dir
function scatter(sys,p,dir,n,color,size,sp,up=1,flat=1){for(let i=0;i<n;i++){const s=size*rnd(1.5,.55);piece(sys,p,color,s,s*flat,s*rnd(1.4,.7),dir.x*rnd(sp,0)+rnd(sp,-sp)*.6,rnd(sp,-sp*.15)*up+1.2,dir.z*rnd(sp,0)+rnd(sp,-sp)*.6)}}
function solidTick(sys,dt){if(!sys.live)return;sys.live=0;const a_=sys.a;for(let i=0;i<a_.length;i++){const q=a_[i];if(q.l<=0)continue;q.l-=dt;if(!q.rest){q.v.y-=14*dt;q.p.addScaledVector(q.v,dt);q.r.addScaledVector(q.w,dt);
   if((q.d-=dt)<0&&q.hit<2){q.d=.07;drop(q.p,q.v.x*.2,q.v.y*.2,q.v.z*.2,.02)}
   const h=q.sy*.6+.015;if(q.p.y<h){q.p.y=h;if(q.v.y<-1.6){q.v.y*=-.34;q.v.x*=.5;q.v.z*=.5;q.w.multiplyScalar(.45);if(q.hit++<2)GORE.splat(q.p.x,0,q.p.z,q.sx*1.8,q.sx*rnd(4,2),Math.atan2(q.v.x,q.v.z))}else{q.rest=true;q.r.x=q.r.z=0}}}
  const on=q.l>0,k=on?Math.min(1,q.l):0;if(on)sys.live=1;o3.position.copy(q.p);o3.rotation.set(q.r.x,q.r.y,q.r.z);o3.scale.set(q.sx*k,q.sy*k,q.sz*k);o3.updateMatrix();sys.m.setMatrixAt(i,o3.matrix)}
 sys.m.instanceMatrix.needsUpdate=true}
function jetTick(dt){if(!liveJ)return;liveJ=0;for(let i=0;i<NJ;i++){const q=J[i];if(q.l<=0)continue;q.l-=dt;q.v.y-=13*dt;q.p.addScaledVector(q.v,dt);if(q.p.y<.03){q.l=0;if(Math.random()<.22)GORE.splat(q.p.x,0,q.p.z,rnd(.13,.04),rnd(.34,.08),Math.atan2(q.v.x,q.v.z))}
  const on=q.l>0;if(on)liveJ=1;o3.position.copy(q.p);o3.rotation.set(-Math.atan2(q.v.y,Math.hypot(q.v.x,q.v.z)),Math.atan2(q.v.x,q.v.z),0,'YXZ');const s=on?q.s:0;o3.scale.set(s*.7,s*.7,s*(1+q.v.length()*.3));o3.updateMatrix();jm.setMatrixAt(i,o3.matrix)}
 o3.rotation.order='XYZ';jm.instanceMatrix.needsUpdate=true}

// ================= ФОНТАНЫ ИЗ РАН =================
const jets=[],later=[];
const inScene=o=>{while(o.parent)o=o.parent;return o===scene};
// ref — кость, off и dir в её координатах: струя падает и поворачивается вместе с телом
function jet(ref,off,dir,t,pow=1){jets.push({ref,off:off.clone(),dir:dir.clone().normalize(),t,max:t,pow,c:rnd(6),acc:0});if(jets.length>14)jets.shift()}
function emitTick(dt){for(let i=jets.length-1;i>=0;i--){const q=jets[i];q.t-=dt;if(q.t<=0||!inScene(q.ref)){jets.splice(i,1);continue}
  const k=q.t/q.max;q.c+=dt*9;const beat=Math.pow(Math.max(0,Math.sin(q.c)),2)*.8+.2;q.acc+=dt*130*beat*Math.min(1,k*1.6)*q.pow;if(q.acc<1)continue;
  q.ref.updateWorldMatrix(true,false);V.copy(q.off).applyMatrix4(q.ref.matrixWorld);q.ref.getWorldQuaternion(Q);W.copy(q.dir).applyQuaternion(Q);
  const sp=(1.7+3.6*beat*k)*(.5+.5*q.pow);for(;q.acc>=1;q.acc--)drop(V,W.x*sp+rnd(.5,-.5),W.y*sp+rnd(.6,-.3),W.z*sp+rnd(.5,-.5))}
 for(let i=later.length-1;i>=0;i--){const q=later[i];if((q.t-=dt)<=0){later.splice(i,1);q.f()}}}
const after=(t,f)=>later.push({t,f});

// ================= КРОВЬ НА ОБЪЕКТИВЕ =================
const css=document.createElement('style');css.textContent='#g2cam{position:fixed;inset:0;pointer-events:none;z-index:14;overflow:hidden}#g2cam i{position:absolute;display:block;opacity:0;background-size:100% 100%;will-change:transform,opacity}#g2cam b,#g2cam s{position:absolute;inset:0;opacity:0}#g2cam b{background:radial-gradient(ellipse at center,#0000 34%,#000d 100%);transition:opacity .12s}#g2cam s{background:radial-gradient(ellipse at center,#ff000030 0,#8a0008a0 70%,#2a0002e0 100%)}';document.head.appendChild(css);
const box=document.createElement('div');box.id='g2cam';box.innerHTML='<b></b><s></s>';document.body.appendChild(box);
const dark=box.children[0],red=box.children[1];
const stains=Array.from({length:6},()=>{const c=document.createElement('canvas');c.width=c.height=160;const x=c.getContext('2d'),way=rnd(6.3);
 const ink=al=>x.fillStyle=x.strokeStyle=`rgba(${80+rnd(45)|0},0,${3+rnd(8)|0},${al})`;
 const oval=(px,py,r,len,an,al)=>{ink(al);x.beginPath();x.ellipse(px,py,r*len,r,an,0,7);x.fill()};
 // неровное ядро
 ink(.82);x.beginPath();for(let i=0;i<=19;i++){const an=i/19*6.283,r=rnd(21,8);x[i?'lineTo':'moveTo'](80+Math.cos(an)*r*1.15,66+Math.sin(an)*r)}x.fill();
 // лучи и капли летят в основном в одну сторону
 for(let i=0;i<30;i++){const an=way+(i<20?rnd(1,-1):rnd(3.14,-3.14)),r=rnd(68,18),px=80+Math.cos(an)*r,py=66+Math.sin(an)*r*.85,w=rnd(4.2,.8)*(1-r/100);
  oval(px,py,w,rnd(3.4,1.2),an,.85);if(i%3===0){x.lineWidth=w*.7;x.lineCap='round';x.beginPath();x.moveTo(80+Math.cos(an)*r*.25,66+Math.sin(an)*r*.22);x.lineTo(px,py);x.stroke()}}
 for(let i=0;i<3;i++){const px=66+rnd(28),l=rnd(74,20),w=rnd(4,1.6);ink(.75);x.beginPath();x.moveTo(px-w,68);x.lineTo(px+w,68);x.lineTo(px+w*.3,68+l);x.lineTo(px-w*.3,68+l);x.fill();oval(px,68+l,w*.8,1.25,1.57,.85)}
 return`url(${c.toDataURL()})`});
window.STAINS=stains;// те же брызги — для плевка харкуна
const spots=Array.from({length:14},()=>{const e=document.createElement('i');box.appendChild(e);return e});let spi=0;
function lens(n,big=1){for(let i=0;i<n;i++){const e=spots[spi++%spots.length],s=rnd(34,14)*big,edge=Math.random();e.style.width=e.style.height=s+'vmin';
 e.style.left=(edge<.4?rnd(16,-10):edge<.8?rnd(92,68):rnd(80,10))+'%';e.style.top=(edge<.8?rnd(76,-6):Math.random()<.5?rnd(8,-8):rnd(80,62))+'%';e.style.backgroundImage=stains[rnd(6)|0];
 const r=rnd(50,-50);e._a?.cancel();e._a=e.animate([{opacity:0,transform:`scale(.55) rotate(${r}deg)`},{opacity:.93,transform:`scale(1) rotate(${r}deg)`,offset:.04},{opacity:.82,transform:`translateY(2vh) scale(1) rotate(${r}deg)`,offset:.6},{opacity:0,transform:`translateY(9vh) scale(1,1.14) rotate(${r}deg)`}],{duration:rnd(3000,1900),easing:'ease-out'})}}
function flashRed(k=1){red._a?.cancel();red._a=red.animate([{opacity:.6*k},{opacity:0}],{duration:300,easing:'cubic-bezier(.3,0,.8,1)'})}
function punch(k=1){const c=$('c');c.animate([{transform:`scale(${1+.09*k}) rotate(${rnd(1.6,-1.6)*k}deg)`},{transform:`scale(${1-.012*k}) translate(${rnd(10,-10)*k}px,${rnd(8,-8)*k}px)`,offset:.3},{transform:'none'}],{duration:260})}

// ================= ЗВУК =================
Object.assign(SFX,{
 crunch(k=1){nz('highpass',2800,800,.035,.45*k);nz('bandpass',320,90,.2,.7*k,0,false,3);tone('sine',92,32,.3,.55*k);for(let i=0;i<5;i++)nz('highpass',1300+rnd(1500),600,.016,.34*k,.015+i*.021+rnd(.012))},
 headpop(){SFX.crunch(1.1);nz('lowpass',2600,110,.42,.75,0,true);tone('square',170,38,.09,.16);nz('bandpass',1500,200,.22,.5,.02,false,2);for(let i=0;i<4;i++)nz('bandpass',950-i*130,280,.13,.3-i*.05,.2+i*.19,false,6);nz('lowpass',500,90,.2,.45,.75);tone('sine',75,35,.18,.35,.75);buzz([40,30,90])},
 // клинок: свист стали и мокрый разрез
 slice(k=1){nz('highpass',5600,1500,.11,.26*k);nz('bandpass',1100,220,.15,.5*k,.025,false,3);tone('sine',140,60,.08,.2*k,.03)},
 // тупой удар: глухой бух и треск
 thud(k=1){tone('sine',112,34,.24,.7*k);nz('lowpass',900,80,.2,.55*k,0,true);for(let i=0;i<3;i++)nz('highpass',1500+rnd(1200),700,.014,.25*k,.02+i*.03)},
 // пуля или болт входит в тело
 thwack(k=1){nz('bandpass',1700,190,.11,.55*k,0,false,2);tone('sine',155,48,.1,.36*k);nz('lowpass',700,120,.16,.3*k,.04)},
 whoosh(k=1){nz('bandpass',420,2900,.17,.2*k,0,false,1.3,.09)},
 // хрип и бульканье в горле
 gurgle(k=1){for(let i=0;i<5;i++)nz('bandpass',520+rnd(420),190,.09,.3*k*(1-i*.14),i*.085+rnd(.03),false,7);tone('sawtooth',105,52,.45,.07*k)},
 heartbeat(){tone('sine',62,36,.13,.75);tone('sine',56,34,.17,.6,.16);nz('bandpass',300,2600,.34,.12,0,false,2,.3)}});

// ================= ГОЛОВА =================
const headOf=e=>{const m=e.m;if(!m||e.k.fixed||e.k.fly)return null;if(m.j)return m.j.head||null;if(m.h)return m.h.head||null;if(m.head)return m.head;
 if((e.kind==='dog'||e.kind==='mimic')&&m.b)return m.b.children[0]?.children.find(c=>c.isGroup&&c.position.z>.3&&c.position.y>0)||null;
 // Двойник и тени: тот же скелет героя, но без ссылки на него — голова на корпусе
 if((e.kind==='double'||e.kind==='shade')&&m.b)for(const t of m.b.children){const h=t.children.find(c=>c.isGroup&&Math.abs(c.position.y-.78)<.02&&!c.position.x);if(h)return h}
 return null};
const ringG=new THREE.TorusGeometry(1,.38,5,11).rotateX(Math.PI/2);
const wet=new THREE.MeshBasicMaterial({color:0x6a040a}),meat=new THREE.MeshBasicMaterial({color:0x3a0206}),boneM=new THREE.MeshBasicMaterial({color:0x8f8066});
// рваный обрубок шеи: лоскуты, мясо и торчащий позвонок
function neckStump(head){const g=new THREE.Group();g.position.copy(head.position);head.parent.add(g);
 const add=(geo,m,x,y,z,sx,sy,sz,rx=0,rz=0)=>{const q=mk(g,geo,m,x,y,z,sx,sy,sz,rx,0,rz);q.userData.noflash=true;return q};
 add(ringG,wet,0,-.075,0,.062,.07,.062);add(ball,meat,0,-.085,0,.062,.03,.062);
 for(let i=0;i<7;i++){const an=i*.9+rnd(.5);add(limb,i%3?wet:meat,Math.sin(an)*.065,-.045+rnd(.02),Math.cos(an)*.065,.022,rnd(.11,.04),.008,Math.cos(an)*.5,-Math.sin(an)*.5)}
 add(limb,boneM,0,-.025,-.025,.022,.09,.022,-.15,0);add(ball,boneM,.004,.02,-.032,.018,.016,.018);return g}
const skinOf=e=>e.human?0x7a5040:(M.zskin?.color.getHex()??0x55604a);
function popHead(e,dir,opts={}){const head=headOf(e);if(!head||head.userData.gone)return false;head.userData.gone=true;(e.cut||(e.cut={})).head=true;
 e.m.g.updateMatrixWorld(true);const p=head.getWorldPosition(new V3),sc=head.getWorldScale(new V3).y,big=!!e.k.big,metal=e.kind==='boss'||e.kind==='drone';p.y+=.04*sc;
 const d=dir?dir.clone().setY(0).normalize():new V3(rnd(1,-1),0,rnd(1,-1)).normalize(),k=Math.min(2,.55+sc*.5);
 // у крупных боссов челюсть остаётся болтаться
 const jaw=big&&e.m.j?.jaw,gone=[];head.traverse(q=>{if(!q.isMesh&&!q.isSprite)return;let a_=q;while(a_&&a_!==head){if(a_===jaw)return;a_=a_.parent}gone.push(q)});for(const q of gone)q.parent.remove(q);
 if(metal){scatter(shards,p,d,26,0x555c66,.11*k,7,1,.3);scatter(lumps,p,d,10,0x1a1c20,.07*k,6);scatter(shards,p,d,10,0xffb040,.05,9);burst(p,40,0xffc060,8,.09);shock(p,0xffb060,3,.3);SFX.boom();S.shake=1;return true}
 const skin=skinOf(e);
 // череп: пластины кости, кожа с волосами, мозг, зубы и глаза
 scatter(shards,p,d,11,0x9a8a70,.075*sc,4.4,1.25,.28);scatter(shards,p,d,9,skin,.085*sc,4,1.1,.22);scatter(shards,p,d,4,0x0c0806,.07*sc,3.6,1.2,.25);
 scatter(lumps,p,d,9,0x8a3840,.045*sc,3.8,1.1);scatter(lumps,p,d,9,0x4a040a,.055*sc,4.6);scatter(shards,p,d,6,0xc8bc9c,.022*sc,5);
 for(let i=0;i<2;i++)piece(lumps,p,0xc4bcae,.033*sc,.033*sc,.033*sc,d.x*rnd(3,1)+rnd(2,-2),rnd(4,2),d.z*rnd(3,1)+rnd(2,-2));
 // брызги во все стороны, выходная струя по ходу пули
 for(let i=0;i<70;i++){const an=rnd(6.283),v=rnd(4.6,.6);drop(p,Math.cos(an)*v,rnd(5.2,-1),Math.sin(an)*v)}
 for(let i=0;i<34;i++){const v=rnd(10,3);drop(p,d.x*v+rnd(1,-1),rnd(2.2,-.6),d.z*v+rnd(1,-1),rnd(.048,.024))}
 GORE.cloud(p,.55*k);GORE.cloud(V.copy(p).addScaledVector(d,.4),.4*k);GORE.spray(p,d,18,7);shock(p,0x8a0410,1.7*k,.2);burst(p,16,0x9a0a14,5,.08);
 for(let i=0;i<9;i++){const r=.6+i*.3+rnd(.3);GORE.splat(p.x+d.x*r+rnd(.5,-.5)*(i/6),0,p.z+d.z*r+rnd(.5,-.5)*(i/6),rnd(.3,.1),rnd(.9,.35)*(1-i*.06),Math.atan2(d.x,d.z))}
 const st_=neckStump(head);if(big)st_.scale.setScalar(1.15);
 jet(st_,new V3(0,-.03,0),new V3(rnd(.15,-.15),1,rnd(.15,-.15)),big?4:2.8,big?1.7:1.15);jet(st_,new V3(.045,-.05,.02),new V3(.7,.6,.3),1.4,.5);
 // где легла шея — растёт лужа
 const pool_=(t,r)=>after(t,()=>{if(!inScene(st_))return;st_.getWorldPosition(V);V.y=0;puddle(V,r*k);GORE.pool(V.x,V.z,r*k)});pool_(.75,.8);pool_(1.6,1.15);
 const dist=Math.hypot(p.x-pos.x,p.z-pos.z);if(dist<6&&!opts.fin){lens(dist<2.5?5:2,dist<2.5?1.15:.75);if(dist<2.5)flashRed(.55)}
 SFX.headpop();if(!opts.fin){S.stop=Math.max(S.stop||0,.085);S.shake=Math.max(S.shake,.55);e.jolt=1;punch(.45);num(V.copy(p).setY(p.y+.45),'ГОЛОВА!','crit')}
 corpse(e,1.4);return true}

const dmgPrev=damage;damage=function(e,d,o={}){
 const hs=!S.fin&&o.crit&&o.dir&&!o.melee&&!o.black&&!o.summon&&(S.w==='pistol'||S.w==='rifle')&&e.hp>0&&headOf(e)&&!headOf(e).userData.gone;
 if(!hs){dmgPrev(e,d,o);return}
 // прячем голову от обычного отрыва и не даём выстрелу превратиться в добивание
 const cut=e.cut||(e.cut={}),had=cut.head,ground=S.ground;cut.head=true;S.ground=false;
 try{dmgPrev(e,d,o)}finally{S.ground=ground;cut.head=had}
 if(e.hp<=0&&!had){e.revive=0;popHead(e,o.dir)}};

// любой оторванный кусок оставляет фонтанирующий обрубок; в огнестрельных добиваниях голова разлетается
const ripPrev=rip;rip=function(e,name,dir){
 if(name==='head'&&S.fin?.e===e&&GUNS[S.w]&&!(e.cut&&e.cut.head)&&popHead(e,dir,{fin:true}))return true;
 // убитому вспышку попадания не возвращаем, иначе тело остаётся белым
 if(e.hp<=0&&e.flash>0){e.flash=0;setFlash(e,false)}
 const j=e.m.j,p=j&&j[name]?j[name].getWorldPosition(new V3):null,r=ripPrev(e,name,dir);if(!r||!p)return r;
 const sd=name.slice(-1)==='1'?1:-1;
 if(name==='head')jet(j.neck,new V3(0,.1,0),new V3(0,1,0),2.6,1.1);
 else if(name[0]==='s'||name[0]==='e')jet(j[name],new V3(),new V3(sd,.1,.25),1.9,.7);
 else jet(j[name],new V3(),new V3(0,-.4,.6),1.6,.6);
 const away=dir||V.set(rnd(1,-1),0,rnd(1,-1));scatter(lumps,p,away,5,0x4a040a,.045,4);scatter(shards,p,away,3,0x9a8a70,.035,4);return r};

// ================= ТРУПЫ ДЁРГАЮТСЯ =================
const corpses=[];
function corpse(e,t){if(!e.m.j)return;const q=corpses.find(q=>q.e===e);if(q){q.t=Math.max(q.t,t);return}corpses.push({e,t,max:t,s:rnd(6)});if(corpses.length>8)corpses.shift()}
const effPrev=effects;effects=function(dt){effPrev(dt);const rd=rdt(dt);for(let i=corpses.length-1;i>=0;i--){const q=corpses[i];q.t-=rd;if(q.t<=0||q.e.hp>0||!q.e.m.g.parent){corpses.splice(i,1);continue}
 const j=q.e.m.j,k=q.t/q.max;q.s+=rd*26;const burst_=Math.max(0,Math.sin(q.s*.23))**3,w=Math.sin(q.s)*k*burst_;
 j.s0.rotation.x+=w*.5;j.s1.rotation.z-=w*.45;j.e0.rotation.x-=Math.abs(w)*.7;j.e1.rotation.x+=w*.4;j.l0.rotation.x+=w*.22;j.k1.rotation.x+=Math.abs(w)*.55;j.chest.rotation.y+=w*.18;j.h0.rotation.x+=w;j.h1.rotation.x-=w}};

// ================= КРОВЬ НА ОРУЖИИ =================
const blade=new THREE.Group();hero.wp.add(blade);
const smearM=new THREE.MeshBasicMaterial({color:0x7a0610}),smearG=new THREE.IcosahedronGeometry(1,0);
const smears=Array.from({length:14},()=>{const m=new THREE.Mesh(smearG,smearM);m.userData.noflash=true;m.visible=false;blade.add(m);return m});
let gory=0,shown='',dripT=0;
function paintBlade(){const n=Math.min(14,Math.ceil(gory*14)),key_=S.w+n;if(key_===shown)return;shown=key_;
 const tip=TIP[S.w]||.6,melee=WPN[S.w]?.melee,axe=S.w==='axe';
 smears.forEach((m,i)=>{m.visible=i<n;if(i>=n)return;const u=((i*.618)%1),sd=i%2?1:-1;
  if(axe){m.position.set(sd*.028,.02+u*.22,.53+((i*.37)%1)*.16);m.scale.set(.008,.035,.03)}
  else{m.position.set(sd*(melee?.012:.034),(melee?0:.055)+((i*.37)%1)*.04-.02,tip*(.42+u*.55));m.scale.set(.006,melee?.02:.014,.03+((i*.29)%1)*.06)}})}
function bloody(v){gory=Math.min(1,gory+v);shown=''}
function bladeTick(dt){if(gory<=0){if(shown){shown='';for(const m of smears)m.visible=false}return}gory-=dt/28;paintBlade();
 if(gory>.35&&S.mode==='play'&&(dripT-=dt)<0){const fast=S.swing>0||S.fin;dripT=fast?.035:rnd(.5,.2);hero.wp.updateWorldMatrix(true,false);V.set(rnd(.02,-.02),0,(TIP[S.w]||.6)*rnd(1,.7)).applyMatrix4(hero.wp.matrixWorld);drop(V,rnd(.4,-.4),fast?rnd(1.5,-1.5):0,rnd(.4,-.4),.018)}}
// обычные удары клинком вблизи тоже пачкают
const dmgBlade=damage;damage=function(e,d,o={}){const was=e.hp;dmgBlade(e,d,o);if(was>0&&e.hp<was&&o.melee&&!e.k.fixed){bloody(e.hp<=0?.35:.14);if(e.hp<=0&&!S.fin&&e.m.g.position.distanceTo(pos)<2.6){lens(1,.8);SFX.crunch(.6)}}};

// ================= ДОБИВАНИЯ =================
// в добиваниях брызги тёмные и вытянутые по полёту, а не крупные плоские ромбы
const sprayPrev=GORE.spray,burstPrev=GORE.burst;
GORE.spray=function(p,dir,n,sp,y){if(!S.fin)return sprayPrev(p,dir,n,sp,y);for(let i=0;i<n;i++){const v=rnd(sp,sp*.3);drop(p,dir.x*v+rnd(1.4,-1.4),rnd(3.2,-.5),dir.z*v+rnd(1.4,-1.4),rnd(.038,.016))}};
GORE.burst=function(p,dir,power=1,y=0){if(!S.fin)return burstPrev(p,dir,power,y);if(S.w!=='shotgun'){GORE.spray(p,dir,30*power|0,6,y);GORE.splat(p.x+dir.x,y,p.z+dir.z,.7*power,1.2*power,Math.atan2(dir.x,dir.z));return}GORE.spray(p,dir,30*power|0,6,y);GORE.gibs(p,dir,5*power|0,y);GORE.cloud(p,.45*power);GORE.splat(p.x+dir.x,y,p.z+dir.z,.7*power,1.2*power,Math.atan2(dir.x,dir.z))};
const woundG=new THREE.IcosahedronGeometry(1,0),shaftG=new THREE.BoxGeometry(1,1,1),woodM=new THREE.MeshBasicMaterial({color:0x2a2018}),fletchM=new THREE.MeshBasicMaterial({color:0x4aa878});
// рана по виду оружия: blade — длинный разрез, shot — дырка, blunt — вмятина с костью, bolt — торчащий болт
function wound(e,onHead,type='blunt'){const j=e.m.j;if(!j||(e.wounds=(e.wounds||0)+1)>8)return;
 const bone=onHead&&type!=='bolt'&&!(e.cut&&e.cut.head)?j.head:j.chest,g=new THREE.Group();
 if(bone===j.head)g.position.set(rnd(.08,-.08),rnd(.12,-.02),.14);else g.position.set(rnd(.15,-.15),rnd(.4,.1),.175);bone.add(g);
 const add=(geo,m,x,y,z,sx,sy,sz,rz=0,rx=0,ry=0)=>{const q=mk(g,geo,m,x,y,z,sx,sy,sz,rx,ry,rz);q.userData.noflash=true};
 const an=rnd(.9,-.9)+(Math.random()<.5?0:1.57);
 if(type==='blade'){add(woundG,wet,0,0,0,.14,.022,.026,an);add(woundG,meat,0,0,.018,.11,.01,.016,an)}
 else if(type==='shot'){add(woundG,wet,0,0,0,.05,.05,.022);add(woundG,meat,0,0,.018,.024,.024,.014)}
 else if(type==='bolt'){const rx=rnd(.3,-.1),ry=rnd(.45,-.45);g.rotation.set(rx,ry,0);add(woundG,wet,0,0,0,.05,.05,.022);add(shaftG,woodM,0,0,.13,.018,.018,.28);for(const r of[0,1.57])add(shaftG,fletchM,0,0,.245,.075,.008,.07,r)}
 else{add(woundG,wet,0,0,0,.085,.04,.028,an);add(woundG,meat,0,0,.016,.045,.025,.02,an);add(woundG,boneM,.02,.015,.03,.016,.032,.012,an+.8)}
 for(let i=0;i<2;i++)add(woundG,wet,rnd(.06,-.06),-rnd(.15,.04),0,.012,rnd(.065,.025),.012);
 if(type!=='blunt'||Math.random()<.5)jet(g,new V3(0,0,.03),new V3(rnd(.6,-.6),rnd(.5,-.1),1),rnd(1.1,.6),type==='bolt'?.25:.45)}
const dirOf=f=>new V3(f.ux,0,f.uz);
function blunt(f){return f.K.n==='Падающий молот'||f.K.n==='Чёрный удар'}
// куда отбросило этим ударом (то же направление, по которому гнётся тело)
function pushOf(f){const R=f.react;return new V3(f.uz*R.z+f.ux*R.x,0,-f.ux*R.z+f.uz*R.x).normalize()}
function onHit(f,type){const e=f.e;if(!e.m.j)return;const c=center(e,new V3),fw=dirOf(f),d=pushOf(f),n=f.hits=(f.hits||0)+1,side_=Math.sign(f.react.z)||1;
 f.g2={type,k:1,s:side_};wound(e,type!=='shot'&&n%3===0,type);
 if(type==='blade'){const sd=new V3(f.uz,0,-f.ux),tilt=rnd(1.6,-1.6);// веер крови вслед за лезвием
  for(let i=0;i<20;i++){const u=i/19,v=1.5+u*5.5;drop(c,sd.x*side_*v+fw.x*rnd(1.2,.2),tilt*(u-.4)*3+rnd(1.6,.6),sd.z*side_*v+fw.z*rnd(1.2,.2),rnd(.042,.022))}
  scatter(lumps,c,d,2,0x50040a,.03,3);SFX.slice(.9)}
 else if(type==='shot'||type==='bolt'){const k=type==='bolt'?.6:1;// вход мелкий, выход за спиной широкий
  for(let i=0;i<5;i++)drop(c,-fw.x*rnd(3,1)+rnd(.8,-.8),rnd(1.5,-.5),-fw.z*rnd(3,1)+rnd(.8,-.8),.022);
  for(let i=0;i<22*k;i++){const v=rnd(8,3);drop(c,fw.x*v+rnd(1.2,-1.2),rnd(2,-.8),fw.z*v+rnd(1.2,-1.2),rnd(.04,.018))}
  scatter(lumps,c,fw,2,0x4a040a,.034,4.6);const r=rnd(2.4,1.2);GORE.splat(c.x+fw.x*r+rnd(.4,-.4),0,c.z+fw.z*r+rnd(.4,-.4),rnd(.22,.1),rnd(.7,.3),Math.atan2(f.ux,f.uz));SFX.thwack(k)}
 else{const h=e.m.j.head.getWorldPosition(new V3);// кость и зубы из головы, слюна с кровью дугой
  if(!(e.cut&&e.cut.head)){scatter(shards,h,d,3,0xc8bc9c,.018,3.6,1,.6);for(let i=0;i<10;i++){const v=rnd(4.5,1.5);drop(h,d.x*v+rnd(.8,-.8),rnd(2.8,.6),d.z*v+rnd(.8,-.8),.022)}}
  scatter(lumps,c,d,3,0x50040a,.038,3.6);scatter(shards,c,d,2,n%2?0x9a8a70:0x1a1014,.032,3.4,1,.4);GORE.cloud(c,.16);SFX.thud(.7)}
 if(n===2||n===5)SFX.snarl();
 f.freeze+=.028;punch(type==='blunt'?.4:.25);if(n===1&&type!=='shot')lens(1,.6);if(type==='blade'||(type==='blunt'&&!GUNS[S.w]))bloody(.2)}
// кусок оторвали без удара — тело всё равно вздрагивает
function onRip(f){f.react.k=Math.max(f.react.k,.8);f.g2={type:'blade',k:.8,s:rnd(1,-1)<0?-1:1};SFX.crunch(.4);SFX.snarl()}
function strike(f){const e=f.e,d=dirOf(f),c=center(e,new V3),sd=new V3(f.uz,0,-f.ux),K=f.K,type=S.w==='crossbow'?'bolt':GUNS[S.w]||K.gun?'shot':WPN[S.w]?.melee&&!blunt(f)?'blade':'blunt',gun=type==='shot';f.g2=null;
 f.freeze=Math.max(f.freeze,.17);S.shake=Math.max(S.shake,2.3);SFX.crunch(1.3);buzz([90,40,160]);flashRed(1);punch(1.15);lens(3,1);if(type==='blade'||type==='blunt')bloody(1);
 if(type==='blade')SFX.slice(1.5);else if(type==='blunt')SFX.thud(1.3);else SFX.thwack(1.4);
 if(S.w==='axe')SFX.thud(1);after(.12,()=>SFX.gurgle(1));
 for(let i=0;i<3;i++)wound(e,i===2,type);
 scatter(lumps,c,d,16,0x4a040a,.062,6,1.1);scatter(lumps,c,d,6,0x7a2a30,.045,5);scatter(shards,c,d,10,0x9a8a70,.05,6,1.2,.35);scatter(shards,c,d,8,0x140c10,.08,5,1,.15);
 for(let i=0;i<60;i++){const v=rnd(9,2);drop(c,d.x*v*.8+rnd(2.6,-2.6),rnd(5,-1),d.z*v*.8+rnd(2.6,-2.6))}
 // дуга артериальной крови поперёк удара
 for(let i=0;i<30;i++){const u=i/29-.5;drop(c,sd.x*u*11+d.x*1.5,2.6+Math.cos(u*3)*2.4,sd.z*u*11+d.z*1.5,.045)}
 GORE.cloud(c,.75);if(S.w==='shotgun')shock(c,0x6a0008,2.6,.3);
 if(gun)for(let i=0;i<14;i++){const r=1+i*.28;GORE.splat(c.x+d.x*r+rnd(.8,-.8),0,c.z+d.z*r+rnd(.8,-.8),rnd(.3,.08),rnd(.8,.2),Math.atan2(d.x,d.z))}
 const g=e.m.g.position;
 for(let i=0;i<13;i++){const an=i/13*6.283+rnd(.3,-.3),r=rnd(2.6,1);GORE.splat(g.x+Math.sin(an)*r,0,g.z+Math.cos(an)*r,rnd(.16,.06),rnd(1.1,.45),an)}
 // тело дёргается, под ним растекается лужа, по полу тянется след
 corpse(e,2.6);const x0=g.x,z0=g.z;
 after(.4,()=>{const q=e.m.g.position,dx=q.x-x0,dz=q.z-z0,l=Math.hypot(dx,dz);if(l>.5)for(let i=1;i<9;i++)GORE.splat(x0+dx*i/9+rnd(.15,-.15),0,z0+dz*i/9+rnd(.15,-.15),rnd(.28,.14),.6,Math.atan2(dx,dz))});
 const pool_=(t,r)=>after(t,()=>{if(!e.m.g.parent)return;const q=e.m.j?e.m.j.chest.getWorldPosition(V):V.copy(e.m.g.position);q.y=0;puddle(q,r);GORE.pool(q.x,q.z,r)});pool_(.55,1.1);pool_(1.3,1.6)}
for(const K of FIN.KINDS){const last=K.ev.length-1;K.ev.forEach((ev,i)=>{const was=ev[1];ev[1]=f=>{const seen={},keep={slash:SFX.slash,shot:SFX.shot,block:SFX.block};
 SFX.slash=(...q)=>{seen.blade=1;keep.slash(...q)};SFX.block=(...q)=>{seen.blunt=1;keep.block(...q)};
 SFX.shot=(...q)=>{seen.shot=1;if(S.w==='crossbow')SFX.twang();else keep.shot(...q)};// арбалет щёлкает тетивой, а не стреляет как пистолет
 const cuts=()=>f.e.cut?Object.keys(f.e.cut).length:0,n0=cuts(),j=f.jerk;f.jerk=0;
 try{was(f)}finally{Object.assign(SFX,keep)}
 const hitNow=f.jerk>0;if(!hitNow)f.jerk=j;
 if(i===last){strike(f);return}
 if(hitNow)onHit(f,seen.shot?(S.w==='crossbow'?'bolt':'shot'):seen.blade&&WPN[S.w]?.melee?'blade':'blunt');else if(cuts()>n0&&!f.hit)onRip(f)}})}

// жертва: закрывается, дрожит, хрипит, перед последним ударом вскидывает голову
function victim(f,pre){const e=f.e,j=e.m.j;if(!j||!foes.includes(e))return;const n=Math.min(1,(f.hits||0)/3),t=S.t,sh=Math.sin(t*41)*.05*(n+pre),armed=!(e.cut&&(e.cut.s0||e.cut.e0));
 j.jaw.rotation.x+=n*.25+pre*.55;j.chest.rotation.z+=sh;j.head.rotation.z+=sh*1.6+Math.sin(t*5)*.18*n*(1-pre);
 if(armed){j.s0.rotation.x-=.55*n*(1-pre)+1.25*pre;j.s0.rotation.z+=.35*n;j.e0.rotation.x-=1.1*n*(1-pre)+.8*pre;j.h0.rotation.x+=Math.sin(t*23)*.5*n}
 if(!(e.cut&&(e.cut.s1||e.cut.e1))){j.s1.rotation.x-=1.05*pre;j.e1.rotation.x-=.9*pre+.4*n}
 j.head.rotation.x-=.5*pre;j.chest.rotation.x-=.22*pre;j.k0.rotation.x+=.18*n+Math.max(0,Math.sin(t*19))*.12*n;
 const g=f.g2;if(!g||g.k<=0)return;const k=g.k*g.k,arm0=!(e.cut&&(e.cut.s0||e.cut.e0)),arm1=!(e.cut&&(e.cut.s1||e.cut.e1));
 if(g.type==='blade'){// разворачивает вслед за лезвием, руки хватаются за разрез
  j.chest.rotation.y+=g.s*.45*k;j.head.rotation.z+=g.s*.4*k;j.chest.rotation.x+=.2*k;if(arm0){j.s0.rotation.x-=.7*k;j.e0.rotation.x-=1*k}if(arm1){j.s1.rotation.x-=.45*k;j.e1.rotation.x-=1.2*k}}
 else if(g.type==='blunt'){// голову мотает назад, руки разлетаются
  j.head.rotation.x-=.75*k;j.jaw.rotation.x+=.45*k;j.chest.rotation.x-=.25*k;if(arm0)j.s0.rotation.z+=.7*k;if(arm1)j.s1.rotation.z-=.7*k;j.k1.rotation.x+=.3*k}
 else{// пуля: короткая судорога, плечи назад
  const q=Math.sin(g.k*17)*k;j.chest.rotation.x-=.3*k+.12*q;j.chest.rotation.y+=g.s*.22*q;j.head.rotation.x+=.3*q;if(arm0)j.s0.rotation.x+=.55*k;if(arm1)j.s1.rotation.x+=.55*k;j.k0.rotation.x+=.3*k}}
let cur_=null,slowK=0,beat=false;
function stopFin(){cur_=null;beat=false;dark.style.opacity=0}
const updPrev=update;update=function(dt){const f=S.fin;if(!f){if(cur_)stopFin();updPrev(dt);return}
 if(cur_!==f){cur_=f;beat=false}
 // замедление перед последним ударом
 const ev=f.K.ev,u=ev[ev.length-1][0]-f.t,pre=!f.hit&&u<.27&&u>0;
 // свист клинка перед каждым взмахом — по расписанию самих событий
 const nx=ev[f.i];if(nx&&f.wi!==f.i&&nx[0]-f.t<.11){f.wi=f.i;if(WPN[S.w]?.melee)SFX.whoosh(f.i===ev.length-1?1.6:1)}
 if(f.g2)f.g2.k=Math.max(0,f.g2.k-dt*(f.freeze>0?.4:4));
 if(pre&&!beat){beat=true;SFX.heartbeat();buzz(20)}
 dark.style.opacity=pre?.85:0;
 updPrev(pre?dt*.4:dt);
 if(S.fin===f&&!f.hit)victim(f,clamp((.3-(f.K.ev[f.K.ev.length-1][0]-f.t))/.2,0,1));else dark.style.opacity=0};
const camPrev=cam;cam=function(dt){camPrev(dt);const f=S.fin;if(!f||S.mode!=='play'){slowK=0;return}
 const u=f.K.ev[f.K.ev.length-1][0]-f.t,to=!f.hit&&u<.27&&u>0?1:0;slowK+=(to-slowK)*Math.min(1,dt*(to?11:30));if(slowK<.01)return;
 camera.fov*=1-.17*slowK;camera.updateProjectionMatrix()};

// ================= ОБЩЕЕ =================
const fxPrev=fxTick;fxTick=function(dt){fxPrev(dt);const rd=rdt(dt);emitTick(rd);solidTick(shards,rd);solidTick(lumps,rd);jetTick(rd);bladeTick(dt);if(S.mode!=='play')dark.style.opacity=0};
const clearPrev=resetCombat;resetCombat=function(){clearPrev();jets.length=later.length=corpses.length=0;gory=0;shown='';for(const m of smears)m.visible=false;
 for(const m of[jm,shards.m,lumps.m]){for(let i=0;i<m.count;i++)m.setMatrixAt(i,zeroM);m.instanceMatrix.needsUpdate=true}
 for(const q of J)q.l=0;for(const s of[shards,lumps]){for(const q of s.a)q.l=0;s.live=0}liveJ=0;
 for(const e of[...spots,red])e.getAnimations().forEach(a_=>a_.cancel());stopFin()};
// круглые пятна на экране заменяем на настоящие брызги с потёками
screenBlood=function(n=2){if(!S.fin)lens(Math.min(3,Math.ceil(n*.6)),.8)};
window.GORE2={popHead,headOf,jet,lens,wound};
})();
