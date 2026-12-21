import sys as _sys, os as _os
_sys.path.insert(0, _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__))) if _os.path.basename(_os.path.dirname(_os.path.abspath(__file__))) in ('naturalness', 'wordlist') else _os.path.dirname(_os.path.abspath(__file__)))
from paths import ROOT, REPO, DATA, DAYS, NAT, WORDS

import csv, json, re, math, sys
from collections import defaultdict
import pymorphy3, xlrd
csv.field_size_limit(10**8)
m = pymorphy3.MorphAnalyzer()
E = lambda s: s.replace('ё','е')
FIX = {'род':'род','рода':'род','роду':'род','родом':'род','ее':'она','её':'она','черт':'черт','чёрт':'черт','дорогой':'дорогой','вина':'вина','тысячи':'тысяча','тысяч':'тысяча'}
SPFORMS = set(E(l.split()[0]) for l in open(f'{DATA}/ru_50k.txt', encoding='utf-8'))
def key_form(w):
    ps = m.parse(w)
    if w in FIX: return FIX[w]
    if E(w) in FIX: return FIX[E(w)]
    return E(ps[0].normal_form)
RMAP = {'его':'он','их':'они','себе':'себя','со':'с','об':'о','всего':'весь','тысый':'тысяча','дома':'дом','личной':'личный','здравствовать':'здравствуйте'}
def key_lemma(w):
    if w in RMAP: return RMAP[w]
    ps = m.parse(E(w))
    if any(E(p.normal_form) == E(w) for p in ps): return E(w)
    return E(ps[0].normal_form)
CY = re.compile(r'^[а-яё]+(-[а-яё]+)?$')
# 1. Russian National Corpus (robust frequencies, Sharoff)
from collections import Counter
rnc = defaultdict(float); rpos = defaultdict(set); disp = {}; pfreq = {}
TOT = 0
for line in open(f'{DATA}/sharoff/rnc-orig.out.lpos-clean2-biwt.tsv', encoding='utf-8'):
    f = line.rstrip('\n').split('\t')
    lp, robust = f[0], float(f[2]); TOT += robust
    if '_' not in lp: continue
    w, p = lp.rsplit('_', 1)
    w = w.lower()
    if not CY.match(w): continue
    k = key_form(E(w)) if E(w) in SPFORMS else key_lemma(w)
    rnc[k] += robust; rpos[k].add(p); pfreq[(k,p)] = pfreq.get((k,p),0)+robust; disp.setdefault(k, Counter())[w] += robust
rnc_ipm = {w: c / TOT * 1e6 for w, c in rnc.items()}
# 2. Spoken Russian (OpenSubtitles 2018 list, lemmatized)
sp = defaultdict(int); STOT = 0
for line in open(f'{DATA}/ru_50k.txt', encoding='utf-8'):
    w, c = line.split(); c = int(c); STOT += c
    if not CY.match(w): continue
    sp[key_form(w)] += c
sp_ipm = {w: c / STOT * 1e6 for w, c in sp.items()}
# 3. exclusions
def bad(w):
    ps = m.parse(w)
    if len(w) == 1 and w not in 'ивскуоая': return 'letter'
    g = set(ps[0].tag.grammemes)
    if {'Name','Surn','Patr','Geox','Orgn','Trad'} & g and not any(p.tag.POS in ('NOUN','ADJF','VERB','INFN','ADVB','PRED','PREP','CONJ','PRCL','NPRO') and not ({'Name','Surn','Patr','Geox','Orgn','Trad'} & set(p.tag.grammemes)) for p in ps[:2]): return 'proper name'
    if 'Abbr' in g and len(w) <= 3: return 'abbreviation'
    if 'Obsc' in g: return 'obscene'
    return None
score = {}
for w in set(rnc_ipm) & set(sp_ipm):
    if bad(w): continue
    score[w] = math.sqrt(rnc_ipm[w] * sp_ipm[w])
import statistics
spr = sorted((w for w in sp_ipm if not bad(w)), key=sp_ipm.get, reverse=True)
ratio = statistics.median(score[w]/sp_ipm[w] for w in spr[:3000] if w in score)
SP_ONLY_OK = {'жаль','понятно','известно','более','кофе','слушайте'}
added = []
for w in spr[:3000]:
    if w in score or w in rnc_ipm: continue
    if '-' in w or w in SP_ONLY_OK:
        score[w] = sp_ipm[w] * ratio; added.append(w)
print('ratio', round(ratio,3), 'spoken-only added:', added)
ranked = sorted(score, key=score.get, reverse=True)
rnc_rank = {w: i+1 for i, w in enumerate(sorted((w for w in rnc_ipm if not bad(w)), key=rnc_ipm.get, reverse=True)[:20000])}
sp_rank = {w: i+1 for i, w in enumerate(sorted((w for w in sp_ipm if not bad(w)), key=sp_ipm.get, reverse=True)[:20000])}
json.dump({'ranked': ranked[:3000], 'score': {w: score[w] for w in ranked[:3000]}, 'rnc_rank': {w: rnc_rank.get(w) for w in ranked[:3000]}, 'sp_rank': {w: sp_rank.get(w) for w in ranked[:3000]}, 'rpos': {w: sorted(rpos[w], key=lambda p: -pfreq.get((w,p),0)) for w in ranked[:3000]}, 'disp': {w: (disp[w].most_common(1)[0][0] if w in disp else w) for w in ranked[:3000]}, 'sponly': added}, open(f'{WORDS}/ranked.json','w'), ensure_ascii=False)
print(ranked[:60]); print(ranked[300:340]); print(ranked[960:1000])
# alignment report
rt = sorted((w for w in rnc_ipm if not bad(w)), key=rnc_ipm.get, reverse=True)[:1500]
st = sorted((w for w in sp_ipm if not bad(w)), key=sp_ipm.get, reverse=True)[:1500]
print('RNC top-1500 missing from spoken:', [w for w in rt if w not in sp_ipm])
print('Spoken top-1500 missing from RNC:', [w for w in st if w not in rnc_ipm])
