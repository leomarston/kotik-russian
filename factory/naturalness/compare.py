import re, statistics, json
from collections import Counter, defaultdict
from load import app_sents, tatoeba, taiga_social
W = lambda s: re.findall(r'[а-яёa-z]+(?:-[а-яё]+)?', s.lower())
PART = {'ну','же','вот','ведь','уж','типа','вообще','блин','короче','кстати','наверное','вроде','ладно','слушай','ага','ой','ах','хм','эх','вон','прям','щас','чё','что-то','ли','даже','просто','как-то','так-то','конечно','кажется','походу','реально','чего','мол'}
def feats(sents):
    s = [x for x in sents if 2 <= len(W(x)) <= 20]
    n = len(s); L = [len(W(x)) for x in s]
    r = lambda f: round(100 * sum(1 for x in s if f(x)) / n, 1)
    return {
      'sentences': n, 'avg words': round(statistics.mean(L), 1), 'length spread (sd)': round(statistics.pstdev(L), 1),
      '% ending "!"': r(lambda x: x.rstrip('»"').endswith('!') and not x.rstrip('»"').endswith('?!')),
      '% with "?!"': r(lambda x: '?!' in x or '!?' in x),
      '% with dash —': r(lambda x: ' — ' in x or ' - ' in x),
      '% with … / ...': r(lambda x: '…' in x or '...' in x),
      '% with «quotes»': r(lambda x: '«' in x),
      '% starting А/Но/И': r(lambda x: (W(x) or [''])[0] in ('а','но','и')),
      '% with talk particles (ну, же, вот, ведь…)': r(lambda x: bool(PART & set(W(x)))),
      '% with commas': r(lambda x: ',' in x),
      '% under 4 words': r(lambda x: len(W(x)) < 4),
    }
app = app_sents(); A = [t for _, t in app]
res = {'App (current)': feats(list(dict.fromkeys(A))), 'Tatoeba (human, 2021)': feats(tatoeba()), 'Social media (human, Taiga)': feats(taiga_social())}
keys = list(next(iter(res.values())).keys())
print(f"{'':45s}" + ''.join(f'{k[:22]:>24s}' for k in res))
for k in keys: print(f'{k:45s}' + ''.join(f'{str(res[c][k]):>24s}' for c in res))
json.dump(res, open('compare.json','w'), ensure_ascii=False, indent=1)
# template phrases reused across many different stories
by = defaultdict(set)
for ep, t in app:
    w = W(t)
    for n in (3, 4, 5):
        for i in range(len(w) - n + 1): by[' '.join(w[i:i+n])].add(ep)
eps = len({e for e, _ in app})
top = sorted(((len(v), k) for k, v in by.items()), reverse=True)
print('\nstories:', eps)
print('phrases reused across stories:', [(k, c) for c, k in top[:45]])
# story endings
last = {}
for ep, t in app: last[ep] = t
print('% stories ending with a question:', round(100*sum(1 for t in last.values() if t.endswith('?') or t.endswith('?!'))/len(last),1))
print('% stories ending by addressing the viewer (ты/тебе/вы/вам/твой…):', round(100*sum(1 for t in last.values() if {'ты','тебе','тебя','твой','твоя','вы','вам','вас'} & set(W(t)))/len(last),1))
