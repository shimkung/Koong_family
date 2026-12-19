/* ============================================================================
   ⚡ 하이퍼 스카이 러시 3D (Hyper Sky Rush 3D) — 1인칭 하이퍼 비행 아케이드
   ----------------------------------------------------------------------------
   · Three.js r160 (로컬 벤더) + 커스텀 블룸/FXAA 합성 + Web Audio 신스
   · 네온 도심 FPV 경로(CatmullRomCurve3 폐곡선)를 따라 교차 단면 안에서
     상하좌우 조향하며 장애물을 "실제로" 피하고 부수는 아케이드 게임
   · 장애물: 레이저 링 게이트 · 회전 레이저 블레이드 · 요격 드론 편대 ·
     대형 아크 리액터 · 좁아지는 빌딩 협곡
   · 보상: 에너지 코어 · 황금 게이트 · 니어미스 · 콤보 배수 · 하이퍼 오버드라이브
   · 거리/웨이브가 오를수록 속도(Mach 2 → 8+)와 장애물 밀도가 함께 오른다
   ========================================================================== */
import * as THREE from 'three';

THREE.ColorManagement.enabled = false;

/* ---------------------------------------------------------------- 0) 오류 수집 */
const ERR = (window.__errors = window.__errors || []);
window.addEventListener('error', (e) => ERR.push('error: ' + (e.message || e.error)));
window.addEventListener('unhandledrejection', (e) => ERR.push('rejection: ' + ((e.reason && e.reason.message) || e.reason)));

/* ---------------------------------------------------------------- 공용 유틸 */
const TAU = Math.PI * 2;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth01 = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
function wrapPi(a) { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; }
function fmtInt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
const rr = (a, b) => a + (b - a) * Math.random();
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------------------------------------------------------------- 게임 상수 */
const CR = 13.0;          // 비행 회랑 반경(시각)
const PMAX = 9.5;         // 플레이어가 움직일 수 있는 단면 원의 반지름
const PR = 0.72;          // 플레이어 판정 반지름
const NEAR = 1.35;        // 니어미스 여유 간격
const CHAIN_T = 4.2;      // 콤보 유지 시간(초)
const SHIELD_MAX = 3;
const OD_DUR = 5.5;       // 하이퍼 오버드라이브 지속(초)
const DRONE_HIT = 1.95;   // 드론 충돌 반지름(중심 거리)
const CANYON_RAMP = 92;   // 빌딩 협곡이 좁아졌다 넓어지는 거리 구간

/* ---------------------------------------------------------------- 1) 언어·저장 */
const LANG = () => (document.documentElement.getAttribute('data-lang') === 'en' ? 'en' : 'ko');
const TXT = {
  ko: {
    ranks: ['루키 파일럿', '마하 브레이커', '스카이 에이스', '하이퍼 레전드'],
    rankUp: '랭크 업!',
    waveSubs: ['게이트 러시', '회전 블레이드 등장', '요격 드론 편대 등장', '아크 리액터 · 빌딩 협곡', '최대 밀도'],
    near: '니어미스!',
    gold: '황금 게이트!',
    shieldDown: '실드 −1',
    shieldRepair: '실드 회복 +1',
    wall: '벽 충돌!',
    overdrive: '하이퍼 오버드라이브!',
    odEnd: '오버드라이브 종료',
    newBest: '신기록!',
    crashed: '기체 파괴',
    idleBest: (n) => '지난 최고 기록 ' + n + '점',
    sndOn: '소리 끄기', sndOff: '소리 켜기'
  },
  en: {
    ranks: ['ROOKIE PILOT', 'MACH BREAKER', 'SKY ACE', 'HYPER LEGEND'],
    rankUp: 'RANK UP!',
    waveSubs: ['GATE RUSH', 'ROTATING BLADES', 'INTERCEPTOR SQUADS', 'ARC REACTORS · CANYON', 'MAX DENSITY'],
    near: 'NEAR MISS!',
    gold: 'GOLD GATE!',
    shieldDown: 'SHIELD −1',
    shieldRepair: 'SHIELD REPAIR +1',
    wall: 'WALL HIT!',
    overdrive: 'HYPER OVERDRIVE!',
    odEnd: 'OVERDRIVE END',
    newBest: 'NEW BEST!',
    crashed: 'CRASHED',
    idleBest: (n) => 'Your best so far: ' + n,
    sndOn: 'Mute sound', sndOff: 'Unmute sound'
  }
};
const TT = () => TXT[LANG()];
function lsGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }

const BEST_KEY = 'koong_hsr_best_v1';
const SOUND_KEY = 'koong_hsr_sound';
const RANK_SCORES = [0, 4000, 10000, 20000];
function rankFor(s) { let r = 0; for (let i = 0; i < RANK_SCORES.length; i++) if (s >= RANK_SCORES[i]) r = i; return r; }
function multFor(c) { return c >= 18 ? 5 : c >= 11 ? 4 : c >= 6 ? 3 : c >= 3 ? 2 : 1; }
function speedAt(d) { return 68 + Math.min(232, d * 0.03); }       // Mach 2.0 → 8.8
function waveAt(d) { return 1 + Math.floor(d / 600); }

/* ---------------------------------------------------------------- 2) DOM */
const $ = (id) => document.getElementById(id);
const stage = $('hsStage');
const canvas = $('hsGl');
const fxCanvas = $('hsFx');
const el = {
  mach: $('hsMach'), kmh: $('hsKmh'), wave: $('hsWave'), dist: $('hsDist'), rank: $('hsRank'),
  score: $('hsScore'), best: $('hsBest'), snd: $('hsSnd'),
  combo: $('hsCombo'), comboVal: $('hsComboVal'), comboBar: $('hsComboBar'),
  shield: $('hsShield'), pips: Array.from(document.querySelectorAll('#hsShield i')),
  gaugeBox: $('hsGaugeBox'), gaugeFill: $('hsGaugeFill'), gaugePct: $('hsGaugePct'),
  reticle: $('hsReticle'), toast: $('hsToast'), banner: $('hsBanner'), near: $('hsNear'), pop: $('hsPop'),
  flash: $('hsFlash'), hint: $('hsHint'), dmg: $('hsDmg'),
  idle: $('hsIdle'), start: $('hsStart'), idleBest: $('hsIdleBest'),
  over: $('hsOver'), retry: $('hsRetry'), ovScore: $('hsOvScore'), ovRank: $('hsOvRank'), ovBest: $('hsOvBest'),
  ovDist: $('hsOvDist'), ovCombo: $('hsOvCombo'), ovKills: $('hsOvKills'), ovNear: $('hsOvNear'),
  ovNew: $('hsOvNew'), ovWave: $('hsOvWave'), ovCore: $('hsOvCore'),
  err: $('hsErr')
};

function showBootError(msg) {
  ERR.push('boot: ' + msg);
  if (el.err) { el.err.hidden = false; el.err.querySelector('p').textContent = msg; }
}

/* ============================================================================
   MAIN
   ========================================================================== */
