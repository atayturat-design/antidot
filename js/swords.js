// Шесть «тайных искусств» на колесе и расширение «Кладбище клинков»: мечи в земле, в каждом своя техника.
// Правило клинков: целый враг никогда не умирает от первого удара меча.
(()=>{
const basic=(color,o={})=>new THREE.MeshBasicMaterial({color,fog:false,...o}),clear=(color,op,o={})=>basic(color,{transparent:true,opacity:op,depthWrite:false,side:THREE.DoubleSide,...o});
const flat=(e,p=pos)=>Math.hypot(e.m.g.position.x-p.x,e.m.g.position.z-p.z);
const live=(r=99,p=pos)=>foes.filter(e=>!e.k.fixed&&flat(e,p)<r).sort((a_,b_)=>flat(a_,p)-flat(b_,p));
const fwd=()=>new V3(Math.sin(S.yaw),0,Math.cos(S.yaw));
const inCone=(e,half,r)=>{const q=e.m.g.position,dx=q.x-pos.x,dz=q.z-pos.z,d=Math.hypot(dx,dz);return d<r&&(d<1.6||Math.abs(angDiff(Math.atan2(dx,dz),S.yaw))<half)};
const fx=[];// короткие предметы: {o,t,life,tick,end}
const add=(o,life,tick,end)=>{scene.add(o);fx.push({o,t:0,life,tick,end});return o};
const planeG=new THREE.PlaneGeometry(1,1);
function line(a_,b_,color,w=.12,life=.4){const m=new THREE.Mesh(planeG,clear(color,1,{blending:THREE.AdditiveBlending})),d=a_.distanceTo(b_);m.position.copy(a_).lerp(b_,.5);m.lookAt(camera.position);
 const x=b_.clone().sub(a_).normalize(),z=m.position.clone().sub(camera.position).normalize(),y=z.clone().cross(x).normalize();m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,x.clone().cross(y)));m.scale.set(d,w,1);
 add(m,life,(q,k)=>{m.material.opacity=1-k;m.scale.y=w*(1-k*.7)},()=>m.material.dispose())}
const cutMark=(p,color=0xff2030,len=2.4)=>{const an=rnd(1.2,-1.2),s=Math.cos(S.yaw),c_=-Math.sin(S.yaw),v=new V3(s*Math.cos(an),Math.sin(an),c_*Math.cos(an)).multiplyScalar(len/2);line(p.clone().sub(v),p.clone().add(v),0xffffff,.09,.3);line(p.clone().sub(v),p.clone().add(v),color,.3,.45)};
const veil=document.createElement('div');veil.id='gveil';document.body.append(veil);
const flashVeil=(kind,ms)=>{veil.className=kind;veil.style.animationDuration=ms+'ms';veil.style.animationName='none';veil.offsetWidth;veil.style.animationName=kind==='black'?'gblack':'gcrack'};

// ================= УДАР КЛИНКА =================
function hit(e,d,o={}){if(!foes.includes(e))return;const c=center(e,new V3);
 if(!e.k.big&&!e.k.fixed){d=Math.min(d,Math.floor(e.max*.55));if(!e.bladed)d=Math.min(d,e.hp-1);e.bladed=(e.bladed||0)+1}
 if(d<1){d=0;e.bladed=(e.bladed||0)+1;return}
 cutMark(c,o.color,3.4);cutMark(c,o.color,1.8);burst(c,12,0x8a0410,8,.11);burst(c,8,o.color||0xffffff,9,.06);if(o.color)shock(c,o.color,1.3,.2);damage(e,d,{melee:'blade',black:!!o.black,dir:c.clone().sub(pos).setY(0).normalize()})}
const pct=(e,small,big)=>e.k.big?big:e.max*small;

// ================= ПРИЁМЫ БОССОВ: украденные и из «меча хозяина» =================
const BNAME={alpha:'Вожак стаи',butcher:'Мясник',driver:'Машинист',chief:'Главврач',boss:'Страж',zarubin:'Зарубин',lynx:'Рысь',kai:'Кай',inga:'Инга',gromov:'Громов',mark:'Марк',sablin:'Саблин'};
const bossColor=k=>{const v=window.BOSS?.[k]||(typeof BOSS!=='undefined'?BOSS[k]:null);return v?parseInt(v.c.slice(1),16):0xffd24a};
const bossType=k=>(typeof BOSS!=='undefined'&&BOSS[k]?.hz?.[0])||({brute:'ring',spitter:'circle',runner:'lane'})[k]||'circle';
function technique(k,power=1){const c=bossColor(k),type=bossType(k),dmg=e=>pct(e,.55,150*power);SFX.cast();S.shake=Math.max(S.shake,.6);
 if(type==='ring'){let r=1;const got=new Set,m=new THREE.Mesh(new THREE.RingGeometry(.9,1,48).rotateX(-Math.PI/2),clear(c,.95));m.position.set(pos.x,.3,pos.z);
  add(m,.7,(q,t,dt)=>{r+=dt*19;m.scale.setScalar(r);m.material.opacity=1-t;for(const e of live(r,m.position))if(!got.has(e)){got.add(e);e.stun=Math.max(e.stun||0,e.k.big?.4:1.2);hit(e,dmg(e),{color:c})}},()=>{m.geometry.dispose();m.material.dispose()})}
 else if(type==='lane'){const f=fwd(),from=pos.clone(),got=new Set,g=new THREE.Group();for(const s of[-.8,0,.8]){const q=new THREE.Mesh(planeG,clear(c,.8,{blending:THREE.AdditiveBlending}));q.scale.set(.5,2.4,1);q.position.x=s;g.add(q)}g.position.copy(from).setY(1.2);g.rotation.y=S.yaw;
  add(g,.75,(q,t)=>{g.position.set(from.x+f.x*t*24,1.2,from.z+f.z*t*24);for(const e of live(2.6,g.position))if(!got.has(e)){got.add(e);e.stun=1;hit(e,dmg(e),{color:c})}})}
 else{const list=live(20).slice(0,6),got=new Set;for(let i=0;i<Math.max(3,list.length);i++){const e=list[i],p=e?e.m.g.position:new V3(pos.x+rnd(7,-7),0,pos.z+rnd(7,-7)),m=new THREE.Mesh(new THREE.ConeGeometry(.26,1.9,5),basic(c));m.rotation.x=Math.PI;m.position.set(p.x,11+i,p.z);
   let done=false;add(m,.9,(q,t)=>{if(e&&foes.includes(e)){m.position.x=p.x;m.position.z=p.z}m.position.y=Math.max(1,11+i-q.t*q.t*55);if(!done&&m.position.y<=1){done=true;shock(a.set(m.position.x,.12,m.position.z),c,3,.35,true);burst(a.set(m.position.x,.4,m.position.z),12,c,5,.1);SFX.slam();for(const o of live(1.9,m.position))if(!got.has(o)){got.add(o);hit(o,dmg(o),{color:c})}}},()=>{m.geometry.dispose();m.material.dispose()})}}}

