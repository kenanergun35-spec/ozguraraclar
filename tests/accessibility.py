"""Axe automated WCAG rule checks of all 40 tools in both locales.
Test-only browser context permits injection of the locally bundled axe script;
runtime application CSP is tested separately without bypass in e2e.py."""
import json,os,sys,datetime,threading,functools,re
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[1]
registry=json.loads((ROOT/'site/js/registry.json').read_text())
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
http=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(ROOT/'site')))
threading.Thread(target=http.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{http.server_port}'
reports=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('BROWSER_EXECUTABLE') or None,args=['--no-sandbox','--disable-gpu','--no-zygote','--disable-dev-shm-usage'])
 ctx=b.new_context(bypass_csp=True,viewport={'width':1280,'height':900},color_scheme='light')
 page=ctx.new_page()
 def scan(name):
  forbidden=re.compile(r'geliştiriciye destek|gönüllü olarak destek|bağış|\biban\b|ödeme|support the developer|supporting the project|developer support|donat(?:e|ion)|payment',re.I)
  assert not forbidden.search(page.locator('body').inner_text()),name
  assert page.locator('#support,.support-note,.support-link').count()==0,name
  for link in page.locator('a[href]:visible').all():
   href=link.evaluate('(el)=>el.href')
   assert href.startswith(base+'/'),(name,href)
  result=page.evaluate("""async () => ({violations:(await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(v=>({id:v.id,impact:v.impact,description:v.description,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))})""")
  reports.append({'view':name,**result})
  if result['violations']:print('VIOLATION',name,[(x['id'],len(x['nodes'])) for x in result['violations']],flush=True)
 for lang in ('tr','en'):
  page.goto(base+('/en/' if lang=='en' else '/'));page.locator('body.ready').wait_for()
  page.add_script_tag(path=str(ROOT/'tests/vendor/axe.min.js'))
  scan(lang+':home')
  for tool in registry:
   page.locator('[data-tool="'+tool['id']+'"]').click()
   scan(lang+':'+tool['id'])
   page.locator('#back').click()
  page.locator('#theme').click();scan(lang+':home-dark')
  page.locator('[data-tool="quote"]').click();scan(lang+':quote-dark');page.locator('#back').click();page.locator('#theme').click()
  page.goto(base+'/'+lang+'/privacy.html');page.add_script_tag(path=str(ROOT/'tests/vendor/axe.min.js'));scan(lang+':privacy')
 version=b.version;ctx.close();b.close()
http.shutdown();http.server_close()
report={'engine':'chromium','version':version,'axeVersion':'4.10.3','testScope':'automated WCAG tagged rules; not a WCAG certification','views':reports,'visibleSupportAndExternalLinksAbsent':True,'viewsWithViolations':sum(bool(x['violations']) for x in reports)}
(ROOT/'tests/last-accessibility.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
print('RESULT',len(reports)-report['viewsWithViolations'],'/',len(reports),'views without reported WCAG-rule violations',flush=True)
sys.exit(1 if report['viewsWithViolations'] else 0)
