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
/* shared by the English side and the grammar school path (path-src) */
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pk=a=>a[Math.floor(Math.random()*a.length)];
const mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const uniq=a=>[...new Set(a)];
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const h=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* *word* in our own text becomes bold */
const md=s=>h(s).replace(/\*([^*]+)\*/g,'<b>$1</b>');
const plain=s=>String(s).replace(/\*/g,'');

/* level: id, name, school year, lesson {t, ex:[[big, small]]}, items [{k,g,ty,f}] */
function level(id,n,y,les,items){const l={id,r:id[0],n,y,les,items};LV.push(l);BY[id]=l;
 const s=new Set();items.forEach(x=>{x.k=id+'|'+x.k;if(s.has(x.k))x.dup=1;s.add(x.k)});l.items=items.filter(x=>!x.dup)}
const it=(k,ty,g,f)=>({k:ty+':'+k,ty,g:g||ty,f});

/* ---- question makers. Every question is plain data, so it can be saved for review ---- */
/* choices: strings, or {t:text,e:picture,s:spoken}. The right one is first; they are shuffled here */
function MC(ask,right,wrong,o={}){
 const nrm=c=>typeof c==='string'?{t:c}:Object.assign({},c),r=nrm(right),seen=new Set([(r.t||'')+(r.e||'')]);
 let w=wrong.map(nrm).filter(c=>{const k=(c.t||'')+(c.e||'');if(seen.has(k))return false;seen.add(k);return true});
 if(!o.keep)w=mix(w);w=w.slice(0,(o.n||4)-1);r.ok=1;
 const ch=o.fixed?o.fixed.map(t=>t===r.t?r:w.find(x=>x.t===t)||{t}):mix([r,...w]);
 const a=ch.findIndex(c=>c.ok);ch.forEach(c=>delete c.ok);
 return Object.assign({t:'mc',ask,ch,a},o.fixed?{two:o.fixed.length===2?1:0}:{},strip(o,['n','keep','fixed']))}
const strip=(o,ks)=>{o=Object.assign({},o);ks.forEach(k=>delete o[k]);return o};
/* tap tiles into the slots, in order */
function BUILD(ask,parts,extra,o={}){return Object.assign({t:'build',ask,a:parts,tiles:mix([...parts,...extra])},o)}
/* spell it on the keyboard */
const TYPE=(ask,a,o={})=>Object.assign({t:'type',ask,a},o);
/* put words in order; ans = one or more accepted sentences, | between carriages */
function ORDER(ask,ans,o={}){const all=[].concat(ans).map(s=>s.split('|')),first=all[0];let tl,g=0;
 do tl=mix(first);while(all.some(a=>a.join()===tl.join())&&g++<20);
 return Object.assign({t:'order',ask,tiles:tl,a:all.map(x=>x.join(' '))},o)}
/* tap words in a sentence. Mark the right ones with [ ] */
function TAP(ask,sent,o={}){const toks=sent.split(' '),a=[];const words=toks.map((w,i)=>{if(w.includes('[')){a.push(i);w=w.replace(/[\[\]]/g,'')}return w});return Object.assign({t:'tap',ask,words,a},o)}
/* drop marks into gaps. In the text, {,} marks where a mark goes */
function PUN(ask,sent,marks,o={}){const words=[],a={};
 /* a gap sits between every two pieces; closing speech marks are a piece of their own, stuck to the word before */
 const add=w=>{const m=w.match(/^(.+)(”)$/);if(m){words.push(m[1],'\u2060'+m[2])}else words.push(w)};
 sent.split(' ').forEach(w=>{let m;if((m=w.match(/^\{(.+?)\}(.+)$/))){a[words.length]=m[1];w=m[2]}
  if((m=w.match(/^(.+?)\{(.+?)\}(.*)$/))){words.push(m[1]);a[words.length]=m[2];if(m[3])words.push('\u2060'+m[3])}else add(w)});
 return Object.assign({t:'pun',ask,words,marks,a},o)}
