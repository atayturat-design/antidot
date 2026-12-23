// Второе дело в каждой территории героя.
(()=>{
const{basic,clear,circG,ringG}=HZ,P=DOMAIN.play;
const root=new THREE.Group();scene.add(root);let now=null,X=null,echoing=false;
const R=15,cube_=new THREE.BoxGeometry(1,1,1),cone=new THREE.ConeGeometry(.5,1,6);
const bx=(g,m,x,y,z,sx,sy,sz,rz=0)=>{const q=new THREE.Mesh(cube_,m);q.position.set(x,y,z);q.scale.set(sx,sy,sz);q.rotation.z=rz;g.add(q);return q};
const ring=(c,r,op=.9)=>{const m=new THREE.Mesh(ringG,clear(c,op));m.scale.setScalar(r);m.position.y=.17;return m};
const live=(r=R)=>foes.filter(e=>!e.k.fixed&&!e.cloak&&Math.hypot(e.m.g.position.x-now.c.x,e.m.g.position.z-now.c.z)<r);
const nearest_=p=>{let b_=null,d=1e9;for(const e of foes){if(e.k.fixed||DOMAIN.hid?.(e))continue;const q=e.m.g.position.distanceTo(p);if(q<d){d=q;b_=e}}return b_};
const cluster=()=>{let best=null,n=0;for(const e of live(22)){const c=live(22).filter(o=>o.m.g.position.distanceTo(e.m.g.position)<3.5).length+(e.k.big?2:0);if(c>n){n=c;best=e}}return best};
const boom=(p,r,d,col,stun=.6)=>{shock(a.set(p.x,.14,p.z),col,r*2.4,.45,true);shock(a.set(p.x,1,p.z),0xffffff,r,.25);burst(a.set(p.x,.6,p.z),30,col,9,.14);SFX.boom();S.shake=Math.max(S.shake,.7);buzz(60);for(const e of[...foes])if(!e.k.fixed&&Math.hypot(e.m.g.position.x-p.x,e.m.g.position.z-p.z)<r){e.stun=Math.max(e.stun||0,e.k.big?.3:stun);damage(e,d*P.pow(),{black:true})}};
const RUN={
 // Часы: стрелка дарит пулю каждому, кого проходит; метки на полу усиливают залп
 stop:{tip:'Стрелка стреляет сама. Бегите по золотым меткам — залп сильнее',init(){const g=new THREE.Group();bx(g,clear(0xffd880,.8),0,.2,7,.22,.04,14);bx(g,basic(0xfff0c0),0,.22,14,.8,.06,.8);const h=new THREE.Group();bx(h,clear(0xffd880,.5),0,.19,4,.34,.04,8);root.add(g,h,ring(0xffd880,14,.7),ring(0xffd880,9,.35));
   const marks=[0,1,2,3].map(i=>{const m=new THREE.Group();m.add(ring(0xfff0a0,1.1),ring(0xfff0a0,.6));root.add(m);return m});const X_={g,h,marks,a:0,mult:0};marks.forEach((m,i)=>place(m,i*1.57));return X_},
  tick(dt){const was=X.a;X.a+=dt*1.9*(.8+now.stage*.2);X.g.rotation.y=X.a;X.h.rotation.y=X.a/12;for(const e of live(14.5)){const p=e.m.g.position,an=Math.atan2(p.x-now.c.x,p.z-now.c.z),d=((an-was)%6.2832+6.2832)%6.2832;if(d<X.a-was){const q=center(e,new V3);bolt(a.set(now.c.x,q.y,now.c.z),q,boltBlue,.04,.2,.03);damage(e,16,{dir:q.clone().sub(a).setY(0).normalize()})}}
   for(const m of X.marks){m.rotation.y+=dt;if(Math.hypot(pos.x-now.c.x-m.position.x,pos.z-now.c.z-m.position.z)<1.2){X.mult++;for(const h of now.hung.values())h.d*=1.25;burst(a.set(pos.x,.4,pos.z),30,0xffd880,7,.1);shock(a.set(pos.x,.15,pos.z),0xffd880,5,.4,true);say(`Час ${X.mult}: пули ×1.25`,900);SFX.gong();place(m,rnd(6.3))}}}},
 // Кровавые копья: копятся над плечами и срываются залпом, каждое лечит
 blood:{tip:'Над вами растут копья крови. Пятое срывает залп и лечит',init(){return{s:[],t:1,k:0}},
  tick(dt){X.t-=dt;if(now.kills>X.k){X.k=now.kills;X.t=0}if(X.t<=0&&X.s.length<5){X.t=1.3;const g=new THREE.Group(),m=new THREE.Mesh(cone,basic(0xb00818));m.scale.set(.3,1.7,.3);m.rotation.x=Math.PI/2;g.add(m,glow(1.1,{color:0xff2030,opacity:.7}));root.add(g);X.s.push(g);burst(a.set(pos.x,1.6,pos.z),8,0x8a0410,4,.08);SFX.drip?.()}
   X.s.forEach((g,i)=>{const an=(S.face||0)+Math.PI+(i-2)*.55;g.position.set(pos.x+Math.sin(an)*1.1-now.c.x,2.2+Math.sin(now.t*3+i)*.12,pos.z+Math.cos(an)*1.1-now.c.z);g.rotation.y=S.face||0});
   if(X.s.length>=5&&live(20).length){const l=live(20).sort((p,q)=>p.m.g.position.distanceTo(pos)-q.m.g.position.distanceTo(pos));X.s.forEach((g,i)=>{const e=l[i%l.length],from=g.position.clone().add(now.c),q=center(e,new V3);bolt(from,q,boltRed,.16,.45,.03);shock(q,0xff2030,2.6,.3);GORE.burst(q,q.clone().sub(from).normalize(),1.2);root.remove(g);if(foes.includes(e))damage(e,55*P.pow(),{black:true});S.hp=Math.min(st.max,S.hp+2)});X.s=[];X.t=2;S.shake=Math.max(S.shake,.8);S.stop=.08;SFX.slash();SFX.boom();say('Залп копий',900)}}},
 // Люстра театра: идёт за вашим взглядом и падает
 puppet:{tip:'Люстра идёт за вашим взглядом. Наведите её на толпу',init(){const g=new THREE.Group();for(const r of[1.6,1]){const t=new THREE.Mesh(new THREE.TorusGeometry(r,.09,8,28),basic(0xc08a20));t.rotation.x=Math.PI/2;t.position.y=r===1?.6:0;g.add(t)}for(let i=0;i<10;i++){const an=i*.628,l=glow(.7,{color:0xffd880});l.position.set(Math.sin(an)*1.6,.25,Math.cos(an)*1.6);g.add(l)}bx(g,basic(0x8a6a2a),0,4,0,.07,7,.07);const m=new THREE.Group();m.add(ring(0xffd24a,3),ring(0xffd24a,1.5,.5));root.add(g,m);return{g,m,t:0,x:0,z:0}},
  tick(dt){if(!X.t){X.x=pos.x+Math.sin(S.yaw)*7;X.z=pos.z+Math.cos(S.yaw)*7}X.t+=dt;const aimX=pos.x+Math.sin(S.yaw)*7,aimZ=pos.z+Math.cos(S.yaw)*7;if(X.t<3){X.x+=(aimX-X.x)*Math.min(1,dt*5);X.z+=(aimZ-X.z)*Math.min(1,dt*5)}
   const fall=clamp((X.t-3.3)/.3,0,1);X.g.position.set(X.x-now.c.x,8-fall*fall*7.7,X.z-now.c.z);X.g.rotation.y+=dt*(X.t<3?1:9);X.g.rotation.z=Math.sin(now.t*2)*.08*(1-fall);X.m.position.set(X.x-now.c.x,0,X.z-now.c.z);X.m.scale.setScalar(1+(X.t<3.3?Math.sin(now.t*8)*.05:0));
   if(X.t>=3.6){X.t=1.2;boom(a.set(X.x,0,X.z).clone(),3.2,95,0xffd24a,1.2);SFX.glass();X.g.position.y=8}}},
 // Зеркала повторяют ваши удары по соседу
 mirror:{tip:'Зеркала повторяют каждый ваш удар по другому врагу',init(){const s=[];for(let i=0;i<14;i++){const m=new THREE.Mesh(new THREE.OctahedronGeometry(1,0),clear(0xd8f4ff,.6));m.scale.set(.14,.42,.04);root.add(m);s.push(m)}return{s}},
  tick(dt){X.s.forEach((m,i)=>{const an=now.t*1.3+i*.449,r=3.2+Math.sin(now.t*2+i)*.5;m.position.set(pos.x-now.c.x+Math.sin(an)*r,1.5+Math.sin(now.t*3+i*2)*.7,pos.z-now.c.z+Math.cos(an)*r);m.rotation.y+=dt*4;m.rotation.z+=dt*2})}},
 // Тории: каждый четвёртый разрез роняет врата на толпу
 shrine:{tip:'Каждый четвёртый разрез роняет врата на толпу',init(){return{n:0,cut:now.cutT,g:[]}},
  tick(dt){if(now.cutT!==X.cut){X.cut=now.cutT;if(++X.n%4===0){const e=cluster();if(e){const p=e.m.g.position.clone(),g=new THREE.Group(),m=basic(0x9a1a0c),k=basic(0x140405);for(const s of[-1,1])bx(g,m,s*2,2.4,0,.55,4.8,.55);bx(g,k,0,5,0,6,.55,.7);bx(g,m,0,4,0,4.8,.35,.4);g.position.set(p.x-now.c.x,14,p.z-now.c.z);g.rotation.y=Math.atan2(p.x-pos.x,p.z-pos.z);root.add(g);X.g.push({g,p,t:0});SFX.cast()}}else say(`Врата: ${X.n%4} из 4`,600)}
   for(const q of[...X.g]){q.t+=dt;q.g.position.y=Math.max(0,14-q.t*q.t*110);if(!q.hit&&q.g.position.y<=0){q.hit=true;boom(q.p,3.6,90,0xff4a2a,1.4);for(const s of[-1,1])bolt(a.set(q.p.x+s*3,4,q.p.z).clone(),new V3(q.p.x-s*3,0,q.p.z),boltRed,.2,.4,.05)}if(q.t>1.6){root.remove(q.g);X.g.splice(X.g.indexOf(q),1)}}}},
 // Омуты тьмы: держат врагов, героя лечат
 shadows:{tip:'Чёрные омуты держат и грызут врагов, а вас лечат',init(){const pools=[0,1,2].map(i=>{const g=new THREE.Group(),f=new THREE.Mesh(circG,clear(0x04010c,.85));f.scale.setScalar(2.6);f.position.y=.15;g.add(f,ring(0x7a58ff,2.6));const hands=[0,1,2,3,4].map(j=>{const h=new THREE.Mesh(cone,basic(0x0a0418));h.scale.set(.22,1.6,.22);h.position.set(Math.sin(j*1.26)*1.7,0,Math.cos(j*1.26)*1.7);g.add(h);return h});const an=i*2.09+(S.cast0||0);g.position.set(Math.sin(an)*6,0,Math.cos(an)*6);root.add(g);return{g,hands}});return{pools,t:0}},
  tick(dt){X.t-=dt;const bite=X.t<=0;if(bite)X.t=.5;for(const q of X.pools){const wx=now.c.x+q.g.position.x,wz=now.c.z+q.g.position.z;q.hands.forEach((h,j)=>{h.position.y=Math.sin(now.t*4+j*2)*.6;h.rotation.z=Math.sin(now.t*3+j)*.4});
    if(Math.hypot(pos.x-wx,pos.z-wz)<2.6){S.hp=Math.min(st.max,S.hp+4*dt);if(Math.random()<dt*14)burst(a.set(pos.x+rnd(1,-1),rnd(1.5,.1),pos.z+rnd(1,-1)),1,0x7a58ff,2,.08)}
    for(const e of[...foes]){if(e.k.fixed||Math.hypot(e.m.g.position.x-wx,e.m.g.position.z-wz)>2.6)continue;e.stun=Math.max(e.stun||0,e.k.big?.06:.3);if(bite){bolt(a.set(wx,0,wz).clone(),center(e,new V3),boltBlue,.08,.2,.05);damage(e,12*P.pow(),{black:true})}}}}},
 // Эхо прошлого: ваш двойник повторяет путь и стреляет
 future:{tip:'Ваше прошлое идёт следом и стреляет вместе с вами',init(){const g=hero.g.clone(true),m=clear(0x50ffc0,.5,{side:THREE.FrontSide}),kill=[];g.traverse(o=>{if(o.isSprite||o.userData.noflash)kill.push(o);else if(o.isMesh)o.material=m});for(const o of kill)o.parent?.remove(o);g.visible=false;scene.add(g);return{g,h:[],cd:1,off(){scene.remove(g)}}},
  tick(dt){X.h.push([pos.x,pos.y,pos.z,now.t]);let q=null;while(X.h.length&&now.t-X.h[0][3]>2)q=X.h.shift();if(!q)return;X.g.visible=true;X.g.position.set(q[0],q[1],q[2]);const e=nearest_(X.g.position);if(!e)return;const c=center(e,new V3);X.g.rotation.y=Math.atan2(c.x-q[0],c.z-q[2]);if((X.cd-=dt)<0){X.cd=.55;const from=new V3(q[0],q[1]+1.35,q[2]);tracer(from,c);bolt(from,c,boltBlue,.05,.12,.02);burst(c,6,0x50ffc0,5,.07);SFX.shot();damage(e,20*P.pow(),{black:true})}}}};
// метка часов
function place(m,an){const r=rnd(10,4),x=now.c.x+Math.sin(an)*r,z=now.c.z+Math.cos(an)*r,q=a.set(clamp(x,-L.x+1.2,L.x-1.2),0,clamp(z,L.z0+1.2,L.z1-1.2));collide(q,.8);m.position.set(q.x-now.c.x,0,q.z-now.c.z)}
function end(){X?.off?.();X=null;now=null;while(root.children.length)root.remove(root.children[0])}
const updPrev=update;update=function(dt){updPrev(dt);const D=P.D;if(now&&now!==D)end();if(!D||S.mode!=='play'||S.pick||S.clash||S.fin||S.back||P.memo||!RUN[D.k])return;
 if(!now){now=D;root.position.set(D.c.x,0,D.c.z);X=RUN[D.k].init();X.hint=4}
 if(X.hint&&(X.hint-=dt)<=0){X.hint=0;say(RUN[D.k].tip,3000)}RUN[D.k].tick(dt)};
const dmgPrev=damage;damage=function(e,d,o={}){const was=e.hp;dmgPrev(e,d,o);
 if(echoing||!now||now.k!=='mirror'||!(o.dir||o.melee)||o.black||e.hp>=was)return;const l=live(20).filter(q=>q!==e),t=l[Math.floor(Math.random()*l.length)]||(foes.includes(e)?e:null);if(!t)return;
 echoing=true;const q=center(t,new V3),m=X.s[Math.floor(Math.random()*X.s.length)];bolt(m.getWorldPosition(new V3),q,boltBlue,.06,.2,.03);burst(q,8,0x9ae4ff,5,.08);damage(t,(was-e.hp)*(t===e?.3:.6),{black:true});echoing=false};
const clearPrev=resetCombat;resetCombat=function(){end();clearPrev()};
})();
