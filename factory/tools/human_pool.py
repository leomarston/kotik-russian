"""Collects short sentences written by people (Tatoeba, CC BY 2.0) with English translations -> data/human_<lang>.tsv"""
import gzip, re, sys
sys.path.insert(0, '/home/claude/forge/tools'); from lang import tokens
B = '/home/claude/dl/human/tc/data/release'
for lang, c in (('es', 'spa'), ('it', 'ita'), ('ru', 'rus')):
    seen = {}
    for f in (f'{B}/dev/v2021-08-07/tatoeba-dev-v2021-08-07.eng-{c}.txt.gz', f'{B}/test/v2021-08-07/tatoeba-test-v2021-08-07.eng-{c}.txt.gz'):
        try:
            for l in gzip.open(f, 'rt', encoding='utf-8'):
                p = l.rstrip('\n').split('\t')
                if len(p) < 4: continue
                en, t = p[-2], p[-1]; n = len(tokens(lang, t))
                if 1 <= n <= 11 and re.search(r'[.!?…]$', t) and not re.search(r'\d|[@#/]|\b(Tom|Mary|Том|Мэри|Мария)\b', t+en) and t not in seen: seen[t] = en
        except FileNotFoundError: print('missing', f)
    with open(f'/home/claude/forge/data/human_{lang}.tsv', 'w', encoding='utf-8') as o:
        for t, en in seen.items(): o.write(f'{t}\t{en}\n')
    print(lang, len(seen), list(seen.items())[1000:1003])
