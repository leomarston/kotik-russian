"""Look at the finished app on a phone-size screen. python3 tools/watch.py SITE OUTDIR steps...   step = seconds to wait | next | tap:SELECTOR | js:CODE | shot:NAME | size:WxH"""
import sys, os, threading, http.server, functools, time
from playwright.sync_api import sync_playwright
site, out, steps = sys.argv[1], sys.argv[2], sys.argv[3:]; os.makedirs(out, exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=site)); threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--disable-background-networking', '--disable-component-update', '--no-first-run'], executable_path=os.environ.get('CHROME') or None)
    c = b.new_context(viewport={'width': 390, 'height': 780}, device_scale_factor=2, is_mobile=True, has_touch=True, service_workers='block'); g = c.new_page()
    g.on('console', lambda m: m.type in ('error', 'warning') and print('CONSOLE', m.text[:300])); g.on('pageerror', lambda e: print('ERROR', str(e)[:400])); g.on('requestfailed', lambda r: print('FAILED', r.url[-80:]))
    g.goto(f'http://127.0.0.1:{srv.server_port}/' + os.environ.get('HASH', '')); g.wait_for_timeout(1200)
    for s in steps:
        if s == 'next': g.evaluate('APP.go(1)'); g.wait_for_timeout(900)
        elif s.startswith('tap:'): g.locator(s[4:]).first.click(timeout=4000)
        elif s.startswith('js:'): print('js', g.evaluate(s[3:]))
        elif s.startswith('shot:'): g.screenshot(path=f'{out}/{s[5:]}.png')
        elif s.startswith('size:'): w, h = s[5:].split('x'); g.set_viewport_size({'width': int(w), 'height': int(h)}); g.wait_for_timeout(300)
        else: g.wait_for_timeout(int(float(s) * 1000))
    b.close()
