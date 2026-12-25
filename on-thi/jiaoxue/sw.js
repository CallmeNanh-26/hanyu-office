// Mở được khi mất mạng: ưu tiên bản mới, chờ quá 4 giây thì dùng bản đã lưu
const C='on-thi-jiaoxue';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.add('./')))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  if(e.request.mode!=='navigate')return;
  e.respondWith((async()=>{
    const c=await caches.open(C),old=await c.match('./');
    const net=fetch(e.request).then(r=>{if(r.ok)c.put('./',r.clone());return r});
    if(!old)return net;
    return Promise.race([net.catch(()=>old),new Promise(k=>setTimeout(()=>k(old),4000))]);
  })());
});
