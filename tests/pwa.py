"""PWA install/retry/update/isolation acceptance tests using a no-store test server.
The two temporary deployed copies and simulated update are not shipped."""
import os,sys,time,json,datetime,threading,functools,subprocess,tempfile,shutil,socket
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[1]
fail_assets=True;blocked=False;failed_paths=[];blocked_paths=[]
results={};started=datetime.datetime.now(datetime.timezone.utc).isoformat()
engine='chromium'
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
    def end_headers(self):self.send_header('Cache-Control','no-store');super().end_headers()
    def do_GET(self):
        if blocked:
            blocked_paths.append(self.path)
            try:self.connection.shutdown(socket.SHUT_RDWR)
            except OSError:pass
            self.connection.close();return
        if fail_assets and self.path=='/a/site/vendor/pdfjs/pdf.min.mjs':
            failed_paths.append(self.path);self.send_error(503);return
        super().do_GET()
def wait(page,predicate,timeout=30):
    for _ in range(timeout*10):
        if predicate():return
        page.wait_for_timeout(100)
    raise AssertionError('Timed out')
def state(page):
    return page.evaluate('''async () => ({keys:await caches.keys(),entries:(await Promise.all((await caches.keys()).map(async k=>({name:k,urls:(await (await caches.open(k)).keys()).map(x=>x.url)}))))})''')
def install(page,base,path):
    page.goto(base+path);expect(page.locator('#offline-download')).to_be_enabled(timeout=35000)
def watch_messages(page):
    page.add_init_script(
        "window.offlineMessages=[];new MutationObserver(()=>{const e=document.getElementById('offline-status');if(e)window.offlineMessages.push(e.textContent)}).observe(document,{subtree:true,childList:true,characterData:true})")
def no_update(page):
    assert not any('Yeni sürüm hazır' in s or 'An update is ready' in s for s in page.evaluate('window.offlineMessages')),page.evaluate('window.offlineMessages')
    assert page.evaluate('navigator.serviceWorker.getRegistration().then(r=>!r.waiting&&r.active.state==="activated")')
def final_cache(scope):
    return 'ozgur-v7-final:'+scope

def download(page):
    page.locator('#offline-download').click();expect(page.locator('#offline-status')).to_contain_text('40 araç çevrimdışı',timeout=180000)
def success(name):
    results[name]='PASS';print('PASS',name,flush=True)
