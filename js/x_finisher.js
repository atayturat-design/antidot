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
const HITS={axe:T=>[S_(T,{p:skull,d:[0,-.75,.66],s:[0,-1],L:.58,in:.13,hold:.42,out:.22,push:.08})],katana:T=>[S_(T,{p:neck,d:[.45,-.1,.88],s:[1,0],L:.95,in:.11,hold:.17,out:.16})],knife:T=>[S_(T,{p:neck,d:[0,-.72,.7],L:.49,in:.13,hold:.48,out:.22,push:.12})]};
// клинок вошёл: кровь и пауза, жертва ещё на месте; падает, когда его выдёргивают
const PULL={knife:.48,axe:.4,katana:.16};
const DIST={knife:.82,katana:1.12,axe:1.08};
function stab(f,w,at){const e=f.e,c=(at||(w==='axe'?skull:neck))(f,new V3);spurt(e,at?'chest':'head',fwd(f).multiplyScalar(-.6),1.3,8);impact(.07);f.freeze=.3;f.heave=1;S.shake=.75;SFX.heavy(1);
 GORE.spray(c,fwd(f).multiplyScalar(-1),22,4);GORE.spray(c,new V3(0,1,0),14,4);f.react.k=1;f.react.x=1;f.react.weak=1;buzz([130,40,190]);SFX.flesh();SFX.crunch?.(1.2);
 if(w==='knife')SFX.slice?.(1.2);else if(w==='axe')SFX.thud?.(1.4)}
// второй толчок: дослать клинок до упора
function drive(f){const e=f.e;f.freeze=.13;f.heave=1;S.shake=Math.max(S.shake,.55);SFX.heavy(.75);SFX.crunch?.(1);buzz([90,30,60]);spurt(e,'chest',fwd(f).multiplyScalar(-.5),.9,6);GORE.spray(neck(f,new V3),new V3(0,1,0),12,3)}
// жертва падает
function blow(f,w){const e=f.e,c=neck(f,new V3);impact(.05);f.freeze=.11;f.heave=1;SFX.heavy(w==='knife'?.6:1);buzz([60,20,120]);
 const dir=w==='katana'?side(f,1).multiplyScalar(.8).addScaledVector(fwd(f),.6):fwd(f);
 if(w==='katana'){cut(f,.08,3.6);SFX.slice?.(1.6)}else if(w==='axe')cut(f,1.57,3.2);
 if(w!=='knife')rip(e,'head',side(f,w==='axe'?.4:1));
 GORE.spray(c,dir,w==='knife'?34:48,w==='knife'?5:7);GORE.spray(c,new V3(0,1,0),18,4);
 const g=e.m.g.position;for(let i=0;i<8;i++)GORE.splat(g.x+dir.x*i*.3+rnd(.3,-.3),0,g.z+dir.z*i*.3+rnd(.3,-.3),.3,1-i*.08,Math.atan2(dir.x,dir.z));
 lethal(f,w);spurt(e,'chest',dir,2.2,14);
 e.kb={x:dir.x*4,z:dir.z*4};puddle(g,1.7)}
const bow=(f,k)=>{const j=f.e.m.j;f.e.m.g.position.y=-.45*k;if(j){j.chest.rotation.x+=.3*k;j.head.rotation.x+=.42*k;for(const i of[0,1]){j['s'+i].rotation.x=lerp(j['s'+i].rotation.x,.15,k);j['e'+i].rotation.x=lerp(j['e'+i].rotation.x,-.2,k)}}};
// ---------- со спины ----------
function back(w,n){const T=1.3,mine=posing([P(0,{w:[-.3,.3,.3],o:[.15,.45,.5],t:[.1,0,0]}),
  // зажать рот левой рукой и потянуть на себя
  P(.24,{w:[-.34,.3,.24],o:[.02,.66,.56],t:[.16,.2,0],y:-.1,l:[-.3,0,.35,0]}),P(.55,{w:[-.34,.3,.2],o:[.02,.66,.5],t:[-.14,.25,0],y:-.14,l:[-.25,0,.4,0]}),
  ...STRIKE[w](.62,T).slice(1).map(k=>{if(w==='knife'){const v=k[1];v[6]=.04;v[7]=.6;v[8]=.5}return k}),...calmAt(T)]),hits=HITS[w](T);
 KINDS.push({n,wp:w,w,own:1,back:true,T,
  cams:[[0,H*1.2,3.2,1.5,1.1,48],[.62,H*.9,3.3,1.3,1.1,46],[T+.42,H*.7,3.6,1.6,.7,48],[T+.95,H*.5,5,1,1,48]],
  at:()=>[0,w==='knife'?.62:DIST[w]*.82],
  ev:[[0,f=>{f.side=-1}],[.24,f=>{hit(f,.5,fwd(f).multiplyScalar(-1));SFX.thud?.(.7)}],[.62,f=>{f.react.k=1;f.react.x=-1;f.jerk=.7;SFX.gurgle?.(1)}],[T-.3,f=>SFX.click()],[T,f=>stab(f,w)],...(w==='katana'?[]:[[T+.2,drive]]),[T+PULL[w],f=>blow(f,w)]],
  pose(f,h,t){h.b.rotation.y=0;mine(f,h,t);plant(h);ik(h.arm[0],h.wp.position.x,h.wp.position.y,h.wp.position.z,-1);h.wp.position.copy(h.arm[0].h.position);aim(f,h,t,hits)},
  // жертва стоит спиной и оседает
  lift(f,t){const e=f.e;e.m.g.rotation.y=Math.atan2(f.ux,f.uz);const j=e.m.j;bow(f,sm01((t-.5)/.5)*.85);if(j&&t<T){const k=sm01((t-.2)/.2);j.head.rotation.x-=.9*k;j.chest.rotation.x-=.3*k;for(const i of[0,1]){j['s'+i].rotation.x-=1.3*k;j['e'+i].rotation.x-=1.4*k}}}})}
