// Территории как событие: сила, ранг и кинематографичный финал.
(()=>{
const V=(x=0,y=0,z=0)=>new V3(x,y,z),TAU=Math.PI*2;
const basic=(color,o={})=>new THREE.MeshBasicMaterial({color,fog:false,...o}),clear=(color,op,o={})=>basic(color,{transparent:true,opacity:op,depthWrite:false,side:THREE.DoubleSide,...o});
const {LIST,MODE}=DOMAIN;
const kindNow=()=>S.domain>0?'stop':S.dom2?.k;
const mid=e=>center(e,V());
const alive=(r=20)=>foes.filter(e=>!e.k.fixed&&Math.hypot(e.m.g.position.x-pos.x,e.m.g.position.z-pos.z)<r&&!DOMAIN.hid?.(e));

const style=document.createElement('style');style.textContent=`
#dbanner{position:fixed;left:-5%;right:-5%;top:58%;z-index:12;pointer-events:none;padding:10px 0;text-align:center;transform:skewY(-4deg);background:linear-gradient(90deg,#0000,#050102ee 18%,#050102ee 82%,#0000);border-top:2px solid var(--c);border-bottom:2px solid var(--c);animation:dban 2.5s both}
#dbanner small{display:block;font-size:12px;letter-spacing:.45em;text-transform:uppercase;color:var(--c)}#dbanner b{display:block;font-size:clamp(24px,7vw,42px);font-style:italic;text-transform:uppercase;text-shadow:0 0 18px var(--c),0 4px 0 #000}
@keyframes dban{0%{opacity:0;translate:-60% 0}14%{opacity:1;translate:0 0}82%{opacity:1;translate:3% 0}100%{opacity:0;translate:50% 0}}
.dbars{position:fixed;left:0;right:0;height:11vh;background:#000;z-index:11;pointer-events:none;transition:transform .25s}
#dbt{top:0;transform:translateY(-101%)}#dbb{bottom:0;transform:translateY(101%)}body.dcine #dbt,body.dcine #dbb{transform:none}
body.dcine #hud{opacity:0;pointer-events:none}
#dpower{position:absolute;left:50%;top:calc(116px + env(safe-area-inset-top,0px));translate:-50% 0;pointer-events:none;text-align:center;font-weight:800;font-style:italic;color:var(--c);text-shadow:0 2px 6px #000;white-space:nowrap}
#dpower b{font-size:34px;margin-right:8px}#dpower span{font-size:13px;color:#fff}
`;
document.head.append(style);
const el=(tag,id,par=document.body,html='')=>{const e=document.createElement(tag);if(id)e.id=id;e.innerHTML=html;par.append(e);return e};
el('div','dbt').className='dbars';el('div','dbb').className='dbars';
const power=el('div','dpower',$('hud'),'<b></b><span></span>');
power.hidden=true;

// ================= заставка раскрытия =================
let banner=null;
function show(title,sub,color){banner?.remove();banner=el('div','dbanner',document.body,'<small></small><b></b>');banner.style.setProperty('--c',color);banner.children[0].textContent=sub;banner.children[1].textContent=title;const b=banner;setTimeout(()=>b.remove(),2600)}
// ================= сила территории =================
let K=null,cine=null,score=0,shown='';
const RANK=[[1800,'S'],[1100,'A'],[600,'B'],[250,'C'],[0,'D']];
const rank=()=>RANK.find(r=>score>=r[0])[1];
const dmgPrev=damage;damage=function(e,d,o={}){const was=e.hp;dmgPrev(e,d,o);if(K&&!cine&&was>0&&e.hp<was)score+=Math.min(was,was-e.hp)};

// ================= кинематографичный финал =================
function finale(k,run){const L=LIST[k];cine={t:0,k,run,an:S.yaw+Math.PI};show(L.f,'Финал',L.c);document.body.classList.add('dcine');SFX.cast();buzz([30,50,30,50,30]);S.act={n:'cast',t:0,d:1.5}}
function release(){const q=cine;cine=null;document.body.classList.remove('dcine');const c=DOMAIN.hex(LIST[q.k].c),r=rank();q.run();
 const bonus=Math.min(130,30+score*.05);for(const e of alive(24)){burst(mid(e),10,c,8,.12);damage(e,bonus,{black:true})}
 for(let i=0;i<3;i++)shock(V(pos.x,.12+i*.4,pos.z),i===1?0xffffff:c,20+i*9,.6+i*.15,true);S.stop=.18;S.shake=1.8;SFX.boom();SFX.gong();buzz([120,60,260]);
 const f=$('flash');f.style.transition='none';f.style.opacity=.75;f.offsetWidth;f.style.transition='opacity .6s';f.style.opacity=0;
 const coins_={S:120,A:70,B:40,C:20,D:5}[r];meta.coins+=coins_;say(`Ранг ${r} · +${coins_} монет`,2200)}
for(const k in MODE){const f=MODE[k].final;MODE[k].final=function(d){if(window.NO_CINE)return f.call(this,d);finale(k,()=>f.call(this,d))}}
const wakePrev=DOMAIN.wake;DOMAIN.wake=function(){if(window.NO_CINE)return wakePrev?.();finale('stop',()=>wakePrev?.())};

// ================= ход =================
function begin(k){K=k;score=0;shown='';power.style.setProperty('--c',LIST[k].c);power.hidden=false}
function finish(){K=null;power.hidden=true}
const updPrev=update;update=function(dt){
 if(cine){if(S.mode!=='play')return;S.inv=Math.max(S.inv,.3);cine.t+=dt;if(Math.random()<dt*30){const a=rnd(TAU),r=rnd(7,3);burst(V(pos.x+Math.sin(a)*r,.2,pos.z+Math.cos(a)*r),2,DOMAIN.hex(LIST[cine.k].c),5,.1)}
  if(cine.t>.3&&!cine.ring){cine.ring=1;shock(V(pos.x,.12,pos.z),DOMAIN.hex(LIST[cine.k].c),14,1,true)}hero.g.rotation.y=S.face;heroAnim(hero,dt,0,false);if(cine.t>=1.5)release();return}
 updPrev(dt);if(S.mode!=='play')return;
 const c=S.castT>0&&!S.clash;
 const k=!c&&!S.clash&&DOMAIN.active()?kindNow():null;if(K&&K!==k)finish();if(k&&!K)begin(k);if(!K)return;
 const t=`${rank()}|${Math.round(score)}`;if(t!==shown){shown=t;power.children[0].textContent=rank();power.children[1].textContent='сила '+Math.round(score)}
 // финал сам сработает перед самым концом, если его не нажали
 const fb=$('dfinal'),left=K==='stop'?S.domain:(LIST[K].len||DOMAIN.LEN)-S.dom2.t;if(left<.9&&!fb.hidden&&!cine)fb.dispatchEvent(new PointerEvent('pointerdown'))};
const camPrev=cam;cam=function(dt){camPrev(dt);if(!cine||S.mode!=='play')return;const u=clamp(cine.t/1.5,0,1),an=cine.an+u*2.4,r=3+u*u*6.5;
 camera.position.set(pos.x+Math.sin(an)*r,pos.y+.55+u*u*4,pos.z+Math.cos(an)*r);camera.lookAt(pos.x,pos.y+1.3,pos.z);const f=46+u*26;if(Math.abs(camera.fov-f)>.2){camera.fov=f;camera.updateProjectionMatrix()}
 if(u>.7){camera.position.x+=rnd(.08,-.08);camera.position.y+=rnd(.08,-.08)}dome.position.copy(camera.position)};
const clearPrev=resetCombat;resetCombat=function(){cine=null;document.body.classList.remove('dcine');finish();banner?.remove();clearPrev()};
const modePrev=setMode;setMode=function(m){modePrev(m);if(m!=='play'&&m!=='pause'&&m!=='count'){document.body.classList.remove('dcine');banner?.remove()}};
window.DOMSHOW={get cine(){return cine},get score(){return score},get K(){return K}};
})();
