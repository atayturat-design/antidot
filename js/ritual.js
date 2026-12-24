// Обряд территории: уровни, ветки, знак пальцем поверх боя, правила, купол из плит, свой мир, разрушения, ритм.
(()=>{
const V=(x=0,y=0,z=0)=>new V3(x,y,z),TAU=Math.PI*2;
const basic=(color,o={})=>new THREE.MeshBasicMaterial({color,fog:false,...o}),clear=(color,op,o={})=>basic(color,{transparent:true,opacity:op,depthWrite:false,side:THREE.DoubleSide,...o});
const {LIST}=DOMAIN,col=k=>DOMAIN.hex(LIST[k].c);
const BASELEN=Object.fromEntries(Object.entries(LIST).map(([k,v])=>[k,v.len]));

// ---------- правила: что получаете вы и что терпит враг ----------
const RULES={
 stop:{me:'патроны не кончаются',foe:'не может лечиться',ammo:1,noheal:1},
 blood:{me:'урон лечит вас',foe:'истекает кровью',leech:.025,dot:4},
 puppet:{me:'получаете меньше урона',foe:'получает урон ×1,2',armor:.75,vuln:1.2},
 mirror:{me:'получаете меньше урона',foe:'путается и идёт медленнее',armor:.65,slow:.75},
 shrine:{me:'способности быстрее',foe:'его режет без остановки',haste:1,dot:7},
 shadows:{me:'здоровье растёт',foe:'вязнет в тенях',regen:3,slow:.7},
 future:{me:'уклоняетесь от большей части урона',foe:'получает урон ×1,15',armor:.45,vuln:1.15},
 grave:{me:'патроны не кончаются',foe:'еле ползёт',ammo:1,slow:.5}};
const BRANCH={rush:{n:'Натиск',d:'урон +35%, но держится на 2 секунды меньше',dmg:1.35,len:-2},hold:{n:'Оплот',d:'урона вам вдвое меньше и на 3 секунды дольше',hurt:.5,len:3}};

const style=document.createElement('style');style.textContent=`
#rit{position:fixed;left:0;right:0;top:calc(46px + env(safe-area-inset-top,0px));z-index:13;display:flex;flex-direction:column;align-items:center;gap:5px;pointer-events:none}
body.signing #wtip,body.signing #dtip,body.signing #dpower,body.signing #drule{visibility:hidden}
#rit[hidden]{display:none}#rit p{margin:0;font-size:11px;font-weight:800;text-shadow:0 1px 4px #000;text-align:center}
#rit canvas{width:min(40vmin,170px);height:min(40vmin,170px);border-radius:50%;background:#0503057a;box-shadow:0 0 0 2px var(--c),0 0 22px var(--c);touch-action:none;pointer-events:auto}
#rit .row{display:flex;gap:8px;pointer-events:auto}
#rit button{padding:6px 14px;border:0;border-radius:18px;background:#120a10cc;box-shadow:inset 0 0 0 1px var(--c);color:#eee;font:inherit;font-size:12px;font-weight:800;text-transform:uppercase}
#rit button.sel{background:var(--c);color:#120006}
#rit .time{width:min(40vmin,170px);height:3px;background:#0008}#rit .time i{display:block;height:100%;background:var(--c);transform-origin:left}
#drule{position:absolute;left:14px;bottom:calc(170px + env(safe-area-inset-bottom));font-size:11px;line-height:1.45;pointer-events:none;text-shadow:0 1px 3px #000;max-width:210px}
body.in-dom #eslots,body.in-dom #vcmd{bottom:calc(78px + env(safe-area-inset-bottom,0px))}body.in-dom #vtame{bottom:calc(132px + env(safe-area-inset-bottom,0px))}
#drule b{color:#8aff9a}#drule i{font-style:normal;color:#ff8090}
#dshield{position:absolute;left:50%;translate:-50% 0;top:calc(96px + env(safe-area-inset-top,0px));width:150px;height:5px;background:#000a;pointer-events:none}
#dshield i{display:block;height:100%;background:#bfe8ff;transform-origin:left}`;document.head.append(style);
const el=(tag,id,par=document.body,html='')=>{const e=document.createElement(tag);e.id=id;e.innerHTML=html;par.append(e);return e};
const rit=el('div','rit'),ruleE=el('div','drule',$('hud')),shieldE=el('div','dshield',$('hud'),'<i></i>');rit.hidden=ruleE.hidden=shieldE.hidden=true;

// ---------- выбор ветки и знак ----------
let pend=null,draw=null;
const SIGNS={ // ломаные в квадрате -1..1
 tri:[[0,-.8],[.75,.6],[-.75,.6],[0,-.8]],square:[[-.65,-.65],[.65,-.65],[.65,.65],[-.65,.65],[-.65,-.65]],
 zed:[[-.7,-.65],[.7,-.65],[-.7,.65],[.7,.65]],vee:[[-.75,-.6],[0,.7],[.75,-.6]],
 hour:[[-.6,-.7],[.6,-.7],[-.6,.7],[.6,.7],[-.6,-.7]],bolt:[[.25,-.8],[-.4,.05],[.3,0],[-.25,.8]],
 ring:Array.from({length:25},(_,i)=>[Math.sin(i/24*TAU)*.7,-Math.cos(i/24*TAU)*.7]),
 wave:Array.from({length:25},(_,i)=>[-.8+i/15,Math.sin(i/24*TAU*1.5)*.4]),
 moon:Array.from({length:19},(_,i)=>{const a=.6+i/18*4.4;return[Math.cos(a)*.7,Math.sin(a)*.7]})};
const SIGN_OF={stop:'hour',blood:'wave',puppet:'zed',mirror:'square',shrine:'tri',shadows:'vee',future:'ring',grave:'moon'};
const samples=(pts,n=60)=>{const L=pts.slice(1).map((p,i)=>Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1])),sum=L.reduce((a,b)=>a+b,0);return Array.from({length:n},(_,j)=>{let d=j/(n-1)*sum,i=0;while(i<L.length-1&&d>L[i])d-=L[i++];const t=L[i]?Math.min(1,d/L[i]):0;return[pts[i][0]+(pts[i+1][0]-pts[i][0])*t,pts[i][1]+(pts[i+1][1]-pts[i][1])*t]})};
function accuracy(user,tpl){if(user.length<6)return 0;const dense=[];for(let i=1;i<user.length;i++){const a=user[i-1],b=user[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.05));for(let j=0;j<n;j++)dense.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n])}
 const near=(p,list)=>list.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<.19);const t=samples(tpl),cover=t.filter(p=>near(p,dense)).length/t.length,clean=dense.filter(p=>near(p,t)).length/dense.length;return cover*clean}
