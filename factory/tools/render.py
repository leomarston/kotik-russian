"""Voices and timing. python3 tools/render.py L DAY OUT [--only w03,e2] [--steps 8]
Writes OUT/dNN.json (events, words with times, lip-sync) and OUT/a/dNN/*.mp3. Every line is transcribed back and re-recorded when it was not understood."""
import sys, os, re, json, time, subprocess, unicodedata, argparse
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from vocab import *; import stage, sfx, sherpa_onnx
MD = os.environ.get('MODELS', '/home/claude/dl/models'); S = MD + '/sherpa-onnx-supertonic-3-tts-int8-2026-05-11/'; P = MD + '/sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8/'
SR = 44100; NT = int(os.environ.get('THREADS', os.cpu_count() or 2))
ap = argparse.ArgumentParser(); ap.add_argument('lang'); ap.add_argument('day', type=int); ap.add_argument('out'); ap.add_argument('--only', default=''); ap.add_argument('--steps', type=int, default=8); a = ap.parse_args()
L, N = a.lang, a.day; only = set(a.only.split(',')) - {''}
def skip(tag): return bool(only) and tag not in only and tag[0] + '*' not in only   # --only x* = just the extra clips
c = sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(supertonic=sherpa_onnx.OfflineTtsSupertonicModelConfig(duration_predictor=S + 'duration_predictor.int8.onnx', text_encoder=S + 'text_encoder.int8.onnx', vector_estimator=S + 'vector_estimator.int8.onnx', vocoder=S + 'vocoder.int8.onnx', tts_json=S + 'tts.json', unicode_indexer=S + 'unicode_indexer.bin', voice_style=S + 'voice.bin'), num_threads=NT, provider='cpu'), max_num_sentences=1)
TTS = sherpa_onnx.OfflineTts(c)
ASR = sherpa_onnx.OfflineRecognizer.from_transducer(encoder=P + 'encoder.int8.onnx', decoder=P + 'decoder.int8.onnx', joiner=P + 'joiner.int8.onnx', tokens=P + 'tokens.txt', num_threads=NT, model_type='nemo_transducer')
def norm(s):
    s = unicodedata.normalize('NFD', s.lower().replace('ё', 'е')); s = ''.join(ch for ch in s if unicodedata.category(ch) != 'Mn' or ch == '\u0306'); return re.findall(r'\w+', unicodedata.normalize('NFC', s))
def lev(x, y):
    d = list(range(len(y) + 1))
    for i, p in enumerate(x, 1):
        q = d[0]; d[0] = i
        for j, r in enumerate(y, 1): q, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, q + (p != r))
    return d[-1]
def trim(y):
    w = int(.01 * SR); e = np.sqrt(np.convolve(y * y, np.ones(w) / w, 'same')); th = max(e.max() * .02, 1e-4); i = np.where(e > th)[0]
    if not len(i): return y
    return y[max(0, i[0] - int(.02 * SR)):min(len(y), i[-1] + int(.06 * SR))]
def resample(y, k):   # k > 1: higher and shorter
    n = int(len(y) / k); return np.interp(np.arange(n) * k, np.arange(len(y)), y).astype(np.float32)
def speak(text, voice, speed, pitch):
    k = 2 ** (pitch / 12); g = sherpa_onnx.GenerationConfig(); g.sid = voice; g.num_steps = STEPS[0]; g.speed = max(.5, speed / k); g.extra = {'lang': L}
    o = TTS.generate(text, g); y = np.array(o.samples, dtype=np.float32)
    if k != 1: y = resample(y, k)
    y = trim(y); r = np.sqrt(np.mean(y[np.abs(y) > .01] ** 2)) if (np.abs(y) > .01).any() else 1; y = y * (.11 / r); m = np.abs(y).max()
    return y * (.89 / m) if m > .89 else y
