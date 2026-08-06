/* ============================================================
   AURA X1 — Cinematic scroll-driven 3D product experience
   One continuous Three.js scene travels through all 8 sections.
   ============================================================ */

import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

/* ============================================================
   1. CENTRAL PRODUCT CONFIG — edit everything here
   ============================================================ */
const CONFIG = {
  name: 'AURA X1',
  tagline: 'Silence the world. Hear everything.',
  price: '$399',
  finishes: [
    { id: 'obsidian', name: 'Obsidian Black', swatch: '#1c1c22', body: 0x17171c, band: 0x101014 },
    { id: 'lunar',    name: 'Lunar Silver',   swatch: '#c9c9cf', body: 0xb9b9c2, band: 0x8e8e97 },
    { id: 'violet',   name: 'Violet Haze',    swatch: '#5b4bb5', body: 0x4a3d99, band: 0x2e2662 },
    { id: 'gold',     name: 'Desert Gold',    swatch: '#b89b5e', body: 0xa5894f, band: 0x6f5c33 },
  ],
  reviews: [
    { stars: 5, quote: 'The quietest quiet I have ever heard. The ANC feels like a physical door closing.', author: 'Sound & Vision' },
    { stars: 5, quote: 'Spatial audio so convincing I turned around twice. Twice.', author: 'The Audio Review' },
    { stars: 5, quote: 'Sixty hours of battery is not a spec, it is a lifestyle change.', author: 'TechDaily' },
  ],
};

/* ============================================================
   2. DOM WIRING — copy, finish picker, reviews, buttons
   ============================================================ */
const $ = (id) => document.getElementById(id);
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

$('navPrice').textContent = CONFIG.price;
$('heroPrice').textContent = CONFIG.price;
$('buyPrice').textContent = CONFIG.price;
$('heroTagline').textContent = CONFIG.tagline;

/* Reviews */
$('reviews').innerHTML = CONFIG.reviews.map(r => `
  <div class="review-card reveal">
    <div class="review-stars">${'★'.repeat(r.stars)}${'☆'.repeat(5 - r.stars)}</div>
    <p class="review-quote">“${r.quote}”</p>
    <p class="review-author">${r.author}</p>
  </div>`).join('');

/* ANC wave bars */
const ancWave = $('ancWave');
for (let i = 0; i < 26; i++) {
  const bar = document.createElement('span');
  bar.style.setProperty('--wave-peak', `${25 + Math.random() * 75}%`);
  bar.style.animationDelay = `${(i * 0.07).toFixed(2)}s`;
  ancWave.appendChild(bar);
}

/* Smooth-scroll buttons and nav links */
document.querySelectorAll('[data-scroll-to]').forEach(el => {
  el.addEventListener('click', (e) => {
    e.preventDefault();
    const target = $(el.dataset.scrollTo);
    if (target) target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
  });
});

/* Toast */
let toastTimer;
function showToast(msg) {
  const toast = $('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}
$('addToCart').addEventListener('click', () => showToast(`${CONFIG.name} added to cart — ${CONFIG.price}`));
$('preOrder').addEventListener('click', () => showToast(`Pre-order confirmed. ${CONFIG.name} ships soon.`));

/* Reveal-on-scroll */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(en => { if (en.isIntersecting) en.target.classList.add('in'); });
}, { threshold: 0.18 });
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

/* Nav background on scroll */
const nav = $('nav');

/* ============================================================
   3. THREE.JS SCENE — one canvas, one model, zero cuts
   ============================================================ */
const canvas = $('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
camera.position.set(0, 0, 6.4);

/* Environment reflections (no external HDR needed) */
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

/* Cinematic lights */
const keyLight = new THREE.DirectionalLight(0xffffff, 1.6);
keyLight.position.set(3, 4, 5);
scene.add(keyLight);
const violetLight = new THREE.PointLight(0x7c5cff, 30, 30);
violetLight.position.set(-5, 2, 3);
scene.add(violetLight);
const blueLight = new THREE.PointLight(0x3b82f6, 26, 30);
blueLight.position.set(5, -2, 2.5);
scene.add(blueLight);
const goldRim = new THREE.PointLight(0xd4af37, 18, 30);
goldRim.position.set(0, 3.5, -4);
scene.add(goldRim);
scene.add(new THREE.AmbientLight(0x404050, 0.6));

/* ---------- Materials (tintable ones are tracked) ---------- */
const tintable = { body: [], band: [] };

function bodyMat() {
  const m = new THREE.MeshStandardMaterial({
    color: CONFIG.finishes[0].body, metalness: 0.85, roughness: 0.32,
    envMapIntensity: 1.1,
  });
  tintable.body.push(m);
  return m;
}
function bandMat() {
  const m = new THREE.MeshStandardMaterial({
    color: CONFIG.finishes[0].band, metalness: 0.35, roughness: 0.6,
    envMapIntensity: 0.8,
  });
  tintable.band.push(m);
  return m;
}
const cushionMat = new THREE.MeshStandardMaterial({ color: 0x0c0c10, metalness: 0.05, roughness: 0.92 });
const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 1.0, roughness: 0.22, envMapIntensity: 1.4 });
const grilleMat = new THREE.MeshStandardMaterial({ color: 0x1a1a20, metalness: 0.6, roughness: 0.5, side: THREE.DoubleSide });
const driverMat = new THREE.MeshStandardMaterial({
  color: 0x8a5f2a, metalness: 0.95, roughness: 0.25,
  emissive: 0x2a1c08, emissiveIntensity: 0.4, envMapIntensity: 1.3,
});
const coilMat = new THREE.MeshStandardMaterial({ color: 0xb08030, metalness: 0.9, roughness: 0.35 });

