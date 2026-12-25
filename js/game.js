// Правила: управление, камера, стрельба, задания глав, улучшения, сохранение.
let renderer;try{renderer=new THREE.WebGLRenderer({canvas:$('c'),antialias:(devicePixelRatio||1)<1.5,powerPreference:'high-performance'})}catch(e){$('play').textContent='Нет поддержки 3D в этом браузере';throw e}
const store={hero:'Макс',girl:'Аня',open:0,ch:0,step:0,up:{},auto:true,cam:true,snd:true,mus:true,sens:1,ends:{},vib:true,v:1};try{const o=JSON.parse(localStorage.darkwood||'{}');for(const k of['auto','cam','snd','sens'])if(k in o)store[k]=o[k];Object.assign(store,JSON.parse(localStorage.antidot||'{}'))}catch{};store.auto=store.cam=false
if(!(store.v>=2)){if(store.ch>=2)store.ch++;if(store.open>=2)store.open++;store.v=2}
const save=()=>{try{localStorage.antidot=JSON.stringify(store)}catch{}};
const syncOpt=()=>{opt.hero=store.hero||'Макс';opt.girl=store.girl||'Аня';opt.snd=store.snd;opt.mus=store.mus;if(musG)musG.gain.value=opt.mus?.8:0};syncOpt();
let quality=1,VW=innerWidth,VH=innerHeight;addEventListener('resize',()=>{VW=innerWidth;VH=innerHeight});addEventListener('orientationchange',()=>setTimeout(()=>dispatchEvent(new Event('resize')),350));
const gameFov=()=>VW<VH?72:58;
function resize(){camera.clearViewOffset();renderer.setPixelRatio(Math.min(devicePixelRatio||1,2)*quality);renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.fov=gameFov();camera.updateProjectionMatrix()}
addEventListener('resize',resize);

// состояние
const hero=makeHero();scene.add(hero.g);
const pos=hero.g.position,vel=new V3();
const S={mode:'menu',ch:0,step:0,hp:100,up:{},gun:0,has2:false,hurtT:9,t:0,cool:0,yaw:Math.PI,pitch:-.12,face:Math.PI,ph:0,ground:true,inv:0,shake:0,lookT:9,queue:[],spawnT:0,recoil:0,air:0,cp:[0,0]};
const STAT=()=>({max:100+25*(meta?.armor||0),sp:5.6});
initMeta();let st=STAT();
const foes=[],dying=[],packs=[],balls=[];
const input={x:0,y:0,fire:false,jump:false,keys:{}};

// частицы и следы пуль
const PN=140,parts=[],pm=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,0),new THREE.MeshBasicMaterial(),PN);pm.frustumCulled=false;scene.add(pm);{const c=new THREE.Color(1,1,1);for(let i=0;i<PN;i++){parts.push({p:new V3,v:new V3,l:0,s:0});pm.setColorAt(i,c)}}
let pi=0;const cc=new THREE.Color();
function burst(p,n,hex,sp=4,sz=.08){cc.setHex(hex);for(let i=0;i<n;i++){const q=parts[pi];q.p.copy(p);q.v.set(rnd(1,-1),rnd(1.2,-.2),rnd(1,-1)).multiplyScalar(sp);q.l=q.m=rnd(.6,.3);q.s=sz*rnd(1.4,.6);pm.setColorAt(pi,cc);pi=(pi+1)%PN}pm.instanceColor.needsUpdate=true}
const tracers=Array.from({length:14},()=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.03,.03,1),shotMat);m.visible=false;m.life=0;scene.add(m);return m});let ti=0;
function tracer(a,b){const m=tracers[ti=(ti+1)%14];m.position.copy(a).lerp(b,.5);m.lookAt(b);m.scale.z=a.distanceTo(b);m.life=.05;m.visible=true}
const booms=Array.from({length:4},()=>{const s=glow(1,{color:0xffb050});s.visible=false;s.life=0;scene.add(s);return s});let bi=0;
function explode(p,r,d,own=false){const b=booms[bi=(bi+1)%4];b.position.copy(p);b.life=.45;b.r=r;b.visible=true;burst(p,22,0xffb040,7,.13);SFX.boom();S.shake=Math.max(S.shake,.35);
 for(const e of[...foes]){const k=e.m.g.position.distanceTo(p);if(k<r+e.k.r)damage(e,d*(1-.5*k/(r+e.k.r)))}
 if(!own&&pos.distanceTo(p)<r)hurt(d*.12);
 for(const b of barrels)if(b.on&&Math.hypot(b.x-p.x,b.z-p.z)<r)setTimeout(()=>popBarrel(b),130)}
function popBarrel(b){if(!b.on)return;b.on=false;b.g.visible=false;explode(new V3(b.x,.7,b.z),5,130)}

// поиск пути: волна от цели по сетке в метр
const NAV={w:0,h:0,x0:0,z0:0,wall:null,f:null,q:new Int32Array(20000),
 build(){this.x0=-L.x-1;this.z0=L.z0-1;this.w=Math.ceil(L.x*2+3);this.h=Math.ceil(L.z1-L.z0+3);const n=this.w*this.h;this.wall=new Uint8Array(n);this.f=new Int16Array(n);for(let j=0;j<this.h;j++)for(let i=0;i<this.w;i++){const x=this.x0+i+.5,z=this.z0+j+.5;if(Math.abs(x)>L.x+.3||z<L.z0-.3||z>L.z1+.3||SOL.some(o=>o.on!==false&&!o.barrel&&o.top>.9&&(o.hx?Math.abs(x-o.x)<o.hx+.42&&Math.abs(z-o.z)<o.hz+.42:Math.hypot(x-o.x,z-o.z)<o.r+.42)))this.wall[j*this.w+i]=1}},
 id(x,z){return clamp(Math.floor(z-this.z0),0,this.h-1)*this.w+clamp(Math.floor(x-this.x0),0,this.w-1)},
 flow(x,z,f=this.f){f.fill(32000);const q=this.q,w=this.w,n=f.length;let a=0,b=0,s=this.id(x,z);f[s]=0;q[b++]=s;while(a<b){const c=q[a++],v=f[c]+1;for(const d of[1,-1,w,-w]){const t=c+d;if(t>=0&&t<n&&!this.wall[t]&&f[t]>v){f[t]=v;q[b++]=t}}}return f},
 dir(x,z,f=this.f){const w=this.w,c=this.id(x,z);let best=f[c],bx=0,bz=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){if(!i&&!j)continue;const t=c+j*w+i;if(t<0||t>=f.length||f[t]>=best)continue;if(i&&j&&(this.wall[c+i]||this.wall[c+j*w]))continue;best=f[t];bx=i;bz=j}if(!bx&&!bz)return null;const tx=this.x0+Math.floor(x-this.x0)+.5+bx-x,tz=this.z0+Math.floor(z-this.z0)+.5+bz-z,l=Math.hypot(tx,tz)||1;return[tx/l,tz/l]}};

