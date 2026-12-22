"""Tokens and dictionary forms for ru / es / it. lemmas(lang, token) returns every dictionary form the token could be."""
import re, unicodedata, functools, collections, os
D = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'data')
A = '\u0301'
def bare(s, lang='ru'):
    return s.replace(A, '') if lang == 'ru' else s
def key(s): return s.lower().replace('ё', 'е')
WORD = {'ru': re.compile(r"[А-Яа-яЁё]+(?:-[А-Яа-яЁё]+)*"), 'es': re.compile(r"[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+"), 'it': re.compile(r"[A-Za-zÀÈÉÌÍÎÒÓÙÚàèéìíîòóùú]+['’]?")}
def tokens(lang, text):
    return [t.lower().replace('’', "'") for t in WORD[lang].findall(bare(text, lang))]
@functools.lru_cache(None)
def _tab(lang):
    t = collections.defaultdict(set)
    for l in open(f'{D}/lem_{lang}.txt', encoding='utf-8-sig'):
        p = l.rstrip('\n').lower().split('\t')
        if len(p) == 2: t[p[1]].add(p[0]); t[p[0]].add(p[0])
    return t
_m = None
def _ru(tok):
    global _m
    if _m is None:
        import pymorphy3; _m = pymorphy3.MorphAnalyzer()
    out = {key(tok)}
    for p in _m.parse(tok):
        if p.score >= .02 or len(out) < 2: out.add(key(p.normal_form))
    return out
ES_IRR = {'del': {'de', 'el'}, 'al': {'a', 'el'}, 'conmigo': {'con', 'yo', 'mí', 'me'}, 'contigo': {'con', 'tú', 'ti', 'te'}, 'consigo': {'con', 'sí', 'se'}}
ES_ART = {'la', 'los', 'las', 'lo'}; ES_CL = ['selo', 'sela', 'selos', 'selas', 'melo', 'mela', 'melos', 'melas', 'telo', 'tela', 'telos', 'telas', 'noslo', 'nosla', 'me', 'te', 'se', 'lo', 'la', 'le', 'los', 'las', 'les', 'nos', 'os']
IT_ART = {'del': 'di', 'dello': 'di', 'della': 'di', "dell'": 'di', 'dei': 'di', 'degli': 'di', 'delle': 'di', 'al': 'a', 'allo': 'a', 'alla': 'a', "all'": 'a', 'ai': 'a', 'agli': 'a', 'alle': 'a', 'dal': 'da', 'dallo': 'da', 'dalla': 'da', "dall'": 'da', 'dai': 'da', 'dagli': 'da', 'dalle': 'da', 'nel': 'in', 'nello': 'in', 'nella': 'in', "nell'": 'in', 'nei': 'in', 'negli': 'in', 'nelle': 'in', 'sul': 'su', 'sullo': 'su', 'sulla': 'su', "sull'": 'su', 'sui': 'su', 'sugli': 'su', 'sulle': 'su', 'col': 'con', 'coi': 'con'}
IT_CL = ['glielo', 'gliela', 'glieli', 'gliele', 'gliene', 'melo', 'mela', 'meli', 'mele', 'mene', 'telo', 'tela', 'teli', 'tele', 'tene', 'celo', 'cela', 'celi', 'cele', 'cene', 'velo', 'vela', 'veli', 'vele', 'vene', 'selo', 'sela', 'sene', 'mi', 'ti', 'ci', 'vi', 'si', 'lo', 'la', 'li', 'le', 'gli', 'ne']
IT_EL = {"l'": {'il', 'lo', 'la'}, "un'": {'un', 'uno'}, "c'": {'ci'}, "d'": {'di', 'da'}, "m'": {'mi'}, "t'": {'ti'}, "s'": {'si'}, "v'": {'vi'}, "n'": {'ne'}, "dov'": {'dove'}, "com'": {'come'}, "cos'": {'cosa'}, "quell'": {'quello'}, "quest'": {'questo'}, "quant'": {'quanto'}, "buon'": {'buono'}, "nient'": {'niente'}, "anch'": {'anche'}, "tutt'": {'tutto'}, "sant'": {'santo'}, "bell'": {'bello'}, "po'": {'poco', "po'"}, "mezz'": {'mezzo'}, "qualcos'": {'qualcosa'}, "senz'": {'senza'}}
_un = str.maketrans('áéíóú', 'aeiou')
@functools.lru_cache(400000)
def lemmas(lang, tok):
    """all possible dictionary forms (lower case) of one token; always contains the token itself"""
    if lang == 'ru': return frozenset(_ru(tok))
    t = _tab(lang); out = {tok} | t.get(tok, set())
    if lang == 'es':
        out |= ES_IRR.get(tok, set())
        for c in ES_CL:
            if tok.endswith(c) and len(tok) > len(c) + 1:
                b = tok[:-len(c)]
                for x in {b, b.translate(_un), b + 's' if c == 'nos' else b, b + 'd' if c == 'os' else b}:
                    ls = {l for l in t.get(x, ()) if l.endswith(('ar', 'er', 'ir', 'ír'))}
                    if ls: out |= ls
        import simplemma; out.add(simplemma.lemmatize(tok, lang='es').lower())
    else:
        if tok in IT_ART: out |= {IT_ART[tok], 'il'}
        if tok in IT_EL: out |= IT_EL[tok]
        if tok.endswith("'"): out.add(tok[:-1]); out |= t.get(tok[:-1], set())
        for c in IT_CL:
            if tok.endswith(c) and len(tok) > len(c) + 1:
                b = tok[:-len(c)]
                for x in {b, b + 'e', b + 're', b[:-1] if b[-1:] in 'mlcdtv' and len(b) > 2 else b, b + "'"}:
                    ls = {l for l in t.get(x, ()) if l.endswith(('are', 'ere', 'ire', 'rre'))}
                    if ls: out |= ls
        import simplemma; out.add(simplemma.lemmatize(tok, lang='it').lower())
    return frozenset(out)
_IT_IMP = re.compile(r"^(di|da|fa|sta|va)(mm|tt|cc|ll|gl|nn)")
_IT_V = {'di': 'dire', 'da': 'dare', 'fa': 'fare', 'sta': 'stare', 'va': 'andare'}
_lem0 = lemmas
@functools.lru_cache(400000)
def lemmas(lang, tok):
    out = set(_lem0(lang, tok))
    if lang == 'it':
        m = _IT_IMP.match(tok)
        if m and re.fullmatch(r"(di|da|fa|sta|va)(mm|tt|cc|ll|gl|nn)(i|o|a|e|elo|ela|eli|ele|ene|ilo|ila|ieli|ielo|iela|iene)", tok): out.add(_IT_V[m.group(1)])
    return frozenset(out)
