// Картинки вещей: рюкзак, мастерская, магазин и подсказка о добыче.
(()=>{
// ---------- рисунки (поле 48×48) ----------
const P=(d,f,s,w=1.6)=>`<path d="${d}" fill="${f||'none'}"${s?` stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`:''}/>`;
const C=(x,y,r,f,s,w=1.6)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f||'none'}"${s?` stroke="${s}" stroke-width="${w}"`:''}/>`;
const R=(x,y,w,h,f,r=1.5,s)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"${s?` stroke="${s}" stroke-width="1.4"`:''}/>`;
const G=(body,a)=>`<g transform="rotate(${a} 24 24)">${body}</g>`;
const INK='#0a0d14',ST='#c8d4e4',DK='#5a6678',GD='#ffd66a',RD='#e8263c',WD='#8a5a30';
const cross=(x,y,s,f)=>P(`M${x-s/3} ${y-s}h${s/1.5}v${s/1.5*1}h${s/1.5}v${s/1.5}h${-s/1.5}v${s/1.5}h${-s/1.5}v${-s/1.5}h${-s/1.5}v${-s/1.5}h${s/1.5}z`,f);
const shells=(body,tip,n)=>{let o='';for(let i=0;i<n;i++){const x=24-n*5.5+i*11+1;o+=R(x,19,9,18,body,1.5,INK)+P(`M${x} 19c0-5 2-9 4.5-10c2.500 1 4.500 5 4.500 10z`,tip,INK)+R(x-.500,34,10,4,DK,1)}return o};
const ART={
 // материалы
 scrap:['#9fb0c4',P('M8 30l8-12 10 3 4-9 10 12-5 14-19 3z','#8494aa',INK)+P('M16 18l6 12-14 0M26 21l-4 9 13 8M30 12l1 14 9-2','',ST,1.2)+C(31,31,2.500,INK)+C(17,33,2,INK)],
 cloth:['#d8c8a8',P('M9 14c8 4 14-5 24 0l6 5-4 6 4 9c-10-4-16 6-28 1l3-8-5-5z','#cbb890',INK)+P('M14 19c7 3 13-3 21 0M13 29c7 3 14-3 21 0','','#8a7656',1.4)+P('M20 15l-3 19','','#f0e4c8',1.2)],
 chem:['#8ae070',P('M19 8h10M21 8v11L11 36c-1.500 3 0 5 3 5h20c3 0 4.500-2 3-5L27 19V8','#1a2a20',ST,2)+P('M15.500 29c5-3 10 3 17 0l4.500 8c1 2 0 3-2 3H13c-2 0-3-1-2-3z','#5fd046')+C(21,34,2.200,'#d8ffb0')+C(28,36,1.400,'#d8ffb0')+C(25,23,1.600,'#8ae070')],
 part:['#ffc060',P('M21 7h6l1 5 4 2 4-3 4 4-3 4 2 4 5 1v6l-5 1-2 4 3 4-4 4-4-3-4 2-1 5h-6l-1-5-4-2-4 3-4-4 3-4-2-4-5-1v-6l5-1 2-4-3-4 4-4 4 3 4-2z','#e8a040',INK)+C(24,27,7,INK,GD,2)+C(24,27,2.500,GD)],
 core:['#ff4a5a',C(24,24,15,'#ff2a40','',0).replace('fill="#ff2a40"','fill="#ff2a40" opacity=".22"')+P('M24 8c10 2 15 9 13 18-2 10-10 14-16 13-9-1-13-9-11-17 2-9 7-13 14-14z','#8a0c1c',INK)+P('M24 15c6 1 9 5 8 11-1 6-6 8-10 7-5-1-7-6-6-11s4-7 8-7z','#ff4a5a')+C(21,21,2.600,'#ffd0d4')+P('M12 17l-5-4M36 18l6-4M33 35l5 5M15 34l-4 6','','#ff4a5a',2)],
 steel:['#7a8cff',P('M7 33l6-13h22l6 13-2 6H9z','#1a1e34',INK)+P('M7 33h34M13 20l3 13M35 20l-3 13','','#5a68b8',1.4)+P('M13 20h22l6 13H7z','#2c3358','#7a8cff')+P('M19 23h9l3 7','','#dfe4ff',2)+P('M36 9l1.500 4.500L42 15l-4.500 1.500L36 21l-1.500-4.500L30 15l4.500-1.500z','#aab8ff')],
 soul:['#c07aff',P('M24 5l11 15-5 20-9 3-8-17z','#6a2ab0',INK)+P('M24 5l-2 18 8 17 5-20z','#9a50e8')+P('M13 26l9-3 2-18','','#e8d0ff',1.3)+C(23,25,3,'#f4e8ff')+P('M38 30c3 3 3 6 0 8M9 12c-2 2-2 5 0 7','','#c07aff',1.8)],
 bone:['#eadfc4',G(P('M14 21c-3-6-11-3-8 2-6 2-3 11 3 8 1 6 10 4 8-2h14c-2 6 7 8 8 2 6 3 9-6 3-8 3-5-5-8-8-2z','#e4d6b4',INK)+P('M17 23h13','','#fffbe8',1.6)+P('M25 21l-2 4 3 3','',WD,1.2),-35)+C(36,36,2,'#8ae070')],
 wire:['#50e0c0',R(11,11,26,26,'#0f4a40',3,'#50e0c0')+R(18,18,12,12,INK,2,GD)+P('M15 11V6M24 11V6M33 11V6M15 42v-5M24 42v-5M33 42v-5M11 15H6M11 24H6M11 33H6M42 15h-5M42 24h-5M42 33h-5','',GD,2)+P('M15 15l3 3M30 30l4 4M30 18l4-3','','#50e0c0',1.3)+C(24,24,2.400,'#50e0c0')],
 venom:['#a8e84a',R(19,6,10,6,WD,1.5,INK)+P('M20 12v6c-6 3-9 7-9 13 0 7 6 11 13 11s13-4 13-11c0-6-3-10-9-13v-6z','#1e2a18',ST)+P('M13 29c4-2 7 2 11 1s7-3 11-1c1 7-4 11-11 11s-12-4-11-11z','#8cd020')+C(21,32,2.400,INK)+C(28,32,2.400,INK)+P('M22 37h5','',INK,2)],
 heart:['#ff6a8a',C(24,25,17,'','#ff6a8a',1)+P('M24 41C10 32 6 24 9 16c3-7 12-8 15-1 3-7 12-6 15 1 3 8-1 16-15 25z','#c0102c',INK)+P('M24 15c-2 6 3 8-1 13s2 7 1 13','',GD,1.8)+P('M13 17c1-3 4-4 6-3','','#ffd0d8',2)+P('M24 3v5M7 8l4 4M41 8l-4 4','',GD,1.8)],
 // припасы
 med:['#ff5a6a',P('M18 15v-5h12v5','',ST,2.400)+R(7,15,34,26,'#e8eef4',4,INK)+R(7,35,34,6,'#b8c4d2',3)+cross(24,26.500,9,RD)],
 bandage:['#e8d8c0',G(R(5,17,38,14,'#e8d4b0',7,INK)+R(16,17,16,14,'#f6ecd8',1)+cross(24,24,5,RD)+[9,12,35,38].map(x=>C(x,21,1,WD)+C(x,27,1,WD)).join(''),-35)],
 gren:['#a8c860',R(20,8,8,8,DK,1,INK)+P('M28 10h8l3 10','',ST,2.400)+C(16,10,4,'',GD,2)+P('M24 16c9 0 13 6 13 13s-5 13-13 13-13-6-13-13 4-13 13-13z','#4a6028',INK)+P('M12 26h24M13 34h22M19 17v24M29 17v24','','#2a3814',1.6)+C(18,22,2,'#b8d080')],
 armor:['#60c8ff',P('M24 6l15 5v12c0 10-7 16-15 19C16 39 9 33 9 23V11z','#24344e',INK)+P('M24 10l11 4v9c0 7-5 12-11 15-6-3-11-8-11-15v-9z','#3a5580','#8ac8ff')+cross(24,23,7,'#dff0ff')],
 pammo:['#ffc060',shells('#c89038','#d8a860',3)],
 rammo:['#ffc060',P('M12 41V18l4-10 4 10v23zM22 41V14l4-10 4 10v27zM32 41V18l4-10 4 10v23z','#c89038',INK)+P('M12 22h8M22 20h8M32 22h8','',INK,1.4)+R(9,32,34,7,'#4a5a30',1.5,INK)],
 sammo:['#ff5a5a',shells('#c01828','#e04050',3)],
 bolts:['#c8d4e4',G([-9,0,9].map(d=>R(23+d,10,2,30,WD,0)+P(`M${24+d} 4l4 8h-8z`,ST,INK)+P(`M${23+d} 34l-4 8 5-3 5 3-4-8z`,RD)).join(''),25)],
 fuel:['#ff8a30',P('M10 16h20l8 7v19H10z','#b8301c',INK)+P('M14 16V9h11v7','',ST,2.400)+R(31,12,8,7,DK,1,INK)+P('M24 24c6 5 6 8 5 11-1 4-8 4-10 0-1-3 0-5 2-6 0 2 1 3 2 3-1-3-1-5 1-8z',GD)],
 // оружие
 knife:['#c8d4e4',G(P('M24 3c6 6 7 14 5 25h-9V9z',ST,INK)+P('M24 6v21','','#ffffff',1.2)+R(14,27,20,4,GD,1.5,INK)+R(20,31,8,13,'#3a2a24',2,INK)+P('M20 35h8M20 39h8','',RD,1.4),38)],
 katana:['#e8263c',G(P('M23 33C21 20 24 9 32 2c-3 9-5 19-4 31z','#dfe8f4',INK)+P('M24 30c-1-11 1-19 6-25','','#ffffff',1)+C(25.500,34,4,GD,INK)+R(23,36,5,11,'#1a0c10',1.5,RD),36)],
 axe:['#ff6a5a',G(R(22,6,5,40,WD,2,INK)+P('M26 8c7-1 13 2 16 6-2 8-7 12-16 11z','#c02030',INK)+P('M41 14c-2 7-6 10-13 10','',ST,2.400)+P('M23 10l-9 4v4l9 3z',DK,INK)+P('M22 36h5M22 40h5','',INK,1.4),35)],
 hammer:['#ff8a50',G(R(21.500,14,5,32,WD,2,INK)+R(8,5,32,16,'#6a7890',3,INK)+R(8,5,6,16,RD,2)+R(34,5,6,16,RD,2)+P('M17 9h14','',ST,2)+R(20,38,8,8,'#2a1a14',2,INK),30)],
 scythe:['#c07aff',G(R(27,7,4,40,'#3a2430',2,INK)+P('M31 8C20 2 8 6 3 22c8-9 17-9 28-5z','#8a40c8',INK)+P('M5 19c7-9 16-11 25-6','','#f0dcff',1.6)+R(26,9,6,8,GD,1.5,INK)+P('M31 28h6','',ST,3),22)],
 pistol:['#c8d4e4',P('M7 13h33v10H27l-2 4h-4l1-4h-3l-4 17H6l4-18-3-2z','#6a7890',INK)+P('M9 16h29','',ST,1.6)+P('M20 27c1 4 7 3 7-4','',ST,1.6)+P('M9 30l7 1M8 35l7 1','',INK,1.6)+R(36,10,3,3,RD,0)],
 rifle:['#ffc060',P('M3 24l9-5h10v-4h12v4h4v2h7v4h-13l-2 4h-4l4 12h-6l-4-12h-3l-2 7h-5l2-7-9 4z','#5a6678',INK)+P('M13 22h22','',ST,1.6)+P('M24 15v-3h7v3','',GD,1.6)+P('M3 24l9-5v8l-9 4z',WD,INK)],
 shotgun:['#ff8a50',P('M2 30l12-10h6v-3h26v5H22v2h-2l-4 6-10 6z','#5a6678',INK)+P('M2 30l12-10 3 7-11 9z',WD,INK)+R(26,22,13,6,WD,2,INK)+P('M29 23v4M33 23v4M37 23v4','',INK,1.3)+P('M22 19h23','',ST,1.6)],
 crossbow:['#a8c860',G(R(21,12,6,32,WD,2,INK)+P('M4 20C14 6 34 6 44 20','','#6a7890',4.500)+P('M4 20l20 9 20-9','',ST,1.3)+R(23,4,2,26,ST,0)+P('M24 1l3.500 7h-7z',RD)+P('M27 34h6',RD,DK,2),30)],
 rail:['#50e0ff',G(R(4,19,40,4,'#4a5668',1,INK)+R(4,28,40,4,'#4a5668',1,INK)+R(8,23,34,5,'#50e0ff',1,INK)+R(2,18,12,18,'#2a3444',3,INK))],
 saw:['#ff6a5a',G(R(4,18,17,18,'#c02030',3,INK)+R(20,22,24,10,ST,5,INK)+P('M22 21l3-4 3 4 3-4 3 4 3-4 3 4M22 33l3 4 3-4 3 4 3-4 3 4 3-4','',INK,2)+R(8,10,11,9,DK,2,INK))],
 plasma:['#8aff50',G(R(6,19,26,14,'#3a4a30',4,INK)+P('M14 33l-3 9h8l2-9','#2a3420',INK)+P('M32 21h10v10H32z','#4a5668',INK)+P('M20 8a8 8 0 1 1-.1 0z','#8aff50',INK)+P('M43 26h4','',ST,3))],
 flamer:['#ff8a30',P('M4 26h24v-4h6v12H24l-3 9h-6l2-9H4z','#4a5668',INK)+R(5,15,18,11,'#b8301c',5,INK)+P('M9 18h9','','#ff9a80',1.6)+P('M34 24h5','',ST,3)+P('M37 24c1-5 5-4 5-10 4 4 5 9 3 12-2 4-7 3-8-2z','#ff8a20')+P('M39 24c1-2 3-2 3-5 2 3 2 5 1 6s-3 1-4-1z',GD)],
 // реликвии
 amulet:['#eadfc4',P('M13 5c2 9 6 13 11 14 5-1 9-5 11-14','',WD,2.200)+[14,34].map(x=>C(x,13,2,'#8a5a30',INK,1)).join('')+P('M24 17l11 9-3 13-8 5-8-5-3-13z','#e4d6b4',INK)+C(20,28,3,INK)+C(28,28,3,INK)+P('M24 31l-2 4h4zM19 39h10','',INK,1.6)+C(24,21,2,RD)],
 fang:['#a8e84a',G(P('M15 5c5 5 6 12 4 23h-7V10z','#c8e8a0',INK)+R(9,28,13,4,GD,1.5,INK)+R(13,32,5,11,'#2a3418',1.5,INK),18)+G(P('M33 5c-5 5-6 12-4 23h7V10z','#c8e8a0',INK)+R(26,28,13,4,GD,1.5,INK)+R(30,32,5,11,'#2a3418',1.5,INK),-18)+P('M24 8c3 5 4 8 0 9s-3-4 0-9M39 36c2 3 3 6 0 6s-2-3 0-6','#8cd020',INK,1)],
 scanner:['#50e0c0',R(9,12,30,30,'#24303e',5,INK)+C(24,25,11,'#08241c','#50e0c0')+C(24,25,5.500,'','#2a8a74',1)+P('M24 25l8-7','','#8affe0',2)+C(28,30,1.800,GD)+C(19,21,1.200,'#8affe0')+P('M14 12V4','',ST,2.400)+C(14,4,2,RD)+[15,22,29].map(x=>R(x,37,4,2.500,DK,1)).join('')],
 breath:['#ff6a8a',P('M24 40C11 32 7 24 10 17c3-7 11-7 14-1 3-6 11-6 14 1 3 7-1 15-14 23z','#c0203a',INK)+P('M5 26h10l3-7 6 15 4-11 2 3h13','','#ffffff',2.400)+P('M9 9c3-4 9-5 13-3M39 9c-3-4-9-5-13-3','','#ffb0c0',1.800)],
 // прочее
 chest:['#ffd66a',P('M8 22c0-8 6-12 16-12s16 4 16 12z','#8a5a30',INK)+R(8,22,32,18,'#6a4020',2,INK)+P('M8 22h32M15 11v29M33 11v29','',GD,2.400)+R(20,19,8,9,GD,1.5,INK)],
 cloth_w:['#d8c8a8',''],
 ab:['#ffd66a',P('M28 4L11 27h10l-3 17 19-25H26z',GD,INK)],
 gunskin:['#ffd66a',P('M9 15h30v9H27l-3 16h-9l3-16H9z','#d8a018',INK)+P('M11 18h26','','#fff0b0',1.6)+P('M39 30l2 5 5 2-5 2-2 5-2-5-5-2 5-2z','#fff0b0')],
 unknown:['#9fb0c4',C(24,24,12,'',ST,3)]};
const hex=c=>'#'+c.toString(16).padStart(6,'0');
// одежда и облики: фигурка в цветах облика и особая примета
function coat(j,pants,band,extra='',acc){return[acc||band,extra.startsWith('<!--back-->')?extra+figure(j,pants,band):figure(j,pants,band)+extra]}
const figure=(j,pants,band)=>P('M17 29l-1 15h6l2-11 2 11h6l-1-15z',pants,'#8a96a8',1.1)+P('M15 17l-7 5 3 13 4-2-1-9 3 7h14l3-7-1 9 4 2 3-13-7-5-5-2h-8z',j,'#aab6c8',1.2)+C(24,10,7,'#101218','#aab6c8',1.2)+R(17.500,8,13,3.400,band,1);
const EXTRA={
 base:'',
 ash:['ember',P('M30 17l8 26-7-4z','#3a3a44',INK)+[[9,12],[39,9],[41,31],[7,39]].map(([x,y],i)=>C(x,y,i%2?1.600:1.100,'#ff8a20')).join('')],
 blood:['hood',P('M15 13c0-8 4-11 9-11s9 3 9 11l-4-5h-10z','#6a0a12',INK)+[0,1,2,3,4].map(i=>C(17+i*3.500,19+i*2.200,1.700,'','#b8c0c8',1.200)).join('')],
 dawn:['halo',`<ellipse cx="24" cy="3.500" rx="8" ry="2.600" fill="none" stroke="#ffe070" stroke-width="2"/>`+P('M15 17l-7 3 7 3zM33 17l7 3-7 3z','#e8b830',INK)+C(24,23,2.600,'#fff0a0')],
 stalker:['mask',C(21,10,2.600,'#a8e070',INK)+C(27,10,2.600,'#a8e070',INK)+R(20.500,13,7,6,'#2a3420',2.500,INK)+R(33,19,7,14,'#4a3c20',3,INK)],
 medic:['beak',P('M23 10l-13 9 14-3z','#e8e0d0',INK)+R(14,3,20,3,'#14171c',1,'#8a96a8')+R(19,0,10,4,'#14171c',1)+cross(29,24,3.600,RD)],
 hazmat:['suit',R(16,5,16,10,'#b8900a',5,INK)+R(18,7.500,12,5,'#8ad8ff',2)+C(24,24,4,'#101010')+P('M24 24l-3-3h6zM24 24l-3 3h6z',GD)],
 guard:['armor',P('M15 17l-10 1 3 10 8-5zM33 17l10 1-3 10-8-5z','#3a4a68','#8ac8ff',1.200)+R(18,19,12,11,'#222c40',2,'#60c8ff')+C(24,24.500,3.400,'#bff0ff')],
 night:['wings','<!--back-->'+P('M17 19L2 8l3 14-3 5 8 1-2 9 12-9zM31 19L46 8l-3 14 3 5-8 1 2 9-12-9z','#3a0c48','#a050d0',1.200)],
 devour:['horns',P('M19 6C13 6 11 3 11 0c4 1 8 2 10 4zM29 6c6 0 8-3 8-6-4 1-8 2-10 4z','#ff2030',INK)+P('M8 20L3 40l7-16zM40 20l5 20-7-16z','#c01020')+P('M24 18v13M19 21l10 6M29 21l-10 6','','#ff1830',1.800)+C(24,24.500,19,'','#ff1830',.8)]};
function skinArt(k){const s=window.SKINS?.list[k];if(!s)return coat('#2a2c34','#101218',RD);const p=s.pal,e=EXTRA[k]?.[1]||'';
 return coat(k==='base'?'#24262e':hex(p[1]),k==='base'?'#14161c':hex(p[2]),hex(p[4]<0x202020?0xb41622:p[4]),e,k==='devour'?'#ff1830':k==='base'?'#8fa0b8':null)}
let uid=0;const cache={};
function art(id){if(id.startsWith('skin:'))return skinArt(id.slice(5));
 if(id.startsWith('wear:')){const w=typeof WEAR!=='undefined'&&WEAR[id.slice(5)];return w?coat(hex(w[2]),'#14161c',hex(w[3])):skinArt('base')}
 if(id.startsWith('gunskin:')){const s=typeof SKIN!=='undefined'&&SKIN[id.slice(8)];const[a,b]=ART.gunskin;return s&&id!=='gunskin:gold'?[a,b.replace('#d8a018',id==='gunskin:red'?'#a01020':'#2a3040')]:[a,b]}
 return ART[id]||ART.unknown}
window.ICON=function(id){let c=cache[id];if(!c){const[acc,body]=art(id);c=cache[id]=[acc,body]}
 const[acc,body]=c,g='ig'+(++uid);
 return`<svg viewBox="0 0 48 48" aria-hidden="true"><defs><radialGradient id="${g}" cx=".5" cy=".55" r=".65"><stop offset="0" stop-color="${acc}" stop-opacity=".34"/><stop offset="1" stop-color="#080a10"/></radialGradient></defs><rect x=".7" y=".7" width="46.6" height="46.6" rx="10" fill="#080a10"/><rect x=".7" y=".7" width="46.6" height="46.6" rx="10" fill="url(#${g})" stroke="${acc}" stroke-opacity=".65" stroke-width="1.4"/><g transform="${/^(skin|wear):/.test(id)?'translate(1 1.500) scale(.955)':'translate(3.600 3.600) scale(.85)'}">${body}</g></svg>`};

// ---------- что за вещь по названию ----------
const MATS={'металлолом':'scrap','тряпки':'cloth','химия':'chem','детали':'part','ядро мутанта':'core','чёрная сталь':'steel','осколок души':'soul','кость мутанта':'bone','микросхема':'wire','яд':'venom','сердце чистого':'heart','аптечка':'med','бинт':'bandage','патроны':'pammo','граната':'gren','монет':'chest'};
const AMMO={pistol:'pammo',rifle:'rammo',shotgun:'sammo',crossbow:'bolts',flamer:'fuel',rail:'rammo',plasma:'fuel'};
const low=s=>s.toLowerCase().replace(/ё/g,'е').trim();
const NAMES=Object.fromEntries(Object.entries(MATS).map(([n,k])=>[low(n),k]));
const starts=(t,n)=>t.startsWith(n)&&!/[а-яa-z]/.test(t[n.length]||'');
function idOf(title){const t=low(title);
 let m=t.match(/^патроны:\s*(.+?)(\s*[×x]\s*\d+)?$/);if(m){const k=Object.keys(WPN).find(k=>low(WPN[k].n)===m[1]);return AMMO[k]||'pammo'}
 m=t.match(/«(.+?)»/);const q=m?m[1]:t;
 const skins=window.SKINS?.list||{};for(const k in skins)if(low(skins[k].n)===q)return'skin:'+k;
 const w=Object.keys(WPN).sort((a,b)=>WPN[b].n.length-WPN[a].n.length).find(k=>starts(t,low(WPN[k].n)));if(w)return ART[w]?w:'knife';
 if(typeof WEAR!=='undefined')for(const k in WEAR)if(low(WEAR[k][0])===t)return'wear:'+k;
 if(typeof SKIN!=='undefined')for(const k in SKIN)if(low(SKIN[k][0])===t)return'gunskin:'+k;
 for(const n in NAMES)if(starts(t,n))return NAMES[n];
 if(t.startsWith('гранат'))return'gren';if(t.startsWith('перевязк'))return'bandage';if(t.startsWith('бронеплас')||t.startsWith('бронежил'))return'armor';
 const extra={'костяной оберег':'amulet','ядовитые клинки':'fang','сканер хлама':'scanner','второе дыхание':'breath','разобрать металлолом':'part','выварить тряпки':'chem','сцедить яд':'venom','спаять микросхему':'wire','собрать сердце':'heart'};
 for(const n in extra)if(starts(t,low(n)))return extra[n];
 if(t.includes('сундук'))return'chest';
 if(typeof AB!=='undefined'&&Object.values(AB).some(a=>starts(t,low(a.n))))return'ab';
 return null}
window.ICON.of=idOf;

// ---------- вставка в окна ----------
const css=document.createElement('style');css.textContent=`
x-c{display:inline-block;white-space:nowrap}x-ic{display:block;width:46px;height:46px;line-height:0}x-ic svg,x-mi svg{width:100%;height:100%;display:block}
x-mi{display:inline-block;width:19px;height:19px;line-height:0;vertical-align:-5px;margin-right:3px;text-transform:none}
#pinv .it.pic,#goods button.pic{grid-template-columns:46px minmax(0,1fr);column-gap:10px;grid-auto-flow:row}
#pinv .it.pic>x-ic,#goods button.pic>x-ic{grid-column:1;grid-row:1/span 3;align-self:start}
#pinv .it.pic>:not(x-ic),#goods button.pic>:not(x-ic){grid-column:2}
#pinv .it.pic.skin{grid-template-columns:58px minmax(0,1fr)}#pinv .it.pic.skin>x-ic{width:58px;height:58px}
#pinv h4 x-mi{width:22px;height:22px;vertical-align:-7px}
#junk x-mi{width:26px;height:26px;vertical-align:-8px}`;
document.head.append(css);
const icon=(tag,id)=>{const e=document.createElement(tag);e.innerHTML=ICON(id);return e};
const RX=new RegExp('(?<![а-яё])('+Object.keys(MATS).sort((a,b)=>b.length-a.length).join('|')+')(?![а-яё])','gi');
// значки перед названиями материалов внутри строки (цена рецепта, добыча)
function chips(box){if(!box||box.querySelector('x-mi'))return;for(const node of[...box.childNodes]){if(node.nodeType!==3)continue;const s=node.data;RX.lastIndex=0;let m,at=0,out=null;
  while(m=RX.exec(s)){if(m[1].toLowerCase()==='монет')continue;out||=document.createDocumentFragment();
   // значок, название и количество держатся вместе: «+2 металлолом», «тряпки 2/2», «Яд: 4»
   let i=m.index,j=m.index+m[1].length;const n=s.slice(at,i).match(/[+]\d+\s$/);if(n)i-=n[0].length;
   const tail=s.slice(j).match(/^:? [×]?\d+(\/\d+)?,?/);if(tail)j+=tail[0].length;
   const w=document.createElement('x-c');w.append(icon('x-mi',MATS[m[1].toLowerCase()]),s.slice(i,j));out.append(s.slice(at,i),w);at=j}
  if(out){out.append(s.slice(at));node.replaceWith(out)}}}
function card(c){if(c.firstElementChild?.tagName!=='X-IC'){const b=c.querySelector(':scope>b');const id=b&&idOf(b.textContent);if(id){c.prepend(icon('x-ic',id));c.classList.add('pic');if(/^(skin|wear):/.test(id))c.classList.add('skin')}}
 chips(c.querySelector(':scope>em'))}
const inv=$('pinv'),goods=$('goods'),junk=$('junk');
function watch(box,fn){if(!box)return;new MutationObserver(fn).observe(box,{childList:true,subtree:true});fn()}
watch(inv,()=>{for(const c of inv.querySelectorAll('.it'))card(c);for(const h of inv.querySelectorAll('h4'))if(h.textContent.includes(':'))chips(h)});
watch(goods,()=>{for(const c of goods.querySelectorAll(':scope>button'))card(c)});
watch(junk,()=>chips(junk));
})();
