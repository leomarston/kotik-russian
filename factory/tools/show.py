"""python3 tools/show.py L DAY [blocks]  -> every line of a day, to read"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from vocab import *
L, N = sys.argv[1], int(sys.argv[2]); D = load(L, f'day{N:02d}.json'); sel = [int(x) for x in sys.argv[3].split(',')] if len(sys.argv) > 3 else range(1, 9)
for i, b in enumerate(D['blocks']):
    if i + 1 not in sel: continue
    for w in b['words']: print(f"[{w['id']}]", w['clip']['set'], '|', ' / '.join(f"{x['who']}: {x['t']} ({x['en']})" for x in w['clip']['say'] if 't' in x), '|| more:', ' · '.join(m[0] for m in w['more']))
    e = b['ep']; print(f"== {e['title']['t']} ({e['title']['en']}) @{e['set']}")
    for x in e['say']: print('  ', f"{x['who']}: {x['t']}  ({x['en']})" if 't' in x else '…', '   {' + '; '.join(x.get('do', []) + x.get('after', [])) + '}' if x.get('do') or x.get('after') else '', 'CUT ' + str(x['cut'].get('set')) if 'cut' in x else '')
    print('  ?', e['ask']['q'], e['ask']['a'], e['ask']['no'])