// ================= ТЕХНИКИ МЕЧЕЙ =================
const TECH={
 mute:{n:'Отсечение звука',u:3,col:0x8ad8ff,d:'враги перестают применять способности',use(){const l=live(9).filter(e=>inCone(e,1,9));for(const e of l){e.mute=8;num(center(e,a).clone().setY(2.8),'немой','crit');hit(e,pct(e,.4,80),{color:0x8ad8ff})}shock(a.set(pos.x,.12,pos.z),0x8ad8ff,9,.5,true);SFX.block()}},
 reap:{n:'Жатва',u:4,col:0x9aff7a,d:'удары лечат, убийства лечат сильно',use(){const l=live(4.5).filter(e=>inCone(e,1.5,4.5));for(const e of l){hit(e,pct(e,.45,85),{color:0x9aff7a});heal(foes.includes(e)?5:18)}for(let i=0;i<3;i++)cutMark(new V3(pos.x,1.2,pos.z).addScaledVector(fwd(),2),0x9aff7a,4.5);SFX.slash()}},
 sky:{n:'Расколотое небо',u:1,col:0xffffff,d:'один замах режет всё впереди',use(){const c=new V3(pos.x,2.2,pos.z).addScaledVector(fwd(),6),r=new V3(Math.cos(S.yaw),0,-Math.sin(S.yaw)).multiplyScalar(13);line(c.clone().sub(r).setY(.6),c.clone().add(r).setY(5.5),0xffffff,.55,.8);line(c.clone().sub(r).setY(.6),c.clone().add(r).setY(5.5),0xff2030,1.6,1);
   flashVeil('crack',800);for(const e of live(24).filter(e=>inCone(e,.9,24))){e.stun=1;hit(e,pct(e,.55,220),{black:true})}S.stop=.18;S.shake=1.4;SFX.glass();SFX.boom();buzz([60,40,160])}},
 exec:{n:'Вертикальная казнь',u:2,col:0xffb040,d:'прыжок и удар сверху с трещиной',use(){const t=aim(.3)||live(13)[0],to=t?t.m.g.position.clone():pos.clone().addScaledVector(fwd(),6);const d=Math.max(0,Math.hypot(to.x-pos.x,to.z-pos.z)-1.2),f=new V3(to.x-pos.x,0,to.z-pos.z).normalize();vel.y=8.5;S.air=1;S.ground=false;S.inv=Math.max(S.inv,.7);S.dash={t:.4,x:f.x,z:f.z,sp:d/.4};
   const m=new THREE.Group();add(m,.42,null,()=>{const p=new V3(pos.x,.1,pos.z);for(let i=0;i<9;i++){const k=i/9*7,q=p.clone().addScaledVector(f,k),q2=p.clone().addScaledVector(f,k+.9);q2.x+=rnd(.5,-.5);q2.z+=rnd(.5,-.5);line(q.setY(.15),q2.setY(.15),0xffb040,.3,.9);burst(q2,3,0x3a2c1c,6,.14)}
     shock(p,0xffb040,5,.45,true);S.shake=1;SFX.slam();buzz(90);for(const e of live(9,p)){const x=e.m.g.position.x-p.x,z=e.m.g.position.z-p.z,al=x*f.x+z*f.z,sd=Math.abs(x*f.z-z*f.x);if(flat(e,p)<3||al>0&&al<8&&sd<1.3){e.stun=1;hit(e,pct(e,.55,170),{color:0xffb040})}}})}},
 shade:{n:'Похищение тени',u:4,col:0x9a6aff,d:'убитый встаёт тенью и дерётся за вас',can(){const t=aim(.3)||live(7)[0];if(!t||flat(t)>8){say('Подойдите ближе',700);return false}return true},use(){const t=aim(.3)||live(7)[0];if(!t||flat(t)>8)return;const p=t.m.g.position,at=p.clone();line(new V3(pos.x,1.3,pos.z),center(t,new V3),0x9a6aff,.25,.35);hit(t,pct(t,.55,120),{color:0x9a6aff});if(!foes.includes(t))shadow(at);SFX.slash()}},
 flower:{n:'Кровавый цветок',u:2,col:0xff2040,d:'меч в земле, вокруг растут лезвия',use(){const p=pos.clone().addScaledVector(fwd(),3.5);p.y=0;const g=new THREE.Group();g.position.copy(p);const blades=[];for(let i=0;i<14;i++){const an=i/14*6.2832,r=1.4+(i%2)*1.9,m=new THREE.Mesh(new THREE.ConeGeometry(.16,1.9,4),basic(i%2?0x8a0414:0xd01830));m.position.set(Math.sin(an)*r,-1,Math.cos(an)*r);m.rotation.set(Math.cos(an)*.5,0,-Math.sin(an)*.5);g.add(m);blades.push(m)}
   let next=.15,n=0;add(g,4.2,(q)=>{const k=(q.t%1);for(const m of blades)m.position.y=-1+Math.min(1,Math.sin(Math.min(1,k*2)*Math.PI/2))*1.7*(q.t<3.9?1:Math.max(0,(4.2-q.t)/.3));if(q.t>next&&n<4){next+=1;n++;shock(a.set(p.x,.1,p.z),0xff2040,4.4,.35,true);SFX.slash();for(const e of live(4.2,p)){e.stun=Math.max(e.stun||0,e.k.big?.1:.35);hit(e,pct(e,.36,55),{color:0xff2040})}}},()=>{for(const m of blades){m.geometry.dispose();m.material.dispose()}})}},
 last:{n:'Последний взмах',u:1,col:0xff3040,d:'всё чернеет, потом все враги разом получают разрез',use(){const l=live(17);flashVeil('black',900);S.inv=Math.max(S.inv,1.2);for(const e of l)e.stun=Math.max(e.stun||0,1.1);SFX.gong();
   add(new THREE.Group(),.75,null,()=>{for(const e of l)hit(e,pct(e,.55,240),{black:true});S.shake=1.3;S.stop=.14;SFX.boom();SFX.slash();buzz([80,40,200])})}}};
// ---- новые техники ----
const ghost=(col,scale,op=.9)=>{const g=blade(col,false);g.scale.setScalar(scale);bare(g);for(const m of g.children)if(m.isMesh&&m.material===steel){m.material=clear(col,op,{blending:THREE.AdditiveBlending});g.userData.own=m.material}return g};
// призрачные клинки без мелочей рукояти и свечения: десятки таких не должны тормозить телефон
const bare=g=>{for(const m of[...g.children])if(m.isSprite||m.geometry===ringG_||m.geometry===gripG)g.remove(m)},thin=()=>document.body.classList.contains('lite');
const later=(t,f)=>add(new THREE.Group(),t,null,f);
Object.assign(TECH,{
 rain:{n:'Дождь клинков',u:2,col:0x9ad8ff,d:'с неба падают десятки мечей',use(){const c=pos.clone().addScaledVector(fwd(),6),got=new Map;shock(a.set(c.x,.1,c.z),0x9ad8ff,7,.8,true);
   for(let i=0,n=thin()?16:26;i<n;i++){const t=live(10,c)[i%Math.max(1,live(10,c).length)],x=i<12&&t?t.m.g.position.x+rnd(.5,-.5):c.x+rnd(6,-6),z=i<12&&t?t.m.g.position.z+rnd(.5,-.5):c.z+rnd(6,-6),m=ghost(0x9ad8ff,1.5),delay=rnd(1.1);m.rotation.x=Math.PI/2+rnd(.2,-.2);m.rotation.z=rnd(.2,-.2);m.position.set(x,14,z);m.visible=false;let done=false;
    add(m,delay+1.5,q=>{const k=q.t-delay;if(k<0)return;m.visible=true;m.position.y=Math.max(.9,14-k*42);if(!done&&m.position.y<=.9){done=true;burst(a.set(x,.2,z),7,0x9ad8ff,5,.08);if(i%3===0){shock(a.set(x,.1,z),0x9ad8ff,2.2,.3,true);SFX.slash();S.shake=Math.max(S.shake,.4)}for(const e of live(1.7,m.position))if((got.get(e)||0)<2){got.set(e,(got.get(e)||0)+1);e.stun=Math.max(e.stun||0,e.k.big?.1:.6);hit(e,pct(e,.34,60),{color:0x9ad8ff})}}},()=>m.userData.own?.dispose())}}},
 dance:{n:'Сто разрезов',u:1,col:0xff5070,d:'клинок мечется между всеми врагами',use(){const list=live(15).slice(0,10);if(!list.length)return;flashVeil('black',350);S.inv=Math.max(S.inv,2.1);for(const e of list)e.stun=Math.max(e.stun||0,2.2);
   let prev=new V3(pos.x,1.2,pos.z);for(let i=0;i<18;i++)later(.1+i*.075,()=>{const alive=list.filter(e=>foes.includes(e));const e=alive[i%Math.max(1,alive.length)],p=e?center(e,new V3):new V3(pos.x+rnd(6,-6),rnd(2,.6),pos.z+rnd(6,-6));line(prev,p,0xffffff,.1,.5);line(prev,p,0xff3050,.36,.7);cutMark(p,0xff3050,3);burst(p,8,0x8a0410,8,.1);if(i%3===0){SFX.slash();buzz(20)}S.shake=Math.max(S.shake,.3);prev=p;if(e&&i<alive.length)hit(e,pct(e,.3,40),{color:0xff3050})});
   later(1.6,()=>{flashVeil('crack',600);for(const e of list)if(foes.includes(e))hit(e,pct(e,.55,180),{black:true,color:0xff3050});S.stop=.16;S.shake=1.3;SFX.boom();SFX.glass();buzz([70,40,180])})}},
 giant:{n:'Меч великана',u:1,col:0xffd060,d:'огромный клинок падает с неба и раскалывает землю',use(){const f=fwd(),p=pos.clone().addScaledVector(f,7);p.y=0;const m=ghost(0xffd060,8,.75);m.rotation.set(Math.PI/2,0,0);m.rotation.order='YXZ';m.rotation.y=S.yaw;m.position.set(p.x,34,p.z);let done=false;SFX.gong();S.inv=Math.max(S.inv,1.4);
   for(let i=0;i<3;i++)shock(a.set(p.x,.1+i*.02,p.z),0xffd060,3+i*2.5,.8,true);
   add(m,2.4,q=>{m.position.y=q.t<.55?34-q.t*8:Math.max(8.2,29.6-(q.t-.55)*95);if(!done&&m.position.y<=8.2){done=true;flashVeil('crack',700);S.stop=.2;S.shake=1.8;SFX.boom();SFX.slam();buzz([90,40,200]);shock(a.set(p.x,.15,p.z),0xffffff,9,.5,true);shock(a.set(p.x,.18,p.z),0xffd060,13,.8,true);
      for(let i=0;i<14;i++){const an=i/14*6.283,q1=p.clone().add(new V3(Math.sin(an),0,Math.cos(an)).multiplyScalar(rnd(7,4))),mid=p.clone().lerp(q1,.5).add(new V3(rnd(1,-1),0,rnd(1,-1)));line(p.clone().setY(.15),mid.setY(.15),0xffd060,.35,1.4);line(mid,q1.setY(.15),0xffd060,.22,1.4);burst(q1,6,0x3a2c1c,8,.16)}
      burst(a.set(p.x,1,p.z),60,0xffd060,12,.13);for(const e of live(9,p)){e.stun=Math.max(e.stun||0,e.k.big?.6:1.5);hit(e,pct(e,.55,260),{color:0xffd060})}}
     if(q.t>1.8&&m.userData.own)m.userData.own.opacity=Math.max(0,(2.4-q.t)*1.2)},()=>m.userData.own?.dispose())}},
 ring:{n:'Хоровод клинков',u:3,col:0x8affc0,d:'восемь мечей кружат рядом и режут всё близкое',use(){const g=new THREE.Group(),list=[];for(let i=0;i<8;i++){const m=ghost(0x8affc0,1.2);g.add(m);list.push(m)}const cool=new Map;SFX.cast();shock(a.set(pos.x,.1,pos.z),0x8affc0,5,.5,true);
   add(g,6,(q,k,dt)=>{const r=2.6*Math.min(1,q.t*3)+(k>.9?(k-.9)*60:0);g.position.set(pos.x,pos.y+1.1,pos.z);list.forEach((m,i)=>{const an=q.t*5.2+i*.785;m.position.set(Math.sin(an)*r,Math.sin(q.t*7+i)*.25,Math.cos(an)*r);m.rotation.set(0,an+1.9,0)});
     for(const[e,t]of cool)cool.set(e,t-dt);for(const e of live(3.4))if(!(cool.get(e)>0)){cool.set(e,.55);e.stun=Math.max(e.stun||0,e.k.big?.05:.3);hit(e,pct(e,.3,14),{color:0x8affc0});SFX.slash()}},()=>{for(const m of list)m.userData.own?.dispose()})}},
 moon:{n:'Лунный серп',u:3,col:0xc8b0ff,d:'три летящих серпа режут насквозь',use(){const base=S.yaw;for(const[off,delay]of[[0,0],[-.32,.16],[.32,.32]])later(delay+.01,()=>{const an=base+off,fx_=Math.sin(an),fz=Math.cos(an),g=new THREE.Group(),mats=[[1.5,2.6,0xc8b0ff,.55],[2.3,2.55,0xffffff,.95],[2.55,3,0x7040ff,.4]].map(([r0,r1,c,o])=>{const m=clear(c,o,{blending:THREE.AdditiveBlending});g.add(new THREE.Mesh(new THREE.RingGeometry(r0,r1,32,1,-Math.PI/2-1.15,2.3).rotateX(Math.PI/2),m));return m}),from=pos.clone(),got=new Set;g.position.copy(from).setY(1.2);g.rotation.set(0,an,off*1.4,'YXZ');SFX.slash();S.shake=Math.max(S.shake,.35);
   add(g,.85,(q,k)=>{const dist_=1+k*24;g.position.set(from.x+fx_*(dist_-2.4),1.2,from.z+fz*(dist_-2.4));g.scale.setScalar(.7+k*.6);mats.forEach(m=>m.opacity*=k>.7?.86:1);if(Math.random()<.7)burst(a.set(g.position.x+fx_*2.4,rnd(1.8,.3),g.position.z+fz*2.4),2,0xc8b0ff,2,.07);
     a.set(from.x+fx_*dist_,0,from.z+fz*dist_);for(const e of live(2.4,a))if(!got.has(e)){got.add(e);e.stun=Math.max(e.stun||0,e.k.big?.2:.8);hit(e,pct(e,.45,50),{color:0xc8b0ff})}},()=>{for(const c of g.children)c.geometry.dispose();for(const m of mats)m.dispose()})})}}});
