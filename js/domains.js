// Территории на одной кнопке: свой купол, пол и приём «Финал» у каждой; open — без купола. Правила, стадии и воспоминания — в realms.js, предвидение — в future.js.
window.DOMAIN={};
(()=>{
const LIST={
 stop:{n:'Остановленный рассвет',d:'Пули зависают в воздухе и бьют все разом, когда время пойдёт',c:'#ffc070',sign:null,f:'Пробуждение часов'},
 blood:{n:'Кровавое море',d:'Кровь прибывает с убийствами и лечит. Остановитесь — начнёт пить вас',c:'#ff2a3a',sign:[[-.2,.02,.4],[.2,.02,.4]],hd:.45,f:'Прилив'},
 puppet:{n:'Театр кукол',d:'Проведите пальцем от врага к врагу — натравите одного на другого',c:'#ffd24a',sign:[[-.46,.52,.38],[.46,.68,.32]],wig:.07,f:'Обрыв нитей'},
 mirror:{n:'Зеркальный зал',d:'Копии стреляют. Коснитесь настоящего врага среди отражений',c:'#8ad8ff',sign:[[-.1,.8,.4],[.1,.4,.4]],f:'Общий залп'},
 shrine:{n:'Святилище разрезов',d:'Без купола: рисуйте разрезы пальцем',c:'#ff4a2a',sign:[[-.07,.6,.42],[.07,.36,.42]],hd:.12,open:true,f:'Великий разрез'}};
const LEN=10,R=15;
AB.domain.cd=1;AB.domain.d='Семь территорий на выбор. Шкала копится от убийств и чёрных молний';AB.domain.n='Территория';meta.ab.domain=1;
S.kind='stop';S.dom2=null;S.pick=false;S.meter=100;
TH.blood={c:[0x6a1018,0x140204,0xffd0c0,0x2a0408,0xff3020],d:.022};
TH.puppet={c:[0x8a6a2a,0x1a1004,0xfff0c0,0x2a1a0a,0xffc030],d:.022};
TH.mirror={c:[0x8ab8d8,0x10202c,0xf0fcff,0x3a5668,0x60e0ff],d:.018};
TH.swords={c:[0x9a98a8,0x14121c,0xffffff,0x2a2834,0xff4050],d:.02};
TH.shrine={c:[0x8a2a20,0x1a0604,0xffd8c0,0x2a100c,0xff4020],d:.024};
const hex=c=>parseInt(c.slice(1),16);

// ---- выбор ----
const ov=document.createElement('div');ov.id='dpick';ov.hidden=true;ov.innerHTML='<h3>Расширение территории</h3><div></div><button class="x">Отмена</button>';document.body.append(ov);
const button=(k,v)=>{const b_=document.createElement('button');b_.innerHTML='<b></b><span></span>';b_.style.setProperty('--c',v.c);b_.children[0].textContent=v.n;b_.children[1].textContent=v.d;b_.onclick=()=>choose(k);ov.children[1].append(b_)};
for(const[k,v]of Object.entries(LIST))button(k,v);
const close=()=>{S.pick=false;ov.hidden=true};ov.querySelector('.x').onclick=close;
const active=()=>S.domain>0||S.dom2,busy=()=>active()||S.castT>0||S.fin||S.punch||S.clash;
function cast(k){S.kind=k;const boss=S.bossDom;S.bossDom=0;castDomain();S.bossDom=0;$('castn').textContent=LIST[k].n;$('castn').style.textShadow=`0 0 18px ${LIST[k].c},0 4px 0 #000`;delete $('cast').dataset.clash;$('casts').textContent=LIST[k].open?'Территория без барьера':'Расширение территории'}
function choose(k){close();if(S.mode!=='play'||busy())return;audio();S.meter=0;S.cds.domain=0;if(S.bossDom>0&&DOMAIN.clash){S.kind=k;DOMAIN.clash(k,false);return}if(DOMAIN.ritual){S.meter=100;DOMAIN.ritual(k,()=>{S.meter=0;cast(k)});return}cast(k)}
const useBase=useAb;useAb=function(id){if(id==='domain'){if(S.mode!=='play'||busy())return;audio();if(S.meter<100){say(`Шкала территории: ${Math.floor(S.meter)}%`,900);return}S.cds.domain=0;S.pick=true;ov.hidden=false;input.fire=false;input.x=input.y=0;SFX.click();return}useBase(id)};
const modeBase=setMode;setMode=function(m){close();modeBase(m)};

// ---- складка рук ----
const animBase=heroAnim;heroAnim=function(h,dt,sp,aiming,s=S){animBase(h,dt,sp,aiming,s);if(h!==hero||!(S.castT>0||S.clash&&S.clash.t<.9))return;const v=LIST[S.kind];if(!v?.sign)return;
 const t=S.clash?1:DCAST-S.castT,k=sm01(t/.4),w=v.wig?Math.sin(performance.now()*.014)*v.wig:0;
 v.sign.forEach(([x,y,z],i)=>ik(h.arm[i],x*k+(i?.3:-.3)*(1-k),y*k+.1*(1-k)+w*(i?1:-1),z*k,i?1:-1));
 if(v.hd)h.head.rotation.x=v.hd*k;h.held.position.copy(h.arm[1].h.position)};

// ---- раскрытие новых территорий ----
const openBase=openDomain;openDomain=function(){const k=S.kind;used=false;DOMAIN.endScene?.();if(k==='stop'){openBase();return}
 $('cast').hidden=true;bubble.visible=false;const f=$('flash');f.style.transition='none';f.style.opacity=.4;f.offsetWidth;f.style.transition='opacity .5s';f.style.opacity=0;
 shock(a.set(pos.x,.08,pos.z),hex(LIST[k].c),R*1.7,.8,true);shock(a.set(pos.x,.09,pos.z),0x000000,R*1.2,.9,true);S.shake=.7;buzz([60,40,160]);
 start(k)};

// ---- рисованные купола и полы ----
const cv=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);return t};
const fillG=(x,w,h,stops)=>{const g=x.createLinearGradient(0,0,0,h);stops.forEach(([p,c])=>g.addColorStop(p,c));x.fillStyle=g;x.fillRect(0,0,w,h)};
const dots=(x,n,w,h,c,r)=>{x.fillStyle=c;for(let i=0;i<n;i++){x.beginPath();x.arc(rnd(w),rnd(h),rnd(r,r*.3),0,7);x.fill()}};
const SKY={
 blood:(x,w,h)=>{fillG(x,w,h,[[0,'#090002'],[.34,'#3a0208'],[.5,'#c01420'],[.56,'#4a0208']]);x.fillStyle='#050000';x.beginPath();x.arc(w*.5,h*.24,70,0,7);x.fill();x.strokeStyle='#ff4a50';x.lineWidth=6;x.stroke();
  for(let i=0;i<90;i++){const px=rnd(w),l=rnd(h*.3,20);x.fillStyle=i%3?'#6a040c':'#a00a14';x.fillRect(px,0,rnd(7,2),l);x.beginPath();x.arc(px+2,l,rnd(5,2),0,7);x.fill()}},
 puppet:(x,w,h)=>{fillG(x,w,h,[[0,'#120804'],[.5,'#3a1a06'],[.56,'#1a0a02']]);for(let i=0;i<24;i++){const px=i*w/24,g=x.createLinearGradient(px,0,px+w/24,0);g.addColorStop(0,'#2a0208');g.addColorStop(.5,'#8a1020');g.addColorStop(1,'#2a0208');x.fillStyle=g;x.fillRect(px,h*.12,w/24,h*.46)}
  x.fillStyle='#c08a20';for(let i=0;i<24;i++){x.beginPath();x.arc(i*w/24+w/48,h*.12,w/44,0,Math.PI);x.fill()}dots(x,120,w,h*.1,'#ffe090',3)},
 mirror:(x,w,h)=>{fillG(x,w,h,[[0,'#04101c'],[.4,'#2a5a7a'],[.55,'#bfe8ff'],[.6,'#3a6a8a']]);for(let i=0;i<70;i++){const px=rnd(w),py=rnd(h*.6),r=rnd(80,20);x.fillStyle=`rgba(220,245,255,${rnd(.2,.03)})`;x.beginPath();x.moveTo(px,py);x.lineTo(px+r,py+rnd(r,-r));x.lineTo(px+rnd(r*.4,-r*.4),py+r);x.fill();x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=2;x.stroke()}},
 swords:(x,w,h)=>{fillG(x,w,h,[[0,'#08070c'],[.38,'#3a3848'],[.52,'#d8d6e0'],[.57,'#3a3844']]);for(let i=0;i<14;i++){const px=(i+rnd(.5))*w/14,top=h*rnd(.3,.08);x.fillStyle=`rgba(10,8,14,${rnd(.85,.4)})`;x.fillRect(px-5,top,10,h*.56-top);x.fillRect(px-28,top+22,56,9);x.fillRect(px-3,top-26,6,26)}
  x.strokeStyle='rgba(255,60,80,.6)';x.lineWidth=3;for(let i=0;i<8;i++){let px=rnd(w),py=0;x.beginPath();x.moveTo(px,py);for(let j=0;j<6;j++){px+=rnd(40,-40);py+=rnd(36,10);x.lineTo(px,py)}x.stroke()}}};
