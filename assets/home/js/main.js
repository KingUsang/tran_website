import { makeTown } from './town.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const css = getComputedStyle(document.documentElement), col = (n) => css.getPropertyValue('--' + n).trim();
const mq = matchMedia('(prefers-reduced-motion: reduce)');
let still = mq.matches; const onStill = [];
document.documentElement.classList.toggle('still-mode', still);

/* menu */
const nav = $('#nav'), menu = $('.menu');
menu.onclick = () => { const o = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', o); menu.textContent = o ? 'Close' : 'Menu'; };
nav.addEventListener('click', (e) => { if (e.target.closest('a')) { if (nav.classList.contains('open')) menu.click(); $('.sub').open = false; } });
document.addEventListener('click', (e) => { if (!e.target.closest('.sub')) $('.sub').open = false; });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if ($('.sub').open) { $('.sub').open = false; $('.sub summary').focus(); } if (nav.classList.contains('open')) { menu.click(); menu.focus(); } } });
$('#year').textContent = new Date().getFullYear();

/* headline swells letter by letter, thin to full */
{ const h = $('h1'); h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim()); let i = 0;
  $$('span', h).forEach((l) => { l.setAttribute('aria-hidden', 'true'); l.innerHTML = l.textContent.split(' ').map((w) => `<b style="white-space:nowrap;font-weight:inherit">${[...w].map((c) => `<span class="ch" style="--i:${i++};display:inline">${c}</span>`).join('')}</b>`).join(' '); }); }

/* videos only play while on screen */
const vids = $$('video[data-auto]'), seen = new Set();
const vio = new IntersectionObserver((es) => es.forEach((e) => { e.isIntersecting ? seen.add(e.target) : seen.delete(e.target); (e.isIntersecting && !still) ? e.target.play().catch(() => {}) : e.target.pause(); }), { rootMargin: '80px' });
vids.forEach((v) => { v.muted = true; vio.observe(v); });
onStill.push(() => seen.forEach((v) => still ? v.pause() : v.play().catch(() => {})));

/* a loop that only runs while its element is visible */
function live(el, fn) {
  let vis = false, last = 0, on = false;
  const f = (t) => { if (!vis || still) { on = false; return; } requestAnimationFrame(f); fn(Math.min(0.033, (t - last) / 1000), t / 1000); last = t; };
  const go = () => { if (vis && !still && !on) { on = true; last = performance.now(); requestAnimationFrame(f); } };
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; go(); }).observe(el); onStill.push(go);
}

/* seed sprites, shaded like the 3D ones */
const sprites = {};
function seed(name) {
  if (sprites[name]) return sprites[name]; const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d');
  x.fillStyle = col(name); x.beginPath(); x.arc(48, 48, 47, 0, 7); x.fill(); x.clip();
  let g = x.createRadialGradient(36, 30, 6, 48, 48, 56); g.addColorStop(0, '#ffffff55'); g.addColorStop(0.35, '#ffffff00'); g.addColorStop(0.7, '#00000000'); g.addColorStop(1, '#00000059'); x.fillStyle = g; x.fillRect(0, 0, 96, 96);
  x.fillStyle = '#ffffffb0'; x.beginPath(); x.ellipse(33, 25, 9, 6, -0.6, 0, 7); x.fill(); return sprites[name] = c;
}
function bowl(x, s, shade) {
  const r = s / 2; x.clearRect(0, 0, s, s); x.save(); x.beginPath(); x.arc(r, r, r - 1, 0, 7); x.fillStyle = shade; x.fill(); x.clip();
  let g = x.createRadialGradient(r, r * 1.28, r * 0.3, r, r, r); g.addColorStop(0, '#ffffff16'); g.addColorStop(0.72, '#00000000'); g.addColorStop(1, '#0000007a'); x.fillStyle = g; x.fillRect(0, 0, s, s);
  g = x.createLinearGradient(0, 0, 0, s * 0.4); g.addColorStop(0, '#00000066'); g.addColorStop(1, '#00000000'); x.fillStyle = g; x.fillRect(0, 0, s, s * 0.4); x.restore();
}
const fit = (c, x) => { const d = Math.min(devicePixelRatio, 2), s = c.clientWidth; c.width = c.height = Math.round(s * d); x.setTransform(d, 0, 0, d, 0, 0); return s; };

