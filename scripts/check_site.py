"""Assert generated SEO metadata, links, aliases and PWA budgets in a temporary
HTTPS-subpath build. Never writes a fabricated URL into the release site."""
import json,re,shutil,subprocess,tempfile,os,xml.etree.ElementTree as ET
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin,urlsplit
ROOT=Path(__file__).resolve().parents[1]
BASE=os.environ.get('SITE_TEST_BASE','https://example.invalid/test/ozguraraclar').rstrip('/')
PREFIX=urlsplit(BASE).path.rstrip('/')+'/'
class Page(HTMLParser):
    def __init__(self):
        super().__init__();self.meta={};self.links=[];self.urls=[];self.h1=0;self.title='';self.json=[];self.in_title=False;self.in_json=False;self.buffer='';self.lang=''
    def handle_starttag(self,t,attrs):
        d=dict(attrs)
        if t=='html':self.lang=d.get('lang','')
        if t=='title':self.in_title=True
        if t=='meta':self.meta[d.get('name') or d.get('property') or d.get('http-equiv')]=d.get('content','')
        if t=='link':self.links.append(d)
        if t in ('a','link','script','img'):
            u=d.get('href') or d.get('src')
            if u:self.urls.append(u)
        if t=='h1':self.h1+=1
        if t=='script' and d.get('type')=='application/ld+json':self.in_json=True;self.buffer=''
    def handle_endtag(self,t):
        if t=='title':self.in_title=False
        if t=='script' and self.in_json:self.json.append(json.loads(self.buffer));self.in_json=False
    def handle_data(self,s):
        if self.in_title:self.title+=s
        if self.in_json:self.buffer+=s
def file_for(site,url):
    u=urlsplit(url);assert u.path.startswith(PREFIX),url
    relative=u.path.removeprefix(PREFIX)
    path=site/relative
    return path/'index.html' if path.is_dir() else path
