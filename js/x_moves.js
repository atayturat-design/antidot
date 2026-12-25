// Две новые механики: идеальный уворот и отбивание плевков ближним оружием.
(()=>{
let until=-9,last=-9;
// рывок прямо в момент удара: время замедляется, рывок сразу готов, урон выше
const hurtPrev=hurt;hurt=function(d){if(S.mode==='play'&&S.t-S.dashAt<.32&&S.inv>0&&S.t-last>2){last=S.t;until=S.t+3;S.slow=.9;S.cds.dash=0;SFX.flash();buzz([30,30,60]);
  for(let i=0;i<3;i++)shock(a.set(pos.x,pos.y+.1+i*.6,pos.z),i===1?0xffffff:0x9a6aff,2.6+i,.35+i*.1,true);burst(a.set(pos.x,pos.y+1,pos.z),30,0xb090ff,8,.13);say('Идеальный уворот · урон +50%',1400);return}hurtPrev(d)};
const dmgPrev=damage;damage=function(e,d,o={}){if(S.t<until&&!o.summon){d*=1.5;o={...o,crit:true}}dmgPrev(e,d,o)};
// отбитые плевки летят назад в ближайшего
const back=[],gm=new THREE.MeshBasicMaterial({color:0xffe070,fog:false}),P=new V3,D=new V3;
function parry(){if(!(S.swing>0||S.sawT>S.t)||!WPN[S.w]?.melee||!balls.length)return;const fx=Math.sin(S.face),fz=Math.cos(S.face);
 for(const l of[...balls]){const p=l.m.position,dx=p.x-pos.x,dz=p.z-pos.z,d=Math.hypot(dx,dz);if(d>2.6||Math.abs(p.y-pos.y-1.1)>1.3||d>.8&&(dx*fx+dz*fz)/d<.2)continue;
  balls.splice(balls.indexOf(l),1);l.m.material=gm;back.push({m:l.m,v:l.v.clone().multiplyScalar(-1.8),t:1.6,e:nearest(24)});shock(p.clone(),0xffe070,1.6,.2);burst(p,14,0xffffff,7,.08);snd('triangle',2200,700,.14,.2,1);S.stop=.06;buzz(40);say('Отбито',700)}}
function fly(dt){for(const q of[...back]){q.t-=dt;const p=q.m.position;if(q.e&&foes.includes(q.e)){center(q.e,P);D.copy(P).sub(p);const l=D.length();q.v.lerp(D.normalize().multiplyScalar(26),Math.min(1,dt*10));if(l<.7+q.e.k.hit){burst(p,16,0xffe070,7,.1);damage(q.e,90,{crit:true});if(foes.includes(q.e))q.e.stun=Math.max(q.e.stun||0,.8);q.t=0}}
  p.addScaledVector(q.v,dt);if(q.t<=0){scene.remove(q.m);back.splice(back.indexOf(q),1)}}}
const updPrev=update;update=function(dt){if(S.mode==='play'&&!S.fin&&!S.pick)parry();updPrev(dt);if(S.mode==='play'&&!S.fin&&!S.pick&&back.length)fly(S.stop>0?dt*.3:dt)};
const clearPrev=resetCombat;resetCombat=function(){until=last=-9;for(const q of back)scene.remove(q.m);back.length=0;clearPrev()};
})();