// враги
function spawn(kind,at){const k=KIND[kind],m=k.make();let x,z,i=0;const st0=CH[S.ch].steps[S.step],goal=goalPos();
 if(at){[x,z]=at}else do{let a=rnd(6.283);if(goal&&st0?.t!=='hold'&&Math.random()<.8)a=Math.atan2(goal[0]-pos.x,goal[1]-pos.z)+rnd(1.2,-1.2);const d=rnd(26,15);x=clamp(pos.x+Math.sin(a)*d,-L.x+1,L.x-1);z=clamp(pos.z+Math.cos(a)*d,L.z0+1,L.z1-1)}while((Math.hypot(x-pos.x,z-pos.z)<11||!free(x,z,k.r+.3))&&i++<60);
 m.g.position.set(x,0,z);scene.add(m.g);const hp=k.hp*(k.big||k.fixed?.72:.95+.1*(S.surv?S.wave/3:S.ch*.63));const e={kind,k,m,hp,max:hp,ph:rnd(6),bite:0,cd:rnd(3,1.5),aim:0,flash:0,side:0,sideT:0,vy:0,rush:0,sp:k.sp*(1+.019*S.ch)*rnd(1.12,.9),mats:[],burst:0};
 m.g.traverse(o=>{if(o.isMesh&&!o.userData.noflash)e.mats.push([o,o.material])});if(!k.fixed)burst(new V3(x,.5,z),8,0x111111,3,.15);foes.push(e);newKind(kind);return e}
const center=(e,o)=>o.set(e.m.g.position.x,e.m.g.position.y+(e.k.fly?e.m.b.position.y:e.k.h),e.m.g.position.z);
const setFlash=(e,on)=>{for(const[o,m]of e.mats)o.material=on?hitMat:m};
function damage(e,d,o={}){if(e.hp<=0)return;if(S.domain>0&&!o.black)d*=.65;if(e.kind==='riot'&&o.dir&&!o.crit&&!o.black&&!o.melee&&!(S.domain>0)&&o.dir.x*Math.sin(e.m.g.rotation.y)+o.dir.z*Math.cos(e.m.g.rotation.y)<-.45){d*=.3;burst(center(e,a),7,0xffe8a0,4,.05);SFX.block()}d=Math.round(d);e.hp-=d;if(e.m.ghost){e.seen=1.6;reveal(e,true)}if(e.flash<=0)setFlash(e,true);e.flash=.06;const c=center(e,new V3);
 e.jolt=Math.min(1,(e.jolt||0)+(o.black||o.melee||o.crit?1:.55));e.jside=rnd(1,-1);
 if(!e.k.fixed){bleed(c,o.crit||o.black||o.melee);if(e.m.g.position.distanceTo(pos)<3.2&&Math.random()<.5)screenBlood(1)}
 num(c.clone().setY(c.y+.5),d,o.black?'bf':o.crit?'crit':'');
 if(e.hp<=0){foes.splice(foes.indexOf(e),1);setFlash(e,false);e.t=0;e.atk=0;e.leap=null;e.dk=undefined;if(e.kind==='bloater')setTimeout(()=>{if(dying.includes(e)){dying.splice(dying.indexOf(e),1);scene.remove(e.m.g);bloat(e)}},450);dying.push(e);SFX.die();if(e.k.fixed){burst(c,40,TH[theme].c[4],4,.09);S.gone.push(e.id)}else{bleed(c,true);puddle(e.m.g.position,e.k.big?2.2:rnd(1.1,.7))}
  const pay=e.k.big?80:PAY[e.kind]||3;coins(pay);num(c,'+'+pay,'coin');if(e.k.big){track('boss');meta.gren++;for(let i=0;i<6;i++)puddle(a.copy(e.m.g.position).add(b.set(rnd(3,-3),0,rnd(3,-3))),rnd(1.4,.6));explode(c,6,200,true);S.shake=.8;S.slow=1.1}
  else if(e.k.fixed){explode(c,6,200,true);S.shake=.8;S.slow=1.1}else{track('kills');if(o.melee)track('melee');if(Math.random()<.07)drop(e.m.g.position);if(e.kind==='zombie'&&!e.risen&&!o.crit&&!o.black&&Math.random()<.12)e.revive=2.4}}}
const heal=v=>S.hp=Math.min(st.max,S.hp+v);
function drop(p){const g=new THREE.Group();mk(g,cube,M.white,0,.5,0,.5,.38,.3);mk(g,cube,M.red,0,.5,0,.28,.1,.32);mk(g,cube,M.red,0,.5,0,.1,.28,.32);const l=glow(1.6,{color:0x9affb0,opacity:.6});l.position.y=.5;g.add(l);g.position.set(p.x,0,p.z);scene.add(g);packs.push({g,t:90,y:p.y})}
// аптечка берётся кнопкой и только когда есть что лечить
addEventListener('load',()=>window.PICKUP?.source(()=>S.hp<st.max?packs.map(h=>({p:h.g.position,take(){if(S.hp>=st.max)return;heal(30);SFX.heal();scene.remove(h.g);packs.splice(packs.indexOf(h),1)}})):[]));
// удар проходит, только если враг на той же высоте и между вами нет стены
const hitO=new V3,hitD=new V3;
function canHit(e,d){const p=e.m.g.position;if(Math.abs(pos.y-p.y)>=Math.max(1.4,e.k.h*2))return false;if(e.k.big||e.k.fly||d<.3)return true;
 hitD.set((pos.x-p.x)/d,0,(pos.z-p.z)/d);hitO.set(p.x,p.y+1,p.z);return ray(hitO,hitD,d).t>d-.45}
// стрелка показывает, откуда пришёл удар
function hurtFrom(at,d){window.HURT_FROM={x:at.x,z:at.z};hurt(d);window.HURT_FROM=null}
function hurt(d){if(S.inv>0||S.mode!=='play'||S.castT>0)return;screenBlood(d>15?3:2);buzz(70);d*=1.15*(1+.09*(S.surv?S.wave/3:S.ch*.63))*Math.max(.4,1-.2*(S.fails||0));S.hp-=d;S.inv=.35;S.flinch=1;S.hurtT=0;S.shake=Math.max(S.shake,.2);$('hurt').style.opacity=.8;SFX.hurt();if(S.hp<=0){S.hp=0;end('Заражённые оказались быстрее.')}}
function shootBall(from,sp,dmg,spread=0){const m=new THREE.Mesh(ball,ballMat);m.scale.setScalar(.17);m.add(glow(7,{color:0xff5040,opacity:.8}));m.position.copy(from);const v=new V3(pos.x+rnd(spread,-spread),pos.y+1.1,pos.z+rnd(spread,-spread)).sub(from).normalize().multiplyScalar(sp);scene.add(m);balls.push({m,v,dmg,t:4});SFX.spit()}

