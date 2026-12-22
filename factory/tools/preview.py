"""Stills of a written day in the real engine: python3 tools/preview.py L DAY w01-w10,e2 OUT.png   (w01…w40 word clips, e1…e8 episodes; one frame per line and beat)"""
import sys, os, json, asyncio, http.server, threading, functools, socketserver, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from vocab import *; import stage
from playwright.async_api import async_playwright
L, N, want, out = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]; D = load(L, f'day{N:02d}.json'); P = load(L, 'pack.json'); W = [w for b in D['blocks'] for w in b['words']]
names = []
for x in want.split(','):
    m = re.fullmatch(r'([we])(\d+)-[we]?(\d+)', x); names += [f'{m[1]}{i}' for i in range(int(m[2]), int(m[3]) + 1)] if m else [x]
def sc(n):
    wc = n[0] == 'w'; k = int(n[1:]); s = W[k - 1]['clip'] if wc else D['blocks'][k - 1]['ep']; ev, sp, T = stage.build(L, s, lambda i, x: (.35 + .075 * len(x['t'])) * 1.1, word_clip=wc); ls = [x for x in s['say'] if 't' in x]
    ts = sorted([(a + b) / 2 for a, b in sp] + [a - .12 for a, b in sp if a > 1.1] + [T - .15]); o = []
    for t in ts:
        if not o or t - o[-1] > .35: o.append(t)
    return {'name': n + (' ' + W[k - 1]['id'] if wc else ''), 'ev': [e for e in ev if e['a'] != 'sfx'], 'lines': [{'who': x['who'], 't': x['t'], 's': a, 'e': b, 'm': '5' * int((b - a) * 20 + 2) * 3} for x, (a, b) in zip(ls, sp)], 'dur': T, 'times': o}
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
    def do_GET(s):
        if s.path.startswith('/preview.html'):
            h = open(f'{R}/app/preview.html', encoding='utf-8').read().replace('/*PACK*/', 'window.PACK=' + json.dumps({'lang': L, 'signs': P.get('signs', {}), 'sets': P.get('sets', {}), 'props': P.get('props', {}), 'doors': P.get('doors'), 'catdoor': P.get('catdoor')}, ensure_ascii=False)).encode(); s.send_response(200); s.send_header('Content-Type', 'text/html; charset=utf-8'); s.end_headers(); s.wfile.write(h)
        else: super().do_GET()
async def main():
    S = [sc(n) for n in names]; srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(H, directory=f'{R}/app')); srv.daemon_threads = True; threading.Thread(target=srv.serve_forever, daemon=True).start()
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--disable-background-networking', '--disable-component-update', '--disable-sync', '--no-first-run']); g = await b.new_page()
        g.on('console', lambda m: print(m.type, m.text[:200]) if m.type in ('error', 'warning') and '404' not in m.text and 'readback' not in m.text else None); g.on('pageerror', lambda e: print('ERROR', e))
        await g.goto(f'http://127.0.0.1:{srv.server_address[1]}/preview.html'); await g.wait_for_function('window.ready===1', timeout=30000)
        w, h = await g.evaluate('([a,c])=>sheet(a,c)', [S, 6]); await g.set_viewport_size({'width': int(w), 'height': int(h)}); await g.locator('#c').screenshot(path=out); await b.close(); print('saved', out, int(w), int(h))
asyncio.run(main())
