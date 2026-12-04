/* ==========================================================================
   K-패션 성지 소원방 (K-Fashion Wish Sanctuary)
   쿵쿵 놀이터 · 공용 유틸 + 아바타 SVG 엔진
   ========================================================================== */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const LANG = () => (document.documentElement.getAttribute('data-lang') === 'en' ? 'en' : 'ko');
const T = (ko, en) => (LANG() === 'en' ? en : ko);
const STORE = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
};
const FB_CONFIG = {
  apiKey: 'AIzaSyDHCkeWBKjfDRfb813djS8GJ0j7jIvX_TU',
  authDomain: 'koong-playground.firebaseapp.com',
  projectId: 'koong-playground',
  storageBucket: 'koong-playground.firebasestorage.app',
  messagingSenderId: '543375104723',
  appId: '1:543375104723:web:6de3b55412edb4c5d3d226'
};
const READ_LIMIT = 30;
const CACHE_MS = 45000;
const COOLDOWN_MS = 10000;
const MAX_NICK = 20;
const MAX_MSG = 240;

/* ---------- 성지 의식(리추얼) · 오늘의 한마디 ---------- */
const RITUAL = {
  temple: { icon: '📿', ko: '염주 돌리기', en: 'Turn the beads', sound: 'wood' },
  church: { icon: '🕯️', ko: '촛불 밝히기', en: 'Light a candle', sound: 'bell' },
  cathedral: { icon: '🕯️', ko: '봉헌초 밝히기', en: 'Offer a candle', sound: 'bell' },
  tree: { icon: '🌳', ko: '나무 만지기', en: 'Touch the tree', sound: 'wind' }
};

const ORACLE = {
  temple: [
    { ko: '목탁 소리가 한 번 울렸습니다. 오늘은 미뤄 둔 연락 하나가 반가운 소식으로 돌아옵니다.', en: 'One wooden knock. A message you have been putting off comes back as good news.' },
    { ko: '연등 하나가 바람에 기울었어요. 애쓴 만큼은 아니어도, 충분히 잘하고 있습니다.', en: 'A lantern tilted in the wind. Maybe not as much as you tried — but you are doing well enough.' },
    { ko: '절 마당의 돌 하나가 당신 편입니다. 오늘은 작은 거절 하나가 큰 시간을 벌어 줍니다.', en: 'One stone in the yard is on your side. Today a small no buys you a lot of time.' },
    { ko: '스님이 아니라 바람이 대답했습니다 — “그 일, 생각보다 잘 풀린다.”', en: 'It was the wind, not the monk, who answered — “that thing works out better than you think.”' },
    { ko: '오늘의 행운: 평소 안 가던 길로 한 번 돌아가 보세요. 초록불이 기다립니다.', en: 'Today’s luck: take the road you never take. The lights are green for you.' },
    { ko: '마음이 무거우면 연등에 잠깐 맡겨 두세요. 내일 아침에 찾으러 오면 됩니다.', en: 'If your heart is heavy, leave it with a lantern. Pick it up tomorrow morning.' },
    { ko: '염주알 하나가 손끝에 걸렸습니다. 오래 붙잡고 있던 걱정 하나도 오늘은 놓아도 됩니다.', en: 'A bead caught on your fingertip. Today you may put down one worry you have held too long.' },
    { ko: '적게 바라면 크게 온다고 했습니다. 오늘은 딱 하나만 바라보세요.', en: 'They say little wishes arrive large. Look at just one thing today.' }
  ],
  church: [
    { ko: '촛불 하나가 흔들리지 않고 타오릅니다. 기다리던 답이 조용히 가까워지고 있어요.', en: 'One candle burns without wavering. The answer you wait for is quietly getting closer.' },
    { ko: '오늘은 용서보다 이해를 먼저 해 보세요. 마음이 조금 가벼워집니다.', en: 'Try understanding before forgiving today. Your heart gets a little lighter.' },
    { ko: '기도는 짧아도 됩니다. “그냥 잘 지내고 싶어요” 한 줄이면 충분합니다.', en: 'A short prayer is enough. One line — “I just want to be okay” — will do.' },
    { ko: '스테인드글라스로 빛이 내려앉았습니다. 오늘 당신을 웃게 할 사람이 한 명쯤 나타납니다.', en: 'Light settled through the stained glass. Someone will make you smile today.' },
    { ko: '지친 하루였죠. 오늘은 일찍 자는 것이 가장 좋은 기도입니다.', en: 'It was a tired day. Tonight, sleeping early is the best prayer.' },
    { ko: '마음속에 있던 이름 하나가 오늘따라 반짝입니다. 안부를 전해 보세요.', en: 'A name in your heart is glowing today. Say hello to them.' },
    { ko: '작은 친절 하나가 돌아옵니다. 엘리베이터 버튼을 눌러 주는 것만으로도요.', en: 'A small kindness comes back — even holding an elevator button.' },
    { ko: '오늘의 행운: 따뜻한 것 한 잔. 누군가와 나눠 마시면 두 배.', en: 'Today’s luck: one warm drink. Share it and it doubles.' }
  ],
  cathedral: [
    { ko: '장미창이 오늘따라 짙게 빛납니다. 오래 미뤄 둔 결정 하나, 이번 주에 해도 좋습니다.', en: 'The rose window glows deeper today. One delayed decision can be made this week.' },
    { ko: '봉헌초 하나가 더 밝아졌습니다. 당신의 조용한 마음을 누군가 알아봤습니다.', en: 'One offering candle grew brighter. Someone noticed your quiet heart.' },
    { ko: '사랑은 서두르지 않습니다. 오늘은 기다리는 대신 먼저 안부를 건네 보세요.', en: 'Love does not hurry. Instead of waiting today, say hello first.' },
    { ko: '오늘의 행운: 오래된 사진 한 장을 꺼내 보세요. 잊고 있던 용기가 함께 나옵니다.', en: 'Today’s luck: take out an old photo. The courage you forgot comes with it.' },
    { ko: '완벽하지 않아도 됩니다. 성당도 다 짓는 데 100년이 걸렸습니다.', en: 'You need not be perfect. Cathedrals took a hundred years too.' },
    { ko: '지금의 마음은 틀리지 않았습니다. 다만 조금 천천히 말해 보세요.', en: 'Your heart is not wrong. Just say it a little slower.' },
    { ko: '기다림에도 끝이 있습니다. 오늘 밤, 답장이 아니라 안도가 옵니다.', en: 'Waiting ends too. Tonight brings relief, if not a reply.' },
    { ko: '오늘은 누군가에게 먼저 사과하면 마음이 두 배로 가벼워집니다.', en: 'Apologise first to someone today and your heart gets twice as light.' }
  ],
  tree: [
    { ko: '나뭇가지가 흔들렸습니다. 오늘은 바람이 당신 편입니다.', en: 'A branch moved. Today the wind is on your side.' },
    { ko: '꽃잎 하나가 어깨에 내려앉았습니다. 작은 행운이 시작되는 신호예요.', en: 'A petal landed on your shoulder. A small run of luck begins.' },
    { ko: '리본 하나가 풀리지 않고 잘 묶여 있습니다. 그 마음, 이제 지켜져도 됩니다.', en: 'One ribbon is tied tight. That heart of yours can be safe now.' },
    { ko: '오늘의 행운: 평소보다 10분 일찍 나가 보세요. 좋은 일이 그 사이에 있습니다.', en: 'Today’s luck: leave ten minutes early. Something good lives in that gap.' },
    { ko: '심은 대로 자랍니다. 오늘 심은 친절 하나가 다음 달에 그늘을 만들어 줍니다.', en: 'Things grow as they are planted. One kindness today makes shade next month.' },
    { ko: '키가 크는 건 조용합니다. 당신도 지금 조용히 자라고 있습니다.', en: 'Growing is quiet. You are growing quietly right now.' },
    { ko: '누군가의 소원이 당신의 소원과 닮았습니다. 오늘 한 사람이 당신을 생각합니다.', en: 'Someone’s wish looks like yours. Someone is thinking of you today.' },
    { ko: '가지에 걸린 리본이 바람에 한 번 크게 흔들렸어요. 소식이 옵니다.', en: 'A ribbon swung hard in the wind. News is coming.' }
  ]
};
const ORACLE_RARE = {
  temple: { ko: '🌟 특별한 한마디 — 오늘, 당신이 먼저 건넨 인사 하나가 누군가의 하루를 바꿉니다.', en: '🌟 A special word — one hello you give first today changes someone’s whole day.' },
  church: { ko: '🌟 특별한 한마디 — 오늘 기도한 그 일, 하늘도 잠깐 숙여서 듣고 갔습니다.', en: '🌟 A special word — heaven leaned in to listen to that prayer today.' },
  cathedral: { ko: '🌟 특별한 한마디 — 오늘 당신이 밝힌 초 하나가 누군가의 어두운 밤에 닿았습니다.', en: '🌟 A special word — one candle you lit today reached someone’s dark night.' },
  tree: { ko: '🌟 특별한 한마디 — 오늘 당신이 만진 나무에, 누군가의 소원이 먼저 걸려 있었습니다.', en: '🌟 A special word — someone’s wish was already hanging on the tree you touched.' }
};

/* 소원 모달의 재치 있는 성지 답글 */
const REPLY_RULES = [
  { re: /카드|카드값|통장|월급|돈|적금|가계부|이자/, temple: '🙏 접수 완료 · 현재 하늘 회계팀 검토 중 (대기열 108명)', church: '🕯️ 카드값 소원은 하늘도 잠시 고민 중… 초 하나 더 밝혀 드릴까요?', cathedral: '💜 봉헌초 한 자루로는 부족한 금액이라, 우선 마음을 접수했습니다', tree: '🍃 통장 소원은 잎사귀에 적어 매달았습니다. 다음 달에 열매로…' },
  { re: /야근|회사|퇴근|상사|회의|출근/, temple: '🙏 “야근 없는 세상” 안건, 상임위원회 만장일치 찬성', church: '🕯️ 퇴근 소원은 오늘의 기도 순위 1위입니다', cathedral: '💜 성당도 100년 걸렸습니다. 야근은 조금 빨리 끝나길', tree: '🌳 야근 없는 세상은 아직 묘목 단계입니다. 물을 주세요' },
  { re: /다이어트|살|몸무게|체중|헬스|운동/, temple: '📿 다이어트 소원은 매일 접수됩니다. 오늘도 접수되었습니다 (어제 것과 동일)', church: '🕯️ 오늘의 처방: 물 한 잔, 그리고 일찍 자기', cathedral: '💜 봉헌초는 살이 찌지 않습니다. 부럽습니다', tree: '🍃 나무도 겨울엔 잎을 다 떨어뜨립니다. 쉬어도 됩니다' },
  { re: /고양이|냥이|츄르|강아지|멍멍|반려|토끼|여우/, temple: '🐱 츄르 소원은 우선 심사 대상입니다. 냥이 표결: 찬성 4, 반대 0(간식)', church: '🐶 반려동물 소원은 촛불 옆 가장 따뜻한 자리에 놓았습니다', cathedral: '💜 성당에도 고양이가 삽니다. 아마 이미 허락받았을 거예요', tree: '🌳 나무에 올라간 냥이는 오늘도 내려올 생각이 없습니다' },
  { re: /지각|신호등|버스|지하철|택시|늦잠|늦었|늦을|늦으면|택시비/, temple: '🚦 신호등 담당 천사가 오늘따라 성실합니다. 초록불 예약 완료', church: '🕯️ 늦지 않게 하늘도 시계를 맞췄습니다. 5분만 더 여유를', cathedral: '💜 종소리는 정각에 울립니다. 당신은 3분 일찍 도착합니다', tree: '🌿 10분 일찍 나가면 좋은 일이 그 사이에 있습니다' },
  { re: /시험|합격|면접|결과|심사|당첨|응모/, temple: '📜 채점표는 아직 봉투 안에 있습니다. 하지만 답이 예쁘게 채워지고 있어요', church: '🕯️ 기다리는 마음이 제일 어렵죠. 촛불이 대신 기다려 드립니다', cathedral: '💜 장미창이 오늘따라 밝습니다. 좋은 신호입니다', tree: '🌸 꽃이 피는 데 시간이 걸립니다. 곧 필 차례입니다' },
  { re: /사랑|연애|고백|전남친|전여친|썸|결혼|이별/, temple: '💌 사랑 소원은 접수만 하고, 답은 상대방에게 직접 배달됩니다', church: '🕯️ 오늘은 기다리는 대신 먼저 안부를 건네 보세요', cathedral: '💜 봉헌초 두 자루를 나란히 놓았습니다. 혼자 타지 않게요', tree: '🎗️ 리본 두 개를 같은 가지에 묶어 두었습니다' },
  { re: /가족|엄마|아빠|아이|딸|아들|부모|할머니|할아버지/, temple: '🏡 가족 소원은 가장 따뜻한 서랍에 보관했습니다', church: '🕯️ 온 가족이 밥 잘 먹고 잘 자는 것, 오늘의 1순위 기도입니다', cathedral: '💜 가족을 위한 초는 오래 탑니다. 아주 오래', tree: '🌳 가족은 뿌리입니다. 오늘은 뿌리에 물을 주는 날' },
  { re: /건강|아프|병원|수술|회복|아픈/, temple: '🌿 회복 소원은 가장 앞자리에 놓았습니다. 오늘은 물 한 잔 먼저', church: '🕯️ 낫는 일은 천천히 와도 충분합니다. 조금씩 좋아질 거예요', cathedral: '💜 봉헌초를 가장 가까운 자리에 옮겨 두었습니다', tree: '🍃 아픈 곳이 낫기를, 나무가 바람으로 대답했습니다' },
  { re: /잠|피곤|불면|지침|쉬고|번아웃/, temple: '🌙 오늘은 일찍 자는 것이 공식 처방입니다. 목탁은 대신 쉬겠습니다', church: '🕯️ 촛불을 낮게 줄여 두었습니다. 편히 주무세요', cathedral: '💜 성당의 밤은 조용합니다. 그 소리에 기대 쉬세요', tree: '🌳 나무도 밤엔 잠깐 멈춥니다. 당신도 그래도 됩니다' },
  { re: /복권|로또|행운|운세/, temple: '🍀 행운은 배달 중입니다. 다만 주소를 다시 확인해 주세요', church: '🕯️ 행운은 촛불처럼, 바람 불면 더 밝아집니다', cathedral: '💜 장미창에 걸린 빛 한 조각이 오늘 당신 몫입니다', tree: '🌸 꽃잎 하나가 어깨에 내려앉으면 그날 운이 좋은 겁니다' }
];
const REPLY_POOL = {
  temple: ['🙏 접수 완료 · 현재 대기열 108명', '📿 목탁 한 번 울리고, 이 소원은 마당의 돌이 기억합니다', '🏮 연등 하나가 더 밝아졌습니다. 오늘 밤 이 자리에 빛이 남습니다', '🌙 스님이 아니라 바람이 읽고 갔습니다', '🙏 “그 일, 생각보다 잘 풀린다” — 바람의 답'],
  church: ['🕯️ 접수 완료 · 촛불이 대신 기다려 드립니다', '🙏 기도는 짧아도 됩니다. 이 한 줄이면 충분합니다', '⛪ 스테인드글라스로 빛이 한 줄 내려앉았습니다', '🕊️ 오늘의 답: 이해를 먼저, 용서는 그다음', '🔔 종이 한 번 울렸습니다. 소식이 가까워지고 있어요'],
  cathedral: ['💜 봉헌초 한 자루가 더 밝아졌습니다', '🌹 장미창이 오늘따라 짙습니다. 좋은 신호입니다', '🕯️ 조용한 마음일수록 오래 탑니다', '⛪ 성당도 다 짓는 데 100년이 걸렸습니다. 서두르지 마세요', '💜 이 소원은 가장 가까운 초에 놓아 두었습니다'],
  tree: ['🌸 꽃잎 하나가 이 소원 위에 내려앉았습니다', '🎗️ 리본이 잘 묶였습니다. 이제 지켜져도 됩니다', '🍃 바람이 읽고, 가지가 기억합니다', '🌳 심은 대로 자랍니다. 오늘 하나만 심어 보세요', '✨ 나뭇가지가 한 번 흔들렸습니다 — 소식이 옵니다']
};
const REPLY_POOL_EN = {
  temple: ['🙏 Received · queue position 108', '📿 One knock, and the stones in the yard remember this wish', '🏮 One more lantern lit — the light stays here tonight', '🌙 It was the wind, not the monk, who read it', '🙏 “It works out better than you think” — the wind'],
  church: ['🕯️ Received · a candle waits on your behalf', '🙏 A short prayer is enough. This one line will do', '⛪ A beam of light settled through the stained glass', '🕊️ Today’s answer: understanding first, forgiving after', '🔔 One bell rang. News is getting closer'],
  cathedral: ['💜 One more offering candle is burning', '🌹 The rose window is deeper today. A good sign', '🕯️ Quiet hearts burn the longest', '⛪ A cathedral took a hundred years too. No hurry', '💜 This wish rests on the nearest candle'],
  tree: ['🌸 A petal landed on this wish', '🎗️ The ribbon is tied well. It can be safe now', '🍃 The wind read it, the branch remembers it', '🌳 Things grow as they are planted. Plant one today', '✨ A branch moved — news is coming']
};
const RITUAL_STORE = 'koong_ks_ritual';
const REACT_COLLECTION = 'wish_reactions';
const MY_REACT_STORE = 'koong_ks_myreact';
const DEVICE_STORE = 'koong_ks_device';

/* ---------- 성지 ---------- */
const SANCTUARIES = {
  temple: { order: 1, key: 'temple', ko: '산사 · 절', en: 'Mountain Temple', shortKo: '산사', shortEn: 'Temple', kicker: 'SANCTUARY 01 · TEMPLE', itemKo: '연등', itemEn: 'Lantern', subKo: '산사의 연등에 내 소원을 걸어 보세요.', subEn: 'Hang your wish on a lantern at the mountain temple.', postKo: '연등에 소원 걸기', postEn: 'Hang on a lantern', emptyKo: '아직 이 절에 걸린 연등이 없습니다. 첫 연등의 주인이 되어 보세요.', emptyEn: 'No lanterns hang here yet. Yours could be the first.' },
  church: { order: 2, key: 'church', ko: '교회', en: 'Church', shortKo: '교회', shortEn: 'Church', kicker: 'SANCTUARY 02 · CHURCH', itemKo: '기도 촛불', itemEn: 'Prayer candle', subKo: '교회의 기도 촛불에 마음을 올려 보세요.', subEn: 'Set your heart on a prayer candle at the church.', postKo: '촛불에 소원 걸기', postEn: 'Light a prayer candle', emptyKo: '아직 이 교회에 켜진 촛불이 없습니다. 첫 촛불을 밝혀 보세요.', emptyEn: 'No candles are lit here yet. Light the first one.' },
  cathedral: { order: 3, key: 'cathedral', ko: '성당', en: 'Cathedral', shortKo: '성당', shortEn: 'Cathedral', kicker: 'SANCTUARY 03 · CATHEDRAL', itemKo: '봉헌초', itemEn: 'Offering candle', subKo: '성당의 봉헌초에 조용한 마음을 두고 가세요.', subEn: 'Leave a quiet thought at an offering candle.', postKo: '봉헌초에 소원 걸기', postEn: 'Offer a candle', emptyKo: '아직 이 성당에 놓인 봉헌초가 없습니다. 첫 촛불을 놓아 보세요.', emptyEn: 'No offering candles here yet. Place the first.' },
  tree: { order: 4, key: 'tree', ko: '소원나무', en: 'Wish Tree', shortKo: '소원나무', shortEn: 'Wish Tree', kicker: 'SANCTUARY 04 · WISH TREE', itemKo: '소원 리본', itemEn: 'Wish ribbon', subKo: '소원나무의 가지에 리본을 묶어 보세요.', subEn: 'Tie a ribbon to a branch of the wish tree.', postKo: '리본에 소원 걸기', postEn: 'Tie a ribbon', emptyKo: '아직 이 나무에 묶인 리본이 없습니다. 첫 리본을 묶어 보세요.', emptyEn: 'No ribbons on this tree yet. Tie the first.' }
};
const ORDER = ['temple', 'church', 'cathedral', 'tree'];
const ITEM_ICON = { temple: '🏮', church: '🕯️', cathedral: '🕯️', tree: '🎗️' };

