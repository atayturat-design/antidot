// Финалы территорий — эффект, который остаётся герою; мечи Кладбища; вид малой территории; перегрев пилы; слабость после колосса.
(()=>{
const D=window.DOMAIN;if(!D||!window.SWORDS)return;
const lite=()=>document.body.classList.contains('lite'),TAU=6.2832;
// ---------- вся «картинка» эффектов — две склеенные группы: кубики-полоски и кристаллы (два вызова отрисовки) ----------
function pool(geo,max,add){const m=new THREE.InstancedMesh(geo,new THREE.MeshBasicMaterial({color:0xffffff,fog:false,transparent:true,opacity:add?.9:.92,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}),max);
 const c=new THREE.Color(1,1,1);for(let i=0;i<max;i++)m.setColorAt(i,c);m.count=0;m.frustumCulled=false;m.renderOrder=6;m.userData.noflash=true;scene.add(m);return m}
const BARS=pool(new THREE.BoxGeometry(1,1,1),900,false),DOTS=pool(new THREE.OctahedronGeometry(1,0),700,true);
const o=new THREE.Object3D,col_=new THREE.Color,UP=new V3(0,0,1),dv=new V3;let nb=0,nd=0;
function bar(ax,ay,az,bx,by,bz,w,color){if(nb>=900)return;dv.set(bx-ax,by-ay,bz-az);const l=dv.length();if(l<.001)return;o.position.set((ax+bx)/2,(ay+by)/2,(az+bz)/2);o.quaternion.setFromUnitVectors(UP,dv.multiplyScalar(1/l));o.scale.set(w,w,l);o.updateMatrix();BARS.setMatrixAt(nb,o.matrix);BARS.setColorAt(nb,col_.setHex(color));nb++}
function dot(x,y,z,s,color,ry=0,sy=1){if(nd>=700)return;o.position.set(x,y,z);o.rotation.set(0,ry,0);o.scale.set(s,s*sy,s);o.updateMatrix();DOTS.setMatrixAt(nd,o.matrix);DOTS.setColorAt(nd,col_.setHex(color));nd++}
function ring(x,y,z,r,w,color,n=28,spin=0){for(let i=0;i<n;i++){const a=i/n*TAU+spin,b=a+TAU/n*.8;bar(x+Math.sin(a)*r,y,z+Math.cos(a)*r,x+Math.sin(b)*r,y,z+Math.cos(b)*r,w,color)}}
// летящие частицы: from → цель (или свободный разлёт)
const parts=[];
function spray(x,y,z,color,n,speed,life=.6,size=.07,g=9){if(lite())n=Math.ceil(n/2);for(let i=0;i<n&&parts.length<260;i++){const a=rnd(TAU),s=rnd(speed,speed*.3);parts.push({x,y,z,vx:Math.sin(a)*s,vy:rnd(speed*.9,.2),vz:Math.cos(a)*s,t:0,life:life*rnd(1.2,.7),s:size*rnd(1.3,.6),c:color,g})}}
function home(x,y,z,color,n,size=.09){for(let i=0;i<n&&parts.length<260;i++)parts.push({x,y,z,vx:rnd(3,-3),vy:rnd(4,1),vz:rnd(3,-3),t:0,life:.75,s:size*rnd(1.3,.7),c:color,home:true})}
function partTick(dt){for(let i=parts.length;i--;){const p=parts[i];p.t+=dt;if(p.t>=p.life){parts[i]=parts[parts.length-1];parts.pop();continue}
  if(p.home){const k=p.t/p.life,pull=k*k*14;p.x+=p.vx*dt*(1-k)+(pos.x-p.x)*Math.min(1,dt*pull);p.y+=p.vy*dt*(1-k)+(pos.y+1.2-p.y)*Math.min(1,dt*pull);p.z+=p.vz*dt*(1-k)+(pos.z-p.z)*Math.min(1,dt*pull)}
  else{p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<.04){p.y=.04;p.vx=p.vy=p.vz=0}}}}
const E=e=>e.m.g.position,H=e=>e.k.h*(e.k.big?1.4:1);
const live=(r=99,p=pos)=>foes.filter(e=>!e.k.fixed&&Math.hypot(E(e).x-p.x,E(e).z-p.z)<r);
const nearest=(p,skip,r=30)=>{let b=null,d=r;for(const e of foes){if(e===skip||e.k.fixed||e.puppet||D.hid?.(e))continue;const q=Math.hypot(E(e).x-p.x,E(e).z-p.z);if(q<d){d=q;b=e}}return b};

// ---------- табличка действующего эффекта ----------
const css=document.createElement('style');css.textContent=`
#finfx{position:fixed;left:12px;top:calc(env(safe-area-inset-top,0px) + 108px);display:flex;gap:6px;pointer-events:none;z-index:6;white-space:nowrap}
#finfx b{font:700 13px system-ui,sans-serif;color:#fff;background:#0c0810d8;border:1px solid var(--c);border-radius:12px;padding:4px 10px}
#heat{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 124px);transform:translateX(-50%);width:150px;height:9px;background:#000a;border:1px solid #fff6;border-radius:5px;overflow:hidden;pointer-events:none;z-index:6}
#heat i{display:block;height:100%;transform-origin:left;background:linear-gradient(90deg,#ffd040,#ff3020)}#heat.lock{border-color:#ff3020;animation:heatb .25s infinite alternate}@keyframes heatb{to{opacity:.35}}
#swpick{position:fixed;inset:0;z-index:40;background:#07050ce8;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:8px;padding:10px;touch-action:manipulation}
#swpick h3{margin:0;color:#fff;font:800 17px system-ui,sans-serif}#swpick div{display:grid;grid-template-columns:1fr 1fr;gap:7px;width:min(440px,96vw)}
#swpick button{text-align:left;min-height:62px;border-radius:10px;border:2px solid var(--c);background:#140e1c;color:#fff;padding:6px 9px}#swpick button b{display:block;font:700 13px system-ui,sans-serif;color:var(--c)}#swpick button span{font:12px/1.25 system-ui,sans-serif;color:#ddd}
@media(orientation:landscape){#swpick div{grid-template-columns:repeat(4,1fr);width:94vw}#swpick button{min-height:54px}}`;document.head.append(css);
const chips=document.createElement('div');chips.id='finfx';document.body.append(chips);
const heatEl=document.createElement('div');heatEl.id='heat';heatEl.hidden=true;heatEl.innerHTML='<i></i>';document.body.append(heatEl);
const ov=document.createElement('div');ov.id='swpick';ov.hidden=true;document.body.append(ov);

// ---------- мечи на выбор ----------
const SHORT={mute:'враги без способностей',reap:'удары лечат тебя',sky:'режет всё впереди, 2 раза',exec:'прыжок и удар сверху',shade:'убитые дерутся за тебя',flower:'лезвия из земли',last:'разрез по всем, 2 раза',rain:'мечи падают с неба',dance:'клинок мечется по врагам',giant:'раскалывает землю, 2 раза',ring:'мечи кружат вокруг тебя',moon:'три серпа насквозь'};
const USES={sky:2,last:2,giant:2,dance:3};
function lend(k,sec){SWORDS.lend(k,sec,USES[k]||99);const t=SWORDS.TECH[k];say(`${t.n}: ${SHORT[k]}. Бейте кнопкой «Огонь»`,2200);ringFx={t:0,c:t.col};SFX.pick();SFX.slash()}
let ringFx=null;
function choose(){const keys=Object.keys(SHORT);if(window.NO_PICK){lend(keys[0],10);return}
 S.pick=true;input.fire=false;input.x=input.y=0;ov.replaceChildren();const h=document.createElement('h3');h.textContent='Выбери меч на 10 секунд';const g=document.createElement('div');
 for(const k of keys){const t=SWORDS.TECH[k],b=document.createElement('button');b.style.setProperty('--c','#'+t.col.toString(16).padStart(6,'0'));b.innerHTML=`<b>${t.n}</b><span>${SHORT[k]}</span>`;b.onclick=()=>{ov.hidden=true;S.pick=false;lend(k,10)};g.append(b)}
 ov.append(h,g);ov.hidden=false}

// ---------- финалы ----------
const DEF={stop:{n:'Стоп-время',t:3,c:'#ffc070'},blood:{n:'Вампиризм',t:4,c:'#ff3048'},shrine:{n:'Эхо разреза',t:5,c:'#ff6a3a'},puppet:{n:'Марионетки',t:6,c:'#ffd24a'},mirror:{n:'Двойники',t:8,c:'#8ad8ff'},shadows:{n:'Зверь',t:8,c:'#9a78ff'},future:{n:'Призрак',t:5,c:'#4affc8'},grave:{n:'Свой меч',t:0,c:'#d8d0e8'}};
const FX={};// действующие эффекты: ключ → {t,...}
const on=k=>FX[k]&&FX[k].t>0;
let echoing=false;const later=[];
const INIT={
 stop(){$('c').style.filter='grayscale(.85) contrast(1.12)';return{}},
 blood(){return{}},shrine(){return{cd:0}},
 puppet(){const set=live(20).filter(e=>!e.k.big&&!e.human);for(const e of set){e.puppet={cd:rnd(.5)};spray(E(e).x,H(e)*1.8,E(e).z,0xffd24a,8,3)}return{set}},
 mirror(){const mats=[0x6ac8ff,0xb8a8ff].map(c=>new THREE.MeshBasicMaterial({color:c,fog:false}));const list=mats.map((m,i)=>{const g=hero.g.clone(true),pairs=[],kill=[];
   const walk=(a_,b_)=>{for(let j=0;j<b_.children.length;j++){const p=a_.children[j],q=b_.children[j];if(!p||!q)continue;pairs.push([p,q]);walk(p,q)}};walk(hero.g,g);
   g.traverse(q=>{q.userData={};if(q.isSprite||q.isLight)kill.push(q);else if(q.isMesh){if(q.material.transparent)kill.push(q);else q.material=m;q.layers.mask=1}});for(const q of kill)q.visible=false;
   scene.add(g);return{g,pairs,dead:new Set(kill),side:i?1:-1,cd:0}});for(const c of list)spray(pos.x+c.side*1.5,1.2,pos.z,0x9ae4ff,30,5);SFX.glass();return{list,mats}},
 shadows(){const eye=new THREE.MeshBasicMaterial({color:0xb090ff,fog:false}),g=SHADOWS.models.beast4({eye});g.scale.setScalar(2.4);g.position.set(pos.x+Math.cos(S.yaw)*2.5,0,pos.z-Math.sin(S.yaw)*2.5);scene.add(g);shock(a.set(g.position.x,.15,g.position.z),0x7a58ff,8,.7,true);spray(g.position.x,1,g.position.z,0x7a58ff,50,7,.8,.14);SFX.growl();S.shake=1;return{g,eye,cd:.4,run:0}},
 future(){return{h:[],n:0}}};
const END={
 stop(){$('c').style.filter='';D.release?.();shock(a.set(pos.x,.15,pos.z),0xffc070,18,.6,true)},
 puppet(f){for(const e of f.set){e.puppet=null;if(foes.includes(e)){E(e).y=0;e.m.g.rotation.z=0;e.stun=.3}}},
 mirror(f){for(const c of f.list){spray(c.g.position.x,1.2,c.g.position.z,0x9ae4ff,30,5);scene.remove(c.g)}for(const m of f.mats)m.dispose();SFX.glass()},
 shadows(f){spray(f.g.position.x,1.2,f.g.position.z,0x4a2aa0,50,6,.9,.16);scene.remove(f.g);f.eye.dispose()}};
function stopFx(k){const f=FX[k];if(!f)return;delete FX[k];END[k]?.(f)}
function reset(){if(!ov.hidden)S.pick=false;for(const k in FX)stopFx(k);parts.length=0;later.length=0;show.length=0;ringFx=null;ov.hidden=true;BARS.count=DOTS.count=0;chips.replaceChildren();heat=lock=0;heatEl.hidden=true;$('c').style.filter=''}
function go(k){const d=DEF[k];if(!d)return;
 const sc=window.DOMSHOW?.score||0,[r,coins]=sc>=1800?['S',120]:sc>=1100?['A',70]:sc>=600?['B',40]:sc>=250?['C',20]:['D',5];meta.coins+=coins;
 shock(a.set(pos.x,.12,pos.z),parseInt(d.c.slice(1),16),12,.7,true);spray(pos.x,1.2,pos.z,parseInt(d.c.slice(1),16),40,8,.8,.11);S.inv=Math.max(S.inv,.8);
 setTimeout(()=>{if(S.mode==='play')say(`${d.n} · ранг ${r} +${coins}`,1600)},900);
 if(k==='grave'){choose();return}
 stopFx(k);FX[k]={t:d.t,age:0,...INIT[k]()}}
for(const k in D.MODE)D.MODE[k].final=function(){go(k)};
D.wake=()=>go('stop');
for(const k in DEF)if(D.LIST[k])D.LIST[k].f=DEF[k].n;

// ---------- ход эффектов ----------
const RUN={
 stop(f){const x=pos.x,z=pos.z;ring(x,.12,z,9,.09,0xffd890,48);for(let i=0;i<12;i++){const an=i/12*TAU;bar(x+Math.sin(an)*8,.13,z+Math.cos(an)*8,x+Math.sin(an)*9,.13,z+Math.cos(an)*9,.14,0xfff0c0)}
   const s=Math.floor((3-f.t)*4)/4*TAU/3;bar(x,.15,z,x+Math.sin(s)*7.6,.15,z+Math.cos(s)*7.6,.12,0xffffff);bar(x,.14,z,x+Math.sin(s/12)*5,.14,z+Math.cos(s/12)*5,.22,0xffc070);
   for(let i=0;i<46;i++){const an=i*2.4,r=2+(i%9)*1.1;dot(x+Math.sin(an)*r,.4+(i*.37)%3,z+Math.cos(an)*r,.05,0xfff0c0,an)}
   for(const e of live(22))ring(E(e).x,E(e).y+H(e),E(e).z,e.k.r+.35,.04,0xcfe8ff,14)},
 blood(f){const t=f.age;ring(pos.x,pos.y+.14,pos.z,1.3,.08,0xc00818,22,t*2);for(let i=0;i<10;i++){const an=t*3.2+i*.628;dot(pos.x+Math.sin(an)*.95,pos.y+.3+((t*1.4+i*.19)%1.7),pos.z+Math.cos(an)*.95,.075,0xff2038,an,1.9)}},
 shrine(f){const t=f.age;for(let i=0;i<3;i++){const an=t*4+i*2.094,x=pos.x+Math.sin(an)*1.25,z=pos.z+Math.cos(an)*1.25,y=pos.y+1.2+Math.sin(t*5+i)*.2,cx=Math.cos(an),cz=-Math.sin(an);bar(x-cx*.5,y-.25,z-cz*.5,x+cx*.5,y+.25,z+cz*.5,.05,0xffffff);bar(x-cx*.62,y-.31,z-cz*.62,x+cx*.62,y+.31,z+cz*.62,.022,0xff4020)}},
 puppet(f){for(const e of f.set){if(!e.puppet||!foes.includes(e))continue;const p=E(e),h=H(e);for(const s of[-.3,0,.3])bar(p.x+s,p.y+h*(s?.95:1.55),p.z,p.x+s*2.4,7,p.z,.018,0xffe090);bar(p.x-.72,7,p.z,p.x+.72,7,p.z,.09,0xc08a20);bar(p.x,7,p.z-.5,p.x,7,p.z+.5,.09,0xc08a20);dot(p.x,p.y+h*1.85,p.z,.17,0xffd24a,f.age*3,1.4)}},
 mirror(f){for(const c of f.list){ring(c.g.position.x,.13,c.g.position.z,.75,.05,0x8ad8ff,16,f.age*3*c.side);for(let i=0;i<5;i++){const an=f.age*2*c.side+i*1.256;dot(c.g.position.x+Math.sin(an)*.9,.5+i*.35,c.g.position.z+Math.cos(an)*.9,.07,0xd8f4ff,an,2.4)}}},
 shadows(f){const p=f.g.position;ring(p.x,.13,p.z,2.3,.14,0x2a1060,20,f.age);for(let i=0;i<14;i++){const an=i*.449+f.age,r=1+(i%3)*.5,y=(f.age*1.6+i*.21)%2.4;dot(p.x+Math.sin(an)*r,y,p.z+Math.cos(an)*r,.13*(1-y/2.6),0x7a58ff,an,1.6)}},
 future(f){ring(pos.x,pos.y+.13,pos.z,1.1,.05,0x4affc8,18,-f.age*2);for(let j=1;j<=3;j++){const q=f.h[f.h.length-1-j*5];if(!q)continue;const[x,y,z]=q,w=.05/j+.02;bar(x-.14,y,z,x-.1,y+.8,z,w,0x2affb0);bar(x+.14,y,z,x+.1,y+.8,z,w,0x2affb0);bar(x,y+.8,z,x,y+1.45,z,w*3,0x2affb0);bar(x-.35,y+.95,z,x,y+1.35,z,w,0x2affb0);bar(x+.35,y+.95,z,x,y+1.35,z,w,0x2affb0);dot(x,y+1.68,z,.15,0x2affb0)}}};
const TICK={
 puppet(f,dt){for(const e of f.set){const q=e.puppet;if(!q||!foes.includes(e))continue;const p=E(e);e.stun=Math.max(e.stun||0,.2);p.y=.18+Math.sin(f.age*7+e.ph)*.08;e.m.g.rotation.z=Math.sin(f.age*9+e.ph)*.12;
    const t=nearest(p,e)||f.set.find(x=>x!==e&&x.puppet&&foes.includes(x));if(!t)continue;const tx=E(t).x-p.x,tz=E(t).z-p.z,l=Math.hypot(tx,tz)||1;e.m.g.rotation.y=Math.atan2(tx,tz);
    if(l>1.3){p.x+=tx/l*Math.min(l-1.3,dt*6);p.z+=tz/l*Math.min(l-1.3,dt*6)}else if((q.cd-=dt)<0){q.cd=.75;const c=center(t,new V3);spray(c.x,c.y,c.z,0xc81020,10,4);shock(c,0xffd24a,1.2,.2);SFX.flesh();damage(t,t.k.big?22:38,{summon:true})}}},
 mirror(f,dt){for(const c of f.list){c.cd-=dt;const x=pos.x+Math.cos(S.face)*1.5*c.side,z=pos.z-Math.sin(S.face)*1.5*c.side;
    for(const[p,q]of c.pairs){q.quaternion.copy(p.quaternion);q.position.copy(p.position);if(!c.dead.has(q))q.visible=p.visible}
    c.g.position.set(x,hero.g.position.y,z);c.g.rotation.y=S.face}},
 shadows(f,dt){const p=f.g.position,e=nearest(p,null,24);let sp=0;f.cd-=dt;
   const tx=(e?E(e).x:pos.x+2)-p.x,tz=(e?E(e).z:pos.z+2)-p.z,l=Math.hypot(tx,tz)||1;f.g.rotation.y=Math.atan2(tx,tz);
   if(l>(e?2.4:1)){sp=9;p.x+=tx/l*Math.min(l,sp*dt);p.z+=tz/l*Math.min(l,sp*dt)}else if(e&&f.cd<=0){f.cd=.65;f.bite=.2;shock(a.set(E(e).x,.15,E(e).z),0x7a58ff,3.4,.3,true);SFX.flesh();S.shake=Math.max(S.shake,.45);buzz(35);for(const q of live(2.8,E(e))){const c=center(q,new V3);spray(c.x,c.y,c.z,0xb00818,14,5);q.stun=Math.max(q.stun||0,q.k.big?.1:.5);damage(q,q.k.big?70:Math.max(45,q.max*.4),{black:true,summon:true})}}
   f.run+=dt;f.g.userData.run?.(f.run,sp?1:.15);f.bite=Math.max(0,(f.bite||0)-dt);p.y=Math.sin((f.bite/.2)*Math.PI)*.8},
 future(f){f.h.push([pos.x,pos.y,pos.z]);if(f.h.length>40)f.h.shift()}};

// ---------- малая территория: что именно происходит ----------
let smallSword=null,slashT=0;const cuts=[];
const SMALL={
 stop(l,t){const s=t*1.6;bar(pos.x,.14,pos.z,pos.x+Math.sin(s)*6.6,.14,pos.z+Math.cos(s)*6.6,.1,0xffd890);ring(pos.x,.13,pos.z,6.8,.07,0xffd890,36);
   for(const e of l){const p=E(e),y=p.y+H(e);for(let i=0;i<5;i++){const an=i*1.256+e.ph,r=1.05+Math.sin(t*2+i)*.08,x=p.x+Math.sin(an)*r,z=p.z+Math.cos(an)*r,hy=y+Math.sin(i*2.1)*.45;bar(x,hy,z,x-Math.sin(an)*.34,hy,z-Math.cos(an)*.34,.045,0xffe0a0);dot(x-Math.sin(an)*.38,hy,z-Math.cos(an)*.38,.055,0xffffff)}}},
 blood(l,t){for(const e of l){const p=E(e),h=H(e);for(let i=0;i<3;i++){const an=i*2.09+e.ph,x=p.x+Math.sin(an)*.7,z=p.z+Math.cos(an)*.7,m=.5+Math.sin(t*6+i)*.12;bar(x,0,z,x+(p.x-x)*.4,h*m,z+(p.z-z)*.4,.075,0x8a0210);bar(x+(p.x-x)*.4,h*m,z+(p.z-z)*.4,p.x,p.y+h,p.z,.05,0xc00818)}
     for(let i=0;i<3;i++){const k=(t*.9+i*.33+e.ph)%1;dot(p.x+(pos.x-p.x)*k,p.y+h+(pos.y+1.2-p.y-h)*k+Math.sin(k*3.14)*.8,p.z+(pos.z-p.z)*k,.075,0xff2038,0,1.6)}}},
 puppet(l,t){for(const e of l){const p=E(e),h=H(e);for(const s of[-.35,0,.35])bar(p.x+s,p.y+h*(s?1:1.55),p.z,p.x+s*2+Math.sin(t*3+e.ph)*.3,6,p.z,.016,0xffe090);bar(p.x-.7,6,p.z,p.x+.7,6,p.z,.08,0xc08a20);dot(p.x,p.y+h*1.85,p.z,.13,0xffd24a,t*3,1.4)}},
 mirror(l,t){for(const e of l){const p=E(e),h=H(e);for(let i=0;i<5;i++){const an=t*1.8+i*1.256+e.ph,x=p.x+Math.sin(an)*.95,z=p.z+Math.cos(an)*.95,y=p.y+h*(.6+.3*(i%3));bar(x,y-.28,z,x+Math.cos(an)*.1,y+.28,z-Math.sin(an)*.1,.07,0xbfeaff);if((t*5+i|0)%7===0)dot(x,y+.3,z,.14,0xffffff)}}},
 shrine(l,t,dt){if((slashT-=dt)<0){slashT=.28;const e=l[Math.floor(Math.random()*l.length)];if(e){const c=center(e,new V3),an=rnd(1.3,-1.3);cuts.push({c,an,t:.3});spray(c.x,c.y,c.z,0xb00818,8,4);SFX.slash()}}
   for(let i=cuts.length;i--;){const q=cuts[i];q.t-=dt;if(q.t<=0){cuts.splice(i,1);continue}const r=Math.cos(S.yaw),s=-Math.sin(S.yaw),dx=r*Math.cos(q.an)*1.5,dy=Math.sin(q.an)*1.5,dz=s*Math.cos(q.an)*1.5,w=q.t*.3;bar(q.c.x-dx,q.c.y-dy,q.c.z-dz,q.c.x+dx,q.c.y+dy,q.c.z+dz,w,0x300000);bar(q.c.x-dx*.9,q.c.y-dy*.9,q.c.z-dz*.9,q.c.x+dx*.9,q.c.y+dy*.9,q.c.z+dz*.9,w*.35,0xffffff)}},
 shadows(l,t){for(const e of l){const p=E(e),h=H(e);ring(p.x,.12,p.z,.8,.12,0x14062a,12,t);for(let i=0;i<4;i++){const an=i*1.571+e.ph,x=p.x+Math.sin(an)*.75,z=p.z+Math.cos(an)*.75,y=h*(.55+Math.sin(t*4+i)*.18),mx=p.x+Math.sin(an)*.32,mz=p.z+Math.cos(an)*.32;bar(x,0,z,x,y*.6,z,.11,0x0c0420);bar(x,y*.6,z,mx,y,mz,.08,0x0c0420);dot(mx,y,mz,.09,0x7a58ff)}}},
 future(l,t){for(const e of l){const p=E(e),y=p.y+H(e)*1.1,r=.55+Math.sin(t*6)*.07;ring(p.x,y,p.z,r,.04,0x4affc8,12,t*2);dot(p.x,p.y+H(e)*2,p.z,.1,0xbfffe8,t*4);
     const dx=pos.x-p.x,dz=pos.z-p.z,m=Math.hypot(dx,dz)||1;for(let i=1;i<=4;i++){const k=Math.min(m,i*.55+(t*2%1)*.55);bar(p.x+dx/m*k,.13,p.z+dz/m*k,p.x+dx/m*(k+.25),.13,p.z+dz/m*(k+.25),.1,0x4affc8)}}},
 grave(l){for(const e of l){const p=E(e),r=Math.max(.6,e.k.r*1.6);for(let i=0;i<2;i++)ring(p.x,p.y+.3+i*.6,p.z,r*(i?.7:1),.06,0xb8a8e0,12,S.t*(i?-2:2))}}};

// ---------- каждый клинок: своя видимая картина удара ----------
const show=[];const art=(life,draw)=>{if(show.length<24)show.push({t:0,life,draw})};
const fwd=()=>new V3(Math.sin(S.yaw),0,Math.cos(S.yaw));
const flatLine=(x,z,an,r0,r1,y,w,c)=>bar(x+Math.sin(an)*r0,y,z+Math.cos(an)*r0,x+Math.sin(an)*r1,y,z+Math.cos(an)*r1,w,c);
const cone=(half,r)=>live(r).filter(e=>{const dx=E(e).x-pos.x,dz=E(e).z-pos.z;return Math.hypot(dx,dz)<1.6||Math.abs(angDiff(Math.atan2(dx,dz),S.yaw))<half});
const arcAt=(x,y,z,r,mid,half,w,c,n=16)=>{for(let i=0;i<n;i++){const a0=mid-half+i/n*half*2,a1=a0+half*2/n*.85;bar(x+Math.sin(a0)*r,y,z+Math.cos(a0)*r,x+Math.sin(a1)*r,y,z+Math.cos(a1)*r,w,c)}};
const SHOW={
 mute(){const x=pos.x,z=pos.z,yaw=S.yaw,l=cone(1,9);art(.7,(t,k)=>{for(let i=0;i<4;i++){const r=k*11-i*1.1;if(r>.5&&r<9.5)arcAt(x,.9+i*.12,z,r,yaw,1,.09*(1-k)+.02,i%2?0xffffff:0x8ad8ff)}});
   art(4,()=>{for(const e of l){if(!foes.includes(e))continue;const p=E(e),y=p.y+H(e)+.35,c=Math.cos(S.yaw)*.28,s=-Math.sin(S.yaw)*.28;bar(p.x-c,y-.28,p.z-s,p.x+c,y+.28,p.z+s,.07,0x8ad8ff);bar(p.x-c,y+.28,p.z-s,p.x+c,y-.28,p.z+s,.07,0x8ad8ff);ring(p.x,y,p.z,.42,.035,0xd8f4ff,12,S.t*3)}})},
 reap(){const x=pos.x,z=pos.z,yaw=S.yaw,l=cone(1.5,4.5);art(.45,(t,k)=>{const m=yaw+1.7-k*3.4;for(let i=0;i<5;i++)arcAt(x,1.1-i*.06,z,2.2+i*.55,m,.75-i*.08,.13-i*.02,i?0x4ae02a:0xeaffd8,10)});for(const e of l){const c=center(e,new V3);home(c.x,c.y,c.z,0x9aff7a,12,.13)}},
 sky(){const x=pos.x,z=pos.z,an=S.yaw,f=fwd(),c=new V3(x,0,z).addScaledVector(f,6);art(1.6,(t,k)=>{const w=(1-k)*.5+.02;for(let i=0;i<14;i++){const d=.8+i*1.7,h=Math.min(1,t*5-i*.12)*(5.5-i*.18)*(1-k*.6);if(h<=0)continue;bar(x+f.x*d,0,z+f.z*d,x+f.x*(d+.5),h,z+f.z*(d+.5),w*.5,i%2?0xffffff:0xff2030)}flatLine(x,z,an,.5,24,.15,w,0xffffff)});
   for(let i=0;i<8;i++)spray(x+f.x*i*3,1.5,z+f.z*i*3,0xffffff,7,7,.9,.12)},
 exec(){const this_={};art(1.5,(t,k)=>{if(t<.42){bar(pos.x,pos.y+1,pos.z,pos.x,pos.y+4.5,pos.z,.16*(t/.42),0xffb040);return}const q=this_.p||(this_.p=pos.clone()),u=(t-.42)/1.08;for(let i=0;i<10;i++){const an=i*.628,r=.4+u*5.5,h=(1-u)*(1.6+(i%3)*.7);bar(q.x+Math.sin(an)*r,0,q.z+Math.cos(an)*r,q.x+Math.sin(an)*(r+.4),h,q.z+Math.cos(an)*(r+.4),.22*(1-u),i%2?0x8a5a28:0xffb040)}bar(q.x,0,q.z,q.x,7*(1-u),q.z,.7*(1-u),0xffd080)})},
 shade(){const t_=aim(.3)||live(7)[0];if(!t_)return;const to=E(t_).clone(),h=H(t_);art(.9,(t,k)=>{for(let i=0;i<3;i++){let px=pos.x,py=pos.y+1.2,pz=pos.z;for(let j=1;j<=8;j++){const u=j/8,w=Math.sin(u*3.14)*.55*Math.sin(t*14+i*2+j),x=pos.x+(to.x-pos.x)*u+w*(i-1),y=pos.y+1.2+(h*.6-pos.y-1.2)*u+Math.sin(u*3.14)*(.7+i*.2),z=pos.z+(to.z-pos.z)*u+w;bar(px,py,pz,x,y,z,.09*(1-k),i===1?0x7a40ff:0x1a0838);px=x;py=y;pz=z}}ring(to.x,.14,to.z,.5+k*1.4,.1,0x9a6aff,18,t*5)})},
 flower(){const p=pos.clone().addScaledVector(fwd(),3.5);art(4.2,(t)=>{ring(p.x,.14,p.z,4.2,.07,0xff2040,36,t*.7);for(let i=0;i<22;i++){const an=i*2.4+t*(1.2+(i%3)*.3),u=(t*.55+i*.137)%1,r=.5+u*3.7;dot(p.x+Math.sin(an)*r,.2+Math.sin(u*3.14)*(1.4+(i%4)*.3),p.z+Math.cos(an)*r,.1*(1-u*.5),i%2?0xff2040:0xff8aa0,an,.35)}})},
 last(){const l=live(17);art(1.7,(t,k)=>{if(t<.75){for(const e of l)if(foes.includes(e))flatLine(E(e).x,E(e).z,t*9,.3,1-t*.6,.14,.07,0xff3040);return}const w=(1-(t-.75)/.95)*.28,c=Math.cos(S.yaw)*1.3,s=-Math.sin(S.yaw)*1.3;for(const e of l){const p=E(e),y=p.y+H(e)*1.1;bar(p.x-c,y-1.1,p.z-s,p.x+c,y+1.1,p.z+s,w,0xff1020);bar(p.x-c,y+1.1,p.z-s,p.x+c,y-1.1,p.z+s,w,0xff1020);bar(p.x-c*.9,y-1,p.z-s*.9,p.x+c*.9,y+1,p.z+s*.9,w*.3,0xffffff)}})},
 rain(){const c=pos.clone().addScaledVector(fwd(),6);art(2.2,(t,k)=>{ring(c.x,.14,c.z,7,.09,0x9ad8ff,44,t);for(let i=0;i<24;i++){const an=i*2.4,r=Math.sqrt((i+1)/24)*6.4,x=c.x+Math.sin(an)*r,z=c.z+Math.cos(an)*r,u=(t*1.9+i*.19)%1,y=9*(1-u);bar(x,y,z,x,y+1.7,z,.05,0xd0f0ff);ring(x,.12,z,.25+u*.5,.03,0x4a90c0,8)}})},
 dance(){const l=live(15).slice(0,10);art(2.2,(t,k)=>{for(const e of l){if(!foes.includes(e))continue;const p=E(e),y=p.y+H(e);ring(p.x,.14,p.z,.85,.06,0xff5070,14,t*8);for(let i=0;i<3;i++){const an=t*11+i*2.09;bar(p.x+Math.sin(an)*.9,y+Math.cos(t*13+i)*.6,p.z+Math.cos(an)*.9,p.x-Math.sin(an)*.9,y-Math.cos(t*13+i)*.6,p.z-Math.cos(an)*.9,.045,i?0xff3050:0xffffff)}}})},
 giant(){const p=pos.clone().addScaledVector(fwd(),7);art(2.2,(t,k)=>{if(t<.75){ring(p.x,.15,p.z,9*(1-t/.75)+.6,.14,0xffd060,44,t*4);return}const u=(t-.75)/1.45;ring(p.x,.2,p.z,1+u*11,.5*(1-u),0xffd060,40);for(let i=0;i<18;i++){const an=i*.349,r=2+u*5+(i%3),h=Math.sin(Math.min(1,u*1.4)*3.14)*(2+(i%4)*.8);dot(p.x+Math.sin(an)*r,h,p.z+Math.cos(an)*r,.28*(1-u*.6),i%2?0xffd060:0x8a6a30,t*7+i,1.3)}bar(p.x,0,p.z,p.x,11,p.z,1.4*(1-u),0xffe8a0)})},
 ring(){art(6,(t,k)=>{const r=2.6*Math.min(1,t*3);for(let i=0;i<8;i++){const an=t*5.2+i*.785;arcAt(pos.x,pos.y+1.1,pos.z,r,an-.28,.26,.07,0x8affc0,5)}ring(pos.x,pos.y+.14,pos.z,3.4,.05,0x2a9a68,36,-t*2)})},
 moon(){const x=pos.x,z=pos.z,base=S.yaw;art(1.3,(t,k)=>{for(const[off,d]of[[0,0],[-.32,.16],[.32,.32]]){const u=(t-d)/.85;if(u<=0||u>1.15)continue;const an=base+off,len=Math.min(1,u)*25;flatLine(x,z,an,Math.max(0,len-9),len,.15,.35*(1.15-u),0x7040ff);for(const s of[-.14,.14])flatLine(x,z,an+s,Math.max(0,len-6),len-1.5,.13,.1*(1.15-u),0xc8b0ff)}})}};
for(const k in SHOW){const t=SWORDS.TECH[k],use=t.use;t.use=function(){try{SHOW[k]()}catch(err){console.error(err)}use.call(this)}}
function showTick(dt){for(let i=show.length;i--;){const q=show[i];q.t+=dt;if(q.t>=q.life){show.splice(i,1);continue}q.draw(q.t,q.t/q.life)}}

// ---------- перегрев пилы ----------
let heat=0,lock=0;
const HEAT=4,COOL=2.5;
function heatTick(dt){const saw=S.w==='saw'&&!SWORDS.G?.held;
 if(lock>0){lock-=dt;heat=HEAT*Math.max(0,lock/COOL);if(Math.random()<dt*26)spray(pos.x+Math.sin(S.face)*.7,pos.y+1.2,pos.z+Math.cos(S.face)*.7,Math.random()<.5?0x888888:0xff6020,1,1.2,.8,.11,-2);if(lock<=0){lock=0;heat=0;say('Пила остыла',800)}}
 else if(saw&&S.sawT>S.t&&!S.fin){heat+=dt;if(heat>=HEAT){lock=COOL;S.sawT=0;say('Перегрев! Пила остывает',1400);SFX.block();buzz([80,40,80]);S.shake=Math.max(S.shake,.4)}}
 else heat=Math.max(0,heat-dt*1.6);
 const show=saw&&S.mode==='play'&&heat>.05;if(heatEl.hidden===show)heatEl.hidden=!show;if(show){heatEl.classList.toggle('lock',lock>0);heatEl.firstChild.style.transform=`scaleX(${Math.min(1,heat/HEAT).toFixed(3)})`}}
const firePrev=fire;fire=function(t){if(lock>0&&S.w==='saw'&&!SWORDS.G?.held)return;firePrev(t)};

let shown='';
function frame(dt){
 nb=nd=0;
 for(const k in FX){const f=FX[k];f.t-=dt;f.age+=dt;if(f.t<=0){stopFx(k);continue}TICK[k]?.(f,dt);RUN[k](f)}
 for(let i=later.length;i--;){const q=later[i];if((q.t-=dt)<=0){later.splice(i,1);q.f()}}
 const sm=window.RITUAL?.small;
 if(sm){const l=live(7);SMALL[sm.k]?.(l,S.t,dt);if(sm.k==='grave'&&smallSword!==sm){smallSword=sm;const keys=Object.keys(SHORT);lend(keys[Math.floor(Math.random()*keys.length)],sm.t)}}
 else smallSword=null;
 if(ringFx){ringFx.t+=dt;if(ringFx.t>.7)ringFx=null;else{const k=ringFx.t/.7;for(let i=0;i<3;i++)ring(pos.x,pos.y+.2+k*2-i*.3,pos.z,1.2-k*.5,.06,ringFx.c,18,k*6+i)}}
 showTick(dt);heatTick(dt);partTick(dt);
 for(const p of parts)dot(p.x,p.y,p.z,p.s*(1-p.t/p.life*.6),p.c,p.t*9,p.home?1.8:1);
 BARS.count=nb;DOTS.count=nd;for(const m of[BARS,DOTS])if(m.count){const x=m.instanceMatrix,c=m.instanceColor;x.updateRange.count=m.count*16;c.updateRange.count=m.count*3;x.needsUpdate=c.needsUpdate=true}// отправляем только занятое
 let t='';for(const k in FX)t+=`${DEF[k].n} ${Math.ceil(FX[k].t)}с|`;const g=SWORDS.G;if(g?.lent>0&&g.held)t+=`${g.held.t.n} ${Math.ceil(g.lent)}с|`;if(S.weakT>S.t)t+=`Слабость ${Math.ceil(S.weakT-S.t)}с|`;
 if(t!==shown){shown=t;chips.replaceChildren(...t.split('|').filter(Boolean).map(s=>{const b=document.createElement('b');b.textContent=s;const k=Object.keys(DEF).find(k=>s.startsWith(DEF[k].n));b.style.setProperty('--c',k?DEF[k].c:s.startsWith('Слаб')?'#888':'#d8d0e8');return b}))}}
const updPrev=update;update=function(dt){
 if(S.mode!=='play'||S.pick){updPrev(dt);return}
 let keep=null,bk=null;if(on('stop')){keep=foes.map(e=>{const p=E(e);e.stun=Math.max(e.stun||0,.1);e.atk=0;e.leap=null;e.cd+=dt;e.bite+=dt;return[e,p.x,p.y,p.z,e.m.g.rotation.y]});bk=balls.map(l=>{l.t+=dt;return[l,l.m.position.clone()]})}
 updPrev(dt);if(S.mode!=='play')return;
 if(keep){for(const[e,x,y,z,r]of keep){E(e).set(x,y,z);e.m.g.rotation.y=r}for(const[l,p]of bk)l.m.position.copy(p)}
 frame(dt)};
const hurtPrev=hurt;hurt=function(d){if(on('stop'))return;if(on('future')){if(S.t>(FX.future.said||0)){FX.future.said=S.t+.5;num(a.set(pos.x,pos.y+2,pos.z).clone(),'сквозь','coin');spray(pos.x,pos.y+1.1,pos.z,0x4affc8,10,3)}return}hurtPrev(d)};
const dmgPrev=damage;damage=function(e,d,o={}){
 if(S.weakT>S.t&&!o.summon)d*=.67;const was=e.hp;dmgPrev(e,d,o);
 const dealt=was-Math.max(0,e.hp);if(dealt<=0||S.mode!=='play')return;
 if(on('blood')&&!o.summon&&S.hp>0){heal(Math.min(8,dealt*.25));const c=center(e,a);home(c.x,c.y,c.z,0xff2038,lite()?2:4)}
 if(echoing||o.black||o.summon||!(o.dir||o.melee))return;
 if(on('shrine')&&S.t>FX.shrine.cd){FX.shrine.cd=S.t+.14;const at=E(e).clone(),list=[e,...live(5,at).filter(q=>q!==e).slice(0,2)];later.push({t:.09,f:()=>{echoing=true;try{for(const q of list){if(!foes.includes(q))continue;const c=center(q,new V3);D.slash(c,2.8);D.slash(c,2.1,0xff3020);spray(c.x,c.y,c.z,0xb00818,8,5);damage(q,d*.6,{melee:'katana'})}SFX.slash()}finally{echoing=false}}})}
 if(on('mirror'))for(const c of FX.mirror.list){if(c.cd>0)continue;const t=nearest(c.g.position,e,22)||(foes.includes(e)?e:null);if(!t)continue;c.cd=.16;const from=c.g.position.clone().setY(c.g.position.y+1.35),q=center(t,new V3);bolt(from,q,boltBlue,.05,.12,.02);spray(q.x,q.y,q.z,0x9ae4ff,8,4);
   echoing=true;try{damage(t,d*.5,{dir:q.clone().sub(from).setY(0).normalize()})}finally{echoing=false}}};
const clearPrev=resetCombat;resetCombat=function(){reset();S.weakT=0;clearPrev()};
const modePrev=setMode;setMode=function(m){if(m!=='play'){chips.replaceChildren();shown='';heatEl.hidden=true;$('c').style.filter='';if(m!=='pause'&&m!=='count'){ov.hidden=true;S.pick=false}}else if(on('stop'))$('c').style.filter='grayscale(.85) contrast(1.12)';modePrev(m)};
window.FINALS={go,lend,reset,FX,SHORT,get lock(){return lock},get heat(){return heat}};
})();
