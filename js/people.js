// Люди «Чистые»: уклоняются, прячутся, отрезают путь, отвечают на способности героя и раскрывают собственные территории.
const PEOPLE={};
(()=>{
const{basic,clear}=HZ,hexOf=c=>parseInt(c.slice(1),16);
const coneRaw=new THREE.ConeGeometry(.16,1.2,6),octa=new THREE.OctahedronGeometry(1,0);
Object.assign(BOSS,{
 lynx:{n:'Мёртвая тишина',c:'#8affd8',who:'L',human:1,beam:1,th:[0x24504a,0x040e10,0xd0fff0,0x0c221e,0x8affd8],hz:['lane'],every:1.25,wide:.55,dom:'Здесь слышно только моё дыхание. И твоё.',low:'Почему ты… не падаешь…',end:[['H','Кто послал тебя?'],['L','Тот, чья кровь у тебя в жилах… Нет. Наоборот.']]},
 kai:{n:'Один удар',c:'#7ab0ff',who:'I',human:1,beam:1,th:[0x24365e,0x04060e,0xe0ecff,0x0c1428,0x7ab0ff],hz:['lane','ring'],every:1.5,wide:1,dom:'Пули здесь ничего не весят. Доставай клинок.',low:'Вот теперь… это бой.',end:[['I','Твоя кровь бьётся во мне громче моей.'],['H','Моя кровь?.. О чём он?']]},
 inga:{n:'Карантин',c:'#a8ff60',who:'N',human:1,th:[0x4a6a30,0x0a1406,0xf0ffd0,0x1c2c10,0xa8ff60],hz:['circle'],every:2.4,dom:'Чистый круг один. Не выходите из него, семнадцатый.',low:'Вы всё время просили… открыть окно…',end:[['N','Три недели я брала у вас кровь. Вы просили открыть окно. Я не открыла.'],['H','Я этого не помню.'],['N','Знаю. Стирала тоже я.']]},
 gromov:{n:'Последний рубеж',c:'#ffb050',who:'O',human:1,th:[0x6a4a22,0x120a04,0xffe8c0,0x2a1a0a,0xffb050],hz:['circle'],every:1.7,dom:'Орудия к бою. За мостом живых нет.',low:'Я держал… эту черту… один…',end:[['O','Мне сказали: за мостом живых нет.'],['H','Там мой дом.'],['O','Тогда… иди. Ребятам скажи, что можно выдохнуть.']]},
 mark:{n:'Последний концерт',c:'#e070ff',who:'Q',human:1,th:[0x4a205e,0x0c0412,0xf4d8ff,0x200c2a,0xe070ff],hz:['ring'],every:2.8,dom:'Тише. Когда гаснет свет, зал замирает.',low:'Не хлопайте… между частями…',end:[['Q','Слышите? Они перестали петь. Впервые за месяц тихо…'],['H','Спи, маэстро.']]},
 sablin:{n:'Второе сердце',c:'#ff4860',who:'B',human:1,th:[0x5e101e,0x100206,0xffd0d8,0x24060c,0xff4860],hz:['circle'],every:2.1,dom:'Твоя кровь. Твой мир. Только сердце моё.',low:'Я тоже… хотел… домой…',end:[['B','Нам хватило бы твоей крови до осени. А без неё — до рассвета.'],['H','Значит, у нас с тобой одно утро.']]}});
Object.assign(NAMES,{L:'Рысь',I:'Кай',N:'Инга',O:'Громов',Q:'Марк',B:'Саблин'});
const drums=(b,c,d=2,p=.16)=>({b,c,pad:.04,pulse:p,drum:d,piano:[0,2,1,2,0,1,2,1],pv:.08,temp:1});
Object.assign(TR,{b_lynx:drums(96,[[40,47,54],[39,46,53],[42,49,54],[40,47,52]],1,.1),b_kai:drums(168,[[45,52,57],[43,50,55],[41,48,53],[40,47,52]]),b_inga:drums(110,[[44,51,55],[43,50,54],[46,53,57],[44,51,56]],1,.12),b_gromov:drums(126,[[33,40,45],[33,40,46],[36,43,48],[31,38,43]],2,.24),b_mark:drums(138,[[46,53,58],[45,52,58],[43,50,55],[41,48,54]],2,.14),b_sablin:drums(174,[[38,45,50],[41,48,53],[36,43,48],[37,44,49]],2,.2)});
for(const k of['lynx','kai','inga','gromov','mark','sablin'])TH['b_'+k]={c:BOSS[k].th,d:.026};

// ---- тело: скелет героя, своя одежда и оружие ----
const cloths={},cloth=c=>cloths[c]||(cloths[c]=mat(c,.75));
function man(o){return()=>{const h=makeHero(),ac_=basic(o.c),st={w:o.w,face:0,vx:0,vz:0,ground:true,swing:0,swingD:.4,comboN:0,dash:null,draw:0,recoil:0,pitch:0,act:null,punch:null};
 h.g.traverse(q=>{if(!q.isMesh||q.userData.noflash)return;if(q.material===M.shirt)q.material=cloth(o.cl);else if(q.material===M.band)q.material=o.band===false?cloth(o.cl):ac_});h.fl.visible=false;
 for(const s of[-1,1])mk(h.head,cube,ac_,s*.06,.05,.18,.045,.02,.02);mk(h.t,cube,M.white,.29,.36,.02,.1,.09,.2);o.x?.(h,ac_);h.g.scale.setScalar(o.s||1);
 return{g:h.g,b:h.b,h,st,anim(e,dt,v){let mx=0,mz=0;st.face=h.g.rotation.y;if(e.cine){mx=Math.sin(st.face)*v;mz=Math.cos(st.face)*v}else if(e.mv&&!(e.stun>0)){mx=e.mv[0];mz=e.mv[1]}st.vx=mx;st.vz=mz;if(e.stun>0)st.flinch=.7;if(st.swing>0)st.swing=Math.max(0,st.swing-dt);st.recoil=Math.max(0,st.recoil-dt*9);h.fl.visible=st.recoil>1.3;heroAnim(h,dt,Math.hypot(mx,mz),!!e.aimed,st)}}}}
const coat=(h,m,l=.75)=>{mk(h.t,new THREE.CylinderGeometry(.24,.42,l,10,1,true),m,0,-.25,-.02);mk(h.t,cube,m,0,.5,-.04,.62,.1,.3)};
const Dk=cloth(0x0a0a10);
const LOOK={
 lynx:man({w:'rifle',c:0x8affd8,cl:0x10201c,s:1.08,x(h,c_){mk(h.head,cap,cloth(0x10201c),0,.05,-.03,.22,.25,.23,-.45);for(const s of[-1,1])mk(h.head,coneRaw,cloth(0x10201c),s*.12,.28,-.03,.4,.16,.4,0,0,-s*.3);mk(h.t,cube,cloth(0x10201c),0,.05,-.24,.5,1,.04,.18);mk(h.wp,cyl,c_,0,.14,.1,.03,.2,.03,Math.PI/2)}}),
 kai:man({w:'katana',c:0x7ab0ff,cl:0x101626,s:1.08,x(h,c_){coat(h,cloth(0x101626),.8);mk(h.head,capsule(.035,.42),M.hair,0,.1,-.24,1,1,1,.5);mk(h.head,cube,cloth(0x20283c),0,-.06,.13,.24,.12,.1)}}),
 inga:man({w:'pistol',c:0xa8ff60,cl:0x46503e,s:1.05,x(h,c_){coat(h,cloth(0x46503e),.95);mk(h.head,cube,M.white,0,-.05,.15,.18,.1,.06);mk(h.head,sph,M.hair,0,.12,-.2,.1);for(let i=0;i<4;i++)mk(h.t,cyl,c_,-.17+i*.115,.06,.21,.03,.13,.03)}}),
 gromov:man({w:'rifle',c:0xffb050,cl:0x241a10,s:1.3,x(h,c_){mk(h.head,cap,M.metal,0,.06,0,.23,.24,.24);for(const s of[-1,1])mk(h.t,sph,M.metal,s*.36,.5,0,.2,.16,.2);const s=new THREE.Group();mk(s,cube,M.metal,0,0,0,1.05,1.5,.07);mk(s,cube,c_,0,.45,.05,.7,.08,.02);mk(s,cube,M.white,0,-.1,.05,.12,.5,.02);mk(s,cube,M.white,0,-.1,.05,.5,.12,.02);s.position.set(-.1,.95,.62);h.g.add(s);h.shield=s}}),
 mark:man({w:'knife',c:0xe070ff,cl:0x140c18,s:1.1,x(h,c_){coat(h,cloth(0x140c18),1.05);mk(h.t,cube,M.white,0,.36,.17,.12,.3,.03);mk(h.head,cyl,Dk,0,.27,0,.17,.24,.17);mk(h.head,cyl,Dk,0,.17,0,.27,.02,.27);mk(h.head,cyl,c_,0,.19,0,.175,.04,.175)}}),
 sablin:man({w:'katana',c:0xff4860,cl:0x1c0a0e,s:1.16,x(h,c_){coat(h,cloth(0x1c0a0e),.7);mk(h.t,sph,c_,-.1,.34,.17,.07).userData.heart=1;for(let i=0;i<3;i++)mk(h.t,cube,c_,-.1+i*.08,.36-i*.03,.19,.1,.015,.01,0,0,i*.8);h.lamp=glow(1.3,{color:0xff3050,opacity:.7});h.lamp.position.set(-.1,.34,.25);h.t.add(h.lamp)}}),
 pure:man({w:'pistol',c:0xffffff,cl:0x20242a,x(h){mk(h.head,cap,M.metal,0,.06,0,.21,.22,.22);mk(h.head,cube,M.glass,0,.02,.16,.22,.14,.05)}})};
const HP={lynx:[470,3.7,'Рысь'],kai:[600,4.3,'Кай'],inga:[560,3.5,'Сестра Инга'],gromov:[820,2.7,'Капитан Громов'],mark:[600,3.4,'Марк, дирижёр'],sablin:[900,4.4,'Саблин, восемнадцатый']};
for(const k in HP)KIND[k]={make:LOOK[k],hp:HP[k][0],sp:HP[k][1],dmg:12,r:k==='gromov'?.65:.48,h:k==='gromov'?1.4:1.25,hit:k==='gromov'?.8:.62,big:true,human:true,name:HP[k][2]};
KIND.pure={make:LOOK.pure,hp:62,sp:3.5,dmg:7,r:.42,h:1.15,hit:.55,human:true};PAY.pure=10;NEWS.pure='«Чистые». Это люди: они прячутся, перекатываются и ждут, пока вы перезаряжаетесь.';
KIND.turret={make(){const g=new THREE.Group(),b=piv(g,0,0,0);blobShadow(g,.6);for(let i=0;i<3;i++)mk(b,cyl,M.metal,Math.sin(i*2.1)*.3,.4,Math.cos(i*2.1)*.3,.05,.9,.05,Math.cos(i*2.1)*.5,0,-Math.sin(i*2.1)*.5);const t=piv(b,0,.95,0);mk(t,cube,M.robo,0,0,0,.42,.34,.5);mk(t,cyl,M.gun,0,.02,.5,.07,.6,.07,Math.PI/2);mk(t,sph,basic(0xffb050),0,.22,.1,.08);return{g,b,anim(e,dt){}}},hp:70,sp:0,dmg:6,r:.45,h:.95,hit:.55};PAY.turret=6;

// ---- общий ум ----
const muz=(e,o)=>e.m.h.muz.getWorldPosition(o);
const say2=(e,t)=>chat([[BOSS[e.kind].who,t]]);
function walk(e,dt,x,z,v){const p=e.m.g.position,l=Math.hypot(x,z)||1,ox=p.x,oz=p.z;p.x+=x/l*v*dt;p.z+=z/l*v*dt;
 for(const o of foes)if(o!==e&&!o.cloak){const q=o.m.g.position,r=e.k.r+o.k.r,dx=p.x-q.x,dz=p.z-q.z,m=Math.hypot(dx,dz);if(m<r&&m>.001){p.x+=dx/m*(r-m)*.5;p.z+=dz/m*(r-m)*.5}}
 const h=collide(p,e.k.r,.7);p.y=0;if(h.hit&&!((e.turnT||0)>S.t)){e.turnT=S.t+.5;e.sd*=-1;e.sdT=1}e.mv=[(p.x-ox)/dt,(p.z-oz)/dt];return h.hit}
const los=(x,z)=>{a.set(x,1.1,z);b.set(pos.x-x,0,pos.z-z);const l=b.length()||1;b.divideScalar(l);return ray(a,b,l).t>=l-.5};
// укрытие: ближайшая точка, которую герой не простреливает
function cover(e){const p=e.m.g.position;let best=null,bd=9;for(let i=0;i<16;i++){const an=i*.785,r=i<8?3:6,x=p.x+Math.sin(an)*r,z=p.z+Math.cos(an)*r;if(Math.abs(x)>L.x-.6||z<L.z0+1||z>L.z1-1||!free(x,z,e.k.r+.15)||los(x,z)||Math.hypot(x-pos.x,z-pos.z)<4)continue;if(r<bd){bd=r;best=[x,z]}}return best}
function brain(e,dt,d,ux,uz,near,far,v=e.sp){const p=e.m.g.position;e.sd??=1;
 if((e.see2=(e.see2||0)-dt)<0){e.see2=.3;e.blind2=d>1.5&&!los(p.x,p.z)}
 for(const n of nades){const dx=p.x-n.m.position.x,dz=p.z-n.m.position.z;if(Math.hypot(dx,dz)<4.6){walk(e,dt,dx,dz,v*1.7);return}}
 if(e.hide){const h=e.hide;h.t-=dt;const dx=h.x-p.x,dz=h.z-p.z;if(h.t<0||d<3.4){e.hide=null}else if(Math.hypot(dx,dz)>.35){walk(e,dt,dx,dz,v*1.25);return}else{e.mv=[0,0];return}}
 if((e.sdT=(e.sdT||0)-dt)<0){e.sdT=rnd(1.7,.6);e.sd=Math.random()<.5?-1:1}
 // герой перезаряжается или почти мёртв — давят; сами почти мертвы — держатся дальше
 const push=S.reloadT>0||S.hp<st.max*.3;if(push){far=Math.max(near,far*.55);v*=1.2}
 if(e.blind2&&d>2){const n=NAV.dir(p.x,p.z);if(n)walk(e,dt,n[0],n[1],v);else walk(e,dt,ux+uz*e.sd,uz-ux*e.sd,v);return}
 if(d>far)walk(e,dt,ux+uz*e.sd*.4,uz-ux*e.sd*.4,v);else if(d<near)walk(e,dt,-ux+uz*e.sd*.8,-uz-ux*e.sd*.8,v*1.1);else walk(e,dt,uz*e.sd,-ux*e.sd,v*.75)}
function shot(e,sp,dmg,spread){muz(e,c);const n=balls.length;shootBall(c,sp,dmg,spread);const l=balls[n];if(l){l.m.scale.setScalar(.12);e.m.st.recoil=2;SFX.shot()}return l}
const swing=(e,n)=>{const s=e.m.st;s.swing=s.swingD=.4;s.comboN=n%3;SFX.slash()};
const freeNear=(x,z,r0,r1)=>{for(let i=0;i<40;i++){const an=rnd(6.283),r=rnd(r1,r0),q=[x+Math.sin(an)*r,z+Math.cos(an)*r];if(Math.abs(q[0])<L.x-1&&q[1]>L.z0+1&&q[1]<L.z1-1&&free(q[0],q[1],.8))return q}return null};
function blink(e,x,z,col=0x101010){const p=e.m.g.position;burst(center(e,a),26,col,6,.14);p.set(x,0,z);collide(p,e.k.r);burst(center(e,a),18,col,5,.12);SFX.zap()}
const cancel=e=>{e.do?.off?.();e.do=null;e.aimed=false;e.parry=false;HZ.wipe(e)};
const line3=c=>{const m=new THREE.Mesh(cube,clear(c,.55,{blending:THREE.AdditiveBlending}));scene.add(m);return m};
function setLine(m,A,B,w){m.position.copy(A).lerp(B,.5);m.lookAt(B);m.scale.set(w,w,A.distanceTo(B))}
function shove(x,z,f){let n=6;HZ.add({g:new THREE.Group(),tick(dt){pos.x+=x*f*dt*n;pos.z+=z*f*dt*n;collide(pos,.38);return(n-=dt*18)<=0}})}
function mine(x,z,who){const g=new THREE.Group();mk(g,cyl,M.metal,0,.07,0,.28,.1,.28);const l=glow(1.1,{color:0xff3020,opacity:.8});l.position.y=.2;g.add(l);g.position.set(x,0,z);let fuse=-1;HZ.add({g,tick(dt,o){l.material.opacity=.3+.6*Math.abs(Math.sin(o.t*(fuse>0?40:5)));if(fuse>0){if((fuse-=dt)<=0){HZ.boom(x,z,2.3,0xff7030,13);return true}}else if(o.t>.8&&HZ.inCircle(x,z,1.7)){fuse=.45;SFX.click()}return o.t>16}})}
const combo3=(last,dmg)=>({cd:1.7,ok:(e,d)=>d<2.5,run(e,dt,d,q,ux,uz){const T=[.32,.74,1.25];e.mv=[0,0];for(let i=0;i<3;i++)if(q.t>=T[i]&&(q.n||0)===i){q.n=i+1;swing(e,i);const p=e.m.g.position;p.x+=ux*.35;p.z+=uz*.35;collide(p,e.k.r);shock(a.set(p.x+ux*1.2,1.1,p.z+uz*1.2),hexOf(BOSS[e.kind].c),i===2?3:1.9,.22);if(d<(i===2?3:2.6)&&pos.y-(S.by||0)<1.3)hurt(i===2?dmg*1.5:dmg)}
 if(q.t>1.5){e.stun=last;num(center(e,new V3),'открыт','coin');return true}return false}});
const heal2={cd:18,once:1,ok:(e,d)=>e.hp<e.max*.45&&d>5,run(e,dt,d,q){if(!q.hp){q.hp=e.hp;say(e.k.name+' лечится — сбейте!',1500);e.m.st.act={n:'heal',t:0,d:2.2}}e.mv=[0,0];if(Math.random()<dt*20)burst(center(e,a),1,0x8affb0,2,.09);if(e.hp<q.hp-e.max*.03){say('Лечение сорвано!',900);e.stun=1;return true}if(q.t>2.2){e.hp=Math.min(e.max,e.hp+e.max*.2);num(center(e,new V3),'+лечение','coin');SFX.heal();return true}return false}};

// ---- кто что умеет ----
Object.assign(PEOPLE,{
 lynx:{near:9,far:17,dodge:2.4,gap:.7,hides:.6,acts:{
  smoke:{cd:6,ok:(e,d)=>d<5,run(e){const p=e.m.g.position;mine(p.x,p.z);const q=freeNear(pos.x,pos.z,10,16);if(q)blink(e,q[0],q[1],0x20302c);e.hide=null;return true}},
  laser:{cd:3.3,ok:(e,d)=>d>4&&!e.blind2,run(e,dt,d,q){e.mv=[0,0];e.aimed=true;if(!q.m){q.m=line3(0xff2030);q.to=new V3;q.off=()=>scene.remove(q.m);SFX.click()}muz(e,c);if(q.t<.85)q.to.set(pos.x,pos.y+1.1,pos.z);else if(!q.lock){q.lock=true;q.m.material.color.setHex(0xffffff);SFX.click()}
    const D=q.to.clone().sub(c).normalize(),r=ray(c,D,40).t;setLine(q.m,c,c.clone().addScaledVector(D,r),q.lock?.06:.02+.02*q.t);
    if(q.t>1.15&&!q.done){q.done=true;const v=new V3(pos.x,pos.y+1.1,pos.z).sub(c),al=v.dot(D),off=v.addScaledVector(D,-al).length();SFX.shot();SFX.zap();e.m.st.recoil=2;bolt(c.clone(),c.clone().addScaledVector(D,r),boltRed,.03,.16,.01);if(al>0&&al<r+.4&&off<.5)hurt(17)}
    if(q.t>1.3){q.off();e.aimed=false;return true}return false}},
  burst:{cd:4.5,ok:(e,d)=>d<20&&!e.blind2,run(e,dt,d,q){e.aimed=true;e.mv=[0,0];if(q.t>.35+(q.n||0)*.16){q.n=(q.n||0)+1;shot(e,19,6,.5)}if(q.n>=3){e.aimed=false;return true}return false}},
  mines:{cd:9,ok:(e,d)=>d<18&&HZ.list.length<10,run(e){for(let i=0;i<2;i++){const q=freeNear(pos.x+vel.x,pos.z+vel.z,2.5,5);if(q)mine(q[0],q[1])}return true}}}},
 kai:{near:1.3,far:2.1,dodge:0,gap:.35,acts:{
  stance:{cd:8,ok:(e,d)=>d<8&&e.hp<e.max*.92,run(e,dt,d,q){e.mv=[0,0];if(!q.n){q.n=1;e.parry=true;say('Стойка! Не бейте его клинком',1100);SFX.block()}if(Math.random()<dt*26)burst(center(e,a),1,0x7ab0ff,3,.08);if(q.t>1.5){e.parry=false;return true}return false}},
  rush:{cd:3.6,ok:(e,d)=>d>3.4&&d<12&&!e.blind2,run(e,dt,d,q,ux,uz){const p=e.m.g.position;e.mv=[0,0];if(!q.an&&q.an!==0){q.an=Math.atan2(ux,uz);q.x=p.x;q.z=p.z;q.l=Math.min(12,d+3);HZ.lane(p.x,p.z,q.an,1.3,q.l,0x7ab0ff,.55,null,e);e.m.st.act={n:'chain',t:0,d:.5}}
    if(q.t<.55)return false;const k=clamp((q.t-.55)/.16,0,1);p.x=q.x+Math.sin(q.an)*q.l*k;p.z=q.z+Math.cos(q.an)*q.l*k;const h=collide(p,.45,.7);p.y=0;if(!q.hit){if(q.t<.6)swing(e,0);if(k>.1){q.hit=true;if(HZ.inLane(q.x,q.z,q.an,1.3,q.l))hurt(13);bolt(new V3(q.x,1.1,q.z),new V3(q.x+Math.sin(q.an)*q.l,1.1,q.z+Math.cos(q.an)*q.l),boltBlue,.04,.25,.02)}}
    if(k>=1||h.hit){e.stun=.65;return true}return false}},
  combo:combo3(1.3,8)}},
 inga:{near:6,far:11,dodge:3,gap:.6,hides:.35,acts:{
  cure:heal2,
  vials:{cd:3.8,ok:(e,d)=>d<15,run(e){e.m.st.act={n:'throw',t:0,d:.5};for(let i=0;i<3;i++){const x=pos.x+(i?rnd(3.4,-3.4):vel.x*.4),z=pos.z+(i?rnd(3.4,-3.4):vel.z*.4);HZ.circle(x,z,1.7,0xa8ff60,.9+i*.12,()=>{HZ.boom(x,z,1.7,0xa8ff60,8);HZ.pool(x,z,1.7,0x8aff30,3.6,4)},e)}return true}},
  dart:{cd:5,ok:(e,d)=>d>3&&d<14&&!e.blind2,run(e,dt,d,q){e.aimed=true;e.mv=[0,0];if(q.t<.45)return false;const g=new THREE.Group(),m=mk(g,octa,basic(0xa8ff60),0,0,0,.1,.1,.35);g.add(glow(.8,{color:0xa8ff60}));muz(e,c);g.position.copy(c);const v=new V3(pos.x,pos.y+1,pos.z).sub(c).normalize().multiplyScalar(17);g.lookAt(pos.x,pos.y+1,pos.z);SFX.twang?.();
    HZ.add({g,tick(dt,o){g.position.addScaledVector(v,dt);if(Math.hypot(g.position.x-pos.x,g.position.z-pos.z)<.6&&pos.y-(S.by||0)<1.4&&!(S.inv>0)){hurt(6);S.slowT=2.4;say('Яд: вы замедлены',1000);return true}return o.t>1.4||!free(g.position.x,g.position.z,0)}});e.aimed=false;return true}},
  patients:{cd:13,ok:(e)=>foes.length<6,run(e){say2(e,'Пациенты, на процедуры!');const p=e.m.g.position;for(const s of[-1,1]){const q=freeNear(p.x,p.z,1.5,4)||[p.x+s,p.z];spawn('zombie',q).haste=6}return true}}}},
 gromov:{near:4,far:9,dodge:0,gap:.7,acts:{
  bash:{cd:5,ok:(e,d)=>d<7.5&&d>1.2&&!e.blind2,run(e,dt,d,q,ux,uz){const p=e.m.g.position;e.mv=[0,0];if(q.an===undefined){q.an=Math.atan2(ux,uz);q.x=p.x;q.z=p.z;q.l=8;HZ.lane(p.x,p.z,q.an,1.9,8,0xffb050,.7,null,e);SFX.growl()}if(q.t<.7)return false;const v=15*dt;p.x+=Math.sin(q.an)*v;p.z+=Math.cos(q.an)*v;const h=collide(p,.6,.7);p.y=0;e.mv=[Math.sin(q.an)*8,Math.cos(q.an)*8];if(!q.hit&&d<1.7&&pos.y-(S.by||0)<1.3){q.hit=true;hurt(14);shove(Math.sin(q.an),Math.cos(q.an),2.4)}if(h.hit){if(h.hit.barrel)popBarrel(h.hit);e.stun=2.4;say('Громов врезался — бейте!',1200);SFX.crash?.();S.shake=.6;return true}return q.t>1.2}},
  gun:{cd:6,ok:(e,d)=>d>3&&!e.blind2,run(e,dt,d,q,ux,uz){e.mv=[0,0];e.aimed=true;e.open=true;q.off=()=>{e.open=false;e.aimed=false};if(!q.said){q.said=true;q.an=Math.atan2(ux,uz);num(center(e,new V3),'щит опущен','coin');SFX.click()}if(q.t<.7)return false;q.an+=clamp(angDiff(Math.atan2(ux,uz),q.an),-dt*.9,dt*.9);if(q.t>.7+(q.n||0)*.11){q.n=(q.n||0)+1;const l=shot(e,14,5,0);if(l){const s=q.an+Math.sin(q.n*.6)*.22;l.v.set(Math.sin(s)*14,0,Math.cos(s)*14)}}if(q.t>2.8){q.off();return true}return false}},
  mortar:{cd:8,ok:(e,d)=>d>4,run(e){e.m.st.act={n:'throw',t:0,d:.5};for(let i=0;i<5;i++){const x=pos.x+vel.x*.25*i+(i?rnd(1.6,-1.6):0),z=pos.z+vel.z*.25*i+(i?rnd(1.6,-1.6):0);HZ.circle(x,z,1.7,0xffb050,.95+i*.22,()=>HZ.boom(x,z,1.7,0xff9030,12),e)}return true}}}},
 mark:{near:8,far:13,dodge:3.4,gap:.7,acts:{
  call:{cd:9,ok:()=>foes.length<6,run(e){e.m.st.act={n:'summon',t:0,d:.6};say2(e,'Хор, ваш выход.');for(const k of['zombie','runner','zombie']){const p=e.m.g.position,q=freeNear(p.x,p.z,2,6);if(q)spawn(k,q)}return true}},
  swap:{cd:5,ok:(e,d)=>d<4.2,run(e){const l=foes.filter(o=>o!==e&&!o.k.big&&!o.k.fly&&!o.cloak&&!o.on),o=l.sort((x,y)=>y.m.g.position.distanceTo(pos)-x.m.g.position.distanceTo(pos))[0],p=e.m.g.position;if(!o){const q=freeNear(pos.x,pos.z,8,12);if(q)blink(e,q[0],q[1],0x7a30a0);return true}const x=p.x,z=p.z,q=o.m.g.position;blink(e,q.x,q.z,0x7a30a0);q.x=x;q.z=z;burst(center(o,a),16,0x7a30a0,5,.1);return true}},
  tempo:{cd:6.5,ok:()=>foes.length>1,run(e){SFX.cackle();shock(a.set(e.m.g.position.x,.12,e.m.g.position.z),0xe070ff,14,.7,true);for(const o of foes)if(o!==e&&!o.k.fixed&&!o.k.big){o.haste=4;bolt(center(e,new V3),center(o,new V3),boltBlue,.02,.2,.1)}say('Темп! Они ускорились',900);return true}},
  notes:{cd:3.6,ok:(e,d)=>d<17&&!e.blind2,run(e,dt,d,q,ux,uz){e.mv=[0,0];if(!q.n)e.m.st.act={n:'throw',t:0,d:.6};if(q.t<.4+(q.n||0)*.32)return false;q.n=(q.n||0)+1;const an=Math.atan2(ux,uz)+(q.n%2?0:.16);center(e,c);for(let i=-2;i<3;i++){const n=balls.length;shootBall(c,9,7);const l=balls[n],s=an+i*.32;l.v.set(Math.sin(s)*9,-.15,Math.cos(s)*9);l.m.material=basic(0xe070ff)}return q.n>=2}}}},
 sablin:{near:1.6,far:5,dodge:2.6,gap:.45,acts:{
  cure:heal2,
  shades:{cd:17,ok:(e)=>e.hp<e.max*.8&&!foes.some(o=>o.kind==='shade'),run(e){e.m.st.act={n:'summon',t:0,d:.6};say2(e,'Тени тоже твои.');for(let i=0;i<2;i++){const p=e.m.g.position,q=freeNear(p.x,p.z,1.5,3.5);if(q)spawn('shade',q)}return true}},
  pulse:{cd:4.4,ok:(e,d)=>d>2.5&&d<12,run(e,dt,d,q){const p=e.m.g.position;e.mv=[0,0];if(!q.g){e.m.st.punch={t:.5,d0:.5,done:false};q.g=new THREE.Mesh(HZ.ringG,clear(0xff4860,.95));scene.add(q.g);q.off=()=>{scene.remove(q.g);e.m.st.punch=null};SFX.jump()}
    if(q.t<.42){q.x=pos.x;q.z=pos.z}q.g.position.set(q.x,.16,q.z);q.g.scale.setScalar(2+Math.max(0,.6-q.t)*6);
    if(q.t>.62&&!q.a){q.a=true;const an=Math.atan2(q.x-p.x,q.z-p.z);blink(e,q.x-Math.sin(an)*1.3,q.z-Math.cos(an)*1.3,0x2a0008);Object.assign(e.m.st.punch,{done:true,hitAt:performance.now()});shock(a.set(q.x,1,q.z),0xffffff,3,.3);SFX.boom();if(HZ.inCircle(q.x,q.z,2))hurt(12);e.m.g.rotation.y=an}
    // второй удар — чёрная молния: не стойте рядом
    if(q.t>1.05&&!q.b){q.b=true;for(let i=0;i<5;i++)bolt(new V3(q.x+rnd(1,-1),.2,q.z+rnd(1,-1)),new V3(q.x+rnd(3,-3),rnd(3,.5),q.z+rnd(3,-3)),boltRed,.07,.35,.3);shock(a.set(q.x,.15,q.z),0xff1030,6,.4,true);SFX.flash?.();S.shake=Math.max(S.shake,.6);if(HZ.inCircle(q.x,q.z,2.5))hurt(13)}
    if(q.t>1.3){q.off();e.stun=.7;return true}return false}},
  chain:{cd:6,ok:(e,d)=>d<16,run(e){e.m.st.act={n:'chain',t:0,d:.5};for(let i=0;i<3;i++){const go=()=>{const x=pos.x,z=pos.z;HZ.circle(x,z,1.7,0xff4860,.75,()=>{bolt(new V3(x,12,z),new V3(x,.1,z),boltRed,.14,.35,.3);HZ.boom(x,z,1.7,0xff3050,11);SFX.zap()},e)};if(!i)go();else HZ.add({g:new THREE.Group(),who:e,tick:(dt,o)=>o.t>i*.45&&(go(),true)})}return true}},
  combo:combo3(1.1,8)}},
 pure:{near:6,far:11,dodge:5,gap:.8,hides:.55,acts:{
  shots:{cd:2.7,ok:(e,d)=>d<16&&!e.blind2,run(e,dt,d,q){e.aimed=true;e.mv=[0,0];if(q.t>.45+(q.n||0)*.2){q.n=(q.n||0)+1;shot(e,15,e.k.dmg,.55)}if(q.n>=3){e.aimed=false;return true}return false}},
  gren:{cd:9,ok:(e,d)=>d>4&&d<13,run(e){e.m.st.act={n:'throw',t:0,d:.5};const x=pos.x+vel.x*.5,z=pos.z+vel.z*.5;HZ.circle(x,z,2.1,0xff8030,1.15,()=>HZ.boom(x,z,2.1,0xff9030,12),e);return true}}}}});

const spawnPrev=spawn;spawn=function(kind,at){const e=spawnPrev(kind,at);const P=PEOPLE[kind];if(P){e.human=true;e.cdm={};for(const k in P.acts)e.cdm[k]=rnd(P.acts[k].cd*.7,.6);e.wait=1.2;e.ev=1;e.sd=1;e.dm=0;e.mv=[0,0]}return e};
const specialPrev=special;special=function(e,dt,d,ux,uz){
 if(e.kind==='turret'){e.cd-=0;if((e.m2=(e.m2??1.4)-dt)<0&&d<24){e.m2=1.7;center(e,c);c.y+=.1;c.x+=ux*.8;c.z+=uz*.8;shootBall(c,12,e.k.dmg,.5)}return true}
 const P=PEOPLE[e.kind];if(!P)return specialPrev(e,dt,d,ux,uz);
 const p=e.m.g.position;e.ev-=dt;e.wait-=dt;for(const k in e.cdm)e.cdm[k]-=dt;
 if(e.roll){const r=e.roll;r.t-=dt;walk(e,dt,r.x,r.z,13);e.m.st.dash=r;if(r.t<=0){e.roll=null;e.m.st.dash=null;if(P.hides&&!e.do&&Math.random()<P.hides){const q=cover(e);if(q)e.hide={x:q[0],z:q[1],t:2}}}return true}
 if(e.do){const q=e.do;q.t+=dt;if(P.acts[q.k].run(e,dt,d,q,ux,uz)){if(e.do===q){q.off?.();e.do=null}e.aimed=false;e.wait=P.gap*(e.hp<e.max*.4?.6:1);if(P.hides&&Math.random()<P.hides*.6){const h=cover(e);if(h)e.hide={x:h[0],z:h[1],t:1.7}}}return true}
 if(e.wait<=0&&!S.clash)for(const k in P.acts){const A=P.acts[k];if(e.cdm[k]>0||A.once&&e['no'+k]||!A.ok(e,d))continue;if(A.once)e['no'+k]=true;e.cdm[k]=A.cd*(e.hp<e.max*.4?.75:1);e.hide=null;e.do={k,t:0};return true}
 // герой замахнулся «Пульсом» — отпрыгивают
 if(S.punch?.e===e&&!S.punch.done&&e.ev<=0&&P.dodge&&Math.random()<dt*5){evade(e,ux,uz);return true}
 brain(e,dt,d,ux,uz,P.near,P.far);return true};
// мини-боссы: думают быстрее, приёмы чаще, уклоняются охотнее
for(const P of Object.values(PEOPLE)){P.gap*=.6;P.dodge*=.75;for(const A of Object.values(P.acts))A.cd*=.75}
function evade(e,ux,uz){const P=PEOPLE[e.kind],p=e.m.g.position;let s=Math.random()<.5?-1:1;if(!free(p.x+uz*s*2.4,p.z-ux*s*2.4,.5))s*=-1;e.ev=P.dodge*(e.hp<e.max*.4?.8:1);e.roll={t:.24,x:uz*s-ux*.25,z:-ux*s-uz*.25};burst(a.set(p.x,.3,p.z),8,0x55504a,3,.09);SFX.jump()}

// ---- урон по людям ----
const dmgPrev=damage;damage=function(e,d,o={}){
 if(e.human&&d>0&&d<1e4&&!o.black&&!(S.domain>0)){const p=e.m.g.position,bullet=o.dir&&!o.melee&&S.punch?.e!==e,dx=pos.x-p.x,dz=pos.z-p.z,l=Math.hypot(dx,dz)||1,front=(dx*Math.sin(e.m.g.rotation.y)+dz*Math.cos(e.m.g.rotation.y))/l>.35;
  if(e.roll){if(!e.roll.said){e.roll.said=true;num(center(e,new V3),'мимо','coin')}return}
  if(e.kind==='kai'&&!(e.stun>0)){if(e.parry&&!bullet&&!o.summon&&l<4){e.parry=false;if(e.do?.k==='stance')e.do=null;swing(e,2);SFX.block();shock(center(e,a),0x7ab0ff,4,.3);hurt(14);shove(dx/l,dz/l,1.8);say('Парировал!',800);return}
   if(bullet&&front&&e.do?.k!=='rush'&&e.do?.k!=='combo'){burst(center(e,a),9,0x9ac0ff,6,.06);SFX.block();if(!(e.m.st.swing>0))swing(e,S.t*7|0);if(e.parry&&!((e.rf||0)>S.t)){e.rf=S.t+.3;shootBall(center(e,new V3),16,7)}d*=.08}}
  if(e.kind==='gromov'&&front&&!e.open&&!(e.stun>0)&&o.melee!=='axe'&&!o.summon){d*=.12;burst(center(e,a),8,0xffe8a0,5,.07);SFX.block()}
  if(e.kind==='mark'&&!e.pass){const g=foes.find(q=>q!==e&&!q.k.big&&!q.k.fixed&&!q.cloak&&!q.human&&q.m.g.position.distanceTo(p)<8);if(g){bolt(center(e,new V3),center(g,new V3),boltBlue,.03,.12,.05);if(!e.told){e.told=true;say('Урон уходит в хор. Сначала перебейте заражённых',2200)}dmgPrev(g,d*.8,{});d*=.12}}
  if(bullet&&PEOPLE[e.kind].dodge&&e.ev<=0&&!e.do&&!(e.stun>0)){evade(e,dx/l,dz/l);num(center(e,new V3),'мимо','coin');return}
  if(S.bossDom>0&&S.bossE===e){if(e.kind==='kai')d*=bullet?0:o.melee?1.7:1;if(e.kind==='gromov'&&foes.some(q=>q.kind==='turret'))d*=.45;if(d<=0)return}}
 const was=e.hp;dmgPrev(e,d,o);
 if(was>0&&e.hp<=0&&e.human){cancel(e);e.cloak=false;e.m.g.visible=true;if(e.m.h.shield)e.m.h.shield.visible=false;if(e.k.big)for(const q of[...foes])if(q.kind==='turret'||q.kind==='shade')dmgPrev(q,1e5,{black:true})}};

// ---- территории людей: шкала копится сама, и они отвечают на вашу ----
const bossPrev=bossTick;bossTick=function(e,dt){if(!e.human){bossPrev(e,dt);return}
 e.form=e.hp<e.max*.3?3:e.hp<e.max*.66?2:1;if(e.form>1&&!e.first){e.first=true;e.dm=100}
 if(S.clash||S.bossDom>0||S.castT>0||S.fin)return;e.dm=Math.min(100,(e.dm||0)+dt*3);
 if(DOMAIN.active())return;
 e.rsp=0;if(e.dm>=100&&!S.dom2&&!(S.domain>0)){e.dm=0;cancel(e);bossDomain(e)}};
// на вашу территорию отвечают своей, даже если она их обездвижила
function answer(e,dt){if(!e.k.big||e.hp<=0||S.clash||S.bossDom>0||S.castT>0||S.fin||!DOMAIN.active()){e.rsp=0;return}e.dm=Math.min(100,(e.dm||0)+dt*4);if((e.rsp=(e.rsp||0)+dt)>2.4&&e.dm>40){e.rsp=0;e.dm=0;cancel(e);say2(e,'Думал, ты один так умеешь?');bossDomain(e)}}
const updPrev=update;update=function(dt){updPrev(dt);if(S.mode!=='play')return;for(const e of[...foes])if(e.human){answer(e,dt);if(e.stun>.25&&e.do)cancel(e);if(e.kind!=='lynx')continue;
  // Рысь на своей территории невидима, пока не целится
  const c_=S.bossDom>0&&S.bossE===e&&!e.do&&!(e.stun>0)&&!(e.flash>0)&&e.m.g.position.distanceTo(pos)>3.5;e.cloak=c_;e.m.g.visible=!c_;if(c_&&Math.random()<dt*9)burst(a.set(e.m.g.position.x,rnd(1.6,.3),e.m.g.position.z),1,0x8affd8,.6,.05)}};
const clearPrev=resetCombat;resetCombat=function(){for(const e of foes)if(e.human)cancel(e);frz.hidden=true;clearPrev()};

const B=(g,c_,x,y,z,sx,sy,sz)=>{const m=new THREE.Mesh(cube,typeof c_==='number'?basic(c_):c_);m.position.set(x,y,z);m.scale.set(sx,sy,sz);g.add(m);return m};
const ringOf=(n,r,f)=>{for(let i=0;i<n;i++){const an=i/n*6.2832,q=new THREE.Group();q.position.set(Math.sin(an)*r,0,Math.cos(an)*r);q.rotation.y=an;f(q,i,an)}};
Object.assign(DOMAIN.DECOR,{
 lynx(g){ringOf(14,14,(q,i)=>{B(q,0x061210,0,3.5+i%3,0,3.2,7+i%3*2,.6);for(let j=0;j<3;j++)if((i+j)%2)B(q,(i+j)%5?0x1a4038:0xff3040,-1+j,3+j*1.4,-.35,.35,.22,.1);g.add(q)})},
 kai(g){const moon=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),basic(0xdce8ff));moon.scale.setScalar(3);moon.position.set(-4,10,-14);g.add(moon);ringOf(10,13,(q,i)=>{B(q,0x0a0e1a,0,.9,0,.5,1.8,.5);B(q,0x0a0e1a,0,2.2,0,1.1,.16,1.1);B(q,0xa8c8ff,0,1.9,0,.4,.35,.4);const s=B(q,0xc8d8f4,1.9,2,0,.07,4,.2);s.rotation.z=(i%2?1:-1)*.12;g.add(q)})},
 inga(g){ringOf(12,13,(q,i)=>{B(q,0x101a0a,0,4.4,0,5,.1,.1);for(let j=0;j<5;j++)B(q,j%2?0x9ab08a:0x7a9068,-2+j,2.3,Math.sin(j*2)*.15,.95,4,.05);if(i%3===0)B(q,0xa8ff60,0,5.4,0,1.2,.3,.1);g.add(q)})},
 gromov(g){ringOf(12,13,(q,i)=>{for(let j=0;j<3;j++)B(q,j%2?0x2a2014:0x1c150c,(j%2)*.5-.2,.45+j*.85,0,3.6,.8,1.1);if(i%3===0){B(q,0x120c06,0,4.5,0,.25,4,.25);B(q,0xffe0a0,0,6.6,-.2,1.2,.6,.3)}g.add(q)})},
 mark(g){ringOf(24,14,(q,i)=>{const h=4+Math.abs(Math.sin(i*.9))*6;B(q,0x6a3a80,0,h/2,0,1.3,h,.7);B(q,0x12061a,0,1.1,-.4,.5,.5,.1);g.add(q)});ringOf(26,10.5,(q)=>{B(q,0x0a040e,0,.5,0,.7,.14,.6);B(q,0x0a040e,0,.95,.28,.7,.9,.1);g.add(q)})},
 sablin(g){const m=basic(0xff4860),h=new THREE.Group();for(const s of[-1,1]){const q=new THREE.Mesh(octa,m);q.position.x=s*.9;q.scale.set(1.5,1.9,1);h.add(q)}const q=new THREE.Mesh(coneRaw,m);q.scale.set(14,2.6,7);q.rotation.x=Math.PI;q.position.y=-1.7;h.add(q);h.position.set(0,8.5,-13);g.add(h);BOSS.sablin.heart=h;ringOf(16,14,(w,i)=>{const s=B(w,i%2?0x5a0a18:0x2a040a,0,3,0,.28,7+i%4,.28);s.rotation.z=(i%3-1)*.3;g.add(w)})}});