const master=k=>({n:'Меч хозяина: '+(BNAME[k]||k),u:2,col:bossColor(k),boss:k,d:'приём побеждённого босса',use(){technique(k)}});

// теневые бойцы
const shades=[],shadeM=clear(0x2a0c58,.85,{side:THREE.FrontSide});
function shadow(p){if(shades.length>=3)return;const h=makeHero(),kill=[];h.g.traverse(o=>{if(o.isSprite||o.userData.noflash)kill.push(o);else if(o.isMesh)o.material=shadeM});for(const o of kill)o.parent?.remove(o);h.fl.visible=false;h.g.position.copy(p);h.g.position.y=0;scene.add(h.g);shades.push({h,t:9,cd:.6});shock(a.set(p.x,.1,p.z),0x9a6aff,2.4,.5,true)}
function shadeTick(dt){for(const q of[...shades]){q.t-=dt;q.cd-=dt;const p=q.h.g.position,e=live(14,p)[0];let sp=0;if(e){const x=e.m.g.position.x-p.x,z=e.m.g.position.z-p.z,d=Math.hypot(x,z)||1;q.h.g.rotation.y=Math.atan2(x,z);if(d>1.4){sp=5.5;p.x+=x/d*sp*dt;p.z+=z/d*sp*dt}else if(q.cd<=0){q.cd=.9;hit(e,pct(e,.34,35),{color:0x9a6aff});SFX.slash()}}
  heroAnim(q.h,dt,sp,false,{...S,act:null,punch:null,dash:null,fin:null,w:'knife',air:0,ground:true,recoil:0,reloadT:0,dead:0,flinch:0,land:0});if(q.t<=0){burst(a.set(p.x,1,p.z),20,0x2a0c58,4,.14);scene.remove(q.h.g);shades.splice(shades.indexOf(q),1)}}}

// ================= КЛАДБИЩЕ КЛИНКОВ =================
const steel=basic(0xcfd8e4),dark=basic(0x0c0608),gold=basic(0xffc83d),wrapM=basic(0x3a0810);
// ---- клинок: изогнутое лезвие, цуба, обмотка. Лежит вдоль +z, рукоять в нуле ----
const bladeG=(()=>{const sh=new THREE.Shape();sh.moveTo(.1,-.05);sh.quadraticCurveTo(.7,-.085,1.22,.035);sh.quadraticCurveTo(.95,.06,.1,.05);const g=new THREE.ExtrudeGeometry(sh,{depth:.024,bevelEnabled:false,curveSegments:8});g.translate(0,0,-.012);g.rotateY(-Math.PI/2);return g})();
const edgeG=(()=>{const sh=new THREE.Shape();sh.moveTo(.12,-.05);sh.quadraticCurveTo(.7,-.085,1.22,.035);sh.quadraticCurveTo(.7,-.045,.12,-.012);const g=new THREE.ShapeGeometry(sh,10);g.rotateY(-Math.PI/2);return g})();
const guardG=new THREE.CylinderGeometry(.11,.11,.03,8).rotateX(Math.PI/2),gripG=new THREE.CylinderGeometry(.028,.032,.3,7).rotateX(Math.PI/2),ringG_=new THREE.TorusGeometry(.033,.009,4,8);
// мелкие части клинка склеены в общие фигуры: меньше вызовов отрисовки
function join(list){const pos_=[],o=new THREE.Object3D;for(const[geo,x,y,z,s_=1]of list){o.position.set(x,y,z);o.scale.setScalar(s_);o.updateMatrix();const q=geo.index?geo.toNonIndexed():geo.clone();q.applyMatrix4(o.matrix);const a_=q.attributes.position.array;for(let i=0;i<a_.length;i++)pos_.push(a_[i]);q.dispose()}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos_,3));g.computeBoundingSphere();return g}
const edges2=join([[edgeG,.016,0,0],[edgeG,-.016,0,0]]),rings=[0,1,2,3].map(i=>[ringG_,0,0,.04-i*.065]),hiltG=join([[guardG,0,0,.09],...rings,[guardG,0,0,-.23,.4]]),hiltB=join([[guardG,0,0,.09],...rings]);
function blade(col,isBoss){const g=new THREE.Group(),m=(geo,mat,z=0)=>{const q=new THREE.Mesh(geo,mat);q.position.z=z;q.userData.noflash=true;g.add(q);return q};
 m(bladeG,isBoss?gold:steel);m(edges2,basic(col,{side:THREE.DoubleSide,transparent:true,opacity:.95,blending:THREE.AdditiveBlending}));
 m(isBoss?hiltB:hiltG,dark);m(gripG,wrapM,-.07);if(isBoss)m(guardG,gold,-.23).scale.setScalar(.4);
 const l=glow(isBoss?1.3:.9,{color:col,opacity:isBoss?.6:.4});l.position.z=.65;g.add(l);return g}
