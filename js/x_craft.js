// Рюкзак: хлам для крафта, аптечки, патроны; крафт и облики героя.
(()=>{
const JUNK={scrap:['Металлолом','#9fb0c4'],cloth:['Тряпки','#d8c8a8'],chem:['Химия','#8ae070'],part:['Детали','#ffc060'],core:['Ядро мутанта','#ff4a5a'],steel:['Чёрная сталь','#7a8cff'],soul:['Осколок души','#c07aff'],bone:['Кость мутанта','#e8e0c0'],wire:['Микросхема','#40d8b0'],venom:['Яд','#b8ff30'],heart:['Сердце Чистого','#ff70a0']};
const RARE={core:'Боссы, изредка крупные заражённые',bone:'Громилы, пузатые и бронированные заражённые',venom:'Плевуны и крикуны; переработка химии',wire:'Разбитые машины и вещи в городе; переработка',steel:'Очень редко в кучах хлама, упавшая звезда',soul:'Редко после добиваний и за задания незнакомцев',heart:'Только боссы, «Слепой мясник» или сборка из ядер и душ'};
const inv=()=>{const v=meta.inv||(meta.inv={});for(const k of['scrap','cloth','chem','part','core','steel','soul','bone','wire','venom','heart','med','bandage'])v[k]=v[k]||0;return v};
const duel=()=>window.XNET?.N.on&&XNET.N.mode==='duel';
const costText=c=>Object.entries(c).map(([k,n])=>`${JUNK[k][0].toLowerCase()} ${Math.min(inv()[k],n)}/${n}`).join(', ');
const can=c=>Object.entries(c).every(([k,n])=>inv()[k]>=n),pay=c=>{for(const[k,n]of Object.entries(c))inv()[k]-=n};

// ---------- облики ----------
// палитра модели: кожа, куртка, штаны, обувь, повязка, тьма, снаряжение, волосы, металл
const BLK=[0x09090b,0x08090b,0x07080a,0x050607,0x09090b,0x050607,0x0a0b0e,0x060506,0x0c0d10];
const P=(jacket,pants,band,gear,boots=0x050607)=>{const p=BLK.slice();p[1]=jacket;p[2]=pants;p[3]=boots;p[4]=band;p[6]=gear;return p};
const toon={},tm=c=>toon[c]||(toon[c]=mat(c,.5)),gm=c=>new THREE.MeshBasicMaterial({color:c,fog:false});
// часть облика, которая живёт: крутится, парит или мерцает
const live=(q,o)=>{q.userData.live={...o,y:q.position.y,s:q.scale.clone(),ph:rnd(6.3)};return q};
const halo=(a,color,x,y,z,s,op=.6)=>{const g=glow(s,{color,opacity:op});g.position.set(x,y,z);g.userData.noflash=g.userData.keep=true;a.bone.add(g);a.list.push(g);return g};
const SKINS={
 base:{n:'Чёрный',d:'Обычный облик',pal:BLK},
 ash:{n:'Пепельный странник',d:'Из магазина: плащ и тлеющие угли',pal:P(0x3a3a44,0x16161c,0xd01f2c,0x22222a),shop:1,
  body(a){for(let i=-2;i<=2;i++)a(cube,tm(0x2a2a32),i*.095,-.2-Math.abs(i)*.03,-.22,.092,.62-Math.abs(i)*.08,.03,.16,0,i*.05);for(const s of[-1,1])a(cube,tm(0x3a3a44),s*.22,.62,-.06,.16,.07,.3,0,0,-s*.3);for(let i=0;i<5;i++)live(a(cube,gm(i%2?0xff7a20:0xffb040),rnd(.35,-.35),rnd(.5,-.3),-.34,.022,.022,.022),{float:.35,v:rnd(1.4,.7)})}},
 blood:{n:'Алый палач',d:'Из магазина: капюшон и цепи',pal:P(0x5a0a10,0x0c0a0c,0xf5f0e6,0x1a0c0e),shop:1,
  head(a){a(ball,tm(0x4a060c),0,.11,-.04,.215,.2,.22);a(cube,tm(0x4a060c),0,.2,.1,.3,.05,.14,-.35);for(const s of[-1,1])a(cube,gm(0xff3040),s*.06,.05,.175,.035,.012,.012)},
  body(a){for(let i=0;i<9;i++)a(ball,tm(0x8a9098),-.24+i*.06,.5-i*.055,.2,.028,.035,.022,0,0,.7);a(cube,tm(0x3a0408),0,-.16,.17,.2,.34,.02);a(cube,tm(0x3a0408),0,-.2,-.2,.34,.5,.02,.14)}},
 dawn:{n:'Хранитель рассвета',d:'Из магазина: золотые пластины и нимб',pal:P(0x9a5414,0x1a120a,0x7dffb0,0x2a1c10),shop:1,
  body(a){for(const s of[-1,1]){a(cube,tm(0xd8a830),s*.3,.57,0,.17,.05,.24,0,0,-s*.22);a(cube,tm(0xd8a830),s*.34,.51,0,.13,.04,.2,0,0,-s*.5)}a(ball,gm(0xfff0a0),0,.34,.21,.05,.05,.025);halo(a,0xffd060,0,.34,.25,.45)},
  head(a){for(let i=0;i<10;i++){const k=i/10*6.283;live(a(cube,gm(0xffe070),Math.cos(k)*.2,.3,Math.sin(k)*.2,.05,.016,.016,0,-k-1.57),{orbit:.2,k,v:.9})}}},
 stalker:{n:'Сталкер',d:'Противогаз, рюкзак и счётчик Гейгера',cost:{cloth:8,scrap:5,wire:1},time:360,pal:P(0x26341c,0x1a2012,0x5a6a2a,0x3a3018,0x1c140a),
  head(a){a(ball,tm(0x14180e),0,.0,.12,.12,.11,.1);for(const s of[-1,1]){a(cyl,tm(0x2a3018),s*.065,.06,.165,.045,.035,.045,1.57);a(ball,gm(0xa8e070),s*.065,.06,.184,.03,.03,.012)}a(cyl,tm(0x3a4028),0,-.06,.2,.055,.07,.055,1.57);a(cube,tm(0x1c240f),0,.16,-.01,.4,.05,.42)},
  body(a){a(cube,tm(0x3a3018),0,.3,-.31,.34,.4,.18);a(cube,tm(0x26200e),0,.44,-.41,.28,.1,.05);a(cyl,tm(0x2a3420),0,.55,-.3,.075,.36,.075,0,0,1.57);a(cube,tm(0xc8a018),.2,.08,.18,.11,.14,.07);live(a(ball,gm(0x8aff40),.2,.12,.225,.018,.018,.012),{blink:7});a(cyl,tm(0x101010),.02,.04,-.42,.02,.34,.02,0,0,.5)}},
 medic:{n:'Чумной доктор',d:'Белый плащ, клюв и фонарь',cost:{cloth:10,chem:5,venom:1},time:360,pal:P(0xc8ccd0,0x3a4048,0xb41622,0x8a9098,0x14171c),
  head(a){a(cone,tm(0xd8d0c0),0,.0,.27,.065,.3,.065,1.75);for(const s of[-1,1])a(ball,gm(0xff3040),s*.07,.075,.165,.028,.028,.012);a(cyl,tm(0x14171c),0,.19,-.01,.29,.025,.29);a(cyl,tm(0x14171c),0,.27,-.01,.16,.14,.16)},
  body(a){a(cube,tm(0xc8ccd0),0,-.14,-.02,.46,.3,.3);for(let i=-1;i<=1;i++)a(cube,tm(0xb8bcc4),i*.16,-.36,-.14,.15,.36,.03,.18,0,i*.08);for(const s of[1,-1]){a(cube,gm(0xc01020),0,.32,s*.205-.02,.16,.052,.012);a(cube,gm(0xc01020),0,.32,s*.207-.02,.052,.16,.012)}a(cube,tm(0x14171c),.27,.02,.02,.09,.13,.09);live(a(ball,gm(0xffd880),.27,.02,.075,.03,.04,.02),{blink:2.3});halo(a,0xffc060,.27,.02,.1,.6,.45)}},
 hazmat:{n:'Ликвидатор',d:'Жёлтый костюм, баллоны и трубки',cost:{cloth:8,chem:6,venom:3},time:420,pal:P(0xb8900a,0x8a6c08,0x101010,0x2a2a2a,0x141414),
  head(a){a(ball,tm(0xb8900a),0,.06,-.02,.225,.235,.215);a(cube,gm(0x8ad8ff),0,.04,.19,.22,.11,.03);a(cube,tm(0x101010),0,.11,.195,.25,.03,.03)},
  body(a){for(const s of[-1,1]){a(cyl,tm(0x4a5058),s*.1,.3,-.3,.085,.4,.085);a(ball,tm(0x4a5058),s*.1,.5,-.3,.085,.05,.085);live(a(ball,gm(0x7affb0),s*.1,.36,-.39,.025,.06,.01),{blink:3+s});a(cyl,tm(0x101010),s*.17,.45,-.12,.025,.34,.025,1.2,0,-s*.5)}a(cube,tm(0x101010),0,.02,0,.48,.07,.36);a(cube,gm(0x101010),0,.3,.21,.14,.14,.01,0,0,.78)}},
 guard:{n:'Титан',d:'Тяжёлая броня с реактором в груди',cost:{scrap:12,wire:3,bone:4,steel:2},time:600,pal:P(0x141c30,0x0c101c,0x3a6ab0,0x2a3448),
  head(a){a(ball,tm(0x222c40),0,.1,0,.215,.17,.225);a(cube,gm(0x60c8ff),0,.065,.2,.26,.04,.02);a(cube,tm(0x4a5870),0,.27,-.02,.04,.08,.3)},
  body(a){for(const s of[-1,1]){a(ball,tm(0x2a3448),s*.33,.54,0,.19,.12,.2);a(cube,tm(0x4a5870),s*.33,.65,0,.17,.035,.24);a(cube,gm(0x60c8ff),s*.42,.55,.0,.012,.03,.22);a(cyl,tm(0x2a3448),s*.14,.46,-.3,.06,.3,.06,.5);live(a(ball,gm(0x60e0ff),s*.14,.33,-.38,.04,.05,.04),{blink:9})}a(cube,tm(0x222c40),0,.3,.19,.36,.34,.07);a(cyl,gm(0xbff0ff),0,.33,.232,.065,.015,.065,1.57);halo(a,0x60c8ff,0,.33,.27,.55)}},
 night:{n:'Ночной охотник',d:'Горящие глаза, шипы и крылья тьмы',cost:{part:6,venom:4,soul:3},time:600,pal:P(0x0c0610,0x08050a,0x6a0a14,0x140a18),
  head(a){for(const s of[-1,1]){a(ball,gm(0xff2030),s*.062,.055,.175,.028,.018,.015);halo(a,0xff2030,s*.062,.055,.19,.2)}for(let i=0;i<3;i++)a(cube,tm(0x1a0c20),0,.23-i*.03,-.03-i*.09,.03,.14,.05,-.6-i*.3)},
  body(a){for(const s of[-1,1]){for(let i=0;i<3;i++)a(cube,tm(0x1a0c20),s*(.27+i*.05),.58-i*.02,-.03,.035,.17-i*.02,.05,0,0,-s*.55);for(let i=0;i<5;i++)live(a(cone,tm(0x22082c),s*(.25+i*.11),.52-i*.04,-.3,.045,.42-i*.04,.012,.2,0,-s*(1+i*.2)),{flap:s*(.1+i*.04)})}for(let i=-2;i<=2;i++)live(a(cube,tm(i%2?0x2a040c:0x1a0410),i*.085,.0-Math.abs(i)*.02,-.245,.075,.62-Math.abs(i)*.09,.018,.18,0,i*.06),{flap:.05*(i||1)})}},
 devour:{n:'Пожиратель тьмы',d:'Особый облик: рога, живые клинки за спиной и багровая аура',rare:1,aura:0xff1030,cost:{core:4,soul:5,steel:4,heart:2},time:900,pal:P(0x07040a,0x050306,0xff1830,0x1a040a,0x0a0206),
  head(a){for(const s of[-1,1]){a(cone,tm(0x1a060c),s*.14,.25,-.02,.055,.26,.055,-.3,0,-s*.55);a(cone,gm(0xff2030),s*.215,.37,-.06,.024,.13,.024,-.45,0,-s*.2);a(cube,gm(0xff3040),s*.064,.055,.178,.055,.016,.012,0,0,s*.35);halo(a,0xff1030,s*.064,.055,.2,.26,.8)}a(cube,tm(0x0a0206),0,-.05,.15,.2,.09,.08);for(let i=-2;i<=2;i++)a(cone,gm(0xe8d8d0),i*.035,-.04,.195,.012,.05,.012,3.14)},
  body(a){for(let i=0;i<6;i++){const k=i/6*6.283;live(a(cube,tm(0x14060a),Math.cos(k)*.5,.45,-.34+Math.sin(k)*.12,.035,.34,.012,0,0,k),{orbit:.52,k,v:.55,z:-.36,cy:.45,wheel:1});}
   for(let i=0;i<3;i++){const k=i/3*6.283;live(a(ball,gm(0xff2040),0,.45,0,.03,.03,.03),{orbit:.62,k,v:1.8,cy:.3+i*.22,float:0})}
   for(const[x,y,l,r]of[[0,.34,.3,0],[-.09,.24,.16,.7],[.09,.24,.16,-.7],[0,.12,.14,0]])live(a(cube,gm(0xff1830),x,y,.212,.016,l,.012,0,0,r),{blink:4});for(let i=-2;i<=2;i++)live(a(cube,tm(0x0a0308),i*.1,-.22,-.24,.085,.66-Math.abs(i)*.09,.02,.22,0,i*.07),{flap:.07*(i||1)});halo(a,0xff0828,0,.3,-.1,1.7,.28)}}};
const cone=new THREE.ConeGeometry(1,1,6);
function apply(h,id){const s=SKINS[id]||SKINS.base;for(const q of h.skinfx||[])q.parent?.remove(q);h.skinfx=[];
 window.BL?.dress?.(h,s.pal);
 const add=bone=>{const f=(geo,m,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0)=>{const q=mk(bone,geo,m,x,y,z,sx,sy,sz,rx,ry,rz);q.userData.keep=true;q.userData.noflash=true;h.skinfx.push(q);return q};f.bone=bone;f.list=h.skinfx;return f};
 if(h.head)s.head?.(add(h.head));if(h.t)s.body?.(add(h.t));window.SKINDETAIL?.(h,SKINS[id]?id:'base',h.skinfx);h.skin=id}
const dressPrev=dress;dress=function(){dressPrev();apply(hero,meta.wear)};
window.SKINS={list:SKINS,apply};
let auraT=0;const skinPrev=fxTick;fxTick=function(dt){skinPrev(dt);const t=performance.now()*.001;
 for(const q of hero.skinfx||[]){const l=q.userData.live;if(!l)continue;
  if(l.orbit!==undefined){const k=l.k+t*l.v;if(l.wheel){q.position.set(Math.cos(k)*l.orbit,l.cy+Math.sin(k)*l.orbit,l.z);q.rotation.z=k-1.57}else{q.position.x=Math.cos(k)*l.orbit;q.position.z=Math.sin(k)*l.orbit;if(l.cy!==undefined)q.position.y=l.cy+Math.sin(t*3+l.ph)*.05}}
  else if(l.float)q.position.y=l.y+((t*l.v+l.ph)%1)*l.float;
  else if(l.blink)q.scale.copy(l.s).multiplyScalar(.75+.35*Math.abs(Math.sin(t*l.blink+l.ph)));
  else if(l.flap)q.rotation.x=(l.rx??(l.rx=q.rotation.x))+Math.sin(t*3+l.ph)*l.flap+Math.min(.5,Math.hypot(vel.x,vel.z)*.07)}
 const s=SKINS[meta.wear];if(s?.aura&&S.mode==='play'&&!lite()&&(auraT-=dt)<0){auraT=.12;burst(a.set(pos.x+rnd(.45,-.45),pos.y+rnd(.9,.05),pos.z+rnd(.45,-.45)),1,Math.random()<.6?s.aura:0x14040a,1.2,.09)}};
const lite=()=>document.body.classList.contains('lite');

// ---------- добыча ----------
const toast=document.createElement('div');toast.id='junk';document.body.append(toast);let tt=0,sum={};
let sack=null;
function give(k,n=1){if(sack){sack[k]=(sack[k]||0)+n;return}inv()[k]+=n;sum[k]=(sum[k]||0)+n;toast.textContent=Object.entries(sum).map(([q,v])=>`+${v} ${(JUNK[q]?.[0]||(q==='med'?'Аптечка':'Бинт')).toLowerCase()}`).join('  ');
 toast.style.opacity=1;clearTimeout(tt);tt=setTimeout(()=>{toast.style.opacity=0;sum={};save()},1800)}
const roll=()=>{const r=Math.random();return r<.38?'scrap':r<.71?'cloth':r<.92?'chem':'part'};
const find=(n=1)=>{for(let i=0;i<n;i++){const r=Math.random(),k=relic().scanner?2:1;give(r<.015*k?'steel':r<.04*k?'wire':roll())}};
const relic=()=>meta.relic||(meta.relic={}),forged=()=>meta.forge||(meta.forge={});
// кто что роняет: редкое — только со своих противников
const BONE={brute:.3,bruiser:.3,riot:.22,bloater:.22,dog:.05},VENOM={spitter:.3,screamer:.25,wild:.12};
// добыча не падает в сумку сама: складывается в мешочек на земле
function bagged(e,f){const p=e.m.g.position;sack={};try{f()}finally{const b=sack;sack=null;if(Object.keys(b).length)PICKUP.bag(p,p.sh??p.fy??S.by??0,b,give)}}
function drop(e){bagged(e,()=>loot_(e))}
function loot_(e){const k=e.kind,boss=!!BOSS[k];
 if(boss||e.k.big||e.owBoss){find(3);give('med');if(boss){give('core');give('heart')}else{if(Math.random()<.45)give('core');if(Math.random()<.2)give('heart')}if(Math.random()<.25)give('steel');if(BONE[k]||!boss)give('bone')}
 else{if(Math.random()<.04)find(1);if(Math.random()<.0008)give('core');if(Math.random()<(BONE[k]||0)*.2)give('bone');if(Math.random()<(VENOM[k]||0)*.2)give('venom')}}
// ядовитые клинки и второе дыхание
const poisoned=new Map;let inShot=false;
const firePrev=fire;fire=function(t){inShot=true;try{firePrev(t)}finally{inShot=false}};
const dmgPrev=damage;damage=function(e,d,o={}){const was=e.hp,boss=!!BOSS[e.kind]||e.k.big||e.owBoss;
 // заточка действует только на обычных заражённых: боссы остаются такими же крепкими
 if(!boss&&!duel()&&(o.melee||inShot)){const L=forged()[o.melee||S.w]||0;if(L)d*=1+.08*L}
 dmgPrev(e,d,o);
 if(!(was>0)||e.peer||duel())return;
 if(o.melee&&relic().fang&&!boss&&!e.k.fixed&&e.hp>0)poisoned.set(e,{t:3,next:1});
 if(e.hp<=0&&(!e.k.fixed||BOSS[e.kind])){drop(e);if(relic().breath&&S.hp>0&&S.hp<st.max*.35)S.hp=Math.min(st.max,S.hp+st.max*.05)}};
window.CRAFT={give,find,inv,roll,name:k=>JUNK[k]?.[0]||k,open:t=>open_(t),make:id=>make(recOf(id)),claim:i=>claim(i),queue:()=>queue(),recipes:()=>recipes()};

(window.FINKILL||[]).push(e=>{if(duel()||!e)return;bagged(e,()=>{loot_(e);if(Math.random()<.008)give('soul')})});

// кучи хлама на земле
const piles=[];let wait=3,far=null;const rust=mat(0x6a4020,.6),grey=mat(0x5a6470,.4),rag=mat(0x8a7a5a,.8);
function pile(x,z){const g=new THREE.Group();mk(g,cube,rust,-.12,.1,0,.34,.16,.26,0,.5,.1);mk(g,cube,grey,.14,.16,.08,.22,.08,.3,.3,-.4);mk(g,ball,rag,.02,.1,-.14,.18,.1,.15);mk(g,cyl,grey,0,.28,0,.05,.3,.05,1.1,0,.7);
 const l=glow(1.3,{color:0x9ae0ff,opacity:.5});l.position.y=.5;g.add(l);g.position.set(x,S.by||0,z);scene.add(g);piles.push({g,x,z,t:0})}
function place(){if(!far||far.length!==NAV.f.length)far=new Int16Array(NAV.f.length);NAV.flow(pos.x,pos.z,far);for(let i=0;i<14;i++){const an=rnd(6.3),r=rnd(20,6),x=pos.x+Math.sin(an)*r,z=pos.z+Math.cos(an)*r;if(free(x,z,.6)&&far[NAV.id(x,z)]<32000&&!piles.some(q=>Math.hypot(q.x-x,q.z-z)<6))return pile(x,z)}}
const clear=()=>{poisoned.clear();for(const q of piles)scene.remove(q.g);piles.length=0;wait=3};
const clearPrev=resetCombat;resetCombat=function(){clear();clearPrev()};
let scan=0;
const updPrev=update;update=function(dt){updPrev(dt);
 // костяной оберег: запас здоровья поверх брони
 if(relic().amulet&&st&&!st.amulet){const full=S.hp>=st.max-.5;st.max+=20;st.amulet=1;if(full)S.hp=st.max}
 if(S.mode==='play'){for(const[e,p]of poisoned){if(!foes.includes(e)){poisoned.delete(e);continue}if((p.next-=dt)<=0){p.next=1;p.t--;burst(center(e,a),5,0xb8ff30,2,.08);damage(e,8,{poison:true});if(p.t<=0)poisoned.delete(e)}}
  // в городе из разбитых машин и вещей иногда вынимаются микросхемы
  if(S.open&&!duel()&&(scan-=dt)<0){scan=.3;for(const q of window.OWBREAK?.props||[])if(q.dead&&!q.looted){q.looted=1;if(Math.random()<.07)PICKUP.bag(q,S.by||0,{wire:1},give)}}}
 const medOn=S.mode==='play'&&!duel()&&(inv().med+inv().bandage)>0&&S.hp<st.max*.8;if(medBtn.hidden===medOn)medBtn.hidden=!medOn;
 if(medOn){const t=`Лечиться ×${inv().med+inv().bandage}`;if(medBtn.textContent!==t)medBtn.textContent=t}
 if(S.mode!=='play'||S.castT>0||S.fin||duel()){return}
 if((wait-=dt)<0){wait=19;if(piles.length<2&&!(S.by>1))place()}
 for(const q of[...piles]){q.t+=dt;if(q.t>PICKUP.LIFE||Math.hypot(q.x-pos.x,q.z-pos.z)>55){scene.remove(q.g);piles.splice(piles.indexOf(q),1)}}};
addEventListener('load',()=>PICKUP.source(()=>piles.map(q=>({p:q.g.position,take(){find(1+(Math.random()<.35?1:0)+(relic().scanner&&Math.random()<.5?1:0));burst(a.set(q.x,.4,q.z),10,0x9ae0ff,3,.07);scene.remove(q.g);piles.splice(piles.indexOf(q),1)}}))));

// ---------- лечение ----------
function useMed(kind){const v=inv();kind=kind||(v.bandage&&S.hp>st.max*.55?'bandage':v.med?'med':'bandage');if(!v[kind]){say('Нечем лечиться',900);return}if(duel())return;if(S.hp>=st.max){say('Здоровье полное',700);return}
 v[kind]--;S.hp=Math.min(st.max,S.hp+st.max*(kind==='med'?.5:.2));SFX.heal?.();say(kind==='med'?'Аптечка: +50%':'Бинт: +20%',900);save()}

// ---------- крафт: вещь делается не сразу, не дольше 15 минут ----------
const SLOTS=4,MAXT=900;
const queue=()=>meta.craftq||(meta.craftq=[]);
const gun=(k,n,t)=>({n:`Патроны: ${WPN[k].n.toLowerCase()} ×${n}`,d:()=>meta.own[k]?`Сейчас ${(meta.mag[k]||0)+(meta.res[k]||0)}`:'Сначала нужно это оружие',ok:()=>meta.own[k],t,do(){meta.res[k]=(meta.res[k]||0)+n},bonus(){meta.res[k]+=Math.ceil(n/2)}});
const weap=(k,d,cost,t)=>({weapon:k,n:WPN[k].n,d:()=>meta.own[k]?'Уже есть':d,ok:()=>!meta.own[k]&&!queue().some(q=>q.id===k),cost,t,do(){meta.own[k]=1;const w=WPN[k];if(w.mag){meta.mag[k]=w.mag;meta.res[k]=(meta.res[k]||0)+w.pack}}});
const RECIPES=[
 {id:'bandage',n:'Бинт',d:()=>`+20% здоровья. Есть: ${inv().bandage}`,cost:{cloth:2},t:20,do(){inv().bandage++},bonus(){inv().bandage++}},
 {id:'med',n:'Аптечка',d:()=>`+50% здоровья. Есть: ${inv().med}`,cost:{cloth:2,chem:2},t:60,do(){inv().med++},bonus(){inv().med++}},
 {id:'pistol',...gun('pistol',12,45),cost:{scrap:2,chem:1}},
 {id:'rifle',...gun('rifle',20,75),cost:{scrap:3,chem:2}},
 {id:'shotgun',...gun('shotgun',4,90),cost:{scrap:3,chem:2}},
 {id:'gren',n:'Граната',d:()=>`Есть: ${meta.gren}`,cost:{scrap:2,chem:3,part:1},t:90,do(){meta.gren++},bonus(){meta.gren++}},
 {id:'armor',n:'Бронепластина',d:()=>`Здоровье +25 навсегда. Уровень ${meta.armor} из 4`,ok:()=>meta.armor<4&&!queue().some(q=>q.id==='armor'),cost:{scrap:8,cloth:4,bone:3},t:300,do(){if(meta.armor<4){meta.armor++;st=STAT();S.hp+=25}}}];
// переработка: лишнее — в нужное
const conv=(id,n,d,cost,k,num,t)=>({id,n,d:()=>d+`. Есть: ${inv()[k]}`,cost,t,sec:'conv',do(){inv()[k]+=num},bonus(){inv()[k]++}});
RECIPES.push(conv('c:part','Разобрать металлолом','Детали ×2',{scrap:7},'part',2,60),conv('c:chem','Выварить тряпки','Химия ×3',{cloth:7},'chem',3,60),
 conv('c:venom','Сцедить яд','Яд ×1',{chem:8,part:2},'venom',1,300),conv('c:wire','Спаять микросхему','Микросхема ×1',{part:4,scrap:8},'wire',1,300),
 conv('c:heart','Собрать сердце','Сердце Чистого ×1',{core:3,soul:4},'heart',1,900));
// реликвии: делаются один раз и действуют всегда
const relicRec=(k,n,d,cost,t)=>({id:'relic:'+k,n,sec:'relic',cost,t,d:()=>relic()[k]?'Действует':d,ok:()=>!relic()[k]&&!queue().some(q=>q.id==='relic:'+k),do(){relic()[k]=1}});
const RELICS=[relicRec('amulet','Костяной оберег','+20 к здоровью навсегда',{bone:8,cloth:6},600),
 relicRec('fang','Ядовитые клинки','Удары ближним оружием отравляют заражённых',{venom:6,part:4},600),
 relicRec('scanner','Сканер хлама','Кучи дают больше, редкое попадается вдвое чаще',{wire:4,scrap:10},720),
 relicRec('breath','Второе дыхание','Если здоровья мало, каждое убийство подлечивает',{heart:2,soul:3},900)];
// заточка: три ступени на каждое оружие
const upRec=k=>{const L=forged()[k]||0,m=WPN[k].melee;return{id:'up:'+k,n:`${WPN[k].n}: ${m?'заточка':'доводка'} ${Math.min(3,L+1)}`,sec:'up',t:Math.min(MAXT,240*(L+1)),
 cost:{scrap:6+3*L,part:2+L,[m?'bone':'wire']:(m?2:1)*(L+1),...(L>1?{steel:2}:{})},d:()=>L>=3?'Доведено до предела: +24%':`Урон по обычным заражённым +${8*(L+1)}%`,
 ok:()=>L<3&&meta.own[k]&&!queue().some(q=>q.id==='up:'+k),do(){forged()[k]=Math.min(3,(forged()[k]||0)+1)}}};
const recipes=()=>[...RECIPES,...Object.entries(window.FORGE||{}).map(([k,v])=>({id:k,...weap(k,v.d,v.cost,v.t)})),...(window.FORGE_X||[]),...RELICS,...Object.keys(WPN).filter(k=>meta.own[k]).map(upRec)];
const skinRec=k=>({id:'skin:'+k,n:'Облик «'+SKINS[k].n+'»',cost:SKINS[k].cost,t:SKINS[k].time,ok:()=>!meta.wears[k]&&!queue().some(q=>q.id==='skin:'+k),do(){meta.wears[k]=1}});
const recOf=id=>id.startsWith('skin:')?SKINS[id.slice(5)]&&skinRec(id.slice(5)):id.startsWith('up:')?WPN[id.slice(3)]&&upRec(id.slice(3)):recipes().find(r=>r.id===id);
const span=s=>s>=60?`${Math.floor(s/60)} мин${s%60?' '+s%60+' с':''}`:`${s} с`;
const left=q=>Math.max(0,Math.min(MAXT,Math.ceil((q.end-Date.now())/1000)));
const clock=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
function make(r){if(!r||queue().length>=SLOTS||!can(r.cost)||r.ok&&!r.ok())return false;pay(r.cost);queue().push({id:r.id,end:Date.now()+Math.min(MAXT,r.t)*1000});save();SFX.click();return true}
function claim(i){const q=queue()[i];if(!q||left(q)>0)return false;const r=recOf(q.id);queue().splice(i,1);if(r){r.do();
  // иногда вещь выходит на славу
  if(Math.random()<.18){let what='';if(r.bonus){r.bonus();what='сделано с избытком'}else{for(const[k,n]of Object.entries(r.cost||{})){const back=Math.floor(n/3);if(back)inv()[k]+=back}what='часть материалов осталась'}say(`Отличное качество! ${r.n}: ${what}`,2600);SFX.gong?.()}
  else say(`Готово: ${r.n}`,1600)}save();SFX.coin?.();return true}

// ---------- окно ----------
const css=document.createElement('style');css.textContent=`
#pinv{position:fixed;inset:0;z-index:42;background:#06080cf5;display:flex;flex-direction:column;align-items:center;gap:8px;overflow:auto;padding:calc(env(safe-area-inset-top,0px) + 10px) max(14px,env(safe-area-inset-right,0px)) 20px max(14px,env(safe-area-inset-left,0px))}
#pinv[hidden]{display:none}#pinv button{border:0;font:inherit;color:#eef}
#pinv .top{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}#pinv .top button{min-height:40px;padding:0 16px;border-radius:99px;background:#ffffff1c;font-weight:800;font-size:13px;text-transform:uppercase}#pinv .top button.on{background:#c11830}#pinv .top button.x{background:#2a3444}
#pinv h4{margin:6px 0 0;width:min(100%,660px);font-size:12px;letter-spacing:.14em;text-transform:uppercase;color:#8fa0b8}
#pinv .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px;width:min(100%,660px)}
#pinv .it{text-align:left;display:grid;gap:2px;align-content:start;padding:9px 12px;border-radius:12px;background:#141b28;box-shadow:inset 0 0 0 1px #ffffff1e;font-size:12px;color:#aab6c8}
#pinv .it b{font-size:14px;color:#fff}#pinv .it em{font-style:normal;font-weight:800;color:#ffd66a}#pinv button.it[aria-disabled]{opacity:.45}#pinv .it.sel{box-shadow:inset 0 0 0 2px #ffd66a}
#pinv .it i{display:block;height:6px;border-radius:3px}
#pinv .it.rare{background:linear-gradient(135deg,#2a0c1c,#141b28 70%);box-shadow:inset 0 0 0 1px #ff507088}#pinv .it.ready{opacity:1;box-shadow:inset 0 0 0 2px #6aff9a}
#bag.ready{box-shadow:inset 0 0 0 2px #6aff9a,0 0 10px #6aff9a}
#bag{position:absolute;top:calc(env(safe-area-inset-top,0px) + 9px);right:calc(env(safe-area-inset-right,0px) + 86px);width:44px;height:40px;border:0;border-radius:10px;background:#000a;box-shadow:inset 0 0 0 1px #ffffff3a;color:#fff;padding:0}
#bag svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;vertical-align:middle}
#medq{position:absolute;left:38%;bottom:calc(env(safe-area-inset-bottom,0px) + 12px);min-height:38px;padding:0 14px;border:0;border-radius:99px;background:#0e3a22ee;box-shadow:inset 0 0 0 1px #6aff9a88;color:#d8ffe6;font:inherit;font-weight:800;font-size:13px}
body:has(#dfinal:not([hidden])) #medq{bottom:calc(env(safe-area-inset-bottom,0px) + 92px)}#medq[hidden],body.duel #medq,body.duel #bag,body.duel #junk{display:none}
#junk{position:fixed;left:50%;translate:-50% 0;top:calc(env(safe-area-inset-top,0px) + 170px);z-index:4;pointer-events:none;opacity:0;transition:opacity .3s;font-weight:800;font-size:12px;color:#bfe8ff;text-shadow:0 1px 3px #000;white-space:nowrap}
#m-inv{position:fixed;z-index:3;top:calc(env(safe-area-inset-top,0px) + 164px);right:calc(env(safe-area-inset-right,0px) + 12px);min-height:44px;width:auto;padding:5px 16px;border:0;background:linear-gradient(#3a2c0c,#181004);box-shadow:inset 0 0 0 1px #ffc86099,0 4px 12px #000a;color:#ffe8b8;font:inherit;font-weight:800;font-size:13px;text-transform:uppercase}`;
document.head.append(css);
const el=(tag,cls,t,par)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(t!==undefined)e.textContent=t;par?.append(e);return e};
const ov=el('div','','',document.body);ov.id='pinv';ov.hidden=true;let tab='bag',resume=false;
function card(par,title,text,extra,on,off,sel){const c=el(on||off?'button':'div','it'+(sel?' sel':''),undefined,par);el('b','',title,c);if(text)el('span','',text,c);if(extra)el('em','',extra,c);if(off)c.setAttribute('aria-disabled','true');else if(on)c.onclick=()=>{audio();on();draw()};return c}
const head=t=>el('h4','',t,ov),grid=()=>el('div','grid','',ov);
function draw(){const v=inv(),y=ov.scrollTop;ov.replaceChildren();const top=el('div','top','',ov);
 for(const[k,n]of[['bag','Рюкзак'],['craft','Крафт'],['skin','Облики']]){const b=el('button',tab===k?'on':'',n,top);b.onclick=()=>{tab=k;draw();ov.scrollTop=0}}
 el('button','x','Закрыть',top).onclick=close;
 if(tab==='bag'){head('Лечение');let g=grid();
  for(const[k,n,p]of[['med','Аптечка','+50% здоровья'],['bandage','Бинт','+20% здоровья']])card(g,`${n} ×${v[k]}`,p,resume&&v[k]?'Нажмите, чтобы использовать':'',resume&&v[k]?()=>useMed(k):null,resume&&!v[k]);
  head('Патроны и гранаты');g=grid();for(const k in WPN){if(!meta.own[k]||WPN[k].melee)continue;card(g,WPN[k].n,`В обойме ${meta.mag[k]||0}, в запасе ${meta.res[k]||0}`)}card(g,'Гранаты',`×${meta.gren}`);
  head('Хлам для крафта');g=grid();for(const[k,[n,c]]of Object.entries(JUNK)){const d=card(g,`${n} ×${v[k]}`,RARE[k]||(k==='part'?'Редкая находка':'С заражённых, из куч и разбитых вещей'));el('i','',undefined,d).style.background=c;if(RARE[k])d.classList.add('rare')}
  head('Оружие');g=grid();for(const k in WPN)if(meta.own[k])card(g,WPN[k].n,meta.w===k?'В руках':'',resume&&meta.w!==k?'Взять':'',resume&&meta.w!==k?()=>setWeapon(k):null,false,meta.w===k)}
 else if(tab==='craft'){head(Object.entries(JUNK).map(([k,[n]])=>`${n}: ${v[k]}`).join(' · '));const g=grid();
  const card_=(par,r)=>{if(r.has?.()){const on=r.on(),c=card(par,r.n,r.d(),on?'Выбрана':'Выбрать',on?null:()=>r.use(),false,on);return}const ok=can(r.cost)&&(!r.ok||r.ok())&&queue().length<SLOTS,c=card(par,r.n,r.d(),`${costText(r.cost)} · ${span(r.t)}`,()=>make(r),!ok);if(r.weapon)c.classList.add('rare')};
  for(const r of recipes())if(!r.weapon&&!r.sec)card_(g,r);
  const sect=(t,k)=>{const list=recipes().filter(r=>r.sec===k);if(!list.length)return;head(t);const s=grid();for(const r of list)card_(s,r)};
  head('Особое оружие — из редких материалов');const w=grid();for(const r of recipes())if(r.weapon)card_(w,r);
  sect('Реликты — особые приёмы на кнопке','abil');sect('Заточка и доводка оружия','up');sect('Реликвии — делаются один раз','relic');sect('Переработка','conv');
  head('Где что добывается · иногда вещь выходит отличного качества');const src=grid();for(const[k,t]of Object.entries(RARE)){const c=card(src,`${JUNK[k][0]} ×${v[k]}`,t);el('i','',undefined,c).style.background=JUNK[k][1];c.classList.add('rare')}
  if(queue().length){const q=el('div','grid','');ov.insertBefore(q,ov.children[1]);const h=el('h4','',`Мастерская: ${queue().length} из ${SLOTS}`);ov.insertBefore(h,q);
   queue().forEach((it,i)=>{const r=recOf(it.id),s=left(it),c=card(q,r?.n||it.id,s?'Изготавливается':'Готово!',s?`Осталось ${clock(s)}`:'Нажмите, чтобы забрать',s?null:()=>claim(i));if(s){c.dataset.q=i;c.dataset.pre='Осталось '}if(!s)c.classList.add('ready')})}}
 else{head('Облик героя');const g=grid();for(const[k,s]of Object.entries(SKINS)){const have=k==='base'||meta.wears[k],on=meta.wear===k||k==='base'&&!SKINS[meta.wear];
   const wear=()=>{meta.wear=k;dress();save()};
   if(on)card(g,s.n,s.d,'Надето',null,false,true);else if(have)card(g,s.n,s.d,'Надеть',wear);
   else if(s.shop)card(g,s.n,s.d,'Купить в магазине',null,true);else{const r=skinRec(k),i=queue().findIndex(q=>q.id===r.id),c=i>=0?card(g,s.n,s.d,left(queue()[i])?`Шьётся: ${clock(left(queue()[i]))}`:'Готово — нажмите',left(queue()[i])?null:()=>{if(claim(i))wear()},left(queue()[i])>0):card(g,s.n,s.d,`Сшить: ${costText(s.cost)} · ${span(s.time)}`,()=>make(r),!can(s.cost)||queue().length>=SLOTS);if(i>=0&&left(queue()[i])){c.dataset.q=i;c.dataset.pre='Шьётся: '}if(s.rare)c.classList.add('rare')}}}
 ov.scrollTop=y}
function open_(t){if(duel())return;audio();resume=S.mode==='play';if(resume)setMode('pause');if(t)tab=t;ov.hidden=false;draw();ov.scrollTop=0}
// отсчёт идёт и когда окно закрыто: о готовности скажем
let told=0;setInterval(()=>{const q=queue();if(!ov.hidden&&tab!=='bag'){let done=false;for(const c of ov.querySelectorAll('[data-q]')){const it=q[+c.dataset.q],s=it?left(it):0;if(s)c.querySelector('em').textContent=c.dataset.pre+clock(s);else done=true}if(done)draw()}const n=q.filter(x=>!left(x)).length;if(n>told&&S.mode==='play')say('Мастерская: вещь готова — загляните в рюкзак',2200);told=n;entry.textContent=n?`Рюкзак · готово ${n}`:'Рюкзак';bag.classList.toggle('ready',n>0)},1000);
function close(){ov.hidden=true;save();if(resume&&S.mode==='pause')setMode('play');resume=false}
const bag=el('button','','',$('hud'));bag.id='bag';bag.setAttribute('aria-label','Рюкзак');bag.innerHTML='<svg viewBox="0 0 24 24"><path d="M6 9a6 6 0 0 1 12 0v11H6zM9 4V2h6v2M9 14h6v6M9 14v6"/></svg>';
bag.addEventListener('pointerdown',v=>{v.preventDefault();if(!editing&&S.mode==='play')open_('bag')});
const medBtn=el('button','','Лечиться',$('hud'));medBtn.id='medq';medBtn.hidden=true;medBtn.addEventListener('pointerdown',v=>{v.preventDefault();if(!editing)useMed()});
const entry=el('button','','Рюкзак',$('menu'));entry.id='m-inv';entry.onclick=()=>{SFX.click();open_('bag')};
addEventListener('keydown',e=>{if(e.code!=='KeyI')return;if(!ov.hidden)close();else if(S.mode==='play'||S.mode==='menu')open_()});
const modePrev=setMode;setMode=function(m){modePrev(m);if(m==='play'||m==='over'){ov.hidden=true}};
if(window.meta)dress();else if(typeof meta!=='undefined'&&meta)dress();
})();
