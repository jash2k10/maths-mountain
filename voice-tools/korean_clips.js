// List only the Korean clips the game needs and voice/index.json does not have yet.
// usage: node korean_clips.js harness_app.js samplesPerLevel ../docs/voice/index.json jobs.json
// Whole sentences keep their punctuation in "text", so questions are read as questions.
const fs=require('fs'),path=require('path'),SP=require(path.join(__dirname,'speechseg.js'));
const stub=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'':stub,apply:()=>stub,construct:()=>stub,set:()=>true});
Object.assign(globalThis,{document:stub,localStorage:{getItem:()=>null,setItem(){}},matchMedia:()=>({matches:false}),addEventListener(){},location:{protocol:'file:'},innerWidth:1024,innerHeight:768,devicePixelRatio:1});
eval(fs.readFileSync(process.argv[2],'utf8'));
// a clip counts as recorded only if its file is there: praise recorded again has a new file name
const have=new Set(JSON.parse(fs.readFileSync(process.argv[4])).keys.filter(k=>fs.existsSync(path.join(path.dirname(process.argv[4]),SP.spFile(k)+'.m4a')))),need=new Map();
const say=x=>{const t=String(x).replace(/[“”"]/g,'').trim(),k='k:'+t.replace(/[.,!?~·]+$/,'');if(!have.has(k)&&!need.has(k))need.set(k,t)};
T.koLines().forEach(say);say('안녕하세요! 저는 범이예요. 우리 같이 놀아요!');
T.TOP.kor.L.forEach((l,i)=>{const n=+process.argv[3]*(l[0]==='말로 하는 계산'?10:1);for(let k=0;k<n;k++){const q=T.genQ('kor',i);q.say.forEach(x=>say(x[0]));say(q.ko);
 ((q.p||'')+(q.h||'')+(q.w||'')).replace(/data-ko="([^"]+)"/g,(_,z)=>{say(z);return''})}});
const praise=new Set([...T.PRAISE_K,...Object.values(T.RUN_K),...T.KEND,T.KL.wrote,T.KL.isl,T.KL.all,T.KL.crossed,T.KL.ordered,T.KL.end]);
const files=new Map([...have].map(k=>[SP.spFile(k),k]));
for(const k of need.keys()){const f=SP.spFile(k);if(files.has(f))throw new Error('file name clash '+k);files.set(f,k)}
fs.writeFileSync(process.argv[5],JSON.stringify([...need].map(([key,text])=>({key,text,lang:'ko',file:SP.spFile(key),...(praise.has(text)?{lively:true}:{})}))));
console.log(need.size+' new clips');
