// Новые враги: подрывник, щитоносец, крикун, притворщик, медик, мимик, «чужой голос», золотой беглец. Все враги крепче.
(()=>{
const basic=color=>new THREE.MeshBasicMaterial({color,fog:false});
const deco=(base,f)=>()=>{const m=base(),r=f(m.g);if(r)m.x=r;return m};
const walk=und('walker',1,'walk'),run=und('runner',1,'run');
Object.assign(KIND,{
 bomber:{make:deco(run,g=>{const red=basic(0xc0202c);mk(g,cyl,red,0,1.05,-.28,.2,.5,.2);mk(g,cyl,M.metal,0,1.32,-.28,.21,.05,.21);const l=glow(.7,{color:0xff5020,opacity:.8});l.position.set(0,1.5,-.28);g.add(l);return l}),hp:36,sp:3.9,dmg:24,r:.45,h:1.2,hit:.6},
 shield:{make:deco(und('riot',1.06,'riot'),g=>{const s=new THREE.Group();mk(s,cube,M.metal,0,1,.55,.9,1.35,.08);mk(s,cube,basic(0xffd040),0,1.35,.6,.6,.08,.02);mk(s,cube,basic(0xffd040),0,.75,.6,.6,.08,.02);g.add(s);return s}),hp:110,sp:1.9,dmg:15,r:.6,h:1.2,hit:.7},
 caller:{make:deco(und('screamer',1.2,'scream'),g=>{for(const s of[-1,1])mk(g,cube,basic(0xff4060),s*.2,1.75,0,.05,.3,.05,0,0,s*.5)}),hp:70,sp:1.8,dmg:8,r:.45,h:1.45,hit:.6},
 playdead:{make:walk,hp:55,sp:3.6,dmg:14,r:.45,h:1.2,hit:.6},
 medic:{make:deco(walk,g=>{mk(g,cube,M.white,0,1.05,.2,.34,.34,.04);mk(g,cube,basic(0x40ff80),0,1.05,.23,.22,.07,.02);mk(g,cube,basic(0x40ff80),0,1.05,.23,.07,.22,.02)}),hp:64,sp:2.2,dmg:8,r:.45,h:1.2,hit:.6},
 mimic:{make:()=>{const m=makeDog(),box=new THREE.Group();mk(box,cube,M.wood,0,.3,0,.75,.55,.55);mk(box,cube,M.metal,0,.6,0,.8,.08,.6);const l=glow(1.6,{color:0xffd060,opacity:.6});l.position.y=.6;box.add(l);m.g.add(box);m.x={box,body:m.b};m.b.visible=false;return m},hp:60,sp:5.2,dmg:16,r:.5,h:.6,hit:.6},
 voice:{make:deco(und('walker',.95,'walk'),g=>{mk(g,cube,basic(0xff3048),0,1.42,0,.42,.07,.42)}),hp:60,sp:4.2,dmg:16,r:.45,h:1.2,hit:.6},
 gold:{make:deco(und('runner',.9,'run'),g=>{g.traverse(o=>{if(o.isMesh&&!o.userData.noflash)o.material=basic(0xffc820)});const l=glow(2.6,{color:0xffd040,opacity:.7});l.position.y=1;g.add(l)}),hp:80,sp:5,dmg:0,r:.4,h:1.1,hit:.6}});
Object.assign(PAY,{bomber:8,shield:11,caller:10,playdead:5,medic:10,mimic:14,voice:9,gold:60});
Object.assign(NEWS,{bomber:'Подрывник. Убейте его издалека — взрыв заденет и своих.',shield:'Щитоносец. В лоб не пробить: зайдите сбоку, рубите топором или пролетите рывком.',caller:'Крикун. Если не убить сразу, позовёт орду.',playdead:'Не все лежащие мертвы.',medic:'Этот лечит остальных. Начинайте с него.',mimic:'Осторожнее с ящиками.',voice:'Не отвечайте на этот голос. Это не она.',gold:'Золотой! Догоните, пока не сбежал.'});
[{playdead:.5,gold:.15,voice:.15},{bomber:.5,shield:.35,gold:.15},{playdead:.6,medic:.3,voice:.3},{medic:.5,caller:.35,shield:.4},{bomber:.5,shield:.5,medic:.4},{bomber:.5,caller:.4,voice:.3,gold:.2}].forEach((add,i)=>{for(const s of CH[i].steps)if(s.foe.max>1)Object.assign(s.foe.k,add)});
Object.assign(SURV.foe.k,{bomber:.5,shield:.4,caller:.3,medic:.3,gold:.15});

const spawnPrev=spawn;spawn=function(kind,at){const e=spawnPrev(kind,at);if(!e.k.fixed){const k=BOSS[kind]?1.6:1.3;e.hp=e.max=Math.round(e.max*k);e.sp*=1.06;e.base=e.m.g.scale.y;e.born=0;if(!BOSS[kind])e.m.g.scale.y=e.base*.2}
 if(kind==='playdead'){e.sleep=true;e.m.g.rotation.x=-1.5;e.born=1;e.m.g.scale.y=e.base}
 if(kind==='mimic'){e.sleep=true;e.born=1;e.m.g.scale.y=e.base}
 if(kind==='voice'){e.sleep=true;e.cd=1}
 if(kind==='gold')e.life=16;return e};
const hurtPrev=hurt;hurt=function(d){hurtPrev(d*1.12)};

function wake(e){e.sleep=false;e.stun=0;if(e.kind==='playdead'){e.m.g.rotation.x=0;SFX.scream()}else if(e.kind==='mimic'){e.m.x.box.visible=false;e.m.x.body.visible=true;SFX.snarl();SFX.crack();burst(a.copy(e.m.g.position).setY(.6),18,0x4a2c14,6,.12)}else{SFX.scream();chat([['H','Это не её голос!']])}shock(a.copy(e.m.g.position).setY(.1),0xff2040,3,.3,true)}
function blast(e){if(e.blown)return;e.blown=true;const p=e.m.g.position.clone();p.y=.9;shock(p,0xff8020,6,.4);shock(p,0x1a0400,4,.5);burst(p,40,0xff9030,9,.15);SFX.boom();S.shake=Math.max(S.shake,.6);if(pos.distanceTo(e.m.g.position)<3.4)hurt(22);explode(p,3.6,90,true)}
const SAY=['{H}, это я… помоги мне…','{H}, мне холодно… подойди…','Я выбралась из дома. Обними меня…'];
const specialPrev=special;special=function(e,dt,d,ux,uz){const p=e.m.g.position,k=e.kind;
 if(k==='bomber'){if(e.fuse!==undefined){e.fuse-=dt;e.m.x.scale.setScalar(.7+Math.abs(Math.sin(e.fuse*22))*1.4);if(e.fuse<=0){blast(e);damage(e,1e5,{black:true})}return true}if(d<2.2){e.fuse=.9;SFX.cackle()}return false}
 if(k==='shield'){const s=e.m.x;if(S.dash&&d<2.3&&!(e.stun>0)){e.stun=3;s.position.set(.9,-.5,0);s.rotation.z=1.2;SFX.block();SFX.crack();say('Щит сбит!',900);burst(center(e,a),12,0xffe8a0,5,.07)}else if(!(e.stun>0)){s.position.set(0,0,0);s.rotation.z=0}return false}
 if(k==='caller'){if(e.call>0){e.call-=dt;if(Math.random()<dt*8)shock(a.set(p.x,.1,p.z),0xff4060,5,.6,true);if(e.call<=0){say('Крикун позвал орду!',1400);for(let i=0;i<3;i++)spawn(i?'runner':'zombie');e.cd=11}return true}if(e.cd<=0&&d<20){e.call=1.8;SFX.scream()}return d<9}
 if(k==='playdead'){if(e.sleep){if(d<3.2)wake(e);else return true}return false}
 if(k==='mimic'){if(e.sleep){if(d<2.2)wake(e);else return true}return false}
 if(k==='voice'){if(e.sleep){if(d<4)wake(e);else{if(e.cd<=0&&d<22){e.cd=6;chat([['G',SAY[Math.floor(Math.random()*SAY.length)]]])}return true}}return false}
 if(k==='medic'){if(e.cd<=0){let w=null;for(const o of foes)if(o!==e&&!o.k.fixed&&o.hp<o.max&&o.m.g.position.distanceTo(p)<11&&(!w||o.hp/o.max<w.hp/w.max))w=o;if(w){e.cd=2.4;w.hp=Math.min(w.max,w.hp+w.max*(w.k.big?.04:.35));bolt(center(e,new V3),center(w,new V3),boltBlue,.05,.12,.05);num(center(w,new V3),'+лечение','coin');SFX.heal()}else e.cd=.5}return d<8&&d>2}
 if(k==='gold'){e.life-=dt;if(e.life<=0){e.life=99;say('Золотой сбежал',1200);burst(center(e,a),20,0xffd040,4,.09);scene.remove(e.m.g);foes.splice(foes.indexOf(e),1);return true}if(Math.random()<dt*12)burst(a.set(p.x,.8,p.z),1,0xffd040,2,.08);const an=Math.atan2(-ux,-uz)+Math.sin(S.t*2+e.ph)*.9,v=e.sp*dt;p.x+=Math.sin(an)*v;p.z+=Math.cos(an)*v;collide(p,.4);p.x=clamp(p.x,-L.x+1,L.x-1);p.z=clamp(p.z,L.z0+1,L.z1-1);e.m.g.rotation.y=an;e.m.anim(e,dt,e.sp);return true}
 return specialPrev(e,dt,d,ux,uz)};
const dmgPrev=damage;damage=function(e,d,o={}){
 if(e.kind==='shield'&&!o.black&&!(e.stun>0)&&!(S.domain>0)&&o.melee!=='axe'){const q=e.m.g,f=(pos.x-q.position.x)*Math.sin(q.rotation.y)+(pos.z-q.position.z)*Math.cos(q.rotation.y);if(f>.5*Math.hypot(pos.x-q.position.x,pos.z-q.position.z)){d*=.08;burst(center(e,a),9,0xffe8a0,5,.06);SFX.block()}}
 if(e.sleep){d*=2;wake(e)}
 const was=e.hp;dmgPrev(e,d,o);if(was>0&&e.hp<=0){if(e.kind==='bomber')blast(e);if(e.kind==='playdead')e.m.g.rotation.x=0;if(e.kind==='mimic'){e.m.x.box.visible=false;e.m.x.body.visible=true}e.m.g.scale.y=e.base||e.m.g.scale.y}};
// враги встают из земли
const fxPrev=fxTick;fxTick=function(dt){fxPrev(dt);for(const e of foes)if(e.born!==undefined&&e.born<1&&e.base&&!BOSS[e.kind]){e.born=Math.min(1,e.born+dt*2.6);e.m.g.scale.y=e.base*(.2+.8*sm01(e.born));if(Math.random()<dt*14)burst(a.set(e.m.g.position.x,.15,e.m.g.position.z),3,0x241a12,3,.11)}};
})();
