/* cloth-fd04.js: Lecture 04 told with a 3D cloth. Added on top of the page; without WebGL the lecture stays as it was. */
(function () {
let stop = () => { };
const PARTS = {
  say: 'Take one end. Lift it over two picks and drop it under two. Give the next end the same order, one pick later. Keep going, and the diagonal draws itself.',
  scene: `<div class="pin"><canvas id="c1" role="img" aria-label="2/2 twill being woven pick by pick, then turned to show the twill line and the back"></canvas><div class="pp" id="pp" aria-hidden="true"></div><ol class="cap"><li><h2>Two up, two down</h2><p>The first pick passes under two ends and over the next two. That is what 2/2 means.</p></li><li><h2>Shift it by one</h2><p>Each new pick copies the one below it, one end further to the right. The marks climb like stairs.</p></li><li><h2>Now it is cloth</h2><p>Seen from the side, the marks on paper become warp floats lying over two picks at a time.</p></li><li><h2>The twill line</h2><p>Each float starts one end along from the last. Your eye joins them, and that is the diagonal on denim.</p></li><li><h2>Turn it over</h2><p>A 2/2 twill has as much warp as weft on each side, so the back looks like the face. Only the slant is reversed.</p></li></ol><i class="bar" aria-hidden="true"><b></b></i></div>`,
  lab: `<h2>Turn the cloth yourself</h2><p>Drag to turn it. Pick a weave and compare the plan with the cloth.</p><div class="stage"><canvas id="c2" role="img" aria-label="Cloth in the chosen weave"></canvas><div class="pp" id="pp2" aria-hidden="true"></div><div class="vb"><button type="button" data-v="top">From above</button><button type="button" data-v="side" class="on">From the side</button><button type="button" data-v="back">The back</button></div></div><div class="pick" id="pick" role="group" aria-label="Weave"><button type="button" data-w="plain" aria-pressed=false>Plain</button><button type="button" data-w="t22" class=on aria-pressed=true>2/2 twill</button><button type="button" data-w="t31" aria-pressed=false>3/1 twill</button><button type="button" data-w="ts" aria-pressed=false>S twill</button><button type="button" data-w="pt" aria-pressed=false>Pointed</button><button type="button" data-w="satin" aria-pressed=false>Satin</button><button type="button" data-w="hop" aria-pressed=false>Hopsack</button><button type="button" data-w="rib" aria-pressed=false>Warp rib</button><button type="button" data-w="her" aria-pressed=false>Herringbone</button><button type="button" data-w="honey" aria-pressed=false>Honeycomb</button><button type="button" data-w="dbl" aria-pressed=false>Double cloth</button></div><p class="note2" id="note2" aria-live="polite"></p>`
};
function build() {
  stop(); if (CUR !== 'fd04' || document.getElementById('scene')) return;
  const page = document.getElementById('page'), lh = page.querySelector(':scope>.lhead'); if (!lh) return;
  const t = document.createElement('canvas').getContext('webgl'); if (!t || !t.getExtension('OES_element_index_uint')) return; const x = t.getExtension('WEBGL_lose_context'); x && x.loseContext();
  const mk = (n, c, id, h) => { const e = document.createElement(n); e.className = c; e.id = id; e.innerHTML = h; return e; };
  const hero = mk('canvas', '', 'c0', ''); hero.setAttribute('role', 'img'); hero.setAttribute('aria-label', 'A 2/2 twill cloth in 3D, dark warp and light weft'); lh.append(hero); lh.classList.add('has-art', 'c3');
  const s = mk('section', 'scene', 'scene', PARTS.scene); s.setAttribute('aria-label', 'How a 2/2 twill is built');
  lh.after(mk('p', 'say', 'say', PARTS.say), s, mk('section', 'lab', 'lab', PARTS.lab)); page.classList.add('has3d');
  try { story(); page.querySelectorAll('figure.fig').forEach(f => { const v = f.querySelector('svg[aria-label]'), l = v ? v.getAttribute('aria-label') : ''; if (/^2\/2 twill drawn as cloth|^Animated build-up of a 2\/2 twill/.test(l)) f.hidden = true; }); }
  catch (e) { console.error(e); ['say', 'scene', 'lab', 'c0'].forEach(i => { const n = document.getElementById(i); n && n.remove(); }); lh.classList.remove('c3'); page.classList.remove('has3d'); }
}
function story() {
  const $ = i => document.getElementById(i), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const cl = x => Math.max(0, Math.min(1, x)), sm = x => { x = cl(x); return x * x * (3 - 2 * x); };
  const T22 = TWILL('2,2', 4, 4), warp = '#3b41c4', weft = '#f1e9d8';
  const line = (p, e) => { const k = Math.floor((e - p) / 4); return ((k % 2) + 2) % 2 === 0; };
  const W = {
    plain: { rows: gen(2, 2, (e, p) => (e + p) % 2 === 0), n: 'Over one, under one. The most interlacings of any weave, so it is firm and flat with no diagonal.' },
    t22: { rows: T22, n: 'Over two, under two, moving one end to the right on each pick. Face and back look alike.' },
    t31: { rows: TWILL('3,1', 4, 4), n: 'Over three, under one: the drill and denim weave. The face shows mostly warp. Turn it over and the back is mostly weft.' },
    ts: { rows: TWILL('2,2', 4, 4, 1, -1), n: 'The same 2/2 order, moving to the left. The line now runs like the middle of the letter S.' },
    pt: { rows: POINT(TWILL('2,2', 4, 4)), n: 'The threading runs forward, then back. The line turns round and makes a zig-zag.' },
    satin: { rows: SATIN(5, 3, 'warp'), n: 'Five-end satin, move 3. Each end floats over four picks and the binding points never touch, so the face is smooth.' },
    hop: { rows: gen(4, 4, (e, p) => (Math.floor(e / 2) + Math.floor(p / 2)) % 2 === 0), n: 'Plain weave with ends and picks in pairs. Softer and looser than plain weave.' },
    rib: { rows: gen(2, 4, (e, p) => (e + Math.floor(p / 2)) % 2 === 0), n: 'Two picks in every shed. The paired picks form ribs that run across the cloth.' },
    her: { rows: HERRING(T22, 4), n: 'A 2/2 twill that reverses and is cut at the join, so warp floats meet weft floats there.' },
    honey: { rows: decodeHex(['$80', '$41', '$A2', '$D5', '$EB', '$D5', '$A2', '$41'], 8), relief: .55, n: 'Long floats stand up as walls and short ones sink, so the cloth forms cells.' },
    dbl: { dbl: 1, rows: gen(2, 2, (e, p) => (e + p) % 2 === 0), n: 'Two plain cloths woven one above the other. They are drawn apart here so that you can see both layers.' }
  };
  const spec = k => W[k].dbl ? { layers: [{ rows: W[k].rows, warp, weft, layer: 1, off: 0, ends: 14, picks: 14 }, { rows: W[k].rows, warp: '#b4552d', weft: '#e9cfa6', layer: -1, off: .5, ends: 14, picks: 14 }] } : { rows: W[k].rows, warp, weft, line, relief: W[k].relief };
  function paper(el, rows, n) { el.innerHTML = ''; el.style.gridTemplateColumns = `repeat(${n},1fr)`; const c = []; for (let p = n - 1; p >= 0; p--) for (let e = 0; e < n; e++) { const i = document.createElement('i'); if (rows[p % rows.length][e % rows[0].length]) i.className = 'u'; el.append(i); c.push([i, p, e]); } return c; }
  const c0 = Cloth($('c0'), { rows: T22, warp: '#5258e0', weft, line }), c1 = Cloth($('c1'), { rows: T22, warp: '#5258e0', weft, line }), c2 = Cloth($('c2'), spec('t22'));
  const cells = paper($('pp'), T22, 8); paper($('pp2'), T22, 8);
  
  c0 && c0.set({ tilt: 54, spin: -34, zoom: innerWidth > 760 ? .87 : .84, y: .02, grow: calm ? 99 : 0 }); if (c0 && !calm) c0.to({ grow: 18 }, 2600);

  // the opening sentence brightens word by word
  const say = $('say'), ws = []; if (!calm) { const t = say.textContent.split(' '); say.textContent = ''; t.forEach((w, i) => { const s = document.createElement('span'); s.textContent = w; say.append(s, ' '); ws.push(s); }); }
  const caps = [...document.querySelectorAll('.cap li')], bar = document.querySelector('.bar b'), scene = $('scene');
  let cur = -2;
  function pose(p) {
    if (!c1) return; const g = p < .1 ? p / .1 * 3 : 3 + cl((p - .1) / .22) * 14, turn = sm((p - .36) / .18), hl = sm((p - .57) / .08) * (1 - sm((p - .78) / .05)), fl = sm((p - .80) / .15);
    const small = innerWidth < 761; c1.set({ grow: g, tilt: 4 + turn * 50 - fl * 10, spin: turn * -32 + hl * 6, zoom: small ? .92 - turn * .06 : .98 - turn * .13, hl, flip: fl * 180, x: small ? 0 : .10 * turn, y: small ? -.03 : 0 });
    const k = p < .1 ? 0 : p < .36 ? 1 : p < .56 ? 2 : p < .79 ? 3 : 4; if (k !== cur) { cur = k; caps.forEach((c, i) => { c.classList.toggle('on', i === k); c.classList.toggle('past', i < k); }); }
    cells.forEach(([i, r, e]) => { const w = r < Math.min(8, Math.floor(g + .3)); i.classList.toggle('w', !w); i.classList.toggle('g', w && hl > .4 && i.classList.contains('u') && line(r, e)); });
    bar.style.transform = `scaleX(${p})`;
  }
  function onScroll() {
    const h = innerHeight;
    if (ws.length) { const r = say.getBoundingClientRect(), p = cl((h * .86 - r.top) / (h * .5 + r.height * .55)) * (ws.length + 4); ws.forEach((w, i) => w.style.opacity = (.16 + .84 * cl((p - i) / 3)).toFixed(2)); }
    if (c0) { const y = Math.min(scrollY, h) / h; c0.set({ spin: -34 + y * 46, tilt: 54 - y * 22 }); }
    const r = scene.getBoundingClientRect(); if (r.top < h && r.bottom > 0) pose(cl(-r.top / (r.height - h)));
  }
  if (calm) { scene.classList.add('still'); c1 && c1.set({ grow: 99, tilt: 54, spin: -30, hl: 1, dim: .5 }); }
  else { let q = false; const f = () => { if (!q) { q = true; requestAnimationFrame(() => { q = false; onScroll(); }); } }; addEventListener('scroll', f, { passive: true }); addEventListener('resize', f); stop = () => { removeEventListener('scroll', f); removeEventListener('resize', f); }; pose(0); onScroll(); }

  // the cloth you can turn
  const cv = $('c2'), VW = { top: { tilt: 0, spin: 0, flip: 0 }, side: { tilt: 56, spin: -30, flip: 0 }, back: { tilt: 50, spin: -24, flip: 180 } }; let view = 'side', wk = 't22';
  const mark = v => document.querySelectorAll('.vb button').forEach(b => b.classList.toggle('on', b.dataset.v === v));
  const fit = v => { const wide = cv.clientWidth > cv.clientHeight * 1.25; return v === 'top' ? .86 : (W[wk].dbl ? .8 : 1) * (wide ? 1.02 : .84); };
  const go = (v, ms) => { view = v; mark(v); c2.to({ ...VW[v], zoom: fit(v), y: .1, sep: W[wk].dbl && v !== 'top' ? 1.3 : 0 }, calm ? 0 : ms); };
  if (c2) {
    c2.set({ ...VW.side, zoom: fit('side'), y: .1 }); $('note2').textContent = W.t22.n;
    document.querySelector('.vb').onclick = e => { const b = e.target.closest('button'); if (b) go(b.dataset.v, 1100); };
    $('pick').onclick = e => { const b = e.target.closest('button'); if (!b) return; wk = b.dataset.w; [...$('pick').children].forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); c2.stop(); c2.load(spec(wk)); paper($('pp2'), W[wk].rows, W[wk].rows[0].length > 6 || W[wk].rows.length > 6 ? 8 : W[wk].rows[0].length === 5 ? 10 : W[wk].rows[0].length === 6 ? 12 : 8); $('pp2').style.display = W[wk].dbl ? 'none' : ''; $('note2').textContent = W[wk].n; c2.set({ sep: 0, grow: calm ? 99 : 0 }); if (!calm) { c2.set({ ...VW[view] || {}, zoom: fit(view) }); c2.to({ grow: 18, sep: W[wk].dbl && view !== 'top' ? 1.3 : 0 }, 1500); } else go(view, 0); };
    let d = null; cv.onpointerdown = e => { c2.stop(); c2.set({ grow: 99 }); d = [e.clientX, e.clientY]; try { cv.setPointerCapture(e.pointerId); } catch (x) { } };
    cv.onpointermove = e => { if (!d) return; const dx = e.clientX - d[0], dy = e.clientY - d[1]; d = [e.clientX, e.clientY]; c2.set({ spin: c2.st.spin - dx * .45, tilt: Math.max(-10, Math.min(82, c2.st.tilt + (e.pointerType === 'touch' ? 0 : -dy * .35))) }); mark(''); view = ''; };
    cv.onpointerup = cv.onpointercancel = () => d = null;
  }
}
const r0 = render; render = function () { r0(); build(); }; build();
})();
