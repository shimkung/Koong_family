/* ==========================================================================
   쿵쿵 놀이터 (KoongKoong Playground) — 공용 스크립트
   1) KR / EN 언어 모드            2) 모바일 메뉴
   3) 홈: 대표 신작 카드 · 카테고리 필터 · 검색 · 목록 렌더
   4) 연도 표기
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- 0) 공용 유틸 ---------- */
  var LANG_KEY = 'koong_lang';

  /* 목록 필터 묶음 — data/catalog.js 의 cat 값을 묶어서 보여 준다.
     cats: null 이면 '전체'. 옛 링크(?cat=drama 등)는 날개(cat) 이름 그대로도 받는다. */
  var GROUPS = [
    { key: 'all',   ko: '전체',       en: 'All',               cats: null },
    { key: 'game',  ko: '미니게임',    en: 'Mini games',        cats: ['game'] },
    { key: 'test',  ko: '심리테스트',  en: 'Personality tests', cats: ['test'] },
    { key: 'saju',  ko: '사주·운세',   en: 'Saju & fortune',   cats: ['saju'] },
    { key: 'novel', ko: '쿵소설',      en: 'Novels',           cats: ['novel'] },
    { key: 'tool',  ko: '3D·도구',     en: '3D & tools',       cats: ['tool'] },
    { key: 'read',  ko: '읽을거리',    en: 'Reading',          cats: ['drama', 'book', 'ai'] },
    { key: 'gift',  ko: '무료 선물',   en: 'Free gifts',       cats: ['gift'] }
  ];

  /* 카드에 붙는 분류 라벨 */
  var CATS = [
    { key: 'game',  ko: '미니게임',    en: 'Mini game' },
    { key: 'tool',  ko: '3D 도구',     en: '3D tool' },
    { key: 'test',  ko: '심리테스트',  en: 'Personality test' },
    { key: 'saju',  ko: '사주·운세',   en: 'Saju & fortune' },
    { key: 'novel', ko: '쿵소설',      en: 'Novel' },
    { key: 'drama', ko: '드라마·영화', en: 'Drama & film' },
    { key: 'book',  ko: '책 리뷰',     en: 'Book review' },
    { key: 'ai',    ko: 'AI 가이드',   en: 'AI guide' },
    { key: 'gift',  ko: '무료 선물',   en: 'Free gift' }
  ];

  var I18N = {
    newer:     { ko: '신작',   en: 'New' },
    cta:       { ko: '지금 플레이 (무료)', en: 'Play now (free)' },
    searchPh:  { ko: '제목·설명 검색', en: 'Search titles and descriptions' },
    searchAria:{ ko: '콘텐츠 검색', en: 'Search content' },
    results:   { ko: '검색 결과', en: 'Results' },
    unit:      { ko: '개', en: '' },
    empty:     { ko: '조건에 맞는 콘텐츠가 없습니다. 검색어를 지우거나 다른 카테고리를 골라 보세요.',
                 en: 'Nothing matches. Clear the search or pick another category.' }
  };

  function safeGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function safeSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function getLang() { return safeGet(LANG_KEY) === 'en' ? 'en' : 'ko'; }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function pick(obj, lang) {
    if (obj == null) return '';
    if (typeof obj === 'string') return obj;
    return obj[lang] != null ? obj[lang] : (obj.ko || '');
  }

  function catLabel(key, lang) {
    for (var i = 0; i < CATS.length; i++) if (CATS[i].key === key) return CATS[i][lang];
    return key;
  }

  function groupByKey(key) {
    for (var i = 0; i < GROUPS.length; i++) if (GROUPS[i].key === key) return GROUPS[i];
    return null;
  }

  function groupOfCat(cat) {
    for (var i = 0; i < GROUPS.length; i++) {
      var g = GROUPS[i];
      if (g.cats && g.cats.indexOf(cat) !== -1) return g;
    }
    return null;
  }

  /* 필터 키 → 분류(cat) 배열. 그룹 키가 아니면 날개(cat) 이름 하나로 본다. */
  function keyToCats(key) {
    var g = groupByKey(key);
    if (g) return g.cats;
    return [key];
  }

  function keyLabel(key, lang) {
    var g = groupByKey(key);
    return g ? g[lang] : catLabel(key, lang);
  }

  /* ---------- 1) 언어 모드 ---------- */
  function applyLang(lang) {
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('data-lang', lang);

    document.querySelectorAll('[data-ko]').forEach(function (el) {
      var v = lang === 'en' ? (el.getAttribute('data-en') || el.getAttribute('data-ko')) : el.getAttribute('data-ko');
      el.innerHTML = v;
    });
    document.querySelectorAll('[data-ko-aria]').forEach(function (el) {
      var v = lang === 'en' ? (el.getAttribute('data-en-aria') || el.getAttribute('data-ko-aria')) : el.getAttribute('data-ko-aria');
      el.setAttribute('aria-label', v);
    });
    document.querySelectorAll('[data-ko-title]').forEach(function (el) {
      var v = lang === 'en' ? (el.getAttribute('data-en-title') || el.getAttribute('data-ko-title')) : el.getAttribute('data-ko-title');
      el.setAttribute('title', v);
    });
    document.querySelectorAll('[data-ko-placeholder]').forEach(function (el) {
      var v = lang === 'en' ? (el.getAttribute('data-en-placeholder') || el.getAttribute('data-ko-placeholder')) : el.getAttribute('data-ko-placeholder');
      el.setAttribute('placeholder', v);
    });
    document.querySelectorAll('[data-lang-btn]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-lang-btn') === lang ? 'true' : 'false');
    });
    document.dispatchEvent(new CustomEvent('koong:lang', { detail: { lang: lang } }));
  }

  function setLang(lang) {
    safeSet(LANG_KEY, lang);
    applyLang(lang);
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-lang-btn]') : null;
    if (!b) return;
    setLang(b.getAttribute('data-lang-btn'));
  });

  /* ---------- 2) 모바일 메뉴 ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('siteNav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  /* ---------- 3) 홈: 대표 신작 · 필터 · 검색 · 목록 ---------- */
  var grid = document.getElementById('catalogGrid');
  var filterBar = document.getElementById('catalogFilters');
  var featureBox = document.getElementById('featuredCard');
  var titleEl = document.getElementById('catalogTitle');
  var searchInput = document.getElementById('catalogSearch');
  var items = (window.KOONG_CATALOG || []).slice();
  var state = { key: 'all', q: '' };

  function dateVal(s) {
    var t = Date.parse(String(s) + 'T00:00:00');
    return isNaN(t) ? 0 : t;
  }

  function sortByDate(arr) {
    return arr.slice().sort(function (a, b) { return dateVal(b.date) - dateVal(a.date); });
  }

  var newest = items.reduce(function (m, i) { return Math.max(m, dateVal(i.date)); }, 0);
  var NEW_WINDOW = 7 * 24 * 3600 * 1000;

  /* 최근 7일 안에 올라온 신작에만 NEW 배지를 붙인다 */
  function isNew(item) {
    if (!item['new']) return false;
    if (!newest) return true;
    return (newest - dateVal(item.date)) <= NEW_WINDOW;
  }

  /* 대표 신작: featured:true 로 지정한 항목 → 없으면 가장 최근 new 항목(연재 소설 제외) */
  function pickFeatured() {
    var i;
    for (i = 0; i < items.length; i++) if (items[i].featured) return items[i];
    var sorted = sortByDate(items);
    for (i = 0; i < sorted.length; i++) if (sorted[i]['new'] && sorted[i].cat !== 'novel') return sorted[i];
    return sorted[0] || null;
  }

  function fmtDate(str, lang) {
    var p = String(str).split('-');
    if (p.length !== 3) return str;
    var y = p[0], m = parseInt(p[1], 10), d = parseInt(p[2], 10);
    if (lang === 'en') {
      var M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return M[m - 1] + ' ' + d + ', ' + y;
    }
    return y + '년 ' + m + '월 ' + d + '일';
  }

  function renderFeatured() {
    if (!featureBox) return;
    var lang = getLang();
    var it = pickFeatured();
    if (!it) { featureBox.innerHTML = ''; return; }
    var dateLabel = I18N.newer[lang] + ' · ' + fmtDate(it.date, lang);
    featureBox.innerHTML = '' +
      '<a class="fcard" href="' + esc(it.href) + '">' +
        '<div class="fcard__visual">' +
          '<span class="fcard__stamp">NEW</span>' +
          '<span class="fcard__emoji" aria-hidden="true">' + esc(it.emoji) + '</span>' +
          '<span class="fcard__cat">' + esc(catLabel(it.cat, lang)) + '</span>' +
        '</div>' +
        '<div class="fcard__body">' +
          '<p class="fcard__date">' + esc(dateLabel) + '</p>' +
          '<h2>' + esc(pick(it.title, lang)) + '</h2>' +
          '<p class="fcard__desc">' + esc(pick(it.desc, lang)) + '</p>' +
          '<span class="fcard__cta">▶ ' + esc(I18N.cta[lang]) + '</span>' +
        '</div>' +
      '</a>';
  }

  function matches(item) {
    var cats = keyToCats(state.key);
    if (cats && cats.indexOf(item.cat) === -1) return false;
    if (state.q) {
      var q = state.q.toLowerCase();
      var hay = [
        pick(item.title, 'ko'), pick(item.title, 'en'),
        pick(item.desc, 'ko'), pick(item.desc, 'en'),
        pick(item.tag, 'ko'), pick(item.tag, 'en')
      ].join(' ').toLowerCase();
      if (hay.indexOf(q) === -1) return false;
    }
    return true;
  }

  function itemHTML(item, lang) {
    return '' +
      '<article class="item" data-cat="' + esc(item.cat) + '">' +
        '<a class="item__link" href="' + esc(item.href) + '">' +
          '<span class="item__icon" aria-hidden="true">' + esc(item.emoji) + '</span>' +
          '<div class="item__body">' +
            '<div class="item__meta">' +
              '<span class="item__cat">' + esc(catLabel(item.cat, lang)) + '</span>' +
              (isNew(item) ? '<span class="item__new">NEW</span>' : '') +
            '</div>' +
            '<h3>' + esc(pick(item.title, lang)) + '</h3>' +
            '<p>' + esc(pick(item.desc, lang)) + '</p>' +
          '</div>' +
          '<span class="item__go" aria-hidden="true">→</span>' +
        '</a>' +
      '</article>';
  }

  function renderFilters() {
    if (!filterBar) return;
    var lang = getLang();
    var counts = { all: items.length };
    GROUPS.forEach(function (g) {
      if (!g.cats) return;
      counts[g.key] = items.filter(function (i) { return g.cats.indexOf(i.cat) !== -1; }).length;
    });
    var activeGroup = groupByKey(state.key) || groupOfCat(state.key);
    var activeKey = activeGroup ? activeGroup.key : state.key;
    filterBar.innerHTML = GROUPS.filter(function (g) { return g.key === 'all' || counts[g.key] > 0; }).map(function (g) {
      return '<button class="filter" type="button" data-filter="' + g.key + '" aria-pressed="' +
        (g.key === activeKey ? 'true' : 'false') + '">' + esc(g[lang]) + ' <b>' + (counts[g.key] || 0) + '</b></button>';
    }).join('');
  }

  function renderList() {
    if (!grid) return;
    var lang = getLang();
    var list = sortByDate(items).filter(matches);
    grid.innerHTML = list.length
      ? list.map(function (item) { return itemHTML(item, lang); }).join('')
      : '<p class="list__empty">' + esc(I18N.empty[lang]) + '</p>';

    if (titleEl) {
      var label = state.q ? I18N.results[lang] : keyLabel(state.key, lang);
      titleEl.innerHTML = esc(label) + ' <b>' + list.length + I18N.unit[lang] + '</b>';
    }
  }

  function renderCatalog() {
    renderFilters();
    renderList();
  }

  if (filterBar) {
    filterBar.addEventListener('click', function (e) {
      var b = e.target.closest('.filter');
      if (!b) return;
      state.key = b.getAttribute('data-filter');
      renderCatalog();
      var url = new URL(location.href);
      if (state.key === 'all') url.searchParams.delete('cat');
      else url.searchParams.set('cat', state.key);
      history.replaceState(null, '', url.toString());
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', function () {
      state.q = searchInput.value.trim();
      renderList();
    });
  }

  /* 주소의 ?cat= 값 (그룹 키 또는 옛 날개 cat 이름) */
  if (items.length) {
    var initial = new URLSearchParams(location.search).get('cat');
    if (initial) state.key = initial;
  }

  document.addEventListener('koong:lang', function () {
    renderFeatured();
    renderCatalog();
  });

  renderFeatured();
  renderCatalog();

  /* ---------- 4) 연도 ---------- */
  var y = document.getElementById('year');
  if (y) y.textContent = String(new Date().getFullYear());

  /* ---------- 5) 부팅: 저장된 언어 적용 ---------- */
  applyLang(getLang());
})();
