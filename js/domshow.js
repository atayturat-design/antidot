// Территории как событие: заставка раскрытия, управление пальцем, сила и кинематографичный финал.
(()=>{
const V=(x=0,y=0,z=0)=>new V3(x,y,z),TAU=Math.PI*2;
const basic=(color,o={})=>new THREE.MeshBasicMaterial({color,fog:false,...o}),clear=(color,op,o={})=>basic(color,{transparent:true,opacity:op,depthWrite:false,side:THREE.DoubleSide,...o});
const {LIST,MODE,op}=DOMAIN,{SC,mesh,view,thud,P,F,root}=op;
const kindNow=()=>S.domain>0?'stop':S.dom2?.k;
const mid=e=>center(e,V());
const alive=(r=20)=>foes.filter(e=>!e.k.fixed&&Math.hypot(e.m.g.position.x-pos.x,e.m.g.position.z-pos.z)<r&&!DOMAIN.hid?.(e));

const style=document.createElement('style');style.textContent=`
#dbanner{position:fixed;left:-5%;right:-5%;top:58%;z-index:12;pointer-events:none;padding:10px 0;text-align:center;transform:skewY(-4deg);background:linear-gradient(90deg,#0000,#050102ee 18%,#050102ee 82%,#0000);border-top:2px solid var(--c);border-bottom:2px solid var(--c);animation:dban 2.5s both}
#dbanner small{display:block;font-size:12px;letter-spacing:.45em;text-transform:uppercase;color:var(--c)}#dbanner b{display:block;font-size:clamp(24px,7vw,42px);font-style:italic;text-transform:uppercase;text-shadow:0 0 18px var(--c),0 4px 0 #000}
@keyframes dban{0%{opacity:0;translate:-60% 0}14%{opacity:1;translate:0 0}82%{opacity:1;translate:3% 0}100%{opacity:0;translate:50% 0}}
.dbars{position:fixed;left:0;right:0;height:11vh;background:#000;z-index:11;pointer-events:none;transition:transform .25s}
#dbt{top:0;transform:translateY(-101%)}#dbb{bottom:0;transform:translateY(101%)}body.dcine #dbt,body.dcine #dbb{transform:none}
body.dcine #hud{opacity:0;pointer-events:none}
#dpower{position:absolute;left:50%;top:calc(116px + env(safe-area-inset-top,0px));translate:-50% 0;pointer-events:none;text-align:center;font-weight:800;font-style:italic;color:var(--c);text-shadow:0 2px 6px #000;white-space:nowrap}
#dpower b{font-size:34px;margin-right:8px}#dpower span{font-size:13px;color:#fff}
#dtaps{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.dtap{position:absolute;left:0;top:0;width:66px;height:66px;margin:-33px;border-radius:50%;border:2px solid var(--c);background:radial-gradient(circle,#0000 35%,#000a);color:#fff;font-size:11px;font-weight:800;pointer-events:auto;padding:0;text-shadow:0 1px 3px #000;animation:dpulse .9s ease-in-out infinite}
@keyframes dpulse{50%{box-shadow:0 0 16px var(--c),inset 0 0 12px var(--c)}}
#dbeat{position:absolute;left:50%;top:56%;width:104px;height:104px;margin:-52px;border-radius:50%;border:3px solid var(--c);background:#1a0a02cc;color:#fff;font-size:22px;font-weight:800;font-style:italic;padding:0}
#dbeat i{position:absolute;inset:-3px;border-radius:50%;border:3px solid #fff;pointer-events:none}
#dbeat.hot{background:var(--c);color:#160800}
#dtip{position:absolute;left:50%;top:calc(158px + env(safe-area-inset-top,0px));translate:-50% 0;font-size:12px;font-weight:800;color:#fff;text-shadow:0 1px 4px #000;pointer-events:none;white-space:nowrap}
#dslash{position:fixed;inset:0;z-index:8;pointer-events:none;width:100%;height:100%}`;
document.head.append(style);
const el=(tag,id,par=document.body,html='')=>{const e=document.createElement(tag);if(id)e.id=id;e.innerHTML=html;par.append(e);return e};
el('div','dbt').className='dbars';el('div','dbb').className='dbars';
const power=el('div','dpower',$('hud'),'<b></b><span></span>'),taps=el('div','dtaps',$('hud')),tip=el('div','dtip',$('hud'));
const beatB=el('button','dbeat',$('hud'),'<i></i>БЕЙ');
power.hidden=beatB.hidden=tip.hidden=true;

// ================= заставка раскрытия =================
let banner=null;
function show(title,sub,color){banner?.remove();banner=el('div','dbanner',document.body,'<small></small><b></b>');banner.style.setProperty('--c',color);banner.children[0].textContent=sub;banner.children[1].textContent=title;const b=banner;setTimeout(()=>b.remove(),2600)}
const shake=v=>{S.shake=Math.max(S.shake,v)};
// свои сцены раскрытия для пяти героев
const slab=(w,h,d,m)=>{const q=mesh(cube,m);q.scale.set(w,h,d);return q};
SC.h_echo={init(o){o.s=Array.from({length:18},(_,i)=>{const q=slab(.9,rnd(4.5,2.2),.06,clear(i%3?0x3ad6c8:0xd0fff8,.45)),a=i/18*TAU,r=i%2?6:8.5;q.position.set(Math.sin(a)*r,-4,Math.cos(a)*r);q.rotation.y=a;q.userData={a,r,d:i*.022};return q});o.core=mesh(new THREE.IcosahedronGeometry(1.1,0),basic(0xd0fff8,{wireframe:true}));o.core.position.y=6},
 tick(o,u){for(const q of o.s){const d=q.userData,k=sm01(clamp((u-d.d)*2.6,0,1)),a=d.a+u*u*3;q.position.set(Math.sin(a)*d.r,-4+k*6.4,Math.cos(a)*d.r);q.rotation.y=a+u*5}o.core.rotation.x=u*7;o.core.rotation.y=u*9;o.core.scale.setScalar(sm01(u*2));if(u>.6&&!o.boom){o.boom=1;thud(P(0,.15,0),0x3ad6c8,16);SFX.glass();shake(.8)}},
 cam(u){view(u*4.4,7.4-u*1.6,.6+u*3,1.4+u*1.2,64,.16*(1-u))}};
SC.h_kastet={init(o){const gold=basic(0xffa22a),dark=basic(0x140a02);o.posts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z],i)=>{const g=slab(.5,3.6,.5,dark),c=slab(.62,.3,.62,gold);g.position.set(x*5,30,z*5);c.position.set(x*5,32,z*5);return{g,c,at:i*.13}});
  o.ropes=[1,1.7,2.4].flatMap(y=>[0,1,2,3].map(i=>{const q=slab(10,.09,.09,gold),a=i*TAU/4;q.position.set(Math.sin(a)*5,y,Math.cos(a)*5);q.rotation.y=a;q.visible=false;return q}))},
 tick(o,u){for(const p of o.posts){const k=clamp((u-p.at)/.16,0,1);p.g.position.y=30-k*k*28.2;p.c.position.y=p.g.position.y+1.9;if(k>=1&&!p.in){p.in=1;thud(P(p.g.position.x,.15,p.g.position.z),0xffa22a,5);SFX.boom();shake(.9)}}
  o.ropes.forEach((r,i)=>{r.visible=u>.6+i*.012;r.scale.x=10*sm01((u-.6-i*.012)*6)});if(u>.78&&!o.gong){o.gong=1;SFX.gong();thud(P(0,.15,0),0xffd080,18)}},
 cam(u){view(.7-u*1.1,9-u*4,3.6-u*2.8,1.6,62-u*8,-.1*Math.sin(u*9)*(1-u))}};