const FLOOR={
 blood:x=>{x.fillStyle='#6a020c';x.fillRect(0,0,512,512);for(let r=20;r<260;r+=22){x.strokeStyle=r%44?'#96101c':'#3a0006';x.lineWidth=rnd(7,3);x.beginPath();x.arc(256,256,r,0,7);x.stroke()}dots(x,120,512,512,'#2a0004',9)},
 puppet:x=>{for(let i=0;i<16;i++){x.fillStyle=i%2?'#4a2a0e':'#3a200a';x.fillRect(i*32,0,32,512);x.fillStyle='#1a0c02';x.fillRect(i*32,0,2,512);x.fillRect(i*32,(i*97)%512,32,3)}const g=x.createRadialGradient(256,256,20,256,256,230);g.addColorStop(0,'rgba(255,220,130,.55)');g.addColorStop(1,'rgba(0,0,0,.65)');x.fillStyle=g;x.fillRect(0,0,512,512)},
 mirror:x=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle=(i+j)%2?'#a8d8f0':'#27506a';x.fillRect(i*64,j*64,64,64);x.strokeStyle='#e8faff';x.lineWidth=2;x.strokeRect(i*64,j*64,64,64)}},
 swords:x=>{x.fillStyle='#22202a';x.fillRect(0,0,512,512);dots(x,500,512,512,'#3a3844',5);x.strokeStyle='#0a080e';for(let i=0;i<26;i++){let px=256,py=256,an=rnd(6.3);x.lineWidth=rnd(5,2);x.beginPath();x.moveTo(px,py);for(let j=0;j<9;j++){an+=rnd(.7,-.7);px+=Math.cos(an)*30;py+=Math.sin(an)*30;x.lineTo(px,py)}x.stroke()}},
 shrine:x=>{x.clearRect(0,0,512,512);x.strokeStyle='#ff4a2a';x.lineCap='round';for(const[r,w]of[[250,6],[220,2],[120,4]]){x.lineWidth=w;x.beginPath();x.arc(256,256,r,0,7);x.stroke()}for(let i=0;i<8;i++){const an=i/8*6.2832;x.lineWidth=5;x.beginPath();x.moveTo(256+Math.cos(an)*120,256+Math.sin(an)*120);x.lineTo(256+Math.cos(an+1.2)*220,256+Math.sin(an+1.2)*220);x.stroke()}}};
