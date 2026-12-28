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

/* Tap Tap Town: every building is an instrument */
const K = col('ink'), P = { pink: col('pink'), clay: col('clay'), blue: col('blue'), leaf: col('leaf'), mint: col('mint'), forest: col('forest'), cream: col('cream'), plum: col('plum'), deep: col('deep') };
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const HOUSES = [
  { n: 'Piano house', w: 190, h: 250, roof: 0, note: 0, d: `<path fill="${P.clay}" d="M0 250V0H190V250Z"/><path fill="${K}" d="M0 0H190V22H0Z"/><circle class="lit" fill="${P.cream}" cx="50" cy="76" r="26"/><circle class="lit" fill="${P.cream}" cx="140" cy="76" r="26"/><path fill="${P.mint}" d="M15 130H175V250H15Z"/>${rep(6, (i) => `<path stroke="${K}" stroke-width="3" d="M${41.7 + i * 26.7} 130V250"/>`)}${[0, 1, 3, 4, 5].map((i) => `<rect fill="${K}" x="${33 + i * 26.7}" y="130" width="17" height="70" rx="3"/>`).join('')}` },
  { n: 'Talking drum tower', w: 170, h: 370, roof: 0, note: 2, d: `<path fill="${P.blue}" d="M30 370V230H140V370Z"/><path class="lit" fill="${P.cream}" d="M62 370V310a23 23 0 0 1 46 0V370Z"/><path fill="${P.pink}" d="M0 24H170C170 90 118 96 118 129S170 168 170 234H0C0 168 52 162 52 129S0 90 0 24Z"/>${rep(9, (i) => `<path fill="none" stroke="${K}" stroke-width="4" d="M${9 + i * 19} 24Q${68 + i * 4.3} 129 ${9 + i * 19} 234"/>`)}<rect fill="${K}" width="170" height="26" rx="13"/><rect fill="${K}" y="222" width="170" height="26" rx="13"/>` },
  { n: 'Xylophone steps', w: 270, h: 300, roof: 0.02, note: 4, d: ['leaf', 'mint', 'pink', 'clay', 'cream', 'blue'].map((c, i) => `<path fill="${P[c]}" d="M${i * 45} 300V${i * 30}H${i * 45 + 45}V300Z"/><circle fill="${K}" cx="${i * 45 + 22.5}" cy="${i * 30 + 20}" r="6"/><circle fill="${K}" cx="${i * 45 + 22.5}" cy="278" r="6"/>`).join('') + `<path class="lit" fill="none" d=""/>` },
  { n: 'Speaker tower', w: 180, h: 450, roof: 0, note: 5, d: `<rect fill="${P.plum}" width="180" height="470" rx="26"/><circle fill="${P.pink}" cx="90" cy="84" r="46"/><circle class="lit" fill="${K}" cx="90" cy="84" r="20"/><circle fill="${P.leaf}" cx="90" cy="236" r="72"/><circle fill="${K}" cx="90" cy="236" r="50"/><circle class="lit" fill="${P.leaf}" cx="90" cy="236" r="20"/><path fill="${P.cream}" d="M56 450V380a34 34 0 0 1 68 0V450Z"/>` },
  { n: 'Drum hall', w: 270, h: 210, roof: 0, note: 1, d: `<path fill="${P.mint}" d="M0 24H270V210H0Z"/>${rep(9, (i) => `<path fill="${i % 2 ? P.clay : P.forest}" d="M${i * 30} ${i % 2 ? 48 : 186}h30L${i * 30 + 15} ${i % 2 ? 186 : 48}Z"/>`)}<rect fill="${K}" width="270" height="34" rx="17"/><rect fill="${K}" y="184" width="270" height="34" rx="6"/><circle class="lit" fill="${P.pink}" cx="135" cy="118" r="30"/>` },
  { n: 'Flute tower', w: 100, h: 410, roof: 0, note: 7, d: `<path fill="${P.forest}" d="M0 410V50a50 50 0 0 1 100 0V410Z"/>${rep(6, (i) => `<circle class="lit" fill="${i % 2 ? P.leaf : P.cream}" cx="50" cy="${66 + i * 52}" r="17"/>`)}<path fill="${K}" d="M28 410V390a22 22 0 0 1 44 0V410Z"/>` },
  { n: 'Bell house', w: 230, h: 320, roof: 0, note: 3, d: `<path fill="${P.pink}" d="M0 320V115a115 115 0 0 1 230 0V320Z"/><path fill="${P.deep}" d="M36 236V115a79 79 0 0 1 158 0V236Z"/><path class="lit" fill="${P.cream}" d="M115 62c36 0 42 36 44 74l18 34H53l18-34c2-38 8-74 44-74Z"/><circle fill="${P.clay}" cx="115" cy="184" r="17"/>${rep(5, (i) => `<rect fill="${P.plum}" x="${8 + i * 45}" y="258" width="34" height="62" rx="17"/>`)}` },
  { n: 'Tambourine wheel', w: 230, h: 270, roof: 0, note: 6, d: `<path fill="${P.deep}" d="M95 270L107 120H123L135 270Z"/><circle fill="${P.blue}" cx="115" cy="115" r="115"/><circle fill="${P.cream}" class="lit" cx="115" cy="115" r="74"/>${rep(8, (i) => { const a = i * Math.PI / 4 + 0.39; return `<circle fill="${P.leaf}" cx="${115 + Math.cos(a) * 94}" cy="${115 + Math.sin(a) * 94}" r="14"/>`; })}` },
  { n: 'Tape shop', w: 280, h: 230, roof: 0, note: 2, d: `<rect fill="${P.leaf}" width="280" height="250" rx="22"/><rect fill="${K}" x="26" y="34" width="228" height="96" rx="48"/><circle class="lit" fill="${P.cream}" cx="78" cy="82" r="30"/><circle class="lit" fill="${P.cream}" cx="202" cy="82" r="30"/><path fill="${P.forest}" d="M62 230L84 160H196L218 230Z"/>` },
];
const svg = (b) => `<svg viewBox="0 0 ${b.w} ${b.h}" aria-hidden="true">${b.d}</svg>`;
const street = $('#street'), order = [0, 1, 2, 3, 4, 5, 6, 8, 7];
street.innerHTML = order.map((i) => `<button type="button" class="house" style="--w:${HOUSES[i].w}" aria-label="Play the ${HOUSES[i].n.toLowerCase()}">${svg(HOUSES[i])}</button>`).join('') + '<span class="ball" aria-hidden="true"></span>';
$('#mini-town').innerHTML = [1, 0, 3, 6].map((i) => svg(HOUSES[i]).replace('<svg', `<svg style="flex-grow:${HOUSES[i].w}"`)).join('');
let ac; const SCALE = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25];
const play = (i) => { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); const t = ac.currentTime, f = SCALE[i]; [[1, 0.28, 0.9], [4, 0.08, 0.18], [2, 0.06, 0.5]].forEach(([m, v, d]) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = f * m; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0008, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d + 0.05); }); };
const houses = $$('.house'), hitHouse = (h) => { h.classList.remove('hit'); void h.offsetWidth; h.classList.add('hit'); };
houses.forEach((h, i) => { h.onclick = () => { play(HOUSES[order[i]].note); hitHouse(h); }; h.addEventListener('animationend', () => h.classList.remove('hit')); });
{ const ball = $('.ball'); let i = 0, dir = 1, u = 0, a = null, b = null, dur = 0.7;
  const spot = (k) => { const h = houses[k], o = HOUSES[order[k]]; return { x: h.offsetLeft + h.offsetWidth * (order[k] === 2 ? 0.08 : 0.5), y: h.offsetTop, h, o }; };
  const list = () => houses.filter((h) => h.offsetWidth).length;
  const next = () => { const n = list(); if (i >= n) { i = 0; dir = 1; } a = spot(i); if (i + dir >= n || i + dir < 0) dir = -dir; i += dir; b = spot(i); dur = 0.62 + Math.abs(a.y - b.y) / 900; u = 0; };
  const put = (x, y) => { const r = ball.offsetWidth; ball.style.transform = `translate(${x - r / 2}px,${y - r}px)`; };
  next(); put(a.x, a.y); addEventListener('resize', () => { next(); put(a.x, a.y); });
  live(street, (dt) => { u += dt / dur; if (u >= 1) { hitHouse(b.h); put(b.x, b.y); next(); return; } const H = Math.max(60, Math.min(120, innerWidth * 0.07)), top = Math.min(a.y, b.y) - H; const p = Math.sqrt(a.y - top), q = Math.sqrt(b.y - top), s = u * (p + q) - p; put(a.x + (b.x - a.x) * u, top + s * s); });
}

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
  tr.innerHTML = rep(18, (i) => `<div class="cell" style="--b:${bars[i + 1] || '#EAF7F0'}"><b>${i + 1}</b></div>`) + '<span class="token"></span>';
  const cells = $$('.cell', tr), tk = $('.token', tr); let run = 0, at = 0;
  const snake = () => { const c = getComputedStyle(tr).gridTemplateColumns.split(' ').length; cells.forEach((e, i) => { const r = Math.floor(i / c); e.style.order = c < 18 && r % 2 ? r * c + (c - 1 - i % c) : i; }); put(at); };
  const pos = (i) => { const c = cells[i], r = tk.offsetWidth; return [c.offsetLeft + c.offsetWidth / 2 - r / 2, c.offsetTop + c.offsetHeight * 0.56 - r / 2]; };
  const put = (i, l = 0) => { const [a, b] = pos(i); tk.style.transform = `translate(${a}px,${b - l}px)`; };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const hop = (a, b, ms) => new Promise((done) => { const t0 = performance.now(), A = pos(a), Z = pos(b), h = Math.min(46, cells[0].offsetHeight * 0.6); const f = (t) => { const u = Math.min(1, (t - t0) / ms); tk.style.transform = `translate(${A[0] + (Z[0] - A[0]) * u}px,${A[1] + (Z[1] - A[1]) * u - 4 * h * u * (1 - u)}px)`; u < 1 ? requestAnimationFrame(f) : (at = b, done()); }; requestAnimationFrame(f); });
  const show = (v) => { card.classList.toggle('show', v); card.classList.toggle('hide', !v); };
  const go = async () => { const me = ++run; show(false); at = 0; put(0); if (still) { at = 15; put(15); card.classList.add('show'); return; }
    await wait(500); for (const n of [4, 5, 6]) { for (let k = 0; k < n; k++) { if (me !== run) return; await hop(at, at + 1, 210); } await wait(420); }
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
