import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const container = document.getElementById('globe-container');
if (!container) throw new Error('globe-container not found');

const W = container.clientWidth;
const H = container.clientHeight;
const GLOBE_RADIUS = 1.5;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, W / H, 0.1, 1000);
camera.position.set(0, 0.8, 4.8);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setSize(W, H);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.5;
controls.minDistance = 2.8;
controls.maxDistance = 8;
controls.enableZoom = true;
controls.target.set(0, 0, 0);

const ambientLight = new THREE.AmbientLight(0x222244, 0.5);
scene.add(ambientLight);
const dirLight = new THREE.DirectionalLight(0xffffff, 1.8);
dirLight.position.set(5, 5, 5);
scene.add(dirLight);
const fillLight = new THREE.DirectionalLight(0x4488ff, 0.5);
fillLight.position.set(-5, 0, -5);
scene.add(fillLight);

// ===== STARS =====
const starCount = 4000;
const starGeo = new THREE.BufferGeometry();
const starPos = new Float32Array(starCount * 3);
const starColors = new Float32Array(starCount * 3);
const starSizes = new Float32Array(starCount);
for (let i = 0; i < starCount; i++) {
  const r = 40 + Math.random() * 200;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
  starPos[i * 3 + 1] = r * Math.cos(phi);
  starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  starSizes[i] = 0.3 + Math.random() * 2.5;
  const c = 0.6 + Math.random() * 0.4;
  const tint = Math.random();
  if (tint < 0.3) { starColors[i * 3] = c; starColors[i * 3 + 1] = c * 0.7; starColors[i * 3 + 2] = c * 0.5; }
  else if (tint < 0.6) { starColors[i * 3] = 0.9; starColors[i * 3 + 1] = 0.9; starColors[i * 3 + 2] = 1; }
  else { starColors[i * 3] = c * 0.6; starColors[i * 3 + 1] = c * 0.7; starColors[i * 3 + 2] = c; }
}
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
starGeo.setAttribute('size', new THREE.BufferAttribute(starSizes, 1));
scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({
  size: 0.06, vertexColors: true, transparent: true, opacity: 0.9,
  sizeAttenuation: true, blending: THREE.AdditiveBlending, depthWrite: false,
})));

// ===== EARTH =====
const textureLoader = new THREE.TextureLoader();
const earthMat = new THREE.MeshPhongMaterial({
  color: 0x4488aa, specular: new THREE.Color(0x223355), shininess: 20,
});
const earth = new THREE.Mesh(new THREE.SphereGeometry(GLOBE_RADIUS, 64, 64), earthMat);
scene.add(earth);

textureLoader.load(
  'https://threejs.org/examples/textures/planets/earth_atmos_2048.jpg',
  (tex) => { earthMat.map = tex; earthMat.color.set(0xffffff); earthMat.needsUpdate = true; },
);

// ===== CLOUDS =====
const cloudMat = new THREE.MeshPhongMaterial({
  color: 0xffffff, transparent: true, opacity: 0.25, depthWrite: false,
  blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
});
const clouds = new THREE.Mesh(new THREE.SphereGeometry(GLOBE_RADIUS * 1.008, 48, 48), cloudMat);
scene.add(clouds);
textureLoader.load(
  'https://threejs.org/examples/textures/planets/earth_clouds_1024.png',
  (tex) => { cloudMat.map = tex; cloudMat.needsUpdate = true; },
);

// ===== ATMOSPHERE =====
const atmosMat = new THREE.MeshBasicMaterial({
  color: 0x4488ff, transparent: true, opacity: 0.06, side: THREE.BackSide,
});
const atmos = new THREE.Mesh(new THREE.SphereGeometry(GLOBE_RADIUS * 1.08, 48, 48), atmosMat);
scene.add(atmos);

const glowMat = new THREE.MeshBasicMaterial({
  color: 0x4488ff, transparent: true, opacity: 0.1, side: THREE.BackSide,
});
const glow = new THREE.Mesh(new THREE.SphereGeometry(GLOBE_RADIUS * 1.15, 32, 32), glowMat);
scene.add(glow);

