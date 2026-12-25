// Кража приёма: герой получает ту самую способность врага — с теми же снарядами, метками и эффектами, только против заражённых.
(()=>{
const basic=(color,o={})=>new THREE.MeshBasicMaterial({color,fog:false,...o});
const acid=basic(0x9aff30),ghostM=basic(0x9a8aff,{transparent:true,opacity:.28,depthWrite:false}),orbG=new THREE.SphereGeometry(1,8,6);
let jobs=[];
const job=(dur,tick,end)=>jobs.push({t:0,dur,tick,end}),later=(t,f)=>job(t,null,f);
const near=(r,p=pos)=>foes.filter(e=>!e.sleep&&Math.hypot(e.m.g.position.x-p.x,e.m.g.position.z-p.z)<r).sort((x,y)=>Math.hypot(x.m.g.position.x-pos.x,x.m.g.position.z-pos.z)-Math.hypot(y.m.g.position.x-pos.x,y.m.g.position.z-pos.z));
const power=(e,k=1)=>(e.k.big?100:Math.max(55,e.max*.6))*k;
const harm=(e,d)=>{if(foes.includes(e))damage(e,d,{black:true,dir:e.m.g.position.clone().sub(pos).setY(0).normalize()})};
const ahead=d=>new V3(pos.x+Math.sin(S.yaw)*d,0,pos.z+Math.cos(S.yaw)*d);
const at=e=>e?e.m.g.position:ahead(8);

// ---- снаряды: светящиеся шары, как у плевунов, солдат и Стража ----
function orb(from,e,mat,glowC,size,dmg,splash){const m=new THREE.Mesh(orbG,mat);m.scale.setScalar(size);m.add(glow(7,{color:glowC,opacity:.8}));m.position.copy(from);scene.add(m);
 const aimAt=()=>e&&foes.includes(e)?center(e,new V3):ahead(14).setY(1.2),v=aimAt().sub(from).normalize();
 job(1.6,(q,dt)=>{if(e&&foes.includes(e))v.lerp(aimAt().sub(m.position).normalize(),Math.min(1,dt*6)).normalize();m.position.addScaledVector(v,dt*16);
  const hit=near(12,m.position).find(o=>center(o,new V3).distanceTo(m.position)<(o.k.r||.4)+.6);if(hit||m.position.y<.1){if(hit)harm(hit,dmg??power(hit,.55));burst(m.position,8,glowC,5,.08);splash?.(m.position);q.t=q.dur}},()=>scene.remove(m))}
const hand=()=>new V3(pos.x,pos.y+1.4,pos.z);
const volley=(n,gap,mat,c,size,dmg,splash)=>{const list=near(18);for(let i=0;i<n;i++)later(i*gap+.01,()=>{SFX.zap();orb(hand(),list[i%Math.max(1,list.length)],mat,c,size,dmg,splash)})};
const nova=(n,mat,c)=>{for(let i=0;i<n;i++){const an=i*6.283/n,m=new THREE.Mesh(orbG,mat),got=new Set;m.scale.setScalar(.17);m.add(glow(7,{color:c,opacity:.8}));m.position.set(pos.x,1.1,pos.z);scene.add(m);
  job(1,(q,dt)=>{m.position.x+=Math.sin(an)*dt*11;m.position.z+=Math.cos(an)*dt*11;for(const e of near(1.1,m.position))if(!got.has(e)){got.add(e);harm(e,power(e,.6))}},()=>scene.remove(m))}};

// ---- приёмы боссов: те же метки, поезд, псы, тесаки, шприцы и кольца, что и у самих боссов ----
function boss(k){const v=BOSS[k],waves=3,gap=Math.min(.9,v.every*.5);let i=0;
 const wave=()=>{const type=v.hz[i++%v.hz.length],list=near(20),p=at(list[0]);
  if(type==='ring')HAZARD.add({type,k,x:pos.x,z:pos.z,warn:.35});
  else if(k==='driver'){const d=S.yaw+Math.PI/2*(i%2?1:-1),c=ahead(list[0]?Math.max(5,Math.min(12,Math.hypot(p.x-pos.x,p.z-pos.z))):8);HAZARD.add({type,k,an:d,x:c.x,z:c.z,w:(v.wide||1)*1.5,warn:.45})}
  else if(type==='lane'){const lines=k==='alpha'?2:1,d=list[0]?Math.atan2(p.x-pos.x,p.z-pos.z):S.yaw;for(let j=0;j<lines;j++){const off=j?3:0;HAZARD.add({type,k,an:d,x:pos.x+Math.sin(d)*11+Math.cos(d)*off,z:pos.z+Math.cos(d)*11-Math.sin(d)*off,w:(v.wide||1)*1.5,warn:.45})}}
  else for(let j=0;j<3;j++){const q=list[j+(i-1)*3]||list[j],c=q?q.m.g.position:ahead(5+j*2);HAZARD.add({type,k,x:c.x+(q?0:rnd(3,-3)),z:c.z+(q?0:rnd(3,-3)),r:1.7,warn:.4+j*.14})}};
 for(let w=0;w<waves;w++)later(w*gap+.01,wave);
 if(k==='boss')for(let w=0;w<2;w++)later(.5+w*1.1,()=>volley(5,.2,ballMat,0xff5040,.17));
 if(k==='chief')haste(1.7,1.9);if(k==='zarubin')later(1.4,()=>nova(10,ballMat,0xff5040))}

// ---- усиления на самом герое ----
let buff={},keep=null;
function haste(t,mult){if(keep===null)keep=st.sp;st.sp=keep*mult;buff.haste=t}
function cloak(t){buff.cloak=t;S.inv=Math.max(S.inv,t);if(buff.mats)return;buff.mats=[];hero.g.traverse(o=>{if(o.isMesh){buff.mats.push([o,o.material]);o.material=ghostM}})}
function uncloak(){for(const[o,m]of buff.mats||[])o.material=m;buff.mats=null}
function shield(t){buff.shield=t;if(buff.plate)return;const g=new THREE.Group(),b=(m,y,w,h,z)=>{const q=new THREE.Mesh(cube,m);q.scale.set(w,h,.06);q.position.set(0,y,z);g.add(q)};b(M.metal,1,.9,1.35,.75);b(basic(0xffd040),1.35,.6,.08,.8);b(basic(0xffd040),.75,.6,.08,.8);scene.add(g);buff.plate=g}
const hurtPrev=hurt;hurt=function(d){if(buff.shield>0){d*=.15;SFX.block()}hurtPrev(d)};
function leap(e,land){const from=pos.clone(),to=at(e).clone();to.x-=Math.sin(S.yaw)*.8;to.z-=Math.cos(S.yaw)*.8;S.inv=Math.max(S.inv,1);SFX.growl();
 job(.6,q=>{const k=Math.min(1,q.t/q.dur);pos.x=from.x+(to.x-from.x)*k;pos.z=from.z+(to.z-from.z)*k;pos.y=from.y+Math.sin(k*Math.PI)*1.9;vel.set(0,0,0)},()=>{pos.y=from.y;land()})}
function slam(r,c,k,stun){const p=pos.clone();p.y=.2;shock(p,c,r,.45,true);burst(p,30,c,8,.13);for(const e of near(r)){if(stun&&!e.k.big)e.stun=Math.max(e.stun||0,stun);harm(e,power(e,k))}S.shake=Math.max(S.shake,.6);SFX.slam()}
function pool(p){shock(new V3(p.x,.1,p.z),0x8aff30,2.2,.4,true);puddle(p,1.4);for(const e of near(2.2,p))harm(e,power(e,.35))}
function turretUp(){const m=KIND.turret.make(),p=ahead(2.2);p.x+=Math.cos(S.yaw)*1.6;p.z-=Math.sin(S.yaw)*1.6;m.g.position.copy(p);scene.add(m.g);SFX.block();let cd=.3;
 job(8,(q,dt)=>{const e=near(14,p)[0];if(e)m.g.rotation.y=Math.atan2(e.m.g.position.x-p.x,e.m.g.position.z-p.z);if((cd-=dt)<0&&e){cd=.45;SFX.zap();orb(p.clone().setY(1.1),e,ballMat,0xffd040,.11,power(e,.3))}},()=>scene.remove(m.g))}
function shades(n){for(let i=0;i<n;i++){const an=S.yaw+(i-(n-1)/2)*1.1;window.SHADOW?.(new V3(pos.x+Math.sin(an)*1.6,0,pos.z+Math.cos(an)*1.6))}}

const A={
 spitter:['Кислотный плевок',()=>volley(4,.22,acid,0x8aff30,.2,null,pool)],
 soldier:['Очередь солдата',()=>volley(7,.09,ballMat,0xff5040,.12)],
 drone:['Залп дрона',()=>volley(8,.12,ballMat,0x40c0ff,.1)],
 prism:['Призма',()=>nova(14,ballMat,0x80ffff)],
 screamer:['Крик',()=>{SFX.scream();const p=pos.clone();p.y=.1;shock(p,0xff4060,8,.8,true);for(const e of near(9))e.stun=Math.max(e.stun||0,e.k.big?.8:3);haste(5,1.5)}],
 caller:['Зов орды',()=>{SFX.scream();for(let i=0;i<3;i++)later(i*.25+.01,()=>shock(a.set(pos.x,.1,pos.z),0xff4060,5,.6,true));shades(3)}],
 leaper:['Прыжок охотника',()=>leap(near(12)[0],()=>slam(3,0xff4060,1,.8))],
 bloater:['Взрыв толстяка',()=>{const p=pos.clone();p.y=.8;shock(p,0x8aff30,4,.45);burst(p,26,0x6a9a18,6,.13);puddle(p,2);for(const e of near(5))harm(e,power(e,1.2));SFX.boom()}],
 bomber:['Взрывчатка',()=>{const p=at(near(12)[0]).clone();orb(hand(),near(12)[0],basic(0xc0202c),0xff5020,.25,1,q=>{const c=q.clone();c.y=.9;shock(c,0xff8020,6,.4);shock(c,0x1a0400,4,.5);burst(c,40,0xff9030,9,.15);SFX.boom();S.shake=Math.max(S.shake,.6);for(const e of near(3.8,c))harm(e,power(e,1.3))})}],
 burner:['Огненный взрыв',()=>{slam(5,0xff7020,.8);for(const e of near(4.5))window.IGNITE?.(e,4)}],
 brute:['Удар о землю',()=>slam(6,0xffb040,1,1.5)],
 shield:['Щит',()=>{shield(7);say('Щит поднят',900)}],
 medic:['Лечение медика',()=>{heal(st.max*.4);SFX.heal();shock(a.set(pos.x,.1,pos.z),0x40ff80,4,.6,true);for(let i=0;i<3;i++)bolt(new V3(pos.x+rnd(1,-1),3,pos.z+rnd(1,-1)),hand(),acid,.04,.3,.2)}],
 ghost:['Призрачность',()=>{cloak(5);haste(5,1.3);burst(hand(),24,0x9a8aff,4,.1)}],
 burrow:['Под землю',()=>{const e=near(14)[0];cloak(.8);burst(a.set(pos.x,.2,pos.z),30,0x4a3018,6,.16);later(.45,()=>{const p=at(e);pos.x=p.x-Math.sin(S.yaw);pos.z=p.z-Math.cos(S.yaw);burst(a.set(pos.x,.2,pos.z),30,0x4a3018,8,.16);slam(3.5,0xc09060,1,1.2)})}],
 leech:['Пиявка',()=>{let got=0;for(const e of near(8).slice(0,5)){bolt(center(e,new V3),hand(),boltRed,.05,.35,.3);harm(e,power(e,.45));got++}heal(got*st.max*.08);SFX.heal()}],
 runner:['Рывок бегуна',()=>{haste(7,1.85);SFX.growl();shock(a.set(pos.x,.1,pos.z),0xff8020,3,.4,true)}],
 dog:['Стая',()=>{let i=0;const d=S.yaw;for(const off of[-3,-1,1,3])later(i++*.16+.01,()=>HAZARD.add({type:'lane',k:'alpha',an:d,x:pos.x+Math.sin(d)*12+Math.cos(d)*off,z:pos.z+Math.cos(d)*12-Math.sin(d)*off,w:1.3,warn:.25}))}],
 turret:['Турель',turretUp],
 thief:['Ловкие руки',()=>{let n=0;for(const e of near(10).slice(0,6)){n+=8;bolt(center(e,new V3),hand(),boltRed,.03,.3,.3);e.stun=Math.max(e.stun||0,1)}if(n)coins(n);haste(5,1.5);SFX.pick()}],
 shade:['Теневой двойник',()=>{shades(2);SFX.cast()}],
 zombie:['Укус',()=>{const e=near(9)[0];leap(e,()=>{if(e&&foes.includes(e)){harm(e,power(e,1.3));burst(center(e,a),24,0x8a0410,7,.12);heal(st.max*.15);SFX.growl()}})}]};
for(const[to,k]of[['voice','screamer'],['bruiser','brute'],['riot','shield'],['mimic','zombie'],['playdead','zombie'],['crawler','zombie'],['spider','leaper'],['fly','drone'],['gold','thief'],['wild','dog'],['double','shade'],['mirror','shade'],['twin','shade'],['pure','runner'],['core','prism']])A[to]??=A[k];
const plain=k=>BOSS[k]?k:A[k]?k:'zombie';

window.STEAL={
 name:k=>{const q=plain(k);return BOSS[q]?`«${BOSS[q].n}»`:A[q][0]},
 use(kind){const k=plain(kind);SFX.cast();S.shake=Math.max(S.shake,.4);say(`Приём: ${this.name(k)}`,1200);
  if(BOSS[k]){shock(a.set(pos.x,.1,pos.z),parseInt(BOSS[k].c.slice(1),16),5,.5,true);boss(k)}else A[k][1]()},
 has:k=>!!(BOSS[k]||A[k])};

const updPrev=update;update=function(dt){updPrev(dt);if(S.mode!=='play')return;
 for(const q of[...jobs]){q.t+=dt;q.tick?.(q,dt);if(q.t>=q.dur){const i=jobs.indexOf(q);if(i>=0){jobs.splice(i,1);q.end?.()}}}
 if(buff.haste>0&&(buff.haste-=dt)<=0&&keep!==null){st.sp=keep;keep=null}
 if(buff.cloak>0&&(buff.cloak-=dt)<=0)uncloak();
 if(buff.shield>0){buff.shield-=dt;const g=buff.plate;g.position.set(pos.x,pos.y,pos.z);g.rotation.y=S.yaw;if(buff.shield<=0){scene.remove(g);buff.plate=null}}};
const clearPrev=resetCombat;resetCombat=function(){for(const q of jobs.splice(0))if(q.tick)q.end?.();if(keep!==null){st.sp=keep;keep=null}uncloak();if(buff.plate)scene.remove(buff.plate);buff={};clearPrev()};
})();
