// Телефон в горизонтали: надписи не закрывают центр, метка цели не лезет на кнопки, этаж задания, подсказки новичку.
(()=>{
const css=document.createElement('style');css.textContent=`
#goal .xfl{position:absolute;top:30px;left:-80px;width:160px;text-align:center;font-weight:800;font-size:13px;color:#ffd66a;white-space:nowrap;text-shadow:0 1px 3px #000,0 0 6px #000}
#goal.xup i,#goal.xup #gd{display:none}
#goal.xup .xfl{top:-12px;font-size:14px;background:#0b0507e0;border:1px solid #ffc83d99;border-radius:99px;padding:4px 0}
#xtip{position:absolute;left:50%;translate:-50% 0;bottom:calc(env(safe-area-inset-bottom,0px) + 86px);width:max-content;max-width:min(270px,34vw);padding:6px 12px;border-radius:10px;background:#0b0507e6;border:1px solid #ffc83d99;font-size:12px;font-weight:700;line-height:1.3;text-align:center;pointer-events:none;text-wrap:balance}
@media(pointer:fine){#xtip{display:none}}
@media(orientation:landscape) and (max-height:480px){
 html body #msg:not(.bf){top:calc(env(safe-area-inset-top,0px) + 50px)!important;left:0;right:0;margin:0 auto;width:max-content;max-width:min(280px,36vw);padding:5px 12px;font-size:15px;line-height:1.25;border-radius:10px;background:#0a0406c4}
 html body #msg::after{display:none}
 html body:has(#boss:not([hidden])) #msg:not(.bf){top:calc(env(safe-area-inset-top,0px) + 100px)!important}
 html body:has(#dbar:not([hidden])) #msg:not(.bf){top:calc(env(safe-area-inset-top,0px) + 114px)!important}
 body.signing #msg{visibility:hidden}
 html body #card{top:calc(env(safe-area-inset-top,0px) + 50px);width:min(300px,38vw);padding:4px 0 6px}
 html body #card small{font-size:9px;letter-spacing:.35em}
 html body #card b{font-size:20px;letter-spacing:.03em}
 html body #card span{font-size:11px;padding:0 8px}
 html body.carding #chat{visibility:visible}
 html body #bintro{top:calc(env(safe-area-inset-top,0px) + 50px);left:31%;right:31%;padding:4px 0 6px}
 html body #bintro small{font-size:9px}html body #bintro b{font-size:22px;line-height:1.15}
 html body #task{max-width:min(32ch,31vw);font-size:13px;line-height:1.3}
 html body #chat:not([hidden]){top:var(--xchat,104px)!important;max-width:min(270px,32vw)!important;font-size:13px;line-height:1.3;padding:6px 12px!important}
 html body #kid{top:var(--xkid,104px)}
 html body #tired{top:134px}
 html body #wtip{top:calc(env(safe-area-inset-top,0px) + 126px)}
 html body #feed{top:104px;right:172px}
 html body.owmode #feed{right:270px}
}`;document.head.append(css);

const mk=(tag,id,par)=>{const e=document.createElement(tag);if(id)e.id=id;par.append(e);return e};
const goalEl=$('goal'),fl=mk('b','',goalEl);fl.className='xfl';
const tip=mk('div','xtip',$('hud'));tip.hidden=true;
const task=$('task'),chatEl=$('chat'),root=document.documentElement.style;

// ---------- на каком этаже цель ----------
let room=null,floor=0,label='',up=false,flWas='',upWas=false;
function findFloor(){room=null;if(!S.open||!window.OWROOMS)return;const g=goalPos();if(!g)return;
 const list=OWROOMS.list;let t=null;for(let i=0;i<list.length;i++){const q=list[i];if(Math.abs(q.x-g[0])<1&&Math.abs(q.z-g[1])<1){t=q;break}}
 if(!t||!t.top)return;
 const od=OPENW.data(),q=od.track&&OPENW.Q[od.track],s=q&&od.q[q.id]&&!od.q[q.id].done?OPENW.stage(q):null;
 if(s&&s.room===t)floor=s.lvl;else if(t.residents&&t.residents.length)floor=t.residents[0].f;else return;
 room=t}
function floorLabel(){up=false;if(!room){label='';return}
 const roof=room.roof&&floor===room.top,name=roof?'крыша':(floor+1)+' этаж';
 if(!room.inside){label=name;return}
 if(room.lvl===floor){label='';return}
 up=true;label=(room.lvl<floor?'▲ Выше: ':'▼ Ниже: ')+name}

// ---------- метка цели: не заезжает на джойстик, кнопки, карту и задание ----------
const v=new THREE.Vector3;
const camPrev=cam;cam=function(dt){camPrev(dt);
 const g=S.mode==='play'&&goalPos();
 if(room&&g){floorLabel()}else{label='';up=false}
 if(label!==flWas){flWas=label;fl.textContent=label}
 if(up!==upWas){upWas=up;goalEl.classList.toggle('xup',up)}
 if(!g)return;const W=VW,H=VH;if(W<=H||H>480)return;
 if(up){goalEl.style.transform=`translate(${W*.5}px,${H*.36}px)`;goalEl.style.opacity=1;return}
 camera.updateMatrixWorld();v.set(g[0],1.8,g[1]).project(camera);let x=v.x,y=v.y;const behind=v.z>1;if(behind){x=x<0?1:-1}
 let px=(x*.5+.5)*W,py=(.5-y*.5)*H;const off=behind||px<W*.07||px>W*.74;
 px=clamp(px,W*.07,W*.74);py=off?H*.54:clamp(py,H*.28,H*.54);
 if(px>W*.66)py=Math.max(py,H*.4); // под мини-картой
 if(px<W*.34)py=Math.max(py,H*.52); // под заданием и репликой
 goalEl.style.transform=`translate(${px}px,${py}px)`};

// ---------- первые подсказки в открытом мире ----------
const TEXT={start:'Жёлтый ромб — куда идти. «!» на мини-карте — человек с просьбой.',talk:'Подошли к человеку — жмите жёлтую кнопку внизу.',map:'Нажмите на мини-карту: весь город и выбор задания.',floor:'Под ромбом написан этаж. Лестницы — у боковых стен.',smash:'Машины, ящики и окна можно разбить — выпадают припасы.'};
const DUR={start:9,talk:8,map:7,floor:8,smash:7};
let cur='',curT=0,gap=2,life=0;
const seen=()=>meta.uiTips||(meta.uiTips={});
const hideTip=()=>{if(cur){seen()[cur]=1;save();cur='';gap=2.5}tip.hidden=true};
function tips(dt){life+=dt;const s=seen(),od=OPENW.data(),talking=!$('talk').hidden,hasQ=Object.keys(od.q).length>0;
 if(cur){curT+=dt;if(curT>DUR[cur]||cur==='talk'&&!talking&&curT>1||cur==='start'&&(talking&&curT>1||hasQ&&curT>3)){hideTip()}else return}
 if((gap-=dt)>0)return;
 const next=!s.talk&&talking&&!hasQ?'talk':!s.start&&!hasQ?'start':!s.map&&hasQ?'map':!s.floor&&room&&label?'floor':!s.smash&&life>35?'smash':'';
 if(next){cur=next;curT=0;tip.textContent=TEXT[next];tip.hidden=false}}

// ---------- ход ----------
let slow=0,chatTop=0,kidTop=0,boxWas=null;
const updPrev=update;update=function(dt){updPrev(dt);if(S.mode!=='play')return;
 if((slow-=dt)<=0){slow=.35;findFloor();
  // реплика и полоска Тимки — сразу под заданием, как бы длинно оно ни было
  const kid=$('kid'),has=kid&&!kid.hidden,key=task.textContent+has+task.hidden+innerWidth;if(key!==boxWas){boxWas=key;const b=task.textContent?task.offsetTop+task.offsetHeight+6:64;
  const k=Math.max(64,b),c=Math.max(96,b+(has?30:0));if(c!==chatTop){chatTop=c;root.setProperty('--xchat',c+'px')}if(k!==kidTop){kidTop=k;root.setProperty('--xkid',k+'px')}}}
 if(S.open)tips(dt);else if(!tip.hidden){tip.hidden=true;cur=''}};
const clearPrev=resetCombat;resetCombat=function(){clearPrev();room=null;label=flWas='';fl.textContent='';up=upWas=false;goalEl.classList.remove('xup');tip.hidden=true;cur='';gap=2;life=0};
})();