// задания
let msgT;function say(t,ms=2200){$('msg').textContent=t;$('msg').style.opacity=1;clearTimeout(msgT);msgT=setTimeout(()=>$('msg').style.opacity=0,ms)}
const chatQ=[];let chatT=0;function chat(a){chatQ.push(...a)}
function chatTick(dt){if(chatT>0){chatT-=dt;if(chatT<=0)$('chat').hidden=true;return}const c=chatQ.shift();if(!c)return;$('chat').hidden=false;$('cw').textContent=nameOf(c[0]);$('cw').dataset.w=c[0];$('ct').textContent=fill(c[1]);chatT=1.8+c[1].length*.055;if(c[0]!=='H')SFX.radio()}
const items=[];// предметы и маяк цели
const beamG=new THREE.CylinderGeometry(.35,.5,14,14,1,true);
function pillar(c){const m=new THREE.Mesh(beamG,shaftMat.clone());m.material.color.setHex(c);m.material.opacity=.3;m.position.y=7;return m}
const ITEM={can(g){mk(g,cube,M.red,0,.6,0,.42,.52,.22);mk(g,cube,M.gun,0,.92,0,.3,.06,.08);mk(g,cyl,M.gun,.14,.93,0,.05,.12,.05)},note(g){mk(g,cube,M.white,0,.8,0,.36,.48,.03,.2);mk(g,cube,M.red,0,.98,.03,.24,.04,.02,.2)},card(g){mk(g,cube,eyeMat,0,.8,0,.5,.32,.03)}};
function addItem(kind,x,z,id){const g=new THREE.Group();ITEM[kind](g);const l=glow(2.2,{color:0xffe0a0,opacity:.7});l.position.y=.75;g.add(l,pillar(0xffe0a0));g.position.set(x,0,z);scene.add(g);items.push({g,x,z,id})}
const goalMark=pillar(0xffffff);goalMark.scale.set(3,1,3);goalMark.visible=false;scene.add(goalMark);
const cur=()=>S.surv?SURV:CH[S.ch].steps[S.step];
function goalPos(){const s=cur();if(!s)return null;if(s.t==='goto'||s.t==='hold')return s.p;if(s.t==='get'){let b=null,d=1e9;for(const i of items){const q=Math.hypot(i.x-pos.x,i.z-pos.z);if(q<d){d=q;b=[i.x,i.z]}}return b}let b=null,d=1e9;for(const e of foes)if(e.k.fixed||e.k.big){const p=e.m.g.position,q=p.distanceTo(pos);if(q<d){d=q;b=[p.x,p.z]}}return b}
function pickKind(k){let n=0;for(const i in k)n+=k[i];let r=Math.random()*n;for(const i in k)if((r-=k[i])<0)return i;return'zombie'}
function startStep(i,again){S.step=i;placeMoto();const s=cur();S.left=s.time||0;if(!again){S.fails=0;S.gone=[];S.bossHp=0}S.got=s.t==='get'?S.gone.length:0;S.spawnT=again?2:1;S.cp=again?S.cp:[pos.x,pos.z];for(const q of items)scene.remove(q.g);items.length=0;
 if(s.t==='get')s.items.forEach((a,i)=>S.gone.includes(i)||addItem(s.m,a[0],a[1],i));if(s.t==='cores')s.items.forEach((a,i)=>{if(!S.gone.includes(i))spawn('core',a).id=i});if(s.t==='kill'){const e=spawn(s.kind,s.at);if(S.bossHp)e.hp=Math.min(e.max,S.bossHp+e.max*.15);S.shake=.5;if(!e.k.human)SFX.growl()}
 if(s.give&&!meta.own.shotgun){meta.own.shotgun=1;meta.mag.shotgun=4;meta.res.shotgun=8;if(!again){setWeapon('shotgun');say('Дробовик');SFX.pick()}}Music.play(s.mus||CH[S.ch].mus);goalMark.visible=s.t==='goto'||s.t==='hold';if(goalMark.visible)goalMark.position.set(s.p[0],7,s.p[1]);if(!again&&s.say)chat(s.say);store.ch=S.ch;store.step=i;store.up=S.up;store.open=Math.max(store.open,S.ch);save()}
function nextStep(){SFX.pick();coins(20);S.hp=Math.min(st.max,S.hp+25);if(S.step+1<CH[S.ch].steps.length)startStep(S.step+1);else chapterDone()}
function stepTick(dt){const s=cur();if(!s)return;let t=s.txt;const d=s.p?Math.hypot(pos.x-s.p[0],pos.z-s.p[1]):0;
 if(s.t==='goto'){if(s.time){S.left-=dt;const m=Math.max(0,Math.ceil(S.left));t+=` — ${m} с`;const k=1-S.left/s.time;S.themeT=(S.themeT||0)+dt;if(S.themeT>.5){S.themeT=0;applyTheme(CH[S.ch].th,CH[S.ch].to,clamp(k,0,1)*.9)}if(m<=10&&S.beat!==m){S.beat=m;SFX.heart()}if(S.left<=0)return end('Рассвет наступил раньше.')}if(d<s.r)return nextStep()}
 if(s.t==='hold'){if(d<s.r)S.left-=dt;else t='Вернись к отметке';t+=` — ${Math.ceil(S.left)} с`;if(S.left<=0){for(const e of[...foes])if(e.m.g.position.distanceTo(pos)<14)damage(e,60);return nextStep()}}
 if(s.t==='get'){for(const i of[...items]){i.g.rotation.y+=dt*1.6;if(Math.hypot(i.x-pos.x,i.z-pos.z)<1.5){scene.remove(i.g);items.splice(items.indexOf(i),1);S.got++;S.gone.push(i.id);SFX.pick();burst(new V3(i.x,1,i.z),12,0xffe0a0,3,.06)}}if(s.items.length>1)t+=` — ${S.got} из ${s.items.length}`;if(!items.length)return nextStep()}
 if(s.t==='cores'){const n=foes.filter(e=>e.k.fixed).length;t+=` — ${s.items.length-n} из ${s.items.length}`;if(!n)return nextStep()}
 if(s.t==='kill'&&!foes.some(e=>e.kind===s.kind)){S.wait=(S.wait||0)+dt;if(S.wait>1.6){S.wait=0;return nextStep()}}
 if(s.t==='endless')survivalTick(dt);else txt('task',t);
 S.spawnT-=dt;const n=foes.filter(e=>!e.k.fixed&&!e.k.big).length;if(S.spawnT<=0&&n<(s.foe.max&&Math.min(8,Math.max(2,Math.round(s.foe.max*(S.surv?.6:.8)))))){spawn(pickKind(s.foe.k));S.spawnT=s.foe.rate*1.4}}
