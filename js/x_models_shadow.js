// Теневые звери: сплошные гладкие тела с «чернильным» материалом и фиолетовой кромкой вместо наборов шаров.
// Только внешность: те же кости и шарниры, что анимируют shadows.js и tamer.js.
(()=>{
const F=window.FOEMODELS,SH=window.SHADOWS;if(!F||!SH||window.BL_OFF)return;
const WOLF=window.ZFOES.cre.wolf,TROLL=window.ZFOES.hum.troll,V=THREE.Vector3;
const inkM=new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}',
 fragmentShader:'varying vec3 n,v;void main(){vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);float k=1.-abs(dot(N,normalize(v)));float l=max(dot(N,vec3(-.4,.7,.6)),0.);gl_FragColor=vec4(vec3(.045,.03,.09)+vec3(.1,.075,.19)*l+vec3(.46,.3,1.)*pow(k,2.4),1.);}'});
const flat=(c,o={})=>new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide,...o});
const boneM=flat(0xd8ceff),markM=flat(0xa888ff,{fog:false}),dk=flat(0x05020c);
// прежние «шары и конусы» теней узнаём по цвету
const isInk=o=>{if(!o.isMesh||o.userData.foe||!o.material.color)return false;const h=o.material.color.getHex();return h===0x0c0818||h===0x1c1040||h===0xa888ff||h===0xd8ceff};
const drop=o=>{for(const c of o.children.filter(isInk))o.remove(c)};
const add=(par,g,m=inkM,x=0,y=0,z=0,sx=1,sy=sx,sz=sx,rx=0,ry=0,rz=0)=>{const q=new THREE.Mesh(g,m);q.userData.foe=true;q.position.set(x,y,z);q.scale.set(sx,sy,sz);q.rotation.set(rx,ry,rz);par.add(q);return q};
const ball=new THREE.SphereGeometry(1,12,9),cone=new THREE.ConeGeometry(1,1,7),hoof=new THREE.CylinderGeometry(.7,1,1,9),ring=new THREE.TorusGeometry(1,.14,5,16);
// гладкое тело по опорным точкам [x,y,z,rx,ry]
const lofts={};
function loft(key,pts,n=12){let g=lofts[key];if(g)return g;const P=[],I=[],t=new V(),a=new V(),b=new V(),up=new V(),N=pts.length;
 pts.forEach((p,i)=>{const q=pts[Math.min(N-1,i+1)],o=pts[Math.max(0,i-1)];t.set(q[0]-o[0],q[1]-o[1],q[2]-o[2]).normalize();up.set(0,Math.abs(t.y)>.85?0:1,Math.abs(t.y)>.85?1:0);a.crossVectors(up,t).normalize();b.crossVectors(t,a);
  for(let k=0;k<n;k++){const an=k/n*6.2832,c=Math.cos(an)*p[3],s=Math.sin(an)*(p[4]??p[3]);P.push(p[0]+a.x*c+b.x*s,p[1]+a.y*c+b.y*s,p[2]+a.z*c+b.z*s)}});
 for(let i=0;i<N-1;i++)for(let k=0;k<n;k++){const q=i*n+k,r=i*n+(k+1)%n;I.push(q,r,q+n,r,r+n,q+n)}
 for(const[i,fl]of[[0,1],[N-1,0]]){const c=P.length/3;P.push(pts[i][0],pts[i][1],pts[i][2]);for(let k=0;k<n;k++){const q=i*n+k,r=i*n+(k+1)%n;fl?I.push(c,r,q):I.push(c,q,r)}}
 g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return lofts[key]=g}
// плоская деталь по контуру [x,y] (уши, перепонки, перья)
const flats={};
function plate(key,pts){let g=flats[key];if(g)return g;const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],p[1])));g=new THREE.ShapeGeometry(s);return flats[key]=g}
// контур: тёмная заливка и светящаяся кромка
const edged=(par,key,pts,x=0,y=0,z=0,rx=0,ry=0,rz=0,edge=true)=>{const q=add(par,plate(key,pts),inkM,x,y,z,1,1,1,rx,ry,rz);if(edge){let l=flats['L'+key];if(!l)l=flats['L'+key]=new THREE.BufferGeometry().setFromPoints(pts.concat([pts[0]]).map(p=>new V(p[0],p[1],0)));const L_=new THREE.Line(l,new THREE.LineBasicMaterial({color:0x8a68ff}));q.add(L_)}return q};
// глаза (уже есть у зверя) переставляем на морду
const eyeCols=[0xffffff,0xff2048,0x7a58ff,0xff1038];
function moveEyes(h,x,y,z,k=1){for(const c of h.children)if(c.isMesh&&!c.userData.foe&&c.material.color&&eyeCols.includes(c.material.color.getHex())&&c.position.x){const halo=c.material.transparent;c.position.set(Math.sign(c.position.x)*(x+(halo?.004:0)),y,z);c.scale.multiplyScalar(k)}}
const teeth=(par,pts,len,down)=>{for(const[x,y,z]of pts)for(const s of[-1,1])add(par,cone,boneM,s*x,y+(down?-len/2:len/2),z,len*.22,len,len*.22,down?Math.PI:0)};