const MATCH=(ask,pairs,o={})=>Object.assign({t:'match',ask,pairs,order:mix(pairs.map((_,i)=>i))},o);
const LADDER=(ask,list,o={})=>{let tl;do tl=mix(list);while(tl.join()===list.join());return Object.assign({t:'ladder',ask,tiles:tl,a:[list.join(' > ')]},o)};
/* read an instruction and do it: objs [[emoji,x,y,size]], seq = which to tap in turn */
const DO=(ask,objs,seq,o={})=>Object.assign({t:'do',ask,objs,seq},o);
/* sentence with ___ : spoken with a pause where the gap is */
const gapSay=s=>s.split('___').map(x=>x.replace(/^[\s.,!?]+$/,'').trim()).filter(Boolean).flatMap((x,i)=>i?['~',x]:[x]);
const gapHTML=s=>md(s).replace('___','<span class="e-gap">&nbsp;</span>');
const lines=s=>s.trim().split('\n').map(x=>x.trim());
/* reading levels: the line format is explained at the top of 60-stories.js */
const TX={};
function texts(id,n,y,per,les,raw){const T=raw.trim().split(/\n\s*\n/).map((b,bi)=>{const L=b.split('\n'),[title,pic]=L[0].split('|'),ps=[],qs=[];L.slice(1).forEach(l=>/^[RIWPST O]\|/.test(l)?qs.push(l):ps.push(l));
  const sents=ps.map(p=>p.replace(/([.!?]+[”"*]?)\s+(?=[“*A-Z])/g,'$1\u0001').split('\u0001'));const tid=id+'t'+bi;TX[tid]={title,pic,ps:sents};return{tid,qs}});
 const items=[];T.forEach(({tid,qs})=>qs.forEach((q,qi)=>{const[k,...f]=q.split('|');
  items.push(Object.assign(it(tid+'-'+qi,{R:'find',I:'infer',W:'word',P:'predict',S:'sum',T:'proof',O:'inorder'}[k],k,()=>{
   if(k==='T'){const all=TX[tid].ps.flat(),i=all.findIndex(s=>s.startsWith(f[1]));return{t:'proof',ask:f[0],tx:tid,a:i,why:`The proof is: “${all[i]}”`}}
   if(k==='O'){const l=f[0].split(' > ');return LADDER('What happened first? Put them in order, starting at the top.',l,{tx:tid,top:1,why:`First: “${l[0]}”. Last: “${l[l.length-1]}”.`})}
   return MC(f[0],f[1],f.slice(2,-1),{tx:tid,long:1,n:4,why:f[f.length-1]})}),{tx:tid,ord:qi}))}));
 const l={t:les,ex:[]};level(id,n,y,l,items);BY[id].per=per;BY[id].tids=T.map(t=>t.tid)}
/* ================= puzzles =================
   Each puzzle is made from a fixed seed, so the same ones come out every time and every line can have a voice clip.
   Changing a maker, or the order in it, changes its puzzles: record the voice again afterwards. */
const KIND={p:['🧩','Puzzle'],w:['💬','Words'],r:['📖','Reading']};
const tag=(id,q)=>{const l=BY[id],k=KIND[id[2]];l.ic=k[0];l.kind=k[1];l.q=q||8};
let sd=1;
const seed=s=>{sd=2166136261;for(const c of s){sd^=c.charCodeAt(0);sd=Math.imul(sd,16777619)}};
const rf=()=>{sd=(sd+0x6D2B79F5)|0;let t=Math.imul(sd^(sd>>>15),1|sd);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296};
const R=(a,b)=>a+Math.floor(rf()*(b-a+1)),K=a=>a[Math.floor(rf()*a.length)];
const Z=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rf()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const NM=['Sam','Mia','Leo','Ava','Noah','Zara','Omar','Ella','Ravi','Jin','Lily','Theo','Hana','Kofi'];
const who=n=>Z(NM).slice(0,n);
const THING=['shells','stickers','marbles','cards','pencils','badges','beads','stamps'];
const cm=n=>n>=1000?String(n).replace(/\B(?=(\d{3})+$)/g,','):String(n);
const pl=(n,s,p)=>n===1?`1 ${s}`:`${n} ${p||s+'s'}`;
const near=(n,...x)=>uniq([...x,n+1,n-1,n+2,n-2,n+10].filter(v=>v!==n&&v>0)).slice(0,3);
/* kinds: [key, how many, maker]. A maker gives {ask, tell:[sentences], lines:[big rows], a:answer, w:[wrong], why}. No w = number pad */
function puzzles(id,n,y,les,kinds){const items=[];
 kinds.forEach(([key,many,f])=>{seed(id+key);const had=new Set();let i=0,g=0;while(i<many&&g++<900){const s=f(i);if(!s)continue;const h1=JSON.stringify([s.tell,s.lines,s.a,s.ask]);if(had.has(h1))continue;had.add(h1);
   const em=/\p{Extended_Pictographic}/u,pat=/comes next/.test(s.ask);/* pictures cannot be read out, so these say something else */
   const o={hs:em.test(s.ask)?(s.lines.length>2&&/together/.test(s.ask)?'What do they make together?':'What is this picture worth?'):null,whySay:em.test(s.why)?(pat?'The pattern goes round again. Say it out loud to hear it.':'Work out the first picture. Then use it in the next line.'):null,tell:s.tell,lines:s.lines,pic:s.pic,why:s.why,long:s.long,two:s.two};Object.keys(o).forEach(k=>o[k]==null&&delete o[k]);
   items.push(it(key+i,key,key,()=>s.w?MC(s.ask,String(s.a),s.w.map(String),Object.assign({n:4},o)):TYPE(s.ask,String(s.a),Object.assign({num:1},o))));i++}
  if(i<many)throw Error(id+key+' only made '+i)});
 level(id,n,y,les,items);tag(id)}

/* ---- shared makers ---- */
const EM=['🍎','🍌','🍇','🍓','🐸','🐥','⭐','🚗','🌸','🐟','🎈','🍪'];
const picPat=()=>{const[a,b,c]=Z(EM),p=K([[a,b],[a,b,c],[a,a,b],[a,b,b],[a,a,b,b]]),n=K([6,7,8,9]),s=Array.from({length:n+1},(_,i)=>p[i%p.length]);
 return{ask:'What comes next?',lines:[s.slice(0,n).join(' ')+' ___'],a:s[n],w:[a,b,c].concat(K(EM)),why:`The pattern is ${p.join(' ')} and then it starts again.`}};
const seq=(steps,top,mid)=>()=>{const d=K(steps),up=rf()<.6,n=5,m=mid?R(1,3):4;let a=up?R(0,Math.max(1,Math.floor(top/3))):R(d*4,top);if(up&&a+d*4>top||!up&&a-d*4<0)return null;
 const v=Array.from({length:n},(_,i)=>a+(up?1:-1)*d*i);return{ask:mid?'Which number is missing?':'Which number comes next?',lines:[v.map((x,i)=>i===m?'___':cm(x)).join(', ')],a:v[m],why:`The numbers go ${up?'up':'down'} by ${cm(d)} each time. The missing number is ${cm(v[m])}.`}};
/* clues that leave just one number */
const isP=n=>{if(n<2)return false;for(let i=2;i*i<=n;i++)if(n%i===0)return false;return true};
const dsum=n=>String(n).split('').reduce((a,b)=>a+ +b,0);
const CLUE={
 more:x=>{const k=x-R(1,Math.ceil(x/3));return[`I am more than ${k}.`,n=>n>k]},less:x=>{const k=x+R(1,Math.ceil(x/3));return[`I am less than ${k}.`,n=>n<k]},
 parity:x=>[x%2?'I am odd.':'I am even.',n=>n%2===x%2],
 ones:x=>[`My ones digit is ${x%10}.`,n=>n%10===x%10],tens:x=>{const t=Math.floor(x/10)%10;return[`My tens digit is ${t}.`,n=>Math.floor(n/10)%10===t]},
 sum:x=>[`My digits add up to ${dsum(x)}.`,n=>dsum(n)===dsum(x)],
 count:x=>{const m=[10,5,2].find(m=>x%m===0);return m&&[`You say me when you count in ${m}s from zero.`,n=>n%m===0]},
 mult:x=>{const m=Z([3,4,6,7,8,9]).find(m=>x%m===0);return m&&[`I am a multiple of ${m}.`,n=>n%m===0]},
 prime:x=>isP(x)?['I am a prime number.',isP]:null,square:x=>Number.isInteger(Math.sqrt(x))?['I am a square number.',n=>Number.isInteger(Math.sqrt(n))]:null,
 factor:x=>{const F=Z([24,36,48,60,72,100]).find(f=>f%x===0);return F&&[`I am a factor of ${F}.`,n=>F%n===0]},
 round:x=>{const r=Math.floor(x/10+.5)*10;return[`I round to ${r} to the nearest 10.`,n=>Math.floor(n/10+.5)*10===r]}};
/* must = a clue every puzzle in the set has to use */
const detect=(lo,hi,types,nc,need,must)=>()=>{const x=R(lo,hi),o=[x];while(o.length<4){const v=rf()<.5?x+K([-10,10,-1,1,-2,2,-11,11,-20,20]):R(lo,hi);if(v>=lo&&v<=hi&&!o.includes(v))o.push(v)}
 let live=o,cl=[];if(need&&!need(x))return null;for(const t of Z(types)){const c=CLUE[t](x);if(!c)continue;const nx=live.filter(c[1]);if(nx.length===live.length)continue;live=nx;c.t=t;cl.push(c);if(live.length===1)break}
 if(live.length>1||cl.length!==nc||must&&!cl.some(c=>c.t===must))return null;
 const first=v=>cl.find(c=>!c[1](v)),out=a=>a.sort((p,q)=>p-q).join(', ').replace(/, (\d+)$/,' and $1');
 return{ask:'Which number am I?',tell:cl.map(c=>c[0]),a:x,w:o.slice(1),why:cl.map(c=>[c[0].replace('.',''),out(o.filter(v=>v!==x&&first(v)===c))]).filter(c=>c[1]).map(c=>`“${c[0]}” rules out ${c[1]}.`).join(' ')+` So it is *${x}*.`}};
/* who is tallest? */
const ORD=[['taller','shorter','tallest','shortest'],['older','younger','oldest','youngest'],['faster','slower','fastest','slowest'],['heavier','lighter','heaviest','lightest']];
const rank=n=>()=>{const p=who(n),[a,b,x,z]=K(ORD),cl=[];for(let i=0;i<n-1;i++)cl.push(rf()<.5?`${p[i]} is ${a} than ${p[i+1]}.`:`${p[i+1]} is ${b} than ${p[i]}.`);
 const m=n===3?K([0,1,2]):K([0,n-1]),q=m===0?`Who is the ${x}?`:m===n-1?`Who is the ${z}?`:'Who is in the middle?';
 return{ask:q,tell:n===3?cl:Z(cl),a:p[m],w:p.filter((_,i)=>i!==m),why:`From ${x} to ${z}: ${p.join(', ')}.`}};
/* three people, three things: rule them out */
const HAVE=[['has','the cat','the dog','the fish'],['has','the red hat','the blue hat','the green hat'],['plays','the drum','the flute','the piano'],['ate','the apple','the pear','the plum']];
const NOT={has:'does not have',plays:'does not play',ate:'did not eat'};
const rule=()=>{const p=who(3),h0=K(HAVE),v=h0[0],i=Z(h0.slice(1)),flip=rf()<.5,cl=Z([`${p[0]} ${NOT[v]} ${i[1]} or ${i[2]}.`,`${p[1]} ${NOT[v]} ${i[2]}.`]);
 const intro=`${p.slice().sort().join(', ').replace(/, (\w+)$/,' and $1')} each ${v==='has'?'have':v==='plays'?'play':v} something different.`;
 return{ask:flip?`Who ${v} ${i[2]}?`:`Who ${v} ${i[1]}?`,tell:[intro,`The things are ${h0[1]}, ${h0[2]} and ${h0[3]}.`,...cl],a:flip?p[2]:p[1],w:p.filter(x=>x!==(flip?p[2]:p[1])),why:`${p[0]} ${v} ${i[0]}, because the other two are ruled out. Then ${p[1]} ${v} ${i[1]}, so ${p[2]} ${v} ${i[2]}.`}};

/* ================= Year 2 ================= */
puzzles('s2p1','What comes next?',2,{t:'A pattern follows a rule. Find the rule, then use it to see what comes next.',ex:[['🍎 🍌 🍎 🍌','apple, banana, and again'],['5, 10, 15, 20','add 5 each time']]},[
 ['pic',10,picPat],['next',10,seq([2,3,5,10],60)],['gap',10,seq([2,3,5,10],70,1)],
 ['grow',5,i=>{const a=i+1,v=[a];for(let k=1;k<5;k++)v.push(v[k-1]+k);return{ask:'Which number comes next?',lines:[v.slice(0,4).join(', ')+', ___'],a:v[4],why:`First add 1, then add 2, then add 3. Next add 4: ${v[3]} + 4 = ${v[4]}.`}}]]);

puzzles('s2p2','Number detective',2,{t:'Read every clue. Cross out the numbers that break a clue. The one that is left is the answer.',ex:[['I am even.','cross out 7 and 15'],['I am more than 10.','cross out 8']]},[
 ['two',14,detect(5,50,['more','less','parity','count'],2)],['three',10,detect(10,99,['more','less','parity','count','ones','tens'],3)],['digits',6,detect(11,60,['sum','parity','more','less'],2,0,'sum')]]);

puzzles('s2p3','Story sums',2,{t:'Picture the story in your head. Are things coming, going, or being compared? Then you know what to do.',ex:[['how many altogether?','add'],['how many left?','take away'],['how many more?','find the difference']]},[
 ['add',7,()=>{const[a]=who(1),t=K(THING),x=R(6,45),y=R(5,30);return{ask:`How many ${t} does ${a} have now?`,tell:[`${a} has ${x} ${t}.`,`${a} finds ${y} more.`],a:x+y,why:`More are coming, so add: ${x} + ${y} = ${x+y}.`}}],
 ['left',7,()=>{const[a,b]=who(2),t=K(THING),x=R(15,60),y=R(4,14);return{ask:`How many ${t} does ${a} have left?`,tell:[`${a} has ${x} ${t}.`,`${a} gives ${y} to ${b}.`],a:x-y,why:`Some go away, so take away: ${x} − ${y} = ${x-y}.`}}],
 ['diff',7,()=>{const[a,b]=who(2),t=K(THING),y=R(6,30),d=R(3,15);return{ask:`How many more ${t} does ${a} have than ${b}?`,tell:[`${a} has ${y+d} ${t}.`,`${b} has ${y} ${t}.`],a:d,why:`Find the difference: ${y+d} − ${y} = ${d}.`}}],
 ['start',7,()=>{const[a]=who(1),t=K(THING),s=R(5,20),y=R(3,12);return{ask:`How many ${t} did ${a} have at the start?`,tell:[`${a} had some ${t}.`,`Then ${a} found ${y} more.`,`Now ${a} has ${s+y}.`],a:s,why:`Go backwards. Take away the ${y} that were found: ${s+y} − ${y} = ${s}.`}}]]);

puzzles('s2p4','Who is tallest?',2,{t:'Draw it, or line them up in your head. Put one person down, then see where the next one goes.',ex:[['Sam is taller than Mia.','Sam, then Mia'],['Mia is taller than Leo.','Sam, Mia, Leo']]},[
 ['three',14,rank(3)],['four',7,rank(4)],['rule',9,rule]]);

puzzles('s2p5','Balance the scales',2,{t:'The = sign means both sides are worth the same. Work out one side first, then make the other side match.',ex:[['5 + 3 = 6 + 2','both sides make 8'],['10 − 4 = 6','both sides make 6']]},[
 ['bal',10,()=>{const T=R(9,20),a=R(3,T-3),b=R(2,T-2);if(a===b||a===T-b)return null;return{ask:'Which number makes both sides the same?',lines:[`${a} + ${T-a} = ${b} + ___`],a:T-b,why:`${a} + ${T-a} makes ${T}. ${b} + ${T-b} makes ${T} too.`}}],
 ['balt',7,()=>{const v=R(4,14),a=v+R(2,8),b=R(1,v-1);return{ask:'Which number makes both sides the same?',lines:[`${a} − ${a-v} = ${b} + ___`],a:v-b,why:`${a} − ${a-v} is ${v}. ${b} + ${v-b} is ${v} too.`}}],
 ['miss',7,()=>{const a=R(20,60),b=R(5,18);return{ask:'Which number is missing?',lines:[`${a} − ___ = ${a-b}`],a:b,why:`From ${a-b} up to ${a} is ${b}.`}}],
 ['sign',8,()=>{const a=R(4,15),b=R(2,9),T=R(-1,1),x=a+b+T;return{ask:'Which sign goes in the gap?',lines:[`${a} + ${b} ___ ${x}`],a:T<0?'>':T>0?'<':'=',w:['<','>','='],why:`${a} + ${b} is ${a+b}. ${a+b} is ${T<0?'more than':T>0?'less than':'the same as'} ${x}.`}}]]);

puzzles('s2p6','Secret pictures',2,{t:'Each picture hides a number. The same picture always hides the same number. Start with the line that has only one kind of picture.',ex:[['🍎 + 🍎 = 10','so 🍎 is 5'],['🍎 + 🍌 = 8','5 and 3, so 🍌 is 3']]},[
 ['pair',12,()=>{const[a,b]=Z(EM),x=R(2,10),y=R(1,10);if(x===y)return null;return{ask:`What is ${b} worth?`,lines:[`${a} + ${a} = ${2*x}`,`${a} + ${b} = ${x+y}`],a:y,why:`Two ${a} make ${2*x}, so ${a} is ${x}. Then ${x} + ${y} = ${x+y}, so ${b} is ${y}.`}}],
 ['take',8,()=>{const[a,b]=Z(EM),x=R(4,12),y=R(1,x-1);return{ask:`What is ${b} worth?`,lines:[`${a} + ${a} = ${2*x}`,`${a} − ${b} = ${x-y}`],a:y,why:`${a} is ${x}, because ${x} + ${x} = ${2*x}. Then ${x} − ${y} = ${x-y}, so ${b} is ${y}.`}}],
 ['trip',8,()=>{const[a,b]=Z(EM),x=R(2,6),y=R(2,9);if(x===y)return null;return{ask:`What do ${a} and ${b} make together?`,lines:[`${a} + ${a} + ${a} = ${3*x}`,`${b} + ${b} = ${2*y}`,`${a} + ${b} = ___`],a:x+y,why:`${a} is ${x} and ${b} is ${y}. ${x} + ${y} = ${x+y}.`}}]]);

puzzles('s2p7','Two-step stories',2,{t:'Some stories need two sums. Do the first one, keep the answer, then do the next.',ex:[['first','8 + 6 = 14'],['then','14 − 5 = 9']]},[
 ['bus',9,()=>{const x=R(8,25),y=R(3,9),z=R(2,9);return{ask:'How many people are on the bus now?',tell:[`${x} people are on a bus.`,`At the next stop, ${y} get off and ${z} get on.`],a:x-y+z,why:`${x} − ${y} = ${x-y}. Then ${x-y} + ${z} = ${x-y+z}.`}}],
 ['eat',8,()=>{const[a,b]=who(2),f=K(['grapes','cherries','biscuits','strawberries']),x=R(18,30),y=R(3,8),z=R(3,8);return{ask:`How many ${f} are left?`,tell:[`There are ${x} ${f} in a bowl.`,`${a} eats ${y} and ${b} eats ${z}.`],a:x-y-z,why:`They eat ${y} + ${z} = ${y+z}. Then ${x} − ${y+z} = ${x-y-z}.`}}],
 ['more',8,()=>{const[a,b]=who(2),t=K(THING),x=R(6,20),d=R(2,9);return{ask:'How many do they have altogether?',tell:[`${a} has ${x} ${t}.`,`${b} has ${d} more than ${a}.`],a:2*x+d,why:`${b} has ${x} + ${d} = ${x+d}. Together that is ${x} + ${x+d} = ${2*x+d}.`}}],
 ['bags',7,()=>{const[a]=who(1),t=K(THING),m=K([2,5,10]),n=R(2,6),e=R(1,8);return{ask:`How many ${t} does ${a} have in all?`,tell:[`${a} has ${n} bags with ${m} ${t} in each bag.`,`${a} also has ${e} loose ${e===1?t.slice(0,-1):t}.`],a:n*m+e,why:`The bags hold ${n} × ${m} = ${n*m}. Then ${n*m} + ${e} = ${n*m+e}.`}}]]);

const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],HALF=h1=>h1%2?`half past ${(h1-1)/2}`:`${h1/2} o'clock`;
puzzles('s2p8','Coins and clocks',2,{t:'Coins and clocks are number lines in disguise. Count up in jumps to get where you need to go.',ex:[['35p to 50p','5, then 10: that is 15p'],["3 o'clock + 30 minutes",'half past 3']]},[
 ['change',9,()=>{const[a]=who(1),t=K(['a pencil','a banana','a sticker','a bun','a balloon','a rubber']),n=K([20,50,50,100]),c=n===100?R(4,19)*5:R(4,n-4);return{ask:'How many pence change is that?',tell:[`${a} buys ${t} for ${c}p.`,`${a} pays with a ${n===100?'one pound':n+'p'} coin.`],a:n-c,why:`${n===100?'One pound is 100p. ':''}Count up from ${c} to ${n}. That is ${n-c}p.`}}],
 ['two',7,()=>{const[a]=who(1),x=R(3,9)*5,y=R(2,9)*5;return{ask:'How many pence is that altogether?',tell:[`An apple costs ${x}p and a pear costs ${y}p.`,`${a} buys one of each.`],a:x+y,why:`Add the two prices: ${x} + ${y} = ${x+y}.`}}],
 ['time',8,()=>{const s=R(2,20),k=K([1,2,3,4]),e=s+k;if(e>22)return null;const w=['30 minutes','1 hour','1 hour and 30 minutes','2 hours'][k-1],what=K([['A film','starts','lasts'],['A party','starts','lasts'],['Football club','starts','lasts']]);
  return{ask:'What time does it finish?',tell:[`${what[0]} ${what[1]} at ${HALF(s)}.`,`It ${what[2]} ${w}.`],a:HALF(e),w:[HALF(e+1),HALF(e-1===s?e+2:e-1),HALF(s+k+3)],why:`${w[0].toUpperCase()+w.slice(1)} after ${HALF(s)} is ${HALF(e)}.`}}],
 ['day',8,()=>{const d=R(0,6),k=R(2,6),b=rf()<.35,e=((b?d-k:d+k)%7+7)%7,o=Z(DAYS.filter((_,i)=>i!==e&&i!==d));return{ask:b?`Which day was it ${k} days ago?`:`Which day will it be in ${k} days?`,tell:[`Today is ${DAYS[d]}.`],a:DAYS[e],w:[DAYS[(e+1)%7],DAYS[(e+6)%7],o[0]],why:`Count ${k} days ${b?'back':'on'} from ${DAYS[d]}. Do not count ${DAYS[d]} itself.`}}]]);

puzzles('s2p9','Fair shares',2,{t:'Groups that are the same size can be counted in jumps. Sharing is the same thing backwards.',ex:[['4 bags of 5','5, 10, 15, 20'],['20 shared by 4','5 each']]},[
 ['grp',7,()=>{const m=K([2,3,5,10]),n=R(3,m===3?6:9),w=K([['boxes','eggs'],['plates','cakes'],['pots','pens'],['teams','players']]);return{ask:`How many ${w[1]} are there altogether?`,tell:[`There are ${n} ${w[0]}.`,`Each one has ${m} ${w[1]}.`],a:n*m,why:`${n} groups of ${m} is ${n} × ${m} = ${n*m}.`}}],
 ['shr',7,()=>{const m=K([2,5,10,3]),n=R(2,m===3?5:9),t=K(THING);return{ask:`How many ${t} does each child get?`,tell:[`${m} children share ${n*m} ${t} fairly.`],a:n,why:`${m} × ${n} = ${n*m}, so each child gets ${n}.`}}],
 ['frac',7,()=>{const q=K([[2,'Half'],[4,'A quarter'],[3,'A third']]),n=R(2,q[0]===2?10:6),c=K(['balloons','cars','flowers','kites']);return{ask:`How many ${c} are red?`,tell:[`There are ${n*q[0]} ${c}.`,`${q[1]} of them are red.`],a:n,why:`Split ${n*q[0]} into ${q[0]} equal parts. Each part is ${n}.`}}],
 ['left',7,()=>{const m=K([2,5,10]),n=R(2,5),r1=m===2?1:R(1,m-1);return{ask:'How many apples are left over?',tell:[`A farmer has ${n*m+r1} apples.`,`The farmer puts ${m} in each bag and fills as many bags as possible.`],a:r1,why:`${n} bags use ${n*m} apples. ${n*m+r1} − ${n*m} = ${r1}.`}}]]);

const SHAPE=[['triangle',3],['square',4],['pentagon',5],['hexagon',6],['octagon',8]];
puzzles('s2p10','Tricky thinkers',2,{t:'These puzzles have a twist. Read twice, draw a quick picture, and check your answer at the end.',ex:[['2 ducks and 1 cow','4 legs + 4 legs = 8 legs'],['3rd in line','2 people are in front']]},[
 ['legs',8,()=>{const d=R(1,5),c=R(1,4);return{ask:'How many legs are there altogether?',tell:[`On a farm there ${d===1?'is':'are'} ${pl(d,'duck')} and ${pl(c,'cow')}.`],a:2*d+4*c,why:`Ducks have 2 legs: ${2*d}. Cows have 4 legs: ${4*c}. ${2*d} + ${4*c} = ${2*d+4*c}.`}}],
 ['line',8,()=>{const[a]=who(1),f=R(2,7),b=R(2,7);return{ask:'How many children are in the line altogether?',tell:[`${a} is standing in a line.`,`${f} children are in front of ${a} and ${b} are behind.`],a:f+b+1,why:`${f} + ${b} = ${f+b}. Then add 1 for ${a}, so ${f+b+1}.`}}],
 ['odd',8,()=>{const m=K([[2,'even','odd'],[5,'in the 5 times table','not'],[10,'in the 10 times table','not']]),g=Z([2,3,4,5,6,7,8,9]).slice(0,3).map(x=>x*m[0]),o=m[0]*R(2,8)+(m[0]===2?1:R(1,m[0]-1));return{ask:'Which number is the odd one out?',tell:[m[0]===2?'Three of these numbers are even.':`You say three of these numbers when you count in ${m[0]}s from zero.`],a:o,w:g,why:`${g.slice().sort((a,b)=>a-b).join(', ').replace(/, (\d+)$/,' and $1')} are all ${m[1]}. ${o} is ${m[2]}.`}}],
 ['side',7,()=>{const[a,b]=Z(SHAPE),x=R(1,3);return{ask:'How many sides are there altogether?',tell:[`${NM[R(0,13)]} draws ${x===1?(a[0]==='octagon'?'an ':'a ')+a[0]:x+' '+a[0]+'s'} and ${b[0]==='octagon'?'an':'a'} ${b[0]}.`],a:x*a[1]+b[1],why:`A ${a[0]} has ${a[1]} sides and a ${b[0]} has ${b[1]}. ${x>1?`${x} × ${a[1]} = ${x*a[1]}, then `:''}${x*a[1]} + ${b[1]} = ${x*a[1]+b[1]}.`.replace(/A octagon/g,'An octagon').replace(/ a octagon/g,' an octagon')}}]]);

/* ================= Year 3 ================= */
puzzles('s3p1','Patterns that grow',3,{t:'Look at the jump between each pair of numbers. Is it always the same? Or does the jump follow a rule too?',ex:[['4, 8, 12, 16','add 4'],['3, 6, 12, 24','double']]},[
 ['next',9,seq([4,8,50,100,6],900)],['gap',9,seq([4,8,3,50,100],900,1)],
 ['dbl',5,i=>{const a=[1,3,5,2,6][i],v=[a,a*2,a*4,a*8,a*16];return{ask:'Which number comes next?',lines:[v.slice(0,4).join(', ')+', ___'],a:v[4],why:`Each number is double the one before. Double ${v[3]} is ${v[4]}.`}}],
 ['grow',7,()=>{const a=R(1,9),d=R(1,3),v=[a];for(let k=0;k<4;k++)v.push(v[k]+d*(k+1));return{ask:'Which number comes next?',lines:[v.slice(0,4).join(', ')+', ___'],a:v[4],why:`The jumps are ${d}, ${2*d} and ${3*d}. The next jump is ${4*d}: ${v[3]} + ${4*d} = ${v[4]}.`}}]]);
puzzles('s3p2','Three-digit detective',3,{t:'Use the clue that rules out the most numbers first.',ex:[['My tens digit is 4.','look at the middle digit'],['My digits add up to 9.','2 + 3 + 4 = 9']]},[
 ['two',12,detect(100,999,['more','less','parity','ones','tens','sum'],2)],['three',12,detect(100,600,['more','less','parity','tens','sum','count','ones'],3)],['tab',6,detect(12,48,['mult','parity','more','less'],2,0,'mult')]]);
puzzles('s3p3','Times and share stories',3,{t:'Look for groups that are the same size. Then ask: do I need one sum or two?',ex:[['3 times as many as 6','3 × 6 = 18'],['24 shared by 4','24 ÷ 4 = 6']]},[
 ['times',7,()=>{const[a,b]=who(2),t=K(THING),x=R(4,12),m=K([3,4,8]);return{ask:'How many do they have altogether?',tell:[`${a} has ${x} ${t}.`,`${b} has ${m} times as many.`],a:x*m+x,why:`${b} has ${x} × ${m} = ${x*m}. Together that is ${x*m} + ${x} = ${x*m+x}.`}}],
 ['pack',7,()=>{const m=K([4,8,3,6]),n=R(4,9),u=R(5,m*n-5);return{ask:'How many eggs are left?',tell:[`A baker buys ${n} boxes with ${m} eggs in each box.`,`The baker uses ${u} eggs.`],a:n*m-u,why:`${n} × ${m} = ${n*m}. Then ${n*m} − ${u} = ${n*m-u}.`}}],
 ['join',7,()=>{const[a,b]=who(2),t=K(THING),m=K([4,3,8]),e=R(3,9),x=R(6,20),y=e*m-x;if(y<4)return null;return{ask:`How many ${t} does each friend get?`,tell:[`${a} has ${x} ${t} and ${b} has ${y}.`,`They put them together and share them between ${m} friends.`],a:e,why:`${x} + ${y} = ${e*m}. Then ${e*m} ÷ ${m} = ${e}.`}}],
 ['ways',6,()=>{const x=R(2,5),y=R(2,5),w=K([['hats','scarves','a hat and a scarf'],['sandwiches','drinks','a sandwich and a drink'],['shirts','shorts','a shirt and a pair of shorts']]);return{ask:'How many different pairs can you make?',tell:[`You can choose from ${x} ${w[0]} and ${y} ${w[1]}.`,`You pick ${w[2]}.`],a:x*y,why:`Each of the ${x} can go with all ${y}: ${x} × ${y} = ${x*y}.`}}]]);
puzzles('s3p4','Secret pictures again',3,{t:'Find the picture you can work out first. Then use it in the next line.',ex:[['🍎 + 🍎 + 🍎 = 24','🍎 is 8'],['🍎 × 🍌 = 40','8 × 5, so 🍌 is 5']]},[
 ['mul',12,()=>{const[a,b]=Z(EM),x=K([2,3,4,5,8]),y=R(2,10);if(x===y)return null;return{ask:`What is ${b} worth?`,lines:[`${a} + ${a} + ${a} = ${3*x}`,`${a} × ${b} = ${x*y}`],a:y,why:`${a} is ${x}, because ${x} + ${x} + ${x} = ${3*x}. Then ${x} × ${y} = ${x*y}, so ${b} is ${y}.`}}],
 ['three',14,()=>{const[a,b,c]=Z(EM),x=R(5,20),y=R(2,15),z=R(2,12);if(new Set([x,y,z]).size<3)return null;return{ask:`What is ${c} worth?`,lines:[`${a} + ${a} = ${2*x}`,`${a} + ${b} = ${x+y}`,`${b} + ${c} = ${y+z}`],a:z,why:`${a} is ${x}, so ${b} is ${x+y} − ${x} = ${y}. Then ${c} is ${y+z} − ${y} = ${z}.`}}]]);
puzzles('s3p5','Time and measure',3,{t:'Check the units first. There are 60 minutes in an hour, 100 cm in a metre and 1,000 g in a kilogram.',ex:[['2 m 30 cm','230 cm'],['9:40 to 10:15','20 + 15 = 35 minutes']]},[
 ['dur',8,()=>{const h1=R(1,10),a=R(6,11)*5,b=R(1,6)*5;return{ask:'How many minutes does it last?',tell:[`A lesson starts at ${h1}:${a} and ends at ${h1+1}:${String(b).padStart(2,'0')}.`],a:60-a+b,why:`From ${h1}:${a} to ${h1+1}:00 is ${60-a} minutes. Then ${b} more makes ${60-a+b}.`}}],
 ['cut',7,()=>{const m=R(1,3),c=R(3,9)*10,u=R(2,9)*5;return{ask:'How many centimetres are left?',tell:[`A ribbon is ${pl(m,'metre')} and ${c} centimetres long.`,`${NM[R(0,13)]} cuts off ${u} centimetres.`],a:m*100+c-u,why:`${m} m ${c} cm is ${m*100+c} cm. ${m*100+c} − ${u} = ${m*100+c-u}.`}}],
 ['frac',7,()=>{const d=K([3,4,5,8]),n=R(2,d-1),e=R(2,9),W={3:'thirds',4:'quarters',5:'fifths',8:'eighths'},N=['','one','two','three','four','five','six','seven'];return{ask:'How many pages is that?',tell:[`A book has ${d*e} pages.`,`${NM[R(0,13)]} has read ${N[n]} ${W[d]} of it.`],a:n*e,why:`One part is ${d*e} ÷ ${d} = ${e}. Then ${n} × ${e} = ${n*e}.`}}],
 ['per',7,()=>{const a=R(4,15),b=R(2,a-1);return{ask:'How many metres is it all the way round?',tell:[`A garden is a rectangle.`,`It is ${a} metres long and ${b} metres wide.`],a:2*(a+b),w:[a+b,a*b,2*a+b].concat(near(2*(a+b))),why:`There are two long sides and two short sides: ${a} + ${b} + ${a} + ${b} = ${2*(a+b)}.`}}]]);

/* ================= Year 4 ================= */
puzzles('s4p1','Think of a number',4,{t:'To find a mystery number, start at the end and undo each step. Adding undoes taking away. Dividing undoes times.',ex:[['× 3, then + 4 makes 19','19 − 4 = 15, then 15 ÷ 3 = 5']]},[
 ['ma',10,()=>{const x=R(3,12),m=R(3,9),c=R(2,20);return{ask:'What was my number?',tell:['I think of a number.',`I multiply it by ${m} and then add ${c}.`,`I get ${x*m+c}.`],a:x,why:`Undo it: ${x*m+c} − ${c} = ${x*m}. Then ${x*m} ÷ ${m} = ${x}.`}}],
 ['am',10,()=>{const x=R(2,20),c=R(2,10),m=R(3,9);if(x+c>12)return null;return{ask:'What was my number?',tell:['I think of a number.',`I add ${c} and then multiply by ${m}.`,`I get ${(x+c)*m}.`],a:x,why:`Undo it: ${(x+c)*m} ÷ ${m} = ${x+c}. Then ${x+c} − ${c} = ${x}.`}}],
 ['half',8,()=>{const x=R(4,30)*2,c=R(3,15);return{ask:'What was my number?',tell:['I think of a number.',`I halve it and then add ${c}.`,`I get ${x/2+c}.`],a:x,why:`Undo it: ${x/2+c} − ${c} = ${x/2}. Then double ${x/2} is ${x}.`}}]]);
puzzles('s4p2','Shopping and saving',4,{t:'Write down what you know, then what you need. Money problems often take three small steps.',ex:[['£5.00 − £3.20','£1.80'],['3 at 45p','£1.35']]},[
 ['chg',9,()=>{const[a]=who(1),n=R(2,6),c=R(5,19)*5,t=n*c,w=K(['pens','rulers','badges','cakes']);if(t>=1000)return null;const P=t<=500?500:1000;return{ask:'How much change is there?',tell:[`${a} buys ${n} ${w} that cost ${c}p each.`,`${a} pays with a £${P/100} note.`],a:'£'+((P-t)/100).toFixed(2),w:[P-t+10,P-t-10,P-t+100,t].filter(v=>v>0&&v!==P-t).map(v=>'£'+(v/100).toFixed(2)),why:`${n} × ${c}p = £${(t/100).toFixed(2)}. Then £${P/100}.00 − £${(t/100).toFixed(2)} = £${((P-t)/100).toFixed(2)}.`}}],
 ['save',9,()=>{const[a]=who(1),h0=R(4,20),w=R(3,9),n=R(4,9);return{ask:`How many weeks will it take?`,tell:[`${a} wants a bike helmet that costs £${h0+w*n}.`,`${a} has £${h0} and saves £${w} every week.`],a:n,why:`${a} still needs £${h0+w*n} − £${h0} = £${w*n}. Then ${w*n} ÷ ${w} = ${n}.`}}],
 ['tick',9,()=>{const A=R(6,12),C=R(3,A-1),x=R(2,3),y=R(2,5);return{ask:'How many pounds is that altogether?',tell:[`An adult ticket costs £${A} and a child ticket costs £${C}.`,`${x} adults and ${y} children go to the zoo.`],a:x*A+y*C,why:`Adults: ${x} × ${A} = ${x*A}. Children: ${y} × ${C} = ${y*C}. ${x*A} + ${y*C} = ${x*A+y*C}.`}}]]);
puzzles('s4p3','Logic lines',4,{t:'Start with the clue that tells you something for certain. Then fit the others around it.',ex:[['Leo is between Ava and Sam.','Ava, Leo, Sam'],['Ava is first.','now you know the order']]},[
 ['four',9,rank(4)],['five',9,rank(5)],
 ['race',10,()=>{const p=who(4),q=R(0,3),W=['first','second','third','last'],cl=Z([`${p[0]} finished before everyone else.`,`${p[3]} finished after ${p[2]}.`,`${p[1]} finished straight after ${p[0]}.`]);return{ask:`Who came ${W[q]}?`,tell:['Four children ran a race.',...cl],a:p[q],w:p.filter((_,i)=>i!==q),why:`The order was ${p.join(', ')}.`}}]]);
puzzles('s4p4','Shapes and parts',4,{t:'Perimeter is the distance all the way round. Area is the space inside. For a rectangle, area is length times width.',ex:[['5 cm by 3 cm','perimeter 16 cm, area 15 square cm']]},[
 ['side',8,()=>{const a=R(5,15),b=R(2,a-1);return{ask:'How many centimetres wide is it?',tell:[`A rectangle has a perimeter of ${2*(a+b)} centimetres.`,`It is ${a} centimetres long.`],a:b,why:`Half of ${2*(a+b)} is ${a+b}. That is one length and one width, so ${a+b} − ${a} = ${b}.`}}],
 ['area',8,()=>{const b=R(3,9),a=R(b+1,12);return{ask:'How many metres long is it?',tell:[`A rectangular lawn has an area of ${a*b} square metres.`,`It is ${b} metres wide.`],a,why:`Length × width = area, so ${a*b} ÷ ${b} = ${a}.`}}],
 ['whole',9,()=>{const q=K([[2,'Half'],[4,'A quarter'],[3,'A third'],[5,'A fifth'],[10,'A tenth']]),e=R(4,12);return{ask:'How many sweets are in the jar?',tell:[`${q[1]} of the sweets in a jar are red.`,`There are ${e} red sweets.`],a:q[0]*e,why:`${e} is one part out of ${q[0]}. So the whole jar is ${q[0]} × ${e} = ${q[0]*e}.`}}],
 ['tri',5,()=>{const s=R(3,12)*2,p=s*3;return{ask:'How many centimetres long is each side of the square?',tell:[`A triangle has three sides that are each ${s*2} centimetres long.`,'A square has the same perimeter as the triangle.'],a:p/2,why:`The triangle is 3 × ${s*2} = ${s*6} cm round. ${s*6} ÷ 4 = ${p/2}.`}}]]);
puzzles('s4p5','Patterns and time',4,{t:'Patterns can go below zero, and timetables use the 24-hour clock. After 12:59, take away 12 to get the time in the afternoon.',ex:[['9, 5, 1, −3','take away 4'],['15:30','half past 3 in the afternoon']]},[
 ['neg',8,()=>{const d=R(2,9),a=R(1,d*2),v=[0,1,2,3,4].map(i=>a-d*i+d),s=x=>x<0?'−'+-x:String(x);if(v[4]>=0)return null;return{ask:'Which number comes next?',lines:[v.slice(0,4).map(s).join(', ')+', ___'],a:s(v[4]),w:[s(v[4]+1),s(-v[4]),s(v[4]-1),s(v[4]+d*2)],why:`Take away ${d} each time. ${s(v[3])} − ${d} = ${s(v[4])}.`}}],
 ['two',8,()=>{const a=R(1,9),p=R(2,6),q=R(1,p-1),v=[a,a+p,a+p-q,a+2*p-q,a+2*p-2*q,a+3*p-2*q];return{ask:'Which number comes next?',lines:[v.slice(0,5).join(', ')+', ___'],a:v[5],why:`The rule is add ${p}, then take away ${q}. Next is ${v[4]} + ${p} = ${v[5]}.`}}],
 ['bus',9,()=>{const h1=R(13,19),m=R(5,11)*5,t=R(2,9)*5+20,e=h1*60+m+t,f=x=>`${Math.floor(x/60)}:${String(x%60).padStart(2,'0')}`;return{ask:'What time does it arrive?',tell:[`A train leaves at ${f(h1*60+m)}.`,`The journey takes ${t} minutes.`],a:f(e),w:[f(e+10),f(e-10),f(e+60),f(e-5)],why:m+t<60?`Add the minutes: ${m} + ${t} = ${m+t}, so it is ${f(e)}.`:`From ${f(h1*60+m)} to ${h1+1}:00 is ${60-m} minutes. ${m+t===60?'That is the whole journey':`That leaves ${t-60+m} more`}: ${f(e)}.`}}]]);

/* ================= Year 5 ================= */
puzzles('s5p1','Prime suspects',5,{t:'A prime number has exactly two factors: 1 and itself. A square number is a number times itself.',ex:[['2, 3, 5, 7, 11, 13','prime numbers'],['1, 4, 9, 16, 25','square numbers']]},[
 ['pr',9,detect(11,97,['prime','more','less','sum','tens'],3,isP,'prime')],['sq',6,detect(4,144,['square','parity','more','less','sum'],2,n=>Number.isInteger(Math.sqrt(n)),'square')],['fac',9,detect(3,36,['factor','mult','parity','more','less'],3,n=>[24,36,48,60,72,100].some(f=>f%n===0),'factor')],
 ['lcm',6,()=>{const[a,b]=K([[4,6],[6,8],[8,12],[6,9],[10,4],[9,12],[10,15],[5,8]]);let m=a;while(m%b)m+=a;return{ask:'After how many seconds do they next flash together?',tell:[`A red light flashes every ${a} seconds.`,`A blue light flashes every ${b} seconds.`,'They have just flashed together.'],a:m,why:`${m} is the first number in both the ${a} and the ${b} times tables.`}}]]);
puzzles('s5p2','Fractions and percentages',5,{t:'Fractions, decimals and percentages are three ways to say the same thing. Find 10% first, because it is just dividing by 10.',ex:[['1/2 = 0.5 = 50%','1/4 = 0.25 = 25%'],['10% of 80','8, so 30% is 24']]},[
 ['pc',9,()=>{const p=K([10,20,30,25,50,5]),c=K([20,40,60,80,100,120,200]),d=c*p/100;return{ask:'How many pounds does it cost in the sale?',tell:[`A coat costs £${c}.`,`In a sale it is ${p}% off.`],a:c-d,w:[d,c-p,c-d+5,c-d-1].filter(v=>v>0&&v!==c-d),why:`${p}% of £${c} is £${d}. Then £${c} − £${d} = £${c-d}.`}}],
 ['ord',7,()=>{const P=Z([['1/2',50],['1/4',25],['3/4',75],['1/5',20],['2/5',40],['3/5',60],['7/10',70],['3/10',30],['9/10',90],['4/5',80],['0.45',45],['0.65',65],['0.35',35],['0.08',8],['0.55',55],['15%',15],['85%',85],['62%',62],['5%',5],['0.6',60]]).slice(0,4);if(new Set(P.map(x=>x[1])).size<4)return null;const b=rf()<.6,s=P.slice().sort((x,z)=>b?z[1]-x[1]:x[1]-z[1]);return{ask:`Which is the ${b?'largest':'smallest'}?`,a:s[0][0],w:s.slice(1).map(x=>x[0]),why:`As percentages: ${P.slice().sort((x,z)=>x[1]-z[1]).map(x=>x[0]===x[1]+'%'?x[0]:`${x[0]} is ${x[1]}%`).join(', ')}.`}}],
 ['rest',8,()=>{const N=K([24,36,48,60,72]),a=K([[2,'Half'],[3,'A third'],[4,'A quarter']]),b=K([[4,'a quarter'],[6,'a sixth'],[12,'a twelfth']]);if(a[0]===b[0]||N/a[0]+N/b[0]>=N)return null;const r1=N-N/a[0]-N/b[0];return{ask:'How many are yellow?',tell:[`There are ${N} tulips in a garden.`,`${a[1]} are red, ${b[1]} are white and the rest are yellow.`],a:r1,why:`Red: ${N/a[0]}. White: ${N/b[0]}. ${N} − ${N/a[0]} − ${N/b[0]} = ${r1}.`}}]]);
puzzles('s5p3','Many-step problems',5,{t:'Underline what the question wants before you start. At the end, check that you answered that question.',ex:[['50 people, 12 in each minibus','4 are full and 2 people are left, so 5 minibuses']]},[
 ['bus',8,()=>{const c=K([8,12,15,16]),n=R(3,8),r1=R(1,c-1);return{ask:'How many minibuses are needed?',tell:[`${c*n+r1} people are going on a trip.`,`Each minibus holds ${c} people.`],a:n+1,w:[n,n+2,r1,n+3],why:`${n} minibuses hold ${c*n}. ${pl(r1,'person is','people are')} left, so one more is needed: ${n+1}.`}}],
 ['rate',8,()=>{const n=K([4,5,6,8]),u=R(12,45),m=K([3,7,9,10]);return{ask:`How many pence do ${m} cost?`,tell:[`${n} bread rolls cost ${n*u}p.`,'All the rolls cost the same.'],a:m*u,why:`One roll is ${n*u} ÷ ${n} = ${u}p. Then ${m} × ${u} = ${m*u}.`}}],
 ['age',8,()=>{const[a,b]=who(2),x=R(6,14),d=R(2,6),s=2*x+d;return{ask:`How old is ${a}?`,tell:[`${a} is ${d} years older than ${b}.`,`Their ages add up to ${s}.`],a:x+d,w:[x,s-d,x+d+1,Math.round(s/2)].filter(v=>v!==x+d),why:`Take off the extra ${d}: ${s} − ${d} = ${2*x}. Half is ${x}, so ${b} is ${x} and ${a} is ${x+d}.`}}],
 ['tank',6,()=>{const c=R(3,9)*100,g=R(2,4),L=R(2,6);const full=c*g+L*100;return{ask:'How many millilitres are left in the jug?',tell:[`A jug holds ${cm(full)} millilitres of juice.`,`${g} glasses are filled with ${c} millilitres each.`],a:full-c*g,why:`${g} × ${c} = ${cm(c*g)}. Then ${cm(full)} − ${cm(c*g)} = ${full-c*g}.`}}]]);
puzzles('s5p4','Angles and space',5,{t:'Angles on a straight line add up to 180 degrees. Angles around a point add up to 360 degrees. Volume counts the cubes inside.',ex:[['130° and ?','on a line: 180 − 130 = 50'],['3 × 2 × 4','24 cubes']]},[
 ['line',7,()=>{const a=R(4,29)*5;return{ask:'How many degrees is the other angle?',tell:['Two angles sit side by side on a straight line.',`One of them is ${a} degrees.`],a:180-a,why:`180 − ${a} = ${180-a}.`}}],
 ['pt',7,()=>{const a=R(7,24)*5,b=R(7,24)*5;return{ask:'How many degrees is the third angle?',tell:['Three angles meet around a point.',`Two of them are ${a} and ${b} degrees.`],a:360-a-b,why:`${a} + ${b} = ${a+b}. Then 360 − ${a+b} = ${360-a-b}.`}}],
 ['ell',8,()=>{const a=R(6,12),b=R(5,9),x=R(2,a-2),y=R(2,b-2);return{ask:'How many square metres are left?',tell:[`A rectangular room is ${a} metres by ${b} metres.`,`A rug that is ${x} metres by ${y} metres covers part of the floor.`],a:a*b-x*y,why:`The room is ${a} × ${b} = ${a*b}. The rug is ${x} × ${y} = ${x*y}. ${a*b} − ${x*y} = ${a*b-x*y}.`}}],
 ['vol',7,()=>{const a=R(2,6),b=R(2,5),c=R(2,5);return{ask:'How many cubes tall is it?',tell:[`A box is packed full with ${a*b*c} small cubes.`,`It is ${a} cubes long and ${b} cubes wide.`],a:c,why:`One layer has ${a} × ${b} = ${a*b} cubes. ${a*b*c} ÷ ${a*b} = ${c} layers.`}}]]);
puzzles('s5p5','Hidden prices',5,{t:'When two facts are nearly the same, look at what changed. The difference gives you the hidden number.',ex:[['2 pens + 1 pad = 90p','2 pens + 2 pads = £1.40, so a pad is 50p']]},[
 ['dif',10,()=>{const x=R(2,9)*5,y=R(4,16)*5,n=R(2,4);if(x===y)return null;const[a,b]=K([['pen','notebook'],['apple','melon'],['bun','drink']]);return{ask:`How many pence does one ${a} cost?`,tell:[`${n} ${a}s and 1 ${b} cost ${n*x+y}p.`,`${n} ${a}s and 2 ${b}s cost ${n*x+2*y}p.`],a:x,w:[y,x+5,n*x,x-5].filter(v=>v>0&&v!==x),why:`One more ${b} adds ${y}p, so a ${b} is ${y}p. ${n*x+y} − ${y} = ${n*x}, and ${n*x} ÷ ${n} = ${x}p.`.replace(/\b[Aa] apple/g,'an apple')}}],
 ['bal',10,()=>{const[a,b]=Z(EM),x=R(3,12),k=R(2,4);return{ask:`What is ${b} worth?`,lines:[`${b} = ${Array(k).fill(a).join(' + ')}`,`${a} + ${b} = ${x*(k+1)}`],a:x*k,why:`${b} is the same as ${k} of ${a}, so ${k+1} of ${a} make ${x*(k+1)}. ${a} is ${x}, and ${b} is ${k} × ${x} = ${x*k}.`}}],
 ['mach',10,()=>{const m=R(2,6),c=R(1,9),v=[2,5,8].map(x=>x*m+c),q=R(9,15);return{ask:`What comes out when ${q} goes in?`,lines:[`2 → ${v[0]}`,`5 → ${v[1]}`,`8 → ${v[2]}`,`${q} → ___`],a:q*m+c,why:`When the input goes up by 3, the output goes up by ${3*m}, so it is times ${m}, then add ${c}. ${q} × ${m} + ${c} = ${q*m+c}.`}}]]);
/* ================= words ================= */
const L=s=>s.trim().split('\n').map(x=>x.trim().split('|'));
/* word|meaning|sentence with the [word] in it */
function vocab(id,n,y,les,raw){const W=L(raw).map(([w,m,s])=>({w,m,s,f:s.match(/\[(.+?)\]/)[1]})),items=[];
 W.forEach((x,i)=>{const oth=()=>mix(W.filter(z=>z!==x));
  items.push(it(x.w,'mean','m',()=>MC(`What does “${x.w}” mean?`,x.m,oth().map(z=>z.m),{sent:x.s.replace(/\[|\]/g,'*'),n:4,long:1,why:`*${cap(x.w)}* means ${x.m}.`})));
  items.push(it(x.w,'which','w',()=>MC('Which word means this?',x.w,oth().map(z=>z.w),{quote:cap(x.m)+'.',why:`*${cap(x.w)}* means ${x.m}.`})));
  items.push(it(x.w,'fill','f',()=>MC('Which word fits the gap?',x.f,oth().map(z=>z.f),{gap:x.s.replace(/\[.+?\]/,'___'),n:4,quote2:`Clue: it means ${x.m}.`,why:`*${cap(x.w)}* means ${x.m}.`})))});
 for(let i=0;i+4<=W.length;i+=4)items.push(it('m'+i,'match','x',()=>MATCH('Match each word to its meaning.',W.slice(i,i+4).map(x=>[x.w,x.m]),{why:W.slice(i,i+4).map(x=>`*${cap(x.w)}* means ${x.m}.`).join(' ')})));
 level(id,n,y,les,items);tag(id)}
/* s|word|closest in meaning|wrong|wrong|wrong     o|word|opposite|wrong|wrong|wrong (put the tempting one in) */
function pairs(id,n,y,les,raw){const items=L(raw).map(([k,w,a,...x])=>it(k+w,k==='s'?'same':'opp',k,()=>MC(k==='s'?`Which word means nearly the same as “${w}”?`:`Which word means the opposite of “${w}”?`,a,x,{word:w,sm:1,why:k==='s'?`*${cap(w)}* and *${a}* mean nearly the same.`:`*${cap(w)}* and *${a}* are opposites.`})));level(id,n,y,les,items);tag(id)}
/* odd one out: odd|a|b|c|what the others are */
function oddOne(id,n,y,les,raw){const items=L(raw).map(([o,a,b,c,w])=>it(o+a,'odd',o,()=>MC('Which word is the odd one out?',o,[a,b,c],{why:`*${cap(a)}*, *${b}* and *${c}* are all ${w}. *${cap(o)}* is not.`})));level(id,n,y,les,items);tag(id)}
/* best word for the gap: sentence with ___|right|wrong|wrong|wrong|why */
function gaps(id,n,y,les,raw){const items=L(raw).map(([s,a,b,c,d,w],i)=>it('g'+i,'gap','g'+i%4,()=>MC('Which word fits best?',a,[b,c,d],{gap:s,why:w})));level(id,n,y,les,items);tag(id)}

vocab('s2w1','Word treasure',2,{t:'Good readers collect words. Look at the sentence around a new word: it often gives you a clue.',ex:[['The *timid* mouse hid.','it hid, so it must be shy'],['a *damp* towel','a little bit wet']]},`
timid|shy and easily scared|The [timid] mouse hid behind the clock.
damp|a little bit wet|My coat is still [damp] from the rain.
sturdy|strong and hard to break|We need a [sturdy] box for the books.
grumble|to complain in a cross way|Please do not [grumble] about bedtime.
swift|very fast|The [swift] rabbit got away from the fox.
creak|to make a long squeaky sound|The old stairs [creak] when you step on them.
steep|going up or down sharply|The hill was so [steep] that we had to rest.
hollow|empty inside|An owl lives in the [hollow] tree.
nibble|to eat with tiny bites|Mice love to [nibble] cheese.
startled|suddenly surprised|The loud bang [startled] the baby.
cosy|warm and comfortable|The kitten slept in its [cosy] basket.
dazzling|so bright it is hard to look at|The sun on the snow was [dazzling].
drowsy|sleepy|The warm fire made Grandpa [drowsy].
stroll|to walk slowly for fun|On Sundays we [stroll] by the river.
generous|happy to give and share|It was [generous] of Lily to share her sweets.
mend|to fix something broken|Dad can [mend] the hole in my sock.
peculiar|strange or odd|There was a [peculiar] smell in the cellar.
feast|a very big, special meal|The king held a [feast] with ten kinds of pie.`);
pairs('s2w2','Word twins',2,{t:'Word twins mean nearly the same thing. Try swapping one for the other in a sentence.',ex:[['big and large','a *big* dog, a *large* dog'],['shut and close','*shut* the door, *close* the door']]},`
s|begin|start|stop|run|wait
s|quick|fast|slow|loud|thick
s|shout|yell|whisper|sing|listen
s|unhappy|sad|glad|angry|sleepy
s|tiny|small|huge|round|heavy
s|jump|leap|crawl|fall|sit
s|present|gift|party|card|box
s|correct|right|wrong|easy|long
s|clever|smart|silly|kind|tall
s|frightened|scared|brave|tired|hungry
s|finish|end|begin|try|open
s|rich|wealthy|poor|greedy|happy
s|noisy|loud|quiet|busy|messy
s|angry|cross|calm|sorry|bored
s|pull|tug|push|hold|drop
s|look|peek|hide|point|hear
s|chilly|cold|hot|windy|wet
s|speak|talk|hear|think|write
s|laugh|giggle|cry|sneeze|frown
s|throw|toss|catch|kick|carry`);
vocab('s2w3','More word treasure',2,{t:'Here are more words to collect. When you learn one, try to use it before bedtime.',ex:[['*soar* like an eagle','fly high'],['a *vast* desert','very, very big']]},`
soar|to fly high in the air|Eagles [soar] above the mountains.
vast|very, very big|The ship sailed across the [vast] ocean.
crumble|to break into tiny pieces|Dry cake will [crumble] in your hand.
gleam|to shine softly|She rubbed the lamp to make it [gleam].
stubborn|not willing to change your mind|The [stubborn] donkey would not move.
shelter|a place that keeps you safe or dry|We ran to the [shelter] when the storm came.
precious|worth a lot, or loved a lot|Grandma keeps her [precious] ring in a box.
scatter|to throw or spread all around|We [scatter] seeds for the birds.
scarce|hard to find because there is little of it|Water is [scarce] in the desert.
wander|to walk about with no plan|The goats [wander] all over the hill.
ripe|ready to be picked and eaten|The [ripe] plums fell off the tree.
plead|to ask for something as if you really need it|The children [plead] for one more story.
flutter|to move with quick, light flaps|Butterflies [flutter] around the garden.
spotless|perfectly clean|After an hour of mopping, the floor was [spotless].
bold|not afraid to do things|The [bold] robin hopped onto my hand.
murmur|to speak in a low, soft voice|I heard them [murmur] in the next room.
tangled|twisted up in knots|The kite string was all [tangled].
exhausted|very, very tired|After the race, the runners were [exhausted].`);
pairs('s2w4','Opposites attract',2,{t:'An opposite turns the meaning right round. Watch out: one of the wrong words may mean the same thing!',ex:[['full ↔ empty','a full cup, an empty cup'],['early ↔ late','not *early* and *soon*']]},`
o|empty|full|hollow|open|small
o|early|late|soon|quick|first
o|wide|narrow|broad|long|deep
o|rough|smooth|bumpy|hard|dirty
o|ancient|new|old|tall|broken
o|arrive|leave|come|wait|travel
o|remember|forget|think|know|learn
o|lose|find|miss|drop|look
o|deep|shallow|low|wide|wet
o|polite|rude|kind|quiet|shy
o|strong|weak|heavy|brave|big
o|above|below|over|beside|far
o|always|never|often|now|again
o|tight|loose|thin|firm|short
o|bold|shy|brave|loud|bright
o|cheap|expensive|small|poor|free
o|sharp|blunt|pointed|flat|shiny
o|build|destroy|make|paint|lift
o|asleep|awake|tired|dreaming|quiet
o|save|waste|keep|help|count`);
oddOne('s2w5','Odd word out',2,{t:'Three words belong together. Say what they have in common, and the odd one will stand out.',ex:[['rose, daisy, *carrot*, tulip','three are flowers']]},`
carrot|rose|daisy|tulip|flowers
hammer|lion|tiger|leopard|big cats
river|lorry|van|bus|things that drive on roads
whisper|run|skip|gallop|ways to move
spoon|cup|mug|glass|things you drink from
glad|cross|angry|furious|words for feeling angry
pencil|violin|drum|flute|musical instruments
thunder|puddle|lake|pond|water you can find on the ground
sock|cap|helmet|crown|things for your head
butterfly|robin|owl|duck|birds
cake|kitchen|bedroom|bathroom|rooms in a house
tiny|huge|enormous|gigantic|words for very big
Friday|March|June|October|months
nurse|castle|cottage|palace|buildings to live in
shout|see|spot|notice|words for using your eyes
sand|oak|pine|willow|trees
bread|milk|juice|water|drinks
calf|cow|sheep|pig|grown-up animals
winter|sunny|rainy|foggy|kinds of weather
slowly|jump|climb|swim|things you do
elbow|coat|scarf|glove|clothes
cold|boiling|hot|warm|words for heat`);
gaps('s2w6','Fill the gap',2,{t:'Read the whole sentence before you choose. Every word in it is a clue.',ex:[['It was dark, *so* we lit a lamp.','the dark is the reason']]},`
It was raining, ___ we stayed indoors.|so|but|or|if|The rain is the reason, so we need *so*.
I wanted to play, ___ my friend was ill.|but|so|because|if|*But* shows the second part goes against the first.
Take an umbrella ___ it looks cloudy.|because|but|or|so|The clouds are the reason, so we need *because*.
Would you like peas ___ beans?|or|but|so|because|You are choosing one, so we need *or*.
The path was icy, so we walked very ___.|carefully|loudly|happily|quickly|You could slip on ice, so you walk with care.
The puppy was so hungry that it ___ its dinner.|gobbled|nibbled|ignored|carried|*Gobbled* means ate fast, as a very hungry puppy would.
“I won!” she shouted ___.|proudly|sadly|quietly|sleepily|Winning feels good, and she shouted, so *proudly* fits.
The bag was so ___ that nobody could lift it.|heavy|light|empty|pretty|Nobody could lift it, so it was heavy.
He tiptoed past the door so that he would not ___ the baby.|wake|feed|see|hear|You tiptoe to stay quiet, so the baby stays asleep.
The old bridge looked ___, so we did not cross it.|unsafe|unkind|unfair|untidy|*Unsafe* means not safe.
We could not see the hills because the fog was too ___.|thick|thin|warm|quiet|Thick fog is hard to see through.
The sunflower was ___ than my little brother.|taller|tall|tallest|tallness|Two things are compared, so add *er*.
Of all the runners, Kofi was the ___.|fastest|faster|fast|quickly|More than two are compared, so add *est*.
The kind doctor was gentle and ___.|careful|careless|carefully|cares|*Careful* means full of care, which goes with gentle.
The lamp was broken, so the room stayed ___.|dark|bright|clean|small|With no lamp there is no light.
Yesterday we ___ a sandcastle on the beach.|built|build|building|builds|*Yesterday* tells you it already happened.
“Hurry up, or we will ___ the train!”|miss|catch|ride|find|If you are slow, the train goes without you.
Tom had never seen snow before, so he was ___.|amazed|bored|early|hungry|Something new and special makes you amazed.
The knight was ___ and did not run from the dragon.|fearless|fearful|careless|helpless|*Fearless* means without fear.
Before you cross the road, ___ both ways.|look|looked|looking|looks|It is a command, so we say *look*.`);
oddOne('s2w7','Odd word out: harder',2,{t:'Some words seem to belong but do not. Think about exactly what each word means.',ex:[['sprint, dash, *stroll*, race','three are fast']]},`
stroll|sprint|dash|race|fast ways to go
grin|sob|weep|cry|to do with tears
peel|slice|chop|snip|ways to cut into pieces
hotel|nest|burrow|den|homes that animals make
minute|clock|watch|timer|things that show time
captain|ship|canoe|ferry|boats
cloud|breeze|gale|gust|kinds of wind
feather|wool|fur|hair|things that grow on mammals
gentle|cruel|mean|unkind|words for not being kind
paw|horn|antler|tusk|hard, pointed parts of animals
question|yell|scream|bellow|very loud sounds people make
soil|emerald|ruby|diamond|precious stones
author|poem|story|diary|things you can write
drizzle|flood|downpour|storm|very heavy or wild weather
frozen|soaked|damp|drenched|words for wet
aunt|brother|uncle|grandad|men and boys in a family
seldom|often|usually|always|words for a lot of the time
chapter|novel|atlas|dictionary|kinds of book
melt|freeze|harden|set|ways to turn solid
orchard|forest|wood|jungle|places where trees grow wild`);

/* ---- Year 3 ---- */
vocab('s3w1','Word treasure',3,{t:'A new word in a story is a puzzle. Read the words around it, make a guess, then check.',ex:[['a *reluctant* swimmer','not keen to jump in']]},`
reluctant|not keen to do something|He was [reluctant] to jump into the cold pool.
glimpse|a very quick look|We caught a [glimpse] of a deer before it ran.
barren|with nothing growing|Nothing lived on the [barren] island.
cautious|careful to avoid danger|Be [cautious] when you cross the ice.
abandon|to leave behind for good|They had to [abandon] the sinking boat.
eager|keen and excited|The [eager] pupils put up their hands.
conceal|to hide|She tried to [conceal] the present behind her back.
fierce|wild and frightening|The [fierce] guard dog growled.
predict|to say what will happen next|Can you [predict] how the story ends?
ordinary|normal, not special|It looked like an [ordinary] box, but it was magic.
accuse|to say someone did something wrong|Do not [accuse] me of eating the cake!
ravenous|very, very hungry|After the long walk we were [ravenous].
plunge|to dive or drop suddenly|Watch the penguins [plunge] into the sea.
murky|dark and hard to see through|We could not see fish in the [murky] water.
persuade|to get someone to agree|I will [persuade] Mum to let us stay.
isolated|far away from others|The [isolated] farm had no neighbours for miles.`);
pairs('s3w2','Twins and opposites',3,{t:'Read the question carefully. Does it want a word that is the same, or the opposite?',ex:[['brave: same','courageous'],['brave: opposite','cowardly']]},`
s|brave|courageous|cowardly|strong|famous
s|silent|quiet|noisy|secret|empty
s|error|mistake|answer|terror|lesson
s|assist|help|hinder|sit|visit
s|odd|strange|even|usual|single
s|observe|watch|obey|ignore|serve
s|reply|answer|ask|repeat|letter
s|vacant|empty|busy|holiday|silent
s|sly|cunning|honest|shy|slow
s|combine|join|split|collect|comb
s|purchase|buy|sell|chase|steal
o|include|exclude|contain|conclude|involve
o|accept|refuse|agree|receive|expect
o|victory|defeat|win|battle|medal
o|expand|shrink|grow|explain|stretch
o|guilty|innocent|sorry|naughty|gentle
o|increase|decrease|add|crease|improve
o|vanish|appear|disappear|varnish|hide
o|temporary|permanent|short|modern|ordinary
o|shallow|deep|low|hollow|narrow
o|flexible|stiff|bendy|thin|breakable
o|failure|success|mistake|effort|problem`);
gaps('s3w3','The best word',3,{t:'Several words may seem to fit. Pick the one that matches every clue in the sentence.',ex:[['She *crept* past the sleeping giant.','slow and silent']]},`
She ___ past the sleeping giant without a sound.|crept|stamped|marched|charged|*Crept* means moved slowly and silently.
___ it was late, nobody wanted to go home.|Although|Because|Unless|So|*Although* shows that the second part is a surprise.
You will not finish on time ___ you start now.|unless|because|although|so|*Unless* means “if you do not”.
The thief was caught ___ he was climbing out of the window.|while|until|unless|so|Both things happened at the same time.
The hikers were lost, so they ___ the map again.|studied|glanced|folded|painted|Lost people look closely, and *studied* means looked closely.
The soup was ___, so we waited for it to cool.|scalding|lukewarm|chilled|tasty|*Scalding* means hot enough to burn.
The judge gave a ___ decision that pleased both sides.|fair|unfair|fairly|fairness|It describes the decision and pleased both sides.
The crowd ___ when the magician vanished.|gasped|yawned|dozed|argued|People gasp when they are amazed.
Dinosaurs have been ___ for millions of years.|extinct|asleep|exact|exiting|*Extinct* means that no more are alive.
The desert is so ___ that few plants survive.|dry|damp|fertile|crowded|Plants need water, and deserts have little.
He apologised because he ___ his behaviour.|regretted|enjoyed|repeated|admired|You say sorry when you *regret* something.
The two brothers are ___: nobody can tell them apart.|identical|different|identity|similarity|*Identical* means exactly the same.
There were ___ biscuits left, so we shared the last two.|few|many|much|less|Only two were left, so there were *few*.
The rope was ___, and it soon snapped.|frayed|sturdy|knotted|coiled|A *frayed* rope has worn threads, so it breaks.
Mia ___ her brother that the spider was harmless.|reassured|warned|threatened|asked|*Reassured* means made someone feel less worried.
The scientist wrote down each ___ in a notebook.|observation|observe|observed|observing|After *each* we need a noun, a naming word.
The road was closed, so the bus took a different ___.|route|root|rout|roof|A *route* is the way you go. A *root* belongs to a plant.
The ___ of the mountain was hidden in cloud.|peak|peek|pick|pique|A *peak* is the top. To *peek* is to look quickly.`);
oddOne('s3w4','Odd word out',3,{t:'Check what kind of word each one is, as well as what it means.',ex:[['gallop, trot, *saddle*, canter','three are ways a horse moves']]},`
saddle|gallop|trot|canter|ways a horse moves
whale|shark|trout|salmon|fish
applause|thunderstorm|blizzard|hurricane|kinds of wild weather
sculptor|statue|painting|sketch|works of art
kettle|stool|bench|sofa|things to sit on
cheerful|gloomy|miserable|sorrowful|words for sad
beneath|swiftly|gently|bravely|words that tell you how
kilogram|metre|mile|centimetre|units of length
spider|ant|beetle|wasp|insects
village|knight|squire|archer|people from the time of castles
glide|flour|sugar|butter|things you bake with
demand|murmur|whisper|mumble|quiet ways to speak
valley|summit|peak|ridge|high parts of a mountain
Italy|London|Paris|Rome|capital cities
pebble|copper|iron|silver|metals
triangle|cube|sphere|cone|solid shapes
eagle|penguin|ostrich|emu|birds that cannot fly
prologue|lawyer|dentist|chef|jobs`);

/* ---- Year 4 ---- */
vocab('s4w1','Word treasure',4,{t:'Look inside a new word. Parts like *un*, *mis*, *re* and *less* can tell you what it means.',ex:[['*un*certain','not certain'],['merci*less*','without mercy']]},`
abundant|more than enough|Berries were [abundant] that autumn.
solitary|alone, or living alone|The leopard is a [solitary] animal.
diminish|to get smaller or weaker|The noise began to [diminish] as the crowd left.
hostile|unfriendly and ready to fight|The strangers met a [hostile] crowd.
meagre|too small an amount|The prisoner was given a [meagre] meal of bread.
tranquil|calm and peaceful|We sat beside the [tranquil] lake.
hazardous|dangerous|Ice made the road [hazardous].
elated|extremely happy|She was [elated] when she won first prize.
scorn|a feeling that something is not worth respect|He looked at my muddy shoes with [scorn].
feeble|very weak|The lamp gave a [feeble] glow.
linger|to stay longer than you need to|They like to [linger] at the table after dinner.
prosper|to do well and grow rich|Shops [prosper] when the town is busy.
obstinate|refusing to change your mind|The [obstinate] child would not put on a coat.
baffled|completely puzzled|The detective was [baffled] by the missing clue.
flourish|to grow well|Roses [flourish] in this sunny garden.
wary|careful because there may be danger|Birds are [wary] of cats.`);
pairs('s4w2','Twins and opposites',4,{t:'Watch for the trap: often one wrong answer is the opposite, and another only looks or sounds similar.',ex:[['rapid: same','swift'],['rapid: opposite','slow']]},`
s|rapid|swift|slow|rabid|steady
s|weary|tired|wary|lively|worn
s|commence|begin|finish|comment|command
s|humorous|funny|serious|human|humble
s|gigantic|colossal|minute|generous|ancient
s|essential|necessary|optional|special|expensive
s|reveal|show|hide|revel|repeat
s|fortunate|lucky|unlucky|wealthy|famous
s|genuine|real|fake|genius|gentle
s|drowsy|sleepy|alert|dreary|drenched
s|mischief|naughtiness|goodness|mistake|chief
o|ascend|descend|climb|attend|depend
o|maximum|minimum|most|average|medium
o|ally|enemy|friend|alley|soldier
o|transparent|opaque|clear|glassy|parental
o|scarce|plentiful|rare|scary|empty
o|humble|proud|modest|humid|poor
o|artificial|natural|false|artistic|official
o|compulsory|optional|required|competitive|complete
o|encourage|discourage|support|courageous|enrage
o|rural|urban|country|royal|remote
o|praise|criticise|applaud|raise|prize`);
gaps('s4w3','The best word',4,{t:'Read to the end, choose, then read it again with your word in place. Does it sound right and make sense?',ex:[['The witness was *truthful*.','a describing word is needed']]},`
The explorers were ___ by the heat, but they carried on.|exhausted|refreshed|delighted|exhaled|*But they carried on* tells you it was hard for them.
The team played well; ___, they lost the match.|however|therefore|because|similarly|*However* links two ideas that pull against each other.
The bridge had collapsed. ___, the travellers had to turn back.|Consequently|However|Meanwhile|Otherwise|*Consequently* means “as a result”.
The queen's speech was so ___ that many people fell asleep.|tedious|thrilling|brief|witty|*Tedious* means long and boring.
The new rule will ___ everyone in the school.|affect|effect|afford|infect|*Affect* is the verb: to change something.
“I ___ have won if I had trained harder,” said Leo.|might|will|can|shall|It did not happen, so we need *might have*.
The old man was so ___ that he never spent a penny he did not have to.|miserly|generous|careless|wealthy|A miser hates to spend money.
Only a ___ amount of rain fell, so the river stayed low.|scant|torrential|sufficient|heavy|*Scant* means hardly any.
We need your parents' ___ before you can go on the trip.|permission|permit|permissive|permitted|After *your parents'* we need a noun.
The sailors could see the ___ glow of a lighthouse far away.|faint|feint|fierce|faded|*Faint* means weak. A *feint* is a trick move.
She ___ the plan because it was far too risky.|rejected|approved|reflected|adored|Too much risk is a reason to say no.
The ___ of the story is that honesty pays.|moral|morale|mortal|model|A *moral* is a lesson. *Morale* is how cheerful a group feels.
Neither the cat nor the dog ___ been fed.|has|have|are|were|With *neither ... nor* and one animal each, use *has*.
His ___ answer left us none the wiser.|vague|precise|detailed|clear|*None the wiser* means we still did not know.
The fox was ___ enough to open the gate by itself.|cunning|clumsy|timid|curiously|Opening a gate takes clever tricks.
The museum has a ___ collection of over a million insects.|vast|sparse|vest|meagre|Over a million is a huge number.
The twins ___ over who should sit by the window.|quarrelled|agreed|whispered|chuckled|Two people both wanting one seat will argue.
The desert plant stores water so that it can ___ long droughts.|survive|revive|avoid|cause|*Survive* means stay alive.`);

/* ---- Year 5 ---- */
vocab('s5w1','Word treasure',5,{t:'These words turn up in older books and in tests. Learn each one with a sentence of your own.',ex:[['*benevolent*','bene means good, as in *benefit*']]},`
benevolent|kind and wanting to help|The [benevolent] owner gave every worker a gift.
arduous|very hard and tiring|It was an [arduous] climb to the summit.
candid|honest and direct|Thank you for your [candid] reply.
futile|with no chance of working|It was [futile] to argue with the storm.
meticulous|very careful about small details|She kept [meticulous] notes on every bird.
ominous|making you feel something bad will happen|An [ominous] silence fell over the forest.
placid|calm and not easily upset|The [placid] horse let the children pat it.
resilient|able to recover from hard times|The [resilient] town was rebuilt within a year.
eloquent|able to speak clearly and well|Her [eloquent] speech changed our minds.
frugal|careful not to waste money or food|The [frugal] cook used every scrap.
lament|to feel or show great sadness|The people [lament] the loss of their king.
obsolete|no longer used, because there is something newer|Typewriters are almost [obsolete] now.
perilous|full of danger|They made a [perilous] crossing in a tiny boat.
sceptical|not sure that something is true|I was [sceptical] about his tale of a sea monster.
tentative|unsure and careful|The fawn took a few [tentative] steps.
unanimous|agreed by everyone|The vote was [unanimous]: all thirty said yes.`);
pairs('s5w2','Twins and opposites',5,{t:'Decide on your own answer before you look at the choices. Then the tempting ones will not fool you.',ex:[['abrupt: same','sudden'],['abrupt: opposite','gradual']]},`
s|abrupt|sudden|gradual|erupt|smooth
s|concise|brief|wordy|precise|sincere
s|adversary|opponent|partner|adverb|anniversary
s|desolate|deserted|crowded|dissolved|delicate
s|inquisitive|curious|uninterested|requested|clever
s|jubilant|overjoyed|miserable|jumbled|ancient
s|mundane|ordinary|exciting|muddy|Monday
s|notorious|infamous|unknown|noticeable|glorious
s|prohibit|forbid|allow|provide|exhibit
s|tenacious|determined|hesitant|tense|spacious
s|reckless|rash|cautious|helpless|restless
o|optimistic|pessimistic|hopeful|optical|realistic
o|conceal|reveal|hide|congeal|cancel
o|trivial|important|small|travelling|tricky
o|vertical|horizontal|upright|vertebrate|diagonal
o|voluntary|compulsory|willing|voluminous|unpaid
o|lenient|strict|gentle|lengthy|leaning
o|extravagant|thrifty|wasteful|extra|elegant
o|coarse|fine|rough|course|harsh
o|deteriorate|improve|worsen|determine|decorate
o|novice|expert|beginner|novel|notice
o|hinder|assist|obstruct|hint|follow`);
gaps('s5w3','The best word',5,{t:'Small words such as *despite* and *whereas* steer a whole sentence. Notice which way they turn it.',ex:[['*Despite* the rain, we played.','the rain did not stop us']]},`
___ the freezing wind, the crowd stayed until the end.|Despite|Because of|During|Without|The wind did not stop them, so we need *despite*.
Leopards live alone, ___ lions live in groups.|whereas|because|therefore|until|*Whereas* compares two things that are different.
Had I known you were coming, I ___ a cake.|would have baked|will bake|had baked|bake|It is an *if* that did not happen, so use *would have*.
The witness gave a ___ account that left out nothing.|thorough|through|sketchy|though|*Thorough* means complete and careful.
The politician tried to ___ the question by changing the subject.|evade|invade|answer|erode|*Evade* means avoid.
The ___ of the medicine surprised the doctors.|effect|affect|effective|infect|After *the* we need the noun *effect*.
The path ___ through the hills like a dropped ribbon.|wound|marched|crashed|sprinted|A dropped ribbon curls about. *Wound* means twisted and turned.
“There is no point,” she said in a ___ voice.|resigned|jubilant|furious|resident|*Resigned* means accepting something bad because you cannot change it.
The number of visitors ___ from ninety to nine.|dwindled|soared|doubled|dawdled|*Dwindled* means became fewer and fewer.
It was a ___ victory: they won by a single point.|narrow|resounding|broad|shallow|Winning by one point is only just winning.
The committee ___ decided to plant more trees.|has|have been|were being|having|One committee, so *has decided*.
Her handwriting was so poor that the note was ___.|illegible|legible|eligible|illegal|*Illegible* means impossible to read.
The dog, ___ owner was in the shop, waited by the door.|whose|who's|which|that|The owner belongs to the dog, so use *whose*.
His excuse was ___, so nobody believed it.|implausible|plausible|impressive|convincing|*Implausible* means hard to believe.
The invention made the task easier and ___ saved hours of work.|thereby|however|nevertheless|whereas|*Thereby* means “in that way”.
Rather than ___ her sister, Zara praised her.|criticise|criticism|critic|critical|After *rather than* we need a verb.
The ancient scroll was so ___ that it was kept behind glass.|fragile|agile|robust|futile|It is protected, because it could break easily.
A few people objected, but the ___ agreed.|majority|minority|maturity|quantity|Only a few were against, so most people agreed.`);
/* ================= reading ================= (the line format is explained at the top of english-src/src/60-stories.js) */
const LOOK='Read it all the way through first. Then go back and find the words that prove your answer. Tap the speaker to hear it.';
function read(id,n,y,raw,les){texts(id,n,y,1,les||LOOK,raw.replace(/"([^"\n]*)"/g,'“$1”'));tag(id,6)}
read('s2r1','Stories with secrets',2,`
The Wrong Coat|🧥
It was home time. Omar took his blue coat from the peg and ran out to meet Gran.
On the way home, his hands felt cold. He put them in his pockets. In one pocket there was a red whistle. In the other there was half a biscuit.
Omar stopped. "I don't have a whistle," he said. "And I would never leave half a biscuit!"
Gran looked at the name inside the coat. It said Theo.
They turned around. Theo was standing by the school gate in a coat that was much too small. When he saw them, he began to laugh.
R|Where was Omar's coat meant to be?|on a peg|on a chair|at Gran's house|Omar “took his blue coat from the peg”.
R|What did Omar find in the pockets?|a whistle and half a biscuit|a whistle and some sweets|a pair of gloves|There was “a red whistle” in one pocket and “half a biscuit” in the other.
I|How did Omar first know something was wrong?|The things in the pockets were not his.|The coat was the wrong colour.|Gran told him off.|He said, “I don't have a whistle.”
I|Whose coat was Theo wearing?|Omar's coat|Gran's coat|his own coat|The two coats got mixed up, so Theo had Omar's.
I|What do we learn about Omar's size?|Omar is smaller than Theo.|Omar is bigger than Theo.|They are the same size.|Omar's coat was “much too small” for Theo.
O|Omar took a coat > He felt in the pockets > Gran read the name > They went back to school

Mr Pocket's Shop|🔧
Mr Pocket mends things. His shop is so full that you have to walk sideways.
One wet morning, a girl called Lily came in with a clock. "It has lost its tick," she said.
Mr Pocket held it to his ear. He shook it. He took off the back with a tiny screwdriver. Out fell a ladybird! It walked across the table and flew to the window.
"There," said Mr Pocket. "She was asleep on the wheel."
Lily held the clock to her ear and grinned. Tick, tock, tick, tock.
"How much is it?" she asked.
"Nothing," said Mr Pocket. "I only opened a door for a friend."
R|What was wrong with the clock?|It did not tick.|It was too loud.|It had no hands.|Lily said, “It has lost its tick.”
I|Why do you walk sideways in the shop?|There is not much room.|The floor is wet.|It is a game.|The shop is very full, so the gaps are thin.
R|What was inside the clock?|a ladybird|a key|a tiny screwdriver|“Out fell a ladybird!”
I|How do we know the clock was mended?|It went tick, tock.|Lily paid for it.|The hands fell off.|Lily held it to her ear and heard it tick.
I|Who is the “friend” Mr Pocket means?|the ladybird|Lily|the clock maker|He opened the clock and let the ladybird out.
W|“Lily grinned.” What does “grinned” mean?|gave a big smile|began to cry|looked cross|To grin is to smile widely.`);
read('s2r2','True facts',2,`
Hedgehogs at Night|🦔
Hedgehogs wake up when we go to bed. They sleep all day in a nest of leaves. At night they come out to look for food.
A hedgehog cannot see very well. It uses its nose to find beetles, worms and caterpillars. In one night it may walk as far as two kilometres!
A grown-up hedgehog has about five thousand spines. When it is scared, it rolls up into a tight ball. Then a fox cannot bite it.
In winter there is not much to eat. The hedgehog finds a safe place and goes into a very long, deep sleep. It wakes up in spring, thin and very hungry.
You can help hedgehogs. Leave a small gap under your fence so that they can get from garden to garden.
R|When do hedgehogs look for food?|at night|in the morning|at lunch time|“At night they come out to look for food.”
R|What does a hedgehog use to find food?|its nose|its eyes|its spines|“It uses its nose to find beetles, worms and caterpillars.”
I|Why does a hedgehog roll into a ball?|to keep itself safe|to keep warm|to go down hills faster|It rolls up when it is scared, and “then a fox cannot bite it”.
I|Why is the hedgehog thin in spring?|It has not eaten all winter.|It has walked too far.|It has lost its spines.|It sleeps through the winter, so it does not eat.
R|How can you help a hedgehog?|leave a gap under the fence|wake it up in winter|give it a bath|“Leave a small gap under your fence.”
T|Tap the sentence that tells you how many spines a hedgehog has.|A grown-up hedgehog

Why Do We Have Post Boxes?|📮
Long ago in Britain, sending a letter was hard work. You had to take it to a post office, and that could be a long way off.
Then a man called Anthony Trollope had an idea. He had seen boxes by the road in France. People could drop a letter in at any time. Why not try it here?
The first ones were put up on the island of Jersey in 1852. They were such a success that soon there were boxes all over Britain.
Many of the early boxes were green. The trouble was that people kept walking past them, because they were hard to see! So they were painted bright red.
Today there are more than one hundred thousand post boxes. Look at the letters on the front. They tell you who was king or queen when the box was made.
R|Where did Anthony Trollope see boxes by the road?|in France|in Jersey|in a post office|“He had seen boxes by the road in France.”
I|Why was sending a letter hard work long ago?|The post office could be far away.|Pens were heavy.|Nobody could write.|You had to take it to a post office, “and that could be a long way off”.
I|Why were the boxes painted red?|so that people could see them|because green paint ran out|because the queen liked red|The green ones “were hard to see”.
W|“They were such a success.” What does this mean?|They worked very well.|They were very big.|They broke quickly.|Something that is a success works well, so more were made.
R|What do the letters on a post box tell you?|who was king or queen|who made the paint|which street you are in|“They tell you who was king or queen when the box was made.”
O|Letters went to the post office > Boxes were put up in Jersey > Boxes were painted red`);
read('s2r3','Poems and pictures',2,`
The Wind's Busy Day|🍃
The wind got up early and rattled my door,
It tipped over buckets and swept the wet floor.
It borrowed a hat from a man in the park,
And chased a brown dog till it started to bark.
It danced with the washing, it whistled a song,
It carried the kites and the crisp leaves along.
But when the sun set and the sky turned to red,
The wind gave a sigh, and it crept off to bed.
R|What did the wind do first?|rattled the door|chased a dog|whistled a song|The first line says it “rattled my door”.
I|What really happened to the man's hat?|It blew off.|He gave it away.|A dog took it.|The wind “borrowed” it. That means it blew away.
R|Which word rhymes with “park”?|bark|dog|hat|“Park” and “bark” end with the same sound.
I|What was the weather like at the end of the day?|calm|stormy|snowy|The wind “crept off to bed”, so it stopped blowing.
W|“It crept off to bed.” What does “crept” mean?|moved quietly|ran fast|shouted|To creep is to move slowly and quietly.
I|The poem makes the wind seem like what?|a person|a kettle|a mountain|It gets up, dances, whistles and goes to bed, just as a person does.

Snail's Long Journey|🐌
Snail set off on Monday to visit the wall.
On Tuesday, the wall did not look close at all.
On Wednesday he rested beneath a wide leaf,
And hid from a blackbird, a hungry old thief.
On Thursday it rained, and he slid through the wet.
On Friday he said, "I am nowhere near yet!"
On Saturday night he climbed up, brick by brick,
And there was his cousin. "Hello! You were quick!"
R|Where was Snail going?|to the wall|to a leaf|to the shop|He “set off on Monday to visit the wall”.
R|On which day did it rain?|Thursday|Tuesday|Saturday|“On Thursday it rained.”
I|Why did Snail hide from the blackbird?|It might eat him.|It was asleep.|It was his cousin.|The blackbird was hungry, and blackbirds eat snails.
I|How long did the journey take?|nearly a week|one day|a month|He left on Monday and got there on Saturday.
I|Why is the last line funny?|Snail was very slow.|Snail was very fast.|His cousin was a bird.|Six days is not quick at all! It only seems quick to another snail.
W|“Beneath a wide leaf.” What does “beneath” mean?|under|on top of|far from|Beneath means under.`);
read('s2r4','What is she thinking?',2,`
The New Girl|🎒
Hana stood at the classroom door and held on to her bag with both hands. Twenty-six faces looked up.
"This is Hana," said Miss Bell. "She has just moved here from Japan."
Hana looked at her shoes.
At playtime she stood by the wall. A ball rolled over and bumped her foot. A boy with curly hair ran up. He pointed at the ball, then at Hana, then at the goal.
Hana put down her bag. She took three steps back. Then she kicked the ball so hard that it flew past everyone and into the net.
For a second nobody spoke. Then the boy yelled, "She's on our team!"
Hana did not look at her shoes again all day.
R|Where had Hana moved from?|Japan|France|the next street|Miss Bell said, “She has just moved here from Japan.”
I|How did Hana feel at the classroom door?|shy and nervous|cross|sleepy|She held her bag with both hands and looked at her shoes.
I|Why did the boy point instead of talking?|He was not sure she knew English.|He had lost his voice.|He was being rude.|She was new from Japan, so he showed her what he meant.
I|Why did nobody speak for a second?|They were amazed by the kick.|They were cross with her.|The bell rang.|It flew past everyone and into the net, so they were surprised.
I|What does the last sentence tell us?|Hana felt happier.|Hana lost her shoes.|Hana got new shoes.|She looked at her shoes when she was shy. Now she was not shy.
O|Hana came to the classroom > She stood by the wall > She kicked the ball > The boy wanted her on the team

The Last Pancake|🥞
There was one pancake left. Ravi looked at it. His sister Asha looked at it.
"You have it," said Ravi. He put his hands under the table and sat on them.
"No, you have it," said Asha. She pushed the plate a tiny bit. It did not go very far.
"I am quite full," said Ravi. His tummy made a long, loud rumble.
Asha began to giggle. She picked up a knife and cut the pancake down the middle. One piece came out bigger. She looked at it for a long time.
Then she put the bigger piece on Ravi's plate.
"Thanks," said Ravi. He tore a bit off and gave it back. "Now they are the same."
I|Did Ravi really want the pancake?|Yes, but he was being kind.|No, he was full.|No, he hates pancakes.|He sat on his hands and his tummy rumbled, so he was still hungry.
I|What shows that Asha wanted it too?|She only pushed the plate a tiny bit.|She said she was hungry.|She ate it quickly.|“It did not go very far” tells us she did not really want to give it away.
R|What made the loud noise?|Ravi's tummy|the plate|Asha's chair|“His tummy made a long, loud rumble.”
R|Who got the bigger piece first?|Ravi|Asha|nobody|“She put the bigger piece on Ravi's plate.”
I|Why did Ravi give a bit back?|to make it fair|because it tasted bad|because he dropped it|He said, “Now they are the same.”
S|What is this story mostly about?|sharing kindly|cooking pancakes|eating too much|Each of them tries to be fair to the other.`);
read('s2r5','Clues in the text',2,`
Who Took the Buns?|🕵️
Six buns were cooling by the kitchen window. When Dad came back, there were only four.
"It was not me," said Zara. She held out her clean hands.
"It was not me," said little Jin. There was jam on his chin, but there was no jam in the buns.
Dad looked at the floor. He saw crumbs. They went from the table to the back door in a wobbly line. He looked at the window. It was shut.
Dad opened the back door. There, on the step, sat Biscuit the dog. He was licking his nose, and his tail went thump, thump, thump.
"Biscuit," said Dad, "I think you had better come to dog school."
R|How many buns were taken?|two|four|six|There were six, and then only four. Six take away four is two.
I|How do we know the jam on Jin's chin was not from the buns?|The buns had no jam in them.|Jin does not like jam.|Jin was asleep.|“There was no jam in the buns.”
I|Why does it matter that the window was shut?|Nobody could reach in from outside.|The room was too hot.|Dad could not see out.|The thief had to go through the door instead.
I|Who took the buns?|Biscuit|Zara|Dad|The crumbs led to the back door, and Biscuit was licking his nose.
R|Where did the crumbs go?|to the back door|to the window|up the stairs|“They went from the table to the back door.”
W|“A wobbly line.” What does “wobbly” mean here?|not straight|very neat|very long|A wobbly line bends from side to side.

The Silver Key|🗝️
Every summer Ella stayed with Grandad by the sea. Every summer she asked about the little door under the stairs.
"I lost the key before you were born," Grandad always said.
This year, a storm blew in on the very first night. In the morning the beach was covered in seaweed. Ella and Grandad went to look for shells. Something silver winked at her from a rock pool.
It was a key. It was old, and it had a tiny boat on it.
Grandad went very quiet. Then he took Ella's hand and they walked home, faster and faster.
The key turned. Inside the little cupboard was a model ship, with every sail and every rope in place.
"My father made it," whispered Grandad. "I have not seen it for forty years."
R|Where was the little door?|under the stairs|on the beach|in the garden|She “asked about the little door under the stairs”.
R|Where did Ella find the key?|in a rock pool|in a cupboard|in a shell|It “winked at her from a rock pool”.
I|What probably brought the key back?|the storm|a seagull|the postman|The storm threw seaweed and other things on to the beach.
W|“Something silver winked at her.” What does this mean?|It shone in the light.|It had an eye.|It made a noise.|Shiny things flash in the sun, a bit like a wink.
I|Why did Grandad go very quiet?|He knew which key it was.|He was cross with Ella.|He was cold.|It was the key he had lost long ago, and he was full of feeling.
I|Why did they walk faster and faster?|They were excited to open the door.|It began to rain.|They were late for lunch.|They wanted to try the key.`);
read('s2r6','How things work',2,`
How a Bee Tells a Secret|🐝
A honey bee has found a field full of flowers. It is a long way from the hive. How can she tell the others? Bees cannot talk, so she dances!
Back in the hive, it is dark and crowded. The bee walks in a straight line and waggles her body from side to side. Then she goes round in a loop and does it again.
The other bees crowd close and feel the dance. The line shows them which way to fly. If the waggle is long, the flowers are far away. If it is short, they are near.
Soon hundreds of bees are zooming to the right field. They bring back a sweet juice called nectar, and turn it into honey.
So next time you have honey on toast, say thank you to a dancer.
R|What has the bee found?|a field of flowers|a new hive|a jar of honey|“A honey bee has found a field full of flowers.”
I|Why do the other bees feel the dance instead of watching it?|It is dark in the hive.|They are asleep.|They have no eyes.|“It is dark and crowded”, so they cannot see it well.
R|What does a long waggle mean?|The flowers are far away.|The flowers are near.|The bee is tired.|“If the waggle is long, the flowers are far away.”
R|What is nectar?|a sweet juice|a kind of bee|a dance|“A sweet juice called nectar.”
I|Who is the “dancer” in the last line?|the bee|the writer|the reader|The bee dances to tell the others where the flowers are.
T|Tap the sentence that tells you how the bees know which way to go.|The line shows

Why Boats Float|⛵
Drop a stone in the bath and it sinks. Drop in a cork and it floats. But a ship is much heavier than a stone. So why does it stay up?
When you put something in water, the water pushes back. You can feel this. Try to push a ball under the water in the bath. It pops up again!
A lump of metal is small, so there is not much water pushing on it. It sinks. But a ship is made in a wide, hollow shape. It pushes lots of water out of the way, and all that water pushes back hard. That holds the ship up.
You can test it at home. Roll some clay into a ball and put it in water. Then make the same clay into a bowl shape and try again. What do you think will happen?
R|What does a cork do in the bath?|It floats.|It sinks.|It melts.|“Drop in a cork and it floats.”
W|“A wide, hollow shape.” What does “hollow” mean?|empty inside|made of wood|very heavy|Something hollow has a space inside, like a bowl.
R|What shape is a ship made in?|wide and hollow|small and round|tall and thin|“A ship is made in a wide, hollow shape.”
I|What will the ball of clay do?|It will sink.|It will float.|It will fly.|It is a small lump, like the lump of metal.
I|What will the bowl of clay most likely do?|It will float.|It will sink faster.|It will turn to metal.|It is wide and hollow, like a ship.
I|Why does the writer talk about the bath?|because you can try it yourself|because ships are kept in baths|because baths are deep|It helps you feel how water pushes back.`);

read('s3r1','The lighthouse',3,`
The Night the Light Went Out|🗼
Nobody on Gull Island had ever seen the lighthouse dark. For ninety years its beam had swept across the bay, as steady as a heartbeat.
So when Kofi woke in the night and saw only blackness at his window, he knew something was badly wrong. His mother, the keeper, had gone to the mainland that morning. The storm had kept her there.
He dragged on his boots and ran up the one hundred and twelve steps. At the top, the great lamp was cold. A pane of glass had blown in, and rain was pouring over everything.
Far out in the bay, a small light bobbed up and down. A boat! It was heading straight for the rocks.
Kofi's hands shook, but his mind was clear. He could not mend the lamp. What could he do? He looked at the tall brass bell that hung outside the door. It had not been rung since his grandmother was a girl.
He seized the rope and pulled. The sound rolled out over the waves. Again and again he rang it, until his arms burned.
The little light stopped. Then, slowly, it began to turn away.
R|How long had the lighthouse been shining?|ninety years|one hundred and twelve years|one night|“For ninety years its beam had swept across the bay.”
R|Why was Kofi's mother not there?|The storm had kept her on the mainland.|She was asleep.|She was on the small boat.|She had gone to the mainland, and “the storm had kept her there”.
W|“As steady as a heartbeat.” What does this tell us about the beam?|It was regular and never stopped.|It was red.|It was very loud.|A heartbeat goes on and on in an even rhythm.
I|What had put the lamp out?|Wind and rain came through the broken glass.|Kofi had turned it off.|It had run out of oil.|“A pane of glass had blown in, and rain was pouring over everything.”
I|Why did Kofi ring the bell?|to warn the boat about the rocks|to wake his grandmother|to call for his dinner|The boat could not see the light, but it could hear the bell.
I|How do we know that his plan worked?|The boat's light turned away.|His mother came home.|The lamp came back on.|The boat had been heading for the rocks, and then “it began to turn away”.`);
read('s3r2','The first balloon trip',3,`
Up, Up and Away|🎈
In 1783, three very unusual travellers went up in a basket under a balloon. They were a sheep, a duck and a cockerel.
The balloon was made by two French brothers, Joseph and Étienne Montgolfier. Their family owned a paper factory. Joseph had noticed that hot air rises, and the brothers began to wonder. If they trapped enough hot air in a big bag, would it lift something heavy?
Nobody knew whether it was safe to breathe so high above the ground. That is why the animals went first. A huge crowd, including the king and queen of France, watched them float into the sky. The flight lasted about eight minutes, and the animals landed safely in a wood.
Two months later, it was the turn of people. Two men flew over Paris for about twenty-five minutes. They had to keep feeding a fire to make the air hot, and they used wet sponges to put out any sparks that landed on the balloon!
Today, hot air balloons use gas burners instead of straw fires. But the idea is still the same as the one the brothers had long ago.
R|Which animals flew in the balloon?|a sheep, a duck and a cockerel|a sheep, a dog and a hen|a duck, a cat and a cow|“They were a sheep, a duck and a cockerel.”
R|What had Joseph noticed?|that hot air rises|that paper burns|that birds can fly|“Joseph had noticed that hot air rises.”
I|Why did the animals go before any people?|to find out whether it was safe|because the king disliked people|because animals are lighter than paper|“Nobody knew whether it was safe to breathe so high above the ground.”
I|Why was the men's flight dangerous?|Sparks could set the balloon on fire.|They had no basket.|It was too cold to fly.|They needed wet sponges to put out the sparks.
R|What has changed since the first balloons?|how the air is heated|the idea that hot air rises|the need for a balloon|“Balloons use gas burners instead of straw fires.”
O|Joseph noticed hot air rising > Three animals flew > Two men flew over Paris > Balloons began to use gas burners`);
read('s3r3','The market',3,`
The Honest Scales|⚖️
In the market town of Tarn there was a merchant named Brask, who sold rice. Brask was rich, and everybody knew why. His scales were not honest. When he said "one kilo", the bag was always a little light.
One morning, an old woman set up a stall beside his. She sold only one thing: small grey stones.
"Who would buy a stone?" laughed Brask.
"Each one weighs exactly one kilo," she said. "They cost one penny."
A baker bought a stone. He walked over to Brask's stall and asked for a kilo of rice. Then he put his stone on the other side of the scales. The rice flew up in the air.
Brask turned as red as a beetroot. "A mistake!" he cried, and added two more scoops.
By noon, everyone in Tarn had a stone in their pocket. By evening, Brask had thrown his old scales in the river and bought new ones.
The old woman packed up her empty stall. "That," she said, "was the best rice I ever sold."
R|What did the old woman sell?|stones|rice|scales|“She sold only one thing: small grey stones.”
I|What does “the bag was always a little light” mean?|It had less rice than it should.|It was a pale colour.|It was easy to open.|Brask cheated by giving people too little.
I|Why did the rice fly up in the air?|It weighed less than the stone.|The wind blew it.|Brask threw it.|On scales, the lighter side goes up.
I|Why did Brask turn red?|He had been caught cheating.|He was too hot.|He was allergic to rice.|The stone showed everyone that he gave too little.
I|Why did Brask buy new scales?|He could not cheat any more.|His old ones were lost.|The old woman gave him the money.|Everybody now had a stone to check with.
S|What is the message of the story?|Cheats get found out in the end.|Never buy rice.|Stones are worth a lot.|Brask's trick was shown up, and he had to be honest.`);

read('s4r1','The island',4,`
Footprints|🏝️
The sand was perfect, and that was what troubled her.
Every morning for eleven days, Ines had walked the length of the beach to look for a sail. Every morning the tide had wiped away her footprints from the day before, and she had made a fresh trail in the smooth, wet sand.
But this morning there was already a trail.
Ines stood quite still. The prints were deep and far apart, and they came out of the trees and went down to the sea. They did not come back.
She was not alone, then. Or rather, she had not been. She crouched and laid her own foot beside the nearest print. It would have held both of her feet, with room to spare.
All at once, the island she had begun to think of as her own seemed to be holding its breath. A parrot shrieked, and she almost screamed.
"Think," she told herself. Somebody large, and in a hurry. Somebody who had passed within twenty steps of the shelter where she lay asleep, and had not woken her. Was that kindness, or had they simply not noticed?
She looked at the trees. Then she looked at the sea. Then she picked up her stick and followed the footprints backwards.
R|How long had Ines been walking the beach each morning?|eleven days|twenty days|one day|“Every morning for eleven days.”
I|Why did she look for a sail?|She hoped a ship would rescue her.|She wanted to go fishing.|She was making a tent.|She is alone on an island, so she is watching for a ship.
I|What tells us that the person was in a hurry?|The prints were deep and far apart.|There were two sets of prints.|The prints were small.|Running makes deep prints with long gaps between them.
W|“The island seemed to be holding its breath.” What feeling does this create?|tension, as if something is about to happen|peace and quiet|sleepiness|We hold our breath when we are waiting for something or are afraid.
I|How big was the stranger?|much bigger than Ines|the same size as Ines|smaller than Ines|The print “would have held both of her feet, with room to spare”.
I|What does her final action show about Ines?|She is brave and curious.|She is careless and silly.|She has given up hope.|She is frightened, but she goes to find out where the prints came from.`);
read('s4r2','The deep sea',4,`
Life in the Dark|🐡
Sunlight cannot travel far through water. If you sank down through the ocean, the blue around you would grow dimmer and dimmer, until at about one thousand metres there would be no light from the sun at all.
You might expect to find nothing alive down there. The water is close to freezing. The weight of the sea above would crush an ordinary submarine. There are no plants, because plants need light.
And yet there is life. Many deep-sea animals make their own light. The female anglerfish carries a glowing lure on the end of a rod that grows from her head. Smaller fish come to investigate, and they do not swim away again.
Food is scarce, so nothing is wasted. Most of it drifts down from above in the form of tiny scraps, which scientists call "marine snow". Now and then a dead whale sinks to the bottom, and a single whale can feed a whole community of creatures for decades.
We have better maps of the surface of Mars than of the floor of our own oceans. Each time scientists send a robot down, it seems to come back with pictures of something nobody has seen before.
R|At about what depth does sunlight run out?|one thousand metres|one hundred metres|ten thousand metres|“At about one thousand metres there would be no light from the sun at all.”
R|Why are there no plants in the deep sea?|Plants need light.|Fish eat them all.|The water is too salty.|“There are no plants, because plants need light.”
W|What does “come to investigate” mean here?|come to have a closer look|come to attack|come to hide|To investigate is to try to find out about something.
I|What happens to the fish that visit the lure?|The anglerfish eats them.|They learn to glow.|They swim back up.|“They do not swim away again” is a hint that they are eaten.
I|Why is the name “marine snow” a good one?|White scraps drift down like snowflakes.|It is freezing cold and wet.|It only falls in winter.|The tiny scraps float down slowly from above.
I|What does the last paragraph suggest?|There is still a lot to discover.|Mars is more interesting than the sea.|Scientists should stop exploring.|Each trip finds “something nobody has seen before”.`);
read('s4r3','The violin',4,`
Second Violin|🎻
The list was pinned to the music room door. Theo read it from the top. Then he read it from the bottom, in case that helped.
First violin: Ava Lane. Second violin: Theo Marsh.
"Well done!" said Ava. "We're both in!"
"Yes," said Theo. "Brilliant." He became very busy with the strap of his bag.
At the first practice, he played the notes on the page and nothing more. The first violins had the tune. The seconds had what sounded to him like the bits that were left over.
Mr Adeyemi stopped the orchestra. "First violins only, please."
The tune rose up, sweet and thin, like a thread with nothing sewn to it.
"Now the seconds as well."
Theo played. This time he listened. His low, plain notes slid in beneath the tune, and all at once it had a floor to stand on. The hairs rose on the back of his neck.
Mr Adeyemi was looking straight at him. "You see?" he said.
On the way out, Ava groaned about the high part in the middle. "You're lucky," she said.
Theo swung his bag on to his shoulder. "I know," he said, and this time he meant it.
I|How does Theo feel when he reads the list?|disappointed|delighted|confused by the spelling|He reads it twice, hoping that it will say something different.
I|Why did he become “very busy with the strap of his bag”?|to hide his feelings from Ava|because the strap was broken|because he was in a hurry|He did not want Ava to see that he was upset.
W|The tune was “like a thread with nothing sewn to it”. What does this suggest?|It sounded as if something was missing.|It was played on a string.|It was much too loud.|A thread on its own is thin and does not hold anything.
I|What does the tune's “floor to stand on” mean?|the low notes that support it|the stage in the hall|the music stand|Theo's notes “slid in beneath the tune” and held it up.
I|What did Mr Adeyemi want Theo to understand?|The second part matters just as much.|He must practise more.|Ava plays better than he does.|He let everyone hear the tune without the seconds, and then with them.
I|“This time he meant it.” What does this tell us about the time before?|His “Brilliant” was not really true.|He had not heard Ava.|He was telling a joke.|At the start he said “Brilliant”, but he did not feel it.`);

read('s5r1','A famous poem',5,`
The Eagle|🦅
A poem by Alfred, Lord Tennyson
He clasps the crag with crooked hands;
Close to the sun in lonely lands,
Ring'd with the azure world, he stands.
The wrinkled sea beneath him crawls;
He watches from his mountain walls,
And like a thunderbolt he falls.
R|Where is the eagle at the start of the poem?|high on a rocky cliff|on a beach|in a nest in a tree|He “clasps the crag”, and a crag is a steep, rocky cliff.
W|“Ring'd with the azure world.” What does “azure” mean?|bright blue|very cold|made of gold|He is surrounded by blue sky and sea.
I|Why does the sea look “wrinkled”?|He sees the waves from very far above.|The water is old.|The sea is frozen.|From a great height, big waves look like tiny creases.
I|Why does the poet say “hands” and not “claws”?|to make the eagle seem like a person|because eagles have hands|because “claws” is hard to spell|Giving an animal human parts is called personification.
I|What does “like a thunderbolt” tell us about how he falls?|suddenly, fast and with power|slowly and softly|by accident|A thunderbolt strikes in an instant.
I|What is the eagle most likely doing in the last line?|diving to catch prey|falling asleep|running away|He “watches” first, and then drops at great speed.`,'A poem packs a lot into a few words. Read it aloud twice, and picture what you see. Then look closely at the words the poet chose.');
read('s5r2','For and against',5,`
Should Every School Have a Garden?|🥕
Dear Editor,
Last week your newspaper asked whether schools should spend money on gardens. I believe that they should, and I hope to persuade your readers.
First, a garden teaches things that a textbook cannot. A child who has watered a bean for six weeks understands patience. A child who has lost that bean to slugs understands disappointment, and usually plants another.
Secondly, gardens are good for us. Many pupils live in flats and have nowhere to dig. Time outdoors helps them to concentrate when they return to the classroom.
Critics will say that gardens are expensive. It is true that tools and soil cost money. However, our own school began with twelve old tyres and a bag of potatoes, and last autumn we sold enough soup to pay for a greenhouse.
Others complain that lessons will suffer. I would invite them to watch Year 4 measure a pumpkin. That is mathematics, even if it is muddy.
A garden is not a luxury. It is a classroom with the roof taken off.
Yours faithfully,
Mrs J. Okoro, Head Teacher
R|Who wrote the letter?|a head teacher|a newspaper editor|a Year 4 pupil|It is signed by “Mrs J. Okoro, Head Teacher”.
I|What is the main purpose of the letter?|to persuade|to give instructions|to tell a story|The writer says, “I hope to persuade your readers.”
I|Why does the writer mention the tyres and potatoes?|to show that a garden can start cheaply|to give a recipe|to complain about rubbish|She is answering people who say that gardens are expensive.
W|What does “critics” mean in this letter?|people who disagree|people who write books|very important people|The critics are the ones who say that gardens cost too much.
I|“That is mathematics, even if it is muddy.” What is the writer's point?|Pupils still learn when they are in the garden.|Mathematics is a dirty subject.|Pumpkins should be washed.|She is answering the complaint that “lessons will suffer”.
I|What does “a classroom with the roof taken off” mean?|a place to learn outdoors|a building that needs repair|a room with a big window|It is a metaphor: the garden is a place for learning, but outside.`);
read('s5r3','The clockmaker',5,`
The Clockmaker's Apprentice|🕰️
"You are late," said Master Fenn, without looking up.
Four hundred clocks agreed with him. They ticked from every wall and shelf of the narrow shop, and not one of them, Nell noticed, showed exactly the same time as its neighbour.
"By which clock, sir?" she asked.
It was out before she could stop it. Behind the counter the senior apprentice, a pale boy named Crispin, drew in his breath.
Master Fenn laid down his tweezers. He was a small man, and he unfolded slowly, like something that had been kept in a drawer. He considered her muddy boots, her darned sleeves and her chin, which was up.
"Eleven people have come about this position," he said. "All of them were early. All of them admired my clocks. Can you guess how many mentioned that they were wrong?"
Nell suspected that she could.
"A clock that is wrong and knows it can be mended," said the old man. "It is the ones that everybody is too polite to mention that do the harm." He pushed a stool towards her with his foot. "Sit. Crispin, find her an apron, and do close your mouth."
R|How many people had come about the job before Nell?|eleven|four hundred|one|“Eleven people have come about this position.”
I|What was cheeky about Nell's question?|It pointed out that his clocks did not agree.|It was about money.|She asked it in a whisper.|He said she was late, but the clocks all showed different times.
I|Why did Crispin draw in his breath?|He was shocked by what she had said.|He was about to sing.|He had hurt his hand.|Nobody spoke to Master Fenn like that.
W|“He unfolded slowly, like something that had been kept in a drawer.” What does this suggest?|He was stiff and old.|He was very tidy.|He was made of paper.|It describes a bent old man standing up straight, bit by bit.
I|What do Nell's boots and sleeves tell us about her?|She was poor.|She was a sailor.|She was vain.|Her boots are muddy and her sleeves have been mended.
I|Why does Master Fenn give Nell the job?|She was honest enough to speak up.|She arrived first.|She praised his clocks.|The others were too polite to say that the clocks were wrong.`);

/* the order of the path: a mix of the three kinds, year by year */
{const O='2p1 2w1 2r1 2p2 2w2 2p3 2r2 2w3 2p4 2p5 2r3 2w4 2p6 2p7 2r4 2w5 2p8 2p9 2r5 2w6 2p10 2w7 2r6 3p1 3w1 3r1 3p2 3w2 3p3 3r2 3w3 3p4 3w4 3p5 3r3 4p1 4w1 4r1 4p2 4p3 4w2 4r2 4p4 4w3 4p5 4r3 5p1 5w1 5r1 5p2 5w2 5p3 5r2 5p4 5w3 5p5 5r3'.split(' ').map(x=>'s'+x);
 if(O.length!==LV.length||O.some(x=>!BY[x]))throw Error('path order does not match the levels');LV.sort((a,b)=>O.indexOf(a.id)-O.indexOf(b.id))}
/* ================= the app ================= */
const M=()=>window.MM,$=s=>document.querySelector(s);
let S=null;
/* CFG (in 00-head.js, or path-src for the grammar school path) says which side this is */
/* ---- saved progress: only ever added to profile[CFG.key] ---- */
function E(){const p=M().P();const e=p[CFG.key]=p[CFG.key]||{};e.v=1;e.st=e.st||{};e.boss=e.boss||{};e.rev=e.rev||{};e.seen=e.seen||{};e.open=e.open||{};e.log=e.log||[];e.stat=e.stat||{};return e}
const save=()=>M().save();
const stars=id=>E().st[id]||0,mast=id=>(E().boss[id]||0)>=2;
LV.sort((a,b)=>a.y-b.y);/* every trail runs in year order */
const routeLv=r=>LV.filter(l=>l.r===r);
function unlocked(l){const p=M().P(),e=E();if(p.unlockAll||e.open[l.id]||stars(l.id))return true;const R=routeLv(l.r),i=R.indexOf(l);
 if(i===0)return true;const pv=R[i-1];return stars(pv.id)>0||l.y<p.year||(l.y===p.year&&pv.y<l.y)}
/* the next level: this year's work first, then gaps from the most recent year back */
function curLv(r){const R=routeLv(r),y=M().P().year,todo=R.filter(l=>unlocked(l)&&!stars(l.id)),now=todo.find(l=>l.y>=y);if(now)return now;
 const top=Math.max(...todo.map(l=>l.y));return todo.find(l=>l.y===top)||R[R.length-1]}
const passed=()=>LV.filter(l=>stars(l.id)>0);
const addDays=n=>{const d=new Date();d.setHours(12);d.setDate(d.getDate()+n);return M().dstr(d)};

/* ---- voice: recorded clips, one per phrase; the device voice fills any gap ---- */
const VX={keys:null,busy:0,tok:0,src:[],buf:new Map()};
const vtxt=t=>plain(t).replace(/[“”]/g,'"').replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim();
function vkey(t){let x=0x811c9dc5;const k='en1|'+vtxt(t);for(let i=0;i<k.length;i++){x^=k.charCodeAt(i);x=Math.imul(x,0x01000193)>>>0}return('0000000'+x.toString(16)).slice(-8)}
function vload(){if(VX.keys||VX.busy||!/^https?:$/.test(location.protocol))return;VX.busy=1;fetch(CFG.voice+'index.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{VX.keys=new Set(j.keys);vsave()}).catch(()=>{VX.busy=0})}
/* keep every clip on the device, so English works offline too */
function vsave(){if(!window.caches||VX.saving)return;VX.saving=1;setTimeout(()=>{caches.open('mmvoice-1').then(c=>c.keys().then(have=>{const got=new Set(have.map(r=>r.url.split('/').pop())),todo=[...VX.keys].filter(k=>!got.has(k+'.m4a'));let i=0;
 const one=()=>{if(i>=todo.length)return;const k=todo[i++];return c.add(CFG.voice+k+'.m4a').then(()=>{},()=>{}).then(one)};for(let n=0;n<3;n++)one()})).catch(()=>{})},6000)}
function vget(k){if(VX.buf.has(k))return Promise.resolve(VX.buf.get(k));return fetch(CFG.voice+k+'.m4a').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(a=>new Promise((ok,no)=>M().actx().decodeAudioData(a,ok,no))).then(b=>{VX.buf.set(k,b);if(VX.buf.size>90)VX.buf.delete(VX.buf.keys().next().value);return b})}
function hush(){VX.tok++;VX.src.forEach(x=>{try{x.stop()}catch(e){}});VX.src=[];M().hush()}
function say(list,each){list=[].concat(list||[]).filter(Boolean);if(!list.length)return;hush();const tok=VX.tok,words=list.filter(x=>x!=='~');
 const dev=()=>M().speak(words.map(w=>[vtxt(w).replace(/^([a-z' -]+)$/i,'$1'),'en-GB']));
 if(!VX.keys)vload();
 if((M().db.voice||{}).mode==='device'||!VX.keys||!words.every(w=>VX.keys.has(vkey(w))))return dev();
 const ctx=M().actx();if(!ctx)return dev();
 /* long passages start at once and fetch as they go */
 let t=0,i=0;const step=()=>{if(tok!==VX.tok)return;while(list[i]==='~'){i++;t+=.35}if(i>=list.length){if(each)setTimeout(()=>{if(tok===VX.tok)each(-1)},Math.max(0,(t-ctx.currentTime)*1000));return}
  const n=i++;if(list[i]&&list[i]!=='~')vget(vkey(list[i])).catch(()=>{});
  vget(vkey(list[n])).then(b=>{if(tok!==VX.tok)return;const at=Math.max(ctx.currentTime+.04,t),x=ctx.createBufferSource();x.buffer=b;x.connect(ctx.destination);x.start(at);VX.src.push(x);t=at+b.duration+(each?.22:.16);
   if(each)setTimeout(()=>{if(tok===VX.tok)each(n)},Math.max(0,(at-ctx.currentTime)*1000));setTimeout(step,Math.max(0,(t-ctx.currentTime-.5)*1000))}).catch(()=>{if(tok===VX.tok)dev()})};step()}

/* ---- pictures for the six places ---- */
const ART={
s:`<path d="M0 92Q56 58 112 82T200 70V120H0z" fill="#8ce0a5"/><path d="M30 120Q60 96 96 100T132 78" fill="none" stroke="#ffe8b0" stroke-width="11" stroke-linecap="round"/><g stroke="#2a2166" stroke-width="4" stroke-linejoin="round"><path d="M112 78V40h9v7h9v-7h9v7h9v-7h9v38z" fill="#fff"/><path d="M99 78V34l11-15 11 15v44zM148 78V34l11-15 11 15v44z" fill="#ffd43b"/><path d="M128 78V66q6.500-9 13 0v12z" fill="#e8504a"/><path d="M110 19V6l13 5-13 5" fill="#e8504a"/></g><g fill="#ffd43b"><path d="M40 28l4 9 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z"/><circle cx="70" cy="20" r="3"/><circle cx="20" cy="58" r="3"/></g>`,
p:`<path d="M0 88Q50 60 100 82T200 74V120H0z" fill="#ffb199"/><g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"><path d="M112 38q12 14 0 28"/><path d="M126 28q22 24 0 48"/><path d="M140 18q32 34 0 68"/></g><path d="M52 44h20l28-22v60L72 60H52z" fill="#ffd43b" stroke="#7a1f1a" stroke-width="4" stroke-linejoin="round"/><path d="M60 60l6 24h12l-5-24" fill="#e8504a" stroke="#7a1f1a" stroke-width="4" stroke-linejoin="round"/>`,
f:`<path d="M0 96h200v24H0z" fill="#7d3510"/><path d="M52 62h86q-4 16-24 18v8h14v10H68V88h14v-8Q56 78 52 62z" fill="#495057" stroke="#2b1408" stroke-width="4" stroke-linejoin="round"/><g transform="rotate(-28 126 40)"><rect x="98" y="37" width="58" height="8" rx="4" fill="#a0673a" stroke="#2b1408" stroke-width="3"/><rect x="82" y="26" width="24" height="30" rx="4" fill="#ced4da" stroke="#2b1408" stroke-width="4"/></g><g fill="#ffd43b"><path d="M60 40l4 9 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z"/><circle cx="44" cy="30" r="4"/><circle cx="84" cy="18" r="3"/></g>`,
w:`<path d="M0 92Q60 74 110 90T200 84V120H0z" fill="#8ce0a5"/><g stroke="#0d4a28" stroke-width="4" stroke-linejoin="round"><path d="M50 96V74" /><path d="M50 20L26 58h12L22 82h56L62 58h12z" fill="#2f9e44"/><path d="M148 98V78"/><path d="M148 30l-22 34h11l-15 20h52l-15-20h11z" fill="#40c057"/></g><g transform="translate(100 62)"><circle r="19" fill="#fff" stroke="#0d4a28" stroke-width="4"/><text y="8" text-anchor="middle" font-size="23" font-weight="700" fill="#1d8a4e" font-family="Fredoka,sans-serif">W</text></g>`,
g:`<path d="M0 98h200" stroke="#0b2f55" stroke-width="5"/><g stroke="#0b2f55" stroke-width="4" stroke-linejoin="round"><path d="M22 86V50h34V34h18v16h10v36z" fill="#ffd43b"/><path d="M30 50V32h-6V24h20v8h-6v18" fill="#e8504a"/><rect x="92" y="54" width="42" height="32" rx="4" fill="#fff"/><rect x="142" y="54" width="42" height="32" rx="4" fill="#fff"/><path d="M84 78h8M134 78h8"/></g><g font-family="Fredoka,sans-serif" font-weight="700" font-size="17" fill="#1c6fc4" text-anchor="middle"><text x="113" y="76">the</text><text x="163" y="76">cat</text></g><g fill="#0b2f55"><circle cx="36" cy="92" r="8"/><circle cx="66" cy="92" r="8"/><circle cx="104" cy="92" r="7"/><circle cx="124" cy="92" r="7"/><circle cx="154" cy="92" r="7"/><circle cx="174" cy="92" r="7"/></g>`,
u:`<path d="M0 120L52 34l34 50 26-36 88 72z" fill="#b79cf0"/><path d="M52 34l-13 22 13-6 14 5z" fill="#fff"/><g font-family="Fredoka,sans-serif" font-weight="700" fill="#fff" stroke="#38207a" stroke-width="5" paint-order="stroke" stroke-linejoin="round"><text x="98" y="58" font-size="52">?</text><text x="134" y="72" font-size="56">!</text><text x="162" y="62" font-size="60">,</text></g>`,
c:`<path d="M0 120V70Q30 16 100 18t100 58v44z" fill="#4b6b73"/><path d="M58 120V84q4-36 42-36t42 36v36z" fill="#0a2b31"/><circle cx="100" cy="92" r="32" fill="#ffd43b" opacity=".28"/><g stroke="#0a2b31" stroke-width="3" stroke-linejoin="round"><path d="M100 84q-14-10-30-5v28q16-5 30 5 14-10 30-5V79q-16-5-30 5z" fill="#fff"/><path d="M100 84v28"/></g>`};
const art=r=>`<svg viewBox="0 0 200 120" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${ART[r]}</svg>`;
const ROBOT=`<svg class="e-robo" viewBox="0 0 120 92" aria-hidden="true"><path d="M60 6v12" stroke="#1a2340" stroke-width="4"/><circle class="lamp" cx="60" cy="7" r="6"/><rect x="26" y="18" width="68" height="46" rx="14" fill="#ced4da" stroke="#1a2340" stroke-width="4"/><circle class="eye" cx="46" cy="38" r="8"/><circle class="eye" cx="74" cy="38" r="8"/><path class="mouth" d="M46 53h28" stroke="#1a2340" stroke-width="4" stroke-linecap="round"/><path d="M12 92q0-22 48-22t48 22z" fill="#2d9cdb" stroke="#1a2340" stroke-width="4"/></svg>`;
const crown='<svg class="e-crown" viewBox="0 0 24 20" aria-label="Mastered"><path d="M2 5l5 5 5-8 5 8 5-5-2 13H4z" fill="#ffc93c" stroke="#a86f00" stroke-width="1.6" stroke-linejoin="round"/></svg>';
const lock='<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M7 11V8a5 5 0 0110 0v3" fill="none" stroke="#66708c" stroke-width="2.6"/><rect x="5" y="11" width="14" height="10" rx="3" fill="#66708c"/></svg>';
const st3=(n,c)=>`<span class="e-st">${[0,1,2].map(i=>M().star(i<n)).join('')}</span>`;
const small=()=>innerWidth<700;
function shell(html,c){document.body.dataset.sky=M().P().sky;M().show(`<div class="scr eng" lang="en-GB"${c?` style="--tc:${c}"`:''}>${html}</div>`)}
const topbar=(back,title,extra='')=>`<div class="bar"><button class="ico" id="e-back" aria-label="Back">${M().I.back}</button><h2>${h(title)}</h2><span class="sp"></span>${extra}<span class="chip">${M().I.coin}<b id="coins">${M().P().coins}</b></span></div>`;

/* ---- English home ---- */
/* how many questions, and how many right for 1, 2 and 3 stars */
const lq=l=>l.q||CFG.q,need=n=>[.6,.8,.9].map(x=>Math.ceil(x*n-1e-9));
function open(){S=null;hush();vload();const p=M().P();if(!p)return M().home();if(CFG.solo)return route(CFG.solo);const e=E(),pa=passed(),due=Object.values(e.rev).filter(r=>!r.due||r.due<=M().dstr()).length,rn=Object.keys(e.rev).length,tot=LV.reduce((s,l)=>s+stars(l.id),0),done=e.day===M().dstr();
 shell(topbar('','English',`<span class="chip">${M().star(1)}<b>${tot}</b></span>`)+
 `<p class="e-hi">Hi ${M().esc(p.name)}! Where shall we go?</p>
 <div class="e-places">${ROUTES.map(r=>{const R=routeLv(r.id),d=R.filter(l=>stars(l.id)).length,l=curLv(r.id);return`<button class="e-place" data-r="${r.id}" style="--tc:${r.c}"><span class="e-art">${art(r.id)}</span><span class="e-pt"><b>${r.n}</b><span class="d">${r.d}</span><span class="pbar"><i style="width:${d/R.length*100}%"></i></span><span class="nx">${d===R.length?'All done!':'Next: '+h(l.n)}</span></span></button>`}).join('')}</div>
 <div class="acts">
  <button class="act daily" id="e-day">${M().I.sun}<b>Today's quest</b><span>${done?'Done today! Play again for extra practice':'10 questions picked for you'}</span></button>
  <button class="act" id="e-boss"><span class="e-bi" aria-hidden="true">👑</span><b>Boss climb</b><span>${pa.length<3?'Finish 3 levels to open this':'Mix it all up and win crowns'}</span></button>
  <button class="act" id="e-rev">${M().I.brain}<b>Tricky ones</b><span>${rn?rn+' to practise'+(due?'':' later'):'Nothing tricky yet'}</span></button>
  <button class="act" id="e-prog"><span class="e-bi" aria-hidden="true">📊</span><b>My progress</b><span>${pa.length} of ${LV.length} levels · ${LV.filter(l=>mast(l.id)).length} crowns</span></button>
 </div>`);
 $('#e-back').onclick=()=>{hush();M().home()};
 M().app.querySelectorAll('.e-place').forEach(b=>b.onclick=()=>route(b.dataset.r));
 $('#e-day').onclick=daily;$('#e-boss').onclick=boss;$('#e-rev').onclick=tricky;$('#e-prog').onclick=progress}

/* ---- a route: a winding trail of levels ---- */
function route(r){S=null;hush();const T=ROUTES.find(x=>x.id===r),R=routeLv(r),c=curLv(r),p=M().P();
 const rows=[];let y0=-1,Y=20;const pos=[];R.forEach((l,i)=>{if(l.y!==y0){rows.push([Y,l.y]);Y+=62;y0=l.y}pos.push([50+27*Math.sin(i*1.15+.4),Y+40]);Y+=112});const H=Y+20;
 let path='';pos.forEach(([x,y],i)=>{const X=x*4;if(!i)path=`M${X} ${y}`;else{const[a,b]=pos[i-1];path+=` C${a*4} ${b+56} ${X} ${y-56} ${X} ${y}`}});
 shell(topbar('',T.n,`<span class="chip">${M().star(1)}<b>${R.reduce((s,l)=>s+stars(l.id),0)} / ${R.length*3}</b></span>`)+
 `<div class="e-route"><div class="card e-next"><span class="e-art">${art(r)}</span><span class="small">Your next level</span><h3>${h(c.n)}</h3><p class="small">${M().yr(c.y)} · ${c.kind||T.d}</p><button class="btn go" id="e-play">Play</button><button class="btn alt" id="e-learn">Learn it</button>${CFG.solo?`<button class="btn alt" id="e-rev">Tricky ones</button><button class="btn alt" id="e-boss">Boss climb</button><button class="link" id="e-prog">Progress and notes for grown-ups</button>`:''}</div>
 <div class="e-trail" style="height:${H}px"><svg viewBox="0 0 400 ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${path}" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" opacity=".45"/><path d="${path}" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="2 14" stroke-linecap="round"/></svg>
 ${rows.map(([y,yr])=>`<div class="e-year" style="top:${y}px">${M().yr(yr)}</div>`).join('')}
 ${R.map((l,i)=>{const[x,y]=pos[i],u=unlocked(l),s=stars(l.id);return`<button class="e-node${u?'':' lk'}${s?' dn':''}${l===c?' cur':''}" style="left:${x}%;top:${y}px" data-id="${l.id}" aria-label="${h(l.n)}, ${s} stars${u?'':', locked'}"><span class="b">${u?(mast(l.id)?crown:'')+`<span>${l.ic||i+1}</span>`:lock}</span><span class="n">${h(l.n)}${s?st3(s):''}</span></button>`}).join('')}</div></div>`,T.c);
 $('#e-back').onclick=CFG.solo?()=>{hush();M().home()}:open;$('#e-play').onclick=()=>enter(c);$('#e-learn').onclick=()=>lesson(c);if(CFG.solo){$('#e-rev').onclick=tricky;$('#e-boss').onclick=boss;$('#e-prog').onclick=progress}
 M().app.querySelectorAll('.e-node').forEach(b=>b.onclick=()=>pickLevel(BY[b.dataset.id]));
 const n=M().app.querySelector('.e-node.cur');if(n&&!small())setTimeout(()=>{const q=n.getBoundingClientRect();M().app.scrollTop+=Math.max(0,q.top-innerHeight*.55)},60)}
function pickLevel(l){const s=stars(l.id);
 if(!unlocked(l))return M().modal(`<h3>${h(l.n)} is locked</h3><p>Pass the level before it to open this one. Or try the jump test: get ${need(lq(l))[1]} out of ${lq(l)} and it opens straight away.</p>`,[{t:'Jump test',c:'go',f:()=>start(l,1)},{t:'Not now',c:'alt'}]);
 M().modal(`<h3>${h(l.n)}</h3><p>${M().yr(l.y)}</p><div class="bigstars">${[0,1,2].map(z=>M().star(z<s)).join('')}</div>${mast(l.id)?`<p>${crown} Mastered</p>`:''}<p class="small">${need(lq(l))[0]} out of ${lq(l)} gives 1 star, ${need(lq(l))[1]} gives 2 stars, ${need(lq(l))[2]===lq(l)?'all '+lq(l)+' gives':need(lq(l))[2]+' or more gives'} 3 stars. There is no timer, so take your time.</p>`,[{t:'Play',c:'go',f:()=>enter(l)},{t:'Learn it',c:'alt',f:()=>lesson(l)},{t:'Not now',c:'alt'}])}
/* first visit: the lesson comes first */
const enter=l=>stars(l.id)||E().seen[l.id]?start(l):lesson(l);
function lesson(l){const T=ROUTES.find(r=>r.id===l.r);hush();
 shell(topbar('',l.n)+`<div class="card e-les"><span class="e-tag">Learn it</span><p class="big">${md(l.les.t)}</p>${l.les.ex.length?`<div class="e-exs">${l.les.ex.map((x,i)=>`<${x[2]?'button':'div'} class="e-ex" data-i="${i}"><b>${md(x[0])}</b><span>${md(x[1])}</span>${x[2]?`<i class="spk">${M().I.spk}</i>`:''}</${x[2]?'button':'div'}>`).join('')}</div>`:''}<button class="btn go" id="e-go">Let's play</button></div>`,T.c);
 $('#e-back').onclick=()=>route(l.r);$('#e-go').onclick=()=>start(l);
 M().app.querySelectorAll('button.e-ex').forEach(b=>b.onclick=()=>say(l.les.ex[+b.dataset.i][2]));
 if(M().P().read||l.y<2)say(l.les.t)}

/* ---- choosing questions: unseen first, and a mix of games ---- */
function choose(l,n){const seen=E().seen[l.id]||[],age=k=>{const i=seen.indexOf(k);return i<0?-1:i};
 if(l.tids){/* reading: whole texts, least recently read first */const ts=mix(l.tids).sort((a,b)=>age(a)-age(b)).slice(0,l.per);remember(l,ts);return ts.flatMap(t=>l.items.filter(x=>x.tx===t).sort((a,b)=>a.ord-b.ord).slice(0,l.per>1?5:8))}
 const ty={};mix(l.items).sort((a,b)=>age(a.k)-age(b.k)).forEach(x=>(ty[x.ty]=ty[x.ty]||[]).push(x));
 const ks=mix(Object.keys(ty)),out=[],gs={};let i=0,g=0;while(out.length<n&&g++<400){const L=ty[ks[i++%ks.length]];if(!L.length)continue;let j=L.slice(0,8).findIndex(x=>!out.some(o=>o.k.split(':').pop()===x.k.split(':').pop())&&(gs[x.g]||0)<Math.max(2,n/3));if(j<0)j=0;const x=L.splice(j,1)[0];gs[x.g]=(gs[x.g]||0)+1;out.push(x)}
 remember(l,out.map(x=>x.k));return out}
function remember(l,ks){const e=E(),s=(e.seen[l.id]||[]).filter(k=>!ks.includes(k)).concat(ks);e.seen[l.id]=s.slice(-Math.min(60,Math.floor((l.tids?l.tids.length:l.items.length)*.7)))}
const make=(l,x)=>Object.assign(x.f(),{k:x.k,lv:l.id,g:x.g});
function start(l,jump){const T=ROUTES.find(r=>r.id===l.r);S={mode:'level',l,jump:!!jump,title:(jump?'Jump test · ':'')+l.n,c:T.c,qs:choose(l,lq(l)).map(x=>make(l,x)),back:()=>route(l.r)};save();quiz()}
function mixQs(n,src){const e=E(),qs=[],used=new Set(),add=q=>{if(q&&!used.has(q.k)){used.add(q.k);qs.push(q)}};
 const one=l=>{const L=l.items.filter(x=>!x.tx&&!used.has(x.k)),s=e.seen[l.id]||[],f=L.filter(x=>!s.includes(x.k));return L.length?make(l,pk(f.length?f:L)):null};
 return{qs,add,one}}
function daily(){const e=E(),y=M().P().year,td=M().dstr(),B=mixQs();Object.values(e.rev).filter(r=>!r.due||r.due<=td).sort((a,b)=>b.n-a.n).slice(0,3).forEach(r=>B.add(Object.assign({},r.q,{rv:1})));
 /* a trail that stops before the child's year has nothing new for them */
 const now=ROUTES.filter(r=>r.id!=='c'&&routeLv(r.id).some(l=>l.y>=y)).map(r=>curLv(r.id)),old=passed().filter(l=>!l.tids);let g=0;const seq=mix(now);
 while(B.qs.length<10&&g++<60)B.add(B.one(old.length&&g%3===0?pk(old):seq[g%seq.length]));
 S={mode:'daily',title:"Today's quest",c:'#e8590c',qs:mix(B.qs),back:open};quiz()}
function boss(){const pa=passed().filter(l=>!l.tids);if(passed().length<3||!pa.length)return M().modal('<h3>Boss climb</h3><p>Finish 3 levels first. Then the boss climb mixes them all together. Get a level right on two different climbs to win its crown.</p>',[{t:'OK'}]);
 const e=E(),B=mixQs(),L=mix(pa).sort((a,b)=>(mast(a.id)-mast(b.id)));let g=0;while(B.qs.length<10&&g++<60)B.add(B.one(L[g%Math.min(L.length,7)]));
 S={mode:'boss',title:'Boss climb',c:'#7b3ff2',qs:B.qs,back:open};quiz()}
function tricky(){const e=E(),r=Object.values(e.rev).sort((a,b)=>(a.due||'').localeCompare(b.due||'')||b.n-a.n).slice(0,10);if(!r.length)return M().modal('<h3>No tricky ones yet</h3><p>When a question catches you out, it comes here so you can practise it again until it sticks.</p>',[{t:'OK'}]);
 S={mode:'tricky',title:'Tricky ones',c:'#7b61ff',qs:r.map(x=>Object.assign({},x.q,{rv:1})),back:open};quiz()}

/* ---- the quiz ---- */
function quiz(){Object.assign(S,{n:0,res:[],score:0,extra:0,coins:0,fu:0,t0:Date.now(),total:S.qs.length});next()}
const auto=q=>{const l=BY[q.lv];return M().P().read||l&&l.y<2};
function bar(){const done=S.res;return`<div class="qtop"><button class="ico" id="e-quit" aria-label="Stop">${M().I.x}</button><div class="qtitle">${h(S.title)}</div><span class="chip">${M().I.coin}<b id="coins">${M().P().coins}</b></span></div>
 <div class="dots" role="img" aria-label="Question ${Math.min(S.total,done.length+1)} of ${S.total}">${Array.from({length:S.total},(_,i)=>`<i class="${done[i]!=null?(done[i]?'ok':'bad'):i===done.length&&!S.q.fu?'cur':''}"></i>`).join('')}</div>`}
const sentHide=q=>{if(!q.sent)return'';if(!q.hideIn)return`<p class="e-sent">${md(q.sent)}</p>`;const re=new RegExp('\\b'+q.hideIn.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b','i');return`<p class="e-sent">${gapHTML(q.sent.replace(re,'___'))}</p>`};
/* the story of a puzzle, shown before its question */
function lead(q){let o='';
 if(q.tell)o+=`<div class="e-tell">${q.tell.map(t=>`<p>${md(t)}</p>`).join('')}</div>`;
 if(q.lines)o+=`<div class="e-lines">${q.lines.map(t=>`<div>${gapHTML(t)}</div>`).join('')}</div>`;
 return o}
function stim(q){let o='';
 if(q.t==='build'&&BY[q.lv]&&BY[q.lv].y<2)o+=ROBOT;
 if(q.pics)o+=`<div class="e-pic">${q.pics.map(h).join(' ')}</div>`;else if(q.pic&&!(q.t==='build'&&BY[q.lv].y<2&&!q.pic))o+=`<div class="e-pic${q.word?' s':''}">${q.pic}</div>`;
 if(q.word)o+=`<div class="e-word${q.sm?' sm':''}">${h(q.word)}</div>`;
 if(q.gapw)o+=`<div class="e-word">${h(q.gapw).replace(/_/,'<span class="e-gap">&nbsp;</span>')}</div>`;
 if(q.joins)o+=`<div class="e-join">${q.joins.map(j=>`<span>${h(j)}</span>`).join('<i>+</i>')}</div>`;
 if(q.quote)o+=`<p class="e-quote">${gapHTML(q.quote)}</p>`;
 if(q.gap)o+=`<p class="e-quote">${gapHTML(q.gap)}</p>`;
 if(q.quote2)o+=`<p class="small">${md(q.quote2)}</p>`;
 return o+sentHide(q)}
function passage(q){const t=TX[q.tx];let n=0;return`<article class="card e-text" id="e-text"><header><span class="e-pic s">${t.pic}</span><h3>${h(t.title)}</h3><button class="say e-rd" id="e-read" aria-label="Read it to me">${M().I.spk}</button></header>${t.ps.map(p=>`<p>${p.map(s=>`<span class="sn" data-s="${n++}">${md(s)}</span>`).join(' ')}</p>`).join('')}</article>`}
function next(){hush();
 if(!S.q||!S.pend)S.i=(S.i==null?0:S.i+1);
 const q=S.pend||S.qs[S.i];S.pend=null;if(!q)return finish();
 S.q=q;S.lock=false;S.pick=q.t==='pun'?{}:[];S.miss=0;S.mark=(q.marks||[])[0];S.typed='';
 const speaks=q.say||(CFG.hear?[...(q.tell||[]),...(q.gap?gapSay(q.gap):[]),q.hs||q.ask]:null)||(!q.nosay&&(auto(q)||q.gap)?[q.ask]:null)||(q.nosay&&!q.read&&auto(q)?[q.ask]:null);q._s=speaks;
 shell(bar()+`<div class="e-q${q.tx?' two':''}">${q.tx?passage(q):''}<div class="e-m"><div class="qcard e-card" id="e-card">${speaks?`<button class="say" id="e-say" aria-label="Hear it again">${M().I.spk}</button>`:''}${q.fu?'<span class="e-tag">One more like that</span>':q.rv?'<span class="e-tag">You met this before</span>':''}${lead(q)}<h3 class="e-ask">${q.read?`<span class="e-word sm">${h(q.ask)}</span>`:md(q.ask)}</h3>${stim(q)}<div id="e-play"></div></div></div></div><div class="e-fb" id="e-fb" hidden></div>`,S.c);
 M().app.firstElementChild.classList.add('quiz');
 $('#e-quit').onclick=()=>M().modal('<h3>Stop here?</h3><p>This round won\'t count, but the coins you have earned are yours to keep.</p>',[{t:'Keep going',c:'go'},{t:'Stop',c:'red',f:()=>{const b=S.back;S=null;b()}}]);
 const sb=$('#e-say');if(sb)sb.onclick=()=>say(q._s);
 if(q.tx){$('#e-read').onclick=()=>readText(q);if(S.tx!==q.tx){S.tx=q.tx;S.scroll=0}else $('#e-text').scrollTop=S.scroll||0;$('#e-text').onscroll=()=>{if(S)S.scroll=$('#e-text').scrollTop}}
 draw();if(speaks&&(q.say||auto(q)))setTimeout(()=>{if(S&&S.q===q&&!S.lock)say(speaks)},250)}
function readText(q){if(S.reading){S.reading=0;hush();mk(-1);return}const all=TX[q.tx].ps.flat();S.reading=1;say(all,mk);
 function mk(n){document.querySelectorAll('.sn.rd').forEach(x=>x.classList.remove('rd'));if(n<0){if(S)S.reading=0;return}const s=$(`.sn[data-s="${n}"]`);if(s){s.classList.add('rd');const b=$('#e-text');if(b.scrollHeight>b.clientHeight+4)b.scrollTop=Math.max(0,s.offsetTop-b.clientHeight/3)}}}

/* ---- each game draws itself and reports with done(ok) ---- */
const NUMK=['12345','67890'];
const KEYS=['qwertyuiop','asdfghjkl',"zxcvbnm'"];
function draw(){const q=S.q,B=$('#e-play'),G={mc,build,type,order,ladder,tap,pun,match,do:doit,proof};G[q.t](q,B)}
const checkBtn=(on,t)=>`<button class="btn go e-check" id="e-check"${on?'':' disabled'}>${t||'Check'}</button>`;
function mc(q,B){const spk=q.ch.some(c=>c.s);B.innerHTML=`<div class="e-ch${q.long?' long':''}${q.ch.every(c=>c.e&&!c.t)?' e-ps':''}${q.big?' big':''}${q.two||q.ch.length===2?' two':''}${q.ch.length===3&&!q.long&&q.ch.every(c=>c.t.length<14)?' tri':''}">${q.ch.map((c,i)=>`<div class="cw"><button class="k ch" data-i="${i}"${c.e&&!c.t?` aria-label="picture ${i+1}"`:''}>${c.e?`<span class="em">${c.e}</span>`:''}${c.t?`<span>${md(c.t)}</span>`:''}</button>${c.s?`<button class="cs" data-s="${i}" aria-label="Hear this one">${M().I.spk}</button>`:''}</div>`).join('')}</div>`;
 B.querySelectorAll('.k').forEach(b=>b.onclick=()=>{if(S.lock)return;const i=+b.dataset.i;b.classList.add(i===q.a?'yes':'no');if(i!==q.a)B.querySelector(`[data-i="${q.a}"]`).classList.add('yes');fillGap(q,q.ch[q.a].t);done(i===q.a,q.no&&q.no[i])});
 if(spk)B.querySelectorAll('.cs').forEach(b=>b.onclick=e=>{e.stopPropagation();say(q.ch[+b.dataset.s].s)})}
function fillGap(q,t){const g=$('#e-card .e-gap');if(g&&t&&t!=='nothing'){g.textContent=q.hideIn&&!q.gapw&&!q.gap?q.hideIn:t;g.classList.add('full')}}
function tiles(q,B,vert,sep){const used=S.pick;B.innerHTML=`<div class="e-slots${vert?' v':''}${sep?' tr':''}">${q.a0.map((_,i)=>`<button class="e-slot${used[i]!=null?' f':''}" data-u="${i}" aria-label="${used[i]!=null?'Take back '+h(q.tiles[used[i]]):'Empty space'}">${used[i]!=null?h(q.tiles[used[i]]):'&nbsp;'}</button>`).join('')}</div><div class="e-tiles${vert?' v':''}">${q.tiles.map((t,i)=>`<button class="e-tile" data-t="${i}"${used.includes(i)?' disabled':''}>${h(t)}</button>`).join('')}</div>${checkBtn(used.length===q.a0.length)}`;
 B.querySelectorAll('.e-tile').forEach(b=>b.onclick=()=>{if(S.lock||S.pick.length>=q.a0.length)return;S.pick.push(+b.dataset.t);M().snd('tap');tiles(q,B,vert,sep)});
 B.querySelectorAll('.e-slot.f').forEach(b=>b.onclick=()=>{if(S.lock)return;S.pick.splice(+b.dataset.u,1);tiles(q,B,vert,sep)});
 $('#e-check').onclick=()=>{if(!S.lock)q.chk(S.pick.map(i=>q.tiles[i]),B)}}
const paint=(B,ok)=>B.querySelectorAll('.e-slot').forEach((s,i)=>s.classList.add(ok(i)?'yes':'no'));
function build(q,B){q.a0=q.a;q.chk=(v,B)=>{const ok=v.join('')===q.a.join('');paint(B,i=>ok||v[i]===q.a[i]);const r=$('.e-robo');if(r&&ok)r.classList.add('on');done(ok)};tiles(q,B)}
function order(q,B){q.a0=q.tiles;q.chk=(v,B)=>{const ok=q.a.includes(v.join(' '));const b=q.a[0];let pre='';paint(B,i=>{if(ok)return true;pre=(pre+' '+v[i]).trim();return b===pre||b.startsWith(pre+' ')});done(ok)};tiles(q,B,false,true)}
function ladder(q,B){q.a0=q.tiles;const up=!q.top;q.chk=(v,B)=>{const w=q.a[0].split(' > ');const ok=v.join()===w.join();paint(B,i=>v[i]===w[i]);done(ok)};tiles(q,B,true);if(up)B.firstElementChild.classList.add('up')}
function type(q,B){const f=()=>{B.innerHTML=`<div class="e-typed" aria-live="polite">${h(S.typed)||'&nbsp;'}<i></i></div><div class="e-kb${q.num?' num':''}">${(q.num?NUMK:KEYS).map((r,i)=>`<div>${r.split('').map(c=>`<button data-c="${c}">${c}</button>`).join('')}${i===(q.num?1:2)?`<button data-c="del" class="w" aria-label="Delete">${M().I.del}</button>`:''}</div>`).join('')}</div>${checkBtn(S.typed)}`;
  B.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>typeKey(b.dataset.c));$('#e-check').onclick=()=>typeKey('ok')};S.redraw=f;f()}
function typeKey(c){const q=S.q;if(S.lock||q.t!=='type')return;if(c==='del')S.typed=S.typed.slice(0,-1);else if(c==='ok'){if(!S.typed)return;const n=s=>s.toLowerCase().replace(/[’]/g,"'"),ok=n(S.typed)===n(q.a);const t=$('.e-typed');t.classList.add(ok?'yes':'no');fillGap(q,q.a);return done(ok,ok?'':q.num?`You wrote ${S.typed}.`:diff(S.typed,q.a))}else if(S.typed.length<(q.num?5:18))S.typed+=c;S.redraw()}
/* show where a spelling went wrong */
function diff(a,b){a=a.toLowerCase();const B=b.toLowerCase();let i=0;while(i<a.length&&i<B.length&&a[i]===B[i])i++;if(i===B.length)return`You added extra letters after *${b}*.`;let j=0;while(j<a.length-i&&j<B.length-i&&a[a.length-1-j]===B[B.length-1-j])j++;const mid=b.slice(i,b.length-j);return mid?`You wrote “${a}”. Look here: ${b.slice(0,i)}*${mid}*${b.slice(b.length-j)}.`:`You wrote “${a}”, which has a letter too many.`}
function tap(q,B){const many=q.a.length>1;const f=()=>{B.innerHTML=`<p class="e-toks">${q.words.map((w,i)=>`<button data-w="${i}" class="${S.pick.includes(i)?'on':''}">${h(q.capit&&S.pick.includes(i)?cap(w):w)}</button>`).join(' ')}</p>${many||q.capit?`<p class="small">${S.pick.length} picked</p>`:''}${checkBtn(S.pick.length)}`;
  B.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{if(S.lock)return;const i=+b.dataset.w;if(S.pick.includes(i))S.pick=S.pick.filter(x=>x!==i);else if(many)S.pick.push(i);else S.pick=[i];M().snd('tap');f()});
  $('#e-check').onclick=()=>{if(S.lock)return;const ok=S.pick.length===q.a.length&&q.a.every(i=>S.pick.includes(i));B.querySelectorAll('[data-w]').forEach((b,i)=>{b.classList.remove('on');if(q.a.includes(i)){b.classList.add('yes');if(q.capit)b.textContent=cap(q.words[i])}else if(S.pick.includes(i)){b.classList.add('no')}});const mi=q.a.filter(i=>!S.pick.includes(i)).length;done(ok,!ok&&many&&mi&&mi<q.a.length?`You missed ${mi}.`:'')}};f()}
function pun(q,B){const f=()=>{const g=i=>{const m=S.pick[i];return`<button class="e-g${m?' f':''}" data-g="${i}" aria-label="Gap ${i+1}${m?': '+m:''}">${m?h(m):''}</button>`};
  B.innerHTML=(q.marks.length>1?`<div class="e-marks">${q.marks.map(m=>`<button data-m="${h(m)}" class="${m===S.mark?'on':''}">${h(m)}</button>`).join('')}</div>`:`<p class="small">Tap a gap to drop in the <b class="e-mk">${h(q.marks[0])}</b></p>`)+`<p class="e-toks pn">${q.words.map((w,i)=>{const n=q.words.length-1,t=g(i)+`<span>${h(w)}</span>`;return i===n?`<span class="e-nb">${t}${g(n+1)}</span>`:t}).join('')}</p>${checkBtn(Object.keys(S.pick).length)}`;
  B.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{if(!S.lock){S.mark=b.dataset.m;f()}});
  B.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{if(S.lock)return;const i=b.dataset.g;if(S.pick[i]===S.mark)delete S.pick[i];else{if(Object.keys(q.a).length===1)S.pick={};S.pick[i]=S.mark;if(q.marks.length>1){const left=q.marks.filter(m=>!Object.values(S.pick).includes(m));if(left.length)S.mark=left[0]}}M().snd('tap');f()});
  $('#e-check').onclick=()=>{if(S.lock)return;const A=q.a,P=S.pick,ok=Object.keys(A).length===Object.keys(P).length&&Object.keys(A).every(k=>P[k]===A[k]);
   B.querySelectorAll('[data-g]').forEach(b=>{const k=b.dataset.g;b.classList.remove('f');if(A[k]){b.textContent=A[k];b.classList.add('yes')}else if(P[k]){b.textContent=P[k];b.classList.add('no')}});done(ok)}};f()}
function match(q,B){const got=S.pick;let sel=null;const f=()=>{B.innerHTML=`<div class="e-match"><div>${q.pairs.map((p,i)=>`<button data-l="${i}" class="${got.includes(i)?'yes':sel===i?'on':''}"${got.includes(i)?' disabled':''}>${h(p[0])}</button>`).join('')}</div><div>${q.order.map(i=>`<button data-r="${i}" class="${got.includes(i)?'yes':''}"${got.includes(i)?' disabled':''}>${h(q.pairs[i][1])}</button>`).join('')}</div></div>`;
  B.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{if(S.lock)return;sel=+b.dataset.l;M().snd('tap');f()});
  B.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{if(S.lock)return;const r=+b.dataset.r;if(sel==null){b.classList.add('shake');setTimeout(()=>b.classList.remove('shake'),400);return}
   if(r===sel){got.push(r);sel=null;M().snd('coin');f();if(got.length===q.pairs.length)done(S.miss<2,S.miss>=2?'You found them all, but it took a few tries.':'')}else{S.miss++;M().snd('bad');b.classList.add('no','shake');setTimeout(()=>b.classList.remove('no','shake'),450)}})};f()}
function doit(q,B){B.innerHTML=`<div class="e-scene">${q.objs.map((o,i)=>`<button data-o="${i}" class="${o[3]}" style="left:${o[1]}%;top:${o[2]}%" aria-label="${o[0]}">${o[0]}</button>`).join('')}</div>`;
 B.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{if(S.lock)return;const i=+b.dataset.o,w=q.seq[S.pick.length];if(i===w){S.pick.push(i);b.classList.add('yes');b.dataset.n=S.pick.length;M().snd('tap');if(S.pick.length===q.seq.length)done(true)}else{b.classList.add('no');q.seq.forEach((x,n)=>{const y=B.querySelector(`[data-o="${x}"]`);y.classList.add('yes');y.dataset.n=n+1});done(false,S.pick.length||q.seq.includes(i)?'Check the order: do the first thing first.':'')}})}
function proof(q,B){B.innerHTML=`<p class="small">Tap a sentence in the text, then check.</p>${checkBtn(0)}`;const T=$('#e-text');T.classList.add('pf');T.querySelectorAll('.sn').forEach(s=>{s.tabIndex=0;s.setAttribute('role','button');s.onclick=()=>{if(S.lock)return;T.querySelectorAll('.sn').forEach(x=>x.classList.remove('on'));s.classList.add('on');S.pick=[+s.dataset.s];$('#e-check').disabled=false};s.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();s.click()}}});
 $('#e-check').onclick=()=>{if(S.lock||!S.pick.length)return;const ok=S.pick[0]===q.a;const y=T.querySelector(`[data-s="${q.a}"]`);if(!ok)T.querySelector(`[data-s="${S.pick[0]}"]`).classList.add('no');y.classList.add('yes');if(!ok)y.scrollIntoView({block:'nearest'});done(ok)}}

/* ---- marking and feedback ---- */
/* said aloud as well as shown, so every line here needs a voice clip (inventory.js lists them) */
const GOOD=['Well done!','Brilliant!','Super work!','You got it!','Amazing!','Spot on!','Great thinking!','Wonderful!',"That's right!",'Excellent!','Fantastic!','Nice work!'],
 OOPS=['Not quite. Good try!','Nearly! Keep going.','Good try. Have a look at this.','Not this time. You are learning!','So close! Nice try.','Not quite. You can do it!'],
 ENDS=['You jumped ahead!','Not yet! Keep practising.','Superstar!','Level complete!','So close! Try again soon.','Quest complete!','You beat the boss climb!','Good practice!'];
let lastSaid='';
const fresh=a=>lastSaid=pk(a.filter(x=>x!==lastSaid));
/* spoken praise is quiet only when both sounds and reading aloud are off */
const cheer=(t,rest)=>[...(M().P().sound===false&&!M().P().read?[]:[t]),...(rest?['~',...[].concat(rest)]:[])]
const ansText=q=>({mc:()=>q.ch[q.a].t||'',build:()=>q.a.join(''),type:()=>q.a,order:()=>q.a[0],ladder:()=>q.a[0].replace(/ > /g,' → '),tap:()=>q.a.map(i=>q.capit?cap(q.words[i]):q.words[i].replace(/[.,!?]$/,'')).join(', '),pun:()=>{let o='';for(let i=0;i<=q.words.length;i++){const m=q.a[i],op=m&&/[“(]/.test(m),w=q.words[i];if(m&&!op)o+=(m==='–'?' ':'')+m;if(w!=null)o+=(w[0]==='\u2060'||!i?'':' ')+(op?m:'')+w.replace('\u2060','')}return o}}[q.t]||(()=>''))();
function done(ok,note){const q=S.q,e=E(),l=BY[q.lv];S.lock=true;hush();$('#e-card').classList.add('lockd');
 const first=!q.fu;if(first){S.res.push(ok);if(ok)S.score++}
 const s=e.stat[q.lv]=e.stat[q.lv]||{n:0,ok:0};s.n++;if(ok)s.ok++;
 if(ok){M().snd('ok');S.coins+=q.fu?1:2;if(q.rv)fixed(q)}else{M().snd('bad');miss(q);
  /* ask a different question on the same point straight away */
  if(first&&S.fu<4&&!q.tx&&l&&!S.jump){const c=l.items.filter(x=>x.g===q.g&&x.k!==q.k&&!S.qs.some(z=>z.k===x.k)),c2=c.length?c:l.items.filter(x=>x.ty===q.k.split('|')[1].split(':')[0]&&x.k!==q.k&&!S.qs.some(z=>z.k===x.k));if(c2.length){S.pend=Object.assign(make(l,pk(c2)),{fu:1});S.fu++}}}
 if(S.mode==='boss'&&first&&l){if(ok){const was=mast(l.id),up=S.up=S.up||{};/* one step per climb, so a crown always takes two climbs */if(!up[l.id]){up[l.id]=1;e.boss[l.id]=Math.min(2,(e.boss[l.id]||0)+1)}if(!was&&mast(l.id))(S.crowns=S.crowns||[]).push(l.n)}else if(!mast(l.id)){e.boss[l.id]=0;(S.up=S.up||{})[l.id]=1}}
 save();
 const msg=fresh(ok?GOOD:OOPS),at=ansText(q),F=$('#e-fb');F.className='e-fb '+(ok?'good':'bad');F.hidden=false;const last=!S.pend&&S.i>=S.qs.length-1;
 F.innerHTML=`<div class="in"><h3>${msg}</h3>${!ok&&note?`<p>${md(note)}</p>`:''}${!ok&&at?`<p>The answer is <b>${h(plain(at))}</b></p>`:''}<p class="why"><b>Why?</b> ${md(q.why)}</p><button class="btn go" id="e-nx">${last?'Finish':'Next'}</button></div>`;
 $('#e-nx').onclick=()=>next();$('#e-nx').focus({preventScroll:true});
 const c=$('.dots');if(c&&first){const d=c.children[S.res.length-1];if(d)d.className=ok?'ok':'bad'}
 const wrap=M().app.firstElementChild;wrap.style.paddingBottom=F.offsetHeight+24+'px';
 const out=q.after||(q.repAfter||q.repAuto||(q.rep&&!ok))&&q.rep;const tell=!ok&&l&&(CFG.hear?M().P().read&&l.y<3:l.y<2&&/[wguc]/.test(l.r))?[...(out?[].concat(out,'~'):[]),...[].concat(q.whySay||q.why)]:out;const all=cheer(msg,tell);if(all.length)setTimeout(()=>{if(S&&S.q===q)say(all)},350)}
function miss(q){const e=E(),c=Object.assign({},q);['fu','rv','_s','a0','chk'].forEach(k=>delete c[k]);if(c.tx)return;const o=e.rev[q.k];e.rev[q.k]={q:c,n:2,due:M().dstr(),m:(o?o.m:0)+1};const ks=Object.keys(e.rev);if(ks.length>40)delete e.rev[ks.find(k=>k!==q.k)]}
/* spaced review: right once, see it in 2 days; right again, it is fixed */
function fixed(q){const e=E(),r=e.rev[q.k];if(!r)return;if(--r.n<=0){delete e.rev[q.k];S.fixed=(S.fixed||0)+1}else r.due=addDays(2)}

function finish(){const p=M().P(),e=E(),l=S.l,n=S.total,sc=S.score,pc=sc/n;let st=0,opened='',bonus=0;const s=S;
 if(s.mode==='level'){st=pc>=.9?3:pc>=.8?2:pc>=.6?1:0;if(s.jump&&st<2)st=0;const was=stars(l.id);
  const R=routeLv(l.r),nx=R[R.indexOf(l)+1],wasU=nx&&unlocked(nx);if(s.jump&&st)e.open[l.id]=1;if(st>was)e.st[l.id]=st;bonus=st*3+Math.max(0,st-was)*4;if(nx&&!wasU&&unlocked(nx))opened=nx.n}
 else{bonus=Math.round(pc*8);if(s.mode==='daily'){if(e.day!==M().dstr())bonus+=8;e.day=M().dstr();M().markDay(p)}}
 const coins=s.coins+bonus;M().addCoins(coins);e.log.unshift({d:Date.now(),m:s.mode,l:l?l.id:'',s:sc,n,st});e.log=e.log.slice(0,40);save();
 const good=s.mode==='level'?st>0:pc>=.6,H=ENDS[s.mode==='level'?(s.jump?(st?0:1):st===3?2:st?3:4):s.mode==='daily'?5:s.mode==='boss'?6:7];
 const tip=s.mode!=='level'?'':s.jump?(st?`${h(l.n)} is open.`:`Get ${need(n)[1]} out of ${n} to jump ahead.`):st===3?'':st===2?`Get ${need(n)[2]} right for 3 stars.`:st===1?`Get ${need(n)[1]} right for 2 stars.`:`Get ${need(n)[0]} out of ${n} to pass. Look at the lesson, then try again.`;
 S=null;const R=l&&routeLv(l.r),nx=l&&R[R.indexOf(l)+1],can=nx&&unlocked(nx)&&st;
 shell(`<div class="res"><div class="card"><div class="resav">${M().avH(p.avatar)}</div><h2>${H}</h2>${s.mode==='level'?`<div class="bigstars">${[0,1,2].map(z=>`<span class="${z<st?'on':''}" style="animation-delay:${.2+z*.25}s">${M().star(z<st)}</span>`).join('').replace(/class="i"/g,'')}</div>`:''}<div class="score">${sc} / ${n}</div>${tip?`<p>${tip}</p>`:''}
 <div class="gains"><div class="gain"><span class="e">🪙</span><b>+${coins} coins</b></div>${opened?`<div class="gain"><span class="e">🗝️</span><b>${h(opened)}</b><span class="small">New level open</span></div>`:''}${(s.crowns||[]).map(c=>`<div class="gain"><span class="e">👑</span><b>${h(c)}</b><span class="small">Mastered</span></div>`).join('')}${s.fixed?`<div class="gain"><span class="e">🧠</span><b>${s.fixed} fixed</b><span class="small">Tricky ones</span></div>`:''}</div>
 ${sc<n&&!(l&&l.tids)?'<p class="small">The ones you missed are saved in Tricky ones.</p>':''}
 <div class="rbtns">${can?`<button class="btn go" id="e-n">Next: ${h(nx.n)}</button>`:''}<button class="btn ${can?'alt':'go'}" id="e-a">Play again</button>${s.mode==='level'&&!st?'<button class="btn alt" id="e-l">Learn it</button>':''}<button class="btn alt" id="e-m">${s.mode==='level'?CFG.solo?CFG.backN:'Back to the trail':CFG.backN}</button></div></div></div>`,s.c);
 const on=(i,f)=>{const b=$(i);if(b)b.onclick=f};on('#e-n',()=>enter(nx));on('#e-a',()=>({level:()=>start(l,s.jump&&!st),daily,boss,tricky})[s.mode]());on('#e-l',()=>lesson(l));on('#e-m',s.back);
 setTimeout(()=>{if(!S&&$('.res')&&$('.eng')){const c=cheer(H);if(c.length)say(c)}},good?900:300);
 if(good){M().snd('win');if(st===3||s.mode!=='level')M().confetti()}}

/* ---- progress, for children and grown-ups ---- */
function progress(){const e=E(),acc=R=>{const t=R.reduce((a,l)=>{const s=e.stat[l.id];return s?[a[0]+s.n,a[1]+s.ok]:a},[0,0]);return t[0]?Math.round(t[1]/t[0]*100):null};
 const weak=LV.filter(l=>{const s=e.stat[l.id];return s&&s.n>=8&&s.ok/s.n<.7}).slice(0,6),tr=Object.values(e.rev).sort((a,b)=>b.m-a.m).slice(0,12);
 const lab=r=>{const q=r.q,a=ansText(q);return a&&a.length<28?a:BY[q.lv]?BY[q.lv].n:''};
 shell(topbar('',CFG.title)+`<div class="card sec"><h3>By place</h3>${ROUTES.map(r=>{const R=routeLv(r.id),d=R.filter(l=>stars(l.id)).length,a=acc(R);return`<div class="prow" style="--tc:${r.c}"><b>${r.n}</b><span class="bt"><i style="width:${d/R.length*100}%"></i></span><span class="small">${d}/${R.length}${a!=null?` · ${a}%`:''}</span></div>`}).join('')}<p class="small">Levels passed, then how many answers were right.</p></div>
 <div class="card sec"><h3>Worth another look</h3>${weak.length?`<div class="rbtns">${weak.map(l=>`<button class="btn alt" data-id="${l.id}">${h(l.n)}</button>`).join('')}</div>`:'<p>Nothing needs extra work just now.</p>'}</div>
 <div class="card sec"><h3>Tricky ones being practised</h3>${tr.length?`<div class="tricks">${uniq(tr.map(lab)).filter(Boolean).map(x=>`<span>${h(x)}</span>`).join('')}</div>`:'<p>None yet.</p>'}</div>
 <div class="card sec"><h3>For grown-ups</h3>${CFG.note}</div>`);
 $('#e-back').onclick=open;M().app.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>pickLevel(BY[b.dataset.id]))}

/* a real keyboard works too */
document.addEventListener('keydown',ev=>{if(!S||!S.q||!$('#modal').hidden||!$('.eng'))return;if(S.lock)return;const q=S.q;
 if(q.t==='type'){if((q.num?/^\d$/:/^[a-z']$/i).test(ev.key)&&!ev.metaKey&&!ev.ctrlKey){typeKey(ev.key.toLowerCase());ev.preventDefault()}else if(ev.key==='Backspace'){typeKey('del');ev.preventDefault()}else if(ev.key==='Enter'){typeKey('ok');ev.preventDefault()}}
 else if(q.t==='mc'&&/^[1-5]$/.test(ev.key)){const b=document.querySelector(`#e-play [data-i="${ev.key-1}"]`);if(b)b.click()}});
/* for testing: play one question straight away */
function ask(id,k){const l=BY[id],x=l.items.find(i=>i.k===k);S={mode:'level',l,title:l.n,c:ROUTES.find(r=>r.id===l.r).c,qs:[make(l,x)],back:()=>route(l.r)};quiz()}
window[CFG.name]={open,sub:p=>{const d=(p[CFG.key]||{}).st||{},n=LV.filter(l=>d[l.id]).length;return n?`${n} of ${LV.length} levels done`:'Puzzles, words and stories, one step at a time'},_ask:ask,route,levels:LV,texts:TX,_q:()=>S&&S.q,_vkey:vkey,_vtxt:vtxt,_said:[...GOOD,...OOPS,...ENDS]};
})();
