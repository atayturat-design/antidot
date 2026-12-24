// Эффекты: искры ударов, тёмный дым при смерти, серия убийств, пыль, пульс экрана при малом здоровье.
(()=>{
const star=new THREE.Shape();for(let i=0;i<8;i++){const an=i*Math.PI/4,r=i%2?.12:1;star[i?'lineTo':'moveTo'](Math.cos(an)*r,Math.sin(an)*r)}
const starG=new THREE.ShapeGeometry(star),puffG=new THREE.IcosahedronGeometry(1,1);
const pool=(n,geo,color,op)=>Array.from({length:n},()=>{const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color,transparent:true,opacity:op,depthWrite:false,side:THREE.DoubleSide,fog:false}));m.visible=false;scene.add(m);return{m,t:0,d:.1,s:1,v:0}});
const sparks=pool(14,starG,0xfff0c0,1),smoke=pool(30,puffG,0x140812,.45);let si=0,mi=0,combo=0,ct=0,air=false,dust=0;
const spark=(p,size,color)=>{const q=sparks[si++%sparks.length];q.m.position.copy(p);q.m.material.color.setHex(color);q.m.quaternion.copy(camera.quaternion);q.m.rotateZ(rnd(3.14));q.t=0;q.d=.13;q.s=size;q.v=0;q.m.visible=true};
const puff=(x,y,z,s,v,d,color=0x140812)=>{const q=smoke[mi++%smoke.length];q.m.material.color.setHex(color);q.m.position.set(x,y,z);q.t=0;q.d=d;q.s=s;q.v=v;q.m.visible=true};
const tag=document.createElement('div');tag.id='combo';tag.hidden=true;document.body.append(tag);
const dmgPrev=damage;damage=function(e,d,o={}){const was=e.hp;dmgPrev(e,d,o);if(e.hp>=was||e.k.fixed&&e.kind!=='core')return;const p=center(e,new V3);p.x+=rnd(.25,-.25);p.y+=rnd(.3,-.2);p.addScaledVector(camera.position.clone().sub(p).normalize(),.45);
 spark(p,o.crit||o.black?.95:o.melee?.65:.4,o.black?0xff1830:o.crit?0xffd040:0xfff0c0);
 if(was>0&&e.hp<=0){const q=e.m.g.position;for(let i=0;i<(window.BLOOD3?1:6);i++)puff(q.x+rnd(.5,-.5),rnd(.6,.1),q.z+rnd(.5,-.5),rnd(.22,.12),rnd(2.2,.9),rnd(.9,.5));shock(new V3(q.x,.12,q.z),0x6a0410,e.k.big?9:2.6,.4,true);
  combo=ct>0?combo+1:1;ct=2.6;if(combo>1){tag.hidden=false;tag.innerHTML=`<b>×${combo}</b><small>серия</small>`;tag.classList.remove('pop');tag.offsetWidth;tag.classList.add('pop')}}};
const fxPrev=fxTick;fxTick=function(dt){fxPrev(dt);
 for(const q of sparks)if(q.m.visible){q.t+=dt;const k=q.t/q.d;q.m.scale.setScalar(q.s*(.35+k));q.m.material.opacity=1-k*k;if(k>=1)q.m.visible=false}
 for(const q of smoke)if(q.m.visible){q.t+=dt;const k=q.t/q.d;q.m.position.y+=q.v*dt;q.m.scale.setScalar(q.s*(1+k*.9));q.m.material.opacity=.45*(1-k);q.m.rotation.y+=dt*2;if(k>=1)q.m.visible=false}
 if(ct>0&&(ct-=dt)<=0)tag.hidden=true;
 const play=S.mode==='play';document.body.classList.toggle('low',play&&S.hp>0&&S.hp<st.max*.3);
 if(!play){tag.hidden=true;return}
 const up=pos.y-(S.by||0)>.25;if(air&&!up)for(let i=0;i<5;i++)puff(pos.x+rnd(.7,-.7),.12,pos.z+rnd(.7,-.7),.14,.5,.4,0x6a5a4a);air=up;
 if(S.dash&&(dust-=dt)<0){dust=.03;puff(pos.x,rnd(1.2,.2),pos.z,.2,.2,.28,0x3a2a5a)}};
// убитого отбрасывает от героя
const flying=[];const hitPrev=damage;damage=function(e,d,o={}){const was=e.hp;hitPrev(e,d,o);if(was>0&&e.hp<=0&&!e.k.fixed&&!e.k.big&&!S.fin){const p=e.m.g.position,dx=p.x-pos.x,dz=p.z-pos.z,l=Math.hypot(dx,dz)||1,f=o.melee==='axe'?9:o.melee?6:o.black?11:3.5;flying.push({e,x:dx/l*f,z:dz/l*f,t:0})}};
const flyPrev=fxTick;fxTick=function(dt){flyPrev(dt);for(const q of[...flying]){q.t+=dt;const p=q.e.m.g.position,k=Math.max(0,1-q.t/.45);p.x+=q.x*k*dt;p.z+=q.z*k*dt;if(q.t<.45){p.y=Math.sin(q.t/.45*Math.PI)*.45;if(Math.random()<dt*14)bleed(a.set(p.x,.7,p.z))}else{p.y=0;puddle(p,rnd(.8,.4));SFX.drip();flying.splice(flying.indexOf(q),1)}}};
const clearPrev=resetCombat;resetCombat=function(){combo=ct=0;tag.hidden=true;for(const q of[...sparks,...smoke])q.m.visible=false;document.body.classList.remove('low');clearPrev()};
})();
