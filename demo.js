/* =====================================================================
   별깨비 EPS-TOPIK — 시범 화면 (demo.js)
   Independent demo logic. Does NOT load or modify the live vocab app.
   ===================================================================== */
(function () {
  'use strict';

  /* ---------- Data: today's 25 words (Day 1 · free sample) ---------- */
  const WORD_DATA = [
    {"korean": "작업하다", "pronunciation": "ja-geop-ha-da", "english": "to work; to perform a task", "tagalog": "magtrabaho; gumawa ng trabaho", "pos": "동사", "example_ko": "현장에서 작업할 때는 안전모를 꼭 착용해야 합니다."},
    {"korean": "착용하다", "pronunciation": "cha-gyong-ha-da", "english": "to wear (safety gear, uniform, accessories)", "tagalog": "magsuot (ng safety gear o uniporme)", "pos": "동사", "example_ko": "보안경을 착용하지 않으면 작업장에 들어갈 수 없습니다."},
    {"korean": "작동하다", "pronunciation": "jak-dong-ha-da", "english": "to operate; to run (of a machine)", "tagalog": "gumana; umandar", "pos": "동사", "example_ko": "이 기계는 빨간 버튼을 누르면 작동합니다."},
    {"korean": "점검하다", "pronunciation": "jeom-geom-ha-da", "english": "to inspect; to check", "tagalog": "mag-inspeksyon; suriin", "pos": "동사", "example_ko": "작업을 시작하기 전에 기계를 꼼꼼히 점검하세요."},
    {"korean": "조심하다", "pronunciation": "jo-sim-ha-da", "english": "to be careful; to watch out", "tagalog": "mag-ingat", "pos": "동사", "example_ko": "바닥이 미끄러우니 조심하세요."},
    {"korean": "금지하다", "pronunciation": "geum-ji-ha-da", "english": "to prohibit; to forbid", "tagalog": "ipagbawal", "pos": "동사", "example_ko": "작업장 안에서 흡연을 금지합니다."},
    {"korean": "확인하다", "pronunciation": "hwa-gin-ha-da", "english": "to check; to confirm; to verify", "tagalog": "tiyakin; suriin; kumpirmahin", "pos": "동사", "example_ko": "출입하기 전에 신분증을 확인하세요."},
    {"korean": "보고하다", "pronunciation": "bo-go-ha-da", "english": "to report", "tagalog": "iulat; mag-report", "pos": "동사", "example_ko": "사고가 나면 바로 관리자에게 보고하세요."},
    {"korean": "지시하다", "pronunciation": "ji-si-ha-da", "english": "to instruct; to order; to direct", "tagalog": "mag-utos; magbigay ng tagubilin", "pos": "동사", "example_ko": "관리자가 작업 순서를 지시했습니다."},
    {"korean": "준비하다", "pronunciation": "jun-bi-ha-da", "english": "to prepare; to get ready", "tagalog": "maghanda; ihanda", "pos": "동사", "example_ko": "작업 도구를 미리 준비하세요."},
    {"korean": "정리하다", "pronunciation": "jeong-ni-ha-da", "english": "to tidy up; to organize; to clear away", "tagalog": "mag-ayos; magligpit", "pos": "동사", "example_ko": "작업이 끝나면 주변을 깨끗이 정리하세요."},
    {"korean": "교체하다", "pronunciation": "gyo-che-ha-da", "english": "to replace; to swap", "tagalog": "palitan", "pos": "동사", "example_ko": "오래된 부품은 새것으로 교체하세요."},
    {"korean": "수리하다", "pronunciation": "su-ri-ha-da", "english": "to repair; to fix", "tagalog": "magkumpuni; ayusin", "pos": "동사", "example_ko": "고장 난 기계를 수리했습니다."},
    {"korean": "설치하다", "pronunciation": "seol-chi-ha-da", "english": "to install; to set up", "tagalog": "mag-install; maglagay", "pos": "동사", "example_ko": "출입구에 안전 표지판을 설치하세요."},
    {"korean": "운반하다", "pronunciation": "un-ban-ha-da", "english": "to carry; to transport", "tagalog": "maghakot; magdala", "pos": "동사", "example_ko": "무거운 상자는 지게차로 운반합니다."},
    {"korean": "보관하다", "pronunciation": "bo-gwan-ha-da", "english": "to store; to keep (safe)", "tagalog": "mag-imbak; itago", "pos": "동사", "example_ko": "화학 약품은 서늘한 곳에 보관하세요."},
    {"korean": "사용하다", "pronunciation": "sa-yong-ha-da", "english": "to use", "tagalog": "gamitin", "pos": "동사", "example_ko": "이 장비는 허가를 받은 사람만 사용할 수 있습니다."},
    {"korean": "지키다", "pronunciation": "ji-ki-da", "english": "to keep; to follow; to obey (rules, time, promises)", "tagalog": "sundin; tumupad", "pos": "동사", "example_ko": "안전수칙을 반드시 지키세요."},
    {"korean": "멈추다", "pronunciation": "meom-chu-da", "english": "to stop; to halt", "tagalog": "huminto; ihinto", "pos": "동사", "example_ko": "기계 소리가 이상하면 작업을 즉시 멈추세요."},
    {"korean": "시작하다", "pronunciation": "si-jak-ha-da", "english": "to start; to begin", "tagalog": "magsimula; simulan", "pos": "동사", "example_ko": "오전 8시에 작업을 시작합니다."},
    {"korean": "끝내다", "pronunciation": "kkeun-nae-da", "english": "to finish; to complete (something)", "tagalog": "tapusin", "pos": "동사", "example_ko": "오늘 작업을 5시에 끝냈습니다."},
    {"korean": "전달하다", "pronunciation": "jeon-dal-ha-da", "english": "to deliver; to pass on (a message or document)", "tagalog": "ihatid; ipaabot; ipasa", "pos": "동사", "example_ko": "이 서류를 관리자에게 전달하세요."},
    {"korean": "기록하다", "pronunciation": "gi-ro-ka-da", "english": "to record; to write down", "tagalog": "itala; isulat", "pos": "동사", "example_ko": "점검 결과를 장부에 기록하세요."},
    {"korean": "연락하다", "pronunciation": "yeol-la-ka-da", "english": "to contact; to get in touch", "tagalog": "makipag-ugnayan; tumawag; mag-text", "pos": "동사", "example_ko": "문제가 생기면 바로 팀장에게 연락하세요."},
    {"korean": "버리다", "pronunciation": "beo-ri-da", "english": "to throw away; to discard", "tagalog": "itapon; magtapon", "pos": "동사", "example_ko": "쓰레기는 지정된 곳에 버리세요."}
  ];

  /* ---------- Daily quiz (4 MCQs) ---------- */
  const QUIZ = [
    {
      tag: 'Q1 · 오늘의 문법',
      q: '“가다”를 존댓말로 바르게 바꾼 것은?',
      options: ['가요', '가어요', '가아요', '해요'],
      answer: 0,
      en: '가다 ends in ㅏ, so add -아요 → 가요 (“I go / I’m going”).',
      tl: 'Ang 가다 ay nagtatapos sa ㅏ, kaya idinadagdag ang -아요 → 가요 (pupunta ako).'
    },
    {
      tag: 'Q2 · 오늘의 단어',
      q: '“안전모”의 뜻으로 알맞은 것은?',
      options: ['safety helmet (hard hat)', 'gloves', 'safety shoes', 'fire extinguisher'],
      answer: 0,
      en: '안전모 = safety helmet (hard hat). 장갑 = gloves, 안전화 = safety shoes, 소화기 = fire extinguisher.',
      tl: 'Ang 안전모 ay safety helmet (hard hat). Ang 장갑 ay guwantes, 안전화 ay safety shoes, 소화기 ay fire extinguisher.'
    },
    {
      tag: 'Q3 · 빈칸 채우기',
      q: '작업이 끝나면 기계를 꼭 ( __________ ).',
      options: ['끄세요', '켜세요', '올리세요', '넣으세요'],
      answer: 0,
      en: 'When work is finished, turn the machine off: 끄다 → 끄세요 (“please turn off”). 켜다 = turn on.',
      tl: 'Kapag tapos na ang trabaho, patayin ang makina: 끄다 → 끄세요 (pakipatay). Ang 켜다 ay buksan / i-on.'
    },
    {
      tag: 'Q4 · 반의어',
      q: '“착용하다”와 반대되는 말은?',
      options: ['벗다', '신다', '닦다', '끄다'],
      answer: 0,
      en: '착용하다 (to wear safety gear) ↔ 벗다 (to take off). 신다 is for shoes; 닦다 = to wipe.',
      tl: 'Ang 착용하다 (magsuot ng safety gear) ↔ 벗다 (magtanggal). Ang 신다 ay para sa sapatos; 닦다 ay magpunas.'
    }
  ];

  /* ---------- Monthly mock exam (EPS-TOPIK style 4 questions) ---------- */
  const EXAM = [
    {
      id: 0, type: 'listen', tag: '🎧 듣기 1', points: 25,
      instruction: '여자의 말을 듣고 질문에 알맞은 답을 고르세요.',
      script: '오늘 작업은 오후 다섯 시에 끝납니다.',
      prompt: '오늘 작업은 몇 시에 끝납니까?',
      options: ['1시', '3시', '5시', '7시'],
      answer: 2,
      explainEn: '오후 다섯 시 = 5 p.m. The woman says “작업은 오후 다섯 시에 끝납니다” (work finishes at 5 p.m.).',
      explainTl: 'Ang “오후 다섯 시” ay 5:00 ng hapon. Sinabi niya na matatapos ang trabaho sa ganap na 5:00 ng hapon.'
    },
    {
      id: 1, type: 'listen', tag: '🎧 듣기 2', points: 25,
      instruction: '남자의 말을 듣고 무엇을 하라고 했는지 고르세요.',
      script: '공장에서 일할 때는 안전모를 꼭 쓰세요.',
      prompt: '남자는 무엇을 하라고 했습니까?',
      options: ['안전모를 쓰세요', '장갑을 벗으세요', '기계를 끄세요', '야근을 하세요'],
      answer: 0,
      explainEn: '“안전모를 꼭 쓰세요” = “Please be sure to wear a safety helmet.” The man is telling workers to wear a helmet.',
      explainTl: 'Ang “안전모를 꼭 쓰세요” ay “Mangyaring magsuot ng safety helmet.” Nag-uutos ang lalaki na magsuot ng helmet.'
    },
    {
      id: 2, type: 'read', tag: '📖 읽기 1', points: 25,
      instruction: '다음 표지판의 뜻으로 알맞은 것을 고르세요.',
      sign: { emoji: '🚫', text: '출입금지' },
      prompt: '이 표지판이 있는 곳에서 해야 하는 행동은?',
      options: ['You must not enter.', 'You must wear gloves.', 'Use the emergency exit.', 'Caution — wet floor.'],
      answer: 0,
      explainEn: '출입금지 = “No entry / Do not enter.” It means you must not go in.',
      explainTl: 'Ang 출입금지 ay “Bawal pumasok.” Ibig sabihin, hindi ka dapat pumasok.'
    },
    {
      id: 3, type: 'read', tag: '📖 읽기 2', points: 25,
      instruction: '빈칸에 알맞은 말을 고르세요.',
      prompt: '안전화를 ( __________ ) 작업장에 들어가야 합니다.',
      options: ['신고', '벗고', '팔고', '끄고'],
      answer: 0,
      explainEn: '신다 = to put on (shoes). “안전화를 신고” = “wearing safety shoes.” You must wear them before entering.',
      explainTl: 'Ang 신다 ay “magsuot ng sapatos.” Ang “안전화를 신고” ay “nakasuot ng safety shoes.” Kailangang isuot bago pumasok.'
    }
  ];

  /* ---------- Class ranking (1월반) ---------- */
  const CLASSMATES = [
    { name: 'Maria', xp: 520, streak: 14, emoji: '👩' },
    { name: 'Juan', xp: 480, streak: 12, emoji: '👨' },
    { name: 'Ana', xp: 300, streak: 5, emoji: '👧' },
    { name: 'Jose', xp: 250, streak: 4, emoji: '🧑' },
    { name: 'Mika', xp: 210, streak: 3, emoji: '👩‍🦱' },
    { name: 'Carlo', xp: 160, streak: 2, emoji: '👦' }
  ];

  /* ---------- State ---------- */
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
    myRankPrev: 3,
    lastBadge: '별깨비 초급 배지'
  };

  /* ---------- Helpers ---------- */
  function $(id) { return document.getElementById(id); }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function badgeForXp(xp) {
    if (xp >= 500) return '별깨비 고급 배지';
    if (xp >= 400) return '별깨비 중급 배지';
    return '별깨비 초급 배지';
  }
  function popEl(el) {
    if (!el) return;
    el.classList.remove('pop');
    void el.offsetWidth;
    el.classList.add('pop');
  }

  /* ---------- Toast ---------- */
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
    // "딩동" — bright two-note chime for a correct answer
    tone(659.25, 0, 0.18, 'sine', 0.2);
    tone(880.0, 0.14, 0.34, 'sine', 0.2);
    tone(1318.5, 0.14, 0.34, 'triangle', 0.05);
  }
  function playWrongBuzz() {
    // "땡" — low double buzz for a wrong answer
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
      showToast('이 브라우저에서는 음성 재생이 안 돼요', 2000);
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

  /* Listening question: play the Korean sentence twice with a pause */
  let listenTimer = null;
  function playListening(qi) {
    const q = EXAM[qi];
    const statusEl = $('listenStatus' + qi);
    const btn = document.querySelector('.btn-listen[data-play="' + qi + '"]');
    if (!('speechSynthesis' in window)) {
      statusEl.textContent = '이 브라우저는 음성 합성을 지원하지 않아요.';
      return;
    }
    window.speechSynthesis.cancel();
    if (listenTimer) clearTimeout(listenTimer);
    btn.classList.add('is-playing');
    let count = 0;

    function speakOnce() {
      count += 1;
      statusEl.textContent = '🔊 듣기 재생 중… (' + count + ' / 2회)';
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
          statusEl.textContent = '✅ 듣기 재생 완료 (2회)';
          btn.classList.remove('is-playing');
        }
      }
      u.onend = done;
      u.onerror = function () {
        finished = true;
        statusEl.textContent = '음성 재생에 문제가 있었어요. 버튼을 다시 눌러 보세요.';
        btn.classList.remove('is-playing');
      };
      // Watchdog: some browsers never fire onend without a Korean voice.
      listenTimer = setTimeout(done, 6000);
      window.speechSynthesis.speak(u);
    }
    speakOnce();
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
      setTimeout(function () { showToast('🏅 별깨비 ' + badge.replace('별깨비 ', '') + ' 획득!', 2200); }, 1300);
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
  document.addEventListener('click', function (e) {
    const go = e.target.closest('[data-go]');
    if (go) switchTab(go.dataset.go);
    const say = e.target.closest('[data-say]');
    if (say) {
      e.preventDefault();
      speakKo(say.dataset.say, 0.88);
    }
  });

  /* ---------- Home: 25-word carousel ---------- */
  let currentWord = 0;
  function renderWords() {
    const strip = $('wordStrip');
    strip.innerHTML = WORD_DATA.map(function (w, i) {
      return '<article class="word-card" data-wi="' + i + '">' +
        '<div class="wc-top"><span class="wc-num">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<span class="wc-pos">' + escapeHtml(w.pos) + '</span>' +
        '<button type="button" class="wc-spk" data-say="' + escapeHtml(w.korean) + '" aria-label="' + escapeHtml(w.korean) + ' 듣기">🔊</button></div>' +
        '<div class="wc-ko">' + escapeHtml(w.korean) + '</div>' +
        '<div class="wc-pron">[' + escapeHtml(w.pronunciation) + ']</div>' +
        '<div class="wc-en"><span class="mini-lang en">EN</span>' + escapeHtml(w.english) + '</div>' +
        '<div class="wc-tl"><span class="mini-lang tl">TL</span>' + escapeHtml(w.tagalog) + '</div>' +
        '<div class="wc-ex"><span class="ex-tag">예</span><span>' + escapeHtml(w.example_ko) + '</span>' +
        '<button type="button" data-say="' + escapeHtml(w.example_ko) + '" aria-label="예문 듣기">🔊</button></div>' +
        '</article>';
    }).join('');
    $('wordPos').textContent = '1 / ' + WORD_DATA.length;
    updateWordPosFromScroll();
  }
  function updateWordPosFromScroll() {
    const strip = $('wordStrip');
    const cards = strip.querySelectorAll('.word-card');
    if (!cards.length) return;
    const sr = strip.getBoundingClientRect();
    const center = sr.left + sr.width / 2;
    let best = 0, bestD = Infinity;
    cards.forEach(function (c, i) {
      const r = c.getBoundingClientRect();
      const d = Math.abs((r.left + r.width / 2) - center);
      if (d < bestD) { bestD = d; best = i; }
    });
    currentWord = best;
    $('wordPos').textContent = (best + 1) + ' / ' + cards.length;
  }
  function scrollToWord(i) {
    const strip = $('wordStrip');
    const cards = strip.querySelectorAll('.word-card');
    if (!cards.length) return;
    currentWord = Math.max(0, Math.min(cards.length - 1, i));
    const card = cards[currentWord];
    const left = card.offsetLeft - strip.offsetLeft - (strip.clientWidth - card.clientWidth) / 2;
    strip.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
    $('wordPos').textContent = (currentWord + 1) + ' / ' + cards.length;
  }
  let wordScrollRaf = null;
  function initWords() {
    renderWords();
    $('wordStrip').addEventListener('scroll', function () {
      if (wordScrollRaf) cancelAnimationFrame(wordScrollRaf);
      wordScrollRaf = requestAnimationFrame(updateWordPosFromScroll);
    });
    $('wordPrev').addEventListener('click', function () { scrollToWord(currentWord - 1); });
    $('wordNext').addEventListener('click', function () { scrollToWord(currentWord + 1); });
    window.addEventListener('resize', updateWordPosFromScroll);
  }

  /* ---------- Home: lunch checklist ---------- */
  function updateLunch() {
    const boxes = Array.prototype.slice.call(document.querySelectorAll('[data-lunch]'));
    const done = boxes.filter(function (b) { return b.checked; }).length;
    $('lunchCount').textContent = done + ' / ' + boxes.length;
    $('lunchBar').style.width = (done / boxes.length * 100) + '%';
    $('lunchDone').hidden = done !== boxes.length;
    const step = $('stepLunch');
    if (done === boxes.length) {
      step.classList.add('is-done');
      step.textContent = '🍱 점심 복습 ✓';
    } else {
      step.classList.remove('is-done');
      step.textContent = '🍱 점심 복습';
    }
  }
  function initLunch() {
    document.querySelectorAll('[data-lunch]').forEach(function (cb) {
      cb.addEventListener('change', updateLunch);
    });
    updateLunch();
  }

  /* ---------- Home: status text ---------- */
  function updateHomeStatus() {
    const st = $('eveningStatus');
    const stepEvening = $('stepEvening');
    if (state.quizDone) {
      st.textContent = '✅ 오늘의 일일 테스트 완료! 🔥 ' + state.streak + '일 연속 출석 중 · 결과를 다시 볼 수 있어요.';
      stepEvening.classList.add('is-done');
      stepEvening.textContent = '🌙 저녁 테스트 ✓';
    } else {
      st.textContent = '아직 오늘의 테스트를 안 풀었어요.';
      stepEvening.classList.remove('is-done');
      stepEvening.textContent = '🌙 저녁 테스트';
    }
  }

  /* ---------- Daily quiz ---------- */
  function renderQuizQuestion() {
    const i = state.quizIndex;
    const q = QUIZ[i];
    $('quizTag').textContent = q.tag;
    $('quizQuestion').textContent = q.q;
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
      ? (gained ? '정답이에요! +10 XP 🎉' : '정답이에요! 🎉')
      : '아쉬워요! 오답이에요';
    $('quizFeedbackAnswer').innerHTML = correct
      ? '정답: <b>' + escapeHtml(q.options[q.answer]) + '</b>'
      : '정답은 <b>' + escapeHtml(q.options[q.answer]) + '</b> 이에요.';
    $('quizExplainEn').textContent = q.en;
    $('quizExplainTl').textContent = q.tl;
    const next = $('quizNextBtn');
    next.hidden = false;
    next.textContent = i === 3 ? '결과 보기 🎉' : '다음 문제 →';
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

  function spawnConfetti() {
    const layer = $('quizConfetti');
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

  function finishQuiz() {
    const correctCount = state.quizAnswers.reduce(function (n, a, i) {
      return n + (a === QUIZ[i].answer ? 1 : 0);
    }, 0);
    let fresh = false;
    if (!state.quizAwarded) {
      state.quizAwarded = true;
      fresh = true;
      if (correctCount === QUIZ.length) {
        state.quizRunXp += 10; // perfect bonus
        addXp(10);
      }
      if (!state.quizDone) {
        state.quizDone = true;
        state.streak += 1;
        updateHeader(true);
        popEl($('streakPill'));
        showToast('🔥 ' + state.streak + '일 연속 출석 달성!', 2200);
      }
    } else {
      state.quizDone = true;
      updateHeader(false);
    }

    $('quizPlay').hidden = true;
    $('quizResult').hidden = false;
    $('quizScoreVal').textContent = correctCount + ' / 4';
    $('quizXpVal').textContent = fresh ? '+' + state.quizRunXp + ' XP' : '연습 모드';
    $('quizResultTitle').textContent = fresh
      ? '🔥 ' + state.streak + '일 연속 출석 달성!'
      : '연습 완료! 다시 풀어봤어요';
    $('quizResultSub').textContent = fresh
      ? '정답 ' + correctCount + '×10 XP' + (correctCount === 4 ? ' + 만점 보너스 10 XP' : '') + ' · 내일도 불꽃을 지켜요!'
      : '다시 풀기는 연습 모드예요. XP는 처음 1회만 적립돼요.';

    const rev = $('quizReview');
    const wrong = QUIZ.map(function (q, i) { return { q: q, i: i }; })
      .filter(function (o) { return state.quizAnswers[o.i] !== o.q.answer; });
    if (wrong.length === 0) {
      rev.innerHTML = '<div class="review-item"><b>🎉 전 문제 정답! 완벽해요!</b>오늘 배운 내용을 완전히 이해했어요. 내일도 이 기세로!</div>';
    } else {
      rev.innerHTML = '<h3>틀린 문제 다시 보기 — 영어·타갈로그어 해설</h3>' + wrong.map(function (o) {
        const q = o.q;
        const picked = state.quizAnswers[o.i];
        return '<div class="review-item"><b>Q' + (o.i + 1) + '. ' + escapeHtml(q.q) + '</b>' +
          '정답은 <span class="ok">' + escapeHtml(q.options[q.answer]) + '</span> · 내가 고른 답 <span class="no">' +
          escapeHtml(picked == null ? '(안 품)' : q.options[picked]) + '</span>' +
          '<div class="explain en"><span class="ex-label">EN · ENGLISH</span>' + escapeHtml(q.en) + '</div>' +
          '<div class="explain tl"><span class="ex-label">TL · TAGALOG</span>' + escapeHtml(q.tl) + '</div></div>';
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

  /* ---------- Monthly exam ---------- */
  function renderExamQuestions() {
    const wrap = $('examQuestions');
    wrap.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D'];
    EXAM.forEach(function (q, qi) {
      const card = document.createElement('div');
      card.className = 'card exam-q';
      card.dataset.q = qi;
      const tagClass = q.type === 'listen' ? 'q-badge q-listen' : 'q-badge q-read';
      let inner = '<div class="exam-q-head"><span class="' + tagClass + '">' + q.tag + '</span><span class="q-point">' + q.points + '점</span></div>' +
        '<p class="exam-q-text">' + escapeHtml(q.instruction) + '</p>';
      if (q.type === 'listen') {
        inner += '<button type="button" class="btn-listen" data-play="' + qi + '">🔊 듣기 재생 <small>2회</small></button>' +
          '<p class="listen-status" id="listenStatus' + qi + '">버튼을 누르면 한국어 문장을 2회 들려드려요</p>';
      }
      if (q.sign) {
        inner += '<div class="sign-board"><span class="sign-emoji" aria-hidden="true">' + q.sign.emoji + '</span>' +
          '<span class="sign-text">' + escapeHtml(q.sign.text) + '</span></div>';
      }
      inner += '<p class="exam-q-prompt">' + escapeHtml(q.prompt) + '</p><div class="options" id="examOpts' + qi + '"></div>';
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
      ex.innerHTML = '<div class="feedback ' + (isRight ? 'good' : 'bad') + '" style="margin-top:10px">' +
        '<div class="feedback-title">' + (isRight ? '정답이에요! ✅' : '아쉬워요! 오답이에요') + '</div>' +
        '<p class="feedback-answer">정답: <b>' + escapeHtml(q.options[q.answer]) + '</b>' +
        (isRight ? '' : ' · 내가 고른 답: <b>' + (chosen == null ? '(안 품)' : escapeHtml(q.options[chosen])) + '</b>') + '</p>' +
        '<div class="explain en"><span class="ex-label">EN · ENGLISH</span>' + escapeHtml(q.explainEn) + '</div>' +
        '<div class="explain tl"><span class="ex-label">TL · TAGALOG</span>' + escapeHtml(q.explainTl) + '</div></div>';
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
      warn.textContent = '안 푼 문제 ' + unanswered + '개는 오답 처리했어요.';
    }
    const gradeBtn = $('examGradeBtn');
    gradeBtn.disabled = true;
    gradeBtn.textContent = '채점 완료 ✓';

    renderExamResult(score, correctCount, gained);
  }

  function growthSvg(score) {
    const pts = [45, 62, 74, score];
    const labels = ['1차', '2차', '3차', '이번'];
    const W = 340, H = 200, padL = 34, padR = 16, padT = 22, padB = 28;
    const plotH = H - padT - padB;
    const x = function (i) { return padL + i * ((W - padL - padR) / 3); };
    const y = function (v) { return padT + (1 - v / 100) * plotH; };
    let s = '<svg class="growth-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="월별 성장 그래프: 1차 45점, 2차 62점, 3차 74점, 이번 ' + score + '점">';
    s += '<defs><linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#58CC02" stop-opacity="0.32"/>' +
      '<stop offset="100%" stop-color="#58CC02" stop-opacity="0.02"/></linearGradient></defs>';
    [0, 25, 50, 75, 100].forEach(function (v) {
      s += '<line class="grid-line" x1="' + padL + '" y1="' + y(v) + '" x2="' + (W - padR) + '" y2="' + y(v) + '"/>';
      s += '<text class="axis-text" x="' + (padL - 5) + '" y="' + (y(v) + 3) + '" text-anchor="end">' + v + '</text>';
    });
    // Pass line at 80
    s += '<line class="pass-line" x1="' + padL + '" y1="' + y(80) + '" x2="' + (W - padR) + '" y2="' + y(80) + '"/>';
    s += '<text class="pass-text" x="' + (W - padR) + '" y="' + (y(80) - 4) + '" text-anchor="end">합격 목표 80</text>';
    // Area
    let area = 'M ' + x(0) + ' ' + y(pts[0]);
    for (let i = 1; i < 4; i++) area += ' L ' + x(i) + ' ' + y(pts[i]);
    area += ' L ' + x(3) + ' ' + y(0) + ' L ' + x(0) + ' ' + y(0) + ' Z';
    s += '<path class="area" d="' + area + '"/>';
    // Line
    let line = 'M ' + x(0) + ' ' + y(pts[0]);
    for (let i = 1; i < 4; i++) line += ' L ' + x(i) + ' ' + y(pts[i]);
    s += '<path class="line" pathLength="1" d="' + line + '"/>';
    // Points + labels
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
    const deltaText = (delta >= 0 ? '+' : '') + delta + '점';

    const el = $('examResult');
    el.hidden = false;
    el.innerHTML =
      '<div class="card exam-result-card">' +
        '<div class="score-ring ' + (pass ? 'is-pass' : 'is-fail') + '" style="--p:' + score + '"><span class="score-inner"><b>' + score + '</b><small>점</small></span></div>' +
        '<p class="exam-score-msg">' + (pass ? '🎉 합격 목표 80점 돌파!' : '합격 목표까지 ' + (80 - score) + '점 남았어요!') + '</p>' +
        '<p class="exam-score-sub">4문항 중 ' + correctCount + '개 정답 · ' + (pass ? '아주 잘했어요!' : '틀린 문제 해설을 꼭 읽어보세요.') + '</p>' +
        '<div class="exam-breakdown"><span>🎧 듣기 ' + listenCorrect + ' / 2</span><span>📖 읽기 ' + readCorrect + ' / 2</span></div>' +
        '<span class="exam-xp-badge">' + (gained > 0 ? '⚡ +' + gained + ' XP 적립! (응시 20 + 정답 ' + correctCount + '×15' + (correctCount === 4 ? ' + 만점 20' : '') + ')' : '연습 모드 — XP는 처음 1회만 적립돼요') + '</span>' +
        '<div class="growth-card">' +
          '<div class="growth-head"><h3>📈 월별 성장 그래프</h3><span class="growth-delta">지난 회차보다 ' + deltaText + '</span></div>' +
          growthSvg(score) +
        '</div>' +
        '<p class="exam-score-sub" style="margin-bottom:10px">틀린 문제 해설은 위 문제 카드에 있어요.</p>' +
        '<div class="result-actions"><button type="button" class="btn btn-ghost btn-block" id="examRetryBtn">🔄 다시 풀기 (연습)</button></div>' +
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
    gradeBtn.textContent = '채점하기';
    renderExamQuestions();
    window.scrollTo(0, 0);
  }

  /* ---------- Application form practice ---------- */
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

    // 1) English name
    if (!name) {
      errs.push({ field: 'name', msg: '영문 성명을 입력하세요. 예: DELA CRUZ, MARIA' });
    } else {
      if (!/^[A-Za-z ,.'\-]+$/.test(name)) {
        errs.push({ field: 'name', msg: '영문 알파벳으로만 입력하세요. 한글이나 숫자는 들어갈 수 없어요.' });
      }
      const comma = name.indexOf(',');
      if (comma < 0) {
        errs.push({ field: 'name', msg: '쉼표(,)가 없어요. “SURNAME, GIVEN NAME” 형식으로 성을 먼저, 쉼표 뒤에 이름을 쓰세요. 예: DELA CRUZ, MARIA' });
      } else {
        const sur = name.slice(0, comma).trim();
        const giv = name.slice(comma + 1).trim();
        if (!sur || !giv) {
          errs.push({ field: 'name', msg: '쉼표 앞에는 성(SURNAME), 뒤에는 이름(GIVEN NAME)을 모두 써야 해요.' });
        } else if (GIVEN_NAME_GUESSES.indexOf(sur.toUpperCase()) !== -1) {
          errs.push({ field: 'name', msg: '성(SURNAME)과 이름(GIVEN NAME) 순서가 바뀐 것 같아요. 성을 먼저 쓰세요. 예: “DELA CRUZ, MARIA”' });
        }
        if (/[a-z]/.test(name)) {
          errs.push({ field: 'name', msg: '여권과 똑같이 영문 대문자로 쓰세요. 예: DELA CRUZ, MARIA' });
        }
      }
    }

    // 2) Passport number (Philippine passport: 1 letter + 7 digits + 1 letter, or 2 letters + 7 digits)
    if (!passport) {
      errs.push({ field: 'passport', msg: '여권번호를 입력하세요. 예: P1234567A' });
    } else if (!/^([A-Z]\d{7}[A-Z]|[A-Z]{2}\d{7})$/.test(passport)) {
      errs.push({ field: 'passport', msg: '여권번호 자릿수가 맞지 않아요. 영문1+숫자7+영문1(P1234567A) 또는 영문2+숫자7(EB1234567), 총 9자리예요.' });
    }

    // 3) Date of birth
    if (!dob) {
      errs.push({ field: 'dob', msg: '생년월일을 입력하세요.' });
    } else {
      const age = calcAge(dob);
      if (age == null) {
        errs.push({ field: 'dob', msg: '생년월일을 올바른 날짜로 입력하세요.' });
      } else if (age < 18 || age > 38) {
        errs.push({ field: 'dob', msg: '만 ' + age + '세예요. EPS-TOPIK 응시 자격은 만 18~38세예요.' });
      }
    }

    // 4) Industry
    if (!industry) errs.push({ field: 'industry', msg: '응시 업종을 선택하세요. (Manufacturing / Agriculture / Construction)' });
    // 5) Region
    if (!region) errs.push({ field: 'region', msg: '시험 지역을 선택하세요.' });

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
    return '지역 시험장 (예시)';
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
          '<div><span class="ticket-tag">ADMISSION TICKET · 연습용</span><h3>EPS-TOPIK 응시표</h3></div>' +
          '<div class="ticket-photo" aria-hidden="true">📷<small>사진</small></div>' +
        '</div>' +
        '<div class="ticket-stamp">PRACTICE</div>' +
        '<div class="ticket-grid">' +
          '<div><span>수험번호</span><b>' + escapeHtml(no) + '</b></div>' +
          '<div><span>영문 성명</span><b>' + escapeHtml(name) + '</b></div>' +
          '<div><span>여권번호</span><b>' + escapeHtml(passport) + '</b></div>' +
          '<div><span>생년월일</span><b>' + escapeHtml(dob) + '</b></div>' +
          '<div><span>응시 업종</span><b>' + escapeHtml(industry) + '</b></div>' +
          '<div><span>시험 지역</span><b>' + escapeHtml(region) + '</b></div>' +
          '<div><span>시험 일시 (예시)</span><b>2027-02-14 (일) 09:00</b></div>' +
          '<div><span>시험장 (예시)</span><b>' + escapeHtml(venue) + '</b></div>' +
        '</div>' +
        '<div class="ticket-barcode" aria-hidden="true"></div>' +
        '<p class="ticket-note">준비물: 여권, 이 수험표, 검은색 펜 · 시험 시작 30분 전 도착<br>※ 연습용 수험표입니다. 실제 접수는 DMW EPS 포털에서 하세요.</p>' +
      '</div>';
  }

  function checkForm() {
    clearFormErrors();
    const errs = validateForm();
    if (errs.length > 0) {
      $('formTicketWrap').hidden = true;
      $('formTicketWrap').innerHTML = '';
      $('formErrorBox').hidden = false;
      $('formErrorTitle').textContent = '고쳐야 할 곳이 ' + errs.length + '개 있어요';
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
    $('selIndustry').value = 'Manufacturing — 제조업';
    $('selRegion').value = 'Metro Manila — 메트로 마닐라';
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

  /* ---------- Ranking ---------- */
  function getRanking() {
    const all = CLASSMATES.map(function (c) { return Object.assign({}, c); });
    all.push({ name: '나 (Demo)', xp: state.xp, streak: state.streak, emoji: '🦊', me: true });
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

    $('myRankBig').textContent = myPos + '위';
    $('myXpBig').textContent = state.xp + ' XP';
    $('myGap').textContent = above ? (gap <= 0 ? '동점 — 한 문제!' : gap + ' XP') : '1위! 👑';

    const medals = ['🥇', '🥈', '🥉'];
    $('rankList').innerHTML = ranking.map(function (r, idx) {
      const pos = idx + 1;
      const posHtml = pos <= 3
        ? '<span class="rank-pos medal" aria-label="' + pos + '위">' + medals[pos - 1] + '</span>'
        : '<span class="rank-pos">' + pos + '</span>';
      return '<div class="rank-row' + (r.me ? ' is-me' : '') + '">' +
        posHtml +
        '<span class="rank-ava" aria-hidden="true">' + r.emoji + '</span>' +
        '<div class="rank-info">' +
          '<b>' + escapeHtml(r.name) + (r.me ? ' <i class="me-chip">나</i>' : '') + '</b>' +
          '<span>🔥 ' + r.streak + '일 연속 출석</span>' +
          '<div class="rank-bar"><i style="width:' + Math.max(6, Math.round(r.xp / maxXp * 100)) + '%"></i></div>' +
        '</div>' +
        '<span class="rank-xp">' + r.xp + '<small>XP</small></span>' +
      '</div>';
    }).join('');

    if (myPos < state.myRankPrev) {
      const meRow = $('rankList').querySelector('.rank-row.is-me');
      if (meRow) meRow.classList.add('is-up');
      (function (p) {
        setTimeout(function () { showToast('🏆 ' + p + '위로 올라왔어요!', 2400); }, 900);
      })(myPos);
    }
    state.myRankPrev = myPos;
  }

  /* ---------- Init ---------- */
  function init() {
    initWords();
    initLunch();
    initForm();
    renderQuizQuestion();
    renderExamQuestions();
    renderRanking();
    updateHeader(false);
    updateHomeStatus();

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
