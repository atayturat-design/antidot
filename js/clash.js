// Битва территорий: небо расколото пополам, по земле ползёт граница. Бой с боссом идёт прямо внутри и двигает её.
(()=>{
const ov=document.createElement('div');ov.id='clash';ov.hidden=true;ov.innerHTML='<h3>Битва территорий</h3><p></p><div class="bar"><i></i><u></u></div><em></em><button>ЖМИ!</button><small>Бейте босса — граница пойдёт на него</small>';document.body.append(ov);
const rift=document.createElement('button');rift.id='rift';rift.hidden=true;rift.innerHTML='<small>купол разбит</small><b>РАЗЛОМ</b>';document.body.append(rift);
const root=new THREE.Group();root.visible=false;scene.add(root);const B=makeBolts();
const basic=(color,o={})=>new THREE.MeshBasicMaterial({color,fog:false,...o}),clear=(color,op,o={})=>basic(color,{transparent:true,opacity:op,depthWrite:false,side:THREE.DoubleSide,...o});
const grad=(()=>{const c=document.createElement('canvas');c.width=64;c.height=256;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,256);for(const[p,v]of[[0,'#0a0a0a'],[.3,'#3a3a3a'],[.47,'#ffffff'],[.52,'#9a9a9a'],[.6,'#111111'],[1,'#000000']])g.addColorStop(p,v);x.fillStyle=g;x.fillRect(0,0,64,256);
 x.fillStyle='#fff';for(let i=0;i<50;i++)x.fillRect(rnd(64),rnd(100),1,rnd(3,1));return new THREE.CanvasTexture(c)})();
// половины неба и земли: своя в минус по z, босса — в плюс
const skyHalf=from=>{const m=new THREE.Mesh(new THREE.SphereGeometry(38,32,20,from,Math.PI),basic(0xffffff,{map:grad,side:THREE.BackSide}));root.add(m);return m};
const theirSky=skyHalf(0),mySky=skyHalf(Math.PI);
const floorHalf=z=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(76,38).rotateX(-Math.PI/2),clear(0xffffff,.42,{side:THREE.FrontSide}));m.position.set(0,.05,z);m.renderOrder=-2;root.add(m);return m};
const theirFloor=floorHalf(19),myFloor=floorHalf(-19);
// граница: ломаная светящаяся трещина, стена света и летящие вверх камни
const seam=new THREE.Group();root.add(seam);
const white=basic(0xffffff),pts=Array.from({length:41},(_,i)=>[-30+i*1.5,(i%2?1:-1)*rnd(.55,.1)]);
for(let i=0;i<40;i++){const[x1,z1]=pts[i],[x2,z2]=pts[i+1],m=new THREE.Mesh(cube,white),len=Math.hypot(x2-x1,z2-z1);m.position.set((x1+x2)/2,.1,(z1+z2)/2);m.rotation.y=-Math.atan2(z2-z1,x2-x1);m.scale.set(len,.06,.16);seam.add(m)}
const curtain=new THREE.Mesh(new THREE.PlaneGeometry(60,5),clear(0xffffff,.16,{blending:THREE.AdditiveBlending}));curtain.position.y=2.5;seam.add(curtain);
const rocks=Array.from({length:34},()=>{const m=new THREE.Mesh(new THREE.DodecahedronGeometry(rnd(.22,.07),0),basic(0x140a18));m.userData={x:rnd(20,-20),s:rnd(2.4,.8),p:rnd(5)};seam.add(m);return m});
// осколки разбитого купола
const shardG=new THREE.BufferGeometry();shardG.setAttribute('position',new THREE.Float32BufferAttribute([0,1,0,-.7,-.5,0,.8,-.3,.2],3));
const shardM=clear(0xffffff,.9),shards=Array.from({length:70},()=>{const m=new THREE.Mesh(shardG,shardM);m.visible=false;scene.add(m);return{m,v:new V3,t:0}});
function breakDome(at,color){shardM.color.setHex(color);for(const q of shards){const th=rnd(6.3),ph=rnd(1.5,.1),n=new V3(Math.sin(ph)*Math.cos(th),Math.cos(ph),Math.sin(ph)*Math.sin(th));q.m.position.set(at.x,0,at.z).addScaledVector(n,4.5);q.v.copy(n).multiplyScalar(rnd(9,3));q.m.scale.setScalar(rnd(.8,.2));q.m.rotation.set(rnd(6),rnd(6),rnd(6));q.m.visible=true;q.t=rnd(1.8,1)}}
let boss=null,line=0,lineT=0,riftT=0,riftBoss=null;
// реплики: сильнее / равны / слабее
const HERO=[['Твой мир трещит!','Ещё чуть-чуть — и ты мой.','Это моё небо.'],['Не отступлю.','Посмотрим, чей мир крепче.','Держись, {H}…'],['Тяжело… давит.','Нет. {G} ждёт меня.','Я ещё стою!']];
const FOE=[['Мой мир… нет!','Как ты это делаешь?!','Ты не должен быть так силён!'],['Неплохо, мальчик.','Одному небу тесно.','Покажи всё, что есть.'],['Ты уже внутри меня.','Сдавайся. Здесь хозяин я.','Твой рассвет не наступит.']];
DOMAIN.clash=start;
// у каждого босса есть территории, против которых он слаб и силён
const MATCH={alpha:[['mirror','h_vozhak'],['shadows','blood']],butcher:[['puppet','h_shtil'],['blood','shrine']],driver:[['stop','h_zhnec'],['future','puppet']],chief:[['shrine','h_kastet'],['blood','h_vozhak']],boss:[['grave','h_echo'],['mirror','stop']],zarubin:[['future','h_echo'],['stop','h_shtil']],
 lynx:[['blood','h_kastet'],['future','h_shtil']],kai:[['puppet','h_shtil'],['shrine','h_kastet']],inga:[['shadows','h_zhnec'],['grave','blood']],gromov:[['grave','h_vozhak'],['puppet','h_zhnec']],mark:[['mirror','h_kastet'],['puppet','h_echo']],sablin:[['stop','h_zhnec'],['blood','shrine']]};
