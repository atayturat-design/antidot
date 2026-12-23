// Чтобы сцены было видно: в добивании и территории мир уходит в пол, а бойцы в добивании ещё и рисуются поверх всего.
(()=>{
const draw=renderer.render.bind(renderer);
renderer.render=function(s,c){draw(s,c);const f=S.fin;if(!f||s!==scene||S.mode!=='play')return;
 const keep=[hero.g,f.e.m.g],was=scene.children.map(o=>o.visible),bg=scene.background,auto=renderer.autoClear;
 for(const o of scene.children)if(!o.isLight&&!keep.includes(o))o.visible=false;
 scene.background=null;renderer.autoClear=false;renderer.clearDepth();draw(s,c);
 renderer.autoClear=auto;scene.background=bg;scene.children.forEach((o,i)=>o.visible=was[i])};
let k=1,fin=false;const fxPrev=fxTick;fxTick=function(dt){fxPrev(dt);const want=(S.fin||S.flat||S.clash||S.castT>0||((S.domain>0||S.dom2)&&!DOMAIN.LIST[S.kind]?.open))?.035:1,rd=Math.min(.05,S.stop>0?dt*20:dt);if(S.fin)k=want;else if(fin){k=1}else k+=(want-k)*Math.min(1,rd*(want<1?9:4));fin=!!S.fin;if(Math.abs(k-want)<.005)k=want;levelG.scale.y=k};
})();