function loadLevel(i){S.surv=false;clearAll();clearBlood();const c=CH[i];S.ch=i;LEVELS[c.level]();NAV.build();applyTheme(c.th);rain.visible=c.level==='city'}
function place0(p,z=1){S.dead=0;S.flinch=S.land=S.bfCam=0;S.act=null;hero.v=null;hero.w=null;hero.b.rotation.set(0,0,0);hero.b.position.set(0,0,0);hero.wp.visible=true;pos.set(p[0],0,p[1]);vel.set(0,0,0);S.yaw=S.face=Math.PI;S.pitch=-.12;S.cy=undefined;S.lookT=0;SET.lamp.visible=true}
// глава: катсцена, затем игра
function chapter(i,{step=0,cut=true,up}={}){audio();SFX.jump();st=STAT();S.has2=true;S.fails=0;S.waved=S.mini=false;S.chT=0;if(i>1&&!meta.own.shotgun){meta.own.shotgun=1;meta.mag.shotgun=4;meta.res.shotgun=8}loadLevel(i);place0(CH[i].start);
 const go=()=>{Cine.clearProps();Hero.hide();Girl.hide();hero.g.visible=true;applyTheme(CH[i].th);clearBlood();rain.visible=CH[i].level==='city';place0(stepStart(i,step));S.hp=st.max;S.cp=[pos.x,pos.z];resize();setMode('play');say(`Глава ${i+1}. ${CH[i].name}`,2800);chatQ.length=0;chatT=0;$('chat').hidden=true;startStep(step);placeTrader();placeSecrets();if(!(meta.res.pistol>0)&&!(meta.mag.pistol>0))meta.mag.pistol=4};
 if(cut&&!step){if(CH[i].intro==='hospital')LEVELS.city();if(CH[i].intro==='gate')LEVELS.hospital();Cine.start(SCENES[CH[i].intro](),()=>{if(CH[i].intro==='hospital'||CH[i].intro==='gate')loadLevel(i);SET.drive=0;go()})}else go()}
function stepStart(i,s){for(let k=s-1;k>=0;k--){const q=CH[i].steps[k];if(q.p)return[q.p[0],q.p[1]];if(q.at)return[q.at[0],q.at[1]+6]}return CH[i].start}
function retry(){audio();if(S.surv)return startSurvival();clearBlood();const s=S.step,cp=S.cp;clearAll();for(const b of barrels){b.on=true;b.g.visible=true}place0(cur().time?CH[S.ch].start:cp);S.hp=st.max;S.cp=cp;applyTheme(CH[S.ch].th);setMode('play');startStep(s,true);if(!(meta.mag[S.w]>0)&&!WPN[S.w].melee)reload()}
function chapterDone(){clearAll();goalMark.visible=false;coins(100);if(S.ch+1<CH.length){const i=S.ch;store.open=Math.max(store.open,i+1);store.ch=i+1;store.step=0;save();chapterChoice(i,()=>chapter(i+1))}else{save();Cine.start(SCENES.finale(),credits)}}
function credits(){const id=Cine.ending;store.ends[id]=true;meta.flags={};store.open=CH.length-1;store.ch=0;store.step=0;save();setMode('credits');Music.play('hope');const n=Object.keys(store.ends).length;$('crt').textContent=n>3?'Вы видели все четыре концовки. Спасибо за игру!':`Концовок увидено: ${n} из 4. Другие решения и диктофоны ведут к другому финалу.`}
function clearAll(){resetCombat();Hero.hide();Girl.hide();trader.visible=moto.visible=false;S.ride=false;for(const s of secrets)scene.remove(s.g);secrets.length=0;for(const e of[...foes,...dying])scene.remove(e.m.g);for(const i of items)scene.remove(i.g);items.length=0;for(const b of balls)scene.remove(b.m);for(const p of packs)scene.remove(p.g);foes.length=dying.length=balls.length=packs.length=0}
function end(why){S.dead=0;const lost=Math.round(meta.coins*.1);coins(-lost);if(lost)why+=` Потеряно монет: ${lost}.`;if(S.surv){why+=` Волна ${S.wave}.`;track('wave',S.wave)}save();endDomain(true);S.fails=(S.fails||0)+1;S.bossHp=foes.find(e=>e.k.big)?.hp||0;setMode('over');Music.play('sad');$('res').textContent=why}
const SCR=['menu','pick','over','credits','chapters','shop','records','map'];
function setMode(m){S.mode=m;$('hud').hidden=m!=='play';for(const i of SCR)$(i).hidden=m!==i;$('stop').hidden=m!=='pause';$('count').hidden=true;clearTimeout(S.cdT);if(m!=='play'){input.x=input.y=0;input.fire=false;touches.clear();stickHome();if(document.pointerLockElement)document.exitPointerLock();$('hurt').style.opacity=0;$('msg').style.opacity=0}else{camera.fov=gameFov();camera.updateProjectionMatrix();applyLayout()}}

// управление: слева джойстик, справа камера
const touches=new Map(),stick=$('stick'),knob=stick.firstElementChild;
function stickHome(){stick.style.cssText='';knob.style.transform=''}
const fine=matchMedia('(pointer:fine)').matches;
const turn=(dx,dy,k=1)=>{S.yaw-=dx*.0062*store.sens*k;S.pitch=clamp(S.pitch-dy*.0045*store.sens*k,-1,.55);S.lookT=0};
addEventListener('pointerdown',e=>{if(e.isPrimary&&e.pointerType==='touch'){touches.clear();input.x=input.y=0;input.fire=false;stickHome()}},true);
const dropTouches=()=>{touches.clear();input.x=input.y=0;input.fire=false;stickHome()};
addEventListener('blur',dropTouches);document.addEventListener('visibilitychange',()=>{if(document.hidden)dropTouches()});
$('c').addEventListener('pointerdown',e=>{if(S.mode!=='play')return;e.preventDefault();audio();
 if(e.pointerType==='mouse'){input.fire=true;try{$('c').requestPointerLock()?.catch?.(()=>{})}catch{}touches.set(e.pointerId,{k:'look',x:e.clientX,y:e.clientY});return}
 try{$('c').setPointerCapture(e.pointerId)}catch{}
 const left=e.clientX<innerWidth*.45&&![...touches.values()].some(t=>t.k==='move');touches.set(e.pointerId,{k:left?'move':'look',x:e.clientX,y:e.clientY});if(left){stick.style.cssText=`left:${e.clientX}px;top:${e.clientY}px;bottom:auto;margin:-60px;opacity:1`}});
addEventListener('pointermove',e=>{if(S.mode!=='play')return;if(document.pointerLockElement){turn(e.movementX,e.movementY,.45);return}const t=touches.get(e.pointerId);if(!t)return;
 if(t.k==='move'){let x=e.clientX-t.x,y=e.clientY-t.y;const d=Math.hypot(x,y),m=Math.min(1,d/52);if(d>0){x=x/d*m;y=y/d*m}input.x=x;input.y=-y;knob.style.transform=`translate(${x*46}px,${y*46}px)`}
 else{turn(e.clientX-t.x,e.clientY-t.y);t.x=e.clientX;t.y=e.clientY}});
