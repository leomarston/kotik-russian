"""Puts one language's site together. python3 tools/pack.py L SITE   (SITE/course/dNN.json and SITE/course/a come from render.py)"""
import sys, os, re, json, shutil, base64, subprocess, glob, hashlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from vocab import *; import owner
L, OUT = sys.argv[1], sys.argv[2].rstrip('/'); PK = load(L, 'pack.json'); CA = load(L, 'cast.json')['cast']; PL = plan(L); WD = words(L); co = f'{OUT}/course'; os.makedirs(co, exist_ok=True)
A_ = f'{R}/app'
COL = dict(lucia='#F2B632', mateo='#7FCBB9', carmen='#C79BE0', paco='#F2A08C', ines='#FF8C73', boris='#F2A04E', dima='#8FB7E8', ded='#B9C7D6', prodavets='#D3E566', giulia='#86C7C0', marco='#F58270', rosa='#CFA0D8', enzo='#9CC58A', pietro='#D3E566', gosha='#7ED07A', ryba='#FFB347', anya='#F49DB6', misha='#D0A679', baba='#CFA0D8', sharik='#D9B38C', mama='#F2A08C', papa='#8FB7E8', vrach='#BDE3DB', mysh='#C3CFDC')
for d in ('fonts', 'engine'): os.makedirs(f'{OUT}/{d}', exist_ok=True)
for f in glob.glob(f'{A_}/fonts/*'): shutil.copy(f, f'{OUT}/fonts/')
for f in ('fonts.css', 'scroll.css', 'scroll.js', 'index.html', 'sw.js'): shutil.copy(f'{A_}/{f}', f'{OUT}/{f}')
E = f'{A_}/engine/'
for f in ('lib', 'props-food', 'props-home', 'props-world', 'actors-animals', 'actors-people', 'sets-indoor', 'sets-outdoor', 'toon'): shutil.copy(f'{E}{f}.js', f'{OUT}/engine/toon-{f}.js' if f == 'lib' else f'{OUT}/engine/{f}.js')
def join(dst, *src): open(f'{OUT}/engine/{dst}.js', 'w', encoding='utf-8').write('\n'.join(open(f'{E}{s}.js', encoding='utf-8').read() for s in src if os.path.exists(f'{E}{s}.js')))
join('props-more', 'props-more', 'props-people', 'props-nature', 'props-places', 'props-thingsa', 'props-thingsb', 'props-foodanimals', 'props-ideasa', 'props-ideasb', f'props-{L}'); join('actors-local', f'actors-{L}'); join('sets-local', f'sets-{L}'); join('sets-more', 'sets-more')
occ = {}; ready = set(); size = 0
for d in PL['days']:
    f = f'{co}/d{d["n"]:02d}.json'
    if not os.path.exists(f): continue
    D = json.load(open(f)); ready.add(d['n'])
    for b in D['blocks']:   # what each written word is; the day's titles and meanings as they are now in the word list
        for ls in [w['lines'] + w['more'] for w in b['words']] + ([b['ep']['lines'] + [b['ep']['ask']['q']]] if b['ep'] else []) + [x['lines'] for x in b.get('extra') or []]:
            for l in ls: l['i'] = owner.ids(L, l['t'])
        for w in b['words']: q = WD[w['id']]; w.update(en=q['en'], note=q['note'], pos=q['pos'], pic=q['pic'])
    json.dump(D, open(f, 'w'), ensure_ascii=False, separators=(',', ':'))
    for bi, b in enumerate(D['blocks']):
        for k, ls in [('w:' + w['id'], w['lines'] + w['more']) for w in b['words']] + ([(f'e:{bi}', b['ep']['lines'])] if b['ep'] else []) + [(f'x:{bi}:{q}', x['lines']) for q, x in enumerate(b.get('extra') or [])]:
            for j, l in enumerate(ls):
                n = len(l['w'])
                if not 2 <= n <= 10: continue
                for x in {y for z in l['i'] if z for y in z.split('+')}:
                    if WD.get(x) and x != k[2:]: occ.setdefault(x, []).append([d['n'], k, j])
for x, v in occ.items():
    if len(v) > 14: s = len(v) / 14; occ[x] = [v[int(i * s)] for i in range(14)]   # spread over the whole course
json.dump(occ, open(f'{co}/occ.json', 'w'), ensure_ascii=False, separators=(',', ':'))
for a in glob.glob(f'{co}/a/**/*.mp3', recursive=True): size += os.path.getsize(a)
mk = __import__('ru_stress').mark if L == 'ru' else (lambda s: s)
sil = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=32000:cl=mono', '-t', '.2', '-b:a', '48k', '-write_xing', '0', '-f', 'mp3', '-'], capture_output=True).stdout
P = {k: v for k, v in PK.items() if k not in ('cover', 'icon')}; P.update(lang=L, total=len(WD), silence=base64.b64encode(sil).decode(), cover={'ev': __import__('stage').build(L, PK['cover'], lambda k, x: 1)[0], 'lines': []},
  cast={a: {'n': mk(c['name']) if L == 'ru' else c['name'], 'c': c.get('color') or COL.get(a, '#8299B8')} for a, c in CA.items()},
  days=[{'n': d['n'], 't': mk(d['title']['t']), 'en': d['title']['en'], 'ready': d['n'] in ready, 'words': [[i, mk(WD[i]['show']), WD[i]['en'], WD[i]['pos'], WD[i]['pic'], WD[i]['note']] for b in d['blocks'] for i in b['words']]} for d in PL['days']])
h = hashlib.sha1(json.dumps(P, ensure_ascii=False, sort_keys=True).encode())
for f in sorted(glob.glob(f'{co}/d??.json') + glob.glob(f'{OUT}/engine/*.js') + [f'{OUT}/scroll.js', f'{OUT}/scroll.css']): h.update(open(f, 'rb').read())
P['v'] = v = h.hexdigest()[:8]
open(f'{co}/pack.js', 'w', encoding='utf-8').write('window.PACK=' + json.dumps(P, ensure_ascii=False, separators=(',', ':')) + ';\n')
s = open(f'{OUT}/index.html', encoding='utf-8').read().replace('engine/lib.js', 'engine/toon-lib.js').replace('?v=1', '?v=' + v).replace('<title>Scroll</title>', f'<title>{PK["title"]}</title>').replace('<html lang="en">', '<html lang="en">'); open(f'{OUT}/index.html', 'w', encoding='utf-8').write(s)
s = open(f'{OUT}/sw.js').read().replace('VERSION', v); open(f'{OUT}/sw.js', 'w').write(s)
json.dump({'name': PK['title'], 'short_name': PK['name'], 'start_url': './', 'display': 'standalone', 'background_color': PK['colors']['panel2'], 'theme_color': PK['colors']['panel2'], 'icons': [{'src': 'course/icon-192.png', 'sizes': '192x192', 'type': 'image/png', 'purpose': 'any'}, {'src': 'course/icon-512.png', 'sizes': '512x512', 'type': 'image/png'}]}, open(f'{OUT}/scroll.webmanifest', 'w'), ensure_ascii=False)
from PIL import Image
im = Image.open(f'{R}/content/{L}/icon.png').convert('RGB')
for z in (32, 180, 192, 512): im.resize((z, z), Image.LANCZOS).save(f'{co}/icon-{z}.png')
print(f'{L}: {len(ready)} days ready, audio {size/1e6:.0f} MB, version {v}')