/* ---------- 아바타 데이터 ---------- */
const SKINS = [
  { ko: '아이보리', en: 'Ivory', base: '#FBEEE2', shade: '#EFD6C3', line: '#D2A98F' },
  { ko: '웜 베이지', en: 'Warm beige', base: '#F3DCC7', shade: '#E3C2A6', line: '#C79C7C' },
  { ko: '허니', en: 'Honey', base: '#E7C39C', shade: '#D2A87C', line: '#AE7F55' },
  { ko: '캐러멜', en: 'Caramel', base: '#C68F63', shade: '#AE774C', line: '#84522F' },
  { ko: '코코아', en: 'Cocoa', base: '#8E5E3F', shade: '#754A2F', line: '#54321D' }
];
const FACES = [
  { ko: '부드러운 미소', en: 'Soft smile' },
  { ko: '활짝 웃음', en: 'Bright laugh' },
  { ko: '윙크', en: 'Wink' },
  { ko: '차분한 눈빛', en: 'Calm gaze' },
  { ko: '동그란 눈', en: 'Wide eyes' }
];
const HAIR_COLORS = [
  { ko: '블랙', en: 'Black', base: '#191416', dark: '#0B0809', light: '#433A3D' },
  { ko: '다크 브라운', en: 'Dark brown', base: '#3B2418', dark: '#24140C', light: '#65412C' },
  { ko: '체스트넛', en: 'Chestnut', base: '#6C4529', dark: '#4A2C18', light: '#97663F' },
  { ko: '허니 블론드', en: 'Honey blonde', base: '#C79A5B', dark: '#A5763C', light: '#E7C48C' },
  { ko: '로즈', en: 'Rose', base: '#B76A80', dark: '#8E4A5E', light: '#DB9CAE' },
  { ko: '애쉬 실버', en: 'Ash silver', base: '#B9B8C4', dark: '#8E8C9C', light: '#E2E0EA' }
];
const HAIRS = [
  { ko: '긴 생머리', en: 'Long straight' },
  { ko: '긴 웨이브', en: 'Long waves' },
  { ko: '단발 보브', en: 'Bob' },
  { ko: '하이 포니테일', en: 'High ponytail' },
  { ko: '올림머리', en: 'Bun' },
  { ko: '숏 픽시', en: 'Pixie' },
  { ko: '트윈 번', en: 'Twin buns' }
];
const TOPS = [
  { ko: '오버핏 후드', en: 'Oversized hoodie', swatch: '#7C7F8C' },
  { ko: '크롭 레더 자켓', en: 'Cropped leather jacket', swatch: '#232329' },
  { ko: '퓨전 한복 저고리', en: 'Fusion hanbok jeogori', swatch: '#EBD9D2' },
  { ko: '젠틀 트렌치 블레이저', en: 'Gentle trench blazer', swatch: '#B9A98F' },
  { ko: '스트릿 그래픽 티', en: 'Street graphic tee', swatch: '#E9E9EE' },
  { ko: '트위드 자켓', en: 'Tweed jacket', swatch: '#E7D2CE' },
  { ko: '니트 베스트', en: 'Knit vest', swatch: '#A7C4B5' },
  { ko: '롱 코트', en: 'Long coat', swatch: '#2E3440' },
  { ko: 'K-바시티 자켓', en: 'K varsity jacket', swatch: '#2B3A55' }
];
const BOTTOMS = [
  { ko: '와이드 카고', en: 'Wide cargo pants', swatch: '#6E7355' },
  { ko: '플리츠 미니스커트', en: 'Pleated mini skirt', swatch: '#3A3A44' },
  { ko: '퓨전 한복 치마', en: 'Fusion hanbok skirt', swatch: '#C86B7A' },
  { ko: '데님 진', en: 'Denim jeans', swatch: '#4A6A8C' },
  { ko: '와이드 슬랙스', en: 'Wide slacks', swatch: '#23252B' },
  { ko: '바이커 쇼츠', en: 'Biker shorts', swatch: '#1B1B20' }
];
const SHOES = [
  { ko: '어글리 스니커즈', en: 'Ugly sneakers', swatch: '#D8D2C4' },
  { ko: '첼시부츠', en: 'Chelsea boots', swatch: '#3A2B22' },
  { ko: '퓨전 꽃신', en: 'Fusion flower shoes', swatch: '#C9556B' },
  { ko: '로퍼', en: 'Loafers', swatch: '#5B3A28' },
  { ko: '롱부츠', en: 'Long boots', swatch: '#1E1B1A' }
];
const HATS = [
  { ko: '볼캡', en: 'Ball cap', swatch: '#2C2F3A' },
  { ko: '비니', en: 'Beanie', swatch: '#5C6B57' },
  { ko: '퓨전 갓', en: 'Fusion gat', swatch: '#141418' },
  { ko: '베레모', en: 'Beret', swatch: '#8E2F3C' },
  { ko: '헤드셋', en: 'Headset', swatch: '#2A2A32' },
  { ko: '없음', en: 'None', swatch: 'transparent' }
];
const GLASSES = [
  { ko: 'K-틴트 선글라스', en: 'K-tint sunglasses', swatch: '#8C6A4A' },
  { ko: '뿔테', en: 'Horn-rim glasses', swatch: '#2A211C' },
  { ko: '무테', en: 'Rimless glasses', swatch: '#C9C9D2' },
  { ko: '캣아이', en: 'Cat-eye glasses', swatch: '#6B3F52' },
  { ko: '없음', en: 'None', swatch: 'transparent' }
];
const BAGS = [
  { ko: '호보 크로스백', en: 'Hobo crossbody', swatch: '#7A5A3C' },
  { ko: '미니 토트백', en: 'Mini tote', swatch: '#B79A78' },
  { ko: '노리개', en: 'Norigae', swatch: '#B8445A' },
  { ko: '음표 핀 · 마이크', en: 'Note pin & mic', swatch: '#E2FF00' },
  { ko: '소원 팔찌', en: 'Wish bracelet', swatch: '#D8B45A' },
  { ko: '없음', en: 'None', swatch: 'transparent' }
];
const DEFAULTS = { species: 0, skin: 1, face: 0, hair: 0, hairColor: 0, top: 0, bottom: 3, shoes: 0, hat: 5, glasses: 4, bag: 5, pattern: 0 };

/* ---------- 동물 캐릭터 ---------- */
const SPECIES = [
  { ko: '사람', en: 'Human', icon: '🧑', pattern: 0, thumb: '86 76 148 148' },
  { ko: '치즈냥이', en: 'Cheese cat', icon: '🐱', pattern: 1, thumb: '96 78 128 128', eye: '#6E8B4A' },
  { ko: '백구', en: 'White puppy', icon: '🐶', pattern: 0, thumb: '94 82 132 132', eye: '#4A3226' },
  { ko: '아기호랑이', en: 'Baby tiger', icon: '🐯', pattern: 1, thumb: '96 76 128 128', eye: '#C08A2E' },
  { ko: '달토끼', en: 'Moon rabbit', icon: '🐰', pattern: 0, thumb: '96 62 128 138', eye: '#B4556E' },
  { ko: '아기여우', en: 'Baby fox', icon: '🦊', pattern: 0, thumb: '92 78 136 136', eye: '#B8742C' }
];
const FURS = [
  { ko: '크림', en: 'Cream', base: '#FBF1E1', shade: '#EBDCC3', line: '#C0A582', light: '#FFFCF5' },
  { ko: '버터', en: 'Butter', base: '#F8E3BA', shade: '#E9CE9C', line: '#B99A6C', light: '#FFF7E3' },
  { ko: '치즈', en: 'Cheese', base: '#F1C778', shade: '#DEAC55', line: '#A87B38', light: '#FFE8B4' },
  { ko: '캐러멜', en: 'Caramel', base: '#D5995E', shade: '#BE8048', line: '#8B5930', light: '#EFC08F' },
  { ko: '코코아', en: 'Cocoa', base: '#8C5B3C', shade: '#73462C', line: '#4F2E1A', light: '#AC7554' }
];
const PATTERNS = [
  { ko: '민무늬', en: 'Plain' },
  { ko: '줄무늬', en: 'Stripes' },
  { ko: '반점', en: 'Spots' }
];

/* ---------- 아바타 SVG 엔진 ---------- */
const TORSO = 'M112 210 C120 199 138 193 160 193 C182 193 200 199 208 210 L200 302 C184 312 136 312 120 302 Z';
const SLEEVE = {
  short: 'M126 212 C118 238 113 258 111 272',
  mid: 'M126 212 C117 244 110 276 108 302',
  long: 'M126 212 C114 246 108 284 106 318 C105 336 105 346 106 352'
};
let UID = 0;
const mirror = (inner) => `<g transform="translate(320,0) scale(-1,1)">${inner}</g>`;
function sleevePath(kind, color, w) {
  const d = SLEEVE[kind] || SLEEVE.long;
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>` +
    mirror(`<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`);
}

function hairBack(i, c) {
  const b = c.base;
  if (i === 0) return `<path d="M120 132 C120 92 138 74 160 74 C182 74 200 92 200 132 L204 310 C196 320 184 322 178 314 L176 160 L144 160 L142 314 C136 322 124 320 116 310 Z" fill="${b}"/>`;
  if (i === 1) return `<path d="M118 134 C116 92 136 72 160 72 C184 72 204 92 202 134 L213 248 C220 272 205 292 214 312 C203 324 189 316 185 300 L179 170 L141 170 L135 300 C131 316 117 324 106 312 C115 292 100 272 107 248 Z" fill="${b}"/>`;
  if (i === 2) return `<path d="M120 130 C120 88 138 72 160 72 C182 72 200 88 200 130 L200 196 C200 205 191 209 183 204 L177 150 L143 150 L137 204 C129 209 120 205 120 196 Z" fill="${b}"/>`;
  if (i === 3) return `<path d="M124 134 C122 94 138 76 160 76 C182 76 198 94 196 134 L192 170 L128 170 Z" fill="${b}"/><path d="M184 96 C210 106 224 142 219 180 C216 208 207 238 195 258 C202 226 200 196 192 172 C186 152 179 120 184 96 Z" fill="${b}"/><path d="M191 112 C206 134 211 162 205 192" stroke="${c.light}" stroke-width="2.2" opacity=".45" fill="none" stroke-linecap="round"/>`;
  if (i === 4) return `<circle cx="160" cy="74" r="22" fill="${b}"/><path d="M126 136 C124 96 140 78 160 78 C180 78 196 96 194 136 L190 170 L130 170 Z" fill="${b}"/><path d="M146 60 C152 54 168 54 174 60" stroke="${c.light}" stroke-width="2" opacity=".4" fill="none" stroke-linecap="round"/>`;
  if (i === 5) return `<path d="M126 138 C122 98 138 78 162 78 C184 78 198 96 197 130 L190 152 L132 152 Z" fill="${b}"/>`;
  return `<circle cx="124" cy="88" r="15" fill="${b}"/><circle cx="196" cy="88" r="15" fill="${b}"/><path d="M126 136 C124 96 140 78 160 78 C180 78 196 96 194 136 L190 170 L130 170 Z" fill="${b}"/><path d="M118 84 C120 78 128 76 132 80" stroke="${c.light}" stroke-width="1.8" opacity=".4" fill="none"/>`;
}
function hairCap(b) {
  return `<path d="M123 144 C123 100 140 82 160 82 C180 82 197 100 197 144 L187 144 C187 118 176 106 160 106 C144 106 133 118 133 144 Z" fill="${b}"/>`;
}
function hairFront(i, c) {
  const b = c.base, l = c.light;
  const cap = hairCap(b);
  if (i === 0) return cap +
    `<path d="M160 107 C153 118 149 132 149 146" stroke="${l}" stroke-width="1.8" opacity=".45" fill="none"/>` +
    `<path d="M142 110 C136 122 134 134 134 148" stroke="${b}" stroke-width="7" fill="none" stroke-linecap="round"/>` +
    `<path d="M178 110 C184 122 186 134 186 148" stroke="${b}" stroke-width="7" fill="none" stroke-linecap="round"/>` +
    `<path d="M136 98 C146 88 166 86 178 94" stroke="${l}" stroke-width="2.4" opacity=".5" fill="none" stroke-linecap="round"/>`;
  if (i === 1) return cap +
    `<path d="M132 146 C134 118 148 104 168 104 C182 105 192 114 195 128 C186 114 172 108 158 112 C146 116 138 128 134 146 Z" fill="${b}"/>` +
    `<path d="M186 116 C196 132 198 152 194 172" stroke="${b}" stroke-width="7" fill="none" stroke-linecap="round"/>` +
    `<path d="M138 110 C148 98 162 92 176 94" stroke="${l}" stroke-width="2.4" opacity=".5" fill="none" stroke-linecap="round"/>`;
  if (i === 2) return cap +
    `<path d="M132 142 C132 116 144 102 160 102 C176 102 188 116 188 142 C182 124 172 116 160 116 C148 116 138 124 132 142 Z" fill="${b}"/>` +
    `<path d="M139 106 C149 98 170 98 180 108" stroke="${l}" stroke-width="2.2" opacity=".45" fill="none" stroke-linecap="round"/>`;
  if (i === 3) return cap +
    `<path d="M132 144 C134 114 150 102 170 104 C182 106 190 114 193 126 C184 112 168 108 156 114 C144 120 136 132 132 144 Z" fill="${b}"/>` +
    `<path d="M140 104 C152 94 168 92 180 98" stroke="${l}" stroke-width="2.2" opacity=".5" fill="none" stroke-linecap="round"/>`;
  if (i === 4) return cap +
    `<path d="M160 106 C151 116 146 130 146 146" stroke="${b}" stroke-width="5" fill="none" stroke-linecap="round"/>` +
    `<path d="M160 106 C169 116 174 130 174 146" stroke="${b}" stroke-width="5" fill="none" stroke-linecap="round"/>` +
    `<path d="M137 100 C147 90 168 88 178 96" stroke="${l}" stroke-width="2.2" opacity=".45" fill="none" stroke-linecap="round"/>`;
  if (i === 5) return cap +
    `<path d="M132 122 C140 102 158 94 176 100 C188 104 194 114 195 124 C184 112 168 108 154 112 C144 116 137 118 132 122 Z" fill="${b}"/>` +
    `<path d="M142 100 C154 92 170 92 180 98" stroke="${l}" stroke-width="2" opacity=".45" fill="none" stroke-linecap="round"/>`;
  return cap +
    `<path d="M133 140 C133 116 145 104 160 104 C175 104 187 116 187 140 C181 124 171 118 160 118 C149 118 139 124 133 140 Z" fill="${b}"/>` +
    `<path d="M140 108 C150 100 170 100 180 108" stroke="${l}" stroke-width="2.2" opacity=".45" fill="none" stroke-linecap="round"/>`;
}

function faceSVG(i, sk) {
  const eyeLine = '#2B1D19';
  const iris = '#3A2620';
  const openEye = (cx, cy) => `
    <path d="M${cx - 6} ${cy} Q${cx} ${cy - 5.4} ${cx + 6} ${cy}" stroke="${eyeLine}" stroke-width="2.3" fill="none" stroke-linecap="round"/>
    <ellipse cx="${cx}" cy="${cy + .4}" rx="2.5" ry="2.8" fill="${iris}"/>
    <circle cx="${cx + .8}" cy="${cy - .7}" r=".8" fill="#fff" opacity=".92"/>
    <path d="M${cx - 5.4} ${cy + 2.4} Q${cx} ${cy + 4} ${cx + 5.2} ${cy + 2.2}" stroke="${sk.line}" stroke-width="1" opacity=".4" fill="none"/>`;
  const closedEye = (cx, cy) => `<path d="M${cx - 6} ${cy + 1} Q${cx} ${cy - 5} ${cx + 6} ${cy + 1}" stroke="${eyeLine}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  let eyes = '', mouth = `<path d="M154 161 Q160 165 166 161" stroke="#B9686B" stroke-width="2.2" fill="none" stroke-linecap="round"/>`, extra = '';
  if (i === 0) {
    eyes = openEye(146, 142) + openEye(174, 142);
  } else if (i === 1) {
    eyes = closedEye(146, 142) + closedEye(174, 142);
    mouth = `<path d="M152 159 Q160 169 168 159 Q160 164 152 159 Z" fill="#C07274"/><path d="M155 164 Q160 166 165 164" stroke="#fff" stroke-width="1" opacity=".35" fill="none"/>`;
    extra = `<ellipse cx="140" cy="154" rx="7" ry="4" fill="#E88C82" opacity=".26"/><ellipse cx="180" cy="154" rx="7" ry="4" fill="#E88C82" opacity=".26"/>`;
  } else if (i === 2) {
    eyes = openEye(146, 142) + closedEye(174, 143);
    mouth = `<path d="M154 160 Q161 166 167 160" stroke="#B9686B" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M167 160 Q169 159 170 160" stroke="#B9686B" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  } else if (i === 3) {
    eyes = openEye(146, 143) + openEye(174, 143);
    mouth = `<path d="M155 162 H165" stroke="#B9686B" stroke-width="2.1" stroke-linecap="round"/>`;
    extra = `<path d="M136 133 L152 131 M168 131 L184 133" stroke="${sk.line}" stroke-width="1.6" opacity=".5" stroke-linecap="round"/>`;
  } else {
    eyes = `<g><ellipse cx="146" cy="142" rx="4.6" ry="4.2" fill="#fff"/><ellipse cx="146" cy="142.4" rx="2.9" ry="3.2" fill="${iris}"/><circle cx="147" cy="141.2" r="1" fill="#fff"/></g><g><ellipse cx="174" cy="142" rx="4.6" ry="4.2" fill="#fff"/><ellipse cx="174" cy="142.4" rx="2.9" ry="3.2" fill="${iris}"/><circle cx="175" cy="141.2" r="1" fill="#fff"/></g>` +
      `<path d="M139 138 Q146 134 153 138" stroke="${eyeLine}" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M167 138 Q174 134 181 138" stroke="${eyeLine}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    mouth = `<ellipse cx="160" cy="162" rx="3" ry="3.6" fill="#B3605F"/>`;
  }
  const brow = (cx) => `<path d="M${cx - 8} 132 Q${cx} 128.4 ${cx + 8} 132" stroke="${sk.line}" stroke-width="2" opacity=".45" fill="none" stroke-linecap="round"/>`;
  return `<g>
      <ellipse cx="146" cy="138" rx="8.4" ry="4.6" fill="#C98A8A" opacity=".12"/>
      <ellipse cx="174" cy="138" rx="8.4" ry="4.6" fill="#C98A8A" opacity=".12"/>
      ${brow(146)}${brow(174)}
      ${eyes}
      <path d="M160 148.4 Q162.4 152.6 159.4 153.4" stroke="${sk.line}" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".55"/>
      ${mouth}
      ${extra}
      <ellipse cx="137" cy="156" rx="6.6" ry="3.6" fill="#E88C82" opacity=".18"/>
      <ellipse cx="183" cy="156" rx="6.6" ry="3.6" fill="#E88C82" opacity=".18"/>
    </g>`;
}

function animalEars(sp, f) {
  const pink = '#EFA9AE';
  const one = {
    1: `<path d="M125 129 L128 93 C129 88 133 87 136 91 L155 113 Z" fill="${f.base}"/><path d="M133 121 L136 101 L148 113 Z" fill="${pink}" opacity=".9"/>`,
    2: `<path d="M129 113 C117 110 106 122 105 142 C104 162 111 178 121 177 C130 176 131 160 130 146 C129 130 131 119 129 113 Z" fill="${f.shade}"/><path d="M123 122 C116 130 113 146 115 164" fill="none" stroke="${f.light}" stroke-width="4" opacity=".55" stroke-linecap="round"/>`,
    3: `<path d="M121 126 C118 108 125 95 136 95 C147 95 152 108 149 123 Z" fill="${f.base}"/><path d="M127 120 C125 108 130 100 137 100 C144 100 147 108 145 118 Z" fill="${f.line}" opacity=".3"/>`,
    4: `<path d="M139 126 C129 104 129 78 138 70 C147 63 156 82 155 106 L154 126 Z" fill="${f.base}"/><path d="M143 119 C136 101 136 83 141 76 C146 72 149 88 149 106 L149 119 Z" fill="${pink}" opacity=".9"/>`,
    5: `<path d="M123 129 L120 82 C120 76 124 74 128 78 L156 111 Z" fill="${f.base}"/><path d="M130 121 L129 93 L148 111 Z" fill="${f.light}"/>`
  }[sp];
  if (!one) return '';
  return `<g>${one}</g>` + mirror(one);
}

function animalTail(sp, f, pattern) {
  if (sp === 1) {
    return `<g>
      <path d="M196 322 C232 316 248 290 240 260 C236 244 222 241 218 252 C214 266 226 284 200 306" fill="none" stroke="${f.base}" stroke-width="17" stroke-linecap="round"/>
      <path d="M240 260 C237 248 228 243 222 250" fill="none" stroke="${f.shade}" stroke-width="17" stroke-linecap="round" opacity=".7"/>
      ${pattern === 1 ? `<g stroke="${f.line}" stroke-width="4" stroke-linecap="round" opacity=".5"><path d="M237 275 L227 279"/><path d="M241 293 L229 297"/><path d="M240 310 L230 314"/></g>` : ''}
      ${pattern === 2 ? `<g fill="${f.line}" opacity=".45"><ellipse cx="236" cy="281" rx="3.4" ry="2.6"/><ellipse cx="240" cy="300" rx="3.2" ry="2.4"/></g>` : ''}
    </g>`;
  }
  if (sp === 2) {
    return `<g>
      <path d="M196 318 C222 312 236 292 230 274" fill="none" stroke="${f.base}" stroke-width="16" stroke-linecap="round"/>
      <circle cx="230" cy="273" r="9" fill="${f.light}"/>
    </g>`;
  }
  if (sp === 3) {
    return `<g>
      <path d="M198 320 C230 314 246 290 238 262 C234 246 220 244 217 256 C214 270 226 288 200 308" fill="none" stroke="${f.base}" stroke-width="14" stroke-linecap="round"/>
      <g stroke="${f.line}" stroke-width="5" stroke-linecap="round" opacity=".8"><path d="M236 277 L226 281"/><path d="M241 295 L229 298"/><path d="M238 275 C236 265 229 258 223 258"/></g>
    </g>`;
  }
  if (sp === 4) {
    return `<g><circle cx="203" cy="330" r="16" fill="${f.light}"/><circle cx="203" cy="330" r="16" fill="none" stroke="${f.shade}" stroke-width="2" opacity=".7"/><circle cx="198" cy="325" r="5" fill="#fff" opacity=".5"/></g>`;
  }
  if (sp === 5) {
    return `<g>
      <path d="M194 324 C230 318 252 292 244 260 C240 245 226 242 222 253 C216 269 226 286 200 306" fill="none" stroke="${f.base}" stroke-width="21" stroke-linecap="round"/>
      <path d="M244 260 C241 247 231 243 224 250" fill="none" stroke="${f.light}" stroke-width="21" stroke-linecap="round"/>
    </g>`;
  }
  return '';
}

