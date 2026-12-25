// Открытый мир: загадочные незнакомцы со странными заданиями, золотой заражённый и упавшая звезда.
(()=>{
const TAU=6.283,lit=c=>new THREE.MeshBasicMaterial({color:c,fog:false}),dist=(x,z)=>Math.hypot(pos.x-x,pos.z-z);
const ordinary=e=>!e.k.fixed&&!e.k.big&&!e.owBoss;
const calm=(x,z)=>Math.abs(x)<L.x-4&&z>L.z0+4&&z<L.z1-4&&OPENW.unlocked(OPENW.distAt(x,z))&&!window.OWROOMS?.inside(x,z)&&free(x,z,.8)
 &&Math.hypot(x,z+3)>20&&OPENW.campPos().every(c=>Math.hypot(c.x-x,c.z-z)>10); // у костров заражённые исчезают

function spot(min,max){for(let i=0;i<80;i++){const an=rnd(TAU),r=rnd(max,min),x=pos.x+Math.sin(an)*r,z=pos.z+Math.cos(an)*r;if(calm(x,z))return[x,z]}return null}
function send(q,cx,cz,n,kind){let k=0;const lvl=Math.max(1,OPENW.distAt(cx,cz).dg);for(let i=0;i<50&&k<n&&foes.filter(ordinary).length<6;i++){const an=rnd(TAU),r=rnd(11,6),x=cx+Math.sin(an)*r,z=cz+Math.cos(an)*r;
  if(!free(x,z,.6)||dist(x,z)<5)continue;const e=OPENW.spawnKind(kind||(k===2?'runner':'zombie'),[x,z],lvl);S.wave=OPENW.distAt(pos.x,pos.z).dg;e.cd=Math.max(e.cd,1.2);q.foes.push(e);k++}if(k)SFX.growl();return k}
const reward=(r,title)=>{const got=[];if(r.coins){coins(r.coins);got.push(r.coins+' монет')}for(const k of['core','soul','steel','part','bone','wire','venom','heart'])if(r[k]){CRAFT.give(k,r[k]);got.push(CRAFT.name(k).toLowerCase()+' ×'+r[k])}say(`${title}: ${got.join(', ')}`,3200);SFX.coin();burst(a.set(pos.x,1.4,pos.z),34,0xc07aff,5,.1);save()};

// ---------- предметы на земле ----------
const orbs=[],orbG=new THREE.OctahedronGeometry(.22,0);
function orb(x,z,color){const g=new THREE.Group(),m=new THREE.Mesh(orbG,lit(color));m.position.y=.8;g.add(m);const l=glow(1.6,{color,opacity:.8});l.position.y=.8;g.add(l);const b=new THREE.Mesh(new THREE.CylinderGeometry(.1,.22,7,8,1,true),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.22,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,side:THREE.DoubleSide}));b.position.y=3.5;g.add(b);g.position.set(x,0,z);scene.add(g);const o={g,m,x,z};orbs.push(o);return o}
const unorb=o=>{scene.remove(o.g);o.g.traverse(x=>{if(x.isMesh){if(x.geometry!==orbG)x.geometry.dispose();x.material.dispose()}});const i=orbs.indexOf(o);if(i>=0)orbs.splice(i,1)};

