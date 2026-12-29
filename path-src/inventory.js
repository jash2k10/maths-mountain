// Lists every phrase the grammar school path can say aloud: k = clip name, t = the words for the voice to say.
// node path-src/inventory.js out.json
const fs=require('fs'),noop=()=>{};global.window={MM:{}};global.document={addEventListener:noop,querySelector:noop};global.location={protocol:'file:'};
eval(fs.readFileSync(__dirname+'/../docs/path.js','utf8'));const E=window.GrammarPath,out=new Map(),n={};
/* signs are written out, so the voice reads sums the way a teacher would */
/* "I'm" is clearer than "I am" at the start of a clue */
const words=t=>t.replace(/£(\d+) note/,'$1 pound note').replace('add er.','add the letters E R.').replace('add est.','add the letters E S T.').replace(/^I am /,"I'm ").replace(/\b(2|5|10)s\b/g,(_,n)=>({2:'twos',5:'fives',10:'tens'})[n]).replace(/£(\d+)\.(\d\d)/g,'$1 pounds $2').replace(/£(\d+)/g,'$1 pounds').replace(/(\d)p\b/g,'$1 pence').replace(/ [−-] /g,' take away ').replace(/ × /g,' times ').replace(/ ÷ /g,' divided by ').replace(/ \+ /g,' plus ').replace(/ = /g,' equals ').replace(/The = sign/,'The equals sign').replace(/\bcm\b/g,'centimetres').replace(/1 pounds/g,'1 pound').replace(/(\d+):00/g,"$1 o'clock").replace(/(\d+):(\d\d)/g,'$1 $2').replace(/(\d),(\d{3})/g,'$1$2').replace(/%/g,' percent').replace(/ 0(\d)\b/g,' oh $1');
const add=(t,l)=>{if(!t||t==='~')return;const v=E._vtxt(t);if(!/[A-Za-z0-9]/.test(v))return;const k=E._vkey(t);if(!out.has(k)){out.set(k,words(v));n[l]=(n[l]||0)+1}};
const gap=s=>s.split('___').map(x=>x.replace(/^[\s.,!?]+$/,'').trim()).filter(Boolean);
for(const l of E.levels){add(l.les.t,'lesson');l.les.ex.forEach(x=>add(x[2],'lesson'));
 for(const x of l.items){const q=x.f();(q.tell||[]).forEach(t=>add(t,'story'));if(q.gap)gap(q.gap).forEach(t=>add(t,'gap'));add(q.hs||q.ask,'ask');if(l.y<3)add(q.whySay||q.why,'why')}}
E._said.forEach(t=>add(t,'praise'));for(const t in E.texts)E.texts[t].ps.flat().forEach(s=>add(s,'text'));
const jobs=[...out].map(([k,t])=>({k,t}));fs.writeFileSync(process.argv[2],JSON.stringify(jobs));
console.log(jobs.length,'clips',jobs.reduce((s,j)=>s+j.t.length,0),'chars',JSON.stringify(n));
