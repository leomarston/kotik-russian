"""App icon: a character's face. python3 tools/icon.py L ACTOR MOOD COLOUR"""
import sys, json, asyncio, http.server, threading, functools, socketserver, base64, os
from playwright.async_api import async_playwright
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); L, A, M, C1 = sys.argv[1:5]
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
    def do_GET(s):
        if s.path.startswith('/preview.html'):
            h = open(f'{R}/app/preview.html').read().replace('/*PACK*/', 'window.PACK=' + json.dumps({'lang': L, 'signs': {}})).encode(); s.send_response(200); s.send_header('Content-Type', 'text/html; charset=utf-8'); s.end_headers(); s.wfile.write(h)
        else: super().do_GET()
async def main():
    srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(H, directory=f'{R}/app')); srv.daemon_threads = True; threading.Thread(target=srv.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-background-networking', '--no-first-run']); g = await b.new_page(); g.on('pageerror', lambda e: print('ERROR', e))
        await g.goto(f'http://127.0.0.1:{srv.server_address[1]}/preview.html'); await g.wait_for_function('window.ready===1')
        u = await g.evaluate('''([a,m,c])=>{const v=document.createElement('canvas');v.width=v.height=512;const x=v.getContext('2d');x.fillStyle=c;x.fillRect(0,0,512,512);x.save();x.translate(256,330);x.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<10;i++){x.rotate(Math.PI/5);x.beginPath();x.moveTo(0,0);x.arc(0,0,600,0,Math.PI/10);x.fill()}x.restore();TOON.face(x,a,m);return v.toDataURL('image/png')}''', [A, M, C1]); open(f'{R}/content/{L}/icon.png', 'wb').write(base64.b64decode(u.split(',')[1])); await b.close()
asyncio.run(main())
