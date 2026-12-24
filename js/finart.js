// Добивания: три новых приёма, «удар-кадр», росчерк туши и кровь вокруг на последнем ударе.
(()=>{
const{cut,hit,chest,side,fwd}=FIN,{P,slashEv,blow,dust,kill,add}=FIN2,{tune,S_}=FIN3,H=Math.PI/2;
const stab=(t,h)=>[t,f=>{const c=chest(f);c.y+=h;bolt(new V3(pos.x,c.y,pos.z),c.clone().addScaledVector(fwd(f),.55),boltBlue,.025,.1,.02);hit(f,.55,fwd(f));SFX.slash()}];

add('Алый полумесяц','katana',1.6,[[0,H*.8,3.6,.55,1.2,56],[.5,-H*.9,3,1.9,1,44],[1.05,H*1.15,4.6,.45,1.25,60],[1.6,H*.45,3,1.4,1.2,42]],
 [slashEv(.34,.9,1,3),slashEv(.66,-.9,1,3),slashEv(.98,0,1.2,3.8),dust(1.2),kill(1.6,{cuts:[.5,-.5,0],rip:['head','s1'],melee:'katana',pw:2.6})],()=>[0,1.15],
 [P(0),P(.2,{w:[-.45,.55,.1],r:[-.6,-1.8,-1.4],t:[.2,-.75,0],y:-.25,l:[-1,1.1,.5,.4]}),P(.34,{w:[.2,.25,.45],r:[.3,1.5,-1.4],t:[.3,.7,0],y:-.3,l:[-1,1.1,.5,.4]}),
  P(.52,{w:[.3,.6,.15],r:[-.6,1.8,1.4],t:[0,.8,0],y:-.15}),P(.66,{w:[-.3,.2,.45],r:[.3,-1.6,1.4],t:[.3,-.7,0],y:-.3,l:[.5,.3,-1,1.1]}),
  P(.84,{w:[-.5,.4,.05],r:[0,-1.9,-1.4],t:[.1,-.95,0],y:-.3}),P(.98,{w:[.25,.4,.45],r:[0,1.7,-1.4],t:[.2,.95,0],y:-.2,l:[-.8,.9,.4,.3]}),
  P(1.22,{w:[-.06,.9,.1],r:[-2.4,0,0],t:[-.4,0,0],y:.45,l:[-1.1,1.6,-.2,1.2]}),P(1.45,{w:[-.06,1,.15],r:[-2.2,0,0],t:[-.45,0,0],y:.75,l:[-1.1,1.6,-.2,1.2]}),
  P(1.6,{w:[-.05,.2,.6],r:[.7,0,0],t:[.65,0,0],y:-.42,l:[-1.2,1.4,.7,.9]}),P(2.1,{w:[-.42,.06,.2],r:[1.1,-.4,0],t:[.2,-.2,0],y:-.2,h:.4}),P(2.9,{w:[-.4,.04,.12],r:[1,-.35,0],t:[0,-.25,0],h:.6})]);
tune({two:[-.16,t=>t>1.15&&t<1.9?1:0],hits:[S_(.34,{d:[.45,0,.9],s:[1,-.5],L:.75}),S_(.66,{d:[-.45,0,.9],s:[-1,-.5],L:.75}),S_(.98,{d:[.4,0,.92],s:[1,0],L:.75}),S_(1.6,{h:.2,d:[0,-.6,.8],s:[0,-1],L:.8,hold:.08})]});

add('Приговор','axe',1.55,[[0,H,3.6,.5,1.3,56],[.5,H*.35,3.2,.45,1.4,52],[1.0,-H,4.4,2.6,1,50],[1.55,H*.8,3,.6,.9,56]],
 [blow(.3,1,f=>side(f,1)),blow(.62,1,f=>side(f,-1)),dust(1.05),kill(1.55,{cuts:[1.57],rip:['head','s0'],melee:'axe',pw:2.8,up:true})],()=>[0,1],
 [P(0),P(.18,{w:[-.45,.3,.1],r:[-.2,-1.6,0],t:[.2,-.7,0],y:-.2}),P(.3,{w:[.1,.2,.45],r:[.2,1.2,0],t:[.35,.55,0],y:-.3,l:[-.8,.9,.4,.3]}),
  P(.48,{w:[.3,.35,.2],r:[-.2,1.7,0],t:[.15,.8,0],y:-.2}),P(.62,{w:[-.35,.35,.45],r:[.1,-1.1,0],t:[.2,-.55,0],y:-.2,l:[.4,.3,-.8,.9]}),
  P(.85,{w:[-.18,.15,.2],r:[.9,0,0],t:[.55,0,0],y:-.45,l:[-1,1.6,.4,1.3]}),P(1.15,{w:[-.06,1,.0],r:[-2.6,0,0],t:[-.45,0,0],y:1.1,l:[-1.2,1.7,-.4,1.3]}),
  P(1.4,{w:[-.06,1.02,.05],r:[-2.6,0,0],t:[-.5,0,0],y:.9,l:[-1.2,1.7,-.4,1.3]}),P(1.55,{w:[-.05,.2,.6],r:[.6,0,0],t:[.7,0,0],y:-.45,l:[-1.2,1.4,.7,.9]}),
  P(2,{w:[-.1,.15,.55],r:[.8,0,0],t:[.5,0,0],y:-.4,l:[-1.2,1.4,.7,.9]}),P(2.45,{w:[-.4,.35,.1],r:[-1.4,0,-.3],t:[0,-.2,0],h:.4}),P(2.9,{w:[-.4,.35,.1],r:[-1.4,0,-.3],t:[0,-.25,0],h:.6})]);
tune({two:[.2,t=>t<2.1?1:0],hits:[S_(.3,{d:[.45,0,.9],s:[1,0],L:.55}),S_(.62,{d:[-.45,0,.9],s:[-1,0],L:.55}),S_(1.55,{h:.3,d:[0,-.6,.8],s:[0,-1],L:.55,hold:.2,in:.12})]});

add('Алый ливень','knife',1.5,[[0,H*.95,2.8,1.5,1.1,42],[.45,-H*.9,2.6,.7,1.1,50],[.85,H*.6,2.4,2,1,40],[1.2,-H*.7,4,.5,1.1,56],[1.5,H,3,1.2,1,44]],
 [stab(.2,.1),stab(.31,-.15),stab(.42,.2),stab(.53,-.05),stab(.64,.15),stab(.75,-.2),slashEv(.98,.7,1,1.8),slashEv(1.14,-.7,1,1.8),kill(1.5,{cuts:[0,1.4],rip:['head'],melee:'knife',pw:2.2})],()=>[0,.8],
 [P(0),...[0,1,2,3,4,5].flatMap(i=>[P(.15+i*.11,{w:[-.3,.32+i%2*.16,.14],o:[.14,.45,.5],t:[.15,-.45,0],y:-.14,l:[-.7,.8,.5,.4]}),P(.2+i*.11,{w:[-.04,.34+i%2*.16,.64],o:[.14,.45,.45],t:[.25,.35,0],y:-.16,l:[-.7,.8,.5,.4]})]),
  P(.88,{w:[-.45,.55,.25],r:[0,-1.4,-1.2],t:[0,-.7,0]}),P(.98,{w:[.2,.3,.5],r:[0,1.3,-1.2],t:[.2,.7,0],y:-.2}),P(1.14,{w:[-.35,.3,.5],r:[0,-1.3,1.2],t:[.2,-.6,0],y:-.2}),
  P(1.34,{w:[-.08,.95,.15],r:[1.7,0,0],t:[-.35,0,0],y:.1}),P(1.5,{w:[-.05,.35,.55],r:[1.9,0,0],t:[.55,0,0],y:-.3,l:[-.9,1.3,.5,.9]}),P(2,{w:[-.4,.1,.15],r:[.8,-.4,0],t:[.05,-.2,0],h:.4}),P(2.8,{w:[-.4,.08,.12],r:[.8,-.4,0],t:[0,-.25,0],h:.6})]);
tune({hits:[...[.1,-.15,.2,-.05,.15,-.2].map((h,i)=>S_(.2+i*.11,{h,u:i%2?.06:-.06,in:.045,hold:.02,out:.045,L:.42})),S_(1.5,{h:.3,d:[0,-.75,.65],L:.36,in:.1,hold:.15})]});

// ---- росчерк туши и капли поверх кадра ----
const ink=document.createElement('div');ink.id='finink';
const stroke=(y,h,c,d)=>`<path style="animation-delay:${d}s" fill="${c}" d="M-40 ${y+h*.5} C 220 ${y-h} 620 ${y-h*.3} 1040 ${y-h*1.6} L 1040 ${y-h*1.3} C 640 ${y+h*.9} 240 ${y+h*.4} -40 ${y+h*1.1}Z"/>`;
ink.innerHTML=`<svg viewBox="0 0 1000 460" preserveAspectRatio="none">${stroke(300,30,'#09000a',0)}${stroke(292,13,'#c4071c',.05)}${stroke(345,5,'#f4ece4',.1)}${Array.from({length:26},(_,i)=>`<circle style="animation-delay:${.04+i*.006}s" fill="${i%3?'#b00518':'#0a0008'}" cx="${80+(i*137)%880}" cy="${170+(i*89)%230}" r="${2+(i*7)%9}"/>`).join('')}</svg>`;
const css=document.createElement('style');css.textContent=`#finink{position:fixed;inset:0;z-index:7;pointer-events:none;display:none;box-shadow:inset 0 0 90px 24px rgba(120,0,14,.55)}#finink.on{display:block;animation:inkout 1s forwards}#finink svg{width:100%;height:100%}#finink path{opacity:0;animation:inkdraw .16s ease-out forwards}#finink circle{opacity:0;animation:inkdot .12s forwards}
@keyframes inkdraw{0%{opacity:1;clip-path:inset(0 100% 0 0)}100%{opacity:.88;clip-path:inset(0 0 0 0)}}@keyframes inkdot{to{opacity:.85}}@keyframes inkout{0%,60%{opacity:1}100%{opacity:0}}`;
document.head.appendChild(css);document.body.appendChild(ink);

let seen=null,done=false,punch=0,i0=0,off=0;
const updPrev=update;update=function(dt){updPrev(dt);const f=S.fin;if(!f){if(seen){seen=null}return}
 if(f!==seen){seen=f;done=false;i0=0}
 if(f.i>i0){i0=f.i;punch=1}
 if(f.hit&&!done){done=true;punch=1.8;window.CINEMA?.flash(330);ink.classList.remove('on');void ink.offsetWidth;ink.classList.add('on');clearTimeout(off);off=setTimeout(()=>ink.classList.remove('on'),1100);
  const x=f.base.x,z=f.base.z;for(let i=0;i<16;i++){const a=i*.393+rnd(.3,-.3),k=rnd(3.2,.7);GORE.splat(x+Math.sin(a)*k,0,z+Math.cos(a)*k,rnd(.45,.18),rnd(1.5,.7),a)}}};
// толчок камеры на каждом ударе
const camPrev=cam;cam=function(dt){camPrev(dt);if(!S.fin||punch<=0)return;const k=Math.min(punch,1.8);punch=Math.max(0,punch-dt*6);camera.fov-=k*3.2;camera.updateProjectionMatrix();camera.rotateZ((S.fin.i%2?1:-1)*k*.018)};
const clearPrev=resetCombat;resetCombat=function(){ink.classList.remove('on');clearPrev()};
})();
