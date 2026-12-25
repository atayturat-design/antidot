// Анимация: герой с суставами (руки по двум костям), новые зомби, следы клинка, гильзы, ударные волны.
const sm01=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
// ключевые кадры: [[доля, [числа]], …]
function key(f,p){if(p<=f[0][0])return f[0][1];for(let i=1;i<f.length;i++)if(p<=f[i][0]){const[a,x]=f[i-1],[b,y]=f[i],k=sm01((p-a)/(b-a));return x.map((v,j)=>v+(y[j]-v)*k)}return f[f.length-1][1]}
Object.assign(M,{gore:mat(0x55080e,.25),bone:mat(0xb9b09a,.2),acid:mat(0x5a8a18,.5),cloth2:mat(0x101a30,.4),cloth3:mat(0x4a4e52,.4),cloth4:mat(0x3a1c06,.4),cloth5:mat(0x2a0a14,.4),brass:mat(0xd8a830,.3)});
// склеивает неподвижные части кости в один меш на материал
function bake(root){const gs=[];root.traverse(o=>{if(o.isGroup)gs.push(o)});for(const g of gs){const by=new Map();for(const o of[...g.children])if(o.isMesh&&!o.userData.noflash&&!o.userData.keep){o.updateMatrix();const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();q.applyMatrix4(o.matrix);if(!by.has(o.material))by.set(o.material,[]);by.get(o.material).push(q);g.remove(o)}for(const[m,l]of by){g.add(new THREE.Mesh(merge(l),m));for(const q of l)q.dispose()}}return root}
const named=(g,n)=>{g.name=n;return g};

