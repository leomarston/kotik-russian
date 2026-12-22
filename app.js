/* Лента: a short-video app around one RUPlayer. No globals: the engine owns the global scope. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const wait = ms => new Promise(r => setTimeout(r, ms));
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const bare = s => String(s || '').replace(/\u0301/g, '');
const norm = s => bare(s).toLowerCase().replace(/ё/g, 'е');
const plural = (n, a, b, c) => { const t = n % 10, h = n % 100; return t === 1 && h !== 11 ? a : t > 1 && t < 5 && (h < 12 || h > 14) ? b : c; };
const hash = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);

/* ---------------------------------------------------------------- storage (the key is from the first version, so nothing he saved is lost) */
const KEY = 'kotik.v1';
const blank = () => ({liked: {}, saved: {}, words: {}, seen: {}, opened: {}, follow: {}, hist: [], days: [], last: null, set: {en: true, rate: 1, level: 'A2'}, gate: 0});
let canStore = true;
const st = blank(), obj = v => v && typeof v === 'object' && !Array.isArray(v);
(function read() {
  let o = null;
  try { localStorage.setItem(KEY + '.t', '1'); localStorage.removeItem(KEY + '.t'); o = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { canStore = e instanceof SyntaxError; }
  if (!obj(o)) return;
  for (const k of ['liked', 'saved', 'words', 'seen', 'opened', 'follow']) if (obj(o[k])) st[k] = o[k];
  for (const k of ['hist', 'days']) if (Array.isArray(o[k])) st[k] = o[k].filter(x => typeof x === 'string');
  if (obj(o.last) && o.last.id) st.last = o.last;
  if (obj(o.set)) { st.set.en = o.set.en !== false; st.set.rate = o.set.rate === .75 ? .75 : 1; if (['A1', 'A2', 'B1'].includes(o.set.level)) st.set.level = o.set.level; }
  st.gate = +o.gate || 0;
})();
let saveT = 0;
const flush = () => { clearTimeout(saveT); saveT = 0; try { localStorage.setItem(KEY, JSON.stringify(st)); canStore = true; } catch (e) { canStore = false; } };
const save = () => { if (!saveT) saveT = setTimeout(flush, 300); };
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dayBack = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return d; };
function streak() { const s = new Set(st.days); let i = s.has(dayKey()) ? 0 : 1, n = 0; while (s.has(dayKey(dayBack(i)))) { n++; i++; } return n; }
const isSeen = id => !!st.seen[id];

/* ------------------------------------------------------------------ icons */
const svg = (inner, cls = 'i', vb = '0 0 24 24') => `<svg class="${cls}" viewBox="${vb}" aria-hidden="true" focusable="false">${inner}</svg>`;
const pHeart = 'M12 20.4C5.6 16 3 12.7 3 9.1 3 6.3 5.2 4.2 7.8 4.2c1.7 0 3.3.9 4.2 2.4.9-1.5 2.5-2.4 4.2-2.4 2.6 0 4.8 2.1 4.8 4.9 0 3.6-2.6 6.9-9 11.3Z', pMark = 'M6 3.5h12v17l-6-4.6-6 4.6Z';
const two = d => svg(`<path class="u" d="${d}"/><path class="s f" d="${d}"/>`);      // dark plate + white line, readable on any footage
const boxed = (t, size) => svg(`<rect class="u" x="2.5" y="6" width="19" height="12.5" rx="3.5" fill="none"/><rect class="box" x="2.5" y="6" width="19" height="12.5" rx="3.5"/><text x="12" y="${size ? 15.6 : 15.9}"${size ? ` style="font-size:${size}px"` : ' style="font-size:9.5px"'}>${t}</text>`);
const IC = {
  like: two(pHeart), save: two(pMark),
  text: svg('<path class="u" d="M4 5.5h16M4 10.2h16M4 14.9h10M4 19.6h6"/><path class="s" d="M4 5.5h16M4 10.2h16M4 14.9h10M4 19.6h6"/>'),
  share: two('M13.5 4.5 21 11.5l-7.5 7v-4.3C8 14.2 5 16 3 19.5c.4-6 4-10.5 10.5-10.7Z'),
  en: boxed('EN'), speed: r => boxed(r === 1 ? '1×' : '0.75', r === 1 ? 0 : 8.2),
  heart: svg(`<path d="${pHeart}"/>`), mark: svg(`<path class="f" d="${pMark}"/>`),
  play: svg('<path d="M7 4.2v15.6a.8.8 0 0 0 1.2.7l12.6-7.8a.8.8 0 0 0 0-1.4L8.2 3.5A.8.8 0 0 0 7 4.2Z"/>', ''),
  find: svg('<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.8 4.8"/>'), back: svg('<path d="m14.5 5-7 7 7 7"/>'), x: svg('<path d="M6 6l12 12M18 6 6 18"/>'), next: svg('<path d="m9.5 5 7 7-7 7"/>'),
  check: svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>'), bin: svg('<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/>'), say: svg('<path d="M4 9.5h3.5L12.5 5v14l-5-4.5H4ZM16 9c1.6 1.8 1.6 4.2 0 6M18.5 6.5c3 3.2 3 7.8 0 11"/>')
};
const TAB = {
  feed: svg('<rect class="f" x="5.5" y="3" width="13" height="18" rx="3"/><path class="n" d="M10.3 9v6l4.7-3Z" style="fill:none"/>'),
  explore: svg('<circle class="f" cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.8 4.8"/>'),
  learn: svg('<path class="f" d="M3.5 6.2c2.9-1.4 5.8-1.2 8.5.8 2.7-2 5.6-2.2 8.5-.8v12.6c-2.9-1.4-5.8-1.2-8.5.8-2.7-2-5.6-2.2-8.5-.8Z"/><path d="M12 7v12.6"/>'),
  saved: svg(`<path class="f" d="${pMark}"/>`), me: svg('<circle class="f" cx="12" cy="8" r="4.3"/><path class="f" d="M4 20.5c.6-4.3 3.8-6.3 8-6.3s7.4 2 8 6.3Z"/>')
};

/* --------------------------------------------------------------- accounts */
const av = (bg, inner) => `<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path fill="${bg}" d="M0 0h48v48H0Z"/>${inner}</svg>`;
const ACC = {
  tayny: {h: 'tayny', ru: 'Тайны', en: 'Mysteries', c: '#16202B', bio: ['Стра́нные исто́рии, у кото́рых до сих пор нет отве́та.', 'Strange true stories that still have no answer.'],
    a: av('#16202B', '<circle cx="24" cy="19" r="7" fill="#F2C14E"/><path fill="#F2C14E" d="M21.5 22h5l3.5 15H18Z"/>')},
  kosmos: {h: 'kosmos.ryadom', ru: 'Космос рядом', en: 'Space next door', c: '#0A1440', bio: ['Са́мое невероя́тное — пря́мо над твое́й голово́й.', 'The most unbelievable things are right above your head.'],
    a: av('#0A1440', '<circle cx="24" cy="24" r="10" fill="#8FB4FF"/><path d="M8.5 31.5c-2-3.5 5-10 14.5-13.7S41 13.5 41.5 17 34 27.5 25 31 10.5 35 8.5 31.5Z" fill="none" stroke="#fff" stroke-width="2.6"/><path fill="#8FB4FF" d="M14.5 20.5a10 10 0 0 1 18.6-.5L15 27Z"/><circle cx="38" cy="36" r="1.5" fill="#fff"/><circle cx="10" cy="11" r="1.2" fill="#fff"/>')},
  byloe: {h: 'bylo.delo', ru: 'Было дело', en: 'It really happened', c: '#B98F55', bio: ['Э́то бы́ло на са́мом де́ле. Че́стное сло́во.', 'This really happened. Word of honour.'],
    a: av('#C9A36A', '<path d="M13 16.5A13.5 13.5 0 1 1 10.5 25" fill="none" stroke="#2B1D0E" stroke-width="3.4" stroke-linecap="round"/><path fill="#2B1D0E" d="m9 9.5 1.5 10.5 9-4Z"/><path d="M24 17v8l5.5 3.5" fill="none" stroke="#2B1D0E" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>')},
  zveri: {h: 'zverskie', ru: 'Зверские истории', en: 'Wild stories', c: '#14532D', bio: ['Живо́тные, кото́рые уме́ют бо́льше, чем мы.', 'Animals that can do more than we can.'],
    a: av('#1E7A46', '<path fill="#fff" d="M13 11c2.5 6 2.5 17-1.5 26-.3-9-.6-18 1.5-26ZM24.5 8.5c3 7.5 2.6 21-2 31-.6-10.5-.8-21.5 2-31ZM36 11c2.5 6 2 17-2.5 25.5-.2-9 .2-18 2.5-25.5Z"/>')},
  mesta: {h: 'gde.eto', ru: 'Где это?', en: 'Where is this?', c: '#0B7285', bio: ['Са́мые стра́нные места́ на Земле́. И в Росси́и то́же.', 'The strangest places on Earth. In Russia too.'],
    a: av('#0FA3B1', '<path fill="#fff" fill-rule="evenodd" d="M24 40C16 30.5 12.5 25.5 12.5 20a11.5 11.5 0 0 1 23 0c0 5.5-3.5 10.5-11.5 20Zm0-24.5a4.7 4.7 0 1 0 0 9.4 4.7 4.7 0 0 0 0-9.4Z"/>')},
  strashno: {h: 'ne.smotri.nochyu', ru: 'Не смотри ночью', en: 'Do not watch at night', c: '#0A0A0A', bio: ['Коро́ткие стра́шные исто́рии. Лу́чше смотре́ть днём.', 'Short scary stories. Better watched by day.'],
    a: av('#0A0A0A', '<path fill="#E0221B" d="M29 8.5A16 16 0 1 0 39.5 29 13 13 0 0 1 29 8.5Z"/>')},
  chaty: {h: 'chuzhaya.perepiska', ru: 'Чужая переписка', en: "Someone else's chat", c: '#17352B', bio: ['Чужи́е сообще́ния. Твои́ не́рвы.', "Other people's messages. Your nerves."],
    a: av('#25B36A', '<path fill="#fff" d="M11 12h26a4 4 0 0 1 4 4v13a4 4 0 0 1-4 4H22l-9 7v-7h-2a4 4 0 0 1-4-4V16a4 4 0 0 1 4-4Z"/><circle cx="16" cy="22.5" r="2.6" fill="#25B36A"/><circle cx="24" cy="22.5" r="2.6" fill="#25B36A"/><circle cx="32" cy="22.5" r="2.6" fill="#25B36A"/>')},
  anon: {h: 'anonimno', ru: 'Анонимно', en: 'Anonymous', c: '#4B3B66', bio: ['То, о чём не говоря́т вслух.', 'The things people never say out loud.'],
    a: av('#6D5A8C', '<g fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"><path d="M13.5 33c-2-9-.5-20.5 10.5-20.5S35 23 34 32M18.5 36.5c-2.5-9.5-2-18.5 5.5-18.5s7.5 9 6.5 18M24 24c-.3 5 0 9.5 1.2 14"/></g>')},
  fakty: {h: 'a.ty.znal', ru: 'А ты знал?', en: 'Did you know?', c: '#FFD60A', bio: ['Оди́н факт. Три́дцать секу́нд.', 'One fact. Thirty seconds.'],
    a: av('#FFD60A', '<path fill="#0B0B0C" d="M9.5 19.5C9.5 13 13.5 10 18.8 10c5.2 0 8.7 2.7 8.7 7.3 0 3.6-2 5.2-4.2 6.7-1.5 1-1.9 1.7-1.9 3.5h-5.6c0-3.8 1.1-5.3 3.3-7 1.5-1.1 2.2-1.7 2.2-2.9 0-1.3-.9-2-2.5-2-1.9 0-3 1.3-3 3.9ZM15.5 31h6.2v6.5h-6.2ZM31.5 10h7l-1.2 17.5h-4.6ZM32 31h6v6.5h-6Z"/>')},
  zagadki: {h: 'uspeesh', ru: 'Успеешь?', en: 'Will you make it?', c: '#2F36E8', bio: ['Зага́дка и шесть секу́нд. Успе́ешь?', 'A riddle and six seconds. Will you make it?'],
    a: av('#2F36E8', '<circle cx="24" cy="24" r="15" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="4"/><path d="M24 9a15 15 0 1 1-15 15" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M24 15.5V25l5 3.5" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>')},
  kotryba: {h: 'kot.i.ryba', ru: 'Кот и рыба', en: 'The Cat and the Fish', toon: 1, c: '#E3A02A', bio: ['Кот Бори́с, золота́я ры́ба и их шу́мная семья́. Мультфи́льмы.', 'Boris the cat, a goldfish and their noisy family. Cartoons.'],
    a: av('#EFB23C', '<path fill="#1B2138" d="M11 8.5 18.5 15h11L37 8.5l2 14c1.5 10-5 17-15 17S7.5 32.5 9 22.5Z"/><path fill="#EFB23C" d="M15.5 27c3.5-4.5 9.5-5 13.5-1.5l4.5-3v9.5l-4.5-3c-4 3.7-10 3-13.5-2Z"/>')},
  magic: {h: 'fokus', ru: 'Фокус!', en: 'Magic!', toon: 1, c: '#5B2A86', bio: ['Фо́кусы, кото́рых не мо́жет быть. Мультфи́льмы.', 'Tricks that cannot be real. Cartoons.'],
    a: av('#5B2A86', '<path fill="#FFD257" d="m22 8 4 12 12 4-12 4-4 12-4-12-12-4 12-4Z"/><path fill="#fff" d="m37 7 1.5 4.5L43 13l-4.5 1.5L37 19l-1.5-4.5L31 13l4.5-1.5Z"/>')},
  asmr: {h: 'nyam.nyam', ru: 'Ням-ням', en: 'Cooking ASMR', toon: 1, c: '#B5311F', bio: ['Гото́вим мно́го. Еди́м ме́дленно. Мультфи́льмы.', 'We cook a lot and eat slowly. Cartoons.'],
    a: av('#D63B22', '<path fill="#fff" d="M24 9c3 0 5.5.7 7.8 2a6 6 0 0 0 1.7 7.7 6 6 0 0 0 5.2 7.8A15 15 0 1 1 24 9Z"/><circle cx="18" cy="21" r="1.8" fill="#D63B22"/><circle cx="25" cy="29" r="1.8" fill="#D63B22"/><circle cx="17.5" cy="30" r="1.8" fill="#D63B22"/>')}
};
const UI = '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Inter,system-ui,sans-serif';
const FIC = new Set(['strashno', 'chaty', 'anon']);
const ORDER = ['tayny', 'strashno', 'kosmos', 'chaty', 'zveri', 'fakty', 'byloe', 'anon', 'mesta', 'zagadki', 'kotryba', 'magic', 'asmr'];
const TOPIC = {kotryba: ['Сериал', 'The series'], hello: ['Знакомство', 'Meeting people'], family: ['Семья', 'Family'], food: ['Еда', 'Food'], home: ['Дом', 'Home'], smallwords: ['Маленькие слова', 'Little words'], city: ['Город', 'City & travel'], shop: ['Магазин', 'Shopping'], time: ['Время', 'Time & my day'], weather: ['Погода', 'Weather & nature'], feelings: ['Чувства', 'Feelings & health'], life: ['Жизнь', 'Work & hobbies'], out: ['В гостях', 'Going out']};
const EASE = ['hello', 'food', 'family', 'home', 'smallwords', 'feelings', 'shop', 'time', 'city', 'weather', 'out', 'life'];
const acc = id => ACC[id] || (ACC[id] = {h: id, ru: id, en: id, c: '#2A2A2F', bio: ['', ''], a: av('#2A2A2F', '<circle cx="24" cy="24" r="9" fill="#fff"/>')});
const ava = id => `<span class="ava">${acc(id).a}</span>`;