const advantage=(k,kind)=>{const m=MATCH[kind];return !m?0:m[0].includes(k)?1:m[1].includes(k)?-1:0};
DOMAIN.advantage=advantage;
// трещины на экране: кто проигрывает
const cracks=document.createElementNS('http://www.w3.org/2000/svg','svg');cracks.id='ccracks';cracks.setAttribute('viewBox','0 0 100 100');cracks.setAttribute('preserveAspectRatio','none');cracks.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:5;opacity:0';
{let d='';for(const[cx,cy]of[[0,0],[100,0],[0,100],[100,100],[50,0]])for(let i=0;i<4;i++){let x=cx,y=cy,a=Math.atan2(50-cy,50-cx)+rnd(.9,-.9);d+=`M${x} ${y}`;for(let j=0;j<6;j++){a+=rnd(.8,-.8);x+=Math.cos(a)*rnd(9,4);y+=Math.sin(a)*rnd(9,4);d+=`L${x.toFixed(1)} ${y.toFixed(1)}`}}
 cracks.innerHTML=`<path d="${d}" fill="none" stroke="#fff" stroke-width=".45" vector-effect="non-scaling-stroke" style="stroke-width:2px"/>`}
document.body.append(cracks);
// для abil3: половины неба и земли
DOMAIN.clashFx={mySky,theirSky,myFloor,theirFloor,root,grad};
function start(k,opened){boss=foes.includes(S.bossE)?S.bossE:foes.find(e=>BOSS[e.kind]);if(!boss){S.bossDom=0;if(!opened)DOMAIN.cast(k);return}
 const adv=advantage(k,boss.kind);S.clash={k,opened,adv,side:-1,t:0,p:50,step:-1,z:null,act:-9,lose:Math.random()<(boss.human?.4:.15)*(adv>0?.4:adv<0?1.8:1),
  o:{x:pos.x,z:pos.z},u:(()=>{const q=boss.m.g.position,x=q.x-pos.x,z=q.z-pos.z,l=Math.hypot(x,z)||1;return{x:x/l,z:z/l,d:clamp(l,9,16)}})()};S.punch=S.dash=null;S.inv=Math.max(S.inv,1.2);boss.stun=0;line=0;lineT=.9;
 const L=DOMAIN.LIST[k],mine=DOMAIN.hex(L.c),theirs=DOMAIN.hex(BOSS[boss.kind].c);ov.style.setProperty('--c',L.c);ov.style.setProperty('--e',BOSS[boss.kind].c);ov.querySelector('p').textContent=`${L.n} против «${BOSS[boss.kind].n}»`;ov.querySelector('em').textContent='';if(adv)ov.querySelector('p').textContent+=adv>0?' — вы сильнее':' — босс сильнее';ov.hidden=false;document.body.classList.add('clashing');
 mySky.material.color.setHex(mine);theirSky.material.color.setHex(theirs);myFloor.material.color.setHex(mine);theirFloor.material.color.setHex(theirs);
 $('msg').style.opacity=0;S.bossE=boss;root.visible=true;applyTheme('b_'+boss.kind);S.face=Math.atan2(boss.m.g.position.x-pos.x,boss.m.g.position.z-pos.z);S.cast0=S.face;S.act={n:'cast',t:0,d:.9};SFX.gong();buzz([100,60,200]);S.shake=.9}