SC.h_vozhak={init(o){const[f,g]=F(),dark=basic(0x020604),eye=basic(0x8aff9a);const ball=(x,y,z,sx,sy,sz,m=dark)=>{const q=mesh(new THREE.SphereGeometry(1,16,12),m);q.position.set(x,y,z);q.scale.set(sx,sy,sz);return q};
  o.pairs=Array.from({length:14},(_,i)=>{const a=i/14*TAU+rnd(.2),r=rnd(10,6),y=rnd(2.2,.5);return[-1,1].map(s=>{const q=ball(Math.sin(a)*r+Math.cos(a)*s*.16,y,Math.cos(a)*r-Math.sin(a)*s*.16,.09,.001,.09,eye);q.userData.at=.08+i*.035;return q})}).flat();
  o.head=new THREE.Group();root.add(o.head);const H=(geo,x,y,z,sx,sy,sz,m=dark)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);q.scale.set(sx,sy,sz);o.head.add(q)};const s=new THREE.SphereGeometry(1,18,14),c=new THREE.ConeGeometry(1,1,6);
  H(s,0,0,0,3,2.8,2.2);H(s,0,-1,2,1.4,1.1,1.5);for(const k of[-1,1]){H(c,k*2.2,2.9,0,.8,2,.8);H(s,k*1.1,.5,2,.34,.17,.2,eye);for(let i=0;i<3;i++)H(c,k*(.3+i*.34),-1.75,3.1-i*.3,.13,-.6,.13,basic(0xe0ffe0))}o.head.position.set(-f*11,-7,-g*11);o.head.rotation.y=S.cast0},
 tick(o,u){for(const q of o.pairs)q.scale.y=.07*sm01((u-q.userData.at)*9);o.head.position.y=-7+sm01((u-.4)/.4)*11.5;if(u>.45&&!o.gr){o.gr=1;SFX.growl();shake(.7)}if(u>.8&&!o.boom){o.boom=1;thud(P(0,.15,0),0x5adc6a,20);SFX.growl();SFX.boom();shake(1.3)}},
 cam(u){view(.34-u*.34,5.6+u*2.4,.5+u*.2,1.4+sm01((u-.4)*2)*2.4,60+u*12)}};