function animalHead(sp, f, pattern, face, u) {
  const eye = SPECIES[sp].eye || '#4A3226';
  const ink = '#3A2723';
  const pink = '#F0A6A6';
  const open = (cx) => `<g>
      <ellipse cx="${cx}" cy="143" rx="6.3" ry="7" fill="${eye}"/>
      <ellipse cx="${cx}" cy="144.6" rx="2.9" ry="3.6" fill="#20120E"/>
      <circle cx="${cx + 2.1}" cy="140.2" r="2.2" fill="#fff" opacity=".92"/>
      <circle cx="${cx - 2.3}" cy="146.4" r="1.1" fill="#fff" opacity=".45"/>
    </g>`;
  const shut = (cx) => `<path d="M${cx - 7.4} 145.5 Q${cx} 136.5 ${cx + 7.4} 145.5" stroke="${ink}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`;
  const half = (cx) => open(cx) + `<path d="M${cx - 7} 138.4 Q${cx} 136.2 ${cx + 7} 138.4" stroke="${f.line}" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".75"/>`;
  let eyes = open(144) + open(176);
  let mouth = `<path d="M153.5 176 Q160 181 166.5 176" stroke="${ink}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  let extra = '';
  if (face === 1) {
    eyes = shut(144) + shut(176);
    mouth = `<path d="M152 174 Q160 183.5 168 174 Q160 178.5 152 174 Z" fill="#C0646C"/><path d="M155.5 179 Q160 181.5 164.5 179" stroke="#fff" stroke-width="1.1" opacity=".35" fill="none"/>`;
    extra = `<ellipse cx="128" cy="169" rx="7" ry="4" fill="${pink}" opacity=".32"/><ellipse cx="192" cy="169" rx="7" ry="4" fill="${pink}" opacity=".32"/>`;
  } else if (face === 2) {
    eyes = open(144) + shut(176);
  } else if (face === 3) {
    eyes = half(144) + half(176);
    mouth = `<path d="M155 177 H165" stroke="${ink}" stroke-width="2.1" stroke-linecap="round"/>`;
  } else if (face === 4) {
    eyes = `<g><ellipse cx="144" cy="143" rx="7.6" ry="8.2" fill="${eye}"/><ellipse cx="144" cy="144" rx="3.2" ry="4" fill="#20120E"/><circle cx="146.2" cy="139.6" r="2.4" fill="#fff"/><circle cx="142" cy="146.6" r="1.2" fill="#fff" opacity=".45"/></g>` +
      `<g><ellipse cx="176" cy="143" rx="7.6" ry="8.2" fill="${eye}"/><ellipse cx="176" cy="144" rx="3.2" ry="4" fill="#20120E"/><circle cx="178.2" cy="139.6" r="2.4" fill="#fff"/><circle cx="174" cy="146.6" r="1.2" fill="#fff" opacity=".45"/></g>`;
    mouth = `<ellipse cx="160" cy="177" rx="3.2" ry="3.6" fill="#B3565E"/>`;
  }
  const stripes = pattern === 1 ? `<g stroke="${f.line}" stroke-width="4.2" stroke-linecap="round" opacity=".72">
      <path d="M150 117 L152 130"/><path d="M160 113 L160 128"/><path d="M170 117 L168 130"/>
      <path d="M118 143 L133 145"/><path d="M119 153 L134 153"/>
      <path d="M202 143 L187 145"/><path d="M201 153 L186 153"/>
    </g>` : '';
  const spots = pattern === 2 ? `<g fill="${f.line}" opacity=".5">
      <ellipse cx="137" cy="126" rx="5" ry="4"/><ellipse cx="183" cy="126" rx="5" ry="4"/>
      <ellipse cx="160" cy="119" rx="4" ry="3.2"/><ellipse cx="124" cy="155" rx="4.2" ry="3.2"/><ellipse cx="196" cy="155" rx="4.2" ry="3.2"/>
    </g>` : '';
  const whisk = `<g stroke="${f.line}" stroke-width="1.5" stroke-linecap="round" opacity=".5"><path d="M141 165 L121 161"/><path d="M141 170 L120 170"/><path d="M142 175 L123 180"/></g>` +
    mirror(`<g stroke="${f.line}" stroke-width="1.5" stroke-linecap="round" opacity=".5"><path d="M141 165 L121 161"/><path d="M141 170 L120 170"/><path d="M142 175 L123 180"/></g>`);
  const ruff = sp === 5 ? `<g fill="${f.light}">
      <path d="M126 153 C119 154 113 159 111 167 C118 165 123 161 128 158 Z"/>
      <path d="M194 153 C201 154 207 159 209 167 C202 165 197 161 192 158 Z"/>
    </g>` : '';
  return `<g>
    <ellipse cx="160" cy="150" rx="42" ry="40" fill="${f.base}"/>
    <ellipse cx="160" cy="150" rx="42" ry="40" fill="url(#${u}skin)" opacity=".85"/>
    ${sp === 4 ? '' : animalEars(sp, f)}
    ${ruff}
    ${stripes}${spots}
    <ellipse cx="160" cy="169" rx="20" ry="13.5" fill="${f.light}"/>
    ${whisk}
    ${eyes}
    <path d="M160 158.4 L154.6 162.8 C156.7 166.6 163.3 166.6 165.4 162.8 Z" fill="#5A3F38"/>
    <ellipse cx="157.8" cy="160.6" rx="1.6" ry="1" fill="#fff" opacity=".35"/>
    <path d="M160 166.4 V169.6" stroke="${f.line}" stroke-width="2" stroke-linecap="round" opacity=".7"/>
    ${mouth}
    <ellipse cx="127" cy="168" rx="7" ry="4" fill="${pink}" opacity=".22"/>
    <ellipse cx="193" cy="168" rx="7" ry="4" fill="${pink}" opacity=".22"/>
    ${extra}
  </g>`;
}

function topSVG(i, sk) {
  if (i === 0) {
    const c = '#7C7F8C', d = '#666A76', l = '#93969F';
    return `
      <path d="M136 196 C140 174 180 174 184 196 C176 208 144 208 136 196 Z" fill="${d}"/>
      ${sleevePath('long', c, 23)}
      <path d="M104 214 C110 197 134 188 160 188 C186 188 210 197 216 214 L212 314 C192 326 128 326 108 314 Z" fill="${c}"/>
      <path d="M108 314 C128 326 192 326 212 314 L212 322 C192 334 128 334 108 322 Z" fill="${d}"/>
      <path d="M136 190 C142 181 178 181 184 190 L178 202 C170 196 150 196 142 202 Z" fill="${l}" opacity=".55"/>
      <path d="M150 206 V236 M170 206 V236" stroke="#EDEDF2" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="150" cy="237" r="2.4" fill="#D9D9E0"/><circle cx="170" cy="237" r="2.4" fill="#D9D9E0"/>
      <path d="M138 272 H182 V298 H138 Z" fill="${d}" opacity=".85"/>
      <path d="M138 272 H182" stroke="#8C8F99" stroke-width="1.6"/>
      <path d="M120 300 C132 308 188 308 200 300" stroke="${d}" stroke-width="6" fill="none" opacity=".7"/>
      <path d="M114 250 C118 274 118 294 118 308" stroke="#000" stroke-width="3" opacity=".12" fill="none"/>`;
  }
  if (i === 1) {
    const c = '#232329', d = '#17171C', l = '#4A4A55';
    return `
      ${sleevePath('long', c, 19)}
      <path d="M112 210 C120 198 138 192 160 192 C182 192 200 198 208 210 L206 284 C186 292 134 292 114 284 Z" fill="${c}"/>
      <path d="M160 194 V286" stroke="${d}" stroke-width="4"/>
      <path d="M160 196 V284" stroke="#B9B9C4" stroke-width="1.4" stroke-dasharray="2 3"/>
      <path d="M142 198 L160 216 L136 222 L126 206 Z" fill="${l}"/>
      <path d="M178 198 L160 216 L184 222 L194 206 Z" fill="${l}"/>
      <path d="M112 280 C132 288 188 288 208 280 L208 286 C188 294 132 294 112 286 Z" fill="${d}"/>
      <circle cx="160" cy="232" r="3" fill="#C9C9D4"/><path d="M160 235 V244" stroke="#C9C9D4" stroke-width="1.6"/>
      <path d="M124 214 C128 236 128 260 126 280" stroke="#000" stroke-width="2" opacity=".18" fill="none"/>`;
  }
  if (i === 2) {
    const c = '#EBD9D2', d = '#DCC4BC', l = '#FFF8F2', tie = '#B8445A';
    return `
      ${sleevePath('long', c, 27)}
      <path d="M110 212 C118 198 138 192 160 192 C182 192 202 198 210 212 L206 282 C186 292 134 292 114 282 Z" fill="${c}"/>
      <path d="M132 194 L160 232 L188 194 C180 189 170 186 160 186 C150 186 140 189 132 194 Z" fill="${l}"/>
      <path d="M138 196 L160 226 L182 196" stroke="${d}" stroke-width="6" fill="none"/>
      <path d="M160 228 V288" stroke="${tie}" stroke-width="9" stroke-linecap="round"/>
      <path d="M160 236 C146 244 140 256 142 268 C150 262 158 254 160 246 Z" fill="${tie}"/>
      <path d="M160 246 C172 254 176 264 174 274 C168 268 162 260 160 252 Z" fill="${tie}" opacity=".85"/>
      <path d="M112 278 C132 288 188 288 208 278 L208 288 C188 298 132 298 112 288 Z" fill="${d}"/>
      <path d="M120 216 C126 240 126 262 124 282" stroke="#B99A92" stroke-width="2" opacity=".4" fill="none"/>`;
  }
  if (i === 3) {
    const c = '#B9A98F', d = '#9C8A70', l = '#CFC0A6';
    return `
      ${sleevePath('long', c, 19)}
      <path d="M108 212 C118 197 138 191 160 191 C182 191 202 197 212 212 L208 352 C186 362 134 362 112 352 Z" fill="${c}"/>
      <path d="M136 194 L160 234 L184 194 L196 208 L160 268 L124 208 Z" fill="${d}"/>
      <path d="M160 236 V356" stroke="${d}" stroke-width="2"/>
      <path d="M124 292 H196" stroke="${d}" stroke-width="9"/>
      <rect x="152" y="287" width="16" height="11" rx="2" fill="#8B7658"/><rect x="155" y="289" width="10" height="7" rx="1" fill="#D8C9AE"/>
      <circle cx="150" cy="240" r="2.6" fill="#E9DFCB"/><circle cx="150" cy="262" r="2.6" fill="#E9DFCB"/>
      <path d="M126 316 H150" stroke="${d}" stroke-width="2.4"/><path d="M170 316 H194" stroke="${d}" stroke-width="2.4"/>
      <path d="M116 214 C120 240 120 290 118 344" stroke="#6E5E46" stroke-width="3" opacity=".18" fill="none"/>`;
  }
  if (i === 4) {
    const c = '#E9E9EE', d = '#D2D2DA', ink = '#22222A';
    return `
      ${sleevePath('short', c, 22)}
      <path d="M106 212 C114 197 136 190 160 190 C184 190 206 197 214 212 L208 308 C188 318 132 318 112 308 Z" fill="${c}"/>
      <path d="M140 192 C146 202 174 202 180 192 L174 188 C168 196 152 196 146 188 Z" fill="${d}"/>
      <g opacity=".92">
        <circle cx="160" cy="250" r="20" fill="none" stroke="${ink}" stroke-width="3"/>
        <path d="M160 234 L166 246 L179 248 L169 256 L172 269 L160 262 L148 269 L151 256 L141 248 L154 246 Z" fill="${ink}"/>
        <path d="M126 274 H194" stroke="${ink}" stroke-width="2" opacity=".7"/>
      </g>
      <path d="M114 300 C132 308 188 308 206 300" stroke="${d}" stroke-width="5" fill="none"/>
      <path d="M116 214 C120 244 120 282 118 304" stroke="#B7B7C0" stroke-width="3" opacity=".35" fill="none"/>`;
  }
  if (i === 5) {
    const c = '#E7D2CE', d = '#D3B9B6', l = '#F6E7E3';
    return `
      ${sleevePath('long', c, 19)}
      <path d="M112 212 C120 199 138 193 160 193 C182 193 200 199 208 212 L206 292 C186 300 134 300 114 292 Z" fill="${c}"/>
      <g fill="${l}" opacity=".55">
        <circle cx="128" cy="224" r="1.5"/><circle cx="142" cy="216" r="1.3"/><circle cx="156" cy="226" r="1.5"/><circle cx="170" cy="218" r="1.3"/><circle cx="184" cy="228" r="1.5"/><circle cx="192" cy="242" r="1.3"/>
        <circle cx="124" cy="248" r="1.3"/><circle cx="138" cy="256" r="1.5"/><circle cx="152" cy="246" r="1.3"/><circle cx="166" cy="258" r="1.5"/><circle cx="180" cy="248" r="1.3"/><circle cx="194" cy="262" r="1.5"/>
        <circle cx="130" cy="278" r="1.4"/><circle cx="146" cy="270" r="1.2"/><circle cx="162" cy="280" r="1.4"/><circle cx="178" cy="272" r="1.2"/><circle cx="192" cy="282" r="1.4"/>
      </g>
      <path d="M160 196 V296" stroke="${d}" stroke-width="3"/>
      <g fill="#C9A24A"><circle cx="148" cy="232" r="3"/><circle cx="148" cy="252" r="3"/><circle cx="148" cy="272" r="3"/></g>
      <path d="M114 288 C134 296 186 296 206 288" stroke="${d}" stroke-width="4" stroke-dasharray="3 4"/>
      <path d="M132 194 C140 202 180 202 188 194" stroke="${l}" stroke-width="4" fill="none" opacity=".8"/>`;
  }
  if (i === 6) {
    const c = '#A7C4B5', d = '#8FAE9E', l = '#C2DACD';
    return `
      <path d="M112 212 C120 199 138 193 160 193 C182 193 200 199 208 212 L206 298 C186 308 134 308 114 298 Z" fill="${c}"/>
      <path d="M138 198 L160 244 L182 198 C176 193 168 191 160 191 C152 191 144 193 138 198 Z" fill="${d}"/>
      <path d="M138 200 L160 240 L182 200" stroke="${l}" stroke-width="5" fill="none" opacity=".8"/>
      <g stroke="${d}" stroke-width="1.4" opacity=".7">
        <path d="M126 222 V292"/><path d="M136 222 V292"/><path d="M146 222 V292"/><path d="M156 222 V292"/><path d="M166 222 V292"/><path d="M176 222 V292"/><path d="M186 222 V292"/><path d="M196 222 V292"/>
      </g>
      <path d="M116 292 H204" stroke="${d}" stroke-width="7"/>
      <path d="M118 292 V300 M132 292 V300 M146 292 V300 M160 292 V300 M174 292 V300 M188 292 V300 M202 292 V300" stroke="${l}" stroke-width="2" opacity=".7"/>
      <path d="M120 300 H200" stroke="${d}" stroke-width="4" opacity=".5"/>`;
  }
  if (i === 7) {
    const c = '#2E3440', d = '#232833', l = '#4A5262', inner = '#D8D8DE';
    return `
      ${sleevePath('long', c, 20)}
      <path d="M108 212 C118 197 138 191 160 191 C182 191 202 197 212 212 L210 384 C186 396 134 396 110 384 Z" fill="${c}"/>
      <path d="M150 200 H170 L174 390 H146 Z" fill="${inner}" opacity=".85"/>
      <path d="M134 196 L160 240 L186 196 L200 212 L160 286 L120 212 Z" fill="${l}"/>
      <path d="M160 282 V388" stroke="${d}" stroke-width="3"/>
      <path d="M120 290 H200" stroke="${d}" stroke-width="10"/>
      <rect x="150" y="284" width="20" height="13" rx="2" fill="#161A22"/>
      <circle cx="146" cy="240" r="2.6" fill="#0E1116"/><circle cx="146" cy="262" r="2.6" fill="#0E1116"/>
      <path d="M116 216 C120 260 120 330 118 380" stroke="#000" stroke-width="3" opacity=".2" fill="none"/>`;
  }
  const c = '#2B3A55', cream = '#EFE6D2', d = '#1F2B41';
  return `
    <g><path d="${SLEEVE.long}" fill="none" stroke="${cream}" stroke-width="20" stroke-linecap="round"/></g>
    ${mirror(`<path d="${SLEEVE.long}" fill="none" stroke="${cream}" stroke-width="20" stroke-linecap="round"/>`)}
    <path d="M110 212 C118 198 138 192 160 192 C182 192 202 198 210 212 L206 296 C186 306 134 306 114 296 Z" fill="${c}"/>
    <path d="M136 194 C142 186 178 186 184 194 L178 204 C170 197 150 197 142 204 Z" fill="${cream}"/>
    <path d="M160 196 V300" stroke="${d}" stroke-width="3"/>
    <g fill="#C9CED8"><circle cx="160" cy="220" r="2.2"/><circle cx="160" cy="242" r="2.2"/><circle cx="160" cy="264" r="2.2"/><circle cx="160" cy="286" r="2.2"/></g>
    <g transform="translate(136,238)"><path d="M0 18 V0 L10 6 L0 12" fill="${cream}" stroke="${cream}" stroke-width="3" stroke-linejoin="round"/></g>
    <path d="M114 292 H206" stroke="${cream}" stroke-width="9"/>
    <path d="M118 292 V302 M130 292 V302 M142 292 V302 M154 292 V302 M166 292 V302 M178 292 V302 M190 292 V302 M202 292 V302" stroke="${d}" stroke-width="2" opacity=".7"/>
    <path d="M118 216 C122 244 122 276 120 292" stroke="#000" stroke-width="3" opacity=".16" fill="none"/>`;
}

function bottomSVG(i, sk) {
  if (i === 0) {
    return `
      <path d="M120 294 H200 L214 500 L106 500 Z" fill="#6E7355"/><path d="M158 346 L156 500 M162 346 L164 500" stroke="#000" stroke-width="2.4" opacity=".16" fill="none"/>
      <path d="M160 296 V352" stroke="#5A5F45" stroke-width="2.4"/>
      <path d="M124 296 H196" stroke="#7C8163" stroke-width="7"/>
      <g fill="#61664B"><rect x="114" y="352" width="26" height="30" rx="3"/><rect x="180" y="352" width="26" height="30" rx="3"/></g>
      <g stroke="#4C5138" stroke-width="2"><path d="M114 364 H140"/><path d="M180 364 H206"/></g>
      <path d="M108 492 H142 M178 492 H212" stroke="#565B41" stroke-width="5"/>
      <path d="M132 300 C130 360 126 430 122 494" stroke="#000" stroke-width="3" opacity=".14" fill="none"/>`;
  }
  if (i === 1) {
    return `
      <path d="M124 294 H196 L214 356 C196 366 124 366 106 356 Z" fill="#3A3A44"/>
      <g stroke="#2A2A32" stroke-width="2.4">
        <path d="M136 296 L122 358"/><path d="M148 296 L140 362"/><path d="M160 296 L160 364"/><path d="M172 296 L180 362"/><path d="M184 296 L198 358"/>
      </g>
      <path d="M124 294 H196" stroke="#4C4C58" stroke-width="8"/>
      <path d="M108 352 C126 362 194 362 212 352" stroke="#2A2A32" stroke-width="4" fill="none"/>
      <g fill="none" stroke="${sk.base}" stroke-width="20" stroke-linecap="round"><path d="M146 348 V420"/><path d="M174 348 V420"/></g>`;
  }
  if (i === 2) {
    return `
      <path d="M124 296 H196 L232 508 C198 522 122 522 88 508 Z" fill="#C86B7A"/>
      <path d="M124 296 H196 L200 318 H120 Z" fill="#A9505F"/>
      <path d="M196 300 C210 360 222 440 230 506" stroke="#B45A69" stroke-width="3" fill="none" opacity=".8"/>
      <g opacity=".5" fill="none" stroke="#E8AEB8" stroke-width="2">
        <path d="M112 470 Q160 486 208 470"/><path d="M102 492 Q160 510 218 492"/>
      </g>
      <g fill="#E8AEB8" opacity=".55"><circle cx="140" cy="430" r="3"/><circle cx="180" cy="446" r="3"/><circle cx="126" cy="472" r="2.6"/><circle cx="196" cy="404" r="2.6"/></g>
      <path d="M126 302 C120 360 106 450 96 506" stroke="#000" stroke-width="4" opacity=".08" fill="none"/>`;
  }
  if (i === 3) {
    return `
      <path d="M120 294 H200 L208 502 L112 502 Z" fill="#4A6A8C"/><path d="M158 344 L152 502 M162 344 L168 502" stroke="#000" stroke-width="2.2" opacity=".14" fill="none"/>
      <path d="M160 296 V354" stroke="#3A5574" stroke-width="2.4"/>
      <path d="M122 300 H198" stroke="#5B7EA3" stroke-width="8"/>
      <g fill="none" stroke="#C9A227" stroke-width="1.6" stroke-dasharray="3 3">
        <path d="M124 306 C124 340 120 430 118 498"/><path d="M196 306 C196 340 200 430 202 498"/>
        <path d="M142 356 C140 420 138 470 138 498"/><path d="M178 356 C180 420 182 470 182 498"/>
      </g>
      <g fill="#5B7EA3"><path d="M128 308 H152 L150 322 L128 318 Z"/><path d="M192 308 H168 L170 322 L192 318 Z"/></g>
      <g fill="#C9A227"><circle cx="129" cy="314" r="1.6"/><circle cx="191" cy="314" r="1.6"/></g>
      <path d="M130 300 C128 360 124 440 121 496" stroke="#000" stroke-width="3" opacity=".06" fill="none"/>`;
  }
  if (i === 4) {
    return `
      <path d="M122 294 H198 L214 504 L106 504 Z" fill="#23252B"/><path d="M158 346 L152 504 M162 346 L168 504" stroke="#000" stroke-width="2" opacity=".22" fill="none"/>
      <path d="M160 296 V350" stroke="#171920" stroke-width="2.4"/>
      <path d="M124 300 H196" stroke="#33363F" stroke-width="8"/>
      <path d="M138 350 L132 500 M182 350 L188 500" stroke="#33363F" stroke-width="2"/>
      <path d="M160 298 V502" stroke="#1A1C22" stroke-width="2.2"/>
      <path d="M112 500 H142 M178 500 H210" stroke="#101115" stroke-width="6"/>
      <path d="M128 300 C126 380 120 460 116 500" stroke="#fff" stroke-width="2" opacity=".05" fill="none"/>`;
  }
  return `
    <path d="M122 294 H198 L204 372 C186 380 134 380 116 372 Z" fill="#1B1B20"/>
    <path d="M160 296 V376" stroke="#101014" stroke-width="3"/>
    <path d="M124 298 H196" stroke="#2A2A31" stroke-width="8"/>
    <path d="M118 366 C136 374 184 374 202 366" stroke="#33333C" stroke-width="4" fill="none"/>
    <g fill="none" stroke="${sk.base}" stroke-width="21" stroke-linecap="round"><path d="M146 372 V430"/><path d="M174 372 V430"/></g>
    <path d="M122 360 H204" stroke="#7B7B86" stroke-width="1.4" opacity=".5"/>`;
}

function shoeOne(kind) {
  if (kind === 0) return `<g><path d="M128 498 C126 512 128 522 136 524 H152 C160 524 164 518 162 510 L160 498 Z" fill="#D8D2C4"/><path d="M126 518 C140 526 158 526 164 518 L164 526 C158 534 132 534 126 526 Z" fill="#EFEBE0"/><path d="M130 508 H158" stroke="#B7B0A0" stroke-width="2"/><path d="M132 502 H156" stroke="#8E8778" stroke-width="1.4"/><circle cx="144" cy="512" r="1.6" fill="#8E8778"/></g>`;
  if (kind === 1) return `<g><path d="M130 468 H158 L162 506 C164 518 160 524 152 524 H132 C126 524 124 518 126 508 Z" fill="#3A2B22"/><path d="M132 470 H156" stroke="#574333" stroke-width="4"/><path d="M146 480 C150 490 150 502 148 510" stroke="#241A14" stroke-width="3" fill="none"/><path d="M126 520 H164 V526 C160 531 132 531 126 526 Z" fill="#22160F"/></g>`;
  if (kind === 2) return `<g><path d="M128 502 C126 514 130 520 138 520 C148 520 156 520 162 516 C158 508 154 502 150 500 Z" fill="#C9556B"/><path d="M128 516 C140 524 158 522 162 516 L162 522 C156 530 132 528 128 522 Z" fill="#A63F53"/><g fill="#F2C86B"><circle cx="140" cy="508" r="2"/><circle cx="148" cy="504" r="1.6"/><circle cx="152" cy="511" r="1.6"/><circle cx="145" cy="513" r="1.4"/></g><path d="M132 502 C140 498 150 498 156 500" stroke="#E8AEB8" stroke-width="1.4" fill="none"/></g>`;
  if (kind === 3) return `<g><path d="M128 504 C126 516 130 520 140 520 H158 C164 516 164 510 160 504 Z" fill="#5B3A28"/><path d="M128 518 H162 V524 C156 529 132 529 128 524 Z" fill="#3E2517"/><path d="M138 508 H154" stroke="#7A5334" stroke-width="2.4"/><rect x="142" y="503" width="8" height="5" rx="1.4" fill="#C9A24A"/></g>`;
  return `<g><path d="M130 408 H158 V502 C162 512 160 520 152 522 H134 C126 522 124 514 126 504 Z" fill="#1E1B1A"/><path d="M130 412 H158" stroke="#383231" stroke-width="3"/><path d="M130 440 H158" stroke="#383231" stroke-width="1.6" opacity=".7"/><path d="M126 518 H164 V524 C160 530 132 530 126 524 Z" fill="#0F0D0D"/><path d="M136 414 V500" stroke="#2E2928" stroke-width="2" opacity=".7"/></g>`;
}
function shoesSVG(i) {
  return `<g>${shoeOne(i)}${mirror(shoeOne(i))}</g>`;
}

function hatSVG(i) {
  if (i === 5) return '';
  if (i === 0) return `<g><path d="M128 112 C128 86 142 72 160 72 C178 72 192 86 192 112 L192 120 C172 112 148 112 128 120 Z" fill="#2C2F3A"/><path d="M128 116 C150 106 178 106 196 116 L198 122 C176 113 150 113 128 122 Z" fill="#22242C"/><path d="M160 74 V110" stroke="#3B3F4C" stroke-width="2"/><circle cx="160" cy="76" r="2.4" fill="#4A4E5C"/></g>`;
  if (i === 1) return `<g><path d="M126 120 C124 88 140 68 160 68 C180 68 196 88 194 120 Z" fill="#5C6B57"/><path d="M124 112 H196 V126 C180 132 140 132 124 126 Z" fill="#4C5A48"/><g stroke="#6E7D68" stroke-width="1.6" opacity=".8"><path d="M136 76 V116"/><path d="M148 70 V118"/><path d="M160 68 V120"/><path d="M172 70 V118"/><path d="M184 76 V116"/></g><path d="M126 118 H194" stroke="#3F4B3C" stroke-width="2"/></g>`;
  if (i === 2) return `<g><ellipse cx="160" cy="112" rx="66" ry="10" fill="#141418"/><ellipse cx="160" cy="110" rx="66" ry="8" fill="#26262C"/><path d="M136 108 C136 78 146 64 160 64 C174 64 184 78 184 108 Z" fill="#1A1A20"/><path d="M136 92 H184" stroke="#3A3A44" stroke-width="2" opacity=".7"/><path d="M140 84 H180" stroke="#3A3A44" stroke-width="1.4" opacity=".5"/></g>`;
  if (i === 3) return `<g><ellipse cx="154" cy="92" rx="36" ry="20" transform="rotate(-8 154 92)" fill="#8E2F3C"/><path d="M122 104 C128 90 146 84 160 86 C172 88 186 94 190 104 C176 98 160 96 144 98 C136 99 128 101 122 104 Z" fill="#76232F"/><path d="M156 72 C160 66 168 66 170 72" stroke="#C86B78" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
  return `<g><path d="M126 128 C126 86 140 70 160 70 C180 70 194 86 194 128" fill="none" stroke="#2A2A32" stroke-width="7" stroke-linecap="round"/><rect x="118" y="122" width="16" height="30" rx="7" fill="#22222A"/><rect x="186" y="122" width="16" height="30" rx="7" fill="#22222A"/><rect x="120" y="126" width="12" height="22" rx="5" fill="#3C3C48"/><rect x="188" y="126" width="12" height="22" rx="5" fill="#3C3C48"/><circle cx="126" cy="150" r="2" fill="#E2FF00"/></g>`;
}