const push=v=>{const c=S.clash;if(c){c.p=clamp(c.p+v,0,100);if(v>0)c.act=c.t}};
ov.querySelector('button').addEventListener('pointerdown',v=>{v.preventDefault();const c=S.clash;if(!c||c.t<.6||S.mode!=='play')return;push(2.6);S.shake=Math.max(S.shake,.2);SFX.block();buzz(20)});
addEventListener('keydown',e=>{if(e.code==='KeyF'&&S.clash&&!e.repeat&&S.clash.t>.6)push(2.6)});
const dmgPrev=damage;damage=function(e,d,o={}){const c=S.clash;if(!c||e!==boss){dmgPrev(e,d,o);return}
 // удар всегда двигает границу; здоровье босса во время битвы тает вдвое медленнее и не до конца
 if(d>0&&c.t>.6){push(clamp(d*.5/e.max*170,1.6,9));B.clear();const q=center(e,new V3);for(let i=0;i<3;i++)B.bolt(q,new V3(q.x+rnd(2,-2),rnd(4,.2),q.z+rnd(2,-2)),.07,.18,3);B.show()}
 d=Math.min(d*.5,Math.max(0,e.hp-1));if(d>0)dmgPrev(e,d,o)};
const hurtPrev=hurt;hurt=function(d){hurtPrev(S.clash?d*(S.clash.side>0?.85:.4):S.third>0?d*1.3:d)};
function hide(){cracks.style.opacity=0;S.clash=null;ov.hidden=true;root.visible=false;B.hide();document.body.classList.remove('clashing')}
const flash=(o=.8,t=.6)=>{const f=$('flash');f.style.transition='none';f.style.opacity=o;f.offsetWidth;f.style.transition=`opacity ${t}s`;f.style.opacity=0};
function finish(win){const c=S.clash,mid=root.position.clone(),q=boss.m.g.position.clone();hide();
 const mine=DOMAIN.hex(DOMAIN.LIST[c.k].c),theirs=DOMAIN.hex(BOSS[boss.kind].c);
 flash();shock(a.set(mid.x,1,mid.z),0xffffff,14,.6);shock(a.set(mid.x,.12,mid.z),win?mine:theirs,30,.9,true);burst(a.set(mid.x,1.5,mid.z),50,0xffffff,12,.14);breakDome(win?q:pos.clone(),win?theirs:mine);shatter();S.shake=1.4;S.stop=.22;SFX.glass();SFX.boom();buzz([120,60,240]);S.punch=S.dash=null;S.act=null;
 if(win){S.bossDom=0;say('Купол босса разбит!',2000);if(boss&&foes.includes(boss)){boss.stun=5;damage(boss,boss.max*.07,{black:true})}applyTheme(c.opened?(S.dom2?.k||(S.domain>0?'domain':levelTheme())):levelTheme());if(!c.opened)DOMAIN.cast(c.k);riftT=5;riftBoss=boss}
 else{say('Ваша территория разрушена…',2200);DOMAIN.stop(true);if(S.domain>0){S.domain=0;endDomain(true)}S.hp=Math.max(1,S.hp-30);screenBlood(4);for(let i=0;i<4;i++)bolt(a.set(pos.x+rnd(2,-2),3,pos.z+rnd(2,-2)),b.set(pos.x+rnd(2,-2),0,pos.z+rnd(2,-2)),boltRed,.14,.35,.3);S.bossDom=12;applyTheme('b_'+boss.kind);S.tired=4.5;S.meter=30}}
