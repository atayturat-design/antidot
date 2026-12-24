// «Десять теней»: каждое нажатие зовёт из тени следующего зверя. Территория «Бездна десяти теней».
(()=>{
const M_=(c,o={})=>new THREE.MeshBasicMaterial({color:c,...o});
const body=M_(0x0c0818),deep=M_(0x1c1040),rim=M_(0x6a48ff,{side:THREE.BackSide}),eye=M_(0xffffff,{fog:false}),red=M_(0xff2048,{fog:false}),bone=M_(0xd8ceff),mark=M_(0xa888ff,{fog:false}),pud=M_(0x05020c,{transparent:true,opacity:.92,depthWrite:false});
const halo_=M_(0x7a58ff,{transparent:true,opacity:.32,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,side:THREE.DoubleSide});
const ball=new THREE.SphereGeometry(1,12,10),cone=new THREE.ConeGeometry(1,1,7),tube=new THREE.CylinderGeometry(1,.72,1,8),disc=new THREE.CircleGeometry(1,32).rotateX(-Math.PI/2),tor=new THREE.TorusGeometry(1,.05,6,36),box=new THREE.BoxGeometry(1,1,1);
const part=(p,geo,x,y,z,sx,sy,sz,m=body,o=true)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);q.scale.set(sx,sy,sz);p.add(q);if(o&&(m===body||m===deep)){const r=new THREE.Mesh(geo,rim);r.scale.setScalar(1.085);q.add(r)}return q};
const piv=(p,x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);p.add(g);return g};
const tilt=(m,x=0,y=0,z=0)=>{m.rotation.set(x,y,z);return m};
const eyes=(p,x,y,z,s=.045,m=eye)=>{for(const k of[-1,1]){part(p,ball,k*x,y,z,s,s*.6,s,m);part(p,ball,k*x,y,z,s*2,s*1.3,s,halo_)}};
// сегментный хвост/хобот: цепочка суставов
const chain=(p,x,y,z,n,len,r,m=body)=>{const list=[];let q=piv(p,x,y,z);for(let i=0;i<n;i++){list.push(q);const w=r*(1-i/n*.6);part(q,tube,0,-len/2,0,w,len*1.15,w,m);q=piv(q,0,-len,0)}return list};
// ---- модели (нос смотрит в +z) ----
function beast4(o={}){const g=new THREE.Group(),H=o.y||.66,L=o.len||.58,w=o.w||.22,b=piv(g,0,H,0);
 part(b,ball,0,.02,-L*.45,w*.92,w*.95,L*.55);part(b,ball,0,-.01,0,w*.82,w*.86,L*.62);part(b,ball,0,.08,L*.48,w*1.22,w*1.32,w*1.45);
 for(let i=0;i<7;i++){const k=i/6;part(b,cone,0,w*(1.15-k*.35)+.05,L*(.72-k*1.3),w*.17,w*(1.05-k*.6),w*.3,deep).rotation.x=-.8}
 for(const k of[-1,1])for(let i=0;i<3;i++)part(b,box,k*w*(1.15-i*.1),.1,L*(.42-i*.36),.012,w*.75,.045,mark).rotation.z=k*.35;
 const neck=piv(b,0,.16,L*.78);part(neck,ball,0,.06,.1,w*.62,w*.66,w*1.05);
 const h=piv(neck,0,.14,.26);part(h,ball,0,0,.02,w*.74,w*.68,w*.82);tilt(part(h,cone,0,-.01,w*1.05,w*.38,w*1.1,w*.3),Math.PI/2);part(h,ball,0,.02,w*1.6,w*.13,w*.11,w*.12,deep);
 const jaw=piv(h,0,-w*.3,w*.35);tilt(part(jaw,cone,0,-.02,w*.55,w*.27,w*1.05,w*.14,deep),Math.PI/2);for(const k of[-1,1]){tilt(part(jaw,cone,k*w*.16,.03,w*.82,.016,.07,.016,bone),0);tilt(part(h,cone,k*w*.2,-w*.27,w*1.2,.018,.09,.018,bone),Math.PI)}
 eyes(h,w*.32,w*.16,w*.7,w*.15,o.eye||eye);part(h,box,0,w*.5,w*.42,.02,w*.5,.02,mark).rotation.x=-.6;
 for(const k of[-1,1]){tilt(part(h,cone,k*w*.45,w*.86,-.04,w*.2,w*.95,w*.13),-.25,0,-k*.18);tilt(part(h,cone,k*w*.45,w*.83,0,w*.09,w*.62,w*.05,mark,false),-.25,0,-k*.18)}
 const legs=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([x,z])=>{const hip=piv(b,x*w*.82,-.04,z*L*.62);part(hip,ball,0,-.02,0,w*.42,w*.62,w*.5);part(hip,tube,0,-H*.24,0,w*.27,H*.5,w*.3);
  const knee=piv(hip,0,-H*.46,0);part(knee,tube,0,-H*.22,0,w*.19,H*.48,w*.19);const paw=part(knee,ball,0,-H*.46,w*.22,w*.3,w*.17,w*.42);for(const c of[-1,0,1])tilt(part(knee,cone,c*w*.16,-H*.48,w*.66,.014,.07,.014,bone),Math.PI/2);hip.userData.k=knee;return hip});
 const tail=chain(b,0,.08,-L*.95,5,.17,w*.34);tail[0].rotation.x=2.1;part(tail[4],cone,0,-.2,0,w*.2,.22,w*.2,mark,false).rotation.x=Math.PI;
 g.userData={b,h,jaw,neck,legs,tail,aura:[w*2,H*1.7,L*1.6],
  run(t,s=1){legs.forEach((l,i)=>{const ph=t*15+(i<2?0:Math.PI)+(i%2)*.5;l.rotation.x=Math.sin(ph)*.95*s;l.userData.k.rotation.x=Math.max(0,Math.cos(ph))*(i<2?-1.1:1.1)*s});b.position.y=H+Math.abs(Math.sin(t*15))*.11*s+Math.sin(t*2.4)*.012;b.rotation.x=Math.sin(t*15)*.09*s;neck.rotation.x=-Math.sin(t*15)*.12*s;tail.forEach((q,i)=>q.rotation.z=Math.sin(t*7-i*.8)*.22);jaw.rotation.x=.12+Math.abs(Math.sin(t*5))*.14},
  bite(k){jaw.rotation.x=.75*k;neck.rotation.x=-.5*k;b.rotation.x=-.45*k;legs[0].rotation.x=legs[1].rotation.x=-1.3*k;legs[2].rotation.x=legs[3].rotation.x=.9*k}};return g}