// ===== GRID LINES =====
const gridMat = new THREE.LineBasicMaterial({ color: 0x4488ff, transparent: true, opacity: 0.06 });
for (let lat = -75; lat <= 75; lat += 15) {
  const phi = (90 - lat) * Math.PI / 180;
  const pts = [];
  for (let lng = 0; lng <= 360; lng += 3) {
    const theta = lng * Math.PI / 180;
    const r = GLOBE_RADIUS * 1.003;
    pts.push(new THREE.Vector3(r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta)));
  }
  scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), gridMat));
}
for (let lng = 0; lng < 360; lng += 15) {
  const theta = lng * Math.PI / 180;
  const pts = [];
  for (let lat = -85; lat <= 85; lat += 3) {
    const phi = (90 - lat) * Math.PI / 180;
    const r = GLOBE_RADIUS * 1.003;
    pts.push(new THREE.Vector3(r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta)));
  }
  scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), gridMat));
}

// ===== SUN =====
const sunGroup = new THREE.Group();
scene.add(sunGroup);

const sunMat = new THREE.MeshBasicMaterial({ color: 0xffdd44 });
const sunMesh = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 16), sunMat);
sunMesh.position.set(6, 3, -4);
sunGroup.add(sunMesh);

const sunGlow = new THREE.Mesh(
  new THREE.SphereGeometry(0.45, 16, 16),
  new THREE.MeshBasicMaterial({ color: 0xffdd44, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false })
);
sunGlow.position.copy(sunMesh.position);
sunGroup.add(sunGlow);

const sunGlow2 = new THREE.Mesh(
  new THREE.SphereGeometry(0.7, 16, 16),
  new THREE.MeshBasicMaterial({ color: 0xffaa44, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false })
);
sunGlow2.position.copy(sunMesh.position);
sunGroup.add(sunGlow2);

const sunLight = new THREE.PointLight(0xffdd44, 0.6, 20);
sunLight.position.copy(sunMesh.position);
sunGroup.add(sunLight);

// ===== MOON =====
const moonGroup = new THREE.Group();
scene.add(moonGroup);
const moonMat = new THREE.MeshPhongMaterial({ color: 0xcccccc, shininess: 5, emissive: 0x222244, emissiveIntensity: 0.1 });
const moon = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12), moonMat);
moon.position.set(2.8, 0.5, 2.8);
moonGroup.add(moon);

const moonGlow = new THREE.Mesh(
  new THREE.SphereGeometry(0.16, 12, 12),
  new THREE.MeshBasicMaterial({ color: 0x8888ff, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false })
);
moonGlow.position.copy(moon.position);
moonGroup.add(moonGlow);

let moonAngle = 0;

// ===== METEORS =====
const meteorGroup = new THREE.Group();
scene.add(meteorGroup);
const meteors = [];
for (let i = 0; i < 12; i++) {
  const len = 0.4 + Math.random() * 0.8;
  const g = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0, 0), new THREE.Vector3(-len, -len * 0.2, 0)
  ]);
  const m = new THREE.LineBasicMaterial({
    color: 0xaaccff, transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false,
  });
  const line = new THREE.Line(g, m);
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);
  const r = 25 + Math.random() * 35;
  line.position.set(r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
  line.lookAt(0, 0, 0);
  meteorGroup.add(line);
  meteors.push({
    mesh: line, speed: 0.3 + Math.random() * 0.6,
    delay: Math.random() * 25, timer: Math.random() * 25,
    duration: 1.5 + Math.random() * 2,
  });
}

// ===== MARKERS =====
const SECTION_MARKERS = [
  { id: 'education', label: 'Education', lat: 21, lng: 105.8, icon: '🎓', color: '#ffd700' },
  { id: 'experience', label: 'Experience', lat: 48.8, lng: 2.3, icon: '💼', color: '#8b5cf6' },
  { id: 'tarot', label: 'Tarot', lat: 30, lng: 31.2, icon: '🔮', color: '#ec4899' },
  { id: 'contact', label: 'Contact', lat: 40.7, lng: -74, icon: '📬', color: '#06b6d4' },
  { id: 'personal', label: 'Personal', lat: 35.7, lng: 139.7, icon: '✨', color: '#f472b6' },
];

function latLngToVec3(lat, lng, radius) {
  const phi = (90 - lat) * Math.PI / 180;
  const theta = (lng + 180) * Math.PI / 180;
  return new THREE.Vector3(-radius * Math.sin(phi) * Math.cos(theta), radius * Math.cos(phi), radius * Math.sin(phi) * Math.sin(theta));
}

const markers = [];
const markerGroup = new THREE.Group();
scene.add(markerGroup);

