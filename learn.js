/* Учёба: learn the 1,000 most common words by scrolling.
   A day is a vertical feed of full-screen clips: new words, scenes that use only the words learned so far,
   and quick checks you answer with one tap. Earlier words come back as checks inside the feed.
   Content: learn/<lang>/course.json (made and checked by factory/). Progress stays on this phone. */
(function () {
  'use strict';
  const LANG = 'ru', KEY = 'kotik.learn.v2', DAY = 864e5;
  const IV = [1, 1, 3, 7, 14, 30, 60];            // days to the next check, by box; box 4+ = learned (right after a 7-day gap)
  const SMALL = /^(pronoun|preposition|conjunction|particle|interjection)$/;
  const FEM = /^(Аня|Катя|Оля|Мама|Жена|Женщина|Маша|Лена)$/, KID = /^(Сын|Дочь)$/;
  const PIC = {дом: '🏠', мама: '👩', папа: '👨', друг: '🧑‍🤝‍🧑', работа: '💼', деньги: '💵', ребёнок: '👶', рука: '✋', машина: '🚗', глаз: '👁️', голова: '🧠',
    город: '🏙️', ночь: '🌙', вода: '💧', дверь: '🚪', жена: '👰', сын: '👦', комната: '🛏️', брат: '👬', утро: '🌅', вечер: '🌆', улица: '🛣️', стол: '🍽️',
    бог: '🙏', мир: '🌍', отец: '👨', муж: '🤵', слово: '💬', вопрос: '❓', проблема: '⚠️', год: '📅', день: '☀️', время: '⏰', человек: '🧍', жизнь: '🌱',
    место: '📍', три: '3️⃣', два: '2️⃣', один: '1️⃣', пять: '5️⃣', спасибо: '🙏', привет: '👋', есть: '🍽️', видеть: '👀', говорить: '🗣️', идти: '🚶',
    любить: '❤️', смотреть: '👀', слушать: '👂', ждать: '⏳', сидеть: '🪑', купить: '🛒', найти: '🔎', дать: '🤲', давать: '🤲', взять: '✊', работать: '🛠️',
    думать: '💭', знать: '💡', хотеть: '🙋', новый: '✨', большой: '🐘', хороший: '👍', хорошо: '👍', сейчас: '⏱️', сегодня: '📆', скоро: '⏳', всегда: '♾️',
    никогда: '🚫', нет: '🙅', да: '🙆', жить: '🏡', понимать: '💡', понять: '💡', сказать: '🗣️', сделать: '✅', делать: '🛠️', прийти: '🚪', пойти: '🚶'};
  const BG = ['#FF4F1A', '#2F5BFF', '#11A36A', '#7B3FE4', '#E83E8C', '#0E8C9C', '#D9822B', '#3D4451'];
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const bare = s => String(s).replace(/\u0301/g, '');
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };

  /* ---------------------------------------------------------------- state */
  let S = load(), C = null, loading = null, page = null;
  function load() {
    try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); return {w: o.w || {}, days: o.days || {}, pos: o.pos || {}, cur: o.cur || 0, en: o.en !== false, slow: !!o.slow}; }
    catch (e) { return {w: {}, days: {}, pos: {}, cur: 0, en: true, slow: false}; }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function meet(id) { if (!S.w[id]) { S.w[id] = {b: 1, due: today() + DAY, r: 0, x: 0}; save(); } }
  function grade(id, ok) {
    const w = S.w[id] || (S.w[id] = {b: 1, due: 0, r: 0, x: 0});
    if (ok) { w.r++; w.b = Math.min(w.b + 1, IV.length - 1); } else { w.x++; w.b = 1; }
    w.due = today() + IV[w.b] * DAY; save();
  }
  const due = () => Object.keys(S.w).filter(id => S.w[id].due <= today() && word(id)).sort((a, b) => S.w[a].due - S.w[b].due);
  const learned = () => Object.values(S.w).filter(w => w.b >= 4).length;

  function course() {
    if (C) return Promise.resolve(C);
    if (!loading) loading = fetch(`learn/${LANG}/course.json?v=2`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(j => { C = j; C.byId = {}; C.days.forEach(d => d.words.forEach(w => { w.day = d.n; C.byId[w.id] = w; })); return C; })
      .catch(e => { loading = null; throw e; });
    return loading;
  }
  const word = id => C && C.byId[id];
  const nextDay = () => { const d = C.days.find(x => !S.days[x.n]); return d ? d.n : C.days.length; };

  /* ---------------------------------------------------------------- voice */
  const TTS = {
    v: null, ok: 'speechSynthesis' in window, stop: null,
    pick() { try { const vs = speechSynthesis.getVoices().filter(v => /^ru/i.test(v.lang)); this.v = vs.find(v => /google|milena|yuri|katya|irina|dmitr|svetlana/i.test(v.name)) || vs[0] || null; } catch (e) { this.v = null; } },
    /* speaks a line; o.word(k) is called as word k starts, o.end when done */
    say(text, o = {}) {
      this.quiet();
      const t = bare(text), ws = t.split(/\s+/).filter(Boolean), rate = (o.rate || .92) * (S.slow ? .78 : 1);
      const per = 380 / rate, total = 500 + ws.length * per;
      let done = false, ev = false, i = -1; const timers = [];
      const fin = () => { if (done) return; done = true; timers.forEach(clearTimeout); if (o.word) o.word(ws.length); if (o.end) o.end(); };
      const tick = k => { if (!done && k > i) { i = k; if (o.word) o.word(k); } };
      const timed = () => ws.forEach((_, k) => timers.push(setTimeout(() => { if (!ev) tick(k); }, 150 + k * per)));
      if (!this.ok || !this.v) { timed(); timers.push(setTimeout(fin, total)); this.stop = () => { done = true; timers.forEach(clearTimeout); }; return; }
      try { speechSynthesis.cancel(); } catch (e) {}
      const u = new SpeechSynthesisUtterance(t); u.lang = 'ru-RU'; u.voice = this.v; u.rate = rate; u.pitch = o.pitch || 1;
      const starts = []; let p = 0; ws.forEach(w => { p = t.indexOf(w, p); starts.push(p); p += w.length; });
      u.onboundary = e => { if (e.name && e.name !== 'word') return; ev = true; let k = 0; while (k + 1 < starts.length && starts[k + 1] <= e.charIndex) k++; tick(k); };
      u.onstart = () => timed();
      u.onend = fin; u.onerror = fin;
      timers.push(setTimeout(fin, 4000 + t.length * 170 / rate));
      this.stop = () => { done = true; timers.forEach(clearTimeout); try { speechSynthesis.cancel(); } catch (e) {} };
      try { speechSynthesis.speak(u); } catch (e) { fin(); }
    },
    quiet() { if (this.stop) this.stop(); this.stop = null; }
  };
  if (TTS.ok) { TTS.pick(); try { speechSynthesis.addEventListener('voiceschanged', () => TTS.pick()); } catch (e) {} }
  const pitch = sp => FEM.test(sp) ? 1.18 : KID.test(sp) ? 1.08 : .86;
  const voiceOk = () => TTS.ok && !!TTS.v;

  /* ------------------------------------------------- building a day's feed */
  function build(n) {
    const day = C.days[n - 1], out = [], content = id => !SMALL.test((word(id) || {}).type);
    const reviews = shuffle(due().filter(id => word(id).day < n)).slice(0, 18);
    const push = s => { out.push(s); if (reviews.length && out.length % 5 === 4) out.push({t: 'check', mode: S.w[reviews[0]].b % 2 ? 'recall' : 'rec', id: reviews.shift(), review: true}); };
    day.scenes.forEach((sc, si) => {
      const big = sc.intro.filter(([id]) => content(id)), small = sc.intro.filter(([id]) => !content(id));
      for (let k = 0; k < small.length; k += 5) push({t: 'small', ids: small.slice(k, k + 5).map(x => x[0]), sc: si});
      big.forEach(([id, li], k) => {
        push({t: 'word', id, sc: si, li});
        if (k % 3 === 2) push({t: 'check', mode: 'rec', id: big[k - 1 - Math.floor(Math.random() * 2)][0]});
      });
      if (big.length % 3) push({t: 'check', mode: 'rec', id: big[big.length - 1][0]});
      push({t: 'scene', sc: si});
      const ls = sc.lines.filter(l => l.plain.split(' ').length >= 3);
      if (ls.length) push({t: 'check', mode: 'listen', sc: si, li: sc.lines.indexOf(ls[Math.floor(Math.random() * ls.length)])});
    });
    shuffle(day.words.filter(w => content(w.id))).slice(0, 6).forEach(w => push({t: 'check', mode: 'recall', id: w.id}));
    reviews.forEach(id => out.push({t: 'check', mode: 'rec', id, review: true}));
    out.push({t: 'end'});
    return out;
  }

  /* ------------------------------------------------------------ the feed */
  let F = null;   // {n, slides, el, io, act}
  function openFeed(n) {
    return course().then(() => {
      n = n || S.cur || nextDay(); S.cur = n; save();
      const root = $('#feed'); if (!root) return;
      let el = $('#lfeed');
      if (!el) {
        el = document.createElement('div'); el.id = 'lfeed';
        el.innerHTML = '<div class="lf-day"></div><div class="lf-scroll"></div>';
        root.appendChild(el);
        el.addEventListener('click', onClick);
      }
      el.hidden = false; window.LEARN_ON = true; root.classList.add('learning');
      if (!F || F.n !== n) {
        if (F && F.io) F.io.disconnect();
        F = {n, slides: build(n), el, act: -1};
        const sc = $('.lf-scroll', el); sc.innerHTML = F.slides.map((s, i) => `<section class="lf-s" data-i="${i}"></section>`).join('');
        F.io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && e.intersectionRatio > .6) activate(+e.target.dataset.i); }), {root: sc, threshold: [.6]});
        $$('.lf-s', sc).forEach(s => F.io.observe(s));
        const at = Math.min(S.pos[n] || 0, F.slides.length - 1);
        requestAnimationFrame(() => { sc.scrollTop = at * sc.clientHeight; activate(at); });
      } else if (F.act >= 0) { const a = F.act; F.act = -1; activate(a); }
      dayLabel();
    });
  }
  function hideFeed() { TTS.quiet(); run++; const el = $('#lfeed'); if (el) el.hidden = true; window.LEARN_ON = false; const r = $('#feed'); if (r) r.classList.remove('learning'); }
  function dayLabel() {
    if (!F) return; const d = $('.lf-day', F.el), i = Math.max(0, F.act);
    d.innerHTML = `<span lang="ru">День ${F.n}</span><i><b style="width:${i / Math.max(1, F.slides.length - 1) * 100}%"></b></i><span>${i + 1}/${F.slides.length}</span>`;
  }
  function render(i) {
    const s = F.slides[i], el = $(`.lf-s[data-i="${i}"]`, F.el); if (!el || el.dataset.r) return el; el.dataset.r = 1;
    const day = C.days[F.n - 1], bg = BG[i % BG.length];
    el.classList.toggle('show-en', S.en);
    if (s.t === 'word') {
      const w = word(s.id), sc = day.scenes[s.sc], l = s.li >= 0 ? sc.lines[s.li] : null, pic = PIC[bare(w.ru)] || '';
      el.style.background = bg; el.classList.add('lf-word');
      el.innerHTML = `<div class="in"><p class="kick"><span lang="ru">Новое слово</span></p>${pic ? `<div class="pic" aria-hidden="true">${pic}</div>` : ''}
        <h2 lang="ru">${esc(w.st)}</h2><p class="mean">${esc(w.en)}</p>
        ${l ? `<div class="ex"><p class="who" lang="ru">${esc(l.sp)}</p><p class="ru" lang="ru">${line(l, s.id)}</p><p class="en">${esc(l.en)}</p></div>` : ''}</div>${rail()}`;
    } else if (s.t === 'small') {
      el.style.background = '#16161A'; el.classList.add('lf-small');
      el.innerHTML = `<div class="in"><p class="kick"><span lang="ru">Маленькие слова</span> · little words</p><ul>${s.ids.map(id => { const w = word(id); return `<li data-say="${esc(w.st)}"><b lang="ru">${esc(w.st)}</b><span>${esc(w.en)}</span></li>`; }).join('')}</ul></div>${rail()}`;
    } else if (s.t === 'scene') {
      const sc = day.scenes[s.sc], sps = [...new Set(sc.lines.map(l => l.sp))];
      el.classList.add('lf-scene');
      el.innerHTML = `<header><p class="kick"><span lang="ru">Сцена ${s.sc + 1}</span> · scene ${s.sc + 1}/${day.scenes.length}</p><h2 lang="ru">${esc(sc.title.ru)}</h2><p class="sub">${esc(sc.title.en)}</p></header>
        <ol class="chat">${sc.lines.map((l, k) => `<li class="${sps.indexOf(l.sp) % 2 ? 'r' : 'l'}" data-k="${k}"><span class="who" lang="ru">${esc(l.sp)}</span><span class="bub" data-say="${esc(l.plain)}" data-sp="${esc(l.sp)}"><span class="ru" lang="ru">${line(l)}</span><span class="en">${esc(l.en)}</span></span></li>`).join('')}</ol>${rail()}`;
    } else if (s.t === 'check') {
      el.style.background = s.review ? '#2B2140' : '#121A2B'; el.classList.add('lf-check');
      const o = s.o || (s.o = options(s)); let head;
      if (s.mode === 'listen') head = voiceOk() ? `<p class="kick"><span lang="ru">Послушай</span> · what did they say?</p><button class="big" data-a="again" aria-label="Play again">🔊</button><p class="hide ru" lang="ru">${esc(o.l.sp)}: ${line(o.l)}</p>`
        : `<p class="kick"><span lang="ru">Прочитай</span> · what does it mean?</p><p class="ru" lang="ru">${esc(o.l.sp)}: ${line(o.l)}</p>`;
      else if (s.mode === 'recall') head = `<p class="kick"><span lang="ru">Как сказать по-русски?</span></p><p class="q">${esc(word(s.id).en)}</p>`;
      else head = `<p class="kick"><span lang="ru">Что это значит?</span></p><p class="q" lang="ru">${esc(word(s.id).st)}</p>`;
      el.innerHTML = `<div class="in">${s.review ? '<p class="tag">Повторение · review</p>' : ''}${head}<div class="opts">${o.opts.map((x, k) => `<button data-opt="${k}"${s.mode === 'recall' ? ' lang="ru"' : ''}>${esc(x)}</button>`).join('')}</div><p class="verdict" aria-live="polite"></p></div>`;
    } else if (s.t === 'end') {
      el.classList.add('lf-end'); el.style.background = '#0B0B0C';
      const nd = C.days[F.n] ? F.n + 1 : 0;
      el.innerHTML = `<div class="in"><p class="kick"><span lang="ru">День ${F.n} готов</span></p><p class="num">${day.words.length}</p><p class="mean">new words today</p>
        <p class="sub">They come back tomorrow, then after 3, 7, 14 and 30 days, mixed into your feed.</p>
        ${nd ? `<button class="btn" data-next="${nd}"><span lang="ru">День ${nd}</span></button>` : '<p class="sub">More days are on the way.</p>'}</div>`;
    }
    return el;
  }
  const rail = () => `<div class="lf-rail"><button data-a="again" aria-label="Play again">↻</button><button data-a="en" aria-pressed="${S.en}" aria-label="English">EN</button><button data-a="slow" aria-pressed="${S.slow}" aria-label="Slow">0.75</button></div>`;
  function line(l, mark) {   // words as spans, so the one being spoken can light up
    let k = 0;
    return l.ru.map(([t, id]) => {
      if (!/[А-Яа-яЁё]/.test(t)) return esc(t);
      const cls = id && (mark ? id === mark : !SMALL.test((word(id) || {}).type)) ? ' nw' : '';
      return `<span class="w${cls}" data-w="${k++}">${esc(t)}</span>`;
    }).join('');
  }
  function options(s) {
    const day = C.days[F.n - 1];
    if (s.mode === 'listen') {
      const l = day.scenes[s.sc].lines[s.li];
      const others = shuffle(day.scenes.flatMap(x => x.lines).filter(x => x.en !== l.en && x.plain.split(' ').length >= 2)).slice(0, 2).map(x => x.en);
      return {l, answer: l.en, opts: shuffle([l.en, ...others])};
    }
    const w = word(s.id), pool = Object.values(C.byId).filter(x => x.id !== w.id && x.en !== w.en && x.day <= F.n);
    const pref = shuffle(pool.filter(x => x.type === w.type)).concat(shuffle(pool)).filter((x, i, a) => a.indexOf(x) === i).slice(0, 2);
    return s.mode === 'recall' ? {answer: w.st, opts: shuffle([w, ...pref]).map(x => x.st)} : {answer: w.en, opts: shuffle([w, ...pref]).map(x => x.en)};
  }

  /* playing a clip */
  let run = 0;
  function activate(i) {
    if (!F || i === F.act) return; F.act = i; S.pos[F.n] = i; save(); dayLabel();
    [i - 1, i, i + 1, i + 2].forEach(k => { if (k >= 0 && k < F.slides.length) render(k); });
    $$('.lf-s.on', F.el).forEach(x => x.classList.remove('on')); const el = render(i); el.classList.add('on');
    TTS.quiet(); const my = ++run, s = F.slides[i];
    if (!window.LEARN_ON) return;
    if (s.t === 'word') playWord(el, s, my);
    else if (s.t === 'small') playSmall(el, s, my, 0);
    else if (s.t === 'scene') playScene(el, s, my, 0);
    else if (s.t === 'check') { if (s.mode === 'listen' && voiceOk()) { const l = s.o.l; TTS.say(l.plain, {pitch: pitch(l.sp)}); } else if (s.mode === 'rec') TTS.say(word(s.id).st, {rate: .8}); }
    else if (s.t === 'end') finishDay();
  }
  const alive = my => my === run && window.LEARN_ON;
  function speakLine(el, text, sp, my, end) {
    const ws = $$('.w', el);
    ws.forEach(w => w.classList.remove('said', 'now'));
    TTS.say(text, {pitch: sp ? pitch(sp) : 1, rate: sp ? .92 : .8,
      word: k => { if (!alive(my)) return; ws.forEach((w, j) => { w.classList.toggle('now', j === k); w.classList.toggle('said', j < k); }); },
      end: () => { ws.forEach(w => w.classList.remove('now')); if (alive(my) && end) end(); }});
  }
  function playWord(el, s, my) {
    const w = word(s.id), l = s.li >= 0 ? C.days[F.n - 1].scenes[s.sc].lines[s.li] : null; meet(s.id); el.classList.remove('shown');
    TTS.say(w.st, {rate: .78, end: () => {
      if (!alive(my)) return; el.classList.add('shown');
      if (l) setTimeout(() => { if (alive(my)) speakLine($('.ex', el), l.plain, l.sp, my, () => setTimeout(() => { if (alive(my)) TTS.say(w.st, {rate: .78}); }, 600)); }, 450);
    }});
  }
  function playSmall(el, s, my, k) {
    const lis = $$('li', el); lis.forEach((x, j) => x.classList.toggle('now', j === k));
    if (k >= s.ids.length) { lis.forEach(x => x.classList.remove('now')); return; }
    meet(s.ids[k]); TTS.say(word(s.ids[k]).st, {rate: .8, end: () => { if (alive(my)) setTimeout(() => { if (alive(my)) playSmall(el, s, my, k + 1); }, 500); }});
  }
  function playScene(el, s, my, k) {
    const sc = C.days[F.n - 1].scenes[s.sc], lis = $$('.chat li', el);
    if (k === 0) lis.forEach(x => x.classList.remove('in', 'now', 'open'));
    if (k >= lis.length) { lis.forEach(x => x.classList.remove('now')); return; }
    const li = lis[k], l = sc.lines[k]; li.classList.add('in', 'now'); lis.forEach((x, j) => { if (j !== k) x.classList.remove('now'); });
    const box = $('.chat', el); box.scrollTo({top: Math.max(0, li.offsetTop - box.clientHeight * .5), behavior: 'smooth'});
    speakLine(li, l.plain, l.sp, my, () => setTimeout(() => { if (alive(my)) playScene(el, s, my, k + 1); }, 380));
  }
  function answer(el, s, k) {
    if (s.done) return; s.done = true;
    const o = s.o, ok = o.opts[k] === o.answer;
    $$('.opts button', el).forEach((b, j) => { b.disabled = true; if (o.opts[j] === o.answer) b.classList.add('ok'); else if (j === +k) b.classList.add('no'); });
    const h = $('.hide', el); if (h) h.classList.remove('hide');
    $('.verdict', el).textContent = ok ? 'Верно · right' : 'Не совсем · not quite';
    if (s.id) { if (s.review) grade(s.id, ok); else if (!ok && S.w[s.id]) { S.w[s.id].x++; save(); } }
    if (!ok && s.id && !s.again) { F.slides.splice(Math.min(F.act + 5, F.slides.length - 1), 0, Object.assign({}, s, {again: true, done: false, o: null})); grow(F.act + 1); }
    if (s.mode === 'recall') TTS.say(o.answer, {rate: .8});
    const my = run, at = F.act; setTimeout(() => { if (alive(my) && F.act === at) next(); }, ok ? 1100 : 2400);
  }
  function grow(from) {   // the feed got one more clip: add a section and redraw the ones after this one
    const sc = $('.lf-scroll', F.el), have = $$('.lf-s', sc).length;
    for (let k = have; k < F.slides.length; k++) { const s = document.createElement('section'); s.className = 'lf-s'; s.dataset.i = k; sc.appendChild(s); F.io.observe(s); }
    $$('.lf-s', sc).forEach((s, k) => { if (k >= from) { delete s.dataset.r; s.innerHTML = ''; s.className = 'lf-s'; s.style.background = ''; } });
    [from, from + 1].forEach(k => { if (k < F.slides.length) render(k); }); dayLabel();
  }
  function next() { const sc = $('.lf-scroll', F.el); sc.scrollTo({top: (F.act + 1) * sc.clientHeight, behavior: 'smooth'}); }
  function finishDay() {
    C.days[F.n - 1].words.forEach(w => meet(w.id));
    if (!S.days[F.n]) S.days[F.n] = Date.now();
    S.pos[F.n] = 0; save();
  }

  function onClick(e) {
    if (!F) return;
    const el = e.target.closest('.lf-s'), s = el && F.slides[+el.dataset.i], b = e.target.closest('button, [data-say]');
    if (b && b.dataset.next) { S.cur = +b.dataset.next; save(); F = null; $('#lfeed .lf-scroll').innerHTML = ''; openFeed(S.cur); return; }
    if (b && b.dataset.opt != null) { answer(el, s, b.dataset.opt); return; }
    if (b && b.dataset.a === 'en') { S.en = !S.en; save(); $$('.lf-s', F.el).forEach(x => x.classList.toggle('show-en', S.en)); $$('[data-a=en]', F.el).forEach(x => x.setAttribute('aria-pressed', S.en)); return; }
    if (b && b.dataset.a === 'slow') { S.slow = !S.slow; save(); $$('[data-a=slow]', F.el).forEach(x => x.setAttribute('aria-pressed', S.slow)); }
    if (b && b.dataset.say && s && s.t === 'small') { const k = $$('li', el).indexOf(b); TTS.quiet(); playSmall(el, s, ++run, k); return; }
    if (b && b.dataset.say && s && s.t === 'scene') { TTS.quiet(); const my = ++run, li = b.closest('li'); li.classList.toggle('open'); speakLine(li, b.dataset.say, b.dataset.sp, my); return; }
    if (s && s.t !== 'check' && s.t !== 'end' && (!b || b.dataset.a === 'again' || b.dataset.a === 'slow')) { const i = F.act; F.act = -1; activate(i); }   // tap = play the clip again
    else if (s && s.t === 'check' && b && b.dataset.a === 'again') { const l = s.o.l; TTS.say(l.plain, {pitch: pitch(l.sp)}); }
  }

  /* ------------------------------------------------------ the Learn page */
  function draw(el) {
    page = el || page; if (!page) return;
    if (!C) { page.innerHTML = '<p class="lp-msg">Загрузка…</p>'; course().then(() => draw()).catch(() => { page.innerHTML = '<p class="lp-msg">The lessons did not load. Check your connection and open this tab again.</p>'; }); return; }
    const met = Object.keys(S.w).length, lrn = learned(), d = due().length, nd = nextDay();
    const rows = Array.from({length: C.daysPlanned}, (_, i) => {
      const n = i + 1, day = C.days[i], done = !!S.days[n], cur = n === nd && !done;
      if (!day) return `<li class="off"><span class="n">${n}</span><span class="t"><b lang="ru">День ${n}</b><small>Soon</small></span></li>`;
      return `<li><button data-day="${n}" class="${done ? 'is-done' : ''} ${cur ? 'is-cur' : ''}"><span class="n">${done ? '✓' : n}</span><span class="t"><b lang="ru">День ${n}</b><small>${day.words.length} new words · ${day.scenes.length} scenes${done ? ' · done' : ''}</small></span><span class="go" aria-hidden="true">›</span></button></li>`;
    }).join('');
    page.innerHTML = `<h1 class="h1"><span lang="ru">Учёба</span><small>Learn</small></h1>
      <section class="lp-stats" aria-label="Progress">
        <div><b>${met}</b><span>words met</span></div><div><b>${lrn}</b><span>words learned</span></div><div><b>${d}</b><span>to review</span></div>
        <div class="bar" role="img" aria-label="${met} of ${C.total} words met"><i style="width:${Math.min(100, met / C.total * 100)}%"></i><i class="l" style="width:${Math.min(100, lrn / C.total * 100)}%"></i></div>
        <p>Pick a day and scroll. Each day is a feed of new words, short scenes and one-tap checks, and words you've met come back in later days. A word counts as learned once you get it right 7 or more days after you met it.</p>
      </section>
      <button class="btn lp-go" data-day="${nd}"><span lang="ru">Смотреть день ${nd}</span></button>
      <h2 class="h2"><span lang="ru">30 дней</span><small>30 days</small></h2><ol class="lp-days">${rows}</ol>
      ${voiceOk() ? '' : '<p class="lp-msg">No Russian voice was found on this device, so the clips play without sound. Add a Russian voice in your phone’s text-to-speech settings.</p>'}`;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('#page-learn [data-day]'); if (!b) return;
    S.cur = +b.dataset.day; save(); if (F && F.n !== S.cur) F = null;
    const tab = $('#tabs [data-tab=feed]'), top = $('#feeds [data-feed=learn]');
    if (tab) tab.click(); if (top) top.click();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { TTS.quiet(); run++; } });

  window.LEARN = {draw, feed: n => openFeed(n), hideFeed, pause: () => { TTS.quiet(); run++; }};
})();
