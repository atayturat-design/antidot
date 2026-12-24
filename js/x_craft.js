// Рюкзак: хлам для крафта, аптечки, патроны; крафт и облики героя.
(()=>{
const JUNK={scrap:['Металлолом','#9fb0c4'],cloth:['Тряпки','#d8c8a8'],chem:['Химия','#8ae070'],part:['Детали','#ffc060']};
const inv=()=>{const v=meta.inv||(meta.inv={});for(const k of['scrap','cloth','chem','part','med','bandage'])v[k]=v[k]||0;return v};
const duel=()=>window.XNET?.N.on&&XNET.N.mode==='duel';
const costText=c=>Object.entries(c).map(([k,n])=>`${JUNK[k][0].toLowerCase()} ${Math.min(inv()[k],n)}/${n}`).join(', ');
const can=c=>Object.entries(c).every(([k,n])=>inv()[k]>=n),pay=c=>{for(const[k,n]of Object.entries(c))inv()[k]-=n};

// ---------- облики ----------
// палитра модели: кожа, куртка, штаны, обувь, повязка, тьма, снаряжение, волосы, металл
const BLK=[0x09090b,0x08090b,0x07080a,0x050607,0x09090b,0x050607,0x0a0b0e,0x060506,0x0c0d10];
const P=(jacket,pants,band,gear,boots=0x050607)=>{const p=BLK.slice();p[1]=jacket;p[2]=pants;p[3]=boots;p[4]=band;p[6]=gear;return p};
const toon={},tm=c=>toon[c]||(toon[c]=mat(c,.5)),gm=c=>new THREE.MeshBasicMaterial({color:c,fog:false});
const SKINS={
 base:{n:'Чёрный',d:'Обычный облик',pal:BLK},
 ash:{n:'Пепельный плащ',d:'Из магазина',pal:P(0x3a3a44,0x16161c,0xd01f2c,0x22222a),shop:1},
 blood:{n:'Алая куртка',d:'Из магазина',pal:P(0x5a0a10,0x0c0a0c,0xf5f0e6,0x1a0c0e),shop:1},
 dawn:{n:'Куртка рассвета',d:'Из магазина',pal:P(0x9a5414,0x1a120a,0x7dffb0,0x2a1c10),shop:1},
 stalker:{n:'Сталкер',d:'Противогаз и рюкзак',cost:{cloth:6,scrap:4,part:2},pal:P(0x26341c,0x1a2012,0x5a6a2a,0x3a3018,0x1c140a),
  head(a){a(ball,tm(0x14180e),0,.0,.12,.12,.11,.1);for(const s of[-1,1])a(ball,gm(0xa8e070),s*.065,.06,.165,.035,.035,.02);a(cyl,tm(0x3a4028),0,-.06,.2,.055,.07,.055,1.57)},
  body(a){a(cube,tm(0x3a3018),0,.3,-.31,.34,.4,.18);a(cube,tm(0x26200e),0,.44,-.41,.28,.1,.05);a(cyl,tm(0x2a3420),0,.55,-.3,.075,.36,.075,0,0,1.57)}},
 medic:{n:'Полевой врач',d:'Белый халат с крестом',cost:{cloth:8,chem:4},pal:P(0xc8ccd0,0x3a4048,0xb41622,0x8a9098,0x14171c),
  body(a){a(cube,tm(0xc8ccd0),0,-.14,-.02,.46,.3,.3);for(const s of[1,-1]){a(cube,gm(0xc01020),0,.32,s*.205-.02,.16,.052,.012);a(cube,gm(0xc01020),0,.32,s*.207-.02,.052,.16,.012)}a(cube,tm(0x8a1018),.24,.05,0,.1,.16,.14)}},
 hazmat:{n:'Защитный комбинезон',d:'Жёлтый, с маской-щитком',cost:{cloth:6,chem:6},pal:P(0xb8900a,0x8a6c08,0x101010,0x2a2a2a,0x141414),
  head(a){a(ball,tm(0xb8900a),0,.06,-.02,.225,.235,.215);a(cube,gm(0x8ad8ff),0,.04,.19,.22,.11,.03)},
  body(a){for(const s of[-1,1])a(cyl,tm(0x4a5058),s*.1,.3,-.3,.085,.4,.085);a(cube,tm(0x101010),0,.02,0,.48,.07,.36)}},
 guard:{n:'Бронекостюм',d:'Шлем и наплечники',cost:{scrap:10,part:4},pal:P(0x141c30,0x0c101c,0x3a6ab0,0x2a3448),
  head(a){a(ball,tm(0x222c40),0,.1,0,.215,.17,.225);a(cube,gm(0x60c8ff),0,.065,.2,.26,.04,.02)},
  body(a){for(const s of[-1,1]){a(ball,tm(0x2a3448),s*.31,.52,0,.16,.1,.17);a(cube,tm(0x4a5870),s*.31,.6,0,.14,.03,.2)}a(cube,tm(0x222c40),0,.3,.19,.34,.3,.06)}},
 night:{n:'Ночной охотник',d:'Горящие глаза и шипы',cost:{part:6,chem:4,scrap:4},pal:P(0x0c0610,0x08050a,0x6a0a14,0x140a18),
  head(a){for(const s of[-1,1])a(ball,gm(0xff2030),s*.062,.055,.175,.028,.018,.015);for(let i=0;i<3;i++)a(cube,tm(0x1a0c20),0,.23-i*.03,-.03-i*.09,.03,.14,.05,-.6-i*.3)},
  body(a){for(const s of[-1,1])for(let i=0;i<3;i++)a(cube,tm(0x1a0c20),s*(.27+i*.05),.58-i*.02,-.03,.035,.17-i*.02,.05,0,0,-s*.55);a(cube,tm(0x3a0610),0,.0,-.24,.4,.6,.03,.18)}}};
function apply(h,id){const s=SKINS[id]||SKINS.base;for(const q of h.skinfx||[])q.parent?.remove(q);h.skinfx=[];
 window.BL?.dress?.(h,s.pal);
 const add=bone=>(geo,m,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0)=>{const q=mk(bone,geo,m,x,y,z,sx,sy,sz,rx,ry,rz);q.userData.keep=true;q.userData.noflash=true;h.skinfx.push(q)};
 if(h.head)s.head?.(add(h.head));if(h.t)s.body?.(add(h.t));h.skin=id}
const dressPrev=dress;dress=function(){dressPrev();apply(hero,meta.wear)};
window.SKINS={list:SKINS,apply};

// ---------- добыча ----------
const toast=document.createElement('div');toast.id='junk';document.body.append(toast);let tt=0,sum={};
function give(k,n=1){inv()[k]+=n;sum[k]=(sum[k]||0)+n;toast.textContent=Object.entries(sum).map(([q,v])=>`+${v} ${(JUNK[q]?.[0]||(q==='med'?'Аптечка':'Бинт')).toLowerCase()}`).join('  ');
 toast.style.opacity=1;clearTimeout(tt);tt=setTimeout(()=>{toast.style.opacity=0;sum={};save()},1800)}
const roll=()=>{const r=Math.random();return r<.36?'scrap':r<.68?'cloth':r<.9?'chem':'part'};
const find=(n=1)=>{for(let i=0;i<n;i++)give(roll())};
const dmgPrev=damage;damage=function(e,d,o={}){const was=e.hp;dmgPrev(e,d,o);
 if(was>0&&e.hp<=0&&!e.k.fixed&&!e.peer&&!duel()){if(e.k.big){find(5);give('med')}else if(Math.random()<.4)find(1)}};
window.CRAFT={give,find,inv,roll,open:t=>open_(t),make:id=>make(RECIPES.find(r=>r.id===id))};

// кучи хлама на земле
const piles=[];let wait=3,far=null;const rust=mat(0x6a4020,.6),grey=mat(0x5a6470,.4),rag=mat(0x8a7a5a,.8);
function pile(x,z){const g=new THREE.Group();mk(g,cube,rust,-.12,.1,0,.34,.16,.26,0,.5,.1);mk(g,cube,grey,.14,.16,.08,.22,.08,.3,.3,-.4);mk(g,ball,rag,.02,.1,-.14,.18,.1,.15);mk(g,cyl,grey,0,.28,0,.05,.3,.05,1.1,0,.7);
 const l=glow(1.3,{color:0x9ae0ff,opacity:.5});l.position.y=.5;g.add(l);g.position.set(x,S.by||0,z);scene.add(g);piles.push({g,x,z,t:0})}
function place(){if(!far||far.length!==NAV.f.length)far=new Int16Array(NAV.f.length);NAV.flow(pos.x,pos.z,far);for(let i=0;i<14;i++){const an=rnd(6.3),r=rnd(20,6),x=pos.x+Math.sin(an)*r,z=pos.z+Math.cos(an)*r;if(free(x,z,.6)&&far[NAV.id(x,z)]<32000&&!piles.some(q=>Math.hypot(q.x-x,q.z-z)<6))return pile(x,z)}}
const clear=()=>{for(const q of piles)scene.remove(q.g);piles.length=0;wait=3};
const clearPrev=resetCombat;resetCombat=function(){clear();clearPrev()};
const updPrev=update;update=function(dt){updPrev(dt);
 const medOn=S.mode==='play'&&!duel()&&(inv().med+inv().bandage)>0&&S.hp<st.max*.8;if(medBtn.hidden===medOn)medBtn.hidden=!medOn;
 if(medOn){const t=`Лечиться ×${inv().med+inv().bandage}`;if(medBtn.textContent!==t)medBtn.textContent=t}
 if(S.mode!=='play'||S.castT>0||S.fin||duel()){return}
 if((wait-=dt)<0){wait=9;if(piles.length<4&&!(S.by>1))place()}
 for(const q of[...piles]){q.t+=dt;const d=Math.hypot(q.x-pos.x,q.z-pos.z);if(d<1.1){find(2);SFX.click();buzz(15);burst(a.set(q.x,.4,q.z),10,0x9ae0ff,3,.07)}if(d<1.1||d>55){scene.remove(q.g);piles.splice(piles.indexOf(q),1)}}};

// ---------- лечение ----------
function useMed(kind){const v=inv();kind=kind||(v.bandage&&S.hp>st.max*.55?'bandage':v.med?'med':'bandage');if(!v[kind]){say('Нечем лечиться',900);return}if(duel())return;if(S.hp>=st.max){say('Здоровье полное',700);return}
 v[kind]--;S.hp=Math.min(st.max,S.hp+st.max*(kind==='med'?.5:.2));SFX.heal?.();say(kind==='med'?'Аптечка: +50%':'Бинт: +20%',900);save()}

// ---------- крафт ----------
const gun=(k,n)=>({n:`Патроны: ${WPN[k].n.toLowerCase()} ×${n}`,d:()=>meta.own[k]?`Сейчас ${(meta.mag[k]||0)+(meta.res[k]||0)}`:'Сначала нужно это оружие',ok:()=>meta.own[k],do(){meta.res[k]=(meta.res[k]||0)+n}});
const RECIPES=[
 {id:'bandage',n:'Бинт',d:()=>`+20% здоровья. Есть: ${inv().bandage}`,cost:{cloth:2},do(){inv().bandage++}},
 {id:'med',n:'Аптечка',d:()=>`+50% здоровья. Есть: ${inv().med}`,cost:{cloth:2,chem:2},do(){inv().med++}},
 {id:'pistol',...gun('pistol',12),cost:{scrap:2,chem:1}},
 {id:'rifle',...gun('rifle',20),cost:{scrap:3,chem:2}},
 {id:'shotgun',...gun('shotgun',4),cost:{scrap:3,chem:2}},
 {id:'gren',n:'Граната',d:()=>`Есть: ${meta.gren}`,cost:{scrap:2,chem:3,part:1},do(){meta.gren++}},
 {id:'armor',n:'Бронепластина',d:()=>`Здоровье +25 навсегда. Уровень ${meta.armor} из 4`,ok:()=>meta.armor<4,cost:{scrap:8,cloth:4,part:3},do(){meta.armor++;st=STAT();S.hp+=25}}];
function make(r){if(!r||!can(r.cost)||r.ok&&!r.ok())return false;pay(r.cost);r.do();save();SFX.coin?.();return true}

// ---------- окно ----------
const css=document.createElement('style');css.textContent=`
#pinv{position:fixed;inset:0;z-index:42;background:#06080cf5;display:flex;flex-direction:column;align-items:center;gap:8px;overflow:auto;padding:calc(env(safe-area-inset-top,0px) + 10px) max(14px,env(safe-area-inset-right,0px)) 20px max(14px,env(safe-area-inset-left,0px))}
#pinv[hidden]{display:none}#pinv button{border:0;font:inherit;color:#eef}
#pinv .top{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}#pinv .top button{min-height:40px;padding:0 16px;border-radius:99px;background:#ffffff1c;font-weight:800;font-size:13px;text-transform:uppercase}#pinv .top button.on{background:#c11830}#pinv .top button.x{background:#2a3444}
#pinv h4{margin:6px 0 0;width:min(100%,660px);font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#8fa0b8}
#pinv .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px;width:min(100%,660px)}
#pinv .it{text-align:left;display:grid;gap:2px;align-content:start;padding:9px 12px;border-radius:12px;background:#141b28;box-shadow:inset 0 0 0 1px #ffffff1e;font-size:12px;color:#aab6c8}
#pinv .it b{font-size:14px;color:#fff}#pinv .it em{font-style:normal;font-weight:800;color:#ffd66a}#pinv button.it:disabled{opacity:.45}#pinv .it.sel{box-shadow:inset 0 0 0 2px #ffd66a}
#pinv .it i{display:block;height:6px;border-radius:3px}
#bag{position:absolute;top:calc(env(safe-area-inset-top,0px) + 9px);right:calc(env(safe-area-inset-right,0px) + 86px);width:44px;height:40px;border:0;border-radius:10px;background:#000a;box-shadow:inset 0 0 0 1px #ffffff3a;color:#fff;padding:0}
#bag svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;vertical-align:middle}
#medq{position:absolute;left:38%;bottom:calc(env(safe-area-inset-bottom,0px) + 12px);min-height:38px;padding:0 14px;border:0;border-radius:99px;background:#0e3a22ee;box-shadow:inset 0 0 0 1px #6aff9a88;color:#d8ffe6;font:inherit;font-weight:800;font-size:13px}
#medq[hidden],body.duel #medq,body.duel #bag,body.duel #junk{display:none}
#junk{position:fixed;left:50%;translate:-50% 0;top:calc(env(safe-area-inset-top,0px) + 62px);z-index:4;pointer-events:none;opacity:0;transition:opacity .3s;font-weight:800;font-size:12px;color:#bfe8ff;text-shadow:0 1px 3px #000;white-space:nowrap}
#m-inv{position:fixed;z-index:3;top:calc(env(safe-area-inset-top,0px) + 164px);right:calc(env(safe-area-inset-right,0px) + 12px);min-height:44px;width:auto;padding:5px 16px;border:0;background:linear-gradient(#3a2c0c,#181004);box-shadow:inset 0 0 0 1px #ffc86099,0 4px 12px #000a;color:#ffe8b8;font:inherit;font-weight:800;font-size:13px;text-transform:uppercase}`;
document.head.append(css);
const el=(tag,cls,t,par)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(t!==undefined)e.textContent=t;par?.append(e);return e};
const ov=el('div','','',document.body);ov.id='pinv';ov.hidden=true;let tab='bag',resume=false;
function card(par,title,text,extra,on,off,sel){const c=el(on||off?'button':'div','it'+(sel?' sel':''),undefined,par);el('b','',title,c);if(text)el('span','',text,c);if(extra)el('em','',extra,c);if(off)c.disabled=true;if(on)c.onclick=()=>{audio();on();draw()};return c}
const head=t=>el('h4','',t,ov),grid=()=>el('div','grid','',ov);
function draw(){const v=inv(),y=ov.scrollTop;ov.replaceChildren();const top=el('div','top','',ov);
 for(const[k,n]of[['bag','Рюкзак'],['craft','Крафт'],['skin','Облики']]){const b=el('button',tab===k?'on':'',n,top);b.onclick=()=>{tab=k;draw();ov.scrollTop=0}}
 el('button','x','Закрыть',top).onclick=close;
 if(tab==='bag'){head('Лечение');let g=grid();
  for(const[k,n,p]of[['med','Аптечка','+50% здоровья'],['bandage','Бинт','+20% здоровья']])card(g,`${n} ×${v[k]}`,p,resume&&v[k]?'Нажмите, чтобы использовать':'',resume&&v[k]?()=>useMed(k):null,resume&&!v[k]);
  head('Патроны и гранаты');g=grid();for(const k in WPN){if(!meta.own[k]||WPN[k].melee)continue;card(g,WPN[k].n,`В обойме ${meta.mag[k]||0}, в запасе ${meta.res[k]||0}`)}card(g,'Гранаты',`×${meta.gren}`);
  head('Хлам для крафта');g=grid();for(const[k,[n,c]]of Object.entries(JUNK)){const d=card(g,`${n} ×${v[k]}`,k==='part'?'Редкая находка':'С заражённых, из куч и разбитых вещей');el('i','',undefined,d).style.background=c}
  head('Оружие');g=grid();for(const k in WPN)if(meta.own[k])card(g,WPN[k].n,meta.w===k?'В руках':'',resume&&meta.w!==k?'Взять':'',resume&&meta.w!==k?()=>setWeapon(k):null,false,meta.w===k)}
 else if(tab==='craft'){head(Object.entries(JUNK).map(([k,[n]])=>`${n}: ${v[k]}`).join(' · '));const g=grid();
  for(const r of RECIPES){const ok=can(r.cost)&&(!r.ok||r.ok());card(g,r.n,r.d(),costText(r.cost),()=>make(r),!ok)}}
 else{head('Облик героя');const g=grid();for(const[k,s]of Object.entries(SKINS)){const have=k==='base'||meta.wears[k],on=meta.wear===k||k==='base'&&!SKINS[meta.wear];
   const wear=()=>{meta.wear=k;dress();save()};
   if(on)card(g,s.n,s.d,'Надето',null,false,true);else if(have)card(g,s.n,s.d,'Надеть',wear);
   else if(s.shop)card(g,s.n,s.d,'Купить в магазине',null,true);else card(g,s.n,s.d,'Сшить: '+costText(s.cost),()=>{if(!can(s.cost))return;pay(s.cost);meta.wears[k]=1;wear();SFX.coin?.()},!can(s.cost))}}
 ov.scrollTop=y}
function open_(t){if(duel())return;audio();resume=S.mode==='play';if(resume)setMode('pause');if(t)tab=t;ov.hidden=false;draw();ov.scrollTop=0}
function close(){ov.hidden=true;save();if(resume&&S.mode==='pause')setMode('play');resume=false}
const bag=el('button','','',$('hud'));bag.id='bag';bag.setAttribute('aria-label','Рюкзак');bag.innerHTML='<svg viewBox="0 0 24 24"><path d="M6 9a6 6 0 0 1 12 0v11H6zM9 4V2h6v2M9 14h6v6M9 14v6"/></svg>';
bag.addEventListener('pointerdown',v=>{v.preventDefault();if(!editing&&S.mode==='play')open_('bag')});
const medBtn=el('button','','Лечиться',$('hud'));medBtn.id='medq';medBtn.hidden=true;medBtn.addEventListener('pointerdown',v=>{v.preventDefault();if(!editing)useMed()});
const entry=el('button','','Рюкзак',$('menu'));entry.id='m-inv';entry.onclick=()=>{SFX.click();open_('bag')};
addEventListener('keydown',e=>{if(e.code!=='KeyI')return;if(!ov.hidden)close();else if(S.mode==='play'||S.mode==='menu')open_()});
const modePrev=setMode;setMode=function(m){modePrev(m);if(m==='play'||m==='over'){ov.hidden=true}};
if(window.meta)dress();else if(typeof meta!=='undefined'&&meta)dress();
})();