SECTION_MARKERS.forEach((m) => {
  const pos = latLngToVec3(m.lat, m.lng, GLOBE_RADIUS);
  const outerPos = pos.clone().normalize().multiplyScalar(GLOBE_RADIUS * 1.18);

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.1, 0.2, 32),
    new THREE.MeshBasicMaterial({ color: m.color, transparent: true, opacity: 0.9, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  ring.position.copy(outerPos); ring.lookAt(0, 0, 0);
  markerGroup.add(ring);

  const dot = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 12, 12),
    new THREE.MeshBasicMaterial({ color: m.color, transparent: true, blending: THREE.AdditiveBlending })
  );
  dot.position.copy(outerPos);
  markerGroup.add(dot);

  const glowDot = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 12, 12),
    new THREE.MeshBasicMaterial({ color: m.color, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  glowDot.position.copy(outerPos);
  markerGroup.add(glowDot);

  const pulseRing = new THREE.Mesh(
    new THREE.RingGeometry(0.15, 0.3, 32),
    new THREE.MeshBasicMaterial({ color: m.color, transparent: true, opacity: 0.4, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  pulseRing.position.copy(outerPos); pulseRing.lookAt(0, 0, 0);
  markerGroup.add(pulseRing);

  const labelPos = pos.clone().normalize().multiplyScalar(GLOBE_RADIUS * 1.55);
  const line = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([outerPos.clone().add(pos.clone().normalize().multiplyScalar(0.03)), labelPos]),
    new THREE.LineBasicMaterial({ color: m.color, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  markerGroup.add(line);

  const spriteCanvas = document.createElement('canvas');
  spriteCanvas.width = 512; spriteCanvas.height = 90;
  const sCtx = spriteCanvas.getContext('2d');
  sCtx.clearRect(0, 0, 512, 90);
  sCtx.font = 'bold 38px Sora, sans-serif';
  sCtx.textAlign = 'center';
  sCtx.shadowColor = 'rgba(0,0,0,0.95)'; sCtx.shadowBlur = 16;
  sCtx.fillStyle = m.color;
  sCtx.fillText(m.icon + ' ' + m.label, 256, 56);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: new THREE.CanvasTexture(spriteCanvas), transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending,
  }));
  sprite.position.copy(labelPos);
  sprite.scale.set(0.85, 0.15, 1);
  markerGroup.add(sprite);

  const pillar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.02, 0.45, 4),
    new THREE.MeshBasicMaterial({ color: m.color, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending })
  );
  const midPos = pos.clone().normalize().multiplyScalar(GLOBE_RADIUS * 1.08);
  pillar.position.copy(midPos);
  pillar.lookAt(0, 0, 0);
  pillar.rotateX(Math.PI / 2);
  markerGroup.add(pillar);

  m._ring = ring; m._dot = dot; m._glowDot = glowDot; m._pulseRing = pulseRing; m._sprite = sprite; m._line = line; m._pillar = pillar;
  m._pos = pos; m._outerPos = outerPos;
  markers.push(m);
});

