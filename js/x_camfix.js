// Камера не уходит за стены карт: у многих стен нет преграды для луча, и экран заливало серой «текстурой».
(()=>{
// на сколько дальше края ходьбы стоит настоящая стена: [по бокам, дальний край z1, ближний край z0]
const WALL={city:[.05,9,9],burn:[.05,9,9],hospital:[.1,1.1,1],archive:[.25,1.2,.2],metro:[.15,9,9]};
// в архиве герой мог зайти прямо в стену и стеллажи у края: проход чуть уже
const loadPrev=loadLevel;loadLevel=function(...v){const r=loadPrev.apply(this,v);if(window.MAPS?.theme?.()==='archive'&&!S.open){L.x-=.6;L.z1-=1.5}return r};
const camPrev=cam;cam=function(dt){camPrev(dt);
 if(S.mode!=='play'||S.fin||S.castT>0||S.clash||S.bossShot||S.open||S.bfCam>0)return;
 const w=WALL[window.MAPS?.theme?.()];if(!w)return;
 // вне самой карты (комнаты, арены) не трогаем
 if(Math.abs(pos.x)>L.x+.5||pos.z>L.z1+.5||pos.z<L.z0-.5)return;
 const c=camera.position,x0=-L.x-w[0],x1=L.x+w[0],z0=L.z0-w[2],z1=L.z1+w[1];
 if(c.x>=x0&&c.x<=x1&&c.z>=z0&&c.z<=z1)return;
 // подтягиваем камеру к герою по той же линии, пока она не окажется перед стеной
 const px=clamp(pos.x,x0,x1),pz=clamp(pos.z,z0,z1),dx=c.x-px,dz=c.z-pz;let t=1;
 if(c.x>x1)t=Math.min(t,(x1-px)/dx);if(c.x<x0)t=Math.min(t,(x0-px)/dx);if(c.z>z1)t=Math.min(t,(z1-pz)/dz);if(c.z<z0)t=Math.min(t,(z0-pz)/dz);
 t=Math.max(0,t);c.x=px+dx*t;c.z=pz+dz*t;
 // вплотную к стене чуть приподнимаемся, герой остаётся в кадре
 const d=Math.hypot(c.x-pos.x,c.z-pos.z);if(d<2.2)c.y+=(2.2-d)*.18};
})();
