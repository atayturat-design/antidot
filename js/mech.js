// У каждой территории своё яркое дело.
(()=>{
const V=(x=0,y=0,z=0)=>new V3(x,y,z),TAU=Math.PI*2;
const{G,M,basic,clear}=WORLDS;
const style=document.createElement('style');style.textContent=`
#wtip{position:absolute;left:50%;top:calc(190px + env(safe-area-inset-top,0px));translate:-50% 0;font-size:12px;font-weight:800;text-shadow:0 1px 4px #000,0 0 8px #000;pointer-events:none;white-space:nowrap;color:var(--c)}
#wtaps{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.wtap{position:absolute;left:0;top:0;width:66px;height:66px;margin:-33px;border-radius:50%;border:2px solid var(--c);background:radial-gradient(circle,#0000 35%,#000a);color:#fff;font-size:11px;font-weight:800;pointer-events:auto;padding:0;text-shadow:0 1px 3px #000;animation:wp .9s ease-in-out infinite}
@keyframes wp{50%{box-shadow:0 0 16px var(--c),inset 0 0 12px var(--c)}}`;document.head.append(style);
const tip=document.createElement('div');tip.id='wtip';tip.hidden=true;const taps=document.createElement('div');taps.id='wtaps';$('hud').append(tip,taps);

const mid=e=>center(e,V());
const live=(r=22,p=pos)=>foes.filter(e=>!e.k.fixed&&e.hp>0&&!window.DOMAIN.hid?.(e)&&Math.hypot(e.m.g.position.x-p.x,e.m.g.position.z-p.z)<r);
const hit=(e,d)=>{if(foes.includes(e))damage(e,d,{black:true})};
let K=null,T=0,cd=0,things=[];const marks=new Map();
const put=o=>{scene.add(o);things.push(o);return o},drop=o=>{scene.remove(o);const i=things.indexOf(o);if(i>=0)things.splice(i,1)};
// кружки под палец
const btns=new Map();
function tap(key,label,point,fn){let b=btns.get(key);if(!b){b=document.createElement('button');b.className='wtap';b.textContent=label;b.addEventListener('pointerdown',v=>{v.preventDefault();v.stopPropagation();if(!editing&&S.mode==='play'){buzz(20);b.fn()}});taps.append(b);btns.set(key,b)}b.fn=fn;b.seen=true;if(b.textContent!==label)b.textContent=label;
 const s=point.clone().project(camera),x=(s.x*.5+.5)*innerWidth,y=(.5-s.y*.5)*innerHeight;b.hidden=s.z>1||x<40||x>innerWidth-40||y<120||y>innerHeight*.66||[...btns.values()].some(o=>o!==b&&o.seen&&!o.hidden&&Math.hypot(o.x-x,o.y-y)<62);b.x=x;b.y=y;b.style.transform=`translate(${x}px,${y}px)`}

const MECH={
 // метки на застывших: все взорвутся, когда пойдёт время
 stop:{tip:'Ставьте метки на застывших — взорвутся, когда пойдёт время',tick(){for(const e of live().slice(0,6)){const n=marks.get(e)||0;tap(e,n?'×'+n:'МЕТКА',mid(e),()=>{const m=marks.get(e)||0;if(m>=4||!foes.includes(e))return;marks.set(e,m+1);burst(mid(e),10,0xffc070,3,.09);shock(mid(e),0xffe0a0,1.6,.25);SFX.click()})}},
  end(){if(!marks.size)return;for(const[e,n]of marks)if(foes.includes(e)){const c=mid(e);shock(c,0xffc070,2+n,.4);burst(c,10+n*8,0xffe0a0,9,.12);hit(e,n*40)}marks.clear();SFX.gong();SFX.boom();S.shake=1.2;say('Часы пробили',900)}},
 // большая волна: перепрыгнуть
 blood:{tip:'Идёт волна — прыгайте, чтобы оседлать её',start(){cd=2.5},tick(dt){const A=RITUAL.arena;if(!A)return;let w=things[0];
   if(!w){if((cd-=dt)<0){const c=clear(0xff1830,.75);w=put(new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,48,1,true),c));w.position.set(A.center.x,.45,A.center.z);w.userData={r:.5,done:false,hit:new Set};SFX.growl();say('Волна!',800)}return}
   const u=w.userData;u.r+=dt*7.5;w.scale.set(u.r,.9,u.r);const d=Math.hypot(pos.x-A.center.x,pos.z-A.center.z);
   for(const e of live(30)){if(!u.hit.has(e)&&Math.hypot(e.m.g.position.x-A.center.x,e.m.g.position.z-A.center.z)<u.r){u.hit.add(e);hit(e,u.ridden?90:35);if(!e.k.big&&foes.includes(e)){const p=e.m.g.position,x=p.x-A.center.x,z=p.z-A.center.z,l=Math.hypot(x,z)||1;e.kb={x:x/l*8,z:z/l*8}}}}
   if(!u.done&&u.r>=d){u.done=true;if(pos.y-(S.by||0)>.45){u.ridden=true;u.hit.clear();heal(st.max*.08);say('Верхом на волне! Удар вдвое сильнее',1200);shock(V(pos.x,.2,pos.z),0xffffff,8,.4,true);buzz([40,30,90])}else{S.hp=Math.max(1,S.hp-st.max*.07);screenBlood(2);say('Волна накрыла — прыгайте',1200)}}
   if(u.r>17){drop(w);cd=2.6}}},
 // свет софита удваивает урон
 puppet:{tip:'Тяните врагов в луч света — урон вдвое',start(){const l=put(new THREE.Group());M(l,G.cone,clear(0xfff0b0,.22,{blending:THREE.AdditiveBlending}),0,5,0,2.4,10,2.4);M(l,G.disc,clear(0xffe070,.55),0,.18,0,2.4,2.4,1,-Math.PI/2);M(l,G.ring,basic(0xffffff),0,.2,0,2.4,2.4,2.4,Math.PI/2)},
  tick(dt){const A=RITUAL.arena,l=things[0];if(!A||!l)return;l.position.set(A.center.x+Math.sin(T*.55)*6,0,A.center.z+Math.sin(T*.9)*5);for(const e of live(40))e.lit=Math.hypot(e.m.g.position.x-l.position.x,e.m.g.position.z-l.position.z)<2.6},
  end(){for(const e of foes)e.lit=false}},
 // светящееся зеркало: коснись — осколки разлетятся во врагов
 mirror:{tip:'Разбивайте светящиеся зеркала — осколки бьют врагов',start(){cd=.6},tick(dt){const A=RITUAL.arena;if(!A)return;const up=A.props.filter(p=>p.up);if(!up.length)return;
   if(!this.cur||!this.cur.up){if((cd-=dt)>0)return;const fx=Math.sin(S.yaw),fz=Math.cos(S.yaw),front=up.filter(p=>{const x=p.x-pos.x,z=p.z-pos.z;return(x*fx+z*fz)/(Math.hypot(x,z)||1)>.8});const l=front.length?front:up;this.cur=l[Math.floor(Math.random()*l.length)]}
   const p=this.cur,at=V(p.x,2.2,p.z);if(Math.random()<dt*14)burst(V(p.x+rnd(1,-1),rnd(4,.5),p.z),3,0xffffff,2,.07);
   tap(p,'РАЗБИТЬ',at,()=>{if(!p.up)return;RITUAL.shatter(p);this.cur=null;cd=1.4;SFX.glass();for(const e of live(30).slice(0,6)){bolt(at,mid(e),boltBlue,.09,.3,.05);hit(e,55)}})},end(){this.cur=null}},
 // тории: пробежал насквозь — крест на всех
 shrine:{tip:'Пробегайте сквозь врата — крест разрезов бьёт всех',tick(dt){const g=RITUAL.arena?.world.gates;if(!g)return;for(const q of g){q.cd-=dt;q.sheet.material.opacity=q.cd>0?.03:.14+Math.sin(T*6)*.08;
    if(q.cd<=0&&Math.hypot(pos.x-q.x,pos.z-q.z)<1.5){q.cd=4;const l=live(24);for(const e of l){const c=mid(e);DOMAIN.slash(c,5,0xffffff);DOMAIN.slash(c,4.4,0xff3020);hit(e,60)}for(let i=0;i<6;i++)DOMAIN.slash(V(pos.x+rnd(6,-6),rnd(3,.5),pos.z+rnd(6,-6)),rnd(9,5),i%2?0xffffff:0xff3020);SFX.slash();SFX.boom();S.shake=1;S.stop=.1;buzz([50,30,100]);say('Врата рассечения',900)}}}},
 // павшие встают на вашу сторону
 shadows:{tip:'Убитые поднимаются тенями и бьются за вас',start(){cd=0},tick(dt){for(const s of things){const p=s.position,e=live(22,p)[0],to=e?e.m.g.position:V(pos.x+Math.sin(s.userData.a)*2,0,pos.z+Math.cos(s.userData.a)*2),dx=to.x-p.x,dz=to.z-p.z,d=Math.hypot(dx,dz)||1;s.userData.cd-=dt;
     if(d>(e?e.k.r+.8:.4)){const v=Math.min(d,6*dt);p.x+=dx/d*v;p.z+=dz/d*v;p.y=Math.abs(Math.sin(T*11+s.userData.a))*.14}else if(e&&s.userData.cd<=0){s.userData.cd=.8;burst(mid(e),10,0x7a58ff,4,.09);SFX.flesh();hit(e,18)}s.rotation.y=Math.atan2(dx,dz)}},
  kill(e){if(things.length>=4)return;const g=new THREE.Group(),b=basic(0x08041a),eye=basic(0xb090ff),h=Math.min(1.2,e.k.h);M(g,G.cone,b,0,h*.8,0,.45,h*1.6,.35);M(g,G.ball,b,0,h*1.75,0,.26);for(const s of[-1,1]){M(g,G.box,b,s*.45,h*1.1,.15,.12,h,.12,-.5,0,s*.35);M(g,G.ball,eye,s*.1,h*1.78,.23,.05)}
    const p=e.m.g.position;g.position.set(p.x,0,p.z);g.userData={a:things.length*1.6,cd:.6};put(g);burst(V(p.x,1,p.z),24,0x7a58ff,5,.12);shock(V(p.x,.15,p.z),0x7a58ff,3,.4,true);say('Тень восстала',700)}},
 // с неба падает исполинский клинок
 grave:{tip:'Красный круг — туда упадёт исполинский клинок',start(){cd=1.6},tick(dt){let s=things[0];
   if(!s){if((cd-=dt)<0){const l=live(20);if(!l.length)return;const e=l.sort((a,b)=>b.hp-a.hp)[0],p=e.m.g.position;s=put(new THREE.Group());s.position.set(p.x,0,p.z);s.userData={t:0};s.userData.ring=M(s,G.ring,basic(0xff2040),0,.2,0,3.2,3.2,3.2,Math.PI/2);const sw=s.userData.sw=new THREE.Group();M(sw,G.box,basic(0xdfe8f4),0,3.4,0,.55,6.8,.14);M(sw,G.box,basic(0x2a0408),0,6.9,0,2.4,.36,.5);M(sw,G.box,basic(0x2a0408),0,7.9,0,.32,1.8,.32);sw.position.y=22;s.add(sw);SFX.block()}return}
   const u=s.userData;u.t+=dt;u.ring.scale.setScalar(3.2*(1-Math.min(1,u.t/.8)*.45));u.sw.position.y=u.t<.8?22:Math.max(-.6,22-(u.t-.8)**2*900);
   if(!u.done&&u.sw.position.y<=-.5){u.done=true;shock(V(s.position.x,.15,s.position.z),0xffffff,9,.45,true);burst(V(s.position.x,.6,s.position.z),40,0xc8d0e0,10,.14);SFX.boom();S.shake=1.2;buzz(80);for(const e of live(3.6,s.position)){hit(e,110);if(foes.includes(e))e.stun=Math.max(e.stun||0,1)}}
   if(u.t>2){drop(s);cd=2.4}}},
 // удар из будущего: где враг окажется, там и взорвётся
 future:{tip:'Круги — будущее. Удержите врага в круге',start(){cd=.8},tick(dt){if((cd-=dt)<0){cd=3;for(const e of live(22).slice(0,6)){const p=e.m.g.position,dx=pos.x-p.x,dz=pos.z-p.z,l=Math.hypot(dx,dz)||1,go=e.stun>0?0:Math.min(l-1,e.sp*1.3);const m=put(new THREE.Mesh(G.ring,basic(0x4affc8)));m.rotation.x=Math.PI/2;m.position.set(p.x+dx/l*go,.25,p.z+dz/l*go);m.userData={t:1.5}}}
   for(const m of[...things]){const u=m.userData;u.t-=dt;m.scale.setScalar(1.4+Math.max(0,u.t)*1.6);if(u.t<=0){const l=live(2,m.position);shock(V(m.position.x,.2,m.position.z),0x4affc8,5,.35,true);if(l.length){burst(V(m.position.x,1,m.position.z),30,0x4affc8,8,.12);SFX.boom();S.shake=.7;for(const e of l){hit(e,85);if(foes.includes(e))e.stun=Math.max(e.stun||0,.8)}}drop(m)}}}}};

