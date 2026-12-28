import { $, col, live, seed, still, isStill, onStill } from './site.js';

/* five hundred seeds pour into the page, one for each of the first 500 students */
{ const cv = $('#pile'), x = cv.getContext('2d'), N = 500, C = ['plum', 'sun', 'blue', 'leaf', 'cream', 'clay', 'deep'];
  let W = 0, H = 0, P = 0, r = 0, B = [], calm = 0, out = 0;
  const size = () => { const d = Math.min(devicePixelRatio, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); };
  const init = () => { size();
    // the landed pile stops just under the words, whatever the screen
    P = W < 821 ? parseFloat(getComputedStyle($('.i-hero')).paddingBottom) - 44 : Math.max(H * 0.3, Math.min(H * 0.5, H - $('.i-stat').offsetTop - $('.i-stat').offsetHeight - 80));
    r = Math.sqrt(W * P * (W < 560 ? 1.2 : W < 821 ? 1.02 : 0.88) / (N * Math.PI)); out = 0; calm = 0;
    B = Array.from({ length: N }, (_, i) => ({ x: W * (0.62 + Math.random() * 0.3), y: -r * 2, vx: -140 - Math.random() * 260, vy: 200, c: C[(i * 5) % 7], s: 0.86 + ((i * 37) % 10) / 34 })); };
  const phys = (dt, n) => {
    for (let i = 0; i < n; i++) { const b = B[i]; b.vy += 1700 * dt; b.vx *= 0.996; b.x += b.vx * dt; b.y += b.vy * dt; }
    const g = r * 2.4, cols = Math.ceil(W / g) + 2;
    for (let k = 0; k < 4; k++) {
      const grid = new Map(); for (let i = 0; i < n; i++) { const b = B[i], key = Math.floor(b.y / g) * cols + Math.floor(b.x / g); let c = grid.get(key); if (!c) grid.set(key, c = []); c.push(b); b.k = key; }
      for (let i = 0; i < n; i++) { const a = B[i]; for (const o of [0, 1, cols - 1, cols, cols + 1]) { const c = grid.get(a.k + o); if (c) for (const b of c) { if (a === b || (o === 0 && a.x > b.x)) continue; const dx = b.x - a.x, dy = b.y - a.y, m = r * (a.s + b.s), q = dx * dx + dy * dy; if (q >= m * m) continue; const d = Math.sqrt(q) || 0.01, nx = dx / d, ny = dy / d, h = (m - d) / 2; a.x -= nx * h; a.y -= ny * h; b.x += nx * h; b.y += ny * h; const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { const j = v * 0.55; a.vx += nx * j; a.vy += ny * j; b.vx -= nx * j; b.vy -= ny * j; } } } }
      for (let i = 0; i < n; i++) { const b = B[i], q = r * b.s; if (b.y > H - q) { b.y = H - q; b.vy *= -0.2; b.vx *= 0.92; } if (b.x < q) { b.x = q; b.vx *= -0.4; } if (b.x > W - q) { b.x = W - q; b.vx *= -0.4; } }
    }
  };
  const draw = () => { x.clearRect(0, 0, W, H); for (let i = 0; i < out; i++) { const b = B[i], q = r * b.s; x.drawImage(seed(b.c), b.x - q, b.y - q, q * 2, q * 2); } };
  const settle = () => { init(); out = N; B.forEach((b, i) => { b.x = Math.random() * W; b.y = H - Math.random() * P * 1.3; b.vx = b.vy = 0; }); for (let i = 0; i < 110; i++) phys(1 / 90, N); draw(); };
  init(); if (still) settle(); let w0 = W;
  new ResizeObserver(() => { if (Math.abs(cv.clientWidth - w0) > 2) { settle(); w0 = W; } else if (Math.abs(cv.clientHeight - H) > 2) { const h = H; size(); for (const b of B) b.y += H - h; calm = 0; draw(); } }).observe(cv);
  onStill.push(() => { if (isStill()) settle(); });
  live(cv, (dt) => { if (out < N) out = Math.min(N, out + Math.max(1, Math.round(dt * 170))); else { let e = 0; for (const b of B) e += Math.abs(b.vx) + Math.abs(b.vy); calm = e / N < 26 ? calm + dt : 0; } if (calm > 0.8) return; phys(dt / 2, out); phys(dt / 2, out); draw(); });
  let px = 0, py = 0; $('.i-hero').addEventListener('pointermove', (e) => { const k = cv.getBoundingClientRect(), mx = e.clientX - k.left, my = e.clientY - k.top, dx = mx - px, dy = my - py; px = mx; py = my; if (still || Math.hypot(dx, dy) > 90) return; let hit = false; for (const b of B) if (Math.hypot(b.x - mx, b.y - my) < r * 4) { b.vx += dx * 11; b.vy += dy * 11; hit = true; } if (hit) calm = 0; });
}

/* one dot for every application, coloured for everyone admitted */
{ const cv = $('#dots'), x = cv.getContext('2d'), N = 2825, LIT = 507; let u = still ? 1 : 0, W = 0, step = 0, cols = 0;
  const size = () => { W = cv.clientWidth; const d = Math.min(devicePixelRatio, 2); step = W < 821 ? W / 48 : W / 113; cols = Math.round(W / step); const h = Math.ceil(N / cols) * step; cv.style.height = h + 'px'; cv.width = W * d; cv.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); draw(); };
  const draw = () => { x.clearRect(0, 0, W, cv.height); const rows = Math.ceil(N / cols); for (let i = 0; i < N; i++) { const c = W < 821 ? i % cols : Math.floor(i / rows), r = W < 821 ? Math.floor(i / cols) : i % rows, on = i < LIT, t = Math.min(1, Math.max(0, u * 2.2 - i / LIT)); x.fillStyle = on && t > 0 ? col('plum') : '#A98BE0'; x.beginPath(); x.arc((c + 0.5) * step, (r + 0.5) * step, step * (on ? 0.27 + 0.13 * t + Math.sin(t * Math.PI) * 0.2 : 0.27), 0, 7); x.fill(); } };
  size(); new ResizeObserver(() => { if (cv.clientWidth !== W) size(); }).observe(cv);
  live(cv, (dt) => { if (u < 1) { u = Math.min(1, u + dt / 1.8); draw(); } }); onStill.push(() => { if (isStill()) { u = 1; draw(); } });
}
