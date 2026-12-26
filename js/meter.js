// Шкала территории вместо таймера, выдох после неё и одна кнопка способности с переключением.
(()=>{
// ---- шкала ----
const gain=v=>{if(!DOMAIN.active()&&!(S.castT>0))S.meter=Math.min(100,(S.meter||0)+v*.7)};
const dmgPrev=damage;damage=function(e,d,o={}){const was=e.hp;dmgPrev(e,d,o);if(was>0&&e.hp<=0&&!e.k.fixed)gain(e.k.big?25:6)};
const bfPrev=blackFlash;blackFlash=function(p){bfPrev(p);gain(16)};
// ---- выдох ----
const tag=document.createElement('div');tag.id='tired';tag.hidden=true;tag.textContent='Выдохся';document.body.append(tag);
S.tired=0;let was=false;
const updPrev=update;update=function(dt){const tired=S.tired>0;let ix=input.x,iy=input.y;if(tired){input.x*=.55;input.y*=.55}
 updPrev(dt);if(tired){input.x=ix;input.y=iy;if((S.tired-=dt)<=0)S.tired=0}
 if(S.mode!=='play')return;const on=!!DOMAIN.active();if(was&&!on){S.tired=4.5;S.rage=0;say('Вы выдохлись',1300)}was=on};
const useBase=useAb;useAb=function(id){if(S.tired>0){say('Вы выдохлись — подождите',700);return}useBase(id)};
const clearPrev=resetCombat;resetCombat=function(){was=false;S.tired=0;clearPrev();was=false};
// ---- одна способность и стрелка (у теней своя кнопка) ----
const ALL=['dash','chain','heal','shadow','rage','gren'];
const have=()=>ALL.filter(k=>k==='gren'||meta.ab[k]);
const cur=()=>{const l=have();return l.includes(store.sel)?store.sel:l[0]};
const nb=document.createElement('button');nb.id='ab-next';nb.setAttribute('aria-label','Следующая способность');nb.innerHTML='<b>⇄</b>';$('hud').append(nb);
nb.addEventListener('pointerdown',v=>{v.preventDefault();if(editing)return;const l=have();store.sel=l[(l.indexOf(cur())+1)%l.length];save();SFX.click();buzz(15);hudCombat()});
addEventListener('keydown',e=>{if(e.code==='KeyX'&&S.mode==='play'){const l=have();store.sel=l[(l.indexOf(cur())+1)%l.length];save()}});
const hudPrev=hudCombat;hudCombat=function(){hudPrev();const s=cur(),l=have();
 if(!editing)for(const id of ALL)$('ab-'+id).hidden=id!==s;
 nb.hidden=l.length<2&&!editing;
 const e=$('ab-domain'),m=Math.floor(S.meter||0),full=m>=100,on=DOMAIN.active();e.children[0].style.setProperty('--k',(1-m/100).toFixed(3));const txt_=full||on?'':m+'%';const em=e.querySelector('em');if(em.textContent!==txt_)em.textContent=txt_;
 e.classList.toggle('wait',!full);e.classList.toggle('full',full&&!on);document.body.classList.toggle('tired',S.tired>0);tag.hidden=!(S.tired>0&&S.mode==='play')};
MOVABLE.push('ab-next','dfinal');
const modePrev=setMode;setMode=function(m){modePrev(m);if(m!=='play'){tag.hidden=true}};
})();
