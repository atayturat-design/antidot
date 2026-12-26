// Компьютер (мышь и клавиатура): подписи клавиш на кнопках, колесо меняет оружие, Esc ставит паузу.
(()=>{
if(!matchMedia('(pointer:fine)').matches)return;
document.body.classList.add('pc');
// браузер по Esc только отпускает мышь и клавишу игре не отдаёт — паузу ставим сами
let locked=false,freed=false;let closedAt=0;document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement)locked=true;else if(locked){locked=false;if(freed){freed=false;return}if(cancel())closedAt=performance.now();else pause()}});
let last=0;addEventListener('wheel',e=>{if(S.mode!=='play'||!e.deltaY||performance.now()-last<200)return;last=performance.now();cycleWeapon()},{passive:true});

// ---- выбор цифрами: территория, тени, ветка знака ----
const shown=id=>{const e=document.getElementById(id);return e&&!e.hidden?e:null};
function cancel(){const t=shown('dpick')||shown('wheel');if(!t)return false;const x=[...t.querySelectorAll('button.x')].pop();if(!x)return false;
 if(t.id==='dpick')x.click();else press(x);return true}
const press=b=>b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));
// мечей больше десяти: 1–9, 0, дальше с Shift
const NUMS=['1','2','3','4','5','6','7','8','9','0','⇧1','⇧2','⇧3'];
function choices(){let t;
 if(t=shown('swpick'))return[...t.querySelectorAll('button')].map((b,i)=>[NUMS[i],b]);
 if(t=shown('rgift'))return[...t.querySelectorAll('button')].map((b,i)=>[String(i+1),b]);
 if(t=shown('dpick'))return[...t.querySelectorAll('button:not(.x):not(:disabled)')].map((b,i)=>[String(i+1),b]);
 if(t=shown('rit'))return[...t.querySelectorAll('.row button')].map((b,i)=>[String(i+1),b]);
 if(t=shown('wheel'))return[...[...t.querySelectorAll('.ring>button:not(.big)')].map((b,i)=>[String(i+1),b]),...[...t.querySelectorAll('.ring>button.big')].map(b=>['0',b]),
  ...[...t.querySelectorAll('.fu button')].map((b,i)=>['⇧'+(i+1),b])];
 return null}
// цифры над кнопками выбора; колесо теней перерисовывается, поэтому подписываем заново
function mark(){const l=choices();if(l)for(const[k,b]of l)if(b.dataset.num!==k)b.dataset.num=k}
new MutationObserver(mark).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});
const rit=document.getElementById('rit');
if(rit)new MutationObserver(()=>{if(!rit.hidden&&document.pointerLockElement){freed=true;document.exitPointerLock()}}).observe(rit,{attributes:true,attributeFilter:['hidden']});
let held=null;
// кнопки, до которых при захваченной мыши не дотянуться: у каждой своя клавиша
function hot(e){if(S.mode!=='play'||S.pick||e.repeat)return false;const c=e.code;
 if(c==='KeyC'){let best=null,bd=1e9;for(const b of document.querySelectorAll('.wtap')){if(!b.getClientRects().length)continue;const r=b.getBoundingClientRect(),d=Math.hypot(r.x+r.width/2-innerWidth/2,r.y+r.height/2-innerHeight/2);if(d<bd){bd=d;best=b}}if(!best)return false;press(best);return true}
 if(c==='KeyJ'&&shown('ab-relic')){useAb('relic');return true}
 if(c==='KeyK'&&shown('medq')){press(shown('medq'));return true}
 if(c==='KeyT'&&shown('mask_')&&$('talk').hidden){press(shown('mask_'));return true}
 if(c==='KeyL'&&shown('x2-btn')){if(document.pointerLockElement){freed=true;document.exitPointerLock()}shown('x2-btn').click();return true}
 return false}
