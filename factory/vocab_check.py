"""Checks that a script uses only allowed words (any grammatical form). Names in NAMES are always allowed."""
import json, re, sys
import pymorphy3
m = pymorphy3.MorphAnalyzer()
E = lambda s: s.replace('ё', 'е')
NAMES = {'аня','ань','лёша','леша','лёш','леш','борис','мам','пап','катя','кать','миша','миш','дима','дим','оля','оль','саша','саш','маша','маш','лена','лен','игорь'}
NAME_FORMS = ('ани','аню','ане','аней','лёши','лёшу','лёше','лёшей','леши','лешу','леше','кати','катю','кате','катей','миши','мишу','мише','мишей','димы','диму','диме','димой','оли','олю','оле','олей','саши','сашу','саше','маши','машу','маше','лены','лену','лене','игоря','игорю','бориса','борису')
NAMES |= set(NAME_FORMS)
def lemmas(word):
    return {E(p.normal_form) for p in m.parse(word)}
def keys(w):
    return {E(w)} | {E(p.normal_form) for p in m.parse(w)}
def check(lines, allowed):
    allowed = set().union(*[keys(w) for w in allowed])
    bad = []
    for i, line in enumerate(lines, 1):
        text = line.split(':', 1)[-1] if ':' in line.split('\t')[0] else line
        text = text.split('\t')[0]
        for w in re.findall(r'[а-яё]+(?:-[а-яё]+)?', text.lower()):
            if w in NAMES: continue
            if not (lemmas(w) & allowed): bad.append((i, w))
    return bad
if __name__ == '__main__':
    allowed = json.load(open(sys.argv[2]))
    lines = [l for l in open(sys.argv[1], encoding='utf-8').read().splitlines() if l.strip()]
    print(check(lines, allowed) or 'all words allowed')
