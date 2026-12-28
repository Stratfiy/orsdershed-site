// The two 3D pieces on the home page: a robot joint you pull apart, and a drawing that turns into a part.
// Built with: npx esbuild tools/parts3d.src.js --bundle --minify --format=iife --outfile=parts3d.js  (needs three)
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, MeshStandardMaterial, MeshBasicMaterial, LineBasicMaterial, LineSegments,
  EdgesGeometry, ExtrudeGeometry, LatheGeometry, CylinderGeometry, SphereGeometry, TorusGeometry, Shape, Path, Vector2, Vector3,
  PMREMGenerator, ACESFilmicToneMapping, SRGBColorSpace, DirectionalLight, Color, Box3,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TAU = Math.PI * 2;
const blue = () => new MeshStandardMaterial({ color: 0x2563b8, metalness: .82, roughness: .34 });
const steel = (r = .22) => new MeshStandardMaterial({ color: 0xdfe5ec, metalness: 1, roughness: r });
const dark = () => new MeshStandardMaterial({ color: 0x1b2536, metalness: .35, roughness: .55 });
const brass = () => new MeshStandardMaterial({ color: 0xf2b233, metalness: .9, roughness: .3 });

const disc = (r, holes) => { const s = new Shape(); s.absarc(0, 0, r, 0, TAU); holes.forEach(([x, y, q]) => { const p = new Path(); p.absarc(x, y, q, 0, TAU, true); s.holes.push(p); }); return s; };
const ringOf = (n, r, q, a0 = 0) => Array.from({ length: n }, (_, i) => [Math.cos(a0 + i / n * TAU) * r, Math.sin(a0 + i / n * TAU) * r, q]);
const extrude = (s, d, b = .025) => { const g = new ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 72 }); g.translate(0, 0, -(d - 2 * b) / 2); return g; };
const lathe = pts => { const g = new LatheGeometry(pts.map(p => new Vector2(p[0], p[1])), 120); g.rotateX(Math.PI / 2); return g; };
const add = (g, geo, mat, z = 0) => { const m = new Mesh(geo, mat); m.position.z = z; g.add(m); return m; };

function housing(mat) {
  const g = new Group(), k = .93, c = .34, s = new Shape();
  s.moveTo(-k + c, -k); s.lineTo(k - c, -k); s.quadraticCurveTo(k, -k, k, -k + c); s.lineTo(k, k - c); s.quadraticCurveTo(k, k, k - c, k); s.lineTo(-k + c, k); s.quadraticCurveTo(-k, k, -k, k - c); s.lineTo(-k, -k + c); s.quadraticCurveTo(-k, -k, -k + c, -k);
  [[0, 0, .56], ...[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, y]) => [x * .7, y * .7, .085])].forEach(([x, y, q]) => { const p = new Path(); p.absarc(x, y, q, 0, TAU, true); s.holes.push(p); });
  add(g, extrude(s, .2), mat, -.22);
  add(g, extrude(disc(.76, [[0, 0, .56], ...ringOf(6, .66, .04, .52)]), .5), mat, .12);
  return g;
}
function cover(mat) { const g = new Group(); add(g, extrude(disc(.76, [[0, 0, .24], ...ringOf(6, .66, .05, .52), ...ringOf(6, .44, .075)]), .11), mat); return g; }
function screws() {
  const g = new Group(), m = steel(.3), d = dark();
  ringOf(6, .66, 0, .52).forEach(([x, y]) => {
    const one = new Group();
    const h = new Mesh(new CylinderGeometry(.075, .075, .09, 40), m); h.rotation.x = Math.PI / 2; h.position.z = .05; one.add(h);
    const hx = new Mesh(new CylinderGeometry(.04, .04, .02, 6), d); hx.rotation.x = Math.PI / 2; hx.position.z = .093; one.add(hx);
    const b = new Mesh(new CylinderGeometry(.034, .034, .3, 24), m); b.rotation.x = Math.PI / 2; b.position.z = -.14; one.add(b);
    for (let i = 0; i < 9; i++) { const t = new Mesh(new TorusGeometry(.034, .007, 6, 24), m); t.position.z = -.06 - i * .026; one.add(t); }
    one.position.set(x, y, 0); g.add(one);
  });
  return g;
}
function bearing() {
  const g = new Group(), m = steel(.12), h = .11;
  add(g, lathe([[.545, -h], [.545, h], [.46, h], [.46, .05], [.445, 0], [.46, -.05], [.46, -h], [.545, -h]]), m);
  add(g, lathe([[.24, -h], [.24, h], [.325, h], [.325, .05], [.34, 0], [.325, -.05], [.325, -h], [.24, -h]].reverse()), m);
  ringOf(11, .3925, 0).forEach(([x, y]) => { const b = new Mesh(new SphereGeometry(.063, 32, 20), steel(.05)); b.position.set(x, y, 0); g.add(b); });
  const cage = new Mesh(new TorusGeometry(.3925, .02, 10, 90), brass()); g.add(cage);
  return g;
}
function shaft() {
  const g = new Group();
  add(g, lathe([[0, -.62], [.15, -.62], [.17, -.6], [.17, -.24], [.235, -.24], [.235, .14], [.31, .14], [.32, .16], [.32, .24], [.31, .26], [.19, .26], [.19, .5], [.175, .53], [0, .53]]), steel(.2));
  return g;
}
function gear() {
  const n = 34, s = new Shape(), R = .53, r = .465;
  for (let i = 0; i < n; i++) { const a = i / n * TAU, w = TAU / n; [[r, 0], [r, .22], [R, .36], [R, .64], [r, .78]].forEach(([q, f], j) => { const x = Math.cos(a + f * w) * q, y = Math.sin(a + f * w) * q; i || j ? s.lineTo(x, y) : s.moveTo(x, y); }); }
  s.closePath(); [[0, 0, .175], ...ringOf(5, .315, .07)].forEach(([x, y, q]) => { const p = new Path(); p.absarc(x, y, q, 0, TAU, true); s.holes.push(p); });
  const g = new Group(); add(g, new ExtrudeGeometry(s, { depth: .15, bevelEnabled: true, bevelThickness: .012, bevelSize: .012, bevelSegments: 2, curveSegments: 40 }), steel(.32), -.075); return g;
}

