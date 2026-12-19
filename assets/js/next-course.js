/* ============================================================================
   쿵쿵 놀이터 — 심리테스트 결과 화면 하단 '다음 코스' 추천 블록 (KR / EN)
   tests/ksbti-survival-test.html · dopamine-2027-test.html · ai-weapon-test.html 에서
   결과를 그릴 때 window.KOONG_NEXT.render(testId, lang) 를 불러 씁니다.
   링크는 tests/ 폴더 기준 상대 경로입니다.
   ========================================================================== */
(function () {
  'use strict';

  var ITEMS = {
    ksbti: {
      emoji: '🧪', accent: '#E2FF00', href: 'ksbti-survival-test.html',
      small: { ko: '무료 심리테스트 · 약 2분', en: 'Free test · 2 min' },
      title: { ko: 'K-SBTI 생존유형 테스트', en: 'K-SBTI Survival Type Test' },
      desc: { ko: '네 글자로 보는 2026→2027 연말 생존 유형 12종', en: 'Your year-end survival type in four letters — 12 types' }
    },
    dopamine: {
      emoji: '🧠', accent: '#FFD84D', href: 'dopamine-2027-test.html',
      small: { ko: '무료 심리테스트 · 약 3분', en: 'Free test · 3 min' },
      title: { ko: '2027 내 뇌 사용설명서 · 도파민 공략집', en: '2027 Brain Manual · Dopamine Playbook' },
      desc: { ko: '16문항으로 찾는 내 뇌 도파민 유형 12종', en: '16 questions to your dopamine type — 12 types' }
    },
    aiweapon: {
      emoji: '🤖', accent: '#6FE7FF', href: 'ai-weapon-test.html',
      small: { ko: '무료 심리테스트 · 약 3분', en: 'Free test · 3 min' },
      title: { ko: 'AI 시대 내 생존 무기 테스트', en: 'AI-era Survival Weapon Test' },
      desc: { ko: '15문항으로 찾는 나의 진짜 무기 12종', en: '15 questions to the weapon only you have — 12 types' }
    },
    tunnel: {
      emoji: '🌀', accent: '#6FE7FF', href: '../games/neon-tunnel-dive.html',
      small: { ko: '쿵미니게임 · 3D 한 손', en: 'Mini game · 3D one-thumb' },
      title: { ko: '360° 네온 터널 다이브', en: '360° Neon Tunnel Dive' },
      desc: { ko: '엄지로 터널을 돌리며 낙하하는 원샷 원킬 게임', en: 'Spin the tunnel and dive — a one-hit-kill run' }
    },
    surfer: {
      emoji: '⚡', accent: '#FFD84D', href: '../games/cosmic-surfer.html',
      small: { ko: '쿵미니게임 · 3D 러너', en: 'Mini game · 3D runner' },
      title: { ko: '코스믹 광속 서퍼', en: 'Cosmic Surfer' },
      desc: { ko: '은하 레일 위 니어미스 질주 러너', en: 'A near-miss rail runner across neon galaxies' }
    },
    sling: {
      emoji: '🪐', accent: '#B9A0FF', href: '../games/koong-orbit-sling.html',
      small: { ko: '쿵미니게임 · 한 손', en: 'Mini game · one-handed' },
      title: { ko: '네온 궤도 슬링', en: 'Neon Orbit Sling' },
      desc: { ko: '한 손으로 궤도를 돌려 던지는 미니게임', en: 'Spin the neon orbit and sling the core' }
    },
    studio: {
      emoji: '🎭', accent: '#FF9ED2', href: '../tools/character-studio.html',
      small: { ko: '3D 도구', en: '3D tool' },
      title: { ko: '미니 3D 캐릭터 스튜디오', en: 'Mini 3D Character Studio' },
      desc: { ko: '등신·헤어·의상·포즈를 만지는 3D 아바타', en: 'Build a 3D avatar — proportions, hair, outfit, pose' }
    },
    gif: {
      emoji: '🎁', accent: '#E2FF00', href: '../newyear-2027-gif.html',
      small: { ko: '무료 선물', en: 'Free gift' },
      title: { ko: '2027 새해 인사 GIF 80종', en: '80 free 2027 New Year GIFs' },
      desc: { ko: '정미년 양띠 움짤, 카톡 인사말로 바로', en: 'Year-of-the-Sheep greetings for your group chat' }
    }
  };

  /* 테스트별 추천 조합 — 다른 심리테스트 2개 + 게임·3D 도구 5개 */
  var PLAN = {
    ksbti:    { tests: ['dopamine', 'aiweapon'], fun: ['tunnel', 'surfer', 'sling', 'studio', 'gif'] },
    dopamine: { tests: ['ksbti', 'aiweapon'],    fun: ['tunnel', 'surfer', 'sling', 'studio', 'gif'] },
    aiweapon: { tests: ['dopamine', 'ksbti'],    fun: ['tunnel', 'surfer', 'sling', 'studio', 'gif'] }
  };

  var UI = {
    ko: {
      kicker: 'NEXT COURSE',
      title: '이 결과랑 어울리는 다음 코스 🎯',
      sub: '방금 본 내 유형과 함께 즐기기 좋은 테스트·게임·도구예요. 전부 무료, 로그인 없이 바로.',
      tests: '다른 심리테스트',
      fun: '한 판 놀고 가기 · 3D 도구'
    },
    en: {
      kicker: 'NEXT COURSE',
      title: 'Next courses that fit this result 🎯',
      sub: 'Tests, games and tools that pair well with the type you just saw. All free, no sign-up.',
      tests: 'More tests',
      fun: 'Quick games · 3D tools'
    }
  };

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function card(id, lg) {
    var it = ITEMS[id];
    if (!it) return '';
    return '<a class="nx-card" href="' + it.href + '" style="--nx-accent:' + it.accent + '">' +
      '<span class="nx-card__emoji" aria-hidden="true">' + it.emoji + '</span>' +
      '<span class="nx-card__body">' +
        '<small>' + esc(it.small[lg]) + '</small>' +
        '<strong>' + esc(it.title[lg]) + '</strong>' +
        '<span>' + esc(it.desc[lg]) + '</span>' +
      '</span>' +
      '<span class="nx-card__arrow" aria-hidden="true">→</span>' +
    '</a>';
  }

  function render(testId, lang) {
    var p = PLAN[testId];
    if (!p) return '';
    var lg = lang === 'en' ? 'en' : 'ko';
    var u = UI[lg];
    return '<section class="nx" aria-label="' + esc(u.title) + '">' +
      '<span class="nx__kicker">' + u.kicker + '</span>' +
      '<h3 class="nx__title">' + u.title + '</h3>' +
      '<p class="nx__sub">' + u.sub + '</p>' +
      '<div class="nx__group">' +
        '<p class="nx__label">' + u.tests + '</p>' +
        '<div class="nx__grid">' + p.tests.map(function (id) { return card(id, lg); }).join('') + '</div>' +
      '</div>' +
      '<div class="nx__group">' +
        '<p class="nx__label">' + u.fun + '</p>' +
        '<div class="nx__grid">' + p.fun.map(function (id) { return card(id, lg); }).join('') + '</div>' +
      '</div>' +
    '</section>';
  }

  window.KOONG_NEXT = { render: render };
})();
