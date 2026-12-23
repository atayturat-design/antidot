// Интерфейс и боевая отдача: HUD, меню и магазин, маркеры, серии, вспышки, следы пуль, звук боя и атмосферы, заставки.
(()=>{
const css=`
:root{--blood:#c0071c;--bone:#eadfd2;--coal:#0b0709}
/* экраны поверх всего боевого */
.screen{z-index:38}
.screen:before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background:
 radial-gradient(60% 40% at 15% 100%,#6a001455,#0000),radial-gradient(50% 35% at 88% 95%,#50001055,#0000),
 repeating-linear-gradient(115deg,#ffffff03 0 2px,#0000 2px 7px)}
#menu:before{background:radial-gradient(70% 45% at 50% 108%,#8a001866,#0000),radial-gradient(130% 100% at 50% 40%,#0000 55%,#000b)}
#menu:after{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;opacity:.55;background-image:
 radial-gradient(1.5px 1.5px at 12% 80%,#ff7040,#0000),radial-gradient(1px 1px at 34% 62%,#ff9050,#0000),radial-gradient(2px 2px at 71% 74%,#ff5030,#0000),radial-gradient(1px 1px at 86% 40%,#ffb080,#0000),radial-gradient(1.5px 1.5px at 52% 90%,#ff6040,#0000);
 background-size:100% 260px,100% 310px,100% 230px,100% 370px,100% 290px;animation:ui-ash 19s linear infinite}
@keyframes ui-ash{to{background-position:0 -520px,0 -620px,0 -460px,0 -740px,0 -580px}}
.big{position:relative;overflow:hidden;flex:none;background:linear-gradient(#e8243a,#a3051a 55%,#6c000f);color:#fff;border:1px solid #ff8a90;box-shadow:0 5px 0 #340008,0 10px 24px #000c,inset 0 1px 0 #ffffff55;text-shadow:0 2px 3px #000}
.big:after{content:"";position:absolute;top:0;bottom:0;width:34%;left:-50%;background:linear-gradient(100deg,#0000,#ffffff40,#0000);animation:ui-sheen 3.6s ease-in-out infinite;pointer-events:none}
@keyframes ui-sheen{0%,60%{left:-50%}100%{left:130%}}
.big.alt{background:linear-gradient(#2a1d22,#120a0d);border-color:#ffffff38}.big.alt:after{display:none}
.opt,.trio button{position:relative;background:linear-gradient(#261b20ee,#0e090bf2);border:1px solid #6d2a32;border-bottom-color:#2a0a10;box-shadow:0 3px 0 #000a,inset 0 1px 0 #ffffff14;color:var(--bone)}
.trio button:before{content:"";position:absolute;left:18%;right:18%;top:-1px;height:2px;background:linear-gradient(90deg,#0000,#ff2e45,#0000)}
.names input{background:#0d080aee;border:1px solid #6d2a32;border-radius:8px;color:var(--bone)}
/* пауза */
#stop .opt{font-weight:500}#o-redo{border-color:#8a2030!important}
@media(max-height:480px){
 #stop:not([hidden]){gap:7px;padding:8px 14px;justify-content:safe center}
 #stop .grid{gap:6px}#stop .grid .opt{min-height:44px;font-size:13px}
 #stop label{display:flex;align-items:center;gap:12px;width:min(100%,720px);font-size:13px;white-space:nowrap}#stop label input{flex:1;height:26px}
 #stop #tomenu{grid-row:auto;width:min(100%,720px);min-height:44px}
 #stop #resume{min-height:48px;width:min(100%,720px)}
}
/* магазин: тёмные ящики с товаром; подходит и для новых вкладок */
#shop:not([hidden]){overflow:hidden;justify-content:flex-start;gap:9px;padding:12px 12px 0;background:radial-gradient(120% 60% at 50% 0,#3a0810,#0000 70%),#08050700 0,linear-gradient(#120a0d,#050304)}
#shopt{font-size:28px;flex:none;color:var(--bone)}
#purse{flex:none;display:flex;align-items:center;gap:8px;padding:4px 16px;border-radius:99px;background:#000a;border:1px solid #8a6a20;color:#ffd66a;font-weight:800;text-shadow:0 1px 2px #000}
#purse:before{content:"";width:14px;height:14px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff6c0,#ffc83d 50%,#8a5400)}
#tabs{flex:none;width:min(100%,720px);gap:5px;padding-bottom:7px;border-bottom:1px solid #6d2a32}
#tabs button{flex:0 1 auto;min-height:40px;border-radius:6px 6px 2px 2px;background:linear-gradient(#241a1e,#120c0e);border:1px solid #ffffff1c;color:#cdbfb6;text-transform:uppercase;letter-spacing:.04em;font-size:12px;font-weight:800}
#tabs button.on{background:linear-gradient(#d0152c,#6c000f);color:#fff;border-color:#ff8a90;box-shadow:0 0 14px #ff102855}
#goods{width:min(100%,720px);flex:1 1 0;min-height:0;overflow:auto;touch-action:pan-y;overscroll-behavior:contain;gap:9px;padding-bottom:6px;align-content:start;grid-auto-rows:max-content}
#goods>p{color:var(--bone);padding:6px 0}
#goods>button{position:relative;overflow:hidden;min-height:92px;padding:10px 12px 9px 16px;border-radius:8px;gap:3px;color:var(--bone);text-align:left;
 background:linear-gradient(155deg,#2b1e23,#140d10 60%,#0c0809);border:1px solid #5a2a32;box-shadow:0 4px 0 #000b,inset 0 1px 0 #ffffff12}
#goods>button:before{content:"";position:absolute;left:0;top:0;bottom:0;width:4px;background:linear-gradient(#ff2e45,#6c000f)}
#goods>button:after{content:"";position:absolute;right:-24px;top:-24px;width:64px;height:64px;border:1px solid #ffffff10;transform:rotate(45deg);pointer-events:none}
#goods>button b{font-size:16px;color:#fff;letter-spacing:.01em}#goods>button span{font-size:13px;color:#b9aaa4}
#goods>button em{justify-self:start;align-self:end;margin-top:3px;padding:2px 10px;border-radius:5px;background:#000a;border:1px solid #a98424;color:#ffd66a;font-size:13px}
#goods>button:disabled{opacity:1;filter:none}
#goods>button.poor{border-color:#2e2226}#goods>button.poor b,#goods>button.poor span{opacity:.55}#goods>button.poor em{border-color:#5a2028;color:#ff6a70}#goods>button.poor:before{background:#4a2a30}
#goods>button.had{border-color:#2f5a3c}#goods>button.had em{border-color:#3f9a5a;color:#8dffb0}#goods>button.had:before{background:#2f8a4a}
#goods .pips{display:flex;gap:3px;margin-top:1px}#goods .pips i{width:18px;height:5px;background:#3a2a2e;transform:skewX(-20deg)}#goods .pips i.on{background:#ff2e45;box-shadow:0 0 6px #ff2e45}
#goods button:active:not(:disabled){transform:scale(.96);filter:brightness(1.5)}
#shopx{flex:none;margin-bottom:8px;min-height:48px}
#shop #shopx,#shop #tabs,#shop>h2,#shop>#purse{animation:none}
@media(max-height:480px){#shopt{font-size:20px}#shop:not([hidden]){gap:6px;padding-top:6px}#shop #tabs button{min-height:40px}#shopx{min-height:42px;margin-bottom:5px}#shop>h2,#shop>#purse{align-self:center}#goods{grid-template-columns:repeat(3,minmax(0,1fr))}#goods>button{min-height:84px;padding:7px 8px 7px 12px}#goods>button b{font-size:14px}#goods>button span{font-size:12px;line-height:1.2}}
@media(max-width:480px){#goods{grid-template-columns:1fr 1fr}#goods>button{padding-left:12px}#goods>button b{font-size:14px}#goods>button span{font-size:12px;line-height:1.25}#tabs button{padding:0 9px;font-size:11px}}
#over:not([hidden]){background:radial-gradient(circle at 50% 42%,#4a0008cc,#0a0002f4 70%)}#over h2{color:#ff2e45}
#cards button{background:linear-gradient(155deg,#2b1e23,#0c0809);border-color:#5a2a32}
/* HUD: здоровье */
#hpbox{height:24px;border:1px solid #c9a6a0;border-radius:4px;background:#0c0406e0;box-shadow:0 0 0 2px #000c,0 4px 12px #000a}
#hp,#hpghost{position:absolute;left:0;top:0;width:100%;height:100%;transform-origin:0 0}
#hpghost{background:#f4e0c8;opacity:.85}
#hpbox:after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,#0000 0 calc(10% - 1px),#00000066 calc(10% - 1px) 10%);pointer-events:none}
#hpt{z-index:1;letter-spacing:.05em}
body.low #hpbox{border-color:#ff5060;animation:ui-hpb .9s ease-in-out infinite}@keyframes ui-hpb{50%{box-shadow:0 0 0 2px #000c,0 0 18px #ff1028}}
#coins.bump{display:inline-block;animation:ui-bump .35s ease-out}@keyframes ui-bump{40%{transform:scale(1.5);color:#ffe680}}
#task{border-radius:0 6px 6px 0;font-weight:500;line-height:1.25}
/* боссы */
#boss{position:relative;border:1px solid #8a2a34;border-radius:6px;background:linear-gradient(#14070af0,#080203e0);box-shadow:0 0 0 2px #000a,0 6px 18px #000c;padding:5px 14px 8px}
#boss:before,#boss:after{content:"";position:absolute;top:50%;width:14px;height:14px;margin-top:-7px;background:#c0071c;border:2px solid #f0d0c0;transform:rotate(45deg)}#boss:before{left:-8px}#boss:after{right:-8px}
#bname{color:var(--bone);text-shadow:0 0 10px #ff1028,0 2px 0 #000;font-size:13px}
#boss div{position:relative;height:13px;border-radius:2px;transform:none;background:#170406;border-color:#c9a6a066}
#boss div i{position:absolute;left:0;top:0;width:100%;height:100%}#bossghost{background:#f4e0c8}
#boss div:after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(90deg,#0000 0 calc(25% - 2px),#000c calc(25% - 2px) 25%)}
#boss.hit{animation:ui-bhit .18s}@keyframes ui-bhit{30%{transform:translateX(-3px);filter:brightness(1.6)}70%{transform:translateX(3px)}}
#bpct{position:absolute;right:10px;top:5px;font-size:11px;font-weight:800;opacity:.75}
/* оружие и боезапас */
#swap{min-width:132px;padding:4px 14px 11px;background:linear-gradient(#231519f0,#0b0607f4);border:1px solid #7a3a42;border-radius:6px;font-weight:800;letter-spacing:.03em;overflow:hidden}
#swap:after{content:"";position:absolute;left:8px;right:8px;bottom:5px;height:4px;background:
 repeating-linear-gradient(90deg,#0000 0 calc(100% / var(--n,8) - 2px),#0b0607 calc(100% / var(--n,8) - 2px) calc(100% / var(--n,8))),
 linear-gradient(90deg,var(--ac,#ffd66a) calc(var(--mag,1)*100%),#ffffff20 0)}
#swap.low{border-color:#ff2e45;--ac:#ff2e45;animation:ui-low .7s ease-in-out infinite}@keyframes ui-low{50%{box-shadow:0 0 14px #ff2e45}}
#swap.re{--ac:#8ad0ff}
/* прицел */
#uich{position:absolute;left:50%;top:50%;width:0;height:0;pointer-events:none}
#uich i{position:absolute;width:2px;height:8px;margin:-4px -1px;background:#fff;box-shadow:0 0 3px #000;transform:rotate(var(--a)) translateY(calc(-17px - var(--s,0px)))}
#uich.on i{background:#ff2e45}
#uire{position:absolute;left:50%;top:50%;width:46px;height:46px;margin:-23px;border-radius:50%;pointer-events:none;background:conic-gradient(#8ad0ff calc(var(--p,0)*1turn),#ffffff22 0);-webkit-mask:radial-gradient(#0000 18px,#000 19px);mask:radial-gradient(#0000 18px,#000 19px)}
#uire[hidden],#uiwarn[hidden]{display:none}
#uiwarn{position:absolute;left:0;right:0;top:calc(50% + 34px);text-align:center;font-size:11px;font-weight:800;letter-spacing:.22em;text-transform:uppercase;color:#ff6a70;text-shadow:0 1px 3px #000}
/* маркеры попадания и убийства */
#hm{position:absolute;left:50%;top:50%;width:0;height:0;pointer-events:none;opacity:0;--c:#fff}
#hm i{position:absolute;width:3px;height:11px;margin:-5.5px -1.5px;background:var(--c);box-shadow:0 0 4px #000;transform:rotate(var(--a)) translateY(-15px)}
#hm.kill i{height:17px;width:4px;margin:-8.5px -2px}
#hm b{position:absolute;left:-60px;width:120px;top:-48px;text-align:center;font-size:12px;font-weight:800;letter-spacing:.2em;color:var(--c);text-shadow:0 0 6px #000,0 2px 0 #000}
#feed{position:absolute;right:170px;top:60px;display:flex;flex-direction:column;align-items:flex-end;gap:3px;pointer-events:none}
#feed div{display:flex;gap:6px;align-items:center;padding:2px 8px 2px 14px;font-size:12px;font-weight:500;white-space:nowrap;background:linear-gradient(90deg,#0000,#12040ae6 30%);border-right:3px solid #c0071c;text-shadow:0 1px 2px #000}
#feed div.head{border-right-color:#ffd21f}#feed b{color:#ffd66a;font-size:11px}#feed svg{width:13px;height:13px;fill:#fff}#feed .head svg{fill:#ffd21f}
#streak{position:absolute;left:0;right:0;top:38%;text-align:center;pointer-events:none;opacity:0;font-style:italic;font-weight:800;text-transform:uppercase;text-shadow:0 0 14px #ff1028,0 3px 0 #000,0 -1px 0 #000}
#streak b{display:block;font-size:clamp(22px,7vw,30px);line-height:1.05;letter-spacing:.04em;color:#fff}#streak small{display:block;font-size:10px;letter-spacing:.5em;color:#ff9aa0}
#combo{top:auto;bottom:auto;right:auto;left:14px;top:46%;text-align:left}
/* полоски здоровья над врагами */
#ebars{position:absolute;inset:0;pointer-events:none;overflow:hidden}
#ebars div{position:absolute;left:0;top:0;width:46px;height:5px;margin:-3px 0 0 -23px;background:#120306d0;border:1px solid #000;box-shadow:0 0 0 1px #ffffff30;display:none}
#ebars i,#ebars u{position:absolute;left:0;top:0;bottom:0;width:100%;transform-origin:0 0}#ebars u{background:#f4e0c8}#ebars i{background:linear-gradient(#ff5a68,#a00014)}
#ebars span{position:absolute;left:50%;bottom:7px;translate:-50% 0;font-size:10px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;white-space:nowrap;color:#ffd0c8;text-shadow:0 1px 2px #000,0 0 6px #000}
#ebars div.mini{width:82px;height:8px;margin:-4px 0 0 -41px;box-shadow:0 0 0 1px #ff5060,0 0 8px #ff1028}
/* кнопки */
.ab,#fire,#jump{box-shadow:0 0 0 3px #0b0507cc,0 0 0 4px #8a3a44aa,0 7px 14px #000c,inset 0 2px 0 #ffffff38,inset 0 -8px 14px #0009}
.ab.ready{animation:ui-ready .6s ease-out}@keyframes ui-ready{0%{filter:brightness(2.6);transform:scale(1.18)}100%{filter:none;transform:none}}
#ripples i{position:fixed;border-radius:50%;border:2px solid #fff;pointer-events:none;opacity:0;z-index:8}
/* урон и мало здоровья */
#lowfx{position:fixed;inset:0;pointer-events:none;opacity:0;z-index:1;background-size:100% 100%;transition:opacity .4s}
#lowfx.beat{animation:ui-beat 1s ease-out}@keyframes ui-beat{8%{filter:brightness(1.8)}20%{filter:none}30%{filter:brightness(1.5)}}
#claws{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;opacity:0;z-index:2}
#mzl{position:fixed;inset:0;pointer-events:none;opacity:0;background:radial-gradient(circle at 50% 62%,#ffb05033,#ff801818 30%,#0000 62%)}
/* заставки */
#card{position:fixed;left:50%;width:min(540px,92vw);translate:-50% 0;top:14%;z-index:39;pointer-events:none;text-align:center;padding:12px 0 14px;opacity:0;background:linear-gradient(90deg,#0000,#070203ee 22% 78%,#0000)}
#card:before,#card:after{content:"";position:absolute;left:12%;right:12%;height:2px;background:linear-gradient(90deg,#0000,#e0142c 30% 70%,#0000)}#card:before{top:0}#card:after{bottom:0}
#card small{display:block;font-size:12px;letter-spacing:.55em;text-transform:uppercase;color:#ff6a70}
#card b{display:block;font-size:clamp(30px,8vw,52px);line-height:1.1;font-style:italic;text-transform:uppercase;letter-spacing:.06em;color:var(--bone);text-shadow:0 0 22px #ff1028,0 4px 0 #000}
body.carding #chat,body.carding #msg,body.carding #boss{visibility:hidden}body.carding #streak{margin-top:34px}body.carding #feed{visibility:hidden}
#card span{display:block;font-size:13px;font-style:italic;opacity:.8;padding:0 20px}
#card.red{background:linear-gradient(90deg,#0000,#3a0008f2 18% 82%,#0000)}#card.red small{color:#ffd0c8}
#wipe{position:fixed;inset:0;z-index:36;pointer-events:none;opacity:0;background:#060103}
@media(max-height:480px){#card{top:22%;padding:7px 0 9px}#card b{font-size:32px}#card span{font-size:12px}}
/* раскладка на телефоне */
@media(max-height:480px){#chat:not([hidden]){top:104px;max-width:290px}#feed{right:172px;top:58px}#streak b{font-size:26px}}
@media(orientation:portrait){#talk{bottom:364px}#feed{right:auto;left:8px;top:46%;align-items:flex-start}#feed div{border-right:0;border-left:3px solid #c0071c;padding:2px 14px 2px 8px;background:linear-gradient(90deg,#12040ae6 70%,#0000)}#feed div.head{border-left-color:#ffd21f}#combo{left:auto;right:14px;text-align:center;top:28%}#streak{top:38%}}
body.lite .big:after,body.lite #menu:after,body.lite #swap.low,body.lite #hpbox{animation:none}
body.lite .ab,body.lite #fire,body.lite #jump{box-shadow:0 0 0 2px #0b0507cc,0 0 0 3px #8a3a44aa!important}
body.lite #goods>button{box-shadow:none}
`;
const style=document.createElement('style');style.id='ui2css';style.textContent=css;document.head.append(style);
const E=(tag,id,html,par=document.body)=>{const e=document.createElement(tag);if(id)e.id=id;if(html)e.innerHTML=html;par.append(e);return e};
const play=()=>S.mode==='play';
const anim=(e,k,o)=>{e.getAnimations?.().forEach(a_=>a_.cancel());return e.animate(k,o)};

// ================= ЭЛЕМЕНТЫ =================
const hud_=$('hud');
const ghost=document.createElement('div');ghost.id='hpghost';$('hpbox').prepend(ghost);
const bossBar=$('bosshp').parentNode,bghost=document.createElement('i');bghost.id='bossghost';bossBar.prepend(bghost);
const bpct=E('small','bpct','',$('boss'));
const ch=E('div','uich','<i style="--a:0deg"></i><i style="--a:90deg"></i><i style="--a:180deg"></i><i style="--a:270deg"></i>',hud_);
const reRing=E('div','uire','',hud_);reRing.hidden=true;
const warn=E('div','uiwarn','',hud_);warn.hidden=true;
const hm=E('div','hm','<i style="--a:45deg"></i><i style="--a:135deg"></i><i style="--a:225deg"></i><i style="--a:315deg"></i><b></b>',hud_),hmText=hm.querySelector('b');
const feed=E('div','feed','',hud_),streakEl=E('div','streak','<b></b><small></small>',hud_),ebars=E('div','ebars','',hud_),ripples=E('div','ripples');
const lowfx=E('div','lowfx'),mzl=E('div','mzl'),card=E('div','card','<small></small><b></b><span></span>'),wipe=E('div','wipe');
const NS='http://www.w3.org/2000/svg';
const claws=document.createElementNS(NS,'svg');claws.id='claws';claws.setAttribute('viewBox','0 0 100 100');claws.setAttribute('preserveAspectRatio','none');
claws.innerHTML='<g fill="#8a0010" stroke="#ff2030" stroke-width=".25"><path d="M8 6Q34 32 48 78Q28 40 5 10z"/><path d="M19 3Q48 30 60 82Q40 36 15 6z"/><path d="M32 4Q58 30 68 70Q52 34 28 7z"/></g>';document.body.append(claws);
// кровавые прожилки по краям при малом здоровье: рисуются один раз
{const c=document.createElement('canvas');c.width=c.height=384;const x=c.getContext('2d');const g=x.createRadialGradient(192,192,90,192,192,270);g.addColorStop(0,'rgba(90,0,8,0)');g.addColorStop(.6,'rgba(110,0,10,.45)');g.addColorStop(1,'rgba(50,0,4,.95)');x.fillStyle=g;x.fillRect(0,0,384,384);
 x.strokeStyle='rgba(120,0,14,.85)';x.lineCap='round';const vein=(px,py,an,w,n)=>{for(let i=0;i<n;i++){const nx=px+Math.cos(an)*13,ny=py+Math.sin(an)*13;x.lineWidth=w*(1-i/n)+.4;x.beginPath();x.moveTo(px,py);x.lineTo(nx,ny);x.stroke();px=nx;py=ny;an+=rnd(.55,-.55);if(w>2&&Math.random()<.25)vein(px,py,an+rnd(1.4,-1.4),w*.55,n-i)}};
 for(let i=0;i<22;i++){const an=i/22*6.2832+rnd(.2,-.2),px=192+Math.cos(an)*270,py=192+Math.sin(an)*270;vein(clamp(px,0,384),clamp(py,0,384),an+Math.PI,rnd(5,2.5),Math.floor(rnd(10,5)))}
 lowfx.style.backgroundImage=`url(${c.toDataURL()})`}

// ================= ЗВУК =================
const last={};const gate=(k,ms)=>{const n=performance.now();if(n-(last[k]||0)<ms)return false;last[k]=n;return true};
const live_=()=>ac&&opt.snd&&ac.state==='running';
const T=(...q)=>{if(live_())tone(...q)},N=(...q)=>{if(live_())nz(...q)};
const A={
 shot(w){if(!live_()||!gate('lay',45))return;
  if(w==='shotgun'){T('sine',85,28,.34,.55);N('lowpass',700,60,.55,.3,.02,true);N('bandpass',3000,1400,.04,.12,.3,false,5);N('bandpass',1700,900,.05,.14,.44,false,5)}
  else if(w==='rifle'){T('sine',130,48,.09,.3);N('highpass',5200,3000,.025,.14);N('bandpass',600,200,.2,.08,.03,true,1.5)}
  else if(w==='crossbow'){N('bandpass',2400,500,.16,.2,0,false,4)}
  else{T('sine',110,36,.14,.36);N('highpass',4000,2500,.02,.12);N('bandpass',800,200,.34,.07,.04,true,1.2)}},
 casing(w){const d=rnd(.55,.38),f=w==='shotgun'?900:rnd(5200,3900);T('triangle',f,f*.93,.05,.035,d);T('triangle',f*1.31,f*1.2,.06,.024,d+rnd(.11,.07))},
 hit(crit){if(!gate('hit',55))return;T('square',crit?2600:1500,crit?1700:900,.035,crit?.085:.055);if(crit){N('lowpass',2600,200,.14,.32,.01);N('bandpass',900,300,.12,.22,.03,false,7);T('triangle',3100,2900,.22,.05,.02,true)}},
 kill(){if(!gate('kill',70))return;T('sine',95,36,.2,.3);N('lowpass',900,90,.18,.22);T('square',760,380,.05,.05,.02)},
 streak(n){const b=110*Math.pow(1.122,Math.min(6,n));for(const[m,d]of[[1,0],[1.5,.07],[2.12,.14]]){T('sawtooth',b*m,b*m*.985,.55,.075,d,true);T('square',b*m*2,b*m*1.96,.18,.03,d)}T('sine',b/2,28,.7,.4);N('lowpass',1200,80,.6,.2,0,true)},
 impact(metal){if(!gate('imp',90))return;if(metal){T('triangle',rnd(3400,2200),900,.14,.05,0,true)}N('bandpass',rnd(2600,1400),500,.07,.12,0,false,2)},
 reload(dur,w){N('highpass',2600,1500,.04,.22,.02);T('square',300,200,.05,.06,.02);if(w==='shotgun'){for(let i=1;i<4;i++){N('bandpass',1500,800,.06,.2,dur*i/4.4,false,5);T('square',420,260,.04,.04,dur*i/4.4)}}else{N('bandpass',900,500,.09,.24,dur*.55,false,4);T('square',220,140,.07,.08,dur*.55)}N('bandpass',2800,1600,.05,.26,dur*.86,false,6);N('bandpass',1800,1200,.05,.26,dur*.93,false,6)},
 ready(){if(!gate('rdy',300))return;T('sine',660,990,.12,.05);T('sine',990,1320,.16,.035,.07,true)},
 ui(){T('square',520,300,.035,.05);N('lowpass',1800,300,.05,.1)},
 card(){T('sine',55,34,1.8,.45,0,true);T('sawtooth',82,80,1.3,.07,.05,true);T('sawtooth',87,84,1.3,.06,.05,true);N('lowpass',500,60,1.4,.28,0,true)},
 warn(){for(const d of[0,.38]){T('sawtooth',110,104,.34,.11,d,true);T('sawtooth',156,148,.34,.09,d,true);T('sine',55,40,.3,.3,d)}},
 beat(k){T('sine',66,38,.14,.5*k);T('sine',58,34,.18,.38*k,.19)},
 creak(){T('sawtooth',rnd(150,90),rnd(70,50),rnd(1.1,.6),.025,0,true)},
 far(){const r=Math.random();if(r<.34){T('sawtooth',rnd(230,170),90,1.3,.022,0,true);T('sawtooth',rnd(300,240),120,1.1,.012,.1,true)}else if(r<.67){N('lowpass',260,40,2.6,.22,0,true)}else{for(let i=0;i<3;i++)T('square',rnd(900,700),420,.09,.012,i*.17,true)}}};
// кнопки меню щёлкают
addEventListener('pointerdown',e=>{const b=e.target.closest?.('button');if(!b)return;if(!play()&&!b.disabled){audio();A.ui()}},true);
// фоновый слой: ветер и низкий гул, который густеет, когда враги близко
let amb=null;
function ambient(){if(amb||!ac||!noise)return;const out=ac.createGain();out.gain.value=0;out.connect(bus);
 const s=ac.createBufferSource();s.buffer=noise;s.loop=true;const f=ac.createBiquadFilter();f.type='bandpass';f.frequency.value=320;f.Q.value=.8;const wg=ac.createGain();wg.gain.value=.07;s.connect(f);f.connect(wg);wg.connect(out);
 const lfo=ac.createOscillator(),lg=ac.createGain();lfo.frequency.value=.09;lg.gain.value=170;lfo.connect(lg);lg.connect(f.frequency);
 const dg=ac.createGain();dg.gain.value=0;const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=180;dg.connect(lp);lp.connect(out);
 for(const hz of[41,43.7,61.5]){const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=hz;o.connect(dg);o.start()}
 s.start();lfo.start();amb={out,dg}}
let farT=6,beatT=0;
setInterval(()=>{if(!ac||ac.state!=='running')return;ambient();if(!amb)return;const n=ac.currentTime,on=opt.snd&&!document.hidden&&(S.mode==='play'||S.mode==='cine'||S.mode==='menu');
 amb.out.gain.setTargetAtTime(on?(play()?.55:.35):0,n,.5);
 let near=0,boss=0;if(play())for(const e of foes){if(e.k.fixed)continue;const d=e.m.g.position.distanceTo(pos);if(d<16)near+=1-d/16;if(e.k.big&&d<30)boss=1}
 amb.dg.gain.setTargetAtTime(Math.min(.16,near*.03+boss*.1),n,.8);
 if(on&&(farT-=.25)<0){farT=rnd(14,6);(Math.random()<.3?A.creak:A.far)()}
 if(play()&&S.hp>0&&S.hp<st.max*.3&&(beatT-=.25)<=0){const k=1-S.hp/(st.max*.3);beatT=k>.5?.75:1;A.beat(.55+k*.45);lowfx.classList.remove('beat');lowfx.offsetWidth;lowfx.classList.add('beat')}},250);

// ================= МАРКЕРЫ, ЛЕНТА, СЕРИИ =================
function marker(kind,text=''){const c=kind==='kill'?'#ff2e45':kind==='crit'?'#ffd21f':kind==='headkill'?'#ffd21f':'#ffffff',k=kind==='kill'||kind==='headkill';
 hm.style.setProperty('--c',c);hm.classList.toggle('kill',k);if(text||gate('hmt',400))hmText.textContent=text;
 anim(hm,[{opacity:1,transform:`scale(${k?1.9:1.45}) rotate(${k?rnd(12,-12):0}deg)`},{opacity:1,transform:'scale(1)',offset:k?.3:.45},{opacity:0,transform:'scale(.9)'}],{duration:k?480:200,easing:'ease-out'})}
const NAME={zombie:'Заражённый',spider:'Паук',fly:'Летун',brute:'Громила',bruiser:'Палач',ghost:'Призрак',soldier:'Солдат',runner:'Бегун',crawler:'Ползун',bloater:'Раздутый',spitter:'Плевун',screamer:'Крикун',riot:'Щитоносец',shield:'Щитоносец',leaper:'Прыгун',dog:'Пёс',bomber:'Подрывник',medic:'Санитар',caller:'Зазывала',playdead:'Притворщик',mimic:'Подражатель',voice:'Голос',gold:'Золотой',wild:'Дикий',drone:'Дрон',burner:'Поджигатель',burrow:'Копатель',leech:'Пиявка',twin:'Близнец',prism:'Призма',thief:'Вор',pure:'Чистый',turret:'Турель',shade:'Тень',core:'Ядро'};
const nameFor=e=>e.k.name||NAME[e.kind]||'Заражённый';
const SKULL='<svg viewBox="0 0 16 16"><path d="M8 1C4 1 2 3.6 2 6.8c0 2 .9 3.2 2 4V14h2v-2h1v2h2v-2h1v2h2v-3.200c1.1-.8 2-2 2-4C14 3.600 12 1 8 1zM5.500 9a1.600 1.600 0 1 1 0-3.200 1.600 1.600 0 0 1 0 3.200zm5 0a1.600 1.600 0 1 1 0-3.200 1.600 1.600 0 0 1 0 3.200z"/></svg>';
const rows=[];
function feedRow(e,head,pay){const d=document.createElement('div');d.className=head?'head':'';d.innerHTML=SKULL+`<span></span><b></b>`;d.children[1].textContent=nameFor(e)+(head?' · в голову':'');d.children[2].textContent='+'+pay;feed.prepend(d);
 d.animate([{opacity:0,transform:'translateX(30px)'},{opacity:1,transform:'none'}],{duration:220,easing:'ease-out'});rows.push({d,t:2.8});while(rows.length>(innerHeight<481?3:4))rows.shift().d.remove()}
let series=0,seriesT=0;
const STREAK={3:'Тройное убийство',5:'Резня',8:'Кровавая баня',12:'Мясорубка',16:'Неудержимый',22:'Легенда рассвета',30:'Сама смерть'};
function streak(){series=seriesT>0?series+1:1;seriesT=2.6;const t=STREAK[series];if(!t)return;streakEl.firstChild.textContent=t;streakEl.lastChild.textContent=`${series} подряд`;
 anim(streakEl,[{opacity:0,transform:'scale(1.7) skewX(-14deg)'},{opacity:1,transform:'scale(1) skewX(-6deg)',offset:.14},{opacity:1,transform:'scale(1.04) skewX(-6deg)',offset:.82},{opacity:0,transform:'translateY(-18px) skewX(-6deg)'}],{duration:1500,easing:'ease-out'});A.streak(Object.keys(STREAK).indexOf(String(series))+1);buzz([30,30,30])}

// ================= ПОЛОСКИ НАД ВРАГАМИ =================
const bars=Array.from({length:10},()=>{const d=E('div','','<u></u><i></i><span></span>',ebars);return{d,e:null,g:1,on:false}});
const isMini=e=>!e.k.big&&!e.k.fixed&&e.k.hp>=180;
function barFor(e){let q=bars.find(b=>b.e===e);if(q)return q;q=bars.find(b=>!b.e);if(!q){q=bars.reduce((m,b)=>(b.e.barT||0)<(m.e.barT||0)?b:m);if(isMini(q.e)&&!isMini(e))return null}q.e=e;q.g=1;const mini=isMini(e);q.d.className=mini?'mini':'';q.d.children[2].textContent=mini?nameFor(e):'';return q}
function freeBar(q){q.e=null;q.on=false;q.d.style.display='none'}
const v=new V3;
function barsTick(dt){const show=play()&&!S.fin;
 if(show)for(const e of foes)if(isMini(e)&&e.m.g.position.distanceTo(pos)<20)barFor(e);
 for(const q of bars){const e=q.e;if(!e)continue;e.barT=(e.barT||0)-dt;const alive=foes.includes(e);if(!alive||e.k.big||!(e.barT>0||isMini(e)&&e.m.g.position.distanceTo(pos)<22)){freeBar(q);continue}
  const p=e.m.g.position;v.set(p.x,p.y+(e.k.fly?e.m.b.position.y+.6:e.k.h*1.62+.22),p.z).project(camera);const on=show&&v.z<1&&Math.abs(v.x)<1.05&&Math.abs(v.y)<1;
  if(on!==q.on){q.on=on;q.d.style.display=on?'block':'none'}if(!on)continue;
  const k=clamp(e.hp/e.max,0,1);q.g=Math.max(k,q.g-dt*.8);q.d.style.transform=`translate(${(v.x*.5+.5)*innerWidth|0}px,${(.5-v.y*.5)*innerHeight|0}px)`;q.d.children[0].style.transform=`scaleX(${q.g})`;q.d.children[1].style.transform=`scaleX(${k})`}}

// ================= ПОПАДАНИЯ И УБИЙСТВА =================
const dmgPrev=damage;damage=function(e,d,o={}){const was=e.hp,c0=meta.coins;dmgPrev(e,d,o);if(!(was>0)||!(e.hp<was))return;
 const dead=e.hp<=0,head=!!o.crit&&!o.melee,mine=play()&&!e.k.fixed||e.kind==='core';if(!mine)return;
 if(!dead){e.barT=3.5;if(!e.k.big)barFor(e);marker(head||o.black?'crit':'hit',head?'В ГОЛОВУ':'');A.hit(head)}
 else{marker(head?'headkill':'kill',head?'ХЕДШОТ':'');A.hit(head);A.kill();feedRow(e,head,Math.max(0,meta.coins-c0));if(!e.k.fixed)streak()}
 if(e.k.big)bossHit=.18};
let bossHit=0;

// ================= СТРЕЛЬБА: вспышка, гильзы, трассеры, следы =================
const flame=(()=>{const c=document.createElement('canvas');c.width=128;c.height=64;const x=c.getContext('2d');
 const blob=(w,h,col,px)=>{const g=x.createRadialGradient(px,32,1,px,32,w);g.addColorStop(0,col);g.addColorStop(1,'rgba(255,120,20,0)');x.save();x.translate(0,32);x.scale(1,h/w);x.translate(0,-32);x.fillStyle=g;x.fillRect(px-w,32-w,w*2,w*2);x.restore()};
 blob(62,22,'rgba(255,170,40,.95)',60);blob(40,12,'rgba(255,240,180,1)',40);blob(20,18,'rgba(255,255,255,1)',24);return new THREE.CanvasTexture(c)})();
const addMat=o=>new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,...o});
// два скрещённых полотна вдоль ствола
const flG=new THREE.PlaneGeometry(1,.5).translate(.45,0,0).rotateY(-Math.PI/2),flM=addMat({map:flame}),muz=new THREE.Group();
muz.add(new THREE.Mesh(flG,flM));{const q=new THREE.Mesh(flG,flM);q.rotation.z=Math.PI/2;muz.add(q)}muz.visible=false;scene.add(muz);
let muzT=0,kickS=0;
const streakG=new THREE.BoxGeometry(1,1,1),streakM=addMat({color:0xffc060,opacity:.9});
const beams=Array.from({length:16},()=>{const m=new THREE.Mesh(streakG,streakM);m.visible=false;scene.add(m);return{m,a:new V3,d:new V3,len:0,t:0}});let bi=0;
// дыры от пуль — один вызов отрисовки
const holeTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const g=x.createRadialGradient(32,32,3,32,32,26);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.28,'rgba(8,5,4,.95)');g.addColorStop(.45,'rgba(205,190,172,.8)');g.addColorStop(1,'rgba(20,14,10,0)');x.fillStyle=g;x.fillRect(0,0,64,64);x.strokeStyle='rgba(0,0,0,.8)';x.lineWidth=1.5;for(let i=0;i<7;i++){const an=i/7*6.28+rnd(.4,-.4),r=rnd(30,14);x.beginPath();x.moveTo(32,32);x.lineTo(32+Math.cos(an)*r*.55+rnd(3,-3),32+Math.sin(an)*r*.55+rnd(3,-3));x.lineTo(32+Math.cos(an)*r,32+Math.sin(an)*r);x.stroke()}return new THREE.CanvasTexture(c)})();
const HN=70,holes=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:holeTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}),HN);holes.frustumCulled=false;holes.count=0;holes.renderOrder=2;scene.add(holes);
let hn=0;const dummy=new THREE.Object3D,nrm=new V3;
function hole(p,n,size){dummy.position.copy(p).addScaledVector(n,.012+(hn%10)*.0008);dummy.lookAt(v.copy(dummy.position).add(n));dummy.rotateZ(rnd(6.3));dummy.scale.setScalar(size);dummy.updateMatrix();holes.setMatrixAt(hn++%HN,dummy.matrix);holes.count=Math.min(hn,HN);holes.instanceMatrix.needsUpdate=true}
// на чём остановилась пуля: пол, стена или ничего (воздух, враг)
function surface(p){if(p.y<.08)return nrm.set(0,1,0);for(const o of SOL){if(o.on===false||o.barrel||p.y>o.top+.05)continue;const dx=p.x-o.x,dz=p.z-o.z;
  if(o.hx){const ex=Math.abs(dx)-o.hx,ez=Math.abs(dz)-o.hz;if(ex>.1||ez>.1)continue;if(ex>-.1)return nrm.set(Math.sign(dx),0,0);if(ez>-.1)return nrm.set(0,0,Math.sign(dz))}
  else{const d=Math.hypot(dx,dz);if(Math.abs(d-o.r)<.1)return nrm.set(dx/d,0,dz/d)}}return null}
