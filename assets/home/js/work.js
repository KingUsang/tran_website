import { $, $$, col, seed, still } from './site.js';
import { WAYS, seedPicture } from './pictures.js';

/* the tray: six pits, one for each kind of conversation. Choosing one sows a seed in it and fills in the form */
const tray = $('#tray'), cups = $$('.cup'), reason = $('#q-reason'), product = $('#q-product');
const PAL = { school: ['cream', 'sun', 'cream', 'clay'], town: ['sun', 'pink', 'sun', 'cream'], shirt: ['pink', 'pink', 'cream', 'lilac'], partner: ['leaf', 'cream', 'leaf', 'sun'], general: ['lilac', 'cream', 'lilac', 'pink'] };
cups.forEach((c) => { $('.well', c).innerHTML = c.dataset.way === 'cytrac' ? '<img src="../assets/home/img/cytrac-box.jpg" alt="" width="800" height="790">' : seedPicture(WAYS[c.dataset.way], PAL[c.dataset.way].map(col)); c.classList.add('scatter'); });
const see = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.remove('scatter'); see.unobserve(e.target); } }), { threshold: 0.45 }); cups.forEach((c) => see.observe(c));

const ball = document.createElement('canvas'); ball.className = 'tossed'; ball.width = ball.height = 96; ball.hidden = true; ball.getContext('2d').drawImage(seed('sun'), 0, 0); tray.append(ball);
let last = null;
const spot = (c) => { const t = tray.getBoundingClientRect(), w = $('.well', c).getBoundingClientRect(); return [w.left - t.left + w.width / 2 - 22, w.top - t.top + w.height * 0.8 - 22]; };
const toss = (c) => { const [bx, by] = spot(c), [ax, ay] = last ? spot(last) : [bx - 120, by - 420]; ball.hidden = false; const to = `translate(${bx}px,${by}px)`; ball.style.transform = to; if (still) return Promise.resolve();
  const f = Array.from({ length: 21 }, (_, i) => { const u = i / 20; return { transform: `translate(${ax + (bx - ax) * u}px,${ay + (by - ay) * u - Math.sin(u * Math.PI) * 130}px)` }; }); return ball.animate(f, { duration: 620, easing: 'cubic-bezier(.4,.1,.7,.9)' }).finished; };
const mark = (c) => cups.forEach((k) => { k.classList.toggle('on', k === c); k === c ? k.setAttribute('aria-current', 'true') : k.removeAttribute('aria-current'); });
const pick = async (c, go) => { mark(c); reason.value = c.dataset.reason; product.value = c.dataset.product || 'Not specified'; const p = toss(c); last = c; if (go) { await p; $('#enquiry').scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); reason.focus({ preventScroll: true }); } };
cups.forEach((c) => c.addEventListener('click', (e) => { e.preventDefault(); pick(c, true); }));
reason.addEventListener('change', () => { const c = cups.find((k) => k.dataset.reason === reason.value); if (c) { mark(c); toss(c); last = c; } else { mark(null); ball.hidden = true; last = null; } });
addEventListener('resize', () => { if (last) { const [x, y] = spot(last); ball.style.transform = `translate(${x}px,${y}px)`; } });
$('.form').addEventListener('sent', () => { mark(null); ball.hidden = true; last = null; });

/* links from other pages, such as partner-with-us/#shirt, arrive with the reason already chosen */
const fromHash = () => { const c = cups.find((k) => k.id === location.hash.slice(1)); if (c) { pick(c); const go = () => setTimeout(() => $('#enquiry').scrollIntoView({ behavior: 'instant' }), 60); document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true }); } };
fromHash(); addEventListener('hashchange', fromHash);
