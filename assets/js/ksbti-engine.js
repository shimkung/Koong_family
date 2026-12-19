/* ============================================================================
   K-SBTI 생존유형 테스트 — 엔진 (KR / EN)
   tests/ksbti-survival-test.html 전용.
   12문항 · 4지선다 · 결과 12유형 · 5축 능력치 레이더 · 결과 카드 PNG
   선택지마다 주 유형 2점 + 함께 어울리는 유형 1점, 다섯 축 능력치는 고른 답에서 계산.
   모든 계산은 브라우저 안에서만 이루어집니다.
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- 1) 유형 ---------- */
  var ORDER = ['ctrl', 'gogo', 'zzzz', 'egen', 'teto', 'solo', 'poor', 'chill', 'boss', 'monk', 'fake', 'lover'];

  /* 다섯 축: c 통제 · e 폭발 · s 사교 · p 계획 · m 멘탈 */
  var AXIS = [
    { k: 'c', ko: '통제', en: 'CONTROL' },
    { k: 'e', ko: '폭발', en: 'ENERGY' },
    { k: 's', ko: '사교', en: 'SOCIAL' },
    { k: 'p', ko: '계획', en: 'PLAN' },
    { k: 'm', ko: '멘탈', en: 'GRIT' }
  ];

  var TYPES = {
    ctrl: {
      code: 'CTRL',
      tint: '#6FE7FF',
      ax: { c: 2, p: 2, e: -1, s: 0, m: 1 },
      ko: {
        name: '통제광',
        epithet: '연말 총무 · 계획이 곧 안정',
        role: '날짜와 자리를 먼저 정하는 사람',
        quote: '괜찮다고 했지, 포기했다고는 안 했어.',
        body: [
          '당신은 판이 흐려지는 순간을 견디지 못합니다. 여덟 명이 각자 다른 날짜를 말하는 단톡방에서 투표 링크를 만들고, 반나절이 지나도 결론이 안 나면 혼자 확정합니다. 그때 “왜 또 나야” 싶은 생각은 잠깐이고, 정리가 끝나면 마음이 편해집니다. 사심이 아니라 <strong>불확실함이 몸에 안 맞는 것</strong>입니다.',
          '그래서 어딜 가나 총무를 맡습니다. 송년회 예약, 회비, 선물, 좌석. 아무도 시키지 않았지만 아무도 안 하면 결국 당신이 합니다. 문제는 그 “결국”이 열두 달 내내 반복되면서, 당신이 없으면 아무것도 안 돌아가는 구조를 스스로 만들어 버린다는 것입니다. 그리고 그 구조는 당신이 아픈 날에도 그대로 남아 있습니다.',
          '당신의 통제는 남을 이기려는 게 아니라 <strong>내일이 오늘처럼 굴러가게 하려는 장치</strong>입니다. 한 번만, 아무것도 정하지 않은 하루를 보내 보세요. 세상이 안 무너지는 걸 확인하면 그게 당신에게 필요한 두 번째 안전장치입니다.'
        ],
        plus: ['정해지지 않은 것을 정해 버리는 실행력', '눈에 안 보이는 일을 먼저 치운다', '약속을 안 깨는 신뢰'],
        minus: ['“내가 안 하면” 하고 다 떠안는 버릇', '위임했다가 결국 다시 고치는 습관', '남의 느린 속도에 말투가 차가워짐'],
        match: 'chill',
        matchNote: '당신이 짠 계획을 웃으면서 지켜 주는 사람',
        rival: 'solo',
        rivalNote: '정해 둔 것도 마지막 순간에 뒤집는 사람'
      },
      en: {
        name: 'The Controller',
        epithet: 'Year-end organiser · a plan is a place to stand',
        role: 'The one who picks the date and the seat',
        quote: 'I said it was fine. I never said I gave up.',
        body: [
          'You cannot sit inside a blur. In a group chat of eight people naming eight different dates, you build the poll, and when half a day passes with no answer you decide by yourself. The “why me again” lasts a moment; once it is organised, you feel settled. It is not ambition — <strong>uncertainty just does not fit your body</strong>.',
          'So you end up running things everywhere: the dinner booking, the shared bill, the presents, the seating. Nobody asked, but if nobody does it, it lands on you. The trouble is that this “it lands on me” repeats all year and builds a structure in which nothing moves without you — a structure that stays exactly the same on the day you are ill.',
          'Your control is not about beating people; it is <strong>the device that makes tomorrow run like today</strong>. Just once, leave a day with nothing decided. When the world does not collapse, you will have found your second safety net.'
        ],
        plus: ['The drive to settle what is unsettled', 'Clearing the work nobody sees', 'Trust built by never breaking a promise'],
        minus: ['Carrying it all because “it will not get done otherwise”', 'Delegating and then quietly redoing it', 'A tone that cools when others move slowly'],
        match: 'chill',
        matchNote: 'the one who keeps your plan with a smile',
        rival: 'solo',
        rivalNote: 'the one who overturns a settled plan at the last minute'
      }
    },

    gogo: {
      code: 'GOGO',
      tint: '#FF7A45',
      ax: { c: 1, e: 2, s: 1, p: -2, m: 0 },
      ko: {
        name: '급발진',
        epithet: '연말 지름신 · 고민 3초',
        role: '“일단 가자”를 먼저 말하는 사람',
        quote: '고민 3초, 결제 1초, 후회는 내일.',
        body: [
          '당신은 생각보다 손이 먼저 나갑니다. 좋아 보이면 일단 예약하고, 재미있을 것 같으면 일단 삽니다. 후회도 빠르지만 회복도 빠릅니다. 다음 날이면 그 물건을 쓸모 있게 만드는 방법을 이미 찾아 두었습니다. 사람들은 당신이 가벼운 줄 알지만, 실제로는 <strong>움직이면서 배우는 쪽</strong>입니다.',
          '그래서 판이 벌어지는 자리의 첫 문은 대개 당신이 엽니다. 다만 벌려 놓은 일의 절반은 옆 사람 몫으로 남습니다. 마무리가 필요할 때쯤이면 이미 다른 재미를 찾아 나선 뒤입니다. 취소되지 않은 약속, 안 쓰는 정기 구독, 열두 개의 단톡방이 당신의 12월입니다.',
          '당신의 속도는 고칠 문제가 아니라 쓸 곳이 있는 힘입니다. 다만 한 번만, 결제 버튼 앞에서 30초를 세어 보세요. 안 사도 되는 것이 거의 다 걸러집니다. 그 30초만으로도 1월의 당신이 고마워합니다.'
        ],
        plus: ['일단 시작해 버리는 힘', '어색한 판을 데우는 재주', '실패해도 다음을 기대하게 만드는 체력'],
        minus: ['고민 없이 지른 것들의 결제일', '벌여 놓고 마무리는 남에게', '흥분하면 말이 빨라져 남을 놓침'],
        match: 'ctrl',
        matchNote: '당신이 벌인 일을 조용히 치워 주는 짝',
        rival: 'zzzz',
        rivalNote: '당신의 속도에 아무 반응도 안 하는 사람'
      },
      en: {
        name: 'The Sprinter',
        epithet: 'Year-end impulse · three seconds of doubt',
        role: 'The one who says “let’s just go”',
        quote: 'Three seconds thinking, one second paying, regret tomorrow.',
        body: [
          'Your thinking arrives after your moving. If it looks good, you book it; if it sounds fun, you buy it. Regret comes fast and recovery comes faster — by the next morning you have already found a use for the thing. People read you as light, but you are actually <strong>the kind who learns while moving</strong>.',
          'So the first door at every gathering is usually opened by you. Half of what you open, though, stays with whoever is standing next to you. When finishing is needed you have already found the next interesting thing. The subscriptions you never cancel and the twelve group chats are your December.',
          'Your speed is not a flaw but a force that needs somewhere to go. Just once, count thirty seconds in front of the payment button. Almost everything you do not need filters itself out, and January-you will be grateful.'
        ],
        plus: ['The power to simply begin', 'Turning an awkward room into a room', 'Stamina that expects the next thing after a failure'],
        minus: ['The billing date for whatever you bought at 1 a.m.', 'Starting things other people must finish', 'Talking faster than the person you are talking to'],
        match: 'ctrl',
        matchNote: 'the one who quietly clears what you started',
        rival: 'zzzz',
        rivalNote: 'the one who gives your speed no reaction at all'
      }
    },

    zzzz: {
      code: 'ZZZZ',
      tint: '#93A1B0',
      ax: { c: -1, e: -2, s: -2, p: -1, m: 2 },
      ko: {
        name: '방전시체',
        epithet: '12월 누움형 · 충전이 취미',
        role: '답장이 늦지만 마음은 순한 사람',
        quote: '안 읽은 게 아니라, 읽고 나서 안 답한 거야.',
        body: [
          '당신은 에너지가 없어서가 아니라 <strong>에너지를 아껴 쓰는</strong> 쪽입니다. 알림은 쌓이고, 결론이 나면 알려 달라고 마음속으로 말한 뒤 다시 눕습니다. 급하지 않은 일에 끌려가지 않는 재주가 있고, 그 덕분에 남들이 다 흥분할 때 혼자만 조용합니다. 그 조용함을 사람들은 무관심으로 오해합니다.',
          '답장을 못 한 채 사흘이 지나면 이제는 사과할 말을 고민하다가 더 못 보냅니다. 마음은 이미 여러 번 갔는데 말이 안 나옵니다. 미루는 게 귀찮아서가 아니라, <strong>한 번 붙잡으면 제대로 해야 한다는 부담</strong>이 먼저 오기 때문입니다.',
          '당신의 느린 속도는 힘이 빠진 게 아니라 낮은 기어로 오래 가는 방식입니다. 다만 기어를 올려야 하는 날에는 알림을 하나만 켜 두세요. 당신의 답을 기다리는 사람이, 생각보다 오래 기다리고 있습니다.'
        ],
        plus: ['남의 급함에 휘둘리지 않는 평정', '판을 키우지 않는 조용함', '혼자서도 잘 노는 능력'],
        minus: ['읽고 안 답한 카톡의 무게', '시작만 하면 되는데 시작을 안 함', '“괜찮아”라고 눕는 버릇'],
        match: 'gogo',
        matchNote: '재촉하지 않고 손을 잡아 끌어 주는 짝',
        rival: 'ctrl',
        rivalNote: '하루에도 몇 번씩 당신을 깨우는 사람'
      },
      en: {
        name: 'The Flat Battery',
        epithet: 'December mode: lying down · charging is a hobby',
        role: 'Slow to reply, soft at heart',
        quote: 'I did not leave it unread. I read it and did not answer.',
        body: [
          'It is not that you have no energy — you <strong>budget</strong> it. Notifications stack up, you tell them silently that they can let you know when it is decided, and you lie back down. You have a talent for not being dragged into things that are not urgent, which is why you are the calm one while everyone else is excited. People misread that calm as indifference.',
          'Three days pass without a reply, and now you are composing an apology instead of an answer. Your heart has gone there many times; the words will not come. It is not laziness — <strong>the weight of doing it properly once you start</strong> arrives first.',
          'Your low speed is not a drained battery; it is a low gear that runs a long way. On the days you need a higher gear, switch on one notification only. The person who does not know you are not answering is the most worried person in the room.'
        ],
        plus: ['Calm that nobody else’s hurry can move', 'A quietness that does not inflate things', 'Being perfectly good company alone'],
        minus: ['The weight of the messages you read and did not answer', 'Everything is ready except the start', 'Saying “I’m fine” and lying down'],
        match: 'gogo',
        matchNote: 'the one who takes your hand instead of hurrying you',
        rival: 'ctrl',
        rivalNote: 'the one who wakes you several times a day'
      }
    },

    egen: {
      code: 'EGEN',
      tint: '#FF9ED2',
      ax: { c: -1, e: -1, s: 2, p: 0, m: 2 },
      ko: {
        name: '감성 에겐',
        epithet: '연말 다정러 · 마음을 먼저 읽는 사람',
        role: '“괜찮아?”를 먼저 묻는 사람',
        quote: '괜찮아? 세 번 물어보고, 정작 내 얘기는 못 했어.',
        body: [
          '당신은 목소리 톤이 어제와 다르면 먼저 알아챕니다. 새벽 한 시에 온 “나 요즘 좀 힘들어”에 이미 이불 밖으로 나왔을 겁니다. 모임에서는 아무도 앉지 않은 자리에 앉습니다. 대신 갈등은 피하는 쪽입니다. 불편한 말을 삼키고, 삼킨 걸 잊은 척하다가 혼자 새벽에 정리합니다.',
          '그래서 사람들은 당신에게 기댑니다. 다만 기대는 사람이 많아질수록 당신의 몫이 늘어납니다. 거절을 못 해서가 아니라, 거절하는 순간 그 사람이 상처받을 얼굴이 먼저 그려지기 때문입니다. 그 얼굴을 상상하지 않아도 되는 연습이 필요합니다.',
          '당신의 다정함은 약함이 아니라 <strong>관계를 오래 쓰는 방식</strong>입니다. 다만 다정함을 나눠 주는 목록에 자기 이름을 한 줄 넣어 두세요. 12월의 당신은 늘 그 줄이 비어 있습니다.'
        ],
        plus: ['말하지 않은 것을 알아채는 감수성', '분위기를 부드럽게 만드는 힘', '사람을 오래 기억하는 마음'],
        minus: ['싫다는 말 대신 “괜찮아요”를 고름', '남의 기분을 대신 짊어짐', '서운함이 한참 뒤에 한꺼번에 터짐'],
        match: 'teto',
        matchNote: '당신이 삼킨 말을 대신 꺼내 주는 사람',
        rival: 'fake',
        rivalNote: '당신의 진심을 몇 줄로 요약해 버리는 사람'
      },
      en: {
        name: 'The Soft One',
        epithet: 'Year-end warmth · the one who ties the knot',
        role: 'The one who asks “are you okay?” first',
        quote: 'I asked if you were okay three times. I never said how I was.',
        body: [
          'You notice when a voice is not the voice from yesterday. A 1 a.m. message saying things are hard has you out of bed already, and at a party you sit in the empty seat nobody wanted. Conflict, though, you avoid: you swallow the uncomfortable line, pretend you forgot it, and sort it out alone at dawn.',
          'So people lean on you. The more who lean, the bigger your share, and it is not that you cannot refuse — it is that you can already see their face if you did. Practising not imagining that face is the work.',
          'Your warmth is not weakness; it is <strong>how you make relationships last</strong>. Just put your own name on the list of people you are kind to. In December that line is always the empty one.'
        ],
        plus: ['Sensitivity that catches what was not said', 'Making a room softer', 'Remembering people for a long time'],
        minus: ['Choosing “I’m fine” over “I don’t want to”', 'Carrying other people’s moods', 'Hurt arriving all at once, much later'],
        match: 'teto',
        matchNote: 'the one who says the thing you swallowed',
        rival: 'fake',
        rivalNote: 'the one who summarises your sincerity into two lines'
      }
    },

    teto: {
      code: 'TETO',
      tint: '#FFC75A',
      ax: { c: 2, e: 2, s: 1, p: 0, m: 0 },
      ko: {
        name: '직진 테토',
        epithet: '연말 직진러 · 말이 곧 행동',
        role: '돌려 말하지 않는 사람',
        quote: '돌려 말하면 못 알아. 그래서 더 아픈 말도 해.',
        body: [
          '당신은 오늘 할 말을 내일로 넘기지 않습니다. 좋으면 좋다고, 싫으면 싫다고 말합니다. 그 솔직함이 사람을 편하게 만들 때도 있고, 한 번에 관계를 정리할 때도 있습니다. 대신 뒤끝이 없어서 화내고 나면 잊습니다. 다만 당신이 잊은 그 말을, 상대는 아직 기억하고 있습니다.',
          '그래서 당신 곁에는 말을 아끼는 사람이 남기 어렵고, 대신 일이 빨리 굴러갑니다. 연말 모임은 당신이 오겠다고 하면 진짜 열립니다. 결정을 미루는 사람을 보면 손이 근질거리고, 결국 당신이 정합니다.',
          '당신의 직진은 배려가 없어서가 아니라 <strong>돌려 말할 시간이 아깝기 때문</strong>입니다. 같은 말 앞에 “괜찮아?” 한 마디만 붙이면 그 말이 훨씬 멀리 갑니다.'
        ],
        plus: ['필요한 순간에 앞에 서는 결단', '말과 행동이 같은 신뢰', '감정이 오래 남지 않아 빨리 회복'],
        minus: ['배려를 빼먹은 한마디', '회피하는 사람을 견디지 못함', '화가 올라오면 말이 먼저 나감'],
        match: 'egen',
        matchNote: '당신의 말투를 사람 말로 번역해 주는 짝',
        rival: 'zzzz',
        rivalNote: '세 번 물어도 “음…”만 하는 사람'
      },
      en: {
        name: 'The Straight-Shooter',
        epithet: 'Year-end directness · words that become actions',
        role: 'The one who does not talk around it',
        quote: 'If you go around it, I will miss it. So I say the sharp thing too.',
        body: [
          'You do not move today’s sentence to tomorrow. Good is good, no is no. That honesty sometimes makes people comfortable and sometimes ends a relationship in one go. You carry no grudge — you get angry and then forget — and the other person is still remembering the part you forgot.',
          'So the people who stay near you are rarely the ones who hold their words, and things move fast. The year-end dinner really happens because you said you would come. Watching someone postpone a decision makes your hands itch, so you decide.',
          'Your directness is not a lack of care; it is that <strong>talking around it costs time you do not want to spend</strong>. Put one “are you okay?” in front of the same sentence and it travels much further.'
        ],
        plus: ['Standing in front when it counts', 'Trust built by words matching actions', 'Feelings that do not linger, so recovery is quick'],
        minus: ['The one line that skipped the care', 'No patience for people who dodge', 'Anger that speaks before you do'],
        match: 'egen',
        matchNote: 'the one who translates your tone into human',
        rival: 'zzzz',
        rivalNote: 'the one who answers “mm…” three times'
      }
    },

    solo: {
      code: 'SOLO',
      tint: '#B9A0FF',
      ax: { c: 1, e: -1, s: -2, p: 1, m: 2 },
      ko: {
        name: '고독한 마이웨이',
        epithet: '연말 혼자여도 괜찮은 사람',
        role: '자기 리듬을 지키는 사람',
        quote: '약속 취소됐대. 슬픈데 왜 이렇게 편하지.',
        body: [
          '당신은 사람이 싫어서 혼자 있는 게 아니라, <strong>혼자 있는 시간이 있어야 사람을 견딥니다</strong>. 연말 모임 세 개를 나가면 반드시 하루를 통째로 비웁니다. 그 하루에 아무것도 안 해도 됩니다. 아무것도 안 하는 시간이 당신에게는 가장 생산적인 충전입니다.',
          '그래서 연락이 뜸해도 마음이 멀어진 건 아닙니다. 다만 그걸 설명하지 않기 때문에, 상대는 멀어진 것으로 읽습니다. 약속이 취소되면 서운한 대신 편안함이 먼저 오고, 그 사실이 조금 미안해집니다.',
          '당신의 거리는 냉담함이 아니라 <strong>관계의 수명을 늘리는 방식</strong>입니다. 다만 한 사람에게는 “연락이 없어도 괜찮다”고 말해 두세요. 그 한마디가 당신에게도 휴식을 줍니다.'
        ],
        plus: ['혼자서 회복하는 힘', '남에게 기대지 않고 세우는 기준', '필요 없는 일은 안 한다는 절제'],
        minus: ['도움을 청하는 데 서툶', '연락이 끊기면 진짜 끊김', '마음의 문이 늦게 열림'],
        match: 'monk',
        matchNote: '말 없이 옆에 있어도 되는 사람',
        rival: 'ctrl',
        rivalNote: '당신의 하루에 일정을 채워 넣는 사람'
      },
      en: {
        name: 'The Lone Wolf',
        epithet: 'Fine on your own at year-end too',
        role: 'The one who keeps their own rhythm',
        quote: 'They cancelled. I am sad — so why do I feel so relieved?',
        body: [
          'You are not alone because you dislike people; you <strong>need alone time in order to stand people</strong>. Three year-end dinners and you will empty a whole day afterwards, and doing nothing in it is the point. For you, unproductive time is the most productive charge there is.',
          'So a quiet week does not mean you have drifted. You simply never explain it, and the other person reads it as distance. When a plan is cancelled, relief arrives before disappointment, and that makes you a little sorry.',
          'Your distance is not coldness; it is <strong>how you extend the life of a relationship</strong>. Tell one person that silence is fine. That sentence gives you rest as well.'
        ],
        plus: ['Recovering alone', 'Standards you set without leaning on anyone', 'The restraint not to do what is unnecessary'],
        minus: ['Asking for help is the hard part', 'A gap in contact becomes a real gap', 'The door opens late'],
        match: 'monk',
        matchNote: 'the one who can sit in the same room in silence',
        rival: 'ctrl',
        rivalNote: 'the one who fills your empty day with plans'
      }
    },

    poor: {
      code: 'POOR',
      tint: '#7CFFB2',
      ax: { c: -2, e: 1, s: 1, p: -2, m: 1 },
      ko: {
        name: '해맑은 텅장요정',
        epithet: '연말 결산에서도 웃는 사람',
        role: '돈보다 사람을 먼저 보는 사람',
        quote: '잔액 3,000원인데 선물은 다 샀어.',
        body: [
          '당신의 지갑은 계획이 아니라 마음으로 열립니다. 친구가 힘들어 보이면 밥을 사고, 생일이면 예산보다 큰 선물을 고릅니다. 결제할 때는 미소가 있고, 문자를 열 때만 표정이 굳습니다. 그래도 다음 달이면 또 그럽니다.',
          '당신은 돈으로 사람을 재지 않습니다. 그 점은 정말 좋은 성격입니다. 문제는 그 좋은 성격의 청구서가 매달 25일쯤 도착한다는 것. 예산이라는 단어가 낯설고, “이 정도는 괜찮겠지”의 기준이 남들보다 넓습니다.',
          '당신의 해맑음은 낭비가 아니라 <strong>아낌없이 주는 방식</strong>입니다. 다만 주는 목록과 쓰는 목록을 한 장에 적어 보세요. 종이 한 장이면 1월의 당신이 덜 놀랍니다.'
        ],
        plus: ['아끼지 않고 베푸는 손', '돈으로 사람을 재지 않음', '쓰고 나서 오래 후회하지 않는 담백함'],
        minus: ['결제 다음 날 통장 확인이 무섭다', '예산이라는 개념이 없다', '호의를 거절하지 못함'],
        match: 'boss',
        matchNote: '당신의 지출을 말없이 정리해 주는 짝',
        rival: 'ctrl',
        rivalNote: '모든 지출을 영수증으로 검사하는 사람'
      },
      en: {
        name: 'The Broke Sprite',
        epithet: 'Still smiling at the year-end reckoning',
        role: 'The one who sees people before money',
        quote: 'Three thousand won left, and I have bought every present.',
        body: [
          'Your wallet opens with feeling, not with a plan. If a friend looks tired you buy the meal; if it is a birthday you pick the present above budget. You smile when you pay and only freeze when the statement arrives. Next month, you do it again.',
          'You do not measure people by money, and that is a genuinely good trait. The trouble is that this good trait sends an invoice around the 25th. “Budget” is a strange word to you, and your line for “this much is fine” sits further out than most.',
          'Your brightness is not waste; it is <strong>how you give without holding back</strong>. Write the giving list and the spending list on one page. That page is all January-you needs to be less surprised.'
        ],
        plus: ['A hand that gives without counting', 'Never pricing a person', 'No long regret after spending'],
        minus: ['Opening the banking app the day after', 'No concept of a budget', 'Unable to turn down a favour'],
        match: 'boss',
        matchNote: 'the one who quietly tidies your spending',
        rival: 'ctrl',
        rivalNote: 'the one who audits every receipt'
      }
    },

    chill: {
      code: 'CHILL',
      tint: '#FFE45E',
      ax: { c: -1, e: 1, s: 1, p: -1, m: 2 },
      ko: {
        name: '럭키비키 낙천파',
        epithet: '2027년도 잘 될 사람',
        role: '결국 괜찮을 거라고 믿는 사람',
        quote: '계획은 없는데 왜 이렇게 든든하지.',
        body: [
          '당신은 세상이 대체로 괜찮은 쪽으로 흘러간다고 믿습니다. 카드값이 두 배로 나와도 “다음 달에 아끼면 되지”가 먼저 나오고, 그 말이 틀린 적도 있지만 맞은 적도 많습니다. 걱정을 오래 붙잡는 대신, 걱정이 실제로 일어났을 때 빠르게 움직입니다.',
          '그래서 당신 곁은 편안합니다. 불안을 옮기지 않으니까요. 다만 준비가 필요한 순간에도 같은 태도가 나와서, 남이 대신 준비하게 됩니다. 당신이 “괜찮을 거야”라고 말할 때 옆 사람은 조용히 보험을 들어 둡니다.',
          '당신의 낙천은 무책임이 아니라 <strong>오래 버티는 체력</strong>입니다. 다만 중요한 일 하나에는 마감을 적어 두세요. 낙관에 날짜를 붙이면 그 낙관이 실제로 이루어집니다.'
        ],
        plus: ['빨리 털고 일어나는 회복력', '불안을 주변에 옮기지 않음', '사람을 웃게 만드는 낙관'],
        minus: ['준비 없이 부딪히는 일이 많음', '남의 걱정을 가볍게 넘김', '마감 직전에 몰아서'],
        match: 'ctrl',
        matchNote: '당신의 낙관에 계획을 얹어 주는 짝',
        rival: 'boss',
        rivalNote: '모든 것에 결재를 요구하는 사람'
      },
      en: {
        name: 'The Lucky Vicky',
        epithet: 'Also going to be fine in 2027',
        role: 'The one who trusts it will work out',
        quote: 'No plan at all — so why do I feel so secure?',
        body: [
          'You believe things generally drift toward fine. When the card bill doubles, “I will save next month” arrives first — and it has been wrong before, and right more often. Rather than holding on to worry, you move fast when the worry actually happens.',
          'Which makes being near you restful: you do not pass your anxiety around. The same attitude also shows up when preparation is what was needed, and someone else ends up preparing. When you say it will be fine, the person beside you quietly buys insurance.',
          'Your optimism is not irresponsibility; it is <strong>stamina for the long haul</strong>. Just write a deadline on the one thing that matters. A date turns optimism into something that actually happens.'
        ],
        plus: ['Recovery that brushes itself off fast', 'Not handing your anxiety to others', 'Optimism that makes people laugh'],
        minus: ['Walking into things unprepared', 'Brushing past someone else’s worry', 'Doing it all just before the deadline'],
        match: 'ctrl',
        matchNote: 'the one who puts a plan under your optimism',
        rival: 'boss',
        rivalNote: 'the one who requires sign-off on everything'
      }
    },

    boss: {
      code: 'BOSS',
      tint: '#FF5C7A',
      ax: { c: 2, e: 1, s: 1, p: 2, m: 1 },
      ko: {
        name: '결재만 남은 보스',
        epithet: '연말에도 결정하는 사람',
        role: '마지막에 결정을 내리는 사람',
        quote: '내가 시킨 적 없는데 다들 내 눈치를 봐.',
        body: [
          '당신은 결정을 미루지 않습니다. 여섯 명이 한 시간 동안 못 정한 것을 다섯 분 만에 정하고, 그 결정의 책임도 같이 집니다. 그래서 자리에 앉으면 자연스럽게 중심이 됩니다. 문제는 그 중심이 너무 무거워서, 아무도 당신에게 반대 말을 하지 않는다는 것.',
          '당신은 짧게 말합니다. 그게 효율이라는 걸 알지만, 옆 사람에게는 무섭게 들립니다. “그거 다시 해” 한마디에 상대는 밤을 새웁니다. 감정은 뒤로 미루는 편이라, 정작 힘들다는 말은 아무에게도 하지 않습니다.',
          '당신의 결단은 사람을 살리는 힘입니다. 다만 한 번만, 결정 전에 “어떻게 생각해?”를 먼저 물어보세요. 그 한 문장이 당신의 결정을 더 강하게 만듭니다.'
        ],
        plus: ['큰 그림을 보는 판단', '결정을 미루지 않는 용기', '책임을 남에게 넘기지 않음'],
        minus: ['짧은 말이 무섭게 들림', '위임을 못 해 혼자 바빠짐', '감정을 뒤로 미루다 혼자 무너짐'],
        match: 'lover',
        matchNote: '당신의 딱딱한 말을 사람 말로 바꿔 주는 짝',
        rival: 'fake',
        rivalNote: '당신 앞에서만 다른 얼굴을 하는 사람'
      },
      en: {
        name: 'The Boss',
        epithet: 'Still deciding, even in December',
        role: 'The one who makes the call',
        quote: 'I never ordered anything, so why is everyone watching me?',
        body: [
          'You do not postpone decisions. What six people could not settle in an hour you settle in five minutes, and you carry the responsibility for it. Sit down in a room and it quietly becomes yours. The trouble is that the centre is so heavy nobody says the opposite thing to you.',
          'You speak briefly. You know that is efficiency; the person beside you hears something frightening. One “do it again” costs them a night. Feelings go to the back of the queue, so the sentence “this is hard for me” reaches nobody.',
          'Your decisiveness is a force that keeps people afloat. Just once, ask “what do you think?” before the decision. That one sentence makes your decision stronger.'
        ],
        plus: ['Judgement that sees the whole board', 'The courage to decide', 'Responsibility that never gets passed down'],
        minus: ['Short lines that sound frightening', 'Unable to delegate, so always busy', 'Feelings postponed until you collapse alone'],
        match: 'lover',
        matchNote: 'the one who turns your blunt line into human',
        rival: 'fake',
        rivalNote: 'the one who wears a different face only for you'
      }
    },

    monk: {
      code: 'MONK',
      tint: '#C9B79A',
      ax: { c: 1, e: -2, s: -1, p: 1, m: 2 },
      ko: {
        name: '무념무상 수행자',
        epithet: '연말에도 마음이 고요한 사람',
        role: '알림을 꺼 두는 사람',
        quote: '알림 다 꺼 뒀어. 세상이 조용해서 좋아.',
        body: [
          '당신은 세상이 시끄러워도 자기 안이 조용합니다. 단톡방이 200개를 넘어도, 연말이 어수선해도 하루의 리듬을 크게 흔들지 않습니다. 남들이 “어떻게 저렇게 담담하지”라고 말하는 그 담담함은, 사실 <strong>흔들리는 것을 일부러 덜 보기로 한 선택</strong>입니다.',
          '그래서 필요할 때 나서지 않는 것처럼 보입니다. 누군가 싸우고 있으면 중재하기보다 자리를 비키고, 결정이 필요하면 “천천히 정하자”고 말합니다. 그 태도가 상황을 식히기도 하지만, 급한 사람에게는 회피로 읽힙니다.',
          '당신의 고요는 도망이 아니라 <strong>중심을 지키는 방식</strong>입니다. 다만 한 번은 먼저 손을 들어 보세요. 조용한 사람이 한 번 나서면, 그 한마디가 제일 오래 남습니다.'
        ],
        plus: ['흔들리지 않는 중심', '자기 리듬을 끝까지 지키는 힘', '깊이 집중하는 능력'],
        minus: ['무관심으로 보이는 거리감', '나서야 할 때도 나서지 않음', '결정을 오래 미룸'],
        match: 'solo',
        matchNote: '말 없이 같은 방에 있어도 되는 짝',
        rival: 'gogo',
        rivalNote: '3분마다 새 계획을 들고 오는 사람'
      },
      en: {
        name: 'The Monk',
        epithet: 'Quiet inside, even at year-end',
        role: 'The one with notifications off',
        quote: 'I turned every alert off. The world is lovely and quiet.',
        body: [
          'The world can be loud and you stay quiet inside it. Two hundred group chats and a chaotic December barely move your rhythm. People ask how you stay so unbothered, and the truth is that <strong>you chose to look at the shaking a little less</strong>.',
          'Which can look like not stepping in. When two people argue you leave the room rather than mediate; when a decision is needed you say let us take our time. That cools things down, and reads as avoidance to whoever is in a hurry.',
          'Your stillness is not escape; it is <strong>how you keep your centre</strong>. Just once, raise your hand first. When the quiet person speaks once, that sentence stays the longest.'
        ],
        plus: ['A centre that does not shake', 'Keeping your own rhythm to the end', 'The ability to go deep'],
        minus: ['A distance that reads as indifference', 'Not stepping in when it matters', 'Postponing decisions a long time'],
        match: 'solo',
        matchNote: 'the one who can share a silent room',
        rival: 'gogo',
        rivalNote: 'the one with a new plan every three minutes'
      }
    },

    fake: {
      code: 'FAKE',
      tint: '#9DA9FF',
      ax: { c: 1, e: 0, s: 2, p: -1, m: -1 },
      ko: {
        name: '사회생활 연기자',
        epithet: '밖에서는 완벽, 집에서는 기절',
        role: '어떤 자리든 맞춰 입는 사람',
        quote: '모임에서는 인싸, 집에 오면 말 한마디 안 해.',
        body: [
          '당신은 자리에 맞는 얼굴을 빠르게 찾습니다. 처음 보는 사람들 사이에서도 농담의 각도를 맞추고, 어색한 순간을 웃음으로 넘깁니다. 그 기술은 타고난 것이고, 실제로 사람들을 편하게 만듭니다. 다만 그 기술을 쓰고 나면 집에서 말을 잃습니다.',
          '당신의 에너지는 사회생활에 다 쓰이고, 남는 것이 없습니다. 그래서 가까운 사람에게는 오히려 무뚝뚝합니다. 애써 연기할 필요가 없어서인데, 상대는 “나한테만 그래”라고 느낍니다. 정작 당신은 그 사람 앞에서 가장 편한 것입니다.',
          '당신의 연기는 가식이 아니라 <strong>자리를 지키는 기술</strong>입니다. 다만 하루에 한 번, 아무도 웃기지 않아도 되는 시간을 가지세요. 그 시간이 다음 모임의 당신을 살립니다.'
        ],
        plus: ['분위기를 장악하는 눈치', '어떤 자리든 적응하는 유연함', '사람을 편하게 만드는 기술'],
        minus: ['연기하고 나면 에너지가 바닥', '진심을 잘 보여 주지 않음', '집에서 완전히 무기력'],
        match: 'zzzz',
        matchNote: '당신이 연기하지 않아도 되는 사람',
        rival: 'lover',
        rivalNote: '당신의 연기를 진심으로 읽어 버리는 사람'
      },
      en: {
        name: 'The Performer',
        epithet: 'Perfect outside, flat on the floor inside',
        role: 'The one who dresses for the room',
        quote: 'The life of the party outside, not one word at home.',
        body: [
          'You find the right face for a room fast. Among strangers you tune the angle of the joke and turn awkwardness into laughter. The skill is real and it does put people at ease. The cost is that once you have used it, you have no words left at home.',
          'Your energy goes entirely into being social; nothing is left over. Which makes you blunt with the people closest to you — you do not have to perform for them — and they hear it as “only me”. In fact they are the ones you are most relaxed with.',
          'Your performance is not falseness; it is <strong>the craft that holds a room together</strong>. Once a day, take time when nobody needs to be amused. That is what keeps the next version of you alive.'
        ],
        plus: ['An eye that can take over a room', 'Flexibility in any setting', 'A gift for putting people at ease'],
        minus: ['Empty the moment the performance ends', 'Rarely showing the real thing', 'Completely flat at home'],
        match: 'zzzz',
        matchNote: 'the one you do not have to perform for',
        rival: 'lover',
        rivalNote: 'the one who reads your performance as sincerity'
      }
    },

    lover: {
      code: 'LOVER',
      tint: '#FF8A8E',
      ax: { c: -1, e: 1, s: 2, p: -1, m: 1 },
      ko: {
        name: '올인 다정러',
        epithet: '연말에 마음을 다 쓰는 사람',
        role: '한 사람에게 마음을 몰아주는 사람',
        quote: '관심 없는 척하다가 새벽 2시에 3,000자 보냈어.',
        body: [
          '당신은 관계에 몰입합니다. 좋아하는 사람이 생기면 그 사람의 말버릇, 좋아하는 것, 싫어하는 것을 다 외웁니다. 겉으로는 쿨한 척하다가 새벽 두 시에 긴 메시지를 보내는 쪽도 당신입니다. 그 온도가 사람을 감동시키고, 때로는 숨 막히게 합니다.',
          '당신은 확인하고 싶어 합니다. “나 지금 중요한 사람 맞아?”를 묻고 싶지만 참습니다. 참은 것이 쌓이면 어느 날 갑자기 터져서, 상대는 왜 화내는지 모릅니다. 감정이 큰 만큼 회복도 오래 걸립니다.',
          '당신의 몰입은 결핍이 아니라 <strong>마음을 쓰는 능력</strong>입니다. 다만 그 마음의 일부는 당신 자신에게도 남겨 두세요. 스스로를 챙기는 사람의 다정함이 제일 오래갑니다.'
        ],
        plus: ['깊게 몰입하는 마음', '기억하고 표현하는 재주', '관계를 끝까지 붙드는 힘'],
        minus: ['감정 기복이 크다', '확인하고 싶은 마음이 앞섬', '손절을 못 함'],
        match: 'teto',
        matchNote: '당신의 긴 말을 끝까지 들어 주는 짝',
        rival: 'solo',
        rivalNote: '답장이 하루 걸리는 사람'
      },
      en: {
        name: 'The All-In One',
        epithet: 'Spending the whole heart in December',
        role: 'The one who gives everything to one person',
        quote: 'Acted like I did not care, then sent 3,000 characters at 2 a.m.',
        body: [
          'You go all the way in. Once someone matters you learn their phrases, their favourites, the things they hate. You are also the one who plays it cool and then sends the long message at two in the morning. That temperature moves people, and sometimes it leaves them no air.',
          'You want to be reassured. You want to ask “am I still important to you?” and you hold it in. Held-in things pile up and then arrive at once, and the other person has no idea what happened. The feeling is large, so the recovery is long.',
          'Your devotion is not neediness; it is <strong>the capacity to spend your heart</strong>. Keep some of it for yourself. The kindness of someone who looks after themselves lasts the longest.'
        ],
        plus: ['A heart that goes all the way in', 'Remembering and saying it out loud', 'Holding a relationship to the end'],
        minus: ['Big swings in feeling', 'The urge to check arriving first', 'Unable to walk away'],
        match: 'teto',
        matchNote: 'the one who hears your long message to the end',
        rival: 'solo',
        rivalNote: 'the one whose reply takes a day'
      }
    }
  };

