// У каждого босса своя территория, свои атаки, реплики и катсцена «кем он был».
const BOSS={
 alpha:{n:'Лунная охота',c:'#9ad0ff',who:'A',th:[0x26406a,0x050a16,0xc0e0ff,0x0c1830,0x9ad0ff],hz:['lane'],every:2.1,dom:'Чую… чужой в лесу…',low:'Бегите… пока я… держу их…',end:[['H','Он прокусил мне руку… Странно. Даже жара нет.'],['G','А я горю с самого утра… Почему тебя это не берёт?']]},
 butcher:{n:'Скотобойня',c:'#ff3040',who:'M',th:[0x6a1a14,0x140402,0xffc0a0,0x2a0c08,0xff3040],hz:['circle'],every:1.5,dom:'Всем по куску… всем хватит…',low:'Я же… раздавал… даром…',end:[['H','Он до конца думал, что кормит соседей.']]},
 driver:{n:'Последний поезд',c:'#ffd21f',who:'D',th:[0x5a4a10,0x0e0a02,0xfff0a0,0x221c06,0xffd21f],hz:['lane','lane'],wide:1.7,every:2.6,dom:'Осторожно… двери закрываются…',low:'Не открывать… до конечной…',end:[['H','Двери так и остались закрыты. Он довёз их, как обещал.']]},
 chief:{n:'Мёртвая палата',c:'#b8ff4a',who:'C',th:[0x2f6a3a,0x020a04,0xb8ff4a,0x0a2410,0xb8ff4a],hz:['circle'],gas:true,every:1.8,dom:'Обход… никто не выйдет без укола…',low:'Семнадцатый?.. Вы… вернулись…',end:[['H','Семнадцатый… Почему он меня так назвал?'],['V','Заберите карту. Я расскажу, когда увижу вашу кровь.']]},
 boss:{n:'Стеклянный инкубатор',c:'#60ffd0',who:'S',th:[0x10584c,0x02100e,0xc0fff0,0x06241e,0x60ffd0],hz:['ring'],every:2.6,dom:'Мама… мне холодно…',low:'Мама… я больше… не хочу…',end:[['V','Это был Кирилл. Мой сын. Я не смогла… сама.'],['H','Вера… простите.']]},
 zarubin:{n:'Белая комната',c:'#ffffff',who:'Z',th:[0xb8c4d0,0x3a4450,0xffffff,0x6a7480,0xff2a3a],hz:['circle','lane','ring'],every:1.35,dom:'Вернись в палату, семнадцатый.',low:'Я всего лишь… не хотел, чтобы умирали…',end:[]}};
