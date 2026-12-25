// Добивания: короткие сцены из нескольких ударов со сменой ракурсов, замедлением и ударным кадром.
(()=>{
const bars=document.createElement('div');bars.id='finbars';bars.innerHTML='<s></s><b></b>';document.body.appendChild(bars);
const css=document.createElement('style');css.textContent='#finbars{position:fixed;inset:0;pointer-events:none;z-index:15;opacity:0;transition:opacity .1s}#finbars.on{opacity:1}#finbars:before,#finbars:after{content:"";position:absolute;left:0;right:0;height:11vh;background:#000;transition:transform .18s}#finbars:before{top:0;transform:translateY(-100%)}#finbars:after{bottom:0;transform:translateY(100%)}#finbars.on:before,#finbars.on:after{transform:none}body.fin #hud>*,body.fin #nums,body.fin #msg{visibility:hidden}#finbars s{position:absolute;inset:-20%;opacity:0;background:repeating-conic-gradient(from 0deg,#0000 0deg 5deg,#fff 5.4deg,#0000 6deg 11deg);-webkit-mask-image:radial-gradient(circle,#0000 28%,#000 62%);mask-image:radial-gradient(circle,#0000 28%,#000 62%)}#finbars b{position:absolute;left:0;right:0;bottom:calc(11vh + 16px);text-align:center;z-index:1;font-size:28px;font-style:italic;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#fff;text-shadow:0 0 14px #ff1028,3px 3px 0 #000}#finbars.on b{animation:finname .35s cubic-bezier(.2,1.6,.4,1) both}@keyframes finname{from{transform:translateX(-60vw) skewX(-25deg);opacity:0}}';document.head.appendChild(css);
const lines=bars.firstChild,title=bars.lastChild,H=Math.PI/2;
let spd=0,inv=0,next=0,last=-1;
const impact=(t=.09)=>{inv=Math.min(t,.07);$('c').style.filter='brightness(1.5) contrast(1.15)'};
// ближнее оружие бьёт тяжело: долгая пауза удара, проседание, глухой звук
const steel=f=>!f.K.gun&&WPN[f.w]?.melee;
SFX.heavy=(k=1)=>{snd('sine',95,28,.42,.55*k);snd('triangle',60,24,.5,.35*k);snd('noise',520,70,.3,.45*k,1)};
const chest=f=>center(f.e,new V3);
const side=(f,k)=>new V3(f.uz*k,0,-f.ux*k); // вбок от линии удара
const cut=(f,ang,len=2.4,mat=boltRed)=>{const c=chest(f),s=side(f,Math.cos(ang)),u=Math.sin(ang);bolt(c.clone().addScaledVector(s,len/2).setY(c.y+u*len/2),c.clone().addScaledVector(s,-len/2).setY(c.y-u*len/2),mat,.05,.3,.03);bolt(c.clone().addScaledVector(s,len/2.4).setY(c.y+u*len/2.4),c.clone().addScaledVector(s,-len/2.4).setY(c.y-u*len/2.4),boltBlue,.02,.22,.02)};
const hit=(f,power,dir,head)=>{const c=chest(f);if(head)c.y+=f.e.k.h*.32;GORE.spray(c,dir,16*power|0,7);GORE.cloud(c,.22*power);if(S.w==='shotgun')shock(c,0xffffff,1.1*power,.18);S.shake=Math.max(S.shake,.25*power);spd=Math.max(spd,.55);buzz(30*power|0);SFX.flesh();if(foes.includes(f.e)){f.e.flash=0;setFlash(f.e,false);f.jerk=1;
  // куда согнуться: вбок и назад от удара, с каждым ударом слабее держится на ногах
  const sx=dir.x*f.uz-dir.z*f.ux,bk=dir.x*f.ux+dir.z*f.uz,R=f.react;R.x=clamp(bk||rnd(1,-1)*.6,-1,1);R.z=clamp(sx||rnd(1,-1),-1,1);R.k=1;R.weak=Math.min(1,R.weak+.2*power);f.freeze=.055*power;
  if(steel(f)){f.freeze=.13*power;f.heave=Math.min(1,.65*power);S.shake=Math.max(S.shake,.42*power);SFX.heavy(.5*power);buzz([55*power|0,25,45*power|0])}
  GORE.splat(f.base.x+dir.x*rnd(1.8,.8),0,f.base.z+dir.z*rnd(1.8,.8),.2,.8,Math.atan2(dir.x,dir.z))}};
// поза врага поверх его обычной анимации
function react(f,e,dt){const j=e.m.j,R=f.react;if(!j)return;R.k=Math.max(0,R.k-dt*3.4);const k=Math.sin(Math.min(1,R.k)*1.57),w=R.weak,sh=Math.sin(S.t*31)*k*.25;
 j.chest.rotation.x+=-R.x*k*.75+w*.25;j.chest.rotation.y+=R.z*k*.9;j.chest.rotation.z+=R.z*k*.35+sh*.4;j.head.rotation.x+=-R.x*k*1.15+w*.3;j.head.rotation.y+=R.z*k*1.2;j.head.rotation.z+=sh;j.jaw.rotation.x=.35+k*.7;
 for(const i of[0,1]){const sd=i?1:-1;j['s'+i].rotation.z+=sd*(k*1.2+sh);j['s'+i].rotation.x+=-R.x*k*1.1;j['e'+i].rotation.x-=k*.9;j['l'+i].rotation.x-=w*.45+(R.z*sd>0?k*.6:0);j['k'+i].rotation.x+=w*.95+k*.3}
 j.hips.position.y-=w*.24+k*.06;j.hips.rotation.z+=R.z*k*.3}
// силуэт героя остаётся там, откуда он сорвался
const ghostM=Array.from({length:5},()=>{const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:0xff2848,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});const add=(geo,x,y,sx,sy,sz)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,0);q.scale.set(sx,sy,sz);g.add(q)};add(sph,0,1.62,.17,.19,.17);add(sph,0,1.12,.27,.42,.19);add(cube,-.13,.42,.13,.8,.16);add(cube,.13,.42,.13,.8,.16);g.visible=false;scene.add(g);return{g,m,t:1}});let gk=0;
const ghost=()=>{return;const q=ghostM[gk++%ghostM.length];q.g.position.copy(pos);q.g.rotation.y=S.face;q.g.visible=true;q.t=0};
const fwd=f=>new V3(f.ux,0,f.uz);
function lethal(f,melee){f.hit=true;if(!foes.includes(f.e))return;lethalPrev(f.e,f.e.hp+1,{dir:fwd(f),crit:true,melee});S.stop=.1;const big=S.w==='shotgun';S.shake=big?1:.45;spd=1;buzz([60,30,140]);big?SFX.boom():SFX.flesh();screenBlood(3);
 if(melee&&WPN[melee]?.melee){f.freeze=Math.max(f.freeze,.16);f.heave=1;S.shake=Math.max(S.shake,.6);SFX.heavy(.8);buzz([90,30,160])}}