function bird(s=1,small=false){const g=new THREE.Group();part(g,ball,0,0,0,.2*s,.19*s,.44*s);part(g,ball,0,.1*s,.36*s,.14*s,.14*s,.17*s);tilt(part(g,cone,0,.08*s,.62*s,.055*s,.26*s,.05*s,bone),Math.PI/2);tilt(part(g,cone,0,.02*s,.55*s,.04*s,.16*s,.03*s,deep),Math.PI/2+.25);eyes(g,.08*s,.14*s,.47*s,.03*s,red);
 if(!small)for(let i=0;i<3;i++)tilt(part(g,cone,0,.24*s,(.34-i*.1)*s,.025*s,.2*s,.04*s,mark,false),-1);
 const wings=[-1,1].map(k=>{const w=piv(g,k*.14*s,.05*s,0);part(w,ball,k*.3*s,0,0,.34*s,.04*s,.22*s);const tip=piv(w,k*.56*s,0,0);part(tip,ball,k*.22*s,0,-.04*s,.3*s,.025*s,.15*s);
  for(let i=0;i<(small?3:6);i++){tilt(part(tip,cone,k*(.1+i*.11)*s,0,(-.2-i*.015)*s,.045*s,(.46-i*.02)*s,.012*s,i%2?deep:body,false),-Math.PI/2,0,-k*(.15+i*.14));if(!small&&i%2===0)tilt(part(w,cone,k*(.06+i*.09)*s,0,-.24*s,.04*s,.34*s,.012*s,body,false),-Math.PI/2,0,-k*.1)}w.userData.tip=tip;return w});
 for(let i=-2;i<=2;i++)tilt(part(g,cone,i*.07*s,0,-.58*s,.055*s,(.55-Math.abs(i)*.06)*s,.014*s,i?body:deep,false),-Math.PI/2,0,i*.16);
 g.userData={wings,aura:[1.2*s,.3*s,.6*s],flap(t,a=1){wings.forEach((w,i)=>{const k=i?1:-1;w.rotation.z=k*Math.sin(t*12)*.75*a;w.userData.tip.rotation.z=k*Math.sin(t*12-1)*.6*a});g.position.y+=0}};return g}
function toad(){const g=new THREE.Group(),b=piv(g,0,.55,0);part(b,ball,0,0,-.04,.76,.54,.72);part(b,ball,0,.16,.4,.6,.36,.46);const sac=part(b,ball,0,-.18,.56,.36,.24,.26,deep);const lids=[];
 for(const k of[-1,1]){part(b,ball,k*.36,.52,.42,.19,.19,.19);part(b,ball,k*.36,.55,.57,.1,.11,.06,eye);part(b,box,k*.36,.55,.63,.025,.17,.01,body,false);part(b,ball,k*.36,.55,.55,.2,.2,.08,halo_);lids.push(part(b,ball,k*.36,.7,.52,.2,.08,.18,deep));
  part(b,ball,k*.68,-.24,-.16,.3,.24,.44);tilt(part(b,tube,k*.86,-.36,.06,.09,.5,.09),1.2,0,0);part(b,ball,k*.9,-.48,.3,.17,.06,.26);tilt(part(b,tube,k*.46,-.3,.52,.09,.42,.09),.3,0,-k*.3);part(b,ball,k*.52,-.5,.66,.17,.06,.2);for(const c of[-1,0,1])part(b,ball,k*.52+c*.11,-.52,.86,.05,.04,.08,deep)}
 for(let i=0;i<16;i++){const a=i*2.4,r=.25+(i%5)*.1;part(b,ball,Math.sin(a)*r,.5-r*.3,Math.cos(a)*r-.12,.07,.06,.07,i%4?deep:mark)}
 part(b,ball,0,.08,.83,.46,.035,.04,red);tilt(part(b,tor,0,.44,.16,.16,.16,.16,mark),Math.PI/2-.3);
 g.userData={b,sac,aura:[1.1,.9,1],idle(t,open){sac.scale.set(.36+Math.sin(t*5)*.07,.24+Math.sin(t*5)*.06,.26+Math.sin(t*5)*.08);b.scale.y=1+Math.sin(t*5)*.04;const blink=Math.sin(t*2.1)>.95;lids.forEach(l=>l.position.y=blink?.57:.72);b.rotation.x=open?-.28:0}};return g}
function serpent(){const g=new THREE.Group(),N=22,seg=Array.from({length:N},(_,i)=>{const q=piv(g,0,-3,0),r=.36-i*.008;part(q,ball,0,0,0,r,r*.95,r);part(q,ball,0,0,r*.55,r*.7,r*.55,r*.55,deep,false);tilt(part(q,cone,0,0,-r*1.1,r*.24,r*.8,r*.12,i%3?deep:mark,false),-Math.PI/2);return q});
 const h=piv(g,0,-3,0);part(h,ball,0,.08,.14,.42,.24,.58);part(h,ball,0,.05,-.14,.56,.14,.34,deep);const jaw=piv(h,0,-.08,-.05);part(jaw,ball,0,-.08,.28,.34,.09,.44,deep);
 eyes(h,.25,.2,.42,.075,red);for(const k of[-1,1]){tilt(part(h,cone,k*.22,-.12,.6,.05,.34,.05,bone),Math.PI);part(jaw,cone,k*.18,.04,.62,.035,.18,.035,bone);tilt(part(h,cone,k*.3,.34,-.05,.09,.6,.09,bone),-.9,0,-k*.3)}part(h,box,0,.33,.2,.03,.02,.4,mark);
 g.userData={seg,h,jaw,aura:[1,3,1]};return g}
