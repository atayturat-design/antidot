// Расширения территорий: декорации из Blender встают из земли вокруг места раскрытия.
(()=>{
if(!window.BL||typeof BL_SETS==='undefined')return;
window.BL_SET_SRC=BL_SETS;
const{geoFrom}=BL;
const solidM=new THREE.MeshToonMaterial({vertexColors:true,side:THREE.DoubleSide});
const glowM=new THREE.MeshBasicMaterial({vertexColors:true,fog:false,side:THREE.DoubleSide});
// [основной, тёмный, акцент, свечение]; вещи: [имя, сколько по кругу, радиус, размер, высота над землёй]
const D={
 stop:{c:[0x8a5a2a,0x241408,0xc8a060,0xffd890],r:[['clock',8,11,2.2,0]],top:['clock',7,4.2,true]},
 blood:{c:[0x3a0408,0x140203,0x8a7a68,0xff3030],r:[['rib',10,11.5,2.6,0],['skulls',7,8.5,1.6,0]]},
 puppet:{c:[0x5a0c14,0x16090a,0x9a7a40,0xffd24a],r:[['curtain',12,13,3,0],['puppet',5,8.5,1.7,2.2]],top:['puppet',8,5.5]},
 mirror:{c:[0x5a8aa8,0x14242e,0xb8e8ff,0xd0f4ff],r:[['crystal',14,11,2.3,0]],top:['crystal',7,2]},
 shrine:{c:[0x7a120c,0x120806,0xd8c8a0,0xff6a30],r:[['torii',6,12,2.8,0],['lantern',8,8.5,1.8,0]]},
 shadows:{c:[0x14101c,0x070509,0x3a2a55,0x9a6aff],r:[['obelisk',10,11,2.4,0]],top:['eye',8,2.4]},
 grave:{c:[0x2a2430,0x100c14,0x8a8490,0xd01830],r:[['skulls',9,12.5,1.6,0]],top:['moon',11,3]},
 future:{c:[0x1a4a5a,0x08161c,0x3aa0b8,0x7af0ff],r:[['obelisk',6,12,2,0]],top:['eye',9,4]},
 b_alpha:{c:[0x120c08,0x070504,0x2a1c10,0xf4f0d8],r:[['tree',11,11.5,2.7,0]],top:['moon',11,3]},
 b_butcher:{c:[0x2a2022,0x120a0a,0x8a8a92,0xff4030],r:[['hook',12,8.5,2.4,.8],['skulls',6,11,1.8,0]]},
 b_driver:{c:[0x1c2a30,0x0a0e12,0xa82018,0xffd880],r:[['train',7,13,2.6,0],['lantern',6,8.5,1.6,0]]},
 b_chief:{c:[0x3a5a4a,0x141c18,0x8a948c,0xb0ffc0],r:[['bed',9,10,1.9,0]],top:['eye',8,2]},
 b_boss:{c:[0x3a6a70,0x10181c,0xa87a70,0x8affd0],r:[['tube',11,10.5,2.6,0]]},
 b_zarubin:{c:[0xc8c4bc,0x6a6660,0xa8a49c,0xff2838],r:[['pillar',12,11,2.6,0],['bed',4,7.5,1.5,0]]},
 b_lynx:{c:[0x14403a,0x061210,0x8affd8,0x8affd8],r:[['crystal',9,11,2,0],['tree',5,13,2.2,0]]},
 b_kai:{c:[0x1a2442,0x070a14,0xc8d8ff,0x7ab0ff],r:[['torii',4,12,3,0],['lantern',10,9,1.7,0]]},
 b_inga:{c:[0x6a8a20,0x1c2410,0xc8b820,0xb0ff40],r:[['fence',12,10.5,1.9,0],['barrel',9,8,1.6,0]]},
 b_gromov:{c:[0x4a4a28,0x17160c,0x8a7448,0xffb050],r:[['cannon',6,10.5,2.2,0],['sandbags',10,8.5,1.6,0]]},
 b_mark:{c:[0x3a1450,0x100616,0xb060d8,0xe070ff],r:[['speaker',9,10.5,2.2,0],['spot',7,8,2.2,0]]},
 b_sablin:{c:[0x7a0c1c,0x1a0206,0xd86070,0xff4860],r:[['heart',5,11,1.8,1.4]],top:['heart',8,3.6]}};
const root=new THREE.Group();scene.add(root);
let cur=null,age=0,leave=0,center=new THREE.Vector3(),list=[],topM=null,lastQ=false;
const meshes={};
function build(k){if(meshes[k])return meshes[k];const d=D[k],out=[];
 const make=(name,n)=>{const set=[];for(const[suf,mat,pal]of[['',solidM,[d.c[0],d.c[1],d.c[2],d.c[3]]],['_g',glowM,[d.c[3],d.c[3],d.c[3],d.c[3]]]]){if(!BL_SETS[name+suf])continue;
   const im=new THREE.InstancedMesh(geoFrom(BL_SETS,name+suf,pal),mat,n);im.frustumCulled=false;set.push(im)}return set};
 for(const[name,n,r,s,y]of d.r)out.push({ims:make(name,n),n,r,s:s*1.4,y,off:out.length*.45});
 if(d.top){const[name,y,s,back]=d.top;out.push({ims:make(name,1),n:1,r:back?14:0,s:s*1.25,y,top:true,back})}
 return meshes[k]=out}
const M_=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),P=new V3,Sc=new V3;
function show(k){hide();cur=k;age=0;leave=0;center.set(pos.x,pos.y,pos.z);list=build(k);for(const g of list)for(const m of g.ims)root.add(m);root.visible=true}
function hide(){while(root.children.length)root.remove(root.children[0]);cur=null;list=[]}
function place(dt){const lite=document.body.classList.contains('lite');
 for(const g of list){const n=g.top?1:lite?Math.ceil(g.n*.6):g.n;for(const m of g.ims)m.count=n;
  for(let i=0;i<n;i++){const up=clamp((age-(g.off||0)-i*.05)/.9,0,1),e=1-Math.pow(1-up,3),down=leave?clamp(leave/.7,0,1):0;let s=g.s;
   if(g.top){const a=g.back?S.domYaw:0;P.set(center.x+Math.sin(a)*g.r,center.y+g.y+Math.sin(age*.9)*.25-(1-e)*3,center.z+Math.cos(a)*g.r);E.set(0,S.yaw+Math.PI,0);s*=e*(1-down)}
   else{const a=i/n*6.2832+(g.off||0)*.7;const w=L.x-.9;P.set(clamp(center.x+Math.sin(a)*g.r*.85,-w,w),center.y+g.y-(1-e)*g.s*1.7-down*g.s*1.8+(g.y>0?Math.sin(age*1.3+i)*.12:0),clamp(center.z+Math.cos(a)*g.r*.85,L.z0+.8,L.z1-.8));E.set(0,a+Math.PI,0);
    // то, что оказалось у самой камеры, не показываем
    if(Math.hypot(P.x-camera.position.x,P.z-camera.position.z)<g.s*1.2+1)s=0;if(up<=0)s=0}
   Q.setFromEuler(E);M_.compose(P,Q,Sc.setScalar(s||1e-4));for(const m of g.ims)m.setMatrixAt(i,M_)}
  for(const m of g.ims)m.instanceMatrix.needsUpdate=true}}
function wanted(){if(S.mode!=='play'&&S.mode!=='pause')return null;if(S.clash)return null;
 if(S.domain>0||S.dom2)return D[S.kind]?S.kind:null;
 if(S.bossDom>0&&S.bossE&&D['b_'+S.bossE.kind])return'b_'+S.bossE.kind;return null}
const fxPrev=fxTick;fxTick=function(dt){fxPrev(dt);const k=wanted();
 if(k&&k!==cur){S.domYaw=S.yaw;show(k)}else if(!k&&cur){if(S.mode!=='play'&&S.mode!=='pause'){hide();return}leave+=dt;if(leave>.75){hide();return}}else if(k)leave=0;
 if(cur){if(S.mode!=='pause')age+=dt;place(dt)}};
window.BL.sets={D,show,hide,get cur(){return cur}};
})();