/* ------------------------------------------------------------------- data */
let items = [], byId = new Map(), accs = [], groups = new Map();
const isToon = it => it.type !== 'reel';
function ingest(cat) {
  const num = id => +(/(\d+)\D*$/.exec(id) || [0, 0])[1], seen = new Set();
  for (const a of cat.accounts || []) if (a && a.id) { const o = acc(a.id); if (a.ru) o.ru = a.ru; if (a.en) o.en = a.en; }
  items = (cat.items || []).filter(i => i && i.id && !seen.has(i.id) && seen.add(i.id)).map((i, k) => {
    const topic = i.topic || null, ac = i.acc || (ACC[topic] ? topic : 'kotryba');
    return {...i, k, acc: ac, topic, n: num(i.id), type: i.type || 'live', ru: i.ru || (i.title && i.title.ru) || '', en: i.en || (i.title && i.title.en) || '', hook: obj(i.hook) ? i.hook : null, img: obj(i.img) && i.img.f ? i.img : null, fiction: !!i.fiction, words: Array.isArray(i.words) ? i.words.filter(w => w && w[0]) : [], v: obj(i.v) ? i.v : {}};
  });
  byId = new Map(items.map(i => [i.id, i])); groups = new Map();
  for (const i of items) { if (!groups.has(i.acc)) groups.set(i.acc, []); groups.get(i.acc).push(i); }
  const top = t => t === 'kotryba' || !t ? -1 : (EASE.indexOf(t) + 1 || 99);
  for (const [a, g] of groups) g.sort((x, y) => (a === 'kotryba' ? top(x.topic) - top(y.topic) : 0) || x.n - y.n || x.k - y.k);
  for (const i of items) { i.w0 = i.words; i.d0 = i.dur; } useLevel();
  accs = [...groups.keys()].sort((a, b) => (ORDER.indexOf(a) + 1 || 99) - (ORDER.indexOf(b) + 1 || 99));
}
const of = a => groups.get(a) || [];
/* Language level. A video keeps its pictures; i.lv is the level of its first text, i.v holds the other versions {A1: {d: seconds, w: words}, …} */
const LV = {A1: ['Beginner', 'Very short sentences, easy words, slower voice'], A2: ['Elementary', 'Simple everyday Russian'], B1: ['Intermediate', 'Full stories in natural Russian']};
const lvl = () => st.set.level;
const fits = i => !i.lv || i.lv === lvl() || !!i.v[lvl()];
let lanes = new Map();
const lane = a => { if (!lanes.has(a)) lanes.set(a, of(a).filter(fits)); return lanes.get(a); };       // the videos of one account at his level
function useLevel() {
  const L = lvl(); lanes = new Map();
  for (const i of items) { const v = i.lv && i.lv !== L ? i.v[L] : null; i.now = v || i.lv === L ? L : i.lv || L; i.file = v ? `${i.id}.${L}` : i.id; i.words = v ? v.w : i.w0; i.dur = v ? v.d : i.d0; i._s = null; }
}
const series = () => of('kotryba').filter(i => i.topic === 'kotryba' || !i.topic);

/* The feed. Reels lead; one cartoon in eight slides at most; never the same account twice in a row.
   Every account waits its turn: score = weight × slides since it was last on. Follows, likes and saves raise the weight. */
class Flow {
  constructor(only) { this.only = only || null; this.used = new Set(); this.gap = {}; this.toonGap = only ? 99 : 2; this.kinds = []; this.toonTurn = 0; this.out = []; const s = hash(dayKey()); for (const a of accs) this.gap[a] = 2 + hash(a + s) % 4; }
  note(id) { const it = byId.get(id); if (!it) return; this.used.add(id); for (const a in this.gap) this.gap[a]++; this.gap[it.acc] = 0; this.toonGap = isToon(it) ? 0 : this.toonGap + 1; this.kinds.push(Flow.kind(it)); this.out.push(id); }
  static kind(it) { const h = it.hook ? bare(it.hook.ru) : ''; return (it.fiction ? 'f' : 't') + (/\?/.test(h) ? 'q' : /\d/.test(h) ? 'n' : 's'); }
  weight(a) { let w = st.follow[a] ? 1.7 : 1; for (const i of of(a)) w += (st.liked[i.id] ? .05 : 0) + (st.saved[i.id] ? .05 : 0); return Math.min(w, 2.4); }
  ok(a) { return !this.only || this.only.has(a); }
  /* best next item of one account: new, then opened but not finished, then the one watched longest ago */
  head(pool, fresh) {
    const free = pool.filter(i => !this.used.has(i.id)), f = free.filter(i => !isSeen(i.id));
    if (fresh) return f.find(i => !st.opened[i.id]) || f[0];
    const recent = new Set(this.out.slice(-Math.min(20, Math.floor(accs.reduce((n, x) => n + lane(x).length, 0) / 2))));
    return pool.filter(i => !recent.has(i.id)).sort((x, y) => (st.seen[x.id] || 0) - (st.seen[y.id] || 0) || this.out.lastIndexOf(x.id) - this.out.lastIndexOf(y.id))[0];
  }
  toon() {
    const day = lane('kotryba').filter(i => i.topic && i.topic !== 'kotryba').sort((x, y) => x.n - y.n || EASE.indexOf(x.topic) - EASE.indexOf(y.topic));
    const lanes = [['kotryba', series().filter(fits), 1], ['magic', lane('magic')], ['kotryba', day], ['asmr', lane('asmr')]].filter(([a, p]) => p.length && this.ok(a)), last = this.out.length ? byId.get(this.out[this.out.length - 1]).acc : '';
    for (const fresh of [1, 0]) for (let k = 0; k < lanes.length; k++) {
      const n = (this.toonTurn + k) % lanes.length, [a, p, inOrder] = lanes[n]; if (a === last && lanes.some(l => l[0] !== a)) continue;
      const it = inOrder && fresh ? p.find(i => !isSeen(i.id) && !this.used.has(i.id)) : this.head(p, fresh);   // the series always goes on in order
      if (it) { this.toonTurn = (n + 1) % lanes.length; return it; }
    }
    return null;
  }
  next() {
    const real = accs.filter(a => this.ok(a) && lane(a).some(i => !isToon(i))), last = this.out.length ? byId.get(this.out[this.out.length - 1]).acc : '';
    let it = null;
    if (!real.length || (this.toonGap >= 7 && this.out.length >= 5)) it = this.toon();
    if (!it) for (const fresh of [1, 0]) {
      let best = -1;
      for (const a of real) {
        if (a === last && real.length > 1) continue;
        const h = this.head(lane(a).filter(i => !isToon(i)), fresh); if (!h) continue;
        const k = Flow.kind(h), kk = this.kinds.slice(-2); let s = this.weight(a) * (this.gap[a] + 1) * (1 + (hash(h.id + dayKey()) % 100) / 400);
        if (kk[kk.length - 1] === k) s *= .7; if (kk.length === 2 && kk.every(x => x[0] === k[0])) s *= .8;
        if (s > best) { best = s; it = h; }
      }
      if (it) break;
    }
    if (!it) it = this.toon() || (p => p[this.out.length % p.length])(items.some(fits) ? items.filter(fits) : items);
    if (!it) return null; this.note(it.id); return it.id;
  }
  take(n) { const r = []; while (n-- > 0) { const i = this.next(); if (!i) break; r.push(i); } return r; }
}

