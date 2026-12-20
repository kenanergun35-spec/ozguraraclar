// Offline package is opt-in. First visit only caches the lightweight shell.
// State is queried from the active worker, not inferred from network status.
import {message} from './i18n.js';
let lang='tr',state='offlinePreparing',busy=false,ready=false,registration,timer;
const $=id=>document.getElementById(id);
let count=0,total=0,bytes=0;
// An installing first worker (or a worker inherited from a parent scope)
// is not an update waiting behind an active worker of this installation.
function ownController(){
  const sw=navigator.serviceWorker?.controller;
  return sw&&registration?.active===sw&&sw.state==='activated'?sw:null;
}
function waitingUpdate(){
  const active=ownController(),waiting=registration?.waiting;
  return Boolean(active&&waiting&&waiting!==active&&waiting.state==='installed');
}
function paint(){
  const button=$('offline-download'),label=$('offline-status');
  if(!button||!label)return;
  const tr=k=>message(k,lang);
  label.textContent=tr(state)+(state==='offlineLoading'&&total?' · '+count+' / '+total:state==='offlineOptional'&&bytes?' · ≈ '+(bytes/1048576).toLocaleString(lang,{maximumFractionDigits:1})+' MiB':'');
  button.textContent=tr(ready?'offlineVerify':state==='offlineError'?'offlineRetry':'offlineDownload');
  button.disabled=busy||!ownController()||state==='offlineUnavailable';
  $('offline-progress').hidden=!busy;
  if(total){$('offline-progress').max=total;$('offline-progress').value=count}
}
export function offlineLanguage(l){lang=l;paint()}
function request(type,timeout=120000){
  return new Promise((resolve,reject)=>{
    const sw=ownController();if(!sw){reject(new Error('worker'));return}
    const channel=new MessageChannel(),finish=(fn,x)=>{clearTimeout(id);channel.port1.close();fn(x)};
    const id=setTimeout(()=>finish(reject,new Error('timeout')),timeout);
    channel.port1.onmessage=e=>e.data?.type==='error'?finish(reject,new Error('offline')):finish(resolve,e.data);
    try{sw.postMessage({type},[channel.port2])}catch(e){finish(reject,e)}
  });
}
async function status(){
  const controller=ownController();
  if(!controller){if(!busy)state='offlinePreparing';paint();return}
  try{
    const result=await request('status',10000);
    if(ownController()!==controller)return;
    count=result.count;total=result.total;bytes=result.bytes;
    ready=count===total;
    if(!busy)state=waitingUpdate()?'offlineUpdate':ready?'offlineReady':'offlineOptional';
    paint();
  }catch{if(!busy&&ownController()===controller){state='offlineError';paint()}}
}
export async function initOffline(root,l){
  lang=l;if(!$('offline-download'))return;
  if(!('serviceWorker' in navigator)||!isSecureContext){state='offlineUnavailable';paint();return}
  $('offline-download').addEventListener('click',async()=>{
    if(busy)return;busy=true;state='offlineLoading';paint();
    timer=setInterval(()=>status(),700);
    try{const x=await request('download',180000);count=x.count;total=x.total;bytes=x.bytes;ready=count===total;state=ready?'offlineReady':'offlineError'}
    catch{ready=false;state='offlineError'}
    finally{clearInterval(timer);busy=false;paint();if(waitingUpdate())status()}
  });
  navigator.serviceWorker.addEventListener('controllerchange',()=>status());
  addEventListener('online',()=>status());addEventListener('focus',()=>status());
  try{
    registration=await navigator.serviceWorker.register(new URL('sw.js',root));
    // Observe an install already started by register(), not only future ones.
    const watched=new WeakSet();
    const watch=w=>{if(!w||watched.has(w))return;watched.add(w);w.addEventListener('statechange',()=>{
      if(w.state==='installed'||w.state==='activating'||w.state==='activated')status();
      if(w.state==='redundant'&&!ownController()){state='offlineError';paint()}
    })};
    registration.addEventListener('updatefound',()=>watch(registration.installing));
    watch(registration.installing);watch(registration.waiting);
    if(ownController())await status();
    else {
      paint();
      // Ready is asynchronous; if registration fails to activate, keep the
      // page usable and expose the failure instead of claiming offline readiness.
      setTimeout(()=>{if(!ownController()&&!busy){state='offlineUnavailable';paint()}},20000);
    }
  }catch{state='offlineUnavailable';paint()}
}
