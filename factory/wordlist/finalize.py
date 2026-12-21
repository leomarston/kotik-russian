import sys as _sys, os as _os
_sys.path.insert(0, _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__))) if _os.path.basename(_os.path.dirname(_os.path.abspath(__file__))) in ('naturalness', 'wordlist') else _os.path.dirname(_os.path.abspath(__file__)))
from paths import ROOT, REPO, DATA, DAYS, NAT, WORDS

import json, re, glob, sys
from collections import defaultdict
import pymorphy3
sys.path.insert(0, f'{WORDS}'); from overrides import EN as _EN, STRESS
EN = {k.replace('ё','е'): v for k, v in _EN.items()}
m = pymorphy3.MorphAnalyzer(); E = lambda s: s.replace('ё','е')
rows = json.load(open('top1000_draft.json'))
FIX = {'род':'род','рода':'род','роду':'род','родом':'род','ее':'она','её':'она','черт':'черт','чёрт':'черт','дорогой':'дорогой','вина':'вина','тысячи':'тысяча','тысяч':'тысяча'}
def key_form(w):
    if w in FIX: return FIX[w]
    if E(w) in FIX: return FIX[E(w)]
    return E(m.parse(w)[0].normal_form)
TYPE = {'NOUN':'noun','VERB':'verb','INFN':'verb','ADJF':'adjective','ADJS':'adjective','COMP':'adverb','PRTF':'adjective','PRTS':'adjective',
        'ADVB':'adverb','PRED':'adverb','NPRO':'pronoun','PREP':'preposition','CONJ':'conjunction','PRCL':'particle','INTJ':'interjection','NUMR':'number','GRND':'verb'}
TFIX = {'это':'pronoun','всё':'pronoun','что':'pronoun','весь':'pronoun','этот':'pronoun','тот':'pronoun','свой':'pronoun','мой':'pronoun','твой':'pronoun','наш':'pronoun','ваш':'pronoun','такой':'pronoun','какой':'pronoun','который':'pronoun','сам':'pronoun','себя':'pronoun','один':'number','два':'number','три':'number','оба':'number','двое':'number','тысяча':'number','миллион':'number','есть':'verb','должен':'adjective','нет':'particle','да':'particle','пока':'adverb','раз':'noun','тем':'conjunction','многие':'pronoun','многое':'pronoun','каждый':'pronoun','любой':'pronoun','никакой':'pronoun','некоторый':'pronoun','всякий':'pronoun','иной':'pronoun','какой-то':'pronoun','какой-нибудь':'pronoun','что-то':'pronoun','кто-то':'pronoun','что-нибудь':'pronoun','кто-нибудь':'pronoun','кое-что':'pronoun','ничто':'pronoun','ничего':'pronoun','никто':'pronoun','чей':'pronoun','сей':'pronoun','извините':'verb','спасибо':'particle','пожалуйста':'particle','привет':'interjection','жаль':'adverb','надо':'adverb','можно':'adverb'}
def wtype(w):
    if w in TFIX: return TFIX[w]
    ps = m.parse(w)
    best = next((p for p in ps if E(p.normal_form) == E(w)), ps[0])
    return TYPE.get(str(best.tag.POS), 'other')
# videos in the app at the default A2 level
R = f'{REPO}'
cat = json.load(open(R + '/catalog.json'))['items']
inv = defaultdict(set)
for it in cat:
    if it['type'] == 'video': continue
    fid = it['id'] if (it['lv'] == 'A2' or 'A2' not in it.get('v', {})) else it['id'] + '.A2'
    e = json.load(open(f'{R}/eps/{fid}.json'))
    txt = ' '.join(l['ru'] for l in e.get('lines', [])).replace('\u0301', '').lower()
    for t in set(re.findall(r'[а-яё]+(?:-[а-яё]+)?', txt)): inv[key_form(t)].add(it['id'])
out, unchecked = [], []
for r in rows:
    ru = {'многий':'многие'}.get(r['ru'], r['ru'])
    en = EN.get(E(ru))
    if not en: unchecked.append((r['rank'], ru, r['en'])); en = r['en']
    st = STRESS.get(ru, r['stressed'])
    ru = st.replace('\u0301', '') if E(st.replace('\u0301','')) == E(ru) else ru
    if ru == 'многие': st = 'мно́гие'
    out.append({'rank': r['rank'], 'ru': ru, 'stressed': st, 'en': en, 'type': wtype(ru), 'level': (r['kel'] or '').upper(),
                'videos': len(inv.get(r['key'], ())), 'written_rank': r['rnc'], 'spoken_rank': r['spoken'], 'key': r['key']})
json.dump(out, open('top1000.final.json', 'w'), ensure_ascii=False, indent=1)
print('unchecked meanings:', len(unchecked), unchecked)
print('rows', len(out), 'unique', len({o['key'] for o in out}))
from collections import Counter
print(Counter(o['type'] for o in out)); print(Counter(o['level'] for o in out))
print('in 0 videos:', sum(o['videos']==0 for o in out), ' in 3+ videos:', sum(o['videos']>=3 for o in out))
