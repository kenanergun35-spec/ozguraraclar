import { fail, ToolError, LIMITS, pageIndices, stem, parseNumber, formatSize } from './core.js';
import { loadPdfjs, vendorUrl, zipFiles } from './dependencies.js';
import { bitmap,canvas,encode,release } from './image-tools.js';
export async function runPdfWorker(data,ctx){
  ctx.check();
  return new Promise((resolve,reject)=>{
    const worker=new Worker(new URL('./pdf-worker.js',import.meta.url),{type:'module'});
    let finished=false;
    const end=(fn,arg)=>{if(finished)return;finished=true;worker.terminate();ctx.signal.removeEventListener('abort',abort);fn(arg)};
    const abort=()=>end(reject,new DOMException('Cancelled','AbortError'));
    ctx.signal.addEventListener('abort',abort,{once:true});
    if(ctx.signal.aborted){abort();return}
    worker.onerror=()=>end(reject,new ToolError('dependency'));
    worker.onmessage=e=>{if(e.data.progress)ctx.progress(...e.data.progress);else if(e.data.error)end(reject,new ToolError(e.data.error));else end(resolve,e.data.result)};
    const transferable=[...(data.files||[]),...(data.images||[]).map(x=>x.bytes)];
    try{worker.postMessage(data,transferable)}catch(e){end(reject,e)}
  });
}
export async function pdfDocument(file,signal){
  if(signal?.aborted)throw new DOMException('Cancelled','AbortError');
  const lib=await loadPdfjs();
  const task=lib.getDocument({
    data:new Uint8Array(await file.arrayBuffer()),
    cMapUrl:vendorUrl('pdfjs/cmaps/'), cMapPacked:true, standardFontDataUrl:vendorUrl('pdfjs/standard_fonts/'),
    wasmUrl:vendorUrl('pdfjs/wasm/'), iccUrl:vendorUrl('pdfjs/iccs/'),
    isEvalSupported:false, useSystemFonts:true, disableFontFace:false, useWasm:false, maxImageSize:LIMITS.pixels, enableXfa:false
  });
  const abort=()=>{task.destroy().catch(()=>{})};
  signal?.addEventListener('abort',abort,{once:true});
  if(signal?.aborted)abort();
  try{
    const doc=await task.promise;
    if(doc.numPages>LIMITS.allPages){await task.destroy();fail('pages')}
    return {doc,close:async()=>{signal?.removeEventListener('abort',abort);await task.destroy()}};
  }catch(e){signal?.removeEventListener('abort',abort);await task.destroy().catch(()=>{});if(signal?.aborted)throw new DOMException('Cancelled','AbortError');if(e.code)throw e;if(e.name==='PasswordException'||/password/i.test(e.message))fail('encrypted');fail('readPdf')}
}
export async function renderPage(doc,index,scale,signal,thumb=false){
  const p=await doc.getPage(index+1);let c,task;
  const abort=()=>task?.cancel();
  try{
    if(signal?.aborted)throw new DOMException('Cancelled','AbortError');
    const base=p.getViewport({scale:1});
    const v=p.getViewport({scale:thumb?Math.min(1,220/base.width,260/base.height):scale});
    c=canvas(Math.ceil(v.width),Math.ceil(v.height));
    task=p.render({canvasContext:c.getContext('2d'),canvas:c,viewport:v,background:'#ffffff'});
    signal?.addEventListener('abort',abort,{once:true});
    if(signal?.aborted)abort();
    await task.promise;
    return {canvas:c,width:base.width,height:base.height};
  }catch(e){release(c);if(signal?.aborted)throw new DOMException('Cancelled','AbortError');throw e}
  finally{signal?.removeEventListener('abort',abort);p.cleanup()}
}
const limitOutput=n=>{if(n>200*1024*1024)fail('outputLimit')};
export async function pdfTool(id,v,files,ctx,plan){
  const total=files.reduce((n,x)=>n+x.file.size,0),base=stem(files[0].file.name);
  let result;
  if(id==='pdfjpg'||(id==='pdfsmall'&&v.mode==='raster')){
    const {doc,close}=await pdfDocument(files[0].file,ctx.signal);
    let outputs=[],images=[],sum=0;
    try{
      const inds=id==='pdfjpg'?pageIndices(v.pages||'',doc.numPages):pageIndices('',doc.numPages);
      if(inds.length>LIMITS.pages)fail('pages');
      const scale=parseNumber(v.scale,50,300,true)/100,q=parseNumber(v.quality,1,100,true)/100;
      for(let i=0;i<inds.length;i++){
        ctx.check();let p=await renderPage(doc,inds[i],scale,ctx.signal);
        try{const blob=await encode(p.canvas,'image/jpeg',q);sum+=blob.size;limitOutput(sum);
          if(id==='pdfjpg')outputs.push({name:`${base}-${String(i+1).padStart(3,'0')}-p${inds[i]+1}.jpg`,blob,preview:false});
          else images.push({bytes:await blob.arrayBuffer(),type:'image/jpeg',width:p.width,height:p.height});
        }finally{release(p.canvas)}
        ctx.progress(i+1,inds.length);await ctx.pause();
      }
    }finally{await close().catch(()=>{})}
    if(id==='pdfjpg'){
      const blob=await zipFiles(outputs);ctx.check();
      return {files:[{name:base+'-pages.zip',blob}],chainFiles:outputs};
    }
    result=await runPdfWorker({id:'rasterpdf',images,v},ctx);
  }else if(id==='jpgpdf'){
    const images=[];let sum=0;
    const quality=parseNumber(v.quality,1,100,true)/100;parseNumber(v.margin,0,100,true);
    for(let i=0;i<files.length;i++){
      ctx.check();const {file,type,orientation,alpha}=files[i];let b,c;
      try{
        // Decode using EXIF orientation, then retain PNG transparency. JPEG and
        // WebP are re-encoded as JPEG to avoid unnecessary PNG inflation.
        b=await bitmap(file);
        if(type==='image/jpeg'&&orientation===1&&v.keepJpeg){
          const bytes=await file.arrayBuffer();sum+=bytes.byteLength;limitOutput(sum);images.push({bytes,type});
          ctx.progress(i+1,files.length);await ctx.pause();continue;
        }
        c=canvas(b.width,b.height);const g=c.getContext('2d');
        const target=type==='image/jpeg'||(type==='image/webp'&&!alpha)?'image/jpeg':'image/png';
        if(target==='image/jpeg'){g.fillStyle='white';g.fillRect(0,0,c.width,c.height)}
        g.drawImage(b,0,0);const blob=await encode(c,target,quality);sum+=blob.size;limitOutput(sum);
        images.push({bytes:await blob.arrayBuffer(),type:target});
      }finally{b?.close();release(c)}
      ctx.progress(i+1,files.length);await ctx.pause();
    }
    result=await runPdfWorker({id,v,images},ctx);
  }else{
    if(id==='merge'&&files.length<2)fail('twoFiles');
    const buffers=[];for(const {file} of files){ctx.check();buffers.push(await file.arrayBuffer())}
    result=await runPdfWorker({id,v,files:buffers,plan},ctx);
  }
  if(result.info){
    const i=result.info,tr=(a,b)=>ctx.lang==='tr'?a:b;
    return {text:[tr('Sayfa','Pages')+': '+i.pages,tr('Dosya boyutu','File size')+': '+formatSize(total,ctx.lang),tr('Başlık','Title')+': '+i.title,tr('Yazar','Author')+': '+i.author,tr('Oluşturucu','Creator')+': '+i.creator,...i.sizes].join('\n')};
  }
  const blob=new Blob([result.bytes],{type:'application/pdf'});
  return {files:[{name:base+'-'+id+'.pdf',blob}],...(id==='pdfsmall'?{originalBytes:total,newBytes:blob.size}:{})};
}
