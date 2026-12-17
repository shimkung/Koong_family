/* ============================================================================
   🌀 360° 네온 터널 다이브 (Neon Tunnel Dive) — 3D 원통 네온 터널 낙하 게임
   ----------------------------------------------------------------------------
   · Three.js r160 + UnrealBloomPass (벤더링된 로컬 애드온)
   · 이미지 파일 0장 — 터널 벽·글로우·파티클까지 전부 캔버스 텍스처
   · Web Audio 실시간 합성 효과음 (윙 · 부스트 · 니어미스 · 충돌)
   · 엄지 한 손 좌우 드래그로 터널 360° 회전 · 키보드 ←→ / A·D · 마우스 드래그
   · 원샷 원킬 · 연속 구간(swept Z) 판정 · 니어미스 부스트 · 에너지 코어 · 섹터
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
const stage = document.getElementById('tdStage');
const canvas = document.getElementById('tdCanvas');
const fxCanvas = document.getElementById('tdFx');
const fctx = fxCanvas.getContext('2d');
const el = {
  score: document.getElementById('tdScore'),
  best: document.getElementById('tdBest'),
  dist: document.getElementById('tdDist'),
  combo: document.getElementById('tdCombo'),
  comboVal: document.getElementById('tdComboVal'),
  sector: document.getElementById('tdSector'),
  snd: document.getElementById('tdSnd'),
  boostBox: document.getElementById('tdBoost'),
  boostFill: document.getElementById('tdBoostFill'),
  near: document.getElementById('tdNear'),
  idle: document.getElementById('tdIdle'),
  idleBest: document.getElementById('tdIdleBest'),
  start: document.getElementById('tdStart'),
  over: document.getElementById('tdOver'),
  retry: document.getElementById('tdRetry'),
  ovScore: document.getElementById('tdOvScore'),
  ovBest: document.getElementById('tdOvBest'),
  ovDist: document.getElementById('tdOvDist'),
  ovCombo: document.getElementById('tdOvCombo'),
  ovNear: document.getElementById('tdOvNear'),
  ovNew: document.getElementById('tdOvNew'),
  hint: document.getElementById('tdHint'),
  flash: document.getElementById('tdFlash'),
  banner: document.getElementById('tdBanner'),
  err: document.getElementById('tdErr')
};

/* ---------------------------------------------------------------- 2) 언어 · 저장 */
const LANG = () => (document.documentElement.getAttribute('data-lang') === 'en' ? 'en' : 'ko');
const TXT = {
  ko: {
    hint: '드래그로 터널 회전 · ← → 키 · 스치는 게 이득',
    best: (n) => '지난 최고 기록 ' + n + '점',
    near: '니어미스!',
    sectors: ['CYAN', 'VIOLET', 'AMBER'],
    sectorBanner: ['SECTOR 1 · CYAN FLUX', 'SECTOR 2 · VIOLET PULSE', 'SECTOR 3 · AMBER CORE'],
    boost: 'BOOST',
    sndOn: '소리 끄기', sndOff: '소리 켜기'
  },
  en: {
    hint: 'Drag to spin the tunnel · ← → keys · graze for boost',
    best: (n) => 'Your best so far: ' + n,
    near: 'NEAR MISS!',
    sectors: ['CYAN', 'VIOLET', 'AMBER'],
    sectorBanner: ['SECTOR 1 · CYAN FLUX', 'SECTOR 2 · VIOLET PULSE', 'SECTOR 3 · AMBER CORE'],
    boost: 'BOOST',
    sndOn: 'Mute sound', sndOff: 'Unmute sound'
  }
};
const T = () => TXT[LANG()];

function lsGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }

const BEST_KEY = 'koong_td_best';
const SOUND_KEY = 'koong_td_sound';
let bestScore = parseInt(lsGet(BEST_KEY) || '0', 10) || 0;
let soundOn = lsGet(SOUND_KEY) !== 'off';
const REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const IS_SMALL = Math.min(window.innerWidth, window.innerHeight) < 620;

/* ---------------------------------------------------------------- 3) 상수 */
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
function wrapPi(a) { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; }
function angDiff(a, b) { return wrapPi(a - b); }

const R = 3.25;                   /* 터널 반지름 */
const PR = 2.0;                   /* 플레이어 궤도 반지름 */
const CAM_Z = 6.0;
const SHIP_LOCAL_Z = -6.8;
const SHIP_Z = CAM_Z + SHIP_LOCAL_Z;     /* -0.8 */
const SHIP_HALF_ANG = 0.115;      /* 기체 반폭(각도) ≈ 0.23m */
const BAR_HALF_ANG = Math.atan(0.11 / PR); /* 회전 막대 반두께(각도) ≈ 0.055 rad */
const CORE_PICK_ANG = 0.24;       /* 코어 획득 각도 */
const DRAG_SENS = 0.013;          /* rad / px */
const KEY_RATE = 3.9;             /* rad / s */
const SPAWN_Z = -95;
const DESPAWN_Z = 9;
const SPEED_MIN = 22, SPEED_MAX = 68, SPEED_RAMP = 0.52;
const NEAR_GAP = 0.14;            /* 장애물 경계와 기체 중심 사이 '아슬아슬' 허용 각도 */
const COMBO_WINDOW = 3.6;
const NEAR_WINDOW = 4.0;
const BOOST_MAXT = 2.4;
const SECTOR_LEN = 420;
const GATE_INNER = 0.72;
const RING_INNER = 1.42;

/* 섹터 테마 색 */
const THEMES = [
  { wall: 0x2ad4ff, strut: 0x0e6276, ribA: 0x1b93a6, ribB: 0x0a2e3a, fog: 0x02090f, bg: 0x03070c, glow: 0x8af8ff },
  { wall: 0xa06bff, strut: 0x3c2578, ribA: 0x7b57d6, ribB: 0x241547, fog: 0x050217, bg: 0x04030c, glow: 0xd2b8ff },
  { wall: 0xffc23f, strut: 0x7a5614, ribA: 0xd99a25, ribB: 0x3d2a08, fog: 0x0f0902, bg: 0x080502, glow: 0xffe0a0 }
];
const DANGER = 0xff2a6d;
const DANGER_EDGE = 0xffe3ee;
const DANGER_MID = 0xff5b8a;
const CORE_COLOR = 0x3df5ff;
const CORE_GLOW = 0x8dfbff;
const LIME = 0xe2ff00;

/* ---------------------------------------------------------------- 4) 렌더러 */
let renderer = null;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: !IS_SMALL, powerPreference: 'high-performance', alpha: false, stencil: false });
} catch (e) {
  if (el.err) el.err.hidden = false;
  throw e;
}
let qualityLevel = 0;
const dprCap = IS_SMALL ? 1.5 : 2;
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.02;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x040a10);
scene.fog = new THREE.FogExp2(0x021018, 0.0068);

/* 카메라는 터널 중심축을 도는 리그에 실린다 — 벽 쪽으로 살짝 비껴 앉아 원통 안쪽이 입체로 보이게 */
const rig = new THREE.Object3D();
scene.add(rig);
const CAM_OFFSET_Y = -1.5;    /* 아래(내가 달리는 쪽) 벽으로 비켜 앉기 */
const CAM_PITCH = 0.135;      /* 살짝 위(터널 중심)를 보게 */
const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 420);
camera.position.set(0, CAM_OFFSET_Y, CAM_Z);
camera.rotation.order = 'ZXY';
camera.rotation.set(CAM_PITCH, 0, 0);
rig.add(camera);

/* ---------------------------------------------------------------- 5) 캔버스 텍스처 */
function makeGlowTexture() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const g = c.getContext('2d');
  const rg = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  rg.addColorStop(0, 'rgba(255,255,255,1)');
  rg.addColorStop(0.25, 'rgba(255,255,255,0.75)');
  rg.addColorStop(0.55, 'rgba(255,255,255,0.22)');
  rg.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = rg;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const glowTex = makeGlowTexture();

function makeWallTexture() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 1024;
  const g = c.getContext('2d');
  g.fillStyle = '#101a26';
  g.fillRect(0, 0, 1024, 1024);

  /* 패널 격자 — 터널이 돌아가는 것이 보이도록 옅은 사각 패널 */
  g.strokeStyle = 'rgba(255,255,255,0.07)';
  g.lineWidth = 2;
  for (let i = 0; i < 16; i++) {
    const x = i * 64;
    g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 1024); g.stroke();
  }
  for (let j = 0; j < 32; j++) {
    const y = j * 32;
    g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke();
  }
  /* 패널 안쪽 흐린 발광 */
  const pg2 = g.createLinearGradient(0, 0, 0, 1024);
  pg2.addColorStop(0, 'rgba(120,200,255,0.05)');
  pg2.addColorStop(0.5, 'rgba(120,200,255,0.014)');
  pg2.addColorStop(1, 'rgba(120,200,255,0.05)');
  g.fillStyle = pg2; g.fillRect(0, 0, 1024, 1024);

  /* 세로선 = 터널을 따라 뻗은 8개의 네온 레일 (상수 u) */
  for (let i = 0; i < 8; i++) {
    const x = 64 + i * 128;
    g.fillStyle = 'rgba(255,255,255,0.05)';
    g.fillRect(x - 9, 0, 18, 1024);
    g.fillStyle = 'rgba(255,255,255,0.12)';
    g.fillRect(x - 3, 0, 6, 1024);
    g.fillStyle = 'rgba(255,255,255,0.42)';
    g.fillRect(x - 1, 0, 2, 1024);
  }

  /* 가로선 = 원형 링. 타일(20m)마다 밝은 링 1개 + 옅은 링 3개 (상수 v) */
  const ring = (y, bright, h, halo) => {
    g.fillStyle = 'rgba(255,255,255,' + (halo) + ')';
    g.fillRect(0, y - h * 2.2, 1024, h * 4.4);
    g.fillStyle = 'rgba(255,255,255,' + bright + ')';
    g.fillRect(0, y - h / 2, 1024, h);
  };
  ring(64, 0.55, 4.5, 0.05);
  ring(320, 0.15, 2, 0.022);
  ring(576, 0.16, 2, 0.022);
  ring(832, 0.15, 2, 0.022);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1, 15);           /* 터널 300m → 타일 20m */
  t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 1);
  return t;
}
const wallTex = makeWallTexture();

