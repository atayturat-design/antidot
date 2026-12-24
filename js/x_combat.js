// Ощущение боя: предупреждения об атаке (значок над врагом, стрелка из-за кадра), сбивание с ног
// сильными ударами, отметка попадания в прицеле, акценты на двойных убийствах и полоска серии.
(()=>{
const css=document.createElement('style');css.textContent=`
#xhit{position:absolute;left:50%;top:50%;width:44px;height:44px;margin:-22px;pointer-events:none;opacity:0;color:#fff}
#xhit i{position:absolute;left:20px;top:0;width:4px;height:13px;border-radius:2px;background:currentColor;box-shadow:0 0 5px #000;transform-origin:2px 22px}
#xhit i:nth-child(1){transform:rotate(45deg)}#xhit i:nth-child(2){transform:rotate(135deg)}#xhit i:nth-child(3){transform:rotate(225deg)}#xhit i:nth-child(4){transform:rotate(315deg)}
.xoff{position:absolute;left:50%;top:50%;width:0;height:0;pointer-events:none}
.xoff:after{content:"";position:absolute;left:-17px;top:calc(-1 * min(34vh,150px));border:17px solid transparent;border-top:0;border-bottom:22px solid #ff1830;filter:drop-shadow(0 0 7px #ff1830)}
.xoff.now:after{border-bottom-color:#ffe9a0}
#combo::after{content:"";display:block;height:3px;margin-top:3px;background:#ff2a3c;transform-origin:100% 0;transform:scaleX(0)}
#combo.pop::after{animation:xdrain 2.6s linear forwards}@keyframes xdrain{from{transform:scaleX(1)}to{transform:scaleX(0)}}
#combo[data-tier="1"] b{color:#ffc83d;font-size:48px}#combo[data-tier="2"] b{color:#ff3b4c;font-size:58px}`;
document.head.append(css);
const el=(id,cls,html='')=>{const e=document.createElement('div');if(id)e.id=id;e.className=cls;e.innerHTML=html;$('hud').append(e);return e};
const mark=el('xhit','','<i></i><i></i><i></i><i></i>');

// ---------- отметка попадания ----------
let markAt=0,markRank=0;
function hitMark(rank){const now=performance.now();if(now-markAt<90&&rank<=markRank)return;markAt=now;markRank=rank;
 const k=rank>1;mark.style.color=rank===3?'#ffd040':rank===2?'#ff2030':'#fff';
 mark.animate?.([{opacity:1,transform:`scale(${k?1.75:1.15})`},{opacity:1,transform:'scale(1)',offset:.4},{opacity:0,transform:`scale(${k?.95:.8})`}],{duration:k?360:170,easing:'ease-out'})}

// ---------- серии и двойные убийства ----------
let kills=0,killT=-9,series=0,seriesT=-9;
function countKill(){
 series=S.t-seriesT<2.6?series+1:1;seriesT=S.t;const tag=$('combo');if(tag)tag.dataset.tier=series>=10?2:series>=5?1:0;
 kills=S.t-killT<.45?kills+1:1;killT=S.t;if(kills<2)return;
 S.stop=Math.max(S.stop,.07);if(kills>2)S.slow=Math.max(S.slow||0,.25);snd('sine',95,36,.4,.4);if(kills===2||kills===4)snd('triangle',520,1040,.18,.09)}

// ---------- сбивание: сильный урон прерывает атаку ----------
const canStagger=e=>!e.k.fixed&&!e.k.big&&!e.k.human&&!BOSS[e.kind]&&!e.under;
function stagger(e,dur){e.xst=e.xsd=dur;e.xim=S.t+3;e.poise=0;e.atk=0;e.leap=null;e.wind=0;e.pounce=0;e.rush=0;if(e.spit>0)e.spit=0;if(e.scream>0)e.scream=0;
 e.bite=Math.max(e.bite,dur+.15);e.cd=Math.max(e.cd,dur+.35);snd('noise',1400,200,.1,.16)}

const dmgPrev=damage;damage=function(e,d,o={}){const was=e.hp;dmgPrev(e,d,o);
 if(!(was>0)||!(e.hp<was)||o.summon||S.fin||S.mode!=='play'||e.k.fixed&&e.kind!=='core')return;
 const dead=e.hp<=0,own=o.dir||o.melee||o.crit||o.black;
 if(dead){countKill();if(own){hitMark(o.crit?3:2);if(o.crit){snd('triangle',2500,1900,.12,.11);snd('square',1250,900,.05,.04)}}return}
 if(own)hitMark(o.crit?3:1);
 if(S.domain>0||!canStagger(e)||S.t<(e.xim||0))return;
 e.poise=Math.max(0,(e.poise||0)-(S.t-(e.poiseT??S.t))*.5)+(was-e.hp)/e.max;e.poiseT=S.t;
 const heavy=o.crit||o.black||o.melee==='axe'||S.w==='shotgun'&&o.dir&&e.m.g.position.distanceTo(pos)<6;
 if(e.poise>=(heavy?.25:.5))stagger(e,heavy?.55:.4)};

// поза сбитого: откинулся назад, руки в стороны
function pose(e){const j=e.m.j,k=Math.sin(clamp(e.xst/e.xsd,0,1)*Math.PI*.8+.35);
 if(!j){if(e.m.b)e.m.b.rotation.x-=k*.45;return}
 if(j.chest){j.chest.rotation.x-=k*.85;j.chest.rotation.z+=k*.22}if(j.head)j.head.rotation.x-=k*.7;if(j.jaw)j.jaw.rotation.x+=k*.5;
 for(const i of[0,1]){const a=j['s'+i];if(a){a.rotation.x+=k*.7;a.rotation.z+=(i?1:-1)*k*.9}}}

// ---------- предупреждения об атаке ----------
const tex=(fill,ink)=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.translate(32,32);x.rotate(Math.PI/4);x.fillStyle=fill;x.strokeStyle='#120004';x.lineWidth=5;x.fillRect(-20,-20,40,40);x.strokeRect(-20,-20,40,40);x.rotate(-Math.PI/4);x.fillStyle=ink;x.fillRect(-4,-17,8,21);x.fillRect(-4,9,8,8);return new THREE.CanvasTexture(c)};
const texRed=tex('#e0102a','#fff'),texNow=tex('#fff2b0','#7a0010');
const signs=Array.from({length:4},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:texRed,depthTest:false,depthWrite:false,fog:false,transparent:true}));s.visible=false;s.renderOrder=9;s.userData.noflash=1;scene.add(s);return s});
const arrows=Array.from({length:3},()=>{const a=el('','xoff');a.hidden=true;a.q='';return a});
const found=Array.from({length:8},()=>({e:null,left:0,d:0})),pj=new V3,fw=new V3;let soundAt=0;
// сколько секунд осталось до удара этого врага; -1 — не нападает
function threat(e,d){const q=e.k;
 if(e.atk>.33&&d<q.r+.75+1.2)return e.atk-.33;
 if(e.wind>0)return e.wind;
 if(e.leap&&e.leap.t<e.leap.d*.55)return Math.max(0,e.leap.d*.55-e.leap.t);
 if(e.spit>.22)return e.spit-.22;
 if(e.kind==='soldier'&&e.cd>0&&e.cd<.45&&d<q.range&&d>3&&!e.blind)return e.cd;
 return -1}
