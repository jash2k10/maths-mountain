// Quests only: lists the clips the quests still need and writes quest_jobs.json for gen_clips.py.
// usage: node quest_clips.js ../docs [show]
const fs=require('fs');const D=process.argv[2]||'../docs';const html=fs.readFileSync(D+'/index.html','utf8');
const a=html.indexOf('var SP_SMALL'),b=html.indexOf('/* Korean phrase -> clip keys */'),c=html.indexOf('/* text to record for a key */'),d=html.indexOf('/* ---------- the game',c);
if(a<0||b<0||c<0||d<0)throw new Error('voice code moved');
(0,eval)(html.slice(a,b)+html.slice(c,d));
const names=html.match(/const NAMES=(\[[^\]]*\])/)[1];spSetNames(eval(names));
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[Math.floor(Math.random()*a.length)],shuf=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
const fmt=n=>Math.abs(n)>=1000&&Number.isInteger(n)?n.toLocaleString('en-GB'):String(n),fmtS=v=>v<0?'−'+fmt(-v):fmt(v);
global.window={MM:{$:()=>null,R,pick,shuf,esc:x=>x,F:(a,b)=>`${a}/${b}`,fmt,fmtS,app:{},I:{}}};global.addEventListener=()=>{};
eval(fs.readFileSync(D+'/quests.js','utf8'));const T=window.Quests.test,S=new Set();
for(const q of T.QUESTS){S.add(q.say);S.add(q.end);for(const s of q.sc){S.add(s.s);if(s.v){S.add(s.v+'. Choose fractions that make one whole.');S.add(s.v+'. Choose numbers that make exactly 25.')}}}
S.add('Too much! Tap one to take it out.');
T.GOOD.concat(T.NEAR).forEach(t=>S.add(t));S.add('You found it!');S.add('Not quite. Here is a clue.');S.add("Good try! Let's see how it works.");
for(let y=0;y<=6;y++)for(let k=0;k<6000;k++){S.add(T.stepSet(y).rule);
 const f=T.fuelSet(y);S.add(`${f.its[0].t} + ${f.its[1].t} = ${f.tt==='1 whole'?1:f.tt}.`);
 const d=T.doorSet(y);d.cl.forEach(c=>{S.add(c.t);d.all.forEach(n=>S.add(c.f(n)?`${c.y(n)} It fits the clue, so keep it open.`:c.x(n)))});S.add(`You found it! Only ${d.x} fits every clue.`);
 const c=T.catchSet(y);S.add(c.rule);S.add(c.make(true).why);S.add(c.make(false).why);const g=T.digSet(y);S.add(g.clue);S.add(g.why)}
const have=new Set(JSON.parse(fs.readFileSync(D+'/voice/index.json')).keys),need=new Map();
for(const t of S)for(const k of spEN(T.spoken(t)))if(k!=='_'&&k!=='.'&&!have.has(k)&&!need.has(k))need.set(k,t);
fs.writeFileSync('quest_jobs.json',JSON.stringify([...need.keys()].map(k=>({key:k,text:spText(k),lang:'en',file:spFile(k)}))));
console.log(S.size,'sentences;',need.size,'clips to record');for(const[k,t]of need)process.argv[3]&&console.log(k,'  <-',t);
