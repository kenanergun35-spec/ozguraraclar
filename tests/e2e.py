"""Browser integration cases. Start local server, then run this file.
Use BROWSER_EXECUTABLE for an available Chromium binary. Test failures cause nonzero exit."""
import os,sys,io,re,json,zipfile,hashlib,subprocess,datetime,time,threading,functools,socket
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlsplit
from PIL import Image
import fitz
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[1]
F=ROOT/'tests'/'fixtures'
BASE=os.environ.get('BASE_URL','http://127.0.0.1:8000').rstrip('/')
EXPECTED='İıŞşĞğÜüÖöÇç'
TESTS={}; failures=[];errors=[];external=[];skipped_checks=[]
ENGINE=os.environ.get("BROWSER_ENGINE","chromium")
START=datetime.datetime.now(datetime.timezone.utc).isoformat()
OFFLINE_ALL=os.environ.get("OFFLINE_ALL")=="1"
# Headless WPE WebKit's Playwright offline emulation can abort navigation
# before its Service Worker serves a valid entry. With BLOCK_SERVER=1 use a
# local no-store server that closes every connection during offline tests.
BLOCK_SERVER=os.environ.get('BLOCK_SERVER')=='1'
server_blocked=False;blocked_requests=[]
if BLOCK_SERVER:
    class TestHandler(SimpleHTTPRequestHandler):
        def log_message(self,*args):pass
        def end_headers(self):self.send_header('Cache-Control','no-store');super().end_headers()
        def do_GET(self):
            if server_blocked:
                blocked_requests.append(self.path)
                try:self.connection.shutdown(socket.SHUT_RDWR)
                except OSError:pass
                self.connection.close();return
            super().do_GET()
    server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(TestHandler,directory=os.environ.get('TEST_SERVER_ROOT',str(ROOT/'site'))))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    BASE=f'http://127.0.0.1:{server.server_port}'+os.environ.get('TEST_SERVER_SUBPATH','').rstrip('/')
def set_network(ctx,offline):
    global server_blocked
    if BLOCK_SERVER:server_blocked=offline
    else:ctx.set_offline(offline)


def check(name,fn):
    try:
        fn();TESTS[name]='PASS';print('PASS',name,flush=True)
    except Exception as e:
        TESTS[name]=str(e);failures.append(name);print('FAIL',name,repr(e),flush=True)
def goto(page,id='',lang='tr'):
    page.goto(BASE+('/'+lang+'/'+id+'/' if id else '/en/' if lang=='en' else '/'),wait_until='domcontentloaded')
    page.locator('body.ready').wait_for(timeout=15000)
def fill(page,k,v):
    loc=page.locator('#'+k)
    t=loc.evaluate('(e)=>e.tagName')
    if t=='SELECT':loc.select_option(str(v))
    elif isinstance(v,bool):loc.set_checked(v)
    else:loc.fill(str(v))
def upload(page,*names):
    page.locator('#upload').set_input_files([str(F/n) for n in names])
def run(page,ok=True):
    page.locator('#run').click()
    expect(page.locator("#run")).to_be_enabled(timeout=30000)
    value=page.locator('#status').inner_text()
    if ok:assert page.locator('#status').get_attribute('class').endswith('success'),value
    else:assert page.locator('#status').get_attribute('class').endswith('error'),value
    return value
def blob(page,i=0):
    a=page.locator('.download').nth(i)
    with page.expect_download(timeout=15000) as event:
        a.click()
    return Path(event.value.path()).read_bytes()
def info(page):return page.locator('.result-text').inner_text()
def pdf(data,n=None):
    doc=fitz.open(stream=data,filetype='pdf')
    if n is not None:assert len(doc)==n,(len(doc),n)
    return doc
def image(data,fmt=None,size=None):
    im=Image.open(io.BytesIO(data));im.load()
    if fmt:assert im.format==fmt,im.format
    if size:assert im.size==size,im.size
    return im
def pdf_case(page,id,files,fields,validate):
    goto(page,id);upload(page,*files)
    for k,v in fields.items():fill(page,k,v)
    run(page);validate(page)
def image_case(page,id,files,fields,validate):
    pdf_case(page,id,files,fields,validate)

