import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {tools} from '../site/js/registry.js';
import {schema} from '../site/js/schema.js';
import {base64,checkDimensions,detectType,imageDimensions,jpegOrientation,webpHasAlpha,graphemes,pageIndices,parseNumber,password,safeName,searchKey,uuid,validSupport,supportActive,visualBox,validatedFiles} from '../site/js/core.js';
import {textTool} from '../site/js/text-tools.js';
import {documentTool} from '../site/js/documents.js';
const f=n=>new Uint8Array(readFileSync(new URL('./fixtures/'+n,import.meta.url)));
test('40 unique registered tools with schemas',()=>{assert.equal(tools.length,40);assert.equal(new Set(tools.map(t=>t.id)).size,40);assert.deepEqual(tools.map(t=>t.id).sort(),Object.keys(schema).sort())});
test('Turkish search normalizes cases and diacritics',()=>{assert.equal(searchKey('İŞIĞÜÖÇ'),'isiguoc');assert.equal(searchKey('Görsel DÖNÜŞTÜR'),'gorsel donustur')});
test('page ordering and limits',()=>{assert.deepEqual(pageIndices('3,1-2',3),[2,0,1]);assert.deepEqual(pageIndices('',2),[0,1]);for(const s of ['0','2-1','1-5','abc','4'])assert.throws(()=>pageIndices(s,3))});
test('number validation',()=>{assert.equal(parseNumber('1.5',0,2),1.5);for(const s of ['',NaN,' ',Infinity,-1,3])assert.throws(()=>parseNumber(s,0,2));assert.throws(()=>parseNumber('1.5',0,2,true))});
test('magic bytes and dimensions',()=>{for(const [name,type] of [['alpha.png','image/png'],['photo.jpg','image/jpeg'],['alpha.webp','image/webp']]){const buf=f(name);assert.equal(detectType(buf),type);assert.deepEqual(imageDimensions(buf,type),[320,240])}assert.equal(detectType(f('sample.pdf')),'application/pdf');assert.equal(detectType(f('fake.pdf')),null);assert.equal(detectType(f('fake.png')),null)});
test('decode limits enforced before image decode',()=>{assert.throws(()=>checkDimensions(12000,12000));assert.throws(()=>checkDimensions(12001,10));assert.throws(()=>checkDimensions(0,10));checkDimensions(6000,4000)});
test('file checks reject invalid and empty',async()=>{await assert.rejects(()=>validatedFiles([new File([],'empty.pdf')],'pdf'));await assert.rejects(()=>validatedFiles([new File([f('fake.pdf')],'bad.pdf')],'pdf'));await assert.rejects(()=>validatedFiles([new File([f('fake.png')],'bad.png')],'image'));assert.equal((await validatedFiles([new File([f('alpha.png')],'x.png')],'image'))[0].type,'image/png')});
test('password required classes, unbiased random selection and UUID bits',()=>{for(let i=0;i<40;i++){let p=password(24,['ABC','abc','123','!@#']);assert.equal(p.length,24);for(const r of [/[ABC]/,/[abc]/,/[123]/,/[!@#]/])assert.match(p,r)}assert.throws(()=>password(24,[]));assert.match(uuid(),/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)});
test('graphemes preserve flags and decomposed letters',()=>assert.deepEqual(graphemes('a\u0301🇹🇷👩‍💻'),['a\u0301','🇹🇷','👩‍💻']));
test('Unicode base64 and URL-safe round trip',()=>{for(const mode of [false,true])assert.equal(base64(base64('İıŞşĞğÜüÖöÇç 😀',false,mode),true,mode),'İıŞşĞğÜüÖöÇç 😀');assert.throws(()=>base64('%%%?',true))});
test('KDV and calc modes',()=>{assert.equal(exactCalculator('vat',{amount:120,rate:20,mode:'gross'}).net,10000n);assert.equal(exactCalculator('discount',{amount:100,rate:25}).total,7500n);assert.equal(exactCalculator('percent',{amount:40,rate:200,mode:'share'}).percent,2000n);assert.equal(exactCalculator('percent',{amount:100,rate:150,mode:'change'}).percent,5000n);assert.throws(()=>exactCalculator('percent',{amount:0,rate:100,mode:'change'}));assert.throws(()=>exactCalculator('discount',{amount:100,rate:101}))});
test('safe external link and file names',()=>{assert.equal(validSupport('https://example.org/profile'),true);for(const a of ['javascript:alert(1)','http://example.org','https://a:b@example.org',''])assert.equal(validSupport(a),false);assert.equal(safeName('a/b:c.pdf'),'a_b_c.pdf')});
test('rotated crop mapping',()=>{const b={x:10,y:20,width:300,height:200};const x=visualBox(b,90);assert.equal(x.width,200);assert.equal(x.height,300);assert.deepEqual(x.point(40,30),{x:280,y:60});assert.deepEqual(visualBox(b,270).point(40,30),{x:40,y:180})});
test('Turkish case independent of interface language',async()=>{assert.equal((await textTool('text',{text:'i ı',operation:'upper',locale:'tr'},'en')).text,'İ I')});
test('JSON bad input and minify',async()=>{assert.equal((await textTool('json',{text:'{ "a": 1 }',indent:'0'},'en')).text,'{"a":1}');await assert.rejects(()=>textTool('json',{text:'{',indent:'2'},'en'))});
test('quote totals and invalid rows',()=>{let v={company:'A',customer:'B',contact:'',date:'2026-12-20',reference:'1',items:'Hizmet | 2 | 100\nMalzeme | 1 | 50',tax:'20',currency:'TRY',notes:''};let d=documentTool('quote',v,'tr').document;assert.equal(d.net,25000n);assert.equal(d.vat,5000n);assert.equal(d.total,30000n);assert.throws(()=>documentTool('quote',{...v,items:'invalid'},'tr'))});

test('EXIF orientation and WebP alpha detection',()=>{assert.equal(jpegOrientation(f('photo.jpg')),1);assert.equal(jpegOrientation(f('rotated.jpg')),6);assert.equal(webpHasAlpha(f('alpha.webp')),true)});

import {formatJson} from '../site/js/exact-json.js';
import {decimal,roundRatio,exactCalculator,formatCents,formatDecimal} from '../site/js/decimal.js';
test('JSON formatting preserves exact integer, exponent, negative zero, string escapes and duplicate keys',()=>{
 const raw='{"id":9007199254740993, "x":[1e999,-0,0.10000000000000000001], "hello":"\\u0130", "id":3}';
 const expected='{"id":9007199254740993,"x":[1e999,-0,0.10000000000000000001],"hello":"\\u0130","id":3}';
 assert.equal(formatJson(raw,0),expected);assert.equal(formatJson(formatJson(raw,4),0),expected);
 assert.equal(formatJson(' {"a":{},"b":[true,null,"a \\" b"]}',0),'{"a":{},"b":[true,null,"a \\" b"]}');
 assert.throws(()=>formatJson('{"a":1,}',2));assert.throws(()=>formatJson('['.repeat(257)+'0'+']'.repeat(257),2));
});
test('large pretty JSON bounded; preserves Unicode and decimals',()=>{const raw='['+Array(50000).fill('1.234567890123456789e123').join(',')+']';assert.throws(()=>formatJson(raw,4));assert.equal(formatJson('[{"x":[]},"İıŞş", 1e-999]',2).includes('1e-999'),true)});
test('exact decimal half-up and monetary display',()=>{
 assert.equal(roundRatio(435n,10n),44n);assert.equal(roundRatio(-435n,10n),-44n);
 assert.equal(formatCents(900719925474099301n,'en'),'9,007,199,254,740,993.01');
 assert.equal(formatDecimal(1005n,3,'tr',null,2),'1,005');
 assert.throws(()=>decimal('1000000000000.00001',0,1e12));
 const gross=exactCalculator('vat',{amount:'0.03',rate:'20',mode:'gross'});assert.equal(gross.net+gross.tax,gross.total);
 assert.deepEqual(exactCalculator('discount',{amount:'0.05',rate:'10'}),{discount:1n,total:4n});
 assert.equal(exactCalculator('percent',{amount:'3',rate:'2',mode:'share'}).percent,15000n);
});
test('quote rounding 1.005 and fractional quantity, exact total beyond safe integer',()=>{
 const q={company:'A',customer:'B',items:'A | 1 | 1.005\nB | 1.5 | 0.29',tax:'20',currency:'TRY'};
 const d=documentTool('quote',q,'tr').document;assert.deepEqual(d.rows.map(x=>x[3]),[101n,44n]);assert.equal(d.net,145n);assert.equal(d.vat,29n);assert.equal(d.total,174n);
 assert.equal(documentTool('quote',{...q,items:'A | 10000000 | 1000000000000',tax:'0'},'tr').document.total,1000000000000000000000n);
});
test('oversized image header rejected before decoding',async()=>{await assert.rejects(()=>validatedFiles([new File([f('oversize-header.png')],'oversize.png')],'image'),e=>e.code==='pixels')});

import {SUPPORT_ENABLED,SUPPORT_URL} from '../site/js/config.js';
test('launch feature flag is fail-closed',()=>{assert.equal(SUPPORT_ENABLED,false);assert.equal(SUPPORT_URL,'');for(const x of [false,undefined,null,0,'true'])assert.equal(supportActive(x,'https://example.invalid/profile'),false);for(const url of ['', 'http://example.invalid','javascript:alert(1)'])assert.equal(supportActive(true,url),false);assert.equal(supportActive(true,'https://example.invalid/profile'),true)});
