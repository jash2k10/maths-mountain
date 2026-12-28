// Lists every phrase the English side can say aloud, with its clip name. node inventory.js out.json
const fs=require('fs');const noop=()=>{};global.window={MM:{}};global.document={addEventListener:noop,querySelector:noop};global.location={protocol:'file:'};
eval(fs.readFileSync(__dirname+'/../docs/english.js','utf8'));const E=window.English,out=new Map(),lv={};
const add=(t,l)=>{if(!t||t==='~')return;const v=E._vtxt(t);if(!/[A-Za-z0-9]/.test(v))return;const k=E._vkey(t);if(!out.has(k)){out.set(k,v);lv[l]=(lv[l]||0)+v.length}};
for(const l of E.levels){add(l.les.t,'lesson');l.les.ex.forEach(x=>add(x[2],'lesson'));for(const x of l.items)for(let r=0;r<14;r++){const q=x.f();
 [].concat(q.say||[],q.rep||[],q.after||[]).forEach(t=>add(t,l.id));if(!q.read)add(q.ask,'ask');(q.ch||[]).forEach(c=>add(c.s,l.id));if(l.y<2&&/[wguc]/.test(l.r))[].concat(q.whySay||q.why).forEach(t=>add(t,'why'));if(['say','rep'].every(k=>!q[k])&&!q.s&&r>3)break}}
E._said.forEach(t=>add(t,'praise'));
for(const t in E.texts)E.texts[t].ps.flat().forEach(s=>add(s,'text'));
const jobs=[...out].map(([k,t])=>({k,t}));fs.writeFileSync(process.argv[2],JSON.stringify(jobs));
console.log(jobs.length,'clips',jobs.reduce((s,j)=>s+j.t.length,0),'chars',JSON.stringify(lv));
