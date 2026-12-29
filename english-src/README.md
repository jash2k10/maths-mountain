# The English side

`src/*.js` are joined into `docs/english.js` by `sh english-src/build.sh` (it also copies `english.css`).

| File | What is in it |
| --- | --- |
| `00-head.js` | the list of trails, and settings (`CFG`) for the shared quiz engine |
| `01-core.js` | question types and helpers, shared with the grammar school path |
| `10-sounds.js` | Sound Trail |
| `20-spelling.js` | Spelling Forge |
| `30-words.js` | Word Woods |
| `40-grammar.js` | Sentence Express |
| `50-punct.js` | Punctuation Pass |
| `60` to `62-stories*.js` | Story Cave: texts and questions, in a plain line format explained at the top of `60` |
| `90-app.js` | the map, the quiz, marking, review and progress, shared with the grammar school path |

It uses the main game only through `window.MM`, and keeps progress in `profile.eng`, by level id.
Levels can be added or moved, but never change or reuse an id.

In a browser console, `English._ask('f14', 'right:island')` opens one question.

## Voice

Each phrase has its own clip in `docs/voice-en/`, named by a hash of its words. If one is missing, the device voice
reads that line instead. After changing any words that are read aloud:

1. `node english-src/inventory.js jobs.json` lists every phrase the game can say.
2. `python english-src/voice-tools/record_en.py jobs.json docs/voice-en 0 1` records only the missing ones.
   For speed, run four at once: `0 4`, `1 4`, `2 4`, `3 4`.
3. The same with `--redo` in front has another go at single words that were unclear.
4. `python english-src/voice-tools/record_en.py --index jobs.json docs/voice-en` writes the index.
   Delete the `docs/voice-en.log*` files afterwards.

It needs `pip install kokoro-onnx sherpa-onnx numpy` and ffmpeg, and these in `voice-tools/models/`:
`kokoro-v1.0.onnx` and `voices-v1.0.bin` (github.com/thewh1teagle/kokoro-onnx, release model-files-v1.0), and the
unpacked `sherpa-onnx-whisper-base.en` (github.com/k2-fsa/sherpa-onnx, release asr-models).