/* countdowns: one seed in the pit for every day left */
$$('.count').forEach((el) => {
  const end = Date.parse(el.dataset.count), colors = el.dataset.colors.split(',');
  const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); el.prepend(cv);
  const days = document.createElement('p'), hms = document.createElement('p'); days.className = 'days'; hms.className = 'hms'; hms.setAttribute('role', 'timer'); el.append(days, hms);
  const n = Math.max(0, Math.floor((end - Date.now()) / 864e5));
  let shown = '';
  const tick = () => {
    const s = Math.floor((end - Date.now()) / 1000);
    if (s <= 0) { el.classList.add('done'); days.textContent = el.dataset.done; hms.textContent = ''; cv.style.opacity = 1; return false; }
    const d = Math.floor(s / 86400); if (shown !== d) { days.innerHTML = `${d} <small>${d === 1 ? 'day' : 'days'}</small>`; shown = d; }
    hms.innerHTML = `<span><b>${Math.floor(s / 3600) % 24}</b> hours</span> <span><b>${Math.floor(s / 60) % 60}</b> minutes</span> <span><b>${s % 60}</b> seconds</span>`; return true;
  };
  if (tick()) { const t = setInterval(() => tick() || clearInterval(t), 1000); }
  const x = cv.getContext('2d'); let s = 0, r = 0, B = [];
  const init = () => { s = fit(cv, x); r = Math.min(s * 0.085, s * 0.5 * Math.sqrt(0.5 / Math.max(n, 1))); B = Array.from({ length: n }, (_, i) => ({ x: s / 2 + (Math.random() - 0.5) * s * 0.5, y: -r - i * r * 0.9, vx: (Math.random() - 0.5) * 60, vy: 0, a: Math.random() * 7, c: colors[i % colors.length] })); };
  const phys = (dt) => {
    for (const b of B) { b.vy += 1500 * dt; b.vx *= 0.995; b.x += b.vx * dt; b.y += b.vy * dt; }
    for (let k = 0; k < 5; k++) {
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const a = B[i], b = B[j], dx = b.x - a.x, dy = b.y - a.y; if (Math.abs(dx) > 2 * r || Math.abs(dy) > 2 * r) continue; const d = Math.hypot(dx, dy) || 0.01, o = 2 * r - d; if (o <= 0) continue; const nx = dx / d, ny = dy / d; a.x -= nx * o / 2; a.y -= ny * o / 2; b.x += nx * o / 2; b.y += ny * o / 2; const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rv < 0) { const m = rv * 0.55; a.vx += nx * m; a.vy += ny * m; b.vx -= nx * m; b.vy -= ny * m; } }
      for (const b of B) { const dx = b.x - s / 2, dy = b.y - s / 2, d = Math.hypot(dx, dy), m = s / 2 - r - 3; if (d > m && b.y > s * 0.3) { const nx = dx / d, ny = dy / d; b.x = s / 2 + nx * m; b.y = s / 2 + ny * m; const v = b.vx * nx + b.vy * ny; if (v > 0) { b.vx -= nx * v * 1.25; b.vy -= ny * v * 1.25; } } else if (b.y <= s * 0.3) b.x = Math.min(s * 0.7, Math.max(s * 0.3, b.x)); }
    }
  };
  const draw = () => { bowl(x, s, col('deep')); x.save(); x.beginPath(); x.arc(s / 2, s / 2, s / 2 - 1, 0, 7); x.clip(); for (const b of B) x.drawImage(seed(b.c), b.x - r, b.y - r, r * 2, r * 2); x.restore(); };
  init(); let w0 = s;
  const rest = () => { B.forEach((b, i) => { b.y = s * (0.35 + 0.5 * Math.random()); b.vx = b.vy = 0; }); for (let i = 0; i < 260; i++) phys(1 / 90); draw(); };
  if (still) rest(); else draw();
  new ResizeObserver(() => { if (Math.abs(cv.clientWidth - w0) > 2) { init(); w0 = s; still ? rest() : draw(); } }).observe(cv);
  onStill.push(() => still && rest());
  let calm = 0;
  live(cv, (dt) => { let e = 0; for (const b of B) e = Math.max(e, Math.abs(b.vx) + Math.abs(b.vy)); if (B.every((b) => b.y > 0) && e < 30) calm += dt; else calm = 0; if (calm > 0.6) return; phys(dt / 2); phys(dt / 2); draw(); });
  let px = 0, py = 0; cv.addEventListener('pointermove', (e) => { const b = cv.getBoundingClientRect(), mx = e.clientX - b.left, my = e.clientY - b.top, dx = mx - px, dy = my - py; px = mx; py = my; if (Math.hypot(dx, dy) > 60) return; for (const q of B) if (Math.hypot(q.x - mx, q.y - my) < s * 0.16) { q.vx += dx * 9; q.vy += dy * 9; } calm = 0; });
});