function main() {
  const isTouch = (window.matchMedia && window.matchMedia('(pointer:coarse)').matches) || ('ontouchstart' in window);
  let W = Math.max(2, stage.clientWidth || window.innerWidth);
  let H = Math.max(2, stage.clientHeight || window.innerHeight);

  /* ---------------------------------------------------------------- 2) 렌더러 */
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: false, alpha: false, depth: true, stencil: false, powerPreference: 'high-performance' });
  } catch (e) {
    showBootError('이 브라우저에서 3D 그래픽(WebGL)을 시작할 수 없어요.');
    return;
  }
  renderer.setClearColor(0x02030a, 1);
  renderer.autoClear = true;
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const dprCap = isTouch ? 1.6 : 2.0;
  let dpr = Math.min(window.devicePixelRatio || 1, dprCap);
  renderer.setPixelRatio(dpr);
  renderer.setSize(W, H, false);
  let adaptOn = true, lastAdapt = 0;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(new THREE.Color(0.20, 0.085, 0.235), 0.00062);
  const camera = new THREE.PerspectiveCamera(65, W / H, 0.4, 9500);
  scene.add(camera);
  const fxCtx = fxCanvas.getContext('2d');

  /* ---------------------------------------------------------------- 3) 캔버스 텍스처 */
  function makeCanvasTex(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); draw(g, w, h);
    const t = new THREE.CanvasTexture(c); t.needsUpdate = true; return t;
  }
  const glowTex = makeCanvasTex(64, 64, (g) => {
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.22, 'rgba(255,255,255,0.85)');
    gr.addColorStop(0.55, 'rgba(255,255,255,0.2)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  });
  const ringTex = makeCanvasTex(256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 10; g.shadowColor = 'rgba(255,255,255,0.9)'; g.shadowBlur = 22;
    g.beginPath(); g.arc(128, 128, 96, 0, Math.PI * 2); g.stroke(); g.stroke();
  });
  function makeBillboardTex(text, color) {
    return makeCanvasTex(512, 128, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      g.textAlign = 'center'; g.textBaseline = 'middle';
      let fs = 88;
      g.font = '900 ' + fs + 'px "Arial Black", Impact, "Noto Sans CJK KR", sans-serif';
      const tw = g.measureText(text).width;
      if (tw > 470) { fs = Math.floor(fs * 470 / tw); g.font = '900 ' + fs + 'px "Arial Black", Impact, "Noto Sans CJK KR", sans-serif'; }
      g.shadowColor = color; g.shadowBlur = 26;
      g.lineWidth = 4; g.strokeStyle = color; g.strokeText(text, w / 2, h / 2 + 4);
      g.fillStyle = '#ffffff'; g.fillText(text, w / 2, h / 2 + 4);
      g.shadowBlur = 12; g.fillStyle = color; g.globalAlpha = 0.55; g.fillText(text, w / 2, h / 2 + 4); g.globalAlpha = 1;
    });
  }

  /* ---------------------------------------------------------------- 4) 비행 경로 (폐곡선) */
  const RX = 480, RZ = 430;
  const ctrlDef = [
    [0, 1.00, 125], [26, 1.06, 102], [55, 0.99, 80], [84, 0.91, 62], [110, 0.85, 50],
    [134, 0.86, 46], [152, 0.94, 50], [164, 1.00, 72], [171, 1.03, 130], [176, 1.04, 220],
    [180, 1.04, 320], [186, 1.03, 405], [195, 1.00, 446], [207, 0.97, 424], [219, 0.93, 352],
    [233, 0.89, 252], [247, 0.85, 152], [259, 0.83, 84], [270, 0.86, 56], [283, 0.92, 46],
    [300, 1.00, 48], [318, 1.05, 64], [336, 1.06, 88], [352, 1.03, 108]
  ];
  const ctrlPts = ctrlDef.map((cd) => {
    const ang = cd[0] * Math.PI / 180;
    return new THREE.Vector3(Math.cos(ang) * RX * cd[1], cd[2], Math.sin(ang) * RZ * cd[1]);
  });
  const curve = new THREE.CatmullRomCurve3(ctrlPts, true, 'centripetal', 0.5);
  curve.arcLengthDivisions = 2400;
  const L = curve.getLength();
  const N = 1440, ds = L / N;
  const PP = [], TAN = [], RR = [], UU = [], CURV = new Float32Array(N);
  (function () {
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < N; i++) { const u = i / N; PP.push(curve.getPointAt(u)); TAN.push(curve.getTangentAt(u).normalize()); }
    const prevR = new THREE.Vector3(1, 0, 0);
    for (let i = 0; i < N; i++) {
      const t = TAN[i]; const r = new THREE.Vector3(-t.z, 0, t.x); if (r.lengthSq() < 1e-6) r.copy(prevR); r.normalize(); RR.push(r); prevR.copy(r);
      UU.push(new THREE.Vector3().crossVectors(r, t).normalize());
    }
    for (let i = 0; i < N; i++) {
      const a = TAN[i], b = TAN[(i + 1) % N];
      const cy = a.z * b.x - a.x * b.z;
      CURV[i] = cy / ds;
    }
  })();
  const rndCity = mulberry32(0x5eed1234);
  const rrC = (a, b) => a + (b - a) * rndCity();

  // 경로 위 거리 d 의 프레임(위치·접선·오른쪽·위) 샘플
  const _sp = new THREE.Vector3(), _st = new THREE.Vector3(), _sr = new THREE.Vector3(), _su = new THREE.Vector3();
  let _si0 = 0, _sfr = 0;
  function sampleAt(d) {
    let u = d / L; u -= Math.floor(u);
    const fi = u * N; const i0 = Math.floor(fi) % N; const i1 = (i0 + 1) % N; const fr = fi - Math.floor(fi);
    _sp.lerpVectors(PP[i0], PP[i1], fr);
    _st.lerpVectors(TAN[i0], TAN[i1], fr).normalize();
    _sr.lerpVectors(RR[i0], RR[i1], fr).normalize();
    _su.lerpVectors(UU[i0], UU[i1], fr).normalize();
    _si0 = i0; _sfr = fr;
  }

  /* ---------------------------------------------------------------- 5) 도심 빌딩 (병합 지오메트리) */
  const buildings = [], placed = [];
  const CLEAR = 26;
  function pathMinY(x, z, w, d) {
    const hw = w / 2, hd = d / 2; let minY = Infinity;
    for (let i = 0; i < N; i += 2) {
      const p = PP[i]; if (p.y >= minY) continue;
      const dx = p.x - x; if (dx > hw || dx < -hw) continue;
      const dz = p.z - z; if (dz > hd || dz < -hd) continue;
      minY = p.y;
    }
    return minY;
  }
  function rectOverlap(x, z, w, d, m) {
    const x0 = x - w / 2 - m, x1 = x + w / 2 + m, z0 = z - d / 2 - m, z1 = z + d / 2 + m;
    for (let i = 0; i < placed.length; i++) { const q = placed[i]; if (x0 < q.x1 && x1 > q.x0 && z0 < q.z1 && z1 > q.z0) return true; }
    return false;
  }
  function pushBuilding(cx, cz, w, d, h, seed, acc, collide) {
    if (collide && rectOverlap(cx, cz, w, d, 2.5)) return false;
    buildings.push({ x: cx, z: cz, w: w, d: d, h: h, seed: seed, acc: acc });
    if (collide) placed.push({ x0: cx - w / 2, x1: cx + w / 2, z0: cz - d / 2, z1: cz + d / 2 });
    return true;
  }
  const ACCENTS = [[1.0, 0.64, 0.24], [0.16, 0.88, 1.0], [1.0, 0.26, 0.60], [0.82, 0.90, 1.0], [0.80, 1.0, 0.16]];
  (function () {
    for (let j = 24; j < N; j += 44) {
      for (let s = -1; s <= 1; s += 2) {
        const p = PP[j], R = RR[j];
        const w = rrC(20, 30), d = rrC(20, 30);
        const dist = CLEAR + 3 + Math.hypot(w, d) / 2;
        const x = p.x + R.x * s * dist + rrC(-2, 2), z = p.z + R.z * s * dist + rrC(-2, 2);
        let h = clamp(p.y + rrC(70, 210), 110, 600);
        const hMin = pathMinY(x, z, w + 16, d + 16);
        if (hMin !== Infinity && h > hMin - 16) h = hMin - 16;
        if (h < 48) continue;
        const acc = ACCENTS[Math.floor(rndCity() * ACCENTS.length)];
        if (!pushBuilding(x, z, w, d, h, rrC(0, 900), acc, true)) {
          pushBuilding(x, z, w * 0.8, d * 0.8, Math.min(h, clamp(p.y + 50, 90, 400)), rrC(0, 900), acc, true);
        }
      }
    }
  })();
  (function () {
    const G = 92;
    for (let gx = -9; gx <= 9; gx++) {
      for (let gz = -9; gz <= 9; gz++) {
        if (rndCity() > 0.88) continue;
        const cx = gx * G + rrC(-6, 6), cz = gz * G + rrC(-6, 6);
        if (Math.abs(cx) > 840 || Math.abs(cz) > 800) continue;
        const w = rrC(34, 56), d = rrC(34, 56);
        let h = 46 + Math.pow(rndCity(), 1.65) * 255;
        const minY = pathMinY(cx, cz, w + 2 * CLEAR, d + 2 * CLEAR);
        if (minY !== Infinity) { const hmax = minY - 14; if (h > hmax) h = hmax; }
        if (h < 24) continue;
        if (rectOverlap(cx, cz, w, d, 2.5)) continue;
        const acc = ACCENTS[Math.floor(rndCity() * ACCENTS.length)];
        pushBuilding(cx, cz, w, d, h, rrC(0, 900), acc, true);
      }
    }
  })();
  for (let fi = 0; fi < 34; fi++) {
    const fa = rndCity() * Math.PI * 2, fr = rrC(980, 2500);
    pushBuilding(Math.cos(fa) * fr, Math.sin(fa) * fr, rrC(90, 190), rrC(90, 190), rrC(260, 820), rrC(0, 900), ACCENTS[Math.floor(rndCity() * ACCENTS.length)], false);
  }

  const bPos = [], bNrm = [], bFac = [], bDim = [], bSeed = [], bAcc = [];
  function addFace(bl, br, tr, tl, nx, ny, nz, u0, u1, v0, v1, dimW, dimH, seed, acc) {
    function V(p, u, v) {
      bPos.push(p[0], p[1], p[2]); bNrm.push(nx, ny, nz); bFac.push(u, v); bDim.push(dimW, dimH); bSeed.push(seed); bAcc.push(acc[0], acc[1], acc[2]);
    }
    V(bl, u0, v0); V(br, u1, v0); V(tr, u1, v1);
    V(bl, u0, v0); V(tr, u1, v1); V(tl, u0, v1);
  }
  (function () {
    for (let i = 0; i < buildings.length; i++) {
      const b = buildings[i], hw = b.w / 2, hd = b.d / 2, x = b.x, z = b.z, y0 = 0, y1 = b.h, s = b.seed, a = b.acc, w = b.w, d = b.d;
      addFace([x + hw, y0, z + hd], [x + hw, y0, z - hd], [x + hw, y1, z - hd], [x + hw, y1, z + hd], 1, 0, 0, 0, d, 0, y1, d, y1, s, a);
      addFace([x - hw, y0, z - hd], [x - hw, y0, z + hd], [x - hw, y1, z + hd], [x - hw, y1, z - hd], -1, 0, 0, 0, d, 0, y1, d, y1, s, a);
      addFace([x - hw, y0, z + hd], [x + hw, y0, z + hd], [x + hw, y1, z + hd], [x - hw, y1, z + hd], 0, 0, 1, 0, w, 0, y1, w, y1, s, a);
      addFace([x + hw, y0, z - hd], [x - hw, y0, z - hd], [x - hw, y1, z - hd], [x + hw, y1, z - hd], 0, 0, -1, 0, w, 0, y1, w, y1, s, a);
      addFace([x - hw, y1, z + hd], [x + hw, y1, z + hd], [x + hw, y1, z - hd], [x - hw, y1, z - hd], 0, 1, 0, -hw, hw, hd - 1000.0, -hd - 1000.0, w, y1, s, a);
    }
  })();
  const bGeo = new THREE.BufferGeometry();
  bGeo.setAttribute('position', new THREE.Float32BufferAttribute(bPos, 3));
  bGeo.setAttribute('normal', new THREE.Float32BufferAttribute(bNrm, 3));
  bGeo.setAttribute('aFacade', new THREE.Float32BufferAttribute(bFac, 2));
  bGeo.setAttribute('aDim', new THREE.Float32BufferAttribute(bDim, 2));
  bGeo.setAttribute('aSeed', new THREE.Float32BufferAttribute(bSeed, 1));
  bGeo.setAttribute('aAccent', new THREE.Float32BufferAttribute(bAcc, 3));
  bGeo.computeBoundingSphere();

  const SUN = new THREE.Vector3(-0.62, 0.075, 0.78).normalize();
  const FOGC = new THREE.Color(0.20, 0.085, 0.235);
  const FOG_D = 0.00062;

  const bMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uSunDir: { value: SUN }, uFog: { value: FOGC }, uFogDensity: { value: FOG_D } },
    vertexShader: [
      'attribute vec2 aFacade; attribute vec2 aDim; attribute float aSeed; attribute vec3 aAccent;',
      'varying vec3 vWorld; varying vec3 vNormal; varying vec2 vFacade; varying vec2 vDim; varying float vSeed; varying vec3 vAccent;',
      'void main(){',
      '  vec4 wp = modelMatrix * vec4(position, 1.0);',
      '  vWorld = wp.xyz; vNormal = normalize(mat3(modelMatrix) * normal);',
      '  vFacade = aFacade; vDim = aDim; vSeed = aSeed; vAccent = aAccent;',
      '  gl_Position = projectionMatrix * viewMatrix * wp;',
      '}'
    ].join('\n'),
    fragmentShader: [
      'precision highp float;',
      'uniform float uTime; uniform vec3 uSunDir; uniform vec3 uFog; uniform float uFogDensity;',
      'varying vec3 vWorld; varying vec3 vNormal; varying vec2 vFacade; varying vec2 vDim; varying float vSeed; varying vec3 vAccent;',
      'float hash11(float p){ p = fract(p * 0.1031); p *= p + 33.33; p *= p + p; return fract(p); }',
      'float hash21(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }',
      'void main(){',
      '  vec3 N = normalize(vNormal);',
      '  float seed = floor(vSeed * 0.25 + 0.5) * 4.0;',
      '  vec3 base = mix(vec3(0.018,0.026,0.062), vec3(0.045,0.022,0.085), hash11(seed*1.37 + 0.1));',
      '  base = mix(base, vec3(0.012,0.045,0.068), step(0.68, hash11(seed*2.11 + 0.4)));',
      '  vec3 accent = vAccent; vec3 col = base;',
      '  if (vFacade.y > -0.5) {',
      '    float u = vFacade.x; float y = vFacade.y; float Wd = max(vDim.x, 0.001); float Ht = max(vDim.y, 1.0);',
      '    vec2 cs = vec2(5.0, 6.4);',
      '    vec2 g = vec2(u / cs.x, y / cs.y); vec2 id = floor(g); vec2 f = fract(g);',
      '    float lit = step(0.60, hash21(id + seed * 17.0));',
      '    float win = smoothstep(0.18,0.28,f.x) * (1.0 - smoothstep(0.72,0.82,f.x)) * smoothstep(0.30,0.42,f.y) * (1.0 - smoothstep(0.74,0.84,f.y));',
      '    float em = smoothstep(0.0, 1.2, u) * smoothstep(0.0, 1.2, Wd - u);',
      '    float coolMix = step(0.876, hash21(id * 1.91 + seed * 3.1));',
      '    vec3 wcol = mix(vec3(1.0,0.72,0.38), vec3(0.45,0.82,1.0), coolMix);',
      '    wcol = mix(wcol, accent, step(0.985, hash21(id * 2.7 + seed * 5.0)));',
      '    float bright = 0.40 + 0.75 * hash21(id * 0.7 + seed * 5.3);',
      '    vec3 vdw = vWorld - cameraPosition; float distw = length(vdw);',
      '    float ndv = abs(dot(N, vdw / max(distw, 0.001)));',
      '    float pat = smoothstep(0.10, 0.42, ndv) * (1.0 - smoothstep(420.0, 1200.0, distw));',
      '    vec3 patC = wcol * win * lit * bright * 0.9;',
      '    vec3 avgC = vec3(0.070, 0.050, 0.026) * (0.8 + 0.4 * hash11(seed * 3.3));',
      '    col += em * mix(avgC, patC, pat);',
      '    col += vec3(0.02,0.03,0.06) * (0.5 + 0.5 * N.y);',
      '    float stripSel = step(0.58, hash11(seed * 4.3 + 1.7));',
      '    float e = min(u, Wd - u); float strip = exp(-e * e * 1.6);',
      '    col += accent * strip * stripSel * (0.40 + 0.25 * sin(uTime * 1.6 + y * 0.04 + seed)) * (0.2 + 0.8 * pat);',
      '    col += accent * 0.04 * smoothstep(0.94, 1.0, fract(y / (cs.y * 4.0))) * pat;',
      '    float crown = smoothstep(0.80, 0.995, y / Ht);',
      '    col += accent * pow(crown, 4.0) * 0.36 * step(0.45, hash11(seed * 7.7));',
      '    col += vec3(1.0,0.42,0.38) * 0.09 * max(dot(N, uSunDir) + 0.25, 0.0);',
      '  } else {',
      '    vec2 rp = vec2(vFacade.x, vFacade.y + 1000.0) / 7.0;',
      '    vec2 rf = abs(fract(rp) - 0.5);',
      '    float roofLine = smoothstep(0.43, 0.5, max(rf.x, rf.y));',
      '    float roofPulse = 0.65 + 0.35 * sin(uTime * 1.3 + vSeed * 0.7 + rp.x * 0.4 + rp.y * 0.3);',
      '    col = base * 0.62 + accent * 0.035 + accent * roofLine * 0.22 * roofPulse;',
      '  }',
      '  vec3 vd = vWorld - cameraPosition; float dist = length(vd);',
      '  float fog = 1.0 - exp(-dist * uFogDensity);',
      '  fog += 0.30 * exp(-max(vWorld.y, 0.0) * 0.003) * (1.0 - exp(-dist * 0.002));',
      '  fog = clamp(fog, 0.0, 1.0);',
      '  col = mix(col, uFog, fog);',
      '  gl_FragColor = vec4(col, 1.0);',
      '}'
    ].join('\n')
  });
  const cityMesh = new THREE.Mesh(bGeo, bMat); cityMesh.frustumCulled = false; scene.add(cityMesh);

  /* ---------------------------------------------------------------- 6) 하늘 · 지면 */
  const skyUniforms = { uTime: { value: 0 }, uSunDir: { value: SUN } };
  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyUniforms, side: THREE.BackSide, depthWrite: false, depthTest: false,
    vertexShader: ['varying vec3 vDir;', 'void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }'].join('\n'),
    fragmentShader: [
      'precision highp float;',
      'uniform float uTime; uniform vec3 uSunDir; varying vec3 vDir;',
      'void main(){',
      '  vec3 d = normalize(vDir); float h = d.y;',
      '  vec3 top = vec3(0.006,0.010,0.040); vec3 mid = vec3(0.070,0.042,0.195); vec3 hor = vec3(1.0,0.30,0.40); vec3 sunc = vec3(1.0,0.62,0.28);',
      '  vec3 col = mix(hor, mid, smoothstep(-0.02, 0.22, h));',
      '  col = mix(col, top, smoothstep(0.15, 0.70, h));',
      '  float sd = max(dot(d, normalize(uSunDir)), 0.0);',
      '  col += sunc * (pow(sd, 6.0) * 0.30 + pow(sd, 40.0) * 0.55 + pow(sd, 900.0) * 3.5);',
      '  col += vec3(1.0, 0.34, 0.30) * exp(-abs(h) * 18.0) * 0.32;',
      '  vec2 sph = vec2(atan(d.z, d.x), asin(clamp(d.y, -1.0, 1.0)));',
      '  vec2 sc = sph * vec2(90.0, 60.0); vec2 id = floor(sc); vec2 f = fract(sc) - 0.5;',
      '  float rnd = fract(sin(dot(id, vec2(12.9898, 78.233))) * 43758.5453);',
      '  float star = step(0.992, rnd) * (1.0 - smoothstep(0.0, 0.30, length(f))) * smoothstep(0.08, 0.4, h);',
      '  col += vec3(0.8, 0.9, 1.0) * star * (0.55 + 0.45 * sin(uTime * 2.0 + rnd * 60.0));',
      '  col = mix(col, vec3(0.02, 0.014, 0.05), 1.0 - smoothstep(-0.08, 0.0, h));',
      '  gl_FragColor = vec4(col, 1.0);',
      '}'
    ].join('\n')
  });
  const skyMesh = new THREE.Mesh(new THREE.SphereGeometry(4800, 40, 20), skyMat);
  skyMesh.renderOrder = -10; skyMesh.frustumCulled = false; scene.add(skyMesh);

  const groundMat = new THREE.ShaderMaterial({
    uniforms: { uTime: skyUniforms.uTime, uFog: { value: FOGC }, uFogDensity: { value: FOG_D } },
    vertexShader: ['varying vec3 vW;', 'void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vW = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }'].join('\n'),
    fragmentShader: [
      'precision highp float;',
      'uniform float uTime; uniform vec3 uFog; uniform float uFogDensity; varying vec3 vW;',
      'void main(){',
      '  vec2 p = vW.xz;',
      '  float lx = abs(fract(p.x / 92.0 + 0.5) - 0.5) * 92.0;',
      '  float lz = abs(fract(p.y / 92.0 + 0.5) - 0.5) * 92.0;',
      '  float road = exp(-lx * lx * 0.22) + exp(-lz * lz * 0.22);',
      '  vec3 col = vec3(0.010, 0.016, 0.032);',
      '  col += vec3(1.0, 0.55, 0.20) * road * 0.20;',
      '  vec2 q = p / 23.0; vec2 fq = abs(fract(q) - 0.5);',
      '  float minor = smoothstep(0.46, 0.5, max(fq.x, fq.y));',
      '  col += vec3(0.10, 0.55, 0.75) * minor * 0.10;',
      '  float rr2 = length(p);',
      '  col += vec3(0.15, 0.5, 0.8) * 0.05 * exp(-pow(fract(rr2 / 260.0 - uTime * 0.05) - 0.5, 2.0) * 90.0);',
      '  float dist = length(vW - cameraPosition);',
      '  float fog = 1.0 - exp(-dist * uFogDensity * 1.15);',
      '  fog = clamp(fog + 0.25 * exp(-dist * 0.0015), 0.0, 1.0);',
      '  col = mix(col, uFog, fog);',
      '  gl_FragColor = vec4(col, 1.0);',
      '}'
    ].join('\n')
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(7000, 7000, 1, 1), groundMat);
  ground.rotation.x = -Math.PI / 2; ground.position.y = 0; ground.frustumCulled = false; scene.add(ground);

  /* ---------------------------------------------------------------- 7) 옥상 비콘 · 교통 · 홀로그램 */
  const beaconPos = [];
  (function () {
    for (let i = 0; i < buildings.length; i++) { const b = buildings[i]; if (b.h > 130 && b.h < 700 && Math.hypot(b.x, b.z) < 1000) beaconPos.push(b.x, b.h + 1.5, b.z); }
  })();
  const beaconGeo = new THREE.BufferGeometry(); beaconGeo.setAttribute('position', new THREE.Float32BufferAttribute(beaconPos, 3));
  const beacons = new THREE.Points(beaconGeo, new THREE.PointsMaterial({ color: 0xff4d5e, size: 3.2, map: glowTex, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true }));
  beacons.frustumCulled = false; scene.add(beacons);

  const TRAFFIC_N = 170;
  const trafPos = new Float32Array(TRAFFIC_N * 3), trafCol = new Float32Array(TRAFFIC_N * 3), trafData = [];
  (function () {
    const cols = [[0.35, 0.9, 1.0], [1.0, 0.75, 0.35], [1.0, 1.0, 1.0], [1.0, 0.4, 0.55]];
    for (let i = 0; i < TRAFFIC_N; i++) {
      const rad = rrC(170, 1250), a0 = rndCity() * Math.PI * 2, spd = rrC(10, 30) * (rndCity() < 0.5 ? 1 : -1);
      const col = cols[Math.floor(rndCity() * cols.length)];
      trafData.push({ r: rad, a: a0, w: spd / rad, y: rrC(35, 340) });
      trafCol[i * 3] = col[0]; trafCol[i * 3 + 1] = col[1]; trafCol[i * 3 + 2] = col[2];
    }
  })();
  const trafGeo = new THREE.BufferGeometry();
  trafGeo.setAttribute('position', new THREE.BufferAttribute(trafPos, 3));
  trafGeo.setAttribute('color', new THREE.BufferAttribute(trafCol, 3));
  const traffic = new THREE.Points(trafGeo, new THREE.PointsMaterial({ size: 4.2, map: glowTex, vertexColors: true, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true }));
  traffic.frustumCulled = false; scene.add(traffic);

  (function () {
    const specs = [
      ['HYPER', '#e2ff00'], ['SKY RUSH', '#4df3ff'], ['MACH 8', '#ffc857'], ['NEON CITY', '#ff5fa8'],
      ['OVERDRIVE', '#e2ff00'], ['KOONGKOONG', '#4df3ff'], ['SKY RUSH', '#ffc857'], ['HYPER', '#4df3ff'],
      ['초고속 비행', '#e2ff00'], ['WAVE UP', '#ff5fa8'], ['HYPER', '#ffc857'], ['SKY RUSH', '#4df3ff']
    ];
    const us = [0.03, 0.105, 0.185, 0.265, 0.35, 0.425, 0.51, 0.60, 0.685, 0.755, 0.84, 0.925];
    const texCache = {};
    const geo = new THREE.PlaneGeometry(14, 3.5);
    const UP = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < specs.length; i++) {
      const sp = specs[i], key = sp[0] + '|' + sp[1];
      if (!texCache[key]) texCache[key] = makeBillboardTex(sp[0], sp[1]);
      const mat = new THREE.MeshBasicMaterial({ map: texCache[key], transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: true, side: THREE.DoubleSide, opacity: 0.82 });
      const m = new THREE.Mesh(geo, mat);
      const u = us[i], side = (i % 2 === 0) ? 1 : -1;
      const p = curve.getPointAt(u), tg = curve.getTangentAt(u); const hl = Math.hypot(tg.x, tg.z) || 1;
      const th = new THREE.Vector3(tg.x / hl, 0, tg.z / hl);
      const R = new THREE.Vector3(-th.z, 0, th.x);
      m.position.set(p.x + R.x * side * 25.2, p.y + rr(1.5, 8), p.z + R.z * side * 25.2);
      const zAxis = new THREE.Vector3(-side * R.x, 0, -side * R.z);
      const xAxis = new THREE.Vector3().crossVectors(UP, zAxis).normalize();
      m.matrixAutoUpdate = false;
      m.matrix.makeBasis(xAxis, UP, zAxis).setPosition(m.position);
      scene.add(m);
    }
  })();

  /* ---------------------------------------------------------------- 8) 파티클 · 플래시 · 링 풀 */
  const MAXP = 1100;
  const pPosArr = new Float32Array(MAXP * 3), pColArr = new Float32Array(MAXP * 3);
  const parts = [];
  (function () { for (let i = 0; i < MAXP; i++) { parts.push({ life: 0, max: 1, x: 0, y: -9999, z: 0, vx: 0, vy: 0, vz: 0, r: 1, g: 1, b: 1 }); pPosArr[i * 3 + 1] = -9999; } })();
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPosArr, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(pColArr, 3));
  const pPts = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: 2.4, vertexColors: true, map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true }));
  pPts.frustumCulled = false; pPts.renderOrder = 40; scene.add(pPts);
  let pNext = 0;
  function spawnParticles(pos, count, speed, spread) {
    for (let k = 0; k < count; k++) {
      const p = parts[pNext]; pNext = (pNext + 1) % MAXP;
      const th = Math.random() * TAU, ph = Math.acos(2 * Math.random() - 1);
      const dx = Math.sin(ph) * Math.cos(th), dy = Math.cos(ph), dz = Math.sin(ph) * Math.sin(th);
      const sp = speed * (0.22 + 0.78 * Math.random());
      p.x = pos.x + dx * spread * Math.random() * 0.35; p.y = pos.y + dy * spread * Math.random() * 0.35; p.z = pos.z + dz * spread * Math.random() * 0.35;
      p.vx = dx * sp; p.vy = dy * sp + speed * 0.08; p.vz = dz * sp;
      p.max = 0.45 + Math.random() * 0.8; p.life = p.max;
      const pick = Math.random();
      if (pick < 0.42) { p.r = 1.0; p.g = 0.76; p.b = 0.30; }
      else if (pick < 0.62) { p.r = 1.0; p.g = 0.38; p.b = 0.30; }
      else if (pick < 0.82) { p.r = 0.40; p.g = 0.90; p.b = 1.0; }
      else if (pick < 0.93) { p.r = 0.86; p.g = 1.0; p.b = 0.20; }
      else { p.r = 1.0; p.g = 1.0; p.b = 1.0; }
    }
  }
  function updateParticles(dtSim) {
    const drag = Math.exp(-dtSim * 1.4);
    for (let i = 0; i < MAXP; i++) {
      const p = parts[i]; const i3 = i * 3;
      if (p.life > 0) {
        p.life -= dtSim;
        if (p.life <= 0) { pPosArr[i3 + 1] = -9999; pColArr[i3] = 0; pColArr[i3 + 1] = 0; pColArr[i3 + 2] = 0; continue; }
        p.vx *= drag; p.vz *= drag; p.vy = p.vy * drag - 6 * dtSim;
        p.x += p.vx * dtSim; p.y += p.vy * dtSim; p.z += p.vz * dtSim;
        let k = p.life / p.max; k = k * k * 1.35;
        pPosArr[i3] = p.x; pPosArr[i3 + 1] = p.y; pPosArr[i3 + 2] = p.z;
        pColArr[i3] = p.r * k; pColArr[i3 + 1] = p.g * k; pColArr[i3 + 2] = p.b * k;
      }
    }
    pGeo.attributes.position.needsUpdate = true; pGeo.attributes.color.needsUpdate = true;
  }
  const flashes = [], rings = [];
  (function () {
    for (let i = 0; i < 12; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: true }));
      sp.visible = false; sp.renderOrder = 45; scene.add(sp); flashes.push({ s: sp, life: 0, max: 1, s0: 1, s1: 2, op: 1 });
    }
    for (let i = 0; i < 8; i++) {
      const r = new THREE.Sprite(new THREE.SpriteMaterial({ map: ringTex, color: 0xffffff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: true }));
      r.visible = false; r.renderOrder = 46; scene.add(r); rings.push({ s: r, life: 0, max: 1, s0: 1, s1: 2, op: 1 });
    }
  })();
  function spawnFlash(x, y, z, color, s0, s1, life, op) {
    let f = null; for (let i = 0; i < flashes.length; i++) { if (flashes[i].life <= 0) { f = flashes[i]; break; } }
    if (!f) f = flashes[0];
    f.life = life; f.max = life; f.s0 = s0; f.s1 = s1; f.op = op;
    f.s.position.set(x, y, z); f.s.material.color.setHex(color); f.s.material.opacity = op; f.s.scale.set(s0, s0, 1); f.s.visible = true;
  }
  function spawnRing(x, y, z, color, s0, s1, life, op) {
    let r = null; for (let i = 0; i < rings.length; i++) { if (rings[i].life <= 0) { r = rings[i]; break; } }
    if (!r) r = rings[0];
    r.life = life; r.max = life; r.s0 = s0; r.s1 = s1; r.op = op;
    r.s.position.set(x, y, z); r.s.material.color.setHex(color); r.s.material.opacity = op; r.s.scale.set(s0, s0, 1); r.s.visible = true;
  }
  function updateSprites(dtReal) {
    for (let i = 0; i < flashes.length; i++) {
      const f = flashes[i]; if (f.life <= 0) continue;
      f.life -= dtReal; if (f.life <= 0) { f.s.visible = false; continue; }
      const k = f.life / f.max; const q = 1 - k; const e = 1 - (1 - q) * (1 - q);
      const sc = f.s0 + (f.s1 - f.s0) * e; f.s.scale.set(sc, sc, 1); f.s.material.opacity = f.op * Math.pow(k, 0.7);
    }
    for (let i = 0; i < rings.length; i++) {
      const r = rings[i]; if (r.life <= 0) continue;
      r.life -= dtReal; if (r.life <= 0) { r.s.visible = false; continue; }
      const k = r.life / r.max; const q = 1 - k; const e = 1 - (1 - q) * (1 - q);
      const sc2 = r.s0 + (r.s1 - r.s0) * e; r.s.scale.set(sc2, sc2, 1); r.s.material.opacity = r.op * k * k;
    }
  }
  function explodeAt(pos, scale, color) {
    spawnParticles(pos, Math.round(84 * scale), 46 * scale, 80 * scale);
    spawnFlash(pos.x, pos.y, pos.z, color || 0xffd28a, 4 * scale, 30 * scale, 0.30, 1.0);
    spawnRing(pos.x, pos.y, pos.z, color || 0xffb060, 3 * scale, 52 * scale, 0.5, 0.9);
  }

  /* ---------------------------------------------------------------- 9) 리펄서 빔 풀 */
  const beamCoreGeo = new THREE.CylinderGeometry(0.055, 0.03, 1, 6, 1, true); beamCoreGeo.translate(0, 0.5, 0);
  const beamOuterGeo = new THREE.CylinderGeometry(0.30, 0.17, 1, 8, 1, true); beamOuterGeo.translate(0, 0.5, 0);
  const beams = [];
  (function () {
    for (let i = 0; i < 6; i++) {
      const g = new THREE.Group();
      const core = new THREE.Mesh(beamCoreGeo, new THREE.MeshBasicMaterial({ color: 0xd8fbff, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false }));
      const outer = new THREE.Mesh(beamOuterGeo, new THREE.MeshBasicMaterial({ color: 0x3fd8ff, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false }));
      core.renderOrder = 61; outer.renderOrder = 60; core.frustumCulled = false; outer.frustumCulled = false;
      g.add(outer); g.add(core); g.visible = false; scene.add(g);
      beams.push({ g: g, core: core, outer: outer, life: 0, max: 0.14, len: 1 });
    }
  })();
  const _aimV = new THREE.Vector3();
  function spawnBeam(ox, oy, oz, aim, color) {
    let b = null; for (let i = 0; i < beams.length; i++) { if (beams[i].life <= 0) { b = beams[i]; break; } }
    if (!b) b = beams[0];
    const dx = aim.x - ox, dy = aim.y - oy, dz = aim.z - oz; const len = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
    b.g.position.set(ox, oy, oz);
    const dir = _aimV.set(dx / len, dy / len, dz / len);
    b.g.quaternion.setFromUnitVectors(UP_V, dir);
    b.len = len; b.life = b.max = 0.14; b.g.visible = true; b.g.scale.set(1, len, 1);
    b.core.material.color.setHex(color || 0xd8fbff);
    b.core.material.opacity = 0.95; b.outer.material.opacity = 0.32; b.core.scale.set(1, 1, 1);
  }
  function updateBeams(dtReal) {
    for (let i = 0; i < beams.length; i++) {
      const b = beams[i]; if (b.life <= 0) continue;
      b.life -= dtReal; if (b.life <= 0) { b.g.visible = false; continue; }
      const k = b.life / b.max;
      b.core.material.opacity = 0.95 * k; b.outer.material.opacity = 0.32 * k;
      b.outer.scale.set(1 + (1 - k) * 0.6, 1, 1 + (1 - k) * 0.6);
    }
  }
  const UP_V = new THREE.Vector3(0, 1, 0);

  /* ---------------------------------------------------------------- 10) 카메라 공간 스피드 라인 */
  const SL = 120;
  const slData = [], slArr = new Float32Array(SL * 6);
  (function () { for (let i = 0; i < SL; i++) slData.push({ a: Math.random() * TAU, r: rr(2.2, 24), z: -rr(4, 95) }); })();
  const slGeo = new THREE.BufferGeometry(); slGeo.setAttribute('position', new THREE.BufferAttribute(slArr, 3));
  const slMat = new THREE.LineBasicMaterial({ color: 0xa6e8ff, transparent: true, opacity: 0.0, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false });
  const slLines = new THREE.LineSegments(slGeo, slMat); slLines.frustumCulled = false; slLines.renderOrder = 100; camera.add(slLines);
  function updateSpeedLines(dtSim, sk) {
    const v = 70 + sk * 220 + odK * 420;
    const len = 1.0 + sk * 2.4 + odK * 6.5;
    for (let i = 0; i < SL; i++) {
      const d = slData[i];
      d.z += v * dtSim;
      if (d.z > -0.8) { d.z = -rr(55, 100); d.a = Math.random() * TAU; d.r = rr(2.2, 24); }
      const x = Math.cos(d.a) * d.r, y = Math.sin(d.a) * d.r;
      const i6 = i * 6;
      slArr[i6] = x; slArr[i6 + 1] = y; slArr[i6 + 2] = d.z;
      slArr[i6 + 3] = x; slArr[i6 + 4] = y; slArr[i6 + 5] = d.z - len;
    }
    slGeo.attributes.position.needsUpdate = true;
    slMat.opacity = clamp(0.03 + sk * 0.20 + odK * 0.42, 0, 0.66);
  }

  /* ---------------------------------------------------------------- 11) 포스트프로세싱 (커스텀 블룸) */
  let usePost = true;
  let rtScene = null, rtA = null, rtB = null, BW = 8, BH = 8;
  const fsScene = new THREE.Scene(), fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), null);
  fsQuad.frustumCulled = false; fsScene.add(fsQuad);
  const passVS = ['varying vec2 vUv;', 'void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }'].join('\n');
  const brightMat = new THREE.ShaderMaterial({
    uniforms: { tScene: { value: null }, uThresh: { value: 0.56 } },
    vertexShader: passVS, depthTest: false, depthWrite: false,
    fragmentShader: ['precision highp float;', 'uniform sampler2D tScene; uniform float uThresh; varying vec2 vUv;',
      'void main(){ vec3 c = texture2D(tScene, vUv).rgb; float l = dot(c, vec3(0.299, 0.587, 0.114)); float k = smoothstep(uThresh, uThresh + 0.30, l); gl_FragColor = vec4(c * k, 1.0); }'].join('\n')
  });
  const blurMat = new THREE.ShaderMaterial({
    uniforms: { tMap: { value: null }, uDir: { value: new THREE.Vector2(0, 0) } },
    vertexShader: passVS, depthTest: false, depthWrite: false,
    fragmentShader: ['precision highp float;', 'uniform sampler2D tMap; uniform vec2 uDir; varying vec2 vUv;',
      'void main(){ vec3 s = texture2D(tMap, vUv).rgb * 0.2270;',
      ' s += (texture2D(tMap, vUv + uDir * 1.3846).rgb + texture2D(tMap, vUv - uDir * 1.3846).rgb) * 0.3162;',
      ' s += (texture2D(tMap, vUv + uDir * 3.2308).rgb + texture2D(tMap, vUv - uDir * 3.2308).rgb) * 0.0703;',
      ' gl_FragColor = vec4(s, 1.0); }'].join('\n')
  });
  const compMat = new THREE.ShaderMaterial({
    uniforms: { tScene: { value: null }, tBloom: { value: null }, uTime: { value: 0 }, uBoost: { value: 0 }, uSlow: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) }, uBloomStr: { value: 0.95 } },
    vertexShader: passVS, depthTest: false, depthWrite: false,
    fragmentShader: ['precision highp float;',
      'uniform sampler2D tScene; uniform sampler2D tBloom; uniform float uTime; uniform float uBoost; uniform float uSlow; uniform vec2 uRes; uniform float uBloomStr;',
      'varying vec2 vUv;',
      'float h21(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }',
      'vec3 lumaW = vec3(0.299, 0.587, 0.114);',
      'vec3 fxaa(vec2 uv){',
      '  vec2 tx = 1.0 / uRes;',
      '  vec3 rgbM = texture2D(tScene, uv).rgb;',
      '  vec3 rgbNW = texture2D(tScene, uv + vec2(-1.0, -1.0) * tx).rgb;',
      '  vec3 rgbNE = texture2D(tScene, uv + vec2( 1.0, -1.0) * tx).rgb;',
      '  vec3 rgbSW = texture2D(tScene, uv + vec2(-1.0,  1.0) * tx).rgb;',
      '  vec3 rgbSE = texture2D(tScene, uv + vec2( 1.0,  1.0) * tx).rgb;',
      '  float lM = dot(rgbM, lumaW), lNW = dot(rgbNW, lumaW), lNE = dot(rgbNE, lumaW), lSW = dot(rgbSW, lumaW), lSE = dot(rgbSE, lumaW);',
      '  float lMin = min(lM, min(min(lNW, lNE), min(lSW, lSE)));',
      '  float lMax = max(lM, max(max(lNW, lNE), max(lSW, lSE)));',
      '  vec2 dir = vec2(-((lNW + lNE) - (lSW + lSE)), ((lNW + lSW) - (lNE + lSE)));',
      '  float dirReduce = max((lNW + lNE + lSW + lSE) * 0.03125, 0.0078125);',
      '  float rcpDirMin = 1.0 / (min(abs(dir.x), abs(dir.y)) + dirReduce);',
      '  dir = clamp(dir * rcpDirMin, vec2(-8.0), vec2(8.0)) * tx;',
      '  vec3 rgbA = 0.5 * (texture2D(tScene, uv + dir * (1.0 / 3.0 - 0.5)).rgb + texture2D(tScene, uv + dir * (2.0 / 3.0 - 0.5)).rgb);',
      '  vec3 rgbB = rgbA * 0.5 + 0.25 * (texture2D(tScene, uv + dir * -0.5).rgb + texture2D(tScene, uv + dir * 0.5).rgb);',
      '  float lB = dot(rgbB, lumaW);',
      '  return (lB < lMin || lB > lMax) ? rgbA : rgbB;',
      '}',
      'void main(){',
      '  vec2 uv = vUv; vec2 dir = uv - 0.5; float aspf = min(max(uRes.x / uRes.y, 0.46), 2.2);',
      '  vec3 base = fxaa(uv);',
      '  float chr = uBoost * 0.0024 + uSlow * 0.0007;',
      '  if (chr > 0.0002) {',
      '    vec3 ca = vec3(texture2D(tScene, uv + dir * chr).r, base.g, texture2D(tScene, uv - dir * chr).b);',
      '    base = mix(base, ca, clamp(chr * 260.0, 0.0, 0.75));',
      '  }',
      '  vec3 bl = texture2D(tBloom, uv).rgb;',
      '  vec3 col = base + bl * uBloomStr;',
      '  float lum = dot(col, lumaW);',
      '  col = mix(col, vec3(lum) * vec3(0.80, 0.95, 1.18), uSlow * 0.38);',
      '  float d = length(dir * vec2(1.0 / aspf, 1.0));',
      '  float vig = 1.0 - smoothstep(0.28, 0.82, d);',
      '  col *= mix(0.55, 1.0, vig);',
      '  col += (h21(uv * uRes + fract(uTime) * 13.7) - 0.5) * 0.006;',
      '  gl_FragColor = vec4(max(col, 0.0), 1.0);',
      '}'].join('\n')
  });
  function buildPostTargets() {
    const size = renderer.getDrawingBufferSize(new THREE.Vector2());
    const sw = Math.max(2, Math.floor(size.x)), sh = Math.max(2, Math.floor(size.y));
    try {
      const opts = { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat };
      if (!rtScene) rtScene = new THREE.WebGLRenderTarget(sw, sh, opts);
      else rtScene.setSize(sw, sh);
      rtScene.texture.generateMipmaps = false;
      BW = Math.max(8, Math.floor(sw / 4)); BH = Math.max(8, Math.floor(sh / 4));
      if (rtA) rtA.dispose(); if (rtB) rtB.dispose();
      rtA = new THREE.WebGLRenderTarget(BW, BH, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat, depthBuffer: false });
      rtB = new THREE.WebGLRenderTarget(BW, BH, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat, depthBuffer: false });
      rtA.texture.generateMipmaps = false; rtB.texture.generateMipmaps = false;
      usePost = true;
    } catch (e) { usePost = false; }
  }
  function renderFrame() {
    if (!usePost || !rtScene) { renderer.setRenderTarget(null); renderer.render(scene, camera); return; }
    renderer.setRenderTarget(rtScene); renderer.render(scene, camera);
    fsQuad.material = brightMat; brightMat.uniforms.tScene.value = rtScene.texture;
    renderer.setRenderTarget(rtA); renderer.render(fsScene, fsCam);
    const src = rtA, dst = rtB;
    for (let k = 0; k < 2; k++) {
      fsQuad.material = blurMat;
      blurMat.uniforms.tMap.value = src.texture; blurMat.uniforms.uDir.value.set(1 / BW, 0);
      renderer.setRenderTarget(dst); renderer.render(fsScene, fsCam);
      blurMat.uniforms.tMap.value = dst.texture; blurMat.uniforms.uDir.value.set(0, 1 / BH);
      renderer.setRenderTarget(src); renderer.render(fsScene, fsCam);
    }
    fsQuad.material = compMat;
    compMat.uniforms.tScene.value = rtScene.texture; compMat.uniforms.tBloom.value = rtA.texture;
    compMat.uniforms.uRes.value.set(renderer.domElement.width, renderer.domElement.height);
    compMat.uniforms.uBoost.value = Math.min(1, Math.round((odK + speedK * 0.16) * 100) / 100);
    compMat.uniforms.uTime.value = simT;
    renderer.setRenderTarget(null); renderer.render(fsScene, fsCam);
  }

  /* ---------------------------------------------------------------- 12) Web Audio 신스 */
  let audioOn = lsGet(SOUND_KEY) !== 'off';
  const SFX = (function () {
    let ctx = null, master = null, comp = null, thr = null, noiseBuf = null, on = audioOn;
    function ensure() {
      if (ctx) { if (ctx.state === 'suspended' && on) { try { ctx.resume(); } catch (e) { } } return; }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try { ctx = new AC(); } catch (e) { ctx = null; return; }
      master = ctx.createGain(); master.gain.value = on ? 0.5 : 0.0;
      comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -16; comp.knee.value = 18; comp.ratio.value = 5; comp.attack.value = 0.004; comp.release.value = 0.22;
      master.connect(comp); comp.connect(ctx.destination);
      const len = Math.floor(ctx.sampleRate * 2);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 240; bp.Q.value = 0.7;
      const ng = ctx.createGain(); ng.gain.value = 0.0;
      src.connect(bp); bp.connect(ng); ng.connect(master); src.start();
      const o1 = ctx.createOscillator(); o1.type = 'sawtooth'; o1.frequency.value = 46;
      const o2 = ctx.createOscillator(); o2.type = 'sawtooth'; o2.frequency.value = 69;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 200; lp.Q.value = 2.5;
      const og = ctx.createGain(); og.gain.value = 0.0;
      o1.connect(lp); o2.connect(lp); lp.connect(og); og.connect(master); o1.start(); o2.start();
      const o3 = ctx.createOscillator(); o3.type = 'sine'; o3.frequency.value = 480;
      const wg = ctx.createGain(); wg.gain.value = 0.0;
      o3.connect(wg); wg.connect(master); o3.start();
      thr = { bp: bp, ng: ng, lp: lp, og: og, o1: o1, o2: o2, o3: o3, wg: wg };
      if (ctx.state === 'suspended' && on) { try { ctx.resume(); } catch (e) { } }
    }
    function setThrust(level, boost) {
      if (!ctx || !thr || !on) return;
      const t = ctx.currentTime;
      thr.bp.frequency.setTargetAtTime(170 + level * 300 + boost * 420, t, 0.1);
      thr.ng.gain.setTargetAtTime(0.045 + level * 0.10 + boost * 0.20, t, 0.12);
      thr.lp.frequency.setTargetAtTime(160 + boost * 950 + level * 200, t, 0.15);
      thr.og.gain.setTargetAtTime(0.040 + level * 0.045 + boost * 0.045, t, 0.15);
      thr.o1.frequency.setTargetAtTime(42 + boost * 30 + level * 10, t, 0.2);
      thr.o2.frequency.setTargetAtTime(63 + boost * 45 + level * 15, t, 0.2);
      thr.o3.frequency.setTargetAtTime(420 + boost * 760, t, 0.12);
      thr.wg.gain.setTargetAtTime(boost * 0.03, t, 0.15);
    }
    function noiseHit(t0, dur, f0, f1, q, gain, type) {
      const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
      const f = ctx.createBiquadFilter(); f.type = type || 'lowpass'; f.Q.value = q || 0.8;
      f.frequency.setValueAtTime(f0, t0); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      s.connect(f); f.connect(g); g.connect(master); s.start(t0); s.stop(t0 + dur + 0.05);
    }
    function tone(t0, type, f0, f1, dur, gain) {
      const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t0);
      o.frequency.exponentialRampToValueAtTime(Math.max(10, f1), t0 + dur);
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(gain, t0 + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.05);
    }
    function boom() {
      if (!ctx || !on) return; const t = ctx.currentTime;
      tone(t, 'sine', 150, 28, 0.95, 0.95);
      noiseHit(t, 0.8, 6500, 90, 0.6, 0.8, 'lowpass');
      noiseHit(t + 0.01, 0.25, 2400, 700, 1.4, 0.35, 'bandpass');
    }
    function repulsor() {
      if (!ctx || !on) return; const t = ctx.currentTime, det = 1 + (Math.random() - 0.5) * 0.12;
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(2500 * det, t); o.frequency.exponentialRampToValueAtTime(170, t + 0.16);
      const o2 = ctx.createOscillator(); o2.type = 'square'; o2.frequency.setValueAtTime(1250 * det, t); o2.frequency.exponentialRampToValueAtTime(95, t + 0.12);
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.1; bp.frequency.setValueAtTime(2300, t); bp.frequency.exponentialRampToValueAtTime(480, t + 0.15);
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.40, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
      o.connect(bp); o2.connect(bp); bp.connect(g); g.connect(master); o.start(t); o2.start(t); o.stop(t + 0.26); o2.stop(t + 0.26);
      noiseHit(t, 0.08, 5200, 1400, 1.2, 0.20, 'bandpass');
    }
    function explode() {
      if (!ctx || !on) return; const t = ctx.currentTime;
      noiseHit(t, 0.75, 3200, 70, 0.7, 0.75, 'lowpass');
      tone(t, 'sine', 95, 30, 0.55, 0.6);
      noiseHit(t + 0.03, 0.25, 1200, 300, 1.5, 0.25, 'bandpass');
    }
    function whoosh() {
      if (!ctx || !on) return; const t = ctx.currentTime;
      noiseHit(t, 0.55, 380, 2600, 1.6, 0.33, 'bandpass');
    }
    function beep(freq, dur, vol) {
      if (!ctx || !on) return; const t = ctx.currentTime;
      const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = freq || 1200;
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.05, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.06));
      o.connect(g); g.connect(master); o.start(t); o.stop(t + (dur || 0.06) + 0.03);
    }
    function near() {
      if (!ctx || !on) return; const t = ctx.currentTime;
      noiseHit(t, 0.34, 600, 3600, 1.8, 0.30, 'bandpass');
      tone(t, 'triangle', 1100, 2200, 0.10, 0.07);
      tone(t + 0.06, 'triangle', 1700, 3300, 0.14, 0.06);
    }
    function core(n) { if (!ctx || !on) return; beep(620 + (n % 10) * 70, 0.05, 0.045); }
    function gate(gold) {
      if (!ctx || !on) return; const t = ctx.currentTime;
      tone(t, 'triangle', gold ? 880 : 700, gold ? 1760 : 1100, 0.14, 0.07);
      if (gold) { tone(t + 0.07, 'triangle', 1320, 2640, 0.20, 0.07); noiseHit(t, 0.3, 2500, 600, 1.3, 0.18, 'bandpass'); }
    }
    function overdrive() {
      if (!ctx || !on) return; const t = ctx.currentTime;
      tone(t, 'sawtooth', 110, 880, 0.55, 0.22);
      tone(t, 'sine', 60, 180, 0.7, 0.5);
      noiseHit(t, 0.7, 400, 5000, 1.2, 0.4, 'bandpass');
    }
    function odEnd() { if (!ctx || !on) return; const t = ctx.currentTime; tone(t, 'triangle', 900, 300, 0.25, 0.07); }
    function rankUp() { if (!ctx || !on) return; const t = ctx.currentTime; [660, 880, 1320].forEach((f, i) => tone(t + i * 0.07, 'triangle', f, f * 1.5, 0.14, 0.07)); }
    function wall() { if (!ctx || !on) return; const t = ctx.currentTime; noiseHit(t, 0.22, 1800, 300, 1.2, 0.40, 'bandpass'); tone(t, 'square', 110, 60, 0.18, 0.18); }
    function setOn(v) {
      on = !!v; if (v) ensure();
      if (master && ctx) master.gain.setTargetAtTime(on ? 0.5 : 0.0, ctx.currentTime, 0.04);
    }
    return { ensure: ensure, setThrust: setThrust, boom: boom, repulsor: repulsor, explode: explode, whoosh: whoosh, beep: beep, near: near, core: core, gate: gate, overdrive: overdrive, odEnd: odEnd, rankUp: rankUp, wall: wall, setOn: setOn, get state() { return ctx ? ctx.state : 'none'; }, get on() { return on; } };
  })();

  /* ---------------------------------------------------------------- 13) 게임 상태 */
  let state = 'idle';                 // 'idle' | 'play' | 'over'
  let best = parseInt(lsGet(BEST_KEY) || '0', 10) || 0;

  let distTotal = 0, prevDist = 0, simT = 0, fxT = 0;
  let frames = 0, fpsEMA = 60;
  let speedNow = 68, speedK = 0;
  let ppx = 0, ppy = 0, pvx = 0, pvy = 0, ptx = 0, pty = 0;
  let roll = 0, rollV = 0, rollT = 0;
  let shake = 0, flash = 0, flashCol = [172, 236, 255];
  let score = 0, chain = 0, chainT = 0, mult = 1, maxMult = 1;
  let shield = SHIELD_MAX, invuln = 0, cores = 0, kills = 0, nearCount = 0, shots = 0;
  let gauge = 0, od = false, odT = 0, odK = 0;
  let wave = 1, rankIdx = 0, runTime = 0;
  let lastShot = 0, palmSide = 1;
  let overAt = 0, overShown = false;
  let baseFov = 65;
  let aimTarget = null;

  const AHEAD = Math.min(1250, L * 0.38);
  let genDist = 60;

  /* ---------------------------------------------------------------- 14) 오브젝트 풀 · 빌더 */
  const obstacles = [];   // 교차 판정이 있는 장애물/코어
  const canyons = [];     // 빌딩 협곡 구간
  let targets = [];       // 리펄서 빔으로 격파 가능한 표적(드론·리액터)

  const _negT = new THREE.Vector3();
  const _basisM = new THREE.Matrix4();
  function orient(grp, r, u, t) {
    _negT.copy(t).negate();
    _basisM.makeBasis(r, u, _negT);
    grp.quaternion.setFromRotationMatrix(_basisM);
  }

  // 공용 지오메트리/재질
  const droneGeo = new THREE.OctahedronGeometry(1.5, 0);
  const dRingGeo = new THREE.TorusGeometry(2.5, 0.22, 6, 26);
  const droneMat = new THREE.MeshBasicMaterial({ color: 0xff8a4c });
  const droneRingMat = new THREE.MeshBasicMaterial({ color: 0xffc14d, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
  const droneGlowMat = new THREE.SpriteMaterial({ map: glowTex, color: 0xff6a3a, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false });
  const hubGeo = new THREE.IcosahedronGeometry(1, 1);
  const hubMat = new THREE.MeshBasicMaterial({ color: 0xff5f7a });
  const bladeGeo = new THREE.BoxGeometry(1, 1, 1); bladeGeo.translate(0.5, 0, 0);
  const bladeMat = new THREE.MeshBasicMaterial({ color: 0xff3b6e, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
  const bladeGlowGeo = new THREE.BoxGeometry(1, 1, 1); bladeGlowGeo.translate(0.5, 0, 0);
  const bladeGlowMat = new THREE.MeshBasicMaterial({ color: 0xff86a8, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false });
  const nodeGeo = new THREE.SphereGeometry(0.42, 8, 6);
  const reactorGeo = new THREE.IcosahedronGeometry(1, 2);
  const reactorRingGeo = new THREE.TorusGeometry(1.48, 0.06, 6, 40);
  const reactorGlowMat = new THREE.SpriteMaterial({ map: glowTex, color: 0x3fd8ff, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false });
  const coreGeo = new THREE.OctahedronGeometry(0.62, 0);
  const coreMat = new THREE.MeshBasicMaterial({ color: 0xc8ff3a });
  const coreGlowMat = new THREE.SpriteMaterial({ map: glowTex, color: 0xa8ff40, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false });
  const boxUnit = new THREE.BoxGeometry(1, 1, 1);

  // 빌딩 협곡(홀로그램 격자 터널) — 하나의 InstancedMesh로 그린다
  const canyonMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uCol: { value: new THREE.Color(0.30, 0.92, 1.0) } },
    vertexShader: [
      'varying vec2 vUv;',
      'void main(){',
      '  vUv = uv;',
      '  vec4 mv = modelViewMatrix * instanceMatrix * vec4(position, 1.0);',
      '  gl_Position = projectionMatrix * mv;',
      '}'
    ].join('\n'),
    fragmentShader: [
      'precision highp float;',
      'uniform float uTime; uniform vec3 uCol; varying vec2 vUv;',
      'void main(){',
      '  vec2 g = vUv * vec2(7.0, 26.0);',
      '  vec2 f = abs(fract(g) - 0.5);',
      '  float line = smoothstep(0.40, 0.5, max(f.x, f.y));',
      '  float flow = 0.55 + 0.45 * sin(vUv.y * 30.0 - uTime * 5.0);',
      '  vec3 col = vec3(0.012, 0.022, 0.055) + uCol * (line * 0.50 * flow + 0.05);',
      '  gl_FragColor = vec4(col, 1.0);',
      '}'
    ].join('\n')
  });

  function cloneFrame() { return { p: _sp.clone(), t: _st.clone(), r: _sr.clone(), u: _su.clone() }; }

  function addRing(d, gold, wv) {
    sampleAt(d);
    const F = cloneFrame();
    const rin = gold ? rr(2.9, 4.1) : clamp(rr(6.2, 7.0) - 0.55 * (wv - 1), 2.6, 7.0);
    const maxOff = Math.max(0.2, PMAX - rin + 0.6);
    const a = Math.random() * TAU, mag = Math.sqrt(Math.random()) * maxOff;
    const cx = Math.cos(a) * mag, cy = Math.sin(a) * mag;
    const col = gold ? 0xffc24b : (Math.random() < 0.5 ? 0x3fe6ff : 0xff4fd8);
    const grp = new THREE.Group();
    grp.position.copy(F.p).addScaledVector(F.r, cx).addScaledVector(F.u, cy);
    orient(grp, F.r, F.u, F.t);
    const geos = [], mats = [];
    const gCurtain = new THREE.RingGeometry(rin, 13.8, 72, 1); geos.push(gCurtain);
    const gBand = new THREE.RingGeometry(rin, rin + 1.5, 72, 1); geos.push(gBand);
    const gRim = new THREE.TorusGeometry(rin, 0.30, 8, 80); geos.push(gRim);
    const gArc = new THREE.TorusGeometry(rin + 0.95, 0.10, 5, 26, Math.PI * 0.40); geos.push(gArc);
    const matC = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: gold ? 0.14 : 0.10, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }); mats.push(matC);
    const matB = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.40, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false }); mats.push(matB);
    const matR = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }); mats.push(matR);
    const curtain = new THREE.Mesh(gCurtain, matC); const band = new THREE.Mesh(gBand, matB); const rim = new THREE.Mesh(gRim, matR);
    curtain.renderOrder = 2; band.renderOrder = 3; rim.renderOrder = 4;
    const spin = new THREE.Group();
    for (let k = 0; k < 2; k++) { const arc = new THREE.Mesh(gArc, matR); arc.rotation.z = k * Math.PI; arc.renderOrder = 4; spin.add(arc); }
    for (let k = 0; k < 4; k++) { const an = k * Math.PI / 2 + 0.4; const nd = new THREE.Mesh(nodeGeo, matR); nd.position.set(Math.cos(an) * rin, Math.sin(an) * rin, 0); spin.add(nd); }
    grp.add(curtain); grp.add(band); grp.add(rim); grp.add(spin);
    scene.add(grp);
    const o = { type: 'ring', d: d, gold: gold, rin: rin, cx: cx, cy: cy, group: grp, geos: geos, mats: mats, spin: spin, dead: false, F: F, world: grp.position.clone() };
    obstacles.push(o);
    return o;
  }

  function addBlade(d, wv) {
    sampleAt(d);
    const F = cloneFrame();
    const n = wv >= 6 ? 3 : 2;
    const w = (1.05 + 0.085 * (wv - 2)) * (Math.random() < 0.5 ? 1 : -1);
    const hoff = wv >= 4 ? rr(0, 1.2) : 0; const ha = Math.random() * TAU;
    const cx = Math.cos(ha) * hoff, cy = Math.sin(ha) * hoff;
    const hubR = 1.55, bh = 0.24, len = 16;
    const grp = new THREE.Group();
    grp.position.copy(F.p).addScaledVector(F.r, cx).addScaledVector(F.u, cy);
    orient(grp, F.r, F.u, F.t);
    const hub = new THREE.Mesh(hubGeo, hubMat); hub.scale.setScalar(hubR); hub.renderOrder = 4;
    const hubRing = new THREE.Mesh(reactorRingGeo, new THREE.MeshBasicMaterial({ color: 0xff86a8, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }));
    hubRing.scale.setScalar(hubR / 1.48 * 1.05); hubRing.renderOrder = 4;
    const bladeGroup = new THREE.Group();
    for (let k = 0; k < n; k++) {
      const m = new THREE.Mesh(bladeGeo, bladeMat); m.scale.set(len - hubR * 0.4, bh * 2, 0.5); m.position.x = hubR * 0.4; m.rotation.z = k * TAU / n; m.renderOrder = 4;
      bladeGroup.add(m);
    }
    grp.add(hub); grp.add(hubRing); grp.add(bladeGroup);
    scene.add(grp);
    const o = { type: 'blade', d: d, cx: cx, cy: cy, n: n, w: w, a0: Math.random() * TAU, hubR: hubR, bh: bh, len: len, group: grp, bladeGroup: bladeGroup, hubRing: hubRing, geos: [], mats: [hubRing.material], dead: false, F: F, world: grp.position.clone() };
    obstacles.push(o);
    return o;
  }

  function addDrones(d, wv) {
    sampleAt(d);
    const F = cloneFrame();
    const nT = clamp(2 + Math.floor((wv - 1) / 2), 2, 5) + (Math.random() < 0.35 ? 1 : 0);
    const sa = Math.random() * TAU, sm = Math.sqrt(Math.random()) * (PMAX - 3.0);
    const sx = Math.cos(sa) * sm, sy = Math.sin(sa) * sm;
    const pts = []; let guard = 0;
    while (pts.length < nT && guard++ < 240) {
      const a = Math.random() * TAU, m = Math.sqrt(Math.random()) * (PMAX + 0.4);
      const x = Math.cos(a) * m, y = Math.sin(a) * m;
      if (Math.hypot(x - sx, y - sy) < 3.5) continue;
      let ok = true; for (let q = 0; q < pts.length; q++) if (Math.hypot(x - pts[q].x, y - pts[q].y) < 3.0) { ok = false; break; }
      if (!ok) continue;
      pts.push({ x: x, y: y });
    }
    const grp = new THREE.Group(); grp.position.copy(F.p); orient(grp, F.r, F.u, F.t);
    const drones = [];
    const o = { type: 'drones', d: d, group: grp, drones: drones, dead: false, geos: [], mats: [], F: F, world: F.p.clone() };
    for (let i = 0; i < pts.length; i++) {
      const pt = pts[i];
      const g = new THREE.Group();
      const gz = rr(-2.2, 2.2);
      g.position.set(pt.x, pt.y, gz);
      const core = new THREE.Mesh(droneGeo, droneMat);
      const ring = new THREE.Mesh(dRingGeo, droneRingMat);
      const spr = new THREE.Sprite(droneGlowMat); spr.scale.set(7.5, 7.5, 1);
      g.add(core); g.add(ring); g.add(spr); grp.add(g);
      const tg = { kind: 'drone', o: o, grp: g, core: core, ring: ring, alive: true, radius: 1.7, ox: pt.x, oy: pt.y, gz: gz, ph: Math.random() * TAU, hp: 1, pos: new THREE.Vector3() };
      drones.push(tg); targets.push(tg);
    }
    scene.add(grp);
    obstacles.push(o);
    return o;
  }

  function addReactor(d, wv) {
    sampleAt(d);
    const F = cloneFrame();
    const rad = 3.3;
    const a = Math.random() * TAU, m = Math.sqrt(Math.random()) * 4.4;
    const ox = Math.cos(a) * m, oy = Math.sin(a) * m;
    const hp = clamp(2 + Math.floor(wv / 3), 2, 4);
    const grp = new THREE.Group(); grp.position.copy(F.p); orient(grp, F.r, F.u, F.t);
    const body = new THREE.Group();
    const matCore = new THREE.MeshBasicMaterial({ color: 0x7ff4ff });
    const matRing = new THREE.MeshBasicMaterial({ color: 0x4df3ff, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
    const core = new THREE.Mesh(reactorGeo, matCore); core.scale.setScalar(rad);
    const ring = new THREE.Mesh(reactorRingGeo, matRing); ring.scale.setScalar(rad);
    const ring2 = new THREE.Mesh(reactorRingGeo, matRing); ring2.scale.setScalar(rad * 1.22); ring2.rotation.x = Math.PI / 2;
    const spr = new THREE.Sprite(reactorGlowMat); spr.scale.set(rad * 6.2, rad * 6.2, 1);
    body.add(core); body.add(ring); body.add(ring2); body.add(spr);
    body.position.set(ox, oy, 0);
    grp.add(body); scene.add(grp);
    const o = { type: 'reactor', d: d, ox: ox, oy: oy, rad: rad, hp: hp, maxHp: hp, dr: 0.9, dw: 0.7 + Math.random() * 0.4, ph: Math.random() * TAU, curX: ox, curY: oy, group: grp, body: body, core: core, ring: ring, ring2: ring2, matCore: matCore, mats: [matCore, matRing], geos: [], dead: false, F: F, world: F.p.clone(), flash: 0 };
    const tg = { kind: 'reactor', o: o, alive: true, radius: rad, hp: hp, maxHp: hp, pos: new THREE.Vector3(), flash: 0 };
    o.tgt = tg; targets.push(tg);
    obstacles.push(o);
    return o;
  }

  function addCore(d, ox, oy) {
    sampleAt(d);
    const grp = new THREE.Group();
    grp.position.copy(_sp).addScaledVector(_sr, ox).addScaledVector(_su, oy);
    const mesh = new THREE.Mesh(coreGeo, coreMat);
    const spr = new THREE.Sprite(coreGlowMat); spr.scale.set(4.6, 4.6, 1);
    grp.add(mesh); grp.add(spr); scene.add(grp);
    const o = { type: 'core', d: d, ox: ox, oy: oy, group: grp, mesh: mesh, spr: spr, ph: Math.random() * TAU, dead: false };
    obstacles.push(o);
    return o;
  }

  function addCoreLine(dEnd, count, x0, y0, x1, y1, step) {
    step = step || 15;
    for (let i = 0; i < count; i++) {
      const k = count <= 1 ? 1 : i / (count - 1);
      addCore(dEnd - (count - 1 - i) * step, lerp(x0, x1, k), lerp(y0, y1, k));
    }
  }

  function addCanyon(d, len, rc) {
    const slices = Math.max(6, Math.floor((len + CANYON_RAMP * 2) / 16));
    let count = 0;
    const mats = [];
    const tmpP = new THREE.Vector3(), tmpQ = new THREE.Quaternion(), tmpS = new THREE.Vector3(), tmpM = new THREE.Matrix4(), tmpV = new THREE.Vector3();
    // 먼저 개수 산정(양 끝 페이드 포함)
    const total = slices * 4;
    const im = new THREE.InstancedMesh(boxUnit, canyonMat, total);
    im.frustumCulled = false;
    const th = 2.4;
    const segLen = (len + CANYON_RAMP * 2) / slices + 1.6;
    for (let s = 0; s < slices; s++) {
      const dd = d - CANYON_RAMP + (s + 0.5) * ((len + CANYON_RAMP * 2) / slices);
      const kin = smooth01((dd - (d - CANYON_RAMP)) / CANYON_RAMP);
      const kout = smooth01(((d + len + CANYON_RAMP) - dd) / CANYON_RAMP);
      const k = Math.min(kin, kout);
      const hw = lerp(CR + 5.5, rc, k);
      sampleAt(dd);
      tmpP.copy(_sp); tmpQ.setFromRotationMatrix(_basisM.makeBasis(_sr, _su, _negT.copy(_st).negate()));
      // 오른쪽/왼쪽/위/아래 벽
      const defs = [
        [hw + th / 2, 0, th, 2 * hw + 2 * th],
        [-(hw + th / 2), 0, th, 2 * hw + 2 * th],
        [0, hw + th / 2, 2 * hw, th],
        [0, -(hw + th / 2), 2 * hw, th]
      ];
      for (let w = 0; w < 4; w++) {
        const df = defs[w];
        tmpV.set(tmpP.x + _sr.x * df[0] + _su.x * df[1], tmpP.y + _sr.y * df[0] + _su.y * df[1], tmpP.z + _sr.z * df[0] + _su.z * df[1]);
        tmpS.set(df[2], df[3], segLen);
        tmpM.compose(tmpV, tmpQ, tmpS);
        im.setMatrixAt(count++, tmpM);
      }
    }
    im.count = count;
    im.instanceMatrix.needsUpdate = true;
    scene.add(im);
    const c = { type: 'canyon', d0: d, d1: d + len, rc: rc, limit: rc - 1.0, mesh: im, mats: mats, geos: [] };
    canyons.push(c);
    return c;
  }

  function limitAt(d) {
    let lim = PMAX;
    for (let i = 0; i < canyons.length; i++) {
      const c = canyons[i];
      if (d >= c.d0 - CANYON_RAMP && d <= c.d1 + CANYON_RAMP) {
        const k = Math.min(smooth01((d - (c.d0 - CANYON_RAMP)) / CANYON_RAMP), smooth01(((c.d1 + CANYON_RAMP) - d) / CANYON_RAMP));
        lim = Math.min(lim, PMAX + (c.limit - PMAX) * k);
      }
    }
    return lim;
  }

  /* ---------------------------------------------------------------- 15) 절차 생성 */
  function pickType(wv) {
    const w = [['ring', 34]];
    if (wv >= 2) w.push(['blade', 22]);
    if (wv >= 3) w.push(['drones', 26]);
    if (wv >= 4) w.push(['reactor', 9]);
    if (wv >= 4) w.push(['canyon', 9]);
    w.push(['cores', wv === 1 ? 26 : 10]);
    let tot = 0; for (let i = 0; i < w.length; i++) tot += w[i][1];
    let r = Math.random() * tot;
    for (let i = 0; i < w.length; i++) { r -= w[i][1]; if (r <= 0) return w[i][0]; }
    return 'ring';
  }

  function generateUntil(limit) {
    let guard = 0;
    while (genDist < limit && guard++ < 60) {
      const d = genDist, wv = waveAt(d), spd = speedAt(d);
      const gapT = clamp(1.34 - 0.085 * (wv - 1), 0.62, 1.5);
      const gap = spd * gapT;
      const t = pickType(wv);
      let adv = gap;
      if (t === 'ring') {
        const gold = wv >= 2 && Math.random() < 0.22;
        const o = addRing(d, gold, wv);
        if (Math.random() < 0.72) {
          const n = 3 + (Math.random() < 0.35 ? 1 : 0);
          const s0x = rr(-PMAX + 1.5, PMAX - 1.5), s0y = rr(-PMAX + 1.5, PMAX - 1.5);
          addCoreLine(d - 20, n, s0x, s0y, o.cx, o.cy, 17);
        }
      } else if (t === 'blade') {
        addBlade(d, wv);
      } else if (t === 'drones') {
        addDrones(d, wv);
        adv = gap * 1.15;
      } else if (t === 'reactor') {
        addReactor(d, wv);
        adv = gap * 1.12;
      } else if (t === 'canyon') {
        const len = 200 + 22 * clamp(wv - 4, 0, 5);
        const rc = clamp(8.0 - 0.36 * (wv - 4), 5.3, 8.0);
        addCanyon(d, len, rc);
        addCoreLine(d + len * 0.55, 5, 0, 0, 0, 0, 18);
        adv = len + CANYON_RAMP * 2 + gap * 1.1;
      } else { // cores
        const a = Math.random() * TAU, b = Math.random() * TAU;
        const m1 = Math.sqrt(Math.random()) * (PMAX - 1.4), m2 = Math.sqrt(Math.random()) * (PMAX - 1.4);
        addCoreLine(d, 5, Math.cos(a) * m1, Math.sin(a) * m1, Math.cos(b) * m2, Math.sin(b) * m2, 15);
        adv = 5 * 15 + gap * 0.75;
      }
      genDist = d + adv;
    }
  }

  function disposeObject(o) {
    scene.remove(o.group);
    if (o.geos) for (let i = 0; i < o.geos.length; i++) o.geos[i].dispose();
    if (o.mats) for (let i = 0; i < o.mats.length; i++) o.mats[i].dispose();
  }
  function clearWorld() {
    for (let i = 0; i < obstacles.length; i++) disposeObject(obstacles[i]);
    obstacles.length = 0;
    for (let i = 0; i < canyons.length; i++) { scene.remove(canyons[i].mesh); canyons[i].mesh.dispose(); }
    canyons.length = 0;
    targets = [];
    for (let i = 0; i < beams.length; i++) { beams[i].life = 0; beams[i].g.visible = false; }
  }
  function pruneWorld() {
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const o = obstacles[i];
      if (o.dead || o.d < distTotal - 45) {
        disposeObject(o);
        for (let k = targets.length - 1; k >= 0; k--) if (targets[k].o === o) targets.splice(k, 1);
        obstacles.splice(i, 1);
      }
    }
    for (let i = canyons.length - 1; i >= 0; i--) {
      const c = canyons[i];
      if (distTotal > c.d1 + CANYON_RAMP + 36) { scene.remove(c.mesh); c.mesh.dispose(); canyons.splice(i, 1); }
    }
  }

  /* ---------------------------------------------------------------- 16) HUD · 배너 */
  let toastT = 0;
  function toast(txt) { el.toast.textContent = txt; el.toast.classList.remove('show'); void el.toast.offsetWidth; el.toast.classList.add('show'); }
  function banner(mainTxt, subTxt) {
    el.banner.innerHTML = '<b>' + mainTxt + '</b>' + (subTxt ? '<span>' + subTxt + '</span>' : '');
    el.banner.classList.remove('on'); void el.banner.offsetWidth; el.banner.classList.add('on');
  }
  function popup(txt, cls) {
    el.pop.textContent = txt; el.pop.className = 'hs-pop ' + (cls || '');
    void el.pop.offsetWidth; el.pop.classList.add('on');
  }
  function showNear(v) {
    el.near.textContent = TT().near + '  +' + fmtInt(v);
    el.near.classList.remove('on'); void el.near.offsetWidth; el.near.classList.add('on');
  }
  function updateShieldPips() {
    for (let i = 0; i < el.pips.length; i++) el.pips[i].classList.toggle('off', i >= shield);
  }
  function updateSoundBtn() {
    if (!el.snd) return;
    el.snd.textContent = audioOn ? '🔊' : '🔇';
    el.snd.setAttribute('aria-pressed', audioOn ? 'true' : 'false');
    el.snd.setAttribute('aria-label', audioOn ? TT().sndOn : TT().sndOff);
  }
  function toggleSound() { audioOn = !audioOn; lsSet(SOUND_KEY, audioOn ? 'on' : 'off'); SFX.setOn(audioOn); updateSoundBtn(); }

  /* ---------------------------------------------------------------- 17) 점수 · 체인 · 게이지 */
  function addChain(n) {
    chain += n; chainT = CHAIN_T;
    const m = multFor(chain);
    if (m > maxMult) maxMult = m;
    mult = m;
  }
  function addScore(base, opts) {
    const v = Math.round(base * mult * (od ? 2 : 1));
    score += v;
    if (opts && opts.pop) popup('+' + fmtInt(v), opts.col || '');
    return v;
  }
  function addGauge(v) {
    if (od || state !== 'play') return;
    gauge += v;
    if (gauge >= 100) { gauge = 100; startOverdrive(); }
  }
  function setFlash(r, g, b, a) { flashCol[0] = r; flashCol[1] = g; flashCol[2] = b; flash = Math.max(flash, a); }

  function nearMiss(worldPos) {
    nearCount++;
    addChain(2);
    const v = addScore(120);
    addGauge(11);
    showNear(v);
    setFlash(190, 245, 255, 0.34);
    addShake(0.35);
    SFX.near();
    if (worldPos) spawnRing(worldPos.x, worldPos.y, worldPos.z, 0x9ff3ff, 4, 42, 0.4, 0.8);
  }

  function startOverdrive() {
    if (od || state !== 'play') return;
    od = true; odT = OD_DUR; gauge = 100; chainT = CHAIN_T;
    banner('⚡ HYPER OVERDRIVE ⚡', TT().overdrive);
    toast(TT().overdrive);
    setFlash(255, 220, 120, 0.8);
    addShake(1.7);
    SFX.overdrive(); SFX.ensure();
    const F = _v1.set(0, 0, -1).applyQuaternion(camera.quaternion);
    spawnRing(camera.position.x + F.x * 16, camera.position.y + F.y * 16, camera.position.z + F.z * 16, 0xffd166, 8, 170, 0.75, 0.9);
    spawnFlash(camera.position.x + F.x * 10, camera.position.y + F.y * 10, camera.position.z + F.z * 10, 0xffe08a, 8, 70, 0.4, 1.0);
  }
  function endOverdrive() {
    od = false; odT = 0; gauge = 0;
    toast(TT().odEnd); SFX.odEnd();
  }

  function damage() {
    if (state !== 'play' || invuln > 0 || od) return;
    shield--; invuln = 1.5; chain = 0; chainT = 0; mult = 1;
    setFlash(255, 70, 80, 1.0);
    addShake(2.3);
    SFX.boom(); SFX.explode();
    toast(TT().shieldDown);
    updateShieldPips();
    if (el.dmg) { el.dmg.classList.remove('on'); void el.dmg.offsetWidth; el.dmg.classList.add('on'); }
    if (shield <= 0) gameOver();
  }
  function wallHit() {
    if (state !== 'play' || invuln > 0 || od) return;
    SFX.wall();
    addShake(1.2);
    setFlash(255, 170, 90, 0.5);
    toast(TT().wall);
    damage();
  }

  function gameOver() {
    if (state !== 'play') return;
    state = 'over'; overAt = performance.now(); overShown = false;
    stage.classList.add('is-over');
    chain = 0; chainT = 0; mult = 1; od = false; odT = 0;
    setFlash(255, 90, 80, 1.0);
    addShake(2.4);
    SFX.boom(); SFX.explode();
    const F = _v1.set(0, 0, -1).applyQuaternion(camera.quaternion);
    explodeAt(_v2.copy(camera.position).addScaledVector(F, 9), 1.8, 0xffb060);
  }
  function showOver() {
    overShown = true;
    const sc = Math.floor(score);
    const isNew = sc > best;
    if (isNew) { best = sc; lsSet(BEST_KEY, String(best)); }
    const ri = rankFor(sc);
    el.ovScore.textContent = fmtInt(sc);
    el.ovRank.textContent = TT().ranks[ri];
    el.ovBest.textContent = fmtInt(best);
    el.ovDist.textContent = fmtInt(distTotal) + ' m';
    el.ovCombo.textContent = '×' + maxMult;
    el.ovKills.textContent = fmtInt(kills);
    el.ovNear.textContent = fmtInt(nearCount);
    el.ovCore.textContent = fmtInt(cores);
    el.ovWave.textContent = String(wave);
    el.ovNew.hidden = !isNew;
    el.over.hidden = false;
    el.over.classList.add('show');
    if (isNew) SFX.rankUp();
  }

  /* ---------------------------------------------------------------- 18) 리펄서 사격 · 표적 */
  const _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _v4 = new THREE.Vector3();
  const _fwd = new THREE.Vector3();

  function findAimTarget(tolScale) {
    _fwd.set(0, 0, -1).applyQuaternion(camera.quaternion);
    let hit = null, bestMargin = 0;
    for (let i = 0; i < targets.length; i++) {
      const t = targets[i]; if (!t.alive) continue;
      _v1.subVectors(t.pos, camera.position); const dist = _v1.length(); if (dist < 3 || dist > 620) continue;
      const cs = _v1.dot(_fwd) / dist; if (cs <= 0) continue;
      const ang = Math.acos(clamp(cs, -1, 1));
      const tol = clamp(Math.atan((t.radius * 1.75 * (tolScale || 1)) / dist), 0.055, 0.32);
      const margin = tol - ang;
      if (margin > bestMargin) { bestMargin = margin; hit = t; }
    }
    return hit;
  }

  function fire() {
    if (state !== 'play') return;
    const now = performance.now();
    if (now - lastShot < 120) return;
    lastShot = now; shots++;
    SFX.ensure();
    _fwd.set(0, 0, -1).applyQuaternion(camera.quaternion);
    const hit = findAimTarget(1);
    palmSide = -palmSide;
    const R = _v2.set(1, 0, 0).applyQuaternion(camera.quaternion), Uv = _v3.set(0, 1, 0).applyQuaternion(camera.quaternion);
    const BZ = 3.0;
    const ox = camera.position.x + R.x * palmSide * 0.55 - Uv.x * 0.34 + _fwd.x * BZ;
    const oy = camera.position.y + R.y * palmSide * 0.55 - Uv.y * 0.34 + _fwd.y * BZ;
    const oz = camera.position.z + R.z * palmSide * 0.55 - Uv.z * 0.34 + _fwd.z * BZ;
    let aim;
    if (hit) aim = hit.pos;
    else { _v4.set(camera.position.x + _fwd.x * 300, camera.position.y + _fwd.y * 300, camera.position.z + _fwd.z * 300); aim = _v4; }
    spawnBeam(ox, oy, oz, aim, od ? 0xffe08a : 0xd8fbff);
    spawnFlash(ox, oy, oz, od ? 0xffd166 : 0x9fe9ff, 1.2, 3.6, 0.10, 0.9);
    SFX.repulsor(); addShake(0.16 + odK * 0.08);
    if (hit) hitTarget(hit);
  }

  function hitTarget(t) {
    if (t.kind === 'drone') { killDrone(t, 'shot'); }
    else if (t.kind === 'reactor') {
      t.hp -= 1; t.o.hp = t.hp; t.o.flash = 1.0;
      t.o.matCore.color.setHex(t.hp <= 1 ? 0xfff2c8 : 0xc8fbff);
      SFX.beep(1500 + (t.maxHp - t.hp) * 180, 0.05, 0.05); addShake(0.2);
      explodeAt(t.pos, 0.55, 0x9ff3ff);
      if (t.hp <= 0) killReactor(t, 'shot');
      else popup('HIT ' + t.hp + '/' + t.maxHp, 'hit');
    }
  }

  function killDrone(t, mode) {
    if (!t.alive) return;
    t.alive = false; t.grp.visible = false;
    explodeAt(t.pos, 0.85, 0xffb060);
    SFX.explode(); addShake(mode === 'smash' ? 0.3 : 0.45);
    if (mode === 'crash') return;
    kills++;
    if (mode === 'smash') { addScore(150, { pop: true }); addChain(1); }
    else { addChain(1); addScore(180, { pop: true, col: 'lime' }); addGauge(7); }
  }

  function killReactor(t, mode) {
    if (!t.alive) return;
    t.alive = false; t.o.dead = true; t.o.group.visible = false;
    explodeAt(t.pos, 2.0, 0x7ff4ff);
    spawnRing(t.pos.x, t.pos.y, t.pos.z, 0x7ff4ff, 6, 120, 0.6, 0.9);
    SFX.explode(); SFX.boom(); addShake(1.3);
    if (mode === 'crash') return;
    kills++;
    if (mode === 'smash') { addScore(300, { pop: true }); addChain(1); }
    else { addChain(2); addScore(600, { pop: true, col: 'cyan' }); addGauge(15); toast('REACTOR DOWN  +' + fmtInt(600 * mult * (od ? 2 : 1))); }
  }

  /* ---------------------------------------------------------------- 19) 교차 판정 */
  function crossCore(o) {
    if (o.dead) return;
    if (Math.hypot(ppx - o.ox, ppy - o.oy) < 2.2) {
      o.dead = true; o.group.visible = false;
      cores++;
      addChain(1); const v = addScore(40); addGauge(3.2);
      popup('+' + fmtInt(v), 'lime'); SFX.core(cores);
      spawnFlash(o.group.position.x, o.group.position.y, o.group.position.z, 0xb8ff50, 1.5, 5.5, 0.16, 0.9);
      if (cores % 12 === 0) {
        if (shield < SHIELD_MAX) { shield++; updateShieldPips(); toast(TT().shieldRepair); SFX.gate(true); }
        else { addScore(200); popup('+' + fmtInt(200 * mult), 'gold'); }
      }
    }
  }

  function smashFx(o, color) {
    explodeAt(o.world, 1.0, color);
    addChain(1); addScore(150, { pop: true });
    SFX.explode(); addShake(0.35);
    o.group.visible = false; o.dead = true;
  }

  function crossRing(o) {
    const dx = ppx - o.cx, dy = ppy - o.cy; const dist = Math.hypot(dx, dy);
    if (od) { smashFx(o, o.gold ? 0xffc24b : 0x9ff3ff); return; }
    const passed = dist < o.rin - PR;
    if (passed) {
      const clearance = (o.rin - PR) - dist;
      if (o.gold) {
        addChain(2); const v = addScore(400); addGauge(16);
        popup('GOLD +' + fmtInt(v), 'gold'); toast(TT().gold); SFX.gate(true);
        spawnRing(o.world.x, o.world.y, o.world.z, 0xffc24b, 6, 70, 0.5, 0.9);
      } else {
        addChain(1); const v = addScore(120); addGauge(4.5);
        popup('+' + fmtInt(v), 'cyan'); SFX.gate(false);
      }
      if (clearance < NEAR) nearMiss(o.world);
    } else if (invuln > 0) {
      spawnFlash(camera.position.x, camera.position.y, camera.position.z, 0xffffff, 2, 8, 0.18, 0.5);
    } else {
      damage();
    }
  }

  function crossBlade(o) {
    if (od) { smashFx(o, 0xff7aa0); return; }
    const dx = ppx - o.cx, dy = ppy - o.cy; const rad = Math.hypot(dx, dy);
    let hit = rad < o.hubR + PR;
    let bestGap = 1e9;
    if (!hit) {
      const ang = Math.atan2(dy, dx);
      for (let k = 0; k < o.n; k++) {
        const bk = o.a0 + o.w * simT + k * TAU / o.n;
        const dlt = wrapPi(ang - bk);
        if (Math.abs(dlt) < 1.5) {
          const perp = rad * Math.abs(Math.sin(dlt));
          const gap = perp - (o.bh + PR);
          if (gap < 0) { hit = true; break; }
          if (gap < bestGap) bestGap = gap;
        }
      }
    }
    const hubGap = rad - (o.hubR + PR);
    if (!hit && hubGap < bestGap) bestGap = hubGap;
    if (hit) { if (invuln <= 0) damage(); }
    else if (bestGap < NEAR) nearMiss(o.world);
    else { addChain(1); addScore(50); addGauge(2.5); popup('+' + fmtInt(50 * mult), 'cyan'); }
  }

  function crossDrones(o) {
    let nearDone = false;
    for (let i = 0; i < o.drones.length; i++) {
      const t = o.drones[i]; if (!t.alive) continue;
      const bx = t.ox + Math.sin(simT * 0.9 + t.ph) * 0.75, by = t.oy + Math.cos(simT * 1.25 + t.ph) * 0.65;
      const dist = Math.hypot(ppx - bx, ppy - by);
      if (od) { killDrone(t, 'smash'); continue; }
      if (dist < DRONE_HIT) {
        killDrone(t, 'crash');
        if (invuln <= 0) { damage(); if (state !== 'play') return; }
      } else if (dist < DRONE_HIT + NEAR && !nearDone) {
        nearDone = true; nearMiss(t.pos);
      }
    }
  }

  function crossReactor(o) {
    const t = o.tgt; if (!t.alive) return;
    const dist = Math.hypot(ppx - o.curX, ppy - o.curY);
    const hitR = o.rad * 0.82 + PR;
    if (od) { killReactor(t, 'smash'); return; }
    if (dist < hitR) {
      killReactor(t, 'crash');
      if (invuln <= 0) { damage(); }
    } else if (dist < hitR + NEAR) {
      nearMiss(t.pos);
    } else {
      addChain(1); addScore(80); addGauge(3); popup('+' + fmtInt(80 * mult), 'cyan');
    }
  }

  function processCrossings(prev, cur) {
    for (let i = 0; i < obstacles.length; i++) {
      const o = obstacles[i];
      if (o.dead || o.type === 'canyon') continue;
      if (!(o.d > prev && o.d <= cur)) continue;
      if (o.type === 'core') crossCore(o);
      else if (o.type === 'ring') crossRing(o);
      else if (o.type === 'blade') crossBlade(o);
      else if (o.type === 'drones') crossDrones(o);
      else if (o.type === 'reactor') crossReactor(o);
      if (state !== 'play') break;
    }
  }

  /* ---------------------------------------------------------------- 20) 업데이트: 조향 · 속도 */
  const keys = { left: false, right: false, up: false, down: false };
  let drag = null;
  function dragSens() { return 16.0 / Math.max(320, Math.min(W, 900)); }

  function updateSteering(dtReal) {
    if (state === 'play') {
      let kx = 0, ky = 0;
      if (keys.left) kx -= 1; if (keys.right) kx += 1; if (keys.up) ky += 1; if (keys.down) ky -= 1;
      if (kx || ky) { const n = Math.hypot(kx, ky); const KS = 24; ptx += kx / n * KS * dtReal; pty += ky / n * KS * dtReal; }
      const lim = limitAt(distTotal);
      const tl0 = Math.hypot(ptx, pty);
      if (tl0 > lim + 0.4) wallHit();
      if (state !== 'play') return;
      if (tl0 > lim) { ptx *= lim / tl0; pty *= lim / tl0; }
    } else if (state === 'idle') {
      // 유인 비행: 경로 단면 안을 천천히 떠다닌다
      ptx = Math.sin(simT * 0.33) * 3.2;
      pty = Math.cos(simT * 0.27 + 0.6) * 2.4;
    }
    const K = 190, C = 20;
    pvx += (K * (ptx - ppx) - C * pvx) * dtReal;
    pvy += (K * (pty - ppy) - C * pvy) * dtReal;
    ppx += pvx * dtReal; ppy += pvy * dtReal;
    if (state === 'play') {
      const lim2 = limitAt(distTotal) + 0.35;
      const pl = Math.hypot(ppx, ppy);
      if (pl > lim2) { ppx *= lim2 / pl; ppy *= lim2 / pl; }
    }
  }

  /* ---------------------------------------------------------------- 21) 업데이트: 카메라 */
  const camBase = new THREE.Vector3(), camAhead = new THREE.Vector3(), camDir = new THREE.Vector3(), camTan = new THREE.Vector3();
  const camF = new THREE.Vector3(), camR0 = new THREE.Vector3(), camU0 = new THREE.Vector3(), prevRight = new THREE.Vector3(1, 0, 0);
  const _cr = new THREE.Vector3(), _cu = new THREE.Vector3(), _cz = new THREE.Vector3();
  const _m4 = new THREE.Matrix4();
  let lastSimT = 0;

  function computeBaseFov() {
    const a = W / H;
    if (a >= 1.6) baseFov = 65; else if (a <= 0.6) baseFov = 86; else baseFov = 86 + (65 - 86) * (a - 0.6) / 1.0;
  }
  function addShake(a) { shake = Math.min(2.6, shake + a); }

  function updateCamera(dtReal) {
    sampleAt(distTotal);
    camBase.set(_sp.x + _sr.x * ppx + _su.x * ppy, _sp.y + _sr.y * ppx + _su.y * ppy, _sp.z + _sr.z * ppx + _su.z * ppy);
    const ci0 = _si0, cfr = _sfr;
    camTan.copy(_st);
    sampleAt(distTotal + 28);
    camAhead.set(_sp.x + _sr.x * ppx + _su.x * ppy, _sp.y + _sr.y * ppx + _su.y * ppy, _sp.z + _sr.z * ppx + _su.z * ppy);
    camDir.subVectors(camAhead, camBase);
    if (camDir.lengthSq() < 1e-6) camDir.copy(camTan); camDir.normalize();
    camF.copy(camDir).lerp(camTan, 0.32).normalize();
    camR0.crossVectors(camF, UP_V);
    if (camR0.lengthSq() < 0.0025) camR0.copy(prevRight);
    camR0.normalize();
    camU0.crossVectors(camR0, camF).normalize();

    const curv = CURV[ci0] + (CURV[(ci0 + 1) % N] - CURV[ci0]) * cfr;
    rollT = clamp(-curv * (95 + Math.min(200, speedNow) * 0.3) * 1.4, -0.78, 0.78) + clamp(-pvx * 0.028, -0.32, 0.32);
    rollT = clamp(rollT, -0.95, 0.95);
    rollV += (36 * (rollT - roll) - 9.2 * rollV) * dtReal;
    roll += rollV * dtReal;

    const cr = Math.cos(roll), sr = Math.sin(roll);
    _cr.set(camR0.x * cr - camU0.x * sr, camR0.y * cr - camU0.y * sr, camR0.z * cr - camU0.z * sr);
    _cu.set(camU0.x * cr + camR0.x * sr, camU0.y * cr + camR0.y * sr, camU0.z * cr + camR0.z * sr);
    _cz.copy(camF).negate();
    _m4.makeBasis(_cr, _cu, _cz);
    camera.quaternion.setFromRotationMatrix(_m4);

    const bob = (Math.sin(simT * 1.9) * 0.13 + Math.sin(simT * 0.77 + 1.1) * 0.08) * (1 + 0.35 * odK);
    const sAmp = shake * 0.5;
    const ox = (Math.random() * 2 - 1) * sAmp, oy = (Math.random() * 2 - 1) * sAmp, oz = (Math.random() * 2 - 1) * sAmp;
    camera.position.set(
      camBase.x + _cu.x * (bob + oy) + _cr.x * ox + camF.x * oz,
      camBase.y + _cu.y * (bob + oy) + _cr.y * ox + camF.y * oz,
      camBase.z + _cu.z * (bob + oy) + _cr.z * ox + camF.z * oz
    );
    camera.rotateX((Math.random() - 0.5) * shake * 0.012);
    camera.rotateY((Math.random() - 0.5) * shake * 0.012);
    camera.rotateZ((Math.random() - 0.5) * shake * 0.008);

    const targetFov = baseFov + (state === 'play' ? speedK * 13 + odK * 24 : 2);
    camera.fov += (targetFov - camera.fov) * (1 - Math.exp(-9 * dtReal));
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
    skyMesh.position.copy(camera.position);
    prevRight.copy(camR0);
  }

  /* ---------------------------------------------------------------- 22) 업데이트: 오브젝트 애니메이션 · 표적 좌표 */
  function worldPosOf(o, x, y, z, out) {
    const F = o.F;
    return out.set(F.p.x + F.r.x * x + F.u.x * y - F.t.x * z, F.p.y + F.r.y * x + F.u.y * y - F.t.y * z, F.p.z + F.r.z * x + F.u.z * y - F.t.z * z);
  }
  function updateObstacles(dtReal) {
    for (let i = 0; i < obstacles.length; i++) {
      const o = obstacles[i];
      if (o.dead) continue;
      if (o.type === 'blade') {
        o.bladeGroup.rotation.z = o.a0 + o.w * simT;
        o.hubRing.rotation.z -= dtReal * 2.2;
      } else if (o.type === 'ring') {
        o.spin.rotation.z += dtReal * 0.6;
      } else if (o.type === 'core') {
        o.mesh.rotation.y += dtReal * 2.4; o.mesh.rotation.x += dtReal * 1.1;
        const sc = 4.4 + Math.sin(simT * 5 + o.ph) * 0.7; o.spr.scale.set(sc, sc, 1);
      } else if (o.type === 'drones') {
        for (let k = 0; k < o.drones.length; k++) {
          const t = o.drones[k]; if (!t.alive) continue;
          t.grp.position.x = t.ox + Math.sin(simT * 0.9 + t.ph) * 0.75;
          t.grp.position.y = t.oy + Math.cos(simT * 1.25 + t.ph) * 0.65;
          t.core.rotation.y += dtReal * 1.8; t.ring.rotation.x += dtReal * 1.4; t.ring.rotation.y += dtReal * 1.1;
        }
      } else if (o.type === 'reactor') {
        o.curX = o.ox + Math.cos(simT * o.dw + o.ph) * o.dr;
        o.curY = o.oy + Math.sin(simT * o.dw + o.ph) * o.dr;
        o.body.position.x = o.curX; o.body.position.y = o.curY;
        o.ring.rotation.y += dtReal * 0.9; o.ring.rotation.x = Math.sin(simT * 0.7 + o.ph) * 0.4;
        o.ring2.rotation.z += dtReal * 0.7;
        o.core.rotation.y += dtReal * 0.6;
        if (o.flash > 0) { o.flash = Math.max(0, o.flash - dtReal * 3.2); const k = o.flash; o.body.scale.setScalar(1 + k * 0.1); o.matCore.color.lerp(_flashCol, 0.35); }
        else if (o.body.scale.x !== 1) { o.body.scale.setScalar(1); o.matCore.color.setHex(o.hp <= 1 ? 0xfff2c8 : 0xc8fbff); }
      }
    }
    for (let i = 0; i < targets.length; i++) {
      const t = targets[i]; if (!t.alive) continue;
      const o = t.o;
      if (t.kind === 'drone') {
        const bx = t.ox + Math.sin(simT * 0.9 + t.ph) * 0.75, by = t.oy + Math.cos(simT * 1.25 + t.ph) * 0.65;
        worldPosOf(o, bx, by, t.gz, t.pos);
      } else if (t.kind === 'reactor') {
        worldPosOf(o, o.curX, o.curY, 0, t.pos);
      }
    }
    canyonMat.uniforms.uTime.value = simT;
  }
  const _flashCol = new THREE.Color(1, 1, 1);

  /* ---------------------------------------------------------------- 23) 리셋 · 시작 */
  function idleBestLine() {
    if (!el.idleBest) return;
    if (best > 0) { el.idleBest.hidden = false; el.idleBest.textContent = TT().idleBest(fmtInt(best)); }
    else el.idleBest.hidden = true;
  }

  function startRun() {
    if (state === 'play') return;
    clearWorld();
    state = 'play';
    distTotal = 0; prevDist = 0; simT = 0; runTime = 0;
    ppx = 0; ppy = 0; pvx = 0; pvy = 0; ptx = 0; pty = 0;
    roll = 0; rollV = 0; rollT = 0;
    shake = 0; flash = 0;
    score = 0; chain = 0; chainT = 0; mult = 1; maxMult = 1;
    shield = SHIELD_MAX; invuln = 1.2; cores = 0; kills = 0; nearCount = 0; shots = 0;
    gauge = 0; od = false; odT = 0; odK = 0;
    wave = 1; rankIdx = 0;
    overShown = false; aimTarget = null;
    genDist = 55;
    generateUntil(distTotal + AHEAD);
    updateShieldPips();
    el.idle.hidden = true;
    el.over.hidden = true; el.over.classList.remove('show');
    stage.classList.remove('is-veiled'); stage.classList.remove('is-over');
    if (el.hint) { el.hint.classList.remove('fade'); void el.hint.offsetWidth; el.hint.classList.add('fade'); }
    SFX.ensure(); SFX.whoosh(); SFX.beep(880, 0.09, 0.06);
    banner('WAVE 1', TT().waveSubs[0]);
    hudNext = 0;
  }

  function waveNotice(w) {
    const subs = TT().waveSubs;
    banner('WAVE ' + w, subs[Math.min(subs.length - 1, w - 1)]);
    SFX.beep(990, 0.08, 0.055);
    SFX.beep(1320, 0.1, 0.05);
  }

  /* ---------------------------------------------------------------- 24) HUD 갱신 */
  let hudNext = 0;
  function updateHud(now) {
    const gp = clamp(gauge, 0, 100);
    el.gaugeFill.style.transform = 'scaleX(' + (gp / 100).toFixed(3) + ')';
    el.gaugeBox.classList.toggle('full', gp >= 99.5 && !od);
    el.gaugeBox.classList.toggle('od', od);
    if (now < hudNext) return; hudNext = now + 75;

    const mach = speedNow / 34;
    el.mach.textContent = 'M ' + mach.toFixed(2);
    el.kmh.textContent = fmtInt(mach * 1225) + ' KM/H';
    el.dist.textContent = fmtInt(Math.min(distTotal, 999999));
    el.wave.textContent = 'WAVE ' + wave;
    el.score.textContent = fmtInt(score);
    el.best.textContent = fmtInt(Math.max(best, score));
    el.gaugePct.textContent = Math.round(gp) + '%';

    if (mult > 1 && state === 'play') {
      el.combo.classList.add('on');
      el.comboVal.textContent = '×' + mult;
      el.comboBar.style.transform = 'scaleX(' + clamp(chainT / CHAIN_T, 0, 1).toFixed(3) + ')';
    } else el.combo.classList.remove('on');

    if (state === 'play') {
      const ri = rankFor(score);
      if (ri > rankIdx) { rankIdx = ri; banner(TT().rankUp, TT().ranks[ri]); SFX.rankUp(); }
      else if (ri < rankIdx) rankIdx = ri;
    }
    el.rank.textContent = TT().ranks[rankIdx];

    if (state === 'play') {
      aimTarget = findAimTarget(1);
      el.reticle.classList.toggle('hot', !!aimTarget);
    } else { el.reticle.classList.remove('hot'); }
    if (el.dmg) el.dmg.classList.toggle('on', invuln > 0 && state === 'play');
  }

  /* ---------------------------------------------------------------- 25) FX 2D 오버레이 */
  const fxLines = [];
  (function () { for (let i = 0; i < 48; i++) fxLines.push({ a: Math.random() * TAU, sp: rr(0.5, 1.7), off: Math.random(), w: rr(1.0, 2.4), k: rr(0.45, 1.0) }); })();
  function drawFx() {
    const w = fxCanvas.width, h = fxCanvas.height;
    fxCtx.clearRect(0, 0, w, h);
    if (odK > 0.03 || speedK > 0.22) {
      const cx = w / 2, cy = h / 2, R = Math.hypot(cx, cy) * 1.06;
      fxCtx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < fxLines.length; i++) {
        const l = fxLines[i];
        const phase = (fxT * l.sp + l.off) % 1;
        const r0 = 0.26 + phase * 0.78, r1 = Math.min(1.08, r0 + 0.05 + 0.30 * phase);
        const a = Math.sin(phase * Math.PI) * (0.03 + odK * 0.5 + speedK * 0.16) * l.k;
        if (a < 0.012) continue;
        const ca = Math.cos(l.a), sa = Math.sin(l.a);
        fxCtx.strokeStyle = odK > 0.4 ? 'rgba(255,226,150,' + Math.min(0.7, a).toFixed(3) + ')' : 'rgba(178,236,255,' + Math.min(0.7, a).toFixed(3) + ')';
        fxCtx.lineWidth = l.w;
        fxCtx.beginPath(); fxCtx.moveTo(cx + ca * r0 * R, cy + sa * r0 * R); fxCtx.lineTo(cx + ca * r1 * R, cy + sa * r1 * R); fxCtx.stroke();
      }
      fxCtx.globalCompositeOperation = 'source-over';
    }
    if (flash > 0.012) {
      fxCtx.fillStyle = 'rgba(' + flashCol[0] + ',' + flashCol[1] + ',' + flashCol[2] + ',' + Math.min(0.55, flash * 0.42).toFixed(3) + ')';
      fxCtx.fillRect(0, 0, w, h);
    }
  }

  /* ---------------------------------------------------------------- 26) 리사이즈 */
  function resize() {
    W = Math.max(2, stage.clientWidth || window.innerWidth);
    H = Math.max(2, stage.clientHeight || window.innerHeight);
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
    camera.aspect = W / H; computeBaseFov(); camera.updateProjectionMatrix();
    fxCanvas.width = Math.max(2, Math.round(W)); fxCanvas.height = Math.max(2, Math.round(H));
    buildPostTargets();
    // 리사이즈 직후 캔버스가 비어 보이지 않도록 그 자리에서 한 프레임 그린다
    try { renderFrame(); } catch (e) { }
  }
  window.addEventListener('resize', () => resize());
  window.addEventListener('orientationchange', () => setTimeout(resize, 250));
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); try { toast('SIGNAL REACQUIRING…'); } catch (err) { } }, false);
  canvas.addEventListener('webglcontextrestored', () => { try { buildPostTargets(); rawLast = performance.now(); } catch (err) { } }, false);
  resize();

  /* ---------------------------------------------------------------- 27) 입력 */
  stage.addEventListener('pointerdown', (e) => {
    if (e.target && e.target.closest && e.target.closest('button')) return;
    SFX.ensure();
    if (state !== 'play') return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 };
    fire();
  }, { passive: true });
  window.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
    const sens = dragSens();
    ptx = clamp(ptx + dx * sens, -PMAX, PMAX);
    pty = clamp(pty - dy * sens, -PMAX, PMAX);
  }, { passive: true });
  function endDrag(e) { if (drag && (e.pointerId === undefined || e.pointerId === drag.id)) drag = null; }
  window.addEventListener('pointerup', endDrag, { passive: true });
  window.addEventListener('pointercancel', endDrag, { passive: true });
  window.addEventListener('blur', () => { drag = null; keys.left = keys.right = keys.up = keys.down = false; });
  window.addEventListener('contextmenu', (e) => { if (e.target && stage.contains(e.target)) e.preventDefault(); });

  window.addEventListener('keydown', (e) => {
    const k = e.key; const lk = k.length === 1 ? k.toLowerCase() : k;
    if (k === ' ' || k === 'Spacebar' || k === 'ArrowLeft' || k === 'ArrowRight' || k === 'ArrowUp' || k === 'ArrowDown') {
      if (state === 'play') e.preventDefault();
    }
    SFX.ensure();
    if (state !== 'play') {
      if ((k === ' ' || k === 'Enter') && !(e.target && e.target.closest && e.target.closest('button'))) { e.preventDefault(); startRun(); }
      return;
    }
    if (k === 'ArrowLeft' || lk === 'a') keys.left = true;
    else if (k === 'ArrowRight' || lk === 'd') keys.right = true;
    else if (k === 'ArrowUp' || lk === 'w') keys.up = true;
    else if (k === 'ArrowDown' || lk === 's') keys.down = true;
    if (k === ' ' || lk === 'j') { e.preventDefault(); fire(); }
    if (lk === 'm') toggleSound();
  });
  window.addEventListener('keyup', (e) => {
    const k = e.key; const lk = k.length === 1 ? k.toLowerCase() : k;
    if (k === 'ArrowLeft' || lk === 'a') keys.left = false;
    else if (k === 'ArrowRight' || lk === 'd') keys.right = false;
    else if (k === 'ArrowUp' || lk === 'w') keys.up = false;
    else if (k === 'ArrowDown' || lk === 's') keys.down = false;
  });

  el.start.addEventListener('click', () => { if (state === 'idle') startRun(); });
  el.retry.addEventListener('click', () => { if (state === 'over') startRun(); });
  el.idle.addEventListener('pointerdown', (e) => { if (e.target && e.target.closest && e.target.closest('button')) return; if (state === 'idle') startRun(); });
  el.over.addEventListener('pointerdown', (e) => { if (e.target && e.target.closest && e.target.closest('button')) return; if (state === 'over' && overShown) startRun(); });
  el.snd.addEventListener('click', (e) => { e.stopPropagation(); toggleSound(); try { el.snd.blur(); } catch (err) { } });

  document.addEventListener('koong:lang', () => {
    updateSoundBtn(); idleBestLine();
    if (state === 'over' && overShown) el.ovRank.textContent = TT().ranks[rankFor(score)];
    rankIdx = rankFor(score);
  });

  /* ---------------------------------------------------------------- 28) 메인 루프 */
  let rawLast = performance.now(), fpsEMA2 = 60;
  function loop(now) {
    requestAnimationFrame(loop);
    const rawDt = Math.max(0.0005, (now - rawLast) / 1000); rawLast = now;
    fpsEMA = fpsEMA * 0.92 + (1 / rawDt) * 0.08;
    const dtReal = clamp(rawDt, 0.001, 0.05);
    frames++; fxT += dtReal;

    // --- 상태별 시간 진행
    if (state === 'play') {
      runTime += dtReal;
      simT += dtReal;
      odK += ((od ? 1 : 0) - odK) * (1 - Math.exp(-7 * dtReal));
      if (od) { odT -= dtReal; gauge = clamp(odT / OD_DUR * 100, 0, 100); if (odT <= 0) endOverdrive(); }
      if (invuln > 0) invuln = Math.max(0, invuln - dtReal);
      if (chain > 0) { chainT -= dtReal; if (chainT <= 0) { chain = 0; mult = 1; } }
      updateSteering(dtReal);
      if (state === 'play') {
        speedNow = speedAt(distTotal) * (1 + odK * 0.65);
        speedK = clamp((speedAt(distTotal) - 68) / 232, 0, 1);
        prevDist = distTotal;
        distTotal += speedNow * dtReal;
        score += speedNow * dtReal * (od ? 2 : 1) * 0.55;
        const wv = waveAt(distTotal);
        if (wv !== wave) { wave = wv; waveNotice(wv); }
      }
    } else if (state === 'idle') {
      simT += dtReal; odK += (0 - odK) * (1 - Math.exp(-7 * dtReal));
      updateSteering(dtReal);
      speedNow = 34; speedK = 0;
      prevDist = distTotal;
      distTotal += speedNow * dtReal;
    } else { // over
      simT += dtReal * 0.4;
      odK += (0 - odK) * (1 - Math.exp(-7 * dtReal));
      speedNow *= Math.exp(-2.6 * dtReal);
      speedK = clamp((speedNow - 68) / 232, 0, 1);
      updateSteering(dtReal);
      if (!overShown && now - overAt > 950) showOver();
    }
    shake *= Math.exp(-dtReal * 4.8); if (shake < 0.001) shake = 0;
    flash *= Math.exp(-dtReal * 6.5); if (flash < 0.002) flash = 0;

    updateCamera(dtReal);
    updateObstacles(dtReal);
    if (state === 'play') {
      processCrossings(prevDist, distTotal);
      if (state === 'play') generateUntil(distTotal + AHEAD);
      if (drag && drag.moved < 26 && now - lastShot > 215) fire();
    }
    if (frames % 20 === 0) pruneWorld();
    updateParticles(dtReal);
    updateBeams(dtReal);
    updateSprites(dtReal);
    updateSpeedLines(dtReal, speedK);
    updateHud(now);
    drawFx();

    skyUniforms.uTime.value = simT; bMat.uniforms.uTime.value = simT;
    if (state === 'play' || state === 'idle') SFX.setThrust(clamp((speedNow - 60) / 260, 0, 1), odK);
    renderFrame();

    if (frames === 1) { window.__hs.ready = true; }
    if (adaptOn && now - startT > 4500 && now - lastAdapt > 1500) {
      lastAdapt = now;
      if (fpsEMA < 40 && dpr > 0.76) { dpr = Math.max(0.72, dpr * 0.82); resize(); }
    }
  }

  /* ---------------------------------------------------------------- 29) 디버그 · 테스트 훅 */
  const startT = performance.now();
  window.__hs = {
    ready: false,
    state() {
      return {
        state: state, dist: distTotal, score: Math.floor(score), mach: speedNow / 34, speed: speedNow, wave: wave,
        shield: shield, invuln: invuln, gauge: gauge, od: od, odT: odT, chain: chain, mult: mult, maxMult: maxMult,
        ppx: ppx, ppy: ppy, ptx: ptx, pty: pty, cores: cores, kills: kills, near: nearCount, shots: shots,
        obstacles: obstacles.length, canyons: canyons.length, targets: targets.filter((t) => t.alive).length,
        types: obstacles.map((o) => o.type), best: best, rank: rankIdx, fps: Math.round(fpsEMA), frames: frames,
        canvas: [renderer.domElement.width, renderer.domElement.height], post: usePost, errs: ERR.slice(), simT: simT, fov: camera.fov
      };
    },
    actions: {
      start: startRun, fire: fire, toggleSound: toggleSound,
      setOffset(x, y) { ptx = x; pty = y; },
      addGauge(v) { addGauge(v); },
      damage() { invuln = 0; damage(); },
      overdrive: startOverdrive,
      warp(d) { distTotal = d; prevDist = d - 1; clearWorld(); genDist = d + 40; generateUntil(d + AHEAD); },
      limitAt: limitAt
    },
    debug: {
      next(n) {
        const out = [];
        for (let i = 0; i < obstacles.length; i++) {
          const o = obstacles[i];
          if (o.dead || o.d < distTotal - 5 || o.d > distTotal + 480) continue;
          if (o.type === 'ring') out.push({ type: 'ring', d: o.d, cx: o.cx, cy: o.cy, rin: o.rin, gold: !!o.gold });
          else if (o.type === 'blade') out.push({ type: 'blade', d: o.d, cx: o.cx, cy: o.cy, n: o.n, w: o.w, a0: o.a0, hubR: o.hubR, bh: o.bh });
          else if (o.type === 'drones') out.push({ type: 'drones', d: o.d, drones: o.drones.filter(function (t) { return t.alive; }).map(function (t) { return { x: t.ox, y: t.oy, ph: t.ph }; }) });
          else if (o.type === 'reactor' && !o.dead && o.tgt && o.tgt.alive) out.push({ type: 'reactor', d: o.d, x: o.curX, y: o.curY, rad: o.rad });
          else if (o.type === 'core') out.push({ type: 'core', d: o.d, x: o.ox, y: o.oy });
        }
        out.sort(function (a, b) { return a.d - b.d; });
        return out.slice(0, n || 12);
      }
    }
  };

  computeBaseFov();
  updateSoundBtn(); idleBestLine(); updateShieldPips();
  requestAnimationFrame(loop);
}

try { main(); } catch (e) { showBootError((e && e.message) || String(e)); }