const sparks=Array.from({length:28},()=>{const m=new THREE.Mesh(streakG,streakM);m.visible=false;scene.add(m);return{m,v:new V3,t:0}});let si=0;
function spark(p,n,count){for(let i=0;i<count;i++){const q=sparks[si++%sparks.length];q.m.position.copy(p);q.v.set(n.x*rnd(5,1)+rnd(3,-3),n.y*rnd(5,1)+rnd(3,-1),n.z*rnd(5,1)+rnd(3,-3));q.t=rnd(.28,.12);q.m.visible=true}}
// видимая стена может выступать перед коллизией: уточняем точку лучом по уровню (не больше 5 лучей за 90 мс)
const rc=new THREE.Raycaster,rcv=new V3,rcd=new V3;rc.camera=camera;let solids=null,rays=0,rayAt=0;
function onWall(p,d,n){const now=performance.now();if(now-rayAt>90){rayAt=now;rays=0}if(++rays>5)return false;if(!solids){solids=[];levelG.updateMatrixWorld(true);levelG.traverse(o=>{if(o.isMesh&&!o.material.transparent)solids.push(o)})}
 rc.set(rcv.copy(p).addScaledVector(d,-.9),d);rc.far=1.4;const h=rc.intersectObjects(solids,false)[0];if(!h)return false;p.copy(h.point);if(h.face&&!h.object.isInstancedMesh){n.copy(h.face.normal).transformDirection(h.object.matrixWorld);if(n.dot(d)>0)n.negate()}return true}
