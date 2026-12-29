/* Maths Mountain: the English side.
   Built from english-src/*.js by english-src/build.sh. Edit the parts, not docs/english.js.
   Talks to the main game only through window.MM. Progress lives in profile.eng, keyed by
   level id, so levels can be added or moved later without losing anyone's stars. */
(function(){
'use strict';
const LV=[],BY={};
const ROUTES=[
 {id:'p',n:'Sound Trail',c:'#e8504a',d:'Sounds and reading words'},
 {id:'f',n:'Spelling Forge',c:'#c2571a',d:'Spelling words and patterns'},
 {id:'w',n:'Word Woods',c:'#1d8a4e',d:'What words mean'},
 {id:'g',n:'Sentence Express',c:'#1c6fc4',d:'Grammar and joining ideas'},
 {id:'u',n:'Punctuation Pass',c:'#7a4fd0',d:'Full stops, commas and more'},
 {id:'c',n:'Story Cave',c:'#0b7f8c',d:'Reading and working things out'}];
const CFG={key:'eng',name:'English',voice:'voice-en/',q:10,title:'English progress',backN:'Back to English',
 note:`<p>Levels follow the National Curriculum for England, from Reception to Year 6. Stars never go away. A crown means a child has got that skill right again, twice, when it was mixed with others.</p><p>The Sound Trail uses whole words, not single sounds on their own. Saying the pure sounds together (“mmm”, not “muh”) helps a lot.</p>`};