// ---------- волк (и «крылатый волк», дикая тень) ----------
function wolfBody(g){const u=g.userData,{b,h,jaw,neck,legs,tail}=u,hipY=b.position.y,hipZ=Math.abs(legs[0].position.z),w=Math.abs(legs[0].position.x)/.82,P=WOLF.parts,p=WOLF.piv;
 const sx=w/.19,sz=hipZ/.54,sy=hipY/.95,leg=Math.min(sx,1.7),hk=Math.max(.95,w/.19);
 drop(b);drop(neck);drop(h);drop(jaw);
 const part=(par,n,kx,ky,kz)=>add(par,F.geo(P[n]),inkM,0,0,0,kx,ky,kz);
 part(b,'body',sx,sy,sz).position.z=.2*sz;part(neck,'neck',sx,sy,sz).position.set(0,.02,.06);
 part(h,'head',hk,hk,hk).position.set(0,-.03,-.07);part(jaw,'jaw',hk,hk,hk).position.set(0,-.01,-.09);
 legs.forEach((l,i)=>{const n=['f0','f1','b0','b1'][i],k=l.userData.k,u0=p[n+'u'],k0=p[n+'k'];drop(l);drop(k);
  const ku=hipY*.48/Math.max(.2,u0[1]-k0[1]),kk=hipY*.5/k0[1],dx=(k0[0]-u0[0])*leg,dz=(k0[2]-u0[2])*ku*.55;
  k.position.set(dx,-(u0[1]-k0[1])*ku,dz);part(b,n+'u',sx,sy,sz).position.set((u0[0]-p.body[0])*sx,(u0[1]-p.body[1])*sy,(u0[2]-p.body[2])*sz+.2*sz);part(k,n+'k',leg,kk,Math.max(leg,kk*.8));
  // бедро и голень одним гладким куском поверх стыков — щелей нет
  const fr=i<2,r=w*.34;add(l,loft('wu'+i+w,[[0,.01,0,r*.35,r*.5],[dx*.12,-.06,dz*.12,r*.95,r*1.25],[dx*.5,k.position.y*.5,dz*.5+(fr?0:.02),r*.78,r*1.05],[dx,k.position.y,dz,r*.55]]));
  add(k,ball,inkM,0,0,0,r*.6);add(k,loft('wk'+i+w,[[0,0,0,r*.55],[0,-hipY*.24,fr?.0:-.03,r*.38],[0,-hipY*.44,.02,r*.34],[0,-hipY*.47,.09,r*.5,r*.3]]));});
 add(neck,ball,inkM,0,0,.02,w*.45);add(b,ball,inkM,0,0,-hipZ,w*.6);
 tail[0].visible=false;part(b,'tail',sx,sy,sz).position.set(0,.1,-hipZ-.1);
 moveEyes(h,.092*hk,.004*hk-.03,.085*hk-.07,.85);for(const c of h.children)if(c.isMesh&&c.material.transparent&&!c.userData.foe&&c.position.x)c.scale.multiplyScalar(.55);
 // шея до самой головы, где бы та ни стояла
 const q=h.position;add(neck,loft('wnk'+w+q.y+q.z,[[0,-.17,-.16,w*.62,w*.7],[0,-.07,.03,w*.68,w*.85],[0,q.y*.55,q.z*.7,w*.46,w*.6]]));}