SC.h_shtil={init(o){o.moon=mesh(new THREE.CircleGeometry(4.5,48),basic(0xeaf6ff));const[f,g]=F();o.moon.position.set(-f*16,-5,-g*16);o.moon.rotation.y=S.cast0;
  o.drop=mesh(new THREE.SphereGeometry(.22,12,10),basic(0xc8e8ff));o.drop.scale.y=2.2;o.drop.position.set(-f*2.4,14,-g*2.4);
  o.rings=Array.from({length:7},()=>{const q=mesh(new THREE.TorusGeometry(1,.012,6,80).rotateX(Math.PI/2),basic(0x8ac8ff));q.visible=false;return q});o.pool=mesh(new THREE.CircleGeometry(1,64).rotateX(-Math.PI/2),clear(0x0a2a58,.85));o.pool.position.y=.08},
 tick(o,u){const k=clamp(u/.42,0,1),[f,g]=F();o.drop.position.y=14-k*k*14;o.drop.visible=k<1;if(k>=1&&!o.boom){o.boom=1;thud(P(-f*2.4,.15,-g*2.4),0x8ac8ff,8);SFX.glass();buzz(40)}
  const w=clamp((u-.42)/.58,0,1);o.pool.visible=w>0;o.pool.position.set(-f*2.4,.08,-g*2.4);o.pool.scale.setScalar(.1+sm01(w)*16);o.rings.forEach((q,i)=>{const p=w*1.6-i*.12;q.visible=p>0;q.position.set(-f*2.4,.12,-g*2.4);q.scale.setScalar(Math.max(.01,p*13))});o.moon.position.y=-5+sm01((u-.45)/.55)*12;if(u>.8&&!o.gong){o.gong=1;SFX.gong()}},
 cam(u){view(-.3+u*.3,6.5+u*2.5,2.6-u*1.4,.8+sm01((u-.4)*2)*2.2,58)}};
