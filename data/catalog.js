/* ==========================================================================
   쿵쿵 놀이터 콘텐츠 목록 (Content Catalog) — 7개 언어(ko·en·ja·zh-CN·zh-TW·es·th)
   --------------------------------------------------------------------------
   새 콘텐츠를 추가할 때는 아래 배열에 항목을 하나 더 넣고,
   실제 HTML 파일을 해당 폴더(games/ · tools/ · tests/ · articles/)에 만들면
   메인 화면 카드 그리드와 카테고리 필터에 자동으로 나타납니다.

   cat  : 'game' | 'tool' | 'test' | 'saju' | 'novel' | 'drama' | 'book' | 'ai' | 'gift'
   title/desc/tag : { ko, en, ja, 'zh-CN', 'zh-TW', es, th } 7개 언어를 함께 적습니다.
   meta : { ko: '…', en: '…' } 두 언어(내부 참고용).
   date : YYYY-MM-DD (최신 항목이 위로 오도록 정렬됩니다)
   new  : true 이고 가장 최근 날짜에서 7일 안이면 목록 카드에 NEW 배지가 붙습니다.
   featured : true 로 지정한 항목이 메인 '대표 신작' 카드가 됩니다(없으면 최신 new 항목, 연재 소설 제외).
   ========================================================================== */