// ---------- бык, олень: свои туловище, голова и ноги ----------
function legsOf(u,key,hipY,a,b_,c,d,foot){u.legs.forEach((l,i)=>{const k=l.userData.k,fr=i<2;drop(l);drop(k);k.position.set(0,-hipY*.46,0);
  add(l,loft(key+'u'+fr,[[0,.12,0,a*.9,a*1.2],[0,-.04,0,a,a*1.25],[0,-hipY*.24,fr?.02:-.04,(a+b_)/2,(a+b_)*.6],[0,-hipY*.46,0,b_]]));
  add(k,ball,inkM,0,0,0,b_*1.1);add(k,loft(key+'k'+fr,[[0,0,0,b_],[0,-hipY*.26,fr?.0:-.02,c],[0,-hipY*.44,.02,d]]));
  add(k,hoof,dk,0,-hipY*.49,.035,foot,hipY*.1,foot*1.2);add(k,ring,markM,0,-hipY*.44,.02,d*1.05,d*1.05,d*.5,Math.PI/2)})}
function bullBody(g){const u=g.userData,{b,h,jaw,neck,tail}=u,H=b.position.y;drop(b);drop(neck);drop(h);drop(jaw);
 add(b,loft('bullB',[[0,.06,-.9,.12,.14],[0,.1,-.74,.3,.34],[0,.04,-.4,.36,.36],[0,.02,0,.38,.42],[0,.16,.32,.52,.6],[0,.24,.58,.5,.6],[0,.14,.8,.32,.4]],16));
 for(let i=0;i<9;i++){const k=i/8;add(b,cone,i%3?inkM:markM,0,.54+Math.sin(k*3.14)*.3-k*.04,.62-i*.15,.035,.22-k*.08,.05,-.5)}
 add(neck,loft('bullN',[[0,-.02,-.16,.34,.42],[0,.04,.1,.28,.34],[0,.13,.28,.2,.23]],14));
 add(h,loft('bullH',[[0,.03,-.14,.15,.16],[0,.05,.04,.23,.2],[0,-.02,.22,.18,.17],[0,-.12,.36,.13,.12],[0,-.17,.48,.17,.12],[0,-.18,.54,.12,.08]],14));
 for(const s of[-1,1]){add(h,ball,dk,s*.07,-.16,.56,.038,.026,.02);edged(h,'bullE'+s,[[0,.05],[s*.24,.02],[s*.3,-.06],[s*.1,-.08],[0,-.05]],s*.18,.04,-.04,-.3,0,0);add(h,ball,inkM,s*.19,.09,.14,.075,.05,.11)}
 add(h,ring,boneM,0,-.25,.55,.075,.085,.07);moveEyes(h,.205,.055,.19);
 add(jaw,loft('bullJ',[[0,.04,-.08,.13,.1],[0,-.02,.14,.11,.07],[0,-.04,.32,.1,.05]]));teeth(jaw,[[.06,0,.28]],.05);
 legsOf(u,'bull',H,.2,.1,.075,.08,.11);tail[0].visible=false;add(b,loft('bullT',[[0,.22,-.86,.05],[0,.06,-1.04,.03],[0,-.34,-1.1,.022],[0,-.48,-1.1,.075,.075],[0,-.66,-1.08,.01]],8))}
function deerBody(g){const u=g.userData,{b,h,jaw,neck,tail}=u,H=b.position.y;drop(b);drop(neck);drop(h);drop(jaw);
 add(b,loft('deerB',[[0,.08,-.62,.08,.1],[0,.09,-.45,.19,.22],[0,.02,-.15,.16,.18],[0,.02,.15,.17,.21],[0,.07,.36,.21,.28],[0,.12,.54,.11,.17]],14));
 add(neck,loft('deerN',[[0,-.32,-.16,.13,.19],[0,-.12,0,.085,.12],[0,.06,.13,.068,.085],[0,.16,.25,.065,.07]]));
 add(h,loft('deerH',[[0,.01,-.1,.06,.065],[0,.025,.02,.1,.095],[0,-.01,.14,.075,.075],[0,-.05,.27,.045,.05],[0,-.072,.37,.042,.042],[0,-.075,.41,.025,.025]]));add(h,ball,dk,0,-.062,.415,.035,.028,.018);
 for(const s of[-1,1])edged(h,'deerE'+s,[[0,0],[s*.1,.05],[s*.25,.2],[s*.22,.08],[s*.09,-.05]],s*.07,.06,-.05,-.2,s*.35,0);
 moveEyes(h,.092,.035,.07,1.1);add(jaw,loft('deerJ',[[0,.02,-.03,.055,.04],[0,-.01,.14,.035,.025],[0,-.01,.27,.028,.016]]));
 legsOf(u,'deer',H,.1,.045,.028,.032,.042);tail[0].visible=false;add(b,loft('deerT',[[0,.16,-.6,.05],[0,.24,-.72,.07,.045],[0,.34,-.78,.012]],8));add(b,ball,markM,0,.12,-.63,.07,.1,.03);
 for(let i=0;i<10;i++)add(b,ball,markM,(i%2?1:-1)*(.165+(i%3)*.012),.1-(i%3)*.04,.32-i*.085,.012,.022,.022)}

