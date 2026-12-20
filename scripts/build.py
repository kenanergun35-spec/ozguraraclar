"""Generate bilingual static routes and deterministic offline cache from the source registry."""
import re,json,html,hashlib,os
from pathlib import Path
from urllib.parse import urlparse
root=Path(__file__).resolve().parents[1]
site=root/'site'
registry=json.loads((site/'js/registry.json').read_text())
# Single metadata source for both static pages and the live catalog.
(site/'js/registry.js').write_text('export const tools = '+json.dumps(registry,ensure_ascii=False,indent=2)+';\nexport const getTool = id => tools.find(t => t.id === id);\nexport const categories = {PDF:["PDF","PDF"],IMG:["Görsel","Image"],TXT:["Metin","Text"],SEC:["Güvenlik","Security"],DAY:["Günlük","Everyday"]};\n',encoding='utf-8')
DEFAULT_PUBLIC_BASE='https://kenanergun35-spec.github.io/ozguraraclar'
base=os.environ.get('BASE_URL',DEFAULT_PUBLIC_BASE).strip().rstrip('/')
def google_verification(p):
    return p.is_file() and p.name.lower().startswith('google') and p.suffix.lower()=='.html'
# Search Console proves ownership using the exact file bytes and name.
verification_before={p.relative_to(site):p.read_bytes() for p in site.iterdir() if google_verification(p)}
if base:
    u=urlparse(base)
    if u.scheme!='https' or not u.netloc or u.username or u.password or u.query or u.fragment:
        raise SystemExit('BASE_URL must be the final public HTTPS site address without query/fragment.')
def esc(x):return html.escape(str(x),quote=True)
def path(lang,id=None):
    return f'{lang}/{id}/' if id else ('en/' if lang=='en' else '')
