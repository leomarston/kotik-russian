"""What may be said on a given day/block."""
import json, functools, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from lang import *
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FREE = {'ru': 'а-а ага ай ах вау гм м мм м-м мм-м ммм мяу гав о ой ох тсс тс ух фу ха ха-ха хм хм-м э эй эх э-э у ура ш-ш шш кхм ням ням-ням бр брр апчхи дзинь тук тук-тук би-би',
 'es': 'ah ay oh eh uf uh uy mm mmm hmm ja jaja jajaja ey bah puf shh chist miau guau brr achís ups ñam',
 'it': "ah ahi eh ehi oh uh uffa beh boh mah mm mmm hmm ahah haha bah pff shh ssh miao bau brr etciù ops gnam ahia"}
def load(lang, f): return json.load(open(f'{R}/content/{lang}/{f}', encoding='utf-8'))
@functools.lru_cache(None)
def words(lang): return {w['id']: w for w in load(lang, 'words.json')}
@functools.lru_cache(None)
def plan(lang): return load(lang, 'plan.json')
@functools.lru_cache(None)
def keys_of(lang, wid):
    w = words(lang)[wid]; out = {key(wid)}
    for t in tokens(lang, wid) + tokens(lang, w['show']) + [x.lower() for f in w.get('forms', []) for x in tokens(lang, f)]:
        if t in ('el', 'la', 'los', 'las', 'il', 'lo', 'i', 'gli', 'le', "l'") and len(tokens(lang, w['show'])) > 1 and wid != t: continue
        out.add(key(t))
    # a taught word also covers the dictionary forms of its own id
    if ' ' not in wid and lang == 'ru': out |= {key(x) for x in lemmas(lang, wid)}
    return frozenset(out)
@functools.lru_cache(None)
def free(lang):
    s = {key(x) for x in FREE[lang].split()}
    try:
        for c in load(lang, 'cast.json')['cast'].values():
            for t in tokens(lang, c['name']) + [x for f in c.get('forms', []) for x in tokens(lang, f)]: s.add(key(t)); s |= ({key(x) for x in lemmas(lang, t)} if lang == 'ru' else set())
        for n in load(lang, 'cast.json').get('names', []):
            for t in tokens(lang, n): s.add(key(t))
    except FileNotFoundError: pass
    return frozenset(s)
@functools.lru_cache(None)
def known(lang, day, block=99):
    """keys of every word taught up to and including day/block (block counts from 0)"""
    s = set()
    for d in plan(lang)['days']:
        for i, b in enumerate(d['blocks']):
            if d['n'] < day or (d['n'] == day and i <= block):
                for w in b['words']: s |= keys_of(lang, w)
    if lang == 'it':   # articles travel together with il/un
        if 'il' in s: s |= {'lo', 'la', 'i', 'gli', 'le', "l'"}
        if 'un' in s or 'uno' in s: s |= {'un', 'uno', 'una', "un'"}
    if lang == 'es':
        if 'el' in s: s |= {'la', 'los', 'las'}
        if 'un' in s or 'uno' in s: s |= {'un', 'uno', 'una', 'unos', 'unas'}
    return frozenset(s)
def unknown(lang, text, day, block=99):
    k, f = known(lang, day, block), free(lang); bad = []
    for t in tokens(lang, text):
        if key(t) in k or key(t) in f: continue
        if not any(key(x) in k for x in lemmas(lang, t)): bad.append(t)
    return bad
def has(lang, text, wid):
    ks = keys_of(lang, wid); low = ' ' + ' '.join(key(t) for t in tokens(lang, text)) + ' '
    if ' ' in wid and ' ' + ' '.join(key(t) for t in tokens(lang, wid)) + ' ' in low: return True
    return any(key(t) in ks or any(key(x) in ks for x in lemmas(lang, t)) for t in tokens(lang, text)) if ' ' not in wid else False
