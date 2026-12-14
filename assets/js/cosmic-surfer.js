/* ============================================================================
   ⚡ 코스믹 광속 서퍼 (Cosmic Surfer) — 3D 은하 레일 질주
   ----------------------------------------------------------------------------
   · Three.js r160 + UnrealBloomPass (빛 번짐)
   · 이미지 파일 0장 — 성운 배경·별·그리드·스프라이트까지 전부 캔버스/셰이더로 생성
   · Web Audio 실시간 합성 BGM + 효과음
   · 니어미스 / 하이퍼 부스트 / 섹터 전환 / 점프 링
   ========================================================================== */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

/* ---------------------------------------------------------------- 0) 오류 수집 */
const ERR = (window.__errors = window.__errors || []);
window.addEventListener('error', (e) => ERR.push('error: ' + (e.message || e.error)));
window.addEventListener('unhandledrejection', (e) => {
  ERR.push('rejection: ' + ((e.reason && e.reason.message) || e.reason));
});

/* ---------------------------------------------------------------- 1) DOM */
const stage = document.getElementById('csStage');
const canvas = document.getElementById('csCanvas');
const el = {
  score: document.getElementById('csScore'),
  best: document.getElementById('csBest'),
  dist: document.getElementById('csDist'),
  combo: document.getElementById('csCombo'),
  comboVal: document.getElementById('csComboVal'),
  boost: document.getElementById('csBoostFill'),
  boostBox: document.getElementById('csBoost'),
  sector: document.getElementById('csSector'),
  snd: document.getElementById('csSnd'),
  idle: document.getElementById('csIdle'),
  over: document.getElementById('csOver'),
  start: document.getElementById('csStart'),
  retry: document.getElementById('csRetry'),
  hint: document.getElementById('csHint'),
  idleBest: document.getElementById('csIdleBest'),
  ovScore: document.getElementById('csOvScore'),
  ovBest: document.getElementById('csOvBest'),
  ovDist: document.getElementById('csOvDist'),
  ovCombo: document.getElementById('csOvCombo'),
  ovNew: document.getElementById('csOvNew'),
  flash: document.getElementById('csFlash'),
  banner: document.getElementById('csBanner'),
  hyper: document.getElementById('csHyper'),
  err: document.getElementById('csErr')
};

/* ---------------------------------------------------------------- 2) 언어 · 저장 */
const LANG = () => (document.documentElement.getAttribute('data-lang') === 'en' ? 'en' : 'ko');
const TXT = {
  ko: {
    hint: '← → 레인 이동 · ↑ 점프 · ↓ 슬라이드',
    hint2: '코어를 모아 하이퍼 부스트!',
    best: (n) => '지난 최고 기록 ' + n + '점',
    sndOn: '소리 끄기',
    sndOff: '소리 켜기',
    near: '니어미스', hyper: '하이퍼 부스트', ring: '링 통과',
    sectors: ['시안 성운', '마젠타 펄서', '골드 초신성']
  },
  en: {
    hint: '← → lanes · ↑ jump · ↓ slide',
    hint2: 'Collect cores to fill the hyper gauge',
    best: (n) => 'Your best so far: ' + n,
    sndOn: 'Mute sound',
    sndOff: 'Unmute sound',
    near: 'NEAR MISS', hyper: 'HYPER BOOST', ring: 'RING CLEAR',
    sectors: ['CYAN NEBULA', 'MAGENTA PULSAR', 'GOLD SUPERNOVA']
  }
};
const T = () => TXT[LANG()];

function lsGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }

const BEST_KEY = 'koong_cs_best';
const SOUND_KEY = 'koong_cs_sound';
let bestScore = parseInt(lsGet(BEST_KEY) || '0', 10) || 0;
let soundOn = lsGet(SOUND_KEY) !== 'off';

const REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const IS_SMALL = Math.min(window.innerWidth, window.innerHeight) < 620;

/* ---------------------------------------------------------------- 3) 상수 */
const LANES = [-2.3, 0, 2.3];
const TRACK_HALF = 3.75;
const BASE_Y = 0.86;          /* 호버 고도 */
const PLAY = {
  halfW: 0.52, halfH: 0.42, halfZ: 0.62,
  slideHalfH: 0.24
};
const GATE_BOTTOM = 1.18, GATE_TOP = 2.50;   /* 슬라이드 통과 또는 높은 점프로 넘기 */
const CRYSTAL_HALF_H = 0.68, CRYSTAL_HALF_W = 0.68, CRYSTAL_HALF_Z = 0.65;
const SECTOR_LEN = 600;       /* m */
const BOOST_MAX = 100;

/* 섹터별 색 */
const THEMES = [
  { sky: 0x05070e, fog: 0x03070f, rail: 0x00f0ff, glow: 0x41f6ff, core: 0x9ffcff, amb: 0x0d2a36 },
  { sky: 0x0a0410, fog: 0x0a030f, rail: 0xff2a85, glow: 0xff6bb0, core: 0xffd0e8, amb: 0x2a0a2c },
  { sky: 0x0b0703, fog: 0x0c0803, rail: 0xffc24b, glow: 0xffdf8a, core: 0xfff3c9, amb: 0x2e1d05 }
];

/* ---------------------------------------------------------------- 4) 렌더러 */
let renderer = null;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: !IS_SMALL, powerPreference: 'high-performance', alpha: false });
} catch (e) {
  if (el.err) { el.err.hidden = false; }
  throw e;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, IS_SMALL ? 1.5 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;

const scene = new THREE.Scene();
scene.background = makeNebula();
scene.backgroundIntensity = 0.55;
scene.fog = new THREE.FogExp2(0x02040c, 0.0105);

const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 320);
camera.position.set(0, 2.35, 6.4);

/* ---------------------------------------------------------------- 5) 캔버스 텍스처 (이미지 파일 없이) */
function makeNebula() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 512;
  const g = c.getContext('2d');
  const base = g.createLinearGradient(0, 0, 0, 512);
  base.addColorStop(0, '#010207');
  base.addColorStop(0.40, '#03040f');
  base.addColorStop(0.60, '#050310');
  base.addColorStop(1, '#010208');
  g.fillStyle = base;
  g.fillRect(0, 0, 1024, 512);

  const blobs = [
    ['#1b3fff', 0.20, 0.42, 0.46], ['#00e5ff', 0.34, 0.30, 0.30],
    ['#7a2bff', 0.62, 0.52, 0.40], ['#ff2a85', 0.78, 0.28, 0.26],
    ['#00ffd0', 0.10, 0.62, 0.22], ['#ffb347', 0.90, 0.66, 0.18],
    ['#2a1b7a', 0.50, 0.74, 0.34]
  ];
  g.globalCompositeOperation = 'lighter';
  blobs.forEach(([col, x, y, r]) => {
    const rg = g.createRadialGradient(x * 1024, y * 512, 0, x * 1024, y * 512, r * 1024);
    rg.addColorStop(0, col);
    rg.addColorStop(0.45, col);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalAlpha = 0.10;
    g.fillStyle = rg;
    g.fillRect(0, 0, 1024, 512);
  });
  /* 별 점 */
  g.globalAlpha = 1;
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 1100; i++) {
    const x = Math.random() * 1024, y = Math.random() * 512;
    const s = Math.random() < 0.9 ? 0.7 : 1.3;
    g.fillStyle = 'rgba(255,255,255,' + (0.10 + Math.random() * 0.5).toFixed(2) + ')';
    g.fillRect(x, y, s, s);
  }
  g.globalCompositeOperation = 'source-over';
  /* 아래·위를 확실하게 어둡게 */
  const vig = g.createLinearGradient(0, 0, 0, 512);
  vig.addColorStop(0, 'rgba(1,2,7,0.94)');
  vig.addColorStop(0.38, 'rgba(1,2,7,0.35)');
  vig.addColorStop(0.62, 'rgba(1,2,7,0.32)');
  vig.addColorStop(1, 'rgba(1,2,7,0.92)');
  g.fillStyle = vig;
  g.fillRect(0, 0, 1024, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeGlowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const rg = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  rg.addColorStop(0, 'rgba(255,255,255,1)');
  rg.addColorStop(0.22, 'rgba(255,255,255,0.72)');
  rg.addColorStop(0.55, 'rgba(255,255,255,0.16)');
  rg.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = rg;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const GLOW_TEX = makeGlowTexture();

function makeGridTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 128, 128);
  g.strokeStyle = 'rgba(255,255,255,0.85)';
  g.lineWidth = 3;
  g.strokeRect(0.5, 0.5, 127, 127);
  g.fillStyle = 'rgba(255,255,255,0.5)';
  g.fillRect(0, 0, 128, 2);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeWallTexture() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 256;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 64, 256);
  for (let i = 0; i < 9; i++) {
    g.fillStyle = 'rgba(255,255,255,' + (0.55 - i * 0.05).toFixed(2) + ')';
    g.fillRect(0, i * 28, 64, 6);
  }
  const rg = g.createLinearGradient(0, 256, 0, 0);
  rg.addColorStop(0, 'rgba(255,255,255,1)');
  rg.addColorStop(1, 'rgba(255,255,255,0)');
  g.globalCompositeOperation = 'destination-in';
  g.fillStyle = rg;
  g.fillRect(0, 0, 64, 256);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* ---------------------------------------------------------------- 6) 조명 */
