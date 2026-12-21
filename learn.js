/* Учёба: the 30-day path to the 1,000 most common words.
   Content comes from learn/<lang>/course.json, built and checked by the factory scripts.
   Progress lives on this phone only (localStorage), like the rest of the app. */
(function () {
  'use strict';
  const LANG = 'ru', KEY = 'kotik.learn.v1', DAY = 864e5;
  const IV = [1, 1, 3, 7, 14, 30, 60];          // days until the next check, by box; box 4+ = learned (passed after a 7-day gap)
  const FEM = /^(Аня|Катя|Оля|Мама|Жена|Женщина|Маша|Лена)$/, KID = /^(Сын|Дочь)$/;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const bare = s => String(s).replace(/\u0301/g, '');
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const plural = (n, a, b, c) => { const t = n % 10, h = n % 100; return t === 1 && h !== 11 ? a : t >= 2 && t <= 4 && (h < 10 || h >= 20) ? b : c; };

  /* ---------------------------------------------------------------- state */
  let S = load(), C = null, loading = null, root = null;
  function load() {
    try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); return {w: o.w || {}, days: o.days || {}, pos: o.pos || null, en: !!o.en}; }
    catch (e) { return {w: {}, days: {}, pos: null, en: false}; }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function meet(id) { if (!S.w[id]) S.w[id] = {b: 1, due: today() + DAY, r: 0, x: 0}; }
  function grade(id, ok) {
    const w = S.w[id] || (S.w[id] = {b: 1, due: 0, r: 0, x: 0});
    if (ok) { w.r++; w.b = Math.min(w.b + 1, IV.length - 1); } else { w.x++; w.b = 1; }
    w.due = today() + IV[w.b] * DAY;
  }
  const due = () => Object.keys(S.w).filter(id => S.w[id].due <= today() && word(id)).sort((a, b) => S.w[a].due - S.w[b].due);
  const learned = () => Object.values(S.w).filter(w => w.b >= 4).length;

  /* -------------------------------------------------------------- course */
  function course() {
    if (C) return Promise.resolve(C);
    if (!loading) loading = fetch(`learn/${LANG}/course.json?v=1`).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(j => { C = j; C.byId = {}; C.days.forEach(d => d.words.forEach(w => { w.day = d.n; C.byId[w.id] = w; })); return C; })
      .catch(e => { loading = null; throw e; });
    return loading;
  }
  const word = id => C && C.byId[id];
  const dayDone = n => !!S.days[n];
  const nextDay = () => { const d = C.days.find(x => !dayDone(x.n)); return d ? d.n : null; };

  /* ---------------------------------------------------------------- voice */
  const TTS = {
    v: null, ok: 'speechSynthesis' in window, stop: null,
    pick() { try { const vs = speechSynthesis.getVoices().filter(v => /^ru/i.test(v.lang)); this.v = vs.find(v => /google|milena|yuri|katya|irina|dmitr|svetlana/i.test(v.name)) || vs[0] || null; } catch (e) { this.v = null; } },
    say(text, o = {}) {
      if (this.stop) this.stop();
      const t = bare(text), words = t.split(/\s+/).length;
      if (!this.ok || !this.v) { const id = setTimeout(() => o.end && o.end(), 700 + words * 430); this.stop = () => clearTimeout(id); return; }
      let done = false; const fin = () => { if (done) return; done = true; clearTimeout(safe); o.end && o.end(); };
      try { speechSynthesis.cancel(); } catch (e) {}
      const u = new SpeechSynthesisUtterance(t); u.lang = 'ru-RU'; u.voice = this.v; u.rate = o.rate || .9; u.pitch = o.pitch || 1;
      u.onend = fin; u.onerror = fin;
      const safe = setTimeout(fin, 3500 + t.length * 160);
      this.stop = () => { done = true; clearTimeout(safe); try { speechSynthesis.cancel(); } catch (e) {} };
      try { speechSynthesis.speak(u); } catch (e) { fin(); }
    },
    quiet() { if (this.stop) this.stop(); this.stop = null; }
  };
  if (TTS.ok) { TTS.pick(); try { speechSynthesis.addEventListener('voiceschanged', () => { const had = !!TTS.v; TTS.pick(); if (!had && TTS.v && root && !root.hidden && !run) draw(); }); } catch (e) {} }
  const pitch = sp => FEM.test(sp) ? 1.18 : KID.test(sp) ? 1.08 : .88;
  const voice = () => TTS.ok && !!TTS.v;

  /* ---------------------------------------------------------- learn page */
  function draw(el) {
    root = el || root; if (!root) return;
    if (!C) {
      root.innerHTML = '<p class="lp-msg">Загрузка…</p>';
      course().then(() => draw()).catch(() => { root.innerHTML = '<p class="lp-msg">The lessons did not load. Check your connection and open this tab again.</p>'; });
      return;
    }
    const met = Object.keys(S.w).length, lrn = learned(), d = due().length, nd = nextDay(), pos = S.pos && C.days[S.pos.d - 1] ? S.pos : null;
    const goDay = pos ? pos.d : nd;
    const rows = Array.from({length: C.daysPlanned}, (_, i) => {
      const n = i + 1, day = C.days[i], done = dayDone(n), cur = n === goDay;
      if (!day) return `<li class="off"><span class="n">${n}</span><span class="t"><b lang="ru">День ${n}</b><small>Soon</small></span></li>`;
      return `<li><button data-day="${n}" class="${done ? 'is-done' : ''} ${cur ? 'is-cur' : ''}"><span class="n">${done ? '✓' : n}</span><span class="t"><b lang="ru">День ${n}</b><small>${day.words.length} new words · ${day.scenes.length} scenes${done ? ' · done' : ''}</small></span><span class="go" aria-hidden="true">›</span></button></li>`;
    }).join('');
    root.innerHTML = `<h1 class="h1"><span lang="ru">Учёба</span><small>Learn</small></h1>
      <section class="lp-stats" aria-label="Progress">
        <div><b>${met}</b><span>words met</span></div><div><b>${lrn}</b><span>words learned</span></div><div><b>${d}</b><span>to review</span></div>
        <div class="bar" role="img" aria-label="${met} of ${C.total} words met"><i style="width:${Math.min(100, met / C.total * 100)}%"></i><i class="l" style="width:${Math.min(100, lrn / C.total * 100)}%"></i></div>
        <p>A word counts as learned once you get it right 7 or more days after you met it. Goal: ${C.total} words in ${C.daysPlanned} days.</p>
      </section>
      ${goDay ? `<button class="btn lp-go" data-day="${goDay}"><span lang="ru">${pos ? 'Продолжить' : 'Начать'} день ${goDay}</span></button>` : '<p class="lp-msg">All the days that are ready are done. New days are on the way.</p>'}
      ${d ? `<button class="btn sec lp-go" data-rev="1"><span lang="ru">Повторить ${d} ${plural(d, 'слово', 'слова', 'слов')}</span></button>` : ''}
      <h2 class="h2"><span lang="ru">30 дней</span><small>30 days</small></h2>
      <ol class="lp-days">${rows}</ol>
      ${TTS.ok && TTS.v ? '' : '<p class="lp-msg">No Russian voice was found on this device, so lines are shown without sound. Add a Russian voice in your phone’s text-to-speech settings to hear them.</p>'}`;
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('#page-learn [data-day], #page-learn [data-rev]'); if (!b) return;
    if (b.dataset.rev) startReview(); else startDay(+b.dataset.day);
  });

  /* -------------------------------------------------------- the session */
  let run = null;   // {kind, d, steps, i, wrong:Set, score:[ok, all]}
  function startDay(n) {
    course().then(() => {
      const day = C.days[n - 1]; if (!day) return;
      const keep = S.pos && S.pos.d === n && S.pos.sig === sig(n) ? S.pos.i : 0;
      run = {kind: 'day', d: n, steps: buildDay(day), i: 0, ok: 0, all: 0};
      run.i = Math.min(keep, run.steps.length - 1);
      open();
    });
  }
  function startReview() {
    course().then(() => {
      const ids = due().slice(0, 40); if (!ids.length) return;
      run = {kind: 'rev', d: 0, steps: ids.map((id, k) => quiz(S.w[id].b % 2 || k % 3 === 2 ? 'recall' : 'rec', id, true)).concat({t: 'done'}), i: 0, ok: 0, all: 0};
      open();
    });
  }
  const sig = n => C.days[n - 1].scenes.map(s => s.id).join();
  function buildDay(day) {
    const steps = [], content = w => !/^(pronoun|preposition|conjunction|particle)$/.test((word(w) || {}).type);
    due().slice(0, 20).forEach(id => steps.push(quiz(S.w[id].b % 2 ? 'recall' : 'rec', id, true)));
    day.scenes.forEach((sc, si) => {
      for (let k = 0; k < sc.intro.length; k += 6) {
        const part = sc.intro.slice(k, k + 6);
        part.forEach(([id, li]) => steps.push({t: 'card', id, sc: si, li}));
        const ask = part.map(p => p[0]).sort((a, b) => content(b) - content(a)).slice(0, Math.min(3, part.length));
        shuffle(ask).forEach(id => steps.push(quiz('rec', id)));
      }
      steps.push({t: 'scene', sc: si});
      const ls = sc.lines.filter(l => l.plain.split(' ').length >= 3);
      if (ls.length) steps.push({t: 'quiz', mode: 'listen', sc: si, li: sc.lines.indexOf(ls[Math.floor(Math.random() * ls.length)])});
    });
    shuffle(day.words.map(w => w.id)).slice(0, 8).forEach(id => steps.push(quiz('recall', id)));
    steps.push({t: 'done'});
    return steps;
  }
  const quiz = (mode, id, review) => ({t: 'quiz', mode, id, review: !!review});

  function open() {
    TTS.quiet();
    let el = $('#learn-run');
    if (!el) {
      el = document.createElement('div'); el.id = 'learn-run'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Lesson');
      el.innerHTML = `<header><button class="x" data-a="close" aria-label="Close">✕</button><span class="prog"><i></i></span><button class="en" data-a="en" aria-pressed="false" aria-label="English">EN</button></header><main></main><footer></footer>`;
      ($('#app') || document.body).appendChild(el);
      el.addEventListener('click', onClick);
    }
    el.hidden = false; requestAnimationFrame(() => el.classList.add('on'));
    show();
  }
  function close() {
    TTS.quiet(); const el = $('#learn-run'); if (!el) return;
    if (run && run.kind === 'day' && run.steps[run.i] && run.steps[run.i].t !== 'done') { S.pos = {d: run.d, i: run.i, sig: sig(run.d)}; save(); }
    el.classList.remove('on'); setTimeout(() => { el.hidden = true; }, 200); run = null; draw();
  }
  function next() { TTS.quiet(); if (!run) return; run.i++; if (run.kind === 'day') { S.pos = {d: run.d, i: run.i, sig: sig(run.d)}; save(); } show(); }

  function show() {
    const el = $('#learn-run'), st = run.steps[run.i], main = $('main', el), foot = $('footer', el);
    $('.prog i', el).style.width = `${run.i / Math.max(1, run.steps.length - 1) * 100}%`;
    $('[data-a=en]', el).setAttribute('aria-pressed', S.en);
    el.classList.toggle('show-en', S.en);
    main.scrollTop = 0; foot.innerHTML = '';
    ({card: showCard, quiz: showQuiz, scene: showScene, done: showDone})[st.t](st, main, foot);
  }
  const nextBtn = (foot, label = 'Дальше', en = 'Next') => { foot.innerHTML = `<button class="btn" data-a="next"><span lang="ru">${label}</span><small>${en}</small></button>`; };

  /* a new word */
  function showCard(st, main, foot) {
    const w = word(st.id), sc = C.days[run.d - 1].scenes[st.sc], l = st.li >= 0 ? sc.lines[st.li] : null; meet(st.id);
    main.innerHTML = `<div class="lr-card">
      <p class="kick"><span lang="ru">Новое слово</span> · new word</p>
      <button class="big" data-say="${esc(w.st)}" lang="ru">${esc(w.st)} <span class="spk" aria-hidden="true">🔊</span></button>
      <p class="mean">${esc(w.en)}</p><p class="type">${esc(w.type)}</p>
      ${l ? `<button class="ex" data-say="${esc(l.plain)}" data-sp="${esc(l.sp)}"><span lang="ru">${segs(l, st.id)}</span><small>${esc(l.en)}</small></button><p class="from">from «${esc(sc.title.ru)}»</p>` : ''}
    </div>`;
    nextBtn(foot); TTS.say(w.st, {rate: .8});
  }
  const SMALL = /^(pronoun|preposition|conjunction|particle|interjection)$/;
  function segs(l, mark) {   // marks the card's word, or else today's new words that carry meaning
    return l.ru.map(([t, id]) => id && (mark ? id === mark : !SMALL.test((word(id) || {}).type)) ? `<b class="${mark ? 'hit' : 'nw'}">${esc(t)}</b>` : esc(t)).join('');
  }

  /* a quick check */
  function options(st) {
    const pool = Object.values(C.byId).filter(w => w.day <= Math.max(run.d || 0, maxMetDay()));
    if (st.mode === 'listen') {
      const sc = C.days[run.d - 1].scenes[st.sc], l = sc.lines[st.li];
      const others = shuffle(C.days[run.d - 1].scenes.flatMap(s => s.lines).filter(x => x.en !== l.en && x.plain.split(' ').length >= 2)).slice(0, 2).map(x => x.en);
      return {prompt: l, answer: l.en, opts: shuffle([l.en, ...others])};
    }
    const w = word(st.id), same = pool.filter(x => x.id !== w.id && x.en !== w.en);
    const pref = shuffle(same.filter(x => x.type === w.type)).concat(shuffle(same)).filter((x, i, a) => a.indexOf(x) === i).slice(0, 2);
    return st.mode === 'recall' ? {answer: w.st, opts: shuffle([w, ...pref]).map(x => x.st)} : {answer: w.en, opts: shuffle([w, ...pref]).map(x => x.en)};
  }
  const maxMetDay = () => Math.max(0, ...Object.keys(S.w).map(id => (word(id) || {}).day || 0));
  function showQuiz(st, main, foot) {
    const o = st._o || (st._o = options(st)); st._done = false;
    let head;
    if (st.mode === 'listen') head = voice()
      ? `<p class="kick"><span lang="ru">Послушай</span> · listen</p><button class="big lr-say" data-say="${esc(o.prompt.plain)}" data-sp="${esc(o.prompt.sp)}" aria-label="Play the line again">🔊</button><p class="q">What did they say?</p><p class="reveal" lang="ru" hidden>${esc(o.prompt.sp)}: ${segs(o.prompt)}</p>`
      : `<p class="kick"><span lang="ru">Прочитай</span> · read</p><p class="reveal" lang="ru">${esc(o.prompt.sp)}: ${segs(o.prompt)}</p><p class="q">What does it mean?</p>`;
    else if (st.mode === 'recall') head = `<p class="kick"><span lang="ru">Как сказать по-русски?</span> · say it in Russian</p><p class="big">${esc(word(st.id).en)}</p>`;
    else head = `<p class="kick"><span lang="ru">Что это значит?</span> · what does it mean?</p><button class="big" data-say="${esc(word(st.id).st)}" lang="ru">${esc(word(st.id).st)} <span class="spk" aria-hidden="true">🔊</span></button>`;
    main.innerHTML = `<div class="lr-quiz">${st.review ? '<p class="tag">Review</p>' : ''}${head}<div class="opts">${o.opts.map((x, k) => `<button data-opt="${k}"${st.mode === 'recall' ? ' lang="ru"' : ''}>${esc(x)}</button>`).join('')}</div></div>`;
    if (st.mode === 'listen') TTS.say(o.prompt.plain, {pitch: pitch(o.prompt.sp)});
    else if (st.mode === 'rec') TTS.say(word(st.id).st, {rate: .8});
  }
  function answer(k) {
    const st = run.steps[run.i]; if (st._done) return; st._done = true;
    const o = st._o, pick = o.opts[k], ok = pick === o.answer, el = $('#learn-run');
    $$('.opts button', el).forEach((b, i) => { b.disabled = true; if (o.opts[i] === o.answer) b.classList.add('ok'); else if (i === +k) b.classList.add('no'); });
    const rv = $('.reveal', el); if (rv) rv.hidden = false;
    if (st.mode === 'recall') TTS.say(o.answer, {rate: .85});
    if (!st.retry) { run.all++; if (ok) run.ok++; }
    if (st.id && st.review) grade(st.id, ok);
    if (!ok && !st.retry) {   // comes back a little later in the same lesson
      const again = Object.assign({}, st, {retry: true, _o: null, _done: false});
      run.steps.splice(Math.min(run.i + 4, run.steps.length - 1), 0, again);
    }
    save();
    const f = $('footer', el); nextBtn(f);
    f.insertAdjacentHTML('afterbegin', `<p class="verdict ${ok ? 'ok' : 'no'}">${ok ? 'Right.' : st.mode === 'listen' ? 'Not that one. The line is shown above.' : 'Not quite. It comes back in a minute.'}</p>`);
  }

  /* a scene */
  function showScene(st, main, foot) {
    const sc = C.days[run.d - 1].scenes[st.sc], sps = [...new Set(sc.lines.map(l => l.sp))];
    main.innerHTML = `<div class="lr-scene"><p class="kick"><span lang="ru">Сцена</span> · scene ${st.sc + 1} of ${C.days[run.d - 1].scenes.length}</p>
      <h2 lang="ru">${esc(sc.title.ru)}</h2><p class="sub">${esc(sc.title.en)}</p>
      <ol class="chat">${sc.lines.map((l, i) => `<li class="${sps.indexOf(l.sp) % 2 ? 'r' : 'l'}" data-li="${i}" hidden><span class="who" lang="ru">${esc(l.sp)}</span><button class="bub" data-say="${esc(l.plain)}" data-sp="${esc(l.sp)}"><span lang="ru">${segs(l)}</span><small>${esc(l.en)}</small></button></li>`).join('')}</ol>
      <p class="hint">Tap a line to hear it again and see it in English.</p></div>`;
    foot.innerHTML = `<button class="btn sec" data-a="play"><span lang="ru">Слушать</span><small>Play</small></button><button class="btn" data-a="next"><span lang="ru">Дальше</span><small>Next</small></button>`;
    play(sc, 0);
  }
  function play(sc, from) {
    const el = $('#learn-run'), lis = $$('.chat li', el); let i = from;
    const step = () => {
      if (!run || !$('.lr-scene', el)) return;
      lis.forEach(x => x.classList.remove('now'));
      if (i >= lis.length) return;
      const li = lis[i], l = sc.lines[i]; li.hidden = false; li.classList.add('now');
      li.scrollIntoView({block: 'nearest', behavior: 'smooth'});
      TTS.say(l.plain, {pitch: pitch(l.sp), end: () => { i++; setTimeout(step, 350); }});
    };
    if (from === 0) lis.forEach(x => { x.hidden = true; x.classList.remove('open'); });
    step();
  }

  /* the end */
  function showDone(st, main, foot) {
    let html;
    if (run.kind === 'day') {
      const day = C.days[run.d - 1]; day.words.forEach(w => meet(w.id));
      S.days[run.d] = Date.now(); S.pos = null; save();
      html = `<p class="kick"><span lang="ru">День ${run.d} готов</span> · day ${run.d} done</p><p class="big">${day.words.length}</p><p class="mean">new words met today</p>`;
    } else html = `<p class="kick"><span lang="ru">Повторение готово</span> · review done</p><p class="big">${run.all}</p><p class="mean">${run.all === 1 ? 'word' : 'words'} checked</p>`;
    const pct = run.all ? Math.round(run.ok / run.all * 100) : 100;
    main.innerHTML = `<div class="lr-card is-end">${html}<p class="type">${run.all ? `${pct}% right on the first try` : ''}</p><p class="from">The words come back for review tomorrow, then after 3, 7, 14 and 30 days.</p></div>`;
    foot.innerHTML = `<button class="btn" data-a="close"><span lang="ru">Готово</span><small>Done</small></button>`;
  }

  function onClick(e) {
    const b = e.target.closest('button'); if (!b || !run) return; const a = b.dataset.a;
    if (a === 'close') return close();
    if (a === 'next') return next();
    if (a === 'en') { S.en = !S.en; save(); $('#learn-run').classList.toggle('show-en', S.en); b.setAttribute('aria-pressed', S.en); return; }
    if (a === 'play') { const st = run.steps[run.i]; return play(C.days[run.d - 1].scenes[st.sc], 0); }
    if (b.dataset.opt != null) return answer(b.dataset.opt);
    if (b.dataset.say) { if (b.classList.contains('bub')) b.closest('li').classList.toggle('open'); TTS.say(b.dataset.say, {pitch: b.dataset.sp ? pitch(b.dataset.sp) : 1, rate: b.dataset.sp ? .9 : .8}); }
  }
  addEventListener('keydown', e => { if (e.key === 'Escape' && run) close(); });

  window.LEARN = {draw, open: n => startDay(n)};
})();
