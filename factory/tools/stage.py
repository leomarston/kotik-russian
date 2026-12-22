"""Turns a written scene (see SPEC.md) into timed events for the drawing engine. Also the validator of the staging language."""
import json, re, os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INV = json.load(open(R + '/data/inventory.json'))
SLOTS = 'LL L CL C CR R RR OFFL OFFR'.split()
MOODS = 'neutral happy sad angry surprised scared sleepy love thinking smug confused'.split()
GESTS = 'rest wave point raise shrug hips chest phone cover clap'.split()
FX = 'hearts splash stars confetti sweat anger question exclaim zzz notes poof sparkle dust'.split()
SFX = 'music pop ding door knock ring boing whoosh crash splash click buzz cheer gasp meow bark coin steps'.split()
TIMES = 'day evening night morning'.split(); WEATHER = 'none rain snow'.split()
SIMPLE = {'jump': .5, 'shake': .5, 'nod': .6, 'no': .7, 'spin': .7, 'laugh': 1.5, 'cry': 2.2, 'dance': 2.4, 'sleep': .4, 'wake': .4, 'fall': .5, 'faint': .7}
OUT = {'street', 'park', 'busstopset', 'station', 'dacha', 'forest', 'beach', 'market', 'plaza', 'piazza', 'vicolo', 'patio', 'balcony'}
AUTO_SFX = {'door': 'door'}
class Bad(Exception): pass
def actors(lang): return set(INV['actors']) | set(INV.get('new_actors_' + lang, {}))
def sets_(): return set(INV['sets']) | set(INV['new_sets'])
def props_(): return set(INV['props'])
def is_prop(p): return p in props_() or re.fullmatch(r'(num|word|clock|color):.+', p or '') is not None
def parse_prop(s, n=0):
    """[ID=]PROP@SLOT[*S] [on:ID] [how]"""
    parts = s.split(); head = parts[0]; on = how = None
    for x in parts[1:]:
        if x.startswith('on:'): on = x[3:]
        elif x in ('pop', 'drop', 'slide'): how = x
        else: raise Bad(f'prop "{s}": what is "{x}"?')
    m = re.fullmatch(r'(?:([\w-]+)=)?([\w:.\-]+?)(?:@(\w+))?(?:\*([\d.]+))?', head)
    if not m: raise Bad(f'prop "{s}": write [id=]prop@SLOT[*size] [on:id] [pop|drop|slide]')
    i, p, at, sc = m.groups()
    if not is_prop(p): raise Bad(f'no prop called "{p}"')
    if at and at not in SLOTS: raise Bad(f'prop "{s}": slot {at}')
    if not at and not on: raise Bad(f'prop "{s}": needs @SLOT or on:ID')
    e = {'id': i or p, 'p': p}
    if at: e['at'] = at
    if sc:
        e['s'] = float(sc)
        if not .2 <= e['s'] <= 4: raise Bad(f'prop "{s}": size {sc} (0.2–4)')
    if on: e['on'] = on
    if how: e['how'] = how
    return e
