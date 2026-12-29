# The grammar school path

`sh path-src/build.sh` joins these parts with the quiz engine in `english-src/src` (`01-core.js` and `90-app.js`)
to make `docs/path.js`. Styles are in `docs/path.css`, on top of `docs/english.css`.

| File | What is in it |
| --- | --- |
| `00-head.js` | name, colour, settings and the notes for grown-ups |
| `10-puzzles.js` | maths and logic puzzles, Years 2 to 5 |
| `20-words.js` | word meanings, twins, opposites, odd one out, best word |
| `30-stories.js` | reading passages, and at the end the order of the whole path |

- Level ids say the year and the kind: `s2p1` is Year 2, puzzle 1. Progress is stored by id in `profile.path`, so
  levels can move in the order, but never change or reuse an id.
- Puzzles come from a fixed seed, so the same ones appear every time and each line can have a recorded voice.
  Changing a puzzle maker changes its puzzles, so record again afterwards.
- The path stops at Year 5 because the test is taken at the start of Year 6.

## Voice

As in `english-src/README.md`, with this list and folder:

    node path-src/inventory.js jobs.json
    python english-src/voice-tools/record_en.py jobs.json docs/voice-path 0 1
    python english-src/voice-tools/record_en.py --index jobs.json docs/voice-path