const ambLight = new THREE.AmbientLight(0x2a3a52, 0.9);
scene.add(ambLight);
const hemi = new THREE.HemisphereLight(0x335577, 0x050510, 0.7);
scene.add(hemi);
const playerLight = new THREE.PointLight(0x41f6ff, 8, 16, 2);
playerLight.position.set(0, 1.6, 1.2);
scene.add(playerLight);

/* ---------------------------------------------------------------- 7) 트랙 */
const world = new THREE.Group();
scene.add(world);

const railMat = new THREE.MeshBasicMaterial({ color: THEMES[0].rail, toneMapped: false });
const railMatDim = new THREE.MeshBasicMaterial({ color: THEMES[0].rail, transparent: true, opacity: 0.22, toneMapped: false });
const gridTex = makeGridTexture();
gridTex.repeat.set(3, 120);
const floorMat = new THREE.MeshBasicMaterial({
  map: gridTex, color: THEMES[0].rail, transparent: true, opacity: 0.09,
  blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false
});
const roadMat = new THREE.MeshBasicMaterial({ color: 0x04060f });
const road = new THREE.Mesh(new THREE.PlaneGeometry(TRACK_HALF * 2 + 1.4, 520), roadMat);
road.rotation.x = -Math.PI / 2;
road.position.set(0, -0.04, -240);
world.add(road);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(TRACK_HALF * 2, 520), floorMat);
floor.rotation.x = -Math.PI / 2;
floor.position.set(0, 0.001, -240);
world.add(floor);

/* 레인 3줄 네온 레일 */
const laneRails = [];
LANES.forEach((x) => {
  const r = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.03, 520), railMat);
  r.position.set(x, 0.035, -240);
  world.add(r);
  laneRails.push(r);
});
/* 바깥 경계 레일 */
[-TRACK_HALF, TRACK_HALF].forEach((x) => {
  const r = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 520), railMatDim);
  r.position.set(x, 0.05, -240);
  world.add(r);
  laneRails.push(r);
});

/* 좌우 벽 (빛의 커튼) */
const wallTex = makeWallTexture();
wallTex.repeat.set(1, 46);
const wallMat = new THREE.MeshBasicMaterial({
  map: wallTex, color: THEMES[0].glow, transparent: true, opacity: 0.07,
  blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false
});
[-1, 1].forEach((s) => {
  const w = new THREE.Mesh(new THREE.PlaneGeometry(520, 3.4), wallMat);
  w.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2;
  w.position.set(s * (TRACK_HALF + 0.42), 1.7, -240);
  world.add(w);
});

/* 가로 타이 (속도감) */
const ties = [];
const tieMat = new THREE.MeshBasicMaterial({ color: THEMES[0].rail, transparent: true, opacity: 0.14, toneMapped: false });
for (let i = 0; i < 30; i++) {
  const t = new THREE.Mesh(new THREE.BoxGeometry(TRACK_HALF * 2, 0.02, 0.12), tieMat);
  t.position.set(0, 0.02, -i * 9 - 4);
  world.add(t);
  ties.push(t);
}

/* ---------------------------------------------------------------- 8) 별 · 워프 라인 */
const STAR_N = IS_SMALL ? 1100 : 2000;
const starGeo = new THREE.BufferGeometry();
const starPos = new Float32Array(STAR_N * 3);
const starCol = new Float32Array(STAR_N * 3);
for (let i = 0; i < STAR_N; i++) {
  starPos[i * 3] = (Math.random() - 0.5) * 120;
  starPos[i * 3 + 1] = (Math.random() - 0.5) * 60 + 4;
  starPos[i * 3 + 2] = -Math.random() * 240 + 8;
  const t2 = 0.6 + Math.random() * 0.4;
  starCol[i * 3] = t2 * 0.7;
  starCol[i * 3 + 1] = t2 * 0.9;
  starCol[i * 3 + 2] = t2;
}
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
const starMat = new THREE.PointsMaterial({
  size: 0.34, map: GLOW_TEX, vertexColors: true, transparent: true, opacity: 0.8,
  blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true, toneMapped: false
});
const stars = new THREE.Points(starGeo, starMat);
stars.frustumCulled = false;
scene.add(stars);

const WARP_N = IS_SMALL ? 130 : 220;
const warpGeo = new THREE.BufferGeometry();
const warpPos = new Float32Array(WARP_N * 6);
const warpSeed = [];
for (let i = 0; i < WARP_N; i++) {
  const a = Math.random() * Math.PI * 2;
  const rad = 2.6 + Math.random() * 13;
  const f = Math.random() * Math.PI * 2, r = Math.random() * 12;
  warpSeed.push({ x: Math.cos(f) * (3 + r), y: 0.8 + Math.abs(Math.sin(f)) * (2 + r * 0.7), z: -Math.random() * 240, len: 1 + Math.random() * 3 });
}
warpGeo.setAttribute('position', new THREE.BufferAttribute(warpPos, 3));
const warpMat = new THREE.LineBasicMaterial({
  color: 0x8fe9ff, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false
});
const warp = new THREE.LineSegments(warpGeo, warpMat);
warp.frustumCulled = false;
scene.add(warp);

/* ---------------------------------------------------------------- 9) 플레이어 */
const player = {
  lane: 1, x: 0, y: BASE_Y, vy: 0, jumping: false,
  sliding: false, slideT: 0, bank: 0, alive: true,
  squash: 0, invuln: 0, dead: false
};
const playerGroup = new THREE.Group();
playerGroup.position.set(0, BASE_Y, 0);
scene.add(playerGroup);

const hullMat = new THREE.MeshBasicMaterial({ color: 0xd6ffff, toneMapped: false });
const coreMat = new THREE.MeshBasicMaterial({ color: THEMES[0].core, toneMapped: false });
const wingMat = new THREE.MeshBasicMaterial({
  color: THEMES[0].rail, transparent: true, opacity: 0.92,
  blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false
});
const hull = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.35, 5), hullMat);
hull.rotation.x = -Math.PI / 2;
hull.position.z = -0.12;
playerGroup.add(hull);
const nose = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), coreMat);
nose.position.z = -0.62;
playerGroup.add(nose);
const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(0.4, 1),
  new THREE.MeshBasicMaterial({ color: THEMES[0].rail, wireframe: true, transparent: true, opacity: 0.55, toneMapped: false }));
shell.scale.set(1.1, 0.7, 1.3);
playerGroup.add(shell);
const wings = [];
[-1, 1].forEach((s) => {
  const w = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.03, 0.32), wingMat);
  w.position.set(s * 0.82, 0.06, 0.34);
  w.rotation.y = s * 0.52;
  w.rotation.z = s * 0.3;
  playerGroup.add(w);
  const tip = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.28), coreMat);
  tip.position.set(s * 1.52, 0.14, 0.72);
  playerGroup.add(tip);
  wings.push(w);
});
const fin = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.4, 0.46), wingMat);
fin.position.set(0, 0.2, 0.5);
playerGroup.add(fin);
const glowSprite = new THREE.Sprite(new THREE.SpriteMaterial({
  map: GLOW_TEX, color: THEMES[0].glow, transparent: true, opacity: 0.85,
  blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false
}));
glowSprite.scale.set(1.35, 1.35, 1);
  glowSprite.material.opacity = 0.45;
playerGroup.add(glowSprite);

/* 에너지 트레일 */
const TRAIL_N = 54;
const trailGeo = new THREE.BufferGeometry();
const trailPos = new Float32Array(TRAIL_N * 3);
const trailCol = new Float32Array(TRAIL_N * 3);
for (let i = 0; i < TRAIL_N; i++) { trailPos[i * 3 + 2] = 1000; }
trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
trailGeo.setAttribute('color', new THREE.BufferAttribute(trailCol, 3));
const trailMat = new THREE.PointsMaterial({
  size: 0.5, map: GLOW_TEX, vertexColors: true, transparent: true, opacity: 0.9,
  blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true, toneMapped: false
});
const trail = new THREE.Points(trailGeo, trailMat);
trail.frustumCulled = false;
scene.add(trail);
const trailHist = [];

