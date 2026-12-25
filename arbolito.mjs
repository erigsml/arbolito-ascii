#!/usr/bin/env node
// Arbolito 3D para la terminal, sin dependencias (Node 18+, terminal con color de 24 bits).
// Uso: ./arbolito.mjs [segundos]     (sin segundos: hasta q o Ctrl+C)
// Flechas o arrastrar: girar · espacio o clic: luces · q: salir
// Los comandos de la cinta son solo texto: no se ejecuta ninguno.

const out = process.stdout; let inp = process.stdin;
const limit = process.argv[2] === undefined ? Infinity : Number(process.argv[2]);
if (!(limit > 0)) { console.error('Uso: ./arbolito.mjs [segundos]'); process.exit(1); }
if (!out.isTTY) { console.error('Ejecútalo en una terminal.'); process.exit(1); }

const { sin, cos, exp, pow, max, min, floor, round, hypot, PI, abs, sqrt } = Math, TAU = PI * 2;
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * rnd();
const ease = x => { x = min(max(x, 0), 1); return x * x * (3 - 2 * x); };

/* ---------- el árbol ---------- */
const radius = y => 1.42 * pow(max(1 - (y - .3) / 3.05, 0), .92) + .03;
const PAL = [[1, .16, .12], [1, .68, .15], [.25, .55, 1], [.95, .3, .85], [.25, .95, .45]];
const ORN = [[.9, .08, .1], [.95, .65, .18], [.75, .8, .9], [.12, .4, .9]];
const bulbs = [], orbs = [];
for (let i = 0; i < 120; i++) {
  const u = i / 119, y = .38 + 2.7 * (1 - pow(1 - u, 1.45)), a = u * TAU * 7.5, r = radius(y) * 1.03 + .08;
  bulbs.push({ x: cos(a) * r, y: y - r * .13, z: sin(a) * r, c: PAL[i % 5], ph: rnd() });
}
for (let i = 0; i < 46; i++) {
  const y = .4 + 2.3 * pow((i + .5) / 46, 1.25), a = i * 2.39996, r = radius(y) + .06;
  orbs.push({ x: cos(a) * r, y: y - r * .2, z: sin(a) * r, c: ORN[i % 4], r: rr(.07, .1) });
}
const ST = 11, raw = [];                    // x y z  x y z  r g b  foco fuerza
function strand(a, b, c, lit = 0, k = 0) { raw.push(...a, ...b, ...c, lit, k); }
for (let t = 0; t < 12; t++) {
  const y0 = .42 + 2.86 * pow(t / 11, .93), R0 = radius(y0), nb = round(9 + 19 * R0);
  for (let j = 0; j < nb; j++) {
    const a = (j + rr(-.3, .3)) / nb * TAU + t * 1.7, R = R0 * rr(.86, 1.08), yb = y0 + rr(-.05, .05);
    const at = s => { const w = a + (s - .5) * .12;
      return [cos(w) * R * s, yb + .1 * (1 - s) - .36 * R * pow(s, 1.6) + .06 * R * s ** 6, sin(w) * R * s]; };
    for (let i = round(24 + 75 * R); i--;) {
      const s = pow(rnd(), .6), p = at(s), q = at(min(s + .06, 1.06)), side = rr(-1, 1), len = rr(.09, .18) * (.6 + .4 * R0);
      const d = [q[0] - p[0] - sin(a) * side * .1, q[1] - p[1] + rr(-.075, .03), q[2] - p[2] + cos(a) * side * .1], m = hypot(...d) || 1;
      const e = p.map((v, x) => v + d[x] / m * len), g = .1 + .75 * s ** 3 * rr(.55, 1.2);
      let best = 9, n = 0;
      bulbs.forEach((b, x) => { const D = (b.x - e[0]) ** 2 + (b.y - e[1]) ** 2 + (b.z - e[2]) ** 2; if (D < best) { best = D; n = x; } });
      strand(p, e, s > .55 && rnd() < .05 ? [.6, .72, .82] : [g * .16, g * .95, g * .36], n, exp(-best * 40) * .7);
    }
  }
}
for (let i = 0; i < 500; i++) {
  const a = rnd() * TAU, y = rr(0, .5), r = .14, g = rr(.6, 1);
  strand([cos(a) * r, y, sin(a) * r], [cos(a) * r, y + .1, sin(a) * r], [.42 * g, .25 * g, .12 * g]);
}
const S = new Float32Array(raw);