/* ---------------------------------------------------------------- 6) 터널 */
const TUNNEL_LEN = 300;
const TUNNEL_CENTER_Z = -140;

const wallMat = new THREE.MeshBasicMaterial({
  map: wallTex, side: THREE.BackSide, color: 0x1c93ad, depthWrite: false
});
const wallGeo = new THREE.CylinderGeometry(R, R, TUNNEL_LEN, 56, 1, true);
wallGeo.rotateX(Math.PI / 2);
const wallMesh = new THREE.Mesh(wallGeo, wallMat);
wallMesh.position.z = TUNNEL_CENTER_Z;
wallMesh.renderOrder = -2;
scene.add(wallMesh);

/* 터널을 따라 뻗은 발광 스트럿 8개 */
const strutMat = new THREE.MeshBasicMaterial({ color: 0x179fbd });
const strutGeo = new THREE.BoxGeometry(0.024, 0.024, TUNNEL_LEN);
for (let i = 0; i < 8; i++) {
  const a = (i + 0.5) * TAU / 8;
  const m = new THREE.Mesh(strutGeo, strutMat);
  m.position.set(Math.cos(a) * (R - 0.02), Math.sin(a) * (R - 0.02), TUNNEL_CENTER_Z);
  m.rotation.z = a;
  scene.add(m);
}

/* 원형 리브(링) — 다가오며 재활용 */
const RIB_N = 28, RIB_STEP = 9, RIB_SPAN = RIB_N * RIB_STEP;
const ribGeoA = new THREE.TorusGeometry(R + 0.01, 0.03, 6, 72);
const ribGeoB = new THREE.TorusGeometry(R + 0.01, 0.017, 5, 60);
const ribColorA = new THREE.Color(0x1b93a6);
const ribColorB = new THREE.Color(0x0a2e3a);
const ribs = [];
for (let i = 0; i < RIB_N; i++) {
  const major = i % 3 === 0;
  const mat = new THREE.MeshBasicMaterial({
    color: (major ? ribColorA : ribColorB).clone(), transparent: true, opacity: 1,
    depthWrite: false, blending: THREE.AdditiveBlending
  });
  const m = new THREE.Mesh(major ? ribGeoA : ribGeoB, mat);
  m.position.z = 6 - i * RIB_STEP;
  scene.add(m);
  ribs.push({ mesh: m, z: m.position.z, major: major, mat: mat, baseColor: (major ? ribColorA : ribColorB), base: major ? 0.9 : 0.55 });
}

/* 터널 벽을 흐르는 먼지·스파크 포인트 */
const DUST_N = 130;
const dustPos = new Float32Array(DUST_N * 3);
const dustA = new Float32Array(DUST_N), dustR = new Float32Array(DUST_N), dustZ = new Float32Array(DUST_N);
for (let i = 0; i < DUST_N; i++) {
  dustA[i] = Math.random() * TAU;
  dustR[i] = R * (0.72 + Math.random() * 0.24);
  dustZ[i] = -250 + Math.random() * 258;
  dustPos[i * 3] = Math.cos(dustA[i]) * dustR[i];
  dustPos[i * 3 + 1] = Math.sin(dustA[i]) * dustR[i];
  dustPos[i * 3 + 2] = dustZ[i];
}
const dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
const dustMat = new THREE.PointsMaterial({
  color: 0x2bd6ee, size: 0.085, map: glowTex, transparent: true, opacity: 0.65,
  depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
});
const dust = new THREE.Points(dustGeo, dustMat);
dust.frustumCulled = false;
scene.add(dust);

/* 터널 끝의 소실점 글로우 */
const endGlowMat = new THREE.SpriteMaterial({
  map: glowTex, color: 0x8af8ff, transparent: true, opacity: 0.38,
  depthWrite: false, blending: THREE.AdditiveBlending, fog: false
});
const endGlow = new THREE.Sprite(endGlowMat);
endGlow.position.set(0, 0, -272);
endGlow.scale.set(7.5, 7.5, 1);
scene.add(endGlow);

/* ---------------------------------------------------------------- 7) 기체 (카메라 자식 = 화면 하단 고정) */
const ship = new THREE.Group();
ship.position.set(0, -1.02, SHIP_LOCAL_Z);
ship.scale.setScalar(0.86);
camera.add(ship);

const shipMat = new THREE.MeshBasicMaterial({ color: 0xa6c400 });
const shipBellyMat = new THREE.MeshBasicMaterial({ color: 0x5d6b00 });
const shipTrimMat = new THREE.MeshBasicMaterial({ color: 0xd8f20a });
const shipCoreMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

const hullGeo = new THREE.ConeGeometry(0.25, 1.35, 4).rotateX(-Math.PI / 2);
const hull = new THREE.Mesh(hullGeo, shipMat);
ship.add(hull);

const coreGeo = new THREE.OctahedronGeometry(0.15, 0);
const shipCore = new THREE.Mesh(coreGeo, shipCoreMat);
shipCore.position.set(0, 0.05, -0.2);
ship.add(shipCore);

const wingGeo = new THREE.BoxGeometry(0.95, 0.04, 0.26);
const wingL = new THREE.Mesh(wingGeo, shipTrimMat);
wingL.position.set(-0.42, 0, 0.22); wingL.rotation.y = 0.42; wingL.rotation.z = 0.08;
const wingR = new THREE.Mesh(wingGeo, shipTrimMat);
wingR.position.set(0.42, 0, 0.22); wingR.rotation.y = -0.42; wingR.rotation.z = -0.08;
ship.add(wingL, wingR);

const finGeo = new THREE.BoxGeometry(0.05, 0.32, 0.34);
const fin = new THREE.Mesh(finGeo, shipTrimMat);
fin.position.set(0, 0.17, 0.42);
ship.add(fin);

/* 엔진 불꽃 (부스트 시 길어짐) */
const flameGeo = new THREE.ConeGeometry(0.075, 0.42, 6).rotateX(Math.PI / 2);
const flameMat = new THREE.MeshBasicMaterial({
  color: 0x7cf9ff, transparent: true, opacity: 0.34, depthWrite: false, blending: THREE.AdditiveBlending
});
const flame = new THREE.Mesh(flameGeo, flameMat);
flame.position.set(0, 0, 0.86);
ship.add(flame);

/* 기체 코어 발광 (작게) */
const shipGlowMat = new THREE.SpriteMaterial({
  map: glowTex, color: 0xd8ff7a, transparent: true, opacity: 0.22,
  depthWrite: false, blending: THREE.AdditiveBlending
});
const shipGlow = new THREE.Sprite(shipGlowMat);
shipGlow.scale.set(0.62, 0.62, 1);
shipGlow.position.set(0, 0.02, -0.15);
ship.add(shipGlow);

/* ---------------------------------------------------------------- 8) 장애물 재질 · 빌더 */
function basicMat(color, opacity) {
  return new THREE.MeshBasicMaterial({
    color: color, transparent: opacity !== undefined && opacity < 1, opacity: opacity === undefined ? 1 : opacity,
    side: THREE.DoubleSide, depthWrite: opacity === undefined || opacity >= 1, blending: THREE.AdditiveBlending
  });
}
const MAT = {
  gateFill: new THREE.MeshBasicMaterial({ color: DANGER, transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }),
  gateEdge: new THREE.MeshBasicMaterial({ color: DANGER_EDGE }),
  gateMid: new THREE.MeshBasicMaterial({ color: DANGER_MID, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending }),
  ringEdge: new THREE.MeshBasicMaterial({ color: DANGER_EDGE }),
  ringRim: new THREE.MeshBasicMaterial({ color: DANGER }),
  barBody: new THREE.MeshBasicMaterial({ color: 0xff3b78 }),
  barHalo: new THREE.MeshBasicMaterial({ color: DANGER, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending }),
  barCap: new THREE.MeshBasicMaterial({ color: DANGER_EDGE }),
  coreBody: new THREE.MeshBasicMaterial({ color: CORE_COLOR }),
  coreRing: new THREE.MeshBasicMaterial({ color: CORE_GLOW, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending })
};

function beamMesh(angle, r1, r2, thick, mat) {
  const g = new THREE.BoxGeometry(Math.max(0.01, r2 - r1), thick, thick);
  const m = new THREE.Mesh(g, mat);
  setBeam(m, angle, r1, r2);
  return m;
}
function setBeam(mesh, angle, r1, r2) {
  const rm = (r1 + r2) / 2;
  mesh.position.set(Math.cos(angle) * rm, Math.sin(angle) * rm, 0);
  mesh.rotation.z = angle;
}

