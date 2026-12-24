// 3D viewer for the scans. Bundled into ../viewer.js with:
//   npx esbuild src/viewer.js --bundle --minify --outfile=viewer.js
import {
  WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, BufferAttribute, Mesh, Group,
  MeshStandardMaterial, HemisphereLight, DirectionalLight, DoubleSide, Vector3,
} from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const stage = document.getElementById('stage');
const poster = document.getElementById('poster');
const status = document.getElementById('status');
const tabs = [...document.querySelectorAll('[data-model]')];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cache = {};
const VERSION = '3'; // raise this when a model file changes, so browsers fetch the new one
let renderer, scene, camera, controls, current, wanted, visible = true, queued = false, spin = !calm;

function draw() {
  if (!queued) { queued = true; requestAnimationFrame(frame); }
}
function frame() {
  queued = false;
  if (!visible) return;
  controls.autoRotate = spin;
  controls.update();
  renderer.render(scene, camera);
  if (spin) draw();
}

function start() {
  renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  scene = new Scene();
  camera = new PerspectiveCamera(30, 1, 0.05, 50);
  scene.add(new HemisphereLight(0xffffff, 0x3a56b8, 0.95));
  const key = new DirectionalLight(0xffffff, 1.9);
  key.position.set(-2, 3, 2.5);
  const fill = new DirectionalLight(0xffffff, 0.5);
  fill.position.set(3, 0.5, -2);
  camera.add(key, fill);
  scene.add(camera);
  stage.prepend(renderer.domElement);
  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableZoom = false;   // leave the wheel to the page; buttons zoom
  controls.enablePan = false;
  controls.autoRotateSpeed = 0.9;
  renderer.domElement.style.touchAction = 'pan-y'; // swipe up and down still scrolls
  controls.addEventListener('start', () => { spin = false; });
  controls.addEventListener('change', draw);
  new ResizeObserver(() => {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    draw();
  }).observe(stage);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) draw(); }).observe(stage);
}

async function load(name) {
  if (cache[name]) return cache[name];
  const buf = window.MODELS?.[name]
    ? Uint8Array.from(atob(window.MODELS[name]), c => c.charCodeAt(0)).buffer
    : await fetch(`models/${name}.bin?v=${VERSION}`).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); });
  const n = new DataView(buf).getUint32(0, true);
  const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n)));
  const group = new Group();
  const longest = Math.max(...head.size);
  let at = 4 + n;
  for (const p of head.parts) {
    const q = new Uint16Array(buf, at, p.verts * 3);
    at += Math.ceil(p.verts * 6 / 4) * 4;
    const index = p.wide ? new Uint32Array(buf, at, p.tris * 3) : new Uint16Array(buf, at, p.tris * 3);
    at += Math.ceil(index.byteLength / 4) * 4;
    const pos = new Float32Array(q.length);
    for (let i = 0; i < q.length; i++) pos[i] = (q[i] / 65535 * head.scale - head.size[i % 3] / 2) / longest;
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(pos, 3));
    g.setIndex(new BufferAttribute(index, 1));
    g.computeVertexNormals();
    group.add(new Mesh(g, new MeshStandardMaterial({ color: p.color, roughness: 0.62, side: DoubleSide })));
  }
  return cache[name] = group;
}

async function show(tab) {
  const name = wanted = tab.dataset.model;
  tabs.forEach(t => t.setAttribute('aria-pressed', t === tab));
  document.getElementById('caption').textContent = tab.dataset.caption;
  status.textContent = 'Loading scan…';
  try {
    if (!renderer) start();
    const group = await load(name);
    if (wanted !== name) return;
    if (current) scene.remove(current);
    scene.add(current = group);
    const [x, y, z, d] = tab.dataset.view.split(',').map(Number);
    camera.position.copy(new Vector3(x, y, z).setLength(d * Math.max(1, 1.25 / camera.aspect)));
    controls.target.set(0, 0, 0);
    status.textContent = '';
    poster.hidden = true;
    draw();
  } catch (err) {
    console.error(err);
    status.textContent = 'The 3D view could not load on this device.';
  }
}

tabs.forEach(t => t.addEventListener('click', () => show(t)));
document.querySelectorAll('[data-move]').forEach(b => b.addEventListener('click', () => {
  if (!current) return;
  spin = false;
  const m = b.dataset.move;
  if (m === 'in' || m === 'out') {
    const len = camera.position.length() * (m === 'in' ? 0.82 : 1.22);
    camera.position.setLength(Math.min(5, Math.max(0.7, len)));
  } else {
    camera.position.applyAxisAngle(new Vector3(0, 1, 0), m === 'left' ? -0.4 : 0.4);
  }
  draw();
}));
show(tabs[0]);
