/* =====================================================================
   별깨비 EPS-TOPIK — Demo v5 (Tagalog-first UI + easy English)
   Independent demo logic. Does NOT load or modify the live vocab app.
   - 100% Tagalog (main) + easy English (secondary) UI
   - Korean only for learning targets (words, examples, grammar forms, quiz options)
   - Detailed grammar card + Teacher speech bubble on wrong answers
   - Masked full-class ranking + Saturday Review / Sunday Weekly Exam
   ===================================================================== */
(function () {
  'use strict';

  function $(id) { return document.getElementById(id); }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function shuffleArr(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  /* =====================================================================
     DATA · Linggo 1, Araw 1–5 (25 salita bawat araw = 125 salita)
     ===================================================================== */
  const DAY1_WORDS = [
    { korean: '작업하다', pronunciation: 'ja-geop-ha-da', english: 'to work; to perform a task', tagalog: 'magtrabaho; gumawa ng trabaho', pos: '동사', example_ko: '현장에서 작업할 때는 안전모를 꼭 착용해야 합니다.', example_en: 'When working at the site, you must always wear a safety helmet.' },
    { korean: '착용하다', pronunciation: 'cha-gyong-ha-da', english: 'to wear (safety gear, uniform, accessories)', tagalog: 'magsuot (ng safety gear o uniporme)', pos: '동사', example_ko: '보안경을 착용하지 않으면 작업장에 들어갈 수 없습니다.', example_en: 'You cannot enter the workplace without wearing safety glasses.' },
    { korean: '작동하다', pronunciation: 'jak-dong-ha-da', english: 'to operate; to run (of a machine)', tagalog: 'gumana; umandar', pos: '동사', example_ko: '이 기계는 빨간 버튼을 누르면 작동합니다.', example_en: 'This machine runs when you press the red button.' },
    { korean: '점검하다', pronunciation: 'jeom-geom-ha-da', english: 'to inspect; to check', tagalog: 'mag-inspeksyon; suriin', pos: '동사', example_ko: '작업을 시작하기 전에 기계를 꼼꼼히 점검하세요.', example_en: 'Inspect the machine thoroughly before starting work.' },
    { korean: '조심하다', pronunciation: 'jo-sim-ha-da', english: 'to be careful; to watch out', tagalog: 'mag-ingat', pos: '동사', example_ko: '바닥이 미끄러우니 조심하세요.', example_en: 'The floor is slippery, so please be careful.' },
    { korean: '금지하다', pronunciation: 'geum-ji-ha-da', english: 'to prohibit; to forbid', tagalog: 'ipagbawal', pos: '동사', example_ko: '작업장 안에서 흡연을 금지합니다.', example_en: 'Smoking is prohibited in the workplace.' },
    { korean: '확인하다', pronunciation: 'hwa-gin-ha-da', english: 'to check; to confirm; to verify', tagalog: 'tiyakin; suriin; kumpirmahin', pos: '동사', example_ko: '출입하기 전에 신분증을 확인하세요.', example_en: 'Check your ID before entering.' },
    { korean: '보고하다', pronunciation: 'bo-go-ha-da', english: 'to report', tagalog: 'iulat; mag-report', pos: '동사', example_ko: '사고가 나면 바로 관리자에게 보고하세요.', example_en: 'If an accident happens, report it to the manager right away.' },
    { korean: '지시하다', pronunciation: 'ji-si-ha-da', english: 'to instruct; to order; to direct', tagalog: 'mag-utos; magbigay ng tagubilin', pos: '동사', example_ko: '관리자가 작업 순서를 지시했습니다.', example_en: 'The manager instructed us on the order of work.' },
    { korean: '준비하다', pronunciation: 'jun-bi-ha-da', english: 'to prepare; to get ready', tagalog: 'maghanda; ihanda', pos: '동사', example_ko: '작업 도구를 미리 준비하세요.', example_en: 'Prepare your work tools in advance.' },
    { korean: '정리하다', pronunciation: 'jeong-ni-ha-da', english: 'to tidy up; to organize; to clear away', tagalog: 'mag-ayos; magligpit', pos: '동사', example_ko: '작업이 끝나면 주변을 깨끗이 정리하세요.', example_en: 'When work is finished, clean and tidy up the area.' },
    { korean: '교체하다', pronunciation: 'gyo-che-ha-da', english: 'to replace; to swap', tagalog: 'palitan', pos: '동사', example_ko: '오래된 부품은 새것으로 교체하세요.', example_en: 'Replace old parts with new ones.' },
    { korean: '수리하다', pronunciation: 'su-ri-ha-da', english: 'to repair; to fix', tagalog: 'magkumpuni; ayusin', pos: '동사', example_ko: '고장 난 기계를 수리했습니다.', example_en: 'We repaired the broken machine.' },
    { korean: '설치하다', pronunciation: 'seol-chi-ha-da', english: 'to install; to set up', tagalog: 'mag-install; maglagay', pos: '동사', example_ko: '출입구에 안전 표지판을 설치하세요.', example_en: 'Install a safety sign at the entrance.' },
    { korean: '운반하다', pronunciation: 'un-ban-ha-da', english: 'to carry; to transport', tagalog: 'maghakot; magdala', pos: '동사', example_ko: '무거운 상자는 지게차로 운반합니다.', example_en: 'Heavy boxes are transported by forklift.' },
    { korean: '보관하다', pronunciation: 'bo-gwan-ha-da', english: 'to store; to keep (safe)', tagalog: 'mag-imbak; itago', pos: '동사', example_ko: '화학 약품은 서늘한 곳에 보관하세요.', example_en: 'Store chemicals in a cool place.' },
    { korean: '사용하다', pronunciation: 'sa-yong-ha-da', english: 'to use', tagalog: 'gamitin', pos: '동사', example_ko: '이 장비는 허가를 받은 사람만 사용할 수 있습니다.', example_en: 'Only authorized people may use this equipment.' },
    { korean: '지키다', pronunciation: 'ji-ki-da', english: 'to keep; to follow; to obey (rules, time, promises)', tagalog: 'sundin; tumupad', pos: '동사', example_ko: '안전수칙을 반드시 지키세요.', example_en: 'Always follow the safety rules.' },
    { korean: '멈추다', pronunciation: 'meom-chu-da', english: 'to stop; to halt', tagalog: 'huminto; ihinto', pos: '동사', example_ko: '기계 소리가 이상하면 작업을 즉시 멈추세요.', example_en: 'If the machine sounds strange, stop work immediately.' },
    { korean: '시작하다', pronunciation: 'si-jak-ha-da', english: 'to start; to begin', tagalog: 'magsimula; simulan', pos: '동사', example_ko: '오전 8시에 작업을 시작합니다.', example_en: 'Work starts at 8 a.m.' },
    { korean: '끝내다', pronunciation: 'kkeun-nae-da', english: 'to finish; to complete (something)', tagalog: 'tapusin', pos: '동사', example_ko: '오늘 작업을 5시에 끝냈습니다.', example_en: 'We finished today\u2019s work at 5 o\u2019clock.' },
    { korean: '전달하다', pronunciation: 'jeon-dal-ha-da', english: 'to deliver; to pass on (a message or document)', tagalog: 'ihatid; ipaabot; ipasa', pos: '동사', example_ko: '이 서류를 관리자에게 전달하세요.', example_en: 'Please pass this document to the manager.' },
    { korean: '기록하다', pronunciation: 'gi-ro-ka-da', english: 'to record; to write down', tagalog: 'itala; isulat', pos: '동사', example_ko: '점검 결과를 장부에 기록하세요.', example_en: 'Record the inspection results in the logbook.' },
    { korean: '연락하다', pronunciation: 'yeol-la-ka-da', english: 'to contact; to get in touch', tagalog: 'makipag-ugnayan; tumawag; mag-text', pos: '동사', example_ko: '문제가 생기면 바로 팀장에게 연락하세요.', example_en: 'If a problem comes up, contact the team leader right away.' },
    { korean: '버리다', pronunciation: 'beo-ri-da', english: 'to throw away; to discard', tagalog: 'itapon; magtapon', pos: '동사', example_ko: '쓰레기는 지정된 곳에 버리세요.', example_en: 'Throw away trash in the designated place.' }
  ];

  /* Compact word tuple: [korean, pronunciation, tagalog, english, pos, example_ko, example_en] */
  function W(a) {
    return { korean: a[0], pronunciation: a[1], tagalog: a[2], english: a[3], pos: a[4], example_ko: a[5], example_en: a[6] };
  }

  const DAY2_WORDS = [
    ['안전모', 'an-jeon-mo', 'helmet na pangkaligtasan (safety helmet)', 'safety helmet (hard hat)', '명사', '안전모를 꼭 쓰세요.', 'Always wear your safety helmet.'],
    ['장갑', 'jang-gap', 'guwantes', 'gloves', '명사', '장갑을 꼭 끼세요.', 'Always put on your gloves.'],
    ['안전화', 'an-jeon-hwa', 'sapatos na pangkaligtasan', 'safety shoes', '명사', '안전화를 신으세요.', 'Put on your safety shoes.'],
    ['안전벨트', 'an-jeon-bel-teu', 'sinturon na pangkaligtasan', 'safety belt', '명사', '안전벨트를 매세요.', 'Fasten your safety belt.'],
    ['공장', 'gong-jang', 'pabrika', 'factory', '명사', '이 공장에서 일해요.', 'I work at this factory.'],
    ['작업장', 'ja-geop-jang', 'lugar ng trabaho', 'workplace', '명사', '작업장에 들어가면 안전모를 써요.', 'When you enter the workplace, you wear a safety helmet.'],
    ['관리자', 'gwan-li-ja', 'tagapamahala', 'manager', '명사', '관리자에게 보고하세요.', 'Report to the manager.'],
    ['팀장', 'tim-jang', 'pinuno ng koponan', 'team leader', '명사', '팀장님이 지시했어요.', 'The team leader gave instructions.'],
    ['기계', 'gi-gye', 'makina', 'machine', '명사', '이 기계는 작동해요.', 'This machine operates.'],
    ['부품', 'bu-pum', 'piyesa', 'part', '명사', '부품을 교체하세요.', 'Replace the part.'],
    ['도구', 'do-gu', 'kasangkapan', 'tool', '명사', '도구를 정리하세요.', 'Put the tools away.'],
    ['서류', 'seo-ryu', 'mga dokumento', 'documents', '명사', '서류를 전달하세요.', 'Pass the documents along.'],
    ['신분증', 'sin-bun-jeung', 'ID', 'ID card', '명사', '신분증을 보여 주세요.', 'Please show your ID.'],
    ['출입구', 'chul-ip-gu', 'pasukan', 'entrance', '명사', '출입구에 표지판이 있어요.', 'There is a sign at the entrance.'],
    ['표지판', 'pyo-ji-pan', 'karatula', 'sign', '명사', '표지판을 잘 보세요.', 'Look carefully at the sign.'],
    ['소화기', 'so-hwa-gi', 'pamatay-sunog', 'fire extinguisher', '명사', '소화기는 비상구 옆에 있어요.', 'The fire extinguisher is next to the emergency exit.'],
    ['비상구', 'bi-sang-gu', 'emergency exit', 'emergency exit', '명사', '비상구는 저쪽이에요.', 'The emergency exit is over there.'],
    ['휴게실', 'hyu-ge-sil', 'silid-pahingahan', 'break room', '명사', '휴게실에서 쉬어요.', 'I rest in the break room.'],
    ['화장실', 'hwa-jang-sil', 'banyo', 'restroom', '명사', '화장실이 어디예요?', 'Where is the restroom?'],
    ['사무실', 'sa-mu-sil', 'opisina', 'office', '명사', '사무실은 2층이에요.', 'The office is on the second floor.'],
    ['창고', 'chang-go', 'bodega', 'warehouse', '명사', '상자는 창고에 있어요.', 'The boxes are in the warehouse.'],
    ['지게차', 'ji-ge-cha', 'forklift', 'forklift', '명사', '지게차로 상자를 운반해요.', 'We move boxes with a forklift.'],
    ['상자', 'sang-ja', 'kahon', 'box', '명사', '이 상자는 무거워요.', 'This box is heavy.'],
    ['작업복', 'ja-geop-bok', 'damit sa trabaho', 'work clothes', '명사', '작업복을 갈아입으세요.', 'Change into your work clothes.'],
    ['안전수칙', 'an-jeon-su-chik', 'mga tuntunin sa kaligtasan', 'safety rules', '명사', '안전수칙을 지키세요.', 'Follow the safety rules.']
  ].map(W);

  const DAY3_WORDS = [
    ['집', 'jip', 'bahay', 'house', '명사', '집에 있어요.', 'I am at home.'],
    ['회사', 'hoe-sa', 'kompanya', 'company', '명사', '회사가 멀어요.', 'The company is far.'],
    ['식당', 'sik-dang', 'kainan', 'restaurant', '명사', '식당에 사람이 많아요.', 'There are many people at the restaurant.'],
    ['매점', 'mae-jeom', 'tindahan sa loob', 'snack shop', '명사', '매점이 어디 있어요?', 'Where is the snack shop?'],
    ['병원', 'byeong-won', 'ospital', 'hospital', '명사', '병원이 가까워요.', 'The hospital is close.'],
    ['은행', 'eun-haeng', 'bangko', 'bank', '명사', '은행이 시청 앞에 있어요.', 'The bank is in front of city hall.'],
    ['시장', 'si-jang', 'palengke', 'market', '명사', '시장에 과일이 많아요.', 'There are many fruits at the market.'],
    ['버스', 'beo-seu', 'bus', 'bus', '명사', '버스가 있어요.', 'There is a bus.'],
    ['지하철', 'ji-ha-cheol', 'subway', 'subway', '명사', '지하철을 타요.', 'I take the subway.'],
    ['시간', 'si-gan', 'oras', 'time', '명사', '시간이 없어요.', 'I have no time.'],
    ['돈', 'don', 'pera', 'money', '명사', '돈이 있어요?', 'Do you have money?'],
    ['물', 'mul', 'tubig', 'water', '명사', '물이 있어요.', 'There is water.'],
    ['밥', 'bap', 'kanin; pagkain', 'rice; meal', '명사', '밥이 있어요.', 'There is rice.'],
    ['커피', 'keo-pi', 'kape', 'coffee', '명사', '커피가 있어요.', 'There is coffee.'],
    ['휴대폰', 'hyu-dae-pon', 'cellphone', 'cellphone', '명사', '휴대폰이 없어요.', 'I do not have a cellphone.'],
    ['친구', 'chin-gu', 'kaibigan', 'friend', '명사', '친구가 있어요.', 'I have a friend.'],
    ['가족', 'ga-jok', 'pamilya', 'family', '명사', '가족이 보고 싶어요.', 'I miss my family.'],
    ['부모님', 'bu-mo-nim', 'mga magulang', 'parents', '명사', '부모님이 계세요.', 'My parents are here.'],
    ['선생님', 'seon-saeng-nim', 'guro', 'teacher', '명사', '선생님이 좋아요.', 'I like the teacher.'],
    ['학생', 'hak-saeng', 'estudyante', 'student', '명사', '학생이 많아요.', 'There are many students.'],
    ['일', 'il', 'trabaho', 'work', '명사', '일이 많아요.', 'There is a lot of work.'],
    ['월급', 'wol-geup', 'suweldo', 'salary', '명사', '월급을 받아요.', 'I receive my salary.'],
    ['쉬는 시간', 'swi-neun si-gan', 'oras ng pahinga', 'break time', '명사', '쉬는 시간이 있어요.', 'There is a break time.'],
    ['점심', 'jeom-sim', 'tanghalian', 'lunch', '명사', '점심 시간이에요.', 'It is lunch time.'],
    ['교통', 'gyo-tong', 'transportasyon', 'transportation', '명사', '교통이 편리해요.', 'Transportation is convenient.']
  ].map(W);

  const DAY4_WORDS = [
    ['배우다', 'bae-u-da', 'matuto', 'to learn', '동사', '한국어를 배우고 싶어요.', 'I want to learn Korean.'],
    ['쉬다', 'swi-da', 'magpahinga', 'to rest', '동사', '집에서 쉬고 싶어요.', 'I want to rest at home.'],
    ['만나다', 'man-na-da', 'makipagkita', 'to meet', '동사', '친구를 만나고 싶어요.', 'I want to meet my friend.'],
    ['사다', 'sa-da', 'bumili', 'to buy', '동사', '새 신발을 사고 싶어요.', 'I want to buy new shoes.'],
    ['팔다', 'pal-da', 'magbenta', 'to sell', '동사', '그 가게는 채소를 팔아요.', 'That shop sells vegetables.'],
    ['타다', 'ta-da', 'sumakay', 'to ride', '동사', '버스를 타고 싶어요.', 'I want to ride the bus.'],
    ['내리다', 'nae-ri-da', 'bumaba', 'to get off', '동사', '다음 역에서 내려요.', 'I get off at the next station.'],
    ['걷다', 'geot-da', 'maglakad', 'to walk', '동사', '공원에서 걷고 싶어요.', 'I want to walk in the park.'],
    ['듣다', 'deut-da', 'makinig', 'to listen', '동사', '음악을 듣고 싶어요.', 'I want to listen to music.'],
    ['말하다', 'mal-ha-da', 'magsalita', 'to speak', '동사', '친구와 말하고 싶어요.', 'I want to talk with my friend.'],
    ['읽다', 'ik-da', 'magbasa', 'to read', '동사', '신문을 읽고 싶어요.', 'I want to read the newspaper.'],
    ['쓰다', 'sseu-da', 'sumulat', 'to write', '동사', '편지를 쓰고 싶어요.', 'I want to write a letter.'],
    ['보다', 'bo-da', 'manood', 'to see; to watch', '동사', '영화를 보고 싶어요.', 'I want to watch a movie.'],
    ['자다', 'ja-da', 'matulog', 'to sleep', '동사', '일찍 자고 싶어요.', 'I want to sleep early.'],
    ['일어나다', 'i-reo-na-da', 'gumising', 'to wake up', '동사', '여섯 시에 일어나요.', 'I wake up at six.'],
    ['좋다', 'jo-ta', 'mabuti', 'to be good', '형용사', '이 회사는 좋아요.', 'This company is good.'],
    ['맛있다', 'ma-sit-da', 'masarap', 'to be delicious', '형용사', '김치가 맛있어요.', 'Kimchi is delicious.'],
    ['재미있다', 'jae-mi-it-da', 'masaya', 'to be fun', '형용사', '한국 드라마는 재미있어요.', 'Korean dramas are fun.'],
    ['어렵다', 'eo-ryeop-da', 'mahirap', 'to be difficult', '형용사', '한국어가 어려워요.', 'Korean is difficult.'],
    ['쉽다', 'swip-da', 'madali', 'to be easy', '형용사', '이 문제는 쉬워요.', 'This question is easy.'],
    ['바쁘다', 'ba-ppeu-da', 'abala', 'to be busy', '형용사', '오늘은 바빠요.', 'I am busy today.'],
    ['피곤하다', 'pi-gon-ha-da', 'pagod', 'to be tired', '형용사', '너무 피곤해요.', 'I am very tired.'],
    ['아프다', 'a-peu-da', 'may sakit', 'to be sick', '형용사', '머리가 아파요.', 'I have a headache.'],
    ['크다', 'keu-da', 'malaki', 'to be big', '형용사', '공장이 커요.', 'The factory is big.'],
    ['작다', 'jak-da', 'maliit', 'to be small', '형용사', '방이 작아요.', 'The room is small.']
  ].map(W);

  const DAY5_WORDS = [
    ['세수하다', 'se-su-ha-da', 'maghugas ng mukha', 'to wash one\u2019s face', '동사', '아침에 세수하세요.', 'Wash your face in the morning.'],
    ['양치하다', 'yang-chi-ha-da', 'magsipilyo', 'to brush teeth', '동사', '식사 후에 양치하세요.', 'Brush your teeth after eating.'],
    ['출근하다', 'chul-geun-ha-da', 'pumasok sa trabaho', 'to go to work', '동사', '여덟 시에 출근하세요.', 'Go to work at eight.'],
    ['퇴근하다', 'toe-geun-ha-da', 'umuwi galing trabaho', 'to leave work', '동사', '여섯 시에 퇴근하세요.', 'Leave work at six.'],
    ['청소하다', 'cheong-so-ha-da', 'maglinis', 'to clean', '동사', '작업이 끝나면 청소하세요.', 'When work is done, clean up.'],
    ['빨래하다', 'ppal-lae-ha-da', 'maglaba', 'to do laundry', '동사', '주말에 빨래하세요.', 'Do the laundry on the weekend.'],
    ['요리하다', 'yo-ri-ha-da', 'magluto', 'to cook', '동사', '저녁을 요리하세요.', 'Cook dinner.'],
    ['설거지하다', 'seol-geo-ji-ha-da', 'maghugas ng pinggan', 'to wash dishes', '동사', '식사 후에 설거지하세요.', 'Wash the dishes after eating.'],
    ['전화하다', 'jeon-hwa-ha-da', 'tumawag', 'to call (by phone)', '동사', '집에 전화하세요.', 'Call home.'],
    ['문자하다', 'mun-ja-ha-da', 'mag-text', 'to send a text message', '동사', '도착하면 문자하세요.', 'Send a text when you arrive.'],
    ['물어보다', 'mul-eo-bo-da', 'magtanong', 'to ask', '동사', '관리자에게 물어보세요.', 'Ask the manager.'],
    ['알려주다', 'al-lyeo-ju-da', 'ipaalam', 'to tell; to inform', '동사', '저에게 알려주세요.', 'Please tell me.'],
    ['도와주다', 'do-wa-ju-da', 'tumulong', 'to help', '동사', '친구를 도와주세요.', 'Help your friend.'],
    ['기다리다', 'gi-da-ri-da', 'maghintay', 'to wait', '동사', '여기서 기다리세요.', 'Wait here.'],
    ['갈아입다', 'ga-ra-ip-da', 'magbihis', 'to change clothes', '동사', '작업복으로 갈아입으세요.', 'Change into your work clothes.'],
    ['갈아타다', 'ga-ra-ta-da', 'lumipat ng sasakyan', 'to transfer (bus, subway)', '동사', '강남역에서 갈아타세요.', 'Transfer at Gangnam Station.'],
    ['걸어가다', 'geo-reo-ga-da', 'maglakad papunta', 'to walk (to go)', '동사', '회사까지 걸어가세요.', 'Walk to the company.'],
    ['다니다', 'da-ni-da', 'pumasok nang regular', 'to attend; to commute', '동사', '회사에 다녀요.', 'I work at a company.'],
    ['받다', 'bat-da', 'tumanggap', 'to receive', '동사', '이 돈을 받으세요.', 'Please take this money.'],
    ['주다', 'ju-da', 'magbigay', 'to give', '동사', '저에게 주세요.', 'Please give it to me.'],
    ['열다', 'yeol-da', 'magbukas', 'to open', '동사', '창문을 여세요.', 'Open the window.'],
    ['닫다', 'dat-da', 'magsara', 'to close', '동사', '문을 닫으세요.', 'Close the door.'],
    ['켜다', 'kyeo-da', 'buksan (i-on)', 'to turn on', '동사', '불을 켜세요.', 'Turn on the light.'],
    ['끄다', 'kkeu-da', 'patayin', 'to turn off', '동사', '기계를 끄세요.', 'Turn off the machine.'],
    ['잠그다', 'jam-geu-da', 'mag-lock', 'to lock', '동사', '문을 잠그세요.', 'Lock the door.']
  ].map(W);

  /* 5 grammar points of Week 1 */
  const GRAMMAR_WEEK = [
    {
      day: 1, title: '-아요 / -어요', sub: 'Magalang na kasalukuyan (polite present)',
      rule: ['ㅏ · ㅗ → -아요', 'Ibang patinig → -어요', '하다 → 해요'],
      examples: [
        ['가다 → 가요', 'Pupunta ako', 'I go'],
        ['먹다 → 먹어요', 'Kumakain ako', 'I eat'],
        ['작업하다 → 작업해요', 'Nagtatrabaho ako', 'I work']
      ],
      tips: 'Tingnan ang huling patinig ng ugat. 가+아요 → 가요, 오+아요 → 와요, 마시+어요 → 마셔요. Iregulár: 춥다 → 추워요, 듣다 → 들어요. Huwag kalimutan: 하다 → 해요.'
    },
    {
      day: 2, title: '이에요 / 예요', sub: '“Ay” — is / am / are (pangngalan)',
      rule: ['May 받침 (katinig) → 이에요', 'Walang 받침 (patinig) → 예요', 'Pormal: 입니다'],
      examples: [
        ['학생 → 학생이에요', 'Estudyante ako', 'I am a student'],
        ['관리자 → 관리자예요', 'Tagapamahala ako', 'I am a manager'],
        ['안전모 → 안전모예요', 'Helmet ito', 'It is a helmet']
      ],
      tips: 'Kapag may huling katinig ang pangngalan, idagdag ang 이에요 (장갑이에요, 신분증이에요). Kapag patinig ang dulo, 예요 (관리자예요, 회사예요). Para sa pandiwa, gamitin ang -아요/-어요, hindi 이에요.'
    },
    {
      day: 3, title: '이 / 가 있어요 · 없어요', sub: 'Mayroon / Wala (have / do not have)',
      rule: ['May 받침 + 이 있어요', 'Walang 받침 + 가 있어요', '없어요 = wala'],
      examples: [
        ['시간이 있어요', 'May oras ako', 'I have time'],
        ['친구가 있어요', 'May kaibigan ako', 'I have a friend'],
        ['돈이 없어요', 'Wala akong pera', 'I have no money']
      ],
      tips: 'Piliin ang 이 kapag may 받침 (시간이), at 가 kapag walang 받침 (친구가). Ang 있어요 ay “mayroon / may”, ang 없어요 ay “wala”.'
    },
    {
      day: 4, title: '-고 싶어요', sub: 'Gusto kong… (want to)',
      rule: ['Ugat + 고 싶어요', 'Hindi nagbabago ang ugat', 'Magalang na anyo'],
      examples: [
        ['배우고 싶어요', 'Gusto kong matuto', 'I want to learn'],
        ['쉬고 싶어요', 'Gusto kong magpahinga', 'I want to rest'],
        ['걷고 싶어요', 'Gusto kong maglakad', 'I want to walk']
      ],
      tips: 'Alisin lang ang 다 at idagdag ang 고 싶어요: 배우다 → 배우고 싶어요. Hindi ito nag-iiba ng patinig: 걷다 → 걷고 싶어요 (hindi 걸고 싶어요), 듣다 → 듣고 싶어요.'
    },
    {
      day: 5, title: '-(으)세요', sub: 'Magalang na pakiusap o utos (please do)',
      rule: ['May 받침 → -으세요', 'Walang 받침 → -세요', 'ㄹ 받침 → -세요 (ㄹ nawawala)'],
      examples: [
        ['세수하세요', 'Mangyaring maghugas ng mukha', 'Please wash your face'],
        ['읽으세요', 'Pakibasa', 'Please read'],
        ['기다리세요', 'Pakihintay', 'Please wait']
      ],
      tips: 'Magalang na pakiusap/utos. 읽다 → 읽으세요, 닫다 → 닫으세요, 기다리다 → 기다리세요, 하다 → 하세요. Iregulár: 듣다 → 들으세요, 살다 → 사세요, 열다 → 여세요 (ㄹ nawawala).'
    }
  ];

  const WEEK_DAYS = [
    { day: 1, name: 'Araw 1', grammar: '-아요 / -어요', words: DAY1_WORDS },
    { day: 2, name: 'Araw 2', grammar: '이에요 / 예요', words: DAY2_WORDS },
    { day: 3, name: 'Araw 3', grammar: '이/가 있어요 · 없어요', words: DAY3_WORDS },
    { day: 4, name: 'Araw 4', grammar: '-고 싶어요', words: DAY4_WORDS },
    { day: 5, name: 'Araw 5', grammar: '-(으)세요', words: DAY5_WORDS }
  ];
  const ALL_WORDS = WEEK_DAYS.reduce(function (acc, d) { return acc.concat(d.words); }, []); // 125

  const POS_LABEL = {
    '동사': 'Pandiwa · 동사',
    '명사': 'Pangngalan · 명사',
    '형용사': 'Pang-uri · 형용사',
    '부사': 'Pang-abay · 부사',
    '표현': 'Ekspresyon · 표현'
  };

  /* =====================================================================
     DATA · Teacher speech bubbles (detailed explanation on wrong answers)
     ===================================================================== */
  const SWAP = [
    {
      verb: '작업하다', before: '저는 공장에서', correct: '작업해요', wrong: '작업아요',
      full: '저는 공장에서 작업해요', rule: '하다 → 해요',
      hint: 'Ang pandiwang nagtatapos sa 하다 ay nagiging 해요 — hindi 작업아요!',
      tl: 'Ang “작업하다” ay nagtatapos sa 하다. Kapag may 하다, tanggalin ang 하다 at palitan ng 해요: 작업하 + 해요 → 작업해요. Mali ang “작업아요” dahil hindi ito sinusundan ng patinig rule — espesyal ang 하다. Ihambing: 공부하다 → 공부해요, 전화하다 → 전화해요.',
      en: 'Verbs ending in 하다 become 해요: 작업하다 → 작업해요. Do not add -아요 to 하다.',
      compare: ['✗ 작업아요', '✓ 작업해요'],
      meaningEn: 'I work at the factory.', meaningTl: 'Nagtatrabaho ako sa pabrika.'
    },
    {
      verb: '착용하다', before: '저는 안전모를', correct: '착용해요', wrong: '착용아요',
      full: '저는 안전모를 착용해요', rule: '하다 → 해요',
      hint: 'Ang “착용하다” ay may 하다, kaya 착용해요!',
      tl: 'Ang “착용하다” ay pandiwang may 하다. Tanggalin ang 하다 at palitan ng 해요: 착용하 + 해요 → 착용해요. Hindi “착용아요” dahil ang huling bahagi ay 하, hindi ㅏ o ㅗ. Ihambing: 사용하다 → 사용해요, 준비하다 → 준비해요.',
      en: '착용하다 ends in 하다 → 착용해요 (not 착용아요).',
      compare: ['✗ 착용아요', '✓ 착용해요'],
      meaningEn: 'I wear a safety helmet.', meaningTl: 'Nagsusuot ako ng safety helmet.'
    },
    {
      verb: '작동하다', before: '이 기계는 잘', correct: '작동해요', wrong: '작동아요',
      full: '이 기계는 잘 작동해요', rule: '하다 → 해요',
      hint: '하다로 끝나면 해요! “작동해요”가 맞아요.',
      tl: 'Ang “작동하다” ay may 하다 sa dulo, kaya 작동해요 ang tamang anyo: 작동하 + 해요. Hindi “작동아요” dahil hindi ito -아요/-어요 na regular na pandiwa. Ihambing: 작동하다 → 작동해요, 사용하다 → 사용해요.',
      en: '작동하다 → 작동해요. 하다 verbs always take 해요.',
      compare: ['✗ 작동아요', '✓ 작동해요'],
      meaningEn: 'This machine works well.', meaningTl: 'Maayos na gumagana ang makinaryang ito.'
    },
    {
      verb: '가다', before: '저는 지금 회사에', correct: '가요', wrong: '가어요',
      full: '저는 지금 회사에 가요', rule: 'ㅏ + ㅏ → 가요',
      hint: 'Ang “가다” ay may ㅏ, kaya -아요 → 가 + 아요 = 가요!',
      tl: 'Alisin ang 다: 가다 → 가. Ang huling patinig ng “가” ay ㅏ, kaya idinadagdagan ng -아요: 가 + 아요. Nagtatagpo ang ㅏ+ㅏ kaya pinagsasama at nagiging “가요”. Mali ang “가어요” dahil ㅏ ang patinig (hindi ㅓ). Mali rin ang “가아요” dahil hindi pinagsama ang dalawang ㅏ.',
      en: '가다 → stem 가 ends in ㅏ → add -아요 → 가 + 아요 → 가요 (the two ㅏ merge).',
      compare: ['✗ 가어요 / 가아요', '✓ 가요'],
      meaningEn: 'I am going to the company now.', meaningTl: 'Pupunta ako ngayon sa kompanya.'
    },
    {
      verb: '먹다', before: '저는 점심에 밥을', correct: '먹어요', wrong: '먹아요',
      full: '저는 점심에 밥을 먹어요', rule: 'ㅓ → -어요',
      hint: 'Ang “먹다” ay may ㅓ — hindi ㅏ o ㅗ, kaya 먹어요!',
      tl: 'Alisin ang 다: 먹다 → 먹. Ang huling patinig ng “먹” ay ㅓ, at hindi ito ㅏ o ㅗ. Kaya -어요 ang idinadagdag: 먹 + 어요 → 먹어요. Mali ang “먹아요” dahil -아요 ay para lamang sa ㅏ o ㅗ (hal. 가다 → 가요, 좋다 → 좋아요).',
      en: '먹다 → stem 먹 has vowel ㅓ (not ㅏ/ㅗ), so add -어요 → 먹어요.',
      compare: ['✗ 먹아요', '✓ 먹어요'],
      meaningEn: 'I eat a meal at lunchtime.', meaningTl: 'Kumakain ako ng tanghalian.'
    },
    {
      verb: '닦다', before: '저는 작업 후에 바닥을', correct: '닦아요', wrong: '닦어요',
      full: '저는 작업 후에 바닥을 닦아요', rule: 'ㅏ → -아요',
      hint: 'Ang “닦다”의 모음은 ㅏ예요 — ㅏ·ㅗ 뒤에는 -아요!',
      tl: 'Alisin ang 다: 닦다 → 닦. Ang huling patinig ng “닦” ay ㅏ, kaya idinadagdag ang -아요: 닦 + 아요 → 닦아요. Mali ang “닦어요” dahil -어요 ay para sa ibang patinig (hal. 먹다 → 먹어요, 배우다 → 배워요).',
      en: '닦다 → stem 닦 has vowel ㅏ → add -아요 → 닦아요 (not 닦어요).',
      compare: ['✗ 닦어요', '✓ 닦아요'],
      meaningEn: 'I wipe the floor after work.', meaningTl: 'Nagpupunas ako ng sahig pagkatapos ng trabaho.'
    }
  ];

  /* ---------- Daily quiz (4 MCQs) ---------- */
  const QUIZ = [
    {
      tag: 'Tanong 1 · Gramatika ngayon',
      q: 'Alin ang tamang magalang na anyo ng “가다”?',
      qEn: 'Which is the correct polite present form of “가다”?',
      options: ['가요', '가어요', '가아요', '해요'],
      answer: 0,
      en: '가다 ends in ㅏ, so add -아요 → 가 + 아요 → 가요 (the two ㅏ merge). 가어요 is wrong because the vowel is ㅏ, not ㅓ. 해요 is only for 하다 verbs.',
      tl: 'Ang “가다” ay may huling patinig na ㅏ sa ugat na “가”, kaya idinadagdag ang -아요: 가 + 아요 → 가요.',
      teacherTl: 'Alisin ang 다: 가다 → 가. Ang huling patinig ng “가” ay ㅏ, kaya -아요 ang idinadagdag. Nagtatagpo ang ㅏ + ㅏ, kaya pinagsasama sila → 가요. Bakit mali ang iba? “가어요” ay mali dahil ㅓ ang ginamit — para lang sa ibang patinig iyon (먹다 → 먹어요). “가아요” ay mali dahil hindi pinagsama ang dalawang ㅏ. Ang “해요” ay para lamang sa pandiwang nagtatapos sa 하다 (작업하다 → 작업해요).',
      teacherEn: '가다 → stem 가 has vowel ㅏ → add -아요 → 가 + 아요 → 가요 (the two ㅏ merge). 가어요 uses the wrong vowel rule; 해요 is only for 하다 verbs.',
      compare: ['✗ 가어요 / 가아요', '✓ 가요']
    },
    {
      tag: 'Tanong 2 · Salita ngayon',
      q: 'Ano ang kahulugan ng “안전모”?',
      qEn: 'What does “안전모” mean?',
      options: ['safety helmet (hard hat)', 'gloves', 'safety shoes', 'fire extinguisher'],
      answer: 0,
      en: '안전모 = safety helmet (hard hat). 장갑 = gloves, 안전화 = safety shoes, 소화기 = fire extinguisher.',
      tl: 'Ang 안전모 ay “safety helmet (hard hat)” — helmet na pangkaligtasan.',
      teacherTl: 'Ang “안전모” ay binubuo ng 안전 (kaligtasan / safety) + 모 (sombrero o helmet). Kaya “safety helmet (hard hat)”. Bakit mali ang iba? Ang 장갑 ay guwantes (gloves) — para sa kamay. Ang 안전화 ay sapatos na pangkaligtasan (safety shoes) — para sa paa. Ang 소화기 ay pamatay-sunog (fire extinguisher). Tandaan ang tatlong “안전”: 안전모, 안전화, 안전벨트.',
      teacherEn: '안전모 = safety helmet. 장갑 = gloves, 안전화 = safety shoes, 소화기 = fire extinguisher.',
      compare: ['✓ 안전모 = helmet', '✗ 안전화 = safety shoes']
    },
    {
      tag: 'Tanong 3 · Punan ang patlang',
      q: 'Piliin ang tamang salita para sa patlang: 작업이 끝나면 기계를 꼭 ( __________ ).',
      qEn: 'Choose the right word for the blank.',
      options: ['끄세요', '켜세요', '올리세요', '넣으세요'],
      answer: 0,
      en: 'When work is finished, turn the machine off: 끄다 → 끄세요 (“please turn off”). 켜다 = turn on.',
      tl: 'Kapag tapos na ang trabaho, patayin ang makina: 끄다 → 끄세요.',
      teacherTl: 'Ang ibig sabihin ng pangungusap: “Kapag tapos na ang trabaho, patayin ang makina.” Ang tamang pandiwa ay “끄다” (patayin / turn off). Idinadagdag ang -세요 dahil pakiusap/utos: 끄 + 세요 → 끄세요. Bakit mali ang iba? “켜세요” ay mula sa 켜다 — “buksan / i-on” (turn on) — kabaligtaran ito. “올리세요” ay mula sa 올리다 — “itaas”. “넣으세요” ay mula sa 넣다 — “ilagay sa loob”.',
      teacherEn: '끄다 = to turn off → 끄세요. 켜다 = to turn on (opposite), 올리다 = to raise, 넣다 = to put in.',
      compare: ['✗ 켜세요 (bukas)', '✓ 끄세요 (patay)']
    },
    {
      tag: 'Tanong 4 · Kasalungat',
      q: 'Alin ang kasalungat ng “착용하다”?',
      qEn: 'Which is the opposite of “착용하다”?',
      options: ['벗다', '신다', '닦다', '끄다'],
      answer: 0,
      en: '착용하다 (to wear safety gear) ↔ 벗다 (to take off). 신다 is for shoes; 닦다 = to wipe.',
      tl: 'Ang 착용하다 (magsuot) ↔ 벗다 (magtanggal ng suot).',
      teacherTl: 'Ang “착용하다” ay “magsuot” ng safety gear, uniporme, o gamit. Ang kasalungat nito ay “벗다” — “magtanggal ng suot / maghubad”. Bakit mali ang iba? Ang “신다” ay “magsuot ng sapatos” — hindi kasalungat, kundi ibang uri ng pagsuot (hal. 안전화를 신다). Ang “닦다” ay “magpunas” (hal. 바닥을 닦아요). Ang “끄다” ay “patayin” (hal. 기계를 꺼요). Tandaan din: 착용하다 → 착용해요 (하다 → 해요).',
      teacherEn: '착용하다 (to wear) ↔ 벗다 (to take off). 신다 is to put on shoes, 닦다 = to wipe, 끄다 = to turn off.',
      compare: ['✓ 벗다 (magtanggal)', '✗ 신다 (magsuot ng sapatos)']
    }
  ];

  /* ---------- Monthly mock exam (EPS-TOPIK style 4 questions) ---------- */
  const EXAM = [
    {
      id: 0, type: 'listen', tag: '🎧 Pakinig 1', points: 25,
      instruction: 'Pakinggan ang sinabi ng babae at piliin ang tamang sagot sa tanong.',
      instructionEn: 'Listen to the woman and choose the right answer.',
      script: '오늘 작업은 오후 다섯 시에 끝납니다.',
      prompt: '오늘 작업은 몇 시에 끝납니까?',
      promptEn: 'What time does today\u2019s work finish?',
      options: ['1시', '3시', '5시', '7시'],
      answer: 2,
      explainEn: '오후 다섯 시 = 5 p.m. The woman says “작업은 오후 다섯 시에 끝납니다” (work finishes at 5 p.m.).',
      explainTl: 'Ang “오후 다섯 시” ay 5:00 ng hapon. Sinabi niya na matatapos ang trabaho sa ganap na 5:00 ng hapon.',
      teacherTl: 'Narining natin: “오늘 작업은 오후 다섯 시에 끝납니다.” Ibig sabihin: “Matatapos ang trabaho ngayong araw sa ganap na 5:00 ng hapon.” Ang “오후 다섯 시” ay limang oras pagkatapos ng tanghali = 5 p.m. Kaya 5시 ang tamang sagot. Ang 1시 ay ala-una, 3시 ay ala-tres, at 7시 ay ala-siyete — hindi sila tumutugma sa sinabi.',
      teacherEn: '오후 다섯 시 = 5 p.m. The work finishes at five in the afternoon.',
      compare: ['✗ 1시 / 3시 / 7시', '✓ 5시']
    },
    {
      id: 1, type: 'listen', tag: '🎧 Pakinig 2', points: 25,
      instruction: 'Pakinggan ang sinabi ng lalaki at piliin kung ano ang ipinag-utos niyang gawin.',
      instructionEn: 'Listen to the man and choose what he tells you to do.',
      script: '공장에서 일할 때는 안전모를 꼭 쓰세요.',
      prompt: '남자는 무엇을 하라고 했습니까?',
      promptEn: 'What did the man tell you to do?',
      options: ['안전모를 쓰세요', '장갑을 벗으세요', '기계를 끄세요', '야근을 하세요'],
      answer: 0,
      explainEn: '“안전모를 꼭 쓰세요” = “Please be sure to wear a safety helmet.” The man is telling workers to wear a helmet.',
      explainTl: 'Ang “안전모를 꼭 쓰세요” ay “Mangyaring magsuot ng safety helmet.” Nag-uutos ang lalaki na magsuot ng helmet.',
      teacherTl: 'Narining natin: “공장에서 일할 때는 안전모를 꼭 쓰세요.” Ibig sabihin: “Kapag nagtatrabaho sa pabrika, siguraduhing magsuot ng safety helmet.” Ang 핵심 na salita ay “안전모를 꼭 쓰세요” — “magsuot ng safety helmet”. Tandaan: “쓰세요” ay mula sa 쓰다 + -세요 (magalang na pakiusap). Ang “장갑을 벗으세요” ay “magtanggal ng guwantes” — hindi ito sinabi. Ang “기계를 끄세요” ay “patayin ang makina”. Ang “야근을 하세요” ay “mag-overtime”.',
      teacherEn: '“안전모를 꼭 쓰세요” = please be sure to wear a safety helmet.',
      compare: ['✓ 안전모를 쓰세요', '✗ 장갑을 벗으세요']
    },
    {
      id: 2, type: 'read', tag: '📖 Pagbasa 1', points: 25,
      instruction: 'Piliin ang tamang kahulugan ng karatula sa ibaba.',
      instructionEn: 'Choose the right meaning of the sign below.',
      sign: { emoji: '🚫', text: '출입금지' },
      prompt: '이 표지판이 있는 곳에서 해야 하는 행동은?',
      promptEn: 'What should you do where this sign is posted?',
      options: ['You must not enter.', 'You must wear gloves.', 'Use the emergency exit.', 'Caution — wet floor.'],
      answer: 0,
      explainEn: '출입금지 = “No entry / Do not enter.” It means you must not go in.',
      explainTl: 'Ang 출입금지 ay “Bawal pumasok.” Ibig sabihin, hindi ka dapat pumasok.',
      teacherTl: 'Ang karatula ay “출입금지”. Ang “출입” ay “pagpasok” at ang “금지” ay “bawal” o “ipinagbabawal”. Pinagsama: “Bawal pumasok” = “No entry / You must not enter.” Kaya ang tamang sagot ay ang unang opsyon. Ang “You must wear gloves” ay tungkol sa guwantes; “Use the emergency exit” ay “gamitin ang emergency exit” (비상구); “Caution — wet floor” ay “mag-ingat — basang sahig”.',
      teacherEn: '출입금지 = No entry / You must not enter.',
      compare: ['✓ You must not enter.', '✗ Use the emergency exit.']
    },
    {
      id: 3, type: 'read', tag: '📖 Pagbasa 2', points: 25,
      instruction: 'Piliin ang tamang salita para sa patlang.',
      instructionEn: 'Choose the right word for the blank.',
      prompt: '안전화를 ( __________ ) 작업장에 들어가야 합니다.',
      promptEn: 'You must ( ______ ) safety shoes before entering the workplace.',
      options: ['신고', '벗고', '팔고', '끄고'],
      answer: 0,
      explainEn: '신다 = to put on (shoes). “안전화를 신고” = “wearing safety shoes.” You must wear them before entering.',
      explainTl: 'Ang 신다 ay “magsuot ng sapatos.” Ang “안전화를 신고” ay “nakasuot ng safety shoes.” Kailangang isuot bago pumasok.',
      teacherTl: 'Ang pangungusap: “안전화를 ( __ ) 작업장에 들어가야 합니다.” — “Kailangang magsuot ng safety shoes bago pumasok sa lugar ng trabaho.” Ang tamang pandiwa ay “신다” (magsuot ng sapatos). Kapag idinagdag ang -고 (at saka): 신 + 고 → 신고 → “nakasuot ng safety shoes”. Bakit mali ang iba? “벗고” ay mula sa 벗다 — “magtanggal” (baligtad). “팔고” ay mula sa 팔다 — “magbenta”. “끄고” ay mula sa 끄다 — “patayin”.',
      teacherEn: '신다 = to put on shoes → 신고 = wearing (shoes). 벗다 = take off, 팔다 = sell, 끄다 = turn off.',
      compare: ['✓ 신고 (suot)', '✗ 벗고 (tanggal)']
    }
  ];

  /* ---------- Lunch mission bank ---------- */
  const LUNCH_BANK = [
    {
      type: 'meaning', tag: 'Kahulugan',
      prompt: 'Ano ang tamang kahulugan ng salitang ito?', promptEn: 'What is the correct meaning of this word?',
      word: '착용하다',
      options: ['to wear (safety gear, uniform, accessories)', 'to replace; to swap', 'to repair; to fix', 'to store; to keep (safe)'],
      answer: 'to wear (safety gear, uniform, accessories)',
      hint: '착용하다 = magsuot (safety gear o uniporme)',
      en: '착용하다 = to wear (safety gear, uniform, accessories). 교체하다 = to replace, 수리하다 = to repair, 보관하다 = to store.',
      tl: 'Ang 착용하다 ay “to wear” (ng safety gear o uniporme).',
      teacherTl: 'Ang “착용하다” ay “magsuot” ng safety gear, uniporme, o gamit. Tandaan ang anyo: 착용하다 → 착용해요 (하다 → 해요). Bakit mali ang iba? Ang “교체하다” ay “palitan” (to replace) — hal. 부품을 교체해요. Ang “수리하다” ay “magkumpuni” (to repair). Ang “보관하다” ay “mag-imbak / itago” (to store).',
      teacherEn: '착용하다 = to wear. 교체하다 = replace, 수리하다 = repair, 보관하다 = store.',
      compare: ['✓ 착용하다 = magsuot', '✗ 교체하다 = palitan']
    },
    {
      type: 'blank', tag: 'Punan ang patlang',
      prompt: 'Piliin ang tamang salita para sa patlang.', promptEn: 'Choose the right word for the blank.',
      sentence: '작업을 시작하기 전에 기계를 꼼꼼히 ( __________ ).',
      options: ['점검하세요', '버리세요', '운반하세요', '지시하세요'],
      answer: '점검하세요',
      hint: '점검하다 = mag-inspeksyon; suriin',
      en: '점검하다 = to inspect / check. “작업을 시작하기 전에 기계를 꼼꼼히 점검하세요” = Inspect the machine carefully before starting work.',
      tl: 'Ang 점검하다 ay mag-inspeksyon / suriin.',
      teacherTl: 'Ang pangungusap ay: “Bago magsimula ng trabaho, suriing mabuti ang makina.” Ang tamang salita ay “점검하다” (mag-inspeksyon / suriin). Idinadagdag ang -하세요 dahil pakiusap: 점검하 + 세요 → 점검하세요. Bakit mali ang iba? “버리세요” ay mula sa 버리다 — “itapon”. “운반하세요” ay mula sa 운반하다 — “maghakot / magdala”. “지시하세요” ay mula sa 지시하다 — “mag-utos”.',
      teacherEn: '점검하세요 = please inspect/check. 버리다 = throw away, 운반하다 = carry, 지시하다 = instruct.',
      compare: ['✓ 점검하세요 (suriin)', '✗ 버리세요 (itapon)']
    },
    {
      type: 'meaning', tag: 'Kahulugan',
      prompt: 'Ano ang tamang kahulugan ng salitang ito?', promptEn: 'What is the correct meaning of this word?',
      word: '지키다',
      options: ['to keep; to follow; to obey (rules, time, promises)', 'to stop; to halt', 'to start; to begin', 'to throw away; to discard'],
      answer: 'to keep; to follow; to obey (rules, time, promises)',
      hint: '지키다 = sundin; tumupad',
      en: '지키다 = to keep, follow, or obey (rules, time, promises). 멈추다 = to stop, 시작하다 = to start, 버리다 = to throw away.',
      tl: 'Ang 지키다 ay sundin / tumupad (ng panuntunan, oras, pangako).',
      teacherTl: 'Ang “지키다” ay “sundin / tumupad” — hal. 안전수칙을 지키세요 (“Sundin ang mga tuntunin sa kaligtasan”). Tandaan ang anyo: 지키다 → 지켜요 (ㅣ + 어요 → ㅕ). Bakit mali ang iba? “멈추다” ay “huminto / ihinto”. “시작하다” ay “magsimula”. “버리다” ay “itapon”.',
      teacherEn: '지키다 = to keep/follow/obey. 멈추다 = stop, 시작하다 = start, 버리다 = throw away.',
      compare: ['✓ 지키다 = sundin', '✗ 멈추다 = huminto']
    },
    {
      type: 'blank', tag: 'Punan ang patlang',
      prompt: 'Piliin ang tamang salita para sa patlang.', promptEn: 'Choose the right word for the blank.',
      sentence: '작업이 끝나면 주변을 깨끗이 ( __________ ).',
      options: ['정리하세요', '설치하세요', '보고하세요', '보관하세요'],
      answer: '정리하세요',
      hint: '정리하다 = mag-ayos; magligpit',
      en: '정리하다 = to tidy up. “작업이 끝나면 주변을 깨끗이 정리하세요” = When work is finished, clean up the area.',
      tl: 'Ang 정리하다 ay mag-ayos / magligpit.',
      teacherTl: 'Ang pangungusap ay: “Kapag tapos na ang trabaho, linisin at ayusin nang mabuti ang paligid.” Ang tamang salita ay “정리하다” (mag-ayos / magligpit) → 정리하세요. Bakit mali ang iba? “설치하세요” ay mula sa 설치하다 — “mag-install / maglagay”. “보고하세요” ay mula sa 보고하다 — “iulat”. “보관하세요” ay mula sa 보관하다 — “mag-imbak / itago”.',
      teacherEn: '정리하세요 = please tidy up. 설치하다 = install, 보고하다 = report, 보관하다 = store.',
      compare: ['✓ 정리하세요 (mag-ayos)', '✗ 보관하세요 (itago)']
    },
    {
      type: 'meaning', tag: 'Kahulugan',
      prompt: 'Ano ang tamang kahulugan ng salitang ito?', promptEn: 'What is the correct meaning of this word?',
      word: '멈추다',
      options: ['to stop; to halt', 'to contact; to get in touch', 'to record; to write down', 'to deliver; to pass on'],
      answer: 'to stop; to halt',
      hint: '멈추다 = huminto; ihinto',
      en: '멈추다 = to stop; to halt. 연락하다 = to contact, 기록하다 = to record, 전달하다 = to deliver.',
      tl: 'Ang 멈추다 ay huminto / ihinto.',
      teacherTl: 'Ang “멈추다” ay “huminto / ihinto” — hal. 작업을 즉시 멈추세요 (“Ihinto agad ang trabaho”). Tandaan ang anyo: 멈추다 → 멈춰요 (ㅜ + 어요 → ㅝ). Bakit mali ang iba? “연락하다” ay “makipag-ugnayan / tumawag”. “기록하다” ay “italâ / isulat”. “전달하다” ay “ihatid / ipasa”.',
      teacherEn: '멈추다 = stop. 연락하다 = contact, 기록하다 = record, 전달하다 = deliver.',
      compare: ['✓ 멈추다 = huminto', '✗ 연락하다 = tumawag']
    },
    {
      type: 'blank', tag: 'Punan ang patlang',
      prompt: 'Piliin ang tamang salita para sa patlang.', promptEn: 'Choose the right word for the blank.',
      sentence: '사고가 나면 바로 관리자에게 ( __________ ).',
      options: ['보고하세요', '준비하세요', '사용하세요', '버리세요'],
      answer: '보고하세요',
      hint: '보고하다 = iulat; mag-report',
      en: '보고하다 = to report. “사고가 나면 바로 관리자에게 보고하세요” = If an accident happens, report it to the manager right away.',
      tl: 'Ang 보고하다 ay iulat / mag-report.',
      teacherTl: 'Ang pangungusap ay: “Kapag may aksidente, iulat agad sa manager.” Ang tamang salita ay “보고하다” (iulat / mag-report) → 보고하세요. Bakit mali ang iba? “준비하세요” ay mula sa 준비하다 — “maghanda”. “사용하세요” ay mula sa 사용하다 — “gamitin”. “버리세요” ay mula sa 버리다 — “itapon”.',
      teacherEn: '보고하세요 = please report. 준비하다 = prepare, 사용하다 = use, 버리다 = throw away.',
      compare: ['✓ 보고하세요 (iulat)', '✗ 사용하세요 (gamitin)']
    }
  ];

  /* ---------- Saturday Review Quiz (10 fixed questions from 125 words + 5 grammar) ---------- */
  const REVIEW_QUIZ = [
    {
      tag: 'Araw 1 · Gramatika',
      q: 'Ano ang tamang anyo ng “가다” sa magalang na kasalukuyan?',
      qEn: 'What is the correct polite present form of “가다”?',
      options: ['가요', '가어요', '가아요', '가고'], answer: 0,
      tl: 'ㅏ → -아요, at 가 + 아요 → 가요.',
      en: '가다 ends in ㅏ → add -아요 → 가 + 아요 → 가요.',
      teacherTl: 'Alisin ang 다: 가다 → 가. Huling patinig: ㅏ → idagdag ang -아요. 가 + 아요 → pinagsama ang ㅏㅏ → 가요. Mali ang “가어요” (maling patinig), “가아요” (hindi pinagsama), at “가고” (para sa -고 싶어요).',
      teacherEn: '가다 → 가 + 아요 → 가요. 가어요 uses the wrong vowel; 가고 is for -고 싶어요.',
      compare: ['✗ 가어요 / 가아요 / 가고', '✓ 가요']
    },
    {
      tag: 'Araw 2 · Salita',
      q: 'Ano ang kahulugan ng “안전모”?',
      qEn: 'What does “안전모” mean?',
      options: ['helmet na pangkaligtasan (safety helmet)', 'guwantes (gloves)', 'sapatos na pangkaligtasan (safety shoes)', 'pamatay-sunog (fire extinguisher)'],
      answer: 0,
      tl: 'Ang 안전모 ay safety helmet (hard hat).',
      en: '안전모 = safety helmet. 장갑 = gloves, 안전화 = safety shoes, 소화기 = fire extinguisher.',
      teacherTl: '안전 (kaligtasan) + 모 (helmet) = 안전모, safety helmet. Ihambing: 장갑 = guwantes, 안전화 = safety shoes, 소화기 = fire extinguisher.',
      teacherEn: '안전모 = safety helmet; 안전화 = safety shoes.',
      compare: ['✓ 안전모 = helmet', '✗ 안전화 = safety shoes']
    },
    {
      tag: 'Araw 2 · Gramatika',
      q: 'Piliin ang tamang panapos: “저는 학생 ___.”',
      qEn: 'Choose the right ending: “저는 학생 ___.”',
      options: ['이에요', '예요', '이', '가'], answer: 0,
      tl: 'Ang 학생 ay may 받침 ㅇ, kaya 학생이에요.',
      en: '학생 ends in a consonant (받침), so add 이에요 → 학생이에요.',
      teacherTl: 'Ang “학생” ay may huling katinig na ㅇ (받침), kaya 이에요 ang idinadagdag: 학생이에요. Kapag walang 받침 gaya ng 관리자, 예요 ang gamit: 관리자예요. Ang 이/가 ay para sa 있어요/없어요 (시간이 있어요, 친구가 있어요), hindi panapos.',
      teacherEn: '학생 has a final consonant → 학생이에요. Vowel-ending nouns take 예요 (관리자예요).',
      compare: ['✓ 학생이에요', '✗ 학생예요']
    },
    {
      tag: 'Araw 3 · Salita',
      q: 'Ano ang kahulugan ng “시간”?',
      qEn: 'What does “시간” mean?',
      options: ['oras (time)', 'pera (money)', 'bahay (house)', 'tubig (water)'], answer: 0,
      tl: 'Ang 시간 ay oras (time).',
      en: '시간 = time. 돈 = money, 집 = house, 물 = water.',
      teacherTl: 'Ang “시간” ay “oras / time”. Ginagamit sa “시간이 있어요” (may oras ako) at “쉬는 시간” (oras ng pahinga). Ang 돈 ay pera, 집 ay bahay, 물 ay tubig.',
      teacherEn: '시간 = time; 돈 = money, 집 = house, 물 = water.',
      compare: ['✓ 시간 = oras', '✗ 돈 = pera']
    },
    {
      tag: 'Araw 4 · Gramatika',
      q: 'Piliin ang tamang anyo: “Gusto kong matuto ng Korean.” — 한국어를 ___',
      qEn: 'Choose the right form: “I want to learn Korean.” — 한국어를 ___',
      options: ['배우고 싶어요', '배워고 싶어요', '배우어요', '배우고 싶다'], answer: 0,
      tl: 'Ugat + 고 싶어요: 배우 + 고 싶어요 = 배우고 싶어요.',
      en: 'Add -고 싶어요 to the stem: 배우다 → 배우고 싶어요.',
      teacherTl: 'Ang “-고 싶어요” ay idinadagdag sa ugat nang walang pagbabago: 배우다 → 배우 + 고 싶어요 = 배우고 싶어요. Bakit mali ang iba? Ang “배워고 싶어요” ay pinagsama ang 배우+어 (para sa -어요), hindi para sa -고. Ang “배우어요” ay walang -고 싶어요. Ang “배우고 싶다” ay impormal (plain form), hindi magalang sa klase.',
      teacherEn: '-고 싶어요 attaches directly to the stem: 배우고 싶어요. The stem does not change before -고.',
      compare: ['✓ 배우고 싶어요', '✗ 배워고 싶어요']
    },
    {
      tag: 'Araw 2 · Salita',
      q: 'Ano ang kahulugan ng “지게차”?',
      qEn: 'What does “지게차” mean?',
      options: ['forklift', 'pabrika (factory)', 'kahon (box)', 'makina (machine)'], answer: 0,
      tl: 'Ang 지게차 ay forklift.',
      en: '지게차 = forklift. 공장 = factory, 상자 = box, 기계 = machine.',
      teacherTl: 'Ang “지게차” ay “forklift” — ginagamit sa “지게차로 상자를 운반해요” (Naghakot ng kahon gamit ang forklift). Ang 공장 ay pabrika, 상자 ay kahon, 기계 ay makina.',
      teacherEn: '지게차 = forklift; 공장 = factory, 상자 = box, 기계 = machine.',
      compare: ['✓ 지게차 = forklift', '✗ 상자 = box']
    },
    {
      tag: 'Araw 5 · Gramatika',
      q: 'Piliin ang tamang pakiusap: “Pakibasa ang libro.” — 책을 ___',
      qEn: 'Choose the right polite request: “Please read the book.” — 책을 ___',
      options: ['읽으세요', '읽세요', '읽어요', '읽고'], answer: 0,
      tl: '읽다 ay may 받침, kaya 읽 + 으세요 = 읽으세요.',
      en: '읽다 ends in a consonant → add -으세요 → 읽으세요.',
      teacherTl: 'Ang “읽다” ay may huling katinig (받침 ㄺ), kaya -(으)세요 → 읽 + 으세요 = 읽으세요. Kapag walang 받침 gaya ng 기다리다 → 기다리세요; 하다 → 하세요. Ang “읽어요” ay simpleng magalang na kasalukuyan (kumakain/bumabasa ako), hindi pakiusap. Ang “읽고” ay “at bumabasa”.',
      teacherEn: '읽다 has a final consonant → 읽으세요. Vowel stems take -세요 (기다리세요).',
      compare: ['✓ 읽으세요', '✗ 읽어요 (hindi pakiusap)']
    },
    {
      tag: 'Araw 4 · Salita',
      q: 'Ano ang kahulugan ng “피곤하다”?',
      qEn: 'What does “피곤하다” mean?',
      options: ['pagod (tired)', 'abala (busy)', 'mahirap (difficult)', 'masaya (fun)'], answer: 0,
      tl: 'Ang 피곤하다 ay pagod (tired).',
      en: '피곤하다 = tired. 바쁘다 = busy, 어렵다 = difficult, 재미있다 = fun.',
      teacherTl: 'Ang “피곤하다” ay “pagod / tired”. Anyo: 피곤하다 → 피곤해요 (하다 → 해요). Ang 바쁘다 ay abala, 어렵다 ay mahirap, 재미있다 ay masaya / interesting.',
      teacherEn: '피곤하다 = tired; 바쁘다 = busy, 어렵다 = difficult, 재미있다 = fun.',
      compare: ['✓ 피곤하다 = pagod', '✗ 바쁘다 = abala']
    },
    {
      tag: 'Araw 1 · Gramatika',
      q: 'Ano ang tamang anyo ng “오다” sa magalang na kasalukuyan?',
      qEn: 'What is the correct polite present form of “오다”?',
      options: ['와요', '오아요', '오어요', '와어요'], answer: 0,
      tl: 'ㅗ → -아요, at 오 + 아요 → 와요.',
      en: '오다 has ㅗ → add -아요 → 오 + 아요 → ㅘ → 와요.',
      teacherTl: 'Ang “오다” ay may ㅗ sa ugat na “오”, kaya idinadagdag ang -아요: 오 + 아요. Nagtatagpo ang ㅗ + ㅏ at nagiging ㅘ → 와요. Huwag isulat na “오아요” nang hindi pinagsama. Pareho ito sa 보다 → 봐요 at 주다 → 줘요 (ㅜ + ㅓ → ㅝ).',
      teacherEn: '오다 → 오 + 아요 → 와요. Like 보다 → 봐요, 주다 → 줘요.',
      compare: ['✗ 오아요', '✓ 와요']
    },
    {
      tag: 'Araw 3 · Salita',
      q: 'Ano ang kahulugan ng “월급”?',
      qEn: 'What does “월급” mean?',
      options: ['suweldo (salary)', 'trabaho (work)', 'tanghalian (lunch)', 'pamilya (family)'], answer: 0,
      tl: 'Ang 월급 ay suweldo (salary).',
      en: '월급 = salary. 일 = work, 점심 = lunch, 가족 = family.',
      teacherTl: 'Ang “월급” ay “suweldo / salary”. Halimbawa: 월급을 받아요 (Tumatanggap ako ng suweldo). Ang 일 ay trabaho, 점심 ay tanghalian, 가족 ay pamilya.',
      teacherEn: '월급 = salary; 일 = work, 점심 = lunch, 가족 = family.',
      compare: ['✓ 월급 = suweldo', '✗ 일 = trabaho']
    }
  ];

  /* ---------- Sunday Weekly Exam (10 questions · 100 pts) ---------- */
  const WEEK_EXAM = [
    {
      tag: 'Araw 1 · Gramatika',
      q: 'Alin ang tamang magalang na anyo ng “가다”?',
      qEn: 'Which is the correct polite present form of “가다”?',
      options: ['가요', '가어요', '가아요', '해요'], answer: 0,
      tl: 'ㅏ → -아요, at 가 + 아요 → 가요.',
      en: '가다 ends in ㅏ → -아요 → 가 + 아요 → 가요.',
      teacherTl: '가다 → ugat “가”, huling patinig ㅏ → -아요. 가 + 아요 → pinagsama → 가요. Mali ang “가어요” (maling patinig), “가아요” (hindi pinagsama), “해요” (para lamang sa 하다).',
      teacherEn: '가다 → 가 + 아요 → 가요.',
      compare: ['✗ 가어요 / 가아요', '✓ 가요']
    },
    {
      tag: 'Araw 1 · Gramatika',
      q: 'Alin ang tamang magalang na anyo ng “먹다”?',
      qEn: 'Which is the correct polite present form of “먹다”?',
      options: ['먹어요', '먹아요', '먹해요', '먹와요'], answer: 0,
      tl: 'ㅓ → -어요: 먹 + 어요 = 먹어요.',
      en: '먹다 has vowel ㅓ → add -어요 → 먹어요.',
      teacherTl: '먹다 → ugat “먹”, huling patinig ㅓ (hindi ㅏ o ㅗ) → -어요. 먹 + 어요 = 먹어요. Ang “먹아요” ay mali dahil -아요 ay para sa ㅏ/ㅗ. Ang “먹해요” ay mali dahil walang 하다 sa 먹다. Ang “먹와요” ay walang batayan.',
      teacherEn: '먹다 → ㅓ → 먹어요.',
      compare: ['✗ 먹아요', '✓ 먹어요']
    },
    {
      tag: 'Araw 2 · Gramatika',
      q: 'Piliin ang tamang panapos: “이것은 안전모 ___.”',
      qEn: 'Choose the right ending: “이것은 안전모 ___.”',
      options: ['예요', '이에요', '이', '가'], answer: 0,
      tl: 'Walang 받침 ang 안전모 (patinig ㅗ), kaya 예요.',
      en: '안전모 ends in a vowel, so use 예요 → 안전모예요.',
      teacherTl: 'Ang “안전모” ay nagtatapos sa patinig ㅗ (walang 받침), kaya 예요 ang tamang panapos: 안전모예요. Kapag may 받침 gaya ng 장갑, 이에요: 장갑이에요. Ang 이/가 ay para sa 있어요/없어요, hindi panapos.',
      teacherEn: 'Vowel-ending noun + 예요 (안전모예요); consonant-ending noun + 이에요 (장갑이에요).',
      compare: ['✓ 안전모예요', '✗ 안전모이에요']
    },
    {
      tag: 'Araw 3 · Gramatika',
      q: 'Punan: “시간이 ___.” (May oras ako.)',
      qEn: 'Fill in: “시간이 ___.” (I have time.)',
      options: ['있어요', '없어요', '이에요', '하세요'], answer: 0,
      tl: '있어요 = mayroon; 없어요 = wala.',
      en: '있어요 = there is / have; 없어요 = there is not / do not have.',
      teacherTl: 'Ang ibig sabihin ay “May oras ako.” Kaya “있어요” (mayroon) ang tamang salita: 시간이 있어요. Ang “없어요” ay “wala” (시간이 없어요 = wala akong oras) — kabaligtaran. Ang “이에요” ay panapos para sa pangngalan (학생이에요). Ang “하세요” ay pakiusap (gawin mo). Tandaan: may 받침 ang “시간” kaya “이” ang gamit: 시간이 있어요.',
      teacherEn: '있어요 = have/there is; 없어요 = do not have. 시간 ends in a consonant → 시간이 있어요.',
      compare: ['✓ 있어요 (mayroon)', '✗ 없어요 (wala)']
    },
    {
      tag: 'Araw 4 · Gramatika',
      q: 'Punan: “한국어를 ___.” (Gusto kong matuto ng Korean.)',
      qEn: 'Fill in: “한국어를 ___.” (I want to learn Korean.)',
      options: ['배우고 싶어요', '배워고 싶어요', '배우어요', '배워 싶어요'], answer: 0,
      tl: 'Ugat + 고 싶어요: 배우 + 고 싶어요.',
      en: 'Stem + 고 싶어요: 배우다 → 배우고 싶어요.',
      teacherTl: 'Ang “-고 싶어요” ay “gusto kong…”. Idagdag lang ito sa ugat: 배우다 → 배우 + 고 싶어요 = 배우고 싶어요. Hindi nagbabago ang ugat bago ang -고 (kaya hindi “배워고 싶어요”). Ang “배우어요” ay nawawala ang -고 싶어요. Ang “배워 싶어요” ay hindi tama ang pagkakabit.',
      teacherEn: '-고 싶어요 attaches to the stem without vowel change: 배우고 싶어요.',
      compare: ['✗ 배워고 싶어요', '✓ 배우고 싶어요']
    },
    {
      tag: 'Araw 5 · Gramatika',
      q: 'Piliin ang tamang pakiusap: “여기서 잠깐 ___.” (Pakihintay sandali.)',
      qEn: 'Choose the right polite request: “여기서 잠깐 ___.” (Please wait a moment here.)',
      options: ['기다리세요', '기다리으세요', '기다리어요', '기다려고'], answer: 0,
      tl: 'Walang 받침 ang 기다리다, kaya 기다리 + 세요 = 기다리세요.',
      en: '기다리다 ends in a vowel → add -세요 → 기다리세요.',
      teacherTl: 'Para sa magalang na pakiusap/utos, gamitin ang -(으)세요: may 받침 → -으세요 (읽으세요), walang 받침 → -세요 (기다리세요, 세수하세요). Ang “기다리다” ay walang 받침, kaya 기다리세요. Mali ang “기다리으세요” (may 받침 na wala naman), “기다리어요” (simpleng kasalukuyan), “기다려고” (layunin: “para maghintay”).',
      teacherEn: 'Vowel stem + -세요 → 기다리세요; consonant stem + -으세요 → 읽으세요.',
      compare: ['✗ 기다리으세요', '✓ 기다리세요']
    },
    {
      tag: 'Araw 2 · Salita',
      q: 'Ano ang kahulugan ng “장갑”?',
      qEn: 'What does “장갑” mean?',
      options: ['guwantes (gloves)', 'safety helmet (hard hat)', 'safety shoes', 'safety belt'], answer: 0,
      tl: 'Ang 장갑 ay guwantes (gloves).',
      en: '장갑 = gloves. 안전모 = safety helmet, 안전화 = safety shoes, 안전벨트 = safety belt.',
      teacherTl: 'Ang “장갑” ay “guwantes / gloves” — isinusuot sa kamay: 장갑을 꼭 끼세요. Ang 안전모 ay safety helmet, 안전화 ay safety shoes, 안전벨트 ay safety belt.',
      teacherEn: '장갑 = gloves; 안전모 = helmet, 안전화 = safety shoes.',
      compare: ['✓ 장갑 = guwantes', '✗ 안전모 = helmet']
    },
    {
      tag: 'Araw 4 · Salita',
      q: 'Ano ang kahulugan ng “배우다”?',
      qEn: 'What does “배우다” mean?',
      options: ['matuto (to learn)', 'magtrabaho (to work)', 'magsipilyo (to brush teeth)', 'matulog (to sleep)'], answer: 0,
      tl: 'Ang 배우다 ay matuto (to learn).',
      en: '배우다 = to learn. 일하다 = to work, 양치하다 = to brush teeth, 자다 = to sleep.',
      teacherTl: 'Ang “배우다” ay “matuto / to learn” — hal. 한국어를 배우고 싶어요 (Gusto kong matuto ng Korean). Ang magtrabaho ay 일하다 / 작업하다, magsipilyo ay 양치하다, matulog ay 자다.',
      teacherEn: '배우다 = to learn; 일하다 = work, 양치하다 = brush teeth, 자다 = sleep.',
      compare: ['✓ 배우다 = matuto', '✗ 자다 = matulog']
    },
    {
      tag: 'Araw 3 · Salita',
      q: 'Ano ang kahulugan ng “친구”?',
      qEn: 'What does “친구” mean?',
      options: ['kaibigan (friend)', 'pamilya (family)', 'guro (teacher)', 'estudyante (student)'], answer: 0,
      tl: 'Ang 친구 ay kaibigan (friend).',
      en: '친구 = friend. 가족 = family, 선생님 = teacher, 학생 = student.',
      teacherTl: 'Ang “친구” ay “kaibigan / friend” — hal. 친구가 있어요 (May kaibigan ako). Ang pamilya ay 가족, guro ay 선생님, estudyante ay 학생.',
      teacherEn: '친구 = friend; 가족 = family, 선생님 = teacher, 학생 = student.',
      compare: ['✓ 친구 = kaibigan', '✗ 가족 = pamilya']
    },
    {
      tag: 'Araw 5 · Salita',
      q: 'Ano ang kahulugan ng “끄다”?',
      qEn: 'What does “끄다” mean?',
      options: ['patayin (to turn off)', 'buksan (to turn on)', 'magbukas (to open)', 'maglinis (to clean)'], answer: 0,
      tl: 'Ang 끄다 ay patayin (to turn off).',
      en: '끄다 = to turn off. 켜다 = to turn on, 열다 = to open, 청소하다 = to clean.',
      teacherTl: 'Ang “끄다” ay “patayin / to turn off” — hal. 기계를 끄세요 (“Patayin ang makina”). Anyo: 끄다 → 끄세요 (ㅡ patinig). Ang “켜다” ay “buksan / i-on” (turn on) — kabaligtaran. Ang “열다” ay “magbukas” (open), “청소하다” ay “maglinis” (clean).',
      teacherEn: '끄다 = turn off; 켜다 = turn on; 열다 = open; 청소하다 = clean.',
      compare: ['✓ 끄다 = patayin', '✗ 켜다 = buksan']
    }
  ];

  /* ---------- Masked full-class ranking ---------- */
  const CLASSMATES = [
    { name: 'Emily A.', xp: 520, streak: 14, emoji: '👩' },
    { name: 'Maria S.', xp: 480, streak: 12, emoji: '👨' },
    { name: 'Juan P.', xp: 455, streak: 9, emoji: '🧑' },
    { name: 'Angelo G.', xp: 410, streak: 8, emoji: '👧' },
    { name: 'Rosa D.', xp: 380, streak: 6, emoji: '👦' },
    { name: 'Jose M.', xp: 330, streak: 4, emoji: '🧑' },
    { name: 'Karla L.', xp: 300, streak: 5, emoji: '👩‍🦱' },
    { name: 'Carlo R.', xp: 270, streak: 3, emoji: '👦' },
    { name: 'Mika T.', xp: 240, streak: 3, emoji: '👩' },
    { name: 'Nina V.', xp: 215, streak: 2, emoji: '👨' },
    { name: 'Paolo B.', xp: 190, streak: 2, emoji: '🧑' },
    { name: 'Jenny C.', xp: 165, streak: 1, emoji: '👧' },
    { name: 'Arnel F.', xp: 140, streak: 1, emoji: '👩' },
    { name: 'Danny H.', xp: 110, streak: 1, emoji: '👨' }
  ];
  function maskName(full) {
    const parts = String(full).trim().split(/\s+/);
    const first = parts[0] || '';
    const rest = parts.slice(1).join(' ');
    const shown = first.slice(0, 2);
    const initial = rest ? rest.replace(/[^A-Za-z]/g, '').slice(0, 1).toUpperCase() + '.' : '';
    return shown + '***' + (initial ? ' ' + initial : '');
  }

  /* =====================================================================
     STATE
     ===================================================================== */
  const state = {
    xp: 340,
    streak: 7,
    quizIndex: 0,
    quizAnswers: [null, null, null, null],
    quizLocked: [false, false, false, false],
    quizAwarded: false,
    quizDone: false,
    quizRunXp: 0,
    examAnswers: [null, null, null, null],
    examGraded: false,
    examAwarded: false,
    myRankPrev: 6,
    lastBadge: 'Baguhang Bituin',
    reviewDay: 1,
    reviewQuizActive: false,
    reviewIndex: 0,
    reviewAnswers: [],
    reviewLocked: [],
    reviewAwarded: false,
    reviewRunXp: 0,
    weekExamAnswers: [null, null, null, null, null, null, null, null, null, null],
    weekExamGraded: false,
    weekExamAwarded: false
  };

  /* =====================================================================
     HELPERS
     ===================================================================== */
  function badgeForXp(xp) {
    if (xp >= 500) return 'Dalubhasang Bituin';
    if (xp >= 400) return 'Gitnang Bituin';
    return 'Baguhang Bituin';
  }
  function popEl(el) {
    if (!el) return;
    el.classList.remove('pop');
    void el.offsetWidth;
    el.classList.add('pop');
  }
  let toastTimer = null;
  function showToast(msg, ms) {
    const t = $('xpToast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, ms || 1600);
  }

  /* ---------- Web Audio API sound effects ---------- */
  let audioCtx = null;
  function getAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }
  function tone(freq, start, dur, type, vol) {
    const ctx = getAudio();
    if (!ctx) return;
    const t0 = ctx.currentTime + start;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol || 0.18, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.03);
  }
  function playDingDong() {
    tone(659.25, 0, 0.18, 'sine', 0.2);
    tone(880.0, 0.14, 0.34, 'sine', 0.2);
    tone(1318.5, 0.14, 0.34, 'triangle', 0.05);
  }
  function playWrongBuzz() {
    tone(196.0, 0, 0.2, 'sawtooth', 0.13);
    tone(155.56, 0.17, 0.3, 'sawtooth', 0.12);
  }

  /* ---------- Korean TTS (Web Speech API, ko-KR) ---------- */
  let koVoice = null;
  function pickVoice() {
    if (!('speechSynthesis' in window)) return;
    const voices = window.speechSynthesis.getVoices() || [];
    koVoice = voices.find(function (v) { return v.lang === 'ko-KR'; }) ||
      voices.find(function (v) { return /^ko/i.test(v.lang); }) || null;
  }
  if ('speechSynthesis' in window) {
    pickVoice();
    window.speechSynthesis.onvoiceschanged = pickVoice;
  }
  function speakKo(text, rate) {
    if (!('speechSynthesis' in window)) {
      showToast('Hindi available ang audio sa browser na ito.', 2000);
      return null;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ko-KR';
    u.rate = rate || 0.9;
    u.pitch = 1;
    if (koVoice) u.voice = koVoice;
    window.speechSynthesis.speak(u);
    return u;
  }

  const GRAMMAR_SPEECH = '오늘의 문법은 아요, 어요 입니다. ' +
    '동사의 마지막 모음이 아 또는 오면 아요를 붙이고, 다른 모음이면 어요를 붙여요. ' +
    '하다로 끝나면 해요가 돼요. 예문을 들어 보세요. 가요. 먹어요. 작업해요.';
  function initGrammarSpeaker() {
    const btn = $('grammarSpk');
    if (!btn) return;
    let cur = null;
    btn.addEventListener('click', function () {
      const u = speakKo(GRAMMAR_SPEECH, 0.78);
      if (!u) return;
      cur = u;
      btn.classList.add('is-playing');
      let watch = null;
      const stop = function () {
        if (cur !== u) return;
        clearTimeout(watch);
        cur = null;
        btn.classList.remove('is-playing');
      };
      u.onend = stop;
      u.onerror = stop;
      watch = setTimeout(stop, 6000 + GRAMMAR_SPEECH.length * 300);
    });
  }

  let listenTimer = null;
  function playListening(qi) {
    const q = EXAM[qi];
    const statusEl = $('listenStatus' + qi);
    const btn = document.querySelector('.btn-listen[data-play="' + qi + '"]');
    if (!('speechSynthesis' in window)) {
      statusEl.textContent = 'Hindi suportado ng browser na ito ang audio.';
      return;
    }
    window.speechSynthesis.cancel();
    if (listenTimer) clearTimeout(listenTimer);
    btn.classList.add('is-playing');
    let count = 0;
    function speakOnce() {
      count += 1;
      statusEl.textContent = '🔊 Pinapatugtog… (' + count + ' / 2)';
      const u = new SpeechSynthesisUtterance(q.script);
      u.lang = 'ko-KR';
      u.rate = 0.82;
      if (koVoice) u.voice = koVoice;
      let finished = false;
      function done() {
        if (finished) return;
        finished = true;
        if (count < 2) {
          listenTimer = setTimeout(speakOnce, 1000);
        } else {
          statusEl.textContent = '✅ Tapos ang pakinig (2 beses)';
          btn.classList.remove('is-playing');
        }
      }
      u.onend = done;
      u.onerror = function () {
        finished = true;
        statusEl.textContent = 'May problema sa audio. Pindutin ulit ang button.';
        btn.classList.remove('is-playing');
      };
      listenTimer = setTimeout(done, 6000);
      window.speechSynthesis.speak(u);
    }
    speakOnce();
  }

  /* ---------- Teacher speech bubble ---------- */
  function teacherBubble(t) {
    if (!t) return '';
    const compare = (t.compare && t.compare.length)
      ? '<div class="teacher-compare">' + t.compare.map(function (c, i) {
          return '<span class="' + (i === 0 ? 'tc-no' : 'tc-ok') + '">' + escapeHtml(c) + '</span>';
        }).join('') + '</div>'
      : '';
    return '<div class="teacher-bubble" role="alert">' +
      '<div class="teacher-face" aria-hidden="true">👩‍🏫</div>' +
      '<div class="teacher-say">' +
        '<span class="teacher-name">Teacher Byeol · Guro</span>' +
        '<p class="teacher-tl">' + escapeHtml(t.tl || '') + '</p>' +
        (t.en ? '<p class="teacher-en"><span class="mini-lang en">EN</span>' + escapeHtml(t.en) + '</p>' : '') +
        compare +
      '</div>' +
    '</div>';
  }

  /* ---------- Header / XP ---------- */
  function updateHeader(animate) {
    $('streakVal').textContent = state.streak;
    $('xpVal').textContent = state.xp;
    const badge = badgeForXp(state.xp);
    $('badgeVal').textContent = badge;
    if (animate) popEl($('xpPill'));
    if (badge !== state.lastBadge) {
      state.lastBadge = badge;
      popEl($('badgePill'));
      setTimeout(function () { showToast('🏅 Nakuha ang badge: ' + badge, 2200); }, 1300);
    }
  }
  function addXp(n) {
    state.xp += n;
    updateHeader(true);
    updateHomeStatus();
    renderRanking();
    showToast('+' + n + ' XP ⚡');
  }

  /* ---------- Tabs ---------- */
  function switchTab(name) {
    document.querySelectorAll('.tab-pane').forEach(function (p) {
      p.classList.toggle('is-active', p.dataset.tab === name);
    });
    document.querySelectorAll('#bottomNav .nav-btn').forEach(function (b) {
      b.classList.toggle('is-active', b.dataset.go === name);
    });
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    window.scrollTo(0, 0);
    if (name === 'rank') renderRanking();
    if (name === 'home') updateHomeStatus();
  }

  function openWeekTab(mode) {
    const review = $('weekReviewPane');
    const exam = $('weekExamPane');
    const isExam = mode === 'exam' || mode === 'weekly';
    review.hidden = isExam;
    exam.hidden = !isExam;
    $('weekSegReview').classList.toggle('is-active', !isExam);
    $('weekSegExam').classList.toggle('is-active', isExam);
    $('weekSegReview').setAttribute('aria-selected', String(!isExam));
    $('weekSegExam').setAttribute('aria-selected', String(isExam));
  }

  document.addEventListener('click', function (e) {
    const go = e.target.closest('[data-go]');
    if (go) { switchTab(go.dataset.go); return; }
    const weekOpen = e.target.closest('[data-week-open]');
    if (weekOpen) { switchTab('week'); openWeekTab(weekOpen.dataset.weekOpen); return; }
    const weekTab = e.target.closest('[data-week-tab]');
    if (weekTab) { openWeekTab(weekTab.dataset.weekTab); window.scrollTo(0, 0); return; }
    const say = e.target.closest('[data-say]');
    if (say) {
      e.preventDefault();
      speakKo(say.dataset.say, 0.88);
    }
  });

  /* =====================================================================
     TAB 1 · Umaga ① — Gramatika × salita (pagpapalit)
     ===================================================================== */
  let swapIndex = -1;
  const swapDone = {};
  function swapDoneCount() {
    return SWAP.filter(function (it) { return swapDone[it.verb]; }).length;
  }
  function renderVerbChips() {
    $('verbChips').innerHTML = SWAP.map(function (item, i) {
      let cls = 'verb-chip';
      if (i === swapIndex) cls += ' is-active';
      if (swapDone[item.verb]) cls += ' is-done';
      return '<button type="button" class="' + cls + '" data-swap="' + i + '">' +
        (swapDone[item.verb] ? '✓ ' : '') + escapeHtml(item.verb) + '</button>';
    }).join('');
    $('swapCount').textContent = swapDoneCount() + ' / ' + SWAP.length + ' pangungusap';
  }
  function selectSwapVerb(i) {
    swapIndex = i;
    const item = SWAP[i];
    renderVerbChips();
    const box = $('swapSentence');
    box.className = 'swap-panel';
    const order = Math.random() < 0.5 ? [item.wrong, item.correct] : [item.correct, item.wrong];
    box.innerHTML =
      '<p class="swap-sentence"><span>' + escapeHtml(item.before) + '</span> ' +
      '<span class="swap-blank" id="swapBlank">' + escapeHtml(item.verb) + '</span></p>' +
      '<div class="choices" id="swapChoices">' +
      order.map(function (form) {
        return '<button type="button" class="choice-btn" data-form="' + escapeHtml(form) + '">' + escapeHtml(form) + '</button>';
      }).join('') +
      '</div>' +
      '<div class="teacher-slot" id="swapTeacher" hidden></div>';
    box.querySelectorAll('.choice-btn').forEach(function (b) {
      b.addEventListener('click', function () { chooseSwapForm(i, b); });
    });
  }
  function chooseSwapForm(i, btn) {
    if (i !== swapIndex) return;
    const item = SWAP[i];
    if (btn.dataset.form === item.correct) {
      playDingDong();
      swapDone[item.verb] = true;
      renderVerbChips();
      const box = $('swapSentence');
      const allDone = swapDoneCount() === SWAP.length;
      box.innerHTML =
        '<p class="swap-sentence"><span>' + escapeHtml(item.before) + '</span> ' +
        '<span class="swap-blank is-filled">' + escapeHtml(item.correct) + '</span></p>' +
        '<div class="swap-result-top">' +
        '<span class="swap-rule-pill">' + escapeHtml(item.rule) + '</span>' +
        '<button type="button" class="btn-listen swap-listen" data-say="' + escapeHtml(item.full) + '">🔊 Pakinggan ulit</button>' +
        '</div>' +
        '<div class="swap-mean"><span class="mini-lang tl">TL</span>' + escapeHtml(item.meaningTl) + '</div>' +
        '<div class="swap-mean"><span class="mini-lang en">EN</span>' + escapeHtml(item.meaningEn) + '</div>' +
        '<p class="swap-msg">' + (allDone
          ? '🎉 Kumpleto na ang 6 pangungusap! Magpatuloy sa Umaga ② flashcard!'
          : '✅ Kumpleto ang pangungusap! Pumili ng ibang salita para gumawa ulit 👆') + '</p>';
      speakKo(item.full, 0.88);
      if (allDone) showToast('🎉 6/6 pangungusap!', 1800);
    } else {
      playWrongBuzz();
      btn.classList.add('is-wrong');
      btn.disabled = true;
      const slot = $('swapTeacher');
      if (slot) {
        slot.hidden = false;
        slot.innerHTML = teacherBubble({ tl: item.tl, en: item.en, compare: item.compare }) +
          '<p class="lunch-hint-text">💡 ' + escapeHtml(item.hint) + ' <b>Subukan ulit!</b></p>';
      }
    }
  }
  function initSwap() {
    renderVerbChips();
    $('verbChips').addEventListener('click', function (e) {
      const b = e.target.closest('.verb-chip');
      if (b) selectSwapVerb(Number(b.dataset.swap));
    });
  }

  /* =====================================================================
     TAB 1 · Umaga ② — Mabilis na Flashcard (25 salita)
     ===================================================================== */
  const flash = { deck: [], mastered: 0, awarded: false, done: false };
  function renderFlashCard() {
    if (!flash.deck.length) return;
    const w = flash.deck[0];
    const total = DAY1_WORDS.length;
    const pos = Math.min(total, flash.mastered + 1);
    $('flashPos').textContent = pos + ' / ' + total;
    $('flashBar').style.width = (pos / total * 100) + '%';
    $('flashFrontTag').textContent = POS_LABEL[w.pos] || w.pos || 'Salita';
    $('flashKo').textContent = w.korean;
    $('flashPron').textContent = '[' + w.pronunciation + ']';
    $('flashEn').textContent = w.english;
    $('flashTl').textContent = w.tagalog;
    $('flashEx').textContent = w.example_ko;
    $('flashExEn').textContent = w.example_en || '';
  }
  function initFlash() {
    flash.deck = DAY1_WORDS.slice();
    flash.mastered = 0;
    flash.done = false;
    $('flashArea').hidden = false;
    $('flashDone').hidden = true;
    renderFlashCard();
  }
  function flashKnow() {
    if (flash.done || !flash.deck.length) return;
    flash.deck.shift();
    flash.mastered += 1;
    if (!flash.deck.length) { finishFlash(); return; }
    renderFlashCard();
  }
  function flashAgain() {
    if (flash.done || !flash.deck.length) return;
    if (flash.deck.length === 1) {
      showToast('Huling card na ito! ✅ Pindutin ang “Alam ko” para matapos.', 1600);
      return;
    }
    flash.deck.push(flash.deck.shift());
    showToast('🔄 Inilipat sa dulo — ulitin mamaya', 1100);
    renderFlashCard();
  }
  function finishFlash() {
    flash.done = true;
    $('flashArea').hidden = true;
    const done = $('flashDone');
    done.hidden = false;
    const fresh = !flash.awarded;
    if (fresh) {
      flash.awarded = true;
      addXp(15);
    }
    $('flashXpNote').textContent = fresh ? '+15 XP naidagdag!' : 'Practice — ang XP ay ibinibigay lang sa unang beses.';
    playDingDong();
    spawnConfettiIn($('flashConfetti'));
  }
  function initFlashEvents() {
    $('flashSpk').addEventListener('click', function () {
      if (flash.deck.length) speakKo(flash.deck[0].korean, 0.85);
    });
    $('flashExSpk').addEventListener('click', function () {
      if (flash.deck.length) speakKo(flash.deck[0].example_ko, 0.88);
    });
    $('flashKnowBtn').addEventListener('click', flashKnow);
    $('flashAgainBtn').addEventListener('click', flashAgain);
    $('flashRestartBtn').addEventListener('click', initFlash);
  }

  /* =====================================================================
     TAB 1 · Tanghali — 30-segundong Misyon (3 tanong)
     ===================================================================== */
  let lunchQuestions = [];
  let lunchIndex = 0;
  let lunchLocked = false;
  let lunchAwarded = false;

  function pickLunchQuestions() {
    const meaning = LUNCH_BANK.filter(function (q) { return q.type === 'meaning'; });
    const blank = LUNCH_BANK.filter(function (q) { return q.type === 'blank'; });
    function pickOne(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
    const qs = [pickOne(meaning), pickOne(blank)];
    const rest = LUNCH_BANK.filter(function (q) { return qs.indexOf(q) === -1; });
    qs.push(pickOne(rest));
    return shuffleArr(qs);
  }

  function renderLunchQuestion() {
    const q = lunchQuestions[lunchIndex];
    lunchLocked = false;
    $('lunchCount').textContent = (lunchIndex + 1) + ' / 3';
    $('lunchBar').style.width = ((lunchIndex + 1) / 3 * 100) + '%';
    $('lunchQ').innerHTML =
      '<span class="q-badge">Tanong ' + (lunchIndex + 1) + ' · ' + escapeHtml(q.tag) + '</span>' +
      (q.word ? '<div class="lunch-word">' + escapeHtml(q.word) + '</div>' : '') +
      '<p class="q-text">' + escapeHtml(q.prompt) + '</p>' +
      '<p class="q-en">' + escapeHtml(q.promptEn || '') + '</p>' +
      (q.sentence ? '<p class="lunch-sentence">' + escapeHtml(q.sentence) + '</p>' : '');
    const box = $('lunchOptions');
    const letters = ['A', 'B', 'C', 'D'];
    box.innerHTML = shuffleArr(q.options).map(function (opt, i) {
      return '<button type="button" class="option" data-opt="' + escapeHtml(opt) + '">' +
        '<span class="opt-letter">' + letters[i] + '</span><span class="opt-text">' + escapeHtml(opt) + '</span></button>';
    }).join('');
    box.querySelectorAll('.option').forEach(function (b) {
      b.addEventListener('click', function () { chooseLunchOption(b); });
    });
    const hint = $('lunchHint');
    hint.hidden = true;
    hint.className = 'lunch-hint';
    hint.innerHTML = '';
    $('lunchNextBtn').hidden = true;
  }

  function chooseLunchOption(btn) {
    if (lunchLocked) return;
    const q = lunchQuestions[lunchIndex];
    const chosen = btn.dataset.opt;
    const hint = $('lunchHint');
    if (chosen === q.answer) {
      lunchLocked = true;
      playDingDong();
      document.querySelectorAll('#lunchOptions .option').forEach(function (el) {
        el.disabled = true;
        if (el.dataset.opt === q.answer) el.classList.add('is-correct');
        else el.classList.add('is-dim');
      });
      hint.hidden = false;
      hint.className = 'lunch-hint is-good';
      hint.innerHTML =
        '<div class="feedback-title">Tama! ✅</div>' +
        '<div class="explain tl"><span class="ex-label">TL · TAGALOG</span>' + escapeHtml(q.tl) + '</div>' +
        '<div class="explain en"><span class="ex-label">EN · ENGLISH</span>' + escapeHtml(q.en) + '</div>';
      const next = $('lunchNextBtn');
      next.hidden = false;
      next.textContent = lunchIndex === 2 ? 'Tapos ang misyon! 🎉' : 'Susunod na tanong →';
    } else {
      playWrongBuzz();
      btn.classList.add('is-wrong');
      btn.disabled = true;
      hint.hidden = false;
      hint.className = 'lunch-hint is-bad';
      hint.innerHTML =
        '<div class="feedback-title">Hindi pa tama — basahin ang paliwanag ni Teacher 👇</div>' +
        teacherBubble({ tl: q.teacherTl, en: q.teacherEn, compare: q.compare }) +
        '<p class="lunch-hint-text">💡 ' + escapeHtml(q.hint) + ' <b>Subukan ulit!</b></p>';
    }
  }

  function finishLunch() {
    $('lunchPlay').hidden = true;
    const done = $('lunchDone');
    done.hidden = false;
    const fresh = !lunchAwarded;
    if (fresh) {
      lunchAwarded = true;
      addXp(10);
    }
    $('lunchDoneTitle').textContent = fresh ? '✅ Tapos na ang misyon sa tanghali! (+10 XP)' : '✅ Tapos na ang misyon sa tanghali! (practice)';
    $('lunchDoneSub').textContent = fresh
      ? 'Tama ang lahat ng 3 tanong mula sa 25 salita ngayon! Lakasan pa ang loob sa hapon!'
      : 'Practice — ang XP ay ibinibigay lang sa unang beses.';
    const step = $('stepLunch');
    step.classList.add('is-done');
    step.textContent = '🍱 Tanghali ✓';
    playDingDong();
    spawnConfettiIn($('lunchConfetti'));
  }

  function startLunchMission() {
    lunchQuestions = pickLunchQuestions();
    lunchIndex = 0;
    lunchLocked = false;
    $('lunchDone').hidden = true;
    $('lunchPlay').hidden = false;
    renderLunchQuestion();
  }
  function initLunchMission() {
    startLunchMission();
    $('lunchNextBtn').addEventListener('click', function () {
      if (!lunchLocked) return;
      if (lunchIndex < 2) {
        lunchIndex += 1;
        renderLunchQuestion();
      } else {
        finishLunch();
      }
    });
    $('lunchRetryBtn').addEventListener('click', function () {
      startLunchMission();
      const card = $('lunchCard');
      const top = card.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    });
  }

  /* ---------- Home: status text ---------- */
  function updateHomeStatus() {
    const st = $('eveningStatus');
    const stepEvening = $('stepEvening');
    if (state.quizDone) {
      st.textContent = '✅ Tapos na ang daily test ngayon! 🔥 ' + state.streak + ' araw na sunod-sunod · pwede mong tingnan ulit ang resulta.';
      stepEvening.classList.add('is-done');
      stepEvening.textContent = '🌙 Gabi ✓';
    } else {
      st.textContent = 'Hindi pa nasasagutan ang pagsusulit ngayong araw.';
      stepEvening.classList.remove('is-done');
      stepEvening.textContent = '🌙 Pagsusulit sa gabi';
    }
  }

  /* =====================================================================
     TAB 2 · Pang-araw-araw na Pagsusulit
     ===================================================================== */
  function renderQuizQuestion() {
    const i = state.quizIndex;
    const q = QUIZ[i];
    $('quizTag').textContent = q.tag;
    $('quizQuestion').textContent = q.q;
    $('quizQEn').textContent = q.qEn || '';
    $('quizCount').textContent = (i + 1) + ' / 4';
    $('quizProgressBar').style.width = ((i + 1) / 4 * 100) + '%';
    const box = $('quizOptions');
    box.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D'];
    q.options.forEach(function (opt, oi) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'option';
      b.dataset.oi = oi;
      b.innerHTML = '<span class="opt-letter">' + letters[oi] + '</span><span class="opt-text">' + escapeHtml(opt) + '</span>';
      b.addEventListener('click', function () { selectQuizOption(oi); });
      box.appendChild(b);
    });
    $('quizFeedback').hidden = true;
    $('quizNextBtn').hidden = true;
    const t = $('quizTeacher');
    t.hidden = true;
    t.innerHTML = '';
  }

  function selectQuizOption(oi) {
    const i = state.quizIndex;
    if (state.quizLocked[i]) return;
    state.quizLocked[i] = true;
    state.quizAnswers[i] = oi;
    const q = QUIZ[i];
    const opts = document.querySelectorAll('#quizOptions .option');
    opts.forEach(function (el, k) {
      el.disabled = true;
      if (k === q.answer) el.classList.add('is-correct');
      else if (k === oi) el.classList.add('is-wrong');
      else el.classList.add('is-dim');
    });
    const correct = oi === q.answer;
    let gained = 0;
    if (correct) {
      playDingDong();
      if (!state.quizAwarded) {
        gained = 10;
        state.quizRunXp += 10;
        addXp(10);
      }
    } else {
      playWrongBuzz();
    }
    const fb = $('quizFeedback');
    fb.hidden = false;
    fb.className = 'feedback ' + (correct ? 'good' : 'bad');
    $('quizFeedbackTitle').textContent = correct
      ? (gained ? 'Tama! +10 XP 🎉' : 'Tama! 🎉')
      : 'Hindi pa tama — mali ang sagot';
    $('quizFeedbackAnswer').innerHTML = correct
      ? 'Tamang sagot: <b>' + escapeHtml(q.options[q.answer]) + '</b>'
      : 'Tamang sagot: <b>' + escapeHtml(q.options[q.answer]) + '</b>';
    $('quizExplainEn').textContent = q.en;
    $('quizExplainTl').textContent = q.tl;
    const teacher = $('quizTeacher');
    if (!correct) {
      teacher.hidden = false;
      teacher.innerHTML = teacherBubble({ tl: q.teacherTl, en: q.teacherEn, compare: q.compare });
    } else {
      teacher.hidden = true;
      teacher.innerHTML = '';
    }
    const next = $('quizNextBtn');
    next.hidden = false;
    next.textContent = i === 3 ? 'Tingnan ang resulta 🎉' : 'Susunod na tanong →';
  }

  $('quizNextBtn').addEventListener('click', function () {
    if (state.quizIndex < 3) {
      state.quizIndex += 1;
      renderQuizQuestion();
      const card = document.querySelector('#quizPlay .quiz-card');
      const top = card.getBoundingClientRect().top + window.scrollY - 100;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    } else {
      finishQuiz();
    }
  });

  function spawnConfettiIn(layer) {
    if (!layer) return;
    layer.innerHTML = '';
    const emojis = ['🔥', '⭐', '🎉', '💚', '⚡', '✨', '🏅'];
    for (let i = 0; i < 16; i++) {
      const p = document.createElement('span');
      p.className = 'confetti-piece';
      p.textContent = emojis[i % emojis.length];
      p.style.left = (4 + Math.random() * 90) + '%';
      p.style.animationDelay = (Math.random() * 0.9) + 's';
      p.style.fontSize = (16 + Math.random() * 14) + 'px';
      layer.appendChild(p);
    }
    setTimeout(function () { layer.innerHTML = ''; }, 4200);
  }
  function spawnConfetti() {
    spawnConfettiIn($('quizConfetti'));
  }

  function finishQuiz() {
    const correctCount = state.quizAnswers.reduce(function (n, a, i) {
      return n + (a === QUIZ[i].answer ? 1 : 0);
    }, 0);
    let fresh = false;
    if (!state.quizAwarded) {
      state.quizAwarded = true;
      fresh = true;
      if (correctCount === QUIZ.length) {
        state.quizRunXp += 10;
        addXp(10);
      }
      if (!state.quizDone) {
        state.quizDone = true;
        state.streak += 1;
        updateHeader(true);
        popEl($('streakPill'));
        showToast('🔥 ' + state.streak + ' araw na sunod-sunod!', 2200);
      }
    } else {
      state.quizDone = true;
      updateHeader(false);
    }

    $('quizPlay').hidden = true;
    $('quizResult').hidden = false;
    $('quizScoreVal').textContent = correctCount + ' / 4';
    $('quizXpVal').textContent = fresh ? '+' + state.quizRunXp + ' XP' : 'Practice mode';
    $('quizResultTitle').textContent = fresh
      ? '🔥 ' + state.streak + ' araw na sunod-sunod na pagpasok!'
      : 'Practice completed — ulit ulit!';
    $('quizResultSub').textContent = fresh
      ? 'Tama ' + correctCount + '×10 XP' + (correctCount === 4 ? ' + 10 XP perfect bonus' : '') + ' · Panatilihin ang apoy bukas!'
      : 'Ang “Ulitin” ay practice mode. Ang XP ay ibinibigay lang sa unang beses.';

    const rev = $('quizReview');
    const wrong = QUIZ.map(function (q, i) { return { q: q, i: i }; })
      .filter(function (o) { return state.quizAnswers[o.i] !== o.q.answer; });
    if (wrong.length === 0) {
      rev.innerHTML = '<div class="review-item"><b>🎉 Tama lahat! Perpekto!</b>Naiintindihan mo nang buo ang pinag-aralan ngayon. Ituloy ang ganito bukas!</div>';
    } else {
      rev.innerHTML = '<h3>Balikan ang mga mali — may paliwanag si Teacher</h3>' + wrong.map(function (o) {
        const q = o.q;
        const picked = state.quizAnswers[o.i];
        return '<div class="review-item"><b>Q' + (o.i + 1) + '. ' + escapeHtml(q.q) + '</b>' +
          'Tamang sagot: <span class="ok">' + escapeHtml(q.options[q.answer]) + '</span> · Napili mo: <span class="no">' +
          escapeHtml(picked == null ? '(hindi nasagot)' : q.options[picked]) + '</span>' +
          teacherBubble({ tl: q.teacherTl, en: q.teacherEn, compare: q.compare }) +
          '</div>';
      }).join('');
    }
    spawnConfetti();
    updateHomeStatus();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  $('quizRetryBtn').addEventListener('click', function () {
    state.quizIndex = 0;
    state.quizAnswers = [null, null, null, null];
    state.quizLocked = [false, false, false, false];
    state.quizRunXp = 0;
    $('quizResult').hidden = true;
    $('quizPlay').hidden = false;
    renderQuizQuestion();
    window.scrollTo({ top: 0, behavior: 'auto' });
  });

  /* =====================================================================
     TAB 3 · Buwanang Mock Exam
     ===================================================================== */
  function renderExamQuestions() {
    const wrap = $('examQuestions');
    wrap.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D'];
    EXAM.forEach(function (q, qi) {
      const card = document.createElement('div');
      card.className = 'card exam-q';
      card.dataset.q = qi;
      const tagClass = q.type === 'listen' ? 'q-badge q-listen' : 'q-badge q-read';
      let inner = '<div class="exam-q-head"><span class="' + tagClass + '">' + q.tag + '</span><span class="q-point">' + q.points + ' puntos</span></div>' +
        '<p class="exam-q-text">' + escapeHtml(q.instruction) + '</p>' +
        '<p class="exam-q-text en">' + escapeHtml(q.instructionEn || '') + '</p>';
      if (q.type === 'listen') {
        inner += '<button type="button" class="btn-listen" data-play="' + qi + '">🔊 Pakinggan <small>2×</small></button>' +
          '<p class="listen-status" id="listenStatus' + qi + '">Pindutin para marinig nang 2 beses ang pangungusap sa Korean</p>';
      }
      if (q.sign) {
        inner += '<div class="sign-board"><span class="sign-emoji" aria-hidden="true">' + q.sign.emoji + '</span>' +
          '<span class="sign-text">' + escapeHtml(q.sign.text) + '</span></div>';
      }
      inner += '<p class="exam-q-prompt">' + escapeHtml(q.prompt) + '</p>' +
        (q.promptEn ? '<p class="q-en">' + escapeHtml(q.promptEn) + '</p>' : '') +
        '<div class="options" id="examOpts' + qi + '"></div>';
      card.innerHTML = inner;
      wrap.appendChild(card);
      const opts = card.querySelector('#examOpts' + qi);
      q.options.forEach(function (opt, oi) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'option';
        b.dataset.qi = qi;
        b.dataset.oi = oi;
        b.innerHTML = '<span class="opt-letter">' + letters[oi] + '</span><span class="opt-text">' + escapeHtml(opt) + '</span>';
        b.addEventListener('click', function () { selectExamOption(qi, oi); });
        opts.appendChild(b);
      });
    });
    wrap.querySelectorAll('.btn-listen').forEach(function (btn) {
      btn.addEventListener('click', function () { playListening(Number(btn.dataset.play)); });
    });
  }

  function selectExamOption(qi, oi) {
    if (state.examGraded) return;
    state.examAnswers[qi] = oi;
    document.querySelectorAll('#examOpts' + qi + ' .option').forEach(function (el, k) {
      el.classList.toggle('is-selected', k === oi);
    });
    $('examWarn').hidden = true;
  }

  function gradeExam() {
    if (state.examGraded) return;
    state.examGraded = true;
    let correctCount = 0;
    let unanswered = 0;
    EXAM.forEach(function (q, qi) {
      const chosen = state.examAnswers[qi];
      if (chosen == null) unanswered += 1;
      if (chosen === q.answer) correctCount += 1;
      const opts = document.querySelectorAll('#examOpts' + qi + ' .option');
      opts.forEach(function (el, oi) {
        el.disabled = true;
        el.classList.remove('is-selected');
        if (oi === q.answer) el.classList.add('is-correct');
        else if (oi === chosen) el.classList.add('is-wrong');
        else el.classList.add('is-dim');
      });
      const card = document.querySelector('.exam-q[data-q="' + qi + '"]');
      const isRight = chosen === q.answer;
      let ex = card.querySelector('.exam-explain');
      if (!ex) {
        ex = document.createElement('div');
        ex.className = 'exam-explain';
        card.appendChild(ex);
      }
      ex.innerHTML =
        (isRight ? '' : teacherBubble({ tl: q.teacherTl, en: q.teacherEn, compare: q.compare })) +
        '<div class="feedback ' + (isRight ? 'good' : 'bad') + '" style="margin-top:10px">' +
        '<div class="feedback-title">' + (isRight ? 'Tama! ✅' : 'Hindi pa tama — may paliwanag si Teacher sa itaas') + '</div>' +
        '<p class="feedback-answer">Tamang sagot: <b>' + escapeHtml(q.options[q.answer]) + '</b>' +
        (isRight ? '' : ' · Napili mo: <b>' + (chosen == null ? '(hindi nasagot)' : escapeHtml(q.options[chosen])) + '</b>') + '</p>' +
        '<div class="explain tl"><span class="ex-label">TL · TAGALOG</span>' + escapeHtml(q.explainTl) + '</div>' +
        '<div class="explain en"><span class="ex-label">EN · ENGLISH</span>' + escapeHtml(q.explainEn) + '</div></div>';
    });

    const score = correctCount * 25;
    let gained = 0;
    if (!state.examAwarded) {
      state.examAwarded = true;
      gained = 20 + correctCount * 15 + (correctCount === 4 ? 20 : 0);
      if (gained > 0) addXp(gained);
    }
    const warn = $('examWarn');
    if (unanswered > 0) {
      warn.hidden = false;
      warn.textContent = 'May ' + unanswered + ' tanong na hindi nasagot — itinuring na mali.';
    }
    const gradeBtn = $('examGradeBtn');
    gradeBtn.disabled = true;
    gradeBtn.textContent = 'Nakita na ang puntos ✓';

    renderExamResult(score, correctCount, gained);
  }

  function growthSvg(score) {
    const pts = [45, 62, 74, score];
    const labels = ['1st', '2nd', '3rd', 'Ngayon'];
    const W = 340, H = 200, padL = 34, padR = 16, padT = 22, padB = 28;
    const plotH = H - padT - padB;
    const x = function (i) { return padL + i * ((W - padL - padR) / 3); };
    const y = function (v) { return padT + (1 - v / 100) * plotH; };
    let s = '<svg class="growth-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Growth graph: 1st 45, 2nd 62, 3rd 74, ngayon ' + score + ' puntos">';
    s += '<defs><linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#58CC02" stop-opacity="0.32"/>' +
      '<stop offset="100%" stop-color="#58CC02" stop-opacity="0.02"/></linearGradient></defs>';
    [0, 25, 50, 75, 100].forEach(function (v) {
      s += '<line class="grid-line" x1="' + padL + '" y1="' + y(v) + '" x2="' + (W - padR) + '" y2="' + y(v) + '"/>';
      s += '<text class="axis-text" x="' + (padL - 5) + '" y="' + (y(v) + 3) + '" text-anchor="end">' + v + '</text>';
    });
    s += '<line class="pass-line" x1="' + padL + '" y1="' + y(80) + '" x2="' + (W - padR) + '" y2="' + y(80) + '"/>';
    s += '<text class="pass-text" x="' + (W - padR) + '" y="' + (y(80) - 4) + '" text-anchor="end">target: 80</text>';
    let area = 'M ' + x(0) + ' ' + y(pts[0]);
    for (let i = 1; i < 4; i++) area += ' L ' + x(i) + ' ' + y(pts[i]);
    area += ' L ' + x(3) + ' ' + y(0) + ' L ' + x(0) + ' ' + y(0) + ' Z';
    s += '<path class="area" d="' + area + '"/>';
    let line = 'M ' + x(0) + ' ' + y(pts[0]);
    for (let i = 1; i < 4; i++) line += ' L ' + x(i) + ' ' + y(pts[i]);
    s += '<path class="line" pathLength="1" d="' + line + '"/>';
    for (let i = 0; i < 4; i++) {
      const last = i === 3;
      s += '<circle class="dot' + (last ? ' dot-now' : '') + '" cx="' + x(i) + '" cy="' + y(pts[i]) + '" r="' + (last ? 6.5 : 4.5) + '"/>';
      s += '<text class="val-text' + (last ? ' val-now' : '') + '" x="' + x(i) + '" y="' + (y(pts[i]) - 10) + '" text-anchor="middle">' + pts[i] + '</text>';
      s += '<text class="axis-text" x="' + x(i) + '" y="' + (H - 8) + '" text-anchor="middle">' + labels[i] + '</text>';
    }
    s += '</svg>';
    return s;
  }

  function renderExamResult(score, correctCount, gained) {
    const listenCorrect = [0, 1].filter(function (i) { return state.examAnswers[i] === EXAM[i].answer; }).length;
    const readCorrect = [2, 3].filter(function (i) { return state.examAnswers[i] === EXAM[i].answer; }).length;
    const pass = score >= 80;
    const delta = score - 74;
    const deltaText = (delta >= 0 ? '+' : '') + delta + ' puntos';

    const el = $('examResult');
    el.hidden = false;
    el.innerHTML =
      '<div class="card exam-result-card">' +
        '<div class="score-ring ' + (pass ? 'is-pass' : 'is-fail') + '" style="--p:' + score + '"><span class="score-inner"><b>' + score + '</b><small>pts</small></span></div>' +
        '<p class="exam-score-msg">' + (pass ? '🎉 Pumasa! 80 puntos o higit pa!' : 'Kulang pa ng ' + (80 - score) + ' puntos para sa passing!') + '</p>' +
        '<p class="exam-score-sub">' + correctCount + ' sa 4 ang tama · ' + (pass ? 'Napakagaling!' : 'Basahin mabuti ang paliwanag ni Teacher.') + '</p>' +
        '<div class="exam-breakdown"><span>🎧 Pakinig ' + listenCorrect + ' / 2</span><span>📖 Pagbasa ' + readCorrect + ' / 2</span></div>' +
        '<span class="exam-xp-badge">' + (gained > 0 ? '⚡ +' + gained + ' XP (pagsubok 20 + tama ' + correctCount + '×15' + (correctCount === 4 ? ' + perfect 20' : '') + ')' : 'Practice mode — ang XP ay ibinibigay lang sa unang beses') + '</span>' +
        '<div class="growth-card">' +
          '<div class="growth-head"><h3>📈 Growth graph ng buwan</h3><span class="growth-delta">vs. nakaraan: ' + deltaText + '</span></div>' +
          growthSvg(score) +
        '</div>' +
        '<p class="exam-score-sub" style="margin-bottom:10px">Nasa itaas na question card ang paliwanag ng Teacher sa mga mali.</p>' +
        '<div class="result-actions"><button type="button" class="btn btn-ghost btn-block" id="examRetryBtn">🔄 Ulitin (practice)</button></div>' +
      '</div>';

    $('examRetryBtn').addEventListener('click', resetExam);

    setTimeout(function () {
      const top = el.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }, 60);
  }

  function resetExam() {
    state.examAnswers = [null, null, null, null];
    state.examGraded = false;
    $('examResult').hidden = true;
    $('examResult').innerHTML = '';
    $('examWarn').hidden = true;
    const gradeBtn = $('examGradeBtn');
    gradeBtn.disabled = false;
    gradeBtn.textContent = 'I-check ang mga sagot';
    renderExamQuestions();
    window.scrollTo(0, 0);
  }

  /* =====================================================================
     TAB 4 · Pagsasanay sa Application Form
     ===================================================================== */
  const GIVEN_NAME_GUESSES = [
    'MARIA', 'JUAN', 'JOSE', 'ANA', 'JESUS', 'CARLO', 'ANGELO', 'JOHN', 'MARY', 'MARK', 'JAMES',
    'MICHAEL', 'JENNY', 'JENNIFER', 'ROSE', 'ANN', 'ANNA', 'PETER', 'PAUL', 'LUIS', 'CRISTINA',
    'KRISTINE', 'NICOLE', 'RICA', 'JAY', 'JAYSON', 'MARY JANE', 'JOHN PAUL', 'MARY GRACE'
  ];
  function calcAge(dobStr) {
    const d = new Date(dobStr + 'T00:00:00');
    if (isNaN(d.getTime())) return null;
    const now = new Date();
    let age = now.getFullYear() - d.getFullYear();
    const m = now.getMonth() - d.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age -= 1;
    return age;
  }
  function clearFormErrors() {
    ['name', 'passport', 'dob', 'industry', 'region'].forEach(function (f) {
      const field = $('field-' + f);
      field.classList.remove('has-error');
      $('err-' + f).textContent = '';
    });
    $('formErrorBox').hidden = true;
    $('formErrorList').innerHTML = '';
    $('formOkBox').hidden = true;
  }
  function validateForm() {
    const errs = [];
    const name = $('inpName').value.trim();
    const passport = $('inpPassport').value.trim().toUpperCase();
    const dob = $('inpDob').value;
    const industry = $('selIndustry').value;
    const region = $('selRegion').value;

    if (!name) {
      errs.push({ field: 'name', msg: 'Ilagay ang buong pangalan sa English. Hal.: DELA CRUZ, MARIA' });
    } else {
      if (!/^[A-Za-z ,.\'\-]+$/.test(name)) {
        errs.push({ field: 'name', msg: 'English na letra lang ang gamitin. Walang Korean o numero.' });
      }
      const comma = name.indexOf(',');
      if (comma < 0) {
        errs.push({ field: 'name', msg: 'Walang koma (,). Isulat muna ang SURNAME, koma, pagkatapos ang GIVEN NAME. Hal.: DELA CRUZ, MARIA' });
      } else {
        const sur = name.slice(0, comma).trim();
        const giv = name.slice(comma + 1).trim();
        if (!sur || !giv) {
          errs.push({ field: 'name', msg: 'Kailangan may SURNAME bago ang koma at GIVEN NAME pagkatapos ng koma.' });
        } else if (GIVEN_NAME_GUESSES.indexOf(sur.toUpperCase()) !== -1) {
          errs.push({ field: 'name', msg: 'Mukhang baligtad ang SURNAME at GIVEN NAME. Isulat muna ang apelyido. Hal.: “DELA CRUZ, MARIA”' });
        }
        if (/[a-z]/.test(name)) {
          errs.push({ field: 'name', msg: 'Isulat sa MALALAKING TITIK (uppercase) gaya ng passport. Hal.: DELA CRUZ, MARIA' });
        }
      }
    }

    if (!passport) {
      errs.push({ field: 'passport', msg: 'Ilagay ang numero ng passport. Hal.: P1234567A' });
    } else if (!/^([A-Z]\d{7}[A-Z]|[A-Z]{2}\d{7})$/.test(passport)) {
      errs.push({ field: 'passport', msg: 'Mali ang bilang ng karakter. 1 letra + 7 numero + 1 letra (P1234567A) o 2 letra + 7 numero (EB1234567) — 9 na karakter.' });
    }

    if (!dob) {
      errs.push({ field: 'dob', msg: 'Ilagay ang petsa ng kapanganakan.' });
    } else {
      const age = calcAge(dob);
      if (age == null) {
        errs.push({ field: 'dob', msg: 'Ilagay ang tamang petsa ng kapanganakan.' });
      } else if (age < 18 || age > 38) {
        errs.push({ field: 'dob', msg: 'Edad mo: ' + age + '. Ang katanggap-tanggap sa EPS-TOPIK ay 18–38 taong gulang.' });
      }
    }

    if (!industry) errs.push({ field: 'industry', msg: 'Pumili ng sektor. (Manufacturing / Agriculture / Construction)' });
    if (!region) errs.push({ field: 'region', msg: 'Pumili ng lugar ng pagsusulit.' });

    return errs;
  }

  function ticketNumber(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
    return String(100000 + (h % 900000));
  }
  function venueFor(region) {
    if (region.indexOf('Metro Manila') === 0) return 'DMW Blas F. Ople Bldg., Mandaluyong';
    if (region.indexOf('La Union') === 0) return 'La Union Regional Test Center';
    if (region.indexOf('Cebu') === 0) return 'Cebu Regional Test Center';
    if (region.indexOf('Davao') === 0) return 'Davao Regional Test Center';
    return 'Regional Test Center (hal.)';
  }

  function renderTicket() {
    const name = $('inpName').value.trim().toUpperCase();
    const passport = $('inpPassport').value.trim().toUpperCase();
    const dob = $('inpDob').value;
    const industry = $('selIndustry').value;
    const region = $('selRegion').value;
    const no = 'EPS-2027-' + ticketNumber(name + '|' + passport);
    const venue = venueFor(region);

    const wrap = $('formTicketWrap');
    wrap.hidden = false;
    wrap.innerHTML =
      '<div class="ticket" id="admissionTicket">' +
        '<div class="ticket-head">' +
          '<div><span class="ticket-tag">ADMISSION TICKET · practice</span><h3>EPS-TOPIK Admission Ticket</h3></div>' +
          '<div class="ticket-photo" aria-hidden="true">📷<small>Larawan</small></div>' +
        '</div>' +
        '<div class="ticket-stamp">PRACTICE</div>' +
        '<div class="ticket-grid">' +
          '<div><span>Numero ng Admission</span><b>' + escapeHtml(no) + '</b></div>' +
          '<div><span>Buong Pangalan (English)</span><b>' + escapeHtml(name) + '</b></div>' +
          '<div><span>Passport No.</span><b>' + escapeHtml(passport) + '</b></div>' +
          '<div><span>Petsa ng Kapanganakan</span><b>' + escapeHtml(dob) + '</b></div>' +
          '<div><span>Sektor</span><b>' + escapeHtml(industry) + '</b></div>' +
          '<div><span>Lugar ng Pagsusulit</span><b>' + escapeHtml(region) + '</b></div>' +
          '<div><span>Petsa ng Exam (hal.)</span><b>2027-02-14 (Lin) 09:00</b></div>' +
          '<div><span>Exam Venue (hal.)</span><b>' + escapeHtml(venue) + '</b></div>' +
        '</div>' +
        '<div class="ticket-barcode" aria-hidden="true"></div>' +
        '<p class="ticket-note">Dalhin: passport, itong ticket, itim na ballpen · Dumating 30 minuto bago magsimula<br>※ Practice ticket lang ito. Ang tunay na registration ay sa DMW EPS portal.</p>' +
      '</div>';
  }

  function checkForm() {
    clearFormErrors();
    const errs = validateForm();
    if (errs.length > 0) {
      $('formTicketWrap').hidden = true;
      $('formTicketWrap').innerHTML = '';
      $('formErrorBox').hidden = false;
      $('formErrorTitle').textContent = 'May ' + errs.length + ' dapat ayusin';
      $('formErrorList').innerHTML = errs.map(function (e) {
        return '<li>' + escapeHtml(e.msg) + '</li>';
      }).join('');
      errs.forEach(function (e) {
        const field = $('field-' + e.field);
        field.classList.add('has-error');
        const msgEl = $('err-' + e.field);
        if (!msgEl.textContent) msgEl.textContent = e.msg;
      });
      $('formErrorBox').scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    $('formOkBox').hidden = false;
    renderTicket();
    setTimeout(function () {
      const t = $('admissionTicket');
      if (!t) return;
      const top = t.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }, 60);
  }

  function fillFormSample() {
    $('inpName').value = 'DELA CRUZ, MARIA';
    $('inpPassport').value = 'P1234567A';
    $('inpDob').value = '1998-05-12';
    $('selIndustry').value = 'Manufacturing — paggawa sa pabrika';
    $('selRegion').value = 'Metro Manila — Maynila';
    clearFormErrors();
  }

  function initForm() {
    const upperInput = function (el) {
      el.addEventListener('input', function () {
        const pos = el.selectionStart;
        el.value = el.value.toUpperCase();
        try { el.setSelectionRange(pos, pos); } catch (e) { /* date/select */ }
      });
    };
    upperInput($('inpName'));
    upperInput($('inpPassport'));
    ['inpName', 'inpPassport', 'inpDob', 'selIndustry', 'selRegion'].forEach(function (id) {
      $(id).addEventListener('input', function () {
        const f = id.replace('inp', '').replace('sel', '').toLowerCase();
        const field = $('field-' + f);
        if (field) field.classList.remove('has-error');
      });
      $(id).addEventListener('change', function () {
        const f = id.replace('inp', '').replace('sel', '').toLowerCase();
        const field = $('field-' + f);
        if (field) field.classList.remove('has-error');
      });
    });
    $('formCheckBtn').addEventListener('click', checkForm);
    $('formSampleBtn').addEventListener('click', fillFormSample);
  }

  /* =====================================================================
     TAB 5 · Ranggo ng Buong Klase (masked names)
     ===================================================================== */
  function getRanking() {
    const all = CLASSMATES.map(function (c) {
      return { name: maskName(c.name), rawName: c.name, xp: c.xp, streak: c.streak, emoji: c.emoji };
    });
    all.push({ name: 'Ikaw (Demo)', xp: state.xp, streak: state.streak, emoji: '🦊', me: true });
    all.sort(function (a, b) {
      if (b.xp !== a.xp) return b.xp - a.xp;
      if (a.me && !b.me) return -1;
      if (b.me && !a.me) return 1;
      return 0;
    });
    return all;
  }

  function renderRanking() {
    const ranking = getRanking();
    const myPos = ranking.findIndex(function (r) { return r.me; }) + 1;
    const maxXp = ranking[0].xp || 1;
    const above = myPos > 1 ? ranking[myPos - 2] : null;
    const gap = above ? (above.xp - state.xp) : 0;

    $('myRankBig').textContent = 'ika-' + myPos;
    $('myXpBig').textContent = state.xp + ' XP';
    $('myGap').textContent = above ? (gap <= 0 ? 'tied — isang tanong lang!' : gap + ' XP') : 'Nangunguna! 👑';
    $('rankCount').textContent = ranking.length + ' mag-aaral';

    const medals = ['🥇', '🥈', '🥉'];
    $('rankList').innerHTML = ranking.map(function (r, idx) {
      const pos = idx + 1;
      const posHtml = pos <= 3
        ? '<span class="rank-pos medal" aria-label="ika-' + pos + '">' + medals[pos - 1] + '</span>'
        : '<span class="rank-pos">' + pos + '</span>';
      return '<div class="rank-row' + (r.me ? ' is-me' : '') + '">' +
        posHtml +
        '<span class="rank-ava" aria-hidden="true">' + r.emoji + '</span>' +
        '<div class="rank-info">' +
          '<b>' + escapeHtml(r.name) + (r.me ? ' <i class="me-chip">Ikaw</i>' : '') + '</b>' +
          '<span>🔥 ' + r.streak + ' araw sunod-sunod</span>' +
          '<div class="rank-bar"><i style="width:' + Math.max(6, Math.round(r.xp / maxXp * 100)) + '%"></i></div>' +
        '</div>' +
        '<span class="rank-xp">' + r.xp + '<small>XP</small></span>' +
      '</div>';
    }).join('');

    if (myPos < state.myRankPrev) {
      const meRow = $('rankList').querySelector('.rank-row.is-me');
      if (meRow) meRow.classList.add('is-up');
      (function (p) {
        setTimeout(function () { showToast('🏆 Umangat ka sa ika-' + p + ' puwesto!', 2400); }, 900);
      })(myPos);
    }
    state.myRankPrev = myPos;
  }

  /* =====================================================================
     TAB 6 · Linggong Iskedyul — Sabado Review / Linggo Weekly Exam
     ===================================================================== */
  function initReviewDayChips() {
    const box = $('reviewDayChips');
    let html = WEEK_DAYS.map(function (d) {
      return '<button type="button" class="review-day-chip' + (state.reviewDay === d.day ? ' is-active' : '') + '" data-review-day="' + d.day + '">Araw ' + d.day + '<small>' + escapeHtml(d.grammar) + '</small></button>';
    }).join('');
    html += '<button type="button" class="review-day-chip review-day-chip-grammar' + (state.reviewDay === 'grammar' ? ' is-active' : '') + '" data-review-day="grammar">5 Gramatika<small>buod ng linggo</small></button>';
    box.innerHTML = html;
  }

  function renderReviewDay(day) {
    state.reviewDay = day;
    initReviewDayChips();
    const wordsBox = $('reviewWords');
    const grammarBox = $('reviewGrammar');
    if (day === 'grammar') {
      $('reviewDayTitle').textContent = '5 Gramatika ng Linggo 1';
      $('reviewDayCount').textContent = '5 gramatika';
      wordsBox.hidden = true;
      grammarBox.hidden = false;
      grammarBox.innerHTML = GRAMMAR_WEEK.map(function (g) {
        return '<div class="review-grammar-card">' +
          '<div class="rg-head"><span class="rg-day">Araw ' + g.day + '</span><b class="ko-inline">' + escapeHtml(g.title) + '</b></div>' +
          '<p class="rg-sub">' + escapeHtml(g.sub) + '</p>' +
          '<div class="rg-rules">' + g.rule.map(function (r) { return '<span class="rule-pill rule-a">' + escapeHtml(r) + '</span>'; }).join('') + '</div>' +
          '<div class="rg-examples">' + g.examples.map(function (ex) {
            return '<div class="rg-ex"><b class="ko-inline">' + escapeHtml(ex[0]) + '</b><span>' + escapeHtml(ex[1]) + ' <small>· ' + escapeHtml(ex[2]) + '</small></span></div>';
          }).join('') + '</div>' +
          '<p class="rg-tips">💡 ' + escapeHtml(g.tips) + '</p>' +
        '</div>';
      }).join('');
    } else {
      const d = WEEK_DAYS.filter(function (x) { return x.day === day; })[0] || WEEK_DAYS[0];
      $('reviewDayTitle').textContent = 'Araw ' + d.day + ' · ' + d.grammar;
      $('reviewDayCount').textContent = d.words.length + ' salita';
      grammarBox.hidden = true;
      wordsBox.hidden = false;
      wordsBox.innerHTML = d.words.map(function (w, i) {
        return '<div class="rw-row">' +
          '<button type="button" class="rw-say" data-say="' + escapeHtml(w.korean) + '" aria-label="Pakinggan ang ' + escapeHtml(w.korean) + '">🔊</button>' +
          '<div class="rw-main">' +
            '<div class="rw-top"><b class="ko-inline">' + escapeHtml(w.korean) + '</b><span class="rw-pron">[' + escapeHtml(w.pronunciation) + ']</span></div>' +
            '<div class="rw-tl">' + escapeHtml(w.tagalog) + '</div>' +
            '<div class="rw-en">' + escapeHtml(w.english) + '</div>' +
          '</div>' +
          '<span class="rw-num">' + (i + 1) + '</span>' +
        '</div>';
      }).join('');
    }
  }

  /* ---------- Saturday Review Quiz (10 questions) ---------- */
  function startReviewQuiz() {
    state.reviewQuizActive = true;
    state.reviewIndex = 0;
    state.reviewAwarded = false;
    state.reviewRunXp = 0;
    state.reviewAnswers = REVIEW_QUIZ.map(function () { return null; });
    state.reviewLocked = REVIEW_QUIZ.map(function () { return false; });
    $('reviewQuizStartBtn').hidden = true;
    $('reviewQuizResult').hidden = true;
    $('reviewQuizPlay').hidden = false;
    renderReviewQuestion();
  }

  function renderReviewQuestion() {
    const i = state.reviewIndex;
    const q = REVIEW_QUIZ[i];
    $('reviewTag').textContent = 'Tanong ' + (i + 1) + ' · ' + q.tag;
    $('reviewQuestion').textContent = q.q;
    $('reviewQEn').textContent = q.qEn || '';
    $('reviewCount').textContent = (i + 1) + ' / ' + REVIEW_QUIZ.length;
    $('reviewProgressBar').style.width = ((i + 1) / REVIEW_QUIZ.length * 100) + '%';
    const box = $('reviewOptions');
    box.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D'];
    shuffleArr(q.options.map(function (o, oi) { return { o: o, oi: oi }; })).forEach(function (pair, k) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'option';
      b.dataset.orig = pair.oi;
      b.innerHTML = '<span class="opt-letter">' + letters[k] + '</span><span class="opt-text">' + escapeHtml(pair.o) + '</span>';
      b.addEventListener('click', function () { selectReviewOption(pair.oi, b); });
      box.appendChild(b);
    });
    const fb = $('reviewFeedback');
    fb.hidden = true;
    const t = $('reviewTeacher');
    t.hidden = true;
    t.innerHTML = '';
    $('reviewNextBtn').hidden = true;
  }

  function selectReviewOption(origIndex, btn) {
    const i = state.reviewIndex;
    if (state.reviewLocked[i]) return;
    state.reviewLocked[i] = true;
    state.reviewAnswers[i] = origIndex;
    const q = REVIEW_QUIZ[i];
    const correct = origIndex === q.answer;
    document.querySelectorAll('#reviewOptions .option').forEach(function (el) {
      el.disabled = true;
      const oi = Number(el.dataset.orig);
      if (oi === q.answer) el.classList.add('is-correct');
      else if (oi === origIndex) el.classList.add('is-wrong');
      else el.classList.add('is-dim');
    });
    if (correct) playDingDong(); else playWrongBuzz();
    const fb = $('reviewFeedback');
    fb.hidden = false;
    fb.className = 'feedback ' + (correct ? 'good' : 'bad');
    $('reviewFeedbackTitle').textContent = correct ? 'Tama! ✅' : 'Hindi pa tama — mali ang sagot';
    $('reviewFeedbackAnswer').innerHTML = 'Tamang sagot: <b>' + escapeHtml(q.options[q.answer]) + '</b>';
    $('reviewExplainTl').textContent = q.tl;
    $('reviewExplainEn').textContent = q.en;
    const teacher = $('reviewTeacher');
    if (!correct) {
      teacher.hidden = false;
      teacher.innerHTML = teacherBubble({ tl: q.teacherTl, en: q.teacherEn, compare: q.compare });
    }
    const next = $('reviewNextBtn');
    next.hidden = false;
    next.textContent = i === REVIEW_QUIZ.length - 1 ? 'Tingnan ang resulta 🌟' : 'Susunod na tanong →';
  }

  $('reviewNextBtn').addEventListener('click', function () {
    if (state.reviewIndex < REVIEW_QUIZ.length - 1) {
      state.reviewIndex += 1;
      renderReviewQuestion();
      const card = $('reviewQuizCard');
      const top = card.getBoundingClientRect().top + window.scrollY - 100;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    } else {
      finishReviewQuiz();
    }
  });

  function finishReviewQuiz() {
    const total = REVIEW_QUIZ.length;
    const correctCount = state.reviewAnswers.reduce(function (n, a, i) {
      return n + (a === REVIEW_QUIZ[i].answer ? 1 : 0);
    }, 0);
    let gained = 0;
    if (!state.reviewAwarded) {
      state.reviewAwarded = true;
      gained = 20 + correctCount * 10 + (correctCount === total ? 20 : 0);
      addXp(gained);
      state.reviewRunXp = gained;
    }
    $('reviewQuizPlay').hidden = true;
    $('reviewQuizResult').hidden = false;
    $('reviewResultTitle').textContent = correctCount >= 8 ? '🌟 Napakagaling sa Week 1 Review!' : 'Tapos ang Week 1 Review!';
    $('reviewResultSub').textContent = correctCount + ' sa ' + total + ' ang tama · Balikan ang mga mali, at handa ka na sa Linggo!';
    $('reviewScoreVal').textContent = correctCount + ' / ' + total;
    $('reviewXpVal').textContent = gained > 0 ? '+' + gained + ' XP' : 'tapos na';
  }

  $('reviewRetryBtn').addEventListener('click', function () {
    startReviewQuiz();
    const card = $('reviewQuizCard');
    const top = card.getBoundingClientRect().top + window.scrollY - 90;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  });

  /* ---------- Sunday Weekly Exam (10 questions · 100 pts) ---------- */
  function renderWeekExamQuestions() {
    const wrap = $('weekExamQuestions');
    wrap.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D'];
    WEEK_EXAM.forEach(function (q, qi) {
      const card = document.createElement('div');
      card.className = 'card exam-q week-exam-q';
      card.dataset.wq = qi;
      let inner = '<div class="exam-q-head"><span class="q-badge q-read">' + escapeHtml(q.tag) + '</span><span class="q-point">10 puntos</span></div>' +
        '<p class="exam-q-prompt">' + escapeHtml(q.q) + '</p>' +
        '<p class="q-en">' + escapeHtml(q.qEn || '') + '</p>' +
        '<div class="options" id="weekExamOpts' + qi + '"></div>';
      card.innerHTML = inner;
      wrap.appendChild(card);
      const opts = card.querySelector('#weekExamOpts' + qi);
      const order = shuffleArr(q.options.map(function (o, oi) { return { o: o, oi: oi }; }));
      order.forEach(function (pair, k) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'option';
        b.dataset.orig = pair.oi;
        b.innerHTML = '<span class="opt-letter">' + letters[k] + '</span><span class="opt-text">' + escapeHtml(pair.o) + '</span>';
        b.addEventListener('click', function () { selectWeekExamOption(qi, pair.oi, b); });
        opts.appendChild(b);
      });
    });
  }

  function selectWeekExamOption(qi, origIndex, btn) {
    if (state.weekExamGraded) return;
    state.weekExamAnswers[qi] = origIndex;
    document.querySelectorAll('#weekExamOpts' + qi + ' .option').forEach(function (el) {
      el.classList.toggle('is-selected', el === btn);
    });
    $('weekExamWarn').hidden = true;
  }

  function gradeWeekExam() {
    if (state.weekExamGraded) return;
    state.weekExamGraded = true;
    let correctCount = 0;
    let unanswered = 0;
    WEEK_EXAM.forEach(function (q, qi) {
      const chosen = state.weekExamAnswers[qi];
      if (chosen == null) unanswered += 1;
      if (chosen === q.answer) correctCount += 1;
      document.querySelectorAll('#weekExamOpts' + qi + ' .option').forEach(function (el) {
        el.disabled = true;
        el.classList.remove('is-selected');
        const oi = Number(el.dataset.orig);
        if (oi === q.answer) el.classList.add('is-correct');
        else if (oi === chosen) el.classList.add('is-wrong');
        else el.classList.add('is-dim');
      });
      const card = document.querySelector('.week-exam-q[data-wq="' + qi + '"]');
      const isRight = chosen === q.answer;
      let ex = card.querySelector('.exam-explain');
      if (!ex) {
        ex = document.createElement('div');
        ex.className = 'exam-explain';
        card.appendChild(ex);
      }
      ex.innerHTML =
        (isRight ? '' : teacherBubble({ tl: q.teacherTl, en: q.teacherEn, compare: q.compare })) +
        '<div class="feedback ' + (isRight ? 'good' : 'bad') + '" style="margin-top:10px">' +
        '<div class="feedback-title">' + (isRight ? 'Tama! ✅' : 'Mali — basahin ang paliwanag ni Teacher sa itaas') + '</div>' +
        '<p class="feedback-answer">Tamang sagot: <b>' + escapeHtml(q.options[q.answer]) + '</b>' +
        (isRight ? '' : ' · Napili mo: <b>' + (chosen == null ? '(hindi nasagot)' : escapeHtml(q.options[chosen])) + '</b>') + '</p>' +
        '<div class="explain tl"><span class="ex-label">TL · TAGALOG</span>' + escapeHtml(q.tl) + '</div>' +
        '<div class="explain en"><span class="ex-label">EN · ENGLISH</span>' + escapeHtml(q.en) + '</div></div>';
    });

    const score = correctCount * 10;
    const prevPos = getRanking().findIndex(function (r) { return r.me; }) + 1;
    let gained = 0;
    if (!state.weekExamAwarded) {
      state.weekExamAwarded = true;
      gained = 20 + correctCount * 10 + (correctCount === WEEK_EXAM.length ? 20 : 0);
      addXp(gained);
    }
    const newPos = getRanking().findIndex(function (r) { return r.me; }) + 1;
    const warn = $('weekExamWarn');
    if (unanswered > 0) {
      warn.hidden = false;
      warn.textContent = 'May ' + unanswered + ' tanong na hindi nasagot — itinuring na mali.';
    }
    const btn = $('weekExamGradeBtn');
    btn.disabled = true;
    btn.textContent = 'Naitala na ang Weekly Exam ✓';

    const pass = score >= 80;
    const posMsg = newPos < prevPos
      ? '🎉 Umangat ka sa <b>ika-' + newPos + '</b> puwesto! (dati: ika-' + prevPos + ')'
      : 'Nasa <b>ika-' + newPos + '</b> puwesto ka ngayon sa buong klase.';
    const el = $('weekExamResult');
    el.hidden = false;
    el.innerHTML =
      '<div class="card exam-result-card">' +
        '<div class="score-ring ' + (pass ? 'is-pass' : 'is-fail') + '" style="--p:' + score + '"><span class="score-inner"><b>' + score + '</b><small>pts</small></span></div>' +
        '<p class="exam-score-msg">' + (pass ? '🎉 Pumasa sa Weekly Exam!' : 'Kulang pa ng ' + (80 - score) + ' puntos sa passing') + '</p>' +
        '<p class="exam-score-sub">' + correctCount + ' sa 10 ang tama · Linggo 1 Weekly Exam</p>' +
        '<span class="exam-xp-badge">⚡ +' + gained + ' XP · kasama sa linggong ranggo</span>' +
        '<p class="weekly-rank-msg">' + posMsg + '</p>' +
        '<p class="exam-score-sub" style="margin-bottom:10px">Nasa itaas na question card ang paliwanag ni Teacher sa bawat mali.</p>' +
        '<div class="result-actions">' +
          '<button type="button" class="btn btn-ghost" id="weekExamRetryBtn">🔄 Ulitin (practice)</button>' +
          '<button type="button" class="btn btn-primary" data-go="rank">🏆 Tingnan ang Ranggo</button>' +
        '</div>' +
      '</div>';
    $('weekExamRetryBtn').addEventListener('click', resetWeekExam);
    setTimeout(function () {
      const top = el.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }, 60);
  }

  function resetWeekExam() {
    state.weekExamAnswers = [null, null, null, null, null, null, null, null, null, null];
    state.weekExamGraded = false;
    $('weekExamResult').hidden = true;
    $('weekExamResult').innerHTML = '';
    $('weekExamWarn').hidden = true;
    const btn = $('weekExamGradeBtn');
    btn.disabled = false;
    btn.textContent = 'I-check ang Weekly Exam';
    renderWeekExamQuestions();
    window.scrollTo(0, 0);
  }

  function initWeekTab() {
    renderReviewDay(state.reviewDay);
    $('reviewDayChips').addEventListener('click', function (e) {
      const b = e.target.closest('.review-day-chip');
      if (b) renderReviewDay(b.dataset.reviewDay === 'grammar' ? 'grammar' : Number(b.dataset.reviewDay));
    });
    $('reviewQuizStartBtn').addEventListener('click', startReviewQuiz);
    $('weekExamGradeBtn').addEventListener('click', gradeWeekExam);
    renderWeekExamQuestions();
  }

  /* =====================================================================
     Deep links: ?focus=morning | lunch | evening | review | weekly
     ===================================================================== */
  const FOCUS_TARGETS = { morning: 'morningCard', lunch: 'lunchCard', evening: 'eveningCard' };
  function applyFocusFromQuery() {
    let focus = '';
    try {
      focus = (new URLSearchParams(window.location.search).get('focus') || '').trim().toLowerCase();
    } catch (e) { return; }
    if (focus === 'review' || focus === 'weekly' || focus === 'week') {
      switchTab('week');
      openWeekTab(focus === 'review' ? 'review' : (focus === 'weekly' ? 'exam' : 'review'));
      return;
    }
    const targetId = FOCUS_TARGETS[focus];
    if (!targetId) return;
    switchTab('home');
    const el = $(targetId);
    if (!el) return;
    setTimeout(function () {
      const bar = document.querySelector('.topbar');
      const offset = (bar ? bar.offsetHeight : 0) + 12;
      const top = el.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      el.classList.remove('focus-highlight');
      void el.offsetWidth;
      el.classList.add('focus-highlight');
      setTimeout(function () { el.classList.remove('focus-highlight'); }, 3200);
    }, 280);
  }

  /* =====================================================================
     INIT
     ===================================================================== */
  function init() {
    initSwap();
    initFlash();
    initFlashEvents();
    initLunchMission();
    initForm();
    initGrammarSpeaker();
    renderQuizQuestion();
    renderExamQuestions();
    renderRanking();
    initWeekTab();
    openWeekTab('review');
    updateHeader(false);
    updateHomeStatus();
    applyFocusFromQuery();

    $('goQuizBtn').addEventListener('click', function () {
      switchTab('quiz');
    });
    $('examGradeBtn').addEventListener('click', gradeExam);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