/* ------------------------------------------------------------------ covers */
const wiki = f => { try { return typeof REEL !== 'undefined' ? REEL.urls(f) : null; } catch (e) { return null; } };
const isVid = f => /\.(webm|ogv|ogg|mpe?g)$/i.test(f);
function imgUrl(img) { const u = wiki(img.f); return u ? (isVid(img.f) ? u.still(500) : u.img(500)) : ''; }
/* photos fade in when they arrive; a missing one leaves the typographic cover */
document.addEventListener('load', e => { if (e.target.tagName === 'IMG') e.target.classList.add('ok'); }, true);
document.addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.remove(); }, true);
/* biggest type size (in % of the cover's width) at which the hook still fits its place, measured with the account's own font */
const TYPE = {kosmos: '800 100px ' + UI, byloe: '700 100px Georgia,"Times New Roman",serif', anon: 'italic 700 100px Georgia,"Times New Roman",serif', zveri: '400 100px Dela', fakty: '400 100px Dela', zagadki: '400 100px Dela'}, UPPER = new Set(['tayny', 'kosmos', 'zveri', 'strashno', 'fakty']), ROOM = {chaty: [62, .4], mesta: [72, .56], tayny: [76, .56], byloe: [76, .56], fakty: [78, .56], zagadki: [84, .4]};
let ruler = null; const fitted = new Map();
function fit(text, a, ar, toon) {
  const key = text + a + ar; if (fitted.has(key)) return fitted.get(key);
  ruler = ruler || document.createElement('canvas').getContext('2d'); ruler.font = !toon && TYPE[a] || '700 100px Ru';
  const up = !toon && UPPER.has(a), w = bare(text).split(' ').map(x => { x = up ? x.toUpperCase() : x; return ruler.measureText(x).width / 100 + (a === 'kosmos' ? x.length * .06 : 0); });
  const [aw, ah] = (ar || '9/16').split('/').map(Number), [wide, part] = !toon && ROOM[a] || [84, toon ? .3 : .56], room = ah / aw * 100 * part; let fs = toon ? 11.5 : 27;
  for (; fs > 7; fs -= .5) { let lines = 1, x = 0, ok = true; for (const n of w) { if (n * fs > wide) { ok = false; break; } if (x && x + (n + .34) * fs > wide) { lines++; x = n * fs; } else x += (x ? .34 * fs : 0) + n * fs; } if (ok && lines * 1.3 * fs <= room) break; }
  fitted.set(key, fs); return fs;
}
function cover(it, o = {}) {
  const a = acc(it.acc), toon = isToon(it), text = (it.hook && it.hook.ru ? it.hook.ru : it.ru).replace(/(\d) (?=\d)/g, '$1\u00a0').replace(/ [—–] /g, '\u00a0— ');
const fs = fit(text, it.acc, o.ar, toon);
  const url = toon ? `eps/${encodeURIComponent(it.id)}.jpg` : it.img ? imgUrl(it.img) : '';
  const mark = a.a.replace(/<path fill="#[^"]+" d="M0 0h48v48H0Z"\/>/, '').replace('<svg ', '<svg class="mk" ');
  return `<span class="cv a-${esc(it.acc)} ${toon ? 'toon-cv' : ''}" style="--c1:${a.c};--fs:${fs.toFixed(2)}${o.ar ? `;--ar:${o.ar}` : ''}">${url ? `<img alt="" src="${esc(url)}"${o.now ? '' : ' loading="lazy"'} decoding="async" referrerpolicy="no-referrer">` : ''}${toon ? '' : mark}<span class="sh"></span><span class="hk" lang="ru"><i>${esc(text)}</i></span>${it.acc === 'zagadki' ? svg('<circle cx="24" cy="24" r="20" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="4"/><path d="M24 4a20 20 0 1 1-20 20" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><text x="24" y="29.5">6</text>', 'ring', '0 0 48 48') : ''}${o.seen && isSeen(it.id) ? `<span class="ok2">${IC.check}</span>` : ''}</span>`;
}
const tile = (it, o = {}) => `<button class="tile" data-play="${esc(it.id)}" aria-label="${esc(`${bare(it.ru)}. ${it.en}${isSeen(it.id) ? '. Watched' : ''}${fits(it) ? '' : `. Only in ${it.now}`}`)}">${cover(it, {seen: 1, ...o})}${fits(it) ? '' : `<span class="lv">${esc(it.now)}</span>`}${o.by ? `<span class="by">${ava(it.acc)}<span lang="ru">${esc(acc(it.acc).ru)}</span></span>` : ''}</button>`;
const folBtn = (a, c = 'btn sm') => { const on = !!st.follow[a]; return `<button class="${c}${on && c !== 'fol' ? ' sec' : ''}" data-fol="${esc(a)}" aria-pressed="${on}">${on ? 'Following' : 'Follow'}</button>`; };
const accRow = a => `<div class="rowa"><button class="who2" data-acc="${esc(a)}" aria-label="Open @${esc(acc(a).h)}">${ava(a)}<span class="tx"><b lang="ru">${esc(acc(a).ru)}</b><span>@${esc(acc(a).h)}</span></span></button>${folBtn(a)}</div>`;
function setFollow(a, quiet) {
  if (st.follow[a]) delete st.follow[a]; else st.follow[a] = Date.now(); const on = !!st.follow[a]; save(); folList = null;
  $$(`[data-fol="${CSS.escape(a)}"]`).forEach(b => { b.setAttribute('aria-pressed', on); b.textContent = on ? 'Following' : 'Follow'; if (!b.classList.contains('fol')) b.classList.toggle('sec', on); });
  if (!quiet) toast(on ? `You follow @${esc(acc(a).h)}. More of it in your feed` : `You no longer follow @${esc(acc(a).h)}`);
}

/* ------------------------------------------------------------------- feed */
const feed = $('#feed'), sc = $('#scroller'), fx = $('#fx'), seek = $('#seek'), seekBar = $('#seek b'), seekKnob = $('#seek .knob'), seekOut = $('#seek output'), gate = $('#gate'), backBtn = $('#back');
const EMPTY = {kind: 'none', ids: [], idx: 0};
let W = 390, H = 700, tall = false;
let list = EMPTY, mainList = null, folList = null;   // ids may end with '__end'
let cur = -1, act = -1, token = 0, loaded = false, want = true, fails = 0;
let locked = false, settleT = 0, metaT = 0, slowT = 0, skipT = 0, tab = 'feed', prof = null, gateOpen = !document.documentElement.classList.contains('back');
const canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true');
let player = null, resume = null, drawn = false;
const itemAt = i => byId.get(list.ids[i]), slideAt = i => sc.children[i], isMain = () => list.kind === 'all' || list.kind === 'fol';

const probe = document.body.appendChild(Object.assign(document.createElement('i'), {style: 'position:fixed;visibility:hidden;padding-top:env(safe-area-inset-top,0px)'}));
function layout() {
  W = feed.clientWidth; H = feed.clientHeight; if (!W || !H) return;
  const sTop = parseFloat(getComputedStyle(probe).paddingTop) || 0, full = W * 16 / 9, spare = H - full;
  const set = (k, v) => feed.style.setProperty(k, v.toFixed(2) + 'px');
  // reels fill the screen. Captions end at x 930 of 1080 beside the buttons and at y 1560 of 1920 above the account row, so trim only outside of that
  let rw, rh, rx, ry;
  if (spare >= 0) { rw = Math.min(H * 9 / 16, W * 1.075); rh = rw * 16 / 9; rx = (W - rw) / 2; ry = Math.min(sTop, H - rh); }
  else { rh = -spare / full <= .13 ? full : H / .87; rw = rh * 9 / 16; rx = (W - rw) / 2; ry = -Math.min((rh - H) * .46, rh * .055); }
  set('--rw', rw); set('--rh', rh); set('--rx', rx); set('--ry', ry); feed.classList.toggle('tight', H - (ry + rh * .8125) < 122);
  // cartoons have a subtitle panel in the picture's bottom 27 %: never cover or cut it
  let ft = 0, fl = 0, fh, cw = W, ch = full, cy = 0; tall = spare >= 50;
  if (tall) { const strip = Math.min(spare, 60); ft = Math.min(spare - strip, sTop + 46); fh = ch; }
  else if (spare >= 0) fh = ch;
  else { fh = H - 3; ch = Math.min(full, fh / .95); cw = ch * 9 / 16; if (W - cw < 8) { cw = W; ch = full; } cy = fh - ch; fl = W - cw < 70 ? 0 : (W - cw) / 2; }
  set('--ft', ft); set('--fx', fl); set('--fh', fh); set('--cw', cw); set('--ch', ch); set('--cy', cy); set('--pb', H - (ft + cy + ch * .725));
  feed.classList.toggle('tall', tall); feed.classList.toggle('short', !tall);
  if (cur >= 0) { locked = true; sc.scrollTop = cur * H; requestAnimationFrame(() => { sc.scrollTop = cur * H; requestAnimationFrame(() => locked = false); }); }
}

