// 仅缓存这个游戏的公开文件。玩家的数字、笔记和存档保留在页面自己的本机存储中。
const cacheName='liuyige-killer-sudoku-v1';
const base=self.registration.scope;
const page=new URL('index.html',base).href;
const files=['index.html','mist.html','ward.html','icon-192.png','icon-512.png','app.webmanifest'].map(p=>new URL(p,base).href);
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET')return;
  const url=new URL(request.url);url.search='';url.hash='';
  const key=url.href===base?page:url.href;
  if(!files.includes(key))return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    const saved=await cache.match(key);
    if(saved&&!key.endsWith('.html'))return saved;
    try{
      const response=await fetch(request,{signal:AbortSignal.timeout(6500)});
      if(!response.ok)return saved||response;
      if(response.type==='basic')await cache.put(key,response.clone()).catch(()=>{});
      return response;
    }catch{
      return saved||Response.error();
    }
  })());
});
