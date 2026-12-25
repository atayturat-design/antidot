// Территории как игра: у каждой своё дело для игрока, три стадии от убийств и воспоминание при первом открытии.
(()=>{
const{LIST,MODE,extra,root,inR,slash,slashes,slashG,hex}=DOMAIN;
const basic=(color,o={})=>new THREE.MeshBasicMaterial({color,fog:false,...o}),clear=(color,op,o={})=>basic(color,{transparent:true,opacity:op,depthWrite:false,side:THREE.DoubleSide,...o});
const dist=(e,p=pos)=>Math.hypot(e.m.g.position.x-p.x,e.m.g.position.z-p.z);
const POWER=[0,1,1.35,1.75];// сила финала по стадиям
let D=null,finK=1,finUntil=-1,rel=false,memo=null;
const pow=()=>D?[0,1,1.2,1.4][D.stage]:1;
const HINT={grave:'Подойдите к мечу и бейте кнопкой «Огонь»',stop:'Стреляйте: пули копятся в воздухе',blood:'Убивайте, чтобы кровь прибывала',puppet:'Проведите пальцем от врага к врагу',mirror:'Блик выдаёт настоящего — коснитесь его',shrine:'Быстро проведите пальцем — это разрез',shadows:'Коснитесь врага — стая возьмёт след',future:'Держите «Назад» — время пойдёт вспять'};

// ---- стадии: круг из фигур вокруг арены растёт, цвет мира ярче ----
const deco=new THREE.Group();deco.visible=false;scene.add(deco);DOMAIN.deco=deco;
const cube_=new THREE.BoxGeometry(1,1,1),cone=new THREE.ConeGeometry(.5,1,5),torus=new THREE.TorusGeometry(1,.07,6,36);
const box=(g,m,x,y,z,sx,sy,sz,rz=0)=>{const q=new THREE.Mesh(cube_,m);q.position.set(x,y,z);q.scale.set(sx,sy,sz);q.rotation.z=rz;g.add(q)};
const SHAPE={
 grave(g,c){for(const[x,h,r]of[[0,4,0],[-.9,2.8,.22],[.9,3,-.18]]){box(g,c,x,h/2,0,.2,h,.08,r);box(g,c,x-Math.sin(r)*h*.3,h*.78,0,.9,.14,.12,r)}},
 stop(g,c){box(g,c,0,2.2,0,.22,4.4,.1);box(g,c,0,.8,0,1.1,.16,.1);const t=new THREE.Mesh(cone,c);t.position.y=4.8;t.scale.set(.7,1.1,.2);g.add(t)},
 blood(g){const m=basic(0x2a0006);for(let i=-2;i<=2;i++){const f=new THREE.Mesh(cone,m);f.position.set(i*.42,3.6-Math.abs(i)*.25,0);f.scale.set(.42,2,.42);f.rotation.z=-i*.2;g.add(f)}box(g,m,0,1.4,0,1.1,2.8,.6)},
 puppet(g,c){box(g,c,0,5.4,0,2.6,.2,.2);box(g,c,0,5.4,0,.2,.2,2);for(const x of[-1.1,0,1.1])box(g,c,x,3,0,.03,4.8,.03);const m=basic(0x180a02);box(g,m,0,1.9,0,.6,1.2,.3);box(g,m,0,2.8,0,.4,.45,.35);for(const s of[-1,1]){box(g,m,s*.55,2.1,0,.16,1.1,.16,s*.6);box(g,m,s*.2,.8,0,.18,1.1,.18,s*.12)}},
 mirror(g){const m=clear(0xd8f4ff,.5);for(const[x,h,r]of[[0,5,0],[-.8,3.2,.25],[.8,3.6,-.2]]){box(g,m,x,h/2,0,.6,h,.1,r)}},
 shrine(g){const m=basic(0x7a100a),k=basic(0x0c0405);for(const s of[-1,1])box(g,m,s*1.1,1.8,0,.28,3.6,.28);box(g,k,0,3.7,0,3.4,.32,.4);box(g,m,0,3,0,2.5,.2,.24)},
 shadows(g){const m=basic(0x05020e);const b_=new THREE.Mesh(cone,m);b_.scale.set(3,5,2.4);b_.position.y=2.4;g.add(b_);for(const s of[-1,1]){const e=glow(.7,{color:0xff3050});e.position.set(s*.32,3,.9);g.add(e);const h=new THREE.Mesh(cone,m);h.scale.set(.5,1.3,.5);h.position.set(s*.4,4.7,0);h.rotation.z=-s*.2;g.add(h)}},
 future(g,c){for(const y of[1.1,3.1]){const q=new THREE.Mesh(cone,c);q.scale.set(1.6,1.9,1.6);q.position.y=y;if(y>2)q.rotation.x=Math.PI;g.add(q)}for(const y of[.1,4.1])box(g,basic(0x06201a),0,y,0,1.5,.18,1.5)}};
function grow(k,n){const c=basic(hex(LIST[k].c)),N=n===2?6:8,r=n===2?12.6:14.6;for(let i=0;i<N;i++){const an=i/N*6.2832+n*.3+(S.cast0||0),g=new THREE.Group();SHAPE[k](g,c);g.position.set(Math.sin(an)*r,-7,Math.cos(an)*r);g.rotation.y=an+Math.PI;g.userData={at:i*.05,t:0,s:n===2?.85:1.25};g.scale.setScalar(g.userData.s);deco.add(g)}}
const nm=k=>k==='stop'?'domain':k;
function tint(k,n){const A=TH[nm(k)],id=nm(k)+'_'+n;if(!TH[id]){const to=[LIST[k].c,LIST[k].c,'#ffffff',LIST[k].c,'#ffffff'],w=n===2?[.18,.05,.1,.12,.2]:[.38,.14,.3,.24,.45],c1=new THREE.Color,c2=new THREE.Color;TH[id]={c:A.c.map((h,i)=>c1.setHex(h).lerp(c2.set(to[i]),w[i]).getHex()),d:A.d*(n===2?.95:.88)}}applyTheme(id)}
const badge=document.createElement('div');badge.id='dstage';badge.hidden=true;document.body.append(badge);
function paint(){if(!D){badge.hidden=true;return}badge.hidden=S.mode!=='play';const extra_=D.k==='stop'&&D.hits?`пуль: ${D.hits}`:D.k==='shadows'?`стая: ${D.pack} из 5`:D.k==='puppet'&&D.star?'главная кукла':'',t=D.stage+'|'+extra_;if(badge.dataset.t===t)return;badge.dataset.t=t;badge.innerHTML='<i></i><i></i><i></i><span></span>';[...badge.querySelectorAll('i')].forEach((q,i)=>q.className=i<D.stage?'on':'');badge.lastChild.textContent=extra_;badge.style.setProperty('--c',LIST[D.k].c)}
function up(n){if(!D||n<=D.stage||n>3)return;D.stage=n;tint(D.k,n);grow(D.k,n);say(n===2?'Вторая стадия':'Полная сила',1500);shock(a.set(root0().x,.12,root0().z),hex(LIST[D.k].c),34,.9,true);S.shake=Math.max(S.shake,.7);SFX.gong();buzz([40,40,90])}
const root0=()=>D.c;
const points=()=>{const p=D.k==='stop'?D.hits/3:D.kills;if(p>=5)up(3);else if(p>=2)up(2)};

// ---- урон: пули рассвета, сила финала, счёт убийств ----
const shots=[],shotG=new THREE.BoxGeometry(.05,.05,.7),shotM=basic(0xffe0a0),cutM=basic(0xff5a30);
function hang(e,d,o){let h=D.hung.get(e);if(!h)D.hung.set(e,h={d:0,n:0});h.d+=d*.8;h.n++;D.hits++;const q=center(e,new V3);num(q.clone().setY(q.y+.6),'×'+h.n,'crit');
 if(shots.length<44){const m=new THREE.Mesh(shotG,o.melee?cutM:shotM),r=rnd(1.7,.9),an=Math.atan2(pos.x-q.x,pos.z-q.z)+rnd(.8,-.8);m.position.set(q.x+Math.sin(an)*r,q.y+rnd(.55,-.35),q.z+Math.cos(an)*r);if(o.melee)m.scale.set(1,1,1.8);m.lookAt(q);scene.add(m);shots.push(m)}points()}
function dropShots(){for(const m of shots)scene.remove(m);shots.length=0}
function release(){if(!D||!D.hung.size)return;const l=[...D.hung],k=1+.08*Math.min(10,l.length);D.hung.clear();for(const m of shots)burst(m.position,2,0xffd890,5,.05);dropShots();rel=true;
 try{for(const[e,h]of l)if(foes.includes(e)){const q=center(e,new V3);for(let i=0;i<Math.min(4,h.n);i++){b.set(q.x+rnd(2.4,-2.4),q.y+rnd(1.4,-.4),q.z+rnd(2.4,-2.4));tracer(b,q)}shock(q,0xffc070,2.4,.3);damage(e,h.d*k,{black:true})}}finally{rel=false}
 S.shake=Math.max(S.shake,1);S.stop=.12;SFX.shot();SFX.boom();buzz([50,30,160])}
// финал рассвета: время идёт дальше
DOMAIN.release=()=>release();
DOMAIN.wake=()=>{finK=D?POWER[D.stage]:1;rel=true;try{for(const e of[...foes])if(!e.k.fixed&&dist(e)<DR){const q=center(e,new V3);shock(q,0xffc070,3,.4);damage(e,60,{black:true})}rel=false;release()}finally{rel=false;finK=1}shock(a.set(pos.x,.12,pos.z),0xffc070,DR*1.6,.9,true);S.domain=Math.min(S.domain,.8)};
const dmgPrev=damage;damage=function(e,d,o={}){
 if(D&&!rel){if(S.domain>0&&!o.black&&!o.summon&&!e.k.fixed&&(o.dir||o.melee)&&e.hp>0){hang(e,d,o);return}
  if(finK>1)d*=finK;else if(S.t<finUntil&&o.black&&o.summon)d*=POWER[D.stage]}
 const was=e.hp;dmgPrev(e,d,o);
 if(D&&was>0&&e.hp<=0&&!e.k.fixed){D.kills++;D.last=D.t;points();if(D.k==='shadows'&&D.mark?.e===e&&D.mark.t>0)feed()}};
const boost=f=>{finK=D?POWER[D.stage]:1;try{f()}finally{finK=1}};
for(const k in MODE)if(k!=='shadows'){const f=MODE[k].final;MODE[k].final=function(d){boost(()=>f.call(this,d))}}
// в рассвете каждая пуля ищет того, на ком их меньше
const firePrev=fire;fire=function(t){if(D&&S.domain>0&&t&&!WPN[S.w].melee){let m=1e9;for(const e of foes){if(e.k.fixed||dist(e)>30)continue;const v=(D.hung.get(e)?.n||0)*100+dist(e);if(v<m){m=v;t=e}}}firePrev(t)};
// настоящий среди отражений и своя кукла: прицел их не видит
const hid=DOMAIN.hid=e=>!!e.star||!!e.cloak||D?.riddle?.e===e;
const skipAll=s=>{const l=foes.filter(hid);return l.length?[...(s||[]),...l]:s};
const aimPrev=aim;aim=function(t,s){return aimPrev(t,D?skipAll(s):s)};
DOMAIN.skipAll=skipAll;

// ---- Кровавое море ----
const sea=new THREE.Mesh(new THREE.CircleGeometry(15,64).rotateX(-Math.PI/2),clear(0x8a0210,.6));sea.visible=false;scene.add(sea);
function blood(dt){const h=[0,.12,.55,1][D.stage];sea.visible=true;D.h=(D.h||0)+(h-(D.h||0))*Math.min(1,dt*1.5);sea.position.set(D.c.x,D.h+Math.sin(D.t*1.7)*.05,D.c.z);sea.rotation.y+=dt*.05;
 const idle=D.t-D.last;
 if(idle<3.5&&D.kills)S.hp=Math.min(st.max,S.hp+3.5*dt);
 else if(D.t>4&&idle>3.5){S.hurtT=0;if(S.hp>st.max*.2)S.hp-=3.5*dt;if(!D.thirst||D.t>D.thirst){D.thirst=D.t+5;say('Море пьёт вас — убивайте',1400);screenBlood(1)}}
 if(D.stage>1&&(D.wave=(D.wave??1)-dt)<0){D.wave=2.8;shock(a.set(D.c.x,D.h+.1,D.c.z),0xff2030,30,.8,true);SFX.drip?.();for(const e of inR())if(!e.k.big){const p=e.m.g.position,l=dist(e)||1;e.kb={x:(p.x-pos.x)/l*6,z:(p.z-pos.z)/l*6};damage(e,12*D.stage,{})}}
 if(D.stage===3)for(const e of inR())if(e.k.big&&D.t%2.4<.9)e.stun=Math.max(e.stun||0,.12)}

// ---- Театр кукол ----
const crownM=()=>glow(2.6,{color:0xffd24a,opacity:.95});
DOMAIN.won=e=>{e.wins=(e.wins||0)+1;num(center(e,a).clone().setY(2.6),e.wins+' из 3','coin');if(e.wins<3||D?.star||!foes.includes(e)||e.k.big)return;D.star=e;e.star=crownM();e.star.position.y=2.4;e.m.g.add(e.star);e.hp=e.max;shock(center(e,new V3),0xffd24a,5,.5);SFX.gong();say('Главная кукла — ваша',1600)};
function puppet(){if(D.star&&!foes.includes(D.star))D.star=null}
function unstring(){for(const e of[...foes,...dying]){if(e.star){e.m.g.remove(e.star);e.star=null}e.tug=null;e.wins=0}}

// ---- Зеркальный зал: одно из отражений настоящее ----
const ghost=e=>{const g=new THREE.Group();e.m.g.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(e.m.g.matrixWorld).invert();for(const[o,m]of e.mats){let v=o,on=true;while(v&&v!==e.m.g){on=on&&v.visible;v=v.parent}if(!on)continue;const q=new THREE.Mesh(o.geometry,m);q.matrixAutoUpdate=false;q.matrix.multiplyMatrices(inv,o.matrixWorld);g.add(q)}g.scale.copy(e.m.g.scale);return g};
function riddle(){const l=inR(12).filter(e=>!e.k.big),e=l[Math.floor(Math.random()*l.length)]||inR(14)[0];if(!e)return;
 const n=3,big=e.k.big,p=e.m.g.position,base=big?Math.atan2(p.x-pos.x,p.z-pos.z):S.yaw-.06,r=clamp(dist(e),5.5,7.5),real=big?1:Math.floor(Math.random()*n),R={e,t:4.5,g:[]};
 for(let i=0;i<n;i++){const an=base+(i-1)*(big?.6:.27),q=new V3(pos.x+Math.sin(an)*r,0,pos.z+Math.cos(an)*r);collide(q,.5);if(i===real){if(!big){p.x=q.x;p.z=q.z}continue}const g=ghost(e);g.position.copy(q);scene.add(g);R.g.push(g);burst(a.set(q.x,1.2,q.z),10,0xd8f4ff,3,.06)}
 for(const g of R.g)g.rotation.y=Math.atan2(pos.x-g.position.x,pos.z-g.position.z);
 R.spark=glow(1.5,{color:0xffffff,opacity:0,depthTest:false});scene.add(R.spark);D.riddle=R;SFX.glass()}
function unriddle(){const R=D?.riddle;if(!R)return;for(const g of R.g){burst(a.set(g.position.x,1.2,g.position.z),14,0x9ae4ff,5,.08);scene.remove(g)}scene.remove(R.spark);D.riddle=null;D.next=1.8}
function mirror(dt){const R=D.riddle;if(!R){if((D.next=(D.next??1.3)-dt)<0){D.next=.5;riddle()}return}
 if(!foes.includes(R.e)||(R.t-=dt)<0){unriddle();return}
 const e=R.e,p=e.m.g.position;e.stun=Math.max(e.stun||0,.2);e.m.g.rotation.y=Math.atan2(pos.x-p.x,pos.z-p.z);center(e,R.spark.position);R.spark.position.y+=.35;R.spark.material.opacity=Math.max(0,Math.sin(R.t*5.5))**6}
function pickMirror(x,y,cam_=camera){const R=D.riddle;if(!R)return false;let best=null,m=74;const see=(p,h,v)=>{c.set(p.x,h,p.z).project(cam_);if(c.z>1)return;const q=Math.hypot((c.x+1)/2*innerWidth-x,(1-c.y)/2*innerHeight-y);if(q<m){m=q;best=v}};
 for(const g of R.g)see(g.position,R.e.k.h,g);see(R.e.m.g.position,R.e.k.h,R.e);if(!best)return false;
 const d=S.dom2,e=R.e;unriddle();
 if(best===e){const q=center(e,new V3);say('Настоящий!',900);for(const w of d.mirrors)bolt(new V3(root.position.x+w.position.x,w.position.y,root.position.z+w.position.z),q,boltBlue,.09,.35,.05);shock(q,0x9ae4ff,5,.4);S.stop=.1;S.shake=.8;SFX.shot();SFX.boom();buzz([40,30,120]);damage(e,135*pow(),{black:true})}
 else{say('Отражение',800);const w=d.mirrors.pop();if(w){burst(a.set(root.position.x+w.position.x,2.5,root.position.z+w.position.z),30,0xd8f4ff,8,.12);extra.remove(w)}const k=d.clones.pop();if(k){burst(a.set(k.g.position.x,1.2,k.g.position.z),20,0x9ae4ff,5,.1);scene.remove(k.g)}SFX.glass();S.shake=.4}
 return true}

// ---- Бездна: охота стаи ----
function feed(){D.mark=null;D.pack=Math.min(5,D.pack+1);say(D.pack===5?'Стая собрана':`Добыча взята — стая ${D.pack} из 5`,1300);SFX.roar?.()}
function shadows(dt){if(S.order&&S.order!==D.ord){D.ord=S.order;D.mark={e:S.order.e,t:3}}if(D.mark&&(D.mark.t-=dt)<0)D.mark=null}
{const f=MODE.shadows.final;MODE.shadows.final=function(d){finUntil=S.t+2;if(!D||D.pack<5){f.call(this,d);return}
 const was=new Set(SHADOWS.live),p=d.root.position.clone();for(const q of was){shock(a.set(q.g.position.x,.2,q.g.position.z),0x7a58ff,4,.4,true);bolt(a.set(q.g.position.x,1,q.g.position.z).clone(),new V3(pos.x,3,pos.z),boltBlue,.12,.5,.4);q.life=Math.min(q.life,q.t+.3)}
 SHADOWS.summon(9,1.8,1);for(const q of SHADOWS.live)if(!was.has(q))q.sc=(q.sc||1)*1.5;say('Стая стала одним',1800);S.shake=1.5;
 setTimeout(()=>{if(S.mode!=='play')return;shock(a.set(p.x,.2,p.z),0xffffff,32,.8,true);SFX.boom();for(const e of[...foes])if(!e.k.fixed&&dist(e,p)<16)damage(e,110,{black:true,summon:true})},1100)}}

// ---- Святилище: разрез по следу пальца ----
const line=document.createElementNS('http://www.w3.org/2000/svg','svg');line.id='cutline';line.innerHTML='<polyline class="g"/><polyline/>';document.body.append(line);
const draw=(pts,c='#ff4a2a')=>{line.style.setProperty('--c',c);line.style.opacity=pts?1:0;if(pts)for(const p of line.children)p.setAttribute('points',pts.map(q=>q.join()).join(' '))};
const seg=(px,py,A,B)=>{const dx=B[0]-A[0],dy=B[1]-A[1],t=clamp(((px-A[0])*dx+(py-A[1])*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(px-A[0]-dx*t,py-A[1]-dy*t)};
function cut(pts,cam_=camera){if(!D||D.k!=='shrine'||S.t-(D.cutT||-9)<.16)return 0;let L=0;for(let i=1;i<pts.length;i++)L+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);if(L<34)return 0;D.cutT=S.t;
 let hits=[];const foc=innerHeight/(2*Math.tan(cam_.fov*Math.PI/360));
 for(const e of foes){if(e.k.fixed&&e.kind!=='core'||dist(e)>26)continue;center(e,c);const z=c.distanceTo(cam_.position);c.project(cam_);if(c.z>1)continue;const x=(c.x+1)/2*innerWidth,y=(1-c.y)/2*innerHeight,r=Math.max(22,e.k.hit*foc/z*1.15);let m=1e9;for(let i=1;i<pts.length;i++)m=Math.min(m,seg(x,y,pts[i-1],pts[i]));if(m<r)hits.push({e,m,z})}
 const long=clamp((L/Math.min(innerWidth,innerHeight)-.3)/.8,0,1);if(!long&&hits.length>1)hits=[hits.sort((p,q)=>p.m-q.m)[0]];
 // сам разрез в воздухе
 const A=pts[0],B=pts[pts.length-1],z=hits.length?hits.reduce((s,h)=>s+h.z,0)/hits.length:8,W=p=>{const v=new V3(p[0]/innerWidth*2-1,1-p[1]/innerHeight*2,.5).unproject(cam_).sub(cam_.position).normalize();return v.multiplyScalar(z).add(cam_.position)},wa=W(A),wb=W(B),len=wa.distanceTo(wb)*1.25+.4,g=new THREE.Group();
 for(const[h,col,o]of[[.34,0x140000,.95],[.2,0xff3018,.9],[.07,0xffffff,1]]){const m=new THREE.Mesh(slashG,clear(col,o));m.scale.set(len,h,1);m.renderOrder=5;m.position.z=.02*(1-h);g.add(m)}g.position.copy(wa).lerp(wb,.5);g.quaternion.copy(cam_.quaternion);g.rotateZ(Math.atan2(A[1]-B[1],B[0]-A[0]));scene.add(g);slashes.push({g,t:.3});
 const dmg=(long?lerp(66,36,long):88)*pow();for(const{e}of hits){const q=center(e,new V3);slash(q,2,0xff3020);burst(q,8,0x8a0410,6,.1);e.stun=Math.max(e.stun||0,e.k.big?.1:.4);damage(e,dmg,{melee:'katana'})}
 SFX.slash();if(hits.length){SFX.flesh();S.stop=.05;S.shake=Math.max(S.shake,.3);buzz(30)}return hits.length}
function link(x,y,x2,y2,cam_=camera){const A=pickFoe(x,y,cam_),B=pickFoe(x2,y2,cam_,A);if(!A||!B||A.k.big||A.k.fixed)return false;A.tug=B;const p=center(A,new V3),q=center(B,new V3);bolt(p,q,boltRed,.05,.4,.1);shock(q,0xffd24a,2.4,.3);SFX.zap();buzz(30);num(q.setY(q.y+.7),'Взять!','crit');return true}
function pickFoe(x,y,cam_=camera,skip){let best=null,m=70;for(const e of foes){if(e===skip||e.k.fixed)continue;center(e,c).project(cam_);if(c.z>1)continue;const q=Math.hypot((c.x+1)/2*innerWidth-x,(1-c.y)/2*innerHeight-y);if(q<m){m=q;best=e}}return best}

// ---- жесты: быстрый росчерк — действие, медленное движение — камера, касание — выбор ----
let G=null,T=null;const free_=()=>D&&S.mode==='play'&&!S.pick&&!S.fin&&!S.clash&&!memo&&!S.back&&!(typeof editing!=='undefined'&&editing);
const halt=v=>{v.stopPropagation();if(v.cancelable)v.preventDefault()};
addEventListener('pointerdown',v=>{if(!free_()||v.target!==$('c'))return;const x=v.clientX,y=v.clientY;
 if(v.pointerType==='mouse'){if(D.k==='mirror')pickMirror(innerWidth/2,innerHeight/2);return}
 if(D.k==='mirror'||D.k==='shadows'){T={id:v.pointerId,x,y,t:performance.now()};return}
 if(D.k!=='shrine'&&D.k!=='puppet'||G)return;const e=pickFoe(x,y);if(x<innerWidth*.45&&!(e&&y<innerHeight*.62))return;
 halt(v);camera.updateMatrixWorld();G={id:v.pointerId,pts:[[x,y]],t:performance.now(),mode:null,cam:camera.clone(),e}},true);
addEventListener('pointermove',v=>{if(!G||v.pointerId!==G.id)return;halt(v);const x=v.clientX,y=v.clientY,l=G.pts[G.pts.length-1],dt=performance.now()-G.t;S.lookT=0;
 if(!G.mode){if(Math.hypot(x-G.pts[0][0],y-G.pts[0][1])>22&&dt<190)G.mode=D?.k==='puppet'&&!G.e?'look':'cut';else if(dt>=190)G.mode='look'}
 if(G.mode==='look'){turn(x-l[0],y-l[1]);G.pts=[[x,y]];return}G.pts.push([x,y]);if(G.mode==='cut')draw(G.pts,D?LIST[D.k].c:'#fff')},true);
const lift=v=>{if(T&&T.id===v.pointerId){const q=T;T=null;if(v.type==='pointerup'&&free_()&&performance.now()-q.t<280&&Math.hypot(v.clientX-q.x,v.clientY-q.y)<16){if(D.k==='mirror')pickMirror(q.x,q.y);else if(D.k==='shadows'){const e=SHADOWS.under(q.x,q.y);if(e&&S.order?.e!==e)SHADOWS.order(e)}}}
 if(!G||G.id!==v.pointerId)return;halt(v);const q=G;G=null;draw(null);if(v.type!=='pointerup'||q.mode!=='cut'||!free_())return;const A=q.pts[0],B=q.pts[q.pts.length-1];if(D.k==='shrine')cut(q.pts,q.cam);else if(D.k==='puppet')link(A[0],A[1],B[0],B[1],q.cam)};
addEventListener('pointerup',lift,true);addEventListener('pointercancel',lift,true);
addEventListener('keydown',v=>{if(v.code!=='KeyC'||!free_()||v.repeat)return;const w=innerWidth,h=innerHeight;if(D.k==='shrine')cut([[w*.2,h*rnd(.52,.44)],[w*.8,h*rnd(.52,.44)]]);else if(D.k==='puppet'){const l=inR(20).filter(e=>!e.star&&!e.k.big).sort((p,q)=>dist(p)-dist(q));if(l[1]){l[0].tug=l[1];SFX.zap()}}});

// ---- воспоминание при первом открытии ----
const TALE={
 stop:['Часы в Белой комнате стояли.','«Считайте вдохи, семнадцатый», — говорил голос за стеклом. С ним время шло быстрее.'],
 blood:['Каждое утро у меня брали кровь.','Она всегда грела пробирку в ладонях. Думала, что я не вижу.'],
 puppet:['Ночью она принесла куклу своего сына.','Дёргала за нитку, и кукла махала мне через стекло. Я впервые засмеялся.'],
 mirror:['Стекло было зеркальным: я видел только себя.','А она всё это время стояла с другой стороны и прижимала к нему руку.'],
 shrine:['Она одна спорила с Зарубиным.','«Он не образец. Он человек». Утром её убрали из смены.'],
 shadows:['Свет гасили в десять, и из углов выходили звери.','«Не бойтесь, — шептал динамик. — Они ваши. Дайте им имена».'],
 future:['В последнюю ночь дверь осталась открытой.','Через годы я услышу этот голос по рации. Вера. Она и тогда знала, что я дойду.']};
const MOT={stop:'<circle cx="215" cy="92" r="50"/><path d="M215 92V56M215 92l22 14"/>',blood:'<path d="M0 214q25-22 50 0t50 0 50 0 50 0 50 0 50 0M0 236q25-22 50 0t50 0 50 0 50 0 50 0 50 0"/><path d="M216 60v66a14 14 0 0 0 28 0V60zM216 98h28"/>',puppet:'<path d="M190 22h70M200 22v70M225 22v44M250 22v70"/><circle cx="225" cy="80" r="13"/><path d="M225 93v42M200 92l25 14 25-14M225 135l-14 32M225 135l14 32"/>',mirror:'<rect x="152" y="24" width="118" height="196"/><path d="M168 96l44-52M176 128l70-84"/>',shrine:'<path d="M162 60h112M174 84h88M186 60v150M250 60v150M150 190L286 34"/>',shadows:'<path d="M178 196l8-62-16-34 30 14 18-10 18 10 30-14-16 34 8 62z"/><path d="M204 138l10 5M232 138l-10 5"/>',future:'<path d="M150 104q68-72 136 0-68 72-136 0z"/><circle cx="218" cy="104" r="24"/><path d="M218 104V88M218 104l10 7"/>'};
const VERA='<path class="v" d="M84 60c-20 0-32 15-31 34 0 13 5 22 12 28l-3 12c-26 7-38 22-42 50L8 260h152l-13-76c-4-28-16-43-42-50l-3-12c8-6 13-16 13-28 0-19-12-34-31-34zM76 62a17 15 0 1 1 18-1z"/>';
const ov=document.createElement('div');ov.id='memo';ov.hidden=true;document.body.append(ov);
function shut(){if(!memo)return;memo=null;ov.hidden=true;if(D)say(HINT[D.k],2600)}
function remember(k){meta.mem??={};if(meta.mem[k]||!TALE[k])return false;meta.mem[k]=1;save();memo={t:0};input.x=input.y=0;input.fire=false;touches.clear();stickHome();
 ov.style.setProperty('--c',LIST[k].c);ov.innerHTML=`<svg viewBox="0 0 300 260">${VERA}<g>${MOT[k]}</g></svg><p>${TALE[k][0]}</p><p>${TALE[k][1]}</p><small>Коснитесь, чтобы продолжить</small>`;ov.hidden=false;return true}
ov.addEventListener('pointerdown',v=>{v.preventDefault();v.stopPropagation();if(memo?.t>.7)shut()});
const modePrev=setMode;setMode=function(m){if(m!=='play'&&memo)shut();if(m!=='play')badge.hidden=true;modePrev(m)};

// ---- ход территории ----
function begin(k){D={k,t:0,kills:0,last:0,stage:1,hits:0,hung:new Map,pack:2,c:new V3(pos.x,0,pos.z)};DOMAIN.now=D;deco.position.copy(D.c);deco.visible=true;if(!remember(k))D.hint=1.5;S.order=S.order||null;D.ord=S.order;document.body.classList.toggle('future',k==='future')}
function finish(){if(!D)return;unriddle();unstring();dropShots();sea.visible=false;deco.visible=false;while(deco.children.length)deco.remove(deco.children[0]);D=DOMAIN.now=null;finK=1;G=T=null;draw(null);badge.hidden=true;document.body.classList.remove('future')}
const RUN={blood,puppet,mirror,shadows};
const updPrev=update;update=function(dt){if(memo){if((memo.t+=dt)>9)shut();return}
 if(D&&S.domain>0&&S.domain<=dt+.001&&!S.pick)release();
 updPrev(dt);if(S.mode!=='play'||S.pick)return;const on=!!DOMAIN.active()&&!(S.castT>0),k=S.domain>0?'stop':S.dom2?.k;
 if(D&&(!on||D.k!==k))finish();if(on&&!D&&SHAPE[k])begin(k);if(!D||memo){paint();return}
 D.t+=dt;if(D.hint&&(D.hint-=dt)<=0){D.hint=0;say(HINT[D.k],2600)}if(!S.clash)RUN[D.k]?.(dt);paint();
 for(const g of deco.children){const u=g.userData;if(u.t>1.2)continue;u.t+=dt;g.position.y=-7+7*sm01(clamp((u.t-u.at)/.6,0,1))}};
const clearPrev=resetCombat;resetCombat=function(){memo=null;ov.hidden=true;finish();clearPrev()};
DOMAIN.play={boost,get D(){return D},cut,link,pickMirror,riddle,up,basic,clear,dist,pow,ghost,get memo(){return memo}};
})();
