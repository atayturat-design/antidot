// Онлайн на двоих: прямое соединение двух телефонов по коду комнаты (PeerJS), без своего сервера.
// coop — вдвоём по открытому городу: заражённых считает тот, кто создал комнату. duel — друг против друга.
(()=>{
if(!window.Peer||!window.OPENW)return;
const PRE='antidot-onl1-',ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789',LEN=5,WIN=5,HPD=100;
const HURT={pistol:14,rifle:9,shotgun:40,knife:18,katana:30,axe:40,hammer:46,scythe:40,flamer:3,rail:40,saw:6,plasma:30,gren:55,pulse:22,flash:35,chain:18,clone:5,beast:6};
// что чужая территория делает с тем, кто внутри: урон в секунду, замедление, заморозка (с), перевёрнутый джойстик, лечение хозяина
const DOM={stop:{freeze:2.5},blood:{dps:5,heal:1,t:'Кровь пьёт вас'},puppet:{dps:3,flip:1,t:'Управление перевёрнуто'},mirror:{dps:4,slow:.55,t:'Вы замедлены'},
 shrine:{dps:6,t:'Вас режет'},future:{dps:4,slow:.7,t:'Вас видят наперёд'},shadows:{dps:4,slow:.5,t:'Тени держат за ноги'},grave:{dps:3,slow:.35,t:'Ноги вязнут'}};
const DR=15;
const N={on:false,role:'',mode:'',peer:null,conn:null,code:'',score:[0,0],wait:0,win:0,down:0};
const other={has:false,x:0,y:0,z:0,f:0,vx:0,vz:0,w:'pistol',sw:0,sd:.4,c:0,g:1,aim:0,shots:0,hp:100,max:100,down:0,pause:0,name:'Напарник',at:0};
const num_=(v,a=-1e4,b=1e4)=>Number.isFinite(v)?clamp(v,a,b):0;
const duel=()=>N.on&&N.mode==='duel',coop=()=>N.on&&(N.mode==='coop'||N.mode==='horde'),guest=()=>coop()&&N.role==='guest',host=()=>coop()&&N.role==='host';
const send=m=>{const c=N.conn;if(c?.open)try{c.send(m)}catch(e){}};

// ---------- напарник на экране ----------
let avatar=null,shotsSeen=0,swSeen=0;const st_={w:'pistol',swing:0,swingD:.4,comboN:0,ground:true,face:0,vx:0,vz:0};
const tag=document.createElement('div');tag.id='xn-tag';tag.hidden=true;document.body.append(tag);
function avatarOn(){if(!avatar){avatar=makeHero();avatar.fl.visible=false;const l=glow(.9,{color:0x60c8ff,opacity:.7});l.position.y=2.15;l.userData.noflash=true;avatar.g.add(l)}if(avatar.g.parent!==scene)scene.add(avatar.g);return avatar}
function avatarOff(){if(avatar)scene.remove(avatar.g);tag.hidden=true}
const va=new V3,vb=new V3;
// у напарника облик тоже шевелится: крутится, парит, мерцает
function skinMove(h){const t=performance.now()*.001;for(const q of h.skinfx||[]){const l=q.userData.live;if(!l)continue;
  if(l.orbit!==undefined){const k=l.k+t*l.v;if(l.wheel){q.position.set(Math.cos(k)*l.orbit,l.cy+Math.sin(k)*l.orbit,l.z);q.rotation.z=k-1.57}else{q.position.x=Math.cos(k)*l.orbit;q.position.z=Math.sin(k)*l.orbit;if(l.cy!==undefined)q.position.y=l.cy+Math.sin(t*3+l.ph)*.05}}
  else if(l.float)q.position.y=l.y+((t*l.v+l.ph)%1)*l.float;
  else if(l.blink)q.scale.copy(l.s).multiplyScalar(.75+.35*Math.abs(Math.sin(t*l.blink+l.ph)));
  else if(l.flap)q.rotation.x=(l.rx??(l.rx=q.rotation.x))+Math.sin(t*3+l.ph)*l.flap}}
function avatarTick(dt){if(!other.has)return;const h=avatarOn(),p=h.g.position;va.set(other.x+other.vx*.07,other.y,other.z+other.vz*.07);
 if(p.distanceTo(va)>6)p.copy(va);else p.lerp(va,Math.min(1,dt*12));
 h.g.rotation.y+=angDiff(other.f,h.g.rotation.y)*Math.min(1,dt*14);
 if(window.SKINS&&h.skin!==(other.wr||'base'))SKINS.apply(h,SKINS.list.hasOwnProperty(other.wr)?other.wr:'base');
 skinMove(h);
 const s=st_;s.w=other.w;s.ground=!!other.g;s.face=h.g.rotation.y;s.vx=other.vx;s.vz=other.vz;s.swing-=dt;
 if(other.sw!==swSeen){swSeen=other.sw;s.swing=s.swingD=clamp(other.sd,.2,1);s.comboN=other.c}
 heroAnim(h,dt,Math.min(9,Math.hypot(other.vx,other.vz)),!!other.aim,s);
 h.g.rotation.x=other.down?-1.35:0;
 if(h.g.userData.sh)h.g.userData.sh.visible=!other.down;
 if(other.shots!==shotsSeen&&other.w==='flamer'){shotsSeen=other.shots;const fx=Math.sin(other.f),fz=Math.cos(other.f);for(let i=1;i<5;i++)burst(va.set(p.x+fx*i*1.3,p.y+1.25,p.z+fz*i*1.3),2,i<3?0xffc020:0xff4a08,2.5,.09+i*.02)}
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
  if(dg<reach+.25&&e.gcd<=0){e.gcd=1.2;send({t:'bite',id:e.nid,d:e.k.dmg||8})}}}

// ---------- дуэль ----------
const score=document.createElement('div');score.id='xn-score';score.hidden=true;document.body.append(score);
const showScore=()=>{score.textContent=`Вы ${N.score[0]} : ${N.score[1]} ${other.name}`};
let kept=null;const BK='antidot-duel',KEYS=['mag','res','own','ab','abLv','dom'];
function loadout(){meta.own.pistol=meta.own.pistol||1;meta.own.shotgun=meta.own.shotgun||1;meta.own.knife=meta.own.knife||1;meta.mag.pistol=8;meta.res.pistol=24;meta.mag.shotgun=4;meta.res.shotgun=8;meta.gren=2;
 for(const id in AB){meta.ab[id]=1}meta.abLv={};meta.dom={};for(const k in DOMAIN.LIST)meta.dom[k]=1}
const keep=()=>{kept={gren:meta.gren,w:meta.w};for(const k of KEYS)kept[k]={...meta[k]};try{localStorage[BK]=JSON.stringify(kept)}catch(e){}};
function giveBack(){if(!kept)return;for(const k of KEYS){const o=meta[k]||(meta[k]={});for(const n in o)delete o[n];Object.assign(o,kept[k])}meta.gren=kept.gren;meta.w=S.w=kept.w;kept=null;save();try{delete localStorage[BK]}catch(e){}}
try{if(localStorage[BK]){kept=JSON.parse(localStorage[BK]);giveBack()}}catch(e){}

// ---------- территории в дуэли ----------
let fd=null,myDom=null,froze=0;
const fdG=new THREE.Group();fdG.visible=false;scene.add(fdG);
const fdShell=new THREE.Mesh(new THREE.SphereGeometry(DR,40,20),new THREE.MeshBasicMaterial({side:THREE.BackSide,transparent:true,opacity:.88,fog:false,depthWrite:false}));
const fdDisc=new THREE.Mesh(new THREE.CircleGeometry(DR,64).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({transparent:true,opacity:.85,fog:false,depthWrite:false}));fdDisc.position.y=.09;fdG.add(fdShell,fdDisc);
const tex={};
function art(kind,k,w,h){const id=kind+k;if(id in tex)return tex[id];const draw=DOMAIN[kind]?.[k];if(!draw)return tex[id]=null;const c=document.createElement('canvas');c.width=w;c.height=h;try{draw(c.getContext('2d'),w,h)}catch(e){return tex[id]=null}return tex[id]=new THREE.CanvasTexture(c)}
function foeDomOn(k,x,z){const q=DOM[k],v=DOMAIN.LIST[k];if(!q||!v)return;fd={k,q,t:0,tick:0,len:v.len||DOMAIN.LEN,x,z};fdG.position.set(x,0,z);fdG.visible=true;
 const sky=art('SKY',k,1024,512),fl=art('FLOOR',k,512,512),c=DOMAIN.hex(v.c);
 fdShell.visible=!v.open;fdShell.material.map=sky;fdShell.material.color.setHex(sky?0xffffff:c);fdShell.material.needsUpdate=true;fdDisc.material.map=fl;fdDisc.material.color.setHex(fl?0xffffff:c);fdDisc.material.needsUpdate=true;
 try{applyTheme(k)}catch(e){}
 const inside=Math.hypot(pos.x-x,pos.z-z)<DR;froze=inside&&q.freeze?q.freeze:0;say(`${other.name}: ${v.n}${inside&&q.freeze?' — вы застыли':''}`,2200);SFX.gong();buzz([80,40,160]);S.shake=Math.max(S.shake,.6)}
function foeDomOff(){if(!fd)return;fd=null;froze=0;fdG.visible=false;try{applyTheme(levelTheme())}catch(e){}}
function clashDom(){DOMAIN.stop?.();endDomain();foeDomOff();myDom=null;say('Территории столкнулись — обе рухнули',2000);SFX.glass();SFX.boom();S.shake=1.2}
function selfHit(d){if(N.wait>0||S.inv>1||S.castT>0)return;S.hp-=d;S.hurtT=0;screenBlood(1);$('hurt').style.opacity=.5;if(S.hp<=0)lose()}
function domTick(dt){const mine=S.dom2?.k||(S.domain>0?'stop':null);
 if(mine!==myDom){const was=myDom;myDom=mine;if(mine&&!was){if(fd){send({t:'clash'});clashDom();return}send({t:'dom',k:mine,x:+pos.x.toFixed(1),z:+pos.z.toFixed(1)})}else if(!mine)send({t:'domoff'})}
 if(!mine&&!(S.castT>0))S.meter=Math.min(100,(S.meter||0)+dt*2.5);
 if(froze>0)froze-=dt;
 if(!fd)return;if((fd.t+=dt)>=fd.len){foeDomOff();return}
 if(fd.q.dps&&(fd.tick+=dt)>=1){fd.tick-=1;if(Math.hypot(pos.x-fd.x,pos.z-fd.z)<DR){selfHit(fd.q.dps);if(fd.q.heal)send({t:'leech',v:fd.q.dps});say(fd.q.t,800)}}}
function domClear(){foeDomOff();myDom=null;froze=0;DOMAIN.stop?.(true);endDomain(true);S.cds={};S.tired=0;S.rage=0;S.infect=0;S.punch=null;for(const c of clones.splice(0))scene.remove(c.h.g)}

function place_(){const[x,z]=OPENW.spot(0,N.role==='host'?11:-17,.6);pos.set(x,0,z);vel.set(0,0,0);S.yaw=S.face=N.role==='host'?Math.PI:0;S.pitch=0;S.cp=[x,z]}
function round(){N.wait=0;domClear();S.meter=40;place_();loadout();setWeapon('pistol');st.max=HPD;S.hp=HPD;S.inv=2;S.cds={};other.hp=HPD;if(window.OWDROP)OWDROP.state.wait=1e9;if(window.OWEVENTS)OWEVENTS.state.wait=1e9;showScore();say('Бой!',1200);SFX.gong()}
function point(me){N.score[me?0:1]++;showScore();N.wait=3;if(N.score[0]>=WIN||N.score[1]>=WIN){N.win=1;N.wait=5;say(me?'Победа!':'Поражение',3000)}else say(me?'Очко ваше':`Очко: ${other.name}`,2000)}
function lose(){if(N.wait>0)return;S.inv=99;S.hp=1;send({t:'lost'});point(false)}
function duelHit(m){if(!duel()||N.wait>0||S.mode!=='play'||S.inv>1||S.castT>0)return;const base=HURT.hasOwnProperty(m.w)?HURT[m.w]:12,d=Math.round(base*num_(m.k,0,2));if(!(d>0))return;
 S.hp-=d;S.hurtT=0;S.flinch=1;S.shake=Math.max(S.shake,.25);screenBlood(d>25?3:2);$('hurt').style.opacity=.8;SFX.hurt();buzz(60);bleed(va.set(pos.x,pos.y+1.2,pos.z),!!m.c);if(S.hp<=0)lose()}

// ---------- гибель ----------
const endPrev=end;end=function(why){
 if(duel()){S.hp=1;lose();return}
 if(coop()){if(!N.down){N.down=18;S.hp=1;S.inv=99;say('Вы упали. Напарник поможет — ждите',3000)}return}
 endPrev(why)};

// ---------- урон ----------
let SRC=null;const tagged=(name,f)=>function(...x){const was=SRC;SRC=name;try{return f.apply(this,x)}finally{SRC=was}};
punchHit=tagged('pulse',punchHit);blackFlash=tagged('flash',blackFlash);
const dmgPrev=damage;damage=function(e,d,o={}){
 if(duel()&&e.peer){if(!(d>0)||N.wait>0)return;let w,k=1;
  if(SRC)w=SRC;else if(o.summon){w='beast';k=clamp(d/30,.3,1.5)}
  else if(!o.dir&&!o.melee&&!o.crit){if(d<=15)w='clone';else{w='gren';k=clamp(d/95,.3,1.3)}}
  else{w=o.melee||S.w;if(o.melee&&window.FINW?.[S.w]===o.melee)w=S.w; // молот и коса приходят под видом топора и катаны
   if(w==='flamer'&&Math.hypot(e.m.g.position.x-pos.x,e.m.g.position.z-pos.z)>7.5)return; // струя не достаёт дальше
   k=clamp(d/((w==='shotgun'?wDmg()*4.6:wDmg())||1),0,2);if(S.domain>0)k*=.6}
  if(S.rage>0)k*=1.3;
  send({t:'hit',w,k,c:o.crit?1:0});if(!DOMAIN.active())S.meter=Math.min(100,(S.meter||0)+3);const c=center(e,new V3);bleed(c,!!(o.crit||o.melee));num(c.setY(c.y+.5),Math.round((HURT[w]||12)*k),o.crit?'crit':'');return}
 if(guest()&&e.nid!==undefined&&puppets.get(e.nid)===e){if(!(d>0))return;d=Math.min(9999,Math.round(d));send({t:'dmg',id:e.nid,d,m:(S.w==='hammer'&&o.melee==='axe'?'hammer':o.melee)||'',c:o.crit?1:0});const c=center(e,new V3);bleed(c,!!(o.crit||o.melee));setFlash(e,true);e.flash=.06;setTimeout(()=>{if(foes.includes(e))setFlash(e,false)},70);num(c.setY(c.y+.5),d,o.crit?'crit':'');return}
 dmgPrev(e,d,o)};

// ---------- приём ----------
function got(m){if(!N.on||!m||typeof m!=='object')return;other.at=performance.now();
 if(m.t==='s'){const first=!other.has;other.has=true;Object.assign(other,{x:num_(m.x),y:num_(m.y,-10,40),z:num_(m.z),f:num_(m.f),vx:num_(m.vx,-40,40),vz:num_(m.vz,-40,40),w:WPN.hasOwnProperty(m.w)?m.w:'pistol',sw:num_(m.sw),sd:num_(m.sd,0,2),c:num_(m.c,0,9)|0,g:m.g?1:0,aim:m.a?1:0,shots:num_(m.n,0,1e9),hp:num_(m.hp,0,1e4),down:m.d?1:0,pause:m.p?1:0,wr:String(m.wr||'base').slice(0,12)});
  if(first){shotsSeen=other.shots;swSeen=other.sw;if(duel())showScore();if(guest()){const[x,z]=OPENW.spot(other.x+1.6,other.z+1.6,.6);pos.set(x,0,z);vel.set(0,0,0);S.cp=[x,z]}}}
 else if(Object.prototype.hasOwnProperty.call(ext,m.t))ext[m.t](m);
 else if(m.t==='z')zombiesIn(m.l);
 else if(m.t==='die'){if(guest())puppetDie(m.id)}
 else if(m.t==='dmg'){if(!host())return;const e=foes.find(e=>e.nid===m.id);if(e){e.swingT=-1;e.swingD=0;}if(e)damage(e,num_(m.d,0,9999),{melee:WPN.hasOwnProperty(m.m)?m.m:undefined,crit:!!m.c,dir:new V3(Math.sin(other.f),0,Math.cos(other.f))})}
 else if(m.t==='bite'){const e=puppets.get(m.id),p=e?.m.g.position;if(guest()&&!N.down&&p&&foes.includes(e)&&Math.hypot(p.x-pos.x,p.z-pos.z)<e.k.r+1.9&&Math.abs(p.y-pos.y)<1.6)hurtFrom(p,num_(m.d,0,40))}
 else if(m.t==='hit')duelHit(m);
 else if(m.t==='dom'){if(duel()&&N.wait<=0){if(myDom){send({t:'clash'});clashDom()}else foeDomOn(String(m.k),num_(m.x),num_(m.z))}}
 else if(m.t==='domoff'){if(duel())foeDomOff()}
 else if(m.t==='clash'){if(duel())clashDom()}
 else if(m.t==='final'){if(duel()&&fd&&Math.hypot(pos.x-fd.x,pos.z-fd.z)<DR){say('Финал соперника!',1200);SFX.boom();S.shake=1;selfHit(20)}}
 else if(m.t==='leech'){if(duel()&&N.wait<=0)S.hp=Math.min(st.max,S.hp+num_(m.v,0,8))}
 else if(m.t==='lost'){if(duel()&&N.wait<=0){S.inv=99;point(true)}}
 else if(m.t==='shot'){if(host())window.ENEMIES?.noise(other.x,other.z,21)}}

// ---------- отправка ----------
let tick=0,shots=0,swings=0,lastSwingD=0;
setInterval(()=>{if(!N.on||!N.conn?.open||!S.open)return;tick++;
 // огнемёт идёт мимо обычной стрельбы: струю напарника отмечаем по отдаче
 if(S.w==='flamer'&&!duel()&&S.recoil>.05&&S.mode==='play'){shots++;if(guest()&&tick%4===0)send({t:'shot'})}
 send({t:'s',x:+pos.x.toFixed(2),y:+pos.y.toFixed(2),z:+pos.z.toFixed(2),f:+S.face.toFixed(2),vx:+vel.x.toFixed(1),vz:+vel.z.toFixed(1),w:S.w,sw:swings,sd:lastSwingD,c:S.comboN||0,g:S.ground!==false?1:0,a:S.recoil>0||input.fire?1:0,n:shots,hp:Math.round(S.hp),d:N.down>0?1:0,p:S.mode==='play'?0:1,wr:meta.wear});
 if(host()&&tick%2===0)zombiesOut();
 if(other.has&&performance.now()-other.at>8000&&S.mode==='play')say('Нет связи с напарником…',900)},66);
$('dfinal').addEventListener('pointerdown',()=>{if(duel()&&!$('dfinal').hidden)send({t:'final'})},true);
const firePrev=fire;fire=function(t){if(duel()&&froze>0)return;const c0=S.cool,w=S.w;firePrev(t);if(!N.on||!(S.cool>c0))return;if(WPN[w].melee){swings++;lastSwingD=S.swingD}else{shots++;if(guest())send({t:'shot'})}};
const abPrev=useAb;useAb=function(id){if(!duel())return abPrev(id);if(froze>0||N.wait>0)return;
 // малой территории в дуэли нет: только полная шкала
 if(id==='domain'&&!DOMAIN.active()&&(S.meter||0)<100){say(`Шкала территории: ${Math.floor(S.meter||0)}%`,900);return}
 const was=SRC;if(id==='chain')SRC='chain';try{abPrev(id)}finally{SRC=was}};
const stepPrev=stepTick;stepTick=function(dt){if(duel())return;stepPrev(dt)};

const updPrev=update;update=function(dt){
 if(!N.on){updPrev(dt);return}
 if(host())for(const e of foes){const p=e.m.g.position;e.ox=p.x;e.oz=p.z}
 const ix=input.x,iy=input.y;let held=false;
 if(duel()){if(froze>0){held=true;input.x=input.y=0;input.fire=false;vel.set(0,0,0);S.dash=null}
  else if(fd&&Math.hypot(pos.x-fd.x,pos.z-fd.z)<DR){const m=fd.q.flip?-1:fd.q.slow||1;if(m!==1){held=true;input.x*=m;input.y*=m}}}
 updPrev(dt);if(held){input.x=ix;input.y=iy}
 if(!N.on||S.mode!=='play'||!S.open)return;
 if(duel())domTick(dt);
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
function quit(msg,inMenu){const was=N.on,d=was&&N.mode==='duel';N.on=false;dropPuppets();peerOff();avatarOff();score.hidden=tag.hidden=true;document.body.classList.remove('duel');hero.g.rotation.x=0;N.down=0;other.has=false;if(was)S.inv=0;
 const p=N.peer;N.peer=N.conn=null;try{p?.destroy()}catch(e){}
 if(d){domClear();giveBack();if(window.OWDROP)OWDROP.state.wait=60;if(!inMenu)menuScene()}else if(was&&S.open&&S.ow)S.ow.spawnT=3;
 if(msg)say(msg,3500)}
function wire(c){N.conn=c;
 c.on('data',m=>{if(N.conn!==c)return;if(m?.t==='hello'){if(N.on)return;if(m.v!==VERS){status('У напарника другая версия игры. Обновите оба телефона');send({t:'bye'});return}
    other.name=String(m.name||'Напарник').slice(0,14);if(N.role==='guest'){N.mode=['duel','horde'].includes(m.mode)?m.mode:'coop';send({t:'hello',v:VERS,name:myName()})}begin();return}
  if(m?.t==='bye'){quit('Напарник вышел');return}got(m)});
 c.on('close',()=>lost(c));c.on('error',()=>lost(c))}
function lost(c){if(N.conn!==c)return;if(!N.on){quit('Напарник отключился');return}
 N.conn=null;const p=N.peer,until=Date.now()+30000;other.at=performance.now();say('Связь оборвалась. Переподключаемся…',3000);
 const again=()=>{if(!N.on||N.peer!==p||N.conn?.open)return;if(!p||Date.now()>until){quit('Напарник отключился');return}
  if(p.disconnected&&!p.destroyed)try{p.reconnect()}catch(e){}
  else if(N.role==='guest'){const n=p.connect(PRE+N.code,{reliable:true,serialization:'json'});n.on('open',()=>{if(N.peer===p&&!N.conn?.open){wire(n);say('Связь восстановлена',1500)}else n.close()})}
  else say('Ждём напарника…',1500);setTimeout(again,3000)};setTimeout(again,800)}
const myName=()=>{try{return localStorage['antidot-nick']||store.hero}catch(e){return store.hero}};const ext={};
let VERS='';const version=()=>VERS=String(window.VER||'');
const newCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(LEN)),v=>ABC[v%ABC.length]).join('');
function open_(id){const o={debug:0,...window.NET_SERVER};return id?new Peer(id,o):new Peer(o)}
function fail(p,t){if(N.peer!==p)return;status(t);N.peer=null;try{p.destroy()}catch(e){}buttons()}
function create(mode){quit();version();N.role='host';N.mode=mode;N.code=newCode();const p=N.peer=open_(PRE+N.code);view('wait');status('Соединяюсь…');
 const timer=setTimeout(()=>{if(!p.open)fail(p,'Не получилось соединиться. Проверьте интернет')},15000);
 p.on('open',()=>{clearTimeout(timer);if(N.peer===p){code.textContent=N.code;status('Продиктуйте код напарнику и ждите здесь')}});
 p.on('connection',c=>{if(N.peer!==p||N.conn?.open){c.on('open',()=>c.close());return}wire(c);c.on('open',()=>{if(N.on)say('Напарник вернулся',1500);send({t:'hello',v:VERS,mode:N.mode,name:myName()})})});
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
body.duel #msg{translate:0 36px}
body.duel #task,body.duel #goal,body.duel #talk,body.duel .ow-mini,body.duel #chat{display:none!important}`;
document.head.append(css);
const el=(tag_,cls,t,par)=>{const e=document.createElement(tag_);if(cls)e.className=cls;if(t)e.textContent=t;par?.append(e);return e};
const ov=el('div','','',document.body);ov.id='ponline';ov.hidden=true;
el('h3','','Онлайн на двоих',ov);
const help=el('p','','Один создаёт комнату и диктует код, второй вводит его и жмёт «Войти». Нужен интернет на обоих телефонах. Орда — волны заражённых вдвоём. Упавшего напарника поднимают, встав рядом. В дуэли открыты все способности и территории.',ov);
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
window.XNET={N,other,create,join,quit,send,ext,puppets,get avatar(){return avatar},get foe(){return foeP},code:()=>N.code};
})();
