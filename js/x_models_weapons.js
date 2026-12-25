// Новые модели всего оружия в руках. Геометрия — x_models_weapons_data.js (Quaternius, CC0);
// арбалет, огнемёт и мелкие детали — здесь. Группы, slide/pump/mag и точки крепления прежние.
(()=>{
if(!window.WEAPON_DATA||!window.BL||window.WEAPONS_OFF)return;
const{geoFrom,toon}=BL,D=WEAPON_DATA;
const SM=hero.t.children.find(toon)?.material;if(!SM)return;
// металл оружия героя перекрашивается обликом «золотое» / «кровавое»
const WM=SM.clone();WM.onBeforeCompile=SM.onBeforeCompile;WM.customProgramCacheKey=SM.customProgramCacheKey;
const lit={},glowM=c=>lit[c]||(lit[c]=new THREE.MeshBasicMaterial({color:c,fog:false}));

const unit={b:new THREE.BoxGeometry(1,1,1),c:new THREE.CylinderGeometry(1,1,1,10),s:new THREE.IcosahedronGeometry(1,1),
 t:new THREE.TorusGeometry(1,.2,5,14),n:new THREE.ConeGeometry(1,1,8),o:new THREE.OctahedronGeometry(1,0)};
const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_p=new V3,_s=new V3,_c=new THREE.Color();
function join(list){let n=0;const src=list.map(([g,c,m])=>{let q=g.index?g.toNonIndexed():g.clone();if(m)q.applyMatrix4(m);n+=q.attributes.position.count;return[q,c]});
 const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3);let o=0;
 for(const[g,c]of src){const k=g.attributes.position.count;P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);
  if(c===null)C.set(g.attributes.color.array,o*3);else{_c.setHex(c);for(let i=0;i<k;i++){const s=1+.16*Math.max(0,N[(o+i)*3+1])-.14*(N[(o+i)*3+1]<-.3);C[(o+i)*3]=_c.r*s;C[(o+i)*3+1]=_c.g*s;C[(o+i)*3+2]=_c.b*s}}o+=k}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.computeBoundingSphere();return g}
const prim=(k,c,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0)=>[unit[k],c,new THREE.Matrix4().compose(_p.set(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz)),_s.set(sx,sy,sz))];
const b=(...a)=>prim('b',...a),
 // цилиндр вдоль ствола (ось z): радиус, длина
 tz=(c,x,y,z,r,l)=>prim('c',c,x,y,z,r,l,r,Math.PI/2),s=(c,x,y,z,sx,sy=sx,sz=sx)=>prim('s',c,x,y,z,sx,sy,sz);
const data=name=>{const i=D.info[name.split('_')[1]];return geoFrom(D.parts,name,i.c)};
const part=(w,p)=>D.parts['wp_'+w+'_'+p]?[data('wp_'+w+'_'+p),null,null]:null;