class Scene:
    """walks through a scene keeping track of who and what is there"""
    def __init__(s, lang, sc):
        s.L = lang; s.ev = []; s.A = actors(lang); s.open(sc, 0, 'scene')
    def open(s, sc, t, a):
        if sc.get('set') not in sets_(): raise Bad(f'no set called "{sc.get("set")}"')
        if sc.get('time', 'day') not in TIMES: raise Bad(f'time {sc.get("time")}')
        if sc.get('weather', 'none') not in WEATHER: raise Bad(f'weather {sc.get("weather")}')
        s.cast = {}; s.props = {}; s.hold = {}
        used = {}
        for w, at in (sc.get('cast') or {}).items():
            if w not in s.A: raise Bad(f'no actor called "{w}"')
            if at not in SLOTS: raise Bad(f'{w}: slot {at}')
            if at in used and not at.startswith('OFF'): raise Bad(f'{w} and {used[at]} both stand at {at}')
            used[at] = w; s.cast[w] = at
        P = []
        for x in sc.get('props') or []:
            e = parse_prop(x)
            if e['id'] in s.props: raise Bad(f'two props with the id {e["id"]}: give one its own id, like my={e["p"]}@C')
            if e.get('on') and e['on'] not in s.props: raise Bad(f'prop "{x}": nothing with id {e["on"]} is there yet (list it first)')
            s.props[e['id']] = e; P.append(e)
        s.set = sc['set']; s.ev.append({'a': a, 't': t, 'set': sc['set'], 'time': sc.get('time', 'day'), 'weather': sc.get('weather', 'none'), 'cast': dict(s.cast), 'props': P})
    def who(s, w):
        if w not in s.cast: raise Bad(f'{w} is not in this scene (put them in cast, e.g. at OFFL, first)')
        return w
    def thing(s, i):
        if i not in s.cast and i not in s.props: raise Bad(f'"{i}" is neither a person nor a prop in this scene')
        return i
    def do(s, cmd, t):
        """one command string at time t; returns how long it takes"""
        p = cmd.split(); v = p[0]; a = p[1:]; E = lambda **k: s.ev.append({'a': v, 't': round(t, 3), **k})
        def need(n):
            if len(a) < n: raise Bad(f'"{cmd}": something is missing')
        if v == 'mood':
            need(2); s.who(a[0])
            if a[1] not in MOODS: raise Bad(f'"{cmd}": moods are {" ".join(MOODS)}')
            E(who=a[0], m=a[1], d=.12)
        elif v == 'gest':
            need(2); s.who(a[0])
            if a[1] not in GESTS: raise Bad(f'"{cmd}": gestures are {" ".join(GESTS)}')
            E(who=a[0], g=a[1], d=.2)
        elif v == 'look':
            need(2); s.who(a[0])
            if a[1] not in ('cam', 'left', 'right', 'up', 'down'): s.thing(a[1])
            E(who=a[0], at=a[1], d=.15)
        elif v == 'hold':
            need(2); s.who(a[0]); q = None if a[1] == 'none' else a[1]
            if q and not is_prop(q): raise Bad(f'"{cmd}": no prop called {q}')
            s.hold[a[0]] = q; E(who=a[0], p=q, d=.1)
        elif v in ('eat', 'drink'):
            need(1); s.who(a[0])
            if not s.hold.get(a[0]): raise Bad(f'"{cmd}": {a[0]} holds nothing; write "hold {a[0]} PROP" before it')
            E(who=a[0], d=1.4)
            if v == 'eat': s.hold[a[0]] = None
            return 1.4
        elif v == 'enter':
            need(2)
            if a[0] not in s.A: raise Bad(f'no actor called "{a[0]}"')
            if a[1] not in SLOTS or a[1].startswith('OFF'): raise Bad(f'"{cmd}": slot')
            how = a[2] if len(a) > 2 else 'walk'
            if how not in ('walk', 'hop', 'slide', 'drop', 'pop'): raise Bad(f'"{cmd}": walk hop slide drop or pop')
            for w, at in s.cast.items():
                if w != a[0] and at == a[1]: raise Bad(f'"{cmd}": {w} already stands at {at}')
            frm = 'left' if s.cast.get(a[0]) == 'OFFL' else 'right' if s.cast.get(a[0]) == 'OFFR' else 'left' if SLOTS.index(a[1]) < 3 else 'right'
            s.cast[a[0]] = a[1]; d = {'walk': .95, 'hop': 1.0, 'slide': .5, 'drop': .6, 'pop': .3}[how]; E(who=a[0], at=a[1], how=how, d=d, **{'from': frm}); return d
        elif v == 'exit':
            need(2); s.who(a[0])
            if a[1] not in ('left', 'right', 'poof', 'down'): raise Bad(f'"{cmd}": left right poof or down')
            s.cast[a[0]] = 'OFFL' if a[1] == 'left' else 'OFFR'; E(who=a[0], to=a[1], d=.9); return .9
        elif v == 'move':
            need(2); s.who(a[0])
            if a[1] not in SLOTS: raise Bad(f'"{cmd}": slot')
            for w, at in s.cast.items():
                if w != a[0] and at == a[1] and not at.startswith('OFF'): raise Bad(f'"{cmd}": {w} already stands at {at}')
            s.cast[a[0]] = a[1]; E(who=a[0], at=a[1], d=.8); return .8
        elif v in SIMPLE: need(1); s.who(a[0]); E(who=a[0], d=SIMPLE[v]); return SIMPLE[v]
        elif v == 'prop':
            e = parse_prop(' '.join(a))
            if e['id'] in s.props: raise Bad(f'"{cmd}": id {e["id"]} is already there')
            if e.get('on') and e['on'] not in s.props: raise Bad(f'"{cmd}": nothing with id {e["on"]}')
            s.props[e['id']] = e; E(**{'how': 'pop', **e}, d=.35); return .35
        elif v == 'unprop':
            need(1)
            if a[0] not in s.props: raise Bad(f'"{cmd}": no such prop here')
            del s.props[a[0]]; E(id=a[0], how='poof' if 'poof' in a else 'fade', d=.25)
        elif v == 'swap':
            need(2)
            if a[0] not in s.props: raise Bad(f'"{cmd}": no such prop here')
            if not is_prop(a[1]): raise Bad(f'"{cmd}": no prop called {a[1]}')
            E(id=a[0], p=a[1], d=.3)
        elif v == 'think':
            need(2); s.who(a[0]); ps = a[1].split(',')
            for q in ps:
                if not is_prop(q): raise Bad(f'"{cmd}": no prop called {q}')
            if len(ps) > 3: raise Bad(f'"{cmd}": at most 3')
            E(who=a[0], p=ps, d=.1, end=round(t + 2.6, 3))
        elif v == 'cam':
            need(1)
            if a[0] == 'wide': E(z='wide', d=0)
            else:
                need(2); s.thing(a[0])
                if a[1] not in ('mid', 'close', 'xclose'): raise Bad(f'"{cmd}": mid close xclose')
                E(on=a[0], z=a[1], d=0)
        elif v == 'fx':
            need(2); s.thing(a[1])
            if a[0] not in FX: raise Bad(f'"{cmd}": effects are {" ".join(FX)}')
            E(f=a[0], on=a[1], d=.1)
        elif v == 'time':
            if a[:1] and a[0] in TIMES: E(v=a[0], d=.2)
            else: raise Bad(f'"{cmd}"')
        elif v == 'weather':
            if a[:1] and a[0] in WEATHER: E(v=a[0], d=.2)
            else: raise Bad(f'"{cmd}"')
        elif v == 'sfx':
            if a[:1] and a[0] in SFX: E(f=a[0], d=.1)
            else: raise Bad(f'"{cmd}": sounds are {" ".join(SFX)}')
        else: raise Bad(f'unknown command "{cmd}"')
        return .15
