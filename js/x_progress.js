// Причина вернуться: подарок дня с серией, задания дня на виду, звания за накопленное. Всё по местной дате, без сети.
(()=>{
const GIFT=[30,40,50,70,90,120,200],ALL=150;
// новые виды заданий дня (сами задания и их выплата — в rpg.js)
DAILY.head=['Убить 10 заражённых в голову',10,80];
DAILY.smash=['Разбить 8 вещей в открытом мире',8,70];
// звания: счётчик в meta.rec, три ступени [сколько, монет]
const RANKS=[
 ['kills','Истребитель','Заражённых убито',[[300,100],[1000,200],[2500,400]]],
 ['head','Меткий глаз','Убито в голову',[[30,80],[150,180],[500,350]]],
 ['melee','Клинок','Убито клинком',[[50,80],[200,180],[600,350]]],
 ['smash','Разрушитель','Вещей разбито в городе',[[20,60],[100,150],[300,300]]],
 ['quest','Свой в городе','Заданий в открытом мире',[[3,100],[10,200],[20,400]]],
 ['wave','Долгая ночь','Лучшая волна выживания',[[10,100],[15,200],[20,400]]],
 ['chap','Путь до рассвета','Глав пройдено',[[3,100],[6,200],[9,400]]]];
const ROM=['I','II','III'];

const dayNo=()=>{const d=new Date();return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
const data=()=>{const g=meta.goals||(meta.goals={gift:0,streak:0,all:0,mix:0});g.got||(g.got={});return g};
const val=k=>meta.rec[k]||0;
// серия жива, только если подарок брали сегодня или вчера
const giftReady=()=>data().gift<dayNo();
const nextStreak=()=>{const g=data();return g.gift===dayNo()-1?g.streak+1:1};
const streakNow=()=>{const g=data();return g.gift>=dayNo()-1?g.streak:0};
const doneCount=()=>meta.daily.q.filter(q=>q.done).length;
const allReady=()=>doneCount()>=meta.daily.q.length&&data().all<dayNo();
const rankReady=r=>{const i=data().got[r[0]]||0;return i<3&&val(r[0])>=r[3][i][0]};
const claimable=()=>(giftReady()?1:0)+(allReady()?1:0)+RANKS.filter(rankReady).length;

// задания дня на сегодня; выбранные до загрузки этого файла и ещё не тронутые перевыбираем, чтобы попадали новые виды
function today_(){daily();const g=data();if(g.mix!==dayNo()){g.mix=dayNo();if(meta.daily.q.every(q=>!q.n&&!q.done)){meta.daily=null;daily()}}}
meta.rec.chap=Math.max(meta.rec.chap||0,store.open||0);
today_();

// ---------- плашка в бою ----------
const style=document.createElement('style');style.textContent=`
#m-goals{position:fixed;z-index:3;top:calc(env(safe-area-inset-top,0px) + 60px);right:calc(env(safe-area-inset-right,0px) + 12px);min-height:44px;width:auto;padding:5px 14px;border:0;background:linear-gradient(#3a2608,#160d04);box-shadow:inset 0 0 0 1px #ffc83d99,0 4px 12px #000a;color:#ffe2a0;font:inherit;font-weight:800;font-size:13px;line-height:1.2;text-transform:uppercase;text-align:right}
#m-goals small{display:block;font-size:10px;font-weight:500;color:#d9c8b0;text-transform:none}
#m-goals.has{box-shadow:inset 0 0 0 2px #ffc83d,0 0 16px #ffb02088}
#m-goals i{position:absolute;left:-7px;top:-7px;min-width:20px;height:20px;border-radius:10px;background:#e0142c;color:#fff;font-style:normal;font-size:12px;line-height:20px;text-align:center}
#pgoals{position:fixed;inset:0;z-index:40;background:#070203f8;display:flex;flex-direction:column;align-items:center;gap:8px;padding:calc(env(safe-area-inset-top,0px) + 10px) calc(env(safe-area-inset-right,0px) + 14px) calc(env(safe-area-inset-bottom,0px) + 24px) calc(env(safe-area-inset-left,0px) + 14px)}
#pgoals[hidden]{display:none}#pgoals h3{margin:0;font-style:italic;text-transform:uppercase;letter-spacing:.04em}
#pgoals .cols{flex:1 1 0;min-height:0;width:min(100%,800px);overflow:auto;touch-action:pan-y;overscroll-behavior:contain;display:grid;gap:12px;grid-template-columns:1fr;align-content:start}
@media(orientation:landscape){#pgoals .cols{grid-template-columns:1fr 1fr}}
#pgoals section{display:flex;flex-direction:column;gap:6px;text-align:left;min-width:0}
#pgoals h4{margin:4px 0 0;font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:#ff6a70}
#pgoals .r{display:flex;align-items:center;gap:8px;padding:7px 10px;background:#160c10;box-shadow:inset 0 0 0 1px #ffffff1c}
#pgoals .r>div{flex:1;min-width:0}#pgoals .r b{display:block;font-size:13.5px}#pgoals .r span{display:block;font-size:11.5px;color:#b9aaa4}
#pgoals .r u{display:block;height:4px;margin-top:4px;background:#0008;text-decoration:none}#pgoals .r u i{display:block;height:100%;background:#c8102a}
#pgoals .r.ok{background:#0e1c12}#pgoals .r.ok u i{background:#4ae07a}
#pgoals .r>em{font-style:normal;font-weight:800;font-size:13px;color:#ffc83d;white-space:nowrap}
#pgoals button{border:0;font:inherit;font-weight:800;color:#eee;background:#241418;box-shadow:inset 0 0 0 1px #ffffff2a;min-height:40px;padding:4px 14px}
#pgoals button.get{background:linear-gradient(#ffd050,#b47808);color:#180c00;box-shadow:0 0 12px #ffb02066}
#pgoals .days{display:flex;gap:4px}#pgoals .days div{flex:1;text-align:center;padding:5px 0;background:#160c10;box-shadow:inset 0 0 0 1px #ffffff1c;font-size:10px;color:#b9aaa4}
#pgoals .days b{display:block;font-size:13px;color:#ffc83d}#pgoals .days .was{background:#2a1c06}#pgoals .days .now{box-shadow:inset 0 0 0 2px #ffc83d;color:#fff}
#pgoals .x{flex:none;width:min(100%,340px)}
#pg-toast{position:fixed;left:50%;translate:-50% 0;top:calc(env(safe-area-inset-top,0px) + 64px);z-index:38;pointer-events:none;opacity:0;white-space:nowrap;max-width:94vw;padding:6px 18px;text-align:center;background:linear-gradient(90deg,#0000,#1c1002f2 15% 85%,#0000);color:#ffd66a;font-weight:800;font-size:14px}
#pg-toast small{display:block;font-size:11px;font-weight:500;color:#e8dccc}
#pg-over{color:#ffd66a;font-size:14px}`;document.head.append(style);
const el=(tag,cls,t)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(t!==undefined)e.textContent=t;return e};

const toast=el('div');toast.id='pg-toast';const tb=el('b'),ts=el('small');toast.append(tb,ts);document.body.append(toast);
const queue=[];let busy=false;
function note(a_,b_){queue.push([a_,b_]);if(!busy)pump()}
function pump(){const q=queue.shift();if(!q){busy=false;return}busy=true;tb.textContent=q[0];ts.textContent=q[1];
 toast.animate([{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.85},{opacity:0}],{duration:2600});SFX.coin();setTimeout(pump,2700)}

// сообщить, когда что-то стало можно забрать
function watch(fn){const before=RANKS.map(rankReady),all=allReady();fn();
 RANKS.forEach((r,i)=>{if(!before[i]&&rankReady(r))note(`Звание «${r[1]} ${ROM[data().got[r[0]]||0]}»`,'Награда ждёт в меню «Цели»')});
 if(!all&&allReady())note('Все задания дня выполнены',`+${ALL} монет ждут в меню «Цели»`)}
const trackPrev=track;track=function(id,n){watch(()=>trackPrev(id,n))};
const dmgPrev=damage;damage=function(e,d,o={}){
 if(o.crit&&o.dir&&!o.melee&&!o.summon&&!e.pgHead&&!e.k.fixed&&e.hp>0&&d>=e.hp){e.pgHead=1;track('head')}
 dmgPrev(e,d,o)};
const chapPrev=chapterDone;chapterDone=function(){watch(()=>meta.rec.chap=Math.max(meta.rec.chap||0,S.ch+1));chapPrev()};
// разбитое в открытом мире: дважды в секунду считаем новые обломки
let scan=0;
const updPrev=update;update=function(dt){updPrev(dt);if(S.mode!=='play'||!S.open||(scan-=dt)>0)return;scan=.5;
 const list=window.OWBREAK?.props;if(!list)return;let n=0;for(let i=0;i<list.length;i++){const o=list[i];if(o.dead&&!o.pg){o.pg=1;n++}}
 if(n){track('smash',n);save()}};

// ---------- окно целей ----------
const ov=el('div');ov.id='pgoals';ov.hidden=true;
const head=el('h3',0,'Цели'),cols=el('div','cols'),close=el('button','x','Назад');ov.append(head,cols,close);document.body.append(ov);
const btn=el('button');btn.id='m-goals';$('menu').append(btn);

function row(title,text,k,right,ok){const r=el('div',ok?'r ok':'r'),m=el('div');m.append(el('b',0,title),el('span',0,text));
 if(k!==null){const u=el('u'),i=el('i');i.style.width=Math.round(clamp(k,0,1)*100)+'%';u.append(i);m.append(u)}
 r.append(m,right);return r}
const pay=(t)=>el('em',0,t);
function claim(n,f){const b=el('button','get',`Забрать +${n}`);b.onclick=()=>{if(b.disabled)return;b.disabled=true;audio();if(f()){coins(n);save();SFX.coin();buzz(30)}draw();label()};return b}

function draw(){today_();const g=data(),d=dayNo();
 head.textContent=`Цели · монет: ${meta.coins}`;
 // подарок и серия
 const a_=el('section'),ready=giftReady(),n=ready?nextStreak():g.streak,at=(n-1)%GIFT.length;
 a_.append(el('h4',0,'Подарок за возвращение'));
 const days=el('div','days');GIFT.forEach((c,i)=>{const e=el('div',i<at||(i===at&&!ready)?(i===at?'was now':'was'):i===at?'now':'');e.append(el('b',0,String(c)),document.createTextNode('день '+(i+1)));days.append(e)});a_.append(days);
 a_.append(row(`Дней подряд: ${ready?n-1:n}`,ready?'Пропустите день — счёт начнётся заново':'Следующий подарок — завтра',null,
  ready?claim(GIFT[at],()=>{if(!giftReady())return false;g.streak=nextStreak();g.gift=dayNo();return true}):pay('Получено'),!ready));
 // задания дня
 const now=new Date(),left=Math.max(1,Math.round((new Date(now.getFullYear(),now.getMonth(),now.getDate()+1)-now)/6e4));
 a_.append(el('h4',0,`Задания дня · новые через ${left>=60?Math.floor(left/60)+' ч ':''}${left%60} мин`));
 for(const q of meta.daily.q){const[t,need,c]=DAILY[q.id],have=q.done?need:Math.min(q.n,need);a_.append(row(t,`${have} из ${need}`,have/need,pay(q.done?'✓ +'+c:'+'+c),q.done))}
 a_.append(row('Все три за день',`${doneCount()} из 3`,doneCount()/3,g.all>=d?pay('Получено'):allReady()?claim(ALL,()=>{if(!allReady())return false;g.all=dayNo();return true}):pay('+'+ALL),doneCount()>=3));
 // звания
 const b_=el('section');b_.append(el('h4',0,'Звания'));
 for(const r of [...RANKS].sort((x,y)=>rankReady(y)-rankReady(x))){const[id,name,what,tiers]=r,i=g.got[id]||0,t=tiers[Math.min(i,2)],v=Math.min(val(id),t[0]);
  b_.append(row(`${name} ${ROM[Math.min(i,2)]}`,i>=3?'Все ступени получены':`${what}: ${v} из ${t[0]}`,i>=3?1:v/t[0],
   i>=3?pay('✓'):rankReady(r)?claim(t[1],()=>{if((g.got[id]||0)!==i)return false;g.got[id]=i+1;return true}):pay('+'+t[1]),i>=3))}
 cols.replaceChildren(a_,b_)}

function label(){today_();const n=claimable(),s=streakNow(),done=doneCount();
 btn.replaceChildren(el('span',0,giftReady()?'Подарок дня':'Цели дня'),el('small',0,`задания ${done}/3${s?' · серия '+s+' дн.':''}`));
 if(n)btn.append(el('i',0,String(n)));btn.classList.toggle('has',n>0)}
btn.onclick=()=>{audio();SFX.click();draw();cols.scrollTop=0;ov.hidden=false};
close.onclick=()=>{ov.hidden=true;label()};

// после гибели — сколько осталось на сегодня
const over=el('p');over.id='pg-over';$('again').before(over);
const modePrev=setMode;setMode=function(m){if(m!=='menu')ov.hidden=true;modePrev(m);
 if(m==='over'){const q=meta.daily.q.filter(x=>!x.done)[0];over.textContent=q?`Задания дня ${doneCount()}/3 · ${DAILY[q.id][0].toLowerCase()}: ${q.n} из ${DAILY[q.id][1]}`:'Задания дня выполнены'}
 if(m==='menu')label()};
const menuPrev=menuScene;menuScene=function(){menuPrev();label()};
// возврат в приложение на следующий день
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.mode==='menu'){label();if(!ov.hidden)draw()}});
label();
window.GOALS={RANKS,GIFT,data,draw,label,claimable,dayNo,today:today_};
})();
