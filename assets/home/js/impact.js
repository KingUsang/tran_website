import { $, col, live, still, isStill, onStill } from './site.js';

/* one dot for every application, coloured for everyone admitted */
{ const cv = $('#dots'), x = cv.getContext('2d'), N = 2825, LIT = 507; let u = still ? 1 : 0, W = 0, step = 0, cols = 0;
  const size = () => { W = cv.clientWidth; const d = Math.min(devicePixelRatio, 2); step = W < 821 ? W / 48 : W / 113; cols = Math.round(W / step); const h = Math.ceil(N / cols) * step; cv.style.height = h + 'px'; cv.width = W * d; cv.height = h * d; x.setTransform(d, 0, 0, d, 0, 0); draw(); };
  const draw = () => { x.clearRect(0, 0, W, cv.height); const rows = Math.ceil(N / cols); for (let i = 0; i < N; i++) { const c = W < 821 ? i % cols : Math.floor(i / rows), r = W < 821 ? Math.floor(i / cols) : i % rows, on = i < LIT, t = Math.min(1, Math.max(0, u * 2.2 - i / LIT)); x.fillStyle = on && t > 0 ? col('plum') : '#A98BE0'; x.beginPath(); x.arc((c + 0.5) * step, (r + 0.5) * step, step * (on ? 0.27 + 0.13 * t + Math.sin(t * Math.PI) * 0.2 : 0.27), 0, 7); x.fill(); } };
  size(); new ResizeObserver(() => { if (cv.clientWidth !== W) size(); }).observe(cv);
  live(cv, (dt) => { if (u < 1) { u = Math.min(1, u + dt / 1.8); draw(); } }); onStill.push(() => { if (isStill()) { u = 1; draw(); } });
}