const TIME=6;
const BASE=k=>BASELEN[k]||DOMAIN.LEN;
function ritual(k,go){
 go();
 if(window.NO_PICK||window.NO_CINE)return;
 pend={k,branch:'hold',t:TIME};const tpl=SIGNS[SIGN_OF[k]],strokes=[];let cur=null;
 rit.style.setProperty('--c',LIST[k].c);rit.innerHTML='<p>Обведите знак — территория станет сильнее</p><canvas width="300" height="300"></canvas><div class="time"><i></i></div><div class="row"></div><p></p>';rit.hidden=true;
 const note=rit.lastChild;
 for(const[id,b]of Object.entries(BRANCH)){const e=document.createElement('button');e.textContent=b.n;e.dataset.b=id;e.onpointerdown=v=>{v.preventDefault();pick(id)};rit.querySelector('.row').append(e)}
 const pick=id=>{if(!pend)return;pend.branch=id;note.textContent=BRANCH[id].d;for(const e of rit.querySelectorAll('.row button'))e.classList.toggle('sel',e.dataset.b===id)};pend.pick=pick;pick('hold');
 const c=rit.querySelector('canvas'),x=c.getContext('2d'),to=p=>[150+p[0]*140,150+p[1]*140];
 const paint=()=>{x.clearRect(0,0,300,300);x.lineCap=x.lineJoin='round';const line=(pts,style,w)=>{x.strokeStyle=style;x.lineWidth=w;x.beginPath();pts.forEach((p,i)=>x[i?'lineTo':'moveTo'](...to(p)));x.stroke()};line(tpl,'#ffffff38',24);line(tpl,'#ffffffa0',3);
  x.fillStyle='#fff';x.beginPath();x.arc(...to(tpl[0]),10,0,TAU);x.fill();for(const s of strokes)line(s,LIST[k].c,11)};paint();
 const at=v=>{const r=c.getBoundingClientRect();return[((v.clientX-r.left)/r.width*300-150)/140,((v.clientY-r.top)/r.height*300-150)/140]};
 c.onpointerdown=v=>{v.preventDefault();cur=[at(v)];strokes.push(cur)};
 c.onpointermove=v=>{if(cur){cur.push(at(v));paint()}};
 c.onpointerup=c.onpointercancel=()=>{cur=null;if(accuracy(strokes.flat(),tpl)>.55||strokes.length>2)setTimeout(finishSign,30)};
 pend.score=()=>accuracy(strokes.flat(),tpl)}