// ---- позы героя по ключевым кадрам ----
// кадр: [t, оружие xyz, наклон xyz, левая рука xyz, корпус xyz, таз высота, таз вперёд, правая стопа (вперёд, подъём), левая стопа, хват левой за оружие, взгляд]
const N={w:[-.24,.24,.3],r:[0,0,0],o:[.34,.12,.14],t:[0,0,0],y:-.03,z:0,l:[-.2,0,.2,0],g:0,h:0};
const P=(t,o={})=>{const q={...N,...o};return[t,[...q.w,...q.r,...q.o,...q.t,q.y,q.z,...q.l,q.g,q.h]]};
// стопы всегда на полу: ноги решаются по двум костям от таза до точки опоры
function leg(h,i,z,lift){const l=h.legs[i],k=l.userData.k,by=h.b.position.y,dz=z-h.b.position.z,dy=.07+Math.max(0,lift)-(.92+by),d=clamp(Math.hypot(dz,dy),.2,.848),a_=Math.acos(clamp((.43*.43+d*d-.42*.42)/(.86*d),-1,1)),th=-(Math.atan2(dz,-dy)+a_),kn=Math.PI-Math.acos(clamp((.43*.43+.42*.42-d*d)/(2*.43*.42),-1,1));l.rotation.x=th;k.rotation.x=kn;l.userData.f.rotation.x=-(th+kn)}
const GRIP={pistol:[.05,-.04,0],rifle:[.02,0,.4],shotgun:[.02,-.01,.42],katana:[0,0,-.17],axe:[0,0,.24],knife:[.02,0,-.06],saw:[0,.14,0]},gp=new V3;
const posing=(frames,fix)=>(f,h,t)=>{let v=key(frames,t);if(fix)v=fix(v.slice(),t);const[R,L]=h.arm;
 h.t.rotation.set(v[9],v[10],v[11]);h.b.position.y=v[12];h.b.position.z=v[13];
 h.wp.rotation.set(v[3],v[4],v[5],'YXZ');ik(R,v[0],v[1],v[2],-1);h.wp.position.copy(R.h.position);
 let ox=v[6],oy=v[7],oz=v[8];const g=v[18];if(g>0){const q=GRIP[S.w]||GRIP.knife;h.wp.updateMatrix();gp.set(q[0],q[1],q[2]).applyMatrix4(h.wp.matrix);ox=lerp(ox,gp.x,g);oy=lerp(oy,gp.y,g);oz=lerp(oz,gp.z,g)}ik(L,ox,oy,oz,1);
 leg(h,0,v[14],v[15]);leg(h,1,v[16],v[17]);if(h.head){h.head.rotation.y=v[19]-v[10]*.7;h.head.rotation.x=-v[9]*.4}};