const spike=(k,geo,f)=>DOMAIN.PROP[k]=(i,an,root)=>{const c_=hexOf(BOSS[k].c),m=mk(root,geo,clear(c_,.85),Math.sin(an)*4,.5,Math.cos(an)*4,1);f(m,i,an,0);return u=>f(m,i,an,u)};
spike('lynx',cube,(m,i,an,u)=>{m.scale.set(.05,.05,16*sm01(u*2-.02*i));m.rotation.y=an+u*1.5;m.position.set(0,1+i*.25,0)});
spike('kai',cube,(m,i,an,u)=>{const k=sm01(u*3-i*.12);m.scale.set(.08,3.4,.3);m.position.set(Math.sin(an)*5,7-k*5.6,Math.cos(an)*5);m.rotation.y=an});
spike('inga',sph,(m,i,an,u)=>{m.scale.setScalar(.2+u*.5);m.position.set(Math.sin(an+u*3)*(1+u*6),.4+Math.abs(Math.sin(u*9+i))*2.5,Math.cos(an+u*3)*(1+u*6))});
spike('gromov',cube,(m,i,an,u)=>{m.scale.set(1.5,1.4,.8);m.position.set(Math.sin(an)*6,-1.5+sm01(u*2.6-i*.09)*2.3,Math.cos(an)*6);m.rotation.y=an});
spike('mark',cyl,(m,i,an,u)=>{const h=1+Math.abs(Math.sin(u*10+i*.8))*5*u;m.scale.set(.25,h,.25);m.position.set(Math.sin(an)*5.5,h/2,Math.cos(an)*5.5)});
spike('sablin',octa,(m,i,an,u)=>{const b_=1+Math.abs(Math.sin(u*14))*.7;m.scale.setScalar(.25*b_);m.position.set(Math.sin(an)*(5-u*2)*b_,1+i%4*.8,Math.cos(an)*(5-u*2)*b_)});