const up=e=>{const t=touches.get(e.pointerId);touches.delete(e.pointerId);if(e.pointerType==='mouse'||t?.k2)input.fire=false;if(t?.k==='move'){input.x=input.y=0;stickHome()}};
addEventListener('pointerup',up);addEventListener('pointercancel',up);
$('fire').addEventListener('pointerdown',e=>{e.preventDefault();audio();input.fire=true;touches.set(e.pointerId,{k:'look',k2:true,x:e.clientX,y:e.clientY})});
$('jump').addEventListener('pointerdown',e=>{e.preventDefault();input.jump=true});
addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('touchmove',e=>{if(e.target.type!=='range'&&S.mode==='play')e.preventDefault()},{passive:false});
addEventListener('keydown',e=>{input.keys[e.code]=true;if(S.mode==='play'){if(e.code==='Space'){input.jump=true;e.preventDefault()}if(e.code==='KeyP'||e.code==='Escape')pause();if(e.code==='KeyQ')cycleWeapon();if(e.code==='KeyT'&&!$('talk').hidden)doAction();const k={KeyE:'pulse',ShiftLeft:'dash',KeyR:'chain',KeyF:'domain',KeyG:'gren',Digit1:'heal',Digit2:'shadow',Digit3:'rage'}[e.code];if(k&&!e.repeat)useAb(k)}else if(S.mode==='cine'&&(e.code==='Space'||e.code==='Enter')&&e.target.tagName!=='BUTTON')Cine.tap()});addEventListener('keyup',e=>input.keys[e.code]=false);addEventListener('blur',()=>input.keys={});
const pause=()=>{if(S.mode==='play'||S.mode==='count'){save();setMode('pause')}};
// отсчёт после паузы
function resume(){audio();if(S.cineHeld){S.cineHeld=false;S.mode='cine';$('stop').hidden=true;$('cine').hidden=false;return}setMode('play');S.mode='count';let n=3;const tick=()=>{if(S.mode!=='count')return;if(!n){$('count').hidden=true;S.mode='play';return}$('count').hidden=false;$('count').textContent=n--;SFX.click();S.cdT=setTimeout(tick,650)};tick()}
$('pause').onclick=pause;document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
$('resume').onclick=resume;$('again').onclick=retry;
$('swap').addEventListener('pointerdown',e=>{e.preventDefault();if(!editing)cycleWeapon()});$('talk').addEventListener('pointerdown',e=>{e.preventDefault();doAction()});
$('cpause').addEventListener('click',e=>{e.stopPropagation();S.cineHeld=true;S.mode='pause';$('cine').hidden=true;$('stop').hidden=false});
$('o-vib').onclick=()=>{store.vib=store.vib===false;save();opts();buzz(40)};
$('o-shop').onclick=()=>openShop('pause',false);$('o-rec').onclick=()=>{S.recBack='pause';showRecords()};$('o-redo').onclick=()=>{S.cineHeld=false;retry()};$('o-keys').onclick=()=>editLayout(true);$('editdone').onclick=()=>editLayout(false);$('editreset').onclick=()=>{delete meta.layout[way()];applyLayout();save()};
$('shopx').onclick=()=>{save();if(shopBack==='menu')menuScene();else if(shopBack==='play'){setMode('play')}else setMode('pause')};
$('recx').onclick=()=>{if(S.recBack==='pause')setMode('pause');else menuScene()};$('m-shop').onclick=()=>openShop('menu',false);$('m-rec').onclick=()=>{S.recBack='menu';showRecords()};$('m-surv').onclick=startSurvival;
$('o-map').onclick=()=>{setMode('map');drawMap()};$('mapx').onclick=()=>setMode('pause');
$('play').onclick=()=>{meta.flags={};chapter(0)};$('cont').onclick=()=>chapter(store.ch,{step:store.step,up:{...store.up}});
$('list').onclick=()=>{setMode('chapters');$('chl').replaceChildren(...CH.map((c,i)=>{const b=document.createElement('button');b.className='opt';b.textContent=`${i+1}. ${c.name}`;b.disabled=i>store.open;b.onclick=()=>chapter(i,{up:{...store.up}});return b}))};
$('back').onclick=$('tomenu').onclick=$('tomenu2').onclick=$('tomenu3').onclick=()=>{S.cineHeld=false;if(Cine.on){Cine.done=null;Cine.stop()}menuScene()};
for(const[i,k,d]of[['nh','hero','Макс'],['ng','girl','Аня']]){$(i).value=store[k];$(i).oninput=e=>{store[k]=e.target.value.trim().slice(0,14)||d;save();syncOpt()}}
$('cine').addEventListener('click',()=>{audio();Cine.tap()});$('skip').addEventListener('click',e=>{e.stopPropagation();audio();Cine.skip()});
const opts=()=>{$('o-auto').textContent='Автострельба: '+(store.auto?'вкл':'выкл');$('o-cam').textContent='Камера ищет врага: '+(store.cam?'вкл':'выкл');$('o-snd').textContent='Звуки: '+(store.snd?'вкл':'выкл');$('o-mus').textContent='Музыка: '+(store.mus?'вкл':'выкл');$('o-vib').textContent='Вибрация: '+(store.vib!==false?'вкл':'выкл')};
for(const[i,k]of[['o-auto','auto'],['o-cam','cam'],['o-snd','snd'],['o-mus','mus']])$(i).onclick=()=>{store[k]=!store[k];save();syncOpt();opts()};
$('sens').value=store.sens;$('sens').oninput=e=>{store.sens=+e.target.value;save()};

const dir=new V3,a=new V3,b=new V3,c=new V3,camT=new V3,muzzle=new V3;
const angDiff=(x,y)=>{let d=(x-y)%6.2832;if(d>Math.PI)d-=6.2832;if(d<-Math.PI)d+=6.2832;return d};
// лучший враг возле прицела
function aim(tol,skip){let best=null,bs=9;for(const e of foes){if(skip&&skip.includes(e))continue;center(e,a);b.copy(a).sub(camera.position);const d=b.length(),ang=b.normalize().angleTo(dir),lim=Math.atan(e.k.hit/d)+tol;if(d>48||ang>lim)continue;c.copy(a).sub(muzzle);const l=c.length();c.normalize();if(ray(muzzle,c,l).t<l-e.k.hit)continue;const s=ang+d*.004;if(s<bs){bs=s;best=e}}return best}
function drawMap(){const cv=$('mapc'),x=cv.getContext('2d'),k=Math.min(280/(L.x*2),420/(L.z1-L.z0));cv.width=L.x*2*k+20;cv.height=(L.z1-L.z0)*k+20;const P=(a,b)=>[10+(a+L.x)*k,10+(b-L.z0)*k];
 x.fillStyle='#000a';x.fillRect(0,0,cv.width,cv.height);x.fillStyle='#ffffff55';for(const o of SOL)if(o.top>.9){const[a,b]=P(o.x,o.z),w=(o.hx||o.r)*k,h=(o.hz||o.r)*k;x.fillRect(a-w,b-h,w*2,h*2)}
 const dot=(a,b,c,r=5)=>{const[u,v]=P(a,b);x.fillStyle=c;x.beginPath();x.arc(u,v,r,0,7);x.fill()};for(const s of secrets)dot(s.g.position.x,s.g.position.z,'#c9a0ff',4);if(trader.visible)dot(trader.position.x,trader.position.z,'#8affb0',6);const t=goalPos();if(t)dot(t[0],t[1],'#ffd21f',7);for(const e of foes)if(!e.m.ghost)dot(e.m.g.position.x,e.m.g.position.z,'#ff3b30',e.k.big?7:2.5);dot(pos.x,pos.z,'#fff',6);
 $('mapt').textContent=$('task').textContent}