// спокойный выход: шаг назад, стряхнуть кровь, взглянуть через плечо
const calm=T=>[P(T+.42,{w:[-.34,.24,.32],r:[.1,-.2,0],t:[.08,-.15,0]}),P(T+.58,{w:[-.44,.3,.26],r:[-.2,-.5,0],t:[0,-.3,0]}),P(T+.7,{w:[-.5,.08,.14],r:[.9,-.9,0],t:[.05,-.2,0]}),P(T+1.05,{w:[-.4,.04,.12],r:[1,-.35,0],t:[0,-.25,0],y:-.01,l:[-.1,0,.12,0],h:.5})];
// имя, последний удар, ракурсы [с какой секунды, угол, дальность, высота, куда смотреть, угол обзора], удары [секунда, что делать]
const KINDS=[
 {n:'Тысяча порезов',T:1.5,own:1,flick:1,cams:[[0,H*.75,3.4,1.5,1.15,48],[.45,-H*.6,3,.8,1.2,54],[.68,H*.55,3.4,2.3,1,50],[.9,H*1.1,4,.9,1.1,46],[1.5,H*.6,4.4,1.3,1.1,50],[2.15,H*.5,5,.9,1,48]],w:'katana',
  ev:[[.28,f=>{cut(f,.6);hit(f,1,side(f,1));SFX.slash()}],[.52,f=>{cut(f,-.7);hit(f,1,side(f,-1));SFX.slash()}],[.74,f=>{cut(f,1.4);hit(f,1,fwd(f));SFX.slash()}],[.98,f=>{cut(f,0,3.4);hit(f,1.3,fwd(f));SFX.slash()}],
   [1.5,f=>{impact(.12);for(const a of[.6,-.7,1.4,0])cut(f,a,3.4);rip(f.e,'head',side(f,.6));rip(f.e,'s0',side(f,1));rip(f.e,'s1',side(f,-1));GORE.burst(chest(f),side(f,1),1);GORE.burst(chest(f),side(f,-1),1);lethal(f,'katana')}]],
  // где стоит герой: угол вокруг врага и расстояние
  at:t=>t<.36?[0,1.2]:t<.6?[H*.7,1.2]:t<.86?[-H*.45,1.2]:t<1.06?[-H,1.15]:[Math.PI,1.7],
  face:t=>t>1.06?0:null,
  pose:posing([P(0,{g:1,w:[-.15,.2,.34],r:[-.7,0,0]}),
   P(.18,{g:1,w:[-.4,.6,.2],r:[-1,-1.3,-1.4],t:[0,-.6,0],y:-.1,l:[-.3,0,.3,0]}),P(.28,{g:1,w:[-.05,.34,.55],r:[.15,.1,-1.4],t:[.2,.05,0],y:-.14,l:[-.35,0,.42,0]}),P(.36,{g:1,w:[.22,.14,.36],r:[.5,1.3,-1.4],t:[.25,.55,0],y:-.14,l:[-.35,0,.42,0]}),
   P(.45,{g:1,w:[.18,.55,.25],r:[-.9,1.4,1.4],t:[0,.65,0],y:-.1,l:[.3,0,-.3,0]}),P(.52,{g:1,w:[-.08,.32,.55],r:[.15,-.1,1.4],t:[.2,0,0],y:-.14,l:[.42,0,-.35,0]}),P(.6,{g:1,w:[-.44,.12,.3],r:[.5,-1.3,1.4],t:[.25,-.55,0],y:-.14,l:[.42,0,-.35,0]}),
   P(.67,{g:1,w:[-.12,.82,.16],r:[-2.3,0,0],t:[-.3,0,0],y:0,l:[-.2,0,.2,0]}),P(.74,{g:1,w:[-.08,.38,.55],r:[.2,0,0],t:[.35,0,0],y:-.18,l:[-.35,0,.45,0]}),P(.82,{g:1,w:[-.08,.12,.42],r:[1,0,0],t:[.55,0,0],y:-.26,l:[-.35,0,.45,0]}),
   P(.9,{g:1,w:[.2,.3,.25],r:[0,2,-1.4],t:[.3,.8,0],y:-.3,l:[.3,0,-.3,0]}),P(.98,{w:[-.16,.34,.56],r:[0,.2,-1.4],o:[.3,.2,0],t:[.3,-.05,0],y:-.3,l:[-.3,0,.4,0]}),P(1.1,{w:[-.5,.2,.1],r:[.35,-1.9,-1.4],o:[.3,.25,.25],t:[.4,-.6,0],y:-.34,l:[-.4,0,.45,0]}),
   P(1.25,{w:[-.46,.18,.14],r:[.5,-1.7,-1],o:[.22,.1,.22],t:[.35,-.4,0],y:-.3,l:[-.4,0,.42,0]}),P(1.46,{g:1,w:[.06,.12,.28],r:[.35,2.5,0],t:[.15,.2,0],y:-.12,l:[-.25,0,.25,0],h:.35}),P(1.62,{g:1,w:[.06,.12,.28],r:[.35,2.5,0],t:[.05,.1,0],y:-.06,h:.55}),
   ...calm(1.5)])},
 {n:'Сверху вниз',T:1.15,own:1,flick:1,cams:[[0,H*.75,3.2,.9,1.1,52],[.45,H*.5,4.3,.6,1.3,60],[.95,H*.8,4.6,2,1,52],[1.65,H*.5,5,1,1,48]],
  ev:[[.22,f=>{hit(f,1,new V3(0,0,0));SFX.block()}],[.55,f=>{shock(a.set(pos.x,.1,pos.z),0x999999,3,.3,true);SFX.jump();spd=.6}],
   [1.15,f=>{const g=f.e.m.g.position;g.y=0;impact(.1);shock(a.set(g.x,.1,g.z),0x6a5a4a,2,.25,true);burst(a.set(g.x,.2,g.z),10,0x2a1c18,4,.12);for(let i=0;i<10;i++){const an=i*.628;GORE.splat(g.x+Math.sin(an)*1.6,0,g.z+Math.cos(an)*1.6,.3,1.2,an)}rip(f.e,'s0',side(f,1));rip(f.e,'s1',side(f,-1));GORE.burst(a.set(g.x,.4,g.z),fwd(f),1.6);lethal(f);puddle(g,2.4);S.shake=.6}]],
  at:()=>[0,.86],
  lift(f,t){const g=f.e.m.g.position;g.y=t<.22?0:t<.8?sm01((t-.22)/.45)*1.5:1.5*(1-clamp((t-.95)/.2,0,1)**2)},
  pose:posing([P(0,{}),P(.13,{w:[-.34,0,.14],r:[.6,0,0],o:[.3,.3,.35],t:[.4,-.35,0],y:-.3,l:[-.3,0,.3,0]}),
   P(.23,{w:[-.1,.42,.56],r:[-.7,0,0],o:[.14,.36,.5],t:[.12,.25,0],y:-.06,z:.08,l:[-.3,0,.4,0]}),P(.36,{w:[-.14,.55,.5],r:[-1.2,0,0],o:[.16,.52,.5],t:[-.1,.1,0],y:0,z:.06,l:[-.25,0,.35,0]}),
   P(.52,{w:[-.24,.2,.3],r:[.4,0,0],o:[.24,.2,.32],t:[.45,0,0],y:-.34,l:[-.25,0,.3,0]}),
   P(.74,{g:1,w:[-.1,.8,.3],r:[-1.9,0,0],t:[-.25,0,0],y:.55,l:[-.25,.55,.15,.85]}),P(.98,{g:1,w:[-.08,.95,.1],r:[-2.7,0,0],t:[-.4,0,0],y:.95,z:.05,l:[-.3,.9,.2,1.2]}),
   P(1.15,{g:1,w:[-.05,.38,.56],r:[.5,0,0],t:[.6,0,0],y:-.2,z:.08,l:[-.35,0,.42,0]}),P(1.26,{g:1,w:[-.05,.05,.5],r:[1.4,0,0],t:[.85,0,0],y:-.42,z:.06,l:[-.4,0,.42,0]}),P(1.5,{g:1,w:[-.05,.06,.48],r:[1.3,0,0],t:[.7,0,0],y:-.38,l:[-.4,0,.4,0]}),
   ...calm(1.15)])},
 {n:'Шквал ударов',T:1.35,own:1,flick:1,cams:[[0,H*.85,2.8,1.4,1.25,48],[.42,-H*.65,2.6,1.55,1.3,50],[.85,H*.5,2.8,1.1,1.2,58],[1.2,H*.95,4.2,1,1.2,46],[1.95,H*.5,5,1,1,48]],
  ev:[...[.24,.38,.52,.66,.8].map((t,i)=>[t,f=>{const c=chest(f);c.y+=rnd(.4,-.3);hit(f,.8,fwd(f),i%2);SFX.slash()}]),
   [1.1,f=>{SFX.click()}],
   [1.35,f=>{const c=chest(f);impact(.1);cut(f,.1,1.6);GORE.spray(c,fwd(f),40,6);lethal(f,'knife');f.e.kb={x:f.ux*4,z:f.uz*4}}]],
  at:t=>[0,t<.86?.88:t<1.22?1.25:.82],
  pose:posing([P(0,{}),
   // серия: нож справа, кулак слева по очереди
   ...[0,1,2,3,4].flatMap(i=>{const t=.24+i*.14,r=i%2===0,y=[.34,.45,.22,.5,.3][i];return[P(t-.07,{w:r?[-.4,y-.04,.1]:[-.2,.34,.34],o:r?[.2,.36,.36]:[.42,y,.04],r:[r?0:-.3,0,0],t:[.1,r?-.45:.45,0],y:-.14,l:[-.25,0,.3,0]}),P(t,{w:r?[-.06,y,.62]:[-.26,.34,.24],o:r?[.24,.34,.24]:[.06,y,.62],r:[r?0:-.3,0,0],t:[.26,r?.4:-.4,0],y:-.14,z:.08,l:[-.3,0,.4,0]})]}),
   P(1.02,{w:[-.45,.22,-.02],o:[.3,.45,.4],r:[0,-.3,0],t:[.2,-.95,0],y:-.3,l:[-.4,0,.35,0]}),P(1.22,{w:[-.48,.3,-.06],o:[.3,.48,.42],r:[-.1,-.3,0],t:[.15,-1.05,0],y:-.34,l:[-.45,0,.35,0]}),
   P(1.35,{w:[-.06,.34,.66],o:[.4,.2,-.1],t:[.36,.25,0],y:-.24,z:.14,l:[-.45,0,.55,0]}),P(1.55,{w:[.02,.34,.66],o:[.42,.15,-.15],t:[.3,.35,0],y:-.22,z:.12,l:[-.45,0,.55,0]}),
   ...calm(1.35)])},
 {n:'Последний патрон',T:1.45,gun:true,own:1,cams:[[0,H*.85,3.2,.8,.9,50],[.62,-H*1.05,2.6,1.6,1.15,46],[1.05,H*.85,2.6,.8,1.1,54],[1.4,H*.95,4.2,1.3,1,46],[1.95,H*.5,5,1,1,48]],
  ev:[[.36,f=>{hit(f,1.2,side(f,1));shock(a.set(f.e.m.g.position.x,.1,f.e.m.g.position.z),0x777777,2,.3,true);SFX.block()}],[.95,f=>{SFX.click()}],
   [1.45,f=>{const h=chest(f);h.y+=f.e.k.h*.3;impact(.12);SFX.gun2?.();shock(h,0xffe0a0,2.4,.2);const m=hero.muz.getWorldPosition(new V3);bolt(m,h,boltRed,.04,.12,.02);rip(f.e,'head',fwd(f));GORE.burst(h,fwd(f),1.8);lethal(f);f.e.kb={x:f.ux*6,z:f.uz*6}}]],
  at:t=>[0,t<.55?.9:S.w==='pistol'?1.1:1.45],
  lift(f,t){f.e.m.g.position.y=-.42*sm01((t-.36)/.18)*(t<1.45?1:0)},
  pose:posing([P(0,{}),P(.2,{w:[-.42,.32,.14],o:[.42,.3,.12],t:[-.05,.25,0],y:-.08,l:[-.22,0,-.05,.22]}),
   // удар ногой по колену
   P(.36,{w:[-.45,.38,.05],o:[.46,.36,0],t:[-.28,-.2,0],y:-.05,l:[-.25,0,.7,.42]}),P(.52,{w:[-.3,.25,.3],t:[.15,0,0],y:-.12,l:[-.25,0,.35,0]}),
   P(.92,{g:1,w:[-.06,.42,.6],r:[.2,0,0],t:[.12,0,0],y:-.08,l:[-.3,0,.3,0]}),P(1.4,{g:1,w:[-.06,.42,.6],r:[.22,0,0],t:[.14,0,0],y:-.09,l:[-.3,0,.3,0]}),
   P(1.53,{g:1,w:[-.06,.62,.4],r:[-.75,0,0],t:[-.2,0,0],z:-.08,y:-.06,l:[-.3,0,.3,0]}),P(1.72,{g:1,w:[-.08,.45,.5],r:[-.1,0,0],t:[0,0,0],l:[-.25,0,.25,0]}),
   P(2.05,{w:[-.34,.55,.2],r:[-1.45,0,0],t:[0,-.2,0]}),P(2.5,{w:[-.34,.55,.18],r:[-1.5,0,0],t:[0,-.3,0],l:[-.1,0,.12,0],h:.5})],
   // длинный ствол держим ближе к себе, чтобы не проткнуть голову насквозь
   (v,t)=>{if(S.w!=='pistol'&&t>.7&&t<1.9){const k=sm01((t-.7)/.2)*(1-sm01((t-1.65)/.25));v[2]=lerp(v[2],.3,k);v[18]*=1}else if(S.w==='pistol')v[18]*=t>.7&&t<1.9?1:0;return v})},
 // ---- свои добивания для топора, катаны и дробовика ----
 {n:'Раскол',wp:'axe',w:'axe',T:1.25,own:1,flick:1,cams:[[0,H*.8,3.2,1.2,1.2,50],[.45,H*.55,3.8,.6,1.4,58],[1.05,H*.95,3.6,2.2,.9,52],[1.85,H*.5,5,1,1,48]],
  ev:[[.26,f=>{cut(f,0,2.2);hit(f,1.1,side(f,1));rip(f.e,'s0',side(f,1));SFX.slash()}],[.62,f=>{hit(f,.9,fwd(f));shock(a.set(pos.x,.1,pos.z),0x999999,2.4,.25,true);SFX.block();spd=.6}],
   [1.25,f=>{const c=chest(f);impact(.14);cut(f,1.57,3.8);cut(f,1.5,3.2);rip(f.e,'head',side(f,.8));rip(f.e,'s1',side(f,-1));GORE.burst(c,side(f,1),1.6);GORE.burst(c,side(f,-1),1.6);const g=f.e.m.g.position;for(let i=0;i<9;i++)GORE.splat(g.x+f.ux*i*.4,0,g.z+f.uz*i*.4,.3,1.1-i*.07,Math.atan2(f.ux,f.uz));lethal(f,'axe');puddle(g,2);S.shake=.8}]],
  at:t=>t<.42?[H*.3,1.12]:[0,1.08],
  pose:posing([P(0,{g:1,w:[-.2,.25,.3],r:[-.8,0,0]}),
   P(.14,{g:1,w:[-.42,.42,.14],r:[-.2,-1.9,-1.4],t:[.1,-.85,0],y:-.14,l:[-.3,0,.3,0]}),P(.26,{g:1,w:[-.05,.36,.52],r:[.1,0,-1.4],t:[.22,.1,0],y:-.16,l:[-.35,0,.4,0]}),P(.38,{g:1,w:[.22,.24,.3],r:[.3,1.5,-1.4],t:[.25,.8,0],y:-.16,l:[-.35,0,.4,0]}),
   // толчок сапогом в грудь
   P(.5,{g:1,w:[-.3,.3,.2],r:[-1,0,0],t:[-.1,0,0],y:-.04,l:[-.22,0,.1,.3]}),P(.62,{g:1,w:[-.34,.42,.06],r:[-1.5,0,0],t:[-.35,0,0],y:-.03,l:[-.3,0,.72,.78]}),P(.76,{g:1,w:[-.2,.35,.3],r:[-1,0,0],t:[.15,0,0],y:-.3,l:[-.35,0,.3,0]}),
   // прыжок и удар сверху
   P(1.02,{g:1,w:[-.08,.95,.05],r:[-2.6,0,0],t:[-.4,0,0],y:.5,l:[-.3,.5,.15,.7]}),P(1.14,{g:1,w:[-.08,.95,.18],r:[-1.9,0,0],t:[-.2,0,0],y:.35,l:[-.3,.25,.3,.35]}),
   P(1.25,{g:1,w:[-.05,.5,.56],r:[.15,0,0],t:[.5,0,0],y:-.14,l:[-.35,0,.45,0]}),P(1.36,{g:1,w:[-.05,.04,.5],r:[1.25,0,0],t:[.9,0,0],y:-.4,l:[-.4,0,.45,0]}),P(1.62,{g:1,w:[-.05,.04,.5],r:[1.3,0,0],t:[.7,0,0],y:-.36,l:[-.4,0,.42,0]}),
   ...calm(1.25)])},
 {n:'Один взмах',wp:'katana',w:'katana',T:1.5,own:1,cams:[[0,H*.55,3.6,1,1.15,46],[.62,H*.95,3,1.2,1.25,48],[1.06,H*.7,4.8,1.3,1.1,52],[1.95,H*.35,4.6,1,1.1,46]],
  ev:[[.5,f=>{SFX.click();spd=.3}],[.95,f=>{spd=1;const c=chest(f);bolt(c.clone().addScaledVector(fwd(f),-3),c.clone().addScaledVector(fwd(f),3),boltBlue,.09,.5,.02);cut(f,.12,4.4);SFX.slash();SFX.zap()}],
   [1.2,f=>{SFX.click()}],[1.5,f=>{const c=chest(f);impact(.14);cut(f,.12,4.4);cut(f,.12,3.4,boltBlue);rip(f.e,'head',side(f,.4));rip(f.e,'s0',side(f,1));rip(f.e,'s1',side(f,-1));for(let i=0;i<3;i++)GORE.burst(c,side(f,i-1),1.2);lethal(f,'katana')}]],
  at:t=>t<.84?[0,1.7]:t<1?[H*.35,.95]:[Math.PI,1.9],
  face:t=>t>1.04?0:null,
  pose:posing([P(0,{g:1,w:[.06,.18,.3],r:[.2,2.4,0]}),P(.45,{g:1,w:[.08,.1,.27],r:[.3,2.5,0],t:[.45,.55,0],y:-.34,l:[-.45,0,.42,0]}),P(.82,{g:1,w:[.08,.1,.27],r:[.32,2.52,0],t:[.5,.65,0],y:-.38,l:[-.45,0,.42,0]}),
   P(.95,{w:[-.18,.36,.58],r:[0,-.45,-1.4],o:[.36,.14,.06],t:[.3,-.1,0],y:-.28,l:[-.45,0,.5,0]}),P(1.05,{w:[-.52,.4,.14],r:[-.15,-1.8,-1.4],o:[.38,.2,.05],t:[.3,-.8,0],y:-.3,l:[-.45,0,.5,0]}),
   P(1.22,{w:[-.5,.34,.14],r:[-.2,-1.8,-1.4],o:[.3,.12,.16],t:[.3,-.6,0],y:-.3,l:[-.45,0,.45,0],h:.2}),P(1.48,{g:1,w:[.06,.13,.28],r:[.3,2.5,0],t:[.2,.25,0],y:-.18,l:[-.35,0,.3,0],h:.35}),
   P(1.75,{g:1,w:[.06,.14,.28],r:[.3,2.5,0],t:[0,.05,0],l:[-.2,0,.2,0],h:.6}),P(2.7,{g:1,w:[.06,.14,.28],r:[.3,2.5,0],t:[0,0,0],l:[-.1,0,.12,0],h:.6})])},
 {n:'В упор',wp:'shotgun',gun:true,T:1.3,own:1,cams:[[0,H*.8,3,1.3,1.2,48],[.45,-H*.6,2.8,1.5,1.3,46],[.82,H*.55,3,.8,1.2,56],[1.3,H*.95,5,1.5,1,50],[2,H*.5,5,1,1,48]],
  ev:[[.3,f=>{hit(f,1.2,side(f,-1),true);SFX.block()}],[.62,f=>{hit(f,1,fwd(f));SFX.block();shock(chest(f),0xffffff,1.4,.2)}],[.98,f=>{SFX.click()}],
   [1.3,f=>{const c=chest(f);impact(.16);SFX.gun2?.();SFX.boom();shock(c,0xffffff,3,.2);shock(c,0xffb050,5,.35);const m=hero.muz.getWorldPosition(new V3);for(let i=0;i<14;i++)bolt(m,c.clone().add(new V3(f.ux*3+rnd(1.6,-1.6),rnd(1.4,-.8),f.uz*3+rnd(1.6,-1.6))),boltRed,.025,.16,.04);rip(f.e,'s0',fwd(f));rip(f.e,'s1',fwd(f));GORE.burst(c,fwd(f),2.4);lethal(f);f.fly=true;f.e.kb={x:f.ux*17,z:f.uz*17}}]],
  at:t=>[0,t<.42?.95:1.38],
  pose:posing([P(0,{g:1,w:[-.17,.22,.28]}),
   // удар прикладом в голову, затем тычок стволом
   P(.17,{g:1,w:[-.38,.55,.18],r:[-.3,.9,0],t:[0,-.75,0],y:-.08,l:[-.3,0,.25,0]}),P(.3,{g:1,w:[-.06,.56,.52],r:[.1,2.35,0],t:[.2,.45,0],y:-.1,z:.1,l:[-.35,0,.45,0]}),P(.4,{g:1,w:[.1,.45,.4],r:[.3,2.6,0],t:[.25,.75,0],y:-.14,z:.08,l:[-.35,0,.45,0]}),
   P(.52,{g:1,w:[-.3,.3,.12],r:[0,0,0],t:[0,-.35,0],y:-.1,l:[-.3,0,.3,0]}),P(.62,{g:1,w:[-.12,.34,.5],r:[0,0,0],t:[.3,.1,0],y:-.2,z:.1,l:[-.4,0,.5,0]}),P(.74,{g:1,w:[-.2,.3,.25],t:[0,-.1,0],y:-.1,l:[-.35,0,.35,0]}),
   P(.9,{g:1,w:[-.14,.34,.34],r:[-.15,0,.5],t:[.05,0,0],y:-.1,l:[-.35,0,.35,0]}),P(.99,{w:[-.14,.34,.34],r:[-.15,0,.5],o:[.06,.3,.42],t:[.05,0,0],y:-.1,l:[-.35,0,.35,0]}),P(1.1,{g:1,w:[-.13,.4,.42],t:[.15,.05,0],y:-.16,l:[-.4,0,.4,0]}),
   P(1.3,{g:1,w:[-.12,.4,.46],r:[0,0,0],t:[.18,.05,0],y:-.17,l:[-.4,0,.4,0]}),P(1.4,{g:1,w:[-.14,.55,.22],r:[-.8,0,0],t:[-.3,0,0],y:-.08,z:-.2,l:[-.45,0,.3,0]}),P(1.62,{g:1,w:[-.16,.42,.3],r:[-.2,0,0],t:[0,0,0],z:-.1,l:[-.35,0,.25,0]}),
   P(2,{w:[-.34,.45,.14],r:[-1.45,0,-.2],o:[.34,.1,.12],t:[0,-.25,0],h:.2}),P(2.5,{w:[-.34,.45,.12],r:[-1.5,0,-.2],t:[0,-.3,0],l:[-.1,0,.12,0],h:.5})])}];