/* ---------- Procedural headphone model ---------- */
const model = new THREE.Group();
scene.add(model);

/* Headband: outer metal arc + inner cushion arc */
const bandArc = new THREE.Mesh(new THREE.TorusGeometry(1.28, 0.055, 24, 96, Math.PI), bodyMat());
bandArc.position.y = 0.05;
model.add(bandArc);

const bandPad = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.052, 20, 96, Math.PI * 0.7), bandMat());
bandPad.position.y = 0.05;
bandPad.rotation.z = Math.PI * 0.15;
bandPad.scale.set(1, 1, 1.35);
model.add(bandPad);

/* Sliders + yokes on both sides */
function makeSlider(side) {
  const g = new THREE.Group();
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.55, 16), bodyMat());
  post.position.y = -0.22;
  g.add(post);
  const yoke = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.03, 14, 48, Math.PI), goldMat.clone());
  yoke.material = bodyMat();
  yoke.position.y = -0.5;
  yoke.rotation.z = -Math.PI / 2;
  yoke.rotation.y = side * Math.PI / 2;
  g.add(yoke);
  const hinge = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 16), goldMat);
  hinge.position.y = 0.05;
  g.add(hinge);
  g.position.set(side * 1.28, 0.05, 0);
  return g;
}
model.add(makeSlider(1));
model.add(makeSlider(-1));

/*
  Ear cup — built along the X axis. Each child stores an `explode`
  offset; the exploded-view section slides layers apart along X.
*/
function makeCup() {
  const cup = new THREE.Group();
  const parts = [];
  const add = (mesh, x, explode) => {
    mesh.position.x = x;
    mesh.userData.baseX = x;
    mesh.userData.explode = explode;
    cup.add(mesh);
    parts.push(mesh);
  };

  /* Housing shell */
  const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.63, 0.22, 48, 1, true), bodyMat());
  housing.rotation.z = -Math.PI / 2;
  add(housing, 0, 0.18);

  /* Outer cap (domed) + gold logo */
  const capGroup = new THREE.Group();
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.58, 48, 32), bodyMat());
  dome.scale.set(0.38, 1, 1);
  capGroup.add(dome);
  const logo = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.015, 32), goldMat);
  logo.rotation.z = -Math.PI / 2;
  logo.position.x = 0.215;
  capGroup.add(logo);
  add(capGroup, 0.1, 0.72);

  /* Gold accent ring around the cap seam */
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.585, 0.016, 12, 64), goldMat);
  ring.rotation.y = Math.PI / 2;
  add(ring, 0.11, 0.45);

  /* Acoustic grille */
  const grille = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.02, 48), grilleMat);
  grille.rotation.z = -Math.PI / 2;
  add(grille, -0.08, -0.22);

  /* 40mm driver: magnet + diaphragm cone + voice-coil ring */
  const driverGroup = new THREE.Group();
  const magnet = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.09, 32), driverMat);
  magnet.rotation.z = -Math.PI / 2;
  driverGroup.add(magnet);
  const diaphragm = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.12, 40, 1, true), driverMat);
  diaphragm.rotation.z = Math.PI / 2;
  diaphragm.position.x = -0.08;
  driverGroup.add(diaphragm);
  const coil = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.02, 10, 40), coilMat);
  coil.rotation.y = Math.PI / 2;
  coil.position.x = -0.05;
  driverGroup.add(coil);
  add(driverGroup, -0.02, -0.55);

  /* Memory-foam cushion + fabric inner disc */
  const cushGroup = new THREE.Group();
  const cushion = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.15, 24, 48), cushionMat);
  cushion.rotation.y = Math.PI / 2;
  cushGroup.add(cushion);
  const fabric = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.02, 40), cushionMat);
  fabric.rotation.z = -Math.PI / 2;
  fabric.position.x = 0.05;
  cushGroup.add(fabric);
  add(cushGroup, -0.18, -0.95);

  cup.userData.parts = parts;
  return cup;
}

