// Короткий инструктаж при первой игре и подсказка по материалу: что это и где искать.
(()=>{
const css=document.createElement('style');css.textContent=`
#tut,#matinfo{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:18px;background:#05030ad0;color:#eef;font:14px/1.45 Rubik,system-ui,sans-serif}
#tut[hidden],#matinfo[hidden]{display:none}
#tut>div,#matinfo>div{width:min(100%,400px);max-height:100%;overflow:auto;background:#141b28;border-radius:14px;box-shadow:inset 0 0 0 1px #ffffff2a,0 10px 30px #000c;padding:16px 18px}
#tut h3,#matinfo h3{margin:0 0 8px;font-size:17px;text-transform:uppercase;letter-spacing:.06em;color:#fff}
#tut p,#matinfo p{margin:0 0 9px;color:#c4d0e2}#tut p b,#matinfo p b{color:#ffd66a}
#tut button,#matinfo button{width:100%;min-height:46px;margin-top:6px;border:0;border-radius:10px;background:#c11830;color:#fff;font:inherit;font-weight:800;text-transform:uppercase}
#pinv x-c,#goods x-c{cursor:pointer;text-decoration:underline dotted #ffffff70;text-underline-offset:3px}#pinv div.it.mat{cursor:pointer}`;
document.head.append(css);
function box(id){const o=document.createElement('div');o.id=id;o.hidden=true;document.body.append(o);return o}
function fill(o,title,rows,btn,close){const d=document.createElement('div'),h=document.createElement('h3');h.textContent=title;d.append(h);
 for(const[k,t]of rows){const p=document.createElement('p'),b=document.createElement('b');b.textContent=k+'. ';p.append(b,t);d.append(p)}
 const x=document.createElement('button');x.textContent=btn;x.onclick=()=>{SFX.click();o.hidden=true;close?.()};d.append(x);o.replaceChildren(d);o.hidden=false}

// ---------- материалы ----------
const INFO={
 scrap:['Обломки железа. Нужны для патронов, брони и заточки.','Светящиеся кучи хлама, разбитые ящики и вещи, тайники в городе. Иногда падает с заражённых.'],
 cloth:['Куски ткани. Нужны для обликов и брони.','Кучи хлама, ящики и тайники в городе, изредка заражённые. Даётся за разведку районов.'],
 chem:['Реагенты. Нужны для патронов, гранат и яда.','Кучи хлама и тайники, изредка заражённые. Даётся за разведку районов. Можно выварить из тряпок в рюкзаке.'],
 part:['Мелкие механизмы. Нужны для оружия и микросхем.','Редкая находка в кучах и тайниках. Можно разобрать металлолом в рюкзаке.'],
 core:['Сердцевина мутации. Для особого оружия и Сердца Чистого.','Боссы дают всегда, крупные заражённые — часто.'],
 steel:['Самый крепкий металл. Для лучшего оружия и брони.','Очень редко в кучах хлама, с крупных заражённых и боссов. Есть у упавшей звезды и в заданиях незнакомцев.'],
 soul:['Осколок того, кем был заражённый.','Изредка после добивания и за задания незнакомцев.'],
 bone:['Окостеневшая кость. Для брони и тяжёлого оружия.','Громилы, пузатые и бронированные заражённые, иногда собаки и боссы.'],
 wire:['Плата от старой техники. Для брони и реликвий.','Разбитые машины и вещи в городе. Можно спаять из деталей и металлолома.'],
 venom:['Ядовитая слизь. Для клинков и некоторых обликов.','Плевуны и крикуны. Можно сцедить из химии и деталей.'],
 heart:['Самый редкий материал.','Боссы и крупные заражённые. Можно собрать из 3 ядер и 4 осколков души.']};
const info=box('matinfo');info.addEventListener('click',e=>{if(e.target===info)info.hidden=true});
const idOf=t=>{t=t.toLowerCase().replace(/^\+\d+\s*/,'');return Object.keys(INFO).find(k=>t.startsWith(CRAFT.name(k).toLowerCase()))};
addEventListener('click',e=>{const t=e.target.closest?.('#pinv x-c,#goods x-c,#pinv div.it');if(!t)return;
 const id=idOf((t.matches('x-c')?t:t.querySelector(':scope>b'))?.textContent||'');if(!id)return;
 e.stopPropagation();e.preventDefault();audio();SFX.click();fill(info,CRAFT.name(id),[['Что это',INFO[id][0]],['Где искать',INFO[id][1]]],'Понятно')},true);

// ---------- инструктаж ----------
const tut=box('tut');
const STEPS=[['Ходьба','левый палец — бежать, правый — крутить камеру.'],['Бой','«Огонь» — стрелять. В голову — насмерть. Подойдите со спины — тихое добивание.'],['Цель','идите на жёлтую метку, задание написано слева сверху.'],['Рюкзак','кнопка наверху: аптечки, крафт, облики. Нажмите на материал — узнаете, где его искать.']];
function show(){S.mode='tut';fill(tut,'Коротко перед боем',STEPS,'В бой',()=>{meta.tut=1;save();if(S.mode==='tut')S.mode='play'})}
window.HELP={show,info:INFO};
const updPrev=update;update=function(dt){updPrev(dt);if(S.mode==='play'&&!meta.tut&&tut.hidden&&!S.surv&&(!navigator.webdriver||window.TUT_TEST))show()};
const clearPrev=resetCombat;resetCombat=function(){tut.hidden=true;clearPrev()};
})();
