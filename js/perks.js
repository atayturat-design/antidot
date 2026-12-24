// Способности обычных заражённых: достаются примерно каждому четвёртому, их видно по цветному свечению.
(()=>{
const{basic,clear}=HZ,CHANCE=.25;
const PERKS={
 dive:{c:0x40d0a0,n:'Ныряльщик',t:'уходит под асфальт и вылезает за спиной',k:['zombie','runner','riot']},
 rush:{c:0xff2020,n:'Таран',t:'вспыхнул красным — уходите с линии',k:['zombie','runner','brute','bruiser','riot']},
 climb:{c:0x60a0ff,n:'Лазун',t:'прыгает сверху в красный круг',k:['zombie','runner','crawler']},
 shield:{c:0xc8c8d8,n:'Живой щит',t:'прикрывается соседом — обходите сбоку',k:['zombie','brute','bruiser']},
 rise:{c:0x9a60ff,n:'Восставший',t:'встанет снова: цельтесь в голову или рубите',k:['zombie','runner','riot','bruiser']},
 armor:{c:0xe8dcb0,n:'Костяная броня',t:'сначала сбейте пластины',k:['zombie','brute','bruiser','runner']},
 hook:{c:0xff6080,n:'Крюк',t:'тянет к себе кишкой — прыгайте',k:['zombie','bruiser','brute'],max:2},
 toss:{c:0xffa040,n:'Метатель',t:'отрывает руку и кидает',k:['zombie','runner','bruiser']},
 grab:{c:0xffe040,n:'Хват',t:'держит за ноги — прыжок или рывок освобождает',k:['crawler'],max:3},
 spit:{c:0xd00018,n:'Харкун',t:'плюётся кровью в глаза',k:['zombie','runner','crawler'],max:3},
 merge:{c:0xff50d0,n:'Сросток',t:'сливается с соседом в большого',k:['zombie','runner','bruiser']},
 healer:{c:0x40ff60,n:'Пожиратель',t:'ест трупы и лечит стаю — убейте первым',k:['zombie','bruiser','riot'],max:1},
 bomb:{c:0xff7010,n:'Живая бомба',t:'взорвите его в толпе',k:['zombie','runner','crawler'],max:3},
 alpha:{c:0xffd070,n:'Вожак',t:'пока жив, стая быстрее',k:['zombie','brute','bruiser','riot'],max:1}};
const ORDINARY=['zombie','runner','brute','bruiser','riot','crawler'];
const M3=(g,geo,mat,x=0,y=0,z=0,sx=1,sy=sx,sz=sx)=>{const q=new THREE.Mesh(geo,mat);q.position.set(x,y,z);q.scale.set(sx,sy,sz);q.userData.noflash=true;g.add(q);return q};
const ringG=new THREE.RingGeometry(.82,1,24).rotateX(-Math.PI/2),ballG=new THREE.IcosahedronGeometry(1,0),boneM=basic(0x9a9072),gutM=basic(0x7a1020),limbM=basic(0x2a2a20),bloodM=basic(0x9a000c);
const rm=e=>{const i=foes.indexOf(e);if(i>=0)foes.splice(i,1);e.gone=true;scene.remove(e.m.g)};
const inside=p=>{p.x=clamp(p.x,-L.x+.6,L.x-.6);p.z=clamp(p.z,L.z0+.6,L.z1-.6)};
const dist=(a_,b_)=>Math.hypot(a_.m.g.position.x-b_.m.g.position.x,a_.m.g.position.z-b_.m.g.position.z);

function give(e,key){const q=PERKS[key],g=e.m.g,h=e.k.h;e.perk=key;e.pt=rnd(3,1.2);
 const mark=new THREE.Group();g.add(mark);e.mark=mark;const ring=M3(mark,ringG,clear(q.c,.6),0,.05,0,e.k.r*1.6,1,e.k.r*1.6),l=glow(.55,{color:q.c,opacity:.85});l.position.y=h*1.55+.1;mark.add(l);
 if(key==='armor'){e.ar=e.arMax=Math.round(e.max*.7);e.plates=[[0,h*1.02,.24,.5,.34],[0,h*.72,.22,.4,.22],[-.3,h*1.14,.05,.2,.2],[.3,h*1.14,.05,.2,.2],[0,h*1.05,-.24,.46,.4]].map(([x,y,z,w,t])=>{const s=h/1.15,m=M3(g,cube,boneM,x*s,y,z*s,w*s,t*s,.08*s);m.rotation.z=rnd(.14,-.14);return m})}
 if(key==='bomb'){e.sp*=1.3;e.sack=M3(g,ballG,basic(0xff6010),0,h*.95,-.24,h*.2)}}
const spawnPrev=spawn;spawn=function(kind,at){const e=spawnPrev(kind,at);
 if(!ORDINARY.includes(kind)||(S.ch===0&&S.step<3)||Math.random()>=CHANCE)return e;
 const can=Object.keys(PERKS).filter(k=>{const q=PERKS[k];return q.k.includes(kind)&&(!q.max||foes.filter(o=>o.perk===k).length<q.max)});
 if(can.length)give(e,can[Math.random()*can.length|0]);return e};

// ---- снаряд по дуге: метка на земле, потом удар ----
function lob(e,mesh,dur,r,c,hit){const from=center(e,new V3),to=new V3(clamp(pos.x+vel.x*.3,-L.x,L.x),.15,clamp(pos.z+vel.z*.3,L.z0,L.z1));HZ.circle(to.x,to.z,r,c,dur,()=>{burst(a.set(to.x,.4,to.z),14,c,5,.1);if(HZ.inCircle(to.x,to.z,r))hit()});
 mesh.position.copy(from);HZ.add({g:mesh,tick(dt,o){const k=Math.min(1,o.t/dur);mesh.position.lerpVectors(from,to,k);mesh.position.y+=Math.sin(k*Math.PI)*2.4;mesh.rotation.x+=dt*13;mesh.rotation.z+=dt*7;return k>=1}})}

// ---- кровь на «камере» ----
const spitEl=document.createElement('div');spitEl.id='spit';document.body.append(spitEl);let spitT=0;
function splat(){spitEl.innerHTML='';for(let i=0;i<11;i++){const d=document.createElement('i'),s=rnd(46,16);d.style.cssText=`left:${rnd(88,-8)}%;top:${rnd(86,-6)}%;width:${s}vmin;height:${s*rnd(1.2,.7)}vmin;border-radius:${rnd(70,35)|0}% ${rnd(70,35)|0}% ${rnd(70,35)|0}% ${rnd(70,35)|0}%`;spitEl.append(d)}spitT=2.8;spitEl.style.opacity=1}
const css=document.createElement('style');css.textContent='#spit{position:fixed;inset:0;pointer-events:none;z-index:4;overflow:hidden;opacity:0}#spit i{position:absolute;background:radial-gradient(circle at 45% 40%,#7a0410f5 0 46%,#5a020ccc 60%,#40000800 72%)}';document.head.append(css);

// ---- хват и крюк действуют на героя ----
let grab=null,pull=null;
function free_(){if(!grab)return;grab.pt=4;grab.stun=.9;grab=null}
function hookTo(e){const p=e.m.g.position,d=Math.hypot(p.x-pos.x,p.z-pos.z)||1,stop=1.2+e.k.r;if(d<=stop)return;pull={e,t:0,x:pos.x,z:pos.z,tx:p.x+(pos.x-p.x)/d*stop,tz:p.z+(pos.z-p.z)/d*stop};
 const rope=new THREE.Mesh(cube,gutM);rope.userData.noflash=true;HZ.add({g:rope,tick(dt,o){const from=center(e,new V3),to=new V3(pos.x,pos.y+1,pos.z),v=to.clone().sub(from);rope.position.copy(from).addScaledVector(v,.5);rope.lookAt(to);rope.scale.set(.09+Math.sin(o.t*40)*.02,.09,v.length());return o.t>.45||!foes.includes(e)}});
 hurt(8);say('Вас тянут!',700);S.shake=Math.max(S.shake,.3);SFX.rip?.()}

// ---- повадки; true — обычное движение пропустить ----
const specialPrev=special;special=function(e,dt,d,ux,uz){if(e.gone)return true;const k=e.perk;if(!k)return specialPrev(e,dt,d,ux,uz);
 const p=e.m.g.position,q=e.k,see=!e.blind;
 if(e.mark){const l=e.mark.children[1];l.scale.setScalar(.55+Math.sin(S.t*6+e.ph)*.1);e.mark.children[0].rotation.y+=dt*2}
 if(!e.told&&d<13){e.told=1;const key='p-'+k;if(!meta.sec[key]){meta.sec[key]=1;say(`${PERKS[k].n}: ${PERKS[k].t}`,3000)}}
 e.pt-=dt;const st_=e.ps;
 if(k==='dive'){
  if(!st_){if(e.pt<0&&d>3&&d<13){e.ps={m:'down',t:0};e.cloak=true;burst(a.set(p.x,.2,p.z),22,0x2a1c12,5,.14);SFX.growl();return true}}
  else{st_.t+=dt;if(st_.m==='down'){p.y=-2.4;if(st_.t>.35){const bx=pos.x-Math.sin(S.face)*1.7,bz=pos.z-Math.cos(S.face)*1.7;st_.x=clamp(bx,-L.x+.6,L.x-.6);st_.z=clamp(bz,L.z0+.6,L.z1-.6);st_.m='mark';st_.t=0;HZ.circle(st_.x,st_.z,1.25,0x40d0a0,.9,()=>{},e)}return true}
   p.y=-2.4;if(Math.random()<dt*25)burst(a.set(st_.x+rnd(.5,-.5),.1,st_.z+rnd(.5,-.5)),2,0x2a1c12,3,.12);
   if(st_.t>.9){p.set(st_.x,0,st_.z);collide(p,q.r);e.cloak=false;e.ps=null;e.pt=rnd(9,7);e.bite=.45;HZ.boom(p.x,p.z,1.25,0x6a4020,q.dmg)}return true}}
 if(k==='rush'){
  if(!st_){if(e.pt<0&&d>3.5&&d<11&&see){const an=Math.atan2(ux,uz);e.ps={t:0,an};HZ.lane(p.x,p.z,an,1.1,Math.min(12,d+3),0xff2020,.75,null,e);setFlash(e,true);e.flash=.2;SFX.growl();return true}}
  else{st_.t+=dt;if(st_.t<.75)return true;const v=13*dt;p.x+=Math.sin(st_.an)*v;p.z+=Math.cos(st_.an)*v;const h=collide(p,q.r).hit;if(Math.random()<dt*30)burst(a.set(p.x,.2,p.z),2,0x8a1018,2,.09);
   if(!st_.hit&&Math.hypot(pos.x-p.x,pos.z-p.z)<q.r+.7&&pos.y-(S.by||0)<1.3){st_.hit=true;hurt(q.dmg*1.3);S.shake=.6}
   if(st_.t>1.45||h){if(h){e.stun=1;shock(a.set(p.x,.1,p.z),0x888888,2,.3,true)}e.ps=null;e.pt=rnd(6,4.5)}e.m.anim(e,dt,7);return true}}
 if(k==='climb'){
  if(!st_){if(e.pt<0&&d>3&&d<12){let best=null,bd=6;for(const o of SOL){if(o.on===false||!(o.top>.8&&o.top<3.6))continue;const l=Math.hypot(o.x-p.x,o.z-p.z);if(l<bd){bd=l;best=o}}
    e.ps=best?{m:'go',t:0,x:p.x,z:p.z,o:best}:{m:'sit',t:.3};return true}}
  else{st_.t+=dt;if(st_.m==='go'){const f=Math.min(1,st_.t/.6);p.x=lerp(st_.x,st_.o.x,f);p.z=lerp(st_.z,st_.o.z,f);p.y=st_.o.top*f+Math.sin(f*Math.PI)*.8;if(f>=1){st_.m='sit';st_.t=0}return true}
   if(st_.m==='sit'){if(st_.t>.55){st_.m='jump';st_.t=0;st_.x=p.x;st_.y=p.y;st_.z=p.z;st_.tx=clamp(pos.x+vel.x*.3,-L.x+.6,L.x-.6);st_.tz=clamp(pos.z+vel.z*.3,L.z0+.6,L.z1-.6);HZ.circle(st_.tx,st_.tz,1.4,0xff3040,.85,()=>{},e);SFX.growl()}return true}
   const f=Math.min(1,st_.t/.85);p.x=lerp(st_.x,st_.tx,f);p.z=lerp(st_.z,st_.tz,f);p.y=lerp(st_.y,0,f)+Math.sin(f*Math.PI)*3;if(f>=1){p.y=0;collide(p,q.r);e.ps=null;e.pt=rnd(8,6);HZ.boom(p.x,p.z,1.4,0x8a1018,q.dmg*1.2)}return true}}
 if(k==='shield'){let v=e.held;
  if(v&&(v.hp<=0||!foes.includes(v))){e.held=v=null;e.pt=5}
  if(!v){if(e.pt<0&&d<14){v=foes.find(o=>o!==e&&!o.k.big&&!o.k.fixed&&!o.k.fly&&!o.heldBy&&!o.perk&&o.k.r<=q.r+.2&&dist(e,o)<2.6);if(v){e.held=v;v.heldBy=e;SFX.snarl()}else e.pt=.6}}
  if(v){const s=q.r+v.k.r*.6;v.m.g.position.set(p.x+Math.sin(e.m.g.rotation.y)*s,.25,p.z+Math.cos(e.m.g.rotation.y)*s);v.stun=.15}return false}
 if(k==='hook'){
  if(!st_){if(e.pt<0&&d>4&&d<11&&see){const an=Math.atan2(ux,uz);e.ps={t:0,an,len:d+1.5};HZ.lane(p.x,p.z,an,.8,d+1.5,0xff6080,.8,()=>{if(HZ.inLane(p.x,p.z,an,.8,e.ps?.len||d+1.5))hookTo(e)},e);SFX.snarl();return true}}
  else{st_.t+=dt;if(st_.t<1.1)return true;e.ps=null;e.pt=rnd(7,5.5)}}
 if(k==='toss'){
  if(!st_){if(e.pt<0&&d>5&&d<13&&see){e.ps={t:0};SFX.rip?.();return true}}
  else{st_.t+=dt;if(st_.t>.45&&!st_.gone){st_.gone=true;const arm=e.m.j&&(e.m.j.s0.visible?e.m.j.s0:e.m.j.s1.visible?e.m.j.s1:null);if(arm){arm.visible=false;burst(center(e,a),16,0x7a0a14,5,.1)}
     const g=new THREE.Group();M3(g,cube,limbM,0,0,0,.14,.14,.6);M3(g,ballG,gutM,0,0,-.34,.11);lob(e,g,.95,1.3,0xffa040,()=>hurt(q.dmg))}
   if(st_.t<.8)return true;e.ps=null;e.armsUsed=(e.armsUsed||0)+1;e.pt=rnd(6,4.5);if(e.armsUsed>=2){e.perk=null;e.m.g.remove(e.mark)}}}
 if(k==='grab'){if(grab===e){p.set(pos.x+Math.sin(S.face)*.5,0,pos.z+Math.cos(S.face)*.5);if((e.dr=(e.dr||0)-dt)<0){e.dr=1;hurt(5)}return true}
  if(!grab&&e.pt<0&&d<1.25&&pos.y-(S.by||0)<.5){grab=e;e.dr=1;say('Схватили! Прыжок или рывок',1400);buzz([40,40,40]);SFX.snarl()}return false}
 if(k==='spit'){
  if(!st_){if(e.pt<0&&d>3&&d<11&&see){e.ps={t:0};SFX.growl();return true}}
  else{st_.t+=dt;if(st_.t>.5&&!st_.gone){st_.gone=true;const g=new THREE.Group();M3(g,ballG,bloodM,0,0,0,.2);M3(g,ballG,bloodM,.14,.1,-.2,.1);lob(e,g,.7,1.15,0xd00018,()=>{splat();hurt(5)})}
   if(st_.t<.8)return true;e.ps=null;e.pt=rnd(7,5)}}
 if(k==='merge'){if(e.pt<0){const o=foes.find(o=>o!==e&&ORDINARY.includes(o.kind)&&!o.heldBy&&!o.held&&!o.big_&&dist(e,o)<3.5);
   if(o){const po=o.m.g.position,l=dist(e,o)||1;if(l>1.1){const v=3.2*dt;p.x+=(po.x-p.x)/l*v;p.z+=(po.z-p.z)/l*v;e.m.anim(e,dt,3.2);return true}
    const hp=Math.round((e.hp+o.hp)*1.2);if(grab===o)grab=null;rm(o);e.k={...q,r:q.r*1.35,h:q.h*1.35,hit:q.hit*1.35,dmg:q.dmg*1.5};e.hp=e.max=hp;e.sp*=.9;e.m.g.scale.multiplyScalar(1.38);e.perk=null;e.big_=true;e.m.g.remove(e.mark);
    const c=center(e,new V3);burst(c,34,0x7a0a14,7,.14);shock(a.set(p.x,.1,p.z),0xff50d0,4,.45,true);SFX.rip?.();say('Они срослись!',900);return true}e.pt=.8}return false}
 if(k==='healer'){
  if(!st_){if(e.pt<0){const c=dying.find(o=>!o.revive&&o.t>.8&&o.t<2.6&&!o.k.fixed&&!o.eaten&&dist(e,o)<7);if(c&&foes.some(o=>o.hp<o.max&&dist(e,o)<8)){c.eaten=e;e.ps={c,t:0}}else e.pt=.5}}
  else{const c=st_.c,pc=c.m.g.position,l=dist(e,c)||1;if(!dying.includes(c)){e.ps=null;e.pt=1;return false}c.t=Math.min(c.t,2.2);
   if(l>1.7&&!st_.t){const v=e.sp*1.2*dt;p.x+=(pc.x-p.x)/l*v;p.z+=(pc.z-p.z)/l*v;collide(p,q.r);e.m.anim(e,dt,e.sp);return true}
   st_.t+=dt;if(Math.random()<dt*20)burst(a.set(pc.x,.3,pc.z),2,0x8a0a14,3,.1);if(st_.t<1.4)return true;
   dying.splice(dying.indexOf(c),1);scene.remove(c.m.g);for(const o of foes)if(!o.k.big&&!o.k.fixed&&dist(e,o)<8){o.hp=Math.min(o.max,o.hp+o.max*.4);burst(center(o,a),8,0x40ff60,3,.08)}
   shock(a.set(p.x,.1,p.z),0x40ff60,8,.6,true);SFX.snarl();e.ps=null;e.pt=5;return true}}
 if(k==='bomb'){e.sack.scale.setScalar(q.h*(.2+Math.sin(S.t*(d<5?18:7))*.04));if(Math.random()<dt*9)burst(a.set(p.x,q.h*1.2,p.z),1,0xffa030,2,.08);
  if(d<q.r+1){e.fuse=(e.fuse??.8)-dt;setFlash(e,Math.sin(e.fuse*30)>0);e.flash=.1;if(e.fuse<0){e.hp=1;damage(e,999,{black:true})}return true}e.fuse=undefined;return false}
 if(k==='alpha'){for(const o of foes)if(o!==e&&!o.k.fixed&&!o.k.big&&dist(e,o)<12)o.haste=Math.max(o.haste||0,.2);if((e.howl=(e.howl??2)-dt)<0){e.howl=4;shock(a.set(p.x,.1,p.z),0xffd070,9,.7,true);SFX.growl()}return false}
 return specialPrev(e,dt,d,ux,uz)};

// ---- урон и смерть ----
const dmgPrev=damage;damage=function(e,d,o={}){
 if(e.cloak&&e.perk==='dive'&&d<1e4)return;
 // живой щит: пули спереди получает тот, кого держат
 if(e.held&&e.held.hp>0&&o.dir&&!o.melee&&!o.black&&o.dir.x*Math.sin(e.m.g.rotation.y)+o.dir.z*Math.cos(e.m.g.rotation.y)<-.35){damage(e.held,d,o);return}
 if(e.ar>0){const hard=o.melee||o.black||o.summon;e.ar-=d*(hard?1.6:1);const c=center(e,new V3);burst(c,7,0xd8d0a8,4,.07);
  const left=Math.ceil(Math.max(0,e.ar)/e.arMax*e.plates.length);while(e.plates.length&&e.plates.filter(m=>m.parent).length>left){const m=e.plates.find(m=>m.parent);m.parent.remove(m);burst(c,12,0xe8dcb0,6,.12);SFX.block()}
  if(e.ar>0){o={...o,crit:false};d*=hard?.4:.15}}
 const was=e.hp;dmgPrev(e,d,o);if(!(was>0&&e.hp<=0))return;
 if(e.mark)e.m.g.remove(e.mark);if(grab===e)grab=null;if(e.held){e.held.heldBy=null;e.held=null}
 const k=e.perk;e.ps=null;e.cloak=false;
 if(k==='rise'&&!e.risen&&!S.fin&&!e.cut?.head&&!o.melee&&!o.black&&!o.crit)e.revive=2.4;
 if(k==='bomb'){const p=e.m.g.position.clone();p.y=.9;e.perk=null;e.sack.visible=false;e.revive=0;shock(p,0xff7010,8,.45);explode(p,3.6,90,true);burst(p,30,0xff8020,9,.14);if(pos.distanceTo(p)<3.2)hurt(20)}
 if(k==='dive')e.m.g.position.y=0};

const updPrev=update;update=function(dt){
 if(grab&&(grab.hp<=0||!foes.includes(grab)))grab=null;
 if(grab&&(input.jump||input.keys.Space||S.dash||pos.y-(S.by||0)>.8)){say('Вырвались!',700);const p=grab.m.g.position;p.x+=Math.sin(S.face)*1.2;p.z+=Math.cos(S.face)*1.2;free_()}
 let ix,iy,hold=!!grab||!!pull;if(hold){ix=input.x;iy=input.y;input.x=input.y=0;vel.x=vel.z=0}
 const hx=pos.x,hz=pos.z;updPrev(dt);if(hold){input.x=ix;input.y=iy}
 if(S.mode!=='play')return;
 if(grab){pos.x=hx;pos.z=hz;vel.x=vel.z=0;hero.g.position.x=hx;hero.g.position.z=hz}
 if(pull&&!(S.domain>0)){pull.t+=dt;const f=Math.min(1,pull.t/.32);pos.x=lerp(pull.x,pull.tx,f);pos.z=lerp(pull.z,pull.tz,f);collide(pos,.38);if(f>=1||!foes.includes(pull.e)||S.dash)pull=null}
 if(spitT>0){spitT-=dt;spitEl.style.opacity=clamp(spitT/1.2,0,1)}};
const clearPrev=resetCombat;resetCombat=function(){grab=pull=null;spitT=0;spitEl.style.opacity=0;clearPrev()};
const modePrev=setMode;setMode=function(m){modePrev(m);spitEl.hidden=m!=='play'&&m!=='pause'};
window.ZPERKS={PERKS,give,get grab(){return grab},splat};
})();