back('knife','Тихая смерть');back('katana','Клинок в спину');back('axe','Удар из тени');
// ---------- ещё три добивания со спины ----------
const spine=(f,v)=>{const j=f.e.m.j;(j.chest||j.hips).getWorldPosition(v);v.y+=.14;return v};
const L_={knife:.36,katana:.95,axe:.6};
function behindKind(w,n,o){const T=o.T,hits=o.hits;
 KINDS.push({n,wp:w,w,own:1,back:true,T,cams:[...o.cams,[T+.45,H*.7,3.8,1.7,.6,48],[T+1,H*.5,5,1,1,48]],at:o.at,ev:[[0,f=>{f.side=-1}],...o.ev],
  pose(f,h,t){h.b.rotation.y=0;o.mine(f,h,t);plant(h);ik(h.arm[0],h.wp.position.x,h.wp.position.y,h.wp.position.z,-1);h.wp.position.copy(h.arm[0].h.position);aim(f,h,t,hits)},lift:o.lift})}
// пинок в спину: глухой удар, пыль из одежды, тело улетает лицом вниз
function boot(f,w){const e=f.e,j=e.m.j,c=new V3;(j.chest||j.hips).getWorldPosition(c);impact(.09);f.freeze=.16;f.heave=1;S.shake=.95;f.punch=1.3;
 SFX.thud?.(2);SFX.heavy(1);SFX.crunch?.(1.3);buzz([90,30,160]);shock(c,0xfff0d0,1.5,.22);burst(c,14,0xb8ac98,5,.06);GORE.spray(c,fwd(f),18,6);
 const dir=fwd(f);f.fly=true;f.push={v:3.6,up:1.9};lethal(f,w);e.kb={x:dir.x*6,z:dir.z*6};
 const g=e.m.g.position;for(let i=0;i<5;i++)GORE.splat(g.x+dir.x*(.5+i*.4)+rnd(.2,-.2),0,g.z+dir.z*(.5+i*.4)+rnd(.2,-.2),.26,1,Math.atan2(dir.x,dir.z))}