function bull(){const g=beast4({w:.48,len:.9,y:1.05,eye:red}),{h,b}=g.userData;part(b,ball,0,.42,.38,.46,.42,.5,deep);
 for(const k of[-1,1]){let p=piv(h,k*.3,.2,.05);p.rotation.z=-k*1.25;part(p,tube,0,.2,0,.11,.44,.11,bone);p=piv(p,0,.4,0);p.rotation.z=k*.85;p.rotation.x=.4;part(p,cone,0,.22,0,.085,.5,.085,bone);part(p,cone,0,.3,0,.14,.66,.14,halo_)}
 tilt(part(h,tor,0,-.12,.8,.13,.13,.13,bone),0);for(const k of[-1,1])part(b,ball,k*.42,.3,.34,.24,.3,.32);g.userData.aura=[1.1,1.6,1.6];return g}
function elephant(){const g=beast4({w:.95,len:1.3,y:1.8}),{h,jaw,b}=g.userData;const ears=[-1,1].map(k=>{const e=piv(h,k*.66,.18,.05);part(e,ball,k*.66,-.08,0,.82,1.02,.08,deep);part(e,ball,k*.66,-.08,.06,.6,.78,.04,body,false);tilt(part(e,tor,k*.66,-.08,.1,.62,.8,.6,mark),0);return e});
 for(const k of[-1,1]){let p=piv(h,k*.34,-.34,.66);p.rotation.x=1.9;part(p,tube,0,.3,0,.11,.66,.11,bone);p=piv(p,0,.6,0);p.rotation.x=.55;part(p,cone,0,.32,0,.085,.7,.085,bone)}
 h.children[1].visible=h.children[2].visible=false;const trunk=chain(h,0,-.18,.74,7,.3,.24);part(h,ball,0,.45,.45,.14,.14,.14,mark);part(h,ball,0,.45,.45,.34,.34,.2,halo_);tilt(part(b,tor,0,1.15,.1,.7,.7,.7,mark),Math.PI/2);
 g.userData.ears=ears;g.userData.trunk=trunk;g.userData.aura=[2,3,2.4];return g}
function deer(){const g=beast4({w:.25,len:.64,y:1.1}),{h,neck}=g.userData;neck.position.y=.34;neck.position.z=.5;part(neck,tube,0,-.14,-.05,.12,.52,.12).rotation.x=.5;
 for(const k of[-1,1]){let p=piv(h,k*.11,.16,-.02);p.rotation.z=-k*.55;for(let i=0;i<4;i++){part(p,tube,0,.16,0,.032-i*.004,.34,.032-i*.004,bone);part(p,tube,0,.16,0,.08,.34,.08,halo_);tilt(part(p,tube,k*.09,.27,.03,.016,.26,.016,bone),0,0,-k*1);p=piv(p,0,.32,0);p.rotation.z=k*(i%2?-.3:.35)}}
 const ring=part(h,tor,0,.52,-.14,.6,.6,.6,M_(0x7affc0,{fog:false}));const ring2=part(h,tor,0,.52,-.15,.74,.74,.3,halo_);g.userData.ring=ring;g.userData.ring2=ring2;return g}
function rabbit(){const g=new THREE.Group(),b=piv(g,0,0,0);part(b,ball,0,.17,-.02,.13,.14,.19,body,false);part(b,ball,0,.31,.14,.1,.095,.11,body,false);for(const k of[-1,1]){tilt(part(b,ball,k*.055,.52,.08,.03,.18,.035,body,false),-.25,0,-k*.15);part(b,ball,k*.055,.52,.1,.014,.13,.012,mark,false);part(b,ball,k*.05,.33,.235,.022,.016,.015,red,false);part(b,ball,k*.1,.07,.1,.04,.05,.12,deep,false)}part(b,ball,0,.22,-.22,.07,.07,.07,bone,false);g.userData={b};return g}
function giant(){const g=new THREE.Group(),b=piv(g,0,0,0);part(b,ball,0,3.25,0,1.3,1.35,.82);for(const k of[-1,1]){part(b,ball,k*.62,3.65,.42,.72,.56,.5,deep);part(b,ball,k*1.35,4.15,0,.78,.62,.7);for(let i=0;i<3;i++)tilt(part(b,cone,k*(1.25+i*.3),4.75-i*.18,-.1,.13,.9-i*.18,.13,bone),0,0,-k*(.35+i*.3))}
 part(b,ball,0,2.2,0,.82,.85,.6);for(let i=0;i<3;i++)for(const k of[-1,1])part(b,box,k*.3,2.55-i*.34,.66-i*.04,.42,.09,.1,mark);part(b,ball,0,1.5,0,.86,.5,.66,deep);
 const core=part(b,ball,0,3.2,.8,.26,.26,.16,red),corona=part(b,ball,0,3.2,.8,.7,.7,.3,halo_);
 const h=piv(b,0,4.75,.2);part(h,ball,0,0,0,.56,.62,.55);part(h,ball,0,-.02,.3,.5,.16,.3,deep);eyes(h,.22,.08,.52,.11,red);const jaw=piv(h,0,-.3,.1);part(jaw,ball,0,-.14,.2,.4,.17,.4,deep);for(let i=-3;i<=3;i++){tilt(part(jaw,cone,i*.09,.02,.54,.03,.16,.03,bone),0);tilt(part(h,cone,i*.09,-.24,.55,.03,.18,.03,bone),Math.PI)}
 for(const k of[-1,1]){let p=piv(h,k*.42,.4,0);p.rotation.z=-k*.95;part(p,tube,0,.35,0,.17,.72,.17,bone);p=piv(p,0,.68,0);p.rotation.z=k*.7;part(p,cone,0,.4,0,.13,.85,.13,bone)}
 for(let i=0;i<5;i++)tilt(part(b,cone,(i-2)*.45,4.35+Math.sin(i*2)*.2,-.72,.16,1.1,.16,deep),-.9);
 const arms=[-1,1].map(k=>{const s=piv(b,k*1.6,3.95,0);part(s,tube,0,-.7,0,.38,1.4,.38);const e=piv(s,0,-1.4,0);part(e,ball,0,0,0,.36,.36,.36,deep);part(e,tube,0,-.62,0,.48,1.24,.48);for(let i=0;i<3;i++)tilt(part(e,tor,0,-.28-i*.34,0,.5-i*.02,.5-i*.02,.5,mark),Math.PI/2);part(e,ball,0,-1.45,0,.66,.56,.66);for(const c of[-1,0,1])part(e,cone,c*.3,-1.55,.55,.11,.45,.11,bone).rotation.x=Math.PI/2;s.userData.e=e;return s});
 for(const k of[-1,1]){part(b,tube,k*.58,.9,0,.42,1.1,.42);part(b,tube,k*.64,.3,.08,.36,.62,.36,deep);part(b,ball,k*.66,.06,.3,.48,.18,.68)}
 g.userData={b,h,jaw,arms,core,corona,aura:[3,5,2]};return g}