const hitP=new V3;
const tracerPrev=tracer;tracer=function(from,to){tracerPrev(from,to);const q=beams[bi++%beams.length];q.a.copy(from);q.d.copy(to).sub(from);q.len=q.d.length();if(q.len<.5)return;q.d.multiplyScalar(1/q.len);q.t=0;q.m.visible=true;q.m.lookAt(v.copy(q.m.position).add(q.d));
 if(q.len<60){const n=surface(to);if(n){const wall=n.y<.5;hitP.copy(to);if(!wall||onWall(hitP,rcd.copy(q.d),n)){hole(hitP,n,rnd(.26,.18));spark(hitP,n,wall?4:2);burst(hitP,3,wall?0x8a8078:0x50463c,1.6,.055);A.impact(wall)}}}};
function place(q){const h=Math.min(q.len,q.t*130),l=Math.min(2.4,h,q.len);const tail=h-l;q.m.position.copy(q.a).addScaledVector(q.d,tail+l/2);q.m.scale.set(.022,.022,Math.max(.01,l))}
const firePrev=fire;fire=function(t){const c0=S.cool;firePrev(t);const w=S.w,def=WPN[w];if(!(S.cool>c0)||def.melee)return;
 A.shot(w);if(w!=='crossbow')A.casing(w);
 hero.g.updateMatrixWorld(true);hero.muz.getWorldPosition(muz.position);if(t&&foes.concat(dying).includes(t))center(t,v);else v.copy(camera.position).addScaledVector(dir,30);muz.lookAt(v);
 if(w!=='crossbow'){const big=w==='shotgun';muzT=.06;muz.visible=true;muz.scale.setScalar(big?1.9:w==='rifle'?1:1.15);muz.scale.x*=rnd(1.25,.8);muz.scale.y*=rnd(1.25,.8);muz.rotateZ(rnd(6.3));
  anim(mzl,[{opacity:big?1:.55},{opacity:0}],{duration:big?180:90})}
 kickS=Math.min(16,kickS+(w==='shotgun'?14:w==='rifle'?4:8))};