// ---------- слон ----------
function elephantBody(g){const u=g.userData,{b,h,jaw,neck,tail,ears,trunk}=u,H=b.position.y;drop(b);drop(neck);drop(h);drop(jaw);
 add(b,loft('elB',[[0,.02,-1.5,.2,.3],[0,.12,-1.3,.66,.72],[0,.14,-.8,.93,.93],[0,.04,-.1,.98,.92],[0,.22,.6,1.02,1.04],[0,.3,1.05,.78,.86],[0,.3,1.34,.34,.45]],18));
 for(let i=0;i<8;i++)add(b,cone,i%2?inkM:markM,0,1.14+Math.sin(i/7*3.14)*.12,.8-i*.28,.05,.24,.08,-.5);
 add(neck,loft('elN',[[0,-.05,-.3,.6,.66],[0,.08,.05,.52,.58],[0,.14,.3,.42,.48]],16));
 add(h,loft('elH',[[0,.08,-.2,.4,.45],[0,.16,.08,.54,.62],[0,.12,.38,.46,.58],[0,-.05,.6,.3,.42],[0,-.18,.74,.23,.26]],18));
 for(const s of[-1,1]){add(h,ball,inkM,s*.22,.58,.16,.27,.24,.28);add(h,ball,dk,s*.4,.1,.57,.1,.06,.05);add(h,ball,inkM,s*.4,.19,.54,.13,.055,.1,0,0,s*.3);add(h,ball,inkM,s*.27,-.34,.56,.16,.2,.17)}
 moveEyes(h,.42,.11,.62,1.1);add(h,ball,markM,0,.5,.56,.07,.1,.03);
 add(jaw,loft('elJ',[[0,.05,-.2,.28,.2],[0,-.08,.1,.22,.13],[0,-.14,.34,.08,.06]]));
 ears.forEach((e,i)=>{const s=i?1:-1;drop(e);edged(e,'elE'+i,[[0,.42],[.45,.85],[1.05,.9],[1.42,.5],[1.4,.02],[1.22,-.12],[1.3,-.34],[1.05,-.66],[.82,-.56],[.72,-.82],[.38,-.86],[.1,-.5],[0,-.2]].map(q=>[q[0]*s,q[1]]),-s*.22,0,0,0,-s*.32,0);
  for(const[x,y,a]of[[.55,.35,.55],[.62,-.05,1.45],[.45,-.42,2.3]])add(e,cone,markM,s*(x-.2),y,x*.34*.9,.014,.85,.014,0,-s*.32,-s*a)});
 // хобот: каждый сустав — кусок с перехватами, на стыках шары
 trunk.forEach((q,i)=>{drop(q);const r=.24*(1-i/trunk.length*.62),r2=.24*(1-(i+1)/trunk.length*.62);add(q,loft('elt'+i,[[0,.03,0,r*1.02],[0,-.08,0,r*.98],[0,-.16,0,r*.99],[0,-.24,0,(r+r2)*.47],[0,-.32,0,r2*1.02]],14));add(q,ring,markM,0,-.3,0,r2*.97,r2*.97,r2*.3,Math.PI/2)});
 add(trunk[trunk.length-1],ring,markM,0,-.34,0,.11,.11,.14,Math.PI/2);
 u.legs.forEach((l,i)=>{const k=l.userData.k,fr=i<2;drop(l);drop(k);k.position.set(0,-H*.46,0);
  add(l,loft('elu'+fr,[[0,.35,0,.34,.42],[0,.02,0,.42,.5],[0,-H*.25,fr?0:-.05,.3,.34],[0,-H*.46,0,.26]],14));add(k,ball,inkM,0,0,0,.27);
  add(k,loft('elk'+fr,[[0,0,0,.26],[0,-H*.2,0,.23],[0,-H*.42,0,.27,.29],[0,-H*.52,.01,.34,.36]],14));for(const x of[-.2,0,.2])add(k,ball,boneM,x,-H*.49,.34-Math.abs(x)*.4,.08,.09,.05)});
 tail[0].visible=false;add(b,loft('elT',[[0,.4,-1.44,.09],[0,.0,-1.66,.055],[0,-.6,-1.72,.035],[0,-.82,-1.72,.1,.06],[0,-1.05,-1.7,.01]],8))}

