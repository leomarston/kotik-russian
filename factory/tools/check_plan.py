import sys, re, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from vocab import *
L = sys.argv[1]; bad = []; inv = json.load(open(R + '/data/inventory.json'))
W = load(L, 'words.json'); ids = [w['id'] for w in W]
if len(W) != 1000 or len(set(ids)) != 1000: bad.append(f'words.json has {len(W)} rows, {len(set(ids))} unique ids; need exactly 1000')
props = set(inv['props']); POS = 'noun verb adj adv pron prep conj num intj part phrase'.split()
for w in W:
    for k in ('id', 'show', 'en', 'note', 'pos', 'rank', 'forms', 'pic', 'draw'):
        if k not in w: bad.append(f"{w.get('id')}: missing {k}")
    if len(w['en']) > 26: bad.append(f"{w['id']}: en too long ({len(w['en'])}): {w['en']}")
    if len(w['note']) > 60: bad.append(f"{w['id']}: note too long ({len(w['note'])})")
    if w['pos'] not in POS: bad.append(f"{w['id']}: pos {w['pos']}")
    if w['pic'] and w['pic'] not in props: bad.append(f"{w['id']}: no prop called {w['pic']}")
    if L == 'ru':
        for t in re.findall(r"[А-Яа-яЁё\u0301]+", w['show']):
            if len(re.findall('[аеёиоуыэюя]', t.lower())) > 1 and A not in t and 'ё' not in t.lower(): bad.append(f"{w['id']}: no stress mark in {w['show']}")
try:
    P = load(L, 'plan.json'); C = load(L, 'cast.json'); actors = set(inv['actors']) | set(inv.get('new_actors_' + L, {})); sets = set(inv['sets']) | set(inv['new_sets'])
    seen = {}
    if [d['n'] for d in P['days']] != list(range(1, 31)): bad.append('plan must have days 1..30 in order')
    for a, c in C['cast'].items():
        if a not in actors: bad.append(f'cast: no actor {a}')
        if not 0 <= c['voice'] <= 9: bad.append(f'cast {a}: voice')
    for d in P['days']:
        if len(d['blocks']) != 8: bad.append(f"day {d['n']}: {len(d['blocks'])} blocks, need 8")
        ens = {}
        for i, b in enumerate(d['blocks']):
            n = 5 if d['n'] <= 25 else 0
            if len(b['words']) != n: bad.append(f"day {d['n']} block {i+1}: {len(b['words'])} words, need {n}")
            for w in b['words']:
                if w not in set(ids): bad.append(f"day {d['n']} block {i+1}: {w} is not in words.json"); continue
                if w in seen: bad.append(f"{w} is taught twice: day {seen[w]} and {d['n']}")
                seen[w] = d['n']; e = words(L)[w]['en']
                if e in ens: bad.append(f"day {d['n']}: {w} and {ens[e]} have the same en: {e}")
                ens[e] = w
            ep = b['ep']
            if ep['set'] not in sets: bad.append(f"day {d['n']} block {i+1}: no set {ep['set']}")
            for a in ep['cast']:
                if a not in C['cast']: bad.append(f"day {d['n']} block {i+1}: {a} is not in cast.json")
            if len(ep['beat']) < 40: bad.append(f"day {d['n']} block {i+1}: beat too thin")
    miss = [w for w in ids if w not in seen]
    if miss: bad.append(f'{len(miss)} words never taught: {miss[:40]}')
    if len(P['grammar']) < 25: bad.append('grammar needs an entry for each of days 1-25')
except FileNotFoundError as e: bad.append(f'missing file {e.filename}')
print('\n'.join(bad[:60]) + (f'\n… {len(bad)} problems' if len(bad) > 60 else '') if bad else 'ALL GOOD')
