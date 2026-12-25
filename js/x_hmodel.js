// Герой: человечнее пропорции, живые полы плаща, естественный шаг, разворот бёдер при стрейфе,
// перенос веса, прыжок и приземление, отдача и перезарядка всем телом. Только код, чужих моделей нет.
(()=>{
const HEAD=.86,wrap=x=>Math.atan2(Math.sin(x),Math.cos(x)),ease=(x,to,dt,r)=>x+(to-x)*Math.min(1,dt*r);

// ---------- полы плаща ----------
// у тела героя были жёсткие прямые полы: убираем их из модели и вешаем свои, которые качаются
const cuts=new WeakMap(),done=new WeakSet();
function cut(g){let q=cuts.get(g);if(q)return q;
 const p=g.attributes.position.array,keep=[];for(let t=0;t<p.length/9;t++){const o=t*9,y=Math.min(p[o+1],p[o+4],p[o+7]),z=Math.max(p[o+2],p[o+5],p[o+8]);if(!(y<-.09&&z<-.07))keep.push(t)}
 q=new THREE.BufferGeometry();for(const n of['position','normal','color']){const s=g.attributes[n].array,d=new s.constructor(keep.length*9);keep.forEach((t,i)=>d.set(s.subarray(t*9,t*9+9),i*9));q.setAttribute(n,new THREE.BufferAttribute(d,3))}
 q.computeBoundingSphere();cuts.set(g,q);done.add(q);return q}
// цвет куртки берём с самого тела, чтобы плащ совпадал с обликом
const tint=g=>{const p=g.attributes.position.array,c=g.attributes.color.array;let r=0,gg=0,b=0,n=0;for(let i=0;i<p.length;i+=3)if(p[i+1]>.12&&p[i+1]<.36){r+=c[i];gg+=c[i+1];b+=c[i+2];n++}return n?[r/n,gg/n,b/n]:[.03,.035,.045]};

const ROWS=7,COLS=4,LEN=.62;
function makeCoat(h,sm){const mat=sm.clone();mat.side=THREE.DoubleSide;mat.onBeforeCompile=sm.onBeforeCompile;
 const panels=[-1,1].map(side=>{const n=(ROWS-1)*(COLS-1)*6,g=new THREE.BufferGeometry();
  for(const a of['position','normal','color'])g.setAttribute(a,new THREE.BufferAttribute(new Float32Array(n*3),3).setUsage(THREE.DynamicDrawUsage));
  const m=new THREE.Mesh(g,mat);m.frustumCulled=false;m.userData.keep=m.userData.noflash=true;h.t.add(m);
  return{side,m,g,pts:Array.from({length:ROWS*COLS},()=>new V3)}});
 return{panels,th:new Float32Array(ROWS),v:new Float32Array(ROWS),t:0}}
function paint(c,rgb){for(const q of c.panels){const col=q.g.attributes.color.array;let k=0;
  const put=(i,j)=>{const s=(.92-.34*i/(ROWS-1))*(j===0||j===COLS-1?.8:1);col[k++]=rgb[0]*s;col[k++]=rgb[1]*s;col[k++]=rgb[2]*s};
  for(let i=0;i<ROWS-1;i++)for(let j=0;j<COLS-1;j++){put(i,j);put(i+1,j);put(i,j+1);put(i,j+1);put(i+1,j);put(i+1,j+1)}
  q.g.attributes.color.needsUpdate=true}}
const e1=new V3,e2=new V3,nn=new V3;
function moveCoat(h,c,dt,m){c.t+=dt;dt=Math.min(dt,.033);
 // насколько назад ушла нога — полы не должны в ней тонуть
 const legBack=Math.max(0,h.legs[0].rotation.x,h.legs[1].rotation.x),lean=h.t.rotation.x+h.b.rotation.x;
 const trail=.07+clamp(m.fw*.15,-.04,.85)+clamp(-m.vy*.09,-.1,1.1)+Math.abs(m.turn)*.02;
 for(let i=1;i<ROWS;i++){const u=i/(ROWS-1),to=trail*(.55+.6*u)+Math.sin(c.t*10-i*1.1)*.09*u*clamp(Math.abs(m.fw)/4+Math.abs(m.vy)/6,0,1)+Math.sin(c.t*1.7-i)*.02*u;
  c.v[i]+=((to-c.th[i])*(90-50*u)-c.v[i]*9)*dt;c.th[i]=clamp(c.th[i]+c.v[i]*dt,-.3,1.5)}
 const sway=c.sw||(c.sw=[0,0]),want=clamp(-m.side*.09-m.turn*.07,-.55,.55);sway[1]+=((want-sway[0])*55-sway[1]*7)*dt;sway[0]+=sway[1]*dt;
 const seg=LEN/(ROWS-1);
 for(const q of c.panels){const P=q.pts,s=q.side;let y=.015,z=-.19,x=0;
  for(let i=0;i<ROWS;i++){const u=i/(ROWS-1);
   if(i){let th=c.th[i];if(i<6)th=Math.max(th,legBack*(.95-.05*i)+.12);const a=th-lean,ph=sway[0]*u;y-=Math.cos(a)*Math.cos(ph)*seg;z-=Math.sin(a)*seg;x+=Math.sin(ph)*seg}
   for(let j=0;j<COLS;j++){const w=j/(COLS-1),inner=.012+u*u*.045,outer=.19+u*.085,px=x+s*(inner+(outer-inner)*w),rag=i===ROWS-1?[.0,.075,.01,.055][j]:0,flare=(w*w)*.06*(1-u*.4);
    P[i*COLS+j].set(px,y+rag,Math.max(-.95,z)+flare-(j&1?.028*(.3+u):0)+Math.sin(c.t*7+j*2+s)*.008*u)}}
  const pos_=q.g.attributes.position.array,nor=q.g.attributes.normal.array;let k=0;
  const tri=(a,b,d)=>{e1.subVectors(b,a);e2.subVectors(d,a);nn.crossVectors(e1,e2).normalize();const flip=nn.z>0;if(flip)nn.negate();for(const p of flip?[a,d,b]:[a,b,d]){pos_[k]=p.x;pos_[k+1]=p.y;pos_[k+2]=p.z;nor[k]=nn.x;nor[k+1]=nn.y;nor[k+2]=nn.z;k+=3}};
  for(let i=0;i<ROWS-1;i++)for(let j=0;j<COLS-1;j++){const a=P[i*COLS+j],b=P[(i+1)*COLS+j],d=P[i*COLS+j+1],f=P[(i+1)*COLS+j+1];tri(a,b,d);tri(d,b,f)}
  q.g.attributes.position.needsUpdate=q.g.attributes.normal.needsUpdate=true}}
function coat(h,dt,m){const body=h.t.children.find(x=>x.userData.bl);if(!body)return;
 if(!done.has(body.geometry)){const g=body.geometry,c=h.coat||(h.coat=makeCoat(h,body.material));paint(c,tint(g));body.geometry=cut(g)}
 if(!h.coat)return;
 // старые плоские ленты из draw.js заменены этими полами
 for(const q of window.DRAWN?.tails||[])q.g.parent?.remove(q.g);moveCoat(h,h.coat,dt,m)}

// ---------- движения ----------
// бег: здесь руки и корпус, ноги считает слой походки (x_anim.js)
const ONE={pistol:1,knife:1};
const prev=heroAnim;heroAnim=function(h,dt,sp,aiming,s=S){
 const q=h.hm||(h.hm={w:0,l:[0,0],k:[0,0],yaw:0,y:0,sq:0,fall:0,kick:[0,0],rc:0,face:s.face||0,t:0,air:false});
 h.b.rotation.y=0;
 prev(h,dt,sp,aiming,s);
 h.head.scale.setScalar(HEAD);
 if(!dt)return;
 q.t+=dt;const f=s.face||0,vx=s.vx||0,vz=s.vz||0,fw=vx*Math.sin(f)+vz*Math.cos(f),side=vx*Math.cos(f)-vz*Math.sin(f),turn=clamp(wrap(f-q.face)/dt,-9,9);q.face=f;
 const me=h===hero,air=s.ground===false,vy=air?(me?vel.y:s.vy||0):0;
 const cloth=()=>{if(me)coat(h,dt,{fw,side,turn,vy:s.fin?0:vy})};
 if(s.fin){q.w=0;q.kick[0]=q.kick[1]=0;cloth();return}
 const busy=s.ride||s.punch||s.dash||s.act&&s.act.n==='cast'||me&&(S.castT>0||S.clash||S.dead),melee=WPN[s.w||'pistol'].melee,swing=s.swing>0&&s.swingD;
 // приземление: чем выше падал, тем глубже присед
 if(air)q.fall=Math.min(q.fall,vy);else if(q.air){q.sq=clamp(-q.fall/8,.25,1);q.fall=0}q.air=air;q.sq=Math.max(0,q.sq-dt*3.2);const sq=Math.sin(Math.min(1,q.sq)*1.57);
 q.w=ease(q.w,busy?0:1,dt,busy?30:9);const w=q.w*(swing?0:1);
 const moving=sp>.5&&!air,run=clamp(sp/4,0,1.15);
 // ноги смотрят туда, куда идём, а корпус с оружием — вперёд
 let yaw=0,back=1;if(moving){back=fw<-.6?-1:1;yaw=clamp(Math.atan2(side*back,Math.abs(fw)+.001),-1.15,1.15)*clamp(sp/1.5,0,1)}else if(!air&&aiming&&!melee)yaw=-.28;
 q.yaw=ease(q.yaw,busy?0:yaw,dt,11);
 const ph=h.ph,br=Math.sin(q.t*.62),lt=[0,0],kt=[0,0],th=[0,0];
 q.r=ease(q.r||0,moving&&back>0&&!busy&&!swing?clamp((sp-2.6)/2,0,1):0,dt,9);const R=q.r;
 for(let i=0;i<2;i++){const p=ph+i*Math.PI,c=Math.cos(p),sn=Math.sin(p);
  if(air){const up=clamp(vy/4+.5,0,1);lt[i]=i?lerp(-.55,-1.15,up):lerp(-.08,.22,up);kt[i]=i?lerp(.75,1.6,up):lerp(.3,.6,up)}
  else if(moving){const amp=(.34+.42*run)*(back<0?.72:1);
   // опора почти прямая, перенос — колено высоко сгибается вперёд
   lt[i]=-sn*amp-.06*run-Math.max(0,c)*.16*run;kt[i]=.07+Math.pow(Math.max(0,c),1.5)*(.55+.95*run)+Math.max(0,-c)*Math.max(0,sn)*.3}
  else{const lean=(i?1:-1)*br;lt[i]=(i?-.1:.06)-Math.max(0,lean)*.07;kt[i]=.1+Math.max(0,lean)*.17;if(aiming&&!melee){lt[i]=i?-.34:.2;kt[i]=i?.34:.2}}
  if(R>0)th[i]=.22+.72*Math.cos(6.2832*((((ph-Math.PI/2)/6.2832+i*.5)%1+1)%1-.84));
  lt[i]-=sq*.62;kt[i]+=sq*1.25}
 let reach=0;
 h.legs.forEach((l,i)=>{const k=l.userData.k,ft=l.userData.f;
  q.l[i]=ease(q.l[i],lt[i],dt,moving?26:14);q.k[i]=ease(q.k[i],kt[i],dt,moving?26:14);
  l.rotation.x=lerp(l.rotation.x,q.l[i],w);k.rotation.x=lerp(k.rotation.x,q.k[i],w);
  const a_=l.rotation.x,b_=k.rotation.x,p=ph+i*Math.PI;
  // стопа: пятка встречает пол, носок отталкивается
  if(w>.01)ft.rotation.x=lerp(ft.rotation.x,air?.3-(a_+b_)*.2:moving?-(a_+b_)*.95+Math.max(0,-Math.sin(p))*.4*run*(Math.cos(p)<.3?1:0):-(a_+b_),w);
  reach=Math.max(reach,.43*Math.cos(a_)+.42*Math.cos(a_+b_))});
 // таз на высоте опорной ноги — стопы не висят и не уходят в пол
 if(!air&&w>.01)h.b.position.y=lerp(h.b.position.y,reach-.85+(moving?Math.abs(Math.sin(ph*2))*.022*run:0),w);
 const tw=moving?Math.sin(ph)*.11*run:0,drop=moving?Math.cos(ph)*.045*run:0,hip=(q.yaw+tw)*q.w;
 h.b.rotation.y=hip;h.t.rotation.y-=hip;h.b.rotation.z+=drop*q.w;h.t.rotation.z-=drop*q.w*1.4;
 if(!moving&&!air&&!busy){const k=br*(aiming?.35:1);h.b.position.x+=k*.022;h.b.rotation.z+=k*.022;h.t.rotation.z-=k*.035;h.head.rotation.z+=k*.02}
 if(R>.01){const aim=aiming&&!melee,k=R*w,c=Math.sin(ph-Math.PI/2+1.1);
  h.t.rotation.x=lerp(h.t.rotation.x,aim?.08:.16,k);h.head.rotation.x=lerp(h.head.rotation.x,aim?-.05:-.12,k);h.t.rotation.y+=c*.09*k*(aim?.3:1);h.head.rotation.y-=c*.08*k*(aim?.3:1);
  const wn=s.w||'pistol';if(!aim&&!s.act&&!(s.reloadT>0)&&ONE[wn]){
   const bob=Math.sin(2*ph)*.018,sway=Math.sin(ph)*.025,knife=wn==='knife';
   for(let i=0;i<2;i++){const H=h.arm[i].h.position,sd=i?1:-1,free=knife&&i,tx=lerp(H.x,free?.27:sd*.1+sway,k),ty=lerp(H.y,(free?.24:.27-i*.03)+bob,k),tz=lerp(H.z,free?.1+Math.sin(ph)*.14:.25-i*.02,k);
    if(!i){h.wp.position.x+=tx-H.x;h.wp.position.y+=ty-H.y;h.wp.position.z+=tz-H.z;h.wp.rotation.x+=.28*k;h.wp.rotation.y+=.3*k}
    ik(h.arm[i],tx,ty,tz,sd)}}}
 h.t.rotation.x+=sq*.28+(air?clamp(-vy*.025,-.1,.18):0);h.head.rotation.x-=sq*.15;
 // отдача уходит в плечо и колени
 const rc=s.recoil||0;if(rc>q.rc+.3)q.kick[1]-=(s.w==='shotgun'?3.4:s.w==='rifle'?1.3:2.1);q.rc=rc;
 const d=Math.min(dt,.033);q.kick[1]+=((0-q.kick[0])*210-q.kick[1]*15)*d;q.kick[0]+=q.kick[1]*d;
 h.t.rotation.y+=q.kick[0]*.8;h.t.rotation.z+=q.kick[0]*.25;h.head.rotation.y-=q.kick[0]*.8;
 // перезарядка: взгляд на оружие, корпус чуть развёрнут
 if(s.reloadT>0&&!melee){const p=clamp(1-s.reloadT/WPN[s.w||'pistol'].re,0,1),k=Math.sin(p*Math.PI);h.head.rotation.x+=.42*k;h.head.rotation.y+=.22*k;h.t.rotation.y-=.2*k;h.t.rotation.x+=.1*k}
 // удар: бёдра ведут, плечи догоняют
 if(swing&&!busy){const p=1-s.swing/s.swingD,dir=(s.comboN||0)%3===1?-1:1,wind=Math.sin(clamp(p/.3,0,1)*Math.PI),go=Math.sin(clamp((p-.18)/.6,0,1)*Math.PI);
  h.b.rotation.y+=dir*(-.22*wind+.36*go);h.t.rotation.y+=dir*(-.1*wind+.06*go);h.head.rotation.y-=dir*(-.25*wind+.3*go)}
 // нож: свободная рука машет в такт бегу
 if(R<.3&&moving&&s.w==='knife'&&!swing&&!s.act&&!busy&&!(s.reloadT>0))ik(h.arm[1],.34,.14+Math.max(0,Math.sin(ph))*.12,.05+Math.sin(ph)*.24*run,1);
 cloth()};

const clear=resetCombat;resetCombat=function(){clear();const h=hero,q=h.hm;if(q){q.w=q.yaw=q.sq=q.fall=q.r=0;q.air=false}h.b.rotation.y=0;if(h.coat){h.coat.th.fill(0);h.coat.v.fill(0);h.coat.sw=null}};
})();
