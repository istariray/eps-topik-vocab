# demo-assets — 별깨비 EPS-TOPIK v6 demo assets

Only used by `demo.html` / `demo.css` / `demo.js` (the demo app). The live vocabulary app
(`index.html`, `app.js`, `styles.css`, `words-data.js`, `config.js`, `vendor/`) does not load these files.

## audio/ (94 MP3 clips, ~464 KB total)

- One consistent Korean voice (`ko-kr-assistant-3`) for every word, example sentence and listening question.
- Generated with the `speech` CLI, then transcoded to mono 24 kHz 32 kbps MP3 with ffmpeg for low-bandwidth phones.
- File name = the `data-audio` / `audioKey` id used in `demo.js` (e.g. `s_gongjang_gayo.mp3` = "공장에 가요.").
- Exam listening clips: `ex_l1.mp3` … `ex_l5.mp3` (max 2 plays in exam mode; 0.8x slow playback + script after grading).

## img/ (9 hand-made SVG illustrations)

- `wear-ipda.svg`, `wear-sinda.svg`, `wear-sseuda.svg`, `wear-kkida.svg`, `wear-chada.svg`, `wear-maeda.svg`,
  `wear-hada.svg`, `wear-beotda.svg` — custom flat illustrations for the 8 wear verbs (입다·신다·쓰다·끼다·차다·매다·하다·벗다).
- `byeol.svg` — Teacher Byeol (별깨비) character for the wrong-answer speech bubble.

All content is original EPS-TOPIK study material (Tagalog main + easy English support); no text, sentences or
images from Bunpo or Master JC are copied.