// ---- чернильный дым: частицы поднимаются от зверей ----
const NP=420,ink=new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1,0),M_(0x5a38d8,{transparent:true,opacity:.8,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}),NP);ink.frustumCulled=false;scene.add(ink);
const P_=Array.from({length:NP},()=>({p:new V3,v:new V3,l:0,m:1,s:0})),o_=new THREE.Object3D();let pi_=0,inkLive=false;o_.scale.setScalar(0);o_.updateMatrix();for(let i=0;i<NP;i++)ink.setMatrixAt(i,o_.matrix);
function smoke(x,y,z,n,sx,sy,sz,up=1.6,s=.1){for(let i=0;i<n;i++){const q=P_[pi_++%NP];q.p.set(x+rnd(sx,-sx)*.5,y+rnd(sy,0),z+rnd(sz,-sz)*.5);q.v.set(rnd(.6,-.6),rnd(up*1.4,up*.4),rnd(.6,-.6));q.l=q.m=rnd(.8,.35);q.s=rnd(s,s*.4)}inkLive=true}
const inkTick=dt=>{if(!inkLive)return;inkLive=false;P_.forEach((q,i)=>{if(q.l<=0)return;q.l-=dt;q.p.addScaledVector(q.v,dt);const k=Math.max(0,q.l/q.m);if(q.l>0)inkLive=true;o_.position.copy(q.p);o_.rotation.set(q.l*7,q.l*5,0);o_.scale.set(q.s*k,q.s*k*2,q.s*k);o_.updateMatrix();ink.setMatrixAt(i,o_.matrix)});ink.instanceMatrix.needsUpdate=true};

// ---- общее поведение: поднимается из лужи тени, действует, тает ----
const live=[];
const near=(p,max=30,skip)=>{const o=S.order?.e;if(o&&o!==skip&&foes.includes(o)&&o.m.g.position.distanceTo(p)<Math.max(max,25))return o;let r=null,d=max;for(const e of foes){if(e===skip||e.k.fixed&&e.kind!=='core'&&!e.peer)continue;const q=e.m.g.position.distanceTo(p);if(q<d){d=q;r=e}}return r};
const around=(p,r)=>foes.filter(e=>!e.k.fixed&&Math.hypot(e.m.g.position.x-p.x,e.m.g.position.z-p.z)<r);
const dir2=(a_,b_)=>{const x=b_.x-a_.x,z=b_.z-a_.z,l=Math.hypot(x,z)||1;return new V3(x/l,0,z/l)};
const hit=(e,d,from,o={})=>{if(foes.includes(e))damage(e,d,{dir:dir2(from,e.m.g.position),summon:true,...o})};
const push=(e,from,f)=>{if(!e.k.big&&!e.k.fixed){const d=dir2(from,e.m.g.position);e.kb={x:d.x*f,z:d.z*f}}};
const off=new V3;const pillarG=new THREE.CylinderGeometry(1,1,1,18,1,true);
const inDom=()=>S.dom2?.k==='shadows';
function beastMake(g,x,z,life,tick,o={}){x+=off.x;z+=off.z;const r=o.r||1,pool=new THREE.Group();part(pool,disc,0,0,0,1,1,1,pud,false);
 const ring=part(pool,tor,0,.03,0,1.15,1.15,.3,mark,false);ring.rotation.x=Math.PI/2;const star=piv(pool,0,.02,0);for(let i=0;i<5;i++)part(star,box,0,0,0,1.9,.006,.025,mark,false).rotation.y=i*Math.PI/5;
 const pillar=part(pool,pillarG,0,2,0,.9,4,.9,halo_,false);
 pool.position.set(x,.06,z);scene.add(pool);g.position.set(x,0,z);g.scale.set(1,.01,1);scene.add(g);
 const q={g,pool,ring,star,pillar,t:0,life,tick,r,dom:o.dom,off:off.clone()};live.push(q);shock(a.set(x,.1,z),0x6a48ff,r*2.6,.45,true);burst(a.set(x,.3,z),10,0x1a0a40,4,.14);smoke(x,0,z,22,r*1.4,.4,r*1.4,4,.14);
 // не даём зверям копиться без конца
 if(live.length>24){const old=live.find(v=>v!==q&&v.life>v.t+.35);if(old)old.life=old.t+.35}return q}