/* where "more" leads: the next episode of the series, or the rest of the account */
function moreOf(it) {
  if (it.acc === 'kotryba' && (!it.topic || it.topic === 'kotryba')) { const s = series(), n = s[s.indexOf(it) + 1]; return n ? {id: n.id, t: `Episode ${s.indexOf(n) + 1}`, l: `Next episode: ${n.en}`} : null; }
  const g = of(it.acc).filter(i => i.topic === it.topic || !isToon(it)), k = g.indexOf(it), rest = [...g.slice(k + 1), ...g.slice(0, Math.max(k, 0))], n = rest.find(i => !isSeen(i.id) && fits(i)) || rest.find(fits) || rest[0];
  return n ? {id: n.id, t: `More from @${acc(it.acc).h}`, l: `More from ${acc(it.acc).en}`} : null;
}
function slideHTML(it) {
  const toon = isToon(it), a = acc(it.acc), m = moreOf(it), short = toon && m ? m.t.replace(/^More from .*/, 'More') : m && m.t;
  return `<div class="frame">${toon ? `<img class="poster" alt="" src="eps/${encodeURIComponent(it.id)}.jpg" decoding="async">` : cover(it, {now: 1})}</div>
  <button class="tap" aria-label="Play or pause"></button>
  <div class="rail">
    <button class="like" data-a="like" aria-label="Like" aria-pressed="${!!st.liked[it.id]}">${IC.like}</button>
    <button class="save" data-a="save" aria-label="Save" aria-pressed="${!!st.saved[it.id]}">${IC.save}</button>
    <button class="textb" data-a="words" aria-label="Words, text and sources" aria-haspopup="dialog">${IC.text}</button>
    <button class="en" data-a="en" aria-label="English subtitles" aria-pressed="${st.set.en}">${IC.en}</button>
    <button class="speed" data-a="speed" aria-label="Slow speed, 0.75×" aria-pressed="${st.set.rate !== 1}">${IC.speed(st.set.rate)}</button>
    <button class="share" data-a="share" aria-label="Share">${IC.share}</button>
  </div>
  <div class="info">
    ${m ? `<button class="more" data-more="${esc(m.id)}" aria-label="${esc(m.l)}">${ava(it.acc)}${esc(short)}</button>` : ''}
    <div class="who"><button data-acc="${esc(it.acc)}" aria-label="Open ${esc(a.en)}" tabindex="-1">${ava(it.acc)}</button><button class="hdl" data-acc="${esc(it.acc)}">@${esc(a.h)}</button>${folBtn(it.acc, 'fol')}</div>
    <button class="ttl" data-a="words" aria-haspopup="dialog"><b lang="ru">${esc(it.ru)}</b>${it.en ? `<span>${esc(it.en)}</span>` : ''}</button>
    <div class="sub">${it.fiction ? '<span class="badge" lang="ru" title="Fiction">Вымышленная история</span>' : ''}${toon ? '' : `<button data-a="credits" lang="ru" aria-label="Sources and photo credits">${it.fiction ? 'Фото' : 'Источники и фото'}</button>`}</div>
  </div>
  <div class="state s-play">${IC.play}<span>Tap to play with sound</span></div>
  <div class="state s-load" role="status"><i></i><span class="vh">Loading</span></div>
  <div class="state s-err"></div>`;
}
function endHTML() {
  if (list.kind === 'fol') return `<div class="endcard"><h2>Follow accounts you like</h2><p>Their videos play here, one after another.</p><div class="sugg">${accs.filter(a => !acc(a).toon).slice(0, 4).map(accRow).join('')}</div><button class="btn sec" data-a="explore">See all accounts</button></div>`;
  const a = list.acc, ids = list.ids.filter(i => i !== '__end'), done = ids.filter(isSeen).length, nx = a && accs[(accs.indexOf(a) + 1) % accs.length];
  return `<div class="endcard">${a ? ava(a) : ''}<h2>${a ? `That was all of @${esc(acc(a).h)}` : 'That was the last one'}</h2><p>${done} of ${ids.length} watched.${a && !st.follow[a] ? ' Follow the account to see more of it in your feed.' : ''}</p>
  ${a && !st.follow[a] ? folBtn(a, 'btn') : ''}${nx && nx !== a ? `<button class="btn sec" data-acc="${esc(nx)}">Open @${esc(acc(nx).h)}</button>` : ''}<button class="btn sec" data-a="restart">Watch again</button><button class="btn sec" data-a="all">Back to your feed</button></div>`;
}
function fillSlide(i) {
  const s = slideAt(i); if (!s || s.dataset.f) return; s.dataset.f = '1'; const it = itemAt(i);
  if (!it) { s.innerHTML = endHTML(); return; }
  s.classList.add(isToon(it) ? 'toon' : 'reel'); s.setAttribute('aria-label', bare(it.en || it.ru)); s.innerHTML = slideHTML(it);
}
function clearSlide(i) { const s = slideAt(i); if (!s || !s.dataset.f || s.contains(canvas)) return; delete s.dataset.f; s.className = 'slide'; s.textContent = ''; }
function renderWindow() { for (let i = 0; i < sc.children.length; i++) { if (Math.abs(i - cur) <= 2) fillSlide(i); else if (sc.children[i].dataset.f) clearSlide(i); } }
function grow(n) { const f = document.createDocumentFragment(); while (n-- > 0) { const s = document.createElement('article'); s.className = 'slide'; f.append(s); } sc.append(f); }
function extend() { if (!list.flow || cur < list.ids.length - 6) return; const more = list.flow.take(12); list.ids.push(...more); grow(more.length); }   // the feed never ends
function openList(l, idx) {
  if (list.kind === 'all' || list.kind === 'fol') list.idx = Math.max(cur, 0);
  leave(); list = l; cur = act = -1; sc.textContent = ''; canvas.remove(); grow(l.ids.length);
  const main = isMain(); $('#feeds').hidden = !main; $('#listname').hidden = backBtn.hidden = main;
  $$('#feeds button').forEach(b => b.setAttribute('aria-selected', b.dataset.feed === l.kind));
  if (!main) $('#listname').textContent = l.name || '';
  layout(); goTo(clamp(idx, 0, l.ids.length - 1), true); layer();
}
function goTo(i, now) {
  i = clamp(i, 0, list.ids.length - 1);
  if (now || calm()) { locked = true; sc.style.scrollSnapType = 'none'; sc.scrollTop = i * H; sc.style.scrollSnapType = ''; setCurrent(i); activate(); requestAnimationFrame(() => requestAnimationFrame(() => locked = false)); }
  else sc.scrollTo({top: i * H, behavior: 'smooth'});
}
let goal = -1, goalT = 0;
function step(d) { const from = goal >= 0 ? goal : cur; goal = clamp(from + d, 0, list.ids.length - 1); clearTimeout(goalT); goalT = setTimeout(() => goal = -1, 700); goTo(goal); }

function remember(force) { const it = itemAt(act); if (it && loaded) st.last = {id: it.id, lv: it.now, t: Math.round((player.time || 0) * 10) / 10, done: !!it._done}; if (force) flush(); else save(); }
function halt() { if (player) try { player.pause(); player.showEn = st.set.en; } catch (e) {} }      // the setter asks for one more frame, which also stops background footage
function leave() { clearTimeout(slowT); clearTimeout(skipT); clearTimeout(metaT); token++; if (loaded) remember(); loaded = false; halt(); }
function setCurrent(i) {
  if (i === cur) return;
  if (act >= 0 && act !== i) { const s = slideAt(act); leave(); if (s) s.classList.remove('is-paused', 'is-need', 'is-slow', 'meta-off', 'near'); act = -2; }
  cur = i; want = true; feed.classList.remove('quiet'); bar(0, 1); seek.classList.toggle('none', !itemAt(i)); renderWindow();
}
let dragging = false;
const dlgOpen = () => document.querySelector('dialog[open]');
const canPlay = () => tab === 'feed' && !prof && !document.hidden && !gateOpen && !dlgOpen() && !dragging && !window.LEARN_ON;

async function activate() {
  if (act === cur || cur < 0) { sync(); return; }
  act = cur; const s = slideAt(cur), it = itemAt(cur); if (!s) return;
  leave(); const my = token; fillSlide(cur); extend(); renderWindow();
  if (!it) return;
  it._done = false; s.classList.remove('is-error', 'is-slow', 'is-paused', 'is-need', 'near', 'meta-off');
  st.opened[it.id] = Date.now(); st.hist = st.hist.filter(h => h !== it.id).concat(it.id).slice(-40); save();
  if (!player) return fail(my, 'The player did not load. Check your connection.', true);
  $$('.slide.is-live', sc).forEach(x => x.classList.remove('is-live')); $('.frame', s).append(canvas);
  slowT = setTimeout(() => s.classList.add('is-slow'), 500);
  if (drawn) try { canvas.getContext('2d').setTransform(1, 0, 0, 1, 0, 0); } catch (e) {}   // mp4 episodes are drawn without a transform of their own
  drawn = true;
  try { await Promise.race([Promise.resolve(player.load(it)), wait(20000).then(() => { throw new Error('timeout'); })]); }   // latest load wins inside the player
  catch (e) { if (my === token) fail(my); return; }
  if (my !== token) return;
  clearTimeout(slowT); s.classList.remove('is-slow'); loaded = true; apply();
  const dur = player.dur || it.dur || 0;
  if (resume && resume.id === it.id && (resume.lv || it.lv) === it.now && resume.t > 2 && resume.t < dur - 3) { try { player.seek(resume.t); } catch (e) {} }
  resume = null; secShown = -1; onTime(); seek.setAttribute('aria-valuemax', Math.round(dur));
  s.classList.add('is-live'); sync();
}
function apply() { if (!player) return; player.rate = st.set.rate; player.showEn = st.set.en; player.muted = false; }
function sync() {                   // one place decides whether the video runs
  const s = slideAt(act); if (!s || !loaded) return;
  s.classList.toggle('is-paused', !want && !s.classList.contains('is-need'));
  if (want && canPlay()) tryPlay(s); else { halt(); clearTimeout(metaT); if (!want) { s.classList.remove('meta-off'); feed.classList.remove('quiet'); } }
}
async function tryPlay(s) {
  const my = token; s.classList.remove('is-paused');
  try {
    const r = Promise.resolve(player.play()), ua = navigator.userActivation;
    // a locked audio device can stay pending for ever instead of rejecting
    if (ua && !ua.hasBeenActive) await Promise.race([r, wait(1200).then(() => { throw Object.assign(new Error('tap'), {name: 'NotAllowedError'}); })]); else await r;
  } catch (e) {
    if (my !== token) return;
    if (e && e.name === 'NotAllowedError') { if (navigator.userActivation && navigator.userActivation.hasBeenActive && !player.paused) return; want = false; halt(); s.classList.remove('is-paused'); s.classList.add('is-need'); }
    else if (!(e && e.name === 'AbortError')) fail(my);
    return;
  }
  if (my !== token) return;
  if (!want || !canPlay()) { halt(); return; }
  fails = 0; s.classList.remove('is-need'); hideMetaSoon(s); prefetch();
}
/* warm the cache with the next video so that a swipe starts at once */
const warmed = new Set(); let warmT = 0;
function prefetch() {
  clearTimeout(warmT); const it = itemAt(act + 1); if (!it || warmed.has(it.file) || it.type === 'video' || (navigator.connection || {}).saveData) return; const my = token, u = `eps/${encodeURIComponent(it.file)}.`;
  warmT = setTimeout(() => { if (my !== token) return; warmed.add(it.file); fetch(u + 'mp3', {priority: 'low'}).then(r => r.blob()).catch(() => {});
    episode(it).then(D => { if (D && D.sc && my === token) REEL.preload({sc: D.sc.slice(0, 3)}); }).catch(() => {}); }, 2500);
}
const epCache = new Map();
function episode(it) { if (it.type === 'video') return Promise.resolve(null); if (!epCache.has(it.file)) { const p = fetch(`eps/${encodeURIComponent(it.file)}.json`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }); p.catch(() => epCache.delete(it.file)); epCache.set(it.file, p); if (epCache.size > 12) epCache.delete(epCache.keys().next().value); } return epCache.get(it.file); }
function hideMetaSoon(s) { clearTimeout(metaT); metaT = setTimeout(() => { if (!want || s !== slideAt(act)) return; if (!nearEnd()) s.classList.add('meta-off'); feed.classList.add('quiet'); }, 3600); }      // the feed names step aside, the next tap or swipe brings them back
const nearEnd = () => { const it = itemAt(act); return it && player && player.dur && (player.time > player.dur - 5 || (it._done && it.acc === 'kotryba')); };

function fail(my, msg, hard) {
  if (my !== token) return; const s = slideAt(act); if (!s || s.classList.contains('is-error')) return;
  clearTimeout(slowT); loaded = false; fails++; s.classList.remove('is-live', 'is-slow', 'is-paused', 'is-need'); s.classList.add('is-error');
  const auto = !hard && fails <= 3 && act < list.ids.length - 1;
  $('.s-err', s).innerHTML = `<b>This video did not load</b><p>${esc(msg || (auto ? 'The next one starts in a moment.' : 'Check your connection.'))}</p><button class="btn" data-a="retry">Try again</button>`;
  if (auto) skipT = setTimeout(() => { if (my === token && tab === 'feed' && !prof && !gateOpen) step(1); }, 3000);
}

/* progress */
let barQ = 0, barK = 0, secShown = -1;
function bar(t, d) { barK = d ? clamp(t / d, 0, 1) : 0; if (!barQ) barQ = requestAnimationFrame(() => { barQ = 0; seekBar.style.transform = `scaleX(${barK})`; seekKnob.style.transform = `translateX(${clamp(barK * W, 10, W - 10)}px)`; }); }
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function onTime() {
  if (!player || act < 0) return; const it = itemAt(act), s = slideAt(act); if (!it || !s) return;
  const d = player.dur || it.dur || 1, t = player.time || 0; if (!dragging) bar(t, d);
  const sec = Math.floor(t); if (sec === secShown) return; secShown = sec;
  seek.setAttribute('aria-valuenow', sec); seek.setAttribute('aria-valuetext', `${clock(t)} of ${clock(d)}`);
  const n = !!nearEnd(); s.classList.toggle('near', n); if (n) s.classList.remove('meta-off');
  if (loaded && !player.paused) { if (t >= d * .85) markSeen(it); if (sec % 3 === 0) remember(); }
}
function markSeen(it) {
  if (it._done) return; it._done = true; st.seen[it.id] = Date.now();
  const k = dayKey(); if (!st.days.includes(k)) { st.days.push(k); st.days = st.days.sort().slice(-800); const n = streak(); if (n > 1) toast(`<span lang="ru">${n} ${plural(n, 'день', 'дня', 'дней')} подряд!</span> ${n} days in a row`); }
  remember();
}

