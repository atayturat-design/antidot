// Ещё семь заражённых со своими повадками и общие «метки на земле» HZ, которыми пользуются и люди из people.js.
const HZ=(()=>{
const list=[],basic=(color,o={})=>new THREE.MeshBasicMaterial({color,fog:false,...o}),clear=(color,op,o={})=>basic(color,{transparent:true,opacity:op,depthWrite:false,side:THREE.DoubleSide,...o});
const circG=new THREE.CircleGeometry(1,28).rotateX(-Math.PI/2),ringG=new THREE.RingGeometry(.92,1,40).rotateX(-Math.PI/2),planeG=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2).translate(0,0,.5);
const add=o=>{o.t=0;scene.add(o.g);list.push(o);return o};
const drop=o=>{const i=list.indexOf(o);if(i<0)return;list.splice(i,1);scene.remove(o.g);o.off?.()};
const wipe=who=>{for(const o of[...list])if(!who||o.who===who)drop(o)};
const inCircle=(x,z,r)=>Math.hypot(pos.x-x,pos.z-z)<r&&pos.y-(S.by||0)<1.3;
const inLane=(x,z,an,w,len)=>{const dx=pos.x-x,dz=pos.z-z,al=dx*Math.sin(an)+dz*Math.cos(an),si=dx*Math.cos(an)-dz*Math.sin(an);return al>-.3&&al<len&&Math.abs(si)<w/2+.3&&pos.y-(S.by||0)<1.3};
// круг: сначала метка, через warn секунд удар
function circle(x,z,r,c,warn,hit,who){const g=new THREE.Group(),f=new THREE.Mesh(circG,clear(c,.15)),e=new THREE.Mesh(ringG,clear(c,.95));f.scale.setScalar(r);e.scale.setScalar(r);g.add(f,e);g.position.set(x,.14,z);return add({g,who,tick(dt,o){f.material.opacity=.12+.4*o.t/warn;e.scale.setScalar(r*(1+.5*Math.max(0,1-o.t/warn)));if(o.t<warn)return false;hit(x,z,r);return true}})}
function lane(x,z,an,w,len,c,warn,hit,who){const m=new THREE.Mesh(planeG,clear(c,.2));m.scale.set(w,1,len);m.position.set(x,.15,z);m.rotation.y=an;return add({g:m,who,tick(dt,o){m.material.opacity=.15+.4*o.t/warn;if(o.t<warn)return false;hit?.();return true}})}
// лужа: жжёт, пока стоишь
function pool(x,z,r,c,life,dmg){const g=new THREE.Group(),f=new THREE.Mesh(circG,clear(c,.5));f.scale.setScalar(r);g.add(f);g.position.set(x,.13,z);let n=0;return add({g,tick(dt,o){f.material.opacity=.55*Math.min(1,(life-o.t)*2);if(Math.random()<dt*6)burst(a.set(x+rnd(r,-r)*.6,.2,z+rnd(r,-r)*.6),1,c,2,.08);if((n-=dt)<0&&inCircle(x,z,r)){n=.6;hurt(dmg)}return o.t>life}})}
const boom=(x,z,r,c,dmg)=>{shock(new V3(x,.15,z),c,r*2.2,.35,true);burst(a.set(x,.5,z),18,c,7,.12);SFX.boom();S.shake=Math.max(S.shake,.35);if(inCircle(x,z,r))hurt(dmg)};
const updPrev=update;update=function(dt){updPrev(dt);if(S.mode!=='play'||S.domain>0||S.castT>0||S.fin||S.back)return;for(const o of[...list]){o.t+=dt;if((o.who&&!foes.includes(o.who))||o.tick(dt,o))drop(o)}
 if(S.slowT>0){S.slowT-=dt;if(Math.random()<dt*10)burst(a.set(pos.x+rnd(.4,-.4),.3,pos.z+rnd(.4,-.4)),1,0x9aff60,1.5,.07)}};
// яд и пиявки замедляют шаг
const upd2=update;update=function(dt){if(!(S.slowT>0)){upd2(dt);return}const x=input.x,y=input.y;input.x*=.55;input.y*=.55;upd2(dt);if(input.x===x*.55)input.x=x;if(input.y===y*.55)input.y=y};
const clearPrev=resetCombat;resetCombat=function(){wipe();S.slowT=0;clearPrev()};
return{add,drop,wipe,circle,lane,pool,boom,inCircle,inLane,basic,clear,circG,ringG,planeG,list}})();