def hear(y):
    pad = np.zeros(int(.25 * SR), np.float32); x = np.concatenate([pad, y, pad]); s = ASR.create_stream(); s.accept_waveform(SR, x); ASR.decode_stream(s); r = s.result; ws = []
    for t, tm in zip(r.tokens, r.timestamps):
        if t.startswith((' ', '▁')) or not ws: ws.append([t.strip(' ▁'), tm - .25])
        else: ws[-1][0] += t
    return r.text, ws
STEPS = [a.steps]
report = []
NUMW = {'es': 'cero uno una un dos tres cuatro cinco seis siete ocho nueve diez once doce trece quince veinte treinta cuarenta cincuenta sesenta setenta ochenta noventa cien ciento mil millon millones doscientos doscientas primero primera segundo',
 'it': 'zero uno una un due tre quattro cinque sei sette otto nove dieci undici dodici venti trenta quaranta cinquanta sessanta settanta ottanta novanta cento mila mille milione milioni primo prima secondo',
 'ru': 'ноль один одна одно два две три четыре пять шесть семь восемь девять десять двадцать тридцать сорок пятьдесят сто двести тысяча тысячи тысяч миллион миллиона миллионов первый первая второй двух трех'}
NUMS = set(NUMW[L].split())
def fair(want, heard):   # "3 euro" and "tre euro" are the same thing heard
    w, h = norm(want), norm(heard)
    if any(re.search(r'\d', x) for x in h): h = [x for x in h if not re.search(r'\d', x) and x not in NUMS]; w = [x for x in w if x not in NUMS]
    return ''.join(w), ''.join(h)
SAME = {'see': 'si', 'c': 'si', 'sea': 'si', 'two': 'tu', 'too': 'tu', 'to': 'tu', 'yes': 'yo', 'k': 'que', 'okay': 'que', 'ok': 'que', 'key': 'chi', 'ma': 'ma', 'know': 'no', 'nah': 'na', 'e': 'e', 'eh': 'e'}   # one-syllable lines are often written down as English
def record(text, voice, speed, pitch, tag):
    want = norm(text); j = ''.join(want); best = None
    for n in range(8 if len(j) > 3 else 2):   # the voice sometimes babbles on one wording: then nudge the punctuation, the speed, the steps
        tx = [text, text, text, re.sub(r'\.$', '!', text), text.replace('. ', ', '), text.rstrip('.!?…') + ' …', text.replace(',', ''), text + ' '][n]; STEPS[0] = a.steps + (0 if n < 5 else 6)
        y = speak(tx, voice, speed * [1, 1, 1.04, .95, .97, .92, 1.06, .88][n], pitch); h, ws = hear(y); got = SAME.get(''.join(norm(h)), ''.join(norm(h))) if len(j) < 4 else ''.join(norm(h)); fw, fh = fair(text, h); cer = lev(j, got) / max(1, len(j)) if fw == j else lev(fw, fh) / max(1, len(j)); dur = len(y) / SR; cps = len(j) / dur
        bad = cer + (0 if 4 < cps < 26 or len(j) < 5 else .5)
        if best is None or bad < best[0]: best = (bad, y, ws, h)
        if bad <= (.0 if len(j) > 7 else .2): break
    if best[0] > .15: report.append({'at': tag, 'want': text, 'heard': best[3], 'err': round(best[0], 2)})
    return best[1], best[2]
