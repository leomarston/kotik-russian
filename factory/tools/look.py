"""Draw a contact sheet of engine art:  python3 tools/look.py actors lucia,mateo out.png | sets plaza,patio out.png [day,night] [who,who] | props jamon,paella out.png"""
import sys, asyncio, json, os, http.server, threading, functools, socketserver
from playwright.async_api import async_playwright
APP = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'app')
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def serve():
    s = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(H, directory=APP)); s.daemon_threads = True
    threading.Thread(target=s.serve_forever, daemon=True).start(); return s.server_address[1]
async def main():
    kind, names, out = sys.argv[1], sys.argv[2].split(','), sys.argv[3]; o = {}
    if kind == 'sets': o['times'] = (sys.argv[4] if len(sys.argv) > 4 else 'day').split(','); o['who'] = sys.argv[5].split(',') if len(sys.argv) > 5 else None
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg = await b.new_page()
        pg.on('console', lambda m: print('console', m.type, m.text) if m.type == 'error' and '404' not in m.text else None); pg.on('pageerror', lambda e: print('ERROR', e))
        await pg.goto(f'http://127.0.0.1:{serve()}/look.html'); await pg.wait_for_function('window.ready===1', timeout=20000)
        w, h = await pg.evaluate('([k,n,o])=>sheet(k,n,o)', [kind, names, o]); await pg.set_viewport_size({'width': int(w), 'height': int(h)}); await pg.locator('#c').screenshot(path=out); print('saved', out, w, h); await b.close()
asyncio.run(main())