// ================= УРОН ПО ГЕРОЮ =================
const hurtPrev=hurt;hurt=function(d){const h=S.hp;hurtPrev(d);if(S.hp>=h||!play())return;
 anim($('hpbox'),[{transform:'skewX(-12deg) translateX(-7px)'},{transform:'skewX(-12deg) translateX(6px)'},{transform:'skewX(-12deg)'}],{duration:220});
 if(h-S.hp>=14){claws.style.transform=Math.random()<.5?'scaleX(-1)':'none';claws.animate([{opacity:.9,clipPath:'inset(0 0 100% 0)'},{opacity:.9,clipPath:'inset(0 0 0% 0)',offset:.16},{opacity:.7,offset:.5},{opacity:0,clipPath:'inset(0)'}],{duration:1000})}};

// ================= ЗАСТАВКИ =================
function showCard(small,big,sub='',dur=2800,red=false){card.children[0].textContent=small;card.children[1].textContent=big;card.children[2].textContent=sub;card.classList.toggle('red',red);
 anim(card,[{opacity:0,clipPath:'inset(0 50% 0 50%)'},{opacity:1,clipPath:'inset(0 0% 0 0%)',offset:.12},{opacity:1,clipPath:'inset(0)',offset:.85},{opacity:0,clipPath:'inset(0)',transform:'translateY(-14px)'}],{duration:dur,easing:'ease-out'});document.body.classList.add('carding');clearTimeout(cardT);cardT=setTimeout(hideCard,dur)}
