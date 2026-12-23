// Отделка: дуга взмаха, откуда бьют, толчок камеры, отдача тела врага, следы рывка.
(()=>{
const clear=(color,op)=>new THREE.MeshBasicMaterial({color,transparent:true,opacity:op,depthWrite:false,side:THREE.DoubleSide,fog:false,blending:THREE.AdditiveBlending});
// дуга за клинком
const arcs=[0,1].map(i=>{const m=new THREE.Mesh(new THREE.RingGeometry(i?1.05:.7,i?1.45:1.4,28,1,0,2.5).rotateX(-Math.PI/2),clear(i?0xffffff:0xff2848,0));m.visible=false;scene.add(m);return m});
let was=0,arcT=1,arcS=1,kick=0;
// откуда прилетело
const from=document.createElement('div');from.id='from';document.body.append(from);
const hurtPrev=hurt;hurt=function(d){const hp=S.hp;hurtPrev(d);if(S.hp>=hp)return;kick=Math.max(kick,.7);let n=null,m=12;for(const e of foes){const q=e.m.g.position.distanceTo(pos);if(q<m){m=q;n=e}}if(!n)return;
 const v=n.m.g.position.clone().sub(pos),fw=new V3;camera.getWorldDirection(fw);const ang=Math.atan2(v.x,v.z)-Math.atan2(fw.x,fw.z);from.style.transform=`rotate(${-ang}rad)`;from.classList.remove('on');from.offsetWidth;from.classList.add('on')};
const dmgPrev=damage;damage=function(e,d,o={}){const hp=e.hp;dmgPrev(e,d,o);if(e.hp>=hp||e.k.fixed)return;
 if(o.crit||o.black)kick=Math.max(kick,o.black?1:.45);
 if(e.hp>0&&!e.k.big&&(o.dir||o.melee)){const p=e.m.g.position,dx=p.x-pos.x,dz=p.z-pos.z,l=Math.hypot(dx,dz)||1,f=o.melee?.22:.09;p.x+=dx/l*f;p.z+=dz/l*f;e.m.g.scale.y*=.92;e.squash=(e.squash||0)+1}
 if(hp>0&&e.hp<=0&&S.mode==='play'&&!foes.some(q=>q!==e&&!q.k.fixed&&q.m.g.position.distanceTo(pos)<22)&&!S.fin){S.stop=Math.max(S.stop,.22);kick=1}};
// тени-силуэты при рывке
const ghosts=Array.from({length:7},()=>{const g=new THREE.Group(),mat=clear(0x7a48ff,0);const add=(geo,y,sx,sy,sz)=>{const q=new THREE.Mesh(geo,mat);q.position.y=y;q.scale.set(sx,sy,sz);g.add(q)};add(sph,1.62,.17,.19,.17);add(sph,1.12,.27,.42,.19);add(cube,.42,.3,.8,.18);g.visible=false;scene.add(g);return{g,mat,t:1}});let gi=0,gt=0;
const fxPrev=fxTick;fxTick=function(dt){fxPrev(dt);
 for(const e of foes)if(e.squash){e.m.g.scale.y+=(e.m.g.scale.x-e.m.g.scale.y)*Math.min(1,dt*14);if(Math.abs(e.m.g.scale.x-e.m.g.scale.y)<.01){e.m.g.scale.y=e.m.g.scale.x;e.squash=0}}
 const w=WPN[S.w];if(S.mode==='play'&&w?.melee&&S.swing>was+.01&&!S.fin){arcT=0;arcS=-arcS}was=S.swing||0;
 arcT+=dt*5.5;arcs.forEach((m,i)=>{const on=arcT<1&&!S.fin;m.visible=on;if(!on)return;m.position.set(pos.x,pos.y+1.15+i*.04,pos.z);m.rotation.set(arcS*.16,(S.face||0)-1.571-1.25+arcS*(sm01(arcT*1.4)-.5)*2.2,arcS*.1);m.material.opacity=(1-arcT)*(i?.5:.85);m.scale.setScalar((w.r||2.2)/2.4*(.85+arcT*.3))});
 gt-=dt;if(S.dash&&gt<0){gt=.035;const q=ghosts[gi++%ghosts.length];q.g.position.copy(pos);q.g.rotation.y=S.face||0;q.g.visible=true;q.t=0}
 for(const q of ghosts)if(q.g.visible){q.t+=dt*3.6;q.mat.opacity=.5*(1-q.t);if(q.t>=1)q.g.visible=false}
 kick=Math.max(0,kick-dt*3.2);const z=S.mode==='play'&&!S.fin?1+kick*.055:1;if(Math.abs(camera.zoom-z)>.001){camera.zoom=z;camera.updateProjectionMatrix()}};
const clearPrev=resetCombat;resetCombat=function(){kick=0;arcT=1;for(const q of ghosts)q.g.visible=false;arcs.forEach(m=>m.visible=false);camera.zoom=1;clearPrev()};
})();