/* ---------- 2) 문항 (12) · 4지선다 ---------- */
  var Q = [
    { ko: '12월 셋째 주. 여덟 명이 모인 연말 모임 단톡방에서, 각자 다른 날짜를 말하고 있다.',
      en: 'Third week of December. Eight people in one group chat, each naming a different date for the year-end dinner.',
      o: [
        { t: 'ctrl', x: 'boss', ko: '투표 링크부터 만든다. 반나절 안에 안 정해지면 내가 날짜를 찍어 확정한다.', en: 'Make the poll first — and if nothing is settled by the afternoon, I pick the date and confirm it.' },
        { t: 'egen', x: 'lover', ko: '말이 없는 사람부터 따로 물어본다. 사정이 있어서 조용한 걸 테니까.', en: 'Ask the quiet ones one by one. There is probably a reason they said nothing.' },
        { t: 'zzzz', x: 'monk', ko: '읽고 “정해지면 알려 줘” 한 줄 남긴 뒤 다시 눕는다.', en: 'Read it, leave one line — “tell me when it is set” — and lie back down.' },
        { t: 'gogo', x: 'chill', ko: '“아무 날이나 좋아, 제일 빠른 날로 하자” 하고 그 자리에서 예약까지 누른다.', en: '“Any day works — take the earliest one,” and book it on the spot.' }
      ] },

    { ko: '새벽 1시. 친구가 “나 요즘 좀 힘들어”라고 카톡을 남겼다.',
      en: '1 a.m. A friend messages: “Things have been a bit hard for me lately.”',
      o: [
        { t: 'solo', x: 'monk', ko: '답장은 아침에 한다. 대신 내일 만나서 처음부터 끝까지 들어 준다.', en: 'Reply in the morning — and hear the whole thing in person tomorrow.' },
        { t: 'teto', x: 'ctrl', ko: '전화부터 건다. “어디야? 나 지금 갈게.”', en: 'Call first. “Where are you? I’m coming over.”' },
        { t: 'egen', x: 'lover', ko: '이불 밖으로 나와서 “괜찮아? 무슨 일이야”를 세 번쯤 묻는다.', en: 'Get out of bed and ask “are you okay? what happened?” about three times.' },
        { t: 'lover', x: 'teto', ko: '내일 아침 일정은 미뤄 두고, 새벽 세 시까지 통화를 붙잡는다.', en: 'Push tomorrow morning aside and stay on the call until three.' }
      ] },

    { ko: '카드값 문자를 열었다. 이번 달 지출이 예상의 두 배다.',
      en: 'You open the card statement. This month came in at double what you expected.',
      o: [
        { t: 'chill', x: 'poor', ko: '“음, 다음 달에 아끼면 되지.” 오늘은 넘긴다.', en: '“Well — I’ll save next month.” Today it passes.' },
        { t: 'zzzz', x: 'solo', ko: '문자부터 닫는다. 통장은 다음 주에 보면 된다.', en: 'Close the message. The account can wait until next week.' },
        { t: 'boss', x: 'ctrl', ko: '앱을 열어 항목별로 자르고, 안 쓰는 구독부터 해지한다. 다음 달 예산은 오늘 확정해 버린다.', en: 'Open the app, cut it item by item, cancel the subscriptions first. Next month’s budget gets decided today.' },
        { t: 'poor', x: 'chill', ko: '“어라?” 하면서도, 친구 생일 선물은 이미 결제해 뒀다는 걸 떠올린다.', en: '“Huh?” — and then remembers the friend’s birthday present is already paid for.' }
      ] },

    { ko: '잘 모르는 사람이 대부분인 송년회 초대. 솔직히 가기 싫다.',
      en: 'An end-of-year party full of people you barely know. Honestly, you do not want to go.',
      o: [
        { t: 'teto', x: 'gogo', ko: '안 가고 싶다고 그 자리에서 말한다. 대신 다음 주에 따로 보자고 한다.', en: 'Say right there that you do not want to go — and offer to meet next week instead.' },
        { t: 'fake', x: 'chill', ko: '간다. 가서는 그 자리에서 제일 재미있는 사람처럼 군다. 끝나면 방전.', en: 'Go, and be the most fun person in the room. Afterwards, flat.' },
        { t: 'lover', x: 'egen', ko: '가기 싫은 마음보다 “안 가면 서운해할 텐데”가 먼저다. 결국 간다.', en: 'Before not wanting to go comes “they would be hurt if I didn’t”. You go.' },
        { t: 'monk', x: 'solo', ko: '정중히 사양한다. 집에서 조용히 보내는 게 낫다.', en: 'Decline politely. A quiet night at home is better.' }
      ] },

    { ko: '회식 자리, 아직 한 자리가 비어 있다. 어디에 앉을까.',
      en: 'At the company dinner one seat is still empty. Where do you sit?',
      o: [
        { t: 'gogo', x: 'teto', ko: '아무 데나 앉고, 세 명한테 먼저 말을 건다.', en: 'Anywhere — then talk to three people first.' },
        { t: 'ctrl', x: 'boss', ko: '전체가 다 보이는 끝자리에 앉는다. 물이 모자라면 내가 채운다.', en: 'The end seat where the whole table is in view. If the water runs out, I refill it.' },
        { t: 'monk', x: 'solo', ko: '한 발 물러선 자리에 앉는다. 조용히 빠져나가기 좋은 곳.', en: 'A seat one step back, where leaving quietly is easy.' },
        { t: 'egen', x: 'lover', ko: '말이 없을 것 같은 사람 옆자리.', en: 'Next to whoever looks like they will not say a word.' }
      ] },

    { ko: '3일 전에 온 카톡에 아직 답을 못 했다. 오늘 또 알림이 떴다.',
      en: 'A message from three days ago is still unanswered. Another one just arrived.',
      o: [
        { t: 'fake', x: 'egen', ko: '카톡으로는 안 한다. 다음에 만나서 “아 미안, 그거!” 하고 웃으면서 넘긴다.', en: 'Not by text. Next time you meet, laugh it off with “oh — sorry, that thing!”' },
        { t: 'poor', x: 'lover', ko: '미안하다고 길게 쓰다가, 결국 이모티콘 하나만 보낸다.', en: 'Write a long apology, then send one emoji.' },
        { t: 'gogo', x: 'fake', ko: '“미안!” 세 글자만 먼저 보낸다. 나머지는 살다 보면 채워진다.', en: 'Send the apology first, three words long. The rest fills itself in eventually.' },
        { t: 'solo', x: 'zzzz', ko: '답이 필요 없는 말이었으면 안 보낸다. 필요했으면 진작 보냈을 테니까.', en: 'If it needed no answer, none comes. If it did, you would have sent it already.' }
      ] },

    { ko: '연말 선물. 예산은 정해져 있고, 마감은 내일이다.',
      en: 'A year-end present. The budget is set and the deadline is tomorrow.',
      o: [
        { t: 'poor', x: 'egen', ko: '받는 사람이 좋아할 것 같으면 예산을 살짝 넘겨서라도 산다. 일 년에 한 번이니까.', en: 'If they will love it, go a little over budget. It happens once a year.' },
        { t: 'boss', x: 'ctrl', ko: '후보 셋으로 줄이고, 10분 안에 결제한다.', en: 'Cut it to three candidates and pay within ten minutes.' },
        { t: 'chill', x: 'poor', ko: '마음에 드는 걸 산다. 예산은… 어떻게든 맞겠지.', en: 'Buy the one you like. The budget will… work itself out.' },
        { t: 'teto', x: 'gogo', ko: '물어보고 산다. “이거 갖고 싶어?” 답이 나오면 바로 산다.', en: 'Ask. “Want this?” — and buy it the moment they answer.' }
      ] },

    { ko: '1월 1일 아침. 새해 계획을 세운다면.',
      en: 'The morning of 1 January, making a plan for the year.',
      o: [
        { t: 'lover', x: 'egen', ko: '사람에 관한 계획부터. “올해는 이 사람과 더 잘 지내기.”', en: 'Start with people. “This year, be better to this person.”' },
        { t: 'monk', x: 'solo', ko: '계획은 안 세운다. 대신 오늘 하루를 조용히 시작한다.', en: 'No plan. Just begin the day quietly.' },
        { t: 'ctrl', x: 'boss', ko: '달력을 펴고 분기별 목표와 마감일을 적는다.', en: 'Open the calendar and write quarterly goals with deadlines.' },
        { t: 'fake', x: 'ctrl', ko: '눈에 보이는 것부터. 운동, 공부, 인증샷을 남길 수 있는 것.', en: 'The visible ones first: exercise, study, anything that leaves a photo.' }
      ] },

    { ko: '금요일 오후 6시, 갑자기 일이 터졌다. 약속은 7시다.',
      en: '6 p.m. on a Friday and work explodes. You have plans at seven.',
      o: [
        { t: 'boss', x: 'teto', ko: '누가 뭘 할지 5분 만에 나눠 주고, 나는 약속 자리로 간다.', en: 'Divide the work in five minutes and go to the plan myself.' },
        { t: 'chill', x: 'fake', ko: '일단 약속에 간다. 내일 아침에 머리로 풀면 된다.', en: 'Go to the plan. Tomorrow morning you will solve it in your head.' },
        { t: 'teto', x: 'gogo', ko: '약속을 미룬다고 바로 말하고, 일단 일을 끝낸다.', en: 'Say at once that you are pushing the plan, and finish the work.' },
        { t: 'ctrl', x: 'boss', ko: '30분 안에 되는 데까지 하고, 나머지는 정리해서 넘긴다. 약속은 지킨다.', en: 'Do what fits in thirty minutes, hand the rest over tidy, keep the plan.' }
      ] },

    { ko: '지하철에서 아는 사람을 봤다. 아직 나는 못 본 것 같다.',
      en: 'An acquaintance is in your carriage. They have not spotted you yet.',
      o: [
        { t: 'monk', x: 'zzzz', ko: '알아서 인사할 때까지 기다린다. 이어폰을 낀 척하고.', en: 'Wait until they notice. Pretend the earphones are in.' },
        { t: 'gogo', x: 'fake', ko: '먼저 손을 흔든다. “어! 여기서 다 보네!”', en: 'Wave first. “Hey! Of all places!”' },
        { t: 'solo', x: 'zzzz', ko: '다음 칸으로 조용히 이동한다. 굳이 인사할 이유는 없다.', en: 'Quietly move to the next carriage. No reason to make it a thing.' },
        { t: 'zzzz', x: 'monk', ko: '눈을 감고 자는 척한다. 피곤한 건 사실이다.', en: 'Close your eyes and pretend to sleep. You are tired anyway.' }
      ] },

    { ko: '친구가 내 고민을 다른 사람에게 말한 걸 알았다.',
      en: 'You find out a friend told someone else about your problem.',
      o: [
        { t: 'egen', x: 'poor', ko: '서운하다고 말하고 싶은데, 결국 “괜찮아”라고 한다.', en: 'You want to say it hurt. In the end you say it is fine.' },
        { t: 'solo', x: 'monk', ko: '조용히 거리를 둔다. 싸우지도, 설명하지도 않는다.', en: 'Quietly step back. No argument, no explanation.' },
        { t: 'poor', x: 'chill', ko: '화가 나지만, 그 친구가 미안하다고 하면 바로 풀린다.', en: 'You are angry — and it dissolves the moment they apologise.' },
        { t: 'chill', x: 'poor', ko: '“그럴 수도 있지.” 한 번 화내고 금방 잊는다.', en: '“That can happen.” One burst of anger, then it is gone.' }
      ] },

    { ko: '12월 31일 밤 11시. 약속이 취소됐다. 한 시간 뒤면 새해다.',
      en: '11 p.m. on 31 December. The plan is cancelled. The new year is an hour away.',
      o: [
        { t: 'zzzz', x: 'fake', ko: '이불 속에서 유튜브를 튼다. 이게 내 새해라니, 이상하게 편하다.', en: 'YouTube under the blanket. This being my new year feels oddly good.' },
        { t: 'lover', x: 'gogo', ko: '누구든 한 명에게 연락한다. 혼자 새해를 맞는 건 못 한다.', en: 'Message anyone at all. You cannot meet a new year alone.' },
        { t: 'fake', x: 'zzzz', ko: '단톡방에 “나 지금 혼자다” 웃긴 사진을 올리고, 실제로는 조용히 넘긴다.', en: 'Post a funny “alone tonight” photo, then get through it quietly.' },
        { t: 'boss', x: 'teto', ko: '차라리 잘됐다. 밀린 것을 정리하고 새해를 맞는다.', en: 'Just as well. Clear the backlog and meet the year that way.' }
      ] }
  ];

  /* ---------- 3) 화면 문구 ---------- */
  var UI = {
    ko: {
      scene: 'SCENE', of: ' / ', qNum: 'Q',
      kicker: 'YOUR SURVIVAL TYPE', sharedKicker: 'SHARED RESULT',
      sharedNote: '친구가 공유한 결과예요. 같은 유형이라도 지금의 모양은 사람마다 조금씩 달라요.',
      radarTitle: '다섯 축 능력치',
      radarNote: '통제 · 폭발 · 사교 · 계획 · 멘탈. 이 그래프는 유형 이름이 아니라 당신이 고른 열두 개의 답에서 계산됩니다.',
      plusTitle: '강점', minusTitle: '주의할 점',
      matchTitle: '찰떡 궁합', rivalTitle: '상극',
      savePng: '결과 카드 저장 (PNG)',
      share: '공유하기', copyLink: '링크 복사', copyText: '결과 요약 복사', again: '다시 테스트하기', takeIt: '나도 테스트 해 보기',
      copiedLink: '결과 링크를 복사했어요', copiedText: '결과 요약을 복사했어요',
      savedPng: '결과 카드를 저장했어요', savingPng: '카드를 만드는 중…',
      openPng: '이미지가 새 창에 열렸어요. 길게 눌러 저장해 주세요',
      copyFail: '복사가 막혔어요. 주소창의 링크를 직접 복사해 주세요',
      noShare: '공유 기능이 없어 링크를 복사했어요',
      codeNote: function (n) { return '공유 링크에는 유형 코드(' + n + ')만 담기고 답변 내용은 저장되지 않아요.'; },
      summaryTitle: 'K-SBTI 생존유형 테스트', summaryMe: '나는', summaryAxis: '능력치',
      takeTitle: '나도 테스트 해 보기'
    },
    en: {
      scene: 'SCENE', of: ' / ', qNum: 'Q',
      kicker: 'YOUR SURVIVAL TYPE', sharedKicker: 'SHARED RESULT',
      sharedNote: 'A result shared by a friend. Even with the same type, the shape differs a little for everyone.',
      radarTitle: 'Five-axis profile',
      radarNote: 'Control · Energy · Social · Plan · Grit. This shape is calculated from the twelve answers you gave, not from the type name.',
      plusTitle: 'Strengths', minusTitle: 'Watch out for',
      matchTitle: 'Best match', rivalTitle: 'Worst match',
      savePng: 'Save result card (PNG)',
      share: 'Share', copyLink: 'Copy link', copyText: 'Copy summary', again: 'Take it again', takeIt: 'Take the test too',
      copiedLink: 'Result link copied', copiedText: 'Result summary copied',
      savedPng: 'Result card saved', savingPng: 'Building your card…',
      openPng: 'The image opened in a new window — long-press to save it',
      copyFail: 'Copy was blocked — copy the address bar instead',
      noShare: 'No share support, so the link was copied',
      codeNote: function (n) { return 'A shared link carries only the type code (' + n + '); your answers are never stored.'; },
      summaryTitle: 'K-SBTI survival type test', summaryMe: 'I got', summaryAxis: 'Profile',
      takeTitle: 'Take the test too'
    }
  };

  /* ---------- 4) 상태 · 유틸 ---------- */
  var el = {
    intro: document.getElementById('kstIntro'),
    body: document.getElementById('kstBody'),
    result: document.getElementById('kstResult'),
    card: document.getElementById('kstCard'),
    qNum: document.getElementById('kstQNum'),
    qText: document.getElementById('kstQText'),
    opts: document.getElementById('kstOptions'),
    bar: document.getElementById('kstBar'),
    step: document.getElementById('kstStep'),
    pct: document.getElementById('kstPct'),
    back: document.getElementById('kstBack'),
    start: document.getElementById('kstStart'),
    roster: document.getElementById('kstRoster'),
    rosterEn: document.getElementById('kstRosterEn')
  };

  var answers = new Array(Q.length).fill(null);
  var idx = 0;
  var view = 'intro';
  var locked = false;
  var state = { ax: null, key: '', shared: false };

  function lang() { return document.documentElement.getAttribute('data-lang') === 'en' ? 'en' : 'ko'; }
  function tr(obj) { return obj[lang()] || obj.ko; }
  function typeText(key) { return TYPES[key][lang()] || TYPES[key].ko; }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (ch) {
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

  /* ---------- 5) 집계 ---------- */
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
    var d = { c: 0, e: 0, s: 0, p: 0, m: 0 };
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

  /* 공유 링크처럼 답 없이 유형만 있을 때는 그 유형을 열두 문항 내내 골랐을 때의 모양.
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

  /* ---------- 6) 레이더(SVG) ---------- */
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
    var s = '<svg class="kst-radar" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' +
      (lg === 'en' ? 'Five-axis profile radar chart' : '다섯 축 능력치 레이더 차트') + '">';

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
      var lr = R + 18;
      var x = cx + lr * Math.cos(p.ang), y = cy + lr * Math.sin(p.ang);
      var anchor = Math.abs(Math.cos(p.ang)) < 0.2 ? 'middle' : (Math.cos(p.ang) > 0 ? 'start' : 'end');
      s += '<text x="' + x.toFixed(1) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="' + anchor +
        '" fill="#E2FF00" font-size="12" font-weight="700" font-family="Pretendard,Arial,sans-serif">' +
        esc(p.label[lg]) + '</text>';
    });

    s += '</svg>';
    return s;
  }

  function axisBars(pcts) {
    var lg = lang();
    return '<div class="kst-axes">' + AXIS.map(function (A) {
      return '<div class="kst-axis"><b>' + esc(A[lg]) + '</b>' +
        '<span class="track"><i style="width:' + pcts[A.k] + '%"></i></span>' +
        '<span>' + pcts[A.k] + '%</span></div>';
    }).join('') + '</div>';
  }

  /* ---------- 7) 문항 그리기 ---------- */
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
      return '<button class="quiz-opt kst-opt" type="button" role="radio" aria-checked="' +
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

  /* ---------- 8) 결과 화면 ---------- */
  function bodyHTML(key, pcts, shared) {
    var lg = lang(), U = UI[lg], C = typeText(key), M = typeText(C.match), Rv = typeText(C.rival);
    state.pcts = pcts;

    var banner = shared
      ? '<div class="kst-shared"><span>' + U.sharedNote + '</span>' +
        '<button class="btn btn--neon btn--sm" type="button" id="kstTake">' + U.takeIt + '</button></div>'
      : '';

    return '<div class="result kst-result">' + banner +
      '<div class="result__kicker">' + (shared ? U.sharedKicker : U.kicker) + '</div>' +
      '<div class="kst-badge">' + esc(TYPES[key].code) + '</div>' +
      '<h2 class="kst-name">' + esc(C.name) + '</h2>' +
      '<p class="kst-epithet">' + esc(C.epithet) + '</p>' +
      '<blockquote class="kst-quote">“' + esc(C.quote) + '”</blockquote>' +
      '<div class="kst-body">' + C.body.map(function (p) { return '<p>' + p + '</p>'; }).join('') + '</div>' +
      '<div class="kst-radar-wrap">' +
        '<p class="kst-radar-title">' + U.radarTitle + '</p>' +
        radarSVG(pcts) +
        axisBars(pcts) +
        '<p class="mono" style="margin:8px 0 0">' + U.radarNote + '</p>' +
      '</div>' +
      '<div class="kst-grid">' +
        '<div class="kst-grid--plus"><h3>' + U.plusTitle + '</h3><ul>' +
          C.plus.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
        '<div class="kst-grid--minus"><h3>' + U.minusTitle + '</h3><ul>' +
          C.minus.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
      '</div>' +
      '<div class="kst-pair">' +
        '<div><h3>' + U.matchTitle + '</h3><b>' + esc(M.name) + ' · ' + esc(M.epithet) + '</b><p>' + esc(C.matchNote) + '</p></div>' +
        '<div><h3>' + U.rivalTitle + '</h3><b>' + esc(Rv.name) + ' · ' + esc(Rv.epithet) + '</b><p>' + esc(C.rivalNote) + '</p></div>' +
      '</div>' +
      '<div class="kst-actions">' +
        '<button class="btn btn--png" type="button" id="kstSave">' + U.savePng + '</button>' +
        '<button class="btn btn--neon" type="button" id="kstShare">' + U.share + '</button>' +
        '<button class="btn btn--ghost" type="button" id="kstCopyLink">' + U.copyLink + '</button>' +
        '<button class="btn btn--ghost" type="button" id="kstCopyText">' + U.copyText + '</button>' +
        '<button class="btn btn--ghost" type="button" id="kstAgain">' + (shared ? U.takeIt : U.again) + '</button>' +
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
  var SHARE_DIR = 'share/k-sbti/';
  function linkOf() {
    var base = location.pathname.replace(/[^/]*$/, '');
    return location.origin + base + SHARE_DIR + state.key + '.html';
  }

  /* 결과 하단 '다음 코스' 추천 블록 */
  function nextHTML() {
    var N = window.KOONG_NEXT;
    return (N && N.render) ? N.render('ksbti', lang()) : '';
  }

  function summaryText() {
    var lg = lang(), U = UI[lg], C = typeText(state.key);
    var pcts = state.pcts || pctOfType(state.key);
    var ax = AXIS.map(function (A) { return A[lg] + ' ' + pcts[A.k] + '%'; }).join(' · ');
    var lines = [];
    lines.push('🧪 ' + U.summaryTitle);
    lines.push(U.summaryMe + ' ' + TYPES[state.key].code + ' · ' + C.name + ' — ' + C.epithet);
    lines.push('“' + C.quote + '”');
    lines.push(U.summaryAxis + ': ' + ax);
    lines.push('👉 ' + linkOf());
    return lines.join('\n');
  }

  function legacyCopy(txt, okMsg) {
    var ta = document.createElement('textarea');
    ta.value = txt;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    toast(ok ? okMsg : UI[lang()].copyFail);
  }
  function copy(txt, okMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () { toast(okMsg); }, function () { legacyCopy(txt, okMsg); });
    } else {
      legacyCopy(txt, okMsg);
    }
  }

  /* ---------- 9) 결과 카드(PNG) ---------- */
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
    var lg = lang(), C = typeText(state.key), code = TYPES[state.key].code;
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
    ctx.font = '700 26px ' + fontStack;
    ctx.textAlign = 'left';
    ctx.fillText(KR ? 'K-SBTI 생존유형 테스트' : 'K-SBTI SURVIVAL TYPE TEST', 84, 122);
    ctx.textAlign = 'right';
    ctx.fillText('2026 → 2027', W - 84, 122);

    ctx.textAlign = 'left';
    ctx.shadowColor = 'rgba(226,255,0,.55)';
    ctx.shadowBlur = 46;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 172px ' + displayStack;
    ctx.fillText(code, 78, 316);
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 54px ' + fontStack;
    ctx.fillText(C.name, 84, 392);

    ctx.fillStyle = '#E2FF00';
    ctx.font = '700 30px ' + fontStack;
    ctx.fillText(C.epithet, 84, 440);

    ctx.font = '700 34px ' + fontStack;
    var qLines = wrapText(ctx, KR ? '“' + C.quote + '”' : '“' + C.quote + '”', 830).slice(0, 3);
    var boxH = 44 + qLines.length * 46;
    var boxY = 480;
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
    var cx = 540, cy = 900, R = 180;
    ctx.strokeStyle = 'rgba(255,255,255,.09)';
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

    ctx.font = '700 26px ' + fontStack;
    pts.forEach(function (p) {
      var lr = R + 34;
      var x = cx + lr * Math.cos(p.ang), y = cy + lr * Math.sin(p.ang);
      var anchor = Math.abs(Math.cos(p.ang)) < 0.2 ? 'center' : (Math.cos(p.ang) > 0 ? 'left' : 'right');
      ctx.textAlign = anchor;
      ctx.fillStyle = '#E2FF00';
      ctx.fillText(p.label[lg] + ' ' + pcts[p.label.k] + '%', x, y + 9);
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,.45)';
    ctx.font = '700 24px ' + fontStack;
    ctx.fillText(KR ? '약 2분 · 무료 · 로그인 없음' : 'About 2 min · Free · No sign-up', W / 2, 1214);

    ctx.fillStyle = '#E2FF00';
    ctx.font = '800 28px ' + fontStack;
    ctx.fillText(KR ? '쿵쿵 놀이터 · beathousemusic.today' : 'KoongKoong Playground · beathousemusic.today', W / 2, 1266);

    return canvas;
  }

  function cardFileName() {
    var lg = lang();
    return (lg === 'ko' ? 'K-SBTI_생존유형_' : 'K-SBTI_survival_') + TYPES[state.key].code + '.png';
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

  function saveCard() {
    var U = UI[lang()];
    toast(U.savingPng);
    var canvas = document.createElement('canvas');
    drawCard(canvas);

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
    var sv = document.getElementById('kstSave');
    if (sv) sv.addEventListener('click', function () {
      if (document.fonts && document.fonts.ready) { document.fonts.ready.then(saveCard); }
      else saveCard();
    });
    var sh = document.getElementById('kstShare');
    if (sh) sh.addEventListener('click', shareCard);
    var cl = document.getElementById('kstCopyLink');
    if (cl) cl.addEventListener('click', function () { copy(linkOf(), U.copiedLink); });
    var ct = document.getElementById('kstCopyText');
    if (ct) ct.addEventListener('click', function () { copy(summaryText(), U.copiedText); });
    var ag = document.getElementById('kstAgain');
    if (ag) ag.addEventListener('click', start);
    var tk = document.getElementById('kstTake');
    if (tk) tk.addEventListener('click', start);
  }

  /* ---------- 10) 유형 도감 ---------- */
  function renderRoster() {
    var html = ORDER.map(function (k) {
      var C = typeText(k);
      return '<div class="kst-roster__card"><code>' + esc(TYPES[k].code) + '</code>' +
        '<b>' + esc(C.name) + '</b><i>' + esc(C.epithet) + '</i><p>' + esc(C.role) + '</p></div>';
    }).join('');
    if (el.roster) el.roster.innerHTML = html;
    if (el.rosterEn) el.rosterEn.innerHTML = html;
  }

  /* ---------- 11) 이벤트 ---------- */
  if (el.start) el.start.addEventListener('click', start);

  if (el.opts) el.opts.addEventListener('click', function (e) {
    var b = e.target.closest('.kst-opt');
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

  /* ---------- 12) 부팅 ---------- */
  renderRoster();
  var shared = new URLSearchParams(location.search).get('r');
  if (shared) showShared(shared);
})();
