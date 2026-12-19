/* ============================================================================
   AI 시대 내 생존 무기 테스트 — 엔진 (KR / EN)
   tests/ai-weapon-test.html 전용.
   15문항 · 4지선다 · 결과 12유형 · 5축 AI 생존 스탯 레이더 · 결과 카드 PNG
   선택지마다 주 유형 2점 + 함께 어울리는 유형 1점, 다섯 축 스탯은 고른 답에서 계산.
   모든 계산은 브라우저 안에서만 이루어집니다.
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- 1) 유형 ---------- */
  var ORDER = ['orch', 'curator', 'bridge', 'detail', 'maker', 'prompt', 'vibe', 'fact', 'human', 'reframe', 'scout', 'editor'];

  /* 다섯 축: q 질문 설계력 · g 감성·취향 감각 · f 팩트 감별력 · a 실행 전환력 · h 사람 연결력 */
  var AXIS = [
    { k: 'q', ko: '질문 설계력', ks: '질문 설계', en: 'Question craft', es: 'QUESTIONS' },
    { k: 'g', ko: '감성·취향 감각', ks: '감성·취향', en: 'Taste & sense', es: 'TASTE' },
    { k: 'f', ko: '팩트 감별력', ks: '팩트 감별', en: 'Fact-checking', es: 'FACTS' },
    { k: 'a', ko: '실행 전환력', ks: '실행 전환', en: 'Execution', es: 'SHIPPING' },
    { k: 'h', ko: '사람 연결력', ks: '사람 연결', en: 'Human connection', es: 'PEOPLE' }
  ];

  var TYPES = {
    orch: {
      code: 'ORCH',
      tint: '#6FE7FF',
      ax: { q: 2, g: 1, f: 1, a: 1, h: 2 },
      match: 'human', rival: 'maker',
      ko: {
        name: '맥락 조율형 총괄 디렉터',
        epithet: 'AI 오케스트라 지휘자 · 판을 짜는 사람',
        weapon: 'AI는 악기, 나는 지휘자. 전체 소리가 들리는 건 나뿐이다.',
        body: [
          '당신은 질문 하나를 던지기 전에 판부터 봅니다. 목표가 뭔지, 누가 무엇을 알고 있는지, 어디서 어긋날지를 머릿속에 펼쳐 놓고, 그다음에야 AI한테 뭘 시킬지 정합니다. 같은 챗봇을 써도 당신 손에 들어오면 결과물이 달라지는 이유가 여기 있습니다. 도구가 좋아서가 아니라, <strong>무엇을 어떤 순서로 시켜야 하는지</strong>를 알고 있어서입니다.',
          '회의에서 사람들이 각자 좋은 아이디어를 쏟아낼 때, 당신은 “그래서 이걸로 뭘 먼저 하지?”라고 묻는 쪽입니다. 그 한마디에 판이 정리되고 역할이 나뉩니다. 다만 그 과정에서 당신은 자꾸 자기 몫의 결과물을 뒤로 미룹니다. 모두가 방향을 잡고 나면, 정작 당신 손에는 아직 아무것도 없습니다.',
          'AI가 잘하는 건 한 가지 일을 빠르게 해내는 것입니다. 무엇을 어떤 맥락에 놓아야 하는지, 이 사람과 저 사람 사이에서 어떤 말로 옮겨야 하는지는 아직 아무도 대신해 주지 않습니다. 당신의 힘은 그 빈자리에 서 있는 것입니다. 한 번은 지휘봉을 내려놓고, 직접 악기 하나를 끝까지 연주해 보세요.'
        ],
        weaponNote: '정보를 한곳에 모으고, 무엇을 누구에게 시킬지 판을 짜는 힘. AI가 뽑아 주는 답은 누구나 얻지만, 그 답들을 하나의 그림으로 꿰맞추는 사람은 드뭅니다. 당신이 말을 걸면 흩어진 도구와 사람들이 한 방향으로 돕니다.',
        handoff: ['초안·요약·번역처럼 시간만 잡아먹는 1차 작업', '여러 안을 나란히 놓고 비교표로 정리하기', '정해 둔 형식에 맞춰 문서 다듬기'],
        hold: ['무엇이 문제인지 정의하고 우선순위 정하기', '사람 사이의 역할과 기대 조율하기', '최종 결정과 그 결과에 대한 책임'],
        risk: ['지휘만 하다 직접 만져 본 일이 없어, AI가 그럴듯하게 틀려도 알아채지 못한다', '판을 정리하다 하루가 다 가서 정작 내 결과물은 0장인 날이 잦다', '내가 없으면 아무것도 안 돌아가는 구조를 스스로 만들어 버린다'],
        matchNote: '당신이 짠 판을 사람 말로 마무리해 주는 사람',
        rivalNote: '계획표를 덮고 일단 달려 나가는 사람'
      },
      en: {
        name: 'The Context Director',
        epithet: 'Conductor of the AI orchestra · the one who lays out the board',
        weapon: 'AI is the instrument; I am the conductor. I am the only one who hears the whole piece.',
        body: [
          'Before you ask a single question, you look at the whole board. What the goal is, who knows what, where it will break — you spread it out in your head, and only then decide what to hand to the AI. The same chatbot gives different results in your hands for this reason. Not because the tool is better, but because you know <strong>what to ask for, in what order</strong>.',
          'When everyone at the meeting throws out good ideas, you are the one asking, “so what do we do first?” That one line tidies the board and divides the roles. The trouble is that your own deliverable keeps sliding to the back. Once everyone has a direction, your hands are still empty.',
          'AI is brilliant at doing one thing fast. What belongs in which context, and how to say it from this person to that one, is still nobody else’s job. Your power stands in that gap. Once, put the baton down and play one instrument all the way to the end yourself.'
        ],
        weaponNote: 'The power to gather information in one place and work out who does what. Anyone can get answers out of an AI; few can sew those answers into one picture. When you speak up, scattered tools and people start moving in the same direction.',
        handoff: ['First-pass drafts, summaries and translations', 'Lining up options into a comparison table', 'Polishing a document into a set format'],
        hold: ['Defining the problem and setting priorities', 'Aligning roles and expectations between people', 'The final call and the responsibility for it'],
        risk: ['You conduct without ever touching the work, so you cannot tell when the AI is confidently wrong', 'You spend the whole day organising and ship nothing of your own', 'You build a structure that stops moving without you'],
        matchNote: 'the one who finishes your plan in human words',
        rivalNote: 'the one who closes the plan and sprints off'
      }
    },

    curator: {
      code: 'CURATOR',
      tint: '#FF9ED2',
      ax: { q: 1, g: 2, f: 0, a: 0, h: 1 },
      match: 'detail', rival: 'fact',
      ko: {
        name: '감정선 포착형 큐레이터',
        epithet: '취향의 편집장 · 마음이 먼저 반응하는 사람',
        weapon: 'AI는 백 개를 만들지만, 가슴이 멈추는 하나를 아는 건 나다.',
        body: [
          'AI가 뽑아 준 결과물 백 개를 늘어놓으면, 당신은 설명보다 먼저 가슴이 반응하는 걸 찾아냅니다. “이거다” 싶은 하나를 고르고, 왜 그런지는 나중에 말로 붙입니다. 사람들은 그걸 감이라고 부르지만, 실은 오래 봐 와서 생긴 <strong>취향의 데이터베이스</strong>입니다.',
          '당신이 고른 것은 대체로 사람의 마음을 건드립니다. 문장 하나, 색 하나, 영상의 마지막 컷 하나에서 읽는 사람이 멈춥니다. 다만 그 “왜 좋은지”를 끝까지 설명해 달라고 하면 말문이 막힙니다. 설명하지 못하면 남들은 당신의 선택을 ‘그냥 느낌’으로 넘겨 버립니다.',
          '취향은 AI가 가장 잘 흉내 내면서도 가장 못 갖는 것입니다. 평균은 잘 내지만 ‘이 사람의 마음에 닿는 한 점’은 데이터 어디에도 없습니다. 당신이 고른 하나가 판을 가릅니다. 다만 고르는 데서 멈추지 말고, 그 이유를 한 줄이라도 남겨 두세요. 그 한 줄이 다음에도 같은 선택을 하게 해 줍니다.'
        ],
        weaponNote: 'AI가 쏟아낸 결과물 사이에서 사람의 마음을 멈추게 할 하나를 알아보는 눈. 백 개 중 하나를 고르는 힘은 결국 ‘무엇이 좋은지 아는 힘’이고, 그건 아무리 뛰어난 모델도 대신 가져가 주지 못합니다.',
        handoff: ['같은 콘셉트의 시안·카피를 여러 개 뽑아 놓기', '참고 자료를 정리하고 분위기 키워드 찾기', '고른 시안을 다른 비율·사이즈로 확장하기'],
        hold: ['“이게 우리 답다”를 고르는 최종 컷', '브랜드나 채널의 톤과 기준 잡기', '사람의 반응을 읽고 방향을 바꾸는 판단'],
        risk: ['“느낌이 안 와”라며 AI 결과물을 백 개 더 뽑다가 마감을 놓친다', '왜 좋은지 설명하지 못해 팀에서 내 선택이 의견 하나로 취급된다', 'AI가 만든 평균적인 예쁨에 취향이 조금씩 깎여 나간다'],
        matchNote: '당신이 고른 시안의 1% 흠을 잡아내는 검수자',
        rivalNote: '취향을 숫자와 지표로만 재는 사람'
      },
      en: {
        name: 'The Curator of Feeling',
        epithet: 'Editor of taste · the one whose chest answers first',
        weapon: 'AI makes a hundred. I am the one who knows which one stops the heart.',
        body: [
          'Lay out a hundred AI outputs and you find the one that answers in your chest before the explanation arrives. You pick the “this is it”, and afterwards fit words to why. People call it a hunch; really it is a <strong>database of taste</strong> built over years of looking.',
          'What you pick tends to reach people. A single line, a single colour, the last cut of a video — and the viewer stops. Ask you to explain exactly why, though, and the words jam. When you cannot explain, people write your choice off as “just a feeling”.',
          'Taste is what AI mimics best and owns least. It can average anything, but the one point that reaches a human heart is in no dataset. Your one pick decides the outcome. Do not stop at picking, though — leave at least one line on why. That line is what lets you make the same call again next time.'
        ],
        weaponNote: 'The eye that spots, among a flood of AI outputs, the one that will stop a human heart. Picking one out of a hundred is really the power to know what is good — and no model takes that from you.',
        handoff: ['Pulling many versions of the same concept — visuals and copy', 'Gathering references and finding the mood keywords', 'Resizing and extending the one you chose'],
        hold: ['The final cut: deciding “this is us”', 'Setting the tone and standard for a brand or channel', 'Changing direction after reading how people respond'],
        risk: ['You keep asking for another hundred because “the feeling is not there”, and miss the deadline', 'You cannot explain the why, so your pick counts as one opinion in the room', 'AI’s average prettiness slowly wears your taste down'],
        matchNote: 'the checker who catches the 1% flaw in your pick',
        rivalNote: 'the one who measures taste only in numbers and metrics'
      }
    },

    bridge: {
      code: 'BRIDGE',
      tint: '#7CFFB2',
      ax: { q: 1, g: 0, f: 1, a: 1, h: 2 },
      match: 'editor', rival: 'detail',
      ko: {
        name: '틈새 연결형 설계자',
        epithet: '팀 사이 통역사 · 서로 다른 말을 잇는 사람',
        weapon: 'AI는 각자 잘하지만, 서로 다른 두 세계를 이어 붙이는 건 나다.',
        body: [
          '기획자는 기획자 말로, 개발자는 개발자 말로, 디자이너는 또 다른 말로 이야기합니다. 당신은 그 사이에 서서 “그러니까 이 말은 이런 뜻이에요”를 해 주는 사람입니다. 한쪽에서 나온 결과물을 다른 쪽이 바로 쓸 수 있게 형식을 바꾸고, AI가 만든 조각들 사이의 빈칸을 메웁니다.',
          '당신이 없으면 아무도 서로를 오해하지 않으려고 애쓰지 않습니다. 다만 그 통역은 눈에 잘 안 보여서, 잘 굴러갈 때는 당신이 있는 줄도 모릅니다. 일이 틀어질 때만 “그때 누가 중간에서 정리했어야 하는 거 아니냐”는 말이 나옵니다.',
          'AI는 한 분야의 일은 잘해도, 두 분야 사이에서 어긋난 전제를 알아채는 데는 약합니다. 당신은 그 틈을 봅니다. 이 다리는 대단한 재주가 아니라 <strong>양쪽 말을 다 들어 보려는 성실함</strong>에서 나옵니다. 가끔은 다리를 놓는 대신, 두 사람을 같은 자리에 앉히는 편이 빠릅니다.'
        ],
        weaponNote: '서로 다른 사람과 도구 사이에서 말이 통하게 번역하고, 빈칸을 메우는 힘. AI가 뽑은 결과가 엉뚱한 곳에서 멈추는 이유는 대부분 ‘사이’가 비어 있어서인데, 그 사이를 채우는 사람은 흔하지 않습니다.',
        handoff: ['한 형식으로 된 자료를 다른 형식으로 바꾸기', '회의 내용을 양쪽 팀이 읽을 요약으로 만들기', '용어와 표현을 상대에 맞춰 다듬기'],
        hold: ['두 팀이 서로 다른 전제를 갖고 있는지 확인하기', '어느 쪽도 양보 못 하는 기준을 조율하기', '사람과 사람 사이의 신뢰를 쌓는 대화'],
        risk: ['중간에서 다 맞춰 주다 정작 내 입장은 하나도 없다', '양쪽 말을 다 듣느라 어느 쪽 편도 아니라는 소리를 듣는다', '통역만 하다 보면 정작 자기 전문 분야가 흐려진다'],
        matchNote: '당신이 이어 붙인 조각을 하나의 목소리로 엮어 주는 사람',
        rivalNote: '1% 흠을 계속 파고들어 다리를 놓기 전에 지치게 하는 사람'
      },
      en: {
        name: 'The Gap Bridger',
        epithet: 'Interpreter between teams · the one who joins two languages',
        weapon: 'AI is good at each part. I am the one who joins two different worlds together.',
        body: [
          'Planners talk in planner, developers in developer, designers in something else again. You stand in between and say, “so what this means is…”. You change one side’s output so the other side can use it as is, and you fill the blanks between the pieces AI made.',
          'Without you nobody tries all that hard not to misunderstand each other. The trouble is that interpretation leaves no visible trace: when things run well, nobody remembers you were there. Only when something breaks does someone say “shouldn’t somebody have tied it together in the middle?”',
          'AI handles one field well but is weak at noticing where two fields assume different things. You see that gap. The bridge is not a rare talent; it comes from <strong>the patience to hear both sides out</strong>. Sometimes, instead of building a bridge, it is faster to seat the two people at the same table.'
        ],
        weaponNote: 'The power to translate between different people and tools, and to fill the blanks. AI output usually stalls because the space “in between” is empty — and few people fill that space.',
        handoff: ['Converting material from one format to another', 'Turning a meeting into a summary both teams can read', 'Adjusting terms and phrasing for the other side'],
        hold: ['Checking whether the two teams are assuming different things', 'Reconciling the standard neither side will give up', 'The conversations that build trust between people'],
        risk: ['You fix everything in the middle and end up with no position of your own', 'Hearing both sides earns you “not on either side”', 'Interpreting all day blurs your own expertise'],
        matchNote: 'the one who weaves the pieces you joined into one voice',
        rivalNote: 'the one who digs at the 1% flaw until you are too tired to build the bridge'
      }
    },

    detail: {
      code: 'DETAIL',
      tint: '#FFE45E',
      ax: { q: 1, g: 1, f: 2, a: 0, h: -1 },
      match: 'curator', rival: 'scout',
      ko: {
        name: '1% 디테일 감별사',
        epithet: 'AI 결과물의 그 1%를 잡는 눈 · 마감 전 최후의 검수',
        weapon: '다들 “완벽해 보이는데” 할 때, 나는 그 1%가 보인다.',
        body: [
          'AI가 만든 결과물은 대체로 훌륭합니다. 그런데 당신 눈에는 손가락이 다섯 개가 아닌 그림, 같은 단어가 세 번 반복되는 문단, 그림자 방향이 어긋난 장면이 먼저 들어옵니다. 남들은 “잘 나왔네”로 넘기는 순간에, 당신은 “잠깐”을 외칩니다.',
          '“그 정도면 됐지” 하는 말을 제일 못 견디는 사람입니다. 그래서 팀에서는 당신이 마지막 문을 지키는 사람이 됩니다. 다만 그 눈이 사람에게도 돌아가면, 동료가 쓴 초안의 오타까지 짚다가 분위기를 굳게 만들기도 합니다.',
          'AI가 빨라질수록 값이 오르는 것은 <strong>‘이상한 곳을 찾아내는 눈’</strong>입니다. 백 개 중 틀린 하나를 거르는 일이야말로 사람이 끝까지 쥐어야 할 몫입니다. 다만 다 고칠 수는 없습니다. 무엇이 정말 치명적인지 가려서, 고칠 것 하나만 정확히 짚어 주세요.'
        ],
        weaponNote: '그럴듯해 보이는 결과물 속에서 틀린 부분과 어색한 부분을 찾아내는 눈. AI가 만든 것도 결국 사람이 내보내는 것이고, 그 마지막 문을 지키는 사람이 있어야 회사의 얼굴이 안 망가집니다.',
        handoff: ['내가 표시해 둔 것의 대안을 여러 개 뽑기', '같은 부분을 반복 검사해 어긋난 것 목록화하기', '오탈자·형식·용어 통일의 1차 점검'],
        hold: ['‘괜찮다’와 ‘안 된다’를 가르는 최종 기준', '어디까지 고치고 어디서 멈출지 정하기', '고친 결과가 실제로 맞는지 확인하는 마무리'],
        risk: ['완벽하게 만들려다 아무것도 못 내보낸다', '사소한 흠을 짚는 말투 때문에 사람들이 위축된다', '1%만 보느라 전체 방향이 틀린 걸 놓친다'],
        matchNote: '당신이 고친 것 위에 감성을 다시 얹어 주는 사람',
        rivalNote: '다 고치기 전에 새 도구로 갈아타자고 하는 사람'
      },
      en: {
        name: 'The 1% Spotter',
        epithet: 'The eye for the 1% AI leaves wrong · last gate before shipping',
        weapon: 'When everyone says “looks perfect”, I see the 1%.',
        body: [
          'AI output is usually fine. But your eye catches the hand with four fingers first, the paragraph that repeats the same word three times, the shadow falling the wrong way. At the moment everyone else moves on with “nice, that works”, you say “wait”.',
          'You are the person who can least stand “good enough”. So in a team you end up the last gate. The same eye, turned on people, sometimes freezes the room when you point out a typo in a colleague’s draft.',
          'The faster AI gets, the more valuable <strong>the eye that finds what is off</strong> becomes. Filtering out the one wrong thing in a hundred is a job a human should keep to the end. You cannot fix everything, though. Work out what is truly fatal and point precisely at the one thing to fix.'
        ],
        weaponNote: 'The eye that finds what is wrong or awkward inside something that looks plausible. AI-made or not, a person ships it — and someone has to guard that last gate so the brand’s face does not break.',
        handoff: ['Generating alternatives for the spots I marked', 'Scanning the same section repeatedly and listing mismatches', 'First-pass check of typos, format and consistent terms'],
        hold: ['The final line between “fine” and “not going out”', 'Deciding how far to fix and where to stop', 'Confirming the fix is actually right'],
        risk: ['You perfect it forever and ship nothing', 'Your tone over tiny flaws makes people shrink', 'You see only the 1% and miss that the whole direction is wrong'],
        matchNote: 'the one who puts the feeling back on top of what you fixed',
        rivalNote: 'the one who wants to switch tools before it is fixed'
      }
    },

    maker: {
      code: 'MAKER',
      tint: '#FF7A45',
      ax: { q: 0, g: 0, f: -1, a: 2, h: 0 },
      match: 'scout', rival: 'prompt',
      ko: {
        name: '아이디어 폭격형 프로토타이퍼',
        epithet: '일단 뽑아서 보여 주는 사람 · 50%에서 시작',
        weapon: '완벽한 계획 0개보다, 굴러가는 시제품 1개가 세상을 먼저 바꾼다.',
        body: [
          '당신은 고민하는 시간에 결과물부터 만듭니다. 쓸만한 아이디어가 떠오르면 AI한테 물어보고, 두 시간 뒤면 누가 눌러 볼 수 있는 링크 하나가 나옵니다. 팀원들이 “이건 아직 정리가 안 됐는데” 할 때 이미 당신 손에는 초안이 들려 있습니다.',
          '빠른 대신 거칩니다. 오타도 있고, 전제가 틀린 부분도 있고, 어제는 맞았던 것이 오늘 흔들립니다. 그리고 새로 재미있는 게 보이면 만들어 둔 걸 다듬는 일은 옆 사람에게 넘기고 싶어집니다. 그게 쌓이면 “벌려 놓고 안 닫는 사람”이라는 말을 듣습니다.',
          'AI 덕분에 이 속도는 이제 무기가 됩니다. 다만 <strong>빨리 시작하는 힘과 빨리 끝내는 힘은 다릅니다</strong>. 시작한 것 하나를 골라 배포 버튼까지 누르는 연습만 해 두세요. 당신의 시제품 하나가 회의 열 시간을 대신합니다.'
        ],
        weaponNote: '생각을 몇 시간 안에 손에 잡히는 결과물로 바꾸는 실행력. 말로만 하는 아이디어는 사라지지만, 만져 볼 수 있는 시제품은 회의와 사람을 움직입니다. AI 시대에 가장 값나가는 사람은 ‘만들어 보는 사람’입니다.',
        handoff: ['반복되는 코드·문서·표 작업의 1차 초안', '시제품에 넣을 샘플 데이터와 가짜 콘텐츠 만들기', '내가 만든 걸 설명하는 소개 문구 초안'],
        hold: ['무엇을 가장 먼저 만들어 볼지 고르기', '시제품에서 가려야 할 부분(보안·비용·저작권) 점검', '끝까지 마무리하고 내보내는 책임'],
        risk: ['벌여 놓은 일이 서랍에 쌓이고 완성된 건 한 개도 없다', '속도에 취해 검수 없이 그대로 내보낸다', 'AI가 만든 것에 ‘내가 만든 것’이라는 이름을 붙이게 된다'],
        matchNote: '당신이 미처 써 보지 못한 새 도구를 먼저 들고 오는 사람',
        rivalNote: '질문을 열 번 고치는 사이 결과물은 아직 0개인 사람'
      },
      en: {
        name: 'The Idea-Bomb Prototyper',
        epithet: 'Makes it first and shows you · starts at 50%',
        weapon: 'One prototype that runs beats zero perfect plans. It changes things first.',
        body: [
          'You build while others are still thinking. An idea shows up, you ask the AI, and two hours later there is a link someone can click. When the team says “we have not really scoped this yet”, the draft is already in your hands.',
          'Fast, and rough. There are typos, there are wrong assumptions, and what was right yesterday wobbles today. And when something new and fun appears, you would rather hand the polishing to whoever is standing next to you. Piled up, that earns you the name “starts everything, closes nothing”.',
          'Thanks to AI, that speed is now a weapon. But <strong>starting fast and finishing fast are different muscles</strong>. Pick one thing you started and practise pressing the ship button. One prototype of yours saves ten hours of meetings.'
        ],
        weaponNote: 'The drive to turn a thought into something you can hold within hours. Ideas spoken aloud vanish; a prototype people can touch moves meetings and people. In the AI era the most valuable person is the one who actually builds it.',
        handoff: ['First drafts of repetitive code, docs and spreadsheets', 'Sample data and placeholder content for the prototype', 'Draft intro copy explaining what I made'],
        hold: ['Choosing what to build first', 'Checking what the prototype must hide (security, cost, rights)', 'The responsibility to finish and ship it'],
        risk: ['Half-started things pile in drawers and nothing is finished', 'Speed makes you ship without a single check', 'You end up calling what AI made “what I made”'],
        matchNote: 'the one who brings a new tool you have not tried yet',
        rivalNote: 'the one still at zero output while editing the prompt a tenth time'
      }
    },

    prompt: {
      code: 'PROMPT',
      tint: '#B9A0FF',
      ax: { q: 2, g: 1, f: 0, a: -1, h: 0 },
      match: 'fact', rival: 'maker',
      ko: {
        name: '프롬프트 연금술사',
        epithet: '같은 AI로 다른 답을 뽑는 사람 · 질문을 다듬는 장인',
        weapon: 'AI가 못 알아들었으면, 내가 물어보는 방식을 잘못 쓴 것이다.',
        body: [
          '남들은 “AI가 별로다”라고 버릴 때, 당신은 질문을 고칩니다. 역할을 주고, 예시를 얹고, 원치 않는 말은 금지어로 막고, 다시 열 번 물어봅니다. 같은 모델인데 당신 손에서 나온 답은 결이 다릅니다. 사람들은 그걸 마법처럼 보지만, 사실은 <strong>말을 정확하게 놓는 기술</strong>입니다.',
          '당신의 프롬프트는 점점 길어지고, 문서함에는 ‘최종’, ‘진짜최종’, ‘진짜진짜’가 쌓입니다. 그런데 그 사이에 정작 결과물 내보내는 일은 자꾸 미뤄집니다. 질문을 다듬는 게 재미있어서, 아니면 아직 마음에 안 들어서입니다.',
          'AI가 똑똑해질수록 질문의 값은 더 비싸집니다. 다만 잘 물어보는 능력은 결과물로 증명할 때만 힘이 됩니다. 당신이 찾은 ‘잘 물어보는 틀’을 템플릿으로 남겨 팀에 나눠 주세요. 당신이 자리를 비워도 일이 굴러갑니다.'
        ],
        weaponNote: '원하는 결과를 말로 정확히 그려 내고, 그 말이 AI가 알아듣는 형태가 될 때까지 다듬는 힘. 같은 도구로도 열 배 나은 결과를 뽑는 사람은 도구를 많이 아는 사람이 아니라 질문을 잘 쓰는 사람입니다.',
        handoff: ['내가 만든 프롬프트 틀에 따라 초안 대량 생산하기', '내가 원하는 톤의 예시 문장을 늘려 주기', '질문을 바꿔 가며 나온 결과들을 비교 정리하기'],
        hold: ['무엇을 정말 원하는지 먼저 명확히 하기', 'AI가 낸 답이 내 의도와 맞는지 판정하기', '잘 된 질문 틀을 팀의 자산으로 남기기'],
        risk: ['질문만 백 번 고치고 아무것도 내보내지 않는다', '프롬프트가 길어져 정작 내가 뭘 원하는지 잊는다', 'AI 답을 그대로 믿고 사실 확인을 건너뛴다'],
        matchNote: '당신이 뽑아낸 답이 진짜인지 확인해 주는 사람',
        rivalNote: '질문 한 줄 던지고 벌써 뭔가 만들어 낸 사람'
      },
      en: {
        name: 'The Prompt Alchemist',
        epithet: 'Gets different answers from the same AI · a craftsman of questions',
        weapon: 'If the AI did not get it, I wrote the question wrong.',
        body: [
          'When others give up saying “AI is not good enough”, you fix the question. You give it a role, add an example, block the phrases you do not want, and ask ten more times. Same model, different grain in the answer. People think it is magic; it is really <strong>the craft of placing words precisely</strong>.',
          'Your prompts grow longer and the folder fills with “final”, “really final”, “really really final”. Meanwhile the actual deliverable keeps slipping. Either because refining the question is fun, or because it is still not quite right.',
          'The smarter AI gets, the more expensive a good question becomes. But asking well only counts when an output proves it. Leave the “good question frame” you found as a template for your team. Then the work still runs when you are away.'
        ],
        weaponNote: 'The power to describe the result you want precisely in words, then refine them until the AI hears them right. The person who gets ten times more from the same tool is not the one who knows more tools — it is the one who writes better questions.',
        handoff: ['Mass-producing drafts from the prompt frame I wrote', 'Extending example sentences in the tone I want', 'Comparing and organising results from different questions'],
        hold: ['Getting clear first on what I actually want', 'Judging whether the answer matches my intent', 'Saving the working question frame as a team asset'],
        risk: ['You edit the question a hundred times and ship nothing', 'The prompt gets so long you forget what you wanted', 'You trust the answer as is and skip checking the facts'],
        matchNote: 'the one who checks whether the answer you pulled out is true',
        rivalNote: 'the one who tossed one line in and already built something'
      }
    },

    vibe: {
      code: 'VIBE',
      tint: '#F7B4FF',
      ax: { q: 0, g: 2, f: -1, a: 1, h: 1 },
      match: 'reframe', rival: 'fact',
      ko: {
        name: '취향 번역가',
        epithet: '느낌을 말로 옮기는 사람 · “이런 분위기로”의 장인',
        weapon: '사람들이 “그 느낌”이라고 말할 때, 나는 그걸 말로 꺼내 준다.',
        body: [
          '“따뜻한데 세련되고, 너무 밝지는 않은 느낌.” 이런 주문을 받으면 보통은 막막합니다. 당신은 그 막연한 느낌을 키워드로 바꿉니다. 색의 온도, 빛의 방향, 문장의 길이, 말투의 높낮이. 그러고 나서 AI한테 예시 하나를 붙여 보여 주면, 원하는 게 정확히 나옵니다.',
          '당신은 설명보다 예시로 말합니다. “이런 거” 하고 머릿속 그림 하나를 던지면, 남들이 드디어 “아, 이거!” 합니다. 다만 그 그림이 사람마다 다르게 전달될 때가 있고, 그때 당신은 “내가 말한 건 이게 아닌데”라며 조용히 답답해합니다.',
          'AI가 잘하는 건 공식이고, 당신이 가진 건 감각의 언어입니다. <strong>느낌을 말로 옮기는 힘</strong>은 이제 프롬프트 다음 세대의 기술입니다. 다만 느낌에만 기대고 숫자와 사실을 놓치면, 예쁘지만 틀린 결과물을 내보내게 됩니다. 옆에 팩트를 한 명 앉혀 두세요.'
        ],
        weaponNote: '막연한 ‘느낌’을 색·문장·분위기 같은 구체적인 말과 예시로 바꿔 주는 힘. 사람들의 머릿속에 있는 ‘원하는 것’을 꺼내 언어로 만들어 주는 사람은 AI 시대에도 드뭅니다.',
        handoff: ['내가 준 키워드로 시안과 문장 여러 개 뽑아 놓기', '비슷한 무드의 레퍼런스 찾아 정리하기', '내가 쓴 예시와 비슷한 톤으로 변주 만들기'],
        hold: ['원하는 분위기가 정확히 무엇인지 정의하기', '결과물이 그 느낌에 맞는지 마지막으로 판정하기', '채널이나 브랜드의 말투 기준을 잡기'],
        risk: ['‘느낌’에만 기대다 사실과 숫자를 놓친다', '설명을 예시로만 해서 상대가 못 알아듣는다', '기준이 흔들려 어제 고른 것과 오늘 고른 것이 다르다'],
        matchNote: '당신의 느낌을 더 선명한 질문으로 바꿔 주는 사람',
        rivalNote: '“그래서 근거가 뭐예요?”부터 묻는 사람'
      },
      en: {
        name: 'The Vibe Translator',
        epithet: 'Turns a feeling into words · master of “something like this”',
        weapon: 'When people say “that vibe”, I am the one who can put it into words.',
        body: [
          '“Warm but polished, not too bright.” Most people freeze at that order. You turn the vague feeling into keywords: the temperature of the colour, the direction of the light, the length of the sentence, the pitch of the voice. Then you stick one example onto the AI prompt, and exactly the right thing comes out.',
          'You speak in examples more than explanations. You toss out the picture in your head — “like this” — and finally everyone says “ah, that!” Sometimes the picture lands differently for each person, and you quietly sigh: “that is not what I said.”',
          'AI is good at formulas; you hold the language of sense. <strong>Translating a feeling into words</strong> is the skill after prompting. Lean on feeling alone and you miss the numbers and the facts, and ship something pretty and wrong. Keep a fact-checker sitting next to you.'
        ],
        weaponNote: 'The power to turn a vague “vibe” into concrete words and examples — colour, sentence, mood. Few people can pull what is in someone’s head out and make it language, even now.',
        handoff: ['Generating visuals and copy from the keywords I give', 'Finding and organising references in the same mood', 'Making variations in the tone of my example'],
        hold: ['Defining exactly what the mood is', 'The last call on whether the result has that feeling', 'Setting the voice standard for a channel or brand'],
        risk: ['You lean on “vibe” and miss facts and numbers', 'You explain only by example and people do not get it', 'Your standard drifts: what you picked yesterday is not what you pick today'],
        matchNote: 'the one who turns your feeling into a sharper question',
        rivalNote: 'the one who opens with “and what is the evidence?”'
      }
    },

    fact: {
      code: 'FACT',
      tint: '#5FE3C0',
      ax: { q: 1, g: -1, f: 2, a: 0, h: 0 },
      match: 'prompt', rival: 'curator',
      ko: {
        name: '팩트체크 수사관',
        epithet: 'AI의 그럴듯한 거짓말을 잡는 사람 · 출처가 곧 신뢰',
        weapon: 'AI는 거짓말을 안 해. 모르는 걸 아는 척할 뿐이지. 그걸 잡는 건 나다.',
        body: [
          'AI가 쓴 문장은 매끈합니다. 그런데 당신은 그 매끈한 문장에서 “어? 이거 출처가 어디지?”라는 의심이 먼저 듭니다. 논문 제목을 지어내고, 존재하지 않는 통계를 인용하고, 맞는 말과 틀린 말을 같은 목소리로 섞는 걸 당신은 그냥 넘기지 않습니다.',
          '그래서 회의에서 당신은 가끔 분위기를 끊는 사람이 됩니다. 다들 신나게 앞으로 가는데 “잠깐, 그 숫자 어디서 났어요?”를 던지는 사람. 고맙다는 말을 못 들을 때가 많지만, 나중에 일이 안 터지는 이유가 대개 당신이 그때 멈춰 세웠기 때문입니다.',
          'AI 시대에 <strong>확인하는 습관</strong>은 가장 희소한 자산입니다. 다만 모든 것을 의심하면 아무것도 못 합니다. 중요한 주장 몇 개만 골라서, 원문을 직접 찾아 링크를 걸어 주세요. 당신이 확인한 것과 안 한 것을 나눠 말하는 습관이 신뢰를 만듭니다.'
        ],
        weaponNote: '그럴듯하게 포장된 거짓과 부정확한 정보를 걸러내는 힘. AI가 아무리 좋아져도 ‘진짜인지 확인하는 마지막 사람’은 필요하고, 회사는 그 사람이 확인한 결과만 세상에 내보냅니다.',
        handoff: ['초안에서 의심 가는 주장과 숫자 목록 뽑기', '내가 확인한 출처를 정리해 각주 형태로 만들기', '다른 관점의 반론을 찾아 목록화하기'],
        hold: ['중요한 수치와 주장의 원문 확인', '사실과 의견을 갈라 문장을 고치기', '확인되지 않은 것에 ‘확인 불가’라고 표시하기'],
        risk: ['모든 것에 의심만 달아서 아무 말도 못 하게 만든다', '팩트만 맞으면 문장이 딱딱해져 아무도 안 읽는다', '내가 아는 것까지 확인 없이 넘긴다'],
        matchNote: '당신이 검수할 답을 잘 뽑아 주는 질문 장인',
        rivalNote: '“느낌이 중요한데 숫자가 뭐야”라고 말하는 사람'
      },
      en: {
        name: 'The Fact-Check Investigator',
        epithet: 'Catches the AI’s plausible lies · a source is trust',
        weapon: 'AI does not lie. It just pretends to know. I am the one who catches it.',
        body: [
          'AI sentences are smooth. But the first thing you feel in them is “wait — where is this from?” It invents paper titles, cites statistics that do not exist, and mixes what is true and what is false in the same confident voice. You do not let that pass.',
          'So at meetings you are sometimes the one who breaks the mood. Everyone is charging ahead and you ask, “hold on, where did that number come from?” You rarely get thanked — and later, the reason nothing blew up is usually that you stopped it then.',
          'In the AI era <strong>the habit of checking</strong> is the scarcest asset. Doubt everything, though, and nothing gets said. Pick the handful of claims that matter, find the original, and link it. Saying plainly which parts you checked and which you did not is what builds trust.'
        ],
        weaponNote: 'The power to filter out well-packaged lies and inaccurate information. However good AI gets, there is still a need for the last person who checks whether it is real — and a company ships only what that person verified.',
        handoff: ['Listing the claims and numbers in a draft that smell off', 'Formatting the sources I checked into footnotes', 'Finding and listing counterarguments from other angles'],
        hold: ['Checking the originals of key figures and claims', 'Separating fact from opinion and fixing the sentence', 'Marking what could not be verified as “unverified”'],
        risk: ['Doubting everything leaves nobody able to say anything', 'All facts and no rhythm makes it unreadable', 'You wave through the things you already think you know'],
        matchNote: 'the question craftsman who pulls out answers worth your checking',
        rivalNote: 'the one who says “vibe matters, who cares about numbers”'
      }
    },

    human: {
      code: 'HUMAN',
      tint: '#FF8A8E',
      ax: { q: 0, g: 2, f: 0, a: 1, h: 2 },
      match: 'orch', rival: 'scout',
      ko: {
        name: '사람 냄새 장인',
        epithet: 'AI 티를 지우는 사람 · 말에 온도를 넣는 장인',
        weapon: 'AI가 다 써 줘도, 마지막에 “사람 같다”고 느끼게 하는 건 나다.',
        body: [
          'AI가 쓴 글은 틀린 데가 없는데 어딘가 차갑습니다. 당신은 그걸 한 줄만 고쳐서 사람이 한 말처럼 만듭니다. “저희는 고객님의 성공을 응원합니다”를 “어제도 밤새셨죠?”로 바꾸는 한 문장. 사람들은 그 한 문장에서 멈추고 마음을 엽니다.',
          '당신은 사람이 어떤 말에 웃고 어떤 말에 상처받는지 압니다. AI가 아무리 정중해도 “나한테 하는 말이구나” 싶게 만드는 건 결국 사람입니다. 다만 그 온도를 모두에게 쓰다 보면, 정작 당신이 힘들 때는 아무도 그걸 알아채지 못합니다.',
          'AI 시대에 <strong>‘사람 냄새’</strong>는 가장 비싼 차별점입니다. 다만 그건 틀린 말을 감추는 포장이 아닙니다. 사실은 그대로 두고, 말투만 사람으로 데려오는 것. 그 구분을 잊지 않으면 당신의 문장은 오래 남습니다.'
        ],
        weaponNote: '사람의 마음을 움직이는 말투와 온기를 결과물에 입히는 힘. AI가 매끈한 평균을 내는 동안, 당신은 ‘이건 사람이 한 말이다’라고 느끼게 하는 한 줄을 넣습니다. 그 한 줄에서 신뢰와 거래가 시작됩니다.',
        handoff: ['정보를 정확하게 정리된 초안으로 받기', '비슷한 표현을 여러 개 뽑아 비교하기', '분량과 형식을 맞추는 반복 작업'],
        hold: ['독자·고객에게 직접 건네는 첫 문장과 마지막 문장', '사과·감사·위로처럼 마음이 들어가는 연락', '이 말이 누군가를 다치게 하지 않는지 판단하기'],
        risk: ['사람 냄새를 내려고 사실을 일부러 흐린다', '정작 나를 챙기지 못해 마음이 먼저 지친다', '너무 친근하게 써서 전문성이 가려진다'],
        matchNote: '당신이 말로 살려 낼 판을 짜 주는 사람',
        rivalNote: '“이거 그냥 AI로 돌리면 되잖아요” 하는 사람'
      },
      en: {
        name: 'The Human Touch Artisan',
        epithet: 'Erases the AI smell · puts warmth into words',
        weapon: 'AI can write all of it. I am the one who makes the last line feel human.',
        body: [
          'An AI paragraph has nothing wrong with it and still feels cold. You fix one line and it sounds like a person said it. “We support your success” becomes “long night again yesterday?” People stop at that line and open up.',
          'You know which words make people laugh and which ones hurt. However polite the AI is, making it feel “this is said to me” is still a person’s work. But you spend that warmth on everyone, and when you are the one struggling, nobody notices.',
          'In the AI era <strong>the human smell</strong> is the most expensive difference there is. It is not gloss over a wrong fact, though. Leave the fact as it is and bring only the voice back to a human register. Keep that line clear and your sentences last.'
        ],
        weaponNote: 'The power to put a human voice and warmth onto the output. While AI produces a smooth average, you add the one line that makes people feel “a person said this”. Trust and deals begin at that line.',
        handoff: ['Getting information as a neatly organised draft', 'Generating several similar phrasings to compare', 'Repetitive work of matching length and format'],
        hold: ['The first and last line handed straight to a reader or customer', 'Messages that carry feeling — apology, thanks, comfort', 'Judging whether this wording will hurt someone'],
        risk: ['You blur facts on purpose to sound human', 'You give warmth to everyone and burn out yourself', 'Too casual, and the expertise gets hidden'],
        matchNote: 'the one who lays out the board your words will bring to life',
        rivalNote: 'the one who says “just run it through AI”'
      }
    },

    reframe: {
      code: 'REFRAME',
      tint: '#9CC4FF',
      ax: { q: 2, g: 0, f: 1, a: 1, h: 0 },
      match: 'vibe', rival: 'editor',
      ko: {
        name: '문제 재정의자',
        epithet: '질문을 뒤집는 사람 · 엉뚱한 답보다 좋은 질문',
        weapon: 'AI가 답을 다 해 주는 시대, 답보다 비싼 건 질문이다.',
        body: [
          '모두가 “어떻게 하면 더 빨리 만들까”로 달릴 때, 당신은 “애초에 이걸 왜 만드는 거지?”를 묻습니다. 사람들은 잠깐 멈칫하지만, 대개 그 질문이 시간과 돈을 아껴 줍니다. AI가 엉뚱한 답을 쏟아낼 때도, 당신은 질문이 틀렸다는 걸 제일 먼저 알아챕니다.',
          '다만 그 습관이 회의에서 미움을 사기도 합니다. 다들 결정을 하고 넘어가려는데 또 “처음부터 다시 보자”고 하면, 급한 사람들은 “그래서 언제 해?”라고 합니다. 당신의 질문은 옳지만, 타이밍이 틀릴 때가 있습니다.',
          'AI는 질문이 정해지면 그 안에서 최선을 찾는 데 매우 강합니다. 당신이 하는 일은 그 <strong>질문 자체를 바꾸는 것</strong>입니다. 좋은 질문 하나가 백 개의 프롬프트를 대신합니다. 다만 질문만 던지고 답을 내놓지 않으면, 당신은 그냥 시간 끄는 사람으로 남습니다.'
        ],
        weaponNote: '틀을 짜 놓은 문제를 다른 각도에서 다시 보게 만드는 힘. AI가 아무리 똑똑해도 ‘무엇을 물어야 하는지’는 사람이 정합니다. 좋은 질문 하나가 회의 열 시간과 잘못된 방향의 한 달을 아낍니다.',
        handoff: ['한 문제를 여러 각도에서 바꿔 질문해 보기', '내가 정한 질문에 대한 배경 자료 조사', '질문을 바꿨을 때 나오는 답들을 비교 정리하기'],
        hold: ['우리가 풀고 있는 문제가 진짜 맞는지 판단하기', '질문을 바꿀 타이밍 정하기', '새 질문이 실제로 행동으로 이어지게 닫기'],
        risk: ['계속 질문만 바꿔서 아무것도 끝나지 않는다', '급한 사람의 속도를 무시해 겉도는 사람이 된다', '질문이 좋다는 데 취해 답을 안 낸다'],
        matchNote: '당신의 질문을 느낌과 언어로 채워 주는 사람',
        rivalNote: '이미 나온 조각을 빨리 엮어서 내보내자고 하는 사람'
      },
      en: {
        name: 'The Problem Reframer',
        epithet: 'Turns the question around · a good question over a clever answer',
        weapon: 'When AI hands out every answer, the question costs more than the answer.',
        body: [
          'While everyone runs at “how do we make it faster”, you ask “why are we making this at all?” People pause for a second, and usually the question saves time and money. When AI floods you with off-target answers, you are also the first to see that the question was wrong.',
          'That habit also earns you enemies in meetings. Everyone is about to decide and you say “let us look at it from the start again”, and the hurried ones ask “so when do we actually do it?” Your question is right; sometimes the timing is not.',
          'Once the question is set, AI is extremely strong at finding the best answer inside it. Your job is <strong>changing the question itself</strong>. One good question replaces a hundred prompts. Ask only, though, and never answer, and you stay the person who slows everything down.'
        ],
        weaponNote: 'The power to make a framed problem look different from another angle. However clever AI gets, a person decides what to ask. One good question saves ten hours of meetings and a month in the wrong direction.',
        handoff: ['Asking the same problem from several different angles', 'Researching background for the question I set', 'Comparing the answers that come from different questions'],
        hold: ['Judging whether this is the right problem to solve', 'Choosing the moment to change the question', 'Closing so the new question actually becomes action'],
        risk: ['You keep reframing and nothing ever finishes', 'Ignoring the hurried people makes you look like you are circling', 'You enjoy the good question too much to give an answer'],
        matchNote: 'the one who fills your question with feeling and language',
        rivalNote: 'the one who wants to stitch the pieces together and ship now'
      }
    },

    scout: {
      code: 'SCOUT',
      tint: '#A7FF5E',
      ax: { q: 1, g: 0, f: 0, a: 2, h: 1 },
      match: 'maker', rival: 'detail',
      ko: {
        name: '새벽 테스트 탐험가',
        epithet: '새 툴을 제일 먼저 만져 보는 사람 · 시대의 앞줄',
        weapon: '남들이 “그거 써 봤어?” 물을 때, 나는 이미 세 번째 써 봤다.',
        body: [
          '새 AI 툴이 나오면 당신은 그날 밤 가입부터 합니다. 다섯 가지 기능을 눌러 보고, 쓸만한 것 하나를 골라 다음 날 단톡방에 공유합니다. 당신이 공유한 링크 하나로 팀 전체가 반나절을 아낍니다. 그게 당신의 무기입니다.',
          '다만 새것에 자꾸 눈이 돌아가서, 어제 쓰기 시작한 도구를 오늘 반쯤 버리기도 합니다. 깊이가 없다는 말을 듣고 “나는 그냥 먼저 가 보는 사람”이라고 말하지만, 속으로는 조금 찔립니다. 발이 넓은 대신 발자국이 옅은 셈입니다.',
          'AI가 빠르게 바뀌는 시대에 <strong>먼저 가 보는 사람</strong>은 반드시 필요합니다. 당신이 먼저 시험해 본 것들이 팀의 지도가 됩니다. 다만 하나만 골라서 4주는 써 보세요. 당신이 써 본 경험이 깊어질 때, 그 경험은 남들이 갖지 못한 진짜 정보가 됩니다.'
        ],
        weaponNote: '새 도구와 방법을 남보다 먼저 직접 써 보고, 쓸 만한 것을 고르는 힘. AI 시대에는 무엇을 쓸지 고르는 것 자체가 큰 경쟁력이고, 당신은 그 결정을 남보다 빨리 내립니다.',
        handoff: ['새 도구를 테스트하며 나온 결과물 모아 정리하기', '내가 써 본 사용법을 초보자용 설명으로 다듬기', '비슷한 도구들을 비교표로 정리하기'],
        hold: ['이 도구를 내 작업에 실제로 들일지 결정하기', '내 데이터와 보안이 괜찮은지 확인하기', '먼저 써 본 경험을 팀과 함께 나누기'],
        risk: ['새것만 쫓다 깊이가 없어 아무것도 끝내지 못한다', '유료 결제가 쌓여 한 달 구독료가 만만치 않다', '새 도구 얘기만 하다 정작 내 결과물은 그대로다'],
        matchNote: '당신이 물어온 새 도구로 바로 결과물을 만들어 주는 사람',
        rivalNote: '“그거 검증된 거야?”라고 묻고 앉는 사람'
      },
      en: {
        name: 'The Midnight Tool Scout',
        epithet: 'First to touch every new tool · at the front of the line',
        weapon: 'When people ask “have you tried it yet?”, I am already on my third try.',
        body: [
          'When a new AI tool drops, you sign up that night. You click through five features, pick the one that is useful, and share it in the group chat the next day. One link from you saves the whole team half a day. That is your weapon.',
          'Your eye does drift to the new thing, though, and you half-abandon yesterday’s tool today. People say you lack depth; you say “I’m just the one who goes first”, with a small sting inside. Wide feet, light footprints.',
          'In a time when AI changes fast, <strong>the one who goes first</strong> is indispensable. What you tried ahead of everyone becomes the team’s map. Pick just one and stay with it for four weeks. When your experience gets deep, it turns into real information nobody else has.'
        ],
        weaponNote: 'The power to try new tools and methods before others do, and to choose the useful ones. In the AI era, deciding what to use is itself a competitive edge — and you make that call first.',
        handoff: ['Collecting and organising what came out of testing a new tool', 'Turning my experience into a beginner-friendly how-to', 'Lining up similar tools in a comparison table'],
        hold: ['Deciding whether this tool really goes into my work', 'Checking my data and security are fine', 'Sharing what I learned first-hand with the team'],
        risk: ['Chasing new things without depth leaves nothing finished', 'Paid subscriptions pile up into a real monthly bill', 'All talk about new tools and my own output stays where it was'],
        matchNote: 'the one who turns the new tool you found into a working result',
        rivalNote: 'the one who sits down and asks “is that verified?”'
      }
    },

    editor: {
      code: 'EDITOR',
      tint: '#C9B79A',
      ax: { q: 1, g: 1, f: 1, a: 1, h: 1 },
      match: 'bridge', rival: 'reframe',
      ko: {
        name: '취합형 편집장',
        epithet: 'AI가 뽑은 조각을 하나의 목소리로 엮는 사람',
        weapon: 'AI가 백 조각을 내놓으면, 그걸 하나의 글로 만드는 건 나다.',
        body: [
          'AI한테 하나만 시키면 평범합니다. 그런데 당신은 하나를 시키지 않습니다. A한테 뼈대를, B한테 예시를, C한테 반대 의견을 받아서, 그걸 하나의 글로 엮습니다. 조각은 각자 따로 놀지만, 당신 손을 거치면 한 편의 이야기가 됩니다.',
          '당신은 어디서 왔는지 다 압니다. 이 문단은 어느 AI가 썼고, 저 숫자는 어디서 왔고, 이 말투는 원래 누구의 것인지. 그걸 다 기억하면서 하나의 목소리로 맞추는 일은 지겹고 오래 걸립니다. 그래서 종종 “내가 다 썼으면 더 빨랐을지도”라는 생각이 듭니다.',
          'AI 시대의 편집자는 지우는 사람이 아니라 <strong>엮는 사람</strong>입니다. 서로 다른 목소리를 하나로 만드는 힘은, 도구가 많아질수록 더 귀해집니다. 다만 다 엮으려다 지치지 않게, 오늘 쓸 재료를 세 개만 골라 쓰세요.'
        ],
        weaponNote: '여러 AI와 사람이 내놓은 조각을 하나의 목소리, 하나의 이야기로 엮는 힘. 도구가 많아질수록 누구의 말을 어떻게 이어 붙일지 아는 편집자가 결과물의 품질을 가릅니다.',
        handoff: ['각기 다른 AI에게서 뼈대·예시·반론을 따로 받아 오기', '내가 고른 조각들을 순서대로 배열해 보기', '문법과 형식을 맞추는 1차 교정'],
        hold: ['무엇을 남기고 무엇을 지울지 정하기', '글 전체의 목소리와 관점을 통일하기', '출처와 사실이 빠지지 않게 마지막 점검'],
        risk: ['조각을 다 엮으려다 아무것도 못 내보낸다', '여러 목소리가 섞여 결국 ‘AI 같은 글’이 된다', '지우는 일을 못 해 글이 늘어지고 길어진다'],
        matchNote: '서로 다른 재료를 가져다 놓는 사람',
        rivalNote: '다 엮기 직전에 “처음부터 다시 보자”고 하는 사람'
      },
      en: {
        name: 'The Compiling Editor',
        epithet: 'Weaves the pieces AI pulled out into one voice',
        weapon: 'AI hands over a hundred pieces. I am the one who turns them into one piece of writing.',
        body: [
          'Ask one AI for it and the result is ordinary. You do not ask one. You get the skeleton from A, examples from B, the opposite view from C, and weave them into one piece. The pieces do not fit on their own; through your hands they become a story.',
          'You know where everything came from. Which AI wrote this paragraph, where that number came from, whose voice this phrasing originally was. Holding all of that while making one voice is tedious and slow. Some days you think it would have been faster to write it yourself.',
          'The editor in the AI era is not the one who deletes — it is <strong>the one who weaves</strong>. As tools multiply, the power to make many voices one gets rarer. Just pick three pieces to use today so you do not tire yourself out weaving everything.'
        ],
        weaponNote: 'The power to weave what many AIs and people produced into one voice and one story. As tools multiply, the quality of the output comes down to the editor who knows whose words to join, and how.',
        handoff: ['Getting skeleton, examples and counterpoints from different AIs', 'Arrays of the pieces I chose in order', 'First-pass correction of grammar and format'],
        hold: ['Deciding what stays and what is cut', 'Unifying the voice and point of view of the whole piece', 'Last check that sources and facts are not missing'],
        risk: ['You try to weave every piece and ship nothing', 'Too many voices blend into a generic “AI-sounding” text', 'Unable to cut, the piece sags and runs long'],
        matchNote: 'the one who brings different materials to the table',
        rivalNote: 'the one who says “let us look at it from the start” just before it is woven'
      }
    }
  };

  /* ---------- 2) 문항 (15) · 4지선다 ---------- */
  var Q = [
    { ko: '팀장이 슬랙으로 던졌다. “AI로 이거 내일 아침까지 가능하지?” 첨부는 반쯤 비어 있는 기획안이다.',
      en: 'Your manager drops it in Slack: “AI can get this done by tomorrow morning, right?” The attachment is a half-empty plan.',
      o: [
        { t: 'prompt', x: 'editor', ko: '빈칸부터 채운다. “너는 10년 차 기획자야”로 시작하는 프롬프트를 열 줄쯤 깔고, 세 번 돌려서 제일 나은 걸 고른다.', en: 'Fill the blanks first. Lay down a ten-line prompt starting “you are a planner with ten years on the job”, run it three times and pick the best.' },
        { t: 'detail', x: 'fact', ko: '빈칸보다 안 맞는 문장이 먼저 눈에 밟힌다. 지금까지 나온 초안에서 어색한 부분부터 표시해 둔다.', en: 'The lines that do not fit catch your eye before the blanks do. You start marking the awkward parts of the draft already there.' },
        { t: 'maker', x: 'scout', ko: '일단 AI로 초안을 뽑는다. 완벽하진 않아도 내일 아침에 보여 줄 수 있는 형태로 만들어 둔다.', en: 'Pull a draft with AI right now. Not perfect, but in a shape you can show by tomorrow morning.' },
        { t: 'orch', x: 'reframe', ko: '일단 자료를 다 긁어모아 한군데에 붙인다. AI한테 뭘 물어야 할지부터 정리하고, 일을 잘게 쪼개서 누가 뭘 할지 나눈다.', en: 'Gather everything into one place first. Work out what to ask the AI, then split the job small and decide who does what.' }
      ] },

    { ko: '팀원이 올린 보고서. 읽다 보니 어디서 많이 본 말투다. “귀사의 비전과 시너지를 창출하여 지속 가능한…” 아, 챗GPT 답변을 그대로 붙였구나.',
      en: 'A teammate’s report. The tone is oddly familiar: “leveraging your vision and creating synergies for a sustainable…” Yep, that is a ChatGPT answer pasted as is.',
      o: [
        { t: 'human', x: 'orch', ko: '이 보고서를 읽을 상사의 표정을 먼저 그린다. 첫 문단에 “그래서 우리가 뭘 하자는 건데”를 얹는다.', en: 'You picture the manager’s face reading it. Then you put “so what are we actually being asked to do?” in the first paragraph.' },
        { t: 'editor', x: 'prompt', ko: '번역투를 사람 말로 다시 쓴다. ‘시너지’를 빼고, 주어를 살리고, 한 문단을 세 문장으로 쪼갠다.', en: 'Rewrite the translationese into human words. Cut “synergy”, restore the subject, break one paragraph into three sentences.' },
        { t: 'bridge', x: 'human', ko: '“이거 그대로 붙였지?” 하고 웃으면서 묻는다. 그 사람이 진짜로 알고 있는 건 뭔지 캐내서 같이 고친다.', en: 'You grin and ask, “pasted it straight, huh?” Then you dig out what they actually know and fix it together.' },
        { t: 'fact', x: 'detail', ko: '문장보다 숫자부터 본다. 인용한 통계의 출처가 진짜 있는지, 링크가 살아 있는지 하나씩 눌러 본다.', en: 'Numbers before sentences. You click every cited statistic to see if the source exists and the link is alive.' }
      ] },

    { ko: '밤 11시, SNS에 새 AI 툴이 공개됐다는 글이 떴다. “이거 쓰면 3시간 아낀대.”',
      en: '11 p.m. A post says a new AI tool just launched. “Saves you three hours a day, apparently.”',
      o: [
        { t: 'vibe', x: 'curator', ko: '기능보다 결과물의 결을 본다. 이 툴이 뽑는 색감과 말투가 내 스타일과 맞는지 세 개만 돌려 본다.', en: 'You look at the grain of the output, not the features. Three quick runs tell you whether its colour and tone fit your style.' },
        { t: 'maker', x: 'scout', ko: '내일 할 일 하나를 이걸로 뚝딱 만들어 본다. 쓸 만하면 작업 흐름에 바로 꽂는다.', en: 'Pick one thing on tomorrow’s list and make it with this, right now. If it works, plug it straight into your workflow.' },
        { t: 'prompt', x: 'vibe', ko: '툴보다 프롬프트가 궁금하다. “이걸 제일 잘 쓰는 사람은 어떻게 물어보나”를 찾아서 내 문구를 고쳐 쓴다.', en: 'The prompt interests you more than the tool. You look up how the best users ask it, and rewrite your own wording.' },
        { t: 'scout', x: 'maker', ko: '일단 가입한다. 쓸모 있든 없든 기능 다섯 개는 직접 눌러 보고, 스크린샷을 찍어 단톡방에 공유한다.', en: 'Sign up now. Useful or not, you click through five features yourself and share screenshots in the group chat.' }
      ] },

    { ko: 'AI가 로고 시안을 20개 뽑아 줬다. 보다 보니 다 비슷해 보이는데, 뭐가 낫지?',
      en: 'AI produced twenty logo options. They all look alike. Which one is better?',
      o: [
        { t: 'reframe', x: 'orch', ko: '애초에 로고가 답이었나 싶어 뒤로 간다. 이게 어디에, 누구에게, 어떤 말과 같이 보일지를 먼저 정리한다.', en: 'You step back and wonder whether a logo was the answer at all. Where, to whom, next to what words will this be seen?' },
        { t: 'curator', x: 'vibe', ko: '가슴이 먼저 반응하는 걸 고른다. 이유는 나중에 붙여도, 어느 순간 “이거다” 싶은 게 하나쯤 있다.', en: 'You pick the one your chest answered first. The reason can come later; somewhere in there is a “this is it”.' },
        { t: 'detail', x: 'fact', ko: '“이게 낫다”보다 “이건 왜 아닌가”가 먼저다. 선 굵기, 균형, 작게 줄였을 때 뭉개지는지 한 장씩 짚는다.', en: '“Why this is not it” comes before “this is better”. Stroke weight, balance, whether it smears at small sizes — one by one.' },
        { t: 'vibe', x: 'prompt', ko: '20개를 그대로 쓰진 않는다. 좋은 부분만 골라 세 개를 섞고, AI한테 “이 방향으로 더”를 다시 주문한다.', en: 'You do not use them as they are. You mix the good parts of three and order again: “more in this direction”.' }
      ] },

    { ko: '새 프로젝트 킥오프. 다들 “AI로 하면 되지 않나요?” 하는데, 정작 뭘 만들지는 아무도 한 문장으로 못 말한다.',
      en: 'Project kickoff. Everyone says “can’t AI just do it?”, and nobody can say in one sentence what you are making.',
      o: [
        { t: 'editor', x: 'reframe', ko: '일단 다들 아이디어를 쏟아내게 하고, 그걸 하나의 기획서로 엮는다. AI가 쓴 부분에는 공통된 목소리를 입힌다.', en: 'Let everyone empty their ideas out first, then weave them into one plan. Give the AI-written parts a common voice.' },
        { t: 'bridge', x: 'human', ko: '서로 다른 말을 하는 두 팀을 한 자리에 앉힌다. 기획자의 말을 개발자 말로, 개발자의 말을 디자이너 말로 통역해 준다.', en: 'Seat the two teams that speak different languages at one table. Translate planner into developer, developer into designer.' },
        { t: 'orch', x: 'editor', ko: '보드에 전체 지도를 그린다. 누가 뭘 맡고, 어디서 AI를 쓰고, 내일까지 뭐가 나와야 하는지 나눈다.', en: 'Draw the whole map on the board. Who owns what, where AI is used, what has to exist by tomorrow.' },
        { t: 'reframe', x: 'orch', ko: '“AI로 뭘 한다”를 멈추고 질문을 바꾼다. 누가 어떤 쓸모를 얻는지 한 줄로 써 보고, 거기서 거꾸로 시작한다.', en: 'Stop the “AI will do it” talk and change the question. Write in one line who gets what use, then start backwards from there.' }
      ] },

    { ko: 'AI가 만들어 준 결과물. 훌륭한데… 어딘가 1%가 묘하게 거슬린다. 손가락이 이상하다, 눈이 어긋났다, 문장이 매끈한데 속이 비었다.',
      en: 'The AI output is impressive… and yet 1% of it nags at you. The fingers are wrong, the eyes do not line up, the sentences are smooth and hollow.',
      o: [
        { t: 'editor', x: 'orch', ko: '하나하나 고치는 대신 전체를 다시 붙인다. AI가 쓴 토막들을 이어서 하나의 글로 엮고, 앞뒤가 맞는지 본다.', en: 'Instead of fixing one by one, re-assemble the whole. Join the AI fragments into one piece and check that it holds together.' },
        { t: 'fact', x: 'detail', ko: '그럴듯한 문장 뒤에 사실이 있는지 확인한다. 맞는 말 같지만 틀린 것, 진짜인 척하는 가짜 출처를 걸러 낸다.', en: 'Check whether the plausible sentence has a fact behind it. Filter out the almost-right, and the fake sources posing as real.' },
        { t: 'curator', x: 'vibe', ko: '왜 거슬리는지 감으로 안다. “이건 너무 차갑다”, “이건 웃음이 없다”처럼 그 결과물에 없는 감정의 이름을 붙여 준다.', en: 'You know by feel why it itches. You name the missing feeling: “this is too cold”, “there is no laugh in it”.' },
        { t: 'detail', x: 'fact', ko: '어디가 거슬리는지 찾아낼 때까지 확대한다. 손가락 개수, 그림자 방향, 같은 단어 반복. 찾아내면 그 자리만 다시 뽑는다.', en: 'Zoom until you find what nags. Finger count, shadow direction, a repeated word. Once found, regenerate only that spot.' }
      ] },

    { ko: '거래처가(또는 지인이) 말한다. “요즘 AI가 다 해 주던데, 굳이 사람한테 맡겨야 해요?”',
      en: 'A client (or a friend) says: “AI does all of this now — why give it to a person at all?”',
      o: [
        { t: 'orch', x: 'human', ko: '“다 해 주는 것”과 “잘 굴러가게 하는 것”은 다르다고 말한다. 이 일에 누가 들어가야 하고, AI는 어디서 멈춰야 하는지 판을 그려 보여 준다.', en: '“Doing everything” and “making it run” are not the same thing, you say. You draw the board: who has to be in this, and where the AI stops.' },
        { t: 'bridge', x: 'orch', ko: '그 사람이 진짜 걱정하는 게 뭔지 찾는다. 비용인지, 시간인지, 책임 소재인지에 따라 AI와 사람의 몫을 다시 나눠 준다.', en: 'Find what they are really worried about. Cost, time or who is responsible — each one splits the AI share and the human share differently.' },
        { t: 'reframe', x: 'fact', ko: '질문을 바꾼다. “사람이 필요한가”가 아니라 “이 일에서 사람이 가장 비싼 실수를 하는 순간은 언제인가”로.', en: 'Change the question — not “do we need a person” but “when does a person make the most expensive mistake in this work?”' },
        { t: 'human', x: 'curator', ko: '“AI가 만든 걸 AI로 검수한 게 어디서 틀렸는지 아세요?” 하고, 사람이 아니면 안 되는 이유를 상대가 아는 말로 풀어 준다.', en: '“Do you know where an AI-checked AI output goes wrong?” you ask, and explain why a person is needed in words they know.' }
      ] },

    { ko: '프롬프트를 열 번째 고치는 중이다. 아까가 더 나았는데, 이미 덮어썼다. 감이 안 온다.',
      en: 'Tenth revision of the prompt. The earlier one was better, and it is already overwritten. Nothing is clicking.',
      o: [
        { t: 'prompt', x: 'editor', ko: '지금까지 나온 결과를 나란히 놓고, 어떤 단어가 어떤 차이를 만들었는지 표시한다. 프롬프트를 템플릿으로 정리해 둔다.', en: 'Line the results up side by side and mark which word made which difference. Save the prompt as a template.' },
        { t: 'reframe', x: 'prompt', ko: '“프롬프트가 문제인가?” 하고 처음 질문으로 돌아간다. 내가 원하는 걸 아예 다른 방식으로 물어보면 어떨까.', en: '“Is the prompt even the problem?” You go back to the first question: what if I asked for what I want in a completely different way?' },
        { t: 'vibe', x: 'curator', ko: '길게 고민하지 않고, 그냥 내가 원하는 느낌의 예시를 하나 붙여 준다. “이런 분위기로”가 백 마디 설명보다 빠르다.', en: 'No long deliberation — you just attach one example of the feeling you want. “Like this” beats a hundred words of explanation.' },
        { t: 'detail', x: 'fact', ko: '어느 한 부분이 맘에 안 들어서 그렇다. 그 부분을 잘라 내고, 거기에만 정확한 지시를 붙인다.', en: 'There is one part you do not like. Cut it out and attach a precise instruction to that spot alone.' }
      ] },

    { ko: '일주일 치 업무를 정리하는 날. AI한테 뭘 넘기고, 뭘 내가 쥘까?',
      en: 'The day you sort the week’s work. What do you hand to AI, and what stays in your hands?',
      o: [
        { t: 'orch', x: 'editor', ko: '반복 작업·초안·요약은 넘기고, 결정과 최종 검수는 내가 쥔다. 역할표를 짜서 머릿속에 박아 둔다.', en: 'Hand over repetition, drafts and summaries. Keep decisions and the final check. You draw the role chart and lock it in your head.' },
        { t: 'maker', x: 'scout', ko: '고민 안 한다. 일단 다 AI한테 던져 보고, 결과물이 이상하면 그때 내 손으로 고친다.', en: 'No deliberation. Throw it all at AI first, and fix by hand the moment something comes out wrong.' },
        { t: 'human', x: 'curator', ko: '답장, 감사 인사, 힘든 사람 챙기기는 넘기지 않는다. 그건 시간이 아니라 마음이 들어가는 일이라서.', en: 'Replies, thank-yous and checking on someone who is struggling do not get handed over. That is not time, it is heart.' },
        { t: 'editor', x: 'reframe', ko: 'AI가 쓴 초안을 일단 받아 놓고, 내 목소리로 다시 쓴다. 마지막 문장은 늘 내가 쓴다.', en: 'Take the AI draft, then rewrite it in your voice. The last sentence is always yours.' }
      ] },

    { ko: '분명히 도구는 다 있는데, 결과물은 아직 한 장도 없다. 프롬프트 창만 열려 있다.',
      en: 'You have every tool, and not one finished page. Only the prompt window is open.',
      o: [
        { t: 'scout', x: 'prompt', ko: '다른 툴 세 개를 더 써 본다. 이게 아닌가 싶으면 갈아타면 되는데, 아직 다 안 써 봤다.', en: 'Try three other tools. If this one is not it you can switch — and you have not tried them all yet.' },
        { t: 'human', x: 'orch', ko: '누구에게 보여 줄지부터 정하자. 한 사람을 정하고 그 사람에게 필요한 한 가지만 만들면 되겠다.', en: 'Decide who it is for first. Pick one person and make only the one thing that person needs.' },
        { t: 'editor', x: 'reframe', ko: '모아 둔 조각은 많은데 엮이지 않았구나. 지금 있는 것부터 하나의 순서로 배열한다.', en: 'Lots of pieces gathered, none joined. Arrange what is already here into one order.' },
        { t: 'maker', x: 'scout', ko: '일단 50%짜리라도 뽑아서 내보낸다. 완벽하게 만들려다 아무것도 안 나오는 것보단 낫다.', en: 'Ship something at 50% now. Better than nothing coming out while you try to make it perfect.' }
      ] },

    { ko: '회의 자료에 “AI가 조사한 시장 규모”가 실렸다. 출처 칸엔 ‘ChatGPT’라고 적혀 있다.',
      en: 'The meeting deck includes “market size, researched by AI”. The source column says “ChatGPT”.',
      o: [
        { t: 'detail', x: 'fact', ko: '숫자보다 표기를 본다. 단위가 바뀌었는지, %와 %p를 섞었는지, 표와 본문의 숫자가 같은지 대조한다.', en: 'Notation before numbers. Did the unit change, were % and %p mixed, do the table and the text agree?' },
        { t: 'reframe', x: 'orch', ko: '‘시장 규모’라는 질문 자체를 의심한다. 숫자가 아니라 그 숫자로 무엇을 결정하려는 건지부터 다시 묻는다.', en: 'You question “market size” itself. Not the number — what are we trying to decide with it?' },
        { t: 'fact', x: 'detail', ko: '‘출처: ChatGPT’는 출처가 아니다. 원문 통계를 찾아 직접 링크를 걸고, 숫자가 어느 연도 기준인지 확인한다.', en: '“Source: ChatGPT” is not a source. You find the original statistic, link it directly, and check which year the number is from.' },
        { t: 'bridge', x: 'orch', ko: '이 숫자가 어느 팀의 결정에 영향을 주는지 찾는다. 숫자를 바로잡는 걸 넘어, 그 숫자를 쓰는 사람들과 같이 기준을 맞춘다.', en: 'You trace which team’s decision this number feeds. Beyond fixing the figure, you set one standard with the people who use it.' }
      ] },

    { ko: 'AI가 쓴 카피. 틀린 말은 하나 없는데… 읽으면 사람 냄새가 안 난다. 매끈하고 정중하고, 아무도 안 웃는다.',
      en: 'AI-written copy. Not one word is wrong… and not one word smells human. Smooth, polite, and nobody laughs.',
      o: [
        { t: 'curator', x: 'human', ko: '이 글이 읽는 사람의 어느 대목에서 멈추게 할지 고민한다. 웃긴 지점, 찔리는 지점을 찾아 문장을 다시 낸다.', en: 'Think about where a reader will stop. Find the funny spot, the sore spot, and re-issue the line.' },
        { t: 'vibe', x: 'curator', ko: '말투의 온도를 조절한다. 이 브랜드가 평소에 말하는 방식, 문장 길이, 이모지 유무를 맞춰서 결을 입힌다.', en: 'Adjust the temperature of the voice. Match how this brand usually speaks, its sentence length, its emoji or none.' },
        { t: 'human', x: 'curator', ko: '“여러분의 성공을 응원합니다”를 “어제도 밤새셨죠?”로 바꾼다. 실제로 사람이 사람에게 하던 말을 찾아 넣는다.', en: 'Turn “we support your success” into “long night again yesterday?” Find the thing people actually say to each other.' },
        { t: 'prompt', x: 'editor', ko: '금지어 목록을 만든다. ‘시너지’, ‘혁신’, ‘여러분의 성공’ 같은 말을 프롬프트에서 미리 걸러 둔다.', en: 'Build a banned-word list. “Synergy”, “innovation”, “your success” get filtered out before the prompt runs.' }
      ] },

    { ko: '기획팀은 아이디어만 쏟아내고, 개발팀은 손이 모자란다. 둘 다 AI를 쓴다는데 결과물은 서로 안 맞는다.',
      en: 'Planning pours out ideas, development is short on hands. Both use AI, and the outputs do not match.',
      o: [
        { t: 'bridge', x: 'editor', ko: '두 팀이 쓰는 AI 중간 산출물을 같은 형식으로 맞춘다. 기획서가 개발 문서로, 개발 문서가 다시 기획 말로 옮겨지게 다리를 놓는다.', en: 'Get both teams’ AI outputs into the same format. Build a bridge so plan becomes dev doc, and dev doc becomes plan again.' },
        { t: 'orch', x: 'editor', ko: '전체 일정과 담당을 다시 나눈다. 어디서 어긋났는지 짚고, 각 팀이 AI에 맡길 것과 사람이 맞출 것을 정리한다.', en: 'Redraw the schedule and owners. Pin down where it slipped; sort what each team hands to AI and what a person aligns.' },
        { t: 'scout', x: 'maker', ko: '새 툴 하나를 직접 붙여서, 기획서를 화면으로 띄우는 프로토타입을 먼저 보여 준다. 말로 설명하는 것보다 한 번 보여 주는 게 빠르다.', en: 'Wire up a new tool and show a prototype that turns the plan into a screen. Showing once beats explaining.' },
        { t: 'fact', x: 'detail', ko: '두 팀이 각자 AI로 만든 숫자와 조건이 서로 맞는지부터 대조한다. 어긋난 값과 출처 없는 항목을 목록으로 뽑는다.', en: 'First reconcile the numbers and conditions each team got from AI. List the mismatches and the unsourced items.' }
      ] },

    { ko: '회사에 ‘AI 전환 TF’가 생겼다. 나를 어느 자리로 넣을까?',
      en: 'A new “AI transition task force” opens at work. Which seat do they put you in?',
      o: [
        { t: 'fact', x: 'detail', ko: 'AI가 한 말 중에 뭐가 틀렸는지 잡는 자리. 출처와 검수 기준을 만들어, 회사가 AI 결과를 그대로 못 내보내게 막는다.', en: 'The one who catches what the AI got wrong. You build the sourcing and review standard so nothing ships unchecked.' },
        { t: 'prompt', x: 'editor', ko: '사내에서 제일 잘 물어보는 자리. 같은 도구로도 사람마다 결과가 다른 이유를 프롬프트로 정리해 공유한다.', en: 'The best asker in the company. You organise why the same tool gives different results for each person, and share it as prompts.' },
        { t: 'scout', x: 'maker', ko: '새 툴을 제일 빨리 써 보는 자리. 사내에 아직 아무도 모르는 걸 먼저 시험해서 알려 주는 쪽.', en: 'First to try every new tool — the one who tests what nobody in the company knows yet and reports back.' },
        { t: 'curator', x: 'vibe', ko: 'AI가 뽑아 준 것 중에 ‘이건 우리답다’를 고르는 자리. 취향의 기준을 말로 만들어 팀의 기준으로 삼는다.', en: 'The one who picks “this is us” from what AI offers. You turn taste into words and make it the team’s standard.' }
      ] },

    { ko: '주말, 아무 일정 없이 혼자. AI랑 놀며 시간 보내는 나만의 방식은?',
      en: 'A weekend alone with nothing scheduled. How do you spend time playing with AI?',
      o: [
        { t: 'maker', x: 'scout', ko: '만들다 만 사이드 프로젝트를 하나 끝낸다. 이번 주말엔 AI 도움을 받아서라도 배포 버튼까지 누른다.', en: 'Finish one half-built side project. This weekend you press the deploy button, AI help or not.' },
        { t: 'scout', x: 'prompt', ko: '어제 못 써 본 툴을 하나 골라 구석구석 눌러 본다. 이게 뭐 하는 건지 이해될 때까지 만져 본다.', en: 'Pick one tool you did not get to yesterday and click every corner until you understand what it does.' },
        { t: 'curator', x: 'vibe', ko: '마음에 드는 이미지나 문장을 모아서 내 취향 보드로 만든다. AI가 뽑아 준 것 중 ‘내 것 같은’ 것만 남긴다.', en: 'Collect images and lines you love into a taste board. From what AI gives you, keep only what feels like yours.' },
        { t: 'vibe', x: 'curator', ko: '좋아하는 곡의 분위기를 글로 적어 두고, AI로 비슷한 무드의 이미지나 가사를 만들어 본다.', en: 'Write down the mood of a song you love, then make images or lyrics in a similar mood with AI.' }
      ] }
  ];

  /* ---------- 3) 화면 문구 ---------- */
  var UI = {
    ko: {
      scene: 'SCENE', of: ' / ', qNum: 'Q',
      kicker: 'YOUR AI-ERA WEAPON', sharedKicker: 'SHARED RESULT',
      sharedNote: '친구가 공유한 결과예요. 같은 유형이라도 다섯 축 모양은 사람마다 조금씩 달라요.',
      radarTitle: '5축 AI 생존 스탯',
      radarNote: '질문 설계력 · 감성·취향 감각 · 팩트 감별력 · 실행 전환력 · 사람 연결력. 이 그래프는 유형 이름이 아니라 당신이 고른 열다섯 개의 답에서 계산됩니다.',
      weaponTitle: '내 진짜 생존 무기',
      splitTitle: 'AI한테 넘길 일 vs 내가 꼭 쥘 일',
      handoffTitle: 'AI한테 넘길 일', holdTitle: '내가 꼭 쥘 일',
      riskTitle: '위험 신호',
      matchTitle: '환상의 협업 파트너', rivalTitle: '부딪히는 유형',
      savePng: '결과 카드 저장 (PNG)',
      share: '공유하기', copyLink: '링크 복사', copyText: '결과 요약 복사', again: '다시 테스트하기', takeIt: '나도 테스트 해 보기',
      copiedLink: '결과 링크를 복사했어요', copiedText: '결과 요약을 복사했어요',
      savedPng: '결과 카드를 저장했어요', savingPng: '카드를 만드는 중…',
      openPng: '이미지가 새 창에 열렸어요. 길게 눌러 저장해 주세요',
      copyFail: '복사가 막혔어요. 주소창의 링크를 직접 복사해 주세요',
      noShare: '공유 기능이 없어 링크를 복사했어요',
      codeNote: function (n) { return '공유 링크에는 유형 코드(' + n + ')만 담기고 답변 내용은 저장되지 않아요.'; },
      summaryTitle: 'AI 시대 내 생존 무기 테스트', summaryMe: '나는', summaryAxis: 'AI 생존 스탯'
    },
    en: {
      scene: 'SCENE', of: ' / ', qNum: 'Q',
      kicker: 'YOUR AI-ERA WEAPON', sharedKicker: 'SHARED RESULT',
      sharedNote: 'A result shared by a friend. Even with the same type, the five-axis shape differs a little for everyone.',
      radarTitle: 'Five-axis AI survival stats',
      radarNote: 'Question craft · Taste & sense · Fact-checking · Execution · Human connection. This shape is calculated from the fifteen answers you gave, not from the type name.',
      weaponTitle: 'Your real survival weapon',
      splitTitle: 'Hand to AI vs keep in your hands',
      handoffTitle: 'Hand to AI', holdTitle: 'Keep in my hands',
      riskTitle: 'Warning signs',
      matchTitle: 'Dream partner', rivalTitle: 'Friction type',
      savePng: 'Save result card (PNG)',
      share: 'Share', copyLink: 'Copy link', copyText: 'Copy summary', again: 'Take it again', takeIt: 'Take the test too',
      copiedLink: 'Result link copied', copiedText: 'Result summary copied',
      savedPng: 'Result card saved', savingPng: 'Building your card…',
      openPng: 'The image opened in a new window — long-press to save it',
      copyFail: 'Copy was blocked — copy the address bar instead',
      noShare: 'No share support, so the link was copied',
      codeNote: function (n) { return 'A shared link carries only the type code (' + n + '); your answers are never stored.'; },
      summaryTitle: 'AI-era survival weapon test', summaryMe: 'I got', summaryAxis: 'AI stats'
    }
  };

  /* ---------- 4) 상태 · 유틸 ---------- */
  var el = {
    intro: document.getElementById('awtIntro'),
    body: document.getElementById('awtBody'),
    result: document.getElementById('awtResult'),
    card: document.getElementById('awtCard'),
    qNum: document.getElementById('awtQNum'),
    qText: document.getElementById('awtQText'),
    opts: document.getElementById('awtOptions'),
    bar: document.getElementById('awtBar'),
    step: document.getElementById('awtStep'),
    pct: document.getElementById('awtPct'),
    back: document.getElementById('awtBack'),
    start: document.getElementById('awtStart'),
    roster: document.getElementById('awtRoster'),
    rosterEn: document.getElementById('awtRosterEn')
  };

  var answers = new Array(Q.length).fill(null);
  var idx = 0;
  var view = 'intro';
  var locked = false;
  var state = { pcts: null, key: '', shared: false };

  function lang() { return document.documentElement.getAttribute('data-lang') === 'en' ? 'en' : 'ko'; }
  function typeText(key) { return TYPES[key][lang()] || TYPES[key].ko; }
  function axName(A) { return lang() === 'en' ? A.en : A.ko; }
  function axShort(A) { return lang() === 'en' ? A.es : A.ks; }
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
    var d = { q: 0, g: 0, f: 0, a: 0, h: 0 };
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

  /* 공유 링크처럼 답 없이 유형만 있을 때는 그 유형을 열다섯 문항 내내 골랐을 때의 모양.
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
    var W = 460, H = 340, cx = 230, cy = 168, R = 104;
    var lg = lang();
    var s = '<svg class="awt-radar" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' +
      (lg === 'en' ? 'Five-axis AI survival stats radar chart' : '5축 AI 생존 스탯 레이더 차트') + '">';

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
      var lr = R + 22;
      var x = cx + lr * Math.cos(p.ang), y = cy + lr * Math.sin(p.ang);
      var anchor = Math.abs(Math.cos(p.ang)) < 0.2 ? 'middle' : (Math.cos(p.ang) > 0 ? 'start' : 'end');
      s += '<text x="' + x.toFixed(1) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="' + anchor +
        '" fill="#E2FF00" font-size="13" font-weight="700" font-family="Pretendard,Arial,sans-serif">' +
        esc(axShort(p.label)) + '</text>';
    });

    s += '</svg>';
    return s;
  }

  function axisBars(pcts) {
    return '<div class="awt-axes">' + AXIS.map(function (A) {
      return '<div class="awt-axis"><b>' + esc(axName(A)) + '</b>' +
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
      return '<button class="quiz-opt awt-opt" type="button" role="radio" aria-checked="' +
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
    var lg = lang(), U = UI[lg], C = typeText(key), M = typeText(TYPES[key].match), Rv = typeText(TYPES[key].rival);
    state.pcts = pcts;

    var banner = shared
      ? '<div class="awt-shared"><span>' + U.sharedNote + '</span>' +
        '<button class="btn btn--neon btn--sm" type="button" id="awtTake">' + U.takeIt + '</button></div>'
      : '';

    var weaponBox = '<div class="awt-weapon">' +
        '<p class="awt-weapon__label">' + U.weaponTitle + '</p>' +
        '<p class="awt-weapon__text">' + esc(C.weaponNote) + '</p>' +
      '</div>';

    var split = '<div class="awt-split">' +
        '<p class="awt-sec-title">' + U.splitTitle + '</p>' +
        '<div class="awt-split__grid">' +
          '<div class="awt-col awt-col--ai"><h3>' + U.handoffTitle + '</h3><ul>' +
            C.handoff.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
          '<div class="awt-col awt-col--me"><h3>' + U.holdTitle + '</h3><ul>' +
            C.hold.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' +
        '</div>' +
      '</div>';

    var risk = '<div class="awt-risk"><h3 class="awt-sec-title">' + U.riskTitle + '</h3><ul>' +
        C.risk.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';

    return '<div class="result awt-result">' + banner +
      '<div class="result__kicker">' + (shared ? U.sharedKicker : U.kicker) + '</div>' +
      '<div class="awt-badge">' + esc(TYPES[key].code) + '</div>' +
      '<h2 class="awt-name">' + esc(C.name) + '</h2>' +
      '<p class="awt-epithet">' + esc(C.epithet) + '</p>' +
      '<blockquote class="awt-quote">“' + esc(C.weapon) + '”</blockquote>' +
      '<div class="awt-body">' + C.body.map(function (p) { return '<p>' + p + '</p>'; }).join('') + '</div>' +
      '<div class="awt-radar-wrap">' +
        '<p class="awt-sec-title">' + U.radarTitle + '</p>' +
        radarSVG(pcts) +
        axisBars(pcts) +
        '<p class="mono" style="margin:8px 0 0">' + U.radarNote + '</p>' +
      '</div>' +
      weaponBox +
      split +
      risk +
      '<div class="awt-pair">' +
        '<div><h3>' + U.matchTitle + '</h3><b>' + esc(M.name) + '</b><p>' + esc(C.matchNote) + '</p></div>' +
        '<div><h3>' + U.rivalTitle + '</h3><b>' + esc(Rv.name) + '</b><p>' + esc(C.rivalNote) + '</p></div>' +
      '</div>' +
      '<div class="awt-actions">' +
        '<button class="btn btn--png" type="button" id="awtSave">' + U.savePng + '</button>' +
        '<button class="btn btn--neon" type="button" id="awtShare">' + U.share + '</button>' +
        '<button class="btn btn--ghost" type="button" id="awtCopyLink">' + U.copyLink + '</button>' +
        '<button class="btn btn--ghost" type="button" id="awtCopyText">' + U.copyText + '</button>' +
        '<button class="btn btn--ghost" type="button" id="awtAgain">' + (shared ? U.takeIt : U.again) + '</button>' +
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
  var SHARE_DIR = 'share/ai-weapon/';
  function linkOf() {
    var base = location.pathname.replace(/[^/]*$/, '');
    return location.origin + base + SHARE_DIR + state.key + '.html';
  }

  /* 결과 하단 '다음 코스' 추천 블록 */
  function nextHTML() {
    var N = window.KOONG_NEXT;
    return (N && N.render) ? N.render('aiweapon', lang()) : '';
  }

  function summaryText() {
    var lg = lang(), U = UI[lg], C = typeText(state.key);
    var pcts = state.pcts || pctOfType(state.key);
    var ax = AXIS.map(function (A) { return axName(A) + ' ' + pcts[A.k] + '%'; }).join(' · ');
    var lines = [];
    lines.push('🧪 ' + U.summaryTitle);
    lines.push(U.summaryMe + ' ' + TYPES[state.key].code + ' · ' + C.name + ' — ' + C.epithet);
    lines.push('“' + C.weapon + '”');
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

  function fitFont(ctx, text, maxW, weight, baseSize, family) {
    var size = baseSize;
    ctx.font = weight + ' ' + size + 'px ' + family;
    while (ctx.measureText(text).width > maxW && size > 40) {
      size -= 6;
      ctx.font = weight + ' ' + size + 'px ' + family;
    }
    return size;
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
    ctx.fillText(KR ? 'AI 시대 내 생존 무기 테스트' : 'AI-ERA SURVIVAL WEAPON TEST', 84, 122);
    ctx.textAlign = 'right';
    ctx.fillText('2026', W - 84, 122);

    ctx.textAlign = 'left';
    ctx.shadowColor = 'rgba(226,255,0,.55)';
    ctx.shadowBlur = 46;
    ctx.fillStyle = '#FFFFFF';
    fitFont(ctx, code, 900, '900', 168, displayStack);
    ctx.fillText(code, 78, 312);
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#FFFFFF';
    fitFont(ctx, C.name, 900, '800', 54, fontStack);
    ctx.fillText(C.name, 84, 392);

    ctx.fillStyle = '#E2FF00';
    ctx.font = '700 30px ' + fontStack;
    ctx.fillText(C.epithet, 84, 442);

    ctx.font = '700 34px ' + fontStack;
    var qLines = wrapText(ctx, '“' + C.weapon + '”', 836).slice(0, 3);
    var boxH = 44 + qLines.length * 46;
    var boxY = 478;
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
    var cx = 540, cy = 906, R = 168;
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
      var lr = R + 32;
      var x = cx + lr * Math.cos(p.ang), y = cy + lr * Math.sin(p.ang);
      var anchor = Math.abs(Math.cos(p.ang)) < 0.2 ? 'center' : (Math.cos(p.ang) > 0 ? 'left' : 'right');
      ctx.textAlign = anchor;
      ctx.fillStyle = '#E2FF00';
      ctx.fillText(axShort(p.label) + ' ' + pcts[p.label.k] + '%', x, y + 9);
    });

    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,.45)';
    ctx.font = '700 24px ' + fontStack;
    ctx.fillText(KR ? '약 3분 · 무료 · 로그인 없음' : 'About 3 min · Free · No sign-up', W / 2, 1214);

    ctx.fillStyle = '#E2FF00';
    ctx.font = '800 28px ' + fontStack;
    ctx.fillText(KR ? '쿵쿵 놀이터 · beathousemusic.today' : 'KoongKoong Playground · beathousemusic.today', W / 2, 1266);

    return canvas;
  }

  function cardFileName() {
    var lg = lang();
    return (lg === 'ko' ? 'AI생존무기_' : 'AI_survival_weapon_') + TYPES[state.key].code + '.png';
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
    var sv = document.getElementById('awtSave');
    if (sv) sv.addEventListener('click', function () {
      if (document.fonts && document.fonts.ready) { document.fonts.ready.then(saveCard); }
      else saveCard();
    });
    var sh = document.getElementById('awtShare');
    if (sh) sh.addEventListener('click', shareCard);
    var cl = document.getElementById('awtCopyLink');
    if (cl) cl.addEventListener('click', function () { copy(linkOf(), U.copiedLink); });
    var ct = document.getElementById('awtCopyText');
    if (ct) ct.addEventListener('click', function () { copy(summaryText(), U.copiedText); });
    var ag = document.getElementById('awtAgain');
    if (ag) ag.addEventListener('click', start);
    var tk = document.getElementById('awtTake');
    if (tk) tk.addEventListener('click', start);
  }

  /* ---------- 10) 유형 도감 ---------- */
  function renderRoster() {
    var html = ORDER.map(function (k) {
      var C = typeText(k);
      return '<div class="awt-roster__card"><code>' + esc(TYPES[k].code) + '</code>' +
        '<b>' + esc(C.name) + '</b><i>' + esc(C.epithet) + '</i><p>' + esc(C.weapon) + '</p></div>';
    }).join('');
    if (el.roster) el.roster.innerHTML = html;
    if (el.rosterEn) el.rosterEn.innerHTML = html;
  }

  /* ---------- 11) 이벤트 ---------- */
  if (el.start) el.start.addEventListener('click', start);

  if (el.opts) el.opts.addEventListener('click', function (e) {
    var b = e.target.closest('.awt-opt');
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
