// Звук мира: шаги по поверхностям, фон улицы и комнат, двери, стоны за спиной, слышное на телефоне сердце.
// Всё синтезируется на лету или берётся из имеющихся записей. Выключается общей настройкой звука.
(()=>{
const live=()=>ac&&noise&&opt.snd&&ac.state==='running';
const count={step:{},door:0,creak:0,behind:0,warn:0,event:0,beat:0,land:0}; // для проверки

// общий выход: сухой и с эхом
let out=null;
function nodes(){if(out||!ac||!noise)return!!out;out=ac.createGain();out.connect(bus);return true}

// короткий шум через фильтр
function nb(type,f,dur,vol,q=1,delay=0,echo=0){const n=ac.currentTime+delay,s=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain();
 s.buffer=noise;fl.type=type;fl.frequency.value=f;fl.Q.value=q;g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(vol,n+.005);g.gain.exponentialRampToValueAtTime(.0001,n+dur);
 s.connect(fl);fl.connect(g);g.connect(out);if(echo)g.connect(wet);s.start(n,Math.random()*(2-dur-.05>0?2-dur-.05:0));s.stop(n+dur+.02)}
// короткий тон
function os(type,f0,f1,dur,vol,delay=0,echo=0,atk=.005){const n=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,n);o.frequency.exponentialRampToValueAtTime(f1,n+dur);
 g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(vol,n+atk);g.gain.exponentialRampToValueAtTime(.0001,n+dur);o.connect(g);g.connect(out);if(echo)g.connect(wet);o.start(n);o.stop(n+dur+.02)}
const R=(a,b)=>a+Math.random()*(b-a);
// скрип дерева или петель: пила, дрожащая в узкой полосе
function creak(vol,dur,f=420,echo=1){const n=ac.currentTime,o=ac.createOscillator(),fl=ac.createBiquadFilter(),g=ac.createGain();o.type='sawtooth';
 o.frequency.setValueAtTime(R(55,75),n);for(let i=1;i<=5;i++)o.frequency.linearRampToValueAtTime(R(45,130),n+dur*i/5);
 fl.type='bandpass';fl.Q.value=9;fl.frequency.setValueAtTime(f*R(1.6,2),n);fl.frequency.linearRampToValueAtTime(f*R(2.6,3.4),n+dur);
 g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(vol,n+dur*.3);g.gain.exponentialRampToValueAtTime(.0001,n+dur);o.connect(fl);fl.connect(g);g.connect(out);if(echo)g.connect(wet);o.start(n);o.stop(n+dur+.02)}

// ---------- где стоит герой ----------
const FH=3,WILD=/forest|park|rangers|graves|private|stadium|dump/,HALL=/metro|lab|hospital|archive/;
let tower=null; // здание из OWROOMS, внутри которого герой
const lvlName=()=>!S.open&&!S.surv&&CH[S.ch]?CH[S.ch].level:'';
function surface(){
 if(S.open){
  if(tower){const roof=tower.roof&&tower.lvl===tower.top&&Math.abs(pos.y-tower.top*FH)<.2;
   if(tower.top&&Math.abs(pos.y-Math.round(pos.y/FH)*FH)>.12)return'stair';return roof?'roof':'wood'}
  if(S.houseRoom)return'wood';
  const d=OPENW.distAt?.(pos.x,pos.z);return d&&WILD.test(d.id||d)?'soil':'street'}
 if(S.domain>0||S.bossDom>0)return'street';
 const l=lvlName();return l==='forest'?'soil':l==='home'?'wood':HALL.test(l)?'hall':'street'}
const inside=()=>S.open?!!(S.houseRoom||tower&&!(tower.roof&&tower.lvl===tower.top)):HALL.test(lvlName())||lvlName()==='home';

// ---------- шаги ----------
let foot=1;
function step(k,hard=1){if(!live()||!nodes())return;foot=-foot;const p=1+foot*.05+R(-.05,.05),v=hard*R(.85,1.1);count.step[k]=(count.step[k]||0)+1;
 if(k==='wood'){os('triangle',190*p,80,.09,.13*v);nb('lowpass',900*p,.07,.14*v);if(Math.random()<.09)creak(.05*v,R(.25,.45))}
 else if(k==='stair'){os('triangle',260*p,120,.11,.15*v,0,1);nb('bandpass',620*p,.11,.2*v,5,0,1);nb('highpass',3000,.02,.04*v)}
 else if(k==='soil'){nb('lowpass',750*p,.12,.2*v);nb('highpass',4200*p,.09,.03*v,1,.02);os('sine',120*p,60,.08,.08*v)}
 else if(k==='roof'){nb('bandpass',3100*p,.06,.11*v,1.5);nb('bandpass',1900*p,.07,.08*v,2,.035);os('sine',140*p,70,.08,.09*v)}
 else{const h=k==='hall';nb('bandpass',1700*p,.045,.12*v,1.6,0,h);nb('lowpass',420*p,.08,.19*v,1,0,h);os('sine',150*p,65,.06,.07*v)}
 if(rain.visible&&(k==='street'||k==='soil'||k==='roof'))nb('highpass',2600*p,.13,.06*v,1,.015)}
let last=0,air=0;
const camPrev=cam;cam=function(dt){camPrev(dt);if(S.mode!=='play'){last=CAM.step;air=0;return}
 if(S.ground===false){air+=dt;return}
 if(air>.3){count.land++;step(surface(),2.1)}air=0;
 if(CAM.step!==last){last=CAM.step;if(!S.dash&&!S.ride&&Math.hypot(vel.x,vel.z)>2)step(surface())}};

// ---------- двери ----------
function doorOpen(){if(!live()||!nodes())return;count.door++;nb('bandpass',2200,.04,.16,4);creak(.13,R(.45,.7),430)}
function doorShut(){if(!live()||!nodes())return;count.door++;creak(.06,.28,380);os('sine',110,48,.18,.3,.26,1);nb('lowpass',600,.14,.22,1,.26,1);nb('bandpass',2600,.035,.12,5,.3)}
const seen=new WeakMap;
function doors(){if(!window.OWROOMS)return;tower=null;
 for(const h of window.OWBREAK?.houses||[]){const o=h.open>.12,was=seen.get(h);seen.set(h,o);
  if(was!==undefined&&o!==was&&Math.hypot(pos.x-h.x,pos.z-h.z)<9)o?doorOpen():doorShut()}
 for(const t of OWROOMS.list){const dx=pos.x-t.x,dz=pos.z-t.z;if(Math.abs(dx)>16||Math.abs(dz)>16){seen.delete(t);continue}
  if(t.inside)tower=t;
  if(!t.leaf)continue;const[x,z]=OWROOMS.W(t,0,t.HD),near=Math.hypot(pos.x-x,pos.z-z)<4.5,st_=t.inside?2:t.leaf.visible?0:1,was=seen.get(t);seen.set(t,st_);
  if(was===undefined||was===st_||!near)continue;
  if(was===0&&st_===1)doorOpen();else if(was===1&&st_===0)doorShut();else if(was===2&&st_===1)doorOpen()}}

// ---------- фон: постоянные слои ----------
let beds=null;
function loop(type,f,q){const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;s.loop=true;fl.type=type;fl.frequency.value=f;fl.Q.value=q;g.gain.value=0;s.connect(fl);fl.connect(g);g.connect(out);s.start(0,Math.random()*1.5);return{fl,g}}
function makeBeds(){beds={room:loop('lowpass',170,.7),gust:loop('bandpass',620,2.2),rain:loop('highpass',1800,.5)};
 const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=.13;lg.gain.value=260;l.connect(lg);lg.connect(beds.gust.fl.frequency);l.start()}
const set=(q,v)=>q.g.gain.setTargetAtTime(v,ac.currentTime,.45);

// ---------- фон: редкие события ----------
function caw(){const n=1+(Math.random()*3|0),f=R(520,640);for(let i=0;i<n;i++){os('sawtooth',f,f*.72,.17,.022,i*.27,1,.03);os('square',f*1.5,f*1.1,.14,.007,i*.27,1,.03)}}
const OUT=[caw,
 ()=>{const f=R(320,520);os('triangle',f,f*.98,1.3,.04,0,1);os('triangle',f*2.76,f*2.7,.6,.015,0,1);nb('bandpass',f*4,.12,.05,6,0,1)}, // железо вдали
 ()=>{for(let i=0;i<3;i++){nb('lowpass',900,.16,.07,1,i*R(.14,.2),1)}},                                          // далёкая стрельба
 ()=>{for(let i=0;i<7;i++)nb('bandpass',R(900,1600),.05,.035,7,i*R(.07,.12),1)}];                                   // лист на крыше
const WOODS=[caw,()=>{os('sine',390,370,.35,.04,0,1,.08);os('sine',340,310,.7,.045,.5,1,.12)},()=>{nb('bandpass',1900,.05,.12,3,0,1);nb('bandpass',1200,.09,.08,2,.07,1)}];
const IN=[()=>creak(.055,R(.6,1.2),300),
 ()=>{const f=R(900,1300);os('sine',f,f*.55,.09,.05,0,1);os('sine',f*1.12,f*.6,.08,.03,R(.4,.8),1)},                // капля
 ()=>{os('sine',80,45,.25,.16,0,1);nb('lowpass',300,.22,.16,1,0,1);if(Math.random()<.6){os('sine',75,42,.22,.11,.42,1);nb('lowpass',260,.2,.11,1,.42,1)}}, // стук наверху
 ()=>{for(let i=0;i<3;i++){os('triangle',R(230,260),220,.1,.05,i*.19,1);nb('bandpass',1500,.03,.05,6,i*.19,1)}}];   // труба
let evT=5,prevK=-1;
function events(dt,isIn){if((evT-=dt)>0)return;evT=R(6,13);const d=S.open&&OPENW.distAt?.(pos.x,pos.z),list=isIn?IN:d&&WILD.test(d.id||d)||lvlName()==='forest'?WOODS:OUT;
 let k=Math.random()*list.length|0;if(k===prevK)k=(k+1)%list.length;prevK=k;count.event++;list[k]()}

// ---------- стоны за спиной ----------
function far(name,vol,rate,pan,cut,echo){const b=window.SAMPLES?.BUF[name];if(!b){SFX.moan();return}
 const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;s.playbackRate.value=rate;f.type='lowpass';f.frequency.value=cut;g.gain.value=vol;s.connect(f);f.connect(g);
 let to=g;if(ac.createStereoPanner){to=ac.createStereoPanner();to.pan.value=pan;g.connect(to)}to.connect(out);if(echo)to.connect(wet);s.start()}
let moanT=4,warnT=0,ghostT=25;
function behind(dt){moanT-=dt;warnT-=dt;ghostT-=dt;const fx=Math.sin(S.yaw),fz=Math.cos(S.yaw);let best=null,bd=24,side=0;
 for(const e of foes){if(e.k.fixed)continue;const p=e.m.g.position,dx=p.x-pos.x,dz=p.z-pos.z,d=Math.hypot(dx,dz);if(d>=bd||d<.5||Math.abs(p.y-pos.y)>2.2)continue;if((dx*fx+dz*fz)/d>-.35)continue;best=e;bd=d;side=clamp((dz*fx-dx*fz)/d,-1,1)}
 if(best){ghostT=Math.max(ghostT,15);
  if(bd<6&&warnT<=0){warnT=7;moanT=Math.max(moanT,3);count.warn++;far(Math.random()<.5?'snarl':'growl',.34,R(.8,.95),side*.85,2600,0)}
  else if(bd>=6&&moanT<=0){moanT=R(5,9);count.behind++;far(Math.random()<.65?'moan':'die2',.34*(1-bd/32),R(.6,.78),side*.85,1000,1)}}
 else if(S.open&&ghostT<=0&&!tower&&!S.houseRoom){ghostT=R(25,50);count.behind++;far('moan',.07,R(.5,.62),R(-.9,.9),600,1)}}

// ---------- ход ----------
const updPrev=update;update=function(dt){updPrev(dt);if(S.mode!=='play')return;
 if(S.open)doors();else tower=null;
 if(!live()||!nodes())return;const isIn=inside();
 if(!(S.domain>0||S.bossDom>0||window.DOMAIN?.active?.())){events(dt,isIn);behind(dt)}};
// слои живут своим таймером, чтобы стихать на паузе и при выключенном звуке
setInterval(()=>{if(!ac||ac.state!=='running'||!nodes())return;const play_=S.mode==='play';
 out.gain.setTargetAtTime(opt.snd&&play_?1:0,ac.currentTime,play_?.05:.15);if(!opt.snd)return;if(!beds)makeBeds();
 const dom=S.domain>0||S.bossDom>0,isIn=play_&&inside(),on=play_&&!dom,hurt_=S.hp>0&&S.hp<st.max*.3?.45:1;
 const high=on&&S.open&&tower&&!isIn?1:0; // крыша
 window.SND_IN=isIn?1:0;
 set(beds.room,on&&isIn?.11*hurt_:0);
 set(beds.gust,on&&!isIn?(high?.075:.026)*hurt_:0);
 beds.rain.fl.frequency.setTargetAtTime(isIn?350:1800,ac.currentTime,.3);beds.rain.fl.type=isIn?'lowpass':'highpass';
 set(beds.rain,on&&rain.visible?(isIn?.07:.022)*hurt_:0)},250);

// ---------- сердце: бой сердца из ui2 ниже 60 Гц, телефон его не играет — добавляем слышимую часть ----------
const tonePrev=tone;tone=function(type,f0,f1,dur,vol,delay=0,echo){tonePrev.apply(this,arguments);
 if(type==='sine'&&(f0===66&&f1===38||f0===58&&f1===34)&&live()&&nodes()&&S.mode==='play'){count.beat++;os('triangle',f0*2.7,f1*1.9,.13,vol*.6,delay);nb('lowpass',420,.07,vol*.55,1,delay)}};

window.XSOUND={count,surface,inside,step,doorOpen,doorShut,get beds(){return beds},get out(){return out}};
})();
