// Ясный финал ближних добиваний (жертва на коленях → замах → удар вплотную, вид сбоку)
// и отдельные добивания со спины.
(()=>{
const{KINDS,cut,hit,chest,side,fwd,lethal,impact,posing,P}=FIN,{aim,plant,S_}=FIN3,H=Math.PI/2;
const MELEE=['knife','katana','axe'],kindW=K=>K.gun?null:K.wp||'knife';
const g1={g:1},calmAt=T=>[P(T+.6,{w:[-.34,.24,.32],r:[.1,-.2,0],t:[.08,-.15,0]}),P(T+.85,{w:[-.45,.12,.18],r:[.9,-.6,0],t:[0,-.2,0]}),P(T+1.3,{w:[-.42,.05,.12],r:[1,-.35,0],l:[-.1,0,.12,0],h:.5})];
// позы удара: замах (держим, чтобы было видно), удар, задержка в теле
const STRIKE={
 axe:(a,T)=>[P(a,{...g1,w:[-.3,.4,.2],r:[-.8,0,0]}),P(T-.3,{...g1,w:[-.08,.92,0],r:[-2.6,0,0],t:[-.38,0,0],y:-.02,l:[-.25,0,.3,0]}),P(T-.1,{...g1,w:[-.08,.96,-.04],r:[-2.75,0,0],t:[-.42,0,0],y:-.02,l:[-.25,0,.3,0]}),P(T,{...g1,w:[-.05,.36,.56],r:[.5,0,0],t:[.5,0,0],y:-.26,l:[-.35,0,.45,0]}),P(T+.35,{...g1,w:[-.05,.3,.55],r:[.7,0,0],t:[.55,0,0],y:-.3,l:[-.35,0,.45,0]})],
 katana:(a,T)=>[P(a,{...g1,w:[-.3,.3,.3],r:[-.4,-.8,-1]}),P(T-.3,{...g1,w:[-.44,.66,.14],r:[-.3,-1.8,-1.4],t:[0,-.75,0],y:-.1,l:[-.3,0,.35,0]}),P(T-.1,{...g1,w:[-.46,.68,.12],r:[-.3,-1.9,-1.4],t:[0,-.85,0],y:-.12,l:[-.3,0,.35,0]}),P(T,{...g1,w:[-.05,.42,.58],r:[.1,0,-1.4],t:[.2,.1,0],y:-.18,l:[-.35,0,.45,0]}),P(T+.14,{...g1,w:[.24,.32,.34],r:[.2,1.6,-1.4],t:[.24,.75,0],y:-.2,l:[-.35,0,.45,0]}),P(T+.35,{...g1,w:[.26,.3,.3],r:[.25,1.7,-1.4],t:[.22,.7,0],y:-.2,l:[-.35,0,.45,0]})],
 knife:(a,T)=>[P(a,{w:[-.3,.4,.3],o:[.1,.4,.45]}),P(T-.3,{w:[-.34,.84,.18],r:[-1.6,0,0],o:[.1,.5,.52],t:[-.2,-.3,0],y:-.06,l:[-.3,0,.3,0]}),P(T-.1,{w:[-.36,.88,.14],r:[-1.75,0,0],o:[.1,.5,.52],t:[-.26,-.35,0],y:-.06,l:[-.3,0,.3,0]}),P(T,{w:[-.06,.46,.54],r:[1.5,0,0],o:[.12,.42,.5],t:[.4,.15,0],y:-.22,l:[-.35,0,.4,0]}),P(T+.36,{w:[-.06,.46,.54],r:[1.6,0,0],o:[.12,.4,.5],t:[.44,.18,0],y:-.25,l:[-.35,0,.4,0]})]};
// точки на самом теле: шея и макушка склонённой головы
const hp=new V3,neck=(f,v)=>{const j=f.e.m.j;(j.chest||j.hips).getWorldPosition(v);v.y+=.2;j.head.getWorldPosition(hp);hp.y+=.04;return v.lerp(hp,.55)},
 skull=(f,v)=>{f.e.m.j.head.getWorldPosition(v);v.y+=.08;return v};
const HITS={axe:T=>[S_(T,{p:skull,d:[0,-.75,.66],s:[0,-1],L:.58,in:.1,hold:.3,out:.2})],katana:T=>[S_(T,{p:neck,d:[.45,-.1,.88],s:[1,0],L:.72,in:.09,hold:.08,out:.14})],knife:T=>[S_(T,{p:neck,d:[0,-.72,.7],L:.49,in:.1,hold:.36,out:.16})]};
// клинок вошёл: кровь и пауза, жертва ещё на месте; падает, когда его выдёргивают
const PULL={knife:.34,axe:.28,katana:.07};
const DIST={knife:.82,katana:1.12,axe:1.08};
function stab(f,w){const e=f.e,c=(w==='axe'?skull:neck)(f,new V3);impact(.07);f.freeze=.12;S.shake=.45;
 GORE.spray(c,fwd(f).multiplyScalar(-1),22,4);GORE.spray(c,new V3(0,1,0),14,4);f.react.k=1;f.react.x=1;f.react.weak=1;buzz([50,30,90]);SFX.flesh();SFX.crunch?.(1.2);
 if(w==='knife')SFX.slice?.(1.2);else if(w==='axe')SFX.thud?.(1.4)}
// жертва падает
function blow(f,w){const e=f.e,c=neck(f,new V3);impact(.05);
 const dir=w==='katana'?side(f,1).multiplyScalar(.8).addScaledVector(fwd(f),.6):fwd(f);
 if(w==='katana'){cut(f,.08,3.6);SFX.slice?.(1.6)}else if(w==='axe')cut(f,1.57,3.2);
 if(w!=='knife')rip(e,'head',side(f,w==='axe'?.4:1));
 GORE.spray(c,dir,w==='knife'?34:48,w==='knife'?5:7);GORE.spray(c,new V3(0,1,0),18,4);
 const g=e.m.g.position;for(let i=0;i<8;i++)GORE.splat(g.x+dir.x*i*.3+rnd(.3,-.3),0,g.z+dir.z*i*.3+rnd(.3,-.3),.3,1-i*.08,Math.atan2(dir.x,dir.z));
 lethal(f,w);
 e.kb={x:dir.x*4,z:dir.z*4};puddle(g,1.7)}
const bow=(f,k)=>{const j=f.e.m.j;f.e.m.g.position.y=-.45*k;if(j){j.chest.rotation.x+=.3*k;j.head.rotation.x+=.42*k;for(const i of[0,1]){j['s'+i].rotation.x=lerp(j['s'+i].rotation.x,.15,k);j['e'+i].rotation.x=lerp(j['e'+i].rotation.x,-.2,k)}}};
// переделываем конец каждого ближнего добивания
function clear(K){const w=kindW(K);if(!MELEE.includes(w)||K.back)return;const a0=K.T,T=a0+.72,last=K.ev.length-1;
 const at=K.at,face=K.face,pose=K.pose,lift=K.lift,mine=posing([...STRIKE[w](a0,T),...calmAt(T)]),hits=HITS[w](T);
 K.T=T;K.flick=0;K.own=1;
 K.at=t=>t<a0?at(t):[0,DIST[w]];
 K.face=t=>t<a0?face?.(t):null;
 K.cams=[...K.cams.filter(c=>c[0]<a0),[a0,H*.9,3.5,1.3,1.1,48],[T+.42,H*.8,3.7,1.5,.8,48],[T+.95,H*.5,5,1,1,48]];
 K.ev=[...K.ev.slice(0,last),[a0,f=>{f.side=-1;hit(f,1.3,fwd(f));SFX.block();SFX.thud?.(1)}],[T-.3,f=>SFX.click()],[T,f=>stab(f,w)],[T+PULL[w],f=>blow(f,w)]];
 K.pose=(f,h,t)=>{if(t<a0){pose(f,h,t);return}h.b.rotation.y=0;mine(f,h,t);plant(h);ik(h.arm[0],h.wp.position.x,h.wp.position.y,h.wp.position.z,-1);h.wp.position.copy(h.arm[0].h.position);aim(f,h,t,hits);
  if(w!=='knife'&&t<T+.5){const A=h.arm[1],o=new V3(0,0,w==='axe'?.2:-.16).applyQuaternion(h.wp.quaternion).add(h.wp.position);ik(A,o.x,o.y,o.z,1)}};
 K.lift=(f,t)=>{if(t<a0){lift?.(f,t);return}bow(f,sm01((t-a0)/.22))}}
KINDS.forEach(clear);

// ---------- со спины ----------
function back(w,n){const T=1.3,mine=posing([P(0,{w:[-.3,.3,.3],o:[.15,.45,.5],t:[.1,0,0]}),
  // зажать рот левой рукой и потянуть на себя
  P(.24,{w:[-.34,.3,.24],o:[.02,.66,.56],t:[.16,.2,0],y:-.1,l:[-.3,0,.35,0]}),P(.55,{w:[-.34,.3,.2],o:[.02,.66,.5],t:[-.14,.25,0],y:-.14,l:[-.25,0,.4,0]}),
  ...STRIKE[w](.62,T).slice(1).map(k=>{if(w==='knife'){const v=k[1];v[6]=.04;v[7]=.6;v[8]=.5}return k}),...calmAt(T)]),hits=HITS[w](T);
 KINDS.push({n,wp:w,w,own:1,back:true,T,
  cams:[[0,H*1.2,3.2,1.5,1.1,48],[.62,H*.9,3.3,1.3,1.1,46],[T+.42,H*.7,3.6,1.6,.7,48],[T+.95,H*.5,5,1,1,48]],
  at:()=>[0,w==='knife'?.62:DIST[w]*.82],
  ev:[[0,f=>{f.side=-1}],[.24,f=>{hit(f,.5,fwd(f).multiplyScalar(-1));SFX.thud?.(.7)}],[.62,f=>{f.react.k=1;f.react.x=-1;f.jerk=.7;SFX.gurgle?.(1)}],[T-.3,f=>SFX.click()],[T,f=>stab(f,w)],[T+PULL[w],f=>blow(f,w)]],
  pose(f,h,t){h.b.rotation.y=0;mine(f,h,t);plant(h);ik(h.arm[0],h.wp.position.x,h.wp.position.y,h.wp.position.z,-1);h.wp.position.copy(h.arm[0].h.position);aim(f,h,t,hits)},
  // жертва стоит спиной и оседает
  lift(f,t){const e=f.e;e.m.g.rotation.y=Math.atan2(f.ux,f.uz);const j=e.m.j;bow(f,sm01((t-.5)/.5)*.85);if(j&&t<T){const k=sm01((t-.2)/.2);j.head.rotation.x-=.9*k;j.chest.rotation.x-=.3*k;for(const i of[0,1]){j['s'+i].rotation.x-=1.3*k;j['e'+i].rotation.x-=1.4*k}}}})}
back('knife','Тихая смерть');back('katana','Клинок в спину');back('axe','Удар из тени');
const behind=e=>{const p=e.m.g.position,dx=pos.x-p.x,dz=pos.z-p.z,l=Math.hypot(dx,dz)||1,r=e.m.g.rotation.y;return(Math.sin(r)*dx+Math.cos(r)*dz)/l<-.4};
FIN.isBehind=behind;
})();
