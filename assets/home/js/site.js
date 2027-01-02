/* Shared by every page: menu, headline, films, countdowns, seeds, forms, motion switch */
export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const css = getComputedStyle(document.documentElement);
export const col = (n) => css.getPropertyValue('--' + n).trim();
const mq = matchMedia('(prefers-reduced-motion: reduce)');
export let still = mq.matches; export const onStill = [], isStill = () => still, rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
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

/* films: one clear play button; the browser's own controls appear once it plays */
for (const v of $$('.film video')) {
  const box = document.createElement('div'), b = document.createElement('button'), name = v.closest('figure').querySelector('figcaption')?.textContent || 'the CYTRAC story';
  box.className = 'screen'; v.before(box); box.append(v); b.className = 'play'; b.type = 'button'; b.setAttribute('aria-label', 'Play film: ' + name);
  const rest = () => { v.controls = false; b.hidden = false; };
  const go = () => { const f = document.activeElement === b; v.controls = true; b.hidden = true; if (f) v.focus({ preventScroll: true }); v.play().catch(() => {}); };
  box.append(b); rest(); b.onclick = go; v.addEventListener('click', (e) => { if (!b.hidden) { e.preventDefault(); go(); } });
  v.addEventListener('play', () => { for (const o of $$('.film video')) if (o !== v) o.pause(); });
  v.addEventListener('ended', () => { if (document.fullscreenElement !== v) { v.load(); rest(); } });
}

/* videos only play while on screen */
const vids = $$('video[data-auto]'), seen = new Set();
const vio = new IntersectionObserver((es) => es.forEach((e) => { e.isIntersecting ? seen.add(e.target) : seen.delete(e.target); (e.isIntersecting && !still) ? e.target.play().catch(() => {}) : e.target.pause(); }), { rootMargin: '80px' });
vids.forEach((v) => { v.muted = true; vio.observe(v); });
onStill.push(() => seen.forEach((v) => still ? v.pause() : v.play().catch(() => {})));

/* a loop that only runs while its element is visible */
export function live(el, fn) {
  let vis = false, last = 0, on = false;
  const f = (t) => { if (!vis || still) { on = false; return; } requestAnimationFrame(f); fn(Math.min(0.033, (t - last) / 1000), t / 1000); last = t; };
  const go = () => { if (vis && !still && !on) { on = true; last = performance.now(); requestAnimationFrame(f); } };
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; go(); }).observe(el); onStill.push(go);
}

/* seed sprites, shaded like the 3D ones */
const sprites = {};
export function seed(name) {
  if (sprites[name]) return sprites[name]; const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d');
  x.fillStyle = col(name); x.beginPath(); x.arc(48, 48, 47, 0, 7); x.fill(); x.clip();
  let g = x.createRadialGradient(36, 30, 6, 48, 48, 56); g.addColorStop(0, '#ffffff55'); g.addColorStop(0.35, '#ffffff00'); g.addColorStop(0.7, '#00000000'); g.addColorStop(1, '#00000059'); x.fillStyle = g; x.fillRect(0, 0, 96, 96);
  x.fillStyle = '#ffffffb0'; x.beginPath(); x.ellipse(33, 25, 9, 6, -0.6, 0, 7); x.fill(); return sprites[name] = c;
}
export function bowl(x, s, shade) {
  const r = s / 2; x.clearRect(0, 0, s, s); x.save(); x.beginPath(); x.arc(r, r, r - 1, 0, 7); x.fillStyle = shade; x.fill(); x.clip();
  let g = x.createRadialGradient(r, r * 1.28, r * 0.3, r, r, r); g.addColorStop(0, '#ffffff16'); g.addColorStop(0.72, '#00000000'); g.addColorStop(1, '#0000007a'); x.fillStyle = g; x.fillRect(0, 0, s, s);
  g = x.createLinearGradient(0, 0, 0, s * 0.4); g.addColorStop(0, '#00000066'); g.addColorStop(1, '#00000000'); x.fillStyle = g; x.fillRect(0, 0, s, s * 0.4); x.restore();
}
export const fit = (c, x) => { const d = Math.min(devicePixelRatio, 2), s = c.clientWidth; c.width = c.height = Math.round(s * d); x.setTransform(d, 0, 0, d, 0, 0); return s; };

/* countdowns: one seed in the pit for every day left */
$$('.count').forEach((el) => {
  const end = Date.parse(el.dataset.count), plain = 'plain' in el.dataset, colors = (el.dataset.colors || '').split(',');
  const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); if (!plain) el.prepend(cv);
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
  if (plain) return;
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

/* pits open like planted seeds */
{ const o = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('on'); o.unobserve(e.target); } }), { threshold: 0.25 }); $$('.way').forEach((w, i) => { w.style.setProperty('--d', i * 0.14 + 's'); o.observe(w); }); }

