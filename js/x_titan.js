// Колосс: не стоит на месте, а сам ходит за врагами, прыгает, бьёт кулаками, лучом и рёвом.
(()=>{
const SH=window.SHADOWS,{TEN,kit,models}=SH,{beastMake,hit,near,around,at,face,dir2,push}=kit;
const sm=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
const beamG=new THREE.CylinderGeometry(1,1,1,8,1,true).rotateX(Math.PI/2).translate(0,0,.5);
const glowM=(c,o)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});
const BM=glowM(0x7a40ff,.6),BC=glowM(0xf0e8ff,.95),P=new V3,T=new V3,D=new V3,Q=new V3;
// толпа: кто из врагов стоит гуще всего
const crowd=p=>{let best=null,score=0;for(const e of foes){if(e.k.fixed)continue;const q=e.m.g.position;if(q.distanceTo(p)>24)continue;let n=e.k.big?3:0;for(const o of foes)if(o.m.g.position.distanceTo(q)<5)n++;if(n>score){score=n;best=e}}return best};
function blow(c,r,dmg,from,k,big){shock(a.set(c.x,.1,c.z),0xffffff,r*1.5,.3,true);shock(a.set(c.x,.2,c.z),0x6a48ff,r*2.1,.5,true);burst(a.set(c.x,.3,c.z),big?48:26,0x1a1030,big?12:9,.2);
 S.shake=Math.max(S.shake,big?1.4:.8);SFX.boom();buzz(big?[60,30,120]:[30,20,50]);for(const e of around(c,r)){hit(e,dmg*k,from,{melee:true});push(e,c,big?12:7);e.stun=Math.max(e.stun||0,big?1.4:.6);if(big&&!e.k.big&&!e.k.fixed)e.toss=.7}}