function buildGate(theta, half) {
  const group = new THREE.Group();
  const geos = [];
  const span = half * 2;
  const start = theta - half;

  const fillGeo = new THREE.RingGeometry(GATE_INNER, R, 36, 1, start, span);
  geos.push(fillGeo);
  group.add(new THREE.Mesh(fillGeo, MAT.gateFill));

  const outerGeo = new THREE.TorusGeometry(R - 0.02, 0.05, 5, 48, span);
  outerGeo.rotateZ(start); geos.push(outerGeo);
  group.add(new THREE.Mesh(outerGeo, MAT.gateEdge));

  const innerGeo = new THREE.TorusGeometry(GATE_INNER, 0.04, 5, 36, span);
  innerGeo.rotateZ(start); geos.push(innerGeo);
  group.add(new THREE.Mesh(innerGeo, MAT.gateEdge));

  /* 양 끝 경계 레이저 */
  const bA = beamMesh(theta - half, 0.5, R, 0.075, MAT.gateEdge);
  const bB = beamMesh(theta + half, 0.5, R, 0.075, MAT.gateEdge);
  geos.push(bA.geometry, bB.geometry);
  group.add(bA, bB);

  /* 부채꼴 안쪽 레이저 살 */
  const n = clamp(Math.round(span / 0.34) - 1, 2, 6);
  for (let i = 1; i <= n; i++) {
    const a = start + span * i / (n + 1);
    const bm = beamMesh(a, GATE_INNER, R, 0.02, MAT.gateMid);
    geos.push(bm.geometry);
    group.add(bm);
  }
  return { group: group, geos: geos };
}

function buildBar(theta, arms) {
  const group = new THREE.Group();
  group.rotation.z = theta;
  const geos = [];
  const armLen = R - 0.35;
  const armGeo = new THREE.BoxGeometry(armLen, 0.22, 0.20);
  const haloGeo = new THREE.BoxGeometry(armLen, 0.46, 0.15);
  const capGeo = new THREE.SphereGeometry(0.1, 8, 6);
  geos.push(armGeo, haloGeo, capGeo);

  for (let k = 0; k < arms; k++) {
    const pivot = new THREE.Group();
    pivot.rotation.z = k * TAU / arms;
    const mid = (R + 0.35) / 2;
    const halo = new THREE.Mesh(haloGeo, MAT.barHalo); halo.position.set(mid, 0, 0);
    const arm = new THREE.Mesh(armGeo, MAT.barBody); arm.position.set(mid, 0, 0);
    const cap = new THREE.Mesh(capGeo, MAT.barCap); cap.position.set(R - 0.35, 0, 0);
    pivot.add(halo, arm, cap);
    group.add(pivot);
  }
  const hubGeo = new THREE.SphereGeometry(0.27, 10, 8);
  geos.push(hubGeo);
  group.add(new THREE.Mesh(hubGeo, MAT.barCap));
  return { group: group, geos: geos };
}

function buildRing(thetaGap, gap) {
  const group = new THREE.Group();
  const geos = [];
  const mat = MAT.gateFill.clone();  /* 링 전용 투명도 조절용 */
  const fillGeo = new THREE.RingGeometry(RING_INNER, R, 48, 1, thetaGap + gap / 2, Math.max(0.01, TAU - gap));
  geos.push(fillGeo);
  const fill = new THREE.Mesh(fillGeo, mat);
  group.add(fill);

  const rimInGeo = new THREE.TorusGeometry(RING_INNER, 0.045, 5, 72);
  const rimOutGeo = new THREE.TorusGeometry(R - 0.02, 0.035, 5, 80);
  geos.push(rimInGeo, rimOutGeo);
  group.add(new THREE.Mesh(rimInGeo, MAT.ringRim));
  group.add(new THREE.Mesh(rimOutGeo, MAT.ringRim));

  const bL = beamMesh(thetaGap - gap / 2, RING_INNER, R, 0.075, MAT.ringEdge);
  const bR = beamMesh(thetaGap + gap / 2, RING_INNER, R, 0.075, MAT.ringEdge);
  geos.push(bL.geometry, bR.geometry);
  group.add(bL, bR);

  return { group: group, geos: geos, fill: fill, mat: mat, bL: bL, bR: bR, builtGap: gap };
}

function buildCore(theta) {
  const group = new THREE.Group();
  const geos = [];
  const x = Math.cos(theta) * PR, y = Math.sin(theta) * PR;

  const bodyGeo = new THREE.OctahedronGeometry(0.3, 0);
  const ringGeo = new THREE.TorusGeometry(0.5, 0.025, 5, 28);
  geos.push(bodyGeo, ringGeo);
  const body = new THREE.Mesh(bodyGeo, MAT.coreBody);
  const ring = new THREE.Mesh(ringGeo, MAT.coreRing);
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({
    map: glowTex, color: CORE_GLOW, transparent: true, opacity: 0.5,
    depthWrite: false, blending: THREE.AdditiveBlending
  }));
  spr.scale.set(0.95, 0.95, 1);
  group.add(spr, ring, body);
  group.position.set(x, y, 0);
  return { group: group, geos: geos, body: body, ring: ring, sprMat: spr.material, x: x, y: y };
}

/* ---------------------------------------------------------------- 9) 파티클 · 충격파 */
const P_MAX = 520;
const pPos = new Float32Array(P_MAX * 3);
const pCol = new Float32Array(P_MAX * 3);
const pGeo = new THREE.BufferGeometry();
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
const pMat = new THREE.PointsMaterial({
  size: 0.16, map: glowTex, vertexColors: true, transparent: true, opacity: 0.95,
  depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
});
const points = new THREE.Points(pGeo, pMat);
points.frustumCulled = false;
scene.add(points);
const pData = [];
for (let i = 0; i < P_MAX; i++) pData.push({ life: 0, tl: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 0, g: 0, b: 0 });
let pCursor = 0;
const tmpColor = new THREE.Color();