const K = col('ink'), rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
makeTown($('#street'), $('#mini-town'), { live, onStill, isStill: () => still, col });

/* bridge picture for the Timbuktu Bridge pit: six arches */
$('#bridge').innerHTML = `<rect width="400" height="400" fill="${col('clay')}"/><circle cx="286" cy="112" r="44" fill="${col('sun')}"/><path fill="${col('deep')}" d="M0 206Q200 150 400 206V330H0Z"/>${rep(6, (i) => { const x = 16 + i * 63, y = 252 - Math.sin((x + 26) / 400 * Math.PI) * 24; return `<path fill="${col('clay')}" d="M${x} 330V${y}a26 26 0 0 1 52 0V330Z"/>`; })}<path fill="${col('blue')}" d="M0 326H400V400H0Z"/>${rep(6, (i) => `<circle class="walker" r="12" cx="-30" cy="0" fill="${['#fff', col('pink'), col('leaf'), col('sun'), '#fff', col('pink')][i]}"/>`)}`;
{ const ws = $$('.walker'), at = (w, t) => { const x = t * 440 - 20, y = 206 - 56 * 2 * (x / 400) * (1 - x / 400); w.setAttribute('cx', x); w.setAttribute('cy', y - 12 - Math.abs(Math.sin(t * 24)) * 9); };
  ws.forEach((w, i) => at(w, 0.12 + i * 0.15)); live($('#bridge'), (dt, t) => ws.forEach((w, i) => at(w, (t * 0.07 + i / 6) % 1))); }

/* pits open like planted seeds */
{ const o = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('on'); o.unobserve(e.target); } }), { threshold: 0.25 }); $$('.way').forEach((w, i) => { w.style.setProperty('--d', i * 0.14 + 's'); o.observe(w); }); }