// ---------- колосс ----------
function giantBody(g){const u=g.userData,{b,h,jaw,arms}=u,sk=TROLL.sk,P=TROLL.parts,K=3.3;
 for(const o of[b,h,jaw,...arms,...arms.map(a=>a.userData.e)])drop(o);
 const at=(par,p,x,y,z,k=K)=>add(par,F.geo(P[p]),inkM,x,y,z,k,k,k),hy=.86*K;
 at(b,'hips',0,hy,0);at(b,'chest',0,hy+.06*K,0);
 for(const i of[0,1]){const s=i?1:-1;at(b,'l'+i,s*sk.hx*K,hy,0);at(b,'k'+i,s*sk.hx*K,hy-sk.lt*K,0);at(b,'f'+i,s*sk.hx*K,hy-(sk.lt+sk.ls)*K,0);
  const e=arms[i].userData.e;at(arms[i],'s'+i,0,0,0);add(arms[i],ball,inkM,0,0,0,.34);at(e,'e'+i,0,0,0);add(e,ball,inkM,0,0,0,.22);at(e,'h'+i,0,-sk.lf*K,0)}
 // голова выше плеч и крупнее, с пастью и короной рогов
 const HK=5.2,y=.66,z=.42;add(h,loft('gN',[[0,-.6,-.3,.62,.5],[0,.1,0,.48,.42],[0,y+.1,z-.3,.36,.34]],14));at(h,'head',0,y,z,HK);
 const eyeY=y+.62,eyeZ=z+.98;moveEyes(h,.23,eyeY,eyeZ,1.5);for(const s of[-1,1])add(h,ball,inkM,s*.24,eyeY+.14,eyeZ-.06,.24,.07,.12,0,0,s*.35);
 jaw.position.set(0,y+.08,z+.3);add(jaw,loft('gJ',[[0,.02,0,.36,.2],[0,-.2,.34,.34,.14],[0,-.22,.62,.2,.09]],14));teeth(jaw,[[.07,-.14,.74],[.19,-.12,.64],[.3,-.1,.46]],.2);teeth(h,[[.09,y+.12,z+.93],[.22,y+.14,z+.84]],.18,true);
 for(const c of h.children)if(c.isGroup){const s=Math.sign(c.position.x);c.position.set(s*.45,y+.95,z+.25)}
 for(let i=0;i<5;i++){const s=(i-2)*.2;add(h,cone,boneM,s,y+1.3-Math.abs(s)*.3,z+.3-Math.abs(s)*.3,.07,.5-Math.abs(i-2)*.1,.07,-.4,0,-s*.8)}}