function hideSigns(){for(const s of signs)s.visible=false;for(const a of arrows)if(!a.hidden)a.hidden=true}
function warn(){let n=0,fresh=false;
 for(const e of foes){const p=e.m.g.position,d=Math.hypot(p.x-pos.x,p.z-pos.z),left=e.hp>0&&!e.xst&&!e.cloak&&!e.under&&Math.abs(p.y-pos.y)<2.4?threat(e,d):-1;
  if(left<0){e.xw=false;continue}if(!e.xw){e.xw=true;fresh=true}
  if(n<found.length){const f=found[n++];f.e=e;f.left=left;f.d=d}}
 if(fresh&&S.t-soundAt>.25){soundAt=S.t;snd('square',620,940,.09,.06)}
 let si=0,ai=0;camera.getWorldDirection(fw);const base=Math.atan2(fw.x,fw.z);
 // сначала самые срочные
 for(let c=0;c<n;c++){let b=-1;for(let i=0;i<n;i++)if(found[i].e&&(b<0||found[i].left<found[b].left))b=i;if(b<0)break;const{e,left,d}=found[b],p=e.m.g.position,now=left<.18;found[b].e=null;
  const y=p.y+e.k.h*1.75+.35;pj.set(p.x,y,p.z).project(camera);
  if(pj.z<1&&Math.abs(pj.x)<.92&&Math.abs(pj.y)<.9){if(si<signs.length){const s=signs[si++];s.visible=true;s.position.set(p.x,y,p.z);s.material.map=now?texNow:texRed;const k=(now?.66:.46)*clamp(camera.position.distanceTo(s.position)/6,.85,2.2);s.scale.set(k,k,1)}}
  else if(d<14&&ai<arrows.length){const a=arrows[ai++],an=Math.round((base-Math.atan2(p.x-camera.position.x,p.z-camera.position.z))*20)/20,q=an+(now?'!':'');a.hidden=false;if(a.q!==q){a.q=q;a.style.transform=`rotate(${an}rad)`;a.classList.toggle('now',now)}}}
 for(;si<signs.length;si++)signs[si].visible=false;for(;ai<arrows.length;ai++)if(!arrows[ai].hidden)arrows[ai].hidden=true}

const updPrev=update;update=function(dt){
 // сбитый стоит на месте и не начинает новых атак
 let held=null;for(const e of foes)if(e.xst>0){(held||(held=[])).push(e,e.sp);e.sp=0;e.atk=0;e.cd=Math.max(e.cd,.2);e.bite=Math.max(e.bite,.15);e.wind=0;e.lunge=Math.max(e.lunge||0,.8)}
 updPrev(dt);
 if(held)for(let i=0;i<held.length;i+=2){const e=held[i];e.sp=held[i+1];if(S.castT>0)continue;if((e.xst-=dt)<=0)e.xst=0;else if(e.hp>0)pose(e)}
 if(S.mode!=='play'||S.fin||S.clash||S.castT>0){hideSigns();return}
 warn()};

// ---------- прицел подпрыгивает от выстрела ----------
const firePrev=fire;fire=function(t){const c0=S.cool,w=S.w;firePrev(t);if(S.cool>c0&&!WPN[w]?.melee){const k=w==='shotgun'?2.4:w==='rifle'?1.35:1.75;$('cross').animate?.([{transform:`scale(${k})`},{transform:'scale(1)'}],{duration:w==='rifle'?110:220,easing:'ease-out'})}};

const clearPrev=resetCombat;resetCombat=function(){kills=series=0;killT=seriesT=-9;hideSigns();clearPrev()};
const modePrev=setMode;setMode=function(m){modePrev(m);if(m!=='play')hideSigns()};
window.XCOMBAT={stagger,hitMark,signs,arrows};
})();