def metadata(lang,id,name,desc,rel):
    relative=lang+'/privacy.html' if id=='__privacy__' else path(lang,id)
    canonical=base+'/'+relative if base else ''
    alternate=''.join(f'<link rel="alternate" hreflang="{l}" href="{esc(base+"/"+(l+'/privacy.html' if id=='__privacy__' else path(l,id)))}">\n' for l in ['tr','en']) if base else ''
    if base:
        alternate+=f'<link rel="alternate" hreflang="x-default" href="{esc(base + "/" + ("tr/privacy.html" if id=="__privacy__" else path("tr",id)))}">\n'
    canonical_tag=f'<meta name="ozgur-public-base" content="{esc(base)}"><link rel="canonical" href="{esc(canonical)}"><meta property="og:url" content="{esc(canonical)}"><meta property="og:image" content="{esc(base + "/og-image.png")}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">' if canonical else ''
    structured=''
    if id and id!='__privacy__':
        props={'@context':'https://schema.org','@type':'WebApplication','name':name,'description':desc,'inLanguage':lang,'applicationCategory':'UtilitiesApplication','operatingSystem':'Web browser','offers':{'@type':'Offer','price':'0','priceCurrency':'USD'}}
        if canonical:props['url']=canonical
        structured='<script type="application/ld+json">'+json.dumps(props,ensure_ascii=False).replace('<','\\u003c')+'</script>'
    return f'''<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="{esc(desc)}">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; connect-src 'self'; font-src 'self' blob: data:; object-src 'none'; base-uri 'self'; form-action 'none'">
<title>{esc(name)} | ÖzgürAraçlar</title>
<meta property="og:title" content="{esc(name)} | ÖzgürAraçlar">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:type" content="website">
<meta name="twitter:card" content="summary_large_image">
{canonical_tag}{alternate}{structured}
<link rel="stylesheet" href="{rel}style.css">
<link rel="icon" href="{rel}logo.svg" type="image/svg+xml">
<link rel="alternate icon" href="{rel}favicon.ico">
<link rel="apple-touch-icon" href="{rel}apple-touch-icon.png">
<link rel="manifest" href="{rel}manifest.webmanifest">
<meta name="theme-color" content="#08766a">'''
def page(lang,t=None):
    i=0 if lang=='tr' else 1
    tr=lambda a,b:[a,b][i]
    tid=t['id'] if t else ''
    rel='../../' if t else '../' if lang=='en' else './'
    title=t['name'][i] if t else tr('Ücretsiz dijital araçlar','Free digital tools')
    desc=t['desc'][i] if t else tr('PDF, görsel, metin ve hesaplama araçlarını ücretsiz ve üyelik olmadan kullan.','Free PDF, image, text and calculator tools, without registration.')
    card_html=''.join(f'<article class="tool-card"><a class="tile" href="{rel}{path(lang,x["id"])}"><h3>{esc(x["name"][i])}</h3><p>{esc(x["desc"][i])}</p></a></article>' for x in registry) if not t else ''
    title_hero=tr('İhtiyacın olan araçlar, tamamen ücretsiz.','Everyday tools, completely free.')
    intro=tr('PDF, görsel, metin ve hesaplama işlemlerini dosyalarını yüklemeden yap.','Work with PDFs, images, text and calculations without uploading files.')
    warning=tr('Uygulama başlatılamadıysa ZIP içindeki BASLAT.cmd dosyasıyla yerel sunucuyu aç. Doğrudan file:// açılışı modülleri ve PDF işlemlerini desteklemeyebilir.','If the app does not start, use BASLAT.cmd or the local server described in README. Direct file:// opening may not support modules or PDFs.')
    hero_tag='h2' if t else 'h1'
    tool_tag='h1' if t else 'h2'
    return f'''<!doctype html>
<html lang="{lang}"><head>{metadata(lang,tid,title,desc,rel)}
<script type="module" src="{rel}js/main.js"></script></head>
<body data-tool="{tid}">
<header><div class="header-inner"><a class="brand" id="brand" href="{rel}{path(lang)}"><img src="{rel}logo.svg" alt="">ÖzgürAraçlar</a><nav class="top-actions"><button id="language" class="secondary" type="button">{tr('English','Türkçe')}</button><button class="secondary theme" id="theme" type="button" aria-label="{tr('Temayı değiştir','Switch theme')}">◐</button></nav></div></header>
<main><p class="boot-note">{esc(warning)}</p>
<section id="home" {'hidden' if t else ''}>
  <div class="hero"><div><{hero_tag} data-i18n="title">{title_hero}</{hero_tag}><p data-i18n="intro">{intro}</p><p class="free" data-i18n="free">{tr('Ücretsiz · Reklamsız · Üyeliksiz','Free · No ads · No account')}</p></div>
  <div class="hero-search"><label for="search" data-i18n="search">{tr('Araç ara','Search tools')}</label><div class="search-box"><span aria-hidden="true">⌕</span><input id="search" type="search" placeholder="{tr('PDF, QR, şifre ara…','Search PDF, QR, passwords…')}"></div></div></div>
  <section class="offline-box" aria-label={tr('"Çevrimdışı kullanım"','"Offline use"')}><div><strong data-i18n="offlineTitle">{tr("İnternet olmadan kullan","Use without internet")}</strong><p id="offline-status" role="status" aria-live="polite">{tr("Çevrimdışı durum kontrol ediliyor…","Checking offline status…")}</p><progress id="offline-progress" hidden aria-label="{tr("Çevrimdışı indirme","Offline download")}"></progress></div><button id="offline-download" type="button" class="secondary" disabled>{tr("Tüm araçları çevrimdışı hazırla","Prepare all tools offline")}</button></section>
  <div class="catalog-top"><h2 data-i18n="home">{tr('Tüm araçlar','All tools')}</h2><small id="tool-count">40 / 40</small></div><nav class="categories" id="categories"></nav><div class="grid" id="tools">{card_html}</div>
</section>
<section id="workspace" {'hidden' if not t else ''}>
  <div class="workspace-top"><a id="back" href="{rel}{path(lang)}" data-i18n="home">{tr('Tüm araçlar','All tools')}</a><span aria-hidden="true">/</span><span id="breadcrumb"></span></div>
  <div class="workspace-heading"><span class="tool-icon" id="tool-icon" aria-hidden="true">▤</span><div><{tool_tag} id="tool-title" tabindex="-1">{esc(title)}</{tool_tag}><p id="description">{esc(desc)}</p></div></div>
  <div class="workspace-body"><section class="panel">
    <div id="file-area" hidden><input type="file" id="upload" hidden><button id="drop" class="drop" type="button"><span class="upload-icon" aria-hidden="true">⬆</span><span id="drop-label">{tr('Dosya seç','Choose files')}</span><small data-i18n="limits"></small></button><p class="muted" id="file-summary"></p><div id="file-list" class="file-list"></div></div>
    <div id="warnings"></div><div id="fields" class="form-grid"></div><div id="crop-preview" class="crop-preview" hidden></div>
    <div id="page-editor" hidden><div class="page-editor-head"><strong id="page-count"></strong><button id="undo" type="button" class="secondary" data-i18n="undo"></button></div><p class="muted" id="preview-note" aria-live="polite"></p><div class="page-board" id="page-board"></div></div>
    <div class="row-actions"><button class="primary" id="run" type="button" data-i18n="run">{tr('İşlemi başlat','Run tool')}</button><button class="secondary" id="cancel" type="button" data-i18n="cancel" hidden></button></div>
    <div class="progress-row"><progress id="process-progress" aria-label="{tr('İşlem ilerlemesi','Progress')}" hidden></progress><small id="progress-count"></small></div><p class="status" id="status" role="status" aria-live="polite"></p><div class="output" id="output"></div>
  </section><aside class="panel help-panel"><h2 data-i18n="help">{tr('Nasıl kullanılır?','How to use')}</h2><p id="usage">{tr('Dosyalarını veya metnini gir, seçenekleri ayarla ve işlemi başlat.','Enter your files or text, adjust options and run.')}</p><div class="privacy-point"><span aria-hidden="true">✓</span><span data-i18n="localOnly">{tr('Dosyalar bu tarayıcıda işlenir.','Files are processed in this browser.')}</span></div></aside></div>
</section></main><footer>ÖzgürAraçlar · <a id="privacy" data-i18n="privacy" href="{rel}{lang}/privacy.html">{tr('Gizlilik','Privacy')}</a> · <a href="{rel}LICENSE">MIT</a></footer>
</body></html>'''
def privacy(lang):
    tr=lambda a,b:a if lang=='tr' else b
    text=tr('''<h1>Gizlilik</h1><p>ÖzgürAraçlar dosya ve metin araçları, girdi ve çıktıları tarayıcında işler. Uygulamada dosya yükleme sunucusu, analiz/izleme betiği, reklam veya kullanıcı hesabı yoktur.</p><h2>Yerel veriler</h2><p>Tarayıcı depolamasında tema, favori araçlar ve son kullanılan araç kimlikleri tutulur. Dosya içerikleri, şifreler ve metin sonuçları bu depolamaya yazılmaz. Dosyalar ve sonuçlar geçici olarak sekme belleğinde kalır. PWA önbelleği uygulamanın statik dosyalarını saklar, kullanıcı belgelerini saklamaz. Tarayıcı ayarlarından site verilerini temizleyebilirsin.</p><h2>Bağlantılar ve pano</h2><p>Kopyala düğmesi seçili çıktıyı panoya yazmayı ister. Tüm çalışma kütüphaneleri siteyle birlikte sunulur. Yayın sağlayıcısı normal web erişim kayıtları ve IP adresleri gibi bağlantı verileri işleyebilir.</p><h2>Dosya değişiklikleri</h2><p>PDF araçları elektronik imzaları ve gelişmiş öğeleri korumayabilir. Görsel yeniden kodlama meta verileri kaldırabilir. PDF görselleştirme metin seçimini ve bağlantıları kaybettirir. Orijinal belgelerini sakla.</p>''','''<h1>Privacy</h1><p>ÖzgürAraçlar processes file and text inputs and outputs in your browser. There is no file-upload server, tracking script, advertising or user account in the app.</p><h2>Local data</h2><p>Browser storage holds theme, favorite tools and recent tool identifiers. File contents, passwords and text results are not written to that storage. Files and results remain temporarily in tab memory. The PWA cache stores static application assets, not user documents. Clear site data in browser settings to remove preferences and the cache.</p><h2>Connections and clipboard</h2><p>The Copy button requests writing the selected output to the clipboard. All runtime libraries are served with the site. The hosting provider may process regular web access logs and connection information such as IP addresses.</p><h2>File changes</h2><p>PDF tools may not preserve electronic signatures and advanced elements. Image re-encoding may remove metadata. Rasterization removes selectable text and links. Keep your original documents.</p>''')
    return f'<!doctype html><html lang="{lang}"><head>{metadata(lang,"__privacy__",tr("Gizlilik","Privacy"),tr("Yerel veri işleme ve gizlilik","Local processing and privacy"),"../")}<script type="module" src="../js/privacy.js"></script></head><body><main class="privacy-doc"><a href="../{path(lang)}">← ÖzgürAraçlar</a> · <a href="../{"en" if lang=="tr" else "tr"}/privacy.html">{"English" if lang=="tr" else "Türkçe"}</a><article class="panel">{text}</article></main></body></html>'
