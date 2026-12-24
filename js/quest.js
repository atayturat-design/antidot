// Тайный двойник, ребёнок-попутчик, диктофоны Зарубина, 4-я концовка и концовка «Поздно».
(()=>{
const basic=(color,o={})=>new THREE.MeshBasicMaterial({color,fog:false,...o});
// ---- двойник героя ----
const dark=basic(0x16020a),eyeRed=basic(0xff1830);
function mirrorMan(){const h=makeHero(),st={w:'katana',face:0,vx:0,vz:0,ground:true,swing:0,swingD:.45,comboN:0,dash:null,draw:0};h.g.traverse(o=>{if(o.isMesh&&!o.userData.noflash)o.material=dark});h.fl.visible=false;for(const s of[-1,1])mk(h.head,cube,eyeRed,s*.06,.05,.18,.04,.02,.02);
 return{g:h.g,b:h.b,st,anim(e,dt,v){st.face=h.g.rotation.y;st.vx=Math.sin(st.face)*v;st.vz=Math.cos(st.face)*v;if(st.swing>0)st.swing=Math.max(0,st.swing-dt);heroAnim(h,dt,v,false,st)}}}
KIND.double={make:mirrorMan,hp:620,sp:4,dmg:19,r:.5,h:1.2,hit:.6,big:true,name:'Двойник'};
KIND.shade={make:mirrorMan,hp:80,sp:4.2,dmg:11,r:.45,h:1.2,hit:.55};PAY.shade=8;
const specialPrev=special;special=function(e,dt,d,ux,uz){if(e.kind!=='double'&&e.kind!=='shade')return specialPrev(e,dt,d,ux,uz);const st=e.m.st,p=e.m.g.position;
 if(e.sw>0){const was=e.sw;e.sw-=dt;if(was>.22&&e.sw<=.22&&d<2.7&&pos.y-(S.by||0)<1.3)hurt(e.k.dmg);return true}
 if(d<2.2){if((e.bite2=(e.bite2||0)-dt)<=0){e.bite2=.75;e.sw=.45;st.swing=st.swingD=.45;st.comboN=(st.comboN+1)%3;SFX.slash();shock(a.set(p.x+ux*1.2,1.1,p.z+uz*1.2),0xff1830,1.8,.2)}return true}
 if((e.m2=(e.m2??2.5)-dt)<0&&d>4&&d<14){e.m2=3.6;burst(center(e,a),20,0x7a0a1a,6,.11);p.x+=ux*(d-1.8);p.z+=uz*(d-1.8);collide(p,.5);burst(center(e,a),20,0x7a0a1a,6,.11);SFX.zap()}return false};
let shard=null;
const hideShard=()=>{if(shard){scene.remove(shard);shard=null}};
function placeShard(){hideShard();if(S.surv||S.ch!==5||meta.sec.double)return;const g=new THREE.Group();mk(g,cube,basic(0xc0e8ff),0,1.3,0,.7,1.8,.05,0,0,.2);mk(g,cube,basic(0xff1830),0,1.45,.04,.12,.04,.01);const l=glow(2.6,{color:0x80d0ff,opacity:.6});l.position.y=1.3;g.add(l);const p=a.set(11,0,22);collide(p,.6);g.position.copy(p);scene.add(g);shard=g}
const dmgPrev=damage;damage=function(e,d,o={}){const was=e.hp;dmgPrev(e,d,o);if(e.kind==='double'&&was>0&&e.hp<=0){meta.sec.double=1;coins(300);save();say('Двойник повержен! +300 монет',2600);chat([['H','Это был… я? Такой, каким он меня оставил в клинике.']])}};

// ---- ребёнок-попутчик: глава «Метро» ----
const kid=makeHuman(false);kid.g.scale.setScalar(.62);kid.g.userData.ribbon.visible=false;if(kid.gun)kid.gun.visible=false;kid.g.visible=false;kid.eye.color.setHex(0xffffff);mk(kid.t,cube,basic(0xffc040),0,.3,.17,.3,.34,.04);
const lamp=glow(1.6,{color:0xffd080,opacity:.55});lamp.position.y=2.1;kid.g.add(lamp);
const tag=document.createElement('div');tag.id='kid';tag.hidden=true;tag.innerHTML='<span>Тимка</span><i><u></u></i>';document.body.append(tag);
const K={on:false,hp:100,ph:0,said:0};
function placeKid(){K.on=!S.surv&&S.ch===2;K.hp=100;kid.g.visible=K.on;if(!K.on){tag.hidden=true;return}kid.g.position.set(pos.x+1.2,0,pos.z+1.2)}
function kidTick(dt){const p=kid.g.position;let dx=pos.x-p.x,dz=pos.z-p.z,d=Math.hypot(dx,dz),v=0;
 if(d>16){p.set(pos.x+1,0,pos.z+1);d=1.4}else if(d>2){v=Math.min(5.4,(d-1.6)*3);p.x+=dx/d*v*dt;p.z+=dz/d*v*dt;collide(p,.28)}
 kid.g.rotation.y=Math.atan2(dx,dz);K.ph+=dt*v*3.2;const s=Math.sin(K.ph)*Math.min(1,v/2);kid.legs[0].rotation.x=-s*.8;kid.legs[1].rotation.x=s*.8;kid.arms[0].rotation.x=s*.6;kid.arms[1].rotation.x=-s*.6;
 let near=0;for(const e of foes)if(!e.k.fixed&&!e.human&&!e.sleep&&e.m.g.position.distanceTo(p)<1.25)near++;
 if(near){K.hp-=near*6*dt;if((K.said-=dt)<0){K.said=5;chat([['K','Они рядом! Помоги!']]);SFX.snarl()}}else K.hp=Math.min(100,K.hp+5*dt);
 if(K.hp<=0){K.on=false;kid.g.visible=false;tag.hidden=true;end('Тимка не выжил.')}}

// ---- диктофоны ----
const TAPES=['«Запись один. Маши не стало в четыре утра. Я больше никому этого не позволю».','«Запись два. Пятьдесят ампул. Людям скажем, что это прививка от простуды».','«Запись три. Они не умирают. Они и не живут. Я ошибся в одной цифре».','«Запись четыре. Семнадцатый здоров. Его кровь убивает мой вирус».','«Запись пять. Первую ампулу, чистую, я положил в Машин медальон».','«Запись шесть. Дозу не нужно тратить целиком. Капля на ней растёт в крови семнадцатого, как дрожжи».'];
const SPOT=[[-14,8],[9,12],[-8,10],[12,14],[-10,26],[5,40]];
meta.tapes??={};const have=()=>TAPES.filter((t,i)=>meta.tapes[i]).length;
let tape=null;
const hideTape=()=>{if(tape){scene.remove(tape.g);tape=null}};
function placeTape(){hideTape();const i=[0,1,2,3,5,8].indexOf(S.ch);if(S.surv||i<0||meta.tapes[i]||!SPOT[i])return;const g=new THREE.Group();mk(g,cube,M.metal,0,.6,0,.5,.32,.14);for(const s of[-1,1])mk(g,cube,basic(0x40e8ff),s*.11,.6,.08,.12,.12,.02);const l=glow(2,{color:0x40e8ff,opacity:.75});l.position.y=.6;g.add(l);const p=a.set(SPOT[i][0],0,SPOT[i][1]);if(i===5)p.x+=road(40);collide(p,.6);g.position.copy(p);scene.add(g);tape={g,i}}

const stepPrev=startStep;startStep=function(i,again){stepPrev(i,again);if(i===0||again||!K.on)placeKid();if(S.ch!==2||S.surv){K.on=false;kid.g.visible=false;tag.hidden=true}placeTape();placeShard();if(i===0&&!again&&K.on)chat([['K','Дядь, не бросай меня. Я знаю, где тут выход.'],['H','Держись рядом, Тимка.']])};
const updPrev=update;update=function(dt){updPrev(dt);if(S.mode!=='play')return;
 if(K.on){kidTick(dt);if(K.on){tag.hidden=false;tag.lastChild.firstChild.style.width=Math.max(0,K.hp)+'%'}}
 if(tape){tape.g.rotation.y+=dt*2;if(Math.hypot(tape.g.position.x-pos.x,tape.g.position.z-pos.z)<1.6){const i=tape.i;meta.tapes[i]=1;hideTape();save();SFX.radio();SFX.pick();say(`Диктофон ${have()} из 6`,2200);chat([['Z',TAPES[i]]])}}
 if(shard){shard.rotation.y+=dt;if(Math.hypot(shard.position.x-pos.x,shard.position.z-pos.z)<2){const p=shard.position.clone();hideShard();spawn('double',[p.x,p.z]);SFX.glass();SFX.roar();say('Двойник',1800);chat([['H','У него моё лицо…']])}}};
const modePrev=setMode;setMode=function(m){modePrev(m);if(m!=='play')tag.hidden=true;if(m==='cine'||m==='menu')kid.g.visible=false;else if(K.on)kid.g.visible=true};
const clearPrev=resetCombat;resetCombat=function(){hideTape();hideShard();K.on=false;kid.g.visible=false;tag.hidden=true;clearPrev()};
const donePrev=chapterDone;chapterDone=function(){if(K.on&&K.hp>0){meta.flags.kid=1;meta.flags.kind=(meta.flags.kind||0)+1;coins(150);say('Тимка спасён! +150 монет',2600)}donePrev()};

// ---- 4-я концовка: все шесть диктофонов ----
window.addTape=shots=>{const s=shots.find(q=>q.choice&&q.choice.some(c=>c[0]==='Разделить пополам'));if(s&&have()>=6&&!s.choice.some(c=>c[0]==='Вспомнить всё'))s.choice.push(['Вспомнить всё','Шесть записей складываются в одно. Есть способ, чтобы дозы хватило всем.',()=>SCENES.endD()]);return shots};
SCENES.endD=()=>(Cine.ending='D',[
 {at:'cabin',th:'cabinDawn',who:'H',t:'Я вспомнил. Шесть записей. Дозу не надо тратить целиком — ей нужна только капля.',c:[1.7,1.45,1.3,1.7,1.28,-1.3,1.68,1.4,.8,1.7,1.25,-1.3],f:36,mus:'hope',on(){Hero.at(1.95,-1.32,-1.5,'show')}},
 {at:'memory',th:'memory',fade:'in',who:'Z',t:'Маша… Я хранил чистую ампулу для тебя. Пусть она достанется тем, кого ещё можно спасти.',c:[2.6,1.7,3.6,0,1.1,-.6,1.4,1.55,2.8,0,1.15,-.6],f:40,on(){Girl.hide();Hero.hide()},fade:'out'},
 {at:'cabin',th:'cabinDawn',fade:'in',who:'G',t:'{H}… ты всё вспомнил? И меня?',c:[1,1.5,.2,1.6,1.3,-1.3,1.1,1.45,0,1.6,1.3,-1.3],f:32,on(){infect(Girl,0);infect(Hero,0);Girl.shake=0;Girl.eyes(WHITE).at(1.4,-1.25,1.55,'hug');Hero.eyes(WHITE).at(1.95,-1.32,-1.5,'hug')}},
 {who:'H',t:'Тебя я и не забывал.',c:[1,1.5,.2,1.6,1.3,-1.3,1.3,1.42,-.1,1.6,1.3,-1.3],f:28},
 {at:'world',th:'dawn',fade:'in',d:7,who:'R',t:'«Рассвет» — всем. Лекарство растёт. Его хватит на каждого, кто ещё стоит. И на тех, кто уже упал.',c:[8,1.1,-99,3.4,1.4,-108,6.4,1.2,-101,3.4,1.5,-108],f:44,on(){SET.lamp.visible=true;Hero.at(...PORCH(-.35),.2,'sit');Girl.at(...PORCH(.35),-.2,'sit')},fade:'out'},
 {d:7,big:'Обратный рассвет',small:'Тайная концовка 4 из 4',c:[6,4,-94,3,5,-110,6,8,-90,2,9,-110],f:50,fade:'io'}]);

// ---- опоздали домой ----
SCENES.late=()=>[
 {at:'cabin',th:'cabinDawn',fade:'in',mus:'sad',d:5.5,t:'Свет пополз по полу. Дверь так и не открылась.',c:[2.2,1.6,3,-.9,1.2,-1.6,1.2,1.5,2.4,-1.7,1.2,-1.2],on(){Hero.hide();radioOff();ribbonOn(false);infect(Girl,1);Girl.eyes(RED).at(-1.6,-1.2,.4,'slump');Girl.shake=.5}},
 {who:'G',t:'{H}?.. Ты обещал… до рассвета…',c:[-.4,1.4,.4,-1.6,1.1,-1.3,-.7,1.3,.1,-1.6,1.1,-1.3],f:32,sfx:'heart',on(){Girl.at(-1.6,-1.2,.4,'sad')},cue:[[2,()=>Girl.pose('monster',3)]]},
 {d:4,big:'Поздно',small:'Концовка: рассвет без вас',c:[1,1.4,1.6,-1.6,1.2,-1.3,.4,1.3,1,-1.6,1.3,-1.3],f:44,sfx:'growl',fade:'io'}];
const endPrev=end;end=function(why){if(/^Рассвет наступил/.test(why)&&!S.surv){$('chat').hidden=true;Cine.start(SCENES.late(),()=>endPrev(why));return}endPrev(why)};
})();
