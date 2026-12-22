/* Audio you have heard stays on the phone, so going over old words costs no data and works on the metro. */
const V='08223588',AUDIO='scroll-audio',APP='scroll-app-'+V;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('scroll-app-')&&x!==APP).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(new URL(self.registration.scope).pathname))return;
  const p=u.pathname;if(/\/course\/a\/.*\.mp3$/.test(p)){e.respondWith(caches.open(AUDIO).then(c=>c.match(e.request).then(m=>m||fetch(e.request).then(r=>{if(r.status===200)c.put(e.request,r.clone());return r}))));return}
  if(u.search.includes('v='+V)||p.includes('/fonts/')){e.respondWith(caches.open(APP).then(c=>c.match(e.request).then(m=>m||fetch(e.request).then(r=>{if(r.status===200)c.put(e.request,r.clone());return r}))));return}
  if(p.endsWith('/')||/\/(index\.html|fonts\.css|scroll\.webmanifest)$/.test(p))e.respondWith(fetch(e.request).then(r=>{if(r.status===200){const k=r.clone();caches.open(APP).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request)))});