function makePlayer() {
  if (typeof RUPlayer === 'undefined') return;       // engine missing: slides show an error card
  try {
    player = new RUPlayer(canvas);
    player.on('time', onTime);
    player.on('end', () => { const it = itemAt(act); if (!it || !loaded) return; markSeen(it); const my = token; setTimeout(() => { if (my === token && want && canPlay() && player.paused) { try { player.seek(0); } catch (e) {} sync(); } }, 60); });
    // paused from outside (a phone call, headphones out): show the play sign instead of a frozen picture
    player.on('pause', () => { const my = token; setTimeout(() => { if (my === token && loaded && want && canPlay() && player.paused) { want = false; sync(); } }, 500); });
    // sound still buffering: show the loading bar
    let lastT = -1; setInterval(() => { const s = slideAt(act); if (!s || !loaded) return; const run = want && canPlay() && !player.paused, t = player.time || 0; s.classList.toggle('is-slow', run && Math.abs(t - lastT) < .1); lastT = run ? t : -1; }, 900);
    player.on('error', () => { if (act >= 0) fail(token); });
  } catch (e) { player = null; }
}

/* scrolling */
sc.addEventListener('scroll', () => {
  if (locked) return; const i = clamp(Math.round(sc.scrollTop / H), 0, list.ids.length - 1);
  if (i !== cur) setCurrent(i);
  clearTimeout(settleT); settleT = setTimeout(settled, 130);
}, {passive: true});
if ('onscrollend' in window) sc.addEventListener('scrollend', () => { clearTimeout(settleT); settled(); });
function settled() { if (locked || Math.abs(sc.scrollTop - cur * H) > H * .25) { clearTimeout(settleT); settleT = setTimeout(settled, 130); return; } goal = -1; activate(); }
/* swipe left on a video opens its account */
let tx = 0, ty = 0, swiped = 0;
sc.addEventListener('touchstart', e => { const t = e.touches[0]; tx = t.clientX; ty = t.clientY; }, {passive: true});
sc.addEventListener('touchend', e => { const t = e.changedTouches[0], dx = t.clientX - tx, dy = t.clientY - ty, it = itemAt(cur); if (it && dx < -70 && Math.abs(dy) < 45 && tx > 30) { swiped = performance.now(); openProf(it.acc); } }, {passive: true});

/* taps */
let tapAt = 0, tapT = 0;
sc.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; if (e.detail) b.blur(); if (performance.now() - swiped < 350) return;
  if (b.classList.contains('tap')) return onTap(e);
  if (b.dataset.more) { const it = itemAt(cur), n = byId.get(b.dataset.more); if (it && n) playIn(accList(n), n.id); return; }
  if (b.dataset.acc) return openProf(b.dataset.acc);
  if (b.dataset.fol) { setFollow(b.dataset.fol); if (list.kind === 'fol' && b.closest('.endcard') && st.follow[b.dataset.fol]) openFeed('fol'); return; }
  if (b.dataset.a) action(b.dataset.a, b);
});
function onTap(e) {
  if (act !== cur || !loaded) return; const s = slideAt(act), now = performance.now(), dbl = now - tapAt < 300; tapAt = now;
  if (dbl && e.detail) { clearTimeout(tapT); tapAt = 0; burst(e.clientX, e.clientY); if (!st.liked[itemAt(act).id]) action('like', $('.like', s)); want = true; if (player.paused) sync(); return; }
  if (!want) { want = true; s.classList.remove('is-need'); sync(); }          // must stay inside the tap for iOS sound
  else { clearTimeout(tapT); tapT = setTimeout(() => { want = false; sync(); }, e.detail ? 250 : 0); }
}
function burst(x, y) {
  const r = feed.getBoundingClientRect(), one = (cls, v) => { const n = document.createElement('i'); n.innerHTML = svg(`<path d="${pHeart}"/>`, cls); const g = n.firstChild; g.style.cssText = `left:${x - r.left}px;top:${y - r.top}px;${v}`; fx.append(g); setTimeout(() => g.remove(), 900); };
  one('', `--r:${(Math.random() * 24 - 12).toFixed(0)}deg`);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + Math.random() * .6, d = 80 + Math.random() * 46; one('s', `${i % 2 ? 'fill:#fff;' : ''}--x:${(Math.cos(a) * d).toFixed(0)}px;--y:${(Math.sin(a) * d).toFixed(0)}px;--s:${(.2 + Math.random() * .16).toFixed(2)};--r:${(Math.random() * 60 - 30).toFixed(0)}deg`); }
}
function pop(b) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
function action(a, b) {
  const it = itemAt(cur);
  if (a === 'reload') return location.reload();
  if (a === 'restart') return goTo(0, true);
  if (a === 'all') return openFeed('all');
  if (a === 'explore') return showTab('explore');
  if (a === 'retry') { if (!player) return location.reload(); clearTimeout(skipT); act = -1; fails = 0; return activate(); }
  if (!it) return;
  if (a === 'like' || a === 'save') {
    const m = a === 'like' ? st.liked : st.saved, on = !m[it.id]; if (on) m[it.id] = Date.now(); else delete m[it.id];
    syncRail(); if (on && b) pop(b); save(); if (a === 'save') toast(on ? 'Saved' : 'Removed from saved');
  } else if (a === 'words') openDetails(it);
  else if (a === 'credits') openDetails(it, 'src');
  else if (a === 'speed') setRate(st.set.rate === 1 ? .75 : 1, true);
  else if (a === 'en') setEn(!st.set.en, true);
  else if (a === 'share') share(it);
}
function syncRail() { $$('.slide[data-f]').forEach(s => { const it = itemAt([...sc.children].indexOf(s)); if (!it) return; const p = (c, v) => { const b = $('.rail .' + c, s); if (b) b.setAttribute('aria-pressed', !!v); }; p('like', st.liked[it.id]); p('save', st.saved[it.id]); p('speed', st.set.rate !== 1); p('en', st.set.en); const sp = $('.rail .speed', s); if (sp) sp.innerHTML = IC.speed(st.set.rate); }); }
function setRate(r, say) { st.set.rate = r; apply(); save(); syncRail(); if (say) toast(r === 1 ? 'Normal speed' : 'Slow speed, 0.75×'); }
function setEn(v, say) { st.set.en = v; apply(); save(); syncRail(); if (say) toast(v ? 'English subtitles on' : 'English subtitles off'); }
async function share(it) {
  const url = location.href.split('#')[0] + '#/v/' + encodeURIComponent(it.id), title = `${bare(it.ru)} (${bare(it.en)})`;
  if (navigator.share) { try { await navigator.share({title, text: title, url}); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(url); toast('Link copied'); }
  catch (e) { const i = document.createElement('input'); i.value = url; document.body.append(i); i.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (x) {} i.remove(); toast(ok ? 'Link copied' : esc(url)); }
}
let toastT = 0; const toastEl = $('#toast');
function toast(h) { toastEl.innerHTML = h; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 1900); }

/* seek bar */
let seekQ = 0, seekTo = 0;
const doSeek = t => { seekTo = t; if (!seekQ) seekQ = requestAnimationFrame(() => { seekQ = 0; if (loaded) try { player.seek(seekTo); } catch (e) {} }); };
function dragSeek(e) { const r = feed.getBoundingClientRect(), k = clamp((e.clientX - r.left) / r.width, 0, 1), d = player.dur || 1; doSeek(clamp(k * d, 0, d - .05)); bar(k, 1); seekOut.textContent = `${clock(k * d)} / ${clock(d)}`; }
seek.addEventListener('pointerdown', e => { if (!loaded || e.button) return; dragging = true; seek.setPointerCapture(e.pointerId); seek.classList.add('drag'); halt(); dragSeek(e); e.preventDefault(); });
seek.addEventListener('pointermove', e => { if (dragging) dragSeek(e); });
const endDrag = () => { if (!dragging) return; dragging = false; seek.classList.remove('drag'); secShown = -1; if (seekQ) { cancelAnimationFrame(seekQ); seekQ = 0; try { player.seek(seekTo); } catch (e) {} } onTime(); sync(); };
seek.addEventListener('pointerup', endDrag); seek.addEventListener('pointercancel', endDrag); seek.addEventListener('lostpointercapture', endDrag);
const jump = t => { if (!loaded) return; try { player.seek(clamp(t, 0, (player.dur || 1) - .05)); } catch (e) {} secShown = -1; onTime(); };

/* --------------------------------------------------------- lists and places */
const sorted = m => Object.keys(m).filter(i => byId.has(i)).sort((a, b) => m[b] - m[a]);
function accList(it) { const g = it.acc === 'kotryba' ? of('kotryba').filter(i => (i.topic || 'kotryba') === (it.topic || 'kotryba')) : of(it.acc); return {kind: 'acc', acc: it.acc, name: '@' + acc(it.acc).h, ids: g.map(i => i.id)}; }
function playIn(l, id) {            // l: {kind, name, ids}
  const from = tab === 'feed' && !prof ? (isMain() ? null : list.from) : {tab, prof}, k = Math.max(0, l.ids.indexOf(id));
  l = {...l, ids: [...l.ids, '__end'], idx: 0, from};
  want = true; place('feed', null); openList(l, k); sync();
}
function closeList() { const f = list.from; openFeed('all', true); if (f) place(f.tab, f.prof, f.prof); else sync(); }
function openFeed(kind, quiet) {
  if (kind === 'fol') { const on = new Set(accs.filter(a => st.follow[a])); if (!folList) { const flow = on.size ? new Flow(on) : null; folList = {kind: 'fol', flow, ids: flow ? flow.take(12) : ['__end'], idx: 0}; } }
  else if (!mainList) mainList = buildMain();
  const l = kind === 'fol' ? folList : mainList; want = true; openList(l, l.idx); if (!quiet) sync();
}
backBtn.innerHTML = IC.back; backBtn.addEventListener('click', closeList);
$('#feeds').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; b.blur();
  if (b.dataset.feed === 'learn') { halt(); $$('#feeds button').forEach(x => x.setAttribute('aria-selected', x === b)); if (window.LEARN) LEARN.feed(); return; }
  if (window.LEARN_ON && window.LEARN) { LEARN.hideFeed(); $$('#feeds button').forEach(x => x.setAttribute('aria-selected', x.dataset.feed === list.kind)); if (b.dataset.feed === list.kind) { want = true; return sync(); } }
  if (b.dataset.feed !== list.kind) openFeed(b.dataset.feed);
});

function buildMain(startId) {
  const last = st.last && byId.has(st.last.id) ? st.last : null, reels = items.some(i => !isToon(i)), flow = new Flow();
  let start = startId || (last && !last.done && fits(byId.get(last.id)) && (!reels || !isToon(byId.get(last.id))) ? last.id : null);     // do not start on an old cartoon when there are reels
  if (start && last && start === last.id) resume = last;
  const hist = st.hist.filter(i => byId.has(i) && fits(byId.get(i)) && i !== start && (!reels || !isToon(byId.get(i)))).slice(-12);
  hist.forEach(i => flow.out.push(i)); hist.slice(-3).forEach(i => flow.gap[byId.get(i).acc] = 0); if (start) flow.note(start);
  const ids = [...hist, ...(start ? [start] : []), ...flow.take(14)];
  return {kind: 'all', flow, ids, idx: hist.length};
}

