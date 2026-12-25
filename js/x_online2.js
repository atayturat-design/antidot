// Онлайн, часть вторая: орда вдвоём, подъём напарника, быстрые команды, передача припасов,
// панель напарника с задержкой связи, имя игрока, приглашение, припасы на арене дуэли.
(()=>{
const X=window.XNET;if(!X)return;
const{N,other,send,ext}=X;
const coop=()=>N.on&&N.mode!=='duel',horde=()=>N.on&&N.mode==='horde',duel=()=>N.on&&N.mode==='duel',play=()=>N.on&&S.mode==='play'&&other.has;
const el=(tag,id,par,t)=>{const e=document.createElement(tag);if(id)e.id=id;if(t)e.textContent=t;par?.append(e);return e};
const css=document.createElement('style');css.textContent=`
#x2-panel{position:fixed;left:50%;translate:-50% 0;top:calc(env(safe-area-inset-top,0px) + 70px);z-index:3;pointer-events:none;width:190px;font:800 11px Rubik,sans-serif;color:#dff2ff;text-shadow:0 1px 2px #000;text-align:center}
#x2-panel .bar{height:6px;background:#000a;box-shadow:inset 0 0 0 1px #60c8ff55;margin-top:2px}#x2-panel .bar i{display:block;height:100%;background:#4fd0ff;transform-origin:left}
#x2-btn{position:fixed;left:calc(env(safe-area-inset-left,0px) + 12px);top:calc(env(safe-area-inset-top,0px) + 184px);z-index:5;min-width:44px;min-height:40px;border:0;background:#0c2c44e0;box-shadow:inset 0 0 0 1px #60c8ff99;color:#cdeeff;font:800 12px Rubik,sans-serif}
#x2-menu{position:fixed;left:calc(env(safe-area-inset-left,0px) + 66px);top:calc(env(safe-area-inset-top,0px) + 96px);z-index:6;display:flex;flex-direction:column;gap:4px}
#x2-menu button{min-height:36px;min-width:140px;border:0;background:#06121cf0;box-shadow:inset 0 0 0 1px #60c8ff66;color:#eef;font:800 12px Rubik,sans-serif}
#x2-up{position:fixed;left:50%;top:62%;translate:-50% 0;z-index:5;pointer-events:none;font:800 14px Rubik,sans-serif;color:#9affc0;text-shadow:0 1px 4px #000}
#x2-panel[hidden],#x2-btn[hidden],#x2-menu[hidden],#x2-up[hidden]{display:none}
body.fin #x2-panel,body.fin #x2-btn,body.fin #x2-menu{display:none}`;
document.head.append(css);
const panel=el('div','x2-panel',document.body),pname=el('div','',panel),bar=el('div','',panel);bar.className='bar';const fill=el('i','',bar);
const up=el('div','x2-up',document.body),btn=el('button','x2-btn',document.body,'Связь'),menu=el('div','x2-menu',document.body);
panel.hidden=up.hidden=btn.hidden=menu.hidden=true;
btn.onclick=()=>{menu.hidden=!menu.hidden;SFX.click()};

// ---------- быстрые команды: текст и столб света на месте того, кто зовёт ----------
const beacon=new THREE.Group();beacon.visible=false;scene.add(beacon);
const beam=new THREE.Mesh(new THREE.CylinderGeometry(.12,.35,14,10,1,true),new THREE.MeshBasicMaterial({color:0x60c8ff,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));beam.position.y=7;beacon.add(beam);
let beaconT=0;
const CALLS=['Ко мне!','Помоги!','Осторожно!','Молодец!'];
const item=(t,f)=>{const b=el('button','',menu,t);b.onclick=()=>{menu.hidden=true;SFX.click();if(play())f()};return b};
CALLS.forEach((t,i)=>item(t,()=>{send({t:'call',i,x:+pos.x.toFixed(1),y:+pos.y.toFixed(1),z:+pos.z.toFixed(1)});say(`Вы: ${t}`,900)}));
ext.call=m=>{const t=CALLS[m.i];if(!t||!N.on)return;say(`${other.name}: ${t}`,2200);buzz([30,40,30]);SFX.pick();if(m.i<2){beacon.position.set(+m.x||0,+m.y||0,+m.z||0);beacon.visible=true;beaconT=7}};

// ---------- передача припасов: только рядом ----------
const near=()=>Math.hypot(pos.x-other.x,pos.z-other.z)<3.5&&Math.abs(pos.y-other.y)<1.6;
const gAmmo=item('Дать патроны',()=>{if(!near()){say('Подойдите ближе к напарнику',1200);return}const w=WPN[S.w].melee?'pistol':S.w,n=Math.min(meta.res[w]||0,w==='shotgun'?4:w==='rifle'?15:8);if(!(n>0)){say('В запасе пусто',1200);return}meta.res[w]-=n;send({t:'give',w,n});say(`Отдано: ${n} патр.`,1200)});
const gMed=item('Дать бинт',()=>{if(!near()){say('Подойдите ближе к напарнику',1200);return}const v=window.CRAFT?.inv();if(!v?.bandage){say('Бинтов нет',1200);return}v.bandage--;send({t:'give',w:'bandage',n:1});say('Бинт отдан',1200)});
ext.give=m=>{if(!coop())return;const n=clamp(m.n|0,0,15);if(!n)return;
 if(m.w==='bandage'){window.CRAFT?.give('bandage',1);say(`${other.name} дал вам бинт`,1800)}
 else if(WPN.hasOwnProperty(m.w)&&!WPN[m.w].melee){meta.res[m.w]=(meta.res[m.w]||0)+n;say(`${other.name}: +${n} патр.`,1800)}SFX.pick()};

// ---------- поднять напарника ----------
let lift=0;
ext.revive=()=>{if(coop()&&N.down>0){N.down=.01;say(`${other.name} поднимает вас`,1200)}};

// ---------- задержка связи ----------
let ping=-1,pingT=0;
ext.ping=m=>send({t:'pong',at:m.at});
ext.pong=m=>{const d=performance.now()-m.at;if(d>=0&&d<1e5)ping=Math.round(d)};

// ---------- орда ----------
const W={n:0,rest:5,left:0,spawnT:0,kills:0,best:0};
try{W.best=+localStorage['antidot-horde']||0}catch(e){}
const kinds=n=>Object.assign({zombie:6},n>1&&{runner:2},n>2&&{crawler:1.5,dog:1},n>3&&{spitter:.8},n>4&&{bloater:.6,soldier:.8},n>6&&{brute:.5});
function spot(){const ax=Math.random()<.5||other.down?pos:{x:other.x,z:other.z};for(let i=0;i<30;i++){const a=rnd(6.283),d=rnd(20,12),[x,z]=OPENW.spot(clamp(ax.x+Math.sin(a)*d,-L.x+2,L.x-2),clamp(ax.z+Math.cos(a)*d,L.z0+2,L.z1-2),.6);
  if(Math.hypot(x-pos.x,z-pos.z)>9&&Math.hypot(x-other.x,z-other.z)>9&&!window.OWROOMS?.inside(x,z))return[x,z]}return null}
const alive=()=>foes.filter(e=>!e.peer&&!e.k.fixed).length+(window.HELD?.size||0);
function supply(){S.hp=Math.min(st.max,S.hp+st.max*.35);meta.res.pistol=(meta.res.pistol||0)+16;if(meta.own.shotgun)meta.res.shotgun=(meta.res.shotgun||0)+4;if(meta.own.rifle)meta.res.rifle=(meta.res.rifle||0)+20;SFX.heal?.()}
ext.wave=m=>{if(!horde()||N.role!=='guest')return;W.n=m.n|0;if(m.rest){supply();say(`Волна ${W.n} отбита: патроны и здоровье пополнены`,2600)}else{say(`Волна ${W.n}`,2200);SFX.growl();SFX.gong()}record()};
const record=()=>{if(W.n>W.best){W.best=W.n;try{localStorage['antidot-horde']=W.best}catch(e){}}};
function over(){say(`Орда победила на волне ${W.n}. Лучший результат: ${W.best}`,3800);SFX.gong();for(const e of[...foes])if(!e.peer&&!e.k.fixed){scene.remove(e.m.g);foes.splice(foes.indexOf(e),1)}
 Object.assign(W,{n:0,rest:8,left:0});supply();if(N.down>0){N.down=0;S.hp=st.max;S.inv=3}}
ext.over=m=>{if(horde()&&N.role==='guest'){W.n=m.n|0;over()}};
function hordeTick(dt){if(S.ow){S.ow.spawnT=1e9}if(window.OWEVENTS)OWEVENTS.state.wait=1e9;if(window.OWDROP)OWDROP.state.wait=1e9;
 if(N.role!=='host')return;
 if(N.down>0&&other.down&&W.n){send({t:'over',n:W.n});over();return}
 if(W.rest>0){if((W.rest-=dt)<=0){W.n++;W.left=4+W.n*3;W.spawnT=0;record();send({t:'wave',n:W.n});say(`Волна ${W.n}`,2200);SFX.growl();SFX.gong()}return}
 if(W.left>0&&(W.spawnT-=dt)<=0&&alive()<Math.min(13,5+W.n)){const at=spot();if(at){const e=spawn(pickKind(kinds(W.n)),at);e.stun=0;W.left--;W.spawnT=Math.max(.45,1.6-W.n*.12)}else W.spawnT=.3}
 // волна кончилась: передышка с припасами
 if(W.left<=0&&!alive()){W.rest=9;supply();send({t:'wave',n:W.n,rest:1});say(`Волна ${W.n} отбита: патроны и здоровье пополнены`,2600)}
 // заблудившиеся возвращаются в бой
 else for(const e of foes){if(e.peer||e.k.fixed)continue;if(e.idle)window.ENEMIES?.wake(e);const p=e.m.g.position;if(Math.min(p.distanceTo(pos),Math.hypot(p.x-other.x,p.z-other.z))>38){const at=spot();if(at)p.set(at[0],0,at[1])}}}

// ---------- припасы на арене дуэли ----------
const drops=[],SPOTS=[[-9,0],[9,0]];
function dropsOn(){if(drops.length)return;SPOTS.forEach(([sx,sz],i)=>{const[x,z]=OPENW.spot(sx,sz,.6),g=new THREE.Group(),m=new THREE.Mesh(new THREE.BoxGeometry(.55,.4,.4),new THREE.MeshBasicMaterial({color:i?0xffc040:0x50ffa0}));m.position.y=.5;g.add(m,glow(1.6,{color:i?0xffc040:0x50ffa0,opacity:.6}));g.children[1].position.y=.6;g.position.set(x,0,z);scene.add(g);drops.push({g,x,z,i,t:0})})}
function dropsOff(){for(const d of drops)scene.remove(d.g);drops.length=0}
const take=d=>{d.t=14;d.g.visible=false};
ext.took=m=>{const d=drops[m.i|0];if(d)take(d)};
function dropsTick(dt){dropsOn();for(const d of drops){if(d.t>0){if((d.t-=dt)<=0)d.g.visible=true;continue}d.g.rotation.y+=dt*2;
  if(Math.hypot(pos.x-d.x,pos.z-d.z)<1.2&&!(N.wait>0)){if(d.i){meta.res.pistol+=8;meta.res.shotgun+=4;say('Патроны',900)}else{if(S.hp>=st.max)continue;S.hp=Math.min(st.max,S.hp+35);say('Аптечка +35',900)}SFX.pick();take(d);send({t:'took',i:d.i})}}}

// ---------- кадр ----------
let was=false,count=0;
const updPrev=update;update=function(dt){
 S.horde=horde();updPrev(dt);
 const on=play()&&!!S.open;
 if(N.on&&!was){was=true;Object.assign(W,{n:0,rest:6,left:0});ping=-1;if(horde())say('Орда вдвоём: продержитесь как можно дольше',3200)}
 if(!N.on){if(was){was=false;panel.hidden=up.hidden=btn.hidden=menu.hidden=true;beacon.visible=false;dropsOff()}return}
 if(!on){panel.hidden=up.hidden=btn.hidden=menu.hidden=true;return}
 btn.hidden=false;gAmmo.hidden=gMed.hidden=duel();
 if((pingT-=dt)<=0){pingT=2;send({t:'ping',at:performance.now()})}
 panel.hidden=false;const t=`${other.name}${horde()?` · волна ${W.n||1}`:''}${ping>=0?` · ${ping} мс`:''}`;if(pname.textContent!==t)pname.textContent=t;fill.style.transform=`scaleX(${clamp(other.hp/(other.max||100),0,1)})`;fill.style.background=ping>400?'#ffb040':'#4fd0ff';
 if(beaconT>0){beaconT-=dt;beam.material.opacity=.35+Math.sin(beaconT*9)*.2;if(beaconT<=0)beacon.visible=false}
 if(duel()){dropsTick(dt);const c=N.wait>0&&N.wait<=3?Math.ceil(N.wait):0;if(c!==count){count=c;if(c){say(String(c),700);SFX.click()}}up.hidden=true;return}
 // стоим рядом с упавшим — поднимаем
 if(other.down&&!(N.down>0)&&near()){lift+=dt;up.hidden=false;up.textContent=`Поднимаем напарника… ${Math.min(100,Math.round(lift/2.5*100))}%`;if(lift>=2.5){lift=0;send({t:'revive'});say('Напарник на ногах',1200)}}
 else{lift=0;up.hidden=!other.down;if(other.down)up.textContent='Напарник упал — встаньте рядом'}
 if(horde())hordeTick(dt)};

// ---------- окно: имя, режим, приглашение ----------
const ov=$('ponline'),rows=ov.querySelectorAll('.row'),make=rows[0],codeEl=ov.querySelector('.code');
const nickRow=el('div','',null);nickRow.className='row';ov.insertBefore(nickRow,make);
const nick=el('input','x2-nick',nickRow);nick.maxLength=14;nick.placeholder='Ваше имя';nick.autocomplete='off';nick.style.cssText='letter-spacing:0;text-transform:none;width:200px';
try{nick.value=localStorage['antidot-nick']||''}catch(e){}
nick.oninput=()=>{try{localStorage['antidot-nick']=nick.value.trim()}catch(e){}};
const hb=el('button','',null,'Создать: орда вдвоём');hb.onclick=()=>{audio();SFX.click();X.create('horde')};make.insertBefore(hb,make.firstChild);
const copy=el('button','x2-copy',null,'Скопировать код');codeEl.after(copy);
copy.onclick=async()=>{SFX.click();const c=X.code();try{await navigator.clipboard.writeText(c);copy.textContent='Скопировано: '+c}catch(e){copy.textContent='Не вышло, продиктуйте: '+c}};
const sync=()=>{copy.hidden=codeEl.hidden||!codeEl.textContent;nickRow.hidden=make.hidden};
new MutationObserver(sync).observe(codeEl,{childList:true,attributes:true});new MutationObserver(sync).observe(make,{attributes:true});sync();
new MutationObserver(()=>{if(codeEl.textContent)copy.textContent='Скопировать код'}).observe(codeEl,{childList:true});
})();
