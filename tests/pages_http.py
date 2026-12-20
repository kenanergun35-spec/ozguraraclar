"""Local simulation of a GitHub Pages project prefix and custom 404 response.
Local HTTP runs against metadata for the intended production URL; no publishing."""
import json, os, shutil, subprocess, tempfile, threading, functools, sys, tarfile
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from urllib.request import urlopen
from urllib.error import HTTPError
from urllib.parse import urlsplit, urljoin
import xml.etree.ElementTree as ET

ROOT=Path(__file__).resolve().parents[1]
PUBLIC=os.environ.get('PAGES_TEST_BASE','https://kenanergun35-spec.github.io/ozguraraclar').rstrip('/')
PREFIX=urlsplit(PUBLIC).path
assert PREFIX=='/ozguraraclar',PREFIX
with tempfile.TemporaryDirectory() as tmp:
    top=Path(tmp)
    shutil.copytree(ROOT/'site',top/'site')
    shutil.copytree(ROOT/'scripts',top/'scripts',ignore=shutil.ignore_patterns('__pycache__'))
    subprocess.run([sys.executable,str(top/'scripts/build.py')],env={**os.environ,'BASE_URL':PUBLIC},check=True)
    initial_worker=(top/'site/sw.js').read_bytes()
    verification={'googledeadbeef.html':b'google-site-verification: googledeadbeef.html',
                  'google-test-fixture.html':b'google-site-verification: google-test-fixture.html\r\n'}
    for name,body in verification.items():(top/'site'/name).write_bytes(body)
    subprocess.run([sys.executable,str(top/'scripts/build.py')],env={**os.environ,'BASE_URL':PUBLIC},check=True)
    assert all((top/'site'/n).read_bytes()==b for n,b in verification.items())
    assert (top/'site/sw.js').read_bytes()==initial_worker
    release_files={n:(top/'site'/n).read_bytes() for n in ('robots.txt','sitemap.xml',*verification)}
    subprocess.run([sys.executable,str(top/'scripts/build.py')],env={**os.environ,'BASE_URL':PUBLIC},check=True)
    assert release_files=={n:(top/'site'/n).read_bytes() for n in release_files}
    assert all(n not in (top/'site/sw.js').read_text() for n in verification)
    # Emulate the static directory archive used by upload-pages-artifact.
    # Serve extracted publication files, not the source tree.
    with tarfile.open(top/'pages.tar','w') as archive:archive.add(top/'site',arcname='.')
    published=top/'www/ozguraraclar';published.mkdir(parents=True)
    with tarfile.open(top/'pages.tar') as archive:archive.extractall(published,filter='data')
    assert all((published/n).read_bytes()==body for n,body in release_files.items())
    class Handler(SimpleHTTPRequestHandler):
        def log_message(self,*args):pass
        def send_error(self,code,message=None,explain=None):
            if code==404 and urlsplit(self.path).path.startswith(PREFIX+'/'):
                body=(published/'404.html').read_bytes()
                self.send_response(404);self.send_header('Content-Type','text/html; charset=utf-8')
                self.send_header('Content-Length',str(len(body)));self.end_headers()
                self.wfile.write(body)
            else:super().send_error(code,message,explain)
    server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(top/'www')))
    thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
    origin=f'http://127.0.0.1:{server.server_port}'
    try:
        def read(path):
            with urlopen(origin+path,timeout=10) as r:
                assert r.status==200
                return r.read()
        xml=read(PREFIX+'/sitemap.xml')
        urls=[x.text for x in ET.fromstring(xml).findall('{*}url/{*}loc')]
        assert len(urls)==84
        for u in urls:
            assert u.startswith(PUBLIC+'/')
            assert read(urlsplit(u).path)
        assets=['style.css','js/main.js','js/privacy.js','js/config.js','manifest.webmanifest','sw.js','og-image.png','icon-192.png','icon-512.png','icon-maskable.png','robots.txt',*verification]
        for a in assets:assert read(PREFIX+'/'+a)
        assert PUBLIC.encode()+b'/sitemap.xml' in read(PREFIX+'/robots.txt')
        for name,body in verification.items():assert read(PREFIX+'/'+name)==body
        for name,body in release_files.items():assert read(PREFIX+'/'+name)==body
        assert (b'href="'+PUBLIC.encode()+b'/tr/qr/"') in read(PREFIX+'/tr/qr/')
        with urlopen(origin+PREFIX+'/tr/qr') as r:assert urlsplit(r.url).path==PREFIX+'/tr/qr/'
        for bad in ('/does-not-exist','/deep/wrong/path','/en/missing/deeper/'):
            try:urlopen(origin+PREFIX+bad,timeout=10)
            except HTTPError as e:
                assert e.code==404
                assert ('href="'+PREFIX+'/"').encode() in e.read()
                assert read(urljoin(PREFIX+bad,PREFIX+'/'))
            else:raise AssertionError(bad)
        result={'status':'PASS','testOnlyHost':True,'projectSubpath':PREFIX,'http200CanonicalPages':len(urls),'http200KeyAssets':len(assets),'directorySlashRedirect':True,'nestedCustom404Checks':3,'verificationFileServed':True,'verificationFilesByteIdentical':len(verification),'actualTargetMetadata':PUBLIC,'robotsSitemapStableAcrossBuilds':True,'verificationDoesNotChangeWorker':True,'artifactArchiveRoundTrip':True}
        (ROOT/'tests/last-pages-http.json').write_text(json.dumps(result,indent=2))
        print('PASS',result)
    finally:
        server.shutdown();server.server_close();thread.join()