const drop=q=>{const p=q.g.position,u=q.g.userData.aura||[1,1,1];smoke(p.x,p.y,p.z,18,u[0],u[1],u[2],2.2,.14);scene.remove(q.g);scene.remove(q.pool);const i=live.indexOf(q);if(i>=0)live.splice(i,1)};
const face=(g,d)=>g.rotation.y=Math.atan2(d.x,d.z);
const hp=()=>({x:pos.x,z:pos.z}),fwd=()=>{const t=near(pos,18);return t?dir2(pos,t.m.g.position):new V3(Math.sin(S.face||0),0,Math.cos(S.face||0))};
const at=(k=1.6,s=0)=>{const d=fwd();return new V3(pos.x+d.x*k+d.z*s,0,pos.z+d.z*k-d.x*s)};
// ---- десять зверей ----
const TEN=[
 ['Волки',k=>{for(const s of[-1,1]){const p=at(1,s*1.2),g=beast4({eye:s>0?red:eye});let cd=0,y=0;beastMake(g,p.x,p.z,6,(q,dt)=>{const e=near(g.position);if(!e){g.userData.run(q.t,.3);return}const d=dir2(g.position,e.m.g.position),l=g.position.distanceTo(e.m.g.position);face(g,d);
    if(l>1.4){g.position.x+=(d.x+q.off.z*.12)*11*dt;g.position.z+=(d.z-q.off.x*.12)*11*dt;g.userData.run(q.t)}else{g.userData.run(q.t,.25);if((cd-=dt)<0){cd=.5;y=1;hit(e,17*k,g.position,{melee:true});SFX.flesh()}}y=Math.max(0,y-dt*3.6);const j=Math.sin(y*3.14);g.position.y=j*.75;if(y>0)g.userData.bite(j)},{dom:k<1})}}],
 ['Ворон грозы',k=>{const g=bird(1.7),p=at(0,0);let cd=.6,dive=null;const ph=Math.random()*6;beastMake(g,p.x,p.z,7,(q,dt)=>{g.userData.flap(q.t,dive?.25:1);smoke(g.position.x,g.position.y,g.position.z,1,.8,.2,.8,.3,.09);if(dive){dive.t+=dt*3;const u=dive.t;g.position.lerpVectors(dive.from,dive.to,Math.sin(Math.min(1,u)*1.571));if(u>=1){const e=dive.e;bolt(new V3(dive.to.x,9,dive.to.z),dive.to,boltBlue,.14,.3,.5);shock(a.set(dive.to.x,.1,dive.to.z),0x9ac0ff,3,.3,true);hit(e,30*k,g.position);for(const o of around(dive.to,2.5))if(o!==e){hit(o,12*k,dive.to);o.stun=Math.max(o.stun||0,.6)}SFX.zap();dive=null}return}
    const an=q.t*2.6+ph,x=pos.x+Math.sin(an)*3.2,z=pos.z+Math.cos(an)*3.2;g.position.x+=(x-g.position.x)*Math.min(1,dt*5);g.position.z+=(z-g.position.z)*Math.min(1,dt*5);g.position.y+=(3.4-g.position.y)*Math.min(1,dt*4);g.rotation.set(0,an+1.571,.3);
    if((cd-=dt)<0){const e=near(g.position);if(e){cd=1.2;const to=center(e,new V3);dive={t:0,from:g.position.clone(),to,e};face(g,dir2(g.position,to))}}},{dom:k<1})}],
 ['Жаба',k=>{const g=toad(),p=at(1.8,1.2);let cd=.5,tn=null;const tongue=new THREE.Mesh(tube,red);tongue.visible=false;scene.add(tongue);const q_=beastMake(g,p.x,p.z,6,(q,dt)=>{g.userData.idle(q.t,!!tn);
    if(tn){tn.t+=dt;const e=tn.e,m=new V3(g.position.x,.55,g.position.z);if(!foes.includes(e)){tn=null;tongue.visible=false;return}const c=center(e,new V3),k_=Math.min(1,tn.t/.12);c.lerpVectors(m,c,k_);tongue.visible=true;tongue.position.copy(m).add(c).multiplyScalar(.5);const d=c.clone().sub(m),len=d.length();tongue.scale.set(.09,len,.09);tongue.quaternion.setFromUnitVectors(new V3(0,1,0),d.normalize());
     if(tn.t>.12&&!e.k.big){const v=dir2(e.m.g.position,g.position);if(e.m.g.position.distanceTo(g.position)>1.4){e.m.g.position.x+=v.x*16*dt;e.m.g.position.z+=v.z*16*dt}}e.stun=Math.max(e.stun||0,.4);if(tn.t>.6){hit(e,22*k,g.position);SFX.flesh();tn=null;tongue.visible=false}return}
    if((cd-=dt)<0){const e=near(g.position,13);if(e){cd=1.1;tn={t:0,e};face(g,dir2(g.position,e.m.g.position));SFX.slash()}}},{dom:k<1,r:1.3});q_.extra=tongue}],
 ['Великий змей',k=>{const used=[];const one=i=>{const e=near(pos,20,used[used.length-1])||near(pos,20);if(!e&&i)return;used.push(e);const p=e?e.m.g.position:at(5),g=serpent();let done=false;beastMake(g,p.x,p.z,1.9,(q,dt)=>{const u=clamp(q.t/.35,0,1),down=clamp((q.t-1.3)/.5,0,1),{seg,h}=g.userData,H=(sm01(u)-sm01(down))*4.6;
     seg.forEach((s,j)=>{const f=j/21,v=[Math.sin(f*7+q.t*6)*.5*f,H*f-.6,Math.cos(f*6+q.t*5)*.5*f];s.position.set(...v);s.rotation.y=Math.sin(f*5+q.t*4)*.5});const top=22/21;h.position.set(Math.sin(top*7+q.t*6)*.5,H*top-.55,Math.cos(top*6+q.t*5)*.5);const strike=sm01((q.t-.55)/.18)*(1-sm01((q.t-1)/.2));h.rotation.x=.15+strike*.75;h.position.z+=strike*.8;g.userData.jaw.rotation.x=sm01((q.t-.3)/.2)*.8*(1-sm01((q.t-.72)/.1));
     if(!done&&q.t>.18){done=true;shock(a.set(p.x,.1,p.z),0x6a48ff,4,.35,true);S.shake=Math.max(S.shake,.4);SFX.boom();for(const o of around(g.position,2.6)){hit(o,62*k,g.position,{crit:true});o.stun=Math.max(o.stun||0,1.4);if(!o.k.big)o.toss=.7}}},{r:1.2,dom:k<1})};one(0);setTimeout(()=>{if(S.mode==='play'&&live.length)one(1)},350)}],
 ['Буйвол',k=>{const d=fwd(),g=bull(),done=new Set();beastMake(g,pos.x-d.x*1.5,pos.z-d.z*1.5,1.7,(q,dt)=>{face(g,d);if(q.t<.3){g.userData.h.rotation.x=.55;g.userData.legs[0].rotation.x=Math.sin(q.t*40)*.6;smoke(g.position.x+d.x*1.6,1,g.position.z+d.z*1.6,2,.3,.2,.3,.8,.14);return}g.position.x+=d.x*19*dt;g.position.z+=d.z*19*dt;g.userData.run(q.t*1.3);g.userData.h.rotation.x=.55;smoke(g.position.x+d.x*1.6,1,g.position.z+d.z*1.6,2,.5,.3,.5,1,.16);if(Math.random()<dt*30)burst(a.set(g.position.x,.2,g.position.z),4,0x2a1c40,5,.16);S.shake=Math.max(S.shake,.18);
    for(const e of around(g.position,2))if(!done.has(e)){done.add(e);hit(e,75*k,g.position,{crit:true});push(e,g.position,13);SFX.boom()}},{r:1.6,dom:k<1})}],
 ['Слон',k=>{const t=near(pos,20),p=t?t.m.g.position:at(6),g=elephant();let done=false;const q_=beastMake(g,p.x,p.z,2.6,(q,dt)=>{const u=clamp((q.t-.15)/.5,0,1);g.position.y=14*(1-u*u);face(g,dir2(g.position,pos));const{trunk,ears}=g.userData,up=sm01((q.t-.75)/.35)*(1-sm01((q.t-1.8)/.3));trunk.forEach((j,i)=>j.rotation.x=(i?-.14:.25)-up*(i?.34:1.2)+Math.sin(q.t*4-i*.6)*.07);ears.forEach((e,i)=>e.rotation.y=(i?1:-1)*(Math.sin(q.t*5)*.3+up*.4));g.userData.h.rotation.x=-up*.3;g.userData.jaw.rotation.x=up*.5;g.scale.setScalar(q.t<2.2?1:Math.max(.01,(2.6-q.t)/.4));
    if(!done&&u>=1){done=true;for(let i=0;i<3;i++)shock(a.set(g.position.x,.1+i*.06,g.position.z),i===1?0x6a48ff:0xbfd8ff,5+i*3,.35+i*.12,true);burst(a.set(g.position.x,.6,g.position.z),50,0x7a90ff,11,.16);S.shake=1.3;SFX.boom();buzz([80,40,160]);for(const e of around(g.position,6)){hit(e,95*k,g.position,{crit:true});push(e,g.position,10);e.stun=Math.max(e.stun||0,1.2)}}},{r:2.4,dom:k<1});q_.noScale=true}],
 ['Стая зайцев',k=>{const g=new THREE.Group(),p=hp(),R_=Array.from({length:18},(_,i)=>{const r=rabbit();g.add(r);Object.assign(r.userData,{an:i*.349+rnd(.3),v:rnd(7,3),ph:rnd(6)});return r});let cd=0;beastMake(g,p.x,p.z,3.5,(q,dt)=>{for(const r of R_){const u=r.userData,d=Math.min(8,q.t*u.v),an=u.an+q.t*.9;const hop=Math.sin(q.t*11+u.ph),y=Math.abs(hop);r.position.set(Math.sin(an)*d,y*.75,Math.cos(an)*d);r.rotation.y=an+.9;r.userData.b.rotation.x=hop*.35;r.userData.b.scale.set(1,y<.3?.72:1.1,1)}
    if((cd-=dt)<0){cd=.45;for(const e of around(g.position,8.5)){e.stun=Math.max(e.stun||0,.8);hit(e,5*k,g.position)}}},{dom:k<1})}],
 ['Белый олень',k=>{const p=at(-.2,1.7),g=deer();let cd=0;beastMake(g,p.x,p.z,6,(q,dt)=>{const x=pos.x+1.6+q.off.x,z=pos.z-.6+q.off.z,d=Math.hypot(x-g.position.x,z-g.position.z);face(g,dir2(g.position,pos));if(d>2){const v=dir2(g.position,{x,z});g.position.x+=v.x*7*dt;g.position.z+=v.z*7*dt;g.userData.run(q.t,.8)}else g.userData.run(q.t,0);
    heal(st.max*.035*dt*k);g.userData.ring.rotation.z+=dt*1.5;g.userData.ring2.scale.setScalar(.74+Math.sin(q.t*5)*.08);smoke(g.position.x,1.2,g.position.z,1,1,.8,1,1.4,.07);if((cd-=dt)<0){cd=.9;shock(a.set(pos.x,.1,pos.z),0x7affc0,2.6,.6,true);burst(a.set(pos.x,.9,pos.z),12,0x9affd0,2.5,.08)}},{r:1.3,dom:k<1})}],
 ['Нетопыри',k=>{const g=new THREE.Group(),p=hp(),B_=Array.from({length:10},()=>{const b_=bird(.42);g.add(b_);b_.userData.ph=rnd(6);b_.userData.r=rnd(1.4,.5);return b_});let cd=0,c=new V3(p.x,1.6,p.z);const q_=beastMake(g,0,0,5.5,(q,dt)=>{const e=near(c,30),to=e?center(e,a):b.set(pos.x,2,pos.z);c.x+=clamp(to.x-c.x,-9*dt,9*dt);c.z+=clamp(to.z-c.z,-9*dt,9*dt);
    B_.forEach((m,i)=>{const u=m.userData,an=q.t*(5+i%3)+u.ph;m.position.set(c.x+Math.sin(an)*u.r,1.4+Math.sin(an*1.7)*.7,c.z+Math.cos(an)*u.r);m.rotation.y=an+1.571;u.flap(q.t+i)});
    if((cd-=dt)<0){cd=.4;for(const o of around(c,2.2))hit(o,9*k,c)}},{dom:k<1});q_.pool.visible=false}],
 ['Теневой колосс',k=>{const d=fwd(),g=giant(),sp=at(6.5,2.4);g.scale.setScalar(.85);let n=0;const q_=beastMake(g,sp.x,sp.z,3.8,(q,dt)=>{face(g,d);const{arms,b:bd,h,jaw,core,corona}=g.userData,roar=sm01((q.t-.3)/.25)*(1-sm01((q.t-.9)/.2));h.rotation.x=-roar*.5;jaw.rotation.x=roar*.7+.08;core.scale.setScalar(.26+Math.sin(q.t*9)*.05);corona.scale.setScalar(.7+Math.sin(q.t*9)*.2);arms.forEach((s,i)=>{s.rotation.z=(i?1:-1)*(.12+roar*.5);s.userData.e.rotation.x=-.35+Math.sin(q.t*3+i)*.1});if(roar>.9&&!g.userData.roared){g.userData.roared=1;SFX.roar?.();shock(a.set(g.position.x,.2,g.position.z),0x6a48ff,9,.5,true);S.shake=.5}swing=(from,i)=>{const u=q.t-from;return u<0?0:u<.45?-2.9*sm01(u/.45):u<.58?lerp(-2.9,-.5,(u-.45)/.13):-.5*(1-clamp((u-.58)/.5,0,1))};
    arms[0].rotation.x=swing(.6,0)+(q.t>2?swing(2,0):0);arms[1].rotation.x=swing(1.3,1)+(q.t>2?swing(2,1):0);bd.rotation.x=(q.t>2.45&&q.t<2.9)?.35:0;
    const slam=(when,side,dmg,r)=>{if(q.t>=when){n++;const c=new V3(g.position.x+d.x*2.4+d.z*side,.1,g.position.z+d.z*2.4-d.x*side);shock(c,0xffffff,r*1.6,.35,true);shock(a.copy(c).setY(.2),0x6a48ff,r*2.2,.5,true);burst(c,34,0x1a1030,10,.2);S.shake=1.2;SFX.boom();buzz([50,30,110]);for(const e of around(c,r)){hit(e,dmg*k,g.position,{crit:true});push(e,c,9);e.stun=Math.max(e.stun||0,1)}}};
    if(n===0)slam(1.15,-1.6,55,3.6);else if(n===1)slam(1.85,1.6,55,3.6);else if(n===2)slam(2.55,0,85,5.5)},{r:3,dom:k<1});q_.sc=.85}]];

