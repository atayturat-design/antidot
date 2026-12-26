// Новые враги и боссы, метро, торговец, тайники, мотоцикл, волны, выживание, погода.

// ---- враги ----
const ghostM=new THREE.MeshBasicMaterial({color:0x0a1414,transparent:true,opacity:.09,depthWrite:false});
function makeGhost(){const m=makeZombie(1);m.g.traverse(o=>{if(o.isMesh&&!o.userData.noflash){o.userData.solid=o.material;o.material=ghostM}else if(o.isMesh)o.visible=false});m.ghost=true;return m}
function reveal(e,on){if(!e.m.ghost||e.shown===on)return;e.shown=on;e.mats=[];e.m.g.traverse(o=>{if(o.isMesh&&o.userData.solid){o.material=on?o.userData.solid:ghostM;e.mats.push([o,o.material])}})}
function makeSoldier(){const m=makeZombie(1.05);const h=mk(m.head,half,M.metal,0,.08,0,.21,.19,.22);h.rotation.x=-.1;mk(m.arms[1],cube,M.gun,.02,-.72,.06,.08,.7,.12);mk(m.arms[1],cube,M.gun,.02,-.5,.18,.06,.1,.2);return m}
const bossLook=(s,prop)=>()=>{const m=makeZombie(s);prop?.(m);return m};
Object.assign(KIND,{
 ghost:{make:makeGhost,hp:45,sp:3.1,dmg:12,r:.42,h:1.15,hit:.55},
 soldier:{make:makeSoldier,hp:55,sp:2.4,dmg:8,r:.45,h:1.2,hit:.55,range:12},
 bruiser:{make:()=>makeZombie(2),hp:420,sp:2.5,dmg:24,r:.85,h:2.2,hit:1.05},
 alpha:{make:bossLook(2.1,m=>{for(const k of[-1,1])mk(m.head,limb,M.trunk,k*.14,.25,0,.06,.45,.06,0,0,-k*.6)}),hp:700,sp:2.6,dmg:20,r:.95,h:2.3,hit:1.15,big:true,name:'Вожак стаи'},
 butcher:{make:bossLook(2.2,m=>{mk(m.arms[1],cube,M.metal,0,-.95,.1,.06,.55,.34);mk(m.t,cube,M.red,0,.3,.17,.3,.45,.04)}),hp:950,sp:2.4,dmg:24,r:1,h:2.4,hit:1.2,big:true,name:'Мясник'},
 driver:{make:bossLook(2.3,m=>{mk(m.head,cyl,M.metal,0,.2,0,.22,.12,.22);mk(m.arms[0],cube,M.metal,0,-1,.1,.09,.9,.09)}),hp:1050,sp:2.7,dmg:24,r:1,h:2.5,hit:1.25,big:true,name:'Машинист'},
 zarubin:{make:bossLook(2.4,m=>{mk(m.t,cube,M.white,0,.22,.19,.34,.6,.03);for(const k of[-1,1])mk(m.t,limb,M.red,k*.45,.75,-.15,.09,.7,.09,-.4,0,-k*.7)}),hp:1500,sp:2.9,dmg:28,r:1.05,h:2.6,hit:1.3,big:true,name:'Профессор Зарубин'}});
KIND.boss.name='Страж Зарубина';
const PAY={zombie:3,spider:2,fly:4,brute:12,ghost:6,soldier:6,bruiser:70,core:20};

// боссы меняются дважды: на двух третях и на трети здоровья
function bossTick(e,dt){const k=e.hp/e.max,f=k<.34?3:k<.67?2:1;e.form??=1;
 if(f>e.form){e.form=f;e.stun=1;e.sp*=1.22;e.m.g.scale.multiplyScalar(1.1);SFX.growl();SFX.hitT();S.shake=.8;say(`${e.k.name}: форма ${f}`,1600);for(let i=0;i<(f===2?3:5);i++)spawn(f===2?'spider':'zombie');
  const l=glow(e.k.h*2.4,{color:f===2?0xff8020:0xff1020,opacity:.4});l.position.y=e.k.h*.8/e.m.g.scale.y;e.m.g.add(l);if(f===2&&BOSS[e.kind])bossDomain(e)}
 if(e.form===3&&(e.ring=(e.ring??2)-dt)<0){e.ring=4.5;const p=e.m.g.position;for(let i=0;i<10;i++){const a_=i*.628,m=new THREE.Mesh(ball,ballMat);m.scale.setScalar(.17);m.add(glow(7,{color:0xff5040,opacity:.8}));m.position.set(p.x,1.1,p.z);scene.add(m);balls.push({m,v:new V3(Math.sin(a_)*7,0,Math.cos(a_)*7),dmg:12,t:3})}SFX.spit()}}