function burst(x, y, z, hex, n, spread, speedZ, life, bright) {
  tmpColor.setHex(hex);
  const k = bright === undefined ? 1 : bright;
  for (let i = 0; i < n; i++) {
    const p = pData[pCursor];
    pCursor = (pCursor + 1) % P_MAX;
    const a = Math.random() * TAU;
    const u = Math.random() * 2 - 1;
    const rr = Math.sqrt(Math.max(0, 1 - u * u));
    const sp = spread * (0.25 + Math.random() * 0.9);
    p.x = x; p.y = y; p.z = z;
    p.vx = Math.cos(a) * rr * sp;
    p.vy = Math.sin(a) * rr * sp;
    p.vz = u * sp * 0.6 + (speedZ || 0) * (0.3 + Math.random() * 0.7);
    p.tl = life * (0.55 + Math.random() * 0.6);
    p.life = p.tl;
    p.r = tmpColor.r * k; p.g = tmpColor.g * k; p.b = tmpColor.b * k;
  }
}
function updateParticles(dt) {
  for (let i = 0; i < P_MAX; i++) {
    const p = pData[i];
    const o = i * 3;
    if (p.life <= 0) {
      if (pCol[o] !== 0 || pCol[o + 1] !== 0 || pCol[o + 2] !== 0) { pCol[o] = 0; pCol[o + 1] = 0; pCol[o + 2] = 0; }
      continue;
    }
    p.life -= dt;
    if (p.life <= 0) { pCol[o] = 0; pCol[o + 1] = 0; pCol[o + 2] = 0; continue; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    p.vx *= Math.exp(-2.2 * dt); p.vy *= Math.exp(-2.2 * dt); p.vz *= Math.exp(-1.4 * dt);
    const f = p.life / p.tl;
    pPos[o] = p.x; pPos[o + 1] = p.y; pPos[o + 2] = p.z;
    pCol[o] = p.r * f; pCol[o + 1] = p.g * f; pCol[o + 2] = p.b * f;
  }
  pGeo.attributes.position.needsUpdate = true;
  pGeo.attributes.color.needsUpdate = true;
}
function clearParticles() {
  for (let i = 0; i < P_MAX; i++) { pData[i].life = 0; pCol[i * 3] = 0; pCol[i * 3 + 1] = 0; pCol[i * 3 + 2] = 0; }
  pGeo.attributes.color.needsUpdate = true;
}

/* 충격파 링 */
const shockGeo = new THREE.RingGeometry(0.72, 1.0, 48);
const shockMat = new THREE.MeshBasicMaterial({
  color: 0xffffff, transparent: true, opacity: 0, side: THREE.DoubleSide,
  depthWrite: false, blending: THREE.AdditiveBlending
});
const shock = new THREE.Mesh(shockGeo, shockMat);
shock.visible = false;
scene.add(shock);
const shockState = { t: 0, dur: 0.6, active: false };
function triggerShock(x, y, z, hex) {
  shock.position.set(x, y, z);
  shockMat.color.setHex(hex || 0xffffff);
  shockState.t = 0; shockState.active = true; shock.visible = true;
}
function updateShock(dt) {
  if (!shockState.active) return;
  shockState.t += dt;
  const p = shockState.t / shockState.dur;
  if (p >= 1) { shockState.active = false; shock.visible = false; return; }
  const s = 0.6 + p * 9.5;
  shock.scale.set(s, s, 1);
  shockMat.opacity = (1 - p) * 0.95;
}

/* ---------------------------------------------------------------- 10) 사운드 (Web Audio 합성) */
const Sfx = (function () {
  let ctx = null, master = null, sfxGain = null, windGain = null, windFilter = null, windSrc = null, drone = null, droneGain = null, noiseBuf = null;

  function init() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = soundOn ? 0.85 : 0.0;
      master.connect(ctx.destination);
      sfxGain = ctx.createGain();
      sfxGain.gain.value = 0.8;
      sfxGain.connect(master);

      const len = Math.floor(ctx.sampleRate * 2);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

      windSrc = ctx.createBufferSource();
      windSrc.buffer = noiseBuf; windSrc.loop = true;
      windFilter = ctx.createBiquadFilter();
      windFilter.type = 'bandpass'; windFilter.frequency.value = 420; windFilter.Q.value = 0.7;
      windGain = ctx.createGain(); windGain.gain.value = 0;
      windSrc.connect(windFilter); windFilter.connect(windGain); windGain.connect(master);
      windSrc.start();

      drone = ctx.createOscillator(); drone.type = 'sawtooth'; drone.frequency.value = 46;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 180;
      droneGain = ctx.createGain(); droneGain.gain.value = 0;
      drone.connect(lp); lp.connect(droneGain); droneGain.connect(master);
      drone.start();
    } catch (e) { ctx = null; }
    return ctx;
  }

  function tone(freq, to, dur, type, vol, when) {
    if (!ctx) return;
    const t = when || ctx.currentTime;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t);
    if (to && to !== freq) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol || 0.1), t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(sfxGain);
    o.start(t); o.stop(t + dur + 0.03);
  }

  function noise(dur, vol, freq, type, q, when, sweepTo) {
    if (!ctx || !noiseBuf) return;
    const t = when || ctx.currentTime;
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = type || 'bandpass';
    f.frequency.setValueAtTime(freq || 1800, t);
    if (sweepTo) f.frequency.exponentialRampToValueAtTime(Math.max(60, sweepTo), t + dur);
    f.Q.value = q || 0.9;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol || 0.1), t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(sfxGain);
    s.start(t); s.stop(t + dur + 0.03);
  }

  const PENTA = [0, 3, 5, 7, 10];
  const sfx = {
    whoosh(power) {
      if (!ctx) return;
      noise(0.16, 0.04 + 0.06 * power, 420, 'bandpass', 1.4, 0, 1600 + 900 * power);
    },
    core(combo) {
      if (!ctx) return;
      const n = Math.max(0, combo - 1);
      const deg = PENTA[n % 5];
      const oct = Math.floor((n % 15) / 5);
      const f = 523.25 * Math.pow(2, deg / 12 + oct);
      tone(f, f * 1.01, 0.16, 'triangle', 0.075);
      tone(f * 2, f * 2.01, 0.1, 'sine', 0.035);
      noise(0.05, 0.018, 6400, 'highpass', 0.7);
    },
    near(chain) {
      if (!ctx) return;
      const c = Math.min(chain, 5);
      const base = 660 * Math.pow(2, c / 12);
      tone(base, base * 1.6, 0.09, 'triangle', 0.085);
      tone(base * 1.5, base * 2.2, 0.13, 'sine', 0.06, ctx.currentTime + 0.05);
      noise(0.12, 0.05, 2600, 'highpass', 0.7);
    },
    boost(chain) {
      if (!ctx) return;
      const c = Math.min(chain, 5);
      tone(140, 760 + c * 190, 0.34, 'sawtooth', 0.075);
      noise(0.5, 0.09, 900, 'bandpass', 0.8, 0, 4200);
      tone(68, 46, 0.42, 'sine', 0.11);
    },
    crash() {
      if (!ctx) return;
      tone(260, 34, 0.55, 'sawtooth', 0.16);
      tone(120, 30, 0.7, 'square', 0.07);
      noise(0.75, 0.2, 1400, 'lowpass', 0.7, 0, 120);
      noise(0.22, 0.14, 2600, 'highpass', 0.6);
    },
    sector() {
      if (!ctx) return;
      const notes = [0, 5, 7, 12];
      for (let i = 0; i < notes.length; i++) {
        const f = 392 * Math.pow(2, notes[i] / 12);
        setTimeout(() => tone(f, f, 0.28, 'sine', 0.05), i * 80);
      }
    }
  };

  return {
    unlock() {
      init();
      if (ctx) {
        master.gain.value = soundOn ? 0.85 : 0.0;
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      }
    },
    mute(v) {
      if (!ctx) return;
      const t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.linearRampToValueAtTime(v ? 0.85 : 0.0, t + 0.08);
    },
    startWind() {
      init();
      if (!ctx) return;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const t = ctx.currentTime;
      windGain.gain.cancelScheduledValues(t);
      windGain.gain.linearRampToValueAtTime(0.09, t + 0.5);
      droneGain.gain.cancelScheduledValues(t);
      droneGain.gain.linearRampToValueAtTime(0.03, t + 0.6);
    },
    stopWind() {
      if (!ctx) return;
      const t = ctx.currentTime;
      windGain.gain.cancelScheduledValues(t);
      windGain.gain.linearRampToValueAtTime(0.0, t + 0.22);
      droneGain.gain.cancelScheduledValues(t);
      droneGain.gain.linearRampToValueAtTime(0.0, t + 0.3);
    },
    wind(amount, boostK) {
      if (!ctx) return;
      const t = ctx.currentTime;
      windFilter.frequency.setTargetAtTime(260 + amount * 520 + boostK * 480, t, 0.08);
      windGain.gain.setTargetAtTime(0.06 + 0.045 * amount + 0.06 * boostK, t, 0.14);
      drone.frequency.setTargetAtTime(42 + amount * 22 + boostK * 14, t, 0.1);
    },
    sfx: sfx
  };
})();

/* ---------------------------------------------------------------- 11) 입력 */
const keys = { left: false, right: false };
let drag = { active: false, id: null, lastX: 0, lastY: 0, lastT: 0, vel: 0 };
let lastWhooshT = 0;

function endDrag(e) {
  if (!drag.active) return;
  if (e && e.pointerId !== undefined && e.pointerId !== drag.id) return;
  const idle = performance.now() - drag.lastT;
  angVel = idle < 85 ? clamp(drag.vel, -14, 14) : 0;
  drag.active = false; drag.id = null;
}

stage.addEventListener('pointerdown', (e) => {
  if (e.target && e.target.closest && e.target.closest('button')) return;
  if (state !== 'playing') return;
  drag.active = true; drag.id = e.pointerId; drag.endedAt = 0;
  drag.lastX = e.clientX; drag.lastY = e.clientY; drag.lastT = performance.now(); drag.vel = 0;
  try { stage.setPointerCapture(e.pointerId); } catch (_) {}
  Sfx.unlock();
  if (e.cancelable) e.preventDefault();
});

stage.addEventListener('pointermove', (e) => {
  if (!drag.active || e.pointerId !== drag.id) return;
  const now = performance.now();
  const dx = e.clientX - drag.lastX;
  const dtp = Math.max(0.001, (now - drag.lastT) / 1000);
  const dA = -dx * DRAG_SENS;             /* 오른쪽으로 끄는 만큼 터널이 오른쪽으로 돈다 */
  angle = wrapPi(angle + dA);
  const inst = dA / dtp;
  drag.vel = drag.vel * 0.55 + inst * 0.45;
  drag.lastX = e.clientX; drag.lastY = e.clientY; drag.lastT = now;
  if (state === 'playing' && Math.abs(inst) > 2.2 && now - lastWhooshT > 110) {
    lastWhooshT = now;
    Sfx.sfx.whoosh(clamp(Math.abs(inst) / 12, 0, 1));
  }
  if (e.cancelable) e.preventDefault();
}, { passive: false });

stage.addEventListener('pointerup', endDrag);
stage.addEventListener('pointercancel', endDrag);
stage.addEventListener('lostpointercapture', endDrag);
/* 터치 이벤트도 함께 받아 두어 어떤 경로로 끝나도 드래그가 확실히 풀리게 한다 */
stage.addEventListener('touchend', endDrag);
stage.addEventListener('touchcancel', endDrag);
window.addEventListener('pointerup', endDrag);
window.addEventListener('blur', () => { drag.active = false; drag.id = null; });

/* 터치 스크롤·뒤로가기 스와이프 간섭 차단 */
stage.addEventListener('touchstart', (e) => {
  if (state === 'playing' && !(e.target && e.target.closest && e.target.closest('button')) && e.cancelable) e.preventDefault();
}, { passive: false });
stage.addEventListener('touchmove', (e) => {
  if (state === 'playing' && e.cancelable) e.preventDefault();
}, { passive: false });

window.addEventListener('keydown', (e) => {
  const k = e.code;
  if (k === 'ArrowLeft' || k === 'KeyA') { keys.left = true; if (state === 'playing') e.preventDefault(); }
  else if (k === 'ArrowRight' || k === 'KeyD') { keys.right = true; if (state === 'playing') e.preventDefault(); }
  else if (k === 'ArrowUp' || k === 'ArrowDown') { if (state === 'playing') e.preventDefault(); }
  else if (k === 'Space' || k === 'Enter') {
    if (state === 'idle' && !e.repeat) { e.preventDefault(); startGame(); }
    else if (state === 'over' && overShown && !e.repeat) { e.preventDefault(); startGame(); }
    else if (state === 'playing') e.preventDefault();
  }
});
window.addEventListener('keyup', (e) => {
  const k = e.code;
  if (k === 'ArrowLeft' || k === 'KeyA') keys.left = false;
  else if (k === 'ArrowRight' || k === 'KeyD') keys.right = false;
});
window.addEventListener('blur', () => { keys.left = false; keys.right = false; drag.active = false; });