let turn=0,clock=0;
// в своём саду звери приходят парами
const summon=(i,k=1,n=1)=>{const big=i===5||i===9?3.2:i===4?2.2:1.6,y=S.yaw||0;for(let j=0;j<n;j++){off.set(0,0,0);if(n>1)off.set(Math.cos(y),0,-Math.sin(y)).multiplyScalar((j?-1:1)*big);TEN[i][1](k)}off.set(0,0,0)};
window.SHADOWS={TEN,summon,live,inDom,label:null,cast:null,kit:{beastMake,hit,near,around,at,fwd,hp,face,dir2,push,smoke,part,eyes},models:{beast4,bird,toad,serpent,bull,elephant,deer,rabbit,giant}};
const tick=(dt)=>{clock+=dt;rim.color.setHSL(.71,.95,.56+Math.sin(clock*6)*.1);halo_.opacity=.3+Math.sin(clock*9)*.07;
 for(const q of[...live]){q.t+=dt;q.tick(q,dt);const inK=sm01(q.t/.32),over=1+Math.sin(clamp(q.t/.5,0,1)*3.14)*.14,out=sm01((q.life-q.t)/.35);if(!q.noScale){const s=q.sc||1;q.g.scale.set(s*(1+(1-inK)*.25),Math.max(.01,inK*out*over*s),s*(1+(1-inK)*.25))}
  q.pool.scale.set(Math.max(.01,q.r*sm01(q.t/.2)*out),1,Math.max(.01,q.r*sm01(q.t/.2)*out));q.pool.position.x=q.g.position.x||q.pool.position.x;q.pool.position.z=q.g.position.z||q.pool.position.z;q.ring.rotation.z+=dt*2.5;q.star.rotation.y-=dt*1.8;
  const pk=1-sm01(q.t/.45);q.pillar.visible=pk>0;q.pillar.scale.set(.9*pk,4*(1.4-pk*.4),.9*pk);
  const u=q.g.userData.aura;if(u&&Math.random()<dt*22){const p=q.g.position;smoke(p.x,p.y,p.z,1,u[0],u[1],u[2],1.1,.1)}
  if(q.t>=q.life){if(q.extra)scene.remove(q.extra);drop(q)}}
 inkTick(dt);
 for(const e of foes)if(e.toss>0){e.toss-=dt;e.m.g.position.y=Math.max(0,Math.sin((1-e.toss/.7)*3.14)*2.2);if(e.toss<=0)e.m.g.position.y=0}};
