"""Copies the workshop for one language into its repo. python3 tools/sync.py L REPO   (site files are built there by pack.py)"""
import sys, os, gzip, json, shutil, glob, re
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); L, T = sys.argv[1], sys.argv[2]; F = f'{T}/factory'
shutil.rmtree(F, ignore_errors=True); os.makedirs(F + '/data')
for d in ('tools', 'app'): shutil.copytree(f'{R}/{d}', f'{F}/{d}', ignore=shutil.ignore_patterns('__pycache__', 'look.html' if False else '*.pyc', '*.tmp'))
shutil.copytree(f'{R}/content/{L}', f'{F}/content/{L}')
for f in ('SPEC.md', 'ART.md'): shutil.copy(f'{R}/{f}', F)
for f in ('inventory.json', 'voices.json'): shutil.copy(f'{R}/data/{f}', f'{F}/data/')
def gz(src, dst):
    with open(dst, 'wb') as o, gzip.GzipFile('', 'wb', 9, o, mtime=0) as g: g.write(src if isinstance(src, bytes) else open(src, 'rb').read())
if L == 'ru':   # only the forms that the course uses
    txt = ' '.join(open(f, encoding='utf-8').read() for f in glob.glob(f'{R}/content/ru/*.json')).lower().replace('\u0301', '').replace('ё', 'е'); used = set(re.findall('[а-я]+', txt)); d = json.load(open(f'{R}/data/ru_stress.json')); gz(json.dumps({k: v for k, v in d.items() if k in used}, ensure_ascii=False).encode(), f'{F}/data/ru_stress.json.gz')
else: gz(f'{R}/data/lem_{L}.txt', f'{F}/data/lem_{L}.txt.gz')
os.makedirs(f'{T}/.github/workflows', exist_ok=True); shutil.copy(f'{R}/voices.yml', f'{T}/.github/workflows/voices.yml'); s = open(f'{T}/.github/workflows/voices.yml').read().replace('__L__', L); open(f'{T}/.github/workflows/voices.yml', 'w').write(s)
open(f'{T}/.nojekyll', 'w').close(); shutil.copy(f'{R}/readme/{L}.md', f'{T}/README.md')