// ===== AIRPLANE =====
function createAirplane() {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshPhongMaterial({ color: 0xf0f0ff, shininess: 120, specular: new THREE.Color(0x6666aa) });
  const accentMat = new THREE.MeshPhongMaterial({ color: 0xff5555, shininess: 80 });
  const darkMat = new THREE.MeshPhongMaterial({ color: 0x3a3a5a, shininess: 60 });
  const windowMat = new THREE.MeshBasicMaterial({ color: 0x88ddff });
  const cockpitMat = new THREE.MeshBasicMaterial({ color: 0x66ccff, transparent: true, opacity: 0.5 });
  const engineMat = new THREE.MeshPhongMaterial({ color: 0x666688, shininess: 100 });

  // Fuselage
  const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.04, 0.55, 10), bodyMat);
  fuselage.rotation.x = Math.PI / 2;
  g.add(fuselage);

  // Nose cone
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.12, 10), bodyMat);
  nose.rotation.x = -Math.PI / 2;
  nose.position.z = 0.33;
  g.add(nose);

  // Cockpit windshield
  const cockpit = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 8, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    cockpitMat
  );
  cockpit.position.set(0, 0.035, 0.18);
  cockpit.scale.set(1, 0.5, 1.5);
  g.add(cockpit);

  // Left wing
  const wingGroupL = new THREE.Group();
  const wingMainL = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.012, 0.08), accentMat);
  wingMainL.position.set(-0.19, 0, 0);
  wingGroupL.add(wingMainL);
  const wingTipL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.01, 0.06), bodyMat);
  wingTipL.position.set(-0.38, 0.006, 0);
  wingGroupL.add(wingTipL);
  wingGroupL.position.set(0, -0.02, -0.04);
  wingGroupL.rotation.z = -0.06;
  wingGroupL.rotation.y = 0.07;
  g.add(wingGroupL);

  // Right wing
  const wingGroupR = new THREE.Group();
  const wingMainR = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.012, 0.08), accentMat);
  wingMainR.position.set(0.19, 0, 0);
  wingGroupR.add(wingMainR);
  const wingTipR = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.01, 0.06), bodyMat);
  wingTipR.position.set(0.38, 0.006, 0);
  wingGroupR.add(wingTipR);
  wingGroupR.position.set(0, -0.02, -0.04);
  wingGroupR.rotation.z = 0.06;
  wingGroupR.rotation.y = -0.07;
  g.add(wingGroupR);

  // Tail fin
  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.1, 0.04), accentMat);
  tailFin.position.set(0, 0.06, -0.26);
  tailFin.rotation.x = -0.15;
  g.add(tailFin);

  // Horizontal stabilizer
  const hStab = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.008, 0.035), accentMat);
  hStab.position.set(0, 0.005, -0.26);
  g.add(hStab);

  // Engines
  const engineGeo = new THREE.CylinderGeometry(0.025, 0.032, 0.07, 8);
  const engine1 = new THREE.Mesh(engineGeo, engineMat);
  engine1.rotation.x = Math.PI / 2;
  engine1.position.set(-0.14, -0.04, -0.03);
  g.add(engine1);
  const engine2 = new THREE.Mesh(engineGeo, engineMat);
  engine2.rotation.x = Math.PI / 2;
  engine2.position.set(0.14, -0.04, -0.03);
  g.add(engine2);

  // Windows
  for (let i = -2; i <= 2; i++) {
    const win = new THREE.Mesh(new THREE.CircleGeometry(0.012, 6), windowMat);
    win.position.set(0, -0.03, i * 0.07);
    win.rotation.x = Math.PI / 2;
    g.add(win);
  }

  // Tail cone
  const tailCone = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.06, 8), bodyMat);
  tailCone.rotation.x = Math.PI / 2;
  tailCone.position.z = -0.3;
  g.add(tailCone);

  g.position.set(2.8, 1.8, 2.2);
  g.rotation.y = -0.8;
  g.rotation.z = 0.2;
  g.scale.set(1.0, 1.0, 1.0);
  return g;
}

const airplane = createAirplane();
scene.add(airplane);

// ===== PERSON =====
const personGroup = new THREE.Group();
personGroup.visible = false;
scene.add(personGroup);
personGroup.add(new THREE.Mesh(
  new THREE.SphereGeometry(0.06, 12, 12),
  new THREE.MeshBasicMaterial({ color: 0xffd700, blending: THREE.AdditiveBlending })
));
personGroup.add(new THREE.Mesh(
  new THREE.SphereGeometry(0.1, 12, 12),
  new THREE.MeshBasicMaterial({ color: 0xffd700, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false })
));

const trailMat = new THREE.PointsMaterial({
  color: 0xffd700, size: 0.015, transparent: true, opacity: 0.5,
  blending: THREE.AdditiveBlending, depthWrite: false,
});
const trailGeo = new THREE.BufferGeometry();
const trailPosArr = new Float32Array(30 * 3);
trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPosArr, 3));
const trail = new THREE.Points(trailGeo, trailMat);
scene.add(trail);

// ===== FLIGHT ANIMATION =====
let isAnimating = false;
let animStartTime = 0;
const ANIM_DURATION = 1800;
let flightCurve = null;
let onComplete = null;

function startFlight(marker, callback) {
  if (isAnimating) return;
  isAnimating = true;
  animStartTime = performance.now();
  const startPos = new THREE.Vector3();
  airplane.getWorldPosition(startPos);
  const endPos = marker._outerPos.clone();
  const mid = new THREE.Vector3().addVectors(startPos, endPos).multiplyScalar(0.5);
  mid.y += 1.0;
  flightCurve = new THREE.QuadraticBezierCurve3(startPos, mid, endPos);
  personGroup.position.copy(startPos);
  personGroup.visible = true;
  trailPositions.length = 0;
  for (let i = 0; i < 30; i++) trailPositions.push(startPos.clone());
  controls.autoRotate = false;
  onComplete = callback;
}

const trailPositions = [];

