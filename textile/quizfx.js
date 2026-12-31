/* quizfx.js: quiet motion for the quizzes. Reads the page only; if it fails, the quiz works as before. */
(function () {
  if (!Element.prototype.animate || !window.IntersectionObserver) return;
  const calm = matchMedia('(prefers-reduced-motion:reduce)'), html = document.documentElement;
  const on = () => !calm.matches && html.dataset.fx !== 'off';
  const EASE = 'cubic-bezier(.22,1,.36,1)', NS = 'http://www.w3.org/2000/svg';
  const waiting = new Map(); let ioSeen = false;

  function split(el) {
    const out = [], undo = [];
    [...el.childNodes].forEach(n => {
      if (n.nodeType !== 3 || !n.data.trim()) return;
      const parts = n.data.split(/(\s+)/), f = document.createDocumentFragment(), made = [];
      parts.forEach((p, i) => {
        const glued = (i === 0 && n.previousSibling) || (i === parts.length - 1 && n.nextSibling);
        if (!p) return;
        if (!p.trim() || glued) { const t = document.createTextNode(p); f.append(t); made.push(t); return; }
        const s = document.createElement('span'); s.className = 'fxw'; s.textContent = p; f.append(s); made.push(s); out.push(s);
      });
      const text = n.data; n.replaceWith(f);
      undo.push(() => { if (made[0].parentNode) { made[0].before(text); made.forEach(m => m.remove()); } });
    });
    return { words: out, undo: () => undo.forEach(u => u()) };
  }
  // words settle out of a shallow wave
  function wave(el, delay, amp) {
    const s = split(el), n = s.words.length, step = Math.min(26, 420 / Math.max(n, 1));
    const a = s.words.map((w, i) => w.animate([
      { opacity: 0, transform: `translateY(${(amp * (1 + .8 * Math.sin(i * .75))).toFixed(1)}px) rotate(${(5 * Math.cos(i * .75)).toFixed(1)}deg)` },
      { opacity: 1, transform: 'none' }], { duration: 760, delay: delay + i * step, easing: EASE, fill: 'backwards' }));
    if (a.length) a[a.length - 1].finished.then(s.undo, s.undo); else s.undo();
    return a;
  }
  const rise = (el, delay, y) => el.animate([{ opacity: 0, transform: `translateY(${y}px)` }, { opacity: 1, transform: 'none' }], { duration: 620, delay, easing: EASE, fill: 'backwards' });

  function play(card) { const a = waiting.get(card); if (!a) return; waiting.delete(card); io.unobserve(card); a.forEach(x => x.play()); }
  const io = new IntersectionObserver(es => { ioSeen = true; es.forEach(e => { if (e.isIntersecting) play(e.target); }); }, { rootMargin: '0px 0px -8% 0px' });
  const finishAll = () => { waiting.forEach((a, c) => { io.unobserve(c); a.forEach(x => x.finish()); }); waiting.clear(); };
  addEventListener('beforeprint', finishAll);
  const change = () => { if (!on()) finishAll(); };
  calm.addEventListener && calm.addEventListener('change', change); addEventListener('fxchange', change);

  function ring(b) {
    const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'fxring'); s.setAttribute('aria-hidden', 'true');
    s.innerHTML = '<circle class="t" cx="12" cy="12" r="10"/><circle class="r" cx="12" cy="12" r="10" pathLength="1"/><path class="ok" pathLength="1" d="M7.4 12.4l3.1 3.1 6.2-6.7"/><path class="no" pathLength="1" d="M8.4 8.4l7.2 7.2M15.6 8.4l-7.2 7.2"/>';
    b.append(s);
  }
  function setup(card) {
    card.dataset.fx = '1';
    const num = card.querySelector('.qnum'), text = card.querySelector('.qtext');
    const line = document.createElement('i'); line.className = 'fxline'; if (num) num.append(line);
    card.querySelectorAll('.qopt').forEach(ring);
    if (!on()) return;
    const a = [line.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 1100, easing: EASE, fill: 'backwards' })];
    if (text) a.push(...wave(text, 120, 9));
    const fig = card.querySelector('.qfig'); if (fig) a.push(rise(fig, 260, 14));
    card.querySelectorAll('.qopt,.qnum-in,.qcase').forEach((b, i) => a.push(rise(b, 300 + i * 60, 10)));
    a.forEach(x => x.pause()); waiting.set(card, a); io.observe(card);
  }
  function answered(card) {
    const fb = card.querySelector('.qfb'); if (!on() || !fb) return;
    [...fb.children].forEach((c, i) => c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 180 + i * 90, easing: 'ease-out', fill: 'backwards' }));
  }
  function result(box) {
    const g = box.querySelector('.qgrade'); if (!g || g.dataset.fx) return; g.dataset.fx = '1';
    const big = g.querySelector('.big'), pct = g.querySelector('.pct'), word = g.querySelector('.word'), L = (window.QUIZ || {});
    const say = `${(word ? word.textContent.split('·')[0] : '').trim()} · Lecture ${L.lecture ? L.lecture.n : ''} · Quiz ${L.idx || ''} · `;
    const w = document.createElement('div'); w.className = 'fxseal'; big.before(w); w.append(big);
    const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 140 140'); s.setAttribute('aria-hidden', 'true');
    s.innerHTML = '<defs><path id="fxp" d="M70 14a56 56 0 1 1-.01 0"/></defs><text><textPath href="#fxp" textLength="348" lengthAdjust="spacing"></textPath></text>';
    s.querySelector('textPath').textContent = say.repeat(Math.max(1, Math.round(348 / (say.length * 5.9)))); w.append(s);
    if (!on()) return;
    s.animate([{ transform: 'rotate(-200deg)', opacity: 0 }, { opacity: 1, offset: .25 }, { transform: 'none', opacity: 1 }], { duration: 3600, easing: EASE });
    big.animate([{ transform: 'scale(.82)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 900, easing: EASE });
    if (word) wave(word, 500, 7);
    const full = pct.textContent, m = full.match(/^(\d+)/);
    if (m) { const end = +m[1], t0 = performance.now(), D = 1100;
      const tick = t => { const k = Math.min(1, (t - t0) / D); if (k >= 1) { pct.textContent = full; return; } pct.textContent = full.replace(/^\d+/, Math.round(end * (1 - Math.pow(1 - k, 3)))); requestAnimationFrame(tick); };
      setTimeout(() => { pct.textContent = full; }, D + 400); requestAnimationFrame(tick); }
  }
  // figures lean a little towards the pointer
  function lean(f) {
    if (f.dataset.lean || !matchMedia('(hover:hover) and (pointer:fine)').matches) return; f.dataset.lean = '1';
    f.addEventListener('pointermove', e => { if (!on()) return; const r = f.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; f.style.transform = `perspective(1100px) rotateX(${(-y * 3).toFixed(2)}deg) rotateY(${(x * 4).toFixed(2)}deg)`; });
    f.addEventListener('pointerleave', () => { f.style.transform = ''; });
  }
  function scan() {
    document.querySelectorAll('#quiz .qcard:not([data-fx])').forEach(setup);
    document.querySelectorAll('#quiz .fig,#qsketch .fig').forEach(lean);
    const r = document.getElementById('qresult'); if (r) result(r);
  }
  const safe = f => (...a) => { try { f(...a); } catch (e) { finishAll(); } };
  new MutationObserver(safe(ms => {
    let s = false;
    ms.forEach(m => { if (m.type === 'childList') { if (m.target.id === 'quiz' || m.target.id === 'qresult' || m.target.id === 'page') s = true; } else if (m.target.matches('.qcard.ok,.qcard.bad') && !/\b(ok|bad)\b/.test(m.oldValue || '')) answered(m.target); });
    if (s) scan();
  })).observe(document.getElementById('page') || document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
  safe(scan)();
  setTimeout(() => { if (!ioSeen) finishAll(); }, 1500);
})();
