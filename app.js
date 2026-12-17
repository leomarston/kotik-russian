/* Котик: swipe feed around one RUPlayer. No globals: the engine owns the global scope. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const wait = ms => new Promise(r => setTimeout(r, ms));
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const bare = s => String(s || '').replace(/\u0301/g, '');

/* ---------------------------------------------------------------- storage */
const KEY = 'kotik.v1';
const blank = () => ({liked: {}, saved: {}, words: {}, seen: {}, opened: {}, hist: [], days: [], last: null, set: {en: true, rate: 1}, gate: 0});
let canStore = true;
const st = blank();
(function read() {
  let o = null;
  try { localStorage.setItem(KEY + '.t', '1'); localStorage.removeItem(KEY + '.t'); o = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { canStore = e instanceof SyntaxError; }
  if (!o || typeof o !== 'object') return;
  const obj = v => v && typeof v === 'object' && !Array.isArray(v);
  for (const k of ['liked', 'saved', 'words', 'seen', 'opened']) if (obj(o[k])) st[k] = o[k];
  for (const k of ['hist', 'days']) if (Array.isArray(o[k])) st[k] = o[k].filter(x => typeof x === 'string');
  if (obj(o.last) && o.last.id) st.last = o.last;
  if (obj(o.set)) { st.set.en = o.set.en !== false; st.set.rate = o.set.rate === .75 ? .75 : 1; }
  st.gate = o.gate ? 1 : 0;
})();
let saveT = 0;
const flush = () => { clearTimeout(saveT); saveT = 0; try { localStorage.setItem(KEY, JSON.stringify(st)); canStore = true; } catch (e) { canStore = false; } };
const save = () => { if (!saveT) saveT = setTimeout(flush, 300); };
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dayBack = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return d; };
function streak() { const s = new Set(st.days); let i = s.has(dayKey()) ? 0 : 1, n = 0; while (s.has(dayKey(dayBack(i)))) { n++; i++; } return n; }
const plural = (n, a, b, c) => { const t = n % 10, h = n % 100; return t === 1 && h !== 11 ? a : t > 1 && t < 5 && (h < 12 || h > 14) ? b : c; };