function glassesSVG(i) {
  if (i === 4) return '';
  if (i === 0) return `<g><rect x="134" y="133" width="22" height="15" rx="6" fill="#4A2E22" opacity=".55" stroke="#1A1210" stroke-width="2"/><rect x="164" y="133" width="22" height="15" rx="6" fill="#4A2E22" opacity=".55" stroke="#1A1210" stroke-width="2"/><path d="M156 139 H164" stroke="#1A1210" stroke-width="2.4"/><path d="M134 138 L126 137 M186 138 L194 137" stroke="#1A1210" stroke-width="2.2"/><path d="M138 136 L146 145" stroke="#fff" stroke-width="1.4" opacity=".28"/></g>`;
  if (i === 1) return `<g><circle cx="145" cy="141" r="10" fill="none" stroke="#2A211C" stroke-width="3.4"/><circle cx="175" cy="141" r="10" fill="none" stroke="#2A211C" stroke-width="3.4"/><path d="M155 139 Q160 136 165 139" stroke="#2A211C" stroke-width="2.6" fill="none"/><path d="M135 139 L127 138 M185 139 L193 138" stroke="#2A211C" stroke-width="2.6"/><circle cx="145" cy="141" r="8.4" fill="#DDEAF5" opacity=".14"/><circle cx="175" cy="141" r="8.4" fill="#DDEAF5" opacity=".14"/></g>`;
  if (i === 2) return `<g><circle cx="145" cy="141" r="9.4" fill="#E8F2FA" opacity=".1" stroke="#B9B9C4" stroke-width="1.2"/><circle cx="175" cy="141" r="9.4" fill="#E8F2FA" opacity=".1" stroke="#B9B9C4" stroke-width="1.2"/><path d="M154 140 H166" stroke="#B9B9C4" stroke-width="1.4"/><path d="M136 140 L128 139 M184 140 L192 139" stroke="#B9B9C4" stroke-width="1.4"/><path d="M154 136 L155 145" stroke="#fff" stroke-width="1.2" opacity=".35"/></g>`;
  return `<g><path d="M133 132 L157 136 L156 147 Q144 150 134 144 Z" fill="#6B3F52" opacity=".4" stroke="#3A2029" stroke-width="2.2"/><path d="M187 132 L163 136 L164 147 Q176 150 186 144 Z" fill="#6B3F52" opacity=".4" stroke="#3A2029" stroke-width="2.2"/><path d="M157 140 H163" stroke="#3A2029" stroke-width="2"/><path d="M133 133 L126 131 M187 133 L194 131" stroke="#3A2029" stroke-width="1.8"/></g>`;
}

function bagSVG(i) {
  if (i === 5) return '';
  if (i === 0) return `<g><path d="M128 208 C146 236 178 268 196 292" fill="none" stroke="#5F4630" stroke-width="4"/><path d="M182 292 C196 288 208 298 206 312 C204 328 190 334 180 328 C172 322 172 300 182 292 Z" fill="#7A5A3C"/><path d="M180 296 C190 294 200 300 200 310" fill="none" stroke="#9A7550" stroke-width="2"/><rect x="188" y="310" width="8" height="6" rx="1.4" fill="#C9A24A"/></g>`;
  if (i === 1) return `<g><path d="M206 356 C210 344 224 344 228 356" fill="none" stroke="#8E6E4E" stroke-width="3"/><path d="M204 356 H230 L234 388 C228 392 206 392 200 388 Z" fill="#B79A78"/><path d="M204 360 H230" stroke="#9C7F5E" stroke-width="2"/><path d="M209 366 L208 386" stroke="#9C7F5E" stroke-width="1.4" opacity=".7"/></g>`;
  if (i === 2) return `<g><circle cx="160" cy="306" r="4" fill="#B8445A"/><path d="M160 310 V318" stroke="#C9A24A" stroke-width="2"/><path d="M152 318 H168 L164 334 H156 Z" fill="#B8445A"/><g stroke="#C9A24A" stroke-width="1.6"><path d="M155 334 L154 350"/><path d="M160 334 V352"/><path d="M165 334 L166 350"/></g><circle cx="160" cy="320" r="2" fill="#E8CFA0"/></g>`;
  if (i === 3) return `<g><g transform="translate(134,238)"><circle cx="0" cy="0" r="6" fill="#E2FF00"/><path d="M0 -3 V-12 L7 -14 V-5" stroke="#0A0A0C" stroke-width="1.8" fill="none"/><circle cx="-1.6" cy="-1.4" r="2.6" fill="#0A0A0C"/></g><g transform="translate(216,340) rotate(14)"><rect x="-4" y="-4" width="8" height="16" rx="4" fill="#2A2A32"/><path d="M-4 -4 C-4 -12 4 -12 4 -4 Z" fill="#5C5C6A"/><rect x="-3" y="12" width="6" height="14" rx="2" fill="#3A3A46"/><circle cx="0" cy="27" r="2" fill="#8C8C9A"/></g></g>`;
  return `<g><path d="M100 342 C104 338 110 338 112 344 C114 350 110 354 105 353" fill="none" stroke="#C9A24A" stroke-width="2.4"/><g fill="#D8B45A"><circle cx="102" cy="344" r="1.7"/><circle cx="106" cy="340" r="1.7"/><circle cx="110" cy="343" r="1.7"/><circle cx="111" cy="348" r="1.7"/><circle cx="107" cy="352" r="1.7"/></g><path d="M111 350 L114 356 L117 350" fill="none" stroke="#E2FF00" stroke-width="1.6" stroke-linejoin="round"/></g>`;
}

function clamp(v, n) { v = Number(v); return Number.isFinite(v) && v >= 0 && v < n ? v : 0; }