/* level: one switch for everything. The video on the screen starts again in the new version */
const lvBtn = $('#lvl');
const drawLv = () => { lvBtn.textContent = lvl(); lvBtn.setAttribute('aria-label', `Level ${lvl()}. Change`); $$('[data-lv]').forEach(b => b.setAttribute('aria-checked', b.dataset.lv === lvl())); };
const lvRows = () => `<div class="lvs" role="radiogroup" aria-label="My level">${Object.keys(LV).map(k => `<button role="radio" data-lv="${k}" aria-checked="${k === lvl()}"><b>${k}</b><span>${LV[k][0]}<small>${LV[k][1]}</small></span></button>`).join('')}</div>`;
function setLevel(L, quiet) {
  if (!LV[L]) return; if (L === lvl()) return drawLv();
  const it = itemAt(cur), main = isMain(), kind = list.kind; leave(); st.set.level = L; st.last = null; save(); useLevel(); drawLv(); epCache.clear(); warmed.clear();
  if (!items.length) return;
  mainList = folList = null;
  if (main || list === EMPTY) { mainList = buildMain(it && fits(it) && !isToon(it) ? it.id : null); if (kind === 'fol') openFeed('fol', true); else { list = EMPTY; openList(mainList, mainList.idx); } }
  else { const l = list; openList(l, Math.max(cur, 0)); }
  if (!quiet) toast(`Level ${L}. Same videos, ${L === 'A1' ? 'easier' : L === 'B1' ? 'richer' : 'simple'} Russian`);
}
function askLevel() {
  const d = dlg.ask; d.innerHTML = `<h2 id="ask-h">My level</h2><p>The videos stay the same. Only the Russian changes.</p>${lvRows()}`;
  d.onclick = e => { const b = e.target.closest('[data-lv]'); if (!b) return; closeD(d); setLevel(b.dataset.lv); }; openD(d);
}
lvBtn.addEventListener('click', e => { e.stopPropagation(); lvBtn.blur(); askLevel(); });

const pages = {learn: $('#page-learn'), explore: $('#page-explore'), saved: $('#page-saved'), me: $('#page-me')}, pProf = $('#page-prof'), tabsEl = $('#tabs'), dark = matchMedia('(prefers-color-scheme:dark)');
function place(t, p, keep) {         // what is on top: the feed, a page, or an account over it
  toastEl.classList.remove('on'); const was = tab; tab = t; prof = p || null;
  for (const k in pages) pages[k].hidden = k !== t; pProf.hidden = !prof;
  const onFeed = t === 'feed' && !prof; feed.classList.toggle('off', !onFeed); feed.inert = !onFeed; tabsEl.classList.toggle('dark', onFeed);
  $$('button', tabsEl).forEach(b => b.dataset.tab === t ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  document.querySelector('meta[name=theme-color]').content = onFeed || dark.matches ? (onFeed ? '#000000' : '#0B0B0C') : '#ffffff';
  if (prof && !keep) drawProf(); else if (!prof && t !== 'feed' && (was !== t || !pages[t].firstChild)) DRAW[t]();
  if (!onFeed) { halt(); if (window.LEARN) LEARN.pause(); } else if (window.LEARN_ON && window.LEARN) LEARN.feed();
  layer();
}
function showTab(t) {
  if (t === 'feed') { if (tab === 'feed' && !prof) { if (!isMain()) { openFeed('all'); } return; } if (!isMain()) { place('feed'); openFeed('all'); return; } place('feed'); return sync(); }
  if (tab === t && !prof) { pages[t].scrollTo({top: 0, behavior: calm() ? 'auto' : 'smooth'}); return; }
  if (!isMain()) openFeed('all', true);
  place(t); pages[t].scrollTop = 0;
}
tabsEl.addEventListener('click', e => { const b = e.target.closest('button'); if (b) showTab(b.dataset.tab); });
function openProf(a) { if (!groups.has(a)) return; if (dlgOpen()) closeD(dlgOpen()); place(tab, a); pProf.scrollTop = 0; }

/* account page */
function drawProf() {
  const a = prof, o = acc(a), g = of(a), seen = g.filter(i => isSeen(i.id)).length, toon = g.every(isToon);
  const grid = l => `<div class="g3">${l.map(i => tile(i)).join('')}</div>`;
  let body; if (a === 'kotryba') { const ts = [...new Set(g.map(i => i.topic || 'kotryba'))]; body = ts.map(t => { const l = g.filter(i => (i.topic || 'kotryba') === t), n = TOPIC[t] || [t, t]; return `<h2 class="h2"><span lang="ru">${esc(n[0])}</span><small>${esc(n[1])}, ${l.filter(i => isSeen(i.id)).length} of ${l.length} watched</small></h2>${grid(l)}`; }).join(''); } else body = grid(g);
  pProf.innerHTML = `<header class="ph"><button data-a="back" aria-label="Back">${IC.back}</button><span>@${esc(o.h)}</span></header>
  <div class="prof"><div class="tp">${ava(a)}<div class="nums"><div><b>${g.length}</b>${g.length === 1 ? 'video' : 'videos'}</div><div><b>${seen}</b>watched</div></div></div>
  <h1 lang="ru">${esc(o.ru)}</h1><p lang="ru">${esc(o.bio[0])}</p><p>${esc(o.bio[1])}</p>${FIC.has(a) || g.some(i => i.fiction) ? '<span class="badge"><span lang="ru">Все истории вымышленные</span>&nbsp;(fiction)</span>' : toon ? '<span class="badge">Cartoons</span>' : ''}
  <div class="acts">${folBtn(a, 'btn')}<button class="btn sec" data-a="all">${seen && seen < g.length ? 'Continue watching' : 'Play all'}</button></div></div>${body}`;
}
pProf.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.a === 'back') goBack(); else if (d.fol) setFollow(d.fol, true);
  else if (d.play) playIn(accList(byId.get(d.play)), d.play);
  else if (d.a === 'all') { const g = of(prof), f = g.find(i => !isSeen(i.id)) || g[0]; playIn(accList(f), f.id); }
});
const goBack = () => { if (layered) { try { history.back(); return; } catch (e) {} } up(); };

/* explore */
const FILT = {all: ['Всё', 'All', () => true], real: ['Правда', 'True stories', i => !isToon(i) && !i.fiction && i.acc !== 'zagadki'], fic: ['Истории', 'Fiction', i => i.fiction], rid: ['Загадки', 'Riddles', i => i.acc === 'zagadki'], toon: ['Мультфильмы', 'Cartoons', isToon]};
let exF = 'all', exQ = '', exIds = [], exN = 0, exH = [0, 0], exIO = null;
function drawExplore() {
  const av2 = Object.keys(FILT).filter(k => items.some(FILT[k][2]));
  pages.explore.innerHTML = `<div class="find"><label>${IC.find}<span class="vh">Search</span><input type="search" placeholder="Search videos and accounts" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"><button class="x" aria-label="Clear" hidden>${IC.x}</button></label></div>
  <div id="ex-home"><div class="accs">${accs.map(a => `<button data-acc="${esc(a)}" class="${of(a).some(i => !st.opened[i.id]) ? 'new' : ''}">${ava(a)}<span lang="ru">${esc(acc(a).ru)}</span></button>`).join('')}</div>
  ${av2.length > 2 ? `<div class="chips" role="tablist" aria-label="Kind of video">${av2.map(k => `<button role="tab" data-f="${k}" aria-selected="${k === exF}" aria-label="${FILT[k][1]}"><span lang="ru">${FILT[k][0]}</span></button>`).join('')}</div>` : ''}<div class="mas"><div></div><div></div></div><i id="ex-end" style="display:block;height:1px"></i></div><div id="ex-res" hidden></div>`;
  const inp = $('input', pages.explore); inp.addEventListener('input', () => { exQ = inp.value; results(true); }); inp.addEventListener('focus', () => results(true));
  fillGrid();
}
function fillGrid() {
  const flow = new Flow(), ok = FILT[exF][2], mine = items.filter(fits), pool = mine.filter(ok);
  if (exF === 'all' && items.some(i => !isToon(i))) { flow.gap.zagadki = 9; exIds = flow.take(mine.length); exIds = [...new Set(exIds)]; for (const i of mine) if (!exIds.includes(i.id)) exIds.push(i.id); }
  else exIds = pool.map(i => [i.id, (isSeen(i.id) ? 1e6 : 0) + of(i.acc).indexOf(i) * 100 + hash(i.acc + dayKey()) % 100]).sort((a, b) => a[1] - b[1]).map(a => a[0]);
  exN = 0; exH = [0, 0]; $$('.mas>div', pages.explore).forEach(c => c.textContent = ''); moreGrid();
  if (exIO) exIO.disconnect(); if (window.IntersectionObserver) { exIO = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) moreGrid(); }, {root: pages.explore, rootMargin: '900px 0px'}); exIO.observe($('#ex-end')); } else while (exN < exIds.length) moreGrid();
}
function moreGrid() {
  const cols = $$('.mas>div', pages.explore); if (exN >= exIds.length || cols.length < 2) return; const AR = [[9, 14], [4, 5], [1, 1.12], [9, 16]];
  for (const id of exIds.slice(exN, exN += 16)) { const it = byId.get(id), r = AR[isToon(it) ? 1 : hash(id) % 4], c = exH[0] <= exH[1] ? 0 : 1; exH[c] += r[1] / r[0]; cols[c].insertAdjacentHTML('beforeend', tile(it, {ar: `${r[0]}/${r[1]}`, by: 1})); }
  if (exIO && exN < exIds.length) { const e = $('#ex-end'); exIO.unobserve(e); exIO.observe(e); }
}
function results(open) {
  const q = norm(exQ).trim(), r = $('#ex-res'), hm = $('#ex-home'); $('.find .x', pages.explore).hidden = !open; r.hidden = !open; hm.hidden = !!open; if (!open) return;
  if (!q) { r.innerHTML = `<h2 class="h2">Accounts</h2>${accs.map(accRow).join('')}`; return; }
  const ws = q.split(/\s+/), hit = t => ws.every(w => t.includes(w));
  const A = accs.filter(a => { const o = acc(a); return hit(norm(`${o.ru} ${o.en} ${o.h} ${o.bio.join(' ')}`)); });
  const V = items.map(i => [i, hit(i._s || (i._s = norm(`${i.ru} ${i.en} ${i.hook ? i.hook.ru + ' ' + i.hook.en : ''} ${i.words.map(w => w.join(' ')).join(' ')} ${(TOPIC[i.topic] || []).join(' ')}`)))]).filter(x => x[1]).map(x => x[0]).sort((x, y) => isToon(x) - isToon(y)).slice(0, 60);
  r._ids = V.map(i => i.id);
  r.innerHTML = (A.length ? `<h2 class="h2">Accounts</h2>${A.map(accRow).join('')}` : '') + (V.length ? `<h2 class="h2">Videos <small>${V.length}</small></h2><div class="g3">${V.map(i => tile(i)).join('')}</div>` : '') + (A.length || V.length ? '' : `<div class="empty"><h2>Nothing for “${esc(exQ.trim())}”</h2><p>Try one Russian or English word, for example <span lang="ru">море</span> or night.</p></div>`);
}
pages.explore.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (b.classList.contains('x')) { exQ = ''; $('input', pages.explore).value = ''; results(false); }
  else if (d.acc) openProf(d.acc); else if (d.fol) setFollow(d.fol, true);
  else if (d.f) { exF = d.f; $$('.chips button', pages.explore).forEach(x => x.setAttribute('aria-selected', x === b)); fillGrid(); }
  else if (d.play) { const res = b.closest('#ex-res'); playIn(res ? {kind: 'find', name: exQ.trim(), ids: res._ids} : {kind: 'explore', name: 'Explore', ids: exIds}, d.play); }
});

