/* Tap Tap Town: a cartoon street where a bait message turns up and the town handles it.
   The three children are drawn after the concept picture in TRAN's guide. They are stand-ins:
   replace kid() with the final character art when it is ready. */
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), seg = (t, a, b) => cl((t - a) / (b - a));
const smooth = (u) => u * u * (3 - 2 * u), back = (u) => 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2;
let uid = 0;

/* the drawing kit: colours, buildings, characters and the way they move */
export function townKit(col) {
  const C = Object.fromEntries(['ink', 'mint', 'deep', 'sun', 'clay', 'blue', 'pink', 'lilac', 'plum', 'cream', 'leaf', 'mid', 'forest'].map((n) => [n, col(n)]));
  const eye = (x, y, r, lid) => { const id = 'eye' + uid++; return `<circle cx="${x}" cy="${y}" r="${r + 7}" fill="${lid}"/><clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><g clip-path="url(#${id})"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><g class="pupil" data-r="${r}"><circle cx="${x}" cy="${y}" r="${r * 0.52}" fill="${C.ink}"/><circle cx="${x + r * 0.18}" cy="${y - r * 0.2}" r="${r * 0.16}" fill="#fff"/></g><g class="lid" data-r="${r}"><rect x="${x - r - 1}" y="${y - 3 * r - 2}" width="${2 * r + 2}" height="${2 * r + 3}" fill="${lid}"/><path d="M${x - r * 0.66} ${y - 2 * r + r * 0.12}q${r * 0.66} ${r * 0.62} ${r * 1.32} 0" fill="none" stroke="${lid === C.deep || lid === C.plum ? C.cream : C.ink}" stroke-width="${r * 0.2}" stroke-linecap="round"/></g><ellipse class="cheek" data-r="${r}" cx="${x}" cy="${y + 2.3 * r}" rx="${r * 1.5}" ry="${r}" fill="${lid}"/></g>`; };
  const door = (x, w, h, a, b) => `<path fill="${b}" d="M${x - w / 2 - 9} 0V${-h}a${w / 2 + 9} ${w / 2 + 9} 0 0 1 ${w + 18} 0V0Z"/><path fill="${a}" d="M${x - w / 2} 0V${-h}a${w / 2} ${w / 2} 0 0 1 ${w} 0V0Z"/><circle cx="${x + w / 4}" cy="${-h * 0.5}" r="5" fill="${C.sun}"/>`;
  const arch = (x, y, w, h, f) => `<path fill="${f}" d="M${x} ${y}v${-h}a${w / 2} ${w / 2} 0 0 1 ${w} 0v${h}Z"/>`;
  const side = (x, h, w) => `<rect x="${x}" y="${-h}" width="${w}" height="${h}" fill="#07120D" opacity=".13"/>`;
  // every building stands on y = 0 and grows upward
  const B = {
    tower: `<path fill="${C.cream}" d="M22 -330a73 78 0 0 1 146 0Z"/><path fill="#07120D" opacity=".1" d="M112 -406a73 78 0 0 1 56 76h-36c0-34-8-60-20-76Z"/><path stroke="${C.clay}" stroke-width="9" stroke-linecap="round" d="M95 -408v-34"/><circle cx="95" cy="-446" r="11" fill="${C.clay}"/><rect y="-334" width="190" height="334" rx="8" fill="${C.pink}"/>${side(148, 334, 42)}<rect x="-10" y="-346" width="210" height="26" rx="13" fill="${C.clay}"/>${eye(58, -258, 27, C.plum)}${eye(126, -258, 27, C.plum)}${rep(3, (i) => arch(22 + i * 52, -140, 38, 34, C.cream))}<rect x="-6" y="-134" width="202" height="16" rx="8" fill="${C.clay}"/>${door(95, 54, 58, C.plum, C.cream)}`,
    shop: `<path fill="${C.deep}" d="M-10 -214L125 -300L260 -214Z"/><rect y="-216" width="250" height="216" fill="${C.clay}"/>${side(204, 216, 46)}${eye(84, -172, 23, C.deep)}${eye(150, -172, 23, C.deep)}<rect x="22" y="-92" width="118" height="66" rx="8" fill="${C.cream}"/>${['pink', 'leaf', 'blue'].map((c, i) => `<circle cx="${50 + i * 31}" cy="-52" r="12" fill="${C[c]}"/>`).join('')}${rep(6, (i) => `<path fill="${i % 2 ? '#fff' : C.plum}" d="M${10 + i * 24} -126h24v24a12 12 0 0 1-24 0Z"/>`)}${door(196, 46, 66, C.sun, C.deep)}`,
    phone: `<rect y="-470" width="200" height="500" rx="34" fill="${C.plum}"/><rect x="14" y="-452" width="172" height="452" rx="22" fill="#5A34A8"/><rect x="70" y="-452" width="60" height="16" rx="8" fill="${C.plum}"/>${eye(62, -368, 32, C.leaf)}${eye(138, -368, 32, C.leaf)}${rep(9, (i) => `<rect x="${30 + (i % 3) * 50}" y="${-288 + Math.floor(i / 3) * 52}" width="40" height="40" rx="11" fill="${[C.sun, C.pink, C.leaf, C.cream, C.clay, C.sun, C.pink, C.leaf, C.cream][i]}"/>`)}`,
    lodge: `<path fill="${C.leaf}" d="M12 -290C12 -352 50 -372 80 -412C110 -372 148 -352 148 -290Z"/><path fill="#07120D" opacity=".12" d="M80 -412C110 -372 148 -352 148 -290h-34c0-50-14-84-34-122Z"/><circle cx="80" cy="-418" r="10" fill="${C.pink}"/><rect y="-294" width="160" height="294" fill="${C.cream}"/>${side(126, 294, 34)}<rect x="-8" y="-304" width="176" height="22" rx="11" fill="${C.forest}"/>${eye(48, -236, 23, C.clay)}${eye(108, -236, 23, C.clay)}${arch(30, -20, 36, 90, C.forest)}${arch(92, -20, 36, 90, C.forest)}`,
    gable: `<path fill="${C.pink}" d="M-14 -236L105 -372L224 -236Z"/><path fill="#07120D" opacity=".12" d="M105 -372L224 -236h-52Z"/><rect x="152" y="-372" width="30" height="80" fill="${C.clay}"/><rect y="-238" width="210" height="238" fill="${C.blue}"/>${side(166, 238, 44)}${eye(68, -184, 27, C.sun)}${eye(138, -184, 27, C.sun)}${door(62, 54, 60, C.pink, C.cream)}<rect x="112" y="-98" width="74" height="58" rx="8" fill="${C.cream}"/><path stroke="${C.blue}" stroke-width="7" d="M149 -98v58M112 -69h74"/>`,
    bell: `<path fill="${C.clay}" d="M-12 -432L75 -516L162 -432Z"/><rect y="-434" width="150" height="434" fill="${C.forest}"/>${side(114, 434, 36)}${arch(24, -300, 102, 66, C.deep)}<g class="bell"><path fill="${C.sun}" d="M75 -406c22 0 26 22 28 46l12 24H35l12-24c2-24 6-46 28-46Z"/><circle cx="75" cy="-330" r="10" fill="${C.clay}"/></g><rect x="-8" y="-302" width="166" height="20" rx="10" fill="${C.leaf}"/>${eye(46, -228, 22, C.leaf)}${eye(104, -228, 22, C.leaf)}${door(75, 50, 78, C.sun, C.leaf)}`,
    school: `<rect x="10" y="-236" width="260" height="190" rx="18" fill="${C.ink}"/><rect x="24" y="-222" width="232" height="164" rx="8" fill="${C.leaf}"/>${eye(98, -148, 28, C.forest)}${eye(180, -148, 28, C.forest)}<path fill="${C.cream}" d="M-8 0l14-48h268l14 48Z"/>${rep(8, (i) => `<rect x="${26 + i * 29}" y="-34" width="21" height="14" rx="4" fill="${C.forest}"/>`)}`,
  };
  // a child stands on y = 0; arms hang down and turn at the shoulder
  const KIDS = {
    puffs: { skin: '#A9653B', dark: '#8A4C28', hair: '#2B1610', top: C.plum, cuff: '#5A34A8', strap: C.pink, leg: C.blue, shoe: C.pink },
    afro: { skin: '#9A5730', dark: '#7C421F', hair: '#3A1D10', top: '#FFB000', cuff: '#E08E00', strap: C.plum, leg: '#1E3A6E', shoe: C.clay },
    mama: { skin: '#8A4B28', dark: '#6A3517', hair: '#24120B', top: C.forest, cuff: C.leaf, strap: C.sun, leg: C.forest, shoe: C.sun },
    fox: { skin: '#F0742C', dark: '#C9531A', hair: '#8F3510', top: '#33404F', cuff: '#222C37', strap: '#222C37', leg: '#222C37', shoe: '#F7E3CF' },
    cap: { skin: '#8E4F2B', dark: '#6F3A1B', hair: '#24120B', top: '#7B4BD6', cuff: C.plum, strap: C.leaf, leg: C.deep, shoe: '#fff' },
  };
  const arm = (k, sx, s) => `<g transform="translate(${sx} -136)"><g class="arm" data-s="${s}"><path d="M0 4V46" stroke="${k.top}" stroke-width="27" stroke-linecap="round"/><path d="M-13.5 50h27" stroke="${k.cuff}" stroke-width="9"/><circle cy="68" r="14" fill="${k.skin}"/><circle cx="${s * 11}" cy="62" r="6" fill="${k.skin}"/></g></g>`;
  const kidEye = (x, k) => { const id = 'eye' + uid++; return `<clipPath id="${id}"><ellipse cx="${x}" cy="-222" rx="14" ry="16"/></clipPath><g clip-path="url(#${id})"><ellipse cx="${x}" cy="-222" rx="14" ry="16" fill="#fff"/><g class="pupil" data-r="13"><circle cx="${x}" cy="-222" r="9.5" fill="#1C0D07"/><circle cx="${x + 3.5}" cy="-226" r="3.2" fill="#fff"/></g><rect class="lid" data-r="16" x="${x - 15}" y="-272" width="30" height="33" fill="${k.dark}"/></g>`; };
  const kid = (n) => { const k = KIDS[n];
    const behind = { puffs: `<circle cx="-47" cy="-262" r="33" fill="${k.hair}"/><circle cx="47" cy="-262" r="33" fill="${k.hair}"/><circle cx="-33" cy="-250" r="9" fill="${C.pink}"/><circle cx="33" cy="-250" r="9" fill="${C.pink}"/>`, afro: `<g fill="${k.hair}"><circle cy="-252" r="62"/><circle cx="-50" cy="-240" r="27"/><circle cx="50" cy="-240" r="27"/><circle cx="-40" cy="-280" r="28"/><circle cx="40" cy="-280" r="28"/><circle cy="-300" r="28"/></g><g fill="#fff" opacity=".1"><circle cx="-24" cy="-296" r="13"/><circle cx="10" cy="-306" r="9"/></g>`, cap: `<path fill="${k.hair}" d="M-51 -206V-250H51V-206Z"/>`, mama: `<path fill="${C.sun}" d="M-52 -240C-74 -300 -40 -352 6 -346C58 -350 74 -296 52 -240Z"/><path fill="${C.clay}" d="M-60 -276C-30 -318 34 -326 64 -290C40 -306 -20 -300 -56 -258Z"/><circle cx="26" cy="-338" r="24" fill="${C.clay}"/>`, fox: `<path fill="${k.skin}" d="M-47 -240L-56 -316Q-22 -300 -10 -268ZM47 -240L56 -316Q22 -300 10 -268Z"/><path fill="${k.hair}" d="M-42 -262L-48 -298Q-28 -288 -22 -268ZM42 -262L48 -298Q28 -288 22 -268Z"/>` }[n];
    const front = { puffs: `<path fill="${k.hair}" d="M-49 -224C-50 -272 -26 -280 0 -280S50 -272 49 -224C36 -248 18 -258 0 -258S-36 -248 -49 -224Z"/><g fill="none" stroke="${C.pink}" stroke-width="7"><circle cx="-19" cy="-221" r="20"/><circle cx="19" cy="-221" r="20"/></g>`, afro: `<path fill="${k.hair}" d="M-49 -226C-52 -276 -22 -278 0 -278S52 -276 49 -226C42 -246 32 -254 18 -252S-8 -262 -22 -252S-44 -244 -49 -226Z"/>`, cap: `<path fill="${C.plum}" d="M-54 -244C-54 -294 -28 -304 0 -304S54 -294 54 -244Z"/><path fill="#5A34A8" d="M-56 -238C-34 -258 40 -260 76 -240C82 -234 78 -228 70 -230C36 -242 -22 -242 -50 -230C-58 -228 -62 -234 -56 -238Z"/><circle cy="-304" r="7" fill="${C.leaf}"/>`, mama: `<path fill="${C.sun}" d="M-52 -238C-54 -284 -26 -292 0 -292S54 -284 52 -238C30 -262 -30 -262 -52 -238Z"/><circle cx="-51" cy="-194" r="8" fill="${C.leaf}"/><circle cx="51" cy="-194" r="8" fill="${C.leaf}"/>`, fox: `<path fill="#F7E3CF" d="M-48 -206C-34 -210 -16 -208 0 -196C16 -208 34 -210 48 -206C44 -178 24 -164 0 -164S-44 -178 -48 -206Z"/><path d="M-13 -184Q4 -168 20 -188" fill="none" stroke="#3A1D10" stroke-width="5" stroke-linecap="round"/><ellipse cy="-203" rx="10" ry="7.5" fill="#1C0D07"/><path fill="${k.skin}" d="M-37 -243L-4 -232V-225L-37 -231ZM37 -243L4 -232V-225L37 -231Z"/>` }[n];
    const extra = n === 'fox' ? `<g class="tail"><path fill="${k.skin}" d="M20 -60C70 -50 116 -70 108 -128C104 -160 78 -168 70 -160C84 -120 60 -92 20 -92Z"/><path fill="#F7E3CF" d="M108 -128C104 -160 78 -168 70 -160C74 -148 74 -138 71 -130Z"/></g>` : '', gown = n === 'mama' ? `<path fill="${k.top}" d="M-38 -110H38L54 -16Q0 2 -54 -16Z"/><path fill="${C.leaf}" d="M-51 -32L-54 -16Q0 2 54 -16L51 -32Q0 -14 -51 -32Z"/>` : '';
    return `<g class="kid">${extra}<rect x="-27" y="-58" width="23" height="54" rx="8" fill="${k.leg}"/><rect x="4" y="-58" width="23" height="54" rx="8" fill="${k.leg}"/><path fill="${k.shoe}" d="M-37 0a14 14 0 0 1 14-15h20V0ZM37 0a14 14 0 0 0-14-15H3V0Z"/><path fill="${k.top}" d="M-40 -48V-124a28 28 0 0 1 28-28H12a28 28 0 0 1 28 28V-48Q0 -38 -40 -48Z"/><path fill="${k.cuff}" d="M-40 -58V-48Q0 -38 40 -48V-58Q0 -48 -40 -58Z"/><path stroke="${k.strap}" stroke-width="11" fill="none" d="${n === 'mama' ? 'M-24 -150Q0 -116 24 -150' : 'M-24 -150V-84M24 -150V-84'}"/>${gown}${arm(k, -39, -1)}${arm(k, 39, 1)}
      <g class="head">${behind}<circle cx="-50" cy="-216" r="11" fill="${k.dark}"/><circle cx="50" cy="-216" r="11" fill="${k.dark}"/><rect x="-13" y="-172" width="26" height="24" rx="10" fill="${k.dark}"/><path fill="${k.skin}" d="M-49 -226C-49 -262 -26 -272 0 -272S49 -262 49 -226C49 -186 26 -164 0 -164S-49 -186 -49 -226Z"/>${kidEye(-19, k)}${kidEye(19, k)}<g fill="#FF7FA6" opacity=".38"><circle cx="-33" cy="-196" r="9"/><circle cx="33" cy="-196" r="9"/></g><path d="M-6 -204q6 6 12 0" fill="none" stroke="${k.dark}" stroke-width="5" stroke-linecap="round"/><g class="brows" fill="none" stroke="${k.hair}" stroke-width="6" stroke-linecap="round"><path d="M-30 -245q11 -7 21 -1M9 -246q10 -6 21 1"/></g><g class="smile"><path fill="#4A1010" d="M-18 -192H18C16 -176 8 -171 0 -171S-16 -176 -18 -192Z"/><path fill="#fff" d="M-16 -192H16V-187H-16Z"/><path fill="#FF6B6B" d="M-10 -175q10 -8 20 0q-10 7 -20 0Z"/></g><ellipse class="gasp" cy="-182" rx="8" ry="10" fill="#4A1010"/>${front}</g></g>`; };
  const cast = (x, y, z) => ['cap', 'puffs', 'afro'].map((n, i) => `<g transform="translate(${x + [-116, 120, 0][i] * z} ${y - [14, 14, 0][i]}) scale(${z * [0.95, 0.86, 1.02][i]})">${kid(n)}</g>`).join('');
  const put = (k, x, i) => `<g transform="translate(${x} 640)"><g class="bld" data-i="${i}">${B[k]}</g></g>`;
  const tree = (x, y, s, f) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-7" y="-60" width="14" height="60" fill="${C.plum}"/><g class="leafy"><circle cy="-104" r="48" fill="${f}"/><circle cx="-34" cy="-74" r="32" fill="${f}"/><circle cx="36" cy="-76" r="30" fill="${f}"/><circle cx="-14" cy="-118" r="13" fill="#fff" opacity=".28"/></g></g>`;
  const cloud = (f) => `<path fill="${f}" d="M-96 30a34 34 0 0 1 6-66a52 52 0 0 1 94-22a42 42 0 0 1 70 30a30 30 0 0 1 16 58Z"/>`;
  const note = '<path d="M-6 14V-26L22 -32V8" fill="none" stroke="currentColor" stroke-width="7" stroke-linejoin="round"/><ellipse cx="-14" cy="15" rx="12" ry="9" fill="currentColor"/><ellipse cx="14" cy="9" rx="12" ry="9" fill="currentColor"/>';

  const q = (s, r) => [...r.querySelectorAll(s)], T = (e, v) => e.setAttribute('transform', v);
  const crew = (root) => q('.bld', root).map((g) => { const e = q('.pupil', g); return { g, i: +g.dataset.i, pupils: e, lids: q('.lid', g), cheeks: q('.cheek', g), at: g.parentNode.getAttribute('transform').match(/[\d.]+/)[0] * 1 }; });
  const troupe = (root) => q('.kid', root).map((g, i) => ({ g, i, head: q('.head', g)[0], arms: q('.arm', g), pupils: q('.pupil', g), lids: q('.lid', g), cheeks: [], smile: q('.smile', g)[0], gasp: q('.gasp', g)[0], brows: q('.brows', g)[0] }));
  // o: look x/y, shut, left and right arm angles, head tilt, jump, mouth open 0-1, worried
  const act = (k, o) => { face(k, o.x, o.y, o.shut, 0); T(k.arms[0], `rotate(${o.l})`); T(k.arms[1], `rotate(${-o.r})`); T(k.head, `translate(0 ${o.dip || 0}) rotate(${o.tilt} 0 -165)`); T(k.g, `translate(0 ${-o.jump}) scale(${2 - o.sq} ${o.sq})`); k.smile.style.display = o.worry ? 'none' : ''; k.gasp.style.display = o.worry ? '' : 'none'; T(k.smile, `translate(0 ${-192 * (1 - o.mouth)}) scale(1 ${o.mouth})`); T(k.brows, `translate(0 ${o.worry ? -7 : 0})`); };
  const mix = (a, b, u) => a + (b - a) * u, dance = (c, i) => { const b = Math.sin(c * Math.PI * 2 + i * 2.1); return { x: Math.sin(c * 0.7 + i) * 0.6, y: 0, shut: blink(c, i + 3), l: 26 + b * 16, r: 26 - b * 16, tilt: b * 4, jump: 0, sq: 1 + Math.sin(c * Math.PI * 4) * 0.012, mouth: 0.65 + 0.35 * Math.abs(Math.sin(c * 5 + i)), worry: 0 }; };
  const face = (b, lx, ly, shut, joy) => { b.pupils.forEach((p) => { const r = p.dataset.r * 0.4; T(p, `translate(${lx * r} ${ly * r})`); }); b.lids.forEach((l) => T(l, `translate(0 ${shut * 2 * l.dataset.r + 1})`)); b.cheeks.forEach((c) => T(c, `translate(0 ${-joy * c.dataset.r * 0.75})`)); };
  const blink = (t, i) => { const u = (t + i * 1.37) % 3.9; return u < 0.16 ? Math.sin(u / 0.16 * Math.PI) : 0; };
  const hop = (t, i, a) => { const u = Math.sin(t * Math.PI * 2 + (i % 2) * Math.PI); return `scale(${1 - u * a * 0.5} ${1 + u * a})`; };

  return { C, B, kid, cast, put, tree, cloud, note, eye, q, T, crew, troupe, act, mix, dance, face, blink, hop };
}