// ноги чужих поз не уходят под пол
function floorFeet(h){const by=h.b.position.y,bz=h.b.position.z;for(let i=0;i<2;i++){const l=h.legs[i],t_=l.rotation.x,k=l.userData.k.rotation.x,y=.92+by-.43*Math.cos(t_)-.42*Math.cos(t_+k);if(y<.065)leg(h,i,bz-.43*Math.sin(t_)-.42*Math.sin(t_+k),0)}}
// жертву опускают — значит, она оседает на колени, а не тонет в полу
function kneel(e){const j=e.m.j,y=e.m.g.position.y;if(y>=0||!j||!j.l0)return;const L=Math.abs(j.k0.position.y)*2*(e.m.g.scale.y||1)||.85,an=Math.acos(clamp(1+y/L,.15,1));for(const i of[0,1]){j['l'+i].rotation.x-=an;j['k'+i].rotation.x+=an*2}}
const lethalPrev=damage;damage=function(e,d,o={}){const f=S.fin;if(f&&f.e===e&&!f.hit)return;
 if(!f&&store.fin!==false&&S.mode==='play'&&S.ground!==false&&!(S.domain>0)&&!S.dom2&&!S.clash&&!(S.castT>0)&&!S.punch&&!S.dash&&!S.ride&&!o.black&&!o.summon&&!o.plasma&&S.w!=='rail'&&S.w!=='plasma'&&(o.melee||o.dir)&&e.m.j&&!e.k.big&&!e.k.fixed&&!e.k.fly&&e.kind!=='riot'&&e.kind!=='bloater'&&e.m.style!=='crawl'&&e.hp>0&&Math.round(d)>=e.hp&&e.m.g.position.distanceTo(pos)<3.6){if(o.melee&&FIN.isBehind?.(e)&&back(e,o))return;if(S.t>=next&&Math.random()<.35){start(e,o);return}}
 lethalPrev(e,d,o)};