/* ---------------------------------------------------------------- 10) 오브젝트 풀 */
function makeCrystal() {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.85, 0), new THREE.MeshStandardMaterial({
    color: 0x1b0d2e, emissive: 0x7a1ee0, emissiveIntensity: 0.55,
    metalness: 0.85, roughness: 0.22, flatShading: true
  }));
  m.scale.set(0.95, 1.28, 0.95);
  m.position.y = 0.86;
  g.add(m);
  const wire = new THREE.Mesh(new THREE.OctahedronGeometry(0.88, 0), new THREE.MeshBasicMaterial({
    color: 0xd08bff, wireframe: true, transparent: true, opacity: 0.42, toneMapped: false
  }));
  wire.scale.set(0.95, 1.28, 0.95);
  wire.position.y = 0.86;
  g.add(wire);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({
    map: GLOW_TEX, color: 0x9b4bff, transparent: true, opacity: 0.45,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false
  }));
  sp.scale.set(3.2, 3.2, 1);
  sp.position.y = 0.86;
  g.add(sp);
  g.visible = false;
  g.userData.wire = wire;
  return g;
}

function makeGate() {
  const g = new THREE.Group();
  const postMat = new THREE.MeshBasicMaterial({ color: 0xff2a85, transparent: true, opacity: 0.55, toneMapped: false });
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xff3d8f, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, toneMapped: false
  });
  [-1, 1].forEach((s) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.4, 0.16), postMat);
    p.position.set(s * (TRACK_HALF + 0.1), 1.7, 0);
    g.add(p);
  });
  const beamH = GATE_TOP - GATE_BOTTOM;
  const beam = new THREE.Mesh(new THREE.BoxGeometry(TRACK_HALF * 2 + 0.4, beamH, 0.34), beamMat);
  beam.position.set(0, (GATE_TOP + GATE_BOTTOM) / 2, 0);
  g.add(beam);
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(TRACK_HALF * 2 + 0.4, beamH), new THREE.MeshBasicMaterial({
    color: 0xff2a85, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending,
    depthWrite: false, side: THREE.DoubleSide, toneMapped: false
  }));
  plane.position.set(0, (GATE_TOP + GATE_BOTTOM) / 2, 0);
  g.add(plane);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({
    map: GLOW_TEX, color: 0xff2a85, transparent: true, opacity: 0.5,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false
  }));
  sp.scale.set(9, 2.6, 1);
  sp.position.set(0, (GATE_TOP + GATE_BOTTOM) / 2, 0);
  g.add(sp);
  g.visible = false;
  g.userData.beam = beam;
  return g;
}

function makeDrifter() {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0x140a26, emissive: 0xff2a85, emissiveIntensity: 0.5,
    metalness: 0.9, roughness: 0.25, flatShading: true
  });
  const a = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), mat);
  a.scale.set(1.0, 0.8, 1.0);
  g.add(a);
  const b = new THREE.Mesh(new THREE.TetrahedronGeometry(0.4, 0), mat);
  b.position.set(0.55, 0.34, -0.12);
  g.add(b);
  const c = new THREE.Mesh(new THREE.TetrahedronGeometry(0.3, 0), mat);
  c.position.set(-0.5, -0.3, 0.1);
  g.add(c);
  const wire = new THREE.Mesh(new THREE.IcosahedronGeometry(0.78, 0), new THREE.MeshBasicMaterial({
    color: 0xff9ac6, wireframe: true, transparent: true, opacity: 0.35, toneMapped: false
  }));
  g.add(wire);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({
    map: GLOW_TEX, color: 0xff2a85, transparent: true, opacity: 0.4,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false
  }));
  sp.scale.set(3.0, 3.0, 1);
  g.add(sp);
  g.visible = false;
  g.userData.wire = wire;
  return g;
}

function makeCore() {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.26, 1), new THREE.MeshBasicMaterial({
    color: 0xffffff, toneMapped: false
  }));
  g.add(m);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.035, 6, 20), new THREE.MeshBasicMaterial({
    color: THEMES[0].core, transparent: true, opacity: 0.9, toneMapped: false
  }));
  ring.rotation.x = Math.PI / 2;
  g.add(ring);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({
    map: GLOW_TEX, color: THEMES[0].core, transparent: true, opacity: 0.9,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false
  }));
  sp.scale.set(1.9, 1.9, 1);
  g.add(sp);
  g.visible = false;
  g.userData.ring = ring;
  g.userData.sp = sp;
  g.userData.mat = m.material;
  return g;
}

function makeRingGate() {
  const g = new THREE.Group();
  const torus = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.085, 8, 44), new THREE.MeshBasicMaterial({
    color: 0xffe36e, transparent: true, opacity: 0.95, toneMapped: false
  }));
  g.add(torus);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({
    map: GLOW_TEX, color: 0xffe36e, transparent: true, opacity: 0.35,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false
  }));
  sp.scale.set(4.4, 4.4, 1);
  g.add(sp);
  g.visible = false;
  g.userData.torus = torus;
  return g;
}

const pool = {
  crystals: [], gates: [], drifters: [], cores: [], rings: []
};
for (let i = 0; i < 10; i++) { const o = makeCrystal(); world.add(o); pool.crystals.push(o); }
for (let i = 0; i < 6; i++) { const o = makeGate(); world.add(o); pool.gates.push(o); }
for (let i = 0; i < 8; i++) { const o = makeDrifter(); world.add(o); pool.drifters.push(o); }
for (let i = 0; i < 34; i++) { const o = makeCore(); world.add(o); pool.cores.push(o); }
for (let i = 0; i < 5; i++) { const o = makeRingGate(); world.add(o); pool.rings.push(o); }

/* 파티클 (폭발 · 스파크) */
const PART_N = IS_SMALL ? 260 : 420;
const partGeo = new THREE.BufferGeometry();
const partPos = new Float32Array(PART_N * 3);
const partCol = new Float32Array(PART_N * 3);
partGeo.setAttribute('position', new THREE.BufferAttribute(partPos, 3));
partGeo.setAttribute('color', new THREE.BufferAttribute(partCol, 3));
const partMat = new THREE.PointsMaterial({
  size: 0.42, map: GLOW_TEX, vertexColors: true, transparent: true, opacity: 0.95,
  blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true, toneMapped: false
});
const particles = new THREE.Points(partGeo, partMat);
particles.frustumCulled = false;
scene.add(particles);
const partList = [];
for (let i = 0; i < PART_N; i++) partList.push({ life: 0, max: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 1, g: 1, b: 1 });
partPos.fill(0);
for (let i = 0; i < PART_N; i++) partPos[i * 3 + 1] = -999;