// ---------- рецепты: {body, slide, pump, mag, glow:[[цвет, детали]]} ----------
const STEEL=0x6a727c,DARK=0x23272e,BLK=0x121418,EDGE=0xdfe8f0,WOOD=0x6a4428,LEATHER=0x3a2416,BRASS=0xc09430;
const R={
 pistol:()=>{const mag=[b(STEEL,0,-.063,-.012,.034,.026,.07,-.2),b(BLK,0,-.08,-.015,.04,.012,.08,-.2)];
  return{body:[part('pistol','body'),b(DARK,0,.045,.14,.03,.018,.085)],slide:[part('pistol','slide'),b(BLK,0,.128,-.035,.028,.014,.012),b(BLK,0,.13,.215,.008,.018,.012)],mag,glow:[[0x60ff90,[b(0,0,.14,.215,.006,.006,.006)]]]}},
 rifle:()=>({body:[part('rifle','body'),b(0x5a0a12,0,.062,.27,.066,.07,.018),tz(BLK,0,.078,.755,.022,.05)],mag:[part('rifle','mag')],glow:[[0xff3040,[b(0,0,.162,-.01,.012,.012,.006)]]]}),
 shotgun:()=>{const p=[part('shotgun','body'),b(LEATHER,-.036,.045,-.14,.012,.05,.14)];for(let i=0;i<4;i++)p.push(tz(0x9a1a1a,-.043,.066,.03+i*.048,.014,.036),tz(BRASS,-.043,.066,.005+i*.048,.015,.014));
  return{body:p,pump:[part('shotgun','pump'),b(BLK,0,.012,.36,.05,.012,.018),b(BLK,0,.012,.44,.05,.012,.018)]}},
 knife:()=>({body:[part('knife','body')]}),
 katana:()=>{const p=[part('katana','body')];for(let i=0;i<5;i++)p.push(b(0x8a0c18,0,0,-.21+i*.056,.047,.05,.022,.7),b(BRASS,0,0,-.21+i*.056,.052,.014,.014,.7));
  p.push(tz(BRASS,0,0,-.262,.028,.022),b(BRASS,0,.004,.14,.022,.066,.03),b(0x9a1420,.0,-.1,-.29,.014,.14,.014,.2),s(0x9a1420,0,-.18,-.305,.022,.034,.022));return{body:p}},
 axe:()=>{const p=[part('axe','body')];for(let i=0;i<5;i++)p.push(tz(LEATHER,0,0,-.2+i*.042,.033,.022));p.push(tz(DARK,0,0,-.262,.04,.03),b(EDGE,0,.308,.64,.016,.012,.22),b(0x5a060c,.028,.19,.66,.006,.09,.06));return{body:p}},
 hammer:()=>{const p=[part('hammer','body')];for(let i=0;i<4;i++)p.push(tz(LEATHER,0,0,-.18+i*.05,.033,.028));
  return{body:p,glow:[[0x60d0ff,[-1,1].flatMap(k=>[prim('o',k*.092,.15,0,.62,.007,.038,.038),prim('o',k*.092,-.15,0,.62,.007,.038,.038)])]]}},
 scythe:()=>{const p=[part('scythe','body'),s(BRASS,0,0,-.45,.03),tz(0x8a0c18,0,0,-.02,.031,.06),tz(0x8a0c18,0,0,-.18,.031,.03)];
  return{body:p,glow:[[0xb060ff,[prim('o',0,0,.01,1.12,.035,.035,.055),b(0,0,-.06,1.08,.012,.09,.012,.5),b(0,0,-.19,1.0,.009,.11,.009,.95)]]]}},
 crossbow:()=>{const p=[b(WOOD,0,.02,.1,.05,.07,.46),b(0x54341c,0,-.015,-.2,.052,.11,.18,-.18),b(BLK,0,-.03,-.295,.06,.13,.022,-.18),b(WOOD,0,-.075,-.02,.04,.12,.055,-.35),
   b(DARK,0,.062,.17,.036,.014,.34),b(STEEL,0,.02,.35,.075,.09,.05),prim('t',STEEL,0,.02,.44,.05,.042,.05),tz(DARK,0,.135,.02,.022,.15),tz(STEEL,0,.135,-.06,.027,.025),tz(STEEL,0,.135,.1,.027,.025),b(DARK,0,.095,.02,.016,.05,.04),
   b(STEEL,0,-.035,.02,.008,.03,.06,.3),b(BRASS,.028,.02,.12,.006,.04,.14)];
  for(const k of[-1,1]){p.push(b(DARK,k*.095,.038,.335,.17,.028,.034,0,k*.28),b(STEEL,k*.24,.038,.27,.15,.02,.028,0,k*.55),s(BRASS,k*.3,.038,.228,.018),b(0xd8d0c0,k*.15,.062,.124,.005,.005,.365,0,k*.965))}
  p.push(tz(0x8a6a40,0,.076,.29,.007,.36),prim('n',EDGE,0,.076,.505,.014,.06,.014,Math.PI/2),b(0x9a1a1a,0,.092,.14,.004,.03,.05),b(0x9a1a1a,0,.076,.14,.03,.004,.05));
  for(let i=0;i<3;i++)p.push(tz(0x8a6a40,.05,-.01+i*.026,.06,.006,.26),prim('n',STEEL,.05,-.01+i*.026,.2,.01,.035,.01,Math.PI/2));
  return{body:p,glow:[[0x60d0ff,[s(0,0,.135,-.075,.014,.014,.006)]]]}},
 flamer:()=>{const p=[b(0x4a5238,0,.05,.07,.085,.12,.38),b(DARK,0,.118,.07,.05,.025,.3),b(DARK,0,-.05,-.015,.044,.12,.06,-.3),b(BLK,0,.025,-.19,.055,.095,.15),b(LEATHER,0,.02,-.27,.06,.11,.03),
   tz(STEEL,0,.074,.47,.03,.42),tz(DARK,0,.074,.7,.05,.1),tz(BRASS,0,.074,.755,.034,.02),tz(DARK,0,.035,.5,.012,.36),b(DARK,0,.005,.4,.035,.085,.05),
   tz(0x9a2a18,0,-.068,.2,.068,.3),s(0x9a2a18,0,-.068,.35,.068,.068,.035),s(0x9a2a18,0,-.068,.05,.068,.068,.035),tz(BRASS,0,-.068,.14,.071,.022),tz(BRASS,0,-.068,.27,.071,.022),
   b(0xd8a818,.069,-.068,.2,.004,.04,.05),prim('t',BRASS,0,.155,.02,.028,.028,.03,0,Math.PI/2),s(0xd8d8d0,0,.155,.02,.018,.018,.006),b(DARK,0,.13,.25,.02,.04,.02)];
  for(let i=0;i<5;i++)p.push(prim('t',DARK,0,.074,.5+i*.035,.036,.036,.028));p.push(b(DARK,0,-.02,.33,.02,.05,.03),b(BLK,.035,.09,-.02,.02,.02,.1));
  return{body:p,glow:[[0xff8a20,[s(0,0,.118,.78,.012,.02,.022)]],[0xffe0a0,[s(0,0,.116,.778,.006,.01,.012)]]]}}};