const turned=f=>{f.e.m.g.rotation.y=Math.atan2(f.ux,f.uz)};
const kick=f=>{hit(f,1.2,fwd(f));SFX.thud?.(1.3);burst(a.set(f.base.x,.15,f.base.z),12,0x3a2a1a,3.5,.12)};
for(const w of MELEE){
 // 1. удар сапогом под колено и боковой удар
 const T1=1.2,d1=w==='knife'?.72:DIST[w]*.95;
 behindKind(w,{knife:'Сломленный',katana:'Падающая голова',axe:'Палач'}[w],{T:T1,at:()=>[0,d1],
  cams:[[0,H*.85,3.3,1.1,.9,48],[.6,H*.95,3.2,1.2,.9,46]],
  mine:posing([P(0,{}),P(.14,{w:[-.34,.3,.3],y:-.04,l:[-.25,0,.2,.3]}),P(.28,{w:[-.36,.34,.2],t:[-.2,0,0],y:-.06,l:[-.25,0,.84,.42]}),P(.45,{w:[-.34,.34,.3],o:[.06,.55,.5],y:-.12,l:[-.3,0,.35,0]}),
   ...STRIKE[w==='knife'?'katana':w](.6,T1).slice(1),...calmAt(T1)]),
  hits:[S_(T1,{p:w==='axe'?neck:w==='knife'?skull:neck,d:w==='axe'?[.55,-.5,.66]:[.8,-.08,.6],s:[1,0],L:{knife:.44,katana:.95,axe:.6}[w],in:.1,hold:w==='katana'?.08:.34,out:.16})],
  ev:[[.28,kick],[T1-.3,f=>SFX.click()],[T1,f=>stab(f,w)],...(w==='katana'?[]:[[T1+.2,drive]]),[T1+PULL[w],f=>blow(f,w)]],
  lift(f,t){turned(f);bow(f,sm01((t-.3)/.2)*.95)}});
 // 2. насквозь в спину, провернуть, вынуть и выбить пинком в спину
 const T2=1.62,d2={knife:.66,katana:.95,axe:1}[w],dk={knife:1.08,katana:.9,axe:1.08}[w],guard={w:[-.46,.66,-.04],r:w==='axe'?[-.9,0,0]:[.5,-.5,0]};
 const pose2=posing([P(0,{w:[-.3,.4,.2]}),P(.2,{w:w==='axe'?[-.1,.9,0]:[-.34,.42,-.06],r:w==='axe'?[-2.5,0,0]:[0,0,0],o:[.08,.56,.5],t:[w==='axe'?-.3:0,-.35,0],y:-.1,l:[-.35,0,.3,0]}),
   P(.38,{w:[-.08,.44,.58],r:[w==='axe'?.6:0,0,0],o:[.08,.56,.5],t:[.3,.25,0],y:-.16,z:.1,l:[-.35,0,.5,0]}),P(.8,{w:[-.1,.46,.56],r:[0,0,.9],o:[.08,.56,.5],t:[.18,.3,0],y:-.14,z:.08,l:[-.35,0,.5,0]}),
   P(1.05,{w:[-.12,.45,.54],r:[0,0,-.6],o:[.1,.5,.48],t:[0,.1,0],y:-.06,l:[-.25,0,.4,0]}),
   // выдернул, отступил, колено к груди
   P(T2-.34,{...guard,o:[.34,.5,.34],t:[.04,-.15,0],y:-.03,l:[-.16,0,.2,.3]}),P(T2-.11,{...guard,o:[.42,.58,.26],t:[-.06,-.1,0],y:-.01,z:-.04,l:[-.14,0,.22,.62]}),
   // нога выстреливает и задерживается в спине
   P(T2,{...guard,o:[.5,.62,.04],t:[-.36,.22,0],z:.1,l:[-.2,0,1.02,.72]}),P(T2+.2,{...guard,o:[.5,.62,.04],t:[-.38,.22,0],z:.12,l:[-.2,0,1.04,.72]}),
   // нога встаёт впереди
   P(T2+.46,{...guard,o:[.3,.3,.3],t:[.12,.05,0],y:-.12,l:[-.3,0,.46,0]}),...calmAt(T2)]);
 behindKind(w,{knife:'Под лопатку',katana:'Насквозь',axe:'Расколотая спина'}[w],{T:T2,at:t=>[0,lerp(d2,dk,sm01((t-1.06)/.24))],
  cams:[[0,H*.95,3.2,1.3,1,46],[.75,H*1.25,2.9,1.5,1.1,44],[T2-.38,H*1.02,3.9,1.15,.95,48],[T2+.16,H*.8,5,1.7,.7,50]],
  mine(f,h,t){pose2(f,h,t);
   // подошва смотрит в цель
   const k=sm01((t-(T2-.16))/.14)*(1-sm01((t-(T2+.24))/.2));if(k>0){const l=h.legs[1];l.userData.f.rotation.x=lerp(l.userData.f.rotation.x,-(l.rotation.x+l.userData.k.rotation.x)-.55,k)}},
  hits:[S_(.4,{p:spine,d:[0,w==='axe'?-.7:0,w==='axe'?.7:1],L:L_[w],in:.14,hold:.62,out:.18})],
  ev:[[.4,f=>{stab(f,w,spine)}],[.8,f=>{hit(f,.8,fwd(f));stab(f,w,spine)}],[1.05,f=>SFX.thud?.(1)],[T2-.16,f=>SFX.slash()],[T2,f=>boot(f,w)]],
  lift(f,t){turned(f);const j=f.e.m.j,k=sm01((t-.38)/.12)*(1-sm01((t-1.1)/.2));if(j&&t<T2){j.chest.rotation.x-=.45*k;j.head.rotation.x-=.6*k;for(const i of[0,1]){j['s'+i].rotation.x+=.7*k;j['s'+i].rotation.z+=(i?.5:-.5)*k}}
   // пошатывается после клинка, но поднимается: спина на высоте ноги
   if(t>1.05)f.react.weak=Math.min(f.react.weak,1-sm01((t-1.05)/.3)*.92);
   bow(f,sm01((t-1.1)/.35)*.22*(t<T2?1:0))}});
 // 3. опрокинуть на спину и добить на земле
 const T3=1.55;
 behindKind(w,{knife:'Опрокинуть',katana:'Казнь на земле',axe:'Молот'}[w],{T:T3,at:t=>[0,t<.3?.8:{knife:1.55,katana:1.95,axe:1.8}[w]],
  cams:[[0,H*.9,3.6,1.3,.9,48],[.8,H*.95,3.4,1.9,.4,48]],
  mine:posing([P(0,{o:[.08,.62,.5]}),P(.25,{w:[-.34,.34,.25],o:[.06,.66,.55],t:[.1,.2,0],y:-.08,l:[-.3,0,.3,0]}),P(.6,{w:[-.34,.3,.2],o:[.1,.2,.5],t:[.5,0,0],y:-.3,z:-.1,l:[-.35,0,.3,0]}),
   P(T3-.45,{w:[-.14,.86,.14],r:[w==='knife'?-1.7:-2.6,0,0],o:[.1,.4,.45],t:[-.25,0,0],y:-.08}),P(T3-.12,{w:[-.14,.9,.1],r:[w==='knife'?-1.8:-2.75,0,0],o:[.1,.4,.45],t:[-.3,0,0],y:-.08}),
   P(T3,{w:[-.06,.16,.56],r:[1.3,0,0],o:[.08,.18,.48],t:[.72,0,0],y:-.42,l:[-.45,0,.5,0]}),P(T3+.4,{w:[-.06,.14,.56],r:[1.35,0,0],o:[.08,.18,.48],t:[.75,0,0],y:-.45,l:[-.45,0,.5,0]}),...calmAt(T3)]),
  hits:[S_(T3,{p:(f,v)=>{f.e.m.j.head.getWorldPosition(v);return v},d:[0,-.97,.24],s:[0,-1],L:{knife:.4,katana:1.05,axe:.62}[w],in:.11,hold:.4,out:.2})],
  ev:[[.3,f=>{hit(f,.8,fwd(f).multiplyScalar(-1));SFX.gurgle?.(1)}],[.62,f=>{const x=f.base.x-f.ux*.7,z=f.base.z-f.uz*.7;heavy(f,1.4);burst(a.set(x,.15,z),26,0x2a1c14,5,.16);shock(a.set(x,.08,z),0x5a4a3a,1.8,.25,true);GORE.splat(x,0,z,.6,1,0);SFX.thud?.(1.8)}],[T3-.3,f=>SFX.click()],[T3,f=>stab(f,w,(q,v)=>{q.e.m.j.head.getWorldPosition(v);return v})],[T3+PULL[w],f=>blow(f,w)]],
  lift(f,t){turned(f);const g=f.e.m.g,k=clamp((t-.3)/.32,0,1)**2;g.rotation.order='YXZ';g.rotation.x=-1.45*k;g.position.y=.14*k;const j=f.e.m.j;if(j&&k>0){for(const i of[0,1]){j['s'+i].rotation.x-=1.1*k*(1-k*.6);j['s'+i].rotation.z+=(i?.9:-.9)*k;j['l'+i].rotation.x-=.25*k;j['k'+i].rotation.x+=.5*k}}}})}

