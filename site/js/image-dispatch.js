import {imageTool} from './image-tools.js';
import {ToolError} from './core.js';
import {zipFiles} from './dependencies.js';
export async function processImages(id,values,files,ctx){
  // Browsers that cannot render/encode via OffscreenCanvas use the same
  // bounded implementation on the main thread as a compatibility fallback.
  if(typeof OffscreenCanvas!=='function'||typeof OffscreenCanvas.prototype.convertToBlob!=='function'||typeof Worker!=='function')return imageTool(id,values,files,ctx);
  ctx.check();
  const result=await new Promise((resolve,reject)=>{
    const worker=new Worker(new URL('./image-worker.js',import.meta.url),{type:'module'});
    let done=false;
    const end=(fn,arg)=>{if(done)return;done=true;worker.terminate();ctx.signal.removeEventListener('abort',abort);fn(arg)};
    const abort=()=>end(reject,new DOMException('Cancelled','AbortError'));
    ctx.signal.addEventListener('abort',abort,{once:true});if(ctx.signal.aborted){abort();return}
    worker.onmessage=e=>{if(e.data.progress)ctx.progress(...e.data.progress);else if(e.data.error)end(reject,new ToolError(e.data.error));else end(resolve,e.data.result)};
    worker.onerror=()=>end(reject,new ToolError('dependency'));
    try{worker.postMessage({id,values,files,lang:ctx.lang})}catch(e){end(reject,e)}
  });
  ctx.check();
  if(result.files?.length>1){
    const entries=result.files,blob=await zipFiles(entries);ctx.check();
    result.chainFiles=entries;result.files=[{name:id+'.zip',blob}];
  }
  return result;
}