/* saved */
let seg = 'saved';
function drawSaved() {
  const ids = {saved: sorted(st.saved), liked: sorted(st.liked)}, words = Object.values(st.words).sort((a, b) => b.ts - a.ts);
  const sb = (k, n, l) => `<button role="tab" data-seg="${k}" aria-selected="${seg === k}">${l} ${n}</button>`; let body;
  if (seg === 'words') body = words.length
    ? `<div class="pad" style="padding-bottom:10px"><button class="btn" data-a="practise" style="width:100%">Practise ${words.length} ${words.length === 1 ? 'word' : 'words'}</button></div><ul class="words">${words.map(w => `<li><div class="w"><b lang="ru">${esc(w.ru)}</b><span>${esc(w.en)}</span></div><button class="say" data-say="${esc(w.ru)}" aria-label="Hear ${esc(bare(w.ru))}">${IC.say}</button><button data-del="${esc(w.ru)}" aria-label="Remove ${esc(bare(w.ru))}">${IC.bin}</button></li>`).join('')}</ul>`
    : empty('No words yet', 'Open the text of any video with the lines button on the right and save the words you want to keep.');
  else body = ids[seg].length ? `<div class="g3">${ids[seg].map(i => tile(byId.get(i))).join('')}</div>` : seg === 'saved' ? empty('Nothing saved yet', 'Tap the bookmark next to a video and it waits for you here.') : empty('No likes yet', 'Double-tap a video you want more of. Your feed learns from it.');
  pages.saved.innerHTML = `<h1 class="h1">Saved</h1><div class="chips" role="tablist" aria-label="Saved things">${sb('saved', ids.saved.length, 'Videos')}${sb('liked', ids.liked.length, 'Liked')}${sb('words', words.length, 'Words')}</div>` + body;
}
const empty = (h, p) => `<div class="empty"><h2>${h}</h2><p>${p}</p><button class="btn" data-a="feed">Open the feed</button></div>`;
pages.saved.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.seg) { seg = d.seg; drawSaved(); if (!e.detail) $(`[data-seg=${seg}]`, pages.saved).focus(); }
  else if (d.play) playIn({kind: seg, name: seg === 'saved' ? 'Saved' : 'Liked', ids: sorted(seg === 'saved' ? st.saved : st.liked)}, d.play);
  else if (d.del) { delete st.words[d.del]; save(); drawSaved(); }
  else if (d.say) speak(d.say); else if (d.a === 'feed') showTab('feed'); else if (d.a === 'practise') openCards();
});

/* me */
function drawMe() {
  const n = streak(), done = items.filter(i => isSeen(i.id)).length, days = new Set(st.days), today = (new Date().getDay() + 6) % 7, fol = accs.filter(a => st.follow[a]);
  const week = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'].map((d, i) => { const on = days.has(dayKey(dayBack(today - i))); return `<div class="${on ? 'on' : ''} ${i === today ? 'now' : ''}"><i>${on ? IC.check : ''}</i><span lang="ru">${d}</span></div>`; }).join('');
  const standalone = navigator.standalone || matchMedia('(display-mode:standalone)').matches;
  pages.me.innerHTML = `<h1 class="h1">Me</h1>
  <section class="streak" aria-label="Streak: ${n} days in a row"><div class="num"><strong>${n}</strong><div><span lang="ru">${plural(n, 'день', 'дня', 'дней')} подряд</span><small>${n === 1 ? 'day' : 'days'} in a row${days.has(dayKey()) ? '' : '. One video today keeps it going'}</small></div></div><div class="week">${week}</div></section>
  <div class="stats"><div><b>${done}</b>of ${items.length} videos watched</div><div><b>${Object.keys(st.words).length}</b>words saved</div><div><b>${sorted(st.liked).length}</b>videos liked</div></div>
  <h2 class="h2">Following</h2>${fol.length ? fol.map(accRow).join('') : '<p class="pad" style="color:var(--mut)">Nobody yet. Follow an account and you see more of it in your feed.</p>'}
  <h2 class="h2">Settings</h2><section class="set"><div class="r"><span>My level<small>${LV[lvl()][1]}</small></span><span class="opt" role="radiogroup" aria-label="My level">${Object.keys(LV).map(k => `<button role="radio" data-lv="${k}" aria-checked="${k === lvl()}">${k}</button>`).join('')}</span></div><button class="r" role="switch" aria-checked="${st.set.en}" data-set="en"><span>English subtitles<small>Under the Russian line</small></span><span class="sw"></span></button>
  <div class="r"><span>Speed</span><span class="opt" role="radiogroup" aria-label="Speed"><button role="radio" data-rate="1" aria-checked="${st.set.rate === 1}">1×</button><button role="radio" data-rate="0.75" aria-checked="${st.set.rate !== 1}">0.75×</button></span></div>
  <button class="r" data-a="credits"><span>Photo and video credits<small>Every author and licence</small></span>${IC.next}</button><button class="r" data-a="reset"><span>Reset my progress</span>${IC.next}</button></section>
  ${standalone ? '' : '<p class="tip"><b>Keep Лента on your home screen</b>Open your browser’s share button or menu and choose “Add to Home Screen”. It then opens full screen, like an app.</p>'}
  ${canStore ? '' : '<p class="tip"><b>Nothing is being stored</b>This browser blocks storage (often private mode), so likes, words and your streak are forgotten when you close the page.</p>'}`;
}
pages.me.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.lv) { setLevel(d.lv); const y = pages.me.scrollTop; drawMe(); pages.me.scrollTop = y; $(`[data-lv=${d.lv}]`, pages.me)?.focus({preventScroll: true}); }
  else if (d.set === 'en') { setEn(!st.set.en); b.setAttribute('aria-checked', st.set.en); }
  else if (d.rate) { setRate(+d.rate); $$('[data-rate]', pages.me).forEach(x => x.setAttribute('aria-checked', +x.dataset.rate === st.set.rate)); }
  else if (d.acc) openProf(d.acc); else if (d.fol) { setFollow(d.fol, true); } else if (d.a === 'reset') askReset(); else if (d.a === 'credits') openCredits();
});
const DRAW = {learn: () => window.LEARN && LEARN.draw(pages.learn), explore: drawExplore, saved: drawSaved, me: drawMe};

/* ----------------------------------------------------------------- dialogs */
const dlg = {sheet: $('#sheet'), cards: $('#cards'), ask: $('#ask')};
function openD(d) { if (d.open) return; if (d.showModal) d.showModal(); else d.setAttribute('open', ''); layer(); sync(); }
function closeD(d) { if (!d.open) return; if (d.close) d.close(); else { d.removeAttribute('open'); closed(d); } }
function closed(d) { layer(); if (d === dlg.cards && tab === 'saved') drawSaved(); if (!dlgOpen()) sync(); }
Object.values(dlg).forEach(d => { d.addEventListener('close', () => closed(d)); d.addEventListener('click', e => { if (e.target === d) closeD(d); }); });

/* browser Back goes up one level: sheet → account → page or list → feed */
let layered = false, ignorePop = false;
const deepUi = () => tab !== 'feed' || !!prof || !!dlgOpen() || !(isMain() || list === EMPTY);
let layerT = 0;
function layer() { clearTimeout(layerT); layerT = setTimeout(layerNow, 0); }      // several steps of one change count as one
function layerNow() { try { const need = deepUi(); if (need && !layered) { history.pushState({lenta: 1}, ''); layered = true; } else if (!need && layered) { layered = false; ignorePop = true; history.back(); setTimeout(() => ignorePop = false, 400); } } catch (e) { layered = false; } }
function up() { const d = dlgOpen(); if (d) closeD(d); else if (prof) { place(tab, null, true); if (tab === 'feed') sync(); } else if (tab !== 'feed') showTab('feed'); else if (!isMain()) closeList(); }
addEventListener('popstate', () => { if (ignorePop) { ignorePop = false; return; } if (!layered) return; layered = false; up(); layer(); });

const toggleWord = (w, it) => { if (st.words[w[0]]) delete st.words[w[0]]; else st.words[w[0]] = {ru: w[0], en: w[1] || '', id: it.id, ts: Date.now(), k: 0}; save(); };
const licUrl = l => { const m = /CC[ -]BY(-SA)?[ -]?(\d\.\d)?/i.exec(l || ''); return m ? `https://creativecommons.org/licenses/by${m[1] ? '-sa' : ''}/${m[2] || '4.0'}/` : /CC0/i.test(l || '') ? 'https://creativecommons.org/publicdomain/zero/1.0/' : ''; };
const ext = (u, t) => `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${t}</a>`;
const http = u => /^https?:\/\//i.test(u || '');
function credit(m) { const u = wiki(m.f), lu = licUrl(m.lic), n = esc(String(m.f).replace(/^File:/, '').replace(/\.[a-z0-9]+$/i, '').replace(/_/g, ' ')); return `<li>${u ? ext(u.page, n) : n}<span>${esc(m.by || 'Unknown author')}, ${lu ? ext(lu, esc(m.lic)) : esc(m.lic || 'see the file page')}, Wikimedia Commons</span></li>`; }
const uniq = ms => { const s = new Set(); return ms.filter(m => m && m.f && !s.has(m.f) && s.add(m.f)); };
function sheetShell(d, h, sub, chips, body) { d.innerHTML = `<div class="inner"><div class="grab"><i></i></div><header><div><h2 id="sheet-h">${h}</h2>${sub ? `<p>${sub}</p>` : ''}</div><button class="x" aria-label="Close">${IC.x}</button></header>${chips || ''}<div class="body">${body}</div></div>`;
  const g = $('.grab', d); let y0 = null;
  g.onpointerdown = e => { y0 = e.clientY; g.setPointerCapture(e.pointerId); };
  g.onpointermove = e => { if (y0 != null) d.style.transform = `translateY(${Math.max(0, e.clientY - y0)}px)`; };
  g.onpointerup = g.onpointercancel = e => { if (y0 == null) return; const dy = e.clientY - y0; y0 = null; d.style.transform = ''; if (dy > 70) closeD(d); };
}
/* everything about one video: words, text, sources and photo credits */
function openDetails(it, at) {
  const d = dlg.sheet, toon = isToon(it), ws = it.words, others = of(it.acc).filter(i => i !== it && (!toon || i.topic === it.topic)), k = others.findIndex(i => i.n > it.n), near = [...others.slice(Math.max(k, 0)), ...others.slice(0, Math.max(k, 0))].slice(0, 10);
  sheetShell(d, `<span lang="ru">${esc(it.ru)}</span>`, esc(it.en), `<div class="chips"><button data-to="words">Words</button><button data-to="text">Text</button>${toon ? '' : '<button data-to="src">Sources and photos</button>'}<button data-to="more">More</button></div>`,
    `<section data-s="words"><h2 class="h2">Words</h2>${ws.length ? `<ul class="words">${ws.map((w, i) => `<li><div class="w"><b lang="ru">${esc(w[0])}</b><span>${esc(w[1])}</span></div><button class="say" data-say="${esc(w[0])}" aria-label="Hear ${esc(bare(w[0]))}">${IC.say}</button><button data-w="${i}" aria-pressed="${!!st.words[w[0]]}" aria-label="Save ${esc(bare(w[0]))} to my words">${IC.mark}</button></li>`).join('')}</ul><button class="btn sec full" data-a="allw"></button>` : '<p class="pad" style="color:var(--mut)">This video has no word list.</p>'}</section>
    <section data-s="text"><h2 class="h2">Text <small>tap a line to hear it again</small></h2><ol class="lines"><li class="pad" style="color:var(--mut)">Loading the text…</li></ol></section>
    ${toon ? '' : `<section data-s="src"><h2 class="h2">Sources</h2><div class="srcs"></div><h2 class="h2">Photos and footage</h2><ul class="creds pics">${it.img ? credit(it.img) : ''}</ul><p class="note">Pictures are cropped, animated and colour-graded.</p></section>`}
    <section data-s="more"><h2 class="h2">More from @${esc(acc(it.acc).h)}</h2><div class="strip">${near.map(i => tile(i)).join('')}</div></section>`);
  const body = $('.body', d), to = s => { const x = $(`[data-s=${s}]`, d); if (x) body.scrollTop = x.offsetTop; };
  const lab = () => { const b = $('[data-a=allw]', d); if (b) { const all = ws.every(w => st.words[w[0]]); b.textContent = all ? 'All words saved' : 'Save all words'; b.disabled = all; } $$('[data-w]', d).forEach(x => x.setAttribute('aria-pressed', !!st.words[ws[+x.dataset.w][0]])); }; lab();
  const srcs = l => { const x = $('.srcs', d); if (!x) return; const ok = (l || []).filter(http); x.innerHTML = it.fiction ? '<p class="pad"><b lang="ru">Вымышленная история.</b> This story is fiction. We invented it.</p>' : ok.length ? `<ul class="creds">${ok.map(u => { let n = u; try { const p = new URL(u); n = p.hostname.replace(/^www\./, '') + decodeURIComponent(p.pathname).replace(/\/$/, '').replace(/_/g, ' '); } catch (e) {} return `<li>${ext(u, esc(n))}</li>`; }).join('')}</ul>` : '<p class="pad" style="color:var(--mut)">No sources are listed for this video.</p>'; };
  srcs(it.src && Array.isArray(it.src) ? it.src : []);
  episode(it).then(D => {
    const L = $('.lines', d); if (!D || !L) { if (L) L.closest('section').remove(); $('[data-to=text]', d)?.remove(); return; }
    const rows = D.type === 'reel' && D.sc.some(s => s.sys) ? D.sc.filter(s => s.ru || s.sys).map(s => ({ru: s.ru || s.sys, en: s.en, s: s.at ?? s.t, note: s.sys})) : D.lines || [];
    L.innerHTML = rows.map(l => `<li><button data-t="${+l.s || 0}"><b lang="ru">${esc(l.ru)}</b><span>${esc(l.en)}</span></button></li>`).join('');
    if (D.sc) { const c = $('.pics', d), ms = uniq([...D.sc.map(s => s.m), it.img]); if (c) c.innerHTML = ms.length ? ms.map(credit).join('') : '<li>This video has no photos. Everything is drawn.</li>'; }
    if (D.src) srcs(D.src); if (at) to(at);
  }).catch(() => { const L = $('.lines', d); if (L) L.innerHTML = '<li class="pad" style="color:var(--mut)">The text did not load. Check your connection.</li>'; });
  d.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; const v = b.dataset;
    if (b.classList.contains('x')) return closeD(d); if (v.say) return speak(v.say); if (v.to) return to(v.to);
    if (v.t) { if (it === itemAt(act)) { jump(+v.t - .15); want = true; } return closeD(d); }
    if (v.play) { const n = byId.get(v.play); closeD(d); return playIn(accList(n), n.id); }
    if (v.w) toggleWord(ws[+v.w], it); else if (v.a === 'allw') ws.forEach(w => st.words[w[0]] || toggleWord(w, it)); lab();
  };
  openD(d); if (at) to(at);
}
function openCredits() {
  const d = dlg.sheet, ms = uniq(items.map(i => i.img)), n = items.filter(i => !isToon(i)).length;
  sheetShell(d, 'Photo and video credits', ms.length ? `${ms.length} cover pictures. Each video also lists its own under “Sources and photos”` : '', '', ms.length ? `<ul class="creds" style="padding-top:8px">${ms.map(credit).join('')}</ul><p class="note">Pictures are cropped, animated and colour-graded.</p>` : `<p class="pad" style="padding-bottom:16px">${n ? 'The covers have no photos.' : 'The cartoons are our own drawings.'}</p>`);
  d.onclick = e => { const b = e.target.closest('button'); if (b && b.classList.contains('x')) closeD(d); }; openD(d);
}

