# Maths Mountain

A maths and Korean learning game for children, live at https://math-korean-mountain.netlify.app

- `docs/` is the whole app. There is no build step: publish this folder.
- `voice-tools/` records the game voice (see its README).

When releasing, raise the version in `docs/sw.js` so tablets pick up the update.

Rules for changes: never wipe saved progress, keep offline play working, keep the "Why?" line on every answer,
keep the Korean mountain free of English, and keep level order (progress is stored by level number).