const cache={};
function make(k){if(cache[k])return cache[k];const r=R[k]?.();if(!r)return null;const out={};
 for(const p of['body','slide','pump','mag'])if(r[p])out[p]=join(r[p].filter(Boolean));
 out.glow=(r.glow||[]).map(([c,l])=>[glowM(c),join(l)]);return cache[k]=out}
const mesh=(par,g,m)=>{const q=new THREE.Mesh(g,m);q.userData.wp=1;par.add(q);return q};
function fill(g,k,mat){const w=make(k);if(!w)return;const u=g.userData,mag=u.mag;
 for(const o of[g,u.slide,u.pump]){if(!o)continue;for(const c of[...o.children])if(c.isMesh&&c!==mag)o.remove(c)}
 mesh(g,w.body,mat);
 if(w.slide&&u.slide)mesh(u.slide,w.slide,mat);else if(w.slide)mesh(g,w.slide,mat);
 if(w.pump&&u.pump)mesh(u.pump,w.pump,mat);else if(w.pump)mesh(g,w.pump,mat);
 if(mag&&w.mag){for(const c of[...mag.children])mag.remove(c);mag.geometry=w.mag;mag.material=mat;mag.position.set(0,0,0);mag.rotation.set(0,0,0);mag.scale.set(1,1,1)}
 else if(mag)mag.visible=false;
 for(const[m,q]of w.glow){const o=mesh(g,q,m);o.userData.noflash=true}}
const apply=(h,mat)=>{if(h?.models)for(const k in h.models)fill(h.models[k],k,mat)};
apply(hero,WM);
const mkHero=makeHero;makeHero=function(){const h=mkHero.apply(this,arguments);apply(h,SM);return h};
// отдельная модель для реквизита (винтовка за спиной у жителей)
window.WPN_GEO={make,apply,prop(k){const g=new THREE.Group(),w=make(k);if(w)for(const p of['body','slide','pump','mag'])if(w[p])mesh(g,w[p],SM);return g}};

const tint=()=>{const k=meta.skin;if(k==='gold')WM.color.setRGB(3.4,2.3,.55);else if(k==='red')WM.color.setRGB(2.4,.45,.5);else WM.color.setRGB(1,1,1)};
const dressPrev=dress;dress=function(){const r=dressPrev.apply(this,arguments);tint();return r};tint();
})();
