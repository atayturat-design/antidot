// Территория без купола «Око грядущего»: видно, куда придут враги за 15 секунд, и время можно отматывать назад.
(()=>{
const{basic,clear,dist,ghost}=DOMAIN.play,C=0x4affc8,HORIZON=15,STEP=.15;
TH.future={c:[0x1c5a50,0x03100f,0xe0fff4,0x0c2a26,0x4affc8],d:.02};

// ---- око ----
DOMAIN.eye=()=>{const g=new THREE.Group(),sh=new THREE.Shape();sh.moveTo(-9,0);sh.quadraticCurveTo(0,8.4,9,0);sh.quadraticCurveTo(0,-8.4,-9,0);const add=(geo,m,z,p=g)=>{const q=new THREE.Mesh(geo,m);q.position.z=z;p.add(q);return q};
 const h=glow(34,{color:C,opacity:.45});h.position.z=-1;g.add(h);const lid=new THREE.Group();g.add(lid);add(new THREE.ShapeGeometry(sh,24),basic(0xc8fff0,{side:THREE.DoubleSide}),0,lid);
 const iris=new THREE.Group();lid.add(iris);add(new THREE.CircleGeometry(3.7,48),basic(0x0a5a48),.1,iris);add(new THREE.RingGeometry(3.4,3.8,48),basic(0x021410),.15,iris);for(let i=0;i<12;i++){const q=add(cube,basic(0x9affe0),.2,iris),an=i/12*6.2832;q.position.set(Math.sin(an)*2.8,Math.cos(an)*2.8,.2);q.rotation.z=-an;q.scale.set(.14,i%3?.5:1,.05)}
 add(new THREE.CircleGeometry(1.2,32),basic(0x000000),.25,iris);const h1=add(cube,basic(0xffffff),.35,iris),h2=add(cube,basic(0xffffff),.35,iris);h1.geometry=h2.geometry=new THREE.BoxGeometry(.13,1,.05).translate(0,.5,0);h1.scale.y=2.6;h2.scale.y=1.7;
 for(let i=0;i<11;i++){const x=(i-5)*1.5,y=4.1*(1-(x/9)**2),q=add(new THREE.ConeGeometry(.18,1.7,4),basic(0x02140f),0);q.position.set(x,y+.7,0);q.rotation.z=-x*.09}
 g.userData={lid,iris,h1,h2,set(open,t){lid.scale.y=Math.max(.02,open);h.material.opacity=.45*open;h1.rotation.z=t*2;h2.rotation.z=t*.35}};return g};

// ---- предсказание: те же правила ходьбы, что у врагов, на 15 секунд вперёд ----
const walled=(x,z,tx,tz)=>{const d=Math.hypot(tx-x,tz-z),n=Math.ceil(d/.7);for(let i=1;i<n;i++){const k=i/n;if(NAV.wall[NAV.id(x+(tx-x)*k,z+(tz-z)*k)])return true}return false};
function predict(){const hx=pos.x,hz=pos.z,l=foes.filter(e=>!e.k.fixed).map(e=>{const p=e.m.g.position;return{e,p:{x:p.x,y:0,z:p.z},path:[[p.x,p.z]],wait:Math.max(0,e.stun||0),sideT:0,side:1,blind:false,at:null}}),N=Math.round(HORIZON/STEP);
 for(let s=1;s<=N;s++){let busy=false;for(const q of l){if(q.at!==null)continue;const k=q.e.k,dx=hx-q.p.x,dz=hz-q.p.z,d=Math.hypot(dx,dz)||.01;if(k.fly?d<k.range-.5:d<k.r+.8||q.e.kind==='soldier'&&d<k.range&&!q.blind){q.at=s*STEP;continue}busy=true;
   if(q.wait>0){q.wait-=STEP}else{let ux=dx/d,uz=dz/d;if(!k.fly){if(s%4===1)q.blind=d>2&&walled(q.p.x,q.p.z,hx,hz);if(q.blind){const n=NAV.dir(q.p.x,q.p.z);if(n)[ux,uz]=n;q.sideT=0}else if(q.sideT>0){q.sideT-=STEP;[ux,uz]=[ux*.25+uz*q.side,uz*.25-ux*q.side]}}
    const v=q.e.sp*(q.e.haste>s*STEP?1.55:1);q.p.x+=ux*v*STEP;q.p.z+=uz*v*STEP;
    for(const o of l)if(o!==q){const r=k.r+o.e.k.r,x=q.p.x-o.p.x,z=q.p.z-o.p.z,m=Math.hypot(x,z);if(m<r&&m>.001){const n=(r-m)*.5;q.p.x+=x/m*n;q.p.z+=z/m*n}}
    if(!k.fly){const h=collide(q.p,k.r,.7);if(h.hit&&q.sideT<=0){q.sideT=.9;q.side=((h.hit.x-q.p.x)*dz-(h.hit.z-q.p.z)*dx)>0?-1:1}}}
   q.path.push([q.p.x,q.p.z])}
  if(!busy)break}
 return l}
const along=(q,t)=>{const i=clamp(t/STEP,0,q.path.length-1),j=Math.floor(i),A=q.path[j],B=q.path[Math.min(j+1,q.path.length-1)],k=i-j;return[A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k,Math.atan2(B[0]-A[0],B[1]-A[1])]};

// ---- что рисуем: дорожка, силуэты будущего, метка удара, место следующего врага ----
const view=new THREE.Group();view.visible=false;scene.add(view);
const _o3=new THREE.Object3D,col=new THREE.Color,cA=new THREE.Color(0xd8fff2),cB=new THREE.Color(0x22d8a4),cR=new THREE.Color(0xff3040);
const DN=300,dots=new THREE.InstancedMesh(new THREE.CircleGeometry(.13,8).rotateX(-Math.PI/2),clear(0xffffff,.85),DN);dots.frustumCulled=false;for(let i=0;i<DN;i++)dots.setColorAt(i,cA);
const body=merge([place(new THREE.SphereGeometry(.17,8,6),0,1.62,0),place(new THREE.CylinderGeometry(.26,.2,.7,8),0,1.12,0),place(new THREE.CylinderGeometry(.1,.08,.8,6),.13,.4,.12,-.3),place(new THREE.CylinderGeometry(.1,.08,.8,6),-.13,.4,-.12,.3),place(new THREE.CylinderGeometry(.07,.05,.65,6),.27,1.2,.27,-1.2),place(new THREE.CylinderGeometry(.07,.05,.65,6),-.27,1.12,.24,-1)]);
const GN=40,men=new THREE.InstancedMesh(body,basic(C,{transparent:true,opacity:.34,depthWrite:false,blending:THREE.AdditiveBlending}),GN);men.frustumCulled=false;view.add(dots,men);
const danger=new THREE.Mesh(new THREE.RingGeometry(.86,1,48).rotateX(-Math.PI/2),clear(0xff3040,.9));danger.position.y=.08;view.add(danger);
const next=new THREE.Group();{const r=new THREE.Mesh(new THREE.RingGeometry(.9,1.05,32).rotateX(-Math.PI/2),clear(0xffd24a,.9));r.position.y=.07;const p=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,7,12,1,true),clear(0xffd24a,.16,{blending:THREE.AdditiveBlending}));p.position.y=3.5;const m=new THREE.Mesh(body,basic(0xffd24a,{transparent:true,opacity:.4,depthWrite:false}));next.add(r,p,m)}view.add(next);
const tags=Array.from({length:10},()=>{const t=document.createElement('b');t.className='ftag';t.hidden=true;document.body.append(t);return t});
const tag=(i,x,y,z,s,hot)=>{const t=tags[i];if(!t)return;c.set(x,y,z).project(camera);const on=c.z<1&&Math.abs(c.x)<1&&Math.abs(c.y)<1;t.hidden=!on;if(!on)return;t.style.transform=`translate(${(c.x+1)/2*innerWidth}px,${(1-c.y)/2*innerHeight}px) translate(-50%,-100%)`;if(t.textContent!==s)t.textContent=s;t.classList.toggle('hot',hot)};
const sec=t=>t.toFixed(1).replace('.',',')+' с';
function wipe(){view.visible=false;for(const t of tags)t.hidden=true}

