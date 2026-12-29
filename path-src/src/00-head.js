/* Maths Mountain: the grammar school path.
   Built by path-src/build.sh from path-src/src and the shared quiz engine in english-src/src
   (01-core.js and 90-app.js). Edit the parts, not docs/path.js.
   Talks to the main game only through window.MM. Progress lives in profile.path, keyed by level id. */
(function(){
'use strict';
const LV=[],BY={};
const ROUTES=[{id:'s',n:'Grammar school path',c:'#5b4bc4',d:'Puzzles, words and reading'}];
const CFG={key:'path',name:'GrammarPath',voice:'voice-path/',solo:'s',hear:1,q:8,title:'Path progress',backN:'Back to the path',
 note:`<p>This path builds the maths and English that the Sutton grammar school test asks for: puzzles, word problems, vocabulary and reading. The test has no verbal or non-verbal reasoning, so neither does the path.</p>
 <p>It runs from Year 2 to Year 5, because the test is taken at the start of Year 6. One or two short levels, a few days a week, is plenty. Reading together every day helps more than anything here.</p>
 <p>These are practice questions written for this game. They are not past papers, and stars do not predict a test result. Schools can change the test, so check their own admissions pages nearer the time.</p>
 <p>Levels in the child's own year open one after another. A crown means a skill was right again, twice, when mixed with others.</p>`};
