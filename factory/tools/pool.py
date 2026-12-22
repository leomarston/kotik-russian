"""python3 tools/pool.py L DAY [word …]  -> sentences written by people (Tatoeba) that use only words known by the end of DAY and contain the word"""
import sys, os, random, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from vocab import *
import pickle
def rows(L):
    c = f'{R}/data/pool_{L}.pkl'
    if os.path.exists(c): return pickle.load(open(c, 'rb'))
    out = [];
    for l in open(f'{R}/data/human_{L}.tsv', encoding='utf-8'):
        t, en = l.rstrip('\n').split('\t')
        if not 1 < len(tokens(L, t)) < 9: continue
        out.append((t, en, tuple(frozenset({key(k)} | {key(x) for x in lemmas(L, k)}) for k in tokens(L, t))))
    seen = {}; out = [(t, en, tuple(seen.setdefault(z, z) for z in q)) for t, en, q in out[:170000]]; pickle.dump(out, open(c, 'wb')); return out
if __name__ == '__main__':
    L, D = sys.argv[1], int(sys.argv[2]); ask = sys.argv[3:]
    pl = next(d for d in plan(L)['days'] if d['n'] == D); ask = ask or [w for b in pl['blocks'] for w in b['words']]
    k = known(L, D) | free(L); fit = [r for r in rows(L) if all(s & k for s in r[2])]
    n = 14 if len(ask) < 6 else 7
    for w in ask:
        ks = keys_of(L, w); m = [r for r in fit if (any(s & ks for s in r[2]) if ' ' not in w else has(L, r[0], w))]
        random.Random(w).shuffle(m); m.sort(key=lambda r: abs(len(r[2]) - (4 if D < 5 else 6)) // 2)
        print(f'== {w}  ({len(m)} fit)'); [print('  ' + r[0] + '  |  ' + r[1]) for r in m[:n]]