let cardT;const hideCard=()=>{clearTimeout(cardT);document.body.classList.remove('carding');card.getAnimations?.().forEach(a_=>a_.cancel())};
const ROM=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
const TAG=['Деревья помнят крики','Огни горят. Людей нет','Внизу темнота дышит','Палаты не пустуют','Назад дороги нет','Здесь всё началось','Бумага не умеет врать','Пепел вместо снега','Рассвет уже близко'];
const sayPrev=say;say=function(t,ms){const m=/^Глава (\d+)\. (.+)$/.exec(t);if(m){showCard('Глава '+(ROM[m[1]-1]||m[1]),m[2],TAG[m[1]-1]||'',3000);A.card();return}
 const w=/^Волна (\d+)$/.exec(t);if(w){showCard('Выживание','Волна '+w[1],+w[1]%5?'Они идут':'Идёт кто-то большой',2000,!(+w[1]%5));A.card();return}
 sayPrev(t,ms)};
const spawnPrev=spawn;spawn=function(kind,at){const e=spawnPrev(kind,at);
 if(e.k.big){setTimeout(()=>{if(play()&&foes.includes(e)){showCard('⚠ Угроза ⚠',nameFor(e),'',2200,true);A.warn()}},card.getAnimations?.().length?3000:200)}
 else if(isMini(e)&&gate('mini',9000)&&play()){showCard('Опасный враг',nameFor(e),'',1600,true);A.warn()}
 return e};
