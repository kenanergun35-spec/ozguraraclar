"""Local-only server for preview. No upload endpoint, no internet dependency."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from functools import partial
import webbrowser,os,sys
class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Referrer-Policy','no-referrer')
        self.send_header('X-Frame-Options','DENY')
        super().end_headers()
    extensions_map={**SimpleHTTPRequestHandler.extensions_map,'.mjs':'text/javascript','.js':'text/javascript','.wasm':'application/wasm','.webmanifest':'application/manifest+json'}
    def list_directory(self,path):
        self.send_error(404);return None
if __name__=='__main__':
    site=Path(__file__).resolve().parents[1]/'site'
    try:
        port=int(os.environ.get('OZGUR_PORT','8765'))
        if not 1024<=port<=65535:raise ValueError('port')
        server=ThreadingHTTPServer(('127.0.0.1',port),partial(Handler,directory=str(site)))
    except (ValueError,OSError):
        print('Yerel port kullanilamiyor. Diger sunucuyu kapat veya OZGUR_PORT ayarla.',file=sys.stderr)
        sys.exit(1)
    with server:
        url=f'http://127.0.0.1:{server.server_port}/'
        print('ÖzgürAraçlar:',url,flush=True)
        print('Kapatmak için Ctrl+C tuşla.',flush=True)
        if '--no-open' not in sys.argv:webbrowser.open(url)
        try:server.serve_forever()
        except KeyboardInterrupt:pass
