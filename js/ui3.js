// Оформление третьего слоя: меню, главы, пауза, магазин, рекорды, карта, финалы, катсцены, диалоги, HUD, подсказки, переходы.
// Только внешний вид: ни баланс, ни сюжет, ни сохранения не меняются.
(()=>{
const doc=document.documentElement;
// значки — маски из SVG: не пропадают, когда другой слой переписывает текст кнопки
const mask=d=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='#000' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'><path d='${d}'/></svg>`)}")`;
const gun=d=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 20'><path d='${d}'/></svg>`)}")`;
const IC={
 surv:'M12 3c1 4-5 6-5 11a5 5 0 0 0 10 0c0-2-1-4-2-5 0 2-1 3-2 3 1-3 1-6-1-9z',
 shop:'M4 8h16l-1 12H5zM8 10V6a4 4 0 0 1 8 0v4',
 cup:'M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 4 2 5 3 5M17 6h3c0 4-2 5-3 5M12 14v4M8 20h8',
 map:'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14',
 redo:'M4 12a8 8 0 1 0 3-6M4 4v5h5',
 keys:'M5 9h.01M12 5v14M5 12h14M9 8l3-3 3 3M9 16l3 3 3-3',
 vib:'M8 3h8v18H8zM3 8v8M21 8v8',
 snd:'M4 9h4l5-4v14l-5-4H4zM17 9a4 4 0 0 1 0 6M20 6a8 8 0 0 1 0 12',
 mus:'M9 18V5l11-2v13M9 18a3 3 0 1 1-3-3 3 3 0 0 1 3 3zM20 16a3 3 0 1 1-3-3 3 3 0 0 1 3 3z',
 gfx:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
 home:'M4 11l8-7 8 7M6 10v10h12V10',
 play:'M7 4l13 8-13 8z',
 list:'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
 city:'M3 21h18M5 21V8h6v13M11 21V3h8v18M8 11v.01M8 15v.01M15 7v.01M15 11v.01M15 15v.01',
 lock:'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',
 talk:'M4 5h16v11H10l-5 4v-4H4zM8 9h8M8 12h5',
 task:'M12 3l9 9-9 9-9-9zM12 8v5M12 16v.01',
 plus:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
 skip:'M5 5l8 7-8 7zM14 5l6 7-6 7'};
const GUN={
 pistol:'M6 4h34v6H24l-2 2v2h-4l-3 6H8l3-10H6z',
 shotgun:'M1 8l10-3h36v3H28v3h8v3H20l-3-3h-4l-6 6H1z',
 rifle:'M1 7l9-1 2-3h18v3h17v3H34v2h-6l2 8h-6l-2-7h-6l-4 5H9l3-6-11 2z',
 knife:'M4 8h14V6h3v2c10-2 20-1 25 2-6 4-16 5-25 3v2h-3v-2H4z',
 saw:'M2 5h12v12H2zM14 8h29c4 0 4 6 0 6H14zM17 8l2-3 2 3zM24 8l2-3 2 3zM31 8l2-3 2 3zM38 8l2-3 2 3zM17 14l2 3 2-3zM24 14l2 3 2-3zM31 14l2 3 2-3zM38 14l2 3 2-3z',
 katana:'M2 12l10-3 1-3 3 1v2c10-4 20-6 31-7-8 6-19 10-31 12l-1 3-3-1v-2l-9 2z',
 axe:'M3 17L30 7V3c6-2 12 0 15 6-3 5-7 8-12 8l-2-6-27 9z',
 crossbow:'M4 9h30V7l-6-6h4c8 4 12 8 14 9-2 1-6 5-14 9h-4l6-6v-2H18l-4 6H8l3-6H4z'};
const vars=Object.entries(IC).map(([k,d])=>`--i-${k}:${mask(d)}`).join(';');
const ic=(sel,k,size=18)=>`${sel}::before{content:"";flex:none;display:inline-block;width:${size}px;height:${size}px;background:currentColor;-webkit-mask:var(--i-${k}) center/contain no-repeat;mask:var(--i-${k}) center/contain no-repeat;vertical-align:middle}`;
// кровавый подтёк под названием
const drip=`url("data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 34' preserveAspectRatio='none'><path fill='#b0061a' d='M0 3C50 0 90 6 150 3S250 0 300 4L292 8 262 7c-2 2-3 3-3 14a4 4 0 0 1-8 0c0-9-1-12-6-13l-42-1c-4 1-4 4-5 9a3 3 0 0 1-6 0c-1-6-2-8-6-9l-60 1c-4 2-3 8-4 22a5 5 0 0 1-10 0c0-14 0-20-6-22L60 8c-4 1-5 3-5 8a3 3 0 0 1-6 0c0-5-2-8-7-8L8 8z'/></svg>")}")`;

const css=`
:root{${vars};--bone:#f1e6da;--red:#ff2e45;--amber:#ffc83d;--line:#8a2a3466;
 --panel:linear-gradient(158deg,#2c1b21f2,#140b0ff5 55%,#0a0608f7);
 --cut:polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px)}

/* ====== общие кнопки: крупные, со скошенными углами ====== */
.big{min-height:54px;border-radius:0;clip-path:var(--cut);box-shadow:inset 0 2px 0 #ff9aa2aa,inset 0 -5px 0 #00000070;border:0}
.big.alt{box-shadow:inset 0 0 0 1px #ffffff30,inset 0 -4px 0 #0008}
.screen .opt,.screen .trio button,#cine>button{border-radius:0;clip-path:var(--cut);background:var(--panel);border:0;color:var(--bone);box-shadow:inset 0 0 0 1px var(--line),inset 0 1px 0 #ffffff24,inset 0 -3px 0 #0009}
.screen .opt:active,.screen .trio button:active{box-shadow:inset 0 0 0 2px var(--red),inset 0 0 18px #ff1a3066}
.screen button:disabled{opacity:.4}
.screen h2{position:relative;color:var(--bone)}
.screen h2::after{content:"";display:block;width:min(220px,60vw);height:3px;margin:7px auto 0;background:linear-gradient(90deg,#0000,var(--red),#0000)}
.screen:not([hidden])::after{content:"";position:fixed;top:-10%;bottom:-10%;width:34vw;left:-50vw;pointer-events:none;background:linear-gradient(90deg,#0000,#ff203826 70%,#ffd0d040 72%,#0000);transform:skewX(-18deg);animation:u3-slash .55s ease-out}
@keyframes u3-slash{from{left:-40vw}to{left:130vw}}
#menu:not([hidden])::after{content:"";position:fixed;inset:0;top:0;bottom:0;width:auto;left:0;transform:none;z-index:-1;animation:ui-ash 19s linear infinite;background:none;opacity:.55;background-image:radial-gradient(1.5px 1.5px at 12% 80%,#ff7040,#0000),radial-gradient(1px 1px at 34% 62%,#ff9050,#0000),radial-gradient(2px 2px at 71% 74%,#ff5030,#0000),radial-gradient(1px 1px at 86% 40%,#ffb080,#0000),radial-gradient(1.5px 1.5px at 52% 90%,#ff6040,#0000);background-size:100% 260px,100% 310px,100% 230px,100% 370px,100% 290px}

/* ====== главное меню ====== */
#menu h1{position:relative;font-size:clamp(52px,16vw,84px);letter-spacing:.02em;padding:0 .2em 0 .05em;flex:none}
#menu h1::after{content:"";display:block;width:100%;height:20px;margin:-2px auto 0;background:${drip} center top/100% 100% no-repeat}
#u3tag{margin:-6px 0 2px;font-size:11px;font-weight:800;letter-spacing:.34em;text-transform:uppercase;color:#ffb8bc;text-shadow:0 1px 3px #000;white-space:nowrap;flex:none}
.names label{font-size:11px!important;font-weight:800;letter-spacing:.18em;text-transform:uppercase;color:#cdb8b0;text-shadow:0 1px 3px #000}
.names input{border-radius:0!important;border:0!important;border-bottom:2px solid var(--red)!important;background:#0d070ad8!important;font-weight:800!important;height:42px!important}
#menu .big{flex:none;line-height:1.15}
#menu #list{display:flex;align-items:center;justify-content:center;gap:8px}
${ic('#menu #list','list')}
.trio button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:56px!important;font-size:11px!important}
${ic('#m-surv','surv',20)}${ic('#m-shop','shop',20)}${ic('#m-rec','cup',20)}
#m-surv::before,#m-shop::before,#m-rec::before{position:static;height:20px;background:currentColor}
#m-surv::before{color:#ff6a50}#m-shop::before{color:#ffc83d}#m-rec::before{color:#8ad0ff}
@media(orientation:landscape) and (max-height:600px){
 #menu:not([hidden]){display:grid;grid-template-columns:154px 154px minmax(0,1fr);grid-auto-rows:max-content;align-content:center;justify-content:stretch;column-gap:8px;row-gap:7px;padding:8px 16px 10px max(22px,env(safe-area-inset-left,0px));text-align:left;background:linear-gradient(90deg,#0a0306f2 0,#0a0306b0 300px,#0000 460px),linear-gradient(#0000 60%,#000a)}
 #menu h1{grid-column:1/3;justify-self:start;font-size:clamp(46px,14vh,60px);margin:0}
 #u3tag{grid-column:1/3;margin:-6px 0 0}
 #menu #cont,#menu #m-open,#menu .trio{grid-column:1/3;width:100%}
 #menu #cont{min-height:52px;font-size:15px;padding:4px 12px}
 #menu #play,#menu #list{width:100%;min-height:46px;font-size:14px;padding:0 6px;letter-spacing:.02em}
 #menu:has(#list[hidden]) #play{grid-column:1/3}
 #menu:has(#cont[hidden]) #play{font-size:17px;min-height:52px}
 #menu .trio button{min-height:52px!important}
 #menu .names{grid-column:3;grid-row:1/span 6;align-self:end;justify-self:end;width:min(100%,270px)}
 #menu #how{display:none}}
@media(orientation:landscape) and (max-width:700px){#menu:not([hidden]){grid-template-columns:142px 142px minmax(0,1fr)}#menu .names{width:min(100%,220px)}}

/* ====== главы ====== */
#chl{counter-reset:ch}
#chl button{width:100%!important;display:flex;align-items:center;gap:10px;text-align:left;padding:6px 12px 6px 8px;min-height:52px;font-weight:800;line-height:1.15}
#chl button i{flex:none;width:42px;font-style:italic;font-size:22px;text-align:center;color:var(--red);text-shadow:0 0 10px #ff102877;border-right:1px solid var(--line);padding-right:6px}
#chl button span{flex:1}
#chl button:disabled{opacity:.45}#chl button:disabled i{color:#8a7a74;text-shadow:none}
#chl button:disabled::after{content:"";width:18px;height:18px;background:currentColor;-webkit-mask:var(--i-lock) center/contain no-repeat;mask:var(--i-lock) center/contain no-repeat}
#chl button.wide{justify-content:center;text-align:center;box-shadow:inset 0 0 0 1px #c9a22788,inset 0 -3px 0 #0009}
#chl button.wide::before{content:"";width:14px;height:14px;background:var(--amber);-webkit-mask:var(--i-play) center/contain no-repeat;mask:var(--i-play) center/contain no-repeat}
#chapters #back{flex:none}
@media(orientation:landscape) and (max-height:480px){#chapters:not([hidden]){justify-content:safe center;padding:8px}#chapters #chl{grid-template-columns:repeat(3,minmax(0,1fr));width:min(100%,780px);gap:6px}#chapters #chl button{min-height:48px;font-size:14px;padding-left:4px}#chapters #chl button i{width:34px;font-size:18px}#chapters #back{min-height:44px}}

/* ====== пауза ====== */
#u3pinfo{display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;max-width:min(100%,720px);font-size:13px;color:#d8c8c0;line-height:1.25}
#u3pinfo b{padding:3px 10px;background:#000a;box-shadow:inset 0 0 0 1px var(--line);color:var(--amber);font-size:12px;white-space:nowrap}
#u3pinfo b.hp{color:#ff8a92}
#stop .opt{display:flex;align-items:center;justify-content:center;gap:8px;font-weight:800}
#stop .opt[style*="none"]{display:none!important}
${ic('#o-shop','shop')}${ic('#o-map','map')}${ic('#o-redo','redo')}${ic('#o-rec','cup')}${ic('#o-keys','keys')}${ic('#o-vib','vib')}${ic('#o-snd','snd')}${ic('#o-mus','mus')}${ic('#o-gfx','gfx')}${ic('#tomenu','home')}${ic('#o-city','city')}
#stop .grid .opt::before{color:#ff8a92}
#stop label{font-size:12px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#cdb8b0}
#sens{-webkit-appearance:none;appearance:none;background:transparent;height:34px}
#sens::-webkit-slider-runnable-track{height:8px;background:linear-gradient(90deg,#6c000f,#ff2e45);box-shadow:inset 0 0 0 1px #ffffff30}
#sens::-webkit-slider-thumb{-webkit-appearance:none;width:28px;height:28px;margin-top:-10px;border-radius:50%;background:radial-gradient(circle at 40% 30%,#fff,#b8a8a8);border:3px solid #6c000f;box-shadow:0 2px 8px #000}
#sens::-moz-range-track{height:8px;background:#6c000f}
#stop #resume{display:flex;align-items:center;justify-content:center;gap:10px}
${ic('#stop #resume','play',16)}
#o-gfx:last-child:nth-child(odd){grid-column:1/-1}
@media(orientation:landscape) and (max-height:480px){
 #stop:not([hidden]){display:grid;grid-template-columns:repeat(3,minmax(0,238px));justify-content:center;align-content:center;gap:8px}
 #stop #u3pinfo,#stop .grid,#stop label{grid-column:1/-1;width:100%;max-width:none}
 #stop .grid{grid-template-columns:repeat(3,minmax(0,1fr))}
 #stop .grid #o-gfx{grid-column:auto}
 #stop .grid .opt{min-height:46px}
 #stop #tomenu,#stop #o-city,#stop #resume{grid-row:auto;width:100%;min-height:50px}
 #stop #tomenu{grid-column:1}#stop #o-city{grid-column:2}#stop #resume{grid-column:3}
 #stop:has(#o-city[hidden]) #resume,#stop:not(:has(#o-city)) #resume{grid-column:2/4}}

/* ====== магазин ====== */
#shop #tabs button{border-radius:0;clip-path:polygon(7px 0,100% 0,100% calc(100% - 7px),calc(100% - 7px) 100%,0 100%,0 7px);min-height:44px}
#goods>button{border-radius:0;clip-path:var(--cut);box-shadow:inset 0 0 0 1px #6d2a3299,inset 0 1px 0 #ffffff1c,inset 0 -3px 0 #000a;border:0}
#goods>button.had{box-shadow:inset 0 0 0 1px #3f9a5a99,inset 0 -3px 0 #000a}
#goods>button:not(:disabled) em{background:linear-gradient(#ffd96a,#e09a10);color:#1a0d02;border-color:#ffe9a8}
#goods>button:active:not(:disabled){box-shadow:inset 0 0 0 2px var(--amber),inset 0 0 22px #ffc83d55}
@media(orientation:landscape) and (max-height:480px){
 #shop:not([hidden]){display:grid;grid-template-columns:auto 1fr auto;grid-template-rows:auto auto minmax(0,1fr);grid-template-areas:"t p x" "tabs tabs tabs" "goods goods goods";align-content:stretch;justify-content:stretch;justify-items:center;column-gap:12px;row-gap:7px;padding:8px max(14px,env(safe-area-inset-right,0px)) 0}
 #shop #shopt{grid-area:t;justify-self:start;font-size:22px}#shop h2#shopt::after{display:none}
 #shop #purse{grid-area:p;justify-self:center}#shop #tabs{grid-area:tabs;width:100%;max-width:820px}
 #shop #goods{grid-area:goods;width:100%;max-width:820px;height:100%}
 #shop #shopx{grid-area:x;width:auto;min-height:42px;margin:0;padding:0 28px;font-size:15px;justify-self:end}}

/* ====== рекорды ====== */
#records:not([hidden]){overflow:hidden}
#recb{flex:1 1 0;min-height:0;overflow:auto;touch-action:pan-y;overscroll-behavior:contain;width:min(100%,760px);grid-template-columns:1fr;align-content:start}
#recx{flex:none}
#recb h3{grid-column:1/-1;display:flex;align-items:center;gap:10px;font-style:italic;text-transform:uppercase;letter-spacing:.06em;color:var(--bone)}
#recb h3::after{content:"";flex:1;height:2px;background:linear-gradient(90deg,var(--red),#0000)}
#recb .row2{border-radius:0;background:var(--panel);box-shadow:inset 0 0 0 1px var(--line);border-left:3px solid #6c000f}
#recb .row2.on{background:linear-gradient(150deg,#1d3a22,#0b160d);border-left-color:#4ae07a}
@media(orientation:landscape){#recb{grid-template-columns:1fr 1fr}}
@media(max-height:480px){#records:not([hidden]){gap:6px;padding:8px 14px}#records h2{font-size:22px}#records h2::after{display:none}#recx{min-height:44px}}

/* ====== карта ====== */
#map:not([hidden]){overflow:hidden;justify-content:safe center}
#mapc{box-shadow:0 0 0 1px var(--line),0 0 30px #ff102822;border-radius:0;background:#0b0709}
#u3leg{display:flex;flex-wrap:wrap;justify-content:center;gap:6px 14px;font-size:13px;font-weight:500;color:#d8c8c0}
#u3leg span{display:flex;align-items:center;gap:6px}#u3leg i{width:12px;height:12px;border-radius:50%;background:var(--c)}
#map p:not(#mapt){display:none}
#mapt{font-weight:800;color:var(--amber)}
#map #mapc{flex:0 1 auto;min-height:0;max-height:62vh;width:auto;max-width:100%;object-fit:contain}
#map #mapx{flex:none}
@media(orientation:landscape){#map #mapc{width:min(94vw,780px);max-height:52vh;height:auto;flex:none}}
@media(max-height:480px){#map:not([hidden]){gap:7px;padding:8px}#map h2{font-size:22px}#map h2::after{display:none}#map #mapx{min-height:44px}}

/* ====== смерть ====== */
#over>*{position:relative}
#u3ecg{width:min(520px,100%);height:56px;margin-bottom:-6px;flex:none}
#u3ecg path{fill:none;stroke:var(--red);stroke-width:2.5;stroke-linejoin:round;filter:drop-shadow(0 0 6px #ff1028);stroke-dasharray:900;animation:u3-ecg 3.2s 1s ease-out both}
@keyframes u3-ecg{from{stroke-dashoffset:900}to{stroke-dashoffset:0}}
#over:not([hidden]){background:radial-gradient(ellipse at 50% 42%,#3a0006d8,#0a0002f8 68%),#000}
#over h2{font-size:clamp(34px,8vw,54px);text-shadow:0 0 28px #ff1028,0 4px 0 #000}
#over h2::after{height:18px;width:min(340px,80vw);background:${drip} center top/100% 100% no-repeat;margin-top:2px}
#res{color:#e8d0cc;padding:8px 16px;background:#0008;box-shadow:inset 0 0 0 1px var(--line);max-width:44ch!important}
@media(max-height:480px){#u3ecg{height:36px}#over:not([hidden]){gap:8px}#over h2{font-size:34px}#over .opt{min-height:44px}}

/* ====== победа: выбор между главами и финал ====== */
#pick:not([hidden]){background:radial-gradient(ellipse 80% 55% at 50% 0,#8a5a1066,#0000 70%),radial-gradient(130% 90% at 50% 50%,#1a0a10e8,#050308fa)}
#u3win{flex:none;padding:4px 18px;font-size:12px;font-weight:800;letter-spacing:.4em;text-transform:uppercase;color:#1a0d02;background:linear-gradient(90deg,#c98a10,#ffe08a,#c98a10);clip-path:polygon(10px 0,calc(100% - 10px) 0,100% 50%,calc(100% - 10px) 100%,10px 100%,0 50%)}
#pick h2::after{background:linear-gradient(90deg,#0000,var(--amber),#0000)}
#cards button{border-radius:0;clip-path:var(--cut);border:0;box-shadow:inset 4px 0 0 var(--red),inset 0 0 0 1px var(--line),inset 0 -3px 0 #000a;background:var(--panel);min-height:84px;line-height:1.35}
#cards button:active{box-shadow:inset 0 0 0 2px var(--red),inset 0 0 26px #ff102866}
#credits:not([hidden]){background:radial-gradient(ellipse 90% 60% at 50% 110%,#ffb05088,#c0402044 40%,#0000 70%),linear-gradient(#070512f5,#1a0c14cc)}
#credits h2::after{background:linear-gradient(90deg,#0000,var(--amber),#0000)}
@media(max-height:480px){#pick h2{font-size:26px}#pick:not([hidden]){gap:8px;padding:10px}}

/* ====== катсцены ====== */
#cine::before{border-bottom:2px solid #8a101c99;box-shadow:0 8px 24px #000a}
#cine::after{border-top:2px solid #8a101c99;box-shadow:0 -12px 34px #000c}
#sub{height:auto!important;min-height:26%;justify-content:flex-start;padding-bottom:max(12px,env(safe-area-inset-bottom,0px))!important}
#who:not(:empty){display:flex;align-items:center;gap:12px;font-size:14px;margin-bottom:5px}
#who:not(:empty)::before,#who:not(:empty)::after{content:"";width:clamp(24px,8vw,70px);height:2px;background:linear-gradient(90deg,#0000,currentColor)}
#who:not(:empty)::after{transform:scaleX(-1)}
#line{text-shadow:0 2px 6px #000,0 0 2px #000}
#sub.done #line::after{content:"▼";display:inline-block;margin-left:8px;font-size:11px;color:var(--red);vertical-align:middle;font-style:normal;animation:u3-next .7s ease-in-out infinite alternate}
@keyframes u3-next{to{transform:translateY(4px);opacity:.4}}
#cine>button{min-height:44px;display:flex;align-items:center;justify-content:center;gap:8px;font-weight:800;font-size:14px}
#cine>#skip::after{content:"";width:14px;height:14px;background:var(--red);-webkit-mask:var(--i-skip) center/contain no-repeat;mask:var(--i-skip) center/contain no-repeat}
#title h2{font-style:italic;text-transform:uppercase}
#title h2::before,#title h2::after{content:"";display:block;height:2px;width:min(70vw,460px);margin:6px auto;background:linear-gradient(90deg,#0000,var(--red) 30% 70%,#0000);animation:u3-grow 1.4s ease-out both}
#title p{letter-spacing:.34em;text-transform:uppercase;font-size:15px!important;color:#ffd8d0}
@keyframes u3-grow{from{transform:scaleX(0)}}
#choice button{border-radius:0;clip-path:var(--cut);background:var(--panel);color:var(--bone);box-shadow:inset 4px 0 0 var(--red),inset 0 0 0 1px #ff606866,inset 0 -3px 0 #000;text-align:left;padding:12px 18px;min-height:80px;animation:rise .4s backwards}
#choice button+button{animation-delay:.12s;box-shadow:inset 4px 0 0 var(--amber),inset 0 0 0 1px #ffc83d55,inset 0 -3px 0 #000}
#choice b{font-style:italic;text-transform:uppercase;font-size:18px}
#choice button:active{box-shadow:inset 0 0 0 2px #fff,inset 0 0 30px #ff102877}
@media(max-height:480px){#sub{font-size:16px!important;padding-top:7px!important}#choice{bottom:31%!important}#choice button{min-height:66px;padding:8px 14px}#title p{font-size:13px!important}}

/* ====== диалоги ====== */
#owdlg{border:0!important;border-radius:0!important;clip-path:polygon(16px 0,100% 0,100% calc(100% - 16px),calc(100% - 16px) 100%,0 100%,0 16px);box-shadow:inset 0 0 0 1px #c0404888,inset 0 4px 0 #a0101c!important;background:var(--panel)!important;padding:14px 16px!important;animation:u3-up .28s cubic-bezier(.2,1.3,.4,1)}
@keyframes u3-up{from{translate:0 30px;opacity:0}}
#owdlg>b{position:relative;padding-left:52px;min-height:21px}
#owdlg>b::before{content:attr(data-i);position:absolute;left:0;top:0;width:40px;height:40px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:radial-gradient(circle at 50% 30%,#5a2a34,#14080c);box-shadow:0 0 0 2px #ffd66a;color:var(--bone);font-size:19px}
#owdlg>small{padding-left:52px;margin-top:-4px;min-height:18px;text-transform:uppercase;letter-spacing:.16em;font-size:11px!important}
#owdlg p{animation:u3-fade .35s ease-out;border-top:1px solid var(--line);padding-top:8px}
@keyframes u3-fade{from{opacity:0;translate:8px 0}}
#owdlg button{border-radius:0!important;clip-path:var(--cut);border:0!important;box-shadow:inset 0 0 0 1px #ffffff38,inset 0 -3px 0 #000a;min-height:50px!important}
#owdlg button.go{box-shadow:inset 0 2px 0 #ff9aa2aa,inset 0 -4px 0 #0007}
#chat{border-radius:0!important;background:linear-gradient(100deg,#140a0ef0,#140a0ecc 70%,#140a0e88)!important;clip-path:polygon(0 0,100% 0,100% calc(100% - 12px),calc(100% - 12px) 100%,0 100%);padding:8px 14px!important;font-size:14px;line-height:1.35;pointer-events:none;z-index:1}
@media(min-height:481px){#chat{position:relative}}
#chat b{font-weight:800}

/* ====== боевой экран ====== */
#pause{font-size:15px;letter-spacing:1px}
#pause,#purse2{border-radius:0!important;clip-path:polygon(8px 0,100% 0,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%,0 8px);box-shadow:inset 0 0 0 1px #ffffff3a!important;background:var(--panel)!important}
#purse2{min-width:66px;justify-content:center;height:34px}
#hpbox{margin-left:6px;height:26px!important}
#hpbox::before{content:"";position:absolute;left:8px;top:6px;width:13px;height:13px;z-index:2;background:#fff;-webkit-mask:var(--i-plus) center/contain no-repeat;mask:var(--i-plus) center/contain no-repeat;filter:drop-shadow(0 1px 1px #000)}
#hpbox::before{-webkit-mask-image:var(--i-plus)}
#hpt{line-height:22px!important}
#task{display:table;position:relative;margin-top:8px!important;background:linear-gradient(90deg,#14060af2,#14060ab8 80%,#14060a00)!important;border-left:3px solid var(--red);padding:4px 22px 5px 10px!important}
#task:empty{display:none}
#task::before{content:"Задание";display:block;font-size:9px;font-weight:800;letter-spacing:.3em;text-transform:uppercase;color:#ff8a92}
#task.new{animation:u3-task 1.6s ease-out}
@keyframes u3-task{0%{translate:-30px 0;opacity:0;filter:brightness(3)}20%{translate:0 0;opacity:1}55%{filter:brightness(2)}100%{filter:none}}
#stick{width:128px;height:128px;margin-left:-64px;margin-right:0;border:2px solid #ffffff45!important;opacity:.7}
#stick[style*="top"]{margin:-64px!important;opacity:1}
#stick::before{content:"";position:absolute;inset:5px;border-radius:50%;background:#fff;opacity:.7;-webkit-mask:url("data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><path d='M50 4l8 9H42zM50 96l-8-9h16zM4 50l9-8v16zM96 50l-9 8V42z'/></svg>")}") center/contain no-repeat;mask:url("data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><path d='M50 4l8 9H42zM50 96l-8-9h16zM4 50l9-8v16zM96 50l-9 8V42z'/></svg>")}") center/contain no-repeat}
#stick i{left:36px;top:36px;width:52px;height:52px;border:2px solid #fff;box-shadow:0 0 0 4px #ff2e4544,0 4px 12px #000c!important}
#swap{border:0!important;border-radius:0!important;clip-path:var(--cut);box-shadow:inset 0 0 0 1px #c0606866!important;min-height:52px!important;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:4px 14px 12px!important;font-size:13px}
#swap::before{content:"";width:46px;height:17px;background:var(--bone);-webkit-mask:var(--gun) center/contain no-repeat;mask:var(--gun) center/contain no-repeat}
#swap.low::before{background:#ff5060}
#talk{display:flex;align-items:center;gap:9px;border-radius:0!important;clip-path:var(--cut);box-shadow:inset 0 2px 0 #fff8,inset 0 -5px 0 #0004!important;background:linear-gradient(#ffe69a,#ffc030 55%,#e08e00)!important;text-transform:uppercase;letter-spacing:.04em;animation:u3-talk 1.2s ease-in-out infinite}
#talk[hidden]{display:none}
${ic('#talk','talk')}
@keyframes u3-talk{50%{filter:brightness(1.25)}}
#msg{text-wrap:balance}
#msg::after{content:"";display:block;width:min(300px,60vw);height:2px;margin:6px auto 0;background:linear-gradient(90deg,#0000,var(--red),#0000)}
#msg:empty::after{display:none}
#boss{clip-path:none}
#bname{display:flex;align-items:center;justify-content:center;gap:8px;white-space:nowrap;overflow:hidden;padding:0 34px}
#bname::before{content:"☠";color:var(--red);font-size:15px}
#owmini{border-radius:50%!important;border:2px solid #e8d0c0!important;box-shadow:0 0 0 3px #0b0507,0 0 0 4px #8a3a44,0 6px 16px #000c!important}
#owdist{text-shadow:0 1px 3px #000,0 0 6px #000;white-space:pre-line}
@media(max-height:480px){
 #boss:not([hidden]){position:absolute;left:0;right:0;top:50px;margin:0 auto!important;width:min(38vw,330px)!important;padding:3px 12px 7px}
 #bname{font-size:11px!important;letter-spacing:.08em;margin-bottom:3px;padding:0 30px 0 4px}#bpct{top:4px;font-size:10px}
 #dbar{top:102px}
 #chat:not([hidden]){top:104px!important;max-width:min(250px,36vw)!important;font-size:13px}
 body:has(#boss:not([hidden])) #feed{top:106px}
 #msg{top:31%!important}}
@media(orientation:landscape) and (max-width:760px){#talk{bottom:96px!important}
 #boss:not([hidden]){left:250px!important;right:auto!important;width:252px!important;margin:0!important;top:54px!important}
 #bname{font-size:10px!important;letter-spacing:.02em;padding:0 30px 0 0!important}
 #task{max-width:228px}
 #shop #tabs{gap:4px}#shop #tabs button{font-size:11px;padding:0 9px;letter-spacing:0}
 #owmap .ow-t button{font-size:11px;padding:0 3px}}
@media(orientation:portrait){
 #ab-ten{right:196px;bottom:132px}
 #chat{font-size:13px}
 #boss{width:min(86%,360px)!important}
 #bname{letter-spacing:.05em;font-size:12px!important;padding:0 38px 0 4px}
 body.owmode #boss{width:auto!important}}

/* выбор территории и редактор кнопок в том же стиле */
#dpick>div button,#dpick .x,#editbar button{border-radius:0;clip-path:var(--cut)}
#editbar{border-radius:0;box-shadow:inset 0 0 0 1px var(--line);background:var(--panel)}

/* ====== админ-кнопка не закрывает игру ====== */
#adm #adm-t{font-size:10px;padding:4px 8px;opacity:.6}
body:has(#cine:not([hidden])) #adm,body:has(#owdlg:not([hidden])) #adm,body:has(#owmap:not([hidden])) #adm{display:none}
body:has(#hud:not([hidden])) #adm{top:auto!important;bottom:2px;right:auto!important;left:50%;translate:-50% 0;flex-direction:column-reverse;align-items:center}
@media(max-height:480px){body:has(#hud:not([hidden])) #adm{left:36%}
 body:has(#shop:not([hidden])) #adm{top:10px!important;right:auto!important;left:150px}}

/* ====== подсказки управления (один раз) ====== */
#u3tips{position:fixed;inset:0;pointer-events:none;z-index:9}
#u3tips p{position:absolute;margin:0;padding:8px 14px;font-size:13px;font-weight:800;text-align:center;line-height:1.3;background:#0b0507e6;box-shadow:inset 0 0 0 1px #ffc83d99;clip-path:var(--cut);animation:u3-tip 7s both}
#u3tips p:first-child{left:170px;bottom:52px}#u3tips p:last-child{right:210px;top:42%;animation-delay:.4s}
#u3tips b{display:block;color:var(--amber);font-size:11px;letter-spacing:.2em;text-transform:uppercase}
@keyframes u3-tip{0%{opacity:0;translate:0 14px}8%,85%{opacity:1;translate:0 0}100%{opacity:0}}
@media(orientation:portrait){#u3tips p:first-child{left:18px;bottom:210px}#u3tips p:last-child{right:18px;top:40%}}
@media(pointer:fine){#u3tips{display:none}}

/* ====== переходы боя ====== */
#u3go{position:fixed;inset:0;z-index:37;pointer-events:none;display:none;overflow:hidden}
#u3go i{position:absolute;top:-5%;bottom:-5%;left:-20%;width:140%;background:#070203;transform:skewX(-14deg);box-shadow:8px 0 0 #a0101c}

body.lite .screen::after,body.lite #menu::after,body.lite #talk,body.lite #u3ecg path{animation:none!important}
body.lite .screen:not(#menu)::after{display:none}
body.lite #owmini,body.lite #cine::before,body.lite #cine::after{box-shadow:none!important}
@media(prefers-reduced-motion:reduce){.screen::after,#talk,#u3ecg path,#choice button,#owdlg{animation:none!important}}
`;
const style=document.createElement('style');style.id='ui3css';style.textContent=css;document.head.append(style);
const E=(tag,id,html)=>{const e=document.createElement(tag);if(id)e.id=id;if(html)e.innerHTML=html;return e};

// ---------- меню, смерть, победа ----------
const h1=document.querySelector('#menu h1');h1?.after(E('p','u3tag','Одна доза · до рассвета'));
const overH=document.querySelector('#over h2');
if(overH){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.id='u3ecg';s.setAttribute('viewBox','0 0 520 56');s.setAttribute('preserveAspectRatio','none');s.setAttribute('aria-hidden','true');s.innerHTML='<path d="M0 30H90l8-6 8 6h20l7 10 11-36 10 46 9-20h22l10-8 10 8h40l7 8 9-28 9 34 8-14H520"/>';overH.before(s)}
const pickT=$('pickt');pickT?.before(E('div','u3win','Победа'));

// ---------- главы: номер крупно, название рядом ----------
const chl=$('chl');
const dressChapters=()=>{for(const b of chl.children){if(b.dataset.u3)continue;b.dataset.u3=1;const m=/^(\d+)\. (.+)$/.exec(b.textContent);
 if(!m){b.classList.add('wide');b.style.gridColumn='1/-1';continue}
 const i=E('i'),s=E('span');i.textContent=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'][m[1]-1]||m[1];s.textContent=m[2];b.replaceChildren(i,s)}};
if(chl)new MutationObserver(dressChapters).observe(chl,{childList:true});

// ---------- пауза: где мы и в каком состоянии ----------
const pinfo=E('div','u3pinfo');$('stop').querySelector('h2')?.after(pinfo);
function fillPause(){const where=S.open?'Открытый мир':S.surv?`Выживание · волна ${S.wave}`:CH[S.ch]?`Глава ${S.ch+1} · ${CH[S.ch].name}`:'';
 const parts=[['b','',where],['b','hp',`Здоровье ${Math.max(0,Math.ceil(S.hp||0))}`],['b','',`Монет ${meta.coins}`]];
 pinfo.replaceChildren(...parts.filter(p=>p[2]).map(([t,c,x])=>{const e=E(t);e.className=c;e.textContent=x;return e}));
 const task=$('task').textContent;if(task){const s=E('span');s.textContent=task;pinfo.append(s)}}
const stop_=$('stop');new MutationObserver(()=>{if(!stop_.hidden)fillPause()}).observe(stop_,{attributes:true,attributeFilter:['hidden']});

// ---------- карта: на широком экране кладём набок, легенда значками ----------
const leg=E('div','u3leg',[['#fff','вы'],['#ffd21f','цель'],['#8affb0','торговец'],['#c9a0ff','тайники']].map(([c,n])=>`<span><i style="--c:${c}"></i>${n}</span>`).join(''));
$('mapc').after(leg);
const drawMapPrev=drawMap,off=document.createElement('canvas');
drawMap=function(){drawMapPrev();const cv=$('mapc');if(innerWidth<=innerHeight||cv.height<=cv.width)return;
 off.width=cv.width;off.height=cv.height;off.getContext('2d').drawImage(cv,0,0);
 const w=off.width,h=off.height;cv.width=h*2;cv.height=w*2;const x=cv.getContext('2d');x.scale(2,2);x.translate(h,0);x.rotate(Math.PI/2);x.drawImage(off,0,0)};
$('o-map').onclick=(f=>function(e){f?.call(this,e);if(S.mode==='map')drawMap()})($('o-map').onclick);

// ---------- катсцены: значок «дальше», когда строка дописана ----------
const sub=$('sub');let doneWas=false;
const framePrev=Cine.frame;Cine.frame=function(dt){framePrev.call(this,dt);const d=this.on&&!!this.text&&this.n>=this.text.length&&!this.s?.choice&&!this.s?.big;if(d!==doneWas){doneWas=d;sub.classList.toggle('done',d)}};

// ---------- диалоги: кружок с первой буквой имени ----------
const dlg=$('owdlg');
if(dlg)new MutationObserver(()=>{const b=dlg.querySelector(':scope>b');if(b&&!b.dataset.i)b.dataset.i=(b.textContent.replace(/[^A-Za-zА-Яа-яЁё]/g,'')[0]||'?').toUpperCase()}).observe(dlg,{childList:true});

// ---------- задание вспыхивает, когда меняется ----------
const task=$('task');let taskWas='';
new MutationObserver(()=>{const k=task.textContent.replace(/\d+/g,'#');if(k===taskWas)return;taskWas=k;if(!k)return;task.classList.remove('new');task.offsetWidth;task.classList.add('new')}).observe(task,{childList:true,characterData:true,subtree:true});
task.addEventListener('animationend',()=>task.classList.remove('new'));

// ---------- силуэт оружия ----------
const sw=$('swap');let wWas='';
const hudPrev=hudCombat;hudCombat=function(){hudPrev();if(S.w!==wWas){wWas=S.w;sw.style.setProperty('--gun',gun(GUN[S.w]||GUN[WPN[S.w]?.melee?'knife':'pistol']))}};

// ---------- переход в бой и подсказки управления ----------
const go=E('div','u3go','<i></i>');document.body.append(go);
let tipped=false,tips=null,tipT=0;
const dropTips=()=>{clearTimeout(tipT);tips?.remove();tips=null};
const modePrev=setMode;setMode=function(m){const was=S.mode;modePrev(m);
 if(m==='play'&&(was==='menu'||was==='chapters'||was==='over'||was==='pick')&&!document.body.classList.contains('lite')){go.style.display='block';const a=go.firstChild.animate([{transform:'translateX(0) skewX(-14deg)'},{transform:'translateX(120%) skewX(-14deg)'}],{duration:520,delay:90,easing:'cubic-bezier(.6,0,.3,1)',fill:'both'});a.onfinish=()=>{go.style.display='none';a.cancel()}}
 if(m!=='play')dropTips();
 else if(!tipped&&!S.surv&&!S.open&&S.ch===0&&!(store.open>0)){tipped=true;tips=E('div','u3tips','<p><b>Левый палец</b>Ведите — бежать</p><p><b>Правый палец</b>Ведите — смотреть<br>Огонь — кнопкой</p>');document.body.append(tips);tipT=setTimeout(dropTips,7600)}};
})();