const tris = [];                            // regalos y estrella
const tri = (a, b, c, k, star = 0) => tris.push({ v: [a, b, c], k, star });
for (let i = 0; i < 10; i++) {
  const pt = n => { const a = n * PI / 5 + PI / 2, r = n % 2 ? .13 : .34; return [cos(a) * r, sin(a) * r, 0]; };
  for (const z of [.07, -.07]) tri([0, 0, z], pt(i), pt(i + 1), i % 2 ? [1, .74, .25] : [1, .93, .55], 1);
}
function box(x, z, w, h, d, rot, col) {
  const c = cos(rot), s = sin(rot), v = (a, b, e) => [x + (a * w * c - e * d * s) / 2, b * h, z + (a * w * s + e * d * c) / 2];
  const face = (p, q, r, t, k) => { const m = col.map(n => n * k); tri(p, q, r, m); tri(p, r, t, m); };
  face(v(-1,0,1), v(1,0,1), v(1,1,1), v(-1,1,1), .85); face(v(-1,0,-1), v(1,0,-1), v(1,1,-1), v(-1,1,-1), .6);
  face(v(1,0,-1), v(1,0,1), v(1,1,1), v(1,1,-1), .7); face(v(-1,0,-1), v(-1,0,1), v(-1,1,1), v(-1,1,-1), .75);
  face(v(-1,1,-1), v(1,1,-1), v(1,1,1), v(-1,1,1), 1.1);
}
[[.8, .95, .46, .32, .42, .3, [.8, .1, .13], [1, .8, .35]], [-.75, 1.05, .4, .42, .4, -.4, [.14, .35, .85], [.85, .9, 1]],
 [.05, 1.35, .52, .25, .36, .1, [.1, .6, .3], [1, .3, .25]], [-1.2, -.5, .42, .32, .42, .8, [.85, .55, .12], [.8, .1, .12]],
 [1.1, -.8, .44, .38, .4, -.6, [.65, .25, .7], [1, .85, .5]], [-.1, -1.35, .48, .28, .38, .2, [.8, .1, .13], [.9, .9, 1]]]
.forEach(([x, z, w, h, d, r, c, k]) => { box(x, z, w, h, d, r, c); box(x, z, w * .22, h * 1.03, d * 1.03, r, k); });
const flakes = Array.from({ length: 700 }, () => [rnd(), rnd(), rnd(), rnd()]);

/* ---------- cinta de comandos ---------- */
const CMDS = 'sudo apt install navidad  *  git commit -m "noel"  *  chmod +x regalos  *  ssh polo@norte  *  ' +
             'tar -czvf trineo.tar.gz renos/  *  systemctl start villancicos  *  grep -ri alegria /casa  *  ';
const TURNS = 4.2, ribY = u => 2.75 - 2.2 * u, ribR = u => radius(ribY(u)) + .1;
const ARC = [0]; for (let i = 0; i < 400; i++) ARC.push(ARC[i] + ribR(i / 400) * TAU * TURNS / 400);
const FLAT = .4;                            // menos pendiente: cada vuelta ocupa menos filas