SC.h_zhnec={init(o){const[f,g]=F(),steel=basic(0xf0d8d8),dark=basic(0x120204);o.sc=new THREE.Group();root.add(o.sc);const sh=new THREE.Mesh(cube,dark);sh.scale.set(.32,13,.32);o.sc.add(sh);
  const blade=new THREE.Mesh(new THREE.RingGeometry(4.2,5.6,40,1,.15,1.9),clear(0xf0d8d8,1));blade.position.set(-4.6,1.6,0);o.sc.add(blade);const edge=new THREE.Mesh(new THREE.TorusGeometry(4.2,.07,6,40,1.9),basic(0xff2040));edge.rotation.z=.15;edge.position.copy(blade.position);o.sc.add(edge);o.sc.position.set(-f*7,5.5,-g*7);o.sc.rotation.y=S.cast0;
  o.wheat=Array.from({length:150},()=>{const a=rnd(TAU),r=rnd(13,2),q=slab(.035,rnd(1.3,.6),.035,basic(Math.random()<.2?0xc02030:0x4a0a12));q.position.set(Math.sin(a)*r,-1.2,Math.cos(a)*r);q.rotation.z=rnd(.3,-.3);q.userData.d=r/26;return q})},
 tick(o,u){for(const q of o.wheat)q.position.y=-1.2+sm01((u-q.userData.d)*3.4)*1.6;const k=sm01((u-.5)/.17);o.sc.rotation.z=1.15-k*2.3;o.sc.visible=u>.12;
  if(u>.62&&!o.boom){o.boom=1;thud(P(0,.2,0),0xff2040,22);SFX.slash();SFX.boom();shake(1.4);DOMAIN.slash(V(pos.x,2.6,pos.z),16,0xff2040)}},
 cam(u){view(.5-u*.62,7.6-u*2,.45+u*1.3,2.5-u*.9,66,.14*(1-u))}};

// ================= сила территории =================
let K=null,cine=null,score=0,shown='';
const RANK=[[1800,'S'],[1100,'A'],[600,'B'],[250,'C'],[0,'D']];
const rank=()=>RANK.find(r=>score>=r[0])[1];
const dmgPrev=damage;damage=function(e,d,o={}){const was=e.hp;dmgPrev(e,d,o);if(K&&!cine&&was>0&&e.hp<was)score+=Math.min(was,was-e.hp)};

