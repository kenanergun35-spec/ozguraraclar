// Generated manifest + version are injected by build.py. Scope-specific names
// prevent projects under one host from removing each other's offline data.
const SCOPE=self.registration.scope;
const PREFIX='ozgur-v7-final:'+encodeURIComponent(SCOPE)+':';
// Migrate only this exact scope from the prior V7 naming scheme.
const LEGACY_PREFIX='ozgur-v7:'+encodeURIComponent(SCOPE)+':';
const CACHE=PREFIX+"8f353fc8e1760b4e";
const CORE=["./404.html", "./apple-touch-icon.png", "./en/base64/index.html", "./en/batch/index.html", "./en/compress/index.html", "./en/contrast/index.html", "./en/convert/index.html", "./en/crop/index.html", "./en/cv/index.html", "./en/discount/index.html", "./en/edit/index.html", "./en/flip/index.html", "./en/gray/index.html", "./en/hash/index.html", "./en/imageinfo/index.html", "./en/index.html", "./en/jpgpdf/index.html", "./en/json/index.html", "./en/lines/index.html", "./en/merge/index.html", "./en/numberpdf/index.html", "./en/password/index.html", "./en/pdfinfo/index.html", "./en/pdfjpg/index.html", "./en/pdfsmall/index.html", "./en/percent/index.html", "./en/privacy.html", "./en/qr/index.html", "./en/quote/index.html", "./en/resize/index.html", "./en/reverse/index.html", "./en/reversepdf/index.html", "./en/rotateimg/index.html", "./en/slug/index.html", "./en/sort/index.html", "./en/split/index.html", "./en/text/index.html", "./en/tip/index.html", "./en/trim/index.html", "./en/unique/index.html", "./en/url/index.html", "./en/uuid/index.html", "./en/vat/index.html", "./en/watermark/index.html", "./favicon.ico", "./icon-192.png", "./icon-512.png", "./icon-maskable.png", "./index.html", "./js/config.js", "./js/core.js", "./js/decimal.js", "./js/dependencies.js", "./js/documents.js", "./js/exact-json.js", "./js/i18n.js", "./js/image-dispatch.js", "./js/image-tools.js", "./js/image-worker.js", "./js/main.js", "./js/offline.js", "./js/pdf-tools.js", "./js/pdf-worker.js", "./js/privacy.js", "./js/qr-tool.js", "./js/registry.js", "./js/registry.json", "./js/schema.js", "./js/text-tools.js", "./logo.svg", "./manifest.webmanifest", "./privacy.html", "./style.css", "./tr/base64/index.html", "./tr/batch/index.html", "./tr/compress/index.html", "./tr/contrast/index.html", "./tr/convert/index.html", "./tr/crop/index.html", "./tr/cv/index.html", "./tr/discount/index.html", "./tr/edit/index.html", "./tr/flip/index.html", "./tr/gray/index.html", "./tr/hash/index.html", "./tr/imageinfo/index.html", "./tr/index.html", "./tr/jpgpdf/index.html", "./tr/json/index.html", "./tr/lines/index.html", "./tr/merge/index.html", "./tr/numberpdf/index.html", "./tr/password/index.html", "./tr/pdfinfo/index.html", "./tr/pdfjpg/index.html", "./tr/pdfsmall/index.html", "./tr/percent/index.html", "./tr/privacy.html", "./tr/qr/index.html", "./tr/quote/index.html", "./tr/resize/index.html", "./tr/reverse/index.html", "./tr/reversepdf/index.html", "./tr/rotateimg/index.html", "./tr/slug/index.html", "./tr/sort/index.html", "./tr/split/index.html", "./tr/text/index.html", "./tr/tip/index.html", "./tr/trim/index.html", "./tr/unique/index.html", "./tr/url/index.html", "./tr/uuid/index.html", "./tr/vat/index.html", "./tr/watermark/index.html", "./vendor/qrcode.js"];
const EXTRA=["./vendor/DejaVuSans.ttf", "./vendor/fontkit.umd.min.js", "./vendor/jszip.min.js", "./vendor/pdf-lib.min.js", "./vendor/pdfjs/cmaps/78-EUC-H.bcmap", "./vendor/pdfjs/cmaps/78-EUC-V.bcmap", "./vendor/pdfjs/cmaps/78-H.bcmap", "./vendor/pdfjs/cmaps/78-RKSJ-H.bcmap", "./vendor/pdfjs/cmaps/78-RKSJ-V.bcmap", "./vendor/pdfjs/cmaps/78-V.bcmap", "./vendor/pdfjs/cmaps/78ms-RKSJ-H.bcmap", "./vendor/pdfjs/cmaps/78ms-RKSJ-V.bcmap", "./vendor/pdfjs/cmaps/83pv-RKSJ-H.bcmap", "./vendor/pdfjs/cmaps/90ms-RKSJ-H.bcmap", "./vendor/pdfjs/cmaps/90ms-RKSJ-V.bcmap", "./vendor/pdfjs/cmaps/90msp-RKSJ-H.bcmap", "./vendor/pdfjs/cmaps/90msp-RKSJ-V.bcmap", "./vendor/pdfjs/cmaps/90pv-RKSJ-H.bcmap", "./vendor/pdfjs/cmaps/90pv-RKSJ-V.bcmap", "./vendor/pdfjs/cmaps/Add-H.bcmap", "./vendor/pdfjs/cmaps/Add-RKSJ-H.bcmap", "./vendor/pdfjs/cmaps/Add-RKSJ-V.bcmap", "./vendor/pdfjs/cmaps/Add-V.bcmap", "./vendor/pdfjs/cmaps/Adobe-CNS1-0.bcmap", "./vendor/pdfjs/cmaps/Adobe-CNS1-1.bcmap", "./vendor/pdfjs/cmaps/Adobe-CNS1-2.bcmap", "./vendor/pdfjs/cmaps/Adobe-CNS1-3.bcmap", "./vendor/pdfjs/cmaps/Adobe-CNS1-4.bcmap", "./vendor/pdfjs/cmaps/Adobe-CNS1-5.bcmap", "./vendor/pdfjs/cmaps/Adobe-CNS1-6.bcmap", "./vendor/pdfjs/cmaps/Adobe-CNS1-UCS2.bcmap", "./vendor/pdfjs/cmaps/Adobe-GB1-0.bcmap", "./vendor/pdfjs/cmaps/Adobe-GB1-1.bcmap", "./vendor/pdfjs/cmaps/Adobe-GB1-2.bcmap", "./vendor/pdfjs/cmaps/Adobe-GB1-3.bcmap", "./vendor/pdfjs/cmaps/Adobe-GB1-4.bcmap", "./vendor/pdfjs/cmaps/Adobe-GB1-5.bcmap", "./vendor/pdfjs/cmaps/Adobe-GB1-UCS2.bcmap", "./vendor/pdfjs/cmaps/Adobe-Japan1-0.bcmap", "./vendor/pdfjs/cmaps/Adobe-Japan1-1.bcmap", "./vendor/pdfjs/cmaps/Adobe-Japan1-2.bcmap", "./vendor/pdfjs/cmaps/Adobe-Japan1-3.bcmap", "./vendor/pdfjs/cmaps/Adobe-Japan1-4.bcmap", "./vendor/pdfjs/cmaps/Adobe-Japan1-5.bcmap", "./vendor/pdfjs/cmaps/Adobe-Japan1-6.bcmap", "./vendor/pdfjs/cmaps/Adobe-Japan1-UCS2.bcmap", "./vendor/pdfjs/cmaps/Adobe-Korea1-0.bcmap", "./vendor/pdfjs/cmaps/Adobe-Korea1-1.bcmap", "./vendor/pdfjs/cmaps/Adobe-Korea1-2.bcmap", "./vendor/pdfjs/cmaps/Adobe-Korea1-UCS2.bcmap", "./vendor/pdfjs/cmaps/B5-H.bcmap", "./vendor/pdfjs/cmaps/B5-V.bcmap", "./vendor/pdfjs/cmaps/B5pc-H.bcmap", "./vendor/pdfjs/cmaps/B5pc-V.bcmap", "./vendor/pdfjs/cmaps/CNS-EUC-H.bcmap", "./vendor/pdfjs/cmaps/CNS-EUC-V.bcmap", "./vendor/pdfjs/cmaps/CNS1-H.bcmap", "./vendor/pdfjs/cmaps/CNS1-V.bcmap", "./vendor/pdfjs/cmaps/CNS2-H.bcmap", "./vendor/pdfjs/cmaps/CNS2-V.bcmap", "./vendor/pdfjs/cmaps/ETHK-B5-H.bcmap", "./vendor/pdfjs/cmaps/ETHK-B5-V.bcmap", "./vendor/pdfjs/cmaps/ETen-B5-H.bcmap", "./vendor/pdfjs/cmaps/ETen-B5-V.bcmap", "./vendor/pdfjs/cmaps/ETenms-B5-H.bcmap", "./vendor/pdfjs/cmaps/ETenms-B5-V.bcmap", "./vendor/pdfjs/cmaps/EUC-H.bcmap", "./vendor/pdfjs/cmaps/EUC-V.bcmap", "./vendor/pdfjs/cmaps/Ext-H.bcmap", "./vendor/pdfjs/cmaps/Ext-RKSJ-H.bcmap", "./vendor/pdfjs/cmaps/Ext-RKSJ-V.bcmap", "./vendor/pdfjs/cmaps/Ext-V.bcmap", "./vendor/pdfjs/cmaps/GB-EUC-H.bcmap", "./vendor/pdfjs/cmaps/GB-EUC-V.bcmap", "./vendor/pdfjs/cmaps/GB-H.bcmap", "./vendor/pdfjs/cmaps/GB-V.bcmap", "./vendor/pdfjs/cmaps/GBK-EUC-H.bcmap", "./vendor/pdfjs/cmaps/GBK-EUC-V.bcmap", "./vendor/pdfjs/cmaps/GBK2K-H.bcmap", "./vendor/pdfjs/cmaps/GBK2K-V.bcmap", "./vendor/pdfjs/cmaps/GBKp-EUC-H.bcmap", "./vendor/pdfjs/cmaps/GBKp-EUC-V.bcmap", "./vendor/pdfjs/cmaps/GBT-EUC-H.bcmap", "./vendor/pdfjs/cmaps/GBT-EUC-V.bcmap", "./vendor/pdfjs/cmaps/GBT-H.bcmap", "./vendor/pdfjs/cmaps/GBT-V.bcmap", "./vendor/pdfjs/cmaps/GBTpc-EUC-H.bcmap", "./vendor/pdfjs/cmaps/GBTpc-EUC-V.bcmap", "./vendor/pdfjs/cmaps/GBpc-EUC-H.bcmap", "./vendor/pdfjs/cmaps/GBpc-EUC-V.bcmap", "./vendor/pdfjs/cmaps/H.bcmap", "./vendor/pdfjs/cmaps/HKdla-B5-H.bcmap", "./vendor/pdfjs/cmaps/HKdla-B5-V.bcmap", "./vendor/pdfjs/cmaps/HKdlb-B5-H.bcmap", "./vendor/pdfjs/cmaps/HKdlb-B5-V.bcmap", "./vendor/pdfjs/cmaps/HKgccs-B5-H.bcmap", "./vendor/pdfjs/cmaps/HKgccs-B5-V.bcmap", "./vendor/pdfjs/cmaps/HKm314-B5-H.bcmap", "./vendor/pdfjs/cmaps/HKm314-B5-V.bcmap", "./vendor/pdfjs/cmaps/HKm471-B5-H.bcmap", "./vendor/pdfjs/cmaps/HKm471-B5-V.bcmap", "./vendor/pdfjs/cmaps/HKscs-B5-H.bcmap", "./vendor/pdfjs/cmaps/HKscs-B5-V.bcmap", "./vendor/pdfjs/cmaps/Hankaku.bcmap", "./vendor/pdfjs/cmaps/Hiragana.bcmap", "./vendor/pdfjs/cmaps/KSC-EUC-H.bcmap", "./vendor/pdfjs/cmaps/KSC-EUC-V.bcmap", "./vendor/pdfjs/cmaps/KSC-H.bcmap", "./vendor/pdfjs/cmaps/KSC-Johab-H.bcmap", "./vendor/pdfjs/cmaps/KSC-Johab-V.bcmap", "./vendor/pdfjs/cmaps/KSC-V.bcmap", "./vendor/pdfjs/cmaps/KSCms-UHC-H.bcmap", "./vendor/pdfjs/cmaps/KSCms-UHC-HW-H.bcmap", "./vendor/pdfjs/cmaps/KSCms-UHC-HW-V.bcmap", "./vendor/pdfjs/cmaps/KSCms-UHC-V.bcmap", "./vendor/pdfjs/cmaps/KSCpc-EUC-H.bcmap", "./vendor/pdfjs/cmaps/KSCpc-EUC-V.bcmap", "./vendor/pdfjs/cmaps/Katakana.bcmap", "./vendor/pdfjs/cmaps/NWP-H.bcmap", "./vendor/pdfjs/cmaps/NWP-V.bcmap", "./vendor/pdfjs/cmaps/RKSJ-H.bcmap", "./vendor/pdfjs/cmaps/RKSJ-V.bcmap", "./vendor/pdfjs/cmaps/Roman.bcmap", "./vendor/pdfjs/cmaps/UniCNS-UCS2-H.bcmap", "./vendor/pdfjs/cmaps/UniCNS-UCS2-V.bcmap", "./vendor/pdfjs/cmaps/UniCNS-UTF16-H.bcmap", "./vendor/pdfjs/cmaps/UniCNS-UTF16-V.bcmap", "./vendor/pdfjs/cmaps/UniCNS-UTF32-H.bcmap", "./vendor/pdfjs/cmaps/UniCNS-UTF32-V.bcmap", "./vendor/pdfjs/cmaps/UniCNS-UTF8-H.bcmap", "./vendor/pdfjs/cmaps/UniCNS-UTF8-V.bcmap", "./vendor/pdfjs/cmaps/UniGB-UCS2-H.bcmap", "./vendor/pdfjs/cmaps/UniGB-UCS2-V.bcmap", "./vendor/pdfjs/cmaps/UniGB-UTF16-H.bcmap", "./vendor/pdfjs/cmaps/UniGB-UTF16-V.bcmap", "./vendor/pdfjs/cmaps/UniGB-UTF32-H.bcmap", "./vendor/pdfjs/cmaps/UniGB-UTF32-V.bcmap", "./vendor/pdfjs/cmaps/UniGB-UTF8-H.bcmap", "./vendor/pdfjs/cmaps/UniGB-UTF8-V.bcmap", "./vendor/pdfjs/cmaps/UniJIS-UCS2-H.bcmap", "./vendor/pdfjs/cmaps/UniJIS-UCS2-HW-H.bcmap", "./vendor/pdfjs/cmaps/UniJIS-UCS2-HW-V.bcmap", "./vendor/pdfjs/cmaps/UniJIS-UCS2-V.bcmap", "./vendor/pdfjs/cmaps/UniJIS-UTF16-H.bcmap", "./vendor/pdfjs/cmaps/UniJIS-UTF16-V.bcmap", "./vendor/pdfjs/cmaps/UniJIS-UTF32-H.bcmap", "./vendor/pdfjs/cmaps/UniJIS-UTF32-V.bcmap", "./vendor/pdfjs/cmaps/UniJIS-UTF8-H.bcmap", "./vendor/pdfjs/cmaps/UniJIS-UTF8-V.bcmap", "./vendor/pdfjs/cmaps/UniJIS2004-UTF16-H.bcmap", "./vendor/pdfjs/cmaps/UniJIS2004-UTF16-V.bcmap", "./vendor/pdfjs/cmaps/UniJIS2004-UTF32-H.bcmap", "./vendor/pdfjs/cmaps/UniJIS2004-UTF32-V.bcmap", "./vendor/pdfjs/cmaps/UniJIS2004-UTF8-H.bcmap", "./vendor/pdfjs/cmaps/UniJIS2004-UTF8-V.bcmap", "./vendor/pdfjs/cmaps/UniJISPro-UCS2-HW-V.bcmap", "./vendor/pdfjs/cmaps/UniJISPro-UCS2-V.bcmap", "./vendor/pdfjs/cmaps/UniJISPro-UTF8-V.bcmap", "./vendor/pdfjs/cmaps/UniJISX0213-UTF32-H.bcmap", "./vendor/pdfjs/cmaps/UniJISX0213-UTF32-V.bcmap", "./vendor/pdfjs/cmaps/UniJISX02132004-UTF32-H.bcmap", "./vendor/pdfjs/cmaps/UniJISX02132004-UTF32-V.bcmap", "./vendor/pdfjs/cmaps/UniKS-UCS2-H.bcmap", "./vendor/pdfjs/cmaps/UniKS-UCS2-V.bcmap", "./vendor/pdfjs/cmaps/UniKS-UTF16-H.bcmap", "./vendor/pdfjs/cmaps/UniKS-UTF16-V.bcmap", "./vendor/pdfjs/cmaps/UniKS-UTF32-H.bcmap", "./vendor/pdfjs/cmaps/UniKS-UTF32-V.bcmap", "./vendor/pdfjs/cmaps/UniKS-UTF8-H.bcmap", "./vendor/pdfjs/cmaps/UniKS-UTF8-V.bcmap", "./vendor/pdfjs/cmaps/V.bcmap", "./vendor/pdfjs/cmaps/WP-Symbol.bcmap", "./vendor/pdfjs/iccs/CGATS001Compat-v2-micro.icc", "./vendor/pdfjs/pdf.min.mjs", "./vendor/pdfjs/pdf.renderer.min.mjs", "./vendor/pdfjs/pdf.worker.min.mjs", "./vendor/pdfjs/standard_fonts/FoxitDingbats.pfb", "./vendor/pdfjs/standard_fonts/FoxitFixed.pfb", "./vendor/pdfjs/standard_fonts/FoxitFixedBold.pfb", "./vendor/pdfjs/standard_fonts/FoxitFixedBoldItalic.pfb", "./vendor/pdfjs/standard_fonts/FoxitFixedItalic.pfb", "./vendor/pdfjs/standard_fonts/FoxitSerif.pfb", "./vendor/pdfjs/standard_fonts/FoxitSerifBold.pfb", "./vendor/pdfjs/standard_fonts/FoxitSerifBoldItalic.pfb", "./vendor/pdfjs/standard_fonts/FoxitSerifItalic.pfb", "./vendor/pdfjs/standard_fonts/FoxitSymbol.pfb", "./vendor/pdfjs/standard_fonts/LiberationSans-Bold.ttf", "./vendor/pdfjs/standard_fonts/LiberationSans-BoldItalic.ttf", "./vendor/pdfjs/standard_fonts/LiberationSans-Italic.ttf", "./vendor/pdfjs/standard_fonts/LiberationSans-Regular.ttf", "./vendor/pdfjs/wasm/jbig2.wasm", "./vendor/pdfjs/wasm/jbig2_nowasm_fallback.js", "./vendor/pdfjs/wasm/openjpeg.wasm", "./vendor/pdfjs/wasm/openjpeg_nowasm_fallback.js", "./vendor/pdfjs/wasm/qcms_bg.wasm"];
const REQUIRED=[...CORE,...EXTRA].map(p=>new URL(p,SCOPE).href);
const ALLOW=new Set(REQUIRED);
const TOTAL_BYTES=7021820;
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
