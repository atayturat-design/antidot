// Крафт: рельсотрон, бензопила, плазмомёт и реликты — особые приёмы на одной кнопке.
(()=>{
WPN.rail={n:'Рельсотрон',dmg:60,rate:1.1,mag:5,re:2.2,pack:10,price:90};
WPN.saw={n:'Бензопила',melee:1,dmg:17,rate:.12,range:2.5,arc:1.3};
WPN.plasma={n:'Плазмомёт',dmg:55,rate:.72,mag:8,re:2,pack:16,price:80};
const NEW=['rail','saw','plasma'];
Object.assign(window.FORGE,{rail:{d:'Пробивает насквозь всех на линии выстрела',cost:{scrap:14,wire:5,steel:4,core:2},t:720},
 saw:{d:'Режет без остановки, искры и брызги. С убитых подлечивает',cost:{scrap:16,part:8,bone:4,steel:2},t:600},
 plasma:{d:'Сгусток взрывается и оставляет горящую лужу',cost:{chem:12,wire:4,venom:5,core:3},t:780}});
FINW.saw='katana';TIP.rail=1;TIP.saw=.9;TIP.plasma=.7;
const copy=r=>({w:r.w.slice(),fore:r.fore.slice(),low:r.low.slice()});
REST.rail=copy(REST.rifle);REST.plasma=copy(REST.rifle);REST.saw=copy(REST.rifle);SW.saw=[SW.katana[2],SW.katana[2],SW.katana[2]];
const lit=c=>new THREE.MeshBasicMaterial({color:c,fog:false}),cyan=lit(0x50e0ff),lime=lit(0x8aff50),red=lit(0xd01828),steel=lit(0xc8d0dc);
function extra(out){let g=out.rail=new THREE.Group();
 mk(g,cube,M.gun,0,.04,0,.09,.14,.36);mk(g,cube,M.gun,0,-.06,-.04,.05,.13,.07,-.3);mk(g,cube,M.gun,0,.02,-.25,.06,.11,.18);for(const s of[-1,1]){mk(g,cube,M.metal,s*.042,.07,.52,.022,.06,.68);mk(g,cube,cyan,s*.056,.07,.52,.004,.014,.66)}
 for(let i=0;i<5;i++)mk(g,cube,M.gun,0,.07,.26+i*.14,.11,.085,.03);mk(g,cube,cyan,0,.07,.5,.018,.018,.62);mk(g,cube,M.metal,0,.15,.02,.035,.035,.18);
 g=out.saw=new THREE.Group();mk(g,cube,red,0,.02,0,.14,.16,.24);mk(g,cube,M.gun,0,.14,0,.04,.04,.2);mk(g,cube,M.gun,0,-.07,-.12,.045,.12,.06,-.3);mk(g,cyl,M.metal,.085,.03,-.02,.04,.03,.04,0,0,Math.PI/2);
 mk(g,cube,steel,0,.02,.48,.022,.11,.7);mk(g,cyl,steel,0,.02,.83,.055,.022,.055,0,0,Math.PI/2);for(let i=0;i<10;i++)for(const s of[-1,1])mk(g,cube,M.gun,0,.02+s*.063,.18+i*.068,.03,.028,.03,.78);
 g=out.plasma=new THREE.Group();mk(g,cube,M.gun,0,.04,.04,.11,.14,.34);mk(g,cube,M.gun,0,-.06,-.02,.05,.13,.07,-.3);mk(g,cube,M.gun,0,.02,-.22,.06,.1,.16);mk(g,ball,lime,0,.13,.0,.07,.07,.07);mk(g,cyl,M.metal,0,.06,.34,.06,.22,.06,Math.PI/2);for(let i=0;i<3;i++)mk(g,cyl,lime,0,.06,.27+i*.08,.068,.018,.068,Math.PI/2);mk(g,ball,lime,0,.06,.48,.045,.045,.03);
 return out}
const modelsPrev=weaponModels;weaponModels=function(){return extra(modelsPrev())};
{const add=extra({});for(const k in add){add[k].visible=false;hero.wp.add(add[k]);hero.models[k]=add[k]}}
// в магазине их нет, пока не собраны
const shopPrev=drawShop;drawShop=function(){shopPrev();if(shopTab!=='weapon')return;for(const el of[...$('goods').children])if(NEW.some(k=>!meta.own[k]&&el.textContent.startsWith(WPN[k].n)))el.remove()};

// ---------- общие эффекты: всё создаётся один раз ----------
const glowM=(c,o=.8)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,depthWrite:false,blending:THREE.AdditiveBlending,fog:false});
const sphG=new THREE.SphereGeometry(1,10,8),cylG=new THREE.CylinderGeometry(1,1,1,10,1,true),discG=new THREE.CircleGeometry(1,24).rotateX(-Math.PI/2),spikeG=new THREE.ConeGeometry(1,1,5).translate(0,.5,0);
const live=[],spare={};
// эффект из запаса: не создаём новые меши во время боя
function fx(type,make,life,tick,end){const pool=spare[type]||(spare[type]=[]),o=pool.pop()||make();o.visible=true;scene.add(o);live.push({o,type,t:0,life,tick,end});return live[live.length-1]}
const free_=q=>{scene.remove(q.o);(spare[q.type]||(spare[q.type]=[])).push(q.o);const i=live.indexOf(q);if(i>=0)live.splice(i,1)};
const mesh=(g,m)=>{const o=new THREE.Mesh(g,m);o.userData.noflash=true;o.frustumCulled=false;return o};
const P=new V3,D=new V3,C=new V3,dum=new THREE.Object3D;
const flat=(e,p)=>Math.hypot(e.m.g.position.x-p.x,e.m.g.position.z-p.z);
function blast(p,r,dmg,o={}){for(const e of[...foes]){if(flat(e,p)>r+e.k.r)continue;damage(e,dmg,{dir:D.set(e.m.g.position.x-p.x,0,e.m.g.position.z-p.z).normalize().clone(),...o});if(!e.k.big&&!e.k.fixed&&o.push){e.kb={x:D.x*o.push,z:D.z*o.push};e.stun=Math.max(e.stun||0,o.stun||.4)}}}
let noHead=false;
// плазма жжёт тело: ни надписи «в голову», ни оторванной головы
const ripPrev=rip;rip=function(e,name,dir){if(noHead&&name==='head')return false;return ripPrev(e,name,dir)};
const headPrev=damage;damage=function(e,d,o={}){if(!o.plasma)return headPrev(e,d,o);const was=noHead;noHead=true;try{headPrev(e,d,o.crit?{...o,crit:false}:o)}finally{noHead=was}};
const aimDir=t=>{if(t){center(t,C);return D.copy(C).sub(muzzle).normalize()}return D.set(Math.sin(S.face),0,Math.cos(S.face))};
const ammo=w=>{if(S.reloadT>0)return false;if(!(meta.mag[w]>0)){reload();return false}if(!(S.domain>0))meta.mag[w]--;S.cool=wRate();hero.g.updateMatrixWorld(true);hero.muz.getWorldPosition(muzzle);window.NOISE?.(pos.x,pos.z,30);return true};
const after=w=>{if(!(meta.mag[w]>0))reload()};