/* ---------------------------------------------------------------- 11) 사운드 */
const Audio = (function () {
  let ctx = null, master = null, musicGain = null, sfxGain = null, noiseBuf = null;
  let timer = null, step = 0, nextTime = 0, running = false;
  const BPM = 132, STEP = 60 / BPM / 4;   /* 16분음표 */

  function init() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = soundOn ? 0.9 : 0.0;
      master.connect(ctx.destination);
      musicGain = ctx.createGain();
      musicGain.gain.value = 0.5;
      musicGain.connect(master);
      sfxGain = ctx.createGain();
      sfxGain.gain.value = 0.85;
      sfxGain.connect(master);
      const len = Math.floor(ctx.sampleRate * 0.6);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { ctx = null; }
    return ctx;
  }

  function unmute(v) {
    if (!ctx) return;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.linearRampToValueAtTime(v ? 0.9 : 0.0, ctx.currentTime + 0.15);
  }

  function tone(freq, to, dur, type, vol, dest, when) {
    if (!ctx) return;
    const t = when || ctx.currentTime;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (to && to !== freq) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || sfxGain);
    o.start(t); o.stop(t + dur + 0.02);
  }

  function noise(dur, vol, filterFreq, when, dest) {
    if (!ctx || !noiseBuf) return;
    const t = when || ctx.currentTime;
    const s = ctx.createBufferSource();
    s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass'; f.frequency.value = filterFreq || 1800; f.Q.value = 0.9;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol || 0.1, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest || sfxGain);
    s.start(t); s.stop(t + dur + 0.02);
  }

  /* --- 패턴 --- */
  const ROOTS = [55.0, 43.65, 65.41, 49.0];        /* A1 · F1 · C2 · G1 */
  const CHORDS = [
    [0, 3, 7], [0, 4, 7], [0, 3, 7], [0, 4, 7]
  ];
  const PENTA = [0, 3, 5, 7, 10];

  function scheduleStep(s, t) {
    const bar = Math.floor(s / 16) % 4;
    const root = ROOTS[bar];
    const st = s % 16;

    /* 킥 */
    if (st % 8 === 0) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(120, t);
      o.frequency.exponentialRampToValueAtTime(42, t + 0.16);
      g.gain.setValueAtTime(0.34, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      o.connect(g); g.connect(musicGain); o.start(t); o.stop(t + 0.22);
    }
    /* 베이스 8분 */
    if (st % 2 === 0) {
      tone(root, root, 0.16, 'sawtooth', 0.10, musicGain, t);
    }
    /* 아르페지오 16분 */
    {
      const deg = PENTA[(st * 3 + bar * 2) % PENTA.length];
      const oct = 4 + (st % 8 === 6 ? 1 : 0);
      const f = root * Math.pow(2, oct) * Math.pow(2, deg / 12);
      tone(f, f * 1.002, 0.09, 'triangle', 0.035, musicGain, t);
    }
    /* 하이햇 */
    if (st % 2 === 1) noise(0.035, 0.028, 7200, t, musicGain);
    /* 패드 (마디 시작) */
    if (st === 0) {
      CHORDS[bar].forEach((d) => {
        const f = root * 4 * Math.pow(2, d / 12);
        tone(f * 0.996, f, 1.9, 'sawtooth', 0.018, musicGain, t);
        tone(f * 1.004, f, 1.9, 'sine', 0.02, musicGain, t);
      });
    }
    /* 리드 스파클 */
    if (st === 12) tone(root * 8, root * 8, 0.24, 'sine', 0.02, musicGain, t);
  }

  function loop() {
    if (!ctx || !running) return;
    const now = ctx.currentTime;
    while (nextTime < now + 0.22) {
      scheduleStep(step, nextTime);
      step++;
      nextTime += STEP;
    }
  }

  return {
    init,
    unlock() { init(); if (ctx && ctx.state === 'suspended') ctx.resume(); },
    mute(v) { unmute(v); },
    start() {
      init(); if (!ctx) return;
      if (ctx.state === 'suspended') ctx.resume();
      running = true;
      if (!timer) {
        nextTime = ctx.currentTime + 0.08;
        timer = setInterval(loop, 45);
      }
    },
    stop() { running = false; },
    duck(v) { if (!ctx || !musicGain) return; musicGain.gain.cancelScheduledValues(ctx.currentTime); musicGain.gain.linearRampToValueAtTime(v, ctx.currentTime + 0.3); },
    sfx: {
      move(dir) { if (!ctx) return; tone(dir > 0 ? 520 : 610, dir > 0 ? 700 : 470, 0.07, 'square', 0.045); },
      jump() { if (!ctx) return; tone(300, 820, 0.18, 'sine', 0.09); },
      land() { if (!ctx) return; tone(190, 110, 0.09, 'triangle', 0.06); noise(0.06, 0.04, 900); },
      slide() { if (!ctx) return; tone(680, 220, 0.16, 'sawtooth', 0.05); noise(0.18, 0.05, 1400); },
      core(combo) { if (!ctx) return; const f = 660 * Math.pow(2, Math.min(12, combo) / 12); tone(f, f * 1.5, 0.11, 'sine', 0.09); },
      near() { if (!ctx) return; tone(980, 1560, 0.09, 'triangle', 0.07); setTimeout(() => tone(1420, 1900, 0.09, 'sine', 0.05), 55); },
      ring() { if (!ctx) return; [0, 4, 7, 12].forEach((d, i) => setTimeout(() => tone(523.25 * Math.pow(2, d / 12), 523.25 * Math.pow(2, d / 12), 0.18, 'triangle', 0.06), i * 55)); },
      hyper() { if (!ctx) return; tone(160, 2400, 0.55, 'sawtooth', 0.10); noise(0.7, 0.10, 2600); tone(80, 55, 0.7, 'sine', 0.14); },
      crash() { if (!ctx) return; tone(220, 38, 0.5, 'sawtooth', 0.16); noise(0.55, 0.18, 420); },
      sector() { if (!ctx) return; [0, 5, 7, 12].forEach((d, i) => setTimeout(() => tone(392 * Math.pow(2, d / 12), 392 * Math.pow(2, d / 12), 0.3, 'sine', 0.055), i * 90)); }
    }
  };
})();

/* ---------------------------------------------------------------- 12) 입력 */
const keys = { left: false, right: false };
let pointer = null;
const SWIPE_MIN = 26;

function moveLane(dir) {
  if (state !== 'playing' || !player.alive) return;
  const next = Math.max(0, Math.min(LANES.length - 1, player.lane + dir));
  if (next === player.lane) {
    /* 벽에 붙었을 때 살짝 흔들림 */
    player.bank += dir * 0.12;
    return;
  }
  player.lane = next;
  Audio.sfx.move(dir);
  addRingPulse(player.x, player.y, 0.5, THEMES[sector].rail);
}

function doJump() {
  if (state !== 'playing' || !player.alive) return;
  if (player.jumping) return;
  if (player.sliding) { player.sliding = false; player.slideT = 0; }
  player.jumping = true;
  player.vy = 12.8;
  player.squash = 0.28;
  Audio.sfx.jump();
  addRingPulse(player.x, player.y - 0.3, 0.7, THEMES[sector].glow);
}

function doSlide() {
  if (state !== 'playing' || !player.alive) return;
  if (player.jumping) { player.vy = Math.min(player.vy, -14); return; }
  if (player.sliding) { player.slideT = Math.max(player.slideT, 0.42); return; }
  player.sliding = true;
  player.slideT = 0.62;
  player.squash = -0.2;
  Audio.sfx.slide();
}

function onKey(e, down) {
  const c = e.code;
  const blocked = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'];
  if (blocked.indexOf(c) >= 0) e.preventDefault();
  if (!down) return;
  if (e.repeat) return;
  if (c === 'ArrowLeft' || c === 'KeyA') moveLane(-1);
  else if (c === 'ArrowRight' || c === 'KeyD') moveLane(1);
  else if (c === 'ArrowUp' || c === 'KeyW' || c === 'Space') {
    if (state === 'playing') doJump();
    else triggerStart();
  } else if (c === 'ArrowDown' || c === 'KeyS') doSlide();
  else if (c === 'KeyM') toggleSound();
}
window.addEventListener('keydown', (e) => onKey(e, true));
window.addEventListener('keyup', (e) => onKey(e, false));

function pointerStart(e) {
  if (e.target.closest && e.target.closest('button')) return;
  if (state !== 'playing') { triggerStart(); return; }
  pointer = { id: e.pointerId, x: e.clientX, y: e.clientY, used: false, t: performance.now() };
  if (e.cancelable) e.preventDefault();
}
function pointerMove(e) {
  if (!pointer || e.pointerId !== pointer.id || pointer.used) return;
  const dx = e.clientX - pointer.x;
  const dy = e.clientY - pointer.y;
  if (Math.abs(dx) < SWIPE_MIN && Math.abs(dy) < SWIPE_MIN) return;
  if (e.cancelable) e.preventDefault();
  pointer.used = true;
  if (Math.abs(dx) > Math.abs(dy)) moveLane(dx > 0 ? 1 : -1);
  else if (dy < 0) doJump();
  else doSlide();
}
function pointerEnd(e) {
  if (!pointer || e.pointerId !== pointer.id) return;
  const dt = performance.now() - pointer.t;
  if (!pointer.used && dt < 320) doJump();          /* 톡 = 점프 */
  pointer = null;
}
stage.addEventListener('pointerdown', pointerStart, { passive: false });
stage.addEventListener('pointermove', pointerMove, { passive: false });
window.addEventListener('pointerup', pointerEnd);
window.addEventListener('pointercancel', (e) => { if (pointer) pointer = null; });

/* ---------------------------------------------------------------- 13) 상태 */
let state = 'idle';        /* idle | playing | over */
let sector = 0;
let sectorIndex = 0;
let speed = 0, dist = 0, bonus = 0, combo = 0, maxCombo = 0, comboT = 0;
let boost = 0, hyperT = 0, elapsed = 0, shake = 0, overAt = 0;
let spawnT = 0, coreT = 0, ringT = 0;
let flashV = 0, bannerT = 0;
let sectorBlend = 0, sectorFrom = 0, rollAngle = 0;
let qualityDrops = 0, frameAcc = 0, frameN = 0;

/* 현재 오브젝트 목록: 풀에서 꺼낸 것들 */
const act = { crystals: [], gates: [], drifters: [], cores: [], rings: [] };

function pick(arr, kind) {
  for (let i = 0; i < arr.length; i++) {
    if (!arr[i].visible) {
      arr[i].visible = true;
      return arr[i];
    }
  }
  /* 자리가 없으면 가장 오래된(가장 앞) 것을 재사용 */
  const o = arr[0];
  return o;
}