/* flip cards */
function openCards() {
  const d = dlg.cards, all = Object.values(st.words); if (!all.length) return;
  const deck = all.map(w => [w, (w.k || 0) + Math.random()]).sort((a, b) => a[1] - b[1]).map(a => a[0]).slice(0, 20), total = deck.length; let right = 0, again = 0;
  const draw = () => {
    const w = deck[0];
    d.innerHTML = `<div class="top"><span class="prog"><i style="width:${right / total * 100}%"></i></span><em>${right}/${total}</em><button class="x" aria-label="Close">${IC.x}</button></div>` + (w
      ? `<button class="flip" aria-label="${esc(bare(w.ru))}. Turn the card"><span class="f3"><span class="side front"><span class="big" lang="ru">${esc(w.ru)}</span><span class="hint">Tap to turn</span></span><span class="side back"><span class="big">${esc(w.en)}</span><span class="mid" lang="ru">${esc(w.ru)}</span></span></span></button><button class="say" data-say="${esc(w.ru)}" aria-label="Hear the word">${IC.say}</button>
         <div class="acts"><button class="btn sec" data-r="0"><span lang="ru">Ещё раз</span><small>Again</small></button><button class="btn" data-r="1"><span lang="ru">Зна́ю!</span><small>I know it</small></button></div>`
      : `<div class="done"><h2 lang="ru">Отли́чно!</h2><p>${total} ${total === 1 ? 'word' : 'words'} done${again ? `, ${again} needed another look.` : ', all on the first try.'}</p><button class="btn" data-a="redo">Practise again</button><button class="btn sec" data-a="close">Back to my words</button></div>`);
  };
  d.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('x') || b.dataset.a === 'close') return closeD(d);
    if (b.dataset.a === 'redo') { closeD(d); setTimeout(openCards, 60); return; }
    if (b.dataset.say) return speak(b.dataset.say);
    if (b.classList.contains('flip')) { b.classList.toggle('turn'); const w = deck[0]; b.setAttribute('aria-label', b.classList.contains('turn') ? `${w.en}. Turn back` : `${bare(w.ru)}. Turn the card`); return; }
    if (b.dataset.r) { const w = deck.shift(), m = st.words[w.ru]; if (b.dataset.r === '1') { right++; if (m) m.k = (m.k || 0) + 1; } else { again++; if (m) m.k = 0; deck.splice(Math.min(3, deck.length), 0, w); } save(); draw(); const f = $('.flip', d) || $('.btn', d); if (f && !e.detail) f.focus(); }
  };
  draw(); openD(d);
}
function askReset() {
  const d = dlg.ask; d.innerHTML = `<h2 id="ask-h">Reset everything?</h2><p>Likes, saved videos, words, follows and your streak are deleted from this phone. This cannot be undone.</p><div class="acts"><button class="btn sec" data-a="no">Keep it</button><button class="btn" data-a="yes">Reset</button></div>`;
  d.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a === 'yes') { leave(); Object.assign(st, blank(), {gate: 3}); useLevel(); drawLv(); apply(); items.forEach(i => i._done = false); flush(); mainList = folList = null; closeD(d); openFeed('all', true); place('me'); drawMe(); toast('Progress reset'); } else closeD(d); };
  openD(d);
}

/* pronunciation with the phone's own Russian voice, if it has one */
let voice = null;
function findVoice() { try { voice = speechSynthesis.getVoices().find(v => /^ru/i.test(v.lang)) || null; } catch (e) {} document.documentElement.classList.toggle('voice', !!voice); }
try { if ('speechSynthesis' in window) { findVoice(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', findVoice); } } catch (e) {}
function speak(t) { try { const u = new SpeechSynthesisUtterance(bare(t)); u.lang = 'ru-RU'; u.voice = voice; u.rate = .85; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {} }

/* ----------------------------------------------------------------- global */
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || dlgOpen() || e.target.tagName === 'INPUT') return;
  if (gateOpen) { if ((e.key === ' ' || e.key === 'Enter') && e.target.id !== 'start') { e.preventDefault(); openGate(); } return; }
  if (tab !== 'feed' || prof) { if (e.key === 'Escape') goBack(); return; }
  const c = e.code, onBtn = e.target.closest && e.target.closest('button'), s = slideAt(cur);
  if (e.key === 'ArrowDown' || e.key === 'PageDown') step(1); else if (e.key === 'ArrowUp' || e.key === 'PageUp') step(-1);
  else if (e.key === 'ArrowRight') jump(player.time + 3); else if (e.key === 'ArrowLeft') jump(player.time - 3);
  else if (e.key === ' ') { if (onBtn) return; if (loaded) { if (e.repeat) return; want = !want; if (want && s) s.classList.remove('is-need'); sync(); } }
  else if (c === 'KeyL' && s) action('like', $('.like', s)); else if (c === 'KeyS' && s) action('save', $('.save', s)); else if (c === 'KeyW' && s) action('words');
  else if (e.key === 'Escape' && !isMain()) closeList(); else return;
  e.preventDefault();
});
$('#arrows').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { b.blur(); if (tab !== 'feed' || prof) { place('feed'); sync(); } step(+b.dataset.go); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) { remember(true); if (player && loaded) halt(); } else sync(); });
addEventListener('pagehide', () => remember(true));
addEventListener('resize', layout); addEventListener('orientationchange', () => setTimeout(layout, 250));
if (window.ResizeObserver) new ResizeObserver(() => { if (feed.clientHeight !== H || feed.clientWidth !== W) layout(); }).observe(feed);
document.addEventListener('gesturestart', e => e.preventDefault());
/* links: #/v/<video> and #/a/<account> */
function deep() {
  const m = /^#\/(v|a)\/(.+)$/.exec(location.hash); if (!m) return null; let id = m[2]; try { id = decodeURIComponent(id); } catch (e) {}
  try { history.replaceState(history.state, '', location.href.split('#')[0]); } catch (e) {}
  if (m[1] === 'a' ? groups.has(id) : byId.has(id)) return {[m[1]]: id}; toast('That link is not here any more'); return null;
}
addEventListener('hashchange', () => { const x = deep(); if (!x) return; if (x.a) return openProf(x.a); mainList = buildMain(x.v); place('feed'); openFeed('all'); });

function openGate() {
  if (!gateOpen) return; gateOpen = false; st.gate = 3; save(); want = true;
  if (player && !loaded) try { Promise.resolve(player.play()).catch(() => {}); } catch (e) {}   // unlocks the media element on iOS even if the video is still loading
  gate.classList.add('bye'); setTimeout(() => gate.remove(), calm() ? 0 : 280); sync();    // sync() calls play() inside the tap
}
gate.addEventListener('click', e => { const b = e.target.closest('[data-lv]'); if (b) return setLevel(b.dataset.lv, true); if (!e.target.closest('.lvs')) openGate(); });

async function boot() {
  $$('button', tabsEl).forEach(b => $('.ic', b).innerHTML = TAB[b.dataset.tab]); tabsEl.classList.add('dark');
  if (!gateOpen) gate.remove(); else $('#g-lv').innerHTML = lvRows(); drawLv();
  if (document.fonts) { const f = ['800 40px Sh', '700 40px Ru', '400 40px Dela']; await Promise.race([Promise.all(f.flatMap(x => [document.fonts.load(x, 'Привет'), document.fonts.load(x, 'Hello')])).catch(() => {}), wait(2500)]); }
  let cat = null;
  for (let k = 0; k < 2 && !cat; k++) try { const r = await fetch('catalog.json', {cache: k ? 'reload' : 'no-cache'}); if (r.ok) cat = await r.json(); } catch (e) { await wait(500); }
  if (cat) ingest(cat);
  if (!items.length) { gate.remove(); gateOpen = false; sc.innerHTML = '<article class="slide"><div class="endcard"><h2>The videos did not load</h2><p>Check your connection.</p><button class="btn" data-a="reload">Try again</button></div></article>'; seek.classList.add('none'); return; }
  makePlayer(); layout(); const x = deep(); mainList = buildMain(x && x.v); openList(mainList, mainList.idx); if (x && x.a) openProf(x.a);
}
boot();
})();