const skyT={},floorT={};

// ---- общее ----
const root=new THREE.Group();root.visible=false;scene.add(root);
const basic=(color,o={})=>new THREE.MeshBasicMaterial({color,fog:false,...o}),clear=(color,op,o={})=>basic(color,{transparent:true,opacity:op,depthWrite:false,side:THREE.DoubleSide,...o});
const shell=new THREE.Mesh(new THREE.SphereGeometry(22,48,24),basic(0xffffff,{side:THREE.BackSide,transparent:true}));
const disc=new THREE.Mesh(new THREE.CircleGeometry(R,72).rotateX(-Math.PI/2),clear(0xffffff,.92));disc.position.y=.09;disc.renderOrder=-2;
const rim=new THREE.Mesh(new THREE.RingGeometry(R-.3,R,90).rotateX(-Math.PI/2),clear(0xffffff,.9));rim.position.y=.1;root.add(shell,disc,rim);
const extra=new THREE.Group();root.add(extra);
const inR=(r=R)=>foes.filter(e=>!e.k.fixed&&Math.hypot(e.m.g.position.x-root.position.x,e.m.g.position.z-root.position.z)<r);
const near=(p,skip)=>{let b_=null,d=1e9;for(const e of foes){if(e===skip||e.k.fixed||DOMAIN.hid?.(e))continue;const q=e.m.g.position.distanceTo(p);if(q<d){d=q;b_=e}}return b_};
const at=(x,y,z)=>new V3(root.position.x+x,y,root.position.z+z);

