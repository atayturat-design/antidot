// Три новых облика за крафт: чёрная основа, свои части и свет.
(()=>{
const list=window.SKINS.list,BLK=list.base.pal;
const P=(jacket,pants,band,gear)=>{const p=BLK.slice();p[1]=jacket;p[2]=pants;p[4]=band;p[6]=gear;return p};
const cone=new THREE.ConeGeometry(1,1,6),tc={},tm=c=>tc[c]||(tc[c]=mat(c,.5)),gc={},gm=c=>gc[c]||(gc[c]=new THREE.MeshBasicMaterial({color:c,fog:false}));
const live=(q,o)=>{q.userData.live={...o,y:q.position.y,s:q.scale.clone(),ph:rnd(6.3)};return q};
const halo=(a,color,x,y,z,s,op=.6)=>{const g=glow(s,{color,opacity:op});g.position.set(x,y,z);g.userData.noflash=g.userData.keep=true;a.bone.add(g);a.list.push(g);return g};
list.phoenix={n:'Феникс',d:'Огненные крылья за спиной и угли вокруг',rare:1,aura:0xff6a10,cost:{cloth:10,chem:10,core:3,soul:3},time:780,pal:P(0x100806,0x0a0605,0xff6a10,0x1c0c06),
 head(a){for(let i=-2;i<=2;i++)live(a(cone,gm(i%2?0xffc030:0xff6a10),i*.055,.28-Math.abs(i)*.025,-.04,.028,.2-Math.abs(i)*.03,.02,-.5,0,-i*.18),{blink:6+i});for(const s of[-1,1])a(cube,gm(0xffa020),s*.062,.055,.178,.045,.014,.012,0,0,s*.3)},
 body(a){for(const s of[-1,1])for(let i=0;i<6;i++)live(a(cone,gm([0xffd050,0xff9a20,0xff5a10,0xe83008,0xb01804,0x7a0c02][i]),s*(.24+i*.12),.58-i*.015-i*i*.008,-.28,.05,.52-i*.045,.012,.15,0,-s*(1.25+i*.17)),{flap:s*(.12+i*.035)});
  for(const s of[-1,1])a(cube,tm(0x3a1a0a),s*.3,.57,0,.18,.06,.24,0,0,-s*.25);a(ball,gm(0xffb030),0,.34,.215,.055,.07,.02);halo(a,0xff6a10,0,.34,.25,.5);for(let i=0;i<6;i++)live(a(cube,gm(i%2?0xffa020:0xff5010),rnd(.4,-.4),rnd(.4,-.5),-.34,.024,.024,.024),{float:.5,v:rnd(1.6,.8)})}};
list.ronin={n:'Самурай тьмы',d:'Шлем с рогами, пластины и знамя за спиной',rare:1,cost:{scrap:14,cloth:8,bone:6,steel:3},time:720,pal:P(0x0a0608,0x08060a,0xb01420,0x14080a),
 head(a){a(ball,tm(0x14080c),0,.14,0,.225,.15,.235);for(const s of[-1,1]){a(cone,tm(0xd8a830),s*.11,.3,.15,.022,.3,.012,0,0,-s*.55);a(cube,tm(0x2a0a10),s*.2,.0,-.04,.04,.18,.2,0,0,s*.3);a(cube,gm(0xff3020),s*.062,.055,.18,.042,.012,.012)}a(ball,gm(0xe0b040),0,.2,.21,.03,.03,.012);a(cube,tm(0x14080c),0,-.06,.16,.2,.09,.06)},
 body(a){for(const s of[-1,1])for(let i=0;i<3;i++)a(cube,tm(i%2?0x14080a:0x3a0a10),s*(.33+i*.035),.56-i*.075,0,.17,.05,.28,0,0,-s*(.35+i*.18));for(let i=0;i<4;i++){a(cube,tm(0x1c0a0e),0,.46-i*.085,.205,.33-i*.02,.07,.035);a(cube,gm(0xb01420),0,.425-i*.085,.228,.3-i*.02,.008,.006)}
  for(let i=-2;i<=2;i++)a(cube,tm(i%2?0x3a0a10:0x14080a),i*.11,-.14,.16-Math.abs(i)*.05,.095,.24,.03,-.1,0,i*.08);
  a(cyl,tm(0x2a1a0a),.14,.75,-.3,.014,1.1,.014);live(a(cube,tm(0x8a0c18),.29,1.08,-.3,.27,.42,.008),{flap:.07});a(ball,gm(0xf0c050),.29,1.1,-.29,.06,.06,.006);a(cyl,tm(0x0a0608),-.06,.3,-.29,.028,.95,.028,0,0,.75);a(cyl,tm(0xd8a830),-.39,.62,-.29,.042,.03,.042,0,0,.75)}};
list.phantom={n:'Неоновый призрак',d:'Светящиеся линии, визор и два дрона',rare:1,cost:{part:10,wire:6,steel:2,core:2},time:720,pal:P(0x07090e,0x05070a,0x20f0ff,0x0a0e14),
 head(a){a(ball,tm(0x0a0e16),0,.08,-.01,.205,.21,.205);a(cube,gm(0x30f0ff),0,.055,.2,.27,.035,.018);for(const s of[-1,1])a(cube,gm(0xff30c0),s*.205,.04,0,.012,.11,.05)},
 body(a){for(const s of[-1,1]){a(cube,gm(0x30f0ff),s*.12,.3,.222,.014,.4,.008,0,0,s*.28);a(cube,gm(0x30f0ff),s*.335,.6,0,.16,.014,.2,0,0,-s*.25);a(cube,gm(0xff30c0),s*.1,.26,-.23,.014,.36,.008,0,0,-s*.3)}
  live(a(cube,gm(0xffffff),0,.34,.23,.05,.05,.014,0,0,.78),{blink:5});halo(a,0x30f0ff,0,.34,.25,.4);
  for(let i=0;i<2;i++){const k=i*Math.PI;live(a(ball,tm(0x141a26),0,.72,0,.075,.055,.075),{orbit:.62,k,v:1.3,cy:.74});live(a(ball,gm(i?0xff30c0:0x30f0ff),0,.72,0,.034,.034,.034),{orbit:.69,k,v:1.3,cy:.74})}}};
// надетый новый облик после перезагрузки: части добавляем заново
if(typeof meta!=='undefined'&&meta&&list[meta.wear])dress();
})();