function planted(col,isBoss){const g=new THREE.Group(),b_=blade(col,isBoss);for(const m of[...b_.children])if(m.geometry===ringG_)b_.remove(m);b_.rotation.x=Math.PI/2;b_.position.y=1.12;b_.scale.setScalar(isBoss?1.25:1.05);g.add(b_);
 const beam=new THREE.Mesh(new THREE.CylinderGeometry(.16,.28,2.6,10,1,true),clear(col,isBoss?.17:.09,{blending:THREE.AdditiveBlending}));beam.position.y=1.3;g.add(beam);
 const mark=new THREE.Mesh(new THREE.RingGeometry(.34,.46,20).rotateX(-Math.PI/2),clear(col,.7));mark.position.y=.05;g.add(mark);g.userData={beam,mark};return g}
const wipeSword=m=>{scene.remove(m);const u=m.userData;if(u.beam){u.beam.geometry.dispose();u.beam.material.dispose();u.mark.geometry.dispose();u.mark.material.dispose()}};

// ---- дуга удара и след лезвия ----
function arc(color,tilt=0,size=1,dirn=1,y=1.15){const g=new THREE.Group(),mk_=(r0,r1,c,o)=>{const q=new THREE.Mesh(new THREE.RingGeometry(r0,r1,40,1,-Math.PI/2-1.5,3).rotateX(Math.PI/2),clear(c,o,{blending:THREE.AdditiveBlending}));g.add(q);return q};
 const m=[mk_(1.25,1.9,color,.26),mk_(1.78,1.92,0xffffff,.8),mk_(1.92,2.15,color,.22)];g.position.set(pos.x,pos.y+y,pos.z);g.rotation.set(0,S.face,tilt,'YXZ');
 add(g,.3,(q,k)=>{const e=1-Math.pow(1-k,3);g.scale.setScalar(size*(.65+e*.55));g.rotation.y=S.face+(e-.5)*dirn*1.3;for(const x of m)x.material.opacity*=k>.35?.82:1},()=>{for(const x of m){x.geometry.dispose();x.material.dispose()}})}
const TN=16,trailG=new THREE.BufferGeometry(),trailP=new Float32Array(TN*6),trailC=new Float32Array(TN*6),trailI=[];
for(let i=0;i<TN-1;i++){const a_=i*2;trailI.push(a_,a_+1,a_+2,a_+1,a_+3,a_+2)}
trailG.setAttribute('position',new THREE.BufferAttribute(trailP,3));trailG.setAttribute('color',new THREE.BufferAttribute(trailC,3));trailG.setIndex(trailI);
const trail=new THREE.Mesh(trailG,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));trail.frustumCulled=false;trail.visible=false;scene.add(trail);
const past=[],tc=new THREE.Color;
function drawTrail(on,col){if(on){hero.g.updateMatrixWorld(true);past.unshift([hero.wp.localToWorld(new V3(0,0,.3)),hero.wp.localToWorld(new V3(0,.02,1.3))])}else past.pop();past.length=Math.min(past.length,TN);
 trail.visible=past.length>1;if(!trail.visible)return;tc.setHex(col);for(let i=0;i<TN;i++){const q=past[Math.min(i,past.length-1)],k=Math.max(0,1-i/past.length);trailP.set([q[0].x,q[0].y,q[0].z,q[1].x,q[1].y,q[1].z],i*6);trailC.set([tc.r*k*.25,tc.g*k*.25,tc.b*k*.25,(tc.r*.6+.4)*k,(tc.g*.6+.4)*k,(tc.b*.6+.4)*k],i*6)}
 trailG.attributes.position.needsUpdate=trailG.attributes.color.needsUpdate=true}

// ---- позы: [x,y,z кисти, наклон, поворот, крен клинка, поворот корпуса, наклон корпуса] ----
const IDLE=[-.16,.2,.34,-.85,-.2,0,0,0],RUNP=[-.32,.06,.06,.75,.55,0,0,.1];
const HIGH=[-.05,.9,.04,-2.7,0,0,0,-.34],LOWF=[-.05,.14,.52,.75,0,0,0,.55];
const MOVES={
 mute:{d:.6,at:.5,arc:[0,1.25,1],p:[[0,IDLE],[.34,[-.48,.55,.06,-.8,-1.9,-1.45,-.95,-.1]],[.56,[.2,.26,.48,.15,1.6,-1.45,.95,.22]],[.76,[.28,.16,.3,.3,2.2,-1.45,1.05,.2]],[1,IDLE]]},
 reap:{d:.7,at:.45,spin:[.2,.75],arc:[0,1.2,1],p:[[0,IDLE],[.2,[-.55,.36,.14,0,-1.7,-1.45,-.8,.1]],[.75,[-.55,.34,.2,.1,-1.5,-1.45,-.4,.2]],[1,IDLE]]},
 sky:{d:1,at:.6,two:1,arc:[1.57,1.9,1],p:[[0,IDLE],[.45,HIGH],[.54,[-.05,.94,-.02,-2.95,0,0,0,-.42]],[.64,LOWF],[.84,[-.05,.08,.46,1.05,0,0,0,.58]],[1,IDLE]]},
 exec:{d:.8,at:0,two:1,arcAt:.54,arc:[1.57,1.35,1],p:[[0,IDLE],[.2,HIGH],[.46,[-.05,.94,-.02,-2.95,0,0,0,-.4]],[.56,[-.05,.05,.5,1.2,0,0,0,.7]],[.82,[-.05,.04,.48,1.25,0,0,0,.66]],[1,IDLE]]},
 shade:{d:.6,at:.5,arc:null,p:[[0,IDLE],[.36,[-.36,.34,-.08,0,0,0,-.75,-.1]],[.52,[-.06,.38,.72,0,0,0,.55,.36]],[.8,[-.08,.36,.66,0,0,0,.45,.3]],[1,IDLE]]},
 flower:{d:.75,at:.55,squat:1,two:1,arc:null,p:[[0,IDLE],[.35,[-.08,.78,.32,1.8,0,0,0,-.2]],[.55,[-.06,0,.44,1.55,0,0,0,.66]],[.8,[-.06,0,.44,1.55,0,0,0,.66]],[1,IDLE]]},
 last:{d:1.15,at:0,arcAt:.68,squat:.7,arc:[-.35,1.6,-1],p:[[0,IDLE],[.2,[.2,.1,.18,.25,2,1.4,.7,.4]],[.64,[.22,.09,.16,.3,2.1,1.4,.75,.45]],[.7,[-.55,.4,.3,-.2,-1.8,-1.4,-.9,0]],[.9,[-.6,.44,.14,-.3,-2.2,-1.4,-1,-.05]],[1,IDLE]]},
 rain:{d:.8,at:.55,two:1,arc:null,p:[[0,IDLE],[.4,[-.1,.95,.12,-1.9,0,0,0,-.34]],[.62,[-.08,.98,.14,-1.8,0,0,0,-.36]],[1,IDLE]]},
 dance:{d:.7,at:.45,spin:[.15,.7],arc:[0,1.4,1],p:[[0,IDLE],[.2,[-.55,.4,.14,0,-1.7,-1.45,-.8,.1]],[.75,[-.55,.34,.2,.1,-1.5,-1.45,-.4,.2]],[1,IDLE]]},
 giant:{d:1.1,at:.5,two:1,squat:.8,arc:[1.57,2.2,1],p:[[0,IDLE],[.42,HIGH],[.52,[-.05,.96,-.02,-2.95,0,0,0,-.44]],[.66,LOWF],[.86,[-.05,.06,.48,1.15,0,0,0,.6]],[1,IDLE]]},
 ring:{d:.6,at:.4,spin:[.15,.8],arc:[0,1.3,1],p:[[0,IDLE],[.3,[-.5,.5,.16,-.2,-1.7,-1.4,-.7,.05]],[.8,[-.5,.45,.2,-.1,-1.5,-1.4,-.4,.1]],[1,IDLE]]},
 moon:{d:.75,at:.45,arc:[.3,1.7,1],p:[[0,IDLE],[.34,[-.5,.62,.04,-1,-1.9,-1.45,-.9,-.14]],[.54,[.22,.22,.5,.2,1.6,-1.45,.95,.26]],[.78,[.3,.12,.28,.35,2.2,-1.45,1.05,.22]],[1,IDLE]]},
 master:{d:.8,at:.5,two:1,arc:[.8,1.5,1],p:[[0,IDLE],[.4,[-.4,.86,.02,-2.2,-1,-.8,-.6,-.25]],[.56,[.2,.16,.5,.7,.9,-.8,.6,.45]],[.82,[.24,.08,.38,.9,1.2,-.8,.7,.45]],[1,IDLE]]}};
