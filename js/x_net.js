// Онлайн на двоих: прямое соединение двух телефонов по коду комнаты (PeerJS), без своего сервера.
// coop — вдвоём по открытому городу: заражённых считает тот, кто создал комнату. duel — друг против друга.
(()=>{
if(!window.Peer||!window.OPENW)return;
const PRE='antidot-onl1-',ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789',LEN=5,WIN=5,HPD=100;
const HURT={pistol:14,rifle:9,shotgun:40,knife:18,katana:30,axe:40,gren:55};
const N={on:false,role:'',mode:'',peer:null,conn:null,code:'',score:[0,0],wait:0,win:0,down:0};
const other={has:false,x:0,y:0,z:0,f:0,vx:0,vz:0,w:'pistol',sw:0,sd:.4,c:0,g:1,aim:0,shots:0,hp:100,max:100,down:0,pause:0,name:'Напарник',at:0};
const num_=(v,a=-1e4,b=1e4)=>Number.isFinite(v)?clamp(v,a,b):0;
const duel=()=>N.on&&N.mode==='duel',coop=()=>N.on&&N.mode==='coop',guest=()=>coop()&&N.role==='guest',host=()=>coop()&&N.role==='host';
const send=m=>{const c=N.conn;if(c?.open)try{c.send(m)}catch(e){}};

// ---------- напарник на экране ----------
let avatar=null,shotsSeen=0,swSeen=0;const st_={w:'pistol',swing:0,swingD:.4,comboN:0,ground:true,face:0,vx:0,vz:0};
const tag=document.createElement('div');tag.id='xn-tag';tag.hidden=true;document.body.append(tag);
function avatarOn(){if(!avatar){avatar=makeHero();avatar.fl.visible=false;const l=glow(.9,{color:0x60c8ff,opacity:.7});l.position.y=2.15;l.userData.noflash=true;avatar.g.add(l)}if(avatar.g.parent!==scene)scene.add(avatar.g);return avatar}
function avatarOff(){if(avatar)scene.remove(avatar.g);tag.hidden=true}
const va=new V3,vb=new V3;
function avatarTick(dt){if(!other.has)return;const h=avatarOn(),p=h.g.position;va.set(other.x,other.y,other.z);
 if(p.distanceTo(va)>6)p.copy(va);else p.lerp(va,Math.min(1,dt*12));
 h.g.rotation.y+=angDiff(other.f,h.g.rotation.y)*Math.min(1,dt*14);
 const s=st_;s.w=other.w;s.ground=!!other.g;s.face=h.g.rotation.y;s.vx=other.vx;s.vz=other.vz;s.swing-=dt;
 if(other.sw!==swSeen){swSeen=other.sw;s.swing=s.swingD=clamp(other.sd,.2,1);s.comboN=other.c}
 heroAnim(h,dt,Math.min(9,Math.hypot(other.vx,other.vz)),!!other.aim,s);
 h.g.rotation.x=other.down?-1.35:0;
 if(h.g.userData.sh)h.g.userData.sh.visible=!other.down;
 if(other.shots!==shotsSeen){shotsSeen=other.shots;const d=p.distanceTo(pos);va.set(p.x+Math.sin(other.f)*.6,p.y+1.35,p.z+Math.cos(other.f)*.6);
  const r=ray(va,vb.set(Math.sin(other.f),0,Math.cos(other.f)),40);vb.multiplyScalar(r.t).add(va);tracer(va,vb);burst(va,3,0xffc060,2,.06);if(d<40)snd('noise',1600,90,.13,Math.max(.02,.25-d*.006))}}

// ---------- соперник как цель: всё оружие по нему работает ----------
const none=new THREE.Group(),K={fixed:true,human:true,r:.4,h:1.2,hit:.55,dmg:0,sp:0};
let foeP=null;
function peerFoe(){if(!other.has)return;
 if(!foeP){const g=new THREE.Group();foeP={kind:'peer',k:K,m:{g,b:none,anim(){}},hp:HPD,max:HPD,peer:true,ph:0,bite:99,cd:99,aim:0,flash:0,side:0,sideT:0,vy:0,rush:0,sp:0,mats:[],burst:0}}
 const e=foeP;if(!foes.includes(e)){scene.add(e.m.g);foes.push(e)}
 const p=avatar?avatar.g.position:va.set(other.x,other.y,other.z);e.m.g.position.copy(p);e.m.g.rotation.y=other.f;e.hp=Math.max(1,other.hp);e.stun=9;e.bite=99;e.cd=99;e.atk=0}
function peerOff(){if(!foeP)return;const i=foes.indexOf(foeP);if(i>=0)foes.splice(i,1);scene.remove(foeP.m.g)}

// ---------- заражённые: у гостя — куклы хозяина ----------
let nid=0;const puppets=new Map(),sent=new Set();
function zombiesOut(){const l=[];const now=new Set();
 for(const e of foes){if(e.peer||e.k.fixed||l.length>=16)continue;if(e.nid===undefined)e.nid=++nid;now.add(e.nid);const p=e.m.g.position;
  l.push([e.nid,e.kind,+p.x.toFixed(2),+p.y.toFixed(2),+p.z.toFixed(2),+e.m.g.rotation.y.toFixed(2),+(e.hp/e.max).toFixed(3),e.atk>0?1:0])}
 for(const id of sent)if(!now.has(id)){const dead=dying.some(e=>e.nid===id);if(dead)send({t:'die',id})}
 sent.clear();for(const id of now)sent.add(id);send({t:'z',l})}
function zombiesIn(list){if(!guest()||!Array.isArray(list))return;const seen=new Set();
 for(const r of list.slice(0,16)){const[id,kind,x,y,z,f,hp,atk]=r;if(!Number.isInteger(id)||!KIND.hasOwnProperty(kind)||KIND[kind].fixed)continue;seen.add(id);
  let e=puppets.get(id);
  if(!e||!foes.includes(e)){if(e?.gone)continue;const k=KIND[kind],m=k.make();m.g.position.set(num_(x),num_(y),num_(z));scene.add(m.g);
   e={kind,k,m,hp:k.hp,max:k.hp,nid:id,ph:rnd(6),bite:99,cd:99,aim:0,flash:0,side:0,sideT:0,vy:0,rush:0,sp:k.sp,mats:[],burst:0,noRise:true};
   m.g.traverse(o=>{if(o.isMesh&&!o.userData.noflash)e.mats.push([o,o.material])});puppets.set(id,e);foes.push(e)}
  e.tx=num_(x);e.ty=num_(y);e.tz=num_(z);e.tf=num_(f);e.hp=Math.max(1,e.max*num_(hp,0,1));e.tatk=atk?1:0}
 for(const[id,e]of puppets)if(!seen.has(id)&&!e.gone){const i=foes.indexOf(e);if(i>=0){foes.splice(i,1);scene.remove(e.m.g)}puppets.delete(id)}}
function puppetDie(id){const e=puppets.get(id);if(!e)return;e.gone=true;puppets.delete(id);if(foes.includes(e)){e.hp=1;dmgPrev(e,1e9,{crit:true,quiet:true})}}
function puppetTick(dt){for(const e of puppets.values()){if(!foes.includes(e))continue;const p=e.m.g.position,dx=e.tx-p.x,dz=e.tz-p.z,d=Math.hypot(dx,dz),k=Math.min(1,dt*10);
  if(d>5){p.x=e.tx;p.z=e.tz}else{p.x+=dx*k;p.z+=dz*k}p.y=e.ty;e.m.g.rotation.y+=angDiff(e.tf,e.m.g.rotation.y)*k;e.stun=9;e.bite=99;e.cd=99;
  e.atk=e.tatk?Math.max(.34,(e.atk||0)):0;e.m.anim(e,dt,d>.05?e.k.sp:0)}}
const dropPuppets=()=>{for(const e of puppets.values()){const i=foes.indexOf(e);if(i>=0){foes.splice(i,1);scene.remove(e.m.g)}}puppets.clear()};
// свои уличные заражённые гостю не нужны; те, что в зданиях, остаются местными
const localOff=()=>{for(let i=foes.length-1;i>=0;i--){const e=foes[i];if(e.nid!==undefined)continue;const p=e.m.g.position;if(window.OWROOMS?.inside(p.x,p.z))continue;foes.splice(i,1);scene.remove(e.m.g)}};

// ---------- хозяин: ближний к напарнику идёт за напарником ----------
function hunt(dt){if(!other.has||other.down||other.hp<=0||other.pause)return;
 for(const e of foes){if(e.peer||e.k.fixed)continue;const p=e.m.g.position,gx=other.x-p.x,gz=other.z-p.z,dg=Math.hypot(gx,gz),dh=Math.hypot(pos.x-p.x,pos.z-p.z);
  if(Math.abs(other.y-p.y)>1.6)continue;if(e.idle){if(dg<4)window.ENEMIES?.wake(e);continue}
  if(dg>dh-.5||dg>25||e.domain||S.domain>0||e.ox===undefined)continue;
  const reach=e.k.r+.95;p.x=e.ox;p.z=e.oz;
  if(dg>reach){const v=Math.min(e.sp*dt,dg-reach);p.x+=gx/dg*v;p.z+=gz/dg*v;collide(p,e.k.r,.7);e.m.anim(e,0,e.sp)}
  e.m.g.rotation.y=Math.atan2(gx,gz);e.bite=Math.max(e.bite,.6);e.cd=Math.max(e.cd,.6);e.lunge=Math.max(e.lunge||0,.6);
  e.gcd=(e.gcd||.5)-dt;e.atk=e.gcd<.35?Math.max(.34,e.atk||0):0;
  if(dg<reach+.25&&e.gcd<=0){e.gcd=1.2;send({t:'bite',d:e.k.dmg||8})}}}

// ---------- дуэль ----------
const score=document.createElement('div');score.id='xn-score';score.hidden=true;document.body.append(score);
const showScore=()=>{score.textContent=`Вы ${N.score[0]} : ${N.score[1]} ${other.name}`};
let kept=null;
function loadout(){meta.own.pistol=meta.own.pistol||1;meta.own.shotgun=meta.own.shotgun||1;meta.own.knife=meta.own.knife||1;meta.mag.pistol=8;meta.res.pistol=24;meta.mag.shotgun=4;meta.res.shotgun=8;meta.gren=1}
const keep=()=>{kept={mag:{...meta.mag},res:{...meta.res},own:{...meta.own},gren:meta.gren,w:meta.w}};
function giveBack(){if(!kept)return;for(const k of['mag','res','own']){for(const n in meta[k])delete meta[k][n];Object.assign(meta[k],kept[k])}meta.gren=kept.gren;meta.w=S.w=kept.w;kept=null;save()}
function place_(){const[x,z]=OPENW.spot(0,N.role==='host'?11:-17,.6);pos.set(x,0,z);vel.set(0,0,0);S.yaw=S.face=N.role==='host'?Math.PI:0;S.pitch=0;S.cp=[x,z]}
function round(){N.wait=0;place_();loadout();setWeapon('pistol');st.max=HPD;S.hp=HPD;S.inv=2;S.cds={};other.hp=HPD;if(window.OWDROP)OWDROP.state.wait=1e9;if(window.OWEVENTS)OWEVENTS.state.wait=1e9;showScore();say('Бой!',1200);SFX.gong()}
function point(me){N.score[me?0:1]++;showScore();N.wait=3;if(N.score[0]>=WIN||N.score[1]>=WIN){N.win=1;N.wait=5;say(me?'Победа!':'Поражение',3000)}else say(me?'Очко ваше':`Очко: ${other.name}`,2000)}
function lose(){if(N.wait>0)return;S.inv=99;S.hp=1;send({t:'lost'});point(false)}
function duelHit(m){if(!duel()||N.wait>0||S.mode!=='play'||S.inv>1)return;const base=HURT.hasOwnProperty(m.w)?HURT[m.w]:12,d=Math.round(base*num_(m.k,0,2));if(!(d>0))return;
 S.hp-=d;S.hurtT=0;S.flinch=1;S.shake=Math.max(S.shake,.25);screenBlood(d>25?3:2);$('hurt').style.opacity=.8;SFX.hurt();buzz(60);bleed(va.set(pos.x,pos.y+1.2,pos.z),!!m.c);if(S.hp<=0)lose()}

// ---------- гибель ----------
const endPrev=end;end=function(why){
 if(duel()){S.hp=1;lose();return}
 if(coop()){if(!N.down){N.down=6;S.hp=1;S.inv=99;say('Вы упали. Напарник поможет — ждите',3000)}return}
 endPrev(why)};

// ---------- урон ----------
const dmgPrev=damage;damage=function(e,d,o={}){
 if(duel()&&e.peer){if(!(d>0)||N.wait>0)return;const g=!o.dir&&!o.melee&&!o.crit,w=g?'gren':o.melee||S.w,base=g?95:(w==='shotgun'?wDmg()*4.6:wDmg()),k=clamp(d/(base||1),0,2);
  send({t:'hit',w,k,c:o.crit?1:0});const c=center(e,new V3);bleed(c,!!(o.crit||o.melee));num(c.setY(c.y+.5),Math.round((HURT[w]||12)*k),o.crit?'crit':'');return}
 if(guest()&&e.nid!==undefined&&puppets.get(e.nid)===e){if(!(d>0))return;d=Math.min(9999,Math.round(d));send({t:'dmg',id:e.nid,d,m:o.melee||'',c:o.crit?1:0});const c=center(e,new V3);bleed(c,!!(o.crit||o.melee));setFlash(e,true);e.flash=.06;setTimeout(()=>{if(foes.includes(e))setFlash(e,false)},70);num(c.setY(c.y+.5),d,o.crit?'crit':'');return}
 dmgPrev(e,d,o)};

// ---------- приём ----------
function got(m){if(!N.on||!m||typeof m!=='object')return;other.at=performance.now();
 if(m.t==='s'){const first=!other.has;other.has=true;Object.assign(other,{x:num_(m.x),y:num_(m.y,-10,40),z:num_(m.z),f:num_(m.f),vx:num_(m.vx,-40,40),vz:num_(m.vz,-40,40),w:WPN.hasOwnProperty(m.w)?m.w:'pistol',sw:num_(m.sw),sd:num_(m.sd,0,2),c:num_(m.c,0,9)|0,g:m.g?1:0,aim:m.a?1:0,shots:num_(m.n,0,1e9),hp:num_(m.hp,0,1e4),down:m.d?1:0,pause:m.p?1:0});
  if(first){shotsSeen=other.shots;swSeen=other.sw;if(duel())showScore();if(guest()){const[x,z]=OPENW.spot(other.x+1.6,other.z+1.6,.6);pos.set(x,0,z);vel.set(0,0,0);S.cp=[x,z]}}}
 else if(m.t==='z')zombiesIn(m.l);
 else if(m.t==='die'){if(guest())puppetDie(m.id)}
 else if(m.t==='dmg'){if(!host())return;const e=foes.find(e=>e.nid===m.id);if(e)damage(e,num_(m.d,0,9999),{melee:WPN.hasOwnProperty(m.m)?m.m:undefined,crit:!!m.c,dir:new V3(Math.sin(other.f),0,Math.cos(other.f))})}
 else if(m.t==='bite'){if(guest()&&!N.down)hurt(num_(m.d,0,40))}
 else if(m.t==='hit')duelHit(m);
 else if(m.t==='lost'){if(duel()&&N.wait<=0){S.inv=99;point(true)}}
 else if(m.t==='shot'){if(host())window.ENEMIES?.noise(other.x,other.z,21)}}

// ---------- отправка ----------
let tick=0,shots=0,swings=0,lastSwingD=0;
setInterval(()=>{if(!N.on||!N.conn?.open||!S.open)return;tick++;
 send({t:'s',x:+pos.x.toFixed(2),y:+pos.y.toFixed(2),z:+pos.z.toFixed(2),f:+S.face.toFixed(2),vx:+vel.x.toFixed(1),vz:+vel.z.toFixed(1),w:S.w,sw:swings,sd:lastSwingD,c:S.comboN||0,g:S.ground!==false?1:0,a:S.recoil>0||input.fire?1:0,n:shots,hp:Math.round(S.hp),d:N.down>0?1:0,p:S.mode==='play'?0:1});
 if(host()&&tick%2===0)zombiesOut();
 if(other.has&&performance.now()-other.at>8000&&S.mode==='play')say('Нет связи с напарником…',900)},66);
const firePrev=fire;fire=function(t){const c0=S.cool,w=S.w;firePrev(t);if(!N.on||!(S.cool>c0))return;if(WPN[w].melee){swings++;lastSwingD=S.swingD}else{shots++;if(guest())send({t:'shot'})}};
const abPrev=useAb;useAb=function(id){if(duel()&&id!=='dash'&&id!=='gren')return;abPrev(id)};
const stepPrev=stepTick;stepTick=function(dt){if(duel())return;stepPrev(dt)};

const updPrev=update;update=function(dt){
 if(!N.on){updPrev(dt);return}
 if(host())for(const e of foes){const p=e.m.g.position;e.ox=p.x;e.oz=p.z}
 updPrev(dt);if(!N.on||S.mode!=='play'||!S.open)return;
 avatarTick(dt);
 if(duel()){for(let i=foes.length-1;i>=0;i--)if(!foes[i].peer){scene.remove(foes[i].m.g);foes.splice(i,1)}peerFoe();
  if(N.wait>0&&(N.wait-=dt)<=0){if(N.win){N.win=0;N.score=[0,0]}round()}}
 else if(N.role==='host')hunt(dt);else{localOff();puppetTick(dt)}
 if(N.down>0&&(N.down-=dt)<=0){N.down=0;const[x,z]=other.has?OPENW.spot(other.x+1.4,other.z+1.4,.6):S.cp;pos.set(x,other.has?other.y:0,z);vel.set(0,0,0);S.hp=Math.round(st.max*.6);S.inv=3;say('Вы снова на ногах',1500)}
 if(N.down>0){vel.set(0,0,0);input.x=input.y=0;input.fire=false;S.hp=1;hero.g.rotation.x=-1.35}else if(hero.g.rotation.x<-1)hero.g.rotation.x=0};
const camPrev=cam;cam=function(dt){camPrev(dt);if(!N.on||!other.has||!avatar||S.mode!=='play'){tag.hidden=true;return}
 va.copy(avatar.g.position);va.y+=2.35;va.project(camera);tag.hidden=va.z>1;if(tag.hidden)return;
 const x=clamp((va.x*.5+.5)*innerWidth,50,innerWidth-50),y=clamp((-va.y*.5+.5)*innerHeight,70,innerHeight-90);tag.style.transform=`translate(${x|0}px,${y|0}px)`;
 const t=duel()?other.name:`${other.name} · ${other.down?'упал':Math.round(avatar.g.position.distanceTo(pos))+' м'}`;if(tag.textContent!==t)tag.textContent=t};

// ---------- соединение ----------
function reset(){Object.assign(other,{has:false,hp:100,down:0,pause:0,at:performance.now()});N.score=[0,0];N.wait=N.win=N.down=0;shots=swings=0;sent.clear()}
function begin(){if(N.on)return;reset();N.on=true;ov.hidden=true;
 if(duel())keep();OPENW.start('hub');document.body.classList.toggle('duel',duel());score.hidden=!duel();
 if(duel()){round();if(window.OPENW)for(const id in OPENW.actors)OPENW.actors[id].gone=true}
 else{say(N.role==='host'?'Напарник в городе':'Вы в городе напарника',2500);if(N.role==='guest'){S.ow.spawnT=1e9}}}
function quit(msg,inMenu){const was=N.on,d=was&&N.mode==='duel';N.on=false;dropPuppets();peerOff();avatarOff();score.hidden=tag.hidden=true;document.body.classList.remove('duel');hero.g.rotation.x=0;N.down=0;other.has=false;
 const p=N.peer;N.peer=N.conn=null;try{p?.destroy()}catch(e){}
 if(d){giveBack();if(window.OWDROP)OWDROP.state.wait=60;if(!inMenu)menuScene()}else if(was&&S.open&&S.ow)S.ow.spawnT=3;
 if(msg)say(msg,3500)}
function wire(c){N.conn=c;
 c.on('data',m=>{if(N.conn!==c)return;if(m?.t==='hello'){if(N.on)return;if(m.v!==VERS){status('У напарника другая версия игры. Обновите оба телефона');send({t:'bye'});return}
    other.name=String(m.name||'Напарник').slice(0,14);if(N.role==='guest'){N.mode=m.mode==='duel'?'duel':'coop';send({t:'hello',v:VERS,name:store.hero})}begin();return}
  if(m?.t==='bye'){quit('Напарник вышел');return}got(m)});
 c.on('close',()=>{if(N.conn===c)quit('Напарник отключился')});c.on('error',()=>{if(N.conn===c)quit('Связь потеряна')})}
let VERS='';const version=()=>VERS=String(window.VER||'');
const newCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(LEN)),v=>ABC[v%ABC.length]).join('');
function open_(id){const o={debug:0,...window.NET_SERVER};return id?new Peer(id,o):new Peer(o)}
function fail(p,t){if(N.peer!==p)return;status(t);N.peer=null;try{p.destroy()}catch(e){}buttons()}
function create(mode){quit();version();N.role='host';N.mode=mode;N.code=newCode();const p=N.peer=open_(PRE+N.code);view('wait');status('Соединяюсь…');
 const timer=setTimeout(()=>{if(!p.open)fail(p,'Не получилось соединиться. Проверьте интернет')},15000);
 p.on('open',()=>{clearTimeout(timer);if(N.peer===p){code.textContent=N.code;status('Продиктуйте код напарнику и ждите здесь')}});
 p.on('connection',c=>{if(N.peer!==p||N.conn?.open){c.on('open',()=>c.close());return}wire(c);c.on('open',()=>send({t:'hello',v:VERS,mode:N.mode,name:store.hero}))});
 p.on('error',()=>fail(p,'Ошибка связи. Попробуйте ещё раз'));p.on('disconnected',()=>{if(N.peer===p&&!N.conn)try{p.reconnect()}catch(e){}})}