let M=null;
// ветка и точность знака действуют с этого мгновения, даже если территория уже раскрыта
function apply(){if(!M||M.plain||K!==M.k)return;const d=BRANCH[M.branch].len+(M.perfect?3:0),k=K;if(k==='stop')S.domain=Math.max(3,S.domain+d);else LIST[k].len=BASE(k)+d;
 if(M.perfect){const f=$('flash');f.style.transition='none';f.style.opacity=.5;f.offsetWidth;f.style.transition='opacity .8s';f.style.opacity=0;shock(V(pos.x,.2,pos.z),0xffd860,44,1,true)}}
function finishSign(){const q=pend;if(!q)return;pend=null;rit.hidden=true;document.body.classList.remove('signing');const acc=Math.min(1,q.score()*1.15),perfect=acc>=.8;
 M={k:q.k,branch:q.branch,acc,perfect};say(perfect?`Знак ${Math.round(acc*100)}% — СОВЕРШЕННАЯ`:acc>.05?`Знак ${Math.round(acc*100)}%`:BRANCH[q.branch].n,1600);if(perfect){SFX.gong();buzz([60,40,60,40,160])}apply()}
DOMAIN.ritual=ritual;

// ---------- малая территория: половина шкалы, без купола ----------
let small=null;
const smallM=clear(0xffffff,.28),smallR=clear(0xffffff,.9);const smallG=new THREE.Group();smallG.visible=false;scene.add(smallG);
{const d=new THREE.Mesh(new THREE.CircleGeometry(7,48).rotateX(-Math.PI/2),smallM);d.position.y=.09;const r=new THREE.Mesh(new THREE.TorusGeometry(7,.08,6,64).rotateX(Math.PI/2),smallR);r.position.y=.14;smallG.add(d,r)}
function castSmall(k){S.meter-=50;small={k,t:7,hit:0};smallM.color.setHex(col(k));smallR.color.setHex(col(k));smallG.visible=true;shock(V(pos.x,.12,pos.z),col(k),14,.6,true);SFX.gong();say(`Малая территория «${LIST[k].n}»`,1600);buzz([40,30,80]);S.inv=Math.max(S.inv,.8)}
const useBase=useAb;useAb=function(id){
 if(id==='domain'&&S.mode==='play'&&!small&&!DOMAIN.active()&&!(S.tired>0)&&!S.clash&&!S.fin&&!(S.castT>0)&&S.meter>=50&&S.meter<100){
  const k=meta.dom?.[S.kind]?S.kind:Object.keys(RULES).find(q=>meta.dom?.[q]);
  if(k&&meta.dom?.[k]){audio();castSmall(k);return}}
 useBase(id)};

// ---------- действующее правило ----------
const cur=()=>small?{r:RULES[small.k],small:true}:K?{r:RULES[K],small:false}:null;
let K=null,shield=100,arena=null,music=null,beatT=0,beat=0,halfDone=false;
const dmgPrev=damage;damage=function(e,d,o={}){const c=cur(),was=e.hp;
 if(c&&!o.summon&&(!c.small||Math.hypot(e.m.g.position.x-pos.x,e.m.g.position.z-pos.z)<7.5)){if(c.r.vuln)d*=c.r.vuln;if(K&&M){d*=BRANCH[M.branch].dmg||1;if(M.perfect)d*=1.25}}
 dmgPrev(e,d,o);const dealt=Math.max(0,was-Math.max(0,e.hp));if(c?.r.leech&&dealt>0&&S.hp>0)heal(Math.min(3,dealt*c.r.leech))};
const hurtPrev=hurt;hurt=function(d){const c=cur();if(c?.r.armor)d*=c.r.armor;if(K&&M&&BRANCH[M.branch].hurt)d*=BRANCH[M.branch].hurt;hurtPrev(d)};