const F=()=>S.dom2?.k==='future'?S.dom2:null;
// удар придёт, когда враг дойдёт, перестанет ждать и замахнётся
const strikeIn=q=>{const e=q.e;if(e.atk>0)return e.atk>.33?e.atk-.33:Math.max(0,e.bite)+.37;const at=q.at===null?null:Math.max(0,q.at-F().age);return at===null||e.k.fly||e.kind==='soldier'?null:Math.max(at,e.bite||0)+.37};
function show(d,dt){view.visible=true;d.age+=dt;if((d.calc-=dt)<0){d.calc=.3;d.age=0;d.plan=predict()}
 const st_=DOMAIN.now?.stage||1,OFF=[[1,3,6],[1,2.5,5,9],[1,2,4,7,11]][st_-1];let n=0,g=0,ti=1,soon=9;
 for(const q of d.plan){if(!foes.includes(q.e))continue;const end=(q.path.length-1)*STEP;
  for(let t=.5;t<=end&&n<DN;t+=.5){const w=t-d.t%.5;if(w<d.age)continue;const[x,z]=along(q,w);_o3.position.set(x,.07,z);_o3.rotation.set(0,0,0);_o3.scale.setScalar(Math.round(t*2)%2?.7:1.25);_o3.updateMatrix();dots.setMatrixAt(n,_o3.matrix);const k=clamp(t/Math.max(end,.1),0,1);col.copy(cA).lerp(cB,Math.min(1,k*2));if(q.at!==null&&end-t<1)col.copy(cR);dots.setColorAt(n++,col)}
  for(const t of OFF){if(t+d.age>end||g>=GN)break;const[x,z,r]=along(q,t+d.age);_o3.position.set(x,q.e.k.fly?1.2:0,z);_o3.rotation.set(0,r,0);_o3.scale.setScalar(q.e.k.h/1.15*(q.e.m.style==='crawl'?.8:1));_o3.updateMatrix();men.setMatrixAt(g++,_o3.matrix)}
  const hit=strikeIn(q);if(hit!==null){soon=Math.min(soon,dist(q.e)<q.e.k.r+3.2?hit:9);if(ti<10&&hit<HORIZON){const p=q.e.m.g.position;tag(ti++,p.x,p.y+q.e.k.h*1.75+.35,p.z,sec(hit),hit<1.2)}}}
 while(ti<10)tags[ti++].hidden=true;
 dots.count=n;men.count=g;dots.instanceMatrix.needsUpdate=men.instanceMatrix.needsUpdate=true;if(dots.instanceColor)dots.instanceColor.needsUpdate=true;
 danger.visible=soon<1;if(danger.visible){danger.position.set(pos.x,.08,pos.z);danger.scale.setScalar(.8+soon*2.2)}
 // откуда выйдет следующий
 const s=cur(),many=foes.filter(e=>!e.k.fixed&&!e.k.big).length,cap=s?.foe?.max&&Math.min(8,Math.max(2,Math.round(s.foe.max*(S.surv?.6:.8))));
 if(!d.next&&cap)d.next=place_(pickKind(s.foe.k));const on=d.next&&cap&&many<cap&&S.spawnT<HORIZON;next.visible=!!on;if(on){next.position.set(d.next.at[0],0,d.next.at[1]);next.children[0].scale.setScalar(1+Math.max(0,S.spawnT)*.4);next.children[2].rotation.y=Math.atan2(pos.x-next.position.x,pos.z-next.position.z);tag(0,next.position.x,2.6,next.position.z,'выйдет через '+sec(Math.max(0,S.spawnT)),false)}else tags[0].hidden=true}
