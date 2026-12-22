"""Small synthesised sound effects, 44.1 kHz mono, peak about 0.5. No samples from anywhere."""
import numpy as np
SR = 44100; rng = np.random.default_rng(7)
def T(d): return np.arange(int(d * SR)) / SR
def env(n, a=.004, r=8.0): t = np.arange(n) / SR; return np.minimum(1, t / a) * np.exp(-r * t)
def tone(f, d, r=8, a=.004, h=(1,)):
    t = T(d); f = np.broadcast_to(np.asarray(f, float), t.shape); ph = 2 * np.pi * np.cumsum(f) / SR; return sum(k * np.sin((i + 1) * ph) for i, k in enumerate(h)) * env(len(t), a, r)
def noise(d, lo, hi, r=10, a=.003):
    n = int(d * SR); X = np.fft.rfft(rng.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR); X[(f < lo) | (f > hi)] = 0; y = np.fft.irfft(X, n); return y / (np.abs(y).max() + 1e-9) * env(n, a, r)
def seq(*parts):
    L = max(int(t * SR) + len(y) for t, y in parts); o = np.zeros(L)
    for t, y in parts: i = int(t * SR); o[i:i + len(y)] += y
    return o
def mix(*ys): return seq(*[(0,y) for y in ys])
def pluck(f, d=.6, k=.996):
    n = int(SR / f); b = rng.uniform(-1, 1, n); o = np.empty(int(d * SR)); b = np.convolve(b, np.ones(4) / 4, 'same')
    for i in range(len(o)): o[i] = b[i % n]; b[i % n] = k * .5 * (b[i % n] + b[(i + 1) % n])
    return o
def make(n):
    if n == 'pop': y = tone(np.linspace(380, 900, int(.09 * SR)), .09, 26)
    elif n == 'click': y = mix(noise(.03, 1500, 7000, 120), .5 * tone(1800, .03, 140))
    elif n == 'ding': y = mix(tone(1318, .9, 5, h=(1, .35, .15)), .4 * tone(1976, .7, 7))
    elif n == 'door': y = seq((0, noise(.05, 300, 3000, 60) * .5), (.09, mix(tone(np.linspace(120, 70, int(.16 * SR)), .16, 18), noise(.12, 60, 700, 30) * .8)))
    elif n == 'knock': k = mix(tone(np.linspace(260, 150, int(.07 * SR)), .07, 45), .5 * noise(.05, 200, 1800, 70)); y = seq((0, k), (.17, k * .9), (.36, k))
    elif n == 'ring': b = mix(tone(880, .06, 3, h=(1, .4)), tone(1108, .06, 3)); y = seq(*[(i * .065, b if i % 2 else b * .7) for i in range(9)], *[(1.0 + i * .065, b if i % 2 else b * .7) for i in range(9)])
    elif n == 'buzz': t = T(.55); y = np.sign(np.sin(2 * np.pi * 150 * t)) * .4 * (np.sin(2 * np.pi * 11 * t) > -.4) * np.minimum(1, (0.55 - t) * 20); y = np.convolve(y, np.ones(24) / 24, 'same')
    elif n == 'boing': t = T(.6); y = tone(230 + 130 * np.exp(-4 * t) * np.sin(2 * np.pi * 9 * t), .6, 5, h=(1, .5, .25))
    elif n == 'whoosh': d = .42; t = T(d); y = noise(d, 300, 5200, 0) * np.sin(np.pi * t / d) ** 2
    elif n == 'crash': y = mix(noise(.8, 200, 9000, 7), seq((.05, tone(2300, .3, 14) * .3), (.14, tone(3100, .3, 16) * .3), (.26, tone(1900, .3, 14) * .25)))
    elif n == 'splash': y = mix(noise(.5, 500, 6000, 9), seq((.1, tone(np.linspace(500, 1100, int(.08 * SR)), .08, 25) * .4), (.22, tone(np.linspace(420, 900, int(.09 * SR)), .09, 25) * .35)))
    elif n == 'cheer': y = seq(*[(i * .04 + rng.uniform(0, .03), noise(.025, 900, 3800, 90) * rng.uniform(.3, 1)) for i in range(34)])
    elif n == 'gasp': d = .35; t = T(d); y = noise(d, 900, 4200, 0) * (t / d) ** 1.5 * np.minimum(1, (d - t) * 30)
    elif n == 'meow': d = .62; t = T(d); f = 520 + 330 * np.sin(np.pi * np.minimum(1, t / d * 1.15)) ** 1.3; y = tone(f, d, 0, .05, h=(1, .55, .4, .2)) * np.minimum(1, (d - t) * 9)
    elif n == 'bark': b = mix(tone(np.linspace(520, 260, int(.13 * SR)), .13, 14, h=(1, .8, .5, .4)), noise(.13, 400, 2600, 24) * .6); y = seq((0, b), (.24, b * .85))
    elif n == 'coin': y = seq((0, tone(1975, .09, 12, h=(1, .3))), (.075, tone(2637, .5, 8, h=(1, .3))))
    elif n == 'steps': s = noise(.07, 80, 900, 40); y = seq(*[(i * .21, s * (.8 if i % 2 else 1)) for i in range(4)])
    elif n == 'music':   # an old waltz from another room
        M = [(0, 659), (.42, 587), (.63, 523), (.84, 494), (1.26, 523), (1.68, 440), (2.52, 523), (2.94, 494), (3.15, 440), (3.36, 415), (3.78, 494), (4.2, 440)]; B = [(0, 220, 262, 330), (1.26, 220, 262, 330), (2.52, 208, 247, 330), (3.78, 220, 262, 330)]
        y = seq(*[(t, tone(f * (1 + .004 * np.sin(2 * np.pi * 5.5 * T(.75))), .75, 3.2, .02, h=(1, .5, .3, .15))) for t, f in M], *[(t, tone(b, .5, 6, h=(1, .4)) * .7) for t, b, c1, c2 in B], *[(t + .42 * k, .3 * mix(tone(c1, .3, 10), tone(c2, .3, 10))) for t, b, c1, c2 in B for k in (1, 2)])
        F = np.fft.rfft(y); fr = np.fft.rfftfreq(len(y), 1 / SR); F[(fr > 2600) | (fr < 180)] *= .08; y = np.fft.irfft(F, len(y)); y = y / np.abs(y).max() + .02 * rng.standard_normal(len(y)) * (rng.random(len(y)) > .97); y[-SR // 2:] *= np.linspace(1, 0, SR // 2)
    elif n == 'card': y = seq((0, pluck(523.25, .5)), (.07, pluck(659.25, .5)), (.14, pluck(783.99, .7)))
    elif n == 'open': y = seq((0, pluck(392, .5)), (.11, pluck(523.25, .5)), (.22, pluck(493.88, .4)), (.33, pluck(659.25, .8)))
    else: raise KeyError(n)
    return (y / (np.abs(y).max() + 1e-9) * .5).astype(np.float32)
GAIN = {'music': .3, 'pop': .35, 'click': .4, 'ding': .3, 'door': .7, 'knock': .7, 'ring': .28, 'buzz': .25, 'boing': .35, 'whoosh': .3, 'crash': .5, 'splash': .45, 'cheer': .4, 'gasp': .4, 'meow': .3, 'bark': .4, 'coin': .3, 'steps': .5, 'card': .3, 'open': .32}
_c = {}
def get(n):
    if n not in _c: _c[n] = make(n) * GAIN[n]
    return _c[n]