// ---------- финалы ближних добиваний: у каждого добивания свой ----------
const jaw=(f,v)=>{neck(f,v);v.y+=.04;return v},front=(f,v)=>{const j=f.e.m.j;(j.chest||j.hips).getWorldPosition(v);v.y+=.2;return v},
 knee=(f,v)=>{const j=f.e.m.j;(j.k0||j.hips).getWorldPosition(v);return v};
const up_=(t,a,d=.2)=>sm01((t-a)/d),gr=(o,g)=>{if(g)o.g=1;return o};
// насквозь, выдернуть и выбить пинком: T — удар, T+.62 — пинок
const kickOff=(a,T,g,first)=>[P(a,gr({w:[-.3,.42,.2],o:[.1,.5,.5]},g)),
 ...(first?[P(T-.5,{w:[-.34,.46,-.02],o:[.08,.6,.5],t:[0,-.4,0],y:-.1,l:[-.3,0,.3,0]}),P(T-.36,{w:[-.08,.44,.6],o:[.08,.56,.5],t:[.28,.25,0],y:-.16,z:.08,l:[-.35,0,.5,0]})]:[]),
 P(T-.18,gr({w:[-.34,.44,-.08],o:[.08,.6,.5],t:[0,-.45,0],y:-.1,l:[-.35,0,.3,0]},g)),P(T,gr({w:[-.08,.46,.62],o:[.08,.56,.5],t:[.3,.25,0],y:-.18,z:.12,l:[-.35,0,.52,0]},g)),
 P(T+.2,gr({w:[-.1,.46,.6],r:[0,0,.9],o:[.08,.56,.5],t:[.2,.3,0],y:-.15,z:.1,l:[-.35,0,.5,0]},g)),
 P(T+.36,{w:[-.46,.6,-.04],r:[.5,-.5,0],o:[.34,.5,.34],t:[.04,-.15,0],y:-.03,l:[-.16,0,.2,.3]}),P(T+.51,{w:[-.46,.66,-.04],r:[.5,-.5,0],o:[.42,.58,.26],t:[-.06,-.1,0],l:[-.14,0,.22,.62]}),
 P(T+.62,{w:[-.46,.66,-.04],r:[.5,-.5,0],o:[.5,.62,.04],t:[-.36,.22,0],z:.1,l:[-.2,0,1.02,.72]}),P(T+.86,{w:[-.46,.66,-.04],r:[.5,-.5,0],o:[.5,.62,.04],t:[-.38,.22,0],z:.12,l:[-.2,0,1.04,.72]}),
 P(T+1.1,{w:[-.46,.4,.1],r:[.6,-.6,0],o:[.3,.3,.3],t:[.12,.05,0],y:-.12,l:[-.3,0,.46,0]}),...calmAt(T+.55)];