// Инга: чистый круг бродит по карантину, за ним воздух жжёт
let safe=null,gas=0;BOSS.inga.show=(e,g)=>{safe=new THREE.Group();const f=new THREE.Mesh(HZ.circG,clear(0xe8ffe0,.4)),r=new THREE.Mesh(HZ.ringG,clear(0xffffff,.95));f.scale.setScalar(3.8);r.scale.setScalar(3.8);const cl=new THREE.Mesh(new THREE.CylinderGeometry(3.8,3.8,3,32,1,true),clear(0xffffff,.12,{blending:THREE.AdditiveBlending}));cl.position.y=1.5;safe.add(f,r,cl);safe.position.y=.12;g.add(safe);gas=2.5;say('Держитесь внутри белого круга',2200);const w=pos.clone().sub(e.m.g.position);safe.userData.a=Math.atan2(w.x,w.z)};
BOSS.inga.tick=(e,dt,root)=>{if(!safe)return;safe.userData.a+=dt*.34;const an=safe.userData.a,r=5.5+Math.sin(an*2.3)*2.5;safe.position.x+=(Math.sin(an)*r-safe.position.x)*Math.min(1,dt*2);safe.position.z+=(Math.cos(an)*r-safe.position.z)*Math.min(1,dt*2);const out=Math.hypot(pos.x-root.position.x-safe.position.x,pos.z-root.position.z-safe.position.z)>3.9;if(out){if(Math.random()<dt*20)burst(a.set(pos.x+rnd(1,-1),rnd(1.6,.2),pos.z+rnd(1,-1)),1,0xa8ff60,1,.09);if((gas-=dt)<0){gas=.8;hurt(4)}}else gas=Math.max(gas,.6)};BOSS.inga.hide=()=>safe=null;
// Громов: две турели прикрывают капитана
BOSS.gromov.show=e=>{if(S.surv)return;const p=e.m.g.position;for(const s of[-1,1]){const q=freeNear(p.x+s*5,p.z,0,3.5);if(q)spawn('turret',q)}say('Пока целы турели, Громов прикрыт',2200)};BOSS.gromov.hide=()=>{for(const q of[...foes])if(q.kind==='turret')damage(q,1e5,{black:true})};
// Марк: свет гаснет — замрите
const frz=document.createElement('div');frz.id='freeze';frz.hidden=true;frz.innerHTML='<b></b>';document.body.append(frz);let beat=0,caught=false;
BOSS.mark.show=()=>{beat=0;caught=false;say('Свет погас — не двигайтесь',2200)};BOSS.mark.tick=(e,dt)=>{beat+=dt;const t=beat%4.6,warn=t>2.9&&t<3.6,on=t>=3.6;frz.hidden=!(warn||on);frz.classList.toggle('on',on);const s=on?'НЕ ДВИГАЙТЕСЬ':'ЗАМРИТЕ…';if(frz.firstChild.textContent!==s){frz.firstChild.textContent=s;if(on)SFX.gong?.()}if(!on)caught=false;else if(!caught&&t>3.75&&(Math.hypot(vel.x,vel.z)>1.6||S.dash)){caught=true;hurt(13);bolt(center(e,new V3),new V3(pos.x,1.2,pos.z),boltRed,.09,.3,.1);SFX.zap()}};BOSS.mark.hide=()=>frz.hidden=true;
// Саблин: ваше прошлое бежит следом
let echo=null,hist=[];BOSS.sablin.show=(e,g)=>{const m=KIND.shade.make();echo={m,e:{ph:0},cd:0};m.g.visible=false;scene.add(m.g);hist=[];say('За вами бежит ваше прошлое. Не стойте!',2200)};
BOSS.sablin.tick=(e,dt)=>{const h=BOSS.sablin.heart;if(h)h.scale.setScalar(1+Math.max(0,Math.sin(S.t*7))**6*.22);hist.push([pos.x,pos.y,pos.z,S.face,S.t]);if(!echo)return;let q=null;while(hist.length&&S.t-hist[0][4]>1.25)q=hist.shift();if(q){const p=echo.m.g.position,v=Math.min(9,Math.hypot(q[0]-p.x,q[2]-p.z)/Math.max(dt,.001));p.set(q[0],q[1],q[2]);echo.m.g.rotation.y=q[3];echo.m.g.visible=true;echo.m.anim(echo.e,dt,v);if((echo.cd-=dt)<0&&p.distanceTo(pos)<.75){echo.cd=1.1;echo.m.st.swing=echo.m.st.swingD=.4;SFX.slash();hurt(9)}}};
BOSS.sablin.hide=()=>{if(echo)scene.remove(echo.m.g);echo=null;hist=[]};
BOSS.lynx.show=()=>say('Рысь видна, только когда целится',2200);BOSS.kai.show=()=>say('Пули бессильны, клинок бьёт сильнее',2200);
Object.assign(SURV.foe.k,{pure:.7});
})();