/* ---------- pantalla: 2x4 muestras cuadradas por celda ---------- */
let rays, W, H, iw, ih, col, dep, dir, glow, back, prev, eyeZ, tc, ts, F;
const eyeY = 2.3;
function resize() {
  W = out.columns || 80; H = out.rows || 24; iw = W * 2; ih = H * 4;
  col = new Float32Array(iw * ih * 3); dep = new Float32Array(iw * ih); dir = new Float32Array(iw * ih * 2);
  glow = new Float32Array(W * H * 3); back = new Float32Array(W * H * 4); prev = new Float64Array(W * H).fill(-1); rays = new Float32Array(W * H * 3);
  const ty = .335, asp = iw / ih;
  eyeZ = max(7.1, 1.95 / (ty * asp)); const tl = Math.atan2(.72, eyeZ); tc = cos(tl); ts = sin(tl); F = ih / 2 / ty;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) landscape(x, y);
}
let px, py, pw;
function proj(x, y, z) { y -= eyeY; z -= eyeZ; const v = tc * y - ts * z; pw = -(ts * y + tc * z); px = iw / 2 + x / pw * F; py = ih / 2 - v / pw * F; }

/* ---------- fondo ---------- */
const h1 = (x, y) => { const n = sin(x * 127.1 + y * 311.7) * 43758.5453; return n - floor(n); };
const ns = (x, y) => { const i = floor(x), j = floor(y); let f = x - i, g = y - j; f *= f * (3 - 2 * f); g *= g * (3 - 2 * g);
  const a = h1(i, j), b = h1(i, j + 1); return (a + (h1(i + 1, j) - a) * f) * (1 - g) + (b + (h1(i + 1, j + 1) - b) * f) * g; };
const fbm = (x, y) => ns(x, y) * .55 + ns(x * 2.1 + 7, y * 2.1 + 7) * .3 + ns(x * 4.3 + 3, y * 4.3 + 3) * .15;
const pines = (x, n, h) => { const i = floor(x * n), f = abs(x * n - i - .5) * 2; return h * (.45 + .55 * h1(i, n)) * (1 - f); };
function ray(x, y) { const u = (x * 2 + 1 - iw / 2) / F, v = (ih / 2 - y * 4 - 2) / F; const Y = tc * v - ts, Z = -ts * v - tc; return [u / -Z, Y / -Z, u, Y, Z]; }
function landscape(x, y) {                  // guarda color y tipo: 1 cielo, 0 fijo, 2 suelo
  const [az, el, dx, dy, dz] = ray(x, y), o = (y * W + x) * 4; rays.set([az, el, h1(x, y * 3.7)], o / 4 * 3); let c, k = 0;
  if (el > 0) {
    const m = .015 + .1 * fbm(az * 2.2 + 3, 1);
    if (el < pines(az, 10, .055)) c = [.01, .04, .045];
    else if (el < pines(az + .31, 15, .085)) c = [.02, .07, .08];
    else if (el < m) { const s = max(0, 1 - (m - el) / .02); c = [.05 + .13 * s, .085 + .16 * s, .14 + .2 * s]; }
    else { const s = ease(el / .3); c = [.035 - .025 * s, .07 - .05 * s, .15 - .09 * s]; k = 1; }
  } else {
    const t = -eyeY / dy, X = dx * t, Z = eyeZ + dz * t, r = hypot(X, Z), n = fbm(X * 1.6 + 50, Z * 1.6 + 50), f = exp(-max(r - 4, 0) * .09);
    c = [.09 + .11 * n, .13 + .14 * n, .21 + .17 * n].map((v, i) => (v * f + [.045, .08, .125][i] * (1 - f)) * (1 - .6 * exp(-r * r * .9)));
    back[o + 3] = 2 + exp(-r * r * .055) * .9; back.set(c, o); return;
  }
  back.set(c, o); back[o + 3] = k;
}

