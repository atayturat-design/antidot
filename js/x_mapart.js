// Рисунки на карте города: у каждого района своя примета, а закрытые затянуты заразой.
// Всё рисуется один раз вместе с основой карты, в игре это ничего не стоит.
(()=>{
const INK='#0d0a0b',BONE='#e8dcc4',ROOF='#b8473c',GLASS='#ffd66a',GREEN='#5f9a52',DARK='#2f5a34',BLUE='#5fa8c8',RUST='#c8803c',GRAY='#9a948c';
function kit(x){
 const paint=(f,s=2.5)=>{if(s){x.strokeStyle=INK;x.lineWidth=s*2;x.stroke()}x.fillStyle=f;x.fill()};
 const poly=(f,...p)=>{x.beginPath();for(let i=0;i<p.length;i+=2)x[i?'lineTo':'moveTo'](p[i],p[i+1]);x.closePath();paint(f)};
 const box=(f,a,b,w,h)=>{x.beginPath();x.rect(a,b,w,h);paint(f)};
 const disc=(f,a,b,r,ry=r,s)=>{x.beginPath();x.ellipse(a,b,r,ry,0,0,7);paint(f,s)};
 const line=(col,w,...p)=>{x.beginPath();for(let i=0;i<p.length;i+=2)x[i?'lineTo':'moveTo'](p[i],p[i+1]);x.strokeStyle=col;x.lineWidth=w;x.stroke()};
 const windows=(a,b,cols,rows,dx=8,dy=9)=>{for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){x.fillStyle=(i*7+j*5)%4?'#2a2430':GLASS;x.fillRect(a+i*dx,b+j*dy,4,5)}};
 const house=(a,b,w,h,wall=BONE,roof=ROOF)=>{box(wall,a,b,w,h);poly(roof,a-3,b,a+w/2,b-h*.7,a+w+3,b);box('#4a3020',a+w/2-3,b+h-9,6,9)};
 const pine=(a,b,s=1)=>{box('#5a3a20',a-2*s,b,4*s,6*s);poly(DARK,a-11*s,b+1,a,b-15*s,a+11*s,b+1);poly(GREEN,a-8*s,b-8*s,a,b-23*s,a+8*s,b-8*s)};
 return{paint,poly,box,disc,line,windows,house,pine}}
const ART={
 hosp({box,windows}){box(BONE,-34,-12,68,36);box(BONE,-14,-28,28,16);box('#d0152c',-4,-27,8,14);box('#d0152c',-7,-24,14,8);windows(-28,-5,3,2);windows(10,-5,3,2);box('#4a3020',-6,10,12,14)},
 park({disc,line,pine}){line('#c8b890',5,-42,22,-14,6,10,14,42,-10);disc(BLUE,8,-6,18,11);line('#cfeaf4',2,0,-8,10,-8);pine(-28,0);pine(-16,22,.8);pine(30,16)},
 ind({box,poly,disc,windows}){for(const[a,h]of[[8,46],[24,36]]){box(RUST,a,16-h,10,h);box(BONE,a,20-h,10,4)}
  for(const[a,b,r]of[[16,-36,7],[24,-44,9],[36,-46,7]])disc('#8a8288',a,b,r,r,1.5);poly('#8a6a58',-36,22,-36,-6,-22,4,-22,-6,-8,4,-8,-6,6,4,38,4,38,22);windows(-30,10,8,1)},
 res({box,windows}){for(const[a,b,h]of[[-36,-20,44],[-10,-30,54],[16,-12,36]]){box('#a8a4b0',a,b,21,h);windows(a+4,b+5,2,(h-8)/9|0,9)}},
 hub({disc,box,line}){box('#6a645a',-26,8,52,16);for(const b of[12,17,21])line(INK,1.5,-22,b,22,b);disc('#d0152c',0,-12,19);line('#fff',5,-10,-3,-8,-21,0,-9,8,-21,10,-3)},
 mart({box,poly}){for(const[a,b,col]of[[-36,-14,'#d0452c'],[6,-20,'#2c8a6a'],[-16,8,'#d09a20']]){box('#6a4a2a',a+2,b+10,28,12);for(let i=0;i<5;i++)poly(i%2?BONE:col,a+i*6.4,b,a+(i+1)*6.4,b,a+(i+1)*6.4,b+9,a+i*6.4+3.2,b+13,a+i*6.4,b+9)}},
 school({box,poly,line,windows}){box('#d8b878',-36,-6,72,30);poly(ROOF,-14,-6,0,-22,14,-6);line(BONE,2.5,0,-22,0,-40);poly('#d0152c',1,-40,16,-36,1,-31);windows(-31,0,3,2);windows(13,0,3,2);box('#4a3020',-6,8,12,16)},
 depot({box,disc}){for(const[a,b,col]of[[-34,-18,'#d09a20'],[-18,6,'#3c7a9a']]){box(col,a,b,54,19);for(let i=0;i<4;i++)box('#cfe4ee',a+4+i*11,b+4,8,7);disc(INK,a+12,b+20,5);disc(INK,a+42,b+20,5)}},
 port({box,poly,line}){line(INK,8,-24,24,-24,-32,22,-32);line('#e8a020',4,-24,24,-24,-32,22,-32);line(BONE,1.5,14,-32,14,-12);box(RUST,8,-12,13,9);
  poly('#c8403c',-16,8,40,8,30,24,-8,24);box(BONE,18,-2,14,10);line('#bfe4f4',2.5,-40,30,-30,27,-20,30,-10,27,0,30,10,27,20,30,30,27,40,30)},
 forest({pine}){pine(-24,4,1.2);pine(22,0,1.3);pine(0,-6,1.5);pine(-10,22);pine(14,22,1.1)},
 rangers({house,pine,line}){pine(-30,8,1.2);pine(30,12);house(-12,0,26,22,'#8a6038','#3a6a3a');line(INK,1.5,-10,8,12,8);line(INK,1.5,-10,15,-5,15)},
 stadium({disc,line,box}){disc('#c8c0b0',0,0,40,29);disc('#b85a3c',0,0,33,22);box('#3f8a48',-24,-13,48,26);line('#fff',1.5,0,-13,0,13);line('#fff',1.5,-24,-6,-17,-6,-17,6,-24,6);line('#fff',1.5,24,-6,17,-6,17,6,24,6);disc('#3f8a48',0,0,5,5,0);line('#fff',1,-5,0,0,-5,5,0,0,5,-5,0)},
 tower({poly,line,disc}){poly('#d8d0d8',-15,28,-3,-30,3,-30,15,28,7,28,0,0,-7,28);for(const[b,w]of[[14,10],[-2,7],[-16,5]])line('#c8303c',3,-w,b,w,b);disc('#ff4a5a',0,-34,5);for(const r of[12,20])for(const s of[-1,1])line('#e0c0ff',2,s*r*.7,-34-r*.6,s*r,-34,s*r*.7,-34+r*.6)},
 labz({poly,disc,box}){poly('#d8f4ee',-8,-30,8,-30,8,-10,26,22,-26,22,-8,-10);poly('#4ae0a0',-17,6,17,6,25,21,-25,21);box('#8aa8a0',-11,-34,22,6);for(const[a,b,r]of[[-5,12,4],[8,15,3],[1,-1,2.5]])disc('#d8fff0',a,b,r,r,1)},
 avenue({box,line,poly}){line(INK,7,-22,28,-22,4);line(INK,7,22,28,22,4);box('#2c6a9a',-36,-22,72,28);line('#fff',3.5,-24,-8,16,-8);poly('#fff',12,-16,28,-8,12,0)},
 bridgez({box,line}){box(BLUE,-42,8,84,20);box(GRAY,-42,-2,84,10);for(const a of[-30,-4,22])box(GRAY,a,8,8,18);line(BONE,3,-42,-2,-26,-24,0,-6,26,-24,42,-2);for(const a of[-26,26])line(BONE,4,a,-26,a,-2)},
 garages({box,poly,line}){for(let i=0;i<3;i++){const a=-40+i*27;box('#a87850',a,-8,25,30);poly('#6a5a50',a-1,-8,a+4,-16,a+21,-16,a+26,-8);box(['#3c6a7a','#7a3c34','#5a6a3c'][i],a+4,0,17,22);for(const b of[6,11,16])line(INK,1,a+4,b,a+21,b)}},
 clinic({box,disc,windows}){box('#b8bcd8',-30,-10,60,34);windows(-24,-3,6,2);box('#4a3a60',-6,10,12,14);disc('#f0e8c0',0,-26,13);disc('#4a4a70',6,-30,11,11,0)},
 graves({box,line,disc}){for(const[a,b]of[[-28,-8],[24,-14],[2,14]]){line(INK,8,a,b+16,a,b-14);line(INK,8,a-9,b-6,a+9,b-6);line(BONE,4,a,b+15,a,b-13);line(BONE,4,a-8,b-6,a+8,b-6)}for(const[a,b]of[[-6,-12],[-24,20],[26,14]]){disc(GRAY,a,b,7);box(GRAY,a-7,b,14,9)}},
 burnz({box,poly}){box('#3a2420',-32,0,22,24);box('#3a2420',10,-6,24,30);for(const[a,b,s]of[[-21,0,1],[22,-6,1.2],[0,20,1.5]]){poly('#ff5a1c',a-10*s,b,a-8*s,b-14*s,a-3*s,b-9*s,a+1,b-26*s,a+6*s,b-10*s,a+10*s,b-15*s,a+10*s,b);poly(GLASS,a-5*s,b,a,b-13*s,a+5*s,b)}},
 home({house,line}){house(-36,-2,24,20);house(10,-10,26,22,'#c8b8d0','#5a4a8a');house(-10,14,20,16,'#e0c8a0','#4a7a5a');line(GRAY,2,-40,34,-14,34)},
 private({house,line,pine}){house(-20,-8,32,26,'#e0c890');pine(28,10);for(let a=-38;a<=38;a+=9)line('#c8a060',3,a,20,a,32);line('#c8a060',2,-40,25,40,25)},
 freight({box,line,disc}){for(const b of[-20,4,28]){line(INK,3,-42,b,42,b);for(let a=-40;a<=40;a+=8)line('#7a5a40',2,a,b-3,a,b+3)}for(const[a,b,col]of[[-38,-18,'#a84a34'],[2,-18,'#4a6a50'],[-20,6,'#6a5a80']]){box(col,a,b-14,34,15);for(const u of[8,17,26])line(INK,1,a+u,b-14,a+u,b+1);disc(INK,a+7,b+2,3.5);disc(INK,a+27,b+2,3.5)}},
 docks({box,line,disc}){for(const[a,b,col]of[[-38,6,'#c8503c'],[-10,6,'#3c8a7a'],[18,6,'#d09a20'],[-24,-10,'#4a6ab0']]){box(col,a,b,27,15);for(const u of[7,14,21])line(INK,1,a+u,b,a+u,b+15)}
  disc(BONE,18,-31,5);line(BONE,4,18,-27,18,-6);line(BONE,3,10,-22,26,-22);line(BONE,4,6,-14,10,-7,18,-5,26,-7,30,-14)},
 dump({poly,disc}){poly('#7a7048',-40,24,-26,0,-16,8,-2,-18,12,2,22,-6,40,24);for(const[a,b]of[[-20,18],[18,20],[2,4]]){disc(INK,a,b,8);disc(GRAY,a,b,3,3,0)}poly(RUST,-8,-18,-2,-30,8,-24,4,-14);poly(BLUE,24,6,34,2,32,14)}};
function lock(x,a,b){x.lineWidth=7;x.strokeStyle=INK;x.beginPath();x.arc(a,b-6,8,Math.PI,0);x.stroke();x.lineWidth=3.5;x.strokeStyle=BONE;x.stroke();x.fillStyle=BONE;x.strokeStyle=INK;x.lineWidth=2.5;x.fillRect(a-12,b-6,24,19);x.strokeRect(a-12,b-6,24,19);x.fillStyle=INK;x.fillRect(a-2,b,4,8)}
// x — холст карты, toMap переводит метры в пиксели, outline обводит район (с отступом в метрах)
window.MAPART=(x,D,unlocked,toMap,outline)=>{const k=kit(x);let q=11;const R=()=>(q=q*48271%2147483647)/2147483647;
 for(const d of D){const open=unlocked(d),[u,v]=toMap(d.cx,d.cz+5);
  x.save();x.translate(u,v);x.scale(1.12,1.12);if(!open)x.globalAlpha=.65;x.lineJoin=x.lineCap='round';ART[d.id]?.(k,x);x.restore();
  if(open){x.save();outline(d,2.5);x.strokeStyle='#ffe9c066';x.lineWidth=2.5;x.stroke();x.restore();continue}
  // зараза: ядовитый туман, оградительная лента и замок
  x.save();outline(d,1);x.clip();
  for(let i=0;i<9;i++){const[a,b]=toMap(d.x0+R()*(d.x1-d.x0),d.z0+R()*(d.z1-d.z0)),r=24+R()*34,g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,'#8ac83a3c');g.addColorStop(1,'#8ac83a00');x.fillStyle=g;x.fillRect(a-r,b-r,r*2,r*2)}
  x.restore();
  x.save();outline(d,3);x.lineWidth=5;x.strokeStyle=INK;x.stroke();x.lineWidth=3;x.strokeStyle='#d8a820';x.setLineDash([9,9]);x.stroke();x.restore();
  x.save();x.translate(u,v+42);x.scale(.75,.75);lock(x,0,0);x.restore()}
 // роза ветров в море
 const[a,b]=[x.canvas.width-42,x.canvas.height-44];x.save();x.translate(a,b);x.lineJoin='round';
 for(let i=0;i<4;i++){k.poly(i?BONE:'#d0152c',0,-24,6,-6,0,0,-6,-6);x.rotate(Math.PI/2)}k.disc(GLASS,0,0,4);x.restore()};
})();