// ---------- купол из плит ----------
const tiles=new THREE.Group();tiles.visible=false;scene.add(tiles);const tileM=clear(0xffffff,.8),tileG=new THREE.CircleGeometry(2.7,6);
const TL=Array.from({length:110},(_,i)=>{const y=1-(i+.5)/110,r=Math.sqrt(1-y*y),a=i*2.39996,m=new THREE.Mesh(tileG,tileM);m.userData={n:V(Math.cos(a)*r,y,Math.sin(a)*r),d:y*.55+rnd(.12)};tiles.add(m);return m});
let tileT=9;
function buildDome(k){if(LIST[k].open||document.body.classList.contains('lite'))return;tileM.color.setHex(col(k));tiles.position.set(pos.x,0,pos.z);tiles.visible=true;tileT=0;SFX.block()}
function tileTick(dt){if(tileT>2.4){tiles.visible=false;return}tileT+=dt;for(const m of TL){const u=m.userData,q=sm01(clamp((tileT-u.d)/.45,0,1)),R=21.5+(1-q)*26;m.position.copy(u.n).multiplyScalar(R);m.lookAt(tiles.position.x,0,tiles.position.z);m.scale.setScalar(.2+q*.8);m.visible=q>0}tileM.opacity=.85*clamp((2.4-tileT)/.8,0,1)}

// ---------- свой мир ----------
function box(g,m,x,y,z,sx,sy,sz,rz=0,ry=0){const q=new THREE.Mesh(cube,m);q.position.set(x,y,z);q.scale.set(sx,sy,sz);q.rotation.set(0,ry,rz);g.add(q);return q}
function enterArena(k){const open=!!LIST[k].open,c=col(k),center=V(pos.x,0,pos.z),g=new THREE.Group();g.position.copy(center);
 const cracks=new THREE.Group();g.add(cracks);cracks.visible=false;if(!open)for(let i=0;i<22;i++){const a=rnd(TAU);let x=Math.sin(a)*2,z=Math.cos(a)*2,an=a;for(let j=0;j<6;j++){an+=rnd(.7,-.7);const nx=x+Math.sin(an)*2,nz=z+Math.cos(an)*2,q=box(cracks,basic(c),(x+nx)/2,.45,(z+nz)/2,.09,.02,2.1);q.rotation.y=an;x=nx;z=nz}}
 const props=[],W={g,center,tick:null,gates:null,prop(x,z,r,face,build){const p=new THREE.Group();p.position.set(x,-6,z);p.rotation.y=face;build(p);WORLDS.compact(p);g.add(p);const ax=center.x+x,az=center.z+z;props.push({g:p,x:ax,z:az,at:props.length*.04,up:true,col:{x:ax,z:az,r,top:99,noCam:true}})}};
 WORLDS.WORLD[k]?.(W);scene.add(g);
 const off=open?[]:SOL.filter(o=>o.on!==false);for(const o of off)o.on=false;const own=props.map(p=>p.col);SOL.push(...own);if(!open)levelG.visible=false;
 arena={g,center,props,cracks,off,own,open,world:W,level:levelG,t:0}}
function leaveArena(){for(const o of hidden)o.visible=true;hidden.clear();if(!arena)return;for(const o of arena.off)delete o.on;for(const o of arena.own){const i=SOL.indexOf(o);if(i>=0)SOL.splice(i,1)}arena.level.visible=true;scene.remove(arena.g);arena.g.traverse(o=>{if(o.isMesh&&o.geometry!==cube&&!Object.values(WORLDS.G).includes(o.geometry))o.geometry.dispose()});arena=null}
function shatter(p,who){if(!p.up)return;p.up=false;const i=SOL.indexOf(p.col);if(i>=0)SOL.splice(i,1);arena.g.remove(p.g);const at=V(p.x,1.6,p.z),c=col(K);burst(at,40,c,9,.2);burst(at,20,0x0a0608,6,.24);shock(V(p.x,.15,p.z),c,6,.4,true);SFX.boom();S.shake=Math.max(S.shake,.6);
 for(const e of[...foes])if(!e.k.fixed&&Math.hypot(e.m.g.position.x-p.x,e.m.g.position.z-p.z)<3.6){damage(e,45,{black:true});e.stun=Math.max(e.stun||0,e.k.big?.4:1)}}
function arenaTick(dt){const A=arena;if(!A)return;A.t+=dt;const c=A.center;A.world.tick?.(A.t,dt);
 const dx=pos.x-c.x,dz=pos.z-c.z,d=Math.hypot(dx,dz);if(!A.open&&d>12.5){pos.x=c.x+dx/d*12.5;pos.z=c.z+dz/d*12.5}
 for(const p of A.props){if(!p.up)continue;p.g.position.y=-6+6*sm01(clamp((A.t-p.at)/.5,0,1));if(A.t<1.2)continue;
  if(S.dash&&Math.hypot(pos.x-p.x,pos.z-p.z)<1.6)shatter(p);else if(foes.some(e=>e.kb&&Math.hypot(e.kb.x,e.kb.z)>4&&Math.hypot(e.m.g.position.x-p.x,e.m.g.position.z-p.z)<1.8))shatter(p)}}