// ================= управление пальцем =================
const targets=new Map();
function tap(key,label,color,fn){let q=targets.get(key);if(!q){const b=el('button','',taps,label);b.className='dtap';b.style.setProperty('--c',color);q={b,x:0,y:0};b.addEventListener('pointerdown',v=>{v.preventDefault();v.stopPropagation();if(!editing&&S.mode==='play'&&!cine){buzz(20);q.fn(q)}});targets.set(key,q)}q.fn=fn;q.seen=true;if(q.b.textContent!==label)q.b.textContent=label;return q}
const untap=key=>{const q=targets.get(key);if(q){q.b.remove();targets.delete(key)}};
const clearTaps=()=>{for(const k of[...targets.keys()])untap(k)};
const screenOf=p=>{const v=p.clone().project(camera);return v.z>1?null:[(v.x*.5+.5)*innerWidth,(.5-v.y*.5)*innerHeight]};
const place=(q,x,y)=>{q.x=x;q.y=y;q.b.style.transform=`translate(${x}px,${y}px)`};
// кружки не налезают друг на друга: занятое место пропускается
let taken=[];
const follow=(q,e)=>{const s=screenOf(mid(e));q.b.hidden=!s||s[0]<30||s[0]>innerWidth-30||s[1]<130||s[1]>innerHeight*.66||taken.some(t=>Math.hypot(t[0]-s[0],t[1]-s[1])<62);if(!q.b.hidden)taken.push(s);if(s)place(q,...s)};
const ids=new WeakMap();let nid=0;const idOf=e=>{if(!ids.has(e))ids.set(e,++nid);return ids.get(e)};
let gap=0;
const TOUCH={
 h_echo:{tip:'Ловите голоса пальцем',start(){gap=0},tick(dt){const M=HERO_KITS.MOVE;if((gap-=dt)<0&&targets.size<3){gap=.9;const keys=Object.keys(M),k=keys[Math.floor(Math.random()*keys.length)],key='v'+(++nid);
    const q=tap(key,M[k].n,'#3ad6c8',()=>{M[k].go(1.1);score+=40;untap(key)});place(q,rnd(innerWidth*.72,innerWidth*.24),rnd(innerHeight*.56,innerHeight*.36));q.life=3}
   for(const[k,q]of targets){q.seen=true;if((q.life-=dt)<0)untap(k)}}},
 h_kastet:{tip:'Жмите «БЕЙ», когда кольцо сойдётся',start(){this.t=0;this.n=0;this.done=false},tick(dt){const per=Math.max(.55,.95-this.n*.03);this.t+=dt;if(this.t>per+.16){this.t=0;if(!this.done)this.n=0;this.done=false}
   const k=clamp(1-this.t/per,0,1),hot=Math.abs(this.t-per)<.17||this.t>per-.17;beatB.hidden=false;beatB.firstChild.style.transform=`scale(${1+k*.9})`;beatB.classList.toggle('hot',hot&&!this.done);this.hot=hot},
   hit(){if(this.done)return;this.done=true;if(!this.hot){this.n=0;say('Рано!',500);return}this.n++;const e=alive(9)[0];say('Точно ×'+this.n,600);buzz(40);S.shake=Math.max(S.shake,.5);S.stop=.05;
    if(e){const c=mid(e);bolt(V(pos.x,1.3,pos.z),c,boltRed,.16,.18,.25);shock(c,0xffffff,4,.25);burst(c,22,0xffa22a,9,.12);SFX.boom();damage(e,Math.min(130,40+this.n*14),{black:true});for(const o of alive(12))if(o!==e&&o.m.g.position.distanceTo(e.m.g.position)<3)damage(o,24)}}},
 h_vozhak:{tip:'Коснитесь врага — стая бросится на него',start(){this.cd=0;this.n=0},tick(dt){this.cd-=dt;for(const e of alive(20).slice(0,6)){const q=tap(idOf(e),'ВЗЯТЬ','#5adc6a',()=>this.go(e));follow(q,e)}},
   go(e){if(this.cd>0||!foes.includes(e))return;this.cd=.45;const c=mid(e);for(let i=0;i<4;i++){const a=i*TAU/4+rnd(1);bolt(V(c.x+Math.sin(a)*5,.4,c.z+Math.cos(a)*5),c,boltBlue,.13,.25,.2)}burst(c,26,0x5adc6a,7,.12);SFX.growl();SFX.flesh();e.stun=Math.max(e.stun||0,1.5);damage(e,62,{black:true});if(++this.n%4===0){HERO_KITS.ravens(3,.6);say('Стая растёт',700)}}},
 h_shtil:{tip:'Вяжите узлы на застывших — взорвутся все разом',start(){this.knots=new Map},tick(){for(const e of alive(22).slice(0,7)){const n=this.knots.get(e)||0,q=tap(idOf(e),n?'×'+n:'УЗЕЛ','#4aa8ff',()=>{const m=this.knots.get(e)||0;if(m>=5||!foes.includes(e))return;this.knots.set(e,m+1);score+=25;burst(mid(e),8,0x4aa8ff,3,.08);SFX.click()});follow(q,e)}},
   release(){if(!this.knots?.size)return;for(const[e,n]of this.knots)if(foes.includes(e)){const c=mid(e);shock(c,0x4aa8ff,1.5+n,.35);burst(c,8+n*5,0xc8e8ff,8,.1);damage(e,n*38,{black:true})}this.knots.clear();SFX.glass();S.shake=1;say('Узлы затянуты',900)},end(){this.release()}},
 h_zhnec:{tip:'Проводите пальцем по экрану — режьте',start(){},tick(){}}};