/* ---------------------------------------------------------------- 12) 상태 */
let state = 'idle';            /* idle | playing | over */
let angle = -Math.PI / 2;      /* 플레이어의 터널 둘레 각도 (월드 좌표) */
let angVel = 0;
let baseSpeed = SPEED_MIN, curSpeed = 0;
let elapsed = 0, dist = 0, bonus = 0;
let combo = 0, comboT = 0, maxCombo = 0, lastComboShown = -1;
let nearChain = 0, nearT = 0, maxNear = 0;
let boostT = 0, boostK = 0;
let shake = 0, flashV = 0, bannerT = 0;
let sector = 1, themeIdx = 0;
let spawnTimer = 0, lastKind = '';
let overShowT = 0, overShown = false, isNewBest = false;
let lineIntensity = 0.1;
let paused = false;
let nearTO = 0;
let lastScoreShown = '', lastDistShown = '', lastBestShown = '', lastSectorShown = '';

const objs = [];
const themeCur = {
  wall: new THREE.Color(THEMES[0].wall), strut: new THREE.Color(THEMES[0].strut),
  ribA: new THREE.Color(THEMES[0].ribA), ribB: new THREE.Color(THEMES[0].ribB),
  fog: new THREE.Color(THEMES[0].fog), bg: new THREE.Color(THEMES[0].bg), glow: new THREE.Color(THEMES[0].glow)
};
const tmpHex = { r: 0, g: 0, b: 0 };
let sectorBannerKey = '';

/* ---------------------------------------------------------------- 13) 오브젝트 추가/제거 */
function removeObject(i) {
  const o = objs[i];
  scene.remove(o.group);
  if (o.geos) for (let k = 0; k < o.geos.length; k++) { try { o.geos[k].dispose(); } catch (_) {} }
  if (o.ownMats) for (let k = 0; k < o.ownMats.length; k++) { try { o.ownMats[k].dispose(); } catch (_) {} }
  objs.splice(i, 1);
}
function clearWorld() {
  for (let i = objs.length - 1; i >= 0; i--) removeObject(i);
  objs.length = 0;
}

function addGate(z, theta, half) {
  const b = buildGate(theta, half);
  b.group.position.z = z;
  scene.add(b.group);
  objs.push({ kind: 'gate', group: b.group, geos: b.geos, z: z, prevZ: z, theta: theta, half: half, crossed: false });
}
function addBar(z, theta, arms, spin) {
  const b = buildBar(theta, arms);
  b.group.position.z = z;
  scene.add(b.group);
  objs.push({ kind: 'bar', group: b.group, geos: b.geos, z: z, prevZ: z, theta: theta, half: BAR_HALF_ANG, arms: arms, spin: spin, crossed: false });
}
function addRing(z, thetaGap, gap0, gap1) {
  const b = buildRing(thetaGap, gap0);
  b.group.position.z = z;
  scene.add(b.group);
  objs.push({
    kind: 'ring', group: b.group, geos: b.geos, ownMats: [b.mat], fill: b.fill, mat: b.mat, bL: b.bL, bR: b.bR,
    z: z, prevZ: z, z0: z, theta: thetaGap, gap0: gap0, gap1: gap1, gapShown: gap0, crossed: false, builtGap: gap0, gapHalf: gap0 / 2
  });
}
function addCore(z, theta) {
  const b = buildCore(theta);
  b.group.position.z = z;
  scene.add(b.group);
  objs.push({ kind: 'core', group: b.group, geos: b.geos, ownMats: [b.sprMat], z: z, prevZ: z, theta: theta, x: b.x, y: b.y, body: b.body, ring: b.ring, crossed: false, phase: Math.random() * TAU });
}
function addCoreLine(zStart, theta, count, spacing) {
  for (let k = 0; k < count; k++) addCore(zStart - k * spacing, theta);
}

/* ---------------------------------------------------------------- 14) 스폰 */
function difficulty() { return clamp((baseSpeed - SPEED_MIN) / (SPEED_MAX - SPEED_MIN), 0, 1); }
function baseInterval(d) { return lerp(1.55, 0.95, d); }

function angleBlockedNear(theta, z, rangeZ) {
  for (let i = 0; i < objs.length; i++) {
    const o = objs[i];
    if (o.kind === 'core') continue;
    if (Math.abs(o.z - z) > rangeZ) continue;
    if (o.kind === 'gate') {
      if (Math.abs(angDiff(theta, o.theta)) <= o.half + SHIP_HALF_ANG + 0.14) return true;
    } else if (o.kind === 'ring') {
      if (Math.abs(angDiff(theta, o.theta)) >= o.gap1 / 2 - SHIP_HALF_ANG - 0.12) return true;
    }
  }
  return false;
}

function spawnNext() {
  const d = difficulty();
  const z = SPAWN_Z;
  /* 도입 4초는 게이트·코어만, 그 뒤로는 세 가지가 고루 섞인다 */
  let wGate = 0.40, wBar = 0.30, wRing = elapsed < 4 ? 0 : lerp(0.17, 0.30, d), wCore = 0.13;
  if (lastKind === 'ring') wRing = 0;
  if (lastKind === 'core') wCore = 0;
  if (lastKind === 'gate') wGate *= 0.8;
  const total = wGate + wBar + wRing + wCore;
  let pick = Math.random() * total;
  let kind = 'gate';
  if ((pick -= wGate) < 0) kind = 'gate';
  else if ((pick -= wBar) < 0) kind = 'bar';
  else if ((pick -= wRing) < 0) kind = 'ring';
  else kind = 'core';

  if (kind === 'gate') {
    const half = clamp(0.72 + 0.5 * d + Math.random() * 0.14, 0.72, 1.36);
    const theta = Math.random() * TAU;
    addGate(z, theta, half);
    lastKind = 'gate';
    if (Math.random() < 0.7) addCoreLine(z - 5.5, theta + Math.PI, 2 + Math.floor(Math.random() * 3), 3.0);
    spawnTimer = baseInterval(d) + 0.16;
  } else if (kind === 'bar') {
    let arms;
    if (d < 0.3) arms = 1;
    else if (d < 0.65) arms = Math.random() < 0.55 ? 1 : 2;
    else arms = 1 + Math.floor(Math.random() * 3);
    const mag = lerp(0.75, 1.9, d) * (arms === 3 ? 0.72 : 1) * (0.85 + Math.random() * 0.3);
    const spin = mag * (Math.random() < 0.5 ? -1 : 1);
    addBar(z, Math.random() * TAU, arms, spin);
    lastKind = 'bar';
    if (Math.random() < 0.35) {
      /* 회전 막대 뒤 가운데 부근에 코어 한 줄 (타이밍에 따라 위험로) */
      addCoreLine(z - 5.5, Math.random() * TAU, 2, 3.0);
    }
    spawnTimer = baseInterval(d) + 0.04;
  } else if (kind === 'ring') {
    const gap1 = lerp(0.94, 0.62, d);
    const thetaGap = Math.random() * TAU;
    addRing(z, thetaGap, 1.95, gap1);
    lastKind = 'ring';
    if (Math.random() < 0.8) addCoreLine(z - 5.5, thetaGap, 2 + (Math.random() < 0.5 ? 1 : 0), 3.0);
    spawnTimer = baseInterval(d) + 0.30;
  } else {
    let theta = Math.random() * TAU;
    for (let t = 0; t < 6; t++) {
      if (!angleBlockedNear(theta, z, 14)) break;
      theta = Math.random() * TAU;
    }
    addCoreLine(z, theta, 3 + Math.floor(Math.random() * 3), 3.0);
    lastKind = 'core';
    spawnTimer = Math.max(0.5, baseInterval(d) - 0.22);
  }
}

/* ---------------------------------------------------------------- 15) 점수 · 니어미스 · 충돌 */
function fmt(n) { return Math.floor(n).toLocaleString('en-US'); }

function showCombo() {
  el.comboVal.textContent = '×' + Math.max(1, combo);
  el.combo.classList.add('on');
}
function hideCombo() { el.combo.classList.remove('on'); }

function showNear(chain) {
  const shown = Math.min(chain, 5);
  el.near.textContent = T().near + ' ×' + shown;
  el.near.classList.remove('on');
  void el.near.offsetWidth;
  el.near.classList.add('on');
  clearTimeout(nearTO);
  nearTO = setTimeout(() => el.near.classList.remove('on'), 950);
}

function flash(hex, strength) {
  el.flash.style.background = '#' + ('000000' + hex.toString(16)).slice(-6);
  flashV = Math.max(flashV, strength);
}
function banner(text) {
  el.banner.textContent = text;
  el.banner.classList.add('on');
  bannerT = 1.9;
}

function collectCore(o) {
  combo += 1;
  if (combo > maxCombo) maxCombo = combo;
  comboT = COMBO_WINDOW;
  const pts = 25 + 5 * Math.min(combo - 1, 15);
  bonus += pts;
  o.dead = true;
  burst(o.x, o.y, SHIP_Z, CORE_COLOR, 16, 2.2, 1.2, 0.5);
  burst(o.x, o.y, SHIP_Z, 0xffffff, 6, 1.4, 0.8, 0.35);
  flash(0x7ffaff, 0.08);
  Sfx.sfx.core(combo);
  showCombo();
}

function nearMiss() {
  nearChain += 1;
  if (nearChain > maxNear) maxNear = nearChain;
  nearT = NEAR_WINDOW;
  combo += 1;
  if (combo > maxCombo) maxCombo = combo;
  comboT = COMBO_WINDOW;
  const chain = Math.min(nearChain, 5);
  bonus += 40 * chain;
  boostT = Math.min(BOOST_MAXT, 0.9 + 0.3 * nearChain);
  shake = Math.max(shake, Math.min(0.35, 0.1 + 0.022 * nearChain));
  const sx = Math.cos(angle) * PR, sy = Math.sin(angle) * PR;
  burst(sx, sy, SHIP_Z, 0xffffff, 16, 3.0, 1.6, 0.45);
  burst(sx, sy, SHIP_Z, LIME, 12, 4.2, 1.2, 0.55);
  showNear(nearChain);
  flash(LIME, 0.12);
  Sfx.sfx.near(nearChain);
  Sfx.sfx.boost(nearChain);
  showCombo();
}

