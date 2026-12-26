// Хозяин теней: колесо выбора, слияние, приручение, гибель теней и колосс как козырь.
(()=>{
const SH=window.SHADOWS,{TEN,summon,live,btn,models,kit}=SH,{beastMake,hit,near,around,at,fwd,hp,face,dir2,push,smoke}=kit;
const{beast4,bird,toad,serpent,bull,elephant,deer,rabbit,giant}=models;
const data=()=>meta.shades||(meta.shades={own:[0],sel:0});
const dead=S.shDead=new Set(),stolen=S.shStolen=new Set();
const has=i=>data().own.includes(i)&&!dead.has(i)&&!stolen.has(i);
SH.alive=()=>TEN.map((v,i)=>i).filter(has);
const nm=i=>TEN[i][0];
const ICON=['🐺','🦅','🐸','🐍','🐂','🐘','🐇','🦌','🦇','👹'];

// ---- слияние двух теней ----
const addWings=(to,s,y)=>{const b=bird(s),w=b.userData.wings;for(const m of w)m.position.y=y,to.add(m);return b.userData};
function coil(g,h,t){const{seg,h:hd,jaw}=g.userData;seg.forEach((s,j)=>{const f=j/21;s.position.set(Math.sin(f*7+t*6)*.5*f,h*f-.6,Math.cos(f*6+t*5)*.5*f)});hd.position.set(Math.sin(7.3+t*6)*.5,h-.4,Math.cos(6.3+t*5)*.5);jaw.rotation.x=.3+Math.abs(Math.sin(t*4))*.6}
const FUSE=[
 {n:'Крылатый волк',a:0,b:1,i:'🐺🦅',run(k){const g=beast4({w:.34,len:.85,y:.9,eye:new THREE.MeshBasicMaterial({color:0xffd040,fog:false})}),u=g.userData,W=addWings(u.b,2.2,.3);const p=at(0,0);let cd=.4,dive=null;
   beastMake(g,p.x,p.z,8,(q,dt)=>{const w=W.wings;w.forEach((m,i)=>{const s=i?1:-1;m.rotation.z=s*Math.sin(q.t*11)*.7;m.userData.tip.rotation.z=s*Math.sin(q.t*11-1)*.6});u.run(q.t,.5);
    if(dive){dive.t+=dt*2.6;const v=Math.min(1,dive.t);g.position.lerpVectors(dive.from,dive.to,v);u.bite(v);if(v>=1){shock(a.copy(dive.to).setY(.2),0xffd040,4,.3,true);S.shake=Math.max(S.shake,.5);SFX.boom();for(const e of around(g.position,3)){hit(e,48*k,g.position,{crit:true,melee:true});e.stun=Math.max(e.stun||0,1)}dive=null;cd=.7}return}
    const an=q.t*2,x=pos.x+Math.sin(an)*4,z=pos.z+Math.cos(an)*4;g.position.x+=(x-g.position.x)*Math.min(1,dt*4);g.position.z+=(z-g.position.z)*Math.min(1,dt*4);g.position.y+=(2.8-g.position.y)*Math.min(1,dt*4);g.rotation.y=an+1.571;
    if((cd-=dt)<0){const e=near(g.position);if(e){const to=e.m.g.position.clone();dive={t:0,from:g.position.clone(),to};face(g,dir2(g.position,to))}}},{r:1.5})}},
 {n:'Болотный змей',a:2,b:3,i:'🐸🐍',run(k){const e0=near(pos,20),p=e0?e0.m.g.position:at(6),g=serpent(),t_=toad();t_.scale.setScalar(1.6);const root=new THREE.Group();root.add(g,t_);let cd=.2;
   beastMake(root,p.x,p.z,5,(q,dt)=>{t_.userData.idle(q.t,true);coil(g,4.4,q.t);face(root,dir2(root.position,pos));for(const e of around(root.position,9))if(!e.k.big){const v=dir2(e.m.g.position,root.position);if(e.m.g.position.distanceTo(root.position)>2){e.m.g.position.x+=v.x*4*dt;e.m.g.position.z+=v.z*4*dt}e.stun=Math.max(e.stun||0,.3)}
    if((cd-=dt)<0){cd=.55;shock(a.set(root.position.x,.1,root.position.z),0x6aff9a,4,.35,true);for(const e of around(root.position,3.4)){hit(e,26*k,root.position,{melee:true});SFX.flesh()}}},{r:3.2})}},
 {n:'Мамонт тьмы',a:4,b:5,i:'🐂🐘',run(k){const d=fwd(),g=elephant(),horns=bull().userData.h.children.filter(c=>c.isGroup&&c.position.y>.1);for(const c of horns){c.scale.setScalar(2.2);c.position.x*=2;g.userData.h.add(c)}const done=new Set();let step=0;
   const q_=beastMake(g,pos.x-d.x*3,pos.z-d.z*3,3.2,(q,dt)=>{face(g,d);const u=g.userData;if(q.t>.45){g.position.x+=d.x*11*dt;g.position.z+=d.z*11*dt;u.run(q.t*.8);if((step-=dt)<0){step=.28;shock(a.set(g.position.x,.1,g.position.z),0x6a48ff,6,.35,true);S.shake=Math.max(S.shake,.7);SFX.slam?.();for(const e of around(g.position,5)){e.stun=Math.max(e.stun||0,.9);hit(e,12*k,g.position)}}}
    u.trunk.forEach((j,i)=>j.rotation.x=(i?-.14:.25)-(i?.3:1)*Math.abs(Math.sin(q.t*3)));for(const e of around(g.position,3))if(!done.has(e)){done.add(e);hit(e,130*k,g.position,{crit:true});push(e,g.position,15);SFX.boom()}},{r:3});q_.sc=1.05}},
 {n:'Лунная стая',a:6,b:7,i:'🐇🦌',run(k){const g=new THREE.Group(),p=hp(),R=Array.from({length:14},(_,i)=>{const r=rabbit(),h=deer().userData.h.children.filter(c=>c.isGroup);for(const c of h){c.scale.setScalar(.32);c.position.multiplyScalar(.3);c.position.y+=.36;c.position.z+=.14;r.userData.b.add(c)}g.add(r);Object.assign(r.userData,{an:i*.449,v:rnd(6,3),ph:rnd(6)});return r});let cd=0;
   beastMake(g,p.x,p.z,6,(q,dt)=>{for(const r of R){const u=r.userData,d=Math.min(7,q.t*u.v),an=u.an+q.t*1.4,y=Math.abs(Math.sin(q.t*10+u.ph));r.position.set(Math.sin(an)*d,y*.9,Math.cos(an)*d);r.rotation.y=an+1.571}heal(st.max*.02*dt*k);
    if((cd-=dt)<0){cd=.45;shock(a.set(pos.x,.1,pos.z),0x7affc0,3,.5,true);for(const e of around(g.position,7.5)){e.stun=Math.max(e.stun||0,.6);hit(e,9*k,g.position)}}},{r:1.5})}}];

// ---- что выбрано и призыв ----
const sel=()=>{const s=data().sel;if(typeof s==='string'){const f=FUSE[+s.slice(1)];if(f&&has(f.a)&&has(f.b))return s}else if(has(s))return s;return SH.alive()[0]??0};
SH.label=()=>{if(!meta)return'';const s=sel();return typeof s==='string'?FUSE[+s.slice(1)].n.split(' ')[0]:nm(s).split(' ').pop()};
const mark=(from,i)=>{for(const q of live)if(!from.has(q)){q.ids=i;q.life0=q.life}};
function call(i,n){const from=new Set(live);if(typeof i==='string'){const f=FUSE[+i.slice(1)],y=S.yaw||0;for(let j=0;j<n;j++){const b4=new Set(live);f.run(1);if(j)for(const q of live)if(!b4.has(q)){q.g.position.x+=Math.cos(y)*3;q.g.position.z-=Math.sin(y)*3}}mark(from,[f.a,f.b])}else{summon(i,1,n);mark(from,[i])}}
const PAY=.08,price=()=>{const s=sel(),n=(typeof s==='string'?2:1)*(SH.inDom()?2:1);return Math.ceil(st.max*PAY)*n};
SH.price=price;
SH.cast=()=>{const s=sel(),twin=SH.inDom(),fu=typeof s==='string',cost=price();if(S.hp<=cost){say(`Мало здоровья: тень стоит ${cost} HP`,1200);return}
 S.hp-=cost;screenBlood(1);num(a.set(pos.x,pos.y+2.1,pos.z).clone(),'−'+cost+' HP','crit');S.cds.ten=twin?2:fu?11:cdOf('ten');S.act={n:'summon',t:0,d:.55};SFX.cast();buzz([30,30,80]);shock(a.set(pos.x,.1,pos.z),0x6a48ff,fu?6:3.5,.45,true);say((fu?'Слияние: '+FUSE[+s.slice(1)].n:nm(s))+(twin?' ×2':'')+` · −${cost} HP`,1300);call(s,twin?2:1)};

// ---- колосс: долгое удержание и часть здоровья ----
const PRICE=.3,KILLS=25,need=()=>Math.max(0,KILLS-(S.colK||0));
function colossus(){if(need()>0){say(`Колосс: ещё ${need()} убийств`,1100);return false}if(S.hp<=st.max*PRICE+1){say('Мало здоровья для колосса',1100);return false}
 S.hp-=st.max*PRICE;const twin=SH.inDom();S.colK=0;S.weakT=S.t+8;S.slowT=Math.max(S.slowT||0,8);screenBlood(3);S.shake=1.2;SFX.gong();SFX.roar?.();buzz([100,50,250]);S.act={n:'summon',t:0,d:.8};say('Теневой колосс',1600);call(9,1);say('Колосс забрал силы: слабость 8 с',1800);return true}

// ---- приручение: дикую тень нужно победить ----
let wildId=0,wildT=35;
const RED=new THREE.MeshBasicMaterial({color:0xff1038,fog:false});
function wildModel(){const i=wildId,g=new THREE.Group(),b=new THREE.Group();g.add(b);let m,fly=0;
 if(i===1){m=bird(2);fly=1.3}else if(i===2){m=toad();m.scale.setScalar(1.1)}else if(i===3){m=serpent()}else if(i===4){m=bull();m.scale.setScalar(.85)}else if(i===5){m=elephant();m.scale.setScalar(.6)}else if(i===6){m=rabbit();m.scale.setScalar(3)}else if(i===7)m=deer();else if(i===8){m=bird(1.1);fly=1.2}else if(i===9){m=giant();m.scale.setScalar(.6)}else m=beast4({eye:RED});
 b.add(m);const ring=new THREE.Mesh(new THREE.TorusGeometry(1,.05,6,32).rotateX(Math.PI/2),RED);ring.position.y=.1;g.add(ring);const l=glow(3.5,{color:0xff2050,opacity:.6});l.position.y=2.6;g.add(l);
 return{g,b,legs:[],arms:[],wild:i,anim(e,dt,v){const t=(e.wt=(e.wt||0)+dt),u=m.userData;ring.rotation.y+=dt*3;ring.scale.setScalar(1+Math.sin(t*6)*.12);b.position.y=fly+(fly?Math.sin(t*3)*.25:0);
   if(i===1||i===8)u.flap(t);else if(i===2){u.idle(t,v<.3);b.position.y=Math.abs(Math.sin(t*5))*.7}else if(i===3)coil(m,3,t);else if(i===6){b.position.y=Math.abs(Math.sin(t*9))*.6;u.b.rotation.x=Math.sin(t*9)*.35}else if(i===9){u.arms.forEach((s,k)=>s.rotation.x=Math.sin(t*4+k*3.14)*.7);b.position.y=Math.abs(Math.sin(t*4))*.12}else u.run(t,v>.3?1:.15);
   if(Math.random()<dt*24)smoke(g.position.x,g.position.y+fly,g.position.z,1,1.2,1.4,1.2,1.3,.12)},
  die(e,dt){b.scale.setScalar(Math.max(.01,1-e.t*.8));b.rotation.y+=dt*9;ring.scale.setScalar(Math.max(.01,1-e.t));l.visible=false;smoke(g.position.x,g.position.y,g.position.z,4,1,1.5,1,2.4,.14)}}}
KIND.wild={make:wildModel,hp:240,sp:3.6,dmg:13,r:.8,h:1.1,hit:.8};
const nextWild=()=>TEN.map((v,i)=>i).find(i=>!data().own.includes(i));
function challenge(i){if(S.mode!=='play'||foes.some(e=>e.kind==='wild')){say('Дикая тень уже здесь',900);return}
 wildId=i;KIND.wild.hp=150+i*45;const f=fwd(),x=clamp(pos.x+f.x*8,-L.x+1,L.x-1),z=clamp(pos.z+f.z*8,L.z0+1,L.z1-1),e=spawn('wild',[x,z]);e.wild=i;
 shock(a.set(x,.2,z),0xff2050,7,.6,true);burst(a.set(x,1,z),30,0x1a0a40,7,.18);SFX.gong();S.shake=.7;say(`Дикая тень: «${nm(i)}». Победите её`,2600);wildT=60}
const dmgPrev=damage;damage=function(e,d,o={}){if(o.summon&&dead.size)d*=1+.15*dead.size;const alive=e.hp>0;dmgPrev(e,d,o);
 if(alive&&e.hp<=0&&!e.k.fixed&&!o.summon&&S.mode==='play')S.colK=(S.colK||0)+1;
 if(alive&&e.kind==='wild'&&e.hp<=0&&e.stolen){stolen.delete(e.wild);say(`Тень «${nm(e.wild)}» отбита!`,2200);SFX.gong();shock(a.set(pos.x,.2,pos.z),0x7a58ff,7,.6,true);SH.paint()}
 else if(alive&&e.kind==='wild'&&e.hp<=0&&TEN[e.wild]&&!data().own.includes(e.wild)){data().own.push(e.wild);data().sel=e.wild;save();say(`Тень «${nm(e.wild)}» теперь ваша!`,2600);SFX.gong();shock(a.set(pos.x,.2,pos.z),0x7a58ff,8,.7,true);SH.paint()}};

// ---- гибель теней рядом с боссом ----
function lose(q){const ids=q.ids.filter(i=>i>0&&i!==9&&!dead.has(i));if(!ids.length)return;const i=ids[0],p=q.g.position;dead.add(i);
 for(const v of live)if(v.ids?.includes(i))v.life=Math.min(v.life,v.t+.35);
 burst(a.set(p.x,1,p.z),40,0x2a1060,9,.2);shock(a.set(p.x,.2,p.z),0xff2030,6,.5,true);S.shake=.9;SFX.boom();SFX.glass?.();buzz([120,60,120]);say(`Тень «${nm(i)}» пала. Остальные сильнее на ${dead.size*15}%`,2600)}
const updPrev=update;update=function(dt){updPrev(dt);if(S.mode!=='play'||S.fin||S.pick)return;
  const boss=foes.filter(e=>e.k.big);
 for(const q of live){if(!q.ids)continue;if(dead.size&&!q.buff){q.buff=1;q.sc=(q.sc||1)*(1+.07*dead.size)}
  if(boss.some(e=>Math.hypot(e.m.g.position.x-q.g.position.x,e.m.g.position.z-q.g.position.z)<3.4)){q.hurt=(q.hurt||0)+dt;if(q.hurt>1.1){q.hurt=-9;lose(q);break}}}
 if(!boss.length&&!S.dom2&&!(S.bossDom>0)&&foes.length>1&&!foes.some(e=>e.kind==='wild')&&nextWild()!==undefined&&(wildT-=dt)<0)challenge(nextWild())};

// ---- колесо ----
const css=document.createElement('style');css.textContent=`#wheel{position:fixed;inset:0;z-index:30;background:radial-gradient(circle at 50% 42%,#1c1048ee,#04020cf4 70%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;color:#fff;font-weight:700;touch-action:none;user-select:none}
#wheel[hidden]{display:none}#wheel h3{margin:0;font-size:15px;letter-spacing:.08em;text-transform:uppercase;color:#b9a6ff}#wheel .ring{position:relative;width:min(92vw,52vh);aspect-ratio:1}
#wheel button{font:inherit;color:#fff;background:#160c38;border:2px solid #6a48ff;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0;line-height:1.1}
#wheel .ring>button{position:absolute;width:21%;height:21%;font-size:9px;transform:translate(-50%,-50%)}#wheel .ring i{font-style:normal;font-size:22px}
#wheel button.on{background:#6a48ff;box-shadow:0 0 18px #8a6aff}#wheel button.lock{border-style:dashed;border-color:#ff3050;background:#24060f}#wheel button.lock i{filter:brightness(0) invert(.35)}#wheel button.dead{opacity:.3;border-color:#555}
#wheel .ring>button.big{width:36%;height:36%;left:50%;top:50%;font-size:11px;border-color:#ff3060;overflow:hidden;background:#2a0616}#wheel .big i{font-size:36px}#wheel .big em{position:absolute;left:0;right:0;bottom:0;height:0;background:#ff204088}#wheel .big *:not(em){position:relative;z-index:1}
#wheel .fu{display:grid;grid-template-columns:1fr 1fr;gap:6px;width:min(92vw,360px)}#wheel .fu button{border-radius:12px;padding:6px 4px;font-size:11px;flex-direction:row;gap:5px}
#wheel .x{border-radius:20px;padding:8px 26px;font-size:13px}#wheel .row{display:flex;gap:10px}#wheel button.back{border-color:#4affa0;background:#06241a;opacity:.85}#wheel button.back i{filter:grayscale(1)}`;document.head.appendChild(css);
const wheel=document.createElement('div');wheel.id='wheel';wheel.hidden=true;document.body.appendChild(wheel);
const close=()=>{if(wheel.hidden)return;wheel.hidden=true;clearInterval(holdI);S.pick=false};
let holdI;
function paint(){if(wheel.hidden)return;const d=data(),s=sel();
 const ring=[0,1,2,3,4,5,6,7,8].map(i=>{const an=i/9*6.2832,own=d.own.includes(i),x=50+Math.sin(an)*39,y=50-Math.cos(an)*39;
  return`<button data-i="${i}" class="${!own?'lock':stolen.has(i)?'dead':dead.has(i)?'back':s===i?'on':''}" style="left:${x}%;top:${y}%"><i>${ICON[i]}</i>${!own?'победить':stolen.has(i)?'украдена':dead.has(i)?'вернуть −25%':nm(i).split(' ').pop()}</button>`}).join('');
 const g=d.own.includes(9),gd=dead.has(9),cd=need();
 wheel.innerHTML=`<h3>Десять теней</h3><div class="ring">${ring}<button class="big ${!g?'lock':gd?'back':''}" data-i="9"><em></em><i>${ICON[9]}</i><span>${!g?'победить':gd?'вернуть −25%':cd>0?'ещё '+cd+' убийств':'Колосс<br>держите · −30% HP'}</span></button></div>
 <h3>Слияние</h3><div class="fu">${FUSE.map((f,i)=>{const ok=has(f.a)&&has(f.b);return`<button data-f="${i}" class="${!ok?'lock':s==='f'+i?'on':''}"><span>${f.i}</span>${ok?f.n:nm(f.a).split(' ').pop()+' + '+nm(f.b).split(' ').pop()}</button>`}).join('')}</div><div class="row"><button class="x book">Бестиарий</button><button class="x">Закрыть</button></div>`}
SH.paint=()=>{btn.querySelector('span').textContent=SH.label();paint()};
function open(){if(S.mode!=='play'||S.fin||S.clash||S.castT>0||S.pick)return;S.pick=true;wheel.hidden=false;paint();SFX.click();buzz(25)}
wheel.addEventListener('pointerdown',ev=>{ev.preventDefault();const t=ev.target.closest('button');if(!t){if(ev.target===wheel)close();return}
 if(t.classList.contains('book')){book();return}
 if(t.classList.contains('x')){close();return}
 if(t.classList.contains('back')){revive(+t.dataset.i);return}if(t.classList.contains('dead'))return;
 if(t.dataset.f!==undefined){if(t.classList.contains('lock')){say('Сначала приручите обе тени',1100);return}data().sel='f'+t.dataset.f;save();close();SH.paint();SFX.click();return}
 const i=+t.dataset.i;if(t.classList.contains('lock')){close();challenge(i);return}
 if(i===9){if(need()>0){say(`Колосс: ещё ${need()} убийств`,1100);return}const em=t.querySelector('em');let n=0;clearInterval(holdI);holdI=setInterval(()=>{n++;em.style.height=n*5+'%';if(n%5===0)buzz(20);if(n>=20){clearInterval(holdI);close();colossus()}},50);
  const stop=()=>{clearInterval(holdI);em.style.height=0;removeEventListener('pointerup',stop);removeEventListener('pointercancel',stop)};addEventListener('pointerup',stop);addEventListener('pointercancel',stop);return}
 data().sel=i;save();close();SH.paint();SFX.click()});

// кнопка: короткое нажатие зовёт, удержание открывает колесо
let tm=null;
btn.addEventListener('pointerdown',v=>{v.preventDefault();if(editing)return;clearTimeout(tm);tm=setTimeout(()=>{tm=null;open()},320)});
btn.addEventListener('pointerup',()=>{if(tm){clearTimeout(tm);tm=null;useAb('ten')}});
btn.addEventListener('pointercancel',()=>{clearTimeout(tm);tm=null});
btn.addEventListener('contextmenu',v=>v.preventDefault());
addEventListener('keydown',e=>{if(e.code==='KeyT'&&!e.repeat&&$('talk').hidden)wheel.hidden?open():close()});
const hudPrev=hudCombat;hudCombat=function(){hudPrev();const t=SH.label();const s=btn.querySelector('span');if(s.textContent!==t)s.textContent=t};
const clearPrev=resetCombat;resetCombat=function(){close();stolen.clear();S.order=null;mk_.visible=false;shut();wildT=35;clearPrev()};
const chPrev=chapter;chapter=function(...q){dead.clear();return chPrev(...q)};
// пауза, смерть или сцена поверх колеса: колесо закрываем, иначе оно остаётся поверх другого экрана
const modeW=setMode;setMode=function(m){if(m!=='play'){close();shut()}modeW(m)};

// ---- вторая жизнь: вернуть павшую тень за здоровье ----
function revive(i){if(!dead.has(i))return;if(S.hp<=st.max*.25+1){say('Мало здоровья, чтобы вернуть тень',1200);return}
 S.hp-=st.max*.25;dead.delete(i);screenBlood(2);buzz([60,40,120]);SFX.heal?.();say(`Тень «${nm(i)}» вернулась`,1600);shock(a.set(pos.x,.15,pos.z),0x4affa0,5,.6,true);burst(a.set(pos.x,1,pos.z),34,0x4affa0,7,.14);save();SH.paint()}
SH.revive=revive;

// ---- Зарубин крадёт тень ----
function steal(z){const s=sel(),list=SH.alive().filter(i=>i>0),i=typeof s==='number'&&s>0&&has(s)?s:list[Math.floor(Math.random()*list.length)]??(has(0)?0:undefined);if(i===undefined)return false;
 stolen.add(i);for(const q of live)if(q.ids?.includes(i))q.life=Math.min(q.life,q.t+.35);
 wildId=i;KIND.wild.hp=200+i*25;const p=z.m.g.position,e=spawn('wild',[clamp(p.x+2.5,-L.x+1,L.x-1),p.z]);e.wild=i;e.stolen=true;
 burst(a.set(pos.x,1,pos.z),30,0xff2050,9,.16);shock(a.set(p.x,.2,p.z),0xff2050,8,.7,true);S.shake=1;SFX.gong();buzz([120,60,200]);say(`Зарубин украл тень «${nm(i)}»! Отбейте её`,3000);chat([['Z','Твои тени помнят, кто их создал.']]);SH.paint();return true}
const stealPrev=update;update=function(dt){stealPrev(dt);if(S.mode!=='play'||S.fin||S.pick)return;
 const z=foes.find(e=>e.kind==='zarubin');
 if(z){const k=z.hp/z.max,n=z.stole||0;if((n===0&&k<.7||n===1&&k<.35)&&!foes.some(e=>e.stolen)&&steal(z))z.stole=n+1}
 else if(stolen.size){stolen.clear();for(const e of foes.filter(e=>e.stolen)){burst(center(e,a),20,0x7a58ff,7,.14);scene.remove(e.m.g);foes.splice(foes.indexOf(e),1)}say('Украденные тени вернулись',2000);SH.paint()}};

// ---- приказ свайпом по врагу ----
const mk_=new THREE.Group();{const m=new THREE.MeshBasicMaterial({color:0xb090ff,transparent:true,opacity:.95,depthTest:false,fog:false});const r=new THREE.Mesh(new THREE.TorusGeometry(.75,.05,6,32).rotateX(Math.PI/2),m);r.position.y=.12;mk_.add(r);
 const t=new THREE.Mesh(new THREE.ConeGeometry(.26,.55,4),m);t.rotation.x=Math.PI;t.renderOrder=9;mk_.add(t);mk_.userData={r,t};mk_.visible=false;scene.add(mk_)}
const scr=new V3;
const under=(x,y)=>{let best=null,d=60;for(const e of foes){if(e.k.fixed&&e.kind!=='core')continue;center(e,scr).project(camera);if(scr.z>1)continue;const q=Math.hypot((scr.x+1)/2*innerWidth-x,(1-scr.y)/2*innerHeight-y);if(q<d){d=q;best=e}}return best};
function order(e){if(!live.length)return;S.order={e,t:8};mk_.visible=true;for(const q of live)if(!q.noScale&&!q.ids?.includes(9))q.life+=2.5;say('Стая, взять!',900);SFX.roar?.();buzz([30,30,30]);shock(a.set(e.m.g.position.x,.15,e.m.g.position.z),0xb090ff,4,.4,true);}
SH.order=order;SH.under=under;
const flick=new Map();
$('c').addEventListener('pointerdown',ev=>{if(S.mode!=='play'||S.pick||S.fin||ev.pointerType==='mouse')return;const e=under(ev.clientX,ev.clientY);if(e)flick.set(ev.pointerId,{e,x:ev.clientX,y:ev.clientY,t:performance.now(),yaw:S.yaw,pitch:S.pitch})});
addEventListener('pointerup',ev=>{const f=flick.get(ev.pointerId);if(!f)return;flick.delete(ev.pointerId);if(!live.length)return;
 if(performance.now()-f.t<450&&Math.hypot(ev.clientX-f.x,ev.clientY-f.y)>40&&foes.includes(f.e)){S.yaw=f.yaw;S.pitch=f.pitch;order(f.e)}},true);
addEventListener('pointercancel',ev=>flick.delete(ev.pointerId));
const orderPrev=update;update=function(dt){orderPrev(dt);const o=S.order;if(!o){return}o.t-=dt;if(o.t<=0||!foes.includes(o.e)){S.order=null;mk_.visible=false;return}
 const{r,t}=mk_.userData,p=o.e.m.g.position;mk_.position.set(p.x,0,p.z);r.rotation.y+=dt*4;r.scale.setScalar(1+Math.sin(o.t*9)*.12);t.position.y=o.e.k.h*2+.7+Math.sin(o.t*7)*.15;t.rotation.y+=dt*3};

// ---- бестиарий ----
const LORE=[
 ['Две гончие бросаются на ближнего врага и грызут.','Первые тени пациента №17. Появились в ту ночь, когда вирус не смог его взять.'],
 ['Кружит над головой и пикирует на цель.','Прилетает перед грозой. Говорят, ворон сидел на окне Белой комнаты все сорок дней.'],
 ['Хватает языком и подтаскивает врага к себе.','Тихая и терпеливая. Ждёт столько, сколько нужно.'],
 ['Вырывается из земли под врагами и подбрасывает их.','Живёт под дорогами. Там, где он прошёл, асфальт ещё долго тёплый.'],
 ['Таранит всё на пути по прямой.','Не умеет сворачивать. Хозяин тоже так и не научился.'],
 ['Падает с неба и оглушает всех вокруг.','Самая тяжёлая из теней. Помнит каждого, кого не удалось спасти.'],
 ['Толпа мечется вокруг и не даёт врагам двигаться.','Поодиночке они ничего не стоят. Вместе их не остановить.'],
 ['Ходит рядом и лечит.','Вера рисовала его в детстве. Он пришёл, когда она заболела.'],
 ['Рой летит на врагов и кусает.','Слепые, но слышат сердце сквозь стену.'],
 ['Сам ходит за врагами: кулаки, прыжок, луч и рёв. Забирает часть здоровья.','Тень самой Белой комнаты. Зарубин боялся её выпускать.']];
const FLORE=['Пикирует сверху и бьёт по кругу.','Стягивает всех в одну точку и хлещет кольцами.','Несётся вперёд и каждым шагом сотрясает землю.','Оглушает толпу и лечит хозяина.'];
const shots=[];
function portrait(i){if(shots[i])return shots[i];const sc=new THREE.Scene(),f=[beast4,()=>bird(1.6),toad,serpent,bull,elephant,deer,rabbit,()=>bird(1),giant][i],g=f({});if(i===3)coil(g,3,1);
 g.rotation.y=.75;sc.add(g);const box3=new THREE.Box3().setFromObject(g),c=box3.getCenter(new V3),s=box3.getSize(new V3),r=Math.max(s.x,s.y,s.z)*.5,cam_=new THREE.PerspectiveCamera(34,camera.aspect,.1,200),d=r/Math.tan(.297)/Math.min(1,camera.aspect);
 cam_.position.set(c.x,c.y+d*.18,c.z+d);cam_.lookAt(c);sc.background=new THREE.Color(0x5a48a8);renderer.render(sc,cam_);
 const src=renderer.domElement,n=Math.min(src.width,src.height),cv=document.createElement('canvas');cv.width=cv.height=200;cv.getContext('2d').drawImage(src,(src.width-n)/2,(src.height-n)/2,n,n,0,0,200,200);renderer.render(scene,camera);return shots[i]=cv.toDataURL('image/jpeg',.85)}
const bk=document.createElement('div');bk.id='book';bk.hidden=true;document.body.appendChild(bk);
css.textContent+=`#book{position:fixed;inset:0;z-index:31;background:#06030ff7;color:#e8e2ff;overflow-y:auto;touch-action:pan-y;padding:14px 12px 30px}#book[hidden]{display:none}#book h3{margin:6px 0 12px;text-align:center;letter-spacing:.1em;text-transform:uppercase;color:#b9a6ff}
#book article{display:flex;gap:10px;background:#140c30;border:1px solid #4a34a8;border-radius:14px;padding:8px;margin:0 auto 8px;max-width:420px}#book img{width:96px;height:96px;border-radius:10px;flex:none}#book article.no img{filter:grayscale(1) brightness(.75)}
#book b{display:block;font-size:15px}#book small{display:block;font-size:11px;line-height:1.35;margin-top:3px}#book small.l{color:#9c8fd0;font-style:italic}#book u{text-decoration:none;font-size:10px;color:#4affa0}#book article.no u{color:#ff5070}
#book button{position:sticky;top:0;display:block;margin:0 auto 10px;font:inherit;font-weight:700;color:#fff;background:#6a48ff;border:0;border-radius:20px;padding:9px 30px}`;
function book(){const d=data();close();S.pick=true;
 bk.innerHTML='<button>Назад</button><h3>Бестиарий теней</h3>'+TEN.map((v,i)=>{const own=d.own.includes(i),state=!own?'не приручена':stolen.has(i)?'украдена':dead.has(i)?'пала до конца главы':'ваша';
  return`<article class="${own?'':'no'}"><img src="${portrait(i)}" alt=""><div><b>${own?nm(i):'???'}</b><u>${state}</u><small>${LORE[i][0]}</small><small class="l">${own?LORE[i][1]:'История откроется после победы.'}</small></div></article>`}).join('')+'<h3>Слияния</h3>'+FUSE.map((f,i)=>`<article class="${has(f.a)&&has(f.b)?'':'no'}"><img src="${portrait(f.a)}" alt=""><div><b>${f.n}</b><u>${nm(f.a)} + ${nm(f.b)}</u><small>${FLORE[i]}</small></div></article>`).join('');
 bk.hidden=false;bk.scrollTop=0;bk.querySelector('button').onclick=()=>{shut();open()}}
function shut(){if(bk.hidden)return;bk.hidden=true;S.pick=false}
SH.book=book;SH.steal=steal;
SH.colossus=colossus;SH.challenge=challenge;SH.wheel={open,close};SH.fuse=FUSE;SH.data=data;
})();
