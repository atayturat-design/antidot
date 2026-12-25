// Экран загрузки при переходах: город, глава, перерождение, выживание, выход в меню.
(()=>{
const off=()=>navigator.webdriver&&!window.LOAD_TEST;
const TIPS=window.TIPS||['Подойдите к заражённому со спины — получится тихое добивание.','Пистолетом и винтовкой цельтесь в голову.','Патронов мало: берегите их и бейте ближним оружием.','Редкие материалы падают с боссов и после добиваний.','Незнакомцы в городе дают странные задания — и редкие награды.','У костра можно передохнуть: заражённые туда не заходят.'];
const el=document.createElement('div');el.id='loading';el.hidden=true;
const art=document.querySelector('#boot>svg')?.cloneNode(true);if(art)el.appendChild(art);
el.insertAdjacentHTML('beforeend','<h2></h2><div class="low"><div class="bar"><b></b></div><div class="go">Загрузка…</div><p></p></div>');
document.body.appendChild(el);
const css=document.createElement('style');css.textContent=`#loading{position:fixed;inset:0;z-index:2147483000;overflow:hidden;background:linear-gradient(#05030a,#2a0610 62%,#12030a);color:#f4e8ea;font:14px/1.4 Rubik,system-ui,sans-serif;text-align:center;touch-action:none;transition:opacity .3s}
#loading[hidden]{display:none}#loading.out{opacity:0;pointer-events:none}#loading>svg{position:absolute;inset:0;width:100%;height:100%}
#loading h2{position:absolute;left:0;right:0;top:14%;margin:0;font-size:clamp(28px,7vw,48px);font-weight:800;font-style:italic;letter-spacing:.08em;text-transform:uppercase;text-shadow:0 3px 18px #d01830}
#loading .low{position:absolute;left:0;right:0;bottom:0;padding:26px 16px calc(env(safe-area-inset-bottom,0px) + 14px);background:linear-gradient(#0000,#05020aee 45%)}
#loading .bar{width:min(70vw,360px);height:6px;margin:0 auto 8px;border-radius:3px;background:#ffffff20;overflow:hidden}#loading .bar b{display:block;height:100%;transform-origin:left;background:linear-gradient(90deg,#8a0818,#ff3348);animation:ld-bar 1.1s ease-out forwards}@keyframes ld-bar{from{transform:scaleX(.05)}to{transform:scaleX(1)}}
#loading .go{font-weight:800;font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:#c8a8b0}#loading p{margin:10px auto 0;max-width:520px;min-height:40px;font-size:13px;color:#e8dce0}#loading p b{color:#ffd66a;margin-right:6px;text-transform:uppercase;font-size:11px;letter-spacing:.14em}`;
document.head.appendChild(css);
const h=el.querySelector('h2'),p=el.querySelector('p');let on=false,timer=0,n=Math.random()*TIPS.length|0;
function hide(){on=false;el.classList.add('out');timer=setTimeout(()=>{el.hidden=true},320)}
// show: если экран уже висит, только ждём его конца
function show(title){if(off()||on)return;on=true;clearTimeout(timer);h.textContent=title;p.innerHTML='<b>Совет</b>';p.append(TIPS[n++%TIPS.length]);
 if(art){const tall=innerHeight>innerWidth;art.setAttribute('viewBox',tall?'110 0 600 400':'0 0 844 400');art.setAttribute('preserveAspectRatio',tall?'xMidYMax meet':'xMidYMax slice')}
 el.classList.remove('out');el.hidden=false;const b=el.querySelector('.bar b');b.style.animation='none';void b.offsetWidth;b.style.animation='';timer=setTimeout(hide,window.PRELOADED?450:1200)}
window.LOADING={show,get on(){return on}};
// пока идёт загрузка, игра стоит: никто не нападёт за картинкой
const updPrev=update;update=function(dt){if(!on)updPrev(dt)};
// кнопки: сначала рисуем экран, потом строим уровень, чтобы телефон не замирал на старой картинке
const NAMES={play:'Новая история',cont:'Загрузка','o-city':'Выходим в город','over-city':'Выходим в город','cr-city':'Выходим в город',again:'Возрождение','o-redo':'Возрождение','m-surv':'Выживание',tomenu:'Меню',tomenu2:'Меню',tomenu3:'Меню'};
let replay=false;
document.addEventListener('click',e=>{if(replay||off())return;const b=e.target.closest?.('button');if(!b||b.disabled)return;const t=NAMES[b.id]||(b.closest('#chl')&&'Загрузка главы');if(!t)return;
 e.stopPropagation();e.preventDefault();if(on)return;audio();show(t);
 requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(()=>{replay=true;try{b.click()}finally{replay=false}},30)))},true);
// переходы не с кнопок: ворота, следующая глава, онлайн
const chPrev=chapter;chapter=function(...a){show('Загрузка главы');return chPrev(...a)};
if(window.OPENW&&OPENW.start){const owPrev=OPENW.start;OPENW.start=function(...a){show('Город');return owPrev.apply(this,a)}}
})();