function crash() {
  if (state !== 'playing') return;
  state = 'over';
  el.combo.classList.remove('on');
  Sfx.sfx.crash();
  Sfx.stopWind();

  const sx = Math.cos(angle) * PR, sy = Math.sin(angle) * PR;
  burst(sx, sy, SHIP_Z, 0xffd166, 90, 6.5, 3.2, 0.95);
  burst(sx, sy, SHIP_Z, DANGER, 80, 7.5, 2.6, 0.85);
  burst(sx, sy, SHIP_Z, 0xffffff, 44, 4.6, 2.2, 0.5);
  burst(sx, sy, SHIP_Z, LIME, 36, 5.6, 1.8, 0.7);
  triggerShock(sx, sy, SHIP_Z, 0xffffff);
  shake = 0.55;
  flash(0xffffff, 0.5);
  ship.visible = false;
  drag.active = false; drag.id = null;
  keys.left = false; keys.right = false;
  angVel = 0;

  const finalScore = Math.floor(dist) + bonus;
  isNewBest = finalScore > bestScore && finalScore > 0;
  if (isNewBest) { bestScore = finalScore; lsSet(BEST_KEY, String(bestScore)); }
  el.ovScore.textContent = fmt(finalScore);
  el.ovBest.textContent = fmt(bestScore);
  el.ovDist.textContent = Math.floor(dist) + ' m';
  el.ovCombo.textContent = '×' + maxCombo;
  el.ovNear.textContent = '×' + Math.min(maxNear, 5);
  el.ovNew.hidden = !isNewBest;
  overShowT = 0.4;
  overShown = false;
}

function showOver() {
  overShown = true;
  el.over.hidden = false;
  stage.classList.add('is-over');
}

/* ---------------------------------------------------------------- 16) 시작 · 재시작 */
function applyTheme(idx, snap) {
  if (!snap) return;   /* 실제 전환은 update() 안에서 부드럽게 보간한다 */
  const th = THEMES[idx];
  themeCur.wall.copy(tmpColor.setHex(th.wall));
  themeCur.strut.copy(tmpColor.setHex(th.strut));
  themeCur.ribA.copy(tmpColor.setHex(th.ribA));
  themeCur.ribB.copy(tmpColor.setHex(th.ribB));
  themeCur.fog.copy(tmpColor.setHex(th.fog));
  themeCur.bg.copy(tmpColor.setHex(th.bg));
  themeCur.glow.copy(tmpColor.setHex(th.glow));
  pushThemeColors();
}
function pushThemeColors() {
  wallMat.color.copy(themeCur.wall);
  strutMat.color.copy(themeCur.strut);
  for (let i = 0; i < ribs.length; i++) {
    const rb = ribs[i];
    if (rb.major) rb.baseColor.copy(themeCur.ribA); else rb.baseColor.copy(themeCur.ribB);
  }
  dustMat.color.copy(themeCur.ribA);
  endGlowMat.color.copy(themeCur.glow);
  scene.fog.color.copy(themeCur.fog);
  scene.background.copy(themeCur.bg);
}

function resetRun() {
  state = 'playing';
  elapsed = 0; dist = 0; bonus = 0;
  combo = 0; comboT = 0; maxCombo = 0;
  nearChain = 0; nearT = 0; maxNear = 0;
  boostT = 0; boostK = 0;
  shake = 0; flashV = 0; bannerT = 0;
  baseSpeed = SPEED_MIN; curSpeed = SPEED_MIN;
  sector = 1; themeIdx = 0; applyTheme(0, true);
  angle = -Math.PI / 2; angVel = 0;
  keys.left = false; keys.right = false;
  drag.active = false; drag.id = null;
  spawnTimer = 1.05; lastKind = '';
  overShowT = 0; overShown = false; isNewBest = false;
  lastScoreShown = ''; lastDistShown = ''; lastBestShown = ''; lastSectorShown = '';

  clearWorld();
  clearParticles();
  shockState.active = false; shock.visible = false;

  ship.visible = true;
  el.over.hidden = true;
  el.idle.hidden = true;
  el.near.classList.remove('on');
  el.banner.classList.remove('on');
  el.combo.classList.remove('on');
  el.flash.style.opacity = '0';
  stage.classList.remove('is-veiled', 'is-over');

  /* 인트로: 위쪽 게이트 하나 + 아래(시작 위치)로 이어지는 코어 줄 */
  addGate(-30, Math.PI / 2, 0.72);
  addCoreLine(-37, -Math.PI / 2, 3, 3.0);

  updateHud(true);
  Sfx.unlock();
  Sfx.startWind();
}

function startGame() {
  Sfx.unlock();
  resetRun();
}

/* ---------------------------------------------------------------- 17) HUD */
function updateSectorLabel() {
  const key = LANG() + '|' + sector + '|' + themeIdx;
  if (key === lastSectorShown) return;
  lastSectorShown = key;
  el.sector.textContent = 'SECTOR ' + String(sector).padStart(2, '0') + ' · ' + T().sectors[themeIdx];
}
function updateHud(force) {
  const sc = Math.floor(dist) + bonus;
  const scStr = fmt(sc);
  if (force || scStr !== lastScoreShown) { el.score.textContent = scStr; lastScoreShown = scStr; }
  const dStr = String(Math.floor(dist));
  if (force || dStr !== lastDistShown) { el.dist.textContent = dStr; lastDistShown = dStr; }
  const bStr = fmt(bestScore);
  if (force || bStr !== lastBestShown) { el.best.textContent = bStr; lastBestShown = bStr; }
  if (lastComboShown !== combo) {
    lastComboShown = combo;
    if (combo > 0) el.comboVal.textContent = '×' + combo;
  }
  updateSectorLabel();
  const fill = clamp(boostT / BOOST_MAXT, 0, 1) * 100;
  el.boostFill.style.width = fill.toFixed(1) + '%';
  el.boostBox.classList.toggle('on', boostT > 0);
}
function updateIdleBest() {
  if (bestScore > 0) {
    el.idleBest.hidden = false;
    el.idleBest.textContent = T().best(fmt(bestScore));
  } else {
    el.idleBest.hidden = true;
  }
}
function syncSoundBtn() {
  el.snd.textContent = soundOn ? '🔊' : '🔇';
  el.snd.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
  const lab = soundOn ? T().sndOn : T().sndOff;
  el.snd.setAttribute('aria-label', lab);
  el.snd.setAttribute('data-ko-aria', soundOn ? TXT.ko.sndOn : TXT.ko.sndOff);
  el.snd.setAttribute('data-en-aria', soundOn ? TXT.en.sndOn : TXT.en.sndOff);
  el.snd.setAttribute('title', lab);
}

function toggleSound() {
  soundOn = !soundOn;
  lsSet(SOUND_KEY, soundOn ? 'on' : 'off');
  Sfx.unlock();
  Sfx.mute(soundOn);
  syncSoundBtn();
}

/* ---------------------------------------------------------------- 18) 업데이트 (게임 논리) */
function updateObjects(dt) {
  for (let i = objs.length - 1; i >= 0; i--) {
    const o = objs[i];
    o.prevZ = o.z;
    o.z += curSpeed * dt;

    if (o.kind === 'bar') {
      o.theta = wrapPi(o.theta + o.spin * dt);
    }
    o.group.position.z = o.z;

    if (o.kind === 'core') {
      o.phase += dt * 2.4;
      if (o.body) { o.body.rotation.y += dt * 2.6; o.body.rotation.x += dt * 1.7; }
      if (o.ring) { o.ring.rotation.z += dt * 1.8; o.ring.rotation.x = Math.sin(o.phase) * 0.6; }
    } else if (o.kind === 'ring') {
      updateRingVisual(o);
    } else if (o.kind === 'bar' && o.group) {
      o.group.rotation.z = o.theta;
    }

    if (state === 'playing' && !o.crossed) {
      if (o.prevZ <= SHIP_Z && o.z >= SHIP_Z) {
        o.crossed = true;
        const frac = (SHIP_Z - o.prevZ) / Math.max(1e-5, o.z - o.prevZ);
        resolveObject(o, frac, dt);
        if (o.dead) {
          scene.remove(o.group);
          if (o.geos) for (let k = 0; k < o.geos.length; k++) { try { o.geos[k].dispose(); } catch (_) {} }
          if (o.ownMats) for (let k = 0; k < o.ownMats.length; k++) { try { o.ownMats[k].dispose(); } catch (_) {} }
          objs.splice(i, 1);
          continue;
        }
      }
    }

    if (o.z > DESPAWN_Z) { removeObject(i); }
  }
}

function updateRingVisual(o) {
  const p = clamp((o.z0 - o.z) / Math.max(1e-5, o.z0 - SHIP_Z), 0, 1);
  const gap = lerp(o.gap0, o.gap1, p);
  o.gapHalf = gap / 2;
  o.gapNow = gap;
  if (Math.abs(gap - o.builtGap) > 0.018) {
    o.builtGap = gap;
    const g = new THREE.RingGeometry(RING_INNER, R, 48, 1, o.theta + gap / 2, Math.max(0.01, TAU - gap));
    o.fill.geometry.dispose();
    o.fill.geometry = g;
    setBeam(o.bL, o.theta - gap / 2, RING_INNER, R);
    setBeam(o.bR, o.theta + gap / 2, RING_INNER, R);
  }
  o.mat.opacity = 0.1 + 0.11 * p;
}

