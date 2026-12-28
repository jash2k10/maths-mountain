Maths Mountain game voice. All clips are computer-generated.

The clip list comes from the game itself, so nothing needs to be typed in twice:
  python3 mkharness.py ../docs/index.html harness_app.js
speechseg.js must match the copy inside index.html (search "recorded voice: split").

ENGLISH (MeloTTS)
1. Python 3.10 venv with MeloTTS (pip install git+https://github.com/myshell-ai/MeloTTS.git),
   then: pip install "setuptools<70"; remove mecab-python3; reinstall python-mecab-ko;
   in melo/text/japanese.py make "import MeCab" and "MeCab.Tagger()" optional.
2. node inventory.js harness_app.js 10000 jobs.json    (every clip; record only the ones with "lang": "en")
3. python gen_clips.py jobs.json clips
4. build_voice.py and slim_m4a.py turn them into small AAC files (macOS).
5. node coverage.js harness_app.js 3000                 (should report 0 fallbacks)

KOREAN (Supertonic 3, voice F2)
1. pip install supertonic soundfile, and in a second venv: torch transformers librosa. ffmpeg is needed too.
2. node korean_clips.js harness_app.js 6000 ../docs/voice/index.json jobs.json   (lists only missing clips)
3. python gen_korean.py jobs.json takes                 (short words are recorded three times)
4. python pick_takes.py jobs.json takes ../docs/voice   (keeps the clearest take; read report_0.json for low scores)
   Praise is marked "lively": 12 takes at natural speed, never stretched, and the take whose voice moves most is kept.
5. Add the new keys to docs/voice/index.json.

To re-record a clip that is already published, change its file name: tablets keep clips for good.
The prefixes in spFile ('v1|' English, 'v3|' Korean) exist for that. Raise the one you re-record, in both copies.
For a few lines only, list them in SP_NEW (also in both copies); they get 'v4|'.

New Hangul on screen needs the font too: docs/jua.woff2 holds only part of Jua, plus 꼳, 옫, 빋 and 앋 put together
from Jua's own parts because Jua lacks them.

Quests only (after changing a quest line):
  node quest_clips.js ../docs show     (lists missing clips, writes quest_jobs.json; should report 0 when done)
  Record them with gen_clips.py, convert to .m4a, then add the new keys at the end of voice/index.json.
