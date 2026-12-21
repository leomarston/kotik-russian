import sys as _sys, os as _os
_sys.path.insert(0, _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__))) if _os.path.basename(_os.path.dirname(_os.path.abspath(__file__))) in ('naturalness', 'wordlist') else _os.path.dirname(_os.path.abspath(__file__)))
from paths import ROOT, REPO, DATA, DAYS, NAT, WORDS

import sys, pickle
sys.path.insert(0, f'{NAT}')
from detector_core import mask, split
vec, clf = pickle.load(open(f'{NAT}/detector.pkl', 'rb'))
for f in sys.argv[1:]:
    ls = [l.split('\t')[0].split(':', 1)[1].strip() for l in open(f, encoding='utf-8').read().splitlines() if l.strip()]
    ss = split(ls); p = clf.predict_proba(vec.transform([mask(x) for x in ss]))[:, 1]
    print('==', f.split('/')[-1]); print('  ' + ' | '.join(f'{v:.2f} {x}' for x, v in zip(ss, p)))
