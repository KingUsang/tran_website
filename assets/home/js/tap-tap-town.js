import { $, still } from './site.js';

/* tap or stop: four messages to talk through together */
{ const M = [
    { from: 'Unknown sender', text: 'You won a free tablet! Tap here now!', safe: false, why: 'You cannot win a prize you never entered for. A stranger in a hurry is a warning sign.' },
    { from: 'Grandma', text: 'Dinner is ready. Come and wash your hands!', safe: true, why: 'You know Grandma, and she is not asking for anything secret.' },
    { from: 'GameHelper99', text: 'Tell me your password and I will fix your game.', safe: false, why: 'A password is a secret. Nobody who wants to help you needs it.' },
    { from: 'New friend', text: 'Which school do you go to? Send me a photo.', safe: false, why: 'Your school and your photos are private. Show this one to a grown-up.' },
  ];
  const tap = $('.tap'), stop = $('.stop'), say = $('#ts-say'), next = $('#ts-next');
  let i = 0, right = 0;
  const show = () => { const m = M[i]; $('#ts-from').textContent = m.from; $('#ts-msg').textContent = m.text; say.innerHTML = ''; next.hidden = true; [tap, stop].forEach((b) => { b.disabled = false; b.setAttribute('aria-pressed', 'false'); }); };
  const answer = (t) => { const m = M[i], ok = t === m.safe; if (ok) right++; [tap, stop].forEach((b) => { b.disabled = true; }); (t ? tap : stop).setAttribute('aria-pressed', 'true'); const b = document.createElement('b'); b.textContent = ok ? 'Yes, that is right.' : m.safe ? 'This one was safe.' : 'Stop on this one.'; say.replaceChildren(b, i === M.length - 1 ? `${m.why} You got ${right} out of ${M.length}.` : m.why); next.textContent = i === M.length - 1 ? 'Play again' : 'Next message'; next.hidden = false; next.focus({ preventScroll: true }); };
  tap.onclick = () => answer(true); stop.onclick = () => answer(false); next.onclick = () => { i = (i + 1) % M.length; if (!i) right = 0; show(); tap.focus({ preventScroll: true }); };
  $('#ts-go').onclick = () => { $('.ts-phone').scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' }); (next.hidden ? tap : next).focus({ preventScroll: true }); };
  show();
}
