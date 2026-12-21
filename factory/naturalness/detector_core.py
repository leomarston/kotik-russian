import re, random, json, pickle, sys
import numpy as np
import pymorphy3
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score, accuracy_score
random.seed(0)
m = pymorphy3.MorphAnalyzer(); cache = {}
FUNC_POS = {'NPRO','PREP','CONJ','PRCL','INTJ','PRED'}
TOK = re.compile(r'[а-яёa-z]+(?:-[а-яё]+)?|\d+|\.\.\.|[!?.,:;"()-]', re.I)
SPLIT = re.compile(r'(?<=[.!?…])\s+(?=[«"А-ЯЁA-Z—-])')
def norm(s):
    s = s.replace('«','"').replace('»','"').replace('“','"').replace('”','"').replace('„','"')
    s = re.sub(r'\s[—–-]\s', ' - ', s); s = s.replace('…','...').replace('ё','е').replace('Ё','Е')
    s = re.sub(r'[()]', '', s); s = re.sub(r'([!?])\1+', r'\1', s); s = re.sub(r'\.{4,}', '...', s)
    return s
def split(lines):
    out = []
    for x in lines:
        for y in SPLIT.split(norm(x)):
            if y.strip(): out.append(y.strip())
    return out
def mask(s):
    """Keep function words and punctuation, replace content words by their part of speech: style without topic."""
    out = []
    for t in TOK.findall(s.lower()):
        if not t[0].isalnum(): out.append(t); continue
        if t.isdigit(): out.append('NUMR'); continue
        if t not in cache:
            p = m.parse(t)[0]; pos = str(p.tag.POS)
            if pos == 'None': pos = 'NOUN'
            if pos in ('PRTF','PRTS'): pos = 'ADJF'
            cache[t] = t if pos in FUNC_POS or t in ('это','вот','ну','же','ведь','уж','так','как','ещё','уже','тоже','просто','даже','вообще','типа','очень') else pos
        out.append(cache[t])
    return ' '.join(out)
