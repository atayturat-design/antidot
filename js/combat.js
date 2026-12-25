// Бой: кровь и отдача, оружие с патронами, способности, чёрная молния, расширение территории.
const WPN={
 knife:{n:'Нож',melee:1,dmg:24,rate:.36,range:1.9,arc:1.2},
 katana:{n:'Катана',melee:1,dmg:34,rate:.42,range:2.9,arc:1.7,cost:220},
 pistol:{n:'Пистолет',dmg:22,rate:.3,mag:8,re:1.1,pack:8,price:15},
 shotgun:{n:'Дробовик',dmg:18,rate:.85,mag:4,re:1.7,pack:4,price:30,cost:300},
 rifle:{n:'Винтовка',dmg:15,rate:.14,mag:24,re:1.6,pack:24,price:35,cost:450}};
const AB={
 dash:{n:'Рывок',cd:4,d:'Мгновенный бросок, в это время урон не проходит'},
 pulse:{n:'Пульс',cd:9,d:'«Двойной пульс»: рывок к врагу и удар. Нажмите ещё раз в момент удара — чёрная молния'},
 chain:{n:'Цепь',cd:18,cost:200,d:'Цепная молния по толпе'},
 heal:{n:'Лечение',cd:60,cost:180,d:'Восстанавливает пятую часть здоровья'},
 shadow:{n:'Двойник',cd:50,cost:250,d:'Слабый теневой двойник помогает 5 секунд'},
 domain:{n:'Территория',cd:30,cost:400,d:'«Остановленный рассвет»: время замирает, каждый выстрел попадает сам'},
 rage:{n:'Заражение',cd:14,cost:150,d:'Урон и скорость выше, но копится зараза. Переберёте — потеряете здоровье'},
 gren:{n:'Граната',cd:5,d:'Обычная граната'}};

// звуки тяжелее
Object.assign(SFX,{shot(){snd('noise',4200,250,.2,.34,1);snd('square',170,40,.13,.14);snd('sine',95,35,.18,.4)},
 gun2(){snd('noise',2600,90,.5,.6,1);snd('square',110,28,.26,.24);snd('sine',70,25,.4,.6)},
 slash(){snd('noise',6000,900,.14,.22)},flesh(){snd('noise',900,150,.12,.3);snd('sine',130,50,.1,.25)},click(){snd('square',900,700,.03,.06)},
 block(){snd('triangle',1900,900,.09,.12,1);snd('noise',7000,3000,.06,.12)},
 flash(){snd('noise',7000,60,1.2,.75,1);snd('sawtooth',900,30,.8,.3,1);snd('sine',60,24,1,.8)},zap(){snd('sawtooth',1800,120,.3,.16,1);snd('noise',6000,500,.25,.2)},
 cast(){snd('sine',55,220,1.8,.45,1);snd('triangle',220,880,1.6,.14,1)},coin(){snd('triangle',1300,1700,.08,.07)}});
const buzz=v=>{if(store.vib!==false)try{navigator.vibrate?.(v)}catch{}};