function update(dt){if(S.castT>0){S.castT-=dt;hero.g.rotation.y=S.cast0;heroAnim(hero,dt,0,false);animFx(dt);if(S.castT<=0){S.castT=0;openDomain()}return}S.t+=dt;const k=input.keys,kx=(k.KeyD||k.ArrowRight?1:0)-(k.KeyA||k.ArrowLeft?1:0),ky=(k.KeyW||k.ArrowUp?1:0)-(k.KeyS||k.ArrowDown?1:0);let ix=input.x+kx,iy=input.y+ky;const il=Math.hypot(ix,iy);if(il>1){ix/=il;iy/=il}
 const fx=Math.sin(S.yaw),fz=Math.cos(S.yaw),tx=(fx*iy-fz*ix)*st.sp,tz=(fz*iy+fx*ix)*st.sp;
 const boost=(S.ride?1.75:1)*(S.rage>0?1.25:1);vel.x=lerp(vel.x,tx*boost,Math.min(1,dt*12));vel.z=lerp(vel.z,tz*boost,Math.min(1,dt*12));
 if(input.jump&&S.air<.12){vel.y=7.6;S.air=1;S.ground=false;SFX.jump()}input.jump=false;
 vel.y-=20*dt;pos.x+=vel.x*dt;pos.z+=vel.z*dt;pos.y+=vel.y*dt;const f=collide(pos,.38).floor;if(pos.y<=f&&vel.y<=0){pos.y=f;vel.y=0;S.ground=true;S.air=0}else if(vel.y<=0&&S.ground&&pos.y-f<.3){pos.y=f;vel.y=0;S.air=0}else{S.ground=false;S.air+=dt}
 hero.g.userData.sh.position.y=f-pos.y+.03;
 // прицел и огонь
 S.cool-=dt;S.inv-=dt;S.recoil=Math.max(0,S.recoil-dt*9);hero.g.updateMatrixWorld(true);hero.muz.getWorldPosition(muzzle);muzzle.set(pos.x,Math.max(muzzle.y,pos.y+1.3),pos.z);
 dir.set(fx*Math.cos(S.pitch),Math.sin(S.pitch),fz*Math.cos(S.pitch));const tgt=S.domain>0?nearest(30):(S.w!=='shotgun'&&!WPN[S.w].melee&&headHit()?.e)||aim(fine?.02:.11);$('cross').classList.toggle('on',!!tgt);$('cross').classList.toggle('hit',S.recoil>.6&&!!tgt);
 const w=WPN[S.w],close=w.melee&&nearest(w.range+1),near2=w.melee?close&&close.m.g.position.distanceTo(pos)<w.range+close.k.r*.6:tgt&&(S.w!=='shotgun'||tgt.m.g.position.distanceTo(pos)<9.5);const want=input.fire||(store.auto&&!!near2&&!fine);if(want&&S.cool<=0){if(w.melee&&close)S.face=Math.atan2(close.m.g.position.x-pos.x,close.m.g.position.z-pos.z);hero.muz.getWorldPosition(muzzle);fire(tgt)}if(S.recoil<.55)hero.fl.visible=false;
 const sp=Math.hypot(vel.x,vel.z);let face=S.face;if(w.melee&&want)face=S.face;else if(want||tgt)face=S.yaw;else if(sp>.6)face=Math.atan2(vel.x,vel.z);S.face+=angDiff(face,S.face)*Math.min(1,dt*14);hero.g.rotation.y=S.face;S.vx=vel.x;S.vz=vel.z;combatTick(dt);heroAnim(hero,dt,sp,want||!!tgt||(!w.melee&&S.recoil>0));animFx(dt);rideTick(dt);secretTick();chapterTick(dt);actionTick();
 // помощь камеры и стрелка на ближайшего
 S.lookT+=dt;let near=null,nd=99;for(const e of foes){if(e.k.fixed)continue;const d=e.m.g.position.distanceTo(pos);if(d<nd){nd=d;near=e}}
 let off=0;if(near){center(near,a);off=angDiff(Math.atan2(a.x-pos.x,a.z-pos.z),S.yaw)}
 const looking=[...touches.values()].some(t=>t.k==='look');if(near&&store.cam&&!fine&&!looking&&S.lookT>.6&&nd<(input.y>.5?9:16)){const v=clamp(off*2.4,-2.2,2.2);S.yaw+=v*dt;const wp=Math.atan2(a.y-(pos.y+1.65),Math.max(2,nd))-.03;S.pitch+=(clamp(wp,-.5,.35)-S.pitch)*Math.min(1,dt*2)}
 $('arrow').style.display=near&&Math.abs(off)>.55?'block':'none';$('arrow').style.transform=`rotate(${-off}rad)`;
 stepTick(dt);if(S.mode!=='play')return;chatTick(dt);S.hurtT+=dt;if(S.hurtT>5&&S.hp<st.max)S.hp=Math.min(st.max,S.hp+7*dt);
 if((S.navT=(S.navT||0)-dt)<0){S.navT=.35;NAV.flow(pos.x,pos.z)}
 if(S.bossDom>0){S.bossDom-=dt;if(S.bossDom<=0)applyTheme(levelTheme())}
 for(const e of[...foes]){const p=e.m.g.position,q=e.k,dx=pos.x-p.x,dz=pos.z-p.z,d=Math.hypot(dx,dz)||.01;let ux=dx/d,uz=dz/d,v=e.sp;e.cd-=dt;e.bite-=dt;e.aim-=dt;
  if(e.flash>0&&(e.flash-=dt)<=0)setFlash(e,false);if(e.haste>0){e.haste-=dt;v*=1.55}if(e.stun>0||S.domain>0){e.atk=0;e.leap=null;if(e.stun>0)p.y=p.sh??p.fy??(window.RITUAL?.arena?S.by||0:0)}if(e.m.ghost){e.seen=(e.seen||0)-dt;reveal(e,e.seen>0||d<4.5)}if(q.big)bossTick(e,dt);if(S.domain>0){e.m.anim(e,0,0);continue}if(e.stun>0){e.stun-=dt;e.m.anim(e,dt,0);continue}if(q.fixed){e.m.anim(e,dt);continue}if(d>36&&!q.big){scene.remove(e.m.g);foes.splice(foes.indexOf(e),1);continue}
  if(special(e,dt,d,ux,uz)){e.m.g.rotation.y+=angDiff(Math.atan2(dx,dz),e.m.g.rotation.y)*Math.min(1,dt*7);e.m.anim(e,dt,e.leap?3:0);continue}
  if(e.kind==='soldier'&&d<q.range&&d>3&&!e.blind){v=0;if(e.cd<=0){e.cd=rnd(3,2);center(e,b);shootBall(b,12,q.dmg,.6)}}
  if(q.fly){if(d<q.range-2){ux=-ux;uz=-uz}else if(d<q.range){const s=e.ph%8<4?1:-1;[ux,uz]=[uz*s,-ux*s]}if(e.cd<=0&&d<18){e.cd=rnd(3.4,2.2);center(e,b);shootBall(b,9,q.dmg)}}
  else if(d>2&&(e.kind!=='soldier'||!(d<q.range&&!e.blind))&&(e.see=(e.see||0)-dt,e.see<0&&(e.see=rnd(.45,.25),a.set(p.x,.8,p.z),b.set(dx/d,0,dz/d),e.blind=ray(a,b,d).t<d-.5)),e.blind){const n=NAV.dir(p.x,p.z);if(n)[ux,uz]=n;e.sideT=0}
  else if(e.sideT>0){e.sideT-=dt;[ux,uz]=[ux*.25+uz*e.side,uz*.25-ux*e.side]}
  if(e.kind==='chief'){if(e.cd<=0&&d>4){e.cd=rnd(6,4);e.rush=1.7;SFX.growl()}if((e.rush-=dt)>0)v*=2.9}
  if(e.kind==='boss'){if(e.cd<=0&&d>5){e.cd=3.6;e.burst=5;e.aim=1.6}if(e.burst>0&&e.aim<1.2-(5-e.burst)*.2){e.burst--;const s=e.burst%2?1:-1;b.set(s*1.75,4.6,2.2).applyAxisAngle(new V3(0,1,0),e.m.g.rotation.y).add(p);shootBall(b,13,12,1.6)}if(e.aim>0)v*=.25}
  const reach=q.r+.75;if(!q.fly&&d<reach){v=0;if(e.bite<=0&&canHit(e,d)){e.bite=1.15;e.atk=.7;SFX.snarl()}}
  if(e.atk>0){const was=e.atk;e.atk-=dt;v*=.2;if(was>.33&&e.atk<=.33&&d<reach+.45&&canHit(e,d))hurtFrom(p,q.dmg)}
  p.x+=ux*v*dt;p.z+=uz*v*dt;for(const o of foes)if(o!==e){const r=e.k.r+o.k.r,x=p.x-o.m.g.position.x,z=p.z-o.m.g.position.z,l=Math.hypot(x,z);if(l<r&&l>.001){const n=(r-l)*.5*(e.k.big?.1:1)*(e.k.fixed?0:1);p.x+=x/l*n;p.z+=z/l*n}}
  if(q.fly){p.x=clamp(p.x,-L.x,L.x);p.z=clamp(p.z,L.z0,L.z1)}else{const h=collide(p,q.r,.7);if(h.hit){if(q.big&&h.hit.barrel)popBarrel(h.hit);if(e.sideT<=0){e.sideT=.9;e.side=((h.hit.x-p.x)*dz-(h.hit.z-p.z)*dx)>0?-1:1;if(Math.random()<.2)e.side*=-1}if(h.hit.top<3.5&&!q.big){p.y+=4.5*dt;e.vy=0;e.climb=.15}}
   e.vy-=20*dt;p.y+=e.vy*dt;if(p.y<=h.floor&&e.vy<=0){p.y=h.floor;e.vy=0}}
  e.m.g.rotation.y+=angDiff(q.fly?Math.atan2(dx,dz):Math.atan2(v?ux:dx,v?uz:dz),e.m.g.rotation.y)*Math.min(1,dt*7);e.m.anim(e,dt,v)}
 if(S.domain>0){hud();return}
 for(const l of[...balls]){l.t-=dt;l.m.position.addScaledVector(l.v,dt);const p=l.m.position;let dead=l.t<0||p.y<0;if(Math.hypot(p.x-pos.x,p.z-pos.z)<.55&&p.y>pos.y&&p.y<pos.y+1.9){hurtFrom({x:p.x-l.v.x,z:p.z-l.v.z},l.dmg);dead=true}else for(const o of SOL)if(o.on!==false&&p.y<o.top&&(o.hx?Math.abs(p.x-o.x)<o.hx&&Math.abs(p.z-o.z)<o.hz:Math.hypot(p.x-o.x,p.z-o.z)<o.r)){dead=true;break}if(dead){burst(p,6,0xff6050,3,.07);scene.remove(l.m);balls.splice(balls.indexOf(l),1)}}
 for(const h of[...packs]){h.t-=dt;h.g.rotation.y+=dt*2;h.g.position.y=(h.y||0)+.1+Math.sin(S.t*3)*.1;if(h.t<0){scene.remove(h.g);packs.splice(packs.indexOf(h),1)}}
 hud()}
