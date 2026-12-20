import http from 'node:http';
import {createReadStream,statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {spawn} from 'node:child_process';
const root=fileURLToPath(new URL('../site/',import.meta.url)),types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.ttf':'font/ttf','.wasm':'application/wasm','.webmanifest':'application/manifest+json','.ico':'image/x-icon','.txt':'text/plain; charset=utf-8','.xml':'application/xml'};
const server=http.createServer((req,res)=>{
  try{
    if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return}
    const u=new URL(req.url,'http://127.0.0.1'),relative=decodeURIComponent(u.pathname).replace(/^\/+/,''),full=path.resolve(root,relative);
    if(full!==path.resolve(root)&&!full.startsWith(root.endsWith(path.sep)?root:root+path.sep)){res.writeHead(403);res.end();return}
    let f=full,st=statSync(f);
    if(st.isDirectory()){if(!u.pathname.endsWith('/')){res.writeHead(301,{Location:u.pathname+'/'});res.end();return}f=path.join(f,'index.html');st=statSync(f)}
    if(!st.isFile())throw new Error('not file');
    res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream','Content-Length':st.size,'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer'});
    if(req.method==='HEAD'){res.end();return}createReadStream(f).pipe(res);
  }catch{res.writeHead(404,{'Content-Type':'text/plain'});res.end('Not found')}
});
const port=Number(process.env.OZGUR_PORT||8765);
if(!Number.isInteger(port)||port<1024||port>65535){console.error('Gecersiz OZGUR_PORT.');process.exit(1)}
server.on('error',()=>{console.error('Yerel port kullanilamiyor. Diger sunucuyu kapat veya OZGUR_PORT ayarla.');process.exit(1)});
server.listen(port,'127.0.0.1',()=>{const u='http://127.0.0.1:'+server.address().port+'/';console.log('ÖzgürAraçlar: '+u);console.log('Ctrl+C to stop');if(process.argv.includes('--open')&&process.platform==='win32')spawn('cmd.exe',['/c','start','',u],{windowsHide:true,detached:true,stdio:'ignore'}).unref()});
