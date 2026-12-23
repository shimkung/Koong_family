/* ============================================================================
   쿵쿵 놀이터 — 2027 정미년 정통 사주 · 궁합 · 신년운세 웹앱 UI
   의존: SajuCore (assets/js/saju/saju-core.js) · SajuInterpret (saju-interpret.js)
   모든 계산은 브라우저 안에서만 실행되며 서버로 아무것도 보내지 않습니다.
   ========================================================================== */
(function () {
  'use strict';

  var LS_ME = 'koong_saju_2027_me_v1';
  var LS_PARTNER = 'koong_saju_2027_partner_v1';
  var SHARE_URL = 'https://beathousemusic.today/tools/saju-2027.html';

  var state = { me: null, partner: null, tab: 'natal', cardMode: 'me' };

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function getLang() {
    try {
      var v = localStorage.getItem('koong_lang');
      if (v === 'en') return 'en';
      if (v === 'ko') return 'ko';
    } catch (e) {}
    var attr = document.documentElement.getAttribute('data-lang');
    return attr === 'en' ? 'en' : 'ko';
  }
  function T(ko, en) { return getLang() === 'en' ? en : ko; }
  function elColor(el) { return el === '목' ? 'var(--el-mok)' : el === '화' ? 'var(--el-hwa)' : el === '토' ? 'var(--el-to)' : el === '금' ? 'var(--el-geum)' : 'var(--el-su)'; }
  function elColorHex(el) { return el === '목' ? '#2EE6A6' : el === '화' ? '#FF5E4D' : el === '토' ? '#F2B441' : el === '금' ? '#B8C4D6' : '#3CC8F0'; }
  function elHanja(el) { return el === '목' ? '木' : el === '화' ? '火' : el === '토' ? '土' : el === '금' ? '金' : '水'; }
  function elName(el, lang) { return lang === 'en' ? { 목: 'Wood', 화: 'Fire', 토: 'Earth', 금: 'Metal', 수: 'Water' }[el] : el + '(' + elHanja(el) + ')'; }
  function tgEn(tg) { return ({ '비견': 'Peer', '겁재': 'Rob Wealth', '식신': 'Eating God', '상관': 'Hurting Officer', '편재': 'Indirect Wealth', '정재': 'Direct Wealth', '편관': 'Seven Killings', '정관': 'Direct Officer', '편인': 'Indirect Resource', '정인': 'Direct Resource', '일간': 'Day Master' })[tg] || tg; }
  function tgLabel(tg, lang) { return lang === 'en' ? tgEn(tg) : tg; }
  var GEUKGUK_EN = { '관격': 'Officer structure', '재격': 'Wealth structure', '인수격': 'Resource structure', '식상격': 'Output structure', '비겁격': 'Peer structure', '종왕격': 'Follower of Strength', '종약격': 'Follower of Weakness', '기타': 'Other' };
  function gradeLabel(label, lang) {
    if (lang !== 'en') return label;
    return ({ '최상': 'Excellent', '좋음': 'Good', '무난': 'Steady', '주의': 'Care needed', '저조': 'Low' })[label] || label;
  }
  function monthLabel(m, lang) { return lang === 'en' ? 'M' + m : m + '월'; }

  /* ---------- 폼 읽기 ---------- */
  function readForm(p) {
    function val(id) { var el = $(id); return el ? el.value : ''; }
    function checked(id) { var el = $(id); return !!(el && el.checked); }
    function radio(name) { var el = document.querySelector('input[name="' + name + '"]:checked'); return el ? el.value : ''; }
    var calendar = radio(p + 'Calendar') || 'solar';
    var timeUnknown = checked(p + 'TimeUnknown');
    var gender = radio(p + 'Gender') || 'female';
    var input = {
      year: parseInt(val(p + 'Year'), 10), month: parseInt(val(p + 'Month'), 10), day: parseInt(val(p + 'Day'), 10),
      calendar: calendar, leap: calendar === 'lunar' && checked(p + 'Leap'),
      timeKnown: !timeUnknown, hour: timeUnknown ? 12 : parseInt(val(p + 'Hour'), 10), minute: timeUnknown ? 0 : parseInt(val(p + 'Minute'), 10),
      gender: gender, trueSolar: checked(p + 'TrueSolar'), dayBoundary: val(p + 'Boundary') || 'midnight',
      name: (val(p + 'Name') || '').trim()
    };
    if (!input.year || !input.month || !input.day) throw new Error(T('생년월일을 모두 입력해 주세요.', 'Please enter your full birth date.'));
    if (input.year < 1900 || input.year > 2100) throw new Error(T('연도는 1900~2100 사이로 입력해 주세요.', 'Year must be between 1900 and 2100.'));
    if (!input.timeKnown && (isNaN(input.hour) || isNaN(input.minute))) { input.hour = 12; input.minute = 0; }
    if (input.timeKnown && (isNaN(input.hour) || isNaN(input.minute))) throw new Error(T('태어난 시간을 입력하거나 "시간 모름"을 체크해 주세요.', 'Enter the birth time or tick "time unknown".'));
    if (input.timeKnown && (input.hour < 0 || input.hour > 23 || input.minute < 0 || input.minute > 59)) throw new Error(T('시간은 0~23시, 분은 0~59분 사이로 입력해 주세요.', 'Hour must be 0–23 and minute 0–59.'));
    return input;
  }

  /* ---------- 계산 ---------- */
  function computeMe() {
    var msg = $('calcMsg');
    try {
      var input = readForm('f');
      var r = SajuCore.calcBirth(input);
      var a = SajuInterpret.analyze(r, getLang());
      state.me = { input: input, result: r, analysis: a };
      state.partner = null; // 내 정보가 바뀌면 궁합 다시 계산
      if (msg) { msg.textContent = ''; msg.hidden = true; }
      renderAll();
      switchTab('natal');
      var tabs = $('sjTabs');
      if (tabs && tabs.scrollIntoView) tabs.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (e) {
      if (msg) { msg.hidden = false; msg.textContent = '⚠️ ' + (e && e.message ? e.message : e); }
    }
  }

  function computeCompat() {
    var msg = $('compatMsg');
    try {
      if (!state.me) throw new Error(T('먼저 내 사주를 계산해 주세요.', 'Please calculate your own chart first.'));
      var input = readForm('p');
      var r = SajuCore.calcBirth(input);
      var a = SajuInterpret.analyze(r, getLang());
      state.partner = { input: input, result: r, analysis: a };
      state.partner.compat = SajuInterpret.compat(state.me.result, r, state.me.analysis, a, getLang());
      if (msg) { msg.hidden = true; msg.textContent = ''; }
      renderAll();
    } catch (e) {
      if (msg) { msg.hidden = false; msg.textContent = '⚠️ ' + (e && e.message ? e.message : e); }
    }
  }

  /* ---------- 로컬 저장 ---------- */
  function saveLocal() {
    try {
      var me = readForm('f');
      localStorage.setItem(LS_ME, JSON.stringify(me));
      localStorage.setItem(LS_PARTNER, JSON.stringify(readForm('p')));
      var s = $('saveMsg'); if (s) { s.hidden = false; s.textContent = T('💾 이 기기에만 저장했어요. 서버로는 아무것도 보내지 않습니다.', '💾 Saved on this device only. Nothing is sent to any server.'); }
    } catch (e) { var s2 = $('saveMsg'); if (s2) { s2.hidden = false; s2.textContent = '⚠️ ' + e.message; } }
  }
  function loadLocal() {
    try {
      var me = JSON.parse(localStorage.getItem(LS_ME) || 'null');
      var p = JSON.parse(localStorage.getItem(LS_PARTNER) || 'null');
      if (me) fillForm('f', me);
      if (p) fillForm('p', p);
      if (me) return true;
    } catch (e) {}
    return false;
  }
  function clearLocal() {
    try { localStorage.removeItem(LS_ME); localStorage.removeItem(LS_PARTNER); } catch (e) {}
    var s = $('saveMsg'); if (s) { s.hidden = false; s.textContent = T('🗑 이 기기에 저장한 내용을 지웠어요.', '🗑 Cleared what was saved on this device.'); }
  }
  function fillForm(p, d) {
    if (!d) return;
    function setVal(id, v) { var el = $(id); if (el != null) el.value = v == null ? '' : v; }
    function check(id, v) { var el = $(id); if (el) el.checked = !!v; }
    var cRadio = document.querySelector('input[name="' + p + 'Calendar"][value="' + (d.calendar || 'solar') + '"]');
    if (cRadio) cRadio.checked = true;
    check(p + 'Leap', d.leap);
    setVal(p + 'Year', d.year); setVal(p + 'Month', d.month); setVal(p + 'Day', d.day);
    check(p + 'TimeUnknown', !d.timeKnown);
    setVal(p + 'Hour', d.hour); setVal(p + 'Minute', d.minute);
    var gRadio = document.querySelector('input[name="' + p + 'Gender"][value="' + (d.gender || 'female') + '"]');
    if (gRadio) gRadio.checked = true;
    check(p + 'TrueSolar', d.trueSolar);
    setVal(p + 'Boundary', d.dayBoundary || 'midnight');
    setVal(p + 'Name', d.name || '');
    syncForm(p);
  }
  function syncForm(p) {
    var lunar = document.querySelector('input[name="' + p + 'Calendar"]:checked');
    var isLunar = lunar && lunar.value === 'lunar';
    var leapWrap = $(p + 'LeapWrap'); if (leapWrap) leapWrap.style.opacity = isLunar ? '1' : '.45';
    var leap = $(p + 'Leap'); if (leap && !isLunar) leap.checked = false;
    var tu = $(p + 'TimeUnknown'); var un = tu && tu.checked;
    ['Hour', 'Minute'].forEach(function (k) { var el = $(p + k); if (el) { el.disabled = un; } });
  }

  /* ---------- 공통 조각 ---------- */
  function miniMk(extraClass) {
    return '<svg class="sj-mk ' + (extraClass || '') + '" aria-hidden="true" viewBox="0 0 240 240"><use href="#mk-sage"></use></svg>';
  }
  function scoreRing(score, label, color) {
    var c = color || (score >= 70 ? '#E2FF00' : score >= 55 ? '#2EE6A6' : score >= 42 ? '#F2B441' : '#FF5E4D');
    return '<div class="sj-ring" style="--p:' + score + ';--c:' + c + '"><span class="sj-ring__v">' + score + '</span><span class="sj-ring__l">' + esc(label) + '</span></div>';
  }
  function meter(label, score, color) {
    return '<div class="sj-meter"><div class="sj-meter__top"><span>' + esc(label) + '</span><b>' + score + '</b></div><div class="sj-meter__bar"><i style="width:' + Math.max(2, score) + '%;background:' + (color || '#E2FF00') + '"></i></div></div>';
  }
  function listLines(lines, cls) {
    return '<div class="' + (cls || 'sj-lines') + '">' + lines.map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('') + '</div>';
  }
  function birthLine(r, lang) {
    var s = '';
    var cal = r.input.calendar === 'lunar' ? T('음력 ', 'Lunar ') : T('양력 ', 'Solar ');
    s += cal + r.solarStr + (r.input.calendar === 'lunar' && r.lunar ? ' (음 ' + r.lunar.year + '.' + r.lunar.month + '.' + r.lunar.day + (r.lunar.isLeapMonth ? ' 윤달' : '') + ')' : '');
    if (r.input.timeKnown) s += ' ' + String(r.input.hour).padStart(2, '0') + ':' + String(r.input.minute).padStart(2, '0');
    else s += ' · ' + T('시간 모름(시주 제외)', 'time unknown (no hour pillar)');
    s += ' · ' + (r.input.gender === 'male' ? T('남', 'Male') : T('여', 'Female'));
    if (r.input.trueSolar) s += ' · ' + T('진태양시 보정 ' + (r.tstOffsetMin > 0 ? '+' : '') + r.tstOffsetMin + '분 → ' + String(r.effectiveTime.h).padStart(2, '0') + ':' + String(r.effectiveTime.mi).padStart(2, '0'), 'True solar time ' + (r.tstOffsetMin > 0 ? '+' : '') + r.tstOffsetMin + ' min → ' + String(r.effectiveTime.h).padStart(2, '0') + ':' + String(r.effectiveTime.mi).padStart(2, '0'));
    if (r.input.timeKnown && r.input.dayBoundary === 'jasi') s += ' · ' + T('조자시(23시부터 다음날)', 'Jo-jasi (23:00 starts next day)');
    return s;
  }

  /* ---------- 탭 1: 만세력 원국 ---------- */
  function renderNatal() {
    var box = $('natalOut');
    if (!state.me) { box.innerHTML = emptyState(); return; }
    var r = state.me.result, a = state.me.analysis, lang = getLang();
    var name = state.me.input.name ? state.me.input.name + (lang === 'en' ? '' : ' 님') : T('내 사주', 'My chart');
    var html = '';
    html += '<div class="sj-card sj-summary-top">';
    html += '<div class="sj-summary-top__mk">' + miniMk() + '</div><div class="sj-summary-top__txt">';
    html += '<h2 class="sj-h2">' + esc(name) + ' ' + T('만세력 원국', 'Natal Chart') + '</h2>';
    html += '<p class="sj-sub">' + esc(birthLine(r, lang)) + '</p>';
    if (r.boundaryAdjusted) html += '<p class="sj-note">' + T('절입 경계(±수분)에서 정밀 절기표 기준으로 연·월주를 보정했습니다.', 'Year/month pillar adjusted to the minute-precise solar-term table near a term boundary.') + '</p>';
    html += '</div></div>';

    /* 8글자 */
    var order = ['year', 'month', 'day', 'hour'];
    var labels = lang === 'en' ? { year: 'Year', month: 'Month', day: 'Day', hour: 'Hour' } : { year: '년주', month: '월주', day: '일주', hour: '시주' };
    var gm = r.gongmang ? r.gongmang.branches : [];
    html += '<div class="sj-card"><h3 class="sj-h3">' + T('사주팔자 8글자', 'Four Pillars') + '</h3><div class="sj-pillars">';
    order.forEach(function (k) {
      var p = r.pillars[k];
      if (!p) {
        html += '<div class="sj-pillar sj-pillar--empty"><div class="sj-pillar__head">' + labels[k] + '</div><div class="sj-pillar__none">' + T('시간 모름<br><small>시주 제외</small>', 'Time<br>unknown') + '</div></div>';
        return;
      }
      var isGm = gm.indexOf(p.branch) >= 0;
      html += '<div class="sj-pillar">';
      html += '<div class="sj-pillar__head">' + labels[k] + '</div>';
      html += '<div class="sj-pillar__tg">' + esc(tgLabel(p.stemTenGod, lang)) + '</div>';
      html += '<div class="sj-char" style="--c:' + elColor(p.stemEl) + '" data-el="' + p.stemEl + '"><b>' + p.stem + '</b><small>' + p.stemKo + ' · ' + elName(p.stemEl, lang) + '</small></div>';
      html += '<div class="sj-char" style="--c:' + elColor(p.branchEl) + '" data-el="' + p.branchEl + '"><b>' + p.branch + '</b><small>' + p.branchKo + ' · ' + elName(p.branchEl, lang) + '</small>' + (isGm ? '<span class="sj-gm" title="' + T('공망', 'Void') + '">' + T('공망', 'void') + '</span>' : '') + '</div>';
      html += '<div class="sj-pillar__tg sj-pillar__tg--b">' + esc(tgLabel(p.branchTenGod, lang)) + '</div>';
      html += '<div class="sj-hid">' + p.hidden.map(function (h) { return '<span title="' + h.role + '"><b>' + h.char + '</b> ' + (lang === 'en' ? ({ '여기': 'res', '중기': 'mid', '정기': 'main' })[h.role] : h.role) + '·' + esc(tgLabel(h.tenGod, lang)) + '</span>'; }).join('') + '</div>';
      html += '<div class="sj-stage">' + T('12운성', '12 stages') + ' <b>' + esc(p.stage12Geo || '-') + '</b></div>';
      var sals = [];
      if (p.sals && p.sals.twelveSal) sals.push(p.sals.twelveSal);
      if (p.sals && p.sals.specialSals) sals = sals.concat(p.sals.specialSals);
      html += '<div class="sj-sal">' + (sals.length ? sals.map(function (s) { return '<span>' + esc(s) + '</span>'; }).join('') : '<span class="is-dim">-</span>') + '</div>';
      html += '</div>';
    });
    html += '</div>';
    if (r.gongmang) html += '<p class="sj-note">' + T('공망(空亡): ', 'Void (空亡): ') + ' ' + (lang === 'en' ? r.gongmang.branches.join(' ') : r.gongmang.branchesKo.join(' ') + ' (' + r.gongmang.branches.join(' ') + ')') + ' — ' + T('해당 지지에 채워진 글자는 힘이 옅게 드러나는 자리로 봅니다.', 'branches marked “void” are where the chart\u2019s energy shows more quietly.') + '</p>';
    html += '</div>';

    /* 오행 분포 + 음양 */
    html += '<div class="sj-card"><h3 class="sj-h3">' + T('오행 분포 · 음양', 'Five Elements · Yin/Yang') + '</h3><div class="sj-elbars">';
    ['목', '화', '토', '금', '수'].forEach(function (el) {
      var pct = r.pct[el] || 0;
      html += '<div class="sj-elbar"><span class="sj-elbar__k" style="color:' + elColor(el) + '">' + elName(el, lang) + '</span><div class="sj-elbar__track"><i style="width:' + Math.max(1, pct) + '%;background:' + elColor(el) + '"></i></div><span class="sj-elbar__v">' + pct.toFixed(1) + '%</span><span class="sj-elbar__c">' + (r.count[el] || 0) + T('개', '') + '</span></div>';
    });
    html += '</div>';
    var yy = r.yinYang, yyt = yy.yang + yy.yin || 1;
    html += '<div class="sj-yy"><span>' + T('양', 'Yang') + ' ' + yy.yang + '</span><div class="sj-yy__track"><i style="width:' + (yy.yang / yyt * 100) + '%"></i></div><span>' + T('음', 'Yin') + ' ' + yy.yin + '</span></div>';
    html += '<p class="sj-note">' + T('분포는 천간 1.0 · 지지 1.0(월지 1.5) · 지장간(정기 0.40/중기 0.25/여기 0.12) 가중치 기준입니다.', 'Weights: stem 1.0, branch 1.0 (month branch 1.5), hidden stems (main 0.40 / middle 0.25 / residual 0.12).') + '</p></div>';

    /* 강약 · 용신 */
    var stTxt = a.strength.label === '신강' ? T('신강', 'Strong') : a.strength.label === '중화' ? T('중화', 'Balanced') : T('신약', 'Weak');
    html += '<div class="sj-card"><h3 class="sj-h3">' + T('강약 · 격국 · 용신', 'Strength · Structure · Useful Element') + '</h3><div class="sj-kv">';
    html += '<div class="sj-kv__i"><span>' + T('강약', 'Strength') + '</span><b>' + stTxt + ' ' + a.strength.score + T('점', '') + '</b><small>' + T('득령·득지·득세(자평진전)', 'deukryeong · deukji · deukse') + '</small></div>';
    var gk = r.advanced && r.advanced.geukguk ? r.advanced.geukguk : '';
    html += '<div class="sj-kv__i"><span>' + T('격국', 'Structure') + '</span><b>' + esc(lang === 'en' ? (GEUKGUK_EN[gk] || gk || '-') : (gk || '-')) + '</b><small>' + T('월령 기준', 'by month branch') + '</small></div>';
    html += '<div class="sj-kv__i"><span>' + T('용신', 'Useful') + '</span><b style="color:' + elColor(a.yongsin.yong) + '">' + elName(a.yongsin.yong, lang) + '</b><small>' + (a.yongsin.joohu ? T('계절 조후 반영', 'seasonal adjustment') : T('억부 균형', 'balance pillar')) + '</small></div>';
    html += '<div class="sj-kv__i"><span>' + T('희신', 'Helper') + '</span><b style="color:' + elColor(a.yongsin.hui) + '">' + elName(a.yongsin.hui, lang) + '</b><small>' + T('용신을 돕는 기운', 'supports the useful element') + '</small></div>';
    html += '<div class="sj-kv__i"><span>' + T('기신', 'Caution') + '</span><b style="color:' + elColor(a.yongsin.gi[0] || '토') + '">' + a.yongsin.gi.map(function (e) { return elName(e, lang); }).join(' · ') + '</b><small>' + T('덜어 내면 좋은 기운', 'hold back') + '</small></div>';
    if (r.advanced && r.advanced.yongsin && r.advanced.yongsin.length) {
      html += '<div class="sj-kv__i"><span>' + T('엔진 보조 처방', 'Engine hint') + '</span><b>' + r.advanced.yongsin.join(' ') + '</b><small>ssaju ' + esc(r.version.ssaju) + '</small></div>';
    }
    html += '</div></div>';

    /* 합충형파해 */
    html += '<div class="sj-card"><h3 class="sj-h3">' + T('원국 합충형파해', 'Combinations & Clashes') + '</h3>';
    if (r.relations.length) {
      html += '<div class="sj-chips">' + r.relations.map(function (rel) {
        var neg = ['충', '형', '파', '해', '원진'].indexOf(rel.type) >= 0;
        return '<span class="sj-chip ' + (neg ? 'sj-chip--warn' : 'sj-chip--good') + '">' + esc(rel.label) + ' <small>' + rel.pillars.map(function (k) { return labels[k]; }).join('·') + '</small></span>';
      }).join('') + '</div>';
    } else html += '<p class="sj-sub">' + T('원국 안에 두드러진 합·충은 없습니다.', 'No prominent combination or clash inside the natal chart.') + '</p>';
    html += '</div>';

    /* 대운 */
    if (r.daeun && r.daeun.list && r.daeun.list.length) {
      var cur = r.daeun.current;
      html += '<div class="sj-card"><h3 class="sj-h3">' + T('대운 타임라인', 'Luck Pillar Timeline') + '</h3>';
      html += '<p class="sj-sub">' + T('대운수 ' + r.daeun.startAge + '세 · ' + (r.daeun.direction === 'forward' ? '순행' : '역행'), 'Starts age ' + r.daeun.startAge + ' · ' + (r.daeun.direction === 'forward' ? 'forward' : 'backward')) + (cur ? ' · ' + T('현재 ', 'current: ') + '<b>' + cur.ganzhi + '</b> (' + cur.startAge + '~' + cur.endAge + ')' : '') + '</p>';
      html += '<div class="sj-daeun">';
      r.daeun.list.forEach(function (d) {
        var isCur = cur && d.startAge === cur.startAge && d.ganzhi === cur.ganzhi;
        html += '<div class="sj-daeun__i' + (isCur ? ' is-current' : '') + '">' + (isCur ? '<em>' + T('현재', 'now') + '</em>' : '') + '<span class="age">' + d.startAge + '~' + d.endAge + T('세', '') + '</span><b class="gz">' + d.ganzhi + '</b><span class="tg">' + esc(tgLabel(d.stemTenGod, lang)) + '/' + esc(tgLabel(d.branchTenGod, lang)) + '</span><span class="yr">' + d.startYear + '</span></div>';
      });
      html += '</div>';
      html += '<p class="sj-note">' + T('대운은 ssaju 엔진 계산(절기 거리 기반, 3일=1년)이며, 현재 대운은 원국과의 합충에 따라 해마다 체감이 달라집니다.', 'Luck pillars follow the ssaju engine (3 days = 1 year from the adjacent solar term); how a pillar feels year to year follows its combinations with the natal chart.') + '</p>';
      html += '</div>';
    }

    /* 방법론 · 출처 */
    html += '<div class="sj-card sj-method"><h3 class="sj-h3">' + T('계산 방법과 오픈소스 출처', 'Method & Open-Source Credits') + '</h3>';
    html += '<ul class="sj-src">';
    html += '<li><b>manseryeok ' + esc(r.version.manseryeok) + '</b> (' + esc(r.version.manseryeokLicense) + ') — ' + T('한국천문연구원(KASI) 정본 음양력 1391~2100, 분 단위 24절기 1800~2300, 진태양시(경도·균시차·서머타임), 야자시/조자시.', 'KASI lunar calendar (1391–2100), minute-precise 24 solar terms (1800–2300), true solar time and day-boundary options.') + '</li>';
    html += '<li><b>ssaju ' + esc(r.version.ssaju) + '</b> (' + esc(r.version.ssajuLicense) + ') — ' + T('십신·12운성·합충형파해·신살·격국·용신·대운·세운·월운·공망.', 'Ten gods, twelve stages, combinations and clashes, spirits, structure, useful element, luck pillars and yearly/monthly cycles.') + '</li>';
    html += '<li>' + T('교차 검증으로 ssaju의 절입 경계(±수분)·음력 변환 오차를 확인해, 연·월·일·시주와 음양력 변환은 manseryeok 정본을 기준으로 하고 ssaju는 분석 데이터로 병용합니다.', 'Cross-checks showed minute-level term-boundary error and a lunar-calendar offset in ssaju, so pillars and date conversion use manseryeok as the authority while ssaju supplies analysis data.') + '</li>';
    html += '<li><a class="link-arrow" href="../articles/ai-content-curation-guide.html" hidden>' + T('읽을거리', 'Read more') + '</a></li>';
    html += '</ul></div>';

    box.innerHTML = html;
  }

  /* ---------- 탭 2: 2027 신년운세 ---------- */
  function renderFortune() {
    var box = $('fortuneOut');
    if (!state.me) { box.innerHTML = emptyState(); return; }
    var r = state.me.result, a = state.me.analysis, lang = getLang();
    var html = '';
    html += '<div class="sj-card sj-hero-card">';
    html += '<div class="sj-hero-card__mk">' + miniMk('sj-mk--hero') + '<span class="sj-hero-card__tag">' + T('2027 도사 멍쿵이', 'Mungkoong the 2027 Sage') + '</span></div>';
    html += '<div class="sj-hero-card__body"><span class="eyebrow">2027 ' + T('정미년 총운', 'Jeongmi Year') + '</span>';
    html += '<p class="sj-headline">' + esc(a.headline) + '</p>';
    html += '<div class="sj-scores">' + scoreRing(a.scores.total, T('총운', 'Overall')) + '<div class="sj-scores__meters">' +
      meter(T('💰 금전운', '💰 Money'), a.scores.money, '#E2FF00') +
      meter(T('💼 직장·사업운', '💼 Career'), a.scores.career, '#2EE6A6') +
      meter(T('💗 연애·결혼운', '💗 Love'), a.scores.love, '#FF7E9D') +
      meter(T('🩺 건강·컨디션', '🩺 Health'), a.scores.health, '#3CC8F0') + '</div></div>';
    html += '</div></div>';

    html += '<div class="sj-card"><h3 class="sj-h3">' + T('🔮 2027 정미년이 내 원국에 들어오는 구조', 'How 2027 丁未 meets your chart') + '</h3>';
    html += '<div class="sj-sechips"><span class="sj-chip">' + T('세운 丁未', 'Year 丁未') + '</span><span class="sj-chip">' + T('천간 丁 · ', 'stem 丁 · ') + esc(tgLabel(a.se.stemTenGod, lang)) + '</span><span class="sj-chip">' + T('지지 未 · ', 'branch 未 · ') + esc(tgLabel(a.se.branchTenGod, lang)) + '</span>' + a.se.hidden.map(function (h) { return '<span class="sj-chip sj-chip--dim">' + h.char + ' ' + (lang === 'en' ? ({ '여기': 'res', '중기': 'mid', '정기': 'main' })[h.role] : h.role) + ' · ' + esc(tgLabel(h.tenGod, lang)) + '</span>'; }).join('') + '</div>';
    html += listLines(a.summary) + '</div>';

    /* 금전 */
    html += sectionCard('💰', T('금전운', 'Money'), a.scores.money, a.grades.money, a.money.lines, a.money.tips, a.money.goodMonths, a.money.cautionMonths);
    html += sectionCard('💼', T('직장·사업운', 'Career & Business'), a.scores.career, a.grades.career, a.career.lines, [], [], []);
    html += sectionCard('💗', T('연애·결혼운', 'Love & Marriage'), a.scores.love, a.grades.love, a.love.lines, [], a.love.goodMonths, []);
    html += sectionCard('🩺', T('건강·컨디션', 'Health & Energy'), a.scores.health, a.grades.health, a.health.lines, a.health.tips, [], []);

    /* 월별 차트 */
    html += '<div class="sj-card"><h3 class="sj-h3">📅 2027 ' + T('월별 12개월 흐름', 'Month-by-month flow') + '</h3>';
    html += '<div class="sj-chart-wrap"><svg class="sj-chart" viewBox="0 0 360 168" role="img" aria-label="' + T('2027년 월별 운세 점수 차트', '2027 monthly score chart') + '">';
    html += '<line x1="6" y1="128" x2="354" y2="128" stroke="rgba(255,255,255,.14)" stroke-width="1"/>';
    html += '<line x1="6" y1="72" x2="354" y2="72" stroke="rgba(255,255,255,.07)" stroke-width="1" stroke-dasharray="3 4"/>';
    html += '<text x="6" y="20" class="sj-chart__t">' + T('점수', 'score') + '</text>';
    a.months.forEach(function (m, i) {
      var h = Math.max(4, Math.round(m.score / 100 * 108));
      var x = 10 + i * 29, y = 128 - h;
      var col = m.score >= 72 ? '#E2FF00' : m.score >= 55 ? '#2EE6A6' : m.score >= 42 ? '#F2B441' : '#FF5E4D';
      html += '<rect x="' + x + '" y="' + y + '" width="18" height="' + h + '" rx="4" fill="' + col + '" opacity="' + (m.score >= 72 ? '1' : '.82') + '"/>';
      html += '<text x="' + (x + 9) + '" y="' + (y - 4) + '" text-anchor="middle" class="sj-chart__s">' + m.score + '</text>';
      html += '<text x="' + (x + 9) + '" y="143" text-anchor="middle" class="sj-chart__m">' + m.month + '</text>';
      html += '<text x="' + (x + 9) + '" y="157" text-anchor="middle" class="sj-chart__p">' + m.pillar + '</text>';
    });
    html += '</svg></div>';
    html += '<p class="sj-note">' + T('월건은 2027 정미년(입춘 2027-02-04) 기준 寅월부터의 12개월입니다. 양력 1월은 입춘 전이라 실제로는 丙午년 辛丑월의 기운이 이어집니다.', 'Month pillars follow the 2027 Jeongmi year from the 寅 month (Ipchun, 4 Feb 2027). Gregorian January still carries the 丙午 year\u2019s 辛丑 month energy.') + '</p>';
    html += '<div class="sj-months">';
    a.months.forEach(function (m) {
      var isTop = a.topMonths.indexOf(m.month) >= 0, isCau = a.cautionMonths.indexOf(m.month) >= 0;
      html += '<div class="sj-month' + (isTop ? ' is-top' : '') + (isCau ? ' is-caution' : '') + '">';
      html += '<div class="sj-month__top"><b>' + monthLabel(m.month, lang) + '</b><span class="sj-month__pz">' + m.pillar + '</span><span class="sj-month__sc" style="color:' + (m.score >= 72 ? '#E2FF00' : m.score >= 55 ? '#2EE6A6' : m.score >= 42 ? '#F2B441' : '#FF5E4D') + '">' + m.score + '</span></div>';
      html += '<div class="sj-month__tg">' + esc(tgLabel(m.stemTenGod, lang)) + ' / ' + esc(tgLabel(m.branchTenGod, lang)) + '</div>';
      html += '<div class="sj-month__kw">' + m.keywords.map(function (k) { return '<span>' + esc(k) + '</span>'; }).join('') + '</div>';
      html += '<p class="sj-month__note">' + esc(m.note) + '</p>';
      html += '</div>';
    });
    html += '</div></div>';
    box.innerHTML = html;
  }

  function sectionCard(emoji, title, score, grade, lines, tips, goodMonths, cautionMonths) {
    var lang = getLang();
    var col = score >= 70 ? '#E2FF00' : score >= 55 ? '#2EE6A6' : score >= 42 ? '#F2B441' : '#FF5E4D';
    var html = '<div class="sj-card sj-sec"><div class="sj-sec__head"><span class="sj-sec__emoji" aria-hidden="true">' + emoji + '</span><div class="sj-sec__title"><h3>' + esc(title) + '</h3><span class="sj-sec__grade">' + esc(gradeLabel(grade, lang)) + '</span></div><div class="sj-sec__score" style="color:' + col + '"><b>' + score + '</b><small>/100</small></div></div>';
    html += '<div class="sj-meter sj-meter--full"><div class="sj-meter__bar"><i style="width:' + score + '%;background:' + col + '"></i></div></div>';
    html += listLines(lines);
    if (goodMonths && goodMonths.length) html += '<div class="sj-monthchips"><span class="is-good">' + T('유리한 달', 'Best months') + '</span>' + goodMonths.map(function (m) { return '<b>' + monthLabel(m, lang) + '</b>'; }).join('') + (cautionMonths && cautionMonths.length ? '<span class="is-bad">' + T('조심할 달', 'Watch') + '</span>' + cautionMonths.map(function (m) { return '<b>' + monthLabel(m, lang) + '</b>'; }).join('') : '') + '</div>';
    if (tips && tips.length) html += '<ul class="sj-tips">' + tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>';
    html += '</div>';
    return html;
  }

  /* ---------- 탭 3: 궁합 ---------- */
  function renderMatch() {
    var out = $('matchResult');
    if (!out) return;
    if (!state.me) { out.innerHTML = '<div class="sj-card"><p class="sj-sub">' + T('먼저 위에서 내 사주를 계산해 주세요.', 'Calculate your own chart first.') + '</p></div>'; return; }
    if (!state.partner || !state.partner.compat) {
      out.innerHTML = '<div class="sj-card sj-empty"><p>' + T('상대방 정보를 입력하고 <b>💞 궁합 보기</b>를 누르면 두 사람의 궁합이 계산됩니다.', 'Enter the other person\u2019s details and press <b>💞 See compatibility</b>.') + '</p></div>';
      return;
    }
    var lang = getLang();
    var c = state.partner.compat;
    var pname = state.partner.input.name || T('상대방', 'Partner');
    var myname = state.me.input.name || T('나', 'Me');
    var html = '';
    html += '<div class="sj-card sj-compat-top"><div class="sj-compat-top__ring">' + scoreRing(c.total, T('궁합 점수', 'Score')) + '</div><div><span class="eyebrow">' + T('두 사람 궁합', 'Compatibility') + '</span><h2 class="sj-h2">' + esc(c.grade) + '</h2>';
    html += '<p class="sj-sub">' + esc(myname) + ' ' + T('일간', 'day') + ' <b>' + c.a.dayMaster.char + '(' + c.a.dayMaster.ko + '·' + elName(c.a.dayMaster.el, lang) + ')</b> × ' + esc(pname) + ' <b>' + c.b.dayMaster.char + '(' + c.b.dayMaster.ko + '·' + elName(c.b.dayMaster.el, lang) + ')</b></p>';
    html += '<p class="sj-sub">' + esc(birthLine(state.partner.result, lang)) + '</p></div></div>';

    html += '<div class="sj-card"><h3 class="sj-h3">' + T('항목별 궁합', 'Category scores') + '</h3><div class="sj-citems">';
    c.items.forEach(function (it) {
      var col = it.score >= 78 ? '#E2FF00' : it.score >= 60 ? '#2EE6A6' : it.score >= 48 ? '#F2B441' : '#FF5E4D';
      html += '<div class="sj-citem"><div class="sj-citem__top"><b>' + esc(it.label) + '</b><span style="color:' + col + '">' + it.score + '</span></div><div class="sj-meter__bar"><i style="width:' + Math.max(2, it.score) + '%;background:' + col + '"></i></div><p>' + esc(it.note) + '</p></div>';
    });
    html += '</div></div>';

    html += '<div class="sj-two"><div class="sj-card sj-good"><h3 class="sj-h3">💚 ' + T('잘 맞는 점', 'What works well') + '</h3><ul class="sj-tips">' + c.goodPoints.map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('') + '</ul></div>';
    html += '<div class="sj-card sj-warn"><h3 class="sj-h3">🧡 ' + T('부딪히기 쉬운 점', 'Where you may clash') + '</h3><ul class="sj-tips">' + c.cautionPoints.map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('') + '</ul></div></div>';

    html += '<div class="sj-card"><h3 class="sj-h3">💡 ' + T('관계 공략 팁', 'Relationship tips') + '</h3><ul class="sj-tips sj-tips--num">' + c.tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>';

    html += '<div class="sj-card"><h3 class="sj-h3">' + T('두 사람의 2027년', 'Both of you in 2027') + '</h3><div class="sj-two sj-two--tight">';
    [['a', myname, c.a], ['b', pname, c.b]].forEach(function (x) {
      html += '<div class="sj-mini-card"><b>' + esc(x[1]) + '</b><span>' + x[2].dayMaster.char + '(' + x[2].dayMaster.ko + ') · ' + (x[2].strength.label === '신강' ? T('신강', 'Strong') : x[2].strength.label === '신약' ? T('신약', 'Weak') : T('중화', 'Balanced')) + ' ' + x[2].strength.score + '</span><span>' + T('용신 ', 'Useful ') + elName(x[2].yong, lang) + '</span><span>' + T('좋은 달 ', 'Best months ') + x[2].top.map(function (m) { return monthLabel(m, lang); }).join('·') + '</span></div>';
    });
    html += '</div></div>';
    out.innerHTML = html;
  }

  /* ---------- 탭 4: 공유 카드 ---------- */
  function renderCard() {
    var box = $('cardOut');
    if (!state.me) { box.innerHTML = emptyState(); return; }
    var lang = getLang();
    var hasPartner = !!(state.partner && state.partner.compat);
    if (state.cardMode === 'compat' && !hasPartner) state.cardMode = 'me';
    var html = '<div class="sj-card"><h3 class="sj-h3">📸 ' + T('9:16 인스타 스토리 공유 카드', '9:16 Instagram Story Card') + '</h3>';
    html += '<p class="sj-sub">' + T('생년월일시·이름은 카드에 절대 넣지 않습니다. 일간·오행 밸런스·2027 키워드·지수만 담습니다.', 'Birth date, time and name never appear on the card — only the day master, element balance, 2027 keywords and indices.') + '</p>';
    html += '<div class="sj-cardtabs" role="group">';
    html += '<button type="button" class="sj-btn sj-btn--sm' + (state.cardMode === 'me' ? ' is-on' : '') + '" data-cardmode="me">' + T('🔮 내 2027 카드', '🔮 My 2027 card') + '</button>';
    html += '<button type="button" class="sj-btn sj-btn--sm' + (state.cardMode === 'compat' ? ' is-on' : '') + '" data-cardmode="compat"' + (hasPartner ? '' : ' disabled') + '>' + T('💞 궁합 카드', '💞 Match card') + '</button>';
    html += '</div>';
    html += '<div class="sj-canvas-wrap"><canvas id="shareCanvas" width="540" height="960" aria-label="' + T('9:16 공유 카드 미리보기', '9:16 share card preview') + '"></canvas></div>';
    html += '<div class="sj-btnrow"><button type="button" class="sj-btn sj-btn--neon" id="btnDownloadCard">📥 ' + T('PNG 저장 (1080×1920)', 'Save PNG (1080×1920)') + '</button><button type="button" class="sj-btn" id="btnCopyUrl">🔗 ' + T('URL 복사', 'Copy URL') + '</button><button type="button" class="sj-btn" id="btnCopyText">📋 ' + T('결과 요약 복사', 'Copy summary') + '</button></div>';
    html += '<p class="sj-note" id="cardMsg" hidden></p>';
    html += '</div>';
    box.innerHTML = html;

    box.querySelectorAll('[data-cardmode]').forEach(function (b) {
      b.addEventListener('click', function () { state.cardMode = b.getAttribute('data-cardmode'); renderCard(); });
    });
    var dl = $('btnDownloadCard'); if (dl) dl.addEventListener('click', downloadCard);
    var cu = $('btnCopyUrl'); if (cu) cu.addEventListener('click', function () { copyText(SHARE_URL, T('링크를 복사했어요 (개인 생년월일 없음).', 'Link copied (no personal birth data).')); });
    var ct = $('btnCopyText'); if (ct) ct.addEventListener('click', function () { copyText(buildShareText(), T('결과 요약을 복사했어요.', 'Summary copied.')); });

    drawPreview();
  }

  function buildShareText() {
    var lang = getLang(); var a = state.me.analysis;
    if (state.cardMode === 'compat' && state.partner && state.partner.compat) {
      var c = state.partner.compat;
      return (lang === 'en'
        ? '2027 Jeongmi saju compatibility: ' + c.total + '/100 — ' + c.grade + ' (' + c.share.combo + ') ' + SHARE_URL
        : '2027 정미년 궁합 ' + c.total + '/100 — ' + c.grade + ' (' + c.share.combo + ') ' + SHARE_URL);
    }
    return (lang === 'en'
      ? '2027 Jeongmi saju — day master ' + a.dayMaster.char + ', ' + a.strength.labelText + '. Money ' + a.scores.money + ' · Career ' + a.scores.career + ' · Love ' + a.scores.love + ' · Health ' + a.scores.health + '. ' + SHARE_URL
      : '2027 정미년 사주 — 일간 ' + a.dayMaster.char + ' · ' + a.strength.label + ' ' + a.strength.score + '. 금전 ' + a.scores.money + ' · 직장 ' + a.scores.career + ' · 연애 ' + a.scores.love + ' · 건강 ' + a.scores.health + '. ' + SHARE_URL);
  }

  function copyText(txt, okMsg) {
    var msg = $('cardMsg');
    function done(ok) { if (msg) { msg.hidden = false; msg.textContent = ok ? okMsg : '⚠️ ' + T('복사가 막혔어요. 길게 눌러 직접 복사해 주세요: ', 'Copy blocked — long-press to copy: ') + txt; } }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { done(true); }, function () { fallback(); });
    } else fallback();
    function fallback() {
      try {
        var ta = document.createElement('textarea'); ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select(); var ok = document.execCommand('copy'); document.body.removeChild(ta); done(ok);
      } catch (e) { done(false); }
    }
  }

  /* --- HTML5 Canvas 공유 카드 그리기 (1080×1920) --- */
  function mungkoongSvg() {
    var defs = document.querySelector('.sj-svg-defs defs');
    var sym = document.getElementById('mk-sage');
    var inner = (defs ? defs.outerHTML : '') + (sym ? sym.innerHTML : '');
    return '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">' + inner + '</svg>';
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function wrapText(ctx, text, x, y, maxW, lh) {
    var words = String(text).split(' ');
    var line = '', yy = y;
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, yy); line = words[i]; yy += lh; }
      else line = test;
    }
    if (line) { ctx.fillText(line, x, yy); yy += lh; }
    return yy;
  }
  function switchLang(lang) { /* canvas cards are drawn in current page language */ return lang; }

  function drawCardCanvas(fullW, fullH, cb) {
    var lang = getLang();
    var a = state.me.analysis;
    var W = fullW, H = fullH;
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var ctx = cv.getContext('2d');
    var isCompat = state.cardMode === 'compat' && state.partner && state.partner.compat;
    var c = isCompat ? state.partner.compat : null;

    // 배경
    var g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#09090B'); g.addColorStop(0.55, '#0E0F14'); g.addColorStop(1, '#0B0A12');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // 은은한 오행 오라
    var orbs = [[0.92, 0.10, 0.45, 'rgba(226,255,0,.16)'], [0.05, 0.30, 0.40, 'rgba(60,200,240,.12)'], [0.80, 0.88, 0.50, 'rgba(255,94,77,.13)']];
    orbs.forEach(function (o) {
      var rg = ctx.createRadialGradient(W * o[0], H * o[1], 0, W * o[0], H * o[1], W * o[2]);
      rg.addColorStop(0, o[3]); rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    });
    // 별 점
    for (var i = 0; i < 90; i++) {
      var sx = (i * 7919 % 1000) / 1000 * W, sy = (i * 104729 % 1000) / 1000 * H;
      ctx.globalAlpha = 0.10 + ((i * 37) % 10) / 40;
      ctx.fillStyle = i % 3 === 0 ? '#E2FF00' : '#FFFFFF';
      ctx.fillRect(sx, sy, 2 + (i % 2), 2 + (i % 2));
    }
    ctx.globalAlpha = 1;

    // 테두리
    ctx.strokeStyle = 'rgba(226,255,0,.55)'; ctx.lineWidth = 3;
    roundRect(ctx, 26, 26, W - 52, H - 52, 46); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 1.5;
    roundRect(ctx, 40, 40, W - 80, H - 80, 36); ctx.stroke();

    // 상단 라벨
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#E2FF00'; ctx.font = '800 30px "Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif';
    ctx.fillText(isCompat ? '2027 JEONGMI · SAJU MATCH' : '2027 JEONGMI · SAJU', 78, 120);
    ctx.fillStyle = 'rgba(242,242,244,.62)'; ctx.font = '600 26px "Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif';
    ctx.fillText(lang === 'en' ? 'KoongKoong Playground' : '쿵쿵 놀이터 · 정통 만세력', 78, 162);

    // 멍쿵이 도사
    var mkSize = 300;
    var mkX = W - mkSize - 58, mkY = 96;
    try {
      var svg = mungkoongSvg();
      var img = new Image();
      img.onload = function () {
        ctx.drawImage(img, mkX, mkY, mkSize, mkSize);
        drawCardBody(ctx, W, H, lang, a, c, isCompat);
        cb(cv);
      };
      img.onerror = function () { drawCardBody(ctx, W, H, lang, a, c, isCompat); cb(cv); };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    } catch (e) {
      drawCardBody(ctx, W, H, lang, a, c, isCompat); cb(cv);
    }
  }

  function drawCardBody(ctx, W, H, lang, a, c, isCompat) {
    var x = 78, y = 240;
    if (!isCompat) {
      // 큰 제목
      ctx.textAlign = 'left';
      ctx.fillStyle = '#F2F2F4'; ctx.font = '900 66px "Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif';
      ctx.fillText(lang === 'en' ? 'Saju 2027' : '2027 정미년', x, y + 60);
      ctx.fillStyle = '#E2FF00'; ctx.font = '900 78px "Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif';
      ctx.fillText(lang === 'en' ? 'Year Ahead' : '신년운세', x, y + 148);
      y += 188;

      // 일간 배지
      ctx.fillStyle = 'rgba(255,255,255,.06)'; roundRect(ctx, x, y, 430, 130, 28); ctx.fill();
      ctx.strokeStyle = elColorHex(a.dayMaster.el); ctx.lineWidth = 3; roundRect(ctx, x, y, 430, 130, 28); ctx.stroke();
      ctx.fillStyle = elColorHex(a.dayMaster.el); ctx.font = '900 62px "Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif';
      ctx.fillText(a.dayMaster.char, x + 26, y + 86);
      ctx.fillStyle = '#F2F2F4'; ctx.font = '800 32px "Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif';
      ctx.fillText((lang === 'en' ? 'Day master · ' : '일간 · ') + (lang === 'en' ? { 목: 'Wood', 화: 'Fire', 토: 'Earth', 금: 'Metal', 수: 'Water' }[a.dayMaster.el] : a.dayMaster.el + '(' + elHanja(a.dayMaster.el) + ')'), x + 104, y + 56);
      ctx.fillStyle = 'rgba(242,242,244,.72)'; ctx.font = '600 27px "Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif';
      ctx.fillText((lang === 'en' ? 'Strength ' : '강약 ') + a.strength.labelText + ' ' + a.strength.score + (lang === 'en' ? ' · Useful ' : ' · 용신 ') + (lang === 'en' ? { 목: 'Wood', 화: 'Fire', 토: 'Earth', 금: 'Metal', 수: 'Water' }[a.yongsin.yong] : a.yongsin.yong + '(' + elHanja(a.yongsin.yong) + ')'), x + 104, y + 100);
      y += 190;

      // 오행 밸런스
      ctx.fillStyle = 'rgba(242,242,244,.6)'; ctx.font = '700 28px "Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif';
      ctx.fillText(lang === 'en' ? 'FIVE ELEMENTS BALANCE' : '오행 밸런스', x, y);
      y += 34;
      ['목', '화', '토', '금', '수'].forEach(function (el) {
        var pct = state.me.result.pct[el] || 0;
        ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.font = '700 26px "Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif';
        ctx.fillText((lang === 'en' ? { 목: 'Wood', 화: 'Fire', 토: 'Earth', 금: 'Metal', 수: 'Water' }[el] : el), x, y + 24);
        ctx.fillStyle = 'rgba(255,255,255,.08)'; roundRect(ctx, x + 92, y + 2, 560, 26, 13); ctx.fill();
        ctx.fillStyle = elColorHex(el); roundRect(ctx, x + 92, y + 2, Math.max(14, 560 * pct / 100), 26, 13); ctx.fill();
        ctx.fillStyle = 'rgba(242,242,244,.75)'; ctx.font = '600 24px "Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif';
        ctx.fillText(pct.toFixed(0) + '%', x + 672, y + 24);
        y += 52;
      });
      y += 28;

      // 2027 키워드
      ctx.fillStyle = 'rgba(242,242,244,.6)'; ctx.font = '700 28px "Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif';
      ctx.fillText(lang === 'en' ? '2027 KEYWORDS' : '2027 핵심 키워드', x, y);
      y += 26;
      var kx = x, ky = y;
      a.share.keywords.forEach(function (kw, i) {
        ctx.font = '800 32px "Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif';
        var tw = ctx.measureText(kw).width + 46;
        if (kx + tw > W - 78) { kx = x; ky += 70; }
        ctx.fillStyle = 'rgba(226,255,0,.12)'; roundRect(ctx, kx, ky, tw, 58, 29); ctx.fill();
        ctx.strokeStyle = 'rgba(226,255,0,.55)'; ctx.lineWidth = 2; roundRect(ctx, kx, ky, tw, 58, 29); ctx.stroke();
        ctx.fillStyle = '#E2FF00'; ctx.fillText(kw, kx + 23, ky + 40);
        kx += tw + 12;
      });
      y = ky + 106;

      // 지수 카드 4개
      ctx.fillStyle = 'rgba(242,242,244,.6)'; ctx.font = '700 28px "Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif';
      ctx.fillText(lang === 'en' ? '2027 INDICES' : '2027 운세 지수', x, y);
      y += 26;
      var cards = [
        [lang === 'en' ? 'Money' : '금전운', a.scores.money],
        [lang === 'en' ? 'Career' : '직장·사업', a.scores.career],
        [lang === 'en' ? 'Love' : '연애·결혼', a.scores.love],
        [lang === 'en' ? 'Health' : '건강', a.scores.health],
        [lang === 'en' ? 'Overall' : '총운', a.scores.total]
      ];
      var cw = (W - 156 - 4 * 14) / 5, ch = 210;
      cards.forEach(function (ct, i) {
        var cx = x + i * (cw + 14);
        ctx.fillStyle = 'rgba(255,255,255,.05)'; roundRect(ctx, cx, y, cw, ch, 26); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.10)'; ctx.lineWidth = 2; roundRect(ctx, cx, y, cw, ch, 26); ctx.stroke();
        var col = ct[1] >= 70 ? '#E2FF00' : ct[1] >= 55 ? '#2EE6A6' : ct[1] >= 42 ? '#F2B441' : '#FF5E4D';
        ctx.fillStyle = col; ctx.font = '900 62px "Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(String(ct[1]), cx + cw / 2, y + 102);
        ctx.fillStyle = 'rgba(242,242,244,.72)'; ctx.font = '700 24px "Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif';
        ctx.fillText(ct[0], cx + cw / 2, y + 152);
        ctx.fillStyle = 'rgba(255,255,255,.10)'; roundRect(ctx, cx + 16, y + 172, cw - 32, 12, 6); ctx.fill();
        ctx.fillStyle = col; roundRect(ctx, cx + 16, y + 172, Math.max(12, (cw - 32) * ct[1] / 100), 12, 6); ctx.fill();
        ctx.textAlign = 'left';
      });
      y += ch + 46;

      // 한 줄 헤드라인
      ctx.fillStyle = 'rgba(242,242,244,.86)'; ctx.font = '700 30px "Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif';
      y = wrapText(ctx, a.headline, x, y, W - 156, 44);

      // 2027 월별 12개월 미니 차트
      var cy0 = Math.max(y + 34, 1420);
      if (cy0 < 1620) {
        ctx.fillStyle = 'rgba(242,242,244,.6)'; ctx.font = '700 28px "Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif';
        ctx.fillText(lang === 'en' ? '2027 MONTHLY FLOW' : '2027 월별 12개월 흐름', x, cy0);
        var bw = 46, gap = (W - 156 - bw * 12) / 11, baseY = cy0 + 264, maxH = 190;
        a.months.forEach(function (m, i) {
          var bh = Math.max(8, Math.round(m.score / 100 * maxH));
          var bx0 = x + i * (bw + gap), by0 = baseY - bh;
          var col = m.score >= 72 ? '#E2FF00' : m.score >= 55 ? '#2EE6A6' : m.score >= 42 ? '#F2B441' : '#FF5E4D';
          ctx.fillStyle = col; roundRect(ctx, bx0, by0, bw, bh, 8); ctx.fill();
          ctx.fillStyle = 'rgba(242,242,244,.75)'; ctx.font = '700 20px "Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif'; ctx.textAlign = 'center';
          ctx.fillText(String(m.month), bx0 + bw / 2, baseY + 28);
          ctx.fillStyle = 'rgba(242,242,244,.5)'; ctx.font = '600 16px "Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif';
          ctx.fillText(m.pillar, bx0 + bw / 2, baseY + 50);
          ctx.textAlign = 'left';
        });
      }
    } else {
      // 궁합 카드
      ctx.textAlign = 'left';
      ctx.fillStyle = '#F2F2F4'; ctx.font = '900 64px "Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif';
      ctx.fillText(lang === 'en' ? 'Saju Match' : '2027 정미년', x, y + 58);
      ctx.fillStyle = '#E2FF00'; ctx.font = '900 76px "Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif';
      ctx.fillText(lang === 'en' ? '2027' : '두 사람 궁합', x, y + 146);
      y += 196;

      // 점수 링
      var cx2 = W / 2, cy2 = y + 190, r = 160;
      ctx.lineWidth = 26; ctx.strokeStyle = 'rgba(255,255,255,.08)';
      ctx.beginPath(); ctx.arc(cx2, cy2, r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#E2FF00'; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(cx2, cy2, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * c.total / 100); ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#E2FF00'; ctx.font = '900 118px "Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif';
      ctx.fillText(String(c.total), cx2, cy2 + 24);
      ctx.fillStyle = 'rgba(242,242,244,.65)'; ctx.font = '700 30px "Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif';
      ctx.fillText('/ 100', cx2, cy2 + 74);
      ctx.textAlign = 'left';
      y = cy2 + r + 54;

      ctx.textAlign = 'center';
      ctx.fillStyle = '#F2F2F4'; ctx.font = '800 42px "Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif';
      wrapText(ctx, c.grade, W / 2, y, W - 160, 56);
      y += 92;
      ctx.fillStyle = 'rgba(242,242,244,.7)'; ctx.font = '700 34px "Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif';
      ctx.fillText(c.share.dayA + ' · ' + c.share.dayB + '  (' + c.share.combo + ')', W / 2, y);
      y += 70;
      ctx.textAlign = 'left';

      // 항목별 점수
      c.items.forEach(function (it) {
        ctx.fillStyle = 'rgba(242,242,244,.85)'; ctx.font = '700 28px "Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif';
        ctx.fillText(it.label, x, y + 22);
        ctx.textAlign = 'right'; ctx.fillStyle = '#E2FF00'; ctx.font = '800 28px "Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif';
        ctx.fillText(String(it.score), W - x, y + 22); ctx.textAlign = 'left';
        ctx.fillStyle = 'rgba(255,255,255,.09)'; roundRect(ctx, x, y + 40, W - x * 2, 20, 10); ctx.fill();
        var col2 = it.score >= 78 ? '#E2FF00' : it.score >= 60 ? '#2EE6A6' : it.score >= 48 ? '#F2B441' : '#FF5E4D';
        ctx.fillStyle = col2; roundRect(ctx, x, y + 40, Math.max(16, (W - x * 2) * it.score / 100), 20, 10); ctx.fill();
        y += 96;
      });
      y += 20;
      ctx.fillStyle = 'rgba(242,242,244,.6)'; ctx.font = '700 28px "Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif';
      ctx.fillText(lang === 'en' ? 'SHARED 2027 KEYWORDS' : '함께 보는 2027 키워드', x, y);
      y += 26;
      var kx2 = x, ky2 = y;
      c.share.keywords.forEach(function (kw) {
        ctx.font = '800 32px "Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif';
        var tw2 = ctx.measureText(kw).width + 46;
        if (kx2 + tw2 > W - 78) { kx2 = x; ky2 += 70; }
        ctx.fillStyle = 'rgba(226,255,0,.12)'; roundRect(ctx, kx2, ky2, tw2, 58, 29); ctx.fill();
        ctx.strokeStyle = 'rgba(226,255,0,.55)'; ctx.lineWidth = 2; roundRect(ctx, kx2, ky2, tw2, 58, 29); ctx.stroke();
        ctx.fillStyle = '#E2FF00'; ctx.fillText(kw, kx2 + 23, ky2 + 40);
        kx2 += tw2 + 12;
      });
      ky2 += 100;
      // 함께하기 좋은 달
      var shared = c.a.top.filter(function (m) { return c.b.top.indexOf(m) >= 0; });
      var pool = shared.length ? shared : c.a.top.slice(0, 2);
      ctx.fillStyle = 'rgba(242,242,244,.6)'; ctx.font = '700 28px "Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif';
      ctx.fillText(lang === 'en' ? 'GOOD MONTHS TOGETHER' : '함께하기 좋은 달', x, ky2);
      var mx = x, my = ky2 + 22;
      pool.forEach(function (m) {
        var t = (lang === 'en' ? 'Month ' : '') + m + (lang === 'en' ? '' : '월');
        ctx.font = '800 34px "Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif';
        var w3 = ctx.measureText(t).width + 48;
        ctx.fillStyle = 'rgba(46,230,166,.14)'; roundRect(ctx, mx, my, w3, 62, 31); ctx.fill();
        ctx.fillStyle = '#9BF3D4'; ctx.fillText(t, mx + 24, my + 43);
        mx += w3 + 14;
      });
      // 한 줄 안내
      ctx.fillStyle = 'rgba(242,242,244,.55)'; ctx.font = '600 26px "Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif';
      wrapText(ctx, lang === 'en' ? 'Built from both charts — day masters, spouse palaces, element balance and 2027 flow.' : '두 사람의 원국을 실제로 계산한 결과입니다 — 일간·배우자궁·오행 보완·2027 흐름.', x, ky2 + 130, W - 156, 40);
    }

    // 푸터
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(242,242,244,.55)'; ctx.font = '600 26px "Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif';
    ctx.fillText('beathousemusic.today/tools/saju-2027.html', W / 2, H - 92);
    ctx.fillStyle = 'rgba(226,255,0,.85)'; ctx.font = '700 24px "Pretendard Variable", Pretendard, "Noto Sans KR", sans-serif';
    ctx.fillText(lang === 'en' ? 'Free · 100% in-browser · no birth data on this card' : '무료 · 모든 계산은 내 기기에서 · 이 카드에 생년월일 없음', W / 2, H - 52);
  }

  function drawPreview() {
    var prev = $('shareCanvas');
    if (!prev) return;
    drawCardCanvas(1080, 1920, function (full) {
      var pctx = prev.getContext('2d');
      pctx.clearRect(0, 0, prev.width, prev.height);
      pctx.drawImage(full, 0, 0, prev.width, prev.height);
    });
  }

  function downloadCard() {
    var msg = $('cardMsg');
    drawCardCanvas(1080, 1920, function (full) {
      try {
        var url = full.toDataURL('image/png');
        var aEl = document.createElement('a');
        aEl.href = url;
        aEl.download = (state.cardMode === 'compat' ? 'koong-saju-2027-match.png' : 'koong-saju-2027-card.png');
        document.body.appendChild(aEl); aEl.click(); document.body.removeChild(aEl);
        if (msg) { msg.hidden = false; msg.textContent = T('📥 1080×1920 PNG를 저장했어요. 다운로드 폴더를 확인해 주세요.', '📥 Saved the 1080×1920 PNG. Check your Downloads folder.'); }
      } catch (e) {
        if (msg) { msg.hidden = false; msg.textContent = '⚠️ ' + T('저장이 막혔어요. 미리보기 이미지를 길게 눌러 저장해 주세요.', 'Save blocked — long-press the preview to save it.'); }
      }
    });
  }

  function emptyState() {
    return '<div class="sj-card sj-empty"><p>' + T('왼쪽(모바일에서는 위)에서 생년월일시를 입력하고 <b>🔮 내 사주 보기</b>를 눌러 주세요.', 'Enter your birth details and press <b>🔮 See my chart</b>.') + '</p></div>';
  }

  /* ---------- 탭 전환 · 렌더 ---------- */
  function switchTab(tab) {
    state.tab = tab;
    document.querySelectorAll('.sj-tab').forEach(function (b) {
      var on = b.getAttribute('data-tab') === tab;
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.classList.toggle('is-on', on);
    });
    document.querySelectorAll('.sj-panel').forEach(function (p) {
      p.hidden = p.getAttribute('data-panel') !== tab;
    });
  }

  function renderAll() {
    renderNatal();
    renderFortune();
    renderMatch();
    renderCard();
    var tabs = document.querySelectorAll('.sj-tab');
    tabs.forEach(function (b) { if (b.getAttribute('data-tab') === 'match') b.classList.toggle('is-locked', !(state.partner && state.partner.compat)); });
  }

  function rerenderForLang() {
    if (state.me) {
      state.me.analysis = SajuInterpret.analyze(state.me.result, getLang());
      if (state.partner) {
        state.partner.analysis = SajuInterpret.analyze(state.partner.result, getLang());
        state.partner.compat = SajuInterpret.compat(state.me.result, state.partner.result, state.me.analysis, state.partner.analysis, getLang());
      }
      renderAll();
    }
  }

  /* ---------- 부팅 ---------- */
  function init() {
    // 탭
    document.querySelectorAll('.sj-tab').forEach(function (b) {
      b.addEventListener('click', function () { switchTab(b.getAttribute('data-tab')); });
    });
    // 폼 동기화
    ['f', 'p'].forEach(function (p) {
      document.querySelectorAll('input[name="' + p + 'Calendar"]').forEach(function (r) { r.addEventListener('change', function () { syncForm(p); }); });
      var tu = $(p + 'TimeUnknown'); if (tu) tu.addEventListener('change', function () { syncForm(p); });
    });
    var b1 = $('btnCalc'); if (b1) b1.addEventListener('click', computeMe);
    var b2 = $('btnCompat'); if (b2) b2.addEventListener('click', computeCompat);
    var b3 = $('btnSave'); if (b3) b3.addEventListener('click', saveLocal);
    var b4 = $('btnClear'); if (b4) b4.addEventListener('click', clearLocal);
    var meForm = $('formMe'); if (meForm) meForm.addEventListener('submit', function (e) { e.preventDefault(); computeMe(); });
    var pForm = $('formPartner'); if (pForm) pForm.addEventListener('submit', function (e) { e.preventDefault(); computeCompat(); });

    document.addEventListener('koong:lang', function () { rerenderForLang(); });

    // 저장된 입력 불러오기
    var had = loadLocal();
    syncForm('f'); syncForm('p');
    renderAll();
    if (!had) {
      // 기본 값: 오늘 날짜 기준이 아닌 빈 폼 상태 유지 (개인정보를 미리 채우지 않는다)
      switchTab('natal');
    } else {
      switchTab('natal');
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  // 라이브 점검용
  window.KOONG_SAJU = { state: state, computeMe: computeMe, computeCompat: computeCompat, switchTab: switchTab, renderAll: renderAll, getAnalysis: function () { return state.me && state.me.analysis; }, getCompat: function () { return state.partner && state.partner.compat; } };
})();