/* ---------- dibujo ---------- */
const TONE = new Uint8Array(1025); for (let i = 0; i < 1025; i++) TONE[i] = min(31, round((1 - exp(-i / 256 * 1.9)) * 32));
const q = v => TONE[v >= 4 ? 1024 : (v * 256) | 0];
const rgb = n => `${(n >> 10) * 8};${(n >> 5 & 31) * 8};${(n & 31) * 8}`;
function dot(x, y, z, r, g, b) {
  x |= 0; y |= 0; if (x < 0 || y < 0 || x >= iw || y >= ih) return false;
  const i = y * iw + x; if (dep[i] <= z) return false;
  dep[i] = z; col[i * 3] = r; col[i * 3 + 1] = g; col[i * 3 + 2] = b; dir[i * 2] = dir[i * 2 + 1] = 0; return true;
}
function halo(x, y, c, k, rad) {
  const cx = x / 2, cy = y / 4, R = Math.ceil(rad * 2);
  for (let j = max(0, floor(cy - R / 2)); j <= min(H - 1, cy + R / 2); j++) for (let i = max(0, floor(cx - R)); i <= min(W - 1, cx + R); i++) {
    const d = (i + .5 - cx) ** 2 + 4 * (j + .5 - cy) ** 2, g = k * exp(-d / (rad * rad)), o = (j * W + i) * 3;
    glow[o] += c[0] * g; glow[o + 1] += c[1] * g; glow[o + 2] += c[2] * g;
  }
}
let mode = 0, rot = 0, vel = 0, wind = 0;
const LOOK = " .,:;+*ox%#@", STROKE = '-//||\\\\-';
function render(t) {
  const A = rot + t * .22, ca = cos(A), sa = sin(A), grow = ease(t / 4) * 3.5, on = ease((t - 3.2) / 2.6) * 3.6;
  const sway = sin(t * .9) * .6 + wind * 5, unit = ih / 200;
  dep.fill(1e9); glow.fill(0); dir.fill(0);
  let X, Y, Z;
  const place = (x, y, z) => { const k = y * y * .012; X = ca * x - sa * z + k * sway; Y = y; Z = sa * x + ca * z + k * cos(t * .7) * .5; };
  const lit = bulbs.map(b => b.y > on ? 0 : mode == 1 ? .12 + 1.1 * pow(.5 + .5 * sin(b.y * 5 - t * 4), 4)
    : mode == 2 ? .85 + .15 * sin(t * 1.3 + b.ph * 6) : .22 + .9 * pow(.5 + .5 * sin(t * 1.7 + b.ph * TAU), 2));

  for (let i = 0; i < S.length; i += ST) {
    if (S[i + 1] > grow) continue;
    place(S[i], S[i + 1], S[i + 2]); proj(X, Y, Z); const x0 = px, y0 = py, z0 = pw;
    const fl = sin(t * 2.3 + S[i] * 4 + S[i + 1] * 3 + S[i + 2] * 5) * .012 + wind * .05;
    place(S[i + 3] + fl, S[i + 4] + fl * .4, S[i + 5] + fl); proj(X, Y, Z);
    const dx = px - x0, dy = y0 - py, L = dx * dx + dy * dy + 1e-6, n = max(1, Math.ceil(max(abs(dx), abs(dy))));
    const fog = min(1.2, max(.3, 1.25 - (pw - eyeZ + 1.1) * .3)), k = lit[S[i + 9]] * S[i + 10], b = bulbs[S[i + 9]].c;
    const r = S[i + 6] * fog + b[0] * k, g = S[i + 7] * fog + b[1] * k, bl = S[i + 8] * fog + b[2] * k;
    const ux = (dx * dx - dy * dy) / L, uy = 2 * dx * dy / L;
    for (let s = 0; s <= n; s++) {
      const f = s / n, qx = x0 + dx * f, qy = y0 - dy * f, q = .5 + .5 * f;
      if (dot(qx, qy, z0 + (pw - z0) * f, r * q, g * q, bl * q)) { const o = ((qy | 0) * iw + (qx | 0)) * 2; dir[o] = ux; dir[o + 1] = uy; }
    }
  }

  const star = ease((t - 5) / 1.2), sc = ease((t - 3.4) / .6), sw = .7 * sin(t * .8), cs = cos(sw), ss = sin(sw);
  for (const T of tris) {
    if (T.star && !sc) continue;
    const p = T.v.map(([x, y, z]) => {
      if (T.star) { const a = cs * x - ss * z; z = (ss * x + cs * z) * sc; x = a * sc; y = 3.47 + y * sc; const k = y * y * .012; X = x + k * sway; Y = y; Z = z; }
      else place(x, y, z);
      proj(X, Y, Z); return [px, py, pw];
    });
    const [a, b, c] = p, D = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); if (abs(D) < 1e-4) continue;
    const k = T.star ? .5 + .7 * star * (.85 + .15 * sin(t * 3)) : 1;
    for (let y = max(0, floor(min(a[1], b[1], c[1]))); y <= min(ih - 1, max(a[1], b[1], c[1])); y++)
      for (let x = max(0, floor(min(a[0], b[0], c[0]))); x <= min(iw - 1, max(a[0], b[0], c[0])); x++) {
        const u = ((b[1] - c[1]) * (x + .5 - c[0]) + (c[0] - b[0]) * (y + .5 - c[1])) / D, v = ((c[1] - a[1]) * (x + .5 - c[0]) + (a[0] - c[0]) * (y + .5 - c[1])) / D;
        if (u >= 0 && v >= 0 && u + v <= 1) dot(x, y, u * a[2] + v * b[2] + (1 - u - v) * c[2], T.k[0] * k, T.k[1] * k, T.k[2] * k);
      }
  }
  if (star) { place(0, 3.47, 0); proj(X, Y, Z); halo(px, py, [1, .62, .18], .34 * star * (.85 + .15 * sin(t * 3)), 7 * unit); }

  const ball = (o, r, f) => {
    if (o.y > grow) return false; place(o.x, o.y, o.z); proj(X, Y, Z);
    const cx = px, cy = py, w = pw, R = max(r * F / w, .8); let seen = false;
    for (let y = floor(cy - R); y <= cy + R; y++) for (let x = floor(cx - R); x <= cx + R; x++) {
      const a = (x + .5 - cx) / R, b = (cy - y - .5) / R, d = a * a + b * b; if (d > 1.1) continue;
      const c = f(a, b, sqrt(max(0, 1 - d))); if (dot(x, y, w, c[0], c[1], c[2])) seen = true;
    }
    px = cx; py = cy; return seen;
  };
  for (const o of orbs) ball(o, o.r, (a, b, z) => { const l = max(0, -.48 * a + .67 * b + .57 * z), h = pow(l, 14) * .9; return o.c.map(v => v * (.3 + .9 * l) + h); });
  bulbs.forEach((o, i) => { const k = min(1, lit[i]), c = o.c.map(v => v * .35 * (1 - k) + (v * .75 + .3) * 1.15 * k);
    if (ball(o, .035, () => c) && lit[i] > .1) halo(px, py, o.c, lit[i] * .26, 2.4 * unit); });

  const nf = min(flakes.length, W * H * .08);
  for (let i = 0; i < nf; i++) {
    const f = flakes[i];
    const y = 6 - (f[1] * 6 + t * (.25 + f[3] * .35)) % 6;
    proj(f[0] * 14 - 7 + sin(t * .8 + f[3] * 30) * .25 + wind * (6 - y) * .6, y, f[2] * 9 - 4.5);
    const a = min(1, max(.3, 1.6 - pw * .11)); dot(px, py, pw, .8 * a, .9 * a, a); if (pw < 5.5) dot(px + 1, py, pw, .8 * a, .9 * a, a);
  }

  /* cinta: el texto avanza una letra por columna, así siempre se puede leer */
  const text = new Map(), base = A / TAU - floor(A / TAU);
  for (let k = -1; k <= TURNS + 1; k++) {
    const u0 = (base + k) / TURNS, uc = min(max(u0, 0), 1), r0 = ribR(uc);
    proj(0, ribY(uc), r0); const cell = 2 * pw / F, at = uc * 400, s0 = (ARC[floor(at)] + (at % 1) * ((ARC[floor(at) + 1] ?? ARC[400]) - ARC[floor(at)])) / cell;
    const half = floor(r0 * .93 / cell);
    for (let c = -half; c <= half; c++) {
      const ph = Math.asin(min(1, abs(c * cell / r0))) * Math.sign(c), u = u0 + ph * FLAT / (TAU * TURNS); if (u < 0 || u > 1) continue;
      const y = ribY(u), r = ribR(u); if (on / 3.6 < 1 - y / 3.4) continue;
      const k2 = y * y * .012 * sway; proj(r * sin(ph) + k2, y - r * .15, r * cos(ph));
      const cx = round(W / 2 + c + k2 / cell), cy = floor(py / 4);
      const ch = CMDS[((floor(s0 + 1e3 * CMDS.length) + c) % CMDS.length + CMDS.length) % CMDS.length];
      if (cx >= 0 && cx < W && cy >= 0 && cy < H) text.set(cy * W + cx, [ch, .6 + .4 * cos(ph)]);
    }
  }

  /* cada celda elige carácter y color; solo se envían las que cambiaron */
  let s = '\x1b[?2026h', cur = -2, lastF = -1, lastB = -1;
  
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, B = i * 4, kind = back[B + 3]; let r = back[B], g = back[B + 1], b = back[B + 2];
    if (kind == 1) {
      const az = rays[i * 3], el = rays[i * 3 + 1];
      if (rays[i * 3 + 2] > .985) { const v = .2 + .6 * pow(.5 + .5 * sin(t * 1.5 + x * y), 2); r += v * .8; g += v * .9; b += v; }
      for (let k = 0; k < 2; k++) {
        const d = el - (.09 + k * .06 + .045 * sin(az * 2.6 + t * .13 + k * 2) + .1 * (fbm(az * 2 + k * 5 + 40, t * .07) - .5)); if (d < 0) continue;
        const v = min(1, d / .02) * exp(-d * (9 - k * 2)) * (.35 + .9 * fbm(az * 13 + t * .16 + k * 9 + 60, t * .12)) * (.62 - k * .2), m = min(1, d / .2);
        r += (.06 + .36 * m) * v; g += (.75 - .55 * m) * v; b += (.42 + .33 * m) * v;
      }
    } else if (kind >= 2) { const w = (kind - 2) * on / 3.6 * .3; r += .95 * w; g += .55 * w; b += .33 * w; }
    const r0 = r, g0 = g, b0 = b; let n = 0, R = 0, G = 0, U = 0, dx = 0, dy = 0, pk = 0, pr = 0, pg = 0, pb = 0;
    for (let v = 0; v < 4; v++) for (let h = 0; h < 2; h++) {
      const o = (y * 4 + v) * iw + x * 2 + h; if (dep[o] > 1e8) continue; n++;
      const c0 = col[o * 3], c1 = col[o * 3 + 1], c2 = col[o * 3 + 2], l = max(c0, c1, c2);
      R += c0; G += c1; U += c2; dx += dir[o * 2]; dy += dir[o * 2 + 1]; if (l > pk) { pk = l; pr = c0; pg = c1; pb = c2; }
    }
    if (n) { const f = n / 8; r = r0 * (1 - f) + R / 8; g = g0 * (1 - f) + G / 8; b = b0 * (1 - f) + U / 8;
      const m = .4; r += (pr - r) * m; g += (pg - g) * m; b += (pb - b) * m; }
    const l = max(r, g, b, .001), gr = glow[i * 3], gg = glow[i * 3 + 1], gb = glow[i * 3 + 2], strong = hypot(dx, dy) / (n || 1);
    const k = min(sqrt(l) * 1.3, 1.25) / l * (n || kind == 1 ? 1 : .72);
    let ch;                                   // código del carácter
    if (n > 1 && strong > .2) ch = l < .06 ? 46 : STROKE.charCodeAt(floor(Math.atan2(dy, dx) / TAU * 8 + 8.5) & 7);
    else { const v = pow(l, .75) * (n || kind == 1 ? 12.5 : 8.5) + (rays[i * 3 + 2] - .5) * 1.4 * (1 - min(l, 1)); ch = LOOK.charCodeAt(v < 0 ? 0 : v > 11 ? 11 : v | 0); }
    let fg = q(r * k + gr * .5) << 10 | q(g * k + gg * .5) << 5 | q(b * k + gb * .5);
    let bg = q(r * .16 + gr * .4) << 10 | q(g * .16 + gg * .4) << 5 | q(b * .16 + gb * .4);
    const T = text.get(i);
    if (T) { ch = T[0].charCodeAt(0); fg = floor(31 * T[1]) << 10 | floor(26 * T[1]) << 5 | floor(13 * T[1]); bg = 2 << 10 | 1 << 5; }
    if (ch == 32) fg = 0;
    const id = ch * 1073741824 + fg * 32768 + bg; if (prev[i] === id) continue; prev[i] = id;
    if (cur != i || x == 0) s += `\x1b[${y + 1};${x + 1}H`;
    if (bg != lastB) { s += `\x1b[48;2;${rgb(bg)}m`; lastB = bg; }
    if (fg != lastF && ch != 32) { s += `\x1b[38;2;${rgb(fg)}m`; lastF = fg; }
    s += String.fromCharCode(ch); cur = i + 1;
  }
  return s + '\x1b[0m\x1b[?2026l';
}

