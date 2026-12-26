/* Guarda Hub en el equipo para que abra sin internet. Cada versión reemplaza a la anterior. */
const C='hub-pagina-1.11.1',L=["./index.html","./version.js","./sinc.js","./qr.js","./idiomas.js","./claude.js","./claude-sdk.js","./anio.js","./mov.js","./avisos.js","./ciudades.js","./widget-texto.js","./manifest.webmanifest","./icono-180.png","./icono-192.png","./fuentes/onest-latin-wght-normal.woff2","./fuentes/unbounded-latin-wght-normal.woff2"];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(L.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('hub-pagina-')&&x!=C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url),b=new URL('./',self.location);if(q.method!='GET'||!u.href.startsWith(b.href)||u.pathname.startsWith(b.pathname+'pc/'))return;
  e.respondWith(caches.open(C).then(c=>c.match(q.mode=='navigate'?'./index.html':q,{ignoreSearch:true})).then(r=>r||fetch(q)))});