(()=>{
Object.assign(NAMES,{A:'Игнат, лесник',M:'Мясник Борис',D:'Машинист Семён',C:'Главврач',S:'Страж',Z:'Зарубин',K:'Маша'});
for(const[k,v]of Object.entries(BOSS))TH['b_'+k]={c:v.th,d:.03};
TH.memory={c:[0x4a3624,0x0c0805,0xffe0b0,0x241808,0xffc070],d:.028};
const col=c=>parseInt(c.slice(1),16),basic=(color,o={})=>new THREE.MeshBasicMaterial({color,fog:false,...o}),clear=(color,op,o={})=>basic(color,{transparent:true,opacity:op,depthWrite:false,side:THREE.DoubleSide,...o});
const box=(g,m,x,y,z,sx,sy,sz)=>{const q=new THREE.Mesh(cube,m);q.position.set(x,y,z);q.scale.set(sx,sy,sz);g.add(q);return q};
const circG=new THREE.CircleGeometry(1,28).rotateX(-Math.PI/2),ringG=new THREE.RingGeometry(.93,1,48).rotateX(-Math.PI/2),planeG=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),coneG=new THREE.ConeGeometry(.16,1.2,6),ballG=new THREE.SphereGeometry(1,16,12);
const root=new THREE.Group();root.visible=false;scene.add(root);let shown=null,hz=[],timer=1.5,n=0;const mine=[]; // mine — украденные героем атаки: бьют заражённых

// ---- вид территории ----
const DECOR={
 alpha(g){const moon=new THREE.Mesh(ballG,basic(0xe8f4ff));moon.scale.setScalar(2.4);moon.position.set(0,11,-13);g.add(moon);const eye=basic(0xffe070),dark=basic(0x04060c);for(let i=0;i<16;i++){const an=i/16*6.2832,x=Math.sin(an)*14,z=Math.cos(an)*14;const t=new THREE.Mesh(coneG,dark);t.position.set(x,3,z);t.scale.set(5,5,5);g.add(t);for(const s of[-.18,.18])box(g,eye,x*.9+Math.cos(an)*s,1,z*.9-Math.sin(an)*s,.1,.1,.1)}},
 butcher(g){const iron=basic(0x1a1210),meat=basic(0x5a0a10);for(let i=0;i<14;i++){const an=i/14*6.2832,r=9+(i%3)*2,x=Math.sin(an)*r,z=Math.cos(an)*r;box(g,iron,x,7,z,.06,6,.06);box(g,iron,x+.2,4,z,.45,.08,.08);box(g,meat,x+.4,3,z,.6,1.7,.5)}},
 driver(g){const rail=basic(0x2a2410),lamp=basic(0xffe070);for(const x of[-1,1])box(g,rail,x*1.1,.14,0,.18,.1,30);for(let z=-14;z<=14;z+=1.6)box(g,rail,0,.11,z,3.2,.06,.4);for(let z=-12;z<=12;z+=6)for(const s of[-1,1]){box(g,rail,s*11,2.5,z,.4,5,.4);box(g,lamp,s*10.6,4.6,z,.4,.5,.4)}},
 chief(g){const frame=basic(0x0c200e),sheet=basic(0x9ab89a),green=basic(0xb8ff4a);for(let i=0;i<10;i++){const an=i/10*6.2832,b_=new THREE.Group();b_.position.set(Math.sin(an)*11,0,Math.cos(an)*11);b_.rotation.y=an;box(b_,frame,0,.45,0,1.2,.2,2.2);box(b_,sheet,0,.65,0,1.1,.22,1.6);box(b_,frame,.9,1.3,.8,.07,2.6,.07);box(b_,green,.9,2.5,.8,.3,.45,.15);g.add(b_)}},
 boss(g){const glass=clear(0x60ffd0,.22),dark=basic(0x06201a),body=basic(0x020c0a);for(let i=0;i<10;i++){const an=i/10*6.2832,x=Math.sin(an)*12,z=Math.cos(an)*12;const t=new THREE.Mesh(new THREE.CylinderGeometry(1,1,5,14,1,true),glass);t.position.set(x,2.7,z);g.add(t);box(g,dark,x,.25,z,2.4,.5,2.4);box(g,dark,x,5.4,z,2.4,.4,2.4);box(g,body,x,2.4,z,.6,1.6,.35);box(g,body,x,3.45,z,.4,.45,.35)}},
 zarubin(g){const wall=basic(0xe8eef4),line=basic(0x9aa4b0),red=basic(0xff2a3a);for(let i=0;i<12;i++){const an=i/12*6.2832,w=new THREE.Group();w.position.set(Math.sin(an)*15,3,Math.cos(an)*15);w.rotation.y=an;box(w,wall,0,0,0,7,6,.3);box(w,line,3.4,0,-.2,.08,6,.05);box(w,red,0,1.4,-.2,1.1,.28,.05);box(w,red,0,1.4,-.2,.28,1.1,.05);g.add(w)}}};
DOMAIN.DECOR=DECOR;
function show(k){hide();shown=k;const v=BOSS[k],g=new THREE.Group(),p=S.bossE.m.g.position;root.position.set(p.x,0,p.z);
 const floor=new THREE.Mesh(circG,clear(col(v.th[3]?'#'+v.th[3].toString(16).padStart(6,'0'):v.c),.7));floor.scale.setScalar(15);floor.position.y=.06;floor.renderOrder=-3;const rim=new THREE.Mesh(ringG,clear(col(v.c),.9));rim.scale.setScalar(15);rim.position.y=.07;g.add(floor,rim);DECOR[k](g);v.show?.(S.bossE,g,root);root.add(g);root.visible=true;timer=1.4;n=0}
function hide(){if(shown)BOSS[shown].hide?.();shown=null;root.visible=false;while(root.children.length)root.remove(root.children[0]);for(const h of hz)scene.remove(h.g);hz=[]}

// ---- атаки: сначала метка на земле, потом удар ----
function add(h){h.k??=shown;h.g=new THREE.Group();h.t=0;const c=col(BOSS[h.k].c);h.g.position.set(h.x,.13,h.z);
 h.mark=new THREE.Mesh(h.type==='lane'?planeG:h.type==='ring'?ringG:circG,clear(c,.25));h.edge=h.type==='circle'?new THREE.Mesh(ringG,clear(c,.95)):null;
 if(h.type==='lane'){h.mark.scale.set(h.w,1,30);h.g.rotation.y=h.an}else h.mark.scale.setScalar(h.type==='ring'?1.5:h.r);if(h.edge){h.edge.scale.setScalar(h.r);h.g.add(h.edge)}h.g.add(h.mark);scene.add(h.g);(h.own?mine:hz).push(h)}
function prop(k,h){const g=new THREE.Group();if(k==='alpha'){const m=KIND.dog.make();m.g.scale.multiplyScalar(1.5);g.add(m.g);h.m=m}
 else if(k==='driver'){const dark=basic(0x1c1a14),win=basic(0xffe890);for(let i=0;i<3;i++){box(g,dark,0,1.6,-i*5.2,2.8,2.6,4.8);for(const s of[-1.42,1.42])for(let j=-1;j<=1;j++)box(g,win,s,2,-i*5.2+j*1.4,.05,.8,.9)}box(g,win,-.8,1,2.45,.5,.4,.1);box(g,win,.8,1,2.45,.5,.4,.1)}
 else if(k==='zarubin'||BOSS[k].beam)box(g,basic(k==='zarubin'?0xff2a3a:col(BOSS[k].c)),0,.9,0,BOSS[k].beam?h.w*.35:h.w,.12,BOSS[k].beam?9:1.2);
 return g}
function strike(h,k){const v=BOSS[k],c=col(v.c),p=new V3(h.x,.15,h.z);h.hit=false;SFX.boom();S.shake=Math.max(S.shake,.3);
 if(h.type==='circle'){const fall=new THREE.Group();if(k==='butcher'){box(fall,basic(0xd8d8e0),0,.9,0,.1,1.3,.9);box(fall,basic(0x4a2410),0,1.9,0,.14,.8,.2)}else if(k==='chief'){for(let i=0;i<5;i++){const s=new THREE.Mesh(coneG,basic(0xe0ffc0));s.position.set(rnd(h.r*.7,-h.r*.7),.6,rnd(h.r*.7,-h.r*.7));s.rotation.x=Math.PI;fall.add(s)}}else{const s=new THREE.Mesh(coneG,basic(0xff2a3a));s.scale.set(3,3,3);s.position.y=1.6;s.rotation.x=Math.PI;fall.add(s)}
  fall.position.y=8;h.g.add(fall);h.fall=fall;h.life=v.gas?3.5:.6;shock(p,c,h.r*2.2,.35,true);if(v.gas){h.mark.material.opacity=.55;h.dot=0}}
 else if(h.type==='lane'){h.prop=prop(k,h);h.prop.position.z=-15;h.g.add(h.prop);h.life=.75;if(k==='alpha')SFX.growl()}
 else{h.life=1.6;h.R=1.5;h.mark.material.opacity=.95}}
const near=(h,P=pos,r=0)=>{const dx=P.x-h.x,dz=P.z-h.z,low=P!==pos||pos.y-(S.by||0)<(h.type==='ring'?.45:1.4);if(!low)return false;if(h.type==='circle')return Math.hypot(dx,dz)<h.r+r;if(h.type==='ring')return Math.abs(Math.hypot(dx,dz)-h.R)<.55+r;
 const s=Math.sin(h.an),co=Math.cos(h.an),side=dx*co-dz*s,along=dx*s+dz*co;return Math.abs(side)<h.w/2+.2+r&&Math.abs(along-h.prop.position.z)<2.2};
// удар метки: по герою (босс) или по каждому заражённому один раз (украденный приём)
function touch(h,d,again){if(!h.own){if((again||!h.done)&&near(h)){h.done=true;hurt(d)}return}
 h.got??=new Set;for(const e of[...foes]){if(e.sleep||!again&&h.got.has(e)||!near(h,e.m.g.position,e.k.r||.4))continue;h.got.add(e);if(!e.k.big&&!again)e.stun=Math.max(e.stun||0,.6);
  damage(e,again?(e.k.big?18:e.max*.15):(e.k.big?110:Math.max(60,e.max*.6)),{black:true,dir:e.m.g.position.clone().sub(pos).setY(0).normalize()})}}
function step(h,dt,list){h.t+=dt;if(h.t<h.warn){h.mark.material.opacity=.15+.35*(h.t/h.warn);if(h.type==='ring')h.mark.scale.setScalar(1.5+Math.sin(h.t*30)*.15);return}
 if(h.life===undefined)strike(h,h.k);const q=h.t-h.warn;
 if(h.type==='circle'){h.fall.position.y=Math.max(0,8-q*q*260);if(!h.hitG&&q>.17){h.hitG=true;burst(a.set(h.x,.3,h.z),10,col(BOSS[h.k].c),5,.1);touch(h,11)}if(h.dot!==undefined&&h.hitG&&(h.dot+=dt)>.7){h.dot=0;touch(h,5,true)}}
 else if(h.type==='lane'){h.prop.position.z=-15+q*(30/.75);h.m?.anim({ph:0,aim:0,bite:0},dt,9);touch(h,h.k==='driver'?16:11)}
 else{h.R=1.5+q*9;h.mark.scale.setScalar(h.R);touch(h,12)}
 if(q>h.life){scene.remove(h.g);list.splice(list.indexOf(h),1)}}
function spawnHz(){const v=BOSS[shown],type=v.hz[n++%v.hz.length],e=S.bossE.m.g.position;
 if(type==='ring')add({type,x:e.x,z:e.z,warn:1});
 else if(type==='lane'){const an=rnd(6.28),lines=shown==='driver'?1:shown==='alpha'?2:1;for(let i=0;i<lines;i++){const off=i*4*(Math.random()<.5?1:-1);add({type,an,x:pos.x+Math.cos(an)*off,z:pos.z-Math.sin(an)*off,w:(v.wide||1)*1.5,warn:1.1})}}
 else for(let i=0;i<3;i++)add({type,x:pos.x+(i?rnd(5,-5):0),z:pos.z+(i?rnd(5,-5):0),r:1.7,warn:1+i*.18})}
function tick(dt){BOSS[shown].tick?.(S.bossE,dt,root);if(BOSS[shown].hz.length&&(timer-=dt)<0){timer=BOSS[shown].every;spawnHz()}
 for(const h of[...hz])step(h,dt,hz)}
window.HAZARD={add:h=>add({...h,own:true}),mine};
const alive=()=>S.bossE&&foes.includes(S.bossE);
bossDomain=function(e){const v=BOSS[e.kind];S.bossE=e;S.bossDom=15;applyTheme('b_'+e.kind);SFX.cast();S.shake=.6;chat([[v.who,v.dom]])};
const updPrev=update;update=function(dt){updPrev(dt);if(S.mode!=='play')return;
 for(const h of[...mine])step(h,dt,mine);
 const e=S.bossE;if(e&&e.form===3&&!e.said&&alive()){e.said=true;chat([[BOSS[e.kind].who,BOSS[e.kind].low]])}
 if(S.bossDom>0&&alive()){if(shown!==e.kind){show(e.kind);applyTheme('b_'+e.kind)}if(!(S.castT>0||S.clash||S.fin||S.domain>0))tick(dt)}else if(shown)hide()};
const dmgPrev=damage;damage=function(e,d,o={}){const was=e.hp;dmgPrev(e,d,o);if(was>0&&e.hp<=0&&BOSS[e.kind]&&!S.surv){S.bossE=null;S.bossDom=0;applyTheme(levelTheme());chat(BOSS[e.kind].end)}};
const clearPrev=resetCombat;resetCombat=function(){hide();for(const h of mine.splice(0))scene.remove(h.g);S.bossE=null;clearPrev()};
})();
