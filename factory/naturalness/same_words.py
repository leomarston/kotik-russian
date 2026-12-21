"""Score real human dialogue that uses ONLY a given word set, to get a fair pass line for that day."""
import sys as _sys, os as _os
_sys.path.insert(0, _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__))) if _os.path.basename(_os.path.dirname(_os.path.abspath(__file__))) in ('naturalness', 'wordlist') else _os.path.dirname(_os.path.abspath(__file__)))
from paths import ROOT, REPO, DATA, DAYS, NAT, WORDS

import sys, json, re, random, numpy as np, pickle
sys.path.insert(0, f'{NAT}'); sys.path.insert(0, f'{ROOT}')
from detector_core import mask, split
from vocab_check import lemmas
vec, clf = pickle.load(open(f'{NAT}/detector.pkl', 'rb'))
E = lambda s: s.replace('ё', 'е')
allowed = set()
for fn in sys.argv[1].split(','): allowed |= {E(w) for w in json.load(open(fn))}
cache = {}
def fits(line):
    ws = re.findall(r'[а-яё]+', line.lower())
    if not ws: return False
    for w in ws:
        if w not in cache: cache[w] = bool(lemmas(w) & allowed)
        if not cache[w]: return False
    return True
hits = []
with open(f'{DATA}/subtitles/subtitles_ru.txt', encoding='utf-8') as fh:
    for l in fh:
        l = l.strip()
        if l and fits(l): hits.append(l[0].upper() + l[1:])
uniq = list(dict.fromkeys(hits)); random.seed(3); random.shuffle(uniq)
print('human subtitle lines that use only these words:', len(hits), 'unique', len(uniq))
print('examples:', uniq[:40])
sc = [float(clf.predict_proba(vec.transform([mask(x) for x in split(uniq[i:i+10])]))[:, 1].mean()) for i in range(0, min(len(uniq), 6000) - 9, 10)]
print('their 10-line chunks: median score', round(float(np.median(sc)), 2), ' 95th percentile', round(float(np.percentile(sc, 95)), 2))
json.dump({'pass_line_same_words': float(np.percentile(sc, 95)), 'median': float(np.median(sc))}, open(sys.argv[2], 'w'))