/* six modules: the same seeds, six pictures */
{ const arc = (cx, cy, r, a, b, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [cx + Math.cos(t) * r, cy + Math.sin(t) * r]; }), pi = Math.PI;
  const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]];
  const SH = [
    [box(-0.46, -0.08, 0.92, 0.66), [[-0.3, -0.12], ...arc(0, -0.34, 0.3, pi, 2 * pi), [0.3, -0.12]], arc(0, 0.17, 0.075, 0, 2 * pi), [[0, 0.3], [0, 0.4]]],
    [box(-0.42, -0.42, 0.84, 0.84), ...[-0.24, 0, 0.24].flatMap((p) => [[[p, -0.5], [p, -0.62]], [[p, 0.5], [p, 0.62]], [[-0.5, p], [-0.62, p]], [[0.5, p], [0.62, p]]]), [[-0.27, 0.2], [-0.12, -0.2], [0.03, 0.2]], [[-0.2, 0.07], [-0.04, 0.07]], [[0.21, -0.2], [0.21, 0.2]]],
    [-0.4, 0, 0.4].flatMap((y) => [[[-0.58, y], [-0.48, y + 0.11], [-0.28, y - 0.13]], [[-0.08, y], [0.58, y]]]),
    [0.3, 0.56, 0.42, 0.78, 1.04].flatMap((h, i) => [[[-0.6 + i * 0.27, 0.5], [-0.6 + i * 0.27, 0.5 - h]], [[-0.49 + i * 0.27, 0.5], [-0.49 + i * 0.27, 0.5 - h]]]),
    [[[-0.32, -0.32], [-0.64, 0], [-0.32, 0.32]], [[0.13, -0.46], [-0.13, 0.46]], [[0.32, -0.32], [0.64, 0], [0.32, 0.32]]],
    [[[-0.5, 0.5], [-0.42, 0.2], [0.28, -0.5], [0.5, -0.28], [-0.2, 0.42], [-0.5, 0.5]], [[-0.42, 0.2], [-0.2, 0.42]], [[0.13, -0.35], [0.35, -0.13]], [[0, 0.56], ...arc(0.16, 0.5, 0.1, pi, 2 * pi, 6), ...arc(0.38, 0.5, 0.12, pi, 0, 6), [0.6, 0.46]]],
  ];
  const N = 96, sample = (ls) => { const seg = []; let L = 0; ls.forEach((l) => l.slice(1).forEach((p, i) => { const d = Math.hypot(p[0] - l[i][0], p[1] - l[i][1]); if (d) { seg.push([l[i], p, d, L]); L += d; } })); return Array.from({ length: N }, (_, k) => { const t = (k + 0.5) / N * L, s = seg.find((e) => t <= e[3] + e[2]) || seg.at(-1), u = (t - s[3]) / s[2]; return [s[0][0] + (s[1][0] - s[0][0]) * u, s[0][1] + (s[1][1] - s[0][1]) * u]; }); };
  const T = SH.map(sample), cv = $('#morph'), x = cv.getContext('2d'), li = $$('.module-list li'), C = ['cream', 'cream', 'sun', 'cream', 'leaf', 'cream', 'pink'];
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

/* newsletter: same form service the site already uses */
$('#news').addEventListener('submit', async (e) => {
  e.preventDefault(); const f = e.target, m = $('#news-msg'), b = $('button', f), say = (t, bad) => { m.textContent = t; m.classList.toggle('bad', !!bad); };
  if (!$('#news-email').validity.valid) { say('Enter an email address, like name@example.com.', 1); return $('#news-email').focus(); }
  if (!$('#n4').checked) { say('Tick the box to agree to receive emails.', 1); return $('#n4').focus(); }
  b.disabled = true; say('Subscribing');
  try { const r = await (await fetch('https://tran-website-api.tran-backend.workers.dev/submit', { method: 'POST', body: new FormData(f) })).json(); if (!r.success) throw 0; f.reset(); say('Subscribed. Watch your inbox.'); }
  catch { say('That did not go through. Try again, or write to info@therootaccessnetwork.com.', 1); } b.disabled = false;
});

/* motion switch */
let board; const pause = $('#pause');
const apply = (v) => { still = v; document.documentElement.classList.toggle('still-mode', v); pause.setAttribute('aria-label', v ? 'Play motion' : 'Pause motion'); onStill.forEach((f) => f()); v ? board?.pause() : board?.play(); };
pause.onclick = () => apply(!still); if (still) apply(true); mq.addEventListener('change', () => apply(mq.matches));
const sc = () => document.documentElement.classList.toggle('scrolled', scrollY > innerHeight * 0.6); addEventListener('scroll', sc, { passive: true }); sc();

const V = 'assets/home/video/', I = 'assets/home/img/';
import('./board.js').then(({ makeBoard }) => { board = makeBoard($('#board'), { still, videoSrc: [V + 'hands-up.mp4', V + 'school.mp4'], posters: [I + 'hands-up.jpg', I + 'school.jpg'] }); $('#sow').onclick = () => board.sow(); })
  .catch((e) => { console.warn('3D board unavailable', e); $('.still').hidden = false; $('#sow').hidden = true; });