function bossDomain(){S.bossDom=9;applyTheme('dead');say('Территория босса: «Мёртвая палата». Откройте свою!',2600);SFX.cast();S.shake=.6}

// ---- цвета новых мест ----
Object.assign(TH,{metro:{c:[0x7a8a3c,0x12160a,0xe8ffb0,0x333a1c,0xff2a1c],d:.038},
 domain:{c:[0xc4281c,0x14020a,0xff2a1c,0x2a0408,0xffffff],d:.012},
 dead:{c:[0x2f6a3a,0x020a04,0xb8ff4a,0x0a2410,0xb8ff4a],d:.05}});
const levelTheme=()=>S.surv?'home':CH[S.ch].th;

// ---- метро ----
function buildMetro(){seed=53;begin({x:11,z0:-72,z1:42});ribbon(()=>0,-90,70,11);
 for(const x of[-2.4,-1,1,2.4])box('metal',x,.04,-15,.14,.08,140);for(let z=50;z>-80;z-=1.6){box('wood',-1.7,.02,z,2.2,.05,.4);box('wood',1.7,.02,z,2.2,.05,.4)}
 for(const s of[-1,1])for(let z=44;z>-80;z-=6){box('wall',s*12,3,z,1,6,6);if(sr()<.3)box('win',s*11.45,2.6,z,.06,.5,2.2)}
 for(let z=38;z>-76;z-=9){box('metal',0,6,z,24,.5,.6);for(const s of[-1,1]){box('wall',s*7.4,3,z,.7,6,.7);SOL.push({x:s*7.4,z,hx:.35,hz:.35,top:99})}}
 for(const[x,z,len]of[[-4.6,14,12],[4.6,-20,14],[-4.6,-44,10]]){box('metal',x,1.55,z,2.6,2.4,len);box('wood',x,.3,z,2.3,.5,len-1);for(let a_=-len/2+1.2;a_<len/2-.6;a_+=2)for(const s of[-1.32,1.32])box(sr()<.25?'win':'glass',x+s,1.9,z+a_,.05,.8,1.3);solid(x,z,1.3,len/2,2.8)}
 for(const[x,z]of[[3,24],[-9,0],[9,-6],[1,-34],[-8,-60],[8,-52]])barrel(x,z);for(const[x,z]of[[8,18],[9,19],[-9,-18],[5,-62],[-3,-2]])crate(x,z);
 box('metal',9.6,1.4,-12,.5,1.6,1);lampGlow(9.2,2.2,-12,3,0xffd21f);solid(9.6,-12,.3,.6,2.2);
 for(let z=34;z>-76;z-=14)lampGlow(z%28?-7:7,5.4,z,4.5,0xd8ff80,.55);
 box('wall',0,7,-78,26,3,2);lampGlow(0,3,-75,9,0xfff0c8,.5);grass(160,10,-70,40);finish()}
