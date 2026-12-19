/* ============================================================================
   《2027 내 뇌 사용설명서 · 도파민 공략집》 — 엔진 (KR / EN)
   tests/dopamine-2027-test.html 전용. 데이터는 assets/js/dopamine-2027-data.js.
   16문항 · 4지선다 · 결과 12유형 · 5축 도파민 스탯 레이더 · 결과 카드 PNG
   선택지마다 주 유형 2점 + 함께 어울리는 유형 1점. 모든 계산은 브라우저 안에서만.
   ========================================================================== */
(function () {
  'use strict';

  var D = window.DOPAMINE_2027;
  if (!D) return;
  var ORDER = D.ORDER, AXIS = D.AXIS, TYPES = D.TYPES, Q = D.Q;

  /* ---------- 1) 화면 문구 ---------- */
  var UI = {
    ko: {
      scene: 'SCENE', of: ' / ', qNum: 'Q',
      kicker: 'YOUR BRAIN MANUAL 2027', sharedKicker: 'SHARED RESULT',
      sharedNote: '친구가 공유한 결과예요. 같은 유형이어도 지금의 뇌 모양은 사람마다 조금씩 달라요.',
      radarTitle: '오늘의 도파민 스탯',
      radarNote: '즉흥 점화력 · 몰입 지속력 · 신박함 갈증 · 완주 집착도 · 방전 속도. 이 그래프는 유형 이름이 아니라 당신이 고른 열여섯 개의 답에서 계산됩니다. 방전 속도가 높을수록 쉽게 지치는 뇌예요.',
      switchSmall: '눈이 반짝이는 순간',
      switchTitle: '내 뇌의 도파민 스위치',
      burnTitle: '번아웃 경고등', selfTitle: '자폭 패턴',
      cheatTitle: '2027년 히든 치트키',
      plusTitle: '이 뇌의 장점', minusTitle: '이 뇌의 함정',
      matchTitle: '찰떡 짝꿍', rivalTitle: '천적 유형',
      giftSmall: '2027 새해 선물', giftTitle: '2027 새해 인사 GIF 80종 무료 다운로드',
      giftDesc: '정미년 양띠 움짤 80종 · 카톡 새해 인사말로 바로 보내세요.',
      savePng: '결과 카드 저장 (PNG)',
      share: '공유하기', copyLink: '링크 복사', copyText: '결과 요약 복사', again: '다시 테스트하기', takeIt: '나도 테스트 해 보기',
      copiedLink: '결과 링크를 복사했어요', copiedText: '결과 요약을 복사했어요',
      savedPng: '결과 카드를 저장했어요', savingPng: '카드를 만드는 중…',
      openPng: '이미지가 새 창에 열렸어요. 길게 눌러 저장해 주세요',
      copyFail: '복사가 막혔어요. 주소창의 링크를 직접 복사해 주세요',
      noShare: '공유 기능이 없어 링크를 복사했어요',
      codeNote: function (n) { return '공유 링크에는 유형 코드(' + n + ')만 담기고 답변 내용은 저장되지 않아요.'; },
      summaryTitle: '2027 내 뇌 사용설명서 · 도파민 공략집', summaryMe: '나는', summaryAxis: '도파민 스탯', summarySwitch: '도파민 스위치',
      cardBrand: '2027 내 뇌 사용설명서 · 도파민 공략집', cardFoot: '약 3분 · 무료 · 로그인 없음', cardSite: '쿵쿵 놀이터 · beathousemusic.today',
      cardFile: '도파민공략집_'
    },
    en: {
      scene: 'SCENE', of: ' / ', qNum: 'Q',
      kicker: 'YOUR BRAIN MANUAL 2027', sharedKicker: 'SHARED RESULT',
      sharedNote: 'A result shared by a friend. Even with the same type, the shape of your brain differs a little for everyone.',
      radarTitle: 'Today’s dopamine stats',
      radarNote: 'Spark · Focus · Novelty · Finish · Drain. This shape is calculated from the sixteen answers you gave, not from the type name. A higher Drain means your battery empties faster.',
      switchSmall: 'Where your eyes light up',
      switchTitle: 'Your brain’s dopamine switch',
      burnTitle: 'Burnout warning lights', selfTitle: 'Self-sabotage patterns',
      cheatTitle: 'Hidden cheat keys for 2027',
      plusTitle: 'Strengths of this brain', minusTitle: 'Traps of this brain',
      matchTitle: 'Best match', rivalTitle: 'Worst match',
      giftSmall: '2027 New Year gift', giftTitle: '80 free 2027 New Year GIFs',
      giftDesc: 'Year of the Sheep animated greetings — send one straight to your group chat.',
      savePng: 'Save result card (PNG)',
      share: 'Share', copyLink: 'Copy link', copyText: 'Copy summary', again: 'Take it again', takeIt: 'Take the test too',
      copiedLink: 'Result link copied', copiedText: 'Result summary copied',
      savedPng: 'Result card saved', savingPng: 'Building your card…',
      openPng: 'The image opened in a new window — long-press to save it',
      copyFail: 'Copy was blocked — copy the address bar instead',
      noShare: 'No share support, so the link was copied',
      codeNote: function (n) { return 'A shared link carries only the type code (' + n + '); your answers are never stored.'; },
      summaryTitle: '2027 Brain Manual · Dopamine Playbook', summaryMe: 'I got', summaryAxis: 'Stats', summarySwitch: 'Switch',
      cardBrand: '2027 BRAIN MANUAL · DOPAMINE PLAYBOOK', cardFoot: 'About 3 min · Free · No sign-up', cardSite: 'KoongKoong Playground · beathousemusic.today',
      cardFile: 'dopamine_playbook_'
    }
  };

  /* ---------- 2) 상태 · 유틸 ---------- */
  var el = {
    intro: document.getElementById('dpmIntro'),
    body: document.getElementById('dpmBody'),
    result: document.getElementById('dpmResult'),
    card: document.getElementById('dpmCard'),
    qNum: document.getElementById('dpmQNum'),
    qText: document.getElementById('dpmQText'),
    opts: document.getElementById('dpmOptions'),
    bar: document.getElementById('dpmBar'),
    step: document.getElementById('dpmStep'),
    pct: document.getElementById('dpmPct'),
    back: document.getElementById('dpmBack'),
    start: document.getElementById('dpmStart'),
    roster: document.getElementById('dpmRoster'),
    rosterEn: document.getElementById('dpmRosterEn')
  };

  var answers = new Array(Q.length).fill(null);
  var idx = 0;
  var view = 'intro';
  var locked = false;
  var state = { ax: null, key: '', shared: false, pcts: null };

  function lang() { return document.documentElement.getAttribute('data-lang') === 'en' ? 'en' : 'ko'; }
  function typeText(key) { return TYPES[key][lang()] || TYPES[key].ko; }
  function esc(s) {
    return String(s).replace(/[&<>\"]/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch];
    });
  }

  function toast(msg) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  /* ---------- 3) 집계 ---------- */
  function tally() {
    var score = {}, prim = {};
    ORDER.forEach(function (k) { score[k] = 0; prim[k] = 0; });
    for (var i = 0; i < Q.length; i++) {
      var pickIdx = answers[i];
      if (pickIdx === null || pickIdx === undefined) continue;
      var opt = Q[i].o[pickIdx];
      score[opt.t] += 2;
      prim[opt.t] += 1;
      if (opt.x && score[opt.x] !== undefined) score[opt.x] += 1;
    }
    return { score: score, prim: prim };
  }

  /* 다섯 축: 고른 답의 주 유형 가중치를 그대로 더한 '움직인 거리' */
  function driftOf(list) {
    var d = {};
    AXIS.forEach(function (A) { d[A.k] = 0; });
    list.forEach(function (pickIdx, i) {
      if (pickIdx === null || pickIdx === undefined) return;
      var ax = TYPES[Q[i].o[pickIdx].t].ax;
      AXIS.forEach(function (A) { d[A.k] += (ax[A.k] || 0); });
    });
    return d;
  }

  /* 이 테스트가 실제로 만들어 낼 수 있는 축별 최소·최대 → 0~100% 환산 기준 */
  var RANGE = (function () {
    var r = {};
    AXIS.forEach(function (A) {
      var lo = 0, hi = 0;
      Q.forEach(function (item) {
        var vals = item.o.map(function (o) { return TYPES[o.t].ax[A.k] || 0; });
        lo += Math.min.apply(null, vals);
        hi += Math.max.apply(null, vals);
      });
      r[A.k] = { lo: lo, hi: hi === lo ? lo + 1 : hi };
    });
    return r;
  })();

  function pctOfDrift(d) {
    var out = {};
    AXIS.forEach(function (A) {
      var R = RANGE[A.k];
      var p = ((d[A.k] - R.lo) / (R.hi - R.lo)) * 100;
      out[A.k] = Math.max(6, Math.min(100, Math.round(p)));
    });
    return out;
  }

  /* 공유 링크처럼 답 없이 유형만 있을 때는 그 유형을 열여섯 문항 내내 골랐을 때의 모양.
     동점일 때 '다섯 축 모양이 가장 가까운 유형'을 고르는 기준으로도 쓴다. */
  function pctOfType(key) {
    var out = {}, ax = TYPES[key].ax;
    AXIS.forEach(function (A) {
      var R = RANGE[A.k];
      var p = (((ax[A.k] || 0) * Q.length) - R.lo) / (R.hi - R.lo) * 100;
      out[A.k] = Math.max(6, Math.min(100, Math.round(p)));
    });
    return out;
  }

  function dist(a, b) {
    var s = 0;
    AXIS.forEach(function (A) { s += Math.abs(a[A.k] - b[A.k]); });
    return s;
  }

  /* 합계 1위 → 주 유형으로 고른 횟수 → 다섯 축 모양이 가장 가까운 쪽 */
  function winner(t, pcts) {
    var bestScore = -1;
    ORDER.forEach(function (k) { if (t.score[k] > bestScore) bestScore = t.score[k]; });
    var tied = ORDER.filter(function (k) { return t.score[k] === bestScore; });
    if (tied.length > 1) {
      var maxPrim = 0;
      tied.forEach(function (k) { if (t.prim[k] > maxPrim) maxPrim = t.prim[k]; });
      tied = tied.filter(function (k) { return t.prim[k] === maxPrim; });
    }
    if (tied.length > 1 && pcts) {
      tied = tied.slice().sort(function (a, b) {
        return (dist(pctOfType(a), pcts) - dist(pctOfType(b), pcts)) || (ORDER.indexOf(a) - ORDER.indexOf(b));
      });
    }
    return tied[0];
  }

  /* ---------- 4) 레이더(SVG) ---------- */
  function radarPoints(pcts, cx, cy, R) {
    return AXIS.map(function (A, i) {
      var ang = (-90 + i * 72) * Math.PI / 180;
      var r = R * (pcts[A.k] / 100);
      return { x: cx + r * Math.cos(ang), y: cy + r * Math.sin(ang), ang: ang, label: A };
    });
  }

  function radarSVG(pcts) {
    var W = 360, H = 320, cx = 180, cy = 158, R = 100;
    var lg = lang();
    var s = '<svg class="dpm-radar" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' +
      (lg === 'en' ? 'Five-axis dopamine radar chart' : '다섯 축 도파민 스탯 레이더 차트') + '">';

    [0.25, 0.5, 0.75, 1].forEach(function (f) {
      var pts = AXIS.map(function (A, i) {
        var ang = (-90 + i * 72) * Math.PI / 180;
        return (cx + R * f * Math.cos(ang)).toFixed(1) + ',' + (cy + R * f * Math.sin(ang)).toFixed(1);
      }).join(' ');
      s += '<polygon points="' + pts + '" fill="none" stroke="rgba(255,255,255,' + (f === 1 ? '.16' : '.07') + ')" stroke-width="1"/>';
    });

    AXIS.forEach(function (A, i) {
      var ang = (-90 + i * 72) * Math.PI / 180;
      s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + R * Math.cos(ang)).toFixed(1) + '" y2="' +
        (cy + R * Math.sin(ang)).toFixed(1) + '" stroke="rgba(255,255,255,.10)" stroke-width="1"/>';
    });

    var pts = radarPoints(pcts, cx, cy, R);
    s += '<polygon points="' + pts.map(function (p) { return p.x.toFixed(1) + ',' + p.y.toFixed(1); }).join(' ') +
      '" fill="rgba(226,255,0,.18)" stroke="#E2FF00" stroke-width="2" stroke-linejoin="round"/>';
    pts.forEach(function (p) {
      s += '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="3.4" fill="#E2FF00"/>';
    });

    pts.forEach(function (p) {
      var lr = R + 20;
      var x = cx + lr * Math.cos(p.ang), y = cy + lr * Math.sin(p.ang);
      var anchor = Math.abs(Math.cos(p.ang)) < 0.2 ? 'middle' : (Math.cos(p.ang) > 0 ? 'start' : 'end');
      s += '<text x="' + x.toFixed(1) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="' + anchor +
        '" fill="#E2FF00" font-size="12" font-weight="700" font-family="Pretendard,Arial,sans-serif">' +
        esc(lg === 'en' ? p.label.ren : p.label.rko) + '</text>';
    });

    s += '</svg>';
    return s;
  }

  function axisBars(pcts) {
    var lg = lang();
    return '<div class="dpm-axes">' + AXIS.map(function (A) {
      return '<div class="dpm-axis"><b>' + esc(A[lg]) + '</b>' +
        '<span class="track"><i style="width:' + pcts[A.k] + '%"></i></span>' +
        '<span>' + pcts[A.k] + '%</span></div>';
    }).join('') + '</div>';
  }

  /* ---------- 5) 문항 그리기 ---------- */
  function renderQ() {
    var lg = lang(), U = UI[lg], item = Q[idx];
    var p = Math.round((idx / Q.length) * 100);
    el.bar.style.width = p + '%';
    el.step.textContent = U.scene + ' ' + String(idx + 1).padStart(2, '0') + U.of + Q.length;
    el.pct.textContent = p + '%';
    el.qNum.textContent = U.qNum + (idx + 1);
    el.qText.textContent = item[lg];
    el.opts.classList.remove('is-locked');
    el.opts.innerHTML = item.o.map(function (opt, i) {
      return '<button class="quiz-opt dpm-opt" type="button" role="radio" aria-checked="' +
        (answers[idx] === i ? 'true' : 'false') + '" data-picked="' +
        (answers[idx] === i ? 'true' : 'false') + '" data-i="' + i + '">' +
        '<span class="k">' + 'ABCD'.charAt(i) + '</span><span>' + esc(opt[lg]) + '</span></button>';
    }).join('');
    el.back.disabled = idx === 0;
    el.card.classList.remove('is-leaving');
  }

  function start() {
    answers = new Array(Q.length).fill(null);
    idx = 0;
    view = 'quiz';
    state = { pcts: null, key: '', shared: false };
    if (history.replaceState) history.replaceState(null, '', location.pathname);
    el.intro.hidden = true;
    el.result.hidden = true;
    el.result.innerHTML = '';
    el.body.hidden = false;
    renderQ();
    el.card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function pick(i) {
    if (locked || view !== 'quiz') return;
    locked = true;
    answers[idx] = i;
    el.opts.classList.add('is-locked');
    Array.prototype.forEach.call(el.opts.children, function (b, j) {
      var on = j === i;
      b.setAttribute('data-picked', on ? 'true' : 'false');
      b.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    setTimeout(function () { el.card.classList.add('is-leaving'); }, 40);
    setTimeout(function () {
      locked = false;
      if (idx < Q.length - 1) { idx++; renderQ(); }
      else { showResult(); }
    }, 280);
  }

  /* ---------- 6) 결과 화면 ---------- */
  function bodyHTML(key, pcts, shared) {
    var lg = lang(), U = UI[lg], C = typeText(key), M = typeText(TYPES[key].match), Rv = typeText(TYPES[key].rival);
    state.pcts = pcts;

    var banner = shared
      ? '<div class="dpm-shared"><span>' + U.sharedNote + '</span>' +
        '<button class="btn btn--neon btn--sm" type="button" id="dpmTake">' + U.takeIt + '</button></div>'
      : '';

    var list = function (arr) { return arr.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join(''); };

    return '<div class="result dpm-result">' + banner +
      '<div class="result__kicker">' + (shared ? U.sharedKicker : U.kicker) + '</div>' +
      '<div class="dpm-badge">' + esc(TYPES[key].code) + '</div>' +
      '<h2 class="dpm-name">' + esc(C.name) + '</h2>' +
      '<p class="dpm-epithet">' + esc(C.epithet) + '</p>' +
      '<blockquote class="dpm-quote">“' + esc(C.quote) + '”</blockquote>' +
      '<div class="dpm-body">' + C.body.map(function (p) { return '<p>' + p + '</p>'; }).join('') + '</div>' +

      '<div class="dpm-radar-wrap">' +
        '<p class="dpm-sec-title">' + U.radarTitle + '</p>' +
        radarSVG(pcts) + axisBars(pcts) +
        '<p class="mono" style="margin:8px 0 0">' + U.radarNote + '</p>' +
      '</div>' +

      '<div class="dpm-switch">' +
        '<div class="dpm-switch__head"><span class="dpm-switch__icon" aria-hidden="true">⚡</span>' +
        '<div><small>' + U.switchSmall + '</small><h3>' + U.switchTitle + '</h3></div></div>' +
        '<p>' + esc(C.spark) + '</p>' +
      '</div>' +

      '<div class="dpm-two">' +
        '<div class="dpm-box dpm-box--warn"><h3>🚨 ' + U.burnTitle + '</h3><ul>' + list(C.burn) + '</ul></div>' +
        '<div class="dpm-box"><h3>💥 ' + U.selfTitle + '</h3><ul>' + list(C.selfDestruct) + '</ul></div>' +
      '</div>' +

      '<div class="dpm-cheats">' +
        '<p class="dpm-sec-title">' + U.cheatTitle + '</p>' +
        '<ol>' + C.cheats.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' +
      '</div>' +

      '<div class="dpm-grid">' +
        '<div class="dpm-grid--plus"><h3>' + U.plusTitle + '</h3><ul>' + list(C.plus) + '</ul></div>' +
        '<div class="dpm-grid--minus"><h3>' + U.minusTitle + '</h3><ul>' + list(C.minus) + '</ul></div>' +
      '</div>' +

      '<div class="dpm-pair">' +
        '<div><h3>' + U.matchTitle + '</h3><b>' + esc(M.name) + ' · ' + esc(M.epithet) + '</b><p>' + esc(C.matchNote) + '</p></div>' +
        '<div><h3>' + U.rivalTitle + '</h3><b>' + esc(Rv.name) + ' · ' + esc(Rv.epithet) + '</b><p>' + esc(C.rivalNote) + '</p></div>' +
      '</div>' +

      '<a class="dpm-gift" href="../newyear-2027-gif.html">' +
        '<span class="dpm-gift__emoji" aria-hidden="true">🎁</span>' +
        '<span class="dpm-gift__txt"><small>' + U.giftSmall + '</small><strong>' + U.giftTitle + '</strong><span>' + U.giftDesc + '</span></span>' +
        '<span class="dpm-gift__arrow" aria-hidden="true">→</span>' +
      '</a>' +

      '<div class="dpm-actions">' +
        '<button class="btn btn--png" type="button" id="dpmSave">' + U.savePng + '</button>' +
        '<button class="btn btn--neon" type="button" id="dpmShare">' + U.share + '</button>' +
        '<button class="btn btn--ghost" type="button" id="dpmCopyLink">' + U.copyLink + '</button>' +
        '<button class="btn btn--ghost" type="button" id="dpmCopyText">' + U.copyText + '</button>' +
        '<button class="btn btn--ghost" type="button" id="dpmAgain">' + (shared ? U.takeIt : U.again) + '</button>' +
      '</div>' +
      '<p class="mono" style="margin:16px 0 0">' + U.codeNote(TYPES[key].code) + '</p>' +
      nextHTML() +
      '</div>';
  }

  function paint() {
    el.result.innerHTML = bodyHTML(state.key, state.pcts || pctOfType(state.key), state.shared);
    bind();
  }

  function showResult() {
    var pcts = pctOfDrift(driftOf(answers));
    var key = winner(tally(), pcts);
    state = { pcts: pcts, key: key, shared: false };
    view = 'result';
    el.intro.hidden = true;
    el.body.hidden = true;
    el.result.hidden = false;
    paint();
    if (history.replaceState) history.replaceState(null, '', '?r=' + key);
    el.result.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function showShared(code) {
    var key = String(code).toLowerCase();
    if (ORDER.indexOf(key) === -1) return false;
    state = { pcts: null, key: key, shared: true };
    view = 'shared';
    el.intro.hidden = true;
    el.body.hidden = true;
    el.result.hidden = false;
    paint();
    setTimeout(function () { el.result.scrollIntoView({ block: 'start' }); }, 80);
    return true;
  }

  /* 유형별 정적 공유 페이지(OG 메타 전용) → 결과 화면으로 즉시 리다이렉트 */
  var SHARE_DIR = 'share/dopamine-2027/';
  function linkOf() {
    var base = location.pathname.replace(/[^/]*$/, '');
    return location.origin + base + SHARE_DIR + state.key + '.html';
  }

  /* 결과 하단 '다음 코스' 추천 블록 */
  function nextHTML() {
    var N = window.KOONG_NEXT;
    return (N && N.render) ? N.render('dopamine', lang()) : '';
  }

  function summaryText() {
    var lg = lang(), U = UI[lg], C = typeText(state.key);
    var pcts = state.pcts || pctOfType(state.key);
    var ax = AXIS.map(function (A) { return A[lg] + ' ' + pcts[A.k] + '%'; }).join(' · ');
    return '【' + U.summaryTitle + '】\n' + U.summaryMe + ' ' + TYPES[state.key].code + ' · ' + C.name + ' (' + C.epithet + ')\n' +
      '“' + C.quote + '”\n' + U.summaryAxis + ': ' + ax + '\n' + U.summarySwitch + ': ' + C.spark + '\n' + linkOf();
  }

  function legacyCopy(txt, okMsg) {
    try {
      var t = document.createElement('textarea');
      t.value = txt; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;left:-9999px;top:0';
      document.body.appendChild(t); t.select();
      var ok = document.execCommand('copy');
      t.remove();
      if (ok) toast(okMsg); else toast(UI[lang()].copyFail);
    } catch (e) { toast(UI[lang()].copyFail); }
  }

  function copy(txt, okMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { toast(okMsg); }, function () { legacyCopy(txt, okMsg); });
    } else legacyCopy(txt, okMsg);
  }

  /* ---------- 7) 결과 카드(PNG) ---------- */
  function wrapText(ctx, text, maxW) {
    var words = String(text).split(' ');
    var lines = [], line = '';
    words.forEach(function (w) {
      var test = line ? line + ' ' + w : w;
      if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; }
      else line = test;
    });
    if (line) lines.push(line);
    return lines;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawCard(canvas) {
    var lg = lang(), U = UI[lg], C = typeText(state.key), code = TYPES[state.key].code;
    var pcts = state.pcts || pctOfType(state.key);
    var W = 1080, H = 1350;
    canvas.width = W; canvas.height = H;
    var ctx = canvas.getContext('2d');
    var KR = lg === 'ko';
    var fontStack = '"Pretendard Variable", Pretendard, -apple-system, "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
    var displayStack = '"Black Han Sans", ' + fontStack;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#09090B';
    ctx.fillRect(0, 0, W, H);

    var g = ctx.createRadialGradient(180, 120, 0, 180, 120, 1100);
    g.addColorStop(0, 'rgba(226,255,0,.16)');
    g.addColorStop(.45, 'rgba(226,255,0,.04)');
    g.addColorStop(1, 'rgba(226,255,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    var g2 = ctx.createRadialGradient(940, 1290, 0, 940, 1290, 620);
    g2.addColorStop(0, 'rgba(226,255,0,.07)');
    g2.addColorStop(1, 'rgba(226,255,0,0)');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(226,255,0,.26)';
    ctx.lineWidth = 3;
    roundRect(ctx, 26, 26, W - 52, H - 52, 34);
    ctx.stroke();

    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = 'rgba(255,255,255,.55)';
    ctx.font = '700 24px ' + fontStack;
    ctx.textAlign = 'left';
    ctx.fillText(U.cardBrand, 84, 122);
    ctx.textAlign = 'right';
    ctx.fillText('2026 → 2027', W - 84, 122);

    ctx.textAlign = 'left';
    ctx.shadowColor = 'rgba(226,255,0,.55)';
    ctx.shadowBlur = 46;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 ' + (code.length > 4 ? 132 : 172) + 'px ' + displayStack;
    ctx.fillText(code, 78, 316);
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 54px ' + fontStack;
    ctx.fillText(C.name, 84, 396);

    ctx.fillStyle = '#E2FF00';
    ctx.font = '700 30px ' + fontStack;
    ctx.fillText(C.epithet, 84, 444);

    ctx.font = '700 34px ' + fontStack;
    var qLines = wrapText(ctx, '“' + C.quote + '”', 830).slice(0, 3);
    var boxH = 44 + qLines.length * 46;
    var boxY = 484;
    ctx.fillStyle = 'rgba(226,255,0,.07)';
    roundRect(ctx, 84, boxY, 912, boxH, 16);
    ctx.fill();
    ctx.fillStyle = '#E2FF00';
    roundRect(ctx, 84, boxY, 8, boxH, 4);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    qLines.forEach(function (line, i) {
      ctx.fillText(line, 116, boxY + 54 + i * 46);
    });

    /* 레이더 */
    var cx = 540, cy = 920, R = 172;
    ctx.lineWidth = 1.5;
    [0.25, 0.5, 0.75, 1].forEach(function (f) {
      ctx.beginPath();
      AXIS.forEach(function (A, i) {
        var ang = (-90 + i * 72) * Math.PI / 180;
        var x = cx + R * f * Math.cos(ang), y = cy + R * f * Math.sin(ang);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.strokeStyle = f === 1 ? 'rgba(255,255,255,.18)' : 'rgba(255,255,255,.07)';
      ctx.stroke();
    });
    AXIS.forEach(function (A, i) {
      var ang = (-90 + i * 72) * Math.PI / 180;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + R * Math.cos(ang), cy + R * Math.sin(ang));
      ctx.strokeStyle = 'rgba(255,255,255,.10)';
      ctx.stroke();
    });

    var pts = radarPoints(pcts, cx, cy, R);
    ctx.beginPath();
    pts.forEach(function (p, i) { if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); });
    ctx.closePath();
    ctx.fillStyle = 'rgba(226,255,0,.20)';
    ctx.fill();
    ctx.strokeStyle = '#E2FF00';
    ctx.lineWidth = 3.5;
    ctx.lineJoin = 'round';
    ctx.stroke();
    pts.forEach(function (p) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#E2FF00';
      ctx.fill();
    });

    ctx.font = '700 25px ' + fontStack;
    pts.forEach(function (p) {
      var lr = R + 36;
      var x = cx + lr * Math.cos(p.ang), y = cy + lr * Math.sin(p.ang);
      var anchor = Math.abs(Math.cos(p.ang)) < 0.2 ? 'center' : (Math.cos(p.ang) > 0 ? 'left' : 'right');
      ctx.textAlign = anchor;
      ctx.fillStyle = '#E2FF00';
      var label = (KR ? p.label.rko : p.label.ren) + ' ' + pcts[p.label.k] + '%';
      ctx.fillText(label, x, y + 9);
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,.45)';
    ctx.font = '700 24px ' + fontStack;
    ctx.fillText(U.cardFoot, W / 2, 1214);

    ctx.fillStyle = '#E2FF00';
    ctx.font = '800 28px ' + fontStack;
    ctx.fillText(U.cardSite, W / 2, 1266);

    return canvas;
  }

  function cardFileName() {
    return UI[lang()].cardFile + TYPES[state.key].code + '.png';
  }

  function showImageFallback(url) {
    var U = UI[lang()];
    var box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(5,5,7,.94);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px;gap:12px;overflow:auto';
    box.innerHTML = '<img alt="result card" style="max-width:100%;max-height:82vh;border-radius:14px;border:1px solid rgba(226,255,0,.35)" src="' + url + '">' +
      '<span style="color:#E2FF00;font-weight:700;font-size:.9rem;text-align:center">' + U.openPng + '</span>' +
      '<button type="button" style="background:#E2FF00;color:#08080A;font-weight:900;border:0;border-radius:999px;padding:12px 26px;font-size:.95rem">OK</button>';
    box.querySelector('button').addEventListener('click', function () { box.remove(); });
    document.body.appendChild(box);
  }

  var lastCardBlob = null;

  function saveCard() {
    var U = UI[lang()];
    toast(U.savingPng);
    var canvas = document.createElement('canvas');
    drawCard(canvas);
    lastCardBlob = canvas;

    function finish(blob, dataUrl) {
      if (blob) {
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        if ('download' in a) {
          a.href = url;
          a.download = cardFileName();
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
          toast(U.savedPng);
          return;
        }
        showImageFallback(url);
        return;
      }
      if (dataUrl) showImageFallback(dataUrl);
    }

    if (canvas.toBlob) {
      canvas.toBlob(function (blob) { finish(blob, null); }, 'image/png');
    } else {
      finish(null, canvas.toDataURL('image/png'));
    }
  }

  function shareCard() {
    var U = UI[lang()], C = typeText(state.key);
    var payloadText = TYPES[state.key].code + ' · ' + C.name + ' — ' + C.epithet;
    if (navigator.share) {
      navigator.share({ title: U.summaryTitle, text: payloadText, url: linkOf() })
        .catch(function () { copy(linkOf(), U.copiedLink); });
    } else {
      copy(linkOf(), U.noShare);
    }
  }

  function bind() {
    var U = UI[lang()];
    var sv = document.getElementById('dpmSave');
    if (sv) sv.addEventListener('click', function () {
      if (document.fonts && document.fonts.ready) { document.fonts.ready.then(saveCard); }
      else saveCard();
    });
    var sh = document.getElementById('dpmShare');
    if (sh) sh.addEventListener('click', shareCard);
    var cl = document.getElementById('dpmCopyLink');
    if (cl) cl.addEventListener('click', function () { copy(linkOf(), U.copiedLink); });
    var ct = document.getElementById('dpmCopyText');
    if (ct) ct.addEventListener('click', function () { copy(summaryText(), U.copiedText); });
    var ag = document.getElementById('dpmAgain');
    if (ag) ag.addEventListener('click', start);
    var tk = document.getElementById('dpmTake');
    if (tk) tk.addEventListener('click', start);
  }

  /* ---------- 8) 유형 도감 ---------- */
  function renderRoster() {
    var html = ORDER.map(function (k) {
      var C = typeText(k);
      return '<div class="dpm-roster__card"><code>' + esc(TYPES[k].code) + '</code>' +
        '<b>' + esc(C.name) + '</b><i>' + esc(C.epithet) + '</i><p>' + esc(C.role) + '</p></div>';
    }).join('');
    if (el.roster) el.roster.innerHTML = html;
    if (el.rosterEn) el.rosterEn.innerHTML = html;
  }

  /* ---------- 9) 이벤트 ---------- */
  if (el.start) el.start.addEventListener('click', start);

  if (el.opts) el.opts.addEventListener('click', function (e) {
    var b = e.target.closest('.dpm-opt');
    if (b) pick(Number(b.getAttribute('data-i')));
  });

  if (el.back) el.back.addEventListener('click', function () {
    if (idx > 0 && view === 'quiz') {
      locked = false;
      el.opts.classList.remove('is-locked');
      idx--;
      renderQ();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (view !== 'quiz' || el.body.hidden) return;
    if (e.key >= '1' && e.key <= String(Q[idx].o.length)) pick(Number(e.key) - 1);
    if (e.key === 'ArrowLeft' && idx > 0) {
      locked = false;
      el.opts.classList.remove('is-locked');
      idx--;
      renderQ();
    }
  });

  document.addEventListener('koong:lang', function () {
    if (view === 'quiz') renderQ();
    else if (view === 'result' || view === 'shared') paint();
    renderRoster();
  });

  /* ---------- 10) 부팅 ---------- */
  renderRoster();
  var shared = new URLSearchParams(location.search).get('r');
  if (shared) showShared(shared);
})();
