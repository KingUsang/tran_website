import { $, $$, col, live, seed, still, isStill, onStill } from './site.js';

/* our story: one seed rolls down a groove from milestone to milestone, passing each small pit on the way */
{ const box = $('#stones'), stones = $$('.stone', box), NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `<path fill="none" stroke="#E7D3A2" stroke-linecap="round"/><path fill="none" stroke="${col('leaf')}" stroke-linecap="round"/>`; box.prepend(svg);
  const [groove, trail] = svg.children, ball = document.createElement('canvas'); ball.className = 'runner'; ball.width = ball.height = 96; ball.setAttribute('aria-hidden', 'true'); ball.getContext('2d').drawImage(seed('clay'), 0, 0); box.append(ball);
  let L = 0, at = [], table = [], cur = 0, spin = 0;
  const build = () => {
    const b = box.getBoundingClientRect(), P = stones.map((s) => { const r = $('.pit', s).getBoundingClientRect(); return [r.left - b.left + r.width / 2, r.top - b.top + r.height / 2]; });
    svg.setAttribute('width', b.width); svg.setAttribute('height', b.height);
    let d = `M${P[0][0]} ${P[0][1]}`; const phone = innerWidth < 821, curve = ([ax, ay], [bx, by]) => { const h = (by - ay) * 0.55; d += `C${ax} ${ay + h} ${bx} ${by - h} ${bx} ${by}`; };
    // on phones the line runs down the left with a gentle sway, so every dot sits beside its date
    for (let i = 1; i < P.length; i++) { if (phone) { const [ax, ay] = P[i - 1], [bx, by] = P[i], h = (by - ay) / 3, k = i % 2 ? 17 : -17; d += `C${ax + k} ${ay + h} ${bx + k} ${by - h} ${bx} ${by}`; } else curve(P[i - 1], P[i]); }
    const w = ball.offsetWidth; [groove, trail].forEach((p, i) => { p.setAttribute('d', d); p.setAttribute('stroke-width', w * (i ? 0.34 : 0.8)); });
    L = groove.getTotalLength(); table = Array.from({ length: 301 }, (_, i) => { const p = groove.getPointAtLength(L * i / 300); return [p.y, L * i / 300]; }); at = P.map((p) => p[1]); trail.setAttribute('stroke-dasharray', L);
    draw(goal(), true);
  };
  const goal = () => { const y = innerHeight * 0.55 - box.getBoundingClientRect().top; if (still) return L; if (y <= table[0][0]) return 0; for (let i = 1; i < table.length; i++) if (table[i][0] >= y) { const [y0, l0] = table[i - 1], [y1, l1] = table[i]; return l0 + (l1 - l0) * (y - y0) / (y1 - y0 || 1); } return L; };
  const draw = (l, jump) => { spin += (l - cur) / (ball.offsetWidth / 2); cur = l; const p = groove.getPointAtLength(l); trail.setAttribute('stroke-dashoffset', L - l); ball.style.transform = `translate(${p.x - ball.offsetWidth / 2}px,${p.y - ball.offsetWidth / 2}px)`; stones.forEach((s, i) => { if (still || box.getBoundingClientRect().top + at[i] < innerHeight * 0.86) s.classList.add('on'); }); };
  build(); new ResizeObserver(build).observe(box); document.fonts?.ready.then(build);
  live(box, (dt) => { const g = goal(), d = g - cur; if (Math.abs(d) > 0.4) draw(cur + d * Math.min(1, dt * 7)); }); onStill.push(() => draw(goal()));
}

/* the CYTRAC film stays hidden until someone asks for it; without JavaScript the link opens the file itself */
{ const box = $('#cytrac-player'), film = $('video', box);
  $('#watch-cytrac').addEventListener('click', (e) => { if (!box.showModal) return; e.preventDefault(); box.showModal(); film.play().catch(() => {}); });
  $('button', box).addEventListener('click', () => box.close());
  box.addEventListener('click', (e) => { if (e.target === box) box.close(); });
  box.addEventListener('close', () => film.pause()); }
