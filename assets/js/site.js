/* ==========================================================================
   쿵쿵 놀이터 (KoongKoong Playground) — 공용 스크립트
   1) 7개 언어 모드 (ko · en · ja · zh-CN · zh-TW · es · th)   2) 모바일 메뉴
   3) 홈: 대표 신작 카드 · 카테고리 필터 · 검색 · 목록 렌더
   4) 연도 표기
   --------------------------------------------------------------------------
   · 클라이언트 측 전환: localStorage('koong_lang') 값 하나만 바꾼다.
   · 공통 UI(헤더·푸터·홈) 문구는 아래 DICT[한국어 원문][언어] 로 번역하고,
     번역이 없는 서브페이지 본문 요소는 en → ko 순서로 안전하게 폴백한다.
   · 카드 30건의 다국어 문구는 data/catalog.js 의 title/desc/tag 객체에 있다.
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- 0) 공용 유틸 ---------- */
  var LANG_KEY = 'koong_lang';
  var LANGS = ['ko', 'en', 'ja', 'zh-CN', 'zh-TW', 'es', 'th'];

  /* 브랜드명 — 한국어 외에는 각 언어 표기 (CSS 의 .lang-en span 안에 들어감) */
  var BRAND = {
    ko: '쿵쿵 놀이터',
    en: 'KoongKoong Playground',
    ja: 'クンクン遊び場',
    'zh-CN': '咚咚游乐场',
    'zh-TW': '咚咚遊樂場',
    es: 'Parque KoongKoong',
    th: 'สนามเด็กเล่นคุงคุง'
  };

  /* 푸터 열 제목 — <h4 data-ft="play|read|contact"> */
  var FOOT_HEAD = {
    play:    { ko: 'Play', en: 'Play', ja: 'プレイ', 'zh-CN': '游玩', 'zh-TW': '遊玩', es: 'Jugar', th: 'เล่น' },
    read:    { ko: 'Read', en: 'Read', ja: '読む', 'zh-CN': '阅读', 'zh-TW': '閱讀', es: 'Leer', th: 'อ่าน' },
    contact: { ko: 'Contact', en: 'Contact', ja: 'お問い合わせ', 'zh-CN': '联系', 'zh-TW': '聯絡', es: 'Contacto', th: 'ติดต่อ' }
  };

  /* 공통 UI 사전 — key: 페이지의 data-ko(한국어 원문), 값: ko/en 외 5개 언어 */
  var DICT = {
    /* 헤더 · 내비게이션 */
    '쿵쿵 놀이터 홈': {
      ja: 'クンクン遊び場 ホーム', 'zh-CN': '咚咚游乐场 首页', 'zh-TW': '咚咚遊樂場 首頁',
      es: 'Inicio de Parque KoongKoong', th: 'หน้าแรกของสนามเด็กเล่นคุงคุง'
    },
    '메뉴 열기': { ja: 'メニューを開く', 'zh-CN': '打开菜单', 'zh-TW': '開啟選單', es: 'Abrir menú', th: 'เปิดเมนู' },
    '메뉴 닫기': { ja: 'メニューを閉じる', 'zh-CN': '关闭菜单', 'zh-TW': '關閉選單', es: 'Cerrar menú', th: 'ปิดเมนู' },
    '주요 메뉴': { ja: 'メインメニュー', 'zh-CN': '主菜单', 'zh-TW': '主選單', es: 'Menú principal', th: 'เมนูหลัก' },
    '홈': { ja: 'ホーム', 'zh-CN': '首页', 'zh-TW': '首頁', es: 'Inicio', th: 'หน้าแรก' },
    '게임': { ja: 'ゲーム', 'zh-CN': '游戏', 'zh-TW': '遊戲', es: 'Juegos', th: 'เกม' },
    '심리테스트': { ja: '心理テスト', 'zh-CN': '心理测试', 'zh-TW': '心理測驗', es: 'Tests', th: 'แบบทดสอบ' },
    '소설': { ja: '小説', 'zh-CN': '小说', 'zh-TW': '小說', es: 'Novelas', th: 'นิยาย' },
    '읽을거리': { ja: '読みもの', 'zh-CN': '阅读', 'zh-TW': '閱讀', es: 'Lecturas', th: 'บทอ่าน' },
    '소개': { ja: '紹介', 'zh-CN': '关于', 'zh-TW': '關於', es: 'Acerca de', th: 'เกี่ยวกับ' },
    '언어': { ja: '言語', 'zh-CN': '语言', 'zh-TW': '語言', es: 'Idioma', th: 'ภาษา' },

    /* 푸터 링크 */
    '미니게임': { ja: 'ミニゲーム', 'zh-CN': '小游戏', 'zh-TW': '小遊戲', es: 'Minijuegos', th: 'มินิเกม' },
    '3D·도구': { ja: '3D・ツール', 'zh-CN': '3D·工具', 'zh-TW': '3D·工具', es: '3D y herramientas', th: '3D·เครื่องมือ' },
    '사주·운세': { ja: '四柱・運勢', 'zh-CN': '四柱·运势', 'zh-TW': '四柱·運勢', es: 'Saju y fortuna', th: 'ซาจู·ดวงชะตา' },
    '무료 선물': { ja: '無料ギフト', 'zh-CN': '免费礼物', 'zh-TW': '免費禮物', es: 'Regalos gratis', th: 'ของขวัญฟรี' },
    '쿵소설': { ja: 'クン小説', 'zh-CN': '咚咚小说', 'zh-TW': '咚咚小說', es: 'Novelas Koong', th: 'นิยายกุง' },
    '전체 콘텐츠': { ja: 'すべてのコンテンツ', 'zh-CN': '全部内容', 'zh-TW': '全部內容', es: 'Todo el contenido', th: 'เนื้อหาทั้งหมด' },
    '문의하기': { ja: 'お問い合わせ', 'zh-CN': '联系我们', 'zh-TW': '聯絡我們', es: 'Contacto', th: 'ติดต่อเรา' },
    '개인정보처리방침': { ja: 'プライバシーポリシー', 'zh-CN': '隐私政策', 'zh-TW': '隱私權政策', es: 'Política de privacidad', th: 'นโยบายความเป็นส่วนตัว' },
    '이용약관': { ja: '利用規約', 'zh-CN': '使用条款', 'zh-TW': '使用條款', es: 'Términos de uso', th: 'ข้อกำหนดการใช้งาน' },
    '문의': { ja: 'お問い合わせ', 'zh-CN': '联系', 'zh-TW': '聯絡', es: 'Contacto', th: 'ติดต่อ' },
    '사이트맵': { ja: 'サイトマップ', 'zh-CN': '网站地图', 'zh-TW': '網站地圖', es: 'Mapa del sitio', th: 'แผนผังเว็บไซต์' },
    '설치 없이 브라우저에서 바로 즐기는 게임과 심리테스트, 연재 소설, 3D 도구, 읽을거리를 한 사람이 직접 만들고 운영합니다.': {
      ja: 'インストール不要でブラウザからすぐ遊べるゲーム、心理テスト、連載小説、3Dツール、読みものを、ひとりで作って運営しています。',
      'zh-CN': '无需安装、打开浏览器即可游玩的游戏、心理测试、连载小说、3D 工具与阅读内容，全部由一个人亲手制作和运营。',
      'zh-TW': '無需安裝、打開瀏覽器即可遊玩的遊戲、心理測驗、連載小說、3D 工具與閱讀內容，全部由一個人親手製作與營運。',
      es: 'Juegos, tests de personalidad, novelas por entregas, herramientas 3D y lecturas: todo creado y gestionado por una sola persona, listo para jugar en tu navegador.',
      th: 'เกม แบบทดสอบจิตวิทยา นิยายรายตอน เครื่องมือ 3D และบทอ่านที่เล่นได้ทันทีในเบราว์เซอร์โดยไม่ต้องติดตั้ง ทั้งหมดสร้างและดูแลโดยคนเดียว'
    },

    /* 홈 — 히어로 */
    '링크만 열면 바로 즐기는 <em>놀이터</em>.': {
      ja: 'リンクを開くだけですぐ遊べる<em>遊び場</em>。',
      'zh-CN': '打开链接就能马上玩的<em>游乐场</em>。',
      'zh-TW': '打開連結就能馬上玩的<em>遊樂場</em>。',
      es: 'Un <em>parque de juegos</em> que se abre con un solo enlace.',
      th: '<em>สนามเด็กเล่น</em>ที่เปิดลิงก์แล้วเล่นได้ทันที'
    },
    '게임·심리테스트·연재소설·3D 도구·읽을거리까지 — 쿵쿵 놀이터의 모든 것은 한 사람이 직접 기획하고 만듭니다. 설치도 회원가입도 없이 브라우저에서 바로 즐기세요.': {
      ja: 'ゲーム・心理テスト・連載小説・3Dツール・読みものまで — クンクン遊び場のすべてを、ひとりで企画し作っています。インストールも会員登録も不要、ブラウザからすぐに楽しめます。',
      'zh-CN': '游戏、心理测试、连载小说、3D 工具与阅读内容 — 咚咚游乐场的一切都由一个人亲自策划和制作。无需安装、无需注册，打开浏览器即刻畅玩。',
      'zh-TW': '遊戲、心理測驗、連載小說、3D 工具與閱讀內容 — 咚咚遊樂場的一切都由一個人親自策劃和製作。無需安裝、無需註冊，打開瀏覽器即刻暢玩。',
      es: 'Juegos, tests de personalidad, novelas por entregas, herramientas 3D y lecturas: todo en Parque KoongKoong lo planifica y construye una sola persona. Sin instalar ni registrarte: ábrelo en tu navegador.',
      th: 'ทั้งเกม แบบทดสอบจิตวิทยา นิยายรายตอน เครื่องมือ 3D และบทอ่าน — ทุกอย่างในสนามเด็กเล่นคุงคุงคิดและทำขึ้นโดยคนเพียงคนเดียว เล่นได้ทันทีในเบราว์เซอร์ ไม่ต้องติดตั้ง ไม่ต้องสมัครสมาชิก'
    },

    /* 홈 — 대표 신작 · 검색 · 필터 */
    '대표 신작': { ja: '注目の新作', 'zh-CN': '代表新作', 'zh-TW': '代表新作', es: 'Estreno destacado', th: 'ผลงานใหม่แนะนำ' },
    '콘텐츠 검색': { ja: 'コンテンツ検索', 'zh-CN': '搜索内容', 'zh-TW': '搜尋內容', es: 'Buscar contenido', th: 'ค้นหาเนื้อหา' },
    '제목·설명 검색': { ja: 'タイトル・説明を検索', 'zh-CN': '搜索标题和说明', 'zh-TW': '搜尋標題與說明', es: 'Buscar títulos y descripciones', th: 'ค้นหาชื่อและคำอธิบาย' },
    '카테고리 필터': { ja: 'カテゴリーフィルター', 'zh-CN': '分类筛选', 'zh-TW': '分類篩選', es: 'Filtro de categorías', th: 'ตัวกรองหมวดหมู่' },

    /* 홈 — 소개 */
    '쿵쿵 놀이터는?': { ja: 'クンクン遊び場とは？', 'zh-CN': '咚咚游乐场是什么？', 'zh-TW': '咚咚遊樂場是什麼？', es: '¿Qué es Parque KoongKoong?', th: 'สนามเด็กเล่นคุงคุงคืออะไร?' },
    '쿵쿵 놀이터는 게임·심리테스트·연재소설·3D 도구·읽을거리를 한곳에 모은 1인 창작 놀이터입니다. 모든 콘텐츠를 운영자가 직접 기획하고 만들며, 쿵소설 두 작품은 매일 오전 7시에 새 회차가 올라옵니다.': {
      ja: 'クンクン遊び場は、ゲーム・心理テスト・連載小説・3Dツール・読みものを一か所に集めたひとり運営の創作遊び場です。すべてのコンテンツを運営者が自ら企画・制作し、クン小説の2作品は毎朝7時に新しい話が公開されます。',
      'zh-CN': '咚咚游乐场是把游戏、心理测试、连载小说、3D 工具与阅读内容汇聚一处的个人创作乐园。所有内容都由运营者亲自策划制作，两部咚咚小说每天早上 7 点更新新章节。',
      'zh-TW': '咚咚遊樂場是把遊戲、心理測驗、連載小說、3D 工具與閱讀內容匯聚一處的個人創作樂園。所有內容都由營運者親自策劃製作，兩部咚咚小說每天早上 7 點更新新章節。',
      es: 'Parque KoongKoong es un espacio creativo individual que reúne juegos, tests de personalidad, novelas por entregas, herramientas 3D y lecturas. Cada pieza la planifica y construye su creador, y las dos novelas seriales publican capítulo nuevo cada día a las 7 de la mañana (hora de Corea).',
      th: 'สนามเด็กเล่นคุงคุงคือพื้นที่สร้างสรรค์ของคนคนเดียวที่รวมเกม แบบทดสอบจิตวิทยา นิยายรายตอน เครื่องมือ 3D และบทอ่านไว้ในที่เดียว ทุกเนื้อหาผู้ดูแลเว็บคิดและสร้างเอง โดยนิยายทั้งสองเรื่องลงตอนใหม่ทุกวันเวลา 7 โมงเช้า'
    },
    '설치·회원가입 없음': { ja: 'インストール・会員登録なし', 'zh-CN': '无需安装、无需注册', 'zh-TW': '無需安裝、無需註冊', es: 'Sin instalar ni registrarse', th: 'ไม่ต้องติดตั้ง ไม่ต้องสมัคร' },
    '전부 무료': { ja: 'すべて無料', 'zh-CN': '全部免费', 'zh-TW': '全部免費', es: 'Todo gratis', th: 'ฟรีทั้งหมด' },
    '모든 계산은 브라우저 안에서': { ja: '計算はすべてブラウザ内で', 'zh-CN': '所有计算都在浏览器内完成', 'zh-TW': '所有計算都在瀏覽器內完成', es: 'Todo se calcula en tu navegador', th: 'คำนวณทุกอย่างในเบราว์เซอร์' },
    '매일 오전 7시 쿵소설 연재': { ja: '毎朝7時にクン小説連載', 'zh-CN': '每天早上 7 点更新咚咚小说', 'zh-TW': '每天早上 7 點更新咚咚小說', es: 'Novela nueva cada día a las 7 a. m. (KST)', th: 'นิยายลงทุกวัน 7 โมงเช้า' },
    '놀이터 소개 보기': { ja: '遊び場の紹介を見る', 'zh-CN': '查看乐园介绍', 'zh-TW': '查看樂園介紹', es: 'Conoce el parque', th: 'ดูข้อมูลสนามเด็กเล่น' },

    /* 404 */
    '홈으로 가기': { ja: 'ホームへ戻る', 'zh-CN': '返回首页', 'zh-TW': '返回首頁', es: 'Volver al inicio', th: 'กลับหน้าแรก' },
    '게임 둘러보기': { ja: 'ゲームを見てみる', 'zh-CN': '逛逛游戏', 'zh-TW': '逛逛遊戲', es: 'Ver los juegos', th: 'ดูเกมทั้งหมด' }
  };

  /* 목록 필터 묶음 — data/catalog.js 의 cat 값을 묶어서 보여 준다.
     cats: null 이면 '전체'. 옛 링크(?cat=drama 등)는 날개(cat) 이름 그대로도 받는다. */
  var GROUPS = [
    { key: 'all',   ko: '전체',       en: 'All',               ja: 'すべて',    'zh-CN': '全部',   'zh-TW': '全部',   es: 'Todo',                th: 'ทั้งหมด',        cats: null },
    { key: 'game',  ko: '미니게임',    en: 'Mini games',        ja: 'ミニゲーム', 'zh-CN': '小游戏', 'zh-TW': '小遊戲', es: 'Minijuegos',          th: 'มินิเกม',        cats: ['game'] },
    { key: 'test',  ko: '심리테스트',  en: 'Personality tests', ja: '心理テスト', 'zh-CN': '心理测试', 'zh-TW': '心理測驗', es: 'Tests de personalidad', th: 'แบบทดสอบจิตวิทยา', cats: ['test'] },
    { key: 'saju',  ko: '사주·운세',   en: 'Saju & fortune',    ja: '四柱・運勢', 'zh-CN': '四柱·运势', 'zh-TW': '四柱·運勢', es: 'Saju y fortuna',      th: 'ซาจู·ดวงชะตา',    cats: ['saju'] },
    { key: 'novel', ko: '쿵소설',      en: 'Novels',            ja: '小説',      'zh-CN': '小说',   'zh-TW': '小說',   es: 'Novelas',             th: 'นิยาย',          cats: ['novel'] },
    { key: 'tool',  ko: '3D·도구',     en: '3D & tools',        ja: '3D・ツール', 'zh-CN': '3D·工具', 'zh-TW': '3D·工具', es: '3D y herramientas',   th: '3D·เครื่องมือ',   cats: ['tool'] },
    { key: 'read',  ko: '읽을거리',    en: 'Reading',           ja: '読みもの',  'zh-CN': '阅读',   'zh-TW': '閱讀',   es: 'Lecturas',            th: 'บทอ่าน',         cats: ['drama', 'book', 'ai'] },
    { key: 'gift',  ko: '무료 선물',   en: 'Free gifts',        ja: '無料ギフト', 'zh-CN': '免费礼物', 'zh-TW': '免費禮物', es: 'Regalos gratis',    th: 'ของขวัญฟรี',     cats: ['gift'] }
  ];

  /* 카드에 붙는 분류 라벨 */
  var CATS = [
    { key: 'game',  ko: '미니게임',    en: 'Mini game',        ja: 'ミニゲーム', 'zh-CN': '小游戏',   'zh-TW': '小遊戲',   es: 'Minijuego',          th: 'มินิเกม' },
    { key: 'tool',  ko: '3D 도구',     en: '3D tool',          ja: '3Dツール',  'zh-CN': '3D工具',   'zh-TW': '3D工具',   es: 'Herramienta 3D',     th: 'เครื่องมือ 3D' },
    { key: 'test',  ko: '심리테스트',  en: 'Personality test', ja: '心理テスト', 'zh-CN': '心理测试', 'zh-TW': '心理測驗', es: 'Test de personalidad', th: 'แบบทดสอบจิตวิทยา' },
    { key: 'saju',  ko: '사주·운세',   en: 'Saju & fortune',   ja: '四柱・運勢', 'zh-CN': '四柱·运势', 'zh-TW': '四柱·運勢', es: 'Saju y fortuna',    th: 'ซาจู·ดวงชะตา' },
    { key: 'novel', ko: '쿵소설',      en: 'Novel',            ja: '小説',      'zh-CN': '小说',     'zh-TW': '小說',     es: 'Novela',             th: 'นิยาย' },
    { key: 'drama', ko: '드라마·영화', en: 'Drama & film',     ja: 'ドラマ・映画', 'zh-CN': '剧集·电影', 'zh-TW': '劇集·電影', es: 'Drama y cine', th: 'ซีรีส์·ภาพยนตร์' },
    { key: 'book',  ko: '책 리뷰',     en: 'Book review',      ja: '書評',      'zh-CN': '书评',     'zh-TW': '書評',     es: 'Reseña de libro',    th: 'รีวิวหนังสือ' },
    { key: 'ai',    ko: 'AI 가이드',   en: 'AI guide',         ja: 'AIガイド',  'zh-CN': 'AI指南',   'zh-TW': 'AI指南',   es: 'Guía de IA',         th: 'คู่มือ AI' },
    { key: 'gift',  ko: '무료 선물',   en: 'Free gift',        ja: '無料ギフト', 'zh-CN': '免费礼物', 'zh-TW': '免費禮物', es: 'Regalo gratis',     th: 'ของขวัญฟรี' }
  ];

  var I18N = {
    newer:     { ko: '신작',   en: 'New', ja: '新着', 'zh-CN': '新作', 'zh-TW': '新作', es: 'Nuevo', th: 'ใหม่' },
    cta:       { ko: '지금 플레이 (무료)', en: 'Play now (free)', ja: '今すぐ遊ぶ（無料）', 'zh-CN': '立即游玩（免费）', 'zh-TW': '立即遊玩（免費）', es: 'Jugar ahora (gratis)', th: 'เล่นเลย (ฟรี)' },
    searchPh:  { ko: '제목·설명 검색', en: 'Search titles and descriptions', ja: 'タイトル・説明を検索', 'zh-CN': '搜索标题和说明', 'zh-TW': '搜尋標題與說明', es: 'Buscar títulos y descripciones', th: 'ค้นหาชื่อและคำอธิบาย' },
    searchAria:{ ko: '콘텐츠 검색', en: 'Search content', ja: 'コンテンツ検索', 'zh-CN': '搜索内容', 'zh-TW': '搜尋內容', es: 'Buscar contenido', th: 'ค้นหาเนื้อหา' },
    results:   { ko: '검색 결과', en: 'Results', ja: '検索結果', 'zh-CN': '搜索结果', 'zh-TW': '搜尋結果', es: 'Resultados', th: 'ผลการค้นหา' },
    unit:      { ko: '개', en: '', ja: '件', 'zh-CN': '个', 'zh-TW': '個', es: '', th: ' รายการ' },
    empty:     { ko: '조건에 맞는 콘텐츠가 없습니다. 검색어를 지우거나 다른 카테고리를 골라 보세요.',
                 en: 'Nothing matches. Clear the search or pick another category.',
                 ja: '条件に合うコンテンツがありません。検索語を消すか、別のカテゴリーを選んでみてください。',
                 'zh-CN': '没有符合条件的内容。请清除搜索词或选择其他类别。',
                 'zh-TW': '沒有符合條件的內容。請清除搜尋字詞或選擇其他分類。',
                 es: 'No hay resultados. Borra la búsqueda o elige otra categoría.',
                 th: 'ไม่พบเนื้อหาที่ตรงกัน ล้างคำค้นหรือเลือกหมวดอื่น' }
  };

  function safeGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function safeSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  function normLang(v) { return LANGS.indexOf(v) !== -1 ? v : 'ko'; }
  function getLang() { return normLang(safeGet(LANG_KEY)); }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* 한국어 원문(ko)·영문(en 속성)을 받아 현재 언어 문구를 돌려준다.
     ko → ko · en → en · 그 밖의 언어 → DICT(ko)[lang] → en → ko */
  function tr(ko, en, lang) {
    if (lang === 'ko') return ko || '';
    if (lang === 'en') return en || ko || '';
    var d = DICT[ko];
    if (d && d[lang] != null && d[lang] !== '') return d[lang];
    return en || ko || '';
  }

  function pick(obj, lang) {
    if (obj == null) return '';
    if (typeof obj === 'string') return obj;
    if (obj[lang] != null) return obj[lang];
    if (obj.en != null) return obj.en;
    return obj.ko || '';
  }

  function catLabel(key, lang) {
    for (var i = 0; i < CATS.length; i++) if (CATS[i].key === key) return pick(CATS[i], lang);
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
    return g ? pick(g, lang) : catLabel(key, lang);
  }

  /* ---------- 1) 언어 모드 ---------- */
  function applyLang(lang) {
    lang = normLang(lang);
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('data-lang', lang);

    document.querySelectorAll('[data-ko]').forEach(function (el) {
      el.innerHTML = tr(el.getAttribute('data-ko'), el.getAttribute('data-en'), lang);
    });
    document.querySelectorAll('[data-ko-aria]').forEach(function (el) {
      el.setAttribute('aria-label', tr(el.getAttribute('data-ko-aria'), el.getAttribute('data-en-aria'), lang));
    });
    document.querySelectorAll('[data-ko-title]').forEach(function (el) {
      el.setAttribute('title', tr(el.getAttribute('data-ko-title'), el.getAttribute('data-en-title'), lang));
    });
    document.querySelectorAll('[data-ko-placeholder]').forEach(function (el) {
      el.setAttribute('placeholder', tr(el.getAttribute('data-ko-placeholder'), el.getAttribute('data-en-placeholder'), lang));
    });

    /* 브랜드명 (헤더 + 푸터 하단의 .lang-en span) */
    var brandName = BRAND[lang] || BRAND.en;
    document.querySelectorAll('.brand__name .lang-en, .footer-bottom .lang-en').forEach(function (el) {
      el.textContent = brandName;
    });

    /* 푸터 열 제목 */
    document.querySelectorAll('.site-footer h4[data-ft]').forEach(function (el) {
      var h = FOOT_HEAD[el.getAttribute('data-ft')];
      if (h) el.textContent = h[lang] || h.en;
    });

    /* 언어 선택기(select) 동기화 */
    document.querySelectorAll('.lang-select').forEach(function (sel) { sel.value = lang; });

    /* 구형 버튼(남아 있다면) 상태 */
    document.querySelectorAll('[data-lang-btn]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-lang-btn') === lang ? 'true' : 'false');
    });

    /* 모바일 메뉴 버튼 라벨 */
    if (toggle && nav) {
      var isOpen = nav.classList.contains('open');
      toggle.setAttribute('aria-label', isOpen ? tr('메뉴 닫기', 'Close menu', lang) : tr('메뉴 열기', 'Open menu', lang));
    }

    document.dispatchEvent(new CustomEvent('koong:lang', { detail: { lang: lang } }));
  }

  function setLang(lang) {
    lang = normLang(lang);
    safeSet(LANG_KEY, lang);
    applyLang(lang);
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-lang-btn]') : null;
    if (!b) return;
    setLang(b.getAttribute('data-lang-btn'));
  });
  document.addEventListener('change', function (e) {
    var sel = e.target && e.target.closest ? e.target.closest('.lang-select') : null;
    if (!sel) return;
    setLang(sel.value);
  });

  /* ---------- 2) 모바일 메뉴 ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('siteNav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      var lang = getLang();
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? tr('메뉴 닫기', 'Close menu', lang) : tr('메뉴 열기', 'Open menu', lang));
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
    if (lang === 'es') {
      var ME = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
      return d + ' ' + ME[m - 1] + ' ' + y;
    }
    if (lang === 'th') {
      var MT = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
      return d + ' ' + MT[m - 1] + ' ' + y;
    }
    if (lang === 'ja' || lang === 'zh-CN' || lang === 'zh-TW') return y + '年' + m + '月' + d + '日';
    return y + '년 ' + m + '월 ' + d + '일';
  }

  function renderFeatured() {
    if (!featureBox) return;
    var lang = getLang();
    var it = pickFeatured();
    if (!it) { featureBox.innerHTML = ''; return; }
    var dateLabel = pick(I18N.newer, lang) + ' · ' + fmtDate(it.date, lang);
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
          '<span class="fcard__cta">▶ ' + esc(pick(I18N.cta, lang)) + '</span>' +
        '</div>' +
      '</a>';
  }

  function matches(item) {
    var cats = keyToCats(state.key);
    if (cats && cats.indexOf(item.cat) === -1) return false;
    if (state.q) {
      var q = state.q.toLowerCase();
      var parts = [];
      LANGS.forEach(function (l) {
        parts.push(pick(item.title, l), pick(item.desc, l), pick(item.tag, l));
      });
      if (parts.join(' ').toLowerCase().indexOf(q) === -1) return false;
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
        (g.key === activeKey ? 'true' : 'false') + '">' + esc(pick(g, lang)) + ' <b>' + (counts[g.key] || 0) + '</b></button>';
    }).join('');
  }

  function renderList() {
    if (!grid) return;
    var lang = getLang();
    var list = sortByDate(items).filter(matches);
    grid.innerHTML = list.length
      ? list.map(function (item) { return itemHTML(item, lang); }).join('')
      : '<p class="list__empty">' + esc(pick(I18N.empty, lang)) + '</p>';

    if (titleEl) {
      var label = state.q ? pick(I18N.results, lang) : keyLabel(state.key, lang);
      titleEl.innerHTML = esc(label) + ' <b>' + list.length + pick(I18N.unit, lang) + '</b>';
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
