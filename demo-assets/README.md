# demo-assets — 별깨비 EPS-TOPIK v6.3 demo assets

Only used by `demo.html` / `demo.css` / `demo.js` (the demo app). The live vocabulary app
(`index.html`, `app.js`, `styles.css`, `words-data.js`, `config.js`, `vendor/`) does not load these files.

## audio/ (v6: 94 clips + v6.1 full-exam listening: 40 clips)

- v6 lesson/quiz clips: one consistent Korean voice (`ko-kr-assistant-3`) for every word, example sentence and listening question.
- v6.1 full 40-question mock exam listening tracks (`f_l21_t.mp3` … `f_l40_t.mp3`):
  - Question tracks `f_lNN_t.mp3` (21–40) and choice-narration tracks `f_l29_a1..a4` … `f_l33_a1..a4`
    (29–33 type: the question + each of ①~④ is read on its own track, played in sequence as one exam play).
  - Voices: `ko-kr-assistant-3` (woman, bright) and `ko-kr-assistant-5` (man, warm) for dialogues and questions;
    all ①~④ choice tracks use `ko-kr-assistant-3`.
  - Generated with the `speech` CLI, then transcoded to mono 24 kHz 32 kbps MP3 with ffmpeg for low-bandwidth phones.
  - The exam UI plays each question at most twice (2-play UBT rule); after grading, 0.8x slow playback + script are offered.
- v6 mini test clips: `ex_l1.mp3` … `ex_l5.mp3`.
- File name = the `data-audio` / `audioKey` / `optionAudio` id used in `demo.js` / `demo-exam-data.js`.

## img/ (v6: 9 SVGs + v6.1 exam: 41 SVGs)

- v6: `wear-*.svg` (8 wear verbs) and `byeol.svg` (Teacher Byeol).
- v6.1 `img/exam/`: 100% original flat SVG illustrations for the Full 40 exam —
  reading pictures/safety sign (`q01`–`q04`), picture-choice options (`q23`–`q28`), calendar/receipt/price-tag
  number options (`q34`–`q36`) and the desk scene for Q37. No official EPS-TOPIK images, questions or audio are copied.

All content is original EPS-TOPIK study material (Tagalog main + easy English support); no text, sentences or
images from Bunpo, Master JC or the official public question bank are copied.

## v6.2 additions (Week 2~4 + Trivia)

- `audio/`: **+160 MP3** for Week 2–4 (45 new vocabulary words with example sentences, 27 grammar example sentences ×9 lessons, and 12 listening quiz tracks).
  - Naming: `w2d1_v1`, `w2d1_v1ex` (word / example), `w2d1_e1`… (grammar examples), `w2d1_q6` (listening quiz) — same pattern for w2/w3/w4.
  - Voice: `ko-kr-assistant-3` (same consistent voice as v6), mono 24 kHz 32 kbps MP3.
  - Total audio files: 134 (v6/v6.1) + 160 (v6.2) = **294**.
- `demo-week234-data.js`: Week 2–4 curriculum (12 lessons · 93 quiz items · 40 curated trivia questions + 45 auto-generated vocab trivia).
- Live class DB: Supabase `public.eps_students` / `public.eps_progress` (RLS anon SELECT/INSERT/UPDATE); `demo.html` loads `config.js` for the anon URL/key and falls back to localStorage + mock class data when offline.

## v6.3 (no new assets)

v6.3 adds UI-only features in `demo.html` / `demo.js` / `demo.css` — Application No. / Seat No. + A-/A+ text size on the exam screen, the Daily Live Session countdown card (08:30 AM & 08:00 PM PHT), and the Hall of Fame (Today's Top 3 + cumulative mock exam points from Supabase `eps_students` / `eps_progress`). No new audio or image files.