/* ---------------------------------------------------------------- 14) 파티클 · 링 */
let partCursor = 0;
function burst(x, y, z, hex, n, spread, forward) {
  const col = new THREE.Color(hex);
  const count = REDUCED ? Math.ceil(n * 0.6) : n;
  for (let i = 0; i < count; i++) {
    const p = partList[partCursor];
    partPos[partCursor * 3] = x;
    partPos[partCursor * 3 + 1] = y;
    partPos[partCursor * 3 + 2] = z;
    const a = Math.random() * Math.PI * 2, b = Math.random() * Math.PI;
    const sp = (0.5 + Math.random()) * spread;
    p.vx = Math.cos(a) * Math.sin(b) * sp;
    p.vy = Math.cos(b) * sp * 0.9;
    p.vz = Math.sin(a) * Math.sin(b) * sp + (forward || 0);
    p.life = 0.5 + Math.random() * 0.5;
    p.max = p.life;
    partCol[partCursor * 3] = col.r;
    partCol[partCursor * 3 + 1] = col.g;
    partCol[partCursor * 3 + 2] = col.b;
    partCursor = (partCursor + 1) % PART_N;
  }
  partGeo.attributes.position.needsUpdate = true;
  partGeo.attributes.color.needsUpdate = true;
}

function updateParticles(dt) {
  let dirty = false;
  for (let i = 0; i < PART_N; i++) {
    const p = partList[i];
    if (p.life <= 0) continue;
    p.life -= dt;
    dirty = true;
    if (p.life <= 0) {
      partPos[i * 3 + 1] = -999;
      continue;
    }
    p.vy -= 6.5 * dt;
    partPos[i * 3] += p.vx * dt;
    partPos[i * 3 + 1] += p.vy * dt;
    partPos[i * 3 + 2] += (p.vz + speed * 0.9) * dt;
    const f = Math.max(0, p.life / p.max);
    partCol[i * 3] *= 0.995;
    partCol[i * 3 + 1] *= 0.995;
    partCol[i * 3 + 2] *= 0.995;
    if (f < 0.25) { /* 살짝 어두워지며 사라짐 */ }
  }
  if (dirty) {
    partGeo.attributes.position.needsUpdate = true;
    partGeo.attributes.color.needsUpdate = true;
  }
}

/* 짧은 충격 링 (레인 이동·점프) — 풀 대신 단순 스프라이트 대신 파티클로 대체 */
function addRingPulse() { /* 파티클로 대신 표현 */ }

/* ---------------------------------------------------------------- 15) 스폰 */
function spawnCrystal(z) {
  const o = pick(pool.crystals, 'crystal');
  const lane = Math.floor(Math.random() * 3);
  o.position.set(LANES[lane], 0, z);
  o.userData.lane = lane;
  o.userData.passed = false;
  o.userData.kind = 'crystal';
  o.userData.spin = 0.4 + Math.random() * 0.5;
  o.userData.baseX = LANES[lane];
  act.crystals.push(o);
  return o;
}

function spawnGate(z) {
  const o = pick(pool.gates, 'gate');
  o.position.set(0, 0, z);
  o.userData.passed = false;
  o.userData.kind = 'gate';
  act.gates.push(o);
  return o;
}

function spawnDrifter(z) {
  const o = pick(pool.drifters, 'drifter');
  const lane = Math.floor(Math.random() * 3);
  o.position.set(LANES[lane], 1.95, z);
  o.userData.lane = lane;
  o.userData.baseY = 1.95;
  o.userData.amp = 0.22 + Math.random() * 0.28;
  o.userData.phase = Math.random() * Math.PI * 2;
  o.userData.passed = false;
  o.userData.kind = 'drifter';
  act.drifters.push(o);
  return o;
}

function spawnCore(z) {
  const o = pick(pool.cores, 'core');
  const lane = Math.floor(Math.random() * 3);
  const air = Math.random() < 0.34;
  o.position.set(LANES[lane], air ? 2.35 : BASE_Y, z);
  o.userData.taken = false;
  o.userData.phase = Math.random() * Math.PI * 2;
  o.userData.air = air;
  act.cores.push(o);
  return o;
}

function spawnRing(z) {
  const o = pick(pool.rings, 'ring');
  const lane = Math.floor(Math.random() * 3);
  o.position.set(LANES[lane], 1.15, z);
  o.userData.used = false;
  o.userData.lane = lane;
  act.rings.push(o);
  return o;
}

function clearWorld() {
  ['crystals', 'gates', 'drifters', 'cores', 'rings'].forEach((k) => {
    pool[k].forEach((o) => { o.visible = false; o.position.z = 999; });
    act[k].length = 0;
  });
  for (let i = 0; i < PART_N; i++) { partList[i].life = 0; partPos[i * 3 + 1] = -999; }
  partGeo.attributes.position.needsUpdate = true;
}

/* ---------------------------------------------------------------- 16) 시작 · 종료 */
function syncUI() {
  el.best.textContent = String(bestScore);
  el.idleBest.hidden = bestScore <= 0;
  el.idleBest.textContent = T().best(bestScore);
  el.hint.textContent = T().hint;
  el.snd.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
  el.snd.setAttribute('aria-label', soundOn ? T().sndOn : T().sndOff);
  el.snd.textContent = soundOn ? '🔊' : '🔇';
  el.sector.textContent = T().sectors[sector];
}

function triggerStart() {
  if (state === 'playing') return;
  if (state === 'over' && performance.now() - overAt < 520) return;
  startGame();
}

function startGame() {
  Audio.unlock();
  Audio.start();
  Audio.duck(0.5);
  state = 'playing';
  playerGroup.visible = true;
  player.lane = 1; player.x = 0;
  player.y = BASE_Y; player.vy = 0; player.jumping = false;
  player.sliding = false; player.slideT = 0; player.alive = true; player.bank = 0;
  player.invuln = 0; player.squash = 0;
  speed = 24; dist = 0; bonus = 0; combo = 0; maxCombo = 0; comboT = 0;
  boost = 0; hyperT = 0; elapsed = 0; shake = 0;
  sector = 0; sectorIndex = 0; sectorFrom = 0; sectorBlend = 1; rollAngle = 0;
  spawnT = 1.4; coreT = 0.7; ringT = 9;
  trailHist.length = 0;
  clearWorld();
  applyTheme(0, 1);
  bloom.strength = bloomBase;
  el.score.textContent = '0';
  el.dist.textContent = '0';
  el.combo.classList.remove('on');
  el.boostBox.classList.remove('full', 'on');
  el.boost.style.width = '0%';
  el.idle.hidden = true;
  el.over.hidden = true;
  el.hyper.classList.remove('on');
  el.banner.classList.remove('on');
  stage.classList.add('is-live');
  stage.classList.remove('is-veiled');
  el.hint.style.opacity = '1';
  banner(T().sectors[0]);
  syncUI();
}

function endGame() {
  if (!player.alive) return;
  player.alive = false;
  playerGroup.visible = false;
  state = 'over';
  overAt = performance.now();
  shake = REDUCED ? 0.25 : 0.9;
  Audio.sfx.crash();
  Audio.duck(0.22);
  burst(player.x, player.y, 0, 0xffffff, 60, 7, 6);
  burst(player.x, player.y, 0, THEMES[sector].rail, 40, 5, 4);
  flash('#ffffff', 0.5);

  const total = Math.floor(dist) + Math.floor(bonus);
  const isNew = total > bestScore;
  if (isNew) { bestScore = total; lsSet(BEST_KEY, String(bestScore)); }
  el.ovScore.textContent = String(total);
  el.ovBest.textContent = String(bestScore);
  el.ovDist.textContent = Math.floor(dist) + ' m';
  el.ovCombo.textContent = String(maxCombo);
  el.ovNew.hidden = !isNew;
  el.best.textContent = String(bestScore);
  el.idleBest.hidden = bestScore <= 0;
  el.idleBest.textContent = T().best(bestScore);

  setTimeout(() => {
    if (state !== 'over') return;
    el.over.hidden = false;
    el.hint.style.opacity = '0';
    stage.classList.add('is-veiled');
    stage.classList.remove('is-live');
    el.hyper.classList.remove('on');
    el.combo.classList.remove('on');
  }, 520);
}

