/* ==========================================================================
   K-패션 성지 소원방 — 3D 성지 (Three.js)
   건물·정원 안으로 걸어 들어가고, 연등·촛불·리본·염주·십자가를 만지고,
   다른 방문자들이 마당을 산책하는 인터랙티브 3D 공간.
   · 외부 유료 에셋 없음 — 모든 건축·조명·캐릭터를 코드로 만든다.
   · 모바일: 그림자 끔 + 반딧불/파티클 수 축소 + 픽셀비율 min(dpr,2).
   ========================================================================== */
import * as THREE from '../vendor/three.module.min.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const clampInt = (v, n) => { const i = Number(v); return Number.isFinite(i) && i >= 0 && i < n ? Math.floor(i) : 0; };
const lerp = (a, b, t) => a + (b - a) * t;
const solid = (v, fb) => (!v || v === 'transparent' ? fb : v);
const glowCache = new Map();

const THEME = {
  temple: { skyTop: '#0C2038', skyBot: '#152430', fog: '#12202C', ground: '#1B1F24', accent: '#F0C070', hemiSky: '#9CC2E2', hemiGround: '#12151A', moon: '#F8EAC8', star: '#EAF4FF' },
  church: { skyTop: '#33200F', skyBot: '#241812', fog: '#20140D', ground: '#241E19', accent: '#F5C16C', hemiSky: '#D3B183', hemiGround: '#161110', moon: '#FFE2A6', star: '#FFEEDD' },
  cathedral: { skyTop: '#1D1838', skyBot: '#141024', fog: '#181327', ground: '#211E2C', accent: '#C6B4FF', hemiSky: '#AC9EDC', hemiGround: '#141220', moon: '#E6D8FF', star: '#EDE6FF' },
  tree: { skyTop: '#0A1C26', skyBot: '#102420', fog: '#0F1E1A', ground: '#14241C', accent: '#9FE8C4', hemiSky: '#A6DCC8', hemiGround: '#0B1511', moon: '#EAF6FF', star: '#E4F6FF' }
};

/* 3인칭 카메라 리그 — 성지별 기본 거리와 실내 천장 높이 */
const TARGET_Y = 1.70;               // 시선이 머리 위쪽을 향해 아바타가 화면 중앙 아래에 선다
const SCENE_CAM = {
  temple: { dist: 5.6, insideMax: 4.2, ceil: 2.90 },
  church: { dist: 5.6, insideMax: 4.2, ceil: 3.80 },
  cathedral: { dist: 6.0, insideMax: 4.8, ceil: 6.50 },
  tree: { dist: 6.2, insideMax: 6.2, ceil: 99 }
};

const BUBBLES = {
  ko: ['오늘도 평안하길 ✨', '작은 행운이 오길 🍀', '여기 바람이 참 좋다 🌙', '다들 좋은 꿈 꾸길', '이 자리는 조금 따뜻하네', '내일은 좀 가벼워지길', '누군가도 웃고 있겠지 🙂', '소원 하나 걸고 갈까'],
  en: ['Peace to you today ✨', 'A little luck, please 🍀', 'The air is lovely here 🌙', 'Sweet dreams, everyone', 'This spot feels warm', 'May tomorrow be lighter', 'Someone else is smiling too 🙂', 'Maybe I’ll leave a wish']
};

const LINES = {
  ko: {
    enter: '걸어 들어가 보세요', tap: '바닥을 눌러 걷고, 끌어서 시점을 돌려요',
    stick: '조이스틱 · 바닥 탭', key: 'WASD · 방향키',
    admire: '소원을 들여다보는 중…', ambient: '님은 그냥 산책 중이에요.'
  },
  en: {
    enter: 'Walk inside', tap: 'Tap the ground to walk · drag to look',
    stick: 'Joystick · tap ground', key: 'WASD · arrows',
    admire: 'reading a wish…', ambient: ' is just strolling by.'
  }
};

