import { $, $$, col, live, seed, bowl, fit, rep, still, isStill, onStill } from './site.js';
import { PICTURES } from './pictures.js';
import { drawBridge } from './bridge-picture.js';
import { makeTown } from './town.js';

makeTown($('#street'), $('#mini-town'), { live, onStill, isStill, col });

drawBridge($('#bridge'));

/* six modules: the same seeds, six pictures */
{ const pi = Math.PI, T = PICTURES, cv = $('#morph'), x = cv.getContext('2d'), li = $$('.module-list li'), C = ['cream', 'cream', 'sun', 'cream', 'leaf', 'cream', 'pink'];
  let s = fit(cv, x), cur = -1; const B = T[0].map((p, i) => ({ x: p[0], y: p[1], c: C[i % 7], sx: 0, sy: 0, ex: 0, ey: 0, t: 1, d: 0 }));
  const draw = () => { bowl(x, s, col('deep')); const r = s * 0.0215; for (const b of B) { const l = 1 + Math.sin(Math.min(1, Math.max(0, b.t)) * pi) * 0.55, X = s / 2 + b.x * s * 0.54, Y = s / 2 + b.y * s * 0.54; x.fillStyle = '#0004'; x.beginPath(); x.ellipse(X + r * 0.3 * l * l, Y + r * (0.5 + (l - 1) * 5), r, r * 0.9, 0, 0, 7); x.fill(); x.drawImage(seed(b.c), X - r * l, Y - r * l, 2 * r * l, 2 * r * l); } };
  const set = (k) => { if (k === cur) return; cur = k; li.forEach((l, i) => { l.classList.toggle('on', i === k); $('button', l).setAttribute('aria-pressed', i === k); });
    const free = [...T[k].keys()].sort((a, b) => T[k][a][0] - T[k][b][0]), seeds = [...B].sort((a, b) => a.x - b.x);
    seeds.forEach((b, i) => { const p = T[k][free[i]]; b.sx = b.x; b.sy = b.y; b.ex = p[0]; b.ey = p[1]; b.t = still ? 1 : 0; b.d = (b.x + 0.7) * 0.32 + Math.random() * 0.12; if (still) { b.x = p[0]; b.y = p[1]; } }); if (still) draw(); };
  set(0); B.forEach((b) => { b.x = b.ex; b.y = b.ey; b.t = 1; }); draw();
  new ResizeObserver(() => { s = fit(cv, x); draw(); }).observe(cv);
  live(cv, (dt) => { let mv = false; for (const b of B) { if (b.d > 0) { b.d -= dt; mv = true; continue; } if (b.t < 1) { mv = true; b.t = Math.min(1, b.t + dt / 0.62); const u = b.t < 0.5 ? 4 * b.t ** 3 : 1 - ((-2 * b.t + 2) ** 3) / 2; b.x = b.sx + (b.ex - b.sx) * u; b.y = b.sy + (b.ey - b.sy) * u - Math.sin(b.t * pi) * 0.1; } } if (mv) draw(); });
  const M = $('#modules'), prog = () => { if (still) return; const b = M.getBoundingClientRect(), t = -b.top / (b.height - innerHeight); set(Math.max(0, Math.min(5, Math.floor(t * 6)))); };
  addEventListener('scroll', prog, { passive: true });
  li.forEach((l, i) => { $('button', l).onclick = () => { if (still) return set(i); const b = M.getBoundingClientRect(); scrollTo({ top: scrollY + b.top + (b.height - innerHeight) * (i + 0.5) / 6, behavior: 'smooth' }); }; });
}