const END={
 knife:[
  {d:.82,lift:(f,t,a0)=>bow(f,up_(t,a0,.22))},
  // снизу под подбородок: пригнулся — и вверх, жертва встаёт на носки
  {d:.8,keys:(a,T)=>[P(a,{w:[-.3,.2,.3],o:[.1,.45,.45]}),P(T-.3,{w:[-.3,0,.1],r:[.3,0,0],o:[.06,.6,.5],t:[.36,-.5,0],y:-.32,l:[-.34,0,.4,0]}),P(T-.1,{w:[-.3,-.04,.08],r:[.35,0,0],o:[.06,.6,.5],t:[.4,-.55,0],y:-.36,l:[-.34,0,.4,0]}),
    P(T,{w:[-.08,.62,.52],r:[-1.1,0,0],o:[.08,.56,.48],t:[-.16,.25,0],y:-.03,z:.08,l:[-.3,0,.45,0]}),P(T+.42,{w:[-.08,.7,.5],r:[-1.25,0,0],o:[.08,.56,.48],t:[-.26,.25,0],y:0,z:.08,l:[-.3,0,.45,0]}),...calmAt(T)],
   hits:T=>[S_(T,{p:jaw,d:[0,.75,.66],s:[0,1],L:.45,in:.09,hold:.46,out:.2,push:.1})],
   lift:(f,t,a0,T)=>{const j=f.e.m.j,k=up_(t,T-.03,.1);f.e.m.g.position.y=.14*k;j.head.rotation.x-=.85*k;j.chest.rotation.x-=.28*k;for(const i of[0,1]){j['s'+i].rotation.x=lerp(j['s'+i].rotation.x,.3,k);j['e'+i].rotation.x=lerp(j['e'+i].rotation.x,-.3,k)}}},
  // резаный по горлу: короткий замах и широкий мах, жертва хватается за горло
  {d:.82,keys:(a,T)=>[P(a,{w:[-.3,.4,.3],o:[.1,.45,.45]}),P(T-.28,{w:[-.46,.6,.14],r:[0,-1.6,-1.4],o:[.1,.55,.5],t:[0,-.7,0],y:-.1,l:[-.3,0,.35,0]}),P(T-.1,{w:[-.48,.62,.1],r:[0,-1.75,-1.4],o:[.1,.55,.5],t:[0,-.8,0],y:-.12,l:[-.3,0,.35,0]}),
    P(T,{w:[-.04,.6,.56],r:[0,0,-1.4],o:[.3,.4,.2],t:[.16,.1,0],y:-.14,l:[-.35,0,.45,0]}),P(T+.14,{w:[.26,.52,.3],r:[.1,1.6,-1.4],o:[.4,.3,.1],t:[.2,.8,0],y:-.16,l:[-.35,0,.45,0]}),P(T+.4,{w:[.28,.48,.26],r:[.15,1.7,-1.4],o:[.4,.3,.1],t:[.18,.75,0],y:-.16,l:[-.35,0,.45,0]}),...calmAt(T)],
   hits:T=>[S_(T,{p:neck,d:[.6,0,.8],s:[1,0],L:.45,in:.09,hold:.06,out:.14})],fall:.55,
   lift:(f,t,a0,T)=>{const j=f.e.m.j,k=up_(t,T+.08,.18);for(const i of[0,1]){j['s'+i].rotation.x=lerp(j['s'+i].rotation.x,-1.15,k);j['s'+i].rotation.z=lerp(j['s'+i].rotation.z,(i?-.55:.55),k);j['e'+i].rotation.x=lerp(j['e'+i].rotation.x,-2.1,k)}j.head.rotation.x-=.35*k;bow(f,up_(t,T+.3,.25)*.6)}},
  // два укола в грудь и пинок
  {d:.86,dk:1.08,keys:(a,T)=>kickOff(a,T,0,true),boot:.62,hits:T=>[S_(T-.36,{p:front,d:[0,0,1],L:.45,in:.11,hold:.04,out:.1}),S_(T,{p:front,d:[0,0,1],L:.45,in:.12,hold:.2,out:.14})],stabs:T=>[T-.36,T]},
  // сбоку в висок: голову отбрасывает набок
  {d:.82,keys:(a,T)=>[P(a,{w:[-.3,.5,.3],o:[.1,.55,.5]}),P(T-.3,{w:[-.52,.72,.1],r:[0,-1.5,0],o:[.06,.64,.52],t:[-.06,-.65,0],y:-.06,l:[-.3,0,.3,0]}),P(T-.1,{w:[-.55,.74,.06],r:[0,-1.65,0],o:[.06,.64,.52],t:[-.08,-.75,0],y:-.06,l:[-.3,0,.3,0]}),
    P(T,{w:[-.02,.7,.52],r:[0,1.25,0],o:[.1,.6,.48],t:[.14,.45,0],y:-.14,l:[-.35,0,.45,0]}),P(T+.42,{w:[.02,.66,.5],r:[0,1.35,0],o:[.1,.58,.48],t:[.2,.55,0],y:-.18,l:[-.35,0,.45,0]}),...calmAt(T)],
   hits:T=>[S_(T,{p:(f,v)=>{f.e.m.j.head.getWorldPosition(v);return v},d:[.92,-.1,.38],s:[1,0],L:.45,in:.1,hold:.46,out:.2,push:.1})],
   lift:(f,t,a0,T)=>{const j=f.e.m.j,k=up_(t,T-.02,.08);j.head.rotation.z+=.75*k;j.chest.rotation.z+=.3*k;bow(f,up_(t,a0,.3)*.35)}},
  // подсечка: жертва падает лицом вниз к ногам героя — добить в затылок
  {d:.86,at:(t,T)=>lerp(.86,1.62,sm01((t-(T-.66))/.3)),lie:1,keys:(a,T)=>[P(a,{w:[-.34,.3,.2],o:[.3,.4,.3]}),P(T-.86,{w:[-.4,.4,.1],o:[.42,.55,.25],t:[-.08,-.1,0],l:[-.14,0,.22,.62]}),P(T-.74,{w:[-.4,.4,.1],o:[.45,.55,.1],t:[-.12,.35,0],y:-.14,l:[-.2,0,.86,.14]}),
    P(T-.5,{w:[-.2,.55,.2],t:[.1,0,0],y:-.14,l:[-.35,0,.5,0]}),P(T-.14,{w:[-.14,.92,.12],r:[-1.75,0,0],o:[.1,.4,.45],t:[-.26,0,0],y:-.1,l:[-.35,0,.45,0]}),
    P(T,{w:[-.06,.16,.56],r:[1.35,0,0],o:[.08,.18,.48],t:[.74,0,0],y:-.42,l:[-.45,0,.5,0]}),P(T+.42,{w:[-.06,.14,.56],r:[1.4,0,0],o:[.08,.18,.48],t:[.76,0,0],y:-.45,l:[-.45,0,.5,0]}),...calmAt(T)],
   hits:T=>[S_(T,{p:(f,v)=>{f.e.m.j.head.getWorldPosition(v);return v},d:[0,-.97,.24],s:[0,-1],L:.4,in:.11,hold:.44,out:.2,push:.1})],early:{at:-.74,run:f=>{heavy(f,1.5);const g=f.e.m.g.position;burst(a.set(g.x,.2,g.z),22,0x2a1c14,5,.14);shock(a.set(g.x,.08,g.z),0x5a4a3a,1.8,.25,true);SFX.thud?.(2)}},
   lift:(f,t,a0,T)=>{const g=f.e.m.g,k=clamp((t-(T-.74))/.3,0,1)**2,j=f.e.m.j;g.rotation.order='YXZ';g.rotation.x=1.45*k;g.position.y=.18*k;if(k>0)for(const i of[0,1]){j['s'+i].rotation.x=lerp(j['s'+i].rotation.x,-2.5,k);j['s'+i].rotation.z=lerp(j['s'+i].rotation.z,(i?.7:-.7),k);j['e'+i].rotation.x=lerp(j['e'+i].rotation.x,-.5,k);j['k'+i].rotation.x+=.25*k;j.head.rotation.x=lerp(j.head.rotation.x,-.2,k)}}}],
 katana:[
  {d:1.12,lift:(f,t,a0)=>bow(f,up_(t,a0,.22))},
  // наискось: от плеча до бедра, рука отлетает
  {d:1.15,keys:(a,T)=>[P(a,{g:1,w:[-.3,.5,.2],r:[-1,-.4,-.5]}),P(T-.32,{g:1,w:[-.42,.98,.08],r:[-2,-.8,-.6],t:[-.24,-.6,0],y:-.02,l:[-.25,0,.3,0]}),P(T-.1,{g:1,w:[-.44,1.02,.04],r:[-2.15,-.85,-.6],t:[-.28,-.65,0],y:-.02,l:[-.25,0,.3,0]}),
    P(T,{g:1,w:[-.04,.48,.56],r:[.25,.2,-.7],t:[.28,.1,0],y:-.22,z:.08,l:[-.35,0,.5,0]}),P(T+.14,{g:1,w:[.3,.08,.3],r:[1.05,1.2,-.7],t:[.55,.65,0],y:-.34,z:.08,l:[-.4,0,.5,0]}),P(T+.45,{g:1,w:[.32,.06,.26],r:[1.15,1.3,-.7],t:[.55,.65,0],y:-.34,z:.08,l:[-.4,0,.5,0]}),...calmAt(T)],
   hits:T=>[S_(T,{p:front,d:[.4,-.5,.77],s:[1,-.8],L:.95,in:.1,hold:.05,out:.14})],fall:.3,cutAt:.75,rips:['s0'],
   lift:(f,t,a0,T)=>{const j=f.e.m.j,k=up_(t,T,.2);j.chest.rotation.x+=.35*k;j.chest.rotation.z-=.4*k;j.head.rotation.z-=.35*k;f.e.m.g.position.y=-.2*k}},
  // выпад насквозь, провернуть и сбить пинком
  {d:1.3,dk:1.2,keys:(a,T)=>kickOff(a,T,1,false),boot:.62,hits:T=>[S_(T,{p:front,d:[0,0,1],L:.95,in:.13,hold:.34,out:.16,push:.1})],stabs:T=>[T]},
  // сверху вниз пополам
  {d:1.2,keys:(a,T)=>STRIKE.axe(a,T).concat(calmAt(T)),hits:T=>[S_(T,{p:skull,d:[0,-.75,.66],s:[0,-1],L:.95,in:.12,hold:.14,out:.16})],fall:.18,cutAt:1.57,rips:['head'],
   lift:(f,t,a0,T)=>{const j=f.e.m.j;bow(f,up_(t,a0,.3)*.55);const k=up_(t,T,.1);j.head.rotation.x+=.4*k;j.chest.rotation.x+=.35*k}}],
 axe:[
  {d:1.08,lift:(f,t,a0)=>bow(f,up_(t,a0,.22))},
  // боковой по шее: голова отлетает в сторону
  {d:1.08,keys:(a,T)=>STRIKE.katana(a,T).concat(calmAt(T)),hits:T=>[S_(T,{p:neck,d:[.6,-.1,.8],s:[1,0],L:.6,in:.1,hold:.26,out:.18,push:.08})],fall:.34,cutAt:.05,rips:['head'],away:1,
   lift:(f,t,a0,T)=>{const j=f.e.m.j,k=up_(t,T,.08);j.head.rotation.z+=.8*k;j.chest.rotation.z+=.35*k}},
  // снизу вверх: подбрасывает и отшвыривает
  {d:1.05,keys:(a,T)=>[P(a,{g:1,w:[-.3,.3,.2]}),P(T-.32,{g:1,w:[-.34,.04,-.04],r:[1.7,0,0],t:[.5,-.55,0],y:-.34,l:[-.34,0,.4,0]}),P(T-.1,{g:1,w:[-.34,0,-.08],r:[1.85,0,0],t:[.55,-.6,0],y:-.38,l:[-.34,0,.4,0]}),
    P(T,{g:1,w:[-.06,.55,.56],r:[-.5,0,0],t:[.05,.15,0],y:-.14,z:.1,l:[-.35,0,.5,0]}),P(T+.16,{g:1,w:[-.06,1,.22],r:[-2.2,0,0],t:[-.4,.2,0],y:.02,z:.06,l:[-.3,0,.45,0]}),P(T+.5,{g:1,w:[-.06,1.02,.2],r:[-2.3,0,0],t:[-.42,.2,0],y:.02,l:[-.3,0,.45,0]}),...calmAt(T)],
   hits:T=>[S_(T,{p:jaw,d:[0,.75,.66],s:[0,1],L:.58,in:.1,hold:.08,out:.14})],fall:.05,launch:{v:2.6,up:3.6},
   lift:(f,t,a0,T)=>{const j=f.e.m.j,k=up_(t,T-.02,.08);j.head.rotation.x-=.9*k;j.chest.rotation.x-=.45*k}},
  // по колену, чтобы упал на колени, и добить в голову
  {d:1.08,keys:(a,T)=>[P(a,{g:1,w:[-.3,.3,.3],r:[0,-.8,-.6]}),P(T-.6,{g:1,w:[-.44,.3,.1],r:[.2,-1.8,-1.4],t:[.2,-.7,0],y:-.3,l:[-.34,0,.4,0]}),P(T-.46,{g:1,w:[-.02,.02,.56],r:[.9,0,-1.4],t:[.5,.1,0],y:-.4,l:[-.4,0,.46,0]}),
    ...STRIKE.axe(a,T).slice(1),...calmAt(T)],
   hits:T=>[S_(T-.46,{p:knee,d:[.55,-.45,.7],s:[1,-.3],L:.6,in:.1,hold:.08,out:.12}),...HITS.axe(T)],chop:-.46,drive:1,
   lift:(f,t,a0,T)=>{bow(f,up_(t,T-.44,.16))}}]};