// ---------- незнакомцы ----------
const WHO=[
 {id:'noshadow',n:'Человек без тени',c:0x60c8ff,
  ask:['Видишь? У меня её нет. Она ушла с ними.','Убей четверых — но только клинком. Выстрелишь — она не вернётся.'],
  start(q){q.n=0;q.t=90;if(!WPN[S.w].melee)setWeapon(meta.own.katana?'katana':'knife');send(q,pos.x,pos.z,4)},
  tick(q,dt){if(q.shot)return false;q.t-=dt;if(q.foes.filter(e=>foes.includes(e)||window.HELD?.has(e)).length<2&&q.n<4)send(q,pos.x,pos.z,2);if(q.n>=4)return true;return q.t<=0?false:`Только клинком: ${q.n} из 4 · ${Math.ceil(q.t)} с`},
  kill(q,e,o){if(o.melee)q.n++},rw:{soul:1,coins:80},end:'Вот она. Смотри, какая холодная…'},
 {id:'lantern',n:'Девочка с фонарём',c:0xffd060,
  ask:['Мой свет разбежался на три кусочка.','Принеси их, пока я помню, как они выглядят. Минута с половиной.'],
  start(q){q.t=95;q.list=[];for(let i=0;i<3;i++){const p=spot(14,34);if(p)q.list.push(orb(p[0],p[1],0xffd060))}q.need=q.list.length;send(q,pos.x,pos.z,2)},
  tick(q,dt){q.t-=dt;for(const o of[...q.list])if(dist(o.x,o.z)<1.4){q.list.splice(q.list.indexOf(o),1);unorb(o);SFX.pick();send(q,o.x,o.z,2)}if(!q.list.length&&q.need)return true;const o=q.list[0];if(o){q.x=o.x;q.z=o.z}return q.t<=0?false:`Огоньки: ${q.need-q.list.length} из ${q.need} · ${o?Math.round(dist(o.x,o.z)):0} м · ${Math.ceil(q.t)} с`},
  rw:{venom:2,soul:1},end:'Теперь не темно. Спасибо, дяденька… или тётенька.'},
 {id:'watch',n:'Часовщик',c:0x7affb0,
  ask:['Время здесь сломано. Чинится только тишиной.','Встань и не двигайся двенадцать секунд. Отбиваться можно — ходить нельзя.'],
  start(q){q.hold=0;q.t=60;q.px=pos.x;q.pz=pos.z;send(q,pos.x,pos.z,3)},
  tick(q,dt){q.t-=dt;if(Math.hypot(pos.x-q.px,pos.z-q.pz)>.35){q.px=pos.x;q.pz=pos.z;q.hold=0}else q.hold+=dt;if(q.hold>5&&!q.more){q.more=1;send(q,pos.x,pos.z,3,'runner')}if(q.hold>=12)return true;q.x=pos.x;q.z=pos.z;return q.t<=0?false:`Не двигайтесь: ${Math.ceil(12-q.hold)} с`},
  rw:{wire:2,steel:1},end:'Тик. Слышишь? Пошло.'},
 {id:'butcher',n:'Слепой мясник',c:0xff4050,
  ask:['Я не вижу, но слышу: ходит тут один, толстый. Сердце у него стучит громче всех.','Принеси мне тишину.'],
  start(q){const p=spot(16,30)||[pos.x+10,pos.z];const lvl=Math.max(1,OPENW.distAt(p[0],p[1]).dg),e=OPENW.spawnKind('brute',p,lvl);S.wave=OPENW.distAt(pos.x,pos.z).dg;e.hp=e.max=e.max*2.2;e.m.g.scale.multiplyScalar(1.35);e.wanted=1;q.boss=e;q.foes.push(e);q.t=150;SFX.growl()},
  tick(q,dt){q.t-=dt;const e=q.boss;if(!foes.includes(e))return e.hp<=0?true:false;q.x=e.m.g.position.x;q.z=e.m.g.position.z;if(Math.random()<dt*9)burst(a.set(q.x+rnd(.6,-.6),rnd(2.6,.4),q.z+rnd(.6,-.6)),1,0xff2030,1,.1);return q.t<=0?false:`Толстое сердце · ${Math.round(dist(q.x,q.z))} м · ${Math.ceil(q.t)} с`},
  rw:{heart:1,bone:3,coins:120},end:'Тихо… как хорошо.'},
 {id:'mirror',n:'Двойник',c:0xc07aff,
  ask:['Я — это ты, который не успел.','Продержись сорок секунд и не дай себя ни разу ударить. Покажи, что я мог.'],
  start(q){q.t=40;q.hp=S.hp;q.next=0;send(q,pos.x,pos.z,3)},
  tick(q,dt){if(S.hp<q.hp-.5)return false;q.hp=S.hp;q.t-=dt;if((q.next-=dt)<=0){q.next=8;send(q,pos.x,pos.z,2)}q.x=pos.x;q.z=pos.z;return q.t<=0?true:`Без единого удара: ${Math.ceil(q.t)} с`},
  rw:{soul:2},end:'Значит, мог.'},
 {id:'post',n:'Мёртвый почтальон',c:0xd8d0c0,
  ask:['Письмо. Адресат ждёт у жёлтого огня. Ждал. Может, ещё ждёт.','Беги. Чернила сохнут, и буквы исчезают.'],
  start(q){const p=spot(34,52)||spot(20,34);if(!p){q.fail=1;return}q.o=orb(p[0],p[1],0xffe090);q.x=p[0];q.z=p[1];q.t=Math.ceil(dist(p[0],p[1])/3.4)+9;send(q,(pos.x+p[0])/2,(pos.z+p[1])/2,3)},
  tick(q,dt){if(q.fail)return false;q.t-=dt;if(dist(q.x,q.z)<1.6)return true;return q.t<=0?false:`Письмо · ${Math.round(dist(q.x,q.z))} м · ${Math.ceil(q.t)} с`},
  rw:{core:1,wire:1,coins:100},end:'Доставлено. Теперь и я могу идти.'}];

