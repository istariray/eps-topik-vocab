/* =====================================================================
   별깨비 EPS-TOPIK — Demo v6
   차세대 EPS-TOPIK 타갈로그어 학습 + UBT 모의고사 + 선생님 반 관리 (시범 웹)
   Independent demo logic. Does NOT load or modify the live vocab app.
   - Student code login + Try Mode, per-code localStorage (live temp save)
   - Bunpo-style vertical roadmap + checkpoints (Week 0 Hangul → Week 1)
   - 3-stage lessons: Alamin → Pagsasanay (block build + 4-choice) → Tapos
   - Real pre-generated Korean MP3 audio (demo-assets/audio)
   - Mobile UBT mock exam: sticky timer + 1/10, 1 question per screen, 200 pts
   - Review basket (auto-saved wrong answers) + masked full ranking
   - Teacher class dashboard (groups, absentees, top wrong, top improver, special lecture)
   ===================================================================== */
(function () {
  'use strict';

  /* ============================================================
     HELPERS
     ============================================================ */
  function $(id) { return document.getElementById(id); }
  function esc(s) {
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
  function todayKey(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  const DAYS_TL = ['Linggo', 'Lunes', 'Martes', 'Miyerkules', 'Huwebes', 'Biyernes', 'Sabado'];
  const MONTHS_TL = ['Enero', 'Pebrero', 'Marso', 'Abril', 'Mayo', 'Hunyo', 'Hulyo', 'Agosto', 'Setyembre', 'Oktubre', 'Nobyembre', 'Disyembre'];
  function dateLabelTl(d) { d = d || new Date(); return DAYS_TL[d.getDay()] + ', ' + MONTHS_TL[d.getMonth()] + ' ' + d.getDate(); }
  function fmtTime(sec) {
    sec = Math.max(0, Math.floor(sec));
    return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
  }
  function badgeForXp(xp) {
    if (xp >= 600) return 'Dalubhasang Bituin';
    if (xp >= 300) return 'Gitnang Bituin';
    return 'Baguhang Bituin';
  }
  function ko(text, romText) {
    return '<b class="ko-inline">' + text + '</b>' + (romText ? ' <span class="rom">' + romText + '</span>' : '');
  }
  function spk(audioKey, label, cls) {
    return '<button type="button" class="spk-btn ' + (cls || '') + '" data-audio="' + audioKey + '">🔊' + (label ? ' ' + label : '') + '</button>';
  }
  function letterCard(ch, name, sound, audioKey, romText) {
    return '<button type="button" class="letter-card" data-audio="' + audioKey + '">' +
      '<b class="lc-char">' + ch + '</b>' +
      '<span class="lc-name">' + name + '</span>' +
      (sound ? '<span class="lc-sound">' + sound + '</span>' : '') +
      (romText ? '<span class="rom">' + romText + '</span>' : '') +
    '</button>';
  }
  function numCard(num, word, romText, audioKey) {
    return '<button type="button" class="num-card" data-audio="' + audioKey + '">' +
      '<span><b>' + num + '</b><span class="num-word">' + word + (romText ? ' <span class="rom">' + romText + '</span>' : '') + '</span></span>' +
      '<span aria-hidden="true">🔊</span></button>';
  }
  function exCard(koText, romText, tl, en, audioKey) {
    return '<div class="ex-card"><div><div class="ex-ko">' + koText + '</div>' +
      (romText ? '<span class="rom">' + romText + '</span>' : '') +
      '<span class="ex-tl">' + tl + '</span><span class="ex-en">' + en + '</span></div>' +
      '<button type="button" class="spk-btn" data-audio="' + audioKey + '">🔊</button></div>';
  }
  function teacherBubble(tl, en) {
    return '<div class="teacher-bubble"><img class="tb-ava" src="demo-assets/img/byeol.svg" alt="Teacher Byeol">' +
      '<div class="tb-body"><div class="tb-name">⭐ Teacher Byeol · Paliwanag</div>' +
      '<p class="tb-tl">' + tl + '</p>' + (en ? '<p class="tb-en">' + en + '</p>' : '') + '</div></div>';
  }
  /* v6.1 — option display (text or picture) + wrong-answer traps (TL/EN) */
  function optDisplay(q, oi) {
    if (oi == null || oi < 0) return '<span class="opt-none">(walang sagot)</span>';
    let s = '';
    if (q.optionImages && q.optionImages[oi]) s += '<img class="er-opt-img" src="' + q.optionImages[oi] + '" alt="">';
    s += '<span>' + (q.options && q.options[oi] != null ? q.options[oi] : '') + '</span>';
    return s;
  }
  function trapsHtml(q) {
    if (!q || !q.traps || !q.traps.length) return '';
    let h = '<div class="er-traps"><div class="er-traps-head">🪤 오답 함정 3 · Mga bitag sa maling sagot</div><ul>';
    q.traps.forEach(function (t) {
      const label = (q.options && q.options[t.i] != null) ? q.options[t.i] : ('Option ' + (t.i + 1));
      h += '<li><b>' + '①②③④'[t.i] + ' ' + label + '</b>' +
        '<span class="trap-tl">' + t.tl + '</span>' +
        '<span class="trap-en">' + t.en + '</span></li>';
    });
    h += '</ul></div>';
    return h;
  }

  /* ============================================================
     STUDENT CODES / LOGIN
     ============================================================ */
  const CODES = {
    'GDI-EMILY': { name: 'Emily A.', batch: 'Batch A', role: 'student', emoji: '👩' },
    'GDI-RM': { name: 'RM', batch: 'Batch B', role: 'student', emoji: '🧑' },
    'GDI-BM': { name: 'BM', batch: 'Teacher', role: 'teacher', emoji: '👨‍🏫' },
    'GDI-0104': { name: 'Maria S.', batch: 'Batch A', role: 'student', emoji: '👩' },
    'GDI-0105': { name: 'Carlo R.', batch: 'Batch B', role: 'student', emoji: '👦' },
    'GDI-0106': { name: 'Mika T.', batch: 'Batch B', role: 'student', emoji: '👩' },
    'GUEST': { name: 'Try Mode', batch: 'Guest', role: 'guest', emoji: '🦊' }
  };
  const ACTIVE_KEY = 'eps6_active_code';
  const STORE_PREFIX = 'eps6_state_';

  /* ============================================================
     AUDIO
     ============================================================ */
  let sharedAudio = null;
  let playingBtn = null;
  function playAudio(key, rate, btn) {
    if (!key) return null;
    try { if (sharedAudio) sharedAudio.pause(); } catch (e) { /* noop */ }
    if (playingBtn) playingBtn.classList.remove('is-playing');
    const a = new Audio('demo-assets/audio/' + key + '.mp3');
    try { a.playbackRate = rate || 1; } catch (e) { /* noop */ }
    sharedAudio = a;
    if (btn) {
      playingBtn = btn;
      btn.classList.add('is-playing');
      a.addEventListener('ended', function () { if (playingBtn === btn) btn.classList.remove('is-playing'); });
    }
    const p = a.play();
    if (p && p.catch) p.catch(function () { /* autoplay/user gesture might block; ignore */ });
    return a;
  }

  /* ============================================================
     CONTENT · WEEK 0 (Hangul Starter)
     ============================================================ */
  const CONSONANTS = [
    ['ㄱ', '기역', 'g / k', 'c_giyeok', 'giyeok'],
    ['ㄴ', '니은', 'n', 'c_nieun', 'nieun'],
    ['ㄷ', '디귿', 'd / t', 'c_digeut', 'digeut'],
    ['ㄹ', '리을', 'r / l', 'c_rieul', 'rieul'],
    ['ㅁ', '미음', 'm', 'c_mieum', 'mieum'],
    ['ㅂ', '비읍', 'b / p', 'c_bieup', 'bieup'],
    ['ㅅ', '시옷', 's', 'c_siot', 'siot'],
    ['ㅇ', '이응', 'silent / ng', 'c_ieung', 'ieung'],
    ['ㅈ', '지읒', 'j', 'c_jieut', 'jieut'],
    ['ㅊ', '치읓', 'ch', 'c_chieut', 'chieut'],
    ['ㅋ', '키읔', 'k', 'c_kieuk', 'kieuk'],
    ['ㅌ', '티읕', 't', 'c_tieut', 'tieut'],
    ['ㅍ', '피읖', 'p', 'c_pieup', 'pieup'],
    ['ㅎ', '히읗', 'h', 'c_hieut', 'hieut']
  ];
  const VOWELS = [
    ['ㅏ', '아', 'a', 'v_a'],
    ['ㅑ', '야', 'ya', 'v_ya'],
    ['ㅓ', '어', 'eo', 'v_eo'],
    ['ㅕ', '여', 'yeo', 'v_yeo'],
    ['ㅗ', '오', 'o', 'v_o'],
    ['ㅛ', '요', 'yo', 'v_yo'],
    ['ㅜ', '우', 'u', 'v_u'],
    ['ㅠ', '유', 'yu', 'v_yu'],
    ['ㅡ', '으', 'eu', 'v_eu'],
    ['ㅣ', '이', 'i', 'v_i']
  ];
  const BATCHIM = [
    { sound: '[k]', letters: 'ㄱ · ㅋ · ㄲ', ex: '부엌 → [부억]', meaning: 'kusina (kitchen)', a1: 'b_bueok' },
    { sound: '[n]', letters: 'ㄴ', ex: '산 → [산]', meaning: 'bundok (mountain)', a1: 'b_san' },
    { sound: '[t]', letters: 'ㄷ · ㅅ · ㅆ · ㅈ · ㅊ · ㅌ · ㅎ', ex: '옷 → [옫] · 꽃 → [꼳]', meaning: 'damit (clothes) · bulaklak (flower)', a1: 'b_ot', a2: 'b_kkot' },
    { sound: '[l]', letters: 'ㄹ', ex: '물 → [물]', meaning: 'tubig (water)', a1: 'b_mul' },
    { sound: '[m]', letters: 'ㅁ', ex: '감 → [감]', meaning: 'persimon (persimmon)', a1: 'b_gam' },
    { sound: '[p]', letters: 'ㅂ · ㅍ', ex: '밥 → [밥]', meaning: 'kanin (rice / meal)', a1: 'b_bap' },
    { sound: '[ng]', letters: 'ㅇ', ex: '강 → [강]', meaning: 'ilog (river)', a1: 'b_gang' }
  ];
  const SINO = [
    ['1', '일', 'il', 'n_il'], ['2', '이', 'i', 'n_i'], ['3', '삼', 'sam', 'n_sam'], ['4', '사', 'sa', 'n_sa'],
    ['5', '오', 'o', 'n_o'], ['6', '육', 'yuk', 'n_yuk'], ['7', '칠', 'chil', 'n_chil'], ['8', '팔', 'pal', 'n_pal'],
    ['9', '구', 'gu', 'n_gu'], ['10', '십', 'sip', 'n_sip'], ['100', '백', 'baek', 'n_baek'], ['1000', '천', 'cheon', 'n_cheon']
  ];
  const NATIVE = [
    ['1', '하나', 'ha-na', 'n_hana'], ['2', '둘', 'dul', 'n_dul'], ['3', '셋', 'set', 'n_set'], ['4', '넷', 'net', 'n_net'],
    ['5', '다섯', 'da-seot', 'n_daseot'], ['6', '여섯', 'yeo-seot', 'n_yeoseot'], ['7', '일곱', 'il-gop', 'n_ilgop'], ['8', '여덟', 'yeo-deol', 'n_yeodeol'],
    ['9', '아홉', 'a-hop', 'n_ahop'], ['10', '열', 'yeol', 'n_yeol']
  ];

  /* ============================================================
     CONTENT · WEEK 1 DAY 2 — 8 WEAR VERBS (custom SVG illustrations)
     ============================================================ */
  const WEAR_VERBS = [
    { ko: '입다', rom: 'ip-da', tl: 'magsuot ng damit (clothes)', en: 'to wear clothes', img: 'wear-ipda.svg', audio: 'd2_ipda', exKo: '옷을 입어요.', exRom: 'o-seul i-beo-yo', exTl: 'Nagsusuot ako ng damit.', exEn: 'I wear clothes.', exAudio: 's_ot_ibeoyo', where: 'Damit (옷) → 입다' },
    { ko: '신다', rom: 'sin-da', tl: 'magsuot ng sapatos / medyas (shoes, socks)', en: 'to put on shoes / socks', img: 'wear-sinda.svg', audio: 'd2_sinda', exKo: '신발을 신어요.', exRom: 'sin-ba-reul si-neo-yo', exTl: 'Nagsusuot ako ng sapatos.', exEn: 'I put on shoes.', exAudio: 's_sinbal_sineoyo', where: 'Paa (신발·양말) → 신다' },
    { ko: '쓰다', rom: 'sseu-da', tl: 'magsuot ng sombrero / salamin (hat, glasses)', en: 'to wear a hat / glasses', img: 'wear-sseuda.svg', audio: 'd2_sseuda', exKo: '모자를 써요.', exRom: 'mo-ja-reul sseo-yo', exTl: 'Nagsusuot ako ng sombrero.', exEn: 'I wear a hat.', exAudio: 's_moja_sseoyo', where: 'Ulo (모자·안경) → 쓰다' },
    { ko: '끼다', rom: 'kki-da', tl: 'magsuot ng guwantes / singsing (gloves, ring)', en: 'to wear gloves / a ring', img: 'wear-kkida.svg', audio: 'd2_kkida', exKo: '장갑을 껴요.', exRom: 'jang-ga-beul kkyeo-yo', exTl: 'Nagsusuot ako ng guwantes.', exEn: 'I wear gloves.', exAudio: 's_janggap_kkyeoyo', where: 'Kamay (장갑·반지) → 끼다' },
    { ko: '차다', rom: 'cha-da', tl: 'magsuot ng relos / kwintas (watch, necklace)', en: 'to wear a watch / necklace', img: 'wear-chada.svg', audio: 'd2_chada', exKo: '시계를 차요.', exRom: 'si-gye-reul cha-yo', exTl: 'Nagsusuot ako ng relos.', exEn: 'I wear a watch.', exAudio: 's_sigye_chayo', where: 'Pulso (시계·팔찌) → 차다' },
    { ko: '매다', rom: 'mae-da', tl: 'magtali ng sinturon / nektie (tie a belt / necktie)', en: 'to tie (belt, necktie)', img: 'wear-maeda.svg', audio: 'd2_maeda', exKo: '넥타이를 매요.', exRom: 'nek-ta-i-reul mae-yo', exTl: 'Nagtatatali ako ng nektie.', exEn: 'I wear a necktie.', exAudio: 's_nektai_maeyo', where: 'Leeg / baywang (넥타이·벨트) → 매다' },
    { ko: '하다', rom: 'ha-da', tl: 'magsuot ng hikaw (earrings)', en: 'to wear earrings', img: 'wear-hada.svg', audio: 'd2_hada', exKo: '귀걸이를 해요.', exRom: 'gwi-geo-ri-reul hae-yo', exTl: 'Nagsusuot ako ng hikaw.', exEn: 'I wear earrings.', exAudio: 's_gwigeori_haeyo', where: 'Tainga (귀걸이) → 하다' },
    { ko: '벗다', rom: 'beot-da', tl: 'magtanggal / mag-alis ng suot (take off)', en: 'to take off', img: 'wear-beotda.svg', audio: 'd2_beotda', exKo: '모자를 벗어요.', exRom: 'mo-ja-reul beo-seo-yo', exTl: 'Tinatanggal ko ang sombrero.', exEn: 'I take off my hat.', exAudio: 's_moja_beodeoyo', where: 'Tanggalin ang suot → 벗다' }
  ];
  function wearCard(w) {
    return '<div class="wear-card">' +
      '<img class="wear-img" src="demo-assets/img/' + w.img + '" alt="' + esc(w.ko) + ' illustration" loading="lazy">' +
      '<div class="wear-info">' +
        '<div class="wear-top"><b class="wear-ko">' + w.ko + '</b><span class="rom">[' + w.rom + ']</span>' + spk(w.audio, '', 'spk-mini') + '</div>' +
        '<p class="wear-tl">' + w.tl + '</p>' +
        '<p class="wear-en">' + w.en + '</p>' +
        '<div class="wear-ex"><span>' + w.exKo + '</span><span class="rom">' + w.exRom + '</span>' + spk(w.exAudio, '', 'spk-mini') + '</div>' +
        '<p class="wear-ex-tl">' + w.exTl + ' <span class="rom">· ' + w.exEn + '</span></p>' +
      '</div></div>';
  }

  /* ============================================================
     QUESTIONS (all quiz ids are stable for the Review basket)
     ============================================================ */
  const QUESTIONS = {
    /* ---- Week 0 ---- */
    'w0c-q1': { type: 'choice', cat: '한글 · 자음', promptTl: "Aling katinig ang tunog na 'm'?", promptEn: "Which consonant has the sound 'm'?",
      options: ['ㅁ', 'ㄴ', 'ㅂ', 'ㄹ'], answer: 0,
      explainTl: "Ang <b>ㅁ</b> (미음, mieum) ay tunog na <b>m</b> — tulad ng sa 'masa'. Ang ㄴ ay n, ㅂ ay b/p, ㄹ ay r/l.",
      explainEn: "ㅁ (mieum) = m. ㄴ = n, ㅂ = b/p, ㄹ = r/l." },
    'w0c-q2': { type: 'choice', cat: '한글 · 자음', promptTl: "Ano ang pangalan ng katinig na <b>ㅅ</b>?", promptEn: "What is the name of the consonant ㅅ?",
      options: ['시옷', '지읒', '비읍', '리을'], answer: 0,
      explainTl: "Ang <b>ㅅ</b> ay tinatawag na <b>시옷</b> (siot) — tunog na s. Ang 지읒 ay ㅈ, 비읍 ay ㅂ, 리을 ay ㄹ.",
      explainEn: "ㅅ is called 시옷 (siot). 지읒 = ㅈ, 비읍 = ㅂ, 리을 = ㄹ." },
    'w0c-q3': { type: 'choice', cat: '한글 · 자음', audioKey: 'c_giyeok', promptTl: "Pakinggan: aling katinig ang narinig?", promptEn: "Listen: which consonant did you hear?",
      options: ['ㄱ', 'ㄴ', 'ㄷ', 'ㅁ'], answer: 0,
      explainTl: "Narinig ang pangalang <b>기역</b> (giyeok) — ito ang katinig na <b>ㄱ</b> (tunog g/k).",
      explainEn: "You heard 기역 (giyeok) — the consonant ㄱ (g/k)." },

    'w0v-q1': { type: 'choice', cat: '한글 · 모음', promptTl: "Alin ang patinig na may tunog 'a'?", promptEn: "Which vowel has the sound 'a'?",
      options: ['ㅏ', 'ㅓ', 'ㅗ', 'ㅜ'], answer: 0,
      explainTl: "Ang <b>ㅏ</b> ay a. Ang ㅓ ay eo, ㅗ ay o, ㅜ ay u.",
      explainEn: "ㅏ = a, ㅓ = eo, ㅗ = o, ㅜ = u." },
    'w0v-q2': { type: 'choice', cat: '한글 · 모음', audioKey: 'v_o', promptTl: "Pakinggan: aling patinig ang narinig?", promptEn: "Listen: which vowel did you hear?",
      options: ['ㅗ', 'ㅜ', 'ㅏ', 'ㅓ'], answer: 0,
      explainTl: "Narinig ang <b>오</b> (o) — ito ang patinig na <b>ㅗ</b>.",
      explainEn: "You heard 오 (o) — the vowel ㅗ." },
    'w0v-q3': { type: 'choice', cat: '한글 · 모음', promptTl: "Anong patinig ang kapareho ng tunog na 'eu'?", promptEn: "Which vowel makes the sound 'eu'?",
      options: ['ㅡ', 'ㅣ', 'ㅔ', 'ㅐ'], answer: 0,
      explainTl: "Ang <b>ㅡ</b> ay 'eu' (tulad ng '으'), ang ㅣ ay 'i'. Ang ㅐ/ㅔ ay 'ae/e'.",
      explainEn: "ㅡ = eu, ㅣ = i, ㅐ/ㅔ = ae/e." },

    'w0b-q1': { type: 'choice', cat: '한글 · 받침', promptTl: "Anong tunog ng batchim sa <b>옷</b>?", promptEn: "What is the batchim sound in 옷?",
      options: ['[t]', '[s]', '[d]', '[n]'], answer: 0,
      explainTl: "Kahit ㅅ ang nakasulat, kapag nasa dulo (batchim) ito ay nagiging tunog <b>[t]</b>: 옷 = [옫].",
      explainEn: "Even though it is written ㅅ, at the end it is pronounced [t]: 옷 = [옫]." },
    'w0b-q2': { type: 'choice', cat: '한글 · 받침', promptTl: "Paano bigkasin ang <b>꽃</b>?", promptEn: "How do you pronounce 꽃?",
      options: ['[꼳]', '[꼬치]', '[꼿]', '[꼬]'], answer: 0,
      explainTl: "Ang <b>꽃</b> ay binibigkas na <b>[꼳]</b> — ang ㅊ sa dulo ay nagiging [t].",
      explainEn: "꽃 is pronounced [꼳] — final ㅊ becomes [t]." },
    'w0b-q3': { type: 'choice', cat: '한글 · 받침', promptTl: "Anong tunog ng batchim sa <b>강</b>?", promptEn: "What is the batchim sound in 강?",
      options: ['[ng]', '[n]', '[k]', '[m]'], answer: 0,
      explainTl: "Ang ㅇ sa dulo ay binibigkas na <b>[ng]</b>: 강 = [강] (ilog).",
      explainEn: "Final ㅇ sounds [ng]: 강 = [gang]." },

    'w0n-q1': { type: 'choice', cat: '한글 · 숫자', promptTl: "Ano ang Sino-Korean ng 3?", promptEn: "What is the Sino-Korean number for 3?",
      options: ['삼', '사', '셋', '이'], answer: 0,
      explainTl: "Sino-Korean: 일(1) 이(2) <b>삼(3)</b> 사(4) 오(5) 육(6) 칠(7) 팔(8) 구(9) 십(10). Ginagamit sa petsa, pera, minuto.",
      explainEn: "Sino-Korean: 일 이 삼 사 오 육 칠 팔 구 십. Used for dates, money, minutes." },
    'w0n-q2': { type: 'choice', cat: '한글 · 숫자', audioKey: 'n_daseot', promptTl: "Pakinggan: aling numero ang narinig?", promptEn: "Listen: which number did you hear?",
      options: ['5 (다섯)', '4 (넷)', '6 (여섯)', '7 (일곱)'], answer: 0,
      explainTl: "Narinig ang <b>다섯</b> (daseot) = 5. Native Korean: 하나(1) 둘(2) 셋(3) 넷(4) 다섯(5) 여섯(6)...",
      explainEn: "You heard 다섯 (daseot) = 5." },
    'w0n-q3': { type: 'choice', cat: '한글 · 숫자', promptTl: "Paano sabihin ang <b>2:00</b> sa Korean?", promptEn: "How do you say 2:00 in Korean?",
      options: ['두 시', '이 시', '둘 시', '두 시간'], answer: 0,
      explainTl: "Sa oras, gumamit ng native number + 시: 한 시(1:00), <b>두 시(2:00)</b>, 세 시(3:00). Ang '두 시간' ay 'dalawang oras'.",
      explainEn: "For time, use native numbers + 시: 한 시, 두 시, 세 시. 두 시간 = two hours." },

    /* ---- Week 1 Day 1 ---- */
    'd1-q1': { type: 'block', cat: '문법 · -아요/-어요', promptTl: "Buuin: <b>“Kumakain ako.”</b>", promptEn: "Build the sentence: “I eat.”",
      blocks: ['먹', '어요', '아요'], answerBlocks: ['먹', '어요'],
      explainTl: "Ang ugat ng 먹다 ay <b>먹</b> (huling patinig ㅓ) → idagdag ang <b>-어요</b> → <b>먹어요</b>. Ang '먹아요' ay mali dahil hindi ㅏ o ㅗ ang patinig.",
      explainEn: "먹다 → stem 먹 (vowel ㅓ) + -어요 = 먹어요." },
    'd1-q2': { type: 'block', cat: '문법 · -아요/-어요', promptTl: "Buuin: <b>“Nagtatrabaho ako.”</b>", promptEn: "Build the sentence: “I work.”",
      blocks: ['일', '해요', '하요'], answerBlocks: ['일', '해요'],
      explainTl: "Kapag nagtatapos sa <b>하다</b>, palitan lang ng <b>해요</b>: 일하다 → <b>일해요</b>. Huwag sabihing '일하아요' o '일하요'.",
      explainEn: "하다 verbs become 해요: 일하다 → 일해요." },
    'd1-q3': { type: 'block', cat: '문법 · -아요/-어요', promptTl: "Buuin: <b>“Pupunta ako.”</b>", promptEn: "Build the sentence: “I go.”",
      blocks: ['가', '요', '어요'], answerBlocks: ['가', '요'],
      explainTl: "가다 → ugat 가 (ㅏ) + -아요 → 가아요 → pinagsama ang ㅏ+ㅏ → <b>가요</b>.",
      explainEn: "가 + 아요 → 가요 (vowels merge)." },
    'd1-q4': { type: 'choice', cat: '문법 · -아요/-어요', promptTl: "<b>먹다</b> + <b>-어요</b> = ?", promptEn: "먹다 + -어요 = ?",
      options: ['먹어요', '먹아요', '먹해요', '먹요'], answer: 0,
      explainTl: "Ugat <b>먹</b> + <b>-어요</b> = <b>먹어요</b>. Huling patinig ㅓ kaya -어요.",
      explainEn: "먹 + 어요 = 먹어요." },
    'd1-q5': { type: 'choice', cat: '문법 · -아요/-어요', promptTl: "Alin ang tamang anyo ng <b>오다</b> (dumating)?", promptEn: "What is the correct form of 오다 (to come)?",
      options: ['와요', '오아요', '오어요', '워요'], answer: 0,
      explainTl: "오 (ㅗ) + -아요 → 오아요 → ㅗ + ㅏ = ㅘ → <b>와요</b>.",
      explainEn: "오 + 아요 → 와요." },
    'd1-q6': { type: 'choice', cat: '문법 · -아요/-어요', promptTl: "Ano ang ibig sabihin ng <b>일해요</b>?", promptEn: "What does 일해요 mean?",
      options: ['Nagtatrabaho ako', 'Kumakain ako', 'Pupunta ako', 'Umiinom ako'], answer: 0,
      explainTl: "일하다 (magtrabaho) → <b>일해요</b> (nagtatrabaho ako).",
      explainEn: "일해요 = I work." },
    'd1-q7': { type: 'choice', cat: '문법 · -아요/-어요', audioKey: 'd1_masyeoyo', promptTl: "Pakinggan: ano ang narinig?", promptEn: "Listen: what did you hear?",
      options: ['마셔요', '마시어요', '먹어요', '가요'], answer: 0,
      explainTl: "마시다 → ugat 마시 (ㅣ) + -어요 → 마시어요 → ㅣ+ㅓ = ㅕ → <b>마셔요</b> (umiinom ako).",
      explainEn: "마시다 → 마셔요." },

    /* ---- Week 1 Day 2 ---- */
    'd2-q1': { type: 'choice', cat: '어휘 · 착용 동사', image: 'demo-assets/img/wear-sinda.svg', promptTl: "Ano ang tamang pandiwa para sa larawan?", promptEn: "Which verb matches the picture?",
      options: ['신다 (신어요)', '쓰다 (써요)', '끼다 (껴요)', '차다 (차요)'], answer: 0,
      explainTl: "Ang sapatos (<b>신발</b>) ay isinusuot gamit ang <b>신다</b> → 신발을 신어요.",
      explainEn: "Shoes (신발) use 신다 → 신발을 신어요." },
    'd2-q2': { type: 'choice', cat: '어휘 · 착용 동사', promptTl: "Paano sasabihin ang “Nagsusuot ako ng guwantes”?", promptEn: "How do you say “I wear gloves”?",
      options: ['장갑을 껴요', '장갑을 신어요', '장갑을 써요', '장갑을 차요'], answer: 0,
      explainTl: "<b>장갑</b> (guwantes) → <b>끼다</b> → 끼+어요 → 껴요. Ang 신다 ay sa sapatos, 쓰다 sa sombrero/salamin, 차다 sa relos.",
      explainEn: "장갑 → 끼다 → 껴요." },
    'd2-q3': { type: 'block', cat: '어휘 · 착용 동사', promptTl: "Buuin: <b>“Nagsusuot ako ng sombrero.”</b>", promptEn: "Build the sentence: “I wear a hat.”",
      blocks: ['모자', '를', '써요', '신어요'], answerBlocks: ['모자', '를', '써요'],
      explainTl: "<b>모자</b> (sombrero) → 쓰다 → 쓰+어요 → <b>써요</b> (nawawala ang ㅡ). Ang <b>을/를</b> ay pananda ng bagay na sinusuot.",
      explainEn: "모자 → 쓰다 → 써요. 을/를 marks the item worn." },
    'd2-q4': { type: 'block', cat: '어휘 · 착용 동사', promptTl: "Buuin: <b>“Nagsusuot ako ng sapatos.”</b>", promptEn: "Build the sentence: “I wear shoes.”",
      blocks: ['신발', '을', '신어요', '써요'], answerBlocks: ['신발', '을', '신어요'],
      explainTl: "<b>신발</b> (sapatos) → 신다 → 신 + 어요 = <b>신어요</b>.",
      explainEn: "신발 → 신다 → 신어요." },
    'd2-q5': { type: 'block', cat: '어휘 · 착용 동사', promptTl: "Buuin: <b>“Nagsusuot ako ng relos.”</b>", promptEn: "Build the sentence: “I wear a watch.”",
      blocks: ['시계', '를', '차요', '매요'], answerBlocks: ['시계', '를', '차요'],
      explainTl: "<b>시계</b> (relos) → 차다 → 차 + 아요 = <b>차요</b>.",
      explainEn: "시계 → 차다 → 차요." },
    'd2-q6': { type: 'choice', cat: '어휘 · 착용 동사', promptTl: "Ano ang ibig sabihin ng <b>벗다</b>?", promptEn: "What does 벗다 mean?",
      options: ['Tanggalin ang suot (to take off)', 'Magsuot (to wear)', 'Maglaba (to wash)', 'Bumili (to buy)'], answer: 0,
      explainTl: "<b>벗다</b> = tanggalin ang suot, hal. 모자를 벗어요 (tinatanggal ko ang sombrero). Kabaligtaran ito ng 입다/쓰다.",
      explainEn: "벗다 = to take off (opposite of wearing)." },
    'd2-q7': { type: 'choice', cat: '어휘 · 착용 동사', audioKey: 's_nektai_maeyo', promptTl: "Pakinggan: ano ang narinig?", promptEn: "Listen: what did you hear?",
      options: ['넥타이를 매요', '넥타이를 해요', '모자를 써요', '신발을 신어요'], answer: 0,
      explainTl: "<b>넥타이</b> (nektie) → <b>매다</b> (magtali) → 매 + 아요 = <b>매요</b>.",
      explainEn: "넥타이를 매요 = I wear a necktie." },
    'd2-q8': { type: 'choice', cat: '어휘 · 착용 동사', promptTl: "Ano ang tamang pandiwa: <b>귀걸이를 ___</b>?", promptEn: "Which verb fits: 귀걸이를 ___?",
      options: ['해요', '써요', '신어요', '차요'], answer: 0,
      explainTl: "<b>귀걸이</b> (hikaw) ay isinusuot gamit ang <b>하다</b> → 귀걸이를 해요.",
      explainEn: "귀걸이 (earrings) → 하다 → 귀걸이를 해요." },

    /* ---- Week 1 Day 3 ---- */
    'd3-q1': { type: 'block', cat: '문법 · -에/-에서', promptTl: "Buuin: <b>“Pupunta ako sa pabrika.”</b>", promptEn: "Build the sentence: “I go to the factory.”",
      blocks: ['공장', '에', '가요', '에서'], answerBlocks: ['공장', '에', '가요'],
      explainTl: "Ang <b>-에</b> ay pananda ng direksyon / pinupuntahan (sa): <b>공장에 가요</b>.",
      explainEn: "-에 marks the destination: 공장에 가요." },
    'd3-q2': { type: 'block', cat: '문법 · -에/-에서', promptTl: "Buuin: <b>“Nagtatrabaho ako sa pabrika.”</b>", promptEn: "Build the sentence: “I work at the factory.”",
      blocks: ['공장', '에서', '일해요', '에'], answerBlocks: ['공장', '에서', '일해요'],
      explainTl: "Ang <b>-에서</b> ay lugar kung saan ginagawa ang aksyon: <b>공장에서 일해요</b>.",
      explainEn: "-에서 marks where an action happens: 공장에서 일해요." },
    'd3-q3': { type: 'block', cat: '문법 · -에/-에서', promptTl: "Buuin: <b>“Nasa bahay ako.”</b>", promptEn: "Build the sentence: “I am at home.”",
      blocks: ['집', '에', '있어요', '에서'], answerBlocks: ['집', '에', '있어요'],
      explainTl: "Sa <b>있어요/없어요</b> (nandiyan / wala) gamitin ang <b>-에</b>: <b>집에 있어요</b>.",
      explainEn: "With 있어요/없어요 use -에: 집에 있어요." },
    'd3-q4': { type: 'choice', cat: '문법 · -에/-에서', promptTl: "<b>식당___ 먹어요.</b> (Kumakain ako sa kainan.)", promptEn: "식당___ 먹어요. (I eat at a restaurant.)",
      options: ['에서', '에', '을', '를'], answer: 0,
      explainTl: "Kumakain sa isang lugar → aksyon → <b>-에서</b>. Ang -에 ay para sa direksyon (식당에 가요).",
      explainEn: "Action happens at a place → -에서." },
    'd3-q5': { type: 'choice', cat: '문법 · -에/-에서', promptTl: "<b>학교___ 가요.</b> (Pupunta ako sa paaralan.)", promptEn: "학교___ 가요. (I go to school.)",
      options: ['에', '에서', '을', '만'], answer: 0,
      explainTl: "Pupunta (가요) → direksyon → <b>-에</b>: 학교에 가요.",
      explainEn: "Destination → -에: 학교에 가요." },
    'd3-q6': { type: 'choice', cat: '문법 · -에/-에서', promptTl: "Alin ang tamang pangungusap para sa “Nasa bahay ako”?", promptEn: "Which sentence means “I am at home”?",
      options: ['집에 있어요.', '집에서 있어요.', '집을 있어요.', '집이 있어요.'], answer: 0,
      explainTl: "Ang 있어요 (nandito/nandiyan) ay gumagamit ng <b>-에</b>: <b>집에 있어요</b>. Ang '집에서 있어요' ay mali.",
      explainEn: "집에 있어요 = I am at home." },
    'd3-q7': { type: 'choice', cat: '문법 · -에/-에서', audioKey: 's_sikdang_eseo_meogeoyo', promptTl: "Pakinggan: ano ang narinig?", promptEn: "Listen: what did you hear?",
      options: ['식당에서 먹어요', '식당에 먹어요', '식당을 먹어요', '식당에서 가요'], answer: 0,
      explainTl: "<b>식당</b> (kainan) + <b>에서</b> (lugar ng aksyon) + <b>먹어요</b> (kumakain) = <b>식당에서 먹어요</b>.",
      explainEn: "식당에서 먹어요 = I eat at a restaurant." },

    /* ---- Week 1 Checkpoint ---- */
    'cp-q1': { type: 'choice', cat: '문법 · -아요/-어요', promptTl: "<b>가다</b> + <b>-아요</b> = ?", promptEn: "가다 + -아요 = ?",
      options: ['가요', '가아요', '가어요', '가해요'], answer: 0,
      explainTl: "ㅏ + ㅏ = ㅏ → <b>가요</b>. Pinagsasama ang magkatulad na patinig.",
      explainEn: "가 + 아요 → 가요." },
    'cp-q2': { type: 'block', cat: '문법 · -아요/-어요', promptTl: "Buuin: <b>“Kumakain ako.”</b>", promptEn: "Build: “I eat.”",
      blocks: ['먹', '어요', '아요'], answerBlocks: ['먹', '어요'],
      explainTl: "먹 (ㅓ) + -어요 = <b>먹어요</b>.",
      explainEn: "먹 + 어요 = 먹어요." },
    'cp-q3': { type: 'choice', cat: '어휘 · 착용 동사', audioKey: 's_moja_sseoyo', promptTl: "Pakinggan: ano ang narinig?", promptEn: "Listen: what did you hear?",
      options: ['모자를 써요', '모자를 신어요', '모자를 껴요', '모자를 벗어요'], answer: 0,
      explainTl: "<b>모자를 써요</b> = nagsusuot ng sombrero. 쓰다 → 써요.",
      explainEn: "모자를 써요 = I wear a hat." },
    'cp-q4': { type: 'choice', cat: '어휘 · 착용 동사', promptTl: "<b>신발을 ___</b>. (Nagsusuot ng sapatos.)", promptEn: "신발을 ___. (Wearing shoes.)",
      options: ['신어요', '써요', '껴요', '차요'], answer: 0,
      explainTl: "신발 → <b>신다</b> → 신어요.",
      explainEn: "신발 → 신다 → 신어요." },
    'cp-q5': { type: 'choice', cat: '어휘 · 착용 동사', promptTl: "<b>장갑을 ___</b>. (Nagsusuot ng guwantes.)", promptEn: "장갑을 ___. (Wearing gloves.)",
      options: ['껴요', '신어요', '써요', '매요'], answer: 0,
      explainTl: "장갑 → <b>끼다</b> → 껴요.",
      explainEn: "장갑 → 끼다 → 껴요." },
    'cp-q6': { type: 'choice', cat: '어휘 · 착용 동사', promptTl: "<b>시계를 ___</b>. (Nagsusuot ng relos.)", promptEn: "시계를 ___. (Wearing a watch.)",
      options: ['차요', '써요', '신어요', '해요'], answer: 0,
      explainTl: "시계 → <b>차다</b> → 차요.",
      explainEn: "시계 → 차다 → 차요." },
    'cp-q7': { type: 'block', cat: '문법 · -에/-에서', promptTl: "Buuin: <b>“Pupunta ako sa pabrika.”</b>", promptEn: "Build: “I go to the factory.”",
      blocks: ['공장', '에', '가요', '에서'], answerBlocks: ['공장', '에', '가요'],
      explainTl: "Direksyon → <b>-에</b>: 공장에 가요.",
      explainEn: "Destination → -에." },
    'cp-q8': { type: 'block', cat: '문법 · -에/-에서', promptTl: "Buuin: <b>“Nagtatrabaho ako sa pabrika.”</b>", promptEn: "Build: “I work at the factory.”",
      blocks: ['공장', '에서', '일해요', '에'], answerBlocks: ['공장', '에서', '일해요'],
      explainTl: "Aksyon sa lugar → <b>-에서</b>: 공장에서 일해요.",
      explainEn: "Action place → -에서." },
    'cp-q9': { type: 'choice', cat: '문법 · -에/-에서', promptTl: "<b>집___ 있어요.</b> (Nasa bahay ako.)", promptEn: "집___ 있어요. (I am at home.)",
      options: ['에', '에서', '을', '를'], answer: 0,
      explainTl: "있어요 → <b>-에</b>: 집에 있어요.",
      explainEn: "있어요 takes -에." },
    'cp-q10': { type: 'choice', cat: '듣기 · 장소', audioKey: 's_sikdang_eseo_meogeoyo', promptTl: "Pakinggan: saan kumakain ang nagsasalita?", promptEn: "Listen: where is the speaker eating?",
      options: ['Sa kainan (식당)', 'Sa paaralan (학교)', 'Sa pabrika (공장)', 'Sa bahay (집)'], answer: 0,
      explainTl: "<b>식당에서 먹어요</b> = kumakain ako sa kainan.",
      explainEn: "식당에서 먹어요 = eating at a restaurant." },

    /* ---- UBT Mock Exam · Listening (5) ---- */
    'ex-l1': { type: 'choice', kind: 'listening', cat: '듣기 · 장소', audioKey: 'ex_l1', scriptKo: '공장에 가요.', scriptTl: 'Pupunta ako sa pabrika. (I go to the factory.)',
      promptTl: "Saan pupunta ang nagsasalita?", promptEn: "Where is the speaker going?",
      options: ['Sa pabrika (공장)', 'Sa ospital (병원)', 'Sa palengke (시장)', 'Sa paaralan (학교)'], answer: 0,
      explainTl: "Narinig: <b>“공장에 가요.”</b> → 공장 (pabrika) + 에 (sa) + 가요 (pupunta ako).",
      explainEn: "공장에 가요 = I go to the factory." },
    'ex-l2': { type: 'choice', kind: 'listening', cat: '듣기 · 착용 동사', audioKey: 'ex_l2', scriptKo: '저는 모자를 써요.', scriptTl: 'Nagsusuot ako ng sombrero. (I wear a hat.)',
      promptTl: "Ano ang isinusuot ng nagsasalita?", promptEn: "What is the speaker wearing?",
      options: ['Sombrero (모자)', 'Sapatos (신발)', 'Guwantes (장갑)', 'Relos (시계)'], answer: 0,
      explainTl: "<b>모자를 써요</b> = nagsusuot ng sombrero. 신발→신어요, 장갑→껴요, 시계→차요.",
      explainEn: "모자를 써요 = wears a hat." },
    'ex-l3': { type: 'choice', kind: 'listening', cat: '듣기 · 장소', audioKey: 'ex_l3', scriptKo: '식당에서 먹어요.', scriptTl: 'Kumakain ako sa kainan. (I eat at a restaurant.)',
      promptTl: "Saan kumakain ang nagsasalita?", promptEn: "Where is the speaker eating?",
      options: ['Sa kainan (식당)', 'Sa banyo (화장실)', 'Sa opisina (사무실)', 'Sa bodega (창고)'], answer: 0,
      explainTl: "식당에서 먹어요 = kumakain sa kainan. <b>-에서</b> ang lugar ng aksyon.",
      explainEn: "식당에서 먹어요 = eats at a restaurant." },
    'ex-l4': { type: 'choice', kind: 'listening', cat: '듣기 · 착용 동사', audioKey: 'ex_l4', scriptKo: '신발을 신어요.', scriptTl: 'Nagsusuot ako ng sapatos. (I put on shoes.)',
      promptTl: "Anong salita ang narinig?", promptEn: "Which word did you hear?",
      options: ['신어요', '써요', '껴요', '차요'], answer: 0,
      explainTl: "신발을 신어요 = nagsusuot ng sapatos. 신다 → 신어요.",
      explainEn: "신발을 신어요 = puts on shoes." },
    'ex-l5': { type: 'choice', kind: 'listening', cat: '듣기 · 숫자', audioKey: 'ex_l5', scriptKo: '지금은 두 시예요.', scriptTl: 'Ika-2:00 na ngayon. (It is 2 o’clock now.)',
      promptTl: "Anong oras na ngayon?", promptEn: "What time is it now?",
      options: ['2:00 (두 시)', '3:00 (세 시)', '12:00 (열두 시)', '1:00 (한 시)'], answer: 0,
      explainTl: "두 시 = 2:00. Sa oras gumamit ng native number: 한 시(1:00), 두 시(2:00), 세 시(3:00).",
      explainEn: "두 시 = 2 o’clock." },

    /* ---- UBT Mock Exam · Reading (5) ---- */
    'ex-r1': { type: 'choice', kind: 'reading', cat: '문법 · -에/-에서',
      promptTl: "Alin ang tamang pangungusap para sa “Pupunta ako sa pabrika”?", promptEn: "Which sentence means “I go to the factory”?",
      options: ['공장에 가요.', '공장에서 가요.', '공장을 가요.', '공장에 있어요.'], answer: 0,
      explainTl: "Direksyon (pupunta) → <b>-에</b>: 공장에 가요. Ang -에서 ay para sa aksyon (공장에서 일해요).",
      explainEn: "공장에 가요 = I go to the factory." },
    'ex-r2': { type: 'choice', kind: 'reading', cat: '문법 · -아요/-어요',
      promptTl: "Piliin ang tamang anyo: <b>먹다</b> + <b>-어요</b> = ?", promptEn: "Choose the correct form: 먹다 + -어요 = ?",
      options: ['먹어요', '먹아요', '먹해요', '먹요'], answer: 0,
      explainTl: "Ugat <b>먹</b> (ㅓ) + -어요 → <b>먹어요</b>.",
      explainEn: "먹다 → 먹어요." },
    'ex-r3': { type: 'choice', kind: 'reading', cat: '어휘 · 착용 동사',
      promptTl: "Ano ang kahulugan ng <b>장갑을 껴요</b>?", promptEn: "What does 장갑을 껴요 mean?",
      options: ['Nagsusuot ako ng guwantes.', 'Nagsusuot ako ng sombrero.', 'Nagsusuot ako ng sapatos.', 'Nagsusuot ako ng relos.'], answer: 0,
      explainTl: "<b>장갑</b> (guwantes) + <b>끼다</b> → 껴요.",
      explainEn: "장갑을 껴요 = I wear gloves." },
    'ex-r4': { type: 'choice', kind: 'reading', cat: '문법 · -에/-에서',
      promptTl: "<b>“저는 공장에서 일해요.”</b> — Saan nagtatrabaho ang nagsasalita?", promptEn: "Where does the speaker work?",
      options: ['Sa pabrika (공장)', 'Sa bahay (집)', 'Sa kainan (식당)', 'Sa ospital (병원)'], answer: 0,
      explainTl: "공장에서 일해요 = nagtatrabaho sa pabrika. Ang <b>-에서</b> ay lugar ng aksyon.",
      explainEn: "공장에서 일해요 = works at a factory." },
    'ex-r5': { type: 'choice', kind: 'reading', cat: '문법 · -에/-에서',
      promptTl: "Piliin ang tamang sagot: <b>“Nasa bahay ako.”</b>", promptEn: "Choose the correct sentence: “I am at home.”",
      options: ['집에 있어요.', '집에서 있어요.', '집을 있어요.', '집에 일해요.'], answer: 0,
      explainTl: "있어요 (nandito) → <b>-에</b>: 집에 있어요.",
      explainEn: "집에 있어요 = I am at home." }
  };
  /* v6.1: merge the Full 40-exam question bank + upgraded Mini 10 (same ids override) */
  if (window.EPS_EXAM_DATA) Object.assign(QUESTIONS, window.EPS_EXAM_DATA);

  /* ============================================================
     LESSON DEFINITIONS (slides + quiz)
     ============================================================ */
  function consonantGrid() {
    return '<div class="letter-grid">' + CONSONANTS.map(function (c) { return letterCard(c[0], c[1], c[2], c[3], c[4]); }).join('') + '</div>';
  }
  function vowelGrid() {
    return '<div class="letter-grid is-5">' + VOWELS.map(function (v) { return letterCard(v[0], v[1], '', v[3], v[2]); }).join('') + '</div>';
  }
  function batchimList() {
    return '<div class="batchim-list">' + BATCHIM.map(function (b) {
      return '<div class="batchim-row"><span class="batchim-sound">' + b.sound + '</span>' +
        '<div class="batchim-mid"><b>' + b.letters + '</b><small>' + b.ex + ' · ' + b.meaning + '</small></div>' +
        spk(b.a1, '', 'spk-mini') + (b.a2 ? spk(b.a2, '', 'spk-mini') : '') + '</div>';
    }).join('') + '</div>';
  }
  function numGrid(list) {
    return '<div class="num-grid">' + list.map(function (n) { return numCard(n[0], n[1], n[2], n[3]); }).join('') + '</div>';
  }

  const SLIDES = {};

  /* ---- Week 0 ---- */
  SLIDES['w0-consonants'] = [
    '<div class="slide"><h2 class="slide-title">🔤 14 na Katinig (자음)</h2>' +
      '<div class="lang-box tl"><span class="lang-tag">TL · TAGALOG</span><p>May <b>14 na pangunahing katinig</b> ang Hangul. Pindutin ang bawat card para marinig ang pangalan nito. Ang <b>romanisasyon</b> ay mabubuksan o mapapatay gamit ang 👁️ sa itaas.</p></div>' +
      '<div class="lang-box en"><span class="lang-tag">EN · ENGLISH</span><p>Hangul has 14 basic consonants. Tap each card to hear its name; toggle romanization with 👁️ on top.</p></div>' +
      consonantGrid() +
      '<div class="tip-box">💡 Ang <b>ㅇ</b> ay tahimik kapag nasa unahan ng pantig (아 = a), pero <b>[ng]</b> kapag nasa dulo (강 = gang).</div>' +
    '</div>',
    '<div class="slide"><h2 class="slide-title">🔊 Malakas (aspirated) na katinig</h2>' +
      '<div class="lang-box tl"><span class="lang-tag">TL · TAGALOG</span><p>Ang <b>ㅋ, ㅌ, ㅍ, ㅊ</b> ay may <b>malakas na hininga</b> (aspirated). Pindutin para marinig.</p></div>' +
      '<div class="letter-grid">' +
        letterCard('ㅋ', '키읔', 'k', 'c_kieuk', 'kieuk') +
        letterCard('ㅌ', '티읕', 't', 'c_tieut', 'tieut') +
        letterCard('ㅍ', '피읖', 'p', 'c_pieup', 'pieup') +
        letterCard('ㅊ', '치읓', 'ch', 'c_chieut', 'chieut') +
      '</div>' +
      '<div class="lang-box en"><span class="lang-tag">EN · ENGLISH</span><p>ㅋ, ㅌ, ㅍ, ㅊ are aspirated (strong puff of air).</p></div>' +
      '<div class="tip-box">💡 <b>Matigas (double):</b> ㄲ (kk), ㄸ (tt), ㅃ (pp), ㅉ (jj), ㅆ (ss) — walang hininga, matigas ang bigkas.</div>' +
    '</div>'
  ];

  SLIDES['w0-vowels'] = [
    '<div class="slide"><h2 class="slide-title">🗣️ 10 Pangunahing Patinig (모음)</h2>' +
      '<div class="lang-box tl"><span class="lang-tag">TL · TAGALOG</span><p>May <b>10 pangunahing patinig</b> ang Hangul. Pindutin ang card para marinig ang tunog. Tandaan: ang <b>ㅇ</b> + patinig ay nagiging pantig — 아 (a), 어 (eo), 오 (o)...</p></div>' +
      '<div class="lang-box en"><span class="lang-tag">EN · ENGLISH</span><p>10 basic vowels. Tap each card to hear it. ㅇ + vowel makes a syllable: 아 = a.</p></div>' +
      vowelGrid() +
    '</div>',
    '<div class="slide"><h2 class="slide-title">➕ Paano gumawa ng y na tunog</h2>' +
      '<div class="lang-box tl"><span class="lang-tag">TL · TAGALOG</span><p>Idagdag ang isang maliit na gitling (dalawang maikling linya) sa patinig para magkaroon ng <b>y</b> na tunog:</p>' +
        '<div class="compare-table">' +
          '<div class="ct-row is-ok"><span class="ct-x">→</span><b>ㅏ → ㅑ</b><span>a → ya</span></div>' +
          '<div class="ct-row is-ok"><span class="ct-x">→</span><b>ㅓ → ㅕ</b><span>eo → yeo</span></div>' +
          '<div class="ct-row is-ok"><span class="ct-x">→</span><b>ㅗ → ㅛ</b><span>o → yo</span></div>' +
          '<div class="ct-row is-ok"><span class="ct-x">→</span><b>ㅜ → ㅠ</b><span>u → yu</span></div>' +
        '</div></div>' +
      '<div class="lang-box en"><span class="lang-tag">EN · ENGLISH</span><p>Add one short stroke to get the y-sound: ㅏ→ㅑ (ya), ㅓ→ㅕ (yeo), ㅗ→ㅛ (yo), ㅜ→ㅠ (yu).</p></div>' +
      '<div class="tip-box">💡 Pindutin ang mga card sa itaas para ihambing: <b>아</b> vs <b>야</b>, <b>오</b> vs <b>요</b>.</div>' +
    '</div>'
  ];

  SLIDES['w0-batchim'] = [
    '<div class="slide"><h2 class="slide-title">🧱 Batchim — Huling Katinig (받침)</h2>' +
      '<div class="lang-box tl"><span class="lang-tag">TL · TAGALOG</span><p>Ang <b>batchim</b> ay ang katinig sa <b>dulo ng pantig</b>. Halimbawa: <b>밥</b> (bap) — ang ㅂ ay batchim. Kahit maraming katinig ang pwedeng maging batchim, <b>7 tunog lang</b> ang bigkasin:</p></div>' +
      batchimList() +
      '<div class="lang-box en"><span class="lang-tag">EN · ENGLISH</span><p>Batchim is the final consonant of a syllable. Only 7 sounds are pronounced at the end: [k], [n], [t], [l], [m], [p], [ng].</p></div>' +
      '<div class="tip-box">💡 Halimbawa: <b>옷</b> → [옫], <b>꽃</b> → [꼳], <b>부엌</b> → [부억]. Pindutin ang 🔊 para marinig.</div>' +
    '</div>'
  ];

  SLIDES['w0-numbers'] = [
    '<div class="slide"><h2 class="slide-title">🔢 Sino-Korean Numbers (1–10, 100, 1000)</h2>' +
      '<div class="lang-box tl"><span class="lang-tag">TL · TAGALOG</span><p>Ginagamit ang <b>Sino-Korean</b> na numero sa <b>petsa, pera, minuto, numero ng telepono</b> at pagsusulit. Pindutin ang card para marinig.</p></div>' +
      numGrid(SINO) +
      '<div class="lang-box en"><span class="lang-tag">EN · ENGLISH</span><p>Sino-Korean numbers are used for dates, money, minutes and phone numbers.</p></div>' +
    '</div>',
    '<div class="slide"><h2 class="slide-title">✋ Native Korean Numbers (1–10)</h2>' +
      '<div class="lang-box tl"><span class="lang-tag">TL · TAGALOG</span><p>Ginagamit ang <b>Native Korean</b> na numero sa <b>pagbibilang ng bagay</b> at <b>oras</b>: 한 시 (1:00), 두 시 (2:00), 세 시 (3:00).</p></div>' +
      numGrid(NATIVE) +
      '<div class="example-cards">' + exCard('두 시', 'du-si', 'Ika-2:00 · 2 o’clock', 'native number + 시', 'n_dusi') + '</div>' +
      '<div class="lang-box en"><span class="lang-tag">EN · ENGLISH</span><p>Native numbers are used for counting things and for the hour: 두 시 = 2 o’clock.</p></div>' +
      '<div class="tip-box">💡 Tandaan: <b>1:00 = 한 시</b> (hindi 하나 시), <b>2:00 = 두 시</b> (hindi 둘 시).</div>' +
    '</div>'
  ];

  /* ---- Week 1 Day 1 ---- */
  SLIDES['w1-d1'] = [
    '<div class="slide"><h2 class="slide-title">☀️ -아요 / -어요 — magalang na kasalukuyan</h2>' +
      '<div class="lang-box tl"><span class="lang-tag">TL · TAGALOG</span>' +
        '<p>Ginagamit ang <b>-아요 / -어요</b> para magsalita nang magalang tungkol sa <b>kasalukuyang aksyon o kalagayan</b>: “pupunta ako”, “kumakain ako”, “nagtatrabaho ako”.</p>' +
        '<p><b>3 hakbang lang:</b></p>' +
        '<ol class="steps-ol">' +
          '<li>Alisin ang <b>다</b> sa dulo ng pandiwa para makuha ang ugat (stem): <span class="ko-inline">가다 → 가</span>, <span class="ko-inline">먹다 → 먹</span>, <span class="ko-inline">일하다 → 일하</span>.</li>' +
          '<li>Tingnan ang <b>huling patinig</b> ng ugat: <b>ㅏ</b> o <b>ㅗ</b> → <b>-아요</b>; ibang patinig → <b>-어요</b>; nagtatapos sa <b>하</b> → <b>해요</b>.</li>' +
          '<li>Pagsamahin at bigkasin: <span class="ko-inline">가 + 아요 → 가요</span>.</li>' +
        '</ol>' +
      '</div>' +
      '<div class="lang-box en"><span class="lang-tag">EN · ENGLISH</span><p>Use -아요 / -어요 for the polite present tense. Drop 다, check the last vowel (ㅏ/ㅗ → -아요, others → -어요), and 하다 → 해요.</p></div>' +
      '<div class="grammar-rule"><span class="rule-pill rule-a">ㅏ · ㅗ → -아요</span><span class="rule-pill rule-e">Ibang patinig → -어요</span><span class="rule-pill rule-ha">하다 → 해요</span></div>' +
      '<div class="example-cards">' +
        exCard('가다 → 가요', 'ga-da → ga-yo', 'Pupunta ako.', 'I go.', 'd1_gayo') +
        exCard('먹다 → 먹어요', 'meok-da → meo-geo-yo', 'Kumakain ako.', 'I eat.', 'd1_meogeoyo') +
        exCard('일하다 → 일해요', 'il-ha-da → il-hae-yo', 'Nagtatrabaho ako.', 'I work.', 'd1_ilhaeyo') +
      '</div>' +
    '</div>',
    '<div class="slide"><h2 class="slide-title">🔁 Pagsasanib ng patinig + eksepsyon</h2>' +
      '<div class="lang-box tl"><span class="lang-tag">TL · TAGALOG</span><p>Kapag nagtatagpo ang dalawang patinig, madalas <b>pinagsasama</b> sila:</p>' +
        '<div class="compare-table">' +
          '<div class="ct-row is-ok"><span class="ct-x">✓</span><b>가 + 아요 → 가요</b><span>pupunta ako</span>' + spk('d1_gayo', '', 'spk-mini') + '</div>' +
          '<div class="ct-row is-ok"><span class="ct-x">✓</span><b>오 + 아요 → 와요</b><span>dumarating ako</span>' + spk('d1_wayo', '', 'spk-mini') + '</div>' +
          '<div class="ct-row is-ok"><span class="ct-x">✓</span><b>마시 + 어요 → 마셔요</b><span>umiinom ako</span>' + spk('d1_masyeoyo', '', 'spk-mini') + '</div>' +
          '<div class="ct-row is-ok"><span class="ct-x">✓</span><b>배우 + 어요 → 배워요</b><span>nag-aaral ako</span>' + spk('d1_baewoyo', '', 'spk-mini') + '</div>' +
          '<div class="ct-row is-ok"><span class="ct-x">✓</span><b>일하다 → 일해요</b><span>nagtatrabaho ako</span>' + spk('d1_ilhaeyo', '', 'spk-mini') + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="lang-box en"><span class="lang-tag">EN · ENGLISH</span><p>Vowels merge: 가+아요→가요, 오+아요→와요, 마시+어요→마셔요. 하다 verbs become 해요.</p></div>' +
      '<div class="caution-box">⚠️ <b>Maling anyo:</b> <span class="ko-inline">가아요 / 가어요</span>, <span class="ko-inline">먹아요</span>, <span class="ko-inline">일하아요</span> — mali!<br>💡 <b>ㅡ</b> ay nawawala: 쓰다 → <b>써요</b>, 크다 → 커요. <b>ㅂ</b>: 춥다 → 추워요. <b>ㄷ</b>: 듣다 → 들어요.</div>' +
    '</div>',
    '<div class="slide"><h2 class="slide-title">🔍 Tama o Mali? + mga pangungusap</h2>' +
      '<div class="compare-table">' +
        '<div class="ct-row is-ok"><span class="ct-x">✓</span><b>가다 → 가요</b><span>Pupunta ako.</span></div>' +
        '<div class="ct-row is-no"><span class="ct-x">✗</span><b>가어요 / 가아요</b><span>Mali — ㅏ ang patinig kaya -아요 at pinagsama ang ㅏ+ㅏ.</span></div>' +
        '<div class="ct-row is-ok"><span class="ct-x">✓</span><b>먹다 → 먹어요</b><span>Kumakain ako.</span></div>' +
        '<div class="ct-row is-no"><span class="ct-x">✗</span><b>먹아요</b><span>Mali — ㅓ ang patinig, hindi ㅏ o ㅗ.</span></div>' +
        '<div class="ct-row is-ok"><span class="ct-x">✓</span><b>일하다 → 일해요</b><span>Nagtatrabaho ako.</span></div>' +
        '<div class="ct-row is-no"><span class="ct-x">✗</span><b>일하아요</b><span>Mali — 하다 → 해요.</span></div>' +
      '</div>' +
      '<h3 style="font-size:13px;margin:10px 0 4px">🗣️ Mga halimbawang pangungusap</h3>' +
      '<div class="example-cards">' +
        exCard('공장에 가요.', 'gong-jang-e ga-yo', 'Pupunta ako sa pabrika.', 'I go to the factory.', 's_gongjang_gayo') +
        exCard('밥을 먹어요.', 'ba-beul meo-geo-yo', 'Kumakain ako ng kanin.', 'I eat a meal.', 's_bap_meogeoyo') +
        exCard('회사에서 일해요.', 'hoe-sa-e-seo il-hae-yo', 'Nagtatrabaho ako sa kompanya.', 'I work at the company.', 's_hoesa_eseo_ilhaeyo') +
        exCard('물을 마셔요.', 'mu-reul ma-syeo-yo', 'Umiinom ako ng tubig.', 'I drink water.', 's_mul_masyeoyo') +
        exCard('커피가 좋아요.', 'keo-pi-ga jo-a-yo', 'Gusto ko ang kape.', 'I like coffee.', 's_keopi_joayo') +
      '</div>' +
    '</div>'
  ];

  /* ---- Week 1 Day 2 ---- */
  SLIDES['w1-d2'] = [
    '<div class="slide"><h2 class="slide-title">👕 8 Pandiwang Pansuot (착용 동사) · 1–4</h2>' +
      '<div class="lang-box tl"><span class="lang-tag">TL · TAGALOG</span><p><b>Hindi pare-pareho</b> ang pandiwang ginagamit sa pagsusuot sa Korean — depende kung <b>saan</b> isinusuot. Pindutin ang 🔊 para marinig ang salita at halimbawa.</p></div>' +
      '<div class="wear-grid">' + WEAR_VERBS.slice(0, 4).map(wearCard).join('') + '</div>' +
      '<div class="lang-box en"><span class="lang-tag">EN · ENGLISH</span><p>Korean uses different “wear” verbs depending on the body part: clothes → 입다, shoes → 신다, hat/glasses → 쓰다, gloves/ring → 끼다.</p></div>' +
    '</div>',
    '<div class="slide"><h2 class="slide-title">⌚ 8 Pandiwang Pansuot (착용 동사) · 5–8</h2>' +
      '<div class="wear-grid">' + WEAR_VERBS.slice(4).map(wearCard).join('') + '</div>' +
      '<div class="lang-box en"><span class="lang-tag">EN · ENGLISH</span><p>Watch/necklace → 차다, tie/belt → 매다, earrings → 하다, take off → 벗다.</p></div>' +
    '</div>',
    '<div class="slide"><h2 class="slide-title">🧠 Tandaan kung saan isinusuot</h2>' +
      '<div class="memory-grid">' + WEAR_VERBS.map(function (w) {
        return '<div class="memory-card"><b>' + w.where.split(' → ')[0] + ' → ' + w.where.split(' → ')[1] + '</b><span>' + w.ko + ' · ' + w.rom + '</span></div>';
      }).join('') + '</div>' +
      '<div class="tip-box">💡 <b>을 / 를</b> ay pananda ng bagay na sinusuot (object marker): 옷+을, 신발+을, 장갑+을 / 모자+를, 시계+를, 넥타이+를, 귀걸이+를.<br>💡 <b>모자를 쓰다</b> at <b>안경을 쓰다</b> — parehong <b>쓰다</b> ang gamit sa ulo.<br>💡 <b>신발을 신다</b> = sapatos; <b>양말을 신다</b> = medyas.</div>' +
    '</div>'
  ];

  /* ---- Week 1 Day 3 ---- */
  SLIDES['w1-d3'] = [
    '<div class="slide"><h2 class="slide-title">📍 -에 — direksyon at lugar</h2>' +
      '<div class="lang-box tl"><span class="lang-tag">TL · TAGALOG</span><p>Ang <b>-에</b> ay pananda ng <b>direksyon</b> (sa) o <b>lugar na kinaroroonan</b> (nasa). Gamitin sa <b>가다/오다</b> (pumunta/dumating) at <b>있어요/없어요</b> (nandiyan/wala).</p></div>' +
      '<div class="example-cards">' +
        exCard('공장에 가요.', 'gong-jang-e ga-yo', 'Pupunta ako sa pabrika.', 'I go to the factory.', 's_gongjang_gayo') +
        exCard('집에 있어요.', 'ji-be i-sseo-yo', 'Nasa bahay ako.', 'I am at home.', 's_jip_isseoyo') +
        exCard('식당에 가요.', 'sik-dang-e ga-yo', 'Pupunta ako sa kainan.', 'I go to the restaurant.', 's_sikdang_gayo') +
      '</div>' +
      '<div class="lang-box en"><span class="lang-tag">EN · ENGLISH</span><p>-에 marks the destination or location: 공장에 가요 (go to the factory), 집에 있어요 (be at home).</p></div>' +
      '<div class="tip-box">💡 Tandaan: <b>있어요 / 없어요</b> → <b>-에</b> (nasa lugar).</div>' +
    '</div>',
    '<div class="slide"><h2 class="slide-title">🏭 -에서 — lugar kung saan ginagawa ang aksyon</h2>' +
      '<div class="lang-box tl"><span class="lang-tag">TL · TAGALOG</span><p>Ang <b>-에서</b> ay para sa <b>lugar kung saan nangyayari ang aksyon</b>: 일해요 (nagtatrabaho), 먹어요 (kumakain), 쉬어요 (nagpapahinga), 공부해요 (nag-aaral), 사요 (bumibili).</p></div>' +
      '<div class="example-cards">' +
        exCard('공장에서 일해요.', 'gong-jang-e-seo il-hae-yo', 'Nagtatrabaho ako sa pabrika.', 'I work at the factory.', 's_gongjang_eseo_ilhaeyo') +
        exCard('식당에서 먹어요.', 'sik-dang-e-seo meo-geo-yo', 'Kumakain ako sa kainan.', 'I eat at a restaurant.', 's_sikdang_eseo_meogeoyo') +
        exCard('집에서 쉬어요.', 'ji-be-seo swi-eo-yo', 'Nagpapahinga ako sa bahay.', 'I rest at home.', 's_jip_eseo_swieoyo') +
        exCard('도서관에서 공부해요.', 'do-seo-gwan-e-seo gong-bu-hae-yo', 'Nag-aaral ako sa library.', 'I study at the library.', 's_doseogwan_gongbu') +
        exCard('시장에서 사요.', 'si-jang-e-seo sa-yo', 'Bumibili ako sa palengke.', 'I buy at the market.', 's_sijang_sayo') +
      '</div>' +
      '<div class="lang-box en"><span class="lang-tag">EN · ENGLISH</span><p>-에서 marks where an action takes place: 일해요, 먹어요, 쉬어요.</p></div>' +
    '</div>',
    '<div class="slide"><h2 class="slide-title">🔍 -에 vs -에서</h2>' +
      '<div class="compare-table">' +
        '<div class="ct-row is-ok"><span class="ct-x">✓</span><b>공장에 가요.</b><span>Pupunta sa pabrika (direksyon).</span></div>' +
        '<div class="ct-row is-no"><span class="ct-x">✗</span><b>공장에서 가요.</b><span>Mali — ang 가요 ay direksyon kaya -에.</span></div>' +
        '<div class="ct-row is-ok"><span class="ct-x">✓</span><b>공장에서 일해요.</b><span>Nagtatrabaho sa pabrika (aksyon).</span></div>' +
        '<div class="ct-row is-no"><span class="ct-x">✗</span><b>공장에 일해요.</b><span>Mali — ang 일해요 ay aksyon kaya -에서.</span></div>' +
        '<div class="ct-row is-ok"><span class="ct-x">✓</span><b>집에 있어요.</b><span>Nasa bahay.</span></div>' +
        '<div class="ct-row is-no"><span class="ct-x">✗</span><b>집에서 있어요.</b><span>Mali — 있어요 ay gumagamit ng -에.</span></div>' +
      '</div>' +
      '<div class="tip-box">💡 Tanong na pantulong: <b>“Saan ka pupunta?”</b> → <b>-에</b>. <b>“Saan ka nagtatrabaho / kumakain?”</b> → <b>-에서</b>.</div>' +
    '</div>'
  ];

  /* ---- Week 1 Checkpoint ---- */
  SLIDES['w1-checkpoint'] = [
    '<div class="slide"><h2 class="slide-title">🏁 Week 1 Checkpoint — 실력 테스트</h2>' +
      '<div class="lang-box tl"><span class="lang-tag">TL · TAGALOG</span><p><b>10 tanong</b> mula sa Araw 1–3 (block build + 4-choice + pakikinig). Kailangan ng <b>8 / 10</b> (80%) para pumasa at mabuksan ang Week 2. Lahat ng mali ay awtomatikong mapupunta sa <b>Review</b>.</p></div>' +
      '<div class="lang-box en"><span class="lang-tag">EN · ENGLISH</span><p>10 questions from Days 1–3. Pass with 8/10 (80%). Wrong answers go to the Review basket.</p></div>' +
      '<div class="tip-box">📌 Saklaw: <b>-아요/-어요</b> · <b>착용 동사 8</b> (입다·신다·쓰다·끼다·차다·매다·하다·벗다) · <b>-에/-에서</b></div>' +
    '</div>'
  ];

  const LESSONS = {
    'w0-consonants': { unit: 'w0', crumb: 'WEEK 0 · 한글 떼기', title: 'Katinig · 자음 14', short: 'Katinig (자음)', sub: 'ㄱ ㄴ ㄷ ... ㅎ', icon: '🔤', slides: SLIDES['w0-consonants'], quiz: ['w0c-q1', 'w0c-q2', 'w0c-q3'], bonusXp: 20 },
    'w0-vowels': { unit: 'w0', crumb: 'WEEK 0 · 한글 떼기', title: 'Patinig · 모음 10', short: 'Patinig (모음)', sub: 'ㅏ ㅑ ㅓ ㅕ ...', icon: '🗣️', slides: SLIDES['w0-vowels'], quiz: ['w0v-q1', 'w0v-q2', 'w0v-q3'], bonusXp: 20 },
    'w0-batchim': { unit: 'w0', crumb: 'WEEK 0 · 한글 떼기', title: 'Batchim · 받침 원리', short: 'Batchim (받침)', sub: '7 tunog sa dulo', icon: '🧱', slides: SLIDES['w0-batchim'], quiz: ['w0b-q1', 'w0b-q2', 'w0b-q3'], bonusXp: 20 },
    'w0-numbers': { unit: 'w0', crumb: 'WEEK 0 · 한글 떼기', title: 'Bilang · 숫자', short: 'Bilang (숫자)', sub: 'Sino + native 1–10', icon: '🔢', slides: SLIDES['w0-numbers'], quiz: ['w0n-q1', 'w0n-q2', 'w0n-q3'], bonusXp: 20 },
    'w1-d1': { unit: 'w1', crumb: 'LINGGO 1 · ARAW 1', title: 'Araw 1 · -아요 / -어요', short: 'Araw 1 · -아요/-어요', sub: '가요 · 먹어요 · 일해요', icon: '📘', slides: SLIDES['w1-d1'], quiz: ['d1-q1', 'd1-q2', 'd1-q3', 'd1-q4', 'd1-q5', 'd1-q6', 'd1-q7'], bonusXp: 20 },
    'w1-d2': { unit: 'w1', crumb: 'LINGGO 1 · ARAW 2', title: 'Araw 2 · 착용 동사 8', short: 'Araw 2 · 착용 동사 8', sub: '입다·신다·쓰다·끼다...', icon: '👕', slides: SLIDES['w1-d2'], quiz: ['d2-q1', 'd2-q2', 'd2-q3', 'd2-q4', 'd2-q5', 'd2-q6', 'd2-q7', 'd2-q8'], bonusXp: 20 },
    'w1-d3': { unit: 'w1', crumb: 'LINGGO 1 · ARAW 3', title: 'Araw 3 · -에 / -에서', short: 'Araw 3 · -에 / -에서', sub: '공장에 가요 · 공장에서 일해요', icon: '📍', slides: SLIDES['w1-d3'], quiz: ['d3-q1', 'd3-q2', 'd3-q3', 'd3-q4', 'd3-q5', 'd3-q6', 'd3-q7'], bonusXp: 20 },
    'w1-checkpoint': { unit: 'w1', crumb: 'LINGGO 1 · CHECKPOINT', title: 'Week 1 Checkpoint', short: 'Week 1 Checkpoint', sub: '실력 테스트 · 8 / 10 pumasa', icon: '🏁', slides: SLIDES['w1-checkpoint'], quiz: ['cp-q1', 'cp-q2', 'cp-q3', 'cp-q4', 'cp-q5', 'cp-q6', 'cp-q7', 'cp-q8', 'cp-q9', 'cp-q10'], gate: true, passScore: 8, bonusXp: 20 }
  };
  const LESSON_ORDER = ['w0-consonants', 'w0-vowels', 'w0-batchim', 'w0-numbers', 'w1-d1', 'w1-d2', 'w1-d3', 'w1-checkpoint'];
  const NEXT_LESSON = {
    'w0-consonants': 'w0-vowels', 'w0-vowels': 'w0-batchim', 'w0-batchim': 'w0-numbers', 'w0-numbers': 'w1-d1',
    'w1-d1': 'w1-d2', 'w1-d2': 'w1-d3', 'w1-d3': 'w1-checkpoint', 'w1-checkpoint': null
  };

  const LUNCH_IDS = ['d1-q4', 'd2-q2', 'd3-q4'];

  /* ============================================================
     v6.2 · WEEK 2~4 (1-month course) — data from demo-week234-data.js
     ============================================================ */
  const WEEK234 = window.EPS_WEEK234 || { weeks: [], lessons: {}, questions: {}, trivia: [] };
  if (WEEK234.questions) Object.assign(QUESTIONS, WEEK234.questions);

  function vocabCard234(v, n) {
    return '<div class="wear-card v234-card">' +
      '<span class="v234-num">' + n + '</span>' +
      '<div class="wear-info">' +
        '<div class="wear-top"><b class="wear-ko">' + esc(v.ko) + '</b><span class="rom">[' + v.rom + ']</span>' + spk(v.audio, '', 'spk-mini') + '</div>' +
        '<p class="wear-tl">' + v.tl + '</p>' +
        '<p class="wear-en">' + v.en + '</p>' +
        '<div class="wear-ex"><span>' + v.exKo + '</span><span class="rom">' + v.exRom + '</span>' + spk(v.exAudio, '', 'spk-mini') + '</div>' +
        '<p class="wear-ex-tl">' + v.exTl + ' <span class="rom">· ' + v.exEn + '</span></p>' +
      '</div></div>';
  }
  function buildDaySlides234(d) {
    const g = d.grammar || {};
    const rules = (g.rules || []).map(function (r) { return '<span class="rule-pill ' + r.cls + '">' + r.html + '</span>'; }).join('');
    const exs = (g.examples || []).map(function (e) { return exCard(e.ko, e.rom, e.tl, e.en, e.audio); }).join('');
    const s1 = '<div class="slide"><h2 class="slide-title">' + g.title + '</h2>' +
      '<div class="lang-box tl"><span class="lang-tag">TL · TAGALOG</span>' + g.tl + '</div>' +
      '<div class="lang-box en"><span class="lang-tag">EN · ENGLISH</span>' + g.en + '</div>' +
      '<div class="grammar-rule">' + rules + '</div>' +
      '<div class="example-cards">' + exs + '</div>' +
      (g.tip ? '<div class="tip-box">' + g.tip + '</div>' : '') + '</div>';
    const v = d.vocab || [];
    const s2 = '<div class="slide"><h2 class="slide-title">📚 Bagong salita (1–3)</h2>' +
      '<div class="lang-box tl"><span class="lang-tag">TL · TAGALOG</span><p>Pindutin ang 🔊 para marinig ang salita at ang halimbawang pangungusap. Tandaan ang tamang anyo ng pandiwa sa pangungusap.</p></div>' +
      '<div class="v234-grid">' + v.slice(0, 3).map(function (x, i) { return vocabCard234(x, i + 1); }).join('') + '</div>' +
      '<div class="lang-box en"><span class="lang-tag">EN · ENGLISH</span><p>Tap 🔊 to hear the word and its example sentence.</p></div></div>';
    const s3 = '<div class="slide"><h2 class="slide-title">📚 Bagong salita (4–6)</h2>' +
      '<div class="v234-grid">' + v.slice(3, 6).map(function (x, i) { return vocabCard234(x, i + 4); }).join('') + '</div>' +
      '<div class="tip-box">💡 Tandaan ang <b>anyo</b> ng pandiwa: hal. <span class="ko-inline">' + (g.examples && g.examples[0] ? g.examples[0].ko : '') + '</span></div></div>';
    const cmp = (g.compare || []).map(function (c) {
      return '<div class="ct-row ' + (c.ok ? 'is-ok' : 'is-no') + '"><span class="ct-x">' + (c.ok ? '✓' : '✗') + '</span><b>' + c.ko + '</b><span>' + c.tl + '</span></div>';
    }).join('');
    const s4 = '<div class="slide"><h2 class="slide-title">🔍 Tama o Mali? + mga tips</h2>' +
      '<div class="compare-table">' + cmp + '</div>' +
      (g.caution ? '<div class="caution-box">' + g.caution + '</div>' : '') + '</div>';
    return [s1, s2, s3, s4];
  }
  function buildCheckpointSlides234(d) {
    const it = d.intro || {};
    return ['<div class="slide"><h2 class="slide-title">' + (it.title || d.title) + '</h2>' +
      '<div class="lang-box tl"><span class="lang-tag">TL · TAGALOG</span>' + (it.tl || '') + '</div>' +
      '<div class="lang-box en"><span class="lang-tag">EN · ENGLISH</span>' + (it.en || '') + '</div>' +
      (it.tip ? '<div class="tip-box">' + it.tip + '</div>' : '') +
      '<div class="tip-box">💡 Kailangan ng <b>8 / 10</b> para pumasa. Lahat ng mali ay awtomatikong mapupunta sa <b>Review</b>.</div></div>'];
  }
  (function registerWeek234() {
    if (!WEEK234.lessons) return;
    Object.keys(WEEK234.lessons).forEach(function (id) {
      const d = WEEK234.lessons[id];
      const slides = d.checkpoint ? buildCheckpointSlides234(d) : buildDaySlides234(d);
      const def = {
        unit: 'w' + d.week, crumb: d.crumb, title: d.title, short: d.short, sub: d.sub, icon: d.icon,
        slides: slides, quiz: d.quiz || [], week: d.week, bonusXp: d.bonusXp != null ? d.bonusXp : 20
      };
      if (d.passScore) { def.passScore = d.passScore; def.gate = true; }
      LESSONS[id] = def;
    });
    (WEEK234.weeks || []).forEach(function (w) {
      (w.ids || []).forEach(function (id) { if (LESSON_ORDER.indexOf(id) < 0) LESSON_ORDER.push(id); });
    });
    for (let i = 0; i < LESSON_ORDER.length; i++) NEXT_LESSON[LESSON_ORDER[i]] = LESSON_ORDER[i + 1] || null;
  })();
  function lessonWeekNo(id) {
    const d = LESSONS[id];
    if (d && d.week != null) return d.week;
    if (String(id).indexOf('w0') === 0) return 0;
    return 1;
  }
  function currentWeekNo() {
    for (let w = 4; w >= 2; w--) {
      if (state && state.progress && state.progress['w' + w + '-checkpoint']) return w;
    }
    return 1;
  }

  /* ---- v6.1 official exam metadata (from demo-exam-data.js) ---- */
  const EXAM_META = window.EPS_EXAM_META || {};
  const EXAM_FULL_IDS = EXAM_META.fullIds || ['ex-r1', 'ex-r2', 'ex-r3', 'ex-r4', 'ex-r5', 'ex-l1', 'ex-l2', 'ex-l3', 'ex-l4', 'ex-l5'];
  const EXAM_MINI_IDS = EXAM_META.miniIds || ['ex-r1', 'ex-r2', 'ex-r3', 'ex-r4', 'ex-r5', 'ex-l1', 'ex-l2', 'ex-l3', 'ex-l4', 'ex-l5'];
  const EXAM_FULL_SECONDS = EXAM_META.fullSeconds || 3000;
  const EXAM_MINI_SECONDS = EXAM_META.miniSeconds || 750;
  const PASS_MANUF = EXAM_META.passManuf || 60;
  const PASS_OTHER = EXAM_META.passOther || 45;
  const CLINIC_DATA = EXAM_META.clinic || [];
  const SPECIAL_LECTURE_IDS = ['d2-q2', 'd3-q2', 'd2-q3', 'd1-q5', 'ex-l3'];

  /* Official score: 100-point scale and 200-point conversion */
  function score100Of(correct, total) { return Math.round(correct / Math.max(1, total) * 100); }
  function entry100(e) { if (!e) return 0; if (e.score100 != null) return e.score100; return Math.round((e.score || 0) / 2); }
  function entry200(e) { if (!e) return 0; if (e.score200 != null) return e.score200; return (e.score || 0); }
  function modeLabel(mode) { return mode === 'full40' ? 'Full 40' : (mode === 'mini' ? 'Mini 10' : (mode === 'weak' ? 'Weak only' : 'Exam')); }

  /* ============================================================
     RANKING / TEACHER MOCK DATA
     ============================================================ */
  const CLASSMATES = [
    { name: 'Emily A.', xp: 520, streak: 14, emoji: '👩' },
    { name: 'Maria S.', xp: 480, streak: 12, emoji: '👩' },
    { name: 'Juan P.', xp: 455, streak: 9, emoji: '🧑' },
    { name: 'Angelo G.', xp: 410, streak: 8, emoji: '👦' },
    { name: 'Rosa D.', xp: 380, streak: 6, emoji: '👧' },
    { name: 'Jose M.', xp: 330, streak: 4, emoji: '🧑' },
    { name: 'Karla L.', xp: 300, streak: 5, emoji: '👩‍🦱' },
    { name: 'Carlo R.', xp: 270, streak: 3, emoji: '👦' },
    { name: 'Mika T.', xp: 240, streak: 3, emoji: '👩' },
    { name: 'Nina V.', xp: 215, streak: 2, emoji: '👨' },
    { name: 'Paolo B.', xp: 190, streak: 2, emoji: '🧑' },
    { name: 'Jenny C.', xp: 165, streak: 1, emoji: '👧' },
    { name: 'Arnel F.', xp: 140, streak: 1, emoji: '👨' },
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

  /* v6.1: scores on the official 100-point scale (200-point conversion shown alongside) */
  const ROSTER = [
    { code: null, name: 'Maria S.', batch: 'Batch A', emoji: '👩', present: true, lastSeen: 'Ngayon', score: 85, prev: 70, weak: '듣기 · 응답 고르기' },
    { code: null, name: 'Juan P.', batch: 'Batch A', emoji: '🧑', present: true, lastSeen: 'Ngayon', score: 80, prev: 75, weak: '읽기 · 연결어미' },
    { code: null, name: 'Angelo G.', batch: 'Batch A', emoji: '👦', present: false, lastSeen: '2 araw ang nakalipas', score: 60, prev: 55, weak: '듣기 · 숫자·날짜' },
    { code: null, name: 'Rosa D.', batch: 'Batch A', emoji: '👧', present: true, lastSeen: 'Ngayon', score: 70, prev: 65, weak: '읽기 · 내용 일치' },
    { code: null, name: 'Jose M.', batch: 'Batch A', emoji: '🧑', present: false, lastSeen: 'Kahapon', score: 55, prev: 52, weak: '듣기 · 소리 구별' },
    { code: null, name: 'Karla L.', batch: 'Batch A', emoji: '👩‍🦱', present: true, lastSeen: 'Ngayon', score: 75, prev: 60, weak: '읽기 · 연결어미' },
    { code: 'GDI-EMILY', name: 'Emily A.', batch: 'Batch A', emoji: '👩', present: true, lastSeen: 'Ngayon', score: 65, prev: 50, weak: '듣기 · 숫자·날짜' },
    { code: null, name: 'Carlo R.', batch: 'Batch B', emoji: '👦', present: true, lastSeen: 'Ngayon', score: 72, prev: 67, weak: '읽기 · 실용자료' },
    { code: null, name: 'Mika T.', batch: 'Batch B', emoji: '👩', present: true, lastSeen: 'Ngayon', score: 68, prev: 62, weak: '듣기 · 응답 고르기' },
    { code: null, name: 'Nina V.', batch: 'Batch B', emoji: '👨', present: false, lastSeen: '3 araw ang nakalipas', score: 50, prev: 50, weak: '읽기 · 산업안전' },
    { code: null, name: 'Paolo B.', batch: 'Batch B', emoji: '🧑', present: true, lastSeen: 'Ngayon', score: 62, prev: 50, weak: '읽기 · 연결어미' },
    { code: null, name: 'Jenny C.', batch: 'Batch B', emoji: '👧', present: true, lastSeen: 'Ngayon', score: 82, prev: 45, weak: '듣기 · 숫자·날짜' },
    { code: 'GDI-RM', name: 'RM', batch: 'Batch B', emoji: '🧑', present: true, lastSeen: 'Ngayon', score: 60, prev: 55, weak: '듣기 · 응답 고르기' },
    { code: null, name: 'Danny H.', batch: 'Batch B', emoji: '👨', present: false, lastSeen: '4 araw ang nakalipas', score: 48, prev: 48, weak: '읽기 · 내용 일치' }
  ];
  /* Wrong-Answer Clinic Day source list (class-wide most-missed Full 40 items) */
  const TOP_WRONG = CLINIC_DATA.length
    ? CLINIC_DATA.map(function (c) {
        const q = QUESTIONS[c.qid] || {};
        return { qid: c.qid, label: c.label, cat: q.cat || '실전 40문항', wrong: c.wrong };
      })
    : [
        { label: '껴요 (장갑을 끼다)', cat: '어휘 · 착용 동사', wrong: 24 },
        { label: '공장에서 일해요 (-에서)', cat: '문법 · -에/-에서', wrong: 19 }
      ];
  const WEAK_TYPES = EXAM_META.weakTypes || {
    A: [{ cat: '듣기 · 응답 고르기', pct: 31 }, { cat: '읽기 · 연결어미', pct: 24 }],
    B: [{ cat: '듣기 · 숫자·날짜', pct: 27 }, { cat: '읽기 · 연결어미', pct: 25 }],
    ALL: [{ cat: '듣기 · 응답 고르기', pct: 27 }, { cat: '읽기 · 연결어미', pct: 24 }]
  };
  let clinicSize = 10;
  let clinicSetIds = [];

  /* ============================================================
     STATE
     ============================================================ */
  let state = null;
  let teacherBatch = 'all';
  let myRankPrev = 0;

  function newState(code) {
    const meta = CODES[code] || CODES['GUEST'];
    return {
      code: code, name: meta.name, batch: meta.batch, role: meta.role, emoji: meta.emoji,
      xp: 0, streak: 0, attendance: [],
      showRom: true,
      progress: {},
      skipWeek0: false,
      showW0: false,
      wrong: [],
      examHistory: [],
      examDraft: null,
      lastExamResult: null,
      lastLesson: null,
      lunchDate: null,
      lunchScore: null,
      /* v6.2 */
      triviaPoints: 0,
      triviaDate: null,
      triviaHistory: [],
      triviaLast: null,
      lastActiveDate: null,
      lastPenalty: null,
      /* v6.3 */
      examFont: 2,
      cloud: false
    };
  }
  function storeKey(code) { return STORE_PREFIX + code; }
  function loadState(code) {
    try {
      const raw = localStorage.getItem(storeKey(code));
      if (raw) {
        const saved = JSON.parse(raw);
        const base = newState(code);
        const merged = Object.assign(base, saved);
        if (!Array.isArray(merged.wrong)) merged.wrong = [];
        if (!Array.isArray(merged.examHistory)) merged.examHistory = [];
        if (!Array.isArray(merged.triviaHistory)) merged.triviaHistory = [];
        if (!merged.progress || typeof merged.progress !== 'object') merged.progress = {};
        if (typeof merged.triviaPoints !== 'number') merged.triviaPoints = 0;
        return merged;
      }
    } catch (e) { /* ignore corrupt data */ }
    return newState(code);
  }
  function saveState() {
    if (!state) return;
    try { localStorage.setItem(storeKey(state.code), JSON.stringify(state)); } catch (e) { /* quota/full */ }
  }

  /* ============================================================
     v6.2 · SUPABASE LIVE CLASS DB (localStorage + cloud sync)
     Tables: eps_students · eps_progress (RLS: anon SELECT/INSERT/UPDATE)
     Offline → lahat ay lokal pa rin (fallback sa mock data).
     ============================================================ */
  const CLOUD = (function () {
    const cfg = window.GDI_CONFIG || {};
    const url = cfg.SUPABASE_URL || '';
    const key = cfg.SUPABASE_ANON_KEY || '';
    return { url: url, key: key, ready: !!(url && key && typeof fetch === 'function') };
  })();
  let cloudClass = null;
  let cloudStatus = 'idle';

  function cloudReq(path, opts) {
    if (!CLOUD.ready) return Promise.reject(new Error('cloud disabled'));
    opts = opts || {};
    const headers = Object.assign({ 'apikey': CLOUD.key, 'Authorization': 'Bearer ' + CLOUD.key, 'Content-Type': 'application/json' }, opts.headers || {});
    const init = { method: opts.method || 'GET', headers: headers };
    if (opts.body !== undefined) init.body = JSON.stringify(opts.body);
    let timer = null;
    if (typeof AbortController === 'function') {
      const ctrl = new AbortController();
      init.signal = ctrl.signal;
      timer = setTimeout(function () { try { ctrl.abort(); } catch (e) { /* noop */ } }, 8000);
    }
    const done = function () { if (timer) { clearTimeout(timer); timer = null; } };
    return fetch(CLOUD.url + '/rest/v1/' + path, init).then(function (r) {
      done();
      if (!r.ok) return r.text().then(function (t) { throw new Error('HTTP ' + r.status + ' ' + t.slice(0, 140)); });
      if (r.status === 204) return null;
      return r.text().then(function (t) { return t ? JSON.parse(t) : null; });
    }, function (e) { done(); throw e; });
  }
  function cloudGetStudent(code) {
    return cloudReq('eps_students?student_code=eq.' + encodeURIComponent(code) + '&select=*').then(function (rows) { return (rows && rows[0]) || null; });
  }
  function totalPoints() { return (state ? (state.xp || 0) : 0) + (state && state.triviaPoints ? state.triviaPoints : 0); }
  function cloudPushStudent() {
    if (!state || !CLOUD.ready || state.code === 'GUEST') return Promise.resolve();
    const body = {
      student_code: state.code, display_name: state.name, class_group: state.batch,
      total_points: totalPoints(), trivia_points: state.triviaPoints || 0,
      streak_days: state.streak || 0, last_active_date: state.lastActiveDate || todayKey()
    };
    return cloudReq('eps_students?on_conflict=student_code', {
      method: 'POST', headers: { 'Prefer': 'resolution=merge-duplicates,return=minimal' }, body: body
    }).catch(function () { cloudStatus = (cloudStatus === 'ok') ? 'stale' : 'offline'; });
  }
  function cloudLogProgress(p) {
    if (!state || !CLOUD.ready || state.code === 'GUEST') return Promise.resolve();
    const body = {
      student_code: state.code, mode: p.mode,
      week_no: p.week_no == null ? null : p.week_no,
      score: p.score == null ? null : Math.round(p.score),
      max_score: p.max_score == null ? null : Math.round(p.max_score),
      wrong_ids: p.wrong_ids || []
    };
    return cloudReq('eps_progress', { method: 'POST', headers: { 'Prefer': 'return=minimal' }, body: body })
      .catch(function () { cloudStatus = (cloudStatus === 'ok') ? 'stale' : 'offline'; });
  }
  function fetchCloudClass() {
    if (!CLOUD.ready) return Promise.reject(new Error('cloud disabled'));
    return Promise.all([
      cloudReq('eps_students?select=*&order=total_points.desc'),
      cloudReq('eps_progress?select=id,student_code,mode,week_no,score,max_score,wrong_ids,created_at&order=created_at.desc&limit=1000')
    ]).then(function (res) {
      cloudClass = { students: res[0] || [], progress: res[1] || [], at: Date.now() };
      cloudStatus = 'ok';
      return cloudClass;
    }).catch(function (e) {
      cloudStatus = cloudClass ? 'stale' : 'offline';
      throw e;
    });
  }
  function refreshCloudClass() {
    if (!CLOUD.ready) { cloudStatus = 'offline'; return Promise.resolve(null); }
    if (cloudStatus !== 'ok') cloudStatus = 'loading';
    return fetchCloudClass().then(function (c) { renderRanking(); renderTeacher(); return c; }, function () { renderRanking(); renderTeacher(); return null; });
  }
  function cloudSyncStudent() {
    if (!state || !CLOUD.ready || state.code === 'GUEST') return Promise.resolve();
    const code = state.code;
    return cloudGetStudent(code).then(function (row) {
      if (row) {
        const cloudTotal = row.total_points || 0, cloudTriv = row.trivia_points || 0;
        if (!state._hadLocal) {
          state.triviaPoints = cloudTriv;
          state.xp = Math.max(0, cloudTotal - cloudTriv);
          state.streak = Math.max(state.streak || 0, row.streak_days || 0);
        } else {
          if (cloudTriv > (state.triviaPoints || 0)) state.triviaPoints = cloudTriv;
          const localTotal = totalPoints();
          if (cloudTotal > localTotal) state.xp += cloudTotal - localTotal;
        }
        state.cloud = true;
        saveState(); updateHeader(); updateTodayStatus(); renderTriviaHome();
      }
      return cloudPushStudent();
    }).then(function () { return refreshCloudClass(); }).catch(function () { cloudStatus = 'offline'; });
  }
  function calcStreak(dates) {
    const set = new Set(dates || []);
    let n = 0;
    const d = new Date();
    while (set.has(todayKey(d))) {
      n++;
      d.setDate(d.getDate() - 1);
    }
    return n;
  }
  function touchAttendance() {
    const t = todayKey();
    /* v6.2 missed-day rule: 1 missed day = -1 trivia point (floored at 0) */
    const prev = state.lastActiveDate;
    if (prev && prev < t) {
      const diff = Math.round((new Date(t + 'T00:00:00') - new Date(prev + 'T00:00:00')) / 86400000);
      if (diff > 1) {
        const missed = diff - 1;
        const penalty = Math.min(state.triviaPoints || 0, missed);
        if (penalty > 0) state.triviaPoints = (state.triviaPoints || 0) - penalty;
        state.lastPenalty = { date: t, missed: missed, penalty: penalty };
      }
    }
    state.lastActiveDate = t;
    if (!state.attendance.includes(t)) state.attendance.push(t);
    state.streak = calcStreak(state.attendance);
    saveState();
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = $('xpToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 1900);
  }
  function addXp(n, label) {
    if (!state || !n) return;
    state.xp += n;
    saveState();
    updateHeader();
    showToast('+' + n + ' XP' + (label ? ' · ' + label : ''));
  }
  function addWrong(qid, your) {
    if (!state || !QUESTIONS[qid]) return;
    const existing = state.wrong.find(function (w) { return w.qid === qid; });
    if (existing) { existing.your = your; existing.at = Date.now(); }
    else state.wrong.unshift({ qid: qid, your: your, at: Date.now() });
    if (state.wrong.length > 60) state.wrong = state.wrong.slice(0, 60);
    saveState();
    updateReviewBadge();
  }
  function removeWrong(qid) {
    if (!state) return;
    const i = state.wrong.findIndex(function (w) { return w.qid === qid; });
    if (i >= 0) { state.wrong.splice(i, 1); saveState(); updateReviewBadge(); }
  }
  function updateReviewBadge() {
    const b = $('reviewBadge');
    if (!b) return;
    const n = state ? state.wrong.length : 0;
    b.textContent = n;
    b.hidden = n === 0;
  }
  function correctText(q) {
    if (!q) return '';
    if (q.type === 'block') return q.answerBlocks.join('');
    return q.options[q.answer];
  }

  /* ============================================================
     HEADER / EYE TOGGLE
     ============================================================ */
  function applyEye() {
    const on = !state || state.showRom !== false;
    document.body.classList.toggle('hide-rom', !on);
    const b = $('eyeToggle');
    if (!b) return;
    b.classList.toggle('is-on', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  }
  function updateHeader() {
    if (!state) return;
    $('userName').textContent = state.name;
    $('userCode').textContent = state.code === 'GUEST' ? '체험 모드' : state.code;
    $('streakVal').textContent = state.streak;
    $('xpVal').textContent = state.xp;
    $('badgeVal').textContent = badgeForXp(state.xp);
  }
  function syncTopbarHeight() {
    const h = $('topbar').offsetHeight;
    document.documentElement.style.setProperty('--topbar-h', h + 'px');
  }

  /* ============================================================
     LOGIN
     ============================================================ */
  function showLogin(canClose) {
    const scr = $('loginScreen');
    scr.hidden = false;
    $('loginErr').hidden = true;
    $('loginClose').hidden = !canClose;
    if (state) $('codeInput').value = state.code === 'GUEST' ? '' : state.code;
    else $('codeInput').value = '';
    document.body.style.overflow = 'hidden';
  }
  function hideLogin() {
    $('loginScreen').hidden = true;
    document.body.style.overflow = '';
  }
  function tryLogin() {
    const raw = ($('codeInput').value || '').trim().toUpperCase();
    if (!raw) { $('loginErr').textContent = 'Ipasok ang student code (hal. GDI-EMILY).'; $('loginErr').hidden = false; return; }
    if (CODES[raw]) { activate(raw); return; }
    /* v6.2: any student seeded in Supabase eps_students can log in by code */
    if (CLOUD.ready) {
      $('loginErr').hidden = true;
      cloudGetStudent(raw).then(function (row) {
        if (row) {
          CODES[raw] = {
            name: row.display_name, batch: row.class_group,
            role: row.class_group === 'Teacher' ? 'teacher' : 'student',
            emoji: row.class_group === 'Teacher' ? '👨‍🏫' : '🧑'
          };
          activate(raw);
        } else {
          $('loginErr').textContent = 'Hindi kilala ang code na ito. Subukan ang GDI-EMILY, GDI-RM, GDI-BM, o pindutin ang Try Mode.';
          $('loginErr').hidden = false;
        }
      }).catch(function () {
        $('loginErr').textContent = 'Hindi ma-check ang code ngayon (offline). Subukan ang GDI-EMILY / GDI-RM / GDI-BM.';
        $('loginErr').hidden = false;
      });
      return;
    }
    $('loginErr').textContent = 'Hindi kilala ang code na ito. Subukan ang GDI-EMILY, GDI-RM, GDI-BM, o pindutin ang Try Mode.';
    $('loginErr').hidden = false;
  }
  function activate(code) {
    const switching = !!state;
    let hadLocal = false;
    try { hadLocal = !!localStorage.getItem(storeKey(code)); } catch (e) { /* noop */ }
    activeCode = code;
    state = loadState(code);
    state._hadLocal = hadLocal;
    try { localStorage.setItem(ACTIVE_KEY, code); } catch (e) { /* noop */ }
    touchAttendance();
    hideLogin();
    applyEye();
    updateHeader();
    updateReviewBadge();
    renderAll();
    if (!switching) {
      switchTab('today');
    } else {
      // keep the current tab but refresh it
      const cur = document.querySelector('.tab-pane.is-active');
      switchTab(cur ? cur.dataset.tab : 'today');
    }
    showToast('👋 Maligayang pagdating, ' + state.name + '!');
    if (state.lastPenalty && state.lastPenalty.date === todayKey() && state.lastPenalty.missed > 0) {
      showToast('📉 -' + state.lastPenalty.penalty + ' trivia point · missed ' + state.lastPenalty.missed + ' day(s)');
    }
    cloudSyncStudent();
  }
  let activeCode = null;

  /* ============================================================
     TAB SWITCHING & DEEP LINKS
     ============================================================ */
  function switchTab(tab) {
    const panes = document.querySelectorAll('.tab-pane');
    let found = false;
    panes.forEach(function (p) {
      const on = p.dataset.tab === tab;
      p.classList.toggle('is-active', on);
      if (on) found = true;
    });
    if (!found) return;
    document.querySelectorAll('#bottomNav .nav-btn').forEach(function (b) {
      b.classList.toggle('is-active', b.dataset.go === tab);
    });
    if (tab !== 'exam') { clearExamTimer(); stopExamAudio(); stopLiveSessionTimer(); }
    if (tab !== 'trivia') { stopTriviaTimer(); }
    if (tab === 'today') { updateTodayStatus(); }
    if (tab === 'roadmap') { if ($('lessonView').hidden) renderRoadmap(); }
    if (tab === 'exam') {
      if (state && state.examDraft) { if ($('examPlay').hidden) showExamPlay(); else startExamTimer(); }
      else { renderExamIntro(); startLiveSessionTimer(); if (!cloudClass && CLOUD.ready) refreshCloudClass(); }
    }
    if (tab === 'review') renderReview();
    if (tab === 'trivia') {
      if (triviaGame && !triviaGame.over) {
        $('triviaHome').hidden = true; $('triviaResult').hidden = true; $('triviaPlay').hidden = false;
        if (!triviaGame.answered) startTriviaTimer();
        updateTriviaBar();
      } else {
        triviaGame = null;
        $('triviaPlay').hidden = true; $('triviaResult').hidden = true; $('triviaHome').hidden = false;
        renderTriviaHome();
      }
    }
    if (tab === 'ranking') { renderRanking(); refreshCloudClass(); }
    if (tab === 'teacher') { renderTeacher(); refreshCloudClass(); }
    window.scrollTo(0, 0);
  }
  function scrollToEl(el) {
    if (!el) return;
    const bar = $('topbar');
    const offset = (bar ? bar.offsetHeight : 0) + 12;
    const top = el.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    el.classList.remove('focus-highlight');
    void el.offsetWidth;
    el.classList.add('focus-highlight');
    setTimeout(function () { el.classList.remove('focus-highlight'); }, 3200);
  }
  const FOCUS_MAP = { morning: 'morningCard', lunch: 'lunchCard', evening: 'eveningCard' };
  function applyFocus(focus) {
    focus = String(focus || '').trim().toLowerCase();
    if (!focus) return;
    if (FOCUS_MAP[focus]) {
      switchTab('today');
      setTimeout(function () { scrollToEl($(FOCUS_MAP[focus])); }, 260);
      return;
    }
    if (focus === 'ranking' || focus === 'rank') { switchTab('ranking'); return; }
    if (focus === 'trivia' || focus === 'game') { switchTab('trivia'); return; }
    if (focus === 'review') { switchTab('review'); return; }
    if (focus === 'weekly' || focus === 'week' || focus === 'exam') { switchTab('exam'); return; }
    if (focus === 'teacher') { switchTab('teacher'); return; }
    if (focus === 'roadmap') { switchTab('roadmap'); return; }
    if (focus === 'lesson') { openLesson('w1-d1'); return; }
  }

  /* ============================================================
     TODAY
     ============================================================ */
  function updateTodayStatus() {
    if (!state) return;
    const d = new Date();
    $('heroDate').textContent = dateLabelTl(d);
    $('helloName').textContent = state.name === 'Try Mode' ? 'kaibigan' : state.name;
    const curId = currentLessonId();
    const curDef = LESSONS[curId];
    if ($('heroChip') && curDef) $('heroChip').textContent = curDef.crumb || 'LINGGO 1 · ARAW 1';
    if ($('heroContinueBtn') && curDef) {
      $('heroContinueBtn').setAttribute('data-open-lesson', curId);
      $('heroContinueBtn').textContent = (state.progress[curId] ? '▶ Ulitin: ' : '▶ Ituloy: ') + curDef.short;
    }
    const doneCount = LESSON_ORDER.filter(function (id) { return !!state.progress[id]; }).length;
    const last = state.examHistory.length ? state.examHistory[state.examHistory.length - 1] : null;
    $('hsLessons').textContent = '📘 ' + doneCount + ' / ' + LESSON_ORDER.length + ' aralin';
    $('hsExam').textContent = last ? '📝 ' + entry100(last) + ' / 100 (' + entry200(last) + ' / 200)' : '📝 Wala pang exam';
    $('hsReview').textContent = '🔁 ' + state.wrong.length + ' mali';
    const lunchEl = $('lunchStatus');
    if (state.lunchDate === todayKey()) {
      lunchEl.textContent = '✅ Tapos na ngayong araw' + (state.lunchScore != null ? ' · ' + state.lunchScore + ' / 3 tama' : '');
      lunchEl.classList.add('is-ok');
    } else {
      lunchEl.textContent = 'Hindi pa tapos ngayong araw.';
      lunchEl.classList.remove('is-ok');
    }
    const exEl = $('examStatus');
    if (last) {
      const s100 = entry100(last), s200 = entry200(last);
      const okM = s100 >= PASS_MANUF, okO = s100 >= PASS_OTHER;
      exEl.textContent = 'Huling exam: ' + s100 + ' / 100 (' + s200 + ' / 200) · ' + last.date + (okM ? ' · 제조업 하한 ✓' : (okO ? ' · 45 하한 ✓' : ''));
      exEl.classList.toggle('is-ok', okO || okM);
    } else {
      exEl.textContent = 'Wala pang exam na natapos.';
      exEl.classList.remove('is-ok');
    }
  }

  /* ============================================================
     ROADMAP
     ============================================================ */
  function currentLessonId() {
    for (let i = 0; i < LESSON_ORDER.length; i++) {
      if (!state.progress[LESSON_ORDER[i]]) return LESSON_ORDER[i];
    }
    return LESSON_ORDER[LESSON_ORDER.length - 1];
  }
  function rmStepHtml(id, idx, gate) {
    const def = LESSONS[id];
    const done = !!state.progress[id];
    const cur = id === currentLessonId();
    const stateTxt = done ? ('Tapos na ✓ · best ' + state.progress[id].best + '/' + state.progress[id].total) : (cur ? 'Simulan dito ▶' : 'Pindutin para magsimula');
    return '<button type="button" class="rm-step ' + (idx % 2 === 0 ? 'is-left' : 'is-right') +
      (done ? ' is-done' : '') + (cur ? ' is-current' : '') + (gate ? ' is-gate' : '') + '" data-open-lesson="' + id + '">' +
      '<span class="rm-node"><span class="rm-node-ico">' + def.icon + '</span></span>' +
      '<span class="rm-step-label">' +
        '<span class="rm-step-title">' + def.short + '</span>' +
        '<span class="rm-step-sub">' + def.sub + '</span>' +
        '<span class="rm-step-state">' + stateTxt + '</span>' +
      '</span>' +
    '</button>';
  }
  function renderRoadmap() {
    if (!state) return;
    const doneCount = LESSON_ORDER.filter(function (id) { return !!state.progress[id]; }).length;
    $('rmDoneCount').textContent = doneCount + ' / ' + LESSON_ORDER.length;
    $('rmXpCount').textContent = state.xp + ' XP';
    $('rmStreakCount').textContent = state.streak + ' araw';
    $('rmBarFill').style.width = Math.round(doneCount / LESSON_ORDER.length * 100) + '%';

    const w0Done = LESSON_ORDER.slice(0, 4).filter(function (id) { return !!state.progress[id]; }).length;
    const w1Done = LESSON_ORDER.slice(4, 8).filter(function (id) { return !!state.progress[id]; }).length;
    const w0Expanded = !state.skipWeek0 || !!state.showW0;

    let html = '';
    if (w0Expanded) {
      html += '<div class="rm-unit is-w0" id="rmUnitW0">' +
        '<div class="rm-unit-head">' +
          '<span class="rm-unit-tag">WEEK 0 · 왕초보 한글 떼기</span>' +
          '<h2>🔤 Hangul Starter — simulan dito</h2>' +
          '<p>Katinig (자음) · Patinig (모음) · Batchim (받침) · Bilang (숫자). Kung alam mo na magbasa ng Hangul, laktawan agad!</p>' +
          '<div class="rm-unit-meta"><span>' + w0Done + ' / 4 tapos' + (state.skipWeek0 ? ' · nilaktawan' : '') + '</span>' +
            (state.skipWeek0
              ? '<button type="button" class="btn btn-ghost btn-sm rm-skip-btn" data-toggle-w0>↑ Itago ang Week 0</button>'
              : '<button type="button" class="btn btn-ghost btn-sm rm-skip-btn" data-skip-w0>⏭️ Laktawan → Linggo 1</button>') +
          '</div>' +
        '</div>' +
        '<div class="rm-path">' + LESSON_ORDER.slice(0, 4).map(function (id, i) { return rmStepHtml(id, i, false); }).join('') + '</div>' +
      '</div>';
    } else {
      html += '<div class="rm-collapsed" id="rmUnitW0">' +
        '<div><span class="rm-unit-tag">WEEK 0 · 한글 떼기</span>' +
          '<b>Nilaktawan ang Week 0' + (w0Done ? ' (' + w0Done + '/4 tapos)' : '') + '</b>' +
          '<span>Katinig · Patinig · Batchim · Bilang — 4 na aralin</span></div>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-toggle-w0>Ipakita ang Week 0</button>' +
      '</div>';
    }

    html += '<div class="rm-unit is-w1" id="rmUnitW1">' +
      '<div class="rm-unit-head">' +
        '<span class="rm-unit-tag">WEEK 1 · 기초 문법·어휘</span>' +
        '<h2>📘 Linggo 1 — Grammar + Vocabulary</h2>' +
        '<p>Day 1 <b>-아요/-어요</b> → Day 2 <b>착용 동사 8</b> → Day 3 <b>-에/-에서</b> → <b>Week 1 Checkpoint</b> (8/10 pumasa)</p>' +
        '<div class="rm-unit-meta"><span>' + w1Done + ' / 4 tapos</span><span>🎯 Pass line: Checkpoint 8 / 10</span></div>' +
      '</div>' +
      '<div class="rm-path">' +
        rmStepHtml('w1-d1', 4, false) +
        rmStepHtml('w1-d2', 5, false) +
        rmStepHtml('w1-d3', 6, false) +
        rmStepHtml('w1-checkpoint', 7, true) +
      '</div>' +
    '</div>';

    (WEEK234.weeks || []).forEach(function (w, wi) {
      const ids = w.ids || [];
      const doneN = ids.filter(function (id) { return !!state.progress[id]; }).length;
      const baseIdx = 8 + wi * 4;
      html += '<div class="rm-unit is-w' + w.no + '" id="rmUnitW' + w.no + '">' +
        '<div class="rm-unit-head">' +
          '<span class="rm-unit-tag">' + w.tag + '</span>' +
          '<h2>' + w.title + '</h2>' +
          '<p>' + w.desc + '</p>' +
          '<div class="rm-unit-meta"><span>' + doneN + ' / ' + ids.length + ' tapos</span><span>🎯 Pass line: Checkpoint 8 / 10</span></div>' +
        '</div>' +
        '<div class="rm-path">' + ids.map(function (id, i) { return rmStepHtml(id, baseIdx + i, !!(LESSONS[id] && LESSONS[id].gate)); }).join('') + '</div>' +
      '</div>';
    });
    $('roadmapList').innerHTML = html;
  }

  /* ============================================================
     QUIZ RUNNER (used by lesson practice + quiz modal)
     ============================================================ */
  function attachRunnerHost(host) {
    if (host._runnerBound) return;
    host._runnerBound = true;
    host.addEventListener('click', function (e) {
      const r = host._runner;
      if (!r || !r.active) return;
      const opt = e.target.closest('.option');
      if (opt) { r.choose(Number(opt.dataset.opt)); return; }
      const blk = e.target.closest('.block-pool .blk');
      if (blk) { r.pickBlock(Number(blk.dataset.blk)); return; }
      const chip = e.target.closest('.blk-chip');
      if (chip) { r.removeBlock(Number(chip.dataset.chip)); return; }
      if (e.target.closest('[data-blk-clear]')) { r.clearBlocks(); return; }
      if (e.target.closest('[data-blk-check]')) { r.checkBlock(); return; }
      if (e.target.closest('[data-next]')) { r.next(); return; }
    });
  }
  function createRunner(opts) {
    const host = opts.host;
    attachRunnerHost(host);
    const runner = {
      active: true,
      done: false,
      qs: opts.questions.slice(),
      idx: 0,
      correct: 0,
      xp: 0,
      wrongIds: [],
      answered: false,
      xpPer: opts.xpPerCorrect == null ? 10 : opts.xpPerCorrect,
      order: [],
      blockOrder: [],
      chosenBlocks: [],
      poolUsed: {},
      _opts: opts,
      current: function () { return this.qs[this.idx]; },
      start: function () {
        host._runner = this;
        this.active = true;
        this.done = false;
        this.idx = opts.startIdx || 0;
        this.correct = 0;
        this.xp = 0;
        this.wrongIds = [];
        this.render();
      },
      render: function () {
        const q = this.current();
        this.answered = false;
        this.chosenBlocks = [];
        this.poolUsed = {};
        this.order = q.options ? shuffleArr(q.options.map(function (_, i) { return i; })) : [];
        this.blockOrder = q.blocks ? shuffleArr(q.blocks.map(function (_, i) { return i; })) : [];
        let html = '<div class="runner-card" data-qtype="' + q.type + '">';
        html += '<span class="q-badge' + (q.type === 'block' ? ' is-block' : '') + '">' + esc(q.cat) + (q.type === 'block' ? ' · BLOCK BUO' : ' · 4-CHOICE') + '</span>';
        html += '<h2 class="q-text">' + q.promptTl + '</h2>';
        html += '<p class="q-en">' + q.promptEn + '</p>';
        if (q.passage) html += '<div class="q-passage">' + q.passage + '</div>';
        if (q.image) html += '<img class="q-image" src="' + q.image + '" alt="question illustration">';
        if (q.audioKey) html += '<div class="q-audio-row"><button type="button" class="spk-btn" data-audio="' + q.audioKey + '">🔊 Pakinggan</button></div>';
        if (q.type === 'choice') {
          html += '<div class="options' + (q.optionImages ? ' is-pics' : '') + '">';
          this.order.forEach(function (oi, k) {
            const lbl = q.optionImages
              ? ('<img class="opt-img" src="' + q.optionImages[oi] + '" alt=""><span class="opt-label">' + q.options[oi] + '</span>')
              : ('<span>' + q.options[oi] + '</span>');
            html += '<button type="button" class="option" data-opt="' + oi + '"><span class="opt-key">' + '①②③④'[k] + '</span>' + lbl + '</button>';
          });
          html += '</div>';
        } else {
          html += '<div class="block-answer" data-block-answer><span class="blk-placeholder">Pindutin ang mga block sa tamang ayos 👇</span></div>';
          html += '<div class="block-pool" data-block-pool>';
          this.blockOrder.forEach(function (bi) {
            html += '<button type="button" class="blk" data-blk="' + bi + '">' + q.blocks[bi] + '</button>';
          });
          html += '</div>';
          html += '<div class="block-actions"><button type="button" class="btn btn-ghost btn-sm" data-blk-clear>Burahin</button><button type="button" class="btn btn-primary btn-sm" data-blk-check>I-check ✓</button></div>';
        }
        html += '<div class="runner-feedback" data-feedback hidden></div>';
        html += '<div data-teacher hidden></div>';
        html += '<button type="button" class="btn btn-primary btn-lg btn-block runner-next" data-next hidden>' + (this.idx === this.qs.length - 1 ? 'Tapusin →' : 'Susunod →') + '</button>';
        html += '</div>';
        host.innerHTML = html;
        if (opts.onStep) opts.onStep(this.idx, this.qs.length);
      },
      updateBlocks: function () {
        const q = this.current();
        const ansEl = host.querySelector('[data-block-answer]');
        if (!ansEl) return;
        if (this.chosenBlocks.length === 0) {
          ansEl.innerHTML = '<span class="blk-placeholder">Pindutin ang mga block sa tamang ayos 👇</span>';
        } else {
          ansEl.innerHTML = this.chosenBlocks.map(function (bi, pos) {
            return '<button type="button" class="blk-chip" data-chip="' + pos + '">' + q.blocks[bi] + '</button>';
          }).join('');
        }
        host.querySelectorAll('.block-pool .blk').forEach(function (el) {
          el.classList.toggle('is-used', !!this.poolUsed[Number(el.dataset.blk)]);
        }, this);
      },
      pickBlock: function (bi) {
        if (this.answered || this.poolUsed[bi]) return;
        this.poolUsed[bi] = true;
        this.chosenBlocks.push(bi);
        this.updateBlocks();
      },
      removeBlock: function (pos) {
        if (this.answered) return;
        const bi = this.chosenBlocks.splice(pos, 1)[0];
        if (bi != null) delete this.poolUsed[bi];
        this.updateBlocks();
      },
      clearBlocks: function () {
        if (this.answered) return;
        this.chosenBlocks = [];
        this.poolUsed = {};
        this.updateBlocks();
      },
      checkBlock: function () {
        if (this.answered) return;
        const q = this.current();
        const your = this.chosenBlocks.map(function (bi) { return q.blocks[bi]; }).join(' ');
        const ok = your === q.answerBlocks.join(' ');
        this.answered = true;
        const ansEl = host.querySelector('[data-block-answer]');
        if (ansEl) ansEl.classList.add(ok ? 'is-ok' : 'is-no');
        host.querySelectorAll('.block-pool .blk, [data-blk-check], [data-blk-clear], .blk-chip').forEach(function (el) { el.disabled = true; });
        this.finish(ok, your || '(walang block)');
      },
      choose: function (optIdx) {
        if (this.answered) return;
        const q = this.current();
        this.answered = true;
        const ok = optIdx === q.answer;
        host.querySelectorAll('.option').forEach(function (el) {
          const oi = Number(el.dataset.opt);
          el.disabled = true;
          if (oi === q.answer) el.classList.add('is-correct');
          else if (oi === optIdx) el.classList.add('is-wrong');
          else el.classList.add('is-dim');
        });
        this.finish(ok, q.options[optIdx]);
      },
      finish: function (ok, yourText) {
        const q = this.current();
        const fb = host.querySelector('[data-feedback]');
        const tb = host.querySelector('[data-teacher]');
        const nextBtn = host.querySelector('[data-next]');
        if (ok) {
          this.correct++;
          this.xp += this.xpPer;
          fb.className = 'runner-feedback is-ok';
          fb.innerHTML = '✅ <b>Tama!</b> +' + this.xpPer + ' XP' + (q.explainTl ? '<br><span style="font-weight:600">' + q.explainTl + '</span>' : '');
          fb.hidden = false;
          removeWrong(q.id || q._id);
          addXp(this.xpPer);
        } else {
          this.wrongIds.push(q.id || q._id);
          fb.className = 'runner-feedback is-no';
          fb.innerHTML = '❌ <b>Mali.</b> Tamang sagot: <b>' + correctText(q) + '</b>';
          fb.hidden = false;
          if (tb) { tb.hidden = false; tb.innerHTML = teacherBubble(q.explainTl, q.explainEn) + trapsHtml(q); }
          addWrong(q.id || q._id, yourText);
        }
        if (nextBtn) {
          nextBtn.hidden = false;
          nextBtn.textContent = this.idx === this.qs.length - 1 ? 'Tapusin →' : 'Susunod →';
        }
        if (opts.onAnswered) opts.onAnswered(ok, q);
      },
      next: function () {
        if (!this.answered) return;
        if (this.idx < this.qs.length - 1) {
          this.idx++;
          this.render();
        } else {
          this.active = false;
          this.done = true;
          if (host._runner === this) host._runner = null;
          if (opts.onFinish) opts.onFinish({ correct: this.correct, total: this.qs.length, wrongIds: this.wrongIds, xp: this.xp });
        }
      }
    };
    return runner;
  }
  // give every question object its id once (for wrong basket)
  Object.keys(QUESTIONS).forEach(function (id) { QUESTIONS[id].id = id; });

  /* ============================================================
     LESSON CONTROLLER
     ============================================================ */
  let lessonCtl = null;
  function setStage(phase, inSlides) {
    const learn = $('stageLearn'), prac = $('stagePractice'), done = $('stageDone');
    [learn, prac, done].forEach(function (el) { el.classList.remove('is-active', 'is-done'); });
    if (phase === 'done') {
      learn.classList.add('is-done'); prac.classList.add('is-done'); done.classList.add('is-active');
    } else if (inSlides) {
      learn.classList.add('is-active');
    } else {
      learn.classList.add('is-done'); prac.classList.add('is-active');
    }
  }
  function openLesson(id, opts) {
    opts = opts || {};
    const def = LESSONS[id];
    if (!def) return;
    switchTab('roadmap');
    state.lastLesson = id;
    saveState();
    const slides = def.slides || [];
    const qs = (def.quiz || []).map(function (qid) { return QUESTIONS[qid]; }).filter(Boolean);
    lessonCtl = { id: id, def: def, slides: slides, qs: qs, step: 0, total: slides.length + qs.length, phase: 'slide', runner: null, result: null };
    $('roadmapView').hidden = true;
    $('lessonView').hidden = false;
    window.scrollTo(0, 0);
    renderLesson();
  }
  function closeLesson() {
    lessonCtl = null;
    const body = $('lessonBody');
    body._runner = null;
    body.innerHTML = '';
    $('lessonView').hidden = true;
    $('roadmapView').hidden = false;
    renderRoadmap();
    updateTodayStatus();
    window.scrollTo(0, 0);
  }
  function renderLesson() {
    const c = lessonCtl;
    if (!c) return;
    const def = c.def;
    $('lessonCrumb').textContent = def.crumb;
    $('lessonTitle').textContent = def.title;
    $('lessonStepPill').textContent = Math.min(c.step + 1, c.total) + ' / ' + c.total;
    $('lessonBar').style.width = Math.round(Math.min(1, c.step / c.total) * 100) + '%';
    const body = $('lessonBody');
    const footer = $('lessonFooter');
    if (c.phase === 'done') {
      setStage('done');
      footer.hidden = true;
      body._runner = null;
      return;
    }
    if (c.step < c.slides.length) {
      body._runner = null;
      setStage('slide', true);
      body.innerHTML = c.slides[c.step];
      footer.hidden = false;
      $('lessonPrevBtn').hidden = c.step === 0;
      $('lessonNextBtn').textContent = (c.step === c.slides.length - 1)
        ? (c.qs.length ? 'Simulan ang pagsasanay →' : 'Tapusin →')
        : 'Susunod →';
      window.scrollTo(0, 0);
      return;
    }
    footer.hidden = true;
    setStage('quiz', false);
    const qi = c.step - c.slides.length;
    if (!c.qs.length) { finishLesson({ correct: 0, total: 0, wrongIds: [], xp: 0 }); return; }
    if (!c.runner || c.runner.done) {
      c.runner = createRunner({
        host: body,
        questions: c.qs,
        startIdx: qi,
        onStep: function (i) {
          c.step = c.slides.length + i;
          $('lessonStepPill').textContent = Math.min(c.step + 1, c.total) + ' / ' + c.total;
          $('lessonBar').style.width = Math.round(c.step / c.total * 100) + '%';
        },
        onFinish: function (res) { finishLesson(res); }
      });
      c.runner.start();
    }
    window.scrollTo(0, 0);
  }
  function finishLesson(res) {
    const c = lessonCtl;
    if (!c) return;
    const def = c.def;
    const prev = state.progress[c.id];
    const passNeed = def.passScore || 0;
    const passed = passNeed ? res.correct >= passNeed : true;
    const best = Math.max((prev && prev.best) || 0, res.correct);
    state.progress[c.id] = { done: true, best: best, total: res.total, passed: passed, date: todayKey() };
    const bonus = def.bonusXp != null ? def.bonusXp : 20;
    const gain = bonus + (passNeed && passed ? 50 : 0);
    state.xp += gain;
    saveState();
    updateHeader();
    updateTodayStatus();
    updateReviewBadge();
    /* v6.2: save to Supabase eps_progress (mode=vocab) + refresh student row */
    cloudLogProgress({ mode: 'vocab', week_no: lessonWeekNo(c.id), score: res.correct, max_score: res.total, wrong_ids: res.wrongIds || [] });
    cloudPushStudent();
    refreshCloudClass();
    c.phase = 'done';
    c.step = c.total;
    if (c.runner) c.runner.done = true;
    $('lessonBody')._runner = null;

    const nextId = NEXT_LESSON[c.id];
    const wkNo = lessonWeekNo(c.id);
    let html = '<div class="slide" style="text-align:center">';
    html += '<div style="font-size:46px">' + (def.passScore ? (passed ? '🏆' : '💪') : '🎉') + '</div>';
    html += '<h2 class="slide-title">' + (def.passScore
      ? (passed ? 'Pumasa ka sa Week ' + wkNo + ' Checkpoint!' : 'Kulang pa ng kaunti — ulitin natin!')
      : 'Tapos na ang aralin!') + '</h2>';
    html += '<p class="slide-lead">' + esc(def.title) + '</p>';
    html += '<div style="display:flex;justify-content:center;gap:22px;margin:10px 0 12px">' +
      '<div><b style="display:block;font-size:22px;font-weight:900">' + res.correct + ' / ' + res.total + '</b><span style="font-size:11px;color:var(--muted);font-weight:700">Tama</span></div>' +
      '<div><b style="display:block;font-size:22px;font-weight:900">+' + gain + ' XP</b><span style="font-size:11px;color:var(--muted);font-weight:700">Bonus</span></div>' +
      (def.passScore ? '<div><b style="display:block;font-size:22px;font-weight:900">' + (passed ? 'PASS' : 'RETRY') + '</b><span style="font-size:11px;color:var(--muted);font-weight:700">Pass line 8 / 10</span></div>' : '') +
    '</div>';
    if (def.passScore) {
      html += '<div class="pg-labels"><span>0</span><span>8 · passing</span><span>10</span></div>' +
        '<div class="pass-gauge"><div class="pg-fill" style="width:' + Math.min(100, res.correct / 10 * 100) + '%"></div><div class="pg-mark" style="left:80%"><span>8</span></div></div>' +
        '<p class="gauge-note ' + (passed ? 'is-pass' : 'is-fail') + '">' + (passed
          ? (wkNo < 4 ? '🎉 Lampas sa pass line (8/10). Handa ka na sa Week ' + (wkNo + 1) + '!' : '🎉 Lampas sa pass line (8/10). Tapos na ang 1-buwang kurso! Subukan ang UBT Mock Exam.')
          : 'Kailangan ang 8 / 10 para pumasa. Balikan ang Review at subukan ulit.') + '</p>';
    }
    if (res.wrongIds && res.wrongIds.length) {
      html += '<p class="mini-status" style="text-align:center">📥 ' + res.wrongIds.length + ' mali ang naidagdag sa <b>Review</b>.</p>';
    }
    html += '<div class="result-actions" style="margin-top:12px">' +
      '<button type="button" class="btn btn-primary btn-lg" data-lesson-back>← Balik sa Roadmap</button>' +
      (def.passScore && !passed ? '<button type="button" class="btn btn-orange" data-lesson-retry="' + c.id + '">🔄 Ulitin ang Checkpoint</button>' : '') +
      (nextId && passed && !def.passScore ? '<button type="button" class="btn btn-ghost" data-open-lesson="' + nextId + '">Susunod na aralin →</button>' : '') +
      (def.passScore && passed && nextId ? '<button type="button" class="btn btn-ghost" data-open-lesson="' + nextId + '">Susunod: ' + esc(LESSONS[nextId].short) + ' →</button>' : '') +
      (def.passScore && passed ? '<button type="button" class="btn btn-ghost" data-go="exam">📝 Subukan ang UBT Mock Exam →</button>' : '') +
    '</div>';
    html += '</div>';
    $('lessonBody').innerHTML = html;
    setStage('done');
    $('lessonStepPill').textContent = c.total + ' / ' + c.total;
    $('lessonBar').style.width = '100%';
    $('lessonFooter').hidden = true;
    window.scrollTo(0, 0);
    showToast((passed ? '✅ ' : '') + '+' + gain + ' XP');
    renderRoadmap();
  }

  /* ============================================================
     QUIZ MODAL (lunch mission / review / special lecture)
     ============================================================ */
  let modalState = null;
  function openQuizModal(title, questions, opts) {
    opts = opts || {};
    if (!questions.length) { showToast('Walang tanong.'); return; }
    $('quizModal').hidden = false;
    $('quizModalTitle').textContent = title;
    $('quizModalDone').hidden = true;
    $('quizModalBody').hidden = false;
    $('quizModalCount').hidden = false;
    const qtop = document.querySelector('#quizModal .quiz-top');
    if (qtop) qtop.hidden = false;
    $('quizModalBar').style.width = '0%';
    document.body.style.overflow = 'hidden';
    modalState = { opts: opts, runner: null };
    modalState.runner = createRunner({
      host: $('quizModalBody'),
      questions: questions,
      onStep: function (i, n) {
        $('quizModalCount').textContent = (i + 1) + ' / ' + n;
        $('quizModalBar').style.width = Math.round(i / n * 100) + '%';
      },
      onFinish: function (res) {
        $('quizModalBar').style.width = '100%';
        if (opts.onFinish) opts.onFinish(res);
        showModalDone(res, opts);
      }
    });
    modalState.runner.start();
  }
  function showModalDone(res, opts) {
    $('quizModalBody').hidden = true;
    $('quizModalCount').hidden = true;
    const qtop = document.querySelector('#quizModal .quiz-top');
    if (qtop) qtop.hidden = true;
    const done = $('quizModalDone');
    done.hidden = false;
    const perfect = res.correct === res.total;
    const emoji = perfect ? '🎉' : (res.correct >= res.total * 0.6 ? '👍' : '💪');
    done.innerHTML = '<div class="modal-result">' +
      '<div class="mr-emoji">' + emoji + '</div>' +
      '<h3>' + (opts.titleDone || (perfect ? 'Perpekto!' : 'Tapos na!')) + '</h3>' +
      '<p>' + (perfect ? 'Lahat tama — ang galing! 🎉' : 'Balikan ang mga mali sa Review — awtomatiko na silang nandiyan.') + '</p>' +
      '<div class="mr-stats"><div><b>' + res.correct + ' / ' + res.total + '</b><span>Tama</span></div><div><b>+' + res.xp + ' XP</b><span>Nakuha</span></div></div>' +
      '<button type="button" class="btn btn-primary btn-lg btn-block" id="quizModalDoneBtn">Bumalik →</button>' +
    '</div>';
  }
  function closeQuizModal() {
    $('quizModal').hidden = true;
    document.body.style.overflow = '';
    if ($('quizModalBody')) { $('quizModalBody').innerHTML = ''; $('quizModalBody')._runner = null; }
    $('quizModalDone').innerHTML = '';
    modalState = null;
    if (state) {
      updateReviewBadge();
      updateTodayStatus();
      renderReview();
      renderTeacher();
      renderRanking();
    }
  }

  /* ============================================================
     REVIEW TAB
     ============================================================ */
  function audioRowFor(q) {
    if (!q.audioKey) return '';
    let html;
    if (q.optionAudio && q.optionAudio.length) {
      html = '<div class="er-audio-row"><button type="button" class="spk-btn spk-mini" data-exam-seq="' + q.id + '" data-rate="1">🔊 Pakinggan (tanong + ①~④)</button>' +
        '<button type="button" class="slow-btn" data-exam-seq="' + q.id + '" data-rate="0.8">🐢 0.8x mabagal</button></div>';
    } else {
      html = '<div class="er-audio-row"><button type="button" class="spk-btn spk-mini" data-audio="' + q.audioKey + '">🔊 Pakinggan</button>' +
        '<button type="button" class="slow-btn" data-audio="' + q.audioKey + '" data-rate="0.8">🐢 0.8x mabagal</button></div>';
    }
    if (q.scriptKo) {
      html += '<div class="er-script"><b>🎧 ' + esc(q.scriptKo).replace(/\n/g, '<br>') + '</b>' +
        '<span>' + esc(q.scriptTl || '') + '</span>' +
        (q.scriptEn ? '<span class="er-script-en">' + esc(q.scriptEn) + '</span>' : '') + '</div>';
    }
    return html;
  }
  function reviewItemHtml(w, q) {
    return '<div class="review-item">' +
      '<div class="ri-head"><span class="q-badge">' + esc(q.cat) + '</span><span class="ri-when">' + (w.at ? new Date(w.at).toLocaleDateString('en-CA') : '') + '</span></div>' +
      '<p class="ri-prompt">' + q.promptTl + '</p>' +
      '<p class="ri-prompt-en">' + q.promptEn + '</p>' +
      (q.passage ? '<div class="q-passage">' + q.passage + '</div>' : '') +
      (q.image ? '<img class="q-image ri-img" src="' + q.image + '" alt="">' : '') +
      '<div class="ri-answer"><span class="ri-your">Sagot mo: ' + (w.your || '(walang sagot)') + '</span><span class="ri-correct">Tama: ' + correctText(q) + '</span></div>' +
      audioRowFor(q) +
      teacherBubble(q.explainTl, q.explainEn) + trapsHtml(q) +
      '<div class="ri-actions">' +
        '<button type="button" class="btn btn-primary btn-sm" data-review-retry="' + w.qid + '">🔁 Ulitin</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-review-remove="' + w.qid + '">✓ Alam ko na</button>' +
      '</div>' +
    '</div>';
  }
  function renderReview() {
    if (!state) return;
    const list = state.wrong.map(function (w) { return { w: w, q: QUESTIONS[w.qid] }; }).filter(function (x) { return !!x.q; });
    const summary = $('reviewSummary');
    if (!list.length) {
      summary.innerHTML = '<div class="rs-row"><b>🎉 0 mali sa basket</b><span>Naka-save sa device na ito</span></div>';
      $('reviewList').innerHTML = '<div class="empty-state"><span class="es-emoji">🎉</span><b>Walang mali sa basket!</b>Sagutin ang mga aralin, mission at mock exam — kapag may mali, awtomatikong lalabas dito ang paliwanag ni Teacher Byeol.</div>';
      return;
    }
    const cats = {};
    list.forEach(function (x) { cats[x.q.cat] = (cats[x.q.cat] || 0) + 1; });
    const tags = Object.keys(cats).map(function (c) { return '<span class="review-tag">' + esc(c) + ' · ' + cats[c] + '</span>'; }).join('');
    summary.innerHTML = '<div class="rs-row"><b>🔁 ' + list.length + ' tanong ang kailangang balikan</b><span>오늘의 약점 복습</span></div>' +
      '<div class="review-tags">' + tags + '</div>' +
      '<button type="button" class="btn btn-primary btn-lg btn-block" id="reviewStartAllBtn" style="margin-top:9px">▶ Magsanay lahat (' + list.length + ' tanong)</button>';
    $('reviewList').innerHTML = list.map(function (x) { return reviewItemHtml(x.w, x.q); }).join('');
  }

  /* ============================================================
     v6.2 · TRIVIA GAME MODE
     Daily 10 · 15s timer · 4-choice · ❤️ 3 hearts · lifelines (50:50 / 2x / Skip)
     3+ combo bonus · missed-day -1 point · saved to eps_progress(mode=trivia)
     ============================================================ */
  const TRIVIA_COST = { '5050': 10, '2x': 15, 'skip': 10 };
  const TRIVIA_MAX = 120;
  let TRIVIA_BY_ID = {};
  let TRIVIA_POOL = null;
  let triviaGame = null;
  let triviaTimerId = null;

  function triviaPool() {
    if (TRIVIA_POOL) return TRIVIA_POOL;
    const curated = (WEEK234.trivia || []).slice();
    const vocab = [];
    Object.keys(LESSONS).forEach(function (id) { const L = LESSONS[id]; if (L.vocab) L.vocab.forEach(function (v) { vocab.push(v); }); });
    const auto = vocab.map(function (v, i) {
      const opts = [v.tl];
      let k = 1;
      while (opts.length < 4 && k < 400) {
        const c = vocab[(i + k * 7 + 3) % vocab.length];
        if (c && opts.indexOf(c.tl) < 0) opts.push(c.tl);
        k++;
      }
      return { id: 'tv-v' + i, cat: '어휘 · ' + v.ko, q: 'Ano ang ibig sabihin ng “' + v.ko + '”?', options: opts, answer: 0,
        explain: v.ko + ' [' + v.rom + '] = ' + v.tl + ' (' + v.en + '). ' + v.exKo };
    });
    TRIVIA_POOL = curated.concat(auto);
    TRIVIA_POOL.forEach(function (t) { TRIVIA_BY_ID[t.id] = t; });
    return TRIVIA_POOL;
  }
  function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function seededShuffle(arr, seed) {
    const rnd = mulberry32(seed), a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function todayTriviaItems() {
    const pool = triviaPool();
    const seed = hashStr('trivia-' + todayKey());
    const picked = seededShuffle(pool, seed).slice(0, 10);
    return picked.map(function (q, i) {
      const order = seededShuffle(q.options.map(function (_, k) { return k; }), hashStr(todayKey() + '-' + q.id + '-' + i));
      return { q: q, order: order };
    });
  }
  function renderTriviaHome() {
    if (!state) return;
    const today = todayKey();
    const pts = state.triviaPoints || 0;
    const doneToday = state.triviaDate === today;
    if ($('triviaPtsBig')) $('triviaPtsBig').textContent = pts;
    if ($('triviaStreakBig')) $('triviaStreakBig').textContent = (state.streak || 0) + ' 🔥';
    if ($('triviaTodayState')) $('triviaTodayState').textContent = doneToday ? '✅ Tapos' : 'Hindi pa';
    if ($('triviaStartBtn')) $('triviaStartBtn').textContent = doneToday ? '🔁 Mag-practice ulit (daily 10)' : '▶ Simulan ang Daily 10';
    if ($('triviaDailyNote')) $('triviaDailyNote').textContent = doneToday
      ? '✅ Tapos na ang Daily 10 ngayong araw' + (state.triviaLast ? (' · huling score: ' + state.triviaLast.net + ' pts') : '') + '. Ang practice ay hindi na nagdadagdag sa trivia points.'
      : '10 tanong · 15s bawat isa · ❤️ 3 puso · 3+ combo may bonus · lifelines: 50:50 -10p · 2x -15p · Skip -10p';
    const alert = $('triviaPenaltyAlert');
    if (alert) {
      if (state.lastPenalty && state.lastPenalty.date === today && state.lastPenalty.missed > 0) {
        alert.hidden = false;
        alert.textContent = '📉 -' + state.lastPenalty.penalty + ' point' + (state.lastPenalty.penalty === 1 ? '' : 's') + ' · hindi ka nakapasok ng ' + state.lastPenalty.missed + ' araw (' + (state.lastPenalty.penalty ? 'nabawas sa trivia points' : 'walang puntos na mababawas') + ').';
      } else { alert.hidden = true; }
    }
    const histEl = $('triviaHistory');
    if (histEl) {
      const hist = state.triviaHistory || [];
      histEl.innerHTML = hist.length
        ? hist.slice(0, 10).map(function (h) {
            return '<div class="trivia-home-row"><b>' + esc(h.date) + ' · ' + h.net + ' pts</b><span>' + h.correct + '/10 tamang sagot · 🔥 max combo ' + (h.maxCombo || 0) + ' · ❤️ ' + h.hearts + (h.added ? '' : ' · practice') + '</span></div>';
          }).join('')
        : '<div class="t-empty">Wala pang trivia game. Simulan ang Daily 10 ngayon! 🎮</div>';
    }
  }
  function stopTriviaTimer() { if (triviaTimerId) { clearInterval(triviaTimerId); triviaTimerId = null; } }
  function startTrivia() {
    if (!state) return;
    triviaGame = {
      items: todayTriviaItems(), idx: 0, hearts: 3, score: 0, spent: 0, combo: 0, maxCombo: 0,
      correct: 0, wrongIds: [], wrongLog: [], answered: false, over: false, timer: 15,
      flags: { removed: [], x2: false, skipped: false }
    };
    $('triviaHome').hidden = true;
    $('triviaResult').hidden = true;
    $('triviaPlay').hidden = false;
    window.scrollTo(0, 0);
    renderTriviaQuestion();
  }
  function updateTriviaBar() {
    const g = triviaGame; if (!g) return;
    $('triviaHearts').textContent = '❤️'.repeat(Math.max(0, g.hearts)) + '🤍'.repeat(Math.max(0, 3 - g.hearts));
    const t = $('triviaTimer');
    t.textContent = g.timer + 's';
    t.classList.toggle('is-low', g.timer <= 5);
    if ($('triviaTimerBar')) $('triviaTimerBar').style.width = Math.max(0, Math.min(100, g.timer / 15 * 100)) + '%';
    $('triviaProgress').textContent = (g.idx + 1) + ' / ' + g.items.length;
    $('triviaScore').textContent = Math.max(0, g.score - g.spent) + ' pts';
    const combo = $('triviaCombo');
    combo.hidden = g.combo < 2;
    combo.textContent = '🔥 x' + g.combo + ' combo';
    if ($('triviaSpentNote')) $('triviaSpentNote').textContent = 'Lifeline spend: ' + g.spent + ' pts' + (g.spent ? ' (binabawas sa score)' : '');
  }
  function startTriviaTimer() {
    stopTriviaTimer();
    triviaGame.timer = 15;
    updateTriviaBar();
    triviaTimerId = setInterval(function () {
      if (!triviaGame || triviaGame.answered || triviaGame.over) { stopTriviaTimer(); return; }
      triviaGame.timer--;
      updateTriviaBar();
      if (triviaGame.timer <= 0) { stopTriviaTimer(); answerTrivia(-1); }
    }, 1000);
  }
  function renderTriviaQuestion() {
    const g = triviaGame; if (!g) return;
    const item = g.items[g.idx], q = item.q;
    g.answered = false; g.flags = { removed: [], x2: false, skipped: false };
    $('triviaCat').textContent = q.cat || 'Trivia';
    $('triviaQText').textContent = q.q;
    $('triviaOptions').innerHTML = item.order.map(function (oi, k) {
      return '<button type="button" class="tr-opt" data-triv-opt="' + oi + '"><span class="tr-key">' + 'ABCD'[k] + '</span><span>' + esc(q.options[oi]) + '</span></button>';
    }).join('');
    const fb = $('triviaFeedback'); fb.hidden = true; fb.className = 'tr-feedback'; fb.innerHTML = ''; fb.style.background = '';
    const nb = $('triviaNextBtn'); nb.hidden = true; nb.textContent = 'Susunod →';
    document.querySelectorAll('#triviaPlay .tr-life-btn').forEach(function (b) { b.disabled = false; });
    startTriviaTimer();
  }
  function answerTrivia(optIdx) {
    const g = triviaGame; if (!g || g.answered || g.over) return;
    stopTriviaTimer();
    g.answered = true;
    const item = g.items[g.idx], q = item.q;
    const ok = optIdx === q.answer;
    const timeout = optIdx === -1;
    $('triviaOptions').querySelectorAll('.tr-opt').forEach(function (b) {
      const oi = Number(b.dataset.trivOpt);
      b.disabled = true;
      if (oi === q.answer) b.classList.add('is-correct');
      else if (oi === optIdx) b.classList.add('is-wrong');
      else b.classList.add('is-dim');
    });
    document.querySelectorAll('#triviaPlay .tr-life-btn').forEach(function (b) { b.disabled = true; });
    const fb = $('triviaFeedback');
    if (ok) {
      g.correct++;
      g.combo++;
      g.maxCombo = Math.max(g.maxCombo, g.combo);
      const comboBonus = g.combo >= 3 ? Math.min(15, (g.combo - 2) * 5) : 0;
      const base = 10 + comboBonus;
      const pts = g.flags.x2 ? base * 2 : base;
      g.score += pts;
      fb.className = 'tr-feedback is-ok';
      fb.innerHTML = '✅ <b>Tama!</b> +' + pts + ' pts' + (g.flags.x2 ? ' <b>(2x Score!)</b>' : '') +
        (comboBonus ? '<br>🔥 <b>Combo x' + g.combo + '!</b> +' + comboBonus + ' combo bonus' : '') +
        '<span class="tr-fb-explain">' + esc(q.explain) + '</span>';
    } else {
      g.hearts--;
      g.combo = 0;
      g.wrongIds.push(q.id);
      g.wrongLog.push({ q: q, your: timeout ? null : q.options[optIdx] });
      fb.className = 'tr-feedback is-no';
      fb.innerHTML = (timeout ? '⌛ <b>Ubos na ang oras!</b>' : '❌ <b>Mali.</b>') +
        ' Tamang sagot: <b>' + esc(q.options[q.answer]) + '</b>' +
        '<span class="tr-fb-explain">' + esc(q.explain) + '</span>';
    }
    fb.hidden = false;
    const nb = $('triviaNextBtn');
    nb.hidden = false;
    nb.textContent = (g.hearts <= 0 || g.idx >= g.items.length - 1) ? 'Tingnan ang resulta →' : 'Susunod →';
    updateTriviaBar();
  }
  function useTriviaLifeline(kind) {
    const g = triviaGame; if (!g || g.answered || g.over) return;
    const item = g.items[g.idx], q = item.q;
    if (kind === '5050') {
      if (g.flags.removed.length) return;
      const wrongs = item.order.filter(function (oi) { return oi !== q.answer; });
      const kill = wrongs.slice(0, 2);
      g.flags.removed = kill;
      g.spent += TRIVIA_COST['5050'];
      $('triviaOptions').querySelectorAll('.tr-opt').forEach(function (b) {
        if (kill.indexOf(Number(b.dataset.trivOpt)) >= 0) { b.disabled = true; b.classList.add('is-dim'); }
      });
      document.querySelector('#triviaPlay [data-lifeline="5050"]').disabled = true;
      showToast('🛟 50:50 — tinanggal ang 2 maling sagot (-10 pts)');
    } else if (kind === '2x') {
      if (g.flags.x2) return;
      g.flags.x2 = true;
      g.spent += TRIVIA_COST['2x'];
      document.querySelector('#triviaPlay [data-lifeline="2x"]').disabled = true;
      showToast('✖️ 2x Score — doble ang puntos sa tanong na ito (-15 pts)');
    } else if (kind === 'skip') {
      if (g.flags.skipped) return;
      g.flags.skipped = true;
      g.spent += TRIVIA_COST['skip'];
      stopTriviaTimer();
      g.answered = true; g.combo = 0;
      document.querySelectorAll('#triviaPlay .tr-life-btn').forEach(function (b) { b.disabled = true; });
      $('triviaOptions').querySelectorAll('.tr-opt').forEach(function (b) { b.disabled = true; b.classList.add('is-dim'); });
      const fb = $('triviaFeedback');
      fb.className = 'tr-feedback';
      fb.style.background = '#F3EEFF';
      fb.innerHTML = '⏭️ <b>Nalaktawan</b> — walang bawas puso. (Combo reset, -10 pts)';
      fb.hidden = false;
      const nb = $('triviaNextBtn');
      nb.hidden = false;
      nb.textContent = (g.idx >= g.items.length - 1) ? 'Tingnan ang resulta →' : 'Susunod →';
    }
    updateTriviaBar();
  }
  function triviaNext() {
    const g = triviaGame; if (!g || !g.answered) return;
    if (g.hearts <= 0 || g.idx >= g.items.length - 1) { finishTrivia(); return; }
    g.idx++;
    renderTriviaQuestion();
    window.scrollTo(0, 0);
  }
  function finishTrivia() {
    const g = triviaGame; if (!g) return;
    stopTriviaTimer();
    g.over = true;
    const today = todayKey();
    const net = Math.max(0, g.score - g.spent);
    const firstToday = state.triviaDate !== today;
    let added = 0;
    if (firstToday) { added = net; state.triviaPoints = (state.triviaPoints || 0) + net; state.triviaDate = today; }
    state.triviaLast = { date: today, net: net, correct: g.correct, total: g.items.length, maxCombo: g.maxCombo, hearts: g.hearts, spent: g.spent, added: added };
    state.triviaHistory = state.triviaHistory || [];
    state.triviaHistory.unshift({ date: today, net: net, correct: g.correct, total: g.items.length, maxCombo: g.maxCombo, hearts: g.hearts, added: added, at: Date.now() });
    if (state.triviaHistory.length > 10) state.triviaHistory = state.triviaHistory.slice(0, 10);
    saveState();
    updateHeader();
    cloudLogProgress({ mode: 'trivia', week_no: null, score: net, max_score: TRIVIA_MAX, wrong_ids: g.wrongIds });
    cloudPushStudent();
    refreshCloudClass();
    showTriviaResult(g, net, added, firstToday);
  }
  function showTriviaResult(g, net, added, firstToday) {
    $('triviaPlay').hidden = true;
    $('triviaHome').hidden = true;
    const res = $('triviaResult');
    res.hidden = false;
    const heartsLeft = Math.max(0, g.hearts);
    let html = '<div class="trivia-res-hero">' +
      '<div class="trr-kicker">DAILY TRIVIA RESULT · ' + todayKey() + '</div>' +
      '<div class="trr-score" id="triviaResultScore">' + net + '<small> pts</small></div>' +
      '<p class="trr-sub">' + g.correct + ' / ' + g.items.length + ' tamang sagot · ' + (firstToday ? ('+' + added + ' trivia points idinagdag') : 'Practice mode — hindi na nadadagdag sa points') + '</p>' +
    '</div>';
    html += '<div class="trivia-stats-row">' +
      '<div><b>' + g.maxCombo + '</b><span>Max combo 🔥</span></div>' +
      '<div><b>' + heartsLeft + ' / 3</b><span>Puso ❤️</span></div>' +
      '<div><b>-' + g.spent + '</b><span>Lifeline pts</span></div>' +
      '<div><b>' + (state.triviaPoints || 0) + '</b><span>Total trivia pts</span></div>' +
    '</div>';
    if (g.wrongLog.length) {
      html += '<div class="card"><div class="card-head"><h2>📘 Mga mali mo (' + g.wrongLog.length + ')</h2></div>';
      g.wrongLog.forEach(function (w) {
        html += '<div class="tr-wrong-item"><b>' + esc(w.q.q) + '</b>' +
          (w.your ? 'Sagot mo: ' + esc(w.your) + ' · ' : '') +
          '<span class="trw-ans">Tama: ' + esc(w.q.options[w.q.answer]) + '</span>' +
          '<span class="trw-ex">' + esc(w.q.explain) + '</span></div>';
      });
      html += '</div>';
    }
    html += '<div class="result-actions">' +
      '<button type="button" class="btn btn-primary btn-lg btn-block" id="triviaAnotherBtn">' + (firstToday ? '🔁 Mag-practice ulit' : '🔁 Maglaro ulit') + '</button>' +
      '<button type="button" class="btn btn-ghost btn-block" id="triviaBackHomeBtn" style="margin-top:6px">← Bumalik sa Trivia home</button>' +
    '</div>';
    res.innerHTML = html;
    window.scrollTo(0, 0);
    if (added > 0) showToast('🎮 +' + added + ' trivia points!');
  }

  /* ============================================================
     UBT MOCK EXAM · v6.1
     - Full 40 (Reading 1–20 → Listening 21–40) · 50:00
     - Weekly Mini 10 (Reading 1–5 + Listening 21–25) · 12:30
     - Weak-only retry
     Official scoring: 100 pts (2.5 pts/item in 40) + 200-pt conversion.
     Pass floor: Manufacturing 60/100 (=120/200) · Other industries 45/100 (=90/200)
     ============================================================ */
  let examTimerId = null;
  let examAudioToken = 0;
  let examAudioEl = null;
  let examAudioTimer = null;
  let examAudioPlaying = false;

  function clearExamTimer() {
    if (examTimerId) { clearInterval(examTimerId); examTimerId = null; }
  }
  function stopExamAudio() {
    examAudioToken++;
    examAudioPlaying = false;
    if (examAudioTimer) { clearTimeout(examAudioTimer); examAudioTimer = null; }
    if (examAudioEl) { try { examAudioEl.pause(); } catch (e) { /* noop */ } examAudioEl = null; }
    if (sharedAudio) { try { sharedAudio.pause(); } catch (e) { /* noop */ } }
    document.querySelectorAll('#examQuestion .option.is-speaking').forEach(function (el) { el.classList.remove('is-speaking'); });
    document.querySelectorAll('[data-exam-seq].is-playing').forEach(function (el) { el.classList.remove('is-playing'); });
    updateExamNavState();
    updateExamAudioUi();
  }
  function examLockedBack(d, q) {
    return !!(d && (d.mode === 'full40' || d.mode === 'mini') && q && q.kind === 'listening');
  }
  function updateExamNavState() {
    const d = state && state.examDraft;
    if (!d || !$('examPlay') || $('examPlay').hidden) return;
    const q = QUESTIONS[d.qids[d.idx]];
    const lockedBack = examLockedBack(d, q);
    const prev = $('examPrevBtn'), next = $('examNextBtn');
    if (prev) {
      prev.disabled = d.idx === 0 || lockedBack || examAudioPlaying;
      prev.textContent = lockedBack ? '🔒 Naka-lock sa reading' : '← Balik';
    }
    if (next) {
      next.disabled = examAudioPlaying;
      const nextQ = d.idx < d.total - 1 ? QUESTIONS[d.qids[d.idx + 1]] : null;
      if (d.idx === d.total - 1) next.textContent = 'Isumite ang sagot ✓';
      else if (q && q.kind === 'reading' && nextQ && nextQ.kind === 'listening') next.textContent = '🎧 Simulan ang pakikinig →';
      else next.textContent = 'Susunod →';
    }
    const dots = $('examDots');
    if (dots) dots.classList.toggle('is-many', d.total > 20);
  }
  function startExamTimer() {
    clearExamTimer();
    examTimerId = setInterval(function () {
      if (!state || !state.examDraft || $('examPlay').hidden) { clearExamTimer(); return; }
      const d = state.examDraft;
      d.remaining = Math.max(0, d.remaining - 1);
      const t = $('examTimer');
      if (t) {
        t.textContent = '⏱ ' + fmtTime(d.remaining);
        t.classList.toggle('is-low', d.remaining <= 60);
      }
      if (d.remaining % 2 === 0 || d.remaining <= 5) saveState();
      if (d.remaining <= 0) {
        clearExamTimer();
        submitExam(true);
      }
    }, 1000);
  }
  function renderExamIntro() {
    $('examIntro').hidden = false;
    $('examPlay').hidden = true;
    $('examResult').hidden = true;
    const d = state.examDraft;
    $('examResumeBtn').hidden = !d;
    if (d) $('examResumeBtn').textContent = '⏸ Ituloy ang exam (' + (d.idx + 1) + ' / ' + d.total + ' · ' + modeLabel(d.mode) + ')';
    const hist = state.examHistory.slice(-6).reverse();
    $('examIntroHistory').textContent = hist.length
      ? ('Huling score: ' + entry100(hist[0]) + ' / 100 (' + entry200(hist[0]) + ' / 200) · ' + hist.length + ' recent attempt' + (hist.length > 1 ? 's' : ''))
      : 'Wala pang attempt. Simulan ang Full 40 (50:00) o ang Mini 10 (12:30)!';
    let html = '';
    if (state.lastExamResult) {
      html += '<button type="button" class="btn btn-ghost btn-block" id="examLastResultBtn" style="margin-top:8px">📊 Tingnan ang huling resulta (' + entry100(state.lastExamResult) + '/100 · ' + entry200(state.lastExamResult) + '/200)</button>';
    }
    if (hist.length) {
      html += '<div class="exam-history-mini">' + hist.map(function (h) {
        const s100 = entry100(h), s200 = entry200(h);
        return '<div class="eh-row"><span>' + h.date + ' · ' + h.correct + '/' + h.total + ' · ' + modeLabel(h.mode) + '</span><b class="' + (s100 >= PASS_MANUF ? 'is-pass' : (s100 >= PASS_OTHER ? 'is-pass-other' : 'is-fail')) + '">' + s100 + '/100 · ' + s200 + '/200</b></div>';
      }).join('') + '</div>';
    }
    $('examHistoryBox').innerHTML = html;
    renderHallOfFame();
    renderLiveSession();
    if ($('tab-exam').classList.contains('is-active')) startLiveSessionTimer();
  }
  function startExam(mode, entry) {
    if (!state) return;
    let qids;
    let seconds;
    let examMode = mode;
    if (mode === 'weak') {
      const src = entry || state.lastExamResult;
      if (!src || !src.qids) { showToast('Wala pang exam result.'); return; }
      qids = src.qids.filter(function (qid) { return src.answers[qid] !== QUESTIONS[qid].answer; });
      if (!qids.length) { showToast('Walang mali — perfect ka na! 🎉'); return; }
      seconds = Math.max(120, Math.round(qids.length * 75));
    } else if (mode === 'mini') {
      qids = EXAM_MINI_IDS.slice();
      seconds = EXAM_MINI_SECONDS;
    } else {
      examMode = 'full40';
      qids = EXAM_FULL_IDS.slice();
      seconds = EXAM_FULL_SECONDS;
    }
    const orders = {};
    const answers = {};
    qids.forEach(function (qid) {
      orders[qid] = QUESTIONS[qid].options.map(function (_, i) { return i; });
      answers[qid] = null;
    });
    stopExamAudio();
    state.examDraft = { mode: examMode, qids: qids, total: qids.length, orders: orders, answers: answers, idx: 0, remaining: seconds, totalSeconds: seconds, plays: {}, startedAt: Date.now() };
    saveState();
    showExamPlay();
    window.scrollTo(0, 0);
  }
  function showExamPlay() {
    $('examIntro').hidden = true;
    $('examResult').hidden = true;
    $('examPlay').hidden = false;
    stopLiveSessionTimer();
    renderExamIdentity();
    applyExamFont();
    renderExamQuestion();
    startExamTimer();
  }
  function renderExamQuestion() {
    const d = state && state.examDraft;
    if (!d) return;
    stopExamAudio();
    const qid = d.qids[d.idx];
    const q = QUESTIONS[qid];
    const timer = $('examTimer');
    timer.textContent = '⏱ ' + fmtTime(d.remaining);
    timer.classList.toggle('is-low', d.remaining <= 60);
    $('examProgress').textContent = (d.idx + 1) + ' / ' + d.total;
    $('examBarMode').textContent = d.mode === 'weak' ? 'WEAK ONLY' : (d.mode === 'mini' ? 'MINI 10 · 12:30' : 'FULL 40 · 50:00');
    let dots = '';
    d.qids.forEach(function (id, i) {
      const answered = d.answers[id] != null;
      const kind = QUESTIONS[id].kind === 'listening' ? 'listening' : 'reading';
      dots += '<span class="exam-dot ' + kind + (i === d.idx ? ' is-now' : (answered ? ' is-done' : '')) + '"></span>';
    });
    $('examDots').innerHTML = dots;
    $('examDots').classList.toggle('is-many', d.total > 20);
    const isList = q.kind === 'listening';
    const hasOptAudio = !!(q.optionAudio && q.optionAudio.length === 4);
    const optClass = (q.optionImages ? ' is-pics' : '') + (q.hideOptionText ? ' is-audio-opts' : '');
    let html = '';
    html += '<div class="exam-q-top">' +
      '<span class="exam-q-no">No. ' + (q.num || (d.idx + 1)) + '</span>' +
      '<span class="exam-kind ' + (isList ? 'listening' : 'reading') + '">' + (isList ? '🎧 듣기 · LISTENING' : '📖 읽기 · READING') + '</span>' +
      '<span class="exam-q-cat">' + esc(q.cat) + '</span></div>';
    html += '<h2 class="exam-prompt">' + q.promptTl + '</h2>';
    html += '<p class="exam-prompt-en">' + q.promptEn + '</p>';
    if (q.passage) html += '<div class="exam-passage">' + q.passage + '</div>';
    if (q.image) html += '<img class="exam-q-img" src="' + q.image + '" alt="illustration">';
    if (isList) {
      html += '<div class="exam-audio-box"><button type="button" class="exam-audio-btn" data-exam-play>🔊 Pakinggan</button><span class="exam-audio-left" data-exam-left></span>';
      if (hasOptAudio) html += '<p class="exam-audio-hint">🎧 Ang tanong at ang apat na pagpipilian (①~④) ay babasahin isa-isa. Isang pindot = isang buong play.</p>';
      html += '</div>';
    }
    html += '<div class="options' + optClass + '">';
    d.orders[qid].forEach(function (oi, k) {
      const sel = d.answers[qid] === oi;
      let body;
      if (q.optionImages) body = '<img class="opt-img" src="' + q.optionImages[oi] + '" alt="pagpipilian ' + (k + 1) + '">';
      else if (q.hideOptionText) body = '<span class="opt-audio-only">🔊 Pakinggan ang pagpipilian ' + '①②③④'[k] + '</span>';
      else body = '<span>' + q.options[oi] + '</span>';
      html += '<button type="button" class="option' + (sel ? ' is-selected' : '') + (q.hideOptionText ? ' is-audio-only' : '') + '" data-exam-opt="' + oi + '"><span class="opt-key">' + '①②③④'[k] + '</span>' + body + '</button>';
    });
    html += '</div>';
    $('examQuestion').innerHTML = html;
    $('examWarn').hidden = true;
    const nextQ = d.idx < d.total - 1 ? QUESTIONS[d.qids[d.idx + 1]] : null;
    if (!isList && nextQ && nextQ.kind === 'listening' && (d.mode === 'full40' || d.mode === 'mini')) {
      $('examWarn').hidden = false;
      $('examWarn').textContent = '⚠️ Kapag lumipat ka sa listening, hindi na makakabalik sa reading (tulad ng totoong UBT).';
    }
    if (examLockedBack(d, q)) {
      $('examWarn').hidden = false;
      $('examWarn').textContent = '🔒 Listening section — naka-lock na ang reading part.';
    }
    updateExamNavState();
    updateExamAudioUi();
  }
  function updateExamAudioUi() {
    const d = state && state.examDraft;
    if (!d) return;
    const qid = d.qids[d.idx];
    const btn = document.querySelector('#examQuestion [data-exam-play]');
    const leftEl = document.querySelector('#examQuestion [data-exam-left]');
    if (!btn || !leftEl) return;
    const used = d.plays[qid] || 0;
    const left = Math.max(0, 2 - used);
    if (examAudioPlaying) {
      btn.disabled = true;
      btn.textContent = '🔊 Tumutugtog…';
    } else if (left <= 0) {
      btn.disabled = true;
      btn.textContent = '✅ Replay tapos (2 / 2)';
    } else {
      btn.disabled = false;
      btn.textContent = '🔊 Pakinggan (' + (used + 1) + ' / 2)';
    }
    leftEl.textContent = left > 0
      ? ('Pwede pang pakinggan: ' + left + ' / 2')
      : 'Wala nang play — 2 beses lang sa exam mode. (Script: pagkatapos i-submit)';
  }
  /* Play the question track, then (29–33 type) each ①~④ choice track in order. */
  function playListeningSequence(qid, rate, opts) {
    opts = opts || {};
    const q = QUESTIONS[qid];
    if (!q || !q.audioKey) return;
    const token = ++examAudioToken;
    if (examAudioTimer) { clearTimeout(examAudioTimer); examAudioTimer = null; }
    if (examAudioEl) { try { examAudioEl.pause(); } catch (e) { /* noop */ } examAudioEl = null; }
    if (sharedAudio) { try { sharedAudio.pause(); } catch (e) { /* noop */ } }
    const tracks = [{ key: q.audioKey, opt: null }];
    if (q.optionAudio && q.optionAudio.length) {
      q.optionAudio.forEach(function (k, i) { tracks.push({ key: k, opt: i }); });
    }
    if (!opts.review) {
      examAudioPlaying = true;
      updateExamNavState();
      updateExamAudioUi();
    }
    if (opts.btn) opts.btn.classList.add('is-playing');
    function clearHighlight() {
      document.querySelectorAll('#examQuestion .option.is-speaking').forEach(function (el) { el.classList.remove('is-speaking'); });
    }
    function finish() {
      clearHighlight();
      if (examAudioPlaying) { examAudioPlaying = false; updateExamNavState(); updateExamAudioUi(); }
      if (opts.btn) opts.btn.classList.remove('is-playing');
    }
    function playAt(i) {
      if (token !== examAudioToken) return;
      if (i >= tracks.length) { finish(); return; }
      const tr = tracks[i];
      clearHighlight();
      if (tr.opt != null) {
        const ob = document.querySelector('#examQuestion .option[data-exam-opt="' + tr.opt + '"]');
        if (ob) ob.classList.add('is-speaking');
      }
      const a = new Audio('demo-assets/audio/' + tr.key + '.mp3');
      try { a.playbackRate = rate || 1; } catch (e) { /* noop */ }
      examAudioEl = a;
      let advanced = false;
      function next() {
        if (advanced) return;
        advanced = true;
        if (token !== examAudioToken) return;
        examAudioTimer = setTimeout(function () { playAt(i + 1); }, 420);
      }
      a.addEventListener('ended', next);
      a.addEventListener('error', next);
      const p = a.play();
      if (p && p.catch) p.catch(function () { next(); });
    }
    playAt(0);
  }
  function submitExam(auto) {
    const d = state && state.examDraft;
    if (!d) return;
    clearExamTimer();
    stopExamAudio();
    let correct = 0;
    const wrong = [];
    d.qids.forEach(function (qid) {
      const q = QUESTIONS[qid];
      const a = d.answers[qid];
      if (a === q.answer) correct++;
      else wrong.push({ qid: qid, a: a });
    });
    const total = d.total;
    const s100 = score100Of(correct, total);
    const s200 = s100 * 2;
    const weakMap = {};
    wrong.forEach(function (w) {
      const cat = QUESTIONS[w.qid].cat;
      weakMap[cat] = (weakMap[cat] || 0) + 1;
    });
    const weak = Object.keys(weakMap).map(function (cat) { return { cat: cat, count: weakMap[cat] }; }).sort(function (a, b) { return b.count - a.count; });
    const entry = {
      id: 'ex-' + Date.now(),
      date: todayKey(),
      iso: new Date().toISOString(),
      score: s200, score100: s100, score200: s200, correct: correct, total: total, mode: d.mode,
      qids: d.qids.slice(), answers: Object.assign({}, d.answers), weak: weak, auto: !!auto
    };
    wrong.forEach(function (w) {
      const q = QUESTIONS[w.qid];
      addWrong(w.qid, w.a == null ? '(walang sagot)' : q.options[w.a]);
    });
    const xpGain = correct * 5 + (s100 >= PASS_MANUF ? 20 : 0);
    state.xp += xpGain;
    state.examHistory.push({ date: entry.date, iso: entry.iso, score: s200, score100: s100, score200: s200, correct: correct, total: total, mode: d.mode, weak: weak });
    if (state.examHistory.length > 20) state.examHistory = state.examHistory.slice(-20);
    state.lastExamResult = entry;
    state.examDraft = null;
    saveState();
    updateHeader();
    updateReviewBadge();
    updateTodayStatus();
    /* v6.2: save to Supabase eps_progress (mode=exam, 100-point scale); v6.3: wait then refresh Hall of Fame */
    Promise.all([
      cloudLogProgress({ mode: 'exam', week_no: currentWeekNo(), score: s100, max_score: 100, wrong_ids: wrong.map(function (w) { return w.qid; }) }),
      cloudPushStudent()
    ]).then(function () { return refreshCloudClass(); });
    showExamResult(entry, xpGain);
  }
  function showExamResult(entry, xpGain) {
    $('examIntro').hidden = true;
    $('examPlay').hidden = true;
    $('examResult').hidden = false;
    $('examResult').innerHTML = renderExamResultHtml(entry);
    if (xpGain != null) showToast('📝 ' + entry100(entry) + ' / 100 (' + entry200(entry) + ' / 200) · +' + xpGain + ' XP');
    window.scrollTo(0, 0);
  }
  function scoreChartSvg(hist) {
    const pts = hist.slice(-8);
    const W = 320, H = 160, pl = 38, pr = 14, pt = 18, pb = 26;
    const iw = W - pl - pr, ih = H - pt - pb;
    const n = pts.length;
    function px(i) { return n === 1 ? pl + iw / 2 : pl + (i * iw / (n - 1)); }
    function py(s) { return pt + (1 - Math.min(200, Math.max(0, s)) / 200) * ih; }
    let s = '<svg class="chart-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Score growth chart">';
    [0, 90, 120, 200].forEach(function (v) {
      const yy = py(v);
      const strong = v === 120;
      s += '<line x1="' + pl + '" y1="' + yy + '" x2="' + (W - pr) + '" y2="' + yy + '" stroke="' + (strong ? '#FF8A8A' : (v === 90 ? '#FFB980' : '#E1EBE2')) + '" stroke-width="' + (strong ? 1.6 : 1) + '"' + (strong || v === 90 ? ' stroke-dasharray="4 4"' : '') + '/>';
      s += '<text x="' + (pl - 5) + '" y="' + (yy + 3) + '" text-anchor="end" font-size="8.5" font-weight="700" fill="' + (strong ? '#D93A3A' : (v === 90 ? '#C46A00' : '#8A9A92')) + '">' + v + '</text>';
    });
    if (n > 1) {
      const line = pts.map(function (p, i) { return (i ? 'L' : 'M') + px(i).toFixed(1) + ' ' + py(entry200(p)).toFixed(1); }).join(' ');
      s += '<path d="' + line + '" fill="none" stroke="#58CC02" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
      s += '<path d="' + line + ' L ' + px(n - 1).toFixed(1) + ' ' + py(0).toFixed(1) + ' L ' + px(0).toFixed(1) + ' ' + py(0).toFixed(1) + ' Z" fill="#58CC02" opacity=".1"/>';
    }
    pts.forEach(function (p, i) {
      const yv = entry200(p);
      const x = px(i), y = py(yv);
      s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="5" fill="#fff" stroke="#58CC02" stroke-width="3"/>';
      s += '<text x="' + x.toFixed(1) + '" y="' + (y - 9).toFixed(1) + '" text-anchor="middle" font-size="9.5" font-weight="900" fill="#1F2D27">' + yv + '</text>';
      s += '<text x="' + x.toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="8.5" font-weight="700" fill="#8A9A92">#' + (i + 1) + '</text>';
    });
    s += '</svg>';
    if (n === 1) s += '<p class="sub" style="margin-top:4px">Unang exam — dito mo makikita ang pag-angat mo sa susunod na attempt.</p>';
    return s;
  }
  function renderExamResultHtml(entry) {
    const s100 = entry100(entry);
    const s200 = entry200(entry);
    const passM = s100 >= PASS_MANUF;
    const passO = s100 >= PASS_OTHER;
    const remainM = Math.max(0, PASS_MANUF - s100);
    const overM = s100 - PASS_MANUF;
    const is40 = entry.total === 40;
    const ptsLabel = is40 ? '2.5점/문항 · 40문항' : (entry.total === 10 ? '10점/문항 · 10문항' : '100점 환산');
    const verdict = passM
      ? '✅ PASADO — 제조업 하한 이상 (+' + overM + ')'
      : (passO ? '🟡 PASADO sa 그 외 업종 하한 45/100 — kulang sa 제조업 60/100' : '⚠️ Kulang pa ng ' + remainM + ' puntos sa 제조업 하한');
    let html = '';
    html += '<div class="result-hero ' + (passM ? 'is-pass' : (passO ? 'is-pass-other' : 'is-fail')) + '">' +
      '<div class="result-kicker">UBT MOCK EXAM RESULT · ' + modeLabel(entry.mode) + ' · ' + entry.date + '</div>' +
      '<div class="result-score">' + s100 + '<small> / 100</small></div>' +
      '<div class="result-score200">200점 환산 <b>' + s200 + ' / 200</b></div>' +
      '<span class="result-verdict">' + verdict + '</span>' +
      '<p class="result-sub">' + entry.correct + ' / ' + entry.total + ' tamang sagot · 100점 만점 (' + ptsLabel + ') · 200점 환산 ' + s200 + ' / 200' + (entry.auto ? ' · auto-submit (time up)' : '') + '</p>' +
    '</div>';
    html += '<div class="card pass-card">' +
      '<div class="pass-line-note">공식 합격 하한(일반 EPS-TOPIK) · <b>제조업 120 / 200 (60 / 100)</b> · 그 외 업종 <b>90 / 200 (45 / 100)</b></div>' +
      '<div class="pg-labels"><span>0</span><span>45 · 그 외</span><span>60 · 제조업</span><span>100</span></div>' +
      '<div class="pass-gauge">' +
        '<div class="pg-fill" style="width:' + Math.min(100, s100) + '%"></div>' +
        '<div class="pg-mark is-other" style="left:45%"><span>45</span></div>' +
        '<div class="pg-mark is-manuf" style="left:60%"><span>60</span></div>' +
      '</div>' +
      '<div class="pass-legend"><span><i class="pl-dot other"></i>그 외 업종 45 / 100 · 90 / 200</span><span><i class="pl-dot manuf"></i>제조업 60 / 100 · 120 / 200</span></div>' +
      '<p class="gauge-note ' + (passM ? 'is-pass' : (passO ? 'is-other-pass' : 'is-fail')) + '">' + (passM
        ? '🎉 Lampas ka sa 제조업 하한 60/100 (120/200) ng +' + overM + ' puntos. Tandaan: relative ranking — mas mataas, mas malaki ang tsansa.'
        : (passO
          ? '🟡 Pasado ka sa 45/100 (90/200) ng 그 외 업종, pero kulang pa ng ' + remainM + ' puntos sa 제조업 60/100 (120/200).'
          : '🎯 Kulang pa ng ' + remainM + ' puntos para sa 제조업 하한 60/100 (120/200) at ' + Math.max(0, PASS_OTHER - s100) + ' puntos sa 45/100 (90/200).')) + '</p>' +
    '</div>';
    html += '<div class="chart-card"><h3>📈 Pag-angat ng Score</h3><p class="sub">Bawat attempt · 200-point conversion · red line = 120 (제조업 60/100) · orange = 90 (그 외 45/100)</p>' + scoreChartSvg(state.examHistory) + '</div>';
    html += weakHtml(entry);
    html += '<div class="result-actions">' +
      (entry.correct < entry.total ? '<button type="button" class="btn btn-orange btn-lg" data-exam-weak>🎯 약점만 다시 풀기 (' + (entry.total - entry.correct) + ' tanong)</button>' : '') +
      '<div class="result-actions-row">' +
        '<button type="button" class="btn btn-primary" data-exam-retry>🔄 Full 40 ulit</button>' +
        '<button type="button" class="btn btn-ghost" data-exam-mini-retry>🗓️ Mini 10</button>' +
      '</div>' +
      '<button type="button" class="btn btn-ghost" data-go="review">🔁 Review basket</button>' +
    '</div>';
    html += '<div class="exam-review-card card"><h3>📘 오답 노트 · Paliwanag ng bawat tanong</h3>' +
      '<p class="sub" style="font-size:11px;color:var(--muted)">Bawat tanong: ✅ tamang sagot na may dahilan + 🪤 3 traps sa Tagalog/English. Sa pakikinig: pindutin ang 🐢 0.8x para mabagal na pakikinig at buksan ang script.</p>';
    entry.qids.forEach(function (qid, i) {
      const q = QUESTIONS[qid];
      const a = entry.answers[qid];
      const ok = a === q.answer;
      html += '<div class="er-item ' + (ok ? 'is-right' : 'is-wrong') + '">' +
        '<div class="er-head"><span class="er-num">' + (q.num || (i + 1)) + '</span><span class="exam-kind ' + (q.kind === 'listening' ? 'listening' : 'reading') + '">' + (q.kind === 'listening' ? '🎧 듣기' : '📖 읽기') + '</span><span class="exam-q-cat">' + esc(q.cat) + '</span></div>' +
        '<p class="er-prompt">' + q.promptTl + '</p>' +
        (q.passage ? '<div class="er-passage">' + q.passage + '</div>' : '') +
        (q.image ? '<img class="exam-q-img er-img" src="' + q.image + '" alt="">' : '') +
        '<div class="er-answers"><span class="er-your">Sagot mo: ' + optDisplay(q, a) + '</span><span class="er-correct">Tama: ' + optDisplay(q, q.answer) + '</span></div>';
      if (q.kind === 'listening') {
        html += '<div class="er-script"><b>🎧 ' + esc(q.scriptKo || '').replace(/\n/g, '<br>') + '</b>' +
          '<span>' + esc(q.scriptTl || '') + '</span>' +
          (q.scriptEn ? '<span class="er-script-en">' + esc(q.scriptEn) + '</span>' : '') + '</div>' +
          '<div class="er-audio-row">' +
            '<button type="button" class="spk-btn spk-mini" data-exam-seq="' + qid + '" data-rate="1">' + (q.optionAudio && q.optionAudio.length ? '🔊 Pakinggan (tanong + ①~④)' : '🔊 Pakinggan') + '</button>' +
            '<button type="button" class="slow-btn" data-exam-seq="' + qid + '" data-rate="0.8">🐢 0.8x mabagal</button>' +
          '</div>';
      }
      html += '<p class="er-explain">' + (ok ? '✅ ' : '❌ ') + '<b>정답 근거:</b> ' + q.explainTl + '</p>' +
        '<p class="er-explain-en">' + q.explainEn + '</p>';
      html += trapsHtml(q);
      if (!ok) html += teacherBubble(q.explainTl, q.explainEn);
      html += '</div>';
    });
    html += '</div>';
    return html;
  }
  function weakHtml(entry) {
    if (!entry.weak || !entry.weak.length) {
      return '<div class="weak-card"><h3>🎯 Weak Types TOP 3</h3><p class="sub">Walang mali sa exam na ito — perfect! 🎉</p></div>';
    }
    const max = entry.weak[0].count;
    let html = '<div class="weak-card"><h3>🎯 Weak Types TOP 3</h3><p class="sub">Batay sa mga mali mo sa exam na ito · official type names</p>';
    entry.weak.slice(0, 3).forEach(function (w, i) {
      html += '<div class="weak-row"><span class="weak-rank">' + (i + 1) + '</span>' +
        '<div class="weak-body"><div class="weak-label"><span>' + esc(w.cat) + '</span><small>' + w.count + ' mali</small></div>' +
        '<div class="weak-bar"><i style="width:' + Math.round(w.count / max * 100) + '%"></i></div></div></div>';
    });
    html += '</div>';
    return html;
  }

  /* ============================================================
     v6.3 · EXAM IDENTIFICATION (Application No. / Seat No.) + A-/A+ TEXT SIZE
     Deterministic per student code → pareho sa bawat exam attempt.
     ============================================================ */
  function hash32(str) {
    let h = 2166136261;
    const s = String(str || 'GUEST');
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function examIdentity(code) {
    const h = hash32('EPS63|' + (code || 'GUEST'));
    const appNo = '2026-' + String((h % 900000) + 100000);
    const seat = ((Math.floor(h / 37)) % 40) + 1;
    return { appNo: appNo, seat: seat };
  }
  function examFontStep() {
    return (state && state.examFont >= 1 && state.examFont <= 3) ? state.examFont : 2;
  }
  function applyExamFont() {
    const play = $('examPlay');
    if (!play) return;
    const step = examFontStep();
    play.classList.toggle('exam-fs-1', step === 1);
    play.classList.toggle('exam-fs-2', step === 2);
    play.classList.toggle('exam-fs-3', step === 3);
    play.dataset.examFont = String(step);
    const lvl = $('examFontLvl');
    if (lvl) lvl.textContent = step + '/3';
    const minus = $('examFontMinus'), plus = $('examFontPlus');
    if (minus) minus.disabled = step <= 1;
    if (plus) plus.disabled = step >= 3;
  }
  function changeExamFont(delta) {
    if (!state) return;
    const cur = examFontStep();
    const next = Math.min(3, Math.max(1, cur + delta));
    if (next === cur) return;
    state.examFont = next;
    saveState();
    applyExamFont();
    showToast('🔎 Text size ' + next + '/3 · ' + (next === 1 ? 'Maliit' : (next === 2 ? 'Katamtaman' : 'Malaki')));
  }
  function renderExamIdentity() {
    if (!state) return;
    const idn = examIdentity(state.code);
    const a = $('examAppNo'), s = $('examSeatNo');
    if (a) a.textContent = idn.appNo;
    if (s) s.textContent = String(idn.seat).padStart(2, '0') + ' / 40';
  }

  /* ============================================================
     v6.3 · DAILY LIVE SESSION — PHT schedule + live countdown
     PHT = UTC+8 (walang DST). Naka-align sa messenger routine (KST):
       08:30 AM PHT = 09:30 KST · morning message
       08:00 PM PHT = 09:00 KST · evening UBT message
     Bukas ang room nang 50 minuto (haba ng Full 40).
     ============================================================ */
  const PHT_OFFSET_MS = 8 * 3600 * 1000;
  const LIVE_ROOM_MINUTES = 50;
  const LIVE_SESSIONS = [
    { id: 'morning', emoji: '🌅', name: 'Morning Room', h: 8, m: 30, pht: '08:30 AM PHT', kst: '09:30 KST', note: 'Sabay ng morning message (09:30 KST)' },
    { id: 'evening', emoji: '🌙', name: 'Evening Room', h: 20, m: 0, pht: '08:00 PM PHT', kst: '09:00 KST', note: 'Sabay ng evening UBT message (21:00 KST)' }
  ];
  let liveSessionTimer = null;

  function phtParts(ms) {
    const d = new Date(ms + PHT_OFFSET_MS);
    return { y: d.getUTCFullYear(), mo: d.getUTCMonth(), d: d.getUTCDate(), h: d.getUTCHours(), mi: d.getUTCMinutes(), s: d.getUTCSeconds() };
  }
  function phtDateKeyOf(ms) {
    const p = phtParts(ms);
    return p.y + '-' + String(p.mo + 1).padStart(2, '0') + '-' + String(p.d).padStart(2, '0');
  }
  function phtDateLabel(ms) {
    const p = phtParts(ms);
    return MONTHS_TL[p.mo] + ' ' + p.d + ', ' + p.y;
  }
  function phtTimeLabel(ms) {
    const p = phtParts(ms);
    const h12 = ((p.h + 11) % 12) + 1;
    return (h12 < 10 ? '0' : '') + h12 + ':' + String(p.mi).padStart(2, '0') + ':' + String(p.s).padStart(2, '0') + ' ' + (p.h < 12 ? 'AM' : 'PM');
  }
  function fmtHms(sec) {
    sec = Math.max(0, Math.floor(sec));
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }
  function liveSessionState(nowMs) {
    nowMs = nowMs == null ? Date.now() : nowMs;
    const p = phtParts(nowMs);
    let open = null, next = null;
    LIVE_SESSIONS.forEach(function (s) {
      [0, 1].forEach(function (dayOff) {
        const start = Date.UTC(p.y, p.mo, p.d + dayOff, s.h, s.m, 0) - PHT_OFFSET_MS;
        const end = start + LIVE_ROOM_MINUTES * 60000;
        if (nowMs >= start && nowMs < end) {
          if (!open) open = { s: s, start: start, end: end };
        } else if (start > nowMs && (!next || start < next.start)) {
          next = { s: s, start: start };
        }
      });
    });
    return { now: nowMs, open: open, next: next };
  }
  function liveSessionKey(st) {
    return st.open ? ('open:' + st.open.s.id) : (st.next ? ('next:' + st.next.s.id + ':' + st.next.start) : 'none');
  }
  function renderLiveSession() {
    const host = $('liveSessionCard');
    if (!host) return;
    const st = liveSessionState();
    host.dataset.lsKey = liveSessionKey(st);
    let html = '<div class="ls-head">' +
      '<span class="ls-kicker">🔴 DAILY LIVE SESSION · PHT (UTC+8)</span>' +
      '<span class="ls-clock" id="lsClock">' + phtDateLabel(st.now) + ' · ' + phtTimeLabel(st.now) + '</span></div>';
    if (st.open) {
      const left = Math.floor((st.open.end - st.now) / 1000);
      html += '<div class="ls-now is-open"><span class="ls-now-ic">' + st.open.s.emoji + '</span><div><b class="ls-now-txt" id="lsCount">🟢 ROOM OPEN NOW</b>' +
        '<span class="ls-now-sub" id="lsSub">' + st.open.s.name + ' · closing in ' + fmtHms(left) + '</span></div></div>';
      html += '<button type="button" class="btn btn-primary btn-lg btn-block" data-ls-start>🎯 Sumali sa Live Room — Full 40 (50:00)</button>';
    } else if (st.next) {
      const left = Math.floor((st.next.start - st.now) / 1000);
      html += '<div class="ls-now"><span class="ls-now-ic">⏳</span><div><b class="ls-now-txt" id="lsCount">Opens in ' + fmtHms(left) + '</b>' +
        '<span class="ls-now-sub" id="lsSub">Next: ' + st.next.s.emoji + ' ' + st.next.s.name + ' · ' + st.next.s.pht + ' (' + st.next.s.kst + ')</span></div></div>';
    }
    html += '<div class="ls-sched">' + LIVE_SESSIONS.map(function (s) {
      const isOpen = st.open && st.open.s.id === s.id;
      const isNext = st.next && st.next.s.id === s.id;
      return '<div class="ls-row' + (isOpen ? ' is-open' : '') + (isNext ? ' is-next' : '') + '">' +
        '<span class="ls-emoji" aria-hidden="true">' + s.emoji + '</span>' +
        '<div class="ls-info"><b>' + s.name + (isOpen ? ' <i class="ls-tag is-open">OPEN NOW</i>' : (isNext ? ' <i class="ls-tag">NEXT</i>' : '')) + '</b><small>' + s.note + '</small></div>' +
        '<span class="ls-time">' + s.pht + '<small>' + s.kst + '</small></span></div>';
    }).join('') + '</div>';
    html += '<p class="ls-note">🕊️ <b>Practice Anytime</b> — hindi kailangang maghintay ng room. Pwede ka pa ring mag-Full 40 o Mini 10 kahit kailan sa baba.</p>';
    host.innerHTML = html;
  }
  function tickLiveSession() {
    const host = $('liveSessionCard');
    if (!host) return;
    const st = liveSessionState();
    if (liveSessionKey(st) !== host.dataset.lsKey) { renderLiveSession(); return; }
    const clock = $('lsClock');
    if (clock) clock.textContent = phtDateLabel(st.now) + ' · ' + phtTimeLabel(st.now);
    const cnt = $('lsCount'), sub = $('lsSub');
    if (st.open) {
      const left = Math.floor((st.open.end - st.now) / 1000);
      if (cnt) cnt.textContent = '🟢 ROOM OPEN NOW';
      if (sub) sub.textContent = st.open.s.name + ' · closing in ' + fmtHms(left);
    } else if (st.next) {
      const left = Math.floor((st.next.start - st.now) / 1000);
      if (cnt) cnt.textContent = 'Opens in ' + fmtHms(left);
    }
  }
  function startLiveSessionTimer() {
    stopLiveSessionTimer();
    liveSessionTimer = setInterval(function () {
      const pane = $('tab-exam');
      if (!state || !pane || !pane.classList.contains('is-active') || $('examIntro').hidden) { stopLiveSessionTimer(); return; }
      tickLiveSession();
    }, 1000);
  }
  function stopLiveSessionTimer() {
    if (liveSessionTimer) { clearInterval(liveSessionTimer); liveSessionTimer = null; }
  }

  /* ============================================================
     v6.3 · HALL OF FAME — Global Mock Exam Ranking (all-time points)
     + Today's Top 3 (PHT day, masked names). Live: eps_students +
     eps_progress; offline/error → seeded class fallback.
     ============================================================ */
  const HOF_SEED = ROSTER.filter(function (r) { return r.name; }).map(function (r) {
    return {
      code: r.code || null, name: maskName(r.name), emoji: r.emoji || '🧑',
      examPts: r.score * 2 + r.prev, exams: 3, best: r.score,
      todayBest: r.score, todayExams: 1
    };
  });
  function hofSortCumulative(a, b) {
    if (b.examPts !== a.examPts) return b.examPts - a.examPts;
    if (b.exams !== a.exams) return b.exams - a.exams;
    if (a.me && !b.me) return -1;
    if (b.me && !a.me) return 1;
    return String(a.name).localeCompare(String(b.name));
  }
  function hofTodaySort(a, b) {
    if (b.todayBest !== a.todayBest) return b.todayBest - a.todayBest;
    if (b.todayExams !== a.todayExams) return b.todayExams - a.todayExams;
    if (b.examPts !== a.examPts) return b.examPts - a.examPts;
    return String(a.name).localeCompare(String(b.name));
  }
  function hallOfFameData() {
    const nowMs = Date.now();
    const todayPht = phtDateKeyOf(nowMs);
    if (cloudReady()) {
      const students = cloudClass.students.filter(function (s) { return s.class_group !== 'Teacher'; });
      const byCode = {};
      students.forEach(function (s) {
        byCode[s.student_code] = {
          code: s.student_code, name: maskName(s.display_name || s.student_code),
          emoji: personEmoji(s.class_group), examPts: 0, exams: 0, best: 0,
          todayBest: 0, todayExams: 0, me: !!(state && state.code === s.student_code)
        };
      });
      (cloudClass.progress || []).forEach(function (p) {
        if (p.mode !== 'exam') return;
        const st = byCode[p.student_code];
        if (!st) return;
        const max = p.max_score || 100;
        const s100 = Math.max(0, Math.min(100, Math.round((p.score || 0) / max * 100)));
        st.exams += 1;
        st.examPts += s100;
        if (s100 > st.best) st.best = s100;
        if (p.created_at && phtDateKeyOf(new Date(p.created_at).getTime()) === todayPht) {
          st.todayExams += 1;
          if (s100 > st.todayBest) st.todayBest = s100;
        }
      });
      const all = Object.keys(byCode).map(function (k) { return byCode[k]; });
      const today = all.filter(function (s) { return s.todayExams > 0; }).sort(hofTodaySort).slice(0, 3);
      const list = all.slice().sort(hofSortCumulative);
      const me = all.find(function (s) { return s.me; }) || null;
      return { live: true, today: today, list: list, me: me, todayPht: todayPht, at: cloudClass.at };
    }
    /* offline fallback — seeded class + local exam history */
    const list = HOF_SEED.map(function (s) {
      return Object.assign({}, s, { me: !!(state && s.code && s.code === state.code) });
    });
    let me = list.find(function (s) { return s.me; }) || null;
    if (state) {
      const localExams = state.examHistory || [];
      const localToday = todayKey();
      const localPts = localExams.reduce(function (acc, e) { return acc + entry100(e); }, 0);
      const todays = localExams.filter(function (e) { return e.date === localToday; });
      const localTodayBest = todays.reduce(function (m, e) { return Math.max(m, entry100(e)); }, 0);
      if (!me && state.role !== 'teacher') {
        me = { code: state.code, name: maskName(state.name) || state.name, emoji: state.emoji || '🦊', examPts: 0, exams: 0, best: 0, todayBest: 0, todayExams: 0, me: true };
        list.push(me);
      }
      if (me) {
        me.examPts = localPts; me.exams = localExams.length;
        me.best = localExams.reduce(function (m, e) { return Math.max(m, entry100(e)); }, 0);
        me.todayBest = localTodayBest; me.todayExams = todays.length;
      }
    }
    const today = list.filter(function (s) { return s.todayExams > 0; }).sort(hofTodaySort).slice(0, 3);
    list.sort(hofSortCumulative);
    return { live: false, today: today, list: list, me: me, todayPht: todayPht, at: null };
  }
  function hofTodayHtml(hof) {
    const medals = ['🥇', '🥈', '🥉'];
    let html = '<div class="hof-podium">';
    for (let i = 0; i < 3; i++) {
      const s = hof.today[i];
      if (s) {
        html += '<div class="hof-pod is-' + (i + 1) + (s.me ? ' is-me' : '') + '">' +
          '<span class="hof-medal" aria-hidden="true">' + medals[i] + '</span>' +
          '<b class="hof-pod-name">' + esc(s.name) + (s.me ? ' <i class="me-chip">Ikaw</i>' : '') + '</b>' +
          '<span class="hof-pod-score">' + s.todayBest + '<small>/100</small></span>' +
          '<span class="hof-badge">🏅 ' + s.examPts + ' pts</span>' +
        '</div>';
      } else {
        html += '<div class="hof-pod is-empty">' +
          '<span class="hof-medal" aria-hidden="true">' + medals[i] + '</span>' +
          '<b class="hof-pod-name">Bukas pa</b>' +
          '<span class="hof-pod-score">—</span>' +
          '<span class="hof-badge">Kumuha ng exam!</span>' +
        '</div>';
      }
    }
    html += '</div>';
    return html;
  }
  function hofRowHtml(s, idx) {
    return '<div class="hof-row' + (s.me ? ' is-me' : '') + '">' +
      '<span class="hof-pos">' + (idx < 3 ? ['🥇', '🥈', '🥉'][idx] : (idx + 1)) + '</span>' +
      '<span class="hof-ava" aria-hidden="true">' + s.emoji + '</span>' +
      '<div class="hof-info"><b>' + esc(s.name) + (s.me ? ' <i class="me-chip">Ikaw</i>' : '') + '</b>' +
        '<span>' + s.exams + ' exam' + (s.exams === 1 ? '' : 's') + ' · best ' + s.best + '/100' + (s.todayExams ? ' · 🟢 today ' + s.todayBest : '') + '</span></div>' +
      '<span class="hof-pts">🏅 ' + s.examPts + '<small>pts</small></span>' +
    '</div>';
  }
  function hallOfFameHtml(compact) {
    const hof = hallOfFameData();
    const liveBadge = hof.live
      ? '<span class="hof-src is-live">🟢 LIVE · Supabase</span>'
      : '<span class="hof-src is-offline">🟡 Offline · seed fallback</span>';
    let html = '<div class="card hof-card' + (compact ? ' hof-compact' : '') + '">';
    html += '<div class="hof-head">' +
      '<div class="hof-head-l"><span class="hof-trophy" aria-hidden="true">🏆</span>' +
      '<div><h2>Hall of Fame</h2><p>Global Mock Exam Ranking · all-time mock test points</p></div></div>' +
      liveBadge + '</div>';
    html += '<div class="hof-sec-title">🌟 Today\'s Top 3 <small>· Ngayong araw · ' + phtDateLabel(Date.now()) + ' (PHT)</small></div>';
    html += hofTodayHtml(hof);
    if (!hof.today.length) html += '<p class="hof-empty">Wala pang exam ngayong araw (PHT) — ikaw ang mauna! 🚀</p>';
    if (compact) {
      html += '<div class="hof-foot">' +
        '<span class="hof-mine">' + (hof.me
          ? ('🎯 Aking mock exam points: <b>🏅 ' + hof.me.examPts + ' pts</b> · ' + hof.me.exams + ' exam' + (hof.me.exams === 1 ? '' : 's'))
          : '🎯 Mag-login ng student code para makita ang iyong mock exam points.') + '</span>' +
        '<button type="button" class="hof-more" data-go="ranking">Buong ranking →</button>' +
      '</div>';
    } else {
      html += '<div class="hof-sec-title">🌍 Global Cumulative Ranking <small>· lahat ng mock exam, hindi nagre-reset</small></div>';
      html += '<div class="hof-list">';
      hof.list.slice(0, 10).forEach(function (s, i) {
        html += hofRowHtml(s, i);
      });
      const myIdx = hof.me ? hof.list.findIndex(function (s) { return s.me; }) : -1;
      if (myIdx >= 10) {
        html += '<div class="hof-sep" aria-hidden="true">⋯</div>';
        html += hofRowHtml(hof.list[myIdx], myIdx);
      }
      html += '</div>';
      html += '<p class="hof-mine">' + (hof.me
        ? ('🎯 Aking mock exam points: <b>🏅 ' + hof.me.examPts + ' pts</b> · ' + hof.me.exams + ' exam' + (hof.me.exams === 1 ? '' : 's') + (hof.me.exams ? ' · best ' + hof.me.best + '/100' : ''))
        : '🎯 Mag-login ng student code para makita ang iyong mock exam points.') + '</p>';
      if (hof.list.length > 10) html += '<p class="hof-foot-note">Top 10 lang ang ipinapakita · ' + hof.list.length + ' mag-aaral sa global ranking</p>';
    }
    html += '</div>';
    return html;
  }
  function renderHallOfFame() {
    const eh = $('examHof'), rh = $('rankHof');
    if (eh) eh.innerHTML = hallOfFameHtml(true);
    if (rh) rh.innerHTML = hallOfFameHtml(false);
  }

  /* ============================================================
     RANKING (masked full class — kept from v5)
     ============================================================ */
  function cloudReady() { return !!(cloudClass && cloudClass.students && cloudClass.students.length); }
  function getCloudRanking() {
    const today = todayKey();
    const list = cloudClass.students.filter(function (s) { return s.class_group !== 'Teacher'; }).map(function (s) {
      return {
        code: s.student_code, name: maskName(s.display_name), xp: s.total_points || 0,
        streak: s.streak_days || 0, emoji: personEmoji(s.class_group), me: !!(state && s.student_code === state.code),
        trivia: s.trivia_points || 0, present: s.last_active_date === today
      };
    });
    if (state && state.role !== 'teacher' && !list.some(function (r) { return r.code === state.code; })) {
      list.push({ code: state.code, name: maskName(state.name) || state.name, xp: totalPoints(), streak: state.streak, emoji: state.emoji || '🦊', me: true, trivia: state.triviaPoints || 0 });
    }
    list.sort(function (a, b) {
      if (b.xp !== a.xp) return b.xp - a.xp;
      if (a.me && !b.me) return -1;
      if (b.me && !a.me) return 1;
      return 0;
    });
    return list;
  }
  function getRanking() {
    if (cloudReady()) return getCloudRanking();
    const all = CLASSMATES.map(function (c) {
      return { name: maskName(c.name), xp: c.xp, streak: c.streak, emoji: c.emoji };
    });
    all.push({ name: maskName(state.name) || state.name, xp: state.xp, streak: state.streak, emoji: state.emoji || '🦊', me: true });
    all.sort(function (a, b) {
      if (b.xp !== a.xp) return b.xp - a.xp;
      if (a.me && !b.me) return -1;
      if (b.me && !a.me) return 1;
      return 0;
    });
    return all;
  }
  function renderRanking() {
    if (!state) return;
    const live = cloudReady();
    const ranking = getRanking();
    const myPos = ranking.findIndex(function (r) { return r.me; }) + 1;
    const maxXp = ranking[0].xp || 1;
    const above = myPos > 1 ? ranking[myPos - 2] : null;
    const myXp = live ? totalPoints() : state.xp;
    const gap = above ? (above.xp - myXp) : 0;
    $('myRankBig').textContent = 'ika-' + myPos;
    $('myXpBig').textContent = live ? (myXp + ' pts') : (state.xp + ' XP');
    $('myGap').textContent = above ? (gap <= 0 ? 'tied — isang tanong lang!' : gap + (live ? ' pts' : ' XP')) : 'Nangunguna! 👑';
    $('rankCount').textContent = ranking.length + ' mag-aaral';
    const srcEl = $('rankSource');
    if (srcEl) {
      if (live) {
        const t = new Date(cloudClass.at || Date.now());
        srcEl.textContent = '🟢 LIVE · Supabase DB · ' + cloudClass.students.length + ' students · ' + String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0') + ' updated';
        srcEl.classList.add('is-ok');
      } else if (cloudStatus === 'offline') {
        srcEl.textContent = '🟡 Offline — localStorage + demo class fallback';
        srcEl.classList.remove('is-ok');
      } else {
        srcEl.textContent = '⏳ Kumokonekta sa Supabase…';
        srcEl.classList.remove('is-ok');
      }
    }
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
          '<b>' + escapeRankName(r.name) + (r.me ? ' <i class="me-chip">Ikaw</i>' : '') + '</b>' +
          '<span>🔥 ' + r.streak + ' araw sunod-sunod' + (live && r.trivia != null ? ' · 🎮 ' + r.trivia + ' trivia' : '') + (live ? (r.present ? ' · 🟢 today' : '') : '') + '</span>' +
          '<div class="rank-bar"><i style="width:' + Math.max(6, Math.round(r.xp / maxXp * 100)) + '%"></i></div>' +
        '</div>' +
        '<span class="rank-xp">' + r.xp + '<small>' + (live ? 'pts' : 'XP') + '</small></span>' +
      '</div>';
    }).join('');
    if (myRankPrev && myPos < myRankPrev) {
      const meRow = $('rankList').querySelector('.rank-row.is-me');
      if (meRow) meRow.classList.add('is-up');
      showToast('🏆 Umangat ka sa ika-' + myPos + ' puwesto!');
    }
    myRankPrev = myPos;
    renderHallOfFame();
  }
  function escapeRankName(s) { return esc(s); }

  /* ============================================================
     TEACHER DASHBOARD
     ============================================================ */
  function personEmoji(batch) { return batch === 'Batch B' ? '🧑' : (batch === 'Teacher' ? '👨‍🏫' : '👩'); }
  function daysBetweenKeys(a, b) {
    if (!a || !b) return 999;
    return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 86400000);
  }
  function qidCat(qid) {
    if (QUESTIONS[qid] && QUESTIONS[qid].cat) return QUESTIONS[qid].cat;
    if (TRIVIA_BY_ID[qid] && TRIVIA_BY_ID[qid].cat) return TRIVIA_BY_ID[qid].cat;
    return null;
  }
  function cloudRosterView() {
    const today = todayKey();
    const students = (cloudClass.students || []).filter(function (s) { return s.class_group !== 'Teacher'; });
    const examsBy = {};
    (cloudClass.progress || []).forEach(function (p) {
      if (p.mode !== 'exam' || !p.max_score) return;
      (examsBy[p.student_code] = examsBy[p.student_code] || []).push(p);
    });
    const list = students.map(function (s) {
      const exams = (examsBy[s.student_code] || []).slice().sort(function (a, b) { return new Date(a.created_at) - new Date(b.created_at); });
      const last = exams[exams.length - 1], prev = exams[exams.length - 2];
      const sc = last ? Math.round((last.score || 0) / last.max_score * 100) : 0;
      const pv = prev ? Math.round((prev.score || 0) / prev.max_score * 100) : sc;
      let weak = '—';
      if (last && Array.isArray(last.wrong_ids) && last.wrong_ids.length) {
        const m = {};
        last.wrong_ids.forEach(function (q) { const c = qidCat(q) || '기타'; m[c] = (m[c] || 0) + 1; });
        weak = Object.keys(m).sort(function (a, b) { return m[b] - m[a]; })[0];
      }
      const present = s.last_active_date === today;
      const diff = daysBetweenKeys(s.last_active_date, today);
      const lastSeen = present ? 'Ngayon' : (!s.last_active_date ? 'Wala pa' : (diff === 1 ? 'Kahapon' : diff + ' araw ang nakalipas'));
      return {
        code: s.student_code, name: s.display_name, batch: s.class_group, emoji: personEmoji(s.class_group),
        present: present, lastSeen: lastSeen, score: sc, prev: pv, weak: weak,
        total: s.total_points || 0, triviaPts: s.trivia_points || 0, streak: s.streak_days || 0,
        live: !!(state && s.student_code === state.code)
      };
    });
    const me = list.find(function (r) { return r.code === state.code; });
    if (me) {
      me.present = true; me.lastSeen = 'Ngayon (live)'; me.live = true;
      if (state.lastExamResult) {
        me.score = entry100(state.lastExamResult);
        if (state.lastExamResult.weak && state.lastExamResult.weak[0]) me.weak = state.lastExamResult.weak[0].cat;
      }
    }
    return list;
  }
  function cloudTopWrongView() {
    const counts = {};
    (cloudClass.progress || []).forEach(function (p) {
      (Array.isArray(p.wrong_ids) ? p.wrong_ids : []).forEach(function (qid) {
        if (!QUESTIONS[qid]) return; /* clinic set needs a real question object */
        counts[qid] = (counts[qid] || 0) + 1;
      });
    });
    const arr = Object.keys(counts).map(function (qid) {
      const q = QUESTIONS[qid];
      const label = (q.num ? 'No. ' + q.num + ' · ' : '') + (q.cat || '문항');
      return { qid: qid, label: label, cat: q.cat || '실전 40문항', wrong: counts[qid] };
    });
    arr.sort(function (a, b) { return b.wrong - a.wrong; });
    return arr.length ? arr : TOP_WRONG.map(function (t) { return Object.assign({}, t); });
  }
  function cloudWeakList(batch) {
    const inBatch = {};
    (cloudClass.students || []).forEach(function (s) {
      if (batch === 'all' || s.class_group === 'Batch ' + batch) inBatch[s.student_code] = true;
    });
    const byCat = {}; let total = 0;
    (cloudClass.progress || []).forEach(function (p) {
      if (!inBatch[p.student_code]) return;
      (Array.isArray(p.wrong_ids) ? p.wrong_ids : []).forEach(function (q) {
        const c = qidCat(q); if (!c) return;
        byCat[c] = (byCat[c] || 0) + 1; total++;
      });
    });
    const arr = Object.keys(byCat).map(function (c) { return { cat: c, pct: total ? Math.round(byCat[c] / total * 100) : 0 }; })
      .sort(function (a, b) { return b.pct - a.pct; }).slice(0, 5);
    if (!arr.length) return WEAK_TYPES.ALL;
    return arr;
  }
  function rosterView() {
    if (cloudReady()) return cloudRosterView();
    const list = ROSTER.map(function (r) { return Object.assign({}, r); });
    const last = state.lastExamResult;
    const live = list.find(function (r) { return r.code && r.code === state.code; });
    if (live) {
      live.present = true;
      live.lastSeen = 'Ngayon (live)';
      live.live = true;
      if (last) {
        live.score = entry100(last);
        if (last.weak && last.weak[0]) live.weak = last.weak[0].cat;
      }
    } else if (state.role !== 'teacher' && state.role !== 'guest' && last) {
      const sc = entry100(last);
      list.push({ name: state.name, batch: state.batch === 'Batch B' ? 'Batch B' : 'Batch A', emoji: state.emoji || '🧑', present: true, lastSeen: 'Ngayon (live)', score: sc, prev: sc, weak: (last.weak && last.weak[0]) ? last.weak[0].cat : '—', live: true });
    }
    return list;
  }
  function topWrongView() {
    if (cloudReady()) return cloudTopWrongView();
    const arr = TOP_WRONG.map(function (t) { return Object.assign({}, t); });
    (state.wrong || []).forEach(function (w) {
      const hit = arr.find(function (t) { return t.qid && t.qid === w.qid; });
      if (hit) { hit.wrong += 1; hit.live = true; return; }
      const q = QUESTIONS[w.qid];
      if (!q || !q.cat) return;
      const byCat = arr.find(function (t) { return !t.qid && t.cat === q.cat; });
      if (byCat) { byCat.wrong += 1; byCat.live = true; }
    });
    arr.sort(function (a, b) { return b.wrong - a.wrong; });
    return arr;
  }
  function teacherWeakList(batch) {
    if (cloudReady()) return cloudWeakList(batch);
    if (batch === 'A') return WEAK_TYPES.A;
    if (batch === 'B') return WEAK_TYPES.B;
    return WEAK_TYPES.ALL;
  }
  function renderTeacher() {
    if (!state) return;
    const roster = rosterView();
    const f = teacherBatch === 'all' ? roster : roster.filter(function (r) { return r.batch === 'Batch ' + teacherBatch; });
    const present = f.filter(function (r) { return r.present; }).length;
    const absent = f.filter(function (r) { return !r.present; });
    const avg = Math.round(f.reduce(function (s, r) { return s + r.score; }, 0) / Math.max(1, f.length));
    const improver = f.slice().sort(function (a, b) { return (b.score - b.prev) - (a.score - a.prev); })[0];
    const topWrong = topWrongView();
    const maxWrong = topWrong[0] ? topWrong[0].wrong : 1;
    const weak = teacherWeakList(teacherBatch);
    const batchLabel = teacherBatch === 'all' ? 'Lahat (Batch A + B)' : 'Batch ' + teacherBatch;

    let html = '';
    const liveDb = cloudReady();
    html += '<div class="t-head"><div><h1>👩‍🏫 Teacher Dashboard</h1><p>반 관리 대시보드 · Batch A / Batch B · ' + (liveDb ? ('live mula sa <b>Supabase DB</b> (' + cloudClass.students.length + ' rows · ' + cloudClass.progress.length + ' records)') : 'live mula sa device na ito') + '</p></div>' +
      '<span class="demo-note" style="' + (liveDb ? 'background:var(--green)' : '') + '">' + (liveDb ? 'LIVE · SUPABASE' : (cloudStatus === 'offline' ? 'OFFLINE · DEMO' : 'DEMO DATA')) + '</span></div>';
    if (liveDb) {
      html += '<button type="button" class="btn btn-ghost btn-sm" id="teacherRefreshBtn" style="margin-bottom:8px">🔄 I-refresh ang Supabase data</button>';
    }
    html += '<div class="t-batch-chips">' +
      '<button type="button" class="t-chip' + (teacherBatch === 'all' ? ' is-active' : '') + '" data-teacher-batch="all">Lahat</button>' +
      '<button type="button" class="t-chip' + (teacherBatch === 'A' ? ' is-active' : '') + '" data-teacher-batch="A">Batch A</button>' +
      '<button type="button" class="t-chip' + (teacherBatch === 'B' ? ' is-active' : '') + '" data-teacher-batch="B">Batch B</button>' +
    '</div>';
    html += '<div class="t-summary">' +
      '<div class="t-stat is-blue"><b>' + f.length + '</b><span>Mag-aaral</span></div>' +
      '<div class="t-stat is-green"><b>' + present + ' / ' + f.length + '</b><span>Pumasok ngayon</span></div>' +
      '<div class="t-stat"><b>' + avg + '</b><span>Avg / 100 <i style="font-style:normal;font-weight:700;color:var(--muted)">(' + (avg * 2) + '/200)</i></span></div>' +
    '</div>';

    /* ===== Wrong-Answer Clinic Day (v6.1, strengthened) ===== */
    html += '<div class="t-card clinic-card" id="wrongClinicCard">' +
      '<div class="t-card-head"><h2>🏥 Wrong-Answer Clinic Day · 오답 클리닉 데이</h2><span class="demo-note">v6.1 NEW</span></div>' +
      '<p class="card-desc">Pagkatapos ng monthly <b>Full 40</b> exam, isang araw na focused clinic: tingnan ang <b>class top 5~10 most wrong</b> at pindutin lang ang generate para makuha agad ang clinic special set na ready i-run sa klase.</p>' +
      '<div class="t-card-head" style="margin-top:8px"><h2>🔥 Class Top 10 Most Wrong · 최다 오답 TOP 10</h2><small>buong klase · Full 40</small></div>';
    html += topWrong.slice(0, 10).map(function (t, i) {
      const inSet = clinicSetIds.indexOf(t.qid) >= 0;
      return '<div class="tw-row' + (inSet ? ' is-in-clinic' : '') + '"><span class="tw-rank">' + (i + 1) + '</span>' +
        '<div class="tw-body"><div class="tw-label">' + esc(t.label) + (t.live ? ' <span style="font-size:9px;color:var(--blue-d);font-weight:900">+live</span>' : '') + '</div><span class="tw-cat">' + esc(t.cat) + '</span>' +
        '<div class="tw-bar"><i style="width:' + Math.round(t.wrong / maxWrong * 100) + '%"></i></div></div>' +
        '<span class="tw-count">' + t.wrong + '<small>mali</small></span></div>';
    }).join('');
    html += '<div class="clinic-controls">' +
      '<div class="clinic-size-row"><span>Laki ng clinic set:</span>' +
        '<button type="button" class="clinic-size-btn' + (clinicSize === 5 ? ' is-active' : '') + '" data-clinic-size="5">TOP 5</button>' +
        '<button type="button" class="clinic-size-btn' + (clinicSize === 10 ? ' is-active' : '') + '" data-clinic-size="10">TOP 10</button>' +
      '</div>' +
      '<button type="button" class="btn btn-primary btn-lg btn-block" id="makeClinicBtn">⚡ Gumawa ng Clinic Special Set (TOP ' + clinicSize + ')</button>' +
      '<div class="sl-result" id="clinicResult">' + clinicResultHtml() + '</div>' +
    '</div>';
    html += '</div>';

    html += '<div class="t-card"><div class="t-card-head"><h2>🔴 Hindi pumasok ngayon · 오늘 미출석자</h2><small>' + absent.length + ' / ' + f.length + '</small></div>';
    if (absent.length) {
      html += absent.map(function (r) {
        return '<div class="absent-row"><div><b>' + esc(r.name) + '</b><small>' + r.batch + ' · huling kita: ' + esc(r.lastSeen) + '</small></div><span class="absent-badge">ABSENT</span></div>';
      }).join('');
    } else {
      html += '<div class="t-empty">✅ Kumpleto ang klase ngayon — walang absent!</div>';
    }
    html += '</div>';

    if (improver) {
      const delta = improver.score - improver.prev;
      html += '<div class="improver-card"><div class="imp-top"><h2>📈 성적 상승 1등 · Pinakamalaking pag-angat</h2><span class="demo-note">TOP IMPROVER</span></div>' +
        '<div class="improver-name"><span class="imp-ava">' + (improver.emoji || '👧') + '</span>' +
          '<div><b>' + esc(improver.name) + (improver.live ? ' <span class="live-badge" style="font-size:8.5px;font-weight:900;color:#fff;background:var(--blue);border-radius:999px;padding:1px 4px;vertical-align:middle">LIVE</span>' : '') + '</b>' +
          '<small>' + improver.batch + ' · ' + improver.prev + ' → ' + improver.score + ' / 100 (' + (improver.score * 2) + ' / 200)</small></div>' +
          '<span class="imp-delta">+' + delta + '</span></div></div>';
    }

    html += '<div class="t-card"><div class="t-card-head"><h2>🎯 Weak types · 취약 유형</h2><small>' + esc(batchLabel) + '</small></div><div class="weak-bars">' +
      weak.map(function (w) {
        return '<div class="weak-row"><div class="weak-body"><div class="weak-label"><span>' + esc(w.cat) + '</span><small>' + w.pct + '%</small></div>' +
          '<div class="weak-bar"><i style="width:' + w.pct + '%"></i></div></div></div>';
      }).join('') +
    '</div></div>';

    html += '<div class="t-card"><div class="t-card-head"><h2>👥 Group status · ' + esc(batchLabel) + '</h2><small>' + f.length + ' mag-aaral</small></div>';
    html += f.map(function (r) {
      return '<div class="roster-row"><span class="roster-ava">' + (r.emoji || '🧑') + '</span>' +
        '<div class="roster-main"><div class="roster-name"><span class="present-dot' + (r.present ? '' : ' is-absent') + '"></span>' + esc(r.name) + (r.live ? '<span class="live-badge">LIVE</span>' : '') + '</div>' +
        '<div class="roster-meta">' + r.batch + ' · ' + esc(r.weak) + '</div></div>' +
        '<div class="roster-right">' + r.score + '<small>/ 100 · ' + (r.score * 2) + '/200' + (r.present ? ' · ✓ pumasok' : ' · absent') + '</small></div></div>';
    }).join('');
    html += '</div>';
    $('teacherView').innerHTML = html;
  }
  function clinicResultHtml() {
    if (!clinicSetIds.length) return '';
    const items = clinicSetIds.map(function (id) { return QUESTIONS[id]; }).filter(Boolean);
    if (!items.length) return '';
    let html = '<div class="sl-head"><b>✅ Clinic Special Set — ready!</b><span>' + items.length + ' tanong · ~' + Math.max(4, Math.round(items.length * 1.2)) + ' min</span></div>';
    html += '<p class="card-desc" style="font-size:11.5px;margin:0 0 4px">Ginawa mula sa <b>Class Top ' + items.length + ' Most Wrong</b> ng Full 40 exam — handa na para sa isang araw na 오답 클리닉.</p>';
    html += items.map(function (q, i) {
      return '<div class="sl-item"><b>' + (i + 1) + '</b><div><span style="font-weight:800">No. ' + (q.num || '?') + ' · ' + esc(q.cat) + '</span><small>' + String(q.promptTl || '').replace(/<[^>]+>/g, ' ').trim() + '</small></div></div>';
    }).join('');
    html += '<button type="button" class="btn btn-orange btn-lg btn-block" data-run-clinic style="margin-top:9px">▶ Simulan ang Wrong-Answer Clinic Day (' + items.length + ' tanong)</button>';
    return html;
  }
  function makeClinicSet() {
    const list = topWrongView().slice(0, clinicSize);
    clinicSetIds = list.map(function (t) { return t.qid; }).filter(function (id) { return id && QUESTIONS[id]; });
    const box = $('clinicResult');
    if (box) box.innerHTML = clinicResultHtml();
    // refresh the TOP list highlight without losing scroll
    renderTeacher();
    showToast('🏥 Ginawa ang Clinic Special Set (TOP ' + clinicSetIds.length + ')!');
  }
  function runClinicSet() {
    if (!clinicSetIds.length) makeClinicSet();
    const qs = clinicSetIds.map(function (id) { return QUESTIONS[id]; }).filter(Boolean);
    if (!qs.length) { showToast('Walang tanong sa clinic set.'); return; }
    openQuizModal('🏥 Wrong-Answer Clinic Day · ' + qs.length + ' tanong', qs, { titleDone: 'Tapos ang Clinic Day!' });
  }

  /* ============================================================
     GLOBAL RENDER / INIT
     ============================================================ */
  function renderAll() {
    if (!state) return;
    updateHeader();
    updateTodayStatus();
    renderRoadmap();
    renderExamIntro();
    renderReview();
    renderTriviaHome();
    renderRanking();
    renderTeacher();
  }

  function bindEvents() {
    /* login */
    $('loginBtn').addEventListener('click', tryLogin);
    $('codeInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') tryLogin(); });
    document.querySelectorAll('.quick-code').forEach(function (b) {
      b.addEventListener('click', function () { $('codeInput').value = b.dataset.code; tryLogin(); });
    });
    $('tryModeBtn').addEventListener('click', function () { activate('GUEST'); });
    $('loginClose').addEventListener('click', function () { hideLogin(); });
    $('userChip').addEventListener('click', function () { showLogin(true); });

    /* eye toggle */
    $('eyeToggle').addEventListener('click', function () {
      if (!state) return;
      state.showRom = !(state.showRom !== false);
      saveState();
      applyEye();
      showToast(state.showRom ? '👁️ Romanisasyon ON' : '🙈 Romanisasyon OFF');
    });

    /* global navigation + audio delegation */
    document.addEventListener('click', function (e) {
      const go = e.target.closest('[data-go]');
      if (go) { switchTab(go.dataset.go); return; }
      const open = e.target.closest('[data-open-lesson]');
      if (open) { openLesson(open.dataset.openLesson); return; }
      const seqBtn = e.target.closest('[data-exam-seq]');
      if (seqBtn) { playListeningSequence(seqBtn.dataset.examSeq, Number(seqBtn.dataset.rate || 1), { review: true, btn: seqBtn }); return; }
      const spkBtn = e.target.closest('[data-audio]');
      if (spkBtn) { playAudio(spkBtn.dataset.audio, Number(spkBtn.dataset.rate || 1), spkBtn); return; }
    });

    /* Today */
    $('lunchStartBtn').addEventListener('click', function () {
      if (!state) return;
      openQuizModal('Tanghali · Misyon (3 tanong)', LUNCH_IDS.map(function (id) { return QUESTIONS[id]; }), {
        titleDone: 'Tapos ang misyon!',
        onFinish: function (res) {
          state.lunchDate = todayKey();
          state.lunchScore = res.correct;
          saveState();
          updateTodayStatus();
        }
      });
    });
    $('goExamBtn').addEventListener('click', function () { switchTab('exam'); });

    /* Roadmap / lesson */
    $('roadmapView').addEventListener('click', function (e) {
      if (e.target.closest('[data-skip-w0]')) {
        state.skipWeek0 = true;
        state.showW0 = false;
        saveState();
        renderRoadmap();
        const w1 = $('rmUnitW1');
        if (w1) scrollToEl(w1);
        showToast('⏭️ Week 0 nilaktawan — simulan ang Araw 1!');
        return;
      }
      if (e.target.closest('[data-toggle-w0]')) {
        state.showW0 = !state.showW0;
        saveState();
        renderRoadmap();
      }
    });
    $('lessonBackBtn').addEventListener('click', closeLesson);
    $('lessonPrevBtn').addEventListener('click', function () {
      if (!lessonCtl) return;
      if (lessonCtl.step > 0) { lessonCtl.step--; renderLesson(); }
    });
    $('lessonNextBtn').addEventListener('click', function () {
      if (!lessonCtl) return;
      if (lessonCtl.step < lessonCtl.slides.length) {
        lessonCtl.step++;
        renderLesson();
      }
    });
    $('lessonBody').addEventListener('click', function (e) {
      if (e.target.closest('[data-lesson-back]')) { closeLesson(); return; }
      const retry = e.target.closest('[data-lesson-retry]');
      if (retry) { openLesson(retry.dataset.lessonRetry); return; }
    });

    /* Exam */
    $('examStartBtn').addEventListener('click', function () { startExam('full40'); });
    $('examStartMiniBtn').addEventListener('click', function () { startExam('mini'); });
    $('examFontMinus').addEventListener('click', function () { changeExamFont(-1); });
    $('examFontPlus').addEventListener('click', function () { changeExamFont(1); });
    $('liveSessionCard').addEventListener('click', function (e) {
      if (e.target.closest('[data-ls-start]')) { startExam('full40'); }
    });
    $('examResumeBtn').addEventListener('click', function () { if (state && state.examDraft) { showExamPlay(); } });
    $('examHistoryBox').addEventListener('click', function (e) {
      if (e.target.closest('#examLastResultBtn') && state && state.lastExamResult) {
        showExamResult(state.lastExamResult);
      }
    });
    $('examQuestion').addEventListener('click', function (e) {
      const d = state && state.examDraft;
      if (!d) return;
      const opt = e.target.closest('[data-exam-opt]');
      if (opt) {
        const oi = Number(opt.dataset.examOpt);
        const qid = d.qids[d.idx];
        d.answers[qid] = oi;
        saveState();
        $('examQuestion').querySelectorAll('.option').forEach(function (el) {
          el.classList.toggle('is-selected', Number(el.dataset.examOpt) === oi);
        });
        const dots = $('examDots').querySelectorAll('.exam-dot');
        if (dots[d.idx] && d.idx !== d.total - 1) dots[d.idx].classList.add('is-done');
        return;
      }
      if (e.target.closest('[data-exam-play]')) {
        const qid = d.qids[d.idx];
        const used = d.plays[qid] || 0;
        if (used >= 2 || examAudioPlaying) return;
        d.plays[qid] = used + 1;
        saveState();
        playListeningSequence(qid, 1, { review: false });
      }
    });
    $('examPrevBtn').addEventListener('click', function () {
      const d = state && state.examDraft;
      if (!d || d.idx <= 0 || examAudioPlaying) return;
      const q = QUESTIONS[d.qids[d.idx]];
      if (examLockedBack(d, q)) return;
      d.idx--;
      saveState();
      renderExamQuestion();
      window.scrollTo(0, 0);
    });
    $('examNextBtn').addEventListener('click', function () {
      const d = state && state.examDraft;
      if (!d || examAudioPlaying) return;
      if (d.idx < d.total - 1) {
        d.idx++;
        saveState();
        renderExamQuestion();
        window.scrollTo(0, 0);
      } else {
        submitExam(false);
      }
    });
    $('examResult').addEventListener('click', function (e) {
      if (e.target.closest('[data-exam-weak]')) { startExam('weak', state.lastExamResult); return; }
      if (e.target.closest('[data-exam-retry]')) { startExam('full40'); return; }
      if (e.target.closest('[data-exam-mini-retry]')) { startExam('mini'); return; }
    });
    $('examAbortBtn').addEventListener('click', function () {
      if (!state || !state.examDraft) return;
      clearExamTimer();
      stopExamAudio();
      state.examDraft = null;
      saveState();
      renderExamIntro();
      window.scrollTo(0, 0);
      showToast('Na-cancel ang exam draft.');
    });

    /* Review */
    $('reviewSummary').addEventListener('click', function (e) {
      if (e.target.closest('#reviewStartAllBtn')) {
        const qs = state.wrong.map(function (w) { return QUESTIONS[w.qid]; }).filter(Boolean);
        openQuizModal('Review · Lahat ng mali', qs, { titleDone: 'Tapos ang review!' });
      }
    });
    $('reviewList').addEventListener('click', function (e) {
      const retry = e.target.closest('[data-review-retry]');
      if (retry) {
        const q = QUESTIONS[retry.dataset.reviewRetry];
        if (q) openQuizModal('Review · Ulitin', [q], { titleDone: 'Tapos ang pagsubok!' });
        return;
      }
      const rem = e.target.closest('[data-review-remove]');
      if (rem) {
        removeWrong(rem.dataset.reviewRemove);
        renderReview();
        updateTodayStatus();
        showToast('✅ Inalis sa Review basket');
      }
    });

    /* Teacher */
    $('teacherView').addEventListener('click', function (e) {
      if (e.target.closest('#teacherRefreshBtn')) { refreshCloudClass(); showToast('🔄 Nilo-load ang latest Supabase data…'); return; }
      const chip = e.target.closest('[data-teacher-batch]');
      if (chip) { teacherBatch = chip.dataset.teacherBatch; renderTeacher(); return; }
      const csize = e.target.closest('[data-clinic-size]');
      if (csize) { clinicSize = Number(csize.dataset.clinicSize) || 10; clinicSetIds = []; renderTeacher(); return; }
      if (e.target.closest('#makeClinicBtn') || e.target.closest('#makeLectureBtn')) { makeClinicSet(); return; }
      if (e.target.closest('[data-run-clinic]') || e.target.closest('[data-run-lecture]')) { runClinicSet(); }
    });

    /* Trivia (v6.2) */
    $('tab-trivia').addEventListener('click', function (e) {
      if (e.target.closest('#triviaStartBtn')) { startTrivia(); return; }
      const opt = e.target.closest('[data-triv-opt]');
      if (opt) { answerTrivia(Number(opt.dataset.trivOpt)); return; }
      const lf = e.target.closest('[data-lifeline]');
      if (lf) { useTriviaLifeline(lf.dataset.lifeline); return; }
      if (e.target.closest('#triviaNextBtn')) { triviaNext(); return; }
      if (e.target.closest('#triviaAnotherBtn')) { startTrivia(); return; }
      if (e.target.closest('#triviaBackHomeBtn')) {
        triviaGame = null; stopTriviaTimer();
        $('triviaResult').hidden = true; $('triviaPlay').hidden = true; $('triviaHome').hidden = false;
        renderTriviaHome(); window.scrollTo(0, 0); return;
      }
    });

    /* Quiz modal */
    $('quizModalClose').addEventListener('click', closeQuizModal);
    $('quizModalDone').addEventListener('click', function (e) {
      if (e.target.closest('#quizModalDoneBtn')) closeQuizModal();
    });

    /* keep topbar height in sync (sticky exam bar) */
    window.addEventListener('resize', syncTopbarHeight);
    window.addEventListener('load', syncTopbarHeight);
    window.addEventListener('pagehide', saveState);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') saveState(); });
  }

  function init() {
    bindEvents();
    syncTopbarHeight();
    let params = new URLSearchParams('');
    try { params = new URLSearchParams(window.location.search); } catch (e) { /* noop */ }
    const codeParam = (params.get('code') || '').trim().toUpperCase();
    const focus = (params.get('focus') || '').trim().toLowerCase();
    let saved = '';
    try { saved = (localStorage.getItem(ACTIVE_KEY) || '').trim().toUpperCase(); } catch (e) { /* noop */ }

    if (codeParam && CODES[codeParam]) {
      activate(codeParam);
    } else if (saved && CODES[saved]) {
      activate(saved);
    } else if (focus) {
      // deep link opens directly in Try Mode so the linked section is visible
      activate('GUEST');
    } else {
      showLogin(false);
      return;
    }
    if (focus) applyFocus(focus);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