beatB.addEventListener('pointerdown',v=>{v.preventDefault();v.stopPropagation();if(!editing&&K==='h_kastet'&&!cine)TOUCH.h_kastet.hit()});

// росчерк Жнеца
const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.id='dslash';svg.innerHTML='<line stroke="#ff2040" stroke-width="9" stroke-linecap="round"/><line stroke="#fff" stroke-width="3" stroke-linecap="round"/>';document.body.append(svg);svg.style.display='none';
let G=null;const draw=(a,b)=>{svg.style.display='';for(const l of svg.children){l.setAttribute('x1',a[0]);l.setAttribute('y1',a[1]);l.setAttribute('x2',b[0]);l.setAttribute('y2',b[1])}};
const mine=v=>K==='h_zhnec'&&!cine&&S.mode==='play'&&!editing&&v.target===$('c')&&v.clientX>innerWidth*.42&&v.pointerType!=='mouse';
addEventListener('pointerdown',v=>{if(!mine(v)||G)return;v.stopPropagation();v.preventDefault();G={id:v.pointerId,a:[v.clientX,v.clientY]}},true);
addEventListener('pointermove',v=>{if(!G||v.pointerId!==G.id)return;v.stopPropagation();draw(G.a,[v.clientX,v.clientY])},true);
const lift=v=>{if(!G||v.pointerId!==G.id)return;v.stopPropagation();const a=G.a,b=[v.clientX,v.clientY];G=null;svg.style.display='none';if(v.type==='pointerup'&&K==='h_zhnec'&&S.mode==='play')swipe(a,b)};
addEventListener('pointerup',lift,true);addEventListener('pointercancel',lift,true);
function swipe(a,b){const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);if(len<60)return;let n=0;camera.updateMatrixWorld();
 for(const e of alive(30)){const s=screenOf(mid(e));if(!s)continue;const t=clamp(((s[0]-a[0])*dx+(s[1]-a[1])*dy)/(len*len),0,1);if(Math.hypot(s[0]-a[0]-dx*t,s[1]-a[1]-dy*t)<70){const c=mid(e);DOMAIN.slash(c,4,0xffffff);DOMAIN.slash(c,3.4,0xe0304a);burst(c,14,0x8a0a10,7,.11);damage(e,e.hmark?90:62,{black:true});n++}}
 SFX.slash();if(n){S.stop=.04+n*.015;S.shake=Math.max(S.shake,.3+n*.1);buzz(30);if(n>2)say(`Одним махом: ${n}`,800)}}

// ================= кинематографичный финал =================
function finale(k,run){const L=LIST[k];cine={t:0,k,run,an:S.yaw+Math.PI};show(L.f,'Финал',L.c);document.body.classList.add('dcine');clearTaps();beatB.hidden=true;SFX.cast();buzz([30,50,30,50,30]);S.act={n:'cast',t:0,d:1.5}}
function release(){const q=cine;cine=null;document.body.classList.remove('dcine');const c=DOMAIN.hex(LIST[q.k].c),r=rank();q.run();
 const bonus=Math.min(130,30+score*.05);for(const e of alive(24)){burst(mid(e),10,c,8,.12);damage(e,bonus,{black:true})}
 if(K==='h_shtil')TOUCH.h_shtil.release();
 for(let i=0;i<3;i++)shock(V(pos.x,.12+i*.4,pos.z),i===1?0xffffff:c,20+i*9,.6+i*.15,true);S.stop=.18;S.shake=1.8;SFX.boom();SFX.gong();buzz([120,60,260]);
 const f=$('flash');f.style.transition='none';f.style.opacity=.75;f.offsetWidth;f.style.transition='opacity .6s';f.style.opacity=0;
 const coins_={S:120,A:70,B:40,C:20,D:5}[r];meta.coins+=coins_;say(`Ранг ${r} · +${coins_} монет`,2200)}