VOW = {'а': (1, .5, 0), 'a': (1, .5, 0), 'я': (1, .55, 0), 'e': (.65, .8, 0), 'е': (.65, .8, 0), 'э': (.65, .8, 0), 'i': (.35, .95, 0), 'и': (.35, .95, 0), 'ы': (.4, .85, 0), 'o': (.7, .3, .8), 'о': (.7, .3, .8), 'ё': (.7, .3, .8), 'u': (.4, .1, 1), 'у': (.4, .1, 1), 'ю': (.4, .1, 1), 'y': (.35, .8, 0)}
LAB = set('mbpмбп')
def timing(text, y, ws):
    """times of each written word from what the recogniser heard; gaps are filled by length"""
    W = text.split(); D = len(y) / SR; A_ = [''.join(norm(w)) for w in W]; H = [(''.join(norm(w)), t) for w, t in ws if norm(w)]
    n, m = len(A_), len(H); M = np.zeros((n + 1, m + 1)); M[:, 0] = np.arange(n + 1); M[0, :] = np.arange(m + 1); sim = lambda p, q: lev(p, q) / max(len(p), len(q), 1)
    for i in range(1, n + 1):
        for k in range(1, m + 1): M[i, k] = min(M[i - 1, k] + .8, M[i, k - 1] + .8, M[i - 1, k - 1] + sim(A_[i - 1], H[k - 1][0]))
    st = [None] * n; i, k = n, m
    while i and k:
        if M[i, k] == M[i - 1, k - 1] + sim(A_[i - 1], H[k - 1][0]):
            if sim(A_[i - 1], H[k - 1][0]) < .7: st[i - 1] = H[k - 1][1]
            i -= 1; k -= 1
        elif M[i, k] == M[i - 1, k] + .8: i -= 1
        else: k -= 1
    ln = [max(1, len(x)) + 1 for x in A_]; cum = np.concatenate([[0], np.cumsum(ln)]) / sum(ln) * D; st[0] = 0 if n else None; an = [(i, max(0, min(D - .05, s))) for i, s in enumerate(st) if s is not None] + [(n, D)]; out = np.zeros(n + 1)
    for (i0, t0), (i1, t1) in zip(an, an[1:]):
        t1 = max(t1, t0 + .04)
        for i in range(i0, i1 + 1): out[i] = t0 + (t1 - t0) * ((cum[i] - cum[i0]) / max(1e-6, cum[i1] - cum[i0]))
    out = np.maximum.accumulate(out)
    w = int(.012 * SR); e = np.sqrt(np.convolve(y * y, np.ones(w) / w, 'same')); th = e.max() * .06; r = []
    for i in range(n):   # the end of a word is where the sound drops, not where the next one starts
        s0, s1 = out[i], max(out[i + 1], out[i] + .06); q = e[int(s0 * SR):int(s1 * SR)]; z = np.where(q > th)[0]; r.append([W[i], round(float(s0), 2), round(float(s0 + (z[-1] / SR if len(z) else s1 - s0)), 2)])
    return r
def lips(y, ws):
    n = int(np.ceil(len(y) / SR * 20)) + 1; h = SR // 20; z = np.concatenate([y, np.zeros(3 * h)]); e = np.array([np.sqrt(np.mean(z[i * h:(i + 1) * h] ** 2) + 1e-12) for i in range(n)]); e = np.clip(e / (np.percentile(e, 92) + 1e-6), 0, 1) ** .7; O, Wd, Rd = np.zeros(n), np.full(n, .5), np.zeros(n)
    for w, s, t in ws:
        ch = [q for q in unicodedata.normalize('NFC', bare(w, 'ru').lower()) if q.isalpha()]; ch = [unicodedata.normalize('NFD', q)[0] if q not in 'ёй' else q for q in ch]; wt = [1.5 if q in VOW else .8 for q in ch]; tot = sum(wt) or 1; p = s
        for q, g in zip(ch, wt):
            d = (t - s) * g / tot
            for f in range(int(p * 20), min(n, int(np.ceil((p + d) * 20)))):
                if q in VOW: O[f] = max(O[f], VOW[q][0]); Wd[f] = VOW[q][1]; Rd[f] = VOW[q][2]
                elif q in LAB: O[f] = -1
                else: O[f] = max(O[f], .3)
            p += d
    O = np.where(O < 0, .03, O * (.25 + .85 * e)) * (e > .12); return ''.join(str(int(np.clip(round(v * 9), 0, 9))) for A1 in (O, Wd, Rd) for v in A1)