const rightCup = makeCup();
rightCup.position.set(1.28, -0.62, 0);
model.add(rightCup);

const leftCup = makeCup();
leftCup.position.set(-1.28, -0.62, 0);
leftCup.rotation.y = Math.PI;
model.add(leftCup);

/* Center the whole assembly around origin */
model.children.forEach(child => { child.position.y += 0.28; });

/* Ambient particle field for depth */
const particleCount = 320;
const pGeo = new THREE.BufferGeometry();
const pPos = new Float32Array(particleCount * 3);
for (let i = 0; i < particleCount; i++) {
  const r = 4 + Math.random() * 8;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  pPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
  pPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.6;
  pPos[i * 3 + 2] = r * Math.cos(phi) * 0.5 - 2;
}
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({
  color: 0x7c5cff, size: 0.02, transparent: true, opacity: 0.55,
  blending: THREE.AdditiveBlending, depthWrite: false,
}));
scene.add(particles);

/* ============================================================
   4. SCROLL CHOREOGRAPHY — keyframes per section, lerped
   ============================================================ */
/* pos [x,y,z] · rot [x,y,z] · scale · explode (0–1 layer separation) */
const KEYFRAMES = [
  /* 0 Hero     */ { pos: [0, -0.15, 0.4],  rot: [0.08, 0, 0],        scale: 1.12, explode: 0 },
  /* 1 Design   */ { pos: [1.75, 0, 0],     rot: [0.05, -0.72, 0.04], scale: 1.0,  explode: 0 },
  /* 2 Sound    */ { pos: [-1.7, -0.1, 0],  rot: [0.12, -1.4, 0.1],   scale: 0.92, explode: 1 },
  /* 3 ANC      */ { pos: [0, 0.55, -1.6],  rot: [0.15, -2.9, 0],     scale: 0.9,  explode: 0 },
  /* 4 Spatial  */ { pos: [1.75, 0.05, 0],  rot: [0.28, -4.1, -0.12], scale: 1.0,  explode: 0 },
  /* 5 Battery  */ { pos: [-1.75, -0.05, 0],rot: [0.05, -5.55, 0.05], scale: 1.0,  explode: 0 },
  /* 6 Finish   */ { pos: [0, 0.15, 0.6],   rot: [0.06, -6.28, 0],    scale: 1.02, explode: 0 },
  /* 7 Buy      */ { pos: [0, 0.65, -1.8],  rot: [0.12, -7.15, 0],    scale: 0.85, explode: 0 },
];
/* Sections where the model shares the viewport with side content —
   on narrow screens it moves up and center instead */
const SPLIT_SECTIONS = new Set([1, 2, 4, 5]);

const sections = [...document.querySelectorAll('[data-section]')];
let sectionTops = [];
function measureSections() {
  sectionTops = sections.map(s => s.offsetTop);
}

const smoothstep = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

/* Continuous progress p ∈ [0, 7] across section boundaries */
function scrollProgress() {
  const y = window.scrollY;
  const n = sectionTops.length;
  for (let i = n - 2; i >= 0; i--) {
    if (y >= sectionTops[i]) {
      const span = Math.max(1, sectionTops[i + 1] - sectionTops[i]);
      return i + Math.min(1, (y - sectionTops[i]) / span);
    }
  }
  return 0;
}

/* Interpolated model state at progress p */
const state = { pos: [0, 0, 0], rot: [0, 0, 0], scale: 1, explode: 0 };
function sampleKeyframes(p) {
  const i = Math.min(KEYFRAMES.length - 2, Math.floor(p));
  const t = smoothstep(Math.min(1, p - i));
  const a = KEYFRAMES[i], b = KEYFRAMES[i + 1];

  for (let k = 0; k < 3; k++) {
    state.pos[k] = lerp(a.pos[k], b.pos[k], t);
    state.rot[k] = lerp(a.rot[k], b.rot[k], t);
  }
  state.scale = lerp(a.scale, b.scale, t);
  state.explode = lerp(a.explode, b.explode, t);

  /* Responsive adaptation for narrow viewports */
  const aspect = window.innerWidth / window.innerHeight;
  if (aspect < 1.05) {
    const nearestSplit = SPLIT_SECTIONS.has(Math.round(p));
    const xShrink = Math.max(0.15, aspect / 1.6);
    state.pos[0] *= nearestSplit ? 0.12 : xShrink;
    if (nearestSplit) state.pos[1] += 1.05;
    state.scale *= Math.max(0.6, aspect * 0.72);
  } else if (aspect < 1.5) {
    state.pos[0] *= aspect / 1.6;
  }
}

