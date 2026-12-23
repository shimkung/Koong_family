/* ============================================================================
   쿵쿵 놀이터 — 2027 정미년 정통 명리 해석 엔진 (동적 규칙 기반 · KR/EN)
   ----------------------------------------------------------------------------
   랜덤·고정 문구 없이, 실제 계산된 사주 구조(일간·월지·오행 분포·십신·합충·
   강약·격국·용신·신살·대운)를 입력으로 받아 문장을 조립한다.

   참고 고전 규칙
   · 자평진전(子平眞詮) — 월령 격국·십신·용신
   · 적천수(滴天髓) — 억부(抑扶) 균형: 신강은 식상·관성·재성으로 덜어내고, 신약은 인성·비겁으로 돕는다
   · 궁통보감(窮通寶鑑) — 월지 계절 조후: 한겨울엔 火, 한여름엔 水
   ========================================================================== */
(function (global, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  global.SajuInterpret = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var EL_ORDER = ['목', '화', '토', '금', '수'];
  var EL = {
    목: { hanja: '木', ko: '목', en: 'Wood', color: '#2EE6A6', organ: { ko: '간·담·근육·신경·눈', en: 'liver, gallbladder, muscles, nerves, eyes' }, food: { ko: '신맛·초록 채소·신선한 공기', en: 'sour taste, greens, fresh air' } },
    화: { hanja: '火', ko: '화', en: 'Fire', color: '#FF5E4D', organ: { ko: '심장·혈압·혈관·눈', en: 'heart, blood pressure, vessels, eyes' }, food: { ko: '쓴맛·붉은 식재료·햇볕과 유산소', en: 'bitter taste, red foods, sunlight and cardio' } },
    토: { hanja: '土', ko: '토', en: 'Earth', color: '#F2B441', organ: { ko: '위·장·소화기·피부', en: 'stomach, intestines, digestion, skin' }, food: { ko: '단맛(절제)·곡물·규칙적인 식사', en: 'sweetness in moderation, grains, regular meals' } },
    금: { hanja: '金', ko: '금', en: 'Metal', color: '#B8C4D6', organ: { ko: '폐·기관지·피부·대장', en: 'lungs, airways, skin, colon' }, food: { ko: '매운맛·흰색 식재료·깊은 호흡', en: 'pungent taste, white foods, deep breathing' } },
    수: { hanja: '水', ko: '수', en: 'Water', color: '#3CC8F0', organ: { ko: '신장·방광·허리·귀', en: 'kidneys, bladder, lower back, ears' }, food: { ko: '짠맛(절제)·검은 식재료·충분한 수분', en: 'salt in moderation, dark foods, plenty of water' } }
  };
  var GEN = { 목: '화', 화: '토', 토: '금', 금: '수', 수: '목' };
  var CTRL = { 목: '토', 화: '금', 토: '수', 금: '목', 수: '화' };
  var GEN_BY = {}, CTRL_BY = {};
  EL_ORDER.forEach(function (e) { GEN_BY[GEN[e]] = e; CTRL_BY[CTRL[e]] = e; });

  var STEM_EL_MAP = { '甲': '목', '乙': '목', '丙': '화', '丁': '화', '戊': '토', '己': '토', '庚': '금', '辛': '금', '壬': '수', '癸': '수' };
  var BRANCH_EL_MAP = { '子': '수', '丑': '토', '寅': '목', '卯': '목', '辰': '토', '巳': '화', '午': '화', '未': '토', '申': '금', '酉': '금', '戌': '토', '亥': '수' };
  var STEM_KO = { '甲': '갑', '乙': '을', '丙': '병', '丁': '정', '戊': '무', '己': '기', '庚': '경', '辛': '신', '壬': '임', '癸': '계' };
  var BRANCH_KO = { '子': '자', '丑': '축', '寅': '인', '卯': '묘', '辰': '진', '巳': '사', '午': '오', '未': '미', '申': '신', '酉': '유', '戌': '술', '亥': '해' };
  var BRANCH_ANIMAL = { '子': { ko: '쥐', en: 'Rat' }, '丑': { ko: '소', en: 'Ox' }, '寅': { ko: '호랑이', en: 'Tiger' }, '卯': { ko: '토끼', en: 'Rabbit' }, '辰': { ko: '용', en: 'Dragon' }, '巳': { ko: '뱀', en: 'Snake' }, '午': { ko: '말', en: 'Horse' }, '未': { ko: '양', en: 'Goat' }, '申': { ko: '원숭이', en: 'Monkey' }, '酉': { ko: '닭', en: 'Rooster' }, '戌': { ko: '개', en: 'Dog' }, '亥': { ko: '돼지', en: 'Pig' } };

  var TG_EN = { '비견': 'Peer', '겁재': 'Rob Wealth', '식신': 'Eating God', '상관': 'Hurting Officer', '편재': 'Indirect Wealth', '정재': 'Direct Wealth', '편관': 'Seven Killings', '정관': 'Direct Officer', '편인': 'Indirect Resource', '정인': 'Direct Resource', '일간': 'Day Master' };
  function tgName(tg, lang) { return lang === 'en' ? (TG_EN[tg] || tg) : tg; }

  function classOfTG(tg) {
    if (tg === '비견' || tg === '겁재') return '비겁';
    if (tg === '식신' || tg === '상관') return '식상';
    if (tg === '편재' || tg === '정재') return '재성';
    if (tg === '편관' || tg === '정관') return '관성';
    return '인성';
  }
  function classFromEl(D, el) {
    if (el === D) return '비겁';
    if (el === GEN[D]) return '식상';
    if (el === CTRL[D]) return '재성';
    if (el === CTRL_BY[D]) return '관성';
    return '인성';
  }
  var CLASS_EN = { '비겁': 'Self & Peers', '식상': 'Output', '재성': 'Wealth', '관성': 'Authority', '인성': 'Resource' };
  function className(cls, lang) { return lang === 'en' ? CLASS_EN[cls] : cls; }

  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function hasBatchim(word) {
    var w = String(word).replace(/\([^)]*\)\s*$/, '').trim();
    if (!w) return false;
    var c = w.charCodeAt(w.length - 1);
    if (c < 0xAC00 || c > 0xD7A3) return false;
    return ((c - 0xAC00) % 28) !== 0;
  }
  function josa(word, type) {
    var map = { '으로': ['으로', '로'], '을': ['을', '를'], '이': ['이', '가'], '은': ['은', '는'], '과': ['과', '와'] };
    var pair = map[type] || ['', ''];
    return hasBatchim(word) ? pair[0] : pair[1];
  }
  var EL_EN = { 목: 'Wood', 화: 'Fire', 토: 'Earth', 금: 'Metal', 수: 'Water' };
  var REL_EN = [['육합', 'yukhap (six harmony)'], ['삼합', 'samhap (three harmony)'], ['방합', 'banghap (directional)'], ['반합', 'half-combo'], ['자형', 'self-punishment'], ['원진', 'wonjin (resentment)'], ['충', 'clash'], ['형', 'punishment'], ['파', 'break'], ['해', 'harm']];
  function relLabelEn(label) {
    var out = String(label).replace(/ 합\(/g, ' combination (');
    REL_EN.forEach(function (p) { out = out.split(p[0]).join(p[1]); });
    return out.replace(/의 한 쌍/g, ' pair').replace(/\(([목화토금수])국\)/g, '($1 bureau)');
  }
  function relLabel(label, lang) { return lang === 'en' ? relLabelEn(label) : label; }

  function r0(n) { return Math.round(n); }
  function elOf(el, lang) { return lang === 'en' ? EL[el].en : el; }
  function elFull(el, lang) { return lang === 'en' ? EL[el].en : el + '(' + EL[el].hanja + ')'; }
  function pillarOf(k, lang) {
    return lang === 'en'
      ? { year: 'Year', month: 'Month', day: 'Day', hour: 'Hour' }[k]
      : { year: '년주', month: '월주', day: '일주', hour: '시주' }[k];
  }

  var REL_INFO = {
    '육합': { kw: { ko: '화합', en: 'harmony' }, sign: 1 },
    '삼합': { kw: { ko: '시너지', en: 'synergy' }, sign: 1 },
    '반합': { kw: { ko: '잠재 결속', en: 'bond' }, sign: 1 },
    '방합': { kw: { ko: '세력', en: 'momentum' }, sign: 1 },
    '충': { kw: { ko: '변동', en: 'change' }, sign: -1 },
    '형': { kw: { ko: '마찰', en: 'friction' }, sign: -1 },
    '파': { kw: { ko: '정리', en: 'letting go' }, sign: -1 },
    '해': { kw: { ko: '오해', en: 'misread' }, sign: -1 },
    '원진': { kw: { ko: '신경전', en: 'tension' }, sign: -1 }
  };

  /* ---------- 십신별 해설 뱅크 ---------- */
  var TG = {
    '비견': {
      ko: { kw: '자립', one: '내 이름으로 판을 짜는 힘', money: '내 몫을 스스로 챙기는 힘이 생기지만, 동료·친지와 나누는 지출도 함께 늘어납니다.', career: '조직 안에서도 내 전문성을 앞세우기 좋고, 동료와 선의의 경쟁이 붙는 자리입니다.', love: '친구처럼 편하게 통하는 인연이 생기지만, 서로 고집이 세져 주도권 다툼이 변수입니다.' },
      en: { kw: 'Independence', one: 'the power to build on your own terms', money: 'You gain the strength to claim your share, but spending shared with peers and family rises alongside it.', career: 'Good for leading with your own expertise; friendly competition among colleagues comes to the fore.', love: 'An easy, friend-like connection appears, though two strong wills can spar over the lead.' }
    },
    '겁재': {
      ko: { kw: '변수', one: '예상 밖의 지출과 기회가 함께 오는 파도', money: '뜻밖의 지출과 동업 갈등이 변수입니다. 큰돈은 약속으로 못 박고, 보증·대여는 피하는 게 안전합니다.', career: '경쟁자가 눈앞에 나타나 자극이 되지만, 평가·몫을 둘러싼 신경전도 함께 따라옵니다.', love: '삼각관계나 오해로 마음이 흔들리기 쉬운 자리라, 솔직한 확인이 무엇보다 필요합니다.' },
      en: { kw: 'Volatility', one: 'a tide where unexpected costs and chances arrive together', money: 'Unexpected spending and partnership friction are the wildcards; put big money in writing and avoid guarantees or loans.', career: 'A competitor appears to push you, but turf and credit disputes come with the motivation.', love: 'Triangles or misunderstandings can sway the heart, so direct confirmation matters most.' }
    },
    '식신': {
      ko: { kw: '복록', one: '먹고 즐기고 만들어 내는 순한 풍요', money: '내 재능과 콘텐츠가 수입으로 이어지는 길이 열립니다. 꾸준한 생산이 곧 저축입니다.', career: '기술·콘텐츠·서비스에서 성과가 나오기 좋고, 무리 없이 신뢰를 쌓는 해입니다.', love: '편안하고 다정한 분위기가 연애를 키웁니다. 표현을 조금만 더 하면 관계가 깊어집니다.' },
      en: { kw: 'Flow', one: 'an easy, generous abundance of making and enjoying', money: 'Your talent and content open a path to income; steady output is your savings this year.', career: 'Results flow from craft, content and service, and trust builds without strain.', love: 'A warm, easy mood grows romance; a little more expression deepens the bond.' }
    },
    '상관': {
      ko: { kw: '재능', one: '틀을 깨는 재능, 말과 아이디어의 폭발', money: '재주와 말로 돈을 만드는 해입니다. 다만 말실수·과시 지출이 재물을 새게 합니다.', career: '아이디어·기획·발표에서 두각을 보이지만, 윗사람과의 마찰이 생기지 않게 언행을 다스려야 합니다.', love: '매력이 넘쳐 연애가 뜨겁지만, 상대의 약점을 건드리는 말이 금방 관계를 식힙니다.' },
      en: { kw: 'Brilliance', one: 'talent that breaks the frame — words and ideas at full power', money: 'Wit and voice make money this year, yet careless words and showing off leak it away.', career: 'You stand out in ideas, planning and presentation; mind your tone with seniors to avoid friction.', love: 'Charm runs high and romance heats up, but words that poke at the other\u2019s weak spot cool it fast.' }
    },
    '편재': {
      ko: { kw: '기회', one: '큰 판이 보이는 넓은 재물의 문', money: '예상 밖의 기회와 큰 거래가 보입니다. 손익 절단선을 미리 정하면 투자·확장에 유리합니다.', career: '사업·영업·네트워크에서 판이 넓어집니다. 한 우물보다 여러 가능성을 동시에 타진하기 좋습니다.', love: '설레는 인연이 여럿 스치듯 들어오기 쉽습니다. 진지한 관계라면 한 사람에게 집중하는 연습이 필요합니다.' },
      en: { kw: 'Opportunity', one: 'a wide gate of wealth with a bigger game in sight', money: 'Unexpected openings and larger deals appear; set stop-loss lines in advance and investing or expansion favours you.', career: 'Business, sales and networking widen; test several possibilities at once rather than one well.', love: 'Exciting faces brush past more than one; in a serious relationship, practise focusing on one person.' }
    },
    '정재': {
      ko: { kw: '수입', one: '땀의 크기만큼 차곡차곡 쌓이는 곳간', money: '현실적이고 안정적인 수입이 따릅니다. 성실한 관리와 저축으로 지키는 해입니다.', career: '실무·관리·계약에서 능력을 인정받습니다. 안정된 자리에서 실력을 쌓기 좋습니다.', love: '결혼·약속을 향한 현실적인 관계가 잘 자랍니다. 안정을 찾고 싶은 해입니다.' },
      en: { kw: 'Steady income', one: 'a storehouse that fills in proportion to your sweat', money: 'Realistic, stable income follows; you keep it with diligent management and saving.', career: 'Competence is recognised in hands-on work, management and contracts — a good year to grow where you are.', love: 'A practical relationship heading toward commitment thrives; a year to seek stability.' }
    },
    '편관': {
      ko: { kw: '도전', one: '압박 속에서 벼려지는 강철', money: '지출 압박과 경쟁이 세지지만, 그만큼 실력값이 오르는 해입니다. 방어적 재정 관리가 필수입니다.', career: '책임·승진·이직의 큰 압박이 오지만, 이겨 내면 자리가 한 단계 올라섭니다.', love: '강한 인연이 들어오지만 긴장감도 함께 옵니다. 상대의 속도에 휩쓸리지 말고 내 페이스를 지키세요.' },
      en: { kw: 'Challenge', one: 'steel tempered under pressure', money: 'Cost pressure and competition stiffen, yet your skills are re-priced upward; defensive budgeting is a must.', career: 'Heavy responsibility, promotion or a move brings pressure — surviving it lifts you a level.', love: 'A fierce connection arrives with tension; keep your own pace instead of being swept along.' }
    },
    '정관': {
      ko: { kw: '승진', one: '이름과 자리가 단정하게 오르는 해', money: '명예와 신뢰가 돈이 되는 해입니다. 급한 투기보다 꾸준한 소득과 신용 관리가 유리합니다.', career: '승진·시험·합격·계약에 유리합니다. 공적인 자리에서 인정받고 책임이 커집니다.', love: '공식적인 관계·결혼을 논하기 좋은 해입니다. 안정된 인연이 들어오기 쉽습니다.' },
      en: { kw: 'Honour', one: 'a year when name and position rise in good order', money: 'Reputation and trust turn into money; steady income and credit beat speculation.', career: 'Favourable for promotion, exams, contracts and public recognition with heavier responsibility.', love: 'A good year to formalise a relationship or discuss marriage; a stable partner is likely.' }
    },
    '편인': {
      ko: { kw: '공부', one: '남다른 눈이 열리는 탐구의 문', money: '지식·기술·자격이 재물로 바뀌는 해입니다. 공부와 정보가 곧 돈이 됩니다.', career: '전문성·자격증·연구·재교육에 좋습니다. 다만 생각만 많아지면 실행 타이밍을 놓칩니다.', love: '복잡한 감정에 잠기기 쉬운 해입니다. 머리보다 마음의 속도를 따라가야 합니다.' },
      en: { kw: 'Study', one: 'a gate of inquiry that opens a different eye', money: 'Knowledge, skills and credentials turn into money; study and information are assets.', career: 'Good for expertise, certifications, research and retraining — just don\u2019t let overthinking delay action.', love: 'Easy to get lost in tangled feelings; follow the heart\u2019s pace rather than the head\u2019s.' }
    },
    '정인': {
      ko: { kw: '귀인', one: '어른과 배움이 등을 받쳐 주는 자리', money: '안정적인 도움과 소득이 따릅니다. 무리한 확장보다 확실한 지원을 챙기기 좋습니다.', career: '귀인·선배·스승의 도움이 큽니다. 시험·자격·학업에 좋은 흐름입니다.', love: '존경과 배려가 바탕이 되는 따뜻한 인연이 들어옵니다. 서로를 가족처럼 챙기는 관계가 됩니다.' },
      en: { kw: 'Mentorship', one: 'elders and learning support your back', money: 'Steady help and income follow; secure the certain support rather than stretching too far.', career: 'Help from mentors and seniors is strong; study, exams and credentials flow well.', love: 'A warm bond grounded in respect and care arrives, a relationship that looks after each other like family.' }
    }
  };

  function tgInfo(tg, lang) { return TG[tg] ? TG[tg][lang] : TG['비견'][lang]; }

  /* ---------- 강약: 자평진전·적천수 득령·득지·득세 ---------- */
  function strengthOf(r) {
    var D = r.dayStemEl, inEl = GEN_BY[D];
    var active = r.activeRoles;
    var s = 18, reasons = [];
    var monthMain = r.pillars.month.branchEl;
    if (monthMain === D || monthMain === inEl) { s += 30; reasons.push('득령'); }
    else {
      var hasRoot = r.pillars.month.hidden.some(function (h) { return STEM_EL_MAP[h.char] === D || STEM_EL_MAP[h.char] === inEl; });
      if (hasRoot) { s += 10; reasons.push('득령지장'); }
    }
    var dayMain = r.pillars.day.branchEl;
    if (dayMain === D || dayMain === inEl) { s += 18; reasons.push('득지'); }
    var stCount = 0, brCount = 0;
    active.forEach(function (k) {
      if (k !== 'day') { var p = r.pillars[k]; if (p.stemEl === D || p.stemEl === inEl) { s += 8; stCount++; } }
    });
    if (stCount) reasons.push('천간지원');
    active.forEach(function (k) {
      if (k !== 'month' && k !== 'day') { var p = r.pillars[k]; if (p.branchEl === D || p.branchEl === inEl) { s += 6; brCount++; } }
    });
    if (brCount) reasons.push('지지지원');
    s = clamp(s, 5, 95);
    var label = s >= 60 ? '신강' : s >= 45 ? '중화' : '신약';
    return { score: s, label: label, reasons: reasons };
  }

  /* ---------- 용신·희신·기신 ---------- */
  function yongsinOf(r, st) {
    var D = r.dayStemEl;
    var cand;
    if (st.label === '신강') {
      cand = [{ el: CTRL_BY[D], w: 1.15 }, { el: GEN[D], w: 1.05 }, { el: CTRL[D], w: 1.0 }];
    } else if (st.label === '신약') {
      cand = [{ el: GEN_BY[D], w: 1.10 }, { el: D, w: 1.0 }];
    } else {
      cand = EL_ORDER.map(function (el) { return { el: el, w: 1.0 }; });
    }
    var best = cand[0].el, bestScore = -1;
    cand.forEach(function (c) {
      var need = c.w * (1.25 - r.pct[c.el] / 100);
      if (need > bestScore) { bestScore = need; best = c.el; }
    });
    // 궁통보감 조후: 한겨울(亥子丑)에 火가 옅거나 한여름(巳午未)에 水가 옅으면
    var mb = r.pillars.month.branch;
    var joohu = null;
    if (['亥', '子', '丑'].indexOf(mb) >= 0 && r.pct['화'] < 12) joohu = '화';
    if (['巳', '午', '未'].indexOf(mb) >= 0 && r.pct['수'] < 12) joohu = '수';
    if (joohu) best = joohu;
    var yong = best;
    var hui = GEN_BY[yong];
    var gi;
    if (st.label === '신강') gi = [D, GEN_BY[D]];
    else if (st.label === '신약') gi = [CTRL_BY[D], CTRL[D], GEN[D]];
    else gi = [CTRL_BY[yong]];
    if (gi.indexOf(hui) >= 0) hui = yong;
    if (gi.indexOf(yong) >= 0) gi = gi.filter(function (x) { return x !== yong; });
    return { yong: yong, hui: hui, gi: gi, joohu: joohu };
  }

  /* ---------- 2027 정미년 세운 구조 ---------- */
  var SE_STEM = '丁', SE_BRANCH = '未';
  var SE_STEM_EL = '화', SE_BRANCH_EL = '토';
  var SE_HIDDEN = [['丁', '여기', 0.12, '화'], ['乙', '중기', 0.25, '목'], ['己', '정기', 0.40, '토']];

  function seFitOf(r, ys) {
    var parts = [
      { el: '화', w: 1.0, from: 'stem' }, { el: '화', w: 0.12, from: 'hidden' },
      { el: '토', w: 1.0, from: 'branch' }, { el: '토', w: 0.40, from: 'hidden' },
      { el: '목', w: 0.25, from: 'hidden' }
    ];
    var tot = 0, acc = 0;
    parts.forEach(function (p) {
      tot += p.w;
      var f = p.el === ys.yong ? 1 : p.el === ys.hui ? 0.6 : ys.gi.indexOf(p.el) >= 0 ? -1 : 0;
      acc += p.w * f;
    });
    return acc / tot;
  }

  function seCat2027(r, ys) {
    var D = r.dayStemEl;
    var cat = { '비겁': 0, '식상': 0, '재성': 0, '관성': 0, '인성': 0 };
    cat[classFromEl(D, '화')] += 1.12;
    cat[classFromEl(D, '토')] += 1.40;
    cat[classFromEl(D, '목')] += 0.25;
    return cat;
  }

  function seRelationsWithNatal(r) {
    var out = { branch: [], stem: [] };
    r.activeRoles.forEach(function (k) {
      var p = r.pillars[k];
      var rels = SajuCoreRelations(p.branch, SE_BRANCH);
      rels.forEach(function (rel) { out.branch.push({ type: rel.type, label: rel.label, pillar: k, char: p.branch }); });
      var srels = SajuCoreStemRels(p.stem, SE_STEM);
      srels.forEach(function (rel) { out.stem.push({ type: rel.type, label: rel.label, pillar: k, char: p.stem }); });
    });
    // 반합 체크: 원국에 未와 같은 삼합의 다른 두 글자(亥·卯)가 모두 있으면 亥卯未 삼합 목국
    var set = r.activeRoles.map(function (k) { return r.pillars[k].branch; });
    [['亥', '卯', '未', '목'], ['巳', '午', '未', '화'], ['申', '子', '辰', '수'], ['寅', '午', '戌', '화'], ['寅', '卯', '辰', '목'], ['申', '酉', '戌', '금'], ['亥', '子', '丑', '수'], ['巳', '酉', '丑', '금']].forEach(function (g) {
      if (g.indexOf(SE_BRANCH) < 0) return;
      var others = g.slice(0, 3).filter(function (x) { return x !== SE_BRANCH; });
      if (others.every(function (x) { return set.indexOf(x) >= 0; })) {
        var isSamhap = ['亥', '卯', '未'].join('') === g.slice(0, 3).join('');
        out.branch.push({ type: isSamhap ? '삼합' : '방합', label: (isSamhap ? '亥卯未 삼합(목국)' : g.slice(0, 3).join('') + ' 방합(' + g[3] + '국)') + ' 완성', pillar: 'all', char: others.join('') });
      }
    });
    // 같은 관계 문구 중복 제거 (예: 丑이 두 개일 때 丑未 충 2회)
    ['branch', 'stem'].forEach(function (side) {
      var seen = {};
      out[side] = out[side].filter(function (r) {
        var k = r.type + '|' + r.label;
        if (seen[k]) return false; seen[k] = true; return true;
      });
    });
    return out;
  }

  // 아래 두 함수는 SajuCore가 로드되어 있으면 그것을 쓰고, 없으면 자체 표로 계산한다.
  var YUKHAP = [['子', '丑'], ['寅', '亥'], ['卯', '戌'], ['辰', '酉'], ['巳', '申'], ['午', '未']];
  var CHUNG = [['子', '午'], ['丑', '未'], ['寅', '申'], ['卯', '酉'], ['辰', '戌'], ['巳', '亥']];
  var HYUNG = [['寅', '巳'], ['巳', '申'], ['寅', '申'], ['丑', '戌'], ['戌', '未'], ['丑', '未'], ['子', '卯']];
  var PA_ = [['子', '酉'], ['午', '卯'], ['辰', '丑'], ['未', '戌'], ['寅', '亥'], ['巳', '申']];
  var HAE = [['子', '未'], ['丑', '午'], ['寅', '巳'], ['卯', '辰'], ['申', '亥'], ['酉', '戌']];
  var WONJIN = [['子', '未'], ['丑', '午'], ['寅', '酉'], ['卯', '申'], ['辰', '亥'], ['巳', '戌']];
  function pairIn(list, a, b) { for (var i = 0; i < list.length; i++) { var p = list[i]; if ((p[0] === a && p[1] === b) || (p[0] === b && p[1] === a)) return true; } return false; }
  function SajuCoreRelations(a, b) {
    if (typeof SajuCore !== 'undefined' && SajuCore.branchRelations) return SajuCore.branchRelations(a, b);
    var out = [];
    if (a === b) { if (['辰', '午', '酉', '亥'].indexOf(a) >= 0) out.push({ type: '형', label: a + b + ' 자형' }); return out; }
    if (pairIn(YUKHAP, a, b)) out.push({ type: '육합', label: a + b + ' 육합' });
    if (pairIn(CHUNG, a, b)) out.push({ type: '충', label: a + b + ' 충' });
    if (pairIn(HYUNG, a, b)) out.push({ type: '형', label: a + b + ' 형' });
    if (pairIn(PA_, a, b)) out.push({ type: '파', label: a + b + ' 파' });
    if (pairIn(HAE, a, b)) out.push({ type: '해', label: a + b + ' 해' });
    if (pairIn(WONJIN, a, b)) out.push({ type: '원진', label: a + b + ' 원진' });
    return out;
  }
  var STEM_HAP = [['甲', '己', '토'], ['乙', '庚', '금'], ['丙', '辛', '수'], ['丁', '壬', '목'], ['戊', '癸', '화']];
  function SajuCoreStemRels(a, b) {
    if (typeof SajuCore !== 'undefined' && SajuCore.stemRelations) return SajuCore.stemRelations(a, b);
    var out = [];
    STEM_HAP.forEach(function (h) { if ((a === h[0] && b === h[1]) || (a === h[1] && b === h[0])) out.push({ type: '합', label: a + b + ' 합(→' + h[2] + ')' }); });
    if (pairIn([['甲', '庚'], ['乙', '辛'], ['丙', '壬'], ['丁', '癸']], a, b)) out.push({ type: '충', label: a + b + ' 충' });
    return out;
  }

  function gradeOf(score, lang) {
    var g;
    if (score >= 85) g = { ko: '최상', en: 'Excellent' };
    else if (score >= 70) g = { ko: '좋음', en: 'Good' };
    else if (score >= 55) g = { ko: '무난', en: 'Steady' };
    else if (score >= 42) g = { ko: '주의', en: 'Care needed' };
    else g = { ko: '저조', en: 'Low' };
    return g[lang];
  }

  /* ---------- 월별 12개월 흐름 ---------- */
  function monthScores(r, ys, st) {
    var natalBranchList = r.activeRoles.map(function (k) { return { k: k, b: r.pillars[k].branch }; });
    var natalStemList = r.activeRoles.map(function (k) { return { k: k, s: r.pillars[k].stem }; });
    var out = [];
    r.months2027.forEach(function (m) {
      var score = 55;
      // 천간·지지 및 지장간의 용신 부합
      function fit(el, w) {
        if (el === ys.yong) score += 16 * w;
        else if (el === ys.hui) score += 10 * w;
        else if (ys.gi.indexOf(el) >= 0) score -= 9 * w;
        else score -= 1 * w;
      }
      fit(m.stemEl, 1.0);
      fit(m.branchEl, 1.0);
      m.hidden.forEach(function (h) {
        var w = h.role === '정기' ? 0.6 : h.role === '중기' ? 0.4 : 0.25;
        fit(h.el, w);
      });
      // 원국 지지와의 관계
      var rels = [];
      natalBranchList.forEach(function (nb) {
        SajuCoreRelations(nb.b, m.branch).forEach(function (rel) {
          rels.push({ type: rel.type, label: rel.label, pillar: nb.k, char: nb.b });
          var v = rel.type === '육합' ? 6 : rel.type === '충' ? -7 : rel.type === '형' ? -4 : rel.type === '해' ? -4 : rel.type === '원진' ? -4 : rel.type === '파' ? -3 : 0;
          score += v;
        });
      });
      // 같은 원국 지지가 여럿이면 관계 중복으로 과하게 깎이지 않게 한 번만 반영
      // 지지 3합/방합 완성
      var set = natalBranchList.map(function (x) { return x.b; }).concat([m.branch]);
      [['申', '子', '辰', '수'], ['亥', '卯', '未', '목'], ['寅', '午', '戌', '화'], ['巳', '酉', '丑', '금']].forEach(function (t) {
        if (t.indexOf(m.branch) >= 0 && t.slice(0, 3).every(function (x) { return set.indexOf(x) >= 0; })) { score += 8; rels.push({ type: '삼합', label: t.slice(0, 3).join('') + ' 삼합(' + t[3] + '국) 완성', pillar: 'all', char: t[3] }); }
      });
      [['寅', '卯', '辰', '목'], ['巳', '午', '未', '화'], ['申', '酉', '戌', '금'], ['亥', '子', '丑', '수']].forEach(function (t) {
        if (t.indexOf(m.branch) >= 0 && t.slice(0, 3).every(function (x) { return set.indexOf(x) >= 0; })) { score += 6; rels.push({ type: '방합', label: t.slice(0, 3).join('') + ' 방합(' + t[3] + '국) 완성', pillar: 'all', char: t[3] }); }
      });
      // 천간 합충
      natalStemList.forEach(function (ns) {
        SajuCoreStemRels(ns.s, m.stem).forEach(function (rel) {
          score += rel.type === '합' ? 6 : -6;
          rels.push({ type: rel.type === '합' ? '합' : '충', label: rel.label, pillar: ns.k, char: ns.s, stem: true });
        });
      });
      // 지장간 속 용신
      if (m.hidden.some(function (h) { return h.el === ys.yong; })) score += 3;

      score = clamp(r0(score), 12, 96);
      var kw = [];
      kw.push(tgInfo(m.stemTenGod, 'ko').kw);
      if (m.branchTenGod !== m.stemTenGod) kw.push(tgInfo(m.branchTenGod, 'ko').kw);
      rels.forEach(function (rel) { if (REL_INFO[rel.type] && kw.indexOf(REL_INFO[rel.type].kw.ko) < 0 && kw.length < 3) kw.push(REL_INFO[rel.type].kw.ko); });
      out.push({
        month: m.month, pillar: m.pillar, stem: m.stem, branch: m.branch,
        stemKo: m.stemKo, branchKo: m.branchKo,
        stemTenGod: m.stemTenGod, branchTenGod: m.branchTenGod,
        stemEl: m.stemEl, branchEl: m.branchEl,
        score: score, rels: rels, keywords: kw,
        hiddenTenGods: m.hiddenTenGods
      });
    });
    return out;
  }

  /* ---------- 메인 분석 ---------- */
  function analyze(r, lang) {
    lang = lang === 'en' ? 'en' : 'ko';
    var D = r.dayStem, DE = r.dayStemEl;
    var st = strengthOf(r);
    var ys = yongsinOf(r, st);
    var seFit = seFitOf(r, ys);
    var cat = seCat2027(r, ys);
    var seRels = seRelationsWithNatal(r);

    var se = r.seyun2027 || { ganzhi: '丁未', stem: '丁', branch: '未', tenGodStem: '정관', tenGodBranch: '정인', stage12: '관대' };
    var seHidden = [
      { char: '己', role: '정기', el: '토', tenGod: '정재', w: 0.40 },
      { char: '乙', role: '중기', el: '목', tenGod: '편인', w: 0.25 },
      { char: '丁', role: '여기', el: '화', tenGod: '정관', w: 0.12 }
    ].map(function (h) { h.tenGod = tenGodFromEl(r, h.char); return h; });

    var months = monthScores(r, ys, st);
    var avgMonth = months.reduce(function (s, m) { return s + m.score; }, 0) / 12;
    var sorted = months.slice().sort(function (a, b) { return b.score - a.score; });
    var top3 = sorted.slice(0, 3);
    var bot3 = sorted.slice(-3).reverse();
    var top3avg = top3.reduce(function (s, m) { return s + m.score; }, 0) / 3;

    // 원국 보조 값
    var classPct = { '비겁': r.pct[DE], '식상': r.pct[GEN[DE]], '재성': r.pct[CTRL[DE]], '관성': r.pct[CTRL_BY[DE]], '인성': r.pct[GEN_BY[DE]] };

    // 2027 지지 관계 점수 (관계 종류별 1회 반영 · 범위 제한)
    var relAdj = 0;
    seRels.branch.forEach(function (rel) {
      relAdj += rel.type === '육합' ? 1.0 : rel.type === '삼합' ? 1.2 : rel.type === '방합' ? 1.0 : rel.type === '반합' ? 0.6 : rel.type === '충' ? -0.8 : rel.type === '형' ? -0.4 : rel.type === '해' ? -0.35 : rel.type === '원진' ? -0.35 : rel.type === '파' ? -0.3 : 0;
    });
    seRels.stem.forEach(function (rel) { relAdj += rel.type === '합' ? 0.8 : -0.8; });
    if (seRels.branch.some(function (x) { return x.type === '육합' && x.char === '午'; })) relAdj += 0.2; // 午未 합 보너스
    relAdj = clamp(relAdj, -1.5, 1.6);
    var relScore = r0(relAdj * 10);
    // 辰未(토 중첩)는 정식 합충은 아니지만 토 기운이 겹침
    var hasJinMi = r.activeRoles.some(function (k) { return r.pillars[k].branch === '辰'; });

    /* ---------- 점수 계산 ---------- */
    var strengthFit = st.label === '중화' ? 3 : (st.score >= 80 || st.score <= 25) ? -3 : 0;
    var totalScore = clamp(r0(54 + seFit * 16 + relAdj * 5 + (avgMonth - 53) * 0.55 + strengthFit), 8, 98);

    var wealthEl = CTRL[DE], officerEl = CTRL_BY[DE], outputEl = GEN[DE], resourceEl = GEN_BY[DE];
    var natalMoneyAdj = 0;
    if (classPct['재성'] < 8) natalMoneyAdj -= 4;
    if (classPct['재성'] > 35) natalMoneyAdj += 2;
    if (st.label === '신강' && classPct['재성'] < 15) natalMoneyAdj += 4;
    if (st.label === '신약' && classPct['재성'] > 25) natalMoneyAdj -= 4;
    var moneyScore = clamp(r0(50 + cat['재성'] * 7 + cat['식상'] * 4.5 + cat['관성'] * 1.5 - cat['비겁'] * 5 - cat['인성'] * 2 + seFit * 10 + natalMoneyAdj + (top3avg - 60) * 0.35), 8, 98);

    var natalCareerAdj = 0;
    if (classPct['관성'] < 6) natalCareerAdj -= 3;
    if (classPct['관성'] > 25) natalCareerAdj += 2;
    if (classPct['인성'] > 30) natalCareerAdj += 2;
    if (st.label === '신약' && classPct['관성'] > 20) natalCareerAdj -= 3;
    var careerScore = clamp(r0(52 + cat['관성'] * 7 + cat['인성'] * 4 + cat['식상'] * 3 + cat['재성'] * 1.5 - cat['비겁'] * 3 + seFit * 8 + natalCareerAdj + (avgMonth - 55) * 0.3), 8, 98);

    var isMale = r.input.gender === 'male';
    var spouseClass = isMale ? '재성' : '관성';
    var dayRel2027 = SajuCoreRelations(r.dayBranch, SE_BRANCH);
    var dayRelScore = 0;
    dayRel2027.forEach(function (rel) {
      dayRelScore += rel.type === '육합' ? 16 : rel.type === '충' ? -15 : rel.type === '형' ? -9 : rel.type === '해' ? -8 : rel.type === '원진' ? -8 : rel.type === '파' ? -6 : 0;
    });
    if (['亥', '卯'].indexOf(r.dayBranch) >= 0 && r.activeRoles.some(function (k) { return k !== 'day' && ((r.dayBranch === '亥' && r.pillars[k].branch === '卯') || (r.dayBranch === '卯' && r.pillars[k].branch === '亥')); })) dayRelScore += 10; // 亥卯未 삼합
    if (['巳', '午'].indexOf(r.dayBranch) >= 0 && r.activeRoles.some(function (k) { return k !== 'day' && ((r.dayBranch === '巳' && r.pillars[k].branch === '午') || (r.dayBranch === '午' && r.pillars[k].branch === '巳')); })) dayRelScore += 8; // 巳午未 방합
    var peach = false;
    r.activeRoles.forEach(function (k) { var s = r.pillars[k].sals; if (s && ((s.specialSals || []).join(',').indexOf('도화') >= 0 || (s.specialSals || []).join(',').indexOf('홍염') >= 0)) peach = true; });
    var loveScore = clamp(r0(52 + cat[spouseClass] * 6 + dayRelScore + (peach ? 5 : 0) + seFit * 6 + (avgMonth - 55) * 0.15), 8, 98);

    // 건강
    var maxEl = EL_ORDER.slice().sort(function (a, b) { return r.pct[b] - r.pct[a]; })[0];
    var minEl = EL_ORDER.slice().sort(function (a, b) { return r.pct[a] - r.pct[b]; })[0];
    var healthScore = 62 + seFit * 12;
    EL_ORDER.forEach(function (el) {
      var supply = (el === '화' ? 1.12 : el === '토' ? 1.40 : el === '목' ? 0.25 : 0) / 2.77;
      if (r.pct[el] >= 32 && supply > 0.05) healthScore -= Math.min(16, (r.pct[el] - 30) * 0.22 * (1 + supply * 2));
      if (r.pct[el] <= 10 && supply > 0.05) healthScore += 6 * (1 + supply * 2);
    });
    if (st.score >= 80 || st.score <= 25) healthScore -= 4;
    healthScore = clamp(r0(healthScore), 15, 96);

    var scores = { total: totalScore, money: moneyScore, career: careerScore, love: loveScore, health: healthScore };

    /* ---------- 문장 조립 ---------- */
    var dayFull = lang === 'en' ? (STEM_KO[D] + ' ' + D + ' · ' + EL[DE].en) : (STEM_KO[D] + D + ' ' + elFull(DE, 'ko'));
    var stLabel = st.label === '신강' ? { ko: '신강', en: 'Strong' } : st.label === '중화' ? { ko: '중화', en: 'Balanced' } : { ko: '신약', en: 'Weak' };
    stLabel = stLabel[lang];

    var seStemTG = tenGodFromEl(r, SE_STEM), seBranchTG = tenGodFromEl(r, '己');

    // 총운 한 줄 헤드라인
    var hlTg = tgInfo(se.tenGodStem, lang);
    var hl = lang === 'en'
      ? hlTg.one.charAt(0).toUpperCase() + hlTg.one.slice(1) + ' — ' + (seFit >= 0.15 ? 'the year\u2019s Fire and Earth align with what your chart needs.' : seFit <= -0.15 ? 'a year to steer the extra Fire and Earth rather than be swept by them.' : 'the year\u2019s Fire and Earth knock evenly, so your own pace decides.')
      : hlTg.one + ' — ' + (seFit >= 0.15 ? '2027년의 火·土가 당신의 용신과 잘 맞아 순풍이 붑니다.' : seFit <= -0.15 ? '2027년의 火·土가 기신 쪽으로 쏠려 속도와 체력 조절이 관건입니다.' : '2027년의 火·土가 원국과 무난하게 맞물려 나의 페이스가 관건입니다.');
    var headline = hl;

    // 총운 문단
    var summaryLines = [];
    if (lang === 'en') {
      summaryLines.push('2027 is the year of Jeongmi (丁未). For your day master ' + dayFull + ', the heavenly stem 丁 (Yin Fire) comes in as ' + tgName(se.tenGodStem, 'en') + ' and the earthly branch 未 (Earth) brings 己 (Yin Earth) as ' + tgName(seBranchTG, 'en') + '.');
      summaryLines.push('未 hides three stems — 丁 (여기, ' + tgName(seHidden[2].tenGod, 'en') + '), 乙 (중기, ' + tgName(seHidden[1].tenGod, 'en') + ') and 己 (정기, ' + tgName(seHidden[0].tenGod, 'en') + ') — so the year plays several roles at once: ' + tgName(se.tenGodStem, 'en') + ', ' + tgName(seBranchTG, 'en') + ' and ' + tgName(seHidden[1].tenGod, 'en') + '.');
      summaryLines.push('Your chart reads as ' + stLabel + ' (' + st.score + '/100, judged by 득령·득지·득세 of 자평진전) with ' + elFull(DE, 'en') + ' as the day master. The useful element (용신) is ' + elFull(ys.yong, 'en') + (ys.hui !== ys.yong ? ' with ' + elFull(ys.hui, 'en') + ' as its helper' : '') + (ys.gi.length ? '; ' + ys.gi.map(function (e) { return elFull(e, 'en'); }).join(' and ') + ' is what to hold back' : '') + '.');
      if (ys.joohu) summaryLines.push('Born in the ' + (['亥', '子', '丑'].indexOf(r.pillars.month.branch) >= 0 ? 'deep winter' : 'high summer') + ' season, the seasonal adjustment (조후) of 궁통보감 adds ' + elFull(ys.joohu, 'en') + ' as a key prescription.');
      if (relScore >= 6) summaryLines.push('The 未 branch forms ' + seRels.branch.map(function (x) { return x.label.replace(/\s+/g, ' '); }).join(', ') + ' with your natal chart — people and opportunities link up smoothly.');
      else if (relScore <= -6) summaryLines.push('The 未 branch meets your natal chart with ' + seRels.branch.filter(function (x) { return REL_INFO[x.type] && REL_INFO[x.type].sign < 0; }).map(function (x) { return x.label; }).join(', ') + ' — expect movement and friction, and prepare slack in plans.');
      else summaryLines.push('未 forms no strong clash or combination with your natal branches, so this year\u2019s effect is shaped more by the ten-god role than by sudden events.');
      summaryLines.push('Overall pace: the average of your 12 monthly scores is ' + r0(avgMonth) + ', with months ' + top3.map(function (m) { return m.month; }).join('/') + ' strongest and ' + bot3.map(function (m) { return m.month; }).join('/') + ' needing caution.');
    } else {
      summaryLines.push('2027년은 정미(丁未)년입니다. 일간 ' + dayFull + '에게 천간 丁(음화)은 ' + tgName(se.tenGodStem, 'ko') + '로, 지지 未(토)의 본기 己(음토)는 ' + tgName(seBranchTG, 'ko') + josa(tgName(seBranchTG, 'ko'), '으로') + ' 들어옵니다.');
      summaryLines.push('未 속에는 여기 丁(' + seHidden[2].tenGod + '), 중기 乙(' + seHidden[1].tenGod + '), 정기 己(' + seHidden[0].tenGod + ')가 들어 있어 한 해에 ' + tgName(se.tenGodStem, 'ko') + '·' + tgName(seBranchTG, 'ko') + '·' + seHidden[1].tenGod + '의 역할이 겹칩니다.');
      var giStr = ys.gi.map(function (e) { return elFull(e, 'ko'); }).join('·');
      var yongFull = elFull(ys.yong, 'ko');
      summaryLines.push('원국은 자평진전의 득령·득지·득세로 ' + stLabel + '(' + st.score + '점)이며, 용신은 ' + yongFull + josa(yongFull, '으로') + (ys.hui !== ys.yong ? ', 희신은 ' + elFull(ys.hui, 'ko') + josa(elFull(ys.hui, 'ko'), '으로') : '') + (giStr ? ', 기신은 ' + giStr + josa(giStr, '으로') : '') + ' 판정했습니다.');
      if (ys.joohu) summaryLines.push('궁통보감의 계절 조후로 ' + (['亥', '子', '丑'].indexOf(r.pillars.month.branch) >= 0 ? '한겨울' : '한여름') + ' 출생의 ' + elFull(ys.joohu, 'ko') + ' 보정을 함께 넣었습니다.');
      if (relScore >= 6) summaryLines.push('2027 未가 원국과 ' + seRels.branch.filter(function (x) { return x.type !== '충' && x.type !== '형' && x.type !== '해' && x.type !== '원진' && x.type !== '파'; }).map(function (x) { return x.label; }).join(' · ') + '의 인연으로 사람과 기회가 자연스럽게 연결됩니다.');
      else if (relScore <= -6) summaryLines.push('2027 未가 원국과 ' + seRels.branch.filter(function (x) { return REL_INFO[x.type] && REL_INFO[x.type].sign < 0; }).map(function (x) { return x.label; }).join(' · ') + '의 관계를 이루어 움직임과 마찰이 생길 수 있으니 일정에 여유를 두는 게 좋습니다.');
      else summaryLines.push('2027 未는 원국 지지와 강한 합·충 없이 지나가, 큰 사건보다 십신의 역할(일의 성격)이 한 해를 결정합니다.');
      if (hasJinMi) summaryLines.push('원국에 辰이 있어 未와 토기(土氣)가 겹칩니다. 정식 합충은 아니지만 소화기·재물 관리의 부담이 커지지 않도록 흙의 기운을 고루 나눠 쓰세요.');
      summaryLines.push('12개월 점수 평균은 ' + r0(avgMonth) + '점, 가장 좋은 달은 ' + top3.map(function (m) { return m.month + '월'; }).join('·') + ', 조심할 달은 ' + bot3.map(function (m) { return m.month + '월'; }).join('·') + '입니다.');
    }

    /* 금전운 */
    var moneyLines = [];
    var wealthKo = classPct['재성'];
    var mkw = tgInfo(se.tenGodStem, lang);
    if (lang === 'en') {
      moneyLines.push('Wealth element in your chart is ' + elFull(wealthEl, 'en') + ' at ' + wealthKo + '% — ' + (wealthKo < 8 ? 'a thin container that leans on skill and steady income rather than windfalls.' : wealthKo > 35 ? 'a big container that needs a strong day master to carry it safely.' : 'a reasonably sized container that rewards consistent management.'));
      moneyLines.push('In 2027, the Fire and Earth of 丁未 arrive as ' + className(classFromEl(DE, '화'), 'en') + ' and ' + className(classFromEl(DE, '토'), 'en') + '. ' + mkw.money);
      if (st.label === '신강') moneyLines.push('A strong day master can carry new income — good for earning directly, while partnerships, guarantees and lending to friends are where it leaks.');
      else if (st.label === '신약') moneyLines.push('With a weak day master, money may arrive with fatigue attached; protect savings first and expand only after your base feels solid.');
      else moneyLines.push('A balanced chart means income and outgo move together — automate saving before the month\u2019s spending takes its share.');
      moneyLines.push('Most favourable months: ' + top3.map(function (m) { return 'month ' + m.month + ' (' + m.pillar + ')'; }).join(', ') + '. Months to watch: ' + bot3.map(function (m) { return 'month ' + m.month + ' (' + m.pillar + ')'; }).join(', ') + '.');
    } else {
      moneyLines.push('원국의 재성(' + elFull(wealthEl, 'ko') + ')은 ' + wealthKo + '%로 ' + (wealthKo < 8 ? '그릇이 옅어, 횡재보다 재능과 꾸준한 소득으로 채우는 쪽이 맞습니다.' : wealthKo > 35 ? '그릇이 커서, 일간의 힘이 받쳐 줄 때만 안전하게 담을 수 있습니다.' : '무난한 크기라 꾸준한 관리에 보답합니다.'));
      moneyLines.push('2027년 丁未의 火·土는 ' + className(classFromEl(DE, '화'), 'ko') + '·' + className(classFromEl(DE, '토'), 'ko') + ' 쪽으로 들어옵니다. ' + mkw.money);
      if (st.label === '신강') moneyLines.push('일간이 강해 새 수입을 감당할 수 있는 해입니다. 직접 버는 쪽은 유리하고, 동업·보증·지인 대여에서 새는 돈을 막는 게 핵심입니다.');
      else if (st.label === '신약') moneyLines.push('일간이 약해 돈이 들어와도 체력이 함께 나갑니다. 지키는 몫을 먼저 챙기고, 확장은 기초가 단단해진 뒤에 하세요.');
      else moneyLines.push('중화의 균형이라 수입과 지출이 나란히 움직입니다. 쓰기 전에 저축을 자동화해 두면 그만큼 남습니다.');
      moneyLines.push('유리한 달은 ' + top3.map(function (m) { return m.month + '월(' + m.pillar + ')'; }).join('·') + ', 조심할 달은 ' + bot3.map(function (m) { return m.month + '월(' + m.pillar + ')'; }).join('·') + '입니다.');
    }
    var moneyTips = [];
    if (classPct['비겁'] >= 30) moneyTips.push(L(lang, '동업·보증·지인 대여는 원칙적으로 피하고, 큰돈은 문서로 못 박으세요.', 'Avoid partnerships, guarantees and personal loans in principle; commit large sums in writing.'));
    if (classPct['인성'] >= 30) moneyTips.push(L(lang, '정보·공부만 쌓지 말고 작게라도 바로 실행해 현금 흐름으로 연결하세요.', 'Turn study and information into small, concrete action rather than collecting more.'));
    if (classPct['재성'] < 8) moneyTips.push(L(lang, '수입원을 하나 더 늘리는 부업·부수입 실험을 한 가지 정해 보세요.', 'Add one small second income stream this year.'));
    moneyTips.push(L(lang, '가장 좋은 달(' + top3[0].month + '월)에 계약·투자·정산 같은 큰 결정을 몰아 두세요.', 'Cluster big decisions — contracts, investments, settlements — in your strongest month (' + top3[0].month + '월).'));

    /* 직장·사업운 */
    var careerLines = [];
    var officerKo = classPct['관성'];
    if (lang === 'en') {
      careerLines.push('Your natal authority element is ' + elFull(officerEl, 'en') + ' (' + officerKo + '%) — ' + (officerKo < 6 ? 'thin, so role and title are shaped more by what you build than by the organisation.' : officerKo > 25 ? 'strong, so responsibility and hierarchy are a familiar pressure.' : 'moderate, with room to step into a bigger role.'));
      careerLines.push('2027 brings ' + className(classFromEl(DE, '화'), 'en') + ' and ' + className(classFromEl(DE, '토'), 'en') + ': ' + tgInfo(se.tenGodStem, lang).career);
      if (seFit >= 0.15) careerLines.push('This year\u2019s energy supports your useful element, so promotion, moving or launching can be timed to your best months.');
      else if (seFit <= -0.15) careerLines.push('The year adds pressure where your chart is already full — protect your core role and skip risky transitions in the weakest months.');
      else careerLines.push('Neither a boom nor a bust by structure: results come from consistency, and collaboration widens your reach.');
      careerLines.push('Promotion or role change is best pursued in month ' + top3.slice(0, 2).map(function (m) { return m.month + ' (' + m.pillar + ')'; }).join(', ') + '; negotiate schedules, contracts and moves carefully in month ' + bot3.slice(0, 2).map(function (m) { return m.month; }).join(', ') + '.');
    } else {
      careerLines.push('원국의 관성(' + elFull(officerEl, 'ko') + ')은 ' + officerKo + '%로 ' + (officerKo < 6 ? '옅어, 직함보다 내가 만든 실력으로 자리를 만드는 편입니다.' : officerKo > 25 ? '강해, 책임·서열 압박에 익숙한 구조입니다.' : '무난해, 한 단계 더 큰 역할을 맡기 좋은 여지가 있습니다.'));
      careerLines.push('2027년에는 ' + className(classFromEl(DE, '화'), 'ko') + '·' + className(classFromEl(DE, '토'), 'ko') + '의 기운이 들어옵니다. ' + tgInfo(se.tenGodStem, lang).career);
      if (seFit >= 0.15) careerLines.push('올해 기운이 용신을 도와 승진·이직·새 시작을 좋은 달에 맞춰 밀어붙이기 좋습니다.');
      else if (seFit <= -0.15) careerLines.push('올해 기운이 이미 찬 곳으로 쏠려, 핵심 자리를 지키며 무리한 이동은 피하는 편이 안전합니다.');
      else careerLines.push('구조적으로 큰 등락보다 꾸준함이 성과로 쌓이는 해라, 협업으로 범위를 넓히는 전략이 잘 맞습니다.');
      careerLines.push('승진·역할 변경은 ' + top3.slice(0, 2).map(function (m) { return m.month + '월(' + m.pillar + ')'; }).join('·') + '에 노리고, 일정·계약 조율은 ' + bot3.slice(0, 2).map(function (m) { return m.month + '월'; }).join('·') + '에 여유를 두세요.');
    }

    /* 연애·결혼운 */
    var loveLines = [];
    var spouseName = isMale ? L(lang, '재성(아내·연인 별)', 'the wealth star (partner star for men)') : L(lang, '관성(남편·연인 별)', 'the officer star (partner star for women)');
    if (lang === 'en') {
      loveLines.push('For ' + (isMale ? 'a man' : 'a woman') + ', the spouse star is the ' + (isMale ? 'wealth star' : 'officer star') + '. 2027\u2019s 丁未 brings ' + className(classFromEl(DE, '화'), 'en') + ' and ' + className(classFromEl(DE, '토'), 'en') + ((cat[spouseClass] > 0.3) ? ' — the spouse star is active this year.' : ' — the spouse star is quiet, so relationships grow through effort rather than novelty.'));
      if (dayRelScore >= 8) loveLines.push('Your spouse palace (day branch ' + r.dayBranch + ') meets 未 in ' + dayRel2027.map(function (x) { return x.label; }).join(', ') + ' — a strong sign of connection and commitment.');
      else if (dayRelScore <= -6) loveLines.push('Your spouse palace (' + r.dayBranch + ') meets 未 in ' + dayRel2027.map(function (x) { return x.label; }).join(', ') + ' — expect movement or a clash of pace; talking it through beats guessing.');
      else loveLines.push('The day branch ' + r.dayBranch + ' has no special link or clash with 未, so the relationship is led by your own choices.');
      loveLines.push(tgInfo(se.tenGodStem, lang).love + (peach ? ' A peach-blossom (도화·홍염) star in your chart adds charm and attention.' : ''));
    } else {
      loveLines.push((isMale ? '남성' : '여성') + '에게 배우자 별은 ' + spouseName + '입니다. 2027 丁未는 ' + className(classFromEl(DE, '화'), 'ko') + '·' + className(classFromEl(DE, '토'), 'ko') + '의 기운으로 들어와 ' + (cat[spouseClass] > 0.3 ? '배우자성이 살아나는 해입니다.' : '배우자성은 잔잔해, 새로움보다 노력으로 관계가 깊어지는 해입니다.'));
      if (dayRelScore >= 8) loveLines.push('배우자궁인 일지 ' + r.dayBranch + '가 2027 未와 ' + dayRel2027.map(function (x) { return x.label; }).join('·') + '를 이뤄, 인연의 결속이 강하게 들어옵니다.');
      else if (dayRelScore <= -6) loveLines.push('배우자궁인 일지 ' + r.dayBranch + '가 2027 未와 ' + dayRel2027.map(function (x) { return x.label; }).join('·') + '를 이뤄, 속도 차이나 변동을 대화로 풀어야 합니다.');
      else loveLines.push('일지 ' + r.dayBranch + '는 未와 특별한 합·충 없이 지나가, 관계의 온도는 내 선택이 결정합니다.');
      loveLines.push(tgInfo(se.tenGodStem, lang).love + (peach ? ' 원국에 도화·홍염이 있어 이성의 관심이 따르는 매력이 있습니다.' : ''));
    }
    var soloOrCouple = L(lang,
      (dayRelScore >= 8 ? '솔로라면 ' + top3[0].month + '월 전후의 모임·소개에 문을 열어 두면 좋습니다. 커플이라면 약속이나 동거·결혼 이야기를 구체화하기 좋은 해입니다.' : '솔로라면 관심사를 넓혀 같은 결의 사람을 만나고, 커플이라면 서로의 속도를 확인하는 대화를 정기적으로 나누세요.'),
      (dayRelScore >= 8 ? 'If single, keep doors open around month ' + top3[0].month + '; if in a couple, a year to make promises or next steps concrete.' : 'If single, widen your circles around shared interests; if partnered, check in regularly about pace and needs.'));

    /* 건강·컨디션 */
    var healthLines = [];
    var strongExcess = r.pct[maxEl] >= 32;
    var weakDeficit = r.pct[minEl] <= 10;
    if (lang === 'en') {
      healthLines.push('Your strongest element is ' + elFull(maxEl, 'en') + ' at ' + r.pct[maxEl] + '% (' + EL[maxEl].organ.en + ') and the thinnest is ' + elFull(minEl, 'en') + ' at ' + r.pct[minEl] + '% (' + EL[minEl].organ.en + ').');
      healthLines.push('2027 adds Fire and Earth. ' + (strongExcess ? 'With ' + EL[maxEl].en + ' already full, watch ' + EL[maxEl].organ.en + ' — keep sleep, meals and pace regular.' : 'The balance is fairly even, so the year\u2019s load is manageable with basic routine.') + (weakDeficit ? ' Support the thin ' + EL[minEl].en + ' with ' + EL[minEl].food.en + '.' : ''));
      healthLines.push('Living tips: ' + EL[minEl].food.en + '; and on high-pressure months (' + bot3.slice(0, 2).map(function (m) { return 'month ' + m.month; }).join(', ') + ') protect sleep before ambition.');
    } else {
      healthLines.push('원국에서 가장 강한 오행은 ' + elFull(maxEl, 'ko') + ' ' + r.pct[maxEl] + '%(' + EL[maxEl].organ.ko + '), 가장 옅은 오행은 ' + elFull(minEl, 'ko') + ' ' + r.pct[minEl] + '%(' + EL[minEl].organ.ko + ')입니다.');
      healthLines.push('2027년은 火·土가 더해집니다. ' + (strongExcess ? EL[maxEl].ko + ' 기운이 이미 넘쳐 있어 ' + EL[maxEl].organ.ko + ' 쪽 컨디션 관리가 필요합니다. 수면·식사·속도를 규칙적으로 지키세요.' : '오행 균형은 비교적 고른 편이라 기본 루틴만 지키면 올해 부담은 감당할 만합니다.') + (weakDeficit ? ' 옅은 ' + EL[minEl].ko + ' 기운은 ' + EL[minEl].food.ko + josa(EL[minEl].food.ko, '으로') + ' 보충해 주세요.' : ''));
      healthLines.push('생활 팁: ' + EL[minEl].food.ko + josa(EL[minEl].food.ko, '을') + ' 챙기고, 기운이 눌리는 ' + bot3.slice(0, 2).map(function (m) { return m.month + '월'; }).join('·') + '에는 잠을 앞세워 무리를 줄이세요.');
    }
    var healthTips = [
      L(lang, '규칙적인 수면과 식사 시간이 올해 최고의 용신입니다.', 'Regular sleep and meal times are this year\u2019s best prescription.'),
      L(lang, EL[minEl].ko + ' 기운 보강 — ' + EL[minEl].food.ko + '.', 'Support ' + EL[minEl].en + ' with ' + EL[minEl].food.en + '.'),
      L(lang, '강한 오행(' + EL[maxEl].ko + ') 쪽은 과한 자극과 카페인을 줄이세요.', 'Reduce stimulants and caffeine around your strongest element (' + EL[maxEl].en + ').')
    ];
    if (hasJinMi && (maxEl === '토' || ['토'].indexOf(ys.yong) >= 0)) healthTips.push(L(lang, '토 기운이 겹치는 해라 소화기·위장을 따뜻하게 챙기세요.', 'With Earth doubling up, keep your digestion warm and regular.'));

    /* 월별 카드 문장 */
    var monthsOut = months.map(function (m) {
      var relSeen = {};
      var relLabels = m.rels.map(function (x) { return relLabel(x.label, lang); }).filter(function (x) { if (relSeen[x]) return false; relSeen[x] = true; return true; });
      var relTxt = relLabels.length ? relLabels.join(' · ') : (lang === 'en' ? 'no strong clash or combination' : '특별한 합충 없음');
      var note;
      if (lang === 'en') {
        note = tgName(m.stemTenGod, 'en') + ' / ' + tgName(m.branchTenGod, 'en') + ' — ' + tgInfo(m.stemTenGod, 'en').one + '. ' + relTxt + '.';
      } else {
        note = m.stemTenGod + '/' + m.branchTenGod + ' — ' + tgInfo(m.stemTenGod, 'ko').one + '. ' + relTxt + '.';
      }
      return {
        month: m.month, pillar: m.pillar, stemKo: m.stemKo, branchKo: m.branchKo,
        stem: m.stem, branch: m.branch, stemEl: m.stemEl, branchEl: m.branchEl,
        stemTenGod: m.stemTenGod, branchTenGod: m.branchTenGod,
        score: m.score, keywords: m.keywords,
        note: note, rels: m.rels
      };
    });

    var shareKw = lang === 'en'
      ? [tgName(se.tenGodStem, 'en'), tgName(seBranchTG, 'en'), elOf(ys.yong, 'en') + ' boost']
      : [se.tenGodStem, seBranchTG, elOf(ys.yong, 'ko') + ' 보완'];

    return {
      lang: lang,
      dayMaster: { char: D, ko: STEM_KO[D], el: DE, elHanja: EL[DE].hanja, yy: r.pillars.day.stemYY, full: dayFull },
      strength: { score: st.score, label: st.label, labelText: stLabel, reasons: st.reasons },
      yongsin: ys,
      engine: { geukguk: r.advanced ? r.advanced.geukguk : '', yongsin: r.advanced ? r.advanced.yongsin : [], dayStrength: r.advanced ? r.advanced.dayStrength : null },
      classPct: classPct,
      seFit: Math.round(seFit * 100) / 100,
      relScore: relScore,
      se: {
        pillar: '丁未', stem: SE_STEM, branch: SE_BRANCH, stemEl: SE_STEM_EL, branchEl: SE_BRANCH_EL,
        stemTenGod: seStemTG, branchTenGod: seBranchTG, hidden: seHidden,
        stage12: se.stage12 || '', relations: seRels
      },
      scores: scores,
      grades: { total: gradeOf(totalScore, lang), money: gradeOf(moneyScore, lang), career: gradeOf(careerScore, lang), love: gradeOf(loveScore, lang), health: gradeOf(healthScore, lang) },
      headline: headline,
      summary: summaryLines,
      money: { lines: moneyLines, tips: moneyTips, goodMonths: top3.map(function (m) { return m.month; }), cautionMonths: bot3.map(function (m) { return m.month; }) },
      career: { lines: careerLines },
      love: { lines: loveLines.concat([soloOrCouple]), goodMonths: top3.slice(0, 2).map(function (m) { return m.month; }) },
      health: { lines: healthLines, tips: healthTips, strongEl: maxEl, weakEl: minEl },
      months: monthsOut,
      topMonths: top3.map(function (m) { return m.month; }),
      cautionMonths: bot3.map(function (m) { return m.month; }),
      avgMonth: r0(avgMonth),
      share: { keywords: shareKw, indices: { total: totalScore, money: moneyScore, career: careerScore, love: loveScore, health: healthScore } }
    };
  }

  // 십신을 '대상 천간'에서 계산 (SajuCore.tenGodOf와 동일 규칙, 독립 동작)
  function tenGodFromEl(r, targetChar) {
    var D = r.dayStem;
    var idx = { '甲': 0, '乙': 1, '丙': 2, '丁': 3, '戊': 4, '己': 5, '庚': 6, '辛': 7, '壬': 8, '癸': 9 };
    var d = idx[D], t = idx[targetChar];
    var de = Math.floor(d / 2), te = Math.floor(t / 2);
    var same = (d % 2) === (t % 2);
    if (de === te) return same ? '비견' : '겁재';
    if ((de + 1) % 5 === te) return same ? '식신' : '상관';
    if ((de + 2) % 5 === te) return same ? '편재' : '정재';
    if ((de + 3) % 5 === te) return same ? '편관' : '정관';
    return same ? '편인' : '정인';
  }

  function L(lang, ko, en) { return lang === 'en' ? en : ko; }

  /* ---------- 두 사람 궁합 ---------- */
  function stemCompat(rA, rB, lang) {
    var sa = rA.dayStem, sb = rB.dayStem, ea = rA.dayStemEl, eb = rB.dayStemEl;
    var hap = null;
    [['甲', '己', '토'], ['乙', '庚', '금'], ['丙', '辛', '수'], ['丁', '壬', '목'], ['戊', '癸', '화']].forEach(function (h) { if ((sa === h[0] && sb === h[1]) || (sa === h[1] && sb === h[0])) hap = h; });
    var chung = pairIn([['甲', '庚'], ['乙', '辛'], ['丙', '壬'], ['丁', '癸']], sa, sb);
    var score, note;
    if (hap) {
      score = 95;
      note = L(lang, sa + sb + ' 천간합(→' + hap[2] + ') — 서로의 결을 부드럽게 맞추는 최고의 합입니다.', sa + sb + ' heavenly combination (to ' + hap[2] + ') — a top-tier match that blends each other\u2019s edges.');
    } else if (chung) {
      score = 45;
      note = L(lang, sa + sb + ' 천간충 — 생각의 방향이 정반대라 부딪히기 쉽지만, 솔직히 말하면 오히려 자극이 됩니다.', sa + sb + ' heavenly clash — opposite instincts that collide easily, yet honesty turns it into spark.');
    } else if (sa === sb) {
      score = 74;
      note = L(lang, '일간이 같은 ' + sa + '끼리 — 닮아서 통하지만, 같은 고집이 겹치면 양보가 필요합니다.', 'Same day master ' + sa + ' — you understand each other by likeness, but the same stubbornness needs room.');
    } else if (ea === eb) {
      score = 70;
      note = L(lang, '같은 ' + EL[ea].ko + ' 기운의 일간 — 결이 비슷해 편안하지만 새로운 자극은 적습니다.', 'Same ' + EL[ea].en + ' day masters — comfortable similarity, though less novelty.');
    } else if (GEN[ea] === eb || GEN[eb] === ea) {
      score = 86;
      var from = GEN[ea] === eb ? ea : eb, to = GEN[ea] === eb ? eb : ea;
      note = L(lang, elFull(from, 'ko') + '이 ' + elFull(to, 'ko') + '을 생하는 상생 — 한쪽이 다른 쪽을 자연스럽게 키워 줍니다.', 'Generating cycle: ' + elFull(from, 'en') + ' feeds ' + elFull(to, 'en') + ' — one naturally nourishes the other.');
    } else {
      score = 52;
      note = L(lang, elFull(ea, 'ko') + '과 ' + elFull(eb, 'ko') + '가 서로 제어하는 상극 — 끌림은 강하지만 주도권 다툼이 변수입니다.', elFull(ea, 'en') + ' controls ' + elFull(eb, 'en') + ' — strong attraction, with turf as the variable.');
    }
    return { score: score, note: note };
  }

  function branchCompat(a, b, rA, rB, lang, kind) {
    var rels = SajuCoreRelations(a, b);
    var score = 65, label = '';
    if (rels.length) {
      var main = rels[0];
      for (var i = 0; i < rels.length; i++) if (rels[i].type === '충') main = rels[i];
      label = rels.map(function (x) { return relLabel(x.label, lang); }).join(' · ');
      score = main.type === '육합' ? 95 : main.type === '충' ? 35 : main.type === '형' ? 46 : main.type === '해' ? 47 : main.type === '원진' ? 45 : main.type === '파' ? 51 : 60;
    } else {
      var setA = rA.activeRoles.map(function (k) { return rA.pillars[k].branch; });
      var setB = rB.activeRoles.map(function (k) { return rB.pillars[k].branch; });
      var sam = [['申', '子', '辰', '수'], ['亥', '卯', '未', '목'], ['寅', '午', '戌', '화'], ['巳', '酉', '丑', '금']];
      var bang = [['寅', '卯', '辰', '목'], ['巳', '午', '未', '화'], ['申', '酉', '戌', '금'], ['亥', '子', '丑', '수']];
      var hit = null, kindTxt = '';
      sam.forEach(function (t) { if (t.indexOf(a) >= 0 && t.indexOf(b) >= 0) { hit = t; kindTxt = '삼합'; } });
      if (!hit) bang.forEach(function (t) { if (t.indexOf(a) >= 0 && t.indexOf(b) >= 0) { hit = t; kindTxt = '방합'; } });
      if (hit) {
        score = kindTxt === '삼합' ? 88 : 84;
        label = lang === 'en' ? (a + b + ' ' + (kindTxt === '삼합' ? 'samhap' : 'banghap') + ' (' + EL_EN[hit[3]] + ' bureau) pair') : (a + b + ' ' + kindTxt + '(' + hit[3] + '국)의 한 쌍');
      } else if (a === b) {
        score = 72; label = L(lang, a + b + ' 같은 지지', a + b + ' same branch');
      } else {
        score = 65; label = L(lang, '특별한 합·충 없음', 'no special link or clash');
      }
    }
    var note;
    if (kind === 'day') {
      if (score >= 84) note = L(lang, '배우자궁 ' + a + '·' + b + ' — ' + label + '. 함께 있을 때 안정감과 설렘이 같이 옵니다.', 'Spouse palaces ' + a + '·' + b + ' — ' + label + '. Comfort and excitement arrive together.');
      else if (score <= 52) note = L(lang, '배우자궁 ' + a + '·' + b + ' — ' + label + '. 생활 리듬·가치관이 정면으로 부딪힐 수 있어 규칙과 여백이 필요합니다.', 'Spouse palaces ' + a + '·' + b + ' — ' + label + '. Daily rhythms can clash head-on; rules and breathing room are needed.');
      else note = L(lang, '배우자궁 ' + a + '·' + b + ' — ' + label + '. 부딪힘 없이 평온하지만, 마음을 표현하는 노력이 관계를 살립니다.', 'Spouse palaces ' + a + '·' + b + ' — ' + label + '. Calm and without clash; deliberate expression keeps it alive.');
    } else {
      note = L(lang, '띠 지지 ' + a + '(' + BRANCH_ANIMAL[a].ko + ')·' + b + '(' + BRANCH_ANIMAL[b].ko + ') — ' + label + '.', 'Year branches ' + a + ' (' + BRANCH_ANIMAL[a].en + ') · ' + b + ' (' + BRANCH_ANIMAL[b].en + ') — ' + label + '.');
    }
    return { score: score, note: note };
  }

  function complementScore(rA, a, rB, b, lang) {
    function oneWay(X, Y) {
      var s = 50;
      [X.yongsin.yong, X.yongsin.hui].forEach(function (el, i) {
        var share = Y.pct[el];
        var w = i === 0 ? 1 : 0.55;
        s += (share - 18) * 0.9 * w;
        if (Y.dayStemEl === el) s += (i === 0 ? 14 : 6);
      });
      // 상대가 내 기신 오행을 과하게 채우면 감점
      X.yongsin.gi.forEach(function (el) { if (Y.pct[el] > 32) s -= (Y.pct[el] - 30) * 0.45; });
      return clamp(s, 15, 98);
    }
    var ab = oneWay(a, rB), ba = oneWay(b, rA);
    var score = clamp(r0((ab + ba) / 2), 15, 98);
    var note;
    var aNeed = a.yongsin.yong, bNeed = b.yongsin.yong;
    var aFilled = rB.pct[aNeed], bFilled = rA.pct[bNeed];
    if (score >= 78) note = L(lang, '서로 부족한 오행을 채워 주는 구조 — 내 용신 ' + aNeed + '을(를) 상대가 ' + aFilled + '%로, 상대의 용신 ' + bNeed + '을(를) 내가 ' + bFilled + '%로 채웁니다.', 'You fill each other\u2019s gaps — your useful ' + EL[aNeed].en + ' is ' + aFilled + '% in them, and their useful ' + EL[bNeed].en + ' is ' + bFilled + '% in you.');
    else if (score <= 42) note = L(lang, '서로 필요한 기운이 겹치거나 과하게 채워지는 구조 — 부족한 오행을 함께 보완할 생활 습관이 필요합니다.', 'Your chart needs overlap or overfill each other — shared habits that supply the missing elements are needed.');
    else note = L(lang, '오행 보완은 무난한 편 — 내 부족 ' + aNeed + '을 상대가 ' + aFilled + '%, 상대 부족 ' + bNeed + '을 내가 ' + bFilled + '% 채웁니다.', 'Element balance is moderate — your needed ' + EL[aNeed].en + ' is ' + aFilled + '% in them, theirs ' + EL[bNeed].en + ' is ' + bFilled + '% in you.');
    return { score: score, note: note };
  }

  function compat(rA, rB, a, b, lang) {
    lang = lang === 'en' ? 'en' : 'ko';
    if (!a) a = analyze(rA, lang);
    if (!b) b = analyze(rB, lang);

    var stem = stemCompat(rA, rB, lang);
    var day = branchCompat(rA.dayBranch, rB.dayBranch, rA, rB, lang, 'day');
    var year = branchCompat(rA.pillars.year.branch, rB.pillars.year.branch, rA, rB, lang, 'year');
    var comp = complementScore(rA, a, rB, b, lang);

    var sync = 50 + ((a.scores.total - 55) + (b.scores.total - 55)) * 0.5;
    if (a.yongsin.yong === b.yongsin.yong) sync += 5;
    if (a.yongsin.yong === rB.dayStemEl || b.yongsin.yong === rA.dayStemEl) sync += 8;
    sync = clamp(r0(sync), 10, 98);
    var syncNote = L(lang,
      '2027년 두 사람의 총운은 ' + a.scores.total + '점·' + b.scores.total + '점. ' + (sync >= 65 ? '서로의 좋은 달을 함께 쓰면 시너지가 커집니다' : '각자 컨디션을 챙기며 속도를 맞추는 게 우선입니다') + '.',
      '2027 totals are ' + a.scores.total + ' and ' + b.scores.total + '. ' + (sync >= 65 ? 'Sharing your best months multiplies the momentum' : 'Protect each other\u2019s pace first, then push together') + '.');

    var balScore, balNote;
    var la = a.strength.label, lb = b.strength.label;
    if (la !== lb && (la === '신강' || lb === '신강') && (la === '신약' || lb === '신약')) { balScore = 80; balNote = L(lang, '강한 쪽이 약한 쪽을 북돋아 주는 기질 균형 — 기대고 기댈 수 있습니다.', 'Strong and gentle temperaments balance — each can lean on the other.'); }
    else if (la === lb && la === '중화') { balScore = 74; balNote = L(lang, '둘 다 균형형 — 서로의 페이스를 존중하면 편안합니다.', 'Both balanced — comfortable as long as each respects the other\u2019s pace.'); }
    else if (la !== lb) { balScore = 74; balNote = L(lang, '기질이 서로 다른 만큼 배울 것이 많습니다.', 'Different temperaments mean plenty to learn from each other.'); }
    else { balScore = 64; balNote = L(lang, '기질이 닮아 편하지만, 같은 약점이 겹치면 한쪽이 먼저 균형을 잡아야 합니다.', 'Similar temperaments feel easy, but the same weakness needs one of you to steady the ship.'); }

    var items = [
      { key: 'stem', label: L(lang, '일간 케미', 'Day masters'), score: stem.score, note: stem.note },
      { key: 'day', label: L(lang, '배우자궁(일지)', 'Spouse palaces'), score: day.score, note: day.note },
      { key: 'elements', label: L(lang, '오행 보완도', 'Element complement'), score: comp.score, note: comp.note },
      { key: 'year', label: L(lang, '띠(년지) 궁합', 'Zodiac (year branch)'), score: year.score, note: year.note },
      { key: 'synergy', label: L(lang, '2027 공동 시너지', '2027 synergy'), score: sync, note: syncNote },
      { key: 'balance', label: L(lang, '기질 균형', 'Temperament balance'), score: balScore, note: balNote }
    ];

    var total = r0(stem.score * 0.22 + day.score * 0.22 + comp.score * 0.20 + year.score * 0.10 + sync * 0.16 + balScore * 0.10);
    total = clamp(total, 20, 99);

    var grade;
    if (total >= 86) grade = L(lang, '천생연분급 — 서로가 서로에게 쉼이 되는 궁합', 'A fated match — rest for one another');
    else if (total >= 76) grade = L(lang, '서로를 살리는 좋은 궁합', 'A good match that lifts you both');
    else if (total >= 66) grade = L(lang, '잘 맞는 부분이 많은 궁합', 'Many parts click together');
    else if (total >= 56) grade = L(lang, '배려가 열쇠인 궁합 — 노력하면 깊어집니다', 'Care is the key — effort deepens it');
    else grade = L(lang, '서로 다른 색 — 이해할 때 깊어지는 궁합', 'Different colours — depth comes with understanding');

    var sortedItems = items.slice().sort(function (x, y) { return y.score - x.score; });
    var good = sortedItems.slice(0, 2).map(function (it) { return it.note; });
    var cautions = sortedItems.filter(function (it) { return it.score < 58; }).slice(-2).map(function (it) { return it.note; });
    if (!cautions.length) cautions = [sortedItems[sortedItems.length - 1].note];

    var weakest = sortedItems[sortedItems.length - 1];
    var tips = [];
    if (weakest.key === 'day') tips.push(L(lang, '생활 리듬(아침형·야행성, 정리 방식)을 먼저 맞춰 보세요. 작은 규칙 두세 개가 갈등의 불씨를 누그러뜨립니다.', 'Align daily rhythms first — two or three small rules soften the clash.'));
    if (weakest.key === 'stem') tips.push(L(lang, '서로의 말투를 바꿔 주세요. 결론을 서두르지 말고 상대 입장을 한 번 더 확인하는 습관이 좋습니다.', 'Adjust how you say things — confirm each other\u2019s view once more before concluding.'));
    if (weakest.key === 'elements') tips.push(L(lang, '상대가 내게 부족한 오행을 가르쳐 줄 수 있습니다. 함께 하는 취미(운동·요리·여행)로 기운을 나눠 가지세요.', 'Each of you carries an element the other lacks — share it through a hobby you do together.'));
    if (weakest.key === 'year') tips.push(L(lang, '오래된 습관·가족 문화의 차이를 유머로 넘기는 연습이 필요합니다.', 'Use humour for the gaps in habit and family culture.'));
    if (weakest.key === 'synergy') tips.push(L(lang, '2027년은 서로의 좋은 달을 맞춰 큰 일(여행·계약·이사)을 잡으면 훨씬 수월합니다.', 'In 2027, schedule big shared plans in each other\u2019s best months.'));
    if (weakest.key === 'balance') tips.push(L(lang, '기질이 비슷하거나 한쪽으로 쏠릴 때는 한 사람이 먼저 속도를 낮추는 약속을 정해 두세요.', 'When temperaments align or collide, agree ahead who slows down first.'));
    tips.push(L(lang, '가장 중요한 건 점수가 아니라, 가장 약한 항목을 서로 알고 부드럽게 지나가는 것입니다.', 'What matters is not the score but both of you knowing the weakest item and passing it gently.'));
    tips.push(L(lang, '올해 함께하기 좋은 달: ' + a.topMonths.filter(function (m) { return b.topMonths.indexOf(m) >= 0; }).concat(a.topMonths.slice(0, 1)).slice(0, 2).join('·') + '월에 함께 추억 만들기.', 'Shared best months: ' + a.topMonths.filter(function (m) { return b.topMonths.indexOf(m) >= 0; }).concat(a.topMonths.slice(0, 1)).slice(0, 2).join('·') + ' — plan memories there.'));

    return {
      total: total,
      grade: grade,
      items: items,
      goodPoints: good,
      cautionPoints: cautions,
      tips: tips,
      a: { dayMaster: a.dayMaster, strength: a.strength, yong: a.yongsin.yong, top: a.topMonths },
      b: { dayMaster: b.dayMaster, strength: b.strength, yong: b.yongsin.yong, top: b.topMonths },
      share: {
        total: total,
        dayA: a.dayMaster.char, dayB: b.dayMaster.char,
        elA: a.dayMaster.el, elB: b.dayMaster.el,
        combo: elOf(a.dayMaster.el, lang) + ' × ' + elOf(b.dayMaster.el, lang),
        keywords: [a.dayMaster.el + '×' + b.dayMaster.el, L(lang, '일간 ' + stem.score + '점', 'Day master ' + stem.score), L(lang, '보완 ' + comp.score + '점', 'Balance ' + comp.score)]
      }
    };
  }

  return {
    analyze: analyze,
    compat: compat,
    strengthOf: strengthOf,
    yongsinOf: yongsinOf,
    EL: EL, EL_ORDER: EL_ORDER, TG_EN: TG_EN, BRANCH_ANIMAL: BRANCH_ANIMAL,
    STEM_KO: STEM_KO, BRANCH_KO: BRANCH_KO,
    tenGodFromEl: tenGodFromEl
  };
});