const donePrev=chapterDone;chapterDone=function(){const n=S.ch,name=CH[n]?.name;donePrev();A.card();if(S.mode!=='pick')showCard('Глава '+(ROM[n]||n+1)+' пройдена',name||'','+100 монет',2200)};
const modePrev=setMode;setMode=function(m){const was=S.mode;modePrev(m);
 if(m!=='play'){if(m!=='cine')hideCard();mzl.getAnimations?.().forEach(a_=>a_.cancel())}
 if(m!==was&&(m==='over'||m==='menu'||m==='play'&&was!=='pause'&&was!=='shop'&&was!=='count'))anim(wipe,[{opacity:m==='over'?0:1},{opacity:m==='over'?.7:0,offset:m==='over'?.3:1},{opacity:0}],{duration:m==='over'?900:600,easing:'ease-out'})};

// ================= МАГАЗИН: состояния и уровни на карточках =================
const goods=$('goods');
function dressShop(){for(const b of goods.children){if(b.tagName!=='BUTTON'||b.dataset.ui)continue;b.dataset.ui=1;const em=b.querySelector('em'),span=b.querySelector('span');
  if(b.disabled){if(em&&/монет/.test(em.textContent)){b.classList.add('poor');const need=parseInt(em.textContent)-meta.coins;if(need>0)em.textContent+=` · не хватает ${need}`}else b.classList.add('had')}
  const m=span&&/(?:Уровень|уровень) (\d+) из (\d+)/.exec(span.textContent);if(m&&+m[2]<=10){const p=document.createElement('span');p.className='pips';for(let i=0;i<+m[2];i++){const q=document.createElement('i');if(i<+m[1])q.className='on';p.append(q)}b.insertBefore(p,em)}}
 const p=$('purse'),t=p.textContent;if(p.dataset.v&&p.dataset.v!==t)anim(p,[{transform:'scale(1.25)',filter:'brightness(1.8)'},{transform:'none'}],{duration:320});p.dataset.v=t}