// ================= ГЕРОЙ =================
const DOWN=new V3(0,-1,0),_s=new V3,_t=new V3,_el=new V3,_d=new V3,_p=new V3;
function ik(arm,tx,ty,tz,side){const L1=.3,L2=.31;_s.set(side*.3,.5,0);_t.set(tx,ty,tz);_d.copy(_t).sub(_s);const d=clamp(_d.length(),.08,L1+L2-.002);_d.normalize();_t.copy(_s).addScaledVector(_d,d);
 _p.set(side*.7,-.8,-.5);_p.addScaledVector(_d,-_p.dot(_d)).normalize();const c=clamp((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1);_el.copy(_s).addScaledVector(_d,L1*c).addScaledVector(_p,L1*Math.sqrt(1-c*c));
 arm.u.position.copy(_s);arm.u.quaternion.setFromUnitVectors(DOWN,_d.copy(_el).sub(_s).normalize());arm.f.position.copy(_el);arm.f.quaternion.setFromUnitVectors(DOWN,_d.copy(_t).sub(_el).normalize());arm.h.position.copy(_t);arm.h.quaternion.copy(arm.f.quaternion)}
function weaponModels(){const out={};const w=k=>out[k]=new THREE.Group();let g;
 g=w('pistol');mk(g,cube,M.gun,0,-.02,0,.055,.14,.07,-.25);mk(g,cube,M.metal,0,.05,.09,.06,.05,.26);const sl=new THREE.Group();mk(sl,cube,M.gun,0,.095,.08,.065,.055,.29);mk(sl,cube,M.band,0,.13,.21,.012,.014,.02);g.add(sl);g.userData.slide=sl;const mag=mk(g,cube,M.metal,0,-.08,-.01,.045,.09,.055,-.25);mag.userData.keep=true;g.userData.mag=mag;
 g=w('rifle');mk(g,cube,M.gun,0,.06,.1,.075,.11,.46);mk(g,cube,M.gun,0,-.03,0,.05,.13,.07,-.3);mk(g,cube,M.gun,0,.03,-.22,.055,.12,.22);mk(g,cube,M.metal,0,.06,.45,.05,.06,.26);mk(g,cyl,M.metal,0,.07,.66,.018,.2,.018,Math.PI/2);mk(g,cube,M.gun,0,.15,.08,.03,.05,.16);mk(g,cube,M.band,0,.06,.2,.08,.03,.05);{const m=mk(g,cube,M.metal,0,-.08,.17,.05,.18,.09,.3);m.userData.keep=true;g.userData.mag=m}
 g=w('shotgun');mk(g,cube,M.gun,0,.05,.06,.08,.12,.34);mk(g,cube,M.gun,0,-.03,-.02,.05,.13,.07,-.35);mk(g,cube,M.wood,0,0,-.24,.06,.12,.26,.2);mk(g,cyl,M.metal,0,.08,.52,.028,.58,.028,Math.PI/2);mk(g,cyl,M.metal,0,.025,.47,.022,.46,.022,Math.PI/2);{const p=new THREE.Group();mk(p,cube,M.wood,0,.02,.42,.085,.07,.2);for(let i=-1;i<2;i++)mk(p,cube,M.gun,0,.02,.42+i*.06,.09,.075,.015);g.add(p);g.userData.pump=p}
 g=w('knife');mk(g,cube,M.gun,0,0,0,.045,.06,.14);mk(g,cube,M.metal,0,0,.08,.1,.09,.025);mk(g,cube,M.white,0,.008,.23,.014,.065,.28);mk(g,cube,M.white,0,-.006,.39,.012,.04,.06,.5);
 g=w('katana');mk(g,cube,M.gun,0,0,-.08,.04,.052,.34);for(let i=0;i<5;i++)mk(g,cube,M.band,0,0,-.2+i*.06,.045,.058,.02);mk(g,cyl,M.brass,0,0,.1,.075,.022,.075,Math.PI/2);for(let i=0;i<8;i++){const k=i/8;mk(g,cube,M.white,0,k*k*.11,.17+i*.14,.014,.06-k*.012,.15,-k*.22)}mk(g,cube,M.white,0,.11,1.29,.012,.028,.08,-.5);
 return out}
const TIP={pistol:.24,rifle:.78,shotgun:.83,knife:.42,katana:1.3};
function makeHero(){const g=new THREE.Group(),b=piv(g,0,0,0);g.userData.sh=blobShadow(g,.55);
 const legs=[-1,1].map(s=>{const h=piv(b,s*.14,.92,0),k=piv(h,0,-.43,0),f=piv(k,0,-.42,0);mk(h,capsule(.125,.3),M.pants,0,-.21,0);mk(h,ball,M.pants,0,-.43,0,.11);mk(k,capsule(.1,.3),M.pants,0,-.2,0);mk(k,cube,M.gun,0,-.02,.085,.13,.12,.06);mk(f,capsule(.098,.08),M.boot,0,.04,0);mk(f,ball,M.boot,0,-.035,.075,.11,.085,.19);mk(h,cube,M.gun,s*.11,-.22,0,.06,.17,.13);h.userData.k=k;h.userData.f=f;return h});
 const t=piv(b,0,.95,0);mk(t,ball,M.pants,0,.02,0,.24,.16,.18);mk(t,capsule(.2,.22),M.shirt,0,.27,0,1.05,1,.78);mk(t,ball,M.shirt,0,.45,.01,.3,.2,.2);mk(t,cube,M.gun,0,.03,0,.46,.07,.34);for(const s of[-1,1]){mk(t,ball,M.shirt,s*.27,.5,0,.12,.11,.12);mk(t,cube,M.gun,s*.13,.34,.165,.07,.34,.03,0,0,s*.12)}mk(t,ball,M.boot,0,.34,-.21,.21,.27,.13);mk(t,cube,M.gun,0,.2,-.33,.24,.16,.08);
 const head=piv(t,0,.78,0);mk(t,capsule(.065,.08),M.skin,0,.63,0);mk(head,ball,M.skin,0,.03,.01,.165,.195,.175);mk(head,cap,M.hair,0,.055,-.012,.19,.2,.198,-.35);[[-.08,.19,.08,.09,.05,.07],[.03,.22,.05,.1,.05,.09],[.11,.17,.02,.08,.05,.08],[-.03,.2,-.09,.11,.05,.1]].forEach(q=>mk(head,ball,M.hair,...q));mk(head,new THREE.TorusGeometry(.184,.028,6,18),M.band,0,.07,0,1,1,1,Math.PI/2);
 const tail=piv(head,0,.07,-.18),tail2=piv(tail,0,-.02,-.17);for(const s of[-1,1]){mk(tail,capsule(.026,.14),M.band,s*.035,-.01,-.09,1,1,.6,1.45,0,s*.25);mk(tail2,capsule(.022,.16),M.band,s*.055,-.01,-.09,1,1,.5,1.5,0,s*.3)}
 const arms={rotation:new THREE.Euler(),position:new V3};
 const arm=[-1,1].map(s=>{const u=new THREE.Group(),f=new THREE.Group(),h=new THREE.Group();t.add(u,f,h);mk(u,capsule(.082,.22),M.shirt,0,-.14,0);mk(u,ball,M.shirt,0,-.3,0,.072);mk(f,capsule(.062,.2),M.skin,0,-.14,0);mk(f,cyl,M.gun,0,-.22,0,.072,.1,.072);mk(h,ball,M.boot,0,-.02,0,.062,.075,.05);mk(h,cube,M.boot,-s*.04,-.01,.035,.03,.07,.03);return{u,f,h}});
 const wp=piv(t,0,.3,.4),models=weaponModels();for(const k in models){models[k].visible=false;wp.add(models[k])}
 const muz=piv(wp,0,.07,.3),fl=glow(1,{color:0xffd890});fl.visible=false;muz.add(fl);
 const held=mk(t,cube,M.metal,0,0,0,.045,.09,.055);held.visible=false;held.userData.keep=true;
 bake(g);
 return{g,b,legs,t,head,tail,tail2,arms,arm,wp,models,muz,fl,held,v:null,ph:0,w:null}}

// позы: куда смотрит оружие и где левая рука
const REST={pistol:{w:[-.07,.34,.5,0,0,0],fore:[.05,-.05,.01],low:[-.26,.06,.24,.9,0,0]},
 rifle:{w:[-.16,.25,.26,0,0,0],fore:[.02,.0,.4],low:[-.14,.13,.25,.55,.55,0]},
 shotgun:{w:[-.17,.22,.24,0,0,0],fore:[.02,-.01,.42],low:[-.15,.1,.23,.6,.6,0]},
 knife:{w:[-.27,.16,.3,-.5,.15,0],free:[.2,.34,.34],low:[-.34,0,.12,.35,0,0]},
 katana:{w:[-.1,.12,.36,-.95,-.1,0],fore:[0,0,-.16],low:[-.3,.02,.14,.75,.5,0]}};
// взмахи: [доля, [wx,wy,wz, rx,ry,rz, поворот корпуса, наклон]]
const SW={knife:[
 [[0,[-.27,.2,.3,-.4,.2,0,0,0]],[.25,[-.55,.42,.05,-.3,-1.6,-1.4,-.65,-.05]],[.55,[.22,.3,.44,0,1.5,-1.4,.7,.18]],[.75,[.3,.2,.28,.2,2,-1.4,.75,.15]],[1,[-.27,.16,.3,-.5,.15,0,0,0]]],
 [[0,[-.27,.2,.3,-.4,.2,0,0,0]],[.25,[.2,.45,.2,-.2,1.7,1.4,.6,0]],[.55,[-.45,.25,.45,.1,-1.2,1.4,-.6,.15]],[.75,[-.55,.18,.25,.2,-1.8,1.4,-.7,.12]],[1,[-.27,.16,.3,-.5,.15,0,0,0]]],
 [[0,[-.27,.2,.3,-.4,.2,0,0,0]],[.3,[-.34,.3,-.05,0,0,0,-.55,-.12]],[.52,[-.08,.38,.68,.05,0,0,.45,.35]],[.72,[-.1,.36,.62,.05,0,0,.4,.3]],[1,[-.27,.16,.3,-.5,.15,0,0,0]]]],
 katana:[
 [[0,[-.1,.12,.36,-.9,0,0,0,0]],[.3,[-.45,.55,.08,-.9,-1.9,-1.45,-.85,-.1]],[.55,[.18,.24,.46,.15,1.5,-1.45,.85,.22]],[.75,[.25,.14,.3,.3,2.2,-1.45,.95,.2]],[1,[-.1,.12,.36,-.95,-.1,0,0,0]]],
 [[0,[-.1,.12,.36,-.9,0,0,0,0]],[.3,[.15,.55,.15,-1,1.9,1.4,.75,-.1]],[.55,[-.3,.18,.46,.3,-1.3,1.4,-.75,.22]],[.75,[-.4,.08,.3,.5,-2,1.4,-.85,.2]],[1,[-.1,.12,.36,-.95,-.1,0,0,0]]],
 [[0,[-.1,.12,.36,-.9,0,0,0,0]],[.32,[-.05,.92,.06,-2.5,0,0,0,-.3]],[.55,[-.05,.2,.52,.55,0,0,0,.5]],[.75,[-.05,.1,.46,.95,0,0,0,.52]],[1,[-.1,.12,.36,-.95,-.1,0,0,0]]]]};
function newV(){return{w:[-.07,.34,.5,0,0,0],l:[.05,.3,.3],r:[0,0,0],rw:0,c:[0,0,0],hd:[0,0]}}
// s — состояние (у героя это S, у двойника своё)
function heroAnim(h,dt,sp,aiming,s=S){s.animT=(s.animT||0)+dt;const t=s.animT,v=h.v||(h.v=newV());
 const wk=s.w||'pistol',R=REST[wk],melee=WPN[wk].melee;
 if(h.w!==wk){h.w=wk;for(const k in h.models)h.models[k].visible=k===wk;s.draw=.3}
 // бег: ноги, таз, хвост повязки
 const air=s.ground===false,run=clamp(sp/4,0,1.3),mx=s.vx||0,mz=s.vz||0,fw=mx*Math.sin(s.face||0)+mz*Math.cos(s.face||0),side=mx*Math.cos(s.face||0)-mz*Math.sin(s.face||0),back=fw<-1?-1:1;
 h.ph+=dt*sp*1.8*back;const ph=h.ph;
 s.land=Math.max(0,(s.land||0)-dt*4);if(s.wasAir&&!air)s.land=1;s.wasAir=air;s.flinch=Math.max(0,(s.flinch||0)-dt*3.5);
 const dash=!!s.dash,squat=Math.sin((s.land||0)*Math.PI)*.16;
 h.legs.forEach((l,i)=>{const p=ph+i*Math.PI,k=l.userData.k,f=l.userData.f,sd=i?1:-1;let a,b_;
  if(air){a=i?-1.05:.25;b_=i?1.5:.7}else if(dash){a=i?-1.1:.8;b_=i?1.2:.5}else if(sp>.5){a=-Math.sin(p)*.85*run;b_=Math.max(0,Math.cos(p))*1.35*run+.12}else{a=(i?-.22:.14);b_=.22}
  if(s.punch&&!air){a=i?.65:-.95;b_=i?.45:1.0}
  if(s.ride){a=-1.25;b_=1.35}
  a-=squat*3;b_+=squat*6;l.rotation.x+=(a-l.rotation.x)*Math.min(1,dt*22);k.rotation.x+=(b_-k.rotation.x)*Math.min(1,dt*22);f.rotation.x=-(l.rotation.x+k.rotation.x)*(air?.3:.9);l.rotation.z=sd*(sp>.5?-side*.012:.07)});
 const breathe=Math.sin(t*2.1);
 h.b.rotation.x=s.ride?.18:0;
 h.b.position.y=(air?0:Math.abs(Math.cos(ph))*.075*Math.min(1,run)-.03*Math.min(1,run))-squat*1.6-(sp<.5&&!air?.02+breathe*.008:0);h.b.position.x=sp>.5?Math.sin(ph)*.03*run:Math.sin(t*.7)*.012;
 // цели для верхней части
 let w=(aiming||sp<.5?R.w:R.low).slice(),l=null,r=null,cx=Math.min(.3,sp*.045)*back,cy=sp>.5?Math.sin(ph)*.13*run:Math.sin(t*.8)*.03,cz=-side*.03,hx=breathe*.015,hy=sp<.5&&!aiming?Math.sin(t*.5)*.35:0,rate=16;
 if(aiming&&!melee){w[3]=-(s.pitch||0);cx=cx*.4-(s.pitch||0)*.3;hx-=(s.pitch||0)*.3}
 if(!aiming&&sp>.5){w[1]+=Math.sin(ph*2)*.025;w[0]+=Math.sin(ph)*.03}
 w[1]+=breathe*.008;
 const g=h.models[wk].userData;if(g.slide)g.slide.position.z=0;if(g.pump)g.pump.position.z=0;if(g.mag)g.mag.visible=true;h.held.visible=false;
 // отдача
 const rc=s.recoil||0;if(!melee&&rc>0){const k=wk==='rifle'?.7:1.2;w[2]-=rc*.055*k;w[1]+=rc*.03*k;w[3]-=rc*(wk==='rifle'?.09:.26);cx-=rc*.07;hx-=rc*.03;rate=30;if(g.slide)g.slide.position.z=-clamp((rc-.9)*.14,0,.09)}
 if(wk==='shotgun'&&s.cool>0&&!(s.reloadT>0)){const p=1-clamp(s.cool/wRate(),0,1);if(p>.25&&p<.8){const k=Math.sin((p-.25)/.55*Math.PI);g.pump.position.z=-.14*k;w[5]+=.25*k;w[3]-=.12*k;rate=30}}
 // перезарядка
 if(s.reloadT>0&&!melee){const p=1-s.reloadT/WPN[wk].re;rate=24;const fx=w[0],fy=w[1],fz=w[2];
  if(wk==='shotgun'){w=key([[0,w],[.12,[-.12,.3,.3,-.35,.25,-1.15]],[.78,[-.12,.3,.3,-.35,.25,-1.15]],[1,w]],p);if(p>.12&&p<.78){const k=((p-.12)/.66*4)%1;l=k<.5?key([[0,[.3,-.02,.14]],[.5,[-.04,.22,.34]]],k):key([[.5,[-.04,.22,.34]],[.62,[-.08,.25,.36]],[1,[.3,-.02,.14]]],k);h.held.visible=k<.56;h.held.material=M.gore}else if(p>=.78){g.pump.position.z=-.15*Math.sin(clamp((p-.8)/.18,0,1)*Math.PI)}}
  else{w=key([[0,w],[.14,[fx*.6-.06,fy+.04,fz-.12,-.5,.25,.85]],[.7,[fx*.6-.06,fy+.04,fz-.12,-.5,.25,.85]],[.84,[fx,fy,fz-.05,-.2,0,.15]],[1,w]],p);
   l=key([[0,[0,.25,.4]],[.14,[-.02,.2,.4]],[.3,[.28,-.12,.08]],[.46,[.32,-.1,.1]],[.6,[-.04,.17,.4]],[.68,[-.06,.27,.4]],[.8,[-.05,.42,.36]],[.9,[-.02,.4,.18]],[1,[0,.3,.4]]],p);
   if(g.mag)g.mag.visible=p<.2||p>.66;h.held.visible=p>.4&&p<.66;h.held.material=M.metal;if(p>.2&&!s.dropped){s.dropped=true;debris(h.muz,'mag')}if(g.slide&&p>.8&&p<.94)g.slide.position.z=-.09*Math.sin((p-.8)/.14*Math.PI);if(p>.66&&p<.72)w[1]+=.04}}
 else s.dropped=false;
 // смена оружия
 if(s.draw>0){s.draw-=dt;const k=clamp(s.draw/.3,0,1);w[1]-=k*.3;w[3]+=k*1.3;w[0]-=k*.12}
 // удар клинком
 if(melee&&s.swing>0){const p=1-s.swing/s.swingD,q=key(SW[wk][(s.comboN||0)%3],p);w=q.slice(0,6);cy=q[6];cx=q[7]+cx*.3;hy=-q[6]*.5;rate=60}
 // бензопила: держим перед собой и пилим вперёд-назад, без взмахов
 if(wk==='saw'&&s.sawT>s.t){const c=Math.sin(t*11),j=Math.sin(t*83)*.012;w=[-.13+Math.sin(t*67)*.012,.14+j-c*.05,.27+c*.13,.16+c*.24,.04,.06];l=[.03,.27-c*.05,.33+c*.12];cy=c*.1;cx=.3+c*.07;hx=.14;hy=0;rate=45}
 // способности и бросок
 const A=s.act;if(A){A.t+=dt;const p=A.t/A.d;rate=24;
  if(A.n==='throw'){l=key([[0,[.3,.3,.2]],[.35,[.42,.82,-.25]],[.6,[.06,.62,.6]],[1,[.3,.2,.3]]],p);cy+=key([[0,[0]],[.35,[.6]],[.6,[-.5]],[1,[0]]],p)[0];cx+=key([[0,[0]],[.35,[-.15]],[.6,[.3]],[1,[0]]],p)[0]}
  if(A.n==='chain'){const k=Math.sin(clamp(p,0,1)*Math.PI);l=[.2+.25*k,.45,.25+.3*k];r=[-.2-.25*k,.45,.25+.3*k];cx+=.25*k;hx+=.1}
  if(A.n==='cast'){rate=16;w=[-.2,0,-.2,1.4,0,0];cy=0;
   if(p<.14){r=[-.6,.12,.18];l=[.6,.12,.18];hx=.25;cx=.18}
   else if(p<.4){r=[-.035,.62,.3];l=[.035,.585,.31];hx=.2;cx=-.02;cy=-.12}
   else if(p<.82){r=[-.035,.7,.32];l=[.035,.665,.33];hx=-.12;cx=-.1;cy=Math.sin(t*40)*.015}
   else{r=[-.66,.6,.12];l=[.66,.6,.12];hx=-.42;cx=-.3}}
  if(A.n==='heal'){l=key([[0,[.3,.2,.2]],[.35,[.1,.72,.16]],[.7,[.06,.66,.14]],[1,[.3,.2,.3]]],p);hx=-.3*Math.sin(p*Math.PI)}
  if(A.n==='summon'){l=key([[0,[.3,.2,.2]],[.4,[.62,.62,.2]],[1,[.55,.2,.2]]],p);cy-=.3*Math.sin(p*Math.PI)}
  if(A.n==='rage'){const k=Math.sin(clamp(p,0,1)*Math.PI);l=[.55,.08,-.12];r=[-.55,.08,-.12];hx=-.5*k;cx=-.3*k;cy+=Math.sin(t*60)*.06*k}
  if(p>=1)s.act=null}
 if(s.ride){h.b.position.y=-.12;cx=.35;w=[-.3,.22,.34,.5,.2,0];l=[.25,.25,.45]}
 if(dash){l=[.42,.16,-.35];w=[-.4,.16,-.28,1.1,-.4,0];cx=.75;hx=-.45;rate=30}
 // «Двойной пульс»
 const P=s.punch;if(P){rate=34;if(!P.done){const k=clamp(1-P.t/(P.d0||.3),0,1);r=key([[0,[-.34,.3,.1]],[.55,[-.52,.34,-.3]],[1,[-.42,.4,-.2]]],k);l=[.14,.5,.46];cy=-.9*sm01(k*1.6);cx=.34;hy=.5;w=[.25,-.05,-.25,1.3,.6,0]}
  else{const k=(performance.now()-P.hitAt)/1000;r=[-.04,.44,.66];l=[.38,.2,-.18];cy=.72-k*.4;cx=.42;hy=-.35;w=[.3,-.05,-.25,1.3,.6,0];rate=60}}
 if(s.flinch>0){cx-=s.flinch*.4;cz+=Math.sin(t*31)*s.flinch*.12;hx-=s.flinch*.3}
 // сглаживание и сборка
 const k=Math.min(1,dt*rate),mix=(a_,b_)=>{for(let i=0;i<a_.length;i++)a_[i]+=(b_[i]-a_[i])*k};
 mix(v.w,w);h.wp.position.set(v.w[0],v.w[1],v.w[2]);h.wp.rotation.set(v.w[3],v.w[4],v.w[5],'YXZ');h.wp.updateMatrix();
 const onW=p=>_d.set(p[0],p[1],p[2]).applyMatrix4(h.wp.matrix);
 if(!l)l=R.fore?onW(R.fore).toArray():sp>.5&&!aiming?[.36,.12,Math.sin(ph)*.28*back]:R.free||[.34,0,.05];
 mix(v.l,l);if(r){mix(v.r,r);v.rw=Math.min(1,v.rw+dt*14)}else v.rw=Math.max(0,v.rw-dt*7);
 let rx=v.w[0],ry=v.w[1],rz=v.w[2];if(v.rw>0){rx=lerp(rx,v.r[0],v.rw);ry=lerp(ry,v.r[1],v.rw);rz=lerp(rz,v.r[2],v.rw)}
 mix(v.c,[cx,cy,cz]);h.t.rotation.set(v.c[0],v.c[1],v.c[2]);h.t.scale.y=1+breathe*.008;mix(v.hd,[hx,hy]);h.head.rotation.set(v.hd[0]-v.c[0]*.6,v.hd[1]-v.c[1]*.7,-v.c[2]*.5);
 ik(h.arm[0],rx,ry,rz,-1);ik(h.arm[1],v.l[0],v.l[1],v.l[2],1);h.held.position.copy(h.arm[1].h.position);h.held.position.y-=.05;
 h.wp.visible=!(s.act&&s.act.n==='cast');
 h.muz.position.set(0,.07,TIP[wk]);
 const fl=.25+Math.min(1.1,sp*.13)+(dash?.5:0);h.tail.rotation.x=fl-1.35+Math.sin(t*9)*.14*(.4+run);h.tail2.rotation.x=Math.sin(t*9-1.4)*.3*(.4+run);h.tail.rotation.y=Math.sin(t*5.3)*.2-side*.03}
function heroDeath(dt){S.dead=(S.dead||0)+dt;const k=sm01(S.dead/.45),m=sm01((S.dead-.35)/.6),h=hero;
 h.legs.forEach((l,i)=>{l.rotation.x=lerp(-.1,i?-.25:.35,k)*(1-m);l.userData.k.rotation.x=lerp(.2,1.9,k)*(1-m*.7);l.userData.f.rotation.x=0});
 h.b.position.y=-.42*k+m*.12;h.b.rotation.x=m*1.42;h.b.position.z=m*-.5;h.t.rotation.set(k*.35*(1-m),k*.3,k*.15);h.head.rotation.x=.5*k;h.wp.visible=S.dead<.3;ik(h.arm[0],-.42,lerp(.2,.6,m),.1,-1);ik(h.arm[1],.45,lerp(0,.55,m),.05,1)}

// ================= ЭФФЕКТЫ ДВИЖЕНИЯ =================
// гильзы и пустые магазины
const scraps=Array.from({length:26},()=>{const m=new THREE.Mesh(cube,M.brass);m.visible=false;scene.add(m);return{m,v:new V3,l:0,r:0}});let sci=0;
function debris(from,kind){const q=scraps[sci=(sci+1)%26];from.getWorldPosition(q.m.position);const mag=kind==='mag';if(!mag){q.m.position.x-=Math.sin(S.face)*.3;q.m.position.z-=Math.cos(S.face)*.3}q.m.material=mag?M.metal:kind==='shell'?M.gore:M.brass;q.m.scale.set(mag?.05:.025,mag?.12:.025,mag?.07:.06);q.v.set(-Math.cos(S.face)*(mag?0:rnd(2.6,1.6))+rnd(.4,-.4),mag?0:rnd(3,1.8),Math.sin(S.face)*(mag?0:rnd(2.6,1.6)));q.l=1.6;q.r=rnd(18,8);q.m.visible=true}
// след клинка
const TN=16,trailG=new THREE.BufferGeometry();trailG.setAttribute('position',new THREE.BufferAttribute(new Float32Array((TN-1)*18),3));trailG.setAttribute('color',new THREE.BufferAttribute(new Float32Array((TN-1)*24),4));
const trail=new THREE.Mesh(trailG,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:false}));trail.frustumCulled=false;scene.add(trail);const tp=[];
function trailTick(){const w=WPN[S.w];const on=w.melee&&S.swing>0&&1-S.swing/S.swingD>.2&&1-S.swing/S.swingD<.8;if(on){hero.g.updateMatrixWorld(true);const a_=new V3(0,0,S.w==='katana'?.3:.1).applyMatrix4(hero.wp.matrixWorld),b_=new V3(0,.05,TIP[S.w]+.12).applyMatrix4(hero.wp.matrixWorld);const last=tp[0];if(last)for(const k of[.34,.67])tp.unshift([last[0].clone().lerp(a_,k),last[1].clone().lerp(b_,k)]);tp.unshift([a_,b_])}else tp.splice(Math.max(0,tp.length-3));tp.length=Math.min(tp.length,TN);
 const P=trailG.attributes.position.array,C=trailG.attributes.color.array;P.fill(0);C.fill(0);let o=0,n=0;const rgb=S.w==='katana'?[1,.08,.14]:[1,1,1];for(let i=0;i+1<tp.length;i++){const f=(1-i/TN)**2,g_=(1-(i+1)/TN)**2,q=[[tp[i][0],f*.25],[tp[i][1],f],[tp[i+1][1],g_],[tp[i][0],f*.25],[tp[i+1][1],g_],[tp[i+1][0],g_*.25]];for(const[p,c]of q){P[o]=p.x;P[o+1]=p.y;P[o+2]=p.z;o+=3;C[n]=rgb[0];C[n+1]=rgb[1];C[n+2]=rgb[2];C[n+3]=c*.9;n+=4}}trailG.attributes.position.needsUpdate=trailG.attributes.color.needsUpdate=true}
