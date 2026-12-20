/* Module worker: PDF-lib encoder/parser is loaded locally and only as required.
   UMD bundle can be loaded through a separate classic worker instead; here the
   module receives an ESM import wrapper that exposes the same PDFLib namespace. */
import { fail, pageIndices, visualBox, LIMITS } from './core.js';
import '../vendor/pdf-lib.min.js';
const { PDFDocument, StandardFonts, rgb, degrees } = self.PDFLib;

const read=async b=>{
  try{const doc=await PDFDocument.load(b,{updateMetadata:false});if(!doc.getPageCount()||doc.getPageCount()>LIMITS.allPages)fail('pages');return doc}
  catch(e){if(e.code)throw e;if(/encrypt|password/i.test(e.message))fail('encrypted');fail('readPdf')}
};
const outBytes=async doc=>{if(!doc.getPageCount()||doc.getPageCount()>LIMITS.allPages)fail('pages');let b=await doc.save({useObjectStreams:true,addDefaultPage:false});if(b.byteLength>200*1024*1024)fail('outputLimit');return b};
const progress=(a,b)=>postMessage({progress:[a,b]});
async function run({id,v,files,images,plan}){
  if(id==='jpgpdf'||id==='rasterpdf'){
    const doc=await PDFDocument.create();
    for(let i=0;i<images.length;i++){
      const item=images[i],img=item.type==='image/png'?await doc.embedPng(item.bytes):await doc.embedJpg(item.bytes);
      let w,h,margin=Number(v.margin)||0;
      if(id==='rasterpdf'){w=item.width;h=item.height;margin=0}
      else if(v.paper==='a4'){[w,h]=img.width>img.height?[842,595]:[595,842]}
      else {const scale=Math.min(1,1000/Math.max(img.width,img.height));w=img.width*scale+2*margin;h=img.height*scale+2*margin}
      const factor=Math.min((w-2*margin)/img.width,(h-2*margin)/img.height),iw=img.width*factor,ih=img.height*factor;
      const page=doc.addPage([w,h]);page.drawImage(img,{x:(w-iw)/2,y:(h-ih)/2,width:iw,height:ih});progress(i+1,images.length)
    }return {bytes:await outBytes(doc)};
  }
  if(id==='merge'||id==='split'||id==='edit'||id==='reversepdf'){
    const dest=await PDFDocument.create();
    for(let f=0;f<files.length;f++){
      const src=await read(files[f]);
      let entries;
      if(id==='edit'&&v.editMode==='visual'){if(!plan?.length)fail('pages');entries=plan}
      else {let inds=id==='split'||id==='edit'?pageIndices(v.pages||'',src.getPageCount()):src.getPageIndices();if(id==='reversepdf')inds.reverse();entries=inds.map(index=>({index,rotation:id==='edit'?Number(v.angle):0}))}
      if(dest.getPageCount()+entries.length>LIMITS.allPages)fail('pages');
      const copied=await dest.copyPages(src,entries.map(x=>x.index));
      copied.forEach((page,i)=>{if(id==='edit')page.setRotation(degrees((page.getRotation().angle+entries[i].rotation)%360));dest.addPage(page)});
      progress(f+1,files.length);
    }return {bytes:await outBytes(dest)};
  }
  const doc=await read(files[0]);
  if(id==='pdfinfo'){
    const pages=doc.getPages(),sizes=pages.slice(0,100).map((p,i)=>{const b=visualBox(p.getCropBox(),p.getRotation().angle);return `${i+1}: ${b.width.toFixed(1)} × ${b.height.toFixed(1)} pt`});
    return {info:{pages:pages.length,title:doc.getTitle()||'',author:doc.getAuthor()||'',creator:doc.getCreator()||'',sizes}};
  }
  if(id==='pdfsmall')return {bytes:await outBytes(doc)};
  if(id==='watermark'||id==='numberpdf'){
    let font;
    if(id==='watermark'){
      if(!v.mark.trim()||v.mark.length>200)fail('empty');
      await import('../vendor/fontkit.umd.min.js');doc.registerFontkit(self.fontkit);
      const response=await fetch(new URL('../vendor/DejaVuSans.ttf',import.meta.url));if(!response.ok)fail('dependency');
      font=await doc.embedFont(await response.arrayBuffer(),{subset:true});
      if([...v.mark].some(c=>!font.getCharacterSet().includes(c.codePointAt(0))))fail('encoding');
    }else font=await doc.embedFont(StandardFonts.Helvetica);
    const all=doc.getPages();
    all.forEach((page,i)=>{
      const label=id==='watermark'?v.mark.trim():String(Number(v.start)+i)+(v.total?'/'+String(Number(v.start)+all.length-1):'');
      const box=visualBox(page.getCropBox(),page.getRotation().angle);
      const size=Math.min(Number(v.size),Number(v.size)*box.width*.8/Math.max(1,font.widthOfTextAtSize(label,Number(v.size))),box.height*.12);
      const w=font.widthOfTextAtSize(label,size);
      const y=v.position==='top'?box.height*.91-size:v.position==='bottom'?box.height*.06:(box.height-size)/2;
      const point=box.point((box.width-w)/2,Math.max(0,y));
      page.drawText(label,{...point,size,font,rotate:degrees(box.angle),color:rgb(.32,.32,.32),opacity:id==='watermark'?Number(v.opacity)/100:1});
      progress(i+1,all.length);
    });return {bytes:await outBytes(doc)}
  }
  fail('operation');
}
self.onmessage=async e=>{
  try{const result=await run(e.data);postMessage({result},result.bytes?[result.bytes.buffer]:[])}
  catch(err){postMessage({error:err.code||(/encrypt|password/i.test(err.message)?'encrypted':'operation')})}
};