function effects(dt){fxTick(dt);for(const e of[...dying]){e.t+=dt;const g=e.m.g;if(e.revive&&e.t>e.revive){dying.splice(dying.indexOf(e),1);e.revive=0;e.risen=true;e.hp=e.max*.5;e.m.b.rotation.set(0,0,0);e.m.b.position.set(0,0,0);e.noRise=true;g.position.y=0;foes.push(e);SFX.growl();num(a.set(g.position.x,2,g.position.z),'Встал!','crit');continue}if(e.revive){e.m.die?e.m.die(e,dt):e.m.b.rotation.x=-Math.min(1.45,e.t*5);continue}if(e.k.fly)e.m.b.position.y=Math.max(.2,e.m.b.position.y-dt*5);if(e.kind==='bloater'){e.m.anim(e,dt,0);g.scale.setScalar(g.scale.x*(1+dt*.9));continue}
  if(e.m.die)e.m.die(e,dt);else e.m.b.rotation.x=-Math.min(1.45,e.t*5);const late=e.rag?4.8:2.2;if(e.t>late)g.position.y-=dt*(e.rag?.6:1.2);if(e.t>late+1.2||dying.length>9&&e.t>2.5){scene.remove(g);dying.splice(dying.indexOf(e),1)}}
 const o=new THREE.Object3D;for(let i=0;i<PN;i++){const q=parts[i];if(q.l>0){q.l-=dt;q.v.y-=9*dt;q.p.addScaledVector(q.v,dt);if(q.p.y<.03){q.p.y=.03;q.v.multiplyScalar(.5)}o.position.copy(q.p);o.scale.setScalar(Math.max(0,q.s*q.l/q.m))}else o.scale.setScalar(0);o.updateMatrix();pm.setMatrixAt(i,o.matrix)}pm.instanceMatrix.needsUpdate=true;
 for(const m of tracers)if(m.visible&&(m.life-=dt)<0)m.visible=false;for(const b of booms)if(b.visible){b.life-=dt;if(b.life<0)b.visible=false;else{b.scale.setScalar(b.r*2.6*(1.2-b.life));b.material.opacity=b.life/.45}}
 const h=$('hurt');if(+h.style.opacity>0)h.style.opacity=Math.max(0,h.style.opacity-dt*2);S.shake=Math.max(0,S.shake-dt*1.2)}
