/* leaf.js: lesson cards that roll back like a book page when they reach the top. If it stops, the page works as a plain list. */
(function () {
  var calm = matchMedia('(prefers-reduced-motion:reduce)').matches, H = document.documentElement, d = document;
  var main = !!d.querySelector('.lectures-grid'), list = !!d.querySelector('.leaves'), lesson = !!d.querySelector('.lfnx');
  if (!main && !list && !lesson) return;
  H.classList.add('lf'); if (main) H.classList.add('lm');
  function arch(x, w, o) { return '<path d="M' + x + ' 900V360C' + x + ' 250 ' + (x + w * .18) + ' 190 ' + (x + w / 2) + ' 120C' + (x + w * .82) + ' 190 ' + (x + w) + ' 250 ' + (x + w) + ' 360V900Z" opacity="' + o + '"/>'; }
  function grad(id, x1, y1, x2, y2, st) { return '<linearGradient id="' + id + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '">' + st.map(function (s) { return '<stop offset="' + s[0] + '" style="stop-color:var(' + s[1] + ')"/>'; }).join('') + '</linearGradient>'; }
  var h = d.createElement('div');
  h.innerHTML = '<svg class="lfhall" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>' + grad('lfw', 0, 0, 0, 1, [[0, '--w1'], [1, '--w2']]) + grad('lfi', 0, 0, 1, 0, [[0, '--a1'], [.35, '--a2'], [1, '--a3']]) + grad('lfj', 1, 0, 0, 0, [[0, '--a1'], [.35, '--a2'], [1, '--a3']]) + '</defs><rect width="1600" height="900" fill="url(#lfw)"/><g class="far" style="fill:var(--w2)">' + arch(620, 150, .8) + arch(830, 150, .8) + '</g><g class="mid"><g fill="url(#lfi)">' + arch(270, 210, 1) + '</g><g fill="url(#lfj)">' + arch(1120, 210, 1) + '</g></g><g class="near"><g fill="url(#lfi)">' + arch(-110, 300, 1) + '</g><g fill="url(#lfj)">' + arch(1410, 300, 1) + '</g></g></svg>';
  var hall = h.firstChild; d.body.insertBefore(hall, d.body.firstChild);

  // the clicked picture grows into the lesson's video
  d.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a.leaf'); if (!a || calm || e.metaKey || e.ctrlKey) return; d.querySelectorAll('.vid').forEach(function (v) { v.style.viewTransitionName = 'none'; }); var i = (a.classList.contains('rolling') ? a.querySelector('.lfcurl .lfart') : null) || a.querySelector('.lfart'); if (i) i.style.viewTransitionName = 'lesson-art'; });
  addEventListener('pageshow', function (e) { if (e.persisted) d.querySelectorAll('.lfart').forEach(function (i) { i.style.viewTransitionName = ''; }); });

  var leaves = [].slice.call(d.querySelectorAll(main ? '.lec-card' : '.leaves .leaf')), bar = d.querySelector(main ? '.tools-container' : '.lfbar'), grids = [].slice.call(d.querySelectorAll(main ? '.lectures-grid' : '.leaves'));
  if (main) leaves.forEach(function (c) { var p = d.createElement('div'); p.className = 'leafpage'; while (c.firstChild) p.appendChild(c.firstChild); c.appendChild(p); c.classList.add('leaf'); });
  var fades = [].slice.call(d.querySelectorAll(main ? '.section-label' : '.lg .hero~main .h2,.lg .gs-link'));

  var pills = d.querySelector('.lfpills');
  if (pills) pills.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; [].forEach.call(pills.children, function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
    d.querySelectorAll('.lfsec').forEach(function (s) { s.hidden = b.dataset.s !== '0' && s.dataset.s !== b.dataset.s; });
    var y = bar.parentNode.getBoundingClientRect().top + scrollY; if (scrollY > y) scrollTo({ top: y, behavior: 'instant' }); measure(); enter(leaves.filter(function (a) { return a.offsetParent; }).slice(0, 9));
  });
  function enter(els) { if (!calm) els.forEach(function (a, i) { a.animate([{ opacity: 0, transform: 'translateY(50px) rotateX(-20deg)' }, { opacity: 1, transform: 'none' }], { duration: 900, delay: i * 45, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }); }); }

  var N = 20, STEP = 36;
  function unroll(a) { if (a._c) { a._c.remove(); a._c = null; a.classList.remove('rolling'); } }
  function fog(x) { return Math.min(1, Math.max(0, (x - 6) / 84)).toFixed(3); }
  function roll(a, top, L) {
    var hs = a._h / N, k, s, w, p;
    if (!a._c) {
      var c = d.createElement('div'), host = c; c.className = 'lfcurl'; c.setAttribute('aria-hidden', 'true'); a._s = [];
      for (k = N - 1; k >= 0; k--) { s = d.createElement('div'); s.className = 'lfst'; s.style.height = hs + .6 + 'px'; s.style.bottom = k === N - 1 ? '0' : hs + 'px'; w = d.createElement('div'); w.className = 'lfwin'; p = a.firstElementChild.cloneNode(true); p.style.top = -k * hs + 'px'; p.style.height = a._h + 'px'; p.querySelectorAll('a,button').forEach(function (x) { x.tabIndex = -1; }); w.appendChild(p); s.appendChild(w); host.appendChild(s); host = s; a._s[k] = s; }
      a.appendChild(c); a._c = c; a.classList.add('rolling');
    }
    var sum = 0;
    for (k = N - 1; k >= 0; k--) { var g = Math.max(0, Math.min(1, (L - top - k * hs) / hs)) * STEP, was = sum; sum += g; a._s[k].style.transform = g ? 'rotateX(' + g.toFixed(2) + 'deg)' : 'none'; w = a._s[k].firstElementChild; w.style.setProperty('--f0', fog(was)); w.style.setProperty('--f1', fog(sum)); w.style.visibility = sum > 112 ? 'hidden' : 'visible'; }
  }
  var L = 0, rad = 60;
  function measure() { leaves.forEach(function (a) { unroll(a); a.style.visibility = ''; a._h = a.offsetHeight; }); var f = leaves.filter(function (a) { return a._h; })[0]; rad = f ? f._h / N / (STEP * Math.PI / 180) : 60; frame(); }
  function frame() {
    var y = Math.min(scrollY, 4000);
    if (!calm) { hall.querySelector('.far').setAttribute('transform', 'translate(0 ' + (-y * .006).toFixed(1) + ')'); hall.querySelector('.near').setAttribute('transform', 'translate(0 ' + (-y * .022).toFixed(1) + ')'); }
    if (calm || !bar || !leaves.length || (main && innerWidth < 701)) return;
    var b = bar.getBoundingClientRect(), stuck = b.top <= 1; L = b.bottom + rad;
    var rects = leaves.map(function (a) { return a._h ? a.getBoundingClientRect() : null; });
    grids.forEach(function (g) { var r = g.getBoundingClientRect(); g._o = '50% ' + (L + 120 - r.top).toFixed(0) + 'px'; });
    grids.forEach(function (g) { g.style.perspective = '1100px'; g.style.perspectiveOrigin = g._o; });
    leaves.forEach(function (a, i) { var r = rects[i]; if (!r) return; var top = r.top; if (!stuck && top > b.bottom) { unroll(a); a.style.visibility = ''; return; } if (top + a._h < L - 4) { unroll(a); a.style.visibility = 'hidden'; } else { a.style.visibility = ''; if (top < L && top > L - a._h - 5) roll(a, top, L); else unroll(a); } });
    fades.forEach(function (f) { var t = f.getBoundingClientRect().top; f.style.opacity = Math.max(0, Math.min(1, (t - b.bottom + 6) / 40)).toFixed(2); });
  }
  var q = false; function tick() { if (!q) { q = true; requestAnimationFrame(function () { q = false; frame(); }); } }
  addEventListener('scroll', tick, { passive: true }); addEventListener('resize', measure); addEventListener('load', measure);
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(measure);
  if (main && window.applyFilters) { var f0 = window.applyFilters; window.applyFilters = function () { leaves.forEach(unroll); f0(); if (innerWidth > 700) { var y = bar.parentNode.getBoundingClientRect().top + scrollY + 20; if (scrollY > y) scrollTo({ top: y, behavior: 'instant' }); } measure(); }; }
  leaves.forEach(function (a) { a.addEventListener('focusin', function (e) { if (e.target.matches && e.target.matches(':focus-visible') && a.getBoundingClientRect().top < L) scrollBy({ top: a.getBoundingClientRect().top - L - 20, behavior: 'instant' }); }); });
  if (!calm) addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') hall.querySelector('.mid').setAttribute('transform', 'translate(' + (-(e.clientX / innerWidth - .5) * 14).toFixed(1) + ' 0)'); });
  measure();
  var z = d.querySelector('.ls .gqt');
  if (z && !calm && window.IntersectionObserver) { var o = new IntersectionObserver(function (es) { if (!es[0].isIntersecting) return; o.disconnect(); [].forEach.call(z.children, function (a, i) { a.animate([{ opacity: 0, transform: 'translate(' + (i - 2) * 40 + 'px,60px) rotate(' + (2 - i) * 6 + 'deg)' }, { opacity: 1, transform: getComputedStyle(a).transform }], { duration: 950, delay: i * 65, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }); }); }, { threshold: .2 }); o.observe(z); }
})();
