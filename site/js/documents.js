import {fail} from './core.js';
import {decimal,roundRatio} from './decimal.js';
export function documentTool(id,v,lang){
  const tr=(a,b)=>lang==='tr'?a:b;
  if(id==='cv'){
    if(!v.name.trim())fail('empty');
    return {document:{kind:'cv',title:v.name,subtitle:v.headline,contact:v.contact,sections:[
      [tr('Profil','Profile'),v.summary],[tr('Deneyim','Experience'),v.experience],[tr('Eğitim','Education'),v.education],[tr('Yetenekler ve diller','Skills and languages'),v.skills]
    ].filter(x=>x[1].trim())}};
  }
  if(!v.company.trim()||!v.customer.trim()||!v.items.trim())fail('empty');
  const tax=decimal(v.tax,0,100),rows=v.items.trim().split(/\r?\n/).filter(x=>x.trim()).map(line=>{
    const a=line.split('|').map(x=>x.trim());
    if(a.length!==3||!a[0]||!a[1]||!a[2])fail('invalidQuote');
    const q=decimal(a[1],0.0001,1e7),price=decimal(a[2],0,1e12);
    if(q.c*10000n<q.d||q.scale>6||price.scale>6)fail('number');
    return [a[0],q,price,roundRatio(q.c*price.c*100n,q.d*price.d)];
  });
  if(rows.length>200)fail('textLimit');
  const net=rows.reduce((n,r)=>n+r[3],0n),vat=roundRatio(net*tax.c,100n*tax.d);
  return {document:{kind:'quote',title:tr('Fiyat teklifi','Quotation'),company:v.company,customer:v.customer,contact:v.contact,date:v.date,reference:v.reference,rows,net,vat,total:net+vat,currency:v.currency,notes:v.notes}};
}
