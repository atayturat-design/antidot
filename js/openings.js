// Своё раскрытие у каждой территории (после крупного плана рук). «Рассвет» остаётся с чёрным куполом и столбами.
(()=>{
const root=new THREE.Group();root.visible=false;scene.add(root);let sc=null;
const basic=(color,o={})=>new THREE.MeshBasicMaterial({color,fog:false,...o}),clear=(color,op,o={})=>basic(color,{transparent:true,opacity:op,depthWrite:false,side:THREE.DoubleSide,...o});
const add=m=>{root.add(m);return m},mesh=(g,m)=>add(new THREE.Mesh(g,m));
const thud=(p,color,size)=>{shock(p,color,size,.45,true);burst(p,10,0x140a0c,6,.14);S.shake=Math.max(S.shake,.45);buzz(25)};
const P=(x,y,z)=>new V3(root.position.x+x,y,root.position.z+z);
// F — куда смотрит герой, B — за спиной
const F=()=>[Math.sin(S.cast0),Math.cos(S.cast0)];
const view=(an,r,y,ly,fov,roll=0)=>{camera.position.set(pos.x+Math.sin(S.cast0+an)*r,pos.y+y,pos.z+Math.cos(S.cast0+an)*r);camera.up.set(Math.sin(roll),Math.cos(roll),0);camera.lookAt(pos.x,pos.y+ly,pos.z);camera.up.set(0,1,0);if(Math.abs(camera.fov-fov)>.1){camera.fov=fov;camera.updateProjectionMatrix()}};
const SC={
 // волна крови и стены по краю, вид сверху
 blood:{init(o){o.disc=mesh(new THREE.CircleGeometry(1,64).rotateX(-Math.PI/2),clear(0x8a0210,.94));o.disc.position.y=.1;o.wall=mesh(new THREE.CylinderGeometry(1,1,1,64,1,true),clear(0x6a020c,.92));
   o.rings=[0,1,2].map(()=>{const m=mesh(new THREE.TorusGeometry(1,.02,6,64).rotateX(Math.PI/2),basic(0xff3040));m.position.y=.14;return m});o.drops=Array.from({length:60},()=>{const m=mesh(new THREE.SphereGeometry(rnd(.14,.05),6,4),basic(0x9a0a14)),an=rnd(6.3),r=rnd(12,1);m.position.set(Math.sin(an)*r,0,Math.cos(an)*r);m.userData.d=rnd(.6);return m})},
  tick(o,u){const R=.5+sm01(u*1.5)*14;o.disc.scale.setScalar(R);const h=sm01((u-.45)/.55)*7;o.wall.scale.set(R,Math.max(.01,h),R);o.wall.position.y=h/2;o.rings.forEach((m,i)=>{const k=(u*2+i/3)%1;m.scale.setScalar(.3+k*R)});for(const m of o.drops){const k=clamp((u-m.userData.d)*2.5,0,1);m.position.y=Math.sin(k*Math.PI)*3;m.visible=k>0&&k<1}if(u>.45&&!o.boom){o.boom=true;thud(P(0,.2,0),0xff2030,20);SFX.boom()}},
  cam(u){view(u*2.4,.8+u*3,9+u*4,.2,62)}},
 // занавес смыкается за спиной, на героя падает свет, сверху спускаются нити
 puppet:{init(o){const[f,g]=F();o.cur=[-1,1].map(s=>{const c=new THREE.Group();for(let i=0;i<9;i++){const q=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,10,8),basic(i%2?0x8a1020:0x50060e));q.position.x=s*i*.85;c.add(q)}c.position.set(-f*4.5+g*s*11,5,-g*4.5-f*s*11);c.rotation.y=S.cast0;c.userData.s=s;return add(c)});
   o.spot=mesh(new THREE.ConeGeometry(2.4,11,24,1,true),clear(0xffe8a0,.22,{blending:THREE.AdditiveBlending}));o.spot.position.y=5.5;o.floor=mesh(new THREE.CircleGeometry(2.4,40).rotateX(-Math.PI/2),clear(0xffd870,.5));o.floor.position.y=.11;
   o.str=Array.from({length:22},()=>{const m=mesh(cube,basic(0xffe090));m.scale.set(.02,9,.02);m.position.set(rnd(5,-5),14,rnd(5,-5));m.userData.d=rnd(.6,.1);return m})},
  tick(o,u){const[f,g]=F(),k=sm01(u/.55);for(const c of o.cur){const s=c.userData.s,off=11-k*10.6;c.position.set(-f*4.5+g*s*off,5,-g*4.5-f*s*off)}o.spot.material.opacity=sm01((u-.45)*4)*.25;o.floor.material.opacity=sm01((u-.45)*4)*.5;for(const m of o.str)m.position.y=14-sm01((u-m.userData.d)*3)*9;
   if(u>.55&&!o.boom){o.boom=true;thud(P(0,.15,0),0xffd24a,9);SFX.gong()}},
  cam(u){view(.12-u*.24,6.6-u*1.8,.7+u*.5,2.2-u*.7,58)}},
 // зеркала одно за другим падают с неба вокруг
 mirror:{init(o){o.m=Array.from({length:10},(_,i)=>{const an=i/10*6.2832,c=new THREE.Group(),p=new THREE.Mesh(new THREE.PlaneGeometry(3,5),clear(0xd8f4ff,.55)),fr=new THREE.Mesh(new THREE.BoxGeometry(3.3,5.3,.12),basic(0x18303c));p.position.z=.1;c.add(fr,p);c.position.set(Math.sin(an)*8,30,Math.cos(an)*8);c.rotation.y=an+Math.PI;return add(c)})},
  tick(o,u){o.m.forEach((c,i)=>{const at=i*.065,k=clamp((u-at)/.14,0,1);c.position.y=30-k*k*27.3;if(k>=1&&!c.userData.in){c.userData.in=1;thud(P(c.position.x,.15,c.position.z),0x8ad8ff,3);SFX.block()}})},
  cam(u){view(u*6.2832,5.8,2+u*.8,1.6,68)}},
 // огромный меч вонзается за спиной, от него кругами лезут клинки
 swords:{init(o){const[f,g]=F(),steel=basic(0xdfe8f4),dark=basic(0x2a0408);const make=()=>{const c=new THREE.Group();for(const[m,y,sx,sy,sz]of[[steel,.85,.14,1.7,.035],[dark,1.72,.6,.09,.12],[dark,1.98,.08,.45,.08]]){const q=new THREE.Mesh(cube,m);q.position.y=y;q.scale.set(sx,sy,sz);c.add(q)}return add(c)};
   o.big=make();o.big.scale.setScalar(5.5);o.big.position.set(-f*5,40,-g*5);o.big.rotation.y=S.cast0;
   o.ring=Array.from({length:54},(_,i)=>{const s=make(),lv=Math.floor(i/18),an=i*.349+lv*.17,r=3+lv*2.6;s.position.set(Math.sin(an)*r,-2.4,Math.cos(an)*r);s.rotation.set(rnd(.2,-.2),an,rnd(.2,-.2));s.userData.lv=lv;return s})},
  tick(o,u){const k=clamp(u/.3,0,1),[f,g]=F();o.big.position.y=40-k*k*41.5;if(k>=1&&!o.boom){o.boom=true;const p=P(-f*5,.15,-g*5);thud(p,0xffffff,16);shock(p,0xff3040,22,.8,true);S.shake=1.2;SFX.boom();SFX.block()}
   for(const s of o.ring){const at=.36+s.userData.lv*.17,q=sm01((u-at)/.1);s.position.y=-2.4+q*2.2;if(q>0&&!s.userData.in){s.userData.in=1;burst(P(s.position.x,.2,s.position.z),3,0x2a2830,4,.1);S.shake=Math.max(S.shake,.25)}}},
  cam(u){view(.55-u*.3,6.5+u*2,.35+u*2.8,2.8-u*1.2,66,-.22*(1-u))}},
 // без купола: храм с рёвом поднимается из земли, небо режут первые разрезы
 shrine:{init(o){const[f,g]=F();o.t=add(DOMAIN.temple());o.t.position.set(-f*9,-8,-g*9);o.t.rotation.y=S.cast0;o.cuts=[];o.cd=0},
  tick(o,u,dt){const k=sm01(u/.75);o.t.position.y=-8+k*8;if(u<.75){S.shake=Math.max(S.shake,.3);if(Math.random()<dt*24){const[f,g]=F();burst(P(-f*9+rnd(5,-5),.2,-g*9+rnd(3,-3)),8,0x2a1c14,6,.2)}}
   if(u>.7&&(o.cd-=dt)<0){o.cd=.05;const c=P(rnd(8,-8),rnd(6,1),rnd(8,-8)),m=new THREE.Mesh(new THREE.PlaneGeometry(rnd(9,3),.09),clear(Math.random()<.5?0xffffff:0xff3020,1));m.position.copy(c);m.lookAt(camera.position);m.rotateZ(rnd(1.5,-1.5));add(m);o.cuts.push(m);SFX.slash()}
   if(u>.75&&!o.boom){o.boom=true;thud(P(0,.15,0),0xff4a2a,26);SFX.gong()}},
  cam(u){view(.34-u*.34,6.8+u*1.4,.45+u*.6,2.4+Math.sin(u*Math.PI)*.8,66)}}};