CAST = load(L, 'cast.json'); C = CAST['cast']; NV = CAST['narrator']; base = .86 if N <= 3 else .9 if N <= 7 else .95 if N <= 14 else 1.0
if L == 'ru': import ru_stress
def say(text, who, tag, k=1.0):
    v = C.get(who) or NV; t = text
    if L == 'ru': text = ru_stress.mark(text)
    y, ws = record(text if re.search(r'[.!?…]$', text) else text + '.', v['voice'], base * v.get('speed', 1) * k, v.get('pitch', 0), tag); w = timing(text, y, ws); return {'t': text, 'y': y, 'w': w, 'm': lips(y, w)}
import owner
def line(r, s, who, en, **k): return {'i': owner.ids(L, r['t']), 'who': who, 't': r['t'], 'en': en, 's': round(s, 3), 'e': round(s + len(r['y']) / SR, 3), 'w': [[w, round(s + p, 2), round(s + q, 2)] for w, p, q in r['w']], 'm': r['m'], **k}
class Mix:
    def __init__(s): s.b = np.zeros(SR * 5, np.float32); s.n = 0
    def add(s, y, t, g=1.0):
        i = int(t * SR); e = i + len(y)
        if e > len(s.b): s.b = np.concatenate([s.b, np.zeros(max(e - len(s.b), len(s.b)), np.float32)])
        s.b[i:e] += y * g; s.n = max(s.n, e)
    def save(s, f, T):
        n = max(int(T * SR), s.n); y = np.zeros(n, np.float32); y[:min(n, len(s.b))] = s.b[:n]; y = np.tanh(y * 1.05) * .95; os.makedirs(os.path.dirname(f), exist_ok=True)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ar', '32000', '-b:a', '48k', '-write_xing', '0', f], input=y.tobytes(), check=True); return round(n / SR, 2)
def scene(sc, tag, wc):
    sp = [x for x in sc['say'] if 't' in x]; R_ = [say(x['t'], x['who'], f'{tag}/{i+1}') for i, x in enumerate(sp)]
    ev, spans, T = stage.build(L, sc, lambda k, x: len(R_[k]['y']) / SR, word_clip=wc, tail=.45 if wc else .9); m = Mix()
    for r, (s, e) in zip(R_, spans): m.add(r['y'], s)
    for e in ev:
        if e['a'] == 'sfx': m.add(sfx.get(e['f']), e['t'])
        elif e['a'] == 'prop' and e['t'] > .2: m.add(sfx.get('pop'), e['t'], .5)
        elif e['a'] == 'cut': m.add(sfx.get('whoosh'), max(0, e['t'] - .1), .7)
    return m, [e for e in ev if e['a'] != 'sfx'], [line(r, s, x['who'], x['en'], **{k: 1 for k in ('off', 'anon') if x.get(k)}) for r, (s, _), x in zip(R_, spans, sp)], T
D = load(L, f'day{N:02d}.json'); PL = next(d for d in plan(L)['days'] if d['n'] == N); of = f'{a.out}/d{N:02d}.json'
old = json.load(open(of)) if only and os.path.exists(of) else None; res = {'n': N, 'title': PL['title'], 'blocks': []}; k = xk = 0; EXTRA = []
for n_ in range(1, 6):
    try: EXTRA += [x for x in load(L, f'extra{n_}.json') if x['day'] == N]
    except FileNotFoundError: pass
