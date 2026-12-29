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