const PULL=[[0,IDLE],[.4,[-.1,.02,.46,1.55,0,0,0,.72]],[.52,[-.1,.06,.46,1.5,0,0,0,.66]],[.76,[-.12,.86,.22,-1.7,-.2,0,-.2,-.28]],[1,IDLE]],PULLD=.65;

let hand=null;
function dropHand(){if(hand){hero.wp.remove(hand);hand=null}hero.w=null;hero.b.rotation.y=0;past.length=0;trail.visible=false}
const animPrev=heroAnim;heroAnim=function(h,dt,sp,aiming,s=S){animPrev(h,dt,sp,aiming,s);if(h!==hero||!G||!(G.held||G.pull)||s.fin||S.castT>0)return;
 const sw=G.sw,pl=G.pull;for(const k in h.models)h.models[k].visible=false;h.held.visible=false;
 let q,two=0,squat=0,spin=0;
 if(pl){const k=clamp(pl.t/PULLD,0,1);q=key(PULL,k);two=k<.5?1:0;squat=Math.sin(clamp(k/.75,0,1)*Math.PI)}
 else if(sw){const k=clamp(sw.t/sw.m.d,0,1);q=key(sw.m.p,k);two=sw.m.two||0;squat=(sw.m.squat||0)*Math.sin(clamp(k*1.15,0,1)*Math.PI);
  if(sw.m.spin){const[a_,b_]=sw.m.spin;spin=-sm01((k-a_)/(b_-a_))*6.2832}}
 else{q=(sp>2&&!aiming?RUNP:IDLE).slice();q[1]+=Math.sin(performance.now()*.0021)*.012}
 h.b.rotation.y=spin;h.b.position.y-=squat*.3;if(squat>0){h.legs[0].rotation.x-=squat*.9;h.legs[1].rotation.x+=squat*.3;h.legs[0].userData.k.rotation.x+=squat*1.1;h.legs[1].userData.k.rotation.x+=squat*.8}
 h.t.rotation.set(q[7],q[6],0);h.head.rotation.set(-q[7]*.5,-q[6]*.7,0);
 ik(h.arm[0],q[0],q[1],q[2],-1);h.wp.position.copy(h.arm[0].h.position);h.wp.rotation.set(q[3],q[4],q[5],'YXZ');h.wp.scale.set(1,1,1);h.wp.visible=true;h.wp.updateMatrix();
 if(two){const g=new V3(0,0,-.17).applyMatrix4(h.wp.matrix);ik(h.arm[1],g.x,g.y,g.z,1)}else if(sw)ik(h.arm[1],.42,.3,sw.m.spin?.1:-.14,1)};

function beaten(){const got=new Set(Object.keys(meta.trophy||{}));for(let i=0;i<Math.min(store.open||0,CH.length);i++)for(const q of CH[i].steps)if(q.t==='boss'&&BNAME[q.k])got.add(q.k);return[...got]}
let G=null;
const keys=Object.keys(TECH);let bag=[];
const pick=()=>{if(!bag.length)bag=[...keys].sort(()=>Math.random()-.5);return bag.pop()};
function spot(min){let x,z,i=0;do{const an=rnd(6.283),r=rnd(12.5,min);x=clamp(G.c.x+Math.sin(an)*r,-L.x+1,L.x-1);z=clamp(G.c.z+Math.cos(an)*r,L.z0+1,L.z1-1)}while((!free(x,z,.5)||G.field.some(s=>Math.hypot(s.x-x,s.z-z)<2.2)||Math.hypot(x-pos.x,z-pos.z)<2.2)&&i++<40);return{x,z}}
function plant(boss){const k=boss?null:pick(),t=boss?master(boss):TECH[k],p=spot(boss?8:3),m=planted(t.col,!!boss);m.position.set(p.x,-2,p.z);m.rotation.set(rnd(.2,-.2),rnd(6.3),rnd(.2,-.2));scene.add(m);G.field.push({...p,m,t,k,age:0})}
// ---- взять меч: присесть, взяться, выдернуть ----
function take(i){const s=G.field.splice(i,1)[0];G.pull={s,t:0};S.face=Math.atan2(s.x-pos.x,s.z-pos.z);S.inv=Math.max(S.inv,PULLD+.15);S.reloadT=0;SFX.pick()}
function yank(){const{s}=G.pull,c=s.t.col,p=new V3(s.x,.12,s.z);for(let i=0;i<8;i++){const an=i/8*6.283;line(p.clone(),new V3(s.x+Math.sin(an)*1.6,rnd(5,2.5),s.z+Math.cos(an)*1.6),c,.18,.55)}shock(p,c,6,.6,true);wipeSword(s.m);hand=blade(c,!!s.t.boss);hero.wp.add(hand);G.held={t:s.t,k:s.k,u:s.t.u};G.pull.done=true;
 shock(p,c,3.6,.45,true);shock(p,0xffffff,2,.25,true);burst(a.set(s.x,.2,s.z),22,0x2a1c20,6,.13);burst(a.set(s.x,1,s.z),18,c,6,.07);S.shake=Math.max(S.shake,.45);S.stop=.07;SFX.slash();buzz([20,30,60]);say(`${s.t.n} — ${s.t.d}`,1800)}
// лезвие разлетается на осколки
function shatterBlade(){if(!hand)return;hero.g.updateMatrixWorld(true);const g=new THREE.Group(),bits=[];for(let i=0;i<14;i++){const q=new THREE.Mesh(planeG,clear(i%3?0xdfe8f4:G.held.t.col,1));q.position.copy(hero.wp.localToWorld(new V3(0,0,.1+i*.08)));q.scale.set(rnd(.14,.06),rnd(.09,.03),1);const v=new V3(rnd(2.5,-2.5),rnd(3.5,.5),rnd(2.5,-2.5));bits.push({q,v,r:rnd(14,-14)});g.add(q)}
 add(g,.9,(o,k,dt)=>{for(const b_ of bits){b_.v.y-=11*dt;b_.q.position.addScaledVector(b_.v,dt);if(b_.q.position.y<.05){b_.q.position.y=.05;b_.v.set(0,0,0);b_.r=0}b_.q.rotation.x+=b_.r*dt;b_.q.rotation.y+=b_.r*.6*dt;b_.q.material.opacity=Math.min(1,(1-k)*3)}},()=>{for(const b_ of bits)b_.q.material.dispose()})}
function drop(){shatterBlade();G.held=null;dropHand();SFX.glass();G.refill.push(1)}
function swing(){const h=G?.held;if(!h||G.sw||G.pull)return;if(h.t.can&&!h.t.can())return;const m=MOVES[h.k]||MOVES.master;G.sw={m,t:0,h};S.face=S.yaw;S.cool=m.d;S.inv=Math.max(S.inv,.35);SFX.jump()}
function swingTick(dt){const w=G.sw;if(!w)return;const was=w.t/w.m.d;w.t+=dt;const k=w.t/w.m.d;
 if(!w.used&&k>=w.m.at){w.used=true;w.h.t.use();SFX.slash();w.h.u--}
 const at=w.m.arcAt??w.m.at;if(w.m.arc&&was<at+.001&&k>=at){arc(w.h.t.col,...w.m.arc);S.shake=Math.max(S.shake,.35)}
 if(k>=1){G.sw=null;hero.b.rotation.y=0;if(w.h.u<=0&&G.held===w.h)drop()}}
const badge=document.createElement('div');badge.id='gtech';badge.hidden=true;$('hud').append(badge);