// ---- рельсотрон ----
const railA=glowM(0x2aa0ff,.7),railB=glowM(0xeaffff,1);
const railMake=()=>{const g=new THREE.Group();for(const[m,w]of[[railA,.22],[railB,.06]]){const o=mesh(cylG,m);o.rotation.x=Math.PI/2;o.scale.set(w,1,w);o.position.z=.5;g.add(o)}return g};
function rail(t){if(!ammo('rail'))return;S.recoil=3.2;S.shake=Math.max(S.shake,.7);S.stop=.05;buzz([50,20,90]);SFX.flash();SFX.gun2();
 const d=aimDir(t).clone(),len=Math.min(45,ray(muzzle,d,45).t),to=muzzle.clone().addScaledVector(d,len);
 const q=fx('rail',railMake,.35,(q,k)=>{const w=1-k;q.o.scale.x=q.o.scale.y=w*(1+Math.sin(k*40)*.15)});q.o.position.copy(muzzle);q.o.lookAt(to);q.o.scale.set(1,1,len);
 for(let i=1;i<len;i+=1.6){P.copy(muzzle).addScaledVector(d,i);burst(P,3,i%3<1.6?0x50e0ff:0xffffff,3,.07)}shock(muzzle.clone().addScaledVector(d,.8),0x50e0ff,1.6,.2);
 const fx_=d.x,fz=d.z,l=Math.hypot(fx_,fz)||1;for(const e of[...foes]){center(e,C);const x=C.x-muzzle.x,z=C.z-muzzle.z,al=(x*fx_+z*fz)/l;if(al<0||al>len+.5||Math.abs(x*fz-z*fx_)/l>.8+e.k.r)continue;burst(C,8,0x9ae8ff,6,.1);damage(e,wDmg(),{dir:d.clone()})}
 after('rail')}
