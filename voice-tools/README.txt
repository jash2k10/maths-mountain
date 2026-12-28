Maths Mountain game voice (MeloTTS, recorded on the Mac)

1. Python 3.10 venv with MeloTTS (pip install git+https://github.com/myshell-ai/MeloTTS.git),
   then: pip install "setuptools<70"; remove mecab-python3; reinstall python-mecab-ko;
   in melo/text/japanese.py make "import MeCab" and "MeCab.Tagger()" optional.
2. python3 mkharness.py ../maths-mountain/index.html harness_app.js
3. node inventory.js harness_app.js 10000 jobs.json     (list every clip the game needs)
4. venv/bin/python gen_clips.py jobs.json clips         (records only clips not yet recorded)
5. python3 build_voice.py ../maths-mountain/voice        (AAC files + voice/index.json)
   python3 slim_m4a.py ../maths-mountain/voice           (strips ~3 KB padding per file; safe to re-run)
6. node coverage.js harness_app.js 3000                  (should report 0 fallbacks)
speechseg.js must match the copy inside index.html (search "recorded voice: split").