// ---------- сама фигура ----------
let body=null,mask=null,halo=null,pill=null;
function figure(){if(body)return body;const h=makeHero(),kill=[];h.g.traverse(o=>{if(o.isSprite&&o!==h.fl)kill.push(o);else if(o.isMesh)o.material=mat(0x0a080e,.6)});for(const o of kill)o.parent?.remove(o);h.fl.visible=false;for(const k in h.models)h.models[k].visible=false;h.wp.visible=false;
 mask=[-1,1].map(s=>{const m=new THREE.Mesh(ball,lit(0xffffff));m.position.set(s*.062,.05,.172);m.scale.set(.03,.014,.012);m.userData.noflash=true;h.head.add(m);return m});
 halo=glow(2.4,{color:0xffffff,opacity:.3});halo.position.y=1.2;h.g.add(halo);
 pill=new THREE.Mesh(new THREE.CylinderGeometry(.3,.55,14,10,1,true),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.14,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,side:THREE.DoubleSide}));pill.position.y=7;pill.userData.noflash=true;h.g.add(pill);
 body=h;h.g.visible=false;scene.add(h.g);return h}
const M_={npc:null,q:null,wait:14,bag:[],gold:null,star:null,eventT:rnd(90,60),barT:0};
function appear(id){const w=id?WHO.find(x=>x.id===id):null;if(!w&&!M_.bag.length)M_.bag=[...WHO].sort(()=>Math.random()-.5);const p=spot(12,24);if(!p)return false;const who=w||M_.bag.pop(),h=figure();
 h.g.position.set(p[0],0,p[1]);h.g.visible=true;for(const m of mask)m.material.color.setHex(who.c);halo.material.color.setHex(who.c);pill.material.color.setHex(who.c);M_.npc={who,x:p[0],z:p[1],t:120};say('Кто-то смотрит на вас… (фиолетовый ромб на карте)',2600);return true}
function leave(){if(body){if(body.g.visible)burst(a.copy(body.g.position).setY(1.2),30,0x0a080e,4,.16);body.g.visible=false}M_.npc=null}

// ---------- окно разговора ----------
const css=document.createElement('style');css.textContent=`
#mtalk{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 14px);translate:-50% 0;z-index:42;max-height:86vh;overflow:auto;width:min(92vw,520px);background:#0c0812f4;border:1px solid #8a5aff;border-radius:14px;padding:12px 14px;color:#e8e0ff;box-shadow:0 0 0 200vmax #000a;font-size:14px;line-height:1.35}
#mtalk[hidden],#mask_[hidden],#mbar[hidden],body.duel #mask_{display:none}#mtalk b{display:block;font-size:15px;margin-bottom:4px}#mtalk p{margin:0 0 6px}#mtalk em{font-style:normal;color:#ffd66a;font-weight:800;font-size:12px}
#mtalk div{display:flex;gap:8px;margin-top:8px}#mtalk button{flex:1;min-height:42px;border:0;border-radius:10px;font:inherit;font-weight:800;background:#ffffff1c;color:#fff}#mtalk button.go{background:#6a38e0}
#mask_{position:absolute;left:50%;translate:-50% 0;bottom:calc(env(safe-area-inset-bottom,0px) + 62px);min-height:44px;padding:0 20px;border:0;border-radius:99px;background:#3a1c80ee;box-shadow:inset 0 0 0 1px #b08aff;color:#fff;font:inherit;font-weight:800;font-size:14px}
#mbar{position:fixed;left:44%;text-overflow:ellipsis;translate:-50% 0;top:calc(env(safe-area-inset-top,0px) + 136px);z-index:4;pointer-events:none;padding:4px 12px;border-radius:9px;background:#180a2ae0;border:1px solid #8a5aff99;color:#e8dcff;font-weight:800;font-size:12px;white-space:nowrap;max-width:36vw;overflow:hidden}`;document.head.append(css);
const el=(t,id,par)=>{const e=document.createElement(t);if(id)e.id=id;par.append(e);return e};
const talk=el('div','mtalk',document.body);talk.hidden=true;
const ask=el('button','mask_',$('hud'));ask.hidden=true;ask.textContent='Заговорить';
const bar=el('div','mbar',document.body);bar.hidden=true;
function dialog(){const n=M_.npc;if(!n)return;const w=n.who,r=w.rw,names={coins:'монет',core:'ядро мутанта',soul:'осколок души',steel:'чёрная сталь',part:'детали'};setMode('pause');
 talk.innerHTML=`<b>${w.n}</b>${w.ask.map(t=>`<p>${t}</p>`).join('')}<em>Награда: ${Object.entries(r).map(([k,v])=>k==='coins'?v+' монет':(names[k]||CRAFT.name(k).toLowerCase())+' ×'+v).join(', ')}</em><div><button class="go">Согласиться</button><button>Уйти</button></div>`;talk.hidden=false;
 const[yes,no]=talk.querySelectorAll('button');yes.onclick=()=>{talk.hidden=true;setMode('play');accept()};no.onclick=()=>{talk.hidden=true;setMode('play');leave();M_.wait=45}}