(()=>{
const{basic,clear}=HZ;
const deco=(base,f)=>()=>{const m=base(),r=f(m.g,m);if(r)m.x=r;return m};
const base=(t,s,st_)=>und(t,s,st_);
function makeDrone(){const g=new THREE.Group(),b=piv(g,0,2.6,0);mk(b,cube,M.robo,0,0,0,.5,.16,.5);mk(b,sph,eyeMat,0,-.1,.18,.1);const w=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z])=>{mk(b,cube,M.metal,x*.33,0,z*.33,.4,.05,.06,0,x*z*.785,0);return mk(b,cyl,M.wing,x*.52,.1,z*.52,.28,.02,.28)});const l=glow(.9,{color:0xff3040,opacity:.8});l.position.y=-.14;b.add(l);
 return{g,b,x:l,anim(e,dt){e.ph+=dt;w.forEach(q=>q.scale.x=.28*(.4+Math.abs(Math.sin(e.ph*40))));b.position.y=2.6+Math.sin(e.ph*2)*.25;b.rotation.z=Math.sin(e.ph*1.3)*.15}}}
Object.assign(KIND,{
 drone:{make:makeDrone,hp:30,sp:3.6,dmg:11,r:.45,h:2.6,hit:.55,fly:true,range:9},
 burner:{make:deco(base('riot',1.1,'soldier'),g=>{for(const s of[-1,1])mk(g,cyl,basic(0xc05010),s*.13,1.15,-.27,.11,.55,.11);const l=glow(.6,{color:0xff8020,opacity:.8});l.position.set(.2,1,.55);g.add(l);return l}),hp:85,sp:2.4,dmg:6,r:.5,h:1.25,hit:.65},
 burrow:{make:deco(base('leaper',1.15,'walk'),g=>{for(let i=0;i<5;i++)mk(g,limb,M.bone,(i-2)*.12,1.35-Math.abs(i-2)*.08,-.22,.04,.4,.04,-.7,0,(i-2)*-.2)}),hp:70,sp:4.4,dmg:15,r:.5,h:1.2,hit:.6},
 leech:{make:deco(base('crawler',.72,'crawl'),g=>{mk(g,sph,basic(0x9a1030),0,.32,-.15,.24,.2,.34);const l=glow(.7,{color:0xff2040,opacity:.5});l.position.y=.35;g.add(l);return l}),hp:26,sp:4.3,dmg:4,r:.35,h:.35,hit:.5},
 twin:{make:deco(base('brute',1.25,'fat'),g=>{for(const s of[-1,1]){mk(g,sph,M.zskin,s*.3,1.62,.05,.15,.18,.16);for(const q of[-1,1])mk(g,sph,eyeMat,s*.3+q*.05,1.65,.19,.028)}}),hp:130,sp:2.2,dmg:16,r:.7,h:1.35,hit:.8},
 prism:{make:deco(base('walker',1.05,'walk'),g=>{const mt=clear(0x9ae8ff,.15,{blending:THREE.AdditiveBlending});for(let i=0;i<9;i++)mk(g,new THREE.OctahedronGeometry(1,0),mt,rnd(.3,-.3),rnd(1.7,.5),rnd(.25,-.2),rnd(.2,.1),rnd(.4,.2),rnd(.2,.1),rnd(1),rnd(3),rnd(1)).userData.noflash=true;return mt}),hp:75,sp:2.5,dmg:13,r:.5,h:1.2,hit:.65},
 thief:{make:deco(base('runner',.95,'run'),g=>{const s=mk(g,sph,M.wood,0,1.05,-.32,.26,.32,.2);mk(g,cube,basic(0xffd040),0,1.05,-.5,.16,.16,.03);return s}),hp:40,sp:5,dmg:4,r:.4,h:1.15,hit:.55}});