/* ------------------------------------------------------- drawing, print style */
/* one printed shape: colour plate + ink plate off register */
const S = (d, f, w = 3.6, dx = 1.6, dy = -1.4) => `<path d="${d}" fill="${f}"/><path d="${d}" transform="translate(${dx} ${dy})" class="k" stroke-width="${w}"/>`;
const L = (d, w = 3.6, c) => `<path d="${d}" class="k" stroke-width="${w}"${c ? ` style="stroke:${c}"` : ''}/>`;
const E = (x, y, rx, ry = rx) => `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
const F = (d, f) => `<path d="${d}" fill="${f}"/>`;
const K = {ink: '#1B2138', teal: '#17706C', tealL: '#2E9088', cream: '#FBF0D9', tom: '#E8492F', tomD: '#B5311F', ochre: '#EFB23C', yel: '#FFD257', blue: '#8299B8', blueL: '#C3CFDC', pink: '#F2A08C', aqua: '#BDE3DB', glass: '#8FD0C9', wood: '#9C4F2A', crust: '#C9772F', green: '#D3E566', leaf: '#2F8F62'};
const svg = (inner, cls = '', vb = '0 0 100 100') => `<svg viewBox="${vb}"${cls ? ` class="${cls}"` : ''} aria-hidden="true" focusable="false">${inner}</svg>`;
const heart = 'M50 86C20 64 10 48 14 32 18 16 40 14 50 32 60 14 82 16 86 32 90 48 80 64 50 86Z';
const fish = S('M71 47c8-8 15-12 21-12-3 6-4 10-3 15 1 6 3 10 6 14-9-1-17-5-24-10Z', K.tom) + S('M38 33c3-8 9-11 14-12 1 4 5 4 7 8 3 1 6 4 8 8Z', K.tomD) + S('M24 51c2-13 14-21 28-21 12 0 21 8 24 18-3 13-14 21-27 21-9 0-15-3-19-8l-8-1c1-3 1-6 2-9Z', K.tom) + F(E(31, 41, 8), K.cream) + L(E(32, 40, 8), 3) + F(E(45, 41, 9), K.cream) + L(E(46, 40, 9), 3) + F(E(30, 41, 3), K.ink) + F(E(43, 41, 3.5), K.ink);
const MOT = {
  kotryba: `<g transform="translate(0 4)">${F('M16 30C6 44 4 66 16 80 22 88 34 92 50 92s28-4 34-12c12-14 10-36 0-50Z', K.glass)}<g transform="translate(11 25) scale(.78)">${fish}</g>${L('M20 48c-4 8-4 16-1 23', 4, K.cream)}${L('M17 29C7 43 5 65 17 79c6 8 18 12 34 12s28-4 34-12c12-14 10-36 0-50')}${S(E(50, 30, 35, 6), K.cream, 3.2)}${F('M18 27l3-21c7 2 12 7 15 14 9-2 19-2 28 0 3-7 8-12 15-14l3 21c-8 5-56 6-64 0Z', K.blue)}${F('M24 22l1-9c4 2 6 4 7 8ZM76 22l-1-9c-4 2-6 4-7 8Z', K.pink)}${L('M19 25l3-21c7 2 12 7 15 14 9-2 19-2 28 0 3-7 8-12 15-14l3 21')}${L('M36 25h9M56 25h9', 3)}</g>`,
  asmr: S('M66 60 96 78c3 2 2 9-3 8L60 70Z', K.wood) + S(E(42, 55, 37, 34), K.ink, 0) + F(E(42, 55, 31, 28), '#39435F') + S('M22 52c-2-10 10-16 18-14 6-6 20 0 18 10 8 6 4 18-6 18-6 8-18 6-20-2-8 0-12-6-10-12Z', K.cream, 3) + S(E(42, 54, 9.5, 8.5), K.yel, 3) + F(E(39, 51, 2.6, 2), K.cream) + L('M28 14c-5-5 4-8 0-13M44 12c-5-5 4-8 0-12M60 15c-5-5 4-8 0-13', 3.4),
  magic: S('M30 48c-7-13-8-28-2-34 8 6 12 16 13 33ZM60 48c2-16 6-27 14-33 6 7 4 21-3 34Z', K.blue) + F('M33 44c-4-8-4-15-2-21 4 5 6 12 7 21ZM64 45c1-9 4-16 8-21 2 7 0 14-3 21Z', K.pink) + S('M20 46h62l-5 43c-12 5-40 5-52 0Z', K.ink, 0) + F('m22.5 72 1.6 13c12 4 41 4 53 0L78.6 72c-14 4-42 4-56 0Z', K.tom) + S(E(51, 46, 45, 8.5), '#39435F', 3.4) + F(E(51, 47, 30, 4.6), K.ink) + F('m88 4 3 8 8 3-8 3-3 8-3-8-8-3 8-3ZM12 12l2 6 6 2-6 2-2 6-2-6-6-2 6-2ZM50 12l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z', K.yel) + L('m89 3 3 8 8 3-8 3-3 8-3-8-8-3 8-3ZM13 11l2 6 6 2-6 2-2 6-2-6-6-2 6-2ZM51 11l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z', 2.4),
  hello: S('M34 94c2-18 0-28-6-40-5-12-4-30 4-30 5 0 7 5 8 12-2-14-1-26 6-26 7 0 8 10 8 24 1-12 4-21 10-20 7 1 6 13 3 25 3-7 8-13 13-10 8 5-2 24-9 36-5 9-6 18-5 29Z', K.blue) + F('M44 50c8-4 18-2 20 5s-5 14-13 13-13-14-7-18Z', K.pink) + L('M12 34c-3 6-3 12 0 18M3 28c-5 9-4 20 0 29M90 18c3 4 4 8 4 13', 3.6),
  family: S('M63 92c-3-7-2-13 2-19-3-9 1-17 8-17s11 8 8 17c4 6 5 12 2 19Z', K.yel, 3.2) + S('M12 92C7 78 8 68 15 59 8 43 15 26 30 26s22 17 15 33c7 9 8 19 3 33Z', K.tom) + S('M44 92c-3-11-3-18 3-26-4-12 1-23 12-23s16 11 12 23c6 8 6 15 3 26Z', K.teal) + F(E(30, 42, 9, 9.5), K.cream) + F(E(59, 55, 7, 7.5), K.cream) + F(E(73, 65, 4.6, 5), K.cream) + F(E(27, 42, 1.6), K.ink) + F(E(34, 42, 1.6), K.ink) + F(E(56.5, 55, 1.4), K.ink) + F(E(62, 55, 1.4), K.ink) + F(E(71.5, 65, 1), K.ink) + F(E(75, 65, 1), K.ink) + F('m30 64 8 9-8 9-8-9Z', K.yel) + F('m59 72 6 7-6 7-6-7Z', K.pink),
  food: L('M36 28c-6-6 5-10 0-17M51 26c-6-6 5-10 0-17M66 28c-6-6 5-10 0-17', 3.4) + S('M8 48h84c0 24-14 40-32 42H40C22 88 8 72 8 48Z', K.cream) + S(E(50, 47, 42, 11), K.tomD, 3.4) + F(E(38, 46, 5, 2.5), K.cream) + F(E(58, 49, 4, 2), K.leaf) + F(E(68, 45, 3, 1.6), K.leaf) + L('M22 66c6 10 14 15 24 16', 3.4, K.teal),
  home: S('M70 34V14h11v30Z', K.tomD) + S('M18 46h64v46H18Z', K.cream) + S('M6 50 50 12l44 38Z', K.tom) + S('M28 58h17v16H28Z', K.yel, 3) + S('M56 92V58h16v34Z', K.teal, 3) + L('M36.5 58v16M28 66h17', 2.6) + F(E(60, 76, 2), K.yel) + L('M79 8c-4-3 2-5 0-8', 3),
  smallwords: `<g transform="rotate(-8 34 40)">${S('M8 14h48v50H8Z', K.yel)}<text x="32" y="51" style="font:800 40px Sh,sans-serif" text-anchor="middle" fill="${K.ink}">и</text></g><g transform="rotate(7 66 66)">${S('M36 44h58v44H36Z', K.cream)}<text x="65" y="77" style="font:800 36px Sh,sans-serif" text-anchor="middle" fill="${K.ink}">но</text></g>`,
  feelings: S(heart, K.tom) + `<g transform="translate(50 50)">${F(E(-15, -6, 8), K.cream)}${F(E(13, -6, 8), K.cream)}${F(E(-13, -4, 3.4), K.ink)}${F(E(15, -4, 3.4), K.ink)}${L('M-9 12c6 6 12 6 18 0', 3.4)}${L('M-25-18c4-4 9-4 12-2M10-20c4-2 9-1 12 3', 3.2)}</g>` + S('M24 60c5 7 6 10 3 13s-8 2-9-2c0-4 3-6 6-11Z', K.aqua, 2.6),
  shop: S('M62 50 72 8c8-4 14 2 12 10L74 52Z', K.crust) + L('M72 20l9 4M69 31l9 4', 3) + S('M44 50C36 30 34 18 42 8c8 8 10 20 9 42Z', K.leaf) + S('M16 46h68l6 46H10Z', K.cream) + L('M32 56c0 16 36 16 36 0', 3.6) + F('m50 72 6 7-6 7-6-7ZM32 75l3.5 4-3.5 4-3.5-4ZM68 75l3.5 4-3.5 4-3.5-4Z', K.tom),
  city: L('M50 16 66 2', 3.6) + S('M18 18h64c5 0 6 3 6 8v50c0 5-2 8-7 8H19c-5 0-7-3-7-8V26c0-5 1-8 6-8Z', K.tom) + F('M12 58h76v20c0 4-3 6-7 6H19c-4 0-7-2-7-6Z', K.cream) + L('M14 57h75', 3) + S('M20 32h27v21H20ZM53 32h27v21H53Z', K.aqua, 3) + F(E(24, 70, 5), K.yel) + L(E(25, 69, 5), 3) + F(E(76, 70, 5), K.yel) + L(E(77, 69, 5), 3) + S('M41 62h18v14H41Z', K.yel, 2.6) + `<text x="51" y="73.5" style="font:800 12px Sh,sans-serif" text-anchor="middle" fill="${K.ink}">7</text>` + L('M24 84v7M76 84v7', 5),
  time: S('M14 26c0-12 12-18 22-11L21 33c-4-1-7-4-7-7ZM86 26c0-12-12-18-22-11l15 18c4-1 7-4 7-7Z', K.yel) + L('M26 84 18 94M74 84l8 10', 5) + S(E(50, 55, 35), K.tom) + F(E(50, 55, 26), K.cream) + L(E(51, 54, 26), 3) + L('M50 38v18l13 8', 4.4) + L('M50 32v3M50 75v3M27 55h3M71 55h3', 3),
  weather: S('M50 14C24 14 8 32 6 54c8-7 17-7 22 0 6-8 16-8 22 0 6-8 16-8 22 0 5-7 14-7 22 0C92 32 76 14 50 14Z', K.tom) + F('M50 14c-12 8-20 22-22 40 6-8 16-8 22 0 6-8 16-8 22 0-2-18-10-32-22-40Z', K.yel) + L('M51 13c-12 8-20 22-22 40M51 13c12 8 20 22 22 40M51 12V6', 3) + L('M51 54v30c0 10-14 10-14 1', 4.4) + F(`${E(14, 72, 3.4)}${E(26, 86, 3.4)}${E(70, 76, 3.4)}${E(84, 66, 3.4)}${E(88, 88, 3.4)}`, K.cream) + L(`${E(14, 72, 3.4)}${E(26, 86, 3.4)}${E(70, 76, 3.4)}${E(84, 66, 3.4)}${E(88, 88, 3.4)}`, 2.2),
  out: S('M47 34V16h7v18Z', K.yel, 3) + S('M50.5 14c-5-5-1-8 0-13 2 5 6 8 0 13Z', K.tom, 2.4, .8, -.8) + S('M12 60c0-6 3-8 8-8h60c5 0 8 2 8 8v26H12Z', K.pink) + S('M22 52V40c0-4 2-6 6-6h44c4 0 6 2 6 6v12c-5 7-9 7-14 0-5 7-9 7-14 0-5 7-9 7-14 0-5 7-9 7-14 0Z', K.cream) + F('m26 66 6 7-6 7-6-7ZM50 66l6 7-6 7-6-7ZM74 66l6 7-6 7-6-7Z', K.tom) + S('M4 86h92l-5 8H9Z', K.aqua, 3),
  life: S('M8 34c14-6 30-5 42 3 12-8 28-9 42-3v52c-14-6-30-5-42 3-12-8-28-9-42-3Z', K.cream) + L('M51 36v51M18 46c8-3 16-2 23 2M18 58c8-3 16-2 23 2M18 70c8-3 16-2 23 2', 3) + S('M62 62 84 12l10 5-22 50-11 7Z', K.yel) + F('m84 12 10 5 3-7-10-5Z', K.tom) + L('m86 10 10 5 3-7-10-5ZM64 63l9 4', 3),
  saved: S('M24 10h52v78L50 70 24 88Z', K.yel) + F('m50 28 9 11-9 11-9-11Z', K.tom),
  liked: S(heart, K.tom),
  other: '<use href="#cat"/>'
};
const COL = {kotryba: K.ochre, asmr: '#EC6A4E', magic: '#8FD0C9', hello: K.green, family: K.pink, food: K.yel, home: '#A9CDB3', smallwords: '#E9D3A4', feelings: '#F6C1B3', shop: K.aqua, city: '#9DB0CB', time: K.blueL, weather: '#BFE0E6', out: '#E9A259', life: '#D8C08E', saved: K.blue, liked: K.pink};
const tint = t => COL[t] || [K.green, K.pink, K.aqua, K.yel, K.blueL][[...String(t)].reduce((a, c) => a + c.charCodeAt(0), 0) % 5];
const mot = (t, cls) => svg(MOT[t] || MOT.other, cls);

/* embroidery: one diamond per episode, red when watched */
const DIA = [[2, 0], [1, 1], [3, 1], [0, 2], [2, 2], [4, 2], [1, 3], [3, 3], [2, 4]];
const DIA7 = [[3, 0], [2, 1], [4, 1], [1, 2], [3, 2], [5, 2], [0, 3], [2, 3], [3, 3], [4, 3], [6, 3], [1, 4], [3, 4], [5, 4], [2, 5], [4, 5], [3, 6]];
const cells = (list, x, y) => list.map(([a, b]) => `M${x + a} ${y + b}h1v1h-1z`).join('');
function stitches(flags, perRow, opt = {}) {
  const n = flags.length, cols = Math.max(perRow || n, 1), gx = 7, gy = 7; let d = '', t = '', o = '';
  flags.forEach((f, i) => { const x = (i % cols) * gx, r = Math.floor(i / cols), y = r * gy; if (f) { if (opt.two && r % 2) t += cells(DIA, x, y); else d += cells(DIA, x, y); } else o += opt.dots ? cells([[2, 2]], x, y) : cells([[2, 0], [1, 1], [3, 1], [0, 2], [4, 2], [1, 3], [3, 3], [2, 4]], x, y); });
  return `<svg class="st" style="max-width:${cols * 24}px" viewBox="0 0 ${cols * gx - 2} ${Math.ceil(n / cols) * gy - 2}" shape-rendering="${cols > 14 ? 'auto' : 'crispEdges'}" aria-hidden="true"><path class="n" d="${o}"/><path class="d" d="${d}"/><path class="t" d="${t}"/></svg>`;
}
const star = on => `<svg class="st" viewBox="0 0 7 7" shape-rendering="crispEdges" aria-hidden="true"><path class="${on ? 'd' : 'n'}" d="${cells(on ? DIA7 : DIA7.filter(([a, b]) => Math.abs(a - 3) + Math.abs(b - 3) === 3), 0, 0)}"/></svg>`;

/* icons, 40-unit grid: colour plate (.pl) + ink (.k) */
const I = (pl, k, x = '') => svg(`<path class="pl" d="${pl}"/><g transform="translate(1.2 -1.2)"><path class="k" d="${k || pl}"/></g>${x}`, '', '0 0 40 40');
const dHeart = 'M20 34.5C8 26 4 19 5.5 13 7 6 16 5.5 20 13 24 5.5 33 6 34.5 13 36 19 32 26 20 34.5Z', dMark = 'M9.5 5h21v30L20 27 9.5 35Z', dTag = 'M3 11 37 9l-1 21L4 31Z';
const IC = {
  like: I(dHeart), save: I(dMark),
  words: I('M4 9.5 24 6l4.5 25L8 34.5ZM28 10l8 1.5L32 33l-4-.7Z', 'M4 9.5 24 6l4.5 25L8 34.5ZM28 10l8 1.5L32 33l-3.5-.6', '<text x="17" y="25.5" transform="rotate(-9 17 22)" style="font:800 17px Sh,sans-serif">Я</text>'),
  en: I(dTag, '', '<text x="20.5" y="24.5">EN</text><path class="k cut" d="M8 33 33 7" style="stroke:#E8492F;stroke-width:3.4"/>'),
  share: I('M22 5.5 37 18 22 30.5v-7.5C13 22.5 8 25 4 32 4 20 11 13.5 22 13Z'),
  play: svg(`<path class="pl" fill="${K.cream}" d="M11 5.5 35.5 20 11 34.5Z"/><path transform="translate(1 -1)" class="k" stroke-width="2.6" d="M11 5.5 35.5 20 11 34.5Z"/>`, '', '0 0 40 40'),
  say: svg(`<path fill="${K.cream}" d="M5 15h7l9-8v26l-9-8H5Z"/><g transform="translate(1 -1)"><path class="k" d="M5 15h7l9-8v26l-9-8H5ZM27 14c3 4 3 8 0 12M32 9c6 7 6 15 0 22"/></g>`, '', '0 0 40 40'),
  x: svg('<path d="m5 5 14 14M19 5 5 19"/>', '', '0 0 24 24'),
  bin: svg('<path class="k" d="M8 12h24M16 12V7h8v5M11 12l2 22h14l2-22M17.5 18v10M22.5 18v10"/>', '', '0 0 40 40'),
  next: svg('<path d="M0 0 9 5.5 0 11Z"/>', '', '0 0 9 11')
};
const speedIcon = r => I(dTag, '', `<text x="20.5" y="${r === 1 ? 24.5 : 24}"${r === 1 ? '' : ' style="font-size:11.5px"'}>${r === 1 ? '1×' : '0.75'}</text>`);
const TAB = {
  feed: svg(`<path class="pl" d="M7 19C5.5 12 6 6 8 3.5c3.5 1 6 4 8 6.5h8c2-2.5 4.5-5.5 8-6.5 2 2.5 2.5 8.5 1 15.5 3 7 1 13-5 15.5s-11 2-16 0S4 26 7 19Z"/><g transform="translate(1.2 -1)"><path class="k" d="M7 19C5.5 12 6 6 8 3.5c3.5 1 6 4 8 6.5h8c2-2.5 4.5-5.5 8-6.5 2 2.5 2.5 8.5 1 15.5 3 7 1 13-5 15.5s-11 2-16 0S4 26 7 19ZM11 20h6M23 20h6M17 27c1 2 3 2 3 0 0 2 2 2 3 0"/></g>`, '', '0 0 40 40'),
  topics: svg(`<path class="pl" style="--p:${K.tom}" d="m20 3 8 8-8 8-8-8ZM20 21l8 8-8 8-8-8Z"/><path class="pl" style="--p:${K.tealL}" d="m11 12 8 8-8 8-8-8ZM29 12l8 8-8 8-8-8Z"/><path transform="translate(1 -1)" class="k" d="m20 3 8 8-8 8-8-8ZM20 21l8 8-8 8-8-8ZM11 12l8 8-8 8-8-8ZM29 12l8 8-8 8-8-8Z"/>`, '', '0 0 40 40'),
  saved: svg(`<path class="pl" style="--p:${K.yel}" d="${dMark}"/><path transform="translate(1.2 -1.2)" class="k" d="${dMark}"/>`, '', '0 0 40 40'),
  me: svg(`<path class="pl" style="--p:${K.pink}" d="M6 7 35 5l-1 29L5 35Z"/><path transform="translate(1.2 -1.2)" class="k" d="M6 7 35 5l-1 29L5 35Z"/><text x="20.5" y="26.5">Я</text>`, '', '0 0 40 40')
};

/* ------------------------------------------------------------------- data */
let items = [], byId = new Map(), topics = [], tmap = new Map(), order = [];
const EASE = {hello: 0, food: .25, family: .5, home: 1.2, smallwords: 1.5, feelings: 1.9, shop: 2.2, time: 2.5, city: 2.8, weather: 3.1, out: 3.5, life: 3.9};
const STAR = 'kotryba', ASMR = 'asmr', MAGIC = 'magic', LEAD = [STAR, MAGIC, ASMR];
const ofTopic = t => items.filter(i => i.topic === t);
const numOf = it => ofTopic(it.topic).indexOf(it) + 1;

function ingest(cat) {
  const num = id => +(/(\d+)\D*$/.exec(id) || [0, 0])[1];
  const raw = (cat.items || []).filter(i => i && i.id && !byId.has(i.id) && byId.set(i.id, i));
  items = raw.map((i, k) => ({...i, ru: i.ru || '', en: i.en || '', words: Array.isArray(i.words) ? i.words.filter(w => w && w[0]) : [], k}))
    .sort((a, b) => a.topic === b.topic ? num(a.id) - num(b.id) || a.k - b.k : a.k - b.k);
  byId = new Map(items.map(i => [i.id, i]));
  topics = (cat.topics || []).filter(t => items.some(i => i.topic === t.id));
  for (const i of items) if (!topics.some(t => t.id === i.topic)) topics.push({id: i.topic, ru: i.topic, en: i.topic});
  const rank = t => (LEAD.indexOf(t.id) + 1) || 9;
  topics = topics.map((t, k) => [t, k]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map(a => a[0]);
  tmap = new Map(topics.map(t => [t.id, t]));
  const seenIn = {};
  order = items.map(i => ({id: i.id, s: (seenIn[i.topic] = (seenIn[i.topic] || 0) + 1) + (EASE[i.topic] ?? 3)})).sort((a, b) => a.s - b.s).map(a => a.id);
}

/* Lay a list out for the feed. Every six slides: two of the Cat and the Fish (always in story order), one magic trick, one cooking short, two from the other topics. A series that runs out hands its place to the others. */
const BEAT = [STAR, '', MAGIC, STAR, ASMR, ''];
function mix(ids, prev) {
  const top = id => byId.get(id).topic, pool = {'': []}, out = []; let last = prev ? top(prev) : '';
  LEAD.forEach(t => pool[t] = []); ids.forEach(i => (pool[top(i)] || pool['']).push(i));
  pool[STAR].sort((a, b) => numOf(byId.get(a)) - numOf(byId.get(b)));
  for (let n = prev ? (LEAD.includes(last) ? BEAT.indexOf(last) + 1 : 2) : 0; out.length < ids.length; n++) {
    const p = [BEAT[n % 6], '', MAGIC, ASMR, STAR], k = p.find(t => pool[t].length && (t === '' || t !== last)) ?? p.find(t => pool[t].length), q = pool[k];
    let at = 0; if (k === '') { at = q.findIndex(i => top(i) !== last); if (at < 0 || at > 12) at = 0; }
    const id = q.splice(at, 1)[0]; last = top(id); out.push(id);
  }
  return out;
}
const isSeen = id => !!st.seen[id];

/* ------------------------------------------------------------------- feed */
const feed = $('#feed'), sc = $('#scroller'), fx = $('#fx'), seek = $('#seek'), seekBar = $('#seek b'), seekKnob = $('#seek .knob'), seekOut = $('#seek output'), filterBtn = $('#filter'), gate = $('#gate');
let W = 390, H = 700, tall = false;
let list = {kind: 'all', ids: [], idx: 0}, mainList = null;   // ids may hold '__end'
let cur = -1, act = -1, token = 0, loaded = false, want = true, fails = 0;
let locked = false, settleT = 0, metaT = 0, slowT = 0, skipT = 0, tab = 'feed', gateOpen = !document.documentElement.classList.contains('back');
const posterState = new Map();   // id -> 'ok' | 'no'
const canvas = document.createElement('canvas'); canvas.setAttribute('aria-hidden', 'true');
let player = null;

const itemAt = i => byId.get(list.ids[i]);
const slideAt = i => sc.children[i];

function layout() {
  W = feed.clientWidth; H = feed.clientHeight; if (!W || !H) return;
  const sTop = parseFloat(getComputedStyle(probe).paddingTop) || 0, full = W * 16 / 9, spare = H - full;
  let ft = 0, fx = 0, fh, cw = W, ch = full, cy = 0, head = false; tall = spare >= 50;
  if (tall) {                       // whole picture + title strip below, the rest above
    const strip = Math.min(spare, 62), up = spare - strip;
    head = up - sTop >= 33; ft = up >= 33 || sTop ? Math.min(up, sTop + 40) : 0; fh = ch;
  } else if (spare >= 0) fh = ch;
  else {                            // short screen: trim at most 5 % of the wall at the top, then narrow. The subtitles reach the bottom edge, so nothing is cut there
    fh = H - 4; ch = Math.min(full, fh / .95); cw = ch * 9 / 16; if (W - cw < 8) { cw = W; ch = full; } cy = fh - ch;
    fx = W - cw < 70 ? 0 : (W - cw) / 2;   // flush left: the buttons get the free strip on the right and hide less of the picture
  }
  const set = (k, v) => feed.style.setProperty(k, v.toFixed(2) + 'px');
  set('--ft', ft); set('--fx', fx); set('--fh', fh); set('--cw', cw); set('--ch', ch); set('--cy', cy); set('--pb', H - (ft + cy + ch * .725));
  feed.classList.toggle('tall', tall); feed.classList.toggle('short', !tall); feed.classList.toggle('head', head);
  if (cur >= 0) { locked = true; sc.scrollTop = cur * H; requestAnimationFrame(() => { sc.scrollTop = cur * H; requestAnimationFrame(() => locked = false); }); }
}
const probe = document.body.appendChild(Object.assign(document.createElement('i'), {style: 'position:fixed;visibility:hidden;padding-top:env(safe-area-inset-top,0px)'}));

function posterInto(img, id) {     // decode quietly; a missing poster leaves the printed card visible
  if (posterState.get(id) === 'no') { img.remove(); return; }
  img.alt = ''; img.decoding = 'async';
  img.onload = () => { posterState.set(id, 'ok'); img.classList.add('ok'); };
  img.onerror = () => { posterState.set(id, 'no'); img.remove(); };
  img.src = `eps/${encodeURIComponent(id)}.jpg`;
}
function slideHTML(it) {
  const t = tmap.get(it.topic), c = tint(it.topic), n = it.topic === STAR ? ofTopic(STAR)[numOf(it)] : null;
  const title = `<b class="ru" lang="ru">${esc(it.ru)}</b>${it.en ? `<span class="en">${it.topic === STAR ? `Episode ${numOf(it)}: ` : ''}${esc(it.en)}</span>` : ''}`;
  return `<div class="frame"><div class="card" style="--c:${c}"><div class="art">${mot(it.topic)}<b lang="ru">${esc(it.ru)}</b></div><div class="band"></div></div><img class="poster"></div>
  <button class="tap" aria-label="Play or pause"></button>
  <div class="meta ${n ? 'has-next' : ''}"><div class="chips"><button class="tag chip" style="--c:${c}" data-topic="${esc(it.topic)}" aria-label="Show the topic ${esc(t.en)}"><span lang="ru">${esc(t.ru)}</span>${it.topic === STAR ? ` ${numOf(it)}` : ''}</button>${n ? `<button class="tag next" data-next="${esc(n.id)}" aria-label="Next episode of this series: ${esc(n.en)}">Episode ${numOf(n)} ${IC.next}</button>` : ''}</div><div class="tt">${title}</div></div>
  <div class="rail">
    <button class="like" data-a="like" aria-label="Like" aria-pressed="${!!st.liked[it.id]}">${IC.like}</button>
    <button class="save" data-a="save" aria-label="Save episode" aria-pressed="${!!st.saved[it.id]}">${IC.save}</button>
    <button class="wordsb" data-a="words" aria-label="Words in this episode" aria-haspopup="dialog">${IC.words}</button>
    <button class="speed" data-a="speed" aria-label="Slow speed, 0.75×" aria-pressed="${st.set.rate !== 1}">${speedIcon(st.set.rate)}</button>
    <button class="en" data-a="en" aria-label="English subtitles" aria-pressed="${st.set.en}">${IC.en}</button>
    <button class="share" data-a="share" aria-label="Share this episode">${IC.share}</button>
  </div>
  <div class="state s-play">${IC.play}<span class="tag">Tap to play with sound</span></div>
  <div class="state s-load" role="status"><div class="pr"><svg class="st" viewBox="0 0 19 5" shape-rendering="crispEdges" aria-hidden="true"><path class="d m" d="${cells(DIA, 0, 0)}"/><path class="d m" d="${cells(DIA, 7, 0)}"/><path class="d m" d="${cells(DIA, 14, 0)}"/></svg><span class="vh">Loading</span></div></div>
  <div class="state s-err"></div>`;
}
function endHTML() {
  const t = tmap.get(list.topic), ids = list.ids.filter(i => i !== '__end'), done = ids.filter(isSeen).length;
  const nextT = t && topics[(topics.indexOf(t) + 1) % topics.length];
  const c = t ? tint(t.id) : tint(list.kind);
  return `<div class="endcard" style="--c:${c}">${mot(t ? t.id : list.kind)}<h2 class="press" data-t="Коне́ц" lang="ru" style="font-size:46px">Коне́ц</h2>
  <p><b>The end of ${esc(t ? '“' + t.en + '”' : 'this list')}.</b><br>${done} of ${ids.length} watched.</p>
  ${nextT && nextT !== t ? `<button class="btn deep" data-topic="${esc(nextT.id)}"><span>Next topic: ${esc(nextT.en)}</span></button>` : ''}
  <button class="btn quiet" data-a="restart"><span>Watch again</span></button>
  <button class="btn quiet" data-a="all"><span>Back to all topics</span></button></div>`;
}
function fillSlide(i) {
  const s = slideAt(i); if (!s || s.dataset.f) return;
  s.dataset.f = '1'; const it = itemAt(i);
  if (!it) { s.innerHTML = endHTML(); return; }
  s.setAttribute('aria-label', bare(it.en || it.ru)); s.innerHTML = slideHTML(it); posterInto($('.poster', s), it.id);
}
function clearSlide(i) { const s = slideAt(i); if (!s || !s.dataset.f || s.contains(canvas)) return; delete s.dataset.f; s.className = 'slide'; s.textContent = ''; }
function renderWindow() { for (let i = 0; i < sc.children.length; i++) { const near = Math.abs(i - cur) <= 2; if (near) fillSlide(i); else if (sc.children[i].dataset.f) clearSlide(i); } }
function grow(n) { const f = document.createDocumentFragment(); while (n-- > 0) { const s = document.createElement('article'); s.className = 'slide'; f.append(s); } sc.append(f); }
function extend() {                 // the feed never ends: after everything fresh, replay the least recently watched
  if (list.kind !== 'all' || cur < list.ids.length - 5) return;
  const more = mix([...order].sort((a, b) => (st.seen[a] || 0) - (st.seen[b] || 0)), list.ids[list.ids.length - 1]);
  list.ids.push(...more); grow(more.length);
}
function openList(l, idx) {
  if (list.kind === 'all' && l !== list && list.ids.length) { list.idx = Math.max(cur, 0); mainList = list; }
  leave(); list = l; cur = act = -1; sc.textContent = ''; canvas.remove(); grow(l.ids.length);
  const t = tmap.get(l.topic), name = t ? t.ru : l.kind === 'saved' ? 'Моё' : l.kind === 'liked' ? 'Люблю́' : '';
  filterBtn.hidden = l.kind === 'all';
  if (name) { filterBtn.style.setProperty('--c', t ? tint(t.id) : K.yel); filterBtn.innerHTML = `<span lang="ru">${esc(name)}</span>${IC.x}`; filterBtn.setAttribute('aria-label', `Close ${t ? t.en : l.kind} and show all topics`); }
  layout(); goTo(clamp(idx, 0, l.ids.length - 1), true);
}
function goTo(i, now) {
  i = clamp(i, 0, list.ids.length - 1);
  if (now || calm()) { locked = true; sc.style.scrollSnapType = 'none'; sc.scrollTop = i * H; sc.style.scrollSnapType = ''; setCurrent(i); activate(); requestAnimationFrame(() => requestAnimationFrame(() => locked = false)); }
  else sc.scrollTo({top: i * H, behavior: 'smooth'});
}
let goal = -1, goalT = 0;
function step(d) { const from = goal >= 0 ? goal : cur; goal = clamp(from + d, 0, list.ids.length - 1); clearTimeout(goalT); goalT = setTimeout(() => goal = -1, 700); goTo(goal); }

function remember(force) {
  const it = itemAt(act); if (!it || !loaded) return;
  st.last = {id: it.id, t: Math.round((player.time || 0) * 10) / 10, done: !!it._done}; if (force) flush(); else save();
}
function leave() {
  clearTimeout(slowT); clearTimeout(skipT); clearTimeout(metaT); token++;
  if (loaded) remember();
  loaded = false; if (player) try { player.pause(); } catch (e) {}
}
function setCurrent(i) {
  if (i === cur) return;
  if (act >= 0 && act !== i) { const s = slideAt(act); leave(); if (s) s.classList.remove('is-paused', 'is-need', 'is-slow', 'meta-off'); act = -2; }
  cur = i; want = true; bar(0, 1); seek.classList.toggle('none', !itemAt(i)); renderWindow();
}
const canPlay = () => tab === 'feed' && !document.hidden && !gateOpen && !document.querySelector('dialog[open]') && !dragging;

async function activate() {
  if (act === cur || cur < 0) { sync(); return; }
  act = cur; const s = slideAt(cur), it = itemAt(cur); if (!s) return;
  leave(); const my = token; fillSlide(cur); extend(); renderWindow();
  if (!it) return;
  it._done = false; s.className = 'slide';
  st.opened[it.id] = Date.now(); st.hist = st.hist.filter(h => h !== it.id).concat(it.id).slice(-40); save();
  if (!player) return fail(my, 'The cartoon engine did not load. Check your connection.', true);
  $$('.slide.is-live', sc).forEach(x => x.classList.remove('is-live'));
  $('.frame', s).append(canvas);
  slowT = setTimeout(() => s.classList.add('is-slow'), 450);
  try {
    await Promise.race([Promise.resolve(player.load(it)), wait(20000).then(() => { throw new Error('timeout'); })]);
  } catch (e) { if (my === token) fail(my); return; }
  if (my !== token) return;
  clearTimeout(slowT); s.classList.remove('is-slow'); loaded = true;
  apply(); const dur = player.dur || it.dur || 0;
  if (resume && resume.id === it.id && resume.t > 2 && resume.t < dur - 3) { try { player.seek(resume.t); } catch (e) {} }
  resume = null; onTime(); seek.setAttribute('aria-valuemax', Math.round(dur));
  s.classList.add('is-live'); sync();
}
let resume = null;
function apply() { if (!player) return; player.rate = st.set.rate; player.showEn = st.set.en; player.muted = false; }

function sync() {                   // one place decides whether the cartoon runs
  const s = slideAt(act); if (!s || !loaded) return;
  s.classList.toggle('is-paused', !want && !s.classList.contains('is-need'));
  if (want && canPlay()) tryPlay(s); else { try { player.pause(); } catch (e) {} clearTimeout(metaT); if (!want) s.classList.remove('meta-off'); }
}
async function tryPlay(s) {
  const my = token; s.classList.remove('is-paused');
  try {
    const r = Promise.resolve(player.play()), ua = navigator.userActivation;
    // a locked AudioContext can stay pending for ever instead of rejecting
    if (ua && !ua.hasBeenActive) await Promise.race([r, wait(1200).then(() => { throw Object.assign(new Error('tap'), {name: 'NotAllowedError'}); })]); else await r;
  } catch (e) {
    if (my !== token) return;
    if (e && e.name === 'NotAllowedError') { if (navigator.userActivation && navigator.userActivation.hasBeenActive && !player.paused) return; want = false; try { player.pause(); } catch (x) {} s.classList.remove('is-paused'); s.classList.add('is-need'); }
    else if (!(e && e.name === 'AbortError')) fail(my);
    return;
  }
  if (my !== token) return;
  if (!want || !canPlay()) { player.pause(); return; }
  fails = 0; s.classList.remove('is-need'); hideMetaSoon(s); prefetch();
}
/* warm the cache with the next episode so that a swipe starts at once */
const warmed = new Set(); let warmT = 0;
function prefetch() {
  clearTimeout(warmT); const it = itemAt(act + 1); if (!it || warmed.has(it.id) || it.type === 'video' || (navigator.connection || {}).saveData) return; const my = token;
  warmT = setTimeout(() => { if (my !== token) return; warmed.add(it.id); for (const x of ['json', 'mp3']) fetch(`eps/${encodeURIComponent(it.id)}.${x}`, {priority: 'low'}).then(r => r.blob()).catch(() => {}); }, 2500);
}
function hideMetaSoon(s) { clearTimeout(metaT); metaT = setTimeout(() => { if (want && s === slideAt(act) && !nearEnd()) s.classList.add('meta-off'); }, 3600); }
const nearEnd = () => { const it = itemAt(act); return it && it.topic === STAR && player && player.dur && (player.time > player.dur - 5 || it._done); };

function fail(my, msg, hard) {
  if (my !== token) return; const s = slideAt(act); if (!s || s.classList.contains('is-error')) return;
  clearTimeout(slowT); loaded = false; fails++; s.classList.remove('is-live', 'is-slow', 'is-paused', 'is-need'); s.classList.add('is-error');
  const auto = !hard && fails <= 3 && act < list.ids.length - 1;
  $('.s-err', s).innerHTML = `<div class="pr"><b lang="ru">Ой!</b><p>${esc(msg || 'This episode did not load.')}${auto ? ' The next one starts in a moment.' : ''}</p><button class="btn" data-a="retry"><span>Try again</span></button></div>`;
  if (auto) skipT = setTimeout(() => { if (my === token && tab === 'feed' && !gateOpen) step(1); }, 3000);
}

/* progress */
let barQ = 0, barK = 0, secShown = -1;
function bar(t, d) { barK = d ? clamp(t / d, 0, 1) : 0; if (!barQ) barQ = requestAnimationFrame(() => { barQ = 0; seekBar.style.transform = `scaleX(${barK})`; seekKnob.style.transform = `translateX(${clamp(barK * W, 14, W - 14)}px)`; }); }
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function onTime() {
  if (!player || act < 0) return; const it = itemAt(act); if (!it) return;
  const d = player.dur || it.dur || 1, t = player.time || 0; if (!dragging) bar(t, d);
  const sec = Math.floor(t); if (sec === secShown) return; secShown = sec;
  seek.setAttribute('aria-valuenow', sec); seek.setAttribute('aria-valuetext', `${clock(t)} of ${clock(d)}`);
  if (loaded && !player.paused) { if (t >= d * .85) markSeen(it); if (sec % 3 === 0) remember(); if (nearEnd()) { const s = slideAt(act); if (s) s.classList.remove('meta-off'); } }
}
function markSeen(it) {
  if (it._done) return; it._done = true; st.seen[it.id] = Date.now();
  const k = dayKey(); if (!st.days.includes(k)) { st.days.push(k); st.days = st.days.sort().slice(-800); const n = streak(); if (n > 1) toast(`<b lang="ru">${n} ${plural(n, 'день', 'дня', 'дней')} подряд!</b> ${n} days in a row`); }
  remember();
}

/* player */
function makePlayer() {
  if (typeof RUPlayer === 'undefined') return;       // engine missing: slides show an error card
  try {
    player = new RUPlayer(canvas);
    player.on('time', onTime);
    player.on('end', () => { const it = itemAt(act); if (!it || !loaded) return; markSeen(it); const my = token; setTimeout(() => { if (my === token && want && canPlay() && player.paused) { try { player.seek(0); } catch (e) {} sync(); } }, 60); });
    // paused from outside (a phone call, headphones out): show the play sign instead of a frozen picture
    player.on('pause', () => { const my = token; setTimeout(() => { if (my === token && loaded && want && canPlay() && player.paused) { want = false; sync(); } }, 500); });
    // sound still buffering: show the stitches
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

/* taps */
let tapAt = 0, tapT = 0;
sc.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; if (e.detail) b.blur();
  if (b.classList.contains('tap')) return onTap(e);
  if (b.dataset.next) { const ids = ofTopic(STAR).map(i => i.id); openList({kind: 'topic', topic: STAR, ids: [...ids, '__end'], idx: 0}, ids.indexOf(b.dataset.next)); return; }
  if (b.dataset.topic) return openTopic(b.dataset.topic);
  if (b.dataset.a) action(b.dataset.a, b);
});
function onTap(e) {
  if (act !== cur || !loaded) return; const s = slideAt(act), now = performance.now(), dbl = now - tapAt < 300; tapAt = now;
  if (dbl && e.detail) { clearTimeout(tapT); tapAt = 0; burst(e.clientX, e.clientY); if (!st.liked[itemAt(act).id]) action('like', $('.like', s), true); want = true; if (player.paused) sync(); return; }
  if (!want) { want = true; s.classList.remove('is-need'); sync(); }          // must stay inside the tap for iOS sound
  else { clearTimeout(tapT); tapT = setTimeout(() => { want = false; sync(); }, e.detail ? 250 : 0); }
}
function burst(x, y) {
  const r = feed.getBoundingClientRect(), one = (c, cls, v) => { const n = document.createElement('i'); n.innerHTML = svg(S(heart, c, 5, 2.4, -2.2), cls); const g = n.firstChild; g.style.cssText = `left:${x - r.left}px;top:${y - r.top}px;${v}`; fx.append(g); setTimeout(() => g.remove(), 900); };
  one(K.tom, '', `--r:${(Math.random() * 24 - 12).toFixed(0)}deg`);
  [K.yel, K.tom, K.pink, K.aqua, K.tom, K.yel].forEach((c, i) => { const a = i / 6 * 6.28 + Math.random() * .6, d = 80 + Math.random() * 46; one(c, 's', `--x:${(Math.cos(a) * d).toFixed(0)}px;--y:${(Math.sin(a) * d).toFixed(0)}px;--s:${(.22 + Math.random() * .18).toFixed(2)};--r:${(Math.random() * 60 - 30).toFixed(0)}deg`); });
}
function pop(b) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }
function action(a, b, quiet) {
  const it = itemAt(cur);
  if (a === 'reload') return location.reload();
  if (a === 'restart') return goTo(0, true);
  if (a === 'all') return backToAll();
  if (a === 'retry') { if (!player) return location.reload(); clearTimeout(skipT); act = -1; fails = 0; return activate(); }
  if (!it) return;
  if (a === 'like' || a === 'save') {
    const m = a === 'like' ? st.liked : st.saved, on = !m[it.id]; if (on) m[it.id] = Date.now(); else delete m[it.id];
    syncRail(); if (on) pop(b); save(); if (a === 'save') toast(on ? 'Episode saved' : 'Removed from saved');
  } else if (a === 'words') openWords(it);
  else if (a === 'speed') setRate(st.set.rate === 1 ? .75 : 1, true);
  else if (a === 'en') setEn(!st.set.en, true);
  else if (a === 'share') share(it);
}
function syncRail() { $$('.slide[data-f]').forEach(s => { const it = itemAt([...sc.children].indexOf(s)); if (!it) return; const p = (c, v) => { const b = $('.rail .' + c, s); if (b) b.setAttribute('aria-pressed', !!v); }; p('like', st.liked[it.id]); p('save', st.saved[it.id]); p('speed', st.set.rate !== 1); p('en', st.set.en); const sp = $('.speed', s); if (sp) sp.innerHTML = speedIcon(st.set.rate); }); }
function setRate(r, say) { st.set.rate = r; apply(); save(); syncRail(); if (say) toast(r === 1 ? 'Normal speed' : '<b lang="ru">Ме́дленно.</b> Slow speed, 0.75×'); }
function setEn(v, say) { st.set.en = v; apply(); save(); syncRail(); if (player && loaded && player.paused) try { player.seek(player.time); } catch (e) {} if (say) toast(v ? 'English subtitles on' : 'English subtitles off'); }
async function share(it) {
  const url = location.href.split('#')[0] + '#/v/' + encodeURIComponent(it.id), title = `${bare(it.ru)} (${bare(it.en)})`;
  if (navigator.share) { try { await navigator.share({title, text: `Котик: ${title}`, url}); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(url); toast('Link copied'); }
  catch (e) { const i = document.createElement('input'); i.value = url; document.body.append(i); i.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (x) {} i.remove(); toast(ok ? 'Link copied' : esc(url)); }
}
let toastT = 0; const toastEl = $('#toast');
function toast(h) { toastEl.innerHTML = h; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 1900); }

/* seek bar */
let dragging = false, seekQ = 0, seekTo = 0;
const doSeek = t => { seekTo = t; if (!seekQ) seekQ = requestAnimationFrame(() => { seekQ = 0; if (loaded) try { player.seek(seekTo); } catch (e) {} }); };
function dragSeek(e) { const r = feed.getBoundingClientRect(), k = clamp((e.clientX - r.left) / r.width, 0, 1), d = player.dur || 1; doSeek(clamp(k * d, 0, d - .05)); bar(k, 1); seekOut.textContent = `${clock(k * d)} / ${clock(d)}`; }
seek.addEventListener('pointerdown', e => { if (!loaded || e.button) return; dragging = true; seek.setPointerCapture(e.pointerId); seek.classList.add('drag'); try { player.pause(); } catch (x) {} dragSeek(e); e.preventDefault(); });
seek.addEventListener('pointermove', e => { if (dragging) dragSeek(e); });
const endDrag = () => { if (!dragging) return; dragging = false; seek.classList.remove('drag'); secShown = -1; if (seekQ) { cancelAnimationFrame(seekQ); seekQ = 0; try { player.seek(seekTo); } catch (e) {} } sync(); };
seek.addEventListener('pointerup', endDrag); seek.addEventListener('pointercancel', endDrag); seek.addEventListener('lostpointercapture', endDrag);
const nudge = d => { if (!loaded) return; const D = player.dur || 1; try { player.seek(clamp(player.time + d, 0, D - .05)); } catch (e) {} secShown = -1; onTime(); };

/* lists */
function openTopic(id, from) {
  const ids = ofTopic(id).map(i => i.id); if (!ids.length) return; showTab('feed', true);
  let k = from ? ids.indexOf(from) : ids.findIndex(i => !isSeen(i)); openList({kind: 'topic', topic: id, ids: [...ids, '__end'], idx: 0}, Math.max(k, 0)); sync();
}
function openSet(kind, id) { const ids = sorted(kind === 'saved' ? st.saved : st.liked); showTab('feed', true); openList({kind, ids: [...ids, '__end'], idx: 0}, Math.max(ids.indexOf(id), 0)); sync(); }
const sorted = m => Object.keys(m).filter(i => byId.has(i)).sort((a, b) => m[b] - m[a]);
function backToAll() { const m = mainList || buildMain(); openList(m, m.idx); }
filterBtn.addEventListener('click', backToAll);

function buildMain(startId) {
  const last = st.last && byId.has(st.last.id) ? st.last : null;
  let start = startId || (last && !last.done ? last.id : null);
  if (start && last && start === last.id) resume = last;
  const hist = st.hist.filter(i => byId.has(i) && i !== start).slice(-15);
  const fresh = order.filter(i => !isSeen(i) && i !== start), never = fresh.filter(i => !st.opened[i] || byId.get(i).topic === STAR), left = fresh.filter(i => !never.includes(i));
  // skipped ones come back after the new ones; the series always continues in order
  let next = [...mix([...never, ...left], start || hist[hist.length - 1])];
  if (!start) start = next.shift() || order.slice().sort((a, b) => (st.seen[a] || 0) - (st.seen[b] || 0))[0];
  return {kind: 'all', ids: [...hist.filter(i => i !== start), start, ...next], idx: hist.filter(i => i !== start).length};
}

/* ------------------------------------------------------------------- tabs */
const pages = {topics: $('#page-topics'), saved: $('#page-saved'), me: $('#page-me')};
function showTab(t, skipSync) {
  if (t === 'feed' && tab === 'feed' && !skipSync) { if (list.kind !== 'all') backToAll(); return; }
  toastEl.classList.remove('on'); tab = t; for (const k in pages) pages[k].hidden = k !== t;
  feed.classList.toggle('off', t !== 'feed'); feed.inert = t !== 'feed';
  $$('#tabs button').forEach(b => b.dataset.tab === t ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  document.querySelector('meta[name=theme-color]').content = {feed: '#0D4A4D', topics: '#17706C', saved: '#8299B8', me: '#EFB23C'}[t];
  if (t === 'topics') drawTopics(); if (t === 'saved') drawSaved(); if (t === 'me') drawMe();
  if (pages[t]) pages[t].scrollTop = 0;
  layer(); if (!skipSync) sync(); else if (player && t !== 'feed') player.pause();
}
$('#tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b) showTab(b.dataset.tab); });
const head = (id, ru, en, sum) => `<header class="hd"><h1 class="press" id="h-${id}" data-t="${ru}" lang="ru">${ru}</h1><span class="tag">${en}</span>${sum ? `<p class="sum">${sum}</p>` : ''}</header>`;

function drawTopics() {
  const all = items.filter(i => isSeen(i.id)).length;
  pages.topics.innerHTML = head('topics', 'Те́мы', 'Topics', `${all} of ${items.length}<br>watched`) + '<div class="topics">' + topics.map(t => {
    const eps = ofTopic(t.id), fl = eps.map(i => isSeen(i.id)), n = fl.filter(Boolean).length, wide = t.id === STAR, big = LEAD.includes(t.id) && !wide, nx = fl.indexOf(false);
    const cue = t.id !== STAR ? '' : `<span class="tag" style="--c:${K.yel}">${n === 0 ? 'Start the story' : nx < 0 ? 'Watch it again' : `Continue: episode ${nx + 1}`}</span>`;
    return `<button class="topic pr ${wide ? 'wide flag' : big ? 'big' : ''}" style="--c:${tint(t.id)}" data-t="${esc(t.id)}" aria-label="${esc(t.en)}, ${n} of ${eps.length} watched"><div class="in">${mot(t.id, 'mot')}<b lang="ru">${esc(t.ru)}</b><span>${esc(t.en)}</span>${cue}</div><div class="row">${stitches(fl, !wide && fl.length > 13 ? Math.ceil(fl.length / 2) : 0)}<em>${n}/${eps.length}</em></div></button>`;
  }).join('') + '</div>';
}
pages.topics.addEventListener('click', e => { const b = e.target.closest('.topic'); if (b) openTopic(b.dataset.t); });

let seg = 'saved';
function drawSaved() {
  const ids = {saved: sorted(st.saved), liked: sorted(st.liked)}, words = Object.values(st.words).sort((a, b) => b.ts - a.ts);
  const sb = (k, n, l) => `<button role="tab" data-seg="${k}" aria-selected="${seg === k}"><span class="tag">${l} ${n}</span></button>`;
  let body;
  if (seg === 'words') body = words.length
    ? `<button class="btn" data-a="practise" style="margin-bottom:18px"><span>Practise ${words.length} ${words.length === 1 ? 'word' : 'words'}</span></button><div class="pr box" style="padding:4px 10px 4px 2px"><ul class="words" style="margin:0">${words.map(w => `<li><div class="w"><b lang="ru">${esc(w.ru)}</b><span>${esc(w.en)}</span></div><button class="say" data-say="${esc(w.ru)}" aria-label="Hear ${esc(bare(w.ru))}">${IC.say}</button><button data-del="${esc(w.ru)}" aria-label="Remove ${esc(bare(w.ru))}">${IC.bin}</button></li>`).join('')}</ul></div>`
    : empty('No words yet', 'While a cartoon plays, open its words with the Я card on the right and save the ones you want to keep.');
  else body = ids[seg].length ? `<div class="grid">${ids[seg].map(i => { const it = byId.get(i); return `<div class="ep"><button class="go" data-id="${esc(i)}" aria-label="Play ${esc(bare(it.en))}"><span class="pr"><span class="thumb" style="--c:${tint(it.topic)}">${mot(it.topic)}<img data-p="${esc(i)}"></span></span><span class="nm" lang="ru">${esc(it.ru)}</span></button><button class="un" data-un="${esc(i)}" aria-label="Remove ${esc(bare(it.en))} from ${seg}">${(seg === 'saved' ? IC.save : IC.like).replace('class="pl"', `fill="${seg === 'saved' ? K.yel : K.tom}"`).replace('class="k"', 'class="k" stroke-width="3"')}</button></div>`; }).join('')}</div>`
    : seg === 'saved' ? empty('Nothing saved yet', 'Tap the ribbon next to a cartoon and it waits for you here.') : empty('No likes yet', 'Double-tap a cartoon that made you laugh.');
  pages.saved.innerHTML = head('saved', 'Моё', 'Saved') + `<div class="seg" role="tablist" aria-label="Saved things">${sb('saved', ids.saved.length, 'Episodes')}${sb('liked', ids.liked.length, 'Liked')}${sb('words', words.length, 'Words')}</div>` + body;
  $$('img[data-p]', pages.saved).forEach(im => posterInto(im, im.dataset.p));
}
const empty = (h, p) => `<div class="empty pr"><h2>${h}</h2><p>${p}</p><button class="btn" data-a="feed"><span>Open the feed</span></button></div>`;
pages.saved.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.seg) { seg = d.seg; drawSaved(); $(`[data-seg=${seg}]`, pages.saved).focus({preventScroll: true}); if (e.detail) document.activeElement.blur(); }
  else if (d.id) openSet(seg, d.id);
  else if (d.un) { delete (seg === 'saved' ? st.saved : st.liked)[d.un]; save(); syncRail(); drawSaved(); }
  else if (d.del) { delete st.words[d.del]; save(); drawSaved(); }
  else if (d.say) speak(d.say);
  else if (d.a === 'feed') showTab('feed'); else if (d.a === 'practise') openCards();
});

function drawMe() {
  const n = streak(), done = items.filter(i => isSeen(i.id)).length, days = new Set(st.days), today = (new Date().getDay() + 6) % 7;
  const week = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'].map((d, i) => `<div class="${i === today ? 'now' : ''}">${star(days.has(dayKey(dayBack(today - i))))}<span lang="ru">${d}</span></div>`).join('');
  const standalone = navigator.standalone || matchMedia('(display-mode:standalone)').matches;
  const sw = (k, on, l, s) => `<button class="r" role="switch" aria-checked="${on}" data-set="${k}"><span>${l}${s ? `<small>${s}</small>` : ''}</span><span class="sw"></span></button>`;
  pages.me.innerHTML = head('me', 'Я', 'Me') +
    `<section class="streak pr" aria-label="Streak: ${n} days in a row"><div class="num"><strong>${n}</strong><div><span lang="ru">${plural(n, 'день', 'дня', 'дней')} подряд</span><small>${n === 1 ? 'day' : 'days'} in a row${days.has(dayKey()) ? '' : '. Watch one cartoon to stitch today'}</small></div></div><div class="week">${week}</div></section>
    <section class="linen pr"><h2>${done} of ${items.length} cartoons watched</h2><p>Every cartoon you finish is one stitch.</p>${stitches(items.map((x, i) => i < done), 15, {dots: true, two: true})}<i class="fringe"></i></section>
    <section class="set pr" aria-label="Settings">${sw('en', st.set.en, 'English subtitles', 'Under the Russian line')}
      <div class="r"><span>Speed</span><span class="opt" role="radiogroup" aria-label="Speed"><button role="radio" data-rate="1" aria-checked="${st.set.rate === 1}">1×</button><button role="radio" data-rate="0.75" aria-checked="${st.set.rate !== 1}">0.75×</button></span></div></section>
    ${standalone ? '' : '<section class="box pr tip"><h2>Keep Котик on your home screen</h2><p>Open your browser’s share button or menu and choose “Add to Home Screen”. It then opens full screen, like an app.</p></section>'}
    ${canStore ? '' : '<section class="box pr tip"><h2>Nothing is being stored</h2><p>This browser blocks storage (often private mode), so likes, words and your streak are forgotten when you close the page.</p></section>'}
    <button class="btn quiet" data-a="reset"><span>Reset my progress</span></button>`;
}
pages.me.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.set === 'en') { setEn(!st.set.en); b.setAttribute('aria-checked', st.set.en); }
  else if (b.dataset.rate) { setRate(+b.dataset.rate); $$('[data-rate]', pages.me).forEach(x => x.setAttribute('aria-checked', +x.dataset.rate === st.set.rate)); }
  else if (b.dataset.a === 'reset') askReset();
});

/* ----------------------------------------------------------------- dialogs */
const dlg = {sheet: $('#sheet'), cards: $('#cards'), ask: $('#ask')};
function openD(d) { if (d.showModal) d.showModal(); else d.setAttribute('open', ''); layer(); sync(); }
function closeD(d) { if (!d.open) return; if (d.close) d.close(); else { d.removeAttribute('open'); closed(d); } }
function closed(d) { layer(); if (d === dlg.cards && tab === 'saved') drawSaved(); if (!document.querySelector('dialog[open]')) sync(); }
Object.values(dlg).forEach(d => { d.addEventListener('close', () => closed(d)); d.addEventListener('click', e => { if (e.target === d) closeD(d); }); });

/* browser Back closes a sheet or returns to the feed */
let layered = false, ignorePop = false;
function layer() {
  const need = tab !== 'feed' || !!document.querySelector('dialog[open]');
  try { if (need && !layered) { history.pushState({kotik: 1}, ''); layered = true; } else if (!need && layered) { layered = false; ignorePop = true; history.back(); setTimeout(() => ignorePop = false, 400); } } catch (e) { layered = false; }
}
addEventListener('popstate', () => { if (ignorePop) { ignorePop = false; return; } if (!layered) return; layered = false; const d = document.querySelector('dialog[open]'); if (d) closeD(d); else if (tab !== 'feed') showTab('feed'); });

const toggleWord = (w, it) => { if (st.words[w[0]]) delete st.words[w[0]]; else st.words[w[0]] = {ru: w[0], en: w[1] || '', id: it.id, ts: Date.now(), k: 0}; save(); };
function openWords(it) {
  const d = dlg.sheet, ws = it.words;
  d.innerHTML = `<div class="band"></div><div class="inner"><div class="grab"><i></i></div><header><div><h2 id="sheet-h" lang="ru">${esc(it.ru)}</h2><p>Words in “${esc(it.en)}”</p></div><button class="x" aria-label="Close">${IC.x}</button></header>
  ${ws.length ? `<ul class="words">${ws.map((w, i) => `<li><div class="w"><b lang="ru">${esc(w[0])}</b><span>${esc(w[1])}</span></div><button class="say" data-say="${esc(w[0])}" aria-label="Hear ${esc(bare(w[0]))}">${IC.say}</button><button data-w="${i}" aria-pressed="${!!st.words[w[0]]}" aria-label="Save ${esc(bare(w[0]))} to my words">${IC.save}</button></li>`).join('')}</ul><button class="btn" data-a="all"><span></span></button>` : '<p style="padding:12px 0 18px">This episode has no word list. Enjoy the show.</p>'}</div>`;
  const lab = () => { const b = $('[data-a=all]', d); if (!b) return; const all = ws.every(w => st.words[w[0]]); b.firstChild.textContent = all ? 'All saved to My words' : 'Save all to My words'; b.disabled = all; $$('[data-w]', d).forEach(x => x.setAttribute('aria-pressed', !!st.words[ws[+x.dataset.w][0]])); }; lab();
  d.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.classList.contains('x')) return closeD(d); if (b.dataset.say) return speak(b.dataset.say); if (b.dataset.w) toggleWord(ws[+b.dataset.w], it); else if (b.dataset.a === 'all') ws.forEach(w => st.words[w[0]] || toggleWord(w, it)); lab(); };
  const g = $('.grab', d), inner = $('.inner', d); let y0 = null;
  g.onpointerdown = e => { y0 = e.clientY; g.setPointerCapture(e.pointerId); };
  g.onpointermove = e => { if (y0 != null) d.style.transform = `translateY(${Math.max(0, e.clientY - y0)}px)`; };
  g.onpointerup = g.onpointercancel = e => { if (y0 == null) return; const dy = e.clientY - y0; y0 = null; d.style.transform = ''; if (dy > 70) closeD(d); };
  openD(d); inner.scrollTop = 0;
}

/* flip cards */
function openCards() {
  const d = dlg.cards, all = Object.values(st.words); if (!all.length) return;
  let deck = all.map(w => [w, (w.k || 0) + Math.random()]).sort((a, b) => a[1] - b[1]).map(a => a[0]).slice(0, 20), total = deck.length, right = 0, again = 0;
  const draw = () => {
    const w = deck[0], fl = Array.from({length: total}, (x, i) => i < right);
    d.innerHTML = `<div class="top"><span class="prog"><span style="display:block;max-width:${total * 30}px">${stitches(fl)}</span></span><em>${right}/${total}</em><button class="x" aria-label="Close">${IC.x}</button></div>` + (w
      ? `<button class="flip" aria-label="${esc(bare(w.ru))}. Turn the card"><span class="f3"><span class="side front"><span class="big" lang="ru">${esc(w.ru)}</span><span class="hint">Tap to turn</span></span><span class="side back"><span class="big">${esc(w.en)}</span><span class="mid" lang="ru">${esc(w.ru)}</span></span></span></button><button class="say" data-say="${esc(w.ru)}" aria-label="Hear the word">${IC.say}</button>
         <div class="acts"><button class="btn quiet" data-r="0"><span lang="ru">Ещё раз</span><small>Again</small></button><button class="btn" data-r="1"><span lang="ru">Зна́ю!</span><small>I know it</small></button></div>`
      : `<div class="done"><svg class="c" aria-hidden="true"><use href="#cat"/></svg><h2 class="press" data-t="Отли́чно!" lang="ru" style="font-size:40px">Отли́чно!</h2><p><b>${total} ${total === 1 ? 'word' : 'words'} done</b>${again ? `, ${again} needed another look.` : ', all on the first try.'}</p><button class="btn" data-a="redo"><span>Practise again</span></button><button class="btn quiet" data-a="close"><span>Back to my words</span></button></div>`);
  };
  d.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('x') || b.dataset.a === 'close') return closeD(d);
    if (b.dataset.a === 'redo') return openAgain();
    if (b.dataset.say) return speak(b.dataset.say);
    if (b.classList.contains('flip')) { b.classList.toggle('turn'); const w = deck[0]; b.setAttribute('aria-label', b.classList.contains('turn') ? `${w.en}. Turn back` : `${bare(w.ru)}. Turn the card`); return; }
    if (b.dataset.r) { const w = deck.shift(), m = st.words[w.ru]; if (b.dataset.r === '1') { right++; if (m) m.k = (m.k || 0) + 1; } else { again++; if (m) m.k = 0; deck.splice(Math.min(3, deck.length), 0, w); } save(); draw(); const f = $('.flip', d) || $('.btn', d); if (f && !e.detail) f.focus(); }
  };
  const openAgain = () => { closeD(d); setTimeout(openCards, 60); };
  draw(); openD(d);
}
function askReset() {
  const d = dlg.ask; d.innerHTML = `<div class="pr"><h2 id="ask-h">Reset everything?</h2><p>Likes, saved episodes, words, watched cartoons and your streak are deleted from this phone. This cannot be undone.</p><div class="acts"><button class="btn quiet" data-a="no"><span>Keep it</span></button><button class="btn" data-a="yes" style="--c:${K.pink}"><span>Reset</span></button></div></div>`;
  d.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a === 'yes') { Object.assign(st, blank(), {gate: 1}); apply(); items.forEach(i => i._done = false); flush(); mainList = null; closeD(d); const m = buildMain(); openList(m, m.idx); drawMe(); toast('Progress reset'); } else closeD(d); };
  openD(d);
}

/* pronunciation with the phone's own Russian voice, if it has one */
let voice = null;
function findVoice() { try { voice = speechSynthesis.getVoices().find(v => /^ru/i.test(v.lang)) || null; } catch (e) {} document.documentElement.classList.toggle('voice', !!voice); }
try { if ('speechSynthesis' in window) { findVoice(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', findVoice); } } catch (e) {}
function speak(t) { try { const u = new SpeechSynthesisUtterance(bare(t)); u.lang = 'ru-RU'; u.voice = voice; u.rate = .85; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {} }

/* ----------------------------------------------------------------- global */
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector('dialog[open]')) return;
  if (gateOpen) { if ((e.key === ' ' || e.key === 'Enter') && e.target.id !== 'start') { e.preventDefault(); openGate(); } return; }
  if (tab !== 'feed') { if (e.key === 'Escape') showTab('feed'); return; }
  const c = e.code, onBtn = e.target.closest && e.target.closest('button'), s = slideAt(cur);
  if (e.key === 'ArrowDown' || e.key === 'PageDown') step(1); else if (e.key === 'ArrowUp' || e.key === 'PageUp') step(-1);
  else if (e.key === 'ArrowRight') nudge(3); else if (e.key === 'ArrowLeft') nudge(-3);
  else if (e.key === ' ') { if (onBtn) return; if (loaded) { if (e.repeat) return; want = !want; if (want && s) s.classList.remove('is-need'); sync(); } }
  else if (c === 'KeyL' && s) action('like', $('.like', s)); else if (c === 'KeyS' && s) action('save', $('.save', s)); else if (c === 'KeyW' && s) action('words');
  else if (e.key === 'Escape' && list.kind !== 'all') backToAll(); else return;
  e.preventDefault();
});
$('#arrows').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { b.blur(); if (tab !== 'feed') showTab('feed'); step(+b.dataset.go); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) { remember(true); flush(); if (player && loaded) player.pause(); } else sync(); });
addEventListener('pagehide', () => { remember(true); flush(); });
addEventListener('resize', layout); addEventListener('orientationchange', () => setTimeout(layout, 250));
if (window.ResizeObserver) new ResizeObserver(() => { if (feed.clientHeight !== H || feed.clientWidth !== W) layout(); }).observe(feed);
document.addEventListener('gesturestart', e => e.preventDefault());
addEventListener('hashchange', () => { const id = deep(); if (id) { showTab('feed', true); mainList = null; const m = buildMain(id); openList(m, m.idx); sync(); } });
function deep() { const m = /^#\/v\/(.+)$/.exec(location.hash); if (!m) return null; let id = m[1]; try { id = decodeURIComponent(id); } catch (e) {} try { history.replaceState(history.state, '', location.href.split('#')[0]); } catch (e) {} if (byId.has(id)) return id; toast('That episode is not here any more'); return null; }

function openGate() {
  if (!gateOpen) return; gateOpen = false; st.gate = 1; save(); want = true;
  if (player && !loaded) try { Promise.resolve(player.play()).catch(() => {}); } catch (e) {}   // unlocks the media element on iOS even if the episode is still loading
  gate.classList.add('bye'); setTimeout(() => gate.remove(), calm() ? 0 : 360); sync();    // sync() calls play() inside the tap
}
gate.addEventListener('click', openGate);

async function boot() {
  $$('#tabs button').forEach(b => $('.ic', b).innerHTML = TAB[b.dataset.tab]);
  if (!gateOpen) gate.remove();
  if (document.fonts) { const f = ['800 40px Sh', '700 40px Ru', '400 40px Dela']; await Promise.race([Promise.all(f.flatMap(x => [document.fonts.load(x, 'Привет'), document.fonts.load(x, 'Hello')])).catch(() => {}), wait(2500)]); }
  let cat = null;
  for (let k = 0; k < 2 && !cat; k++) try { const r = await fetch('catalog.json', {cache: k ? 'reload' : 'default'}); if (r.ok) cat = await r.json(); } catch (e) { await wait(500); }
  if (cat) ingest(cat);
  if (!items.length) { sc.innerHTML = `<article class="slide short"><div class="endcard" style="--c:${K.pink}"><svg aria-hidden="true"><use href="#cat"/></svg><p><b>The list of cartoons did not load.</b><br>Check your connection.</p><button class="btn" data-a="reload"><span>Try again</span></button></div></article>`; seek.classList.add('none'); return; }
  makePlayer(); layout(); const id = deep(), m = buildMain(id); openList(m, m.idx);
}
boot();
})();