new MutationObserver(dressShop).observe(goods,{childList:true});

// ================= КНОПКИ: волна от нажатия =================
const rips=Array.from({length:5},()=>E('i','','',ripples));let ri=0;
hud_.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||editing)return;const r=b.getBoundingClientRect(),q=rips[ri++%rips.length];Object.assign(q.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',borderRadius:b.id==='swap'||b.id==='talk'?'10px':'50%'});
 anim(q,[{opacity:.9,transform:'scale(1)'},{opacity:0,transform:'scale(1.55)'}],{duration:340,easing:'ease-out'})},true);

// ================= HUD КАЖДЫЙ КАДР =================
let coinsWas=-1;
const hudPrev=hudCombat;hudCombat=function(){hudPrev();
 for(const id of BTN){const e=$('ab-'+id);if(!e||e.hidden){if(e)e._w=false;continue}const w=e.classList.contains('wait');if(e._w&&!w){e.classList.remove('ready');e.offsetWidth;e.classList.add('ready');A.ready()}else if(w)e.classList.remove('ready');e._w=w}
 if(meta.coins!==coinsWas){if(coinsWas>=0&&meta.coins>coinsWas){const c=$('coins');c.classList.remove('bump');c.offsetWidth;c.classList.add('bump')}coinsWas=meta.coins}};
