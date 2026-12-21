import sys as _sys, os as _os
_sys.path.insert(0, _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__))) if _os.path.basename(_os.path.dirname(_os.path.abspath(__file__))) in ('naturalness', 'wordlist') else _os.path.dirname(_os.path.abspath(__file__)))
from paths import ROOT, REPO, DATA, DAYS, NAT, WORDS

import json, glob, gzip, re, random
random.seed(1)
STRIP = lambda s: s.replace('\u0301', '').strip()
def app_sents():
    out = []
    for f in glob.glob(f'{REPO}/eps/*.json'):
        e = json.load(open(f))
        for l in e.get('lines', []):
            t = STRIP(l.get('ru', ''))
            if t: out.append((f.split('/')[-1].split('.')[0], t))
    return out
def tatoeba(n=40000):
    seen = set(); out = []
    with gzip.open(f'{DATA}/tatoeba/data/release/dev/v2021-08-07/tatoeba-dev-v2021-08-07.eng-rus.txt.gz', 'rt', encoding='utf-8') as fh:
        for line in fh:
            p = line.rstrip('\n').split('\t')
            if len(p) >= 4 and p[3] not in seen: seen.add(p[3]); out.append(p[3])
    random.shuffle(out); return out[:n]
SOCIAL = ('instagram','vk','twitter','facebook','youtube','otvet.mail.ru','yandex.reviews','mail-ru-health','taiga-train-social','social')
def taiga_social():
    out = []
    for f in glob.glob(f'{DATA}/taiga/*.conllu'):
        sid = None
        for line in open(f, encoding='utf-8'):
            if line.startswith('# sent_id'): sid = line.split('=', 1)[1].strip()
            elif line.startswith('# text =') and sid and sid.startswith(SOCIAL):
                out.append(line.split('=', 1)[1].strip())
    return list(dict.fromkeys(out))
if __name__ == '__main__':
    a, t, s = app_sents(), tatoeba(), taiga_social()
    print(len(a), len({x for _, x in a}), len(t), len(s))
    print(random.sample(s, 12))
def subtitles(n=40000):
    """Russian TV-series subtitles (Taiga corpus via dbklim/Russian_subtitles_dataset, 2019): human dialogue, lowercased."""
    import itertools
    lines = []
    with open(f'{DATA}/subtitles/subtitles_ru.txt', encoding='utf-8') as fh:
        for l in itertools.islice(fh, 0, 3000000):
            l = l.strip()
            if l and re.search('[а-яё]', l): lines.append(l[0].upper() + l[1:])
    random.shuffle(lines); return list(dict.fromkeys(lines))[:n]