// камера не выходит за край мира, а всё, что закрывает героя, на время прячется
const hidden=new Set,tmpV=new V3;
function blocks(x,z,r){const cx=camera.position.x,cz=camera.position.z,dx=pos.x-cx,dz=pos.z-cz,l2=dx*dx+dz*dz||1,t=clamp(((x-cx)*dx+(z-cz)*dz)/l2,0,1);return t<.85&&Math.hypot(x-cx-dx*t,z-cz-dz*t)<r}
const camPrev=cam;cam=function(dt){camPrev(dt);const A=arena;for(const o of hidden)o.visible=true;hidden.clear();if(!A||S.mode!=='play'||S.castT>0||S.fin)return;
 if(!A.open){const dx=camera.position.x-A.center.x,dz=camera.position.z-A.center.z,d=Math.hypot(dx,dz);if(d>15.6){camera.position.x=A.center.x+dx/d*15.6;camera.position.z=A.center.z+dz/d*15.6;dome.position.copy(camera.position)}}
 const hide=(o,x,z,r)=>{if(o.visible&&blocks(x,z,r)){o.visible=false;hidden.add(o)}};
 for(const q of A.props)if(q.up)hide(q.g,q.x,q.z,q.col.r+.7);
 for(const list of[DOMAIN.deco?.children,S.dom2?.mirrors])for(const o of list||[]){o.getWorldPosition(tmpV);hide(o,tmpV.x,tmpV.z,1.7)}};

// ---------- музыка и ритм ----------
const CHORDS={stop:[[50,57,62],[48,55,60]],blood:[[38,44,50],[39,45,51]],puppet:[[57,60,64],[56,59,64]],mirror:[[64,67,71],[62,65,69]],shrine:[[40,46,52],[41,47,53]],shadows:[[36,43,48],[37,43,49]],future:[[52,59,64],[55,62,67]],grave:[[43,50,55],[39,46,51]]};
const BPM={stop:90,blood:118,puppet:104,mirror:96,shrine:150,shadows:112,future:128,grave:80};
for(const k in CHORDS)TR['d_'+k]={b:BPM[k],c:CHORDS[k],pad:.05,pulse:.15,drum:BPM[k]>100?2:0,piano:BPM[k]<=100?[0,1,2,1,0,2,1,2]:undefined,pv:.09};

// ---------- начало и конец ----------
function begin(k){K=k;document.body.classList.add('in-dom');shield=100;halfDone=false;beatT=0;beat=0;
 if(!M||M.k!==k)M={k,branch:'hold',acc:0,perfect:false,plain:true};
 apply();
 const r=RULES[k];ruleE.innerHTML='<b></b><br><i></i>';ruleE.children[0].textContent='Вам: '+r.me;ruleE.children[2].textContent='Враг: '+r.foe;ruleE.hidden=false;
 buildDome(k);enterArena(k);music=Music.n;Music.play('d_'+k)}
function finish(){const k=K;K=null;document.body.classList.remove('in-dom');M=null;LIST[k].len=BASELEN[k];ruleE.hidden=shieldE.hidden=true;tiles.visible=false;tileT=9;leaveArena();if(Music.n==='d_'+k)Music.play(music||'fight')}
function breakDomain(){say('Купол разбит изнутри!',2000);SFX.glass();SFX.boom();S.shake=1.4;screenBlood(2);const c=col(K);for(let i=0;i<3;i++)burst(V(pos.x+rnd(6,-6),rnd(6,2),pos.z+rnd(6,-6)),30,c,10,.22);DOMAIN.stop(true);if(S.domain>0){S.domain=0;endDomain(true)}applyTheme(levelTheme());S.tired=3}