let camD=4.6;
function cam(dt){if(S.mode==='cine'||S.cineHeld){}else if(S.bfCam>0&&S.mode==='play')bfCamera(dt);else if(S.castT>0){const k=1-S.castT/2,an=S.cast0+Math.PI-1.1+k*2.2,r=3.4-k*1.2;camera.position.set(pos.x+Math.sin(an)*r,pos.y+1.1+k*.5,pos.z+Math.cos(an)*r);camera.lookAt(pos.x,pos.y+1.3,pos.z)}else if(S.mode==='menu'||S.mode==='chapters'||S.mode==='credits'){const t=performance.now()/1000,w=VW<VH;camera.position.set(MENU[0]+Math.sin(t*.13)*.5,1.25,MENU[1]+(w?4.6:4));camera.lookAt(MENU[0]+(w?0:-.9),w?.75:1.35,MENU[1]);if(camera.fov!==50){camera.fov=50;camera.updateProjectionMatrix()}}else{
 const fx=Math.sin(S.yaw),fz=Math.cos(S.yaw),cp=Math.cos(S.pitch);dir.set(fx*cp,Math.sin(S.pitch),fz*cp);S.cy=S.cy===undefined?pos.y:lerp(S.cy,pos.y,Math.min(1,dt*12));camT.set(pos.x-fz*.6,S.cy+1.75,pos.z+fx*.6);
 a.copy(dir).negate();const far=VW<VH?4.9:4.4,r=Math.max(1.1,Math.min(far,ray(camT,a,far+.3,'cam').t-.3));camD=r<camD?r:lerp(camD,r,Math.min(1,dt*5));camera.position.copy(camT).addScaledVector(a,camD);camera.position.y=Math.max(.25,camera.position.y);
 b.copy(camera.position).add(dir);camera.lookAt(b);if(S.shake>0){camera.position.x+=rnd(S.shake,-S.shake)*.2;camera.position.y+=rnd(S.shake,-S.shake)*.2}
 // метка цели
 const g=S.mode==='play'&&goalPos(),el=$('goal');if(g){const d=Math.hypot(g[0]-pos.x,g[1]-pos.z);camera.updateMatrixWorld();a.set(g[0],1.8,g[1]).project(camera);let x=a.x,y=a.y;if(a.z>1){x=-x;y=-1;x=x<0?-1:1}x=clamp(x,-.86,.86);y=clamp(y,-.45,.62);el.style.transform=`translate(${(x*.5+.5)*VW}px,${(.5-y*.5)*VH}px)`;txt('gd',Math.round(d)+' м');el.style.opacity=d<4?0:1}else el.style.opacity=0}
 dome.position.copy(camera.position);skyG.position.set(camera.position.x,0,camera.position.z)}
const MENU=[road(20),20];
const last={};const txt=(i,v)=>{if(last[i]!==v){last[i]=v;$(i).textContent=v}};
function hud(){$('hp').style.transform=`scaleX(${S.hp/st.max})`;txt('hpt',Math.ceil(S.hp)+' / '+st.max);const o=foes.find(e=>e.k.big);$('boss').hidden=!o;hudCombat();if(o){txt('bname',o.k.name);$('bosshp').style.transform=`scaleX(${Math.max(0,o.hp/o.max)})`}}

// сцена меню: двое смотрят на луну, из леса смотрят в ответ
function menuScene(){loadLevel(0);SET.drive=0;goalMark.visible=false;hero.g.visible=false;Cine.clearProps();Cine.o=[0,0];setMode('menu');Music.play('sad');Hero.y=Girl.y=0;const[x,z]=MENU;ribbonOn(false);infect(Hero,0);infect(Girl,0);holdVial(false);Hero.shake=Girl.shake=0;Hero.shut=Girl.shut=false;Hero.eyes(WHITE).at(x-.34,z,PI-.12,'idle');Girl.eyes(WHITE).at(x+.34,z,PI+.25,'idle');
 for(const[k,a,b,r]of[['zombie',-3.2,-9,.3],['zombie',2.6,-11,-.2],['spider',4.6,-7,-.6],['brute',-5.5,-13,.3],['zombie',.6,-15,0]])Cine.prop(k,x+a,z+b,r);
 rain.visible=true;$('cont').hidden=!(store.ch||store.step);$('cont').textContent=`Продолжить: ${CH[store.ch]?.name||''}`;$('list').hidden=!store.open;$('play').textContent=store.open?'Начать заново':'Начать историю';$('play').classList.toggle('alt',!!(store.ch||store.step))}
let prev=performance.now(),times=[],calm=0;
function loop(now){requestAnimationFrame(loop);const raw=(now-prev)/1000;let dt=Math.min(.05,raw);prev=now;if(S.mode==='play'&&S.stop>0){S.stop=Math.max(0,S.stop-dt);dt*=.05}if(S.mode==='play'&&S.slow>0){S.slow-=dt;dt*=.3}
 if(S.mode==='over'){heroDeath(dt);animFx(dt)}
 if(S.mode==='play')update(dt);else if(S.mode==='cine')Cine.frame(dt);else if(S.mode==='menu'||S.mode==='chapters'||S.mode==='credits'){Cine.T+=dt;Hero.update(dt);Girl.update(dt);for(const p of Cine.props)p.m.anim(p.e,dt,.12)}
 if(SET.drive){for(const m of[SET.mover,SET.mover2]){m.position.z+=SET.drive*dt;if(m.position.z>SET.road[1]+184)m.position.z-=368}SET.car.position.y=Math.sin(now/90)*.012}
 const held=['pause','pick','shop','map','records','count'].includes(S.mode);if(!held)effects(dt);if(!held)weather(dt);skyTick(dt);cam(dt);renderer.render(scene,camera);
 if(S.mode==='play'&&raw<.25&&!S.fin)adapt(raw)}
// чёткость подстраивается, чтобы кадры не пропадали: цель 60, в «быстрой» на экране 120 Гц — 120
function adapt(raw){times.push(raw);if(times.length<60)return;const s=times.sort((x,y)=>x-y),p10=s[6],quick=store.gfx==='fast';
 const T=p10>.028?p10:quick&&p10<.0105?1/120:1/60,miss=s.filter(v=>v>T*1.3).length/s.length;times=[];
 let q=quality;if(miss>.1){q=Math.max(quick?.6:.7,quality*.9);calm=0}else if(miss<.02){if(++calm>=4){q=Math.min(1,quality/.9);calm=0}}else calm=0;
 if(Math.abs(q-quality)>.001){quality=q;resize()}}
opts();resize();menuScene();if(fine)$('how').textContent='WASD — бежать, мышь — камера, левая кнопка — огонь, пробел — прыжок, Q — сменить оружие.';
$('play').disabled=false;
// при обновлении страницы игра продолжается с того же задания
window.claude?.hot?.snapshot?.(()=>!S.surv&&['play','pause','over','count','shop','map'].includes(S.mode)?{ch:S.ch,step:S.step,up:S.up,n:CH.length}:{});
const boot=d=>{if(d&&d.n!==CH.length)d={...d,ch:[0,1,2,3,5,8][d.ch],step:0};if(d&&d.ch!==undefined&&CH[d.ch]){chapter(d.ch,{step:d.step||0,cut:false,up:d.up||{}});setMode('pause')}};
// ждём остальные файлы: в них новые главы
addEventListener('load',()=>{if(window.claude?.hot?.ready)window.claude.hot.ready(boot);else boot(window.claude?.hot?.data)});
requestAnimationFrame(loop);
