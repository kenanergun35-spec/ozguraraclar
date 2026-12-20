import { fail, checkDimensions, stem, parseNumber, formatSize } from './core.js';
import { zipFiles } from './dependencies.js';
const number=(v,min,max)=>parseNumber(v,min,max,true);
export function canvas(w,h){checkDimensions(w,h);let c=typeof document==='undefined'?new OffscreenCanvas(w,h):document.createElement('canvas');c.width=w;c.height=h;return c}
export function release(c){if(c)c.width=c.height=0}
export async function encode(c,type,q){
  const b=typeof c.convertToBlob==='function'?await c.convertToBlob({type,quality:q}):await new Promise(resolve=>c.toBlob(resolve,type,q));
  if(!b||b.type!==type)fail('encodeImage');return b;
}
export async function bitmap(file){try{const b=await createImageBitmap(file,{imageOrientation:'from-image'});try{checkDimensions(b.width,b.height);return b}catch(e){b.close();throw e}}catch(e){if(e.code)throw e;fail('badImage')}}
const extension={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'};
export async function imageTool(id,v,files,ctx){
  const outputs=[],skipped=[];let originalBytes=0,newBytes=0;
  for(let i=0;i<files.length;i++){
    ctx.check();const {file,type}=files[i];let b,c;
    try{
      b=await bitmap(file);let w=b.width,h=b.height;
      if(id==='imageinfo')return {text:`${w} × ${h} px\n${(w*h/1e6).toLocaleString(ctx.lang,{maximumFractionDigits:2})} MP\n${type}\n${(w/h).toFixed(3)}:1\n${formatSize(file.size,ctx.lang)}`};
      const q=number(v.quality,1,100)/100,t=v.format==='original'?type:v.format;
      if(['compress','convert','resize'].includes(id)){
        const target=number(v.width,id==='resize'?1:0,12000)||w;
        w=id==='resize'&&v.upscale?target:Math.min(w,target);h=Math.max(1,Math.round(b.height*w/b.width));
      }
      let x=0,y=0,angle=0;
      if(id==='crop'){x=number(v.x,0,12000);y=number(v.y,0,12000);w=number(v.w,1,12000);h=number(v.h,1,12000);if(x+w>b.width||y+h>b.height)fail('crop')}
      if(id==='rotateimg'){angle=number(v.angle,90,270);if(angle%180)[w,h]=[h,w]}
      c=canvas(w,h);let g=c.getContext('2d',{willReadFrequently:id==='gray'||id==='contrast'});
      if(t==='image/jpeg'){g.fillStyle='white';g.fillRect(0,0,w,h)}
      if(angle){g.translate(w/2,h/2);g.rotate(angle*Math.PI/180);g.drawImage(b,-b.width/2,-b.height/2)}
      else if(id==='flip'){g.translate(v.direction==='horizontal'?w:0,v.direction==='vertical'?h:0);g.scale(v.direction==='horizontal'?-1:1,v.direction==='vertical'?-1:1);g.drawImage(b,0,0)}
      else if(id==='crop')g.drawImage(b,x,y,w,h,0,0,w,h);
      else g.drawImage(b,0,0,w,h);
      if(id==='gray'||id==='contrast'){
        let data=g.getImageData(0,0,w,h),a=data.data,f=id==='contrast'?number(v.contrast,0,300)/100:1;
        for(let j=0;j<a.length;j+=4){if(id==='gray'){let k=.2126*a[j]+.7152*a[j+1]+.0722*a[j+2];a[j]=a[j+1]=a[j+2]=k}else for(let k=0;k<3;k++)a[j+k]=(a[j+k]-128)*f+128}
        g.putImageData(data,0,0);
      }
      const blob=await encode(c,t,q);ctx.check();originalBytes+=file.size;newBytes+=blob.size;if(newBytes>200*1024*1024)fail('outputLimit');
      outputs.push({name:stem(file.name)+'-'+id+(files.length>1?'-'+(i+1):'')+'.'+extension[blob.type],blob,preview:true});
    }catch(e){if(e.name==='AbortError'||e.code==='outputLimit'||files.length===1)throw e;skipped.push(file.name)}
    finally{b?.close();release(c)}
    ctx.progress(i+1,files.length);await ctx.pause();
  }
  if(!outputs.length)fail('badImage');
  const result={files:outputs,originalBytes,newBytes,skipped};
  if(outputs.length>1&&!ctx.worker){const blob=await zipFiles(outputs);ctx.check();result.files=[{name:id+'.zip',blob}];result.chainFiles=outputs;}
  return result;
}