for lang in ['tr','en']:
    f=site/path(lang)/'index.html';f.parent.mkdir(parents=True,exist_ok=True);f.write_text(page(lang),encoding='utf8')
    p=site/lang/'privacy.html';p.parent.mkdir(exist_ok=True);p.write_text(privacy(lang),encoding='utf8')
    for t in registry:
        f=site/path(lang,t['id'])/'index.html';f.parent.mkdir(parents=True,exist_ok=True);f.write_text(page(lang,t),encoding='utf8')
# Explicit aliases for the older/root alternative paths, not included in sitemap.
def alias(rel,target,language='tr'):
    href=esc(target)
    canonical=('<link rel="canonical" href="'+esc(base+('/tr/privacy.html' if rel=='privacy.html' else '/'))+'">') if base else ''
    return f'''<!doctype html><html lang="{language}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><meta http-equiv="Content-Security-Policy" content="default-src 'self'; object-src 'none'; base-uri 'self'"><meta http-equiv="refresh" content="0;url={href}">{canonical}<title>ÖzgürAraçlar</title></head><body><p><a href="{href}">ÖzgürAraçlar</a></p></body></html>'''
(site/'tr/index.html').write_text(alias('tr/index.html','../'),encoding='utf8')
(site/'privacy.html').write_text(alias('privacy.html','tr/privacy.html'),encoding='utf8')
# GitHub Pages serves 404.html at the originally requested URL, potentially
# many directories deep. A build-derived path returns to the project, not host root.
not_found_home=(urlparse(base).path.rstrip('/')+'/' if base else '/')
(site/'404.html').write_text(f'''<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><meta http-equiv="Content-Security-Policy" content="default-src 'self'; object-src 'none'; base-uri 'self'"><title>404 | ÖzgürAraçlar</title></head><body><main><h1>Sayfa bulunamadı / Page not found</h1><p>Adresini kontrol et ve ana sayfadan tekrar dene. / Check the address and return home.</p><p><a href="{esc(not_found_home)}">Ana sayfaya dön / Return home</a></p></main></body></html>''',encoding='utf8')
# Do not emit invented public canonical URLs or a sitemap before the host URL is known.
robot='User-agent: *\nAllow: /\n'
if base:
    urls=[base+'/'+path(l,t['id'] if t else None) for l in ['tr','en'] for t in [None,*registry]]+[base+'/'+l+'/privacy.html' for l in ['tr','en']]
    def alternate_entry(u):
        rel=u[len(base)+1:]
        if rel in ('','en/'):target=lambda l:path(l)
        elif rel.endswith('privacy.html'):target=lambda l:l+'/privacy.html'
        else:
            tid=rel.strip('/').split('/')[1]
            target=lambda l:path(l,tid)
        alts=''.join(f'<xhtml:link rel="alternate" hreflang="{l}" href="{esc(base+"/"+target("tr" if l=="x-default" else l))}"/>' for l in ['tr','en','x-default'])
        return f'<url><loc>{esc(u)}</loc>{alts}</url>\n'
    (site/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'+''.join(alternate_entry(u) for u in urls)+'</urlset>\n')
    robot+='Sitemap: '+base+'/sitemap.xml\n'
else:
    (site/'sitemap.xml').unlink(missing_ok=True)
(site/'robots.txt').write_text(robot)
# Only unique physical assets, with directory/index aliases resolved by SW.
files=sorted(p for p in site.rglob('*') if p.is_file() and p.name not in ['sw.js','_headers','.nojekyll'] and 'licenses' not in p.parts and not p.name.startswith('LICENSE') and not p.name.endswith('.map') and not google_verification(p))
core=[p for p in files if 'vendor' not in p.relative_to(site).parts and p.name not in ['og-image.png','sitemap.xml','robots.txt']]
# QR is small and useful even if the full offline pack was not downloaded.
core += [site/'vendor/qrcode.js']
extra=[p for p in files if 'vendor' in p.relative_to(site).parts and p not in core]
template=(root/'scripts/sw-template.js').read_text()
h=hashlib.sha256(template.encode())
for p in sorted(core+extra):h.update(p.relative_to(site).as_posix().encode());h.update(p.read_bytes())
def paths(ps):return json.dumps(['./'+p.relative_to(site).as_posix() for p in sorted(ps)])
core_bytes=sum(p.stat().st_size for p in core)
extra_bytes=sum(p.stat().st_size for p in extra)
sw=template.replace('__VERSION__',json.dumps(h.hexdigest()[:16])).replace('__CORE__',paths(core)).replace('__EXTRA__',paths(extra)).replace('__TOTAL_BYTES__',str(extra_bytes))
(site/'sw.js').write_text(sw)
assert verification_before=={p.relative_to(site):p.read_bytes() for p in site.iterdir() if google_verification(p)},'Google verification file changed during build'
assert all(p.name not in sw for p in verification_before),'Verification file included in offline cache'
print('Generated',2*len(registry),'tool pages; core',len(core),'files',core_bytes,'bytes; optional',len(extra),'files',extra_bytes,'bytes; cache',h.hexdigest()[:16])