LEVELS.metro=buildMetro;
SCENES.metro=()=>[
 {at:'world',th:'metro',mus:'tense',fade:'in',d:5.5,c:[5,2.2,42,0,1.5,0,2,1.6,30,0,1.4,0],f:52,on(){Girl.hide();Hero.at(0,38,Math.PI,'idle').go(0,31,4.6)},t:'Заряды Рыси сработали у самых дверей. Улица под завалом. К больнице можно пройти только через метро.'},
 {who:'G',t:'{H}, я поймала старую запись клиники. Профессор Зарубин. Всё началось с его «прививки».',c:[-2.2,1.6,27.5,0,1.45,31,-1.6,1.5,28.3,0,1.45,31],f:36,sfx:'radio',on(){Hero.at(0,31,Math.PI+.3,'idle')}},
 {who:'H',t:'Та женщина назвала меня «семнадцатый». И укус в лесу меня не взял. Мне есть о чём его спросить.',c:[1.3,1.55,28.6,0,1.45,31,.9,1.55,29,0,1.45,31],f:30,on(){Hero.pose('hold',4)}},
 {d:3.6,t:'',c:[0,1.4,26,0,1.6,-20,0,1.6,22,0,1.8,-30],f:56,sfx:'growl',on(){Hero.at(0,31,Math.PI,'guard');for(const[x,z]of[[-2,6],[1.5,2],[3,9]]){const p=Cine.prop('zombie',x,z,0);p.v=1.6}},fade:'out'}];

// ---- главы: метро и боссы в каждой ----
CH.splice(2,0,{name:'Метро',intro:'metro',level:'metro',th:'metro',start:[0,37],mus:'tense',steps:[
 {t:'goto',p:[7.8,-12],r:2.6,txt:'Включи рубильник',foe:{max:6,rate:1.6,k:{zombie:4,ghost:1}},say:[['V','Свет в тоннеле выключен. Рубильник у правой стены.'],['H','Здесь кто-то есть. Я его не вижу.'],['V','Это «тихие». Они видны только вблизи.']]},
 {t:'hold',p:[7.8,-12],r:9,time:30,txt:'Держись, пока запускается генератор',mus:'fight',foe:{max:8,rate:1.1,k:{zombie:3,ghost:2,soldier:1}},say:[['G','Я слышу выстрелы. Только не молчи.']]},
 {t:'kill',kind:'driver',at:[0,-50],txt:'Победи Машиниста',mus:'boss',foe:{max:4,rate:3,k:{zombie:1,ghost:1}}},
 {t:'goto',p:[0,-68],r:3,txt:'Выйди из тоннеля',foe:{max:6,rate:1.6,k:{zombie:3,spider:2}}}]});
CH[0].steps.push({t:'kill',kind:'alpha',at:[road(-44),-44],txt:'Победи вожака стаи',mus:'boss',foe:{max:3,rate:3,k:{zombie:1}},say:[['G','Что это за рёв?..']]});
CH[1].steps.splice(3,0,{t:'kill',kind:'butcher',at:[0,-52],txt:'Победи Мясника',mus:'boss',foe:{max:4,rate:3,k:{zombie:2,soldier:1}},say:[['V','Дорогу держит кто-то очень крупный.']]});
CH[5].steps.push({t:'kill',kind:'zarubin',at:[road(-92),-92],txt:'Зарубин ждёт у дома',mus:'boss',foe:{max:4,rate:3,k:{zombie:2,ghost:1}},say:[['Z','Адрес в вашей карте не менялся, семнадцатый. Я подожду у двери.'],['H','Отойдите от дома.'],['Z','Отдайте дозу. С ней и с вашей кровью я начну заново.']]});
// солдаты и «тихие» в обычных боях
for(const[c_,i,o]of[[1,1,{soldier:1}],[1,2,{soldier:1}],[3,0,{ghost:1}],[4,0,{soldier:1,ghost:1}],[5,0,{soldier:1,ghost:1}]])Object.assign(CH[c_].steps[i].foe.k,o);

// ---- торговец у костра ----
const trader=new THREE.Group();trader.visible=false;scene.add(trader);
{const h=makeHuman(false);h.g.visible=true;h.gun.visible=false;h.g.userData.ribbon.visible=false;h.sh.visible=true;h.b.position.y=-.42;for(const l of h.legs){l.rotation.x=-1.5;l.userData.k.rotation.x=1.4}h.head.rotation.x=.2;h.t.rotation.x=.15;mk(h.head,ball,M.white,0,-.1,.13,.11,.1,.06);h.g.position.set(.9,0,0);h.g.rotation.y=-Math.PI/2;trader.add(h.g);
 for(let i=0;i<3;i++)mk(trader,cyl,M.wood,0,.08,0,.07,.8,.07,Math.PI/2,i*1.05);const f=glow(3.2,{color:0xff9030});f.position.y=.5;f.name='fire';trader.add(f);const col=new THREE.Mesh(new THREE.CylinderGeometry(.35,.5,14,14,1,true),shaftMat.clone());col.material.color.setHex(0x8affb0);col.material.opacity=.2;col.position.y=7;trader.add(col);trader.userData.h=h}
