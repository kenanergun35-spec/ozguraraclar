/** Pure functions shared by browser UI, workers and tests. */
export class ToolError extends Error {
  constructor(code) { super(code); this.name = 'ToolError'; this.code = code; }
}
export function fail(code) { throw new ToolError(code); }
export const LIMITS = { bytes: 100 * 1024 * 1024, pixels: 32_000_000, dimension: 12000, pages: 100, allPages: 2000, text: 1_000_000, files: 100 };
export const lookup = (pair, lang) => pair[lang === 'en' ? 1 : 0];
export const searchKey = s => String(s).toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/\p{M}/gu,'');
export const prefs = { get(k) {try{return localStorage.getItem(k)}catch{return null}}, set(k,v) {try{localStorage.setItem(k,v)}catch{}} };
export function validSupport(s) { try { const u=new URL(s); return u.protocol==='https:' && !u.username && !u.password; } catch { return false; } }
export function supportActive(enabled,url){return enabled===true&&validSupport(url)}
export function parseNumber(value, min, max, integer=false) {
  if (String(value).trim()==='') fail('number');
  const n=Number(value);
  if(!Number.isFinite(n)||n<min||n>max||(integer&&!Number.isInteger(n))) fail('number');
  return n;
}
export function pageIndices(input,count) {
  if(!Number.isInteger(count)||count<1||count>LIMITS.allPages) fail('pages');
  if(!input.trim())return Array.from({length:count},(_,i)=>i);
  const out=[];
  for(const part of input.split(',')){
    const m=part.trim().match(/^(\d+)(?:-(\d+))?$/);
    if(!m)fail('range');
    const a=Number(m[1]),b=Number(m[2]||m[1]);
    if(a<1||b<a||b>count||out.length+b-a+1>LIMITS.allPages)fail('range');
    for(let i=a;i<=b;i++)out.push(i-1);
  }
  return out;
}
export function safeName(s) {return String(s||'ozgur').replace(/[\\/:*?"<>|\x00-\x1f\x7f]/g,'_').trim().slice(0,110)||'ozgur'}
export const stem = s => safeName(s).replace(/\.[^.]+$/,'')||'ozgur';
export function detectType(bytes) {
  const a=bytes, ascii=(i,n)=>String.fromCharCode(...a.subarray(i,i+n));
  if(/^%PDF-[12]\.\d/.test(ascii(0,8)))return 'application/pdf';
  if(a[0]===0xff&&a[1]===0xd8&&a[2]===0xff)return 'image/jpeg';
  if(a.length>=8&&[137,80,78,71,13,10,26,10].every((v,i)=>a[i]===v))return 'image/png';
  if(ascii(0,4)==='RIFF'&&ascii(8,4)==='WEBP')return 'image/webp';
  return null;
}
// Read image dimensions before requesting a full-size bitmap.
export function imageDimensions(a,type) {
  const d=new DataView(a.buffer,a.byteOffset,a.byteLength), str=(i,n)=>String.fromCharCode(...a.subarray(i,i+n));
  if(type==='image/png'&&a.length>=24&&str(12,4)==='IHDR')return [d.getUint32(16),d.getUint32(20)];
  if(type==='image/jpeg'){
    let i=2;
    while(i+3<a.length){
      if(a[i++]!==255)break;
      while(a[i]===255)i++;
      const marker=a[i++]; if(marker===0xd9||marker===0xda)break;
      if(marker===0x01||(marker>=0xd0&&marker<=0xd7))continue;
      if(i+2>a.length)break;
      const len=d.getUint16(i); if(len<2||i+len>a.length)break;
      if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker)&&len>=7)return [d.getUint16(i+5),d.getUint16(i+3)];
      i+=len;
    }
  }
  if(type==='image/webp'){
    let i=12;
    while(i+8<=a.length){
      const tag=str(i,4),size=d.getUint32(i+4,true),p=i+8;
      if(tag==='VP8X'&&p+10<=a.length)return [1+a[p+4]+256*a[p+5]+65536*a[p+6],1+a[p+7]+256*a[p+8]+65536*a[p+9]];
      if(tag==='VP8L'&&p+5<=a.length&&a[p]===0x2f){const v=d.getUint32(p+1,true);return [1+(v&0x3fff),1+((v>>>14)&0x3fff)]}
      if(tag==='VP8 '&&p+10<=a.length&&a[p+3]===157&&a[p+4]===1&&a[p+5]===42)return [d.getUint16(p+6,true)&0x3fff,d.getUint16(p+8,true)&0x3fff];
      if(size>a.length-p)break;i=p+size+(size%2);
    }
  }
  fail('badImage');
}
// EXIF orientation: return 1 unless a valid orientation tag indicates otherwise.
export function jpegOrientation(a){
  const d=new DataView(a.buffer,a.byteOffset,a.byteLength);
  let i=2;
  while(i+4<=a.length){
    if(a[i++]!==255)break;while(a[i]===255)i++;
    const marker=a[i++];if(marker===0xda||marker===0xd9)break;
    if(i+2>a.length)break;const length=d.getUint16(i);
    if(length<2||i+length>a.length)break;
    const p=i+2;
    if(marker===0xe1&&length>=16&&String.fromCharCode(...a.subarray(p,p+6))==='Exif\0\0'){
      const start=p+6,end=i+length;
      if(start+8>end)break;
      const little=a[start]===73&&a[start+1]===73;
      if(!little&&!(a[start]===77&&a[start+1]===77))break;
      if(d.getUint16(start+2,little)!==42)break;
      const directory=start+d.getUint32(start+4,little);
      if(directory+2>end||directory<start)break;
      const count=d.getUint16(directory,little);
      for(let n=0;n<count;n++){
        const entry=directory+2+12*n;if(entry+12>end)break;
        if(d.getUint16(entry,little)===0x112&&d.getUint16(entry+2,little)===3&&d.getUint32(entry+4,little)===1){
          const rotation=d.getUint16(entry+8,little);return rotation>=1&&rotation<=8?rotation:1;
        }
      }
    }
    i+=length;
  }
  return 1;
}
export function webpHasAlpha(a){
  const str=(i,n)=>String.fromCharCode(...a.subarray(i,i+n));
  const d=new DataView(a.buffer,a.byteOffset,a.byteLength);
  for(let i=12;i+8<=a.length;){
    const tag=str(i,4),size=d.getUint32(i+4,true),p=i+8;
    if(tag==='VP8X'&&p<a.length)return Boolean(a[p]&16);
    if(tag==='VP8L'&&p+5<=a.length)return Boolean(d.getUint32(p+1,true)&0x10000000);
    if(tag==='VP8 ')return false;
    if(size>a.length-p)break;i=p+size+size%2;
  }
  return true; // Preserve possible transparency when uncertain.
}
export function checkDimensions(w,h) {
  if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1||w>LIMITS.dimension||h>LIMITS.dimension||w*h>LIMITS.pixels)fail('pixels');
}
export function graphemes(s,locale='tr'){return typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter(locale,{granularity:'grapheme'}).segment(s),x=>x.segment):Array.from(s)}
export function secureIndex(n) { if(!Number.isInteger(n)||n<1||n>256||!globalThis.crypto?.getRandomValues)fail('crypto'); let a=new Uint8Array(1),limit=256-256%n;do{crypto.getRandomValues(a)}while(a[0]>=limit);return a[0]%n; }
export function password(length,sets,exclude=false) {
  let groups=sets.filter(Boolean).map(g=>exclude?g.replace(/[0O1lI|]/g,''):g).filter(Boolean);
  if(!groups.length||length<groups.length||length<8||length>128)fail('password');
  const all=groups.join(''),out=groups.map(g=>g[secureIndex(g.length)]);
  while(out.length<length)out.push(all[secureIndex(all.length)]);
  for(let i=out.length-1;i>0;i--){let j=secureIndex(i+1);[out[i],out[j]]=[out[j],out[i]]}
  return out.join('');
}
export function uuid(){let a=crypto.getRandomValues(new Uint8Array(16));a[6]=(a[6]&15)|64;a[8]=(a[8]&63)|128;let x=Array.from(a,v=>v.toString(16).padStart(2,'0')).join('');return [x.slice(0,8),x.slice(8,12),x.slice(12,16),x.slice(16,20),x.slice(20)].join('-')}
export function base64(s,decode=false,urlSafe=false){
  if(!decode){let bytes=new TextEncoder().encode(s),bin='';for(let i=0;i<bytes.length;i+=8192)bin+=String.fromCharCode(...bytes.subarray(i,i+8192));let r=btoa(bin);return urlSafe?r.replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''):r;}
  let input=s.replace(/\s/g,'');if(urlSafe)input=input.replace(/-/g,'+').replace(/_/g,'/');
  if(!/^[A-Za-z0-9+/]*={0,2}$/.test(input)||input.length%4===1)fail('encoding');
  try{return new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(input),x=>x.charCodeAt(0)))}catch{fail('encoding')}
}
export function formatSize(n,locale='tr'){const unit=n>=1048576?'MiB':n>=1024?'KiB':locale==='tr'?'bayt':'bytes';const v=n>=1048576?n/1048576:n>=1024?n/1024:n;return v.toLocaleString(locale,{maximumFractionDigits:2})+' '+unit}
export async function validatedFiles(files,expected){
  if(!files.length)fail('noFiles');if(files.length>LIMITS.files||files.some(f=>!f.size)||files.reduce((n,f)=>n+f.size,0)>LIMITS.bytes)fail('files');
  const result=[];
  for(const f of files){
    let head=new Uint8Array(await f.slice(0,1024*1024).arrayBuffer()),type=detectType(head);
    if(expected==='pdf'&&type!=='application/pdf')fail('badPdf');
    if(expected==='image'){if(!type?.startsWith('image/'))fail('badImage');const [w,h]=imageDimensions(head,type);checkDimensions(w,h)}
    result.push({file:f,type,...(type==='image/jpeg'?{orientation:jpegOrientation(head)}:type==='image/webp'?{alpha:webpHasAlpha(head)}:{})});
  }
  return result;
}
export function visualBox(box,rotation) {
  const r=((rotation%360)+360)%360;
  const w=box.width,h=box.height;
  return {width:r%180?h:w,height:r%180?w:h,angle:r,point(u,v){
    if(r===90)return {x:box.x+w-v,y:box.y+u};
    if(r===180)return {x:box.x+w-u,y:box.y+h-v};
    if(r===270)return {x:box.x+v,y:box.y+h-u};
    return {x:box.x+u,y:box.y+v};
  }}
}
