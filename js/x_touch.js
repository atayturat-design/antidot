// iPhone: после клавиатуры или поворота страница остаётся сдвинутой, и касания попадают мимо кнопок. Возвращаем на место.
(()=>{
const typing=()=>document.activeElement?.tagName==='INPUT'&&document.activeElement.type!=='range';
function fix(){if(typing())return;const d=document.documentElement,b=document.body;if(scrollX||scrollY||d.scrollTop||b.scrollTop){scrollTo(0,0);d.scrollTop=b.scrollTop=0}}
const later=()=>{for(const t of[0,120,400,900])setTimeout(fix,t)};
for(const n of['focusout','orientationchange','pageshow','resize'])addEventListener(n,later);
document.addEventListener('visibilitychange',later);addEventListener('scroll',fix,{passive:true});
window.visualViewport?.addEventListener('resize',later);window.visualViewport?.addEventListener('scroll',fix);
// «Готово» на клавиатуре закрывает её
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&typing())document.activeElement.blur()});
// касание мимо поля ввода тоже убирает клавиатуру
document.addEventListener('pointerdown',e=>{if(typing()&&e.target.tagName!=='INPUT')document.activeElement.blur();fix()},true);
// после поворота iPhone не сразу отдаёт верные размеры экрана — пересчитываем ещё раз
addEventListener('orientationchange',()=>setTimeout(()=>dispatchEvent(new Event('resize')),900));
const css=document.createElement('style');css.textContent='html,body{position:fixed;left:0;top:0;width:100%;height:100%}';document.head.appendChild(css);
})();
