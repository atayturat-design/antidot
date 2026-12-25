// Новое оружие: молот, огнемёт и коса жнеца (косу можно только скрафтить).
(()=>{
WPN.hammer={n:'Молот',melee:1,dmg:72,rate:.92,range:2.5,arc:2,cost:380};
WPN.flamer={n:'Огнемёт',dmg:6,rate:.07,mag:60,re:2.1,pack:60,price:40,cost:520};
WPN.scythe={n:'Коса жнеца',melee:1,dmg:50,rate:.56,range:3.5,arc:2.7};
window.FORGE={scythe:{d:'Жатва: каждое попадание немного лечит. Огромный взмах по кругу',cost:{core:6,soul:8,steel:6,heart:2},t:900},
 hammer:{d:'Стойкость: после попадания 2 с урон по тебе меньше на 30%. Сбивает с ног',cost:{scrap:12,bone:6,steel:3},t:600},
 flamer:{d:'Пожар: огонь с погибшего перекидывается на соседей',cost:{scrap:8,chem:8,wire:3,venom:4,core:2},t:720}};
window.FINW={hammer:'axe',scythe:'katana'};
TIP.hammer=.75;TIP.scythe=1.2;TIP.flamer=.8;
const c_=a_=>a_.slice();
REST.hammer={w:c_(REST.axe.w),fore:c_(REST.axe.fore),low:c_(REST.axe.low)};
REST.scythe={w:c_(REST.katana.w),fore:[0,0,-.18],low:c_(REST.katana.low)};
REST.flamer={w:c_(REST.rifle.w),fore:c_(REST.rifle.fore),low:c_(REST.rifle.low)};
SW.hammer=[SW.katana[2],SW.katana[0],SW.katana[2]];
SW.scythe=[SW.katana[0],SW.katana[1],SW.katana[0]];
const lit=c=>new THREE.MeshBasicMaterial({color:c,fog:false}),rune=lit(0x60d0ff),soul=lit(0xb060ff),pale=lit(0xe8d8ff),flame=lit(0xff8a20);
function extra(out){let g=out.hammer=new THREE.Group();
 mk(g,cube,M.wood,0,0,.18,.055,.065,.86);for(let i=0;i<4;i++)mk(g,cube,M.gun,0,0,-.17+i*.06,.07,.078,.022);mk(g,cube,M.gun,0,0,-.27,.09,.095,.05);
 mk(g,cube,M.metal,0,0,.62,.17,.42,.2);for(const s of[-1,1]){mk(g,cube,M.gun,0,s*.235,.62,.2,.055,.23);mk(g,cube,rune,.088,s*.09,.62,.006,.1,.022);mk(g,cube,rune,-.088,s*.09,.62,.006,.1,.022)}mk(g,cube,rune,.088,0,.62,.006,.022,.11);mk(g,cube,rune,-.088,0,.62,.006,.022,.11);mk(g,cube,M.metal,0,0,.76,.05,.06,.09);
 g=out.scythe=new THREE.Group();mk(g,cube,M.gun,0,0,.37,.04,.048,1.56);for(let i=0;i<5;i++)mk(g,cube,M.band,0,0,-.3+i*.065,.052,.062,.024);mk(g,ball,soul,0,0,1.15,.055,.055,.055);mk(g,cube,M.metal,0,.07,1.13,.05,.13,.09);
 for(let i=0;i<9;i++){const k=i/8,y=-.04-k*k*.55,z=1.17-k*.2-k*k*.18,an=.35+k*1.15,h=.17*(1-k*.65);mk(g,cube,M.metal,0,y,z,.022,h,.11,an);mk(g,cube,pale,0,y-h*.45*Math.cos(an),z-h*.45*Math.sin(an),.012,.022,.12,an)}
 mk(g,cube,soul,0,.16,1.12,.014,.16,.03,-.6);mk(g,cube,M.gun,0,0,-.43,.06,.07,.06);
 g=out.flamer=new THREE.Group();mk(g,cube,M.gun,0,.05,.08,.09,.13,.4);mk(g,cube,M.gun,0,-.05,-.02,.05,.13,.07,-.3);mk(g,cube,M.gun,0,.03,-.2,.06,.1,.16);mk(g,cyl,M.metal,0,.07,.5,.035,.46,.035,Math.PI/2);mk(g,cyl,M.gun,0,.07,.74,.055,.08,.055,Math.PI/2);mk(g,cyl,M.brass,0,-.07,.2,.075,.3,.075,Math.PI/2);mk(g,cyl,M.red,0,-.07,.36,.078,.03,.078,Math.PI/2);mk(g,cube,flame,0,.11,.79,.018,.018,.03);mk(g,cube,M.band,0,.12,.15,.03,.03,.14);
 return out}
const modelsPrev=weaponModels;weaponModels=function(){return extra(modelsPrev())};
{const add=extra({});for(const k in add){add[k].visible=false;hero.wp.add(add[k]);hero.models[k]=add[k]}}

// косу за монеты не купить
const shopPrev=drawShop;drawShop=function(){shopPrev();if(shopTab!=='weapon')return;const hide=[...(meta.own.scythe?[]:['scythe']),...(meta.craftq||[]).map(q=>q.id).filter(k=>WPN[k]&&!meta.own[k])];for(const el of[...$('goods').children])if(hide.some(k=>el.textContent.startsWith(WPN[k].n)))el.remove()};

// добивания: молот играет приёмы топора, коса — катаны, но в руках своё оружие
const animPrev=heroAnim;heroAnim=function(h,dt,sp,aiming,s=S){animPrev(h,dt,sp,aiming,s);if(h!==hero||!S.fin)return;const real=S.fin.w;if(FINW[real]&&S.w===FINW[real]){for(const k in h.models)h.models[k].visible=k===real}};

// добивание убивает в обход обёрток damage — считаем такое убийство отдельно
window.FINKILL=[];
const updPrev=update;update=function(dt){updPrev(dt);const f=S.fin;if(!f||!f.hit||f.counted||foes.includes(f.e))return;f.counted=true;for(const q of FINKILL)q(f.e,f.w);
 if(f.w==='scythe'&&S.hp<st.max)S.hp=Math.min(st.max,S.hp+st.max*.03)};

// свойства ударов
const dmgPrev=damage;damage=function(e,d,o={}){const w=o.melee;if(!FINW[w])return dmgPrev(e,d,o);const was=e.hp;dmgPrev(e,d,{...o,melee:FINW[w]});if(!(was>0))return;
 if(w==='hammer'&&foes.includes(e)){e.stun=Math.max(e.stun||0,e.k.big?.1:.7);if(!e.k.big&&!e.k.fixed&&o.dir)e.kb={x:o.dir.x*9,z:o.dir.z*9}}
 if(w==='scythe'){const p=center(e,a);burst(p,6,0xb060ff,4,.09)}};
const firePrev=fire;fire=function(t){const w=S.w,c0=S.cool;
 const sword=window.SWORDS?.G,held=sword&&(sword.held||sword.pull);
 if(w==='flamer'&&!held&&!(window.XNET?.N.on&&XNET.N.mode==='duel'))return flame_(t);
 firePrev(t);if(held||!(S.cool>c0))return;
 if(w==='hammer'&&S.comboN===2){const p=new V3(pos.x+Math.sin(S.face)*1.8,.1,pos.z+Math.cos(S.face)*1.8);shock(p,0x60d0ff,6,.45,true);shock(p,0xffffff,3,.25,true);burst(p,26,0x3a2c1c,8,.15);SFX.slam();S.shake=Math.max(S.shake,.6);buzz(70);for(const e of[...foes])if(e.m.g.position.distanceTo(p)<3.8){e.stun=Math.max(e.stun||0,e.k.big?.1:.9);damage(e,wDmg()*.5,{melee:'hammer'})}}
 if(w==='scythe'){const f=S.face;for(let i=-4;i<=4;i++){const an=f+i*.3;burst(a.set(pos.x+Math.sin(an)*2.8,pos.y+1.1,pos.z+Math.cos(an)*2.8),2,i%2?0xb060ff:0xe8d8ff,2.5,.08)}S.shake=Math.max(S.shake,.2)}};

// ---------- огнемёт ----------
const tongues=[],burning=new Map,tg=new THREE.SphereGeometry(1,7,6),COL=[0xfff2b0,0xffa020,0xff4a08,0x8a1404];
const mats=COL.map(c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.75,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));
function tongue(o,v,life){let q=tongues.find(x=>!x.m.visible);if(!q){if(tongues.length>=46)return;q={m:new THREE.Mesh(tg,mats[0]),v:new V3};q.m.userData.noflash=true;q.m.frustumCulled=false;scene.add(q.m);tongues.push(q)}q.m.visible=true;q.m.position.copy(o);q.v.copy(v);q.t=0;q.life=life}
let sndAt=0,puff=0;
function flame_(){if(S.reloadT>0)return;if(!(meta.mag.flamer>0)){reload();return}
 if(!(S.domain>0))meta.mag.flamer--;S.cool=wRate();S.recoil=.35;hero.g.updateMatrixWorld(true);hero.muz.getWorldPosition(muzzle);
 window.NOISE?.(pos.x,pos.z,18);const f=new V3(Math.sin(S.face),0,Math.cos(S.face));
 for(let i=0;i<3;i++)tongue(muzzle.clone().addScaledVector(f,.55),new V3(f.x*rnd(16,11)+rnd(1.8,-1.8),rnd(1.3,-.5),f.z*rnd(16,11)+rnd(1.8,-1.8)),rnd(.46,.3));
 if(S.t>sndAt){sndAt=S.t+.2;snd('noise',1400,300,.3,.22,1);snd('sawtooth',90,60,.24,.05)}
 if(++puff%3===0)for(const e of[...foes]){const dx=e.m.g.position.x-pos.x,dz=e.m.g.position.z-pos.z,d=Math.hypot(dx,dz);if(d>7.2+e.k.r||d>1.5&&Math.acos(clamp((dx*f.x+dz*f.z)/d,-1,1))>.34+e.k.r/d)continue;
  burning.set(e,{t:2.6,next:.5});damage(e,wDmg()*3,{dir:f.clone(),burn:true})}
 if(!(meta.mag.flamer>0))reload()}
const fxPrev=fxTick;fxTick=function(dt){fxPrev(dt);
 for(const q of tongues){if(!q.m.visible)continue;q.t+=dt;const k=q.t/q.life;if(k>=1){q.m.visible=false;continue}q.v.multiplyScalar(1-dt*2.6);q.v.y+=dt*3;q.m.position.addScaledVector(q.v,dt);q.m.scale.setScalar(.07+k*.42);q.m.material=mats[Math.min(3,k*4.2|0)]}
 if(S.mode!=='play')return;
 for(const[e,b]of burning){b.t-=dt;if(b.t<=0||!foes.includes(e)){burning.delete(e);continue}
  if(Math.random()<dt*22){const p=e.m.g.position;tongue(a.set(p.x+rnd(.3,-.3),p.y+rnd(e.k.h||1.6,.3),p.z+rnd(.3,-.3)),new V3(rnd(.4,-.4),rnd(2.2,.9),rnd(.4,-.4)),.28)}
  if((b.next-=dt)<=0){b.next=.5;damage(e,WPN.flamer.dmg*1.2*(1+.2*(meta.lv.flamerD||0)),{burn:true})}}};
window.IGNITE=e=>{if(!burning.has(e))burning.set(e,{t:2.6,next:.5})};
const clearPrev=resetCombat;resetCombat=function(){burning.clear();for(const q of tongues)q.m.visible=false;clearPrev()};
})();