with tempfile.TemporaryDirectory() as d:
    dst=Path(d)
    shutil.copytree(ROOT/'site',dst/'site')
    shutil.copytree(ROOT/'scripts',dst/'scripts',ignore=shutil.ignore_patterns('__pycache__'))
    (dst/'site'/'googledeadbeef.html').write_text('google-site-verification: googledeadbeef.html')
    subprocess.run(['python',str(dst/'scripts/build.py')],env={**os.environ,'BASE_URL':BASE},check=True)
    site=dst/'site'
    ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9','xhtml':'http://www.w3.org/1999/xhtml'}
    entries=ET.parse(site/'sitemap.xml').getroot().findall('s:url',ns)
    urls=[x.find('s:loc',ns).text for x in entries]
    assert len(urls)==84==len(set(urls))
    for entry in entries:
        alts={x.get('hreflang'):x.get('href') for x in entry.findall('xhtml:link',ns)}
        assert set(alts)=={'tr','en','x-default'} and set(alts.values())<=set(urls) and alts['x-default']==alts['tr']
    assert 'Sitemap: '+BASE+'/sitemap.xml' in (site/'robots.txt').read_text()
    data=[];titles={};descriptions={}
    for url in urls:
        path=file_for(site,url);p=Page();p.feed(path.read_text())
        assert p.title and p.meta.get('description') and p.h1==1,(url,p.h1)
        assert p.meta.get('Content-Security-Policy') and p.meta.get('referrer')=='no-referrer',url
        canonical=[d['href'] for d in p.links if d.get('rel')=='canonical'];assert canonical==[url],url
        langs={d['hreflang']:d['href'] for d in p.links if d.get('rel')=='alternate' and 'hreflang' in d}
        assert set(langs)=={'tr','en','x-default'} and langs['x-default']==langs['tr'] and langs[p.lang]==url,url
        assert all(u in urls for u in langs.values()),url
        assert p.meta.get('og:image')==BASE+'/og-image.png'
        assert p.meta.get('ozgur-public-base')==BASE and p.meta.get('og:url')==url
        assert not re.search(r'id="support"|class="support-(?:link|note)"|geliştiriciye destek|support the developer|developer support|bağış|\biban\b|donation|ödeme|payment',path.read_text(),re.I),url
        if not url.endswith('privacy.html'):
            label=('Araç ara' if p.lang=='tr' else 'Search tools')
            placeholder=('PDF, QR, şifre ara…' if p.lang=='tr' else 'Search PDF, QR, passwords…')
            assert 'data-i18n="search">'+label+'</label>' in path.read_text(),url
            assert 'placeholder="'+placeholder+'"' in path.read_text(),url
        for href in p.urls:
            if href.startswith(('#','mailto:')):continue
            resolved=urljoin(url,href)
            assert resolved.startswith(BASE+'/'),(url,href,resolved)
            assert file_for(site,resolved).is_file(),(url,href)
        if '/tr/' in url or '/en/' in url:
            if url.endswith('/') and url!=BASE+'/en/':
                assert len(p.json)==1 and p.json[0]['url']==url and p.json[0]['inLanguage']==p.lang,(url,p.json)
                assert p.title not in titles.setdefault(p.lang,set()),(url,p.title)
                titles[p.lang].add(p.title)
                assert p.meta['description'] not in descriptions.setdefault(p.lang,set()),(url,p.meta['description'])
                descriptions[p.lang].add(p.meta['description'])
        data.append({'urlPath':url.removeprefix(BASE),'lang':p.lang,'title':p.title,'description':p.meta['description'],'h1':p.h1,'canonical':True,'hreflang':langs,'links':'PASS','structuredData':len(p.json)==1})
    index={BASE+x['urlPath']:x for x in data}
    for x in data:
        assert x['h1']==1
        for target in x['hreflang'].values():assert index[target]['hreflang']==x['hreflang'],x['urlPath']
    for rel,target in [('tr/index.html','../'),('privacy.html','tr/privacy.html')]:
        p=Page();p.feed((site/rel).read_text())
        assert p.meta.get('robots')=='noindex' and p.meta.get('refresh')=='0;url='+target
        assert file_for(site,urljoin(BASE+'/'+rel,target)).is_file()
    p=Page();p.feed((site/'404.html').read_text())
    assert p.meta.get('robots')=='noindex' and p.urls==[PREFIX]
    assert file_for(site,urljoin(BASE+'/missing/deeper/page',p.urls[0])).is_file()
    manifest=json.loads((site/'manifest.webmanifest').read_text())
    for key in ('id','start_url','scope'):assert urljoin(BASE+'/manifest.webmanifest',manifest[key])==BASE+'/'
    for icon in manifest['icons']:assert file_for(site,urljoin(BASE+'/manifest.webmanifest',icon['src'])).is_file()
    assert (site/'.nojekyll').is_file()
    assert (site/'googledeadbeef.html').read_text()=='google-site-verification: googledeadbeef.html'
    sw=(site/'sw.js').read_text()
    assert 'googledeadbeef.html' not in sw
    core=json.loads(re.search(r'const CORE=(\[.*?\]);',sw).group(1))
    extra=json.loads(re.search(r'const EXTRA=(\[.*?\]);',sw).group(1))
    core_bytes=sum((site/p).stat().st_size for p in core)
    extra_bytes=sum((site/p).stat().st_size for p in extra)
    assert core_bytes<1024*1024 and len(set(core+extra))==len(core+extra)
    assert 'pdf.sandbox.min.mjs' not in sw and 'quickjs-eval' not in sw
    # Verify deterministic output across identical repeated builds.
    before={p.relative_to(site):p.read_bytes() for p in site.rglob('*') if p.is_file()}
    subprocess.run(['python',str(dst/'scripts/build.py')],env={**os.environ,'BASE_URL':BASE},check=True)
    after={p.relative_to(site):p.read_bytes() for p in site.rglob('*') if p.is_file()}
    assert before==after
    report={'status':'PASS','localSimulation':True,'testedPublicBase':BASE,'pages':data,'uniqueLocalizedToolTitles':{k:len(v) for k,v in titles.items()},'coreFiles':len(core),'coreBytes':core_bytes,'optionalFiles':len(extra),'optionalBytes':extra_bytes,'deterministicBuild':True,'projectSubpathAssets':True,'manifestScopeAndIcons':True,'aliasesAnd404':True,'supportAbsentFromStaticPages':True,'googleVerificationFilePreserved':True}
    (ROOT/'tests'/'last-seo.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
    print('PASS:',len(data),'pages; core',core_bytes,'bytes; optional',extra_bytes,'bytes')