function place_(kind){const r=KIND[kind].r;let x,z,i=0;do{const an=rnd(6.283),q=rnd(24,14);x=clamp(pos.x+Math.sin(an)*q,-L.x+1,L.x-1);z=clamp(pos.z+Math.cos(an)*q,L.z0+1,L.z1-1)}while((Math.hypot(x-pos.x,z-pos.z)<11||!free(x,z,r+.3))&&i++<60);return{kind,at:[x,z]}}
// враг и правда выходит там, где показано
const spawnPrev=spawn;spawn=function(kind,at){const d=F();if(d?.next&&!at&&!S.castT){const n=d.next;d.next=null;return spawnPrev(n.kind,n.at)}return spawnPrev(kind,at)};

// ---- перемотка ----
const btn=document.createElement('button');btn.id='ab-rew';btn.innerHTML='<b>◀◀</b><span>Назад</span>';btn.setAttribute('aria-label','Отмотать время назад');$('hud').append(btn);
const veil=document.createElement('div');veil.id='rewind';veil.hidden=true;document.body.append(veil);
const RATE=3,TICK=.05;let hold=false,shots=0;
function record(d,dt){if((d.rec-=dt)>0)return;d.rec=TICK;d.hist.push({x:pos.x,y:pos.y,z:pos.z,f:S.face,hp:S.hp,l:foes.filter(e=>!e.k.fixed).map(e=>{const p=e.m.g.position;return[e,p.x,p.y,p.z,e.m.g.rotation.y,e.cd,e.bite]})});if(d.hist.length>400)d.hist.shift()}
function start(d,auto=0){if(S.back||!d.hist.length||S.castT>0||S.clash)return;S.back={auto,n:0,s:0};S.punch=S.dash=null;S.reloadT=0;vel.set(0,0,0);input.jump=false;wipe();veil.hidden=false;document.body.classList.add('rewinding');SFX.gong();buzz([20,20,20,20,60])}
function halt(){const b_=S.back;if(!b_)return;S.back=null;veil.hidden=true;document.body.classList.remove('rewinding');S.inv=Math.max(S.inv,.8);for(const e of foes){e.atk=0;e.leap=null;e.vy=0;e.stun=Math.max(e.stun||0,.35)}const d=F();if(d){d.calc=0;d.rec=TICK}if(b_.s>0)say('Назад на '+sec(b_.s),1100);SFX.tock?.();shock(a.set(pos.x,.1,pos.z),C,5,.4,true)}
function back(dt){const b_=S.back,d=F();if(!d||S.mode!=='play'){halt();return}
 if(d.t+dt<DOMAIN.LEN-.05)d.t+=dt;else{halt();return}
 b_.n+=dt*RATE/TICK;let r=null;while(b_.n>=1&&d.hist.length){b_.n--;r=d.hist.pop();b_.s+=TICK}
 if(r){pos.set(r.x,r.y,r.z);S.face=r.f;hero.g.rotation.y=r.f;S.hp=Math.max(S.hp,r.hp);for(const[e,x,y,z,ry,cd,bite]of r.l)if(foes.includes(e)){e.m.g.position.set(x,y,z);e.m.g.rotation.y=ry;e.cd=cd;e.bite=bite;if(e.flash>0){e.flash=0;setFlash(e,false)}e.m.anim(e,dt,e.sp)}}
 for(const l of[...balls]){l.t+=dt*RATE;l.m.position.addScaledVector(l.v,-dt*RATE);if(l.t>=4){scene.remove(l.m);balls.splice(balls.indexOf(l),1)}}
 heroAnim(hero,dt,4,false);S.shake=Math.max(S.shake,.05);if((shots-=dt)<0){shots=.13;SFX.tick?.()}
 $('dbar').firstChild.style.transform=`scaleX(${clamp(1-d.t/DOMAIN.LEN,0,1)})`;hud();
 if(!d.hist.length||(b_.auto?b_.s>=b_.auto:!hold))halt()}