ask.addEventListener('pointerdown',v=>{v.preventDefault();if(!editing&&S.mode==='play')dialog()});
function accept(){const w=M_.npc.who,n=M_.npc;M_.q={w,foes:[],x:n.x,z:n.z,npc:{x:n.x,z:n.z}};leave();SFX.gong();w.start(M_.q)}
function over(ok){const q=M_.q;if(!q)return;M_.q=null;M_.wait=rnd(120,75);bar.hidden=true;for(const o of[...(q.list||[])])unorb(o);if(q.o)unorb(q.o);
 if(ok===true){reward(q.w.rw,`«${q.w.end}»`)}else if(ok===false)say(`${q.w.n}: задание провалено`,2400)}

// ---------- случайности ----------
function gold(){const p=spot(14,26);if(!p)return false;const q={foes:[]},e=OPENW.spawnKind('runner',p,Math.max(1,OPENW.distAt(p[0],p[1]).dg));S.wave=OPENW.distAt(pos.x,pos.z).dg;e.hp=e.max=e.max*5;
 const g=glow(2.6,{color:0xffd020,opacity:.85});g.position.y=1.2;e.m.g.add(g);e.golden=1;M_.gold={e,g,t:26};say('Золотой заражённый убегает! Догоните — внутри ядро',2800);SFX.gong();return true}
function star(){const p=spot(14,30);if(!p)return false;const m=new THREE.Mesh(new THREE.IcosahedronGeometry(.6,0),lit(0xfff0a0));const l=glow(5,{color:0xff9040,opacity:.9});m.add(l);m.position.set(p[0]-14,30,p[1]-6);scene.add(m);M_.star={m,x:p[0],z:p[1],t:0,down:false,o:null,q:{foes:[]}};say('Что-то падает с неба!',2000);snd('sawtooth',900,120,1.6,.12,1);return true}
function eventTick(dt){const g=M_.gold;if(g&&!S.fin){const e=g.e,p=e.m.g.position;g.t-=dt;
  if(!foes.includes(e)){if(e.hp<=0){reward({core:1,bone:2,coins:150},'Золотой пойман')}e.m.g.remove(g.g);M_.gold=null}
  else if(g.t<=0||dist(p.x,p.z)>60){foes.splice(foes.indexOf(e),1);scene.remove(e.m.g);M_.gold=null;say('Золотой ушёл',1600)}
  else{const dx=p.x-pos.x,dz=p.z-pos.z,d=Math.hypot(dx,dz)||1;e.stun=Math.max(e.stun||0,.2);const nx=p.x+dx/d*4.6*dt,nz=p.z+dz/d*4.6*dt;if(free(nx,nz,.4)){p.x=nx;p.z=nz}else{const s=Math.sin(S.t*2)>0?1:-1;p.x+=-dz/d*s*4*dt;p.z+=dx/d*s*4*dt;collide(p,.4)}e.m.g.rotation.y=Math.atan2(dx,dz);e.m.anim(e,dt,4.6);if(Math.random()<dt*14)burst(a.set(p.x,1,p.z),2,0xffd020,2,.07)}}
 const s=M_.star;if(s){s.t+=dt;if(!s.down){const k=Math.min(1,s.t/2.2);s.m.position.set(s.x-14*(1-k),.6+30*(1-k*k),s.z-6*(1-k));s.m.rotation.x+=dt*7;burst(s.m.position,3,Math.random()<.5?0xff8020:0xffe080,2,.14);
    if(k>=1){s.down=true;s.t=0;scene.remove(s.m);s.m.geometry.dispose();explode(new V3(s.x,.4,s.z),5,70);shock(a.set(s.x,.15,s.z),0xff9040,9,.6,true);s.o=orb(s.x,s.z,0xff9040);send(s.q,s.x,s.z,4)}}
  else if(dist(s.x,s.z)<1.5){unorb(s.o);M_.star=null;reward(Math.random()<.5?{core:1,steel:1,wire:1}:{steel:1,soul:1,wire:2},'Упавшая звезда')}
  else if(s.t>60||dist(s.x,s.z)>70){unorb(s.o);M_.star=null}}}

