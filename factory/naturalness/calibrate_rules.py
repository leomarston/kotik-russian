import json, random, re, statistics, sys, numpy as np
from detector_core import split
from load import tatoeba, taiga_social, app_sents, subtitles
from collections import defaultdict
random.seed(11)
W = lambda s: re.findall(r'[а-яё]+', s.lower())
def stats(lines):
    s = split(lines); n = max(len(s), 1); L = [len(W(x)) for x in s]
    return {'ending with !': sum(x.endswith('!') for x in s)/n, 'with ?!': sum('?!' in x or '!?' in x for x in s)/n,
            'quotes in narration': sum('"' in x for x in s)/n, 'starting А/Но/И': sum((W(x) or [''])[0] in ('а','но','и') for x in s)/n,
            'length spread': statistics.pstdev(L) if len(L) > 1 else 0}
ok = lambda x: 2 <= len(x.split()) <= 20
hum = [x for x in taiga_social() + tatoeba(20000) + subtitles(30000) if ok(x)]; random.shuffle(hum)
hchunks = [stats(hum[i:i+12]) for i in range(0, 12*1500, 12)]
lim = {k: float(np.percentile([c[k] for c in hchunks], 97)) for k in hchunks[0] if k != 'length spread'}
lim['length spread (min)'] = float(np.percentile([c['length spread'] for c in hchunks], 3))
st = defaultdict(list)
for e, t in app_sents(): st[e].append(t)
astats = [stats(v) for v in st.values()]
def flags(c): return [k for k in lim if (k == 'length spread (min)' and c['length spread'] < lim[k]) or (k != 'length spread (min)' and c[k] > lim[k])]
print('limits (97% of human 12-line chunks stay inside):', {k: round(v, 3) for k, v in lim.items()})
print('human chunks flagged by any rule:', round(np.mean([bool(flags(c)) for c in hchunks]), 3))
print('app stories flagged by any rule:', round(np.mean([bool(flags(c)) for c in astats]), 3))
json.dump(lim, open('rule_limits.json', 'w'), ensure_ascii=False)