btn.addEventListener('pointerdown',v=>{v.preventDefault();v.stopPropagation();const d=F();if(!d||S.mode!=='play'||S.pick||DOMAIN.play.memo)return;hold=true;try{btn.setPointerCapture(v.pointerId)}catch{}start(d)});
for(const n of['pointerup','pointercancel','lostpointercapture'])btn.addEventListener(n,()=>hold=false);btn.addEventListener('contextmenu',v=>v.preventDefault());addEventListener('blur',()=>hold=false);
addEventListener('keydown',v=>{if(v.code==='KeyZ'&&!v.repeat&&F()&&S.mode==='play'&&!S.pick&&!DOMAIN.play.memo){hold=true;start(F())}});addEventListener('keyup',v=>{if(v.code==='KeyZ')hold=false});
const updPrev=update;update=function(dt){if(S.back){back(dt);return}updPrev(dt);const d=F();if(!d||S.mode!=='play'){if(view.visible)wipe();return}if(!S.pick&&!DOMAIN.play.memo)record(d,dt)};
// один раз за раскрытие время само спасает от смерти
const endPrev=end;end=function(why){const d=F();if(d&&S.mode==='play'&&S.hp<=0&&!d.saved&&d.hist.length>10){d.saved=true;S.hp=1;start(d,3);S.hp=Math.max(S.hp,st.max*.35);say('Это будущее не случится',1800);return}endPrev(why)};
const clearPrev=resetCombat;resetCombat=function(){hold=false;S.back=null;veil.hidden=true;document.body.classList.remove('rewinding');wipe();clearPrev()};
const modePrev=setMode;setMode=function(m){if(m!=='play'){hold=false;halt();wipe()}modePrev(m)};

