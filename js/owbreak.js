// Открытый мир: дома, в которые можно зайти, и всё, что можно разбить (машины, ящики, мебель, окна, автоматы).
(()=>{
const toon=c=>new THREE.MeshToonMaterial({color:c}),glowM=c=>new THREE.MeshBasicMaterial({color:c,fog:false});
const C={paint:[0xa8262e,0x2a62a8,0x5c8a48,0xb8b0a0,0xc8881c,0x6a4a9a].map(c=>new THREE.MeshToonMaterial({color:c,emissive:c,emissiveIntensity:.08})),glass:toon(0x6a96a8),tyre:toon(0x0c0d0f),chrome:toon(0x8a96a0),burnt:toon(0x16110f),
 wood:toon(0x5a3c22),wood2:toon(0x3a2616),plaster:[0x8a8070,0x8a6a58,0x66788a,0x98805a].map(c=>new THREE.MeshToonMaterial({color:c,emissive:c,emissiveIntensity:.05})),roof:toon(0x2a1c1c),floor:toon(0x2e2218),cloth:toon(0x6a1c24),white:toon(0xb8b4aa),metal:toon(0x3a424a),red:toon(0x8a1c1c),
 lamp:glowM(0xffd890),head:glowM(0xfff0c0),tail:glowM(0xff2818),gold:glowM(0xffd040),screen:glowM(0x60d8ff)};
let props=[],houses=[],seed=31;const r=()=>(seed=seed*16807%2147483647)/2147483647,rr=(a,b)=>a+r()*(b-a);
const box_=(g,m,x,y,z,w,h,d,ry=0,rx=0,rz=0)=>{const o=new THREE.Mesh(cube,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);g.add(o);return o};
const cylG=new THREE.CylinderGeometry(1,1,1,10);
const cyl_=(g,m,x,y,z,rad,h,rx=0,rz=0)=>{const o=new THREE.Mesh(cylG,m);o.position.set(x,y,z);o.scale.set(rad,h,rad);o.rotation.set(rx,0,rz);g.add(o);return o};
const group=(x,z,ry=0,par=levelG)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;par.add(g);return g};
// склейка не считает нормали, без них всё чёрное
const pack=g=>{window.WORLDS?.compact(g);for(const m of g.children)if(m.isMesh&&!m.geometry.attributes.normal)m.geometry.computeVertexNormals();return g};

// ---------- то, что можно разбить ----------
// o: hp, где стоит, что при ударе и что при разрушении
function breakable(o){o.max=o.hp;o.dead=false;o.shake=0;o.bx=o.g.position.x;const col=o.col;col.brk=d=>strike(o,d);props.push(o);SOL.push(col);return o}
function strike(o,d){if(o.dead||S.mode!=='play')return;o.hp-=d;o.shake=.22;const p=V(o.x,(o.y||0)+o.h*.6,o.z);burst(p,7,o.chip,4,.07);S.shake=Math.max(S.shake,.12);buzz(18);
 if(o.hp>0){o.hit?.(o);SFX.block();return}
 o.dead=true;o.break(o)}
const V=(x,y,z)=>new V3(x,y,z);
const debris_=(x,y,z,m,n,s)=>{for(let i=0;i<n;i++){const o=new THREE.Mesh(cube,m);o.scale.set(rnd(s,s*.4),rnd(s*.35,s*.15),rnd(s,s*.4));o.position.set(x+rnd(.5,-.5),y+rnd(.4,-.2),z+rnd(.5,-.5));o.userData.noflash=true;levelG.add(o);
 flying.push({o,v:V(rnd(4,-4),rnd(6,2.5),rnd(4,-4)),w:V(rnd(9,-9),rnd(9,-9),rnd(9,-9)),t:rnd(7,4)})}while(flying.length>70){const q=flying.shift();levelG.remove(q.o)}};
const flying=[];
const loot=(x,z,chance=1,big=1)=>{window.CRAFT?.find(big>1?3:1);if(Math.random()>chance)return;const k=Math.random();let t;
 if(k<.5){const c=Math.round(rnd(30,10)*big);meta.coins+=c;t='+'+c+' монет'}else if(k<.85){const n=Math.round(8*big);meta.res.pistol=(meta.res.pistol||0)+n;t='Патроны +'+n}else if(window.CRAFT&&S.hp>=st.max){CRAFT.give('bandage');t='Бинт в рюкзак'}else{S.hp=Math.min(st.max,S.hp+20*big);t='Бинт: здоровье'}
 say(t,1100);SFX.pick();burst(V(x,1,z),14,0xffd040,3,.07)};

// ---- машина ----
function carProp(x,z,ry,big=1){const g=group(x,z,ry),body=group(0,0,0,g),glass=group(0,0,0,g),paint=C.paint[(r()*C.paint.length)|0];
 const B=(m,x_,y,z_,w,h,d,rx=0)=>box_(body,m,x_*big,y*big,z_*big,w*big,h*big,d*big,0,rx);
 B(paint,0,.68,0,1.9,.55,4);B(paint,0,.98,1.55,1.8,.1,.9,.06);B(paint,0,1.02,-1.65,1.8,.14,.7);B(paint,0,1.66,-.3,1.66,.12,1.7);
 for(const s of[-1,1]){for(const a of[.55,-.35,-1.15])B(paint,s*.82,1.35,a,.09,.62,.09);B(C.chrome,s*.97,.95,.1,.06,.06,.3);for(const a of[1.35,-1.35]){cyl_(body,C.tyre,s*.9*big,.38*big,a*big,.38*big,.3*big,0,Math.PI/2);cyl_(body,C.chrome,s*1.06*big,.38*big,a*big,.17*big,.03,0,Math.PI/2)}}
 B(C.tyre,0,.48,2.02,1.96,.22,.12);B(C.tyre,0,.48,-2.02,1.96,.22,.12);for(const s of[-1,1]){B(C.head,s*.62,.74,2.02,.38,.16,.04);B(C.tail,s*.66,.76,-2.02,.3,.14,.04)}B(C.chrome,0,.72,2.03,.62,.2,.03);
 const G=(x_,y,z_,w,h,d,rx=0)=>box_(glass,C.glass,x_*big,y*big,z_*big,w*big,h*big,d*big,0,rx);
 G(0,1.34,.68,1.6,.66,.05,-.55);G(0,1.35,-1.18,1.6,.6,.05,.45);for(const s of[-1,1]){G(s*.85,1.35,.1,.04,.5,.82);G(s*.85,1.35,-.75,.04,.5,.72)}
 if(window.MAPS){body.clear();glass.clear();MAPS.brk.car(body,glass,x,z,big)}else{pack(body);pack(glass)}const n=Math.abs(Math.sin(ry))>.7;
 return breakable({x,z,h:1.6,hp:420,chip:0xffd890,g,body,glass,fireT:0,col:{x,z,hx:(n?2.05:1)*big,hz:(n?1:2.05)*big,top:1.5*big},
  hit(o){const k=o.hp/o.max;if(k<.66&&o.glass.visible){o.glass.visible=false;SFX.glass();debris_(o.x,1.3,o.z,C.glass,10,.18);say('Стёкла вдребезги!',800)}if(k<.33&&!o.fire){o.fire=true;say('Горит — отойдите!',1000)}o.body.rotation.z=(Math.random()-.5)*.06},
  break(o){o.glass.visible=false;o.fire=true;o.fireT=14;o.body.traverse(m=>{if(m.isMesh)m.material=C.burnt});o.body.rotation.z=.08;o.body.position.y=-.14;debris_(o.x,1,o.z,o.body.children[0]?.material||C.burnt,16,.55);
   explode(V(o.x,.9,o.z),6,170);loot(o.x,o.z,.8,1.5)}})}
function crateProp(x,z,s=1){const g=group(x,z,rr(-.3,.3));if(window.MAPS)MAPS.brk.crate(g,s,x,z);else{box_(g,C.wood,0,s/2,0,s,s,s);for(const k of[-1,1]){box_(g,C.wood2,0,s/2+k*s*.44,0,s*1.07,s*.13,s*1.07);box_(g,C.wood2,k*s*.5,s/2,0,s*.06,s*1.2,s*.12,0,0,.75)}pack(g)}
 return breakable({x,z,h:s,hp:60,chip:0x9a6a38,g,col:{x,z,hx:s/2,hz:s/2,top:s},break(o){o.g.visible=false;o.col.on=false;debris_(o.x,s*.6,o.z,C.wood,12,.45);SFX.crack?.();loot(o.x,o.z,.55)}})}
function vendProp(x,z,ry){const g=group(x,z,ry);if(window.MAPS)MAPS.brk.vend(g,x,z);else{box_(g,C.red,0,1,0,1,2,.75);box_(g,C.screen,-.14,1.25,.39,.55,1,.02);box_(g,C.tyre,0,.35,.39,.7,.28,.03);box_(g,C.chrome,.34,1.2,.39,.14,.5,.03);pack(g)}const n=Math.abs(Math.sin(ry))>.7;
 return breakable({x,z,h:2,hp:130,chip:0x60d8ff,g,col:{x,z,hx:n?.4:.52,hz:n?.52:.4,top:2},break(o){o.g.rotation.x=-.18;o.g.traverse(m=>{if(m.isMesh&&(m.material===C.screen||m.material===window.MAPS?.GL))m.material=C.tyre});o.col.on=false;debris_(o.x,1.2,o.z,C.glass,10,.2);SFX.glass();SFX.zap();loot(o.x,o.z,1,1.6)}})}

// ---------- дом ----------
const HW=4,HD=3.5,H=3,T=.26,DOOR=2.4;
function house(cx,cz,front){ // front: +1 — дверь смотрит в +z, -1 — в -z
 const g=group(cx,cz),wm=C.plaster[(r()*C.plaster.length)|0],walls=[],cols=[];
 const solidW=(x,z,hx,hz)=>{const c={x:cx+x,z:cz+z,hx,hz,top:H};SOL.push(c);cols.push(c)};
 box_(g,C.floor,0,.02,0,HW*2,.04,HD*2);for(let x=-HW+.5;x<HW;x+=1)box_(g,C.wood2,x,.045,0,.03,.01,HD*2);
 // стена = своя группа: прячется, когда закрывает героя
 const side=(nx,nz,build)=>{const q=group(0,0,0,g);build(q);if(window.MAPS){MAPS.house(q,nx,nz,front,HW,HD,H,wm.color.getHex());MAPS.bake(q)}else pack(q);walls.push({q,nx,nz});const st_=box_(g,C.wood2,nx*(HW-T/2),.18,nz*(HD-T/2),nx?T*1.2:HW*2,.36,nz?T*1.2:HD*2);if(nz===front){st_.visible=false;for(const s of[-1,1])box_(g,C.wood2,s*(DOOR/2+(HW-DOOR/2)/2),.18,nz*(HD-T/2),HW-DOOR/2,.36,T*1.2)}};
 const winRow=(q,len,fixed,alongX)=>{const P=(a,y,w,h,m=wm,dd=T)=>alongX?box_(q,m,a,y,fixed,w,h,dd):box_(q,m,fixed,y,a,dd,h,w);
  P(0,.55,len,1.1);P(0,2.55,len,.9);const ws=1.3;const xs=[-len/4,len/4];let from=-len/2;for(const c of xs){P((from+c-ws/2)/2,1.6,c-ws/2-from,1);from=c+ws/2;P(c,1.6,.06,1,C.wood2,T+.04);P(c,1.12,ws+.14,.08,C.wood2,T+.12);P(c,2.09,ws+.14,.08,C.wood2,T+.06)}P((from+len/2)/2,1.6,len/2-from,1);return xs};
 const glassAt=[];
 for(const nz of[-1,1])side(0,nz,q=>{const z=nz*(HD-T/2);
  if(nz===front){const w=HW-DOOR/2;for(const s of[-1,1]){box_(q,wm,s*(DOOR/2+w/2),H/2,z,w,H,T);box_(q,C.wood2,s*(DOOR/2+.06),1.2,z,.14,2.4,T+.1)}box_(q,wm,0,2.7,z,DOOR,.6,T);box_(q,C.wood2,0,2.42,z,DOOR+.2,.12,T+.14);box_(q,C.lamp,0,2.62,z+nz*.16,.4,.14,.05)}
  else for(const x of winRow(q,HW*2,z,true))glassAt.push([x,z,true,nz])});
 for(const nx of[-1,1])side(nx,0,q=>{const x=nx*(HW-T/2);for(const z of winRow(q,HD*2,x,false))glassAt.push([x,z,false,nx])});
 // крыша
 const roof=group(0,0,0,g);box_(roof,C.roof,0,H+.1,0,HW*2+.5,.2,HD*2+.5);for(const s of[-1,1])box_(roof,C.roof,0,H+.72,s*HD*.5,HW*2+.3,.14,HD*1.22,0,s*.42);box_(roof,wm,HW*.5,H+1.1,-HD*.3,.6,1.2,.6);if(window.MAPS){MAPS.houseRoof(roof,HW,HD,H,wm.color.getHex());MAPS.bake(roof)}else pack(roof);
 solidW(-HW+T/2,0,T/2,HD);solidW(HW-T/2,0,T/2,HD);solidW(0,-front*(HD-T/2),HW,T/2);for(const s of[-1,1])solidW(s*(DOOR/2+(HW-DOOR/2)/2),front*(HD-T/2),(HW-DOOR/2)/2,T/2);
 // окна: стекло бьётся, стена остаётся
 const panes=glassAt.map(([x,z,along,n])=>{const q=group(cx+x+(along?0:n*.05),cz+z+(along?n*.05:0),along?0:Math.PI/2);if(window.MAPS?.brk.pane)MAPS.brk.pane(q);else{box_(q,C.glass,0,1.6,0,1.28,.96,.05);box_(q,C.wood2,0,1.6,0,.06,.96,.07);pack(q)}
  const wx=cx+x+(along?0:n*.2),wz=cz+z+(along?n*.2:0);
  return breakable({x:wx,z:wz,h:2,hp:10,chip:0xbfefff,g:q,col:{x:wx,z:wz,hx:along?.65:.1,hz:along?.1:.65,top:2.1,glassOnly:true},break(o){o.g.visible=false;o.col.on=false;SFX.glass();debris_(o.x,1.5,o.z,C.glass,9,.2)}})});
 // дверь
 const door=group(cx-DOOR/2+.1,cz+front*(HD-T/2));if(window.MAPS?.brk.door)MAPS.brk.door(door,DOOR-.2);else{box_(door,C.wood,(DOOR-.2)/2,1.18,0,DOOR-.2,2.34,.1);box_(door,C.wood2,(DOOR-.2)/2,1.7,0,DOOR-.6,.08,.14);box_(door,C.wood2,(DOOR-.2)/2,.7,0,DOOR-.6,.08,.14);box_(door,C.gold,DOOR-.45,1.1,0,.09,.09,.18);pack(door)}
 // мебель: вся ломается
 const back=-front,furn=(x,z,hx,hz,h,hp,build,ch=.35)=>{const q=group(cx+x,cz+z);build(q);pack(q);breakable({x:cx+x,z:cz+z,h,hp,chip:0x8a5a30,g:q,col:{x:cx+x,z:cz+z,hx,hz,top:h},break(o){o.g.visible=false;o.col.on=false;debris_(o.x,h*.7,o.z,C.wood,10,.4);SFX.crack?.();loot(o.x,o.z,ch)}})};
 const bx=r()<.5?-1:1;
 furn(bx*2.7,back*2.3,.75,.95,.7,90,q=>{if(window.MAPS)return MAPS.brk.bed(q,back);box_(q,C.wood2,0,.3,0,1.5,.3,1.9);box_(q,C.cloth,0,.55,.12,1.4,.2,1.5);box_(q,C.white,0,.58,back*.72,1.1,.2,.4);box_(q,C.wood2,0,.7,back*.95,1.55,.8,.1)});
 furn(-bx*3.3,back*1.2,.35,.9,2.1,80,q=>{if(window.MAPS){for(let i=0;i<9;i++){r();r()}return MAPS.brk.shelf(q)}for(const y of[.1,.75,1.4,2.05])box_(q,C.wood,0,y,0,.6,.08,1.7);for(const z of[-.85,.85])box_(q,C.wood2,0,1.05,z,.62,2.1,.08);for(let i=0;i<9;i++)box_(q,[C.red,C.white,C.metal][i%3],rr(-.1,.1),[.28,.93,1.58][i%3]+rr(0,.05),-.7+i*.17,.3,.3,.1)},.6);
 furn(-bx*1.3,back*-.4,.8,.5,.82,50,q=>{if(window.MAPS)return MAPS.brk.table(q);box_(q,C.wood,0,.78,0,1.6,.09,1);for(const a of[-.7,.7])for(const b of[-.4,.4])box_(q,C.wood2,a,.37,b,.09,.74,.09);box_(q,C.lamp,.4,.95,0,.14,.24,.14);box_(q,C.metal,-.3,.87,.15,.25,.09,.25)});
 for(const s of[-1,1])furn(-bx*1.3+s*1.15,back*-.4,.26,.26,.9,20,q=>{if(window.MAPS)return MAPS.brk.chair(q,s);box_(q,C.wood,0,.46,0,.5,.07,.5);box_(q,C.wood2,s*.22,.78,0,.07,.62,.5);for(const a of[-.2,.2])for(const b of[-.2,.2])box_(q,C.wood2,a,.22,b,.06,.44,.06)},.15);
 // тайник
 const chest=group(cx+bx*.6,cz+back*2.8);box_(chest,C.wood2,0,.28,0,1,.55,.6);const lid=group(0,0,0,chest);lid.position.set(0,.56,-.3);box_(lid,C.wood,0,.08,.3,1.04,.16,.64);box_(chest,C.gold,0,.4,.31,.16,.2,.04);box_(chest,C.gold,0,.57,0,1.02,.04,.62);window.MAPS?.chest(chest,lid);
 box_(g,C.lamp,0,H-.04,0,.55,.08,.55);const rug=box_(g,C.cloth,bx*.2,.055,back*.4,2.6,.012,1.8);rug.userData.noflash=true;
 const h={x:cx,z:cz,front,g,walls,roof,cols,door,panes,chest,lid,open:0,looted:false,woke:false,inside:false};houses.push(h);return h}

function place(D,avoid){window.OWTOWER?.place(D,avoid,KIT);
 const room=(x,z)=>{for(let a=-5;a<=5;a+=1.25)for(let b=-4.5;b<=4.5;b+=1.5)if(!free(x+a,z+b,.6))return false;return true};
 const way=(x,z,f)=>[4.4,5,5.6,6.3].every(b=>free(x,z+f*b,.7));
 for(const d of D){if(d.id==='hub')continue;seed=4049+Math.round((d.x0+200)*17+(d.z0+200)*11);let n=0;
  for(let i=0;i<260&&n<2;i++){const x=rr(d.x0+6,d.x1-6),z=rr(d.z0+6,d.z1-6);
   const f=way(x,z,1)?1:way(x,z,-1)?-1:0;
   if(!f||Math.abs(Math.abs(x)-24)<8.5||Math.abs(Math.abs(z)-27)<8||avoid.some(([a,b,q])=>Math.hypot(x-a,z-b)<q+5.5)||houses.some(h=>Math.hypot(h.x-x,h.z-z)<14)||!room(x,z))continue;
   house(x,z,f);n++}
  // машины у обочин и то, что можно разнести
  const spotIn=(rad,fn,count)=>{let k=0;for(let i=0;i<count*25&&k<count;i++){const x=rr(d.x0+2,d.x1-2),z=rr(d.z0+2,d.z1-2);if(!free(x,z,rad)||houses.some(h=>Math.abs(x-h.x)<2.5+rad&&(z-h.z)*h.front>0&&(z-h.z)*h.front<7+rad)||avoid.some(([a,b,q])=>Math.hypot(x-a,z-b)<q+rad))continue;fn(x,z);k++}};
  const wild=/forest|park|rangers|graves|private|stadium|dump/.test(d.id);
  if(!wild)spotIn(2.8,(x,z)=>carProp(x,z,(r()<.5?0:Math.PI/2)+rr(-.06,.06)),2);
  spotIn(1.2,(x,z)=>{crateProp(x,z,rr(.8,1.15));if(r()<.5&&free(x+1.2,z,.6))crateProp(x+1.2,z,.75)},wild?2:3);
  if(!wild)spotIn(1,(x,z)=>vendProp(x,z,(r()*4|0)*Math.PI/2),1)}}

// ---------- удары по вещам ----------
const firePrev=fire;fire=function(t){const w=WPN[S.w],ready=S.reloadT<=0;firePrev(t);
 if(!S.open||!w.melee||!ready)return;const fx=Math.sin(S.face),fz=Math.cos(S.face);let hit=false;
 for(const o of props){if(o.dead||o.col.on===false)continue;const c=o.col,nx=clamp(pos.x,c.x-c.hx,c.x+c.hx),nz=clamp(pos.z,c.z-c.hz,c.z+c.hz),dx=nx-pos.x,dz=nz-pos.z,d=Math.hypot(dx,dz);
  if(d>w.range+.2||(d>.5&&(dx*fx+dz*fz)/d<.45))continue;hit=true;strike(o,wDmg()*1.4)}
 if(hit){S.stop=Math.max(S.stop,.04);SFX.crack?.()}};
const explodePrev=explode;explode=function(p,rad,d,own){explodePrev(p,rad,d,own);if(S.open)for(const o of props)if(!o.dead&&o.col.on!==false&&Math.abs((o.y||0)-p.y)<2.5&&Math.hypot(o.x-p.x,o.z-p.z)<rad)setTimeout(()=>strike(o,d*1.5),140)};

// ---------- ход ----------
function tick(dt){if(!S.open)return;const t=S.t,cx=camera.position.x,cz=camera.position.z;
 for(let i=flying.length-1;i>=0;i--){const q=flying[i],p=q.o.position;q.t-=dt;if(p.y>(S.by||0)+.06){q.v.y-=18*dt;p.addScaledVector(q.v,dt);q.o.rotation.x+=q.w.x*dt;q.o.rotation.y+=q.w.y*dt;q.o.rotation.z+=q.w.z*dt}else{p.y=(S.by||0)+.06;q.o.rotation.x=q.o.rotation.z=0}if(q.t<=0){levelG.remove(q.o);flying.splice(i,1)}}
 for(const o of props){if(o.col.glassOnly)continue;const near=Math.abs(o.x-cx)<48&&Math.abs(o.z-cz)<48;if(o.g.parent===levelG)o.g.visible=near&&!(o.dead&&o.col.on===false&&!o.body&&o.h!==2);
  if(o.shake>0){o.shake-=dt;o.g.position.x=o.bx+Math.sin(t*90)*o.shake*.25;if(o.shake<=0)o.g.position.x=o.bx}
  if(o.fire&&near){if(Math.random()<dt*14)burst(V(o.x+rnd(.8,-.8),1.2,o.z+rnd(.8,-.8)),3,Math.random()<.5?0xff7020:0xffc040,2.2,.11);if(Math.random()<dt*5)burst(V(o.x,2,o.z),3,0x1a1210,1.2,.2);
   if(o.dead&&(o.fireT-=dt)<=0)o.fire=false}}
 S.houseRoom=null;
 for(const h of houses){const dx=pos.x-h.x,dz=pos.z-h.z,near=Math.abs(h.x-cx)<52&&Math.abs(h.z-cz)<52;h.g.visible=h.door.visible=near;for(const p of h.panes)p.g.visible=near&&!p.dead;if(!near)continue;
  const inside=Math.abs(dx)<HW-.1&&Math.abs(dz)<HD-.1,atDoor=Math.hypot(dx,pos.z-(h.z+h.front*HD))<2.6;
  h.open+=((atDoor?1:0)-h.open)*Math.min(1,dt*6);h.door.rotation.y=h.front*h.open*1.9;
  h.roof.visible=true;if(inside)S.houseRoom={x:h.x,z:h.z,hx:HW-.45,hz:HD-.45,y0:0,y1:2.82};for(const c of h.cols)c.noCam=inside;
  for(const w of h.walls){w.q.visible=true;for(const m of w.q.children)if(m.userData.lining)m.visible=dx*dx+dz*dz<90}
  if(inside&&!h.inside&&!h.woke){h.woke=true;say('Дом. Осмотритесь: тут может быть тайник',2200);if(Math.random()<.3&&foes.length<9){const e=spawn(Math.random()<.5?'zombie':'crawler',[h.x-dx*.6,h.z-h.front*1.6]);e.cd=Math.max(e.cd,1.2);e.bite=1;SFX.growl()}}
  h.inside=inside;
  if(!h.looted&&Math.hypot(pos.x-h.chest.position.x,pos.z-h.chest.position.z)<1.3){h.looted=true;const c=Math.round(rnd(140,70));meta.coins+=c;meta.res.pistol=(meta.res.pistol||0)+8;window.CRAFT?.find(4);say(`Тайник: ${c} монет, патроны и хлам`,2000);SFX.coin();burst(V(h.chest.position.x,.9,h.chest.position.z),24,0xffd040,4,.09);save()}
  h.lid.rotation.x+=((h.looted?-1.7:0)-h.lid.rotation.x)*Math.min(1,dt*7)}}
const updPrev=update;update=function(dt){updPrev(dt);if(S.mode==='play')tick(dt)};

// ---------- подключение к постройке мира ----------
let building_=false;
const carPrev=car;car=function(k,x,z,ry=0,solidOn=true,big=1){if(building_&&solidOn){carProp(x,z,ry,big);return}carPrev(k,x,z,ry,solidOn,big)};
const KIT={C,box_,group,pack,breakable,loot,debris:debris_};
window.OWBREAK={begin(){window.OWROOMS?.reset();window.OWROOMS?.kit(KIT);props=[];houses=[];flying.length=0;seed=31;building_=true},place(D,avoid){place(D,avoid);building_=false},strike,get props(){return props},get houses(){return houses}};
})();