function begin(k){K=k;T=0;const m=MECH[k];if(!m)return;m.start?.();tip.textContent=m.tip;tip.style.setProperty('--c',DOMAIN.LIST[k].c);taps.style.setProperty('--c',DOMAIN.LIST[k].c);tip.hidden=false}
function finish(){const k=K;K=null;MECH[k]?.end?.();for(const o of[...things])drop(o);for(const b of btns.values())b.remove();btns.clear();marks.clear();tip.hidden=true}
const updPrev=update;update=function(dt){updPrev(dt);if(S.mode!=='play')return;const k=window.RITUAL?.K||null;if(K!==k){if(K)finish();if(k)begin(k)}if(!K)return;T+=dt;
 for(const b of btns.values())b.seen=false;MECH[K]?.tick(dt);for(const[key,b]of btns)if(!b.seen){b.remove();btns.delete(key)}};
const dmgPrev=damage;damage=function(e,d,o={}){if(e.lit)d*=2;const was=e.hp;dmgPrev(e,d,o);if(K&&was>0&&e.hp<=0&&!e.k.fixed)MECH[K]?.kill?.(e)};
const clearPrev=resetCombat;resetCombat=function(){K=null;for(const o of[...things])drop(o);for(const b of btns.values())b.remove();btns.clear();marks.clear();tip.hidden=true;clearPrev()};
window.MECH={MECH,get K(){return K},get things(){return things},btns};
})();
