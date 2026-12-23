// Открытый мир без квадратов: дома с арками и круглыми углами, разные крыши, скруглённые машины, неровная земля.
(()=>{
if(typeof BL_CITY==='undefined')return;
const KEY=['wall','wood','glass','metal','rock'],cache={},HP_=Math.PI/2;
const raw=(s,T)=>{const b=Uint8Array.from(atob(s),c=>c.charCodeAt(0));return new T(b.buffer)};
// деталь -> по одной геометрии на материал, нормали по граням
function parts(name){if(cache[name])return cache[name];const d=BL_CITY[name],p=raw(d.p,Int16Array),c=raw(d.c,Uint8Array),I=raw(d.i,Uint16Array),by={};
 for(let t=0;t<I.length;t+=3){const code=c[I[t]*2],P=by[code]||(by[code]=[]);for(let k=0;k<3;k++){const v=I[t+k]*3;P.push(p[v]/2500,p[v+1]/2500,p[v+2]/2500)}}
 return cache[name]=Object.entries(by).map(([code,P])=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.computeVertexNormals();return[KEY[code],g]})}
const add=(name,x,y,z,ry,sx,sy,sz,swap)=>{for(const[k,g]of parts(name))put(swap?.[k]||k,place(g,x,y,z,0,ry,0,sx,sy,sz))};
window.CITY={add,
 block(x,z,w,d,h){box('wall',x,h/2,z,w-.5,h,d-.5);
  // окна со всех четырёх сторон
  for(let y=2.3;y<h-.9;y+=2.4){for(let a=-w/2+1.6;a<w/2-1.1;a+=2.2)for(const s of[-1,1]){const u=x+a,v=z+s*(d/2-.23),ry=s>0?0:Math.PI;add('pane',u,y,v,ry,1,1,1,sr()<.14?{glass:'win'}:null);add('frame',u,y,v,ry,1,1,1)}
   for(let a=-d/2+1.6;a<d/2-1.1;a+=2.2)for(const s of[-1,1]){const u=x+s*(w/2-.23),v=z+a,ry=s*HP_;add('pane',u,y,v,ry,1,1,1,sr()<.14?{glass:'win'}:null);add('frame',u,y,v,ry,1,1,1)}}
  for(const a of[-1,1])for(const b of[-1,1])add('column',x+a*(w/2-.45),0,z+b*(d/2-.45),0,1,h+.25,1);
  box('wood',x,h+.1,z,w-.3,.22,d-.3);
  const k=sr(),long=w>=d,L_=long?w:d,S_=long?d:w,ry=long?0:HP_,top=h+.2;
  if(k<.28)add('roof_gable',x,top,z,ry,L_*.93,1.6+S_*.16,S_*.93);
  else if(k<.52)add('roof_hip',x,top,z,ry,L_*.93,1.4+S_*.14,S_*.93);
  else if(k<.76)add('roof_broken',x,top,z,0,w-.4,2.6,d-.4);
  else if(k<.9){add('roof_tank',x+w*.18,top,z-d*.12,0,3,2.6,3);add('roof_broken',x,top,z,0,w-.4,.9,d-.4)}
  else add('roof_dome',x,top,z,0,Math.min(w,d)*.9,Math.min(w,d)*.36,Math.min(w,d)*.9);
  box('wood',x,1.1,z+d/2-.2,1.3,2.2,.1);add('pane',x,2.25,z+d/2-.16,0,1.45,.75,1,{glass:'wood'})},
 car(mat,x,z,ry,big){add('car',x,0,z,ry,big,big,big,{wall:mat})},
 bus(x,z,n){add('bus',x,0,z,n?HP_:0,1,1,1,{wall:'metal'});for(let a=-3;a<=2.6;a+=1.35)for(const s of[-1,1])n?add('pane',x+s*1.31,2.1,z-a,s*HP_,1.05,.62,1,sr()<.12?{glass:'win'}:null):add('pane',x+a,2.1,z+s*1.31,s>0?0:Math.PI,1.05,.62,1,sr()<.12?{glass:'win'}:null)},
 // неровный кусок земли вместо ровного прямоугольника
 ground(w,d){const N=14,P=[0,0,0],I=[],n=N*4;const R=()=>(sr()-.5)*3.2;
  for(let s=0;s<4;s++)for(let i=0;i<N;i++){const t=i/N-.5,[u,v]=s===0?[t,-.5]:s===1?[.5,t]:s===2?[-t,.5]:[-.5,-t];const o=R();P.push(u*w+(Math.abs(u)>.499?o:R()*.4),0,v*d+(Math.abs(v)>.499?o:R()*.4))}
  for(let i=0;i<n;i++)I.push(0,1+(i+1)%n,1+i);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((_,i)=>i%3===1?1:0),3));g.setIndex(I);return g}};
})();
