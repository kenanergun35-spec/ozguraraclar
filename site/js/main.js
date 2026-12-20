import { tools,getTool,categories } from './registry.js';
import { schema,fileKinds,multiTools,usesFileOutput } from './schema.js';
import { lookup,prefs,searchKey,validatedFiles,parseNumber,safeName,stem,formatSize,supportActive,fail,LIMITS } from './core.js';
import { message,errorCode } from './i18n.js';
import { SUPPORT_ENABLED,SUPPORT_URL } from './config.js';
import { textTool } from './text-tools.js';
import { bitmap,canvas,release } from './image-tools.js';
import { processImages } from './image-dispatch.js';
import { pdfTool,pdfDocument,renderPage } from './pdf-tools.js';
import { qrTool } from './qr-tool.js';
import {initOffline,offlineLanguage} from './offline.js';
import { formatCents,formatDecimal } from './decimal.js';
import { documentTool } from './documents.js';

const root=new URL('../',import.meta.url);
const $=id=>document.getElementById(id);
const el=(tag,cls='',text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
const ui=key=>message(key,lang), tr=pair=>lookup(pair,lang);
const addr=(id,l=lang)=>new URL(id?l+'/'+id+'/':l==='en'?'en/':'',root).href;
const support=supportActive(SUPPORT_ENABLED,SUPPORT_URL);
const publicBase=document.querySelector('meta[name="ozgur-public-base"]')?.content;
let lang=document.documentElement.lang==='en'?'en':'tr',active=getTool(document.body.dataset.tool)||null;
let filter='all',files=[],plan=[],undo=[],previewController,previewReady=false,operation,outputURLs=[],previewURLs=[],lastResult=null,loadingPreview=false;
const controls=new Map(),fieldRows=new Map(),localized=[];
const parseStored=k=>{try{const a=JSON.parse(prefs.get(k)||'[]');return Array.isArray(a)?a.filter(x=>getTool(x)):[]}catch{return []}};
let favorites=new Set(parseStored('favorites')),recent=parseStored('recent');
let statusKey='',statusClass='';
const iconByCategory={PDF:'▤',IMG:'▧',TXT:'Aa',SEC:'◇',DAY:'✦'};
const iconByTool={merge:'⊞',split:'✂',edit:'↻',jpgpdf:'▧',pdfjpg:'⇩',compress:'⇲',convert:'⇄',watermark:'▨',numberpdf:'#',reversepdf:'⇅',pdfinfo:'ⓘ',pdfsmall:'⇣',resize:'⤢',crop:'⌑',gray:'◐',contrast:'◑',flip:'↔',rotateimg:'↻',batch:'▦',imageinfo:'ⓘ',qr:'▦',password:'⚿',hash:'#',uuid:'◇',text:'Aa',vat:'%',discount:'%',percent:'%',tip:'÷',cv:'▤',quote:'▤'};
function button(label,fn,cls='secondary'){const b=el('button',cls,label);b.type='button';b.addEventListener('click',fn);return b}
function smallButton(symbol,key,fn){const b=button(symbol,fn,'smallbtn');b.title=ui(key);b.setAttribute('aria-label',ui(key));return b}
function status(key='',type=''){statusKey=key;statusClass=type;$('status').textContent=key?ui(key):'';$('status').className='status '+type}
function releaseURLs(list){for(const url of list)URL.revokeObjectURL(url);list.length=0}
function clearOutput(){releaseURLs(outputURLs);$('output').replaceChildren();lastResult=null;status()}
function values(){return Object.fromEntries([...controls].map(([k,e])=>[k,e.type==='checkbox'?e.checked:e.value]))}
function val(k){return controls.get(k)?.value}
function addField(f,parent){
  const wrap=el('label','field '+(f.type==='textarea'?'wide':f.type==='checkbox'?'check':'')),label=el('span','field-label',tr(f.label));
  let input;
  if(f.type==='select'){
    input=el('select');for(const [v,pair] of f.options)input.add(new Option(tr(pair),v));
  }else if(f.type==='textarea'){input=el('textarea');input.rows=5;input.maxLength=LIMITS.text}
  else {input=el('input');input.type=f.type;if(f.type==='number'){input.min=f.min;input.max=f.max;input.step=f.step}}
  input.id=f.key;input.name=f.key;
  if(f.type==='checkbox'){input.checked=f.value;wrap.append(input,label)}
  else {input.value=f.value;wrap.append(label,input)}
  if(f.type==='text')input.maxLength=1000;
  if(f.key==='mark')input.maxLength=200;
  controls.set(f.key,input);fieldRows.set(f.key,wrap);localized.push({f,label,input});
  input.addEventListener('change',refreshConditional);
  parent.append(wrap);return input;
}
function refreshConditional(){
  const hide=(k,b)=>{if(fieldRows.has(k))fieldRows.get(k).hidden=b};
  if(active?.id==='edit'){const visual=val('editMode')==='visual';hide('pages',visual);hide('angle',visual);$('page-editor').hidden=!visual;if(visual&&files.length&&!previewReady&&!loadingPreview)preparePreview()}
  if(active?.id==='pdfsmall'){const r=val('mode')==='raster';hide('scale',!r);hide('quality',!r)}
  if(active&&fileKinds[active.id]==='image'&&controls.has('quality')){
    const format=val('format');const sourcePng=files.length>0&&files.every(f=>f.type==='image/png'||/\.png$/i.test(f.name));
    hide('quality',format==='image/png'||(format==='original'&&sourcePng));
  }
}
function updateLabels(){
  document.documentElement.lang=lang;offlineLanguage(lang);
  // Keep exactly one semantic H1 on the active view even during SPA navigation.
  for(const [selector,tag] of [['.hero [data-i18n=title]',active?'H2':'H1'],['#tool-title',active?'H1':'H2']]){const old=document.querySelector(selector);if(old&&old.tagName!==tag){const replacement=document.createElement(tag);for(const a of old.attributes)replacement.setAttribute(a.name,a.value);replacement.textContent=old.textContent;old.replaceWith(replacement)}}
  document.querySelectorAll('[data-i18n]').forEach(e=>e.textContent=ui(e.dataset.i18n));
  $('brand').href=addr(null);$('back').href=addr(null);$('privacy').href=new URL(lang+'/privacy.html',root).href;
  $('language').textContent=ui('language');$('language').setAttribute('aria-label',ui('language'));
  $('process-progress').setAttribute('aria-label',ui('progress'));$('theme').setAttribute('aria-label',ui('theme'));$('theme').title=ui('theme');
  $('search').placeholder=ui('searchPlaceholder');$('search').setAttribute('aria-label',ui('search'));
  if(support){
    let link=$('support');
    if(!link){link=el('a','support-link');link.id='support';link.href=SUPPORT_URL;link.target='_blank';link.rel='noopener noreferrer';$('language').before(link)}
    link.textContent=ui('support');
  }else $('support')?.remove();
  for(const {f,label,input} of localized){label.textContent=tr(f.label);if(f.options)f.options.forEach(([_,p],i)=>input.options[i].textContent=tr(p))}
  if(active){$('tool-title').textContent=tr(active.name);$('description').textContent=tr(active.desc);$('breadcrumb').textContent=tr(categories[active.cat]);$('tool-icon').textContent=iconByTool[active.id]||iconByCategory[active.cat];$('tool-icon').dataset.category=active.cat;document.title=tr(active.name)+' | ÖzgürAraçlar';renderWarnings();renderFiles();drawPages();if(lastResult)renderOutput(lastResult,false)}
  else {document.title=lang==='tr'?'ÖzgürAraçlar — Ücretsiz dijital araçlar':'ÖzgürAraçlar — Free digital tools';renderCatalog()}
  syncMetadata();status(statusKey,statusClass);
}
function syncMetadata(){
  const name=active?tr(active.name):tr(['Ücretsiz dijital araçlar','Free digital tools']);
  const desc=active?tr(active.desc):tr(['PDF, görsel, metin ve hesaplama araçlarını ücretsiz ve üyelik olmadan kullan.','Free PDF, image, text and calculator tools, without registration.']);
  const set=(selector,attr,value)=>document.querySelector(selector)?.setAttribute(attr,value);
  set('meta[name="description"]','content',desc);
  set('meta[property="og:description"]','content',desc);
  set('meta[property="og:title"]','content',name+' | ÖzgürAraçlar');
  const seoUrl=l=>publicBase+'/'+(active?l+'/'+active.id+'/':l==='en'?'en/':'');
  if(publicBase){
    set('link[rel="canonical"]','href',seoUrl(lang));
    set('meta[property="og:url"]','content',seoUrl(lang));
    for(const l of ['tr','en','x-default'])set('link[hreflang="'+l+'"]','href',seoUrl(l==='x-default'?'tr':l));
  }
  let data=document.querySelector('script[type="application/ld+json"]');
  if(!active){data?.remove();return}
  if(!data){data=el('script');data.type='application/ld+json';document.head.append(data)}
  const props={'@context':'https://schema.org','@type':'WebApplication',name,description:desc,inLanguage:lang,applicationCategory:'UtilitiesApplication',operatingSystem:'Web browser',offers:{'@type':'Offer',price:'0',priceCurrency:'USD'}};
  if(publicBase)props.url=seoUrl(lang);
  data.textContent=JSON.stringify(props);
}
function renderCatalog(){
  const bar=$('categories'),grid=$('tools'),count=$('tool-count'),q=searchKey($('search').value.trim());bar.replaceChildren();grid.replaceChildren();
  const groups=[['all',ui('home')],['fav',ui('favorites')],['recent',ui('recent')],...Object.entries(categories).map(([k,v])=>[k,tr(v)])];
  for(const [id,label] of groups){const b=button(label,()=>{filter=id;renderCatalog();document.querySelector('[data-filter="'+id+'"]')?.focus()},'filter');b.dataset.filter=id;b.setAttribute('aria-pressed',String(filter===id));bar.append(b)}
  let matches=tools.filter(t=>searchKey([...t.name,...t.desc].join(' ')).includes(q)&&(filter==='all'||filter==='fav'&&favorites.has(t.id)||filter==='recent'&&recent.includes(t.id)||t.cat===filter));
  if(filter==='recent')matches.sort((a,b)=>recent.indexOf(a.id)-recent.indexOf(b.id));
  count.textContent=matches.length+' / '+tools.length;
  if(!matches.length){grid.append(el('p','empty',ui('noTools')));return}
  for(const t of matches){
    const card=el('article','tool-card'),link=el('a','tile');link.href=addr(t.id);link.dataset.tool=t.id;
    const ico=el('span','tool-icon',iconByTool[t.id]||iconByCategory[t.cat]);ico.dataset.category=t.cat;ico.setAttribute('aria-hidden','true');
    link.append(ico,el('h3','',tr(t.name)),el('p','',tr(t.desc)));
    link.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();openTool(t.id,[],true)};
    const star=button(favorites.has(t.id)?'★':'☆',()=>{favorites.has(t.id)?favorites.delete(t.id):favorites.add(t.id);prefs.set('favorites',JSON.stringify([...favorites]));renderCatalog();document.querySelector('[data-star="'+t.id+'"]')?.focus()},'star');
    star.dataset.star=t.id;star.setAttribute('aria-pressed',String(favorites.has(t.id)));star.setAttribute('aria-label',ui('favorites')+': '+tr(t.name));
    card.append(link,star);grid.append(card);
  }
}
function goHome(historyUpdate=true){
  if(operation)return;
  resetWorkspace();active=null;$('home').hidden=false;$('workspace').hidden=true;
  if(historyUpdate)history.pushState({id:null,lang},'',addr(null));
  updateLabels();window.scrollTo(0,0);$('search').focus();
}
function resetWorkspace(){
  previewController?.abort();previewController=null;releaseURLs(previewURLs);clearOutput();files=[];plan=[];undo=[];previewReady=false;loadingPreview=false;
  delete $('preview-note').dataset.i18n;$('preview-note').textContent='';controls.clear();fieldRows.clear();localized.length=0;$('fields').replaceChildren();$('file-list').replaceChildren();$('page-board').replaceChildren();$('crop-preview').replaceChildren();$('upload').value='';
}
function openTool(id,incoming=[],historyUpdate=true){
  if(operation)return;
  const t=getTool(id);if(!t)return;
  resetWorkspace();active=t;$('home').hidden=true;$('workspace').hidden=false;
  if(historyUpdate)history.pushState({id,lang},'',addr(id));
  recent=[id,...recent.filter(x=>x!==id)].slice(0,12);prefs.set('recent',JSON.stringify(recent));
  $('file-area').hidden=!fileKinds[id];
  $('upload').accept=fileKinds[id]==='pdf'?'.pdf,application/pdf':'.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp';
  $('upload').multiple=multiTools.has(id);
  $('page-editor').hidden=id!=='edit';$('crop-preview').hidden=id!=='crop';
  const form=$('fields');
  for(const descriptor of schema[id]){
    const f={...descriptor};if(f.key==='locale')f.value=lang;if(f.key==='mark'&&lang==='en')f.value='SAMPLE';
    addField(f,form);
  }
  if(usesFileOutput.has(id))addField({key:'filename',label:[message('filename','tr'),message('filename','en')],type:'text',value:''},form);
  if(id==='vat'){
    const rates=el('div','field wide rate-buttons');
    for(const r of [1,10,20])rates.append(button(r+'%',()=>{controls.get('rate').value=r}));
    form.append(rates);
  }
  $('process-progress').hidden=true;$('cancel').hidden=true;$('run').disabled=false;
  updateLabels();refreshConditional();
  if(incoming.length)setFiles(incoming);
  window.scrollTo(0,0);$('tool-title').focus();
}
function renderWarnings(){
  const area=$('warnings');area.replaceChildren();if(!active)return;
  const keys=active.id==='pdfsmall'?['pdfWarning','rasterWarning']:fileKinds[active.id]==='pdf'&&!['pdfjpg','pdfinfo'].includes(active.id)?['pdfWarning']:fileKinds[active.id]==='image'&&active.id!=='imageinfo'?['imageWarning']:[];
  for(const k of keys)area.append(el('p','notice',ui(k)));
  $('usage').textContent=ui(fileKinds[active.id]?'fileHelp':'textHelp');
}
function setFiles(next,append=false){
  if(operation||!active)return;
  previewController?.abort();previewController=null;releaseURLs(previewURLs);
  files=multiTools.has(active.id)?(append?[...files,...next]:[...next]).slice(0,LIMITS.files+1):next.slice(0,1);
  plan=[];undo=[];previewReady=false;loadingPreview=false;delete $('preview-note').dataset.i18n;$('preview-note').textContent='';clearOutput();renderFiles();drawPages();$('crop-preview').replaceChildren();refreshConditional();
  if(active.id==='crop'&&files.length)prepareCrop();
}
function renderFiles(){
  const list=$('file-list');list.replaceChildren();if(!active||!fileKinds[active.id])return;
  $('drop-label').textContent=files.length?(multiTools.has(active.id)?ui('add'):ui('replace')):ui('choose');
  $('file-summary').textContent=files.length?files.length+' · '+formatSize(files.reduce((n,f)=>n+f.size,0),lang):ui('none');
  for(const [i,f] of files.entries()){
    const line=el('div','file-row'),name=el('span','file-name',f.name);name.title=f.name;
    line.append(name,el('small','',formatSize(f.size,lang)));
    if(multiTools.has(active.id)){
      const up=smallButton('↑','up',()=>moveFiles(i,i-1));up.disabled=!!operation||i===0;
      const down=smallButton('↓','down',()=>moveFiles(i,i+1));down.disabled=!!operation||i===files.length-1;
      line.append(up,down);line.draggable=!operation;line.ondragstart=e=>e.dataTransfer.setData('application/x-ozgur-file',String(i));line.ondragover=e=>e.preventDefault();line.ondrop=e=>{e.preventDefault();const raw=e.dataTransfer.getData('application/x-ozgur-file');if(raw!=='')moveFiles(Number(raw),i)};
    }
    const remove=smallButton('×','remove',()=>setFiles(files.filter((_,j)=>j!==i)));remove.disabled=!!operation;line.append(remove);list.append(line);
  }
}
function moveFiles(i,j){if(operation||i===j||!Number.isInteger(i)||j<0||i<0||j>=files.length||i>=files.length)return;files.splice(j,0,files.splice(i,1)[0]);clearOutput();renderFiles()}
async function preparePreview(){
  if(!active||active.id!=='edit'||!files.length||loadingPreview)return;
  const file=files[0],controller=new AbortController();previewController=controller;loadingPreview=true;previewReady=false;
  $('preview-note').dataset.i18n='preview';$('preview-note').textContent=ui('preview');let opened;
  try{
    await validatedFiles([file],'pdf');opened=await pdfDocument(file,controller.signal);
    if(controller.signal.aborted||previewController!==controller)return;
    plan=Array.from({length:opened.doc.numPages},(_,index)=>({index,rotation:0,thumbnail:null}));previewReady=true;drawPages();
    const items=plan.slice(0,60);
    for(const item of items){
      const rendered=await renderPage(opened.doc,item.index,1,controller.signal,true);
      try{if(controller.signal.aborted||previewController!==controller)return;
        const blob=await new Promise(resolve=>rendered.canvas.toBlob(resolve,'image/png'));
        if(controller.signal.aborted||previewController!==controller)return;
        if(blob){const url=URL.createObjectURL(blob);previewURLs.push(url);item.thumbnail=url;for(const p of plan)if(p.index===item.index)p.thumbnail=url;for(const snapshot of undo)for(const p of snapshot)if(p.index===item.index)p.thumbnail=url;}
      }finally{release(rendered.canvas)}
      if(!controller.signal.aborted)drawPages();
    }
    if(opened.doc.numPages>60){$('preview-note').dataset.i18n='previewLimit';$('preview-note').textContent=ui('previewLimit')}else{delete $('preview-note').dataset.i18n;$('preview-note').textContent=''}
  }catch(e){if(!controller.signal.aborted&&previewController===controller){const key=errorCode(e)==='operation'?'previewFailed':errorCode(e);$('preview-note').dataset.i18n=key;$('preview-note').textContent=ui(key);}}
  finally{await opened?.close().catch(()=>{});if(previewController===controller){loadingPreview=false;drawPages()}}
}
const snapshotPlan=()=>{undo.push(plan.map(p=>({...p})));if(undo.length>30)undo.shift()};
function changePlan(i,j,action='move'){
  if(operation)return;snapshotPlan();
  if(action==='move'){if(!Number.isInteger(j)||j<0||j>=plan.length||i<0||i>=plan.length){undo.pop();return}plan.splice(j,0,plan.splice(i,1)[0])}
  else if(action==='rotate')plan[i].rotation=(plan[i].rotation+90)%360;
  else plan.splice(i,1);
  clearOutput();drawPages();
}
function drawPages(){
  const board=$('page-board');board.replaceChildren();$('undo').disabled=!!operation||!undo.length;
  if(active?.id!=='edit')return;
  $('page-count').textContent=plan.length?ui('page')+': '+plan.length:'';
  for(let i=0;i<plan.length;i++){
    const item=plan[i],card=el('article','page-card'),imageBox=el('div','page-image');
    if(item.thumbnail){const img=el('img');img.src=item.thumbnail;img.alt=ui('page')+' '+(item.index+1);img.style.setProperty('--rotation',item.rotation+'deg');img.classList.toggle('odd',item.rotation%180!==0);imageBox.append(img)}
    else imageBox.append(el('span','page-placeholder',String(item.index+1)));
    card.append(imageBox,el('small','',ui('page')+' '+(item.index+1)+' · '+item.rotation+'°'));
    const row=el('div','page-actions');
    for(const [sym,key,fn,disabled] of [['↑','up',()=>changePlan(i,i-1),i===0],['↓','down',()=>changePlan(i,i+1),i===plan.length-1],['↻','rotate',()=>changePlan(i,i,'rotate'),false],['×','remove',()=>changePlan(i,i,'remove'),false]]){
      const b=smallButton(sym,key,fn);b.disabled=!!operation||disabled;row.append(b)
    }
    card.append(row);card.draggable=!operation;
    card.ondragstart=e=>e.dataTransfer.setData('application/x-ozgur-page',String(i));
    card.ondragover=e=>e.preventDefault();
    card.ondrop=e=>{e.preventDefault();const raw=e.dataTransfer.getData('application/x-ozgur-page');if(raw!=='')changePlan(Number(raw),i)};
    board.append(card);
  }
}
async function prepareCrop(){
  const file=files[0],controller=new AbortController();previewController=controller;let b;
  try{
    await validatedFiles([file],'image');b=await bitmap(file);if(controller.signal.aborted||previewController!==controller)return;
    const w=b.width,h=b.height,scale=Math.min(1,700/w,420/h),cw=Math.max(1,Math.round(w*scale)),ch=Math.max(1,Math.round(h*scale)),c=canvas(cw,ch),g=c.getContext('2d');
    const area=$('crop-preview'),note=el('p','notice',ui('cropHelp'));note.dataset.i18n='cropHelp';area.replaceChildren(note);
    area.append(c);const source=canvas(cw,ch);source.getContext('2d').drawImage(b,0,0,cw,ch);
    controls.get('x').value=0;controls.get('y').value=0;controls.get('w').value=w;controls.get('h').value=h;
    const draw=()=>{g.drawImage(source,0,0);let x=Number(val('x'))*cw/w,y=Number(val('y'))*ch/h,rw=Number(val('w'))*cw/w,rh=Number(val('h'))*ch/h;
      g.strokeStyle='#fff';g.lineWidth=5;g.strokeRect(x,y,rw,rh);g.strokeStyle='#087c6b';g.lineWidth=2;g.strokeRect(x,y,rw,rh)};
    for(const key of ['x','y','w','h'])controls.get(key).addEventListener('input',draw,{signal:controller.signal});
    let start;
    const pos=e=>{const r=c.getBoundingClientRect();return [Math.min(w,Math.max(0,(e.clientX-r.left)*w/r.width)),Math.min(h,Math.max(0,(e.clientY-r.top)*h/r.height))]};
    c.onpointerdown=e=>{if(operation)return;start=pos(e);c.setPointerCapture(e.pointerId)};
    c.onpointermove=e=>{if(!start||operation)return;const end=pos(e),x=Math.floor(Math.min(start[0],end[0])),y=Math.floor(Math.min(start[1],end[1]));controls.get('x').value=Math.min(x,w-1);controls.get('y').value=Math.min(y,h-1);controls.get('w').value=Math.max(1,Math.min(w-x,Math.round(Math.abs(end[0]-start[0]))));controls.get('h').value=Math.max(1,Math.min(h-y,Math.round(Math.abs(end[1]-start[1]))));draw()};
    c.onpointerup=c.onpointercancel=()=>{start=null};
    controller.signal.addEventListener('abort',()=>{release(source);release(c)},{once:true});draw();
  }catch(e){if(!controller.signal.aborted)status(errorCode(e),'error')}
  finally{b?.close()}
}
function busy(on){
  $('run').disabled=on;$('cancel').hidden=!on;$('process-progress').hidden=!on;$('process-progress').removeAttribute('value');
  $('language').disabled=on;$('drop').disabled=on;$('upload').disabled=on;
  for(const input of controls.values())input.disabled=on;
  $('back').setAttribute('aria-disabled',String(on));renderFiles();drawPages();
}
function context(controller){
  return {lang,signal:controller.signal,check(){if(controller.signal.aborted)throw new DOMException('Cancelled','AbortError')},
    progress(a,b){if(!controller.signal.aborted){$('process-progress').max=b;$('process-progress').value=a;$('progress-count').textContent=a+' / '+b}},
    pause:()=>new Promise(resolve=>setTimeout(resolve,0))};
}
async function run(){
  if(operation||!active)return;
  const id=active.id,formValues=values(),controller=new AbortController();
  operation=controller;clearOutput();status('progress');busy(true);$('progress-count').textContent='';
  const ctx=context(controller),started=performance.now();
  try{
    for(const f of schema[id]){if(f.type==='number')parseNumber(formValues[f.key],f.min,f.max,f.step===1);if(f.type==='textarea'&&formValues[f.key].length>LIMITS.text)fail('textLimit')}
    let result;
    const kind=fileKinds[id];
    if(kind){
      let data,invalid=[];
      if(kind==='image'&&files.length>1&&['batch','compress','convert'].includes(id)){
        if(files.length>LIMITS.files||files.reduce((n,f)=>n+f.size,0)>LIMITS.bytes)fail('files');
        data=[];for(const file of files){ctx.check();try{data.push(...await validatedFiles([file],kind))}catch{invalid.push(file.name)}}
        if(!data.length)fail('badImage');
      }else data=await validatedFiles(files,kind);ctx.check();
      if(id==='edit'&&formValues.editMode==='visual'&&!previewReady)fail('pages');
      if(id==='jpgpdf'||kind==='pdf')result=await pdfTool(id,formValues,data,ctx,plan.map(({index,rotation})=>({index,rotation})));
      else {result=await processImages(id,formValues,data,ctx);if(invalid.length)result.skipped=[...(result.skipped||[]),...invalid]}
    }else if(id==='qr')result=await qrTool(formValues);
    else if(id==='cv'||id==='quote')result=documentTool(id,formValues,lang);
    else result=await textTool(id,formValues,lang);
    ctx.check();
    if(formValues.filename&&result.files){const base=stem(safeName(formValues.filename));result.files=result.files.map((f,i)=>({...f,name:base+(result.files.length>1?'-'+(i+1):'')+'.'+f.name.split('.').pop()}))}
    result.elapsed=(performance.now()-started)/1000;result.generatedLang=lang;result.inputValues=formValues;result.toolId=id;lastResult=result;renderOutput(result);status('done','success');
  }catch(e){status(controller.signal.aborted?'cancelled':errorCode(e),controller.signal.aborted?'':'error');if(!controller.signal.aborted)console.warn('Tool error:',id,e?.code||e?.name)}
  finally{operation=null;busy(false);$('progress-count').textContent='';}
}
function renderOutput(result,focus=true){
  releaseURLs(outputURLs);const out=$('output');out.replaceChildren();out.append(el('h2','',ui('output')));
  if(result.text!==undefined){
    const pre=el('pre','result-text',result.text);pre.tabIndex=0;
    const copy=button(ui('copy'),async()=>{try{await navigator.clipboard.writeText(result.text);copy.textContent=ui('copied')}catch{const selection=window.getSelection(),range=document.createRange();range.selectNodeContents(pre);selection.removeAllRanges();selection.addRange(range);status('manualCopy')}},'secondary copy');out.append(pre,copy);
  }
  if(result.note)out.append(el('p','muted',result.note));
  if(result.document){out.append(renderDocument(result.document),button(ui('print'),()=>window.print(),'primary'))}
  if(result.originalBytes!==undefined){out.append(el('p','comparison',ui('before')+': '+formatSize(result.originalBytes,lang)+' → '+ui('after')+': '+formatSize(result.newBytes,lang)));if(result.newBytes>=result.originalBytes)out.append(el('p','notice',ui('noSmaller')))}
  if(result.skipped?.length)out.append(el('p','notice',ui('skipped')+' '+result.skipped.join(', ')));
  for(const f of result.files||[]){
    const url=URL.createObjectURL(f.blob);outputURLs.push(url);
    if(f.preview){const img=el('img','result-preview');img.src=url;img.alt=f.name;out.append(img)}
    const row=el('div','download-row'),a=el('a','primary download',ui('download')+' · '+f.name);a.href=url;a.download=f.name;
    row.append(a,el('small','',formatSize(f.blob.size,lang)));out.append(row);
  }
  const outputs=(result.chainFiles||result.files||[]).filter(f=>['image/jpeg','image/png','image/webp','application/pdf'].includes(f.blob.type));
  if(outputs.length){
    const allImages=outputs.every(f=>f.blob.type.startsWith('image/')),allPdf=outputs.every(f=>f.blob.type==='application/pdf');
    const next=allImages?['jpgpdf','compress','convert','batch']:allPdf?['edit','watermark','pdfsmall','pdfjpg']:[];
    if(next.length){
      const chain=el('div','chain');chain.append(el('strong','',ui('chain')));const actions=el('div','chain-actions');
      for(const id of next){if(outputs.length>1&&!multiTools.has(id))continue;actions.append(button(tr(getTool(id).name),()=>openTool(id,outputs.map(f=>new File([f.blob],f.name,{type:f.blob.type})),true)))}
      chain.append(actions);out.append(chain);
    }
  }
  if(result.elapsed!==undefined)out.append(el('small','muted',result.elapsed.toLocaleString(lang,{maximumFractionDigits:2})+' '+ui('seconds')));
  if(support){const note=el('p','support-note',ui('supports')+' '),a=el('a','',ui('support'));a.href=SUPPORT_URL;a.target='_blank';a.rel='noopener noreferrer';note.append(a);out.append(note)}
  if(focus){out.tabIndex=-1;out.focus({preventScroll:true});out.scrollIntoView({block:'nearest',behavior:'smooth'})}
}
function renderDocument(d){
  const article=el('article','printdoc');article.append(el('h1','',d.title));
  if(d.kind==='cv'){if(d.subtitle)article.append(el('h2','',d.subtitle));if(d.contact)article.append(el('p','',d.contact));for(const [title,body] of d.sections)article.append(el('h3','',title),el('p','doc-text',body));return article}
  const money=x=>formatCents(x,lang,d.currency);
  article.append(el('h2','',d.company),el('p','',d.contact),el('p','',tr(['Müşteri: ','Customer: '])+d.customer),el('p','',d.date+' · '+d.reference));
  const table=el('table','quote-table'),head=el('thead'),hr=el('tr');
  for(const pair of [['Açıklama','Description'],['Adet','Qty'],['Birim fiyat','Unit price'],['Tutar','Amount']])hr.append(el('th','',tr(pair)));
  head.append(hr);table.append(head);const body=el('tbody');
  for(const [name,q,p,total] of d.rows){const row=el('tr');for(const value of [name,formatDecimal(q.c,q.scale,lang),formatDecimal(p.c,p.scale,lang,d.currency,2),money(total)])row.append(el('td','',String(value)));body.append(row)}
  table.append(body);article.append(table,el('p','doc-total',tr(['Ara toplam: ','Subtotal: '])+money(d.net)),el('p','doc-total',tr(['KDV: ','VAT: '])+money(d.vat)),el('p','doc-total total',tr(['Toplam: ','Total: '])+money(d.total)));
  if(d.notes)article.append(el('p','doc-text',d.notes));return article;
}
$('run').onclick=run;$('cancel').onclick=()=>operation?.abort();
$('brand').onclick=e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();goHome()}};
$('back').onclick=e=>{e.preventDefault();goHome()};
$('search').oninput=renderCatalog;
$('undo').onclick=()=>{if(!operation&&undo.length){plan=undo.pop();clearOutput();drawPages()}};
$('language').onclick=async()=>{
  if(operation)return;lang=lang==='tr'?'en':'tr';history.replaceState({id:active?.id||null,lang},'',addr(active?.id));updateLabels();refreshConditional();
  const old=lastResult,targetLang=lang;
  if(old&&['text','lines','unique','vat','discount','percent','tip','cv','quote'].includes(old.toolId)){
    try{const localizedResult=old.document?documentTool(old.toolId,old.inputValues,targetLang):await textTool(old.toolId,old.inputValues,targetLang);
      if(lastResult===old&&lang===targetLang){Object.assign(old,localizedResult,{generatedLang:targetLang});renderOutput(old,false)}
    }catch{}
  }
};
$('theme').onclick=()=>{document.documentElement.classList.toggle('dark');prefs.set('theme',document.documentElement.classList.contains('dark')?'dark':'light');$('theme').setAttribute('aria-pressed',String(document.documentElement.classList.contains('dark')))};
$('drop').onclick=()=>$('upload').click();
$('upload').onchange=()=>{const picked=Array.from($('upload').files);$('upload').value='';if(picked.length)setFiles(picked,multiTools.has(active?.id))};
$('drop').ondragover=e=>{e.preventDefault();$('drop').classList.add('over')};
$('drop').ondragleave=()=>$('drop').classList.remove('over');
$('drop').ondrop=e=>{e.preventDefault();$('drop').classList.remove('over');setFiles(Array.from(e.dataTransfer.files),multiTools.has(active?.id))};
addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('Files'))e.preventDefault()});
addEventListener('drop',e=>e.preventDefault());
addEventListener('popstate',e=>{
  if(operation){operation.abort();location.reload();return}
  const u=new URL(location.href),parts=u.pathname.slice(root.pathname.length).split('/').filter(Boolean);
  lang=parts[0]==='en'?'en':'tr';const id=parts[1];if(getTool(id))openTool(id,[],false);else goHome(false);
});
addEventListener('pagehide',e=>{if(e.persisted){operation?.abort();return}previewController?.abort();operation?.abort();releaseURLs(previewURLs);releaseURLs(outputURLs)});
if(prefs.get('theme')==='dark'||(!prefs.get('theme')&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark');
$('theme').setAttribute('aria-pressed',String(document.documentElement.classList.contains('dark')));
if(active)openTool(active.id,[],false);else {$('home').hidden=false;$('workspace').hidden=true;updateLabels()}
document.body.classList.add('ready');
initOffline(root,lang);
