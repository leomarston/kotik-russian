"""Stress marks (U+0301) and ё for Russian text, from the OpenRussian tables (CC BY-SA 4.0)."""
import csv, json, os, re, sys
A = '\u0301'; F = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'data', 'ru_stress.json'); V = 'аеёиоуыэюя'
FIX = {'кому': 'кому́', 'кому-то': 'кому́-то', 'кому-нибудь': 'кому́-нибудь', 'чему': 'чему́', 'чему-то': 'чему́-то', 'сочи': 'со́чи', 'чем': 'чем', 'контролем': 'контро́лем', 'меня': 'меня́', 'тебя': 'тебя́', 'его': 'его́', 'ее': 'её', 'тебе': 'тебе́', 'ему': 'ему́', 'она': 'она́', 'они': 'они́', 'оно': 'оно́', 'мама': 'ма́ма', 'дома': 'до́ма', 'себя': 'себя́', 'себе': 'себе́', 'чего': 'чего́', 'кого': 'кого́', 'моя': 'моя́', 'твоя': 'твоя́', 'моё': 'моё', 'мое': 'моё', 'твое': 'твоё', 'еще': 'ещё', 'нее': 'неё', 'мои': 'мои́', 'твои': 'твои́', 'уже': 'уже́', 'это': 'э́то', 'его-то': 'его́-то', 'или': 'и́ли', 'чтобы': 'что́бы', 'надо': 'на́до', 'очень': 'о́чень', 'здравствуйте': 'здра́вствуйте', 'спасибо': 'спаси́бо', 'пожалуйста': 'пожа́луйста', 'сегодня': 'сего́дня', 'сейчас': 'сейча́с'}
def build(src='/home/claude/dl/or/rd'):
    forms = {}
    def add(s):
        for a in re.split(r'[,;/]', s or ''):
            a = a.strip().replace('*', '')
            if not a or ' ' in a: continue
            st = re.sub(r"([аеёиоуыэюя])'", '\\1' + A, a.lower()); b = st.replace(A, '').replace('ё', 'е'); nv = len(re.findall(f'[{V}]', b))
            if nv > 1 and A not in st and 'ё' not in st: continue
            forms.setdefault(b, set()).add(st if nv > 1 or 'ё' in st else st.replace(A, ''))
    csv.field_size_limit(10 ** 8)
    for fn in ('nouns', 'verbs', 'adjectives', 'others'):
        for row in csv.DictReader(open(f'{src}/{fn}.csv', encoding='utf-8'), delimiter='\t'):
            for k, v in row.items():
                if k and isinstance(v, str) and (k == 'accented' or k.startswith(('sg_', 'pl_', 'decl_', 'short_', 'past_', 'presfut_', 'imperative_', 'comparative', 'superlative'))): add(v)
    for k, v in FIX.items(): forms[k] = {v}
    json.dump({k: sorted(v) for k, v in forms.items()}, open(F, 'w'), ensure_ascii=False, separators=(',', ':')); print(len(forms), 'forms')
_f = None
def look(w):
    global _f
    if _f is None:
        _f = json.load(open(F))
        try:
            for x in json.load(open(os.path.join(os.path.dirname(os.path.dirname(F)), 'content/ru/words.json'))): _f.setdefault(x['id'].replace('ё', 'е'), [x['show'].lower()])
            for c in json.load(open(os.path.join(os.path.dirname(os.path.dirname(F)), 'content/ru/cast.json')))['cast'].values():
                for n in [c['name'], *c.get('forms', [])]:
                    if A in n or 'ё' in n: _f[n.lower().replace(A, '').replace('ё', 'е')] = [n.lower()]
        except FileNotFoundError: pass
    return _f.get(w)
def one(w):
    """-> (marked word, problem or None)"""
    low = w.lower(); nv = len(re.findall(f'[{V}]', low))
    if A in w or 'ё' in low: return w, None
    if nv < 2: return w, None      # texts are written with ё, so it is never added
    c = look(low); c = [x for x in c or [] if 'ё' not in x] or c
    if not c and '-' in w:
        p = [one(x) for x in w.split('-')]; return '-'.join(x[0] for x in p), next((x[1] for x in p if x[1]), None)
    if not c: return w, 'stress unknown'
    if len(c) > 1: return w, 'could be ' + ' or '.join(c)
    return _put(w, c[0]), None
def _put(w, s):
    out = []; i = 0
    for ch in w:
        t = s[i] if i < len(s) else ch; out.append('Ё' if t == 'ё' and ch.isupper() else 'ё' if t == 'ё' else ch); i += 1
        if i < len(s) and s[i] == A: out.append(A); i += 1
    return ''.join(out)
R = re.compile(r"[А-Яа-яЁё\u0301]+(?:-[А-Яа-яЁё\u0301]+)*")
NE = re.compile('([Нн]е) (бы)\u0301(л[ои]?)\\b')
def mark(t): return NE.sub('\\1\u0301 \\2\\3', R.sub(lambda m: one(m.group())[0], t))
def problems(t): return [(m, p) for m in R.findall(t) for p in [one(m)[1]] if p]
if __name__ == '__main__':
    if sys.argv[1:] == ['build']: build()
    else: print(mark(' '.join(sys.argv[1:])), problems(' '.join(sys.argv[1:])))
