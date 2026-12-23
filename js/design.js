// Значки на кнопках и пепел в воздухе.
(()=>{
const I={dash:'M3 12h9M5 7h6M5 17h6M13 5l7 7-7 7',pulse:'M13 2 4 14h6l-1 8 10-13h-6z',chain:'M9 15l6-6M8 11l-3 3a3.5 3.5 0 0 0 5 5l3-3M16 13l3-3a3.5 3.5 0 0 0-5-5l-3 3',heal:'M12 5v14M5 12h14',shadow:'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-4 3-6 6-6s6 2 6 6M16 5a3 3 0 0 1 0 6M17 14c3 0 4 2 4 6',domain:'M3 19a9 9 0 0 1 18 0zM12 19v-5l3-2',rage:'M12 3c1 4-4 6-4 11a4 4 0 0 0 8 0c0-2-1-3-2-4 0 2-1 3-2 3 1-3 2-6 0-10z',gren:'M12 21a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM10 9V6h4v3M14 6l4-2',jump:'M5 13l7-7 7 7M5 19l7-7 7 7',fire:'M12 2v5M12 17v5M2 12h5M17 12h5M12 19a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM12 12h.01'};
const svg=k=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');const p=document.createElementNS(s.namespaceURI,'path');p.setAttribute('d',I[k]);s.append(p);return s};
for(const id of BTN){const e=$('ab-'+id);if(e&&I[id])e.insertBefore(svg(id),e.querySelector('span'))}
for(const k of['jump','fire'])$(k).prepend(svg(k));
// тлеющий пепел вокруг игрока
const N=60,p=new Float32Array(N*3);for(let i=0;i<N;i++){p[i*3]=rnd(14,-14);p[i*3+1]=rnd(7,.2);p[i*3+2]=rnd(14,-14)}
const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));const ash=new THREE.Points(g,new THREE.PointsMaterial({color:0xff7040,size:.07,transparent:true,opacity:.8,depthWrite:false,blending:THREE.AdditiveBlending}));ash.frustumCulled=false;ash.name='ash';scene.add(ash);
let t=0;const fxPrev=fxTick;fxTick=function(dt){fxPrev(dt);t+=dt;for(let i=0;i<N;i++){p[i*3]+=Math.sin(t+i)*dt*.3;p[i*3+1]+=dt*(.25+(i%5)*.08);if(p[i*3+1]>7)p[i*3+1]=.2}g.attributes.position.needsUpdate=true;ash.position.set(pos.x,0,pos.z)};
})();
