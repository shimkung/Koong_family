/* ==========================================================================
   쿵쿵 놀이터 콘텐츠 목록 (Content Catalog)
   --------------------------------------------------------------------------
   새 콘텐츠를 추가할 때는 아래 배열에 항목을 하나 더 넣고,
   실제 HTML 파일을 해당 폴더(games/ · tools/ · tests/ · articles/)에 만들면
   메인 화면 카드 그리드와 카테고리 필터에 자동으로 나타납니다.

   cat  : 'game' | 'tool' | 'test' | 'novel' | 'drama' | 'book' | 'ai'
   title/desc/tag/meta : { ko: '…', en: '…' } 두 언어를 함께 적습니다.
   date : YYYY-MM-DD (최신 항목이 위로 오도록 정렬됩니다)
   new  : true 이면 카드 배지가 살짝 빛납니다.
   ========================================================================== */
window.KOONG_CATALOG = [
  {
    id: 'saju-2027',
    cat: 'saju',
    emoji: '🔮',
    title: {
      ko: '2027 정미년 정통 사주 · 궁합 · 신년운세 — 만세력 엔진 사주팔자 무료 계산',
      en: '2027 Jeongmi Saju · Compatibility · Year Ahead — free manseoryeok chart engine'
    },
    desc: {
      ko: '2027 도사 멍쿵이와 함께 KASI 정본 만세력 오픈소스 엔진(manseryeok·ssaju)으로 사주팔자 8글자·십신·12운성·신살·대운을 보고, 자평진전·적천수·궁통보감 규칙으로 2027 정미년 총운·금전운·직장·사업운·연애·결혼운·건강운과 12개월 흐름 차트를 봅니다. 두 사람 궁합(일간·배우자궁·띠·오행 보완도·2027 시너지)과 9:16 공유 카드 PNG까지. 양력/음력·윤달, 시간 모름, 진태양시 보정, 야자시/조자시 지원. 모든 계산은 브라우저 안에서만, 무료.',
      en: 'With Mungkoong the 2027 sage, cast your eight-character chart using KASI-authoritative open-source engines (manseryeok · ssaju): ten gods, 12 stages, spirits and luck pillars. Then read a 2027 Jeongmi year forecast — overall, money, career, love, health and a 12-month flow chart — plus a two-person compatibility reading (day masters, spouse palaces, zodiac, element complement, 2027 synergy) and a 9:16 share-card PNG. Solar/lunar with leap months, unknown birth time, true solar time and zi-hour options. 100% in-browser, free.'
    },
    href: 'tools/saju-2027.html',
    tag: { ko: '사주·운세', en: 'Saju & Fortune' },
    meta: [
      { ko: 'KASI 정본 만세력 엔진', en: 'KASI-authoritative engine' },
      { ko: '2027 금전·직장·연애·건강', en: '2027 money · career · love · health' },
      { ko: '12개월 흐름 · 두 사람 궁합', en: '12-month flow · compatibility' },
      { ko: '9:16 공유 카드 · KR/EN', en: '9:16 share card · KR/EN' }
    ],
    date: '2026-12-23',
    new: true
  },
  {
    id: 'mungkoong-3d-world',
    cat: 'tool',
    emoji: '🌏',
    title: {
      ko: '멍쿵이 3D 오픈 월드 — 도시·바다·화산·호수·우주를 날아다니는 실시간 3D 체험',
      en: 'Mungkoong 3D Open World — fly through city, ocean, volcano, lake and space in real time'
    },
    desc: {
      ko: '민트색 머리깃의 멍쿵이와 함께 네온 야경 도시, 등대 섬이 있는 바다, 불을 뿜는 활화산, 고요한 호수와 초원, 구름층 너머 우주까지 이어지는 하나의 3D 월드를 날아다닙니다. 화면을 탭하면 그곳으로 날아가고 드래그로 시점을 돌리며, 슬라이더로 고도 3~500m와 속도 0.2×~6.0×를 바꿉니다. 야경·노을·새벽안개 3종 시간대, 여행자 모드·먹이·부스트, 미니맵, PNG 스냅샷과 MP4·WebM 녹화까지. 설치·회원가입·결제 없이 무료.',
      en: 'Fly with Mungkoong, a mint-winged friend, through one continuous 3D world: a neon night city, a sea with a lighthouse island, an erupting volcano, a calm lake and meadow, then through the clouds into space. Tap the view to fly there, drag to orbit, and use the sliders to set altitude (3–500 m) and speed (0.2×–6.0×). Three times of day (night, sunset, dawn mist), traveler mode, treats, boost, a minimap, PNG snapshots and MP4/WebM recording — free with no install, sign-up or payment.'
    },
    href: 'tools/mungkoong-3d-world.html',
    tag: { ko: '3D 도구', en: '3D Tool' },
    meta: [
      { ko: '바이옴 5종 · 고도 3~500m', en: '5 biomes · 3–500 m' },
      { ko: '속도 0.2~6.0× · 시간대 3종', en: 'Speed 0.2–6.0× · 3 times' },
      { ko: 'PNG · MP4 녹화', en: 'PNG · MP4 recording' },
      { ko: '모바일·PC', en: 'Mobile & PC' }
    ],
    date: '2026-12-21',
    new: true
  },
  {
    id: 'web-3d-mobile-optimization',
    cat: 'ai',
    emoji: '📱',
    title: {
      ko: '모바일 웹에서 60fps 3D 게임·스튜디오 만들기 — Three.js 실전 최적화 가이드',
      en: 'Building 60 fps 3D games and studios for mobile browsers — a Three.js optimisation guide'
    },
    desc: {
      ko: 'DPR 상한, MSAA 대신 FXAA, 1/4 해상도 커스텀 블룸, InstancedMesh, 적응형 해상도, 터치 조작 설계까지 — 직접 만든 3D 게임과 캐릭터 스튜디오의 실제 코드 수치로 정리한 모바일 Three.js 최적화 가이드.',
      en: 'From DPR caps and FXAA instead of MSAA to quarter-resolution bloom, InstancedMesh, adaptive resolution and touch controls — mobile Three.js optimisation with the actual numbers from our 3D game and studios.'
    },
    href: 'articles/web-3d-mobile-optimization.html',
    tag: { ko: '가이드', en: 'Guide' },
    meta: [
      { ko: '약 13분', en: '13 min' },
      { ko: 'Three.js · 60fps', en: 'Three.js · 60 fps' },
      { ko: '실측 수치', en: 'Measured values' }
    ],
    date: '2026-12-20',
    new: true
  },
  {
    id: 'ai-content-curation-guide',
    cat: 'ai',
    emoji: '🧭',
    title: {
      ko: 'AI 창작 시대, 1인 웹 포털 운영과 디지털 IP 큐레이션 전략',
      en: 'Running a one-person web portal and digital IP curation in the AI era'
    },
    desc: {
      ko: '단발성 AI 생성물과 오래 남는 브랜드·아카이브의 차이, 큐레이션 4원칙, 8개 카테고리 설계, KR/EN 단일 URL 구조, 도구·연재 소설·심리테스트를 결합한 운영 노하우를 쿵쿵 놀이터의 실제 숫자로 정리했습니다.',
      en: 'One-off AI outputs versus a durable brand and archive: four curation rules, an eight-category map, a single URL for KR/EN, and how games, serial novels and tests interlock — with real numbers from KoongKoong Playground.'
    },
    href: 'articles/ai-content-curation-guide.html',
    tag: { ko: '에세이', en: 'Essay' },
    meta: [
      { ko: '약 12분', en: '12 min' },
      { ko: '큐레이션 · IP', en: 'Curation · IP' },
      { ko: '운영 전략', en: 'Portal strategy' }
    ],
    date: '2026-12-20',
    new: true
  },
  {
    id: 'hyper-sky-rush',
    cat: 'game',
    emoji: '⚡',
    title: {
      ko: '하이퍼 스카이 러시 3D — 마하 2→8+ 네온 도심 1인칭 비행 아케이드',
      en: 'Hyper Sky Rush 3D — a first-person hyper-flight arcade from Mach 2 to 8+'
    },
    desc: {
      ko: '마하 2.0에서 마하 8.8까지 점점 빨라지는 3D 네온 도심을 1인칭으로 가르는 비행 아케이드. 드래그로 비행 통로 안을 상하좌우 조향해 장애물을 실제로 피하고, 탭으로 리펄서 빔을 쏘아 요격 드론과 대형 아크 리액터를 부숩니다. 레이저 링 게이트·회전 레이저 블레이드·요격 드론 편대·아크 리액터·좁아지는 빌딩 협곡이 600m마다 오르는 웨이브에 맞춰 합류하고, 장애물 간격은 1.34초에서 0.62초까지 좁아집니다. 에너지 코어와 황금 게이트, 아슬아슬하게 스치는 니어미스로 점수·콤보 배수(×2~×5)·HYPER 게이지를 채우고, 100%에서 무적의 하이퍼 오버드라이브가 자동 발동해 앞의 모든 장애물을 박살냅니다. 실드 3칸, 코어 12개마다 회복, 최고 기록 저장, 설치·로그인 없이 무료.',
      en: 'A first-person flight arcade that screams through a 3D neon city from Mach 2.0 up to Mach 8.8. Drag to steer up, down, left and right inside the flight corridor and actually dodge obstacles; tap to fire repulsor beams that blast interceptor drones and big arc reactors. Laser ring gates, rotating laser blades, interceptor drone squads, arc reactors and narrowing building canyons join in as a new wave arrives every 600 m, closing the gap between obstacles from 1.34 s to 0.62 s. Energy cores, gold gates, kills and risky near misses build score, a combo multiplier (×2–×5) and the HYPER gauge; at 100% the invincible Hyper Overdrive fires automatically and smashes everything ahead. Three shields, one repaired every 12 cores, best score saved, free with no install or sign-in.'
    },
    href: 'games/hyper-sky-rush.html',
    tag: { ko: '무료 3D 비행 아케이드', en: 'Free 3D Flight Arcade' },
    meta: [
      { ko: '마하 2→8.8 가속', en: 'Mach 2 → 8.8' },
      { ko: '장애물 5종 · 웨이브', en: '5 obstacles · waves' },
      { ko: '하이퍼 오버드라이브', en: 'Hyper Overdrive' },
      { ko: '모바일·PC', en: 'Mobile & PC' }
    ],
    date: '2026-12-19',
    new: true
  },
  {
    id: 'dopamine-2027-test',
    cat: 'test',
    emoji: '🧠',
    title: {
      ko: '2027 내 뇌 사용설명서 · 도파민 공략집 — 16문항 도파민 유형 심리테스트',
      en: '2027 Brain Manual · Dopamine Playbook — a 16-question dopamine type test'
    },
    desc: {
      ko: '새벽 2시 급발진 아이디어, 쇼츠 무한 스크롤, 안 읽씹 카톡, 야근 후 보상 소비… 열여섯 가지 일상 장면에 4지선다로 답하면 새벽 2시 발명왕·한 우물 밤샘러·쇼츠 늪 잠수러·마감 3시간 각성러·야근 보상 소비러·플레이리스트 연금술사까지 12가지 도파민 유형 중 내 뇌 유형이 나옵니다. 5축 도파민 스탯 레이더(즉흥 점화력·몰입 지속력·신박함 갈증·완주 집착도·방전 속도), 내 뇌의 도파민 스위치, 번아웃 경고등·자폭 패턴, 2027년 히든 치트키, 찰떡 짝꿍·천적 유형까지. 결과 카드 PNG 저장, 약 3분, 로그인 없이 무료.',
      en: 'The 2 a.m. lightning idea, the shorts spiral, the reply you never sent, the after-overtime splurge — sixteen everyday scenes with four options each point to one of twelve dopamine types, from the 2 A.M. Inventor and the Rabbit-Hole Diver to the Deadline Alchemist and the Playlist Alchemist, with a five-axis dopamine radar, your brain’s dopamine switch, burnout warning lights, hidden cheat keys for 2027 and best and worst matches. Save the result card as a PNG. About three minutes, free, no sign-up.'
    },
    href: 'tests/dopamine-2027-test.html',
    tag: { ko: '무료 심리테스트', en: 'Free Personality Test' },
    meta: [
      { ko: '16문항 · 약 3분', en: '16 questions · 3 min' },
      { ko: '12유형 · 5축 스탯', en: '12 types · 5-axis stats' },
      { ko: '결과 카드 PNG', en: 'PNG result card' },
      { ko: '모바일·PC', en: 'Mobile & PC' }
    ],
    date: '2026-12-19',
    new: true
  },
  {
    id: 'ai-weapon-test',
    cat: 'test',
    emoji: '🤖',
    title: {
      ko: 'AI 시대 내 생존 무기 테스트 — 15문항으로 찾는 나의 진짜 무기',
      en: 'AI-era survival weapon test — find your real weapon in 15 questions'
    },
    desc: {
      ko: 'AI가 글도 그림도 코딩도 다 해 주는 시대, 결국 사람들이 나를 찾는 진짜 이유와 무기는? 챗GPT 답변을 그대로 붙인 팀원, 프롬프트를 열 번 고치는 순간, AI 결과물에서 묘하게 거슬리는 1% 잡아내기까지 15가지 상황에 답하면 맥락 조율형 총괄 디렉터·감정선 포착형 큐레이터·1% 디테일 감별사·프롬프트 연금술사·사람 냄새 장인 등 12가지 생존 무기 유형 중 하나와 5축 AI 생존 스탯 레이더, 내 진짜 생존 무기, AI한테 넘길 일 vs 내가 꼭 쥘 일, 위험 신호, 환상의 협업 파트너가 나옵니다. 결과 카드 PNG 저장·링크 복사 지원, 약 3분·로그인 없이 무료.',
      en: 'AI writes, draws and codes — so why do people still come to you? Fifteen real scenes (the pasted ChatGPT answer, the prompt rewritten ten times, the 1% that feels wrong in an AI result) sort you into one of twelve survival-weapon types such as the Context Director, the Curator of Feeling, the 1% Spotter or the Prompt Alchemist. You get a five-axis AI survival radar, your real survival weapon, what to hand to AI versus keep, warning signs and a dream partner. Save the result card as PNG or copy the link. About three minutes, free, no sign-up.'
    },
    href: 'tests/ai-weapon-test.html',
    tag: { ko: '무료 심리테스트', en: 'Free Personality Test' },
    meta: [
      { ko: '15문항 · 약 3분', en: '15 questions · 3 min' },
      { ko: '12유형 · 5축 레이더', en: '12 types · 5-axis radar' },
      { ko: '분업 가이드 · 위험 신호', en: 'Hand-off guide · risks' },
      { ko: '결과 카드 PNG', en: 'PNG result card' },
      { ko: '모바일·PC', en: 'Mobile & PC' }
    ],
    date: '2026-12-19',
    new: true
  },
  {
    id: 'newyear-2027-gif',
    cat: 'gift',
    emoji: '🎁',
    title: {
      ko: '2027 새해 인사 GIF 80종 — 정미년 양띠 움짤 무료 다운로드',
      en: '2027 New Year GIFs — 80 free animated greetings'
    },
    desc: {
      ko: '귀염뽀짝 아기양·3D 네온·자개 수묵·멍쿵이까지 네 테마 각 20종, 2027년 새해 인사 움짤 80종. 전부 640×640 GIF라 카톡 단톡방 인사말, 신년 인사 카드, 어른 새해 인사에 바로 쓰고, 카드를 누르면 움직임을 확인한 뒤 GIF로 저장할 수 있습니다. 회원가입·결제 없이 무료.',
      en: 'Eighty 640×640 GIFs in four themes of twenty — clay sheep, 3D neon, nacre-and-ink cards and Mungkoong. Tap a card to watch it, save the file, send it to a group chat. Free, no sign-up.'
    },
    href: 'newyear-2027-gif.html',
    tag: { ko: '무료 다운로드', en: 'Free Download' },
    meta: [
      { ko: 'GIF 80종 · 4테마', en: '80 GIFs · 4 themes' },
      { ko: '640×640 움짤', en: '640×640 square' },
      { ko: '카톡 인사말', en: 'For group chats' },
      { ko: '모바일·PC', en: 'Mobile & PC' }
    ],
    date: '2026-12-18',
    new: true
  },
  {
    id: 'neon-tunnel-dive',
    cat: 'game',
    emoji: '🌀',
    title: {
      ko: '360° 네온 터널 다이브 — 엄지로 터널을 돌리며 낙하하는 3D 네온 한 손 게임',
      en: '360° Neon Tunnel Dive — a 3D neon tunnel you spin with one thumb'
    },
    desc: {
      ko: '끝없이 이어지는 3D 원통 네온 터널을 빛의 속도로 낙하하는 한 손 게임. 엄지로 좌우 드래그하면 터널이 360도 부드럽게 돌아가고, 부채꼴 레이저 게이트·회전 막대·좁아지는 네온 링의 빈틈으로 통과합니다. 장애물에 한 번이라도 닿으면 즉시 폭발하는 원샷 원킬. 경계를 아슬아슬하게 스치면 NEAR MISS! ×2 ×3… 연속 부스트가 터지며 점수·속도·시야각·스피드 라인이 살아나고, 에너지 코어를 모으면 콤보 점수가 쌓입니다. 420m마다 시안→바이올렛→앰버 섹터가 바뀌고, 효과음은 Web Audio가 실시간으로 합성합니다. 설치·로그인 없이 무료.',
      en: 'A one-thumb game that dives down an endless 3D cylindrical neon tunnel. Drag left or right and the tunnel spins smoothly through 360°; slip through the gaps in sector laser gates, spinning bars and narrowing neon rings. One touch is a one-hit kill. Graze an edge for a NEAR MISS! ×2 ×3… chain that stacks points, speed, a wider field of view and speed lines, and collect energy cores to build combo. Every 420 m the sector turns cyan → violet → amber, and all sound is synthesised live with Web Audio. Free, no install, no sign-in.'
    },
    href: 'games/neon-tunnel-dive.html',
    tag: { ko: '무료 3D 한 손 게임', en: 'Free 3D One-Thumb Game' },
    meta: [
      { ko: '360° 터널 회전', en: '360° tunnel spin' },
      { ko: '니어미스 부스트', en: 'Near-miss boost' },
      { ko: '원샷 원킬', en: 'One-hit kill' },
      { ko: '모바일·PC', en: 'Mobile & PC' }
    ],
    date: '2026-12-17',
    new: true
  },
  {
    id: 'character-studio',
    cat: 'tool',
    emoji: '🎭',
    title: {
      ko: '미니 3D 캐릭터 스튜디오 — 등신·헤어·의상·포즈를 만지는 3D 아바타 메이커',
      en: 'Mini 3D Character Studio — a 3D avatar maker for body, hair, outfit and pose'
    },
    desc: {
      ko: '3등신 SD부터 7등신까지 등신 비율과 키·어깨·골반 두께, 피부톤 6종, 눈 4종·표정 3종·볼터치·안경/선글라스/네온 바이저, 3D 헤어 6종과 투톤 브릿지, 상의 4종·하의 3종·신발 2종·재질 4종, Idle·인사·런웨이·점프·브이 포즈와 360° 턴테이블, 조명 무드 4종까지 슬라이더로 만지면 캐릭터가 그 자리에서 바뀝니다. 지금 화면을 2배 고화질 PNG로, 또는 블렌더에서 열리는 진짜 .glb 3D 모델로 내려받고, 랜덤·초기화로 놀 수 있습니다. 설치·회원가입·업로드 없이 무료.',
      en: 'Proportions from a 3-head chibi to seven heads, six skin tones, four eye styles, three mouths, blush and glasses/sunglasses/neon visor, six 3D hairstyles with a two-tone bridge, four tops, three bottoms, two shoes, four materials, five poses with a 360° turntable and four lighting moods — move a slider and the character changes on the spot. Save the view as a 2× PNG or as a real .glb model that opens in Blender, and play with random and reset. Free, no install, no sign-up, no upload.'
    },
    href: 'tools/character-studio.html',
    tag: { ko: '3D 도구', en: '3D Tool' },
    meta: [
      { ko: '3~7등신 · 포즈 5종', en: '3–7 heads · 5 poses' },
      { ko: '헤어 6종 · 의상 4·3·2', en: '6 hairstyles · 4/3/2 outfit' },
      { ko: 'PNG · GLB 저장', en: 'PNG · GLB export' },
      { ko: '모바일·PC', en: 'Mobile & PC' }
    ],
    date: '2026-12-17',
    new: true
  },
  {
    id: 'ksbti-survival-test',
    cat: 'test',
    emoji: '🧪',
    title: {
      ko: 'K-SBTI 생존유형 테스트 — 12문항으로 보는 2026→2027 연말 생존 유형',
      en: 'K-SBTI survival type test — your year-end survival mode in four letters'
    },
    desc: {
      ko: 'SBTI식 네 글자 코드에 에겐·테토와 연말 생존 유형을 섞은 12문항 테스트. 연말 모임·카톡 답장·카드값 문자·새해 계획 같은 열두 상황에서 고르면 CTRL·ZZZZ·GOGO·TETO·EGEN·POOR·SOLO·CHILL·BOSS·MONK·FAKE·LOVER 12유형 중 하나와 5축 능력치 레이더, 한 줄 팩폭, 찰떡 궁합·상극이 나옵니다. 결과 카드는 PNG로 저장하거나 텍스트로 복사해 단톡방에 바로 붙일 수 있고, 약 2분·로그인 없이 무료.',
      en: 'Twelve scenes — the year-end dinner, an unanswered message, the card statement, the New Year plan — point to one of twelve four-letter types (CTRL, ZZZZ, GOGO, TETO, EGEN, POOR, SOLO, CHILL, BOSS, MONK, FAKE, LOVER), with a five-axis radar, one line that stings, and a best and worst match. Save the result card as a PNG or copy the text for a group chat. About two minutes, free, no sign-up.'
    },
    href: 'tests/ksbti-survival-test.html',
    tag: { ko: '무료 심리테스트', en: 'Free Personality Test' },
    meta: [
      { ko: '12문항 · 약 2분', en: '12 questions · 2 min' },
      { ko: '12유형 · 5축 레이더', en: '12 types · 5-axis radar' },
      { ko: '결과 카드 PNG', en: 'PNG result card' },
      { ko: '모바일·PC', en: 'Mobile & PC' }
    ],
    date: '2026-12-16',
    new: true
  },
  {
    id: 'cosmic-surfer',
    cat: 'game',
    emoji: '⚡',
    title: {
      ko: '코스믹 광속 서퍼 — 3D 은하 레일을 빛으로 질주하는 우주 러너',
      en: 'Cosmic Surfer — a 3D galactic rail runner made of light'
    },
    desc: {
      ko: '세 갈래 네온 은하 레일을 빛의 글라이더로 달리는 3D 우주 게임. 장애물에 부딪히지 않으면서 바로 옆을 스치면 빛 스파크가 터지고 콤보·점수·부스트 게이지가 한 번에 붙는 니어미스 보상이 있습니다. 스타 코어로 게이지를 100% 채우면 시야각이 넓어지고 무지개빛으로 번지며 앞의 장애물을 빛 폭발로 부수는 하이퍼 부스트가 자동 발동. 600m마다 시안 성운 → 마젠타 펄서 → 골드 초신성으로 섹터가 바뀌고 카메라가 한 바퀴 구르며, 공중의 금빛 링을 통과하면 추가 부스트를 받습니다. 좌우 스와이프·점프·슬라이드의 세 동작, 설치·로그인 없이 무료.',
      en: 'A 3D space runner on three neon galactic rails, flown with a glider of light. Shave past an obstacle without touching it and sparks burst as combo, score and hyper gauge all jump at once — the near-miss reward. Fill the gauge with star cores and the Hyper Boost fires itself: a wider field of view, rainbow bloom, and obstacles ahead bursting into light. Every 600 m the sector turns from Cyan Nebula to Magenta Pulsar to Gold Supernova as the camera rolls, and gold air rings give an extra boost. Three moves — swipe, jump, slide — free, no install, no sign-in.'
    },
    href: 'games/cosmic-surfer.html',
    tag: { ko: '무료 3D 우주 게임', en: 'Free 3D Space Game' },
    meta: [
      { ko: '니어미스 보상', en: 'Near-miss bonus' },
      { ko: '하이퍼 부스트', en: 'Hyper boost' },
      { ko: '모바일·PC', en: 'Mobile & PC' }
    ],
    date: '2026-12-13',
    new: true
  },
  {
    id: 'koong-greed-cut',
    cat: 'game',
    emoji: '⚡',
    title: {
      ko: '욕심 커팅 — 3컷마다 STAGE UP, 셔터에 닿으면 즉시 감전',
      en: 'Greed Cut — a stage every 3 cuts, one touch from death'
    },
    desc: {
      ko: '화면을 꾹 누르면 위아래 고압 셔터가 코어를 향해 조여들며 점수가 폭등하고, 코어에 닿기 직전에 떼야 합니다. 닿으면 즉시 감전, 제한 시간 안에 누르지 않으면 압사 — 가만히 버티는 꼼수가 없습니다. 3컷마다 STAGE UP하며 속도와 배율(×1→×2→×3)이 함께 오르고, 급가속·페인트·더블 압박 셔터와 시안→마젠타→네온→레드 테마가 바뀝니다. 출퇴근길 한 손, 설치 없이 무료.',
      en: 'Hold the screen and the high-voltage shutters close in on the core while your score soars; let go before the blade bites. Touch the core and you are electrocuted; skip the press and the shutters crush you — there is no safe way to wait. Every 3 cuts the stage rises with faster blades and a bigger multiplier (×1, ×2, ×3), through rush, feint and double-pressure shutters and cyan → magenta → neon → red themes. One thumb, no install, free.'
    },
    href: 'games/koong-greed-cut.html',
    tag: { ko: '무료 한 손 게임', en: 'Free One-Thumb Game' },
    meta: [
      { ko: '꾹 누르기', en: 'Hold to charge' },
      { ko: '스테이지 돌파', en: 'Stage climb' },
      { ko: '모바일·PC', en: 'Mobile & PC' }
    ],
    date: '2026-12-10',
    new: false
  },
  {
    id: 'koong-gravity-flip',
    cat: 'game',
    emoji: '🌀',
    title: {
      ko: '중력 반전 루프 — 누르면 위로, 떼면 아래로 달리는 한 손 게임',
      en: 'Gravity Flip Loop — hold to rise, release to fall'
    },
    desc: {
      ko: '화면을 누르고 있는 동안 중력이 뒤집혀 천장으로 떠오르고, 손을 떼면 바닥으로 떨어집니다. 천장과 바닥 두 레일 사이를 오가며 시안빛 루프 코어를 먹어 콤보를 쌓고, 핑크 레이저 기둥·떠 있는 회전 코어·상하 게이트를 피해 최대한 멀리 달려 보세요. 조작은 누르기와 떼기 둘뿐이라 지하철 손잡이를 잡은 한 손으로도 됩니다. 설치 없이 무료, 기록은 기기에만.',
      en: 'Hold the screen and gravity flips, lifting you to the ceiling; let go and you drop to the floor. Ride between the two rails, eat cyan loop cores to build a combo, and weave past pink laser pillars, drifting cores and gap gates. Two states — hold and release — so one thumb is enough on the way to work. Free, no install, records kept on your device.'
    },
    href: 'games/koong-gravity-flip.html',
    tag: { ko: '무료 한 손 게임', en: 'Free One-Thumb Game' },
    meta: [
      { ko: '누르고 있기', en: 'Hold to rise' },
      { ko: '코어 콤보', en: 'Core combo' },
      { ko: '모바일·PC', en: 'Mobile & PC' }
    ],
    date: '2026-12-08',
    new: true
  },
  {
    id: 'koong-orbit-sling',
    cat: 'game',
    emoji: '🪐',
    title: {
      ko: '네온 궤도 슬링 — 링을 도는 코어를 톡 하고 던지는 한 손 게임',
      en: 'Neon Orbit Sling — a one-thumb ring-slinging arcade'
    },
    desc: {
      ko: '빛나는 링을 도는 코어를 화면 아무 곳이나 톡 해서 접선 방향으로 날려, 다음 링의 자장에 걸어 보세요. 다음 링 가장자리에 아슬아슬하게 걸치면 0.4초 슬로우모션이 터지고 콤보 배수가 ×2, ×3으로 올라갑니다. 링을 놓치면 끝, 바로 다시. 출퇴근길 한 손, 설치 없이 무료.',
      en: 'A glowing core circles a ring — tap anywhere and it flies off along the tangent into the next ring’s pull. Graze that ring’s edge and time drops into 0.4 seconds of slow motion while your combo climbs ×2, ×3. Miss and the run ends; retry instantly. One thumb, no install, free.'
    },
    href: 'games/koong-orbit-sling.html',
    tag: { ko: '무료 원터치 게임', en: 'Free One-Tap Game' },
    meta: [
      { ko: '한 손 · 톡', en: 'One thumb · tap' },
      { ko: '슬로우모션 콤보', en: 'Slow-mo combo' },
      { ko: '모바일·PC', en: 'Mobile & PC' }
    ],
    date: '2026-12-06',
    new: true
  },
  {
    id: 'koong-kfashion-sanctuary',
    cat: 'game',
    emoji: '👗',
    title: {
      ko: 'K-패션 성지 소원방 — 내 옷으로 소원을 걸다',
      en: 'K-Fashion Wish Sanctuary — dress up, hang a wish'
    },
    desc: {
      ko: '한복 저고리에 레더 자켓, 트위드에 카고팬츠. K-패션 아이템 40여 가지로 3D 아바타를 꾸미고, 절·교회·성당·소원나무 네 성지 안으로 직접 걸어 들어가 소원을 걸어 보세요. 바닥을 누르면 걸어가고 조이스틱·WASD로도 다닙니다. 연등·촛불·리본·염주·십자가가 반짝이고 다른 사람 캐릭터들이 마당을 산책하며, 염주를 돌리면 오늘의 한마디가, 소원을 열면 성지의 재치 있는 답글이 나옵니다. 사람 말고 치즈냥이·백구·아기호랑이·달토끼·아기여우 다섯 동물 캐릭터도 같은 옷장으로 꾸미고, 1080×1350 인증샷도 저장할 수 있습니다.',
      en: 'A hanbok jeogori with a leather jacket, tweed over cargos. Dress a 3D avatar in 40+ K-fashion pieces and walk inside a temple, church, cathedral or wish-tree garden to leave a wish — tap the ground to walk, use the joystick or WASD. Lanterns, candles, ribbons, prayer beads and crosses glow while other visitors wander the yard; turn the beads for a word for today, or open a wish for a witty reply from the sanctuary. Five animal characters share the same wardrobe, and you can save a 1080×1350 photo card.'
    },
    href: 'games/koong-kfashion-sanctuary.html',
    tag: { ko: '힐링 드레스업 · 3D', en: 'Healing Dress-up · 3D' },
    meta: [
      { ko: '아이템 40+', en: '40+ items' },
      { ko: '동물 캐릭터 5', en: '5 animals' },
      { ko: '3D 걸어 들어가기', en: '3D walk-in' },
      { ko: '인증샷 PNG', en: 'Photo card' }
    ],
    date: '2026-12-03',
    new: true
  },
  {
    id: 'dongsi-hoga-ep24',
    cat: 'novel',
    emoji: '📈',
    title: {
      ko: '《동시호가》 24화 · 한 자리 — 서도윤 ♥ 문세아',
      en: '“The Closing Call” Ep. 24 · One Seat'
    },
    desc: {
      ko: '정관은 바뀌었고, 그 정관을 지킬 자리를 회장이 쥐려 한다. 그가 세아와 한도현에게 내민 두 자리는, 둘 다 한 번 거절했던 것이다.',
      en: 'The articles have changed, and the chairman reaches for the seats from which they will be kept. The two seats he holds out to Se-ah and Han Do-hyun are each something they once refused.'
    },
    href: 'novels/dongsi-hoga-ep24.html',
    tag: { ko: '쿵소설 연재', en: 'Koong Novel' },
    meta: [
      { ko: '24화 공개', en: 'Ep. 24 out' },
      { ko: '총 60화 예정', en: '60 planned' },
      { ko: '약 9분', en: '9 min' }
    ],
    date: '2026-12-25',
    new: true
  },
  {
    id: 'taejun-seorin-ep24',
    cat: 'novel',
    emoji: '📖',
    title: {
      ko: '《냉혈의 온도》 24화 · 증인 — 강태준 ♥ 오서린',
      en: '“The Temperature of Cold Blood” Ep. 24 · The Witness'
    },
    desc: {
      ko: '여섯 번째 증인의 이름이 증인란에 적힌다. 여덟 살이 서 있던 그 창 앞에서 강태준은 아버지와 마주 선다.',
      en: 'The sixth witness’s name goes into the witness column. Before the window where the eight-year-old stood, Kang Tae-jun stands face to face with his father.'
    },
    href: 'novels/taejun-seorin-ep24.html',
    tag: { ko: '쿵소설 연재', en: 'Koong Novel' },
    meta: [
      { ko: '24화 공개', en: 'Ep. 24 out' },
      { ko: '총 60화 예정', en: '60 planned' },
      { ko: '약 8분', en: '8 min' }
    ],
    date: '2026-12-25',
    new: true
  },
  {
    id: 'koong-rule-flip',
    cat: 'game',
    emoji: '🎯',
    title: {
      ko: '뇌정지 룰 체인지 — 한 손 반사게임',
      en: 'Rule Flip — a one-thumb brain-freeze game'
    },
    desc: {
      ko: '톡톡 누르면 실드 색이 노랑↔핑크로 바뀝니다. 같은 색으로 막다가, 몇 초마다 룰이 뒤집혀 반대 색으로 받아야 하는 순간이 옵니다. 네 번째 룰부터는 블록에 적힌 글자가 거짓말을 하니 색만 보세요. 출퇴근길 한 손, 설치 없이 무료.',
      en: 'Tap and the shield flips between yellow and pink. Match the falling block — until the rule reverses and you have to take the opposite colour. From the fourth rule the block’s word lies to you. One thumb, no install, free.'
    },
    href: 'games/koong-rule-flip.html',
    tag: { ko: '무료 반사게임', en: 'Free Reflex Game' },
    meta: [
      { ko: '한 손 · 톡', en: 'One thumb · tap' },
      { ko: '룰 체인지', en: 'Rule flips' },
      { ko: '모바일·PC', en: 'Mobile & PC' }
    ],
    date: '2026-12-02',
    new: true
  },
  {
    id: 'three-lighting-studio',
    cat: 'tool',
    emoji: '✨',
    title: {
      ko: '3D 홀로그램 포카 · 네온 글자 · GLB 조명 스튜디오',
      en: '3D Hologram Photocard · Neon Sign · GLB Lighting Studio'
    },
    desc: {
      ko: '사진을 넣으면 각도마다 무지개로 빛나는 홀로그램 포토카드·아크릴 키링, 글자를 넣으면 번쩍이는 3D 네온사인, .glb 모델은 조명·색감 테스트까지. 회전·스윙 움직임과 파티클, PNG·JPG·영상·GLB 저장, 전부 기기 안에서 무료.',
      en: 'A photo becomes a rainbow-shifting hologram card or acrylic keyring, a word becomes a glowing 3D neon sign, and a .glb becomes a lighting test. Spin or swing motion, particles, PNG · JPG · video · GLB export — all free and on your device.'
    },
    href: 'tools/three-lighting-studio.html',
    tag: { ko: '3D 도구', en: '3D Tool' },
    meta: [
      { ko: '홀로그램 포카 · 네온', en: 'Holo card · Neon' },
      { ko: 'PNG · JPG · 영상', en: 'PNG · JPG · Video' },
      { ko: '모바일·PC', en: 'Mobile & PC' }
    ],
    date: '2026-11-30',
    new: true
  },
  {
    id: 'remarried-empress-test',
    cat: 'test',
    emoji: '💌',
    title: {
      ko: '이혼 통보를 받았다, 나의 선택은? 《재혼황후》 캐릭터 테스트',
      en: 'Served with Divorce Papers, What’s Your Move? The Remarried Empress Character Test'
    },
    desc: {
      ko: '궁정 정치·로맨스·위기 대처 12문항. 나비에·하인리·소비에슈·라스타·에르기·카우프만 중 나와 닮은 캐릭터와 강점·주의점·궁합까지, 약 2분.',
      en: 'Twelve court, romance and crisis scenes — find out whether you are Navier, Heinrey, Sovieshu, Rashta, Ergy or Kaufmann, with strengths, watch-outs and matches.'
    },
    href: 'tests/remarried-empress-test.html',
    tag: { ko: '캐릭터 테스트', en: 'Character Test' },
    meta: [
      { ko: '12문항', en: '12 questions' },
      { ko: '약 2분', en: 'About 2 min' },
      { ko: '결과 6캐릭터', en: '6 characters' }
    ],
    date: '2026-11-27',
    new: true
  },
  {
    id: 'mbti-6axis-test',
    cat: 'test',
    emoji: '🧩',
    title: {
      ko: '6축 성격유형 심층 테스트 — 무료 최신 성격유형 검사, 64유형',
      en: '6-axis personality test — 64 types, six percentages, free'
    },
    desc: {
      ko: '전통 4축에 자신감(A/O)과 감정 온도(H/C)를 더한 36문항 검사. 6축 퍼센트 게이지와 심층·연애·직업 리포트까지 2분 만에, 100% 무료.',
      en: 'Thirty-six questions on top of the classic four axes, plus confidence and emotional temperature. Six gauges and deep, love and work reports in two minutes.'
    },
    href: 'tests/mbti-6axis-test.html',
    tag: { ko: '심리테스트', en: 'Personality Test' },
    meta: [
      { ko: '36문항', en: '36 questions' },
      { ko: '약 2분', en: 'About 2 min' },
      { ko: '6축 · 64유형', en: '6 axes · 64 types' }
    ],
    date: '2026-11-26',
    new: true
  },
  {
    id: 'remarried-empress-review',
    cat: 'drama',
    emoji: '👑',
    title: {
      ko: '《재혼황후》 10부작 정주행 후기 — 디즈니+ 실사화, 어디까지 원작 같았나',
      en: '“Remarried Empress” on Disney+ — a 10-episode review of the live-action adaptation'
    },
    desc: {
      ko: '마지막 10화까지 다 보고 쓴 후기. 신민아·주지훈·이종석·이세영 네 사람의 관계, 원작과 달라진 지점, 호불호가 갈린 이유를 정리했습니다.',
      en: 'A complete-series review after the finale: the four leads, what changed from the webtoon, and why reactions split so sharply.'
    },
    href: 'articles/remarried-empress-review.html',
    tag: { ko: '드라마 리뷰', en: 'Drama Review' },
    meta: [
      { ko: '약 7분', en: '7 min' },
      { ko: '10부작 완결', en: 'All 10 episodes' },
      { ko: '디즈니+', en: 'Disney+' }
    ],
    date: '2026-11-26',
    new: true
  },
  {
    id: 'koong-3d-runway',
    cat: 'game',
    emoji: '✨',
    title: {
      ko: '쿵이 3D 무대 — KOONG 3D RUNWAY',
      en: 'Koong 3D Runway'
    },
    desc: {
      ko: '손가락으로 돌리는 3D 런웨이 쇼케이스. 네 가지 조명 테마와 양옆 런웨이 영상, 내 음악까지 바꿔 볼 수 있습니다.',
      en: 'An interactive 3D runway you turn by hand — four lighting moods, moving showcase screens, and your own music.'
    },
    href: 'games/koong-3d-runway.html',
    tag: { ko: '3D 쇼케이스', en: '3D Showcase' },
    meta: [
      { ko: '조명 테마 4', en: '4 lighting moods' },
      { ko: '자유 회전', en: 'Free orbit' },
      { ko: '모바일·PC', en: 'Mobile & PC' }
    ],
    date: '2026-11-26',
    new: true
  },
  {
    id: 'pickle-gakoongi-rhythm',
    cat: 'game',
    emoji: '🎮',
    title: {
      ko: '쿵이 게임 — 런웨이 리듬',
      en: 'Koong Game — Runway Rhythm'
    },
    desc: {
      ko: '음악을 넣으면 비트를 스스로 분석해 3D 런웨이에 노트가 떨어지는 4레인 리듬게임. 설치 없이 브라우저에서 바로, 내 음악으로도 플레이.',
      en: 'A four-lane 3D rhythm game that analyses any track you drop in. Play in the browser with no install, on phones and desktops.'
    },
    href: 'games/pickle-gakoongi-rhythm.html',
    tag: { ko: '무료 리듬게임', en: 'Free Rhythm Game' },
    meta: [
      { ko: '4레인', en: '4 lanes' },
      { ko: '모바일·PC', en: 'Mobile & PC' },
      { ko: '내 음악 사용', en: 'Use your own track' }
    ],
    date: '2026-11-26',
    new: true
  },
  {
    id: 'ai-persona-test',
    cat: 'test',
    emoji: '🧠',
    title: {
      ko: '나는 어떤 크리에이터·리더 유형일까?',
      en: 'What kind of creator or leader are you?'
    },
    desc: {
      ko: '10문항으로 알아보는 AI 시대 성향 & 무드 테스트. 결과 6가지 유형에 강점·주의점·궁합까지 담았습니다.',
      en: 'A 10-question personality check for the AI era — six types, each with strengths, watch-outs and complementary partners.'
    },
    href: 'tests/ai-persona-test.html',
    tag: { ko: '심리테스트', en: 'Personality Test' },
    meta: [
      { ko: '10문항', en: '10 questions' },
      { ko: '약 3분', en: 'About 3 min' },
      { ko: '결과 6유형', en: '6 result types' }
    ],
    date: '2026-11-26'
  },
  {
    id: 'intelligence-origin-review',
    cat: 'book',
    emoji: '📘',
    title: {
      ko: '《지능의 기원》 후기 — 뇌의 다섯 번 혁신을 AI의 눈으로 읽기',
      en: '“A Brief History of Intelligence” — five breakthroughs, read through AI'
    },
    desc: {
      ko: '맥스 베넷 『지능의 기원』(더퀘스트)을 끝까지 읽고 남은 것. 536쪽을 얇게 만드는 다섯 장면과, 우리가 왜 이 책을 지금 읽어야 하는지.',
      en: 'Notes after finishing Max Bennett’s 536-page book: the five scenes worth underlining, and why it reads differently in the AI era.'
    },
    href: 'articles/intelligence-origin-review.html',
    tag: { ko: '책 리뷰', en: 'Book Review' },
    meta: [
      { ko: '약 6분', en: '6 min' },
      { ko: '뇌과학 · AI', en: 'Neuroscience · AI' },
      { ko: '536쪽', en: '536 pages' }
    ],
    date: '2026-11-26',
    new: true
  },
  {
    id: 'ai-music-market-future',
    cat: 'ai',
    emoji: '💰',
    title: {
      ko: 'AI 음악 현재 시장과 미래 시장, 돈이 얼마나 돌고 있을까',
      en: 'The AI music market now and next: how much money is actually moving'
    },
    desc: {
      ko: '그랜드뷰리서치·CISAC·골드미디어 리서치로 본 AI 음악 시장. 2026년 10억 2,670만 달러에서 2033년 39억 3,020만 달러, 2028년 산출물 가치 160억 유로. 돈이 어디서 나오고 창작자 몫은 얼마나 위험한지 정리했습니다.',
      en: 'A $1.03 billion tools market in 2026 growing to $3.93 billion by 2033, and €16 billion of AI music output in 2028 — plus the €4 billion of creators’ income at risk.'
    },
    href: 'articles/ai-music-market-future.html',
    tag: { ko: '시장 분석', en: 'Market Analysis' },
    meta: [
      { ko: '약 8분', en: '8 min' },
      { ko: 'AI 음악 시장', en: 'AI music market' },
      { ko: '출처 3곳', en: '3 sources' }
    ],
    date: '2026-11-29',
    new: true
  },
  {
    id: 'ai-music-guide',
    cat: 'ai',
    emoji: '🎵',
    title: {
      ko: '초보자도 5분 만에 이해하는 AI 음악·비주얼 제작 트렌드',
      en: 'AI music and visuals in 2026: a five-minute primer'
    },
    desc: {
      ko: 'AI 음악 생성은 어떤 원리로 동작하고, 프롬프트·마스터링·유통·영상 결합은 어떻게 하는지 한 번에 정리했습니다.',
      en: 'How AI music generation actually works, plus prompting, loudness, distribution and pairing it with video — in one guide.'
    },
    href: 'articles/ai-music-guide.html',
    tag: { ko: '가이드', en: 'Guide' },
    meta: [
      { ko: '약 8분', en: '8 min' },
      { ko: 'AI 음악', en: 'AI music' },
      { ko: '유통·영상', en: 'Release & video' }
    ],
    date: '2026-11-26'
  },
  {
    id: '3d-web-guide',
    cat: 'ai',
    emoji: '🌐',
    title: {
      ko: '설치 없이 웹에서 즐기는 3D 인터랙티브 게임의 원리',
      en: 'How browser 3D games work — with no install at all'
    },
    desc: {
      ko: 'WebGL부터 판정 타이밍, 오디오 분석, 모바일 성능 최적화까지 — 브라우저 3D 게임이 돌아가는 방식을 쉽게 풀었습니다.',
      en: 'From WebGL and hit timing to audio analysis and mobile optimisation — the mechanics behind a browser 3D game.'
    },
    href: 'articles/3d-web-guide.html',
    tag: { ko: '가이드', en: 'Guide' },
    meta: [
      { ko: '약 9분', en: '9 min' },
      { ko: 'WebGL', en: 'WebGL' },
      { ko: '3D 게임', en: '3D games' }
    ],
    date: '2026-11-26'
  }
];