function join(raw){const id=String(raw).toUpperCase().replace(/[^A-Z0-9]/g,'');if(id.length!==LEN){status(`Код — это ${LEN} знаков`);return}
 quit();version();N.role='guest';N.code=id;const p=N.peer=open_();status('Ищу комнату…');
 const timer=setTimeout(()=>{if(N.peer===p&&!N.on)fail(p,'Не получилось. Проверьте код и интернет; иногда помогает общий Wi-Fi')},20000);
 p.on('open',()=>{if(N.peer===p)wire(p.connect(PRE+id,{reliable:true,serialization:'json'}))});
 p.on('error',e=>{clearTimeout(timer);fail(p,e?.type==='peer-unavailable'?'Комнаты с таким кодом нет':'Ошибка связи. Попробуйте ещё раз')})}

// ---------- окно ----------
const css=document.createElement('style');css.textContent=`
#m-online{position:fixed;z-index:3;top:calc(env(safe-area-inset-top,0px) + 112px);right:calc(env(safe-area-inset-right,0px) + 12px);min-height:44px;width:auto;padding:5px 16px;border:0;background:linear-gradient(#0c2c44,#04101c);box-shadow:inset 0 0 0 1px #60c8ff99,0 4px 12px #000a;color:#cdeeff;font:inherit;font-weight:800;font-size:13px;text-transform:uppercase}
#ponline{position:fixed;inset:0;z-index:41;background:#04070cf8;display:flex;flex-direction:column;align-items:center;gap:10px;overflow:auto;padding:calc(env(safe-area-inset-top,0px) + 12px) 16px calc(env(safe-area-inset-bottom,0px) + 16px);text-align:center}
#ponline[hidden],#ponline [hidden]{display:none}
#ponline h3{margin:0;font-style:italic;text-transform:uppercase}#ponline p{margin:0;max-width:520px;font-size:13px;color:#b9c6d4}
#ponline .row{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;align-items:center}
#ponline button{border:0;font:inherit;font-weight:800;color:#eef;background:#10283c;box-shadow:inset 0 0 0 1px #60c8ff66;min-height:46px;padding:6px 20px}
#ponline button.x{background:#241418;box-shadow:inset 0 0 0 1px #ffffff2a}
#ponline input{width:170px;min-height:46px;text-align:center;text-transform:uppercase;letter-spacing:.3em;font:800 20px Rubik,sans-serif;background:#000a;color:#fff;border:1px solid #60c8ff88;-webkit-user-select:text;user-select:text}
#ponline .code{font:800 40px Rubik,sans-serif;letter-spacing:.35em;color:#ffd66a;min-height:48px}
#ponline .st{color:#ffd66a;min-height:18px}
#xn-tag{position:fixed;left:0;top:0;z-index:2;translate:-50% -100%;pointer-events:none;white-space:nowrap;font:800 12px Rubik,sans-serif;color:#a8e4ff;text-shadow:0 1px 3px #000,0 0 6px #000}
#xn-score{position:fixed;left:50%;translate:-50% 0;top:calc(env(safe-area-inset-top,0px) + 46px);z-index:3;pointer-events:none;padding:3px 14px;background:#0a1620e6;box-shadow:inset 0 0 0 1px #60c8ff77;font:800 15px Rubik,sans-serif;color:#eef;white-space:nowrap}
body.duel .ab:not(#ab-dash):not(#ab-gren),body.duel #task,body.duel #goal,body.duel #talk,body.duel .ow-mini,body.duel #chat{display:none!important}`;
document.head.append(css);
const el=(tag_,cls,t,par)=>{const e=document.createElement(tag_);if(cls)e.className=cls;if(t)e.textContent=t;par?.append(e);return e};
const ov=el('div','','',document.body);ov.id='ponline';ov.hidden=true;
el('h3','','Онлайн на двоих',ov);
const help=el('p','','Один создаёт комнату и диктует код, второй вводит его и жмёт «Войти». Нужен интернет на обоих телефонах.',ov);
const make=el('div','row','',ov),jn=el('div','row','',ov),code=el('div','code','',ov),state=el('p','st','',ov);
const btn=(t,par,f,cls)=>{const b=el('button',cls,t,par);b.onclick=()=>{audio();SFX.click();f()};return b};
btn('Создать: вдвоём по городу',make,()=>create('coop'));btn('Создать: дуэль',make,()=>create('duel'));
const input_=el('input','','',jn);input_.maxLength=LEN+2;input_.placeholder='КОД';input_.autocomplete='off';input_.spellcheck=false;
btn('Войти',jn,()=>{input_.blur();join(input_.value)});
btn('Назад',ov,()=>{if(!N.on)quit();ov.hidden=true},'x');
el('p','','Связь прямая: напарник и сервер поиска (PeerJS) видят ваш интернет-адрес. Играйте только с теми, кого знаете.',ov);
const status=t=>state.textContent=t;
function view(v){make.hidden=jn.hidden=v==='wait';code.hidden=v!=='wait';code.textContent=''}
const buttons=()=>{view('');};
const entry=el('button','','Онлайн',$('menu'));entry.id='m-online';
entry.onclick=()=>{audio();SFX.click();view('');status('');ov.hidden=false};
const menuPrev=menuScene;menuScene=function(){if(N.on){send({t:'bye'});quit('',true)}menuPrev()};
const modePrev=setMode;setMode=function(m){modePrev(m);if(m!=='menu')ov.hidden=true;if(m!=='play')tag.hidden=true;score.hidden=!(duel()&&m==='play')};
window.XNET={N,other,create,join,quit,puppets,get avatar(){return avatar},get foe(){return foeP},code:()=>N.code};
})();
