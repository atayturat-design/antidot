// Арена боссов: все боссы подряд, между боями дар. Побеждённые идут в рекорд.
(()=>{
const ORDER=['alpha','lynx','butcher','kai','driver','inga','chief','gromov','mark','boss','sablin','zarubin'];
let on=false,A=null;
const style=document.createElement('style');style.textContent=`#m-arena{width:min(100%,340px);flex:none;min-height:40px;font-weight:800;text-transform:uppercase;border:0;background:linear-gradient(90deg,#3a0610,#6a0c1c,#3a0610);color:#fff;box-shadow:inset 0 0 0 1px #ff405088}`;document.head.append(style);
const btn=document.createElement('button');btn.id='m-arena';btn.textContent='Арена боссов';document.querySelector('#menu .trio').before(btn);
btn.onclick=()=>{on=true;startSurvival()};
for(const id of['m-surv','play','cont','list'])document.getElementById(id)?.addEventListener('click',()=>{on=false},true);
const survPrev=startSurvival;startSurvival=function(){const r=survPrev();A=on?{i:0,wait:4,boss:null,t:0,done:false}:null;if(A){meta.res.pistol=Math.max(meta.res.pistol||0,48);meta.gren=Math.max(meta.gren||0,2);say('Арена боссов',2200)}return r};
const tickPrev=survivalTick;survivalTick=function(dt){if(!A)return tickPrev(dt);S.spawnT=99;S.waveT=99;if(A.done)return;A.t+=dt;
 const n=ORDER.length;
 if(!A.boss){A.wait-=dt;txt('task',A.wait>0?`Арена: босс ${A.i+1} из ${n} через ${Math.ceil(A.wait)}`:'');
  if(A.wait<=0){const k=ORDER[A.i];A.boss=spawn(k,[pos.x+Math.sin(S.yaw)*11,pos.z+Math.cos(S.yaw)*11]);collide(A.boss.m.g.position,A.boss.k.r);say(A.boss.k.name||BOSS[k].n,2200);SFX.gong();SFX.growl();S.shake=.8}return}
 txt('task',`Арена: босс ${A.i+1} из ${n}`);
 if(!foes.includes(A.boss)){A.boss=null;A.i++;A.wait=6;S.wave=A.i;meta.rec.arena=Math.max(meta.rec.arena||0,A.i);coins(60);S.hp=Math.min(st.max,S.hp+st.max*.5);meta.res.pistol=(meta.res.pistol||0)+16;S.bossDom=0;S.bossE=null;applyTheme('home');for(const e of[...foes])if(!e.k.fixed)damage(e,1e6,{});
  if(A.i>=n){A.done=true;coins(500);say('Арена пройдена! +500 монет',5000);txt('task','Арена пройдена')}else{say(`Повержен! Рекорд: ${meta.rec.arena}`,2000);RUSH.R.pending=!window.NO_PICK}save()}};
const menuPrev=menuScene;menuScene=function(){A=null;menuPrev();btn.textContent=meta.rec?.arena?`Арена боссов · рекорд ${meta.rec.arena}`:'Арена боссов'};
if(S.mode==='menu')btn.textContent=meta.rec?.arena?`Арена боссов · рекорд ${meta.rec.arena}`:'Арена боссов';
window.ARENA={get A(){return A},ORDER,start(){on=true;startSurvival()}};
})();
// выход босса: имя на весь экран
(()=>{
const style=document.createElement('style');style.textContent=`
#bintro{position:fixed;left:0;right:0;top:30%;z-index:10;pointer-events:none;text-align:center;padding:12px 0;background:linear-gradient(90deg,#0000,#000d 25%,#000d 75%,#0000);animation:bin 2.6s both}
#bintro small{display:block;font-size:11px;letter-spacing:.5em;color:var(--c);text-transform:uppercase}#bintro b{display:block;font-size:clamp(26px,8vw,48px);font-style:italic;text-transform:uppercase;text-shadow:0 0 22px var(--c),0 4px 0 #000}
@keyframes bin{0%{opacity:0;scale:1.5}12%{opacity:1;scale:1}80%{opacity:1}100%{opacity:0;scale:.96}}`;document.head.append(style);
let box=null;
const spawnPrev=spawn;spawn=function(kind,at){const e=spawnPrev(kind,at),B=BOSS[kind];if(B&&S.mode==='play'){box?.remove();const d=box=document.createElement('div');d.id='bintro';d.style.setProperty('--c',B.c);d.innerHTML='<small>Босс</small><b></b>';d.children[1].textContent=e.k.name||B.n;document.body.append(d);setTimeout(()=>d.remove(),2700);S.shake=Math.max(S.shake,.6);buzz([60,40,120])}return e};
const modePrev=setMode;setMode=function(m){if(m!=='play')box?.remove();modePrev(m)};
})();
