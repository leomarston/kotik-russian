"""python3 tools/check_day.py L DAY  -> checks content/L/dayNN.json"""
import sys, os, re, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from vocab import *; import stage, ru_stress, old
L, N = sys.argv[1], int(sys.argv[2]); bad = []; warn = []
D = load(L, f'day{N:02d}.json'); PL = next(d for d in plan(L)['days'] if d['n'] == N); C = load(L, 'cast.json')['cast']
est = lambda k, x: .35 + .075 * len(bare(x['t'], L))
maxw = 9 if N <= 5 else 12 if N <= 15 else 15
lo, hi = (4, 7) if N <= 3 else (6, 10) if N <= 10 else (8, 14) if N <= 25 else (12, 20)
seen = collections.Counter(); allt = []; pron = re.compile('[аеёиоуыэюя]')
def text(where, t, en, blk, line=True):
    if not isinstance(t, str) or not t.strip(): bad.append(f'{where}: empty text'); return
    if not en or not en.strip(): bad.append(f'{where}: no English')
    u = unknown(L, t, N, blk)
    if u: bad.append(f'{where}: not taught yet: {", ".join(u)}   in "{t}"')
    n = len(tokens(L, t))
    if n > maxw: bad.append(f'{where}: {n} words, at most {maxw}: "{t}"')
    if '?!' in t or '!!' in t or ' – ' in t: warn.append(f'{where}: punctuation "{t}"')
    if L == 'ru':
        for w_, pr in ru_stress.problems(t): bad.append(f'{where}: "{w_}": {pr}; put the stress mark (U+0301) yourself in "{t}"')
    if L == 'ru' and re.search('[A-Za-z]', t): bad.append(f'{where}: Latin letters in "{t}"')
    if re.search(r'\d', t): bad.append(f'{where}: write numbers as words: "{t}"')
def scene(where, sc, blk, wc):
    try:
        for x in sc['say']:
            if 't' in x: text(where, x['t'], x.get('en'), blk); allt.append(x['t'])
            if 'who' in x and x['who'] not in C: bad.append(f'{where}: {x["who"]} has no voice in cast.json')
            for k in x:
                if k not in ('who', 't', 'en', 'do', 'after', 'wait', 'cut', 'off', 'anon'): bad.append(f'{where}: unknown field "{k}"')
        ev, sp, T = stage.build(L, sc, est, word_clip=wc)
        if wc and T > 13: warn.append(f'{where}: clip is long (~{T:.0f} s)')
        if not wc and T > 75: warn.append(f'{where}: episode is long (~{T:.0f} s)')
    except stage.Bad as e: bad.append(f'{where}: {e}')
    except KeyError as e: bad.append(f'{where}: missing field {e}')
if D.get('n') != N: bad.append('n is wrong')
if len(D['blocks']) != 8: bad.append(f'{len(D["blocks"])} blocks, need 8')
for i, (b, p) in enumerate(zip(D['blocks'], PL['blocks'])):
    ids = [w['id'] for w in b['words']]
    if ids != p['words']: bad.append(f'block {i+1}: words must be exactly {p["words"]} in this order')
    for w in b['words']:
        W = f'block {i+1} word {w["id"]}'
        if w['id'] not in words(L): continue
        sc = w['clip']; ls = [x for x in sc['say'] if 't' in x]
        if not 1 <= len(ls) <= 3: bad.append(f'{W}: {len(ls)} lines in the clip, need 1–2')
        if not any(has(L, x['t'], w['id']) for x in ls): bad.append(f'{W}: the word is not said in its own clip')
        scene(W, sc, i, True)
        if len(w['more']) != 3: bad.append(f'{W}: "more" needs exactly 3 sentences')
        for j, m in enumerate(w['more']):
            text(W + f' more {j+1}', m[0], m[1], i if j < 2 else 99); seen[m[0]] += 1
            if not has(L, m[0], w['id']): bad.append(f'{W} more: the word is missing in "{m[0]}"')
            if len(tokens(L, m[0])) > 9: bad.append(f'{W} more: too long "{m[0]}"')
    e = b['ep']; W = f'block {i+1} episode'; ls = [x for x in e['say'] if 't' in x]
    if not lo <= len(ls) <= hi: bad.append(f'{W}: {len(ls)} lines, need {lo}–{hi}')
    scene(W, e, i, False)
    al = ' '.join(x['t'] for x in ls)
    miss = [w for w in p['words'] if not any(has(L, x['t'], w) for x in ls)]
    if miss: bad.append(f'{W}: does not use {", ".join(miss)}')
    if not e.get('title', {}).get('t') or not e['title'].get('en'): bad.append(f'{W}: title')
    q = e.get('ask')
    if not q or len(q.get('no', [])) != 2 or len(q.get('a', [])) != 2: bad.append(f'{W}: ask needs q, en, a:[t,en], no:[[t,en],[t,en]]')
    else:
        for t, en in [(q['q'], q['en']), q['a'], *q['no']]: text(W + ' ask', t, en, i)
    if N > 2:
        tx = ' . '.join([x['t'] for sc in [e] + [w['clip'] for w in b['words']] for x in sc['say'] if 't' in x] + [m[0] for w in b['words'] for m in w['more']]); od = [o for o in old.due(L, N, i) if has(L, tx, o)]
        if len(od) < 6: bad.append(f'{W}: only {len(od)} earlier words come back in this block, need 8 or more (python3 tools/old.py {L} {N})')
    ex = sum(bool(re.search(r'![»"”]?$', x['t'].strip())) for x in ls)
    if ex > max(2, len(ls) / 4): bad.append(f'{W}: {ex} of {len(ls)} lines end in "!"')
    if not any(x.get('do') or x.get('after') for x in e['say']): bad.append(f'{W}: no staging at all')
d = [t for t, c in collections.Counter(allt).items() if c > 1 and len(tokens(L, t)) > 3]
if d: bad.append(f'the same line twice in one day: {d[:6]}')
d = [t for t, c in seen.items() if c > 1]
if d: bad.append(f'the same "more" sentence twice: {d[:6]}')
op = collections.Counter((tokens(L, t) or [''])[0] for t in allt); n = sum(op.values())
for w, c in op.most_common(3):
    if c > 12 and c / n > .12: warn.append(f'{c} of {n} lines open with "{w}"')
bk = collections.Counter(x[k]['set'] for b in D['blocks'] for x in [*b['words'], b] for k in ('clip', 'ep') if k in x)
if bk and bk.most_common(1)[0][1] > sum(bk.values()) * .45: warn.append(f'almost everything happens in one place: {dict(bk)}')
for w in warn: print('note:', w)
print('\n'.join(bad[:70]) + (f'\n… {len(bad)} problems' if len(bad) > 70 else '') if bad else 'ALL GOOD')