function stage(canvas) {
  const r = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.toneMapping = ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.outputColorSpace = SRGBColorSpace;
  const scene = new Scene(), pm = new PMREMGenerator(r); scene.environment = pm.fromScene(new RoomEnvironment(), .03).texture; pm.dispose();
  const key = new DirectionalLight(0xffffff, 2.2); key.position.set(3, 5, 6); scene.add(key);
  return { r, scene };
}
function loop(host, draw) {            // draws only while on screen and only when something changed
  let on = false, dirty = true, id = 0;
  const tick = t => { id = 0; if (!on) return; if (draw(t, dirty)) dirty = true; else dirty = false; id = requestAnimationFrame(tick); };
  const wake = () => { dirty = true; if (on && !id) id = requestAnimationFrame(tick); };
  new IntersectionObserver(e => { on = e[0].isIntersecting && !document.hidden; wake(); }).observe(host);
  document.addEventListener('visibilitychange', () => { on = !document.hidden && host.getBoundingClientRect().top < innerHeight && host.getBoundingClientRect().bottom > 0; wake(); });
  return wake;
}
const ease = t => 1 - Math.pow(1 - t, 3);

// ---- 1. the joint you pull apart ----------------------------------------------------------
function joint(host) {
  const canvas = host.querySelector('canvas'), slide = host.querySelector('input'), labels = [...host.querySelectorAll('[data-part]')];
  const { r, scene } = stage(canvas), cam = new PerspectiveCamera(24, 1, .1, 60), root = new Group(); scene.add(root);
  // assembled position, pulled-apart position (along the shaft), where the label points
  const P = {
    screws: [screws(), .5, 2.62, [0, .74, 0]], cover: [cover(blue()), .42, 1.92, [0, -.76, 0]], bearing: [bearing(), .24, 1.14, [0, .55, 0]],
    shaft: [shaft(), .1, .16, [0, -.33, .2]], gear: [gear(), -.12, -.98, [0, .53, 0]], housing: [housing(blue()), 0, -2.0, [0, -.93, -.2]],
  };
  Object.values(P).forEach(p => root.add(p[0]));
  let e = calm ? .9 : 0, want = e, yaw = -.92, pitch = .27, vy = 0, w = 0, h = 0, t0 = 0, touched = false, first = true;
  const v = new Vector3();
  function size() { const b = canvas.parentNode.getBoundingClientRect(); if (b.width === w && b.height === h) return false; w = b.width; h = b.height; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); return true; }
  const wake = loop(host, (t, dirty) => {
    const s = size(); if (!t0) t0 = t;
    if (!touched && !calm) { const k = Math.min(1, Math.max(0, (t - t0 - 500) / 1900)); want = .92 * ease(k); slide.value = Math.round(want * 100); if (k === 1) touched = true; }
    const de = want - e; e += Math.abs(de) < .0006 ? de : de * .2; yaw += vy; vy *= .93; if (Math.abs(vy) < .0002) vy = 0;
    const moving = de !== 0 || vy !== 0 || !touched && !calm;
    if (!moving && !dirty && !s) return false;
    let i = 0; for (const k in P) { const [g, a, b] = P[k]; g.position.z = a + (b - a) * e; if (k === 'screws') g.rotation.z = 0; i++; }
    root.rotation.set(pitch, yaw, 0, 'XYZ');
    const narrow = w / h < 1.15, far = (narrow ? 8.2 + 7.6 * e : 6.4 + 4.7 * e) * (narrow ? Math.max(1, .92 / (w / h)) : Math.max(1, 1.45 / (w / h))); cam.position.set(0, 0, far); cam.lookAt(0, 0, 0);
    root.position.set(0, narrow ? 0 : -.08, 0); root.updateMatrixWorld(true);
    // keep the pulled-apart row centred
    v.set(0, 0, (P.screws[0].position.z + P.housing[0].position.z) / 2).applyMatrix4(root.matrixWorld); root.position.x -= v.x; root.position.y -= v.y - (narrow ? 0 : -.08); root.updateMatrixWorld(true);
    r.render(scene, cam);
    let n = 0; labels.forEach((l, j) => {
      const p = P[l.dataset.part]; v.set(...p[3]).applyMatrix4(p[0].matrixWorld).project(cam);
      const show = e > .16 + j * .11; if (show) n++; l.classList.toggle('on', show);
      l.style.transform = `translate(${((v.x + 1) / 2 * w).toFixed(1)}px,${((1 - v.y) / 2 * h).toFixed(1)}px)`;
    });
    slide.setAttribute('aria-valuetext', n + ' of ' + labels.length + ' parts shown');
    if (first) { first = false; host.classList.add('ready'); }
    return moving;
  });
  slide.addEventListener('input', () => { touched = true; want = slide.value / 100; wake(); });
  let px = null, py = 0, id0 = null;
  canvas.addEventListener('pointerdown', ev => { px = ev.clientX; py = ev.clientY; id0 = ev.pointerId; canvas.setPointerCapture(id0); touched = true; });
  canvas.addEventListener('pointermove', ev => { if (px === null || ev.pointerId !== id0) return; const d = ev.clientX - px; yaw += d * .006; vy = d * .002; if (ev.pointerType === 'mouse') pitch = Math.max(-.5, Math.min(.9, pitch + (ev.clientY - py) * .004)); px = ev.clientX; py = ev.clientY; wake(); });
  ['pointerup', 'pointercancel'].forEach(n => canvas.addEventListener(n, () => { px = null; }));
  new ResizeObserver(wake).observe(canvas.parentNode);
}