function draw(){const c=S.clash,mid=root.position.clone(),q=boss.m.g.position.clone(),mine=DOMAIN.hex(DOMAIN.LIST[c.k].c),theirs=DOMAIN.hex(BOSS[boss.kind].c);hide();
 flash(1,1);breakDome(pos.clone(),mine);breakDome(q,theirs);shatter();DOMAIN.stop(true);if(S.domain>0){S.domain=0;endDomain(true)}S.bossDom=0;S.shake=1.8;S.stop=.3;SFX.glass();SFX.boom();SFX.gong();buzz([160,60,300]);
 TH.third={c:[0x3a3a44,0x020204,0xffffff,0x14141c,0xff2040],d:.028};applyTheme('third');S.third=10;S.meter=50;boss.stun=Math.max(boss.stun||0,3);shock(a.set(mid.x,.12,mid.z),0xffffff,40,1.1,true);say('Ничья! Третий мир: урон выше у всех',2600)}
const thirdDmg=damage;damage=function(e,d,o={}){if(S.third>0&&!S.clash)d*=1.5;thirdDmg(e,d,o)};
// удар в разбитый купол
function strike(){const e=riftBoss;if(!(riftT>0)||S.mode!=='play'||S.castT>0||S.fin||!foes.includes(e))return;riftT=0;rift.hidden=true;
 const p=e.m.g.position,dx=p.x-pos.x,dz=p.z-pos.z,l=Math.hypot(dx,dz)||1,ux=dx/l,uz=dz/l,from=pos.clone();pos.x=p.x-ux*1.6;pos.z=p.z-uz*1.6;collide(pos,.38);S.face=Math.atan2(ux,uz);S.inv=Math.max(S.inv,1.2);S.act={n:'chain',t:0,d:.6};
 for(let i=0;i<4;i++)shock(a.copy(from).lerp(pos,i/4).setY(.1),0xffffff,2,.35,true);
 const c=center(e,new V3);for(let i=0;i<9;i++){const an=i*.7,q=new V3(Math.cos(an)*uz,Math.sin(an),-Math.cos(an)*ux).multiplyScalar(3.4);bolt(c.clone().add(q),c.clone().sub(q),i%2?boltRed:boltBlue,.09,.45,.15)}
 flash(.85,.5);shock(c,0xffffff,9,.5);shock(c,0xff1030,13,.6);GORE.burst(c,new V3(ux,0,uz),2.4);S.stop=.3;S.shake=1.7;e.stun=Math.max(e.stun||0,3);damage(e,e.max*.18,{black:true,dir:new V3(ux,0,uz)});if(window.SAMPLES?.play)SAMPLES.play('flash',1.1);SFX.boom();buzz([80,40,80,40,240]);say('РАЗЛОМ!',1200)}
rift.addEventListener('pointerdown',v=>{v.preventDefault();strike()});addEventListener('keydown',e=>{if(e.code==='KeyF'&&!S.clash)strike()});
const updPrev=update;update=function(dt){updPrev(dt);
 if(riftT>0&&S.mode==='play'&&!(S.castT>0)){riftT-=dt;if(!foes.includes(riftBoss))riftT=0}const show=riftT>0&&!S.clash&&!(S.castT>0)&&!S.fin&&S.mode==='play';if(rift.hidden===show)rift.hidden=!show;
 if(S.third>0&&S.mode==='play'){if((S.third-=dt)<=0){S.third=0;applyTheme(levelTheme())}else if(Math.random()<dt*20)burst(a.set(pos.x+rnd(10,-10),rnd(6,.5),pos.z+rnd(10,-10)),2,Math.random()<.5?0xffffff:0xff2040,3,.08)}
 const c=S.clash;if(!c||S.mode!=='play')return;
 if(!boss||!foes.includes(boss)){hide();return}
 if(c.p>=100&&!c.lose){finish(true);return}
 c.t+=dt;if(c.t>.9)push(-(5.5+c.t*.18)*dt);
 // исход брошен жребием: враг прорывается, иначе тот, кто дерётся, не проиграет
 if(c.lose){if(c.t<5)c.p=Math.min(c.p,80);else{if(!c.surge){c.surge=1;say(`ПРОРЫВ! ${BOSS[boss.kind].n} давит`,1600);SFX.gong();SFX.boom();S.shake=1.2;flash(.5,.4);buzz([80,40,160])}c.p=Math.max(0,Math.min(c.p,80-(c.t-5)*22))}}
 else if(c.t-c.act<2.5)c.p=Math.max(c.p,22);
 if((lineT-=dt)<0){lineT=2.5;const w=c.p>60?0:c.p<40?2:1,heroSays=line++%2===0,who=heroSays?store.hero:BOSS[boss.kind].n,pool=heroSays?HERO[w]:FOE[w],em=ov.querySelector('em');em.textContent=`${who}: ${fill(pool[Math.floor(line/2)%pool.length])}`;em.className=heroSays?'me':'foe';em.offsetWidth;em.classList.add('go')}
 {const m=root.position,side=(pos.x-m.x)*c.u.x+(pos.z-m.z)*c.u.z>0?1:-1;if(side!==c.side){c.side=side;say(side>0?'Чужая половина: опасно, но давите сильнее':'Своя половина: урона меньше',1400)}if(side>0&&c.t>.9&&!c.lose)push(2.4*dt);cracks.style.opacity=clamp((48-c.p)/30,0,.85)}
 $('dbar').hidden=true;ov.querySelector('i').style.width=c.p+'%';ov.querySelector('u').style.left=c.p+'%';
 if(c.p<=0)finish(false);else if(c.t>16&&!c.lose&&Math.abs(c.p-50)<14)draw();else if(c.t>18)finish(!c.lose&&(c.t-c.act<2.5||c.p>=50))};