// ударные волны и трещины
const waves=[],waveG=new THREE.RingGeometry(.82,1,48);
function shock(p,color,size,dur=.4,flat=false){const m=new THREE.Mesh(waveG,new THREE.MeshBasicMaterial({color,transparent:true,side:THREE.DoubleSide,depthWrite:false,fog:false}));m.position.copy(p);if(flat){m.rotation.x=-Math.PI/2;m.position.y=.06}else m.lookAt(camera.position);m.scale.setScalar(.1);scene.add(m);waves.push({m,t:0,d:dur,size})}
// остаточные образы при рывке
const images=[];
function afterImage(color=0x6a0814){const c=hero.g.clone(true),m=new THREE.MeshBasicMaterial({color,transparent:true,opacity:.45,depthWrite:false});const kill=[];c.traverse(o=>{if(o.isSprite||o.userData.noflash)kill.push(o);else if(o.isMesh)o.material=m});for(const o of kill)o.parent?.remove(o);scene.add(c);images.push({c,m,t:.3})}
let auraT=0;
function animFx(dt){
 for(const q of scraps)if(q.m.visible){q.l-=dt;q.v.y-=12*dt;q.m.position.addScaledVector(q.v,dt);q.m.rotation.x+=q.r*dt;q.m.rotation.z+=q.r*.6*dt;if(q.m.position.y<.03){q.m.position.y=.03;q.v.set(q.v.x*.4,Math.abs(q.v.y)*.3,q.v.z*.4);q.r*=.5}if(q.l<0)q.m.visible=false}
 for(const w of[...waves]){w.t+=dt;const k=w.t/w.d;w.m.scale.setScalar(.1+w.size*(1-(1-k)*(1-k)));w.m.material.opacity=1-k;if(k>=1){scene.remove(w.m);w.m.material.dispose();waves.splice(waves.indexOf(w),1)}}
 for(const i of[...images]){i.t-=dt;i.m.opacity=i.t*1.4;if(i.t<=0){scene.remove(i.c);i.m.dispose();images.splice(images.indexOf(i),1)}}
 if(S.mode!=='play')return;trailTick();
 if((S.dash||(S.punch&&!S.punch.done))&&(auraT-=dt)<0){auraT=.045;afterImage(S.punch?0x8a0a18:0x202838)}
 // чёрные искры на кулаке
 if(S.punch||S.zone>0){hero.g.updateMatrixWorld(true);const f=hero.arm[0].h.getWorldPosition(new V3);if(Math.random()<(S.punch?.9:.25)){const e=f.clone().add(new V3(rnd(.45,-.45),rnd(.45,-.45),rnd(.45,-.45)));bolt(f,e,Math.random()<.5?boltBlack:boltRed,.022,.07,.14)}}}
// эффект чёрной молнии поверх обычного
function bfCamera(dt){S.bfCam-=dt;const c=S.bfAt,dx=c.x-pos.x,dz=c.z-pos.z,d=Math.hypot(dx,dz)||1,k=clamp(1-S.bfCam/.75,0,1),sx=-dz/d,sz=dx/d,far=(camera.aspect<1?6.2:4.2)-k*.7,mx=(pos.x+c.x)/2,mz=(pos.z+c.z)/2;camera.position.set(mx+sx*far-dx/d*2,pos.y+2.5-k*.3,mz+sz*far-dz/d*2);if(S.shake>0){camera.position.x+=rnd(S.shake,-S.shake)*.18;camera.position.y+=rnd(S.shake,-S.shake)*.18}camera.lookAt(mx,pos.y+1,mz)}
