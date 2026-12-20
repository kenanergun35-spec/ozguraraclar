// Generated manifest + version are injected by build.py. Scope-specific names
// prevent projects under one host from removing each other's offline data.
const SCOPE=self.registration.scope;
const PREFIX='ozgur-v7-final:'+encodeURIComponent(SCOPE)+':';
// Migrate only this exact scope from the prior V7 naming scheme.
const LEGACY_PREFIX='ozgur-v7:'+encodeURIComponent(SCOPE)+':';
const CACHE=PREFIX+__VERSION__;
const CORE=__CORE__;
const EXTRA=__EXTRA__;
const REQUIRED=[...CORE,...EXTRA].map(p=>new URL(p,SCOPE).href);
const ALLOW=new Set(REQUIRED);
const TOTAL_BYTES=__TOTAL_BYTES__;
let warming=null;
function canonical(url){
  const u=new URL(url);
  if(u.origin!==self.location.origin||!u.href.startsWith(SCOPE))return null;
  u.search='';u.hash='';
  if(u.pathname.endsWith('/'))u.pathname+='index.html';
  return ALLOW.has(u.href)?u.href:null;
}
async function ensure(cache,url){
  const existing=await cache.match(url);
  if(existing)return existing;
  const response=await fetch(url,{cache:'reload',credentials:'same-origin',redirect:'error'});
  if(!response.ok||response.type==='opaque')throw new Error('asset');
  await cache.put(url,response.clone());
  return response;
}
async function coverage(){
  const cache=await caches.open(CACHE);
  const keys=new Set((await cache.keys()).map(r=>r.url));
  return {type:'status',count:REQUIRED.filter(url=>keys.has(url)).length,total:REQUIRED.length,bytes:TOTAL_BYTES};
}
// A failed core install cannot activate. Unlike immediate skipWaiting, an
// updated version waits until the old tabs close, avoiding a mixed version.
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(CORE.map(p=>new Request(new URL(p,SCOPE),{cache:'reload',credentials:'same-origin',redirect:'error'})));
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>(k.startsWith(PREFIX)||k.startsWith(LEGACY_PREFIX))&&k!==CACHE).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||e.request.headers.has('range'))return;
  const url=canonical(e.request.url);
  if(!url)return;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    return ensure(cache,url);
  })());
});
async function warm(){
  const cache=await caches.open(CACHE);
  // Bounded concurrency; fulfilled assets remain available after a failure.
  const keys=new Set((await cache.keys()).map(r=>r.url));
  const pending=REQUIRED.filter(u=>!keys.has(u));
  for(let i=0;i<pending.length;i+=6){
    const results=await Promise.allSettled(pending.slice(i,i+6).map(u=>ensure(cache,u)));
    if(results.some(r=>r.status==='rejected'))throw new Error('download');
  }
  return coverage();
}
self.addEventListener('message',e=>{
  const port=e.ports[0];
  if(!port||!e.source?.url?.startsWith(SCOPE))return;
  if(e.data?.type==='status')e.waitUntil(coverage().then(s=>port.postMessage(s)).catch(()=>port.postMessage({type:'error'})));
  if(e.data?.type==='download')e.waitUntil((async()=>{
    try{
      if(!warming)warming=warm().finally(()=>{warming=null});
      const state=await warming;port.postMessage(state.count===state.total?state:{type:'error'});
    }catch{port.postMessage({type:'error'})}
  })());
});
