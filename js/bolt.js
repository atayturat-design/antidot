// Чёрная молния «Буря»: объёмные разряды прямо в мире — прячутся за телами и деревьями, ползут по земле, светят вокруг.
(()=>{
const MAX=30000,CAM_=new V3,d=new V3,s=new V3,o=new V3;
function layer(mat,order){const g=new THREE.BufferGeometry(),a=new Float32Array(MAX*3),at=new THREE.BufferAttribute(a,3);at.setUsage(THREE.DynamicDrawUsage);g.setAttribute('position',at);g.setDrawRange(0,0);const m=new THREE.Mesh(g,mat);m.frustumCulled=false;m.renderOrder=order;scene.add(m);return{a,at,g,n:0}}
const mat=(color,o_)=>new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide,...o_});
const CORE_M=mat(0x040001),EDGE_M=mat(0xff1430,{transparent:true,opacity:.95,depthWrite:false}),GLOW_M=mat(0xff0a28,{transparent:true,opacity:.1,depthWrite:false,blending:THREE.AdditiveBlending});
const CORE=layer(CORE_M,0),EDGE=layer(EDGE_M,3),GLOW=layer(GLOW_M,4);
const light=new THREE.PointLight(0xff1c38,0,14,2);scene.add(light);
const rv=r=>new V3(rnd(r,-r),rnd(r,-r),rnd(r,-r));
// ломаная в пространстве: середины отрезков разбрасываются
function path(from,to,jit,depth,floor){let p=[from,to];for(let k=0;k<depth;k++){const n=[p[0]];for(let i=1;i<p.length;i++){const A=p[i-1],B=p[i],m=A.clone().add(B).multiplyScalar(.5).add(rv(A.distanceTo(B)*jit));m.y=Math.max(floor,m.y);n.push(m,B)}p=n}return p}
// лента, повёрнутая к камере, сужается к концу; lift — сдвиг к камере
function ribbon(L,p,w,taper){const n=p.length-1,A=[],B=[];for(let i=0;i<=n;i++){d.copy(p[Math.min(n,i+1)]).sub(p[Math.max(0,i-1)]);o.copy(CAM_).sub(p[i]);s.crossVectors(d,o).normalize().multiplyScalar(w*(taper?Math.max(.06,1-i/n):1)*clamp(p[i].distanceTo(CAM_)/11,.3,1)*.5);A.push(p[i].clone().add(s));B.push(p[i].clone().sub(s))}
 for(let i=0;i<n;i++)for(const v of[A[i],B[i],A[i+1],B[i],B[i+1],A[i+1]]){if(L.n>=MAX)return;L.a[L.n*3]=v.x;L.a[L.n*3+1]=v.y;L.a[L.n*3+2]=v.z;L.n++}}
function draw(p,w,taper=true){ribbon(CORE,p,w,taper);ribbon(EDGE,p,w*1.5,taper);ribbon(GLOW,p,w*2.8,taper)}
// свой набор молний для других эффектов (территория)
window.makeBolts=()=>{const set=[layer(CORE_M,0),layer(EDGE_M,3),layer(GLOW_M,4)];return{clear(){for(const L of set)L.n=0;camera.updateMatrixWorld();CAM_.setFromMatrixPosition(camera.matrixWorld)},
 bolt(from,to,w,jit=.2,depth=4,floor=.07,taper=true){const p=path(from,to,jit,depth,floor);ribbon(set[0],p,w,taper);ribbon(set[1],p,w*1.5,taper);ribbon(set[2],p,w*2.8,taper)},
 show(){for(const L of set){L.g.setDrawRange(0,L.n);L.at.needsUpdate=true}},hide(){for(const L of set)L.g.setDrawRange(0,0)}}};
