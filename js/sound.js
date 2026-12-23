// Звуки оружия, крови и криков, плюс своя музыка для боссов и боя. Всё синтезируется на лету.
(()=>{
let last={};const gate=(k,ms)=>{const n=performance.now();if(n-(last[k]||0)<ms)return false;last[k]=n;return true};
// голос: пила с дрожью через «горло»
function voice(f0,f1,len,vol,form=900,vib=14,echo=true){if(!ac||!opt.snd)return;const n=ac.currentTime,o=ac.createOscillator(),l=ac.createOscillator(),lg=ac.createGain(),f=ac.createBiquadFilter(),g=ac.createGain();
 o.type='sawtooth';o.frequency.setValueAtTime(f0,n);o.frequency.exponentialRampToValueAtTime(f1,n+len);l.frequency.value=vib;lg.gain.value=f0*.08;l.connect(lg);lg.connect(o.frequency);f.type='bandpass';f.Q.value=2.2;f.frequency.setValueAtTime(form*1.5,n);f.frequency.exponentialRampToValueAtTime(form*.6,n+len);
 g.gain.setValueAtTime(.001,n);g.gain.exponentialRampToValueAtTime(vol,n+.03);g.gain.exponentialRampToValueAtTime(.001,n+len);o.connect(f);f.connect(g);g.connect(bus);if(echo)g.connect(wet);o.start(n);l.start(n);o.stop(n+len);l.stop(n+len)}
const later=(ms,f)=>setTimeout(f,ms);
Object.assign(SFX,{
 slash(){const k=S.w;if(k==='katana'){snd('noise',9000,2500,.16,.3,1);snd('triangle',3400,2100,.28,.05,1)}else if(k==='axe'){snd('noise',1500,200,.3,.34);snd('sine',150,60,.2,.14)}else{snd('noise',7000,1800,.09,.24);snd('square',900,500,.04,.03)}},
 slam(){snd('sine',90,28,.6,.6,1);snd('noise',700,60,.5,.4,1)},
 twang(){snd('triangle',520,130,.16,.2);snd('noise',6000,900,.08,.16)},
 flesh(){if(!gate('flesh',60))return;snd('noise',1100,120,.16,.34);snd('sine',170,55,.11,.2);later(35,()=>snd('noise',2600,300,.09,.16))},
 drip(){if(!gate('drip',220))return;for(let i=0;i<3;i++)later(60+i*75+Math.random()*40,()=>snd('sine',700+Math.random()*500,180,.07,.05,1))},
 crack(){snd('noise',3500,900,.05,.25);later(40,()=>snd('noise',1800,300,.08,.2))},
 die(){if(!gate('die',90))return;const h=Math.random();voice(160+h*220,50+h*40,.45+h*.3,.16,700+h*700,9+h*14);SFX.drip()},
 scream(){voice(620,300,1.1,.22,1600,22);voice(830,420,.9,.1,2200,31)},
 growl(){voice(110,55,1,.24,420,11);snd('noise',600,110,.9,.1,1)},
 snarl(){if(!gate('snarl',260))return;voice(230+Math.random()*90,90,.32,.17,900,28,false)},
 hurt(){voice(240,120,.24,.2,800,8,false);snd('square',150,70,.12,.08)},
 roar(){voice(150,38,1.6,.34,480,7);voice(95,30,1.8,.3,260,5);snd('noise',900,60,1.5,.28,1)},
 moan(){if(!gate('moan',900))return;voice(120+Math.random()*60,75,.9,.07,500,5)},
 cackle(){for(let i=0;i<4;i++)later(i*110,()=>voice(420-i*40,300-i*30,.1,.13,1500,35,false))},
 zap(){snd('square',1800,90,.2,.12,1);snd('noise',8000,500,.25,.22,1)},
 ice(){snd('triangle',3200,1400,.3,.08,1);snd('noise',9000,4000,.2,.12,1)}});
// телефон: играть и в беззвучном режиме (iPhone) и включать звук на любое касание
try{navigator.audioSession.type='playback'}catch{}
for(const ev of['pointerup','touchend','click','keydown'])addEventListener(ev,()=>{if(!document.hidden)audio()},true);
// стоны из темноты
let t=4;const updPrev=update;update=function(dt){updPrev(dt);if(S.mode!=='play')return;if((t-=dt)<0){t=2.5+Math.random()*3;if(foes.some(e=>!e.k.fixed&&e.m.g.position.distanceTo(pos)<18))SFX.moan()}
 const want=S.bossDom>0&&S.bossE?'b_'+S.bossE.kind:DOMAIN.active()?'domain':null;
 if(want){if(Music.n!==want){if(Music.n&&!TR[Music.n]?.temp)Music.back=Music.n;Music.play(want)}}else if(TR[Music.n]?.temp)Music.play(Music.back||'fight')};
// свои темы: боссы и «внутри территории»
const boss=(b,c,drum=2,pulse=.17)=>({b,c,pad:.04,pulse,drum,piano:[0,1,2,1,0,2,1,2],pv:.07,temp:1});
Object.assign(TR,{
 domain:{b:112,c:[[50,57,62],[48,55,60],[46,53,58],[45,52,57]],pad:.07,pulse:.1,drum:1,piano:[0,1,2,3,2,3,1,2],pv:.1,temp:1},
 b_alpha:boss(150,[[40,47,52],[40,46,52],[43,50,55],[38,45,50]]),
 b_butcher:boss(118,[[33,40,45],[34,41,46],[33,40,45],[36,43,48]],2,.22),
 b_driver:boss(172,[[38,45,50],[38,45,51],[41,48,53],[37,44,49]],2,.15),
 b_chief:boss(132,[[42,48,54],[41,47,53],[43,49,55],[40,46,52]],1,.14),
 b_boss:boss(140,[[45,52,57],[41,48,53],[43,50,55],[40,47,52]]),
 b_zarubin:boss(164,[[37,44,49],[38,45,50],[36,43,48],[39,46,51]],2,.2)});
// мелодия поверх боя и меню
const tickPrev=Music.tick.bind(Music);let ms=0;Music.tick=function(){const s0=this.s;tickPrev();if(this.s===s0||!ac||!opt.mus)return;const T=TR[this.n];if(!T||!(T.drum))return;
 while(ms<this.s){const i=ms++%32,c=T.c[(ms>>3)%T.c.length];if(i%4===0&&i<24){const m=c[[2,1,2,0,1,2][i/4]]+24;this.note('square',m,this.at-.02,.34,.028,1800)}}if(this.s<ms)ms=this.s};
})();
