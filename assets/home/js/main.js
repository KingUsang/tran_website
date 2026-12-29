import { $, col, live, isStill, onStill } from './site.js';
import { makeTown, townKit } from './town.js';

/* the cartoon street, and the three children looking out of the hero window */
const TOWN_MOVES = false; // paused while we check phone speed; set to true to bring the movement back
makeTown($('#street'), $('#mini-town'), TOWN_MOVES ? { live, onStill, isStill, col } : { live() {}, onStill: [], isStill: () => false, col });
{ const w = $('#mini-town'), s = $('svg', w); s.setAttribute('aria-hidden', 'true'); s.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  // keep all three faces in view whatever the window's shape
  const frame = () => { const h = Math.min(420, 620 * w.clientHeight / w.clientWidth); s.setAttribute('viewBox', `10 ${h > 330 ? 205 : 232} 620 ${h}`); };
  frame(); new ResizeObserver(frame).observe(w); }

/* the card shows the town itself: houses with eyes, no children */
{ const { C, put, cloud, note, tree } = townKit(col), at = (x, y, k, g) => `<g transform="translate(${x} ${y}) scale(${k})">${g}</g>`;
  $('#kids-shot').innerHTML = `<svg viewBox="0 0 640 640" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle cx="330" cy="330" r="240" fill="#FFE08A"/>${at(120, 110, 0.8, cloud(C.cream))}<path fill="#F2A81D" d="M0 640V440Q180 340 380 430T640 400V640Z"/>${tree(330, 640, 1.2, C.forest)}${put('phone', 80, 0)}${put('lodge', 340, 1)}<rect y="600" width="640" height="60" fill="${C.leaf}"/></svg>`; }
