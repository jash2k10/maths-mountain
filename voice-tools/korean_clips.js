// List only the Korean clips the game needs and voice/index.json does not have yet.
// usage: node korean_clips.js harness_app.js samplesPerLevel ../docs/voice/index.json jobs.json
// Whole sentences keep their punctuation in "text", so questions are read as questions.
const fs=require('fs'),path=require('path'),SP=require(path.join(__dirname,'speechseg.js'));
const stub=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'':stub,apply:()=>stub,construct:()=>stub,set:()=>true});
Object.assign(globalThis,{document:stub,localStorage:{getItem:()=>null,setItem(){}},matchMedia:()=>({matches:false}),addEventListener(){},location:{protocol:'file:'},innerWidth:1024,innerHeight:768,devicePixelRatio:1});
eval(fs.readFileSync(process.argv[2],'utf8'));
const have=new Set(JSON.parse(fs.readFileSync(process.argv[4])).keys),need=new Map();
const say=x=>{const t=String(x).replace(/[“”"]/g,'').trim(),k='k:'+t.replace(/[.,!?~·]+$/,'');
 if(have.has(k)||need.has(k))return;
 if(/(더하기|빼기|곱하기)/.test(t)&&SP.spKO(t,x=>have.has(x)).every(p=>p==='_'||have.has(p)))return; // sums can be read piece by piece
 need.set(k,t)};
T.TOP.kor.L.forEach((l,i)=>{for(let n=0;n<+process.argv[3];n++){const q=T.genQ('kor',i);q.say.forEach(x=>say(x[0]));say(q.ko);
 ((q.p||'')+(q.h||'')+(q.w||'')).replace(/data-ko="([^"]+)"/g,(_,k)=>{say(k);return''})}});
const files=new Map([...have].map(k=>[SP.spFile(k),k]));
for(const k of need.keys()){const f=SP.spFile(k);if(files.has(f))throw new Error('file name clash '+k);files.set(f,k)}
fs.writeFileSync(process.argv[5],JSON.stringify([...need].map(([key,text])=>({key,text,lang:'ko',file:SP.spFile(key)}))));
console.log(need.size+' new clips: '+[...need.values()].join(' | '));
