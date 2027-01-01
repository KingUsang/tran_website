import { $$, isStill, onStill } from './site.js';

/* figures count up from nothing, quickly, the first time each one comes into view */
const jobs = $$('.c-num b, .o-key dd').map((el) => {
  const text = el.textContent;
  return { el, text, end: parseInt(text.replace(/\D/g, ''), 10), tail: text.replace(/[\d,]/g, ''), done: false, on: false };
});
const finish = (j) => { j.done = true; j.el.textContent = j.text; };
const run = (j) => {
  if (j.done || j.on) return;
  j.on = true;
  const t0 = performance.now(), ms = 1700;
  const step = (t) => {
    if (j.done) return;
    const p = Math.min(1, Math.max(0, (t - t0) / ms));
    if (p === 1) return finish(j);
    j.el.textContent = Math.round(j.end * (1 - (1 - p) ** 2)).toLocaleString('en-GB') + j.tail;
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};
if (!isStill()) {
  const seen = new IntersectionObserver((list) => {
    for (const e of list) if (e.isIntersecting) { seen.unobserve(e.target); run(jobs.find((j) => j.el === e.target)); }
  }, { threshold: 0.6 });
  document.fonts.ready.then(() => jobs.forEach((j) => {
    if (isStill()) return;
    if (j.el.parentElement.matches('.c-num')) j.el.style.minWidth = `${Math.ceil(j.el.getBoundingClientRect().width)}px`;
    j.el.textContent = '0' + j.tail;
    seen.observe(j.el);
  }));
}
onStill.push(() => isStill() && jobs.forEach(finish));