/* ---------------------------------------------------------------- 17) 테마 */
const tmpColor = new THREE.Color();
function applyTheme(i, t) {
  const th = THEMES[i];
  scene.fog.color.lerp(tmpColor.setHex(th.fog), t);
  scene.fog.density = 0.0105;
  railMat.color.lerp(tmpColor.setHex(th.rail), t);
  railMatDim.color.lerp(tmpColor.setHex(th.rail), t);
  wallMat.color.lerp(tmpColor.setHex(th.glow), t);
  tieMat.color.lerp(tmpColor.setHex(th.rail), t);
  floorMat.color.lerp(tmpColor.setHex(th.rail), t);
  coreMat.color.lerp(tmpColor.setHex(th.core), t);
  wingMat.color.lerp(tmpColor.setHex(th.rail), t);
  shell.material.color.lerp(tmpColor.setHex(th.rail), t);
  glowSprite.material.color.lerp(tmpColor.setHex(th.glow), t);
  playerLight.color.lerp(tmpColor.setHex(th.glow), t);
  ambLight.color.lerp(tmpColor.setHex(th.amb), t);
  warpMat.color.lerp(tmpColor.setHex(th.glow), t);
  pool.cores.forEach((c) => {
    c.userData.ring.material.color.lerp(tmpColor.setHex(th.core), t);
    c.userData.sp.material.color.lerp(tmpColor.setHex(th.core), t);
  });
}

function flash(hex, strength) {
  el.flash.style.background = hex;
  el.flash.style.opacity = String(strength);
  flashV = strength;
}

function banner(text) {
  el.banner.textContent = text;
  el.banner.classList.add('on');
  bannerT = 2.2;
}
/* ---------------------------------------------------------------- 18) 포스트프로세싱 */
const composer = new EffectComposer(renderer);
composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, IS_SMALL ? 1.5 : 2));
const renderPass = new RenderPass(scene, camera);
composer.addPass(renderPass);
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.95, 0.5, 0.6);
composer.addPass(bloom);
composer.addPass(new OutputPass());
let bloomBase = 0.9;

/* ---------------------------------------------------------------- 19) 크기 · 카메라 */
let W = 360, H = 640, baseFov = 62;

function resize() {
  const rect = stage.getBoundingClientRect();
  W = Math.max(280, Math.round(rect.width));
  H = Math.max(320, Math.round(rect.height));
  const aspect = W / H;
  camera.aspect = aspect;

  /* 세로 화면에서도 3개 레인이 다 보이도록 화각을 계산 */
  const needHalfW = 4.15, camDist = 10.6;
  const vHalf = Math.atan((needHalfW / camDist) / aspect);
  baseFov = Math.max(56, Math.min(94, (vHalf * 180 / Math.PI) * 2));
  camera.fov = baseFov + (hyperT > 0 ? 22 : 0);
  camera.updateProjectionMatrix();

  if (aspect < 0.85) camera.position.set(0, 3.55, 9.9);
  else camera.position.set(0, 3.15, 9.4);

  renderer.setSize(W, H, false);
  composer.setSize(W, H);
}
window.addEventListener('resize', resize);
window.addEventListener('orientationchange', () => setTimeout(resize, 120));

/* ---------------------------------------------------------------- 20) 니어미스 · 충돌 */
function nearMiss() {
  combo += 1;
  if (combo > maxCombo) maxCombo = combo;
  comboT = 3.2;
  bonus += 30 + Math.min(90, combo * 6);
  boost = Math.min(BOOST_MAX, boost + 22);
  showCombo(true);
  Audio.sfx.near();
  burst(player.x, player.y, 0, 0xffffff, 10, 3.2, 1);
  bannerSmall(T().near);
}

function showCombo(on) {
  if (on) {
    el.comboVal.textContent = String(combo);
    el.combo.classList.add('on');
  } else {
    el.combo.classList.remove('on');
  }
}

let smallTO = 0;
function bannerSmall(text) {
  el.hyper.textContent = text;
  el.hyper.classList.add('on');
  clearTimeout(smallTO);
  smallTO = setTimeout(() => {
    el.hyper.classList.remove('on');
    el.hyper.textContent = T().hyper;
  }, 620);
}

function hitBox(px, py, pz, ox, oy, oz, prevOz, hw, hh, hz) {
  const zSpan = PLAY.halfZ + hz;
  const zMin = Math.min(prevOz, oz);
  const zMax = Math.max(prevOz, oz);
  const zHit = zMax >= (pz - zSpan) && zMin <= (pz + zSpan);
  return Math.abs(px - ox) < (PLAY.halfW + hw) &&
         Math.abs(py - oy) < ((player.sliding ? PLAY.slideHalfH : PLAY.halfH) + hh) &&
         zHit;
}

function checkNearMiss(o) {
  if (!player.alive || hyperT > 0) return;
  const kind = o.userData.kind;
  if (kind === 'gate') {
    const clearanceUnder = GATE_BOTTOM - (player.y + (player.sliding ? PLAY.slideHalfH : PLAY.halfH));
    const clearanceOver = (player.y - PLAY.halfH) - GATE_TOP;
    if ((clearanceUnder >= 0 && clearanceUnder < 0.38) || (clearanceOver >= 0 && clearanceOver < 0.45)) nearMiss();
    return;
  }
  const dx = Math.abs(player.x - o.position.x);
  const lateralGap = dx - (PLAY.halfW + (kind === 'drifter' ? 0.58 : CRYSTAL_HALF_W));
  const top = (kind === 'drifter' ? o.position.y + 0.50 : 0.86 + CRYSTAL_HALF_H);
  const verticalGap = (player.y - (player.sliding ? PLAY.slideHalfH : PLAY.halfH)) - top;
  if ((lateralGap >= 0 && lateralGap < 0.62) || (verticalGap >= 0 && verticalGap < 0.55)) nearMiss();
}

/* ---------------------------------------------------------------- 21) 하이퍼 */
function activateHyper() {
  hyperT = 3.6;
  boost = BOOST_MAX;
  player.invuln = 3.6;
  el.boostBox.classList.add('on', 'full');
  el.hyper.classList.add('on');
  Audio.sfx.hyper();
  flash('#ffffff', 0.85);
  shake = 0.6;
  /* 앞쪽 장애물을 빛으로 날려버림 */
  ['crystals', 'gates', 'drifters'].forEach((k) => {
    act[k].forEach((o) => {
      if (o.position.z > -70) boomObject(o, k);
    });
  });
  burst(player.x, player.y, 0, 0xffffff, 70, 9, 10);
}

function boomObject(o, kind) {
  if (!o.visible) return;
  o.visible = false;
  burst(o.position.x, o.position.y + 0.7, o.position.z, kind === 'gate' ? 0xff2a85 : 0xc47bff, 16, 5, 3);
  bonus += 20;
}

/* ---------------------------------------------------------------- 22) 섹터 */
function advanceSector(idx) {
  sectorIndex = idx;
  sector = idx % THEMES.length;
  sectorBlend = 0;
  applyTheme(sector, 0.001);
  rollAngle = REDUCED ? 0 : Math.PI * 2;
  flash('#ffffff', 0.45);
  Audio.sfx.sector();
  el.sector.textContent = T().sectors[sector];
  banner(T().sectors[sector]);
  boost = Math.min(BOOST_MAX, boost + 10);
}

/* ---------------------------------------------------------------- 23) HUD */
let lastHud = -1;
function updateHud() {
  const total = Math.floor(dist) + Math.floor(bonus);
  if (total !== lastHud) { el.score.textContent = String(total); lastHud = total; }
  el.dist.textContent = String(Math.floor(dist));
  const pct = Math.max(0, Math.min(100, boost));
  el.boost.style.width = pct.toFixed(1) + '%';
  if (pct >= 99.5 && hyperT <= 0) el.boostBox.classList.add('full');
}

