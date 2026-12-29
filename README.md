# Maths Mountain

A learning game for primary-school children, with separate sides for maths, Korean and English.
Play it at https://jash2k10.github.io/maths-mountain/

- **Maths**: mountains of quiz levels from Reception to Year 6.
- **한국어 (한글 나라)**: 범이 the tiger cub leads short game sessions on a story map: meeting letters, tracing them
  in stroke order, balloons, building syllable blocks, matching, spelling, sentences and stories. Ten islands (50
  stages) run from the first vowels to double final consonants, sound changes, grammar, dictation and longer stories,
  and every session ends with a button to the next stage. A quiz mountain adds numbers, colours, days, the clock,
  spelling and polite forms. Everything on this side is in Korean.
- **English**: six trails from Reception to Year 6. Sounds, spelling, word meanings, grammar, punctuation and
  reading, plus a mixed review that brings back missed questions a few days later.

- **Grammar school path**: 57 short levels from Year 2 to Year 5 that build towards the Sutton grammar school test:
  maths and logic puzzles, word meanings and reading. No verbal or non-verbal reasoning, because that test has none.

`docs/` is the whole app and GitHub Pages serves it as it is; there is no build step.
`voice-tools/` records the maths and Korean voice (see its README).
`english-src/` holds the English side: edit `src/*.js` and run `sh english-src/build.sh`, which writes
`docs/english.js` and `docs/english.css`. Its README covers the English voice.

`path-src/` holds the grammar school path, which shares its quiz engine with the English side. Run
`sh path-src/build.sh` after changing `path-src/src/*.js`, and run **both** builds after changing
`english-src/src/01-core.js` or `90-app.js`. See its README.

## Rules for changes

- Raise the version in `docs/sw.js` with every release, so tablets pick up the update.
- Never wipe saved progress. Quiz progress is stored by level number, so keep the level order.
  Korean game progress is stored by stage id (`a1`, `b1` and so on), so never change or reuse an id.
  English progress is stored by level id (`p1`, `f14` and so on): levels can move, but never change or reuse an id.
  Grammar school path progress works the same way, in `profile.path` (`s2p1`, `s3w2` and so on).
- Keep offline play working.
- Keep the "Why?" line on every quiz answer.
- Keep the Korean side free of English, and have 범이 speak warm, encouraging 존댓말 (해요체) in short lines.
- Every line the Korean games can say must be listed by `koLines()`, so that it gets recorded.

## Credits

The voices are computer-generated. Korean: [Supertonic 3](https://huggingface.co/Supertone/supertonic-3) by Supertone
(OpenRAIL-M licence). Maths side: [MeloTTS](https://github.com/myshell-ai/MeloTTS) (MIT).
English side and grammar school path: [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0).
Korean lettering: [Jua](https://github.com/google/fonts/tree/main/ofl/jua) by Woowahan Brothers (SIL Open Font License 1.1,
shortened to the letters the game uses).
