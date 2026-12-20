import { fail,parseNumber } from './core.js';
import {loadScript} from './dependencies.js';
import {canvas,encode,release} from './image-tools.js';
export async function qrTool(v){
  if(!v.text.trim())fail('empty');
  if(new TextEncoder().encode(v.text).length>2953)fail('qrLimit');
  const qr=await loadScript('qrcode.js','qrcode');
  qr.stringToBytes=qr.stringToBytesFuncs['UTF-8'];
  let code=qr(0,v.ecc);
  try{code.addData(v.text,'Byte');code.make()}catch{fail('qrLimit')}
  const n=code.getModuleCount(),k=parseNumber(v.module,2,16,true),size=(n+8)*k,c=canvas(size,size),g=c.getContext('2d');
  try{
    g.fillStyle='#fff';g.fillRect(0,0,size,size);g.fillStyle='#000';
    let path='';
    for(let r=0;r<n;r++)for(let j=0;j<n;j++)if(code.isDark(r,j)){g.fillRect((j+4)*k,(r+4)*k,k,k);path+=`M${j+4} ${r+4}h1v1h-1z`}
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n+8} ${n+8}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path d="${path}" fill="black"/></svg>`;
    return {files:[{name:'qr.png',blob:await encode(c,'image/png',1),preview:true},{name:'qr.svg',blob:new Blob([svg],{type:'image/svg+xml'})}]};
  }finally{release(c)}
}
