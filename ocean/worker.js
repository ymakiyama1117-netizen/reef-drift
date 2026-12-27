'use strict';
const prefix='reef-drift:'+self.registration.scope+':',cacheName=prefix+'9ced5817fcb52b7b';
const scope=new URL('./',self.location.href);
const files=['index.html','reef.webmanifest','reef-180.png','reef-192.png','reef-512.png'];
const route=f=>new URL(f,scope).href;
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await Promise.all(files.map(async name=>{
   const url=route(name),res=await fetch(url,{cache:'no-cache',credentials:'omit',redirect:'error'});
   if(!res.ok)throw new Error(name);
   const blob=await res.clone().arrayBuffer();
   if(name==='index.html' && Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',blob)),x=>x.toString(16).padStart(2,'0')).join('')!=='69b08e3ee0c2bef909f24ca4a4f2f4bfda741e5d073daf0a4f423d00efa43872')throw Error('old page');
   if(name==='index.html' && (blob.byteLength<1950000||!new TextDecoder().decode(blob.slice(-300)).includes('ready-ocean')))throw new Error('incomplete game');
   if(name.endsWith('.png')&&new Uint8Array(blob)[0]!==137)throw new Error('icon');
   if(name.endsWith('.webmanifest')&&!JSON.parse(new TextDecoder().decode(blob)).start_url)throw new Error('manifest');
   await cache.put(url,res);
 }));
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim();
 for(const id of await caches.keys())if(id.startsWith(prefix)&&id!==cacheName)await caches.delete(id)
})()));
self.addEventListener('fetch',e=>{
 let url=new URL(e.request.url);
 if(e.request.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
 let file=url.pathname.slice(scope.pathname.length);
 if(!file)file='index.html';
 if(file==='favicon.ico')file='reef-192.png';
 if(!files.includes(file))return;
 e.respondWith((async()=>{
   const cache=await caches.open(cacheName),key=route(file);
   let hit=await cache.match(key);
   if(hit)return hit;
   let res=await fetch(key,{credentials:'omit'});
   if(res.ok)await cache.put(key,res.clone());return res;
 })())
});
self.addEventListener('message',e=>{
 if(e.data==='check'&&e.ports[0])e.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 let ok=true;
 for(const f of files){const res=await cache.match(route(f));if(!res||!res.ok)ok=false}
 e.ports[0].postMessage(ok)
 })())
});
