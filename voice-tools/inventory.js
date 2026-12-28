// Collect every clip the game needs by running all question makers many times.
// usage: node inventory.js harness_app.js samplesPerLevel jobs.json
const fs=require('fs'),path=require('path');
const SP=require(path.join(__dirname,'speechseg.js'));
const stub=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'':stub,apply:()=>stub,construct:()=>stub,set:()=>true});
Object.assign(globalThis,{document:stub,localStorage:{getItem:()=>null,setItem(){}},matchMedia:()=>({matches:false}),addEventListener(){},location:{protocol:'file:'},innerWidth:1024,innerHeight:768,devicePixelRatio:1});
eval(fs.readFileSync(process.argv[2],'utf8'));
SP.spSetNames(T.NAMES);
const N=+process.argv[3]||300,keys=new Map(),add=(k,lang)=>{if(k!=='_'&&k!=='.'&&!keys.has(k))keys.set(k,lang)};
const say=(x,lang)=>{if(!x)return;if(lang==='ko-KR'){const t=String(x).replace(/[“”"]/g,'').trim().replace(/[.,!?~·]+$/,'');if(/\s/.test(t))add('k:'+t,'ko');SP.spKO(x,null).forEach(k=>add(k,k[0]==='k'?'ko':'en'))}else SP.spEN(x).forEach(k=>add(k,'en'))};
const speakAll=st=>(typeof st==='string'?[[st,'en-GB']]:st).forEach(([x,l])=>say(x,l));
// fixed lines spoken outside questions
speakAll('Well done! 8 plus 5 makes 13, because 8 needs 2 more to make 10.');speakAll([['안녕하세요! 하나, 둘, 셋. 사과, 고양이.','ko-KR']]);
for(const t of T.TKEYS){if(t==='mix')continue;T.TOP[t].L.forEach((l,i)=>{
 for(let k=0;k<N;k++){const q=T.genQ(t,i);speakAll(T.sayText(q));
  if(q.ko)say(q.ko,'ko-KR');const w=T.whyOf(q);if(w&&!q.ko)say(T.tag(w),'en-GB');
  (String(q.p||'')+(q.h||'')+(q.w||'')+(q.o||[]).join(' ')).replace(/data-ko="([^"]+)"/g,(_,k2)=>{say(k2,'ko-KR');return''})}})}
for(let n=0;n<=100;n++){add('n:'+n,'en');}for(let n=2;n<=12;n++)add('s:'+n,'en');[20,25,50,100].forEach(n=>add('s:'+n,'en'));
for(let h=1;h<=9;h++){add('h:'+h,'en');add('h:'+h+'a','en')}['w:point','w:thousand','w:thousand and','w:million','w:million and'].forEach(k=>add(k,'en'));
const all=[...keys.entries()];
const files=new Map();for(const [k] of all){const f=SP.spFile(k);if(files.has(f)&&files.get(f)!==k)throw new Error('hash clash '+k+' / '+files.get(f));files.set(f,k)}
const count=c=>all.filter(([k])=>k[0]===c).length,chars=all.reduce((s,[k])=>s+SP.spText(k).length,0);
console.log(`samples/level ${N}: ${all.length} clips, ${chars} chars | phrases ${count('p')} korean ${count('k')} numbers ${count('n')+count('h')+count('w')+count('s')}`);
if(process.argv[4])fs.writeFileSync(process.argv[4],JSON.stringify(all.map(([k,lang])=>({key:k,text:SP.spText(k),lang,file:SP.spFile(k)}))));
