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