const updPrev=update;update=function(dt){updPrev(dt);if(S.mode==='play'&&!S.fin&&!S.pick)tick(S.stop>0?dt*.3:dt)};
const clearAll=()=>{for(const q of[...live]){if(q.extra)scene.remove(q.extra);drop(q)}};
const clearPrev=resetCombat;resetCombat=function(){clearAll();turn=0;for(const q of P_)q.l=0;inkLive=true;inkTick(0);clearPrev()};

// ---- кнопка ----
AB.ten={n:'Тени',cd:7,d:'«Десять теней»: нажмите — зовёт тень за часть здоровья, удерживайте — колесо выбора'};meta.ab.ten=1;
BTN.push('ten');MOVABLE.push('ab-ten');
const btn=document.createElement('button');btn.id='ab-ten';btn.className='ab';btn.innerHTML='<i></i><svg viewBox="0 0 24 24"><path d="M3 4l5 4h8l5-4-2 9-4 7h-6l-4-7z"/><path d="M8.5 12l2 1M15.5 12l-2 1"/></svg><span></span><em></em>';$('hud').append(btn);window.SHADOWS.btn=btn;
const label=()=>btn.querySelector('span').textContent=window.SHADOWS?.label?.()||'Волки';label();
const useBase=useAb;useAb=function(id){if(id!=='ten'){useBase(id);return}if(S.mode!=='play'||S.castT>0||S.fin)return;audio();if(S.tired>0){say('Вы выдохлись — подождите',700);return}if(S.cds.ten>0)return;
 window.SHADOWS.cast();label()};
const hudPrev=hudCombat;hudCombat=function(){meta.ab.ten=1;hudPrev();btn.classList.toggle('twin',!!inDom())};

