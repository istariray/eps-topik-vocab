/* =========================================================================
   EPS-TOPIK MASTER VOCABULARY 2,200 · Commercial Web E-Vocab
   Korean · Tagalog · English · Vanilla JS + Supabase (vocab_* tables only)
   Buyer UI: English / Tagalog (default English)
   Admin UI: Korean / English bilingual
   ========================================================================= */
(function () {
  'use strict';

  var DATA = window.GDI_VOCAB;
  if (!DATA || !Array.isArray(DATA.words)) {
    console.error('words-data.js is not loaded.');
    return;
  }

  var DAYS_BY_DAY = {};
  DATA.days.forEach(function (d) { DAYS_BY_DAY[d.day] = d; });

  function normalizeWord(raw) {
    var w = {};
    for (var k in raw) { if (Object.prototype.hasOwnProperty.call(raw, k)) w[k] = raw[k]; }
    w.id = String(raw.id);
    w.day = Number(raw.day);
    if (raw.part != null) w.part = Number(raw.part);
    return w;
  }

  var SAMPLE_WORDS = DATA.words.map(normalizeWord); // Day 1–4 (100 words) — always in words-data.js
  var WORDS = [];
  var TOTAL = 0;
  var WORDS_BY_ID = {};
  var validIds = {};
  var paidWordsLoaded = false;
  var paidWordsLoading = null;

  function rebuildWordIndex(list) {
    WORDS = list;
    TOTAL = WORDS.length;
    WORDS_BY_ID = {};
    validIds = {};
    WORDS.forEach(function (w) { WORDS_BY_ID[w.id] = w; validIds[w.id] = true; });
  }

  function resetPaidWords() {
    paidWordsLoaded = false;
    paidWordsLoading = null;
    if (WORDS !== SAMPLE_WORDS) rebuildWordIndex(SAMPLE_WORDS);
  }

  rebuildWordIndex(SAMPLE_WORDS);

  var STORAGE_KEY = 'gdi_eps_vocab_v1';
  var SESSION_KEY = 'gdi_vocab_session_id';
  var LANG_KEY = 'gdi_vocab_lang';
  var AUTH_STORAGE_KEY = 'gdi_vocab_auth';
  var GUEST_KEY = 'gdi_vocab_guest_sample';
  var FREE_MAX_DAY = 4;              // Day 1–4 = 100 free sample words
  var FREE_SAMPLE_WORDS = 100;
  var RING_CIRCUMFERENCE = 2 * Math.PI * 52;
  var POLL_MS = 8000;

  /* ======================================================================
     I18N (buyer UI: EN default / TL)
     ====================================================================== */
  var I18N = {
    en: {
      loading: 'Loading…',
      nav_home: 'Home', nav_learn: 'Vocabulary', nav_flash: 'Flashcards', nav_quiz: 'Mini Quiz', nav_admin: 'Admin',
      logout: 'Log out',
      auth_eyebrow: 'EPS-TOPIK · 110-DAY PLAN',
      auth_title: 'Master 2,200 EPS-TOPIK words — Korean · Tagalog · English',
      auth_sub: 'For Filipino workers preparing for the EPS-TOPIK test. Preview 100 words free, or activate a one-time license code to unlock the full 2,200-word, 110-day course.',
      auth_foot: 'EPS-TOPIK MASTER VOCABULARY 2,200 · One license code = one account, one device at a time.',
      tab_signin: 'Sign In', tab_activate: 'Activate with License Code', tab_free: 'Free Sample',
      field_name: 'Full name', field_email: 'Email', field_password: 'Password', field_code: 'License code',
      signin_btn: 'Sign In', activate_btn: 'Activate & Start Learning',
      activate_hint: 'One license code = one account. Codes look like GDI-XXXX-XXXX. (GDI admin accounts are recognized automatically — no code needed.)',
      free_title: 'Free Sample — Day 1–4 (100 Words)',
      free_desc: 'Try the first 100 essential words and the full 110-day roadmap without signing in. Days 5–110 (2,100 words) unlock when you activate a license code.',
      free_btn: 'Try Free Sample (Day 1–4, 100 Words)',
      err_required: 'Please fill in all the fields.',
      err_email: 'Please enter a valid email address.',
      err_password_short: 'Password must be at least 6 characters.',
      err_code_required: 'Please enter your license code.',
      err_invalid_login: 'Wrong email or password.',
      err_email_exists: 'This email is already registered. Sign in with your password, then enter your license code.',
      err_confirm_email: 'Please confirm your email, then sign in.',
      err_invalid_code: 'Invalid license code. Please check the code and try again.',
      err_used_code: 'This license code has already been used on another account.',
      err_revoked_code: 'This license code has been revoked. Please contact GDI.',
      err_already_active: 'This account already has an active license.',
      err_generic: 'Something went wrong. Please try again.',
      err_network: 'Network error. Please check your connection and try again.',
      user_licensed: 'Licensed', user_admin: 'Admin', user_free: 'Free preview',
      banner_free: 'Free Preview — Day 1–4 · 100 words. Days 5–110 (2,100 words) unlock with a license code.',
      banner_btn: 'Enter License Code',
      banner_revoked: 'Your license has been revoked. Only the Free Preview (Day 1–4) is available.',
      modal_license_title: 'Enter License Code',
      modal_license_desc: 'Enter the one-time code you received from GDI to unlock Day 5–110 and all 2,200 words.',
      modal_activate_btn: 'Activate',
      btn_cancel: 'Cancel',
      kicked_title: 'Logged in from another device',
      kicked_msg: 'Your account was just used to sign in on another device. Only one device can use a license at a time, so this device has been logged out.',
      kicked_btn: 'OK',
      toast_license_activated: 'License activated! Full access unlocked.',
      toast_license_revoked: 'Your license was revoked. You are now in Free Preview mode.',
      toast_words_failed: 'Could not load the full word list. Please check your connection — retrying automatically.',
      toast_logged_out: 'You have been logged out.',
      toast_welcome: 'Welcome back, {name}!',
      toast_free_mode: 'Free sample mode: Day 1–4 (100 words).',
      toast_locked_guest: 'Sign in and activate a license code to unlock Day 5–110.',
      toast_no_tts: 'This browser does not support pronunciation audio.',
      toast_tts_fail: 'Could not play the audio.',
      toast_rate: 'Audio speed {r}x',
      toast_reset: 'Study progress has been reset.',
      toast_shuffled: 'Cards shuffled.',
      toast_known: '{word} · Memorized',
      toast_review: '{word} · Needs review',

      hero_eyebrow: 'EPS-TOPIK · 2,200 WORDS · 110 DAYS',
      hero_sub: 'Korean · Tagalog · English vocabulary for Filipino EPS-TOPIK learners.<br>Start with <strong>100 free words</strong>, then finish the full <strong>2,200-word 110-day plan</strong>.',
      badge_words: 'total words', badge_free: 'free sample words', badge_days: 'day plan', badge_langs: '3 languages',
      hero_percent: 'Memorized', stat_known: 'Memorized', stat_review: 'Needs review', stat_unseen: 'Not studied',
      reset_progress: 'Reset progress',
      reset_confirm: 'Reset all study progress (memorized, needs review, quiz records)?',
      cta_start: 'Start learning', cta_flash: 'Practice flashcards', cta_quiz: 'Take mini quiz',
      mode_learn_title: 'Vocabulary', mode_learn_desc: 'Day-by-day cards & list, search, audio, memorization marks',
      mode_flash_title: 'Flashcards', mode_flash_desc: 'Front: Korean → tap to see Tagalog · English · example · exam tip',
      mode_quiz_title: 'Mini Quiz', mode_quiz_desc: '4-choice instant scoring with explanations for exam traps',
      roadmap_kicker: 'FULL BOOK ROADMAP', roadmap_title: 'Full 2,200-word roadmap', roadmap_sub: 'Part 1–4',
      free_pill: 'Free sample: 100 words (Day 1–4)', full_pill: 'License active — full access',
      rm_words_unit: 'words', rm_go: 'Try →', rm_locked: '🔒 License required', rm_included: 'Included in full edition',
      plan_kicker: '110-DAY PASS PLAN', plan_title: '110-Day Pass Plan — 20 words × 110 days = 2,200 words',
      plan_step1_t: 'Study 20 words a day', plan_step1_d: 'Learn meaning, example and exam tips in the vocabulary cards; repeat aloud with audio.',
      plan_step2_t: 'Review with flashcards', plan_step2_d: 'See only the Korean, say the Tagalog/English meaning, then flip to check.',
      plan_step3_t: 'Weekend mini quiz', plan_step3_d: 'Filter tricky words with 4-choice quizzes and re-study the ones marked “Needs review”.',
      plan_daily: 'Daily life 1,465', plan_daily_s: 'Part 1 (920) + Part 2 (545)',
      plan_work: 'Work life 690', plan_work_s: 'Part 3 (690)',
      plan_trap: 'Trap bonus 45', plan_trap_s: 'Part 4 (45 + trap pairs)',
      plan_total: 'Total words',

      learn_kicker_free: 'FREE SAMPLE · DAY 1–4 · 100 WORDS', learn_kicker_full: 'LICENSED · ALL DAYS',
      learn_title: 'Vocabulary',
      learn_desc: 'See Korean · Tagalog · English together, listen to the pronunciation, and mark what you have memorized.',
      speed_label: 'Audio speed', rate_slow: '0.75x Slow', rate_norm: '1.0x Normal',
      search_ph: 'Search Korean · English · Tagalog (e.g. safety helmet)',
      status_all: 'All', status_known: 'Memorized', status_review: 'Needs review', status_unseen: 'Not studied',
      layout_card: 'Card view', layout_list: 'List view',
      day_all: 'All', day_locked_chip: 'Day 5–110 🔒',
      meta_shown: '<strong>{n}</strong> words shown',
      meta_counts: 'Memorized <strong>{k}</strong> · Needs review <strong>{r}</strong> · Not studied <strong>{u}</strong>',
      meta_free_prefix: 'Free sample {s} · ',
      empty_title: 'No words found', empty_desc: 'Try another keyword or change the filter to “All”.', empty_reset: 'Reset filters',
      badge_known: '✓ Memorized', badge_review: '↻ Needs review',
      detail_show: 'Show examples · exam tips ▾', detail_hide: 'Hide examples · exam tips ▴',
      tip_label: 'Exam tip', pair_label: 'Pair',
      wc_mark_known: '✓ Memorized', wc_mark_review: '↻ Needs review',
      speak_word_aria: '{word} pronunciation', speak_example_aria: 'Example pronunciation',
      locked_title: 'Day 5–110 requires a license code',
      locked_desc: '2,100 more words unlock the moment you activate your one-time license code.',

      flash_kicker: 'TAP · FLIP · REMEMBER', flash_title: 'Flashcards',
      flash_desc: 'Look at the Korean on the front, say the meaning, then tap the card to check.',
      flash_tip: '💡 Tap the card or press Space to flip · ← → to move',
      shuffle_btn: '🔀 Shuffle', flash_prev: '← Prev', flash_next: 'Next →',
      flash_known: '✓ Memorized', flash_review: '↻ Needs review', flash_flip: 'Flip card',
      fc_hint: 'Tap card to see meaning · TAP TO FLIP', fc_empty: 'No cards',

      quiz_kicker: '4-CHOICE MINI QUIZ', quiz_title: 'Mini Quiz',
      quiz_desc: 'Mix Korean → meaning and meaning → Korean questions to build real test instincts.',
      quiz_range: 'Range', quiz_all_words: 'All {n} words',
      quiz_type: 'Question type', qtype_mixed: 'Mixed (recommended)', qtype_ko2mean: 'Korean → meaning (TL/EN)', qtype_mean2ko: 'Meaning → Korean',
      quiz_count: 'Number of questions', qcount_10: '10 questions', qcount_20: '20 questions',
      quiz_best_none: 'Best score: none yet', quiz_best: 'Best score: {p}% · {n} attempts',
      quiz_start: 'Start quiz →', quiz_score_live: 'Correct {n}',
      qtype_mean2ko_l: 'Meaning → Korean word', qtype_ko2tl: 'Korean → Tagalog meaning', qtype_ko2en: 'Korean → English meaning',
      quiz_next: 'Next question →', quiz_see_result: 'See result →',
      quiz_correct: 'Correct!', quiz_wrong: 'Sorry, that’s wrong.',
      quiz_retry: 'Retry with same settings', quiz_change: 'Change settings',
      result_kicker: 'QUIZ RESULT',
      res_h1: 'Excellent! Test instincts complete 🔥', res_m1: 'Almost all correct. Review the few missed words and this range is perfect.',
      res_h2: 'Nice! Polish the traps and you’re ready 💪', res_m2: 'Good basics. Re-read the “Exam tip” for the missed words below.',
      res_h3: 'Halfway there! Review needed 📘', res_m3: 'Re-study the missed words in Vocabulary and run the flashcards once more.',
      res_h4: 'Step by step from the basics 🌱', res_m4: 'It’s okay! Read the examples and exam tips in the word cards first, then try again.',
      rr_empty: '🎉 Perfect! No wrong answers.', rr_meaning: 'Meaning · ', rr_answer: 'Answer · ', rr_chosen: 'Your answer · ',

      footer_small: 'Full 2,200 words = Daily life 1,465 + Work life 690 + Trap bonus 45 · 110-day pass plan'
    },
    tl: {
      loading: 'Naglo-load…',
      nav_home: 'Home', nav_learn: 'Talasalitaan', nav_flash: 'Flashcards', nav_quiz: 'Mini Quiz', nav_admin: 'Admin',
      logout: 'Mag-log out',
      auth_eyebrow: 'EPS-TOPIK · 110-ARAW NA PLANO',
      auth_title: 'Kabisaduhin ang 2,200 salita ng EPS-TOPIK — Koreano · Tagalog · Ingles',
      auth_sub: 'Para sa mga Pilipinong manggagawa na naghahanda sa EPS-TOPIK. Subukan ang 100 salita nang libre, o i-activate ang one-time license code para mabuksan ang buong 2,200 salita at 110-araw na kurso.',
      auth_foot: 'EPS-TOPIK MASTER VOCABULARY 2,200 · Isang license code = isang account, isang device sa isang pagkakataon.',
      tab_signin: 'Mag-sign In', tab_activate: 'I-activate ang License Code', tab_free: 'Libreng Sample',
      field_name: 'Buong pangalan', field_email: 'Email', field_password: 'Password', field_code: 'License code',
      signin_btn: 'Mag-sign In', activate_btn: 'I-activate at Magsimula',
      activate_hint: 'Isang license code = isang account. Ang code ay parang GDI-XXXX-XXXX. (Auto-recognized ang GDI admin accounts — hindi kailangan ng code.)',
      free_title: 'Libreng Sample — Day 1–4 (100 Salita)',
      free_desc: 'Subukan ang unang 100 mahahalagang salita at ang buong 110-araw na roadmap nang hindi nag-sign in. Bubuksan ang Day 5–110 (2,100 salita) kapag nag-activate ka ng license code.',
      free_btn: 'Try Free Sample (Day 1–4, 100 Words)',
      err_required: 'Punan ang lahat ng fields.',
      err_email: 'Maglagay ng tamang email address.',
      err_password_short: 'Dapat hindi bababa sa 6 na character ang password.',
      err_code_required: 'Ilagay ang iyong license code.',
      err_invalid_login: 'Mali ang email o password.',
      err_email_exists: 'Nakarehistro na ang email na ito. Mag-sign in gamit ang password, pagkatapos ilagay ang license code.',
      err_confirm_email: 'Kumpirmahin muna ang email, pagkatapos mag-sign in.',
      err_invalid_code: 'Hindi wastong license code. Tingnan muli ang code at subukan ulit.',
      err_used_code: 'Nagamit na ang license code na ito sa ibang account.',
      err_revoked_code: 'Na-revoke na ang license code na ito. Makipag-ugnayan sa GDI.',
      err_already_active: 'May aktibong lisensya na ang account na ito.',
      err_generic: 'May nangyaring mali. Subukan ulit.',
      err_network: 'May problema sa network. Tingnan ang koneksyon at subukan ulit.',
      user_licensed: 'Lisensyado', user_admin: 'Admin', user_free: 'Libreng preview',
      banner_free: 'Libreng Preview — Day 1–4 · 100 salita. Bubuksan ang Day 5–110 (2,100 salita) sa license code.',
      banner_btn: 'Ilagay ang License Code',
      banner_revoked: 'Na-revoke ang lisensya mo. Libreng Preview (Day 1–4) na lang ang available.',
      modal_license_title: 'Ilagay ang License Code',
      modal_license_desc: 'Ilagay ang one-time code na natanggap mo mula sa GDI para mabuksan ang Day 5–110 at lahat ng 2,200 salita.',
      modal_activate_btn: 'I-activate',
      btn_cancel: 'Kanselahin',
      kicked_title: 'Naka-log in sa ibang device',
      kicked_msg: 'Ginamit lang ang account mo para mag-sign in sa ibang device. Isang device lang ang puwedeng gumamit ng lisensya sa isang pagkakataon, kaya na-log out ang device na ito.',
      kicked_btn: 'OK',
      toast_license_activated: 'Naka-activate ang lisensya! Buksan ang buong access.',
      toast_license_revoked: 'Na-revoke ang lisensya mo. Nasa Libreng Preview mode ka na.',
      toast_words_failed: 'Hindi na-load ang buong listahan. Suriin ang koneksyon — awtomatikong susubukan ulit.',
      toast_logged_out: 'Naka-log out ka na.',
      toast_welcome: 'Maligayang pagbabalik, {name}!',
      toast_free_mode: 'Libreng sample mode: Day 1–4 (100 salita).',
      toast_locked_guest: 'Mag-sign in at mag-activate ng license code para mabuksan ang Day 5–110.',
      toast_no_tts: 'Hindi sinusuportahan ng browser na ito ang audio ng pagbigkas.',
      toast_tts_fail: 'Hindi na-play ang audio.',
      toast_rate: 'Bilis ng audio {r}x',
      toast_reset: 'Na-reset ang progreso sa pag-aaral.',
      toast_shuffled: 'Hinahalo ang mga card.',
      toast_known: '{word} · Kabisado',
      toast_review: '{word} · Kailangan ng review',

      hero_eyebrow: 'EPS-TOPIK · 2,200 SALITA · 110 ARAW',
      hero_sub: 'Koreano · Tagalog · Ingles na bokabularyo para sa mga Pilipinong nag-aaral ng EPS-TOPIK.<br>Magsimula sa <strong>100 libreng salita</strong>, tapos tapusin ang buong <strong>2,200-salita na 110-araw na plano</strong>.',
      badge_words: 'kabuuang salita', badge_free: 'libreng sample na salita', badge_days: 'araw na plano', badge_langs: '3 wika',
      hero_percent: 'Kabisado', stat_known: 'Kabisado', stat_review: 'Kailangan ng review', stat_unseen: 'Hindi pa napag-aralan',
      reset_progress: 'I-reset ang progreso',
      reset_confirm: 'I-reset ang lahat ng progreso (kabisado, kailangan ng review, quiz records)?',
      cta_start: 'Simulan ang pag-aaral', cta_flash: 'Mag-flashcards', cta_quiz: 'Mag-mini quiz',
      mode_learn_title: 'Talasalitaan', mode_learn_desc: 'Araw-araw na cards at listahan, paghahanap, audio, marka ng kabisado',
      mode_flash_title: 'Flashcards', mode_flash_desc: 'Harap: Koreano → pindutin para makita ang Tagalog · Ingles · halimbawa · exam tip',
      mode_quiz_title: 'Mini Quiz', mode_quiz_desc: '4 na pagpipilian, instant score at paliwanag sa mga exam trap',
      roadmap_kicker: 'BUONG ROADMAP NG LIBRO', roadmap_title: 'Buong 2,200-salita na roadmap', roadmap_sub: 'Part 1–4',
      free_pill: 'Libreng sample: 100 salita (Day 1–4)', full_pill: 'Aktibo ang lisensya — buong access',
      rm_words_unit: 'salita', rm_go: 'Subukan →', rm_locked: '🔒 Kailangan ng lisensya', rm_included: 'Kasama sa full edition',
      plan_kicker: '110-ARAW NA PASS PLAN', plan_title: '110-Araw na Pass Plan — 20 salita × 110 araw = 2,200 salita',
      plan_step1_t: 'Mag-aral ng 20 salita kada araw', plan_step1_d: 'Pag-aralan ang kahulugan, halimbawa at exam tip sa mga word card; ulitin nang malakas kasama ang audio.',
      plan_step2_t: 'Mag-review gamit ang flashcards', plan_step2_d: 'Tumingin lang sa Koreano, sabihin ang kahulugan sa Tagalog/Ingles, tapos i-flip para tingnan.',
      plan_step3_t: 'Mini quiz sa weekend', plan_step3_d: 'Salain ang nakakalitong salita gamit ang 4-choice quiz at balikan ang may markang “Kailangan ng review”.',
      plan_daily: 'Araw-araw na buhay 1,465', plan_daily_s: 'Part 1 (920) + Part 2 (545)',
      plan_work: 'Buhay-trabaho 690', plan_work_s: 'Part 3 (690)',
      plan_trap: 'Trap bonus 45', plan_trap_s: 'Part 4 (45 + trap pairs)',
      plan_total: 'Kabuuang salita',

      learn_kicker_free: 'LIBRENG SAMPLE · DAY 1–4 · 100 SALITA', learn_kicker_full: 'LISENSYADO · LAHAT NG ARAW',
      learn_title: 'Talasalitaan',
      learn_desc: 'Tingnan ang Koreano · Tagalog · Ingles nang sabay, pakinggan ang pagbigkas, at markahan ang kabisado mo na.',
      speed_label: 'Bilis ng audio', rate_slow: '0.75x Mabagal', rate_norm: '1.0x Normal',
      search_ph: 'Maghanap: Koreano · Ingles · Tagalog (hal. safety helmet)',
      status_all: 'Lahat', status_known: 'Kabisado', status_review: 'Kailangan ng review', status_unseen: 'Hindi pa napag-aralan',
      layout_card: 'Card view', layout_list: 'Listahan',
      day_all: 'Lahat', day_locked_chip: 'Day 5–110 🔒',
      meta_shown: '<strong>{n}</strong> salita ang nakikita',
      meta_counts: 'Kabisado <strong>{k}</strong> · Kailangan ng review <strong>{r}</strong> · Hindi pa napag-aralan <strong>{u}</strong>',
      meta_free_prefix: 'Libreng sample {s} · ',
      empty_title: 'Walang nahanap na salita', empty_desc: 'Subukan ang ibang keyword o palitan ang filter sa “Lahat”.', empty_reset: 'I-reset ang filter',
      badge_known: '✓ Kabisado', badge_review: '↻ Kailangan ng review',
      detail_show: 'Ipakita ang halimbawa · exam tip ▾', detail_hide: 'Itago ang halimbawa · exam tip ▴',
      tip_label: 'Exam tip', pair_label: 'Kapareha',
      wc_mark_known: '✓ Kabisado', wc_mark_review: '↻ Kailangan ng review',
      speak_word_aria: 'Pagbigkas ng {word}', speak_example_aria: 'Pagbigkas ng halimbawa',
      locked_title: 'Kailangan ng license code para sa Day 5–110',
      locked_desc: 'Bubuksan ang iba pang 2,100 salita sa sandaling i-activate mo ang one-time license code.',

      flash_kicker: 'PINDUTIN · I-FLIP · TANDAAN', flash_title: 'Flashcards',
      flash_desc: 'Tingnan ang Koreano sa harap, sabihin ang kahulugan, tapos pindutin ang card para tingnan.',
      flash_tip: '💡 Pindutin ang card o Space para i-flip · ← → para lumipat',
      shuffle_btn: '🔀 I-shuffle', flash_prev: '← Nauna', flash_next: 'Susunod →',
      flash_known: '✓ Kabisado', flash_review: '↻ Kailangan ng review', flash_flip: 'I-flip ang card',
      fc_hint: 'Pindutin ang card para sa kahulugan · TAP TO FLIP', fc_empty: 'Walang card',

      quiz_kicker: '4-CHOICE NA MINI QUIZ', quiz_title: 'Mini Quiz',
      quiz_desc: 'Pagsamahin ang Koreano → kahulugan at kahulugan → Koreano para masanay sa tunay na test.',
      quiz_range: 'Saklaw', quiz_all_words: 'Lahat ng {n} salita',
      quiz_type: 'Uri ng tanong', qtype_mixed: 'Halo (rekomendado)', qtype_ko2mean: 'Koreano → kahulugan (TL/EN)', qtype_mean2ko: 'Kahulugan → Koreano',
      quiz_count: 'Bilang ng tanong', qcount_10: '10 tanong', qcount_20: '20 tanong',
      quiz_best_none: 'Pinakamataas na score: wala pa', quiz_best: 'Pinakamataas na score: {p}% · {n} beses',
      quiz_start: 'Simulan ang quiz →', quiz_score_live: 'Tama {n}',
      qtype_mean2ko_l: 'Kahulugan → salitang Koreano', qtype_ko2tl: 'Koreano → kahulugang Tagalog', qtype_ko2en: 'Koreano → kahulugang Ingles',
      quiz_next: 'Susunod na tanong →', quiz_see_result: 'Tingnan ang resulta →',
      quiz_correct: 'Tama!', quiz_wrong: 'Paumanhin, mali.',
      quiz_retry: 'Subukan ulit sa parehong setting', quiz_change: 'Palitan ang setting',
      result_kicker: 'RESULTA NG QUIZ',
      res_h1: 'Napakahusay! Kumpleto na ang test instincts 🔥', res_m1: 'Halos lahat tama. I-review ang kakaunting mali at perpekto na ang saklaw na ito.',
      res_h2: 'Magaling! Ayusin ang mga trap at ready ka na 💪', res_m2: 'Maganda ang basic. Basahin ulit ang “Exam tip” ng mga maling sagot sa ibaba.',
      res_h3: 'Kalahati na! Kailangan ng review 📘', res_m3: 'Balikan ang mga maling salita sa Talasalitaan at mag-flashcards ulit.',
      res_h4: 'Hakbang-hakbang mula sa basic 🌱', res_m4: 'Okay lang! Basahin muna ang halimbawa at exam tip sa word cards, tapos subukan ulit.',
      rr_empty: '🎉 Perpekto! Walang maling sagot.', rr_meaning: 'Kahulugan · ', rr_answer: 'Sagot · ', rr_chosen: 'Napili mo · ',

      footer_small: 'Kabuuang 2,200 salita = Araw-araw na buhay 1,465 + Buhay-trabaho 690 + Trap bonus 45 · 110-araw na pass plan'
    }
  };

  /* Day names in Tagalog (English uses data.title_en) */
  var DAY_TL = {
    1: { title: 'Mga Pandiwa at Utos sa Trabaho' },
    2: { title: 'Mga Palatandaan ng Kaligtasan at PPE' },
    3: { title: 'Mga Pares ng Kabaligtaran (Antonyms)' },
    4: { title: 'Ospital, Bangko at Visa' }
  };

  /* Roadmap card content (data-file roadmap is Korean; buyer UI localized here) */
  var ROADMAP_I18N = {
    en: {
      1: { title: 'Daily Life Essentials I', desc: 'Housing, food, shopping, transport, family, time & weather — the most frequent EPS-TOPIK listening & reading basics.', topics: ['Housing', 'Food', 'Shopping', 'Transport', 'Family', 'Time & Weather'], note: 'Included in full edition (Days 5–50)' },
      2: { title: 'Daily Life II — Hospital, Bank & Visa', desc: 'Hospital, pharmacy, bank, money exchange, visa, immigration, public offices — everyday admin vocabulary for Filipino workers.', topics: ['Hospital & Pharmacy', 'Bank & Exchange', 'Visa & Immigration', 'Alien Registration'], note: 'Includes sample Day 4 (25 words free)' },
      3: { title: 'Workplace & Industrial Safety', desc: 'Essential workplace verbs & instructions, safety signs & PPE, tools & machinery, working conditions.', topics: ['Workplace verbs', 'Safety & PPE', 'Signs & Warnings', 'Tools & Process'], note: 'Includes sample Day 1·2 (50 words free)' },
      4: { title: 'Trap Pairs & Final Check', desc: '20 final trap words + the 25 sample trap pairs + a real mini test — 45 words in Part 4.', topics: ['Antonym pairs', 'Confusing words', 'Mini test'], note: 'Includes sample Day 3 (25 words free)' }
    },
    tl: {
      1: { title: 'Araw-araw na Buhay I', desc: 'Tirahan, pagkain, pamimili, transportasyon, pamilya, oras at panahon — pinakamadalas sa EPS-TOPIK listening at reading.', topics: ['Tirahan', 'Pagkain', 'Pamimili', 'Transportasyon', 'Pamilya', 'Oras at Panahon'], note: 'Kasama sa full edition (Days 5–50)' },
      2: { title: 'Araw-araw na Buhay II — Ospital, Bangko at Visa', desc: 'Ospital, botika, bangko, palitan ng pera, visa, immigration, pampublikong opisina — pang-araw-araw na admin na salita.', topics: ['Ospital at Botika', 'Bangko at Palitan', 'Visa at Immigration', 'Alien Registration'], note: 'Kasama ang sample Day 4 (25 salita libre)' },
      3: { title: 'Trabaho at Kaligtasan sa Industriya', desc: 'Mahahalagang pandiwa at utos sa trabaho, safety signs at PPE, kagamitan at makina, kondisyon sa trabaho.', topics: ['Pandiwa sa Trabaho', 'Kaligtasan at PPE', 'Mga Palatandaan', 'Kagamitan at Proseso'], note: 'Kasama ang sample Day 1·2 (50 salita libre)' },
      4: { title: 'Mga Trap na Pares at Final Check', desc: '20 final trap words + ang 25 sample trap pairs + mini test — 45 salita sa Part 4.', topics: ['Pares ng Antonym', 'Nakalilitong Salita', 'Mini Test'], note: 'Kasama ang sample Day 3 (25 salita libre)' }
    }
  };

  var POS_I18N = {
    en: { '동사': 'verb', '명사': 'noun', '형용사': 'adjective', '부사': 'adverb', '표현': 'expression', '접속사': 'conjunction' },
    tl: { '동사': 'pandiwa', '명사': 'pangngalan', '형용사': 'pang-uri', '부사': 'pang-abay', '표현': 'ekspresyon', '접속사': 'pang-ugnay' }
  };

  var ADMIN_STATUS_LABEL = {
    unused: '미사용 / Unused',
    active: '사용 중 / Active',
    revoked: '정지됨 / Revoked'
  };

  var LANG = 'en';
  try { LANG = localStorage.getItem(LANG_KEY) === 'tl' ? 'tl' : 'en'; } catch (e) { LANG = 'en'; }

  function t(key, vars) {
    var dict = I18N[LANG] || I18N.en;
    var s = dict[key];
    if (s == null) s = I18N.en[key];
    if (s == null) s = key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        s = s.replace(new RegExp('\\{' + k + '\\}', 'g'), String(vars[k]));
      });
    }
    return s;
  }

  /* ---------------------------------------------------------------- helpers */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function fmt(n) { return Number(n).toLocaleString('en-US'); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }
  function wordNumber(w) {
    var sid = String(w.id);
    if (sid.indexOf('-') !== -1) return parseInt(sid.split('-')[1], 10) || 0;
    var id = parseInt(sid, 10) || 0;
    var day = Number(w.day) || 1;
    var start;
    if (day <= 4) start = (day - 1) * 25 + 1;
    else if (day <= 108) start = 101 + (day - 5) * 20;
    else start = 2181 + (day - 109) * 10;
    return Math.max(1, id - start + 1);
  }
  function dayColor(w) { var d = DAYS_BY_DAY[w.day]; return d ? d.color : '#0E9F6E'; }
  function dayShortName(day) {
    var d = DAYS_BY_DAY[day];
    if (!d) return 'Day ' + day;
    if (LANG === 'tl' && DAY_TL[day]) return DAY_TL[day].title;
    return d.title_en || d.short;
  }
  function dayLabel(w) {
    return 'Day ' + w.day + ' · ' + dayShortName(w.day);
  }
  function posLabel(pos) {
    var m = POS_I18N[LANG] || POS_I18N.en;
    return m[pos] || pos;
  }

  /* ======================================================================
     ACCESS STATE
     ====================================================================== */
  var client = null;
  var access = { auth: false, mode: 'free', user: null, license: null, sessionId: null };
  var kicked = false;
  var pollTimer = null;
  var lastCheck = 0;
  var checking = false;

  function getClient() {
    if (client) return client;
    var cfg = window.GDI_CONFIG || {};
    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
      console.error('Supabase JS library is not loaded.');
      return null;
    }
    if (!cfg.SUPABASE_URL || !cfg.SUPABASE_ANON_KEY) {
      console.error('config.js is missing SUPABASE_URL / SUPABASE_ANON_KEY.');
      return null;
    }
    client = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
        storageKey: AUTH_STORAGE_KEY
      }
    });
    return client;
  }

  function isLoggedIn() { return !!(access.auth && access.user); }
  function isAdmin() { return isLoggedIn() && access.mode === 'admin'; }
  function isLicensed() { return isLoggedIn() && (access.mode === 'licensed' || access.mode === 'admin'); }
  function hasRevokedLicense() { return isLoggedIn() && access.mode === 'free' && access.license && access.license.status === 'revoked'; }
  function visibleWords() {
    return isLicensed() ? WORDS : WORDS.filter(function (w) { return w.day <= FREE_MAX_DAY; });
  }
  function visibleTotal() { return visibleWords().length; }
  function availableDays() {
    return DATA.days.filter(function (d) { return isLicensed() || d.day <= FREE_MAX_DAY; });
  }
  function visibleIdMap() {
    var m = {};
    visibleWords().forEach(function (w) { m[w.id] = true; });
    return m;
  }
  function accountSignature() {
    if (!isLoggedIn()) return 'guest:' + access.mode;
    var lic = access.license;
    return [access.mode, access.user.id, access.user.email, access.user.full_name, access.user.role,
      lic ? lic.id + '|' + lic.code + '|' + lic.status : 'no-license'].join('|');
  }

  /* ======================================================================
     I18N STATIC APPLY
     ====================================================================== */
  function applyStaticI18n() {
    document.documentElement.lang = LANG === 'tl' ? 'tl' : 'en';
    $all('[data-i18n]').forEach(function (el) { el.textContent = t(el.getAttribute('data-i18n')); });
    $all('[data-i18n-html]').forEach(function (el) { el.innerHTML = t(el.getAttribute('data-i18n-html')); });
    $all('[data-i18n-ph]').forEach(function (el) { el.setAttribute('placeholder', t(el.getAttribute('data-i18n-ph'))); });
    $all('[data-i18n-aria]').forEach(function (el) { el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria'))); });
    $all('.lang-btn').forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-lang') === LANG); });
  }

  function setLang(lang) {
    LANG = lang === 'tl' ? 'tl' : 'en';
    try { localStorage.setItem(LANG_KEY, LANG); } catch (e) { /* ignore */ }
    applyStaticI18n();
    updateAccountUI();
    renderAllDynamic();
    if (state.quiz.questions.length && state.view === 'quiz' && !$('#quizPlay').hidden) renderQuestion();
    if (isAdmin()) renderAdminView();
  }

  /* ======================================================================
     PROGRESS STORAGE
     ====================================================================== */
  function storageKey() {
    return (isLoggedIn() && access.user && access.user.id) ? (STORAGE_KEY + ':' + access.user.id) : STORAGE_KEY;
  }

  function loadSaved() {
    try {
      var raw = localStorage.getItem(storageKey());
      return raw ? JSON.parse(raw) : {};
    } catch (e) { return {}; }
  }

  var state = {
    view: 'home',
    dayFilter: 'all',
    statusFilter: 'all',
    search: '',
    layout: 'card',
    speechRate: 1,
    known: new Set(),
    review: new Set(),
    flash: { day: 'all', deck: [], index: 0, flipped: false },
    quiz: { day: 'all', type: 'mixed', count: 10, questions: [], index: 0, score: 0, answered: false, wrong: [] },
    quizBest: null,
    quizAttempts: 0
  };

  function applySavedToState() {
    var saved = loadSaved();
    state.layout = saved.layout === 'list' ? 'list' : 'card';
    state.speechRate = Number(saved.speechRate) === 0.75 ? 0.75 : 1;
    state.known = new Set((saved.known || []).filter(function (id) { return validIds[id]; }));
    state.review = new Set((saved.review || []).filter(function (id) { return validIds[id]; }));
    state.quizBest = (typeof saved.quizBest === 'number') ? saved.quizBest : null;
    state.quizAttempts = Number(saved.quizAttempts) || 0;
    state.review.forEach(function (id) { if (state.known.has(id)) state.review.delete(id); });
  }

  function saveState() {
    try {
      localStorage.setItem(storageKey(), JSON.stringify({
        known: Array.from(state.known),
        review: Array.from(state.review),
        speechRate: state.speechRate,
        layout: state.layout,
        quizBest: state.quizBest,
        quizAttempts: state.quizAttempts
      }));
    } catch (e) { /* storage may be unavailable (private mode) */ }
  }

  function statusOf(id) {
    if (state.known.has(id)) return 'known';
    if (state.review.has(id)) return 'review';
    return 'unseen';
  }

  function syncProgressRow(id) {
    if (!isLoggedIn() || !client) return;
    var uid = access.user.id;
    var st = statusOf(id);
    var p;
    try {
      if (st === 'unseen') {
        p = client.from('vocab_progress').delete().eq('user_id', uid).eq('word_id', id);
      } else {
        p = client.from('vocab_progress').upsert(
          { user_id: uid, word_id: id, status: st, updated_at: new Date().toISOString() },
          { onConflict: 'user_id,word_id' }
        );
      }
      Promise.resolve(p).then(function (res) {
        if (res && res.error) console.warn('progress sync failed:', res.error.message);
      }).catch(function (e) { console.warn('progress sync failed:', e); });
    } catch (e) { console.warn('progress sync failed:', e); }
  }

  function pushAllProgressToDb() {
    if (!isLoggedIn() || !client) return;
    var uid = access.user.id;
    var rows = [];
    state.known.forEach(function (id) { if (validIds[id]) rows.push({ user_id: uid, word_id: id, status: 'known', updated_at: new Date().toISOString() }); });
    state.review.forEach(function (id) { if (validIds[id]) rows.push({ user_id: uid, word_id: id, status: 'review', updated_at: new Date().toISOString() }); });
    if (!rows.length) return;
    try {
      client.from('vocab_progress').upsert(rows, { onConflict: 'user_id,word_id' }).then(function (res) {
        if (res && res.error) console.warn('progress upload failed:', res.error.message);
      });
    } catch (e) { /* ignore */ }
  }

  function loadProgressFromDb() {
    if (!isLoggedIn() || !client) return Promise.resolve();
    var uid = access.user.id;
    return client.from('vocab_progress').select('word_id,status').eq('user_id', uid).then(function (res) {
      if (res.error) { console.warn('progress load failed:', res.error.message); return; }
      var data = res.data || [];
      if (data.length) {
        state.known = new Set();
        state.review = new Set();
        data.forEach(function (r) {
          if (!validIds[r.word_id]) return;
          if (r.status === 'known') state.known.add(r.word_id);
          else if (r.status === 'review') state.review.add(r.word_id);
        });
        state.review.forEach(function (id) { if (state.known.has(id)) state.review.delete(id); });
        saveState();
      } else if (state.known.size || state.review.size) {
        pushAllProgressToDb();
      }
      updateProgress();
      if (state.view === 'learn') renderWords();
      updateFlashMarkButtons();
    }).catch(function (e) { console.warn('progress load failed:', e); });
  }

  /* ------------------------------------------------------------------ toast */
  var toastTimer = null;
  function toast(msg) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-show'); }, 2400);
  }

  /* ----------------------------------------------------------------- speech */
  var voices = [];
  var activeUtterance = null;
  var speechSupported = ('speechSynthesis' in window) && (typeof window.SpeechSynthesisUtterance !== 'undefined');

  function loadVoices() {
    if (!speechSupported) return;
    try { voices = window.speechSynthesis.getVoices() || []; } catch (e) { voices = []; }
  }
  if (speechSupported) {
    loadVoices();
    try {
      if (typeof window.speechSynthesis.addEventListener === 'function') {
        window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
      } else {
        window.speechSynthesis.onvoiceschanged = loadVoices;
      }
    } catch (e) { /* ignore */ }
  }
  function koreanVoice() {
    for (var i = 0; i < voices.length; i++) {
      if (/^ko([-_]|$)/i.test(voices[i].lang || '')) return voices[i];
    }
    return null;
  }

  function speak(text, btn) {
    if (!speechSupported) {
      toast(t('toast_no_tts'));
      return;
    }
    loadVoices();
    try { window.speechSynthesis.cancel(); } catch (e) { /* ignore */ }
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'ko-KR';
    u.rate = state.speechRate;
    u.pitch = 1;
    var v = koreanVoice();
    if (v) { try { u.voice = v; } catch (e) { /* ignore invalid voice object */ } }

    $all('.is-speaking').forEach(function (el) { el.classList.remove('is-speaking'); });
    if (btn) btn.classList.add('is-speaking');

    function clear() { if (btn) btn.classList.remove('is-speaking'); }
    u.onend = clear;
    u.onerror = clear;

    activeUtterance = u; // prevent GC of the utterance (Chrome bug)
    window.__gdiActiveUtterance = u;
    try {
      window.speechSynthesis.speak(u);
    } catch (e) {
      clear();
      toast(t('toast_tts_fail'));
    }
  }

  /* --------------------------------------------------------------- progress */
  function countVisible(set) {
    var map = visibleIdMap();
    var n = 0;
    set.forEach(function (id) { if (map[id]) n++; });
    return n;
  }

  function updateProgress() {
    var total = visibleTotal();
    var known = countVisible(state.known);
    var review = countVisible(state.review);
    var unseen = Math.max(0, total - known - review);
    var percent = total ? Math.round((known / total) * 100) : 0;

    $('#topProgressText').textContent = percent + '%';
    $('#heroPercent').textContent = percent + '%';
    $('#heroKnown').textContent = known;
    $('#heroReview').textContent = review;
    $('#heroUnseen').textContent = unseen;

    var ring = $('#heroRing');
    if (ring) {
      ring.style.strokeDasharray = RING_CIRCUMFERENCE.toFixed(1);
      ring.style.strokeDashoffset = (RING_CIRCUMFERENCE * (1 - percent / 100)).toFixed(1);
    }
  }

  /* ---------------------------------------------------------------- roadmap */
  function renderRoadmap() {
    var grid = $('#roadmapGrid');
    if (!grid) return;
    var partToDay = { 2: 4, 3: 1, 4: 3 };
    var dict = ROADMAP_I18N[LANG] || ROADMAP_I18N.en;
    var pill = $('#roadmapPill');
    if (pill) pill.textContent = isLicensed() ? t('full_pill') : t('free_pill');
    if (pill) pill.classList.toggle('is-full', isLicensed());

    grid.innerHTML = DATA.roadmap.map(function (r) {
      var loc = dict[r.part] || { title: r.title_en || r.title, desc: r.desc, topics: r.topics, note: r.sampleNote };
      var goDay = partToDay[r.part];
      var canGo = goDay && (isLicensed() || goDay <= FREE_MAX_DAY);
      var footRight;
      if (r.sample) {
        footRight = '<span class="rm-sample is-sample">✓ ' + esc(loc.note) + '</span>' +
          (canGo ? '<button type="button" class="rm-go" data-goto-day="' + goDay + '">' + esc(t('rm_go')) + '</button>' : '');
      } else if (isLicensed()) {
        footRight = '<span class="rm-sample">' + esc(t('rm_included')) + '</span>';
      } else {
        footRight = '<span class="rm-sample is-locked">' + esc(t('rm_locked')) + '</span>';
      }
      return '' +
        '<article class="roadmap-card" data-accent="' + esc(r.accent) + '">' +
          '<div class="rm-head">' +
            '<span class="rm-part">PART ' + r.part + '</span>' +
            '<span class="rm-days">' + esc(r.days) + '</span>' +
          '</div>' +
          '<h3 class="rm-title">' + esc(loc.title) + '</h3>' +
          '<p class="rm-desc">' + esc(loc.desc) + '</p>' +
          '<div class="rm-topics">' + loc.topics.map(function (tp) {
            return '<span class="topic-chip">' + esc(tp) + '</span>';
          }).join('') + '</div>' +
          '<div class="rm-foot">' +
            '<span class="rm-words">' + fmt(r.words) + ' <small>' + esc(t('rm_words_unit')) + '</small></span>' +
            footRight +
          '</div>' +
        '</article>';
    }).join('');
  }

  /* ------------------------------------------------------------- learn view */
  function renderDayChips() {
    var box = $('#dayChips');
    if (!box) return;
    var words = visibleWords();
    var html = '<button type="button" class="chip' + (state.dayFilter === 'all' ? ' is-active' : '') + '" data-day="all">' + esc(t('day_all')) + ' <span class="chip-count">' + words.length + '</span></button>';
    availableDays().forEach(function (d) {
      var n = words.filter(function (w) { return w.day === d.day; }).length;
      html += '<button type="button" class="chip' + (state.dayFilter === d.day ? ' is-active' : '') + '" data-day="' + d.day + '">' +
        '<span class="day-dot" style="background:' + d.color + '"></span>Day ' + d.day + ' · ' + esc(dayShortName(d.day)) +
        ' <span class="chip-count">' + n + '</span></button>';
    });
    if (!isLicensed()) {
      html += '<button type="button" class="chip chip-locked" data-day="locked">' + esc(t('day_locked_chip')) + '</button>';
    }
    box.innerHTML = html;
  }

  function renderStatusChips() {
    $all('#statusChips .chip').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-status') === state.statusFilter);
    });
    $all('[data-layout]').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-layout') === state.layout);
    });
  }

  function filteredWords() {
    var q = state.search.trim().toLowerCase();
    return visibleWords().filter(function (w) {
      if (state.dayFilter !== 'all' && w.day !== state.dayFilter) return false;
      var st = statusOf(w.id);
      if (state.statusFilter === 'known' && st !== 'known') return false;
      if (state.statusFilter === 'review' && st !== 'review') return false;
      if (state.statusFilter === 'unseen' && st !== 'unseen') return false;
      if (q) {
        var hay = [w.korean, w.pronunciation, w.english, w.tagalog, w.pos,
          w.example_ko, w.example_en, w.example_tl, w.tip, w.pair].join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
  }

  function wordCardHTML(w) {
    var st = statusOf(w.id);
    var color = dayColor(w);
    var badge = '';
    if (st === 'known') badge = '<span class="wc-status-badge is-known">' + esc(t('badge_known')) + '</span>';
    else if (st === 'review') badge = '<span class="wc-status-badge is-review">' + esc(t('badge_review')) + '</span>';

    return '' +
      '<article class="word-card' + (st === 'known' ? ' is-known' : st === 'review' ? ' is-review' : '') + '" data-id="' + esc(w.id) + '" style="--dc:' + color + '">' +
        '<div class="wc-top">' +
          '<span class="wc-num">' + pad2(wordNumber(w)) + '</span>' +
          '<span class="wc-pos">' + esc(posLabel(w.pos)) + '</span>' +
          '<span class="wc-day">' + esc(dayLabel(w)) + '</span>' +
          badge +
        '</div>' +
        '<div class="wc-main">' +
          '<div class="wc-ko-row">' +
            '<h3 class="wc-ko">' + esc(w.korean) + '</h3>' +
            '<button type="button" class="icon-btn speak-btn" data-action="speak-word" aria-label="' + esc(t('speak_word_aria', { word: w.korean })) + '" title="' + esc(t('speak_word_aria', { word: w.korean })) + '">🔊</button>' +
          '</div>' +
          '<p class="wc-pron">[' + esc(w.pronunciation) + ']</p>' +
          '<div class="wc-trans">' +
            '<p class="wc-line wc-tl"><span class="lang-tag tl">TL</span><span>' + esc(w.tagalog) + '</span></p>' +
            '<p class="wc-line wc-en"><span class="lang-tag en">EN</span><span>' + esc(w.english) + '</span></p>' +
          '</div>' +
        '</div>' +
        '<button type="button" class="wc-detail-toggle" data-action="toggle-detail" aria-expanded="false">' + esc(t('detail_show')) + '</button>' +
        '<div class="wc-example">' +
          '<div class="wc-ex-ko">' +
            '<p>' + esc(w.example_ko) + '</p>' +
            '<button type="button" class="icon-btn" data-action="speak-example" aria-label="' + esc(t('speak_example_aria')) + '" title="' + esc(t('speak_example_aria')) + '">🔊</button>' +
          '</div>' +
          '<p class="wc-ex-line"><span class="lang-tag tl">TL</span><span>' + esc(w.example_tl) + '</span></p>' +
          '<p class="wc-ex-line"><span class="lang-tag en">EN</span><span>' + esc(w.example_en) + '</span></p>' +
        '</div>' +
        '<div class="wc-extra">' +
          '<p class="wc-tip"><strong>' + esc(t('tip_label')) + '</strong> ' + esc(w.tip) + '</p>' +
          '<p class="wc-pair"><strong>' + esc(t('pair_label')) + '</strong> ' + esc(w.pair) + '</p>' +
        '</div>' +
        '<div class="wc-actions">' +
          '<button type="button" class="act known' + (st === 'known' ? ' is-active' : '') + '" data-action="mark-known" aria-pressed="' + (st === 'known') + '">' + esc(t('wc_mark_known')) + '</button>' +
          '<button type="button" class="act review' + (st === 'review' ? ' is-active' : '') + '" data-action="mark-review" aria-pressed="' + (st === 'review') + '">' + esc(t('wc_mark_review')) + '</button>' +
        '</div>' +
      '</article>';
  }

  function metaHTML(shown) {
    var total = visibleTotal();
    var known = countVisible(state.known);
    var review = countVisible(state.review);
    var unseen = Math.max(0, total - known - review);
    var prefix = isLicensed() ? '' : t('meta_free_prefix', { s: FREE_SAMPLE_WORDS });
    return '<span>' + t('meta_shown', { n: shown }) + '</span>' +
      '<span>' + prefix + t('meta_counts', { k: known, r: review, u: unseen }) + '</span>';
  }

  function renderWords() {
    var container = $('#wordContainer');
    var empty = $('#emptyState');
    var meta = $('#resultMeta');
    if (!container) return;

    var kicker = $('#learnKicker');
    if (kicker) kicker.textContent = isLicensed() ? t('learn_kicker_full') : t('learn_kicker_free');

    var list = filteredWords();
    container.classList.toggle('is-list', state.layout === 'list');
    container.innerHTML = list.map(wordCardHTML).join('');
    if (empty) empty.hidden = list.length !== 0;
    if (meta) meta.innerHTML = metaHTML(list.length);

    var locked = $('#lockedPanel');
    if (locked) locked.hidden = isLicensed();
  }

  function updateWordCard(id) {
    var card = $('.word-card[data-id="' + id + '"]', $('#wordContainer'));
    if (!card) return;
    var st = statusOf(id);
    card.classList.toggle('is-known', st === 'known');
    card.classList.toggle('is-review', st === 'review');

    var badge = $('.wc-status-badge', card);
    if (badge) badge.remove();
    if (st !== 'unseen') {
      var top = $('.wc-top', card);
      if (top) {
        top.insertAdjacentHTML('beforeend', '<span class="wc-status-badge is-' + st + '">' + esc(st === 'known' ? t('badge_known') : t('badge_review')) + '</span>');
      }
    }
    var kb = $('[data-action="mark-known"]', card);
    var rb = $('[data-action="mark-review"]', card);
    if (kb) { kb.classList.toggle('is-active', st === 'known'); kb.setAttribute('aria-pressed', String(st === 'known')); }
    if (rb) { rb.classList.toggle('is-active', st === 'review'); rb.setAttribute('aria-pressed', String(st === 'review')); }
  }

  function updateResultMetaOnly() {
    if (state.statusFilter !== 'all') { renderWords(); return; }
    var meta = $('#resultMeta');
    if (!meta) return;
    var shown = $all('.word-card', $('#wordContainer')).length;
    meta.innerHTML = metaHTML(shown);
  }

  function setStatus(id, target) {
    if (!WORDS_BY_ID[id]) return;
    var cur = statusOf(id);
    var next = 'unseen';
    if (target === 'known') next = (cur === 'known') ? 'unseen' : 'known';
    if (target === 'review') next = (cur === 'review') ? 'unseen' : 'review';

    state.known.delete(id);
    state.review.delete(id);
    if (next === 'known') state.known.add(id);
    if (next === 'review') state.review.add(id);

    saveState();
    updateProgress();
    updateWordCard(id);
    updateResultMetaOnly();
    updateFlashMarkButtons();
    syncProgressRow(id);
    checkSession(false);
  }

  /* ------------------------------------------------------------- flash view */
  function renderFlashChips() {
    var box = $('#flashDayChips');
    if (!box) return;
    var words = visibleWords();
    var html = '<button type="button" class="chip" data-fday="all">' + esc(t('day_all')) + ' <span class="chip-count">' + words.length + '</span></button>';
    availableDays().forEach(function (d) {
      var n = words.filter(function (w) { return w.day === d.day; }).length;
      html += '<button type="button" class="chip" data-fday="' + d.day + '">' +
        '<span class="day-dot" style="background:' + d.color + '"></span>Day ' + d.day + ' · ' + esc(dayShortName(d.day)) +
        ' <span class="chip-count">' + n + '</span></button>';
    });
    if (!isLicensed()) {
      html += '<button type="button" class="chip chip-locked" data-fday="locked">' + esc(t('day_locked_chip')) + '</button>';
    }
    box.innerHTML = html;
    syncFlashChips();
  }

  function syncFlashChips() {
    $all('#flashDayChips .chip').forEach(function (b) {
      var v = b.getAttribute('data-fday');
      b.classList.toggle('is-active', String(state.flash.day) === v);
    });
  }

  function buildFlashDeck() {
    var ids = visibleWords().filter(function (w) {
      return state.flash.day === 'all' || w.day === Number(state.flash.day);
    }).map(function (w) { return w.id; });
    state.flash.deck = ids;
    state.flash.index = 0;
    state.flash.flipped = false;
    renderFlash();
  }

  function currentFlashWord() {
    var id = state.flash.deck[state.flash.index];
    return id ? WORDS_BY_ID[id] : null;
  }

  function updateFlashMarkButtons() {
    var w = currentFlashWord();
    if (!w) return;
    var st = statusOf(w.id);
    var kb = $('#flashKnownBtn'), rb = $('#flashReviewBtn');
    if (kb) { kb.classList.toggle('is-marked', st === 'known'); kb.setAttribute('aria-pressed', String(st === 'known')); }
    if (rb) { rb.classList.toggle('is-marked', st === 'review'); rb.setAttribute('aria-pressed', String(st === 'review')); }
  }

  function renderFlash() {
    var card = $('#flashCard');
    var front = $('#flashFront');
    var back = $('#flashBack');
    if (!card || !front || !back) return;

    var deck = state.flash.deck;
    if (!deck.length) {
      front.innerHTML = '<span class="fc-hint">' + esc(t('fc_empty')) + '</span>';
      back.innerHTML = '';
      return;
    }
    if (state.flash.index < 0) state.flash.index = deck.length - 1;
    if (state.flash.index >= deck.length) state.flash.index = 0;

    var w = currentFlashWord();
    if (!w) return;
    var color = dayColor(w);

    front.innerHTML = '' +
      '<span class="fc-day" style="color:' + color + '">' + esc(dayLabel(w)) + ' · #' + pad2(wordNumber(w)) + '</span>' +
      '<h3 class="fc-ko">' + esc(w.korean) + '</h3>' +
      '<p class="fc-pron">[' + esc(w.pronunciation) + ']</p>' +
      '<span class="wc-pos">' + esc(posLabel(w.pos)) + '</span>' +
      '<button type="button" class="icon-btn fc-audio" data-action="speak-word" aria-label="' + esc(t('speak_word_aria', { word: w.korean })) + '" title="' + esc(t('speak_word_aria', { word: w.korean })) + '">🔊</button>' +
      '<span class="fc-hint">' + esc(t('fc_hint')) + '</span>';

    back.innerHTML = '' +
      '<div class="fb-head">' +
        '<span class="fc-day" style="color:' + color + '">' + esc(dayLabel(w)) + '</span>' +
        '<span class="wc-pos">' + esc(posLabel(w.pos)) + '</span>' +
        '<span class="wc-num">#' + pad2(wordNumber(w)) + '</span>' +
      '</div>' +
      '<div class="wc-ko-row fb-ko-row">' +
        '<div>' +
          '<h3 class="fb-ko">' + esc(w.korean) + '</h3>' +
          '<p class="fb-pron">[' + esc(w.pronunciation) + ']</p>' +
        '</div>' +
        '<button type="button" class="icon-btn" data-action="speak-word" aria-label="' + esc(t('speak_word_aria', { word: w.korean })) + '" title="' + esc(t('speak_word_aria', { word: w.korean })) + '">🔊</button>' +
      '</div>' +
      '<p class="fb-tl"><span class="lang-tag tl">TL</span>' + esc(w.tagalog) + '</p>' +
      '<p class="fb-en"><span class="lang-tag en">EN</span>' + esc(w.english) + '</p>' +
      '<div class="fb-example">' +
        '<div class="wc-ex-ko">' +
          '<p>' + esc(w.example_ko) + '</p>' +
          '<button type="button" class="icon-btn" data-action="speak-example" aria-label="' + esc(t('speak_example_aria')) + '" title="' + esc(t('speak_example_aria')) + '">🔊</button>' +
        '</div>' +
        '<p class="wc-ex-line"><span class="lang-tag tl">TL</span><span>' + esc(w.example_tl) + '</span></p>' +
        '<p class="wc-ex-line"><span class="lang-tag en">EN</span><span>' + esc(w.example_en) + '</span></p>' +
      '</div>' +
      '<p class="wc-tip"><strong>' + esc(t('tip_label')) + '</strong> ' + esc(w.tip) + '</p>' +
      '<p class="wc-pair"><strong>' + esc(t('pair_label')) + '</strong> ' + esc(w.pair) + '</p>';

    card.classList.toggle('is-flipped', state.flash.flipped);
    $('#flashCounter').textContent = (state.flash.index + 1) + ' / ' + deck.length;
    $('#flashBar').style.width = (((state.flash.index + 1) / deck.length) * 100).toFixed(1) + '%';
    card.setAttribute('aria-label', w.korean + ' flashcard — tap to flip');
    back.scrollTop = 0;
    updateFlashMarkButtons();
  }

  function flipFlash(force) {
    state.flash.flipped = (typeof force === 'boolean') ? force : !state.flash.flipped;
    $('#flashCard').classList.toggle('is-flipped', state.flash.flipped);
  }

  function flashNext() {
    if (!state.flash.deck.length) return;
    state.flash.index = (state.flash.index + 1) % state.flash.deck.length;
    state.flash.flipped = false;
    renderFlash();
  }
  function flashPrev() {
    if (!state.flash.deck.length) return;
    state.flash.index = (state.flash.index - 1 + state.flash.deck.length) % state.flash.deck.length;
    state.flash.flipped = false;
    renderFlash();
  }

  /* -------------------------------------------------------------- quiz view */
  function pickDistractors(target, pool, n) {
    var sameDay = pool.filter(function (x) { return x.id !== target.id && x.day === target.day; });
    var cands = sameDay.length >= n ? sameDay : pool.filter(function (x) { return x.id !== target.id; });
    return shuffle(cands).slice(0, n);
  }

  function buildQuestions(pool, count, type) {
    var picked = shuffle(pool).slice(0, count);
    var lastMode = null;
    return picked.map(function (w) {
      var mode;
      if (type === 'mixed') {
        if (lastMode && Math.random() < 0.75) mode = lastMode === 'ko2mean' ? 'mean2ko' : 'ko2mean';
        else mode = Math.random() < 0.65 ? 'ko2mean' : 'mean2ko';
      } else {
        mode = type;
      }
      lastMode = mode;

      var others = pickDistractors(w, pool, 3);
      if (mode === 'ko2mean') {
        var lang = Math.random() < 0.5 ? 'tl' : 'en';
        var field = lang === 'tl' ? 'tagalog' : 'english';
        var opts = shuffle([w].concat(others)).map(function (o) { return { text: o[field], wordId: o.id }; });
        return {
          mode: mode, lang: lang, wordId: w.id,
          prompt: w.korean, promptSub: '[' + w.pronunciation + '] · ' + posLabel(w.pos),
          options: opts, answer: opts.findIndex(function (o) { return o.wordId === w.id; }),
          chosen: null
        };
      }
      var koOpts = shuffle([w].concat(others)).map(function (o) { return { text: o.korean, wordId: o.id }; });
      return {
        mode: 'mean2ko', lang: null, wordId: w.id,
        prompt: w.tagalog, promptSub: w.english,
        options: koOpts, answer: koOpts.findIndex(function (o) { return o.wordId === w.id; }),
        chosen: null
      };
    });
  }

  function renderQuizDayChips() {
    var box = $('#quizDayChips');
    if (!box) return;
    var words = visibleWords();
    var html = '<button type="button" class="chip' + (state.quiz.day === 'all' ? ' is-active' : '') + '" data-qday="all">' + esc(t('quiz_all_words', { n: words.length })) + '</button>';
    availableDays().forEach(function (d) {
      var n = words.filter(function (w) { return w.day === d.day; }).length;
      html += '<button type="button" class="chip' + (String(state.quiz.day) === String(d.day) ? ' is-active' : '') + '" data-qday="' + d.day + '">Day ' + d.day + ' · ' + esc(dayShortName(d.day)) + ' <span class="chip-count">' + n + '</span></button>';
    });
    if (!isLicensed()) {
      html += '<button type="button" class="chip chip-locked" data-qday="locked">' + esc(t('day_locked_chip')) + '</button>';
    }
    box.innerHTML = html;
  }

  function syncQuizChips() {
    $all('#quizDayChips .chip').forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-qday') === String(state.quiz.day)); });
    $all('#quizTypeChips .chip').forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-qtype') === state.quiz.type); });
    $all('#quizCountChips .chip').forEach(function (b) { b.classList.toggle('is-active', Number(b.getAttribute('data-qcount')) === state.quiz.count); });
  }

  function updateQuizBest() {
    var el = $('#quizBestText');
    if (!el) return;
    if (state.quizBest === null) {
      el.textContent = t('quiz_best_none');
    } else {
      el.textContent = t('quiz_best', { p: state.quizBest, n: state.quizAttempts });
    }
  }

  function showQuizPanel(name) {
    $('#quizSetup').hidden = name !== 'setup';
    $('#quizPlay').hidden = name !== 'play';
    $('#quizResult').hidden = name !== 'result';
  }

  function startQuiz() {
    var pool = visibleWords().filter(function (w) { return state.quiz.day === 'all' || w.day === Number(state.quiz.day); });
    if (!pool.length) pool = visibleWords();
    var count = Math.min(state.quiz.count, pool.length);
    state.quiz.questions = buildQuestions(pool, count, state.quiz.type);
    state.quiz.index = 0;
    state.quiz.score = 0;
    state.quiz.answered = false;
    state.quiz.wrong = [];
    showQuizPanel('play');
    renderQuestion();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    checkSession(false);
  }

  function renderQuestion() {
    var quiz = state.quiz;
    var q = quiz.questions[quiz.index];
    if (!q) return;
    quiz.answered = false;

    var typeLabel = q.mode === 'mean2ko' ? t('qtype_mean2ko_l') : (q.lang === 'tl' ? t('qtype_ko2tl') : t('qtype_ko2en'));
    $('#quizQType').textContent = typeLabel;
    $('#quizPrompt').textContent = q.prompt;
    $('#quizPromptSub').textContent = q.promptSub;

    var speakBtn = $('#quizSpeakBtn');
    speakBtn.hidden = q.mode === 'mean2ko';

    $('#quizProgressText').textContent = (quiz.index + 1) + ' / ' + quiz.questions.length;
    $('#quizProgressBar').style.width = (((quiz.index + 1) / quiz.questions.length) * 100).toFixed(1) + '%';
    $('#quizScoreLive').textContent = t('quiz_score_live', { n: quiz.score });

    var letters = ['A', 'B', 'C', 'D'];
    $('#quizOptions').innerHTML = q.options.map(function (o, i) {
      return '<button type="button" class="quiz-opt" data-opt="' + i + '">' +
        '<span class="qo-letter">' + letters[i] + '</span>' +
        '<span class="qo-text">' + esc(o.text) + '</span>' +
        '</button>';
    }).join('');

    var fb = $('#quizFeedback');
    fb.hidden = true;
    fb.innerHTML = '';
    fb.className = 'quiz-feedback';
    $('#quizNextBtn').hidden = true;
  }

  function answerQuestion(idx) {
    var quiz = state.quiz;
    if (quiz.answered) return;
    var q = quiz.questions[quiz.index];
    if (!q || idx < 0 || idx >= q.options.length) return;
    quiz.answered = true;
    q.chosen = idx;
    var w = WORDS_BY_ID[q.wordId];
    var isCorrect = idx === q.answer;

    $all('#quizOptions .quiz-opt').forEach(function (btn) {
      var i = Number(btn.getAttribute('data-opt'));
      btn.disabled = true;
      if (i === q.answer) btn.classList.add('is-correct');
      else if (i === idx) btn.classList.add('is-wrong');
      else btn.classList.add('is-dim');
    });

    if (isCorrect) {
      quiz.score += 1;
    } else {
      quiz.wrong.push({
        wordId: w.id,
        chosenText: q.options[idx].text,
        correctText: q.options[q.answer].text,
        mode: q.mode, lang: q.lang
      });
    }
    $('#quizScoreLive').textContent = t('quiz_score_live', { n: quiz.score });

    var fb = $('#quizFeedback');
    fb.className = 'quiz-feedback ' + (isCorrect ? 'is-correct' : 'is-wrong');
    fb.innerHTML = '' +
      '<div class="qf-head"><span class="qf-icon" aria-hidden="true">' + (isCorrect ? '✓' : '✕') + '</span>' +
        esc(isCorrect ? t('quiz_correct') : t('quiz_wrong')) + '</div>' +
      '<div class="qf-word">' + esc(w.korean) + ' <span class="qf-pron">[' + esc(w.pronunciation) + ']</span> <span class="wc-pos">' + esc(posLabel(w.pos)) + '</span></div>' +
      '<p class="qf-meaning"><strong>TL</strong> · ' + esc(w.tagalog) + '<br><strong>EN</strong> · ' + esc(w.english) + '</p>' +
      '<div class="qf-example"><strong>' + esc(w.example_ko) + '</strong><br><span>' + esc(w.example_tl) + '</span><br><span>' + esc(w.example_en) + '</span></div>' +
      '<p class="qf-tip">' + esc(w.tip) + '</p>';
    fb.hidden = false;

    var nextBtn = $('#quizNextBtn');
    nextBtn.hidden = false;
    nextBtn.textContent = (quiz.index === quiz.questions.length - 1) ? t('quiz_see_result') : t('quiz_next');
    try { nextBtn.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
  }

  function nextQuestion() {
    var quiz = state.quiz;
    if (!quiz.answered) return;
    quiz.index += 1;
    if (quiz.index >= quiz.questions.length) {
      showQuizResult();
    } else {
      renderQuestion();
    }
  }

  function showQuizResult() {
    var quiz = state.quiz;
    var totalQ = quiz.questions.length;
    var score = quiz.score;
    var percent = totalQ ? Math.round((score / totalQ) * 100) : 0;

    state.quizAttempts = (state.quizAttempts || 0) + 1;
    if (state.quizBest === null || percent > state.quizBest) state.quizBest = percent;
    saveState();
    updateQuizBest();

    $('#resultPercent').textContent = percent + '%';
    $('#resultScore').textContent = score + ' / ' + totalQ;
    var ring = $('.result-score-ring');
    if (ring) ring.style.setProperty('--score-deg', (percent * 3.6).toFixed(1) + 'deg');

    var headline, message;
    if (percent >= 90) { headline = t('res_h1'); message = t('res_m1'); }
    else if (percent >= 70) { headline = t('res_h2'); message = t('res_m2'); }
    else if (percent >= 50) { headline = t('res_h3'); message = t('res_m3'); }
    else { headline = t('res_h4'); message = t('res_m4'); }
    $('#resultHeadline').textContent = headline;
    $('#resultMessage').textContent = message;

    var reviewBox = $('#resultReview');
    if (!quiz.wrong.length) {
      reviewBox.innerHTML = '<div class="rr-empty">' + esc(t('rr_empty')) + '</div>';
    } else {
      reviewBox.innerHTML = quiz.wrong.map(function (item) {
        var w = WORDS_BY_ID[item.wordId];
        var lines;
        if (item.mode === 'mean2ko') {
          lines = '<span class="rr-mean">' + esc(t('rr_meaning')) + esc(w.tagalog) + ' / ' + esc(w.english) + '</span>' +
            '<span class="rr-mean">' + esc(t('rr_answer')) + '<strong>' + esc(w.korean) + '</strong></span>' +
            '<span class="rr-mean">' + esc(t('rr_chosen')) + esc(item.chosenText) + '</span>';
        } else {
          lines = '<span class="rr-mean">' + esc(t('rr_answer')) + '<strong>' + esc(item.correctText) + '</strong></span>' +
            '<span class="rr-mean">' + esc(t('rr_chosen')) + esc(item.chosenText) + '</span>';
        }
        return '<div class="rr-item">' +
          '<span class="rr-ko">✕ ' + esc(w.korean) + ' <small>[' + esc(w.pronunciation) + ']</small></span>' +
          lines +
        '</div>';
      }).join('');
    }
    showQuizPanel('result');
  }

  /* ---------------------------------------------------------------- admin */
  var admin = { licenses: [], generated: [], filter: 'all', loaded: false };

  function renderAdminView() {
    if (!isAdmin()) return;
    renderAdminGenerated();
    renderAdminList();
  }

  function loadAdminLicenses() {
    if (!isAdmin() || !client) return Promise.resolve();
    return client.rpc('vocab_admin_list_licenses', { p_status: 'all' }).then(function (res) {
      if (res.error) {
        console.warn('admin list failed:', res.error.message);
        toast('목록 불러오기 실패 / Load failed: ' + res.error.message);
        return;
      }
      admin.licenses = res.data || [];
      admin.loaded = true;
      renderAdminList();
    }).catch(function (e) {
      console.warn('admin list failed:', e);
    });
  }

  function fmtDateTime(iso) {
    if (!iso) return '—';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso).slice(0, 16).replace('T', ' ');
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function renderAdminGenerated() {
    var box = $('#adminGenerated');
    var list = $('#adminGeneratedList');
    if (!box || !list) return;
    if (!admin.generated.length) { box.hidden = true; list.innerHTML = ''; return; }
    box.hidden = false;
    list.innerHTML = admin.generated.map(function (c) {
      return '<div class="ag-item"><code class="allow-select">' + esc(c.code) + '</code>' +
        (c.buyer_note ? '<span class="ag-note">' + esc(c.buyer_note) + '</span>' : '') + '</div>';
    }).join('');
    var cb = $('#adminCopyAllBtn');
    if (cb) cb.textContent = '복사 / Copy all';
  }

  function renderAdminList() {
    var tbody = $('#adminTbody');
    if (!tbody) return;
    var counts = { all: admin.licenses.length, unused: 0, active: 0, revoked: 0 };
    admin.licenses.forEach(function (l) { if (counts[l.status] != null) counts[l.status] += 1; });

    var stats = $('#adminStats');
    if (stats) {
      stats.innerHTML = '<span class="as-chip">전체 / All <b>' + counts.all + '</b></span>' +
        '<span class="as-chip is-unused">미사용 / Unused <b>' + counts.unused + '</b></span>' +
        '<span class="as-chip is-active">사용 중 / Active <b>' + counts.active + '</b></span>' +
        '<span class="as-chip is-revoked">정지됨 / Revoked <b>' + counts.revoked + '</b></span>';
    }
    $all('#adminFilterChips .chip').forEach(function (b) {
      b.classList.toggle('is-active', b.getAttribute('data-afilter') === admin.filter);
    });

    var rows = admin.licenses.filter(function (l) { return admin.filter === 'all' || l.status === admin.filter; });
    tbody.innerHTML = rows.map(function (l) {
      var action = l.status === 'revoked'
        ? '<button type="button" class="btn btn-sm btn-outline admin-act" data-admin-action="restore" data-license-id="' + esc(l.license_id) + '">복구 / Restore</button>'
        : '<button type="button" class="btn btn-sm btn-danger admin-act" data-admin-action="revoke" data-license-id="' + esc(l.license_id) + '">정지 / Revoke</button>';
      var who = l.redeemed_by_email
        ? esc(l.redeemed_by_email) + (l.redeemed_by_name ? '<small>' + esc(l.redeemed_by_name) + '</small>' : '')
        : '—';
      return '<tr data-code="' + esc(l.code) + '" data-status="' + esc(l.status) + '">' +
        '<td><code class="allow-select">' + esc(l.code) + '</code></td>' +
        '<td>' + (l.buyer_note ? esc(l.buyer_note) : '<span class="muted">—</span>') + '</td>' +
        '<td><span class="lic-pill is-' + esc(l.status) + '">' + esc(ADMIN_STATUS_LABEL[l.status] || l.status) + '</span></td>' +
        '<td>' + who + '</td>' +
        '<td>' + esc(fmtDateTime(l.created_at)) + '</td>' +
        '<td>' + action + '</td>' +
        '</tr>';
    }).join('');
    var empty = $('#adminEmpty');
    if (empty) empty.hidden = rows.length !== 0;
  }

  function copyToClipboard(text) {
    function legacy() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        return ok;
      } catch (e) { return false; }
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return legacy(); });
    }
    return Promise.resolve(legacy());
  }

  function onAdminGenerate(e) {
    if (e) e.preventDefault();
    if (!isAdmin()) return;
    var note = ($('#adminBuyerNote') && $('#adminBuyerNote').value || '').trim();
    var qty = Number($('#adminQty') && $('#adminQty').value) || 1;
    var btn = $('#adminGenBtn');
    if (btn) btn.disabled = true;
    client.rpc('vocab_admin_generate_licenses', { p_buyer_note: note, p_count: qty }).then(function (res) {
      if (btn) btn.disabled = false;
      if (res.error || !res.data || res.data.ok !== true) {
        toast('생성 실패 / Generate failed: ' + (res.error ? res.error.message : 'unknown'));
        return;
      }
      admin.generated = res.data.codes || [];
      if ($('#adminBuyerNote')) $('#adminBuyerNote').value = '';
      renderAdminGenerated();
      toast(admin.generated.length + '개 코드 생성 / ' + admin.generated.length + ' code(s) generated');
      return loadAdminLicenses();
    }).catch(function (err) {
      if (btn) btn.disabled = false;
      toast('생성 실패 / Generate failed: ' + err);
    });
  }

  function onAdminAction(action, licenseId) {
    if (!isAdmin() || !licenseId) return;
    client.rpc('vocab_admin_set_license_status', { p_license_id: licenseId, p_action: action }).then(function (res) {
      if (res.error || !res.data || res.data.ok !== true) {
        toast('작업 실패 / Action failed: ' + (res.error ? res.error.message : (res.data && res.data.error) || 'unknown'));
        return;
      }
      var lic = res.data.license;
      toast(action === 'revoke' ? '정지됨 / Revoked: ' + lic.code : '복구됨 / Restored: ' + lic.code);
      return loadAdminLicenses();
    }).catch(function (err) { toast('작업 실패 / Action failed: ' + err); });
  }

  /* ---------------------------------------------------------------- routing */
  var VIEWS = ['home', 'learn', 'flash', 'quiz', 'admin'];

  function setView(view) {
    if (VIEWS.indexOf(view) === -1) view = 'home';
    if (view === 'admin' && !isAdmin()) view = 'home';
    state.view = view;
    if (speechSupported) { try { window.speechSynthesis.cancel(); } catch (e) { /* ignore */ } }
    $all('.view').forEach(function (v) { v.classList.toggle('is-active', v.id === 'view-' + view); });
    $all('[data-nav]').forEach(function (b) { b.classList.toggle('is-active', b.getAttribute('data-nav') === view); });

    if (view === 'learn') renderWords();
    if (view === 'flash') { if (!state.flash.deck.length) buildFlashDeck(); else renderFlash(); }
    if (view === 'quiz') { renderQuizDayChips(); syncQuizChips(); updateQuizBest(); }
    if (view === 'home') updateProgress();
    if (view === 'admin') { renderAdminView(); loadAdminLicenses(); }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function setDayFilter(day) {
    state.dayFilter = day;
    renderDayChips();
    renderWords();
  }

  /* ------------------------------------------------------------ protection */
  function isEditableTarget(el) {
    return !!(el && el.closest && el.closest('input, textarea, select, [contenteditable="true"], .allow-select'));
  }

  function bindProtection() {
    document.addEventListener('contextmenu', function (e) {
      if (isEditableTarget(e.target)) return;
      e.preventDefault();
    }, true);
    ['copy', 'cut'].forEach(function (type) {
      document.addEventListener(type, function (e) {
        if (isEditableTarget(e.target)) return;
        e.preventDefault();
      }, true);
    });
    document.addEventListener('selectstart', function (e) {
      if (isEditableTarget(e.target)) return;
      e.preventDefault();
    }, true);
    document.addEventListener('dragstart', function (e) {
      if (isEditableTarget(e.target)) return;
      e.preventDefault();
    }, true);
  }

  /* -------------------------------------------------------------- watermark */
  function maskCode(code) {
    var p = String(code || '').split('-');
    if (p.length === 3 && p[1].length === 4 && p[2].length === 4) {
      return p[0] + '-' + p[1].slice(0, 2) + '••' + '-' + '••' + p[2].slice(2);
    }
    return String(code || '').slice(0, 4) + '••••';
  }

  function watermarkText() {
    if (isLoggedIn() && access.user) {
      var email = access.user.email || '';
      if (isAdmin()) return email + ' · ADMIN';
      if (access.license && access.license.code && access.mode === 'licensed') return email + ' · ' + maskCode(access.license.code);
      if (access.license && access.license.code && access.license.status === 'revoked') return email + ' · ' + maskCode(access.license.code) + ' · REVOKED';
      return email + ' · FREE PREVIEW';
    }
    return 'FREE SAMPLE · Day 1–4';
  }

  function updateWatermark() {
    var el = $('#watermark');
    if (!el) return;
    var text = watermarkText();
    var spans = [];
    for (var i = 0; i < 40; i++) spans.push('<span>' + esc(text) + '</span>');
    el.innerHTML = '<div class="wm-inner">' + spans.join('') + '</div>';
    el.setAttribute('data-wm-text', text);
  }

  /* -------------------------------------------------------- account display */
  function updateAccountUI() {
    var chip = $('#userChip');
    if (chip) {
      if (!isLoggedIn()) {
        chip.hidden = true;
      } else {
        chip.hidden = false;
        $('#userChipEmail').textContent = access.user.email || '';
        var badge = $('#userChipBadge');
        badge.textContent = access.mode === 'admin' ? t('user_admin') : access.mode === 'licensed' ? t('user_licensed') : t('user_free');
        badge.className = 'uc-badge is-' + access.mode;
      }
    }
    var adminBtn = $('#navAdminBtn');
    if (adminBtn) adminBtn.hidden = !isAdmin();
    var nav = $('#mainNav');
    if (nav) nav.style.setProperty('--nav-count', isAdmin() ? '5' : '4');

    var banner = $('#licenseBanner');
    if (banner) {
      if (isLicensed()) {
        banner.hidden = true;
      } else {
        banner.hidden = false;
        banner.classList.toggle('is-revoked', !!hasRevokedLicense());
        $('#licenseBannerText').textContent = hasRevokedLicense() ? t('banner_revoked') : t('banner_free');
        var btn = $('#openLicenseModalBtn');
        if (btn) btn.textContent = t('banner_btn');
      }
    }
    var pill = $('#roadmapPill');
    if (pill) { pill.textContent = isLicensed() ? t('full_pill') : t('free_pill'); pill.classList.toggle('is-full', isLicensed()); }
  }

  function renderAllDynamic() {
    renderRoadmap();
    renderDayChips();
    renderStatusChips();
    renderWords();
    renderFlashChips();
    buildFlashDeck();
    renderQuizDayChips();
    syncQuizChips();
    updateQuizBest();
    updateProgress();
    updateWatermark();
    syncRateButtons();
    if (state.quiz.questions.length && !$('#quizPlay').hidden) renderQuestion();
    if (isAdmin()) renderAdminView();
  }

  /* ======================================================================
     AUTH / SESSION
     ====================================================================== */
  function showAuthScreen(reason) {
    stopSessionWatch();
    var boot = $('#bootScreen');
    if (boot) boot.hidden = true;
    var app = $('#appShell');
    if (app) app.hidden = true;
    var auth = $('#authScreen');
    if (auth) auth.hidden = false;
    hideModal('#licenseModal');
    if (reason === 'kicked') showKickedModal(); else hideKickedModal();
  }

  function showKickedModal() {
    var m = $('#kickedModal');
    if (!m) return;
    $('#kickedTitle').textContent = t('kicked_title');
    $('#kickedMsg').textContent = t('kicked_msg');
    $('#kickedOkBtn').textContent = t('kicked_btn');
    m.hidden = false;
  }
  function hideKickedModal() { var m = $('#kickedModal'); if (m) m.hidden = true; }

  function openLicenseModal() {
    if (!isLoggedIn()) { goAuth('activate'); return; }
    hideError('#redeemError');
    var c = $('#redeemCode');
    if (c) c.value = '';
    var m = $('#licenseModal');
    if (m) m.hidden = false;
    if (c) { try { c.focus(); } catch (e) { /* ignore */ } }
  }
  function hideModal(sel) { var m = $(sel); if (m) m.hidden = true; }

  function goAuth(tab) {
    showAuthScreen();
    switchAuthTab(tab || 'signin');
  }

  function switchAuthTab(tab) {
    if (['signin', 'activate', 'free'].indexOf(tab) === -1) tab = 'signin';
    $all('.auth-tab').forEach(function (b) {
      var on = b.getAttribute('data-auth-tab') === tab;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
    var s = $('#signinForm'), a = $('#activateForm'), f = $('#freePanel');
    if (s) s.hidden = tab !== 'signin';
    if (a) a.hidden = tab !== 'activate';
    if (f) f.hidden = tab !== 'free';
    hideError('#signinError');
    hideError('#activateError');
  }

  function showError(sel, msg) {
    var el = $(sel);
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
  }
  function hideError(sel) {
    var el = $(sel);
    if (!el) return;
    el.textContent = '';
    el.hidden = true;
  }
  function setBusy(sel, busy) {
    var b = $(sel);
    if (!b) return;
    b.disabled = !!busy;
    b.classList.toggle('is-busy', !!busy);
  }

  function mapAuthError(err) {
    var msg = (err && (err.message || err.error_description || err.msg)) ? String(err.message || err.error_description || err.msg) : '';
    var code = (err && err.code) ? String(err.code) : '';
    var both = (msg + ' ' + code).toLowerCase();
    if (/invalid login credentials|invalid_credentials|invalid grant/.test(both)) return t('err_invalid_login');
    if (/user already registered|already been registered|email_exists|already registered/.test(both)) return t('err_email_exists');
    if (/password.*(at least|6|characters)|weak_password/.test(both)) return t('err_password_short');
    if (/failed to fetch|networkerror|network request failed|timeout/.test(both)) return t('err_network');
    return msg ? (t('err_generic') + ' (' + msg + ')') : t('err_generic');
  }

  function mapRedeemError(code) {
    switch (code) {
      case 'code_required': return t('err_code_required');
      case 'invalid_code': return t('err_invalid_code');
      case 'used_code': return t('err_used_code');
      case 'revoked_code': return t('err_revoked_code');
      case 'already_active': return t('err_already_active');
      default: return t('err_generic');
    }
  }

  function makeSessionId() {
    try {
      if (window.crypto && typeof window.crypto.randomUUID === 'function') return window.crypto.randomUUID();
    } catch (e) { /* ignore */ }
    return 'sid-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12);
  }

  function deviceLabel() {
    var ua = navigator.userAgent || '';
    var browser = /Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'Browser';
    var os = /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iOS' : /Windows/.test(ua) ? 'Windows' : /Mac OS X/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : 'Device';
    return browser + ' · ' + os;
  }

  async function startSessionWithClaim() {
    var sb = getClient();
    var sid = makeSessionId();
    var res = await sb.rpc('vocab_claim_session', { p_session_id: sid, p_device_label: deviceLabel() });
    if (res.error) throw res.error;
    try { localStorage.setItem(SESSION_KEY, sid); } catch (e) { /* ignore */ }
    access.sessionId = sid;
    await applyAccountPayload(res.data, true);
    return res.data;
  }

  /* Paid words (Day 5–110) — loaded from public.vocab_words with RLS.
     PostgREST caps a response at 1000 rows, so we page with .range() until
     the server returns fewer rows than the page size (2,100 rows = 3 pages). */
  async function loadPaidWords() {
    if (!isLicensed || !isLicensed()) return 0;
    if (paidWordsLoaded) return WORDS.length;
    if (paidWordsLoading) return paidWordsLoading;
    var sb = getClient();
    if (!sb) return 0;
    var PAGE = 1000;
    var all = [];
    var columns = 'id,day,part,category,korean,pronunciation,english,tagalog,pos,example_ko,example_en,example_tl,tip,pair';
    function fetchPage(from) {
      return sb.from('vocab_words')
        .select(columns)
        .gte('day', FREE_MAX_DAY + 1)
        .order('id', { ascending: true })
        .range(from, from + PAGE - 1)
        .then(function (res) {
          if (res.error) throw res.error;
          var rows = res.data || [];
          for (var i = 0; i < rows.length; i++) all.push(rows[i]);
          if (rows.length === PAGE) return fetchPage(from + PAGE);
          return all;
        });
    }
    paidWordsLoading = fetchPage(0).then(function (rows) {
      if (!isLicensed || !isLicensed()) { paidWordsLoading = null; return 0; }
      var paid = rows.map(normalizeWord);
      var merged = SAMPLE_WORDS.concat(paid);
      var seen = {};
      merged = merged.filter(function (w) {
        if (seen[w.id]) return false;
        seen[w.id] = true;
        return true;
      });
      merged.sort(function (a, b) { return Number(a.id) - Number(b.id); });
      rebuildWordIndex(merged);
      paidWordsLoaded = true;
      paidWordsLoading = null;
      return merged.length;
    }).catch(function (err) {
      paidWordsLoading = null;
      console.warn('paid words load failed:', err && err.message ? err.message : err);
      toast(t('toast_words_failed'));
      return 0;
    });
    return paidWordsLoading;
  }

  async function applyAccountPayload(payload, bindProgress) {
    if (!payload || !payload.profile) return;
    var before = accountSignature();
    access.auth = true;
    access.user = payload.profile;
    access.license = payload.license || null;
    if (payload.profile.role === 'admin') access.mode = 'admin';
    else if (payload.licensed) access.mode = 'licensed';
    else access.mode = 'free';

    var wordsChanged = false;
    if (isLicensed()) {
      var wasLoaded = paidWordsLoaded;
      await loadPaidWords();
      if (!wasLoaded && paidWordsLoaded) wordsChanged = true;
    } else if (paidWordsLoaded || WORDS !== SAMPLE_WORDS) {
      resetPaidWords();
      wordsChanged = true;
    }

    // clamp filters that point to locked days
    if (!isLicensed()) {
      if (state.dayFilter !== 'all' && Number(state.dayFilter) > FREE_MAX_DAY) state.dayFilter = 'all';
      if (state.flash.day !== 'all' && Number(state.flash.day) > FREE_MAX_DAY) state.flash.day = 'all';
      if (state.quiz.day !== 'all' && Number(state.quiz.day) > FREE_MAX_DAY) state.quiz.day = 'all';
    }

    var changed = before !== accountSignature();
    if (changed || wordsChanged) {
      applySavedToState();
      if (bindProgress) await loadProgressFromDb();
      if ($('#appShell') && !$('#appShell').hidden) refreshAppForAccessChange();
    }
    updateAccountUI();
  }

  function refreshAppForAccessChange() {
    renderAllDynamic();
    if (state.view === 'learn') renderWords();
    if (state.view === 'admin' && !isAdmin()) setView('home');
  }

  function startSessionWatch() {
    stopSessionWatch();
    pollTimer = setInterval(function () { checkSession(false); }, POLL_MS);
  }
  function stopSessionWatch() {
    if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
  }

  async function checkSession(force) {
    if (!isLoggedIn() || !access.sessionId || kicked || !client) return true;
    var now = Date.now();
    if (!force && now - lastCheck < 1500) return true;
    if (checking) return true;
    checking = true;
    lastCheck = now;
    try {
      var res = await client.rpc('vocab_check_session', { p_session_id: access.sessionId });
      checking = false;
      if (res.error) { console.warn('session check failed:', res.error.message); return true; }
      var data = res.data || {};
      if (data.ok === false) {
        if (data.reason === 'session_replaced' || data.reason === 'no_profile') handleKicked();
        return false;
      }
      var wasLicensed = isLicensed();
      await applyAccountPayload(data, false);
      if (wasLicensed && !isLicensed()) {
        // license revoked by admin (or removed) — stay logged in as free preview
        toast(t('toast_license_revoked'));
      }
      return true;
    } catch (e) {
      checking = false;
      console.warn('session check failed:', e);
      return true;
    }
  }

  function handleKicked() {
    if (kicked) return;
    kicked = true;
    stopSessionWatch();
    try { localStorage.removeItem(SESSION_KEY); } catch (e) { /* ignore */ }
    if (client) { try { Promise.resolve(client.auth.signOut({ scope: 'local' })).catch(function () {}); } catch (e) { /* ignore */ } }
    access = { auth: false, mode: 'free', user: null, license: null, sessionId: null };
    resetPaidWords();
    showAuthScreen('kicked');
  }

  function enterApp() {
    var boot = $('#bootScreen');
    if (boot) boot.hidden = true;
    var auth = $('#authScreen');
    if (auth) auth.hidden = true;
    var app = $('#appShell');
    if (app) app.hidden = false;
    hideKickedModal();
    hideModal('#licenseModal');
    refreshAppForAccessChange();
    setView('home');
    startSessionWatch();
  }

  async function onSignIn(e) {
    if (e) e.preventDefault();
    hideError('#signinError');
    var email = ($('#signinEmail') && $('#signinEmail').value || '').trim();
    var pw = $('#signinPassword') && $('#signinPassword').value || '';
    if (!email || !pw) { showError('#signinError', t('err_required')); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showError('#signinError', t('err_email')); return; }
    var sb = getClient();
    if (!sb) { showError('#signinError', t('err_generic')); return; }
    setBusy('#signinBtn', true);
    try {
      kicked = false;
      var res = await sb.auth.signInWithPassword({ email: email, password: pw });
      if (res.error) { showError('#signinError', mapAuthError(res.error)); return; }
      var data = await startSessionWithClaim();
      enterApp();
      var nm = (data && data.profile && (data.profile.full_name || data.profile.email)) || email;
      toast(t('toast_welcome', { name: nm }));
      var pf = $('#signinPassword'); if (pf) pf.value = '';
    } catch (err) {
      showError('#signinError', mapAuthError(err));
    } finally {
      setBusy('#signinBtn', false);
    }
  }

  async function onActivate(e) {
    if (e) e.preventDefault();
    hideError('#activateError');
    var name = ($('#activateName') && $('#activateName').value || '').trim();
    var email = ($('#activateEmail') && $('#activateEmail').value || '').trim();
    var pw = $('#activatePassword') && $('#activatePassword').value || '';
    var code = ($('#activateCode') && $('#activateCode').value || '').trim();
    if (!name || !email || !pw) { showError('#activateError', t('err_required')); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showError('#activateError', t('err_email')); return; }
    if (pw.length < 6) { showError('#activateError', t('err_password_short')); return; }
    var sb = getClient();
    if (!sb) { showError('#activateError', t('err_generic')); return; }
    setBusy('#activateBtn', true);
    try {
      kicked = false;
      clearGuestFlag();
      var uid = null;
      var su = await sb.auth.signUp({
        email: email,
        password: pw,
        options: { data: { full_name: name, app: 'vocab' } }
      });
      if (su.error) {
        if (/already|registered|exists/i.test((su.error.message || '') + ' ' + (su.error.code || ''))) {
          // existing account: sign in and try the code again
          var si = await sb.auth.signInWithPassword({ email: email, password: pw });
          if (si.error) { showError('#activateError', t('err_email_exists')); return; }
          uid = si.data && si.data.user && si.data.user.id;
        } else {
          showError('#activateError', mapAuthError(su.error));
          return;
        }
      } else if (!(su.data && su.data.session)) {
        var si2 = await sb.auth.signInWithPassword({ email: email, password: pw });
        if (si2.error) { showError('#activateError', t('err_confirm_email')); return; }
        uid = si2.data && si2.data.user && si2.data.user.id;
      } else {
        uid = su.data.user && su.data.user.id;
      }

      // GDI admin accounts (vocab_admin_emails) are recognized automatically — no code needed
      var isAdminAccount = false;
      if (uid) {
        var pr = await sb.from('vocab_profiles').select('role').eq('id', uid).maybeSingle();
        if (pr && pr.data && pr.data.role === 'admin') isAdminAccount = true;
      }

      if (!isAdminAccount) {
        if (!code) {
          await sb.auth.signOut({ scope: 'local' });
          showError('#activateError', t('err_code_required'));
          return;
        }
        var rr = await sb.rpc('vocab_redeem_license', { p_code: code, p_email: email, p_full_name: name });
        if (rr.error) {
          await sb.auth.signOut({ scope: 'local' });
          showError('#activateError', t('err_generic'));
          return;
        }
        if (!rr.data || rr.data.ok !== true) {
          await sb.auth.signOut({ scope: 'local' });
          showError('#activateError', mapRedeemError(rr.data && rr.data.error));
          return;
        }
      }

      // success — claim this device's session and enter the app
      var sid = makeSessionId();
      var cs = await sb.rpc('vocab_claim_session', { p_session_id: sid, p_device_label: deviceLabel() });
      if (cs.error) throw cs.error;
      try { localStorage.setItem(SESSION_KEY, sid); } catch (e2) { /* ignore */ }
      access.sessionId = sid;
      applySavedToState();
      await applyAccountPayload(cs.data, true);
      enterApp();
      toast(isAdminAccount ? '관리자 계정으로 로그인했습니다 / Signed in as admin.' : t('toast_license_activated'));
      var pf2 = $('#activatePassword'); if (pf2) pf2.value = '';
      var cf = $('#activateCode'); if (cf) cf.value = '';
    } catch (err) {
      showError('#activateError', mapAuthError(err));
      try { await sb.auth.signOut({ scope: 'local' }); } catch (e3) { /* ignore */ }
    } finally {
      setBusy('#activateBtn', false);
    }
  }

  function enterFreeSample(silent) {
    kicked = false;
    stopSessionWatch();
    access = { auth: false, mode: 'free', user: null, license: null, sessionId: null };
    resetPaidWords();
    try { sessionStorage.setItem(GUEST_KEY, '1'); } catch (e) { /* ignore */ }
    applySavedToState();
    enterApp();
    // no session watch for guests
    stopSessionWatch();
    if (silent !== true) toast(t('toast_free_mode'));
  }

  function clearGuestFlag() {
    try { sessionStorage.removeItem(GUEST_KEY); } catch (e) { /* ignore */ }
  }

  async function onLogout() {
    var sb = client;
    stopSessionWatch();
    kicked = false;
    clearGuestFlag();
    try { localStorage.removeItem(SESSION_KEY); } catch (e) { /* ignore */ }
    access = { auth: false, mode: 'free', user: null, license: null, sessionId: null };
    resetPaidWords();
    if (sb) { try { await sb.auth.signOut({ scope: 'local' }); } catch (e) { /* ignore */ } }
    $all('.view').forEach(function (v) { v.classList.toggle('is-active', v.id === 'view-home'); });
    state.view = 'home';
    state.quiz.questions = [];
    applySavedToState();
    showAuthScreen();
    switchAuthTab('signin');
    toast(t('toast_logged_out'));
  }

  async function onRedeem(e) {
    if (e) e.preventDefault();
    hideError('#redeemError');
    if (!isLoggedIn()) { hideModal('#licenseModal'); goAuth('activate'); return; }
    var code = ($('#redeemCode') && $('#redeemCode').value || '').trim();
    if (!code) { showError('#redeemError', t('err_code_required')); return; }
    setBusy('#redeemBtn', true);
    try {
      var rr = await client.rpc('vocab_redeem_license', {
        p_code: code,
        p_email: access.user.email || '',
        p_full_name: access.user.full_name || ''
      });
      if (rr.error) { showError('#redeemError', t('err_generic')); return; }
      if (!rr.data || rr.data.ok !== true) { showError('#redeemError', mapRedeemError(rr.data && rr.data.error)); return; }
      await applyAccountPayload(rr.data, true);
      hideModal('#licenseModal');
      refreshAppForAccessChange();
      toast(t('toast_license_activated'));
    } catch (err) {
      showError('#redeemError', t('err_generic'));
    } finally {
      setBusy('#redeemBtn', false);
    }
  }

  async function resumeSession() {
    var sb = getClient();
    if (!sb) { showAuthScreen(); return; }
    var sid = null;
    try { sid = localStorage.getItem(SESSION_KEY); } catch (e) { sid = null; }
    if (!sid) {
      try {
        await startSessionWithClaim();
        applySavedToState();
        await loadProgressFromDb();
        enterApp();
      } catch (err) {
        console.warn('resume failed:', err);
        showAuthScreen();
      }
      return;
    }
    try {
      var res = await sb.rpc('vocab_check_session', { p_session_id: sid });
      if (res.data && res.data.ok) {
        access.sessionId = sid;
        applySavedToState();
        await applyAccountPayload(res.data, false);
        await loadProgressFromDb();
        enterApp();
      } else if (res.data && res.data.reason === 'session_replaced') {
        kicked = true;
        try { localStorage.removeItem(SESSION_KEY); } catch (e2) { /* ignore */ }
        try { await sb.auth.signOut({ scope: 'local' }); } catch (e3) { /* ignore */ }
        access = { auth: false, mode: 'free', user: null, license: null, sessionId: null };
        showAuthScreen('kicked');
      } else {
        await startSessionWithClaim();
        applySavedToState();
        await loadProgressFromDb();
        enterApp();
      }
    } catch (err) {
      console.warn('resume failed:', err);
      showAuthScreen();
    }
  }

  /* --------------------------------------------------------------- speech UI */
  function syncRateButtons() {
    $all('[data-rate]').forEach(function (b) {
      b.classList.toggle('is-active', Number(b.getAttribute('data-rate')) === state.speechRate);
    });
  }

  function bindSpeed() {
    $all('[data-rate]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var rate = Number(btn.getAttribute('data-rate'));
        state.speechRate = rate === 0.75 ? 0.75 : 1;
        saveState();
        syncRateButtons();
        toast(t('toast_rate', { r: state.speechRate }));
      });
    });
    syncRateButtons();
  }

  /* ------------------------------------------------------------------ events */
  function bindGlobalClicks() {
    document.addEventListener('click', function (e) {
      var langBtn = e.target.closest('.lang-btn');
      if (langBtn) { setLang(langBtn.getAttribute('data-lang')); return; }

      var nav = e.target.closest('[data-nav]');
      if (nav) { setView(nav.getAttribute('data-nav')); checkSession(false); return; }

      var goto = e.target.closest('[data-goto]');
      if (goto) { setView(goto.getAttribute('data-goto')); return; }

      var gotoDay = e.target.closest('[data-goto-day]');
      if (gotoDay) {
        var d = Number(gotoDay.getAttribute('data-goto-day'));
        setDayFilter(d);
        setView('learn');
        return;
      }
    });
  }

  function bindHome() {
    var resetBtn = $('#resetProgressBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        var ok = window.confirm(t('reset_confirm'));
        if (!ok) return;
        state.known.clear();
        state.review.clear();
        state.quizBest = null;
        state.quizAttempts = 0;
        saveState();
        if (isLoggedIn() && client) {
          client.from('vocab_progress').delete().eq('user_id', access.user.id).then(function (res) {
            if (res && res.error) console.warn('progress reset failed:', res.error.message);
          });
        }
        updateProgress();
        updateQuizBest();
        renderWords();
        updateFlashMarkButtons();
        toast(t('toast_reset'));
      });
    }
  }

  function bindLearn() {
    var searchInput = $('#searchInput');
    var searchClear = $('#searchClear');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        state.search = searchInput.value;
        if (searchClear) searchClear.hidden = !state.search;
        renderWords();
      });
    }
    if (searchClear) {
      searchClear.addEventListener('click', function () {
        state.search = '';
        if (searchInput) { searchInput.value = ''; searchInput.focus(); }
        searchClear.hidden = true;
        renderWords();
      });
    }

    var dayChips = $('#dayChips');
    if (dayChips) {
      dayChips.addEventListener('click', function (e) {
        var chip = e.target.closest('[data-day]');
        if (!chip) return;
        var v = chip.getAttribute('data-day');
        if (v === 'locked') { promptLicense(); return; }
        setDayFilter(v === 'all' ? 'all' : Number(v));
      });
    }

    var statusChips = $('#statusChips');
    if (statusChips) {
      statusChips.addEventListener('click', function (e) {
        var chip = e.target.closest('[data-status]');
        if (!chip) return;
        state.statusFilter = chip.getAttribute('data-status');
        renderStatusChips();
        renderWords();
      });
    }

    $all('[data-layout]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.layout = btn.getAttribute('data-layout') === 'list' ? 'list' : 'card';
        saveState();
        renderStatusChips();
        renderWords();
      });
    });

    var wordContainer = $('#wordContainer');
    if (wordContainer) {
      wordContainer.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-action]');
        if (!btn) return;
        var card = btn.closest('.word-card');
        if (!card) return;
        var id = card.getAttribute('data-id');
        var w = WORDS_BY_ID[id];
        if (!w) return;
        var action = btn.getAttribute('data-action');

        if (action === 'speak-word') { speak(w.korean, btn); return; }
        if (action === 'speak-example') { speak(w.example_ko, btn); return; }
        if (action === 'mark-known') { setStatus(id, 'known'); return; }
        if (action === 'mark-review') { setStatus(id, 'review'); return; }
        if (action === 'toggle-detail') {
          var expanded = card.classList.toggle('expanded');
          btn.setAttribute('aria-expanded', String(expanded));
          btn.textContent = expanded ? t('detail_hide') : t('detail_show');
          return;
        }
      });
    }

    var emptyReset = $('#emptyResetBtn');
    if (emptyReset) {
      emptyReset.addEventListener('click', function () {
        state.dayFilter = 'all';
        state.statusFilter = 'all';
        state.search = '';
        if (searchInput) searchInput.value = '';
        if (searchClear) searchClear.hidden = true;
        renderDayChips();
        renderStatusChips();
        renderWords();
      });
    }

    var unlock = $('#lockedUnlockBtn');
    if (unlock) unlock.addEventListener('click', promptLicense);
  }

  function promptLicense() {
    if (isLoggedIn()) openLicenseModal();
    else if ($('#appShell').hidden) goAuth('activate');
    else toast(t('toast_locked_guest'));
  }

  function bindFlash() {
    var card = $('#flashCard');
    if (card) {
      card.addEventListener('click', function (e) {
        var actionBtn = e.target.closest('[data-action]');
        if (actionBtn) {
          var w = currentFlashWord();
          if (!w) return;
          if (actionBtn.getAttribute('data-action') === 'speak-word') speak(w.korean, actionBtn);
          if (actionBtn.getAttribute('data-action') === 'speak-example') speak(w.example_ko, actionBtn);
          return;
        }
        flipFlash();
      });
      card.addEventListener('keydown', function (e) {
        if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          flipFlash();
        }
      });
    }

    var box = $('#flashDayChips');
    if (box) {
      box.addEventListener('click', function (e) {
        var chip = e.target.closest('[data-fday]');
        if (!chip) return;
        var v = chip.getAttribute('data-fday');
        if (v === 'locked') { promptLicense(); return; }
        state.flash.day = v === 'all' ? 'all' : Number(v);
        syncFlashChips();
        buildFlashDeck();
      });
    }

    var prev = $('#flashPrevBtn'), next = $('#flashNextBtn'), flip = $('#flashFlipBtn'), shuf = $('#flashShuffleBtn');
    if (prev) prev.addEventListener('click', flashPrev);
    if (next) next.addEventListener('click', flashNext);
    if (flip) flip.addEventListener('click', function () { flipFlash(); });
    if (shuf) shuf.addEventListener('click', function () {
      state.flash.deck = shuffle(state.flash.deck);
      state.flash.index = 0;
      state.flash.flipped = false;
      renderFlash();
      toast(t('toast_shuffled'));
    });

    var kb = $('#flashKnownBtn'), rb = $('#flashReviewBtn');
    function markAndNext(target) {
      var w = currentFlashWord();
      if (!w) return;
      setStatus(w.id, target);
      toast(t(target === 'known' ? 'toast_known' : 'toast_review', { word: w.korean }));
      if (state.flash.deck.length > 1) {
        setTimeout(function () {
          if (state.view === 'flash') flashNext();
        }, 180);
      }
    }
    if (kb) kb.addEventListener('click', function () { markAndNext('known'); });
    if (rb) rb.addEventListener('click', function () { markAndNext('review'); });

    document.addEventListener('keydown', function (e) {
      if (state.view !== 'flash') return;
      if ($('#appShell').hidden) return;
      var tag = (e.target && e.target.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea') return;
      if (e.key === 'ArrowRight') { e.preventDefault(); flashNext(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); flashPrev(); }
    });
  }

  function bindQuiz() {
    var dayBox = $('#quizDayChips');
    if (dayBox) {
      dayBox.addEventListener('click', function (e) {
        var chip = e.target.closest('[data-qday]');
        if (!chip) return;
        var v = chip.getAttribute('data-qday');
        if (v === 'locked') { promptLicense(); return; }
        state.quiz.day = v === 'all' ? 'all' : Number(v);
        syncQuizChips();
      });
    }
    var typeBox = $('#quizTypeChips');
    if (typeBox) {
      typeBox.addEventListener('click', function (e) {
        var chip = e.target.closest('[data-qtype]');
        if (!chip) return;
        state.quiz.type = chip.getAttribute('data-qtype');
        syncQuizChips();
      });
    }
    var countBox = $('#quizCountChips');
    if (countBox) {
      countBox.addEventListener('click', function (e) {
        var chip = e.target.closest('[data-qcount]');
        if (!chip) return;
        state.quiz.count = Number(chip.getAttribute('data-qcount')) || 10;
        syncQuizChips();
      });
    }

    var startBtn = $('#quizStartBtn');
    if (startBtn) startBtn.addEventListener('click', startQuiz);

    var optionsBox = $('#quizOptions');
    if (optionsBox) {
      optionsBox.addEventListener('click', function (e) {
        var opt = e.target.closest('.quiz-opt');
        if (!opt) return;
        answerQuestion(Number(opt.getAttribute('data-opt')));
      });
    }

    var nextBtn = $('#quizNextBtn');
    if (nextBtn) nextBtn.addEventListener('click', nextQuestion);

    var speakBtn = $('#quizSpeakBtn');
    if (speakBtn) {
      speakBtn.addEventListener('click', function () {
        var q = state.quiz.questions[state.quiz.index];
        if (!q) return;
        var w = WORDS_BY_ID[q.wordId];
        if (w) speak(q.mode === 'mean2ko' ? w.korean : q.prompt, speakBtn);
      });
    }

    var retryBtn = $('#quizRetryBtn');
    if (retryBtn) retryBtn.addEventListener('click', startQuiz);

    var toSetupBtn = $('#quizToSetupBtn');
    if (toSetupBtn) {
      toSetupBtn.addEventListener('click', function () {
        updateQuizBest();
        showQuizPanel('setup');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    syncQuizChips();
    updateQuizBest();
    showQuizPanel('setup');
  }

  function bindAdmin() {
    var view = $('#view-admin');
    if (!view) return;

    var genForm = $('#adminGenForm');
    if (genForm) genForm.addEventListener('submit', onAdminGenerate);

    var filterChips = $('#adminFilterChips');
    if (filterChips) {
      filterChips.addEventListener('click', function (e) {
        var chip = e.target.closest('[data-afilter]');
        if (!chip) return;
        admin.filter = chip.getAttribute('data-afilter');
        renderAdminList();
      });
    }

    view.addEventListener('click', function (e) {
      var actBtn = e.target.closest('[data-admin-action]');
      if (actBtn) {
        onAdminAction(actBtn.getAttribute('data-admin-action'), actBtn.getAttribute('data-license-id'));
        return;
      }
      if (e.target.closest('#adminCopyAllBtn')) {
        if (!admin.generated.length) return;
        var text = admin.generated.map(function (c) { return c.code; }).join('\n');
        copyToClipboard(text).then(function (ok) {
          var cb = $('#adminCopyAllBtn');
          if (cb) cb.textContent = ok ? '복사됨 ✓ / Copied ✓' : '복사 실패 / Copy failed';
          setTimeout(function () { if (cb) cb.textContent = '복사 / Copy all'; }, 1800);
          toast(ok ? '코드 복사됨 / Codes copied' : '복사 실패 / Copy failed');
        });
        return;
      }
      if (e.target.closest('#adminRefreshBtn')) {
        loadAdminLicenses().then(function () { toast('새로고침 / Refreshed'); });
      }
    });
  }

  function bindAuthUi() {
    $all('.auth-tab').forEach(function (b) {
      b.addEventListener('click', function () { switchAuthTab(b.getAttribute('data-auth-tab')); });
    });
    var signin = $('#signinForm');
    if (signin) signin.addEventListener('submit', onSignIn);
    var activate = $('#activateForm');
    if (activate) activate.addEventListener('submit', onActivate);
    var freeBtn = $('#freeSampleBtn');
    if (freeBtn) freeBtn.addEventListener('click', enterFreeSample);
    var logout = $('#logoutBtn');
    if (logout) logout.addEventListener('click', onLogout);
    var openLic = $('#openLicenseModalBtn');
    if (openLic) openLic.addEventListener('click', promptLicense);
    var cancel = $('#licenseModalCancel');
    if (cancel) cancel.addEventListener('click', function () { hideModal('#licenseModal'); });
    var redeem = $('#redeemForm');
    if (redeem) redeem.addEventListener('submit', onRedeem);
    var kickedOk = $('#kickedOkBtn');
    if (kickedOk) kickedOk.addEventListener('click', function () { hideKickedModal(); });

    var licModal = $('#licenseModal');
    if (licModal) {
      licModal.addEventListener('click', function (e) { if (e.target === licModal) hideModal('#licenseModal'); });
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { hideModal('#licenseModal'); }
    });
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && isLoggedIn() && !$('#appShell').hidden) checkSession(true);
    });
  }

  /* -------------------------------------------------------------------- init */
  async function init() {
    applyStaticI18n();
    applySavedToState();
    bindProtection();
    bindGlobalClicks();
    bindHome();
    bindLearn();
    bindSpeed();
    bindFlash();
    bindQuiz();
    bindAdmin();
    bindAuthUi();
    updateAccountUI();

    var sb = getClient();
    if (!sb) {
      var boot = $('#bootScreen');
      if (boot) boot.hidden = true;
      showAuthScreen();
      return;
    }
    try {
      var sess = await sb.auth.getSession();
      if (sess && sess.data && sess.data.session) {
        clearGuestFlag();
        await resumeSession();
      } else {
        var guest = false;
        try { guest = sessionStorage.getItem(GUEST_KEY) === '1'; } catch (e0) { guest = false; }
        if (guest) enterFreeSample(true);
        else showAuthScreen();
      }
    } catch (err) {
      console.warn('init auth failed:', err);
      showAuthScreen();
    }

    if (speechSupported) {
      setTimeout(function () {
        loadVoices();
        if (voices.length && !koreanVoice()) {
          console.info('No ko-KR speech voice found on this device.');
        }
      }, 800);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  /* Debug / test hook */
  window.__GDI_EPS_VOCAB__ = {
    getState: function () { return state; },
    getAccess: function () { return access; },
    getVoices: function () { return voices; },
    t: t,
    isLicensed: isLicensed,
    isAdmin: isAdmin,
    isLoggedIn: isLoggedIn,
    visibleWords: visibleWords,
    totalLoaded: function () { return WORDS.length; },
    isPaidLoaded: function () { return paidWordsLoaded; },
    loadPaidWords: loadPaidWords,
    watermarkText: watermarkText,
    maskCode: maskCode,
    checkSession: checkSession,
    I18N: I18N
  };
})();
