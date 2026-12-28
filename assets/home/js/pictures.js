/* The six Timbuktu Bridge modules, each drawn with 96 seeds. Points run from about -0.65 to 0.65. */
const arc = (cx, cy, r, a, b, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const t = a + (b - a) * i / n; return [cx + Math.cos(t) * r, cy + Math.sin(t) * r]; }), pi = Math.PI;
  const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]];
  const SH = [
    [box(-0.46, -0.08, 0.92, 0.66), [[-0.3, -0.12], ...arc(0, -0.34, 0.3, pi, 2 * pi), [0.3, -0.12]], arc(0, 0.17, 0.075, 0, 2 * pi), [[0, 0.3], [0, 0.4]]],
    [box(-0.42, -0.42, 0.84, 0.84), ...[-0.24, 0, 0.24].flatMap((p) => [[[p, -0.5], [p, -0.62]], [[p, 0.5], [p, 0.62]], [[-0.5, p], [-0.62, p]], [[0.5, p], [0.62, p]]]), [[-0.27, 0.2], [-0.12, -0.2], [0.03, 0.2]], [[-0.2, 0.07], [-0.04, 0.07]], [[0.21, -0.2], [0.21, 0.2]]],
    [-0.4, 0, 0.4].flatMap((y) => [[[-0.58, y], [-0.48, y + 0.11], [-0.28, y - 0.13]], [[-0.08, y], [0.58, y]]]),
    [0.3, 0.56, 0.42, 0.78, 1.04].flatMap((h, i) => [[[-0.6 + i * 0.27, 0.5], [-0.6 + i * 0.27, 0.5 - h]], [[-0.49 + i * 0.27, 0.5], [-0.49 + i * 0.27, 0.5 - h]]]),
    [[[-0.32, -0.32], [-0.64, 0], [-0.32, 0.32]], [[0.13, -0.46], [-0.13, 0.46]], [[0.32, -0.32], [0.64, 0], [0.32, 0.32]]],
    [[[-0.5, 0.5], [-0.42, 0.2], [0.28, -0.5], [0.5, -0.28], [-0.2, 0.42], [-0.5, 0.5]], [[-0.42, 0.2], [-0.2, 0.42]], [[0.13, -0.35], [0.35, -0.13]], [[0, 0.56], ...arc(0.16, 0.5, 0.1, pi, 2 * pi, 6), ...arc(0.38, 0.5, 0.12, pi, 0, 6), [0.6, 0.46]]],
  ];
const N = 96;
const sample = (ls) => { const seg = []; let L = 0; ls.forEach((l) => l.slice(1).forEach((p, i) => { const d = Math.hypot(p[0] - l[i][0], p[1] - l[i][1]); if (d) { seg.push([l[i], p, d, L]); L += d; } })); return Array.from({ length: N }, (_, k) => { const t = (k + 0.5) / N * L, s = seg.find((e) => t <= e[3] + e[2]) || seg.at(-1), u = (t - s[3]) / s[2]; return [s[0][0] + (s[1][0] - s[0][0]) * u, s[0][1] + (s[1][1] - s[0][1]) * u]; }); };
export const PICTURES = SH.map(sample);

/* the six ways to work with TRAN, drawn the same way */
const pi2 = Math.PI, ring = (cx, cy, r) => Array.from({ length: 21 }, (_, i) => [cx + Math.cos(i / 20 * 2 * pi2) * r, cy + Math.sin(i / 20 * 2 * pi2) * r]);
export const WAYS = {
  school: [[[-0.62, -0.12], [0, -0.42], [0.62, -0.12], [0, 0.16], [-0.62, -0.12]], [[-0.36, 0.04], [-0.36, 0.34], [0, 0.48], [0.36, 0.34], [0.36, 0.04]], [[0.62, -0.12], [0.62, 0.34]]],
  town: [ring(-0.32, 0.36, 0.15), ring(0.34, 0.24, 0.15), [[-0.17, 0.34], [-0.17, -0.42], [0.49, -0.54], [0.49, 0.22]], [[-0.17, -0.24], [0.49, -0.36]]],
  shirt: [[[-0.2, -0.48], [-0.6, -0.26], [-0.46, 0], [-0.3, -0.08], [-0.3, 0.52], [0.3, 0.52], [0.3, -0.08], [0.46, 0], [0.6, -0.26], [0.2, -0.48], [0.1, -0.36], [-0.1, -0.36], [-0.2, -0.48]], ring(0, 0.1, 0.13)],
  partner: [[[-0.56, 0.5], [-0.56, 0.2], [-0.2, 0.2], [-0.2, -0.08], [0.16, -0.08], [0.16, -0.36], [0.52, -0.36], [0.52, 0.5], [-0.56, 0.5]], [[-0.5, -0.1], [-0.06, -0.46]], [[-0.26, -0.5], [-0.06, -0.46], [-0.08, -0.26]]],
  general: [[[-0.54, -0.44], [0.54, -0.44], [0.54, 0.22], [-0.06, 0.22], [-0.32, 0.52], [-0.32, 0.22], [-0.54, 0.22], [-0.54, -0.44]], ring(-0.26, -0.11, 0.05), ring(0, -0.11, 0.05), ring(0.26, -0.11, 0.05)],
};
Object.keys(WAYS).forEach((k) => { WAYS[k] = sample(WAYS[k]); });

/* seeds as SVG: .sown moves each one from a scatter at the foot of the picture into place */
export function seedPicture(points, colors, size = 480) {
  const id = 'g' + Math.random().toString(36).slice(2, 8), s = size * 0.56, r = size * 0.0225;
  return `<svg viewBox="${-size / 2} ${-size / 2} ${size} ${size}" aria-hidden="true"><defs><radialGradient id="${id}" cx=".36" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".65" stop-opacity="0"/><stop offset="1" stop-opacity=".4"/></radialGradient></defs>${points.map((p, i) => { const a = i * 2.4, d = Math.sqrt((i % 48) / 48) * size * 0.3; return `<g class="sd" style="--x:${(p[0] * s).toFixed(1)}px;--y:${(p[1] * s).toFixed(1)}px;--a:${(Math.cos(a) * d).toFixed(1)}px;--b:${(size * 0.3 + Math.sin(a) * d * 0.35).toFixed(1)}px;--w:${((p[0] + 0.7) * 0.45).toFixed(2)}s"><circle r="${r}" fill="${colors[i % colors.length]}"/><circle r="${r}" fill="url(#${id})"/></g>`; }).join('')}</svg>`;
}
