// 離線使用：頁面先抓網路上的新版，沒網路才用存下來的；字體和圖示先用存下來的，背景更新。
const CACHE='ebony-v1';
const CORE=['./','manifest.webmanifest','icon.svg','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  const font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(u.origin!==location.origin&&!font)return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE),key=r.mode==='navigate'?'./':r;
    const net=fetch(r).then(x=>{if(x.ok||x.type==='opaque')c.put(key,x.clone());return x});
    if(r.mode==='navigate'){net.catch(()=>{});try{return await Promise.race([net,new Promise((_,no)=>setTimeout(no,3500))])}catch(_){return await c.match('./')||net}}
    const hit=await c.match(r,{ignoreVary:true});net.catch(()=>{});return hit||net;
  })());
});
