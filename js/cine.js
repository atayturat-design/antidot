// Режиссёр катсцен: актёры, позы, движение камеры, субтитры, выбор.
//      левая рука(вперёд,вбок,локоть) правая рука    левая нога,колено правая  таз  корпус голова(вперёд,вбок) лёжа
const POSE={
 idle:[.05,-.1,-.2,.05,.1,-.2,0,.04,0,.04,0,0,0,0,0],
 sad:[-.05,-.08,-.25,-.05,.08,-.25,0,.04,0,.04,0,.12,.42,0,0],
 sit:[-.55,-.04,-.75,-.55,.04,-.75,-1.5,1.45,-1.5,1.45,-.31,.12,.3,0,0],
 sitUp:[-.55,-.04,-.75,-.55,.04,-.75,-1.5,1.45,-1.5,1.45,-.31,.02,-.05,0,0],
 lie:[.05,-.15,-.1,-.25,.1,-1.1,0,.05,0,.12,.72,0,.08,.12,-1.571],
 floor:[.4,-.9,-.3,.1,.7,-.5,.1,.3,-.1,.5,.17,0,.1,.5,-1.571],
 slump:[.2,-.25,-.2,-.3,.2,-.5,-1.45,.25,-1.35,.5,-.72,-.16,.35,.12,0],
 clutch:[-.8,.12,-1.35,-.95,-.5,-1.05,0,.06,0,.06,-.02,.24,.4,0,0],
 show:[-1.25,-.05,-.35,.05,.1,-.2,0,.04,0,.04,0,.03,.2,0,0],
 reach:[.05,-.1,-.2,-1.3,-.1,-.25,0,.04,0,.04,0,.05,0,0,0],
 give:[-1,.12,-.6,-1,-.12,-.6,0,.04,0,.04,0,.05,.1,0,0],
 hug:[-1.2,.28,-.75,-1.35,-.28,-.65,0,.05,0,.05,0,.06,.1,.18,0],
 kneel:[-.6,-.05,-.8,-1,-.05,-.55,-1.5,1.5,.1,1.55,-.43,.1,.08,0,0],
 drive:[-1.25,.1,-.35,-1.25,-.1,-.35,-1.4,1.3,-1.4,1.3,-.5,0,0,0,0],
 monster:[-1.45,-.12,-.35,-1.3,.12,-.5,-.15,.25,.15,.3,-.05,.34,-.05,.38,0],
 twitch:[-.2,-.2,-.6,-.1,.25,-.9,0,.15,0,.2,-.04,.3,.5,.4,0],
 guard:[-1.35,.35,-.5,-1.15,-.45,-.8,.1,.1,-.15,.15,-.03,.04,.05,0,0],
 hold:[-.1,-.1,-.3,-1.15,-.25,-1.0,0,.04,0,.04,0,.05,.3,0,0]};