Object.assign(PAY,{drone:8,burner:12,burrow:10,leech:4,twin:14,prism:11,thief:12});
Object.assign(NEWS,{drone:'Дрон «Чистых». Видите красный круг под ногами — уходите из него.',burner:'Огнемётчик. Заходите сбоку, а баллоны у него взрываются.',burrow:'Топляк. Ходит под землёй: задрожало под ногами — прыгайте в сторону.',leech:'Пиявка. Прицепится — сбросьте рывком или прыжком.',twin:'Сросшиеся. Убьёте одного — побегут двое.',prism:'Стеклянный. Пока светится, пули летят обратно. Ждите, когда погаснет.',thief:'Вор! Он унёс ваши патроны. Догоните и заберите.'});

const spawnPrev=spawn;spawn=function(kind,at){const e=spawnPrev(kind,at);if(kind==='burrow'){e.under=1;e.uT=rnd(4,2);e.cloak=true}if(kind==='thief')e.life=18;return e};
const specialPrev=special;special=function(e,dt,d,ux,uz){const p=e.m.g.position,k=e.kind;
 if(k==='drone'){e.cd=9;if((e.m2=(e.m2??1.5)-dt)<0&&d<14){e.m2=rnd(4,3);const x=pos.x+vel.x*.35,z=pos.z+vel.z*.35;SFX.click();HZ.circle(x,z,1.8,0xff3040,1.05,()=>{bolt(center(e,new V3),new V3(x,.1,z),boltRed,.05,.18,.04);HZ.boom(x,z,1.8,0xff6030,11)},e)}return false}
 if(k==='burner'){if(e.fl>0){e.fl-=dt;e.fa+=clamp(angDiff(Math.atan2(ux,uz),e.fa),-dt*1.15,dt*1.15);const s=Math.sin(e.fa),q=Math.cos(e.fa);for(let i=0;i<2;i++){const l=rnd(5.4,.8);burst(a.set(p.x+s*l+rnd(.25,-.25)*l,.9+rnd(.3,-.3),p.z+q*l+rnd(.25,-.25)*l),1,Math.random()<.5?0xff8020:0xffd040,1.5,.1+l*.035)}
   if((e.fd=(e.fd||0)-dt)<0&&d<5.7&&Math.abs(angDiff(Math.atan2(ux,uz),e.fa))<.36&&pos.y-(S.by||0)<1.6){e.fd=.35;hurt(e.k.dmg)}return true}
  if(e.cd<=0&&d<5&&!e.blind){e.cd=rnd(4,3);e.fl=1.7;e.fd=.35;e.fa=Math.atan2(ux,uz);SFX.fire?.();snd('noise',900,300,1.6,.22,1)}return false}
 if(k==='burrow'){e.uT-=dt;if(e.under===1){e.cloak=true;p.y=-2.2;const v=e.sp*(d>1.5?1:0)*dt;p.x+=ux*v;p.z+=uz*v;collide(p,.4,-9);p.y=-2.2;if(Math.random()<dt*22)burst(a.set(p.x+rnd(.4,-.4),.1,p.z+rnd(.4,-.4)),2,0x2a1c12,3,.12);if(d<1.6||e.uT<0){e.under=2;e.uT=.75;const x=pos.x,z=pos.z;e.ux=x;e.uz=z;HZ.circle(x,z,1.5,0xc08040,.75,()=>{},e);S.shake=Math.max(S.shake,.15);SFX.growl()}return true}
  if(e.under===2){p.y=-2.2;if(e.uT<0){e.under=0;e.cloak=false;e.uT=4.5;p.set(e.ux,0,e.uz);collide(p,.5);HZ.boom(p.x,p.z,1.5,0x6a4020,e.k.dmg);e.bite=1.2}return true}
  if(e.uT<0){e.under=1;e.cloak=true;e.uT=rnd(4,2.5);burst(a.set(p.x,.2,p.z),24,0x2a1c12,5,.14);SFX.slam?.();return true}return false}
 if(k==='leech'){if(e.on){if(S.dash||pos.y-(S.by||0)>.8||S.inv>.5){e.on=false;e.stun=1.6;p.x-=Math.sin(S.face)*1.4;p.z-=Math.cos(S.face)*1.4;p.y=0;e.cd=4;say('Сбросили!',700);SFX.rip?.();return true}p.set(pos.x-Math.sin(S.face)*.32,pos.y+.75,pos.z-Math.cos(S.face)*.32);S.slowT=Math.max(S.slowT||0,.3);if((e.dr=(e.dr||0)-dt)<0){e.dr=.9;hurt(e.k.dmg);e.hp=Math.min(e.max*1.5,e.hp+5)}return true}
  if(e.jump){const j=e.jump;j.t+=dt;const q=Math.min(1,j.t/.4);p.x=lerp(j.x,j.tx,q);p.z=lerp(j.z,j.tz,q);p.y=Math.sin(q*Math.PI)*1.1;if(q>=1){p.y=0;e.jump=null;if(d<.95&&!(S.inv>.5)){e.on=true;e.dr=.5;say('Пиявка! Рывок или прыжок',1200);SFX.snarl()}}return true}
  if(e.cd<=0&&d<4.2&&d>1){e.cd=2.6;e.jump={t:0,x:p.x,z:p.z,tx:pos.x,tz:pos.z}}return false}
 if(k==='prism'){e.gl=((e.gl??rnd(3))+dt)%3.9;const on=e.gl>2.2;e.m.x.opacity=on?.85:e.gl>1.8?.15+.7*Math.abs(Math.sin(e.gl*30)):.13;e.glass=on;return false}
 if(k==='thief'){e.life-=dt;if(!e.loot){if(d<1.3){const w=!WPN[S.w].melee?S.w:'pistol',n=Math.min(meta.res[w]||0,Math.max(3,Math.ceil((meta.res[w]||0)*.3)));e.loot={w,n,c:n?0:Math.min(meta.coins,25)};if(n)meta.res[w]-=n;else coins(-e.loot.c);e.life=11;say(n?`Вор унёс патроны: ${n}`:'Вор унёс монеты',1400);SFX.cackle()}else if(e.life>0)return false}
  if(e.life<=0||d>30){say('Вор ушёл',1000);scene.remove(e.m.g);foes.splice(foes.indexOf(e),1);return true}
  const an=Math.atan2(-ux,-uz)+Math.sin(S.t*2+e.ph)*.8,v=e.sp*.92*dt;p.x+=Math.sin(an)*v;p.z+=Math.cos(an)*v;if(collide(p,.4).hit)e.ph+=dt*4;e.m.g.rotation.y=an;e.m.anim(e,dt,e.sp);return true}
 return specialPrev(e,dt,d,ux,uz)};