function placeTrader(){const s=S.surv?[road(74)+3,70]:[CH[S.ch].start[0]+3.6,CH[S.ch].start[1]-5];const p=a.set(s[0],0,s[1]);collide(p,1.1);trader.position.copy(p);trader.visible=true}

// ---- тайники ----
const NOTES=['Записка: «Зарубин набирал добровольцев для прививки от простуды».','Записка: «Один из пятидесяти не обратился. Его фамилию вырвали из списка».','Записка: «Если кровь такого человека смешать с антидотом, хватит на всех».','Фото: двое в лодке на озере. Лодка с дырой.','Записка: «Номер 17 ничего не помнит о клинике. Так и задумано».'];
const SECRETS=[[[-22,20,'coins'],[22,-14,'note'],[-21,-40,'boss']],[[-10,50,'note'],[10,-18,'coins']],[[-9.5,26,'coins'],[9,-58,'note']],[[18,30,'coins'],[-19,-38,'note']],[[-22,34,'note'],[22,-40,'coins'],[-20,-20,'boss']],[[-22,40,'coins'],[21,-60,'note']]];
const secrets=[];
function placeSecrets(){for(const s of secrets)scene.remove(s.g);secrets.length=0;if(S.surv)return;(SECRETS[S.ch]||[]).forEach(([x,z,kind],i)=>{const id=S.ch+'-'+i;if(meta.sec[id])return;const p=new V3(x,0,z);collide(p,.6);const g=new THREE.Group();mk(g,cube,M.wood,0,.25,0,.6,.45,.45);mk(g,cube,M.red,0,.5,0,.64,.08,.49);const l=glow(kind==='boss'?1.2:1.8,{color:kind==='boss'?0xff4030:0xffd21f,opacity:.6});l.position.y=.8;g.add(l);g.position.copy(p);scene.add(g);secrets.push({g,id,kind,i})})}
function secretTick(){for(const s of[...secrets]){if(Math.hypot(s.g.position.x-pos.x,s.g.position.z-pos.z)>1.6)continue;scene.remove(s.g);secrets.splice(secrets.indexOf(s),1);meta.sec[s.id]=1;SFX.pick();
 if(s.kind==='coins'){coins(90);say('Тайник: +90 монет',1600)}else if(s.kind==='boss'){say('Это был не тайник…',1600);spawn('bruiser',[s.g.position.x+3,s.g.position.z]);SFX.growl()}else{coins(20);chat([['R',NOTES[(S.ch+s.i)%NOTES.length]]])}
 track('secret');save()}}

// ---- мотоцикл в последней главе ----
const moto=new THREE.Group();moto.visible=false;scene.add(moto);
{const w=new THREE.TorusGeometry(.34,.1,8,18);for(const z of[-.68,.68])mk(moto,w,M.boot,0,.42,z,1,1,1,0,Math.PI/2);mk(moto,cube,M.metal,0,.66,0,.26,.26,1);mk(moto,cube,M.red,0,.86,.22,.3,.18,.5);mk(moto,cube,M.boot,0,.8,-.34,.26,.12,.6);mk(moto,cube,M.metal,0,1.05,.62,.8,.07,.07);mk(moto,cube,M.metal,0,.75,.66,.1,.7,.1,-.35);const h=glow(1.4,{color:0xfff0c0});h.position.set(0,.9,.85);moto.add(h)}
function placeMoto(){S.ride=false;moto.visible=!S.surv&&S.ch===8&&S.step===0;if(moto.visible){moto.position.set(road(77)-1,0,77);moto.rotation.y=Math.PI}}
function toggleRide(){S.ride=!S.ride;if(S.ride){SFX.growl();say('Поехали',800)}else{moto.position.set(pos.x+1,0,pos.z);moto.rotation.y=S.face}}
function rideTick(dt){if(!S.ride)return;if(cur()?.t!=='goto'){S.ride=false;moto.visible=false;return}moto.position.copy(pos);moto.rotation.y=S.face;
 const v=Math.hypot(vel.x,vel.z);if(v>4)for(const e of[...foes]){if(!e.k.big&&e.m.g.position.distanceTo(pos)<1.5){S.inv=Math.max(S.inv,.3);damage(e,90,{dir:new V3(vel.x/v,0,vel.z/v)});S.shake=.3}}}