// ---- убранство кладбища ----
const PN=130,petals=new THREE.InstancedMesh(new THREE.PlaneGeometry(.11,.07),new THREE.MeshBasicMaterial({color:0xd01830,side:THREE.DoubleSide,fog:false}),PN),op=new THREE.Object3D;petals.frustumCulled=false;petals.visible=false;scene.add(petals);
const pt=Array.from({length:PN},()=>({x:rnd(13,-13),y:rnd(7),z:rnd(13,-13),v:rnd(.9,.3),ph:rnd(6.3)}));
let decor=null;
function buildDecor(c){const g=new THREE.Group(),mats=[],m=(col,o,add_=false)=>{const q=clear(col,o,add_?{blending:THREE.AdditiveBlending}:{});mats.push(q);return q},dim=basic(0x14101c),rim=m(0xd01830,.8,true);
 // исполинские мечи по кругу
 for(let i=0;i<16;i++){const an=i/16*6.283+rnd(.12,-.12),r=rnd(27,21),h=rnd(9,4.5),s=new THREE.Group();const part=(geo,mat_,x,y,z,sx,sy,sz)=>{const q=new THREE.Mesh(geo,mat_);q.position.set(x,y,z);q.scale.set(sx,sy,sz);q.userData.noflash=true;s.add(q)};
  part(cube,dim,0,h*.4,0,h*.085,h*.8,h*.022);part(cube,dim,0,h*.83,0,h*.3,h*.035,h*.05);part(cube,dim,0,h*.93,0,h*.035,h*.17,h*.035);part(cube,rim,h*.045,h*.4,0,h*.006,h*.8,h*.024);
  s.position.set(c.x+Math.sin(an)*r,-h*.06,c.z+Math.cos(an)*r);s.rotation.set(rnd(.3,-.3),an,rnd(.3,-.3));g.add(s)}
 // кровавая луна
 const moon=new THREE.Group(),disc=new THREE.Mesh(new THREE.CircleGeometry(4.2,40),m(0xf0e4e0,.95));disc.userData.noflash=true;moon.add(disc);const bite_=new THREE.Mesh(new THREE.CircleGeometry(3.9,40),basic(0x0a0810));bite_.position.set(1.9,.9,.05);moon.add(bite_);const halo_=glow(26,{color:0xd01830,opacity:.55});halo_.position.z=-.1;moon.add(halo_);moon.position.set(c.x,19,c.z-44);g.add(moon);
 // клинки, что медленно парят над головой
 const sky=[];for(let i=0,n=thin()?6:14;i<n;i++){const s=blade(i%3?0xd8d0f0:0xd01830,false);bare(s);s.rotation.x=Math.PI/2;s.scale.setScalar(rnd(1.5,.8));const q={s,an:i/n*6.283,r:rnd(16,5),y:rnd(9,4.5),v:rnd(.22,.08)*(i%2?1:-1),ph:rnd(6)};sky.push(q);g.add(s)}
 const ring_=new THREE.Mesh(new THREE.RingGeometry(12.6,13,72).rotateX(-Math.PI/2),m(0xd01830,.55,true));ring_.position.set(c.x,.06,c.z);g.add(ring_);
 scene.add(g);decor={g,sky,moon,ring_,mats,c,t:0};petals.visible=!document.body.classList.contains('lite')}
function decorTick(dt){const q=decor;if(!q)return;q.t+=dt;const up=sm01(q.t/1.2);
 for(const s of q.sky){s.an+=s.v*dt;s.s.position.set(q.c.x+Math.sin(s.an)*s.r,-2+(s.y+2)*up+Math.sin(q.t*1.3+s.ph)*.4,q.c.z+Math.cos(s.an)*s.r)}
 q.moon.position.y=6+13*up;q.moon.lookAt(camera.position);q.ring_.material.opacity=.35+Math.sin(q.t*3)*.2;
 for(let i=0;i<PN;i++){const p=pt[i];p.y-=p.v*dt;if(p.y<0)p.y=7;op.position.set(pos.x+p.x+Math.sin(q.t*.8+p.ph)*.8,p.y,pos.z+p.z+Math.cos(q.t*.6+p.ph)*.8);op.rotation.set(q.t*2+p.ph,p.ph,q.t*1.4);op.updateMatrix();petals.setMatrixAt(i,op.matrix)}petals.instanceMatrix.needsUpdate=true}
function dropDecor(){petals.visible=false;if(!decor)return;scene.remove(decor.g);decor.g.traverse(o=>{if(o.geometry&&o.geometry!==cube&&/Ring|Circle/.test(o.geometry.type))o.geometry.dispose()});for(const m of decor.mats)m.dispose();decor=null}

// ---- враги внутри вязнут ----
const chainM=clear(0xb8a8e0,.75),chains=new THREE.InstancedMesh(new THREE.TorusGeometry(.62,.045,5,14).rotateX(Math.PI/2),chainM,48),o3=new THREE.Object3D;chains.count=0;chains.frustumCulled=false;scene.add(chains);
const SLOW=.38;
function slowTick(dt,keep,balls_){for(const[e,x,z]of keep){if(!foes.includes(e))continue;const p=e.m.g.position;p.x=x+(p.x-x)*SLOW;p.z=z+(p.z-z)*SLOW;e.cd+=dt*(1-SLOW);e.bite+=dt*(1-SLOW);if(e.atk>.34)e.atk+=dt*.5}
 for(const[l,p]of balls_)l.m.position.lerpVectors(p,l.m.position,SLOW);
 let n=0;for(const e of foes){if(n>47||e.k.fixed)continue;const p=e.m.g.position,r=Math.max(.6,e.k.r*1.7);for(let i=0;i<2&&n<48;i++){o3.position.set(p.x,p.y+.12+i*.55+Math.sin(S.t*2+e.ph+i)*.08,p.z);o3.rotation.set(Math.sin(S.t*1.3+i*3)*.14,S.t*(i?-1.6:1.6),0);o3.scale.setScalar(r*(i?.7:1));o3.updateMatrix();chains.setMatrixAt(n++,o3.matrix)}}
 chains.count=n;chains.instanceMatrix.needsUpdate=true}

function close(){chains.count=0;dropDecor();if(!G)return;for(const s of G.field)wipeSword(s.m);if(G.pull&&!G.pull.done)wipeSword(G.pull.s.m);G=null;dropHand();badge.hidden=true;document.body.classList.remove('grave')}

const SKY=(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);[[0,'#04040a'],[.34,'#131428'],[.5,'#5a1420'],[.56,'#100408']].forEach(([p,c])=>g.addColorStop(p,c));x.fillStyle=g;x.fillRect(0,0,w,h);
 x.fillStyle='#e8e4d8';x.beginPath();x.arc(w*.5,h*.2,44,0,7);x.fill();x.fillStyle='#131428';x.beginPath();x.arc(w*.5+22,h*.2-10,40,0,7);x.fill();
 for(let i=0;i<120;i++){const px=rnd(w),len=rnd(70,18),py=h*.56;x.save();x.translate(px,py);x.rotate(rnd(.3,-.3));x.fillStyle=i%4?'#06050a':'#2a2838';x.fillRect(-1.6,-len,3.2,len);x.fillRect(-8,-len*.82,16,3);x.restore()}};
const FLOOR=(x)=>{x.fillStyle='#0d0a10';x.fillRect(0,0,512,512);for(let i=0;i<900;i++){x.fillStyle=i%5?'rgba(70,60,70,.35)':'rgba(140,8,24,.4)';x.beginPath();x.arc(rnd(512),rnd(512),rnd(7,1),0,7);x.fill()}
 x.strokeStyle='#8a1020';for(const[r,w]of[[250,8],[190,2],[90,3]]){x.lineWidth=w;x.beginPath();x.arc(256,256,r,0,7);x.stroke()}x.lineWidth=2;for(let i=0;i<12;i++){const an=i/12*6.2832;x.beginPath();x.moveTo(256+Math.sin(an)*90,256+Math.cos(an)*90);x.lineTo(256+Math.sin(an)*250,256+Math.cos(an)*250);x.stroke()}};
TH.grave={c:[0x4a4458,0x07060c,0xe8e0f0,0x161220,0xd01830],d:.022};
DOMAIN.add('grave',{n:'Кладбище клинков',d:'Враги вязнут и еле движутся. Выдёргивайте мечи: в каждом своя техника',c:'#d8d0e8',len:22,sign:[[-.05,.62,.42],[.05,.3,.42]],hd:.15,f:'Буря клинков'},
 {init(d){close();G={d,c:new V3(pos.x,0,pos.z),field:[],held:null,refill:[]};document.body.classList.add('grave');buildDecor(G.c);for(let i=0;i<14;i++)plant();flashVeil('black',700);for(let i=0;i<3;i++)shock(a.set(pos.x,.1+i*.02,pos.z),i%2?0xffffff:0xd01830,5+i*5,.9,true);S.shake=1;SFX.gong();for(const k of beaten().sort(()=>Math.random()-.5).slice(0,4))plant(k)},
  tick(d,dt){if(!G)return;decorTick(dt);
   for(const s of G.field){s.age+=dt;const up=clamp(s.age/.45,0,1);s.m.position.y=-2+2*(1-Math.pow(1-up,3));const u=s.m.userData;u.mark.rotation.y+=dt*2;u.beam.scale.x=u.beam.scale.z=1+Math.sin(S.t*5+s.x)*.18}
   if(!G.held&&!G.pull){const i=G.field.findIndex(s=>s.age>.5&&Math.hypot(s.x-pos.x,s.z-pos.z)<1.25);if(i>=0)take(i)}
   if(G.pull){G.pull.t+=dt;if(!G.pull.done&&G.pull.t>PULLD*.5)yank();if(G.pull.t>=PULLD)G.pull=null}
   swingTick(dt);drawTrail(!!(G.sw&&G.sw.t/G.sw.m.d>.3&&G.sw.t/G.sw.m.d<.95||G.pull?.done),G.held?.t.col||0xffffff);
   for(let i=G.refill.length;i--;)if((G.refill[i]-=dt)<=0){G.refill.splice(i,1);if(G.field.length<15)plant()}},
  final(){if(!G)return;const l=[...G.field];let n=0;for(const s of l){const e=live(18)[n++%Math.max(1,live(18).length)];if(!e)break;line(s.m.position.clone().setY(2.5),center(e,new V3),0xcfd8e4,.16,.5)}for(const e of live(18))hit(e,pct(e,.55,180),{black:true});S.shake=1.2;SFX.slash();SFX.boom()},
  end(){close()}},SKY,FLOOR);
