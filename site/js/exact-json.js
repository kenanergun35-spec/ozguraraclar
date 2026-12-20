// Validate the grammar with the native parser, but never serialize its Number
// values or objects: doing so would alter large integers, -0 and duplicate keys.
import {fail,LIMITS} from './core.js';
export function formatJson(source,indent=2){
  if(typeof source!=='string'||source.length>LIMITS.text)fail('textLimit');
  if(![0,2,4].includes(indent))fail('number');
  try{JSON.parse(source)}catch{fail('json')}
  const tokens=source.match(/"(?:\\[\s\S]|[^"\\])*"|[{}\[\],:]|[^\s{}\[\],:"]+/g)||[];
  let depth=0,size=0;const chunks=[];
  const push=s=>{size+=s.length;if(size>8*1024*1024)fail('jsonLimit');chunks.push(s)};
  const line=()=>indent?'\n'+' '.repeat(depth*indent):'';
  for(let i=0;i<tokens.length;i++){
    const t=tokens[i],prev=tokens[i-1],next=tokens[i+1];
    if(t==='{'||t==='['){
      push(t);if(++depth>256)fail('jsonLimit');
      if(next!==(t==='{'?'}':']'))push(line());
    }else if(t==='}'||t===']'){
      depth--;if(prev!==(t==='}'?'{':'['))push(line());push(t);
    }else if(t===','){push(',');push(line())}
    else if(t===':')push(indent?': ':':');
    else push(t);
  }
  return chunks.join('');
}