// ---------- птицы и нетопыри ----------
function birdBody(g){const u=g.userData,s=u.aura[0]/1.2,small=s<.6;drop(g);
 const S_=(x,y,z)=>[x*s,y*s,z*s];
 add(g,loft('brd'+s,[[0,-.02,-.4,.04,.03],[0,0,-.2,.13,.12],[0,0,.06,.19,.18],[0,.06,.26,.13,.13],[0,.12,.38,.12,.12],[0,.12,.49,.08,.08]].map(p=>[...S_(p[0],p[1],p[2]),p[3]*s,p[4]*s])));
 add(g,loft('beak'+s,[[0,.13,.48,.052,.045],[0,.11,.62,.028,.026],[0,.05,.7,.004,.004]].map(p=>[...S_(p[0],p[1],p[2]),p[3]*s,p[4]*s]),8),boneM);
 moveEyes(g,.078*s,.16*s,.45*s);
 if(small)for(const k of[-1,1])edged(g,'bear'+k+s,[[0,0],[k*.05*s,.24*s],[k*.11*s,.02*s]],k*.02*s,.2*s,.36*s);
 else for(let i=0;i<3;i++)add(g,cone,markM,0,(.27-i*.02)*s,(.33-i*.11)*s,.02*s,.2*s,.035*s,-1.1-i*.15);
 u.wings.forEach((w,i)=>{const k=i?1:-1,tip=w.userData.tip;drop(w);drop(tip);
  const flat_=(par,key,pts,edge)=>edged(par,key+i+s,pts.map(p=>[k*p[0]*s,-p[1]*s]),0,.012*s,0,-Math.PI/2,0,0,edge);
  if(small){flat_(w,'bw',[[0,-.1],[.56,-.16],[.56,.16],[.44,.1],[.3,.28],[.16,.14],[0,.22]]);flat_(tip,'bt',[[0,-.16],[.3,-.2],[.72,-.02],[.46,.02],[.42,.26],[.24,.08],[.14,.24],[0,.16]]);for(const[x,z]of[[.7,.0],[.42,.24],[.14,.22]])add(tip,cone,markM,k*x*s/2,.016*s,-z*s/2,.008*s,Math.hypot(x,z)*s,.008*s,-Math.PI/2,0,-k*Math.atan2(x,-z)+Math.PI)}
  else{flat_(w,'ww',[[0,-.12],[.3,-.17],[.56,-.13],[.56,.3],[.49,.46],[.45,.3],[.38,.42],[.33,.27],[.25,.38],[.19,.23],[.1,.3],[0,.18]]);
   flat_(tip,'wt',[[0,-.13],[.34,-.12],[.66,-.02],[.92,.1],[.64,.11],[.82,.27],[.52,.2],[.66,.42],[.4,.28],[.47,.54],[.24,.34],[.24,.56],[.08,.38],[0,.3]])}
  add(w,loft('arm'+i+s,[[0,.01*s,.08*s,.05*s],[k*.56*s,.01*s,.12*s,.03*s]],8));add(tip,loft('arm2'+i+s,[[0,.01*s,.12*s,.03*s],[k*.5*s,.01*s,.02*s,.008*s]],8))});
 for(let i=-2;i<=2;i++)edged(g,'tl'+i+s,[[-.035*s,0],[.035*s,0],[.05*s,-(.5-Math.abs(i)*.06)*s],[0,-(.6-Math.abs(i)*.06)*s],[-.05*s,-(.5-Math.abs(i)*.06)*s]],i*.05*s,(-.01-Math.abs(i)*.006)*s,-.3*s,Math.PI/2,0,i*.17);
 for(const x of[-1,1]){add(g,cone,boneM,x*.08*s,-.2*s,.02*s,.018*s,.13*s,.018*s,2.7);add(g,cone,boneM,x*.11*s,-.2*s,-.03*s,.018*s,.12*s,.018*s,-2.6)}}

// ---------- жаба ----------
const wart=(()=>{const g=new THREE.IcosahedronGeometry(1,3),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+(y>-.2?Math.max(0,F.noise(x*6+9,y*6,z*6)-.55)*.42:0);p.setXYZ(i,x*k,y*k,z*k)}
  g.computeVertexNormals();return g})();
function toadBody(g){const u=g.userData,{b,sac}=u,lids=b.children.filter(c=>c.isMesh&&Math.abs(c.position.y-.7)<.15&&Math.abs(c.scale.y-.08)<.01);
 for(const c of b.children.filter(isInk))if(c!==sac&&!lids.includes(c))b.remove(c);
 for(const c of[sac,...lids]){c.material=inkM;c.userData.foe=true;for(const r of[...c.children])c.remove(r)}
 add(b,wart,inkM,0,-.02,-.08,.72,.52,.7);add(b,wart,inkM,0,.14,.36,.6,.32,.46);
 add(b,loft('toadM',[[-.54,.04,.46,.012],[-.34,.07,.76,.03],[0,.09,.86,.038],[.34,.07,.76,.03],[.54,.04,.46,.012]],7),flat(0xff2048,{fog:false}));
 for(const k of[-1,1]){add(b,ball,inkM,k*.36,.5,.42,.2,.19,.19);add(b,ball,dk,k*.36,.55,.625,.02,.085,.015);add(b,ball,inkM,k*.14,.4,.72,.04,.03,.04);
  add(b,loft('thi'+k,[[k*.5,-.1,-.3,.2,.2],[k*.84,-.14,-.1,.18,.2],[k*.94,-.24,.1,.11,.11]]));add(b,loft('shn'+k,[[k*.94,-.24,.1,.11],[k*.8,-.44,-.2,.08],[k*.86,-.48,.06,.06]]));
  add(b,loft('arm'+k,[[k*.42,-.1,.42,.14],[k*.58,-.3,.5,.1],[k*.5,-.5,.66,.06]]));
  for(const[x,z,key]of[[k*.86,.08,'b'],[k*.5,.68,'f']]){edged(b,'web'+key+k,[[0,0],[-.2,.26],[-.07,.19],[0,.33],[.07,.19],[.2,.26]].map(q=>[q[0],q[1]]),x,-.52,z,Math.PI/2,0,0);for(const a of[-.62,0,.62])add(b,cone,inkM,x+Math.sin(a)*.17,-.51,z+Math.cos(a)*.17,.028,.32,.028,Math.PI/2,0,-a)}}
 for(let i=0;i<7;i++)add(b,cone,markM,0,.5-i*i*.012,.1-i*.13,.035,.14,.05,-.35-i*.12)}