for(const k in MODE){const f=MODE[k].final;MODE[k].final=function(d){if(window.NO_CINE)return f.call(this,d);finale(k,()=>f.call(this,d))}}
const wakePrev=DOMAIN.wake;DOMAIN.wake=function(){if(window.NO_CINE)return wakePrev?.();finale('stop',()=>wakePrev?.())};

// ================= ход =================
function begin(k){K=k;score=0;shown='';TOUCH[k]?.start();power.style.setProperty('--c',LIST[k].c);power.hidden=false;const t=TOUCH[k];tip.hidden=!t;if(t){tip.textContent=t.tip;beatB.style.setProperty('--c',LIST[k].c)}}
function finish(){const k=K;K=null;TOUCH[k]?.end?.();clearTaps();beatB.hidden=power.hidden=tip.hidden=true;G=null;svg.style.display='none'}
const updPrev=update;update=function(dt){
 if(cine){if(S.mode!=='play')return;S.inv=Math.max(S.inv,.3);cine.t+=dt;if(Math.random()<dt*30){const a=rnd(TAU),r=rnd(7,3);burst(V(pos.x+Math.sin(a)*r,.2,pos.z+Math.cos(a)*r),2,DOMAIN.hex(LIST[cine.k].c),5,.1)}
  if(cine.t>.3&&!cine.ring){cine.ring=1;shock(V(pos.x,.12,pos.z),DOMAIN.hex(LIST[cine.k].c),14,1,true)}hero.g.rotation.y=S.face;heroAnim(hero,dt,0,false);if(cine.t>=1.5)release();return}
 updPrev(dt);if(S.mode!=='play')return;
 const c=S.castT>0&&!S.clash;
 const k=!c&&!S.clash&&DOMAIN.active()?kindNow():null;if(K&&K!==k)finish();if(k&&!K)begin(k);if(!K)return;
 taken=[];for(const[key,q]of targets)if(K!=='h_echo'&&!foes.some(e=>ids.get(e)===key))untap(key);TOUCH[K]?.tick(dt);
 const t=`${rank()}|${Math.round(score)}`;if(t!==shown){shown=t;power.children[0].textContent=rank();power.children[1].textContent='сила '+Math.round(score)}
 // финал сам сработает перед самым концом, если его не нажали
 const fb=$('dfinal'),left=K==='stop'?S.domain:(LIST[K].len||DOMAIN.LEN)-S.dom2.t;if(left<.9&&!fb.hidden&&!cine)fb.dispatchEvent(new PointerEvent('pointerdown'))};
const camPrev=cam;cam=function(dt){camPrev(dt);if(!cine||S.mode!=='play')return;const u=clamp(cine.t/1.5,0,1),an=cine.an+u*2.4,r=3+u*u*6.5;
 camera.position.set(pos.x+Math.sin(an)*r,pos.y+.55+u*u*4,pos.z+Math.cos(an)*r);camera.lookAt(pos.x,pos.y+1.3,pos.z);const f=46+u*26;if(Math.abs(camera.fov-f)>.2){camera.fov=f;camera.updateProjectionMatrix()}
 if(u>.7){camera.position.x+=rnd(.08,-.08);camera.position.y+=rnd(.08,-.08)}dome.position.copy(camera.position)};
const clearPrev=resetCombat;resetCombat=function(){cine=null;document.body.classList.remove('dcine');finish();banner?.remove();clearPrev()};
const modePrev=setMode;setMode=function(m){modePrev(m);if(m!=='play'&&m!=='pause'&&m!=='count'){document.body.classList.remove('dcine');banner?.remove()}};
window.DOMSHOW={get cine(){return cine},get score(){return score},get K(){return K},TOUCH,swipe,targets};
})();