function end(){sc=null;root.visible=false;while(root.children.length)root.remove(root.children[0])}
DOMAIN.endScene=end;DOMAIN.op={SC,root,mesh,view,thud,P,F};
const fxPrev=fxTick;fxTick=function(dt){fxPrev(dt);const k=S.kind;if(!(S.castT>0)){if(sc)end();return}
 if(k==='stop'||!SC[k])return;bubble.visible=false;const t=DCAST-S.castT;if(t<.95)return;
 if(!sc){sc={o:{},d:SC[k]||SC.shrine};root.position.set(pos.x,0,pos.z);root.visible=true;sc.d.init(sc.o);SFX.gong();buzz([100,50,200])}
 sc.d.tick(sc.o,clamp((t-.95)/(DCAST-.95),0,1),Math.min(.05,S.stop>0?dt*20:dt))};
const camPrev=cam;cam=function(dt){const t=DCAST-S.castT;if(!(S.castT>0&&sc&&S.mode==='play'&&t>=.95)){camPrev(dt);return}
 sc.d.cam(clamp((t-.95)/(DCAST-.95),0,1));if(S.shake>0){S.shake=Math.max(0,S.shake-dt*1.6);camera.position.x+=rnd(S.shake,-S.shake)*.15;camera.position.y+=rnd(S.shake,-S.shake)*.15}dome.position.copy(camera.position)};
const clearPrev=resetCombat;resetCombat=function(){end();clearPrev()};
})();
