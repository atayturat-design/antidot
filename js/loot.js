// Патроны валяются на карте: подойди и нажми «Подобрать».
(()=>{
const boxes=[],buf=()=>new Int16Array(NAV.f.length),olive=new THREE.MeshToonMaterial({color:0x5a6a2a}),brass=new THREE.MeshBasicMaterial({color:0xffd21f});let wait=1,far=null;
function make(x,z){const g=new THREE.Group(),b=new THREE.Group();if(!window.MAPS?.item('ammo',b)){mk(b,cube,olive,0,0,0,.62,.32,.4);mk(b,cube,brass,0,.02,0,.64,.07,.42);for(let i=0;i<3;i++)mk(b,cube,brass,-.16+i*.16,.26,0,.07,.2,.07)}
 const l=glow(1.5,{color:0xffd040,opacity:.55});const beam=new THREE.Mesh(new THREE.CylinderGeometry(.09,.16,3.2,8,1,true),new THREE.MeshBasicMaterial({color:0xffd040,transparent:true,opacity:.22,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));beam.position.y=1.6;b.position.y=.3;g.add(b,l,beam);l.position.y=.3;g.position.set(x,0,z);scene.add(g);boxes.push({g,b,t:0})}
function tryPlace(min,max){if(!far||far.length!==NAV.f.length)far=buf();NAV.flow(pos.x,pos.z,far);for(let i=0;i<14;i++){const an=rnd(6.3),r=rnd(max,min),x=pos.x+Math.sin(an)*r,z=pos.z+Math.cos(an)*r;if(!free(x,z,.7)||!(far[NAV.id(x,z)]<32000)||boxes.some(q=>Math.hypot(q.g.position.x-x,q.g.position.z-z)<5))continue;make(x,z);return true}return false}
function take(){const got=[];for(const k of owned()){const w=WPN[k];if(w.melee)continue;const n=Math.max(2,Math.round(magSize(k)*.75));meta.res[k]=(meta.res[k]||0)+n;got.push(`${w.n.toLowerCase()} +${n}`)}
 if(Math.random()<.15){meta.gren++;got.push('граната +1')}say(got.length?'Патроны: '+got.join(', '):'Патроны',1100);SFX.click();buzz(20)}
function clear(){for(const q of boxes)scene.remove(q.g);boxes.length=0;wait=1}
const updPrev=update;update=function(dt){updPrev(dt);if(S.mode!=='play'||S.castT>0||S.fin)return;
 if((wait-=dt)<0){wait=boxes.length<3?2:7;if(boxes.length<5)tryPlace(6,19)}
 for(const q of[...boxes]){q.t+=dt;q.b.rotation.y+=dt*1.8;q.b.position.y=.34+Math.sin(q.t*3)*.08;const d=Math.hypot(q.g.position.x-pos.x,q.g.position.z-pos.z);
  if(q.t>90||d>50){scene.remove(q.g);boxes.splice(boxes.indexOf(q),1)}}};
addEventListener('load',()=>window.PICKUP?.source(()=>boxes.map(q=>({p:q.g.position,take(){take();shock(a.set(q.g.position.x,.06,q.g.position.z),0xffd040,2,.35,true);burst(a.set(q.g.position.x,.4,q.g.position.z),12,0xffd040,3,.07);scene.remove(q.g);boxes.splice(boxes.indexOf(q),1)}}))));
const clearPrev=resetCombat;resetCombat=function(){clear();clearPrev()};
})();