with tempfile.TemporaryDirectory() as tmp:
    top=Path(tmp)
    for scope in ['a','b']:
        shutil.copytree(ROOT/'site',top/scope/'site')
        shutil.copytree(ROOT/'scripts',top/scope/'scripts',ignore=shutil.ignore_patterns('__pycache__'))
    def rebuild(scope,comment):
        p=top/scope/'site'/'style.css';p.write_text(p.read_text()+f'\n/* QA temporary {comment} */\n')
        subprocess.run([sys.executable,str(top/scope/'scripts'/'build.py')],env={**os.environ,'BASE_URL':''},check=True,capture_output=True)
    rebuild('b','separate install')
    http=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=tmp))
    threading.Thread(target=http.serve_forever,daemon=True).start()
    base=f'http://127.0.0.1:{http.server_port}'
    try:
      with sync_playwright() as p:
        args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-zygote']
        path=os.environ.get('BROWSER_EXECUTABLE')
        b=p.chromium.launch(executable_path=path or None,args=args)
        version=b.version
        for locale in ('','en/'):
            fresh_ctx=b.new_context();first=fresh_ctx.new_page();watch_messages(first)
            if locale=='en/':
                first.goto(base+'/b/site/en/privacy.html')
                first.evaluate("async () => {await caches.open('ozgur-v7:'+encodeURIComponent(location.origin+'/b/site/')+':old');await caches.open('unrelated-cache')}")
            install(first,base,'/b/site/'+locale)
            if locale=='en/':expect(first.locator('#offline-status')).to_contain_text('Basic tools are ready',timeout=15000)
            else:expect(first.locator('#offline-status')).to_contain_text('Temel araçlar hazır',timeout=15000)
            first.wait_for_timeout(1200);no_update(first)
            keys=state(first)['keys']
            assert len(keys)==1+(locale=='en/') and any(k.startswith('ozgur-v7-final:') for k in keys)
            if locale=='en/':assert 'unrelated-cache' in keys and not any(k.startswith('ozgur-v7:') for k in keys)
            fresh_ctx.close()
        success('first visit TR/EN never shows update; scoped orphan cache migrated')
        # Exercise upgrade from the old V7 cache namespace.
        template=top/'a/scripts/sw-template.js';final_template=template.read_text()
        template.write_text(final_template.replace("const PREFIX='ozgur-v7-final:'","const PREFIX='ozgur-v7:'"))
        rebuild('a','legacy-v7')
        ctx=b.new_context();a=ctx.new_page();watch_messages(a)
        install(a,base,'/a/site/')
        a0=state(a);assert len(a0['keys'])==1
        acache=a0['keys'][0];assert acache.startswith('ozgur-v7:');no_update(a)
        urls=a0['entries'][0]['urls']
        assert len(urls)>=100 and len(urls)<150 and not any('/vendor/pdfjs/' in u for u in urls)
        success('lightweight initial cache without PDF vendor')
        # First full-pack attempt fails deliberately, then recovers without
        # deleting successful core/runtime entries.
        a.locator('#offline-download').click()
        expect(a.locator('#offline-status')).to_contain_text('İndirme tamamlanamadı',timeout=120000)
        assert failed_paths and len(state(a)['entries'][0]['urls'])>=len(urls)
        fail_assets=False;download(a)
        assert len(state(a)['entries'][0]['urls'])>300
        success('failed full download retries and verifies actual coverage')
        other=ctx.new_page();install(other,base,'/b/site/');download(other)
        keys=state(other)['keys'];assert acache in keys and len(keys)==2
        bcache=next(k for k in keys if k!=acache)
        blocked=True
        for page,scope in [(a,'a'),(other,'b')]:
            page.goto(base+f'/{scope}/site/tr/qr/')
            page.locator('#text').fill('çevrimdışı')
            page.locator('#run').click()
            expect(page.locator('#status')).to_have_text('İşlem tamamlandı.',timeout=20000)
        blocked=False
        success('scope isolation; both installs work without server assets')
        # Navigate alias in actual subpath hosting.
        a.goto(base+'/a/site/tr/');a.wait_for_url(base+'/a/site/')
        a.goto(base+'/a/site/privacy.html');a.wait_for_url(base+'/a/site/tr/privacy.html')
        success('legacy language and privacy aliases in a subpath')
        # Existing active document retains its own cached version while a new
        # worker is waiting. After all same-scope docs close the new worker activates.
        a.goto(base+'/a/site/');template.write_text(final_template);rebuild('a','update')
        a.evaluate('navigator.serviceWorker.getRegistration().then(r=>r.update())')
        wait(a,lambda:a.evaluate('navigator.serviceWorker.getRegistration().then(r=>Boolean(r.waiting))'),45)
        expect(a.locator('#offline-status')).to_contain_text('Yeni sürüm hazır',timeout=15000)
        keys=state(a)['keys'];assert acache in keys and bcache in keys and len(keys)==3
        success('update waits without replacing active release')
        a.close();fresh=ctx.new_page();watch_messages(fresh)
        install(fresh,base,'/a/site/')
        wait(fresh,lambda:acache not in state(fresh)['keys'],45)
        keys=state(fresh)['keys'];assert bcache in keys and len(keys)==2 and any(k.startswith('ozgur-v7-final:') and k!=bcache for k in keys)
        no_update(fresh)
        download(fresh)
        blocked=True;fresh.goto(base+'/a/site/tr/qr/');fresh.locator('#text').fill('updated');fresh.locator('#run').click()
        expect(fresh.locator('#status')).to_have_text('İşlem tamamlandı.',timeout=20000)
        blocked=False
        success('activation removes only old same-scope cache; new offline pack works')
        ctx.close();b.close()
    except Exception as e:
        results['failure']=repr(e);raise
    finally:
        http.shutdown();http.server_close()
        report={'engine':engine,'browserVersion':locals().get('version'),'startedAtUTC':started,'finishedAtUTC':datetime.datetime.now(datetime.timezone.utc).isoformat(),'tests':results,'deliberate503s':failed_paths,'connectionCutRequests':blocked_paths}
        (ROOT/'tests'/'last-pwa.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
