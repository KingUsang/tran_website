import { $, $$, col, live, still, isStill, onStill } from './site.js';
import { makeTown, townKit } from './town.js';

makeTown($('#street'), null, { live, onStill, isStill, col, night: true });
const { C, kid, tree, T, troupe, act, dance, mix } = townKit(col);

/* the cast: each one dances, and jumps when tapped. Stand-in art, see town.js */
$$('.cast5 button').forEach((b, i) => { const w = $('.who', b), n = b.dataset.kid;
  w.innerHTML = `<svg viewBox="-110 -400 220 400" aria-hidden="true"><ellipse cy="0" rx="92" ry="16" opacity=".18"/><g transform="translate(0 -6) scale(${n === 'mama' ? 1.1 : 0.98})">${kid(n)}</g></svg>`;
  const k = troupe(w)[0]; k.i = i; let up = 0, c = i; const pose = () => { const o = dance(c, i); if (up > 0) { const u = 1 - up; o.jump = Math.abs(Math.sin(u * Math.PI * 2)) * 46 * (1 - u * 0.4); o.l = mix(o.l, 160, Math.sin(u * Math.PI)); o.r = mix(o.r, 160, Math.sin(u * Math.PI)); o.mouth = 1; } act(k, o); };
  pose(); live(w, (dt) => { c += dt; up = Math.max(0, up - dt / 1.1); pose(); }); b.setAttribute('aria-label', `${$('b', b).textContent}, make them jump`); b.onclick = () => { if (!still) up = 1; }; });

/* tap or stop: four messages to talk through together */
{ const M = [
    { from: 'Unknown sender', text: 'You won a free tablet! Tap here now!', safe: false, why: 'You cannot win a prize you never entered for. A stranger in a hurry is a warning sign.' },
    { from: 'Grandma', text: 'Dinner is ready. Come and wash your hands!', safe: true, why: 'You know Grandma, and she is not asking for anything secret.' },
    { from: 'GameHelper99', text: 'Tell me your password and I will fix your game.', safe: false, why: 'A password is a secret. Nobody who wants to help you needs it.' },
    { from: 'New friend', text: 'Which school do you go to? Send me a photo.', safe: false, why: 'Your school and your photos are private. Show this one to a grown-up.' },
  ];
  const scene = $('#ts-scene'), tap = $('.tap'), stop = $('.stop'), say = $('#ts-say'), next = $('#ts-next'), S = [['puffs', 150, 0.95], ['afro', 330, 1.05], ['cap', 515, 0.98], ['fox', 800, 1.02]];
  scene.innerHTML = `<svg viewBox="0 0 900 400"><path fill="${C.mid}" d="M-900 400V330Q-200 250 200 320T900 300T1600 320V400Z"/>${tree(40, 390, 1.6, C.forest)}${S.slice(0, 3).map(([n, x, s]) => `<g transform="translate(${x} 394) scale(${s})">${kid(n)}</g>`).join('')}<g class="foxy">${kid('fox')}</g></svg>`;
  const crew = troupe(scene), foxy = $('.foxy', scene); let i = 0, mood = 0, hide = 0, fx = 0, c = 0, right = 0;
  const pose = () => crew.forEach((k, n) => { const o = dance(c, n); if (n < 3) { o.x = mix(o.x, 0.9, mood ? 0 : 1); if (mood > 0) { const h = Math.abs(Math.sin(c * 5.5 + n)); o.jump = h * 30; o.l = 160; o.r = 160; o.mouth = 1; } else if (mood < 0) { o.worry = 1; o.l = 20; o.r = 166; o.tilt = 6; } } else { o.x = -0.8; o.l = 40 + Math.sin(c * 6) * 12; if (hide) { o.worry = 1; o.shut = 0; } } act(k, o); });
  const place = () => T(foxy, `translate(${730 + fx * 420} 394) scale(${1.02})`);
  const show = () => { const m = M[i]; $('#ts-from').textContent = m.from; $('#ts-msg').textContent = m.text; say.innerHTML = ''; next.hidden = true; [tap, stop].forEach((b) => { b.disabled = false; b.setAttribute('aria-pressed', 'false'); }); mood = 0; hide = m.safe ? 1 : 0; if (still) { fx = hide; place(); pose(); } };
  const answer = (t) => { const m = M[i], ok = t === m.safe; if (ok) right++; mood = ok ? 1 : -1; if (ok) hide = 1; [tap, stop].forEach((b) => { b.disabled = true; }); (t ? tap : stop).setAttribute('aria-pressed', 'true'); const b = document.createElement('b'); b.textContent = ok ? 'Yes, that is right.' : m.safe ? 'This one was safe.' : 'Stop on this one.'; say.replaceChildren(b, i === M.length - 1 ? `${m.why} You got ${right} out of ${M.length}.` : m.why); next.textContent = i === M.length - 1 ? 'Play again' : 'Next message'; next.hidden = false; next.focus({ preventScroll: true }); if (still) { fx = hide; place(); pose(); } };
  tap.onclick = () => answer(true); stop.onclick = () => answer(false); next.onclick = () => { i = (i + 1) % M.length; if (!i) right = 0; show(); tap.focus({ preventScroll: true }); };
  show(); fx = hide; place(); pose(); live(scene, (dt) => { c += dt; fx += (hide - fx) * Math.min(1, dt * 4); place(); pose(); });
}
