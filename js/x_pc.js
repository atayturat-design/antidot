// Компьютер (мышь и клавиатура): подписи клавиш на кнопках, колесо меняет оружие, Esc ставит паузу.
(()=>{
if(!matchMedia('(pointer:fine)').matches)return;
document.body.classList.add('pc');
// браузер по Esc только отпускает мышь и клавишу игре не отдаёт — паузу ставим сами
let locked=false;document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement)locked=true;else if(locked){locked=false;pause()}});
let last=0;addEventListener('wheel',e=>{if(S.mode!=='play'||!e.deltaY||performance.now()-last<200)return;last=performance.now();cycleWeapon()},{passive:true});
const KEYS={swap:'Q','ab-next':'X','ab-pulse':'E','ab-dash':'Shift','ab-domain':'F','ab-chain':'R','ab-heal':'1','ab-shadow':'2','ab-rage':'3','ab-gren':'G','ab-ten':'T','ab-art':'V',talk:'T',grab:'H',bag:'I',pause:'Esc'};
const css=document.createElement('style');
css.textContent='body.pc #hud kbd::after{content:attr(data-k)}body.pc #hud kbd{position:absolute;left:50%;top:5px;transform:translateX(-50%);z-index:5;padding:1px 6px;border-radius:5px;background:#000d;box-shadow:inset 0 0 0 1px #ffffff55;color:#fff;font:800 11px/15px Rubik,sans-serif;letter-spacing:0;text-transform:none;pointer-events:none}body.pc #hud #pause kbd,body.pc #hud #bag kbd,body.pc #hud #swap kbd,body.pc #hud #ab-next kbd{top:auto;bottom:0}body.pc #hud #swap kbd{left:14px;bottom:auto;top:4px}'+
 '#pckeys{max-width:520px;margin:8px auto 0;font-size:12.5px;line-height:1.7;color:#c9bcb6;text-align:center}';
document.head.append(css);
// буква рисуется через CSS: надпись кнопки игра читает (Торговать, Поговорить), менять её нельзя. Значок — отдельный элемент: не трогаем оформление самих кнопок; игра иногда переписывает надпись кнопки, тогда вешаем заново
function badges(){for(const id in KEYS){const b=document.getElementById(id);if(b&&!b.querySelector('kbd')){const k=document.createElement('kbd');k.dataset.k=KEYS[id];b.append(k)}}}
const hudPrev=hudCombat;hudCombat=function(){hudPrev();badges()};badges();
const help=document.createElement('p');help.id='pckeys';
help.textContent='WASD — идти · мышь — смотреть · левая кнопка — огонь · пробел — прыжок · Shift — рывок · Q или колесо — оружие · E — пульс · X — сменить способность · F — территория · T — тени и разговор · H — подобрать · I — рюкзак · Esc — пауза';
$('stop').append(help);
})();
