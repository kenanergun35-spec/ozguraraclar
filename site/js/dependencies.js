import { fail } from './core.js';
const vendor=new URL('../vendor/',import.meta.url);
export const vendorUrl=name=>new URL(name,vendor).href;
const scripts=new Map();
export async function loadScript(name,globalName){
  if(globalThis[globalName])return globalThis[globalName];
  if(!scripts.has(name))scripts.set(name,new Promise((resolve,reject)=>{
    const s=document.createElement('script');s.src=vendorUrl(name);
    s.onload=()=>globalThis[globalName]?resolve(globalThis[globalName]):reject(new Error('dependency'));
    s.onerror=()=>{s.remove();reject(new Error('dependency'))};document.head.append(s);
  }).catch(()=>{scripts.delete(name);fail('dependency')}));
  return scripts.get(name);
}
let pdfjsPromise;
export async function loadPdfjs(){
  if(!pdfjsPromise)pdfjsPromise=import(vendorUrl('pdfjs/pdf.min.mjs')).then(lib=>{lib.GlobalWorkerOptions.workerSrc=vendorUrl('pdfjs/pdf.worker.min.mjs');return lib}).catch(()=>{pdfjsPromise=null;fail('dependency')});
  return pdfjsPromise;
}
export async function zipFiles(files){
  const JSZip=await loadScript('jszip.min.js','JSZip'),zip=new JSZip();
  let total=0;
  for(const {name,blob} of files){total+=blob.size;if(total>200*1024*1024)fail('outputLimit');zip.file(name,blob)}
  return zip.generateAsync({type:'blob',compression:'STORE'});
}