/* forms: all go to the form service the site already uses */
$$('form[data-form]').forEach((f) => {
  const m = $('.form-msg', f), b = $('button[type=submit]', f), label = b.textContent, t0 = Date.now(), area = $('.fields', f) || f, wait = (ms) => new Promise((r) => setTimeout(r, ms));
  /* each mistake is explained right under its own box, and goes away as soon as it is put right */
  const clear = (x) => { x.removeAttribute('aria-invalid'); x.removeAttribute('aria-describedby'); document.getElementById(x.id + '-err')?.remove(); };
  const flag = (x) => { clear(x); const e = document.createElement('p'); e.className = 'err'; e.id = x.id + '-err'; e.textContent = x.dataset.err || 'Check this box and try again.'; x.setAttribute('aria-invalid', 'true'); x.setAttribute('aria-describedby', e.id); const home = x.closest('.f'); home ? home.append(e) : x.closest('.mail, .consent').after(e); };
  for (const t of ['input', 'change']) f.addEventListener(t, (e) => { if (e.target.hasAttribute('aria-invalid') && e.target.validity.valid) clear(e.target); });
  const busy = (on) => { b.toggleAttribute('aria-busy', on); b.disabled = on; b.textContent = on ? f.dataset.busy : label; };
  const thank = (all, already) => {
    const d = document.createElement('div'), h = document.createElement('h3'), p = document.createElement('p'), again = document.createElement('button');
    const topics = (all.interest || []).join(', ').replace(/, ([^,]*)$/, ' and $1');
    d.className = 'sent'; d.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30"/><path pathLength="1" d="M19 33l9 9 18-20"/></svg>';
    h.tabIndex = -1; h.textContent = already ? 'You’re already on the list!' : f.dataset.done;
    p.textContent = already ? `${all.email[0]} is signed up, so there’s nothing else to do.` : f.dataset.note.replace('{email}', all.email[0]).replace('{name}', (all.name || [''])[0].trim()).replace('{topics}', topics ? ' about ' + topics : '');
    again.type = 'button'; again.className = 'again'; again.textContent = f.dataset.again; again.onclick = () => { d.remove(); area.hidden = false; [...f.elements].find((x) => x.willValidate && x.type !== 'hidden' && x.name !== 'website')?.focus(); };
    d.append(h, p, again); area.hidden = true; area.after(d); h.focus({ preventScroll: true }); d.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' });
  };
  f.addEventListener('submit', async (e) => {
    e.preventDefault(); if (b.disabled) return; m.textContent = '';
    const fields = [...f.elements].filter((x) => x.willValidate && x.name !== 'website'), bad = fields.filter((x) => !x.validity.valid);
    fields.forEach((x) => bad.includes(x) ? flag(x) : clear(x));
    if (bad.length) return bad[0].focus();
    if (f.elements.website?.value) return;
    // the service keeps one value per name, so several ticks travel as one line
    const all = {}; for (const [k, v] of new FormData(f)) if (k !== 'website') (all[k] ||= []).push(v);
    const d = new FormData(); for (const k in all) d.append(k, all[k].join(', '));
    busy(true);
    try {
      // robots fill a form in an instant: anything that fast is held back a moment, without bothering a real person about it
      await wait(Math.max(600, 2500 - (Date.now() - t0)));
      const r = await (await fetch('https://tran-website-api.tran-backend.workers.dev/submit', { method: 'POST', body: d, signal: AbortSignal.timeout(20000) })).json();
      if (!r.success) throw 0;
      f.reset(); f.dispatchEvent(new Event('sent')); busy(false); thank(all, /already/i.test(r.message || ''));
    } catch { busy(false); m.innerHTML = '<b>That didn’t go through.</b> Nothing you typed is lost. Press the button to try again, or write to <a href="mailto:info@therootaccessnetwork.com">info@therootaccessnetwork.com</a>.'; }
  });
});

/* motion switch */
const pause = $('#pause');
const apply = (v) => { still = v; document.documentElement.classList.toggle('still-mode', v); pause.setAttribute('aria-label', v ? 'Play motion' : 'Pause motion'); onStill.forEach((f) => f()); };
pause.onclick = () => apply(!still); if (still) apply(true); mq.addEventListener('change', () => apply(mq.matches));
const sc = () => document.documentElement.classList.toggle('scrolled', scrollY > innerHeight * 0.6); addEventListener('scroll', sc, { passive: true }); sc();