window.KOONG_CATALOG = [
  {
    id: 'hill-village-bus',
    cat: 'game',
    emoji: '🚌',
    title: {
      ko: '🚌 달동네 급경사 마을버스 — 급경사 골목 3D 마을버스 게임',
      en: '🚌 Hill Village Bus: Steep Alley Drive — a 3D hillside bus driving game',
      ja: '🚌 タルトンネ急坂マウルバス — 急坂路地の3D村バスゲーム',
      'zh-CN': '🚌 月亮村陡坡社区巴士 — 陡坡小巷 3D 巴士驾驶游戏',
      'zh-TW': '🚌 月亮村陡坡社區巴士 — 陡坡小巷 3D 巴士駕駛遊戲',
      es: '🚌 Bus del barrio de la colina: callejones empinados — juego 3D de conducir un autobús',
      th: '🚌 รถเมล์ทางชันหมู่บ้านเนินเขา — เกมขับรถเมล์ 3D ในตรอกชัน'
    },
    desc: {
      ko: '아기자기한 달동네 급경사 골목을 초록 마을버스로 오르내리는 무료 3D 드라이빙 게임. 내륜차 회전 물리와 언덕 밀림, 회전 핸들·액셀·브레이크 페달로 정류장에 정차해 승객을 태우고 맞은편 차량과 이중주차 차량을 피하세요. 3/4 추격·탑뷰 전환, 5개 구간 50개 스테이지(50번 태풍의 정상 종점 보스), ★1~★3 별점, 웹 오디오 어쿠스틱 로파이 BGM, 7개 언어 지원.',
      en: 'A free 3D driving game: take a little green village bus up and down the steep alleys of a Korean hillside neighborhood. Real inner-wheel turning geometry, hill rollback, a turning steering wheel plus accelerator and brake pedals, bus stops to pick up passengers, oncoming cars and double-parked vehicles to dodge, a 3/4 chase and top view, 50 stages across five tiers (stage 50 is a typhoon-night summit boss), 1–3 stars, a Web Audio acoustic lo-fi soundtrack and 7 languages.',
      ja: '韓国の丘の上の集落「タルトンネ」の急な路地を、緑の村バスで上り下りする無料3Dドライビングゲーム。内輪差のある実際の旋回物理、坂での後退（転がり落ち）、回転ハンドルとアクセル・ブレーキペダル、停留所に停まって乗客を乗せ、対向車や二重駐車の車をよけます。3/4追走・真上視点、5段階50ステージ（50番は台風の頂上終点ボス）、星1〜3、Web Audioのアコースティック・ローファイBGM、7言語対応。',
      'zh-CN': '在韩国山坡老社区“月亮村”的陡坡小巷里驾驶绿色社区巴士上下穿行的免费 3D 驾驶游戏。真实的内轮差转向物理、坡道溜车、旋转方向盘与油门刹车踏板，在站台停靠接送乘客，躲避对向车辆与双排停放的车辆。3/4 追随与俯视视角、5 个区间 50 个关卡（第 50 关是台风夜山顶终点 Boss）、★1~★3 评分、Web Audio 原声低保真 BGM、支持 7 种语言。',
      'zh-TW': '在韓國山坡老社區「月亮村」的陡坡小巷裡駕駛綠色社區巴士上下穿行的免費 3D 駕駛遊戲。真實的內輪差轉向物理、坡道溜車、旋轉方向盤與油門煞車踏板，在站台停靠接送乘客，躲避對向車輛與雙排停放的車輛。3/4 追隨與俯視視角、5 個區間 50 個關卡（第 50 關是颱風夜山頂終點 Boss）、★1~★3 評分、Web Audio 原聲低保真 BGM、支援 7 種語言。',
      es: 'Juego 3D gratis de conducción: sube y baja en un pequeño autobús verde por los callejones empinados de un barrio coreano en la colina. Física real de giro con diferencia de ruedas, retroceso en cuesta, volante giratorio y pedales de acelerador y freno, paradas para recoger pasajeros, coches de frente y mal aparcados que esquivar, vista 3/4 y cenital, 50 fases en cinco tramos (la 50 es un jefe final en la cima con tifón), 1–3 estrellas, música lo-fi acústica con Web Audio y 7 idiomas.',
      th: 'เกมขับรถ 3D ฟรี ขับรถเมล์สีเขียวขึ้นลงตรอกชันสุดโหดในหมู่บ้านเนินเขาสไตล์เกาหลี ฟิสิกส์การเลี้ยวแบบล้อในต่างวง ระยะไหลถอยบนทางชัน พวงมาลัยหมุนได้พร้อมแป้นคันเร่งและเบรก จอดรับผู้โดยสารตามป้าย หลบรถสวนทางและรถจอดซ้อนคัน สลับมุมมองตามหลัง 3/4 และมุมบน 50 ด่านใน 5 ช่วง (ด่าน 50 คือบอสยอดเขาคืนพายุไต้ฝุ่น) คะแนนดาว 1–3 เพลง BGM อะคูสติกโลไฟล์จาก Web Audio และ 7 ภาษา'
    },
    href: 'games/hill-village-bus.html',
    tag: { ko: '무료 3D 마을버스', en: 'Free 3D Village Bus', ja: '無料3D村バス運転', 'zh-CN': '免费 3D 社区巴士', 'zh-TW': '免費 3D 社區巴士', es: 'Autobús de barrio 3D gratis', th: 'เกมรถเมล์ 3D ฟรี' },
    meta: [
      { ko: '회전 핸들·액셀·브레이크 페달', en: 'Steering wheel & pedals' },
      { ko: '내륜차 회전·경사 밀림 물리', en: 'Inner-wheel & hill rollback physics' },
      { ko: '정류장 정차·승객 태우기', en: 'Stop at bus stops and pick up passengers' },
      { ko: '5개 구간 50스테이지', en: '50 stages in 5 tiers' }
    ],
    date: '2027-01-02',
    new: true,
    featured: true
  },
  {
    id: 'subway-coffee',
    cat: 'game',
    emoji: '☕',
    title: {
      ko: '☕ 만원 지하철 커피 안 쏟기 — 출근길 3D 커피 밸런스 게임',
      en: "☕ Subway Coffee Balance: Don't Spill — a 3D commute coffee-tilting game",
      ja: '☕ 満員電車コーヒーバランス — 通勤3Dコーヒー傾けゲーム',
      'zh-CN': '☕ 满员地铁咖啡别洒 — 通勤路 3D 咖啡平衡游戏',
      'zh-TW': '☕ 滿員地鐵咖啡別灑 — 通勤路 3D 咖啡平衡遊戲',
      es: '☕ Equilibrio de café en el metro — juego 3D de inclinar el vaso',
      th: '☕ สมดุลกาแฟบนรถไฟแน่น — เกมเอียงแก้วกาแฟ 3D'
    },
    desc: {
      ko: '아침 햇살이 드는 만원 지하철에서 테이크아웃 커피 한 잔을 도착역까지 지켜내는 무료 3D 밸런스 게임. 급정거·급커브·덜컹·환승 인파가 커피 수면을 흔들면 화면을 드래그해 컵을 그쪽으로 기울여 수면을 잡아요. 한가한 첫차부터 월요일 지옥철까지 5개 구간 50개 스테이지, 남은 커피 %로 매기는 ★1~★3 별점, 웹 오디오 로파이 BGM, 7개 언어 지원.',
      en: 'A free 3D balance game: keep one takeaway coffee safe through a packed, sunlit subway car. Sudden brakes, sharp curves, rail clatters and transfer crowds rock the coffee surface — drag anywhere to tilt the cup the right way and settle it back. 50 stages across five tiers from a quiet first train to the Monday hell train, a one-to-three-star rating based on coffee left, a lo-fi Web Audio soundtrack and 7 languages.',
      ja: '朝の日差しが差す満員電車で、テイクアウトのコーヒーを終点まで守りきる無料3Dバランスゲーム。急停車・急カーブ・ガタンという揺れ・乗換客の押し合いがコーヒーの水面を揺らすので、画面をドラッグしてカップを傾け水面を整えます。静かな始発から月曜の地獄電車まで5段階50ステージ、残りのコーヒー％で決まる星1〜3、Web AudioのローファイBGM、7言語対応。',
      'zh-CN': '在晨光洒进的车厢里普连胜客地铁上，守护好一杯外带咖啡直到终点站的免费 3D 平衡游戏。急刹车、急弯、轨道哐当声和换乘人潮会让咖啡液面晃动——拖动屏幕把杯子朝那个方向倾斜，让液面恢复水平。从清闲的首班车到周一地狱列车，5 个区间 50 个关卡，按剩余咖啡 % 评 ★1~★3，Web Audio 低保真 BGM，7 种语言。',
      'zh-TW': '在晨光灑進的車廂裡擠滿乘客的地鐵上，守護好一杯外帶咖啡直到終點站的免費 3D 平衡遊戲。急煞車、急彎、鐵軌哐噹聲和轉乘人潮會讓咖啡液面晃動——拖曳螢幕把杯子朝那個方向傾斜，讓液面恢復水平。從清閒的頭班車到週一地獄列車，5 個區間 50 個關卡，按剩餘咖啡 % 評 ★1~★3，Web Audio 低保真 BGM，7 種語言。',
      es: 'Juego 3D gratis de equilibrio: protege un café para llevar en un metro abarrotado al amanecer. Frenazos, curvas cerradas, traqueteos y multitudes del transbordo agitan la superficie del café; arrastra la pantalla para inclinar el vaso hacia el lado correcto. 50 fases en cinco tramos, de la calma del primer tren al infierno del lunes, valoración de 1 a 3 estrellas según el café restante, música lo-fi con Web Audio y 7 idiomas.',
      th: 'เกมสมดุล 3D ฟรี รักษากาแฟหนึ่งแก้วบนรถไฟแน่นขนัดยามเช้าให้รอดถึงปลายทาง เบรกกระทันหัน โค้งหักศอก กระเทือนราง และฝูงคนต่อรถจะเขย่าผิวกาแฟ แตะแล้วลากหน้าจอเพื่อเอียงแก้วไปทางนั้น 50 ด่านใน 5 ช่วง ตั้งแต่รถเที่ยวแรกสุดสบาย ๆ ถึงรถไฟนรกวันจันทร์ คะแนนดาว 1–3 ตามกาแฟที่เหลือ เพลง BGM โลไฟล์จาก Web Audio และ 7 ภาษา'
    },
    href: 'games/subway-coffee.html',
    tag: { ko: '무료 3D 커피 밸런스', en: 'Free 3D Coffee Balance', ja: '無料3Dコーヒーバランス', 'zh-CN': '免费 3D 咖啡平衡', 'zh-TW': '免費 3D 咖啡平衡', es: 'Equilibrio de café 3D gratis', th: 'เกมสมดุลกาแฟ 3D ฟรี' },
    meta: [
      { ko: '화면 드래그로 컵 기울이기', en: 'Drag to tilt the cup' },
      { ko: '급정거·급커브·환승 인파', en: 'Brakes, curves & crowds' },
      { ko: '5개 구간 50스테이지', en: '50 stages in 5 tiers' },
      { ko: '남은 커피 % 별점', en: 'Star rating by coffee left' }
    ],
    date: '2027-01-02',
    new: true,
    featured: false
  },
  {
    id: 'double-parking',
    cat: 'game',
    emoji: '🚗',
    title: {
      ko: '🚗 빌라촌 이중주차 5cm 탈출 — 이중주차 차를 밀고 빠져나오는 3D 주차 퍼즐',
      en: '🚗 Villa Alley Double-Parking: 5cm Escape — a push-and-drive 3D parking puzzle',
      ja: '🚗 ビラ村の二重駐車 5cm脱出 — 二重駐車の車を押して抜け出す3D駐車パズル',
      'zh-CN': '🚗 别墅村双排停车 5cm 脱出 — 推开双排车驶出的 3D 停车益智游戏',
      'zh-TW': '🚗 別墅村雙排停車 5cm 脫出 — 推開雙排車駛出的 3D 停車益智遊戲',
      es: '🚗 Doble estacionamiento en la villa: escapa por 5 cm — puzle 3D de empujar y conducir',
      th: '🚗 จอดซ้อนคันซอยวิลล่า หนีให้พ้น 5 ซม. — เกมปริศนาจอดรถ 3D ผลักแล้วขับออก'
    },
    desc: {
      ko: '좁은 빌라촌 골목에서 이중주차된 차를 중립(N)으로 밀어 틈을 열고, 앞바퀴 조향·뒷바퀴 기준 회전 물리로 내 차를 몰아 EXIT 출구까지 빠져나오는 무료 3D 주차 퍼즐. 경차·세단·SUV·승합차·용달 트럭이 섞인 5개 구간 50개 스테이지, 실제 OBB 충돌과 긁힘 0회 별 3개, 3/4 쿼터뷰·탑뷰 전환, 화면에서 N 차 탭 선택, 모바일 하단 독 조작, 7개 언어 지원.',
      en: 'A free 3D parking puzzle: push double-parked cars in neutral (N) along the lane to open a gap, then drive your car out to the EXIT using front-wheel steering and rear-axle rotation. 50 stages in five tiers with compacts, sedans, SUVs, vans and delivery trucks, real OBB collision, a zero-scratch three-star rating, 3/4 and top views, tap an N car to select it, mobile dock controls and 7 languages.',
      ja: '狭いビラ村の路地で二重駐車の車をニュートラル（N）のまま押して隙間を作り、前輪操舵・後輪軸まわりの回転で自分の車をEXITまで導く無料3D駐車パズル。軽自動車・セダン・SUV・ワゴン車・軽トラックが混在する5段階50ステージ、本物のOBB衝突とキズ0回の星3つ、3/4・真上視点、画面でN車をタップして選択、モバイル下部ドック操作、7言語対応。',
      'zh-CN': '在狭窄的别墅村小巷里，把双排停车的车辆挂空挡（N）沿车道推开，再以前轮转向、绕后轴旋转的物理驾驶自己的车驶向 EXIT 出口区的免费 3D 停车益智游戏。小型车、轿车、SUV、面包车、小货车混编的 5 个区间 50 个关卡，真实 OBB 碰撞与零刮痕三星，3/4 与俯视图切换，点按画面里的 N 车即可选中，手机底部操控区，7 种语言。',
      'zh-TW': '在狹窄的別墅村巷弄裡，把雙排停車的車輛排空檔（N）沿車道推開，再以前輪轉向、繞後軸旋轉的物理駕駛自己的車駛向 EXIT 出口區的免費 3D 停車益智遊戲。小型車、轎車、SUV、廂型車、小貨車混編的 5 個區間 50 個關卡，真實 OBB 碰撞與零刮痕三星，3/4 與俯視圖切換，點按畫面裡的 N 車即可選中，手機底部操控區，7 種語言。',
      es: 'Puzle 3D de aparcamiento gratis: empuja los coches en doble fila (punto muerto N) a lo largo del carril para abrir hueco y saca tu coche hasta la zona EXIT con dirección delantera y giro sobre el eje trasero. 50 fases en cinco tramos con utilitarios, sedanes, SUV, furgonetas y camiones de reparto, colisiones OBB reales, tres estrellas sin rasguños, vistas 3/4 y cenital, toca un coche N para elegirlo, controles táctiles y 7 idiomas.',
      th: 'เกมปริศนาจอดรถ 3D ฟรี ผลักรถที่จอดซ้อนคันเกียร์ว่าง (N) ออกไปตามเลนเพื่อเปิดช่อง แล้วขับรถของคุณออกไปยังโซน EXIT ด้วยระบบบังคับเลี้ยวล้อหน้าและหมุนรอบเพลาหลัง 50 ด่านใน 5 ช่วง ทั้งรถเล็ก รถเก๋ง SUV และรถกระบะส่งของ ชนจริงด้วย OBB ลุ้นสามดาวแบบไม่มีรอยขีด สลับมุมมอง 3/4 และด้านบน แตะรถ N เพื่อเลือกได้ ปุ่มบังคับด้านล่างบนมือถือ รองรับ 7 ภาษา'
    },
    href: 'games/double-parking.html',
    tag: { ko: '무료 3D 주차 퍼즐', en: 'Free 3D Parking Puzzle', ja: '無料3D駐車パズル', 'zh-CN': '免费 3D 停车益智', 'zh-TW': '免費 3D 停車益智', es: 'Puzle 3D de aparcar gratis', th: 'เกมปริศนาจอดรถ 3D ฟรี' },
    meta: [
      { ko: '밀고 빠져나오기', en: 'Push & escape' },
      { ko: '5개 구간 50스테이지', en: '50 stages in 5 tiers' },
      { ko: '이중주차 연쇄 밀기', en: 'Chain-push an N car' },
      { ko: '3/4·탑뷰 전환', en: '3/4 & top views' }
    ],
    date: '2026-12-30',
    new: true,
    featured: false
  },
  {
    id: 'sofa-elevator',
    cat: 'game',
    emoji: '🛋️',
    title: {
      ko: '🛋️ 이 소파, 엘리베이터 탈 수 있어요? — 밀고·돌리고·기울이는 3D 물리 퍼즐',
      en: '🛋️ Can This Sofa Fit in the Elevator? — push, turn & tilt 3D physics puzzle',
      ja: '🛋️ このソファ、エレベーターに乗る？ — 押して・回して・傾ける3D物理パズル',
      'zh-CN': '🛋️ 这张沙发能进电梯吗？— 推、转、倾斜的 3D 物理益智游戏',
      'zh-TW': '🛋️ 這張沙發能進電梯嗎？— 推、轉、傾斜的 3D 物理益智遊戲',
      es: '🛋️ ¿Este sofá cabe en el ascensor? — puzle físico 3D de empujar, girar e inclinar',
      th: '🛋️ โซฟาตัวนี้ขึ้นลิฟต์ได้ไหม? — เกมปริศนากายภาพ 3D ผลัก หมุน เอียง'
    },
    desc: {
      ko: '소파·협탁·서랍장·원목 책상·책장부터 양문형 냉장고·L자 코너 소파·세탁기·TV 거실장, 퀸·킹 매트리스·전신거울·옷장·대형 액자·철제 선반·업라이트 피아노까지 50가지 가구를 밀고 돌리고 기울여 좁은 엘리베이터 문을 통과시키는 무료 3D 퍼즐. 5개 구간 50개 스테이지 — 복도의 기둥·화분·신발장·택배 더미도 실제 충돌 박스로 피해 가야 하고, 긁힘 0회로 별 3개에 도전! 3/4·탑뷰·엘베 안 시점과 드래그 회전, 모바일 하단 독 조작, 7개 언어를 지원합니다.',
      en: 'A free 3D physics puzzle: push, turn and tilt 50 pieces — sofas, nightstand, drawer chest, desk, bookshelf, fridge, L-corner sofa, corner desk, washer, TV console, queen/king mattress, mirror, wardrobe, framed picture, steel shelf and upright piano — through tight elevator doors. 50 stages in five tiers, real 3D box collision (including pillars, plant pots, shoe cabinets and parcel stacks in the hall), scratch-free three-star runs, 3/4, top and inside-elevator views, drag-to-orbit, mobile dock controls and 7 languages.',
      ja: 'ソファ・サイドテーブル・引き出し・書斎机・本棚から、観音開き冷蔵庫・L字コーナーソファ・洗濯機・TVボード、クイーン/キングマットレス・姿見・ワードローブ・額縁・スチール棚・アップライトピアノまで、50種の家具を押して・回して・傾けて狭いエレベーターの扉を通す無料3Dパズル。5段階・50ステージ、廊下の柱・鉢植え・靴箱・宅配の山も本物の衝突ボックス。キズ0回で星3つに挑戦！3/4・真上・かご内の視点とドラッグ回転、モバイル下部ドック操作、7言語対応。',
      'zh-CN': '把沙发、床头柜、抽屉柜、书桌、书架、对开门冰箱、L 型转角沙发、转角书桌、洗衣机、电视柜、Queen/King 床垫、全身镜、衣柜、大画框、钢制置物架、立式钢琴等 50 件家具推一推、转一转、倾一倾，穿过狭窄电梯门的免费 3D 物理益智游戏。5 个区间 50 个关卡，走廊里的柱子、盆栽、鞋柜、快递堆也是真实碰撞盒；零刮痕挑战三星！支持 3/4、俯视、轿厢内视角与拖动旋转，手机底部操控区，7 种语言。',
      'zh-TW': '把沙發、床頭櫃、抽屜櫃、書桌、書架、對開門冰箱、L 型轉角沙發、轉角書桌、洗衣機、電視櫃、Queen/King 床墊、全身鏡、衣櫃、大畫框、鋼製置物架、直立式鋼琴等 50 件家具推一推、轉一轉、傾一傾，穿過狹窄電梯門的免費 3D 物理益智遊戲。5 個區間 50 個關卡，走廊裡的柱子、盆栽、鞋櫃、快遞堆也是真實碰撞盒；零刮痕挑戰三星！支援 3/4、俯視、轎廂內視角與拖動旋轉，手機底部操控區，7 種語言。',
      es: 'Puzle físico 3D gratis: empuja, gira e inclina 50 piezas — sofás, mesilla, cómoda, escritorio, estantería, nevera, sofá en L, mesa esquinera, lavadora, mueble de TV, colchón queen/king, espejo, armario, cuadro, estante metálico y piano vertical — para cruzar puertas de ascensor estrechas. 50 fases en cinco tramos, colisiones 3D reales (también con pilares, macetas, zapateros y paquetes del pasillo), retos sin rasguños de tres estrellas, vistas 3/4, cenital y desde el ascensor, cámara arrastrable, controles táctiles y 7 idiomas.',
      th: 'เกมปริศนากายภาพ 3D ฟรี ผลัก หมุน และเอียงเฟอร์นิเจอร์ 50 ชิ้น ตั้งแต่โซฟา โต๊ะข้าง ตู้ลิ้นชัก โต๊ะเขียนหนังสือ ชั้นหนังสือ ตู้เย็น โซฟามุมตัวแอล โต๊ะมุม เครื่องซักผ้า ชั้นวางทีวี ที่นอนควีน/คิง กระจก ตู้เสื้อผ้า กรอบรูป ชั้นเหล็ก เปียโนตั้งพื้น ให้ผ่านประตูลิฟต์แคบ ๆ 50 ด่านใน 5 ช่วง ระบบชนกล่อง 3D จริง รวมถึงเสา กระถาง ตู้รองเท้า และกองพัสดุในทางเดิน ลุ้นสามดาวแบบไม่มีรอยขีด มุมมอง 3/4 ด้านบน และในลิฟต์ ลากหมุนกล้อง ปุ่มบังคับด้านล่างบนมือถือ รองรับ 7 ภาษา'
    },
    href: 'games/sofa-elevator.html',
    tag: { ko: '무료 3D 퍼즐', en: 'Free 3D Physics Puzzle', ja: '無料3Dパズル', 'zh-CN': '免费 3D 益智游戏', 'zh-TW': '免費 3D 益智遊戲', es: 'Puzle físico 3D gratis', th: 'เกมปริศนา 3D ฟรี' },
    meta: [
      { ko: '밀고·돌리고·기울이기', en: 'Push · turn · tilt' },
      { ko: '5개 구간 50스테이지', en: '50 stages in 5 tiers' },
      { ko: '복도 장애물 · 기울이기', en: 'Hall obstacles · tilt' },
      { ko: '3/4·탑뷰·엘베 안 시점', en: '3/4, top & cab views' }
    ],
    date: '2026-12-29',
    new: true
  },
  {
    id: 'saju-2027',
    cat: 'saju',
    emoji: '🔮',
    title: {
      ko: '2027 정미년 정통 사주 · 궁합 · 신년운세 — 만세력 엔진 사주팔자 무료 계산',
      en: '2027 Jeongmi Saju · Compatibility · Year Ahead — free manseoryeok chart engine',
      ja: '2027 丁未年 本格四柱推命・相性・新年運勢 — 萬歳暦エンジンで四柱八字を無料計算',
      'zh-CN': '2027 丁未年 正统四柱八字 · 合婚 · 新年运势 — 万年历引擎免费排盘',
      'zh-TW': '2027 丁未年 正統四柱八字 · 合婚 · 新年運勢 — 萬年曆引擎免費排盤',
      es: 'Saju 2027 año Jeongmi · Compatibilidad · Pronóstico — carta de cuatro pilares gratis',
      th: 'ซาจูปี 2027 ปีจอไฟ · ความเข้ากัน · ดวงปีใหม่ — คำนวณสี่เสาเงินดวงฟรีด้วยเอนจินบันทึกพันปี'
    },
    desc: {
      ko: '2027 도사 멍쿵이와 함께 KASI 정본 만세력 오픈소스 엔진(manseryeok·ssaju)으로 사주팔자 8글자·십신·12운성·신살·대운을 보고, 자평진전·적천수·궁통보감 규칙으로 2027 정미년 총운·금전운·직장·사업운·연애·결혼운·건강운과 12개월 흐름 차트를 봅니다. 두 사람 궁합(일간·배우자궁·띠·오행 보완도·2027 시너지)과 9:16 공유 카드 PNG까지. 양력/음력·윤달, 시간 모름, 진태양시 보정, 야자시/조자시 지원. 모든 계산은 브라우저 안에서만, 무료.',
      en: 'With Mungkoong the 2027 sage, cast your eight-character chart using KASI-authoritative open-source engines (manseryeok · ssaju): ten gods, 12 stages, spirits and luck pillars. Then read a 2027 Jeongmi year forecast — overall, money, career, love, health and a 12-month flow chart — plus a two-person compatibility reading (day masters, spouse palaces, zodiac, element complement, 2027 synergy) and a 9:16 share-card PNG. Solar/lunar with leap months, unknown birth time, true solar time and zi-hour options. 100% in-browser, free.',
      ja: '2027年の道士Mungkoongと一緒に、KASI公式の萬歳暦オープンソースエンジン（manseryeok・ssaju）で四柱八字の8文字・十神・十二運星・神煞・大運を出し、子平真詮・滴天髄・窮通宝鑑のルールで2027丁未年の総運・金運・仕事・事業運・恋愛・結婚運・健康運と12か月の流れチャートを読みます。二人の相性（日干・配偶者宮・十二支・五行の補完度・2027年の相性）と9:16共有カードPNGまで。新暦／旧暦・閏月、出生時刻不明、真太陽時補正、夜子時／早子時に対応。すべての計算はブラウザ内だけで、無料。',
      'zh-CN': '与2027年的道士Mungkoong一起，用KASI正本万年历开源引擎（manseryeok·ssaju）排出四柱八字八个字，查看十神、十二长生、神煞与大运，再按《子平真诠》《滴天髓》《穷通宝鉴》的规则解读2027丁未年总运、财运、事业、恋爱、婚姻、健康及12个月走势图。还包含两人合婚（日主、夫妻宫、生肖、五行互补度、2027协同）与9:16分享卡片PNG。支持公历/农历及闰月、时辰不详、真太阳时校正、夜子时/早子时。所有计算只在浏览器内完成，免费。',
      'zh-TW': '與2027年的道士Mungkoong一起，用KASI正本萬年曆開源引擎（manseryeok·ssaju）排出四柱八字八個字，查看十神、十二長生、神煞與大運，再依《子平真詮》《滴天髓》《窮通寶鑑》的規則解讀2027丁未年總運、財運、事業、戀愛、婚姻、健康及12個月走勢圖。還包含兩人合婚（日主、夫妻宮、生肖、五行互補度、2027協同）與9:16分享卡片PNG。支援國曆/農曆及閏月、時辰不詳、真太陽時校正、夜子時/早子時。所有計算只在瀏覽器內完成，免費。',
      es: 'Con Mungkoong, el sabio de 2027, levanta tu carta de ocho caracteres con los motores de código abierto de referencia del KASI (manseryeok · ssaju): diez dioses, doce etapas, estrellas y pilares de suerte. Después lee tu pronóstico 2027 Jeongmi — general, dinero, trabajo, amor, salud y un gráfico de flujo de 12 meses — además de la compatibilidad entre dos personas (maestros del día, palacios del cónyuge, zodiaco, complemento de los cinco elementos, sinergia 2027) y una tarjeta PNG 9:16 para compartir. Calendario solar/lunar con meses bisiestos, hora desconocida, hora solar verdadera y opciones de hora zi. 100 % en el navegador, gratis.',
      th: 'ไปกับปราชญ์ปี 2027 อย่าง Mungkoong เปิดดวงสี่เสาแปดอักษรด้วยเอนจินปฏิทินพันปีมาตรฐาน KASI แบบโอเพนซอร์ส (manseryeok · ssaju) ดูสิบเทพ จุดสิบสองขั้น ดาวพิเศษ และวัฏจักรดวงชะตา แล้วอ่านคำทำนายปี 2027 จีโหว่ย ทั้งภาพรวม การเงิน งาน ธุรกิจ ความรัก การแต่งงาน สุขภาพ และกราฟแนวโน้ม 12 เดือน พร้อมความเข้ากันของสองคน (ธาตุวันเกิด วังคู่สมรส นักษัตร ความสมดุลห้าธาตุ และซิงเนอร์ยีปี 2027) และการ์ดแชร์ PNG 9:16 รองรับสุริยคติ/จันทรคติ ปฏิทินอธิกมาส ไม่ทราบเวลาเกิด ปรับเวลาสุริยะจริง และชั่วโมงจื่อแบบกลางคืน/เช้า คำนวณในเบราว์เซอร์ทั้งหมด ฟรี'
    },
    href: 'tools/saju-2027.html',
    tag: { ko: '사주·운세', en: 'Saju & Fortune', ja: '四柱・運勢', 'zh-CN': '四柱·运势', 'zh-TW': '四柱·運勢', es: 'Saju y fortuna', th: 'ซาจู·ดวงชะตา' },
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
      en: 'Mungkoong 3D Open World — fly through city, ocean, volcano, lake and space in real time',
      ja: 'Mungkoong 3Dオープンワールド — 都市・海・火山・湖・宇宙を飛び回るリアルタイム3D体験',
      'zh-CN': 'Mungkoong 3D 开放世界 — 在城市、海洋、火山、湖泊与宇宙间飞行的实时 3D 体验',
      'zh-TW': 'Mungkoong 3D 開放世界 — 在城市、海洋、火山、湖泊與宇宙間飛行的即時 3D 體驗',
      es: 'Mungkoong Mundo Abierto 3D — sobrevuela ciudad, océano, volcán, lago y espacio en tiempo real',
      th: 'Mungkoong โลกเปิด 3D — บินสำรวจเมือง ทะเล ภูเขาไฟ ทะเลสาบ และอวกาศแบบเรียลไทม์'
    },
    desc: {
      ko: '민트색 머리깃의 멍쿵이와 함께 네온 야경 도시, 등대 섬이 있는 바다, 불을 뿜는 활화산, 고요한 호수와 초원, 구름층 너머 우주까지 이어지는 하나의 3D 월드를 날아다닙니다. 화면을 탭하면 그곳으로 날아가고 드래그로 시점을 돌리며, 슬라이더로 고도 3~500m와 속도 0.2×~6.0×를 바꿉니다. 야경·노을·새벽안개 3종 시간대, 여행자 모드·먹이·부스트, 미니맵, PNG 스냅샷과 MP4·WebM 녹화까지. 설치·회원가입·결제 없이 무료.',
      en: 'Fly with Mungkoong, a mint-winged friend, through one continuous 3D world: a neon night city, a sea with a lighthouse island, an erupting volcano, a calm lake and meadow, then through the clouds into space. Tap the view to fly there, drag to orbit, and use the sliders to set altitude (3–500 m) and speed (0.2×–6.0×). Three times of day (night, sunset, dawn mist), traveler mode, treats, boost, a minimap, PNG snapshots and MP4/WebM recording — free with no install, sign-up or payment.',
      ja: 'ミント色の羽冠をもつMungkoongと一緒に、ネオンの夜景都市、灯台の島がある海、火を噴く活火山、静かな湖と草原、雲の層の向こうの宇宙までつながるひとつの3Dワールドを飛び回ります。画面をタップするとそこへ飛び、ドラッグで視点を回し、スライダーで高度3〜500mと速度0.2×〜6.0×を変えられます。夜景・夕焼け・夜明けの霧の3つの時間帯、旅人モード・エサ・ブースト、ミニマップ、PNGスナップショットとMP4・WebM録画まで。インストール・会員登録・決済なしで無料。',
      'zh-CN': '与头顶薄荷色羽冠的Mungkoong一起，飞越一个连贯的3D世界：霓虹夜景城市、有灯塔小岛的大海、喷发的活火山、宁静的湖泊与草原，直到云层之上的宇宙。点击画面就会飞向那里，拖动可旋转视角，用滑块调节3～500m高度和0.2×～6.0×速度。三种时段（夜景·晚霞·晨雾）、旅行者模式·喂食·加速、小地图、PNG截图和MP4·WebM录屏。无需安装、注册、付费，完全免费。',
      'zh-TW': '與頭頂薄荷色羽冠的Mungkoong一起，飛越一個連貫的3D世界：霓虹夜景城市、有燈塔小島的大海、噴發的活火山、寧靜的湖泊與草原，直到雲層之上的宇宙。點擊畫面就會飛向那裡，拖曳可旋轉視角，用滑桿調節3～500m高度和0.2×～6.0×速度。三種時段（夜景·晚霞·晨霧）、旅行者模式·餵食·加速、小地圖、PNG截圖和MP4·WebM錄影。無需安裝、註冊、付費，完全免費。',
      es: 'Vuela junto a Mungkoong, de cresta color menta, por un único mundo 3D: una ciudad nocturna de neón, un mar con una isla de faro, un volcán activo, un lago tranquilo con pradera y, más allá de las nubes, el espacio. Toca la vista para volar hasta allí, arrastra para orbitar y usa los deslizadores para ajustar la altitud (3–500 m) y la velocidad (0,2×–6,0×). Tres momentos del día (noche, atardecer, niebla del amanecer), modo viajero, golosinas, impulso, minimapa, capturas PNG y grabación MP4/WebM. Gratis, sin instalar, registrarse ni pagar.',
      th: 'บินไปกับ Mungkoong เจ้าหงอนสีมิ้นต์ในโลก 3D ผืนเดียวต่อเนื่อง: เมืองกลางคืนนีออน ทะเลที่มีเกาะประภาคาร ภูเขาไฟที่ยังปะทุ ทะเลสาบและทุ่งหญ้าอันสงบ ไปจนถึงอวกาศเหนือชั้นเมฆ แตะหน้าจอเพื่อบินไปตรงนั้น ลากเพื่อหมุนมุมมอง และเลื่อนสไลเดอร์ปรับความสูง 3–500 ม. กับความเร็ว 0.2×–6.0× มีสามช่วงเวลา (กลางคืน·ตะวันตกดิน·หมอกเช้าตรู่) โหมดนักเดินทาง ขนม ปุ่มบูสต์ มินิแมป บันทึกภาพ PNG และอัดวิดีโอ MP4/WebM ฟรี ไม่ต้องติดตั้ง สมัคร หรือจ่ายเงิน'
    },
    href: 'tools/mungkoong-3d-world.html',
    tag: { ko: '3D 도구', en: '3D Tool', ja: '3Dツール', 'zh-CN': '3D工具', 'zh-TW': '3D工具', es: 'Herramienta 3D', th: 'เครื่องมือ 3D' },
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
      en: 'Building 60 fps 3D games and studios for mobile browsers — a Three.js optimisation guide',
      ja: 'モバイルWebで60fpsの3Dゲーム・スタジオを作る — Three.js実践最適化ガイド',
      'zh-CN': '在移动端网页做出 60fps 的 3D 游戏与工作室 — Three.js 实战优化指南',
      'zh-TW': '在行動裝置網頁做出 60fps 的 3D 遊戲與工作室 — Three.js 實戰最佳化指南',
      es: 'Juegos y estudios 3D a 60 fps en navegadores móviles — guía práctica de optimización con Three.js',
      th: 'สร้างเกมและสตูดิโอ 3D ที่ 60fps บนเว็บมือถือ — คู่มือปรับแต่ง Three.js ภาคปฏิบัติ'
    },
    desc: {
      ko: 'DPR 상한, MSAA 대신 FXAA, 1/4 해상도 커스텀 블룸, InstancedMesh, 적응형 해상도, 터치 조작 설계까지 — 직접 만든 3D 게임과 캐릭터 스튜디오의 실제 코드 수치로 정리한 모바일 Three.js 최적화 가이드.',
      en: 'From DPR caps and FXAA instead of MSAA to quarter-resolution bloom, InstancedMesh, adaptive resolution and touch controls — mobile Three.js optimisation with the actual numbers from our 3D game and studios.',
      ja: 'DPRの上限、MSAAの代わりにFXAA、1/4解像度のカスタムブルーム、InstancedMesh、適応解像度、タッチ操作の設計まで — 自分で作った3Dゲームとキャラクタースタジオの実際のコード数値でまとめた、モバイル向けThree.js最適化ガイド。',
      'zh-CN': '从 DPR 上限、用 FXAA 代替 MSAA、1/4 分辨率自定义泛光、InstancedMesh、自适应分辨率到触控操作设计 — 用亲手制作的 3D 游戏和角色工作室的真实代码数值整理的移动端 Three.js 优化指南。',
      'zh-TW': '從 DPR 上限、用 FXAA 代替 MSAA、1/4 解析度自訂泛光、InstancedMesh、自適應解析度到觸控操作設計 — 用親手製作的 3D 遊戲與角色工作室真實程式數值整理的行動裝置 Three.js 最佳化指南。',
      es: 'Del límite de DPR y FXAA en lugar de MSAA al bloom a cuarta resolución, InstancedMesh, resolución adaptativa y controles táctiles — optimización de Three.js para móvil con las cifras reales de nuestro juego 3D y nuestros estudios.',
      th: 'ตั้งแต่การจำกัด DPR ใช้ FXAA แทน MSAA บลูมความละเอียด 1/4 แบบกำหนดเอง InstancedMesh ความละเอียดแบบปรับอัตโนมัติ ไปจนถึงการออกแบบการควบคุมด้วยนิ้ว — คู่มือปรับแต่ง Three.js บนมือถือที่รวบรวมจากตัวเลขโค้ดจริงของเกม 3D และสตูดิโอตัวละครที่สร้างเอง'
    },
    href: 'articles/web-3d-mobile-optimization.html',
    tag: { ko: '가이드', en: 'Guide', ja: 'ガイド', 'zh-CN': '指南', 'zh-TW': '指南', es: 'Guía', th: 'คู่มือ' },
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
      en: 'Running a one-person web portal and digital IP curation in the AI era',
      ja: 'AI創作時代、ひとり運営のWebポータルとデジタルIPキュレーション戦略',
      'zh-CN': 'AI 创作时代，一人运营的网页门户与数字 IP 策展策略',
      'zh-TW': 'AI 創作時代，一人營運的網頁入口與數位 IP 策展策略',
      es: 'Un portal web gestionado por una sola persona y curaduría de IP digital en la era de la IA',
      th: 'การดูแลพอร์ทัลเว็บคนเดียวและกลยุทธ์คัดสรร IP ดิจิทัลในยุคสร้างสรรค์ด้วย AI'
    },
    desc: {
      ko: '단발성 AI 생성물과 오래 남는 브랜드·아카이브의 차이, 큐레이션 4원칙, 8개 카테고리 설계, KR/EN 단일 URL 구조, 도구·연재 소설·심리테스트를 결합한 운영 노하우를 쿵쿵 놀이터의 실제 숫자로 정리했습니다.',
      en: 'One-off AI outputs versus a durable brand and archive: four curation rules, an eight-category map, a single URL for KR/EN, and how games, serial novels and tests interlock — with real numbers from KoongKoong Playground.',
      ja: '一発限りのAI生成物と長く残るブランド・アーカイブの違い、キュレーションの4原則、8カテゴリー設計、KR/ENの単一URL構造、ツール・連載小説・心理テストを組み合わせた運営ノウハウを、クンクン遊び場の実際の数字でまとめました。',
      'zh-CN': '一次性的 AI 生成物与长寿品牌·档案的区别、策展四原则、八大分类设计、KR/EN 单一 URL 结构，以及把工具、连载小说和心理测试结合起来的运营心得，都用咚咚游乐场的真实数字整理出来。',
      'zh-TW': '一次性的 AI 生成物與長壽品牌·檔案庫的差別、策展四原則、八大分類設計、KR/EN 單一 URL 結構，以及把工具、連載小說與心理測驗結合起來的營運心得，都用咚咚遊樂場的真實數字整理出來。',
      es: 'Una salida puntual de IA frente a una marca y un archivo que perduran: cuatro reglas de curaduría, un mapa de ocho categorías, una sola URL para KR/EN y cómo se engranan juegos, novelas por entregas y tests, con cifras reales de KoongKoong Playground.',
      th: 'ความต่างระหว่างผลงาน AI ครั้งเดียวกับแบรนด์และคลังที่อยู่ยาวนาน หลักการคัดสรร 4 ข้อ แผนผัง 8 หมวด การใช้ URL เดียวสำหรับ KR/EN และประสบการณ์ดูแลเว็บที่ผสานเครื่องมือ นิยายรายตอน และแบบทดสอบ เข้าด้วยกัน ด้วยตัวเลขจริงของ KoongKoong Playground'
    },
    href: 'articles/ai-content-curation-guide.html',
    tag: { ko: '에세이', en: 'Essay', ja: 'エッセイ', 'zh-CN': '随笔', 'zh-TW': '隨筆', es: 'Ensayo', th: 'เรียงความ' },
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
      en: 'Hyper Sky Rush 3D — a first-person hyper-flight arcade from Mach 2 to 8+',
      ja: 'ハイパー・スカイ・ラッシュ 3D — マッハ2→8+ ネオン都市を駆ける一人称フライトアーケード',
      'zh-CN': 'Hyper Sky Rush 3D — 从马赫 2 加速到 8+ 的霓虹都市第一人称飞行街机',
      'zh-TW': 'Hyper Sky Rush 3D — 從馬赫 2 加速到 8+ 的霓虹都市第一人稱飛行街機',
      es: 'Hyper Sky Rush 3D — arcade de vuelo en primera persona por una ciudad de neón, de Mach 2 a 8+',
      th: 'Hyper Sky Rush 3D — เกมอาร์เคดบินมุมมองบุคคลที่หนึ่งในเมืองนีออน จากมัค 2 ถึง 8+'
    },
    desc: {
      ko: '마하 2.0에서 마하 8.8까지 점점 빨라지는 3D 네온 도심을 1인칭으로 가르는 비행 아케이드. 드래그로 비행 통로 안을 상하좌우 조향해 장애물을 실제로 피하고, 탭으로 리펄서 빔을 쏘아 요격 드론과 대형 아크 리액터를 부숩니다. 레이저 링 게이트·회전 레이저 블레이드·요격 드론 편대·아크 리액터·좁아지는 빌딩 협곡이 600m마다 오르는 웨이브에 맞춰 합류하고, 장애물 간격은 1.34초에서 0.62초까지 좁아집니다. 에너지 코어와 황금 게이트, 아슬아슬하게 스치는 니어미스로 점수·콤보 배수(×2~×5)·HYPER 게이지를 채우고, 100%에서 무적의 하이퍼 오버드라이브가 자동 발동해 앞의 모든 장애물을 박살냅니다. 실드 3칸, 코어 12개마다 회복, 최고 기록 저장, 설치·로그인 없이 무료.',
      en: 'A first-person flight arcade that screams through a 3D neon city from Mach 2.0 up to Mach 8.8. Drag to steer up, down, left and right inside the flight corridor and actually dodge obstacles; tap to fire repulsor beams that blast interceptor drones and big arc reactors. Laser ring gates, rotating laser blades, interceptor drone squads, arc reactors and narrowing building canyons join in as a new wave arrives every 600 m, closing the gap between obstacles from 1.34 s to 0.62 s. Energy cores, gold gates, kills and risky near misses build score, a combo multiplier (×2–×5) and the HYPER gauge; at 100% the invincible Hyper Overdrive fires automatically and smashes everything ahead. Three shields, one repaired every 12 cores, best score saved, free with no install or sign-in.',
      ja: 'マッハ2.0からマッハ8.8までどんどん速くなる3Dネオン都市を一人称で切り裂いていくフライトアーケード。ドラッグで飛行コリドーの中を上下左右に操作して障害物を実際に避け、タップでリパルサービームを放ち迎撃ドローンや大型アークリアクターを撃ち砕きます。レーザーリングゲート・回転レーザーブレード・迎撃ドローン編隊・アークリアクター・狭まるビル峡谷が600mごとに上がるウェーブに合わせて加わり、障害物の間隔は1.34秒から0.62秒まで詰まります。エナジーコアとゴールドゲート、ぎりぎりをかすめるニアミスでスコア・コンボ倍率（×2〜×5）・HYPERゲージを溜め、100%で無敵のハイパーオーバードライブが自動発動して前方の障害物をすべて粉砕します。シールド3枚、コア12個ごとに1枚回復、ベストスコア保存、インストール・ログインなしで無料。',
      'zh-CN': '从马赫 2.0 一路加速到马赫 8.8，第一人称切开 3D 霓虹都市的飞行街机。拖动在飞行通道内上下左右转向，真实躲避障碍；轻点发射斥力光束，击碎拦截无人机和大型电弧反应堆。激光环门、旋转激光刃、拦截无人机编队、电弧反应堆与越收越窄的楼宇峡谷随每 600m 一波的难度加入，障碍间隔从 1.34 秒收紧到 0.62 秒。能量核心、黄金门、击杀和险险擦过的擦身而过都会累积分数、连击倍率（×2～×5）和 HYPER 槽；满 100% 会自动触发无敌的 Hyper Overdrive，把前方障碍全部粉碎。三格护盾，每收集 12 个核心修复一格，保存最高纪录，无需安装或登录，免费。',
      'zh-TW': '從馬赫 2.0 一路加速到馬赫 8.8，第一人稱切開 3D 霓虹都市的飛行街機。拖曳在飛行通道內上下左右轉向，真實閃避障礙；輕點發射斥力光束，擊碎攔截無人機和大型電弧反應爐。雷射環門、旋轉雷射刃、攔截無人機編隊、電弧反應爐與越收越窄的樓宇峽谷隨每 600m 一波的難度加入，障礙間隔從 1.34 秒收緊到 0.62 秒。能量核心、黃金門、擊殺與險險擦過的擦身而過都會累積分數、連擊倍率（×2～×5）和 HYPER 槽；滿 100% 會自動觸發無敵的 Hyper Overdrive，把前方障礙全部粉碎。三格護盾，每收集 12 個核心修復一格，保存最高紀錄，無需安裝或登入，免費。',
      es: 'Un arcade de vuelo en primera persona que atraviesa una ciudad de neón 3D desde Mach 2,0 hasta Mach 8,8. Arrastra para virar arriba, abajo, izquierda y derecha dentro del corredor y esquivar de verdad los obstáculos; toca para disparar haces repulsores que revientan drones interceptores y grandes reactores de arco. Puertas de anillo láser, cuchillas láser giratorias, escuadrones de drones, reactores de arco y cañones de edificios que se estrechan se suman con cada oleada cada 600 m, y el hueco entre obstáculos baja de 1,34 s a 0,62 s. Núcleos de energía, puertas doradas, derribos y roces arriesgados llenan la puntuación, el multiplicador de combo (×2–×5) y la barra HYPER; al 100 % la Hyper Overdrive invencible se activa sola y arrasa lo que tengas delante. Tres escudos, uno recuperado cada 12 núcleos, mejor marca guardada, gratis y sin instalar ni iniciar sesión.',
      th: 'เกมอาร์เคดบินมุมมองบุคคลที่หนึ่งที่ทะยานผ่านเมืองนีออน 3D จากมัค 2.0 ขึ้นไปถึงมัค 8.8 ลากเพื่อบังคับขึ้น ลง ซ้าย ขวาในอุโมงค์บินและหลบสิ่งกีดขวางได้จริง แตะเพื่อยิงลำแสงรีพัลเซอร์ทำลายโดรนสกัดกั้นและแกนอาร์คขนาดใหญ่ ประตูวงแหวนเลเซอร์ ใบเลเซอร์หมุน ฝูงโดรนสกัดกั้น แกนอาร์ค และช่องตึกที่แคบลงจะทยอยเข้ามาตามคลื่นทุก 600 ม. โดยช่องว่างระหว่างสิ่งกีดขวางแคบลงจาก 1.34 วินาทีถึง 0.62 วินาที แกนพลังงาน ประตูทอง การยิง และการเฉียดกันอย่างหวุดหวิดจะสะสมคะแนน ตัวคูณคอมโบ (×2–×5) และเกจ HYPER เมื่อเต็ม 100% จะเปิด Hyper Overdrive แบบไร้พ่ายอัตโนมัติและทำลายทุกอย่างข้างหน้าอย่างราบคาบ โล่ 3 ช่อง ฟื้นหนึ่งช่องทุก 12 แกน บันทึกสถิติสูงสุด ฟรี ไม่ต้องติดตั้งหรือล็อกอิน'
    },
    href: 'games/hyper-sky-rush.html',
    tag: { ko: '무료 3D 비행 아케이드', en: 'Free 3D Flight Arcade', ja: '無料3Dフライトアーケード', 'zh-CN': '免费 3D 飞行街机', 'zh-TW': '免費 3D 飛行街機', es: 'Arcade de vuelo 3D gratis', th: 'เกมบิน 3D ฟรี' },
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
      en: '2027 Brain Manual · Dopamine Playbook — a 16-question dopamine type test',
      ja: '2027 わたしの脳の取扱説明書・ドーパミン攻略本 — 16問のドーパミン型心理テスト',
      'zh-CN': '2027 我的大脑使用说明书 · 多巴胺攻略集 — 16 题多巴胺类型心理测试',
      'zh-TW': '2027 我的大腦使用說明書 · 多巴胺攻略集 — 16 題多巴胺類型心理測驗',
      es: 'Manual de tu cerebro 2027 · Guía de la dopamina — test de 16 preguntas sobre tu tipo de dopamina',
      th: 'คู่มือใช้งานสมองปี 2027 · กลยุทธ์โดปามีน — แบบทดสอบจิตวิทยาแบบโดปามีน 16 ข้อ'
    },
    desc: {
      ko: '새벽 2시 급발진 아이디어, 쇼츠 무한 스크롤, 안 읽씹 카톡, 야근 후 보상 소비… 열여섯 가지 일상 장면에 4지선다로 답하면 새벽 2시 발명왕·한 우물 밤샘러·쇼츠 늪 잠수러·마감 3시간 각성러·야근 보상 소비러·플레이리스트 연금술사까지 12가지 도파민 유형 중 내 뇌 유형이 나옵니다. 5축 도파민 스탯 레이더(즉흥 점화력·몰입 지속력·신박함 갈증·완주 집착도·방전 속도), 내 뇌의 도파민 스위치, 번아웃 경고등·자폭 패턴, 2027년 히든 치트키, 찰떡 짝꿍·천적 유형까지. 결과 카드 PNG 저장, 약 3분, 로그인 없이 무료.',
      en: 'The 2 a.m. lightning idea, the shorts spiral, the reply you never sent, the after-overtime splurge — sixteen everyday scenes with four options each point to one of twelve dopamine types, from the 2 A.M. Inventor and the Rabbit-Hole Diver to the Deadline Alchemist and the Playlist Alchemist, with a five-axis dopamine radar, your brain’s dopamine switch, burnout warning lights, hidden cheat keys for 2027 and best and worst matches. Save the result card as a PNG. About three minutes, free, no sign-up.',
      ja: '深夜2時の急発進アイデア、ショート動画の無限スクロール、既読スルーしたトーク、残業後のご褒美買い…16の日常シーンに4択で答えると、深夜2時の発明王・一途な徹夜職人・ショート動画の沼に潜る人・締切3時間で覚醒する人・残業後のご褒美買い人間・プレイリストの錬金術師まで、12タイプのドーパミン型からあなたの脳タイプが出ます。5軸ドーパミン・レーダー（即興点火力・没頭持続力・新しさへの渇き・完走執着度・放電速度）、あなたの脳のドーパミンスイッチ、バーンアウト警告灯・自爆パターン、2027年の隠しチートキー、相性ぴったりの相棒・天敵タイプまで。結果カードをPNG保存、約3分、ログインなしで無料。',
      'zh-CN': '凌晨两点突发的点子、无限下滑的短视频、已读不回的聊天、加班后的报复性消费……用四选一回答十六个日常场景，就能从凌晨两点的发明王、一条道走到黑的通宵党、短视频泥潭潜水员、截止前三小时觉醒者、加班后补偿消费族到歌单炼金术师等 12 种多巴胺类型里测出你的大脑类型。还有五轴多巴胺雷达（即兴点火力·沉浸持久力·新鲜感渴求·完成执着度·放电速度）、你的大脑多巴胺开关、倦怠警示灯与自爆模式、2027 隐藏秘籍、最佳拍档与天敌类型。可保存结果卡片 PNG，约 3 分钟，无需登录，免费。',
      'zh-TW': '凌晨兩點突發的點子、無限下滑的短影音、已讀不回的聊天、加班後的報復性消費……用四選一回答十六個日常場景，就能從凌晨兩點的發明王、一條道走到黑的通宵黨、短影音泥沼潛水員、截止前三小時覺醒者、加班後補償消費族到歌單鍊金術師等 12 種多巴胺類型裡測出你的大腦類型。還有五軸多巴胺雷達（即興點火力·沉浸持久力·新鮮感渴求·完成執著度·放電速度）、你的大腦多巴胺開關、倦怠警示燈與自爆模式、2027 隱藏秘笈、最佳拍檔與天敵類型。可儲存結果卡片 PNG，約 3 分鐘，無需登入，免費。',
      es: 'La idea que estalla a las 2 de la mañana, el scroll infinito de shorts, el mensaje que nunca respondiste, la compra de premio tras las horas extra… dieciséis escenas cotidianas con cuatro opciones cada una te llevan a uno de doce tipos de dopamina, del Inventor de las 2 A.M. al Alquimista de Playlists, pasando por el Buceador del Pantano de Shorts o el que Despierta Tres Horas Antes del Plazo. Con radar de cinco ejes (chispa impulsiva, foco sostenido, sed de novedad, tesón por terminar, velocidad de descarga), el interruptor de dopamina de tu cerebro, señales de burnout, claves ocultas para 2027 y tu pareja y némesis ideales. Guarda la tarjeta del resultado en PNG. Unos tres minutos, gratis y sin registro.',
      th: 'ไอเดียผุดตีสอง ไถวิดีโอสั้นไม่หยุด แชทที่อ่านแล้วไม่ตอบ การช้อปแก้เหนื่อยหลังโอที… ตอบคำถาม 16 ฉากชีวิตแบบ 4 ตัวเลือก แล้วจะรู้ว่าสมองคุณเป็นโดปามีนประเภทไหนจาก 12 แบบ ตั้งแต่กษัตริย์นักประดิษฐ์ตีสอง คนนอนดึกทำเรื่องเดียว นักดำน้ำบึงวิดีโอสั้น คนตื่นตัวสามชั่วโมงก่อนเดดไลน์ นักช้อปแก้เหนื่อยหลังโอที ไปจนถึงนักเล่นแร่แปรธาตุเพลย์ลิสต์ พร้อมเรดาร์โดปามีน 5 แกน (จุดติดทันที จดจ่อต่อเนื่อง กระหายความแปลกใหม่ ยึดติดการทำสำเร็จ อัตราปลดพลัง) สวิตช์โดปามีนของสมองคุณ ไฟเตือนเบิร์นเอาต์ แพตเทิร์นระเบิดตัวเอง ชีตโกงลับปี 2027 และคู่หูกับคู่ปรับตัวจริง บันทึกการ์ดผลลัพธ์เป็น PNG ใช้เวลา 3 นาที ฟรี ไม่ต้องล็อกอิน'
    },
    href: 'tests/dopamine-2027-test.html',
    tag: { ko: '무료 심리테스트', en: 'Free Personality Test', ja: '無料心理テスト', 'zh-CN': '免费心理测试', 'zh-TW': '免費心理測驗', es: 'Test de personalidad gratis', th: 'แบบทดสอบจิตวิทยาฟรี' },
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
      en: 'AI-era survival weapon test — find your real weapon in 15 questions',
      ja: 'AI時代の生存武器テスト — 15問で見つける、わたしの本当の武器',
      'zh-CN': 'AI 时代生存武器测试 — 15 题找到你真正的武器',
      'zh-TW': 'AI 時代生存武器測試 — 15 題找到你真正的武器',
      es: 'Test de tu arma de supervivencia en la era de la IA — 15 preguntas para encontrar tu verdadera arma',
      th: 'แบบทดสอบอาวุธเอาตัวรอดในยุค AI — 15 ข้อค้นหาอาวุธตัวจริงของคุณ'
    },
    desc: {
      ko: 'AI가 글도 그림도 코딩도 다 해 주는 시대, 결국 사람들이 나를 찾는 진짜 이유와 무기는? 챗GPT 답변을 그대로 붙인 팀원, 프롬프트를 열 번 고치는 순간, AI 결과물에서 묘하게 거슬리는 1% 잡아내기까지 15가지 상황에 답하면 맥락 조율형 총괄 디렉터·감정선 포착형 큐레이터·1% 디테일 감별사·프롬프트 연금술사·사람 냄새 장인 등 12가지 생존 무기 유형 중 하나와 5축 AI 생존 스탯 레이더, 내 진짜 생존 무기, AI한테 넘길 일 vs 내가 꼭 쥘 일, 위험 신호, 환상의 협업 파트너가 나옵니다. 결과 카드 PNG 저장·링크 복사 지원, 약 3분·로그인 없이 무료.',
      en: 'AI writes, draws and codes — so why do people still come to you? Fifteen real scenes (the pasted ChatGPT answer, the prompt rewritten ten times, the 1% that feels wrong in an AI result) sort you into one of twelve survival-weapon types such as the Context Director, the Curator of Feeling, the 1% Spotter or the Prompt Alchemist. You get a five-axis AI survival radar, your real survival weapon, what to hand to AI versus keep, warning signs and a dream partner. Save the result card as PNG or copy the link. About three minutes, free, no sign-up.',
      ja: 'AIが文章も絵もコードも全部やってくれる時代、結局のところ人が自分を頼る本当の理由と武器は何でしょうか。ChatGPTの回答をそのまま貼ったチームメイト、プロンプトを10回書き直す瞬間、AIの成果物で妙に引っかかる1%を見抜くことまで、15の場面に答えると、文脈を調整する総合ディレクター型・感情の機微をつかむキュレーター型・1%のディテール鑑定士型・プロンプト錬金術師型・人間味の職人型など12の生存武器タイプの一つと、5軸のAI生存ステータスレーダー、あなたの本当の生存武器、AIに任せる仕事と自分が握る仕事、危険信号、理想の協業パートナーが出ます。結果カードをPNG保存・リンクコピーに対応、約3分・ログインなしで無料。',
      'zh-CN': '在 AI 写文章、画画、写代码全包的时代，人们最终为什么会来找你，你真正的武器是什么？从把 ChatGPT 回答原样粘贴的队友、把提示词改了十遍的瞬间，到从 AI 结果里揪出莫名别扭的那 1%，回答 15 个场景，就会测出脉络统筹型总监、捕捉情绪线的策展人、1% 细节鉴别师、提示词炼金术师、人情味匠人等 12 种生存武器类型之一，还有五轴 AI 生存能力雷达、你真正的生存武器、该交给 AI 的事与必须自己抓的事、危险信号和梦幻协作伙伴。支持保存结果卡片 PNG、复制链接，约 3 分钟、无需登录、免费。',
      'zh-TW': '在 AI 寫文章、畫圖、寫程式全包的時代，人們最終為什麼會來找你，你真正的武器是什麼？從把 ChatGPT 回答原樣貼上的隊友、把提示詞改了十遍的瞬間，到從 AI 成果裡揪出莫名彆扭的那 1%，回答 15 個場景，就會測出脈絡統籌型總監、捕捉情緒線的策展人、1% 細節鑑別師、提示詞鍊金術師、人情味匠人等 12 種生存武器類型之一，還有五軸 AI 生存能力雷達、你真正的生存武器、該交給 AI 的事與必須自己抓的事、危險訊號和夢幻協作夥伴。支援儲存結果卡片 PNG、複製連結，約 3 分鐘、無需登入、免費。',
      es: 'La IA escribe, dibuja y programa… entonces, ¿por qué la gente sigue acudiendo a ti? Quince escenas reales (la respuesta de ChatGPT pegada tal cual, el prompt reescrito diez veces, ese 1 % que suena raro en un resultado de IA) te asignan uno de doce tipos de arma de supervivencia: el Director de Contexto, el Curador del Sentimiento, el Detective del 1 %, el Alquimista de Prompts y más. Obtienes un radar de cinco ejes, tu arma real, qué delegar en la IA y qué conservar, señales de alerta y tu socio soñado. Guarda la tarjeta en PNG o copia el enlace. Unos tres minutos, gratis y sin registro.',
      th: 'ยุคที่ AI เขียนงาน วาดภาพ และเขียนโค้ดได้หมด คนจะมาหาเราด้วยเหตุผลจริงอะไร และอาวุธจริงของเราคืออะไร ตอบคำถามจาก 15 สถานการณ์ ทั้งเพื่อนร่วมทีมที่แปะคำตอบ ChatGPT มาตรง ๆ จังหวะที่แก้พรอมป์สิบรอบ หรือการจับจุดแปลก ๆ แค่ 1% ในผลงาน AI แล้วจะได้หนึ่งใน 12 ประเภทอาวุธเอาตัวรอด เช่น ผู้อำนวยการประสานบริบท นักคัดสรรผู้จับอารมณ์ นักชันสูตรรายละเอียด 1% นักเล่นแร่แปรธาตุพรอมป์ ช่างฝีมือกลิ่นอายความเป็นคน พร้อมเรดาร์สมรรถนะการอยู่รอดกับ AI 5 แกน อาวุธจริงของคุณ งานที่ควรมอบให้ AI กับงานที่ต้องกุมเอง สัญญาณอันตราย และพาร์ตเนอร์ร่วมงานในฝัน บันทึกการ์ดผลเป็น PNG หรือคัดลอกลิงก์ ใช้เวลา 3 นาที ฟรี ไม่ต้องล็อกอิน'
    },
    href: 'tests/ai-weapon-test.html',
    tag: { ko: '무료 심리테스트', en: 'Free Personality Test', ja: '無料心理テスト', 'zh-CN': '免费心理测试', 'zh-TW': '免費心理測驗', es: 'Test de personalidad gratis', th: 'แบบทดสอบจิตวิทยาฟรี' },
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
      en: '2027 New Year GIFs — 80 free animated greetings',
      ja: '2027年 新年あいさつGIF 80種 — 丁未年・ひつじ年の無料ダウンロード',
      'zh-CN': '2027 新年祝福 GIF 80 款 — 丁未羊年动图免费下载',
      'zh-TW': '2027 新年祝福 GIF 80 款 — 丁未羊年動圖免費下載',
      es: '80 GIF de felicitación de Año Nuevo 2027 — descarga gratis del año de la cabra Jeongmi',
      th: 'การ์ดอวยพรปีใหม่ 2027 แบบ GIF 80 แบบ — ดาวน์โหลดฟรีปีแพะจีโหว่ย'
    },
    desc: {
      ko: '귀염뽀짝 아기양·3D 네온·자개 수묵·멍쿵이까지 네 테마 각 20종, 2027년 새해 인사 움짤 80종. 전부 640×640 GIF라 카톡 단톡방 인사말, 신년 인사 카드, 어른 새해 인사에 바로 쓰고, 카드를 누르면 움직임을 확인한 뒤 GIF로 저장할 수 있습니다. 회원가입·결제 없이 무료.',
      en: 'Eighty 640×640 GIFs in four themes of twenty — clay sheep, 3D neon, nacre-and-ink cards and Mungkoong. Tap a card to watch it, save the file, send it to a group chat. Free, no sign-up.',
      ja: 'かわいい子ひつじ・3Dネオン・螺鈿の水墨・Mungkoongの4テーマ各20種、2027年の新年あいさつGIF 80種。すべて640×640のGIFなので、グループチャットの挨拶、年賀カード、目上の方への新年の挨拶にそのまま使え、カードを押すと動きを確かめてからGIFとして保存できます。会員登録・決済なしで無料。',
      'zh-CN': '从软萌小羊、3D 霓虹、螺钿水墨到 Mungkoong，四个主题各 20 款，共 80 款 2027 新年祝福动图。全部是 640×640 GIF，可直接用于群聊问候、贺年卡、给长辈的新年祝福，点击卡片可先看动效再保存为 GIF。无需注册、付费，免费。',
      'zh-TW': '從軟萌小羊、3D 霓虹、螺鈿水墨到 Mungkoong，四個主題各 20 款，共 80 款 2027 新年祝福動圖。全部是 640×640 GIF，可直接用於群聊問候、賀年卡、給長輩的新年祝福，點擊卡片可先看動效再儲存為 GIF。無需註冊、付費，免費。',
      es: 'Ochenta GIF de 640×640 en cuatro temas de veinte: ovejitas de plastilina, neón 3D, tarjetas de nácar y tinta, y Mungkoong. Toca una tarjeta para verla en movimiento y guardar el archivo para enviarlo a un grupo. Gratis, sin registro.',
      th: 'GIF ขนาด 640×640 สี่ธีม ธีมละ 20 แบบ รวม 80 แบบ ตั้งแต่ลูกแกะน่ารัก นีออน 3D ภาพหมึกมุก และ Mungkoong แตะการ์ดเพื่อดูการเคลื่อนไหวแล้วบันทึกเป็น GIF ส่งในแชทกลุ่มหรือการ์ดอวยพรปีใหม่ได้ทันที ฟรี ไม่ต้องสมัครหรือจ่ายเงิน'
    },
    href: 'newyear-2027-gif.html',
    tag: { ko: '무료 다운로드', en: 'Free Download', ja: '無料ダウンロード', 'zh-CN': '免费下载', 'zh-TW': '免費下載', es: 'Descarga gratis', th: 'ดาวน์โหลดฟรี' },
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
      en: '360° Neon Tunnel Dive — a 3D neon tunnel you spin with one thumb',
      ja: '360° ネオン・トンネル・ダイブ — 親指でトンネルを回しながら落下する3Dネオン片手ゲーム',
      'zh-CN': '360° 霓虹隧道坠落 — 用拇指旋转隧道下坠的 3D 霓虹单手游戏',
      'zh-TW': '360° 霓虹隧道墜落 — 用拇指旋轉隧道下墜的 3D 霓虹單手遊戲',
      es: '360° Neon Tunnel Dive — un juego 3D de neón con una sola mano en el que giras el túnel con el pulgar',
      th: '360° Neon Tunnel Dive — เกม 3D นีออนมือเดียว หมุนอุโมงค์ด้วยนิ้วโป้งแล้วดิ่งลง'
    },
    desc: {
      ko: '끝없이 이어지는 3D 원통 네온 터널을 빛의 속도로 낙하하는 한 손 게임. 엄지로 좌우 드래그하면 터널이 360도 부드럽게 돌아가고, 부채꼴 레이저 게이트·회전 막대·좁아지는 네온 링의 빈틈으로 통과합니다. 장애물에 한 번이라도 닿으면 즉시 폭발하는 원샷 원킬. 경계를 아슬아슬하게 스치면 NEAR MISS! ×2 ×3… 연속 부스트가 터지며 점수·속도·시야각·스피드 라인이 살아나고, 에너지 코어를 모으면 콤보 점수가 쌓입니다. 420m마다 시안→바이올렛→앰버 섹터가 바뀌고, 효과음은 Web Audio가 실시간으로 합성합니다. 설치·로그인 없이 무료.',
      en: 'A one-thumb game that dives down an endless 3D cylindrical neon tunnel. Drag left or right and the tunnel spins smoothly through 360°; slip through the gaps in sector laser gates, spinning bars and narrowing neon rings. One touch is a one-hit kill. Graze an edge for a NEAR MISS! ×2 ×3… chain that stacks points, speed, a wider field of view and speed lines, and collect energy cores to build combo. Every 420 m the sector turns cyan → violet → amber, and all sound is synthesised live with Web Audio. Free, no install, no sign-in.',
      ja: 'どこまでも続く3D円筒のネオントンネルを光の速さで落下していく片手ゲーム。親指で左右にドラッグするとトンネルが360度なめらかに回り、扇形のレーザーゲート・回転バー・狭くなるネオンリングの隙間をくぐり抜けます。障害物に一度でも触れたら即爆発のワンショット・ワンキル。境界をぎりぎりかすめるとNEAR MISS! ×2 ×3…と連続ブーストが発動し、スコア・速度・視野角・スピードラインが生き返り、エナジーコアを集めるとコンボスコアが積み上がります。420mごとにシアン→バイオレット→アンバーとセクターが変わり、効果音はWeb Audioがリアルタイムに合成します。インストール・ログインなしで無料。',
      'zh-CN': '沿着无穷延伸的 3D 圆筒霓虹隧道光速下坠的单手游戏。拇指左右拖动，隧道就会 360 度顺滑旋转，穿过扇形激光门、旋转杠杆和越来越窄的霓虹环缝隙。障碍碰一次就立刻爆炸，一击即死。贴着边缘险险擦过会触发 NEAR MISS! ×2 ×3… 连击加速，分数、速度、视角和速度线一起被点亮，收集能量核心还能累积连击分数。每 420m 切换青→紫→琥珀色区段，音效由 Web Audio 实时合成。无需安装、登录，免费。',
      'zh-TW': '沿著無窮延伸的 3D 圓筒霓虹隧道光速下墜的單手遊戲。拇指左右拖曳，隧道就會 360 度順滑旋轉，穿過扇形雷射門、旋轉槓桿和越來越窄的霓虹環縫隙。障礙碰一次就立刻爆炸，一擊即死。貼著邊緣險險擦過會觸發 NEAR MISS! ×2 ×3… 連擊加速，分數、速度、視角與速度線一起被點亮，收集能量核心還能累積連擊分數。每 420m 切換青→紫→琥珀色區段，音效由 Web Audio 即時合成。無需安裝、登入，免費。',
      es: 'Un juego de una sola mano que se lanza a toda velocidad por un túnel cilíndrico de neón 3D sin fin. Arrastra a izquierda o derecha y el túnel gira suavemente 360°; pasa por los huecos de las puertas láser, las barras giratorias y los anillos de neón cada vez más estrechos. Un toque es muerte instantánea. Rozar un borde dispara un NEAR MISS! ×2 ×3… que suma puntos, velocidad, más campo de visión y líneas de velocidad, y los núcleos de energía acumulan combo. Cada 420 m el sector cambia de cian a violeta y ámbar, y todo el sonido se sintetiza en vivo con Web Audio. Gratis, sin instalar ni iniciar sesión.',
      th: 'เกมมือเดียวที่ดิ่งลงอุโมงค์นีออนทรงกระบอก 3D ยาวไม่สิ้นสุดด้วยความเร็วแสง ลากซ้ายขวาด้วยนิ้วโป้งแล้วอุโมงค์จะหมุนเนียน 360 องศา ลอดช่องประตูเลเซอร์รูปพัด แท่งหมุน และวงแหวนนีออนที่แคบลงเรื่อย ๆ แตะสิ่งกีดขวางเพียงครั้งเดียวก็ระเบิดทันที ตายครั้งเดียวจบ ถ้าเฉียดขอบอย่างหวุดหวิดจะได้ NEAR MISS! ×2 ×3… บูสต์ต่อเนื่องพร้อมคะแนน ความเร็ว มุมมอง และเส้นสปีดพวยพุ่ง และเก็บแกนพลังงานเพื่อสะสมคะแนนคอมโบ ทุก 420 ม. ภาคจะเปลี่ยนจากสีฟ้า→ม่วง→อำพัน และเสียงทั้งหมดสังเคราะห์สดด้วย Web Audio ฟรี ไม่ต้องติดตั้งหรือล็อกอิน'
    },
    href: 'games/neon-tunnel-dive.html',
    tag: { ko: '무료 3D 한 손 게임', en: 'Free 3D One-Thumb Game', ja: '無料3D片手ゲーム', 'zh-CN': '免费 3D 单手游戏', 'zh-TW': '免費 3D 單手遊戲', es: 'Juego 3D gratis de una mano', th: 'เกม 3D มือเดียวฟรี' },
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
      en: 'Mini 3D Character Studio — a 3D avatar maker for body, hair, outfit and pose',
      ja: 'ミニ3Dキャラクタースタジオ — 頭身・ヘア・衣装・ポーズを触って変える3Dアバターメーカー',
      'zh-CN': '迷你 3D 角色工作室 — 摆弄头身比、发型、服装与姿势的 3D 头像制作器',
      'zh-TW': '迷你 3D 角色工作室 — 擺弄頭身比、髮型、服裝與姿勢的 3D 頭像製作器',
      es: 'Mini estudio de personajes 3D — creador de avatares 3D para proporciones, pelo, ropa y poses',
      th: 'สตูดิโอตัวละคร 3D มินิ — เครื่องปั้นอวาตาร์ 3D ที่ปรับสัดส่วนผม ชุด และท่าทางได้'
    },
    desc: {
      ko: '3등신 SD부터 7등신까지 등신 비율과 키·어깨·골반 두께, 피부톤 6종, 눈 4종·표정 3종·볼터치·안경/선글라스/네온 바이저, 3D 헤어 6종과 투톤 브릿지, 상의 4종·하의 3종·신발 2종·재질 4종, Idle·인사·런웨이·점프·브이 포즈와 360° 턴테이블, 조명 무드 4종까지 슬라이더로 만지면 캐릭터가 그 자리에서 바뀝니다. 지금 화면을 2배 고화질 PNG로, 또는 블렌더에서 열리는 진짜 .glb 3D 모델로 내려받고, 랜덤·초기화로 놀 수 있습니다. 설치·회원가입·업로드 없이 무료.',
      en: 'Proportions from a 3-head chibi to seven heads, six skin tones, four eye styles, three mouths, blush and glasses/sunglasses/neon visor, six 3D hairstyles with a two-tone bridge, four tops, three bottoms, two shoes, four materials, five poses with a 360° turntable and four lighting moods — move a slider and the character changes on the spot. Save the view as a 2× PNG or as a real .glb model that opens in Blender, and play with random and reset. Free, no install, no sign-up, no upload.',
      ja: '3頭身のSDから7頭身まで、頭身比と身長・肩・腰の太さ、肌色6種、目4種・表情3種・ほお紅・メガネ/サングラス/ネオンバイザー、3Dヘア6種とツートンブリッジ、トップス4種・ボトムス3種・靴2種・素材4種、Idle・あいさつ・ランウェイ・ジャンプ・ピースポーズと360°ターンテーブル、ライティングムード4種まで、スライダーを動かすとその場でキャラクターが変わります。今の画面を2倍高画質PNGで、またはBlenderで開ける本物の.glb 3Dモデルとしてダウンロードでき、ランダム・リセットでも遊べます。インストール・会員登録・アップロードなしで無料。',
      'zh-CN': '从头身 3 的 SD 到 7 头身，头身比例与身高、肩、胯的厚度，6 种肤色，4 种眼睛、3 种表情、腮红、眼镜/墨镜/霓虹面罩，6 种 3D 发型与双色挑染，4 种上衣、3 种下装、2 种鞋、4 种材质，Idle、打招呼、走秀、跳跃、比耶姿势与 360° 转台，四种灯光氛围，拖动滑块角色当场就变。当前画面可保存为 2 倍高清 PNG，也可下载能在 Blender 打开的真 .glb 3D 模型，还能随机、重置着玩。无需安装、注册、上传，免费。',
      'zh-TW': '從頭身 3 的 SD 到 7 頭身，頭身比例與身高、肩、胯的厚度，6 種膚色，4 種眼睛、3 種表情、腮紅、眼鏡/墨鏡/霓虹面罩，6 種 3D 髮型與雙色挑染，4 種上衣、3 種下著、2 種鞋、4 種材質，Idle、打招呼、走秀、跳躍、比耶姿勢與 360° 轉台，四種燈光氛圍，拖動滑桿角色當場就變。目前畫面可儲存為 2 倍高清 PNG，也可下載能在 Blender 開啟的真 .glb 3D 模型，還能隨機、重設著玩。無需安裝、註冊、上傳，免費。',
      es: 'Proporciones desde un chibi de 3 cabezas hasta siete, seis tonos de piel, cuatro estilos de ojos, tres bocas, rubor y gafas, gafas de sol o visor de neón, seis peinados 3D con mechón a dos tonos, cuatro tops, tres pantalones, dos calzados, cuatro materiales, cinco poses con tornamesa 360° y cuatro ambientes de luz: mueve un deslizador y el personaje cambia al instante. Guarda la vista como PNG a 2× o como un modelo .glb real que abre en Blender, y juega con aleatorio y restablecer. Gratis, sin instalar, registrarse ni subir nada.',
      th: 'สัดส่วนตั้งแต่ SD สามหัวจนถึงเจ็ดหัว ปรับส่วนสูง ความหนาไหล่และสะโพก สีผิว 6 แบบ ตา 4 แบบ สีหน้า 3 แบบ แก้มแดง แว่น/แว่นกันแดด/ไวเซอร์นีออน ทรงผม 3D 6 แบบพร้อมไฮไลต์สองสี เสื้อ 4 แบบ กางเกง 3 แบบ รองเท้า 2 แบบ วัสดุ 4 แบบ ท่า Idle ทักทาย เดินแบบรันเวย์ กระโดด ชูสองนิ้ว และแท่นหมุน 360° รวมถึงแสง moods 4 แบบ แค่เลื่อนสไลเดอร์ตัวละครก็เปลี่ยนทันที ดาวน์โหลดภาพตอนนี้เป็น PNG ความละเอียด 2 เท่าหรือเป็นโมเดล .glb จริงที่เปิดใน Blender ได้ และเล่นแบบสุ่มหรือรีเซ็ตได้ ฟรี ไม่ต้องติดตั้ง สมัคร หรืออัปโหลด'
    },
    href: 'tools/character-studio.html',
    tag: { ko: '3D 도구', en: '3D Tool', ja: '3Dツール', 'zh-CN': '3D工具', 'zh-TW': '3D工具', es: 'Herramienta 3D', th: 'เครื่องมือ 3D' },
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
      en: 'K-SBTI survival type test — your year-end survival mode in four letters',
      ja: 'K-SBTI 生存タイプテスト — 12問で見る2026→2027年末の生存タイプ',
      'zh-CN': 'K-SBTI 生存类型测试 — 12 题看懂 2026→2027 年末生存类型',
      'zh-TW': 'K-SBTI 生存類型測試 — 12 題看懂 2026→2027 年末生存類型',
      es: 'Test K-SBTI de tipo de supervivencia — tu modo de fin de año en cuatro letras',
      th: 'แบบทดสอบประเภทการเอาตัวรอด K-SBTI — 12 ข้อเผยสไตล์เอาตัวรอดช่วงสิ้นปี 2026→2027'
    },
    desc: {
      ko: 'SBTI식 네 글자 코드에 에겐·테토와 연말 생존 유형을 섞은 12문항 테스트. 연말 모임·카톡 답장·카드값 문자·새해 계획 같은 열두 상황에서 고르면 CTRL·ZZZZ·GOGO·TETO·EGEN·POOR·SOLO·CHILL·BOSS·MONK·FAKE·LOVER 12유형 중 하나와 5축 능력치 레이더, 한 줄 팩폭, 찰떡 궁합·상극이 나옵니다. 결과 카드는 PNG로 저장하거나 텍스트로 복사해 단톡방에 바로 붙일 수 있고, 약 2분·로그인 없이 무료.',
      en: 'Twelve scenes — the year-end dinner, an unanswered message, the card statement, the New Year plan — point to one of twelve four-letter types (CTRL, ZZZZ, GOGO, TETO, EGEN, POOR, SOLO, CHILL, BOSS, MONK, FAKE, LOVER), with a five-axis radar, one line that stings, and a best and worst match. Save the result card as a PNG or copy the text for a group chat. About two minutes, free, no sign-up.',
      ja: 'SBTI風の4文字コードにエゲン・テトと年末の生存タイプを混ぜた12問テスト。年末の集まり・トークの返信・カードの請求明細・新年の計画といった12の場面で選ぶと、CTRL・ZZZZ・GOGO・TETO・EGEN・POOR・SOLO・CHILL・BOSS・MONK・FAKE・LOVERの12タイプのどれかと、5軸の能力値レーダー、一言の痛烈なひと言、相性ぴったりの相手・天敵が出ます。結果カードはPNG保存やテキストコピーでグループチャットにすぐ貼れます。約2分・ログインなしで無料。',
      'zh-CN': '把 SBTI 式四字母代码和 Egen·Teto 以及年末生存类型混在一起的 12 题测试。在年末聚会、回消息、信用卡账单、新年计划等十二个场景里作答，就会从 CTRL·ZZZZ·GOGO·TETO·EGEN·POOR·SOLO·CHILL·BOSS·MONK·FAKE·LOVER 十二种类型中得出你的类型，还有五轴能力雷达、一针见血的一句话、最佳搭配与天敌。结果卡片可保存为 PNG 或复制文本直接贴进群聊，约 2 分钟、无需登录、免费。',
      'zh-TW': '把 SBTI 式四字母代碼和 Egen·Teto 以及年末生存類型混在一起的 12 題測試。在年末聚會、回訊息、信用卡帳單、新年計畫等十二個場景裡作答，就會從 CTRL·ZZZZ·GOGO·TETO·EGEN·POOR·SOLO·CHILL·BOSS·MONK·FAKE·LOVER 十二種類型中得出你的類型，還有五軸能力雷達、一針見血的一句話、最佳搭配與天敵。結果卡片可儲存為 PNG 或複製文字直接貼進群聊，約 2 分鐘、無需登入、免費。',
      es: 'Doce escenas —la cena de fin de año, un mensaje sin responder, el extracto de la tarjeta, el plan de Año Nuevo— te llevan a uno de doce tipos de cuatro letras (CTRL, ZZZZ, GOGO, TETO, EGEN, POOR, SOLO, CHILL, BOSS, MONK, FAKE, LOVER), con radar de cinco ejes, una frase que pica y tu pareja y némesis. Guarda la tarjeta en PNG o copia el texto para un grupo. Dos minutos, gratis y sin registro.',
      th: '12 ฉาก ทั้งงานเลี้ยงสิ้นปี ข้อความที่ยังไม่ตอบ บิลบัตรเครดิต แผนปีใหม่ เลือกคำตอบแล้วจะได้หนึ่งใน 12 ประเภทสี่ตัวอักษร (CTRL, ZZZZ, GOGO, TETO, EGEN, POOR, SOLO, CHILL, BOSS, MONK, FAKE, LOVER) พร้อมเรดาร์ 5 แกน คำเตือนสั้น ๆ ที่แทงใจ และคู่หูกับคู่ปรับ บันทึกการ์ดผลเป็น PNG หรือคัดลอกข้อความไปแปะในแชทกลุ่ม ใช้เวลา 2 นาที ฟรี ไม่ต้องล็อกอิน'
    },
    href: 'tests/ksbti-survival-test.html',
    tag: { ko: '무료 심리테스트', en: 'Free Personality Test', ja: '無料心理テスト', 'zh-CN': '免费心理测试', 'zh-TW': '免費心理測驗', es: 'Test de personalidad gratis', th: 'แบบทดสอบจิตวิทยาฟรี' },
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
      en: 'Cosmic Surfer — a 3D galactic rail runner made of light',
      ja: 'コズミック光速サーファー — 3D銀河レールを光で駆け抜ける宇宙ランナー',
      'zh-CN': '宇宙光速冲浪者 — 在 3D 银河轨道上以光速疾驰的太空跑酷',
      'zh-TW': '宇宙光速衝浪者 — 在 3D 銀河軌道上以光速疾馳的太空跑酷',
      es: 'Cosmic Surfer — un corredor espacial que surca raíles galácticos 3D hecho de luz',
      th: 'Cosmic Surfer — นักวิ่งอวกาศที่พุ่งบนรางกาแล็กซี 3D ด้วยแสง'
    },
    desc: {
      ko: '세 갈래 네온 은하 레일을 빛의 글라이더로 달리는 3D 우주 게임. 장애물에 부딪히지 않으면서 바로 옆을 스치면 빛 스파크가 터지고 콤보·점수·부스트 게이지가 한 번에 붙는 니어미스 보상이 있습니다. 스타 코어로 게이지를 100% 채우면 시야각이 넓어지고 무지개빛으로 번지며 앞의 장애물을 빛 폭발로 부수는 하이퍼 부스트가 자동 발동. 600m마다 시안 성운 → 마젠타 펄서 → 골드 초신성으로 섹터가 바뀌고 카메라가 한 바퀴 구르며, 공중의 금빛 링을 통과하면 추가 부스트를 받습니다. 좌우 스와이프·점프·슬라이드의 세 동작, 설치·로그인 없이 무료.',
      en: 'A 3D space runner on three neon galactic rails, flown with a glider of light. Shave past an obstacle without touching it and sparks burst as combo, score and hyper gauge all jump at once — the near-miss reward. Fill the gauge with star cores and the Hyper Boost fires itself: a wider field of view, rainbow bloom, and obstacles ahead bursting into light. Every 600 m the sector turns from Cyan Nebula to Magenta Pulsar to Gold Supernova as the camera rolls, and gold air rings give an extra boost. Three moves — swipe, jump, slide — free, no install, no sign-in.',
      ja: '三本のネオン銀河レールを光のグライダーで走る3D宇宙ゲーム。障害物にぶつからずにすぐ横をかすめると光の火花が弾け、コンボ・スコア・ブーストゲージが一気に伸びるニアミス報酬があります。スターコアでゲージを100%まで溜めると視野角が広がり虹色ににじみ、前方の障害物を光の爆発で吹き飛ばすハイパーブーストが自動で発動。600mごとにシアン星雲→マゼンタパルサー→ゴールド超新星とセクターが変わりカメラが一周回り、空中の金色のリングをくぐると追加ブーストを得ます。左右スワイプ・ジャンプ・スライドの3動作、インストール・ログインなしで無料。',
      'zh-CN': '驾驶光之滑翔机奔跑在三条霓虹银河轨道上的 3D 太空游戏。不撞上障碍、紧贴旁边擦过时火花迸溅，连击、分数和加速槽同时飙升——这就是擦身而过奖励。用星核把能量槽填到 100%，会自动触发超频加速：视角变宽、虹彩晕染，并用光爆击碎前方障碍。每 600m 从青色星云→品红脉冲星→金色超新星切换区段，镜头翻转一圈，穿过空中金环还能获得额外加速。左右滑动、跳跃、下滑三种动作，无需安装、登录，免费。',
      'zh-TW': '駕駛光之滑翔機奔跑在三條霓虹銀河軌道上的 3D 太空遊戲。不撞上障礙、緊貼旁邊擦過時火花迸濺，連擊、分數和加速槽同時飆升——這就是擦身而過獎勵。用星核把能量槽填到 100%，會自動觸發超頻加速：視角變寬、虹彩暈染，並用光爆擊碎前方障礙。每 600m 從青色星雲→品紅脈衝星→金色超新星切換區段，鏡頭翻轉一圈，穿過空中金環還能獲得額外加速。左右滑動、跳躍、下滑三種動作，無需安裝、登入，免費。',
      es: 'Un corredor espacial 3D por tres raíles galácticos de neón, pilotado con un planeador de luz. Pasa rozando un obstáculo sin tocarlo y saltan chispas mientras combo, puntuación y barra hyper suben de golpe: la recompensa por rozarlo. Llena la barra con núcleos estelares y el Hyper Boost se activa solo: más campo de visión, resplandor arcoíris y los obstáculos de delante estallando en luz. Cada 600 m el sector pasa de Nebulosa Cian a Púlsar Magenta y Supernova Dorada mientras la cámara gira, y los anillos dorados del aire dan un impulso extra. Tres movimientos: deslizar, saltar, deslizarse por el suelo. Gratis, sin instalar ni registrarse.',
      th: 'เกมวิ่งอวกาศ 3D บนรางกาแล็กซีนีออนสามราง ขับด้วยเครื่องร่อนแสง แลบเฉียดสิ่งกีดขวางโดยไม่ชนแล้วประกายแสงจะแตกออก คอมโบ คะแนน และเกจบูสต์พุ่งขึ้นพร้อมกัน นั่นคือรางวัลการเฉียด เก็บแกนดาวจนเกจเต็ม 100% แล้ว Hyper Boost จะทำงานเอง: มุมมองกว้างขึ้น เปล่งแสงรุ้ง และสิ่งกีดขวางข้างหน้าจะแตกเป็นแสง ทุก 600 ม. ภาคจะเปลี่ยนจากเนบิวลาสีฟ้า→พัลซาร์มาเจนตา→ซูเปอร์โนวาสีทอง พร้อมกล้องหมุนรอบ และลอดวงแหวนทองกลางอากาศเพื่อรับบูสต์เพิ่ม สามท่าคือปัดซ้ายขวา กระโดด และสไลด์ ฟรี ไม่ต้องติดตั้งหรือล็อกอิน'
    },
    href: 'games/cosmic-surfer.html',
    tag: { ko: '무료 3D 우주 게임', en: 'Free 3D Space Game', ja: '無料3D宇宙ゲーム', 'zh-CN': '免费 3D 太空游戏', 'zh-TW': '免費 3D 太空遊戲', es: 'Juego espacial 3D gratis', th: 'เกมอวกาศ 3D ฟรี' },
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
      en: 'Greed Cut — a stage every 3 cuts, one touch from death',
      ja: 'ヨクシン・カッティング — 3カットごとにSTAGE UP、シャッターに触れたら即感電',
      'zh-CN': '贪婪切割 — 每 3 刀 STAGE UP，碰到闸刀立刻触电',
      'zh-TW': '貪婪切割 — 每 3 刀 STAGE UP，碰到閘刀立刻觸電',
      es: 'Greed Cut — sube de STAGE cada 3 cortes y una descarga si tocas la cuchilla',
      th: 'Greed Cut — STAGE UP ทุก 3 คัต สัมผัสใบมีดแล้วโดนไฟช็อตทันที'
    },
    desc: {
      ko: '화면을 꾹 누르면 위아래 고압 셔터가 코어를 향해 조여들며 점수가 폭등하고, 코어에 닿기 직전에 떼야 합니다. 닿으면 즉시 감전, 제한 시간 안에 누르지 않으면 압사 — 가만히 버티는 꼼수가 없습니다. 3컷마다 STAGE UP하며 속도와 배율(×1→×2→×3)이 함께 오르고, 급가속·페인트·더블 압박 셔터와 시안→마젠타→네온→레드 테마가 바뀝니다. 출퇴근길 한 손, 설치 없이 무료.',
      en: 'Hold the screen and the high-voltage shutters close in on the core while your score soars; let go before the blade bites. Touch the core and you are electrocuted; skip the press and the shutters crush you — there is no safe way to wait. Every 3 cuts the stage rises with faster blades and a bigger multiplier (×1, ×2, ×3), through rush, feint and double-pressure shutters and cyan → magenta → neon → red themes. One thumb, no install, free.',
      ja: '画面を押し続けると上下の高圧シャッターがコアへ向かって締まり、スコアが急上昇。コアに触れる直前で離す必要があります。触れたら即感電、制限時間内に押さなければ圧死 — じっと耐える小細工はできません。3カットごとにSTAGE UPし、速度と倍率（×1→×2→×3）が一緒に上がり、急加速・フェイント・ダブルプレッシャーシャッターとシアン→マゼンタ→ネオン→レッドのテーマが切り替わります。通勤・通学の片手で、インストールなしで無料。',
      'zh-CN': '长按屏幕，上下高压闸刀就会向核心合拢，分数暴涨，必须在碰到核心前一瞬松手。碰到立即触电，超时不按则被压扁——没有能安稳拖延的取巧办法。每 3 刀 STAGE UP，速度和倍率（×1→×2→×3）一起提高，并切换急加速、假动作、双重压迫闸刀以及青→品红→霓虹→红的主题。通勤路上单手就能玩，无需安装，免费。',
      'zh-TW': '長按畫面，上下高壓閘刀就會向核心合攏，分數暴漲，必須在碰到核心前一瞬鬆手。碰到立即觸電，超時不按則被壓扁——沒有能安穩拖延的取巧辦法。每 3 刀 STAGE UP，速度和倍率（×1→×2→×3）一起提高，並切換急加速、假動作、雙重壓迫閘刀以及青→品紅→霓虹→紅的主題。通勤路上單手就能玩，無需安裝，免費。',
      es: 'Mantén pulsada la pantalla y los obturadores de alta tensión se cierran sobre el núcleo mientras tu puntuación se dispara; suelta justo antes de que la cuchilla muerda. Si tocas el núcleo, descarga; si no pulsas, te aplastan: no hay forma segura de esperar. Cada 3 cortes sube la fase, con cuchillas más rápidas y un multiplicador mayor (×1, ×2, ×3), entre obturadores de acelerón, finta y doble presión y temas cian → magenta → neón → rojo. Un pulgar, sin instalar, gratis.',
      th: 'กดหน้าจอค้างไว้ แล้วประตูแรงดันสูงบนล่างจะบีบเข้าหาแกนพร้อมคะแนนพุ่งทะยาน ต้องปล่อยมือก่อนแตะแกน ถ้าโดนคือไฟช็อตทันที ถ้าไม่กดภายในเวลาก็จบแบบถูกบีบ — ไม่มีวิธีโกงด้วยการรอเฉย ๆ ทุก 3 คัตจะขึ้น STAGE UP ความเร็วและตัวคูณ (×1→×2→×3) เพิ่มขึ้น พร้อมประตูแบบเร่ง พร้อมหลอก และKapunoangสองชั้น กับธีมสีฟ้า→มาเจนตา→นีออน→แดง เล่นมือเดียวตอนเดินทาง ฟรี ไม่ต้องติดตั้ง'
    },
    href: 'games/koong-greed-cut.html',
    tag: { ko: '무료 한 손 게임', en: 'Free One-Thumb Game', ja: '無料片手ゲーム', 'zh-CN': '免费单手游戏', 'zh-TW': '免費單手遊戲', es: 'Juego gratis de una mano', th: 'เกมมือเดียวฟรี' },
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
      en: 'Gravity Flip Loop — hold to rise, release to fall',
      ja: '重力反転ループ — 押せば上へ、離せば下へ走る片手ゲーム',
      'zh-CN': '重力翻转循环 — 按住向上、松手向下的单手游戏',
      'zh-TW': '重力翻轉循環 — 按住向上、鬆手向下的單手遊戲',
      es: 'Gravity Flip Loop — mantén para subir, suelta para caer',
      th: 'Gravity Flip Loop — กดค้างเพื่อลอยขึ้น ปล่อยมือเพื่อร่วงลง'
    },
    desc: {
      ko: '화면을 누르고 있는 동안 중력이 뒤집혀 천장으로 떠오르고, 손을 떼면 바닥으로 떨어집니다. 천장과 바닥 두 레일 사이를 오가며 시안빛 루프 코어를 먹어 콤보를 쌓고, 핑크 레이저 기둥·떠 있는 회전 코어·상하 게이트를 피해 최대한 멀리 달려 보세요. 조작은 누르기와 떼기 둘뿐이라 지하철 손잡이를 잡은 한 손으로도 됩니다. 설치 없이 무료, 기록은 기기에만.',
      en: 'Hold the screen and gravity flips, lifting you to the ceiling; let go and you drop to the floor. Ride between the two rails, eat cyan loop cores to build a combo, and weave past pink laser pillars, drifting cores and gap gates. Two states — hold and release — so one thumb is enough on the way to work. Free, no install, records kept on your device.',
      ja: '画面を押している間は重力が反転して天井へ浮かび上がり、手を離すと床へ落ちます。天井と床の2本のレールを行き来しながらシアン色のループコアを食べてコンボを積み、ピンクのレーザー柱・浮かぶ回転コア・上下ゲートを避けてできるだけ遠くまで走ってください。操作は押す・離すの2つだけなので、満員電車のつり革をつかんだ片手でも大丈夫。インストールなしで無料、記録は端末内だけに保存。',
      'zh-CN': '按住屏幕的瞬间重力翻转，你会飘向天花板；松手则落回地面。在天花板与地面两条轨道之间来回吞下青色循环核心累积连击，躲开粉色激光柱、漂浮旋转核心和上下闸门，尽量跑得更远。操作只有按住和松手两种，就算抓着地铁扶手单手也能玩。无需安装，免费，纪录只保存在你的设备上。',
      'zh-TW': '按住畫面的瞬間重力翻轉，你會飄向天花板；鬆手則落回地面。在天花板與地面兩條軌道之間來回吞下青色循環核心累積連擊，躲開粉色雷射柱、漂浮旋轉核心和上下閘門，盡量跑得更遠。操作只有按住和鬆手兩種，就算抓著捷運扶手單手也能玩。無需安裝，免費，紀錄只儲存在你的裝置上。',
      es: 'Mantén la pantalla y la gravedad se invierte: subes al techo. Suelta y caes al suelo. Recorre los dos raíles, come núcleos de bucle cian para acumular combo y esquiva columnas láser rosas, núcleos giratorios flotantes y puertas de hueco. Solo hay dos estados —pulsar y soltar—, así que basta un pulgar en el trayecto. Gratis, sin instalar; las marcas se quedan en tu dispositivo.',
      th: 'กดหน้าจอค้างไว้แล้วแรงโน้มถ่วงจะพลิกขึ้น ลอยไปเพดาน ปล่อยมือก็ร่วงลงพื้น วิ่งสลับระหว่างรางเพดานและพื้น เก็บแกนลูปสีฟ้าเพื่อสะสมคอมโบ และหลบเสาเลเซอร์สีชมพู แกนหมุนลอย และประตูบนล่าง วิ่งให้ไกลที่สุด การควบคุมมีแค่กดกับปล่อยสองอย่าง เล่นมือเดียวจับราวรถไฟได้ด้วย ฟรี ไม่ต้องติดตั้ง สถิติเก็บเฉพาะในเครื่อง'
    },
    href: 'games/koong-gravity-flip.html',
    tag: { ko: '무료 한 손 게임', en: 'Free One-Thumb Game', ja: '無料片手ゲーム', 'zh-CN': '免费单手游戏', 'zh-TW': '免費單手遊戲', es: 'Juego gratis de una mano', th: 'เกมมือเดียวฟรี' },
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
      en: 'Neon Orbit Sling — a one-thumb ring-slinging arcade',
      ja: 'ネオン軌道スリング — リングを回るコアをトンと投げる片手ゲーム',
      'zh-CN': '霓虹轨道弹射 — 轻轻一点，把绕着环旋转的核心甩出去的单手游戏',
      'zh-TW': '霓虹軌道彈射 — 輕輕一點，把繞著環旋轉的核心甩出去的單手遊戲',
      es: 'Neon Orbit Sling — un arcade de una sola mano que lanza núcleos desde anillos',
      th: 'Neon Orbit Sling — เกมมือเดียว เตะแกนที่โคจรรอบวงแหวนให้ลอยออกไป'
    },
    desc: {
      ko: '빛나는 링을 도는 코어를 화면 아무 곳이나 톡 해서 접선 방향으로 날려, 다음 링의 자장에 걸어 보세요. 다음 링 가장자리에 아슬아슬하게 걸치면 0.4초 슬로우모션이 터지고 콤보 배수가 ×2, ×3으로 올라갑니다. 링을 놓치면 끝, 바로 다시. 출퇴근길 한 손, 설치 없이 무료.',
      en: 'A glowing core circles a ring — tap anywhere and it flies off along the tangent into the next ring’s pull. Graze that ring’s edge and time drops into 0.4 seconds of slow motion while your combo climbs ×2, ×3. Miss and the run ends; retry instantly. One thumb, no install, free.',
      ja: '光るリングを回るコアを、画面のどこでもトンと押すと接線方向へ飛ばし、次のリングの磁力につなげましょう。次のリングの縁にぎりぎり引っかかると0.4秒のスローモーションが起き、コンボ倍率が×2、×3と上がります。リングを外したら終わり、すぐやり直し。通勤・通学の片手で、インストールなしで無料。',
      'zh-CN': '一个发光核心绕着圆环旋转——在屏幕任意处轻点，它就会沿切线方向飞出，被下一个圆环的引力接住。正好卡在下一个圆环边缘时会触发 0.4 秒慢动作，连击倍率升到 ×2、×3。漏掉一个圆环就结束，马上再来。通勤路上单手就能玩，无需安装，免费。',
      'zh-TW': '一個發光核心繞著圓環旋轉——在螢幕任意處輕點，它就會沿切線方向飛出，被下一個圓環的引力接住。正好卡在下一個圓環邊緣時會觸發 0.4 秒慢動作，連擊倍率升到 ×2、×3。漏掉一個圓環就結束，馬上再來。通勤路上單手就能玩，無需安裝，免費。',
      es: 'Un núcleo brillante gira alrededor de un anillo: toca en cualquier punto y sale disparado en tangente hacia la atracción del siguiente anillo. Si rozas su borde, el tiempo baja a 0,4 segundos de cámara lenta mientras tu combo sube a ×2, ×3. Si fallas, la ronda termina; reintenta al instante. Un pulgar, sin instalar, gratis.',
      th: 'แกนเรืองแสงโคจรรอบวงแหวน — แตะตรงไหนของหน้าจอก็ได้ แกนจะพุ่งออกไปตามแนวสัมผัสให้สนามแม่เหล็กของวงเวียนถัดไปดึงไว้ ถ้าเฉียดขอบวงแหวนถัดไปอย่างหวุดหวิด จะเกิดสโลว์โมชัน 0.4 วินาทีและตัวคูณคอมโบขึ้นเป็น ×2, ×3 พลาดวงเดียวก็จบ เล่นใหม่ได้ทันที มือเดียวตอนเดินทาง ฟรี ไม่ต้องติดตั้ง'
    },
    href: 'games/koong-orbit-sling.html',
    tag: { ko: '무료 원터치 게임', en: 'Free One-Tap Game', ja: '無料ワンタップゲーム', 'zh-CN': '免费一键游戏', 'zh-TW': '免費一鍵遊戲', es: 'Juego gratis de un toque', th: 'เกมแตะครั้งเดียวฟรี' },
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
      en: 'K-Fashion Wish Sanctuary — dress up, hang a wish',
      ja: 'K-ファッション聖地・願いの部屋 — 自分の服で願いをかける',
      'zh-CN': 'K-时尚圣地许愿房 — 用我的穿搭挂上心愿',
      'zh-TW': 'K-時尚聖地許願房 — 用我的穿搭掛上心願',
      es: 'Santuario de los Deseos K-Fashion — viste a tu avatar y cuelga un deseo',
      th: 'ห้องอธิษฐานแฟชั่น K — แต่งตัวด้วยเสื้อผ้าของฉันแล้วแขวนคำอธิษฐาน'
    },
    desc: {
      ko: '한복 저고리에 레더 자켓, 트위드에 카고팬츠. K-패션 아이템 40여 가지로 3D 아바타를 꾸미고, 절·교회·성당·소원나무 네 성지 안으로 직접 걸어 들어가 소원을 걸어 보세요. 바닥을 누르면 걸어가고 조이스틱·WASD로도 다닙니다. 연등·촛불·리본·염주·십자가가 반짝이고 다른 사람 캐릭터들이 마당을 산책하며, 염주를 돌리면 오늘의 한마디가, 소원을 열면 성지의 재치 있는 답글이 나옵니다. 사람 말고 치즈냥이·백구·아기호랑이·달토끼·아기여우 다섯 동물 캐릭터도 같은 옷장으로 꾸미고, 1080×1350 인증샷도 저장할 수 있습니다.',
      en: 'A hanbok jeogori with a leather jacket, tweed over cargos. Dress a 3D avatar in 40+ K-fashion pieces and walk inside a temple, church, cathedral or wish-tree garden to leave a wish — tap the ground to walk, use the joystick or WASD. Lanterns, candles, ribbons, prayer beads and crosses glow while other visitors wander the yard; turn the beads for a word for today, or open a wish for a witty reply from the sanctuary. Five animal characters share the same wardrobe, and you can save a 1080×1350 photo card.',
      ja: '韓服のチョゴリにレザージャケット、ツイードにカーゴパンツ。K-ファッションアイテム約40種で3Dアバターを着飾り、寺・教会・大聖堂・願いの木という4つの聖地の中を自分で歩いて入り、願いをかけてみましょう。床を押すと歩き、ジョイスティックやWASDでも歩けます。蓮灯・ろうそく・リボン・数珠・十字架がきらめき、他の人のキャラクターが中庭を散歩していて、数珠を回すと今日の一言が、願いを開くと聖地からの機知ある返事が出ます。人間だけでなく、チーズ猫・白犬・子虎・月うさぎ・子狐の5匹の動物キャラも同じクローゼットで着飾れ、1080×1350の記念ショットも保存できます。',
      'zh-CN': '韩服赤古里配皮夹克，粗花呢配工装裤。用约 40 种 K-时尚单品装扮 3D 头像，再亲自走进寺院、教堂、大教堂或许愿树四座圣地挂上心愿。点击地面就会走过去，也可用摇杆或 WASD 移动。莲灯、蜡烛、丝带、念珠和十字架闪闪发亮，其他游客的角色在院子里散步；转一转念珠会得到今日一句话，打开心愿会看到圣地的俏皮回复。除了人，奶酪猫、小白狗、小老虎、月兔、小狐狸五种动物角色也能用同一个衣橱打扮，还能保存 1080×1350 纪念照。',
      'zh-TW': '韓服赤古里配皮夾克，粗花呢配工裝褲。用約 40 種 K-時尚單品裝扮 3D 頭像，再親自走進寺院、教堂、大教堂或許願樹四座聖地掛上心願。點擊地面就會走過去，也可用搖桿或 WASD 移動。蓮燈、蠟燭、絲帶、念珠和十字架閃閃發亮，其他遊客的角色在院子裡散步；轉一念念珠會得到今日一句話，打開心願會看到聖地的俏皮回覆。除了人，起司貓、小白狗、小老虎、月兔、小狐狸五種動物角色也能用同一個衣櫥打扮，還能儲存 1080×1350 紀念照。',
      es: 'Un jeogori de hanbok con chaqueta de cuero; tweed con cargo. Viste a un avatar 3D con más de 40 piezas de moda coreana y entra caminando en un templo, una iglesia, una catedral o un jardín del árbol de los deseos para dejar tu deseo: toca el suelo para caminar o usa el joystick o WASD. Farolillos, velas, cintas, cuentas de oración y cruces brillan mientras otros visitantes pasean por el patio; gira las cuentas para recibir la palabra de hoy o abre un deseo para una respuesta ingeniosa del santuario. Cinco personajes animales comparten el mismo vestidor y puedes guardar una tarjeta de 1080×1350.',
      th: 'ชุดฮันบกกับแจ็กเก็ตหนัง ทวีดกับกางเกงคาร์โก้ แต่งอวาตาร์ 3D ด้วยไอเท็มแฟชั่นเกาหลีกว่า 40 ชิ้น แล้วเดินเข้าไปในวัด โบสถ์ มหาวิหาร หรือสวนต้นไม้คำอธิษฐานทั้งสี่แหล่งศักดิ์สิทธิ์เพื่อแขวนคำอธิษฐาน แตะพื้นเพื่อเดิน หรือจะใช้จอยสติ๊กหรือ WASD ก็ได้ โคมไฟ เทียน ริบบิ้น ลูกประคำ และไม้กางเขนเป็นประกาย ตัวละครของคนอื่นเดินเล่นในลาน หมุนลูกประคำเพื่อรับคำพูดประจำวัน หรือเปิดคำอธิษฐานเพื่อดูคำตอบกวน ๆ ของสถานที่ศักดิ์สิทธิ์ มีตัวละครสัตว์ห้าชนิดคือแมวชีส หมาเล็ก เสือน้อย กระต่ายจันทร์ และจิ้งจอกน้อยที่แต่งชุดเดียวกันได้ และบันทึกภาพที่ระลึก 1080×1350 ได้'
    },
    href: 'games/koong-kfashion-sanctuary.html',
    tag: { ko: '힐링 드레스업 · 3D', en: 'Healing Dress-up · 3D', ja: '癒しの着せ替え・3D', 'zh-CN': '治愈换装 · 3D', 'zh-TW': '療癒換裝 · 3D', es: 'Vestir y relajarse · 3D', th: 'แต่งตัวชิลล์ · 3D' },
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
    id: 'dongsi-hoga-ep32',
    cat: 'novel',
    emoji: '📈',
    title: {
      ko: '《동시호가》 32화 · 사임서 — 서도윤 ♥ 문세아',
      en: '“The Closing Call” Ep. 32 · The Resignation',
      ja: '『同時呼値』第32話・辞任届 — ソ・ドユン ♥ ムン・セア',
      'zh-CN': '《同时竞价》第 32 话 · 辞呈 — 徐道允 ♥ 文世雅',
      'zh-TW': '《同時競價》第 32 話 · 辭呈 — 徐道允 ♥ 文世雅',
      es: '«The Closing Call» Ep. 32 · La dimisión — Seo Do-yun ♥ Moon Se-ah',
      th: '“The Closing Call” ตอนที่ 32 · ใบลาออก — ซอโดยุน ♥ มุนเซอา'
    },
    desc: {
      ko: '회장이 내민 사임서에는 구멍이 셋 있었다. 조건과, 도달과, 그리고 대표이사를 뽑는 이사회. 서도윤은 그 종이의 값을 다시 매긴다.',
      en: 'The resignation the chairman held out had three holes in it — a condition, a delivery, and the board that elects the representative director. Seo Do-yun prices the paper again.',
      ja: '会長が出した辞任届には三つの穴があった。条件、到達、そして代表取締役を選ぶ取締役会。ソ・ドユンはその紙の値を付け直す。',
      'zh-CN': '会长递来的辞呈上有三个漏洞：条件、送达，以及选出代表董事的董事会。徐道允重新为那张纸估价。',
      'zh-TW': '會長遞來的辭呈上有三個漏洞：條件、送達，以及選出代表董事的董事會。徐道允重新為那張紙估價。',
      es: 'La dimisión que el presidente le tendió tenía tres agujeros: una condición, la entrega y el consejo que elige al director representante. Seo Do-yun vuelve a poner precio al papel.',
      th: 'ใบลาออกที่ประธานยื่นให้มีรูอยู่สามรู ทั้งเงื่อนไข การส่งมอบ และคณะกรรมการที่เลือกกรรมการผู้แทน ซอโดยุนจึงตีราคากระดาษแผ่นนั้นใหม่อีกครั้ง'
    },
    href: 'novels/dongsi-hoga-ep32.html',
    tag: { ko: '쿵소설 연재', en: 'Koong Novel', ja: 'クン小説連載', 'zh-CN': '咚咚小说连载', 'zh-TW': '咚咚小說連載', es: 'Novela en curso', th: 'นิยายกำลังลง' },
    meta: [
      { ko: '32화 공개', en: 'Ep. 32 out' },
      { ko: '총 60화 예정', en: '60 planned' },
      { ko: '약 8분', en: '8 min' }
    ],
    date: '2027-01-02',
    new: true
  },
  {
    id: 'taejun-seorin-ep32',
    cat: 'novel',
    emoji: '📖',
    title: {
      ko: '《냉혈의 온도》 32화 · 쇠함 — 강태준 ♥ 오서린',
      en: '“The Temperature of Cold Blood” Ep. 32 · The Tin Box',
      ja: '『冷血の温度』第32話・鉄の箱 — カン・テジュン ♥ オ・ソリン',
      'zh-CN': '《冷血的温度》第 32 话 · 铁盒 — 姜泰俊 ♥ 吴瑞琳',
      'zh-TW': '《冷血的溫度》第 32 話 · 鐵盒 — 姜泰俊 ♥ 吳瑞琳',
      es: '«La temperatura de la sangre fría» Ep. 32 · La caja de hierro — Kang Tae-jun ♥ Oh Seo-rin',
      th: '“The Temperature of Cold Blood” ตอนที่ 32 · หีบเหล็ก — คังแทจุน ♥ โอซอริน'
    },
    desc: {
      ko: '창 아래 오른쪽 벽돌 하나가 움직였다. 스물아홉 해 만에 쇠함이 열리고, 그 안에서 오 씨의 글씨와 어머니의 글씨가 차례로 나온다. 그리고 쇠함 맨 아래, 1932년 봄의 사진 한 장.',
      en: 'One brick beneath the window moved. Twenty-nine years on, the iron box is opened, and out come first Oh’s hand and then his mother’s — and at the bottom, one photograph from the spring of 1932.',
      ja: '窓の下の右側の煉瓦が一つ動いた。二十九年ぶりに開いた鉄の箱から、オ氏の字と母の字が順に現れる。そして箱の底には、一九三二年春の写真が一枚。',
      'zh-CN': '窗下右侧的一块砖动了。二十九年之后铁盒打开，里面依次出现吴氏的字迹和母亲的字迹。而在铁盒最底下，是一张1932年春天的照片。',
      'zh-TW': '窗下右側的一塊磚動了。二十九年之後鐵盒打開，裡面依次出現吳氏的字跡和母親的字跡。而在鐵盒最底下，是一張1932年春天的照片。',
      es: 'Un ladrillo bajo la ventana se movió. Veintinueve años después se abre la caja de hierro: primero sale la letra de Oh, luego la de su madre. Y en el fondo, una fotografía de la primavera de 1932.',
      th: 'อิฐหนึ่งก้อนใต้หน้าต่างขยับ ยี่สิบเก้าปีผ่านไปหีบเหล็กก็เปิดออก ภายในมีลายมือของนายโอและของแม่ตามลำดับ และที่ก้นหีบคือภาพถ่ายหนึ่งใบจากฤดูใบไม้ผลิปี 1932'
    },
    href: 'novels/taejun-seorin-ep32.html',
    tag: { ko: '쿵소설 연재', en: 'Koong Novel', ja: 'クン小説連載', 'zh-CN': '咚咚小说连载', 'zh-TW': '咚咚小說連載', es: 'Novela en curso', th: 'นิยายกำลังลง' },
    meta: [
      { ko: '32화 공개', en: 'Ep. 32 out' },
      { ko: '총 60화 예정', en: '60 planned' },
      { ko: '약 8분', en: '8 min' }
    ],
    date: '2027-01-02',
    new: true
  },
  {
    id: 'koong-rule-flip',
    cat: 'game',
    emoji: '🎯',
    title: {
      ko: '뇌정지 룰 체인지 — 한 손 반사게임',
      en: 'Rule Flip — a one-thumb brain-freeze game',
      ja: '脳停止ルールチェンジ — 片手反射ゲーム',
      'zh-CN': '脑宕机规则切换 — 单手反应游戏',
      'zh-TW': '腦當機規則切換 — 單手反應遊戲',
      es: 'Rule Flip — un juego de reflejos con una sola mano',
      th: 'Rule Flip — เกมฝึกปฏิกิริยามือเดียว'
    },
    desc: {
      ko: '톡톡 누르면 실드 색이 노랑↔핑크로 바뀝니다. 같은 색으로 막다가, 몇 초마다 룰이 뒤집혀 반대 색으로 받아야 하는 순간이 옵니다. 네 번째 룰부터는 블록에 적힌 글자가 거짓말을 하니 색만 보세요. 출퇴근길 한 손, 설치 없이 무료.',
      en: 'Tap and the shield flips between yellow and pink. Match the falling block — until the rule reverses and you have to take the opposite colour. From the fourth rule the block’s word lies to you. One thumb, no install, free.',
      ja: 'トントン押すとシールドの色がイエロー↔ピンクに変わります。同じ色で受け止めていると、数秒ごとにルールが反転し、反対の色で受けないといけない瞬間が来ます。4つ目のルールからはブロックに書かれた文字が嘘をつくので、色だけを見てください。通勤・通学の片手で、インストールなしで無料。',
      'zh-CN': '轻点屏幕，护盾颜色会在黄↔粉之间切换。先用同色挡住，几秒后规则会翻转，必须换成相反颜色来接。从第四条规则开始，方块上写的字会骗人，只看颜色就好。通勤路上单手、无需安装、免费。',
      'zh-TW': '輕點螢幕，護盾顏色會在黃↔粉之間切換。先用同色擋住，幾秒後規則會翻轉，必須換成相反顏色來接。從第四條規則開始，方塊上寫的字會騙人，只看顏色就好。通勤路上單手、無需安裝、免費。',
      es: 'Toca y el escudo cambia entre amarillo y rosa. Combina con el bloque que cae… hasta que la regla se invierte y tienes que recibirlo con el color contrario. A partir de la cuarta regla, la palabra del bloque te miente: mira solo el color. Un pulgar, sin instalar, gratis.',
      th: 'แตะแล้วสีโล่จะสลับระหว่างเหลือง↔ชมพู รับบล็อกด้วยสีเดียวกันไปเรื่อย ๆ แล้วทุกไม่กี่วินาทีกฎจะพลิก ต้องรับด้วยสีตรงข้าม ตั้งแต่กฎที่สี่เป็นต้นไป ตัวอักษรบนบล็อกจะโกหก ดูแค่สีอย่างเดียวพอ มือเดียวตอนเดินทาง ฟรี ไม่ต้องติดตั้ง'
    },
    href: 'games/koong-rule-flip.html',
    tag: { ko: '무료 반사게임', en: 'Free Reflex Game', ja: '無料反射ゲーム', 'zh-CN': '免费反应游戏', 'zh-TW': '免費反應遊戲', es: 'Juego de reflejos gratis', th: 'เกมฝึกปฏิกิริยาฟรี' },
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
      en: '3D Hologram Photocard · Neon Sign · GLB Lighting Studio',
      ja: '3Dホログラムフォトカード・ネオン文字・GLBライティングスタジオ',
      'zh-CN': '3D 全息小卡 · 霓虹文字 · GLB 灯光工作室',
      'zh-TW': '3D 全息小卡 · 霓虹文字 · GLB 燈光工作室',
      es: 'Estudio de luz: fotocards holográficas 3D, letreros de neón y GLB',
      th: 'สตูดิโอแสง: การ์ดโฮโลแกรม 3D · ตัวอักษรนีออน · GLB'
    },
    desc: {
      ko: '사진을 넣으면 각도마다 무지개로 빛나는 홀로그램 포토카드·아크릴 키링, 글자를 넣으면 번쩍이는 3D 네온사인, .glb 모델은 조명·색감 테스트까지. 회전·스윙 움직임과 파티클, PNG·JPG·영상·GLB 저장, 전부 기기 안에서 무료.',
      en: 'A photo becomes a rainbow-shifting hologram card or acrylic keyring, a word becomes a glowing 3D neon sign, and a .glb becomes a lighting test. Spin or swing motion, particles, PNG · JPG · video · GLB export — all free and on your device.',
      ja: '写真を入れると角度ごとに虹色に光るホログラムフォトカード・アクリルキーホルダー、文字を入れるとひらめく3Dネオンサイン、.glbモデルはライティング・色味テストまで。回転・スイングの動きとパーティクル、PNG・JPG・動画・GLB保存、すべて端末内で無料。',
      'zh-CN': '放入照片就得到随角度闪出彩虹光的全息小卡·亚克力钥匙扣，放入文字就得到闪烁的 3D 霓虹招牌，.glb 模型还能测试灯光与色彩。旋转·摆动动画和粒子，支持保存 PNG·JPG·视频·GLB，全部在设备内完成，免费。',
      'zh-TW': '放入照片就得到隨角度閃出彩虹光的全息小卡·壓克力鑰匙圈，放入文字就得到閃爍的 3D 霓虹招牌，.glb 模型還能測試燈光與色彩。旋轉·擺動動畫和粒子，支援儲存 PNG·JPG·影片·GLB，全部在裝置內完成，免費。',
      es: 'Una foto se vuelve una tarjeta holográfica que cambia de color con el ángulo o un llavero de acrílico; una palabra se vuelve un letrero de neón 3D brillante; un .glb, una prueba de luz. Movimiento de giro o balanceo, partículas y exportación a PNG · JPG · vídeo · GLB, gratis y todo en tu dispositivo.',
      th: 'ใส่รูปแล้วได้การ์ดโฮโลแกรมหรือพวงกุญแจอะคริลิกที่เปล่งสีรุ้งตามมุมมอง ใส่ข้อความแล้วได้ป้ายนีออน 3D เรืองแสง โมเดล .glb ทดสอบแสงและสีได้ การเคลื่อนไหวแบบหมุนหรือแกว่ง อนุภาค บันทึก PNG·JPG·วิดีโอ·GLB ทั้งหมดทำในเครื่อง ฟรี'
    },
    href: 'tools/three-lighting-studio.html',
    tag: { ko: '3D 도구', en: '3D Tool', ja: '3Dツール', 'zh-CN': '3D工具', 'zh-TW': '3D工具', es: 'Herramienta 3D', th: 'เครื่องมือ 3D' },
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
      en: 'Served with Divorce Papers, What’s Your Move? The Remarried Empress Character Test',
      ja: '離婚通告を受けた、わたしの選択は？『再婚皇后』キャラクターテスト',
      'zh-CN': '收到离婚通知，我的选择是？《再婚皇后》角色测试',
      'zh-TW': '收到離婚通知，我的選擇是？《再婚皇后》角色測試',
      es: 'Te llega el divorcio, ¿qué haces? Test de personaje de «La emperatriz que se volvió a casar»',
      th: 'ได้รับใบหย่า แล้วคุณจะเลือกอะไร? แบบทดสอบตัวละคร “The Remarried Empress”'
    },
    desc: {
      ko: '궁정 정치·로맨스·위기 대처 12문항. 나비에·하인리·소비에슈·라스타·에르기·카우프만 중 나와 닮은 캐릭터와 강점·주의점·궁합까지, 약 2분.',
      en: 'Twelve court, romance and crisis scenes — find out whether you are Navier, Heinrey, Sovieshu, Rashta, Ergy or Kaufmann, with strengths, watch-outs and matches.',
      ja: '宮廷政治・ロマンス・危機対応の12問。ナビエ・ハインリー・ソビエシュ・ラスター・エルギ・カウフマンのうち、自分に似たキャラクターと強み・注意点・相性まで、約2分。',
      'zh-CN': '宫廷政治、浪漫、危机应对 12 题。从娜菲尔、海因里、索维舒、拉斯塔、埃尔吉、考夫曼中找出与你相像的角色，还有优点、注意点和搭配，约 2 分钟。',
      'zh-TW': '宮廷政治、浪漫、危機應對 12 題。從娜菲爾、海因里、索維舒、拉斯塔、埃爾吉、考夫曼中找出與你相像的角色，還有優點、注意點和搭配，約 2 分鐘。',
      es: 'Doce escenas de corte, romance y crisis: descubre si eres Navier, Heinrey, Sovieshu, Rashta, Ergy o Kaufmann, con fortalezas, avisos y afinidades. Unos dos minutos.',
      th: 'คำถาม 12 ข้อเรื่องการเมืองในวัง ความรัก และการรับมือวิกฤต ดูว่าคุณเหมือนใครในนาเวียร์ ไฮน์เรย์ โซเวียชู ราชต้า เออร์กี หรือคอฟมันน์ พร้อมจุดแข็ง จุดระวัง และคู่ที่เข้ากัน ใช้เวลา 2 นาที'
    },
    href: 'tests/remarried-empress-test.html',
    tag: { ko: '캐릭터 테스트', en: 'Character Test', ja: 'キャラクターテスト', 'zh-CN': '角色测试', 'zh-TW': '角色測試', es: 'Test de personaje', th: 'แบบทดสอบตัวละคร' },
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
      en: '6-axis personality test — 64 types, six percentages, free',
      ja: '6軸性格タイプ深掘りテスト — 無料の最新性格タイプ検査、64タイプ',
      'zh-CN': '六轴性格类型深度测试 — 免费最新性格测试，64 种类型',
      'zh-TW': '六軸性格類型深度測試 — 免費最新性格測驗，64 種類型',
      es: 'Test profundo de personalidad de 6 ejes — 64 tipos, seis porcentajes, gratis',
      th: 'แบบทดสอบบุคลิกภาพเชิงลึก 6 แกน — 64 ประเภท ฟรี'
    },
    desc: {
      ko: '전통 4축에 자신감(A/O)과 감정 온도(H/C)를 더한 36문항 검사. 6축 퍼센트 게이지와 심층·연애·직업 리포트까지 2분 만에, 100% 무료.',
      en: 'Thirty-six questions on top of the classic four axes, plus confidence and emotional temperature. Six gauges and deep, love and work reports in two minutes.',
      ja: '伝統的な4軸に自信（A/O）と感情温度（H/C）を加えた36問の検査。6軸のパーセントゲージと深掘り・恋愛・職業レポートまで2分で、100%無料。',
      'zh-CN': '在传统四轴之上加入自信（A/O）和情绪温度（H/C）的 36 题测试。六轴百分比进度条与深度、恋爱、职业报告，2 分钟完成，100% 免费。',
      'zh-TW': '在傳統四軸之上加入自信（A/O）和情緒溫度（H/C）的 36 題測試。六軸百分比進度條與深度、戀愛、職業報告，2 分鐘完成，100% 免費。',
      es: 'Treinta y seis preguntas sobre los cuatro ejes clásicos más confianza y temperatura emocional. Seis barras y reportes profundo, de amor y de trabajo en dos minutos.',
      th: 'คำถาม 36 ข้อบนแกนพื้นฐานสี่แกน บวกความมั่นใจ (A/O) และอุณหภูมิอารมณ์ (H/C) ได้เกจ 6 แกน พร้อมรายงานเชิงลึก ความรัก และการงาน ภายใน 2 นาที ฟรี 100%'
    },
    href: 'tests/mbti-6axis-test.html',
    tag: { ko: '심리테스트', en: 'Personality Test', ja: '心理テスト', 'zh-CN': '心理测试', 'zh-TW': '心理測驗', es: 'Test de personalidad', th: 'แบบทดสอบจิตวิทยา' },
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
      en: '“Remarried Empress” on Disney+ — a 10-episode review of the live-action adaptation',
      ja: '『再婚皇后』10話一気見レビュー — Disney+実写化、どこまで原作どおりだったか',
      'zh-CN': '《再婚皇后》10 集一口气看完的剧评 — Disney+ 真人版到底有多还原原著',
      'zh-TW': '《再婚皇后》10 集一口氣看完的劇評 — Disney+ 真人版到底有多還原原著',
      es: '«La emperatriz que se volvió a casar» en Disney+ — reseña de los 10 episodios de la adaptación real',
      th: 'รีวิว “The Remarried Empress” ฉบับคนดูจบ 10 ตอน — ฉบับคนแสดงของ Disney+ เหมือนต้นฉบับแค่ไหน'
    },
    desc: {
      ko: '마지막 10화까지 다 보고 쓴 후기. 신민아·주지훈·이종석·이세영 네 사람의 관계, 원작과 달라진 지점, 호불호가 갈린 이유를 정리했습니다.',
      en: 'A complete-series review after the finale: the four leads, what changed from the webtoon, and why reactions split so sharply.',
      ja: '最終話まで見終えて書いたレビュー。シン・ミナ・チュ・ジフン・イ・ジョンソク・イ・セヨン、4人の関係、原作と変わった点、好き嫌いが分かれた理由をまとめました。',
      'zh-CN': '看完最后一集第 10 集后写的剧评。申敏儿·朱智勋·李钟硕·李世荣四人的关系、与原著不同的地方，以及口碑两极分化的原因都整理在这里。',
      'zh-TW': '看完最後一集第 10 集後寫的劇評。申敏兒·朱智勳·李鍾碩·李世榮四人的關係、與原著不同的地方，以及口碑兩極分化的原因都整理在這裡。',
      es: 'Reseña escrita tras el final: la relación entre los cuatro protagonistas, qué cambió respecto al webtoon y por qué las opiniones se dividieron tanto.',
      th: 'รีวิวที่เขียนหลังดูจบตอนสุดท้าย ความสัมพันธ์ของสี่ตัวเอก ทั้ง ชินมินอา จูจีฮุน อีจงซอก อีเซยอง จุดที่ต่างจากต้นฉบับ และเหตุผลที่คำวิจารณ์แบ่งฝักแบ่งฝ่าย'
    },
    href: 'articles/remarried-empress-review.html',
    tag: { ko: '드라마 리뷰', en: 'Drama Review', ja: 'ドラマレビュー', 'zh-CN': '剧集剧评', 'zh-TW': '劇集劇評', es: 'Reseña de serie', th: 'รีวิวซีรีส์' },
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
      en: 'Koong 3D Runway',
      ja: 'クンイ 3Dステージ — KOONG 3D RUNWAY',
      'zh-CN': '空空 3D 舞台 — KOONG 3D RUNWAY',
      'zh-TW': '空空 3D 舞台 — KOONG 3D RUNWAY',
      es: 'Escenario 3D de Koong — KOONG 3D RUNWAY',
      th: 'เวที 3D ของคุง — KOONG 3D RUNWAY'
    },
    desc: {
      ko: '손가락으로 돌리는 3D 런웨이 쇼케이스. 네 가지 조명 테마와 양옆 런웨이 영상, 내 음악까지 바꿔 볼 수 있습니다.',
      en: 'An interactive 3D runway you turn by hand — four lighting moods, moving showcase screens, and your own music.',
      ja: '指で回せる3Dランウェイショーケース。4つのライティングテーマと両脇のランウェイ映像、自分の音楽まで変えられます。',
      'zh-CN': '用手指转动的 3D 秀场展示。四种灯光主题、两侧的秀场视频，连自己的音乐都能换。',
      'zh-TW': '用手指轉動的 3D 秀場展示。四種燈光主題、兩側的秀場影片，連自己的音樂都能換。',
      es: 'Una pasarela 3D que giras con el dedo: cuatro ambientes de luz, pantallas de pasarela en movimiento y tu propia música.',
      th: 'แสดงรันเวย์ 3D ที่หมุนด้วยนิ้วได้ ธีมแสงสี่แบบ วิดีโอรันเวย์สองข้าง และเปลี่ยนเพลงของคุณเองได้'
    },
    href: 'games/koong-3d-runway.html',
    tag: { ko: '3D 쇼케이스', en: '3D Showcase', ja: '3Dショーケース', 'zh-CN': '3D 展示', 'zh-TW': '3D 展示', es: 'Escaparate 3D', th: 'โชว์เคส 3D' },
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
      en: 'Koong Game — Runway Rhythm',
      ja: 'クンイゲーム — ランウェイリズム',
      'zh-CN': '空空游戏 — 秀场节奏',
      'zh-TW': '空空遊戲 — 秀場節奏',
      es: 'Juego Koong — Runway Rhythm',
      th: 'เกมคุง — จังหวะรันเวย์'
    },
    desc: {
      ko: '음악을 넣으면 비트를 스스로 분석해 3D 런웨이에 노트가 떨어지는 4레인 리듬게임. 설치 없이 브라우저에서 바로, 내 음악으로도 플레이.',
      en: 'A four-lane 3D rhythm game that analyses any track you drop in. Play in the browser with no install, on phones and desktops.',
      ja: '音楽を入れるとビートを自分で解析し、3Dランウェイにノーツが落ちてくる4レーンのリズムゲーム。インストールなしでブラウザからすぐ、自分の音楽でもプレイ。',
      'zh-CN': '放入音乐就会自动分析节拍、音符落在 3D 秀场上的四轨节奏游戏。无需安装，浏览器打开即玩，还能用自己的音乐。',
      'zh-TW': '放入音樂就會自動分析節拍、音符落在 3D 秀場上的四軌節奏遊戲。無需安裝，瀏覽器打開即玩，還能用自己的音樂。',
      es: 'Un juego de ritmo de cuatro carriles que analiza cualquier pista que sueltes y hace caer notas sobre una pasarela 3D. Juega en el navegador, sin instalar, en móvil y escritorio.',
      th: 'เกมจังหวะสี่เลนที่ใส่วงเพลงเข้าไปแล้วจะวิเคราะห์จังหวะเอง แล้วโน้ตจะร่วงลงบนรันเวย์ 3D เล่นได้ทันทีในเบราว์เซอร์ไม่ต้องติดตั้ง และใช้เพลงของคุณเองได้'
    },
    href: 'games/pickle-gakoongi-rhythm.html',
    tag: { ko: '무료 리듬게임', en: 'Free Rhythm Game', ja: '無料リズムゲーム', 'zh-CN': '免费节奏游戏', 'zh-TW': '免費節奏遊戲', es: 'Juego de ritmo gratis', th: 'เกมจังหวะฟรี' },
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
      en: 'What kind of creator or leader are you?',
      ja: 'わたしはどんなクリエイター・リーダータイプ？',
      'zh-CN': '我是哪种创作者·领导者类型？',
      'zh-TW': '我是哪種創作者·領導者類型？',
      es: '¿Qué tipo de creador o líder eres?',
      th: 'คุณเป็นครีเอเตอร์หรือผู้นำแบบไหน?'
    },
    desc: {
      ko: '10문항으로 알아보는 AI 시대 성향 & 무드 테스트. 결과 6가지 유형에 강점·주의점·궁합까지 담았습니다.',
      en: 'A 10-question personality check for the AI era — six types, each with strengths, watch-outs and complementary partners.',
      ja: '10問でわかるAI時代の性向＆ムードテスト。結果は6タイプ、強み・注意点・相性まで。',
      'zh-CN': '10 道题测出 AI 时代的性格与气质。结果包含 6 种类型，以及优点、注意点和搭配。',
      'zh-TW': '10 道題測出 AI 時代的性格與氣質。結果包含 6 種類型，以及優點、注意點和搭配。',
      es: 'Un chequeo de personalidad de 10 preguntas para la era de la IA: seis tipos, cada uno con fortalezas, avisos y parejas complementarias.',
      th: 'แบบทดสอบบุคลิกและมู้ดในยุค AI 10 ข้อ ได้ผลลัพธ์ 6 ประเภท พร้อมจุดแข็ง จุดระวัง และคู่ที่เข้ากัน'
    },
    href: 'tests/ai-persona-test.html',
    tag: { ko: '심리테스트', en: 'Personality Test', ja: '心理テスト', 'zh-CN': '心理测试', 'zh-TW': '心理測驗', es: 'Test de personalidad', th: 'แบบทดสอบจิตวิทยา' },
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
      en: '“A Brief History of Intelligence” — five breakthroughs, read through AI',
      ja: '『知能の起源』レビュー — 脳の5つの革新をAIの目で読む',
      'zh-CN': '《智能的起源》书评 — 用 AI 的眼睛读懂大脑的五次革新',
      'zh-TW': '《智能的起源》書評 — 用 AI 的眼睛讀懂大腦的五次革新',
      es: '«Una breve historia de la inteligencia» — cinco avances del cerebro leídos desde la IA',
      th: 'รีวิว “A Brief History of Intelligence” — อ่านวิวัฒนาการสมองห้าครั้งด้วยสายตา AI'
    },
    desc: {
      ko: '맥스 베넷 『지능의 기원』(더퀘스트)을 끝까지 읽고 남은 것. 536쪽을 얇게 만드는 다섯 장면과, 우리가 왜 이 책을 지금 읽어야 하는지.',
      en: 'Notes after finishing Max Bennett’s 536-page book: the five scenes worth underlining, and why it reads differently in the AI era.',
      ja: 'マックス・ベネット『知能の起源』を最後まで読み終えて残ったもの。536ページを薄くする5つの場面と、今この本を読むべき理由。',
      'zh-CN': '读完麦克斯·贝内特《智能的起源》后留下的东西。让 536 页变薄的五个场景，以及为什么我们现在就该读这本书。',
      'zh-TW': '讀完麥克斯·貝內特《智能的起源》後留下的東西。讓 536 頁變薄的五個場景，以及為什麼我們現在就該讀這本書。',
      es: 'Notas tras terminar el libro de 536 páginas de Max Bennett: las cinco escenas que vale la pena subrayar y por qué se lee distinto en la era de la IA.',
      th: 'บันทึกหลังอ่านหนังสือ 536 หน้าของ Max Bennett จบ: ห้าฉากที่ควรขีดเส้นใต้ และทำไมเราควรอ่านเล่มนี้ตอนนี้'
    },
    href: 'articles/intelligence-origin-review.html',
    tag: { ko: '책 리뷰', en: 'Book Review', ja: '書評', 'zh-CN': '书评', 'zh-TW': '書評', es: 'Reseña de libro', th: 'รีวิวหนังสือ' },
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
      en: 'The AI music market now and next: how much money is actually moving',
      ja: 'AI音楽の現在と未来の市場、いったいどれだけのお金が動いているのか',
      'zh-CN': 'AI 音乐现在与未来的市场，到底有多少钱在流动',
      'zh-TW': 'AI 音樂現在與未來的市場，到底有多少錢在流動',
      es: 'El mercado de la música con IA ahora y en el futuro: cuánto dinero se mueve de verdad',
      th: 'ตลาดเพลง AI ทั้งปัจจุบันและอนาคต มีเงินหมุนเวียนอยู่เท่าไหร่กันแน่'
    },
    desc: {
      ko: '그랜드뷰리서치·CISAC·골드미디어 리서치로 본 AI 음악 시장. 2026년 10억 2,670만 달러에서 2033년 39억 3,020만 달러, 2028년 산출물 가치 160억 유로. 돈이 어디서 나오고 창작자 몫은 얼마나 위험한지 정리했습니다.',
      en: 'A $1.03 billion tools market in 2026 growing to $3.93 billion by 2033, and €16 billion of AI music output in 2028 — plus the €4 billion of creators’ income at risk.',
      ja: 'グランドビューリサーチ・CISAC・ゴールドメディアリサーチで見るAI音楽市場。2026年の10億2,670万ドルから2033年の39億3,020万ドル、2028年の生成物価値は160億ユーロ。お金がどこから来て、クリエイターの取り分がどれだけ危ういのかをまとめました。',
      'zh-CN': '用 Grand View Research、CISAC 与 Goldmedia Research 看 AI 音乐市场。从 2026 年的 10 亿 2,670 万美元到 2033 年的 39 亿 3,020 万美元，2028 年产出价值 160 亿欧元。钱从哪里来、创作者的那一份有多危险，都整理在这里。',
      'zh-TW': '用 Grand View Research、CISAC 與 Goldmedia Research 看 AI 音樂市場。從 2026 年的 10 億 2,670 萬美元到 2033 年的 39 億 3,020 萬美元，2028 年產出價值 160 億歐元。錢從哪裡來、創作者的那一份有多危險，都整理在這裡。',
      es: 'Un mercado de herramientas de 1.030 millones de dólares en 2026 que crece hasta 3.930 millones en 2033, y 16.000 millones de euros de música generada por IA en 2028 — además de los 4.000 millones en ingresos de creadores en riesgo.',
      th: 'ตลาดเครื่องมือ AI มูลค่า 1.03 พันล้านดอลลาร์ในปี 2026 เติบโตเป็น 3.93 พันล้านดอลลาร์ในปี 2033 และผลงานเพลง AI มีมูลค่า 16,000 ล้านยูโรในปี 2028 — พร้อมรายได้ของครีเอเตอร์ราว 4,000 ล้านยูโรที่เสี่ยงหายไป'
    },
    href: 'articles/ai-music-market-future.html',
    tag: { ko: '시장 분석', en: 'Market Analysis', ja: '市場分析', 'zh-CN': '市场分析', 'zh-TW': '市場分析', es: 'Análisis de mercado', th: 'วิเคราะห์ตลาด' },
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
      en: 'AI music and visuals in 2026: a five-minute primer',
      ja: '初心者でも5分でわかるAI音楽・ビジュアル制作トレンド',
      'zh-CN': '新手 5 分钟也能看懂的 AI 音乐·视觉制作趋势',
      'zh-TW': '新手 5 分鐘也能看懂的 AI 音樂·視覺製作趨勢',
      es: 'Música y visuales con IA en 2026: una guía de cinco minutos para principiantes',
      th: 'แนวโน้มการทำเพลงและภาพด้วย AI ที่มือใหม่เข้าใจได้ใน 5 นาที'
    },
    desc: {
      ko: 'AI 음악 생성은 어떤 원리로 동작하고, 프롬프트·마스터링·유통·영상 결합은 어떻게 하는지 한 번에 정리했습니다.',
      en: 'How AI music generation actually works, plus prompting, loudness, distribution and pairing it with video — in one guide.',
      ja: 'AI音楽生成はどんな仕組みで動き、プロンプト・マスタリング・配信・映像との組み合わせはどうやるのかを一度にまとめました。',
      'zh-CN': 'AI 音乐生成按什么原理运作，提示词、母带、发行和与视频的结合怎么做，一次整理清楚。',
      'zh-TW': 'AI 音樂生成按什麼原理運作，提示詞、母帶、發行和與影片的結合怎麼做，一次整理清楚。',
      es: 'Cómo funciona de verdad la generación de música con IA, más prompting, sonoridad, distribución y cómo combinarla con vídeo, en una sola guía.',
      th: 'เพลงที่สร้างด้วย AI ทำงานอย่างไร พร้อมพรอมป์ต์ การมาสเตอร์ การเผยแพร่ และการผสานกับวิดีโอ สรุปไว้ในคู่มือเดียว'
    },
    href: 'articles/ai-music-guide.html',
    tag: { ko: '가이드', en: 'Guide', ja: 'ガイド', 'zh-CN': '指南', 'zh-TW': '指南', es: 'Guía', th: 'คู่มือ' },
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
      en: 'How browser 3D games work — with no install at all',
      ja: 'インストールなしでWebで楽しむ3Dインタラクティブゲームの仕組み',
      'zh-CN': '无需安装、在网页上游玩的 3D 互动游戏原理',
      'zh-TW': '無需安裝、在網頁上游玩的 3D 互動遊戲原理',
      es: 'Cómo funcionan los juegos 3D en el navegador, sin instalar nada',
      th: 'หลักการของเกม 3D แบบอินเทอร์แอกทีฟบนเว็บที่เล่นได้โดยไม่ต้องติดตั้ง'
    },
    desc: {
      ko: 'WebGL부터 판정 타이밍, 오디오 분석, 모바일 성능 최적화까지 — 브라우저 3D 게임이 돌아가는 방식을 쉽게 풀었습니다.',
      en: 'From WebGL and hit timing to audio analysis and mobile optimisation — the mechanics behind a browser 3D game.',
      ja: 'WebGLから判定タイミング、オーディオ解析、モバイル性能の最適化まで — ブラウザ3Dゲームが動く仕組みをやさしく解きました。',
      'zh-CN': '从 WebGL 到判定时机、音频分析、移动端性能优化 — 用通俗的语言讲清浏览器 3D 游戏的运作方式。',
      'zh-TW': '從 WebGL 到判定時機、音訊分析、行動裝置效能最佳化 — 用淺顯的語言講清瀏覽器 3D 遊戲的運作方式。',
      es: 'De WebGL y el timing de los toques al análisis de audio y la optimización en móvil: la mecánica detrás de un juego 3D de navegador.',
      th: 'ตั้งแต่ WebGL จังหวะตัดสิน การวิเคราะห์เสียง ไปจนถึงการปรับแต่งประสิทธิภาพบนมือถือ — อธิบายกลไกของเกม 3D บนเบราว์เซอร์ให้เข้าใจง่าย'
    },
    href: 'articles/3d-web-guide.html',
    tag: { ko: '가이드', en: 'Guide', ja: 'ガイド', 'zh-CN': '指南', 'zh-TW': '指南', es: 'Guía', th: 'คู่มือ' },
    meta: [
      { ko: '약 9분', en: '9 min' },
      { ko: 'WebGL', en: 'WebGL' },
      { ko: '3D 게임', en: '3D games' }
    ],
    date: '2026-11-26'
  }
];