const firePrev=fire;fire=function(t){if(G?.held||G?.pull){swing();return}firePrev(t)};
addEventListener('keydown',e=>{if(e.code==='KeyG'&&S.mode==='play')swing()});

// ================= ТАЙНЫЕ ИСКУССТВА (колесо) =================
const ART={
 pause:{n:'Пауза времени',s:'Пауза',cd:32,d:'3 секунды всё стоит. Ваши удары сработают разом'},
 steal:{n:'Кража приёма',s:'Кража',cd:20,d:'Первое нажатие крадёт приём у врага, второе бьёт им'},
 armor:{n:'Кровавая броня',s:'Броня',cd:24,d:'Щит из крови, растёт от убийств. Второе нажатие взрывает его'},
 rope:{n:'Теневая верёвка',s:'Верёвка',cd:15,d:'Подвешивает до трёх врагов, они получают больше урона'},
 glass:{n:'Стеклянное тело',s:'Стекло',cd:17,d:'Враг застывает стеклом, следующий удар разбивает'},
 heart:{n:'Двойное сердце',s:'Сердце',cd:30,d:'8 секунд вы быстрее, потом короткая слабость'}};
const PRICE=600,IDS=Object.keys(ART),owned=()=>IDS.filter(k=>meta.art?.[k]);
const cur=()=>{const l=owned();return l.includes(meta.artSel)?meta.artSel:l[0]};
let paused=0,armor=null,heart=0,weak=0,stolen=null,baseSp=0;const roped=[],glassed=[];
const glassM=clear(0xbfefff,.72,{side:THREE.FrontSide});
const cd=(k,v)=>{S.cds['art_'+k]=v??ART[k].cd};
function shatter(){const l=live(5);for(const e of l)damage(e,e.k.big?90:Math.min(e.max*.45,armor.hp*1.5),{black:true});shock(a.set(pos.x,.3,pos.z),0xd01020,5.5,.4,true);burst(a.set(pos.x,1.2,pos.z),40,0x8a0410,9,.12);SFX.glass();S.shake=.7;endArmor()}
function endArmor(){if(!armor)return;scene.remove(armor.m);armor=null}
function unglass(g){const i=glassed.indexOf(g);if(i<0)return;glassed.splice(i,1);g.e.glass=null;if(foes.includes(g.e))for(const[o,m]of g.mats)o.material=m;g.e.mats=g.mats}
const DO={
 pause(){paused=3;for(const e of foes)e.held=0;veil.className='stop';veil.style.animationName='gstop';veil.style.animationDuration='3000ms';SFX.gong();cd('pause')},
 steal(){if(stolen){technique(stolen);say('Приём: '+(BNAME[stolen]||'заражённого'),900);stolen=null;cd('steal');return}
   const t=live(22).find(e=>e.k.big)||aim(.3)||live(12)[0];if(!t){say('Не у кого красть',700);return}stolen=t.kind;line(center(t,new V3),new V3(pos.x,pos.y+1.3,pos.z),bossColor(t.kind),.3,.5);burst(center(t,a),20,bossColor(t.kind),5,.1);SFX.zap();say(`Украдено: ${t.k.big?BNAME[t.kind]||t.k.name:'приём заражённого'}. Нажмите ещё раз`,2000);cd('steal',1)},
 armor(){if(armor){shatter();cd('armor');return}const m=new THREE.Mesh(new THREE.IcosahedronGeometry(1.1,1),clear(0xb00818,.28,{wireframe:false}));m.scale.y=1.3;scene.add(m);armor={hp:40,t:12,m};SFX.heal();shock(a.set(pos.x,.1,pos.z),0xb00818,3,.4,true);cd('armor',1)},
 rope(){const t=aim(.3);const l=(t&&!t.k.fixed?[t,...live(14).filter(e=>e!==t)]:live(14)).slice(0,3);if(!l.length){say('Некого связать',700);return}for(const e of l){const m=new THREE.Mesh(cube,basic(0x05020e));scene.add(m);roped.push({e,m,t:e.k.big?1.5:4})}SFX.twang();cd('rope')},
 glass(){const e=aim(.3)||live(14)[0];if(!e){say('Некого',700);return}if(e.glass)return;if(e.flash>0){e.flash=0;setFlash(e,false)}const g={e,mats:e.mats,t:e.k.big?2.5:5};for(const[o]of e.mats)o.material=glassM;e.mats=e.mats.map(([o])=>[o,glassM]);e.glass=g;glassed.push(g);shock(a.set(e.m.g.position.x,.1,e.m.g.position.z),0xbfefff,2.2,.4,true);SFX.block();cd('glass')},
 heart(){if(heart>0)return;baseSp=st.sp;st.sp=baseSp*1.35;heart=8;weak=0;SFX.growl();shock(a.set(pos.x,.1,pos.z),0xff1030,4,.5,true);say('Два сердца',900);cd('heart')}};
function use(k){if(S.mode!=='play'||S.castT>0||S.fin||S.clash||S.back||!meta.art?.[k])return;audio();if(S.cds['art_'+k]>0)return;DO[k]()}

// кнопка и колесо
const btn=document.createElement('button');btn.id='ab-art';btn.className='ab';btn.innerHTML='<i></i><span></span><em></em>';$('hud').append(btn);MOVABLE.push('ab-art');
const wheel=document.createElement('div');wheel.id='awheel';wheel.hidden=true;document.body.append(wheel);
let hold=0;
function open(){hold=0;const l=owned();wheel.replaceChildren(...l.map((k,i)=>{const b_=document.createElement('button'),an=i/l.length*6.2832-1.5708;b_.textContent=ART[k].s;b_.style.left=`calc(50% + ${Math.cos(an)*96}px)`;b_.style.top=`calc(50% + ${Math.sin(an)*96}px)`;if(k===cur())b_.className='on';b_.onpointerdown=v=>{v.preventDefault();v.stopPropagation();meta.artSel=k;save();wheel.hidden=true;SFX.click()};return b_}));wheel.hidden=false}
wheel.addEventListener('pointerdown',v=>{v.preventDefault();wheel.hidden=true});
btn.addEventListener('pointerdown',v=>{v.preventDefault();if(editing)return;clearTimeout(hold);hold=setTimeout(open,300)});
btn.addEventListener('pointerup',()=>{if(hold){clearTimeout(hold);hold=0;if(cur())use(cur())}});
btn.addEventListener('pointercancel',()=>{clearTimeout(hold);hold=0});btn.addEventListener('contextmenu',v=>v.preventDefault());
addEventListener('keydown',e=>{if(S.mode!=='play'||e.repeat)return;if(e.code==='KeyV'&&cur())use(cur());if(e.code==='KeyB'&&owned().length){const l=owned();meta.artSel=l[(l.indexOf(cur())+1)%l.length];save()}});
const hudPrev=hudCombat;hudCombat=function(){hudPrev();const k=cur();btn.hidden=!k&&!editing;
 if(k){const left=Math.max(0,S.cds['art_'+k]||0),ready=k==='steal'&&stolen||k==='armor'&&armor,label=k==='steal'&&stolen?'Ударить':k==='armor'&&armor?'Взорвать':ART[k].s;const sp=btn.children[1];if(sp.textContent!==label)sp.textContent=label;btn.children[0].style.setProperty('--k',ready?'0':(left/ART[k].cd).toFixed(3));const t=ready||left<=0?'':String(Math.ceil(left)),em=btn.children[2];if(em.textContent!==t)em.textContent=t;btn.classList.toggle('wait',!ready&&left>0);btn.classList.toggle('full',!!ready)}
 badge.hidden=!(G?.held&&S.mode==='play');if(!badge.hidden){const t=`⚔ ${G.held.t.n} ×${G.held.u}`;if(badge.textContent!==t)badge.textContent=t}};