/* ---------------------------------------------------------------- 24) 업데이트 */
function update(dt) {
  /* 파티클은 항상 */
  updateParticles(dt);

  /* 배경 스크롤 (idle에서도 은은하게) */
  const bgSpeed = state === 'playing' ? speed : 7;
  for (let i = 0; i < STAR_N; i++) {
    starPos[i * 3 + 2] += bgSpeed * dt * 0.55;
    if (starPos[i * 3 + 2] > 12) {
      starPos[i * 3 + 2] = -240 - Math.random() * 20;
      starPos[i * 3] = (Math.random() - 0.5) * 120;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 60 + 4;
    }
  }
  starGeo.attributes.position.needsUpdate = true;

  const stretch = 1 + (state === 'playing' ? speed / 26 : 0) + (hyperT > 0 ? 5.5 : 0);
  for (let i = 0; i < WARP_N; i++) {
    const s = warpSeed[i];
    s.z += bgSpeed * dt * 1.5;
    if (s.z > 10) { s.z = -240 - Math.random() * 30; s.x = (Math.random() - 0.5) * 26; s.y = 0.6 + Math.random() * 9; }
    warpPos[i * 6] = s.x; warpPos[i * 6 + 1] = s.y; warpPos[i * 6 + 2] = s.z;
    warpPos[i * 6 + 3] = s.x; warpPos[i * 6 + 4] = s.y; warpPos[i * 6 + 5] = s.z - 0.6 * stretch - s.len;
  }
  warpGeo.attributes.position.needsUpdate = true;
  warpMat.opacity = hyperT > 0 ? 0.95 : (state === 'playing' ? 0.5 : 0.25);

  /* 타이 스크롤 */
  const tdz = bgSpeed * dt;
  for (let i = 0; i < ties.length; i++) {
    ties[i].position.z += tdz;
    if (ties[i].position.z > 8) ties[i].position.z -= 270;
  }
  gridTex.offset.y -= tdz * 0.019;
  wallTex.offset.y -= tdz * 0.011;

  /* 대기 화면 호버 */
  if (state !== 'playing') {
    if (state === 'over') { updateCamera(dt); return; }
    player.y = BASE_Y + Math.sin(performance.now() * 0.0016) * 0.16;
    playerGroup.position.set(player.x, player.y, 0);
    playerGroup.rotation.z = Math.sin(performance.now() * 0.0009) * 0.12;
    shell.rotation.y += dt * 0.6;
    shell.rotation.x += dt * 0.22;
    updateTrail(dt);
    updateCamera(dt);
    return;
  }

  /* ---------- 플레이 ---------- */
  elapsed += dt;
  speed = Math.min(64, 24 + elapsed * 0.52);
  const moveSpeed = speed * (hyperT > 0 ? 1.75 : 1);
  dist += moveSpeed * dt;

  /* 섹터 */
  const idx = Math.floor(dist / SECTOR_LEN);
  if (idx > sectorIndex) advanceSector(idx);
  if (sectorBlend < 1) {
    sectorBlend = Math.min(1, sectorBlend + dt * 0.9);
    applyTheme(sector, Math.min(1, dt * 3.2));
    rollAngle = REDUCED ? 0 : Math.PI * 2 * (1 - easeOut(sectorBlend));
  } else {
    rollAngle = 0;
  }

  /* 콤보 타이머 */
  if (combo > 0) {
    comboT -= dt;
    if (comboT <= 0) { combo = 0; showCombo(false); }
  }

  /* 하이퍼 */
  if (player.invuln > 0) {
    player.invuln = Math.max(0, player.invuln - dt);
  }
  if (hyperT > 0) {
    hyperT -= dt;
    boost = Math.max(0, BOOST_MAX * (hyperT / 3.6));
    if (hyperT <= 0) {
      hyperT = 0; boost = 0; player.invuln = 0;
      el.boostBox.classList.remove('on', 'full');
      el.hyper.classList.remove('on');
      Audio.duck(0.5);
    } else {
      /* 지나가는 장애물 분쇄 */
      ['crystals', 'gates', 'drifters'].forEach((k) => {
        act[k].forEach((o) => { if (o.position.z > -46) boomObject(o, k); });
      });
    }
  } else if (boost >= BOOST_MAX) {
    activateHyper();
  }

  /* 플레이어 이동 */
  const targetX = LANES[player.lane];
  player.x += (targetX - player.x) * Math.min(1, dt * 13);
  player.bank += ((-(targetX - player.x) * 0.42) - player.bank) * Math.min(1, dt * 9);

  if (player.jumping) {
    player.vy -= 28 * dt;
    player.y += player.vy * dt;
    if (player.y <= BASE_Y) {
      player.y = BASE_Y; player.vy = 0; player.jumping = false;
      player.squash = -0.22;
      Audio.sfx.land();
      burst(player.x, 0.12, 0, THEMES[sector].glow, 8, 2.4, 1);
    }
  } else if (player.sliding) {
    player.slideT -= dt;
    if (player.slideT <= 0) player.sliding = false;
  }

  const showY = player.sliding ? BASE_Y * 0.42 : player.y;
  player.squash += (0 - player.squash) * Math.min(1, dt * 12);
  playerGroup.position.set(player.x, showY, 0);
  playerGroup.rotation.z = player.bank;
  playerGroup.rotation.x = THREE.MathUtils.clamp(player.vy * 0.018, -0.3, 0.3);

  shell.rotation.y += dt * (hyperT > 0 ? 6 : 1.6);
  shell.rotation.x += dt * 0.7;
  hull.rotation.y = Math.sin(elapsed * 0.6) * 0.08;
  wings[0].rotation.z = 0.3 + Math.sin(elapsed * 2.2) * 0.06;
  wings[1].rotation.z = -0.3 - Math.sin(elapsed * 2.2) * 0.06;
  const pulse = 1 + Math.sin(elapsed * 4) * 0.06;
  glowSprite.scale.set(1.35 * pulse * (hyperT > 0 ? 1.6 : 1), 1.35 * pulse * (hyperT > 0 ? 1.6 : 1), 1);
  playerLight.intensity = (hyperT > 0 ? 16 : 8) + Math.sin(elapsed * 5) * 1.5;

  updateTrail(dt);

  /* ---------- 스폰 ---------- */
  spawnT -= dt;
  if (spawnT <= 0) {
    const gapM = 40 - (speed - 24) * 0.16;      /* m 단위 간격 */
    spawnT = Math.max(0.55, gapM / speed);
    const r = Math.random();
    if (r < 0.44) spawnCrystal(-150);
    else if (r < 0.66) spawnGate(-150);
    else spawnDrifter(-150);
  }
  coreT -= dt;
  if (coreT <= 0) {
    spawnCore(-150);
    if (Math.random() < 0.4) spawnCore(-158);
    coreT = 0.85 + Math.random() * 0.7;
  }
  ringT -= dt;
  if (ringT <= 0) {
    spawnRing(-155);
    ringT = 11 + Math.random() * 5;
  }

  /* ---------- 장애물 ---------- */
  const slideHH = player.sliding ? PLAY.slideHalfH : PLAY.halfH;

  for (let i = act.crystals.length - 1; i >= 0; i--) {
    const o = act.crystals[i];
    const prevZ = o.position.z;
    o.position.z += moveSpeed * dt;
    o.rotation.y += o.userData.spin * dt;
    o.userData.wire.rotation.y -= o.userData.spin * 1.7 * dt;
    if (!o.userData.passed && o.position.z > 1.0) {
      o.userData.passed = true;
      checkNearMiss(o);
    }
    if (player.invuln <= 0 && hitBox(player.x, player.y, 0, o.position.x, 0.86, o.position.z, prevZ, CRYSTAL_HALF_W, CRYSTAL_HALF_H, CRYSTAL_HALF_Z)) {
      endGame(); return;
    }
    if (o.position.z > 12) { o.visible = false; act.crystals.splice(i, 1); }
  }

  for (let i = act.gates.length - 1; i >= 0; i--) {
    const o = act.gates[i];
    const prevZ = o.position.z;
    o.position.z += moveSpeed * dt;
    o.userData.beam.scale.y = 1 + Math.sin(elapsed * 6) * 0.02;
    if (!o.userData.passed && o.position.z > 1.0) {
      o.userData.passed = true;
      checkNearMiss(o);
    }
    const isUnder = (player.y + slideHH) <= (GATE_BOTTOM + 0.08);
    const isOver = (player.y - PLAY.halfH) >= (GATE_TOP - 0.12);
    const gateSpan = PLAY.halfZ + 0.30;
    const gateZHit = Math.max(prevZ, o.position.z) >= -gateSpan && Math.min(prevZ, o.position.z) <= gateSpan;
    if (player.invuln <= 0 && gateZHit && !isUnder && !isOver) {
      endGame(); return;
    }
    if (o.position.z > 12) { o.visible = false; act.gates.splice(i, 1); }
  }

  for (let i = act.drifters.length - 1; i >= 0; i--) {
    const o = act.drifters[i];
    const u = o.userData;
    const prevZ = o.position.z;
    o.position.z += moveSpeed * dt;
    u.phase += dt * 1.5;
    o.position.x = LANES[u.lane] + Math.sin(u.phase) * 1.15;
    o.position.y = 0.92 + Math.sin(u.phase * 1.7) * 0.12;
    o.rotation.y += dt * 0.9;
    u.wire.rotation.y -= dt * 1.4;
    if (!u.passed && o.position.z > 1.0) { u.passed = true; checkNearMiss(o); }
    if (player.invuln <= 0 && hitBox(player.x, player.y, 0, o.position.x, o.position.y, o.position.z, prevZ, 0.58, 0.48, 0.58)) {
      endGame(); return;
    }
    if (o.position.z > 12) { o.visible = false; act.drifters.splice(i, 1); }
  }

  /* ---------- 코어 ---------- */
  for (let i = act.cores.length - 1; i >= 0; i--) {
    const o = act.cores[i];
    o.position.z += moveSpeed * dt;
    o.userData.phase += dt * 3;
    o.rotation.y += dt * 2.2;
    o.userData.ring.rotation.z += dt * 1.6;
    const bob = Math.sin(o.userData.phase) * 0.12;
    o.position.y = (o.userData.air ? 2.35 : BASE_Y) + bob;
    if (!o.userData.taken &&
        Math.abs(o.position.z) < 1.1 &&
        Math.abs(o.position.x - player.x) < 0.85 &&
        Math.abs(o.position.y - player.y) < 1.25) {
      o.userData.taken = true;
      combo += 1;
      maxCombo = Math.max(maxCombo, combo);
      comboT = 3.2;
      bonus += 40 + Math.min(160, combo * 12);
      boost = Math.min(BOOST_MAX, boost + 18);
      showCombo(true);
      Audio.sfx.core(combo);
      burst(o.position.x, o.position.y, o.position.z, THEMES[sector].core, 12, 3, 2);
      o.visible = false;
      act.cores.splice(i, 1);
      continue;
    }
    if (o.position.z > 12) { o.visible = false; act.cores.splice(i, 1); }
  }

  /* ---------- 점프 링 ---------- */
  for (let i = act.rings.length - 1; i >= 0; i--) {
    const o = act.rings[i];
    o.position.z += moveSpeed * dt;
    o.userData.torus.rotation.z += dt * 1.1;
    if (!o.userData.used && Math.abs(o.position.z) < 1.4 && Math.abs(o.position.x - player.x) < 1.6 && Math.abs(o.position.y - player.y) < 1.8) {
      o.userData.used = true;
      if (player.jumping) player.vy = Math.max(player.vy, 10);
      bonus += 150;
      boost = Math.min(BOOST_MAX, boost + 30);
      combo += 1;
      maxCombo = Math.max(maxCombo, combo);
      comboT = 3.2; showCombo(true);
      Audio.sfx.ring();
      burst(o.position.x, o.position.y, o.position.z, 0xffe36e, 26, 5, 3);
      flash('#fff6c2', 0.28);
      bannerSmall(T().ring);
      o.visible = false;
      act.rings.splice(i, 1);
      continue;
    }
    if (o.position.z > 12) { o.visible = false; act.rings.splice(i, 1); }
  }

  /* ---------- 화면 흔들림 · 카메라 ---------- */
  if (shake > 0) shake = Math.max(0, shake - dt * 2.2);
  updateCamera(dt);
  updateHud();
}