/* ---------- teclado, ratón y salida ---------- */
let closed = false;
function quit(code = 0) {
  if (closed) return; closed = true;
  if (inp.isTTY) inp.setRawMode(false);
  out.write('\x1b[?2026l\x1b[0m\x1b[?1002l\x1b[?1006l\x1b[?7h\x1b[?25h\x1b[?1049l', () => process.exit(code));
}
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => quit());
process.on('uncaughtException', e => { quit(1); console.error(e); });
let dragX = null, moved = 0;
function listen() {
  if (!inp.isTTY || closed) return;
  inp.setRawMode(true); inp.resume();
  inp.on('data', d => {
    d = d.toString();
    d = d.replace(/\x1b\[<(\d+);(\d+);\d+([Mm])/g, (_, b, x, e) => {
      b = +b; x = +x;
      if (e == 'm') { if (dragX !== null && moved < 1) mode = (mode + 1) % 3; dragX = null; }
      else if (b == 0) { dragX = x; moved = 0; }
      else if (b == 32 && dragX !== null) { const m = x - dragX; moved += abs(m); dragX = x; rot -= m * .035; vel = -m * .02; wind += m * .01; }
      return '';
    });
    if (/[qQ\x03]/.test(d) || d == '\x1b') return quit();
    if (d.includes(' ')) mode = (mode + 1) % 3;
    if (d.includes('\x1b[C')) { vel -= .05; wind += .08; }
    if (d.includes('\x1b[D')) { vel += .05; wind -= .08; }
  });
}
if (inp.isTTY) listen();
else Promise.all([import('node:fs'), import('node:tty')])      // con "curl ... | node" el teclado se lee de /dev/tty
  .then(([fs, tty]) => { inp = new tty.ReadStream(fs.openSync('/dev/tty', 'r')); listen(); }).catch(() => {});
out.write('\x1b[?1049h\x1b[?25l\x1b[?7l\x1b[?1002h\x1b[?1006h\x1b[2J');
resize(); out.on('resize', () => { resize(); out.write('\x1b[0m\x1b[2J'); });

const t0 = performance.now(); let last = t0;
function tick() {
  if (closed) return;
  const now = performance.now(), dt = min((now - last) / 1000, .1); last = now;
  if ((now - t0) / 1000 >= limit) return quit();
  rot += vel; vel *= exp(-dt * 3); wind = max(-.4, min(.4, wind * exp(-dt * 1.8)));
  const next = () => setTimeout(tick, max(1, 33 - (performance.now() - now)));
  out.write(render((now - t0) / 1000)) ? next() : out.once('drain', next);   // espera si la terminal va lenta
}
tick();