// ---------- ход ----------
const updPrev=update;update=function(dt){
 updPrev(dt);if(S.mode!=='play')return;
 if(pend&&!(S.castT>0)){if(rit.hidden){rit.hidden=false;document.body.classList.add('signing')}pend.t-=dt;const bar=rit.querySelector('.time i');if(bar)bar.style.transform=`scaleX(${clamp(pend.t/TIME,0,1)})`;if(pend.t<=0||(!DOMAIN.active()&&!(S.castT>0)))finishSign()}
 const k=!(S.castT>0)&&!S.clash&&DOMAIN.active()?(S.domain>0?'stop':S.dom2?.k):null;
 if(K&&K!==k)finish();if(k&&!K)begin(k);
 if(small){small.t-=dt;small.hit-=dt;smallG.position.set(pos.x,S.by||0,pos.z);smallG.rotation.y+=dt;const r=RULES[small.k];
  for(const e of foes)if(!e.k.fixed&&e.m.g.position.distanceTo(pos)<7){if(r.slow&&!e.k.big)e.stun=Math.max(e.stun||0,r.slow<.5?.12:.02)}
  if(small.hit<=0){small.hit=.6;burst(V(pos.x+rnd(5,-5),.3,pos.z+rnd(5,-5)),8,col(small.k),4,.1);for(const e of[...foes])if(!e.k.fixed&&e.m.g.position.distanceTo(pos)<7)damage(e,9+(r.dot||0),{})}
  if(small.t<=0){small=null;smallG.visible=false}}
 if(K&&Music.n!=='d_'+K)Music.play('d_'+K);
 const c=cur();if(!c)return;const r=c.r;
 if(r.regen&&S.hp>0)heal(r.regen*dt);if(r.haste)for(const id in S.cds)if(S.cds[id]>0)S.cds[id]-=dt*.5*r.haste;
 if(r.ammo&&!WPN[S.w].melee)meta.mag[S.w]=magSize(S.w);
 if(!K)return;
 tileTick(dt);arenaTick(dt);
 // враг вязнет: правило «медленнее» и кровотечение
 if((beatT-=dt)<=0){beatT=60/(BPM[K]||110);beat++;buzz(beat%4?8:22);
  if(r.dot&&beat%2)for(const e of[...foes])if(!e.k.fixed&&e.m.g.position.distanceTo(pos)<18){damage(e,r.dot,{});if(r.noheal)e.revive=0}}
 if(r.slow)for(const e of foes)if(!e.k.fixed&&!e.k.big){const p=e.m.g.position,l=e.slowFrom||(e.slowFrom=p.clone());p.x=l.x+(p.x-l.x)*(e.kb?1:r.slow);p.z=l.z+(p.z-l.z)*(e.kb?1:r.slow);l.copy(p)}
 // середина: мир меняется, колонны начинают рушиться
 const len=LIST[K].len||DOMAIN.LEN,left=K==='stop'?S.domain:len-S.dom2.t,total=K==='stop'?6:len;
 if(!halfDone&&left<total*.5){halfDone=true;if(arena&&!arena.open){arena.cracks.visible=true;SFX.boom();S.shake=.8;const up=arena.props.filter(p=>p.up).sort((p,q)=>Math.hypot(p.x-pos.x,p.z-pos.z)-Math.hypot(q.x-pos.x,q.z-pos.z));up.slice(0,3).forEach(p=>shatter(p))}}
 // сильные враги бьются в купол изнутри
 if(!LIST[K].open){let drain=0;for(const e of foes)if(!e.k.fixed&&e.hp>0)drain+=BOSS[e.kind]?9:e.k.big?6:e.elite==='armor'?3:0;shield-=drain*dt;shieldE.hidden=!drain;shieldE.firstChild.style.transform=`scaleX(${clamp(shield/100,0,1)})`;if(shield<=0){breakDomain();finish()}}};
const clearPrev=resetCombat;resetCombat=function(){pend=null;rit.hidden=true;document.body.classList.remove('signing');small=null;smallG.visible=false;if(K)finish();M=null;clearPrev()};
const modePrev=setMode;setMode=function(m){if(m!=='play'){rit.hidden=true;if(m!=='pause'&&m!=='count'){pend=null;document.body.classList.remove('signing')}}modePrev(m)};
const hudPrev=hudCombat;hudCombat=function(){hudPrev();const m=Math.floor(S.meter||0);if(m>=50&&m<100&&!DOMAIN.active()){const e=$('ab-domain')?.querySelector('em');if(e&&e.textContent!=='малая')e.textContent='малая'}};
window.RITUAL={shatter,RULES,BRANCH,accuracy,SIGNS,ritual,finishSign,apply,castSmall,get M(){return M},set M(v){M=v},get K(){return K},get arena(){return arena},get shield(){return shield},set shield(v){shield=v},get small(){return small},get pend(){return pend}};
})();