// ---- плазмомёт ----
const plA=glowM(0x60ff40,.85),plB=glowM(0xf0ffd0,1),poolM=glowM(0x50d020,.45);
const ballMake=()=>{const g=new THREE.Group(),o=mesh(sphG,plA),i=mesh(sphG,plB);o.scale.setScalar(.3);i.scale.setScalar(.15);g.add(o,i);return g};
function boom(p){const y=S.by||0;shock(a.set(p.x,y+.2,p.z),0x8aff50,7,.45,true);shock(a.set(p.x,y+.3,p.z),0xffffff,3.5,.22,true);burst(p,36,0x8aff50,11,.16);burst(p,16,0xffffff,8,.1);SFX.boom();S.shake=Math.max(S.shake,.5);
 noHead=true;blast(p,3.4,wDmgOf('plasma'),{push:7,burn:true,plasma:true});noHead=false;const at_={x:p.x,z:p.z};let next=.3;
 const q=fx('pool',()=>mesh(discG,poolM),2.6,(q,k,dt)=>{q.o.scale.setScalar(2.4*Math.min(1,k*8)*(1-Math.max(0,k-.7)/.3));if(Math.random()<dt*20)burst(P.set(at_.x+rnd(2,-2),y+.2,at_.z+rnd(2,-2)),2,0x8aff50,2.5,.1);if((next-=dt)<=0){next=.4;noHead=true;blast(at_,2.4,14,{burn:true,plasma:true});noHead=false}});q.o.position.set(p.x,y+.07,p.z);q.o.scale.setScalar(.1)}
const wDmgOf=w=>{const was=S.w;S.w=w;const v=wDmg();S.w=was;return v};
function plasma(t){if(!ammo('plasma'))return;S.recoil=2;S.shake=Math.max(S.shake,.25);buzz(30);snd('sawtooth',700,90,.3,.18);snd('sine',220,60,.25,.25);
 const d=aimDir(t).clone();const q=fx('plasma',ballMake,1.3,(q,k,dt)=>{const p=q.o.position,n=24*dt,hitWall=ray(p,d,n+.3).t<n+.25;p.addScaledVector(d,n);q.o.scale.setScalar(1+Math.sin(k*60)*.15);burst(p,1,0x8aff50,1.5,.09);
   if(hitWall||p.y<(S.by||0)+.15||foes.some(e=>{center(e,C);return C.distanceTo(p)<.55+e.k.hit}))q.t=q.life},q=>boom(q.o.position.clone()));q.o.position.copy(muzzle).addScaledVector(d,.6);after('plasma')}
// ---- бензопила ----
let sawSnd=0;
function saw(){S.cool=wRate();S.sawT=S.t+.2;S.lastSwing=S.t;S.shake=Math.max(S.shake,.08);
 if(S.t>sawSnd){sawSnd=S.t+.14;snd('sawtooth',130,95,.16,.14);snd('square',62,55,.16,.08);snd('noise',1800,900,.14,.08,1)}
 const fx_=Math.sin(S.face),fz=Math.cos(S.face);P.set(pos.x+fx_*1.15,pos.y+1.15,pos.z+fz*1.15);if(Math.random()<.5)burst(P,2,0xffd060,6,.05);let n=0;
 for(const e of[...foes]){const dx=e.m.g.position.x-pos.x,dz=e.m.g.position.z-pos.z,d=Math.hypot(dx,dz);if(d>WPN.saw.range+e.k.r||d>e.k.r+.6&&Math.acos(clamp((dx*fx_+dz*fz)/d,-1,1))>WPN.saw.arc)continue;n++;const was=e.hp;damage(e,wDmg(),{melee:'saw',dir:D.set(fx_,0,fz).clone()});burst(center(e,C),3,0x8a0a14,5,.11);if(was>0&&e.hp<=0&&S.hp>0)S.hp=Math.min(st.max,S.hp+st.max*.02)}
 if(n)buzz(12)}
const firePrev=fire;fire=function(t){const w=S.w,held=window.SWORDS?.G&&(SWORDS.G.held||SWORDS.G.pull);
 if(NEW.includes(w)&&!held&&!(window.XNET?.N.on&&XNET.N.mode==='duel'))return w==='rail'?rail(t):w==='plasma'?plasma(t):saw();return firePrev(t)};