/* CYTRAC: a turn of the real game */
{ const tr = $('#track'), card = $('#card'), bars = { 4: '#1FA24A', 7: '#FFC42E', 12: '#1FA24A', 14: '#FFC42E', 16: '#D8232C' };
  tr.innerHTML = rep(18, (i) => `<div class="cell" style="--b:${bars[i + 1] || '#EAF7F0'}"><b>${i + 1}</b></div>`) + `<span class="token"><svg viewBox="0 0 100 100"><circle cx="50" cy="53" r="47" fill="#9FB3AA"/><circle cx="50" cy="49" r="47" fill="#fff"/><g fill="#F5B32B">${rep(8, (i) => `<rect x="38" y="13" width="10" height="46" rx="2" transform="rotate(${i * 45} 43 36)"/>`)}<circle cx="43" cy="36" r="17"/><path d="M42 66V58a15 15 0 0 1 30 0V66Z" fill="#E39A12"/><circle cx="57" cy="39" r="8.5" fill="#E39A12"/></g><circle cx="43" cy="36" r="6.5" fill="#fff"/><path d="M58 60L74 44" stroke="#6E8599" stroke-width="6" stroke-linecap="round"/><path d="M72 38a7 7 0 1 0 9 9l-6 1-4-4Z" fill="#6E8599"/><text x="50" y="82" text-anchor="middle" font-family="Andika,sans-serif" font-weight="700" font-size="14.5" fill="#C47A00">Engineer</text></svg></span>`;
  const cells = $$('.cell', tr), tk = $('.token', tr); let run = 0, at = 0;
  const snake = () => { const c = getComputedStyle(tr).gridTemplateColumns.split(' ').length; cells.forEach((e, i) => { const r = Math.floor(i / c); e.style.order = c < 18 && r % 2 ? r * c + (c - 1 - i % c) : i; }); put(at); };
  const pos = (i) => { const c = cells[i], r = tk.offsetWidth; return [c.offsetLeft + c.offsetWidth / 2 - r / 2, c.offsetTop + c.offsetHeight * 0.56 - r / 2]; };
  const put = (i, l = 0) => { const [a, b] = pos(i); tk.style.transform = `translate(${a}px,${b - l}px)`; };
  const dice = $$('.die'), PIPS = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
  const face = (d, n) => { d.innerHTML = rep(9, (i) => `<i${PIPS[n].includes(i) ? ' class="p"' : ''}></i>`); }; face(dice[0], 2); face(dice[1], 4);
  const roll = async (a, b, ok) => { dice.forEach((d) => { d.classList.remove('roll'); void d.offsetWidth; d.classList.add('roll'); }); for (let i = 0; i < 6 && ok(); i++) { dice.forEach((d) => face(d, 1 + Math.floor(Math.random() * 6))); await wait(90); } if (ok()) { face(dice[0], a); face(dice[1], b); } await wait(420); };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const hop = (a, b, ms) => new Promise((done) => { const t0 = performance.now(), A = pos(a), Z = pos(b), h = Math.min(46, cells[0].offsetHeight * 0.6); const f = (t) => { const u = Math.min(1, (t - t0) / ms); tk.style.transform = `translate(${A[0] + (Z[0] - A[0]) * u}px,${A[1] + (Z[1] - A[1]) * u - 4 * h * u * (1 - u)}px)`; u < 1 ? requestAnimationFrame(f) : (at = b, done()); }; requestAnimationFrame(f); });
  const show = (v) => { card.classList.toggle('show', v); card.classList.toggle('hide', !v); };
  const go = async () => { const me = ++run; show(false); at = 0; put(0); if (still) { at = 15; put(15); card.classList.add('show'); return; }
    await wait(500); for (const [a, b] of [[1, 3], [3, 2], [2, 4]]) { const n = a + b; await roll(a, b, () => me === run); if (me !== run) return; for (let k = 0; k < n; k++) { if (me !== run) return; await hop(at, at + 1, 210); } await wait(420); }
    if (me !== run) return; show(true); await wait(2600); if (me !== run) return; for (let k = 15; k > 0; k--) { if (me !== run) return; await hop(k, k - 1, 120); } await wait(700); if (me === run) show(false); };
  snake(); addEventListener('resize', snake); $('#replay').onclick = go;
  const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); go(); } }, { threshold: 0.6 }); o.observe(tr); onStill.push(() => { if (still) { run++; go(); } });
}

const V = 'assets/home/video/', I = 'assets/home/img/';
import('./board.js').then(({ makeBoard }) => { const board = makeBoard($('#board'), { still, videoSrc: [V + 'hands-up.mp4', V + 'school.mp4'], posters: [I + 'hands-up.jpg', I + 'school.jpg'] }); $('#sow').onclick = () => board.sow(); if (still) board.pause(); onStill.push(() => still ? board.pause() : board.play()); })
  .catch((e) => { console.warn('3D board unavailable', e); $('.still').hidden = false; $('#sow').hidden = true; });
