/* cloth.js: draws a woven cloth in 3D from its weave plan. No library. */
(function () {
  const VS = `attribute vec3 p;attribute vec3 n;attribute vec4 a;attribute vec3 c;attribute vec2 t;
uniform mat4 V;uniform mat3 N;uniform float grow,W,sep;varying vec3 vn,vc;varying vec2 vt;varying float vz,vh;
void main(){vec3 q=p;float s=1.;if(a.x>=0.){s=clamp((grow-a.x)*.9,0.,1.);s=1.-pow(1.-s,3.);float d=mod(a.x,2.)<1.?-1.:1.;q.x+=d*(1.-s)*W*1.6;q.z+=-a.y+a.y*s;}
q.z+=a.w*sep;vz=q.z-a.w*(1.05+sep);vn=N*n;vc=c;vt=t;vh=a.z;gl_Position=V*vec4(q,1.);}`;
  const FS = `precision mediump float;varying vec3 vn,vc;varying vec2 vt;varying float vz,vh;uniform float hl,side,dim;
void main(){vec3 n=normalize(vn);float tw=sin(vt.x*7.+vt.y*2.);n=normalize(n+.16*tw*vec3(.6,-.6,0.));
vec3 L=normalize(vec3(-.45,.75,.75));float d=max(dot(n,L),0.);float f=max(dot(n,normalize(vec3(.7,-.2,.5))),0.);
float ao=mix(.30,1.,smoothstep(-.62,.40,vz*side));vec3 c=vc*(1.+.07*tw);
vec3 gold=vec3(.93,.72,.30);c=mix(c,gold,hl*vh*.92);c*=mix(1.,mix(.42,1.,vh),hl*dim);
float sp=pow(max(dot(reflect(-L,n),vec3(0.,0.,1.)),0.),18.)*.16;
vec3 o=c*(.30+.86*d+.16*f)*ao+sp*ao;gl_FragColor=vec4(pow(o,vec3(.92)),1.);}`;
  const hex = h => [1, 3, 5].map(i => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 1.05));

  function build(spec) {
    const P = [], NN = [], A = [], C = [], T = [], I = [], SEG = 7, SID = 10, amp = spec.amp || .30, r0 = spec.r || .42;
    let maxPick = 0;
    (spec.layers || [spec]).forEach(L => {
      const rows = L.rows, np = L.picks || 16, ne = L.ends || 16, rp = rows.length, re = rows[0].length, lay = L.layer || 0, off = L.off || 0;
      const up = (i, j) => rows[((i % rp) + rp) % rp][((j % re) + re) % re] ? 1 : -1, zl = lay * 1.05;
      const rel = (() => { if (!L.relief) return () => 0; const fl = (i, j) => { const s = up(i, j); let k = 1; if (s > 0) { while (k < rp && up(i + k, j) === s) k++; let q = 1; while (q < rp && up(i - q, j) === s) { q++; k++; } } else { while (k < re && up(i, j + k) === s) k++; let q = 1; while (q < re && up(i, j - q) === s) { q++; k++; } } return Math.min(k, re); };
        const g = []; for (let i = 0; i < rp; i++) { g[i] = []; for (let j = 0; j < re; j++) { let s = 0, w = 0; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const k = 1 / (1 + a * a + b * b); s += k * fl(i + a, j + b); w += k; } g[i][j] = s / w; } }
        const all = g.flat(), m = all.reduce((x, y) => x + y) / all.length; return (i, j) => (g[((i % rp) + rp) % rp][((j % re) + re) % re] - m) * L.relief; })();
      const yarn = (isWarp, k, count, len, col) => {
        const base = P.length / 3, m = len * SEG, half = (len - 1) / 2, cross = k - (count - 1) / 2;
        for (let s = -1; s <= m + 1; s++) {
          const e = Math.max(0, Math.min(m, s)), pos = e / SEG - .5, i0 = Math.floor(pos), fr = pos - i0;
          const lv = q => isWarp ? up(q, k) * amp + rel(q, k) : -up(k, q) * amp + rel(k, q);
          const w = (1 - Math.cos(Math.PI * fr)) / 2, a0 = lv(i0), a1 = lv(i0 + 1); let z = a0 + (a1 - a0) * w;
          const dz = (a1 - a0) * Math.PI / 2 * Math.sin(Math.PI * fr), over = (isWarp ? 1 : 1) * Math.max(0, Math.min(a0, a1) / amp), rad = (s < 0 || s > m) ? 0.001 : r0 * (1 + .09 * over);
          const q = Math.round(pos), h = L.line ? (isWarp ? (up(q, k) > 0 && L.line(q, k) ? 1 : 0) : 0) : 0;
          const tl = Math.hypot(1, dz), ty = 1 / tl, tz = dz / tl;
          for (let v = 0; v <= SID; v++) {
            const th = v / SID * Math.PI * 2, cx = Math.cos(th), sy = Math.sin(th), fx = cx * rad, fz = sy * rad * .86;
            const al = pos - half, o = off;
            if (isWarp) { P.push(cross + fx + o, al - tz * fz + o, z + zl + ty * fz); NN.push(cx, -tz * sy, ty * sy); }
            else { P.push(al - tz * fz + o, cross + fx + o, z + zl + ty * fz); NN.push(-tz * sy, cx, ty * sy); }
            A.push(isWarp ? -1 : k, z, h, lay); C.push(...col); T.push(pos, th);
          }
        }
        const R = SID + 1; for (let s = 0; s < m + 2; s++) for (let v = 0; v < SID; v++) { const x = base + s * R + v; I.push(x, x + R, x + 1, x + 1, x + R, x + R + 1); }
      };
      for (let j = 0; j < ne; j++) yarn(true, j, ne, np, hex(L.warp || '#3a3fb5'));
      for (let i = 0; i < np; i++) yarn(false, i, np, ne, hex(L.weft || '#efe7d6'));
      maxPick = Math.max(maxPick, np);
    });
    const f = x => new Float32Array(x);
    return { P: f(P), N: f(NN), A: f(A), C: f(C), T: f(T), I: new Uint32Array(I), picks: maxPick };
  }

  window.Cloth = function (canvas, spec) {
    const gl = canvas.getContext('webgl', { antialias: true, alpha: true, preserveDrawingBuffer: false });
    if (!gl || !gl.getExtension('OES_element_index_uint')) return null;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    const U = {}; ['V', 'N', 'grow', 'W', 'sep', 'hl', 'side', 'dim'].forEach(k => U[k] = gl.getUniformLocation(pr, k));
    const B = {}; let count = 0, picks = 16, queued = false;
    const st = { tilt: 50, spin: -28, flip: 0, zoom: 1, grow: 99, hl: 0, dim: 1, sep: 0, x: 0, y: 0 };
    function load(sp) {
      const g = build(sp); picks = g.picks; count = g.I.length;
      [['p', 'P', 3], ['n', 'N', 3], ['a', 'A', 4], ['c', 'C', 3], ['t', 'T', 2]].forEach(([k, s, n]) => { B[k] = B[k] || gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, B[k]); gl.bufferData(gl.ARRAY_BUFFER, g[s], gl.STATIC_DRAW); const l = gl.getAttribLocation(pr, k); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 0, 0); });
      B.i = B.i || gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, B.i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, g.I, gl.STATIC_DRAW); draw();
    }
    function paint() {
      queued = false; const d = Math.min(devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * d), h = Math.round(canvas.clientHeight * d); if (!w || !h) return;
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h); gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(16640);
      const R = Math.PI / 180, cx = Math.cos(-st.tilt * R), sx = Math.sin(-st.tilt * R), cz = Math.cos(st.spin * R), sz = Math.sin(st.spin * R), cy = Math.cos(st.flip * R), sy = Math.sin(st.flip * R);
      const mul = (a, b) => { const o = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[r * 3 + c] = a[r * 3] * b[c] + a[r * 3 + 1] * b[3 + c] + a[r * 3 + 2] * b[6 + c]; return o; };
      const m = mul([1, 0, 0, 0, cx, -sx, 0, sx, cx], mul([cz, -sz, 0, sz, cz, 0, 0, 0, 1], [cy, 0, sy, 0, 1, 0, -sy, 0, cy]));
      const asp = w / h, f = 4.4, size = picks * .5 * 1.22, dist = f * size / Math.min(1, asp) / st.zoom, zn = dist * .3, zf = dist * 2.2, A = (zf + zn) / (zn - zf), Bz = 2 * zf * zn / (zn - zf);
      const fx = f / asp, V = []; for (let c = 0; c < 3; c++) V.push(fx * m[c], f * m[3 + c], A * m[6 + c], -m[6 + c]); V.push(fx * st.x * size, f * st.y * size, -A * dist + Bz, dist);
      gl.uniformMatrix4fv(U.V, false, V); gl.uniformMatrix3fv(U.N, false, [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]]);
      gl.uniform1f(U.grow, st.grow); gl.uniform1f(U.W, picks); gl.uniform1f(U.sep, st.sep); gl.uniform1f(U.hl, st.hl); gl.uniform1f(U.dim, st.dim); gl.uniform1f(U.side, m[8] >= 0 ? 1 : -1);
      gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, 0);
    }
    const draw = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
    let anim = 0; const EASE = t => 1 - Math.pow(1 - t, 4);
    const api = {
      st, load, draw, get picks() { return picks; }, set(o) { Object.assign(st, o); draw(); },
      to(o, ms) { const id = ++anim, from = {}; for (const k in o) from[k] = st[k]; if (!ms) { api.set(o); return; } const t0 = performance.now(); const step = t => { if (id !== anim) return; const k = Math.min(1, Math.max(0, (t - t0) / ms)), e = EASE(k); for (const q in o) st[q] = from[q] + (o[q] - from[q]) * e; draw(); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }, stop() { anim++; }
    };
    new ResizeObserver(draw).observe(canvas); canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); canvas.dispatchEvent(new Event('clothlost')); }); load(spec); return api;
  };
})();
