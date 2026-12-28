/* =====================================================================
   별깨비 EPS-TOPIK v6.1 — 실전 40문항 (Full Mock) + 주간 미니 10문항
   Blueprint: docs/eps-topik-exam-analysis.md §7-2 (1:1 대응, 100% 자체 창작)
   - 읽기 1~20 (f-r1 ~ f-r20) · 듣기 21~40 (f-l21 ~ f-l40)
   - 주간 미니: 읽기 1~5 (ex-r1 ~ ex-r5) + 듣기 21~25 (ex-l1 ~ ex-l5)
   - Every question: correct-answer basis + 3 wrong-answer traps (Tagalog + English)
   Loaded before demo.js and merged into QUESTIONS via Object.assign.
   ===================================================================== */
(function () {
  'use strict';
  const IMG = 'demo-assets/img/exam/';

  const DATA = {

    /* ================================================================
       READING 1~4 · 그림·안전표지
       ================================================================ */
    'f-r1': {
      type: 'choice', kind: 'reading', num: 1, cat: '읽기 · 그림 어휘', level: '하',
      image: IMG + 'q01-fire-extinguisher.svg',
      promptTl: '[1~4] Tingnan ang larawan at piliin ang tamang salita o pangungusap.',
      promptEn: '[1–4] Look at the picture and choose the correct word or sentence.',
      options: ['소화기입니다.', '소방호스입니다.', '비상구입니다.', '연기 감지기입니다.'],
      answer: 0,
      explainTl: 'Ang larawan ay <b>소화기</b> (fire extinguisher) — ginagamit ito para patayin ang apoy. Tamang pangungusap: “소화기입니다.”',
      explainEn: 'The picture shows a fire extinguisher (소화기). “소화기입니다” = “It is a fire extinguisher.”',
      traps: [
        { i: 1, tl: 'Ang 소방호스 ay “fire hose” — mahabang tubo, hindi ang pulang tangke sa larawan.', en: '소방호스 means “fire hose,” not the red tank in the picture.' },
        { i: 2, tl: 'Ang 비상구 ay “emergency exit” — may karatulang lumalabas ang tao, wala sa larawan.', en: '비상구 means “emergency exit,” not shown in the picture.' },
        { i: 3, tl: 'Ang 연기 감지기 ay “smoke detector” — maliit na bilog sa kisame, hindi ito ang larawan.', en: '연기 감지기 means “smoke detector,” not the object shown.' }
      ]
    },
    'f-r2': {
      type: 'choice', kind: 'reading', num: 2, cat: '읽기 · 산업 장비', level: '하',
      image: IMG + 'q02-crane.svg',
      promptTl: 'Tingnan ang larawan at piliin ang tamang salita.',
      promptEn: 'Look at the picture and choose the correct word.',
      options: ['굴착기입니다.', '크레인입니다.', '덤프트럭입니다.', '사다리입니다.'],
      answer: 1,
      explainTl: 'Ang larawan ay <b>크레인</b> (crane) — may mataas na tore at kable na nagbubuhat ng mabibigat na kargamento. “크레인입니다.”',
      explainEn: 'The picture shows a crane (크레인). A tall tower with a cable lifts heavy loads.',
      traps: [
        { i: 0, tl: 'Ang 굴착기 ay “excavator” — may malaking bucket at braso para maghukay.', en: '굴착기 is an excavator with a digging bucket arm.' },
        { i: 2, tl: 'Ang 덤프트럭 ay “dump truck” — may malaking kaha sa likod ng trak.', en: '덤프트럭 is a dump truck with a large cargo bed.' },
        { i: 3, tl: 'Ang 사다리 ay “ladder” — mga baytang na inaakyatan, hindi tore na may kable.', en: '사다리 is a ladder with steps, not a tower with a cable.' }
      ]
    },
    'f-r3': {
      type: 'choice', kind: 'reading', num: 3, cat: '읽기 · 동작 상황', level: '하',
      image: IMG + 'q03-carrying-box.svg',
      promptTl: 'Tingnan ang larawan at piliin ang tamang pangungusap.',
      promptEn: 'Look at the picture and choose the correct sentence.',
      options: ['상자를 쌓고 있습니다.', '상자를 열고 있습니다.', '상자를 나르고 있습니다.', '상자를 팔고 있습니다.'],
      answer: 2,
      explainTl: 'May dalang kahon ang tao sa larawan — <b>상자를 나르고 있습니다</b> (carrying a box).',
      explainEn: 'The person is carrying a box — 상자를 나르고 있습니다.',
      traps: [
        { i: 0, tl: '쌓고 있습니다 = nagsasalansan (stacking) — nakapatong na kahon, hindi buhat.', en: '쌓고 있습니다 = stacking boxes, not carrying one.' },
        { i: 1, tl: '열고 있습니다 = binubuksan (opening) — wala sa larawan ang pagbubukas.', en: '열고 있습니다 = opening the box; nobody is opening it.' },
        { i: 3, tl: '팔고 있습니다 = nagbebenta (selling) — walang bentahan sa larawan.', en: '팔고 있습니다 = selling; no selling is shown.' }
      ]
    },
    'f-r4': {
      type: 'choice', kind: 'reading', num: 4, cat: '읽기 · 안전표지', level: '하',
      image: IMG + 'q04-falling-object-sign.svg',
      promptTl: 'Tingnan ang sign at piliin ang tamang pangungusap.',
      promptEn: 'Look at the safety sign and choose the correct sentence.',
      options: ['기계에 손이 끼일 수 있으니까 조심하세요.', '위에서 물건이 떨어질 수 있으니까 조심하세요.', '가스가 새어 나올 수 있으니까 조심하세요.', '바닥이 젖어서 미끄러울 수 있으니까 조심하세요.'],
      answer: 1,
      explainTl: 'Ang dilaw na babala ay may kahon na nahuhulog sa loob ng helmet — <b>위에서 물건이 떨어질 수 있으니까 조심하세요</b> (falling objects).',
      explainEn: 'The yellow warning sign shows a box falling toward a helmet — “Watch out for objects falling from above.”',
      traps: [
        { i: 0, tl: '“기계에 손이 끼이다” = hand caught in a machine; wala itong larawan.', en: '“Hand caught in a machine” does not match this sign.' },
        { i: 2, tl: '“가스가 새어 나오다” = gas leak; ibang babala ito.', en: '“Gas leak” is a different warning sign.' },
        { i: 3, tl: '“바닥이 미끄럽다” = wet/slippery floor; ibang babala ito.', en: '“Slippery floor” is a different warning sign.' }
      ]
    },

    /* ================================================================
       READING 5~6 · 밑줄 어법
       ================================================================ */
    'f-r5': {
      type: 'choice', kind: 'reading', num: 5, cat: '읽기 · 조사', level: '중',
      promptTl: 'Alin ang tama ang nakasalungguhit na bahagi?',
      promptEn: 'Which underlined particle is correct?',
      options: [
        '저는 매일 버스<u>를</u> 공장에 가요.',
        '저는 공장<u>를</u> 다녀요.',
        '저는 아침<u>에서</u> 운동해요.',
        '저는 도서관<u>에서</u> 공부해요.'
      ],
      answer: 3,
      explainTl: 'Ang <b>도서관에서 공부해요</b> ay tama: -에서 ang gamit sa lugar kung saan ginagawa ang aksyon (공부하다).',
      explainEn: '도서관에서 공부해요 is correct: -에서 marks the place where an action happens.',
      traps: [
        { i: 0, tl: 'Hindi tama ang “버스를 가요” — dapat “버스를 타고 가요” o “버스로 가요”.', en: '“버스를 가요” is wrong; say “버스를 타고 가요” or “버스로 가요.”' },
        { i: 1, tl: 'Ang 다니다 ay gumagamit ng -에: “공장에 다녀요”, hindi “공장를”.', en: '다니다 takes -에: 공장에 다녀요, not 공장를.' },
        { i: 2, tl: 'Oras/panahon ay -에: “아침에 운동해요”, hindi “아침에서”.', en: 'Time uses -에: 아침에 운동해요, not 아침에서.' }
      ]
    },
    'f-r6': {
      type: 'choice', kind: 'reading', num: 6, cat: '읽기 · 활용·철자', level: '중',
      promptTl: 'Alin ang tama ang nakasalungguhit na bahagi?',
      promptEn: 'Which underlined verb form is correct?',
      options: [
        '음악을 <u>듣어요</u>.',
        '불을 <u>끄세요</u>.',
        '여기서 잠깐 <u>쉬으세요</u>.',
        '길을 <u>걷었어요</u>.'
      ],
      answer: 1,
      explainTl: 'Ang <b>끄세요</b> ay tama: ugat na 끄 (patinig) + 세요 = 끄세요.',
      explainEn: '끄세요 is correct: stem 끄 (vowel) + 세요 = 끄세요.',
      traps: [
        { i: 0, tl: 'Ang 듣다 ay irregular: 들어요, hindi 듣어요.', en: '듣다 is irregular: 들어요, not 듣어요.' },
        { i: 2, tl: 'Ang 쉬다 + 세요 = 쉬세요, hindi 쉬으세요.', en: '쉬다 + 세요 = 쉬세요, not 쉬으세요.' },
        { i: 3, tl: 'Ang 걷다 ay irregular: 걸었어요, hindi 걷었어요.', en: '걷다 is irregular: 걸었어요, not 걷었어요.' }
      ]
    },

    /* ================================================================
       READING 7~10 · 실용자료 묶음
       ================================================================ */
    'f-r7': {
      type: 'choice', kind: 'reading', num: 7, cat: '읽기 · 실용자료', level: '중',
      promptTl: '다음 진료카드를 읽고 물음에 답하십시오.<br><b>이 병원은 언제 문을 엽니까?</b>',
      promptEn: 'Read the clinic card and answer: When does this clinic open?',
      passage:
        '<div class="material-card clinic-card">' +
          '<div class="mc-title">🏥 밝은정형외과 진료카드</div>' +
          '<div class="mc-row"><span>병원 이름</span><b>밝은정형외과</b></div>' +
          '<div class="mc-row"><span>원장</span><b>박서준</b></div>' +
          '<div class="mc-row"><span>진료 시간</span><b>평일 오전 9시 ~ 오후 6시<br>토요일 오전 9시 ~ 오후 1시</b></div>' +
          '<div class="mc-row"><span>휴진</span><b>일요일 · 공휴일</b></div>' +
          '<div class="mc-row"><span>주소</span><b>부천시 원미구 길주로 88</b></div>' +
          '<div class="mc-row"><span>전화</span><b>032-555-0147</b></div>' +
        '</div>',
      options: [
        '토요일 오후 6시에 엽니다.',
        '일요일 오전 9시에 엽니다.',
        '평일 오전 9시에 엽니다.',
        '평일 오후 1시에 엽니다.'
      ],
      answer: 2,
      explainTl: 'Sa card, ang 평일 진료 시간 ay <b>오전 9시 ~ 오후 6시</b> → bukas ang klinika ng 9:00 AM sa weekdays.',
      explainEn: 'The card says weekday hours are 9:00 AM – 6:00 PM, so it opens at 9:00 AM on weekdays.',
      traps: [
        { i: 0, tl: 'Sa Sabado, hanggang 오후 1시 lang — hindi 오후 6시.', en: 'Saturday closes at 1:00 PM, not 6:00 PM.' },
        { i: 1, tl: 'Nakasaad: 일요일 · 공휴일 휴진 — sarado tuwing Linggo.', en: 'The card says Sunday and holidays are closed (휴진).' },
        { i: 3, tl: '오후 1시 ay oras ng pagsasara sa Sabado, hindi oras ng pagbubukas.', en: '1:00 PM is Saturday closing time, not opening time.' }
      ]
    },
    'f-r8': {
      type: 'choice', kind: 'reading', num: 8, cat: '읽기 · 어휘 관계', level: '중',
      promptTl: '‘보호구’와 관계있는 것을 고르십시오.',
      promptEn: 'Choose the item related to “protective equipment (보호구).”',
      options: ['달력', '수첩', '안전모', '선풍기'],
      answer: 2,
      explainTl: 'Ang <b>보호구</b> ay kagamitang nagpoprotekta sa katawan sa trabaho — kabilang dito ang <b>안전모</b> (safety helmet).',
      explainEn: '보호구 means protective equipment worn at work; 안전모 (safety helmet) belongs to this group.',
      traps: [
        { i: 0, tl: '달력 = calendar — gamit sa opisina, hindi proteksyon sa katawan.', en: '달력 = calendar; an office item, not protective gear.' },
        { i: 1, tl: '수첩 = notebook — gamit sa pagsusulat.', en: '수첩 = notebook; not protective equipment.' },
        { i: 3, tl: '선풍기 = electric fan — kasangkapan sa bahay.', en: '선풍기 = fan; a home appliance.' }
      ]
    },
    'f-r9': {
      type: 'choice', kind: 'reading', num: 9, cat: '읽기 · 어휘 정의', level: '중',
      promptTl: '다음 설명에 알맞은 낱말을 고르십시오.<br><b>“회사에서 한 달 동안 일하고 받는 돈”</b>',
      promptEn: 'Choose the word that matches the definition: “money received for working a month at a company.”',
      options: ['휴가', '월급', '야근', '동료'],
      answer: 1,
      explainTl: 'Ang perang natatanggap bawat buwan sa trabaho ay <b>월급</b> (monthly salary).',
      explainEn: '월급 means monthly salary — the money you get for a month of work.',
      traps: [
        { i: 0, tl: '휴가 = vacation / day off, hindi pera.', en: '휴가 = vacation/leave, not money.' },
        { i: 2, tl: '야근 = overtime work, hindi bayad.', en: '야근 = overtime work, not money.' },
        { i: 3, tl: '동료 = coworker (tao), hindi pera.', en: '동료 = coworker (a person), not money.' }
      ]
    },
    'f-r10': {
      type: 'choice', kind: 'reading', num: 10, cat: '읽기 · 자료 해석', level: '중',
      promptTl: '다음 그래프를 보고 내용과 같은 것을 고르십시오.',
      promptEn: 'Look at the graph and choose the statement that agrees with it.',
      passage:
        '<div class="material-card chart-material">' +
          '<div class="mc-title">📊 2026년 직장인 출퇴근 교통수단</div>' +
          '<div class="donut-wrap">' +
            '<div class="donut" style="background:conic-gradient(#58CC02 0 34%, #1CB0F6 34% 62%, #FFC800 62% 84%, #FF9600 84% 93%, #CE82FF 93% 100%)"><div class="donut-hole">100%</div></div>' +
            '<div class="donut-legend">' +
              '<span><i style="background:#58CC02"></i>버스 <b>34%</b></span>' +
              '<span><i style="background:#1CB0F6"></i>지하철 <b>28%</b></span>' +
              '<span><i style="background:#FFC800"></i>승용차 <b>22%</b></span>' +
              '<span><i style="background:#FF9600"></i>자전거 <b>9%</b></span>' +
              '<span><i style="background:#CE82FF"></i>기타 <b>7%</b></span>' +
            '</div>' +
          '</div>' +
        '</div>',
      options: [
        '승용차보다 지하철을 더 많이 이용합니다.',
        '버스는 지하철보다 적게 이용합니다.',
        '기타는 10%가 넘습니다.',
        '자전거는 승용차보다 많이 이용합니다.'
      ],
      answer: 0,
      explainTl: '지하철 28% > 승용차 22%이므로 “승용차보다 지하철을 더 많이 이용합니다”가 맞습니다.',
      explainEn: 'Subway 28% > car 22%, so “More people use the subway than cars” is correct.',
      traps: [
        { i: 1, tl: '버스 34% > 지하철 28% — baligtad ang sinasabi ng opsyon.', en: 'Bus 34% is more than subway 28%, not less.' },
        { i: 2, tl: '기타 = 7%, kulang sa 10%.', en: '기타 is 7%, which is not over 10%.' },
        { i: 3, tl: '자전거 9% < 승용차 22% — hindi mas marami.', en: 'Bicycle 9% is less than car 22%.' }
      ]
    },

    /* ================================================================
       READING 11~16 · 빈칸 어휘·문법·안전
       ================================================================ */
    'f-r11': {
      type: 'choice', kind: 'reading', num: 11, cat: '읽기 · 실무 어휘', level: '중',
      promptTl: '다음 안내문의 빈칸에 들어갈 가장 알맞은 것을 고르십시오.',
      promptEn: 'Choose the best word for the blank in the notice.',
      passage:
        '<div class="material-card">' +
          '<div class="mc-title">📄 월급 지급 안내</div>' +
          '<div class="mc-row"><span>지급일</span><b>매월 25일</b></div>' +
          '<div class="mc-row"><span>지급 장소</span><b>회사 급여 담당 창구</b></div>' +
          '<div class="mc-row"><span>지급 방법</span><b class="mc-blank">__________</b></div>' +
          '<div class="mc-row"><span>문의</span><b>인사팀 (내선 102)</b></div>' +
        '</div>',
      options: ['통장 입금', '도시락 주문', '회식 신청', '작업복 세탁'],
      answer: 0,
      explainTl: 'Ang <b>지급 방법</b> (paraán ng pagbabayad) ng suweldo ay karaniwang <b>통장 입금</b> — direkta sa bank account.',
      explainEn: '지급 방법 = payment method. Salary is usually paid by bank transfer (통장 입금).',
      traps: [
        { i: 1, tl: '도시락 주문 = lunch box order — hindi paraan ng pagbabayad.', en: '도시락 주문 = ordering lunch boxes; not a payment method.' },
        { i: 2, tl: '회식 신청 = request for a company dinner — hindi pagbabayad.', en: '회식 신청 = requesting a company dinner; not payment.' },
        { i: 3, tl: '작업복 세탁 = work clothes laundry — hindi pagbabayad.', en: '작업복 세탁 = washing work clothes; not payment.' }
      ]
    },
    'f-r12': {
      type: 'choice', kind: 'reading', num: 12, cat: '읽기 · 연결어미', level: '중',
      promptTl: '빈칸에 들어갈 가장 알맞은 것을 고르십시오.<br><b>저는 아침을 __________ 뉴스를 봐요.</b>',
      promptEn: 'Choose the best answer for the blank: “I watch the news while eating breakfast.”',
      options: ['먹느라고', '먹으려고', '먹으면서', '먹자마자'],
      answer: 2,
      explainTl: '<b>먹으면서</b> = “habang kumakain” — sabay ang dalawang aksyon (kumakain + nanonood ng balita).',
      explainEn: '먹으면서 = “while eating” — two actions happen at the same time.',
      traps: [
        { i: 0, tl: '먹느라고 = dahil abala sa pagkain (kadalasan may negatibong resulta), hindi bagay dito.', en: '먹느라고 = because one is busy doing something (often a negative result); does not fit here.' },
        { i: 1, tl: '먹으려고 = “para kumain” (layunin), hindi “habang”.', en: '먹으려고 = “in order to eat” (purpose), not “while.”' },
        { i: 3, tl: '먹자마자 = “pagkatapos agad kumain”, hindi sabay.', en: '먹자마자 = “as soon as I eat,” not at the same time.' }
      ]
    },
    'f-r13': {
      type: 'choice', kind: 'reading', num: 13, cat: '읽기 · 연결어미', level: '중',
      promptTl: '빈칸에 들어갈 가장 알맞은 것을 고르십시오.<br><b>내일 시험이 __________ 오늘 공부를 많이 해야 합니다.</b>',
      promptEn: 'Choose the best answer for the blank: “Because there is an exam tomorrow, I have to study a lot today.”',
      options: ['있으니까', '있으려고', '있느라고', '있자마자'],
      answer: 0,
      explainTl: '<b>있으니까</b> = “dahil mayroon” — dahilan ng pangalawang pangungusap.',
      explainEn: '있으니까 = “because there is” — gives the reason for the second clause.',
      traps: [
        { i: 1, tl: '있으려고 = “para magkaroon” (layunin), hindi dahilan.', en: '있으려고 = “in order to have” (purpose), not a reason.' },
        { i: 2, tl: '있느라고 = dahil abala sa pag-iral — mali ang gamit dito.', en: '있느라고 = because one is busy being/having; wrong here.' },
        { i: 3, tl: '있자마자 = “sa sandaling magkaroon”, hindi dahilan.', en: '있자마자 = “as soon as there is”; not a reason.' }
      ]
    },
    'f-r14': {
      type: 'choice', kind: 'reading', num: 14, cat: '읽기 · 연결어미', level: '중',
      promptTl: '빈칸에 들어갈 가장 알맞은 것을 고르십시오.<br><b>공장에서 일할 때는 안전모를 __________ 작업해야 합니다.</b>',
      promptEn: 'Choose the best answer for the blank: “When working at the factory, you must work while wearing a safety helmet.”',
      options: ['쓰려고', '쓰느라고', '쓰자마자', '쓰고'],
      answer: 3,
      explainTl: '<b>쓰고</b> = “nagsusuot at...” — sabay/sunod na aksyon: magsuot ng helmet at pagkatapos ay magtrabaho.',
      explainEn: '쓰고 = “wear and…” — the helmet is on while working (sequential/continuous action).',
      traps: [
        { i: 0, tl: '쓰려고 = “para magsuot” (layunin) — hindi tumutugma sa “작업해야 합니다”.', en: '쓰려고 = “in order to wear” (purpose); does not fit the duty sentence.' },
        { i: 1, tl: '쓰느라고 = dahil abala sa pagsusuot — mali ang kahulugan dito.', en: '쓰느라고 = because one is busy wearing; wrong meaning here.' },
        { i: 2, tl: '쓰자마자 = “sa sandaling maisuot” — hindi ito ang tamang koneksyon.', en: '쓰자마자 = “as soon as putting it on”; not the right connection here.' }
      ]
    },
    'f-r15': {
      type: 'choice', kind: 'reading', num: 15, cat: '읽기 · 산업안전', level: '중',
      promptTl: '빈칸에 들어갈 가장 알맞은 것을 고르십시오.<br><b>작업 중에 손을 다쳤을 때는 __________.</b>',
      promptEn: 'Choose the best answer for the blank: “When you injure your hand while working, ______.”',
      options: ['상자를 열고 정리해야 합니다', '전화를 받고 출근해야 합니다', '물로 씻고 소독해야 합니다', '음식을 먹고 퇴근해야 합니다'],
      answer: 2,
      explainTl: 'Kapag nasugatan sa trabaho, hugasan sa tubig at i-disinfect — <b>물로 씻고 소독해야 합니다</b>.',
      explainEn: 'For a hand injury, wash with water and disinfect — 물로 씻고 소독해야 합니다.',
      traps: [
        { i: 0, tl: 'Pagbubukas ng kahon — walang kinalaman sa paggamot ng sugat.', en: 'Opening a box has nothing to do with treating an injury.' },
        { i: 1, tl: 'Pagsagot ng telepono at pagpasok — hindi first aid.', en: 'Answering the phone and going to work is not first aid.' },
        { i: 3, tl: 'Pagkain at pag-uwi — hindi first aid.', en: 'Eating and going home is not first aid.' }
      ]
    },
    'f-r16': {
      type: 'choice', kind: 'reading', num: 16, cat: '읽기 · 산업안전', level: '중',
      promptTl: '빈칸에 들어갈 가장 알맞은 것을 고르십시오.<br><b>큰 소리가 나는 공장에서 일할 때는 __________.</b>',
      promptEn: 'Choose the best answer for the blank: “When working in a noisy factory, ______.”',
      options: ['반사 조끼를 입어야 합니다', '귀마개를 껴야 합니다', '안전화를 벗어야 합니다', '환기 장치를 꺼야 합니다'],
      answer: 1,
      explainTl: 'Ang <b>귀마개</b> (earplugs) ay isinusuot para protektahan ang tainga sa malakas na tunog — <b>껴야 합니다</b>.',
      explainEn: 'Earplugs (귀마개) protect the ears from loud noise — you must wear them (껴야 합니다).',
      traps: [
        { i: 0, tl: '반사 조끼 = reflective vest — para sa kadiliman/visibility, hindi sa ingay.', en: '반사 조끼 = reflective vest for visibility, not noise.' },
        { i: 2, tl: '“벗어야 합니다” = must take off safety shoes — mali at mapanganib.', en: '“Take off your safety shoes” is wrong and dangerous.' },
        { i: 3, tl: '“꺼야 합니다” = must turn off the ventilation — mali; dapat buksan.', en: '“Turn off the ventilation” is wrong; it should be on.' }
      ]
    },

    /* ================================================================
       READING 17~18 · 어휘 정의 / 글의 주제
       ================================================================ */
    'f-r17': {
      type: 'choice', kind: 'reading', num: 17, cat: '읽기 · 공구 어휘', level: '중',
      promptTl: '다음 설명에 알맞은 도구를 고르십시오.<br><b>“손으로 돌려서 나사를 조이거나 풀 때 쓰는 도구”</b>',
      promptEn: 'Choose the tool that matches the description: “a tool turned by hand to tighten or loosen screws.”',
      options: ['망치', '쇠톱', '펜치', '드라이버'],
      answer: 3,
      explainTl: 'Ang <b>드라이버</b> (screwdriver) ang ginagamit para i-turn ang screw.',
      explainEn: '드라이버 = screwdriver, used to turn screws.',
      traps: [
        { i: 0, tl: '망치 = hammer — pantutok ng pako.', en: '망치 = hammer, used to hit nails.' },
        { i: 1, tl: '쇠톱 = hacksaw — panghiwa ng metal/ kahoy.', en: '쇠톱 = hacksaw, used to cut metal or wood.' },
        { i: 2, tl: '펜치 = pliers — panghawak o pagputol ng kawad.', en: '펜치 = pliers, used to grip or cut wire.' }
      ]
    },
    'f-r18': {
      type: 'choice', kind: 'reading', num: 18, cat: '읽기 · 글의 주제', level: '중',
      promptTl: '다음 글을 읽고 무엇에 대한 글인지 고르십시오.',
      promptEn: 'Read the passage and choose what it is about.',
      passage:
        '<div class="material-card reading-passage">' +
          '<p>한국 회사에는 동료들과 저녁을 같이 먹는 ‘회식’이 자주 있습니다. 회식은 보통 금요일 저녁에 하며, 고기를 먹거나 노래방에 가기도 합니다. 회식에 참석하면 동료들과 더 친해질 수 있습니다.</p>' +
        '</div>',
      options: ['한국의 교통', '회식 문화', '회사 월급', '아침 식사'],
      answer: 1,
      explainTl: 'Ang buong teksto ay tungkol sa <b>회식</b> — ang kulturang kumakain nang sama-sama ang mga katrabaho pagkatapos ng trabaho.',
      explainEn: 'The whole passage is about 회식 (company dinner culture) — eating together with coworkers.',
      traps: [
        { i: 0, tl: '한국의 교통 = transportation — hindi ito ang paksa.', en: '한국의 교통 = transportation; not the topic.' },
        { i: 2, tl: '회사 월급 = salary — walang binanggit na pera.', en: '회사 월급 = salary; no money is mentioned.' },
        { i: 3, tl: '아침 식사 = breakfast — ang pinag-uusapan ay hapunan (저녁).', en: '아침 식사 = breakfast; the passage is about dinner.' }
      ]
    },

    /* ================================================================
       READING 19~20 · 내용 일치
       ================================================================ */
    'f-r19': {
      type: 'choice', kind: 'reading', num: 19, cat: '읽기 · 내용 일치', level: '상',
      promptTl: '다음 안내문의 내용과 같은 것을 고르십시오.',
      promptEn: 'Choose the statement that agrees with the notice.',
      passage:
        '<div class="material-card poster-card">' +
          '<div class="mc-title">🌙 야간 근무 안전 안내</div>' +
          '<div class="poster-line">• 대상: 야간에 일하는 모든 직원</div>' +
          '<div class="poster-line">• 시간: 오후 10시 ~ 오전 6시</div>' +
          '<div class="poster-line">• 2시간마다 10분씩 꼭 쉬세요.</div>' +
          '<div class="poster-line">• 출입할 때는 사원증을 꼭 챙기세요.</div>' +
          '<div class="poster-line">• 몸이 이상하면 바로 반장에게 알리세요.</div>' +
        '</div>',
      options: [
        '야간 근무자는 2시간마다 10분 쉬어야 합니다.',
        '야간 근무자는 사원증이 없어도 출입할 수 있습니다.',
        '몸이 이상하면 다음 날에 알려도 됩니다.',
        '야간 근무는 오전 9시에 시작합니다.'
      ],
      answer: 0,
      explainTl: 'Nakasaad sa poster: “<b>2시간마다 10분씩 꼭 쉬세요</b>” — kaya tama ang unang pahayag.',
      explainEn: 'The poster says “Take a 10-minute break every 2 hours,” so option ① is correct.',
      traps: [
        { i: 1, tl: 'Kailangan ang 사원증: “사원증을 꼭 챙기세요.”', en: 'An employee ID is required: “사원증을 꼭 챙기세요.”' },
        { i: 2, tl: 'Dapat agad sabihin sa 반장 — “바로 반장에게 알리세요.”', en: 'You must tell the team leader right away — “바로 반장에게 알리세요.”' },
        { i: 3, tl: 'Ang oras ay 오후 10시 ~ 오전 6시, hindi 9시.', en: 'The hours are 10:00 PM – 6:00 AM, not 9:00 AM.' }
      ]
    },
    'f-r20': {
      type: 'choice', kind: 'reading', num: 20, cat: '읽기 · 내용 일치', level: '상',
      promptTl: '다음 글의 내용과 같은 것을 고르십시오.',
      promptEn: 'Choose the statement that agrees with the passage.',
      passage:
        '<div class="material-card reading-passage">' +
          '<p>회사에서 1년 이상 일한 근로자는 15일 동안 연차 휴가를 받을 수 있습니다. 연차 휴가를 쓰려면 미리 회사에 이야기해야 합니다. 회사에서 정한 날짜까지 사용하지 않은 휴가는 돈으로 받을 수도 있습니다.</p>' +
        '</div>',
      options: [
        '연차 휴가는 미리 말하지 않고 쓸 수 있습니다.',
        '연차 휴가는 1년에 15일입니다.',
        '6개월 일한 사람도 15일을 받을 수 있습니다.',
        '사용하지 않은 휴가는 돈으로 받을 수 없습니다.'
      ],
      answer: 1,
      explainTl: '“1년 이상 일한 근로자는 <b>15일</b> 동안 연차 휴가를 받을 수 있습니다” — kaya tama ang “연차 휴가는 1년에 15일입니다.”',
      explainEn: 'The passage says workers with 1+ year get 15 days of annual leave, so “연차 휴가는 1년에 15일입니다” is correct.',
      traps: [
        { i: 0, tl: 'Kailangan munang sabihin sa kompanya: “미리 회사에 이야기해야 합니다.”', en: 'You must tell the company in advance: “미리 회사에 이야기해야 합니다.”' },
        { i: 2, tl: 'Kailangang 1년 이상 — hindi sapat ang 6 buwan.', en: 'It requires 1 year or more, not 6 months.' },
        { i: 3, tl: 'Ang hindi nagamit ay maaaring bayaran: “돈으로 받을 수도 있습니다.”', en: 'Unused leave can be paid in money: “돈으로 받을 수도 있습니다.”' }
      ]
    },

    /* ================================================================
       LISTENING 21~22 · 단어 최소대립쌍
       ================================================================ */
    'f-l21': {
      type: 'choice', kind: 'listening', num: 21, cat: '듣기 · 소리 구별', level: '하',
      audioKey: 'f_l21_t',
      scriptKo: '거울',
      scriptTl: 'Salamin (mirror).',
      scriptEn: 'Mirror.',
      promptTl: '[21~22] Pakinggan at piliin ang salitang narinig.',
      promptEn: '[21–22] Listen and choose the word you heard.',
      options: ['거울', '겨울', '가을', '고을'],
      answer: 0,
      explainTl: 'Narinig ang <b>거울</b> (mirror). Unang patinig: 거 (eo) — hindi 겨 (yeo).',
      explainEn: 'You heard 거울 (mirror). First vowel is 거 (eo), not 겨 (yeo).',
      traps: [
        { i: 1, tl: '겨울 = winter — may “y” na tunog (gyeo), hindi narinig.', en: '겨울 = winter; has a “y” sound (gyeo), not what was heard.' },
        { i: 2, tl: '가을 = autumn — patinig na ㅏ (a).', en: '가을 = autumn; vowel ㅏ (a).' },
        { i: 3, tl: '고을 = town/district — patinig na ㅗ (o).', en: '고을 = town/district; vowel ㅗ (o).' }
      ]
    },
    'f-l22': {
      type: 'choice', kind: 'listening', num: 22, cat: '듣기 · 소리 구별', level: '하',
      audioKey: 'f_l22_t',
      scriptKo: '검사',
      scriptTl: 'Pagsusuri / inspeksyon (inspection).',
      scriptEn: 'Inspection.',
      promptTl: '[21~22] Pakinggan at piliin ang salitang narinig.',
      promptEn: '[21–22] Listen and choose the word you heard.',
      options: ['감사', '검사', '검색', '겸사'],
      answer: 1,
      explainTl: 'Narinig ang <b>검사</b> (inspection). Unang patinig ay ㅓ (eo), hindi ㅏ (a).',
      explainEn: 'You heard 검사 (inspection). First vowel is ㅓ (eo), not ㅏ (a).',
      traps: [
        { i: 0, tl: '감사 = pasasalamat / audit — patinig na ㅏ (a).', en: '감사 = thanks/audit; vowel ㅏ (a).' },
        { i: 2, tl: '검색 = search — may 받침 ㅅ/ㄱ (색), ibang salita.', en: '검색 = search; different final syllable (색).' },
        { i: 3, tl: '겸사 = incidentally (겸사겸사) — iba ang patinig/받침.', en: '겸사 = incidentally; different vowel/final.' }
      ]
    },

    /* ================================================================
       LISTENING 23~28 · 그림 고르기 (4 short sentences + 2 short dialogues)
       ================================================================ */
    'f-l23': {
      type: 'choice', kind: 'listening', num: 23, cat: '듣기 · 그림 고르기', level: '하',
      audioKey: 'f_l23_t',
      scriptKo: '커피를 마셔요.',
      scriptTl: 'Umiinom ako ng kape.',
      scriptEn: 'I drink coffee.',
      promptTl: '[23~28] Pakinggan at piliin ang larawan na kaugnay ng narinig.',
      promptEn: '[23–28] Listen and choose the picture that matches what you heard.',
      optionImages: [IMG + 'q23-a-rice.svg', IMG + 'q23-b-book.svg', IMG + 'q23-c-letter.svg', IMG + 'q23-d-coffee.svg'],
      options: ['밥을 먹어요', '책을 읽어요', '편지를 써요', '커피를 마셔요'],
      answer: 3,
      explainTl: 'Narinig: “<b>커피를 마셔요</b>” = umiinom ng kape → larawan ng tasa ng kape (④).',
      explainEn: 'You heard “커피를 마셔요” (I drink coffee) → picture of a coffee cup (④).',
      traps: [
        { i: 0, tl: 'Larawan ng mangkok ng kanin = “밥을 먹어요” (eating rice).', en: 'The rice bowl picture = “밥을 먹어요” (eating rice).' },
        { i: 1, tl: 'Larawan ng bukas na libro = “책을 읽어요” (reading a book).', en: 'The open book picture = “책을 읽어요” (reading).' },
        { i: 2, tl: 'Larawan ng lapis at papel = “편지를 써요” (writing a letter).', en: 'The pencil and paper picture = “편지를 써요” (writing a letter).' }
      ]
    },
    'f-l24': {
      type: 'choice', kind: 'listening', num: 24, cat: '듣기 · 그림 고르기', level: '하',
      audioKey: 'f_l24_t',
      scriptKo: '쇠톱입니다.',
      scriptTl: 'Ito ay hacksaw (hacksaw).',
      scriptEn: 'It is a hacksaw.',
      promptTl: '[23~28] Pakinggan at piliin ang larawan na kaugnay ng narinig.',
      promptEn: '[23–28] Listen and choose the picture that matches what you heard.',
      optionImages: [IMG + 'q24-a-hammer.svg', IMG + 'q24-b-pliers.svg', IMG + 'q24-c-saw.svg', IMG + 'q24-d-screwdriver.svg'],
      options: ['망치입니다', '펜치입니다', '쇠톱입니다', '드라이버입니다'],
      answer: 2,
      explainTl: 'Narinig: “<b>쇠톱입니다</b>” — hacksaw na may ngipin na talim para sa metal (③).',
      explainEn: 'You heard “쇠톱입니다” — a hacksaw with a toothed blade for metal (③).',
      traps: [
        { i: 0, tl: '망치 = hammer (ulo at kahoy na hawakan).', en: '망치 = hammer (head and wooden handle).' },
        { i: 1, tl: '펜치 = pliers (dalawang hawakan at panghawak ng alambre).', en: '펜치 = pliers (two handles, grips wire).' },
        { i: 3, tl: '드라이버 = screwdriver (hawakan at manipis na baras).', en: '드라이버 = screwdriver (handle and thin shaft).' }
      ]
    },
    'f-l25': {
      type: 'choice', kind: 'listening', num: 25, cat: '듣기 · 그림 고르기', level: '하',
      audioKey: 'f_l25_t',
      scriptKo: '설거지를 해요.',
      scriptTl: 'Naghuhugas ako ng pinggan.',
      scriptEn: 'I wash the dishes.',
      promptTl: '[23~28] Pakinggan at piliin ang larawan na kaugnay ng narinig.',
      promptEn: '[23–28] Listen and choose the picture that matches what you heard.',
      optionImages: [IMG + 'q25-a-dishes.svg', IMG + 'q25-b-laundry.svg', IMG + 'q25-c-broom.svg', IMG + 'q25-d-pot.svg'],
      options: ['설거지를 해요', '빨래를 해요', '청소를 해요', '요리를 해요'],
      answer: 0,
      explainTl: 'Narinig: “<b>설거지를 해요</b>” = paghuhugas ng pinggan → mga pinggan sa lababo (①).',
      explainEn: 'You heard “설거지를 해요” (wash dishes) → dishes in the sink (①).',
      traps: [
        { i: 1, tl: 'Larawan ng damit at bula = “빨래를 해요” (doing laundry).', en: 'The shirt and bubbles picture = “빨래를 해요” (laundry).' },
        { i: 2, tl: 'Larawan ng walis = “청소를 해요” (cleaning).', en: 'The broom picture = “청소를 해요” (cleaning).' },
        { i: 3, tl: 'Larawan ng kaserola = “요리를 해요” (cooking).', en: 'The pot picture = “요리를 해요” (cooking).' }
      ]
    },
    'f-l26': {
      type: 'choice', kind: 'listening', num: 26, cat: '듣기 · 그림 고르기', level: '중',
      audioKey: 'f_l26_t',
      scriptKo: '상자를 포장합니다.',
      scriptTl: 'Nagbabalot ako ng kahon.',
      scriptEn: 'I pack the box.',
      promptTl: '[23~28] Pakinggan at piliin ang larawan na kaugnay ng narinig.',
      promptEn: '[23–28] Listen and choose the picture that matches what you heard.',
      optionImages: [IMG + 'q26-a-stack.svg', IMG + 'q26-b-carry.svg', IMG + 'q26-c-inspect.svg', IMG + 'q26-d-pack.svg'],
      options: ['상자를 쌓아요', '상자를 나릅니다', '상자를 검사해요', '상자를 포장해요'],
      answer: 3,
      explainTl: 'Narinig: “<b>상자를 포장합니다</b>” = nagbabalot ng kahon → kahon na may tape (④).',
      explainEn: 'You heard “상자를 포장합니다” (pack the box) → box sealed with tape (④).',
      traps: [
        { i: 0, tl: 'Nakatumpok na kahon = “상자를 쌓아요” (stacking).', en: 'Stacked boxes = “상자를 쌓아요” (stacking).' },
        { i: 1, tl: 'Kariton na may kahon = “상자를 나릅니다” (carrying).', en: 'Hand truck with a box = “상자를 나릅니다” (carrying).' },
        { i: 2, tl: 'Kahon at magnifying glass = “상자를 검사해요” (inspecting).', en: 'Box with a magnifying glass = “상자를 검사해요” (inspecting).' }
      ]
    },
    'f-l27': {
      type: 'choice', kind: 'listening', num: 27, cat: '듣기 · 짧은 대화', level: '중',
      audioKey: 'f_l27_t',
      scriptKo: '남: 어디에 가요?\n여: 머리가 아파서 약국에 가요.',
      scriptTl: 'Lalaki: Saan ka pupunta? / Babae: Masakit ang ulo ko kaya pupunta ako sa botika.',
      scriptEn: 'Man: Where are you going? / Woman: My head hurts, so I am going to the pharmacy.',
      promptTl: '[23~28] Pakinggan ang usapan at piliin ang larawan na kaugnay ng narinig.',
      promptEn: '[23–28] Listen to the conversation and choose the matching picture.',
      optionImages: [IMG + 'q27-a-hospital.svg', IMG + 'q27-b-bank.svg', IMG + 'q27-c-pharmacy.svg', IMG + 'q27-d-post.svg'],
      options: ['병원', '은행', '약국', '우체국'],
      answer: 2,
      explainTl: 'Sinabi ng babae: “머리가 아파서 <b>약국</b>에 가요” — pharmacy ang lugar (③).',
      explainEn: 'The woman says “머리가 아파서 약국에 가요” — she is going to the pharmacy (③).',
      traps: [
        { i: 0, tl: '병원 = hospital — para sa mas malubhang sakit; ang sinabi ay 약국.', en: '병원 = hospital; she said 약국 (pharmacy).' },
        { i: 1, tl: '은행 = bank — para sa pera.', en: '은행 = bank; about money.' },
        { i: 3, tl: '우체국 = post office — para sa liham o padala.', en: '우체국 = post office; for mail or parcels.' }
      ]
    },
    'f-l28': {
      type: 'choice', kind: 'listening', num: 28, cat: '듣기 · 짧은 대화', level: '중',
      audioKey: 'f_l28_t',
      scriptKo: '남: 오후에 보낼 물건은 어디에 둬요?\n여: 아직 창고에 쌓아 두세요.',
      scriptTl: 'Lalaki: Saan ko ilalagay ang mga bagay na ipapadala mamayang hapon? / Babae: Itabi mo muna sa bodega.',
      scriptEn: 'Man: Where should I put the items to be shipped this afternoon? / Woman: Stack them in the warehouse for now.',
      promptTl: '[23~28] Pakinggan ang usapan at piliin ang larawan na kaugnay ng narinig.',
      promptEn: '[23–28] Listen to the conversation and choose the matching picture.',
      optionImages: [IMG + 'q28-a-office.svg', IMG + 'q28-b-warehouse.svg', IMG + 'q28-c-restaurant.svg', IMG + 'q28-d-parking.svg'],
      options: ['사무실', '창고', '식당', '주차장'],
      answer: 1,
      explainTl: 'Sinabi ng babae: “<b>창고</b>에 쌓아 두세요” — warehouse/bodega (②).',
      explainEn: 'The woman says “창고에 쌓아 두세요” — stack them in the warehouse (②).',
      traps: [
        { i: 0, tl: '사무실 = office — lugar ng trabahong pang-opisina.', en: '사무실 = office; desk work.' },
        { i: 2, tl: '식당 = restaurant/cafeteria — lugar ng pagkain.', en: '식당 = restaurant/cafeteria.' },
        { i: 3, tl: '주차장 = parking lot — lugar ng sasakyan.', en: '주차장 = parking lot.' }
      ]
    },

    /* ================================================================
       LISTENING 29~32 · 질문에 알맞은 대답 (4 answer audio tracks each)
       ================================================================ */
    'f-l29': {
      type: 'choice', kind: 'listening', num: 29, cat: '듣기 · 응답 고르기', level: '상',
      audioKey: 'f_l29_t', optionAudio: ['f_l29_a1', 'f_l29_a2', 'f_l29_a3', 'f_l29_a4'], hideOptionText: true,
      scriptKo: '한국어를 잘 못해서 병원에 같이 가 줄 사람이 필요해요. 어디에 물어보면 돼요?',
      scriptTl: 'Babae: Hindi ako magaling sa Korean, kaya kailangan ko ng taong sasama sa akin sa ospital. Saan ako magtatanong?',
      scriptEn: 'Woman: I am not good at Korean, so I need someone to go with me to the hospital. Where should I ask?',
      promptTl: '[29~32] Pakinggan ang tanong at piliin ang tamang sagot. ①~④ ay babasahin isa-isa.',
      promptEn: '[29–32] Listen to the question and choose the correct answer. ①~④ are read one by one.',
      options: [
        '그럼요, 혼자서 병원에 다녀오세요.',
        '네, 병원이 아주 가까워요.',
        '아니요, 한국어를 아주 잘해요.',
        '외국인력상담센터에 전화해서 통역 서비스를 신청해 보세요.'
      ],
      answer: 3,
      explainTl: 'Humingi ng tulong ang babae kung saan magtatanong para may kasama sa ospital → tumawag sa <b>외국인력상담센터</b> at mag-apply ng interpretation service (④).',
      explainEn: 'She asks where to get help with a companion for the hospital → call the Foreign Worker Counseling Center and apply for interpretation service (④).',
      traps: [
        { i: 0, tl: 'Sinabi niyang hindi siya marunong mag-Korean, kaya mali ang “mag-isa kang pumunta”.', en: 'She said she is not good at Korean, so “go alone” is wrong.' },
        { i: 1, tl: '“Malapit lang ang ospital” ay hindi sagot sa “어디에 물어보면 돼요?”.', en: '“The hospital is close” does not answer “where should I ask?”' },
        { i: 2, tl: 'Kabaligtaran ito ng sinabi niya — hindi siya magaling sa Korean.', en: 'This contradicts what she said — she is not good at Korean.' }
      ]
    },
    'f-l30': {
      type: 'choice', kind: 'listening', num: 30, cat: '듣기 · 응답 고르기', level: '상',
      audioKey: 'f_l30_t', optionAudio: ['f_l30_a1', 'f_l30_a2', 'f_l30_a3', 'f_l30_a4'], hideOptionText: true,
      scriptKo: '다음 주 월요일에 하는 사전 취업 교육은 몇 시에 시작해요?',
      scriptTl: 'Lalaki: Anong oras nagsisimula ang pre-employment training sa Lunes ng susunod na linggo?',
      scriptEn: 'Man: What time does the pre-employment training next Monday start?',
      promptTl: '[29~32] Pakinggan ang tanong at piliin ang tamang sagot. ①~④ ay babasahin isa-isa.',
      promptEn: '[29–32] Listen to the question and choose the correct answer. ①~④ are read one by one.',
      options: [
        '네, 교육을 아주 재미있게 받았어요.',
        '아니요, 다음 주는 휴일이에요.',
        '오전 아홉 시에 시작한다고 들었어요.',
        '삼 층 회의실에서 합니다.'
      ],
      answer: 2,
      explainTl: 'Ang tanong ay “<b>몇 시에</b>” (anong oras) → tamang sagot ang oras: “오전 아홉 시에 시작한다고 들었어요.” (③).',
      explainEn: 'The question asks “몇 시에” (what time) → the time answer is “오전 아홉 시에 시작한다고 들었어요” (③).',
      traps: [
        { i: 0, tl: 'Sinasagot ang karanasan (“nasaya ako sa training”), hindi ang oras.', en: 'Answers with experience (“enjoyed the training”), not the time.' },
        { i: 1, tl: '“Holiday next week” — walang kaugnayan sa oras ng pagsisimula.', en: '“Next week is a holiday” does not answer what time.' },
        { i: 3, tl: '“삼 층 회의실” = saan (where), hindi kailan/oras.', en: '“3rd floor meeting room” answers where, not what time.' }
      ]
    },
    'f-l31': {
      type: 'choice', kind: 'listening', num: 31, cat: '듣기 · 응답 고르기', level: '상',
      audioKey: 'f_l31_t', optionAudio: ['f_l31_a1', 'f_l31_a2', 'f_l31_a3', 'f_l31_a4'], hideOptionText: true,
      scriptKo: '이 감기약은 하루에 몇 번 먹어야 돼요?',
      scriptTl: 'Lalaki: Ilang beses sa isang araw dapat inumin ang gamot sa sipon na ito?',
      scriptEn: 'Man: How many times a day should I take this cold medicine?',
      promptTl: '[29~32] Pakinggan ang tanong at piliin ang tamang sagot. ①~④ ay babasahin isa-isa.',
      promptEn: '[29–32] Listen to the question and choose the correct answer. ①~④ are read one by one.',
      options: [
        '하루에 세 번, 식사 후에 드세요.',
        '네, 약국에서 샀어요.',
        '내일 다시 오세요.',
        '아니요, 많이 아프지 않아요.'
      ],
      answer: 0,
      explainTl: '“<b>몇 번</b>” (ilang beses) ang tanong → tamang sagot ang dalas: “하루에 세 번, 식사 후에 드세요.” (①).',
      explainEn: 'The question asks “몇 번” (how many times) → “하루에 세 번, 식사 후에 드세요” (three times a day, after meals) is correct (①).',
      traps: [
        { i: 1, tl: 'Sinasabi lang kung saan binili (약국) — hindi ang dalas.', en: 'Only says where it was bought (pharmacy), not the frequency.' },
        { i: 2, tl: '“Bumalik bukas” — hindi sagot sa ilang beses dapat inumin.', en: '“Come back tomorrow” does not answer how many times to take it.' },
        { i: 3, tl: '“Hindi masyadong masakit” — hindi sagot sa tanong.', en: '“Not very sick” ignores the question.' }
      ]
    },
    'f-l32': {
      type: 'choice', kind: 'listening', num: 32, cat: '듣기 · 응답 고르기', level: '상',
      audioKey: 'f_l32_t', optionAudio: ['f_l32_a1', 'f_l32_a2', 'f_l32_a3', 'f_l32_a4'], hideOptionText: true,
      scriptKo: '신입 사원 안전 교육은 어디에서 합니까?',
      scriptTl: 'Lalaki: Saan ginagawa ang safety training ng mga bagong empleyado?',
      scriptEn: 'Man: Where is the safety training for new employees held?',
      promptTl: '[29~32] Pakinggan ang tanong at piliin ang tamang sagot. ①~④ ay babasahin isa-isa.',
      promptEn: '[29–32] Listen to the question and choose the correct answer. ①~④ are read one by one.',
      options: [
        '내일 오전에 합니다.',
        '아니요, 아직 안 받았어요.',
        '네, 안전 교육은 중요해요.',
        '2층 강당에서 한다고 들었어요.'
      ],
      answer: 3,
      explainTl: '“<b>어디에서</b>” (saan) ang tanong → tamang sagot ang pook: “2층 강당에서 한다고 들었어요.” (④).',
      explainEn: 'The question asks “어디에서” (where) → “2층 강당에서 한다고 들었어요” (in the 2nd-floor hall) is correct (④).',
      traps: [
        { i: 0, tl: '“내일 오전” = kailan (when), hindi saan.', en: '“Tomorrow morning” answers when, not where.' },
        { i: 1, tl: '“Hindi pa nakukuha” — hindi sagot sa lugar.', en: '“I have not received it yet” does not answer where.' },
        { i: 2, tl: '“Mahalaga ang safety training” — hindi lugar.', en: '“Safety training is important” does not give a place.' }
      ]
    },

    /* ================================================================
       LISTENING 33 · 이어지는 말
       ================================================================ */
    'f-l33': {
      type: 'choice', kind: 'listening', num: 33, cat: '듣기 · 이어지는 말', level: '상',
      audioKey: 'f_l33_t', optionAudio: ['f_l33_a1', 'f_l33_a2', 'f_l33_a3', 'f_l33_a4'], hideOptionText: true,
      scriptKo: '여기 있는 소화기는 불이 났을 때만 쓰는 거예요. 평소에는 만지지 마세요.',
      scriptTl: 'Babae: Ang fire extinguisher dito ay ginagamit lang kapag may sunog. Huwag mong hawakan sa ordinaryong araw.',
      scriptEn: 'Woman: The fire extinguisher here is only used when there is a fire. Do not touch it at other times.',
      promptTl: 'Pakinggan at piliin ang pinaka-natural na susunod na sasabihin. ①~④ ay babasahin isa-isa.',
      promptEn: 'Listen and choose the most natural thing to say next. ①~④ are read one by one.',
      options: [
        '어디에서 불이 났어요?',
        '지난번에 소화기를 쓴 적이 있어요.',
        '네, 평소에 자주 사용할게요.',
        '네, 알겠어요. 불이 났을 때만 쓰겠습니다.'
      ],
      answer: 3,
      explainTl: 'Pagkatapos ng babala na gamitin lang kapag may sunog, natural na sagot ang pag-agree at pag-ulit ng kondisyon: ④.',
      explainEn: 'After the warning to use it only during a fire, agreeing and repeating the condition is the natural response: ④.',
      traps: [
        { i: 0, tl: 'Walang sinabing may sunog; mali ang pagtatanong “어디에서 불이 났어요?”.', en: 'No fire was mentioned; asking “where is the fire?” is out of place.' },
        { i: 1, tl: 'Kwento ng nakaraan — hindi tugon sa utos/babala.', en: 'Talking about past use does not respond to the instruction.' },
        { i: 2, tl: 'Kabaligtaran ng babala — “gagamitin ko araw-araw”.', en: 'Contradicts the warning — “I will use it often.”' }
      ]
    },

    /* ================================================================
       LISTENING 34~36 · 숫자·날짜·금액 → 그림
       ================================================================ */
    'f-l34': {
      type: 'choice', kind: 'listening', num: 34, cat: '듣기 · 숫자·날짜', level: '중',
      audioKey: 'f_l34_t',
      scriptKo: '남: 신제품 검사는 언제 해요?\n여: 삼월 십오일에 해요.',
      scriptTl: 'Lalaki: Kailan ang inspeksyon ng bagong produkto? / Babae: Sa ika-15 ng Marso.',
      scriptEn: 'Man: When is the new product inspection? / Woman: On March 15.',
      promptTl: '[34~36] Pakinggan at piliin ang larawan na kaugnay ng narinig.',
      promptEn: '[34–36] Listen and choose the picture that matches what you heard.',
      optionImages: [IMG + 'q34-a-cal-0513.svg', IMG + 'q34-b-cal-0315.svg', IMG + 'q34-c-cal-0305.svg', IMG + 'q34-d-cal-0503.svg'],
      options: ['5월 13일', '3월 15일', '3월 5일', '5월 3일'],
      answer: 1,
      explainTl: 'Narinig: “<b>삼월 십오일</b>” = 3월 15일 → ②. Tandaan: buwan muna bago araw.',
      explainEn: 'You heard “삼월 십오일” = March 15 → ②. Remember: month comes before day.',
      traps: [
        { i: 0, tl: '5월 13일 — pinagpalit ang buwan at araw.', en: '5월 13일 — month and day swapped.' },
        { i: 2, tl: '3월 5일 — “십오(15)” naging “오(5)”.', en: '3월 5일 — “십오 (15)” became “오 (5).”' },
        { i: 3, tl: '5월 3일 — mali ang buwan at araw.', en: '5월 3일 — wrong month and day.' }
      ]
    },
    'f-l35': {
      type: 'choice', kind: 'listening', num: 35, cat: '듣기 · 숫자·금액', level: '중',
      audioKey: 'f_l35_t',
      scriptKo: '남: 이 안전 장갑 한 켤레에 얼마예요?\n여: 이만 삼천오백 원이에요.',
      scriptTl: 'Lalaki: Magkano ang isang pares ng safety gloves na ito? / Babae: Dalawampu\'t tatlong libo limang daang won.',
      scriptEn: 'Man: How much is one pair of these safety gloves? / Woman: 23,500 won.',
      promptTl: '[34~36] Pakinggan at piliin ang larawan na kaugnay ng narinig.',
      promptEn: '[34–36] Listen and choose the picture that matches what you heard.',
      optionImages: [IMG + 'q35-a-receipt-23500.svg', IMG + 'q35-b-receipt-32500.svg', IMG + 'q35-c-receipt-25300.svg', IMG + 'q35-d-receipt-23000.svg'],
      options: ['23,500원', '32,500원', '25,300원', '23,000원'],
      answer: 0,
      explainTl: '“이만 삼천오백 원” = 20,000 + 3,000 + 500 = <b>23,500원</b> → ①.',
      explainEn: '“이만 삼천오백 원” = 20,000 + 3,000 + 500 = 23,500 won → ①.',
      traps: [
        { i: 1, tl: '32,500원 — pinagpalit ang 이(2) at 삼(3).', en: '32,500 won — swapped 이 (2) and 삼 (3).' },
        { i: 2, tl: '25,300원 — mali ang pagkakarinig sa 오백(500).', en: '25,300 won — misheard 오백 (500).' },
        { i: 3, tl: '23,000원 — nawala ang 오백(500).', en: '23,000 won — dropped 오백 (500).' }
      ]
    },
    'f-l36': {
      type: 'choice', kind: 'listening', num: 36, cat: '듣기 · 숫자·금액', level: '중',
      audioKey: 'f_l36_t',
      scriptKo: '남: 저 방진 마스크 한 상자는 얼마예요?\n여: 사만 이천 원이에요.',
      scriptTl: 'Lalaki: Magkano ang isang kahon ng dust mask na iyon? / Babae: Apatnapu\'t dalawang libong won.',
      scriptEn: 'Man: How much is one box of those dust masks? / Woman: 42,000 won.',
      promptTl: '[34~36] Pakinggan at piliin ang larawan na kaugnay ng narinig.',
      promptEn: '[34–36] Listen and choose the picture that matches what you heard.',
      optionImages: [IMG + 'q36-a-tag-24000.svg', IMG + 'q36-b-tag-40200.svg', IMG + 'q36-c-tag-42000.svg', IMG + 'q36-d-tag-45000.svg'],
      options: ['24,000원', '40,200원', '42,000원', '45,000원'],
      answer: 2,
      explainTl: '“사만 이천 원” = 40,000 + 2,000 = <b>42,000원</b> → ③.',
      explainEn: '“사만 이천 원” = 40,000 + 2,000 = 42,000 won → ③.',
      traps: [
        { i: 0, tl: '24,000원 — pinagpalit ang 사(4) at 이(2).', en: '24,000 won — swapped 사 (4) and 이 (2).' },
        { i: 1, tl: '40,200원 — mali ang lugar ng 이천(2,000).', en: '40,200 won — misheard 이천 (2,000).' },
        { i: 3, tl: '45,000원 — mali ang libong digit (오).', en: '45,000 won — wrong thousands digit (오).' }
      ]
    },

    /* ================================================================
       LISTENING 37~40 · 긴 대화 내용 파악
       ================================================================ */
    'f-l37': {
      type: 'choice', kind: 'listening', num: 37, cat: '듣기 · 위치', level: '상',
      audioKey: 'f_l37_t',
      scriptKo: '남: 여기 있던 열쇠 어디에 있어요?\n여: 컴퓨터 옆에 놓았어요.\n남: 아, 찾았어요. 고마워요.',
      scriptTl: 'Lalaki: Nasaan ang susi na narito kanina? / Babae: Inilagay ko sa tabi ng computer. / Lalaki: Ay, nakita ko na. Salamat.',
      scriptEn: 'Man: Where is the key that was here? / Woman: I put it next to the computer. / Man: Oh, I found it. Thank you.',
      promptTl: '[37~40] Pakinggan ang usapan at piliin ang tamang sagot.<br><b>열쇠는 어디에 있습니까?</b>',
      promptEn: '[37–40] Listen to the conversation and choose the correct answer: Where is the key?',
      image: IMG + 'q37-desk-scene.svg',
      options: ['서랍 안에 있습니다.', '의자 밑에 있습니다.', '상자 위에 있습니다.', '컴퓨터 옆에 있습니다.'],
      answer: 3,
      explainTl: 'Sinabi ng babae: “<b>컴퓨터 옆에 놓았어요</b>” — sa tabi ng computer → ④.',
      explainEn: 'The woman says “컴퓨터 옆에 놓았어요” — next to the computer → ④.',
      traps: [
        { i: 0, tl: '서랍 안 = inside the drawer — hindi ito ang sinabi.', en: '서랍 안 = inside the drawer; not what she said.' },
        { i: 1, tl: '의자 밑 = under the chair — wala sa usapan.', en: '의자 밑 = under the chair; not mentioned.' },
        { i: 2, tl: '상자 위 = on top of the box — wala sa usapan.', en: '상자 위 = on top of the box; not mentioned.' }
      ]
    },
    'f-l38': {
      type: 'choice', kind: 'listening', num: 38, cat: '듣기 · 이유 파악', level: '상',
      audioKey: 'f_l38_t',
      scriptKo: '남: 안녕하세요. 오늘 아침에 버스를 타고 왔는데 지갑을 버스 안에 두고 내렸어요.\n여: 어떤 지갑이에요?\n남: 검은색 지갑이고, 안에 신분증과 카드가 있어요.\n여: 잠깐만요. 여기 검은색 지갑이 하나 있어요. 이거예요?\n남: 네, 맞아요! 정말 고마워요.',
      scriptTl: 'Lalaki: Magandang araw. Kaninang umaga sumakay ako ng bus at naiwan ko ang pitaka sa loob ng bus. / Babae: Anong itsura ng pitaka? / Lalaki: Itim na pitaka, may ID at card sa loob. / Babae: Sandali lang. May itim na pitaka dito. Ito ba? / Lalaki: Opo, tama! Maraming salamat.',
      scriptEn: 'Man: Hello. I took the bus this morning and left my wallet on the bus. / Woman: What kind of wallet? / Man: A black wallet with my ID and cards inside. / Woman: Wait a moment. There is a black wallet here. Is this it? / Man: Yes, that is it! Thank you so much.',
      promptTl: 'Pakinggan ang usapan at piliin ang tamang sagot.<br><b>남자는 왜 여기에 왔습니까?</b>',
      promptEn: 'Listen to the conversation and answer: Why did the man come here?',
      options: ['잃어버린 지갑을 찾으려고', '버스 표를 사려고', '신분증을 새로 만들려고', '카드를 사용하려고'],
      answer: 0,
      explainTl: 'Sinabi niyang naiwan niya ang pitaka sa bus at hinahanap ito → pumunta siya para <b>hanapin ang nawalang pitaka</b> (①).',
      explainEn: 'He said he left his wallet on the bus and is looking for it → he came to find his lost wallet (①).',
      traps: [
        { i: 1, tl: '“버스 표를 사려고” = to buy a bus ticket — wala sa usapan.', en: '“To buy a bus ticket” — not mentioned.' },
        { i: 2, tl: '“신분증을 새로 만들려고” = to make a new ID — nasa loob lang ng pitaka ang ID, hindi ito ang dahilan.', en: '“To make a new ID” — the ID is just inside the wallet; not the purpose.' },
        { i: 3, tl: '“카드를 사용하려고” = to use the card — hindi ito ang dahilan ng pagpunta.', en: '“To use the card” — not why he came.' }
      ]
    },
    'f-l39': {
      type: 'choice', kind: 'listening', num: 39, cat: '듣기 · 이유 파악', level: '상',
      audioKey: 'f_l39_t',
      scriptKo: '여: 오늘 오후 회의 자료는 언제까지 만들어야 돼요?\n남: 팀장님이 세 시에 보자고 하셨으니까 두 시까지 끝내 주세요.\n여: 네, 알겠습니다. 지금 바로 시작할게요.',
      scriptTl: 'Babae: Kailan dapat matapos ang materials para sa meeting ngayong hapon? / Lalaki: Sinabi ng manager na magkikita kayo sa 3:00, kaya tapusin mo hanggang 2:00. / Babae: Opo, sige. Magsisimula na ako ngayon.',
      scriptEn: 'Woman: When should I finish today\'s afternoon meeting materials? / Man: The manager said you will meet at 3:00, so please finish by 2:00. / Woman: Okay. I will start right away.',
      promptTl: 'Pakinggan ang usapan at piliin ang tamang sagot.<br><b>여자는 왜 지금 바로 일을 시작합니까?</b>',
      promptEn: 'Listen to the conversation and answer: Why does the woman start working right away?',
      options: ['회의 자료가 너무 많아서', '오늘 퇴근을 일찍 해야 해서', '세 시 회의에 자료를 준비해야 해서', '상사가 자료를 만들어야 해서'],
      answer: 2,
      explainTl: 'Kailangang matapos ang materials bago ang <b>3:00 meeting</b> (hanggang 2:00) kaya nagsimula na agad → ③.',
      explainEn: 'The materials must be ready before the 3:00 meeting (finished by 2:00), so she starts right away → ③.',
      traps: [
        { i: 0, tl: '“Masyadong maraming materials” — hindi ito ang sinabi.', en: '“Too many materials” — not stated.' },
        { i: 1, tl: '“Uuwi nang maaga” — hindi ito ang dahilan sa usapan.', en: '“Leaving work early” — not stated.' },
        { i: 3, tl: '“Ang manager ang gagawa ng materials” — kabaligtaran; siya ang gagawa.', en: '“The manager will make the materials” — opposite; she will make them.' }
      ]
    },
    'f-l40': {
      type: 'choice', kind: 'listening', num: 40, cat: '듣기 · 내용 일치', level: '상',
      audioKey: 'f_l40_t',
      scriptKo: '남: 이번에 새로 이사 온 공장은 어때요?\n여: 작업장이 넓고 밝아서 일하기 좋아요. 그런데 집에서 좀 멀어서 아침에 일찍 나와야 돼요.\n남: 버스를 타고 와요?\n여: 아니요, 회사 통근버스를 타요. 집 앞에서 일곱 시에 출발해요.',
      scriptTl: 'Lalaki: Kumusta ang bagong lipat na pabrika? / Babae: Malaki at maliwanag ang workplace kaya maganda para sa trabaho. Pero medyo malayo sa bahay kaya kailangang maagang bumangon sa umaga. / Lalaki: Sumasakay ka ba ng bus? / Babae: Hindi, sinasakyan ko ang shuttle bus ng kompanya. Umaalis ito sa harap ng bahay namin nang 7:00.',
      scriptEn: 'Man: How is the factory that just moved here? / Woman: The workplace is spacious and bright, so it is good to work in. But it is a bit far from home, so I have to leave early in the morning. / Man: Do you take the bus? / Woman: No, I take the company shuttle bus. It leaves in front of my house at 7:00.',
      promptTl: 'Pakinggan ang usapan at piliin ang tamang sagot.<br><b>이 대화의 내용과 같은 것을 고르십시오.</b>',
      promptEn: 'Listen to the conversation and choose the statement that agrees with it.',
      options: ['여자는 걸어서 출근합니다.', '새 공장은 좁고 어둡습니다.', '통근버스는 8시에 출발합니다.', '여자는 새 공장이 일하기 좋다고 생각합니다.'],
      answer: 3,
      explainTl: 'Sinabi ng babae na <b>넓고 밝아서 일하기 좋아요</b> → tama ang “여자는 새 공장이 일하기 좋다고 생각합니다.” (④).',
      explainEn: 'The woman says “넓고 밝아서 일하기 좋아요” (spacious and bright, good to work in) → option ④ is correct.',
      traps: [
        { i: 0, tl: 'Hindi siya naglalakad — sumasakay siya ng 통근버스.', en: 'She does not walk — she rides the company shuttle bus.' },
        { i: 1, tl: 'Kabaligtaran: 넓고 밝아요 (spacious and bright).', en: 'Opposite: it is spacious and bright (넓고 밝아요).' },
        { i: 2, tl: 'Ang shuttle ay umaalis nang 일곱 시 (7:00), hindi 8:00.', en: 'The shuttle leaves at 일곱 시 (7:00), not 8:00.' }
      ]
    },

    /* ================================================================
       WEEKLY MINI TEST 10 · Reading 1~5 (ex-r1~r5) + Listening 21~25 (ex-l1~l5)
       Upgraded: official numbering, 3 traps each, English scripts
       ================================================================ */
    'ex-r1': {
      type: 'choice', kind: 'reading', num: 1, cat: '문법 · -에/-에서', level: '하',
      promptTl: 'Alin ang tamang pangungusap para sa “Pupunta ako sa pabrika”?',
      promptEn: 'Which sentence means “I go to the factory”?',
      options: ['공장에서 가요.', '공장에 가요.', '공장을 가요.', '공장에 있어요.'],
      answer: 1,
      explainTl: 'Direksyon (pupunta) → <b>-에</b>: <b>공장에 가요</b>. Ang -에서 ay para sa lugar ng aksyon (공장에서 일해요).',
      explainEn: 'Direction (going) takes -에: 공장에 가요. -에서 marks where an action happens (공장에서 일해요).',
      traps: [
        { i: 0, tl: '-에서 ay lugar ng aksyon (공장에서 일해요), hindi direksyon.', en: '-에서 is the place of an action (공장에서 일해요), not direction.' },
        { i: 2, tl: 'Ang -을 ay pananda ng bagay (object), hindi lugar na pupuntahan.', en: '-을 marks an object, not a destination.' },
        { i: 3, tl: '있어요 = “nasa / nandito”, hindi “pupunta”.', en: '있어요 means “is at,” not “go.”' }
      ]
    },
    'ex-r2': {
      type: 'choice', kind: 'reading', num: 2, cat: '문법 · -아요/-어요', level: '하',
      promptTl: 'Piliin ang tamang anyo: <b>먹다</b> + <b>-어요</b> = ?',
      promptEn: 'Choose the correct form: 먹다 + -어요 = ?',
      options: ['먹어요', '먹아요', '먹해요', '먹요'],
      answer: 0,
      explainTl: 'Ugat <b>먹</b> (huling patinig ㅓ) + <b>-어요</b> → <b>먹어요</b>.',
      explainEn: 'Stem 먹 (vowel ㅓ) + -어요 = 먹어요.',
      traps: [
        { i: 1, tl: '먹아요 — mali dahil ㅓ ang patinig, kaya -어요 ang dapat.', en: '먹아요 is wrong: vowel is ㅓ, so it takes -어요.' },
        { i: 2, tl: '먹해요 — ang 해요 ay para sa 하다 verbs (일해요).', en: '먹해요 is wrong: 해요 is for 하다 verbs (일해요).' },
        { i: 3, tl: '먹요 — nawala ang patinig na bahagi ng 어요.', en: '먹요 is wrong: it drops the vowel part of -어요.' }
      ]
    },
    'ex-r3': {
      type: 'choice', kind: 'reading', num: 3, cat: '어휘 · 착용 동사', level: '하',
      promptTl: 'Ano ang kahulugan ng <b>장갑을 껴요</b>?',
      promptEn: 'What does 장갑을 껴요 mean?',
      options: ['Nagsusuot ako ng sombrero.', 'Nagsusuot ako ng sapatos.', 'Nagsusuot ako ng guwantes.', 'Nagsusuot ako ng relos.'],
      answer: 2,
      explainTl: '<b>장갑</b> (guwantes) + <b>끼다</b> → <b>껴요</b>. “Nagsusuot ako ng guwantes.”',
      explainEn: '장갑 (gloves) + 끼다 → 껴요. “I wear gloves.”',
      traps: [
        { i: 0, tl: 'Sombrero (모자) ay “써요” — 모자를 써요.', en: 'Hat (모자) uses 써요 — 모자를 써요.' },
        { i: 1, tl: 'Sapatos (신발) ay “신어요” — 신발을 신어요.', en: 'Shoes (신발) use 신어요 — 신발을 신어요.' },
        { i: 3, tl: 'Relos (시계) ay “차요” — 시계를 차요.', en: 'Watch (시계) uses 차요 — 시계를 차요.' }
      ]
    },
    'ex-r4': {
      type: 'choice', kind: 'reading', num: 4, cat: '문법 · -에/-에서', level: '하',
      promptTl: '<b>“저는 공장에서 일해요.”</b> — Saan nagtatrabaho ang nagsasalita?',
      promptEn: '“저는 공장에서 일해요.” — Where does the speaker work?',
      options: ['Sa bahay (집)', 'Sa kainan (식당)', 'Sa ospital (병원)', 'Sa pabrika (공장)'],
      answer: 3,
      explainTl: '공장에서 일해요 = nagtatrabaho sa pabrika. Ang <b>-에서</b> ay lugar ng aksyon.',
      explainEn: '공장에서 일해요 = works at a factory. -에서 marks the place of the action.',
      traps: [
        { i: 0, tl: '집 = bahay — wala sa pangungusap.', en: '집 = house; not in the sentence.' },
        { i: 1, tl: '식당 = kainan/restaurant — hindi ito ang lugar sa pangungusap.', en: '식당 = restaurant; not in the sentence.' },
        { i: 2, tl: '병원 = ospital — hindi ito ang lugar sa pangungusap.', en: '병원 = hospital; not in the sentence.' }
      ]
    },
    'ex-r5': {
      type: 'choice', kind: 'reading', num: 5, cat: '문법 · -에/-에서', level: '중',
      promptTl: 'Piliin ang tamang sagot: <b>“Nasa bahay ako.”</b>',
      promptEn: 'Choose the correct sentence: “I am at home.”',
      options: ['집에서 있어요.', '집에 있어요.', '집을 있어요.', '집에 일해요.'],
      answer: 1,
      explainTl: 'Ang 있어요 (nasa/nandito) ay gumagamit ng <b>-에</b>: <b>집에 있어요</b>.',
      explainEn: '있어요 (to be at) takes -에: 집에 있어요.',
      traps: [
        { i: 0, tl: '-에서 ay para sa aksyon; ang 있어요 ay hindi aksyon kundi lokasyon.', en: '-에서 is for actions; 있어요 is location, not an action.' },
        { i: 2, tl: '-을 ay pananda ng object, hindi lokasyon.', en: '-을 marks an object, not a location.' },
        { i: 3, tl: '일해요 = “nagtatrabaho” — mali ang kahulugan.', en: '일해요 = “work”; wrong meaning.' }
      ]
    },
    'ex-l1': {
      type: 'choice', kind: 'listening', num: 21, cat: '듣기 · 장소', level: '하',
      audioKey: 'ex_l1',
      scriptKo: '공장에 가요.',
      scriptTl: 'Pupunta ako sa pabrika. (I go to the factory.)',
      scriptEn: 'I go to the factory.',
      promptTl: 'Pakinggan: saan pupunta ang nagsasalita?',
      promptEn: 'Listen: where is the speaker going?',
      options: ['Sa ospital (병원)', 'Sa pabrika (공장)', 'Sa palengke (시장)', 'Sa paaralan (학교)'],
      answer: 1,
      explainTl: 'Narinig: <b>“공장에 가요.”</b> → 공장 (pabrika) + 에 (sa) + 가요 (pupunta ako).',
      explainEn: 'You heard “공장에 가요” → factory + 에 (to) + 가요 (go).',
      traps: [
        { i: 0, tl: '병원 = ospital — hindi ito ang narinig.', en: '병원 = hospital; not what was heard.' },
        { i: 2, tl: '시장 = palengke/market — hindi ito ang narinig.', en: '시장 = market; not what was heard.' },
        { i: 3, tl: '학교 = paaralan/school — hindi ito ang narinig.', en: '학교 = school; not what was heard.' }
      ]
    },
    'ex-l2': {
      type: 'choice', kind: 'listening', num: 22, cat: '듣기 · 착용 동사', level: '하',
      audioKey: 'ex_l2',
      scriptKo: '저는 모자를 써요.',
      scriptTl: 'Nagsusuot ako ng sombrero. (I wear a hat.)',
      scriptEn: 'I wear a hat.',
      promptTl: 'Pakinggan: ano ang isinusuot ng nagsasalita?',
      promptEn: 'Listen: what is the speaker wearing?',
      options: ['Sapatos (신발)', 'Guwantes (장갑)', 'Relos (시계)', 'Sombrero (모자)'],
      answer: 3,
      explainTl: '<b>모자를 써요</b> = nagsusuot ng sombrero. 신발→신어요, 장갑→껴요, 시계→차요.',
      explainEn: '모자를 써요 = wears a hat. Shoes → 신어요, gloves → 껴요, watch → 차요.',
      traps: [
        { i: 0, tl: '신발 → 신어요 (shoes).', en: '신발 → 신어요 (shoes).' },
        { i: 1, tl: '장갑 → 껴요 (gloves).', en: '장갑 → 껴요 (gloves).' },
        { i: 2, tl: '시계 → 차요 (watch).', en: '시계 → 차요 (watch).' }
      ]
    },
    'ex-l3': {
      type: 'choice', kind: 'listening', num: 23, cat: '듣기 · 장소', level: '하',
      audioKey: 'ex_l3',
      scriptKo: '식당에서 먹어요.',
      scriptTl: 'Kumakain ako sa kainan. (I eat at a restaurant.)',
      scriptEn: 'I eat at a restaurant.',
      promptTl: 'Pakinggan: saan kumakain ang nagsasalita?',
      promptEn: 'Listen: where is the speaker eating?',
      options: ['Sa banyo (화장실)', 'Sa opisina (사무실)', 'Sa bodega (창고)', 'Sa kainan (식당)'],
      answer: 3,
      explainTl: '식당에서 먹어요 = kumakain sa kainan. <b>-에서</b> ang lugar ng aksyon.',
      explainEn: '식당에서 먹어요 = eats at a restaurant. -에서 marks the place of the action.',
      traps: [
        { i: 0, tl: '화장실 = banyo/CR — hindi lugar ng pagkain.', en: '화장실 = bathroom; not a place to eat.' },
        { i: 1, tl: '사무실 = opisina — hindi lugar ng pagkain.', en: '사무실 = office; not a place to eat.' },
        { i: 2, tl: '창고 = bodega/warehouse — hindi lugar ng pagkain.', en: '창고 = warehouse; not a place to eat.' }
      ]
    },
    'ex-l4': {
      type: 'choice', kind: 'listening', num: 24, cat: '듣기 · 착용 동사', level: '하',
      audioKey: 'ex_l4',
      scriptKo: '신발을 신어요.',
      scriptTl: 'Nagsusuot ako ng sapatos. (I put on shoes.)',
      scriptEn: 'I put on shoes.',
      promptTl: 'Pakinggan: anong salita ang narinig?',
      promptEn: 'Listen: which word did you hear?',
      options: ['써요', '껴요', '신어요', '차요'],
      answer: 2,
      explainTl: '신발을 신어요 = nagsusuot ng sapatos. 신다 → <b>신어요</b>.',
      explainEn: '신발을 신어요 = puts on shoes. 신다 → 신어요.',
      traps: [
        { i: 0, tl: '써요 = mula sa 쓰다 (sombrero/salamin).', en: '써요 comes from 쓰다 (hat/glasses).' },
        { i: 1, tl: '껴요 = mula sa 끼다 (guwantes/singsing).', en: '껴요 comes from 끼다 (gloves/ring).' },
        { i: 3, tl: '차요 = mula sa 차다 (relos/sinturon).', en: '차요 comes from 차다 (watch/belt).' }
      ]
    },
    'ex-l5': {
      type: 'choice', kind: 'listening', num: 25, cat: '듣기 · 숫자', level: '하',
      audioKey: 'ex_l5',
      scriptKo: '지금은 두 시예요.',
      scriptTl: 'Ika-2:00 na ngayon. (It is 2 o’clock now.)',
      scriptEn: 'It is 2 o’clock now.',
      promptTl: 'Pakinggan: anong oras na ngayon?',
      promptEn: 'Listen: what time is it now?',
      options: ['2:00 (두 시)', '3:00 (세 시)', '12:00 (열두 시)', '1:00 (한 시)'],
      answer: 0,
      explainTl: '두 시 = 2:00. Sa oras gumamit ng native number: 한 시(1:00), 두 시(2:00), 세 시(3:00).',
      explainEn: '두 시 = 2:00. For time, use native numbers: 한 시 (1:00), 두 시 (2:00), 세 시 (3:00).',
      traps: [
        { i: 1, tl: '세 시 = 3:00, hindi narinig.', en: '세 시 = 3:00; not heard.' },
        { i: 2, tl: '열두 시 = 12:00, hindi narinig.', en: '열두 시 = 12:00; not heard.' },
        { i: 3, tl: '한 시 = 1:00, hindi narinig.', en: '한 시 = 1:00; not heard.' }
      ]
    }
  };

  window.EPS_EXAM_DATA = DATA;

  window.EPS_EXAM_META = {
    fullIds: [
      'f-r1', 'f-r2', 'f-r3', 'f-r4', 'f-r5', 'f-r6', 'f-r7', 'f-r8', 'f-r9', 'f-r10',
      'f-r11', 'f-r12', 'f-r13', 'f-r14', 'f-r15', 'f-r16', 'f-r17', 'f-r18', 'f-r19', 'f-r20',
      'f-l21', 'f-l22', 'f-l23', 'f-l24', 'f-l25', 'f-l26', 'f-l27', 'f-l28', 'f-l29', 'f-l30',
      'f-l31', 'f-l32', 'f-l33', 'f-l34', 'f-l35', 'f-l36', 'f-l37', 'f-l38', 'f-l39', 'f-l40'
    ],
    miniIds: ['ex-r1', 'ex-r2', 'ex-r3', 'ex-r4', 'ex-r5', 'ex-l1', 'ex-l2', 'ex-l3', 'ex-l4', 'ex-l5'],
    fullSeconds: 3000,
    miniSeconds: 750,
    passManuf: 60,
    passOther: 45,
    /* Wrong-Answer Clinic Day — class-wide most-missed items from the Full 40 exam */
    clinic: [
      { qid: 'f-l30', label: '사전 취업 교육 몇 시? (듣기 응답)', wrong: 29 },
      { qid: 'f-r14', label: '안전모를 쓰고 (연결어미 -고)', wrong: 26 },
      { qid: 'f-l22', label: '검사 / 감사 / 검색 (소리 구별)', wrong: 24 },
      { qid: 'f-l35', label: '23,500원 (금액·영수증)', wrong: 22 },
      { qid: 'f-r19', label: '야간 근무 안전 안내 (내용 일치)', wrong: 20 },
      { qid: 'f-l40', label: '새 공장·통근버스 (긴 대화)', wrong: 19 },
      { qid: 'f-r10', label: '출퇴근 교통수단 (도넛 그래프)', wrong: 17 },
      { qid: 'f-l32', label: '안전 교육은 어디에서? (듣기 응답)', wrong: 16 },
      { qid: 'f-r16', label: '귀마개를 껴야 (산업안전)', wrong: 15 },
      { qid: 'f-l33', label: '소화기는 불이 났을 때만 (이어지는 말)', wrong: 13 }
    ],
    weakTypes: {
      A: [
        { cat: '듣기 · 응답 고르기', pct: 31 },
        { cat: '읽기 · 연결어미', pct: 24 },
        { cat: '듣기 · 숫자·날짜', pct: 19 },
        { cat: '읽기 · 내용 일치', pct: 15 },
        { cat: '읽기 · 산업안전', pct: 11 }
      ],
      B: [
        { cat: '듣기 · 숫자·날짜', pct: 27 },
        { cat: '읽기 · 연결어미', pct: 25 },
        { cat: '듣기 · 응답 고르기', pct: 22 },
        { cat: '읽기 · 실용자료', pct: 15 },
        { cat: '듣기 · 소리 구별', pct: 11 }
      ],
      ALL: [
        { cat: '듣기 · 응답 고르기', pct: 27 },
        { cat: '읽기 · 연결어미', pct: 24 },
        { cat: '듣기 · 숫자·날짜', pct: 23 },
        { cat: '읽기 · 내용 일치', pct: 14 },
        { cat: '읽기 · 실용자료', pct: 12 }
      ]
    }
  };
})();
