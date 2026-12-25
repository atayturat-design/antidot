// Топор и арбалет, прочность оружия и починка у торговца.
(()=>{
WPN.axe={n:'Топор',melee:1,dmg:50,rate:.72,range:2.6,arc:1.9,cost:260};
WPN.crossbow={n:'Арбалет',dmg:74,rate:.6,mag:1,re:.8,pack:6,price:20,cost:320};
TIP.axe=.78;TIP.crossbow=.55;
const c_=a_=>[...a_];
REST.axe={w:[-.22,.09,.27,-.78,.92,0],fore:[0,0,-.15],low:[-.24,.13,.23,-.9,.98,0]};
REST.crossbow={w:c_(REST.rifle.w),fore:c_(REST.rifle.fore),low:c_(REST.rifle.low)};
SW.axe=[SW.katana[2],SW.katana[0].map(([t,v],i,a)=>[t,i&&i<a.length-1?[v[0],v[1],v[2],v[3],v[4],v[5]+Math.PI,v[6],v[7]]:v]),SW.katana[2]];
// лезвие смотрит вниз по удару, а не назад (у молота обе стороны одинаковы)
const flip=m=>{m.axe.rotation.z=Math.PI;return m};
const extra=out=>{let g=out.axe=new THREE.Group();mk(g,cube,M.wood,0,0,.22,.05,.06,.86);mk(g,cube,M.gun,0,0,-.18,.065,.075,.14);mk(g,cube,M.metal,0,.1,.6,.05,.26,.2);mk(g,cube,M.white,0,.25,.6,.03,.08,.3);mk(g,cube,M.metal,0,-.07,.6,.045,.1,.08);
 g=out.crossbow=new THREE.Group();mk(g,cube,M.wood,0,0,.08,.07,.09,.5);mk(g,cube,M.gun,0,-.08,-.05,.05,.13,.07,-.3);for(const s of[-1,1])mk(g,cube,M.metal,s*.17,.04,.3,.32,.035,.045,0,s*.35,0);mk(g,cube,M.white,0,.06,.22,.008,.008,.34);mk(g,cube,M.red,0,.065,.36,.02,.02,.2);return out};
const modelsPrev=weaponModels;weaponModels=function(){return flip(extra(modelsPrev()))};
{const add=flip(extra({}));for(const k in add){add[k].visible=false;hero.wp.add(add[k]);hero.models[k]=add[k]}}

// ---- прочность ----
const WEAR_={knife:.2,katana:.45,axe:.7,pistol:.2,shotgun:.9,rifle:.1,crossbow:.8};
meta.dur??={};
const dur=k=>meta.dur[k]??100;
const dmgPrev=damage;damage=function(e,d,o={}){dmgPrev(e,(o.dir||o.melee)&&dur(S.w)<=0?d*.5:d,o)};

// ---- болты арбалета лежат там, куда попали ----
const bolts=[];
function dropBolt(p){const g=new THREE.Group();mk(g,cube,M.wood,0,.3,0,.03,.6,.03);mk(g,cube,M.red,0,.6,0,.09,.14,.015);const l=glow(.9,{color:0xffc060,opacity:.7});l.position.y=.35;g.add(l);g.position.set(p.x+rnd(.4,-.4),0,p.z+rnd(.4,-.4));g.rotation.z=rnd(.5,-.5);scene.add(g);bolts.push({g,t:90,wait:.6});if(bolts.length>8)scene.remove(bolts.shift().g)}

const firePrev=fire;fire=function(t){const w=S.w,c0=S.cool,m0=meta.mag.crossbow;firePrev(t);
 if(w==='crossbow'){if(!(meta.mag.crossbow<m0))return;SFX.twang();const p=t?t.m.g.position:a.copy(pos).addScaledVector(dir,9);setTimeout(dropBolt,120,p.clone())}
 else if(!(S.cool>c0))return;
 if(w==='axe'){S.shake=Math.max(S.shake,.22);if(S.comboN===2){const f=a.set(Math.sin(S.face),0,Math.cos(S.face)),p=new V3(pos.x+f.x*1.7,.1,pos.z+f.z*1.7);shock(p,0xffc080,5.5,.4,true);burst(p,24,0x3a2c1c,7,.14);SFX.slam();for(const e of[...foes])if(e.m.g.position.distanceTo(p)<3.4){e.stun=Math.max(e.stun||0,e.k.big?.3:1);damage(e,wDmg()*.5,{melee:'axe'})}}}
 const d=dur(w);if(d>0){meta.dur[w]=Math.max(0,d-(WEAR_[w]||.3));if(meta.dur[w]<=0){say(`${WPN[w].n}: сломано, урон вдвое меньше. Чинит старик у костра`,3000);SFX.glass()}else if(d>25&&meta.dur[w]<=25)say(`${WPN[w].n} скоро сломается`,1800)}};

const updPrev=update;update=function(dt){updPrev(dt);if(S.mode!=='play')return;for(const b of[...bolts]){b.t-=dt;b.wait-=dt;if(b.t<0){scene.remove(b.g);bolts.splice(bolts.indexOf(b),1)}}};
addEventListener('load',()=>window.PICKUP?.source(()=>bolts.filter(b=>b.wait<0).map(b=>({p:b.g.position,take(){meta.res.crossbow=(meta.res.crossbow||0)+1;SFX.pick();num(a.set(pos.x,2.2,pos.z),'+болт','coin');scene.remove(b.g);bolts.splice(bolts.indexOf(b),1)}}))));
const clearPrev=resetCombat;resetCombat=function(){for(const b of bolts.splice(0))scene.remove(b.g);clearPrev()};
const shopPrev=drawShop;drawShop=function(){shopPrev();if(shopTab!=='ammo'||!atTrader)return;const bad=owned().filter(k=>dur(k)<99.5),price=Math.ceil(bad.reduce((s,k)=>s+(100-dur(k)),0)*.35);
 if(bad.length)$('goods').prepend(item('Починить оружие',bad.map(k=>`${WPN[k].n}: ${Math.round(dur(k))}%`).join(', '),price,()=>{for(const k of bad)meta.dur[k]=100;SFX.block()}));else $('goods').prepend(el('p','Всё оружие целое.'))};
})();