// ---- сама территория ----
DOMAIN.add('future',{n:'Око грядущего',d:'Без купола: видно, куда придут враги за 15 секунд. Держите «Назад», чтобы отмотать время',c:'#4affc8',open:true,sign:[[-.07,.74,.34],[.26,1.06,.1]],f:'Сбывшееся'},{
 init(d){d.plan=[];d.calc=0;d.age=0;d.hist=[];d.rec=0;d.next=null;const e=d.eye=DOMAIN.eye(),f=Math.sin(S.cast0),g=Math.cos(S.cast0);e.position.set(f*30,9.5,g*30);e.rotation.y=S.cast0+Math.PI;d.extra.add(e)},
 tick(d,dt){const l=DOMAIN.LEN-d.t,blink=Math.abs(d.t%4.3-4.1)<.12?.1:1;d.eye.userData.set(Math.min(1,d.t*2,l*2)*blink,d.t);const p=d.eye.userData.iris.position,dx=pos.x-d.root.position.x,dz=pos.z-d.root.position.z;p.x=clamp(-(dx*Math.cos(S.cast0)-dz*Math.sin(S.cast0))*.12,-2,2);if(!S.clash)show(d,dt);else wipe()},
 final(d){d.plan=predict();for(const q of d.plan){const e=q.e,to=center(e,new V3);for(const t of[1,2.5,4.5]){const[x,z]=along(q,t);bolt(new V3(x,1.1,z),to,boltBlue,.08,.4,.12);shock(a.set(x,.1,z),C,2.4,.4,true)}burst(to,20,C,8,.1);e.stun=Math.max(e.stun||0,.8);damage(e,95,{black:true})}S.shake=1.3;SFX.glass()},
 end(){halt();wipe()}},null,
 x=>{x.clearRect(0,0,512,512);x.strokeStyle='#4affc8';x.lineCap='round';for(const[r,w]of[[250,6],[226,2],[150,2],[60,5]]){x.lineWidth=w;x.beginPath();x.arc(256,256,r,0,7);x.stroke()}x.lineWidth=5;x.beginPath();x.moveTo(50,256);x.quadraticCurveTo(256,90,462,256);x.quadraticCurveTo(256,422,50,256);x.stroke();for(let i=0;i<60;i++){const an=i/60*6.2832,r=i%5?238:210;x.lineWidth=i%5?2:6;x.beginPath();x.moveTo(256+Math.sin(an)*r,256+Math.cos(an)*r);x.lineTo(256+Math.sin(an)*248,256+Math.cos(an)*248);x.stroke()}});
{const f=DOMAIN.MODE.future.final;DOMAIN.MODE.future.final=function(d){DOMAIN.play.boost(()=>f.call(this,d))}}

// раскрытие: за спиной открывается око, от героя во все стороны расходятся его будущие шаги
const O=DOMAIN.op;O.SC.future={init(o){const[f,g]=O.F();o.eye=DOMAIN.eye();o.eye.position.set(-f*13,6.5,-g*13);o.eye.rotation.y=S.cast0;O.root.add(o.eye);o.m=basic(C,{transparent:true,opacity:.5,depthWrite:false,blending:THREE.AdditiveBlending});o.g=Array.from({length:12},(_,i)=>{const m=O.mesh(body,o.m),an=S.cast0+i/12*6.2832;m.rotation.y=an;m.userData={an};return m});o.r=[0,1,2].map(()=>{const m=O.mesh(new THREE.TorusGeometry(1,.02,6,64).rotateX(Math.PI/2),basic(C));m.position.y=.12;return m})},
 tick(o,u){const k=sm01((u-.25)/.35);o.eye.userData.set(u>.8&&u<.85?.15:k,u*9);o.g.forEach((m,i)=>{const r=((u*1.6+i%3/3)%1)*7;m.position.set(Math.sin(m.userData.an)*r,0,Math.cos(m.userData.an)*r)});o.r.forEach((m,i)=>m.scale.setScalar(.3+((u*2+i/3)%1)*13));if(u>.3&&!o.boom){o.boom=true;O.thud(O.P(0,.15,0),C,24);SFX.gong()}},
 cam(u){O.view(.3-u*.6,5.2+u*2.2,.7+u*.7,2+Math.sin(u*Math.PI)*1.4,60+u*8)}};
DOMAIN.play.predict=predict;DOMAIN.play.rew={start:()=>{hold=true;start(F())},stop:()=>hold=false};
})();