// храм для святилища (его же показывает сцена раскрытия)
DOMAIN.temple=()=>{const g=new THREE.Group(),dark=basic(0x0c0405),red=basic(0x5a0a08),bone=basic(0xd8c8b0),box=(m,x,y,z,sx,sy,sz)=>{const q=new THREE.Mesh(cube,m);q.position.set(x,y,z);q.scale.set(sx,sy,sz);g.add(q);return q};
 box(dark,0,.3,0,8,.6,4);for(const x of[-3,-1.1,1.1,3])box(red,x,2,0,.5,3,.5);box(dark,0,1.8,-1.2,6.6,3,.4);
 const roof=(y,s)=>{const r=new THREE.Mesh(new THREE.CylinderGeometry(.4,1,1,4,1),dark);r.rotation.y=Math.PI/4;r.position.y=y;r.scale.set(s,1.2,s*.55);g.add(r);box(red,0,y-.6,0,s*1.45,.18,s*.8);for(const k of[-1,1]){const h=new THREE.Mesh(new THREE.ConeGeometry(.16,1.3,6),bone);h.position.set(k*s*.72,y-.2,s*.3);h.rotation.z=-k*.7;g.add(h)}};
 roof(4.1,5.6);box(red,0,5.1,0,3.4,1,1.6);roof(6.2,3.6);
 for(let i=-6;i<=6;i++){const q=new THREE.Mesh(new THREE.ConeGeometry(.12,.55,5),bone);q.position.set(i*.45,3.35,.35);q.rotation.x=Math.PI;g.add(q)}
 const mouth=box(basic(0x000000),0,1.5,-.9,2.6,2,.1);for(const x of[-.55,.55]){const e=glow(1.1,{color:0xff3018});e.position.set(x,2,-.6);g.add(e)}return g};
// разрез в воздухе
const slashG=new THREE.PlaneGeometry(1,1);const slashes=[];
function slash(p,len,color=0xffffff){const g=new THREE.Group(),m1=new THREE.Mesh(slashG,clear(0x140000,.95)),m2=new THREE.Mesh(slashG,clear(color,1));m1.scale.set(len,len*.05,1);m2.scale.set(len*.92,len*.014,1);m2.position.z=.01;g.add(m1,m2);g.position.copy(p);g.lookAt(camera.position);g.rotateZ(rnd(1.4,-1.4));scene.add(g);slashes.push({g,t:.22})}

