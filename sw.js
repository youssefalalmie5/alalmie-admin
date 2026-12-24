// Admin service worker: makes reopening the admin fast.
//  - vendor library, icons, fonts: served from the cache at once, refreshed in the background
//  - pages, neon.css, shared.js: always from the network (so updates show right away), cache only when offline
//  - Supabase / API calls: never touched
const CACHE='alalmie-admin-v1';
const BASE=new URL('./',self.location).pathname;            // /alalmie-admin/
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('alalmie-admin-')&&k!==CACHE)await caches.delete(k);
  await self.clients.claim();
})()));
function swr(e){
  return caches.open(CACHE).then(c=>c.match(e.request).then(hit=>{
    const net=fetch(e.request).then(r=>{if(r&&r.ok)c.put(e.request,r.clone());return r;}).catch(()=>hit);
    if(hit){e.waitUntil(net);return hit;}
    return net;
  }));
}
function networkFirst(e){
  return fetch(e.request).then(r=>{if(r&&r.ok){const cl=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cl));}return r;})
    .catch(()=>caches.match(e.request).then(h=>h||Response.error()));
}
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const u=new URL(req.url);
  if(u.origin!==self.location.origin)return;                 // Supabase, CDNs: straight to the network
  if(u.pathname.startsWith('/-Alalmie-Store/fonts/'))return e.respondWith(swr(e));
  if(!u.pathname.startsWith(BASE))return;
  const p=u.pathname.slice(BASE.length);
  if(p.startsWith('vendor/')||/\.(png|woff2|svg|ico)$/.test(p)||p==='manifest.json')return e.respondWith(swr(e));
  if(req.mode==='navigate'||/\.(css|js|html)$/.test(p)||p===''||p.endsWith('/'))return e.respondWith(networkFirst(e));
});

// ---------- "new order" push notifications (sent by the admin-push edge function) ----------
// the server still sends the old command center's address; the new admin is the one to open
const newAdmin=u=>!u||/\/cc\/$/.test(u)?self.location.origin+BASE+'app/#ord':u;
self.addEventListener('push',e=>{
  let d={};
  try{d=e.data?e.data.json():{};}catch(_){d={body:e.data?e.data.text():''};}
  e.waitUntil(self.registration.showNotification(d.title||'🆕 طلب جديد',{
    body:d.body||'',icon:BASE+'icon-192.png',tag:d.tag||'order',renotify:true,requireInteraction:false,
    vibrate:[200,100,200,100,300],dir:'rtl',lang:'ar',data:{url:newAdmin(d.url)}
  }));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const target=newAdmin(e.notification.data&&e.notification.data.url);
  e.waitUntil((async()=>{
    const list=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    for(const c of list){if(c.url.includes(BASE+'app/')){await c.focus();c.postMessage({type:'refresh'});return;}}
    await self.clients.openWindow(target);
  })());
});