TEN[9][1]=k=>{const g=models.giant(),sp=at(5,2.4),beam=new THREE.Group();
 for(const[m,w]of[[BM,.55],[BC,.18]]){const o=new THREE.Mesh(beamG,m);o.scale.set(w,w,1);o.userData.noflash=true;o.frustumCulled=false;beam.add(o)}beam.visible=false;scene.add(beam);
 let move='walk',mt=0,hand=0,did=false,beamCd=1.8,roarCd=3.2,leapCd=.6,step=0,tickD=0,end=false;const from=new V3,to=new V3,dir=new V3(0,0,1);
 let y0=0;const go=m=>{y0=g.position.y;move=m;mt=0;did=false;beam.visible=false};
 const q_=beastMake(g,sp.x,sp.z,6,(q,dt)=>{const{arms,b,h,jaw,core,corona}=g.userData,p=g.position;mt+=dt;beamCd-=dt;roarCd-=dt;leapCd-=dt;
  core.scale.setScalar(.26+Math.sin(q.t*9)*.05);corona.scale.setScalar(.7+Math.sin(q.t*9)*.2);
  if(!end&&q.life-q.t<.95){end=true;go('end')}
  const e=near(p,26),d=e?Math.hypot(e.m.g.position.x-p.x,e.m.g.position.z-p.z):99;
  if(move!=='leap'&&e){const v=dir2(p,e.m.g.position);dir.lerp(v,Math.min(1,dt*8)).normalize();face(g,dir)}
  let ax0=Math.sin(q.t*7)*.45,ax1=-ax0,az=.15,lean=0,head=0,mouth=.08;
  if(move==='walk'){
   if(q.t<.5){}else if(e&&beamCd<0&&d<18){go('beam');beamCd=4}
   else if(e&&roarCd<0&&around(p,9).length>=3){go('roar');roarCd=5}
   else if(e&&(leapCd<0||d>13)){const c=crowd(p)||e;from.copy(p);to.copy(c.m.g.position);to.y=0;const v=dir2(from,to);dir.copy(v);face(g,v);to.addScaledVector(v,-1.4);leapCd=2.4;go('leap')}
   else if(e&&d<4+e.k.r){hand^=1;go('punch')}
   else{let tx,tz,stop;if(e){tx=e.m.g.position.x;tz=e.m.g.position.z;stop=2.6+e.k.r}else{tx=pos.x+Math.cos(S.yaw)*3.6;tz=pos.z-Math.sin(S.yaw)*3.6;stop=1;const v=Math.hypot(tx-p.x,tz-p.z)>stop?D.set(tx-p.x,0,tz-p.z).normalize():D.set(Math.sin(S.face),0,Math.cos(S.face));dir.lerp(v,Math.min(1,dt*8)).normalize();face(g,dir)}
    const l=Math.hypot(tx-p.x,tz-p.z);if(l>stop){const s=Math.min(l-stop,dt*(l>10?11:6.5));p.x+=(tx-p.x)/l*s;p.z+=(tz-p.z)/l*s;lean=.18;
      if((step-=dt)<0){step=.34;shock(a.set(p.x,.08,p.z),0x6a48ff,2.6,.3,true);burst(a.set(p.x,.2,p.z),8,0x100820,4,.16);S.shake=Math.max(S.shake,.16)}}}
   p.y=Math.abs(Math.sin(q.t*9))*.18}
  else if(move==='punch'){const u=mt/.6,w=u<.45?-2.7*sm(u/.45):u<.6?lerp(-2.7,.15,(u-.45)/.15):.15*(1-sm((u-.6)/.4));if(hand)ax1=w;else ax0=w;lean=u>.45?.4:-.15;if(u>.42&&u<.62){p.x+=dir.x*7*dt;p.z+=dir.z*7*dt}p.y=0;
   if(!did&&u>.6){did=true;P.copy(p).addScaledVector(dir,2.8);blow(P,4.2,95,p,k)}if(u>=1)go('walk')}
  else if(move==='leap'){const u=Math.min(1,mt/.75);p.x=lerp(from.x,to.x,u);p.z=lerp(from.z,to.z,u);p.y=Math.sin(u*Math.PI)*6.5;ax0=ax1=-2.9*sm(u*1.6)+(u>.75?3.1*sm((u-.75)/.25):0);az=.4;lean=u>.6?.45:-.2;
   if(u>=1){p.y=0;P.copy(p).addScaledVector(dir,1.4);blow(P,7,180,p,k,true);go('walk')}}
  else if(move==='beam'){p.y=0;const u=mt/1.2,open_=sm(u/.2);head=-.15;mouth=.7*open_;ax0=ax1=-.5;az=.15+.6*open_;
   if(u>.22){if(!did){did=true;SFX.flash();S.shake=Math.max(S.shake,.6)}
    const base=g.rotation.y,an=base+lerp(-.75,.75,sm((u-.22)/.72));P.set(p.x+Math.sin(base)*.8,p.y+2.7*g.scale.y,p.z+Math.cos(base)*.8);
    T.set(p.x+Math.sin(an)*15,.2,p.z+Math.cos(an)*15);D.copy(T).sub(P);const len=D.length();beam.visible=true;beam.position.copy(P);beam.lookAt(T);beam.scale.set(1+Math.sin(q.t*40)*.2,1+Math.sin(q.t*40)*.2,len);
    burst(T,3,0xb090ff,5,.12);
    if((tickD-=dt)<=0){tickD=.14;shock(a.set(T.x,.1,T.z),0x7a40ff,2.4,.25,true);const fx=Math.sin(an),fz=Math.cos(an);for(const o of[...foes]){if(o.k.fixed&&o.kind!=='core')continue;const c=o.m.g.position,x=c.x-p.x,z=c.z-p.z,al=x*fx+z*fz;if(al<0||al>15.5||Math.abs(x*fz-z*fx)>1.2+o.k.r)continue;hit(o,32*k,p,{black:true});burst(center(o,Q),4,0xd0b8ff,4,.09)}}}
   if(u>=1){beam.visible=false;go('walk')}}
  else if(move==='roar'){p.y=0;const u=mt/.9,r=sm(u/.3)*(1-sm((u-.75)/.25));head=-.55*r;mouth=.75*r;az=.15+.8*r;ax0=ax1=-.3*r;
   if(!did&&u>.3){did=true;SFX.roar?.();SFX.gong();S.shake=1.1;buzz([90,40,90]);for(let i=0;i<3;i++)shock(a.set(p.x,.1+i*.1,p.z),i===1?0xffffff:0x6a48ff,7+i*4,.45+i*.1,true);for(const o of around(p,11)){o.stun=Math.max(o.stun||0,o.k.big?.5:2);hit(o,45*k,p)}}if(u>=1)go('walk')}
  else{const u=Math.min(1,mt/.8);ax0=ax1=u<.6?-3*sm(u/.6):lerp(-3,.2,(u-.6)/.15>1?1:(u-.6)/.15);lean=u>.6?.5:-.25;p.y=u<.6?lerp(y0,2.5,sm(u/.6)):2.5*(1-sm((u-.6)/.15));
   if(!did&&u>.75){did=true;blow(p,9,260,p,k,true)}}
  arms.forEach((s,i)=>{const x=i?ax1:ax0;s.rotation.x+=(x-s.rotation.x)*Math.min(1,dt*22);s.rotation.z=(i?1:-1)*az;s.userData.e.rotation.x=-.35+x*.12});
  b.rotation.x+=(lean-b.rotation.x)*Math.min(1,dt*12);h.rotation.x=head;jaw.rotation.x=mouth  // не выходим за края уровня и не проваливаемся на этажах
  p.x=clamp(p.x,-L.x,L.x);p.z=clamp(p.z,L.z0,L.z1)},{r:3,dom:k<1});
 q_.sc=.9;q_.extra=beam};
})();