function resolveObject(o, frac, dt) {
  if (state !== 'playing') return;
  if (o.kind === 'core') {
    const d = Math.abs(angDiff(angle, o.theta));
    if (d <= CORE_PICK_ANG) collectCore(o);
    return;
  }
  if (o.kind === 'gate') {
    const d = Math.abs(angDiff(angle, o.theta));
    const edge = o.half + SHIP_HALF_ANG;
    if (d <= edge) { crash(); return; }
    if (d - edge <= NEAR_GAP) nearMiss();
    return;
  }
  if (o.kind === 'ring') {
    const d = Math.abs(angDiff(angle, o.theta));
    const tol = o.gap1 / 2 - SHIP_HALF_ANG;
    if (d > tol) { crash(); return; }
    if (tol - d <= NEAR_GAP) nearMiss();
    return;
  }
  if (o.kind === 'bar') {
    const thetaC = o.theta - o.spin * dt * (1 - frac);
    let minD = Math.PI;
    for (let k = 0; k < o.arms; k++) {
      const dd = Math.abs(angDiff(angle, thetaC + k * TAU / o.arms));
      if (dd < minD) minD = dd;
    }
    const edge = o.half + SHIP_HALF_ANG;
    if (minD <= edge) { crash(); return; }
    if (minD - edge <= NEAR_GAP) nearMiss();
  }
}

function update(dt) {
  const tNow = performance.now() / 1000;

  if (state === 'playing') {
    elapsed += dt;
    baseSpeed = Math.min(SPEED_MAX, SPEED_MIN + SPEED_RAMP * elapsed);

    /* 키보드 회전 · 관성 */
    if (!drag.active) {
      let target = 0;
      if (keys.left) target += KEY_RATE;
      if (keys.right) target -= KEY_RATE;
      if (target !== 0) {
        angVel += (target - angVel) * Math.min(1, dt * 12);
      } else {
        angVel *= Math.exp(-4.6 * dt);
        if (Math.abs(angVel) < 0.02) angVel = 0;
      }
      angle = wrapPi(angle + angVel * dt);
    }

    /* 부스트 */
    if (boostT > 0) boostT = Math.max(0, boostT - dt);
    const wantK = boostT > 0 ? 1 : 0;
    boostK += (wantK - boostK) * Math.min(1, dt * (wantK ? 8.5 : 3.4));
    curSpeed = baseSpeed * (1 + 0.4 * boostK);
    dist += curSpeed * dt;

    /* 콤보 · 니어미스 체인 타이머 */
    if (comboT > 0) {
      comboT -= dt;
      if (comboT <= 0 && combo > 0) { combo = 0; hideCombo(); }
    }
    if (nearT > 0) {
      nearT -= dt;
      if (nearT <= 0) nearChain = 0;
    }

    /* 스폰 */
    spawnTimer -= dt;
    if (spawnTimer <= 0) spawnNext();

    /* 섹터 전환 */
    const newSector = Math.floor(dist / SECTOR_LEN) + 1;
    if (newSector !== sector) {
      sector = newSector;
      themeIdx = (sector - 1) % 3;
      const msg = T().sectorBanner[themeIdx];
      banner(msg);
      flash(THEMES[themeIdx].glow, 0.22);
      Sfx.sfx.sector();
    }

    updateObjects(dt);
  } else if (state === 'over') {
    /* 충돌 후 잔상: 속도가 서서히 줄며 파편이 흐름 */
    curSpeed *= Math.exp(-3.2 * dt);
    boostK *= Math.exp(-4 * dt);
    updateObjects(dt);
    if (overShowT > 0) {
      overShowT -= dt;
      if (overShowT <= 0) showOver();
    }
  } else {
    /* idle: 터널이 천천히 흐르는 배경 */
    curSpeed = 9;
    dist = 0;
    if (Math.abs(angVel) > 0.001) { angle = wrapPi(angle + angVel * dt); angVel *= Math.exp(-4 * dt); }
  }

  /* ---------- 시각 업데이트 (모든 상태 공통) ---------- */
  const dNow = difficulty();

  /* 테마 색 보간 */
  if (state !== 'idle') {
    const th = THEMES[themeIdx];
    const k = Math.min(1, dt * 2.6);
    themeCur.wall.lerp(tmpColor.setHex(th.wall), k);
    themeCur.strut.lerp(tmpColor.setHex(th.strut), k);
    themeCur.ribA.lerp(tmpColor.setHex(th.ribA), k);
    themeCur.ribB.lerp(tmpColor.setHex(th.ribB), k);
    themeCur.fog.lerp(tmpColor.setHex(th.fog), k);
    themeCur.bg.lerp(tmpColor.setHex(th.bg), k);
    themeCur.glow.lerp(tmpColor.setHex(th.glow), k);
    pushThemeColors();
  }

  /* 벽 텍스처 스크롤 (타일 20m) */
  wallTex.offset.y = (wallTex.offset.y - (curSpeed * dt) / 20) % 1;

  /* 리브 재활용 + 카메라 가까이 오면 서서히 사라짐 */
  for (let i = 0; i < ribs.length; i++) {
    const rb = ribs[i];
    rb.z += curSpeed * dt;
    if (rb.z > CAM_Z - 1.6) rb.z -= RIB_SPAN;
    rb.mesh.position.z = rb.z;
    const nearFade = clamp((rb.z - (CAM_Z - 1.6)) / -12 + 1, 0, 1);  /* CAM_Z-1.6 → 0, CAM_Z-13.6 → 1 */
    const farFade = clamp((-rb.z - 40) / -180 + 1, 0, 1);
    rb.mat.opacity = rb.base * Math.min(nearFade, farFade);
    rb.mat.color.copy(rb.baseColor);
  }
  /* 먼지 포인트 */
  for (let i = 0; i < DUST_N; i++) {
    dustZ[i] += curSpeed * dt;
    if (dustZ[i] > 9) {
      dustZ[i] -= 258;
      dustA[i] = Math.random() * TAU;
      dustR[i] = R * (0.72 + Math.random() * 0.24);
    }
    const o3 = i * 3;
    dustPos[o3] = Math.cos(dustA[i]) * dustR[i];
    dustPos[o3 + 1] = Math.sin(dustA[i]) * dustR[i];
    dustPos[o3 + 2] = dustZ[i];
  }
  dustGeo.attributes.position.needsUpdate = true;

  /* 소실점 글로우 맥동 */
  const pulse = 7 + Math.sin(tNow * 2.6) * 1.1 + boostK * 2.4;
  endGlow.scale.set(pulse, pulse, 1);
  endGlowMat.opacity = (state === 'over' ? 0.22 : 0.36) + 0.05 * Math.sin(tNow * 3.1);

  /* 카메라: 롤(터널 회전) + 흔들림 + FOV */
  if (shake > 0) shake = Math.max(0, shake - dt * 1.7);
  const sh = shake;
  const shx = sh > 0 ? (Math.sin(tNow * 84.3) * 0.05 + Math.sin(tNow * 39.7) * 0.03) * sh : 0;
  const shy = sh > 0 ? (Math.cos(tNow * 71.1) * 0.05 + Math.sin(tNow * 47.3) * 0.03) * sh : 0;
  const roll = angle + Math.PI / 2 + (sh > 0 ? Math.sin(tNow * 63.7) * 0.012 * sh : 0);
  rig.rotation.z = roll;
  camera.position.set(shx, CAM_OFFSET_Y + shy, CAM_Z);
  camera.rotation.set(CAM_PITCH + shy * 0.3, shx * 0.3, 0);

  const targetFov = baseFov + 12 * boostK + (state === 'playing' ? 3 * dNow : 0);
  fovCur += (targetFov - fovCur) * Math.min(1, dt * 6.5);
  if (Math.abs(camera.fov - fovCur) > 0.01) {
    camera.fov = fovCur;
    camera.updateProjectionMatrix();
  }

  /* 기체 애니메이션 */
  if (ship.visible) {
    ship.position.y = -1.02 + Math.sin(tNow * 2.3) * 0.02;
    const lean = clamp(-angVel * 0.055, -0.4, 0.4);
    ship.rotation.z = lean + Math.sin(tNow * 1.7) * 0.03;
    ship.rotation.y = Math.sin(tNow * 1.3) * 0.04;
    const fl = 1 + boostK * 1.9 + Math.sin(tNow * 40) * 0.06;
    flame.scale.set(1 + boostK * 0.6, 1 + boostK * 0.6, fl);
    flameMat.opacity = 0.3 + 0.34 * boostK;
    shipGlowMat.opacity = 0.22 + 0.3 * boostK;
    shipGlow.scale.set(0.62 + boostK * 0.5, 0.62 + boostK * 0.5, 1);
  }

  /* 블룸 세기 */
  const bloomBase = qualityLevel === 0 ? 0.62 : qualityLevel === 1 ? 0.55 : 0.48;
  const wantBloom = bloomBase * (1 + 0.5 * boostK);
  bloom.strength += (wantBloom - bloom.strength) * Math.min(1, dt * 4);

  /* 오버레이 FX */
  updateParticles(dt);
  updateShock(dt);

  if (flashV > 0.002) {
    flashV *= Math.exp(-6.5 * dt);
    el.flash.style.opacity = flashV.toFixed(3);
  } else if (el.flash.style.opacity !== '0') {
    flashV = 0; el.flash.style.opacity = '0';
  }
  if (bannerT > 0) {
    bannerT -= dt;
    if (bannerT <= 0) el.banner.classList.remove('on');
  }

  /* 스피드 라인 강도 */
  const wantLine = state === 'playing' ? (0.14 + 0.42 * dNow + 0.85 * boostK) : state === 'idle' ? 0.1 : 0;
  lineIntensity += (wantLine - lineIntensity) * Math.min(1, dt * 5);

  /* 사운드: 바람·드론 강도 */
  if (state === 'playing') Sfx.wind(dNow, boostK);

  /* HUD */
  if (state === 'playing' || state === 'over') updateHud(false);
}

