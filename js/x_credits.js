// «Авторы моделей»: тихая кнопка в меню и на паузе. Чтобы добавить свою запись из любого файла:
// (window.CREDITS=window.CREDITS||[]).push({n:'название',a:'автор',l:'лицензия',u:'ссылка',m:'что изменено'})
(()=>{
const list=window.CREDITS=window.CREDITS||[];
const oga=s=>'https://opengameart.org/content/'+s,BY='CC-BY 3.0',CUT='изменена: упрощена, перевешана на кости игры, перекрашена (кровь, грязь)',ADD=', добавлена одежда';
list.push(
 {n:'Troll Mauler',a:'piacenti',l:BY,u:oga('troll-mauler'),m:CUT+ADD},
 {n:'Skinny Troll',a:'piacenti',l:BY,u:oga('skinny-troll'),m:CUT+ADD},
 {n:'Thin Zombie [Awake Zombie Asset]',a:'Rosswet Mobile (dogchicken)',l:BY,u:oga('thin-zombie-awake-zombie-asset'),m:CUT+ADD},
 {n:'Night Demon',a:'Morgan Strauss (nubux)',l:BY,u:oga('night-demon'),m:CUT+ADD},
 {n:'Low Poly Giant Spider',a:'p0ss',l:BY,u:oga('low-poly-giant-spider'),m:'изменена: упрощена, разделена на тело и ноги, перекрашена'},
 {n:'3D Hornet/Wasp',a:'MikeMoon',l:'CC0',u:oga('3d-hornetwasp'),m:'изменена: новая раскраска, части для анимации'},
 {n:'Wolf',a:'Micket',l:'CC0',u:oga('wolf-1'),m:'изменена: сглажена, разделена на части; теневой материал, для собак — пропорции, шерсть, раны'});
list.push(
 {n:'MakeHuman / MPFB',a:'makehumancommunity.org',l:'CC0',u:'https://static.makehumancommunity.org',m:'люди: собраны, упрощены, переодеты'},
 {n:'Male City Zombie, Low Poly Modern Soldier (erik90mx), оружие Quaternius',a:'opengameart.org',l:'CC0',u:'https://opengameart.org',m:'упрощены и перекрашены'});
const css=document.createElement('style');
css.textContent=`#authors{position:fixed;inset:0;z-index:60;background:#0b0608;color:#e9e2dc;overflow-y:auto;touch-action:pan-y;-webkit-overflow-scrolling:touch;padding:max(14px,env(safe-area-inset-top)) max(18px,env(safe-area-inset-right)) 28px max(18px,env(safe-area-inset-left));text-align:left;font-size:13px;line-height:1.45}
#authors[hidden]{display:none}#authors h2{margin:0 0 10px;font-size:20px}#authors .in{max-width:640px;margin:0 auto}#authors .it{padding:8px 0;border-top:1px solid #ffffff1c}#authors .it b{font-size:14px}#authors .it i{opacity:.65;font-style:normal;display:block}
#authors a{color:#ff9a8a;word-break:break-all}#authors button{display:block;margin:16px auto 0}.authlink{background:none!important;border:0!important;box-shadow:none!important;color:inherit;opacity:.55;font-size:11px!important;text-decoration:underline;padding:4px 8px!important;min-height:0!important;width:auto!important;align-self:center}`;
document.head.appendChild(css);
const box=document.createElement('div');box.id='authors';box.hidden=true;document.body.appendChild(box);
const el=(tag,text,par)=>{const e=document.createElement(tag);if(text)e.textContent=text;par.appendChild(e);return e};
function open(){box.textContent='';const w=el('div','',box);w.className='in';el('h2','Авторы моделей',w);
 for(const c of list){const d=el('div','',w);d.className='it';el('b',c.n,d);el('span',' — '+c.a+' · '+c.l,d);if(c.m)el('i',c.m,d);if(c.u){const a=el('a',c.u,d);a.href=c.u;a.target='_blank';a.rel='noopener'}}
 const p=el('p','Лицензия CC-BY 3.0: ',w),a=el('a','https://creativecommons.org/licenses/by/3.0/',p);a.href=a.textContent;a.target='_blank';a.rel='noopener';
 const x=el('button','Назад',w);x.className='big';x.onclick=()=>box.hidden=true;box.hidden=false;box.scrollTop=0}
for(const id of['menu','stop']){const s=document.getElementById(id);if(!s)continue;const b=el('button','Авторы моделей',s);b.type='button';b.className='authlink';b.id='authors-'+id;b.onclick=open}
})();
