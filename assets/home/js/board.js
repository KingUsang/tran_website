// The hero: an ayo board. Two rows of six pits, four seeds in each, sown one by one.
import * as THREE from 'three';
import { RoomEnvironment } from './RoomEnvironment.js';

const R = 0.95, D = 0.72, S = 0.25;                       // pit radius, pit depth, seed radius
const BR = (R * R + D * D) / (2 * D), CY = BR - D;        // sphere the bowl is cut from
const STORE = 1.62, HALF = 10.35, WIDE = 2.62;
const COLORS = ['#FFC42E', '#FF6B3D', '#0E4FB5'];
const PITS = [];                                          // sowing order runs around the board
for (let i = 0; i < 6; i++) PITS.push([(i - 2.5) * 2.16, 1.14]);
for (let i = 5; i >= 0; i--) PITS.push([(i - 2.5) * 2.16, -1.14]);

export function makeBoard(el, { still = false, videoSrc, posters }) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NoToneMapping;
  const canvas = renderer.domElement; canvas.setAttribute('aria-hidden', 'true'); el.append(canvas);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, 1, 100);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.32;
  const sun = new THREE.DirectionalLight('#fff6e0', 2.6); sun.position.set(-7, 14, 5); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 9, bottom: -9, near: 1, far: 40 });
  scene.add(sun, new THREE.HemisphereLight('#ffffff', '#39B030', 0.35));
  const g = new THREE.Group(); scene.add(g);

  // board: a rounded slab with holes, each hole lined with a bowl
  const shape = new THREE.Shape(), w = HALF - WIDE;
  shape.moveTo(-w, -WIDE); shape.lineTo(w, -WIDE); shape.absarc(w, 0, WIDE, -Math.PI / 2, Math.PI / 2); shape.lineTo(-w, WIDE); shape.absarc(-w, 0, WIDE, Math.PI / 2, Math.PI * 1.5);
  const hole = (x, y, r) => { const p = new THREE.Path(); p.absarc(x, y, r, 0, Math.PI * 2, true); shape.holes.push(p); };
  const SX = HALF - WIDE + 0.45;
  PITS.forEach(([x, z]) => hole(x, -z, R + 0.09)); hole(-SX, 0, STORE + 0.09); hole(SX, 0, STORE + 0.09);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.8, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.1, bevelSegments: 5, curveSegments: 48 });
  geo.rotateX(-Math.PI / 2); geo.translate(0, -0.9, 0);
  const wood = new THREE.MeshStandardMaterial({ color: '#04301A', roughness: 0.36 });
  const slab = new THREE.Mesh(geo, wood); slab.castShadow = slab.receiveShadow = true; g.add(slab);
  const bowlMat = new THREE.MeshStandardMaterial({ color: '#0B6B3A', roughness: 0.55, side: THREE.DoubleSide });
  const th = Math.asin(R / BR), bowl = new THREE.SphereGeometry(BR, 48, 20, 0, Math.PI * 2, Math.PI - th, th);
  PITS.forEach(([x, z]) => { const m = new THREE.Mesh(bowl, bowlMat); m.position.set(x, CY, z); m.receiveShadow = true; g.add(m); });

  let need = true, run = false, vis = true;

  // the two end stores are windows onto real TRAN sessions
  const vids = [];
  // fetched as blobs so the 3D textures also work inside sandboxed previews
  const blob = (u) => fetch(u).then((r) => r.blob()).then((b) => URL.createObjectURL(b)).catch(() => u);
  [-1, 1].forEach((s, i) => {
    const mat = new THREE.MeshBasicMaterial({ color: '#0B6B3A' }), m = new THREE.Mesh(new THREE.CircleGeometry(STORE + 0.02, 64), mat);
    const paintMap = (t) => { t.colorSpace = THREE.SRGBColorSpace; mat.map = t; mat.color.set('#fff'); mat.needsUpdate = true; need = true; };
    blob(posters[i]).then((u) => new THREE.TextureLoader().load(u, (t) => { if (!mat.map) paintMap(t); }));
    m.rotation.x = -Math.PI / 2; m.position.set(s * SX, -0.22, 0); g.add(m);
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(STORE + 0.01, STORE + 0.01, 0.3, 64, 1, true), bowlMat); wall.position.set(s * SX, -0.12, 0); g.add(wall);
    const v = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, crossOrigin: 'anonymous' });
    let live = false; v.addEventListener('playing', () => { if (!live) { live = true; paintMap(new THREE.VideoTexture(v)); } });
    v.load1 = () => { v.load1 = null; blob(videoSrc[i]).then((u) => { v.src = u; if (run && vis) v.play().catch(() => {}); }); };
    vids.push(v);
    vids['m' + i] = m;
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity: 0.3, color: '#0A3320' }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -0.92; floor.receiveShadow = true; scene.add(floor);

  // seeds
  const N = 48, mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(S, 28, 20), new THREE.MeshStandardMaterial({ roughness: 0.28 }), N);
  mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; g.add(mesh);
  const seeds = [], q = new THREE.Quaternion(), M = new THREE.Matrix4(), ax = new THREE.Vector3(), sc = new THREE.Vector3(1, 0.88, 1), rnd = (a) => (Math.random() - 0.5) * a;
  for (let i = 0; i < N; i++) {
    const p = Math.floor(i / 4), a = (i % 4) * Math.PI / 2 + 0.4;
    const s = { pit: p, x: Math.cos(a) * 0.34, y: -0.3, z: Math.sin(a) * 0.34, vx: 0, vy: 0, vz: 0, q: new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd(6), rnd(6), rnd(6))), fly: null };
    if (!still) s.fly = { from: [PITS[p][0] + rnd(1), 15 + rnd(2), PITS[p][1] + rnd(1)], t: -(0.35 + p * 0.09 + (i % 4) * 0.13), dur: 0.75, h: 0, drop: true };
    seeds.push(s); mesh.setColorAt(i, new THREE.Color(COLORS[p % 3]));
  }
  const step = (dt) => {
    for (const s of seeds) {
      if (s.fly) continue;
      s.vy -= 26 * dt; const f = Math.exp(-1.6 * dt); s.vx *= f; s.vz *= f;
      s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
    }
    for (let k = 0; k < 3; k++) {
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
        const a = seeds[i], b = seeds[j]; if (a.fly || b.fly || a.pit !== b.pit) continue;
        let dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d = Math.hypot(dx, dy, dz) || 1e-4; const o = 2 * S * 0.97 - d; if (o <= 0) continue;
        dx /= d; dy /= d; dz /= d; const h = o / 2;
        a.x -= dx * h; a.y -= dy * h; a.z -= dz * h; b.x += dx * h; b.y += dy * h; b.z += dz * h;
        const rv = (b.vx - a.vx) * dx + (b.vy - a.vy) * dy + (b.vz - a.vz) * dz; if (rv < 0) { const m = rv * 0.6; a.vx += dx * m; a.vy += dy * m; a.vz += dz * m; b.vx -= dx * m; b.vy -= dy * m; b.vz -= dz * m; }
      }
      for (const s of seeds) {
        if (s.fly) continue;
        const cy = s.y - CY, d = Math.hypot(s.x, cy, s.z), m = BR - S;
        if (d > m && s.y < CY + 0.35) { const nx = s.x / d, ny = cy / d, nz = s.z / d; s.x = nx * m; s.y = CY + ny * m; s.z = nz * m; const vn = s.vx * nx + s.vy * ny + s.vz * nz; if (vn > 0) { const c = vn * 1.32; s.vx -= nx * c; s.vy -= ny * c; s.vz -= nz * c; } }
        else { const r = Math.hypot(s.x, s.z); if (r > R - S * 0.6 && s.y >= CY + 0.35) { s.x *= (R - S * 0.6) / r; s.z *= (R - S * 0.6) / r; } }
      }
    }
  };
  let busyUntil = 0, clock = 0, next = 3.6;
  const count = (p) => seeds.filter((s) => s.pit === p && !s.fly).length;
  const sow = (p) => {
    if (clock < busyUntil) return false; const hand = seeds.filter((s) => s.pit === p && !s.fly); if (!hand.length) return false;
    hand.sort((a, b) => b.y - a.y).forEach((s, k) => {
      const [px, pz] = PITS[p], to = (p + 1 + k) % 12;
      s.fly = { from: [px + s.x, s.y, pz + s.z], t: -k * 0.17, dur: 0.5 + 0.06 * Math.min(k, 6), h: 1.7 + k * 0.1 }; s.pit = to; s.tx = rnd(0.3); s.tz = rnd(0.3);
    });
    busyUntil = clock + 0.9 + hand.length * 0.2; next = clock + 4.2 + hand.length * 0.2; return true;
  };
  const autoSow = () => { let best = [], m = 0; for (let p = 0; p < 12; p++) { const c = count(p); if (c > m) { m = c; best = [p]; } else if (c === m) best.push(p); } return sow(best[Math.floor(Math.random() * best.length)]); };
  const place = (dt) => {
    seeds.forEach((s, i) => {
      const [px, pz] = PITS[s.pit]; let x, y, z;
      if (s.fly) {
        const f = s.fly; f.t += dt; const u = Math.max(0, f.t / f.dur);
        if (u >= 1) { s.fly = null; s.x = f.drop ? s.x : s.tx; s.z = f.drop ? s.z : s.tz; s.y = 0.45; s.vx = rnd(0.8); s.vz = rnd(0.8); s.vy = f.drop ? -7 : -4; x = px + s.x; y = s.y; z = pz + s.z; }
        else { const e = f.drop ? u * u : u, tx = px + (f.drop ? s.x : s.tx), tz = pz + (f.drop ? s.z : s.tz); x = f.from[0] + (tx - f.from[0]) * e; z = f.from[2] + (tz - f.from[2]) * e; y = f.from[1] + (0.45 - f.from[1]) * e + 4 * f.h * u * (1 - u); ax.set(1, 0.3, 0.6).normalize(); if (u > 0) s.q.premultiply(q.setFromAxisAngle(ax, dt * 7)); }
      } else {
        x = px + s.x; y = s.y; z = pz + s.z; const v = Math.hypot(s.vx, s.vz); if (v > 0.12) { ax.set(s.vz / v, 0, -s.vx / v); s.q.premultiply(q.setFromAxisAngle(ax, v * dt / S)); }
      }
      M.compose(new THREE.Vector3(x, y, z), s.q, sc); mesh.setMatrixAt(i, M);
    });
    mesh.instanceMatrix.needsUpdate = true;
  };

  let tilt = 0, tiltTo = 0, base = 0;
  const coverUV = (m, asp) => { const uv = m.geometry.attributes.uv; if (m.userData.done) return; m.userData.done = 1; for (let i = 0; i < uv.count; i++) { let u = uv.getX(i), v = uv.getY(i); if (asp > 1) u = (u - 0.5) / asp + 0.5; uv.setXY(i, u, v); } };
  coverUV(vids.m0, 1); coverUV(vids.m1, 854 / 480);
  const size = () => {
    const W = el.clientWidth, H = el.clientHeight, a = W / H; renderer.setPixelRatio(Math.min(devicePixelRatio, W < 820 ? 2 : 1.75)); renderer.setSize(W, H, false);
    cam.aspect = a;
    const copy = el.parentElement.querySelector('.hero-copy'), below = copy.offsetTop + copy.offsetHeight;
    if (W <= 820 && W > 560) { // small tablets: the whole board lies across the screen under the copy
      base = 0.24; const dist = 23.5 / (2 * Math.tan(cam.fov * Math.PI / 360) * a);
      cam.position.set(0, dist * 0.84, dist * 0.54); cam.lookAt(0, 0, 0); g.position.set(0, 0, 0);
      cam.setViewOffset(W, H, 0, H / 2 - (below + W * 0.3), W, H);
    } else if (W <= 560) { // phones: the board stands up and runs down the screen
      base = Math.PI / 2 - 0.2; const vis = 7.4, dist = vis / (2 * Math.tan(cam.fov * Math.PI / 360) * a);
      cam.position.set(0, dist * 0.88, dist * 0.47); cam.lookAt(0, 0, 0); g.position.set(0.5, 0, 0);
      cam.updateMatrixWorld(); const top = below + 34, mid = top + W * 1.13;
      cam.setViewOffset(W, H, 0, H / 2 - mid, W, H);
    } else {
      base = 0.4; const dist = 27 / (2 * Math.tan(cam.fov * Math.PI / 360) * a) * 1.0;
      cam.position.set(0, dist * 0.8, dist * 0.6); cam.lookAt(0, 0, 0); g.position.set(4.1, 0, 0);
      cam.setViewOffset(W, H, 0, H / 2 - (H - W * 0.158), W, H);
    }
    g.rotation.y = base; vids.m0.rotation.z = vids.m1.rotation.z = -base; cam.updateProjectionMatrix(); need = true;
  };
  new ResizeObserver(size).observe(el); size();

  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
  const pitAt = (e) => { const b = canvas.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam); if (!ray.ray.intersectPlane(plane, hit)) return -1; g.worldToLocal(hit); return PITS.findIndex(([x, z]) => Math.hypot(hit.x - x, hit.z - z) < R + 0.12); };
  canvas.addEventListener('click', (e) => { const p = pitAt(e); if (p >= 0) { sow(p); if (still) settle(); } });
  canvas.addEventListener('pointermove', (e) => { canvas.style.cursor = pitAt(e) >= 0 ? 'pointer' : ''; if (e.pointerType === 'mouse') tiltTo = (e.clientX / innerWidth - 0.5) * 0.07; });
  const settle = () => { seeds.forEach((s) => { if (s.fly) { if (!s.fly.drop) { s.x = s.tx; s.z = s.tz; } s.fly = null; s.y = 0.2; s.vx = s.vy = s.vz = 0; } }); for (let i = 0; i < 160; i++) step(1 / 60); place(0); busyUntil = 0; need = true; };

  let last = 0;
  const frame = (t) => {
    if (!run || !vis) return; requestAnimationFrame(frame); const dt = Math.min(0.033, (t - last) / 1000 || 0); last = t; clock += dt;
    if (clock > next) autoSow();
    step(dt / 2); step(dt / 2); place(dt); tilt += (tiltTo - tilt) * 0.05; g.rotation.y = base + tilt; renderer.render(scene, cam);
  };
  const go = () => { if (run && vis) { last = performance.now(); requestAnimationFrame(frame); vids.forEach((v) => v.load1 ? v.load1() : v.src && v.play().catch(() => {})); } else vids.forEach((v) => v.pause()); };
  new IntersectionObserver(([e]) => { const v = e.isIntersecting; if (v !== vis) { vis = v; go(); } }).observe(el);
  const paint = () => { if (!run) { if (need) { need = false; renderer.render(scene, cam); } setTimeout(paint, 200); } };
  const api = { sow: () => { if (!autoSow()) next = busyUntil + 0.05; if (!run) settle(); }, play() { if (!run) { run = true; go(); } }, pause() { if (run) { run = false; go(); settle(); paint(); } } };
  if (still) { settle(); paint(); } else api.play();
  return api;
}
