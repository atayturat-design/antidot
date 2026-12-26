// Накопления: монеты, магазин, сундук, рекорды, достижения, задания дня, выборы в сюжете, раскладка кнопок.
let meta;
const fresh=()=>({coins:0,own:{knife:1,pistol:1},w:'pistol',mag:{pistol:8},res:{pistol:16},gren:1,armor:0,lv:{},ab:{dash:1,pulse:1},abLv:{},wear:'base',wears:{base:1},skin:'steel',ach:{},rec:{},daily:null,sec:{},flags:{},layout:{}});
function initMeta(){meta={...fresh(),...(store.meta||{})};store.meta=meta;
 // сохранение, испорченное покупкой без цены (монеты стали NaN, после перезапуска null): возвращаем кошелёк
 if(!Number.isFinite(meta.coins))meta.coins=5000;S.w=meta.own[meta.w]?meta.w:'pistol';S.cds={};S.chainBF=0;S.dashAt=-9;heroGun(S.w);dress();daily()}
const coins=n=>{if(Number.isFinite(n))meta.coins=Math.max(0,meta.coins+n)};

const WEAR={base:['Чёрная куртка',0,0x08090b,0xd01f2c],ash:['Пепельный плащ',120,0x34343c,0xd01f2c],blood:['Алая куртка',150,0x4a070c,0xf5f0e6],dawn:['Куртка рассвета',200,0x8a4a14,0x7dffb0]};
const SKIN={steel:['Обычное оружие',0x050607,null],gold:['Золотое оружие',0xb8860b,'kills'],red:['Кровавое оружие',0x8a0a14,'flash5']};
function dress(){const w=WEAR[meta.wear]||WEAR.base;M.shirt.color.setHex(w[2]);M.band.color.setHex(w[3]);M.gun.color.setHex((SKIN[meta.skin]||SKIN.steel)[1])}