// ---- действие рядом с предметом ----
function actionTick(){let t='';if(trader.visible&&trader.position.distanceTo(pos)<3)t='Торговать';else if(S.ride)t='Слезть';else if(moto.visible&&moto.position.distanceTo(pos)<2.4)t='Сесть на мотоцикл';$('talk').hidden=!t;txt('talk',t)}
function doAction(){audio();if($('talk').textContent==='Торговать')openShop('play',true);else if(S.ride||moto.visible&&moto.position.distanceTo(pos)<3)toggleRide()}

// ---- волны и выживание ----
const SURV={t:'endless',txt:'Выживание',mus:'fight',foe:{max:8,rate:1,k:{zombie:6,spider:2,fly:1,soldier:1,ghost:.5,brute:.6}}};
function startSurvival(){audio();hero.g.visible=true;S.surv=true;S.ch=0;S.step=0;clearAll();LEVELS.home();NAV.build();applyTheme('home');rain.visible=false;st=STAT();place0([road(74),74]);S.hp=st.max;S.cp=[pos.x,pos.z];S.wave=1;S.waveT=30;S.spawnT=2;S.has2=true;if(!(meta.res[S.w]>0))meta.res.pistol=Math.max(meta.res.pistol||0,16);placeTrader();placeSecrets();placeMoto();setMode('play');Music.play('fight');goalMark.visible=false;say('Волна 1',1800)}
function survivalTick(dt){S.waveT-=dt;if(S.waveT<=0){S.wave++;S.waveT=30;coins(25);track('wave',S.wave);say(`Волна ${S.wave}`,1800);SFX.hitT();if(S.wave%5===0){const k=['alpha','lynx','butcher','kai','driver','inga','gromov','mark','sablin','zarubin'][(S.wave/5-1)%10];spawn(k)}save()}
 SURV.foe.max=Math.min(15,7+S.wave);SURV.foe.rate=Math.max(.45,1.2-S.wave*.07);txt('task',`Волна ${S.wave} — следующая через ${Math.ceil(S.waveT)} с`)}
// одна большая волна за главу и редкий мини-босс
function chapterTick(dt){if(S.surv)return;S.chT=(S.chT||0)+dt;if(!S.waved&&S.step>=1&&S.chT>25&&cur().t!=='kill'){S.waved=true;say('Волна заражённых!',1800);SFX.growl();S.shake=.5;for(let i=0;i<4;i++)spawn(i%4?'zombie':'spider')}
 if(!S.mini&&S.chT>45&&cur().t==='goto'&&!cur().time){S.mini=true;if(Math.random()<.35){say('Рядом кто-то большой',1600);spawn('bruiser')}}}

// ---- погода и меню ----
let storm=0,rainT=40;
function skyTick(dt){const play=S.mode==='play'||S.mode==='menu';if(!play)return;
 if(S.mode==='menu'){rain.visible=true;for(const p of Cine.props){const g=p.m.g.position;g.z+=dt*.28;if(g.z>MENU[1]-4)g.z=MENU[1]-17}}
 else if((rainT-=dt)<0){rainT=rnd(60,30);rain.visible=!rain.visible&&!(S.domain>0)}
 if(rain.visible&&(storm-=dt)<0){storm=rnd(11,5);const f=$('flash');f.style.transition='none';f.style.opacity=.3;f.offsetWidth;f.style.transition='opacity .7s';f.style.opacity=0;setTimeout(()=>snd('noise',300,40,1.8,.35,1),350)}}
