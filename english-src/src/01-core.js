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
