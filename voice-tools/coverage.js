const fs=require('fs'),SP=require('./speechseg.js');
const stub=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'':stub,apply:()=>stub,construct:()=>stub,set:()=>true});
Object.assign(globalThis,{document:stub,localStorage:{getItem:()=>null,setItem(){}},matchMedia:()=>({matches:false}),addEventListener(){},location:{protocol:'file:'},innerWidth:1024,innerHeight:768,devicePixelRatio:1});
eval(fs.readFileSync(process.argv[2],'utf8'));SP.spSetNames(T.NAMES);
const have=new Set(require('./jobs.json').map(j=>j.key)),has=k=>have.has(k);
let tot=0,miss=0;const missed=new Map();
const test=parts=>{tot++;let bad=null;parts.forEach(([x,l])=>{if(!x)return;(l==='ko-KR'?SP.spKO(x,has):SP.spEN(x)).forEach(k=>{if(k!=='_'&&k!=='.'&&!have.has(k))bad=k})});if(bad){miss++;missed.set(bad,(missed.get(bad)||0)+1)}};
const P=st=>typeof st==='string'?[[st,'en-GB']]:st;
for(const t of T.TKEYS){if(t==='mix')continue;T.TOP[t].L.forEach((l,i)=>{for(let k=0;k<+process.argv[3];k++){const q=T.genQ(t,i);test(P(T.sayText(q)));if(q.ko)test([[q.ko,'ko-KR']]);const w=T.whyOf(q);if(w&&!q.ko)test([[T.tag(w),'en-GB']])}})}
console.log(`utterances ${tot}, would fall back to device voice: ${miss} (${(100*miss/tot).toFixed(3)}%)`);console.log([...missed].slice(0,10));