t0 = time.time(); total = 0
for bi, b in enumerate(D['blocks']):
    B = {'words': [], 'ep': None}
    for w in b['words']:
        k += 1; tag = f'w{k:02d}'; f = f'a/d{N:02d}/{tag}.mp3'
        if skip(tag): B['words'].append(old['blocks'][bi]['words'][len(B['words'])]); continue
        W = words(L)[w['id']]; m, ev, ls, T = scene(w['clip'], tag, True); card = round(T, 2); m.add(sfx.get('card'), card); x = say(W['show'], None, tag + '/word', .82); s1 = card + .42; m.add(x['y'], s1); s2 = s1 + len(x['y']) / SR + .75; m.add(x['y'], s2); end = round(s2 + len(x['y']) / SR + .7, 2)
        mo = []; t = end + .3; who = [q for q in w['clip']['cast'] if q in C] or list(C)[:2]
        for j, (tx, en) in enumerate(w['more']):
            p = who[j % len(who)] if j < 2 else sorted(C)[(k * 7 + j) % len(C)]; r = say(tx, p, f'{tag}/more{j+1}'); m.add(r['y'], t); mo.append(line(r, t, p, en)); t = round(t + len(r['y']) / SR + .5, 2)
        total += m.save(f'{a.out}/{f}', t); B['words'].append({'id': w['id'], 'show': ru_stress.mark(W['show']) if L == 'ru' else W['show'], 'en': W['en'], 'note': W['note'], 'pos': W['pos'], 'pic': W['pic'], 'a': f, 'ev': ev, 'lines': ls, 'card': card, 'say': [round(s1, 2), round(s2, 2), round(len(x['y']) / SR, 2)], 'end': end, 'more': mo})
    tag = f'e{bi+1}'; f = f'a/d{N:02d}/{tag}.mp3'
    if skip(tag): B['ep'] = old['blocks'][bi]['ep']
    else:
        e = b['ep']; m, ev, ls, T = scene(e, tag, False); m.add(sfx.get('open'), 0, .8); q = e['ask']; r = say(q['q'], None, tag + '/ask'); qs = round(T + .3, 2); m.add(r['y'], qs); z = say(q['a'][0], None, tag + '/answer'); zs = round(qs + len(r['y']) / SR + .5, 2); m.add(z['y'], zs)
        total += m.save(f'{a.out}/{f}', zs + len(z['y']) / SR + .3); mk = ru_stress.mark if L == 'ru' else (lambda s: s)
        B['ep'] = {'title': {'t': mk(e['title']['t']), 'en': e['title']['en']}, 'a': f, 'ev': ev, 'lines': ls, 'end': T, 'ask': {'q': line(r, qs, None, q['en']), 'a': [mk(q['a'][0]), q['a'][1]], 'no': [[mk(x), y] for x, y in q['no']], 'say': [zs, round(len(z['y']) / SR, 2)]}}
    B['extra'] = []
    for x in [x for x in EXTRA if x['block'] == bi + 1]:
        xk += 1; tag = f'x{xk:02d}'; f = f'a/d{N:02d}/{tag}.mp3'
        if skip(tag): B['extra'] = (old['blocks'][bi].get('extra') or []); continue
        m, ev, ls, T = scene(x['clip'], tag, False); total += m.save(f'{a.out}/{f}', T); B['extra'].append({'id': x['id'], 'a': f, 'ev': ev, 'lines': ls, 'end': T})
    res['blocks'].append(B); print(f'{L} day {N} block {bi+1} done, {total:.0f} s of audio in {time.time()-t0:.0f} s', flush=True)
try: LT = load(L, 'letters.json').get(str(N))
except FileNotFoundError: LT = None
if LT:
    res['letters'] = []
    for j, l in enumerate(LT):
        f = f'a/d{N:02d}/l{j+1:02d}.mp3'
        if skip(f'l{j+1:02d}'): res['letters'].append(old['letters'][j]); continue
        m = Mix(); m.add(sfx.get('pop'), .15); x = say(l['w'], None, f'letter {l["up"]}', .8); t1 = .5; m.add(x['y'], t1); t2 = t1 + len(x['y']) / SR + .8; m.add(x['y'], t2); T = round(t2 + len(x['y']) / SR + .5, 2); m.save(f'{a.out}/{f}', T); res['letters'].append({**l, 'a': f, 'at': .15, 'end': T})
json.dump(res, open(of, 'w'), ensure_ascii=False, separators=(',', ':')); json.dump(report, open(os.path.join(os.environ.get('REPORTS', '/tmp'), f'{L}{N:02d}.report.json'), 'w'), ensure_ascii=False, indent=1)
print('unclear lines:', len(report)); [print('  ', r) for r in report[:40]]
