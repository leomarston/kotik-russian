"""python3 tools/old.py L DAY -> earlier words that are due again, block by block. Work at least 8 of them into each block."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from vocab import *
def due(L, N, i):
    out = []
    for k in (1, 2, 4, 7, 11, 16, 22, 27):
        d = next((d for d in plan(L)['days'] if d['n'] == N - k), None)
        if d: ws = [w for b in d['blocks'] for w in b['words']]; j = (i * 5 + k * 7) % max(1, len(ws)); out += (ws + ws)[j:j + 6] if ws else []
    return list(dict.fromkeys(out))
if __name__ == '__main__':
    L, N = sys.argv[1], int(sys.argv[2])
    for i in range(8): print(f'block {i+1}:', ' · '.join(f'{w} ({words(L)[w]["en"]})' for w in due(L, N, i)))