/* Damped current values for buttery motion */
const current = { pos: [0, -0.15, 0.4], rot: [0.08, 0, 0], scale: 1.12, explode: 0 };
const pointer = { x: 0, y: 0, cx: 0, cy: 0 };

window.addEventListener('pointermove', (e) => {
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
}, { passive: true });

function applyExplode(cup, amount) {
  cup.userData.parts.forEach(part => {
    part.position.x = part.userData.baseX + part.userData.explode * amount * 1.05;
  });
}

/* ---------- Resize ---------- */
function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  measureSections();
}
window.addEventListener('resize', resize);
resize();

/* ---------- UI scroll effects (progress bar, nav) ---------- */
const scrollFill = $('scrollFill');
function uiScroll() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  scrollFill.style.width = `${(window.scrollY / Math.max(1, max)) * 100}%`;
  nav.classList.toggle('scrolled', window.scrollY > 40);
}
window.addEventListener('scroll', uiScroll, { passive: true });
uiScroll();

/* ---------- Render loop ---------- */
const clock = new THREE.Clock();
function tick() {
  requestAnimationFrame(tick);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  sampleKeyframes(scrollProgress());

  /* Damping — snappier when reduced motion is requested */
  const damp = prefersReduced ? 1 : 1 - Math.exp(-dt * 5.2);
  for (let k = 0; k < 3; k++) {
    current.pos[k] = lerp(current.pos[k], state.pos[k], damp);
    current.rot[k] = lerp(current.rot[k], state.rot[k], damp);
  }
  current.scale = lerp(current.scale, state.scale, damp);
  current.explode = lerp(current.explode, state.explode, damp);

  /* Pointer parallax */
  pointer.cx = lerp(pointer.cx, pointer.x, damp * 0.6);
  pointer.cy = lerp(pointer.cy, pointer.y, damp * 0.6);

  /* Idle breathing */
  const idleY = prefersReduced ? 0 : Math.sin(t * 0.8) * 0.035;
  const idleRot = prefersReduced ? 0 : Math.sin(t * 0.5) * 0.04;

  model.position.set(current.pos[0], current.pos[1] + idleY, current.pos[2]);
  model.rotation.set(
    current.rot[0] + pointer.cy * 0.07,
    current.rot[1] + idleRot + pointer.cx * 0.12,
    current.rot[2]
  );
  model.scale.setScalar(current.scale);

  applyExplode(rightCup, current.explode);

  if (!prefersReduced) particles.rotation.y = t * 0.02;

  renderer.render(scene, camera);
}
tick();

/* ============================================================
   5. FINISH PICKER — retints the live 3D materials
   ============================================================ */
const picker = $('finishPicker');
const finishName = $('finishName');

function applyFinish(finish) {
  tintable.body.forEach(m => m.color.setHex(finish.body));
  tintable.band.forEach(m => m.color.setHex(finish.band));
  finishName.textContent = finish.name;
}

CONFIG.finishes.forEach((finish, idx) => {
  const btn = document.createElement('button');
  btn.className = 'finish-swatch';
  btn.setAttribute('role', 'radio');
  btn.setAttribute('aria-checked', idx === 0 ? 'true' : 'false');
  btn.setAttribute('aria-label', finish.name);
  btn.style.setProperty('--swatch', finish.swatch);
  btn.addEventListener('click', () => {
    picker.querySelectorAll('.finish-swatch').forEach(b => b.setAttribute('aria-checked', 'false'));
    btn.setAttribute('aria-checked', 'true');
    applyFinish(finish);
  });
  picker.appendChild(btn);
});

/* ============================================================
   6. LOADER — staged reveal once the scene is live
   ============================================================ */
/* Debug handle for automated checks (harmless in production) */
window.__aura = { model, current, state, scrollProgress, sampleKeyframes, CONFIG };

const loader = $('loader');
const loaderFill = $('loaderFill');
const loaderStatus = $('loaderStatus');
const stages = ['Tuning drivers…', 'Shaping the soundstage…', 'Polishing aluminum…', 'Ready.'];
let stage = 0;
const stageTimer = setInterval(() => {
  stage = Math.min(stage + 1, stages.length - 1);
  loaderStatus.textContent = stages[stage];
  loaderFill.style.width = `${((stage + 1) / stages.length) * 100}%`;
  if (stage === stages.length - 1) {
    clearInterval(stageTimer);
    setTimeout(() => {
      loader.classList.add('done');
      document.querySelectorAll('#hero .reveal').forEach(el => el.classList.add('in'));
      measureSections();
    }, 350);
  }
}, prefersReduced ? 80 : 340);
