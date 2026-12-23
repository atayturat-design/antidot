// Музыка и звуки: всё синтезируется на лету.
const $=i=>document.getElementById(i);
let ac,noise,bus,wet,musG;
const opt={snd:true,mus:true};
function audio(){if(ac){if(ac.state!=='running')ac.resume();return}try{ac=new(window.AudioContext||webkitAudioContext)()}catch{return}
 noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 bus=ac.createDynamicsCompressor();bus.connect(ac.destination);const n=ac.sampleRate*2.6,ir=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const q=ir.getChannelData(c);for(let i=0;i<n;i++)q[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.8)}
 wet=ac.createConvolver();wet.buffer=ir;const w=ac.createGain();w.gain.value=.5;wet.connect(w);w.connect(bus);musG=ac.createGain();musG.gain.value=opt.mus?.8:0;musG.connect(bus);musG.connect(wet)}
function snd(type,f0,f1,t,v,echo){if(!ac||!opt.snd)return;const n=ac.currentTime,g=ac.createGain();g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+t);g.connect(bus);if(echo)g.connect(wet);let s;if(type==='noise'){s=ac.createBufferSource();s.buffer=noise;const f=ac.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(f0,n);f.frequency.exponentialRampToValueAtTime(f1,n+t);s.connect(f);f.connect(g)}else{s=ac.createOscillator();s.type=type;s.frequency.setValueAtTime(f0,n);s.frequency.exponentialRampToValueAtTime(f1,n+t);s.connect(g)}s.start(n);s.stop(n+t)}
const SFX={shot(){snd('noise',3200,300,.13,.2,1);snd('square',190,60,.07,.05)},gun2(){snd('noise',2400,120,.38,.42,1);snd('square',120,35,.2,.16)},hit(){snd('triangle',420,160,.06,.1)},die(){snd('sawtooth',170,40,.28,.08)},boom(){snd('noise',900,50,.9,.5,1);snd('sine',110,30,.6,.4)},hurt(){snd('square',150,70,.16,.12)},jump(){snd('sine',240,430,.12,.06)},pick(){snd('sine',520,1040,.25,.12,1);snd('sine',780,1560,.35,.07,1)},heal(){snd('sine',520,1040,.25,.12)},spit(){snd('sine',620,220,.2,.08)},
 radio(){snd('noise',5200,1800,.35,.05)},door(){snd('noise',500,120,.5,.22,1);snd('triangle',95,50,.3,.2)},growl(){snd('sawtooth',95,48,1,.16,1);snd('noise',600,120,.9,.12,1)},heart(){snd('sine',62,40,.16,.5);setTimeout(()=>snd('sine',55,36,.2,.4),190)},crash(){snd('noise',5000,90,1.1,.6,1);snd('sawtooth',220,40,.7,.25,1)},hitT(){snd('sine',70,32,2.2,.5,1);snd('noise',400,40,1.6,.3,1)},step(){snd('noise',420,120,.09,.07)},glass(){snd('triangle',2400,1800,.4,.06,1)}};
// аккорды в нотах MIDI
const TR={
 sad:{b:66,c:[[57,60,64],[53,57,60],[48,55,64],[55,59,62]],pad:.045,piano:[0,2,1,2,0,2,1,2],pv:.11},
 tense:{b:80,c:[[45,52,57],[45,51,57],[44,51,56],[45,52,58]],pad:.05,pulse:.12},
 fight:{b:126,c:[[45,52,57],[45,52,60],[41,48,56],[43,50,59]],pad:.03,pulse:.13,drum:1},
 boss:{b:142,c:[[38,45,50],[38,44,50],[41,48,53],[37,44,49]],pad:.04,pulse:.17,drum:2},
 hope:{b:72,c:[[53,60,65,69],[55,62,67,71],[57,64,69,72],[48,60,64,67]],pad:.05,piano:[0,1,2,3,2,1,2,3],pv:.12},
 run:{b:150,c:[[45,52,57],[41,48,53],[48,55,60],[43,50,55]],pad:.04,pulse:.14,drum:1,piano:[2,1,0,1,2,1,0,1],pv:.06}};
const Music={n:null,s:0,at:0,play(n){if(n===this.n)return;this.n=n;this.s=0;this.at=0},
 note(type,m,t,l,v,cut=1200,att=.01){const o=ac.createOscillator(),g=ac.createGain(),f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=cut;o.type=type;o.frequency.value=440*2**((m-69)/12);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+att);g.gain.exponentialRampToValueAtTime(.0008,t+l);o.connect(f);f.connect(g);g.connect(musG);o.detune.value=Math.random()*10-5;o.start(t);o.stop(t+l+.05)},
 hit(t,f,l,v){const s=ac.createBufferSource(),g=ac.createGain(),q=ac.createBiquadFilter();s.buffer=noise;q.type=f>3000?'highpass':'lowpass';q.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+l);s.connect(q);q.connect(g);g.connect(musG);s.start(t,Math.random());s.stop(t+l)},
 tick(){if(!ac||ac.state!=='running'||!opt.mus||!this.n)return;const T=TR[this.n],e=30/T.b;if(this.at<ac.currentTime)this.at=ac.currentTime+.06;
  while(this.at<ac.currentTime+.25){const i=this.s%8,c=T.c[(this.s>>3)%T.c.length],t=this.at;
   if(i===0&&T.pad){for(const m of c)for(const d of['sawtooth','triangle'])this.note(d,m,t,e*9,T.pad,620,e*1.6);this.note('sine',c[0]-12,t,e*8,.16,400,.05)}
   if(T.piano){const m=c[T.piano[i]%c.length]+12;if(i%2===0||Math.random()<.75)this.note('triangle',m,t,1.7,T.pv*(i?0.7:1),2600)}
   if(T.pulse)this.note('sawtooth',c[0]-(i%4===3?0:12),t,e*.8,T.pulse,i%2?300:520);
   if(T.drum){if(i%4===0||(T.drum>1&&i===3)){this.note('sine',34,t,.22,.5,300);this.hit(t,160,.1,.3)}if(i%4===2)this.hit(t,1700,.16,.16);if(i%2)this.hit(t,6000,.04,.045)}
   this.s++;this.at+=e}}};
setInterval(()=>Music.tick(),90);
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume()});