function buildAvatar(parts, opts = {}) {
  const u = 'ksg' + (++UID);
  const p = Object.assign({}, DEFAULTS, parts || {});
  const sp = clamp(p.species, SPECIES.length);
  const animal = sp > 0;
  const fur = animal ? FURS[clamp(p.skin, FURS.length)] : null;
  const sk = animal ? fur : SKINS[clamp(p.skin, SKINS.length)];
  const hc = HAIR_COLORS[clamp(p.hairColor, HAIR_COLORS.length)];
  const face = clamp(p.face, FACES.length);
  const pattern = clamp(p.pattern, PATTERNS.length);
  const hair = clamp(p.hair, HAIRS.length);
  const top = clamp(p.top, TOPS.length);
  const bottom = clamp(p.bottom, BOTTOMS.length);
  const shoe = clamp(p.shoes, SHOES.length);
  const hat = clamp(p.hat, HATS.length);
  const gl = clamp(p.glasses, GLASSES.length);
  const bag = clamp(p.bag, BAGS.length);
  const vb = opts.viewBox || '0 0 320 560';
  const cls = opts.cls ? ` class="${opts.cls}"` : '';
  const arms = `
    <g fill="none" stroke="${sk.base}" stroke-linecap="round" stroke-width="16">
      <path d="M126 212 C114 246 108 284 106 318 C105 336 105 346 106 352"/>
    </g>
    ${mirror(`<path d="M126 212 C114 246 108 284 106 318 C105 336 105 346 106 352" fill="none" stroke="${sk.base}" stroke-linecap="round" stroke-width="16"/>`)}
    <circle cx="106" cy="356" r="7" fill="${sk.base}"/>
    <circle cx="214" cy="356" r="7" fill="${sk.base}"/>`;
  const headSVG = animal
    ? animalHead(sp, fur, pattern, face, u)
    : `<ellipse cx="160" cy="140" rx="31" ry="37" fill="${sk.base}"/>
    <ellipse cx="160" cy="140" rx="31" ry="37" fill="url(#${u}skin)"/>
    <ellipse cx="129" cy="144" rx="5.4" ry="7" fill="${sk.base}"/>
    <ellipse cx="191" cy="144" rx="5.4" ry="7" fill="${sk.base}"/>
    <path d="M132 118 C140 106 180 106 188 118" fill="none" stroke="${sk.shade}" stroke-width="2" opacity=".35"/>
    <g>${faceSVG(face, sk)}</g>
    <g>${hairFront(hair, hc)}</g>`;
  const hatSVGStr = animal
    ? `<g transform="translate(0,5) translate(160,122) scale(1.3,1.08) translate(-160,-122)">${hatSVG(hat)}</g>`
    : hatSVG(hat);

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" preserveAspectRatio="xMidYMid meet"${cls} role="img" aria-label="K-fashion avatar">
    <defs>
      <linearGradient id="${u}skin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${sk.base}" stop-opacity=".45"/><stop offset="1" stop-color="${sk.shade}" stop-opacity=".35"/></linearGradient>
      <linearGradient id="${u}hair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hc.base}"/><stop offset="1" stop-color="${hc.dark}"/></linearGradient>
      <radialGradient id="${u}shadow"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
    </defs>
    <ellipse cx="160" cy="537" rx="88" ry="13" fill="url(#${u}shadow)"/>
    ${animal ? animalTail(sp, fur, pattern) : `<g>${hairBack(hair, hc)}</g>`}
    <g fill="none" stroke="${sk.base}" stroke-linecap="round" stroke-width="23">
      <path d="M146 294 C144 356 143 432 144 496"/>
      <path d="M174 294 C176 356 177 432 176 496"/>
    </g>
    <g>${arms}</g>
    <path d="M150 168 H170 V202 H150 Z" fill="${sk.base}"/>
    <path d="M150 172 Q160 186 170 172" fill="${sk.shade}" opacity=".45"/>
    <path d="M124 206 C132 198 146 194 160 194 C174 194 188 198 196 206 L196 302 C180 310 140 310 124 302 Z" fill="${sk.base}"/>
    <g>${bottomSVG(bottom, sk)}</g>
    <g>${shoesSVG(shoe)}</g>
    <g>${topSVG(top, sk)}</g>
    <circle cx="106" cy="356" r="7" fill="${sk.base}"/>
    <circle cx="214" cy="356" r="7" fill="${sk.base}"/>
    ${headSVG}
    <g>${glassesSVG(gl)}</g>
    ${hatSVGStr}
    ${animal && sp === 4 ? animalEars(4, fur) : ''}
    <g>${bagSVG(bag)}</g>
  </svg>`;
}

const PART_KEYS = ['skin', 'face', 'hair', 'hairColor', 'top', 'bottom', 'shoes', 'hat', 'glasses', 'bag', 'species', 'pattern'];
function encodeParts(p) {
  return 'v1|' + PART_KEYS.map(function (k) { return clamp(p[k], 99); }).join('.');
}
function decodeParts(str) {
  const out = Object.assign({}, DEFAULTS);
  if (!str || typeof str !== 'string') return out;
  const body = str.indexOf('|') >= 0 ? str.split('|')[1] : str;
  const arr = String(body).split('.').map(function (n) { return parseInt(n, 10); });
  PART_KEYS.forEach(function (k, i) { if (Number.isFinite(arr[i])) out[k] = arr[i]; });
  return out;
}

/* ==========================================================================
   K-패션 성지 소원방 — 앱 로직
   ========================================================================== */

const state = {
  sanctuary: 'temple',
  parts: decodeParts(STORE.get('koong_ks_avatar', '')),
  sound: STORE.get('koong_ks_sound', 'on') !== 'off',
  tag: 'wish',
  cache: {},
  loading: {},
  posting: false,
  lastPost: Number(STORE.get('koong_ks_lastpost', '0')) || 0,
  myIds: (function () { try { return JSON.parse(STORE.get('koong_ks_myids', '[]')) || []; } catch (e) { return []; } })(),
  db: null,
  dbError: null,
  lastRead: null,
  readOnlyTip: false,
  s3d: null,
  s3dError: null,
  quickTag: 'wish',
  oracleTimer: 0,
  lastOracle: '',
  lastReply: '',
  modalItem: null,
  reactCounts: {},
  reactLoading: {},
  reactOffline: {}
};

const SAMPLES = {
  temple: [
    { nick: '밤산책', tag: 'wish', parts: { skin: 1, face: 0, hair: 2, hairColor: 0, top: 2, bottom: 2, shoes: 2, hat: 5, glasses: 4, bag: 2 }, ko: '올해는 조금 덜 애쓰고도 괜찮은 사람이 되고 싶어요. 잘하고 있는지 스스로에게 물어보는 밤입니다.', en: 'This year I want to be someone who is okay without trying so hard. Tonight I am asking myself whether I am doing fine.' },
    { nick: '느린오후', tag: 'worry', parts: { skin: 0, face: 3, hair: 4, hairColor: 2, top: 6, bottom: 4, shoes: 4, hat: 5, glasses: 1, bag: 0 }, ko: '잘 풀리지 않는 일이 있어도, 오늘 밤만큼은 편히 자기를. 내일의 나에게 미루는 것도 용기라고 생각해요.', en: 'Even when something will not work out, sleep well tonight. Leaving it to tomorrow’s self is its own kind of courage.' },
    { nick: '소원한스푼', tag: 'advice', parts: { species: 1, skin: 2, pattern: 1, face: 1, hair: 0, hairColor: 1, top: 0, bottom: 0, shoes: 0, hat: 5, glasses: 4, bag: 1 }, ko: '서두르지 않아도 된다는 걸 알려 주고 싶어요. 다들 자기 속도가 있고, 늦게 피는 꽃도 있습니다.', en: 'I want to say that you don’t have to hurry. Everyone has their own pace, and some flowers bloom late.' },
    { nick: '초록불기원', tag: 'wish', parts: { skin: 2, face: 1, hair: 3, hairColor: 2, top: 4, bottom: 3, shoes: 0, hat: 0, glasses: 0, bag: 0 }, ko: '내일 지각할 뻔했는데 신호등 전부 초록불 걸리게 해주세요. 택시비는 하늘에서 내려주시면 더 좋고요.', en: 'Please make every light green tomorrow so I am not late. If the taxi fare falls from the sky too, even better.' },
    { nick: '카드값전사', tag: 'worry', parts: { species: 5, skin: 3, pattern: 0, face: 3, hair: 0, hairColor: 0, top: 1, bottom: 4, shoes: 1, hat: 5, glasses: 1, bag: 0 }, ko: '이번 달 카드값 반만 깎아주시면 착하게 살게요. 진짜 착하게요. 두 번 착하게요.', en: 'Cut my card bill in half this month and I will live a good life. Truly good. Twice good.' },
    { nick: '내일부터', tag: 'wish', parts: { species: 4, skin: 0, pattern: 0, face: 0, hair: 2, hairColor: 4, top: 6, bottom: 1, shoes: 2, hat: 5, glasses: 4, bag: 3 }, ko: '다이어트는 내일부터 하게 해주세요. (어제도 이 소원 빌었습니다)', en: 'Please let me start the diet tomorrow. (I made this same wish yesterday.)' }
  ],
  church: [
    { nick: '오후세시', tag: 'wish', parts: { skin: 1, face: 0, hair: 1, hairColor: 2, top: 3, bottom: 5, shoes: 3, hat: 5, glasses: 4, bag: 1 }, ko: '가족 모두 병 없이 한 해를 보내게 해 주세요. 크게 바라지 않습니다. 밥 잘 먹고 잘 자는 것만으로 충분합니다.', en: 'Let my whole family get through the year without illness. I am not asking for much — eating well and sleeping well is enough.' },
    { nick: '작은불빛', tag: 'worry', parts: { species: 2, skin: 0, pattern: 0, face: 3, hair: 6, hairColor: 0, top: 4, bottom: 3, shoes: 0, hat: 5, glasses: 0, bag: 5 }, ko: '면접 결과가 아직 안 나왔어요. 기다리는 게 제일 어렵네요. 좋은 결과가 아니어도 제가 부족해서만은 아니라고 믿고 싶어요.', en: 'The interview result is not out yet. Waiting is the hardest part. Even if it is not good news, I want to believe it is not only because I fell short.' },
    { nick: '천천히', tag: 'advice', parts: { skin: 0, face: 2, hair: 5, hairColor: 5, top: 5, bottom: 1, shoes: 2, hat: 3, glasses: 4, bag: 0 }, ko: '남과 비교하는 마음을 내려놓는 연습 중입니다. 오늘 하루 잘 버틴 것만으로도 충분히 잘한 일이라고 말해 주고 싶어요.', en: 'I am practising putting down the habit of comparing myself. Getting through today is already enough of an achievement.' },
    { nick: '츄르대표', tag: 'wish', parts: { species: 1, skin: 2, pattern: 1, face: 1, hair: 0, hairColor: 0, top: 8, bottom: 5, shoes: 0, hat: 5, glasses: 0, bag: 4 }, ko: '치즈냥이 츄르값 벌게 월급 좀 올려주세요. 고양이가 먹는 게 저보다 비쌉니다.', en: 'Raise my salary so I can afford cheese-cat treats. My cat eats better than I do.' },
    { nick: '야근없는삶', tag: 'worry', parts: { skin: 3, face: 3, hair: 1, hairColor: 1, top: 7, bottom: 4, shoes: 1, hat: 4, glasses: 2, bag: 5 }, ko: '야근 없는 세상으로 이송 부탁드립니다. 편도로요.', en: 'Please transport me to a world without overtime. One way only.' },
    { nick: '코골이동료', tag: 'advice', parts: { species: 2, skin: 1, pattern: 0, face: 4, hair: 6, hairColor: 3, top: 2, bottom: 2, shoes: 3, hat: 1, glasses: 4, bag: 1 }, ko: '제 옆자리 동료가 코를 골아요. 회의 때만이라도 조용하게 해주세요.', en: 'The person next to me snores. Please make it quiet at least during meetings.' }
  ],
  cathedral: [
    { nick: '파란장미', tag: 'wish', parts: { skin: 2, face: 0, hair: 3, hairColor: 3, top: 7, bottom: 4, shoes: 4, hat: 5, glasses: 2, bag: 5 }, ko: '오래 사랑하는 법을 배우고 있어요. 서로의 서툰 부분까지 천천히 알아 가는 사이가 되면 좋겠습니다.', en: 'I am learning how to love for a long time. I hope we become people who slowly learn even each other’s clumsy parts.' },
    { nick: '고요', tag: 'worry', parts: { skin: 4, face: 3, hair: 0, hairColor: 0, top: 8, bottom: 3, shoes: 1, hat: 5, glasses: 4, bag: 3 }, ko: '잊고 지낸 사람의 이름을 오늘은 불러 봅니다. 미안했다고, 고마웠다고 이제야 말할 수 있을 것 같아요.', en: 'Today I say the name of someone I had stopped remembering. I think I can finally say I am sorry, and thank you.' },
    { nick: '별자리', tag: 'advice', parts: { species: 4, skin: 0, pattern: 0, face: 4, hair: 2, hairColor: 4, top: 1, bottom: 0, shoes: 3, hat: 5, glasses: 0, bag: 0 }, ko: '누군가의 하루에 작은 쉼표가 되어 주고 싶어요. 큰 위로가 아니어도, 잠깐 숨을 고르는 자리 하나면 충분합니다.', en: 'I want to be a small comma in someone’s day. Not grand comfort — just a place to catch a breath for a moment.' },
    { nick: '속도조절', tag: 'worry', parts: { skin: 1, face: 2, hair: 4, hairColor: 5, top: 5, bottom: 2, shoes: 2, hat: 3, glasses: 1, bag: 2 }, ko: '사랑은 천천히 배우겠다고 했는데, 상대방이 너무 빨라요. 속도 조절 좀 부탁드립니다.', en: 'I said I would learn love slowly, but the other person is going too fast. Please adjust the speed.' },
    { nick: '전남친은', tag: 'advice', parts: { species: 1, skin: 4, pattern: 2, face: 1, hair: 3, hairColor: 4, top: 0, bottom: 3, shoes: 4, hat: 5, glasses: 3, bag: 5 }, ko: '전 남친이 행복하지 않게 해주세요… 농담이고요. 조금만 덜 행복하게요.', en: 'Please make my ex unhappy… just kidding. Just a little less happy.' },
    { nick: '삼천삼백', tag: 'wish', parts: { skin: 4, face: 0, hair: 0, hairColor: 0, top: 3, bottom: 4, shoes: 3, hat: 5, glasses: 0, bag: 1 }, ko: '월급날까지 3일, 통장에 3,300원. 물을 포도주로 바꿔주세요.', en: 'Three days to payday, 3,300 won in my account. Please turn water into wine.' }
  ],
  tree: [
    { nick: '여름숲', tag: 'wish', parts: { skin: 0, face: 1, hair: 1, hairColor: 3, top: 4, bottom: 3, shoes: 0, hat: 5, glasses: 4, bag: 4 }, ko: '내년 봄에는 새 집에서 창문을 열고 아침을 맞고 싶어요. 이사 준비가 잘 되어서 그날이 조금만 빨리 오면 좋겠습니다.', en: 'Next spring I want to open a window in a new home and greet the morning. I hope the move goes well and that day comes a little sooner.' },
    { nick: '반딧불', tag: 'worry', parts: { species: 5, skin: 3, pattern: 0, face: 0, hair: 6, hairColor: 1, top: 6, bottom: 2, shoes: 2, hat: 5, glasses: 3, bag: 2 }, ko: '지금의 불안이 오래가지 않기를. 아무 일도 일어나지 않는 하루가 왔으면 좋겠다고, 요즘은 자주 생각합니다.', en: 'I hope this unease does not last long. Lately I often wish for a day when nothing at all happens.' },
    { nick: '리본하나', tag: 'advice', parts: { skin: 3, face: 3, hair: 5, hairColor: 0, top: 2, bottom: 5, shoes: 1, hat: 1, glasses: 4, bag: 5 }, ko: '좋아하는 일을 계속할 용기가 생기면 좋겠어요. 누군가의 응원이 아니라 내 안에서 올라오는 마음으로 시작하고 싶습니다.', en: 'I hope I find the courage to keep doing what I love — not from someone’s encouragement, but from something rising inside me.' },
    { nick: '키만크게', tag: 'wish', parts: { species: 5, skin: 2, pattern: 0, face: 1, hair: 0, hairColor: 2, top: 4, bottom: 0, shoes: 0, hat: 0, glasses: 0, bag: 4 }, ko: '올해는 집값 말고 키만 크게 해주세요. 전세는 그냥 전세로 두고요.', en: 'This year, let only my height grow — not the housing market. Leave the rent as it is.' },
    { nick: '새벽네시', tag: 'worry', parts: { species: 1, skin: 0, pattern: 1, face: 3, hair: 0, hairColor: 1, top: 6, bottom: 1, shoes: 3, hat: 5, glasses: 4, bag: 5 }, ko: '고양이가 새벽 4시에 배 위를 밟고 지나가는 것만 멈춰 주세요. 나머지는 다 괜찮습니다.', en: 'Just stop my cat from walking across my stomach at 4 a.m. Everything else is fine.' }
  ]
};

const ANCHORS = {
  temple: [[16, 30], [31, 23], [69, 24], [84, 31], [11, 47], [89, 49]],
  church: [[14, 65], [24, 71], [76, 69], [86, 63], [11, 49], [89, 51]],
  cathedral: [[13, 69], [22, 74], [78, 72], [87, 67], [10, 55], [90, 57]],
  tree: [[20, 39], [29, 32], [71, 33], [80, 40], [14, 54], [86, 54]]
};

const ICON = {
  temple: '<svg viewBox="0 0 40 48" aria-hidden="true"><path d="M20 1 V7" stroke="#D9B36A" stroke-width="2"/><rect x="12" y="7" width="16" height="4" rx="1.5" fill="#8C5A1F"/><circle cx="20" cy="25" r="16" fill="#FFB648" opacity=".22"/><ellipse cx="20" cy="25" rx="13" ry="15" fill="#E8A94E"/><ellipse cx="20" cy="25" rx="13" ry="15" fill="none" stroke="#8C5A1F" stroke-width="1.3"/><path d="M14 15 Q20 25 14 35 M26 15 Q20 25 26 35" stroke="#8C5A1F" stroke-width="1.1" fill="none"/><ellipse cx="20" cy="25" rx="5.5" ry="12" fill="#FFD98E" opacity=".75"/><path d="M14 40 H26 L24 44 H16 Z" fill="#8C5A1F"/></svg>',
  church: '<svg viewBox="0 0 40 48" aria-hidden="true"><circle cx="20" cy="21" r="16" fill="#FFC46B" opacity=".2"/><ellipse cx="20" cy="17" rx="4.2" ry="8" fill="#FFD98E"/><ellipse cx="20" cy="18" rx="2" ry="4.6" fill="#FFF3D2"/><path d="M20 26 V31" stroke="#7A5A2A" stroke-width="1.4"/><rect x="13" y="31" width="14" height="13" rx="2.4" fill="#EFE2C8"/><path d="M13 35 H27" stroke="#D8C6A6" stroke-width="1.2"/><path d="M10 44 H30" stroke="#8C7A58" stroke-width="2.4" stroke-linecap="round"/></svg>',
  cathedral: '<svg viewBox="0 0 40 48" aria-hidden="true"><circle cx="20" cy="22" r="17" fill="#D9C6FF" opacity=".22"/><ellipse cx="20" cy="16" rx="4.2" ry="8.4" fill="#FFE7BB"/><ellipse cx="20" cy="17" rx="2" ry="4.8" fill="#FFF8E6"/><path d="M20 25 V30" stroke="#6A5A8C" stroke-width="1.4"/><rect x="13" y="30" width="14" height="14" rx="2.4" fill="#E6DCF2"/><path d="M13 34 H27" stroke="#C9B8E0" stroke-width="1.2"/><path d="M10 44 H30" stroke="#7C6C9C" stroke-width="2.4" stroke-linecap="round"/><path d="M20 30 V38" stroke="#B9A6D8" stroke-width="1" opacity=".8"/></svg>',
  tree: '<svg viewBox="0 0 40 48" aria-hidden="true"><path d="M20 1 V11" stroke="#D9B36A" stroke-width="2"/><path d="M20 11 C11 13 7 19 12 23 C17 27 20 18 20 15" fill="#C86B7A"/><path d="M20 15 C24 9 31 9 32 14 C33 19 26 22 20 19" fill="#D98A98"/><circle cx="20" cy="20" r="16" fill="#FFB0BE" opacity=".12"/><path d="M20 19 V42" stroke="#C86B7A" stroke-width="4.2" stroke-linecap="round"/><path d="M13 40 L20 45 L27 40" fill="none" stroke="#C86B7A" stroke-width="2" stroke-linejoin="round"/></svg>'
};

/* ---------- 유틸 ---------- */
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}
function cpLen(s) { return Array.from(String(s)).length; }
function toMillis(ts) {
  if (!ts) return 0;
  if (typeof ts.toMillis === 'function') return ts.toMillis();
  if (typeof ts.seconds === 'number') return ts.seconds * 1000;
  if (ts instanceof Date) return ts.getTime();
  return 0;
}
function timeAgo(ts) {
  const ms = toMillis(ts);
  if (!ms) return T('방금', 'just now');
  const d = Date.now() - ms;
  const m = Math.floor(d / 60000);
  if (m < 1) return T('방금', 'just now');
  if (m < 60) return T(m + '분 전', m + ' min ago');
  const h = Math.floor(m / 60);
  if (h < 24) return T(h + '시간 전', h + ' h ago');
  const day = Math.floor(h / 24);
  if (day < 7) return T(day + '일 전', day + ' d ago');
  const dt = new Date(ms);
  return dt.getFullYear() + '.' + String(dt.getMonth() + 1).padStart(2, '0') + '.' + String(dt.getDate()).padStart(2, '0');
}
function newYearForWish(ts) {
  const ms = toMillis(ts);
  const d = ms ? new Date(ms) : new Date();
  /* 11~12월에 건 소원은 다가오는 새해, 1~10월에 건 소원은 그해 새해로 읽는다 */
  return d.getMonth() >= 10 ? d.getFullYear() + 1 : d.getFullYear();
}
function tagLabel(tag, ts) {
  if (tag === 'newyear') return '🌅 ' + newYearForWish(ts) + T(' 새해소원', ' New Year Wish');
  if (tag === 'worry') return T('고민', 'Worry');
  if (tag === 'advice') return T('인생조언', 'Advice');
  return T('소원', 'Wish');
}
/* 말머리 칩의 연도는 날짜를 따라 자동으로 바뀐다 (HTML에는 연도를 적지 않는다) */
function syncNewYearChips() {
  const y = newYearForWish();
  const ko = y + ' 새해소원', en = y + ' New Year Wish';
  $$('.ks-tag[data-tag="newyear"]').forEach(function (b) {
    const sp = b.querySelector('span:not([aria-hidden])');
    if (!sp) return;
    sp.setAttribute('data-ko', ko);
    sp.setAttribute('data-en', en);
    sp.textContent = T(ko, en);
  });
}
function toast(msg, isErr) {
  const el = $('#ksToast');
  if (!el) return;
  el.textContent = msg;
  el.classList.toggle('ks-toast--err', !!isErr);
  el.classList.add('is-on');
  clearTimeout(toast._t);
  toast._t = setTimeout(function () { el.classList.remove('is-on'); }, 3600);
}

/* ---------- 아바타 ---------- */
function applyAvatar(opts) {
  const host = $('#ksModel');
  if (!host) return;
  host.innerHTML = '<span class="ks-model__glow" aria-hidden="true"></span>' + buildAvatar(state.parts);
  STORE.set('koong_ks_avatar', encodeParts(state.parts));
  renderLook({ flash: !(opts && opts.quiet) });
  syncStudio();
  if (state.s3d) state.s3d.setParts(state.parts);
}
function avatarThumb(parts) {
  const p = Object.assign({}, DEFAULTS, parts || {});
  const sp = SPECIES[clamp(p.species, SPECIES.length)];
  return buildAvatar(p, { viewBox: (sp && sp.thumb) || '86 76 148 148' });
}

/* 모바일 상단 고정 프리뷰 */
function renderLook(opts) {
  const host = $('#ksLookModel');
  if (!host) return;
  const lang = LANG();
  host.innerHTML = buildAvatar(state.parts);
  const sp = SPECIES[clamp(state.parts.species, SPECIES.length)];
  const kicker = $('#ksLookKicker');
  if (kicker) kicker.textContent = 'MY LOOK · ' + (sp ? sp[lang] : '');
  const name = $('#ksLookName');
  if (name) {
    const t = TOPS[clamp(state.parts.top, TOPS.length)];
    const b = BOTTOMS[clamp(state.parts.bottom, BOTTOMS.length)];
    name.textContent = t[lang] + ' · ' + b[lang];
  }
  const badge = $('#ksLookBadge');
  if (badge) {
    const m = SANCTUARIES[state.sanctuary];
    badge.textContent = m ? (lang === 'en' ? m.shortEn : m.shortKo) : '';
  }
  const look = $('#ksLook');
  if (look) {
    look.dataset.sanctuary = state.sanctuary;
    if (opts && opts.flash) {
      look.classList.remove('is-flash');
      void look.offsetWidth;
      look.classList.add('is-flash');
    }
  }
}

/* ---------- 스튜디오 ---------- */
const ROWS = [
  { key: 'species', label: ['캐릭터', 'Character'], items: SPECIES },
  { key: 'skin', label: ['피부톤', 'Skin tone'], animalLabel: ['털 색', 'Fur colour'], items: SKINS, animalItems: FURS, swatch: 'base' },
  { key: 'pattern', label: ['무늬', 'Pattern'], items: PATTERNS, animalOnly: true },
  { key: 'face', label: ['표정', 'Expression'], items: FACES },
  { key: 'hair', label: ['헤어 스타일', 'Hairstyle'], items: HAIRS, animalHide: true },
  { key: 'hairColor', label: ['헤어 컬러', 'Hair colour'], items: HAIR_COLORS, swatch: 'base', animalHide: true },
  { key: 'top', label: ['상의 · K-패션', 'Top · K-fashion'], items: TOPS, swatch: true },
  { key: 'bottom', label: ['하의', 'Bottoms'], items: BOTTOMS, swatch: true },
  { key: 'shoes', label: ['신발', 'Shoes'], items: SHOES, swatch: true },
  { key: 'hat', label: ['모자 · 헤어장식', 'Hat · headpiece'], items: HATS, swatch: true },
  { key: 'glasses', label: ['안경 · 선글라스', 'Glasses'], items: GLASSES, swatch: true },
  { key: 'bag', label: ['가방 · 장신구', 'Bag · charm'], items: BAGS, swatch: true }
];
function isAnimal(parts) { return (((parts || state.parts).species) || 0) > 0; }
function rowItems(row, parts) {
  return (isAnimal(parts) && row.animalItems) ? row.animalItems : row.items;
}
function rowLabel(row, parts) {
  return (isAnimal(parts) && row.animalLabel) ? row.animalLabel : row.label;
}
function rowHidden(row, parts) {
  const animal = isAnimal(parts);
  if (row.animalOnly) return !animal;
  if (row.animalHide) return animal;
  return false;
}
function renderStudio() {
  const host = $('#ksRows');
  if (!host) return;
  const lang = LANG();
  const animal = isAnimal();
  host.innerHTML = ROWS.filter(function (row) { return !rowHidden(row); }).map(function (row) {
    const items = rowItems(row), label = rowLabel(row);
    const chips = items.map(function (it, i) {
      const dot = row.swatch ? '<i class="ks-chip__dot" style="--dot:' + esc(String(row.swatch === 'base' ? it.base : it.swatch) || 'transparent') + '"></i>' : '';
      const ico = it.icon ? '<i class="ks-chip__ico" aria-hidden="true">' + it.icon + '</i>' : '';
      return '<button class="ks-chip" type="button" data-row="' + row.key + '" data-idx="' + i + '" aria-pressed="false">' + dot + ico + esc(it[lang]) + '</button>';
    }).join('');
    const note = (row.key === 'species' && animal)
      ? '<p class="ks-row__note">' + T('동물 캐릭터는 귀·꼬리·수염과 털 색·무늬로 꾸며요. 헤어 대신 무늬를 고를 수 있습니다.', 'Animal characters get ears, tails, whiskers, fur colour and a pattern instead of hairstyles.') + '</p>'
      : '';
    return '<div class="ks-row" data-rowwrap="' + row.key + '">' +
      '<div class="ks-row__head"><span class="ks-row__title">' + esc(label[lang === 'en' ? 1 : 0]) + '</span>' +
      '<span class="ks-row__val" data-rowval="' + row.key + '"></span></div>' +
      '<div class="ks-chips" role="group" aria-label="' + esc(label[lang === 'en' ? 1 : 0]) + '">' + chips + '</div>' +
      note +
      '</div>';
  }).join('');
  syncStudio();
}
function syncStudio() {
  const lang = LANG();
  ROWS.forEach(function (row) {
    if (rowHidden(row)) return;
    const items = rowItems(row);
    const idx = clamp(state.parts[row.key], items.length);
    const val = $('[data-rowval="' + row.key + '"]');
    if (val) val.textContent = items[idx] ? items[idx][lang] : '';
    $$('[data-row="' + row.key + '"]').forEach(function (b) {
      b.setAttribute('aria-pressed', Number(b.dataset.idx) === idx ? 'true' : 'false');
    });
  });
}

/* ---------- 성지 ---------- */
function setSanctuary(key, opts) {
  if (!SANCTUARIES[key]) return;
  state.sanctuary = key;
  const m = SANCTUARIES[key];
  const play = $('#ksPlay'), stage = $('#ksStage');
  if (play) play.dataset.sanctuary = key;
  if (stage) stage.dataset.sanctuary = key;
  $$('.ks-tab').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.sanctuaryBtn === key ? 'true' : 'false'); });
  const k = $('#ksStageKicker'), n = $('#ksStageName'), it = $('#ksStageItem');
  if (k) k.textContent = m.kicker;
  if (n) n.textContent = T(m.ko, m.en);
  if (it) it.textContent = T('소원 아이템 · ', 'Wish object · ') + T(m.itemKo, m.itemEn);
  const sub = $('#ksComposeSub');
  if (sub) sub.textContent = T(m.subKo, m.subEn);
  const pl = $('#ksPostLabel');
  if (pl) pl.textContent = ITEM_ICON[key] + ' ' + T(m.postKo, m.postEn);
  if (typeof audio !== 'undefined') audio.setScene(key);
  renderLook();
  renderRitualButton();
  if (state.s3d) state.s3d.setSanctuary(key);
  renderStageObjects();
  renderBoard();
  updateBoardMeta();
  loadWishes(key, { force: !!(opts && opts.force) });
}

function renderRitualButton() {
  const r = RITUAL[state.sanctuary] || RITUAL.temple;
  const icon = $('#ksRitualIcon'), label = $('#ksRitualLabel');
  if (icon) icon.textContent = r.icon;
  if (label) label.textContent = LANG() === 'en' ? r.en : r.ko;
  const btn = $('#ksRitual');
  if (btn) btn.setAttribute('aria-label', (LANG() === 'en' ? r.en : r.ko) + ' — ' + T('반짝이는 의식', 'a small glowing ritual'));
  const ql = $('#ksQuickPostLabel');
  if (ql) ql.textContent = ITEM_ICON[state.sanctuary] + ' ' + T(SANCTUARIES[state.sanctuary].postKo, SANCTUARIES[state.sanctuary].postEn);
  renderRitualCount();
}

function currentItems(s) {
  const key = s || state.sanctuary;
  const c = state.cache[key];
  if (c && c.items && c.items.length) return c.items;
  return SAMPLES[key].map(function (s2, i) { return sampleItem(key, s2, i); });
}

function renderStageObjects() {
  if (state.s3d) {
    state.s3d.setWishes(currentItems(), state.myIds);
    return;
  }
  const host = $('#ksObjs');
  if (!host) return;
  const items = currentItems();
  const anchors = ANCHORS[state.sanctuary];
  const show = Math.min(items.length, anchors.length);
  let html = '';
  for (let i = 0; i < show; i++) {
    const it = items[i];
    const pos = anchors[i];
    const parts = decodeParts(it.avatar);
    const sample = !!it.sample;
    const label = sample ? T('샘플', 'Sample') : String(it.nick);
    html += '<button class="ks-obj' + (sample ? ' ks-obj--sample' : '') + '" type="button" data-idx="' + i + '" style="left:' + pos[0] + '%;top:' + pos[1] + '%" aria-label="' + esc(label + ' · ' + T('소원 보기', 'view wish')) + '">' +
      '<span class="ks-obj__art">' + ICON[state.sanctuary] + '</span>' +
      '<span class="ks-obj__name">' + esc(label) + '</span>' +
      '</button>';
  }
  if (items.length > show) {
    const pos = anchors[anchors.length - 1];
    html += '<span class="ks-obj" style="left:' + pos[0] + '%;top:' + pos[1] + '%;pointer-events:none">' +
      '<span class="ks-obj__art" style="opacity:.7">' + ICON[state.sanctuary] + '</span>' +
      '<span class="ks-obj__more">+' + (items.length - show) + '</span></span>';
  }
  host.innerHTML = html;
}

/* ---------- 소원함 ---------- */
function friendlyError(err) {
  const code = String((err && err.code) || '');
  if (code.indexOf('resource-exhausted') >= 0) {
    return T('오늘 소원함의 무료 읽기 한도를 다 썼어요. 내일 자정(한국 시간)에 다시 열립니다. 인증샷과 꾸미기는 그대로 쓸 수 있어요.',
      'The free daily read quota is used up. The wish box reopens after midnight KST. Dressing up and photo cards still work.');
  }
  if (code.indexOf('permission-denied') >= 0) {
    return T('소원함이 지금 잠겨 있어요. 잠시 뒤 새로고침을 눌러 주세요.', 'The wish box is locked right now. Try refresh in a moment.');
  }
  if (code.indexOf('unavailable') >= 0 || code.indexOf('network') >= 0 || code.indexOf('offline') >= 0) {
    return T('인터넷 연결이 끊겨 소원함을 열지 못했어요. 연결을 확인하고 새로고침을 눌러 주세요.', 'Could not reach the wish box. Check your connection and press refresh.');
  }
  if (code.indexOf('failed-precondition') >= 0) {
    return T('소원함 색인을 준비 중이에요. 잠시 뒤 다시 시도해 주세요.', 'The wish index is being prepared. Please try again shortly.');
  }
  return T('소원함을 열지 못했어요. 잠시 뒤 새로고침을 눌러 주세요.', 'Could not open the wish box. Try refresh in a moment.');
}

async function loadWishes(key, opts) {
  const s = key || state.sanctuary;
  const force = !!(opts && opts.force);
  const c = state.cache[s];
  if (!force && c && Date.now() - c.at < CACHE_MS) { renderBoard(); renderStageObjects(); return; }
  if (state.loading[s]) return;
  if (!state.db) { renderBoard(); return; }
  state.loading[s] = true;
  renderBoard();
  try {
    const fs = state.db.fs;
    const col = fs.collection(state.db.db, 'wishes');
    const q = fs.query(col, fs.where('sanctuary', '==', s), fs.orderBy('createdAt', 'desc'), fs.limit(READ_LIMIT));
    let snap;
    try {
      snap = await fs.getDocs(q);
    } catch (err) {
      /* 색인이 아직 준비 중이거나 사라졌을 때: 색인 없이 읽을 수 있는 질의로 한 번만 물러난다 */
      if (String((err && err.code) || '').indexOf('failed-precondition') >= 0) {
        console.warn('[wishbox] orderBy index unavailable — falling back', err.message);
        snap = await fs.getDocs(fs.query(col, fs.where('sanctuary', '==', s), fs.limit(READ_LIMIT)));
      } else {
        throw err;
      }
    }
    const items = snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); });
    items.sort(function (a, b) { return toMillis(b.createdAt) - toMillis(a.createdAt); });
    state.cache[s] = { at: Date.now(), items: items };
    state.lastRead = { sanctuary: s, ok: true, at: Date.now(), count: items.length };
  } catch (err) {
    console.error('[wishbox] read failed', err);
    state.cache[s] = state.cache[s] || { at: 0, items: [] };
    state.cache[s].error = friendlyError(err);
    state.cache[s].code = (err && err.code) || 'unknown';
    state.lastRead = { sanctuary: s, ok: false, at: Date.now(), code: state.cache[s].code };
  } finally {
    state.loading[s] = false;
    if (state.sanctuary === s) { renderBoard(); renderStageObjects(); updateBoardMeta(); }
  }
}

function updateBoardMeta() {
  const c = state.cache[state.sanctuary];
  const n = c && c.items ? c.items.length : 0;
  const count = $('#ksCount');
  if (count) count.textContent = String(n);
  const sub = $('#ksBoardSub');
  if (sub) {
    const base = T('최근 30개까지 · 45초 캐시', 'Latest 30 · 45s cache');
    if (state.loading[state.sanctuary]) sub.textContent = T('불러오는 중…', 'Loading…');
    else if (c && c.at) sub.textContent = base;
    else sub.textContent = base;
  }
}

function renderBoard() {
  const host = $('#ksBoard');
  if (!host) return;
  const s = state.sanctuary;
  if (state.loading[s]) {
    host.innerHTML = '<div class="ks-loading"><i aria-hidden="true"></i><span>' + T('소원함을 여는 중…', 'Opening the wish box…') + '</span></div>';
    return;
  }
  if (!state.db) {
    host.innerHTML = '<div class="ks-loading"><i aria-hidden="true"></i><span>' + T('소원함에 연결하는 중…', 'Connecting to the wish box…') + '</span></div>';
    return;
  }
  const c = state.cache[s];
  if (c && c.error) {
    host.innerHTML = '<div class="ks-empty"><b>' + esc(c.error) + '</b><br><span style="font-size:.68rem;opacity:.7">' + esc(c.code) + '</span></div>' +
      '<button class="ks-mini" type="button" data-retry="1" style="margin-top:4px">⟳ ' + T('다시 시도', 'Try again') + '</button>';
    return;
  }
  const items = c && c.items ? c.items : [];
  if (!items.length) {
    const samples = SAMPLES[s];
    host.innerHTML =
      '<div class="ks-empty"><b>' + esc(T(SANCTUARIES[s].emptyKo, SANCTUARIES[s].emptyEn)) + '</b><br>' +
      esc(T('아래는 실제 글이 아닌 샘플 미리보기입니다. 첫 소원이 등록되면 이 자리에 진짜 글이 나타납니다.', 'The cards below are sample previews, not real posts. The first real wish will replace them.')) + '</div>' +
      samples.map(function (sm, i) { return cardHTML(sampleItem(s, sm, i)); }).join('');
    return;
  }
  host.innerHTML = items.map(function (it) { return cardHTML(it); }).join('');
}

function sampleItem(s, sm, i) {
  return { id: 'sample-' + s + '-' + i, sample: true, sanctuary: s, nick: sm.nick, nickname: sm.nick, tag: sm.tag, message: T(sm.ko, sm.en), avatar: encodeParts(sm.parts) };
}
function cardHTML(it) {
  const parts = decodeParts(it.avatar);
  const mine = it.id && state.myIds.indexOf(it.id) >= 0;
  const nick = it.nickname || it.nick || T('익명의 순례자', 'Anonymous pilgrim');
  return '<button class="ks-card' + (it.sample ? ' ks-card--sample' : '') + (mine ? ' ks-card--mine' : '') + '" type="button" data-wish="' + esc(it.id) + '">' +
    '<span class="ks-card__thumb" aria-hidden="true">' + avatarThumb(parts) + '</span>' +
    '<span class="ks-card__body">' +
    '<span class="ks-card__top"><span class="ks-card__name">' + esc(nick) + '</span>' +
    '<span class="ks-card__tag">' + esc(tagLabel(it.tag, it.createdAt)) + '</span>' +
    (it.sample ? '<span class="ks-card__tag" style="border-style:dashed">' + T('샘플', 'Sample') + '</span>' : '') +
    (mine ? '<span class="ks-card__mine">' + T('내 소원', 'Mine') + '</span>' : '') +
    '</span>' +
    '<span class="ks-card__msg">' + esc(it.message) + '</span>' +
    '<span class="ks-card__meta">' + esc(it.sample ? T('실제 글이 아님', 'not a real post') : timeAgo(it.createdAt)) +
    ' <i>·</i> ' + esc(T(SANCTUARIES[it.sanctuary || state.sanctuary].itemKo, SANCTUARIES[it.sanctuary || state.sanctuary].itemEn)) + '</span>' +
    '</span></button>';
}

/* ---------- 모달 ---------- */
let lastFocus = null;
function openWish(it) {
  if (!it) return;
  const parts = decodeParts(it.avatar);
  const nick = it.nickname || it.nick || T('익명의 순례자', 'Anonymous pilgrim');
  const s = SANCTUARIES[it.sanctuary || state.sanctuary];
  lastFocus = document.activeElement;
  const scene = $('#ksModalScene');
  scene.innerHTML = buildAvatar(parts, { viewBox: '18 24 284 500' });
  $('#ksModalKicker').textContent = s.kicker;
  $('#ksModalName').textContent = nick;
  $('#ksModalMeta').innerHTML =
    '<span class="ks-card__tag">' + esc(tagLabel(it.tag, it.createdAt)) + '</span>' +
    '<span>' + esc(T(s.itemKo, s.itemEn)) + '</span><span>·</span>' +
    '<span>' + esc(it.sample ? T('샘플 미리보기 — 실제 글이 아닙니다', 'Sample preview — not a real post') : timeAgo(it.createdAt)) + '</span>' +
    (state.myIds.indexOf(it.id) >= 0 ? '<span class="ks-card__mine">' + T('내 소원', 'Mine') + '</span>' : '');
  $('#ksModalMsg').textContent = it.message;
  $('#ksModalMsg').classList.toggle('ks-modal__msg--sample', !!it.sample);
  $('#ksModalStamp').textContent = T('K-패션 성지 소원방', 'K-Fashion Wish Sanctuary');
  renderWishExtras(it);
  const modal = $('#ksModal');
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  $('#ksModalClose').focus();
}
function wishReply(it) {
  const msg = String(it.message || '');
  const key = it.sanctuary || state.sanctuary;
  if (LANG() === 'en') {
    const pool = REPLY_POOL_EN[key] || REPLY_POOL_EN.temple;
    let i = Math.floor(Math.random() * pool.length);
    if (pool[i] === state.lastReply) i = (i + 1) % pool.length;
    state.lastReply = pool[i];
    return pool[i];
  }
  for (let i = 0; i < REPLY_RULES.length; i++) {
    if (REPLY_RULES[i].re.test(msg)) return REPLY_RULES[i][key] || REPLY_RULES[i].temple;
  }
  const pool = REPLY_POOL[key] || REPLY_POOL.temple;
  let j = Math.floor(Math.random() * pool.length);
  if (pool[j] === state.lastReply) j = (j + 1) % pool.length;
  state.lastReply = pool[j];
  return pool[j];
}
/* ---------- 응원 이모지 (koong-playground · wish_reactions 공유 카운트) ---------- */
const REACT_KINDS = [
  { key: 'candle', emoji: '🕯️', sound: 'bell' },
  { key: 'laugh', emoji: '🤣', sound: 'wood' },
  { key: 'heart', emoji: '💛', sound: 'chime' }
];
function deviceId() {
  let v = STORE.get(DEVICE_STORE, '');
  if (/^[a-z0-9]{16}$/.test(v)) return v;
  v = '';
  try {
    const a = new Uint8Array(8);
    (window.crypto || window.msCrypto).getRandomValues(a);
    v = Array.prototype.map.call(a, function (n) { return ('0' + n.toString(16)).slice(-2); }).join('');
  } catch (e) {
    v = (Date.now().toString(16) + Math.random().toString(16).slice(2, 10)).slice(0, 16);
    while (v.length < 16) v += Math.random().toString(16).slice(2, 3);
  }
  v = v.slice(0, 16).toLowerCase().replace(/[^a-z0-9]/g, '0');
  STORE.set(DEVICE_STORE, v);
  return v;
}
function myReactionMap() {
  try { return JSON.parse(STORE.get(MY_REACT_STORE, '{}')) || {}; } catch (e) { return {}; }
}
function hasReacted(id, key) {
  const m = myReactionMap()[id];
  return !!(m && m[key]);
}
function setReacted(id, key, on) {
  const all = myReactionMap();
  const cur = all[id] || (all[id] = {});
  if (on) cur[key] = Date.now(); else delete cur[key];
  if (!Object.keys(cur).length) delete all[id];
  try { STORE.set(MY_REACT_STORE, JSON.stringify(all)); } catch (e) {}
}
function reactCountsOf(id) {
  return state.reactCounts[id] || { candle: 0, laugh: 0, heart: 0 };
}
function isMyWish(id) {
  return !!(id && state.myIds.indexOf(id) >= 0);
}
const REACT_NOTE = {
  ko: '응원은 모두에게 함께 보여요. 한 기기에서는 같은 응원을 소원마다 한 번만 누를 수 있어요.',
  en: 'Cheers add up for everyone. One device can cheer each wish once.',
  mineKo: '내 소원에는 직접 응원할 수 없어요 (받은 응원만 확인)',
  mineEn: 'You can’t cheer your own wish — this only shows the cheers you received.'
};
/* 내 소원 모달은 응원 버튼을 잠그고 받은 숫자만 읽기 전용으로 보여 준다 */
function setReactNote(mine) {
  const note = $('#ksReactNote');
  if (!note) return;
  const ko = mine ? REACT_NOTE.mineKo : REACT_NOTE.ko;
  const en = mine ? REACT_NOTE.mineEn : REACT_NOTE.en;
  note.setAttribute('data-ko', ko);
  note.setAttribute('data-en', en);
  note.textContent = T(ko, en);
}
async function loadReactions(id, opts) {
  if (!id) return;
  if (String(id).indexOf('sample') === 0) { renderReactionCounts(id); return; }
  if (!state.db) { renderReactionCounts(id); return; }
  const force = !!(opts && opts.force);
  const cached = state.reactCounts[id];
  if (!force && cached && cached.at && Date.now() - cached.at < CACHE_MS) { renderReactionCounts(id); return; }
  if (state.reactLoading[id]) return;
  state.reactLoading[id] = true;
  const fs = state.db.fs;
  const col = fs.collection(state.db.db, REACT_COLLECTION);
  const counts = { candle: 0, laugh: 0, heart: 0, at: Date.now() };
  let ok = false;
  try {
    if (typeof fs.getCountFromServer === 'function') {
      /* 집계 질의: 문서를 다 읽지 않고 이모지별 개수만 받는다 (무료 한도 절약) */
      const res = await Promise.all(REACT_KINDS.map(function (k) {
        return fs.getCountFromServer(fs.query(col, fs.where('wishId', '==', id), fs.where('emoji', '==', k.key)))
          .then(function (snap) { return snap.data().count; })
          .catch(function (err) { console.warn('[wishbox] reaction count query failed', err && err.message); return -1; });
      }));
      ok = res.every(function (n) { return n >= 0; });
      if (ok) REACT_KINDS.forEach(function (k, i) { counts[k.key] = res[i]; });
    }
    if (!ok) {
      /* 집계를 못 쓰면 해당 소원의 응원 문서만 직접 세어 본다 */
      const snap = await fs.getDocs(fs.query(col, fs.where('wishId', '==', id), fs.limit(600)));
      snap.docs.forEach(function (d) {
        const e = d.data().emoji;
        if (counts[e] != null) counts[e] += 1;
      });
      ok = true;
    }
    state.reactOffline[id] = false;
  } catch (err) {
    console.warn('[wishbox] reactions unavailable', err && err.message);
    state.reactOffline[id] = true;
  } finally {
    state.reactLoading[id] = false;
    if (ok) state.reactCounts[id] = counts;
    else if (!state.reactCounts[id]) state.reactCounts[id] = { candle: 0, laugh: 0, heart: 0, at: 0 };
    if (state.modalItem && String(state.modalItem.id) === String(id)) renderReactionCounts(id);
  }
}
function renderReactionCounts(id) {
  const c = reactCountsOf(id);
  const row = $('#ksReact');
  if (!row) return;
  const mine = isMyWish(id);
  Array.prototype.forEach.call(row.querySelectorAll('[data-kind]'), function (btn) {
    const k = btn.getAttribute('data-kind');
    const n = Number(c[k]) || 0;
    const em = btn.querySelector('em');
    if (em) { em.textContent = n ? String(n) : ''; em.hidden = !n; }
    const on = hasReacted(id, k);
    btn.classList.toggle('is-on', on && !mine);
    btn.setAttribute('aria-pressed', on && !mine ? 'true' : 'false');
    btn.disabled = mine || on;
  });
  row.classList.toggle('is-readonly', mine);
  row.classList.toggle('is-offline', !!state.reactOffline[id]);
}
function renderWishExtras(it) {
  const reply = $('#ksModalReply');
  if (reply) reply.textContent = wishReply(it);
  const row = $('#ksReact');
  const mine = isMyWish(it.id);
  if (row) row.hidden = false;
  setReactNote(mine);
  state.modalItem = it;
  renderReactionCounts(it.id);
  loadReactions(it.id, { force: mine });
}
async function reactToWish(kind) {
  const it = state.modalItem;
  if (!it || !it.id) return;
  if (isMyWish(it.id)) return;
  if (hasReacted(it.id, kind)) return;
  const c = state.reactCounts[it.id] || (state.reactCounts[it.id] = { candle: 0, laugh: 0, heart: 0, at: 0 });
  c[kind] = (Number(c[kind]) || 0) + 1;   /* 낙관적 UI: 먼저 올리고 DB에 쓴다 */
  setReacted(it.id, kind, true);
  renderReactionCounts(it.id);
  if (state.s3d) state.s3d.flashWish(it.id);
  const spec = REACT_KINDS.filter(function (k) { return k.key === kind; })[0] || { sound: 'bell' };
  audio.unlock();
  audio.ritual(spec.sound);
  if (kind === 'laugh') laughBurst();
  if (it.sample) {
    toast(T('샘플 미리보기라 응원은 이 화면에서만 보여요.', 'Sample preview — this cheer only shows here.'));
    return;
  }
  if (!state.db) {
    toast(T('응원을 저장하지 못했어요. 새로고침 뒤 다시 눌러 주세요.', 'Could not save your cheer. Refresh and try again.'), true);
    return;
  }
  try {
    const fs = state.db.fs;
    const dev = deviceId();
    const docId = it.id + '_' + kind + '_' + dev;
    await fs.setDoc(fs.doc(state.db.db, REACT_COLLECTION, docId), {
      wishId: String(it.id),
      emoji: kind,
      deviceId: dev,
      sanctuary: (it.sanctuary || state.sanctuary),
      createdAt: fs.serverTimestamp()
    });
    toast(T('응원을 남겼어요. 이제 모두에게 함께 보여요.', 'Cheer saved — now everyone sees it.'));
  } catch (err) {
    const code = String((err && err.code) || '');
    console.warn('[wishbox] reaction write failed', code, err && err.message);
    if (code.indexOf('permission-denied') >= 0 || code.indexOf('already-exists') >= 0) {
      /* 이 기기는 이미 이 소원에 응원을 남김 — 서버 숫자에 이미 포함돼 있으니 올린 만큼 되돌린다 */
      c[kind] = Math.max(0, (Number(c[kind]) || 1) - 1);
      setReacted(it.id, kind, true);
      renderReactionCounts(it.id);
      toast(T('이미 응원한 소원이에요.', 'You already cheered this wish.'));
    } else {
      c[kind] = Math.max(0, (Number(c[kind]) || 1) - 1);
      setReacted(it.id, kind, false);
      renderReactionCounts(it.id);
      toast(T('응원을 저장하지 못했어요. 연결을 확인해 주세요.', 'Could not save your cheer. Check the connection.'), true);
    }
  }
}
function laughBurst() {
  const panel = $('#ksModal .ks-modal__panel');
  if (!panel) return;
  const glyphs = ['🤣', '😂', '😆', '✨', '🤭'];
  for (let i = 0; i < 7; i++) {
    const s = document.createElement('span');
    s.className = 'ks-lol';
    s.textContent = glyphs[i % glyphs.length];
    s.style.left = (18 + Math.random() * 64) + '%';
    s.style.animationDelay = (i * 0.06) + 's';
    panel.appendChild(s);
    setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 1600);
  }
  panel.classList.remove('is-lol');
  void panel.offsetWidth;
  panel.classList.add('is-lol');
}
function closeWish() {
  const modal = $('#ksModal');
  if (!modal || modal.hidden) return;
  modal.hidden = true;
  document.body.style.overflow = '';
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}

/* ---------- 쓰기 ---------- */
function updateCounters() {
  const nick = $('#ksNick'), msg = $('#ksMsg');
  if (!nick || !msg) return;
  const nl = cpLen(nick.value), ml = cpLen(msg.value);
  const nc = $('#ksNickCount'), mc = $('#ksMsgCount');
  if (nc) nc.textContent = nl + ' / ' + MAX_NICK;
  if (mc) mc.textContent = ml + ' / ' + MAX_MSG;
  if (nc) nc.parentElement.classList.toggle('is-over', nl > MAX_NICK);
  if (mc) mc.parentElement.classList.toggle('is-over', ml > MAX_MSG);
  refreshPostState();
}
function cooldownLeft() {
  return Math.max(0, COOLDOWN_MS - (Date.now() - state.lastPost));
}
function refreshPostState() {
  const btn = $('#ksPost'), hint = $('#ksPostHint');
  if (!btn || !hint) return;
  const nick = ($('#ksNick').value || '').trim();
  const msg = ($('#ksMsg').value || '').trim();
  let disabled = false, label = '';
  if (state.posting) { disabled = true; label = T('거는 중…', 'Hanging…'); }
  else if (cooldownLeft() > 0) { disabled = true; label = T(Math.ceil(cooldownLeft() / 1000) + '초 후 다시', 'ready in ' + Math.ceil(cooldownLeft() / 1000) + 's'); }
  else if (!nick) { disabled = true; label = T('닉네임을 적어 주세요', 'add a nickname'); }
  else if (!msg) { disabled = true; label = T('소원을 적어 주세요', 'write your wish'); }
  else if (cpLen(nick) > MAX_NICK || cpLen(msg) > MAX_MSG) { disabled = true; label = T('글자 수를 넘었어요', 'too long'); }
  else if (state.dbError) { disabled = true; label = T('소원함 연결 실패 · 새로고침', 'wish box offline · refresh'); }
  else if (!state.db) { disabled = true; label = T('소원함 연결 중', 'connecting'); }
  else label = T('닉네임 · 글 · 코디 공개', 'nickname · words · outfit public');
  btn.disabled = disabled;
  hint.textContent = label;
}
function handleWriteError(err) {
  const code = String((err && err.code) || '');
  console.error('[wishbox] write failed', err);
  if (code.indexOf('resource-exhausted') >= 0) {
    toast(T('오늘 무료 쓰기 한도를 다 썼어요. 내일 자정(한국 시간)에 다시 걸 수 있어요.', 'The free daily write quota is used up. You can post again after midnight KST.'), true);
  } else if (code.indexOf('permission-denied') >= 0) {
    toast(T('규칙에 맞지 않아 글이 걸리지 않았어요. 닉네임(1~20자)과 글(1~240자)을 확인해 주세요.', 'The post was rejected. Check the nickname (1–20) and message (1–240 characters).'), true);
  } else if (code.indexOf('unavailable') >= 0 || code.indexOf('network') >= 0) {
    toast(T('인터넷 연결이 끊겨 글을 걸지 못했어요. 잠시 뒤 다시 시도해 주세요.', 'Could not reach the server. Please try again in a moment.'), true);
  } else {
    toast(T('글을 걸지 못했어요. 잠시 뒤 다시 시도해 주세요.', 'Could not hang your wish. Please try again.'), true);
  }
}
async function submitWish(nick, msg, tag) {
  if (state.posting) return false;
  if (!nick || !msg) return false;
  if (cpLen(nick) > MAX_NICK || cpLen(msg) > MAX_MSG) return false;
  if (cooldownLeft() > 0) {
    toast(T(Math.ceil(cooldownLeft() / 1000) + '초 뒤에 다시 걸 수 있어요.', 'You can post again in ' + Math.ceil(cooldownLeft() / 1000) + 's.'), true);
    return false;
  }
  if (!state.db) {
    toast(T('아직 소원함에 연결되지 않았어요. 잠시 뒤 다시 시도해 주세요.', 'Still connecting to the wish box. Please try again shortly.'), true);
    return false;
  }
  state.posting = true;
  refreshPostState();
  refreshQuickState();
  try {
    const fs = state.db.fs;
    const payload = {
      sanctuary: state.sanctuary,
      nickname: nick,
      message: msg,
      avatar: encodeParts(state.parts),
      tag: tag || state.tag,
      createdAt: fs.serverTimestamp()
    };
    const ref = await fs.addDoc(fs.collection(state.db.db, 'wishes'), payload);
    state.lastPost = Date.now();
    STORE.set('koong_ks_lastpost', String(state.lastPost));
    STORE.set('koong_ks_nick', nick);
    state.myIds.push(ref.id);
    STORE.set('koong_ks_myids', JSON.stringify(state.myIds.slice(-40)));
    toast(T('소원을 걸었어요. 다른 사람도 이제 볼 수 있습니다.', 'Your wish is hanging. Others can see it now.'));
    if (typeof audio !== 'undefined') { audio.postChime(); audio.ritual(RITUAL[state.sanctuary].sound); }
    if (state.s3d) state.s3d.celebrate();
    await loadWishes(state.sanctuary, { force: true });
    renderStageObjects();
    return true;
  } catch (err) {
    handleWriteError(err);
    return false;
  } finally {
    state.posting = false;
    refreshPostState();
    refreshQuickState();
  }
}
async function postWish(e) {
  if (e) e.preventDefault();
  if (state.posting) return;
  const nick = ($('#ksNick').value || '').trim();
  const msg = ($('#ksMsg').value || '').trim();
  if (!nick || !msg) { updateCounters(); return; }
  if (cpLen(nick) > MAX_NICK || cpLen(msg) > MAX_MSG) return;
  const ok = await submitWish(nick, msg, state.tag);
  if (ok) {
    $('#ksMsg').value = '';
    updateCounters();
  }
}

/* ---------- 무대에서 바로 소원 걸기 ---------- */
function openQuickWish() {
  const q = $('#ksQuick');
  if (!q) return;
  const nick = $('#ksQuickNick'), msg = $('#ksQuickMsg');
  if (nick && !nick.value) nick.value = STORE.get('koong_ks_nick', '') || ($('#ksNick') ? $('#ksNick').value : '');
  const sub = $('#ksQuickSub');
  if (sub) sub.textContent = T(SANCTUARIES[state.sanctuary].subKo, SANCTUARIES[state.sanctuary].subEn);
  q.hidden = false;
  document.body.style.overflow = 'hidden';
  refreshQuickCounters();
  refreshQuickState();
  setTimeout(function () { if (msg && !msg.value) msg.focus(); else if (nick && !nick.value) nick.focus(); }, 60);
}
function closeQuickWish() {
  const q = $('#ksQuick');
  if (!q || q.hidden) return;
  q.hidden = true;
  if ($('#ksModal').hidden) document.body.style.overflow = '';
}
function refreshQuickCounters() {
  const nick = $('#ksQuickNick'), msg = $('#ksQuickMsg');
  if (!nick || !msg) return;
  const nc = $('#ksQuickNickCount'), mc = $('#ksQuickMsgCount');
  const nl = cpLen(nick.value), ml = cpLen(msg.value);
  if (nc) nc.textContent = nl + ' / ' + MAX_NICK;
  if (mc) mc.textContent = ml + ' / ' + MAX_MSG;
  if (nc) nc.parentElement.classList.toggle('is-over', nl > MAX_NICK);
  if (mc) mc.parentElement.classList.toggle('is-over', ml > MAX_MSG);
  refreshQuickState();
}
function refreshQuickState() {
  const btn = $('#ksQuickPost'), hint = $('#ksQuickHint');
  if (!btn) return;
  const nick = ($('#ksQuickNick').value || '').trim();
  const msg = ($('#ksQuickMsg').value || '').trim();
  let disabled = false, label = '';
  if (state.posting) { disabled = true; label = T('거는 중…', 'Hanging…'); }
  else if (cooldownLeft() > 0) { disabled = true; label = T(Math.ceil(cooldownLeft() / 1000) + '초 후 다시', 'ready in ' + Math.ceil(cooldownLeft() / 1000) + 's'); }
  else if (!nick) { disabled = true; label = T('닉네임을 적어 주세요', 'add a nickname'); }
  else if (!msg) { disabled = true; label = T('소원을 적어 주세요', 'write your wish'); }
  else if (!state.db) { disabled = true; label = T('소원함 연결 중', 'connecting'); }
  else label = T(ITEM_ICON[state.sanctuary] + ' ' + SANCTUARIES[state.sanctuary].postKo, 'Hang it here');
  btn.disabled = disabled;
  if (hint) hint.textContent = label;
}
async function submitQuick(e) {
  if (e) e.preventDefault();
  if (state.posting) return;
  const nick = ($('#ksQuickNick').value || '').trim();
  const msg = ($('#ksQuickMsg').value || '').trim();
  if (!nick || !msg) { refreshQuickCounters(); return; }
  const ok = await submitWish(nick, msg, state.quickTag);
  if (ok) {
    $('#ksQuickMsg').value = '';
    refreshQuickCounters();
    closeQuickWish();
    if (state.s3d) state.s3d.focusSpot();
  }
}

/* ---------- 의식 · 오늘의 한마디 ---------- */
function dayKey() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function ritualCount() {
  try {
    const o = JSON.parse(STORE.get(RITUAL_STORE, '{}'));
    return (o && o.d === dayKey()) ? (Number(o.n) || 0) : 0;
  } catch (e) { return 0; }
}
function bumpRitual() {
  const n = ritualCount() + 1;
  try { STORE.set(RITUAL_STORE, JSON.stringify({ d: dayKey(), n: n })); } catch (e) {}
  return n;
}
function renderRitualCount(n) {
  const el = $('#ksRitualCount');
  if (!el) return;
  const v = n == null ? ritualCount() : n;
  el.hidden = v <= 0;
  const b = el.querySelector('b');
  if (b) b.textContent = String(v);
}
function pickOracle(key, n) {
  const rare = Math.random() < 0.12 || n === 3 || n === 7 || n === 12;
  let m;
  if (rare && ORACLE_RARE[key]) m = ORACLE_RARE[key];
  else {
    const pool = ORACLE[key] || ORACLE.temple;
    let i = Math.floor(Math.random() * pool.length);
    if (pool[i][LANG()] === state.lastOracle) i = (i + 1) % pool.length;
    m = pool[i];
  }
  const text = m[LANG()] || m.ko;
  state.lastOracle = text;
  return text;
}
function showOracle(text, n, rare) {
  const el = $('#ksOracle');
  if (!el) return;
  const msg = $('#ksOracleMsg');
  if (msg) msg.textContent = text;
  const cnt = $('#ksOracleCount');
  if (cnt) cnt.textContent = T('오늘 마음 밝힘 ' + n + '회', 'lit ' + n + ' times today');
  el.classList.toggle('is-rare', !!rare);
  el.hidden = false;
  requestAnimationFrame(function () { el.classList.add('is-on'); });
  clearTimeout(state.oracleTimer);
  state.oracleTimer = setTimeout(function () {
    el.classList.remove('is-on');
    setTimeout(function () { if (!el.classList.contains('is-on')) el.hidden = true; }, 320);
  }, 6400);
}
function doRitual(key) {
  key = key || state.sanctuary;
  const r = RITUAL[key];
  if (!r) return;
  audio.unlock();
  audio.ritual(r.sound);
  const n = bumpRitual();
  renderRitualCount(n);
  const rare = Math.random() < 0.12 || n === 3 || n === 7 || n === 12;
  const text = pickOracle(key, n);
  showOracle(text, n, rare || /^🌟/.test(text));
  if (state.s3d) state.s3d.ritualPulse();
}

/* ---------- Firebase ---------- */
async function initDb() {
  try {
    const appMod = await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js');
    const fs = await import('https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js');
    const app = appMod.initializeApp(FB_CONFIG);
    state.db = { app: app, db: fs.getFirestore(app), fs: fs };
    state.dbError = null;
    refreshPostState();
    loadWishes(state.sanctuary, { force: true });
  } catch (err) {
    console.error('[wishbox] init failed', err);
    state.dbError = err;
    const host = $('#ksBoard');
    if (host) host.innerHTML = '<div class="ks-empty"><b>' + T('소원함에 연결하지 못했어요.', 'Could not connect to the wish box.') + '</b><br>' + T('꾸미기와 인증샷은 그대로 쓸 수 있어요. 새로고침을 눌러 다시 시도해 주세요.', 'Dressing up and photo cards still work. Press refresh to try again.') + '</div>';
    refreshPostState();
  }
}

/* ---------- 소리 (Web Audio 합성) ---------- */
const audio = (function () {
  let ctx = null, master = null, nodes = [], timers = [], cur = 'temple', enabled = state.sound, unlocked = false;
  function ensure() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    try { ctx = new AC(); } catch (e) { return null; }
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    return ctx;
  }
  function now() { return ctx ? ctx.currentTime : 0; }
  function tone(freq, type, when, dur, gain, dest) {
    if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, when);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.linearRampToValueAtTime(gain, when + Math.min(0.09, dur * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    o.connect(g); g.connect(dest || master);
    o.start(when); o.stop(when + dur + 0.05);
  }
  function pad(freq, gain, type) {
    if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    const lfo = ctx.createOscillator(), lg = ctx.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.value = gain;
    lfo.frequency.value = 0.06 + Math.random() * 0.05;
    lg.gain.value = gain * 0.45;
    lfo.connect(lg); lg.connect(g.gain);
    o.connect(g); g.connect(master);
    o.start(); lfo.start();
    nodes.push(o, lfo);
  }
  function wind() {
    if (!ctx) return;
    const len = Math.floor(ctx.sampleRate * 4);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.5;
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 520; f.Q.value = 0.7;
    const g = ctx.createGain(); g.gain.value = 0.06;
    const lfo = ctx.createOscillator(), lg = ctx.createGain();
    lfo.frequency.value = 0.08; lg.gain.value = 230;
    lfo.connect(lg); lg.connect(f.frequency);
    src.connect(f); f.connect(g); g.connect(master);
    src.start(); lfo.start();
    nodes.push(src, lfo);
  }
  function clear() {
    timers.forEach(function (t) { clearInterval(t); });
    timers = [];
    nodes.forEach(function (n) { try { if (n.stop) n.stop(); else n.disconnect(); } catch (e) {} });
    nodes = [];
  }
  function timer(fn, ms) { timers.push(setInterval(fn, ms)); }
  function start(s) {
    cur = s;
    if (!enabled || !unlocked) return;
    if (!ensure()) return;
    if (ctx.state === 'suspended') ctx.resume();
    clear();
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(0.9, ctx.currentTime, 0.35);
    const t = now();
    if (s === 'temple') {
      pad(146.83, 0.035); pad(220, 0.02, 'triangle');
      tone(1318.5, 'sine', t + 0.3, 2.4, 0.02);
      timer(function () {
        if (!ctx) return;
        const n = now();
        tone(174, 'sine', n, 0.42, 0.16);
        tone(87, 'sine', n, 0.6, 0.07);
      }, 4600);
      timer(function () {
        if (!ctx) return;
        const n = now();
        tone(1318.5, 'sine', n, 3.2, 0.022);
        tone(1975.5, 'sine', n + 0.06, 2.6, 0.012);
      }, 11800);
    } else if (s === 'church') {
      pad(196, 0.03); pad(246.94, 0.022); pad(293.66, 0.018, 'triangle');
      timer(function () {
        if (!ctx) return;
        const n = now();
        const notes = [392, 440, 493.88, 523.25, 587.33];
        tone(notes[Math.floor(Math.random() * notes.length)], 'triangle', n, 2.8, 0.035);
      }, 5200);
    } else if (s === 'cathedral') {
      pad(98, 0.04); pad(146.83, 0.018);
      const bell = function () {
        if (!ctx) return;
        const n = now();
        [392, 588, 784, 1176].forEach(function (f, i) {
          tone(f, 'sine', n + i * 0.02, 4.6 - i * 0.7, 0.045 / (i + 1));
        });
      };
      timer(bell, 14200);
      setTimeout(bell, 2600);
    } else {
      wind();
      pad(174.61, 0.016);
      timer(function () {
        if (!ctx) return;
        const n = now();
        [0, 0.07, 0.14].forEach(function (d, i) {
          tone(4100 + i * 160, 'sine', n + d, 0.055, 0.008);
        });
      }, 1900);
      timer(function () {
        if (!ctx) return;
        tone(1046.5, 'sine', now(), 2.2, 0.014);
      }, 9700);
    }
  }
  function setScene(s) { cur = s; start(s); }
  function setEnabled(v) {
    enabled = !!v;
    STORE.set('koong_ks_sound', enabled ? 'on' : 'off');
    if (!enabled) {
      clear();
      if (master) master.gain.value = 0;
    } else {
      unlocked = true;
      start(cur);
    }
  }
  function postChime() {
    if (!enabled || !ensure()) return;
    if (ctx.state === 'suspended') ctx.resume();
    const n = now();
    [880, 1108.7, 1318.5].forEach(function (f, i) { tone(f, 'sine', n + i * 0.07, 1.4, 0.04); });
  }
  function unlock() {
    unlocked = true;
    if (enabled) start(cur);
  }
  function ritual(kind) {
    if (!enabled || !ensure()) return;
    if (ctx.state === 'suspended') ctx.resume();
    const n = now();
    if (kind === 'wood') {
      tone(196, 'sine', n, 0.5, 0.22);
      tone(98, 'sine', n, 0.9, 0.13);
      tone(392, 'triangle', n + 0.012, 0.18, 0.05);
      tone(1318, 'sine', n + 0.5, 2.6, 0.018);
    } else if (kind === 'bell') {
      [523.25, 784, 1046.5, 1568].forEach(function (f, i) {
        tone(f, 'sine', n + i * 0.018, 3.6 - i * 0.45, 0.055 / (i + 1));
      });
    } else {
      [1568, 2093, 2637, 3136].forEach(function (f, i) {
        tone(f, 'sine', n + i * 0.11, 1.7, 0.028);
      });
    }
  }
  return { setScene: setScene, setEnabled: setEnabled, postChime: postChime, unlock: unlock, ritual: ritual, get enabled() { return enabled; } };
})();

/* ---------- 인증샷 ---------- */
function loadImage(url) {
  return new Promise(function (res, rej) {
    const img = new Image();
    img.onload = function () { res(img); };
    img.onerror = function () { rej(new Error('image load failed')); };
    img.src = url;
  });
}
function certPalette(s) {
  return {
    temple: { top: '#0A1A2C', mid: '#0B1520', bot: '#06080A', a: '#F0C070', a2: '#FFE9BE' },
    church: { top: '#241812', mid: '#16100E', bot: '#090708', a: '#F5C16C', a2: '#FFE2A6' },
    cathedral: { top: '#141226', mid: '#0E0D18', bot: '#07060B', a: '#C6B4FF', a2: '#EEE7FF' },
    tree: { top: '#08141C', mid: '#0A1219', bot: '#05080A', a: '#9FE8C4', a2: '#D8FFBB' }
  }[s];
}
function drawCertBg(ctx, s, W, H) {
  const p = certPalette(s);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, p.top); g.addColorStop(0.55, p.mid); g.addColorStop(1, p.bot);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // 별
  let seed = 7;
  const rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  ctx.save();
  for (let i = 0; i < 90; i++) {
    const x = rnd() * W, y = rnd() * H * 0.62, r = rnd() * 1.7 + 0.4;
    ctx.globalAlpha = 0.25 + rnd() * 0.6;
    ctx.fillStyle = '#EAF4FF';
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  if (s === 'temple') {
    ctx.save();
    const mg = ctx.createRadialGradient(862, 236, 10, 862, 236, 190);
    mg.addColorStop(0, 'rgba(255,244,214,.5)'); mg.addColorStop(1, 'rgba(255,244,214,0)');
    ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(862, 236, 190, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#F7E7C2'; ctx.beginPath(); ctx.arc(862, 236, 54, 0, Math.PI * 2); ctx.fill();
    // 지붕
    ctx.fillStyle = '#10141A';
    ctx.beginPath();
    ctx.moveTo(-40, 300); ctx.bezierCurveTo(180, 232, 380, 214, 540, 214); ctx.bezierCurveTo(700, 214, 900, 232, 1120, 300);
    ctx.lineTo(1100, 330); ctx.bezierCurveTo(900, 288, 700, 276, 540, 276); ctx.bezierCurveTo(380, 276, 180, 288, -20, 330); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(80,92,106,.6)'; ctx.lineWidth = 3; ctx.stroke();
    // 기둥
    ctx.fillStyle = '#1B1410'; ctx.fillRect(90, 330, 30, 520); ctx.fillRect(960, 330, 30, 520);
    // 연등
    [[190, 400], [880, 400], [300, 380], [770, 380]].forEach(function (l, i) {
      const gl = ctx.createRadialGradient(l[0], l[1], 4, l[0], l[1], 70);
      gl.addColorStop(0, 'rgba(255,190,90,.55)'); gl.addColorStop(1, 'rgba(255,190,90,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(l[0], l[1], 70, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E8A94E'; ctx.beginPath(); ctx.ellipse(l[0], l[1], 22 - i, 30 - i, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#8C5A1F'; ctx.lineWidth = 2; ctx.stroke();
    });
    // 계단
    ctx.fillStyle = '#0A0D10';
    ctx.fillRect(0, 1080, W, 80); ctx.fillRect(0, 1160, W, 190);
    ctx.restore();
  } else if (s === 'church') {
    ctx.save();
    // 벽
    ctx.fillStyle = 'rgba(28,20,17,.75)'; ctx.fillRect(0, 150, W, H - 150);
    // 아치 창
    const wx = 540, wy = 150, ww = 340, wh = 430;
    const gl = ctx.createRadialGradient(wx, wy + wh * 0.55, 20, wx, wy + wh * 0.55, 460);
    gl.addColorStop(0, 'rgba(255,214,150,.32)'); gl.addColorStop(1, 'rgba(255,214,150,0)');
    ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(wx, wy + wh * 0.55, 460, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(wx - ww / 2, wy + wh); ctx.lineTo(wx - ww / 2, wy + ww / 2);
    ctx.arc(wx, wy + ww / 2, ww / 2, Math.PI, 0); ctx.lineTo(wx + ww / 2, wy + wh); ctx.closePath();
    ctx.fillStyle = '#120E14'; ctx.fill();
    ctx.strokeStyle = '#4A382A'; ctx.lineWidth = 12; ctx.stroke();
    ctx.save(); ctx.clip();
    const cols = ['#7E4E9C', '#C1903F', '#4E7E9C', '#B05A45'];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
      ctx.fillStyle = cols[(r + c) % 4]; ctx.globalAlpha = 0.8;
      ctx.fillRect(wx - ww / 2 + c * (ww / 4), wy + r * (wh / 4), ww / 4, wh / 4);
    }
    ctx.restore();
    ctx.strokeStyle = '#0B080C'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(wx - ww / 2, wy + ww / 2); ctx.lineTo(wx - ww / 2, wy + wh); ctx.moveTo(wx + ww / 2, wy + ww / 2); ctx.lineTo(wx + ww / 2, wy + wh); ctx.stroke();
    ctx.beginPath(); ctx.arc(wx, wy + ww / 2, ww / 2, Math.PI, 0); ctx.stroke();
    // 십자가
    ctx.fillStyle = '#2B1E16'; ctx.fillRect(wx - 8, 40, 16, 100); ctx.fillRect(wx - 46, 70, 92, 14);
    // 의자 (아래쪽에 낮게)
    ctx.fillStyle = '#0A0708';
    [40, 800].forEach(function (x) {
      ctx.fillRect(x, 1210, 240, 22);
      ctx.fillRect(x + 12, 1232, 18, 54);
      ctx.fillRect(x + 210, 1232, 18, 54);
      ctx.fillRect(x + 12, 1160, 240, 14);
    });
    // 촛불
    [[180, 980], [250, 1010], [830, 1010], [900, 980]].forEach(function (c) {
      const cg = ctx.createRadialGradient(c[0], c[1], 2, c[0], c[1], 56);
      cg.addColorStop(0, 'rgba(255,200,120,.5)'); cg.addColorStop(1, 'rgba(255,200,120,0)');
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(c[0], c[1], 56, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFD98E'; ctx.beginPath(); ctx.ellipse(c[0], c[1], 6, 14, 0, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  } else if (s === 'cathedral') {
    ctx.save();
    const rg = ctx.createRadialGradient(540, 250, 20, 540, 250, 300);
    rg.addColorStop(0, 'rgba(230,216,255,.4)'); rg.addColorStop(1, 'rgba(230,216,255,0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(540, 250, 300, 0, Math.PI * 2); ctx.fill();
    // 장미창
    ctx.strokeStyle = '#3A3358'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(540, 250, 150, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(540, 250, 90, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * 2 / 12) * i;
      ctx.beginPath(); ctx.moveTo(540 + Math.cos(a) * 90, 250 + Math.sin(a) * 90);
      ctx.lineTo(540 + Math.cos(a) * 150, 250 + Math.sin(a) * 150); ctx.stroke();
    }
    ctx.fillStyle = '#8C6FC4'; ctx.globalAlpha = 0.55;
    for (let i = 0; i < 8; i++) {
      const a = (Math.PI * 2 / 8) * i;
      ctx.beginPath(); ctx.arc(540 + Math.cos(a) * 120, 250 + Math.sin(a) * 120, 22, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // 고딕 아치
    ctx.strokeStyle = 'rgba(58,51,88,.9)'; ctx.lineWidth = 12;
    [-60, 1000].forEach(function (x) {
      ctx.beginPath(); ctx.moveTo(x, 1300); ctx.lineTo(x, 470); ctx.quadraticCurveTo(x + 130, 190, x + 260, 470); ctx.lineTo(x + 260, 1300); ctx.stroke();
    });
    // 촛불
    [[150, 1120], [250, 1160], [840, 1160], [940, 1120]].forEach(function (c) {
      const cg = ctx.createRadialGradient(c[0], c[1], 2, c[0], c[1], 62);
      cg.addColorStop(0, 'rgba(255,220,170,.45)'); cg.addColorStop(1, 'rgba(255,220,170,0)');
      ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(c[0], c[1], 62, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFE7BB'; ctx.beginPath(); ctx.ellipse(c[0], c[1], 6, 15, 0, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  } else {
    ctx.save();
    const mg = ctx.createRadialGradient(884, 188, 10, 884, 188, 160);
    mg.addColorStop(0, 'rgba(234,246,255,.4)'); mg.addColorStop(1, 'rgba(234,246,255,0)');
    ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(884, 188, 160, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#E9F4FF'; ctx.beginPath(); ctx.arc(884, 188, 36, 0, Math.PI * 2); ctx.fill();
    // 나무
    ctx.strokeStyle = '#0A1210'; ctx.lineCap = 'round';
    ctx.lineWidth = 70; ctx.beginPath(); ctx.moveTo(700, H); ctx.bezierCurveTo(680, 900, 690, 620, 720, 500); ctx.stroke();
    ctx.lineWidth = 30; ctx.beginPath(); ctx.moveTo(700, 700); ctx.bezierCurveTo(600, 620, 480, 590, 380, 570); ctx.stroke();
    ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(705, 630); ctx.bezierCurveTo(820, 560, 920, 540, 1010, 520); ctx.stroke();
    ctx.lineWidth = 20; ctx.beginPath(); ctx.moveTo(710, 540); ctx.bezierCurveTo(640, 470, 600, 440, 540, 420); ctx.stroke();
    ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(715, 520); ctx.bezierCurveTo(790, 450, 840, 420, 900, 400); ctx.stroke();
    // 잎
    ctx.fillStyle = '#0A1A15';
    [[430, 470, 190, 100], [640, 400, 190, 100], [820, 440, 150, 80], [560, 350, 120, 70]].forEach(function (e) {
      ctx.beginPath(); ctx.ellipse(e[0], e[1], e[2], e[3], 0, 0, Math.PI * 2); ctx.fill();
    });
    // 리본
    [[470, 560], [860, 520], [560, 470]].forEach(function (r, i) {
      ctx.fillStyle = ['#C97C6B', '#7C93C9', '#7CC9A3'][i];
      ctx.fillRect(r[0] - 5, r[1], 10, 46);
      ctx.beginPath(); ctx.moveTo(r[0], r[1]); ctx.lineTo(r[0] - 14, r[1] + 14); ctx.lineTo(r[0], r[1] + 26); ctx.lineTo(r[0] + 14, r[1] + 14); ctx.closePath(); ctx.fill();
    });
    // 언덕
    ctx.fillStyle = '#08120E'; ctx.beginPath(); ctx.moveTo(0, 1120); ctx.bezierCurveTo(300, 1040, 700, 1080, W, 1020); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
    // 반딧불
    [[300, 760], [800, 700], [950, 820], [200, 880], [620, 640]].forEach(function (f) {
      const fg = ctx.createRadialGradient(f[0], f[1], 1, f[0], f[1], 18);
      fg.addColorStop(0, 'rgba(207,255,176,.7)'); fg.addColorStop(1, 'rgba(207,255,176,0)');
      ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(f[0], f[1], 18, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  }
  // 비네트
  const vg = ctx.createRadialGradient(W / 2, H * 0.44, W * 0.15, W / 2, H * 0.5, W * 0.78);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
}

function wrapLines(ctx, text, maxW, maxLines) {
  const chars = Array.from(String(text).replace(/\r/g, ''));
  const lines = [];
  let line = '';
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (ch === '\n') { lines.push(line); line = ''; if (lines.length >= maxLines) break; continue; }
    const test = line + ch;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line); line = ch;
      if (lines.length >= maxLines) break;
    } else line = test;
  }
  if (line && lines.length < maxLines) lines.push(line);
  if (lines.length >= maxLines) {
    const used = lines.join('').length;
    if (used < Array.from(String(text)).length) {
      let last = lines[maxLines - 1];
      while (last.length && ctx.measureText(last + '…').width > maxW) last = last.slice(0, -1);
      lines[maxLines - 1] = last + '…';
    }
  }
  return lines;
}

async function generateCert() {
  const W = 1080, H = 1350;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  try { await document.fonts.ready; } catch (e) {}
  const s = state.sanctuary;
  const pal = certPalette(s);
  drawCertBg(ctx, s, W, H);

  // 아바타
  let svg = buildAvatar(state.parts).replace('<svg ', '<svg width="960" height="1680" ');
  const blobSvg = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blobSvg);
  let img = null;
  try { img = await loadImage(url); } catch (e) { img = null; }
  if (img) {
    const h = 700, w = h * (320 / 560);
    const x = (W - w) / 2, y = 205;
    ctx.save();
    const glow = ctx.createRadialGradient(W / 2, y + h * 0.62, 20, W / 2, y + h * 0.62, 330);
    glow.addColorStop(0, 'rgba(255,246,225,.20)'); glow.addColorStop(1, 'rgba(255,246,225,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(W / 2, y + h * 0.62, 330, 0, Math.PI * 2); ctx.fill();
    ctx.drawImage(img, x, y, w, h);
    ctx.restore();
  }
  URL.revokeObjectURL(url);

  // 헤더
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(255,255,255,.82)';
  ctx.font = '700 22px "Bebas Neue", "Pretendard Variable", sans-serif';
  ctx.letterSpacing = '4px';
  ctx.fillText('KOONGKOONG PLAYGROUND', 74, 96);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(255,255,255,.6)';
  ctx.font = '600 22px "Pretendard Variable", sans-serif';
  ctx.fillText('beathousemusic.today', W - 74, 96);
  ctx.textAlign = 'left';
  ctx.letterSpacing = '0px';

  // 성지 라벨
  ctx.fillStyle = pal.a;
  ctx.font = '700 22px "Bebas Neue", "Pretendard Variable", sans-serif';
  ctx.letterSpacing = '3px';
  ctx.fillText(SANCTUARIES[s].kicker, 74, 150);
  ctx.letterSpacing = '0px';

  // 닉네임
  const nick = ($('#ksNick').value || '').trim() || T('익명의 순례자', 'Anonymous pilgrim');
  let size = 58;
  ctx.font = '800 ' + size + 'px "Pretendard Variable", "Apple SD Gothic Neo", sans-serif';
  while (ctx.measureText(nick).width > W - 150 && size > 30) {
    size -= 2; ctx.font = '800 ' + size + 'px "Pretendard Variable", "Apple SD Gothic Neo", sans-serif';
  }
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(nick, 74, 995);

  // 구분선
  ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(74, 1032); ctx.lineTo(W - 74, 1032); ctx.stroke();

  // 소원글
  const msg = ($('#ksMsg').value || '').trim() || T('여기에 내 소원이 걸립니다. 성지를 고르고 마음을 적어 보세요.', 'Your wish hangs here. Choose a sanctuary and write what is on your mind.');
  const fs = cpLen(msg) > 170 ? 27 : 31;
  const lh = cpLen(msg) > 170 ? 40 : 46;
  ctx.font = '400 ' + fs + 'px "Pretendard Variable", "Apple SD Gothic Neo", sans-serif';
  ctx.fillStyle = 'rgba(242,242,244,.9)';
  const lines = wrapLines(ctx, msg, W - 150, 6);
  lines.forEach(function (ln, i) { ctx.fillText(ln, 74, 1084 + i * lh); });

  // 푸터
  ctx.fillStyle = 'rgba(255,255,255,.45)';
  ctx.font = '600 20px "Pretendard Variable", sans-serif';
  const d = new Date();
  const stamp = d.getFullYear() + '.' + String(d.getMonth() + 1).padStart(2, '0') + '.' + String(d.getDate()).padStart(2, '0');
  ctx.fillText(stamp + '  ·  ' + T('쿵미니게임 05', 'KOONG MINI GAMES 05') + '  ·  ' + T(SANCTUARIES[s].itemKo, SANCTUARIES[s].itemEn), 74, H - 62);
  ctx.textAlign = 'right';
  ctx.fillStyle = pal.a;
  ctx.font = '700 22px "Bebas Neue", "Pretendard Variable", sans-serif';
  ctx.fillText(T('내 옷으로, 내 소원을', 'IN MY OWN CLOTHES, MY OWN WISH'), W - 74, H - 62);
  ctx.textAlign = 'left';

  const dataUrl = cv.toDataURL('image/png');
  const blob = await new Promise(function (res) { cv.toBlob(function (b) { res(b); }, 'image/png'); });
  return { dataUrl: dataUrl, blob: blob, width: W, height: H, bytes: blob ? blob.size : 0 };
}

async function downloadCert() {
  const btn = $('#ksCert');
  if (btn) { btn.disabled = true; }
  try {
    const out = await generateCert();
    const url = out.blob ? URL.createObjectURL(out.blob) : out.dataUrl;
    const a = document.createElement('a');
    const d = new Date();
    const stamp = d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
    a.href = url;
    a.download = 'koong-wish-' + state.sanctuary + '-' + stamp + '.png';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { if (out.blob) URL.revokeObjectURL(url); }, 8000);
    toast(T('인증샷 PNG를 저장했어요. 다운로드 폴더를 확인해 주세요.', 'Photo card saved. Check your downloads.'));
  } catch (err) {
    console.error('[cert] failed', err);
    toast(T('인증샷을 만들지 못했어요. 잠시 뒤 다시 시도해 주세요.', 'Could not build the photo card. Please try again.'), true);
  } finally {
    if (btn) btn.disabled = false;
  }
}

/* ---------- 3D 성지 ---------- */
async function init3D() {
  const mount = $('#ks3d'), stage = $('#ksStage');
  if (!mount || !stage) return;
  try {
    const mod = await import('./kfashion-3d.js?v=20261204k');
    const api = mod.createSanctuary3D({
      host: stage,
      mount: mount,
      stick: $('#ksStick'),
      stickNub: $('#ksStickNub'),
      palette: { SKINS: SKINS, FURS: FURS, TOPS: TOPS, BOTTOMS: BOTTOMS, SHOES: SHOES, HATS: HATS, GLASSES: GLASSES, BAGS: BAGS, HAIR_COLORS: HAIR_COLORS, HAIRS: HAIRS, SPECIES: SPECIES, FACES: FACES, DEFAULTS: DEFAULTS, PATTERNS: PATTERNS },
      getParts: function () { return state.parts; },
      lang: LANG,
      onPick: function (it) { audio.unlock(); openWish(it); },
      onRitual: function (key) { doRitual(key); },
      onAmbient: function (nick) {
        toast(T((nick || '이 순례자') + '님은 그냥 산책 중이에요. 소원이 걸린 사람을 눌러 보세요.', (nick || 'This pilgrim') + ' is just strolling by. Tap someone with a wish.'));
      },
      onNearSpot: function (near) {
        const b = $('#ksSpotBtn');
        if (b) b.classList.toggle('is-near', !!near);
      },
      onEnter: function () { renderRitualButton(); }
    });
    state.s3d = api;
    stage.classList.add('is-3d');
    stage.classList.toggle('is-touch', window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window);
    api.setParts(state.parts);
    api.setSanctuary(state.sanctuary);
    api.setWishes(currentItems(), state.myIds);
    renderRitualButton();
    const hint = $('#ksHint');
    if (hint) setTimeout(function () { hint.classList.add('is-off'); }, 7500);
    window.KOONG_KS_3D = api;
  } catch (err) {
    console.warn('[ks3d] disabled', err);
    state.s3dError = err;
    stage.classList.add('is-3d-failed');
    renderStageObjects();
  }
}

/* ---------- 초기화 ---------- */
function bind() {
  $$('.ks-tab').forEach(function (b) {
    b.addEventListener('click', function () {
      audio.unlock();
      setSanctuary(b.dataset.sanctuaryBtn);
      const top = $('#ksPlay');
      if (top && window.scrollY > top.offsetTop + 40) window.scrollTo({ top: top.offsetTop - 70, behavior: 'smooth' });
    });
  });
  const rows = $('#ksRows');
  if (rows) rows.addEventListener('click', function (e) {
    const b = e.target.closest('.ks-chip');
    if (!b) return;
    const key = b.dataset.row, idx = Number(b.dataset.idx);
    if (!key || !Number.isFinite(idx)) return;
    state.parts[key] = idx;
    if (key === 'species') {
      const s = SPECIES[idx];
      if (s && idx > 0) state.parts.pattern = s.pattern || 0;
      renderStudio();
    }
    applyAvatar();
    const nb = document.querySelector('.ks-chip[data-row="' + key + '"][data-idx="' + idx + '"]');
    if (nb) { try { nb.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e2) {} }
  });
  const rnd = $('#ksRandom');
  if (rnd) rnd.addEventListener('click', function () {
    const next = {};
    next.species = Math.floor(Math.random() * SPECIES.length);
    if (next.species > 0) next.pattern = SPECIES[next.species].pattern || 0;
    ROWS.forEach(function (row) {
      if (row.key === 'species' || row.key === 'pattern') return;
      if (rowHidden(row, next)) return;
      next[row.key] = Math.floor(Math.random() * rowItems(row, next).length);
    });
    ['hat', 'glasses', 'bag'].forEach(function (k) {
      const row = ROWS.find(function (r) { return r.key === k; });
      if (row && Math.random() < 0.35) next[k] = row.items.length - 1;
    });
    state.parts = Object.assign({}, DEFAULTS, next);
    renderStudio();
    applyAvatar();
    toast(T('랜덤 K-룩을 입혔어요.', 'Random K-look applied.'));
  });
  const reset = $('#ksReset');
  if (reset) reset.addEventListener('click', function () {
    state.parts = Object.assign({}, DEFAULTS);
    renderStudio();
    applyAvatar();
    toast(T('처음 코디로 돌아왔어요.', 'Back to the first look.'));
  });
  const sound = $('#ksSound');
  if (sound) sound.addEventListener('click', function () {
    const on = !audio.enabled;
    audio.setEnabled(on);
    sound.setAttribute('aria-pressed', on ? 'true' : 'false');
    sound.textContent = on ? '🔊' : '🔇';
  });
  const refresh = function () {
    audio.unlock();
    loadWishes(state.sanctuary, { force: true });
    toast(T('소원함을 새로 불러오는 중이에요.', 'Refreshing the wish box.'));
  };
  ['#ksRefresh', '#ksRefresh2'].forEach(function (sel) { const b = $(sel); if (b) b.addEventListener('click', refresh); });
  const objs = $('#ksObjs');
  if (objs) objs.addEventListener('click', function (e) {
    const b = e.target.closest('.ks-obj');
    if (!b || b.dataset.idx == null) return;
    openWish(currentItems()[Number(b.dataset.idx)]);
  });
  const board = $('#ksBoard');
  if (board) board.addEventListener('click', function (e) {
    const retry = e.target.closest('[data-retry]');
    if (retry) { loadWishes(state.sanctuary, { force: true }); return; }
    const card = e.target.closest('.ks-card');
    if (!card) return;
    const id = card.dataset.wish;
    const items = currentItems();
    const it = items.find(function (x) { return String(x.id) === String(id); });
    if (it) openWish(it);
  });
  const modal = $('#ksModal');
  if (modal) {
    modal.addEventListener('click', function (e) { if (e.target === modal) closeWish(); });
    $('#ksModalClose').addEventListener('click', closeWish);
  }
  const pray = $('#ksPray');
  if (pray) pray.addEventListener('click', function () { reactToWish('candle'); });
  const laugh = $('#ksLaugh');
  if (laugh) laugh.addEventListener('click', function () { reactToWish('laugh'); });
  const heart = $('#ksHeart');
  if (heart) heart.addEventListener('click', function () { reactToWish('heart'); });
  const ritual = $('#ksRitual');
  if (ritual) ritual.addEventListener('click', function () { doRitual(state.sanctuary); });
  const spot = $('#ksSpotBtn');
  if (spot) spot.addEventListener('click', function () { audio.unlock(); openQuickWish(); });
  const quick = $('#ksQuick');
  if (quick) {
    quick.addEventListener('click', function (e) { if (e.target === quick) closeQuickWish(); });
    const qc = $('#ksQuickClose');
    if (qc) qc.addEventListener('click', closeQuickWish);
    const qf = $('#ksQuickForm');
    if (qf) qf.addEventListener('submit', submitQuick);
    ['#ksQuickNick', '#ksQuickMsg'].forEach(function (sel) {
      const el = $(sel);
      if (el) el.addEventListener('input', refreshQuickCounters);
    });
    const qt = $('#ksQuickTags');
    if (qt) qt.addEventListener('click', function (e) {
      const b = e.target.closest('.ks-tag');
      if (!b) return;
      state.quickTag = b.dataset.tag || 'wish';
      $$('.ks-tag', qt).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    closeWish();
    closeQuickWish();
  });
  const form = $('#ksForm');
  if (form) form.addEventListener('submit', postWish);
  const nick = $('#ksNick'), msg = $('#ksMsg');
  [nick, msg].forEach(function (el) { if (el) el.addEventListener('input', updateCounters); });
  const tags = $('#ksTags');
  if (tags) tags.addEventListener('click', function (e) {
    const b = e.target.closest('.ks-tag');
    if (!b) return;
    state.tag = b.dataset.tag;
    $$('.ks-tag', tags).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
  });
  const cert = $('#ksCert');
  if (cert) cert.addEventListener('click', downloadCert);
  document.addEventListener('koong:lang', function () {
    renderStudio();
    renderLook();
    renderRitualButton();
    renderStageObjects();
    syncNewYearChips();
    if (state.s3d) state.s3d.setWishes(currentItems(), state.myIds);
    renderBoard();
    updateBoardMeta();
    const m = SANCTUARIES[state.sanctuary];
    const k = $('#ksStageKicker'), n = $('#ksStageName'), it = $('#ksStageItem');
    if (k) k.textContent = m.kicker;
    if (n) n.textContent = T(m.ko, m.en);
    if (it) it.textContent = T('소원 아이템 · ', 'Wish object · ') + T(m.itemKo, m.itemEn);
    if ($('#ksComposeSub')) $('#ksComposeSub').textContent = T(m.subKo, m.subEn);
    if ($('#ksPostLabel')) $('#ksPostLabel').textContent = ITEM_ICON[state.sanctuary] + ' ' + T(m.postKo, m.postEn);
    $$('[data-ko-placeholder]').forEach(function (el) {
      el.placeholder = el.getAttribute(LANG() === 'en' ? 'data-en-placeholder' : 'data-ko-placeholder') || '';
    });
    document.documentElement.lang = LANG();
  });
  document.addEventListener('pointerdown', function once() {
    audio.unlock();
    document.removeEventListener('pointerdown', once);
  });
}

function init() {
  const sound = $('#ksSound');
  if (sound) { sound.setAttribute('aria-pressed', state.sound ? 'true' : 'false'); sound.textContent = state.sound ? '🔊' : '🔇'; }
  renderStudio();
  applyAvatar();
  bind();
  $$('[data-ko-placeholder]').forEach(function (el) {
    el.placeholder = el.getAttribute(LANG() === 'en' ? 'data-en-placeholder' : 'data-ko-placeholder') || '';
  });
  setSanctuary('temple');
  syncNewYearChips();
  updateCounters();
  renderRitualButton();
  setInterval(function () {
    refreshPostState();
    const q = $('#ksQuick');
    if (q && !q.hidden) refreshQuickState();
  }, 500);
  initDb();
  init3D();
}

window.KOONG_KS = {
  get state() { return state; },
  setSanctuary: setSanctuary,
  generateCert: generateCert,
  downloadCert: downloadCert,
  buildAvatar: buildAvatar,
  decodeParts: decodeParts,
  currentItems: currentItems,
  loadWishes: loadWishes,
  openWishAt: function (i) { openWish(currentItems()[i]); },
  setParts: function (p) { state.parts = Object.assign({}, DEFAULTS, p); renderStudio(); applyAvatar(); },
  ritual: doRitual,
  openQuickWish: openQuickWish,
  version: '3.0.0'
};

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