const used={knife:0,katana:0,axe:0};
function clear(K){const w=kindW(K);if(!MELEE.includes(w)||K.back)return;const o=END[w][used[w]++%END[w].length],a0=K.T,T=a0+(o.chop?.95:o.early?1.2:.72),last=K.ev.length-1;
 const at=K.at,face=K.face,pose=K.pose,lift=K.lift,mine=posing(o.keys?o.keys(a0,T):[...STRIKE[w](a0,T),...calmAt(T)]),hits=(o.hits||HITS[w])(T),end=o.boot?T+o.boot:T+(o.fall??PULL[w]);
 K.T=o.boot?end:T;K.flick=0;K.own=1;
 K.at=t=>t<a0?at(t):[0,o.at?o.at(t,T):o.dk?lerp(o.d,o.dk,sm01((t-T-.24)/.24)):o.d];
 K.face=t=>t<a0?face?.(t):null;
 K.cams=[...K.cams.filter(c=>c[0]<a0),[a0,H*.9,3.5,1.3,1.1,48],...(o.boot?[[T+.3,H*1.05,4,1.2,.95,48],[end+.16,H*.8,5,1.7,.7,50]]:[[T+.42,H*.8,3.7,1.5,.8,48]]),[K.T+.95,H*.5,5,1,1,48]];
 const ev=[...K.ev.slice(0,last),[a0,f=>{f.side=-1;hit(f,1.3,fwd(f));SFX.block();SFX.thud?.(1)}],[T-.3,f=>SFX.click()]];
 if(o.boot)ev.push(...o.stabs(T).map(t=>[t,f=>stab(f,w,front)]),[end-.16,f=>SFX.slash()],[end,f=>boot(f,w)]);
 else{if(o.early)ev.push([T+o.early.at,o.early.run]);if(o.chop)ev.push([T+o.chop,f=>{hit(f,1.2,side(f,1));SFX.crunch?.(1.4);SFX.thud?.(1.2);spurt(f.e,'l0',side(f,1),1,6)}]);
  ev.push([T,f=>stab(f,w,o.hits&&hits[hits.length-1].p)]);if(w!=='katana'&&(!o.keys||o.drive))ev.push([T+.2,drive]);
  ev.push([end,f=>{if(o.launch){f.fly=true;f.push={...o.launch};f.punch=1.2;S.shake=.9;SFX.thud?.(1.8)}
    if(o.cutAt!==undefined)cut(f,o.cutAt,3.6);for(const q of o.rips||[])rip(f.e,q,side(f,o.away?1:.5));
    blow(f,o.launch||o.rips?'knife':w);if(o.launch)f.e.kb={x:f.ux*7,z:f.uz*7}}])}
 K.ev=ev;if(o.lie)K.lie=true;
 K.pose=(f,h,t)=>{if(t<a0){pose(f,h,t);return}h.b.rotation.y=0;mine(f,h,t);plant(h);ik(h.arm[0],h.wp.position.x,h.wp.position.y,h.wp.position.z,-1);h.wp.position.copy(h.arm[0].h.position);aim(f,h,t,hits);
  if(o.boot){const k=sm01((t-(end-.16))/.14)*(1-sm01((t-(end+.24))/.2));if(k>0){const l=h.legs[1];l.userData.f.rotation.x=lerp(l.userData.f.rotation.x,-(l.rotation.x+l.userData.k.rotation.x)-.55,k)}}
  if(w!=='knife'&&t<T+.3){const A=h.arm[1],q=new V3(0,0,w==='axe'?.2:-.16).applyQuaternion(h.wp.quaternion).add(h.wp.position);ik(A,q.x,q.y,q.z,1)}};
 K.lift=(f,t)=>{if(t<a0){lift?.(f,t);return}if(t<end&&f.e.m.j)o.lift?.(f,t,a0,T)}}