class Actor{constructor(girl){this.m=makeHuman(girl);this.j=[...POSE.idle];this.to=POSE.idle;this.ph=0;this.v=0;this.mv=null;this.bl=2;this.sp=5;this.shake=0;this.g=this.m.g;this.g.visible=false;scene.add(this.g)}
 at(x,z,ry=0,pose){this.g.position.set(Cine.o[0]+x,this.y||0,Cine.o[1]+z);this.g.rotation.y=ry;this.g.visible=true;this.mv=null;this.v=0;if(pose){this.pose(pose);this.j=[...this.to];this.jv=null}return this}
 pose(p,sp=5){this.to=POSE[p];this.sp=sp;return this}
 go(x,z,t,ry){const a=this.g.position;this.mv={x0:a.x,z0:a.z,x:Cine.o[0]+x,z:Cine.o[1]+z,t:0,d:t,ry};this.v=Math.hypot(this.mv.x-a.x,this.mv.z-a.z)/t;this.g.rotation.y=Math.atan2(this.mv.x-a.x,this.mv.z-a.z);return this}
 turn(ry){this.ry=ry;return this}
 finish(){const m=this.mv;if(m){this.g.position.x=m.x;this.g.position.z=m.z;if(m.ry!==undefined)this.g.rotation.y=m.ry;this.mv=null;this.v=0}if(this.ry!==undefined){this.g.rotation.y=this.ry;this.ry=undefined}}
 update(dt){const m=this.m,j=this.j;const jv=this.jv||(this.jv=new Float32Array(15)),st_=Math.min(dt,.033),w0=this.sp*1.5;for(let i=0;i<15;i++){jv[i]+=((this.to[i]-j[i])*w0*w0-jv[i]*w0*1.25)*st_;j[i]+=jv[i]*st_}
  if(this.mv){const q=this.mv;q.t+=dt;const k=Math.min(1,q.t/q.d);this.g.position.x=lerp(q.x0,q.x,k);this.g.position.z=lerp(q.z0,q.z,k);if(k>=1){this.v=0;if(q.ry!==undefined)this.ry=q.ry;this.mv=null}}
  if(this.ry!==undefined){let d=(this.ry-this.g.rotation.y)%6.2832;if(d>Math.PI)d-=6.2832;if(d<-Math.PI)d+=6.2832;this.g.rotation.y+=d*Math.min(1,dt*5);if(Math.abs(d)<.01)this.ry=undefined}
  const op=this.ph,w=Math.min(1,this.v/1.2);this.ph+=dt*this.v*2.9;if(this.v&&Math.floor(op/Math.PI)!==Math.floor(this.ph/Math.PI))SFX.step();
  const t=Cine.T,br=Math.sin(t*1.7)*.025,s=Math.sin(this.ph),c=Math.cos(this.ph),n=this.shake?(Math.sin(t*37)+Math.sin(t*23.3))*.05*this.shake:0;
  m.arms[0].rotation.set(j[0]+s*.4*w+br+n,0,j[1]);m.arms[0].userData.e.rotation.x=j[2]-w*.2;m.arms[1].rotation.set(j[3]-s*.4*w+br-n,0,j[4]);m.arms[1].userData.e.rotation.x=j[5]-w*.2;
  m.legs[0].rotation.x=j[6]-s*.55*w;m.legs[0].userData.k.rotation.x=j[7]+Math.max(0,c)*.8*w;m.legs[1].rotation.x=j[8]+s*.55*w;m.legs[1].userData.k.rotation.x=j[9]+Math.max(0,-c)*.8*w;
  m.b.position.y=j[10]+Math.abs(c)*.05*w;m.b.position.x=Math.sin(t*.8+this.ph)*.018*(1-w);m.t.rotation.y=s*.14*w+Math.sin(t*.55)*.05;m.t.rotation.z=Math.sin(t*.8+this.ph)*.02;m.b.rotation.x=j[14];m.t.rotation.x=j[11]+br*.6+n*.5;m.head.rotation.set(j[12]+br+n+Math.sin(t*.9)*.03,Math.sin(t*.47)*.08-m.t.rotation.y*.6,j[13]+n+Math.sin(t*.6)*.025);m.sh.visible=j[10]<.3;
  const tl=m.g.userData.tail;if(tl)tl.rotation.x=(j[14]?-.3:-m.head.rotation.x-m.t.rotation.x)+.1+Math.sin(t*1.6)*.03+this.v*.08;this.bl-=dt;const e=this.shut?.08:this.bl<.12?.15:1;if(this.bl<0)this.bl=rnd(4.5,1.8);for(const q of m.eyes)q.scale.y=(q.userData.ey||.034)*e;
  for(let i=0;i<m.strips.length;i++)m.strips[i].rotation.x=.2+Math.sin(t*2.6+i)*.16+this.v*.12}
 eyes(h){this.m.eye.color.setHex(h);return this}
 hide(){this.g.visible=false}}

