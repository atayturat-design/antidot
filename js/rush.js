// Азарт боя: серии убийств, уклонение в последний миг, дары на выбор, особо опасные заражённые, кровавая луна.
(()=>{
const V=(x=0,y=0,z=0)=>new V3(x,y,z),basic=(color,o={})=>new THREE.MeshBasicMaterial({color,fog:false,...o});
const style=document.createElement('style');style.textContent=`
#rdodge{position:fixed;inset:0;pointer-events:none;z-index:6;box-shadow:inset 0 0 90px 30px #9ad8ff;opacity:0}
#rdodge.on{animation:rdg .8s}@keyframes rdg{15%{opacity:.75}100%{opacity:0}}
#rgift{position:fixed;inset:0;z-index:41;display:flex;flex-direction:column;align-items:center;justify-content:safe center;gap:10px;padding:12px;background:#070203e8;overflow:auto}
#rgift[hidden]{display:none}#rgift h3{margin:0;font-style:italic;text-transform:uppercase;color:#ffc83d}#rgift small{opacity:.7}
#rgift>div{display:flex;gap:10px;width:min(100%,720px);justify-content:center}
#rgift button{flex:1;max-width:220px;min-height:112px;display:flex;flex-direction:column;justify-content:center;gap:8px;padding:10px;border:0;background:linear-gradient(#2a1608,#120806);box-shadow:inset 0 0 0 2px #ffc83d88;color:#eee;font:inherit}
#rgift button b{font-size:16px;text-transform:uppercase;color:#ffc83d}#rgift button span{font-size:12px;line-height:1.35}
#rmoon{position:absolute;left:50%;top:calc(148px + env(safe-area-inset-top,0px));translate:-50% 0;font-size:12px;font-weight:800;letter-spacing:.2em;text-transform:uppercase;color:#ff5060;text-shadow:0 0 10px #f00;pointer-events:none;white-space:nowrap}
@media(orientation:portrait){#rgift>div{flex-direction:column;align-items:center}#rgift button{width:100%;max-width:340px;min-height:84px;flex:none}}`;
document.head.append(style);
const el=(tag,id,par,html='')=>{const e=document.createElement(tag);e.id=id;e.innerHTML=html;par.append(e);return e};
const flashE=el('div','rdodge',document.body),gift=el('div','rgift',document.body,'<h3>Дар ночи</h3><small>Выберите один. Действует до конца главы</small><div></div>'),moonE=el('div','rmoon',$('hud'));
gift.hidden=moonE.hidden=true;

// ---------- состояние забега ----------
let R;
const reset=()=>{R={n:0,t:0,best:0,kills:0,next:10,step:10,got:{},pending:false,jumpAt:-9,dodgeAt:-9,moon:0,moonIn:rnd(110,70),second:false};gift.hidden=moonE.hidden=true};
reset();
const lvl=k=>R.got[k]||0;

// ---------- дары ----------
const GIFTS={
 power:{n:'Ярость',d:'Весь ваш урон +12%',max:4},
 leech:{n:'Жажда',d:'Каждое убийство возвращает 2% здоровья',max:3},
 haste:{n:'Быстрые руки',d:'Способности перезаряжаются на 12% быстрее',max:3},
 meter:{n:'Бездонность',d:'Шкала территории копится заметно быстрее',max:3},
 greed:{n:'Жадность',d:'+2 монеты за каждое убийство',max:3},
 boom:{n:'Цепная смерть',d:'Убитые могут взорваться и задеть соседей',max:3},
 skin:{n:'Толстая кожа',d:'Получаемый урон −8%',max:3},
 ammo:{n:'Подсумок',d:'+2 магазина к пистолету и граната',max:9,now(){meta.res.pistol=(meta.res.pistol||0)+16;meta.gren=(meta.gren||0)+1}},
 heal:{n:'Второе утро',d:'Здоровье восстанавливается полностью',max:9,now(){S.hp=st.max}},
 second:{n:'Не сегодня',d:'Один раз вместо смерти останетесь на ногах',max:1,now(){R.second=true}}};
const box=gift.children[2];
function offer(){const pool=Object.keys(GIFTS).filter(k=>lvl(k)<GIFTS[k].max);const pick=[];while(pick.length<3&&pool.length)pick.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
 box.replaceChildren(...pick.map(k=>{const b=document.createElement('button');b.innerHTML='<b></b><span></span>';b.children[0].textContent=GIFTS[k].n+(lvl(k)?' '+['I','II','III','IV','V'][lvl(k)]:'');b.children[1].textContent=GIFTS[k].d;b.onclick=()=>take(k);return b}));
 gift.hidden=false;gift.dataset.at=performance.now();input.fire=false;input.x=input.y=0;touches.clear();stickHome();SFX.gong()}
function take(k){if(performance.now()-gift.dataset.at<450)return;R.got[k]=lvl(k)+1;GIFTS[k].now?.();R.pending=false;gift.hidden=true;S.inv=Math.max(S.inv,1.2);SFX.heal();say(GIFTS[k].n,1200)}

// ---------- урон и убийства ----------
let inChain=false;
const dmgPrev=damage;damage=function(e,d,o={}){const was=e.hp;if(lvl('power')&&!o.summon)d*=1+.12*lvl('power');dmgPrev(e,d,o);
 if(!(was>0)||e.hp>0||e.k.fixed)return;kill(e)};
function kill(e){R.kills++;R.n++;R.t=4;R.best=Math.max(R.best,R.n);
 if(lvl('leech'))heal(st.max*.02*lvl('leech'));if(lvl('greed'))meta.coins+=2*lvl('greed');if(lvl('meter'))S.meter=Math.min(100,(S.meter||0)+1.6*lvl('meter'));
 if(e.elite){meta.coins+=15;num(center(e,V()),'+15','coin');if(e.elite==='boom')burstElite(e)}
 if(lvl('boom')&&!inChain&&Math.random()<.14*lvl('boom')){const p=e.m.g.position.clone();inChain=true;shock(V(p.x,.12,p.z),0xff7030,5,.35,true);burst(V(p.x,1,p.z),24,0xff5020,8,.12);SFX.boom();for(const o of[...foes])if(!o.k.fixed&&o.m.g.position.distanceTo(p)<3)damage(o,34);inChain=false}
 const M={5:['Серия!',10],10:['Резня!',25],15:['Мясорубка!',40],25:['Жатва ночи!',80],40:['Неудержимый!',150]}[R.n];
 if(M){meta.coins+=M[1];say(`${M[0]} +${M[1]} монет`,1500);S.meter=Math.min(100,(S.meter||0)+8);heal(st.max*.05);S.slow=Math.max(S.slow||0,.35);SFX.gong()}
  if(!window.NO_PICK&&R.kills>=R.next){R.next+=(R.step+=4);R.pending=true}}

// ---------- урон по герою: уклонение в последний миг ----------
const hurtPrev=hurt;hurt=function(d){if(S.mode!=='play')return;
 const late=Math.min(S.t-R.jumpAt,S.t-(S.dashAt??-9));
 if(late>=0&&late<.32&&S.t-R.dodgeAt>2.5){R.dodgeAt=S.t;S.inv=Math.max(S.inv,.7);dodge();return}
 d*=1-.08*lvl('skin');
 if(R.second&&S.inv<=0&&!(S.castT>0)&&S.hp<d*2.6){R.second=false;S.inv=2.5;S.hp=Math.max(S.hp,st.max*.4);screenBlood(3);shock(V(pos.x,.12,pos.z),0xffffff,9,.6,true);for(const e of foes)if(!e.k.big&&e.m.g.position.distanceTo(pos)<6)e.stun=2.5;say('Не сегодня!',1800);SFX.gong();return}
 const before=S.hp;hurtPrev(d);if(S.hp<before&&R.n){R.n=Math.floor(R.n/2)}};
function dodge(){say('В последний миг!',1100);S.slow=Math.max(S.slow||0,.9);S.meter=Math.min(100,(S.meter||0)+10);for(const k in S.cds)S.cds[k]*=.6;flashE.classList.remove('on');flashE.offsetWidth;flashE.classList.add('on');burst(V(pos.x,1,pos.z),20,0x9ad8ff,5,.09);shock(V(pos.x,.12,pos.z),0x9ad8ff,4,.4,true);SFX.slash();buzz(25)}

// ---------- особо опасные ----------
const ELITE={rage:{c:0xff3040,n:'бешеный'},armor:{c:0x60b0ff,n:'панцирный'},boom:{c:0xffa020,n:'гнилой'}};
function burstElite(e){const p=e.m.g.position.clone();delayed.push({t:.55,p});shock(V(p.x,.12,p.z),0xffa020,7,.55,true)}
const delayed=[];
const spawnPrev=spawn;spawn=function(kind,at){const e=spawnPrev(kind,at);
 if(window.NO_PICK||(S.ch===0&&!S.open&&!S.surv)||e.k.fixed||e.k.big||e.k.human||BOSS[e.kind])return e;
 if(Math.random()<(R.moon>0?.3:.07+.008*(S.surv?S.wave:S.ch))){const t=['rage','armor','boom'][Math.floor(Math.random()*3)];e.elite=t;
  if(t==='rage')e.sp*=1.35;if(t==='armor'){e.hp=e.max=e.max*2.2}
  const q=glow(2.2,{color:ELITE[t].c,opacity:.55});q.position.y=e.k.h;q.userData.noflash=1;e.m.g.add(q);const c=glow(.5,{color:ELITE[t].c});c.position.y=e.k.h*2+.35;c.userData.noflash=1;e.m.g.add(c)}
 return e};

// ---------- кровавая луна ----------
const moon=glow(26,{color:0xff1020,opacity:.85});moon.visible=false;scene.add(moon);
function moonOn(){R.moon=28;moonE.hidden=false;moon.visible=true;say('Кровавая луна взошла',2200);SFX.growl();SFX.gong();shock(V(pos.x,.12,pos.z),0xff1020,30,1,true)}
function moonOff(win){R.moon=0;R.moonIn=rnd(160,110);moon.visible=false;moonE.hidden=true;if(win){meta.coins+=60;say('Луна зашла. Выжившему +60 монет',2200)}}

// ---------- ход ----------
const updPrev=update;update=function(dt){
 if(R.pending&&S.mode==='play'&&!(S.castT>0)&&!S.fin&&!S.clash&&!DOMAIN.active()&&!DOMSHOW.cine){if(gift.hidden)offer();return}
 if(input.jump&&S.mode==='play')R.jumpAt=S.t;
 updPrev(dt);if(S.mode!=='play')return;
 if(R.t>0&&(R.t-=dt)<=0)R.n=0;
 // быстрые руки: перезарядка идёт быстрее
 if(lvl('haste'))for(const k in S.cds)if(S.cds[k]>0)S.cds[k]-=dt*.13*lvl('haste');
 for(const q of[...delayed])if((q.t-=dt)<=0){delayed.splice(delayed.indexOf(q),1);burst(V(q.p.x,1,q.p.z),40,0x6a8a10,9,.16);shock(V(q.p.x,.15,q.p.z),0xff7010,8,.4,true);SFX.boom();S.shake=Math.max(S.shake,.6);
  if(Math.hypot(pos.x-q.p.x,pos.z-q.p.z)<3.4)hurt(16);for(const o of[...foes])if(!o.k.fixed&&o.m.g.position.distanceTo(q.p)<3.4)damage(o,45)}
 if(!window.NO_PICK&&!DOMAIN.active()){if(R.moon>0){if((R.moon-=dt)<=0)moonOff(true);else{const t=`☾ кровавая луна ${Math.ceil(R.moon)}`;if(moonE.textContent!==t)moonE.textContent=t;
     if((R.extra=(R.extra||0)-dt)<0){R.extra=3.2;const near=foes.filter(e=>!e.k.fixed&&!e.k.big&&!e.k.human);if(near.length&&foes.length<12)spawn(near[Math.floor(Math.random()*near.length)].kind)}}}
   else if(S.ch>0||S.surv){if(foes.length>=2&&!foes.some(e=>e.k.big)&&(R.moonIn-=dt)<=0)moonOn()}}
 if(moon.visible)moon.position.set(pos.x-30,26,pos.z-48)};
const coinsDouble=()=>R.moon>0;
const killPrev=kill;kill=function(e){killPrev(e);if(coinsDouble())meta.coins+=4};

const chPrev=chapter;chapter=function(...q){moonOff();reset();return chPrev(...q)};
const survPrev=startSurvival;startSurvival=function(){moonOff();reset();return survPrev()};
const clearPrev=resetCombat;resetCombat=function(){delayed.length=0;R.n=R.t=0;R.pending=false;gift.hidden=true;if(R.moon>0)moonOff();clearPrev()};
const modePrev=setMode;setMode=function(m){modePrev(m);if(m!=='play')gift.hidden=true;if(m==='menu'){moonOff();reset()}};
window.RUSH={get R(){return R},offer,take,moonOn,GIFTS,spawnElite:spawn};
})();