KINDS.forEach(clear);

// ---------- огнестрел: на последнем выстреле оружие подбрасывает отдачей ----------
for(const K of KINDS){if(!K.gun||!K.pose)continue;const T=K.T,pose=K.pose;
 K.pose=(f,h,t)=>{pose(f,h,t);const u=t-T-.02;if(u<0||u>.4)return;const k=Math.min(1,u/.05)*(1-sm01((u-.05)/.35));
  h.t.rotation.x-=.22*k;h.b.position.z-=.09*k;h.wp.rotation.x-=.55*k;h.wp.position.z-=.07*k;h.wp.position.y+=.05*k;ik(h.arm[0],h.wp.position.x,h.wp.position.y,h.wp.position.z,-1);h.wp.position.copy(h.arm[0].h.position)}}

// жертва уже на земле — перед смертью не выпрямлять
for(const n of['Опрокинуть','Казнь на земле','Молот'])KINDS.find(k=>k.back&&k.n===n).lie=true;

// ---------- тяжесть ударов и кровь ----------
const spurts=[],wv=new V3;
// из раны толчками хлещет кровь
function spurt(e,bone,dir,dur=1.6,n=9){const b=e.m.j?.[bone]||e.m.j?.chest;if(!b)return;spurts.push({e,b,dir:dir.clone(),t:0,dur,n,next:0});if(spurts.length>5)spurts.shift()}
const fxPrev=fxTick;fxTick=function(dt){fxPrev(dt);for(let i=spurts.length-1;i>=0;i--){const q=spurts[i];q.t+=dt;if(q.t>q.dur||!q.e.m.g.parent){spurts.splice(i,1);continue}
  if((q.next-=dt)>0)continue;q.next=.055;const beat=Math.max(.15,Math.sin(q.t*11))*(1-q.t/q.dur);q.b.getWorldPosition(wv);wv.y+=.12;
  GORE.spray(wv,a.set(q.dir.x+rnd(.3,-.3),.9+rnd(.5,-.2),q.dir.z+rnd(.3,-.3)).clone(),Math.ceil(q.n*beat),3+6*beat);
  if(Math.random()<.18)GORE.splat(wv.x+q.dir.x*rnd(1.6,.5),0,wv.z+q.dir.z*rnd(1.6,.5),rnd(.28,.12),rnd(1,.5),Math.atan2(q.dir.x,q.dir.z))}};
