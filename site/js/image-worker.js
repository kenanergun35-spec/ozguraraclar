import { imageTool } from './image-tools.js';
self.onmessage=async ({data})=>{
  try{
    const ctx={lang:data.lang,worker:true,check(){},progress(a,b){postMessage({progress:[a,b]})},pause:()=>Promise.resolve()};
    const result=await imageTool(data.id,data.values,data.files,ctx);
    postMessage({result});
  }catch(e){postMessage({error:e.code||'operation'})}
};
