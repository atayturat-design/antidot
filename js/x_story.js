// Открытый мир: листки из дневника в комнатах и на крышах. Окно чтения, счётчик, награда за все.
// Прогресс — новое поле meta.diary={got:[номера],paid}. Листки одного вида выдаются по порядку, где бы их ни нашли.
(()=>{
const O=window.OPENW,R=window.OWROOMS;if(!O||!R)return;const X=O.x,FH=3;
// r — комната, k — крыша. Порядок в списке — порядок событий.
const P=[
 ['r','День третий','{H}, я вырываю листки из тетради и оставляю там, где мы ночуем. Не смейся.\nВчера сосед не мог вспомнить, как зовут его собаку. Собака сидела рядом и ждала.\nЕсли такое случится с кем-то из нас, второй пойдёт обратно по листкам. Буду писать только то, что точно было.'],
 ['r','День четвёртый','Нашли квартиру с открытой дверью. На плите кастрюля, в ванной чужие резинки для волос.\nТы сказал: ничего не трогаем, люди вернутся. Потом нашёл их печенье.\nЗаписываю для истории: сначала одно, потом всю пачку. Стоя, в темноте и очень виновато.'],
 ['k','День пятый, крыша','Отсюда видно полгорода, и ни одного окна.\nТы нашёл Большую Медведицу и двадцать минут доказывал, что это Малая. Я не спорила. Мне нравится, как ты споришь, когда не прав: размахиваешь руками и забываешь бояться.'],
 ['r','Про ленту','Она не волшебная. Купила в переходе, две по цене одной, вторую потеряла.\nНо в этой я сдала на права (с третьего раза), и в этой ты впервые ко мне подошёл. Так что пусть считается счастливой.\nТолько никому не говори, сколько она стоила.'],
 ['r','Фотография','Проверила рюкзак: фото на месте. То самое, где ты по пояс в озере вместе с лодкой, а я смеюсь.\nРыбак на мостках сначала нажал на кнопку и только потом протянул тебе весло. Правильный человек.\nДыру в лодке ты обещал заделать на той же неделе. Прошло два лета.'],
 ['r','Той зимой','Не спится. Вспоминала, как ты «болел гриппом». Три недели тебя держали в клинике и никого не пускали.\nВернулся тихий и спросил, где у нас чашки. Я показала. Ты сказал спасибо, как в гостях.\nЯ решила, что это после температуры. Надо было расспросить. Хорошо хоть к весне ты снова ставил чашки не туда.'],
 ['k','День восьмой, крыша','Крутила нашу старую рацию. Треск и ничего.\nТы сказал: выброси, тяжёлая. Я сказала: сам выброси.\nТы донёс её до крыши, поставил поровнее и накрыл своей курткой от росы. Вот и выбросил. Починю, когда будет чем.'],
 ['r','Официально','Ты храпишь. Негромко, с перерывами, и каждый перерыв я лежу и жду продолжения.\nВчера ждала долго и потрясла тебя за плечо. Ты вскочил: «Что, они?»\nНет. Просто мне было нужно, чтобы ты храпел.'],
 ['r','День одиннадцатый. Договор','По лестницам первым идёшь ты. Этикетки на банках первой читаю я.\nГоворить «всё будет хорошо» запрещено. Можно: «я проверил дверь», «вода есть», «ладно, командуй».\nПро дверь действует лучше всего. Я сразу засыпаю.'],
 ['k','День двенадцатый, крыша','Придумала: если разойдёмся, я оставляю свет в окне. Где буду, там и оставлю.\nТы сказал, что на свет придут все подряд. Значит, поставлю так, чтобы видно было только с дороги.\nКому надо, тот увидит.'],
 ['r','День пятнадцатый','Ты ушёл за водой на час, а вернулся через пять. Я успела тебя похоронить и два раза на тебя обидеться.\nПринёс воду, гречку и банку персиков, потому что у меня, оказывается, день рождения. Я забыла. Ты нет.\nЯ орала на тебя с открытой банкой в руках.'],
 ['k','Без числа','Напишу один раз и больше не буду.\nЯ боюсь не укуса. Я боюсь стоять напротив тебя и не понимать, кто это.\nЕсли так выйдет, не уговаривай меня долго. Расскажи что-нибудь смешное. Про лодку. Лодку я должна вспомнить.'],
 ['r','День восемнадцатый','Ты спишь сидя, спиной к двери. И во сне считаешь: «…пятнадцать, шестнадцать». На семнадцати замолкаешь.\nУтром спросила — не помнишь и говоришь, что я выдумала.\nЗаписано. Теперь не отвертишься.'],
 ['k','Последняя ночь в городе','Завтра уезжаем в лес, там есть домик. Листки остаются здесь. Идти по ним обратно не придётся, я уверена процентов на шестьдесят. Это много.\nТы полез смотреть машину и делаешь вид, что понимаешь в моторах. Я делаю вид, что верю.\nТак и доедем.'],
 ['f','Обратная сторона','Листки сходятся по линии отрыва. На обороте, крупно, через все сразу:\n«Если ты собрал это всё, а меня не помнишь — ничего страшного. Меня зовут {G}. Я много командую, чиню то, что проще выбросить, и люблю одного человека, который никак не заделает лодку.\nПозови меня на озеро. Я пойду, даже если не узнаю».']];
const N=P.length-1,FINAL=N,COINS=600;
const data=()=>meta.diary||(meta.diary={got:[]});
const got=i=>data().got.includes(i),count=()=>data().got.filter(i=>i<N).length;

// ---------- места: по комнате на каждый листок, разбросаны по городу ----------
let built=null,spots=[];
function layout(list){built=list;spots=[];const used=new Set();
 const free=list.filter(t=>!t.residents.length&&t.HD>=3);
 const spread=(pool)=>{let best=null,bd=-1;for(const t of pool){if(used.has(t))continue;const d=spots.length?Math.min(...spots.map(s=>Math.hypot(s.t.x-t.x,s.t.z-t.z))):-Math.hypot(t.x,t.z-9)+999;if(d>bd){bd=d;best=t}}return best};
 const need={r:P.filter(p=>p[0]==='r').length,k:P.filter(p=>p[0]==='k').length},floors=[0,1,0,2,1,3,0,2,4];
 const add=(kind,t,f)=>{used.add(t);const[x,z]=R.W(t,t.HW>=6?.9:0,t.HD-1.15);spots.push({kind,t,f,x,z})};
 // первый — рядом с площадью, чтобы находку заметили сразу
 for(let i=0;i<need.r;i++){const t=spread(free.filter(t=>!t.roof))||spread(free);if(t)add('r',t,Math.min(floors[i]||0,t.top))}
 for(let i=0;i<need.k;i++){const t=spread(free.filter(t=>t.roof));if(t)add('k',t,t.top)}
 // занятые места помнятся по номеру
 spots.forEach((s,n)=>s.n=n)}
const taken=s=>(data().at||[]).includes(s.n);
const nextPage=kind=>P.findIndex((p,i)=>p[0]===kind&&!got(i));
const open_=s=>!taken(s)&&nextPage(s.kind)>=0;

// ---------- вещь в комнате (одна на всех: видна только там, где вы) ----------
const paper=new THREE.Group();{
 const sheet=new THREE.Mesh(new THREE.PlaneGeometry(.34,.44),new THREE.MeshBasicMaterial({color:0xfff0d0,side:THREE.DoubleSide,fog:false}));
 const line=new THREE.MeshBasicMaterial({color:0x7a3a3a,side:THREE.DoubleSide,fog:false});
 const q=new THREE.PlaneGeometry(.24,.02);for(let i=0;i<4;i++){const l=new THREE.Mesh(q,line);l.position.set(0,.12-i*.08,.004);sheet.add(l);l.userData.noflash=true}
 const halo=glow(1.3,{color:0xffc870,opacity:.5});sheet.userData.noflash=halo.userData.noflash=true;paper.add(sheet,halo)}
paper.visible=false;scene.add(paper);
let near=null,hinted=new Set;
function tick(){const list=R.list;if(!list.length)return;if(list!==built)layout(list);
 let show=null;near=null;
 for(const s of spots){const t=s.t;if(!open_(s))continue;
  if(t.inside){if(t.lvl===s.f){show=s;if(Math.hypot(pos.x-s.x,pos.z-s.z)<1.5&&Math.abs(pos.y-s.f*FH)<.9)near=s}}
  else if(!hinted.has(s.n)&&Math.abs(pos.x-s.x)<11&&Math.abs(pos.z-s.z)<11){hinted.add(s.n);say(`Где-то в этом доме листок из дневника${s.kind==='k'?' — на крыше':s.f?` — этаж ${s.f+1}`:''}`,2600)}}
 paper.visible=!!show;if(show){paper.position.set(show.x,show.f*FH+.85+Math.sin(S.t*2.2)*.07,show.z);paper.rotation.y=S.t*1.3}}
const updPrev=update;update=function(dt){updPrev(dt);if(S.open&&S.mode==='play')tick();else if(!S.open&&paper.visible){paper.visible=false;near=null}};

const ACT='Прочитать листок';
const actPrev=X.action,doPrev=X.doAction;
X.action=()=>near?ACT:actPrev?.()||'';
X.doAction=t=>{if(t===ACT){if(near)pick(near);return true}return doPrev?.(t)};

function pick(s){const i=nextPage(s.kind);if(i<0)return;const d=data();d.got.push(i);(d.at||(d.at=[])).push(s.n);near=null;paper.visible=false;
 if(count()>=N&&!d.paid){d.paid=1;d.got.push(FINAL);coins(COINS)}
 save();SFX.pick();read(i,'play',true)}

// ---------- окно ----------
const css=document.createElement('style');css.textContent=`
#diary{position:fixed;inset:0;z-index:45;display:flex;align-items:center;justify-content:center;background:#070405f2;padding:calc(env(safe-area-inset-top,0px) + 8px) calc(env(safe-area-inset-right,0px) + 10px) calc(env(safe-area-inset-bottom,0px) + 8px) calc(env(safe-area-inset-left,0px) + 10px)}
#diary[hidden]{display:none}
#diary .d-box{display:flex;flex-direction:column;gap:8px;width:min(600px,100%);max-height:100%;min-height:0}
#diary .d-head{display:flex;justify-content:space-between;align-items:baseline;gap:10px;color:#b9aaa4;font-size:13px}#diary .d-head b{color:#ffd66a;font-size:18px}
#diary .d-body{flex:0 1 auto;min-height:0;overflow:auto;touch-action:pan-y;-webkit-overflow-scrolling:touch;text-align:left}
#diary .d-paper{background:#e9dcc2;color:#2a1c18;border-radius:6px;padding:12px 18px;font:italic 16px/1.45 Rubik,sans-serif;white-space:pre-line;border-left:3px solid #8a2a34}
#diary .d-note{margin:8px 2px 0;color:#8dffb0;font-size:13px}
#diary .d-list{display:grid;gap:6px}
#diary button{min-height:44px;border-radius:9px;background:linear-gradient(#2a1d22,#140c0f);border:1px solid #ffffff38;color:#eadfd2;font-weight:800;padding:4px 12px;flex:none}
#diary .d-list button{display:flex;justify-content:space-between;align-items:center;gap:10px;text-align:left;font-weight:500}#diary .d-list button.no{color:#8d807c;border-style:dashed}#diary .d-list small{color:#b9aaa4}
#diary .d-b{display:flex;gap:8px;flex:none}#diary .d-b button{flex:1}#diary .d-b button.go{background:linear-gradient(#e8243a,#8c0214);border-color:#ff8a90}`;
document.head.append(css);
const el=(tag,cls,text,par)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;par?.append(e);return e};
const win=el('div','','',document.body);win.id='diary';win.hidden=true;
const box=el('div','d-box','',win),head=el('div','d-head','',box),title=el('b','','',head),counter=el('span','','',head),body=el('div','d-body','',box),bar=el('div','d-b','',box);
let back='play';
const button=(text,f,cls)=>{const b=el('button',cls,text,bar);b.onclick=()=>{SFX.click?.();f()};return b};
function show(){if(S.mode!=='owread')setMode('owread');win.hidden=false;body.textContent=bar.textContent='';body.scrollTop=0;counter.textContent=`Найдено ${count()} из ${N}`}
function close(){win.hidden=true;if(back==='pause')setMode('pause');else{S.mode='shop';setMode('play')}}
function read(i,from,fresh){back=from;show();title.textContent=P[i][1];el('div','d-paper',fill(P[i][2]),body);
 const reward=fresh&&count()>=N&&data().paid;
 if(reward&&i<FINAL){el('p','d-note',`Это был последний листок. +${COINS} монет`,body);button('Перевернуть',()=>read(FINAL,from),'go');return}
 button('Весь дневник',()=>journal(from));button(from==='pause'?'Назад':'Дальше',close,'go')}
function journal(from){back=from;show();title.textContent='Дневник';const list=el('div','d-list','',body);
 const hint={};let k={r:0,k:0};const left={r:[],k:[]};for(const s of spots)if(S.open&&!taken(s))left[s.kind].push(s);
 P.forEach((p,i)=>{if(i===FINAL&&!got(i))return;
  const b=el('button','','',list);if(got(i)){el('span','',p[1],b);el('small','',`лист ${i+1}`,b);b.onclick=()=>read(i,from);return}
  b.className='no';const s=left[p[0]][k[p[0]]++];el('span','',`Лист ${i+1} не найден`,b);
  if(!s){b.disabled=true;return}
  const d=O.distAt(s.x,s.z),locked=!O.unlocked(d);el('small','',`${d.n}, ${s.kind==='k'?'крыша':`этаж ${s.f+1}`}${locked?' · район закрыт':''}`,b);
  b.onclick=()=>{if(locked)return;const[x,z]=R.W(s.t,0,s.t.HD+1.2);O.data().way=[x,z];save();close();say('Метка на карте: дом с листком',1800)}});
 el('p','d-note',data().paid?'Все листки у вас.':`Нажмите на ненайденный, чтобы поставить метку. За все листки — ${COINS} монет и ещё одна страница.`,body);
 button('Назад',close,'go')}

const pauseBtn=el('button','opt');pauseBtn.id='o-diary';pauseBtn.hidden=true;$('stop').querySelector('.grid').append(pauseBtn);
pauseBtn.onclick=()=>{SFX.click?.();journal('pause')};
const modePrev=setMode;setMode=function(m){modePrev(m);if(m!=='owread')win.hidden=true;if(m==='pause'){pauseBtn.hidden=!(S.open||count());pauseBtn.textContent=`Дневник ${count()}/${N}`}};
addEventListener('keydown',e=>{if(S.mode==='owread'&&e.code==='Escape')close()});
window.OWDIARY={pages:P,get spots(){return spots},read,journal,layout:()=>layout(R.list),count,taken,pick,paper};
})();
