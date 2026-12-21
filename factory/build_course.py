"""Builds learn/ru/course.json for the app from the checked day files."""
import sys as _sys, os as _os
_sys.path.insert(0, _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__))) if _os.path.basename(_os.path.dirname(_os.path.abspath(__file__))) in ('naturalness', 'wordlist') else _os.path.dirname(_os.path.abspath(__file__)))
from paths import ROOT, REPO, DATA, DAYS, NAT, WORDS

import csv, json, re, glob, sys
import pymorphy3
sys.path.insert(0, f'{ROOT}')
from vocab_check import keys, lemmas
csv.field_size_limit(10**8)
m = pymorphy3.MorphAnalyzer(); E = lambda s: s.replace('ё', 'е')
ACC = '\u0301'
TITLES = {
 'day01/01_u_tebya': ('У тебя', 'At your place'), 'day01/02_rabota_u_papy': ('Работа у папы', "Dad's company"),
 'day01/03_ne_ochen_khorosho': ('Не очень хорошо', 'Not feeling great'), 'day01/04_kto_eto': ('Кто это?', "Who's that?"),
 'day01/05_ty_u_nas': ('У дома', 'Outside the house'), 'day01/06_chto_delaesh': ('Что делаешь?', 'What are you up to?'),
 'day01/07_gde_ty_byl': ('Где ты был?', 'Where were you?'),
 'day02/01_dengi': ('Деньги', 'Money'), 'day02/02_dva_goda': ('Два года', 'Two years'), 'day02/03_rebenok': ('Ребёнок', 'The kid'),
 'day02/04_spasibo': ('Спасибо', 'Thank you'), 'day02/05_pochemu_ty_zdes': ('Ты почему здесь?', 'Why are you here?'),
 'day02/06_svoy_chelovek': ('Свой человек', 'One of us'), 'day02/07_iz_doma': ('К маме', "To Mom's"),
 'day03/01_novaya_mashina': ('Новая машина', 'The new car'), 'day03/02_nochyu': ('Ночью', 'At night'),
 'day03/03_drugoy_gorod': ('Другой город', 'A different city'), 'day03/04_u_dveri': ('Гости', 'Visitors'),
 'day03/05_glaza': ('Глаза', 'Those eyes'), 'day03/06_nash_gorod': ('Наш город', 'Our city'), 'day03/07_zhdu': ('Жду', "I'm waiting"),
 'day04/01_izvinite': ('Извините', 'Excuse me'), 'day04/02_utro': ('Утро', 'Morning'), 'day04/03_komnata': ('Своя комната', 'A room of my own'),
 'day04/04_posledniy_vopros': ('Последний вопрос', 'The last question'), 'day04/05_dengi_na_stole': ('Деньги на столе', 'Money on the table'),
 'day04/06_pod_mashinoy': ('Под машиной', 'Under the car'), 'day04/07_otets': ('Отец', 'Dad'),
}
# stress for every form, from the OpenRussian tables
forms = {}
def add(acc):
    for a in re.split(r'[,;/]', acc or ''):
        a = a.strip().replace('*', '')
        if not a or ' ' in a: continue
        bare = a.replace("'", '').lower()
        st = re.sub(r"([аеёиоуыэюяАЕЁИОУЫЭЮЯ])'", '\\1' + ACC, a).lower()
        forms.setdefault(bare, set()).add(st)
for fn in ('nouns', 'verbs', 'adjectives', 'others'):
    for row in csv.DictReader(open(f'{DATA}/openrussian/{fn}.csv', encoding='utf-8'), delimiter='\t'):
        for k, v in row.items():
            if k and isinstance(v, str) and (k == 'accented' or k.startswith(('sg_', 'pl_', 'decl_', 'short_', 'past_', 'presfut_', 'imperative_', 'comparative'))): add(v)