def onstage(s): return [w for w, at in s.cast.items() if not at.startswith('OFF')]
def build(lang, sc, dur, lead=.35, gap=.32, tail=.9, word_clip=False):
    """dur(i, line) -> seconds of speech of spoken line i. Returns (events, [(start,end) per spoken line], total length)"""
    s = Scene(lang, sc); t = lead; spans = []; k = 0; cams = 0; last = None; n = sum(1 for x in sc['say'] if 't' in x)
    s.ev.append({'a': 'cam', 'z': 'wide', 't': 0, 'd': 0})
    for i, x in enumerate(sc['say']):
        if 'cut' in x:
            s.open(x['cut'], round(t, 3), 'cut'); s.ev.append({'a': 'cam', 'z': 'wide', 't': round(t, 3), 'd': 0}); last = None; t += .45; continue
        entr = [c for c in x.get('do', []) if c.split()[0] in ('enter', 'move', 'exit')]
        t0 = t; hold = 0
        for c in x.get('do', []):
            d = s.do(c, t0)
            if c.split()[0] == 'enter' and x.get('who') == c.split()[1]: hold = max(hold, d * .7)   # nobody speaks before they are there
        if 't' not in x:
            if 'wait' not in x: raise Bad('a beat needs "t" (speech) or "wait"')
            if not .3 <= x['wait'] <= 3: raise Bad('wait must be 0.3–3 seconds')
            if any(c.split()[0] in ('enter', 'exit', 'move') for c in x.get('do', [])) and not any(c.startswith('cam') for c in x['do']): s.ev.append({'a': 'cam', 'z': 'wide', 't': round(t0, 3), 'd': 0}); last = None
            t += max(x['wait'], .5 if entr else 0)
        else:
            w = s.who(x['who'])
            if s.cast[w].startswith('OFF') and not x.get('off'): raise Bad(f'{w} speaks but is off screen: add "enter {w} SLOT" (or "off":true for a voice from outside)')
            t += hold; d = dur(k, x); own = any(c.startswith('cam') for c in x.get('do', []))
            if not own:
                on = onstage(s)
                if entr or len(on) < 1 or x.get('off'): s.ev.append({'a': 'cam', 'z': 'wide', 't': round(t0, 3), 'd': 0}); last = 'wide'
                elif word_clip: pass
                elif k == n - 1 and n > 2: s.ev.append({'a': 'cam', 'on': w, 'z': 'close', 't': round(t, 3), 'd': 0}); last = w
                elif last != w and k > 0:
                    z = 'mid' if cams % 3 else 'close'; cams += 1
                    if cams % 4 == 0: s.ev.append({'a': 'cam', 'z': 'wide', 't': round(t, 3), 'd': 0}); last = 'wide'
                    else: s.ev.append({'a': 'cam', 'on': w, 'z': z, 't': round(t, 3), 'd': 0}); last = w
            else: last = None
            spans.append((round(t, 3), round(t + d, 3))); t += d; k += 1
        ex = 0
        for c in x.get('after', []): ex = max(ex, s.do(c, t + .05))
        t += max(gap if 't' in x else 0, ex * .8)
    return s.ev, spans, round(t + tail, 3)