export function createSanctuary3D(cfg) {
  const host = cfg.host;
  const mount = cfg.mount;
  const P = cfg.palette;
  const lang = () => (cfg.lang && cfg.lang()) || 'ko';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = window.matchMedia('(pointer: coarse)').matches || ('ontouchstart' in window);
  const mobile = touch || window.innerWidth < 900;

  const probe = document.createElement('canvas');
  if (!(window.WebGLRenderingContext && (probe.getContext('webgl2') || probe.getContext('webgl')))) {
    throw new Error('WebGL unavailable');
  }

  /* ---------- renderer ---------- */
  const renderer = new THREE.WebGLRenderer({ antialias: !mobile, alpha: false, powerPreference: 'high-performance', stencil: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(mount.clientWidth || 360, mount.clientHeight || 420, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.42;
  const shadows = !mobile;
  if (shadows) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }
  const canvas = renderer.domElement;
  canvas.className = 'ks3d__canvas';
  canvas.setAttribute('aria-hidden', 'true');
  mount.appendChild(canvas);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); st.paused = true; }, false);
  canvas.addEventListener('webglcontextrestored', () => { st.paused = false; }, false);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 240);

  /* ---------- lights ---------- */
  const hemi = new THREE.HemisphereLight(0x9CC2E2, 0x232830, 1.28);
  scene.add(hemi);
  const amb = new THREE.AmbientLight(0x46505C, 0.95);
  scene.add(amb);
  const dir = new THREE.DirectionalLight(0xFFE7C2, 1.65);
  dir.position.set(14, 20, 10);
  if (shadows) {
    dir.castShadow = true;
    dir.shadow.mapSize.set(1024, 1024);
    dir.shadow.camera.near = 1;
    dir.shadow.camera.far = 70;
    dir.shadow.camera.left = -18;
    dir.shadow.camera.right = 18;
    dir.shadow.camera.top = 18;
    dir.shadow.camera.bottom = -18;
    dir.shadow.bias = -0.0006;
  }
  scene.add(dir);
  scene.add(dir.target);
  const rim = new THREE.DirectionalLight(0x6F8FC4, 0.55);
  rim.position.set(-12, 8, -14);
  scene.add(rim);
  const moonLight = new THREE.DirectionalLight(0xC9DCFF, 1.35);
  moonLight.position.set(-10, 16, -26);
  scene.add(moonLight);

  /* ---------- sky / stars / moon ---------- */
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color(THEME.temple.skyTop) }, bot: { value: new THREE.Color(THEME.temple.skyBot) } },
    vertexShader: 'varying float vh; void main(){ vec4 wp = modelMatrix * vec4(position,1.0); vh = normalize(wp.xyz).y; gl_Position = projectionMatrix * viewMatrix * wp; }',
    fragmentShader: 'uniform vec3 top; uniform vec3 bot; varying float vh; void main(){ float k = smoothstep(-0.08, 0.6, vh); gl_FragColor = vec4(mix(bot, top, k), 1.0); }'
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(150, 24, 16), skyMat);
  sky.frustumCulled = false;
  scene.add(sky);

  const starGeo = new THREE.BufferGeometry();
  {
    const n = 520, pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, y = Math.random() * 0.55 + 0.06, r = Math.sqrt(1 - y * y);
      pos[i * 3] = Math.cos(a) * r * 120; pos[i * 3 + 1] = y * 120; pos[i * 3 + 2] = Math.sin(a) * r * 120;
      const c = 0.55 + Math.random() * 0.45;
      col[i * 3] = c; col[i * 3 + 1] = c; col[i * 3 + 2] = c;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  }
  const starMat = new THREE.PointsMaterial({ size: 0.62, vertexColors: true, transparent: true, opacity: 0.9, depthWrite: false, fog: false, sizeAttenuation: true });
  const stars = new THREE.Points(starGeo, starMat);
  stars.frustumCulled = false;
  scene.add(stars);

  const moonSpr = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture('#FFF6DD'), transparent: true, opacity: 0.95, depthWrite: false, depthTest: false, fog: false, blending: THREE.AdditiveBlending }));
  moonSpr.scale.set(16, 16, 1);
  scene.add(moonSpr);

  /* ---------- groups ---------- */
  const world = new THREE.Group(); scene.add(world);
  const wishGroup = new THREE.Group(); scene.add(wishGroup);
  const actorGroup = new THREE.Group(); scene.add(actorGroup);
  const fxGroup = new THREE.Group(); scene.add(fxGroup);

  /* ---------- shared geometry / material cache ---------- */
  const G = {
    box: new THREE.BoxGeometry(1, 1, 1),
    sph: new THREE.SphereGeometry(1, 16, 12),
    sphLo: new THREE.IcosahedronGeometry(1, 1),
    cyl: new THREE.CylinderGeometry(1, 1, 1, 14),
    cylT: new THREE.CylinderGeometry(0.72, 1, 1, 14),
    cylTi: new THREE.CylinderGeometry(1, 0.72, 1, 14),
    cone: new THREE.ConeGeometry(1, 1, 10),
    cap: new THREE.CapsuleGeometry(0.5, 1, 4, 10),
    plane: new THREE.PlaneGeometry(1, 1),
    circle: new THREE.CircleGeometry(1, 32),
    ring: new THREE.RingGeometry(0.78, 1, 40),
    torus: new THREE.TorusGeometry(1, 0.09, 6, 20),
    torusHalf: new THREE.TorusGeometry(1, 0.08, 6, 14, Math.PI),
    torusCurl: new THREE.TorusGeometry(1, 0.13, 6, 18, 2.5),
    hairCap: new THREE.SphereGeometry(1, 16, 10, 0, TAU, 0, Math.PI * 0.62),
    hemi: new THREE.SphereGeometry(1, 14, 8, 0, TAU, 0, Math.PI * 0.5)
  };

  const matCache = new Map();
  function M(color, o) {
    o = o || {};
    const side = o.side || 'front';
    const key = [color, o.emissive || '', o.ei || 0, o.rough == null ? 0.86 : o.rough, o.flat ? 1 : 0, o.metal || 0, o.opacity == null ? 1 : o.opacity, o.basic ? 1 : 0, side].join('|');
    if (matCache.has(key)) return matCache.get(key);
    let m;
    if (o.basic) {
      m = new THREE.MeshBasicMaterial({
        color: color, transparent: (o.opacity == null ? 1 : o.opacity) < 1, opacity: o.opacity == null ? 1 : o.opacity,
        side: side === 'both' ? THREE.DoubleSide : THREE.FrontSide, depthWrite: o.depthWrite !== false, fog: o.fog !== false
      });
    } else {
      m = new THREE.MeshStandardMaterial({
        color: color, roughness: o.rough == null ? 0.86 : o.rough, metalness: o.metal || 0, flatShading: !!o.flat,
        transparent: (o.opacity == null ? 1 : o.opacity) < 1, opacity: o.opacity == null ? 1 : o.opacity,
        emissive: o.emissive || 0x000000, emissiveIntensity: o.ei == null ? 1 : o.ei,
        side: side === 'both' ? THREE.DoubleSide : THREE.FrontSide
      });
    }
    matCache.set(key, m);
    return m;
  }

  const ownedGeos = new Set(), ownedMats = new Set(), ownedTex = new Set();

  function mesh(parent, geo, mat, sx, sy, sz, x, y, z, o) {
    o = o || {};
    const m = new THREE.Mesh(geo, mat);
    m.scale.set(sx, sy, sz);
    m.position.set(x || 0, y || 0, z || 0);
    if (o.rx || o.ry || o.rz) m.rotation.set(o.rx || 0, o.ry || 0, o.rz || 0);
    m.castShadow = shadows && o.shadow !== false;
    m.receiveShadow = shadows && o.receive !== false;
    if (o.pick) pickRoots.push(m);
    parent.add(m);
    return m;
  }
  const B = (p, c, w, h, d, x, y, z, o) => mesh(p, G.box, M(c, o), w, h, d, x, y, z, o);
  const S = (p, c, r, x, y, z, o) => mesh(p, G.sph, M(c, o), r, o && o.sy ? o.sy : r, o && o.sz ? o.sz : r, x, y, z, o);
  const Cy = (p, c, r, h, x, y, z, o) => mesh(p, G.cyl, M(c, o), r, h, r, x, y, z, o);
  const Co = (p, c, r, h, x, y, z, o) => mesh(p, G.cone, M(c, o), r, h, r, x, y, z, o);

  /* ---------- canvas textures ---------- */
  function makeCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function glowTexture(color) {
    const key = String(color);
    if (glowCache.has(key)) return glowCache.get(key);
    const c = makeCanvas(128, 128), x = c.getContext('2d');
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, '#FFFFFF');
    g.addColorStop(0.22, color);
    g.addColorStop(0.62, hexA(color, 0.35));
    g.addColorStop(1, hexA(color, 0));
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    glowCache.set(key, t);
    return t;
  }
  function hexA(hex, a) {
    const h = String(hex).replace('#', '');
    const full = h.length === 3 ? h[0] + h[0] + h[1] + h[1] + h[2] + h[2] : h;
    const n = parseInt(full, 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  function glow(parent, color, size, opacity, x, y, z) {
    const m = new THREE.SpriteMaterial({ map: glowTexture(color), transparent: true, opacity: opacity == null ? 0.85 : opacity, depthWrite: false, blending: THREE.AdditiveBlending, fog: true });
    const s = new THREE.Sprite(m);
    s.scale.set(size, size, 1);
    s.position.set(x || 0, y || 0, z || 0);
    parent.add(s);
    return s;
  }
  function tex(draw, w, h, rep) {
    const c = makeCanvas(w || 256, h || 256);
    draw(c.getContext('2d'), c.width, c.height);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    if (rep) t.repeat.set(rep, rep);
    ownedTex.add(t);
    return t;
  }
  function floorTexture(kind) {
    return tex(function (x, w, h) {
      if (kind === 'wood') {
        x.fillStyle = '#3A2A1E'; x.fillRect(0, 0, w, h);
        for (let i = 0; i < 8; i++) {
          x.fillStyle = i % 2 ? '#463224' : '#3C2A1E';
          x.fillRect(0, i * 32, w, 30);
          x.strokeStyle = 'rgba(0,0,0,.45)'; x.lineWidth = 2;
          x.beginPath(); x.moveTo(0, i * 32 + 31); x.lineTo(w, i * 32 + 31); x.stroke();
          x.strokeStyle = 'rgba(255,220,180,.05)'; x.lineWidth = 1;
          x.beginPath(); x.moveTo(0, i * 32 + 8); x.lineTo(w, i * 32 + 8); x.stroke();
        }
      } else if (kind === 'grass') {
        x.fillStyle = '#1C3327'; x.fillRect(0, 0, w, h);
        for (let i = 0; i < 1400; i++) {
          x.fillStyle = ['#254534', '#172B20', '#2C513C'][i % 3];
          x.globalAlpha = 0.5 + Math.random() * 0.5;
          x.fillRect(Math.random() * w, Math.random() * h, 2, 3);
        }
        x.globalAlpha = 1;
      } else {
        x.fillStyle = '#3A3E45'; x.fillRect(0, 0, w, h);
        for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
          x.fillStyle = (i + j) % 2 ? '#464B53' : '#333840';
          x.fillRect(i * 64 + 1, j * 64 + 1, 62, 62);
          x.strokeStyle = 'rgba(0,0,0,.5)'; x.lineWidth = 2;
          x.strokeRect(i * 64 + 1, j * 64 + 1, 62, 62);
          for (let k = 0; k < 14; k++) {
            x.fillStyle = 'rgba(255,255,255,.03)';
            x.fillRect(i * 64 + Math.random() * 60, j * 64 + Math.random() * 60, 2, 2);
          }
        }
      }
    }, 256, 256, 8);
  }
  function glassTexture() {
    return tex(function (x, w, h) {
      x.clearRect(0, 0, w, h);
      const cols = ['#7E4E9C', '#C1903F', '#4E7E9C', '#B05A45', '#5C8E6A', '#B07CC0'];
      const cw = w / 4, ch = h / 6;
      for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) {
        x.fillStyle = cols[(i + j * 2) % cols.length];
        x.globalAlpha = 0.88;
        x.fillRect(i * cw + 3, j * ch + 3, cw - 6, ch - 6);
      }
      x.globalAlpha = 1;
      x.strokeStyle = 'rgba(10,8,14,.92)'; x.lineWidth = 7;
      for (let i = 0; i <= 4; i++) { x.beginPath(); x.moveTo(i * cw, 0); x.lineTo(i * cw, h); x.stroke(); }
      for (let j = 0; j <= 6; j++) { x.beginPath(); x.moveTo(0, j * ch); x.lineTo(w, j * ch); x.stroke(); }
      x.strokeStyle = '#FFE6B0'; x.lineWidth = 5; x.globalAlpha = 0.9;
      x.beginPath(); x.moveTo(w / 2, 8); x.lineTo(w / 2, h - 8); x.moveTo(w / 2 - 52, h * 0.34); x.lineTo(w / 2 + 52, h * 0.34); x.stroke();
    }, 256, 384, 1);
  }
  function roseTexture(color) {
    return tex(function (x, w, h) {
      x.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2, R = w / 2 - 4;
      const g = x.createRadialGradient(cx, cy, 4, cx, cy, R);
      g.addColorStop(0, '#FFF6E4'); g.addColorStop(0.35, color); g.addColorStop(1, hexA(color, 0.15));
      x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R, 0, TAU); x.fill();
      x.strokeStyle = 'rgba(16,12,24,.9)'; x.lineWidth = 6;
      [0.34, 0.62, 0.9].forEach(function (k) { x.beginPath(); x.arc(cx, cy, R * k, 0, TAU); x.stroke(); });
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU;
        x.beginPath(); x.moveTo(cx + Math.cos(a) * R * 0.3, cy + Math.sin(a) * R * 0.3);
        x.lineTo(cx + Math.cos(a) * R * 0.92, cy + Math.sin(a) * R * 0.92); x.stroke();
      }
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU + 0.2;
        x.fillStyle = 'rgba(255,240,210,.5)';
        x.beginPath(); x.arc(cx + Math.cos(a) * R * 0.62, cy + Math.sin(a) * R * 0.62, R * 0.1, 0, TAU); x.fill();
      }
      x.fillStyle = 'rgba(255,250,235,.85)';
      x.beginPath(); x.arc(cx, cy, R * 0.14, 0, TAU); x.fill();
    }, 256, 256, 1);
  }
  const labelMats = [];
  function labelTexture(text, accent) {
    const t = String(text || '').slice(0, 12);
    const c = makeCanvas(320, 64), x = c.getContext('2d');
    x.font = '700 30px "Pretendard Variable","Apple SD Gothic Neo",system-ui,sans-serif';
    const tw = Math.min(272, x.measureText(t).width + 24);
    const cw = Math.max(96, tw + 36);
    const c2 = makeCanvas(cw, 64), y = c2.getContext('2d');
    const r = 18;
    y.beginPath();
    y.moveTo(8 + r, 8); y.arcTo(c2.width - 8, 8, c2.width - 8, 56, r); y.arcTo(c2.width - 8, 56, 8, 56, r);
    y.arcTo(8, 56, 8, 8, r); y.arcTo(8, 8, c2.width - 8, 8, r); y.closePath();
    y.fillStyle = 'rgba(7,7,11,.72)'; y.fill();
    y.strokeStyle = accent || 'rgba(240,192,112,.6)'; y.lineWidth = 2; y.stroke();
    y.font = '700 29px "Pretendard Variable","Apple SD Gothic Neo",system-ui,sans-serif';
    y.fillStyle = '#FFFFFF'; y.textAlign = 'center'; y.textBaseline = 'middle';
    y.fillText(t, c2.width / 2, 34, c2.width - 24);
    const tx = new THREE.CanvasTexture(c2);
    tx.colorSpace = THREE.SRGBColorSpace;
    ownedTex.add(tx);
    const mat = new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, depthTest: true });
    ownedMats.add(mat);
    return mat;
  }
  function nameSprite(text, accent, h) {
    const mat = labelTexture(text, accent);
    const s = new THREE.Sprite(mat);
    const H = h || 0.24;
    const img = mat.map.image;
    s.scale.set(H * (img.width / img.height), H, 1);
    s.center.set(0.5, 0);
    return s;
  }

  /* ---------- state ---------- */
  const st = {
    key: 'temple', paused: false, ready: false, inside: false,
    player: { x: 0, z: 5.4, rot: Math.PI, speed: 0, phase: 0, target: null },
    keys: Object.create(null), stick: { x: 0, y: 0 },
    yaw: 0, pitch: 0.40, pitchEff: 0.40, dist: 5.6, curDist: 5.6,
    camPos: new THREE.Vector3(0, 3.9, 8.2), camTarget: new THREE.Vector3(0, 1.70, 2.6),
    npcs: [], wishItems: [], wishSlots: [], wishMap: new Map(), flashMap: new Map(),
    ritualGroup: null, ritualPos: new THREE.Vector3(), spotPos: new THREE.Vector3(),
    nearSpot: false, time: 0, frames: 0, fpsT: 0, fps: 60, quality: 1,
    pickables: [], occluders: [], colliders: [], rects: [], tickers: [],
    spotMesh: null, inspect: null, bubbles: []
  };
  let pickRoots = st.pickables;

  const player = { root: null, nodes: null, parts: null, halo: null };

  /* ---------- build helpers ---------- */
  function clearGroup(g) {
    g.traverse(function (o) {
      if (o.isMesh && ownedGeos.has(o.geometry)) { o.geometry.dispose(); ownedGeos.delete(o.geometry); }
      if (o.material && ownedMats.has(o.material)) {
        if (o.material.map && ownedTex.has(o.material.map)) { o.material.map.dispose(); ownedTex.delete(o.material.map); }
        o.material.dispose(); ownedMats.delete(o.material);
      }
    });
    while (g.children.length) g.remove(g.children[0]);
  }
  function resetWorld() {
    clearGroup(world);
    clearGroup(wishGroup);
    clearGroup(fxGroup);
    while (actorGroup.children.length) actorGroup.remove(actorGroup.children[0]);
    st.npcs.forEach(function (n) { if (n.bubble && n.bubble.parentNode) n.bubble.parentNode.removeChild(n.bubble); });
    st.npcs = [];
    st.wishItems = []; st.wishSlots = []; st.wishMap.clear(); st.flashMap.clear();
    st.pickables = []; pickRoots = st.pickables;
    st.colliders = []; st.rects = []; st.occluders = []; st.tickers = [];
    st.ritualGroup = null; st.spotMesh = null; st.bubbles = [];
    ownedGeos.forEach(function (g) { g.dispose(); });
    ownedGeos.clear();
    ownedMats.forEach(function (m) { if (m.map && ownedTex.has(m.map)) { m.map.dispose(); ownedTex.delete(m.map); } m.dispose(); });
    ownedMats.clear();
    ownedTex.forEach(function (t) { t.dispose(); });
    ownedTex.clear();
  }
  function addTicker(fn) { st.tickers.push(fn); }

  function ground(r, color, kind, y) {
    const t = floorTexture(kind || 'stone');
    const mat = new THREE.MeshStandardMaterial({ map: t, color: color, roughness: 0.96, metalness: 0 });
    ownedMats.add(mat);
    const m = new THREE.Mesh(G.circle, mat);
    m.scale.set(r, r, 1);
    m.rotation.x = -Math.PI / 2;
    m.position.y = y == null ? 0 : y;
    m.receiveShadow = shadows;
    world.add(m);
    return m;
  }
  function flatTex(mat, w, d, x, y, z) {
    const m = new THREE.Mesh(G.plane, mat);
    m.scale.set(w, d, 1); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z);
    m.receiveShadow = shadows; world.add(m); return m;
  }
  function scatter(n, radius, color, size) {
    const geo = new THREE.IcosahedronGeometry(1, 0);
    ownedGeos.add(geo);
    const inst = new THREE.InstancedMesh(geo, M(color, { flat: true, rough: 1 }), n);
    const d = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, r = 2 + Math.random() * radius;
      d.position.set(Math.cos(a) * r, 0.02, Math.sin(a) * r * 0.85);
      d.scale.set(0.08 + Math.random() * 0.2, 0.05 + Math.random() * 0.13, 0.08 + Math.random() * 0.2);
      d.rotation.set(Math.random(), Math.random() * TAU, Math.random());
      d.updateMatrix(); inst.setMatrixAt(i, d.matrix);
    }
    inst.receiveShadow = shadows;
    world.add(inst);
    return inst;
  }
  function roofGeometry(span, width, rise) {
    const shape = new THREE.Shape();
    shape.moveTo(-span / 2, -0.42);
    shape.quadraticCurveTo(-span / 4, rise * 0.4, 0, rise - 0.3);
    shape.quadraticCurveTo(span / 4, rise * 0.4, span / 2, -0.42);
    shape.lineTo(span / 2, -0.1);
    shape.quadraticCurveTo(span / 4, rise * 0.5, 0, rise);
    shape.quadraticCurveTo(-span / 4, rise * 0.5, -span / 2, -0.1);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false, curveSegments: 12 });
    geo.translate(0, 0, -width / 2);
    geo.rotateY(Math.PI / 2);
    ownedGeos.add(geo);
    return geo;
  }
  function archShape(w, h) {
    const s = new THREE.Shape();
    const hw = w / 2, spring = h - hw * 1.35;
    s.moveTo(-hw, 0); s.lineTo(-hw, spring);
    s.quadraticCurveTo(-hw * 0.62, h * 0.94, 0, h);
    s.quadraticCurveTo(hw * 0.62, h * 0.94, hw, spring);
    s.lineTo(hw, 0); s.lineTo(-hw, 0);
    return s;
  }
  function archGeo(w, h) {
    const g = new THREE.ShapeGeometry(archShape(w, h), 14);
    ownedGeos.add(g);
    return g;
  }
  function windowPane(parent, color, w, h, x, y, z, ry) {
    const m = new THREE.Mesh(G.plane, M(color, { basic: true, opacity: 0.92, side: 'both' }));
    m.scale.set(w, h, 1); m.position.set(x, y, z); m.rotation.y = ry || 0;
    parent.add(m);
    return m;
  }
  function candle(parent, x, y, z, color, scale) {
    const s = scale || 1;
    const g = new THREE.Group();
    g.position.set(x, y, z);
    parent.add(g);
    mesh(g, G.cyl, M('#F2E6C8', { rough: 0.6 }), 0.045 * s, 0.22 * s, 0.045 * s, 0, 0.11 * s, 0);
    const flame = mesh(g, G.cone, M('#FFE9B8', { basic: true }), 0.026 * s, 0.1 * s, 0.026 * s, 0, 0.29 * s, 0);
    const gl = glow(g, color || '#FFC46B', 0.55 * s, 0.75, 0, 0.3 * s, 0);
    addTicker(function (t) {
      const f = 0.86 + Math.sin(t * 7.7 + x * 3 + z) * 0.1 + Math.sin(t * 4.3 + z) * 0.05;
      flame.scale.y = 0.1 * s * f;
      gl.material.opacity = 0.55 + f * 0.3;
    });
    return g;
  }

  /* ---------- character ---------- */
  function buildCharacter(parts, opt) {
    opt = opt || {};
    const p = Object.assign({}, P.DEFAULTS, parts || {});
    const sp = clampInt(p.species, P.SPECIES.length);
    const human = sp === 0;
    const sk = human ? P.SKINS[clampInt(p.skin, P.SKINS.length)] : P.FURS[clampInt(p.skin, P.FURS.length)];
    const skin = sk.base, skinShade = sk.shade || sk.base;
    const topItem = P.TOPS[clampInt(p.top, P.TOPS.length)];
    const botItem = P.BOTTOMS[clampInt(p.bottom, P.BOTTOMS.length)];
    const shoeItem = P.SHOES[clampInt(p.shoes, P.SHOES.length)];
    const topC = solid(topItem.swatch, '#6E727E');
    const botC = solid(botItem.swatch, '#3A4150');
    const shoeC = solid(shoeItem.swatch, '#2A2A30');
    const hairC = solid((P.HAIR_COLORS[clampInt(p.hairColor, P.HAIR_COLORS.length)] || {}).base, '#1A1416');
    const hatIdx = clampInt(p.hat, P.HATS.length), glsIdx = clampInt(p.glasses, P.GLASSES.length), bagIdx = clampInt(p.bag, P.BAGS.length);
    const skirt = p.bottom === 1 || p.bottom === 2;
    const sleeveC = p.top === 8 ? '#E7E2D4' : (p.top === 6 ? '#EFE9DA' : topC);
    const eyeC = (P.SPECIES[sp] && P.SPECIES[sp].eye) || '#241C20';

    const root = new THREE.Group();
    root.scale.setScalar((opt.scale || 1) * 1.12);
    const hips = new THREE.Group(); hips.position.y = 0.86; root.add(hips);
    const per = { material: M, shadow: opt.shadow !== false };

    // pelvis + legs
    B(hips, botC, 0.34, 0.18, 0.23, 0, 0, 0, { flat: true });
    const legL = new THREE.Group(); legL.position.set(-0.105, 0, 0); hips.add(legL);
    const legR = new THREE.Group(); legR.position.set(0.105, 0, 0); hips.add(legR);
    [legL, legR].forEach(function (leg) {
      const legC = skirt ? skin : botC;
      Cy(leg, legC, 0.075, 0.7, 0, -0.35, 0);
      S(leg, legC, 0.078, 0, 0, 0, { sy: 0.078, sz: 0.078 });
      B(leg, shoeC, 0.15, 0.085, 0.26, 0, -0.725, 0.045);
    });
    if (skirt) {
      mesh(hips, G.cylTi, M(botC, { flat: true }), 0.19, 0.42, 0.19, 0, -0.19, 0);
    }
    // torso
    const torso = new THREE.Group(); torso.position.y = 0.02; hips.add(torso);
    B(torso, topC, 0.4, 0.5, 0.23, 0, 0.28, 0, { flat: true });
    if (p.top === 0) { S(torso, topC, 0.16, 0, 0.53, -0.12, { sy: 0.11, sz: 0.1 }); }
    if (p.top === 2) {
      B(torso, '#EFE2CE', 0.1, 0.34, 0.02, -0.07, 0.42, 0.12, { rz: 0.34 });
      B(torso, '#B8445A', 0.1, 0.06, 0.03, 0.06, 0.36, 0.13, { rz: -0.2 });
    }
    if (p.top === 3) { B(torso, '#5C4A38', 0.42, 0.05, 0.245, 0, 0.17, 0); }
    if (p.top === 7) { B(torso, topC, 0.44, 0.52, 0.25, 0, -0.25, 0, { flat: true }); B(torso, '#22262E', 0.45, 0.05, 0.26, 0, 0.14, 0); }
    if (p.top === 8) { B(torso, '#E7E2D4', 0.4, 0.06, 0.24, 0, 0.5, 0); }
    // arms
    const armL = new THREE.Group(); armL.position.set(-0.235, 0.47, 0); torso.add(armL);
    const armR = new THREE.Group(); armR.position.set(0.235, 0.47, 0); torso.add(armR);
    [armL, armR].forEach(function (arm) {
      Cy(arm, sleeveC, 0.055, 0.52, 0, -0.26, 0);
      S(arm, human ? skin : skin, 0.058, 0, -0.54, 0, { sy: 0.06, sz: 0.055 });
    });
    Cy(torso, skin, 0.055, 0.09, 0, 0.57, 0);
    // head
    const head = new THREE.Group(); head.position.set(0, 0.72, 0); torso.add(head);
    const hr = human ? 0.17 : 0.19;
    S(head, skin, hr, 0, 0.02, 0, { sy: human ? 0.185 : 0.19, sz: hr * 0.98 });
    // face
    const eyeY = 0.02, eyeZ = hr * 0.93;
    const faceIdx = clampInt(p.face, 5);
    const eyeH = faceIdx === 3 ? 0.008 : (faceIdx === 4 ? 0.032 : 0.024);
    const eyeW = faceIdx === 2 ? 0.03 : 0.023;
    S(head, eyeC, eyeW, -0.062, eyeY, eyeZ, { sy: eyeH, sz: 0.012 });
    if (faceIdx !== 2) S(head, eyeC, eyeW, 0.062, eyeY, eyeZ, { sy: eyeH, sz: 0.012 });
    else B(head, eyeC, 0.026, 0.006, 0.008, 0.062, eyeY, eyeZ);
    const mouth = mesh(head, G.torusHalf, M('#8A4A48', { rough: 0.7 }), 0.04, 0.04, 0.04, 0, -0.055, hr * 0.9, { rz: Math.PI });
    if (faceIdx === 1) mouth.scale.set(0.055, 0.055, 0.055);
    if (!human) {
      // muzzle / nose / whiskers / cheeks
      S(head, skinShade, 0.095, 0, -0.055, hr * 0.82, { sy: 0.075, sz: 0.06 });
      S(head, '#3A2A2E', 0.026, 0, -0.028, hr * 1.02, { sy: 0.02, sz: 0.02 });
      const wc = '#4A3A32';
      [-1, 1].forEach(function (s) {
        B(head, wc, 0.09, 0.004, 0.004, s * 0.13, -0.05, hr * 0.86, { rz: s * 0.16 });
        B(head, wc, 0.075, 0.004, 0.004, s * 0.125, -0.075, hr * 0.84, { rz: s * 0.32 });
        S(head, '#F0A6AC', 0.032, s * 0.105, -0.015, hr * 0.72, { sy: 0.022, sz: 0.008, basic: true, opacity: 0.55 });
      });
    }
    // ears
    const earC = skin, earIn = '#F2A6AE';
    if (sp === 1) { // cheese cat
      [-1, 1].forEach(function (s) {
        Co(head, earC, 0.085, 0.15, s * 0.115, 0.15, -0.01, { rz: s * -0.18 });
        Co(head, earIn, 0.045, 0.09, s * 0.112, 0.145, 0.005, { rz: s * -0.18, basic: true, opacity: 0.85 });
      });
    } else if (sp === 2) { // white puppy
      [-1, 1].forEach(function (s) {
        S(head, skinShade, 0.06, s * 0.165, 0.02, -0.01, { sy: 0.13, sz: 0.035, rz: s * 0.5 });
      });
    } else if (sp === 3) { // tiger
      [-1, 1].forEach(function (s) {
        S(head, earC, 0.075, s * 0.13, 0.15, 0, { sy: 0.065, sz: 0.03 });
        S(head, '#3A2418', 0.045, s * 0.13, 0.15, 0.012, { sy: 0.04, sz: 0.02 });
      });
      for (let i = 0; i < 3; i++) {
        B(head, '#3A2418', 0.03, 0.008, 0.06, 0, 0.13 - i * 0.045, 0.155, { rz: 0.2 });
      }
      [-1, 1].forEach(function (s) {
        B(head, '#3A2418', 0.05, 0.008, 0.02, s * 0.15, 0.05, 0.09, { ry: s * 0.6 });
      });
    } else if (sp === 4) { // moon rabbit
      [-1, 1].forEach(function (s) {
        S(head, earC, 0.055, s * 0.075, 0.29, -0.01, { sy: 0.19, sz: 0.035, rz: s * 0.08 });
        S(head, earIn, 0.03, s * 0.075, 0.29, 0.012, { sy: 0.14, sz: 0.02, basic: true, opacity: 0.8 });
      });
    } else if (sp === 5) { // baby fox
      [-1, 1].forEach(function (s) {
        Co(head, earC, 0.08, 0.18, s * 0.12, 0.16, 0, { rz: s * -0.12 });
        Co(head, '#3A2418', 0.045, 0.08, s * 0.12, 0.205, 0.004, { rz: s * -0.12 });
      });
    }
    // hair (human)
    const hairGroup = new THREE.Group(); head.add(hairGroup);
    if (human) {
      const hs = clampInt(p.hair, P.HAIRS.length);
      mesh(hairGroup, G.hairCap, M(hairC, { rough: 0.72 }), hr * 1.07, hr * 1.09, hr * 1.07, 0, 0.015, 0, { rx: -0.16 });
      if (hs === 0) {
        S(hairGroup, hairC, 0.14, 0, -0.18, -0.075, { sy: 0.24, sz: 0.09 });
        [-1, 1].forEach(function (s) { Cy(hairGroup, hairC, 0.042, 0.3, s * 0.13, -0.13, -0.02); });
      } else if (hs === 1) {
        S(hairGroup, hairC, 0.17, 0, -0.18, -0.08, { sy: 0.26, sz: 0.11 });
        [-1, 1].forEach(function (s) { Cy(hairGroup, hairC, 0.05, 0.34, s * 0.15, -0.15, -0.01, { rz: s * 0.08 }); });
      } else if (hs === 2) {
        S(hairGroup, hairC, 0.185, 0, -0.06, -0.05, { sy: 0.15, sz: 0.16 });
      } else if (hs === 3) {
        S(hairGroup, hairC, 0.085, 0, 0.2, -0.09, { sy: 0.09, sz: 0.09 });
        Cy(hairGroup, hairC, 0.05, 0.3, 0, 0.05, -0.19, { rx: 0.85 });
      } else if (hs === 4) {
        S(hairGroup, hairC, 0.09, 0, 0.16, -0.05, { sy: 0.09, sz: 0.09 });
      } else if (hs === 6) {
        [-1, 1].forEach(function (s) { S(hairGroup, hairC, 0.07, s * 0.13, 0.13, -0.05); });
      }
    }
    // hat
    const hatItem = P.HATS[hatIdx];
    if (hatIdx !== 5) {
      const hc = solid(hatItem.swatch, '#2A2A32');
      if (hatIdx === 0) {
        mesh(head, G.hairCap, M(hc, { rough: 0.8 }), hr * 1.1, hr * 0.75, hr * 1.1, 0, 0.045, -0.01);
        B(head, hc, 0.29, 0.018, 0.14, 0, 0.055, hr * 0.78, { rx: -0.16 });
      } else if (hatIdx === 1) {
        S(head, hc, hr * 1.06, 0, 0.1, 0, { sy: hr * 0.85, sz: hr * 1.05 });
        S(head, '#D8D2C4', 0.05, 0, 0.28, 0);
      } else if (hatIdx === 2) {
        Cy(head, '#141418', hr * 1.7, 0.02, 0, 0.16, 0);
        Cy(head, '#141418', hr * 0.62, 0.11, 0, 0.21, 0);
        Cy(head, '#C9A227', hr * 0.66, 0.02, 0, 0.17, 0);
      } else if (hatIdx === 3) {
        S(head, hc, hr * 1.1, 0.02, 0.15, 0, { sy: 0.055, sz: hr * 1.05, rz: -0.12 });
      } else if (hatIdx === 4) {
        mesh(head, G.torus, M(hc, { rough: 0.5, metal: 0.4 }), hr * 1.12, hr * 1.12, hr * 1.12, 0, 0.04, 0, { rx: Math.PI / 2 });
        [-1, 1].forEach(function (s) { Cy(head, hc, 0.052, 0.05, s * hr * 1.06, 0.02, 0, { rz: Math.PI / 2 }); });
      }
    }
    // glasses
    if (glsIdx !== 4) {
      const gc = solid((P.GLASSES[glsIdx] || {}).swatch, '#2A211C');
      [-1, 1].forEach(function (s) {
        mesh(head, G.torus, M(gc, { rough: 0.4, metal: 0.3 }), 0.052, 0.045, 0.052, s * 0.066, 0.02, hr * 0.95);
      });
      B(head, gc, 0.035, 0.008, 0.01, 0, 0.03, hr * 0.97);
    }
    // bag
    if (bagIdx !== 5) {
      const bc = solid((P.BAGS[bagIdx] || {}).swatch, '#7A5A3C');
      B(torso, bc, 0.13, 0.16, 0.06, 0.235, -0.02, 0.02, { rz: -0.08 });
      B(torso, '#2A2620', 0.02, 0.44, 0.02, 0.1, 0.24, 0.1, { rz: -0.42 });
    }
    // tail (animals)
    let tail = null;
    if (!human) {
      tail = new THREE.Group(); tail.position.set(0, -0.02, -0.13); hips.add(tail);
      if (sp === 1) { mesh(tail, G.torusCurl, M(skin, { rough: 0.9 }), 0.2, 0.2, 0.2, 0, 0.16, -0.08, { rx: Math.PI / 2 }); }
      else if (sp === 2) { Co(tail, skin, 0.05, 0.16, 0, 0.1, -0.08, { rx: -0.6 }); }
      else if (sp === 3) {
        Cy(tail, skin, 0.035, 0.46, 0, 0.2, -0.1, { rx: -0.5 });
        [0.1, 0.22, 0.34].forEach(function (y) { mesh(tail, G.torus, M('#3A2418', { rough: 0.9 }), 0.045, 0.045, 0.045, 0, y, -0.1 - y * 0.4, { rx: 1.1 }); });
      }
      else if (sp === 4) { S(tail, '#FFF6EC', 0.075, 0, 0.05, -0.1); }
      else if (sp === 5) {
        mesh(tail, G.cap, M(skin, { rough: 0.95 }), 0.19, 0.34, 0.19, 0, 0.16, -0.2, { rx: -0.7 });
        S(tail, '#FFF6EC', 0.07, 0, 0.34, -0.32);
      }
    }
    // soft shadow blob
    const sh = new THREE.Mesh(G.circle, M('#000000', { basic: true, opacity: 0.34, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2;
    sh.scale.set(0.42, 0.3, 1);
    sh.position.y = 0.012;
    root.add(sh);

    return { root: root, nodes: { hips: hips, torso: torso, head: head, armL: armL, armR: armR, legL: legL, legR: legR, tail: tail }, height: 1.8, phase: Math.random() * 10 };
  }

  function poseCharacter(ch, t, dt, speed, nod) {
    const n = ch.nodes;
    if (!n) return;
    const s = clamp(speed / 2.4, 0, 1);
    ch.phase += dt * (3.2 + speed * 2.6);
    const sw = Math.sin(ch.phase), co = Math.cos(ch.phase);
    n.legL.rotation.x = sw * 0.62 * s;
    n.legR.rotation.x = -sw * 0.62 * s;
    n.armL.rotation.x = -sw * 0.55 * s;
    n.armR.rotation.x = sw * 0.55 * s;
    n.armL.rotation.z = 0.09 + Math.abs(sw) * 0.05 * s;
    n.armR.rotation.z = -0.09 - Math.abs(sw) * 0.05 * s;
    n.hips.position.y = 0.86 + Math.abs(co) * 0.045 * s;
    n.torso.rotation.z = sw * 0.035 * s;
    n.torso.rotation.x = -0.05 * s;
    const breathe = 1 + Math.sin(t * 1.5 + ch.phase * 0.1) * 0.008 * (1 - s);
    n.torso.scale.y = breathe;
    n.head.rotation.x = nod ? Math.sin(t * 2.4) * 0.16 : (Math.sin(t * 1.1 + ch.phase) * 0.02);
    n.head.rotation.y = nod ? Math.sin(t * 0.9) * 0.2 : 0;
    if (n.tail) {
      n.tail.rotation.z = Math.sin(t * 2.2 + ch.phase) * 0.35;
      n.tail.rotation.x = Math.sin(t * 1.7 + ch.phase) * 0.12;
    }
  }

  /* ---------- wish props ---------- */
  function wishProp(kind, color) {
    const g = new THREE.Group();
    if (kind === 'lantern') {
      Cy(g, '#2A2018', 0.006, 0.34, 0, -0.17, 0);
      S(g, color, 0.19, 0, -0.46, 0, { sy: 0.24, sz: 0.19, basic: true, fog: false });
      Cy(g, '#8C5A1F', 0.07, 0.03, 0, -0.27, 0);
      Cy(g, '#8C5A1F', 0.06, 0.03, 0, -0.65, 0);
      Cy(g, '#B07A2C', 0.012, 0.1, 0, -0.72, 0);
      glow(g, '#FFB648', 0.95, 0.55, 0, -0.46, 0);
    } else if (kind === 'candle') {
      Cy(g, '#8A7346', 0.07, 0.03, 0, 0, 0);
      Cy(g, '#F6EBD4', 0.045, 0.22, 0, 0.13, 0);
      Co(g, '#FFE9B8', 0.028, 0.11, 0, 0.28, 0, { basic: true });
      glow(g, '#FFC46B', 0.6, 0.7, 0, 0.3, 0);
    } else if (kind === 'ribbon') {
      const m1 = new THREE.Mesh(G.plane, M(color, { rough: 0.9, side: 'both', emissive: color, ei: 0.25 }));
      m1.scale.set(0.2, 0.86, 1); m1.position.set(0, -0.45, 0);
      g.add(m1);
      const m2 = new THREE.Mesh(G.plane, M(color, { rough: 0.9, side: 'both', opacity: 0.92, emissive: color, ei: 0.2 }));
      m2.scale.set(0.07, 0.72, 1); m2.position.set(0.13, -0.4, 0.01); m2.rotation.z = 0.14;
      g.add(m2);
      S(g, '#F2D39A', 0.05, 0, 0, 0.01, { sy: 0.04, sz: 0.04 });
      B(g, '#FFF3D8', 0.12, 0.16, 0.008, 0, -0.78, 0.02);
      glow(g, color, 0.9, 0.35, 0, -0.35, 0);
    } else {
      // bead strand / stone token
      S(g, color, 0.09, 0, 0, 0);
    }
    return g;
  }

  /* =======================  TEMPLE  ======================= */
  function buildTemple() {
    const A = '#F0C070';
    ground(26, '#C6D0DC', 'stone', 0);
    scatter(mobile ? 18 : 30, 12, '#3A4046');
    // far hills
    for (let i = 0; i < 7; i++) {
      const a = -0.3 - i * 0.4;
      S(world, '#0A1016', 1, Math.cos(a) * 34, 0.6, Math.sin(a) * 30 - 12, { sy: 5.5, sz: 7, shadow: false });
    }
    const hall = new THREE.Group(); world.add(hall);
    B(hall, '#3C3F45', 12, 0.42, 7.8, 0, 0.21, -8.6); // platform
    B(hall, '#5A4030', 10.2, 0.12, 6.2, 0, 0.45, -8.6); // wood floor (interior)
    B(hall, '#33241A', 10.6, 3.0, 0.3, 0, 1.95, -11.6); // back wall
    B(hall, '#33241A', 0.3, 3.0, 6.2, -5.3, 1.95, -8.6);
    B(hall, '#33241A', 0.3, 3.0, 6.2, 5.3, 1.95, -8.6);
    st.occluders.push(hall.children[2], hall.children[3], hall.children[4]);
    // steps
    [0, 1, 2].forEach(function (i) {
      B(hall, '#2E3034', 8 - i * 0.9, 0.13, 0.5, 0, 0.36 - i * 0.12, -4.85 - i * 0.5);
    });
    // paper windows
    [-1, 1].forEach(function (s) {
      for (let i = 0; i < 2; i++) {
        const z = -6.7 - i * 3.4;
        windowPane(hall, '#FFD49A', 3.0, 1.7, s * 5.13, 2.05, z, s * Math.PI / 2);
        for (let k = -1; k <= 1; k++) B(hall, '#33231A', 0.05, 1.75, 0.05, s * 5.1, 2.05, z + k * 0.95, { shadow: false });
        B(hall, '#33231A', 0.05, 0.05, 3.05, s * 5.1, 2.05, z, { shadow: false });
        glow(hall, '#FFC46B', 2.4, 0.2, s * 4.9, 2.05, z);
      }
    });
    // columns
    [[-4.6, -5.6], [-1.55, -5.6], [1.55, -5.6], [4.6, -5.6], [-4.7, -9.6], [4.7, -9.6]].forEach(function (c) {
      Cy(hall, '#33221A', 0.19, 3.1, c[0], 2.0, c[1]);
      st.colliders.push({ x: c[0], z: c[1], r: 0.28 });
    });
    // roof
    const roof = new THREE.Mesh(roofGeometry(8.6, 13.0, 1.85), M('#5A6A80', { rough: 0.8, side: 'both', emissive: '#10161E', ei: 0.6 }));
    roof.position.set(0, 3.55, -8.6); roof.castShadow = shadows; hall.add(roof);
    B(hall, '#4E5763', 13.2, 0.16, 0.3, 0, 5.44, -8.6);
    // rafters under the eave (hanok ceiling)
    for (let i = 0; i < 9; i++) {
      B(hall, '#3A2A1C', 10.4, 0.1, 0.12, 0, 3.1, -5.1 - i * 0.72);
    }
    B(hall, '#4A3524', 10.6, 0.18, 0.24, 0, 3.12, -8.6);
    // eave fascia + upturned corners (hanok silhouette)
    B(hall, '#66748A', 13.4, 0.42, 0.7, 0, 3.22, -4.62, { rx: -0.08 });
    [-1, 1].forEach(function (s) {
      B(hall, '#66748A', 0.5, 0.5, 1.6, s * 6.5, 3.4, -5.2, { rz: s * 0.22, ry: s * 0.3 });
      B(hall, '#FFC46B', 5.4, 0.05, 0.1, s * 3.1, 3.06, -4.3, { basic: true, opacity: 0.75 });
    });
    B(hall, '#FFC46B', 11.2, 0.05, 0.1, 0, 3.06, -4.3, { basic: true, opacity: 0.55 });
    // altar inside
    B(hall, '#3A2419', 3.2, 0.92, 0.8, 0, 0.97, -10.9);
    B(hall, '#5A3420', 3.4, 0.08, 0.9, 0, 1.45, -10.9);
    // moktak + bowl + candles on altar
    S(hall, '#6A4026', 0.17, -0.8, 1.62, -10.9, { sy: 0.12, sz: 0.24, rx: 0.3 });
    S(hall, '#C9992F', 0.12, 0.0, 1.58, -10.9, { sy: 0.05, sz: 0.12, metal: 0.6, rough: 0.4 });
    candle(hall, 0.9, 1.5, -10.9, '#FFC46B', 1);
    candle(hall, 1.15, 1.5, -10.8, '#FFC46B', 0.85);
    // interior warm light
    const lamp = new THREE.PointLight(0xFFB15A, mobile ? 24 : 30, 18, 2);
    lamp.position.set(0, 2.7, -9.2); world.add(lamp);
    glow(hall, '#FFB648', 4.2, 0.32, 0, 2.9, -9.4);
    B(hall, '#FFC46B', 11.6, 0.06, 0.12, 0, 3.36, -5.72, { basic: true, opacity: 0.85 });
    // 염주 (ritual)
    const pedY = 0.36;
    Cy(world, '#2E3136', 1.35, 0.32, 0, 0.16, -3.1);
    Cy(world, '#3A3E44', 1.5, 0.1, 0, 0.01, -3.1);
    const beads = new THREE.Group(); beads.position.set(0, pedY + 0.12, -3.1); world.add(beads);
    const beadMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.45, metalness: 0.35, emissive: new THREE.Color('#3A2408'), emissiveIntensity: 0.5 });
    ownedMats.add(beadMat);
    const beadInst = new THREE.InstancedMesh(G.sph, beadMat, 24);
    beadInst.castShadow = shadows;
    const bd = new THREE.Object3D();
    const cGold = new THREE.Color('#E8B860'), cWood = new THREE.Color('#8A5A2B');
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * TAU;
      const big = i % 6 === 0;
      bd.position.set(Math.cos(a) * 1.02, 0, Math.sin(a) * 1.02);
      bd.scale.setScalar(big ? 0.115 : 0.085);
      bd.updateMatrix();
      beadInst.setMatrixAt(i, bd.matrix);
      beadInst.setColorAt(i, big ? cGold : cWood);
    }
    beadInst.instanceColor.needsUpdate = true;
    beads.add(beadInst);
    // tassel
    S(beads, '#B8445A', 0.1, 1.02, 0.02, 0);
    Cy(beads, '#B8445A', 0.02, 0.3, 1.02, -0.16, 0);
    glow(beads, A, 1.5, 0.28, 0, 0.15, 0);
    beads.userData.ritual = true; beads.userData.label = 'b104';
    st.ritualGroup = beads; st.ritualPos.set(0, 0.6, -3.1);
    st.pickables.push(beads);
    addTicker(function (t) { beads.rotation.y = t * 0.18; beads.position.y = pedY + 0.12 + Math.sin(t * 0.9) * 0.02; });
    // stone lanterns
    [-1, 1].forEach(function (s) {
      const x = s * 7.2, z = -2.6;
      Cy(world, '#2A2D31', 0.42, 0.22, x, 0.11, z);
      Cy(world, '#2A2D31', 0.15, 0.8, x, 0.6, z);
      B(world, '#33373C', 0.5, 0.36, 0.5, x, 1.18, z);
      B(world, '#FFCE86', 0.3, 0.24, 0.3, x, 1.18, z, { basic: true });
      Co(world, '#2A2D31', 0.44, 0.28, x, 1.5, z);
      glow(world, '#FFB648', 2.0, 0.35, x, 1.2, z);
      st.colliders.push({ x: x, z: z, r: 0.4 });
    });
    // pines
    for (let i = 0; i < 7; i++) {
      const a = 0.6 + i * 0.83, r = 12 + (i % 3) * 2.4;
      const x = Math.cos(a) * r, z = Math.sin(a) * r - 4;
      Cy(world, '#1A120D', 0.22, 2.2, x, 1.1, z);
      [0, 1, 2].forEach(function (k) {
        Co(world, k === 2 ? '#12211A' : '#0E1A14', 1.5 - k * 0.35, 2.0, x, 2.4 + k * 1.05, z, { sy: 1.1 });
      });
    }
    // lantern string + wish slots
    const pts = [];
    for (let i = 0; i <= 16; i++) {
      const x = -6.2 + (i / 16) * 12.4;
      const y = 3.42 - 0.42 * (1 - Math.pow(x / 6.2, 2));
      pts.push(new THREE.Vector3(x, y, -4.75));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const lineGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(40));
    ownedGeos.add(lineGeo);
    const line = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0x2A2018 }));
    ownedMats.add(line.material);
    world.add(line);
    // decorative lanterns
    [-5.4, -3.6, 3.6, 5.4].forEach(function (x, i) {
      const p = curve.getPoint((x + 6.2) / 12.4);
      const g = wishProp('lantern', '#E8A94E'); g.position.copy(p); g.scale.setScalar(0.8);
      world.add(g);
      addTicker(function (t) { g.rotation.z = Math.sin(t * 0.9 + i) * 0.08; });
    });
    st.wishSlots = [];
    for (let i = 0; i < 8; i++) {
      const x = -5.8 + i * 1.66;
      const p = curve.getPoint((x + 6.2) / 12.4);
      st.wishSlots.push({ pos: new THREE.Vector3(p.x, p.y, -4.6), kind: 'lantern', rot: 0 });
    }
    // spot marker
    st.spotPos.set(0, 0, -1.2);
    st.spotMesh = addSpotRing(-1.2, A);
    anchorAmbient();
    // sparkle particles + fireflies
    sparkles(90, 0xFFD9A0, 16, -6);
    petals(0);
  }

  function addSpotRing(z, color) {
    const g = new THREE.Group();
    g.position.set(0, 0.03, z);
    const ring = new THREE.Mesh(G.ring, M(color, { basic: true, opacity: 0.55, side: 'both' }));
    ring.rotation.x = -Math.PI / 2;
    ring.scale.set(1.15, 1.15, 1.15);
    g.add(ring);
    const gl = glow(g, color, 2.6, 0.3, 0, 0.1, 0);
    world.add(g);
    addTicker(function (t) {
      const k = 0.92 + Math.sin(t * 2.1) * 0.08;
      ring.scale.set(1.15 * k, 1.15 * k, 1.15);
      ring.material.opacity = 0.32 + Math.sin(t * 2.1) * 0.12 + (st.nearSpot ? 0.2 : 0);
      gl.material.opacity = 0.18 + (st.nearSpot ? 0.18 : 0) + Math.sin(t * 2.1) * 0.05;
    });
    return g;
  }

  /* =======================  CHURCH  ======================= */
  function buildChurch() {
    const A = '#F5C16C';
    ground(26, '#D6C2AE', 'grass', 0);
    scatter(mobile ? 16 : 26, 11, '#4A443C');
    const ch = new THREE.Group(); world.add(ch);
    B(ch, '#4A4038', 11.4, 0.26, 8.6, 0, 0.13, -7.0);
    B(ch, '#6B5138', 9.8, 0.08, 8.2, 0, 0.28, -7.0);
    // side + back walls
    [-1, 1].forEach(function (s) {
      B(ch, '#3E332A', 0.35, 4.4, 7.6, s * 5.0, 2.3, -7.0);
      st.occluders.push(ch.children[ch.children.length - 1]);
    });
    B(ch, '#3E332A', 10.2, 4.4, 0.35, 0, 2.3, -10.8);
    st.occluders.push(ch.children[ch.children.length - 1]);
    // front wall with door
    [-1, 1].forEach(function (s) {
      B(ch, '#3E332A', 2.5, 4.4, 0.35, s * 3.35, 2.3, -3.2);
      st.occluders.push(ch.children[ch.children.length - 1]);
    });
    B(ch, '#3E332A', 4.2, 1.0, 0.35, 0, 4.1, -3.2);
    S(ch, '#FFD9A0', 0.13, 0, 4.72, -3.05, { basic: true });
    glow(ch, '#FFC46B', 2.4, 0.5, 0, 4.72, -3.0);
    B(ch, '#2A1D12', 0.05, 0.5, 0.05, 0, 5.0, -3.05);
    const porch = new THREE.PointLight(0xFFC98A, 10, 9, 2);
    porch.position.set(0, 4.4, -2.4); world.add(porch);
    // arch top of door
    const arch = new THREE.Mesh(G.torusHalf, M('#3A2F26', { rough: 0.9, side: 'both' }));
    arch.scale.set(2.1, 2.1, 0.2); arch.position.set(0, 3.6, -3.2);
    ch.add(arch);
    // roof (gable)
    [-1, 1].forEach(function (s) {
      B(ch, '#4C3A2C', 11.6, 0.22, 4.6, 0, 5.3 + 0, -7.0 + s * 2.0, { rx: s * 0.62 });
    });
    B(ch, '#5A4433', 11.4, 0.3, 0.3, 0, 6.6, -7.0);
    // gable end triangles
    const tri = new THREE.Shape(); tri.moveTo(-5.4, 0); tri.lineTo(5.4, 0); tri.lineTo(0, 2.6); tri.closePath();
    const triGeo = new THREE.ShapeGeometry(tri); ownedGeos.add(triGeo);
    const gf = new THREE.Mesh(triGeo, M('#221912', { rough: 0.9, side: 'both' }));
    gf.position.set(0, 4.5, -3.28); ch.add(gf);
    const gb = gf.clone(); gb.position.z = -10.72; gb.rotation.y = Math.PI; ch.add(gb);
    // steeple + cross
    B(ch, '#3E332A', 2.3, 2.6, 2.3, 0, 7.5, -10.0);
    Co(ch, '#4C3A2C', 1.7, 3.0, 0, 10.2, -10.0);
    B(ch, '#FFE0A8', 0.09, 1.5, 0.09, 0, 11.9, -10.0, { basic: true });
    B(ch, '#FFE0A8', 0.9, 0.09, 0.09, 0, 12.3, -10.0, { basic: true });
    glow(ch, '#FFD79A', 3.2, 0.3, 0, 12.0, -10.0);
    // big stained window at back, above altar
    windowPane(ch, '#000000', 3.4, 4.4, 0, 4.9, -10.58, 0);
    const glassMat = new THREE.MeshBasicMaterial({ map: glassTexture(), transparent: true, side: THREE.DoubleSide, fog: false });
    ownedMats.add(glassMat);
    const glass = new THREE.Mesh(G.plane, glassMat);
    glass.scale.set(3.1, 4.1, 1); glass.position.set(0, 4.9, -10.55);
    ch.add(glass);
    const fw = new THREE.ShapeGeometry(archShape(3.5, 4.5), 12); ownedGeos.add(fw);
    // arch frame around window
    const frame = new THREE.Mesh(fw, M('#3A2F26', { rough: 0.9, side: 'both' }));
    frame.scale.set(1.02, 1.02, 1); frame.position.set(0, 2.6, -10.5); ch.add(frame);
    glow(ch, '#FFD9A0', 5.5, 0.22, 0, 5.0, -10.2);
    // side windows
    [-1, 1].forEach(function (s) {
      for (let i = 0; i < 2; i++) {
        const z = -5.4 - i * 3.2;
        const gm = new THREE.MeshBasicMaterial({ map: glassTexture(), transparent: true, side: THREE.DoubleSide, fog: false, opacity: 0.9 });
        ownedMats.add(gm);
        const w = new THREE.Mesh(G.plane, gm);
        w.scale.set(1.5, 2.4, 1); w.position.set(s * 4.78, 2.7, z); w.rotation.y = -s * Math.PI / 2;
        ch.add(w);
        glow(ch, '#FFD9A0', 2.6, 0.16, s * 4.6, 2.7, z);
      }
    });
    // light shafts
    [-1, 1].forEach(function (s) {
      const beam = new THREE.Mesh(G.cone, M('#FFDFAE', { basic: true, opacity: 0.06, side: 'both', depthWrite: false }));
      beam.scale.set(1.5, 5.5, 1.5);
      beam.position.set(s * 3.4, 3.0, -6.4);
      beam.rotation.z = s * 0.35; beam.rotation.x = 0.2;
      ch.add(beam);
    });
    // altar + glowing cross
    B(ch, '#332A22', 5.4, 0.34, 2.0, 0, 0.45, -9.6);
    B(ch, '#4A3A2A', 3.6, 0.95, 0.85, 0, 1.05, -9.7);
    B(ch, '#EDE4D2', 3.7, 0.06, 0.9, 0, 1.55, -9.7);
    const crossMat = M('#FFE2A6', { emissive: '#FFC46B', ei: 1.1, rough: 0.4, metal: 0.2 });
    const cross = new THREE.Group(); cross.position.set(0, 3.3, -10.3); ch.add(cross);
    mesh(cross, G.box, crossMat, 0.16, 2.2, 0.14, 0, 0, 0);
    mesh(cross, G.box, crossMat, 1.15, 0.16, 0.14, 0, 0.42, 0);
    glow(cross, '#FFD79A', 3.4, 0.5, 0, 0, 0.1);
    cross.userData.ritual = true;
    st.ritualGroup = cross; st.ritualPos.set(0, 3.3, -10.2);
    st.pickables.push(cross);
    // altar candles
    [-1.4, -0.8, 0.8, 1.4].forEach(function (x) { candle(ch, x, 1.58, -9.85, '#FFC46B', 1.1); });
    const lamp = new THREE.PointLight(0xFFB15A, mobile ? 22 : 28, 20, 2);
    lamp.position.set(0, 3.2, -9.2); world.add(lamp);
    const nave = new THREE.PointLight(0xFFC98A, mobile ? 12 : 16, 16, 2);
    nave.position.set(0, 3.4, -5.6); world.add(nave);
    glow(ch, '#FFC46B', 4.0, 0.3, 0, 3.2, -9.8);
    // pews
    for (let r = 0; r < 4; r++) {
      const z = -4.6 - r * 1.35;
      [-1, 1].forEach(function (s) {
        B(ch, '#3A2A1E', 3.0, 0.12, 0.55, s * 2.3, 0.78, z);
        B(ch, '#3A2A1E', 3.0, 0.5, 0.1, s * 2.3, 1.05, z - 0.26);
        st.rects.push({ x: s * 2.3, z: z, w: 3.1, d: 0.7 });
      });
    }
    // wish candle racks (two)
    [-1, 1].forEach(function (s) {
      const x = s * 3.85, z = -4.9;
      B(ch, '#2A2320', 0.9, 0.06, 0.5, x, 0.62, z);
      B(ch, '#2A2320', 0.9, 0.06, 0.5, x, 1.06, z);
      B(ch, '#2A2320', 0.06, 1.1, 0.06, x - 0.4, 0.6, z);
      B(ch, '#2A2320', 0.06, 1.1, 0.06, x + 0.4, 0.6, z);
    });
    for (let i = 0; i < 8; i++) {
      const s = i < 4 ? -1 : 1, k = i % 4;
      st.wishSlots.push({ pos: new THREE.Vector3(s * 3.85 - 0.3 + (k % 2) * 0.6, (k < 2 ? 0.68 : 1.12), -4.9 + (k % 2 ? -0.12 : 0.12)), kind: 'candle', rot: -s * 0.4 });
    }
    st.spotPos.set(0, 0, -2.4);
    st.spotMesh = addSpotRing(-2.4, A);
    anchorAmbient();
    sparkles(80, 0xFFD9A0, 15, 3);
  }

  /* =======================  CATHEDRAL  ======================= */
  function buildCathedral() {
    const A = '#C6B4FF';
    ground(26, '#CFC4E8', 'stone', 0);
    scatter(mobile ? 16 : 26, 12, '#4A4258');
    const c = new THREE.Group(); world.add(c);
    // nave floor
    B(c, '#332E42', 12.6, 0.3, 12.4, 0, 0.15, -8.4);
    B(c, '#4E4666', 11.4, 0.06, 11.6, 0, 0.32, -8.4);
    // side walls + windows
    [-1, 1].forEach(function (s) {
      B(c, '#221E2E', 0.4, 8.0, 11.4, s * 5.9, 4.1, -8.4);
      st.occluders.push(c.children[c.children.length - 1]);
      for (let i = 0; i < 3; i++) {
        const z = -4.6 - i * 3.0;
        windowPane(c, '#7A5FA8', 1.5, 3.2, s * 5.66, 4.4, z, s * Math.PI / 2);
        glow(c, '#B49BE8', 2.8, 0.18, s * 5.4, 4.4, z);
      }
    });
    // back wall (apse) + rose window
    B(c, '#221E2E', 12.2, 8.0, 0.4, 0, 4.1, -14.1);
    st.occluders.push(c.children[c.children.length - 1]);
    const roseMat = new THREE.MeshBasicMaterial({ map: roseTexture('#C6A0FF'), transparent: true, side: THREE.DoubleSide, fog: false });
    ownedMats.add(roseMat);
    const rose = new THREE.Mesh(G.circle, roseMat);
    rose.scale.set(2.1, 2.1, 1); rose.position.set(0, 6.3, -13.86);
    c.add(rose);
    mesh(c, G.torus, M('#3A3358', { rough: 0.8, side: 'both' }), 2.2, 2.2, 0.3, 0, 6.3, -13.84);
    glow(c, '#D9C6FF', 8, 0.3, 0, 6.3, -13.4);
    // facade (front) with door + rose outside
    [-1, 1].forEach(function (s) {
      B(c, '#3C3454', 4.6, 9.0, 0.5, s * 5.1, 4.6, -2.6);
      st.occluders.push(c.children[c.children.length - 1]);
    });
    B(c, '#3C3454', 5.2, 3.0, 0.5, 0, 7.6, -2.6);
    S(c, '#E6D8FF', 0.14, 0, 5.9, -2.9, { basic: true });
    glow(c, '#C6B4FF', 2.8, 0.5, 0, 5.9, -2.8);
    const porch2 = new THREE.PointLight(0xC6B4FF, 12, 10, 2);
    porch2.position.set(0, 5.6, -2.0); world.add(porch2);
    // towers
    [-1, 1].forEach(function (s) {
      B(c, '#3C3454', 2.4, 12.5, 2.4, s * 7.0, 6.4, -2.6);
      Co(c, '#3E3658', 1.8, 4.2, s * 7.0, 14.8, -2.6);
      Co(c, '#3A3358', 0.2, 1.0, s * 7.0, 17.2, -2.6);
    });
    // facade rose (outside)
    const rose2Mat = new THREE.MeshBasicMaterial({ map: roseTexture('#D9B8FF'), transparent: true, side: THREE.DoubleSide, fog: false });
    ownedMats.add(rose2Mat);
    const rose2 = new THREE.Mesh(G.circle, rose2Mat);
    rose2.scale.set(1.7, 1.7, 1); rose2.position.set(0, 7.4, -2.33);
    c.add(rose2);
    glow(c, '#D9C6FF', 6, 0.26, 0, 7.4, -2.1);
    // pointed door arch (open — no filled panel, the nave shows through)
    glow(c, '#C6B4FF', 4.2, 0.18, 0, 3.2, -3.2);
    const arFrame = new THREE.Mesh(G.torusHalf, M('#4A4168', { rough: 0.8, side: 'both' }));
    arFrame.scale.set(2.0, 2.4, 0.25); arFrame.position.set(0, 5.5, -2.55); c.add(arFrame);
    // columns + arches
    for (let i = 0; i < 4; i++) {
      const z = -4.4 - i * 2.9;
      [-1, 1].forEach(function (s) {
        Cy(c, '#3A3450', 0.38, 6.4, s * 4.6, 3.4, z);
        Cy(c, '#4A4168', 0.46, 0.3, s * 4.6, 0.42, z);
        st.colliders.push({ x: s * 4.6, z: z, r: 0.45 });
      });
      const archMesh = new THREE.Mesh(G.torusHalf, M('#3A3450', { rough: 0.85, side: 'both' }));
      archMesh.scale.set(4.6, 2.4, 1); archMesh.position.set(0, 6.6, z);
      archMesh.rotation.z = 0; c.add(archMesh);
    }
    // ceiling
    B(c, '#171422', 12.4, 0.4, 11.8, 0, 8.1, -8.4);
    for (let i = 0; i < 4; i++) {
      B(c, '#2E2942', 11.6, 0.22, 0.22, 0, 7.85, -4.4 - i * 2.9);
    }
    // altar platform + cross
    B(c, '#312B44', 6.4, 0.4, 2.4, 0, 0.55, -12.4);
    B(c, '#4A3E66', 4.2, 0.95, 0.9, 0, 1.25, -12.6);
    B(c, '#EFE6D6', 4.3, 0.06, 0.95, 0, 1.78, -12.6);
    const crossMat = M('#FFF0CF', { emissive: '#E8D2FF', ei: 1.2, rough: 0.4 });
    const cross = new THREE.Group(); cross.position.set(0, 4.6, -13.6); c.add(cross);
    mesh(cross, G.box, crossMat, 0.2, 3.0, 0.18, 0, 0, 0);
    mesh(cross, G.box, crossMat, 1.6, 0.2, 0.18, 0, 0.62, 0);
    glow(cross, '#E6D8FF', 4.6, 0.45, 0, 0.2, 0.2);
    cross.userData.ritual = true;
    st.ritualGroup = cross; st.ritualPos.set(0, 4.6, -13.4);
    st.pickables.push(cross);
    [-2.6, -1.7, 1.7, 2.6].forEach(function (x) { candle(c, x, 1.82, -12.7, '#E6D8FF', 1.25); });
    const lamp = new THREE.PointLight(0xC9B4FF, mobile ? 26 : 34, 22, 2);
    lamp.position.set(0, 4.4, -12.2); world.add(lamp);
    const nave = new THREE.PointLight(0x9F8FE0, mobile ? 16 : 22, 20, 2);
    nave.position.set(0, 5.2, -6.4); world.add(nave);
    // votive stand (ritual second + wish slots)
    const vs = new THREE.Group(); vs.position.set(0, 0, -8.9); c.add(vs);
    B(vs, '#2A2438', 3.0, 0.1, 0.9, 0, 0.5, 0);
    B(vs, '#2A2438', 2.3, 0.1, 0.7, 0, 0.95, 0);
    B(vs, '#2A2438', 1.5, 0.1, 0.5, 0, 1.35, 0);
    for (let i = 0; i < 8; i++) {
      const tier = i % 3, k = (i / 3) | 0;
      const y = 0.58 + tier * 0.42;
      const x = -1.1 + (i % 3) * 1.1 - tier * 0.1;
      st.wishSlots.push({ pos: new THREE.Vector3(x, y, -8.9 + (i % 2 ? 0.16 : -0.16)), kind: 'candle', rot: 0 });
    }
    st.rects.push({ x: 0, z: -8.9, w: 3.3, d: 1.1 });
    // rose light pools on floor
    const pool = new THREE.Mesh(G.circle, M('#B49BE8', { basic: true, opacity: 0.09, side: 'both', depthWrite: false }));
    pool.rotation.x = -Math.PI / 2; pool.scale.set(3.4, 3.4, 1); pool.position.set(0, 0.35, -4.4);
    c.add(pool);
    st.spotPos.set(0, 0, -6.6);
    st.spotMesh = addSpotRing(-6.6, A);
    anchorAmbient();
    sparkles(85, 0xD9C6FF, 16, -3);
  }

  /* =======================  WISH TREE  ======================= */
  function buildTree() {
    const A = '#9FE8C4';
    ground(26, '#BCE3C8', 'grass', 0);
    // garden wall ring with gate
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * TAU;
      if (Math.abs(Math.sin(a)) < 0.22 && Math.cos(a) > 0) continue; // gate toward +z
      const x = Math.cos(a) * 9.6, z = Math.sin(a) * 9.6;
      B(world, '#2A3038', 1.9, 0.7, 0.5, x, 0.35, z, { ry: -a + Math.PI / 2 });
      B(world, '#333A44', 2.0, 0.1, 0.6, x, 0.72, z, { ry: -a + Math.PI / 2 });
    }
    // trunk
    const tree = new THREE.Group(); tree.position.set(0, 0, -5.2); world.add(tree);
    Cy(tree, '#5A4430', 0.55, 1.2, 0, 0.6, 0);
    Cy(tree, '#664B34', 0.42, 4.6, 0, 3.0, 0, { rz: 0.02 });
    Cy(tree, '#71543A', 0.3, 2.0, 0, 5.6, 0);
    // branches
    const branches = [
      [0.9, 4.2, 0.5, 0.9, 0.6], [-0.9, 4.4, 0.3, -1.1, 0.5], [0.2, 4.8, -0.7, 0.4, -1.0],
      [-0.3, 5.2, 0.8, -0.5, 0.9], [0.6, 5.6, -0.4, 0.7, -0.6], [-0.7, 5.0, -0.5, -0.8, -0.7]
    ];
    branches.forEach(function (b) {
      const g = new THREE.Group(); g.position.set(0, b[1], 0); tree.add(g);
      Cy(g, '#6A4E36', 0.12, 2.4, b[0] * 0.5, b[2] * 0.5, b[3] * 0.5, { rx: b[4], rz: b[0] * 0.5 });
    });
    // canopy
    const blobs = mobile ? 20 : 30;
    const canopyMat = new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.95, flatShading: true, emissive: new THREE.Color('#5A2438'), emissiveIntensity: 0.3 });
    ownedMats.add(canopyMat);
    const canopy = new THREE.InstancedMesh(G.sphLo, canopyMat, blobs);
    canopy.castShadow = shadows;
    const cd = new THREE.Object3D();
    const pinks = ['#E58FB0', '#F2A8C4', '#D97FA4', '#F7C2D6'].map(function (c) { return new THREE.Color(c); });
    for (let i = 0; i < blobs; i++) {
      const a = Math.random() * TAU, r = 1.2 + Math.random() * 4.2;
      const y = 4.9 + Math.random() * 2.6;
      const rr = 1.1 + Math.random() * 1.5;
      cd.position.set(Math.cos(a) * r, y, -5.2 + Math.sin(a) * r * 0.9);
      cd.scale.set(rr, rr * 0.86, rr);
      cd.rotation.set(Math.random(), Math.random() * TAU, Math.random());
      cd.updateMatrix();
      canopy.setMatrixAt(i, cd.matrix);
      canopy.setColorAt(i, pinks[i % 4]);
    }
    canopy.instanceColor.needsUpdate = true;
    world.add(canopy);
    glow(world, '#F2A8C4', 12, 0.2, 0, 6.4, -5.2);
    // trunk ritual
    tree.userData.ritual = true;
    st.ritualGroup = tree; st.ritualPos.set(0, 1.4, -4.2);
    st.pickables.push(tree);
    // ribbons on branches
    const anchors = [
      [-2.4, 3.1, -3.0], [2.3, 3.2, -2.9], [-1.2, 2.7, -2.7], [1.1, 3.4, -2.6],
      [-2.9, 2.6, -4.1], [2.8, 2.9, -4.3], [-0.4, 3.6, -3.5], [0.7, 2.5, -3.9]
    ];
    // 가지에 걸리는 작은 영롱한 등 (리본 위치를 밝게 보여 준다)
    anchors.forEach(function (p) {
      glow(world, '#F2A8C4', 0.85, 0.5, p[0], p[1] + 0.35, p[2]);
    });
    st.wishSlots = anchors.map(function (p, i) {
      return { pos: new THREE.Vector3(p[0], p[1], p[2]), kind: 'ribbon', rot: (i % 2 ? 1 : -1) * 0.3 };
    });
    // 장식 리본 (소원 리본이 아닌 분위기용)
    const decoAnchors = [[-3.3, 3.6, -3.9], [3.2, 3.5, -3.7], [-1.9, 4.1, -4.7], [2.1, 3.9, -4.5], [0.2, 4.3, -3.3], [-0.9, 3.3, -5.4]];
    const decoCols = ['#E58FB0', '#8FA8E5', '#8FE5BC', '#E5C98F', '#C78FE5', '#F2A8C4'];
    decoAnchors.forEach(function (p, i) {
      const rb = wishProp('ribbon', decoCols[i % decoCols.length]);
      rb.position.set(p[0], p[1], p[2]);
      rb.scale.setScalar(1.1);
      world.add(rb);
      addTicker(function (t) { rb.rotation.z = Math.sin(t * 0.8 + i) * 0.12; });
    });
    // lantern posts
    for (let i = 0; i < 6; i++) {
      const a = 0.4 + i * 1.02, r = 7.4;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      Cy(world, '#2A2F38', 0.06, 1.5, x, 0.75, z);
      B(world, '#FFD79A', 0.22, 0.26, 0.22, x, 1.6, z, { basic: true });
      Co(world, '#2A2F38', 0.2, 0.16, x, 1.82, z);
      glow(world, '#FFC46B', 1.8, 0.4, x, 1.6, z);
      st.colliders.push({ x: x, z: z, r: 0.22 });
    }
    // bench + stone
    B(world, '#3A2C20', 1.8, 0.12, 0.5, 3.4, 0.45, 1.0);
    B(world, '#3A2C20', 0.12, 0.46, 0.5, 2.6, 0.22, 1.0);
    B(world, '#3A2C20', 0.12, 0.46, 0.5, 4.2, 0.22, 1.0);
    st.rects.push({ x: 3.4, z: 1.0, w: 1.9, d: 0.7 });
    st.spotPos.set(0, 0, -2.6);
    st.spotMesh = addSpotRing(-2.6, A);
    anchorAmbient();
    sparkles(90, 0xD8FFBB, 15, -4);
    petals(120);
  }

  /* ---------- particles ---------- */
  function makePoints(count, color, opts) {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3), col = new Float32Array(count * 3), seed = new Float32Array(count);
    const base = new THREE.Color(color);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * (opts.spread || 24);
      pos[i * 3 + 1] = Math.random() * (opts.height || 8) + 0.3;
      pos[i * 3 + 2] = (Math.random() - 0.5) * (opts.spread || 24);
      col[i * 3] = base.r; col[i * 3 + 1] = base.g; col[i * 3 + 2] = base.b;
      seed[i] = Math.random() * 10;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    ownedGeos.add(geo);
    const mat = new THREE.PointsMaterial({ size: opts.size || 0.09, vertexColors: true, transparent: true, opacity: opts.opacity || 0.9, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true, fog: true });
    ownedMats.add(mat);
    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    fxGroup.add(pts);
    return { pts: pts, geo: geo, pos: pos, col: col, seed: seed, base: base, count: count };
  }
  function sparkles(count, color, spread, zShift) {
    const n = mobile ? Math.round(count * 0.6) : count;
    const p = makePoints(n, color, { spread: spread || 20, height: 7, size: 0.115, opacity: 0.92 });
    p.pts.position.z = zShift || 0;
    addTicker(function (t, dt) {
      const pos = p.pos, col = p.col, base = p.base;
      for (let i = 0; i < n; i++) {
        const j = i * 3;
        pos[j + 1] += dt * (0.09 + (i % 5) * 0.02);
        pos[j] += Math.sin(t * 0.35 + p.seed[i]) * dt * 0.12;
        if (pos[j + 1] > 8.2) pos[j + 1] = 0.2;
        const k = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * 1.9 + p.seed[i] * 3.1));
        col[j] = base.r * k; col[j + 1] = base.g * k; col[j + 2] = base.b * k;
      }
      p.geo.attributes.position.needsUpdate = true;
      p.geo.attributes.color.needsUpdate = true;
    });
  }
  function petals(count) {
    if (!count) return;
    const n = mobile ? Math.round(count * 0.55) : count;
    const p = makePoints(n, '#F7C2D6', { spread: 18, height: 9, size: 0.11, opacity: 0.8 });
    p.pts.material.blending = THREE.NormalBlending;
    addTicker(function (t, dt) {
      const pos = p.pos;
      for (let i = 0; i < n; i++) {
        const j = i * 3;
        pos[j + 1] -= dt * (0.25 + (i % 4) * 0.06);
        pos[j] += Math.sin(t * 0.8 + p.seed[i]) * dt * 0.4;
        pos[j + 2] += Math.cos(t * 0.6 + p.seed[i]) * dt * 0.25;
        if (pos[j + 1] < 0.1) { pos[j + 1] = 7 + Math.random() * 2; pos[j] = (Math.random() - 0.5) * 14; pos[j + 2] = (Math.random() - 0.5) * 14 - 4; }
      }
      p.geo.attributes.position.needsUpdate = true;
    });
  }
  function burst(x, y, z, color, count) {
    const n = mobile ? Math.round(count * 0.6) : count;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    const vel = [];
    const c = new THREE.Color(color);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
      const a = Math.random() * TAU, s = 0.6 + Math.random() * 2.2;
      vel.push(new THREE.Vector3(Math.cos(a) * s, 0.8 + Math.random() * 2.4, Math.sin(a) * s));
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    ownedGeos.add(geo);
    const mat = new THREE.PointsMaterial({ size: 0.14, vertexColors: true, transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
    ownedMats.add(mat);
    const pts = new THREE.Points(geo, mat);
    fxGroup.add(pts);
    let life = 0;
    const tick = function (t, dt) {
      life += dt;
      for (let i = 0; i < n; i++) {
        const j = i * 3;
        vel[i].y -= dt * 2.2;
        pos[j] += vel[i].x * dt; pos[j + 1] += vel[i].y * dt; pos[j + 2] += vel[i].z * dt;
      }
      mat.opacity = Math.max(0, 1 - life / 1.5);
      geo.attributes.position.needsUpdate = true;
      if (life > 1.5) {
        fxGroup.remove(pts); geo.dispose(); mat.dispose();
        const k = st.tickers.indexOf(tick); if (k >= 0) st.tickers.splice(k, 1);
      }
    };
    addTicker(tick);
  }

  /* ---------- wish items + visitors ---------- */
  function setWishesItems(items, myIds) {
    const sig = (items || []).map(function (i) { return i.id; }).join(',') + '|' + st.key;
    if (sig === st.wishSig) return;
    st.wishSig = sig;
    // 이전 소원 아이템의 티커를 먼저 걷어낸다 (재조회 때마다 쌓이지 않게)
    (st.wishTickers || []).forEach(function (fn) {
      const k = st.tickers.indexOf(fn);
      if (k >= 0) st.tickers.splice(k, 1);
    });
    st.wishTickers = [];
    const old = wishGroup.children.slice();
    old.forEach(function (o) { wishGroup.remove(o); });
    // dispose old label textures/materials
    old.forEach(function (o) {
      o.traverse(function (n) {
        if (n.material && ownedMats.has(n.material)) {
          if (n.material.map && ownedTex.has(n.material.map)) { n.material.map.dispose(); ownedTex.delete(n.material.map); }
          n.material.dispose(); ownedMats.delete(n.material);
        }
        if (n.isMesh && ownedGeos.has(n.geometry)) { n.geometry.dispose(); ownedGeos.delete(n.geometry); }
      });
    });
    st.wishMap.clear();
    const list = (items || []).slice(0, st.wishSlots.length);
    st.wishItems = list;
    const accent = THEME[st.key].accent;
    list.forEach(function (it, i) {
      const slot = st.wishSlots[i];
      if (!slot) return;
      const g = new THREE.Group();
      g.position.copy(slot.pos);
      g.rotation.y = slot.rot || 0;
      const prop = wishProp(slot.kind, it.sample ? '#D9C9A8' : accent);
      const colorPick = ['#F0C070', '#F5A96C', '#E8D7B0', '#FFD79A', '#F2C68A', '#EADFC6'][i % 6];
      if (slot.kind !== 'ribbon') {
        prop.traverse(function (n) { if (n.isMesh && n.material && n.material.color) { /* keep prop colors */ } });
      } else {
        const ribbonCols = ['#E58FB0', '#8FA8E5', '#8FE5BC', '#E5C98F', '#C78FE5', '#F2A8C4', '#A8C4F2', '#F2D0A8'];
        prop.children.forEach(function (n) {
          if (n.isMesh && n.material && n.material.color) n.material = M(ribbonCols[i % ribbonCols.length], { rough: 0.9, side: 'both' });
        });
      }
      g.add(prop);
      const isMine = myIds && myIds.indexOf(it.id) >= 0;
      if (isMine) {
        const halo = new THREE.Mesh(G.ring, M('#E2FF00', { basic: true, opacity: 0.75, side: 'both' }));
        halo.rotation.x = -Math.PI / 2;
        halo.scale.set(0.34, 0.34, 1);
        halo.position.y = slot.kind === 'ribbon' ? -0.62 : -0.02;
        g.add(halo);
      }
      const nick = String(it.nickname || it.nick || '익명').slice(0, 10);
      const lab = nameSprite(nick, isMine ? '#E2FF00' : accent, 0.22);
      lab.position.set(0, slot.kind === 'ribbon' ? 0.2 : (slot.kind === 'lantern' ? 0.16 : 0.54), 0);
      g.add(lab);
      g.userData.wish = it;
      g.userData.kind = slot.kind;
      g.userData.phase = Math.random() * 6;
      st.pickables.push(g);
      st.wishMap.set(String(it.id), g);
      wishGroup.add(g);
      const tk = function (t, dt) {
        if (slot.kind === 'lantern' || slot.kind === 'ribbon') {
          g.rotation.z = Math.sin(t * 0.9 + g.userData.phase) * 0.09;
          g.rotation.x = Math.sin(t * 0.7 + g.userData.phase) * 0.05;
        }
        const fl = st.flashMap.get(String(it.id));
        if (fl && fl.t > 0) {
          fl.t -= dt || 0.016;
          const k = 1 + Math.sin(fl.t * 18) * 0.09 * (fl.t / 1.2);
          g.scale.setScalar(k);
        } else if (g.scale.x !== 1) g.scale.setScalar(lerp(g.scale.x, 1, 0.2));
      };
      addTicker(tk);
      st.wishTickers.push(tk);
    });
    buildVisitors(list);
  }

  function buildVisitors(items) {
    st.npcs.forEach(function (n) { if (n.bubble && n.bubble.parentNode) n.bubble.parentNode.removeChild(n.bubble); });
    actorGroup.children.slice().forEach(function (o) {
      if (o === player.root) return;
      disposeChar(o);
      actorGroup.remove(o);
    });
    st.npcs = [];
    const target = mobile ? 8 : 11; // 내 캐릭터 포함
    const looks = items.slice(0, Math.min(items.length, target - 1));
    const extra = Math.max(3, target - 1 - looks.length);
    const nickPool = ['달빛', '바람결', '첫눈', '은하', '소나기', '노을', '하루', '별자리', '느린걸음', '작은등불'];
    const accent = THEME[st.key].accent;
    const all = [];
    looks.forEach(function (it) { all.push({ item: it, parts: decodeLocal(it.avatar), nick: it.nickname || it.nick }); });
    for (let i = 0; i < extra; i++) {
      all.push({ item: null, parts: randomLook(), nick: nickPool[(i + st.key.length) % nickPool.length] });
    }
    const total = Math.max(1, Math.min(all.length, target - 1));
    all.slice(0, target - 1).forEach(function (v, i) {
      const ch = buildCharacter(v.parts, { scale: 0.94 + Math.random() * 0.1 });
      const a = -Math.PI * 0.46 + (i / Math.max(1, total - 1)) * Math.PI * 0.92;
      const r = 2.8 + (i % 3) * 1.25;
      // 내 아바타 바로 앞·뒤를 막지 않도록 최소 간격을 둔다
      let sx = Math.sin(a) * r * 1.15, sz = Math.cos(a) * r + 0.8;
      const pdx = sx - st.player.x, pdz = sz - st.player.z;
      const pd = Math.hypot(pdx, pdz);
      if (pd < 2.7) {
        const k = 2.7 / (pd || 0.001);
        sx = st.player.x + (pd ? pdx * k : (Math.random() - 0.5) * 3);
        sz = st.player.z + (pd ? pdz * k : 2.4);
      }
      ch.root.position.set(sx, 0, sz);
      ch.root.rotation.y = Math.PI + a * 0.4;
      actorGroup.add(ch.root);
      const npc = {
        ch: ch, item: v.item, nick: v.nick || '순례자',
        target: null, wait: Math.random() * 3, speed: 0, seed: Math.random() * 10,
        mode: 'walk', bubble: null, bubbleAt: 1.2 + Math.random() * 4, bubbleShow: 0, bubbleText: ''
      };
      if (v.item) ch.root.userData.wish = v.item;
      else ch.root.userData.ambient = npc.nick;
      st.pickables.push(ch.root);
      const lab = nameSprite(npc.nick, accent, 0.17);
      lab.position.set(0, 2.06, 0);
      ch.root.add(lab);
      const bub = document.createElement('div');
      bub.className = 'ks-bubble';
      bub.setAttribute('aria-hidden', 'true');
      host.appendChild(bub);
      npc.bubble = bub;
      st.npcs.push(npc);
    });
  }

  function decodeLocal(str) {
    const out = Object.assign({}, P.DEFAULTS);
    if (!str || typeof str !== 'string') return out;
    const body = str.indexOf('|') >= 0 ? str.split('|')[1] : str;
    String(body).split('.').forEach(function (n, i) {
      const k = ['skin', 'face', 'hair', 'hairColor', 'top', 'bottom', 'shoes', 'hat', 'glasses', 'bag', 'species', 'pattern'][i];
      const v = parseInt(n, 10);
      if (k && Number.isFinite(v)) out[k] = v;
    });
    return out;
  }
  function randomLook() {
    const pick = (n) => Math.floor(Math.random() * n);
    const sp = pick(P.SPECIES.length);
    return {
      species: sp, skin: pick(sp ? P.FURS.length : P.SKINS.length), pattern: Math.random() < 0.4 ? 1 + pick(2) : 0,
      face: pick(5), hair: pick(P.HAIRS.length), hairColor: pick(P.HAIR_COLORS.length),
      top: pick(P.TOPS.length), bottom: pick(P.BOTTOMS.length), shoes: pick(P.SHOES.length),
      hat: Math.random() < 0.5 ? pick(5) : 5, glasses: pick(P.GLASSES.length), bag: pick(P.BAGS.length)
    };
  }

  /* ---------- player character ---------- */
  function setPlayerParts(parts) {
    st.playerSpecies = (parts && parts.species) | 0;
    st.playerLook = parts ? Object.assign({}, parts) : null;
    if (player.root) { actorGroup.remove(player.root); disposeChar(player.root); }
    const ch = buildCharacter(parts, {});
    player.root = ch.root; player.nodes = ch.nodes;
    player.root.position.set(st.player.x, floorY(st.player.x, st.player.z), st.player.z);
    player.root.rotation.y = st.player.rot;
    // 내 아바타 표시 — 발밑의 은은한 링 (다른 순례자와 구분)
    const halo = new THREE.Mesh(G.ring, M('#FFF1CC', { basic: true, opacity: 0.30, side: 'both', depthWrite: false }));
    halo.rotation.x = -Math.PI / 2;
    halo.scale.set(0.52, 0.52, 1);
    halo.position.y = 0.025;
    player.root.add(halo);
    player.halo = halo;
    actorGroup.add(player.root);
    st.playerChar = ch;
  }
  function disposeChar(root) {
    root.traverse(function (n) {
      if (n.isMesh && ownedGeos.has(n.geometry)) { n.geometry.dispose(); ownedGeos.delete(n.geometry); }
      if (n.material && ownedMats.has(n.material)) {
        if (n.material.map && ownedTex.has(n.material.map)) { n.material.map.dispose(); ownedTex.delete(n.material.map); }
        n.material.dispose(); ownedMats.delete(n.material);
      }
      if (n.isSprite && n.material && n.material.map) { n.material.map.dispose(); }
    });
  }

  /* ---------- ambient anchors ---------- */
  function anchorAmbient() {
    st.ambient = [
      new THREE.Vector3(-6, 0, 2), new THREE.Vector3(5.5, 0, 3), new THREE.Vector3(-4, 0, -1),
      new THREE.Vector3(4, 0, -1.5), new THREE.Vector3(0, 0, 1), new THREE.Vector3(-3, 0, 5),
      new THREE.Vector3(3, 0, 6), new THREE.Vector3(6, 0, -2)
    ];
  }

  /* ---------- per-scene build ---------- */
  function buildScene(key) {
    resetWorld();
    st.key = key;
    const th = THEME[key];
    skyMat.uniforms.top.value.set(th.skyTop);
    skyMat.uniforms.bot.value.set(th.skyBot);
    scene.fog = new THREE.Fog(new THREE.Color(th.fog), 30, 95);
    hemi.color.set(th.hemiSky); hemi.groundColor.set(th.hemiGround);
    dir.color.set(th.moon);
    stars.material.color.set(th.star);
    moonSpr.material.map = glowTexture(th.moon);
    moonSpr.position.set(key === 'tree' ? -26 : 24, 26, -58);
    moonSpr.scale.set(key === 'tree' ? 22 : 17, key === 'tree' ? 22 : 17, 1);
    st.spotPos.set(0, 0, 0);
    st.nearSpot = false;
    if (key === 'temple') buildTemple();
    else if (key === 'church') buildChurch();
    else if (key === 'cathedral') buildCathedral();
    else buildTree();
    // player reset position per scene
    st.player.x = 0; st.player.z = key === 'tree' ? 5.2 : key === 'temple' ? 2.6 : 3.4;
    st.player.rot = Math.PI; st.player.target = null; st.player.speed = 0;
    if (player.root) {
      // resetWorld()가 actorGroup을 비우므로 내 아바타를 성지 무대에 다시 올린다
      actorGroup.add(player.root);
      player.root.position.set(st.player.x, floorY(st.player.x, st.player.z), st.player.z);
      player.root.rotation.y = st.player.rot;
    }
    st.wishSig = null;
    st.yaw = 0;
    st.pitch = key === 'tree' ? 0.34 : 0.40;
    st.pitchEff = st.pitch;
    const camCfg = SCENE_CAM[key] || SCENE_CAM.temple;
    st.dist = camCfg.dist;
    st.curDist = st.dist;
    // 첫 프레임부터 아바타가 제자리에 보이도록 카메라를 바로 세팅한다
    st.camTarget.set(st.player.x, floorY(st.player.x, st.player.z) + TARGET_Y, st.player.z);
    st.camPos.set(
      st.camTarget.x + Math.sin(st.yaw) * Math.cos(st.pitch) * st.dist,
      st.camTarget.y + Math.sin(st.pitch) * st.dist,
      st.camTarget.z + Math.cos(st.yaw) * Math.cos(st.pitch) * st.dist
    );
    cfg.onEnter && cfg.onEnter(key);
  }

  /* ---------- collisions ---------- */
  function clampWalk(nx, nz, ox, oz) {
    let x = nx, z = nz;
    const key = st.key;
    if (key === 'temple') {
      if (z < -5.1 && Math.abs(x) > 4.55 && z > -6.2) z = -5.1;
      if (z < -5.1) { x = clamp(x, -4.55, 4.55); z = Math.max(z, -10.9); }
      const r = Math.hypot(x, z);
      if (r > 10.6) { x *= 10.6 / r; z *= 10.6 / r; }
      z = Math.min(z, 9.2);
    } else if (key === 'church') {
      if (oz >= -3.2 && z < -3.2) { if (Math.abs(x) > 1.7) z = -3.16; }
      if (oz < -3.2 && z > -3.2) { if (Math.abs(x) > 1.7) z = -3.24; }
      if (z < -3.2) { x = clamp(x, -4.5, 4.5); z = Math.max(z, -10.2); }
      const r = Math.hypot(x, z);
      if (r > 10.4) { x *= 10.4 / r; z *= 10.4 / r; }
      z = Math.min(z, 9.0);
    } else if (key === 'cathedral') {
      if (oz >= -2.6 && z < -2.6) { if (Math.abs(x) > 1.85) z = -2.56; }
      if (oz < -2.6 && z > -2.6) { if (Math.abs(x) > 1.85) z = -2.64; }
      if (z < -2.6) { x = clamp(x, -5.3, 5.3); z = Math.max(z, -13.4); }
      const r = Math.hypot(x, z);
      if (r > 10.4) { x *= 10.4 / r; z *= 10.4 / r; }
      z = Math.min(z, 9.0);
    } else {
      const r = Math.hypot(x, z);
      const gate = Math.abs(x) < 2.0;
      if (!gate) {
        const ro = Math.hypot(ox, oz);
        if (ro <  9.4 && r > 9.4) { x *= 9.35 / r; z *= 9.35 / r; }
        if (ro > 9.8 && r < 9.8) { const k = 9.85 / (r || 0.001); x *= k; z *= k; }
      }
      const r2 = Math.hypot(x, z);
      if (r2 > 12.6) { x *= 12.6 / r2; z *= 12.6 / r2; }
    }
    // colliders
    for (let i = 0; i < st.colliders.length; i++) {
      const c = st.colliders[i];
      const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz), rr = c.r + 0.32;
      if (d < rr) { const k = rr / (d || 0.001); x = c.x + dx * k; z = c.z + dz * k; }
    }
    for (let i = 0; i < st.rects.length; i++) {
      const r2 = st.rects[i];
      const hw = r2.w / 2 + 0.26, hd = r2.d / 2 + 0.26;
      const dx = x - r2.x, dz = z - r2.z;
      if (Math.abs(dx) < hw && Math.abs(dz) < hd) {
        if (hw - Math.abs(dx) < hd - Math.abs(dz)) x = r2.x + Math.sign(dx || 1) * hw;
        else z = r2.z + Math.sign(dz || 1) * hd;
      }
    }
    return { x: x, z: z };
  }

  /* ---------- input ---------- */
  let drag = null;
  function bindInput() {
    canvas.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, moved: false, t: performance.now() };
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!drag || drag.id !== e.pointerId) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(e.clientX - drag.sx) + Math.abs(e.clientY - drag.sy) > 7) drag.moved = true;
      if (drag.moved) {
        st.yaw -= dx * 0.0065;
        st.pitch = clamp(st.pitch + dy * 0.0035, 0.08, 0.95);
        drag.x = e.clientX; drag.y = e.clientY;
      }
    });
    const up = function (e) {
      if (!drag || drag.id !== e.pointerId) return;
      const was = drag; drag = null;
      if (!was.moved && performance.now() - was.t < 500) tap(e.clientX, e.clientY);
    };
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', function () { drag = null; });
    canvas.addEventListener('wheel', function (e) {
      e.preventDefault();
      st.dist = clamp(st.dist + Math.sign(e.deltaY) * 0.6, 3.4, 11.5);
    }, { passive: false });

    const el = cfg.stick, nub = cfg.stickNub;
    if (el) {
      let sid = null;
      const move = function (e) {
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        let dx = (e.clientX - cx) / (r.width * 0.42), dy = (e.clientY - cy) / (r.height * 0.42);
        const len = Math.hypot(dx, dy);
        if (len > 1) { dx /= len; dy /= len; }
        st.stick.x = dx; st.stick.y = -dy;
        if (nub) nub.style.transform = 'translate(-50%,-50%) translate(' + dx * 26 + 'px,' + dy * 26 + 'px)';
      };
      const end = function () {
        sid = null; st.stick.x = 0; st.stick.y = 0;
        if (nub) nub.style.transform = 'translate(-50%,-50%)';
      };
      el.addEventListener('pointerdown', function (e) {
        sid = e.pointerId; try { el.setPointerCapture(e.pointerId); } catch (err) {}
        move(e); e.preventDefault();
      });
      el.addEventListener('pointermove', function (e) { if (sid === e.pointerId) move(e); });
      el.addEventListener('pointerup', function (e) { if (sid === e.pointerId) end(); });
      el.addEventListener('pointercancel', end);
    }

    const keyMap = { w: 'f', arrowup: 'f', s: 'b', arrowdown: 'b', a: 'l', arrowleft: 'l', d: 'r', arrowright: 'r' };
    window.addEventListener('keydown', function (e) {
      const tag = (document.activeElement && document.activeElement.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const k = keyMap[e.key.toLowerCase()];
      if (!k) return;
      if (!isStageVisible()) return;
      st.keys[k] = true;
      if (e.key.indexOf('Arrow') === 0) e.preventDefault();
    });
    window.addEventListener('keyup', function (e) { const k = keyMap[e.key.toLowerCase()]; if (k) st.keys[k] = false; });
  }

  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  function pickAt(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    ndc.x = ((clientX - r.left) / r.width) * 2 - 1;
    ndc.y = -((clientY - r.top) / r.height) * 2 + 1;
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(st.pickables, true);
    if (!hits.length) return null;
    let o = hits[0].object;
    while (o && !o.userData.wish && !o.userData.ritual) o = o.parent;
    return o || null;
  }
  function tap(clientX, clientY) {
    const obj = pickAt(clientX, clientY);
    if (obj) {
      if (obj.userData.ritual) { cfg.onRitual && cfg.onRitual(st.key); return; }
      if (obj.userData.wish) { cfg.onPick && cfg.onPick(obj.userData.wish); return; }
      if (obj.userData.ambient) { cfg.onAmbient && cfg.onAmbient(obj.userData.ambient); return; }
    }
    // walk to ground point
    const r = canvas.getBoundingClientRect();
    ndc.x = ((clientX - r.left) / r.width) * 2 - 1;
    ndc.y = -((clientY - r.top) / r.height) * 2 + 1;
    ray.setFromCamera(ndc, camera);
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const hit = new THREE.Vector3();
    if (ray.ray.intersectPlane(plane, hit)) {
      const c = clampWalk(hit.x, hit.z, st.player.x, st.player.z);
      st.player.target = { x: c.x, z: c.z };
    }
  }

  /* ---------- movement / loop ---------- */
  function isStageVisible() {
    const r = host.getBoundingClientRect();
    return r.bottom > 60 && r.top < window.innerHeight && r.width > 40;
  }
  function floorY(x, z) {
    const key = st.key;
    if (key === 'temple') return z < -5.0 ? 0.5 : (z < -4.4 ? 0.3 : 0);
    if (key === 'church') return z < -3.2 ? 0.3 : (z < -2.9 ? 0.15 : 0);
    if (key === 'cathedral') return z < -2.6 ? 0.33 : (z < -2.2 ? 0.16 : 0);
    return 0;
  }

  function updatePlayer(dt) {
    const p = st.player;
    let ix = 0, iz = 0;
    if (st.keys.f) iz += 1; if (st.keys.b) iz -= 1;
    if (st.keys.r) ix += 1; if (st.keys.l) ix -= 1;
    ix += st.stick.x; iz += st.stick.y;
    const len = Math.hypot(ix, iz);
    if (len > 1) { ix /= len; iz /= len; }
    let moving = false;
    const speedMax = 3.5;
    if (len > 0.12) {
      p.target = null;
      const cos = Math.cos(st.yaw), sin = Math.sin(st.yaw);
      const dx = (-sin * iz + cos * ix);
      const dz = (-cos * iz - sin * ix);
      const c = clampWalk(p.x + dx * speedMax * dt, p.z + dz * speedMax * dt, p.x, p.z);
      if (Math.hypot(c.x - p.x, c.z - p.z) > 1e-4) {
        p.x = c.x; p.z = c.z; moving = true;
        p.rot = Math.atan2(dx, dz);
      }
    } else if (p.target) {
      const dx = p.target.x - p.x, dz = p.target.z - p.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.16) { p.target = null; }
      else {
        const sp = Math.min(speedMax, d * 2.6 + 0.8);
        const c = clampWalk(p.x + (dx / d) * sp * dt, p.z + (dz / d) * sp * dt, p.x, p.z);
        if (Math.hypot(c.x - p.x, c.z - p.z) < 1e-4) p.target = null;
        else { p.x = c.x; p.z = c.z; moving = true; p.rot = Math.atan2(dx, dz); }
      }
    }
    p.speed = lerp(p.speed, moving ? speedMax : 0, 0.18);
    if (player.root) {
      const targetRot = p.rot;
      let cur = player.root.rotation.y;
      let diff = ((targetRot - cur + Math.PI * 3) % TAU) - Math.PI;
      player.root.rotation.y = cur + diff * Math.min(1, dt * 12);
      const fy = floorY(p.x, p.z);
      player.root.position.x = p.x;
      player.root.position.z = p.z;
      player.root.position.y = lerp(player.root.position.y, fy, Math.min(1, dt * 10));
      if (player.halo) {
        const k = 0.52 + Math.sin(st.time * 2.2) * 0.04;
        player.halo.scale.set(k, k, 1);
      }
      poseCharacter(st.playerChar, st.time, dt, p.speed, false);
    }
    // spot proximity
    const near = Math.hypot(p.x - st.spotPos.x, p.z - st.spotPos.z) < 2.3;
    if (near !== st.nearSpot) { st.nearSpot = near; cfg.onNearSpot && cfg.onNearSpot(near); }
  }

  function updateNpcs(dt) {
    const t = st.time;
    for (let i = 0; i < st.npcs.length; i++) {
      const n = st.npcs[i];
      if (!n.target) {
        n.wait -= dt;
        n.speed = lerp(n.speed, 0, 0.1);
        if (n.wait <= 0) {
          const a = Math.random() * TAU, r = 1.4 + Math.random() * 6.2;
          const base = st.ambient[i % st.ambient.length];
          n.target = {
            x: clamp((base ? base.x : 0) * 0.5 + Math.cos(a) * r * 0.8, -5.4, 5.4),
            z: clamp((base ? base.z : 1) * 0.4 + Math.sin(a) * r * 0.55 + 1.0, -1.6, 6.4)
          };
          n.mode = Math.random() < 0.18 ? 'admire' : 'walk';
          n.wait = 1.6 + Math.random() * 3.4;
          // 내 아바타 시야를 가리지 않게 2m 안쪽은 비워 둔다
          const adx = n.target.x - st.player.x, adz = n.target.z - st.player.z;
          const ad = Math.hypot(adx, adz);
          if (ad < 2.0) {
            const k = 2.0 / (ad || 0.001);
            n.target.x = st.player.x + (ad ? adx * k : 2.0);
            n.target.z = st.player.z + (ad ? adz * k : 0);
          }
          // 카메라와 내 아바타 사이를 가로지르는 자리도 피한다
          const Ldx = st.player.x - camera.position.x, Ldz = st.player.z - camera.position.z;
          const L2 = Ldx * Ldx + Ldz * Ldz;
          if (L2 > 0.01) {
            const t0 = clamp(((n.target.x - camera.position.x) * Ldx + (n.target.z - camera.position.z) * Ldz) / L2, 0, 1);
            const cx0 = camera.position.x + Ldx * t0, cz0 = camera.position.z + Ldz * t0;
            const gap = Math.hypot(n.target.x - cx0, n.target.z - cz0);
            if (gap < 1.15 && t0 > 0.08) {
              const ll = Math.sqrt(L2);
              const nx0 = -Ldz / ll, nz0 = Ldx / ll;
              const side = ((n.target.x - cx0) * nx0 + (n.target.z - cz0) * nz0) >= 0 ? 1 : -1;
              n.target.x = cx0 + nx0 * side * 1.25;
              n.target.z = cz0 + nz0 * side * 1.25;
            }
          }
        }
      } else {
        const dx = n.target.x - n.ch.root.position.x, dz = n.target.z - n.ch.root.position.z;
        const d = Math.hypot(dx, dz);
        if (d < 0.3) { n.target = null; n.wait = 1.2 + Math.random() * 4.2; n.mode = Math.random() < 0.3 ? 'admire' : 'idle'; }
        else {
          const sp = 0.85 + (n.seed % 1) * 0.4;
          n.ch.root.position.x += (dx / d) * sp * dt;
          n.ch.root.position.z += (dz / d) * sp * dt;
          n.speed = lerp(n.speed, sp, 0.12);
          n.ch.root.rotation.y = Math.atan2(dx, dz);
        }
      }
      poseCharacter(n.ch, t + n.seed, dt, n.speed, !n.target && (n.mode === 'admire' || n.mode === 'idle'));
      // 카메라에 너무 가까운 순례자는 비춘다 (얼굴이 화면을 가리는 것을 방지)
      const dcam = Math.hypot(n.ch.root.position.x - camera.position.x, n.ch.root.position.z - camera.position.z);
      const vis = dcam > 1.6;
      if (n.ch.root.visible !== vis) n.ch.root.visible = vis;
      if (!n.target && n.mode === 'admire') {
        // face the sanctuary center
        const dx = 0 - n.ch.root.position.x, dz = (st.spotPos.z) - n.ch.root.position.z;
        n.ch.root.rotation.y = lerp(n.ch.root.rotation.y, Math.atan2(dx, dz), 0.04);
      }
      // bubble cycling
      n.bubbleAt -= dt;
      if (n.bubbleAt <= 0 && n.bubble) {
        n.bubbleAt = 4.5 + Math.random() * 4.5;
        n.bubbleShow = 4;
        let line;
        if (n.item && n.item.message) {
          const m = String(n.item.message).replace(/\s+/g, ' ').trim();
          line = m.length > 26 ? m.slice(0, 26) + '…' : m;
        } else {
          const pool = BUBBLES[lang()] || BUBBLES.ko;
          line = pool[Math.floor(Math.random() * pool.length)];
        }
        n.bubble.textContent = line;
        n.bubble.classList.add('is-on');
      }
      if (n.bubbleShow > 0) {
        n.bubbleShow -= dt;
        if (n.bubbleShow <= 0 && n.bubble) n.bubble.classList.remove('is-on');
      }
    }
  }

  const pv = new THREE.Vector3();
  function updateBubbles() {
    const rect = host.getBoundingClientRect();
    const w = rect.width, h = rect.height;
    for (let i = 0; i < st.npcs.length; i++) {
      const n = st.npcs[i];
      if (!n.bubble) continue;
      if (n.bubbleShow <= 0 || !n.ch.root.visible) { n.bubble.style.opacity = '0'; continue; }
      pv.set(n.ch.root.position.x, n.ch.root.position.y + 2.32, n.ch.root.position.z);
      const d = pv.distanceTo(camera.position);
      pv.project(camera);
      if (pv.z > 1 || d > 22) { n.bubble.style.opacity = '0'; continue; }
      const x = (pv.x * 0.5 + 0.5) * w, y = (-pv.y * 0.5 + 0.5) * h;
      if (x < -60 || x > w + 60 || y < -40 || y > h + 40) { n.bubble.style.opacity = '0'; continue; }
      n.bubble.style.transform = 'translate(-50%,-100%) translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
      n.bubble.style.opacity = String(clamp(1.15 - d / 24, 0.25, 1));
    }
  }

  function updateCamera(dt) {
    const p = st.player;
    const inside = (st.key === 'temple' && p.z < -4.4) || (st.key === 'church' && p.z < -3.2) || (st.key === 'cathedral' && p.z < -2.6);
    st.inside = inside;
    const camCfg = SCENE_CAM[st.key] || SCENE_CAM.temple;
    const wantDist = inside ? Math.min(st.dist, camCfg.insideMax) : st.dist;
    st.curDist = lerp(st.curDist, wantDist, Math.min(1, dt * 4));
    const fy = floorY(p.x, p.z);
    const target = new THREE.Vector3(p.x, fy + TARGET_Y, p.z);
    st.camTarget.lerp(target, Math.min(1, dt * 8));
    // 실내에서는 고개를 너무 들어 지붕·들보가 시야를 가리지 않게 한다
    const pitchGoal = inside ? Math.min(st.pitch, 0.20) : st.pitch;
    st.pitchEff = lerp(st.pitchEff, pitchGoal, Math.min(1, dt * 6));
    const cp = Math.cos(st.pitchEff), sp2 = Math.sin(st.pitchEff);
    const desired = new THREE.Vector3(
      st.camTarget.x + Math.sin(st.yaw) * cp * st.curDist,
      st.camTarget.y + sp2 * st.curDist,
      st.camTarget.z + Math.cos(st.yaw) * cp * st.curDist
    );
    desired.y = Math.max(fy + 0.75, desired.y);
    if (inside) desired.y = Math.min(desired.y, camCfg.ceil);
    // occlusion: shorten if a wall is in the way
    if (st.occluders.length) {
      const dirv = desired.clone().sub(st.camTarget);
      const len = dirv.length();
      dirv.normalize();
      ray.set(st.camTarget, dirv);
      ray.far = len;
      const hits = ray.intersectObjects(st.occluders, false);
      if (hits.length && hits[0].distance < len) {
        const d2 = Math.max(2.1, hits[0].distance - 0.35);
        desired.copy(st.camTarget).addScaledVector(dirv, d2);
      }
    }
    st.camPos.lerp(desired, Math.min(1, dt * 9));
    camera.position.copy(st.camPos);
    camera.lookAt(st.camTarget);
  }

  function resize() {
    const w = mount.clientWidth || host.clientWidth || 360;
    const h = mount.clientHeight || host.clientHeight || 420;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  let last = performance.now(), raf = 0, running = true;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const raw = (now - last) / 1000;
    last = now;
    if (!running) return;
    const dt = Math.min(0.05, Math.max(0, raw));
    if (document.hidden || st.paused) return;
    if (!isStageVisible()) return;
    st.time += dt;
    st.frames++;
    st.fpsT += raw;
    if (st.fpsT > 1.2) {
      st.fps = Math.round(st.frames / st.fpsT);
      st.frames = 0; st.fpsT = 0;
      // adaptive quality
      if (st.fps < 34 && renderer.getPixelRatio() > 1.05) {
        renderer.setPixelRatio(1);
        resize();
      }
    }
    updatePlayer(dt);
    updateNpcs(dt);
    for (let i = st.tickers.length - 1; i >= 0; i--) {
      try { st.tickers[i](st.time, dt); } catch (e) { st.tickers.splice(i, 1); }
    }
    updateCamera(dt);
    updateBubbles();
    rotateSky();
    renderer.render(scene, camera);
  }
  function rotateSky() { sky.position.set(camera.position.x, 0, camera.position.z); }

  /* ---------- api ---------- */
  buildScene('temple');
  bindInput();
  setPlayerParts(cfg.getParts());
  st.ready = true;
  resize();
  raf = requestAnimationFrame(frame);
  const ro = new ResizeObserver(function () { resize(); });
  try { ro.observe(mount); } catch (e) {}
  document.addEventListener('visibilitychange', function () { last = performance.now(); });

  const api = {
    version: '3.1.0',
    setSanctuary: function (key) { if (THEME[key]) { buildScene(key); resize(); } },
    setParts: function (parts) { setPlayerParts(parts); },
    setWishes: function (items, myIds) { setWishesItems(items || [], myIds || []); },
    setPaused: function (v) { st.paused = !!v; last = performance.now(); },
    ritualPulse: function () {
      const p = st.ritualPos;
      burst(p.x, p.y + 0.4, p.z, THEME[st.key].accent, 46);
      if (st.ritualGroup) {
        st.ritualFlash = 1.2;
        const g = st.ritualGroup;
        const from = g.scale.clone();
        burst(p.x, p.y + 0.8, p.z, '#FFFFFF', 18);
      }
    },
    flashWish: function (id) {
      st.flashMap.set(String(id), { t: 1.2 });
      const g = st.wishMap.get(String(id));
      if (g) burst(g.position.x, g.position.y + 0.2, g.position.z, THEME[st.key].accent, 26);
    },
    celebrate: function () {
      const p = st.spotPos;
      burst(p.x, 1.2, p.z, THEME[st.key].accent, 60);
      burst(p.x, 2.0, p.z, '#FFFFFF', 24);
      st.ritualPulse && api.ritualPulse();
    },
    focusSpot: function () {
      st.player.target = { x: st.spotPos.x, z: st.spotPos.z + 0.6 };
    },
    stats: function () {
      return {
        key: st.key, fps: st.fps, ready: st.ready, inside: st.inside,
        player: { x: +st.player.x.toFixed(2), z: +st.player.z.toFixed(2) },
        playerInScene: !!(player.root && player.root.parent), version: api.version,
        npcs: st.npcs.length, wishes: st.wishItems.length, species: st.playerSpecies || 0,
        calls: renderer.info.render.calls, tris: renderer.info.render.triangles,
        nearSpot: st.nearSpot, pixelRatio: renderer.getPixelRatio(),
        flash: st.flashMap.size
      };
    },
    debug: {
      screenOfWish: function (i) {
        const g = wishGroup.children[i];
        if (!g) return null;
        const v = new THREE.Vector3();
        g.getWorldPosition(v);
        const rect = host.getBoundingClientRect();
        v.project(camera);
        return { x: (v.x * 0.5 + 0.5) * rect.width, y: (-v.y * 0.5 + 0.5) * rect.height };
      },
      screenOfNpc: function (i) {
        const n = st.npcs[i];
        if (!n) return null;
        const v = new THREE.Vector3();
        n.ch.root.getWorldPosition(v);
        v.y += 1.2;
        const rect = host.getBoundingClientRect();
        v.project(camera);
        return { x: (v.x * 0.5 + 0.5) * rect.width, y: (-v.y * 0.5 + 0.5) * rect.height };
      },
      walkTo: function (x, z) { st.player.target = { x: x, z: z }; },
      bubbles: function () {
        return st.npcs.map(function (n) {
          return { nick: n.nick, wish: !!n.item, show: +n.bubbleShow.toFixed(2), at: +n.bubbleAt.toFixed(1), text: n.bubble ? n.bubble.textContent : '', op: n.bubble ? n.bubble.style.opacity : '', tr: n.bubble ? n.bubble.style.transform : '', x: +n.ch.root.position.x.toFixed(1), z: +n.ch.root.position.z.toFixed(1) };
        });
      },
      setCam: function (o) {
        o = o || {};
        if (o.yaw != null) st.yaw = o.yaw;
        if (o.pitch != null) { st.pitch = o.pitch; st.pitchEff = o.pitch; }
        if (o.dist != null) { st.dist = o.dist; st.curDist = o.dist; }
      },
      playerInfo: function () {
        const r = host.getBoundingClientRect();
        const out = { inScene: !!(player.root && player.root.parent), dist: null, screen: null, heightPx: null };
        if (!player.root) return out;
        const feet = new THREE.Vector3();
        const head = new THREE.Vector3();
        player.root.getWorldPosition(feet);
        head.copy(feet); head.y += 2.0;
        out.dist = +camera.position.distanceTo(feet).toFixed(2);
        feet.project(camera); head.project(camera);
        out.screen = { x: +((feet.x * 0.5 + 0.5) * r.width).toFixed(0), y: +((-feet.y * 0.5 + 0.5) * r.height).toFixed(0) };
        out.head = { x: +((head.x * 0.5 + 0.5) * r.width).toFixed(0), y: +((-head.y * 0.5 + 0.5) * r.height).toFixed(0) };
        out.heightPx = +(out.screen.y - out.head.y).toFixed(0);
        out.stage = { w: Math.round(r.width), h: Math.round(r.height) };
        return out;
      },
      camInfo: function () {
        return {
          pos: { x: +camera.position.x.toFixed(2), y: +camera.position.y.toFixed(2), z: +camera.position.z.toFixed(2) },
          target: { x: +st.camTarget.x.toFixed(2), y: +st.camTarget.y.toFixed(2), z: +st.camTarget.z.toFixed(2) },
          pitch: +st.pitchEff.toFixed(2), yaw: +st.yaw.toFixed(2), dist: +st.curDist.toFixed(2), inside: st.inside
        };
      },
      sceneKeys: function () { return Object.keys(THEME); }
    },
    dispose: function () {
      running = false; cancelAnimationFrame(raf);
      try { ro.disconnect(); } catch (e) {}
      resetWorld();
      renderer.dispose();
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    }
  };
  return api;
}
