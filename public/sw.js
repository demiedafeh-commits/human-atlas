// Keeps Body Learn usable offline. Change the version to force fresh anatomy files.
const CACHE='body-learn-v1';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.add('/')));});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);
 if(e.request.method!=='GET'||url.origin!==location.origin)return;
 const save=r=>{if(r.ok){const copy=r.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(e.request,copy)));}return r;};
 const fixed=url.pathname.startsWith('/models/')||url.pathname.startsWith('/assets/');
 if(e.request.mode==='navigate'){const fresh=fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();return caches.open(CACHE).then(c=>c.put('/',copy)).then(()=>r);}return r;});e.waitUntil(fresh.catch(()=>{}));e.respondWith(caches.match('/',{ignoreVary:true}).then(hit=>hit||fresh));return;}
 e.respondWith(fixed?caches.match(e.request,{ignoreVary:true}).then(hit=>hit||fetch(e.request).then(save)):fetch(e.request).then(save).catch(()=>caches.match(e.request).then(hit=>hit||Response.error())));
});
