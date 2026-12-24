// بيخلي الموقع يفتح بسرعة من تاني زيارة. مش محتاج تعدل فيه.
const CACHE="smart-design-81";
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener("fetch",e=>{
  const r=e.request, u=new URL(r.url);
  if(r.method!=="GET"||u.origin!==location.origin||r.headers.has("range")||u.pathname.endsWith(".mp4")) return;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE), old=await cache.match(r);
    // the work list is checked with the server every time, so changes from the control panel show at once
    const get=()=>fetch(u.pathname.endsWith("content.js")||r.mode==="navigate"?new Request(r,{cache:"no-cache"}):r).then(x=>{if(x.ok)cache.put(r,x.clone());return x}), 
      // a file whose address says its version, a design's picture, or a font never changes under the same address
      still=u.searchParams.has("v")||/\/(img\/work|fonts)\//.test(u.pathname),
      fresh=(r.mode==="navigate"||u.pathname.endsWith("content.js")||!old||!still)?get():null;
    // the page and the work list: newest first, the saved copy only if the network is slow or down
    if(r.mode==="navigate"||u.pathname.endsWith("content.js")){
      if(!old) return fresh;
      return Promise.race([fresh.catch(()=>old),new Promise(f=>setTimeout(f,2500,old))]);
    }
    // those: the saved copy, with no second download (a picture changed from the control panel gets a new ?v= address)
    if(old&&still) return old;
    // the rest (the logo, the chats…): the saved copy now, refreshed quietly for next time
    if(old){e.waitUntil(fresh.catch(()=>{}));return old}
    return fresh;
  })());
});