def prepare_offline(page):
    goto(page)
    expect(page.locator('#offline-download')).to_be_enabled(timeout=35000)
    page.locator('#offline-download').click()
    expect(page.locator('#offline-status')).to_contain_text('40 araç çevrimdışı',timeout=180000)
    assert page.evaluate('Boolean(navigator.serviceWorker.controller)')
with sync_playwright() as p:
    path=os.environ.get('BROWSER_EXECUTABLE')
    launch={'executable_path':path} if path else {}
    if ENGINE=='chromium':launch['args']=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-zygote']
    b=getattr(p,ENGINE).launch(**launch)
    ctx=b.new_context(viewport={'width':1360,'height':900},accept_downloads=True,color_scheme='light')
    page=ctx.new_page();page.set_default_timeout(15000)
    page.on('pageerror',lambda e:errors.append(str(e)))
    def request(r):
        if urlsplit(r.url).scheme in ['http','https'] and not r.url.startswith(BASE+'/'):external.append(r.url)
    ctx.on('request',request)
    offline_all=OFFLINE_ALL
    if offline_all:
        prepare_offline(page)
        set_network(ctx,True)
    def merge():
        goto(page,'merge');upload(page,'sample.pdf');upload(page,'other.pdf')
        assert page.locator('.file-row').count()==2
        page.locator('.file-row').nth(1).get_by_role('button',name='Yukarı').click()
        run(page);doc=pdf(blob(page),4);assert 'OTHER PAGE' in doc[0].get_text();assert 'PAGE 1' in doc[1].get_text();doc.close()
    check('tool:merge',merge)
    def split():
        pdf_case(page,'split',['sample.pdf'],{'pages':'3,1'},lambda pg: verify_split(blob(pg)))
    def verify_split(data):
        with pdf(data,2) as d: assert 'PAGE 3' in d[0].get_text() and 'PAGE 1' in d[1].get_text()
    check('tool:split',split)
    def edit():
        goto(page,'edit');upload(page,'sample.pdf');page.locator('.page-card').nth(2).wait_for()
        expect(page.locator(".page-card img")).to_have_count(3,timeout=20000)
        page.locator('.page-card').nth(2).get_by_role('button',name='Yukarı').click()
        page.locator('.page-card').nth(1).get_by_role('button',name='Yukarı').click()
        page.locator('.page-card').nth(0).get_by_role('button',name='90° döndür').click()
        page.locator('.page-card').nth(2).get_by_role('button',name='Kaldır').click()
        page.locator('#undo').click();page.locator('.page-card').nth(2).get_by_role('button',name='Kaldır').click()
        run(page)
        with pdf(blob(page),2) as d:assert 'PAGE 3' in d[0].get_text();assert d[0].rotation==90;assert 'PAGE 1' in d[1].get_text()
    check('tool:edit',edit)
    def jpgpdf():
        pdf_case(page,'jpgpdf',['rotated.jpg','alpha.png'],{},lambda pg: check_jpgpdf(blob(pg)))
    def check_jpgpdf(data):
        with pdf(data,2) as d:
            assert d[0].rect.height>d[0].rect.width
            assert d[0].get_images() and d[1].get_images()
            img=d[0].get_images()[0];assert img[2:4]==(240,320),img[2:4]
    check('tool:jpgpdf',jpgpdf)
    def jpeg_preserve():
        goto(page,'jpgpdf');upload(page,'photo.jpg');run(page)
        with pdf(blob(page),1) as d:
            xref=d[0].get_images()[0][0]
            assert d.xref_stream_raw(xref)==(F/'photo.jpg').read_bytes()
    check('regression:JPEG no unnecessary re-encode',jpeg_preserve)
    def pdfjpg():
        pdf_case(page,'pdfjpg',['sample.pdf'],{'pages':'1-2','scale':'100'},lambda pg: check_pdfjpg(blob(pg)))
    def check_pdfjpg(data):
        with zipfile.ZipFile(io.BytesIO(data)) as z:
            assert len(z.namelist())==2
            image(z.read(z.namelist()[0]),'JPEG',(595,842))
            image(z.read(z.namelist()[1]),'JPEG',(595,842))
    check('tool:pdfjpg',pdfjpg)
    def pdfsmall():
        goto(page,'pdfsmall');upload(page,'sample.pdf');run(page)
        with pdf(blob(page),3) as d:assert 'PAGE 1' in d[0].get_text()
        fill(page,'mode','raster');fill(page,'scale',100);run(page)
        with pdf(blob(page),3) as d:assert not d[0].get_text().strip() and d[0].get_images()
    check('tool:pdfsmall',pdfsmall)
    def watermark():
        goto(page,'watermark');upload(page,'sample.pdf');fill(page,'mark',EXPECTED);run(page)
        with pdf(blob(page),3) as d:
            for pg in d:
                assert EXPECTED in pg.get_text(),repr(pg.get_text())
                assert pg.search_for(EXPECTED)
    check('tool:watermark',watermark)
    def numbers():
        goto(page,'numberpdf');upload(page,'sample.pdf');fill(page,'start',5);fill(page,'total',True);run(page)
        with pdf(blob(page),3) as d:
            assert '5/7' in d[0].get_text() and '6/7' in d[1].get_text()
    check('tool:numberpdf',numbers)
    def reverse():
        goto(page,'reversepdf');upload(page,'sample.pdf');run(page)
        with pdf(blob(page),3) as d:assert 'PAGE 3' in d[0].get_text()
    check('tool:reversepdf',reverse)
    def pdfinfo():
        goto(page,'pdfinfo');upload(page,'sample.pdf');run(page);assert 'Sayfa: 3' in info(page) and 'Test PDF' in info(page)
    check('tool:pdfinfo',pdfinfo)
    def check_alpha(pg,fmt,size):
        im=image(blob(pg),fmt,size);assert im.convert('RGBA').getpixel((0,0))[3]==0
    check('tool:compress',lambda: image_case(page,'compress',['alpha.png'],{'width':160},lambda pg:check_alpha(pg,'PNG',(160,120))))
    check('tool:convert',lambda: image_case(page,'convert',['alpha.png'],{'format':'image/webp'},lambda pg:check_alpha(pg,'WEBP',(320,240))))
    check('tool:resize',lambda: image_case(page,'resize',['photo.jpg'],{'width':160},lambda pg:image(blob(pg),'JPEG',(160,120))))
    def crop():
        goto(page,'crop');upload(page,'alpha.png');page.locator('#crop-preview canvas').wait_for()
        for k,v in {'x':10,'y':20,'w':100,'h':80}.items():fill(page,k,v)
        run(page);image(blob(page),'PNG',(100,80))
    check('tool:crop',crop)
    def gray_check(pg):
        im=image(blob(pg),'PNG',(320,240)).convert('RGBA');r,g,b,_=im.getpixel((50,50));assert r==g==b
    check('tool:gray',lambda: image_case(page,'gray',['alpha.png'],{},gray_check))
    def flip_check(pg):
        im=image(blob(pg),'PNG',(320,240)).convert('RGBA');original=Image.open(F/'alpha.png').convert('RGBA');assert im.getpixel((269,50))==original.getpixel((50,50))
    check('tool:flip',lambda:image_case(page,'flip',['alpha.png'],{},flip_check))
    check('tool:rotateimg',lambda:image_case(page,'rotateimg',['alpha.png'],{'angle':'270'},lambda pg:image(blob(pg),'PNG',(240,320))))
    def batch():
        goto(page,'batch');upload(page,'photo.jpg','alpha.png');run(page)
        with zipfile.ZipFile(io.BytesIO(blob(page))) as z:
            assert len(z.namelist())==2
            for name in z.namelist():image(z.read(name),'WEBP',(320,240))
    check('tool:batch',batch)
    def imageinfo():
        goto(page,'imageinfo');upload(page,'alpha.png');run(page);assert '320 × 240' in info(page) and 'image/png' in info(page)
    check('tool:imageinfo',imageinfo)
    def contrast():
        goto(page,'contrast');upload(page,'alpha.png');fill(page,'contrast',0);run(page);im=image(blob(page),'PNG');assert im.getpixel((50,50))[:3]==(128,128,128)
    check('tool:contrast',contrast)
    def qr():
        goto(page,'qr');fill(page,'text',EXPECTED);run(page);assert page.locator('.download').count()==2
        im=image(blob(page),'PNG');assert im.width==im.height and im.width>160
        assert b'<svg' in blob(page,1) and b'<path' in blob(page,1)
        rgba=im.convert('RGBA');decoded=subprocess.run(['node',str(ROOT/'tests'/'decode-qr.cjs'),str(im.width),str(im.height)],input=rgba.tobytes(),check=True,capture_output=True).stdout.decode('utf-8');assert decoded==EXPECTED,repr(decoded)
    check('tool:qr',qr)
    def password():
        goto(page,'password');run(page);s=info(page);assert len(s)==24 and re.search('[A-Z]',s) and re.search('[a-z]',s) and re.search('[0-9]',s) and re.search('[^a-zA-Z0-9]',s);assert page.locator('.copy').count()==1
    check('tool:password',password)
    cases=[
        ('text',{'text':'i ı İ I','operation':'upper','locale':'tr'},'İ I İ I'),
        ('trim',{'text':'  bir   iki  \n\n  üç  ','blank':True},'bir iki\nüç'),
        ('lines',{'text':'a\n\nb'},'Toplam: 3'),
        ('sort',{'text':'10\n2\n1','numeric':True},'1\n2\n10'),
        ('unique',{'text':'A\na\n B \nB','ignoreCase':True,'trim':True},'A\n B '),
        ('reverse',{'text':'a🇹🇷👩‍💻'},'👩‍💻🇹🇷a'),
        ('slug',{'text':'İstanbul, Şişli ve Çağrı!'},'istanbul-sisli-ve-cagri'),
        ('json',{'text':'{"a":1}','indent':'2'},'"a": 1'),
        ('hash',{'text':'abc'},hashlib.sha256(b'abc').hexdigest()),
        ('base64',{'text':'x','mode':'encode'},'eA=='),
        ('url',{'text':'a b','form':True},'a+b'),
        ('vat',{'amount':120,'rate':20,'mode':'gross'},'KDV hariç: 100,00'),
        ('discount',{'amount':100,'rate':25},'Toplam: 75,00'),
        ('percent',{'amount':40,'rate':200,'mode':'share'},'20,00 %'),
        ('tip',{'amount':100,'rate':10,'people':2},'Kişi başı: 55,00'),
    ]
    for id,fields,expected in cases:
        def action(id=id,fields=fields,expected=expected):
            goto(page,id)
            for k,v in fields.items():fill(page,k,v)
            run(page);assert expected in info(page),(expected,info(page));assert page.locator('.copy').count()==1
        check('tool:'+id,action)
    def uuid():
        goto(page,'uuid');fill(page,'count',3);run(page);s=info(page).splitlines();assert len(s)==3 and len(set(s))==3
        for x in s:assert re.match(r'^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$',x)
    check('tool:uuid',uuid)
    def cv():
        goto(page,'cv');fill(page,'name','Sample Person');fill(page,'headline','Geliştirici');fill(page,'summary','Örnek profil');run(page);assert 'Örnek profil' in page.locator('.printdoc').inner_text()
        if ENGINE=='chromium':
            with pdf(page.pdf(print_background=True)) as d:assert 'Sample Person' in ''.join(x.get_text() for x in d)
        else:skipped_checks.append('cv: printing PDF unavailable via this Playwright engine; document DOM verified')
    check('tool:cv',cv)
    def quote():
        goto(page,'quote');fill(page,'company','Örnek Firma');fill(page,'customer','Örnek Müşteri');fill(page,'items','Hizmet | 2 | 100\nMalzeme | 1 | 50');fill(page,'tax',20);run(page);assert '300,00' in page.locator('.printdoc').inner_text()
        if ENGINE=='chromium':
            with pdf(page.pdf(print_background=True)) as d:assert '300,00' in ''.join(x.get_text() for x in d)
        else:skipped_checks.append('quote: printing PDF unavailable via this Playwright engine; document DOM verified')
    check('tool:quote',quote)
    # Regression and runtime failure cases.
    def rejects(id,filename=None,fields=None,expected=None):
        goto(page,id)
        if filename:upload(page,filename)
        for k,v in (fields or {}).items():fill(page,k,v)
        s=run(page,False)
        if expected:assert expected in s,(expected,s)
        assert page.locator('.download').count()==0
    check('invalid:empty PDF',lambda:rejects('split','empty.pdf',expected='boş'))
    check('invalid:fake PDF',lambda:rejects('split','fake.pdf',expected='Geçerli bir PDF'))
    check('invalid:corrupt PDF',lambda:rejects('split','broken.pdf'))
    check('invalid:encrypted PDF',lambda:rejects('split','encrypted.pdf',expected='Şifreli PDF'))
    check('invalid:fake image',lambda:rejects('convert','fake.png',expected='Geçerli JPG'))
    check('invalid:range',lambda:rejects('split','sample.pdf',{'pages':'4'}))
    check('invalid:JSON',lambda:rejects('json',fields={'text':'{'},expected='JSON geçersiz'))
    check('invalid:base64',lambda:rejects('base64',fields={'text':'%%','mode':'decode'}))
    check('invalid:discount',lambda:rejects('discount',fields={'rate':101}))
    def lang_test():
        goto(page,'split');upload(page,'sample.pdf');fill(page,'pages','2');page.locator('#language').click();assert page.locator('html').get_attribute('lang')=='en';assert page.locator('#pages').input_value()=='2';assert page.locator('.file-row').count()==1;run(page);assert page.locator('#status').inner_text()=='Done.';assert page.locator('#run').inner_text()=='Run tool'
    check('regression:live language switch preserves file',lang_test)
    def translated_result():
        goto(page,'vat');fill(page,'amount',120);fill(page,'rate',20);fill(page,'mode','gross');run(page)
        page.locator('#language').click();expect(page.locator('.result-text')).to_contain_text('Net: 100.00')
        assert page.locator('#amount').input_value()=='120'
    check('regression:generated result labels translate',translated_result)
    def chain():
        goto(page,'compress');upload(page,'alpha.png');run(page);page.locator('.chain-actions').get_by_role('button',name='Görsel → PDF').click();assert page.locator('.file-row').count()==1;run(page)
        with pdf(blob(page),1):pass
    check('regression:in-memory chaining',chain)
    def cancel():
        goto(page,'watermark');upload(page,'sample.pdf');fill(page,'mark',EXPECTED)
        page.locator('#run').click()
        page.locator('#cancel').click(timeout=5000)
        expect(page.locator('#run')).to_be_enabled(timeout=10000)
        assert page.locator('#status').inner_text()=='İşlem iptal edildi.'
        assert page.locator('.download').count()==0
        run(page)
        with pdf(blob(page),3):pass
    check('regression:worker cancel and retry',cancel)
    def partial():
        goto(page,'batch');upload(page,'photo.jpg','fake.png','alpha.png');run(page)
        assert 'fake.png' in page.locator('#output').inner_text()
        with zipfile.ZipFile(io.BytesIO(blob(page))) as z:assert len(z.namelist())==2
    check('regression:batch skips invalid member',partial)
    def search():
        goto(page);page.locator('#search').fill('gorsel donustur');assert page.locator('.tile').count()==1
        page.locator('#search').fill('');page.locator('[data-star="merge"]').click();page.get_by_role('button',name='Favoriler',exact=True).click();assert page.locator('.tile').count()>=1
    check('regression:search and favorites',search)
    def mobile():
        for w in [320,390,768]:
            page.set_viewport_size({'width':w,'height':900});goto(page);assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
            goto(page,'quote');assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
        page.set_viewport_size({'width':1360,'height':900})
    check('regression:320/390/768px layout width',mobile)
    def filename_xss():
        goto(page,'convert')
        page.locator('#upload').set_input_files({'name':'<img src=x onerror=alert(1)>.png','mimeType':'image/png','buffer':(F/'alpha.png').read_bytes()})
        assert '<img' in page.locator('.file-name').inner_text()
        assert page.locator('.file-row img').count()==0
        fill(page,'filename','<script> x / y');run(page);name=page.locator('.download').get_attribute('download')
        assert not re.search(r'[<>/\\]',name)
        image(blob(page),'JPEG')
    check('regression:untrusted file name rendered as text',filename_xss)
    def offline():
        if not offline_all:prepare_offline(page)
        else:
            goto(page)
        set_network(ctx,True)
        try:
            goto(page,'qr');fill(page,'text','offline');run(page);image(blob(page),'PNG')
            goto(page,'split');upload(page,'sample.pdf');fill(page,'pages','1');run(page)
            with pdf(blob(page),1):pass
        finally:set_network(ctx,offline_all)
    check('regression:offline cached QR and PDF',offline)
    def denied_storage():
        page.add_init_script("Object.defineProperty(window, 'localStorage', {get(){throw new DOMException('Blocked','SecurityError')}})")
        goto(page);assert page.locator('.tile').count()==40;page.locator('[data-star="split"]').click();
        page.locator('#theme').click();goto(page,'password');run(page);assert len(info(page))==24
    check('regression:denied localStorage',denied_storage)
    def exact_json():
        goto(page,'json');fill(page,'text','{"id":9007199254740993,"n":-0,"big":1e999}');run(page)
        assert '"id": 9007199254740993' in info(page) and '"n": -0' in info(page) and '1e999' in info(page)
    check('regression:JSON numeric lexemes preserved',exact_json)
    def exact_quote():
        goto(page,'quote');fill(page,'company','Firma');fill(page,'customer','Müşteri');fill(page,'items','A | 1 | 1.005\nB | 1.5 | 0.29');fill(page,'tax',20);run(page)
        rows=page.locator('.quote-table tbody tr');assert '1,01' in rows.nth(0).inner_text() and '0,44' in rows.nth(1).inner_text()
        assert '1,74' in page.locator('.doc-total.total').inner_text()
    check('regression:exact quote decimals',exact_quote)
    def stress_pdf():
        goto(page,'reversepdf');upload(page,'stress120.pdf');run(page)
        with pdf(blob(page),120) as doc:assert 'STRESS PAGE 120' in doc[0].get_text() and 'STRESS PAGE 001' in doc[-1].get_text()
    check('stress:120-page PDF reversal',stress_pdf)
    def rotated_crop():
        goto(page,'watermark');upload(page,'crop-rotated.pdf');fill(page,'mark',EXPECTED);run(page)
        with pdf(blob(page),4) as doc:
            for pg in doc:
                assert EXPECTED in pg.get_text()
                for rect in pg.search_for(EXPECTED):
                    assert rect.x0 >= -1 and rect.y0 >= -1 and rect.x1 <= pg.cropbox.width+1 and rect.y1 <= pg.cropbox.height+1
    check('stress:four rotations and non-default crop box',rotated_crop)
    def large_image():
        goto(page,'resize');upload(page,'large12mp.jpg');fill(page,'width',1000);run(page);image(blob(page),'JPEG',(1000,750))
    check('stress:12 megapixel JPEG',large_image)
    def oversized_header():
        goto(page,'convert');upload(page,'oversize-header.png');s=run(page,False);assert '32 MP' in s and page.locator('.download').count()==0
    check('stress:oversized PNG rejected before decoding',oversized_header)
    def advanced_pdf():
        dialogs=[]
        def dismissal(d):dialogs.append(d.message);d.dismiss()
        page.on('dialog',dismissal)
        try:
            goto(page,'pdfsmall');upload(page,'advanced.pdf');run(page)
            with pdf(blob(page),1) as doc:
                assert 'FORM AND LINK SAMPLE' in doc[0].get_text()
                assert list(doc[0].widgets()) and doc[0].get_links() and list(doc[0].annots())
            assert 'imzaları' in page.locator('#warnings').inner_text()
            goto(page,'pdfjpg');upload(page,'advanced.pdf');run(page);assert not dialogs
            with zipfile.ZipFile(io.BytesIO(blob(page))) as z:assert len(z.namelist())==1
        finally:page.remove_listener('dialog',dismissal)
    check('stress:advanced PDF preserve and rendering without script dialog',advanced_pdf)
    def headings():
        goto(page);assert page.locator('h1:visible').count()==1
        page.locator('[data-tool="merge"]').click();assert page.locator('h1:visible').count()==1 and page.locator('h1:visible').get_attribute('id')=='tool-title'
        page.locator('#back').click();assert page.locator('h1:visible').count()==1
    check('regression:single visible H1 across navigation',headings)
    def search_copy():
        for locale,label,placeholder in [('tr','Araç ara','PDF, QR, şifre ara…'),('en','Search tools','Search PDF, QR, passwords…')]:
            goto(page,lang=locale)
            assert page.locator('label[for="search"]').inner_text()==label
            assert page.locator('#search').get_attribute('placeholder')==placeholder
            assert page.get_by_role('searchbox',name=label,exact=True).count()==1
            page.locator('#search').fill('QR')
            assert page.locator('[data-tool="qr"]').is_visible()
            page.locator('#search').fill('')
        goto(page)
    check('launch: distinct accessible bilingual search labels',search_copy)
    def clean_launch():
        forbidden=re.compile(r'geliştiriciye destek|gönüllü olarak destek|bağış|\biban\b|ödeme|support the developer|supporting the project|developer support|donat(?:e|ion)|payment',re.I)
        def clean():
            assert page.locator('#support,.support-note,.support-link').count()==0
            assert not forbidden.search(page.locator('body').inner_text())
        def meta(l,id=''):
            base=page.locator('meta[name="ozgur-public-base"]')
            if not base.count():return
            public=base.get_attribute('content')
            url=public+'/'+(l+'/'+id+'/' if id else 'en/' if l=='en' else '')
            assert page.locator('link[rel="canonical"]').get_attribute('href')==url
            assert page.locator('meta[property="og:url"]').get_attribute('content')==url
            if id:assert json.loads(page.locator('script[type="application/ld+json"]').text_content())['url']==url
            else:assert page.locator('script[type="application/ld+json"]').count()==0
        for locale in ('tr','en'):
            goto(page,lang=locale);clean()
            assert page.locator('footer a').count()==2
            for link in page.locator('footer a').all():
                href=link.get_attribute('href')
                assert href and href!='#' and (href.startswith(BASE+'/') or href.startswith(('./','../')))
        goto(page);clean();meta('tr')
        page.locator('[data-tool="qr"]').click();clean();meta('tr','qr')
        fill(page,'text','launch test');run(page);clean()
        page.locator('#language').click();clean();meta('en','qr')
        page.locator('#back').click();clean();meta('en')
        for lang in ('tr','en'):
            page.goto(BASE+'/'+lang+'/privacy.html');clean()
        goto(page)
    check('launch: no support CTA and synchronized bilingual navigation metadata',clean_launch)
    def no_external():
        assert not external,external
    check('regression:no external runtime HTTP(S) requests',no_external)
    if errors:
        TESTS['uncaught page errors']=errors;failures.append('uncaught page errors')
    else:TESTS['uncaught page errors']='PASS';print('PASS uncaught page errors',flush=True)
    version=b.version;print(ENGINE.upper(),version,flush=True)
    ctx.close();b.close()
print('RESULT',len(TESTS)-len(set(failures)),'/',len(TESTS),'passed; failures',failures,flush=True)
report={'engine':ENGINE,'browserVersion':version,'testedBasePath':urlsplit(BASE).path or '/','startedAtUTC':START,'finishedAtUTC':datetime.datetime.now(datetime.timezone.utc).isoformat(),'networkPolicy':('offline after explicit verified download' if OFFLINE_ALL else 'online except offline regression')+(' (all local HTTP connections closed; no-store server)' if BLOCK_SERVER else ' (Playwright browser context offline)'), 'blockedHTTPRequests':blocked_requests,'tests':TESTS,'failures':failures,'externalRequests':external,'pageErrors':errors,'skippedSubchecks':skipped_checks}
(ROOT/'tests'/f'last-e2e-{ENGINE}-{"offline" if OFFLINE_ALL else "online"}{"-server-cut" if BLOCK_SERVER else ""}.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
if BLOCK_SERVER:server.shutdown();server.server_close()
sys.exit(1 if failures else 0)