// ---------- реликты ----------
const owned=()=>meta.relab||(meta.relab={});
const meteorA=glowM(0xff7a18,.85),rock=mat(0x2a120a,.9),pillA=glowM(0xffc838,.45),pillB=glowM(0xfff6d0,.9),spikeM=mat(0x4a040c,.35),spikeT=glowM(0xff2838,.85);
const goal=()=>{const t=aim(.3)||nearest(18);return t?t.m.g.position.clone().setY(S.by||0):new V3(pos.x+Math.sin(S.face)*7,S.by||0,pos.z+Math.cos(S.face)*7)};
const REL={
 meteor:{n:'Метеорит',cd:26,d:'Огненная глыба с неба: взрыв и пожар вокруг',cost:{scrap:10,chem:10,core:3,steel:3},t:720,cast(){const to=goal(),from=to.clone().add(P.set(9,17,-7));SFX.cast();
   const q=fx('meteor',()=>{const g=new THREE.Group(),r=mesh(sph,rock),h=mesh(sphG,meteorA);r.scale.setScalar(.95);h.scale.setScalar(1.45);g.add(r,h);return g},.95,(q,k)=>{q.o.position.lerpVectors(from,to,k*k);q.o.rotation.x+=.3;burst(q.o.position,4,k%.1<.05?0xff5a10:0xffc040,3,.2)},
    ()=>{for(let i=0;i<4;i++)shock(a.set(to.x,to.y+.1+i*.07,to.z),i%2?0xffffff:0xff6a10,6+i*4,.35+i*.12,true);burst(P.copy(to).setY(to.y+.4),60,0xff6a10,15,.25);burst(P,30,0x1a0c06,11,.3);SFX.boom();SFX.gong();S.shake=1.8;S.stop=.12;buzz([120,40,200]);
     blast(to,7,230,{push:13,stun:1.6});for(const e of foes)if(flat(e,to)<9)window.IGNITE?.(e)});q.o.position.copy(from)}},
 spikes:{n:'Кровавые шипы',cd:18,d:'Шипы из земли полосой вперёд. С задетых подлечивает',cost:{bone:10,venom:4,soul:3},t:600,cast(){const fx_=Math.sin(S.face),fz=Math.cos(S.face),ox=pos.x,oz=pos.z,y=S.by||0,seen=new Set();let n=0,healed=0;S.act={n:'rage',t:0,d:.6};SFX.cast();
   // все 42 шипа — два вызова отрисовки
   const q=fx('spk',()=>{const g=new THREE.Group();for(const m of[spikeM,spikeT]){const o=new THREE.InstancedMesh(spikeG,m,42);o.userData.noflash=true;o.frustumCulled=false;g.add(o)}return g},1.5,(q,k)=>{const t=q.t;
     while(n<14&&t>n*.036){const d=1.6+n*1.05,x=ox+fx_*d,z=oz+fz*d;for(let j=-1;j<2;j++)q.list.push({x:x+fz*j*.75+rnd(.2,-.2),z:z-fx_*j*.75+rnd(.2,-.2),h:rnd(2.6,1.3)*(j?.65:1),rz:j*-.25,rx:rnd(.2,-.2),t0:t});n++;
      burst(P.set(x,y+.3,z),8,0x8a0a14,6,.13);if(n%3===1){shock(a.set(x,y+.1,z),0xff2838,3,.3,true);SFX.slam?.();S.shake=Math.max(S.shake,.5)}
      for(const e of[...foes])if(!seen.has(e)&&Math.hypot(e.m.g.position.x-x,e.m.g.position.z-z)<1.7+e.k.r){seen.add(e);damage(e,100,{dir:D.set(fx_,0,fz).clone()});e.stun=Math.max(e.stun||0,e.k.big?.2:1.2);if(!e.k.big&&!e.k.fixed)e.toss=.7;if(healed<5){healed++;S.hp=Math.min(st.max,S.hp+st.max*.03)}}}
     const[m1,m2]=q.o.children;q.list.forEach((s,i)=>{const u=(t-s.t0)/.75,h=u>=1?0:s.h*Math.min(1,u*7)*(1-Math.max(0,u-.65)/.35);dum.position.set(s.x,y,s.z);dum.rotation.set(s.rx,0,s.rz);dum.scale.set(.32,Math.max(.001,h),.32);dum.updateMatrix();m1.setMatrixAt(i,dum.matrix);dum.scale.set(.1,Math.max(.001,h*1.12),.1);dum.updateMatrix();m2.setMatrixAt(i,dum.matrix)});
     for(const m of[m1,m2]){m.count=q.list.length;m.instanceMatrix.needsUpdate=true}});q.list=[];for(const m of q.o.children)m.count=0}},
 sun:{n:'Луч рассвета',cd:30,d:'Столб света с неба сам идёт за врагами 4 секунды',cost:{wire:5,soul:5,heart:1,steel:2},t:900,cast(){const p=goal();let next=0;SFX.cast();SFX.gong();S.shake=.8;
   const q=fx('sun',()=>{const g=new THREE.Group();for(const[m,w]of[[pillA,1.5],[pillB,.45]]){const o=mesh(cylG,m);o.scale.set(w,26,w);o.position.y=13;g.add(o)}return g},4,(q,k,dt)=>{const t=nearest(22);if(t){const v=D.copy(t.m.g.position).sub(q.o.position).setY(0),l=v.length();if(l>.1)q.o.position.addScaledVector(v.normalize(),Math.min(l,9*dt))}
     const w=Math.min(1,k*10)*Math.min(1,(1-k)*8);q.o.scale.set(w*(1+Math.sin(k*90)*.1),1,w*(1+Math.sin(k*90)*.1));burst(P.copy(q.o.position).add(D.set(rnd(1.4,-1.4),rnd(.6),rnd(1.4,-1.4))),2,0xffe070,7,.1);
     if((next-=dt)<=0){next=.2;shock(a.set(q.o.position.x,q.o.position.y+.1,q.o.position.z),0xffd050,3.4,.3,true);S.shake=Math.max(S.shake,.25);blast(q.o.position,2.3,32)}});q.o.position.copy(p)}}};