/* ---------------------------------------------------------------- 19) 2D 스피드 라인 */
const lines = [];
for (let i = 0; i < 46; i++) {
  lines.push({ a: Math.random() * TAU, r: 0.12 + Math.random() * 0.95, sp: 0.55 + Math.random() * 1.0, len: 0.08 + Math.random() * 0.16, w: 0.6 + Math.random() * 1.4 });
}
let fxW = 390, fxH = 650;
function drawSpeedLines(dt) {
  fctx.clearRect(0, 0, fxW, fxH);
  const amt = lineIntensity;
  if (amt <= 0.02) return;
  const cx = fxW / 2, cy = fxH / 2;
  const maxR = Math.hypot(fxW, fxH) / 2;
  fctx.lineCap = 'round';
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    l.r += l.sp * (0.35 + amt * 2.1) * dt;
    if (l.r > 1.08) { l.r = 0.12 + Math.random() * 0.12; l.a = Math.random() * TAU; }
    const r1 = l.r * maxR;
    const r2 = (l.r + l.len * (0.4 + amt)) * maxR;
    const alpha = clamp(amt * (0.08 + l.r * 0.5), 0, 0.72);
    if (alpha < 0.02) continue;
    fctx.strokeStyle = 'rgba(255,255,255,' + alpha.toFixed(3) + ')';
    fctx.lineWidth = l.w;
    fctx.beginPath();
    fctx.moveTo(cx + Math.cos(l.a) * r1, cy + Math.sin(l.a) * r1);
    fctx.lineTo(cx + Math.cos(l.a) * r2, cy + Math.sin(l.a) * r2);
    fctx.stroke();
  }
}

/* ---------------------------------------------------------------- 20) 포스트프로세싱 · 크기 */
const composer = new EffectComposer(renderer);
const renderPass = new RenderPass(scene, camera);
composer.addPass(renderPass);
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.6, 0.3, 0.52);
composer.addPass(bloom);
composer.addPass(new OutputPass());

let W = 390, H = 650, baseFov = 70, fovCur = 70;

function resize() {
  const rect = stage.getBoundingClientRect();
  W = Math.max(280, Math.round(rect.width));
  H = Math.max(320, Math.round(rect.height));
  const aspect = W / H;
  camera.aspect = aspect;
  baseFov = aspect < 0.8 ? 74 : 66;
  if (state === 'idle') { fovCur = baseFov; camera.fov = baseFov; }
  camera.updateProjectionMatrix();

  const baseRatio = Math.min(window.devicePixelRatio || 1, dprCap);
  let pr = baseRatio;
  if (qualityLevel === 1) pr = Math.min(baseRatio, 1.25);
  else if (qualityLevel >= 2) pr = Math.min(baseRatio, 1.0);
  renderer.setPixelRatio(pr);
  composer.setPixelRatio(pr);
  renderer.setSize(W, H, false);
  composer.setSize(W, H);

  const fxDpr = Math.min(window.devicePixelRatio || 1, 2);
  fxCanvas.width = Math.round(W * fxDpr);
  fxCanvas.height = Math.round(H * fxDpr);
  fctx.setTransform(fxDpr, 0, 0, fxDpr, 0, 0);
  fxW = W; fxH = H;
}
window.addEventListener('resize', resize);
window.addEventListener('orientationchange', () => setTimeout(resize, 140));

function setQuality(level) {
  qualityLevel = level;
  resize();
  /* 해상도를 바꾼 직후 한 프레임을 바로 그려 검은 화면이 새어 나오지 않게 한다 */
  try { composer.render(); } catch (e) {}
}

/* ---------------------------------------------------------------- 21) 루프 */
let lastT = performance.now();
let frameAcc = 0, frameN = 0;

function loop(now) {
  requestAnimationFrame(loop);
  if (paused) { lastT = now; return; }
  const rawDt = Math.max(0.0001, Math.min(0.25, (now - lastT) / 1000));
  lastT = now;
  const dt = Math.min(0.05, rawDt);

  update(dt);
  composer.render();
  drawSpeedLines(dt);

  /* 자동 화질 조정 (삼성 브라우저 등 모바일) */
  frameAcc += rawDt; frameN++;
  if (frameN >= 90) {
    const avg = frameAcc / frameN;
    if (avg > 0.042 && qualityLevel < 2) setQuality(qualityLevel + 1);
    frameAcc = 0; frameN = 0;
  }
}

/* ---------------------------------------------------------------- 22) 버튼 · 언어 · 가시성 */
el.snd.addEventListener('click', (e) => { e.stopPropagation(); toggleSound(); });
el.start.addEventListener('click', (e) => { e.stopPropagation(); startGame(); });
el.retry.addEventListener('click', (e) => { e.stopPropagation(); startGame(); });

el.idle.addEventListener('pointerdown', (e) => {
  if (e.target && e.target.closest && e.target.closest('button')) return;
  startGame();
});
el.over.addEventListener('pointerdown', (e) => {
  if (e.target && e.target.closest && e.target.closest('button')) return;
  if (state === 'over' && overShown) startGame();
});

document.addEventListener('koong:lang', () => {
  syncSoundBtn();
  updateIdleBest();
  updateSectorLabel();
  updateHud(true);
  if (el.near.classList.contains('on')) el.near.textContent = T().near + ' ×' + Math.min(nearChain, 5);
});

document.addEventListener('visibilitychange', () => {
  paused = document.hidden;
  if (paused) {
    Sfx.stopWind();
  } else {
    lastT = performance.now();
    if (state === 'playing') Sfx.startWind();
  }
});

/* ---------------------------------------------------------------- 23) 디버그 · 검증 훅 (읽기 위주) */
window.__td = {
  get state() { return state; },
  get score() { return Math.floor(dist) + bonus; },
  get dist() { return Math.floor(dist); },
  get bonus() { return bonus; },
  get angle() { return angle; },
  get angularVel() { return angVel; },
  get speed() { return curSpeed; },
  get baseSpeed() { return baseSpeed; },
  get combo() { return combo; },
  get nearChain() { return nearChain; },
  get maxCombo() { return maxCombo; },
  get maxNear() { return maxNear; },
  get boostT() { return boostT; },
  get boostK() { return boostK; },
  get fov() { return camera.fov; },
  get camY() { return camera.position.y; },
  get rigZ() { return rig.rotation.z; },
  get dragActive() { return drag.active; },
  get quality() { return qualityLevel; },
  get dragId() { return drag.id; },
  get sector() { return sector; },
  get theme() { return themeIdx; },
  get best() { return bestScore; },
  get objects() { return objs.length; },
  get errors() { return ERR.slice(); },
  get shipVisible() { return ship.visible; },
  get overlayShown() { return state === 'over' ? overShown : state === 'idle'; },
  snapshot() {
    return {
      state: state,
      angle: +angle.toFixed(4),
      angularVel: +angVel.toFixed(3),
      speed: +curSpeed.toFixed(2),
      baseSpeed: +baseSpeed.toFixed(2),
      dist: +dist.toFixed(1),
      score: Math.floor(dist) + bonus,
      bonus: bonus,
      combo: combo,
      nearChain: nearChain,
      maxCombo: maxCombo,
      maxNear: maxNear,
      boostT: +boostT.toFixed(2),
      boostK: +boostK.toFixed(3),
      fov: +camera.fov.toFixed(2),
      sector: sector,
      theme: themeIdx,
      best: bestScore,
      overShown: overShown,
      objects: objs.map((o) => ({
        kind: o.kind,
        z: +o.z.toFixed(2),
        theta: +(o.kind === 'bar' ? o.theta : o.theta).toFixed(4),
        half: o.kind === 'gate' ? +o.half.toFixed(4) : o.kind === 'bar' ? +o.half.toFixed(4) : 0,
        gap0: o.kind === 'ring' ? +o.gap0.toFixed(4) : 0,
        gap1: o.kind === 'ring' ? +o.gap1.toFixed(4) : 0,
        gapNow: o.kind === 'ring' ? +(o.gapNow || o.gap0).toFixed(4) : 0,
        arms: o.arms || 0,
        spin: o.spin ? +o.spin.toFixed(3) : 0,
        crossed: !!o.crossed
      }))
    };
  },
  start() { startGame(); },
  kill() { if (state === 'playing') crash(); },
  setAngle(a) { angle = wrapPi(a); },
  setSpeed(v) { elapsed = Math.max(0, (clamp(v, SPEED_MIN, SPEED_MAX) - SPEED_MIN) / SPEED_RAMP); baseSpeed = clamp(v, SPEED_MIN, SPEED_MAX); }
};

/* ---------------------------------------------------------------- 24) 초기화 */
resize();
applyTheme(0, true);
el.over.hidden = true;
syncSoundBtn();
updateIdleBest();
updateSectorLabel();
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
requestAnimationFrame(loop);
