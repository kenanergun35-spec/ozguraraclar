import { fail, LIMITS, graphemes, searchKey, password, uuid, base64, parseNumber } from './core.js';
import {formatJson} from './exact-json.js';
import {exactCalculator,formatCents} from './decimal.js';
const pair=(a,b,l)=>l==='en'?b:a;
const numeric=(v,min,max,integer=false)=>parseNumber(v,min,max,integer);
export async function textTool(id,v,lang){
  const s=v.text||'',l=v.locale||lang,lines=s?s.split(/\r?\n/):[];
  if(s.length>LIMITS.text)fail('textLimit');
  const tr=(a,b)=>pair(a,b,lang);
  let text;
  switch(id){
    case 'password':text=password(numeric(v.length,8,128,true),[v.upper&&'ABCDEFGHIJKLMNOPQRSTUVWXYZ',v.lower&&'abcdefghijklmnopqrstuvwxyz',v.digits&&'0123456789',v.symbols&&'!@#$%^&*_-+='],v.exclude);break;
    case 'text':text=v.operation==='upper'?s.toLocaleUpperCase(l):v.operation==='lower'?s.toLocaleLowerCase(l):tr('Kelime','Words')+': '+(s.trim()?s.trim().split(/\s+/u).length:0)+'\n'+tr('Karakter','Characters')+': '+graphemes(s,l).length;break;
    case 'trim':text=lines.map(x=>x.replace(/[^\S\r\n]+/g,' ').trim()).filter(x=>!v.blank||x).join('\n');break;
    case 'lines':text=tr('Toplam','Total')+': '+lines.length+'\n'+tr('Dolu','Non-empty')+': '+lines.filter(x=>x.trim()).length+'\n'+tr('Boş','Empty')+': '+lines.filter(x=>!x.trim()).length;break;
    case 'sort':text=lines.sort((a,b)=>(v.direction==='desc'?-1:1)*a.localeCompare(b,l,{numeric:v.numeric})).join('\n');break;
    case 'unique':{const seen=new Set();const out=lines.filter(x=>{let key=v.trim?x.trim():x;if(v.ignoreCase)key=key.toLocaleLowerCase(l);if(seen.has(key))return false;seen.add(key);return true});text=out.join('\n');return {text,note:tr('Silinen tekrar: ','Removed duplicates: ')+(lines.length-out.length)}}
    case 'reverse':text=graphemes(s,l).reverse().join('');break;
    case 'slug':text=searchKey(s).replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');break;
    case 'json':text=formatJson(s,Number(v.indent));break;
    case 'hash':if(!crypto.subtle)fail('secure');text=Array.from(new Uint8Array(await crypto.subtle.digest(v.algorithm,new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,'0')).join('');break;
    case 'uuid':text=Array.from({length:numeric(v.count,1,100,true)},uuid).join('\n');break;
    case 'base64':text=base64(s,v.mode==='decode',v.urlSafe);break;
    case 'url':try{text=v.mode==='decode'?decodeURIComponent(v.form?s.replace(/\+/g,' '):s):v.form?encodeURIComponent(s).replace(/%20/g,'+'):encodeURIComponent(s)}catch{fail('encoding')}break;
    case 'vat':case 'discount':case 'percent':case 'tip':{
      const labels={net:['KDV hariç','Net'],tax:['KDV','VAT'],total:['Toplam','Total'],discount:['İndirim','Discount'],tip:['Bahşiş','Tip'],perPerson:['Kişi başı','Per person'],percent:['Yüzde','Percent'],value:['Sonuç','Result']};
      text=Object.entries(exactCalculator(id,v)).map(([k,x])=>tr(...labels[k])+': '+formatCents(x,lang)+(k==='percent'?' %':'')).join('\n');break;
    }
    default:fail('operation');
  }
  return {text};
}