const busy=()=>OPENW.def()?.on||OPENW.esc()||window.OWDROP?.state.on||window.OWEVENTS?.state.ev||S.domain>0||S.clash||S.fin||S.room||S.houseRoom||(S.by||0)>.5;
function tick(dt){if(window.XNET?.N.on)return; // по сети заданий нет: у напарника их не видно
 for(const o of orbs){o.m.rotation.y+=dt*2.4;o.m.position.y=.8+Math.sin(S.t*3+o.x)*.12}
 eventTick(dt);const q=M_.q,n=M_.npc;
 if(q){if(S.ow)S.ow.spawnT=Math.max(S.ow.spawnT,2);const t=q.w.tick(q,dt);if(S.mode!=='play'){over(false);return}
  if(t===true||t===false)over(t);else{if(window.OWEVENTS)OWEVENTS.state.wait=Math.max(OWEVENTS.state.wait,30);if((M_.barT-=dt)<=0){M_.barT=.15;bar.hidden=false;if(bar.textContent!==t)bar.textContent=t}}}
 else if(n){const h=body;n.t-=dt;h.g.rotation.y=Math.atan2(pos.x-n.x,pos.z-n.z);h.g.position.y=.12+Math.sin(S.t*1.7)*.08;heroAnim(h,dt,0,false,{...S,act:null,punch:null,dash:null,fin:null,w:'knife',air:0,ground:true,recoil:0,reloadT:0,dead:0,flinch:0,land:0});h.wp.visible=false;for(const k in h.models)h.models[k].visible=false;
  if(n.t<=0||dist(n.x,n.z)>75){leave();M_.wait=30}}
 else if((M_.wait-=dt)<=0&&!busy()){if(!appear())M_.wait=8}
 const near=!!M_.npc&&dist(M_.npc.x,M_.npc.z)<3.4&&!busy();if(ask.hidden===near)ask.hidden=!near;
 if(!M_.gold&&!M_.star&&!M_.q&&(M_.eventT-=dt)<=0){if(busy())M_.eventT=12;else{M_.eventT=rnd(170,110);(Math.random()<.5?gold:star)()||(M_.eventT=12)}}}
function reset(){over(null);leave();for(const o of[...orbs])unorb(o);if(M_.gold){M_.gold.e.m.g.remove(M_.gold.g);M_.gold=null}if(M_.star){scene.remove(M_.star.m);M_.star.m.geometry.dispose();M_.star=null}M_.wait=14;M_.eventT=rnd(90,60);talk.hidden=true;ask.hidden=true;bar.hidden=true}
const updPrev=update;update=function(dt){updPrev(dt);if(S.open&&S.mode==='play')tick(dt)};
const clearPrev=resetCombat;resetCombat=function(){clearPrev();reset()};
const dmgPrev=damage;damage=function(e,d,o={}){const was=e.hp;dmgPrev(e,d,o);const q=M_.q;if(q&&was>0&&e.hp<=0&&!e.k.fixed)q.w.kill?.(q,e,o)};
(window.FINKILL||[]).push((e,w)=>{const q=M_.q;if(q&&!e.k.fixed)q.w.kill?.(q,e,{melee:WPN[w]?.melee?w:undefined})});
const firePrev=fire;fire=function(t){const q=M_.q,c0=S.cool,gunned=!WPN[S.w].melee;firePrev(t);if(q&&q.w.id==='noshadow'&&gunned&&S.cool>c0)q.shot=1};
const modePrev=setMode;setMode=function(m){modePrev(m);if(m!=='play'){bar.hidden=true;ask.hidden=true}if(m!=='pause')talk.hidden=true;if(m==='over'){talk.hidden=true;over(null)}};
const X=OPENW.x,ovPrev=X.overlay;X.overlay=(x,P,k)=>{ovPrev?.(x,P,k);const t=M_.q||M_.npc||M_.star;if(t){const[a_,b_]=P(t.x,t.z);OPENW.diamond(x,a_,b_,11*k,'#b07aff')}};
window.MYSTERY={state:M_,WHO,appear,accept,dialog,gold,star,over,reset};
})();