function back(e,o){if(S.w==='saw'||store.fin===false||S.fin||S.mode!=='play'||S.domain>0||S.dom2||S.clash||S.castT>0||S.ride||S.ground===false||!e.m.j||e.k.big||e.k.fixed||e.k.fly||e.kind==='riot'||e.kind==='bloater'||e.m.style==='crawl')return false;
 const fw=window.FINW?.[S.w]||S.w,w=fw==='katana'||fw==='axe'?fw:'knife',list=KINDS.map((q,i)=>i).filter(i=>KINDS[i].back&&KINDS[i].wp===w&&i!==lastBack);if(!list.length)return false;lastBack=list[Math.floor(Math.random()*list.length)];start(e,o,lastBack);return true}
let lastBack=-1;
function start(e,o,fixed){next=S.t+18;// у топора, катаны и дробовика почти всегда свой приём
 const fw=KINDS.some(q=>q.wp===S.w)?S.w:window.FINW?.[S.w]||S.w,own=KINDS.map((q,i)=>i).filter(i=>KINDS[i].wp===fw&&!KINDS[i].back&&i!==last),gen=KINDS.map((q,i)=>i).filter(i=>!KINDS[i].wp&&!KINDS[i].back&&i!==last),l_=own.length&&(fw!==S.w||S.w==='saw'||Math.random()<.88)?own:gen;let k=fixed??l_[Math.floor(Math.random()*l_.length)];last=k;const K=KINDS[k];
 const p=e.m.g.position,dx=p.x-pos.x,dz=p.z-pos.z,l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l;
 const mid=new V3(p.x,pos.y,p.z),room=s=>{const q=new V3(mid.x+uz*s*3.4,pos.y,mid.z-ux*s*3.4),x=q.x,z=q.z;collide(q,.4);return Math.hypot(q.x-x,q.z-z)};
 S.fin={k,K,e,o,t:0,hit:false,i:0,from:pos.clone(),base:p.clone(),an:0,rad:-1,cam:-1,co:0,coT:0,cr:0,look:new V3(p.x,0,p.z),ux,uz,mid,side:room(1)<=room(-1)?1:-1,w:S.w,jerk:0,freeze:0,react:{x:0,z:0,k:0,weak:0},gt:0,done:false};
 e.stun=9;e.atk=0;e.leap=null;e.jolt=.6;vel.set(0,0,0);S.inv=Math.max(S.inv,K.T+1.3);S.punch=null;S.swing=0;S.recoil=0;S.reloadT=0;hero.fl.visible=false;
 if(K.w)S.w=K.w;else if(K.gun){if(WPN[S.w].melee)S.w='pistol'}else S.w='knife';
 bars.className='on';document.body.classList.add('fin');title.textContent=K.n;SFX.slash()}
