/* ============================================================================
   《2027 내 뇌 사용설명서 · 도파민 공략집》 — 데이터 (KR / EN)
   tests/dopamine-2027-test.html 전용. 엔진은 assets/js/dopamine-engine.js.
   16문항 · 4지선다 · 12유형 · 5축 도파민 스탯(즉흥 점화력·몰입 지속력·신박함 갈증·완주 집착도·방전 속도)
   선택지마다 주 유형 2점 + 함께 어울리는 유형 1점. 모든 계산은 브라우저 안에서만.
   ========================================================================== */
window.DOPAMINE_2027 = (function () {
  'use strict';

  var ORDER = ['sprk', 'flow', 'scrl', 'crch', 'done', 'spnd', 'ping', 'idle', 'calm', 'tab', 'streak', 'mood'];

  /* 다섯 축: s 즉흥 점화력 · f 몰입 지속력 · n 신박함 갈증 · c 완주 집착도 · d 방전 속도 */
  var AXIS = [
    { k: 's', ko: '즉흥 점화력', en: 'SPARK', rko: '점화력', ren: 'SPARK' },
    { k: 'f', ko: '몰입 지속력', en: 'FOCUS', rko: '몰입력', ren: 'FOCUS' },
    { k: 'n', ko: '신박함 갈증', en: 'NOVELTY', rko: '신박함', ren: 'NOVELTY' },
    { k: 'c', ko: '완주 집착도', en: 'FINISH', rko: '완주력', ren: 'FINISH' },
    { k: 'd', ko: '방전 속도', en: 'DRAIN', rko: '방전', ren: 'DRAIN' }
  ];

  var TYPES = {

    /* ── 1. SPRK 새벽 2시 발명왕 ─────────────────────────────── */
    sprk: {
      code: 'SPRK', tint: '#FFD84D',
      ax: { s: 2, f: -1, n: 2, c: -2, d: 1 },
      match: 'done', rival: 'calm',
      ko: {
        name: '새벽 2시 발명왕',
        epithet: '아이디어 번쩍 · 시작은 신나고 마무리는 안개',
        role: '새벽 2시에 세상을 바꿀 계획을 세우는 사람',
        quote: '이거 진짜 대박인데? 내일부터 하자. …내일이 언제지?',
        body: [
          '당신의 뇌는 조용할 때보다 밤에 더 잘 돌아갑니다. 이불을 덮고 눈을 감으려는 순간, 갑자기 "이거다!" 싶은 아이디어가 번쩍 지나갑니다. 그때 당신은 잠을 포기하고 메모장을 엽니다. <strong>새로운 것의 첫 장면에서 가장 큰 도파민이 터지기 때문</strong>입니다.',
          '시작할 때의 당신은 누구보다 반짝입니다. 폴더를 만들고, 이름을 짓고, 로고까지 머릿속에 그립니다. 문제는 3일 뒤입니다. 손에 익숙해지고 신선함이 걷히면 그 일은 서랍 속 다섯 번째 프로젝트가 됩니다. 게으른 게 아니라, <strong>뇌가 이미 다음 번쩍임을 찾아 떠난 것</strong>입니다.',
          '이 유형의 무기는 속도이고 약점은 마무리입니다. 다만 아이디어를 굳이 다 혼자 끝내려 하지 않아도 됩니다. 떠오른 것을 한 줄로 남기고 누군가에게 보여 주는 순간, 번쩍임은 당신 혼자만의 불꽃이 아니라 <strong>다음 사람이 이어받을 수 있는 씨앗</strong>이 됩니다.'
        ],
        plus: ['남들이 주저할 때 먼저 "해 보자"를 말하는 추진력', '서로 다른 분야를 자유롭게 엮는 기발함', '지루한 안정보다 설렘을 택하는 용기'],
        minus: ['벌인 일이 다섯 개를 넘어가면 전부 손에 안 잡힘', '지루해지는 순간 "원래 나랑 안 맞았어" 하고 접어 버림', '다음 아이디어로 도망가면 이번엔 다를 거라 믿는 습관'],
        spark: '머릿속에 "이거다!" 싶은 새 아이디어가 번쩍 뜨는 순간. 특히 남들이 아직 안 해 본 거라는 확신이 들 때 눈이 반짝입니다.',
        burn: ['벌인 일이 다섯 개를 넘어가면 어느 것도 손에 안 잡힌다', '새 아이디어가 안 떠오르면 내가 재미없는 사람 같아진다', '시작만 하고 마무리 못 한 것들이 알림처럼 밀려온다'],
        selfDestruct: ['벌인 일이 다섯 개를 넘어가면 전부 방에 던져 두고 문을 닫는다', '지루해지는 순간 "이건 원래 안 맞았어" 하고 정리한다', '다음 아이디어가 있으니 이번엔 다를 거라 믿는다'],
        cheats: ['떠오른 아이디어는 24시간만 메모장에 재워 둔다. 하루 뒤에도 설레면 그때 시작한다.', '시작 전에 "끝내는 조건"을 한 줄 적는다. 예: "오늘은 초안 한 장만."', '벌인 일은 동시에 두 개까지만. 세 번째는 대기줄에 적어 둔다.'],
        matchNote: '번쩍인 아이디어를 체크리스트로 바꿔 끝까지 닫아 주는 사람',
        rivalNote: '설레는 제안에 "굳이?" 한마디로 온도를 확 내리는 사람'
      },
      en: {
        name: 'The 2 A.M. Inventor',
        epithet: 'Idea strike · exciting start, foggy finish',
        role: 'The one planning to change the world at 2 a.m.',
        quote: 'This is huge! Let’s start tomorrow. …When was tomorrow again?',
        body: [
          'Your brain runs best at night, not in the quiet of the day. Just as you pull the blanket over your eyes, an idea flashes: “This is it!” You give up sleep and open the notes app, because <strong>the biggest dopamine hit comes from the first scene of something new</strong>.',
          'At the start, nobody shines brighter. You make the folder, pick the name, picture the logo. The trouble arrives on day three: once the novelty wears off, the project becomes the fifth thing in the drawer. You are not lazy — <strong>your brain has already left to chase the next flash</strong>.',
          'Your weapon is speed and your weakness is the finish. But you do not have to carry every idea to the end alone. Write it down in one line and show it to someone, and the flash becomes <strong>a seed somebody else can pick up</strong>.'
        ],
        plus: ['The drive to say “let’s try it” while others hesitate', 'A knack for weaving unrelated fields together', 'The courage to choose excitement over safe boredom'],
        minus: ['Past five open projects, nothing stays in your hands', 'The moment it gets boring: “this was never for me”', 'Believing the next idea will finally be the one'],
        spark: 'The moment a new “this is it!” idea flashes in your head — especially when you are sure nobody has tried it yet. Your eyes light up.',
        burn: ['Five open projects in, none of them move', 'When no new idea comes, you feel like a boring person', 'Unfinished starts pile up like unread notifications'],
        selfDestruct: ['Past five projects, you drop everything in a room and close the door', 'The moment it gets boring, you tidy it away as “never my thing”', 'The next idea is here, so surely this one will be different'],
        cheats: ['Let a new idea sleep in your notes for 24 hours. If it still excites you tomorrow, start then.', 'Before starting, write one line: “done means…”. Example: “today, one draft page.”', 'Two projects at a time, maximum. The third goes into the waiting list.'],
        matchNote: 'the one who turns your flash into a checklist and closes it for you',
        rivalNote: 'the one who cools your excited pitch with a single “why bother?”'
      }
    },

    /* ── 2. FLOW 한 우물 밤샘러 ───────────────────────────────── */
    flow: {
      code: 'FLOW', tint: '#6FE7FF',
      ax: { s: 0, f: 2, n: 2, c: 1, d: -2 },
      match: 'mood', rival: 'ping',
      ko: {
        name: '한 우물 밤샘러',
        epithet: '꽂히면 새벽 4시 · 관심 식으면 흔적도 없음',
        role: '한 번 꽂히면 밤새 파고드는 탐험가',
        quote: '이거 하나만 더 찾아보고 잘게. …어, 창밖이 밝네?',
        body: [
          '당신에게 재미란 얕게 여러 개가 아니라 <strong>깊게 하나에 빠져드는 것</strong>입니다. 남들은 "그게 그렇게 재미있어?" 하는 주제에 꽂히면, 관련 영상 다섯 개, 문서 열 개, 위키까지 파고듭니다. 시간 가는 줄 모르는 이 상태가 당신의 가장 큰 도파민입니다.',
          '그래서 몰입 중의 생산성은 엄청납니다. 하지만 그 몰입은 식사와 잠을 제물로 삼습니다. 물 한 잔 마시는 것도 잊고 "한 페이지만 더"를 반복하다 창밖이 밝아집니다. 주변이 말리는 소리도 그때는 잘 들리지 않습니다.',
          '문제는 불꽃이 꺼진 뒤입니다. 관심이 식으면 어제의 열정이 남의 일처럼 느껴지고, 스스로에게 실망합니다. <strong>당신의 몰입은 사라지는 게 아니라 충전 기간이 필요한 것</strong>뿐입니다. 다음 우물이 나타날 때까지 아무것도 안 하는 자신을 탓하지 않아도 됩니다.'
        ],
        plus: ['한 주제를 끝까지 파고드는 집요함', '남들이 못 본 연결을 찾아내는 깊이', '시간을 잊을 만큼 무언가에 빠질 수 있는 재능'],
        minus: ['몰입 중에는 밥과 잠을 잊어 버림', '관심이 식은 뒤에 오는 텅 빈 느낌', '"하나만 더"가 새벽을 넘김'],
        spark: '남들이 "그게 그렇게 재미있어?" 할 만한 주제에 꽂혔을 때. 끝이 안 보이는 우물을 발견하면 도파민이 펑펑 터집니다.',
        burn: ['몰입이 끝난 뒤 "나 뭐 한 거지" 하고 하루가 텅 빈 느낌', '식사와 수면이 다 밀려도 "이거 하나만 더"가 반복된다', '관심이 식으면 어제의 열정이 남의 일처럼 느껴진다'],
        selfDestruct: ['몰입이 끝나면 벽에 부딪혀 며칠을 아무것도 못 한다', '컨디션이 바닥인데도 "마무리만 하고" 하다 밤을 샌다', '새 주제로 갈아타면 이번엔 계속 이어질 거라 믿는다'],
        cheats: ['몰입을 시작하기 전에 물·간식·알람 두 개를 세팅해 둔다. 뇌가 아니라 방을 준비하자.', '몰입은 하루에 두 덩이까지만. 끝나는 시간을 정해 두면 다음 날의 몰입도 살아남는다.', '관심이 식어도 자책 대신 "충전 기간"이라 적어 둔다. 쉬는 것도 프로젝트의 일부다.'],
        matchNote: '몰입의 문을 대신 열어 주는 BGM을 골라 주는 사람',
        rivalNote: '30초마다 알림으로 우주를 끊는 사람'
      },
      en: {
        name: 'The Rabbit-Hole Diver',
        epithet: 'Hooked until 4 a.m. · fades without a trace',
        role: 'The one who drops into one hole all night',
        quote: 'One more thing to look up, then bed. …Is that daylight?',
        body: [
          'For you, fun is not many shallow things — it is <strong>one deep thing</strong>. Hooked on a topic people ask “really, that’s fun?” about, you go through five videos, ten documents and the whole wiki. Losing track of time in that state is your biggest dopamine hit.',
          'So your output while in flow is enormous. The price is meals and sleep. You forget water, say “one more page” again and again, and the window turns pale. Warnings from people around you barely get through.',
          'The hard part is after the flame goes out. When interest fades, yesterday’s passion feels like someone else’s, and you are disappointed in yourself. <strong>Your focus does not vanish — it needs a recharge</strong>. Until the next hole appears, doing nothing is not something to feel guilty about.'
        ],
        plus: ['Stubborn depth on a single subject', 'Finding connections other people miss', 'The gift of losing yourself completely in something'],
        minus: ['Meals and sleep disappear mid-flow', 'The empty feeling when interest fades', '“One more” running past dawn'],
        spark: 'When you get hooked on something people tilt their heads at. Discovering a hole with no bottom makes the dopamine pour out.',
        burn: ['After flow ends, a “what did I even do” kind of blank day', 'Meals and sleep pushed back by “one more” every time', 'Yesterday’s passion feels like a stranger’s once interest fades'],
        selfDestruct: ['When flow ends, you hit a wall and cannot do anything for days', 'Even at rock bottom, “just finish this part” turns into a night', 'Switching to a new topic, you believe this one will stick'],
        cheats: ['Before diving in, set out water, a snack and two alarms. Prepare the room, not your brain.', 'Two flow blocks a day, maximum. A fixed end time keeps tomorrow’s flow alive.', 'When interest fades, write “recharge period” instead of scolding yourself. Rest is part of the project.'],
        matchNote: 'the one who picks the BGM that opens your flow door',
        rivalNote: 'the one who cuts your universe short with a ping every thirty seconds'
      }
    },

    /* ── 3. SCRL 쇼츠 늪 잠수러 ─────────────────────────────────── */
    scrl: {
      code: 'SCRL', tint: '#B9A0FF',
      ax: { s: 1, f: -2, n: 1, c: -2, d: 1 },
      match: 'calm', rival: 'streak',
      ko: {
        name: '쇼츠 늪 잠수러',
        epithet: '한 편만 보려다 새벽 세 시 · 손가락이 뇌를 이김',
        role: '엄지만으로 시간을 순삭하는 잠수러',
        quote: '딱 한 편만 보고 잘게. …어? 이게 왜 3시지?',
        body: [
          '당신은 쇼츠·릴스·숏폼 앞에서 시간을 잃는 쪽입니다. 한 편은 30초면 끝나니까, "한 편만"이라고 생각합니다. 그런데 다음 편은 더 웃기고 그다음 편은 더 황당합니다. <strong>3초 안에 보상을 주는 화면 앞에서 뇌가 항복</strong>한 상태입니다.',
          '밤에 특히 위험합니다. 11시에 눕는 사람이 3시까지 손가락을 움직입니다. 보고 난 뒤에는 기억나는 게 없고, 눈만 뻑뻑합니다. "내일은 다르게 해야지" 하면서 앱을 지웠다가 이틀 만에 다시 깝니다.',
          '이건 의지가 약해서가 아닙니다. <strong>무한히 다음을 주는 화면을 설계한 쪽과, 잠이 부족한 뇌가 맞붙어서</strong> 이길 수 없는 싸움입니다. 그래서 이 유형에게 필요한 건 결심이 아니라 화면을 내 손에서 잠깐 떼어 놓는 동선입니다.'
        ],
        plus: ['트렌드와 유머를 남보다 빨리 캐치함', '짧은 시간에 기분 전환하는 재주', '부담 없이 웃고 넘기는 유연함'],
        minus: ['2시간을 봤는데 뭐 봤는지 기억이 안 남', '밤에 시작하면 새벽까지 못 끊음', '보고 나서 오히려 허전하고 눈이 아픔'],
        spark: '3초 안에 웃기거나 황당한 장면이 툭 나올 때. 다음 편이 궁금해서 엄지가 멈추지 않습니다.',
        burn: ['2시간을 봤는데 뭐 봤는지 기억이 안 난다', '보고 나서 오히려 더 허전하고 공허하다', '눈은 아픈데 손은 계속 화면을 내린다'],
        selfDestruct: ['"오늘은 일찍 자야지" 하면서 눕자마자 앱을 연다', '멈추려고 앱을 지웠다가 이틀 만에 다시 깐다', '시간을 잃고 나면 화가 나서 그날 하루 전체를 포기한다'],
        cheats: ['폰 충전기를 침대에서 손이 안 닿는 곳에 둔다. 의지가 아니라 동선을 바꾸자.', '앱을 지우지 말고 "보기 전에 타이머 15분"을 걸어 둔다. 끝나는 순간 알려 준다.', '숏폼을 보려는 손이 갈 때 물 한 잔 마시기처럼 정해 둔 다른 행동 하나를 끼워 넣는다.'],
        matchNote: '내일부터 진짜 끊자고 다정하게 말해 주는 사람',
        rivalNote: '나만 빼고 연속 기록을 오늘도 채워 놓는 사람'
      },
      en: {
        name: 'The Shorts Diver',
        epithet: 'One more clip until 3 a.m. · thumb beats brain',
        role: 'The one who sinks whole evenings with a thumb',
        quote: 'Just one more and I’ll sleep. …Wait, why is it 3 a.m.?',
        body: [
          'You are the type to lose time in front of shorts and reels. One clip takes thirty seconds, so “just one” feels safe. Then the next is funnier and the one after is wilder. <strong>Your brain has surrendered to a screen that pays out every three seconds</strong>.',
          'Night is the danger zone. You lie down at eleven and your thumb is still moving at three. Afterwards you remember nothing and your eyes are dry. You delete the app, then reinstall it two days later.',
          'This is not weak willpower. <strong>A screen built to serve an endless next, against a sleepy brain,</strong> is a fight you cannot win. What helps is not another resolution but moving the screen a little further from your hand.'
        ],
        plus: ['Catching trends and jokes before anyone else', 'Flipping your mood in a minute flat', 'A light touch that laughs things off'],
        minus: ['Two hours gone with nothing to show', 'Starting at night means going until dawn', 'Feeling emptier and sorer afterwards'],
        spark: 'When a hilarious or outrageous moment lands within three seconds. You have to see the next one, and your thumb will not stop.',
        burn: ['Two hours watched, and you could not say what you saw', 'You feel emptier and more hollow afterwards', 'Your eyes hurt but your hand keeps pulling down'],
        selfDestruct: ['“Early night tonight” — and the app opens the moment you lie down', 'You delete the app to stop, then reinstall it two days later', 'After losing the evening, you write off the whole day in anger'],
        cheats: ['Put the charger out of arm’s reach from bed. Change the path, not your willpower.', 'Do not delete the app — set a fifteen-minute timer before you open it. It tells you when to stop.', 'When your hand reaches for shorts, slip in one fixed alternative, like a glass of water.'],
        matchNote: 'the one who gently says, “let’s really quit starting tomorrow”',
        rivalNote: 'the one who fills their streak every day while you are the only one missing'
      }
    },

    /* ── 4. CRCH 마감 3시간 각성러 ─────────────────────────────── */
    crch: {
      code: 'CRCH', tint: '#FF7A45',
      ax: { s: 1, f: 2, n: -1, c: 1, d: -1 },
      match: 'streak', rival: 'idle',
      ko: {
        name: '마감 3시간 각성러',
        epithet: '평소엔 멍 · 마감 앞에서만 신이 내림',
        role: '마감이 다가와야 시동이 걸리는 사람',
        quote: '3시간이면 되지. 안 되면 그때 또 3시간 남아 있잖아.',
        body: [
          '당신의 뇌는 평소에는 낮은 기어로 굴러갑니다. 그런데 마감이 코앞으로 다가오면, "이제 진짜 얼마 안 남았다"는 압박이 스위치를 켭니다. 그 순간부터 집중력이 몇 배로 올라가고, 남은 시간이 줄어드는 게 오히려 흥분됩니다.',
          '그래서 결과물은 늘 마감 직전에 나옵니다. 당신은 그걸 잘 압니다. 문제는 그 각성 모드가 몸에서 나오는 힘이라는 것입니다. 마감이 끝나면 이틀은 폐인처럼 지내고, 다시 "이번엔 미리 하자"를 외치지만 다음 마감도 똑같이 흐릅니다.',
          '이 유형은 고칠 필요가 없습니다. 다만 본능적으로 마감을 뒤로 미뤄 각성을 만드는 습관만은 조심하세요. <strong>일부러 만든 마감은 결국 몸을 갉아먹습니다.</strong> 진짜 마감보다 조금 앞선 가짜 마감을 두면, 같은 폭발력을 훨씬 건강하게 쓸 수 있습니다.'
        ],
        plus: ['압박 속에서 오히려 냉정함을 유지하는 담력', '짧은 시간에 핵심만 골라내는 순발력', '기세를 한번 타면 무섭게 밀어붙이는 집중력'],
        minus: ['마감이 없으면 시동 자체가 안 걸림', '마감 뒤에 오는 이틀간의 폐인 모드', '벼락치기 연속으로 몸이 먼저 항의함'],
        spark: '마감까지 "이제 진짜 얼마 안 남았다"는 압박이 느껴지는 순간. 남은 시간이 줄어드는 게 오히려 흥분됩니다.',
        burn: ['마감이 끝나면 하루 이틀은 폐인처럼 무기력하다', '마감이 없으면 시동 자체가 안 걸린다', '벼락치기가 반복되면 몸이 먼저 항의한다'],
        selfDestruct: ['"이번엔 미리 하자"를 매번 다음 마감에도 똑같이 반복한다', '마감을 일부러 뒤로 미뤄 각성 모드를 만든다', '끝내고 나면 보상으로 밤을 새워 다음 일정까지 망친다'],
        cheats: ['진짜 마감보다 3일 앞을 "가짜 마감"으로 달력에 박아 둔다.', '큰 일은 "마감 직전 3시간 분량"으로 쪼개 작은 마감을 여러 개로 만든다.', '각성 모드가 끝난 날은 다음 날 일정을 비워 둔다. 휴식도 마감의 일부다.'],
        matchNote: '평소에 조금씩 해 두는 걸 옆에서 함께 지켜 주는 사람',
        rivalNote: '마감 3시간 전에도 "내일 하지 뭐" 하는 사람'
      },
      en: {
        name: 'The Deadline Alchemist',
        epithet: 'Idle all day · gods arrive before the deadline',
        role: 'The one whose engine only starts when due',
        quote: 'Three hours is enough. If not, I still have another three.',
        body: [
          'Your brain rolls in low gear most of the time. Then the deadline closes in and the pressure — “this is really it” — flips a switch. Focus multiplies, and the shrinking clock actually excites you.',
          'So the work always lands at the last moment, and you know it. The trouble is that this surge is borrowed from your body. After the deadline you spend two days like a rag, vow to start early next time, and the next deadline runs exactly the same way.',
          'You do not need to be fixed. Only watch the habit of pushing deadlines back on purpose to summon the surge. <strong>A deadline you postpone is still a debt on your body.</strong> Put a fake deadline a few days early and the same blast costs you far less.'
        ],
        plus: ['Nerve that stays cool under pressure', 'Speed in finding the one thing that matters', 'A focus that storms ahead once it catches fire'],
        minus: ['No deadline, no ignition', 'Two hazy days after every deadline', 'Repeated all-nighters make your body object first'],
        spark: 'The moment the pressure of “it’s really almost due” hits. A shrinking clock excites you.',
        burn: ['For a day or two after a deadline you are a rag', 'Without a deadline, the engine will not start at all', 'Repeated last-minute pushes and your body objects first'],
        selfDestruct: ['“I’ll start early this time” repeats on the next deadline exactly the same', 'Pushing deadlines back on purpose to summon the surge', 'Celebrating a finish by staying up all night and wrecking the next day'],
        cheats: ['Put a “fake deadline” three days before the real one in your calendar.', 'Split big jobs into “three-hour last-minute chunks” so you have several small deadlines.', 'Keep the day after the surge empty. Rest is part of the deadline.'],
        matchNote: 'the one who stays beside you doing a little every day',
        rivalNote: 'the one who says “tomorrow is fine” three hours before the deadline'
      }
    },

    /* ── 5. DONE 체크박스 완주러 ───────────────────────────────── */
    done: {
      code: 'DONE', tint: '#8CFF6B',
      ax: { s: -1, f: 1, n: -2, c: 2, d: -1 },
      match: 'streak', rival: 'tab',
      ko: {
        name: '체크박스 완주러',
        epithet: '체크 표시 하나가 오늘의 보상 · 할 일 지우는 맛',
        role: '할 일을 하나씩 지워야 마음이 놓이는 사람',
        quote: '할 일이 남아 있는데 내가 어떻게 편히 자겠어.',
        body: [
          '당신에게 가장 달콤한 도파민은 거창한 성취가 아니라 <strong>작은 체크 표시</strong>입니다. 할 일 목록에서 항목 하나를 눌러 지우고 체크가 뜨는 순간, 머릿속이 맑아집니다. 그래서 당신은 일을 하기 전에 먼저 목록부터 만듭니다.',
          '이 습관 덕분에 당신은 어디서든 믿을 만한 사람입니다. 다만 목록 밖의 일은 시작조차 못 하고, 남이 내 계획에 끼어들면 짜증이 확 올라옵니다. 하루가 끝나도 목록이 다 비지 않으면 자리에 눕기가 찝찝합니다.',
          '완주력은 당신의 무기입니다. 다만 체크박스를 나를 괴롭히는 채찍으로 쓰지 마세요. 제일 중요한 일 세 개만 남기고, 나머지는 내일로 넘겨도 <strong>오늘의 당신은 충분히 일했습니다</strong>.'
        ],
        plus: ['맡은 일을 끝까지 닫는 신뢰', '순서를 정리해 헤매지 않게 하는 능력', '작은 성취에서 동력을 얻는 꾸준함'],
        minus: ['목록이 비지 않으면 쉬지 못함', '목록에 없는 일은 시작하지 못함', '못 지킨 항목 하나에 하루 전체를 망친 것처럼 느낌'],
        spark: '할 일 목록에서 항목 하나를 눌러 지우고 체크 표시가 뜰 때. 그 작은 표시가 다음 항목으로 손을 보냅니다.',
        burn: ['할 일이 다 끝나도 "더 뭘 해야 하지" 하며 불안하다', '목록에 없는 일은 시작조차 못 한다', '남이 내 계획에 끼어들면 짜증이 확 올라온다'],
        selfDestruct: ['체크박스에 스스로 알몸 서류를 올려 놓듯 스스로를 몰아붙인다', '할 일이 없어도 할 일을 새로 만들어 스스로를 닳게 한다', '못 지킨 항목 하나에 하루 전체를 "망함"으로 처리한다'],
        cheats: ['목록 맨 아래에 "쉬기" 항목을 넣는다. 체크하는 순간 미안함 없이 쉬게 된다.', '할 일은 세 개까지만. 나머지는 "내일 상자"로 옮겨 시야에서 지운다.', '못 지킨 항목은 "내일로" 버튼 한 번이면 된다. 실패가 아니라 이동이다.'],
        matchNote: '같이 잔디를 채우며 나란히 완주해 주는 사람',
        rivalNote: '체크리스트 절반에서 새 탭을 여는 사람'
      },
      en: {
        name: 'The Checkbox Finisher',
        epithet: 'A tick mark is today’s reward · crossing things off',
        role: 'The one who needs the list cleared to rest',
        quote: 'How could I sleep with unchecked boxes left on the list?',
        body: [
          'Your sweetest dopamine is not a grand achievement but <strong>a small tick mark</strong>. Tap an item off the list and the mind clears. That is why you build the list before doing the work.',
          'The habit makes you reliable everywhere. The catch: work that is not on the list never starts, and when someone edits your plan, irritation flares. At the end of the day an unfinished list makes lying down feel wrong.',
          'Finishing is your strength. Just do not use the checkbox as a whip. Keep the three things that matter most and move the rest to tomorrow — <strong>today’s you has done plenty</strong>.'
        ],
        plus: ['Trust built by closing what you take on', 'Turning a mess into a clear order', 'Steady drive drawn from small wins'],
        minus: ['Cannot rest while the list is not empty', 'Work not on the list never starts', 'One missed item and the whole day feels ruined'],
        spark: 'The moment a box gets ticked and vanishes from the list. That little mark sends your hand to the next item.',
        burn: ['Even with everything done, “what next?” keeps you uneasy', 'Work not on the list never starts', 'When someone touches your plan, irritation flares'],
        selfDestruct: ['Push yourself like a harsher boss than any manager', 'Invent new tasks when the list is empty just to grind yourself', 'Mark one missed item as the whole day being “ruined”'],
        cheats: ['Add a “rest” item at the bottom of the list. Ticking it gives you a guilt-free pause.', 'Three items only. Move the rest to a “tomorrow box” out of sight.', 'For a missed item, press “move to tomorrow”. It is a move, not a failure.'],
        matchNote: 'the one who fills the same streak beside you and finishes alongside',
        rivalNote: 'the one who opens a new tab halfway through the checklist'
      }
    },

    /* ── 6. SPND 야근 보상 소비러 ──────────────────────────────── */
    spnd: {
      code: 'SPND', tint: '#FF9ED2',
      ax: { s: 2, f: -1, n: 1, c: -1, d: 2 },
      match: 'mood', rival: 'calm',
      ko: {
        name: '야근 보상 소비러',
        epithet: '수고했으니 나에게 선물 · 결제 0.3초 배송 3일',
        role: '지친 날일수록 결제 버튼이 먼저 보이는 사람',
        quote: '이 정도 썼으면 된 거지. 내가 오늘 얼마나 힘들었는데.',
        body: [
          '당신의 결제 버튼은 힘든 하루가 끝날 때 가장 시린 곳에 있습니다. 야근, 시험, 꾸중 들은 날, "오늘은 내가 수고했으니" 하는 마음이 들면 손은 이미 장바구니를 열고 있습니다. <strong>보상 소비는 당신에게 스스로를 위로하는 언어</strong>입니다.',
          '문제는 그 위로가 택배를 뜯는 순간까지밖에 가지 못한다는 것. 상자를 여는 설렘은 5분, 그다음에 남는 건 "뭐 샀지" 하는 마음과 카드값 문자입니다. 그리고 다음 힘든 날, 같은 루트를 또 탑니다.',
          '이 유형은 돈을 못 참는 사람이 아니라 <strong>보상에 굶주린 사람</strong>입니다. 결제를 막는 것보다, 돈을 안 들이고 오늘을 위로하는 방법을 하나쯤 더 만들어 두는 편이 훨씬 잘 듣습니다.'
        ],
        plus: ['힘든 날 자기 마음을 알아봐 주는 다정함', '분위기를 바꾸는 결단력', '받은 만큼 사람에게 씀씀이가 좋음'],
        minus: ['지친 날일수록 결제 금액이 커짐', '택배를 뜯고 나면 기대만큼 설레지 않음', '사고 싶은 게 없는데도 뭔가를 찾고 있음'],
        spark: '힘든 하루를 끝낸 직후, "오늘은 내가 수고했으니" 하는 순간. 결제 버튼과 택배 도착 알림이 작은 도파민입니다.',
        burn: ['택배를 뜯고 나면 기대만큼 안 설레고 빈 느낌', '카드값 문자를 보고 나서야 "또 했네" 한다', '사고 싶은 게 없는데도 무언가를 찾고 있다'],
        selfDestruct: ['지친 날일수록 결제 금액이 커진다', '배달 앱 할인 알림만 봐도 일단 장바구니를 연다', '산 물건을 안 쓰고 방치해 두고 다음 보상을 또 찾는다'],
        cheats: ['장바구니에 담은 뒤 "3일 뒤에도 사고 싶으면" 결제. 메마른 날 대신 컨디션 좋은 날의 내가 고르게 한다.', '보상 예산을 통장에 따로 만들어 둔다. 마음껏 써도 되는 돈이라면 죄책감도 없다.', '결제 전에 "30분 뒤에도 원할까"를 스스로 묻는다. 대부분 30분이면 식는다.'],
        matchNote: '돈 안 들이고 기분까지 바꿔 주는 사람',
        rivalNote: '장바구니에 담고 3일씩 재우는 사람'
      },
      en: {
        name: 'The Reward Shopper',
        epithet: 'I earned this · 0.3-second payment, 3-day delivery',
        role: 'The one whose pay button lights up after a hard day',
        quote: 'This much is fair. You have no idea what I survived today.',
        body: [
          'Your pay button sits on the sore spot left by a hard day. Overtime, an exam, a scolding — the moment “I earned this today” enters your head, your hand is already in the cart. <strong>Reward spending is how you comfort yourself</strong>.',
          'The trouble is that the comfort only lasts until the box is open. The thrill is five minutes; then comes “what did I even buy” and the card statement. And the next hard day takes the same route.',
          'You are not bad with money — you are <strong>starving for a reward</strong>. Blocking the payment works less well than adding one more way to comfort yourself that costs nothing.'
        ],
        plus: ['Kindness that recognises your own hard day', 'Quickness at changing the mood', 'Generosity with people who give to you'],
        minus: ['The bill grows on the days you are most tired', 'The parcel is less exciting than expected', 'Looking for something to buy when you want nothing'],
        spark: 'Right after a hard day, the “I earned this today” moment. The pay button and the delivery notification are small hits.',
        burn: ['The parcel is less exciting than expected and leaves you flat', '“Again?” only after the card message arrives', 'Hunting for something to buy when nothing is really wanted'],
        selfDestruct: ['The bill gets bigger on the most exhausting days', 'A delivery-app discount alone opens the cart', 'Bought things sit unused while you hunt the next reward'],
        cheats: ['After filling the cart, pay only if you still want it three days later. Let the rested you choose, not the drained one.', 'Keep a separate “reward budget” account. Money you are allowed to spend carries no guilt.', 'Before paying, ask whether you will still want it in thirty minutes. Most things cool off by then.'],
        matchNote: 'the one who lifts your mood without spending a won',
        rivalNote: 'the one who parks things in the cart for three days'
      }
    },

    /* ── 7. PING 빨간 뱃지 사냥꾼 ──────────────────────────────── */
    ping: {
      code: 'PING', tint: '#FF5A5F',
      ax: { s: 2, f: -2, n: 0, c: 0, d: 2 },
      match: 'sprk', rival: 'flow',
      ko: {
        name: '빨간 뱃지 사냥꾼',
        epithet: '알림음에 심장이 먼저 반응 · 빨간 뱃지 없으면 불안',
        role: '알림이 울리면 제일 먼저 달려가는 사람',
        quote: '잠깐만, 이거 답장만 하고. …어, 또 왔네.',
        body: [
          '당신의 뇌는 알림 소리에 정직합니다. 톡 하고 울리는 순간 심장이 먼저 반응하고, 빨간 뱃지 숫자가 하나씩 사라질 때 작은 쾌감이 올라옵니다. 내가 보낸 메시지에 "읽음"이나 하트가 뜨는 것도 하루의 작은 보상입니다.',
          '그래서 관계에서 발이 빠릅니다. 다만 알림이 조용하면 오히려 불안해집니다. "나 뭐 잘못했나", "나 빼고 얘기하나" 하며 폰을 들여다보게 됩니다. 대화를 다 읽고도 계속 들어가 보는 건 <strong>내용이 궁금해서가 아니라 반응이 궁금해서</strong>입니다.',
          '당신의 빠른 반응은 사람을 살리는 재주입니다. 다만 하루에 몇 번씩 심장을 쿵쾅대게 만드는 알림은 사람이 아니라 기계가 보내는 것입니다. <strong>사람의 연락만 울리게</strong> 해 두면, 같은 재주를 훨씬 편하게 쓸 수 있습니다.'
        ],
        plus: ['누가 말을 걸면 바로 반응해 주는 성의', '관계의 온도를 빠르게 읽는 감각', '메시지 하나로 분위기를 살리는 재주'],
        minus: ['알림이 안 오면 나만 소외된 것 같음', '대화를 다 봤어도 계속 폰을 들여다봄', '알림 소리에 놀라 심장이 자주 쿵쾅댐'],
        spark: '빨간 뱃지 숫자가 하나씩 사라질 때, 내 메시지에 "읽음"·하트·답장이 톡 뜰 때입니다.',
        burn: ['알림이 안 오면 나 혼자 소외된 것 같다', '대화를 다 봤어도 폰을 계속 들여다본다', '알림 소리에 놀라서 심장이 자주 쿵쾅댄다'],
        selfDestruct: ['단톡방 분위기가 조금만 이상해도 하루 종일 그 창만 본다', '음소거한 줄 모르고 조용하면 "나 뭐 잘못했나" 한다', '알림이 없는데도 가짜로 진동이 느껴진다'],
        cheats: ['앱별 알림을 끄고 "사람"에게 오는 연락만 울리게 한다.', '하루 두 번, 정해진 시간에만 알림을 확인한다. 확인하는 시간을 정하면 기다리기가 쉬워진다.', '폰을 엎어 두고 뱃지 숫자를 아예 안 보이게 한다. 안 보이면 덜 궁금하다.'],
        matchNote: '내 알림에 0.5초 만에 신나게 답해 주는 사람',
        rivalNote: '무음 모드로 우주에 들어가 버리는 사람'
      },
      en: {
        name: 'The Notification Hunter',
        epithet: 'Heart answers the ping first · no red badge, no peace',
        role: 'The one who runs first when the phone lights up',
        quote: 'Wait, one reply and I’m done. …Oh, another one.',
        body: [
          'Your brain is honest about notification sounds. The ping goes off and your heart answers first; each red badge that disappears is a tiny lift. A “read” or a heart on your message is one of the day’s small rewards too.',
          'That makes you quick in relationships. But silence makes you uneasy. “Did I do something?”, “are they talking without me?” — and you are back in the phone. Reopening a chat you already read is not about the content; <strong>it is about the reaction</strong>.',
          'Your quick response is a gift that can save someone’s day. Still, the pings that make your heart jump ten times a day come from machines, not people. <strong>Let only people ring</strong> and the same gift costs you far less.'
        ],
        plus: ['The courtesy of answering as soon as someone speaks', 'Reading the temperature of a relationship fast', 'Lifting a room with a single message'],
        minus: ['Silence makes you feel left out', 'Reopening a chat you have already read', 'A heart that jumps every time the phone sounds'],
        spark: 'When the red badge disappears one by one — when “read”, a heart or a reply pops up on your message.',
        burn: ['Silence in the chat makes you feel left out', 'You keep looking at the phone after reading everything', 'The ping makes your heart jump again and again'],
        selfDestruct: ['One odd shift in the group chat and you watch that window all day', 'When it is quiet you think “did I do something?” — you muted it yourself', 'You feel phantom vibrations with no notification at all'],
        cheats: ['Turn off app notifications and leave only people ringing.', 'Check notifications twice a day at set times. Fixed check times make waiting easier.', 'Put the phone face down and hide the badge numbers. Out of sight, less to wonder.'],
        matchNote: 'the one who answers your ping in half a second, all excited',
        rivalNote: 'the one who goes silent and disappears into their own universe'
      }
    },

    /* ── 8. IDLE 멍때리기 대장 ─────────────────────────────────── */
    idle: {
      code: 'IDLE', tint: '#93A1B0',
      ax: { s: -2, f: -2, n: -1, c: -1, d: 2 },
      match: 'calm', rival: 'crch',
      ko: {
        name: '멍때리기 대장',
        epithet: '할 일 3개 쌓이면 머리 하얗게 지직 · 출발선에서 멈춤',
        role: '할 일이 많을수록 오히려 멍해지는 사람',
        quote: '뭘 먼저 해야 하지… 하다가 사진첩을 열었었나?',
        body: [
          '당신은 게을러서 멍때리는 게 아닙니다. 할 일이 세 개쯤 한꺼번에 쌓이면 뇌가 과부하에 걸려 하얗게 지직합니다. 어디서부터 손대야 할지 모르겠고, 그러다 손이 폰으로 가고, 30분 뒤에야 다시 자세를 고칩니다.',
          '그리고 나면 죄책감이 밀려옵니다. "오늘 뭐 했지", "나는 왜 이것밖에 안 되지". 하지만 그 죄책감은 시작을 돕기는커녕 더 무겁게 눌러서, 다음 날도 같은 출발선에 서게 만듭니다.',
          '당신에게 필요한 건 의지가 아니라 <strong>문턱을 낮추는 것</strong>입니다. 세 개가 아니라 제일 작은 것 하나만, 다 끝내기 아니라 5분만. 일단 손이 움직이면, 멍하니 있던 뇌가 조금씩 깨어납니다.'
        ],
        plus: ['바쁜 세상에서 잠깐 멈춰 서는 여유', '남에게 휩쓸리지 않고 자기 속도를 아는 감각', '머리가 맑아질 때까지 기다릴 줄 아는 인내'],
        minus: ['할 일이 많을수록 아무것도 못 함', '하루가 지나고 "오늘 뭐 했지" 하며 자책함', '시작 버튼 앞에서 몸이 무거워짐'],
        spark: '아무것도 안 해도 되는 진짜 빈 시간. 아무 기대도 없는 휴일 아침에 빈둥거리다 보면 오히려 머리가 맑아집니다.',
        burn: ['해야 할 게 많을수록 오히려 아무것도 못 한다', '하루가 지나고 "오늘 뭐 했지" 하며 자책한다', '시작 버튼 앞에서 몸이 무거워진다'],
        selfDestruct: ['할 일 세 개가 떠오르는 순간 폰부터 집는다', '"준비만 되면 시작하지" 하면서 준비물만 산다', '미룬 일을 생각하며 밤새 뒤척이고 아침엔 더 못 한다'],
        cheats: ['할 일은 종이에 세 개만 적고, 제일 작은 것 하나만 5분 한다. 시작 계단을 낮추자.', '머리가 하얘지면 물 한 잔 마시고 창문을 연다. 5분 멍때리기를 "예정된 휴식"으로 바꿔 보자.', '타이머 10분을 걸고 "시작만 하기"를 목표로 삼는다. 끝내려 하지 말고 손만 올린다.'],
        matchNote: '멍하니 있는 나를 재촉하지 않고 기다려 주는 사람',
        rivalNote: '나를 밤새 각성 모드로 몰아넣는 사람'
      },
      en: {
        name: 'The Blank-Screen Champ',
        epithet: 'Three tasks pile up, brain goes white · stuck at the start',
        role: 'The one who goes blank when the list gets long',
        quote: 'Which one first… did I just open my photos app?',
        body: [
          'You are not lazy. When three tasks pile up at once your brain overloads and goes white. You cannot see where to start, your hand drifts to your phone, and thirty minutes later you shift position.',
          'Then the guilt arrives. “What did I do today?”, “why am I like this?”. But guilt never helps you start — it presses harder, and the next day you stand at the same starting line.',
          'What you need is not more will but <strong>a lower step</strong>. Not three tasks — the smallest one. Not finish — five minutes. Once your hand moves, the blank brain starts to wake up.'
        ],
        plus: ['The pause the busy world forgets to take', 'A sense of your own pace that others cannot sweep away', 'Patience to wait until the mind clears'],
        minus: ['The more there is to do, the less gets done', 'Endless self-blame at the end of the day', 'A body that turns heavy at the start button'],
        spark: 'Truly empty time with nothing required. A holiday morning with no expectations often clears your head.',
        burn: ['The more there is to do, the less you can do', 'At day’s end you scold yourself: “what did I do today?”', 'Your body turns heavy in front of the start button'],
        selfDestruct: ['The moment three tasks come to mind, the phone is in your hand', '“I’ll start once I’m prepared” — and only the supplies get bought', 'Tossing all night over postponed work, and even less done in the morning'],
        cheats: ['Write only three things on paper and do the smallest one for five minutes. Lower the step.', 'When the brain goes white, drink water and open a window. Turn five blank minutes into a “scheduled rest”.', 'Set a ten-minute timer and make “just start” the goal. Do not aim to finish — just put your hands on it.'],
        matchNote: 'the one who waits for your blank moments without hurrying you',
        rivalNote: 'the one who drags you into all-night surge mode'
      }
    },

    /* ── 9. CALM 뇌 절전 수도승 ───────────────────────────────── */
    calm: {
      code: 'CALM', tint: '#A7E8D0',
      ax: { s: -2, f: 1, n: -2, c: 1, d: -2 },
      match: 'idle', rival: 'sprk',
      ko: {
        name: '뇌 절전 수도승',
        epithet: '알림 끄고 조용히 · 도파민은 아껴 쓴다',
        role: '자극을 아껴 좋은 순간을 오래 남기는 사람',
        quote: '자극은 필요할 때만. 평온이 제일 비싼 사치야.',
        body: [
          '당신은 자극이 쏟아지는 세상에서 스스로 숨을 고르는 쪽입니다. 알림은 꺼 두고, 숏폼보다는 긴 영상 한 편, 자극적인 소식보다는 조용한 저녁을 고릅니다. 화려한 순간보다 <strong>오래 가는 평온</strong>이 당신에게는 더 큰 보상입니다.',
          '그래서 당신은 잘 흔들리지 않습니다. 다만 너무 아껴 쓰다 보면 좋아하는 게 뭔지 흐려지고, 남들이 신나 할 때 "그래서 어쩌라고"가 먼저 나오기도 합니다. 절제가 지나치면 하루가 재미없는 일과표가 됩니다.',
          '이 유형의 도파민은 양이 아니라 <strong>농도</strong>입니다. 아껴 둔 좋은 것을 일주일에 한 번 마음껏 꺼내 쓰세요. 그 한 번이 나머지 엿새를 버티게 해 줍니다.'
        ],
        plus: ['남의 자극에 쉽게 흔들리지 않는 평정', '조용한 일상에서 기쁨을 찾는 감각', '오래 보고 오래 견디는 지구력'],
        minus: ['절제하다 보니 좋아하는 게 뭔지 흐려짐', '재미없는 날이 쌓이면 문득 허무해짐', '남들이 신나 할 때 자기도 모르게 온도를 낮춤'],
        spark: '정말 좋아하는 것 하나를 오랜만에 만날 때. 아껴 둔 탓인지 그 순간이 몇 배로 반짝입니다.',
        burn: ['너무 절제하다 보니 좋아하는 게 뭔지 흐려졌다', '재미없는 하루가 쌓이면 문득 허무해진다', '남들이 신나 할 때 "그래서 어쩌라고"가 먼저 나온다'],
        selfDestruct: ['"이 정도면 됐지" 하며 재미를 스스로 허락하지 않는다', '괜히 아무것도 안 하며 무자극에 스스로 갇힌다', '에너지를 아껴 쓴다며 필요한 변화를 미룬다'],
        cheats: ['주 1회 "계획된 도파민"을 예약한다. 이 날은 마음껏 좋아하는 걸 즐긴다.', '아끼던 명곡·영화를 오늘 하나 꺼내 본다. 아껴 두면 그날이 더 반짝인다.', '무자극을 강요하지 말고, "좋은 자극"을 고르는 데에만 절제를 쓴다.'],
        matchNote: '같이 아무것도 안 하고 누워 있어도 편한 사람',
        rivalNote: '새벽마다 세상 바꿀 계획을 들고 오는 사람'
      },
      en: {
        name: 'The Dopamine Monk',
        epithet: 'Notifications off · dopamine spent sparingly',
        role: 'The one who saves the good moments for when they count',
        quote: 'Stimulus only when needed. Calm is the most expensive luxury.',
        body: [
          'In a world flooding you with stimulus, you are the one who finds your breath. Notifications off, a long film over shorts, a quiet evening over breaking noise. Lasting calm rewards you more than a bright moment.',
          'So you are hard to shake. But saving too much can blur what you actually love, and when others get excited your first thought becomes “so what?”. Restraint taken too far turns the day into a dull timetable.',
          'Your dopamine is not about quantity but <strong>concentration</strong>. Once a week, take out something you have saved and enjoy it fully. That one day carries the other six.'
        ],
        plus: ['Calm that other people’s noise cannot move', 'Finding joy in an ordinary quiet day', 'Endurance to watch things for a long time'],
        minus: ['Restraint blurs what you love', 'Too many flat days end in a quiet emptiness', 'You cool the room before you notice'],
        spark: 'Meeting the one thing you truly love after a long wait. Because you saved it, the moment shines several times brighter.',
        burn: ['So much restraint that you forget what you love', 'Too many dull days leave you hollow', '“So what?” arrives before anything else when others cheer'],
        selfDestruct: ['“This much is enough” — you never give yourself permission to enjoy', 'Sitting in no-stimulus by yourself for no reason', 'Calling it saving energy and postponing the change you need'],
        cheats: ['Book one “planned dopamine” day a week. On that day enjoy what you love without limits.', 'Take out one saved song or film today. Saving it makes that day shine.', 'Do not force zero stimulus; spend your restraint only on choosing good stimulus.'],
        matchNote: 'the one who can lie beside you doing nothing at all',
        rivalNote: 'the one who arrives at dawn with a plan to change the world'
      }
    },

    /* ── 10. TAB 탭 47개 멀티태스커 ────────────────────────────── */
    tab: {
      code: 'TAB', tint: '#7AA2FF',
      ax: { s: 1, f: -1, n: 2, c: -1, d: 0 },
      match: 'flow', rival: 'done',
      ko: {
        name: '탭 47개 멀티태스커',
        epithet: '탭은 47개 · 닫는 법을 잊음 · 뭐 하려고 열었더라',
        role: '궁금한 게 생기면 일단 새 탭을 여는 사람',
        quote: '이것도 궁금하고 저것도 궁금한데 뭘 보던 거지?',
        body: [
          '당신의 뇌는 호기심에 솔직합니다. 뭔가 궁금하면 지나칠 수 없어서 바로 새 탭을 엽니다. 그러다 그 안에서 또 궁금한 게 생기고, 탭은 어느새 47개가 되어 있습니다. 하나를 보는 중에 다른 것도 같이 보는 이 멀티태스킹이 당신의 도파민입니다.',
          '덕분에 세상 돌아가는 건 빨리 압니다. 하지만 탭이 많아질수록 집중은 5분을 못 넘기고, 읽을 것만 잔뜩 쌓아 둔 채 하나도 제대로 못 봅니다. 뭔가 바쁜 느낌은 나는데 성취감은 없습니다.',
          '당신의 호기심은 좋은 자산입니다. <strong>다만 호기심은 한 번에 하나씩만</strong> 따라가야 결실이 됩니다. 탭을 닫는 게 아니라, 지금 볼 것 하나만 남겨 두는 연습을 해 보세요.'
        ],
        plus: ['세상 돌아가는 소식을 빠르게 캐치함', '여러 분야를 넘나드는 넓은 시야', '궁금한 것을 끝까지 파고들 재료가 많음'],
        minus: ['탭이 많아질수록 집중이 5분을 못 넘김', '읽을 것만 쌓아 두고 하나도 못 읽음', '바쁜 느낌만 들고 성취감은 없음'],
        spark: '머리에 궁금증이 생겨 새 탭을 여는 순간. 호기심이 다음 탭으로 이어질 때 가장 눈이 반짝입니다.',
        burn: ['탭을 스무 개 넘게 열어 두고 결국 아무것도 제대로 못 본다', '집중이 5분을 넘기지 못하고 계속 딴짓한다', '머리가 잘 안 들어오고 멍하다'],
        selfDestruct: ['읽을 것만 쌓아 두고 하나도 안 읽는다', '하나를 끝내기 전에 다음 궁금증으로 갈아탄다', '탭이 많을수록 성취감은 없는데 바쁜 느낌만 든다'],
        cheats: ['"새 탭 하나를 열면 탭 하나를 닫는다" 규칙을 정한다. 양을 늘리지 않는다.', '지금 볼 것 하나만 남기고 나머지는 책갈피에 넣는다. 닥쳐 둔 탭은 잊힌다.', '읽고 싶은 것 세 개만 남기고 나머지는 지운다. 필요한 건 대체로 다시 찾게 된다.'],
        matchNote: '열어 둔 탭 하나를 끝까지 읽어 주는 사람',
        rivalNote: '체크리스트를 줄줄이 지워 내는 사람'
      },
      en: {
        name: 'The Tab Hoarder',
        epithet: 'Forty-seven tabs · forgot how to close · what was I doing?',
        role: 'The one who opens a new tab the moment curiosity strikes',
        quote: 'Curious about this, curious about that — what was I looking at?',
        body: [
          'Your brain is honest about curiosity. If something raises a question you cannot pass it by — a new tab opens at once. Inside it another question appears, and before long there are forty-seven tabs. Watching one thing while opening another is your dopamine.',
          'You know what is happening in the world faster than anyone. But the more tabs, the shorter the attention: five minutes at most, a pile of unread things, nothing properly looked at. Busy feeling, no sense of achievement.',
          'Curiosity is a real asset. <strong>It just has to go one at a time</strong> to bear fruit. Do not practise closing tabs — practise leaving only the one you are looking at now.'
        ],
        plus: ['Catching what is going on in the world fast', 'A wide view across many fields', 'Plenty of raw material for curiosity'],
        minus: ['Attention drops below five minutes as tabs pile up', 'Saving things to read and reading none of them', 'Busy feeling, no accomplishment'],
        spark: 'The moment a question forms and a new tab opens. Your eyes shine brightest when curiosity leads to the next tab.',
        burn: ['Twenty tabs open and nothing properly seen', 'Focus never lasts five minutes before wandering', 'Words stop going in and the head fogs'],
        selfDestruct: ['Piling up things to read and reading none', 'Jumping to the next curiosity before finishing this one', 'More tabs, less accomplishment, more busy feeling'],
        cheats: ['Rule: open one tab, close one tab. Do not grow the pile.', 'Leave only what you are looking at, bookmark the rest. Shelved tabs are forgotten.', 'Keep three things you want to read and delete the rest. You will usually find what matters again.'],
        matchNote: 'the one who reads one of your open tabs all the way through',
        rivalNote: 'the one who ticks off a checklist line after line'
      }
    },

    /* ── 11. STREAK 연속 기록 수호자 ───────────────────────────── */
    streak: {
      code: 'STREAK', tint: '#E2FF00',
      ax: { s: 0, f: 0, n: 0, c: 2, d: -1 },
      match: 'done', rival: 'scrl',
      ko: {
        name: '연속 기록 수호자',
        epithet: '연속 47일째 · 오늘도 잠들기 전에 지킨다',
        role: '연속 기록에 목숨 거는 사람',
        quote: '오늘만 빠지면 47일이 날아가. 그러니까 48일째 가자.',
        body: [
          '당신에게 도파민을 주는 건 남들이 알아주는 성과가 아니라 <strong>연속 기록</strong>입니다. 출석, 잔디, 스트릭, 학습 앱의 불꽃 아이콘. 숫자가 47일에서 48일로 바뀌는 걸 보는 순간, 오늘 하루가 이겨진 기분이 듭니다.',
          '덕분에 당신은 한번 시작한 걸 쉽게 놓지 않습니다. 다만 그 기록이 나를 위해 있는 게 아니라 내가 기록을 위해 있는 것처럼 돌변할 때가 있습니다. 아파도, 의미 없는 날에도 "오늘 것만 하고 자자"며 밤을 샙니다.',
          '기록은 나를 위한 도구입니다. <strong>하루 1분만 해도 숫자가 오르는 앱</strong>을 고르고, 한 번쯤 끊겨도 다시 시작하면 됩니다. 연속보다 중요한 건 "내가 이걸 하고 있는 사람"이라는 사실입니다.'
        ],
        plus: ['한번 시작한 것을 이어 가는 끈기', '매일 조금씩 쌓아 나가는 꾸준함', '작은 약속을 자기 자신에게 지키는 성실'],
        minus: ['기록이 끊어지면 그 자체로 며칠 기운이 빠짐', '의미 없어진 날에도 숫자를 지키려 보냄', '쉬는 날까지 무슨 기록을 만들 수 없나 생각함'],
        spark: '연속 기록이 "47일"에서 "48일"로 바뀌는 순간. 숫자가 올라가는 걸 보면 오늘 하루가 이겨진 기분입니다.',
        burn: ['기록이 끊어지면 그 자체로 며칠 기운이 빠진다', '의미 없어진 날에도 숫자를 지키려 보낸다', '쉬는 날까지 무슨 기록을 만들 수 없나 생각한다'],
        selfDestruct: ['아파도 "오늘 것만 하고 자자"며 밤을 샌다', '연속 기록이 깨지면 다른 앱 기록까지 다 포기한다', '기록을 유지하려고 한 일을 되레 대충 하게 된다'],
        cheats: ['"최소 1분"만 해도 기록이 오르는 앱을 고른다. 컨디션 나쁜 날을 위한 안전판.', '일주일에 한 번 "프리 패스"를 써 둔다. 끊겨도 다시 시작하면 기록은 이어진다.', '숫자보다 "내가 이걸 하고 있다"는 사실을 먼저 본다. 기록은 나를 위해 있는 거다.'],
        matchNote: '같이 잔디를 채우며 나란히 완주해 주는 사람',
        rivalNote: '잔디는 다 말리고 시간만 태우는 사람'
      },
      en: {
        name: 'The Streak Keeper',
        epithet: 'Day 47 in a row · still kept before bed',
        role: 'The one who stakes everything on a streak',
        quote: 'Miss today and 47 days are gone. So make it 48.',
        body: [
          'What feeds you is not applause but <strong>a consecutive streak</strong>. Attendance, grass, a flame icon on a learning app. The moment the number turns from day 47 to 48, the day feels won.',
          'So once you start, you do not let go easily. But the streak can stop serving you and start ruling you. Even when you are ill, even on an empty day, “just today’s bit and then bed” turns into a late night.',
          'The streak is a tool for you. <strong>Pick an app where one minute counts</strong>, and if the chain breaks, simply start again. What matters more than the number is the fact that you are a person who does this.'
        ],
        plus: ['Grit that keeps going once started', 'Steady accumulation a little every day', 'Honesty that keeps small promises to yourself'],
        minus: ['A broken streak drains you for days', 'Spending days protecting a number that no longer means anything', 'Wondering what to track even on rest days'],
        spark: 'The moment the streak ticks from 47 to 48. Seeing the number rise makes the day feel won.',
        burn: ['A broken streak drains you for days', 'Spending days protecting a number that no longer means anything', 'Wondering what to track even on rest days'],
        selfDestruct: ['Sick or not, “just today’s bit” turns into all night', 'A broken streak makes you drop every other app’s record too', 'Keeping the streak makes you do the actual work carelessly'],
        cheats: ['Choose an app where one minute counts. That is your safety net for bad days.', 'Use one free pass a week. If it breaks, restart and the chain continues.', 'Look at “I am someone who does this” before the number. The streak is for you.'],
        matchNote: 'the one who fills the grass beside you and finishes alongside',
        rivalNote: 'the one whose grass is dry while they burn the night away'
      }
    },

    /* ── 12. MOOD 플레이리스트 연금술사 ────────────────────────── */
    mood: {
      code: 'MOOD', tint: '#FFC75A',
      ax: { s: 1, f: 1, n: 1, c: 0, d: -1 },
      match: 'flow', rival: 'ping',
      ko: {
        name: '플레이리스트 연금술사',
        epithet: '기분은 노래로 맞춤 · 오늘의 나는 BGM이 정한다',
        role: '음악으로 하루의 온도를 바꾸는 사람',
        quote: '기분이 안 좋으면 일단 노래를 바꿔야 해. 진짜로 바뀌거든.',
        body: [
          '당신에게 음악은 배경음이 아니라 <strong>기분을 바꾸는 도구</strong>입니다. 기분이 가라앉으면 일단 플레이리스트를 엽니다. 그날의 나에게 딱 맞는 노래를 찾아 첫 소절이 귀에 꽂히는 순간, 세상의 온도가 한 칸 올라갑니다.',
          '그래서 당신은 감정을 말보다 분위기로 표현합니다. 말하지 못한 서운함은 슬픈 노래에 실어 혼자 앓고, 기분이 안 풀리는 날엔 플레이리스트만 바꾸다 몇 시간을 보냅니다. 좋은 노래를 찾는 것도 좋지만, 노래가 안 와닿는 날은 더 깊이 가라앉습니다.',
          '당신의 재주는 남의 하루도 바꿔 준다는 것입니다. 그 재주를 자기 자신에게도 한 번 써 보세요. <strong>기분별 목록을 미리 만들어 두면</strong>, 바닥인 날엔 고민 없이 "회복" 목록 하나만 틀면 됩니다.'
        ],
        plus: ['분위기를 한 번에 바꾸는 감각', '말하지 못한 마음을 음악으로 달래는 감수성', '사람의 기분을 편하게 만드는 재주'],
        minus: ['노래가 안 와닿는 날에는 기분이 크게 가라앉음', '기분에 맞는 노래를 고르다만 몇 시간을 보냄', '서운함을 노래 가사에 실어 혼자 앓음'],
        spark: '그날의 기분에 딱 맞는 노래를 찾았을 때. 첫 소절이 귀에 꽂히는 순간 하루의 온도가 바뀝니다.',
        burn: ['노래가 안 와닿는 날이면 기분이 바닥까지 내려간다', '기분을 남한테 맞춰 주던 날엔 밤에 몰아서 뒤집힌다', '플레이리스트를 고르는데만 30분이 날아간다'],
        selfDestruct: ['기분이 가라앉으면 좋은 노래를 찾기보다 슬픈 노래만 골라 더 가라앉는다', '집중이 안 되면 노래를 계속 바꾸면서 결국 아무것도 못 한다', '말하지 못한 서운함을 노래 가사에 실어 혼자 앓는다'],
        cheats: ['기분별 목록("집중"·"회복"·"기분 전환")을 미리 만들어 두고 상황에 맞게 딱 하나만 고른다.', '기분이 가라앉은 날은 "회복" 목록을 자동 재생으로 걸어 두고 10분만 믿고 맡긴다.', '한 곡을 끝까지 듣는다. 넘기지 않고 끝까지 듣는 것만으로 뇌가 국물을 낸다.'],
        matchNote: '같이 몰입의 세계로 들어가 주는 사람',
        rivalNote: '첫 소절부터 알림음으로 끊어 대는 사람'
      },
      en: {
        name: 'The Playlist Alchemist',
        epithet: 'Mood tuned by song · today’s me is set by the BGM',
        role: 'The one who changes the day’s temperature with music',
        quote: 'If I feel bad, I change the song first. It really works.',
        body: [
          'For you music is not background — it is <strong>a tool that changes the mood</strong>. When you feel low the playlist opens first. Find the song that fits today, hear the first line, and the temperature of the world lifts a notch.',
          'So you express feelings through atmosphere rather than words. Unspoken hurt rides on a sad song and gets carried alone; on a stuck day you spend hours just switching playlists. Good songs help, but on days when music does not land you sink deeper.',
          'Your gift also changes other people’s days. Use it on yourself once: <strong>build mood lists in advance</strong>, and on the bottom days you press one button — “recovery” — with no thinking required.'
        ],
        plus: ['A feel for changing a room’s mood in one move', 'Sensitivity that soothes the unspoken with music', 'A gift for putting people at ease'],
        minus: ['When music does not land, the mood drops hard', 'Hours go into choosing the right song', 'Swallowing hurt through lyrics alone'],
        spark: 'Finding the song that matches the day. The first line lands and the day’s temperature changes.',
        burn: ['When music does not reach you, the mood falls to the floor', 'Days spent matching everyone else’s mood flip over at night', 'Thirty minutes vanish just picking a playlist'],
        selfDestruct: ['On low days you choose only sad songs and sink further', 'Restless, you keep skipping tracks and finish nothing', 'Unspoken hurt rides on lyrics and is carried alone'],
        cheats: ['Make “focus”, “recovery” and “reset” lists in advance and pick exactly one for the moment.', 'On a low day, autoplay the “recovery” list and trust it for ten minutes.', 'Listen to one song all the way through. Not skipping does half the work.'],
        matchNote: 'the one who dives into the same deep world beside you',
        rivalNote: 'the one who cuts the first line with a ping'
      }
    }
  };

  /* ---------- 문항 16 · 4지선다 (자리마다 유형 고르게 배치) ---------- */
  var Q = [
    { ko: '새벽 1시 47분, 이불 속에서 폰을 들고 있다. 11시에 자려고 누운 사람이 여태 이러고 있다.',
      en: '1:47 a.m., phone in hand under the covers. You lay down at 11 to sleep.',
      o: [
        { t: 'calm', x: 'idle', ko: '폰을 방 반대편에 던져 두고 눈을 감는다. 안 되면 따뜻한 물 한 잔 마시고 자자.', en: 'Toss the phone across the room and close your eyes. If that fails, warm water and bed.' },
        { t: 'sprk', x: 'flow', ko: '갑자기 번쩍 떠오른 아이디어가 있어서 메모장을 연다. 여기서 정리 안 하면 사라질 것 같다.', en: 'A lightbulb idea just hit — you open your notes before it disappears.' },
        { t: 'spnd', x: 'ping', ko: '배가 고파서 배달 앱을 연다. 자정 넘어 담은 야식은 왜 다 맛있어 보이지.', en: 'You are hungry, so the delivery app opens. Everything after midnight looks delicious.' },
        { t: 'scrl', x: 'tab', ko: '쇼츠 "딱 한 편만" 보려고 했는데, 지금 47번째 영상이다.', en: 'You said “just one short” — this is the forty-seventh.' }
      ] },

    { ko: '내일이 마감인데, 아직 첫 줄도 못 적었다. 지금 오후 9시다.',
      en: 'Deadline tomorrow, and you have not written the first line. It is 9 p.m.',
      o: [
        { t: 'mood', x: 'calm', ko: '스피커부터 켜고 집중 플레이리스트를 고른다. 분위기가 잡혀야 손이 움직인다.', en: 'Speaker first, focus playlist next. Your hands only move once the mood is set.' },
        { t: 'crch', x: 'done', ko: '일단 자고 새벽 4시에 일어나서 3시간 만에 끝내 버린다. 그게 오히려 집중된다.', en: 'Sleep first, wake at 4 a.m. and knock it out in three hours. You focus better that way.' },
        { t: 'idle', x: 'tab', ko: '앉아서 뭘 먼저 해야 하지… 하다가 방 정리를 시작하고, 1시간 뒤에 사진첩을 보고 있다.', en: 'Sit down, wonder where to start… and an hour later you are tidying the room and scrolling your photos.' },
        { t: 'done', x: 'streak', ko: '체크리스트부터 만든다. "자료 찾기, 개요 쓰기, 마무리" 하나씩 지워 나가면 마음이 놓인다.', en: 'Make the checklist first — research, outline, finish — and tick them off one by one.' }
      ] },

    { ko: '카톡이 왔다. 읽었는데 답장이 안 된다.',
      en: 'A message arrives. You read it. You cannot bring yourself to reply.',
      o: [
        { t: 'idle', x: 'calm', ko: '답장을 쓰다가 지우고, 또 쓰다가 지운다. 세 시간째 "음" 한 글자만 남았다.', en: 'Type, delete, type, delete. Three hours later the only thing left is a single “mm”.' },
        { t: 'ping', x: 'spnd', ko: '알림 뜬 지 2초 만에 답장을 보낸다. "ㅇㅋ!" 그리고 다음 알림도 확인한다.', en: 'Reply within two seconds — “got it!” — then check the next notification.' },
        { t: 'done', x: 'streak', ko: '"답장 보내기"를 할 일 목록에 추가한다. 체크 표시는 눌렀는데 정작 답장은 안 보냈다.', en: 'Add “send the reply” to your to-do list. Box ticked — reply still unsent.' },
        { t: 'flow', x: 'tab', ko: '폰을 내려놓고 하던 것에 다시 꽂힌다. 정신 차려 보면 그 카톡은 존재가 사라져 있다.', en: 'Put the phone down and fall back into what you were doing. By the time you surface, the message has ceased to exist.' }
      ] },

    { ko: '야근을 끝내고 집에 가는 길. 쇼핑 앱에서 "오늘만 이 가격" 알림이 떴다.',
      en: 'Walking home after overtime. The shopping app pops up: “today only.”',
      o: [
        { t: 'sprk', x: 'tab', ko: '제품 사진보다 리뷰가 궁금하다. 이 기기는 대체 어떻게 작동하는 걸까.', en: 'You are less interested in the product than the reviews. How does this thing actually work?' },
        { t: 'streak', x: 'spnd', ko: '오늘도 출석 체크해서 포인트 적립부터 한다. 연속 47일째.', en: 'Check in for your daily points first. Day forty-seven in a row.' },
        { t: 'spnd', x: 'sprk', ko: '오늘 나 이만큼 고생했는데 이 정도는 써야지. 결제는 0.3초.', en: 'You suffered today — you deserve this much. Payment takes 0.3 seconds.' },
        { t: 'calm', x: 'done', ko: '장바구니에 담고 앱을 닫는다. 3일 뒤에도 생각나면 그때 산다.', en: 'Put it in the cart and close the app. If you still want it in three days, buy it then.' }
      ] },

    { ko: '주말 오후. 집안일, 밀린 일, 써야 할 보고서가 한꺼번에 세 개나 밀려 있다.',
      en: 'Saturday afternoon. Chores, overdue tasks and a report — three things piled up at once.',
      o: [
        { t: 'flow', x: 'crch', ko: '하나에 꽂히면 거실 청소를 4시간 동안 완벽하게 해 버린다. 나머지 두 개는 아직 그대로다.', en: 'You fixate on one — and four hours later the living room is spotless. The other two are still waiting.' },
        { t: 'mood', x: 'calm', ko: '커피 내리고 좋은 노래부터 튼다. 책상 분위기가 잡히면 그때 일이 잘 풀린다.', en: 'Coffee first, then the right song. Once the desk feels right, the work flows.' },
        { t: 'streak', x: 'done', ko: '타이머 25분을 켜고 오늘의 집중 기록을 채운다. 숫자가 올라가는 걸 보면 일단 시작은 된다.', en: 'Start a 25-minute timer and fill today’s focus streak. Seeing the number rise gets you started.' },
        { t: 'idle', x: 'scrl', ko: '셋 중 뭐부터 해야 하지… 하다가 손이 폰으로 간다. 30분 뒤에야 자세를 바꾸고 있다.', en: 'Which one first… and your hand drifts to your phone. Thirty minutes later you shift position.' }
      ] },

    { ko: '밤 12시, 유튜브 추천에 "딱 내 취향"인 영상이 떴다.',
      en: 'Midnight. The YouTube feed serves a video that is exactly your taste.',
      o: [
        { t: 'tab', x: 'scrl', ko: '탭을 여덟 개 열어 두고 하나씩 보다가, 지금 뭘 보던 중인지 헷갈린다.', en: 'Open eight tabs, hop between them, and lose track of what you were watching.' },
        { t: 'scrl', x: 'ping', ko: '"10분만" 하고 빨리 감기로 넘기며 다음 영상, 그다음 영상으로 이어진다.', en: '“Ten minutes only” — fast-forward, next video, next one after that.' },
        { t: 'calm', x: 'done', ko: '"나중에 볼 것"에 저장하고 제목만 확인한 뒤 잔다. 다음 날 아침에 볼지 정한다.', en: 'Save it to Watch Later, check the title, and go to sleep. Tomorrow decides.' },
        { t: 'flow', x: 'sprk', ko: '하나에 꽂히면 관련 영상 다섯 개, 위키까지 파고들다 창밖이 밝아진다.', en: 'One video leads to five more and a wiki rabbit hole until the sky gets light.' }
      ] },

    { ko: '친구가 "내일 번개 어때?"라고 보내왔다. 내일은 쉬는 날이다.',
      en: 'A friend texts: “Get-together tomorrow?” Tomorrow is your day off.',
      o: [
        { t: 'crch', x: 'done', ko: '내일 할 일은 내일 아침에 처리하면 되지. 일단 간다고 답한다.', en: 'Tomorrow’s chores can be handled tomorrow morning. You say yes.' },
        { t: 'calm', x: 'idle', ko: '"미안, 내일은 집에서 충전하는 날이야." 다음에 보자고 다정하게 답한다.', en: '“Sorry — tomorrow is my recharge day at home.” A gentle rain check.' },
        { t: 'ping', x: 'mood', ko: '단톡방이 시끌벅적해지면 리액션과 이모티콘을 제일 열심히 단다. 알림이 쏟아지는 게 신난다.', en: 'When the group chat lights up, you are first with reactions and stickers. The flood of pings is fun.' },
        { t: 'sprk', x: 'ping', ko: '"간다!" 답장은 0.5초, 옷 고르는 데 3분, 이미 어디서 먹을지까지 검색했다.', en: '“I’m in!” — a half-second reply, three minutes to pick an outfit, and the menu already searched.' }
      ] },

    { ko: '새벽 2시, 급발진 아이디어가 떠올랐다. "이거 사업 하면 대박 나겠는데?"',
      en: '2 a.m. and a wild idea hits: “This could actually be a business.”',
      o: [
        { t: 'idle', x: 'calm', ko: '머릿속으로는 멋진데, 정리를 못 한 채 사진첩을 뒤지다가 아침이 되면 까먹는다.', en: 'It is brilliant in your head, but the sorting never happens — and by morning it is gone.' },
        { t: 'flow', x: 'sprk', ko: '그러고 보니 관련 논문과 기술 문서가 궁금하다. 하나씩 읽다 보니 새벽 5시.', en: 'Now you need the papers and docs behind it. One read leads to another until 5 a.m.' },
        { t: 'sprk', x: 'flow', ko: '메모 앱에 새 폴더를 만들고, 이름 정하고, 로고까지 상상하며 스크린샷을 모으기 시작한다.', en: 'New folder in the notes app, a name, a logo in your head — and screenshots start piling up.' },
        { t: 'spnd', x: 'scrl', ko: '아이디어 검증 겸 관련 장비와 책을 장바구니에 담는다. 준비물은 벌써 세 개째다.', en: 'To “validate” the idea you load the gear and books into the cart. Three supplies already.' }
      ] },

    { ko: '도파민 디톡스를 결심한 날. 그런데 폰 알림이 스무 개나 쌓여 있다.',
      en: 'The day you vow a dopamine detox — and twenty notifications are stacked on your phone.',
      o: [
        { t: 'done', x: 'streak', ko: '안 읽은 것 중 할 일로 옮길 것만 골라 목록에 넣고 하나씩 정리한다.', en: 'Pick out the ones that are actually tasks, add them to the list and clear them one by one.' },
        { t: 'scrl', x: 'tab', ko: '뱃지를 지우려고 앱을 열었는데, 알고리즘이 내 취향을 너무 잘 안다. 30분이 그냥 사라진다.', en: 'You opened the app to clear a badge and the algorithm knows you too well. Thirty minutes vanish.' },
        { t: 'ping', x: 'spnd', ko: '빨간 뱃지를 지워야 직성이 풀린다. 스무 개를 하나씩 다 누르고 나서야 마음이 편하다.', en: 'The red badges have to go. You tap all twenty one by one before you can relax.' },
        { t: 'calm', x: 'done', ko: '알림은 다 끄고, 필요한 사람에게만 직접 연락한다. 세상이 조용해져서 좋다.', en: 'Turn everything off and reach out only to people who matter. The quiet is nice.' }
      ] },

    { ko: '"오늘부터 30일 프로젝트"를 시작하기로 했다. 매일 조금씩 하는 게 목표다.',
      en: 'You start a 30-day project: a little every day.',
      o: [
        { t: 'flow', x: 'crch', ko: '첫날에 3일 분량을 다 해 버린다. 신났으니까. 그리고 둘째 날에 지쳐 버린다.', en: 'Day one, you do three days’ worth because you are excited. Day two, you are wiped out.' },
        { t: 'idle', x: 'scrl', ko: '계획표만 예쁘게 꾸며 놓고, 첫날부터 못 지키고 다음 주로 넘긴다.', en: 'A gorgeous plan sheet — and from day one it slips to next week.' },
        { t: 'streak', x: 'done', ko: '캘린더에 동그라미 치는 재미로 30일을 채운다. 하루라도 빠지면 멘탈이 흔들린다.', en: 'The fun is circling each day on the calendar. Missing one shakes you up.' },
        { t: 'mood', x: 'calm', ko: '"집중" 플레이리스트를 만들고, 그 노래가 나오면 자동으로 자리에 앉는 연습을 한다.', en: 'Build a “focus” playlist and train yourself to sit down whenever it starts.' }
      ] },

    { ko: 'SNS에 친구가 근사한 식당과 여행 사진을 올렸다. 나는 오늘 집에서 라면 끓였다.',
      en: 'A friend posts a gorgeous dinner and a trip. You had instant noodles at home today.',
      o: [
        { t: 'spnd', x: 'sprk', ko: '이런 기분엔 뭐 하나 질러야 한다. 비교당한 날의 나를 위한 위로 지출.', en: 'This mood calls for a little splurge — a consolation purchase for the one who got compared.' },
        { t: 'mood', x: 'calm', ko: '기분이 좀 가라앉지만 "나는 내 속도로 가는 거야" 하고 신나는 노래를 튼다.', en: 'It stings for a moment, then you put on a feel-good track: “I run at my own pace.”' },
        { t: 'tab', x: 'scrl', ko: '대체 어떤 렌즈로 찍었지? 얼마인 거야? 소품은 뭐야? 탭이 다섯 개쯤 열린다.', en: 'What lens is that? How much is it? Where are the props from? Five tabs open.' },
        { t: 'ping', x: 'spnd', ko: '좋아요 누르고 댓글까지 단다. 그런데 알림이 잘 안 오면 "왜 5개만 받았지" 하며 계속 들어간다.', en: 'You like it, comment on it — and keep reopening it because only five likes came back.' }
      ] },

    { ko: '새 앱이나 새 기기를 샀다. 설명서는 아직 봉지 속에 있다.',
      en: 'You bought a new app or gadget. The manual is still in the bag.',
      o: [
        { t: 'sprk', x: 'tab', ko: '일단 눌러 본다. 5분이면 대충 뭔지 파악하고, 30분 뒤엔 내 마음대로 커스터마이징하고 있다.', en: 'Just press things. Five minutes to get the gist, thirty to have it customised your way.' },
        { t: 'crch', x: 'calm', ko: '귀찮으니 일단 쓰다가, 문제가 생기면 그때 찾아본다. 그때는 밤새서라도 해결한다.', en: 'Use it first and look it up when something breaks — then solve it in one long night.' },
        { t: 'scrl', x: 'flow', ko: '유튜브에 "초보자 사용법 10분" 영상을 틀어놓고, 정작 다른 영상을 보고 있다.', en: 'You cue up a ten-minute beginner tutorial and end up watching something else.' },
        { t: 'tab', x: 'sprk', ko: '설정 메뉴를 하나하나 다 열어 본다. 무슨 기능이 있는지 궁금해서 스무 개를 다 켜 보신다.', en: 'You open every settings menu. Curious about each feature, you toggle all twenty.' }
      ] },

    { ko: '2027년 1월 1일. 새해 계획을 세운다면.',
      en: '1 January 2027. Time to make a plan for the year.',
      o: [
        { t: 'ping', x: 'sprk', ko: '목표를 SNS에 공개한다. 좋아요와 응원 알림이 오면 그게 제일 큰 동력이다.', en: 'Post the goals publicly. Likes and cheer notifications are the fuel.' },
        { t: 'spnd', x: 'sprk', ko: '목표에 필요한 장비부터 산다. 새 운동화, 새 노트북이 있으면 시작할 수 있을 것 같다.', en: 'Buy the gear first — new running shoes, a new laptop — then the start will feel real.' },
        { t: 'mood', x: 'calm', ko: '올해의 테마곡을 정하고 플레이리스트부터 만든다. 1월의 분위기를 노래로 세팅한다.', en: 'Pick the theme song of the year and build the playlist first. Set January’s mood with music.' },
        { t: 'done', x: 'streak', ko: '올해 목표를 체크리스트로 잘게 쪼개고, 하나하나 마감일을 적는다.', en: 'Break the year into checklist items and give each one a deadline.' }
      ] },

    { ko: '잠들기 전, 오늘 하루를 돌아본다.',
      en: 'Before sleep, you look back on the day.',
      o: [
        { t: 'tab', x: 'scrl', ko: '열어 둔 탭을 정리하려다가 궁금한 게 또 생겨 새 탭을 연다. 탭은 줄지 않는다.', en: 'Trying to close your tabs, you get curious again and open a new one. The count does not drop.' },
        { t: 'done', x: 'streak', ko: '오늘 체크한 것들을 세어 본다. 다 따로 못 했어도 열 개 중 여덟 개면 괜찮은 하루다.', en: 'Count today’s ticks. Eight out of ten still counts as a good day.' },
        { t: 'flow', x: 'scrl', ko: '어제 보던 그것 생각이 나서 다시 찾아보기 시작한다. "한 페이지만"이 또 밤을 넘긴다.', en: 'You remember what you were digging into yesterday and open it again. “One page” turns into another night.' },
        { t: 'streak', x: 'done', ko: '연속 기록 앱을 열어 오늘의 잔디가 찼는지 확인한다. 채워진 걸 보고 잠든다.', en: 'Open the streak app to see if today’s square is filled. It is — now sleep.' }
      ] },

    { ko: '스트레스가 빡센 하루를 보낸 저녁. 나를 진정시키는 루트는?',
      en: 'A rough day is finally over. What actually resets you tonight?',
      o: [
        { t: 'scrl', x: 'tab', ko: '침대에서 쇼츠와 릴스를 넘긴다. 생각할 필요 없이 웃기기만 하면 된다.', en: 'Shorts and reels in bed. No thinking required — just funny.' },
        { t: 'sprk', x: 'flow', ko: '새 프로젝트 아이디어를 검색하며 설레는 상상을 한다. "이거 되면 진짜 재밌겠는데?"', en: 'Search a new project idea and daydream about it. “This would be so fun if it worked.”' },
        { t: 'crch', x: 'done', ko: '밀린 일을 밤새 몰아서 끝내 버린다. 다 끝내고 침대에 눕는 순간이 제일 개운하다.', en: 'Burn through the backlog all night. The moment you finally lie down is the best feeling.' },
        { t: 'spnd', x: 'mood', ko: '배달 앱에서 제일 먹고 싶은 걸 하나 주문한다. 스트레스 받은 날의 나에게 주는 상.', en: 'Order the one thing you crave most. A gift to the one who had a hard day.' }
      ] },

    { ko: '2027년 1월 1일 아침. 침대에서 눈을 떴다.',
      en: 'Morning, 1 January 2027. You open your eyes in bed.',
      o: [
        { t: 'streak', x: 'done', ko: '"2027년 매일 한 줄 일기" 연속 기록을 오늘부터 시작한다. 첫 칸을 채우면 벌써 이긴 기분.', en: 'Start a 2027 one-line-a-day streak today. Filling day one already feels like winning.' },
        { t: 'tab', x: 'sprk', ko: '새해 계획을 검색하다가 연필 추천, 노션 템플릿, 플래너 비교까지 탭이 스무 개가 된다.', en: 'One search about New Year plans turns into pens, Notion templates and planner comparisons — twenty tabs.' },
        { t: 'scrl', x: 'ping', ko: '일단 침대에서 새해 타임라인과 쇼츠부터 본다. 세상은 어제랑 똑같이 돌아간다.', en: 'Shorts and the timeline first, from bed. The world is spinning exactly like yesterday.' },
        { t: 'crch', x: 'idle', ko: '계획은 1월 3일부터 진짜로. 오늘은 일단 늦잠 자고 천천히 시작한다.', en: 'The plan really starts on 3 January. Today: sleep in and ease in.' }
      ] }
  ];

  return { ORDER: ORDER, AXIS: AXIS, TYPES: TYPES, Q: Q };
})();
