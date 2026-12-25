// Местность на карте города: у каждого района свой узор — кроны, крыши, рельсы, причалы.
// Узор задан в метрах и изгибается вместе с районом; рисуется один раз вместе с основой карты.
(()=>{
const TAU=Math.PI*2;
// x — холст карты, toMap переводит метры в пиксели
window.MAPART=(x,D,unlocked,toMap,outline)=>{let q=11;const R=()=>(q=q*48271%2147483647)/2147483647;
 for(const d of D){const W=d.x1-d.x0,H=d.z1-d.z0,cx=d.cx,cz=d.cz;
  const path=pts=>{x.beginPath();pts.forEach(([a,b],i)=>x[i?'lineTo':'moveTo'](...toMap(a,b)))};
  const curve=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n));
  const line=(col,w,a,b,c,e,dash)=>{path(curve(10,t=>[a+(c-a)*t,b+(e-b)*t]));x.strokeStyle=col;x.lineWidth=w;x.setLineDash(dash||[]);x.stroke();x.setLineDash([])};
  const stroke=(col,w,pts,dash)=>{path(pts);x.strokeStyle=col;x.lineWidth=w;x.setLineDash(dash||[]);x.stroke();x.setLineDash([])};
  const fill=(col,pts)=>{path(pts);x.closePath();x.fillStyle=col;x.fill()};
  const rect=(col,a,b,w,h)=>fill(col,[[a,b],[a+w/2,b],[a+w,b],[a+w,b+h/2],[a+w,b+h],[a+w/2,b+h],[a,b+h],[a,b+h/2]]);
  const oval=(col,a,b,rx,rz,wob=0)=>fill(col,Array.from({length:22},(_,i)=>{const t=i/22*TAU,l=1+(R()-.5)*wob;return[a+Math.cos(t)*rx*l,b+Math.sin(t)*rz*l]}));
  const dots=(cols,n,r0,r1)=>{for(let i=0;i<n;i++){const[u,v]=toMap(d.x0+R()*W,d.z0+R()*H);x.fillStyle=cols[i%cols.length];x.beginPath();x.arc(u,v,r0+R()*(r1-r0),0,TAU);x.fill()}};
  // ряды построек: шаг sx×sz метров, f рисует одну
  const grid=(sx,sz,f)=>{let j=0;for(let b=d.z0+3;b<d.z1-sz+2;b+=sz,j++){let i=0;for(let a=d.x0+3;a<d.x1-sx+2;a+=sx,i++)f(a,b,i,j)}};
  const pick=a=>a[R()*a.length|0];
  const ART={
   forest(){dots(['#14301a','#2c5a30','#3c7040'],260,3,8)},
   rangers(){dots(['#1c3c1c','#3a6434','#4c7a3c'],130,3,7);for(let i=0;i<3;i++)oval('#8a7a4a',d.x0+R()*W,d.z0+R()*H,6,5,.5);stroke('#c8b080',3,curve(30,t=>[d.x0+W*t,cz+Math.sin(t*7)*11]),[7,5]);stroke('#c8b080',3,curve(20,t=>[cx+Math.sin(t*5)*8,d.z0+H*t]),[7,5])},
   park(){dots(['#1e4a26','#3c7a3c'],110,3,7);oval('#2c7a94',cx+9,cz+7,12,9,.4);oval('#4aa0b4',cx+9,cz+7,8,6,.3);oval('#c8b890',cx-8,cz-6,4,4);for(let k=0;k<5;k++){const t=k*TAU/5+.4;stroke('#c8b890',3,curve(12,s=>[cx-8+Math.cos(t+s*.8)*s*32,cz-6+Math.sin(t+s*.8)*s*32]))}},
   hosp(){for(let i=0;i<4;i++)oval('#3a6a4a',d.x0+R()*W,d.z0+R()*H,6,5,.4);for(const[a,b,w,h]of[[-18,-12,36,8],[-4,-20,8,36],[-20,9,14,9],[8,9,14,9]])rect('#b0a8d0',cx+a,cz+b,w,h);oval('#d8d0f0',cx+15,cz-13,7,7);oval('#3a3660',cx+15,cz-13,5,5)},
   ind(){for(let i=0;i<7;i++){const a=d.x0+6+R()*(W-12),b=d.z0+6+R()*(H-12),r=2.5+R()*3;oval('#20100c',a+1.5,b+1.5,r,r);oval(pick(['#b87040','#8a8080','#c89860']),a,b,r,r);oval('#00000040',a,b,r*.4,r*.4)}for(let i=0;i<3;i++){const b=d.z0+8+i*13;stroke('#d8a060',2.5,[[d.x0,b],[cx-8+i*6,b],[cx-8+i*6,b+9],[d.x1,b+9]])}},
   res(){grid(15,14,(a,b)=>{const c=pick(['#8a90a8','#a8a0a0','#707c98']),k=R()*3|0;rect(c,a,b,11,3.5);rect(c,a,b,3.5,10);if(k)rect(c,a+7.5,b,3.5,10);if(k>1)oval('#3c6444',a+5.5,b+7,2,2,.4)})},
   hub(){for(const r of[21,15,9])oval(r%2?'#6a6048':'#585040',cx,cz,r,r);for(let k=0;k<10;k++){const t=k*TAU/10;line('#8a7c5c',2,cx,cz,cx+Math.cos(t)*26,cz+Math.sin(t)*26)}oval('#c8a868',cx,cz,3.5,3.5)},
   mart(){grid(7,8,(a,b,i,j)=>{if(R()<.2)return;rect(pick(['#c8503c','#d8a030','#3c8a70','#d8ccb0','#5a70a8']),a+R(),b+(j%2)*1.5,5,4)})},
   school(){oval('#b0603c',cx+8,cz+8,15,10);oval('#4a8450',cx+8,cz+8,11,6.5);line('#ffffff90',1.5,cx+8,cz+2,cx+8,cz+14);rect('#c8b890',cx-22,cz-14,34,8);rect('#c8b890',cx-22,cz-14,9,24);rect('#8a98a8',cx+15,cz-16,8,10)},
   depot(){rect('#2a2a26',d.x0+4,d.z0+6,W-8,H-12);for(let b=d.z0+10;b<d.z1-10;b+=11)for(let a=d.x0+8;a<d.x1-8;a+=5){line('#d8d0a060',1.5,a,b,a+2,b+6);if(R()<.4)rect(pick(['#d09a20','#3c7a9a','#a8a49c','#a84a3c']),a+1.2,b,2.6,7)}},
   port(){fill('#163c54',[[d.x1,d.z0],[d.x1,d.z1],[cx-6,d.z1],[cx+4,d.z1-13],[cx+2,cz+2],[cx+13,cz-9],[cx+16,d.z0]]);for(let i=0;i<4;i++)line('#a89878',5,cx+2+i,d.z0+9+i*11,d.x1-4-R()*6,d.z0+9+i*11);for(let i=0;i<22;i++)rect(pick(['#c8503c','#3c8a7a','#d09a20','#4a6ab0']),d.x0+4+R()*W*.4,d.z0+6+R()*(H-12),6,2.6)},
   stadium(){oval('#8a8c94',cx,cz,23,19);oval('#4a4c58',cx,cz,19,15);oval('#b0603c',cx,cz,15,11);oval('#3f8a48',cx,cz,11,8);line('#ffffffa0',1.5,cx,cz-8,cx,cz+8);grid(11,H-8,(a,b)=>{for(let k=0;k<3;k++)rect('#70808c',a,b+k*3,6,1.6)})},
   tower(){for(const r of[22,15,8]){stroke('#c8a8e0a0',2,curve(36,t=>[cx+Math.cos(t*TAU)*r,cz+Math.sin(t*TAU)*r]),[8,6])}for(let k=0;k<4;k++){const t=k*TAU/4+.6;line('#c8a8e0',2,cx,cz,cx+Math.cos(t)*24,cz+Math.sin(t)*24)}oval('#e8d8f8',cx,cz,3,3)},
   labz(){oval('#8ab8b0',cx,cz,19,17);oval('#1e4a4a',cx,cz,13,11.5);oval('#8ab8b0',cx,cz,6,5);for(const t of[.5,2.6,4.7])line('#8ab8b0',7,cx,cz,cx+Math.cos(t)*17,cz+Math.sin(t)*15);for(const[a,b]of[[d.x0+4,d.z0+4],[d.x1-12,d.z1-12]])rect('#5a8a84',a,b,8,8)},
   avenue(){rect('#2e2e30',cx-8,d.z0,16,H);line('#d8c878',2,cx,d.z0,cx,d.z1,[10,8]);for(let b=d.z0+4;b<d.z1-3;b+=6){oval('#4a7a44',cx-11,b,2.2,2.2,.4);oval('#4a7a44',cx+11,b,2.2,2.2,.4);if(R()<.7)rect('#989cb0',d.x0+3,b,10+R()*6,4);if(R()<.7)rect('#989cb0',cx+16,b,8+R()*5,4)}},
   bridgez(){const e=t=>[cx+8+Math.sin(t*4)*7,d.z0+H*t];fill('#1c5a78',[...curve(20,e),[d.x1,d.z1],[d.x1,d.z0]]);stroke('#c8b890',6,curve(20,e));for(const b of[cz-11,cz+12])line('#a89878',4,cx+8,b,d.x1-3,b+3);for(let b=d.z0+4;b<d.z1-4;b+=7)rect('#7890a0',d.x0+4,b,14+R()*9,4.5)},
   garages(){grid(6,13,(a,b,i)=>{rect(pick(['#a87850','#8a6a50','#6a7a80','#9a5a44']),a,b,5,7);rect('#00000050',a+1,b+4,3,3)})},
   clinic(){stroke('#c8c8e8',3,[[cx-21,cz-17],[cx+21,cz-17],[cx+21,cz+17],[cx-21,cz+17],[cx-21,cz-17]]);rect('#9aa0c8',cx-15,cz-11,30,9);for(let i=0;i<5;i++)for(let j=0;j<2;j++)oval('#48706a',cx-14+i*7,cz+4+j*7,2.4,2.4,.3)},
   graves(){stroke('#8a9a98',3,curve(16,t=>[d.x0+W*t,cz+Math.sin(t*3)*5]));grid(5,6,(a,b)=>{if(R()<.15)return;rect('#14181a',a,b,3,4);rect('#98a8a8',a+.4,b,2.2,1.4)});dots(['#1c3428'],16,5,9)},
   burnz(){dots(['#1a0c08','#2a120a','#00000080'],60,5,14);grid(12,11,(a,b)=>{if(R()<.45)return;stroke('#b08068',2.5,[[a,b+7],[a,b],[a+8,b],[a+8,b+3]])});dots(['#ff6a20','#ffb040'],60,1,2.8)},
   home(){grid(10,11,(a,b)=>{const o=R()*2;rect('#4a6a44',a,b,8.5,9);rect(pick(['#b86858','#7868a8','#589070','#c8a060']),a+1+o,b+1.5,5,4)})},
   private(){grid(13,13,(a,b)=>{rect(pick(['#6a6434','#58703c','#7a6438']),a,b,12,12);stroke('#c8b070',1.5,[[a,b],[a+12,b],[a+12,b+12],[a,b+12],[a,b]]);rect(pick(['#d8c090','#b86048','#909890']),a+2+R()*4,b+2+R()*4,5,5)})},
   freight(){for(let k=0;k<6;k++){const f=t=>[d.x0+W*t,d.z0+7+k*(H-14)/5+Math.sin(t*3+.3)*(k-2.5)*2];stroke('#181410',5,curve(24,f));stroke('#b09070',5,curve(24,f),[1.5,4]);for(let t=R()*.2;t<.9;t+=.14)if(R()<.45){const[a,b]=f(t);rect(pick(['#a84a34','#4a6a50','#6a5a80','#b08a30']),a,b-1.6,6,3.2)}}},
   docks(){fill('#163c54',[[d.x0,d.z1],[d.x1,d.z1],[d.x1,cz+3],[cx+9,cz-2],[cx-3,cz+7],[d.x0,cz+2]]);for(let i=0;i<4;i++){const a=d.x0+7+i*12;line('#a89878',6,a,cz+1,a,d.z1-4-R()*7)}for(let i=0;i<24;i++)rect(pick(['#c8503c','#3c8a7a','#d09a20','#d8d0c0']),d.x0+4+R()*(W-12),d.z0+4+R()*(H*.4),6,2.6)},
   dump(){for(let i=0;i<15;i++){const a=d.x0+6+R()*(W-12),b=d.z0+6+R()*(H-12),r=3+R()*7;oval('#1c2010',a+2,b+2,r,r*.8,.6);oval(pick(['#7a7048','#5a5a3c','#8a5a30','#64707a']),a,b,r,r*.8,.7)}dots(['#c8c0a0','#c86030','#70a0b0'],90,1,2.5);stroke('#a89060',4,curve(24,t=>[d.x0+W*t,cz+Math.sin(t*8)*9]))}};
  x.save();outline(d,1);x.clip();ART[d.id]?.();
  // за оцеплением всё тусклее и тянет заразой, но местность видно
  if(!unlocked(d)){x.fillStyle='#12060866';outline(d,0);x.fill();
   for(let i=0;i<6;i++){const[a,b]=toMap(d.x0+R()*W,d.z0+R()*H),r=26+R()*34,g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,'#8ac83a30');g.addColorStop(1,'#8ac83a00');x.fillStyle=g;x.fillRect(a-r,b-r,r*2,r*2)}}
  x.restore()}};
})();