export function makeTown(big, mini, { live, onStill, isStill, col, night }) {
  const { C, B, kid, cast, put, tree, cloud, note, eye, q, T, crew, troupe, act, mix, dance, face, blink, hop } = townKit(col);
  const N = night, hill = N ? ['#4A2A92', '#3A1E7A'] : ['#F2A81D', '#E0921A'], dark = N ? C.cream : C.ink;
  if (big) big.innerHTML = `<svg viewBox="40 0 1610 740" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Three children sing in a cartoon town. A strange message drops in on a fishing hook. They hold up their hands to stop, the houses close their windows, they call a grown-up, and the message is pulled away.">
    <circle cx="1030" cy="430" r="250" fill="${N ? '#4A2A92' : '#FFE08A'}"/><circle cx="1030" cy="430" r="178" fill="${C.cream}"/>${N ? rep(34, (i) => `<circle class="star" cx="${(i * 397) % 1640}" cy="${20 + (i * 151) % 330}" r="${2 + i % 3 * 1.4}" fill="${C.cream}"/>`) : ''}
    <g class="drift">${[[190, 150, 1], [640, 70, 0.7], [1400, 120, 0.9]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})">${cloud(N ? '#6C49B8' : C.cream)}</g>`).join('')}</g>
    <g transform="scale(1.07 1)"><path fill="${hill[0]}" d="M0 640V420Q180 300 380 400T820 390T1240 380T1600 350V640Z"/>
    <path fill="${hill[1]}" d="M0 640V520Q240 420 470 500T980 480T1600 470V640Z"/></g>
    ${tree(238, 640, 1.25, C.forest)}${tree(890, 640, 1.1, C.mid)}${tree(1152, 640, 1.35, C.forest)}${tree(1500, 640, 1.2, C.mid)}
    ${put('tower', 58, 0)}${put('phone', 520, 2)}${put('lodge', 728, 3)}${put('shop', 256, 1)}${put('gable', 1176, 5)}${put('bell', 1390, 6)}${put('school', 1522, 7)}
    <rect y="636" width="1700" height="110" fill="${C.ink}"/><rect y="636" width="1700" height="16" fill="${C.leaf}"/>${rep(14, (i) => `<rect x="${20 + i * 120}" y="692" width="62" height="10" rx="5" fill="${C.sun}"/>`)}
    <g class="notes">${rep(7, () => `<g class="note" opacity="0">${note}</g>`)}</g>
    <g class="sign" transform="translate(664 640)"><rect x="-120" y="-70" width="18" height="76" fill="${C.plum}"/><rect x="102" y="-70" width="18" height="76" fill="${C.plum}"/><g class="board"><rect x="-172" y="-228" width="344" height="168" rx="24" fill="${C.ink}"/><rect class="face" x="-160" y="-216" width="320" height="144" rx="15" fill="${C.cream}"/><g class="words" text-anchor="middle" fill="${C.ink}" font-family="Bricolage,sans-serif" font-weight="700" font-size="56"><text y="-153"></text><text y="-97"></text></g></g></g>
    <g class="cast">${cast(1030, 704, 1.04)}</g><g class="bait"><path class="line" stroke="${dark}" stroke-width="5" fill="none"/><g class="catch"><path fill="none" stroke="${dark}" stroke-width="8" stroke-linecap="round" d="M0 -78V-46a17 17 0 1 1-32 -8"/><rect x="-78" y="-34" width="156" height="104" rx="12" fill="#fff"/><path fill="${C.lilac}" d="M-78 58L-14 10H14L78 58a12 12 0 0 1-12 12H-66a12 12 0 0 1-12-12Z"/><path fill="${C.pink}" d="M-76 -28Q0 62 76 -28Q72 -34 66 -34H-66Q-72 -34 -76 -28Z"/><g class="lure"><circle cx="0" cy="14" r="36" fill="${C.clay}"/><text y="22" text-anchor="middle" font-family="Bricolage,sans-serif" font-weight="700" font-size="25" fill="#fff">Free!</text></g></g><g class="sneak">${cloud(N ? C.clay : C.plum)}</g></g>
  </svg>`;
  if (mini) mini.innerHTML = `<svg viewBox="0 0 640 640"><circle cx="330" cy="300" r="230" fill="#FFE08A"/><path fill="#F2A81D" d="M0 640V440Q180 340 380 430T640 400V640Z"/><g transform="translate(0 -84)">${put('phone', 60, 0)}${put('gable', 400, 1)}</g><rect y="550" width="640" height="120" fill="${C.leaf}"/>${cast(320, 584, 1.02)}</svg>`;

  if (mini) {
    const pals = crew(mini), minis = troupe(mini);
    const pal = (c) => { pals.forEach((b) => { face(b, Math.sin(c * 0.9), Math.cos(c * 0.6) * 0.5, blink(c, b.i), 0.35); T(b.g, `translate(95 0) ${hop(c, b.i, 0.018)} translate(-95 0)`); });
      minis.forEach((k) => { const o = dance(c, k.i); if (k.i === 2) o.r = 162 + Math.sin(c * 7) * 10; act(k, o); }); };
    pal(1.45); live(mini, (dt, c) => pal(c));
  }
  if (!big) return;
  const one = (s) => big.querySelector(s), town = crew(big), kids = troupe(big);
  // sign: [from second, line one, line two, colour]
  const SIGN = [[0, 'Hello,', 'town!', 'cream'], [4.6, 'Who sent', 'that?', 'sun'], [7.4, 'Stop.', 'Don’t tap.', 'pink'], [10.2, 'Tell a', 'grown-up.', 'lilac'], [13.4, 'Safe!', 'Well done.', 'leaf']], LOOP = 18;
  const words = q('.words text', big), board = one('.board'), plate = one('.face'), bait = one('.bait'), hook = one('.catch'), line = one('.line'), sneak = one('.sneak'), lure = one('.lure'), bell = one('.bell'), notes = q('.note', big), drift = one('.drift'), leaves = q('.leafy', big);
  const NC = N ? ['sun', 'pink', 'leaf', 'sun', 'pink', 'leaf', 'sun'] : ['plum', 'blue', 'forest', 'plum', 'blue', 'forest', 'plum']; notes.forEach((n, i) => { n.style.color = C[NC[i]]; });
  let said = -1;
  const draw = (t, clock) => {
    let k = 0; SIGN.forEach((s, i) => { if (t >= s[0]) k = i; });
    if (k !== said) { said = k; words[0].textContent = SIGN[k][1]; words[1].textContent = SIGN[k][2]; plate.setAttribute('fill', C[SIGN[k][3]]); }
    const flip = back(seg(t, SIGN[k][0], SIGN[k][0] + 0.45)); T(board, `translate(0 -144) scale(1 ${flip}) translate(0 144)`);
    // the cloud slides in, lowers the bait, then flees with it
    const inn = smooth(seg(t, 3.4, 5)), out = seg(t, 12.6, 13.7) ** 2, cx = 1030 + (1 - inn) * 900 + out * 900, cy = 98 + Math.sin(clock * 2) * 5;
    const drop = back(seg(t, 4.9, 5.9)) * (1 - smooth(seg(t, 12.1, 12.7))), len = 30 + drop * 95, sway = Math.sin(clock * 2.6) * 7 * drop + (t > 7.4 && t < 10 ? Math.sin(clock * 22) * 2.5 : 0);
    const a = sway * Math.PI / 180, hx = cx - Math.sin(a) * len, hy = cy + Math.cos(a) * len;
    bait.style.display = t > 3.3 && t < 13.8 ? '' : 'none'; T(sneak, `translate(${cx} ${cy}) scale(1.05)`); line.setAttribute('d', `M${cx} ${cy}L${hx} ${hy}`); T(hook, `translate(${hx} ${hy + 76}) rotate(${sway * 1.6}) scale(${0.35 + 0.65 * cl(drop)})`);
    T(lure, `translate(0 14) scale(${back(seg(t, 6, 6.5)) * (1 + Math.sin(clock * 9) * 0.06)}) translate(0 -14)`);
    const watch = seg(t, 4.2, 5) * (1 - seg(t, 13.4, 14)), joy = seg(t, 13.6, 14) * (1 - seg(t, 17.3, 17.9)), calm = 1 - watch;
    town.forEach((b) => { const dx = hx - (b.at + 95), dy = hy + 90 - 380, d = Math.hypot(dx, dy) || 1, idle = Math.sin(clock * 0.8 + b.i) * 0.7;
      const shut = Math.max(smooth(seg(t, 8.3 + b.i * 0.13, 8.55 + b.i * 0.13)) * (1 - smooth(seg(t, 13.3 + b.i * 0.05, 13.6 + b.i * 0.05))), blink(clock, b.i));
      face(b, idle * calm + dx / d * watch, 0.1 * calm + dy / d * watch, shut, joy);
      const jolt = Math.max(0, 1 - Math.abs(t - 7.5) * 5) * 0.06; T(b.g, `translate(95 0) ${hop(clock, b.i, 0.012 * calm + 0.035 * joy)} scale(1 ${1 - jolt}) translate(-95 0)`); });
    kids.forEach((k) => { const o = dance(clock, k.i), off = [-116, 120, 0][k.i], dx = (hx - 1030 - off) / 260, w = watch, halt = smooth(seg(t, 7.4 + k.i * 0.12, 7.7 + k.i * 0.12)) * (1 - smooth(seg(t, 10.1, 10.5))), call = smooth(seg(t, 10.2, 10.6)) * (1 - smooth(seg(t, 12.6, 13)));
      o.x = mix(mix(o.x, dx, w), k.i === 0 ? 1 : 1, call); o.y = mix(o.y, -0.95, w * (1 - call * 0.5)); o.worry = t > 5.2 && t < 10.2; o.tilt = mix(o.tilt, dx * 10, w); o.mouth = Math.max(o.mouth, call * (0.7 + 0.3 * Math.sin(clock * 14)));
      // the boy in front almost reaches for it, then all three hold up a hand: stop
      const reach = k.i === 2 ? smooth(seg(t, 6.3, 7)) * (1 - smooth(seg(t, 7.35, 7.55))) : 0;
      o.l = mix(o.l, 14, w); o.r = mix(mix(o.r, 14, w), 168, reach); o.l = mix(o.l, k.i === 0 ? 166 : 20, halt); o.r = mix(o.r, k.i ? 166 : 20, halt); o.r = mix(o.r, [24, 116, 166][k.i] + Math.sin(clock * 9 + k.i) * 7, call); o.l = mix(o.l, [160, 24, 24][k.i] + Math.sin(clock * 9) * 6, call);
      const hopu = Math.abs(Math.sin(clock * 5.2 + k.i * 0.7)); o.l = mix(o.l, 164 + Math.sin(clock * 10 + k.i) * 9, joy); o.r = mix(o.r, 164 - Math.sin(clock * 10 + k.i) * 9, joy); o.jump = joy * hopu * 34; o.sq = mix(o.sq, 0.95 + hopu * 0.07, joy); act(k, o); });
    T(bell, `rotate(${Math.sin(clock * 11) * 24 * seg(t, 10.2, 10.5) * (1 - seg(t, 12.2, 13))} 75 -412)`);
    notes.forEach((n, i) => { const u = (clock * 0.22 + i / 7) % 1, on = Math.max(calm * seg(t, 0, 0.6), 0), x = [130, 330, 470, 600, 820, 1210, 1390][i] + Math.sin(u * 9 + i) * 22, y = 250 - u * 190 + (i % 2) * 40; n.setAttribute('opacity', on * Math.sin(u * Math.PI)); T(n, `translate(${x} ${y}) rotate(${Math.sin(u * 8 + i) * 14}) scale(${1 + joy * 0.35})`); });
    T(drift, `translate(${Math.sin(clock * 0.12) * 60} 0)`); leaves.forEach((l, i) => T(l, `rotate(${Math.sin(clock * 1.3 + i) * 2.5} 0 -50)`));
  };
  const poster = () => draw(8.05, 8.02);
  let t = 0, clock = 0;
  draw(0.8, 1.45); if (isStill()) poster();
  live(big, (dt) => { t = (t + dt) % LOOP; clock += dt; draw(t, clock); });
  onStill.push(() => { if (isStill()) poster(); });
}