// ---------- змей: сплошное тело по звеньям ----------
function serpentBody(g){const u=g.userData,{seg,h,jaw}=u,N=seg.length,n=12,P=new Float32Array((N+2)*n*3),I=[];
 for(const s of seg){drop(s)}drop(h);drop(jaw);
 for(let i=0;i<=N;i++)for(let k=0;k<n;k++){const q=i*n+k,r=i*n+(k+1)%n;I.push(q,r,q+n,r,r+n,q+n)}
 const geo_=new THREE.BufferGeometry();geo_.setAttribute('position',new THREE.BufferAttribute(P,3).setUsage(THREE.DynamicDrawUsage));geo_.setIndex(I);
 // звено 0 — у земли, последнее — под головой
 const t=new V(),a=new V(),c=new V(),up=new V(),pt=j=>j>N?h.position:seg[Math.max(0,j-1)].position;
 const fit=()=>{for(let j=0;j<N+2;j++){const p=pt(j);t.subVectors(pt(Math.min(N+1,j+1)),pt(Math.max(1,j-1)));if(t.lengthSq()<1e-6)t.set(0,1,0);t.normalize();up.set(0,Math.abs(t.y)>.85?0:1,Math.abs(t.y)>.85?1:0);a.crossVectors(up,t).normalize();c.crossVectors(t,a);
   const i=j-1,r=i<0?.1:i>=N?.17:.36-i*.0085+(i%2)*.012;for(let k=0;k<n;k++){const an=k/n*6.2832,x=Math.cos(an)*r,y=Math.sin(an)*r*.95,o=(j*n+k)*3;P[o]=p.x+a.x*x+c.x*y;P[o+1]=p.y+a.y*x+c.y*y-(j?0:.25);P[o+2]=p.z+a.z*x+c.z*y}}
  geo_.attributes.position.needsUpdate=true;geo_.computeVertexNormals()};
 fit();const body=add(g,geo_);body.frustumCulled=false;body.onBeforeRender=fit;
 seg.forEach((s,i)=>{if(i<N-1){add(s,cone,i%3?inkM:markM,0,0,-(.36-i*.008)*1.12,(.36-i*.008)*.2,(.36-i*.008)*.75,(.36-i*.008)*.09,-Math.PI/2);add(s,ring,markM,0,0,0,(.36-i*.0095)*.93,(.36-i*.0095)*.88,.07,0)}});
 add(h,loft('spH',[[0,.04,-.34,.24,.2],[0,.1,-.08,.46,.24],[0,.09,.18,.38,.23],[0,.06,.46,.2,.14],[0,.02,.72,.1,.07],[0,.0,.76,.03,.02]],14));
 for(const k of[-1,1]){edged(h,'hood'+k,[[0,.3],[k*.3,.42],[k*.72,.1],[k*.52,0],[k*.66,-.22],[k*.32,-.3],[0,-.34]],k*.2,.0,-.3,.25,-k*.4,0);add(h,cone,boneM,k*.19,-.14,.6,.045,.38,.045,Math.PI-.12);add(h,cone,boneM,k*.27,.34,-.08,.07,.55,.07,-1,0,-k*.35);add(h,ball,inkM,k*.25,.28,.34,.14,.07,.2,0,0,k*.3);add(jaw,cone,boneM,k*.15,.03,.6,.03,.2,.03)}
 moveEyes(h,.27,.19,.43);teeth(h,[[.1,-.06,.66],[.24,-.1,.44]],.12,true);
 add(jaw,loft('spJ',[[0,-.02,-.14,.24,.12],[0,-.08,.2,.3,.1],[0,-.08,.5,.17,.07],[0,-.07,.7,.05,.03]],14));
 const tongue=flat(0xff2048,{fog:false});add(jaw,loft('spT',[[0,.0,.3,.035,.012],[0,-.01,.82,.02,.008]],6),tongue);for(const k of[-1,1])add(jaw,cone,tongue,k*.03,-.01,.9,.012,.2,.008,Math.PI/2,0,-k*.35)}

