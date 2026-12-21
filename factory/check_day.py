"""python3 check_day.py N  -> checks every scene of day N: allowed words, naturalness, and that each new word appears 2+ times."""
import sys as _sys, os as _os
_sys.path.insert(0, _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__))) if _os.path.basename(_os.path.dirname(_os.path.abspath(__file__))) in ('naturalness', 'wordlist') else _os.path.dirname(_os.path.abspath(__file__)))
from paths import ROOT, REPO, DATA, DAYS, NAT, WORDS

import sys, json, re, glob
from collections import Counter
sys.path.insert(0, f'{ROOT}'); sys.path.insert(0, f'{NAT}')
from vocab_check import check as vcheck, lemmas, keys
from check import check as _ncheck
import os
FAIR = json.load(open(f'{DAYS}/day{int(sys.argv[1]):02d}_calibration.json'))['pass_line_same_words']
def ncheck(lines):
    r = _ncheck(lines)
    r['problems'] = [p for p in r['problems'] if not p.startswith('overall style')]
    if r['robot_score'] > FAIR: r['problems'].append(f"style score {r['robot_score']:.2f} above the line for these words ({FAIR:.2f})")
    r['passes'] = not r['problems']; return r
N = int(sys.argv[1]); E = lambda s: s.replace('ё', 'е')
allowed = []
for i in range(1, N + 1): allowed += json.load(open(f'{DAYS}/day{i:02d}_words.json'))
new = json.load(open(f'{DAYS}/day{N:02d}_words.json')); NK = {w: keys(w) for w in new}
def ru_lines(f):
    out = []
    for l in open(f, encoding='utf-8').read().splitlines():
        if not l.strip(): continue
        ru = l.split('\t')[0]
        out.append(ru.split(':', 1)[1].strip() if ':' in ru else ru)
    return out
cnt = Counter(); allr = []; ok = True
for f in sorted(glob.glob(f'{DAYS}/day{N:02d}/*.txt')):
    raw = [l for l in open(f, encoding='utf-8').read().splitlines() if l.strip()]
    if any('\t' not in l for l in raw): print('  MISSING TRANSLATION', f); ok = False
    bad = vcheck(raw, allowed); r = ru_lines(f); allr += r; n = ncheck(r)
    for line in r:
        for w in re.findall(r'[а-яё]+(?:-[а-яё]+)?', line.lower()):
            Ls = lemmas(w)
            for nw, k in NK.items():
                if Ls & k: cnt[nw] += 1
    status = 'OK ' if (not bad and n['passes']) else 'FIX'
    if status == 'FIX': ok = False
    print(f"{status} {f.split('/')[-1]:32s} score {n['robot_score']:.2f}  {bad if bad else ''} {n['problems'] if n['problems'] else ''} {n['warnings'] if n['warnings'] else ''}")
whole = ncheck(allr)
print('whole day score', whole['robot_score'], whole['problems'])
low = [w for w in new if cnt[w] < 2]
print('new words used <2 times:', low)
print('ALL GOOD' if ok and not low and whole['passes'] else 'NOT DONE')
# batch check: line openers compared with real dialogue, over every day written so far
HO = json.load(open(f'{NAT}/human_openers.json'))
op = Counter(); tot = 0
for f in glob.glob(f'{DAYS}/day0*/*.txt'):
    for line in ru_lines(f):
        w = re.findall(r'[а-яё]+', line.lower())
        if w: op[w[0]] += 1; tot += 1
from vocab_check import NAMES
over = [(w, f'{c/tot:.1%}', f'{HO.get(w, 0.001):.1%}') for w, c in op.items() if w not in NAMES and c >= 5 and c/tot > 3 * HO.get(w, 0.001)]
print('line openers far above real dialogue (word, ours, real):', over or 'none')