const fxPrev=fxTick;fxTick=function(dt){fxPrev(dt);
 for(const q of shards)if(q.m.visible){q.t-=dt;q.v.y-=9*dt;q.m.position.addScaledVector(q.v,dt);q.m.rotation.x+=dt*7;q.m.rotation.y+=dt*5;if(q.m.position.y<.05){q.m.position.y=.05;q.v.set(0,0,0)}if(q.t<=0)q.m.visible=false}
 const c=S.clash;if(!c||!boss)return;
 const p=pos,q=boss.m.g.position,dx=q.x-p.x,dz=q.z-p.z,d=Math.max(.1,Math.hypot(dx,dz)),ux=dx/d,uz=dz/d,k=clamp(c.p/100,0,1);
 const mx=c.o.x+c.u.x*c.u.d*k,mz=c.o.z+c.u.z*c.u.d*k,m=c.z||(c.z={x:mx,z:mz,a:Math.atan2(ux,uz)}),e=Math.min(1,dt*5);m.x+=(mx-m.x)*e;m.z+=(mz-m.z)*e;let da=Math.atan2(ux,uz)-m.a;da=Math.atan2(Math.sin(da),Math.cos(da));m.a+=da*Math.min(1,dt*3);
 root.position.set(m.x,0,m.z);root.rotation.y=m.a;const grow=sm01(c.t/.7);mySky.scale.setScalar(2-grow);theirSky.scale.setScalar(2-grow);
 curtain.material.opacity=.12+Math.abs(Math.sin(c.t*9))*.12;seam.scale.z=1+Math.sin(c.t*23)*.25;
 for(const r of rocks){const u=r.userData,h=(c.t*u.s+u.p)%5;r.position.set(u.x,h,Math.sin(u.p+c.t*2)*.6);r.rotation.x+=dt*3;r.scale.setScalar(1-h/6)}
 const s=Math.floor(c.t/.09);if(s!==c.step){c.step=s;if(s%2===0){B.clear();const nx=uz,nz=-ux,w=rnd(9,-9),from=new V3(m.x+nx*w,.1,m.z+nz*w);B.bolt(from,new V3(from.x+rnd(2,-2),rnd(8,2),from.z+rnd(2,-2)),.08,.2,3);B.show();burst(from,3,0xffffff,7,.08)}S.shake=Math.max(S.shake,.08)}};
// пока идёт битва, босс не открывает территорию второй раз
const bossPrev=bossDomain;bossDomain=function(e){if(S.clash)return;e=e||foes.find(q=>BOSS[q.kind]);if(!e)return;S.bossE=e;if(DOMAIN.active()){S.bossDom=9;start(S.domain>0?'stop':S.dom2.k,true);return}bossPrev(e);S.meter=100;say(`Территория босса: «${BOSS[e.kind].n}». Откройте свою!`,2800)};
const clearPrev=resetCombat;resetCombat=function(){S.third=0;hide();riftT=0;rift.hidden=true;for(const q of shards)q.m.visible=false;clearPrev()};
})();