function updateFlight(time) {
  if (!isAnimating || !flightCurve) return;
  const elapsed = time - animStartTime;
  const t = Math.min(elapsed / ANIM_DURATION, 1);
  const easeT = 1 - Math.pow(1 - t, 3);
  const pos = flightCurve.getPoint(easeT);
  personGroup.position.copy(pos);
  trailPositions.push(pos.clone());
  if (trailPositions.length > 30) trailPositions.shift();
  const arr = trail.geometry.attributes.position.array;
  for (let i = 0; i < trailPositions.length; i++) {
    arr[i * 3] = trailPositions[i].x;
    arr[i * 3 + 1] = trailPositions[i].y;
    arr[i * 3 + 2] = trailPositions[i].z;
  }
  trail.geometry.attributes.position.needsUpdate = true;
  trail.geometry.setDrawRange(0, trailPositions.length);
  if (t >= 1) {
    isAnimating = false;
    personGroup.visible = false;
    controls.autoRotate = true;
    trail.geometry.setDrawRange(0, 0);
    if (onComplete) onComplete();
  }
}

// ===== OVERLAY SYSTEM =====
function showSection(id) {
  document.querySelectorAll('section').forEach(s => s.classList.remove('active'));
  const el = document.getElementById(id);
  if (el) el.classList.add('active');
  controls.autoRotate = false;
}

function hideAllSections() {
  document.querySelectorAll('section').forEach(s => s.classList.remove('active'));
  controls.autoRotate = true;
}

// Expose globally for inline onclick
window.showSection = showSection;
window.hideAllSections = hideAllSections;

// ===== INTERACTION =====
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
let hoveredMarker = null;

renderer.domElement.addEventListener('mousemove', (event) => {
  const rect = renderer.domElement.getBoundingClientRect();
  mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(mouse, camera);
  const markerObjects = [];
  markers.forEach(m => markerObjects.push(m._ring, m._dot, m._glowDot, m._pulseRing));
  const intersects = raycaster.intersectObjects(markerObjects);
  renderer.domElement.style.cursor = intersects.length > 0 ? 'pointer' : 'default';
  let found = null;
  if (intersects.length > 0) {
    for (const m of markers) {
      if ([m._ring, m._dot, m._glowDot, m._pulseRing].includes(intersects[0].object)) { found = m; break; }
    }
  }
  if (found !== hoveredMarker) {
    if (hoveredMarker) hoveredMarker._ring.material.opacity = 0.9;
    if (found) found._ring.material.opacity = 1;
    hoveredMarker = found;
  }
});

renderer.domElement.addEventListener('click', (event) => {
  if (isAnimating) return;
  const rect = renderer.domElement.getBoundingClientRect();
  mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(mouse, camera);
  const markerObjects = [];
  markers.forEach(m => markerObjects.push(m._ring, m._dot, m._glowDot, m._pulseRing));
  const intersects = raycaster.intersectObjects(markerObjects);
  let clicked = null;
  if (intersects.length > 0) {
    for (const m of markers) {
      if ([m._ring, m._dot, m._glowDot, m._pulseRing].includes(intersects[0].object)) { clicked = m; break; }
    }
  }
  if (clicked) {
    startFlight(clicked, () => showSection(clicked.id));
  }
});

// ===== ANIMATION LOOP =====
function animate(time) {
  requestAnimationFrame(animate);
  updateFlight(time);

  const pulse = 0.3 + 0.3 * Math.sin(time * 0.003);
  markers.forEach(m => { m._pulseRing.material.opacity = pulse; });

  airplane.position.y = 1.8 + 0.08 * Math.sin(time * 0.001);
  airplane.rotation.z = 0.2 + 0.04 * Math.sin(time * 0.0008);

  clouds.rotation.y += 0.0001;

  moonAngle += 0.002;
  moon.position.x = 3.2 * Math.cos(moonAngle);
  moon.position.z = 3.2 * Math.sin(moonAngle);
  moon.position.y = 0.3 * Math.sin(moonAngle * 1.5);
  moonGlow.position.copy(moon.position);

  meteors.forEach(met => {
    met.timer += 0.016;
    if (met.timer > met.delay + met.duration) { met.timer = 0; met.delay = 5 + Math.random() * 20; }
    if (met.timer > met.delay) {
      const progress = (met.timer - met.delay) / met.duration;
      met.mesh.material.opacity = Math.sin(progress * Math.PI) * 0.5;
    } else {
      met.mesh.material.opacity = 0;
    }
  });

  controls.update();
  renderer.render(scene, camera);
}
animate();

// ===== RESIZE =====
window.addEventListener('resize', () => {
  const w = container.clientWidth;
  const h = container.clientHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
});

// ===== INTERSECTION OBSERVER =====
const obs = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting && !document.querySelector('section.active')) controls.autoRotate = true;
  });
}, { threshold: 0.3 });
obs.observe(container);