const MODE={
 blood:{init(d){d.hands=new Map();const bloodM=d.mat=basic(0x140003),armG=new THREE.CylinderGeometry(.07,.12,1,6),fingG=new THREE.ConeGeometry(.04,.34,5);
   d.hand=()=>{const g=new THREE.Group(),arm=new THREE.Mesh(armG,bloodM);arm.position.y=.5;g.add(arm);for(let i=-2;i<=2;i++){const f=new THREE.Mesh(fingG,bloodM);f.position.set(i*.07,1.12,0);f.rotation.z=-i*.3;f.rotation.x=.3;g.add(f)}return g};
   d.wild=Array.from({length:22},()=>{const h=d.hand(),an=rnd(6.3),r=rnd(R-1,3);h.position.set(Math.sin(an)*r,-2,Math.cos(an)*r);h.userData={ph:rnd(6),s:rnd(1.4,.6)};extra.add(h);return h})},
  tick(d,dt){for(const h of d.wild){const u=h.userData;h.position.y=-1.3+Math.max(0,Math.sin(d.t*2+u.ph))*u.s;h.rotation.z=Math.sin(d.t*3+u.ph)*.25}
   for(const e of inR()){let h=d.hands.get(e);if(!h){h={g:new THREE.Group(),t:0,dot:0};for(let i=0;i<3;i++){const q=d.hand(),an=i*2.09;q.position.set(Math.sin(an)*.5,0,Math.cos(an)*.5);q.rotation.set(-Math.cos(an)*.4,0,Math.sin(an)*.4);h.g.add(q)}extra.add(h.g);d.hands.set(e,h);burst(a.set(e.m.g.position.x,.2,e.m.g.position.z),12,0x8a0410,4,.1)}
    h.t+=dt;const p=e.m.g.position,big=e.k.big;h.g.position.set(p.x-root.position.x,sm01(h.t/.3)*(big?.4:0)-(1-sm01(h.t/.3))*1.5,p.z-root.position.z);
    if(!big){e.stun=1;p.y=-Math.min(1,h.t*.25)*e.k.h;e.m.g.rotation.z=Math.sin(d.t*8+h.t)*.15}
    if((h.dot+=dt)>.8){h.dot=0;damage(e,big?14:17,{})}}
   for(const[e,h]of d.hands)if(!foes.includes(e)){extra.remove(h.g);d.hands.delete(e);burst(a.set(e.m.g.position.x,.2,e.m.g.position.z),18,0x8a0410,5,.12)}},
  final(){for(let i=0;i<3;i++)shock(at(0,.3+i*.5,0),i===1?0x140003:0xff2030,R*2.2+i*4,.7+i*.15,true);for(const e of inR()){const p=e.m.g.position;burst(a.set(p.x,.5,p.z),20,0xa00814,7,.14);if(!e.k.big){const dx=p.x-pos.x,dz=p.z-pos.z,l=Math.hypot(dx,dz)||1;e.kb={x:dx/l*14,z:dz/l*14}}damage(e,90,{black:true})}},
  end(){for(const e of foes){e.m.g.position.y=0;e.m.g.rotation.z=0}}},
 puppet:{init(d){d.str=new Map();d.hit=.6;
   const bar=new THREE.Group();for(const ry of[0,Math.PI/2]){const q=new THREE.Mesh(cube,basic(0xc08a20));q.scale.set(9,.4,.4);q.rotation.y=ry;bar.add(q)}bar.position.y=9;extra.add(bar);d.bar=bar;
   d.lights=[0,1,2].map(i=>{const c=new THREE.Mesh(new THREE.ConeGeometry(2.2,11,20,1,true),clear(0xffe8a0,.1,{blending:THREE.AdditiveBlending}));c.position.y=5.5;extra.add(c);return c})},
  tick(d,dt){d.bar.rotation.y=Math.sin(d.t*1.6)*.6;d.lights.forEach((l,i)=>l.position.set(Math.sin(d.t*.7+i*2.1)*7,5.5,Math.cos(d.t*.9+i*2.1)*7));d.hit-=dt;const all=inR(),strike=d.hit<0;if(strike)d.hit=1;
   for(const e of all){let s=d.str.get(e);if(!s){const g=new THREE.Group();for(const x of[-.35,.35]){const q=new THREE.Mesh(cube,basic(0xffe090));q.scale.set(.025,9,.025);q.position.set(x,4.5+e.k.h,0);g.add(q)}extra.add(g);d.str.set(e,s={g})}
    const p=e.m.g.position,big=e.k.big;if(!big){e.stun=1;p.y=.35+Math.sin(d.t*5+e.ph)*.15;e.m.g.rotation.z=Math.sin(d.t*6+e.ph)*.25}
    s.g.position.set(p.x-root.position.x,p.y,p.z-root.position.z);
    if(e.tug&&(!foes.includes(e.tug)||e.tug===e))e.tug=null;const o=e.tug||near(p,e),v=e.star||e.tug?9:5;if(o&&!big){const q=o.m.g.position,dx=q.x-p.x,dz=q.z-p.z,l=Math.hypot(dx,dz)||1;if(l>1){p.x+=dx/l*Math.min(l-1,dt*v);p.z+=dz/l*Math.min(l-1,dt*v)}e.m.g.rotation.y=Math.atan2(dx,dz)}
    if(strike&&foes.includes(e)){const t=o&&o.m.g.position.distanceTo(p)<2.6?o:e.star?null:e;if(!t)continue;const c=center(t,new V3);bolt(center(e,new V3).setY(8),center(e,new V3),boltRed,.03,.15,.05);shock(c,0xffd24a,1.6,.25);SFX.flesh();damage(t,(t.k.big?35:24)*(e.tug?2:1)*(e.star?2.5:1),{});if(t!==e&&!foes.includes(t))DOMAIN.won?.(e)}}
   for(const[e,s]of d.str)if(!foes.includes(e)){extra.remove(s.g);d.str.delete(e)}},
  final(){const all=inR();if(!all.length)return;const c=all.reduce((v,e)=>v.add(e.m.g.position),new V3).multiplyScalar(1/all.length);for(const e of all){if(!e.k.big)e.m.g.position.set(c.x+rnd(.5,-.5),0,c.z+rnd(.5,-.5));damage(e,e.star?260:70+14*Math.min(8,all.length),{black:true})}shock(a.set(c.x,1,c.z),0xffd24a,8,.5);shock(a.set(c.x,.1,c.z),0xffd24a,12,.7,true);burst(a.set(c.x,1,c.z),50,0xffd24a,10,.12)},
  end(){for(const e of foes){e.m.g.position.y=0;e.m.g.rotation.z=0}}},
 mirror:{init(d){const glass=clear(0xd8f4ff,.42),frame=basic(0x18303c);d.mirrors=[];
   for(let i=0;i<10;i++){const an=i/10*6.2832,g=new THREE.Group(),p=new THREE.Mesh(new THREE.PlaneGeometry(3,5),glass),f=new THREE.Mesh(new THREE.BoxGeometry(3.3,5.3,.12),frame);p.position.z=.1;f.position.z=-.02;const s=new THREE.Mesh(cube,basic(0xffffff));s.scale.set(.06,3.6,.02);s.position.set(-.6,0,.12);s.rotation.z=-.5;g.add(f,p,s);g.position.set(Math.sin(an)*9.5,2.7,Math.cos(an)*9.5);g.rotation.y=an+Math.PI;extra.add(g);d.mirrors.push(g)}
   const ghost=clear(0x9ae4ff,.62,{side:THREE.FrontSide});d.clones=[0,1,2].map(i=>{const c=hero.g.clone(true),kill=[];c.traverse(o=>{if(o.isSprite||o.userData.noflash)kill.push(o);else if(o.isMesh)o.material=ghost});for(const o of kill)o.parent?.remove(o);scene.add(c);return{g:c,an:i*2.094+.78,cd:.6+i*.15}})},
  tick(d,dt){const k=sm01(d.t/.8);d.mirrors.forEach((m,i)=>m.position.y=2.7+Math.sin(d.t*1.8+i)*.25);for(const c of d.clones){const r=9.5-k*6,p=c.g.position,m=sm01(d.t-1);p.set(lerp(root.position.x+Math.sin(c.an)*r,pos.x+Math.sin(c.an+d.t*.5)*2.6,m),0,lerp(root.position.z+Math.cos(c.an)*r,pos.z+Math.cos(c.an+d.t*.5)*2.6,m));
     const e=near(p);if(!e)continue;const q=center(e,new V3);c.g.rotation.y=Math.atan2(q.x-p.x,q.z-p.z);
     if((c.cd-=dt)<0&&d.t>.8){c.cd=.65;const o=new V3(p.x,1.35,p.z);bolt(o,q,boltBlue,.045,.09,.02);burst(q,5,0x9ae4ff,4,.06);if(Math.random()<.35)SFX.shot();damage(e,13,{dir:q.clone().sub(o).setY(0).normalize()})}}},
  final(d){const from=[pos.clone().setY(1.35),...d.clones.map(c=>c.g.position.clone().setY(1.35)),...d.mirrors.map(m=>at(m.position.x,m.position.y,m.position.z))];for(const e of inR()){const q=center(e,new V3);for(let i=0;i<3;i++)bolt(from[Math.floor(Math.random()*from.length)],q,boltBlue,.11,.35,.05);burst(q,18,0x9ae4ff,8,.1);damage(e,75,{black:true})}SFX.shot();SFX.glass()},
  end(d){for(const c of d.clones){burst(a.set(c.g.position.x,1.2,c.g.position.z),20,0x9ae4ff,5,.1);scene.remove(c.g)}SFX.glass()}},
 swords:{init(d){const steel=basic(0xdfe8f4),dark=basic(0x2a0408);d.make=()=>{const g=new THREE.Group(),bl=new THREE.Mesh(cube,steel),gd=new THREE.Mesh(cube,dark),gr=new THREE.Mesh(cube,dark);bl.scale.set(.14,1.7,.035);bl.position.y=.85;gd.scale.set(.6,.09,.12);gd.position.y=1.72;gr.scale.set(.08,.45,.08);gr.position.y=1.98;g.add(bl,gd,gr);return g};
   d.field=Array.from({length:70},()=>{const s=d.make(),an=rnd(6.3),r=rnd(R-1,1.8);s.position.set(Math.sin(an)*r,-2.3,Math.cos(an)*r);s.rotation.set(rnd(.25,-.25),rnd(6.3),rnd(.25,-.25));s.userData.at=r/R*.8+rnd(.15);extra.add(s);return s});d.fall=[];d.cd=.8;
   const big=d.make();big.scale.setScalar(5);big.position.set(0,-.6,-9);extra.add(big);
   d.drop=(e,dmg)=>{if(d.fall.length>14)return;const s=d.make();s.scale.setScalar(e.k.big?2.2:1.4);s.position.set(e.m.g.position.x-root.position.x,9,e.m.g.position.z-root.position.z);extra.add(s);d.fall.push({s,e,dmg,t:0})}},
  tick(d,dt){for(const s of d.field){const q=sm01((d.t-s.userData.at)/.18);s.position.y=-2.3+q*2}
   if((d.cd-=dt)<0){d.cd=.65;const all=inR();if(all.length)d.drop(all[Math.floor(Math.random()*all.length)],28)}
   for(const f of[...d.fall]){f.t+=dt;const p=f.e.m.g.position;if(foes.includes(f.e)){f.s.position.x=p.x-root.position.x;f.s.position.z=p.z-root.position.z}
    f.s.position.y=Math.max(-.2,9-f.t*f.t*220);if(f.s.position.y<=-.2&&!f.done){f.done=true;const q=a.set(root.position.x+f.s.position.x,.12,root.position.z+f.s.position.z);shock(q,0xffffff,2,.25,true);burst(q,8,0xdfe8f4,5,.07);SFX.block();if(foes.includes(f.e)){d.echo=true;damage(f.e,f.dmg,{melee:'katana'});d.echo=false}}
    if(f.t>.7){extra.remove(f.s);d.fall.splice(d.fall.indexOf(f),1)}}},
  final(d){for(const e of inR()){d.drop(e,80);const p=e.m.g.position;for(let i=0;i<3;i++)bolt(a.set(p.x+rnd(1,-1),9,p.z+rnd(1,-1)).clone(),center(e,new V3),boltBlue,.05,.25,.1)}S.shake=1},
  end(d){for(let i=0;i<30;i++){const s=d.field[i];burst(a.set(root.position.x+s.position.x,1,root.position.z+s.position.z),4,0xdfe8f4,4,.07)}SFX.glass()}},
 shrine:{init(d){const t=DOMAIN.temple(),f=Math.sin(S.cast0),g=Math.cos(S.cast0);t.position.set(-f*9,0,-g*9);t.rotation.y=S.cast0;extra.add(t);d.cd=.5;d.air=0},
  tick(d,dt){root.position.x=root.position.x;if((d.air-=dt)<0){d.air=.07;const an=rnd(6.3),r=rnd(13,2);slash(a.set(pos.x+Math.sin(an)*r,rnd(5,.3),pos.z+Math.cos(an)*r),rnd(3.4,1.2),Math.random()<.3?0xff3020:0xffffff);if(Math.random()<.35){const q=a.set(pos.x+Math.sin(an)*r,.1,pos.z+Math.cos(an)*r);burst(q,6,0x2a1c12,5,.12);decal(q.x,q.z,rnd(.35,.15))}}
   if((d.cd-=dt)<0){d.cd=.9;const all=foes.filter(e=>!e.k.fixed&&e.m.g.position.distanceTo(pos)<18);if(all.length){const e=all[Math.floor(Math.random()*all.length)],c=center(e,new V3);slash(c,2.6);slash(c,2,0xff3020);SFX.slash();damage(e,e.k.big?16:19,{melee:'katana'})}}},
  final(){const c=new V3(pos.x,1.2,pos.z).add(new V3(Math.sin(S.yaw)*5,0,Math.cos(S.yaw)*5));for(let i=0;i<3;i++){const g=new THREE.Group(),m=new THREE.Mesh(slashG,clear(i===1?0xffffff:0x200000,1));m.scale.set(46,[.9,.18,2.2][i],1);g.add(m);g.position.copy(c);g.lookAt(camera.position);g.rotateZ(.14);if(i===2)m.material.opacity=.35;scene.add(g);slashes.push({g,t:.5})}
   for(const e of[...foes])if(!e.k.fixed&&e.m.g.position.distanceTo(pos)<26)damage(e,110,{melee:'katana',black:true});S.stop=.2;S.shake=1.4;SFX.boom();SFX.slash();buzz([80,40,200])},
  end(){}}};