let reWas=0,emptyT=0;const sw=$('swap'),cache={};
const css_=(el_,k,val)=>{const key=el_.id+k;if(cache[key]!==val){cache[key]=val;el_.style.setProperty(k,val)}};
function hudTick(dt){const w=WPN[S.w],gun=w&&!w.melee,mag=gun?meta.mag[S.w]||0:0,size=gun?magSize(S.w):1,re=S.reloadT>0;
 if(re&&!(reWas>0))A.reload(w.re,S.w);reWas=S.reloadT;
 css_(sw,'--mag',(gun?re?1-S.reloadT/w.re:mag/size:1).toFixed(2));css_(sw,'--n',String(gun&&!re?Math.max(1,size):1));
 const low=gun&&!re&&mag<=Math.ceil(size*.25)&&size>1,dry=gun&&!(mag>0)&&!(meta.res[S.w]>0);sw.classList.toggle('low',low||dry);sw.classList.toggle('re',re);
 reRing.hidden=!(re&&gun);if(!reRing.hidden)css_(reRing,'--p',(1-S.reloadT/w.re).toFixed(2));
 const msg=re?'':dry?'Нет патронов':low?'Мало патронов':'';if(warn.textContent!==msg)warn.textContent=msg;warn.hidden=!msg;
 ch.style.display=gun?'':'none';ch.classList.toggle('on',$('cross').classList.contains('on'));kickS*=Math.pow(.004,dt);css_(ch,'--s',Math.round(kickS+Math.min(4,Math.hypot(vel.x,vel.z)*.7))+'px');
 const hpk=clamp(S.hp/st.max,0,1);hpG=hpk>hpG?hpk:Math.max(hpk,hpG-dt*(S.inv>0?.08:.55));css_(ghost,'transform',`scaleX(${hpG.toFixed(3)})`);
 const boss=foes.find(e=>e.k.big);if(boss){const k=clamp(boss.hp/boss.max,0,1);if(boss!==bossWas){bossWas=boss;bossG=k}bossG=k>bossG?k:Math.max(k,bossG-dt*.22);css_(bghost,'transform',`scaleX(${bossG.toFixed(3)})`);const t=Math.ceil(k*100)+'%';if(bpct.textContent!==t)bpct.textContent=t;
  if(bossHit>0&&gate('bshake',220)){const b=$('boss');b.classList.remove('hit');b.offsetWidth;b.classList.add('hit')}}else bossWas=null;bossHit=0;
 const lk=S.hp>0&&S.hp<st.max*.35?(1-S.hp/(st.max*.35))*.6+.2:0;css_(lowfx,'opacity',lk.toFixed(2))}
let hpG=1,bossG=1,bossWas=null;
const fxPrev=fxTick;fxTick=function(dt){fxPrev(dt);const rd=Math.min(.05,S.stop>0?dt*20:dt);
 if(muzT>0&&(muzT-=rd)<=0)muz.visible=false;
 for(const q of beams)if(q.m.visible){q.t+=rd;if(q.t*130>q.len+1.2)q.m.visible=false;else place(q)}
 for(const q of sparks)if(q.m.visible){q.t-=rd;if(q.t<=0){q.m.visible=false;continue}q.v.y-=14*rd;q.m.position.addScaledVector(q.v,rd);q.m.lookAt(v.copy(q.m.position).add(q.v));q.m.scale.set(.016,.016,Math.min(.35,q.v.length()*.04))}
 holes.scale.y=levelG.scale.y;holes.visible=!S.fin;
 for(const r of[...rows]){r.t-=rd;if(r.t<.4)r.d.style.opacity=Math.max(0,r.t/.4);if(r.t<=0){r.d.remove();rows.splice(rows.indexOf(r),1)}}
 if(seriesT>0)seriesT-=dt;barsTick(rd);
 if(play())hudTick(rd);else{lowfx.style.opacity=0;cache.lowfxopacity='0'}};
const resetPrev=resetCombat;resetCombat=function(){resetPrev();series=seriesT=0;kickS=muzT=0;reWas=0;hpG=1;bossWas=null;muz.visible=false;for(const q of beams)q.m.visible=false;for(const q of sparks)q.m.visible=false;hn=0;holes.count=0;solids=null;
 for(const r of rows.splice(0))r.d.remove();bars.forEach(freeBar);for(const el_ of[hm,streakEl,mzl,claws])el_.getAnimations?.().forEach(a_=>a_.cancel());warn.hidden=reRing.hidden=true};
window.UI2={card:showCard,marker,feed:feedRow,sound:A};
})();