const NAMES={V:'Вера',R:'Радио'};
const nameOf=w=>w==='H'?opt.hero:w==='G'?opt.girl:NAMES[w]||'';
const fill=t=>t.replace(/\{H\}/g,opt.hero).replace(/\{G\}/g,opt.girl);
const Cine={on:false,T:0,o:[0,0],shots:[],i:-1,t:0,props:[],
 start(shots,done){this.on=true;this.shots=shots;this.done=done;this.i=-1;setMode('cine');$('cine').hidden=false;$('choice').hidden=true;requestAnimationFrame(()=>$('cine').classList.add('in'));hero.g.visible=false;this.next()},
 prop(kind,x,z,ry=0,s=1){const m=KIND[kind].make();m.g.position.set(this.o[0]+x,0,this.o[1]+z);m.g.rotation.y=ry;m.g.scale.multiplyScalar(s);scene.add(m.g);const p={m,e:{ph:rnd(6),aim:0,bite:0},v:0};p.e.cine=true;this.props.push(p);return p},
 clearProps(){for(const p of this.props)scene.remove(p.m.g);this.props=[]},
 next(){Hero.finish();Girl.finish();this.i++;const s=this.shots[this.i];if(!s)return this.stop();this.s=s;this.t=0;this.n=0;this.fired=0;
  if(s.at)this.o=s.at==='world'?[0,0]:SET[s.at];if(s.th)applyTheme(s.th);if(s.rain!==undefined)rain.visible=s.rain;if(s.mus)Music.play(s.mus);s.on?.();if(s.sfx)SFX[s.sfx]();
  this.text=s.t?fill(s.t):'';this.d=s.d||Math.max(2.6,1.5+this.text.length*.062);$('who').textContent=s.who?nameOf(s.who):'';$('who').dataset.w=s.who||'';$('line').textContent='';$('sub').classList.toggle('narr',!s.who);
  $('title').hidden=!s.big;if(s.big){$('title').firstElementChild.textContent=s.big;$('title').lastElementChild.textContent=s.small||''}
  if(s.fade==='in'||s.fade==='io')this.black(1,0);if(s.flash){$('flash').style.transition='none';$('flash').style.opacity=1;$('flash').offsetWidth;$('flash').style.transition='opacity 1.2s';$('flash').style.opacity=0}
  if(s.choice){$('choice').hidden=false;$('choice').replaceChildren(...s.choice.map(([a,b,f])=>{const q=document.createElement('button'),z=document.createElement('b');z.textContent=a;q.append(z,b);q.onclick=e=>{e.stopPropagation();$('choice').hidden=true;this.shots=[...this.shots.slice(0,this.i+1),...f()];this.next()};return q}))}},
 black(a,b,t=.9){const e=$('black');e.style.transition='none';e.style.opacity=a;e.offsetWidth;e.style.transition=`opacity ${t}s`;e.style.opacity=b},
 tap(){if(!this.on||this.t<.25)return;const s=this.s;if(this.n<this.text.length){this.n=this.text.length;$('line').textContent=this.text;return}if(!s.choice&&!s.big)this.next()},
 skip(){const c=this.shots.findIndex((s,i)=>i>this.i&&s.choice);if(this.s.choice)return;if(c>0){this.i=c-1;for(const k of['at'])this.o=SET[this.shots[c].at]||this.o;this.next()}else this.stop()},
 stop(){this.on=false;camera.clearViewOffset();$('cine').classList.remove('in');$('cine').hidden=true;$('title').hidden=true;Hero.hide();Girl.hide();Hero.y=Girl.y=0;Hero.shake=Girl.shake=0;Hero.shut=Girl.shut=false;this.clearProps();rain.visible=false;hero.g.visible=true;$('black').style.transition='opacity .8s';$('black').style.opacity=0;const d=this.done;this.done=null;d?.()},
 frame(dt){this.T+=dt;if(!this.on)return;const s=this.s;this.t+=dt;const k=Math.min(1,this.t/this.d),q=s.ease===0?k:k*k*(3-2*k),c=s.c,o=this.o;
  if(this.n<this.text.length){this.n=Math.min(this.text.length,this.n+dt*38);$('line').textContent=this.text.slice(0,Math.floor(this.n))}
  const e=c.length>6?c.slice(6):c,p=i=>lerp(c[i],e[i],q),h=(s.hand??1)*.018,T=this.T;let sh=s.shake?s.shake*(1-k):0;
  camera.position.set(o[0]+p(0)+Math.sin(T*.9)*h+rnd(sh,-sh),p(1)+Math.sin(T*1.3+1)*h+rnd(sh,-sh),o[1]+p(2));camera.lookAt(o[0]+p(3)+Math.sin(T*.7+2)*h,p(4)+Math.sin(T*1.1)*h,o[1]+p(5));
  const f=(s.f||44)*Math.PI/360,v=innerWidth/innerHeight;const fv=2*Math.atan(Math.tan(f)*(v<1?1/Math.max(v,.55)*.96:1))*180/Math.PI;if(Math.abs(camera.fov-fv)>.01){camera.fov=fv;const y=innerHeight*.06;camera.setViewOffset(innerWidth,innerHeight,0,y,innerWidth,innerHeight);camera.updateProjectionMatrix()}
  s.act?.(q,dt,this.t);if(s.cue)while(this.fired<s.cue.length&&this.t>=s.cue[this.fired][0])s.cue[this.fired++][1]();
  Hero.update(dt);Girl.update(dt);for(const p of this.props){p.m.anim(p.e,dt,p.v);if(p.v){p.m.g.position.x+=Math.sin(p.m.g.rotation.y)*p.v*dt;p.m.g.position.z+=Math.cos(p.m.g.rotation.y)*p.v*dt}}
  if((s.fade==='out'||s.fade==='io')&&!this.out&&this.t>this.d-.8){this.out=true;this.black(0,1,.75)}
  if(this.t>=this.d&&!s.choice){this.out=false;this.next()}}};
const Hero=new Actor(false),Girl=new Actor(true);
