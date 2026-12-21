import re, random, json, pickle, sys
import numpy as np
import pymorphy3
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score, accuracy_score
from load import app_sents, tatoeba, taiga_social, subtitles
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
ok = lambda s: 1 <= len(re.findall(r'[а-яё]+', s.lower())) <= 20
app = [(e, y) for e, t in app_sents() for y in split([t]) if ok(y)]
eps = sorted({e for e, _ in app}); random.shuffle(eps)
test_eps = set(eps[:len(eps)//5])
human = [y for y in split(tatoeba(25000) + taiga_social() + subtitles(40000)) if ok(y)]
random.shuffle(human); cut = len(human)//5
Xtr = [mask(t) for e, t in app if e not in test_eps] + [mask(s) for s in human[cut:]]
ytr = [1]*sum(1 for e,_ in app if e not in test_eps) + [0]*len(human[cut:])
Xte = [mask(t) for e, t in app if e in test_eps] + [mask(s) for s in human[:cut]]
yte = [1]*sum(1 for e,_ in app if e in test_eps) + [0]*cut
vec = TfidfVectorizer(ngram_range=(1,3), min_df=3, token_pattern=r'\S+', sublinear_tf=True)
clf = LogisticRegression(max_iter=2000, class_weight='balanced', C=2.0)
clf.fit(vec.fit_transform(Xtr), ytr)
p = clf.predict_proba(vec.transform(Xte))[:,1]
print('per sentence: accuracy', round(accuracy_score(yte, p>0.5),3), 'AUC', round(roc_auc_score(yte, p),3))
# per story vs per 10-sentence human chunk
from collections import defaultdict
st = defaultdict(list)
for (e, t), pr in zip([(e,t) for e,t in app if e in test_eps], p[:sum(yte)]): st[e].append(pr)
hp = p[sum(yte):]; chunks = [hp[i:i+10].mean() for i in range(0, len(hp)-9, 10)]
sp = [np.mean(v) for v in st.values()]
y2 = [1]*len(sp) + [0]*len(chunks); p2 = sp + chunks
print('per text (story vs 10 human sentences): accuracy', round(accuracy_score(y2, np.array(p2)>0.5),3), 'AUC', round(roc_auc_score(y2, p2),3), ' stories', len(sp), 'human chunks', len(chunks))
fn = np.array(vec.get_feature_names_out()); co = clf.coef_[0]; o = np.argsort(co)
print('MOST "APP-LIKE":', list(fn[o[-30:]][::-1]))
print('MOST "HUMAN-LIKE":', list(fn[o[:30]]))
pickle.dump((vec, clf), open('detector.pkl','wb'))
# calibrate: threshold that 95% of human 10-sentence chunks pass
thr = float(np.percentile(chunks, 95))
print('human chunks: median score', round(float(np.median(chunks)),3), ' 95th percentile (pass line)', round(thr,3))
print('app stories: median score', round(float(np.median(sp)),3), ' share of app stories that would pass:', round(float(np.mean(np.array(sp) <= thr)),3))
json.dump({'pass_line': thr}, open('calibration.json','w'))