// ---- территория «Бездна десяти теней» ----
const bm=(c,o={})=>new THREE.MeshBasicMaterial({color:c,fog:false,...o});
TH.shadows={c:[0x1c1440,0x03020a,0xc8c0ff,0x0a0718,0x7a58ff],d:.024};
DOMAIN.add('shadows',{n:'Бездна десяти теней',d:'Перезарядка теней 2 секунды, и звери приходят по двое',c:'#7a58ff',sign:[[-.05,.46,.44],[.05,.56,.44]],hd:.2,f:'Парад теней'},{
 init(d){S.cds.ten=Math.min(S.cds.ten||0,2);d.eyes=Array.from({length:26},()=>{const g=new THREE.Group(),an=rnd(6.3),r=rnd(15,8);eyes(g,.16,0,0,.08,Math.random()<.5?eye:red);g.position.set(Math.sin(an)*r,rnd(5,.6),Math.cos(an)*r);g.rotation.y=an+Math.PI;g.userData.ph=rnd(6);d.extra.add(g);return g});
   d.rings=[0,1,2,3].map(i=>{const m=new THREE.Mesh(new THREE.TorusGeometry(1,.012,6,60).rotateX(Math.PI/2),bm(0x7a58ff));m.position.y=.12;d.extra.add(m);return m})},
 tick(d,dt){d.eyes.forEach(g=>g.scale.y=Math.sin(d.t*1.7+g.userData.ph)>.9?.1:1);d.rings.forEach((m,i)=>{const k=(d.t*.25+i/4)%1;m.scale.setScalar(.5+k*14)});
  for(const e of around(d.root.position,15))if(!e.k.big&&!(e.toss>0)){e.m.g.position.y=-.34;if((e.bog=(e.bog||rnd(2))-dt)<0){e.bog=2.2;e.stun=Math.max(e.stun||0,.8)}}
  if(S.cds.ten>2)S.cds.ten=2},
 final(d){const c=d.root.position;(window.SHADOWS.alive?.()||[0]).forEach((i,n)=>setTimeout(()=>{if(S.mode==='play'&&S.dom2)summon(i,.55)},n*110));setTimeout(()=>{if(S.mode!=='play')return;shock(a.set(c.x,.2,c.z),0xffffff,30,.7,true);shock(a.set(c.x,.3,c.z),0x7a58ff,24,.9,true);S.shake=1.5;SFX.boom();for(const e of around(c,15))hit(e,60,c,{black:true})},1200)},
 end(){for(const e of foes)e.m.g.position.y=0;for(const q of[...live])if(q.dom)q.life=Math.min(q.life,q.t+.35)}},
 (x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);[[0,'#010006'],[.35,'#0e0830'],[.52,'#3a2890'],[.57,'#05030e']].forEach(([p,c])=>g.addColorStop(p,c));x.fillStyle=g;x.fillRect(0,0,w,h);
  x.fillStyle='#e8e2ff';x.shadowColor='#9a80ff';x.shadowBlur=50;x.beginPath();x.arc(w*.5,h*.22,62,0,7);x.fill();x.shadowBlur=0;x.fillStyle='#0e0830';x.beginPath();x.arc(w*.5+24,h*.2,56,0,7);x.fill();
  x.fillStyle='#04020a';for(let i=0;i<26;i++){const px=i*w/26,t=h*rnd(.5,.34);x.beginPath();x.moveTo(px-30,h*.57);x.quadraticCurveTo(px+rnd(30,-30),t+40,px+rnd(40,-40),t);x.quadraticCurveTo(px+rnd(20,-20),t+50,px+30,h*.57);x.fill()}
  for(let i=0;i<60;i++){const px=rnd(w),py=rnd(h*.52,h*.36);x.fillStyle=i%2?'#ff3050':'#ffffff';x.fillRect(px,py,4,2);x.fillRect(px+10,py,4,2)}},
 x=>{x.fillStyle='#05020e';x.fillRect(0,0,512,512);for(let r=14;r<270;r+=19){x.strokeStyle=`rgba(120,88,255,${r%38?.14:.38})`;x.lineWidth=rnd(4,1);x.beginPath();for(let i=0;i<=40;i++){const an=i/40*6.2832,k=r+Math.sin(an*7+r)*5;x[i?'lineTo':'moveTo'](256+Math.cos(an)*k,256+Math.sin(an)*k)}x.stroke()}
  x.fillStyle='#000';for(let i=0;i<40;i++){x.beginPath();x.ellipse(rnd(512),rnd(512),rnd(40,8),rnd(20,4),rnd(6),0,7);x.fill()}});

// раскрытие: лужа тени расползается, в ней открываются глаза, из неё встают звери
const O=DOMAIN.op;
O.SC.shadows={init(o){const add=m=>{O.root.add(m);return m};o.sea=add(new THREE.Mesh(disc,pud));o.sea.position.y=.1;o.rings=[0,1,2].map(()=>{const m=add(new THREE.Mesh(new THREE.TorusGeometry(1,.015,6,64).rotateX(Math.PI/2),bm(0x7a58ff)));m.position.y=.14;return m});
  const make=[()=>beast4({}),()=>bird(1.6),toad,serpent,bull,elephant,deer,()=>beast4({w:.34,len:.7,eye:red}),()=>bird(.9),giant];
  o.z=make.map((f,i)=>{const g=add(f()),an=S.cast0+Math.PI+(i-4.5)*.56,r=i===9?9:i===5?8:5.5+(i%2)*1.2;g.position.set(Math.sin(an)*r,-7,Math.cos(an)*r);g.rotation.y=an+Math.PI;
   if(i===3){const{seg,h}=g.userData;seg.forEach((s,j)=>s.position.set(Math.sin(j*.5)*.5,j*.24,0));h.position.set(Math.sin(7.3)*.5,3.5,0)}return g})},
 tick(o,u,dt){inkTick(dt);o.sea.scale.setScalar(.3+sm01(u*1.8)*15);o.rings.forEach((m,i)=>{const k=(u*2.2+i/3)%1;m.scale.setScalar(.3+k*13)});
  o.z.forEach((g,i)=>{const at=.18+i*.055,k=sm01((u-at)/.2),base=i===1||i===8?2.6+i*.1:0;g.position.y=-6+(6+base)*k;if(g.userData.flap)g.userData.flap(u*5+i);
   if(k>0&&Math.random()<dt*14){const u_=g.userData.aura||[1,1,1];smoke(g.position.x,Math.max(0,g.position.y),g.position.z,2,u_[0],u_[1],u_[2],1.4,.13)}if(k>0&&!g.userData.up){g.userData.up=1;burst(O.P(g.position.x,.2,g.position.z),10,0x2a1870,5,.16);shock(O.P(g.position.x,.15,g.position.z),0x6a48ff,3,.4,true);S.shake=Math.max(S.shake,.3);SFX.drip?.()}});
  if(u>.78&&!o.boom){o.boom=true;O.thud(O.P(0,.15,0),0x7a58ff,22);SFX.gong();buzz([80,40,200])}},
 cam(u){O.view(.55-u*1.1,3.6+u*3.4,.7+u*1.8,1.5+u*.6,52+u*16,Math.sin(u*3.14)*.12)}};
})();
