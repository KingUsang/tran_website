import { $, $$, col, live, seed, still, isStill, onStill } from './site.js';
import { makeTown } from './town.js';
import { drawBridge } from './bridge-picture.js';

const kit = { live, onStill, isStill, col };
makeTown(null, $('#mini-town'), kit); makeTown(null, $('#mini-town-2'), kit);
drawBridge($('#bridge')); drawBridge($('#bridge-2'));

/* our story: one seed rolls down a groove from milestone to milestone, opening each pit it reaches */
{ const box = $('#stones'), stones = $$('.stone', box), NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `<path fill="none" stroke="#E7D3A2" stroke-linecap="round"/><path fill="none" stroke="${col('leaf')}" stroke-linecap="round"/>`; box.prepend(svg);
  const [groove, trail] = svg.children, ball = document.createElement('canvas'); ball.className = 'runner'; ball.width = ball.height = 96; ball.setAttribute('aria-hidden', 'true'); ball.getContext('2d').drawImage(seed('clay'), 0, 0); box.append(ball);
  let L = 0, at = [], table = [], cur = 0, spin = 0;
  const build = () => {
    const b = box.getBoundingClientRect(), P = stones.map((s) => { const r = $('.pit', s).getBoundingClientRect(); return [r.left - b.left + r.width / 2, r.top - b.top + r.height / 2]; });
    svg.setAttribute('width', b.width); svg.setAttribute('height', b.height);
    let d = `M${P[0][0]} ${P[0][1]}`; const phone = innerWidth < 821, curve = ([ax, ay], [bx, by]) => { const h = (by - ay) * 0.55; d += `C${ax} ${ay + h} ${bx} ${by - h} ${bx} ${by}`; };
    // on phones the groove swings out to the free edge so it never runs behind the words
    for (let i = 1; i < P.length; i++) { if (phone) { const t = $('.stone-copy', stones[i - 1]).getBoundingClientRect(), edge = stones[i - 1].classList.contains('l') ? b.width - 14 : 14, a = [edge, t.top - b.top + 6], z = [edge, t.bottom - b.top]; curve(P[i - 1], a); d += `V${z[1]}`; curve(z, P[i]); } else curve(P[i - 1], P[i]); }
    const w = ball.offsetWidth; [groove, trail].forEach((p, i) => { p.setAttribute('d', d); p.setAttribute('stroke-width', w * (i ? 0.42 : 1.15)); });
    L = groove.getTotalLength(); table = Array.from({ length: 301 }, (_, i) => { const p = groove.getPointAtLength(L * i / 300); return [p.y, L * i / 300]; }); at = P.map((p) => p[1]); trail.setAttribute('stroke-dasharray', L);
    draw(goal(), true);
  };
  const goal = () => { const y = innerHeight * 0.55 - box.getBoundingClientRect().top; if (still) return L; if (y <= table[0][0]) return 0; for (let i = 1; i < table.length; i++) if (table[i][0] >= y) { const [y0, l0] = table[i - 1], [y1, l1] = table[i]; return l0 + (l1 - l0) * (y - y0) / (y1 - y0 || 1); } return L; };
  const draw = (l, jump) => { spin += (l - cur) / (ball.offsetWidth / 2); cur = l; const p = groove.getPointAtLength(l); trail.setAttribute('stroke-dashoffset', L - l); ball.style.transform = `translate(${p.x - ball.offsetWidth / 2}px,${p.y - ball.offsetWidth / 2}px)`; stones.forEach((s, i) => { if (still || box.getBoundingClientRect().top + at[i] < innerHeight * 0.86) s.classList.add('on'); }); };
  build(); new ResizeObserver(build).observe(box); document.fonts?.ready.then(build);
  live(box, (dt) => { const g = goal(), d = g - cur; if (Math.abs(d) > 0.4) draw(cur + d * Math.min(1, dt * 7)); }); onStill.push(() => draw(goal()));
}
