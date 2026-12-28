#!/bin/sh
# Joins the parts into docs/english.js. Usage: sh english-src/build.sh
cd "$(dirname "$0")" && cat src/*.js > ../docs/english.js && cp english.css ../docs/english.css && node --check ../docs/english.js && echo built
