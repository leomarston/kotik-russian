"""python3 tools/check_extra.py L N  -> checks content/L/extraN.json (second cartoons for words that would not come back by themselves)"""
import sys, os, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from vocab import *; import stage, ru_stress
L, N = sys.argv[1], sys.argv[2]; bad = []; X = load(L, f'extra{N}.json'); P = load(L, f'extraplan{N}.json'); C = load(L, 'cast.json')['cast']; al = []
if [x['id'] for x in X] != [p['id'] for p in P]: bad.append('the words must be exactly those of the plan, in the same order')
old = {x['t'] for d in range(1, 31) for b in load(L, f'day{d:02d}.json')['blocks'] for sc in [b['ep']] + [w['clip'] for w in b['words']] for x in sc['say'] if 't' in x}
for i, (x, p) in enumerate(zip(X, P)):
    W = f'x{i+1:02d} {x["id"]} (day {p["day"]})'; ls = [y for y in x['clip']['say'] if 't' in y]
    if (x.get('day'), x.get('block')) != (p['day'], p['block']): bad.append(f'{W}: day/block must be {p["day"]}/{p["block"]}')
    if not 2 <= len(ls) <= 3: bad.append(f'{W}: 2 or 3 lines please')
    if not any(has(L, y['t'], x['id']) for y in ls): bad.append(f'{W}: the word is not said')
    for y in ls:
        al.append(y['t']); u = unknown(L, y['t'], p['day'], p['block'] - 1)
        if u: bad.append(f'{W}: not taught yet: {", ".join(u)} in "{y["t"]}"')
        if y['who'] not in C: bad.append(f'{W}: {y["who"]} has no voice')
        if len(tokens(L, y['t'])) > 12: bad.append(f'{W}: too long "{y["t"]}"')
        if not y.get('en'): bad.append(f'{W}: no English')
        if y['t'] in old and len(tokens(L, y['t'])) > 2: bad.append(f'{W}: this line is already in the course: "{y["t"]}"')
        if L == 'ru': bad += [f'{W}: "{w}": {q}; put the stress mark yourself' for w, q in ru_stress.problems(y['t'])]
    try: stage.build(L, x['clip'], lambda k, y: .35 + .075 * len(bare(y['t'], L)), word_clip=True)
    except stage.Bad as e: bad.append(f'{W}: {e}')
    except KeyError as e: bad.append(f'{W}: missing {e}')
d = [t for t, c in collections.Counter(al).items() if c > 1 and len(tokens(L, t)) > 2]
if d: bad.append(f'the same line twice: {d}')
print('\n'.join(bad[:60]) if bad else 'ALL GOOD')
