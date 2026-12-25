// Новые звуки: бензопила — работающий мотор, катана — звон стали и свист.
(()=>{
const on=()=>ac&&opt.snd;
const env=(g,t,v,d)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d)};
let noise=null;const nz=()=>{if(noise)return noise;noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return noise};
// свист лезвия: шум через узкий фильтр, который проносится вниз
function swish(t,f0,f1,v,d,q=2.5){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nz();f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);env(g,t,v,d);s.connect(f);f.connect(g);g.connect(bus);s.start(t,Math.random()*.5,d+.05)}
// звон клинка: несколько негармоничных тонов с долгим хвостом
function ring(t,base,v,d){for(const[k,w,l]of[[1,1,1],[1.51,.7,.8],[2.27,.45,.6],[3.13,.25,.4]]){const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=base*k*(1+Math.random()*.012);env(g,t,v*w,d*l);o.connect(g);g.connect(bus);g.connect(wet);o.start(t);o.stop(t+d*l+.05)}}
const slashPrev=SFX.slash;SFX.slash=function(...q){if(S.w!=='katana'||!on())return slashPrev?.(...q);const t=ac.currentTime;swish(t,7500,900,.5,.2);swish(t+.02,11000,4000,.18,.16,6);ring(t+.05,1760+Math.random()*180,.06,.6)};
let cutAt=0;const dmgPrev=damage;damage=function(e,d,o={}){const was=e.hp;dmgPrev(e,d,o);if(S.w==='katana'&&o.melee&&e.hp<was&&on()&&S.t>cutAt){cutAt=S.t+.07;const t=ac.currentTime;swish(t,2600,300,.55,.13,1.2);ring(t,2650,.035,.3)}};
// ---- мотор пилы: один на всю игру, живёт, пока пила в руках ----
let M_=null;
function start(){const t=ac.currentTime,out=ac.createGain(),lp=ac.createBiquadFilter(),sh=ac.createWaveShaper(),am=ac.createGain(),lfo=ac.createOscillator(),depth=ac.createGain(),o1=ac.createOscillator(),o2=ac.createOscillator(),ns=ac.createBufferSource(),nf=ac.createBiquadFilter(),ng=ac.createGain();
 const c=new Float32Array(256);for(let i=0;i<256;i++){const x=i/128-1;c[i]=Math.tanh(x*4)}sh.curve=c;
 o1.type='sawtooth';o2.type='square';o1.frequency.value=58;o2.frequency.value=29.3;lfo.type='square';lfo.frequency.value=17;depth.gain.value=.45;am.gain.value=.55;lfo.connect(depth);depth.connect(am.gain);
 ns.buffer=nz();ns.loop=true;nf.type='bandpass';nf.frequency.value=2400;nf.Q.value=.9;ng.gain.value=.05;
 o1.connect(sh);o2.connect(sh);sh.connect(am);ns.connect(nf);nf.connect(ng);ng.connect(am);lp.type='lowpass';lp.frequency.value=900;am.connect(lp);lp.connect(out);out.gain.value=.0001;out.connect(bus);
 for(const n of[lfo,o1,o2,ns])n.start(t);M_={out,lp,o1,o2,lfo,ng,nf,list:[lfo,o1,o2,ns],idle:0}}
function set(p,v,k=.05){p.setTargetAtTime(v,ac.currentTime,k)}
function stop(){if(!M_)return;const m=M_;M_=null;m.out.gain.cancelScheduledValues(ac.currentTime);m.out.gain.setTargetAtTime(.0001,ac.currentTime,.05);for(const n of m.list)n.stop(ac.currentTime+.3);setTimeout(()=>m.out.disconnect(),400)}
let revAt=-9;SFX.sawRev=()=>{revAt=S.t};
function tick(){const hold=on()&&S.w==='saw'&&S.mode==='play';if(!hold){stop();return}if(!M_)start();
 const cut=S.sawT>S.t,bite=S.sawBite>S.t,rv=S.t-revAt<.5,f=bite?84:cut||rv?122:52,j=Math.sin(S.t*41)*(bite?9:3);
 set(M_.o1.frequency,f+j);set(M_.o2.frequency,(f+j)*.505);set(M_.lfo.frequency,bite?27:cut||rv?34:14);set(M_.lp.frequency,bite?1900:cut||rv?2600:700);set(M_.ng.gain,bite?.5:cut||rv?.16:.03);set(M_.nf.frequency,bite?1300:2600);set(M_.out.gain,bite?.3:cut||rv?.22:.06)}
const updPrev=update;update=function(dt){updPrev(dt);tick()};
const modePrev=setMode;setMode=function(m){modePrev(m);if(m!=='play')stop()};
addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
window.SAWSND={get on(){return !!M_}};
})();