let used=false;
function start(k){const m=MODE[k],d=S.dom2={k,t:0,m,root,extra};root.position.set(pos.x,0,pos.z);root.visible=true;const open=!!LIST[k].open;
 shell.visible=!open;if(!open){shell.material.map=skyT[k]||(skyT[k]=cv(1024,512,SKY[k]));shell.material.needsUpdate=true}
 disc.material.map=floorT[k]||(floorT[k]=cv(512,512,FLOOR[k]));disc.material.needsUpdate=true;disc.material.opacity=open?.55:.94;rim.visible=!open;rim.material.color.setHex(hex(LIST[k].c));
 applyTheme(k);rain.visible=false;S.inv=Math.max(S.inv,.8);m.init(d);SFX.gong();say(LIST[k].n,1500)}
function stop(quiet){const d=S.dom2;if(!d)return;S.dom2=null;d.m.end?.(d);root.visible=false;while(extra.children.length)extra.remove(extra.children[0]);$('dbar').hidden=true;
 if(!quiet){applyTheme(levelTheme());rain.visible=!S.surv&&CH[S.ch].level==='city';shock(a.set(pos.x,.12,pos.z),0xffffff,R*1.5,.6,true);S.shake=.5}}

// ---- приём «Финал»: один раз за раскрытие ----
const fb=document.createElement('button');fb.id='dfinal';fb.hidden=true;fb.innerHTML='<small>Финал</small><b></b>';$('hud').append(fb);
function final(){if(used||S.mode!=='play'||S.fin||S.clash||!active())return;used=true;fb.hidden=true;const k=S.domain>0?'stop':S.dom2.k;say(LIST[k].f,1400);SFX.gong();SFX.boom();S.shake=1;buzz([60,40,180]);
 const f=$('flash');f.style.transition='none';f.style.opacity=.45;f.offsetWidth;f.style.transition='opacity .4s';f.style.opacity=0;
 if(k==='stop')DOMAIN.wake();
 else S.dom2.m.final(S.dom2)}