// ---- 2. the drawing that becomes a part ---------------------------------------------------
function scan(host) {
  const canvas = host.querySelector('canvas'), slide = host.querySelector('input'), notes = [...document.querySelectorAll('[data-at]')];
  const { r, scene } = stage(canvas), cam = new PerspectiveCamera(22, 1, .1, 40);
  const solid = new Group(), lines = new Group(), h1 = housing(blue()); solid.add(h1); h1.updateMatrixWorld(true);
  const ink = new LineBasicMaterial({ color: 0x1d4f94, toneMapped: false }), hide = new MeshBasicMaterial({ color: 0xffffff, toneMapped: false, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  h1.children.forEach(m => { const f = new Mesh(m.geometry, hide), l = new LineSegments(new EdgesGeometry(m.geometry, 20), ink); f.position.copy(m.position); l.position.copy(m.position); lines.add(f, l); });
  scene.add(solid, lines);
  let x = +slide.value / 100, want = x, w = 0, h = 0, t0 = 0, touched = calm, first = true; const base = [.36, -.62];
  const wake = loop(host, (t, dirty) => {
    const b = canvas.parentNode.getBoundingClientRect(), s = b.width !== w || b.height !== h;
    if (s) { w = b.width; h = b.height; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    if (!t0) t0 = t;
    if (!touched) { const k = Math.min(1, Math.max(0, (t - t0 - 300) / 2200)); want = .06 + .56 * ease(k); slide.value = want * 100; if (k === 1) touched = true; }
    const d = want - x; x += Math.abs(d) < .0006 ? d : d * .3;
    if (d === 0 && !dirty && !s && touched) return false;
    cam.position.set(0, 0, Math.max(6.6, 6.6 * 1.25 / (w / h))); [solid, lines].forEach(g => g.rotation.set(base[0], base[1] + (x - .5) * .5, 0));
    const cut = Math.round(w * x); r.setScissorTest(true);
    solid.visible = true; lines.visible = false; r.setScissor(0, 0, cut, h); r.setViewport(0, 0, w, h); r.render(scene, cam);
    solid.visible = false; lines.visible = true; r.setScissor(cut, 0, w - cut, h); r.render(scene, cam); r.setScissorTest(false);
    host.style.setProperty('--x', (x * 100).toFixed(2) + '%'); notes.forEach(n => n.classList.toggle('on', x * 100 >= +n.dataset.at));
    if (first) { first = false; host.classList.add('ready'); }
    return d !== 0 || !touched;
  });
  slide.addEventListener('input', () => { touched = true; want = slide.value / 100; wake(); });
  new ResizeObserver(wake).observe(canvas.parentNode);
}
document.documentElement.classList.add('js-3d');
const start = (sel, fn) => { const el = document.querySelector(sel); if (!el) return; const io = new IntersectionObserver(e => { if (!e[0].isIntersecting) return; io.disconnect(); try { fn(el); } catch (err) { el.classList.add('no3d'); } }, { rootMargin: '300px' }); io.observe(el); };
const ok = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2')); } catch (e) { return false; } };
if (!ok()) document.documentElement.classList.remove('js-3d');
start('#joint', joint); start('#scan', scan);
