import { $$, col, live, rep } from './site.js';

/* bridge picture for the Timbuktu Bridge pit: six arches */
export function drawBridge(el) {
el.innerHTML = `<rect width="400" height="400" fill="${col('clay')}"/><circle cx="286" cy="112" r="44" fill="${col('sun')}"/><path fill="${col('deep')}" d="M0 206Q200 150 400 206V330H0Z"/>${rep(6, (i) => { const x = 16 + i * 63, y = 252 - Math.sin((x + 26) / 400 * Math.PI) * 24; return `<path fill="${col('clay')}" d="M${x} 330V${y}a26 26 0 0 1 52 0V330Z"/>`; })}<path fill="${col('blue')}" d="M0 326H400V400H0Z"/>${rep(6, (i) => `<circle class="walker" r="12" cx="-30" cy="0" fill="${['#fff', col('pink'), col('leaf'), col('sun'), '#fff', col('pink')][i]}"/>`)}`;
{ const ws = $$('.walker', el), at = (w, t) => { const x = t * 440 - 20, y = 206 - 56 * 2 * (x / 400) * (1 - x / 400); w.setAttribute('cx', x); w.setAttribute('cy', y - 12 - Math.abs(Math.sin(t * 24)) * 9); };
  ws.forEach((w, i) => at(w, 0.12 + i * 0.15)); live(el, (dt, t) => ws.forEach((w, i) => at(w, (t * 0.07 + i / 6) % 1))); }
}
