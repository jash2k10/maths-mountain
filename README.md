# Maths Mountain

A learning game for primary-school children, with separate sides for maths and Korean.
Play it at https://jash2k10.github.io/maths-mountain/

- **Maths**: mountains of quiz levels from Reception to Year 6.
- **한국어 (한글 나라)**: 범이 the tiger cub leads short game sessions on a story map: meeting letters, tracing them
  in stroke order, balloons, building syllable blocks, matching, spelling, sentences and stories. A quiz mountain
  adds numbers, colours, days and the clock. Everything on this side is in Korean.

`docs/` is the whole app and GitHub Pages serves it as it is; there is no build step.
`voice-tools/` records the game voice (see its README).

## Rules for changes

- Raise the version in `docs/sw.js` with every release, so tablets pick up the update.
- Never wipe saved progress. Quiz progress is stored by level number, so keep the level order.
  Korean game progress is stored by stage id (`a1`, `b1` and so on), so never change or reuse an id.
- Keep offline play working.
- Keep the "Why?" line on every quiz answer.
- Keep the Korean side free of English, and write it the way Korean children's apps talk (warm 반말, short lines).
- Every line the Korean games can say must be listed by `koLines()`, so that it gets recorded.

## Credits

The voices are computer-generated. Korean: [Supertonic 3](https://huggingface.co/Supertone/supertonic-3) by Supertone
(OpenRAIL-M licence). English: [MeloTTS](https://github.com/myshell-ai/MeloTTS) (MIT).
Korean lettering: [Jua](https://github.com/google/fonts/tree/main/ofl/jua) by Woowahan Brothers (SIL Open Font License 1.1,
shortened to the letters the game uses).
