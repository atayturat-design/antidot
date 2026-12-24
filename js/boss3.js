// Боссы: своя механика у каждого и анимация раскрытия территории.
(()=>{
const basic=(color,o={})=>new THREE.MeshBasicMaterial({color,fog:false,...o}),clear=(color,op)=>basic(color,{transparent:true,opacity:op,depthWrite:false,side:THREE.DoubleSide});
const hex=c=>parseInt(c.slice(1),16),planeG=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),shellG=new THREE.SphereGeometry(1,32,16),ringG=new THREE.TorusGeometry(1,.03,6,64).rotateX(Math.PI/2),coneG=new THREE.ConeGeometry(.18,1.4,6);

// ---- раскрытие: камера на босса, он взмывает, купол расходится ----
const root=new THREE.Group();root.visible=false;scene.add(root);let cast=null;
const ttl=document.createElement('div');ttl.id='bcast';ttl.hidden=true;ttl.innerHTML='<small>Расширение территории</small><b></b>';document.body.append(ttl);
const PROP={
 alpha(i,an){const m=mk(root,shellG,basic(0xc0e0ff),Math.sin(an)*4,0,Math.cos(an)*4,.14,.14,.14);return(u)=>{m.position.y=u*5+Math.sin(u*9+i)*.4}},
 butcher(i,an){const m=mk(root,cube,basic(0xd8d8e0),Math.sin(an)*4.5,9,Math.cos(an)*4.5,.1,1.5,.9);return u=>{const k=clamp(u*3-i*.12,0,1);m.position.y=9-k*k*8.3;m.rotation.y=an}},
 driver(i,an){const m=mk(root,cube,basic(0xffe890),(i%2?1:-1)*1.3,.2,-14+i*2,.2,.2,1.2);return u=>{m.position.z=-14+i*2+u*20}},
 chief(i,an){const m=mk(root,shellG,clear(0xb8ff4a,.45),0,0,0,.5,.5,.5);return u=>{const r=1+u*5,q=an+u*5;m.position.set(Math.sin(q)*r,.4+i*.22,Math.cos(q)*r);m.scale.setScalar(.3+u*.7)}},
 boss(i,an){const m=mk(root,coneG,clear(0xa0fff0,.85),Math.sin(an)*(3+i%3),-2,Math.cos(an)*(3+i%3),2,3,2);return u=>{m.position.y=-2+clamp(u*2.6-i*.08,0,1)*3.4}},
 zarubin(i,an){const g=new THREE.Group();mk(g,cube,basic(0xff2a3a),0,0,0,.8,.22,.06);mk(g,cube,basic(0xff2a3a),0,0,0,.22,.8,.06);g.position.set(Math.sin(an)*5,1,Math.cos(an)*5);g.rotation.y=an;root.add(g);return u=>{g.position.y=1+u*3;g.rotation.z=u*6}}};
DOMAIN.PROP=PROP;
function start(e){const v=BOSS[e.kind],c=hex(v.c),p=e.m.g.position;cast={e,t:0,y:p.y};root.position.set(p.x,0,p.z);root.visible=true;
 cast.shell=new THREE.Mesh(shellG,clear(c,.28));cast.ring=new THREE.Mesh(ringG,basic(c));cast.ring.position.y=.15;root.add(cast.shell,cast.ring);
 cast.props=Array.from({length:14},(_,i)=>PROP[e.kind](i,i/14*6.2832,root));cast.beam=mk(root,cyl,clear(c,.14),0,7,0,.7,14,.7);
 applyTheme('b_'+e.kind);S.inv=Math.max(S.inv,2.6);input.fire=false;ttl.hidden=false;ttl.style.setProperty('--c',v.c);ttl.lastChild.textContent=v.n;SFX.roar();SFX.cast();buzz([80,50,80,50,200])}
function stop(){if(!cast)return null;const e=cast.e;e.m.g.position.y=cast.y;e.m.g.rotation.x=0;cast=null;root.visible=false;while(root.children.length){const m=root.children[0];root.remove(m)}ttl.hidden=true;return e}
const bdPrev=bossDomain;bossDomain=function(e){if(cast||!BOSS[e.kind])return;S.bossE=e;start(e);cast.then=bdPrev};
const updPrev=update;update=function(dt){if(!cast){updPrev(dt);return}if(!foes.includes(cast.e)){stop();return}
 cast.t+=dt;S.t+=dt;const u=clamp(cast.t/2.3,0,1),e=cast.e,m=e.m.g;heroAnim(hero,dt,0,false);animFx(dt);e.m.anim(e,dt,0);if(e.flash>0&&(e.flash-=dt)<=0)setFlash(e,false);
 m.position.y=cast.y+sm01(Math.min(1,u*2))*1.2*(1-sm01((u-.85)/.15));m.rotation.x=-.3*sm01(u*3)*(1-sm01((u-.8)/.2));m.rotation.y=Math.atan2(pos.x-m.position.x,pos.z-m.position.z);
 const k=sm01((u-.45)/.55);cast.shell.scale.setScalar(.01+k*19);cast.ring.scale.setScalar(.2+((u*3)%1)*6+k*12);cast.beam.scale.set(.3+Math.sin(u*40)*.15+k,14,.3+k);for(const f of cast.props)f(u);
 S.shake=Math.max(S.shake,.12+k*.3);
 if(u>=1){const then=cast.then;stop();const f=$('flash');f.style.transition='none';f.style.opacity=.6;f.offsetWidth;f.style.transition='opacity .6s';f.style.opacity=0;shock(a.set(e.m.g.position.x,.12,e.m.g.position.z),hex(BOSS[e.kind].c),30,.9,true);SFX.boom();then(e);say(`Территория босса: «${BOSS[e.kind].n}». Откройте свою!`,2800)}};
const camPrev=cam;cam=function(dt){S.bossShot=!!cast&&S.mode==='play';if(!cast||S.mode!=='play'){camPrev(dt);return}const q=cast.e.m.g.position,u=clamp(cast.t/2.3,0,1),base=Math.atan2(pos.x-q.x,pos.z-q.z),an=base+.6-u*1.2,r=4.5+sm01((u-.4)/.6)*7;
 camera.position.set(q.x+Math.sin(an)*r,.7+u*3,q.z+Math.cos(an)*r);if(S.shake>0){S.shake=Math.max(0,S.shake-dt*1.5);camera.position.x+=rnd(S.shake,-S.shake)*.2;camera.position.y+=rnd(S.shake,-S.shake)*.2}camera.lookAt(q.x,2.2,q.z);if(Math.abs(camera.fov-55)>.1){camera.fov=55;camera.updateProjectionMatrix()}dome.position.copy(camera.position)};

// ---- механики ----
const marks=[];
function line(x,z,an,w,len,color){const m=new THREE.Mesh(planeG,clear(color,.3));m.scale.set(w,1,len);m.position.set(x+Math.sin(an)*len/2,.16,z+Math.cos(an)*len/2);m.rotation.y=an;scene.add(m);marks.push(m);return m}
const drop=m=>{scene.remove(m);m.material.dispose();marks.splice(marks.indexOf(m),1)};
const inLine=(p,an,w,len)=>{const dx=pos.x-p.x,dz=pos.z-p.z,al=dx*Math.sin(an)+dz*Math.cos(an),side=dx*Math.cos(an)-dz*Math.sin(an);return al>0&&al<len&&Math.abs(side)<w/2+.3&&pos.y-(S.by||0)<1.4};
const toHero=p=>Math.atan2(pos.x-p.x,pos.z-p.z);
function shards(e){e.shards=[0,1,2].map(i=>{const m=new THREE.Mesh(shellG,basic(0x60ffd0));m.scale.setScalar(.28);m.add(glow(5,{color:0x60ffd0,opacity:.8}));scene.add(m);return{m,i,hp:40}})}
const unshard=e=>{for(const s of e.shards||[])scene.remove(s.m);e.shards=null};
const MECH={
 // вожак: прыжок на отмеченное место и стая
 alpha(e,dt,p,d){if(e.jump){const j=e.jump;j.t+=dt;const k=clamp((j.t-.8)/.55,0,1);if(j.t<.8)j.mark.material.opacity=.2+j.t*.5;else{p.x=lerp(j.x,j.tx,k);p.z=lerp(j.z,j.tz,k);p.y=Math.sin(k*Math.PI)*3.5}if(k>=1){p.y=0;e.jump=null;drop(j.mark);shock(a.set(p.x,.1,p.z),0x9ad0ff,7,.4,true);S.shake=.7;SFX.slam();if(pos.distanceTo(p)<2.6&&pos.y-(S.by||0)<.6)hurt(20)}return true}
  if(e.m2===undefined)e.m2=2;if((e.m2-=dt)<0){e.m2=6;if(e.calls=!e.calls){spawn('dog');spawn('dog');SFX.growl()}else if(d<16){const mark=new THREE.Mesh(new THREE.CircleGeometry(2.4,32).rotateX(-Math.PI/2),clear(0x9ad0ff,.3));mark.position.set(pos.x,.17,pos.z);scene.add(mark);marks.push(mark);e.jump={t:0,x:p.x,z:p.z,tx:pos.x,tz:pos.z,mark};SFX.growl()}}return false},
 // мясник: бросает крюк и притягивает
 butcher(e,dt,p,d){if(e.hook){const h=e.hook;h.t+=dt;if(h.t<.9){h.mark.material.opacity=.15+h.t*.45;return true}if(!h.done){h.done=true;SFX.twang();if(inLine(p,h.an,1.3,14)){e.pull=.45;hurt(14);SFX.crack();say('Крюк!',700)}bolt(new V3(p.x,1.6,p.z),new V3(p.x+Math.sin(h.an)*14,1.2,p.z+Math.cos(h.an)*14),boltRed,.08,.05,.02)}if(e.pull>0){e.pull-=dt;const an=toHero(p),step=Math.max(0,d-2)*Math.min(1,dt*7);pos.x-=Math.sin(an)*step;pos.z-=Math.cos(an)*step;collide(pos,.38);return true}drop(h.mark);e.hook=null;return false}
  if((e.m2=(e.m2??3)-dt)<0&&d>4&&d<14){e.m2=5.5;const an=toHero(p);e.hook={t:0,an,mark:line(p.x,p.z,an,1.3,14,0xff3040)}}return false},
 // машинист: таран; врезавшись, оглушён и получает двойной урон
 driver(e,dt,p,d){if(e.ram){const r=e.ram;r.t+=dt;if(r.t<1){r.mark.material.opacity=.15+r.t*.4;return true}const v=17*dt,x=p.x+Math.sin(r.an)*v,z=p.z+Math.cos(r.an)*v;p.x=x;p.z=z;const h=collide(p,e.k.r);burst(a.set(p.x,.2,p.z),2,0xffd21f,3,.09);if(!r.hit&&pos.distanceTo(p)<1.8&&pos.y-(S.by||0)<1.4){r.hit=true;hurt(24)}if(h.hit||r.t>1.75){if(h.hit){e.stun=2.6;e.weak=2.6;say('Машинист врезался — бейте!',1500);SFX.crash();S.shake=1}drop(r.mark);e.ram=null}return true}
  if((e.m2=(e.m2??3)-dt)<0&&d>4){e.m2=6;const an=toHero(p);e.ram={t:0,an,mark:line(p.x,p.z,an,2.4,18,0xffd21f)};SFX.roar()}return false},
 // главврач: высасывает заражённых и лечится
 chief(e,dt,p){if((e.m2=(e.m2??4)-dt)<0){e.m2=4.5;let w=null;for(const o of foes)if(o!==e&&!o.k.fixed&&!o.k.big&&o.m.g.position.distanceTo(p)<16){w=o;break}if(w){bolt(center(w,new V3),center(e,new V3),boltBlue,.12,.25,.05);e.hp=Math.min(e.max,e.hp+e.max*.07);num(center(e,new V3),'+лечение','coin');say('Главврач лечится за счёт своих. Убейте их первыми!',1800);SFX.heal();damage(w,1e5,{black:true})}else{spawn('zombie');spawn('zombie')}}return false},
 // Страж: стеклянный щит, пока целы три осколка — рубите или стреляйте, подойдя
 boss(e,dt,p){if(e.shards){for(const s of[...e.shards]){const an=S.t*1.5+s.i*2.094;s.m.position.set(p.x+Math.sin(an)*3.2,1.2,p.z+Math.cos(an)*3.2);const near=Math.hypot(s.m.position.x-pos.x,s.m.position.z-pos.z)<2.4;s.hp-=near?dt*(S.swing>0?150:40):0;s.m.scale.setScalar(.16+.14*Math.max(0,s.hp/40)+(near?Math.sin(S.t*30)*.04:0));if(s.hp<=0){scene.remove(s.m);e.shards.splice(e.shards.indexOf(s),1);burst(s.m.position,20,0x60ffd0,6,.1);SFX.glass();e.hp-=e.max*.03}}if(!e.shards.length){e.shards=null;e.m2=11;e.stun=2;say('Щит Стража разбит!',1400)}}
  else if((e.m2=(e.m2??5)-dt)<0){shards(e);say('Страж закрылся. Подойдите к осколкам и разбейте их!',2400);SFX.ice()}return false},
 // Зарубин повторяет вашу последнюю способность
 zarubin(e,dt,p,d){if(e.copy){const c=e.copy;c.t-=dt;if(c.mark)c.mark.material.opacity=.25+Math.abs(Math.sin(c.t*14))*.3;if(c.t<=0){if(c.id==='chain'){bolt(new V3(c.x,12,c.z),new V3(c.x,.1,c.z),boltRed,.3,.4,.05);SFX.zap();if(Math.hypot(pos.x-c.x,pos.z-c.z)<2.2)hurt(20)}else if(c.id==='pulse'){const an=toHero(p);p.x=pos.x-Math.sin(an)*1.6;p.z=pos.z-Math.cos(an)*1.6;shock(a.set(p.x,.1,p.z),0x14000a,6,.4,true);SFX.zap();if(pos.distanceTo(p)<2.5&&pos.y-(S.by||0)<1)hurt(18)}if(c.mark)drop(c.mark);e.copy=null}return false}
  if((e.m2=(e.m2??4)-dt)<0){e.m2=6;const id=S.lastAb||'pulse',n=AB[id]?.n||'Пульс';chat([['Z',`«${n}». Хороший приём. Теперь он мой.`]]);
   if(id==='chain'){const mark=new THREE.Mesh(new THREE.CircleGeometry(2.2,28).rotateX(-Math.PI/2),clear(0xff2a3a,.3));mark.position.set(pos.x,.17,pos.z);scene.add(mark);marks.push(mark);e.copy={id,t:1,x:pos.x,z:pos.z,mark}}
   else if(id==='heal'){e.hp=Math.min(e.max,e.hp+e.max*.06);num(center(e,new V3),'+лечение','coin');SFX.heal()}
   else if(id==='dash'){burst(center(e,a),24,0xff2a3a,6,.12);p.x=pos.x+rnd(6,-6);p.z=pos.z+rnd(6,-6);collide(p,1);burst(center(e,a),24,0xff2a3a,6,.12);SFX.zap()}
   else if(id==='shadow'){spawn('shade',[p.x+2,p.z+1]);SFX.growl()}
   else{e.copy={id:'pulse',t:.7};SFX.cackle()}}return false}};
const specialPrev=special;special=function(e,dt,d,ux,uz){const f=!S.surv&&MECH[e.kind];if(f){if(e.weak>0)e.weak-=dt;if(f(e,dt,e.m.g.position,d))return true}return specialPrev(e,dt,d,ux,uz)};
const dmgPrev=damage;damage=function(e,d,o={}){if(cast&&e===cast.e){if((e.iv||0)<S.t){e.iv=S.t+1;num(center(e,new V3),'неуязвим','coin')}return}if(e.kind==='boss'&&e.shards&&!o.black){burst(center(e,a),8,0x60ffd0,5,.07);SFX.block();d*=.06}if(e.weak>0)d*=2;const was=e.hp;dmgPrev(e,d,o);if(was>0&&e.hp<=0){unshard(e);for(const m of[...marks])drop(m)}};
const usePrev=useAb;useAb=function(id){if(cast)return;if(S.mode==='play'&&['dash','pulse','chain','heal','shadow'].includes(id))S.lastAb=id;usePrev(id)};
const clearPrev=resetCombat;resetCombat=function(){stop();for(const e of foes)unshard(e);for(const m of[...marks])drop(m);clearPrev()};
})();