const sel=()=>owned()[meta.relsel]?meta.relsel:Object.keys(REL).find(k=>owned()[k]);
AB.relic={n:'Реликт',cd:20,d:'Особый приём из мастерской'};BTN.push('relic');MOVABLE.push('ab-relic');
const btn=document.createElement('button');btn.id='ab-relic';btn.className='ab';btn.hidden=true;btn.innerHTML='<i></i><span>Реликт</span><em></em>';$('hud').append(btn);
btn.addEventListener('pointerdown',v=>{v.preventDefault();if(!editing)useAb('relic')});
const css=document.createElement('style');css.textContent='#ab-relic{right:190px;bottom:200px;width:64px;height:64px;background:radial-gradient(circle at 50% 25%,#ff9a30,#3a0c04 72%);border-color:#ffd080}#ab-relic span{font-size:8px}';document.head.append(css);
const usePrev=useAb;useAb=function(id){if(id!=='relic')return usePrev(id);const k=sel();if(!k||S.mode!=='play'||S.castT>0||S.fin||S.cds.relic>0)return;meta.ab.relic=1;AB.relic.cd=REL[k].cd;audio();say(REL[k].n,900);REL[k].cast();usePrev(id)};
const hudPrev=hudCombat;hudCombat=function(){const k=sel();meta.ab.relic=k?1:0;if(k){AB.relic.cd=REL[k].cd;const s=btn.children[1],t=REL[k].n.split(' ').pop();if(s.textContent!==t)s.textContent=t}hudPrev()};
window.FORGE_X=Object.entries(REL).map(([k,r])=>({id:'ab:'+k,n:'Реликт «'+r.n+'»',sec:'abil',cost:r.cost,t:r.t,d:()=>r.d+` · откат ${r.cd} с`,
 ok:()=>!owned()[k]&&!(meta.craftq||[]).some(q=>q.id==='ab:'+k),do(){owned()[k]=1;meta.relsel=k;meta.ab.relic=1},
 has:()=>!!owned()[k],on:()=>sel()===k,use(){meta.relsel=k;save()}}));
window.RELICT={list:REL,give(k){owned()[k]=1;meta.relsel=k;meta.ab.relic=1}};

const updPrev=update;update=function(dt){updPrev(dt);if(S.mode!=='play'||S.fin||S.pick)return;const s=S.stop>0?dt*.3:dt;
 for(const q of[...live]){if(!live.includes(q))continue;q.t+=s;const k=Math.min(1,q.t/q.life);q.tick?.(q,k,s);if(q.t>=q.life){q.end?.(q);free_(q)}}};
const clearPrev=resetCombat;resetCombat=function(){for(const q of[...live])free_(q);clearPrev()};
})();