function heavy(f,power=1){f.freeze=Math.max(f.freeze,.085*power);f.punch=power;S.shake=Math.max(S.shake,.5*power);SFX.thud?.(.8+.3*power);buzz([25+30*power|0]);
 const c=chest(f);GORE.spray(c,fwd(f),22*power|0,8);GORE.spray(c,new V3(0,1,0),10*power|0,5);
 const g=f.e.m.g.position;for(let i=0;i<3;i++)GORE.splat(g.x+f.ux*rnd(1.8,.3)+rnd(.8,-.8),0,g.z+f.uz*rnd(1.8,.3)+rnd(.8,-.8),rnd(.34,.12),rnd(1.2,.5),rnd(6.3))}
// каждому удару в каждом добивании — вес: пауза, толчок камеры, глухой звук и кровь
for(const K of KINDS)K.ev.forEach((ev,i)=>{const was=ev[1];ev[1]=f=>{const j=f.jerk;f.jerk=0;was(f);if(f.jerk>0)heavy(f,i===K.ev.length-1?1.4:1);else f.jerk=j}});
const camPrev=cam;cam=function(dt){camPrev(dt);const f=S.fin;if(!f||!(f.punch>0)||S.mode!=='play')return;camera.fov-=f.punch*5;camera.updateProjectionMatrix();camera.position.y-=f.punch*.07;f.punch=Math.max(0,f.punch-dt*5)};

const behind=e=>{const p=e.m.g.position,dx=pos.x-p.x,dz=pos.z-p.z,l=Math.hypot(dx,dz)||1,r=e.m.g.rotation.y;return(Math.sin(r)*dx+Math.cos(r)*dz)/l<-.4};
FIN.isBehind=behind;
})();
