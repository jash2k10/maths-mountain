Maths Mountain game voice (MeloTTS, recorded on the Mac)

1. Python 3.10 venv with MeloTTS (pip install git+https://github.com/myshell-ai/MeloTTS.git),
   then: pip install "setuptools<70"; remove mecab-python3; reinstall python-mecab-ko;
   in melo/text/japanese.py make "import MeCab" and "MeCab.Tagger()" optional.
2. python3 mkharness.py ../docs/index.html harness_app.js
3. node inventory.js harness_app.js 10000 jobs.json     (list every clip the game needs)
4. venv/bin/python gen_clips.py jobs.json clips         (records only clips not yet recorded)
5. python3 build_voice.py ../docs/voice        (AAC files + voice/index.json)
   python3 slim_m4a.py ../docs/voice           (strips ~3 KB padding per file; safe to re-run)
6. node coverage.js harness_app.js 3000                  (should report 0 fallbacks)
speechseg.js must match the copy inside index.html (search "recorded voice: split").

Korean only (quicker, after changing a Korean question):
  python3 mkharness.py ../docs/index.html harness_app.js
  node korean_clips.js harness_app.js 6000 ../docs/voice/index.json jobs.json   (lists only missing clips)
  Record them with gen_clips.py, convert to .m4a, then add the new keys to voice/index.json.
  Do not run build_voice.py with that short list: it rewrites voice/index.json from jobs.json alone.