// магазин: вкладка «Способности»
const shopPrev=drawShop;drawShop=function(){shopPrev();if(shopTab!=='ab')return;meta.art??={};$('goods').prepend(...IDS.map(k=>item(ART[k].n,ART[k].d,PRICE,()=>{meta.art[k]=1;meta.artSel=k},meta.art[k]?'Куплено':'')))};

// ================= ход =================
const hurtPrev=hurt;hurt=function(d){if(paused>0)return;if(armor&&S.inv<=0&&S.mode==='play'){const take_=Math.min(armor.hp,d*.75);armor.hp-=take_;d-=take_;armor.m.material.opacity=.6;if(armor.hp<=0){SFX.glass();endArmor();cd('armor')}}hurtPrev(d)};
let breaking=false;
const dmgPrev=damage;damage=function(e,d,o={}){if(e.hp<=0)return;
 if(paused>0&&!e.k.fixed){e.held=(e.held||0)+d;num(center(e,a).clone().setY(a.y+.6),'+'+Math.round(d),'crit');return}
 if(e.roped)d*=1.25;
 const g=e.glass;if(g&&!breaking){breaking=true;const c=center(e,new V3);unglass(g);d*=2.5;dmgPrev(e,d,o);burst(c,30,0xbfefff,9,.1);SFX.glass();for(const q of live(2.6,e.m.g.position))if(q!==e)dmgPrev(q,Math.min(q.max*.4,60),{});breaking=false}
 else dmgPrev(e,d,o);
 if(e.hp<=0){if(armor&&!e.k.fixed){armor.hp=Math.min(160,armor.hp+12);armor.t=Math.max(armor.t,5)}if(e.k.big&&BNAME[e.kind]&&!S.surv){(meta.trophy??={})[e.kind]=1;save()}}};
const spawnPrev=spawn;spawn=function(...v){const e=spawnPrev(...v);if(paused>0)e.stun=paused;return e};
const updPrev=update;update=function(dt){
 if(S.mode!=='play'){updPrev(dt);return}
 let keep=null,balls_=null,slow=null,slowB=null;
 if(G&&!(paused>0)){slow=foes.map(e=>[e,e.m.g.position.x,e.m.g.position.z]);slowB=balls.map(l=>[l,l.m.position.clone()])}
 if(paused>0){keep=foes.map(e=>{const p=e.m.g.position;e.cd+=dt;e.atk=0;e.leap=null;return[e,p.x,p.y,p.z]});balls_=balls.map(l=>{l.t+=dt;return[l,l.m.position.clone()]})}
 const jx=input.x,jy=input.y;if(G?.pull){input.x=input.y=0}
 updPrev(dt);if(G?.pull){input.x=jx;input.y=jy;hero.g.rotation.y=S.face}if(S.mode!=='play')return;
 if(slow&&G)slowTick(dt,slow,slowB);else chains.count=0;
 if(keep){for(const[e,x,y,z]of keep)e.m.g.position.set(x,y,z);for(const[l,p]of balls_)l.m.position.copy(p);S.inv=Math.max(S.inv,.05);
  if((paused-=dt)<=0){paused=0;S.shake=1;S.stop=.12;SFX.boom();for(const e of[...foes])if(e.held){const d=e.held;e.held=0;shock(center(e,a),0xffffff,2.4,.3);damage(e,d,{black:true})}}}
 for(const k of IDS)if(S.cds['art_'+k]>0&&(S.cds['art_'+k]-=dt)<0)S.cds['art_'+k]=0;
 for(const e of foes)if(e.mute>0){e.mute-=dt;e.cd=Math.max(e.cd,1.5);e.aim=0;e.burst=0;e.rush=0;e.haste=0}
 if(armor){armor.m.position.set(pos.x,pos.y+1,pos.z);armor.m.rotation.y+=dt*1.5;armor.m.material.opacity+=(Math.min(.45,.12+armor.hp/500)-armor.m.material.opacity)*Math.min(1,dt*6);if((armor.t-=dt)<=0){endArmor();cd('armor')}}
 for(const r of[...roped]){r.t-=dt;const e=r.e,p=e.m.g.position;if(r.t<=0||!foes.includes(e)){scene.remove(r.m);e.roped=false;p.y=0;roped.splice(roped.indexOf(r),1);continue}e.roped=true;e.stun=Math.max(e.stun||0,.15);const h=e.k.big?.5:1.7;r.y=(r.y||0)+(h-(r.y||0))*Math.min(1,dt*9);p.y=r.y+Math.sin(S.t*4+e.ph)*.1;r.m.position.set(p.x,p.y+e.k.h+3.5,p.z);r.m.scale.set(.07,6,.07)}
 for(const g of[...glassed]){g.e.stun=Math.max(g.e.stun||0,.15);if((g.t-=dt)<=0||!foes.includes(g.e))unglass(g)}
 if(heart>0){S.cool-=dt*.6;if(Math.random()<dt*20)burst(a.set(pos.x+rnd(.4,-.4),rnd(1.6,.3),pos.z+rnd(.4,-.4)),1,0xff1030,1.5,.07);if((heart-=dt)<=0){heart=0;weak=3;st.sp=baseSp*.6;say('Слабость',900)}}
 else if(weak>0&&(weak-=dt)<=0){weak=0;st.sp=baseSp}
 shadeTick(dt);
 for(const q of[...fx]){q.t+=dt;q.tick?.(q,Math.min(1,q.t/q.life),dt);if(q.t>=q.life&&fx.includes(q)){fx.splice(fx.indexOf(q),1);scene.remove(q.o);q.end?.()}}
 hudCombat()};
const clearPrev=resetCombat;resetCombat=function(){close();paused=0;stolen=null;endArmor();if(baseSp&&(heart>0||weak>0))st.sp=baseSp;heart=weak=0;for(const r of roped.splice(0))scene.remove(r.m);for(const g of[...glassed])unglass(g);for(const q of shades.splice(0))scene.remove(q.h.g);for(const q of fx.splice(0)){scene.remove(q.o);q.o.traverse(m=>{if(m.geometry?.type==='RingGeometry')m.geometry.dispose()})}veil.style.animationName='none';wheel.hidden=true;clearPrev()};
const modePrev=setMode;setMode=function(m){wheel.hidden=true;clearTimeout(hold);if(m!=='play'){badge.hidden=true;veil.style.animationName='none'}modePrev(m)};

const css=document.createElement('style');css.textContent=`
#ab-art{left:calc(14px + env(safe-area-inset-left));right:auto;bottom:calc(188px + env(safe-area-inset-bottom));--c:#c02040}
@media(orientation:landscape){#ab-art{left:calc(184px + env(safe-area-inset-left));bottom:calc(14px + env(safe-area-inset-bottom))}}
#gveil{position:fixed;inset:0;pointer-events:none;z-index:4;opacity:0;animation-fill-mode:both;animation-timing-function:linear}
@keyframes gblack{0%{opacity:0;background:#000}12%,75%{opacity:1;background:#000}78%{opacity:1;background:#fff}100%{opacity:0;background:#fff}}
@keyframes gcrack{0%{opacity:1;background:linear-gradient(158deg,transparent 49.2%,#fff 49.6%,#000 50.2%,#ff2030 50.8%,transparent 51.4%),linear-gradient(24deg,transparent 61.6%,#fff 62%,transparent 62.5%),#ffffff55}60%{opacity:1}100%{opacity:0;background:linear-gradient(158deg,transparent 49.2%,#fff 49.6%,#000 50.2%,#ff2030 50.8%,transparent 51.4%),linear-gradient(24deg,transparent 61.6%,#fff 62%,transparent 62.5%),#ffffff00}}
@keyframes gstop{0%{opacity:1;background:#cfe8ff66}8%,92%{opacity:1;background:#20406033}100%{opacity:0;background:#20406033}}
#gtech{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 146px);transform:translateX(-50%);white-space:nowrap;text-align:center;font:700 13px system-ui,sans-serif;color:#fff;background:#140c18d0;border:1px solid #d8d0e8;padding:5px 12px;pointer-events:none;z-index:5}
#awheel{position:fixed;inset:0;z-index:30;background:#0008;touch-action:none}
#awheel button{position:absolute;transform:translate(-50%,-50%);width:78px;height:78px;border-radius:50%;border:2px solid #7a1828;background:#14080c;color:#fff;font:700 12px system-ui,sans-serif;padding:2px}
#awheel button.on{border-color:#ff3048;background:#4a0c18}`;document.head.append(css);
window.SWORDS={bladeG,blade,ART,TECH,use,technique,hit,get G(){return G},swing,beaten,live};
})();
