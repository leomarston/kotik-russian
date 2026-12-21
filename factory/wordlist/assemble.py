import sys as _sys, os as _os
_sys.path.insert(0, _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__))) if _os.path.basename(_os.path.dirname(_os.path.abspath(__file__))) in ('naturalness', 'wordlist') else _os.path.dirname(_os.path.abspath(__file__)))
from paths import ROOT, REPO, DATA, DAYS, NAT, WORDS

import csv, json, re, xlrd
csv.field_size_limit(10**8)
E = lambda s: s.replace('ё','е')
d = json.load(open('ranked.json'))
DROP = {'мистер','сэр','слушайте'}
ranked = [w for w in d['ranked'] if w not in DROP][:1000]
DISP = {'себе':'себя','должный':'должен','скольким':'сколько','личной':'личный','огнь':'огонь','счастие':'счастье','больший':'больше','уверенный':'уверен','согласный':'согласен','виноватый':'виноват','извинить':'извините','все':'всё','еще':'ещё','деньга':'деньги'}
# OpenRussian dictionary
OR = {}
for fn, kind in (('others','other'),('verbs','verb'),('adjectives','adj'),('nouns','noun')):
    for row in csv.DictReader(open(f'{DATA}/openrussian/{fn}.csv', encoding='utf-8'), delimiter='\t'):
        k = E(row['bare'])
        OR.setdefault(k, {})
        OR[k].setdefault(kind, row)
POSMAP = {'v':'verb','s':'noun','a':'adj','adv':'other','p':'other','c':'other','num':'other','intj':'other','part':'other','pr':'other','conj':'other'}
def stress(acc):
    if not acc: return ''
    out = re.sub(r"([аеёиоуыэюяАЕЁИОУЫЭЮЯ])'", '\\1\u0301', acc)
    vowels = len(re.findall('[аеёиоуыэюя]', out.lower()))
    return out.replace('\u0301','') if vowels <= 1 else out
def short_en(t):
    if not t: return ''
    t = re.sub(r'\([^)]*\)', '', t)
    parts = [p.strip() for p in re.split(r'[;,]', t) if p.strip()]
    out = []
    for p in parts:
        if p not in out: out.append(p)
        if len(', '.join(out)) > 28 or len(out) >= 3: break
    return ', '.join(out)
# Kelly CEFR
b = xlrd.open_workbook(f'{DATA}/sharoff/ru_m3.xls').sheet_by_index(0)
KEL = {}
for i in range(1, b.nrows):
    lem, lvl = str(b.cell_value(i,0)).strip().lower(), str(b.cell_value(i,1)).strip()
    KEL.setdefault(E(lem), lvl)
vids = json.load(open('word_videos.json')) if False else None
rows = []
for i, w in enumerate(ranked):
    raw = d['disp'].get(w, w); disp = DISP.get(w) or DISP.get(raw) or raw
    pos = [POSMAP.get(p, 'other') for p in d['rpos'].get(w, [])]
    cands = OR.get(E(disp), {}) or OR.get(w, {})
    pick = None
    order = (pos[:1] or []) + ['verb','other','adj','noun']
    for k in order:
        if k in cands: pick = cands[k]; break
    acc = stress(pick['accented']) if pick else ''
    en = short_en(pick['translations_en']) if pick else ''
    kind = {'verb':'verb','adj':'adjective','noun':'noun'}.get(next((k for k in (pos+['other']) if k in cands), None) or '', '')
    rows.append({'rank': i+1, 'key': w, 'ru': disp, 'stressed': acc or disp, 'en': en, 'kel': KEL.get(E(disp)) or KEL.get(w, ''),
                 'rnc': d['rnc_rank'].get(w), 'spoken': d['sp_rank'].get(w), 'rpos': d['rpos'].get(w, [])})
json.dump(rows, open('top1000_draft.json','w'), ensure_ascii=False, indent=0)
miss = [(r['rank'], r['ru']) for r in rows if not r['en']]
print('no English:', len(miss), miss)
print('no stress (multi-syllable):', [(r['rank'], r['ru']) for r in rows if r['stressed']==r['ru'] and len(re.findall('[аеёиоуыэюя]', r['ru']))>1 and 'ё' not in r['ru']][:80])
print('no CEFR:', sum(1 for r in rows if not r['kel']))