const dmgPrev=damage;damage=function(e,d,o={}){
 if(e.cloak&&e.kind==='burrow'&&d<1e4)return;
 if(e.glass&&o.dir&&!o.melee&&!o.black&&!(S.domain>0)){burst(center(e,a),10,0x9ae8ff,6,.07);SFX.glass();if(!((e.rf||0)>S.t)){e.rf=S.t+.35;shootBall(center(e,new V3),15,8)}return}
 const was=e.hp;dmgPrev(e,d,o);if(!(was>0&&e.hp<=0))return;const p=e.m.g.position;
 if(e.kind==='twin'&&!e.split){e.split=true;for(const s of[-1,1])if(foes.length<14)spawn('runner',[clamp(p.x+s*.9,-L.x+1,L.x-1),p.z]);SFX.rip?.();burst(center(e,a),30,0x7a0a14,7,.13)}
 if(e.kind==='burner'){const q=p.clone().setY(.9);explode(q,3.6,90,true);if(pos.distanceTo(p)<3.2)hurt(15)}
 if(e.kind==='leech')p.y=0;
 if(e.kind==='thief'&&e.loot){const l=e.loot,n=Math.ceil(l.n*1.5);if(n)meta.res[l.w]=(meta.res[l.w]||0)+n;if(l.c)coins(l.c*2);say(n?`Патроны вернулись: +${n}`:'Монеты вернулись вдвойне',1400);SFX.pick()}};
Object.assign(SURV.foe.k,{drone:.4,burner:.3,burrow:.5,leech:.6,twin:.4,prism:.4,thief:.25});
})();
