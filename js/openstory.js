// Сюжет внутри открытого мира: девять глав — главные задания со входами в локации.
// Сами главы идут как прежде; здесь — подход к ним по городу, возвращение после главы, меню и перенос прогресса.
(()=>{
const O=OPENW,X=O.x,N=()=>CH.length;
// d — район входа, at — вход; pre — что сделать в городе, прежде чем войти
const MAIN=X.main=[
 {d:'forest',at:[-106,-120],go:'Войдите в лес',hint:'Всё началось отсюда. Бензин где-то между деревьями.',pre:[]},
 {d:'avenue',at:[-109,-55.5],go:'Выйдите на блокпост у въезда',hint:'На площади должны знать, где здесь ловит рация.',pre:[
  {t:'talk',to:'step',lines:['Рация, говоришь? Мой приёмник ночью поймал женщину. Зовёт всех, кто слышит.','Сигнал идёт со стороны Въездного проспекта. Там блокпост и антенна. Оцепление сняли — некому стоять.']}]},
 {d:'hub',at:[13,-9.4],go:'Спуститесь в метро',hint:'До следующей точки только под землёй.',pre:[
  {t:'talk',to:'matvey',lines:['Поверху не пройдёте: дальше завалы и их там тьма.','Спускайтесь в метро у памятника. И смотрите в вагонах: я слышал там детский голос.']}]},
 {d:'hosp',at:[-50,-61],go:'Войдите в больницу',hint:'Нужен кто-то, кто знает больничные ходы.',pre:[
  {t:'talk',to:'marina',lines:['В главный корпус я не хожу. Там записи, которые лучше прочитать вам, чем мне.','Двери открою. Идите от крыльца, и не верьте тишине.']}]},
 {d:'bridgez',at:[115,-55.5],go:'Выйдите на мост',hint:'Мост держат люди с оружием. Крот должен знать про них.',pre:[
  {t:'talk',to:'krot',lines:['Мост? Там «Чистые». Стреляют без разговоров.','Сперва расчистите набережную, иначе они прижмут вас с двух сторон.']},
  {t:'kill',d:'bridgez',n:6,txt:'Расчистите подход к мосту'}]},
 {d:'labz',at:[106,-123.5],go:'Войдите в институт «Вектор»',hint:'Лаборатория за оцеплением. Тамаре известно, как туда дали свет.',pre:[
  {t:'talk',to:'tamara',lines:['«Вектор» жрёт электричества больше, чем весь район. Я это видела по щитам.','Кабель приведёт вас к воротам. Двор перед ними не пустой.']},
  {t:'kill',d:'labz',n:6,txt:'Расчистите двор института'}]},
 {d:'clinic',at:[110,-5.5],go:'Войдите в клинику',hint:'О клинике «Тишина» лучше спросить того, кто отпевал её пациентов.',pre:[
  {t:'talk',to:'ilya',lines:['Оттуда привозили закрытые гробы. Пятьдесят имён, и ни одного лица.','Архив в подвале клиники. Если там есть ваше имя — не читайте в одиночку.']}]},
 {d:'burnz',at:[106,55.5],go:'Идите в горящий квартал',hint:'Юсуп видит зарево из порта.',pre:[
  {t:'talk',to:'yusup',lines:['Квартал за рынком горит вторую ночь. Туда побежал человек с чемоданчиком.','Дорогу к нему придётся пробивать.']},
  {t:'kill',d:'burnz',n:5,txt:'Пробейтесь в горящий квартал'}]},
 {d:'home',at:[-106,126.5],go:'Идите домой',hint:'Доза у вас. Осталось успеть домой.',pre:[
  {t:'talk',to:'anna',lines:['Дорога на пригород открыта. Дети видели свет в одном окне.','Идите. И не останавливайтесь до самого крыльца.']}]}];
let entering=false;
// ---------- прогресс и перенос старых сохранений ----------
function story(){const o=O.data();let s=o.story;
 if(!s){s=o.story={ch:0,step:0,stage:0,fin:false,started:false,base:store.open||0};
  if(Object.keys(store.ends||{}).length){s.fin=s.started=true}
  else if(store.open||store.ch||store.step){s.ch=Math.min(N()-1,Math.max(store.open||0,store.ch||0));s.step=store.ch===s.ch?store.step||0:0;s.stage=s.step?99:0;s.started=true}}
 // прошли дальше в режиме по главам — подтягиваем
 else if(!s.fin&&(store.open||0)>Math.max(s.base,s.ch)){Object.assign(s,{ch:store.open,step:0,stage:0,base:store.open,started:true})}
 return s}
const cur_=()=>{const s=story();return s.fin?null:MAIN[s.ch]};
const preStep=()=>{const s=story(),m=cur_();return m&&s.stage<m.pre.length?m.pre[s.stage]:null};
const title=i=>`Глава ${i+1}. ${CH[i].name}`;
const stepText=()=>{const s=story(),p=preStep();if(!p)return`${MAIN[s.ch].go}${s.step?' (продолжить)':''}`;return p.t==='talk'?`Поговорите: ${O.NPC[p.to].n}`:`${p.txt} — ${s.n||0} из ${p.n}`};
function advance(){const s=story();s.stage++;s.n=0;SFX.pick();save();say(`${title(s.ch)}: ${stepText()}`,2600)}
X.progress=()=>{const s=story();return s.fin?99:s.ch};
X.goal=()=>{const m=cur_();if(!m)return null;const p=preStep(),d=p?.t==='kill'&&O.DIST[p.d];
 return{main:1,p:p?(p.t==='talk'?O.npcPos(p.to):[d.cx,d.cz]):m.at,txt:`★ ${CH[story().ch].name}: ${stepText()}`}};
X.main=()=>{const s=story();return cur_()?{t:title(s.ch),d:`${stepText()} · ${O.DIST[MAIN[s.ch].d].n}`}:null};
X.mark=id=>{const p=preStep();return p?.t==='talk'&&p.to===id};
X.menu=(id,show,leave)=>{if(!X.mark(id))return false;show(id,preStep().lines,[['Иду',()=>{leave();advance()},1]]);return true};
X.kill=d=>{const p=preStep();if(p?.t!=='kill'||p.d!==d)return;const s=story();s.n=(s.n||0)+1;if(s.n>=p.n)advance();else{say(`${p.txt}: ${s.n} из ${p.n}`,900);save()}};
X.quiet=at=>{const m=cur_();return!!m&&Math.hypot(m.at[0]-at[0],m.at[1]-at[1])<30};

// ---------- входы в локации ----------
let gates=[];
X.build=chunk=>{gates=[];const s=story();MAIN.forEach((m,i)=>{const d=O.DIST[m.d];if(!O.unlocked(d))return;const[x,z]=m.at,now=!s.fin&&i===s.ch;gates.push({i,x,z});
 chunk(d.x0,d.x1,d.z0,d.z1,g=>{if(m.d!=='hub'){for(const a of[-2.4,2.4]){if(!window.MAPS?.ow)box('wall',x+a,1.8,z,.5,3.6,.5);solid(x+a,z,.25,.25)}if(window.MAPS?.ow)MAPS.ow.gate(x,z,m.d);else box('metal',x,3.7,z,5.4,.3,.5)}
  O.sign(g,CH[i].name.toUpperCase(),x,m.d==='hub'?3.9:4.35,z+.05,4.6,0,now?'#ffe070':'#d8d0c8',now?'#7a0a18':'#26242a');O.lampL(x,3.2,z,now?4.5:2,now?0xff4050:0x8090a0,now?2:0)})})};
const gateNear=()=>gates.find(g=>Math.hypot(g.x-pos.x,g.z-pos.z)<3.4);
X.action=()=>{const g=gateNear(),s=story();if(!g)return'';if(!s.fin&&g.i===s.ch)return preStep()?'':`Войти: ${CH[g.i].name}`;return s.fin||g.i<s.ch?`Вспомнить: ${CH[g.i].name}`:''};
X.doAction=t=>{const g=gateNear();if(!g||!/^(Войти|Вспомнить):/.test(t))return false;enter(g.i,t[1]==='с');return true};
const dark=()=>{const e=$('black');e.style.transition='none';e.style.opacity=1;e.offsetWidth;e.style.transition='opacity .9s';e.style.opacity=0};
function enter(i,replay){const s=story(),step=replay?0:Math.min(s.step,CH[i].steps.length-1);
 if(!replay){s.started=true;save()}
 S.storyOw={i,replay};entering=true;try{chapter(i,{step,up:{...store.up}})}finally{entering=false}
 if(step)dark()}
// вернуться на улицы у района главы i
function back(i){const d=MAIN[i].d;if(d!=='hub')O.camps()[d]=1;O.data().camp=d;S.storyOw=null;save();O.start(d);dark()}

// ---------- ход главы ----------
const chPrev=chapter;chapter=function(...q){if(!entering)S.storyOw=null;if(!S.storyOw)document.body.classList.remove('owmode');return chPrev(...q)};
const stepPrev=startStep;startStep=function(i,again){stepPrev(i,again);if(!S.storyOw||S.surv)return;const s=story();if(!S.storyOw.replay&&S.ch===s.ch&&!s.fin){s.step=i;s.stage=99;save()}levelMap()};
const choicePrev=chapterChoice;chapterChoice=function(i,next){const w=S.storyOw;if(!w)return choicePrev(i,next);const s=O.data().story;
 if(s&&!w.replay&&i>=s.ch){s.ch=i+1;s.step=s.stage=s.n=0;s.base=Math.max(s.base,i+1);delete O.data().way;O.data().track='main';save()}
 choicePrev(i,()=>back(i))};
const credPrev=credits;credits=function(){const w=S.storyOw,s=O.data().story;credPrev();if(!w||!s)return;if(!w.replay){s.fin=true;s.step=s.stage=0;save()}walkBtn.hidden=false};

const btn=(par,before,text,id,f)=>{const b=document.createElement('button');b.id=id;b.className='opt';b.textContent=text;b.hidden=true;par.insertBefore(b,before);b.onclick=()=>{SFX.click();f()};return b};
const cityBtn=()=>{const i=S.storyOw?.i??0;S.cineHeld=false;back(i)};
const pauseBtn=btn($('stop'),$('tomenu'),'Выйти в город','o-city',cityBtn),overBtn=btn($('over'),$('tomenu3'),'Выйти в город','over-city',cityBtn);
const walkBtn=btn($('credits'),$('tomenu2'),'Гулять по городу','cr-city',()=>back(N()-1));
const modePrev=setMode;setMode=function(m){modePrev(m);const inCh=!!S.storyOw&&!S.surv;pauseBtn.hidden=!inCh;overBtn.hidden=!inCh;if(m!=='credits')walkBtn.hidden=true};

// ---------- мини-карта внутри главы ----------
let img=null,miniT=0;const MS=4;
function levelMap(){const c=document.createElement('canvas');c.width=(L.x*2+8)*MS;c.height=(L.z1-L.z0+8)*MS;const x=c.getContext('2d');x.fillStyle='#08090b';x.fillRect(0,0,c.width,c.height);x.fillStyle='#34343a';x.fillRect(4*MS,4*MS,L.x*2*MS,(L.z1-L.z0)*MS);
 x.fillStyle='#d8cfc4';for(const o of SOL){if(!(o.top>.85))continue;const a=(o.x+L.x+4)*MS,b=(o.z-L.z0+4)*MS;if(o.hx)x.fillRect(a-o.hx*MS,b-o.hz*MS,o.hx*2*MS,o.hz*2*MS);else{x.beginPath();x.arc(a,b,Math.max(2,o.r*MS),0,6.29);x.fill()}}
 img=c;document.body.classList.add('owmode')}
const mini=$('owmini'),dist=$('owdist');
function drawLevel(){const x=mini.getContext('2d'),W=216,R=30,k=W/(R*2),P=(a,b)=>[W/2+(a-pos.x)*k,W/2+(b-pos.z)*k];
 x.fillStyle='#08090b';x.fillRect(0,0,W,W);x.drawImage(img,(pos.x-R+L.x+4)*MS,(pos.z-R-L.z0+4)*MS,R*2*MS,R*2*MS,0,0,W,W);
 for(const e of foes){const p=e.m.g.position;if(e.m.ghost||p.distanceTo(pos)>R*1.4)continue;const[a,b]=P(p.x,p.z);O.dot(x,a,b,e.k.big||e.k.fixed?7:3.5,'#ff3b30')}
 for(const i of items){const[a,b]=P(i.x,i.z);O.diamond(x,a,b,9,'#ffe0a0')}
 if(trader.visible){const[a,b]=P(trader.position.x,trader.position.z);O.dot(x,a,b,6,'#8affb0')}
 const g=goalPos();let txt=CH[S.ch].name;
 if(g){let[a,b]=P(g[0],g[1]);const m=14;if(a<m||a>W-m||b<m||b>W-m){const dx=a-W/2,dy=b-W/2,q=(W/2-m)/Math.max(Math.abs(dx),Math.abs(dy));a=W/2+dx*q;b=W/2+dy*q}O.icon(x,a,b,'★','#ff4a5a',26);txt+=`\n${Math.round(Math.hypot(g[0]-pos.x,g[1]-pos.z))} м`}
 O.arrow(x,W/2,W/2,S.yaw,13);if(dist.textContent!==txt)dist.textContent=txt}
const fxPrev=fxTick;fxTick=function(dt){fxPrev(dt);if(!S.storyOw||S.surv||S.open||S.mode!=='play'||!img)return;if((miniT-=dt)<0){miniT=.12;drawLevel()}};
mini.addEventListener('pointerdown',()=>{if(S.storyOw&&!S.surv&&!S.open&&S.mode==='play'){setMode('map');drawMap()}});

// ---------- подсказки на улицах ----------
X.started=()=>{const s=story(),m=cur_();$('o-redo').textContent='Вернуться к костру';if(!m)return;const k=s.ch+':'+s.stage;if(s.told!==k){s.told=k;chat([['H',`${m.hint}`]]);save()}say(`${title(s.ch)} · ${stepText()}`,3000)};

const style=document.createElement('style');style.textContent='#o-city,#over-city,#cr-city{width:min(100%,720px);flex:none}@media(max-height:480px){#chapters{overflow:auto;gap:6px}#chapters h2{display:none}#chapters #chl{gap:6px}#chapters #chl button{min-height:36px;padding:6px 8px}}';document.head.append(style);

// ---------- меню ----------
function refresh(){const s=story(),go=s.started;$('cont').hidden=!go;$('cont').textContent=s.fin?'Вернуться в город':`Продолжить: ${CH[s.ch].name}`;$('play').textContent=go?'Начать заново':'Начать историю';$('play').classList.toggle('alt',go);$('list').hidden=false;$('list').textContent='По главам';$('m-open').style.display='none'}
const menuPrev=menuScene;menuScene=function(){S.storyOw=null;document.body.classList.remove('owmode');menuPrev();refresh()};
$('play').onclick=()=>{meta.flags={};const o=O.data();o.story={ch:0,step:0,stage:0,fin:false,started:true,base:store.open||0};o.track='main';delete o.way;delete o.camp;o.intro=1;save();enter(0,false)};
$('cont').onclick=()=>{const s=story(),o=O.data();for(let i=0;i<(s.fin?N():s.ch+1);i++)if(MAIN[i].d!=='hub')O.camps()[MAIN[i].d]=1;if(!o.camp)o.camp=s.fin?'hub':MAIN[s.ch].d;o.track='main';save();O.start(o.camp);dark()};
// прежний режим по главам — отдельным пунктом
const listPrev=$('list').onclick;$('list').onclick=()=>{listPrev();const add=(t,f)=>{const b=document.createElement('button');b.className='opt';b.textContent=t;b.onclick=f;return b};
 const top=[add('Начать по главам сначала',()=>{meta.flags={};chapter(0)})];if(store.ch||store.step)top.push(add(`Продолжить по главам: ${CH[store.ch]?.name}`,()=>chapter(store.ch,{step:store.step,up:{...store.up}})));$('chl').prepend(...top)};
if(S.mode==='menu')refresh();
Object.assign(O,{MAIN,story,enter,back,gates:()=>gates});
})();