// ---- кровь: лужи, брызги, капли на экране ----
const BN=520,decalM=new THREE.MeshBasicMaterial({color:0x4a060a,transparent:true,opacity:.88,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
const decals=new THREE.InstancedMesh(new THREE.CircleGeometry(1,9).rotateX(-Math.PI/2),decalM,BN);decals.frustumCulled=false;decals.renderOrder=1;scene.add(decals);
const growing=[],_o=new THREE.Object3D();let bn=0;
function decal(x,z,r,y=0){const i=bn++%BN;_o.position.set(x,y+.028+(i%40)*.0004,z);_o.rotation.set(0,rnd(6.3),0);_o.scale.set(r,1,r*rnd(1.3,.6));_o.updateMatrix();decals.setMatrixAt(i,_o.matrix);decals.instanceMatrix.needsUpdate=true;decals.count=Math.min(bn,BN);return i}
function clearBlood(){bn=0;decals.count=0;growing.length=0;$('gore').replaceChildren()}
function bleed(p,big){burst(p,big?16:6,0x8a0a10,big?4.5:3,big?.11:.07);for(let i=0;i<(big?5:2);i++)decal(p.x+rnd(1,-1),p.z+rnd(1,-1),rnd(.22,.07))}
function puddle(p,r){const x=p.x,z=p.z,i=decal(x,z,.1);growing.push({i,x,z,t:0,r})}
function screenBlood(n=2){const g=$('gore');for(let i=0;i<n;i++){const d=document.createElement('i'),s=rnd(90,26),side=Math.random()<.5;d.style.cssText=`left:${side?rnd(30,-4):rnd(104,70)}%;top:${rnd(86,2)}%;width:${s}px;height:${s*rnd(1.25,.8)}px`;g.append(d);setTimeout(()=>d.remove(),2400)}while(g.children.length>8)g.firstChild.remove()}

// ---- цифры урона ----
const nums=[];let ni=0;
function num(p,t,cls=''){if(!nums.length)for(let i=0;i<26;i++){const e=document.createElement('b');$('nums').append(e);nums.push({e,p:new V3,t:0})}const n=nums[ni=(ni+1)%26];n.p.copy(p);n.p.x+=rnd(.3,-.3);n.t=.8;n.e.textContent=t;n.e.className=cls}

// ---- молнии ----
const bolts=[],boltG=new THREE.BoxGeometry(1,1,1),boltBlack=new THREE.MeshBasicMaterial({color:0,fog:false}),boltRed=new THREE.MeshBasicMaterial({color:0xff1024,fog:false,transparent:true,opacity:.75,blending:THREE.AdditiveBlending,depthWrite:false}),boltBlue=new THREE.MeshBasicMaterial({color:0x9fd8ff,fog:false});
function bolt(from,to,m,w,life=.25,jit=.45){const g=new THREE.Group();let p=from.clone();const n=7;for(let i=1;i<=n;i++){const q=from.clone().lerp(to,i/n);if(i<n){q.x+=rnd(jit,-jit);q.y+=rnd(jit,-jit);q.z+=rnd(jit,-jit)}const s=new THREE.Mesh(boltG,m);s.position.copy(p).lerp(q,.5);s.lookAt(q);s.scale.set(w,w,p.distanceTo(q));g.add(s);p=q}scene.add(g);bolts.push({g,t:life})}
// ---- оружие ----
const lv=k=>meta.lv[k]||0;
const wDmg=()=>WPN[S.w].dmg*(1+.2*lv(S.w+'D'))*(S.zone>0?1.25:1)*(S.rage>0?1.3:1);
const wRate=()=>WPN[S.w].rate/(1+.12*lv(S.w+'R'));
const magSize=k=>Math.round(WPN[k].mag*(1+.25*lv(k+'M')));
const owned=()=>Object.keys(WPN).filter(k=>meta.own[k]);
function setWeapon(k){S.w=meta.w=k;S.reloadT=0;S.cool=.2;heroGun(k)}
function cycleWeapon(){const a=owned();setWeapon(a[(a.indexOf(S.w)+1)%a.length]);SFX.click()}
function heroGun(){}
function reload(){const w=WPN[S.w];if(w.melee||S.reloadT>0)return;if(!(meta.res[S.w]>0)){const m=meta.own.katana?'katana':'knife';setWeapon(m);say(`Патроны кончились — ${WPN[m].n.toLowerCase()}`,1600);return}if(meta.mag[S.w]>=magSize(S.w))return;S.reloadT=w.re;SFX.click()}
function headAim(t){if(t.k.fly||t.k.fixed)return false;center(t,a);b.copy(a).sub(camera.position).normalize();const body=b.angleTo(dir);b.copy(a);b.y+=t.k.h*.45;b.sub(camera.position).normalize();return b.angleTo(dir)<body}
// голова под прицелом: луч из камеры против настоящей головы модели
const headBone=e=>e.m.j?.head||e.m.h?.head,hp_=new V3,hd_=new V3,hr_=new V3;
function headHit(){let best=null,bd=48;for(const e of foes){const h=headBone(e);if(!h||e.k.fixed||e.cloak||e.cut?.head||window.DOMAIN?.hid?.(e))continue;
  h.updateWorldMatrix(true,false);hp_.set(0,.04,.02).applyMatrix4(h.matrixWorld);const s=h.matrixWorld.getMaxScaleOnAxis();
  hd_.copy(hp_).sub(camera.position);const along=hd_.dot(dir);if(along<=0||along>=bd)continue;if(hd_.addScaledVector(dir,-along).length()>.22*s+along*.004)continue;
  hr_.copy(hp_).sub(muzzle);const l=hr_.length();if(ray(muzzle,hr_.normalize(),l).t<l-.35)continue;bd=along;best={e,p:hp_.clone()}}return best}
function fire(t){const w=WPN[S.w];if(S.reloadT>0)return;
 if(w.melee){S.cool=wRate();S.swingD=Math.max(.3,wRate()*.95);S.swing=S.swingD;S.comboN=S.t-(S.lastSwing||-9)<.9?(S.comboN+1)%3:0;S.lastSwing=S.t;SFX.slash();let hit=false;const f=a.set(Math.sin(S.face),0,Math.cos(S.face)).clone();
  for(const e of[...foes]){const dx=e.m.g.position.x-pos.x,dz=e.m.g.position.z-pos.z,d=Math.hypot(dx,dz);if(d>w.range+e.k.r||(d>e.k.r+.6&&Math.acos(clamp((dx*f.x+dz*f.z)/d,-1,1))>w.arc))continue;hit=true;damage(e,wDmg(),{melee:S.w,dir:f})}
  if(hit){S.stop=.06;buzz(35);SFX.flesh()}return}
 if(!(meta.mag[S.w]>0)){reload();return}
 const free_=S.domain>0;if(!free_)meta.mag[S.w]--;debris(hero.muz,S.w==='shotgun'?'shell':'brass');if(S.w==='shotgun'){shock(muzzle.clone().addScaledVector(dir,.9),0xffc060,.9,.14);burst(muzzle,8,0x555555,2,.12)}S.cool=wRate();S.recoil=S.w==='rifle'?1.1:2;hero.fl.visible=true;hero.fl.material.rotation=rnd(6);hero.fl.scale.setScalar(rnd(1.6,1.1));buzz(S.w==='shotgun'?45:18);
 if(S.w==='shotgun'){SFX.gun2();S.shake=Math.max(S.shake,.34);for(const e of[...foes]){center(e,a);b.copy(a).sub(muzzle);const d=b.length();b.normalize();if(!free_&&(d>13||b.angleTo(dir)>.27+Math.atan(e.k.hit/d)||ray(muzzle,b,d).t<d-e.k.hit))continue;if(free_&&d>22)continue;if(!e.k.big&&!e.k.fixed){const p=e.m.g.position;p.x+=b.x*.8;p.z+=b.z*.8}damage(e,wDmg()*4.6*clamp(2.4-(d-3.5)*.31,1,2.4)*Math.max(.35,1-Math.max(0,d-3.5)/16),{dir:b.clone()})}
  for(let i=0;i<8;i++){c.copy(dir);c.x+=rnd(.13,-.13);c.y+=rnd(.09,-.09);c.z+=rnd(.13,-.13);c.normalize();const r=ray(muzzle,c,13);if(r.who?.barrel)popBarrel(r.who);else r.who?.brk?.(wDmg()*.8);c.multiplyScalar(r.t).add(muzzle);tracer(muzzle,c)}}
 else{SFX.shot();S.shake=Math.max(S.shake,.17);
  const hs=!free_&&headHit();if(hs)t=hs.e;
  if(t){const head=!!hs||!free_&&!headBone(t)&&headAim(t);center(t,c);if(hs)c.copy(hs.p);else if(head)c.y+=t.k.h*.45;tracer(muzzle,c);burst(c,4,0xffe0a0,2.5,.05);$('cross').classList.add('hit');
   // пистолет и винтовка: в голову — насмерть всем, кроме крупных, людей и боссов
   const kill=head&&(S.w==='pistol'||S.w==='rifle')&&!t.k.big&&!t.k.human&&!BOSS[t.kind];damage(t,kill?t.hp*20+999:wDmg()*(head?2:1),{crit:head,dir:dir.clone()});if(head)S.stop=.05}
  else{const r=ray(camera.position,dir,70);c.copy(camera.position).addScaledVector(dir,r.t);tracer(muzzle,c);if(r.t<70)burst(c,3,0xffe0a0,2,.05);if(r.who?.barrel)popBarrel(r.who);else r.who?.brk?.(wDmg()*1.6)}}
 if(!(meta.mag[S.w]>0))reload()}

// ---- способности ----
const cdOf=id=>AB[id].cd*(id==='pulse'&&S.zone>0?.5:1)*(meta.abLv[id]>1&&id!=='gren'?.75:1);
const nearest=(max=99,skip)=>{let n=null,d=max;for(const e of foes){if(skip?.includes(e)||window.DOMAIN?.hid?.(e))continue;const q=e.m.g.position.distanceTo(pos);if(q<d){d=q;n=e}}return n};
function combo(){say('Комбо!',900);return 1.3}
const nades=[],clones=[];
const cloneM=new THREE.MeshBasicMaterial({color:0x5a0612,transparent:true,opacity:.7});
function ringStart(dur){const r=$('ring');r.hidden=false;const q=$('ab-pulse').getBoundingClientRect();r.style.left=q.left+q.width/2+'px';r.style.top=q.top+q.height/2+'px';r.style.width=r.style.height=q.width+'px';r.animate([{transform:'translate(-50%,-50%) scale(3)',opacity:.3},{transform:'translate(-50%,-50%) scale(1)',opacity:1}],{duration:dur*1000,fill:'forwards'});clearTimeout(S.ringT);S.ringT=setTimeout(()=>r.hidden=true,dur*1000+250)}
function useAb(id){if(S.mode!=='play'||S.castT>0)return;audio();
 // второе нажатие «Пульса»
 if(id==='pulse'&&S.punch){const p=S.punch,now=performance.now();if(p.done&&!p.flash&&!p.early&&now-p.hitAt<=270)blackFlash(p);else if(!p.done){p.early=true}return}
 if(!(id==='gren'||meta.ab[id])||S.cds[id]>0)return;const L2=meta.abLv[id]>1;
 if(id==='dash'){const dx=Math.hypot(vel.x,vel.z)>.5?Math.atan2(vel.x,vel.z):S.yaw;S.dash={t:.24,x:Math.sin(dx),z:Math.cos(dx),sp:L2?30:24};S.inv=Math.max(S.inv,L2?.45:.3);S.dashAt=S.t;SFX.jump();burst(a.set(pos.x,.6,pos.z),14,0x111111,4,.14)}
 if(id==='pulse'){const t=aim(.25)||nearest(12);if(!t){say('Некого бить',700);return}const d=t.m.g.position.distanceTo(pos),dur=clamp(d/30,.16,.4);S.punch={e:t,t:dur,d0:dur,done:false,combo:S.t-S.dashAt<1.2};S.inv=Math.max(S.inv,dur+.35);ringStart(dur);SFX.jump()}
 if(id==='chain'){let last=nearest(16);if(!last){say('Некого бить',700);return}S.act={n:'chain',t:0,d:.5};S.face=Math.atan2(last.m.g.position.x-pos.x,last.m.g.position.z-pos.z);const seen=[],from=new V3(pos.x,pos.y+1.3,pos.z),k=S.domain>0?combo():1;let p=from;for(let i=0;i<(L2?6:4)&&last;i++){seen.push(last);const q=center(last,new V3);bolt(p,q,boltBlue,L2?.1:.06,.3,.35);if(L2)last.stun=.7;const l=last;damage(l,42*k);p=q;let n=null,nd=8;for(const e of foes){if(seen.includes(e))continue;const d=e.m.g.position.distanceTo(q);if(d<nd){nd=d;n=e}}last=n}SFX.zap();S.shake=.3;buzz(40)}
 if(id==='heal'){if(S.hp>=st.max){say('Здоровье полное',700);return}S.act={n:'heal',t:0,d:.8};shock(a.set(pos.x,.1,pos.z),0x8affb0,3,.6,true);heal(st.max*(L2?.3:.2));SFX.heal();burst(a.set(pos.x,1,pos.z),26,0x8affb0,3,.09);if(L2)for(const e of[...foes])if(e.m.g.position.distanceTo(pos)<5)e.stun=.8}
 if(id==='shadow'){S.act={n:'summon',t:0,d:.55};shock(a.set(pos.x,.1,pos.z),0xaa1020,3,.5,true);for(let i=0;i<(L2?2:1);i++){const h=makeHero();h.g.traverse(o=>{if(o.isMesh)o.material=cloneM});h.fl.visible=false;h.g.position.set(pos.x+(i?-1.2:1.2),0,pos.z);scene.add(h.g);clones.push({h,t:5,cd:0,side:i?-1:1,s:{w:'katana',swing:0,swingD:.4,comboN:0,ground:true,face:0}})}SFX.zap()}
 if(id==='domain')castDomain();
 if(id==='rage'){S.act={n:'rage',t:0,d:.8};shock(a.set(pos.x,.1,pos.z),0xff1028,4,.5,true);S.shake=.4;S.rage=5;S.infect=(S.infect||0)+(L2?26:38);SFX.growl();if(S.infect>=100){S.infect=50;S.hp=Math.max(1,S.hp-st.max*.4);screenBlood(5);say('Зараза берёт верх',1400)}else say(`Зараза ${Math.round(S.infect)}%`,900)}
 if(id==='gren'){if(!(meta.gren>0)){say('Гранат нет — купите у торговца',1200);return}meta.gren--;S.act={n:'throw',t:0,d:.5};const m=new THREE.Mesh(sph,M.gun);m.scale.setScalar(.14);m.add(glow(5,{color:0xff5030}));m.position.set(pos.x,pos.y+1.5,pos.z);scene.add(m);const t=aim(.3)||null;const v=t?center(t,new V3).sub(m.position):new V3(Math.sin(S.yaw)*9,0,Math.cos(S.yaw)*9);const T=.7;nades.push({m,v:new V3(v.x/T,v.y/T+9*T,v.z/T),t:.95,fl:S.by||0});SFX.jump()}
 S.cds[id]=cdOf(id)}
function punchHit(p){const e=p.e;p.done=true;p.hitAt=performance.now();if(!foes.includes(e)){S.punch=null;return}p.c=center(e,new V3);p.dmg=60*(meta.abLv.pulse>1?1.4:1)*(p.combo?combo():1)*(S.zone>0?1.25:1);damage(e,p.dmg,{dir:new V3(Math.sin(S.face),0,Math.cos(S.face))});S.stop=.09;S.shake=.45;shock(p.c,0xffffff,2,.3);buzz(60);SFX.flesh();SFX.boom();burst(p.c,18,0xffffff,6,.07);if(meta.abLv.pulse>1)for(const o of[...foes])if(o!==e&&o.m.g.position.distanceTo(p.c)<3.5)damage(o,p.dmg*.5);if(p.early)S.chainBF=0}
function blackFlash(p){p.flash=true;S.chainBF++;meta.rec.chain=Math.max(meta.rec.chain||0,S.chainBF);$('ring').hidden=true;
 const c_=p.c;SFX.flash();buzz([60,30,120]);S.stop=.16;S.slow=.85;p.hitAt=performance.now()+300;S.shake=1;
 for(const e of[...foes]){const d=e.m.g.position.distanceTo(c_);if(e===p.e)damage(e,p.dmg*1.5,{black:true});else if(d<4){e.stun=1;damage(e,p.dmg*.5,{black:true})}}
 say(S.chainBF>1?`Чёрная молния ×${S.chainBF}`:'Чёрная молния',1500);$('msg').classList.add('bf');setTimeout(()=>$('msg').classList.remove('bf'),1500);
 if(S.chainBF>=2){S.zone=8;setTimeout(()=>say('Особый режим',1400),1500)}
 track('flash')}

// ---- расширение территории ----
const clockTex=(()=>{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.strokeStyle='#160308';x.lineCap='round';x.lineWidth=14;x.beginPath();x.arc(256,256,240,0,7);x.stroke();x.lineWidth=4;x.beginPath();x.arc(256,256,212,0,7);x.stroke();for(let i=0;i<60;i++){const a=i/60*6.2832,r=i%5?200:180;x.lineWidth=i%5?3:12;x.beginPath();x.moveTo(256+Math.sin(a)*r,256-Math.cos(a)*r);x.lineTo(256+Math.sin(a)*212,256-Math.cos(a)*212);x.stroke()}const hand=(a,l,w)=>{x.lineWidth=w;x.beginPath();x.moveTo(256,256);x.lineTo(256+Math.sin(a)*l,256-Math.cos(a)*l);x.stroke()};hand(3.13,120,20);hand(-.1,188,11);return new THREE.CanvasTexture(c)})();
const domainG=new THREE.Group();domainG.visible=false;scene.add(domainG);
{const sun=new THREE.Mesh(new THREE.CircleGeometry(22,48),new THREE.MeshBasicMaterial({color:0xff2a1c,fog:false}));sun.position.set(0,17,0);const cl=new THREE.Mesh(new THREE.PlaneGeometry(40,40),new THREE.MeshBasicMaterial({map:clockTex,transparent:true,fog:false,depthWrite:false}));cl.position.set(0,17,1);const h=glow(95,{color:0xff5030,opacity:.5});h.position.set(0,17,-1);const rg=new THREE.Mesh(new THREE.RingGeometry(9.6,10,64).rotateX(-Math.PI/2),boltRed);rg.name='floor';domainG.add(h,sun,cl,rg)}
function castDomain(){$('msg').style.opacity=0;S.act={n:'cast',t:0,d:2};S.castT=2;S.cast0=S.yaw;SFX.cast();buzz([40,60,40,60,120]);$('cast').hidden=false;$('castn').textContent='Остановленный рассвет';if(S.bossDom>0){S.bossDom=0;$('cast').dataset.clash=1;$('casts').textContent='Битва территорий';for(const e of foes)if(e.k.big)e.stun=4}else{delete $('cast').dataset.clash;$('casts').textContent='Расширение территории'}}
function openDomain(){$('cast').hidden=true;shock(a.set(pos.x,.1,pos.z),0xff2030,24,.9,true);S.domain=5.5*(meta.abLv.domain>1?1.4:1);applyTheme('domain');domainG.visible=true;const f=Math.sin(S.cast0),g=Math.cos(S.cast0);domainG.position.set(pos.x+f*55,0,pos.z+g*55);domainG.rotation.y=Math.atan2(-f,-g);const fl=domainG.getObjectByName('floor');fl.position.set(0,.06,55)}
function shatter(){const s=$('shards');s.replaceChildren();for(let i=0;i<22;i++){const d=document.createElement('i'),x=rnd(100),y=rnd(100),p=()=>`${rnd(100)}% ${rnd(100)}%`;d.style.cssText=`left:${x}%;top:${y}%;clip-path:polygon(${p()},${p()},${p()})`;s.append(d);d.animate([{transform:'none',opacity:1},{transform:`translate(${(x-50)*6}px,${rnd(500,150)}px) rotate(${rnd(200,-200)}deg)`,opacity:0}],{duration:rnd(900,500),easing:'cubic-bezier(.3,0,1,1)',fill:'forwards'})}setTimeout(()=>s.replaceChildren(),950);SFX.glass();SFX.crash()}
function endDomain(quiet){if(!domainG.visible)return;S.domain=0;domainG.visible=false;applyTheme(levelTheme());if(!quiet)shatter()}

function resetCombat(){endDomain(true);S.cds={};S.zone=S.rage=S.infect=S.chainBF=S.castT=S.domain=S.swing=S.reloadT=S.bossDom=0;S.punch=S.dash=null;S.dashAt=-9;S.stop=0;$('cast').hidden=true;$('ring').hidden=true;$('c').classList.remove('bw');for(const n of nades)scene.remove(n.m);for(const c of clones)scene.remove(c.h.g);nades.length=clones.length=0}

function combatTick(dt){
 for(const k in S.cds)if(S.cds[k]>0)S.cds[k]-=dt;S.zone-=dt;S.rage-=dt;S.infect=Math.max(0,(S.infect||0)-2*dt);
 if(S.reloadT>0&&(S.reloadT-=dt)<=0){const n=Math.min(magSize(S.w)-(meta.mag[S.w]||0),meta.res[S.w]||0);meta.mag[S.w]=(meta.mag[S.w]||0)+n;meta.res[S.w]-=n;SFX.click()}
 if(S.dash){const d=S.dash;d.t-=dt;pos.x+=d.x*d.sp*dt;pos.z+=d.z*d.sp*dt;collide(pos,.38);if(d.t<=0)S.dash=null}
 const p=S.punch;if(p){if(!p.done){p.t-=dt;if(!foes.includes(p.e)){S.punch=null}else{const q=p.e.m.g.position,dx=q.x-pos.x,dz=q.z-pos.z,d=Math.hypot(dx,dz),stop=p.e.k.r+.7;S.face=Math.atan2(dx,dz);hero.g.rotation.y=S.face;const go=Math.min(Math.max(0,d-stop),Math.max(0,d-stop)*dt/Math.max(dt,p.t+dt));if(d>stop){pos.x+=dx/d*go;pos.z+=dz/d*go}if(p.t<=0)punchHit(p)}}else if(performance.now()-p.hitAt>290){if(!p.flash)S.chainBF=0;S.punch=null}}
 if(S.domain>0&&(S.domain-=dt)<=0)endDomain();
 for(const n of[...nades]){n.t-=dt;n.v.y-=18*dt;n.m.position.addScaledVector(n.v,dt);if(n.m.position.y<n.fl+.15){n.m.position.y=n.fl+.15;n.v.multiplyScalar(.5);n.v.y=Math.abs(n.v.y)}if(n.t<=0){scene.remove(n.m);nades.splice(nades.indexOf(n),1);shock(n.m.position.clone().setY(n.fl+.1),0xffb050,6,.4,true);explode(n.m.position.clone(),4,95,true);buzz(80)}}
 for(const k of[...clones]){const g=k.h.g.position;g.y=S.by||0;k.t-=dt;k.cd-=dt;const t=nearest(14);let moved=0;let tx=pos.x+Math.cos(S.yaw)*1.4*k.side,tz=pos.z-Math.sin(S.yaw)*1.4*k.side,near=.2;if(t){tx=t.m.g.position.x;tz=t.m.g.position.z;near=t.k.r+1}const dx=tx-g.x,dz=tz-g.z,d=Math.hypot(dx,dz);if(d>near){const v=Math.min(8*dt,d-near);g.x+=dx/d*v;g.z+=dz/d*v;moved=v/Math.max(dt,.001)}if(d>.1)k.h.g.rotation.y=Math.atan2(dx,dz);k.s.swing-=dt;k.s.face=k.h.g.rotation.y;k.s.vx=Math.sin(k.s.face)*moved;k.s.vz=Math.cos(k.s.face)*moved;heroAnim(k.h,dt,Math.min(6,moved),!!t,k.s);
  if(t&&d<near+.4&&k.cd<=0){k.cd=.95;k.s.swing=k.s.swingD=.4;k.s.comboN++;bolt(new V3(g.x,1.2,g.z),center(t,new V3),boltRed,.07,.12,.2);damage(t,10)}if(k.t<=0){burst(a.set(g.x,1,g.z),14,0x5a0612,3,.12);scene.remove(k.h.g);clones.splice(clones.indexOf(k),1)}} S.swing-=dt;
}
function fxTick(dt){
 for(const g of[...growing]){g.t+=dt;const k=Math.min(1,g.t/1.6);_o.position.set(g.x,.03,g.z);_o.rotation.set(0,g.i,0);_o.scale.set(g.r*k,1,g.r*k*.8);_o.updateMatrix();decals.setMatrixAt(g.i,_o.matrix);decals.instanceMatrix.needsUpdate=true;if(k>=1)growing.splice(growing.indexOf(g),1)}
 camera.updateMatrixWorld();for(const n of nums){if(n.t<=0)continue;n.t-=dt;n.p.y+=dt*1.2;a.copy(n.p).project(camera);const on=n.t>0&&a.z<1;n.e.style.opacity=on?Math.min(1,n.t*3):0;if(on)n.e.style.transform=`translate(${(a.x*.5+.5)*VW}px,${(.5-a.y*.5)*VH}px) translate(-50%,-50%)`}
 for(const q of[...bolts])if((q.t-=dt)<=0){scene.remove(q.g);bolts.splice(bolts.indexOf(q),1)}
}

// ---- кнопки ----
const BTN=['dash','pulse','chain','heal','shadow','domain','rage','gren'];
for(const id of BTN){const e=document.createElement('button');e.id='ab-'+id;e.className='ab';e.innerHTML='<i></i><span></span><em></em>';e.children[1].textContent=AB[id].n;$('hud').append(e);e.addEventListener('pointerdown',v=>{v.preventDefault();if(!editing)useAb(id)})}
function hudCombat(){for(const id of BTN){const e=$('ab-'+id),on=id==='gren'||!!meta.ab[id];e.hidden=!on&&!editing;if(!on)continue;const left=Math.max(0,S.cds[id]||0),k=left/cdOf(id);const kv=k.toFixed(2);if(e.kv!==kv){e.kv=kv;e.children[0].style.setProperty('--k',kv)}const t=id==='gren'?String(meta.gren):left>0?String(Math.ceil(left)):'';const em=e.querySelector('em');if(em.textContent!==t)em.textContent=t;e.classList.toggle('wait',left>0||(id==='gren'&&!meta.gren))}
 const w=WPN[S.w];txt('swap',w.melee?w.n:`${w.n} ${S.reloadT>0?'…':(meta.mag[S.w]||0)}/${meta.res[S.w]||0}`);$('swap').hidden=false;txt('coins',String(meta.coins));$('hud').classList.toggle('zone',S.zone>0||S.rage>0)}

// перезапуск CSS-анимации без принудительного пересчёта всей страницы (offsetWidth давал рывки)
function restart(el,c){el.classList.remove(c);requestAnimationFrame(()=>el.classList.add(c))}
// прогрев: при входе в уровень один раз рисуем всё скрытое (оружие, кровь, вспышки, модели),
// чтобы телефон готовил шейдеры не посреди первого выстрела или добивания
(()=>{let was='',all=false;
function warm(){const tmp=new THREE.Group(),made=[];tmp.add(glow(1,{color:0xffffff,opacity:.01}),glow(1,{color:0xffffff,opacity:.01,fog:true}));
 // в первый раз собираем всех обычных заражённых заранее, чтобы модели не строились посреди боя
 const kinds=all?['zombie','runner','brute']:Object.keys(KIND).filter(k=>!(typeof BOSS!=="undefined"&&BOSS[k])&&!KIND[k].fixed&&!KIND[k].big);all=true;
 for(const k of kinds){try{const m=KIND[k]?.make();if(m){tmp.add(m.g);made.push(m.g)}}catch(e){}}
 scene.add(tmp);const undo=[],lit=o=>{let l=false;o.traverse(q=>{if(q.isLight)l=true});return l};
 scene.traverse(o=>{if(o.isLight)return;const u=[o,o.visible,o.frustumCulled,o.count,o.geometry?.instanceCount];undo.push(u);if(!o.visible&&!lit(o))o.visible=true;o.frustumCulled=false;
  if(o.isInstancedMesh&&!o.count)o.count=1;if(o.geometry?.instanceCount===0)o.geometry.instanceCount=1});
 try{renderer.render(scene,camera)}finally{for(const[o,v,c,n,i]of undo){o.visible=v;o.frustumCulled=c;if(o.isInstancedMesh)o.count=n;if(i!==undefined)o.geometry.instanceCount=i}scene.remove(tmp)}}
const fxPrev=fxTick;fxTick=function(dt){fxPrev(dt);if(S.mode!=='play'||S.fin)return;const k=[S.open?'o':S.ch,S.surv?1:0,store.gfx].join();if(k!==was){was=k;if(window.PRELOADED!==String(store.gfx))warm()}};
window.WARM=warm})();