// ---- достижения, рекорды, задания дня ----
const ACH={first:['Первая кровь','Убить заражённого',r=>r.kills>=1,30],kills:['Сотня','Убить 100 заражённых — открывает золотое оружие',r=>r.kills>=100,120],flash1:['Молния','Первая чёрная молния',r=>r.flash>=1,60],flash5:['Мастер молнии','5 чёрных молний — открывает кровавое оружие',r=>r.flash>=5,150],boss:['Охотник','Победить 3 боссов',r=>r.boss>=3,150],secret:['Любопытство','Найти 5 тайников',r=>r.secret>=5,100],wave:['Выживший','Дойти до 8-й волны',r=>r.wave>=8,200]};
const DAILY={kills:['Убить 40 заражённых',40,80],flash:['Поймать 3 чёрные молнии',3,100],melee:['Убить 10 заражённых клинком',10,70],boss:['Победить босса',1,90],chest:['Открыть сундук',1,40],wave:['Дойти до 5-й волны выживания',5,100]};
const today=()=>{const d=new Date();return`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
function daily(){const d=today();if(meta.daily?.d===d)return;let h=0;for(const ch of d)h=(h*31+ch.charCodeAt(0))>>>0;const k=Object.keys(DAILY),q=[];for(let i=0;q.length<3;i++){const id=k[(h+i*5)%k.length];if(!q.some(x=>x.id===id))q.push({id,n:0})}meta.daily={d,q}}
function track(id,n=1){const r=meta.rec;if(id==='wave')r.wave=Math.max(r.wave||0,n);else r[id]=(r[id]||0)+n;daily();
 for(const q of meta.daily.q)if(q.id===id&&!q.done){const[t,need,pay]=DAILY[id];q.n=id==='wave'?Math.max(q.n,n):q.n+n;if(q.n>=need){q.done=true;coins(pay);say(`Задание дня выполнено: +${pay}`,1800)}}
 for(const k in ACH){if(meta.ach[k]||!ACH[k][2](r))continue;meta.ach[k]=1;coins(ACH[k][3]);say(`Достижение «${ACH[k][0]}» +${ACH[k][3]}`,2000)}}
const el=(tag,t,cls)=>{const e=document.createElement(tag);if(t!==undefined)e.textContent=t;if(cls)e.className=cls;return e};
function showRecords(){setMode('records');daily();const r=meta.rec,b=$('recb');b.replaceChildren();const sec=(h,rows)=>{b.append(el('h3',h));for(const[t,d,on]of rows){const row=el('div',undefined,on?'row2 on':'row2');row.append(el('b',t),el('span',d));b.append(row)}};
 sec('Задания на сегодня',meta.daily.q.map(q=>[DAILY[q.id][0],q.done?'Выполнено':`${Math.min(q.n,DAILY[q.id][1])} из ${DAILY[q.id][1]}, награда ${DAILY[q.id][2]}`,q.done]));
 sec('Рекорды',[['Заражённых убито',String(r.kills||0)],['Чёрных молний',`${r.flash||0}, подряд: ${r.chain||0}`],['Боссов побеждено',String(r.boss||0)],['Лучшая волна выживания',String(r.wave||0)]]);
 sec('Достижения',Object.entries(ACH).map(([k,a])=>[a[0],a[1],!!meta.ach[k]]))}

// ---- магазин ----
let shopTab='ammo',shopBack='menu',atTrader=false,chestMsg='';
function openShop(from,trader){shopBack=from;atTrader=trader;shopTab=trader?'ammo':'weapon';chestMsg='';setMode('shop');drawShop()}
function item(title,text,price,buy,state){const b=el('button');b.append(el('b',title),el('span',text),el('em',state||`${price} монет`));b.disabled=!!state||!(meta.coins>=price);b.onclick=()=>{if(!(meta.coins>=price))return;audio();coins(-price);buy();SFX.coin();dress();save();drawShop()};return b}
function drawShop(){const tabs=[['ammo','Припасы'],['weapon','Оружие'],['ab','Способности'],['wear','Защита и вид'],['chest','Сундук']];
 $('shopt').textContent=atTrader?'Старик у костра':'Магазин';$('purse').textContent=`Монет: ${meta.coins}`;
 $('tabs').replaceChildren(...tabs.map(([k,n])=>{const b=el('button',n,k===shopTab?'on':'');b.onclick=()=>{shopTab=k;chestMsg='';drawShop()};return b}));const L_=[];
 if(shopTab==='ammo'){if(!atTrader)L_.push(el('p','Патроны, гранаты и аптечки продаёт только старик у костра. Найдите его на карте.'));else{for(const k of owned()){const w=WPN[k];if(w.melee)continue;L_.push(item(`Патроны: ${w.n.toLowerCase()}`,`+${w.pack} шт. Сейчас ${(meta.mag[k]||0)+(meta.res[k]||0)}`,w.price,()=>meta.res[k]=(meta.res[k]||0)+w.pack))}L_.push(item('Граната',`+1. Сейчас ${meta.gren}`,25,()=>meta.gren++));L_.push(item('Перевязка',`Здоровье до полного. Сейчас ${Math.ceil(S.hp)}`,30,()=>S.hp=st.max,S.hp>=st.max?'Здоровы':''))}}
 if(shopTab==='weapon')for(const[k,w]of Object.entries(WPN)){if(!meta.own[k]){L_.push(item(w.n,w.melee?'Широкий взмах, рубит толпу':`Обойма ${w.mag}, патроны в подарок`,w.cost,()=>{meta.own[k]=1;if(w.mag){meta.mag[k]=w.mag;meta.res[k]=w.pack}setWeapon(k)}));continue}
  for(const[s,n,d]of[['D','урон','+20%'],['R',w.melee?'скорость':'скорострельность','+12%'],...(w.melee?[]:[['M','обойма','+25%']])]){const l=lv(k+s);L_.push(item(`${w.n}: ${n}`,`${d}. Уровень ${l} из 5`,60*(l+1),()=>meta.lv[k+s]=l+1,l>=5?'Максимум':''))}}
 if(shopTab==='ab')for(const[k,x]of Object.entries(AB)){if(k==='gren'||!x.cost)continue;if(!meta.ab[k])L_.push(item(x.n,x.d,x.cost,()=>meta.ab[k]=1));else L_.push(item(`${x.n}: новый вид`,`Сильнее, ярче, перезарядка короче. ${x.d}`,300,()=>meta.abLv[k]=2,meta.abLv[k]>1?'Улучшено':''))}
 if(shopTab==='wear'){const l=meta.armor;L_.push(item('Бронежилет',`Здоровье +25. Уровень ${l} из 4`,90*(l+1),()=>{meta.armor++;st=STAT();S.hp+=25},l>=4?'Максимум':''));
  for(const[k,w]of Object.entries(WEAR)){const have=meta.wears[k],b=item(w[0],have?'Куплено':'Одежда для героя',have?0:w[1],()=>{meta.wears[k]=1;meta.wear=k},meta.wear===k?'Надето':'');if(have&&meta.wear!==k)b.lastChild.textContent='Надеть';L_.push(b)}
  for(const[k,s]of Object.entries(SKIN)){const open=!s[2]||meta.ach[s[2]];L_.push(item(s[0],open?'Скин за достижение':`Откроется за достижение «${ACH[s[2]][0]}»`,0,()=>meta.skin=k,meta.skin===k?'Выбрано':open?'':'Закрыто'));if(open&&meta.skin!==k)L_[L_.length-1].lastChild.textContent='Выбрать'}}
 if(shopTab==='chest'){L_.push(el('p','Припасы, гранаты или редкая находка: новое оружие или способность. Шанс редкого — 1 из 8.'));L_.push(item('Открыть сундук','Что внутри, решает случай',90,openChest));if(chestMsg)L_.push(el('p',chestMsg,'win'))}
 $('goods').replaceChildren(...L_)}
function openChest(){const r=Math.random();track('chest');if(r<.125){const a=[...Object.keys(AB).filter(k=>AB[k].cost&&!meta.ab[k]),...Object.keys(WPN).filter(k=>WPN[k].cost&&!meta.own[k])];if(a.length){const k=a[Math.floor(rnd(a.length))];if(AB[k]){meta.ab[k]=1;chestMsg=`Редкая находка: способность «${AB[k].n}»!`}else{meta.own[k]=1;if(WPN[k].mag){meta.mag[k]=WPN[k].mag;meta.res[k]=WPN[k].pack}chestMsg=`Редкая находка: ${WPN[k].n.toLowerCase()}!`}SFX.pick();return}coins(300);chestMsg='Редкая находка: 300 монет!';return}
 if(r<.5){meta.res.pistol=(meta.res.pistol||0)+16;chestMsg='16 патронов для пистолета'}else if(r<.75){meta.gren+=2;chestMsg='2 гранаты'}else{const n=Math.round(rnd(160,40));coins(n);chestMsg=`${n} монет`}}

// ---- выборы между главами ----
const CHOICES=[
 ['Раненый у обочины просит пистолетные патроны. Обратно он не пойдёт.',['Отдать обойму','−8 патронов. Он это запомнит.',()=>{meta.res.pistol=Math.max(0,(meta.res.pistol||0)-8);meta.flags.kind=(meta.flags.kind||0)+1;meta.flags.helped=1}],['Пройти мимо','Патроны нужнее вам.',()=>meta.flags.helped=0]],
 ['По рации: «Скажи честно, я справлюсь?»',['Сказать правду','«Не знаю. Но я не остановлюсь».',()=>{meta.flags.truth=1;meta.flags.kind=(meta.flags.kind||0)+1}],['Соврать','«Всё под контролем».',()=>meta.flags.truth=0]],
 ['В запертом вагоне метро стучат. Живые или нет — не понять.',['Открыть вагон','Оттуда могут выйти и те и другие: +120 монет и волна.',()=>{meta.flags.train=1;meta.flags.kind=(meta.flags.kind||0)+1;coins(120)}],['Не рисковать','Идти дальше.',()=>meta.flags.train=0]],
 ['В кабинете главврача лежит папка профессора Зарубина: имена тех, кому он вколол вирус.',['Забрать папку','Люди должны узнать.',()=>{meta.flags.file=1;meta.flags.kind=(meta.flags.kind||0)+1}],['Сжечь','Лишний груз.',()=>meta.flags.file=0]],
 ['По рации Вера: «Двери изолятора заело. Откроете — я продержусь. Нет — не ждите меня».',['Открыть изолятор','Уйдут минуты, зато у Веры будет шанс.',()=>{meta.flags.vera=1;meta.flags.kind=(meta.flags.kind||0)+1}],['Идти за дозой','Рассвет не ждёт.',()=>meta.flags.vera=0]]];
function chapterChoice(i,next){const q=CHOICES[i];if(!q)return next();setMode('pick');$('pickt').textContent=`Глава «${CH[i].name}» пройдена`;$('pickp').textContent=fill(q[0]);$('cards').replaceChildren(...q.slice(1).map(([t,d,f])=>{const b=el('button');b.append(el('b',t),d);b.onclick=()=>{f();save();next()};return b}))}

// ---- раскладка кнопок ----
const MOVABLE=['fire','jump','swap',...['dash','pulse','chain','heal','shadow','domain','rage','gren'].map(k=>'ab-'+k)];
let editing=false;const way=()=>innerWidth<innerHeight?'p':'l';
function applyLayout(){const L_=meta.layout[way()]||{};for(const id of MOVABLE){const e=$(id),p=L_[id];e.style.left=p?p[0]*100+'%':'';e.style.top=p?p[1]*100+'%':'';e.style.right=e.style.bottom=p?'auto':''}}
function editLayout(on){editing=on;$('editbar').hidden=!on;$('hud').classList.toggle('edit',on);if(on){$('hud').hidden=false;$('stop').hidden=true;hudCombat();$('jump').hidden=false}else{for(const id of MOVABLE)if(id.startsWith('ab-')&&id!=='ab-gren'&&!meta.ab[id.slice(3)])$(id).hidden=true;setMode('pause')}}
for(const id of MOVABLE)addEventListener('pointerdown',e=>{if(!editing||!e.target.closest('#'+id))return;e.preventDefault();e.stopPropagation();const n=$(id),r=n.getBoundingClientRect(),dx=e.clientX-r.left,dy=e.clientY-r.top;
 const move=v=>{const x=clamp((v.clientX-dx)/innerWidth,0,1-r.width/innerWidth),y=clamp((v.clientY-dy)/innerHeight,0,1-r.height/innerHeight);(meta.layout[way()]??={})[id]=[x,y];applyLayout()};
 const up=()=>{removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);save()};addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up)},true);