addEventListener('keydown',e=>{const l=choices();
 // тот же Esc, что отпустил мышь и уже закрыл выбор, паузу не ставит
 if(e.code==='Escape'&&performance.now()-closedAt<400){e.stopImmediatePropagation();return}
 if(!l){if(hot(e)){e.stopImmediatePropagation();return}if(e.code==='Digit4'&&S.mode==='play'&&!e.repeat&&!S.pick)useAb('ten');return}
 if(e.code==='Escape'&&cancel()||e.code==='KeyF'&&shown('dpick')&&cancel()){e.stopImmediatePropagation();return}
 const m=/^(?:Digit|Numpad)([0-9])$/.exec(e.code);if(!m)return;e.stopImmediatePropagation();e.preventDefault();if(e.repeat)return;
 const hit=l.find(([k])=>k===(e.shiftKey?'⇧':'')+m[1]);if(!hit)return;const b=hit[1],wheel=shown('wheel');
 // мечи, дары и территории ждут щелчка, остальные — касания
 if(!wheel){if(b.closest('#dpick,#swpick,#rgift'))b.click();else press(b);return}
 const i=b.dataset.i,f=b.dataset.f,plain=!b.matches('.lock,.dead,.back');press(b);
 // Колосс призывается удержанием: держим, пока нажата клавиша
 if(i==='9')held=e.code;else if(plain&&!shown('wheel')&&(i!==undefined||f!==undefined))useAb('ten')},true);
addEventListener('keyup',e=>{if(e.code===held){held=null;dispatchEvent(new PointerEvent('pointerup'))}},true);

const KEYS={swap:'Q','ab-next':'X','ab-pulse':'E','ab-dash':'Shift','ab-domain':'F','ab-chain':'R','ab-heal':'1','ab-shadow':'2','ab-rage':'3','ab-gren':'G','ab-ten':'T','ab-art':'V',talk:'T',mask_:'T','ab-relic':'J',medq:'K','x2-btn':'L',grab:'H',bag:'I',pause:'Esc'};
const css=document.createElement('style');
css.textContent='body.pc [data-num]{position:relative}body.pc #wheel .ring>button[data-num]{position:absolute}body.pc [data-num]::before{content:attr(data-num);position:absolute;left:50%;top:2px;transform:translateX(-50%);z-index:6;padding:0 6px;border-radius:5px;background:#000d;box-shadow:inset 0 0 0 1px #ffd860;color:#ffd860;font:800 12px/16px Rubik,sans-serif;pointer-events:none}body.pc #dpick [data-num]::before,body.pc #wheel .fu [data-num]::before{left:auto;right:3px;top:-7px;transform:none}'+
 'body.pc .wtap::after{content:"C";display:block;font-size:10px;color:#ffd860}body.pc #x2-btn kbd::after,body.pc #hud kbd::after{content:attr(data-k)}body.pc #x2-btn kbd{margin-left:6px;color:#ffd860}body.pc #hud kbd{position:absolute;left:50%;top:5px;transform:translateX(-50%);z-index:5;padding:1px 6px;border-radius:5px;background:#000d;box-shadow:inset 0 0 0 1px #ffffff55;color:#fff;font:800 11px/15px Rubik,sans-serif;letter-spacing:0;text-transform:none;pointer-events:none}body.pc #hud #pause kbd,body.pc #hud #bag kbd,body.pc #hud #swap kbd,body.pc #hud #ab-next kbd{top:auto;bottom:0}body.pc #hud #swap kbd{left:14px;bottom:auto;top:4px}'+
 '#pckeys{max-width:520px;margin:8px auto 0;font-size:12.5px;line-height:1.7;color:#c9bcb6;text-align:center}';
document.head.append(css);
// буква рисуется через CSS: надпись кнопки игра читает (Торговать, Поговорить), менять её нельзя. Значок — отдельный элемент: не трогаем оформление самих кнопок; игра иногда переписывает надпись кнопки, тогда вешаем заново
function badges(){for(const id in KEYS){const b=document.getElementById(id);if(b&&!b.querySelector('kbd')){const k=document.createElement('kbd');k.dataset.k=KEYS[id];b.append(k)}}}
const hudPrev=hudCombat;hudCombat=function(){hudPrev();badges()};badges();
const help=document.createElement('p');help.id='pckeys';
help.textContent='WASD — идти · мышь — смотреть · левая кнопка — огонь · пробел — прыжок · Shift — рывок · Q или колесо — оружие · E — пульс · X — сменить способность · F — территория · T — тени и разговор · 4 — позвать тень · C — приём в территории · J — реликт · K — лечиться · M — карта · в выборе территории, теней, мечей и даров нажимайте цифры · H — подобрать · I — рюкзак · Esc — пауза';
$('stop').append(help);
})();