function end(){const f=S.fin;if(!f)return;for(const q of ghostM)q.g.visible=false;if(hero.head)hero.head.rotation.y=0;S.fin=null;const v=hero.v;if(v){const w=hero.wp,h=hero.arm[1].h.position,th=hero.t.rotation;v.w=[w.position.x,w.position.y,w.position.z,w.rotation.x,w.rotation.y,w.rotation.z];v.l=[h.x,h.y,h.z];v.c=[th.x,th.y,th.z];v.rw=0}bars.className='';document.body.classList.remove('fin');$('c').style.filter='';lines.style.opacity=0;spd=inv=0;S.w=f.w;if(foes.includes(f.e)){f.e.stun=0;f.e.m.g.position.y=0}else f.e.m.g.position.y=Math.max(0,f.e.m.g.position.y);hero.b.position.set(0,0,0);hero.b.rotation.set(0,0,0);camera.updateProjectionMatrix()}
const to=new V3;
const updPrev=update;update=function(dt){const f=S.fin;if(!f){updPrev(dt);return}
 const K=f.K,u=f.t-K.T,slow=f.freeze>0?.04:u>-.06&&u<.04?.25:u>=.04&&u<.45?.38:1;f.freeze=Math.max(0,f.freeze-dt);S.t+=dt;f.t+=dt*slow;const t=f.t,e=f.e;
 f.heave=Math.max(0,(f.heave||0)-dt*slow*2.4);
 if(inv>0&&(inv-=dt)<=0)$('c').style.filter='';spd=Math.max(0,spd-dt*2.6);lines.style.opacity=spd*.7;lines.style.transform=`rotate(${Math.floor(performance.now()/45)*7}deg)`;
 // место героя вокруг врага: идём по дуге (угол и расстояние отдельно), чтобы не пройти сквозь жертву
 let[an,r]=K.at(t);if(r<0){an+=Math.PI;r=-r}
 if(f.rad<0){const x=f.from.x-f.base.x,z=f.from.z-f.base.z;f.rad=Math.hypot(x,z);f.an=Math.atan2(x*f.uz-z*f.ux,-x*f.ux-z*f.uz)}
 const q=t<.2?Math.min(1,dt*slow/Math.max(dt*slow,.2-t+dt*slow)*1.6):1-Math.pow(.00001,dt*slow*2.2);let da=angDiff(an,f.an);if(Math.abs(da)>3.1)da=Math.abs(da);f.an+=da*q;f.rad+=(Math.max(f.K.back?.6:.88,r)-f.rad)*q;
 {const c=Math.cos(f.an),s=Math.sin(f.an),dx=f.ux*c+f.uz*s,dz=f.uz*c-f.ux*s;to.set(f.base.x-dx*f.rad,f.from.y,f.base.z-dz*f.rad);collide(to,.38)}
 if(t>=.2&&(f.gt-=dt)<0&&pos.distanceTo(to)>.12){f.gt=.05;ghost()}pos.copy(to);
 hero.g.position.copy(pos);let face=Math.atan2(f.base.x-pos.x,f.base.z-pos.z);const own=K.face?.(t);if(own!=null)face=Math.atan2(f.ux,f.uz)+own;S.face+=angDiff(face,S.face)*Math.min(1,dt*slow*28);hero.g.rotation.y=S.face;
 heroAnim(hero,dt,0,false);hero.b.position.set(0,0,0);K.pose(f,hero,t);
 if(t>K.T+.42&&!K.own){const k=sm01((t-K.T-.42)/.4),[L,R]=hero.arm,th=hero.t.rotation;th.set(th.x*(1-k),th.y*(1-k)-.25*k,th.z*(1-k));hero.b.position.y*=1-k;hero.b.position.z*=1-k;for(const l of hero.legs){l.rotation.x*=1-k;l.userData.k.rotation.x*=1-k}ik(L,lerp(.3,.5,k),lerp(.25,-.1,k),lerp(.45,.1,k),-1);ik(R,-.42,-.12,.08,1)}
 // оружие всегда в руке: если поза просит дальше, чем достаёт рука, оружие остаётся в кулаке
 {const h=hero.arm[0].h.position;if(hero.wp.position.distanceToSquared(h)>.0009)hero.wp.position.copy(h)}floorFeet(hero);
 if(K.flick&&!f.done&&t>K.T+.66){f.done=true;const d=a.set(f.uz,0,-f.ux).clone();GORE.spray(a.set(pos.x+d.x*.5,pos.y+1,pos.z+d.z*.5),d,14,4)}
 if(foes.includes(e)){e.m.g.rotation.y=Math.atan2(-f.ux,-f.uz);e.m.anim(e,dt*slow,0);react(f,e,dt*slow);f.jerk=Math.max(0,f.jerk-dt*7);e.m.g.position.x=f.base.x+f.ux*f.jerk*.16+rnd(f.jerk,-f.jerk)*.06;e.m.g.position.z=f.base.z+f.uz*f.jerk*.16+rnd(f.jerk,-f.jerk)*.06;e.m.g.rotation.x=-f.jerk*.2;if(f.heave>0&&e.m.j){e.m.j.chest.rotation.x+=.24*f.heave;e.m.j.head.rotation.x+=.3*f.heave}if(e.flash>0&&(e.flash-=dt)<=0)setFlash(e,false);K.lift?.(f,t);kneel(e)}
 while(f.i<K.ev.length&&t>=K.ev[f.i][0]){burst(a.set(pos.x,.1,pos.z),7,0x6a5a4a,3,.09);if(f.i===K.ev.length-1&&!K.lie&&foes.includes(e))e.m.g.rotation.x=0;K.ev[f.i++][1](f)}
 if(f.fly&&!e.rag){const q=t-K.T,far=Math.min(2.1,(e.kb?Math.hypot(e.kb.x,e.kb.z):8)*.17),k=1-(1-clamp(q/.65,0,1))**2,w=a.set(f.base.x+f.ux*far*k,0,f.base.z+f.uz*far*k);collide(w,.3);e.m.g.position.set(w.x,Math.max(0,q*6-q*q*9),w.z);e.m.g.rotation.x=-Math.sin(clamp(q/.65,0,1)*Math.PI)*.7; // заваливает тело сама анимация смерти
  if(Math.random()<.8)GORE.spray(chest(f),fwd(f),2,2)}
 for(const q of ghostM)if(q.g.visible){q.t+=dt*3.2;q.m.opacity=.45*(1-q.t);if(q.t>=1)q.g.visible=false}
 animFx(dt);if(f.t>=K.T+1.25){e.m.g.rotation.x=0;end()}};
