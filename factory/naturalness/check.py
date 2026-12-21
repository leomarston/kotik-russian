"""Naturalness check for writer output. Usage: python3 check.py script.txt  (one line of dialogue/narration per line)
Scores the text against real human Russian (Tatoeba 2021 + Taiga social media, all written before AI tools)
and flags the habits that made the old app text sound robotic."""
import sys, re, json, pickle, statistics
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from detector_core import mask, split
vec, clf = pickle.load(open(__file__.rsplit('/', 1)[0] + '/detector.pkl', 'rb'))
PASS = json.load(open(__file__.rsplit('/', 1)[0] + '/calibration.json'))['pass_line']
FORMULAS = ['до сих пор','никто не знает','на самом деле','но это не','так и не','и вдруг','три часа ночи','как ни в чём не бывало',
            'и это не шутка','с тех пор','всё это время','на следующий день','что вы сделали','что мы сделали','а ты понял','а ты знал']
W = lambda s: re.findall(r'[а-яё]+', s.lower())
def check(lines):
    sents = split(lines); n = max(len(sents), 1)
    score = float(clf.predict_proba(vec.transform([mask(s) for s in sents]))[:, 1].mean())
    L = [len(W(s)) for s in sents]
    stats = {
        'ending with !': sum(s.endswith('!') for s in sents) / n,
        'with ?!': sum('?!' in s or '!?' in s for s in sents) / n,
        'quotes in narration': sum('"' in s for s in sents) / n,
        'starting А/Но/И': sum((W(s) or [''])[0] in ('а', 'но', 'и') for s in sents) / n,
    }
    LIM = json.load(open(__file__.rsplit('/', 1)[0] + '/rule_limits.json'))
    problems = [f'{k}: {v:.0%} (real people stay at or under {LIM[k]:.0%})' for k, v in stats.items() if v > LIM[k] + 1e-9]
    if len(L) >= 6 and statistics.pstdev(L) < LIM['length spread (min)']:
        problems.append(f'sentence lengths too even (spread {statistics.pstdev(L):.1f}): mix very short and longer lines')
    if score > PASS: problems.append(f'overall style reads machine-made ({score:.2f}, real people score under {PASS:.2f})')
    low = ' '.join(lines).lower().replace('ё', 'е')
    warnings = [f'stock phrase: "{f}"' for f in FORMULAS if f.replace('ё', 'е') in low]
    return {'passes': not problems, 'robot_score': round(score, 2), 'pass_line': round(PASS, 2), 'problems': problems, 'warnings': warnings}
if __name__ == '__main__':
    print(json.dumps(check([l for l in open(sys.argv[1], encoding='utf-8').read().splitlines() if l.strip()]), ensure_ascii=False, indent=1))