fb.addEventListener('pointerdown',v=>{v.preventDefault();if(!editing)final()});
addEventListener('keydown',e=>{if(e.code==='KeyF')final()});

const dmgPrev=damage;damage=function(e,dm,o={}){const d=S.dom2;dmgPrev(e,dm,o);if(d&&d.k==='swords'&&!d.echo&&(o.dir||o.melee)&&e.hp>0&&foes.includes(e)&&d.t>(d.last||0)+.4){d.last=d.t;d.drop(e,16)}};
const updPrev=update;update=function(dt){if(S.pick)return;updPrev(dt);const d=S.dom2;if(!d||S.mode!=='play')return;d.t+=dt;d.m.tick(d,dt);
 if(S.dom2!==d)return;const k=sm01(d.t/.5);disc.scale.setScalar(Math.max(.01,k));rim.scale.setScalar(Math.max(.01,k));shell.material.opacity=Math.min(1,d.t/.4,Math.max(0,((LIST[d.k].len||LEN)-d.t)/.4));
 $('dbar').hidden=false;const len=LIST[d.k].len||LEN;$('dbar').firstChild.style.transform=`scaleX(${clamp(1-d.t/len,0,1)})`;if(d.t>=len)stop()};
const fxPrev=fxTick;fxTick=function(dt){fxPrev(dt);const rd=Math.min(.05,S.stop>0?dt*20:dt);for(const q of[...slashes]){q.t-=rd;q.g.scale.set(1.15-Math.min(.5,q.t),Math.max(.05,Math.min(1,q.t*6)),1);if(q.t<=0){scene.remove(q.g);q.g.children.forEach(m=>m.material.dispose());slashes.splice(slashes.indexOf(q),1)}}
 const on=S.mode==='play'&&active()&&!used&&!(S.castT>0)&&!S.fin&&!S.clash;fb.hidden=!on;if(on){const k=S.domain>0?'stop':S.dom2.k;if(fb.lastChild.textContent!==LIST[k].f){fb.lastChild.textContent=LIST[k].f;fb.style.setProperty('--c',LIST[k].c)}}};