// заслоняет ли герой жертву с этой точки
const blocked=(cx,cz,vx,vz)=>{const dx=vx-cx,dz=vz-cz,hx=pos.x-cx,hz=pos.z-cz,t=(hx*dx+hz*dz)/(dx*dx+dz*dz||1);return t>0&&t<.92&&Math.hypot(hx-dx*t,hz-dz*t)<.5};
const cv=new V3,wd=new V3,OFF=[0,.25,-.25,.5,-.5,.75,-.75,1,-1,1.3,-1.3,1.8,-1.8,2.3,-2.3,2.8,-2.8];
const camPrev=cam;cam=function(dt){const f=S.fin;if(!f||S.mode!=='play'){camPrev(dt);return}
 let n=0;const C=f.K.cams;for(let i=1;i<C.length;i++)if(f.t>=C[i][0])n=i;const[at,an,r0,y,ly,fov]=C[n],p=camera.aspect<1,age=f.t-at,cutNow=n!==f.cam;f.cam=n;
 const g=f.e.m.g.position,vy=Math.max(0,g.y),base=Math.atan2(f.ux,f.uz)+Math.PI-an*f.side+age*.22*f.side;
 // смотрим между героем и жертвой; улетающее тело провожаем взглядом
 const fly=f.hit?.75:0,bd=f.hit&&f.e.m.j?f.e.m.j.chest.getWorldPosition(cv):g,vx=lerp(f.base.x,bd.x,fly),vz=lerp(f.base.z,bd.z,fly),hw=f.hit?.47:.34,lx=vx+(pos.x-vx)*hw,lz=vz+(pos.z-vz)*hw,k=cutNow?1:Math.min(1,dt*9);
 f.look.x+=(lx-f.look.x)*k;f.look.z+=(lz-f.look.z)*k;f.look.y+=(ly+vy*.55-f.look.y)*k;
 // в кадр должны влезать оба
 const vd=base+(cutNow?0:f.co),sep=Math.abs((pos.x-vx)*Math.cos(vd)-(pos.z-vz)*Math.sin(vd)),th=Math.tan(fov*Math.PI/360)*camera.aspect;
 const want_=Math.min(p?10.5:8.5,Math.max(r0*(p?1.55:1)*(1-Math.min(.14,age*.16)),(sep*(f.hit?.56:.66)+(p?.75:.62))/th))+vy*(p?.6:1);f.cr+=(want_-f.cr)*k;const r=f.cr;
 const rise=y-f.look.y,len=Math.hypot(r,rise),eye=cv.set(f.look.x,pos.y+f.look.y,f.look.z),reach=o=>ray(eye,wd.set(Math.sin(base+o)*r/len,rise/len,Math.cos(base+o)*r/len),len+.35,'cam').t-.3;
 const open_=o=>!blocked(f.look.x+Math.sin(base+o)*r,f.look.z+Math.cos(base+o)*r,vx,vz),clear=o=>open_(o)&&reach(o)>=len*.82;
 // нет свободного ракурса — берём тот, где дальше всего до стены
 if(cutNow||!clear(f.coT))f.coT=OFF.find(clear)??OFF.reduce((b,o)=>Math.min(len,reach(o))+(open_(o)?len*.7:0)>Math.min(len,reach(b))+(open_(b)?len*.7:0)?o:b,0);f.co+=(f.coT-f.co)*(cutNow?1:Math.min(1,dt*9));
 const dir=base+f.co,k_=clamp(reach(f.co)/len,1.1/len,1);camera.position.set(f.look.x+Math.sin(dir)*r*k_,pos.y+f.look.y+rise*k_,f.look.z+Math.cos(dir)*r*k_);
 if(S.shake>0){S.shake=Math.max(0,S.shake-dt*3);camera.position.x+=rnd(S.shake,-S.shake)*.13;camera.position.y+=rnd(S.shake,-S.shake)*.13}
 // камера проседает и наезжает вместе с ударом
 const hv=f.heave||0;camera.position.y-=.14*hv;
 camera.lookAt(f.look.x,pos.y+f.look.y-.09*hv,f.look.z);const want=fov+(spd>.8?6:0)-6*hv*hv;if(Math.abs(camera.fov-want)>.1){camera.fov=want;camera.updateProjectionMatrix()}};
const clearPrev=resetCombat;resetCombat=function(){end();next=0;clearPrev()};
window.FIN={back:e=>back(e,{melee:'knife'}),posing,P,leg,KINDS,cut,hit,chest,side,fwd,lethal,impact,start,speed:v=>spd=v};
})();