function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

const trailColor = new THREE.Color();
function updateTrail(dt) {
  trailHist.push({ x: player.x, y: playerGroup.position.y, z: 0.9 });
  if (trailHist.length > TRAIL_N) trailHist.shift();
  const col = trailColor.setHex(THEMES[sector].glow);
  for (let i = 0; i < TRAIL_N; i++) {
    const h = trailHist[trailHist.length - 1 - Math.min(i, trailHist.length - 1)];
    if (!h) { trailPos[i * 3 + 1] = -999; continue; }
    trailPos[i * 3] = h.x;
    trailPos[i * 3 + 1] = h.y;
    trailPos[i * 3 + 2] = h.z + i * 0.19;
    const f = 1 - i / TRAIL_N;
    trailCol[i * 3] = col.r * f * f;
    trailCol[i * 3 + 1] = col.g * f * f;
    trailCol[i * 3 + 2] = col.b * f * f;
  }
  trailGeo.attributes.position.needsUpdate = true;
  trailGeo.attributes.color.needsUpdate = true;
}

function updateCamera(dt) {
  const targetFov = baseFov + (hyperT > 0 ? 22 : 0);
  camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 4);
  camera.updateProjectionMatrix();

  const px = state === 'playing' ? player.x : 0;
  const camX = px * 0.52;
  camera.position.x += (camX - camera.position.x) * Math.min(1, dt * 4.5);
  const camY = camera.aspect < 0.85 ? 3.55 : 3.15;
  const targetCamY = hyperT > 0 ? camY - 0.35 : (camY + Math.max(0, player.y - BASE_Y) * 0.35);
  camera.position.y += (targetCamY - camera.position.y) * Math.min(1, dt * 4.5);
  camera.lookAt(px * 0.36, 1.0 + (player.y - BASE_Y) * 0.40, -7.5);
  if (rollAngle) camera.rotateZ(rollAngle);
  if (shake > 0 && state === 'playing') {
    camera.rotateZ((Math.random() - 0.5) * shake * 0.09);
    camera.rotateX((Math.random() - 0.5) * shake * 0.05);
  }
}

/* ---------------------------------------------------------------- 25) 플래시 · 배너 */
function updateOverlayFx(dt) {
  if (flashV > 0) {
    flashV = Math.max(0, flashV - dt * 2.6);
    el.flash.style.opacity = flashV.toFixed(3);
  }
  if (bannerT > 0) {
    bannerT -= dt;
    if (bannerT <= 0) el.banner.classList.remove('on');
  }
  /* 하이퍼 중에는 블룸을 더 강하게 */
  const wantBloom = bloomBase * (hyperT > 0 ? 1.55 : 1);
  bloom.strength += (wantBloom - bloom.strength) * Math.min(1, dt * 4);
}

/* ---------------------------------------------------------------- 26) 루프 */
let lastT = performance.now();
let paused = false;

function loop(now) {
  requestAnimationFrame(loop);
  if (paused) { lastT = now; return; }
  let dt = (now - lastT) / 1000;
  lastT = now;
  if (!isFinite(dt) || dt < 0) dt = 0.016;
  dt = Math.min(0.05, dt);

  update(dt);
  updateOverlayFx(dt);
  composer.render();

  /* 자동 화질 조정 (삼성 브라우저 등 모바일) */
  frameAcc += dt; frameN++;
  if (frameN >= 150) {
    const avg = frameAcc / frameN;
    if (avg > 0.032 && qualityDrops < 2) setQuality(qualityDrops + 1);
    frameAcc = 0; frameN = 0;
  }
}

function setQuality(level) {
  qualityDrops = level;
  if (level === 1) {
    renderer.setPixelRatio(Math.min(1.25, window.devicePixelRatio || 1));
    composer.setPixelRatio(1.25);
    bloomBase = 0.85;
  } else if (level >= 2) {
    renderer.setPixelRatio(1);
    composer.setPixelRatio(1);
    bloomBase = 0.7;
  }
  bloom.strength = bloomBase;
  resize();
}

/* ---------------------------------------------------------------- 27) 버튼 · 초기화 */
function toggleSound() {
  soundOn = !soundOn;
  lsSet(SOUND_KEY, soundOn ? 'on' : 'off');
  Audio.mute(soundOn);
  if (soundOn) Audio.unlock();
  syncUI();
}

el.snd.addEventListener('click', (e) => { e.stopPropagation(); toggleSound(); });
el.start.addEventListener('click', (e) => { e.stopPropagation(); Audio.unlock(); startGame(); });
el.retry.addEventListener('click', (e) => { e.stopPropagation(); Audio.unlock(); startGame(); });

el.over.addEventListener('pointerdown', (e) => {
  if (e.target.closest && e.target.closest('button')) return;
  triggerStart();
});
el.idle.addEventListener('pointerdown', (e) => {
  if (e.target.closest && e.target.closest('button')) return;
  triggerStart();
});

document.addEventListener('koong:lang', () => {
  syncUI();
  if (state === 'playing') banner(T().sectors[sector]);
});

document.addEventListener('visibilitychange', () => {
  paused = document.hidden;
  if (paused) { Audio.stop(); }
  else { lastT = performance.now(); if (state === 'playing') Audio.start(); }
});

/* 디버그/검증용 훅 (읽기 전용 성격) */
window.__cs = {
  get state() { return state; },
  get score() { return Math.floor(dist) + Math.floor(bonus); },
  get dist() { return Math.floor(dist); },
  get combo() { return combo; },
  get boost() { return Math.round(boost); },
  get lane() { return player.lane; },
  get hyper() { return hyperT > 0; },
  get sector() { return sector; },
  get objects() { return act.crystals.length + act.gates.length + act.drifters.length; },
  get errors() { return ERR.slice(); },
  snapshot() {
    const objs = [];
    ['crystals', 'gates', 'drifters'].forEach((k) => {
      act[k].forEach((o) => objs.push({ k: k, x: +o.position.x.toFixed(2), z: +o.position.z.toFixed(2), lane: o.userData.lane }));
    });
    const cores = act.cores.map((o) => ({ x: +o.position.x.toFixed(2), z: +o.position.z.toFixed(2), y: +o.position.y.toFixed(2) }));
    return { objs: objs, cores: cores, px: +player.x.toFixed(2), py: +player.y.toFixed(2), lane: player.lane, sliding: player.sliding, jumping: player.jumping };
  },
  start() { startGame(); },
  move(dir) { moveLane(dir); },
  jump() { doJump(); },
  slide() { doSlide(); },
  kill() { endGame(); }
};

resize();
applyTheme(0, 1);
syncUI();
requestAnimationFrame(loop);

