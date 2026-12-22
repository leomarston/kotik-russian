"""Which course words are inside each written word of a line (for highlighting and for tap-to-see-the-meaning)."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from vocab import *
_own = {}; _memo = {}
def own(L):
    if L not in _own:
        o = {}
        for i in words(L):
            if ' ' not in i: o[key(i)] = i
        for i in words(L):
            for q in keys_of(L, i):
                if ' ' not in i: o.setdefault(q, i)
        _own[L] = o
    return _own[L]
ART = {'es': ({'la', 'los', 'las'}, 'el', 'lo'), 'it': ({'la', 'le', 'lo', 'gli', 'i', "l'"}, 'il', 'lo'), 'ru': (set(), '', '')}
def _tok(L, t):
    if (L, t) not in _memo:
        o = own(L); _memo[L, t] = next((o[q] for q in [key(t)] + [key(x) for x in lemmas(L, t)] if q in o), None)
    return _memo[L, t]
PL = {i: None for i in ()}
def ids(L, text):
    W = text.split(); T = [tokens(L, w) for w in W]; flat = [(i, t) for i, ts in enumerate(T) for t in ts]; out = [[] for _ in W]; art, a_, p_ = ART[L]; WD = words(L)
    phr = [(w, tokens(L, w)) for w in WD if ' ' in w]; low = [t for _, t in flat]; taken = {}
    for w, ts in phr:   # por favor, buenos días …
        for k in range(len(low) - len(ts) + 1):
            if low[k:k + len(ts)] == ts:
                for j in range(k, k + len(ts)): taken[j] = w
    for k, (i, t) in enumerate(flat):
        if k in taken: h = taken[k]
        elif t in art:
            nx = _tok(L, flat[k + 1][1]) if k + 1 < len(flat) else None; pr = nx is None and k + 1 >= len(flat) or (nx in WD and WD[nx]['pos'] == 'verb' and (L != 'it' or not flat[k + 1][1].endswith(('zione',))))
            h = ('gli' if t in ('gli', 'le') and 'gli' in WD and pr and L == 'it' else p_ if p_ in WD else None) if pr else a_
        else: h = _tok(L, t)
        if h and h not in out[i]: out[i].append(h)
    return ['+'.join(x) or 0 for x in out]
if __name__ == '__main__': print(list(zip(sys.argv[2].split(), ids(sys.argv[1], sys.argv[2]))))
