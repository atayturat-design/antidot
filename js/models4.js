// Модели из Blender: герой, его двойники и люди-противники. Меняется только тело, кости и анимации прежние.
(()=>{
if(!window.BL||typeof BL_HUMAN==='undefined'||window.BL_OFF)return;
const{geoFrom,toon}=BL;
// кожа, куртка, штаны, обувь, повязка, тьма, снаряжение, волосы, металл
const HERO=[0x0b0a0b,0x08090b,0x07080a,0x050607,0xd01f2c,0x050607,0x12151a,0x060506,0x3a3f46];
let SM=null;
const bones=h=>[[h.t,'torso'],[h.head,'head'],...h.arm.flatMap((a,i)=>[[a.u,'uarm',i],[a.f,'farm',i],[a.h,'hand',i]]),...h.legs.flatMap((l,i)=>[[l,'thigh',i],[l.userData.k,'shin',i],[l.userData.f,'foot',i]])];
// помечаем части тела, которые есть у человека сразу после сборки: всё добавленное позже (шляпы, плащи) остаётся
const tag=h=>{for(const[b]of bones(h))for(const m of b.children)if(m.isMesh&&!m.userData.keep&&(m.userData.det||!m.userData.noflash)&&!m.material.isMeshBasicMaterial)m.userData.body=1;return h};
function dress(h,pal){SM=SM||hero.t.children.find(toon)?.material;if(!SM)return h;
 for(const[b,name,i]of bones(h)){const s=h.sol&&window.SOLDIER,g=s?geoFrom(s,'sol_'+name+(i??''),pal):geoFrom(BL_HUMAN,name,pal);let mine=b.children.find(m=>m.userData.bl);
  if(mine){mine.geometry=g;continue}
  for(const m of b.children.filter(m=>m.userData.body))b.remove(m);
  mine=new THREE.Mesh(g,SM);mine.userData.bl=1;b.add(mine)}
 return h}
// сам герой и его двойники — целиком чёрные: ни цветной повязки, ни огоньков
const BLACK=[0x09090b,0x08090b,0x07080a,0x050607,0x09090b,0x050607,0x0a0b0e,0x060506,0x0c0d10];
function blacken(h){h.sol=1;if(window.SOLDIER&&h.tail)h.tail.visible=false;dress(tag(h),BLACK);h.g.traverse(m=>{if(m.isMesh&&m.material.color&&m.material.color.getHex()===M.band.color.getHex()&&!m.userData.bl&&!m.material.isMeshBasicMaterial)m.material=M.gun});
 for(const b of[h.t,h.head,...h.arm.flatMap(a=>[a.u,a.f,a.h])])for(const m of b.children.filter(m=>m.isMesh&&m.userData.det&&m.material.isMeshBasicMaterial))b.remove(m);return h}
blacken(hero);
const prev=makeHero;makeHero=function(){return blacken(prev())};
// люди-противники: [куртка, повязка]
const PEOPLE_={lynx:[0x10201c,0x3a7a68],kai:[0x101626,0x2a4a80],inga:[0x46503e,0x4a6a20],gromov:[0x241a10,0x7a5020],mark:[0x140c18,0x4a2060],sablin:[0x1c0a0e,0x7a1420],pure:[0x20242a,0x9a9a9a]};
for(const k in PEOPLE_){const K=KIND[k];if(!K)continue;const make=K.make;K.make=function(){const m=make.apply(this,arguments),[cl,band]=PEOPLE_[k],pal=HERO.slice();pal[1]=cl;pal[4]=band;dress(m.h,pal);return m}}
window.BL.dress=dress;window.BL.HERO=HERO;
})();
