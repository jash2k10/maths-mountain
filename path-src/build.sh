#!/bin/sh
# Joins the path's own parts and the shared quiz engine into docs/path.js. Usage: sh path-src/build.sh
cd "$(dirname "$0")" && E=../english-src/src && cat src/00-head.js $E/01-core.js src/10-puzzles.js src/20-words.js src/30-stories.js $E/90-app.js > ../docs/path.js && node --check ../docs/path.js && echo built
