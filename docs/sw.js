/* Guarda Hub en el equipo para que abra sin internet. Cada versión reemplaza a la anterior. */
const C='hub-pagina-1.15.0',L=["./index.html","./version.js","./sinc.js","./qr.js","./idiomas.js","./claude.js","./claude-sdk.js","./anio.js","./mov.js","./avisos.js","./ciudades.js","./widget-texto.js","./manifest.webmanifest","./icono-180.png","./icono-192.png","./fuentes/onest-latin-wght-normal.woff2","./fuentes/unbounded-latin-wght-normal.woff2"];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(L.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('hub-pagina-')&&x!=C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url),b=new URL('./',self.location);if(q.method!='GET'||!u.href.startsWith(b.href)||u.pathname.startsWith(b.pathname+'pc/'))return;
  e.respondWith(caches.open(C).then(c=>c.match(q.mode=='navigate'?'./index.html':q,{ignoreSearch:true})).then(r=>r||fetch(q)))});
/* avisos con el logo de Hub: queda uno solo por recordatorio, el nuevo saca al anterior */
const dice=async o=>(await self.clients.matchAll({type:'window',includeUncontrolled:true})).forEach(c=>c.postMessage(o));
self.addEventListener('push',e=>e.waitUntil((async()=>{let d={};try{d=e.data.json()}catch{}
  const T={es:'Listo. Así te avisa Hub desde ahora.',en:'All set. This is how Hub will remind you.',pt:'Pronto. É assim que o Hub vai avisar você.'},p=d.prueba,tag='hub|'+(p?'prueba':d.r),t=T[d.i]||T.es;for(const n of await self.registration.getNotifications().catch(()=>[]))if(n.tag==tag)n.close();
  await self.registration.showNotification(p?'Hub':d.t||'Hub',{body:p?t:d.x||'',tag,renotify:true,icon:'icono-192.png',data:{k:d.k||'',x:d.x||''}});
  if(p){await(await caches.open('hub-aviso')).put('./prueba',new Response(String(p)));await dice({prueba:p})}})()));
self.addEventListener('notificationclick',e=>{e.notification.close();const k=e.notification.data?.k||'';e.waitUntil((async()=>{const l=await self.clients.matchAll({type:'window',includeUncontrolled:true}),c=l[0];
  if(c){c.postMessage({aviso:k});return c.focus?.().catch(()=>{})}return self.clients.openWindow('./'+(k?'?aviso='+encodeURIComponent(k):'')+'#hoy')})())});