// ---------- заяц: одна запечённая сетка ----------
let rabbitG=null;
function rabbitBody(g){const b=g.userData.b;drop(b);
 if(!rabbitG){const t=new THREE.Group();add(t,loft('rbB',[[0,.16,-.24,.05,.06],[0,.19,-.15,.13,.15],[0,.17,.0,.09,.11],[0,.22,.09,.085,.1],[0,.3,.13,.06,.07]]));
  add(t,loft('rbH',[[0,.31,.07,.05,.055],[0,.33,.14,.09,.085],[0,.3,.22,.058,.055],[0,.285,.27,.022,.02]]));
  for(const k of[-1,1]){add(t,loft('rbE'+k,[[k*.04,.39,.11,.024,.018],[k*.07,.5,.08,.04,.014],[k*.095,.62,.04,.03,.01],[k*.11,.7,.0,.004,.004]],8));
   add(t,loft('rbL'+k,[[k*.09,.19,-.13,.075,.09],[k*.11,.08,-.08,.055,.07],[k*.11,.025,-.17,.03],[k*.11,.02,.03,.028,.02]],9));add(t,loft('rbF'+k,[[k*.05,.18,.1,.035],[k*.055,.05,.16,.022],[k*.058,.02,.22,.024,.015]],8))}
  add(t,ball,inkM,0,.2,-.28,.065);bake(t);rabbitG=t.children[0].geometry}
 add(b,rabbitG);for(const k of[-1,1])add(b,cone,markM,k*.082,.56,.075,.012,.2,.005,0,0,-k*.2)}

// ---------- кто есть кто ----------
function dressOne(g){const u=g.userData;if(u.wolf)return;
 let f;if(u.legs&&u.tail&&u.run)f=u.trunk?elephantBody:u.ring?deerBody:u.aura[0]===1.1&&u.aura[1]===1.6?bullBody:wolfBody;
 else if(u.core&&u.arms||u.arms&&u.h&&u.jaw)f=giantBody;else if(u.wings&&u.flap)f=birdBody;else if(u.sac)f=toadBody;else if(u.seg)f=serpentBody;else if(u.b&&!u.h&&!u.legs&&!u.arms&&!u.wings)f=rabbitBody;
 if(!f)return;u.wolf=1;try{f(g)}catch(e){console.error('shadow',e.message)}}
function shadowDress(root){const list=[];root.traverse(o=>{if(o.userData&&!o.userData.wolf&&o.isGroup)list.push(o)});for(const o of list)dressOne(o)}
const fxPrev=fxTick;fxTick=function(dt){fxPrev(dt);for(const q of SH.live||[])if(q.g&&!q.g.userData.inked){q.g.userData.inked=1;shadowDress(q.g)}};
// дикая тень: одеваем сразу при создании, чтобы вспышка урона нашла новые сетки
// дикая тень не сплошной чёрный силуэт: свалявшаяся шерсть и проплешины (шум по поверхности, без развёртки)
const furM=new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:'varying vec3 n,v,q;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;q=position*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));gl_Position=projectionMatrix*p;}',
 fragmentShader:'varying vec3 n,v,q;float h(vec3 p){return fract(sin(dot(p,vec3(12.71,31.17,7.47)))*4375.85);}float s(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}void main(){vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);float k=1.-abs(dot(N,normalize(v)));float l=max(dot(N,vec3(-.4,.7,.6)),0.);float fur=s(q*vec3(48.,34.,13.))*.65+s(q*vec3(105.,80.,28.))*.35;float c=s(q*9.);vec3 col=vec3(.12,.09,.13)*(.15+1.9*fur)*(.5+c)*(.6+.8*l);col=mix(col,vec3(.3,.025,.07)*(.5+fur),smoothstep(.66,.74,s(q*6.5+3.)));col+=vec3(.46,.3,1.)*pow(k,2.6)*(.4+.9*fur);gl_FragColor=vec4(col,1.);}'});
if(KIND.wild){const make=KIND.wild.make;KIND.wild.make=function(){const m=make.apply(this,arguments);shadowDress(m.g);m.g.traverse(o=>{if(o.isMesh&&o.material===inkM)o.material=furM});return m}}
// портреты в книге теней рисуются отдельной сценой с фиолетовым фоном
const render=renderer.render.bind(renderer);renderer.render=function(sc,cam_){if(sc.background?.isColor&&sc.background.getHex()===0x5a48a8)shadowDress(sc);render(sc,cam_)};
F.shadowDress=shadowDress;F.inkM=inkM;
})();