const clearPrev=resetCombat;resetCombat=function(){close();stop(true);used=false;for(const q of slashes.splice(0))scene.remove(q.g);clearPrev()};
Object.assign(DOMAIN,{SKY,FLOOR,LIST,MODE,LEN,R,extra,root,inR,near,slash,slashes,slashG,cast,stop,active,hex,add(k,info,mode,sky,floor){LIST[k]=info;MODE[k]=mode;SKY[k]=sky;FLOOR[k]=floor;button(k,info)}});
})();
// крупный план рук: в вертикальном телефоне камера дальше, кнопки на время сцены спрятаны
(()=>{const camPrev=cam;cam=function(dt){const casting=S.castT>0&&S.mode==='play',t=DCAST-S.castT;document.body.classList.toggle('casting',casting);
 if(!casting||t>=.95){camPrev(dt);return}
 const k=sm01(t/.95),p=camera.aspect<1,an=S.cast0+.55-k*.45,r=(p?3.9:2.6)-k*.7;camera.position.set(pos.x+Math.sin(an)*r,pos.y+1.45+k*.1,pos.z+Math.cos(an)*r);camera.lookAt(pos.x,pos.y+1.25,pos.z);
 if(camera.fov!==48){camera.fov=48;camera.updateProjectionMatrix()}dome.position.copy(camera.position)}})();
