// Bounded exact decimal arithmetic. Monetary results are integer minor units
// (cents), rounded half away from zero, never intermediate binary floats.
import {fail,parseNumber} from './core.js';
const pow=n=>10n**BigInt(n);
export function decimal(value,min,max){
  const s=String(value).trim().replace(',','.');
  if(s.length>128)fail('number');
  parseNumber(s,min,max);
  const m=s.match(/^([+-]?)(?:(\d+)(?:\.(\d*))?|\.(\d+))(?:[eE]([+-]?\d+))?$/);
  if(!m)fail('number');
  const digits=(m[2]||'0')+(m[3]??m[4]??''),exponent=Number(m[5]||0);
  let scale=(m[3]??m[4]??'').length-exponent;
  if(digits.length>50||Math.abs(scale)>50)fail('number');
  let c=BigInt(digits)*(m[1]==='-'?-1n:1n);
  if(scale<0){c*=pow(-scale);scale=0}
  while(scale&&c%10n===0n){c/=10n;scale--}
  const d=pow(scale);
  // Number() was used only for cheap initial validation; compare the exact
  // rational against the integer limits when applicable.
  if(Number.isInteger(min)&&c<BigInt(min)*d||Number.isInteger(max)&&c>BigInt(max)*d)fail('number');
  return {c,d,scale};
}
export function roundRatio(n,d){
  if(d===0n)fail('zero');
  const neg=(n<0n)!==(d<0n);n=n<0n?-n:n;d=d<0n?-d:d;
  const q=(2n*n+d)/(2n*d);return neg?-q:q;
}
export const cents=x=>roundRatio(x.c*100n,x.d);
export function formatDecimal(c,scale,lang,currency=null,minDigits=0){
  const negative=c<0n,abs=negative?-c:c,div=pow(scale),integer=abs/div;
  let fraction=scale?(abs%div).toString().padStart(scale,'0'):'';
  while(fraction.length>minDigits&&fraction.endsWith('0'))fraction=fraction.slice(0,-1);
  fraction=fraction.padEnd(minDigits,'0');
  const grouped=integer.toLocaleString(lang);
  const decimalPoint=new Intl.NumberFormat(lang).formatToParts(1.1).find(x=>x.type==='decimal')?.value||'.';
  const value=grouped+(fraction?decimalPoint+fraction:'');
  if(!currency)return (negative?'-':'')+value;
  const parts=new Intl.NumberFormat(lang,{style:'currency',currency,minimumFractionDigits:2,maximumFractionDigits:2}).formatToParts(negative?-1:1);
  let written=false;
  return parts.map(p=>['integer','group','decimal','fraction'].includes(p.type)?(written?'':(written=true,value)):p.value).join('');
}
export const formatCents=(n,lang,currency=null)=>formatDecimal(n,2,lang,currency,2);
export function exactCalculator(id,v){
  const a=decimal(v.amount,0,1e12),r=decimal(v.rate,id==='percent'?-1e12:0,id==='percent'?1e12:id==='discount'?100:1000);
  const base=cents(a),of=(amount,rate)=>roundRatio(amount*rate.c,100n*rate.d);
  if(id==='vat'){
    if(v.mode==='gross'){const net=roundRatio(base*100n*r.d,100n*r.d+r.c);return {net,tax:base-net,total:base}}
    const tax=of(base,r);return {net:base,tax,total:base+tax};
  }
  if(id==='discount'){const discount=of(base,r);return {discount,total:base-discount}}
  if(id==='tip'){
    const people=BigInt(parseNumber(v.people,1,1000,true)),tip=of(base,r),total=base+tip;
    return {tip,total,perPerson:roundRatio(total,people)};
  }
  if(v.mode==='share')return {percent:roundRatio(a.c*r.d*10000n,a.d*r.c)};
  if(v.mode==='change')return {percent:roundRatio((r.c*a.d-a.c*r.d)*10000n,r.d*a.c)};
  return {value:roundRatio(a.c*r.c,a.d*r.d)};
}