# words the dictionary tables get wrong or leave out
FIX = {'меня': 'меня́', 'тебя': 'тебя́', 'его': 'его́', 'её': 'её', 'нас': 'нас', 'вас': 'вас', 'мне': 'мне', 'тебе': 'тебе́', 'ему': 'ему́', 'ей': 'ей',
       'дома': 'до́ма', 'она': 'она́', 'они': 'они́', 'оно': 'оно́', 'кого': 'кого́', 'чего': 'чего́', 'чём': 'чём', 'мама': 'ма́ма', 'папа': 'па́па',
       'аня': 'А́ня', 'лёша': 'Лёша', 'катя': 'Ка́тя', 'миша': 'Ми́ша', 'оля': 'О́ля', 'дима': 'Ди́ма', 'мише': 'Ми́ше', 'миши': 'Ми́ши', 'мишей': 'Ми́шей'}
def stress(word):
    low = word.lower()
    if low in FIX: s = FIX[low]
    else:
        if len(re.findall('[аеёиоуыэюя]', low)) < 2 or 'ё' in low: return word
        c = forms.get(E(low)) or forms.get(low)
        if not c or len(c) != 1: return word
        s = next(iter(c))
        if E(s.replace(ACC, '')) != E(low): return word
        if 'ё' in low: return word
    out = []; si = 0
    for ch in word:   # copy the accent onto the original word, keeping its capitals
        out.append(ch)
        while si < len(s) and s[si].lower() != ch.lower() and s[si] != ACC: si += 1
        si += 1
        if si < len(s) and s[si] == ACC: out.append(ACC); si += 1
    return ''.join(out)
words = json.load(open(f'{WORDS}/ru_top1000.json'))
by_ru = {E(w['ru']): w for w in words}
def card(w):
    r = by_ru.get(E(w)) or next((x for x in words if E(x['key']) == E(w)), None)
    return {'id': w, 'ru': r['ru'] if r else w, 'st': r['stressed'] if r else w, 'en': r['en'] if r else '', 'type': r['type'] if r else '', 'rank': r['rank'] if r else None}
course = {'lang': 'ru', 'name': 'Русский: 1000 слов', 'total': 1000, 'daysPlanned': 30, 'days': []}
TOK = re.compile(r'[А-Яа-яЁё]+(?:-[А-Яа-яЁё]+)?|[^А-Яа-яЁё]+')
for n in range(1, 5):
    new = json.load(open(f'{DAYS}/day{n:02d}_words.json')); NK = {w: keys(w) for w in new}
    seen = set(); scenes = []
    for f in sorted(glob.glob(f'{DAYS}/day{n:02d}/*.txt')):
        sid = f.split('/days/')[1][:-4]; intro = []; lines = []
        for raw in open(f, encoding='utf-8').read().splitlines():
            if not raw.strip(): continue
            sp, rest = raw.split(': ', 1); ru, en = rest.split('\t')
            segs = []
            for t in TOK.findall(ru):
                if re.match('[А-Яа-яЁё]', t):
                    Ls = lemmas(t.lower()); hit = [w for w, k in NK.items() if Ls & k]
                    for w in hit:
                        if w not in seen: seen.add(w); intro.append([w, len(lines)])
                    segs.append([stress(t), hit[0] if hit else 0])
                else: segs.append([t, 0])
            lines.append({'sp': sp, 'ru': segs, 'plain': ru, 'en': en})
        t = TITLES[sid]
        scenes.append({'id': f'd{n}-{sid.split("/")[1][:2]}', 'title': {'ru': t[0], 'en': t[1]}, 'intro': intro, 'lines': lines})
    missing = [w for w in new if w not in seen]
    if missing: scenes[0]['intro'] = [[w, -1] for w in missing] + scenes[0]['intro']
    course['days'].append({'n': n, 'words': [card(w) for w in new], 'scenes': scenes})
json.dump(course, open(f'{REPO}/learn/ru/course.json', 'w'), ensure_ascii=False, separators=(',', ':'))
d1 = course['days'][0]
print('days', len(course['days']), 'scenes', sum(len(d['scenes']) for d in course['days']), 'words', sum(len(d['words']) for d in course['days']))
for s in d1['scenes'][:2]:
    print(s['title'], len(s['intro']), s['intro'][:6]); print(' | '.join(''.join(x[0] for x in l['ru']) for l in s['lines'][:6]))
print([c for c in course['days'][3]['words'][:6]])