let B=null;
function build(){CORE.n=EDGE.n=GLOW.n=0;const{t,c,y}=B,floor=y+.07,fade=clamp(1-(t-.45)/.9,0,1),grow=clamp(t/.1,.35,1);
 // цель отлетает — разряды тянутся за ней
 const e=B.e,hit=e&&(foes.includes(e)||dying.includes(e))?center(e,new V3):c;
 const fork=(main,w,len)=>{for(let j=0;j<3;j++){const k=main[Math.floor(rnd(main.length*.75,main.length*.15))],to=k.clone().add(rv(len));to.y=Math.max(floor,to.y);draw(path(k,to,.3,3,floor),w)}};
 const w=.11*fade*(t<.12?1.35:1);
 // по земле
 const ground=t<.8?6:4;for(let i=0;i<ground;i++){const an=i/ground*6.2832+rnd(.35,-.35),r=rnd(6,3)*grow,mid=new V3(c.x+Math.sin(an)*r*.3,floor,c.z+Math.cos(an)*r*.3),end=new V3(c.x+Math.sin(an)*r,floor,c.z+Math.cos(an)*r);const p=[...path(c,mid,.16,2,floor),...path(mid,end,.18,4,floor).slice(1)];draw(p,w*rnd(1.1,.6));if(i%2===0)fork(p,w*.35,1.1)}
 // в небо и по сторонам
 const air=t<.5?5:t<.9?3:2;for(let i=0;i<air;i++){const an=i/air*6.2832+rnd(.5,-.5),r=rnd(4,1.5)*grow,end=new V3(c.x+Math.sin(an)*r,c.y+rnd(5.5,.8)*grow,c.z+Math.cos(an)*r);const p=path(c,end,.2,5,floor);draw(p,w*rnd(1.3,.7));fork(p,w*.35,1.2)}
 // в соседних врагов и вокруг цели
 for(const q of B.near){if(t>.75||!(foes.includes(q)||dying.includes(q)))continue;const to=center(q,new V3);draw(path(c,to,.18,4,floor),w*.8,false);for(let i=0;i<3;i++)draw(path(to,to.clone().add(rv(.7)),.4,3,floor),w*.3)}
 for(let i=0;i<6;i++){const A=hit.clone().add(rv(.55)),Z=hit.clone().add(rv(.8));Z.y=Math.max(floor,Z.y);draw(path(A,Z,.45,3,floor),.05*clamp((1.5-t)*2,0,1),false)}
 // от кулака к цели
 if(t<.35){hero.g.updateMatrixWorld(true);const f=hero.arm[0].h.getWorldPosition(new V3);for(let i=0;i<3;i++)draw(path(f,hit,.22,4,floor),w*(i?.4:.7),false)}
 for(const L of[CORE,EDGE,GLOW]){L.g.setDrawRange(0,L.n);L.at.needsUpdate=true}}
function stop(){B=null;CORE.g.setDrawRange(0,0);EDGE.g.setDrawRange(0,0);GLOW.g.setDrawRange(0,0);light.intensity=0}
const flashBase=blackFlash;blackFlash=function(p){flashBase(p);const c=p.c.clone();
 B={t:0,step:-1,c,y:p.e.m.g.position.y,e:p.e,near:foes.filter(q=>q!==p.e&&q.m.g.position.distanceTo(c)<7).slice(0,3)};
 shock(a.set(c.x,B.y+.07,c.z),0xff1028,9,.55,true);shock(a.set(c.x,B.y+.08,c.z),0x000000,7,.7,true)};
function tick(rd){if(!B)return;B.t+=rd;if(B.t>1.55){stop();return}
 camera.updateMatrixWorld();CAM_.setFromMatrixPosition(camera.matrixWorld);
 const step=Math.floor(B.t/(store.gfx==='high'?.06:.1));if(step!==B.step){B.step=step;build();if(step&&step%3===0&&B.t<1){SFX.zap();S.shake=Math.max(S.shake,.3);buzz(25)}}
 light.position.set(B.c.x,B.c.y+.6,B.c.z);light.intensity=clamp((1.4-B.t)*2,0,1.3)*rnd(1,.5)}
const tickBase=fxTick;fxTick=function(dt){const rd=Math.min(.05,S.stop>0?dt*20:dt);tickBase(dt);tick(rd)};
const clearBase=resetCombat;resetCombat=function(){clearBase();stop()};
})();
