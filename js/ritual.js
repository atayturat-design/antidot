// Обряд территории: уровни, ветки, знак пальцем, правила, купол из плит, своя арена, разрушения, ритм.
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
 grave:{me:'патроны не кончаются',foe:'еле ползёт',ammo:1,slow:.5},
 h_echo:{me:'способности вдвое быстрее',foe:'получает урон ×1,15',haste:2,vuln:1.15},
 h_kastet:{me:'удары лечат, урона меньше',foe:'не может лечиться',leech:.03,armor:.7,noheal:1},
 h_vozhak:{me:'здоровье растёт',foe:'получает урон ×1,15',regen:4,vuln:1.15},
 h_shtil:{me:'получаете меньше урона',foe:'почти стоит',armor:.6,slow:.35},
 h_zhnec:{me:'убийства лечат',foe:'получает урон ×1,35',leech:.02,vuln:1.35}};
const BRANCH={rush:{n:'Натиск',d:'урон +35%, но держится на 2 секунды меньше',dmg:1.35,len:-2},hold:{n:'Оплот',d:'урона вам вдвое меньше и на 3 секунды дольше',hurt:.5,len:3}};

const style=document.createElement('style');style.textContent=`
#rit{position:fixed;inset:0;z-index:42;background:#060203e6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:12px;touch-action:none}
#rit[hidden]{display:none}#rit h3{margin:0;font-style:italic;text-transform:uppercase;color:var(--c);text-align:center;text-shadow:0 0 14px var(--c)}
#rit p{margin:0;font-size:12px;opacity:.8;text-align:center}
#rit .row{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
#rit button{min-width:150px;max-width:230px;padding:12px;border:0;background:#160a10;box-shadow:inset 0 0 0 2px var(--c);color:#eee;font:inherit;display:flex;flex-direction:column;gap:5px}
#rit button b{color:var(--c);text-transform:uppercase}#rit button span{font-size:11.5px;line-height:1.3}
#rit button.x{min-width:0;padding:7px 18px;box-shadow:inset 0 0 0 1px #fff4}
#rit canvas{width:min(62vmin,300px);height:min(62vmin,300px);border-radius:50%;background:radial-gradient(#1a0c14,#080304);box-shadow:0 0 0 2px var(--c),0 0 30px var(--c);touch-action:none}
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
const SIGN_OF={stop:'hour',blood:'wave',puppet:'zed',mirror:'square',shrine:'tri',shadows:'vee',future:'ring',grave:'moon',h_echo:'square',h_kastet:'zed',h_vozhak:'vee',h_shtil:'ring',h_zhnec:'moon'};
const samples=(pts,n=60)=>{const L=pts.slice(1).map((p,i)=>Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1])),sum=L.reduce((a,b)=>a+b,0);return Array.from({length:n},(_,j)=>{let d=j/(n-1)*sum,i=0;while(i<L.length-1&&d>L[i])d-=L[i++];const t=L[i]?Math.min(1,d/L[i]):0;return[pts[i][0]+(pts[i+1][0]-pts[i][0])*t,pts[i][1]+(pts[i+1][1]-pts[i][1])*t]})};
function accuracy(user,tpl){if(user.length<6)return 0;const dense=[];for(let i=1;i<user.length;i++){const a=user[i-1],b=user[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.05));for(let j=0;j<n;j++)dense.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n])}
 const near=(p,list)=>list.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<.19);const t=samples(tpl),cover=t.filter(p=>near(p,dense)).length/t.length,clean=dense.filter(p=>near(p,t)).length/dense.length;return cover*clean}
function screen(k,html){rit.style.setProperty('--c',LIST[k].c);rit.innerHTML=html;rit.hidden=false;input.fire=false;input.x=input.y=0;touches.clear();stickHome()}
function ritual(k,go){
 if(window.NO_PICK||window.NO_CINE){go();return}
 pend={k,go,branch:null,t:0};
 screen(k,`<h3></h3><p>Выберите ветку</p><div class="row"></div><button class="x">Отмена</button>`);rit.querySelector('h3').textContent=LIST[k].n;
 for(const[id,b]of Object.entries(BRANCH)){const e=document.createElement('button');e.innerHTML='<b></b><span></span>';e.children[0].textContent=b.n;e.children[1].textContent=b.d;e.onclick=()=>sign(id);rit.querySelector('.row').append(e)}
 rit.querySelector('.x').onclick=()=>{pend=null;rit.hidden=true}}
function sign(branch){pend.branch=branch;pend.t=8;const k=pend.k,tpl=SIGNS[SIGN_OF[k]];
 screen(k,`<h3>Начертите знак</h3><canvas width="300" height="300"></canvas><p>Чем точнее, тем сильнее. 8 секунд. От 80% — совершенная территория</p><button class="x">Без знака</button>`);
 const c=rit.querySelector('canvas'),x=c.getContext('2d'),strokes=[];let cur=null;const to=p=>[150+p[0]*140,150+p[1]*140];
 const paint=()=>{x.clearRect(0,0,300,300);x.lineCap=x.lineJoin='round';const line=(pts,style,w)=>{x.strokeStyle=style;x.lineWidth=w;x.beginPath();pts.forEach((p,i)=>x[i?'lineTo':'moveTo'](...to(p)));x.stroke()};line(tpl,'#ffffff30',22);line(tpl,'#ffffff80',2);
  x.fillStyle='#fff';x.beginPath();x.arc(...to(tpl[0]),7,0,TAU);x.fill();for(const s of strokes)line(s,LIST[k].c,9)};paint();
 const at=v=>{const r=c.getBoundingClientRect();return[((v.clientX-r.left)/r.width*300-150)/140,((v.clientY-r.top)/r.height*300-150)/140]};
 c.onpointerdown=v=>{v.preventDefault();cur=[at(v)];strokes.push(cur)};
 c.onpointermove=v=>{if(cur){cur.push(at(v));paint()}};
 c.onpointerup=c.onpointercancel=()=>{cur=null;const user=strokes.flat();if(accuracy(user,tpl)>.55||strokes.length>2)setTimeout(finishSign,30)};
 pend.score=()=>accuracy(strokes.flat(),tpl);draw=paint;rit.querySelector('.x').onclick=()=>finishSign()}
let M=null;
function finishSign(){const q=pend;if(!q||!q.branch)return;pend=null;rit.hidden=true;const acc=Math.min(1,q.score?q.score()*1.15:0),perfect=acc>=.8;
 M={k:q.k,branch:q.branch,acc,perfect};say(perfect?`Знак ${Math.round(acc*100)}% — СОВЕРШЕННАЯ`:acc>.05?`Знак ${Math.round(acc*100)}%`:BRANCH[q.branch].n,1600);if(perfect){SFX.gong();buzz([60,40,60,40,160])}q.go()}
DOMAIN.ritual=ritual;

// ---------- малая территория: половина шкалы, без купола ----------
let small=null;
const smallM=clear(0xffffff,.28),smallR=clear(0xffffff,.9);const smallG=new THREE.Group();smallG.visible=false;scene.add(smallG);
{const d=new THREE.Mesh(new THREE.CircleGeometry(7,48).rotateX(-Math.PI/2),smallM);d.position.y=.09;const r=new THREE.Mesh(new THREE.TorusGeometry(7,.08,6,64).rotateX(Math.PI/2),smallR);r.position.y=.14;smallG.add(d,r)}
function castSmall(k){S.meter-=50;small={k,t:7,hit:0};smallM.color.setHex(col(k));smallR.color.setHex(col(k));smallG.visible=true;shock(V(pos.x,.12,pos.z),col(k),14,.6,true);SFX.gong();say(`Малая территория «${LIST[k].n}»`,1600);buzz([40,30,80]);S.inv=Math.max(S.inv,.8)}
const useBase=useAb;useAb=function(id){
 if(id==='domain'&&S.mode==='play'&&!small&&!DOMAIN.active()&&!(S.tired>0)&&!S.clash&&!S.fin&&!(S.castT>0)&&S.meter>=50&&S.meter<100){
  const h=window.HERO_KITS?.HEROES[HERO_KITS.kit()],k=h?.dom||Object.keys(RULES).find(q=>meta.dom?.[q]&&!q.startsWith('h_'));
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

// ---------- своя арена ----------
const PROP={
 stop(g,m,n){const r=new THREE.Mesh(new THREE.TorusGeometry(1.1,.14,8,32),m);r.position.y=3.6;g.add(r);box(g,n,0,1.6,0,.5,3.2,.5);box(g,m,0,4,0,.09,.8,.05);box(g,m,.3,3.6,0,.6,.09,.05)},
 blood(g,m,n){for(const s of[-1,1])for(let i=0;i<4;i++)box(g,i%2?m:n,s*(.2+Math.sin(i*.8)*.7),.6+i*1.1,0,.28,1.25,.28,s*(.55-i*.42))},
 puppet(g,m,n){box(g,n,0,2.6,0,.9,5.2,.9);box(g,m,0,5.4,0,1.6,.3,1.6);box(g,m,0,.2,0,1.5,.4,1.5);box(g,m,.8,3,0,.04,4,.04);box(g,n,.8,1.4,0,.4,.6,.25);box(g,n,.8,1.95,0,.3,.3,.3)},
 mirror(g,m,n){for(const[x,h,a]of[[0,5.5,0],[-.6,3.4,.3],[.7,4.1,-.25]]){box(g,m,x,h/2,0,.55,h,.14,a*.4)}box(g,n,0,.15,0,1.8,.3,1)},
 shadows(g,m,n){const t=new THREE.Mesh(new THREE.ConeGeometry(.55,6,6),n);t.position.y=3;g.add(t);for(let i=0;i<5;i++)box(g,n,(i%2?1:-1)*.7,2+i*.7,0,1.5,.12,.12,(i%2?1:-1)*.6);box(g,m,0,2.6,.45,.3,.07,.05)},
 grave(g,m,n){box(g,n,0,1.3,0,1.6,2.6,.45);box(g,n,0,2.75,0,1,.35,.45);box(g,m,0,1.9,.26,.14,.9,.04);box(g,m,0,2.05,.26,.6,.14,.04)},
 future(g,m,n){for(let i=0;i<4;i++)box(g,i%2?m:n,0,.6+i*1.2,0,1.2-i*.2,.14,1.2-i*.2,0,i*.6)},
 shrine(g,m,n){for(const s of[-1,1])box(g,m,s*1,1.9,0,.3,3.8,.3);box(g,n,0,3.9,0,3,.35,.45);box(g,m,0,3.2,0,2.3,.2,.3)},
 h_echo(g,m,n){box(g,n,0,2.7,0,1.3,5.4,1.3);for(let i=0;i<7;i++)box(g,m,0,.6+i*.72,.67,.9,.12,.03)},
 h_kastet(g,m,n){box(g,n,0,4.6,0,.12,2.4,.12);const b=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,2.2,12),n);b.position.y=2.4;g.add(b);box(g,m,0,3.2,0,1.14,.14,1.14);box(g,m,0,5.9,0,2.6,.2,.2)},
 h_vozhak(g,m,n){box(g,n,0,2,0,.6,4,.6);for(let i=0;i<3;i++){const c=new THREE.Mesh(new THREE.ConeGeometry(2-i*.45,2,7),n);c.position.y=3+i*1.2;g.add(c)}for(const s of[-1,1])box(g,m,s*.14,1.9,.33,.12,.09,.03)},
 h_shtil(g,m,n){const p=new THREE.Mesh(new THREE.CylinderGeometry(.45,.65,4.4,10),n);p.position.y=2.2;g.add(p);for(let i=0;i<3;i++){const r=new THREE.Mesh(new THREE.TorusGeometry(1+i*.55,.03,4,40).rotateX(Math.PI/2),m);r.position.y=.14;g.add(r)}},
 h_zhnec(g,m,n){box(g,n,0,2,0,.22,4,.22);box(g,n,0,3.1,0,2.4,.2,.2);box(g,n,0,4.2,0,.6,.6,.4);for(const s of[-1,1]){box(g,m,s*.14,4.25,.22,.1,.1,.03);box(g,m,s*1,2.6,0,.4,.9,.06,s*.2)}}};
function box(g,m,x,y,z,sx,sy,sz,rz=0,ry=0){const q=new THREE.Mesh(cube,m);q.position.set(x,y,z);q.scale.set(sx,sy,sz);q.rotation.set(0,ry,rz);g.add(q);return q}
function enterArena(k){const c=col(k),center=V(pos.x,0,pos.z),g=new THREE.Group(),dim=new THREE.Color(c).multiplyScalar(.16).getHex(),mid_=new THREE.Color(c).multiplyScalar(.75).getHex();
 const m=basic(mid_),n=basic(dim),floor=new THREE.Mesh(new THREE.CircleGeometry(21,72).rotateX(-Math.PI/2),basic(new THREE.Color(c).multiplyScalar(.07).getHex()));floor.position.set(center.x,.03,center.z);g.add(floor);
 const cracks=new THREE.Group();cracks.position.copy(center);g.add(cracks);cracks.visible=false;for(let i=0;i<22;i++){const a=rnd(TAU);let x=Math.sin(a)*2,z=Math.cos(a)*2,an=a;for(let j=0;j<6;j++){an+=rnd(.7,-.7);const nx=x+Math.sin(an)*2,nz=z+Math.cos(an)*2,q=box(cracks,basic(c),(x+nx)/2,.13,(z+nz)/2,.09,.02,2.1);q.rotation.y=an;x=nx;z=nz}}
 const props=Array.from({length:10},(_,i)=>{const a=i/10*TAU+rnd(.2),r=i%2?9.5:13,p=new THREE.Group(),x=center.x+Math.sin(a)*r,z=center.z+Math.cos(a)*r;p.position.set(x,-6,z);p.rotation.y=a+Math.PI;PROP[k](p,m,n);g.add(p);return{g:p,x,z,at:i*.06,up:true,col:{x,z,r:.7,top:99}}});
 scene.add(g);const off=SOL.filter(o=>o.on!==false);for(const o of off)o.on=false;const own=props.map(p=>p.col);SOL.push(...own);levelG.visible=false;
 arena={g,center,props,cracks,off,own,level:levelG,t:0,m}}
function leaveArena(){if(!arena)return;for(const o of arena.off)delete o.on;for(const o of arena.own){const i=SOL.indexOf(o);if(i>=0)SOL.splice(i,1)}arena.level.visible=true;scene.remove(arena.g);arena=null}
function shatter(p,who){if(!p.up)return;p.up=false;const i=SOL.indexOf(p.col);if(i>=0)SOL.splice(i,1);arena.g.remove(p.g);const at=V(p.x,1.6,p.z),c=col(K);burst(at,40,c,9,.2);burst(at,20,0x0a0608,6,.24);shock(V(p.x,.15,p.z),c,6,.4,true);SFX.boom();S.shake=Math.max(S.shake,.6);
 for(const e of[...foes])if(!e.k.fixed&&Math.hypot(e.m.g.position.x-p.x,e.m.g.position.z-p.z)<3.6){damage(e,45,{black:true});e.stun=Math.max(e.stun||0,e.k.big?.4:1)}}
function arenaTick(dt){const A=arena;if(!A)return;A.t+=dt;const c=A.center;
 const dx=pos.x-c.x,dz=pos.z-c.z,d=Math.hypot(dx,dz);if(d>15.5){pos.x=c.x+dx/d*15.5;pos.z=c.z+dz/d*15.5}
 for(const p of A.props){if(!p.up)continue;p.g.position.y=-6+6*sm01(clamp((A.t-p.at)/.5,0,1));if(A.t<1.2)continue;
  if(S.dash&&Math.hypot(pos.x-p.x,pos.z-p.z)<1.6)shatter(p);else if(foes.some(e=>e.kb&&Math.hypot(e.kb.x,e.kb.z)>4&&Math.hypot(e.m.g.position.x-p.x,e.m.g.position.z-p.z)<1.8))shatter(p)}}

// ---------- музыка и ритм ----------
const CHORDS={stop:[[50,57,62],[48,55,60]],blood:[[38,44,50],[39,45,51]],puppet:[[57,60,64],[56,59,64]],mirror:[[64,67,71],[62,65,69]],shrine:[[40,46,52],[41,47,53]],shadows:[[36,43,48],[37,43,49]],future:[[52,59,64],[55,62,67]],grave:[[43,50,55],[39,46,51]],h_echo:[[52,55,59],[48,52,55]],h_kastet:[[45,52,57],[43,50,55]],h_vozhak:[[41,48,53],[44,51,56]],h_shtil:[[55,62,67],[53,60,65]],h_zhnec:[[37,44,49],[40,44,47]]};
const BPM={stop:90,blood:118,puppet:104,mirror:96,shrine:150,shadows:112,future:128,grave:80,h_echo:122,h_kastet:160,h_vozhak:136,h_shtil:70,h_zhnec:144};
for(const k in CHORDS)TR['d_'+k]={b:BPM[k],c:CHORDS[k],pad:.05,pulse:.15,drum:BPM[k]>100?2:0,piano:BPM[k]<=100?[0,1,2,1,0,2,1,2]:undefined,pv:.09};

// ---------- начало и конец ----------
function begin(k){K=k;document.body.classList.add('in-dom');shield=100;halfDone=false;beatT=0;beat=0;
 if(!M||M.k!==k)M={k,branch:'hold',acc:0,perfect:false,plain:true};
 if(!M.plain){const d=BRANCH[M.branch].len+(M.perfect?3:0);if(k==='stop')S.domain=Math.max(3,S.domain+d);else LIST[k].len=(BASELEN[k]||DOMAIN.LEN)+d;
  if(M.perfect){const f=$('flash');f.style.transition='none';f.style.opacity=.5;f.offsetWidth;f.style.transition='opacity .8s';f.style.opacity=0;shock(V(pos.x,.2,pos.z),0xffd860,44,1,true)}}
 const r=RULES[k];ruleE.innerHTML='<b></b><br><i></i>';ruleE.children[0].textContent='Вам: '+r.me;ruleE.children[2].textContent='Враг: '+r.foe;ruleE.hidden=false;
 buildDome(k);if(!LIST[k].open)enterArena(k);music=Music.n;Music.play('d_'+k)}
function finish(){const k=K;K=null;document.body.classList.remove('in-dom');M=null;LIST[k].len=BASELEN[k];ruleE.hidden=shieldE.hidden=true;tiles.visible=false;tileT=9;leaveArena();if(Music.n==='d_'+k)Music.play(music||'fight')}
function breakDomain(){say('Купол разбит изнутри!',2000);SFX.glass();SFX.boom();S.shake=1.4;screenBlood(2);const c=col(K);for(let i=0;i<3;i++)burst(V(pos.x+rnd(6,-6),rnd(6,2),pos.z+rnd(6,-6)),30,c,10,.22);DOMAIN.stop(true);if(S.domain>0){S.domain=0;endDomain(true)}applyTheme(levelTheme());S.tired=3}

// ---------- ход ----------
const updPrev=update;update=function(dt){
 if(pend){if(S.mode!=='play')return;if(pend.branch&&(pend.t-=dt)<=0)finishSign();return}
 updPrev(dt);if(S.mode!=='play')return;
 const k=!(S.castT>0)&&!S.clash&&DOMAIN.active()?(S.domain>0?'stop':S.dom2?.k):null;
 if(K&&K!==k)finish();if(k&&!K)begin(k);
 if(small){small.t-=dt;small.hit-=dt;smallG.position.set(pos.x,0,pos.z);smallG.rotation.y+=dt;const r=RULES[small.k];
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
 if((beatT-=dt)<=0){beatT=60/(BPM[K]||110);beat++;buzz(beat%4?8:22);if(arena)arena.m.color.setHex(col(K)).multiplyScalar(beat%2?.75:1);
  if(r.dot&&beat%2)for(const e of[...foes])if(!e.k.fixed&&e.m.g.position.distanceTo(pos)<18){damage(e,r.dot,{});if(r.noheal)e.revive=0}}
 if(r.slow)for(const e of foes)if(!e.k.fixed&&!e.k.big){const p=e.m.g.position,l=e.slowFrom||(e.slowFrom=p.clone());p.x=l.x+(p.x-l.x)*(e.kb?1:r.slow);p.z=l.z+(p.z-l.z)*(e.kb?1:r.slow);l.copy(p)}
 // середина: мир меняется, колонны начинают рушиться
 const len=LIST[K].len||DOMAIN.LEN,left=K==='stop'?S.domain:len-S.dom2.t,total=K==='stop'?6:len;
 if(!halfDone&&left<total*.5){halfDone=true;if(arena){arena.cracks.visible=true;SFX.boom();S.shake=.8;const up=arena.props.filter(p=>p.up).sort((p,q)=>Math.hypot(p.x-pos.x,p.z-pos.z)-Math.hypot(q.x-pos.x,q.z-pos.z));up.slice(0,3).forEach(p=>shatter(p))}}
 // сильные враги бьются в купол изнутри
 if(!LIST[K].open){let drain=0;for(const e of foes)if(!e.k.fixed&&e.hp>0)drain+=BOSS[e.kind]?9:e.k.big?6:e.elite==='armor'?3:0;shield-=drain*dt;shieldE.hidden=!drain;shieldE.firstChild.style.transform=`scaleX(${clamp(shield/100,0,1)})`;if(shield<=0){breakDomain();finish()}}};
const clearPrev=resetCombat;resetCombat=function(){pend=null;rit.hidden=true;small=null;smallG.visible=false;if(K)finish();M=null;clearPrev()};
const modePrev=setMode;setMode=function(m){if(m!=='play'&&m!=='pause'&&m!=='count'){pend=null;rit.hidden=true}modePrev(m)};
const hudPrev=hudCombat;hudCombat=function(){hudPrev();const m=Math.floor(S.meter||0);if(m>=50&&m<100&&!DOMAIN.active()){const e=$('ab-domain')?.querySelector('em');if(e&&e.textContent!=='малая')e.textContent='малая'}};
window.RITUAL={RULES,BRANCH,accuracy,SIGNS,ritual,sign,finishSign,castSmall,get M(){return M},set M(v){M=v},get K(){return K},get arena(){return arena},get shield(){return shield},set shield(v){shield=v},get small(){return small},get pend(){return pend}};
})();
