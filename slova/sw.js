// Игра работает без интернета. Сначала сеть (чтобы приходили обновления), без сети — из памяти.
const C='slovocvet-3';
const F=['./','index.html','style.css','words.js','gen.js','music.js','game.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png',
'fonts/rubik-cyrillic-500-normal.woff2','fonts/rubik-cyrillic-800-normal.woff2','fonts/rubik-latin-500-normal.woff2','fonts/rubik-latin-800-normal.woff2'];
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('slovocvet-')&&n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.open(C).then(c=>fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r}).catch(()=>c.match(e.request,{ignoreSearch:true}))))});
