/* Maths Mountain: the English side.
   Built from english-src/*.js by english-src/build.sh. Edit the parts, not docs/english.js.
   Talks to the main game only through window.MM. Progress lives in profile.eng, keyed by
   level id, so levels can be added or moved later without losing anyone's stars. */
(function(){
'use strict';
const LV=[],BY={};
const ROUTES=[
 {id:'p',n:'Sound Trail',c:'#e8504a',d:'Sounds and reading words'},
 {id:'f',n:'Spelling Forge',c:'#c2571a',d:'Spelling words and patterns'},
 {id:'w',n:'Word Woods',c:'#1d8a4e',d:'What words mean'},
 {id:'g',n:'Sentence Express',c:'#1c6fc4',d:'Grammar and joining ideas'},
 {id:'u',n:'Punctuation Pass',c:'#7a4fd0',d:'Full stops, commas and more'},
 {id:'c',n:'Story Cave',c:'#0b7f8c',d:'Reading and working things out'}];
const CFG={key:'eng',name:'English',voice:'voice-en/',q:10,title:'English progress',backN:'Back to English',
 note:`<p>Levels follow the National Curriculum for England, from Reception to Year 6. Stars never go away. A crown means a child has got that skill right again, twice, when it was mixed with others.</p><p>The Sound Trail uses whole words, not single sounds on their own. Saying the pure sounds together (“mmm”, not “muh”) helps a lot.</p>`};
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
/* ================= Sound Trail ================= */
/* words: sounds split by dots, then a picture. No picture = used for listening and building only */
const PH=[
['p1',0,'s a t p','s a t p','s.a.t t.a.p:🚰 p.a.t s.a.p a.t t.a.t p.a.p','sun:☀️ snake:🐍 sock:🧦 star:⭐ spider:🕷️ sandwich:🥪|apple:🍎 ant:🐜 astronaut:👩‍🚀 ambulance:🚑|tiger:🐯 tomato:🍅 taxi:🚕 tent:⛺ tooth:🦷|pig:🐷 panda:🐼 pizza:🍕 pencil:✏️ parrot:🦜 pear:🍐'],
['p2',0,'i n m d','i n m d','p.i.n:📌 m.a.n:👨 m.a.p:🗺️ a.n.t:🐜 s.a.d:😢 n.a.p:😴 p.a.n:🍳 t.i.n:🥫 s.i.t d.a.d m.a.t d.i.p s.i.p i.n i.t t.i.p d.i.d n.i.p m.a.d s.a.n.d','igloo: insect:🐞 ink:|nose:👃 nut:🥜 necklace:📿|monkey:🐒 moon:🌙 mouse:🐭 mushroom:🍄 milk:🥛 money:💰|duck:🦆 dog:🐶 dinosaur:🦕 door:🚪 dolphin:🐬'],
['p3',0,'g o c k','g o c k','d.o.g:🐶 c.a.t:🐱 p.i.g:🐷 c.a.p:🧢 p.o.t:🍲 k.i.d:🧒 m.o.p d.i.g g.a.p k.i.t c.o.t t.o.p g.a.s d.o.t c.o.d n.o.d c.a.n p.o.p k.i.n','goat:🐐 guitar:🎸 ghost:👻 grapes:🍇 gift:🎁|octopus:🐙 orange:🍊 otter:🦦|car:🚗 cow:🐄 cake:🎂 camel:🐫 carrot:🥕 castle:🏰|key:🔑 kangaroo:🦘 king:🤴 kite:🪁 koala:🐨'],
['p4',0,'ck e u r','ck e u r','s.o.ck:🧦 d.u.ck:🦆 p.e.n:🖊️ n.e.t:🥅 t.e.n:🔟 r.a.t:🐀 c.u.p:☕ s.u.n:☀️ r.u.n:🏃 n.u.t:🥜 t.i.ck:✅ k.i.ck:⚽ r.e.d:🔴 m.u.g m.u.d p.e.t s.a.ck p.a.ck n.e.ck r.u.g d.e.ck r.o.ck p.e.ck g.e.t t.u.ck','|egg:🥚 elephant:🐘 envelope:✉️ elf:🧝|umbrella:☂️ underpants:🩲|rabbit:🐰 rainbow:🌈 robot:🤖 rocket:🚀 ring:💍 rose:🌹'],
['p5',0,'h b f l','h b f l ff ll ss','b.e.d:🛏️ b.u.s:🚌 h.a.t:🎩 b.a.t:🦇 l.e.g:🦵 b.e.ll:🔔 h.e.n:🐔 b.a.g:👜 b.u.g:🐛 k.i.ss:💋 l.o.ck:🔒 h.u.g:🤗 b.i.n:🗑️ h.i.ll m.e.ss o.ff p.u.ff b.a.ck l.i.ck f.i.ll d.o.ll l.a.p f.u.n t.e.ll l.o.g c.u.ff l.e.ss','hat:🎩 horse:🐴 house:🏠 hand:✋ helicopter:🚁 hammer:🔨|banana:🍌 bear:🐻 ball:⚽ balloon:🎈 bus:🚌 bee:🐝|fish:🐟 fox:🦊 frog:🐸 fire:🔥 flower:🌸 fork:🍴|lion:🦁 lemon:🍋 leaf:🍃 ladybird:🐞 lollipop:🍭'],
['p6',0,'j v w x y z qu','j v w x y z zz qu','f.o.x:🦊 b.o.x:📦 s.i.x:6️⃣ v.a.n:🚐 w.e.b:🕸️ j.e.t:✈️ w.i.n:🏆 b.u.zz:🐝 v.e.t:👨‍⚕️ j.o.g:🏃 w.i.g w.e.t j.a.m j.u.g y.e.s y.a.k f.i.zz qu.i.z qu.i.ck m.i.x j.o.b qu.a.ck y.e.ll z.i.p','jigsaw:🧩 jacket:🧥 jellyfish: juggler:🤹|violin:🎻 volcano:🌋 van:🚐|watch:⌚ whale:🐳 wolf:🐺 watermelon:🍉 window:|yacht:⛵ yo-yo:🪀 yoghurt:|zebra:🦓 zombie:🧟 zip:|queen:👸 question:❓'],
['p7',0,'ch sh th ng','ch sh th ng','sh.i.p:🚢 f.i.sh:🐟 sh.e.ll:🐚 ch.i.ck:🐥 r.i.ng:💍 k.i.ng:🤴 sh.o.p:🏪 s.o.ng:🎵 b.a.ng:💥 c.a.sh:💵 ch.e.ss:♟️ d.i.sh:🍲 ch.i.n m.o.th th.i.n th.i.ck r.u.sh ch.o.p m.u.ch r.i.ch w.i.ng l.o.ng sh.u.t sh.e.d w.i.sh h.u.sh th.i.ng ch.i.p','cheese:🧀 cherry:🍒 chicken:🐔 chocolate:🍫|shark:🦈 sheep:🐑 shoe:👟 shirt:👕 shower:🚿|thumb:👍 thermometer:🌡️ three:3️⃣'],
['p8',0,'ai ee igh oa oo','ai ee igh oa oo','r.ai.n:🌧️ n.ai.l:💅 b.ee:🐝 s.ee.d:🌱 f.ee.t:👣 sh.ee.p:🐑 t.ee.th:🦷 l.igh.t:💡 n.igh.t:🌃 b.oa.t:⛵ g.oa.t:🐐 c.oa.t:🧥 r.oa.d:🛣️ s.oa.p:🧼 l.oa.f:🍞 m.oo.n:🌙 b.oo.t:👢 b.oo.k:📖 c.oo.k:👩‍🍳 f.oo.t:🦶 l.oo.k:👀 t.ai.l w.ai.t p.ai.n w.ee.k d.ee.p r.igh.t h.igh f.igh.t t.oa.d f.oo.d r.oo.f z.oo g.oo.d',''],
['p9',0,'ar or ur ow oi','ar or ur ow oi','c.ar:🚗 p.ar.k:🏞️ f.ar.m:🚜 sh.ar.k:🦈 f.or.k:🍴 c.or.n:🌽 s.ur.f:🏄 h.ur.t:🤕 b.ur.n:🔥 c.ow:🐄 ow.l:🦉 d.ow.n:⬇️ j.ar d.ar.k c.ar.d h.or.n s.or.t b.or.n f.ur c.ur.l t.ow.n h.ow n.ow c.oi.n s.oi.l b.oi.l j.oi.n oi.l h.ar.d t.ur.n',''],
['p10',0,'ear air er','ear air ure er mm nn tt dd pp bb gg rr','ear:👂 b.ear.d:🧔 h.air:💇 ch.air:🪑 f.air:🎡 h.a.mm.er:🔨 d.i.nn.er:🍽️ l.e.tt.er:✉️ b.u.tt.er:🧈 s.u.mm.er:🏖️ h.ear n.ear d.ear y.ear f.ear air p.air p.ure c.ure b.i.gg.er s.u.pp.er b.e.tt.er r.u.bb.er l.a.dd.er m.a.nn.er',''],
['p11',0,'Letter teams','','f.r.o.g:🐸 s.t.o.p:🛑 f.l.a.g:🏁 d.r.u.m:🥁 s.w.i.m:🏊 m.i.l.k:🥛 t.e.n.t:⛺ h.a.n.d:✋ c.r.a.b:🦀 s.p.oo.n:🥄 t.r.ai.n:🚂 s.n.ai.l:🐌 s.t.ar:⭐ t.r.ee:🌳 c.l.o.ck:🕐 s.l.ee.p:😴 t.r.u.ck:🚚 b.r.u.sh:🖌️ g.i.f.t:🎁 b.l.a.ck:⚫ s.k.i.p n.e.s.t l.a.m.p j.u.m.p c.r.i.s.p s.t.a.m.p b.e.n.ch l.u.n.ch s.p.i.n b.e.l.t f.r.e.sh t.oa.s.t',''],
['p12',1,'ay ou ie ea','ay ou ie ea','c.l.ou.d:☁️ m.ou.th:👄 l.ou.d:📢 p.ie:🥧 t.ie:👔 s.ea:🌊 t.ea:🍵 l.ea.f:🍃 b.ea.ch:🏖️ m.ea.t:🥩 p.r.ay:🙏 t.r.ay p.l.ay d.ay s.ay c.l.ay s.p.r.ay s.t.ay ou.t s.ou.th f.ou.n.d sh.ou.t l.ie t.r.ie.d c.r.ie.d d.r.ea.m s.ea.t t.ea.ch ea.t b.ea.d',''],
['p13',1,'oy ir ue aw','oy ir ue aw','b.oy:👦 t.oy:🧸 b.ir.d:🐦 g.ir.l:👧 sh.ir.t:👕 f.ir.s.t:🥇 th.ir.d:🥉 b.l.ue:🔵 p.aw:🐾 d.r.aw:✏️ y.aw.n:🥱 s.t.r.aw:🥤 j.oy d.ir.t s.k.ir.t g.l.ue c.l.ue t.r.ue s.aw c.l.aw j.aw l.aw.n c.r.aw.l',''],
['p14',1,'wh ph ew oe au','wh ph ew oe au','wh.ee.l:🎡 d.o.l.ph.i.n:🐬 a.l.ph.a.b.e.t:🔤 e.l.e.ph.a.n.t:🐘 n.ew:🆕 s.t.ew:🍲 s.c.r.ew:🔩 h.au.n.t:👻 l.au.n.ch:🚀 wh.i.ch wh.e.n wh.i.s.k f.ew g.r.ew ch.ew f.l.ew t.oe g.oe.s au.th.or c.r.ew wh.i.p',''],
['p18',1,'ow ie ore are y','ow ea ie ore are ear y','s.n.ow:🌨️ w.i.n.d.ow:🪟 b.r.ea.d:🍞 sh.ie.l.d:🛡️ b.ear:🐻 p.ear:🍐 h.a.pp.y:😊 p.u.pp.y:🐶 b.l.ow g.r.ow s.l.ow h.ea.d th.r.ea.d ch.ie.f th.ie.f f.ie.l.d m.ore s.c.ore s.n.ore sh.ore c.are s.c.are sh.are w.ear f.u.nn.y m.u.mm.y s.u.nn.y',''],
];
const PSET={};let acc=[];
PH.forEach(r=>{acc=acc.concat(r[3].split(' ').filter(Boolean));PSET[r[0]]=acc.slice()});
/* pictures a child could fairly mix up are never offered together */
const ALIKE='boat ship yacht sail|bird chick hen chicken owl duck|tea cup stew dish dinner pot|mouth kiss|night moon star dark|cloud rain|boy girl kid man king first|feet foot|truck van car bus farm train|sea beach surf summer|bread loaf toast|bear dog puppy|happy boy girl kid|snow cloud rain|dog puppy|shield flag|bee buzz bug|sock boot|shirt coat|bed sleep|ball kick|red blue black|run jog|dot sun|ring king|net web|cash coin|cook pan stew|rocket launch|hand clap|pig ham|new ten|loud bell bang|leaf seed tree|paint brush draw|look see|mat rug|house home shop|slide park|rose flower|cube box|snake hole|shell sea|rat mouse'.split('|').map(x=>x.split(' '));
const byPic=a=>{const s=new Set();return a.filter(x=>!s.has(x.e)&&s.add(x.e))};
const alike=(a,b)=>ALIKE.some(g=>g.includes(a)&&g.includes(b));
/* a wrong choice must never spell something unkind */
const RUDE=/^(tit|tits|puss|cack|poo|pee|cock|dick|bum|sick|ass|shat|hell|fat|dum|ching|kill)$/;
const pw=s=>{const[w,e]=s.split(':'),g=w.split('.');return{g,w:g.join(''),e:e||''}};
const ALLW={};PH.forEach(r=>{ALLW[r[0]]=r[4].split(' ').map(pw)});
const LOOK={ck:['c','k','g'],ff:['f','v','ss'],ll:['l','ss','ff'],ss:['s','ll','zz'],zz:['z','ss','x'],qu:['w','k','c'],sh:['ch','s','th'],ch:['sh','t','th'],th:['f','sh','ch'],ng:['n','g','m'],ai:['ee','igh','oa'],ee:['ai','igh','oo'],igh:['ee','ai','oa'],oa:['oo','igh','ai'],oo:['oa','ee','ai'],ar:['or','ur','ow'],or:['ar','ow','oi'],ur:['ar','ow','oi'],ow:['ar','oi','or'],oi:['ow','or','ur'],ear:['air','ar','or'],air:['ear','ar','ur'],ure:['ear','ar','ow'],er:['ar','or','oi'],
 ay:['ou','ie','ea'],ou:['ay','ea','ie'],ie:['ea','ay','ou'],ea:['ie','ay','ou'],oy:['aw','ir','ue'],ir:['aw','oy','ue'],ue:['oy','aw','ir'],aw:['oy','ue','ir'],wh:['ph','sh','th'],ph:['wh','th','ch'],ew:['au','oe','aw'],oe:['au','ew','oi'],au:['oe','ew','oi'],ore:['are','ow','ir'],are:['ore','ow','ie'],y:['ay','oy','ow']};
const VOW=['a','e','i','o','u'];
const FRIEND={d:'d as in dog',t:'t as in tap',p:'p as in pig'};
/* alien words: made up, checked against a dictionary and against words that sound the same */
const ALIEN={
 p3:'pog mip nop gop kig pim pag gom pon'.split(' '),
 p4:'nug dep kem nuck mep rop gack pem seck'.split(' '),
 p5:'heb fip lub hud lef bim noss lell'.split(' '),
 p6:'vab jeck zug quig yim zeb vock wuzz yeg wuf zock quab'.split(' '),
 p7:'chab theck vish shup zong thab thep zosh thull chep shib thog'.split(' '),
 p8:'vait foop shoab chight zeek veeb zoat feeg noib gloob woob'.split(' '),
 p11:'blurm strob fronk splitch gremp skoob plisk snemp cront spleet drisk clund'.split(' '),
 p12:'vay jound meab zouch treab glay chead snoud zoud skay meach veab'.split(' '),
 p13:'voy glaw zirt jirp sproy blirk droy flawk quirm hirp fraw zaw'.split(' '),
 p14:'whum whib phum zewt whesk phint whab phim snewt plauk zauf'.split(' ')};
const AMON=['👾','👽','🤖','👹','🐲'];
const alienQ=(w,l)=>MC('Read it. Is it a real word or an alien word?',{t:'Alien word',e:'🛸'},[],{fixed:['Real word','Alien word'],word:w,pic:pk(AMON),nosay:1,why:`We say the sounds to read *${w}*, but it is not a word anyone uses. An alien made it up!`});
const realQ=(w,e)=>MC('Read it. Is it a real word or an alien word?',{t:'Real word',e:'📖'},[],{fixed:['Real word','Alien word'],word:w,pic:pk(AMON),nosay:1,why:`*${w}* is a real word.${e?' '+e:''}`,after:w});
const binfix=q=>{q.ch=[{t:'Real word',e:'📖'},{t:'Alien word',e:'🛸'}];return q};
const spellOut=g=>g.length>1?g.join(' · '):g[0];

PH.forEach((r,ri)=>{const[id,y,name,gs,,init]=r,known=PSET[id],W=ALLW[id],news=gs.split(' ').filter(g=>g&&g.length<4&&!/^(mm|nn|tt|dd|pp|bb|gg|rr)$/.test(g)),items=[];
 const prev=PH.slice(0,ri).flatMap(x=>ALLW[x[0]]);
 /* first sounds, whole words only */
 const groups=init?init.split('|').map(s=>s.split(' ').filter(Boolean).map(x=>{const[w,e]=x.split(':');return{w,e}}).filter(x=>x.e)):[];
 const lets=name.split(' ');
 groups.forEach((G,gi)=>G.forEach((x,xi)=>{const L=lets[gi];
  items.push(it('a'+x.w,'start',L,()=>{const other=mix(uniq(lets.filter(l=>l!==L&&l!=='ck'&&l!=='x'&&!(L==='c'&&l==='k')&&!(L==='k'&&l==='c'))));
   return MC('Which letter does it start with?',L,other,{pic:x.e,say:['Listen.',x.w,'~','Which letter does it start with?'],why:`*${cap(x.w)}* starts with *${L}*.`,big:1})}));
  if(G.length>1)items.push(it('b'+x.w,'same',L,()=>{const y2=G[(xi+1)%G.length],bad=mix(groups.filter((g,j)=>j!==gi&&g.length&&!(/^[ck]$/.test(L)&&/^[ck]$/.test(lets[j]))).map(g=>pk(g)).filter(b=>b.e!==y2.e&&b.e!==x.e));const bd=byPic(bad).slice(0,2);
   return MC(`Which one starts like ${x.w}?`,{e:y2.e,s:y2.w,t:''},bd.map(b=>({e:b.e,s:b.w,t:''})),{pic:x.e,say:['Which one starts like',x.w],why:`*${cap(x.w)}* and *${y2.w}* both start with *${L}*.`,n:3})}))}));
 W.forEach(w=>{
  const key=w.g.find(g=>news.includes(g))||null;
  /* read the word, find the picture: the voice must not read it */
  if(w.e&&ri)items.push(it(w.w,'readpic',key,()=>{const o=byPic(mix([...W,...prev].filter(x=>x.e&&x.e!==w.e&&x.w!==w.w&&!alike(x.w,w.w)))).slice(0,2);
   return MC('Read the word. Tap the picture.',{e:w.e,t:''},o.map(x=>({e:x.e,t:''})),{word:w.w,nosay:1,n:3,after:w.w,why:`The sounds are ${w.g.map(g=>'*'+g+'*').join(' ')}. Push them together: *${w.w}*.`})}));
  /* hear it, build it */
  if(w.g.length>1)items.push(it(w.w,'build',key,()=>{const ex=[];mix(uniq([...(LOOK[key]||[]),...mix(known)])).forEach(g=>{if(ex.length<(w.g.length>3?2:3)&&!w.g.includes(g)&&known.includes(g)&&!clash(g,w.g))ex.push(g)});
   return BUILD('Listen, then build the word.',w.g,ex,{pic:w.e,say:['Listen, then build the word.',w.w],rep:[w.w],why:`*${w.w}* is made from ${w.g.map(g=>'*'+g+'*').join(' ')}.`})}));
  /* hear it, find the written word */
  items.push(it(w.w,'hear',key,()=>{const pool=[...W,...prev].filter(x=>x.w!==w.w&&!sameSound(x.w,w.w));const near=mix(pool.filter(x=>x.g.length===w.g.length&&x.g.filter((g,i)=>g===w.g[i]).length>=w.g.length-1)),far=mix(pool.filter(x=>x.w[0]===w.w[0]||x.g.length===w.g.length));
   return MC('Listen. Which word do you hear?',w.w,uniq([...near,...far,...mix(pool)].map(x=>x.w)),{keep:1,pic:'👂',say:['Listen. Which word do you hear?',w.w],rep:[w.w],why:`*${w.w}* has the sounds ${w.g.map(g=>'*'+g+'*').join(' ')}.`})}));
  /* the missing sound */
  if(key&&LOOK[key])items.push(it(w.w,'miss',key,()=>{const i=w.g.indexOf(key);return MC('Listen. Which letters are missing?',key,uniq([...LOOK[key],...mix(known.filter(g=>g.length>1&&!/^(mm|nn|tt|dd|pp|bb|gg|rr)$/.test(g))),...mix(known.filter(g=>!VOW.includes(g)))]).filter(g=>g!==key&&known.includes(g)&&!clash(g,[key])&&!RUDE.test(w.g.map((z,j)=>j===i?g:z).join(''))).slice(0,3),{keep:1,pic:w.e,gapw:w.g.map((g,j)=>j===i?'_':g).join(''),say:['Listen. Which letters are missing?',w.w],rep:[w.w],big:1,why:`In *${w.w}*, the missing sound is written *${key}*.`})}));
 });
 (ALIEN[id]||[]).forEach(a=>items.push(it(a,'alien','alien',()=>binfix(alienQ(a)))));
 if(ALIEN[id])W.slice(0,14).forEach(w=>items.push(it(w.w,'real','alien',()=>binfix(realQ(w.w)))));
 const exs=news.length?news.map(g=>{const w=W.find(x=>x.g.includes(g)&&x.e)||W.find(x=>x.g.includes(g));const G=groups[lets.indexOf(g)];return G&&G.length?[g,G[0].e+' '+G[0].w,G[0].w]:w?[g,(w.e?w.e+' ':'')+w.w,w.w]:null}).filter(Boolean):W.slice(0,4).map(w=>[w.g.join(' '),(w.e?w.e+' ':'')+w.w,w.w]);
 level(id,name,y,{t:id==='p11'?'Some words have two or three letters working side by side. Say every sound, then push them together.':id==='p1'?'Letters stand for sounds. Tap each one to hear a word that starts with it.':/^p(1|2|3|4|5|6)$/.test(id)?'New letters! Tap each one to hear a word with its sound.':'These letters work as a team and make one sound. Tap each one to hear a word.',ex:exs},items)});
/* spellings that make the same sound can't be offered against each other */
function clash(g,ws){const S=[['c','k','ck'],['f','ff','ph'],['l','ll'],['s','ss'],['z','zz','s'],['ai','ay'],['ee','ea','e'],['ie','igh'],['oa','oe','ow','o'],['oo','ue','ew','u'],['ow','ou'],['oi','oy'],['or','aw','au'],['ur','ir','er'],['w','wh'],['u','oo'],['x','ck'],['y','ee','ea','ie','e','igh'],['ow','oa','oe','o','ou'],['ore','or','aw','au'],['are','air','ear'],['ie','ee','ea']];return S.some(s=>s.includes(g)&&ws.some(w=>s.includes(w)))}
function sameSound(a,b){return[['sea','see'],['meat','meet'],['bear','bare'],['pear','pair'],['wear','where'],['shore','sure'],['blue','blew'],['toe','tow'],['tea','tee'],['tail','tale'],['which','witch'],['flew','flu'],['read','red'],['dear','deer'],['saw','sore'],['paw','pour'],['whip','wip'],['wheel','weal']].some(p=>p.includes(a)&&p.includes(b))}

/* magic e */
{const W='cake:🎂 snake:🐍 plane:✈️ game:🎮 whale:🐳 grapes:🍇 gate lake made name|these theme eve complete|bike:🚲 kite:🪁 five:5️⃣ smile:😃 nine:9️⃣ slide time hide ride shine|bone:🦴 rose:🌹 nose:👃 home:🏠 phone:📱 hole:🕳️ stone rope joke broke|cube:🧊 tube June flute tune rude cute huge'.split('|').map(s=>s.split(' ').map(x=>{const[w,e]=x.split(':');return{w,e:e||''}})),PA=['a-e','e-e','i-e','o-e','u-e'],items=[];
 const all=W.flat();
 W.forEach((G,gi)=>G.forEach(w=>{const v='aeiou'[gi],m=w.w.match(new RegExp('^(.*)'+v+'([a-z]+?)e(s?)$'));if(!m)return;
  items.push(it(w.w,'miss',v,()=>MC('Listen. Which magic e team is missing?',PA[gi],PA,{pic:w.e,gapw:m[1]+'_'+m[2]+'_'+m[3],say:['Listen. Which magic e team is missing?',w.w],rep:[w.w],big:1,why:`The *e* at the end of *${w.w}* is silent. It makes the *${v}* say its name.`})));
  if(w.e)items.push(it(w.w,'readpic',v,()=>MC('Read the word. Tap the picture.',{e:w.e,t:''},byPic(mix(all.filter(x=>x.e&&x.w!==w.w&&!alike(x.w,w.w)))).slice(0,2).map(x=>({e:x.e,t:''})),{word:w.w,nosay:1,n:3,after:w.w,why:`Magic *e* makes the *${v}* say its name: *${w.w}*.`})));
  items.push(it(w.w,'hear',v,()=>MC('Listen. Which word do you hear?',w.w,uniq([...mix(all.filter(x=>x.w!==w.w&&(x.w.slice(-3)===w.w.slice(-3)||x.w[0]===w.w[0]))),...mix(all.filter(x=>x.w!==w.w))].map(x=>x.w)),{keep:1,pic:'👂',say:['Listen. Which word do you hear?',w.w],rep:[w.w],why:`Listen for the *${v}* saying its name in *${w.w}*.`})))}));
 [['cap','cape'],['tap','tape'],['pin','pine'],['kit','kite'],['hop','hope'],['not','note'],['cub','cube'],['tub','tube'],['hid','hide'],['mad','made'],['rid','ride'],['cut','cute'],['pan','pane'],['rob','robe']].forEach(([a,b])=>{items.push(it(a+b,'pair','magic',()=>{const r=Math.random()<.5?a:b,o=r===a?b:a;return MC('Listen. Which word do you hear?',r,[o],{pic:'👂',say:['Listen. Which word do you hear?',r],rep:[r],why:`Without magic e it is *${a}*. With magic e it is *${b}*.`,two:1})}))});
 level('p15','Magic e',1,{t:'When *e* sits at the end, it stays silent and makes the vowel before it say its name.',ex:[['cap → cape','magic e','cape'],['kit → kite','🪁','kite'],['hop → hope','magic e','hope'],['cub → cube','🧊','cube']]},items)}

/* the alien check: a mix like the one children meet at school */
{const al='vab jeck zug theck zong foop shoab strob glaw blirk voy jound whum splitch gremp skoob treab droy snemp cront zewt quig yim chab vish zeek plomp braip hirp zouch'.split(' '),
 re='shark night train cloud first claw stew launch snail green spoon beach third sprout crisp blast grown shelf joint stamp chair short toast slide flute whisk scrap prune'.split(' '),items=[];
 al.forEach(a=>items.push(it(a,'alien','alien',()=>binfix(alienQ(a)))));re.forEach(a=>items.push(it(a,'real','real',()=>binfix(realQ(a)))));
 level('p16','Alien words',1,{t:'Some words here were made up by aliens! Say the sounds, push them together, then decide. Is it a real word?',ex:[['shark','real word','shark'],['zeek','alien word']]},items)}

/* Year 2: longer words, beat by beat */
{const W='rock.et:🚀 car.rot:🥕 pen.cil:✏️ rain.bow:🌈 sand.wich:🥪 um.brel.la:☂️ pump.kin:🎃 but.ter.fly:🦋 croc.o.dile:🐊 kan.ga.roo:🦘 vol.ca.no:🌋 as.tro.naut:👩‍🚀 hel.i.cop.ter:🚁 di.no.saur:🦖 cat.er.pil.lar:🐛 spi.der:🕷️ ba.na.na:🍌 com.pu.ter:💻 to.bog.gan:🛷 pi.an.o:🎹 oc.to.pus:🐙 wiz.ard:🧙 mon.ster:👾 foot.ball:⚽ rab.bit:🐰 ro.bot:🤖 el.e.phant:🐘 to.ma.to:🍅 pen.guin:🐧 tel.e.scope:🔭'.split(' ').map(pw),items=[];
 W.forEach(w=>{items.push(it(w.w,'build',''+w.g.length,()=>BUILD('Listen, then build the word from its beats.',w.g,mix(W.filter(x=>x.w!==w.w).flatMap(x=>x.g).filter(b=>!w.g.includes(b))).slice(0,2),{pic:w.e,say:['Listen, then build the word from its beats.',w.w],rep:[w.w],why:`*${cap(w.w)}* has ${w.g.length} beats: *${w.g.join(' · ')}*.`})));
  items.push(it(w.w,'readpic',''+w.g.length,()=>MC('Read the word. Tap the picture.',{e:w.e,t:''},mix(W.filter(x=>x.w!==w.w).sort((a,b)=>(b.w[0]===w.w[0])-(a.w[0]===w.w[0])).slice(0,6)).slice(0,3).map(x=>({e:x.e,t:''})),{word:w.w,nosay:1,after:w.w,why:`Read it in beats: *${w.g.join(' · ')}*.`})));
  items.push(it(w.w,'beats','beats',()=>MC('How many beats does it have? Clap it!',''+w.g.length,['1','2','3','4','5'],{fixed:['1','2','3','4'],pic:w.e,say:[w.w,'~','How many beats does it have? Clap it!'],rep:[w.w],big:1,why:`*${w.g.join(' · ')}*: ${w.g.length} beats.`})))});
 level('p17','Longer words',2,{t:'Long words are easy in small pieces. Read one beat at a time, then say them all together.',ex:[['rock · et','🚀 2 beats','rocket'],['um · brel · la','☂️ 3 beats','umbrella'],['cat · er · pil · lar','🐛 4 beats','caterpillar']]},items)}
/* ================= Spelling Forge ================= */
/* entry: word | part>wrong,wrong | sentence | memory tip (optional). The part is swapped to make the wrong spellings */
const SP=[
['f1',0,'First tricky words','R',"Some words don't play fair. You can't sound them all out, so learn how they look.",
`the|I can see the sun.
to|We go to the park.
no|No, thank you!
go|Let's go home.
I|I am six.
he|He is my friend.
she|She has a red hat.
we|We like to play.
me|Come with me.
be|I will be good.
was|It was a hot day.
you|I like you.
they|They ran up the hill.
all|We all sat down.
are|You are kind.
my|This is my bag.
her|Her cat is black.
said|Yes, said Mum.
have|I have a dog.
like|I like jam.
so|I am so happy.
do|What do you want?
some|Can I have some milk?
come|Come and see!
were|We were at school.
there|Look over there.
little|A little mouse ran by.
one|I have one nose.
when|When is it lunch time?
out|Let the cat out.
what|What is that?
into|The frog jumped into the pond.`],
['f2',1,'Double letters and nk',0,'After a short vowel, many words end in *ff*, *ll*, *ss*, *zz* or *ck*.',
`off|ff>f,th|Turn off the light.
well|ll>l,le|I feel well today.
miss|ss>s,z|I miss my friend.
buzz|zz>z,s|Bees buzz.
back|ck>k,c|Come back soon.
cliff|ff>f,ph|The goat stood on the cliff.
spell|ll>l,le|Can you spell your name?
dress|ss>s,se|She wore a blue dress.
fizz|zz>z,s|The drink began to fizz.
duck|ck>k,c|The duck can swim.
bank|nk>nck,ngk|The bank is shut.
think|nk>nck,ngk|I think it will rain.
pink|nk>nck,ngk|The pig is pink.
sunk|nk>nck,ngk|The ship has sunk.
catch|tch>ch,sh|Catch the ball!
kitchen|tch>ch,ck|Dad is in the kitchen.
fetch|tch>ch,sh|Fetch the stick!
witch|tch>ch,sh|The witch had a black hat.
have|ve>v,ff|I have two hands.
give|ve>v,ff|Give me the pen.
live|ve>v,f|I live in a flat.
rock|ck>k,c|Sit on the rock.
sniff|ff>f,ph|Dogs sniff everything.
grass|ss>s,z|The grass is wet.
hill|ll>l,le|We ran up the hill.`],
['f3',1,'Days and adding s',0,'Add *s* for more than one. If you can hear an extra beat, "iz", add *es*.',
`Monday|o>u,a|On Monday we go swimming.
Tuesday|ue>oo,ew|Tuesday comes after Monday.|Say "Tu-es-day" in your head.
Wednesday|dnes>nes,ns|Wednesday is the middle of the week.|Say "Wed-nes-day" in your head.
Thursday|ur>er,ir|On Thursday we have music.
Friday|i>y,ie|Friday is the last school day.
Saturday|ur>er,ir|We play football on Saturday.
Sunday|u>o,a|Sunday is a day of rest.
cats|s>es,z|Two cats sat on the wall.
dogs|s>es,z|The dogs ran fast.
boxes|es>s,is|Put the toys in the boxes.
foxes|es>s,is|Foxes come out at night.
dishes|es>s,is|Dad washed the dishes.
wishes|es>s,is|I made three wishes.
buses|es>s,is|Two red buses went by.
catches|es>s,is|She catches the ball.
books|s>es,z|I read two books.
glasses|es>s,is|Gran lost her glasses.
rocks|s>es,z|We climbed over the rocks.
benches|es>s,is|The benches are wet.
spends|s>es,z|He spends his money.
trees|s>es,z|The trees are tall.`],
['f4',1,'Adding ing, ed, er and est',0,'You can add an ending to many words without changing them: jump, jump*ing*, jump*ed*.',
`jumping|ing>in,eing|The frog is jumping.
jumped|ed>t,d|The cat jumped down.
helped|ed>t,d|I helped my mum.
helping|ing>in,eing|She is helping Dad.
looked|ed>t,d|We looked for the key.
asked|ed>t,d|He asked for a drink.
called|ed>d,t|Mum called my name.
playing|ing>in,eing|They are playing outside.
played|ed>d,t|We played all day.
hunted|ed>id,d|The owl hunted at night.
faster|er>a,ur|My bike is faster than yours.
fastest|est>ist,ess|She is the fastest runner.
taller|er>a,ur|I am taller than my brother.
tallest|est>ist,ess|The tallest tree fell down.
colder|er>a,ur|It is colder today.
coldest|est>ist,ess|January was the coldest month.
unhappy|un>on,an|The unhappy baby cried.|*Un* means "not".
undo|un>on,an|Can you undo the knot?|*Un* means "do the opposite".
unlock|un>on,an|Use the key to unlock the door.|*Un* means "do the opposite".
unfair|un>on,an|That is so unfair!|*Un* means "not".
buzzing|ing>in,eing|A bee is buzzing.
quicker|er>a,ur|The train is quicker than the bus.`],
['f5',1,'Year 1 tricky words',0,'Look for the tricky part in each word, then learn just that part.',
`today|o>oo,u|Today is my birthday.
of|f>v,ff|A cup of tea.
said|ai>e,ea|Stop! said the king.
says|ay>e,ai|Mum says it is late.
your|our>or,ore|Is this your hat?
they|ey>ay,ai|They are my friends.
here|ere>ear,eer|Come here!
there|ere>air,are|The bus stop is over there.
where|ere>air,are|Where is my shoe?
love|o>u,a|I love my dog.
come|o>u,a|Come and play.
some|o>u,a|I ate some cake.
once|once>wunce,onse|Once upon a time.
friend|ie>e,ei|You are my best friend.|A fri*end* to the *end*.
school|ch>c,k|We walk to school.
put|u>oo,o|Put your coat on.
push|u>oo,o|Push the door.
pull|u>oo,o|Pull the rope.
full|u>oo,o|The bath is full.
house|ou>ow,oo|Our house is small.
our|our>ower,owr|This is our cat.
people|eo>ee,ea|Six people came.|*P*eople *e*at *o*ranges.
their|eir>ier,air|They lost their hats.
could|oul>oo,u|I could see the sea.
Mrs|Mrs>Misis,Mrz|Mrs Hill is kind.
one|one>wun,won|I have one sister.`],
['f6',2,'Silent letters and soft sounds',0,'Some letters are silent, like the *k* in *knee*. Before *e*, *i* or *y*, the letter *c* can say "s".',
`badge|dge>ge,j|I won a swimming badge.
bridge|dge>ge,j|The bridge goes over the river.
edge|dge>ge,j|Stay away from the edge.
huge|ge>dge,j|An elephant is huge.
village|ge>dge,j|We live in a small village.
giant|gi>ji,ge|The giant was very tall.
magic|gi>ji,ge|She did a magic trick.
jacket|j>g,dg|Zip up your jacket.
race|ce>se,s|I won the race.
ice|ce>se,s|The ice is cold.
city|ci>si,ce|London is a big city.
fancy|cy>sy,sey|She wore a fancy hat.
knock|kn>n,gn|Knock on the door.
knee|kn>n,gn|I fell and cut my knee.
knife|kn>n,gn|Cut the bread with a knife.
knit|kn>n,gn|Gran can knit a scarf.
gnome|gn>n,kn|The gnome sat by the pond.
gnat|gn>n,kn|A gnat is a tiny fly.
write|wr>r,wh|Write your name here.
wrong|wr>r,wh|That is the wrong way.
wrap|wr>r,wh|Wrap the present.
wrote|wr>r,wh|He wrote a letter.
wriggle|wr>r,wh|Worms wriggle.`],
['f7',2,'le, el, al, il and y',0,'Many words end with the same sound but different letters. *-le* is the most common.',
`table|le>el,al|Lunch is on the table.
apple|le>el,al|I ate a green apple.
bottle|le>el,al|Fill the water bottle.
middle|le>el,al|Stand in the middle.
camel|el>le,al|The camel had two humps.
tunnel|el>le,al|The train went into the tunnel.
squirrel|el>le,al|The squirrel hid a nut.
travel|el>le,al|I love to travel by train.
towel|el>le,al|Dry your hands on the towel.
metal|al>le,el|The gate is made of metal.
hospital|al>le,el|The nurse works in a hospital.
animal|al>le,el|A lion is a wild animal.
pencil|il>le,al|My pencil is sharp.
fossil|il>le,al|We found a fossil on the beach.
nostril|il>le,al|A horse has a big nostril.
cry|y>i,ie|Babies cry a lot.
July|y>i,ie|July is a summer month.
reply|y>i,ie|I will reply to your letter.
key|ey>ee,ie|I lost my door key.
donkey|ey>y,ie|The donkey ate a carrot.
monkey|ey>y,ie|The monkey swung on a rope.
valley|ey>y,ie|A river runs through the valley.`],
['f9',2,'New endings',0,'Endings can turn one word into another: *sad* becomes sad*ness*.',
`enjoyment|ment>mant,mint|She sang with enjoyment.
payment|ment>mant,mint|The shop took our payment.
sadness|ness>nes,niss|The film ended in sadness.
kindness|ness>nes,niss|Thank you for your kindness.
careful|ful>full,fall|Be careful on the ice.|The ending *-ful* has just one l.
helpful|ful>full,fall|The map was helpful.|The ending *-ful* has just one l.
playful|ful>full,fall|The kitten is playful.|The ending *-ful* has just one l.
hopeless|less>les,liss|I am hopeless at juggling.
endless|less>les,liss|The queue looked endless.
badly|ly>ley,li|The team played badly.
slowly|ly>ley,li|The snail moved slowly.
happily|ily>yly,ly|They played happily.|Change the *y* to *i*, then add *ly*.
station|tion>shun,sion|The train left the station.
fiction|tion>shun,sion|A made-up story is called fiction.
motion|tion>shun,sion|The boat rocked with a gentle motion.
section|tion>shun,sion|Read the next section.
treasure|s>sh,z|The pirates found treasure.
usual|s>sh,z|I sat in my usual seat.
walk|al>or,aw|Let's walk to the park.
always|al>all,orl|I always brush my teeth.
squash|a>o,u|Don't squash the cake!
watch|a>o,u|Watch the birds.
worm|or>er,ir|The bird ate a worm.
world|or>er,ir|The world is round.
warm|ar>or,aw|My coat is warm.`],
['f10',2,'Year 2 tricky words',0,'Look for the tricky part in each word, then learn just that part.',
`door|oor>or,ore|Shut the door.
floor|oor>or,ore|We sat on the floor.
because|ause>os,orse|I ran because I was late.|*B*ig *e*lephants *c*an *a*lways *u*nderstand *s*mall *e*lephants.
find|i>y,ie|I can't find my shoe.
kind|i>y,ie|Be kind to animals.
behind|i>y,ie|She hid behind the tree.
children|ild>iled,yld|The children played outside.
climb|mb>m,me|Monkeys can climb trees.|The *b* is silent.
most|o>oa,ow|Most cats like fish.
both|o>oa,ow|Hold it with both hands.
cold|o>oa,ow|The water is cold.
every|ever>evr,eve|I read every day.
great|ea>a,ai|We had a great time.|It is gr*eat* to *eat*.
break|ea>a,ai|Don't break the cup.
beautiful|eau>u,ew|What a beautiful day!|*B*ig *e*lephants *a*re *u*nderstanding.
after|er>a,ur|We play after lunch.
move|o>oo,u|Please move your bag.
sure|s>sh,ss|Are you sure?
sugar|s>sh,ss|I don't take sugar.
eye|eye>ie,ey|I have something in my eye.
should|oul>oo,u|You should wear a hat.
would|oul>oo,u|I would like a drink.
who|wh>h,w|Who is at the door?
whole|wh>h,w|She ate the whole pizza.
many|a>e,ea|How many sweets are there?
clothes|thes>dhes,zes|Put on dry clothes.
busy|u>i,e|The shop was busy.
water|a>or,aw|Drink some water.
again|ai>e,ea|Say it again.
half|al>ar,ah|I ate half the apple.
money|o>u,a|Save your money.
parents|ar>air,ear|My parents are at work.
Christmas|Ch>C,K|We sing at Christmas.
hour|h>,w|The film lasts an hour.|The *h* is silent.
improve|o>oo,u|Practice helps you improve.`],
['f13',3,'Hidden sounds',0,'Some sounds hide behind surprising letters: *y* can say "i", and *ou* can say "u".',
`myth|y>i,igh|The story of the Minotaur is a myth.
gym|y>i,e|We do PE in the gym.
pyramid|y>i,e|The pyramid is in Egypt.
mystery|y>i,e|Who took the cake is a mystery.
crystal|y>i,e|The crystal sparkled.
young|ou>u,o|The young bird cannot fly.
touch|ou>u,o|Don't touch the paint.
double|ou>u,o|Two is double one.
trouble|ou>u,o|The puppy is in trouble.
country|ou>ow,o|Wales is a small country.
cousin|ou>u,o|My cousin lives in Leeds.
beginning|nn>n,mm|Start at the beginning.|The stress is on *gin*, so double the *n*.
forgetting|tt>t,dd|I keep forgetting my bag.|The stress is on *get*, so double the *t*.
gardening|n>nn,m|Grandad loves gardening.|The stress is on *gar*, so don't double the *n*.
information|ation>asion,ashun|The website has useful information.
finally|lly>ly,ley|We finally got home.|*Final* + *ly* keeps both l's.
usually|lly>ly,ley|I usually walk to school.|*Usual* + *ly* keeps both l's.
adventure|ture>cher,chure|We went on an adventure.
creature|ture>cher,chure|A strange creature lived in the lake.
measure|sure>zure,sher|Measure the table with a ruler.
eight|eigh>ai,ay|Spiders have eight legs.
weigh|eigh>ay,ei|Weigh the flour first.`],
['f14',3,'Year 3 word list',0,'These words are on the Year 3 and 4 list. Find the part that tries to catch you out.',
`business|usi>is,uzi|Her business sells bikes.|Say it as *bus-i-ness* in your head.
continue|ue>ew,oo|Please continue with your story.
eighth|eighth>eigth,aith|She came eighth in the race.|*Eight* and then one more *h*.
forward|for>four,fore|Take one step forward.
strange|ange>ainge,anj|We heard a strange noise.
women|wom>wim,whim|Three women sat on the bench.
accident|cc>c,ck|The broken vase was an accident.
actually|lly>ly,ley|I actually like sprouts.
address|dd>d,bb|Write your address on the envelope.
answer|sw>s,ss|Do you know the answer?|The *w* is silent.
appear|pp>p,b|Stars appear at night.
arrive|rr>r,w|We arrive at noon.
believe|ie>ei,ee|I believe you.|Never be*lie*ve a *lie*.
bicycle|cy>si,sy|I ride my bicycle to school.
breath|ea>e,ee|Take a deep breath.
breathe|the>th,ve|Fish breathe through gills.
build|ui>i,ue|Let's build a den.
calendar|ar>er,or|Mark the date on the calendar.
caught|augh>or,ort|She caught the ball.
centre|re>er,ar|Stand in the centre of the circle.
century|c>s,sc|A century is one hundred years.
certain|ai>e,i|Are you certain?
circle|c>s,sc|Draw a circle.
complete|ete>eat,eet|Complete the puzzle.
consider|s>c,ss|Please consider my idea.
decide|c>s,ss|I can't decide what to eat.
describe|e>i,a|Describe the monster.
different|ffer>ff,fer|These socks are different.
difficult|ffi>fi,phi|The puzzle was difficult.
disappear|s>ss,z|Watch the coin disappear.|*Dis* + *appear*: one s, two p's.
early|ear>er,ur|I woke up early.
earth|ear>er,ur|Worms live in the earth.
enough|ough>uff,uf|Have you had enough?
exercise|er>ur,or|Exercise keeps you fit.
experience|ie>ee,ei|The zoo was a great experience.
extreme|eme>eam,eem|The desert has extreme heat.
famous|ous>us,uss|She is a famous singer.
favourite|our>or,er|Blue is my favourite colour.
February|br>b,bw|February is the shortest month.|Remember the first *r*: Feb-ru-ary.
fruit|ui>oo,u|Eat some fruit every day.
grammar|ar>er,or|Good grammar makes writing clear.
group|ou>oo,ew|Work in a group of four.
guard|ua>a,au|The guard stood by the gate.
guide|ui>i,ie|A guide showed us the cave.
heard|ear>er,ur|I heard a noise.|You h*ear* with your *ear*.
heart|ear>ar,ur|My heart is beating fast.
height|eigh>igh,ie|Measure your height.
history|or>er,r|We learn about Romans in history.`],
['f16',4,'Endings that sound alike',0,'Look at the root word. *Music* becomes musi*cian*, and *discuss* becomes discu*ssion*.',
`dangerous|ous>us,uss|The road is dangerous.
enormous|ous>us,uss|The whale was enormous.
various|ous>us,uss|We tried various flavours.
serious|ous>us,uss|This is a serious problem.
television|sion>tion,shun|Turn off the television.
division|sion>tion,shun|We learned long division.
confusion|sion>tion,shun|The noise caused confusion.
explosion|sion>tion,shun|The volcano began with an explosion.
invention|tion>sion,cian|The telephone was a clever invention.
action|tion>sion,cian|The film is full of action.
discussion|ssion>tion,cian|We had a class discussion.|*Discuss* ends in *ss*, so use *-ssion*.
permission|ssion>tion,cian|Ask for permission first.
musician|cian>tion,sion|The musician played the violin.|Words for jobs often end in *-cian*.
magician|cian>tion,sion|The magician pulled out a rabbit.|Words for jobs often end in *-cian*.
electrician|cian>tion,sion|An electrician fixed the lights.|Words for jobs often end in *-cian*.
scheme|ch>k,c|They had a clever scheme.
echo|ch>k,ck|Shout and hear the echo.
chorus|ch>k,c|Everyone sang the chorus.
chef|ch>sh,s|The chef made soup.
machine|ch>sh,s|The washing machine is broken.
brochure|ch>sh,s|We looked at a holiday brochure.
league|gue>g,ge|Our team is top of the league.
tongue|gue>g,ge|The frog has a long tongue.
antique|que>k,ck|The antique clock still works.
unique|que>k,ck|Every snowflake is unique.
science|sc>s,c|We did an experiment in science.
scissors|sc>s,c|Cut it with scissors.
crescent|sc>s,ss|There was a crescent moon.
vein|ei>ai,ay|Blood flows through a vein.
neighbour|eigh>ay,ai|Our neighbour has a parrot.
obey|ey>ay,ai|Dogs can learn to obey.`],
['f17',4,'Year 4 word list',0,'These words are on the Year 3 and 4 list. Find the part that tries to catch you out.',
`accidentally|ally>ly,aly|I accidentally broke a cup.|*Accidental* and then *ly*.
experiment|peri>pera,pere|We did a science experiment.
possession|ssess>sess,ssec|This ring is her favourite possession.|Two pairs of *s*.
suppose|ppose>pose,ppoze|I suppose we should go home.
imagine|g>j,dg|Imagine you can fly.
increase|ease>eese,ece|Increase the speed.
important|ant>ent,unt|This message is important.
interest|ter>t,tr|He has an interest in trains.
island|is>i,ei|We sailed to the island.|An *is*land *is* land in the sea.
knowledge|dge>ge,j|Books give us knowledge.
learn|ear>er,ur|I want to learn to swim.
length|ngth>nth,nkth|Measure the length of the rope.
library|brar>br,ber|Borrow a book from the library.
material|ial>eal,al|Cotton is a soft material.
medicine|di>d,de|Take your medicine.
mention|tion>sion,shun|Did I mention the party?
minute|ute>it,et|Wait a minute.
natural|tur>ch,ter|Honey is a natural food.
naughty|augh>or,aw|The naughty puppy ate my shoe.
notice|ice>iss,ise|Did you notice my new hat?
occasionally|cc>c,ck|It occasionally snows here.
often|ft>f,ff|I often read in bed.
opposite|pp>p,b|Hot is the opposite of cold.
ordinary|nary>nry,nery|It was an ordinary day.
particular|ar>er,or|I like one particular song.
peculiar|iar>ier,ia|There was a peculiar smell.
perhaps|er>ur,re|Perhaps it will snow.
popular|ar>er,or|Football is a popular sport.
position|s>z,ss|Get into position.
possess|ss>s,z|Do you possess a passport?|Poss*ess* has two pairs of s's.
possible|ible>able,abul|Come as soon as possible.
potatoes|oes>os,ose|Peel the potatoes.
pressure|ss>s,sh|The tyre needs more pressure.
probably|bab>b,bb|It will probably rain.
promise|ise>iss,ice|I promise to be good.
purpose|ur>er,ir|He did it on purpose.
quarter|ar>or,aw|Cut it into quarters: one quarter each.
question|tion>chun,sion|Ask me a question.
recent|c>s,ss|This is a recent photo.
regular|ar>er,or|Take regular breaks.
remember|mem>m,men|Remember your coat.
sentence|ence>ance,ense|Write a full sentence.
separate|par>per,pr|Keep them in separate boxes.|There is *a rat* in sep*arat*e.
special|ci>sh,ti|Today is a special day.
straight|aigh>ay,ai|Draw a straight line.
strength|ngth>nth,nkth|Lifting boxes takes strength.
surprise|ur>u,er|The party was a surprise.
therefore|ore>or,our|It was wet; therefore, we stayed in.
though|ough>o,ow|It was sunny, though cold.
thought|ough>or,augh|I thought it was Monday.
through|ough>ew,oo|The train went through the tunnel.
weight|eigh>ai,ay|The box is a heavy weight.
woman|o>u,e|The woman waved.`],
['f18',5,'cious, tial, ant and able',0,'Look for a relative. *Observation* has an *a*, so write observ*ant*. If you can hear a whole word first, *-able* is likely.',
`vicious|cious>tious,shus|The vicious storm broke the fence.
delicious|cious>tious,shus|The soup was delicious.
precious|cious>tious,shus|Water is precious in a desert.
suspicious|cious>tious,shus|The guard was suspicious.
spacious|cious>tious,shus|Our new flat is spacious.|*Space* has a *c*, so use *-cious*.
ambitious|tious>cious,shus|She has an ambitious plan.|*Ambition* has a *t*, so use *-tious*.
cautious|tious>cious,shus|Be cautious near the edge.|*Caution* has a *t*, so use *-tious*.
infectious|tious>cious,shus|A cold is infectious.|*Infection* has a *t*, so use *-tious*.
nutritious|tious>cious,shus|Vegetables are nutritious.|*Nutrition* has a *t*, so use *-tious*.
official|cial>tial,shal|This is the official score.
artificial|cial>tial,shal|The flowers are artificial.
partial|tial>cial,shal|We saw a partial eclipse.
essential|tial>cial,shal|Water is essential for life.
confidential|tial>cial,shal|The letter is confidential.
observant|ant>ent,unt|An observant child spotted the clue.|Think of observ*a*tion.
hesitant|ant>ent,unt|He was hesitant to jump.|Think of hesit*a*tion.
tolerant|ant>ent,unt|Be tolerant of other people.|Think of toler*a*tion.
innocent|ent>ant,unt|The jury found her innocent.
confident|ent>ant,unt|She is a confident speaker.
adorable|able>ible,abel|The puppy is adorable.
reliable|able>ible,abel|My old bike is reliable.|*Rely* is a whole word, so use *-able*.
enjoyable|able>ible,abel|It was an enjoyable trip.|*Enjoy* is a whole word, so use *-able*.
noticeable|eable>able,ible|There was a noticeable change.|Keep the *e* so the *c* stays soft.
visible|ible>able,ibel|The moon is visible tonight.
terrible|ible>able,ibel|We had terrible weather.
horrible|ible>able,ibel|What a horrible smell!
incredible|ible>able,ibel|The view was incredible.`],
['f19',5,'ei after c, and ough',0,'When it says "ee" after *c*, it is usually *ei*. The letters *ough* can make many different sounds.',
`receive|ei>ie,ee|Did you receive my letter?
ceiling|ei>ie,ee|The balloon floated to the ceiling.
deceive|ei>ie,ee|Do not try to deceive me.
receipt|eipt>iept,eet|Keep the receipt.|The *p* is silent.
conceited|ei>ie,ee|The conceited prince loved mirrors.
protein|ei>ie,ee|Eggs contain protein.|This one breaks the pattern: there is no *c* before it.
seize|ei>ie,ee|Seize the rope!|This one breaks the pattern: there is no *c* before it.
bought|ough>augh,or|I bought a comic.
brought|ough>augh,or|She brought a cake.
nought|ough>augh,or|Ten has a one and a nought.
rough|ough>uff,uf|The sea was rough.
tough|ough>uff,uf|The meat was tough.
cough|ough>off,of|Cover your mouth when you cough.
although|ough>o,ow|Although it rained, we had fun.
dough|ough>o,ow|Knead the dough.
plough|ough>ow,ou|Horses used to pull the plough.
bough|ough>ow,ou|The bough of the tree broke.
borough|ough>a,er|We live in a London borough.
thorough|ough>a,er|Give your room a thorough clean.
throughout|ough>oo,ew|It snowed throughout the night.`],
['f20',5,'Year 5 word list',0,'These words are on the Year 5 and 6 list. Find the part that tries to catch you out.',
`accommodate|mm>m,nn|The hotel can accommodate ninety guests.|Room for two *c*'s and two *m*'s.
accompany|cc>c,ck|An adult must accompany you.
according|cc>c,ck|According to the map, we are lost.
achieve|ie>ei,ee|You can achieve your goal.
aggressive|gg>g,dg|The swan was aggressive.
amateur|eur>er,ure|He is an amateur photographer.
ancient|cie>tie,sha|We visited an ancient castle.
apparent|ent>ant,unt|It was apparent that he was tired.
appreciate|ci>ti,sh|I appreciate your help.
attached|tt>t,dt|A note was attached to the box.
available|ail>al,el|Tickets are available online.
average|er>r,ar|The average score was seven.
awkward|wkw>kw,wqu|There was an awkward silence.
bargain|gai>ge,gi|The coat was a bargain.
bruise|ui>oo,ue|I have a bruise on my knee.
category|e>a,i|Which category does it belong to?
cemetery|ete>eta,ate|The old cemetery is quiet.|Three *e*'s, and no *a*.
committee|mm>m,nn|The committee met on Tuesday.|Two *m*'s, two *t*'s, two *e*'s.
communicate|mm>m,nn|Whales communicate with sounds.
community|mm>m,nn|Our community has a garden.
competition|pet>pit,pat|She won the competition.
conscience|sci>ci,sh|My conscience told me to own up.|Con + *science*.
conscious|sci>ci,sh|He was conscious after the fall.
controversy|ver>va,vur|The goal caused controversy.
convenience|ie>ee,ei|Reply at your convenience.
correspond|rr>r,wr|We correspond by email.
criticise|cis>sis,tis|Try not to criticise people.
curiosity|ios>ous,eos|Curiosity made me open the box.
definite|ite>ate,et|Is that a definite yes?|There is *finite* in de*finite*.
desperate|per>pr,par|The hikers were desperate for water.
determined|ine>in,en|She was determined to win.
develop|p>pe,pp|Tadpoles develop into frogs.
dictionary|tion>sion,shon|Look it up in the dictionary.
disastrous|trous>terous,trus|The picnic was disastrous.|*Disaster* loses its *e*.
embarrass|rr>r,wr|Please don't embarrass me.|Two *r*'s and two *s*'s.
environment|ron>r,ro|Look after the environment.|There is *iron* in env*iron*ment.
equipped|pp>p,pt|The boat was equipped with a radio.
especially|cia>sha,tia|I love fruit, especially mangoes.
exaggerate|gg>g,dg|Don't exaggerate!
excellent|c>s,|What an excellent idea.
existence|ence>ance,ense|Scientists proved its existence.
explanation|plan>plain,plen|Give me an explanation.|*Explain* loses its *i*.`],
['f21',6,'Silent letters and fer words',0,'With *-fer* words, double the *r* only if *fer* is still stressed: re*ferr*ing, but *ref*erence.',
`doubt|bt>t,tt|I doubt it will rain.|The *b* is silent.
debt|bt>t,tt|He paid off his debt.|The *b* is silent.
subtle|bt>tt,t|There was a subtle difference.|The *b* is silent.
lamb|mb>m,mm|The lamb followed its mother.|The *b* is silent.
thumb|mb>m,mm|I hurt my thumb.|The *b* is silent.
isle|is>i,ei|The ferry sails to the isle.|The *s* is silent.
solemn|mn>m,mm|It was a solemn moment.|The *n* is silent.
autumn|mn>m,mm|Leaves fall in autumn.|The *n* is silent.
column|mn>m,mm|Add up the first column.|The *n* is silent.
thistle|st>s,ss|The donkey ate a thistle.|The *t* is silent.
whistle|st>s,ss|The referee blew the whistle.|The *t* is silent.
castle|st>s,ss|The castle has a moat.|The *t* is silent.
knight|kn>n,gn|The knight rode a black horse.|The *k* is silent.
wrestle|wr>r,wh|The bear cubs wrestle all day.|The *w* is silent.
psychology|ps>s,c|Psychology is the study of the mind.|The *p* is silent.
referring|rr>r,wr|Which page are you referring to?|The stress is on *fer*, so double the *r*.
preferred|rr>r,wr|I preferred the first book.|The stress is on *fer*, so double the *r*.
transferred|rr>r,wr|He transferred to a new school.|The stress is on *fer*, so double the *r*.
reference|er>err,ar|She made a reference to the map.|The stress moves to *ref*, so there is one *r*.
preference|er>err,ar|Do you have a preference?|The stress moves to *pref*, so there is one *r*.
difference|er>err,ar|Can you spot the difference?|The stress is on *dif*, so there is one *r*.`],
['f23',6,'Year 6 word list',0,'These words are on the Year 5 and 6 list. Find the part that tries to catch you out.',
`system|sys>sis,cis|The school has a new computer system.
familiar|iar>ier,ia|The tune sounded familiar.
foreign|eig>ei,ig|She speaks a foreign language.
forty|or>our,ore|There were forty candles.|*Four* has a *u*, but *forty* does not.
frequently|que>qua,kwe|Trains stop here frequently.
government|vern>ver,vem|The government made a new law.|There is *govern* in *govern*ment.
guarantee|ua>a,au|The watch has a guarantee.
harass|r>rr,wr|It is wrong to harass people.|One *r*, two *s*'s.
hindrance|dr>der,dar|The rain was a hindrance.|*Hinder* loses its *e*.
identity|e>a,i|The spy hid her identity.
immediately|mm>m,nn|Come here immediately.
individual|vid>ved,vad|Each individual snowflake is different.
interfere|ere>ear,eer|Please don't interfere.
interrupt|rr>r,wr|Don't interrupt your teacher.
language|gua>gu,gwa|French is a beautiful language.
leisure|ei>e,ie|I swim at the leisure centre.
lightning|tn>ten,tin|Lightning lit up the sky.|There is no *e*: light-ning.
marvellous|ll>l,le|We had a marvellous time.
mischievous|ie>ei,i|The mischievous monkey stole a hat.
muscle|sc>s,ss|I pulled a muscle.
necessary|cess>ces,ses|Bring only what is necessary.|One *c*ollar and two *s*leeves.
nuisance|ui>oo,ew|That wasp is a nuisance.
occupy|cc>c,ck|Puzzles occupy me for hours.
occur|cc>c,ck|Storms often occur in summer.
opportunity|pp>p,b|This is a great opportunity.
parliament|lia>la,le|Parliament meets in London.
persuade|ua>wa,au|I will persuade Dad to come.
physical|ph>f,th|Climbing is a physical sport.
prejudice|jud>gid,jad|Prejudice is unfair.
privilege|vil>ve,vel|It is a privilege to meet you.
profession|ss>s,sh|Teaching is a profession.
programme|mme>m,mm|I watched a programme about sharks.
pronunciation|nun>noun,nan|Check the pronunciation of the word.|*Pronounce* loses its second *o*.
queue|ueue>ue,ew|We stood in a long queue.
recognise|cog>con,cag|I didn't recognise you.
recommend|mm>m,nn|I recommend this book.
relevant|ev>av,iv|Give only relevant facts.
restaurant|aur>er,ar|We ate at a restaurant.
rhyme|rhy>ry,rhi|Cat and hat rhyme.
rhythm|rhy>ry,rhi|Clap the rhythm.|*R*hythm *h*elps *y*our *t*wo *h*ips *m*ove.
sacrifice|fice>fise,fiss|She made a sacrifice for her team.
secretary|tary>try,tery|The secretary answered the phone.
shoulder|oul>ol,owl|The parrot sat on his shoulder.
signature|nat>nit,net|Put your signature here.
sincerely|cere>cer,sere|Yours sincerely, Mr Khan.
soldier|ldi>lj,ldg|The soldier marched past.
stomach|ch>ck,k|My stomach is rumbling.
sufficient|cie>tie,she|Is there sufficient food?
suggest|gg>g,dg|What do you suggest?
symbol|y>i,e|A dove is a symbol of peace.
temperature|per>p,pr|The temperature is dropping.
thorough|orough>urra,orow|The police made a thorough search.
twelfth|lfth>lth,lvth|She was twelfth in the race.
variety|ie>i,ei|There is a variety of fruit.
vegetable|get>gt,gat|A carrot is a vegetable.
vehicle|hi>i,ha|A lorry is a large vehicle.
yacht|ach>o,au|The yacht has a white sail.`]];
const spw=(id,l)=>l.split('\n').map(x=>{const p=x.split('|');if(id==='f1')return{w:p[0],s:p[1]};const[c,alts]=p[1].split('>');return{w:p[0],c,alts:alts.split(','),s:p[2],tip:p[3]}});
/* swap the tricky part. The last match is used for endings, the first otherwise */
function swapAt(w,c){return w.endsWith(c)?w.length-c.length:w.indexOf(c)}
function badOf(x){const i=swapAt(x.w,x.c);return x.alts.map(a=>x.w.slice(0,i)+a+x.w.slice(i+x.c.length))}
const boldPart=x=>{const i=swapAt(x.w,x.c);return h(x.w.slice(0,i))+'*'+x.c+'*'+x.w.slice(i+x.c.length)};
const spWhy=x=>`${x.c&&x.c!==x.w?`Look at the tricky part: ${boldPart(x)}.`:`It is spelt *${x.w}*.`}${x.tip?' '+x.tip:''}`;
const near26='etaoinshrdlucmfwygpbvk'.split('');
function spellItems(id,y,x,all){const out=[],say=['Spell this word.',x.w,'~',x.s];
 if(id==='f1'){const oth=()=>mix(all.filter(o=>o.w!==x.w&&Math.abs(o.w.length-x.w.length)<(x.w.length>4?3:2))).map(o=>o.w);
  out.push(it(x.w,'hear',x.w,()=>MC('Listen. Which word do you hear?',x.w,oth(),{pic:'👂',say:['Listen. Which word do you hear?',x.w],rep:[x.w],why:`This says *${x.w}*. ${x.s}`})));
  if(x.w.length>1&&x.w.length<5)out.push(it(x.w,'build',x.w,()=>BUILD('Listen, then build the word.',x.w.split(''),mix(near26.filter(c=>!x.w.includes(c))).slice(0,2),{say:['Listen, then build the word.',x.w],rep:[x.w],why:`*${x.w}*: ${x.w.split('').join(' · ')}.`})));return out}
 const bad=badOf(x);
 out.push(it(x.w,'right',x.w,()=>MC('Which spelling is right?',x.w,bad,{say:['Which spelling is right?',x.w],rep:[x.w],sent:x.s,hideIn:x.w,n:3,why:spWhy(x)})));
 if(x.c.length<x.w.length)out.push(it(x.w,'miss',x.w,()=>{const i=swapAt(x.w,x.c);return MC('Which letters are missing?',x.c,x.alts.map(a=>a||'nothing'),{say:['Which letters are missing?',x.w],rep:[x.w],n:3,big:1,gapw:x.w.slice(0,i)+'_'+x.w.slice(i+x.c.length),why:spWhy(x)})}));
 if(y>1||x.w.length<6)out.push(it(x.w,'type',x.w,()=>y<3&&x.w.length<8?BUILD('Listen, then spell the word.',x.w.split(''),mix(near26.filter(c=>!x.w.toLowerCase().includes(c))).slice(0,2),{say:['Listen, then spell the word.',x.w,'~',x.s],rep:[x.w],why:spWhy(x)}):TYPE('Listen, then spell the word.',x.w,{say,rep:[x.w,'~',x.s],sent:x.s,hideIn:x.w,why:spWhy(x)})));
 return out}
SP.forEach(([id,y,n,,les,l])=>{const W=spw(id,l);level(id,n,y,{t:les,ex:(id==='f1'?['the','said','was']:null)?W.filter(x=>['the','said','was'].includes(x.w)).map(x=>[x.w,x.s,x.w]):W.filter((_,i)=>i%Math.ceil(W.length/4)===0).slice(0,4).map(x=>[boldPart(x),x.s,x.w])},W.flatMap(x=>spellItems(id,y,x,W)))});

/* word surgery: join a word and its ending, fixing the join */
{const J=(id,n,y,les,ex,rows)=>{const items=[];rows.trim().split('\n').forEach(r=>{const[a,b,right,bad,why]=r.split('|');
  items.push(it(right,'join',why,()=>MC('Join the pieces. Which one is right?',right,bad.split(','),{joins:[a,b],n:3,rep:[right],why})));
  items.push(it(right,'typej',why,()=>TYPE('Join the pieces, then spell the new word.',right,{joins:[a,b],why})))});
  level(id,n,y,{t:les,ex},items)};
J('f8','Word surgery',2,'Before you add an ending, look at the word. You may need to drop an *e*, change a *y* to *i*, or double a letter.',[['hope + ing → hoping','drop the e','hoping'],['fly + es → flies','y becomes i','flies'],['hop + ing → hopping','double the p','hopping']],`
hope|ing|hoping|hopeing,hopping|Drop the *e* before *ing*.
hike|ed|hiked|hikeed,hikked|Drop the *e* before *ed*.
nice|er|nicer|niceer,niccer|Drop the *e* before *er*.
shine|y|shiny|shiney,shinny|Drop the *e* before *y*.
bake|ing|baking|bakeing,bakking|Drop the *e* before *ing*.
large|est|largest|largeest,larggest|Drop the *e* before *est*.
write|ing|writing|writeing,writting|Drop the *e* before *ing*.
hop|ing|hopping|hoping,hopeing|One short vowel, one last letter: double it.
pat|ing|patting|pating,pateing|One short vowel, one last letter: double it.
sad|er|sadder|sader,sadier|One short vowel, one last letter: double it.
big|est|biggest|bigest,bigiest|One short vowel, one last letter: double it.
run|er|runner|runer,runier|One short vowel, one last letter: double it.
clap|ed|clapped|claped,clapt|One short vowel, one last letter: double it.
sun|y|sunny|suny,suney|One short vowel, one last letter: double it.
fly|es|flies|flyes,flys|Change the *y* to *i*, then add *es*.
baby|es|babies|babyes,babys|Change the *y* to *i*, then add *es*.
copy|ed|copied|copyed,copyd|Change the *y* to *i*, then add *ed*.
happy|est|happiest|happyest,happyist|Change the *y* to *i*, then add *est*.
cry|ed|cried|cryed,cryd|Change the *y* to *i*, then add *ed*.
funny|er|funnier|funnyer,funer|Change the *y* to *i*, then add *er*.
copy|ing|copying|copiing,coping|Keep the *y* before *ing*, or there would be two i's.
cry|ing|crying|criing,cring|Keep the *y* before *ing*, or there would be two i's.
jump|ing|jumping|jumpping,jumpeing|It ends in two consonants, so just add *ing*.
help|ed|helped|helpped,helpt|It ends in two consonants, so just add *ed*.`);
J('f12','Prefix power',3,'A prefix goes on the front and changes the meaning. The rest of the word stays the same.',[['dis + agree → disagree','not agree','disagree'],['re + build → rebuild','build again','rebuild'],['sub + marine → submarine','under the sea','submarine']],`
dis|agree|disagree|dissagree,disaggree|*Dis* means "not": disagree is not agree.
dis|appoint|disappoint|dissapoint,disapoint|*Dis* + *appoint*: one s, two p's.
dis|obey|disobey|dissobey,desobey|*Dis* means "not": disobey is not obey.
mis|behave|misbehave|missbehave,mizbehave|*Mis* means "badly": misbehave is behave badly.
mis|spell|misspell|mispell,misspel|*Mis* + *spell*: keep both s's.
mis|lead|mislead|misslead,mislede|*Mis* means "wrongly": mislead is lead the wrong way.
in|active|inactive|innactive,imactive|*In* means "not": inactive is not active.
in|correct|incorrect|inncorrect,imcorrect|*In* means "not": incorrect is not correct.
im|possible|impossible|inpossible,imposible|Before *p* or *m*, *in* becomes *im*.
im|mature|immature|inmature,imature|*Im* + *mature*: keep both m's.
il|legal|illegal|ilegal,inlegal|Before *l*, *in* becomes *il*. Keep both l's.
ir|regular|irregular|iregular,inregular|Before *r*, *in* becomes *ir*. Keep both r's.
re|appear|reappear|reapear,re-apear|*Re* means "again": reappear is appear again.
re|decorate|redecorate|reddecorate,ridecorate|*Re* means "again": redecorate is decorate again.
sub|heading|subheading|subbheading,subheadding|*Sub* means "under": a subheading comes under a heading.
sub|merge|submerge|subbmerge,submurge|*Sub* means "under": submerge is go under water.
inter|national|international|internasional,intanational|*Inter* means "between": between nations.
inter|act|interact|interract,intaract|*Inter* means "between": act with each other.
super|market|supermarket|supamarket,supermarkit|*Super* means "greater": a bigger market.
super|star|superstar|supastar,superrstar|*Super* means "above": a star above the rest.
anti|clockwise|anticlockwise|anteclockwise,antyclockwise|*Anti* means "against": against the clock.
auto|graph|autograph|autagraph,ortograph|*Auto* means "self": your own written name.`)}

/* homophones: the sentence decides */
const MEAN={there:'in that place',their:'belonging to them',"they're":'they are',here:'in this place',hear:'listen with your ears',see:'look with your eyes',sea:'the salty water',to:'towards, or part of a verb',too:'also, or more than enough',two:'the number 2',bare:'with nothing on it',bear:'a big furry animal',one:'the number 1',won:'came first',son:'a boy child',sun:'the star in the sky',night:'when it is dark',knight:'a soldier in armour',blue:'a colour',blew:'pushed air out',be:'to exist',bee:'a buzzing insect',quiet:'not noisy',quite:'fairly',
accept:'take something offered',except:'apart from',affect:'to change something',effect:'the result',ball:'a round toy',bawl:'cry loudly',berry:'a small fruit',bury:'put in the ground',brake:'what stops a bike',break:'smash, or a rest',fair:'just, or a fun event',fare:'money for a journey',grate:'shred, or a metal frame',great:'very good or big',groan:'a low moan',grown:'got bigger',heel:'the back of a foot',heal:'get better',"he'll":'he will',knot:'a tied rope',not:'makes it negative',mail:'letters',male:'a boy or man',main:'most important',mane:"a lion's hair",meat:'food from animals',meet:'come together',medal:'a prize you wear',meddle:'interfere',missed:'did not catch or see',mist:'thin fog',peace:'no war or noise',piece:'a part',plain:'simple, or flat land',plane:'it flies',rain:'water from clouds',rein:"a strap to steer a horse",reign:'rule as king or queen',scene:'part of a play, or a view',seen:'past form of see',weather:'sun, rain or snow',whether:'if',"who's":'who is, or who has',whose:'belonging to whom',
aisle:'a path between seats',isle:'an island',aloud:'so people can hear',allowed:'let, permitted',altar:'a table in a church',alter:'to change',ascent:'the climb up',assent:'agreement',bridle:"a horse's headgear",bridal:'to do with a bride',cereal:'breakfast food',serial:'a story in parts',compliment:'something kind you say',complement:'go well with',advice:'the noun: helpful words',advise:'the verb: to give advice',device:'the noun: a gadget',devise:'the verb: to invent',licence:'the noun: a permit',license:'the verb: to permit',practice:'the noun: training',practise:'the verb: to train',farther:'more far',father:'a dad',guessed:'made a guess',guest:'a visitor',heard:'past form of hear',herd:'a group of animals',led:'past form of lead',lead:'a heavy metal',morning:'before noon',mourning:'being sad for someone who died',past:'the time before, or beyond',passed:'went by',descent:'the way down',dissent:'disagreement',desert:'a dry, sandy place',dessert:'pudding',draft:'a first try at writing',draught:'cold air through a gap',principal:'the head, or most important',principle:'a rule you believe in',profit:'money made',prophet:'someone who foretells',stationary:'not moving',stationery:'paper and pens',steal:'take without asking',steel:'a strong metal',wary:'careful of danger',weary:'very tired'};
const HTIP={stationery:'Station*e*ry has *e* for *e*nvelope.',stationary:'Station*a*ry has *a* for *a* parked c*a*r.',hear:'You h*ear* with your *ear*.',piece:'A *pie*ce of *pie*.',practice:'The noun has *c*, like *ice*.',practise:'The verb has *s*.',advice:'The noun has *c*, like *ice*.',advise:'The verb has *s*.',licence:'The noun has *c*.',license:'The verb has *s*.',device:'The noun has *c*.',devise:'The verb has *s*.',dessert:'De*ss*ert has two s\'s: *s*weet *s*tuff.',principal:'The princi*pal* is your *pal*.',affect:'*A*ffect is an *a*ction.'};
const HOM=(id,n,y,les,rows)=>{const items=[],groups={};rows.trim().split('\n').forEach(r=>{const[set,...ss]=r.split('|'),ws=set.split('/');
  ss.forEach((s,si)=>{const m=s.match(/\[(.+?)\]/),w=m[1],lw=w.toLowerCase(),q=s.replace(/\[.+?\]/,'___'),caps=/^[A-Z]/.test(w)?cap:(x=>x);
   const no={};
   items.push(it(set+si,'gap',set,()=>{const o=MC('Which word fits the gap?',w,ws.filter(x=>x!==lw).map(caps),{gap:q,say:['Which word fits the gap?'],rep:[s.replace(/[\[\]]/g,'')],repAuto:1,why:`*${cap(w)}* means ${MEAN[lw]}.${HTIP[lw]?' '+HTIP[lw]:''}`});o.no={};o.ch.forEach((c,i)=>{if(i!==o.a)o.no[i]=`*${cap(c.t)}* means ${MEAN[c.t.toLowerCase()]}.`});return o}))});
  groups[set]=ws});
  const ks=Object.keys(groups);const wl=ks.flatMap(k=>groups[k].map(w=>[w,k]));
  for(let i=0;i+3<wl.length&&i<40;i+=4){const sl=wl.slice(i,i+4);items.push(it('m'+i,'match','match',()=>MATCH('Match each word to its meaning.',sl.map(([w])=>[w,MEAN[w]]),{why:sl.map(([w])=>`*${cap(w)}* means ${MEAN[w]}.`).join(' ')})))}
  level(id,n,y,{t:les,ex:ks.slice(0,3).flatMap(k=>groups[k].slice(0,2)).map(w=>[w,MEAN[w],w])},items)};
HOM('f11','Sound-alikes',2,'These words sound the same but look different. Read the whole sentence to find out which one you need.',`
there/their/they're|Put your bag over [there].|The twins lost [their] ball.|[There] is a frog in the pond.|The birds fed [their] chicks.|I like the twins because [they're] funny.|[They're] going to the park today.
here/hear|Come and sit [here].|Can you [hear] the owl?|I [hear] music next door.|We have lived [here] for a year.
see/sea|I can [see] a rainbow.|The boat is out at [sea].|Fish swim in the [sea].|Did you [see] the moon last night?
to/too/two|I have [two] hands.|We walked [to] the shop.|This soup is [too] hot.|Can I come [too]?|She wants [to] sing.|A bike has [two] wheels.
bare/bear|The [bear] slept all winter.|His feet were [bare].|In winter the trees are [bare].
one/won|Our team [won] the match.|I have only [one] glove.|She [won] first prize.
sun/son|The king had a [son].|The [sun] is hot today.|My aunt has one [son].
night/knight|The [knight] had a shiny sword.|Owls hunt at [night].|The brave [knight] saved the village.
blue/blew|The wind [blew] my hat off.|The sky is [blue].|She [blew] out the candles.
be/bee|A [bee] landed on the flower.|I want to [be] a pilot.
quiet/quite|Please be [quiet] in the library.|It is [quite] cold today.|The baby was asleep, so we were [quiet].`);
HOM('f15','More sound-alikes',4,'These pairs sound the same, or nearly the same. Work out what the sentence means before you choose.',`
accept/except|I [accept] your apology.|Everyone came [except] Tom.
affect/effect|The rain did not [affect] our plans.|The medicine had a quick [effect].|Lack of sleep can [affect] your mood.
ball/bawl|The baby began to [bawl].|Kick the [ball] to me.
berry/bury|Dogs like to [bury] bones.|The bird ate a red [berry].
brake/break|Pull the [brake] to stop the bike.|Be careful or it will [break].
fair/fare|How much is the bus [fare]?|It isn't [fair] to cheat.
grate/great|Please [grate] the cheese.|We had a [great] holiday.
groan/grown|He let out a [groan].|You have [grown] so tall!
heel/heal/he'll|The cut will soon [heal].|I have a blister on my [heel].|I think [he'll] be late.
knot/not|Tie a [knot] in the rope.|I do [not] like rain.
mail/male|A [male] duck is called a drake.|The [mail] arrived late.
main/mane|The lion shook its [mane].|Use the [main] entrance.
meat/meet|Let's [meet] at the park.|Lions eat [meat].
medal/meddle|She won a gold [medal].|Don't [meddle] with my things.
missed/mist|We [missed] the bus.|The hills were hidden in [mist].
peace/piece|Would you like a [piece] of cake?|After the war there was [peace].
plain/plane|The [plane] landed safely.|I like [plain] crisps.
rain/rein/reign|The queen's [reign] lasted sixty years.|Hold the [rein] to steer the horse.|Take a coat in case of [rain].
scene/seen|Have you [seen] my glasses?|The last [scene] of the play was sad.
weather/whether|The [weather] is stormy.|I don't know [whether] to laugh or cry.
whose/who's|[Whose] coat is this?|[Who's] at the door?`);
HOM('f22','Tricky pairs',6,'Think about meaning and word class. With advi*c*e and advi*s*e, the noun has *c* and the verb has *s*.',`
aisle/isle|The bride walked down the [aisle].|They sailed to a tiny [isle].
aloud/allowed|Read the poem [aloud].|Dogs are not [allowed] in here.
advice/advise|She gave me good [advice].|I [advise] you to wear a coat.
practice/practise|Football [practice] is on Friday.|You must [practise] every day.
device/devise|This clever [device] opens jars.|We need to [devise] a plan.
licence/license|He passed his test and got a driving [licence].|The council will [license] the new taxi.
cereal/serial|I eat [cereal] for breakfast.|The [serial] is on every Monday night.
compliment/complement|She paid me a [compliment].|The curtains [complement] the rug.
farther/father|I can't walk any [farther].|My [father] is a baker.
guessed/guest|I [guessed] the answer.|A [guest] is staying with us.
heard/herd|We [heard] thunder.|A [herd] of cows blocked the road.
led/lead|The guide [led] us to safety.|The old pipe was made of [lead].
morning/mourning|The family is in [mourning].|I woke early this [morning].
past/passed|We [passed] a windmill.|He ran [past] the gate.|In the [past], people used candles.
desert/dessert|Camels live in the [desert].|We had trifle for [dessert].
draft/draught|Write a first [draft].|There is a cold [draught] from the window.
principal/principle|The school's new [principal] is friendly.|It is a matter of [principle].
profit/prophet|The stall made a [profit].|The [prophet] warned the king.
stationary/stationery|The car was [stationary].|I bought pens in the [stationery] shop.
steal/steel|The bridge is made of [steel].|Magpies are said to [steal] shiny things.
wary/weary|Be [wary] of strange dogs.|After the long walk we were [weary].
altar/alter|The priest stood at the [altar].|The tailor will [alter] my trousers.
descent/dissent|The [descent] was harder than the climb.|One judge showed [dissent].`);
/* ================= Word Woods ================= */
const pairsOf=s=>s.trim().split(/[\n,]+/).map(x=>x.trim().split(':').map(y=>y.trim()));
/* w1 rhymes */
{const F=['cat:🐱 hat:🎩 bat:🦇 rat:🐀','dog:🐶 frog:🐸 log:','pen:🖊️ hen:🐔 ten:🔟','car:🚗 star:⭐ jar:','bee:🐝 tree:🌳 key:🔑 three:3️⃣','king:🤴 ring:💍 wing:','boat:⛵ goat:🐐 coat:🧥','moon:🌙 spoon:🥄 balloon:🎈','cake:🎂 snake:🐍 lake:','fox:🦊 box:📦 socks:🧦','bear:🐻 chair:🪑 pear:🍐 hair:💇','house:🏠 mouse:🐭','bug:🐛 hug:🤗 mug:☕','sun:☀️ run:🏃 bun:','shell:🐚 bell:🔔','light:💡 kite:🪁 night:🌃','clock:🕐 sock:🧦 lock:🔒','nail:💅 whale:🐳 snail:🐌'].map(s=>s.split(' ').map(x=>{const[w,e]=x.split(':');return{w,e}}).filter(x=>x.e)),items=[];
 F.forEach((G,gi)=>G.forEach((x,i)=>{const other=()=>mix(F.filter((_,j)=>j!==gi)).filter(g=>!g.some(z=>G.some(q=>q.e===z.e))).map(pk).filter((z,i,a)=>a.findIndex(q=>q.e===z.e)===i);
  items.push(it('r'+x.w,'rhyme','r',()=>{const y=G[(i+1)%G.length],o=other().slice(0,2);return MC(`Which one rhymes with ${x.w}?`,{e:y.e,s:y.w,t:''},o.map(z=>({e:z.e,s:z.w,t:''})),{pic:x.e,n:3,say:['Which one rhymes with',x.w],why:`*${cap(x.w)}* and *${y.w}* sound the same at the end.`})}));
  items.push(it('y'+x.w,'yesno','y',()=>{const yes=Math.random()<.5,y=yes?G[(i+1)%G.length]:other()[0];return MC('Do they rhyme?',yes?{t:'Yes',e:'👍'}:{t:'No',e:'👎'},[],{fixed:['Yes','No'],pics:[x.e,y.e],say:[x.w,'~',y.w,'~','Do they rhyme?'],two:1,whySay:[x.w,'~',y.w,'~',yes?'They rhyme!':'They do not rhyme.'],why:yes?`*${cap(x.w)}* and *${y.w}* sound the same at the end.`:`*${cap(x.w)}* and *${y.w}* do not sound the same at the end.`})}))}));
 items.forEach(x=>{if(x.ty==='yesno'){const f=x.f;x.f=()=>{const q=f();q.ch=[{t:'Yes',e:'👍'},{t:'No',e:'👎'}];return q}}});
 level('w1','Rhyme time',0,{t:'Words rhyme when they sound the same at the end.',ex:[['🐱 🎩','cat, hat: they rhyme','cat'],['🐝 🌳','bee, tree: they rhyme','bee'],['🐶 🌙','dog, moon: no rhyme','dog']]},items)}
/* w2 sorting */
const CATS={animals:'dog:🐶 cat:🐱 cow:🐄 lion:🦁 pig:🐷 frog:🐸 sheep:🐑 rabbit:🐰',food:'pizza:🍕 cake:🎂 bread:🍞 cheese:🧀 egg:🥚 sandwich:🥪',fruit:'apple:🍎 banana:🍌 pear:🍐 grapes:🍇 strawberry:🍓 lemon:🍋',clothes:'hat:🎩 socks:🧦 coat:🧥 dress:👗 shirt:👕 scarf:🧣','things that go':'car:🚗 bus:🚌 train:🚂 boat:⛵ plane:✈️ bike:🚲',toys:'teddy:🧸 kite:🪁 yo-yo:🪀 ball:⚽ jigsaw:🧩','things in the sky':'moon:🌙 star:⭐ sun:☀️ cloud:☁️ rainbow:🌈','parts of the body':'hand:✋ foot:🦶 ear:👂 nose:👃 mouth:👄',tools:'hammer:🔨 spanner:🔧 scissors:✂️ broom:🧹'};
{const C=Object.keys(CATS).map(k=>[k,CATS[k].split(' ').map(x=>{const[w,e]=x.split(':');return{w,e}})]),bad=[['food','fruit']],items=[];
 const ok=(a,b)=>a!==b&&!(/clothes/.test(a+b)&&/body/.test(a+b))&&!(/toys/.test(a+b)&&/sky/.test(a+b))&&!(/animals/.test(a+b)&&/toys/.test(a+b))&&!(/animals/.test(a+b)&&/food/.test(a+b))&&!bad.some(p=>p.includes(a)&&p.includes(b))&&!(a==='things in the sky'&&b==='things that go')&&!(b==='things in the sky'&&a==='things that go')&&!(a==='toys'&&b==='things that go')&&!(b==='toys'&&a==='things that go');
 C.forEach(([k,L])=>L.forEach((x,i)=>{items.push(it('o'+x.w,'odd',k,()=>{const o=pk(C.filter(c=>ok(k,c[0])));const z=pk(o[1]),three=mix(L).slice(0,3);return MC('Which one does not belong?',{e:z.e,s:z.w,t:''},three.map(y=>({e:y.e,s:y.w,t:''})),{say:['Which one does not belong?'],why:`The others are all ${k}.`})}));
  items.push(it('f'+x.w,'find',k,()=>{const o=mix(C.filter(c=>ok(k,c[0]))).slice(0,3).map(c=>pk(c[1]));return MC(`Which one goes with ${k}?`,{e:x.e,s:x.w,t:''},o.map(y=>({e:y.e,s:y.w,t:''})),{say:['Which one goes with',k],why:`*${cap(x.w)}* goes with *${k}*.`})}))}));
 level('w2','Sort it out',0,{t:'Some things belong together. Look for what is the same about them.',ex:[['🐶 🐱 🐄','animals','animals'],['🎩 🧦 🧥','clothes','clothes'],['🚗 🚌 🚂','things that go','things that go']]},items)}
/* w3 opposites */
const OPP=pairsOf('hot:cold,big:small,up:down,day:night,happy:sad,fast:slow,open:shut,wet:dry,full:empty,old:new,hard:soft,loud:quiet,light:dark,long:short,in:out,on:off,top:bottom,clean:dirty,push:pull,first:last,early:late,high:low,thick:thin,lost:found,near:far');
{const items=[];const rel=['big','small','long','short','thick','thin','high','low','hard','soft','up','top','down','bottom','light','sad','old','new','late','last','dirty','near','far','in','out','open','shut'];
 OPP.forEach(([a,b],i)=>[[a,b],[b,a]].forEach(([p,q])=>items.push(it(p,'opp','o',()=>MC(`What is the opposite of ${p}?`,{t:q,s:q},mix(OPP.filter((_,j)=>j!==i).flat().filter(x=>!(rel.includes(q)&&rel.includes(x))&&!(/^(loud|quiet)$/.test(p)&&/^(soft|hard|low|high)$/.test(x)))).map(x=>({t:x,s:x})),{word:p,say:['What is the opposite of',p],why:`*${cap(p)}* and *${q}* are opposites: as different as they can be.`})))));
 for(let i=0;i<OPP.length-3;i+=3)items.push(it('m'+i,'match','m',()=>MATCH('Match the opposites.',OPP.slice(i,i+4),{say:['Match the opposites.'],why:OPP.slice(i,i+4).map(p=>`*${p[0]}* and *${p[1]}*`).join(', ')+' are opposites.'})));
 level('w3','Opposites',1,{t:'Opposites are words that are as different as they can be.',ex:[['hot ↔ cold','🔥 ❄️','hot'],['up ↔ down','⬆️ ⬇️','up'],['day ↔ night','☀️ 🌙','day']]},items)}
/* w4 compound words */
{const C='rain+bow:🌈 foot+ball:⚽ star+fish: sun+flower:🌻 cup+cake:🧁 tooth+brush: butter+fly:🦋 snow+man:⛄ lady+bird:🐞 jelly+fish: sand+castle:🏖️ pan+cake:🥞 book+shelf: bed+room: play+ground: farm+yard: tea+pot: moon+light: hair+brush: key+board:⌨️ fire+work:🎆 water+melon:🍉 basket+ball:🏀 back+pack:🎒'.split(' ').map(s=>{const[w,e]=s.split(':'),[a,b]=w.split('+');return{a,b,w:a+b,e:e||''}}),items=[];
 const real=new Set(C.map(c=>c.w).concat(['sunlight','sunfish','footfish','firefly','snowball','fireball','moonfish','playroom','playbook','bookman','keypot','handbag','teacake','fishcake','teabrush','teacup','backyard','backboard','playboard','footboard','fireman','firebrush','moonflower','backfire','sandman','waterbed','bedpan','basketwork','firefish','fishball','butterball','butterfish','snowbird','snowflower','rainwater','footwork','footman','firebird','playpot','seaman','butterman','handball','handbook','fireboard','firepot','keyman','rainbird','waterman','waterfowl','playman','playback','handball','flowerpot','fishpot','fishpan','snowboard','backflower','boardroom','waterbrush','sunbrush','paintbrush','jellybird','ladyfish','waterfly','sandfly','sandfish','sandbird','sandcake','sandyard','sandpot','sandwork','starflower','starbrush','sunbird','snowpack','backwork','backman','waterwork','waterbird','waterflower','waterfish','waterpot','bedroom','bookwork','cupboard','cupman','teaball','bookball','bookyard','toothfish','starlight','moonman','pancake','potman','roomball','snowcake','snowcastle','firelight','foothold','flypack','playfish','teaboard','teaman','teafish','teapot','teabird']));
 C.forEach(c=>{items.push(it(c.w,'comp','c',()=>MC('Which word finishes it?',c.b,mix(C.filter(d=>d.b!==c.b&&!real.has(c.a+d.b)).map(d=>d.b)),{joins:[c.a,'?'],pic:c.e,say:['Which word finishes it?',c.w],rep:[c.w],n:3,why:`*${cap(c.a)}* + *${c.b}* makes *${c.w}*.`})));
  items.push(it(c.w,'split','s',()=>{const i=c.a.length,w=c.w,sp=k=>w.slice(0,k)+' + '+w.slice(k);return MC('Which two words are hiding inside?',sp(i),[sp(i-1),sp(i+1),i>3?sp(i-2):sp(i+2)],{word:w,say:['Which two words are hiding inside?',w],why:`*${cap(w)}* is *${c.a}* and *${c.b}* joined together.`})}))});
 level('w4','Two words in one',1,{t:'Some words are two smaller words joined together. They are called compound words.',ex:[['rain + bow','🌈 rainbow','rainbow'],['foot + ball','⚽ football','football'],['cup + cake','🧁 cupcake','cupcake']]},items)}
/* w5 shades of meaning */
{const LAD=['cool>cold>freezing','warm>hot>boiling','damp>wet>soaked','big>huge>gigantic','small>tiny>microscopic','good>great>amazing','bad>terrible>disastrous','walk>jog>sprint','whisper>talk>shout','cross>angry>furious','pleased>delighted>over the moon','like>love>adore','nervous>scared>terrified','smile>giggle>roar with laughter','sip>drink>gulp','touch>tap>thump','drizzle>rain>pour','breeze>wind>gale','peckish>hungry>starving','snack>meal>feast','puddle>pond>lake','hill>mountain>highest peak'],items=[];
 const L=LAD.map(s=>s.split('>'));
 L.forEach((l,i)=>{items.push(it(l[0],'ladder','l',()=>LADDER('Climb the ladder: weakest at the bottom, strongest at the top.',l,{why:`It grows from *${l[0]}*, to *${l[1]}*, to *${l[2]}*.`})));
  items.push(it(l[2],'strong','s',()=>MC(`Which means even more than "${l[1]}"?`,l[2],[l[0],...mix(L.filter((_,j)=>j!==i)).slice(0,2).map(x=>x[0])],{why:`*${cap(l[2])}* is stronger than *${l[1]}*.`,n:3})))});
 level('w5','Word ladders',2,{t:'Some words mean nearly the same, but one is stronger. *Boiling* is hotter than *hot*.',ex:[['warm → hot → boiling','getting hotter'],['big → huge → gigantic','getting bigger']]},items)}
/* vocabulary: word:meaning:sentence */
const VOC=(id,n,y,les,ex,rows,o={})=>{const W=rows.trim().split('\n').map(r=>{const[w,m,s]=r.split('|');return{w,m,s}}),items=[];
 W.forEach((x,i)=>{const oth=()=>mix(W.filter((_,j)=>j!==i));
  items.push(it(x.w,'mean','m',()=>MC(`What does "${x.w}" mean?`,x.m,oth().map(z=>z.m),{sent:x.s.replace(/\[|\]/g,'*'),n:3,why:`*${cap(x.w)}* means ${x.m}.`})));
  items.push(it(x.w,'which','w',()=>MC('Which word means this?',x.w,oth().map(z=>z.w),{quote:cap(x.m),why:`*${cap(x.w)}* means ${x.m}.`})));
  items.push(it(x.w,'fill','f',()=>MC('Which word fits the gap?',x.s.match(/\[(.+?)\]/)[1],oth().filter(z=>!o.pos||z.s.match(/\[(.+?)\]/)[1].slice(-2)===x.s.match(/\[(.+?)\]/)[1].slice(-2)||1).map(z=>z.w).slice(0,2),{gap:x.s.replace(/\[.+?\]/,'___'),n:3,quote2:`Clue: it means ${x.m}.`,why:`*${cap(x.w)}* means ${x.m}.`})))});
 for(let i=0;i+4<=W.length;i+=4)items.push(it('m'+i,'match','x',()=>MATCH('Match each word to its meaning.',W.slice(i,i+4).map(x=>[x.w,x.m]),{why:W.slice(i,i+4).map(x=>`*${cap(x.w)}* means ${x.m}.`).join(' ')})));
 level(id,n,y,{t:les,ex},items)};
VOC('w6','Treasure words',2,'Every new word is a treasure. Read the sentence around it for clues.',[['enormous','very big'],['gloomy','dark and a bit sad']],`
enormous|very, very big|The [enormous] whale filled the bay.
gloomy|dark and dull|The [gloomy] cave had no light.
fragile|easy to break|Take care, the glass is [fragile].
curious|wanting to know more|The [curious] cat looked inside the box.
rescue|to save from danger|They tried to [rescue] the stuck lamb.
ancient|very, very old|The [ancient] castle was falling down.
delicious|very tasty|The soup smelled [delicious].
vanish|to disappear|The magician made the coin [vanish].
clumsy|likely to drop or trip over things|The [clumsy] giant broke three cups.
gather|to bring together|We went to [gather] shells.
narrow|not wide|The path was too [narrow] for a car.
weary|very tired|The [weary] travellers slept all day.
journey|a trip from one place to another|The [journey] took two days.
whisper|to speak very quietly|We had to [whisper] in the library.
brave|ready to face danger|The [brave] girl climbed the cliff.
discover|to find something for the first time|They hoped to [discover] a new island.`);
/* roots and prefixes */
VOC('w7','Root detective',3,'Many words grow from the same root. If you know one piece, you can work out the rest.',[['tele = far','telescope: see far things'],['auto = self','automatic: works by itself']],`
telescope|a tool for seeing things far away|She saw Saturn through a [telescope].
microscope|a tool for seeing tiny things|The [microscope] showed tiny cells.
autobiography|the story of your own life, written by you|The footballer wrote an [autobiography].
submarine|a ship that goes under the sea|The [submarine] dived deep.
international|between countries|The World Cup is an [international] event.
antiseptic|something that fights germs|Put [antiseptic] on the graze.
supernatural|beyond what nature can explain|The story had a [supernatural] ghost.
rewrite|to write again|Please [rewrite] the last line.
misunderstand|to get the wrong meaning|I think you may [misunderstand] me.
bicycle|a vehicle with two wheels|He rode a red [bicycle].
triangle|a shape with three sides|Draw a [triangle].
solar|to do with the sun|The [solar] panels make power on bright days.
aquarium|a place where water animals are kept|We saw sharks at the [aquarium].
invisible|not able to be seen|The wind is [invisible].
signature|your name, written by you|Put your [signature] at the bottom.
unite|to join as one|The two teams will [unite].`);
/* synonyms */
const SYN=(id,n,y,les,ex,rows,ant)=>{const G=rows.trim().split('\n').map(r=>{const[a,b,c]=r.split('|');return{a,s:b.split(','),o:(c||'').split(',').filter(Boolean)}}),items=[];
 G.forEach((g,i)=>{const oth=()=>mix(G.filter((_,j)=>j!==i).flatMap(x=>[x.a,x.s[0]]));
  g.s.forEach(s=>items.push(it(g.a+s,'syn','s',()=>MC(`Which word is closest in meaning to "${g.a}"?`,s,[...g.o.slice(0,1),...oth()],{keep:1,n:4,why:`*${cap(g.a)}* and *${s}* are synonyms: they mean nearly the same.`}))));
  if(g.o.length&&ant)g.o.forEach(o=>items.push(it(g.a+o,'ant','a',()=>MC(`Which word is the opposite of "${g.a}"?`,o,[g.s[0],...oth()],{keep:1,n:4,why:`*${cap(g.a)}* and *${o}* are antonyms: they are opposites.`}))))});
 for(let i=0;i+4<=G.length;i+=4)items.push(it('m'+i,'match','m',()=>MATCH('Match the synonyms.',G.slice(i,i+4).map(g=>[g.a,g.s[0]]),{why:G.slice(i,i+4).map(g=>`*${g.a}* and *${g.s[0]}*`).join(', ')+' mean nearly the same.'})));
 level(id,n,y,{t:les,ex},items)};
SYN('w8','Same but different',3,'Words with nearly the same meaning are called *synonyms*. They help you avoid saying the same word again and again.',[['happy = cheerful','synonyms'],['begin = start','synonyms']],`
begin|start,commence|finish
happy|cheerful,joyful|gloomy
angry|furious,cross|calm
quick|speedy,rapid|sluggish
shout|yell,bellow|whisper
frightened|scared,afraid|fearless
clever|smart,intelligent|foolish
pretty|beautiful,attractive|ugly
strange|odd,peculiar|normal
look|gaze,stare|ignore
wealthy|rich,prosperous|poor
shiny|gleaming,sparkling|dull
silent|noiseless,soundless|noisy
help|assist,aid|hinder
jump|leap,spring|crawl
smelly|stinky,whiffy|fragrant`);
VOC('w9','Better verbs',4,'A strong verb paints a picture. *Walked* tells us little, but *limped* shows us how.',[['trudged','walked slowly, as if tired'],['snatched','took quickly and rudely']],`
trudge|to walk slowly, as if tired|We had to [trudge] home through deep snow.
snatch|to grab quickly|Don't [snatch] the toy from her.
mutter|to speak quietly and unclearly|I heard him [mutter] something rude.
hurtle|to move very fast, out of control|The cart began to [hurtle] downhill.
glare|to look at someone angrily|The coach turned to [glare] at us.
nibble|to eat with tiny bites|Rabbits like to [nibble] lettuce.
clutch|to hold very tightly|He had to [clutch] the rail as the ship rolled.
wander|to walk without a plan|They like to [wander] through the woods.
shiver|to shake with cold or fear|The wet dog began to [shiver].
boast|to talk too proudly about yourself|It is rude to [boast] about winning.
hesitate|to pause before doing something|Don't [hesitate], just jump!
glimpse|to see for only a moment|From the train you can [glimpse] the sea.
scold|to tell off|The librarian had to [scold] the noisy boys.
plead|to beg|The prisoners began to [plead] for food.
stumble|to trip and nearly fall|It is easy to [stumble] on the rocky path.
linger|to stay longer than needed|The children liked to [linger] by the sweet shop.`);
VOC('w10','Greek and Latin roots',4,'Lots of English words come from Greek and Latin. *Port* means carry, so a *portable* radio is one you can carry.',[['port = carry','transport'],['graph = write','autograph'],['spect = look','inspect']],`
transport|to carry from place to place|Lorries [transport] food to the shops.
portable|easy to carry|He took a [portable] radio to the beach.
inspect|to look at carefully|The vet will [inspect] the horse's hoof.
spectator|a person who watches an event|One [spectator] caught the ball.
audible|loud enough to hear|Her voice was barely [audible].
audience|the people who listen or watch|The [audience] clapped for ten minutes.
photograph|a picture made using light|The [photograph] showed my gran as a girl.
erupt|to burst out|The volcano may [erupt] soon.
interrupt|to break into what someone is saying|Please don't [interrupt] the speaker.
predict|to say what will happen|Nobody can [predict] the winner.
dictate|to say words for someone to write down|She used to [dictate] letters to her helper.
construct|to build|Beavers [construct] dams from sticks.
demolish|to knock down|They will [demolish] the old tower.
pedestrian|a person on foot|The [pedestrian] waited to cross.
century|one hundred years|The bridge is a [century] old.
geology|the study of rocks and the earth|She loves fossils, so she chose to study [geology].`);
/* figurative language */
{const X=[['simile',"The snow was like a soft white blanket."],['simile','Her eyes sparkled like stars.'],['simile','He was as brave as a lion.'],['simile','The runner was as fast as lightning.'],['simile','My brother eats like a hungry horse.'],['simile','The lake was as smooth as glass.'],['simile','The old car sounded like a sick dragon.'],
 ['metaphor','The classroom was a zoo.'],['metaphor','Her smile is sunshine.'],['metaphor','The moon was a silver coin in the sky.'],['metaphor','His bedroom is a rubbish tip.'],['metaphor','Life is a long road.'],['metaphor','The lawn was a green carpet.'],['metaphor','My little sister is a chatterbox.'],
 ['personification','The wind whispered through the trees.'],['personification','The sun smiled down on us.'],['personification','The old stairs groaned under my feet.'],['personification','The waves danced around the boat.'],['personification','The alarm clock yelled at me to get up.'],['personification','Shadows crept across the wall.'],['personification','The kettle sang on the stove.'],
 ['alliteration','Silly Sam sat sipping soup.'],['alliteration','Big blue balloons bounced by.'],['alliteration','Wild winds went whistling west.'],['alliteration','Gorgeous green grapes grew.'],['alliteration','Five funny frogs fell flat.']];
 const WHY={simile:'A simile compares two things using *like* or *as*.',metaphor:'A metaphor says one thing *is* another, without *like* or *as*.',personification:'Personification makes a thing act like a person.',alliteration:'Alliteration repeats the same first sound.'},T=Object.keys(WHY),items=[];
 X.forEach(([t,s],i)=>{items.push(it('n'+i,'name',t,()=>MC('What has the writer used?',t,T,{quote:s,fixed:T,why:WHY[t]})));
  if(i%2)items.push(it('f'+i,'find',t,()=>MC(`Which sentence uses ${t}?`,s,mix(T.filter(x=>x!==t)).slice(0,2).map(u=>pk(X.filter(x=>x[0]===u))[1]),{n:3,long:1,why:WHY[t]})))});
 [['The classroom was a zoo.','It was noisy and wild.',['It had animals in it.','It was a long way away.']],['Her smile is sunshine.','Her smile makes people feel happy.',['Her smile is very hot.','She only smiles in summer.']],['His bedroom is a rubbish tip.','It is very messy.',['He sleeps in a bin.','It is outside.']],['The runner was as fast as lightning.','She ran extremely fast.',['She ran in a storm.','She glowed.']],['Shadows crept across the wall.','They moved slowly and quietly.',['They were alive.','They ran away.']],['The sun smiled down on us.','It was a warm, pleasant day.',['The sun had a face.','It was nearly night.']],['The old stairs groaned under my feet.','They made a low creaking noise.',['They were in pain.','They fell down.']],['He was as brave as a lion.','He was very brave.',['He looked like a cat.','He roared loudly.']],['The lake was as smooth as glass.','There were no waves at all.',['It was made of glass.','It was easy to break.']],['Life is a long road.','Life is like a journey.',['Life is full of cars.','Life is very hard and flat.']]].forEach(([s,r,b],i)=>items.push(it('w'+i,'meaning','meaning',()=>MC('What does the writer mean?',r,b,{quote:s,long:1,why:`It isn't meant exactly. ${r}`}))));
 level('w11','Painting with words',5,{t:'Writers compare things to paint a picture in your head.',ex:[['simile','as quiet *as* a mouse'],['metaphor','the road *was* a ribbon'],['personification','the wind *whispered*'],['alliteration','*s*lippery *s*nakes *s*lide']]},items)}
VOC('w12','Words in context',5,'When you meet a new word, the sentence around it is full of clues.',[['reluctant','not wanting to do something'],['abundant','more than enough']],`
reluctant|not wanting to do something|He was [reluctant] to leave the warm fire.
abundant|existing in large amounts|Fish were [abundant] in the clear river.
meticulous|taking great care over details|The watchmaker was [meticulous].
hostile|unfriendly, like an enemy|The crowd was [hostile] to the visiting team.
barren|with nothing growing|Nothing lived on the [barren] moor.
vivid|bright and very clear|She had a [vivid] dream about flying.
feeble|very weak|The torch gave a [feeble] glow.
resilient|able to recover from difficulties|Weeds are [resilient] and soon grow back.
obsolete|no longer used|Phones made the machine [obsolete].
cunning|clever in a sly way|The [cunning] fox opened the gate.
inevitable|certain to happen|With the dam cracked, a flood was [inevitable].
sceptical|not sure that something is true|I was [sceptical] about the ghost story.
tranquil|calm and peaceful|The garden was [tranquil] at dawn.
immense|extremely large|An [immense] glacier filled the valley.
drowsy|nearly asleep|The warm bus made us [drowsy].
candid|honest and open|Be [candid]: did you like it?`);
SYN('w13','Synonyms and antonyms',6,'A *synonym* means nearly the same. An *antonym* means the opposite.',[['generous → selfish','antonyms'],['rapid = swift','synonyms']],`
generous|charitable|selfish,stingy
ancient|antique|modern
conceal|hide|reveal
expand|enlarge|shrink
victory|triumph|defeat
permanent|lasting|temporary
arrogant|haughty|humble
scarce|rare|plentiful
hazardous|perilous|safe
accept|receive|refuse
optimistic|hopeful|pessimistic
flexible|bendy|rigid
praise|applaud|criticise
transparent|see-through|opaque
diligent|hard-working|lazy
hasty|rushed|patient
descend|sink|ascend
courteous|polite|rude
vacant|unoccupied|occupied
timid|shy|bold`,1);
/* idioms and formal words */
{const I=[['It costs an arm and a leg.','It is very expensive.',['It is dangerous.','It hurts a lot.']],["It's raining cats and dogs.",'It is raining very hard.',['Animals are falling.','The rain is noisy and warm.']],['Break a leg!','Good luck!',['Be careful!','Go away!']],['She let the cat out of the bag.','She told a secret.',['She freed her pet.','She lost her bag.']],["It's a piece of cake.",'It is very easy.',['It is sweet.','It is small.']],['I have butterflies in my stomach.','I am nervous.',['I am hungry.','I ate too fast.']],['He got cold feet.','He became too scared to do it.',['He lost his shoes.','He went paddling.']],['Hold your horses!','Wait a moment!',['Ride faster!','Be brave!']],['We are in the same boat.','We have the same problem.',['We are sailing.','We are the same age.']],['She has a chip on her shoulder.','She is still cross about something.',['She dropped her lunch.','She has hurt her arm.']],['He spilled the beans.','He gave away the secret.',['He made a mess.','He was clumsy.']],['Once in a blue moon.','Very rarely.',['Every night.','In winter.']],['Under the weather.','Feeling ill.',['Out in the rain.','Feeling cold.']],['Hit the nail on the head.','Say exactly the right thing.',['Build something.','Have a headache.']]],
 F=[['ask for','request'],['find out','discover'],['get','obtain'],['need','require'],['help','assist'],['buy','purchase'],['tell','inform'],['start','commence'],['end','conclude'],['let','permit'],['go up','increase'],['say sorry','apologise'],['put off','postpone'],['think about','consider'],['look into','investigate'],['fix','repair']],items=[];
 I.forEach(([s,r,b],i)=>items.push(it('i'+i,'idiom','idiom',()=>MC('What does this saying really mean?',r,b,{quote:s,long:1,why:`It is an idiom, a saying that does not mean what it says. It means: ${r.replace(/[.!]$/,'').toLowerCase()}.`}))));
 F.forEach(([a,b],i)=>{items.push(it('f'+i,'formal','formal',()=>MC(`Which is the more formal way to say "${a}"?`,b,mix(F.filter((_,j)=>j!==i)).slice(0,2).map(x=>x[1]).concat([]),{n:3,why:`*${cap(b)}* is formal. *${cap(a)}* is how we chat.`})));
  items.push(it('g'+i,'chatty','formal',()=>MC(`Which means the same as "${b}" in everyday speech?`,a,mix(F.filter((_,j)=>j!==i)).map(x=>x[0]),{n:4,why:`*${cap(b)}* is formal. *${cap(a)}* is how we chat.`})))});
 level('w14','Sayings and smart words',6,{t:'Some sayings do not mean what they say. And some words suit a letter to the mayor better than a chat with a friend.',ex:[['a piece of cake','very easy'],['ask for → request','chatty → formal']]},items)}
/* ================= Sentence Express ================= */
const trainWhy='A sentence starts with a capital letter, ends with a full stop and makes sense.';
const TR='Put the train in order to make a sentence.';
{const S=lines(`I|can|run.
The|cat|sat.
We|like|jam.
He|is|sad.
The|dog|ran.
Mum|is|here.
I|see|a|bug.
She|has|a|hat.
We|had|a|nap.
The|sun|is|hot.
I|am|on|a|bus.
The|fox|is|red.
The|pig|is|big.
We|can|hop.
Dad|had|a|hug.
A|hen|sat|on|me.
The|duck|can|swim.
I|got|a|pet.
The|frog|sat|on|a|log.
My|bag|is|red.`),PICS={"I can run.":'🏃',"The cat sat.":'🐱',"The dog ran.":'🐶',"I see a bug.":'🐛',"She has a hat.":'🎩',"The sun is hot.":'☀️',"I am on a bus.":'🚌',"The fox is red.":'🦊',"The pig is big.":'🐷',"The duck can swim.":'🦆',"We had a nap.":'😴',"Dad had a hug.":'🤗',"My bag is red.":'👜',"A hen sat on me.":'🐔',"He is sad.":'😢'},items=[];
 S.forEach(s=>{const t=s.replace(/\|/g,' ');items.push(it(t,'order','o',()=>ORDER('Listen, then put the train in order.',s,{say:['Listen, then put the train in order.',t],rep:[t],pic:PICS[t]||'',why:trainWhy})));
  if(PICS[t])items.push(it(t,'read','r',()=>MC('Read it. Tap the picture.',{e:PICS[t],t:''},mix(Object.values(PICS).filter(p=>p!==PICS[t])).slice(0,2).map(e=>({e,t:''})),{word:t,sm:1,nosay:1,after:t,n:3,why:`It says: *${t}*`})));
  const w=s.split('|');items.push(it('n'+t,'count','c',()=>MC('How many words can you see?',''+w.length,['2','3','4','5','6'],{word:t,sm:1,big:1,say:['How many words can you see?'],why:`Count the spaces: *${w.join(' · ')}*. That is ${w.length} words.`,n:3})))});
 level('g1','First sentences',0,{t:'A sentence is a train of words. It starts with a capital letter and ends with a full stop.',ex:[['The | cat | sat.','🐱','The cat sat.'],['I | can | run.','🏃','I can run.']]},items)}
/* order levels with checked alternatives */
const ORD=(id,n,y,les,ex,rows,why,extra)=>{const items=[];lines(rows).forEach((r,i)=>{const[a,w]=r.split('#'),all=a.split('/').map(s=>s.trim());items.push(it(all[0],'order','o',()=>ORDER(TR,all,{why:w?w.trim():why,say:y<3?[TR]:null})))});level(id,n,y,{t:les,ex},items.concat(extra||[]))};
{const x=[];const FX=lines(`dog the barked.|The dog barked.|The Dog barked|the dog barked.
We went home.|We went home.|we went home.|We went home
My cat is asleep.|My cat is asleep.|my cat is asleep.|My cat is asleep
I can see a ship.|I can see a ship.|i can see a ship.|I can see a ship
The moon is bright.|The moon is bright.|the moon is bright|The moon is bright
She fed the hens.|She fed the hens.|she fed the hens.|She fed the hens
It is raining.|It is raining.|it is raining.|It is raining
Dad made lunch.|Dad made lunch.|dad made lunch.|Dad made lunch
We sat by the fire.|We sat by the fire.|we sat by the fire|We sat by the fire
The king was cross.|The king was cross.|the king was cross.|The king was cross`);FX.forEach(r=>{const[,a,b,c]=r.split('|');x.push(it(a,'spot','s',()=>MC('Which sentence is written correctly?',a,[b,c],{long:1,n:3,say:['Which sentence is written correctly?'],why:trainWhy})))});
 const FR=lines(`The big brown bear.|The bear is asleep.|In the garden.
Went to the shop.|We went to the shop.|A red shop.
A cup of tea.|Gran likes tea.|Very hot tea.
Under the bed.|The cat hid.|My old bed.
Jumping up and down.|The frog jumped.|A green frog.
The tall tree.|The tree fell down.|On a windy day.
My best friend.|My friend can swim.|In the water.
Rain and snow.|It snowed all day.|Cold white snow.
A loud noise.|The baby cried.|All night long.
With a long tail.|The mouse ran away.|A little mouse.`);FR.forEach(r=>{const[b,a,c]=r.split('|');x.push(it(a,'whole','w',()=>MC('Which one is a whole sentence?',a,[b,c],{long:1,n:3,say:['Which one is a whole sentence?'],why:`*${a.replace(/[.!?]$/,'')}* tells you who, and what they did. The others leave a part out.`})))});
ORD('g2','Sentence trains',1,'Every sentence needs to make sense on its own. Read it out loud to check.',[['The | bird | built | a | nest.','🐦','The bird built a nest.']],`
The|bird|built|a|nest.
We|went|to|the|beach.
My|dog|has|a|long|tail.
The|boy|lost|his|shoe.
I|like|to|play|football.
She|read|a|funny|book.
The|train|was|very|late.
Dad|made|us|some|toast.
A|snail|is|very|slow.
We|saw|a|big|ship.
The|moon|came|out.
My|sister|has|red|boots.
The|baby|is|fast|asleep.
Bees|can|make|honey.
I|fell|in|the|mud.
The|frog|jumped|into|the|pond.
He|put|on|his|coat.
We|all|sang|a|song.
Mum|was|late|for|work.
The|queen|sat|on|a|throne.`,trainWhy,x)}
/* one or many */
{const P=lines(`cat:cats:🐱
dog:dogs:🐶
box:boxes:📦
fox:foxes:🦊
bus:buses:🚌
dish:dishes:🍲
star:stars:⭐
witch:witches:🧙
apple:apples:🍎
dress:dresses:👗
frog:frogs:🐸
brush:brushes:🖌️
book:books:📖
watch:watches:⌚
egg:eggs:🥚
glass:glasses:🥛
hat:hats:🎩
peach:peaches:🍑
bee:bees:🐝
kiss:kisses:💋`).map(s=>s.split(':')),items=[];
 P.forEach(([a,b,e])=>{const es=b===a+'es';const bad=[es?a+'s':a+'es',a+"'s"];
  items.push(it(a,'plural',es?'es':'s',()=>MC(`One ${a}, two...`,b,bad,{pics:[e,e],n:3,say:[`One ${a}, two...`],rep:[b],repAfter:1,why:es?`*${cap(a)}* ends with a hissing sound, so add *es*: *${b}*.`:`Just add *s*: *${b}*.`})));
  items.push(it(a,'isare','v',()=>{const many=Math.random()<.5;return MC('Which word fits the gap?',many?'are':'is',many?['is']:['are'],{gap:many?`The ${b} ___ here.`:`The ${a} ___ here.`,say:['Which word fits the gap?'],two:1,why:many?`More than one: the ${b} *are* here.`:`Just one: the ${a} *is* here.`})}))});
 level('g3','One or many',1,{t:'Add *s* for more than one. After *s*, *x*, *sh* or *ch*, add *es*, because you can hear an extra beat.',ex:[['one cat, two cats','🐱🐱','cats'],['one box, two boxes','📦📦','boxes']]},items)}
{const A=lines(`I have a cat|I have a dog.
The sun came out|the rain stopped.
Tom sat down|he had a drink.
We went to the zoo|we saw a lion.
She put on her hat|she went out.
Dad cooks|Mum washes up.
The bell rang|we lined up.
It was dark|I was tired.
The frog hopped|it fell in the pond.
I found a shell|I gave it to Gran.
We sang|we danced.
The wind blew|the leaves fell.
He got on his bike|he rode home.
The dog dug a hole|he hid his bone.`),items=[];
 A.forEach(s=>{const[a,b]=s.split('|');items.push(it(a,'gap','and',()=>MC('Which word joins the sentence?','and',['the','is','a'],{gap:`${a} ___ ${b}`,n:3,say:['Which word joins the sentence?'],rep:[`${a} and ${b}`],repAfter:1,why:'*And* joins two ideas together.'})));
  items.push(it(a+'o','order','order',()=>ORDER('Join the ideas. Put the train in order.',[`${a}|and|${b}`],{say:['Join the ideas. Put the train in order.'],why:'*And* goes in the middle, between the two ideas.'})));
  items.push(it(a+'s','best','best',()=>MC('Which one is joined correctly?',`${a} and ${b}`,[`${a} ${b}`,`And ${a.replace(/^(The|We|She|It|He)\b/,m=>m.toLowerCase())} ${b}`],{long:1,n:3,say:['Which one is joined correctly?'],why:'*And* goes between the two ideas to join them.'})))});
 level('g4','Join it with and',1,{t:'*And* is like a coupling on a train. It joins two ideas in one sentence.',ex:[['I sang *and* I danced.','two ideas, one sentence','We sang and we danced.']]},items)}
/* word classes: tap */
const TAPS=(rows,ask,why,o={})=>lines(rows).map((s,i)=>it(ask.slice(0,18)+i,'tap',o.g||ask,()=>TAP(ask,s,{why,say:o.say?[ask]:null})));
{const items=[
 ...TAPS(`The [girl] sang.
A [dog] barked loudly.
The [bus] is late.
My [sister] laughed.
The [rain] stopped.
That [clock] is slow.
A tiny [mouse] squeaked.
The old [king] slept.
His [bike] was broken.`,'Tap the noun.','A noun is a word for a person, animal, place or thing.',{g:'noun',say:1}),
 ...TAPS(`The horse [jumped] high.
We [built] a den.
The baby [slept] peacefully.
Birds [sing] sweetly.
She [painted] a big picture.
The ice [melted] slowly.
Ravi [knows] the answer.
My tooth [fell] out.
The lion [roared] loudly.`,'Tap the verb.','A verb tells you what someone does, thinks or is.',{g:'verb',say:1}),
 ...TAPS(`The [tall] tree fell.
I drank some [cold] milk.
She has [curly] hair.
A [grumpy] troll shouted.
We climbed a [steep] hill.
The [shiny] coin rolled away.
He wore a [silly] hat.
The soup is [hot].
A [noisy] parrot woke me.`,'Tap the adjective.','An adjective describes a noun. It tells you what something is like.',{g:'adjective',say:1}),
 ...TAPS(`She ran [quickly].
The snail moved [slowly].
He spoke [quietly].
The lion roared [loudly].
We waited [patiently].
The choir sang [beautifully].
Tom [carefully] opened the box.
The team played [badly].
Snow fell [silently].`,'Tap the adverb.','This adverb tells you how something was done. Many adverbs end in *-ly*.',{g:'adverb',say:1})];
 const WC=[['noun','giraffe,castle,kitchen,teacher,river,elephant'],['verb','eat,sing,carry,write,bring,forget'],['adjective','happy,tiny,sleepy,angry,lovely,hungry'],['adverb','slowly,happily,bravely,gently,sadly,neatly']];
 WC.forEach(([c,w])=>w.split(',').forEach(x=>items.push(it('c'+x,'class',c,()=>MC(`Which word is ${/^[aeiou]/.test(c)?'an':'a'} ${c}?`,x,WC.filter(z=>z[0]!==c).map(z=>pk(z[1].split(','))),{why:{noun:`*${cap(x)}* is a noun: it names a person, animal or thing.`,verb:`*${cap(x)}* is a verb: you can do it.`,adjective:`*${cap(x)}* is an adjective: it describes a noun.${x==='lovely'?' Not every word ending in *-ly* is an adverb!':''}`,adverb:`*${cap(x)}* is an adverb: it tells you how something is done.`}[c]})))));
 level('g5','Word jobs',2,{t:'Every word in a sentence has a job.',ex:[['noun','names something: *dog*'],['verb','what happens: *barked*'],['adjective','describes a noun: *big*'],['adverb','can say how: *loudly*']]},items)}
const CONJ=(rows,g,why)=>lines(rows).map((r,i)=>{const[s,o]=r.split('|'),w=s.match(/\[(.+?)\]/)[1];return it(g+i,'conj',g,()=>MC('Which joining word makes sense?',w,o.split(','),{gap:s.replace(/\[.+?\]/,'___'),n:3,why:why[w.toLowerCase()]||why._}))});
{const why={because:'*Because* gives the reason.',when:'*When* tells you the time it happens.',if:'*If* tells you what it depends on.',that:'*That* joins what is said, thought or known.',but:'*But* shows a surprise or a difference.',or:'*Or* gives a choice.',and:'*And* adds one idea to another.'};
 const items=[...CONJ(`I wore my coat [because] it was cold.|or,but
She cried [because] she was hurt.|but,or
We ran [because] we were late.|or,but
He can't play [because] his arm is broken.|or,but
The plant died [because] nobody watered it.|or,but
I brush my teeth [when] I get up.|but,or
The bell rings [when] school ends.|or,but
Owls hunt [when] it gets dark.|but,or
You can come [if] you ask your mum.|or,but
We will get wet [if] it rains.|or,but
Ice melts [if] you heat it.|or,but
I think [that] it will snow.|or,but
She said [that] she was busy.|or,if
I hope [that] you get better soon.|but,or
I like peas [but] I hate carrots.|if,because
He is small [but] he is strong.|if,because
We looked everywhere [but] we couldn't find it.|if,or
It was sunny [but] it was freezing.|if,because
Do you want milk [or] water?|but,because
Shall we walk [or] take the bus?|but,because
Is it a rabbit [or] a hare?|but,because
Hurry up [or] you will miss the train.|that,because`,'conj',why),
 ...lines(`I took an umbrella because|it was raining.|I am seven.
We stayed inside because|there was a storm.|the door is brown.
If you touch the oven,|you will burn your hand.|it was Tuesday.
When the sun sets,|it gets dark.|I like jam.
I was hungry, but|there was no food.|I ate the sky.
If I had wings,|I would fly.|I have a pencil.
The dog barked because|he heard a noise.|his name is Rex.
When it snows,|we make snowmen.|the sun is a star.
I love swimming, but|I hate getting water in my eyes.|because the pool.
You can read a book or|you can draw a picture.|the book was long.`).map((r,i)=>{const[a,b,c]=r.split('|');return it('e'+i,'finish','finish',()=>MC('Which ending makes sense?',b,[c],{quote:a+' ...',long:1,two:1,why:`The two parts belong together: *${a} ${b}*`}))}),
 ...lines(`I|was|late|because|I|missed|the|bus.
We|can|play|if|you|finish|your|lunch.
The|cat|hid|when|it|heard|thunder.
I|know|that|you|are|kind.
He|fell|but|he|did|not|cry.
You|can|walk|or|take|the|bus.
She|smiled|because|she|had|won.
Call|me|when|you|get|home./Call|me|when|you|get|home.`).map((r,i)=>it('o'+i,'order','order',()=>ORDER(TR,[r.split('/')[0]],{why:'The joining word links the two halves.'})))];
 level('g6','Joining words',2,{t:'Joining words link ideas. Each one does a different job.',ex:[['because','gives a reason'],['when','tells you the time'],['if','says what it depends on'],['but','shows a difference'],['or','gives a choice']]},items)}
{const V=lines(`play:played:playing
go:went:going
run:ran:running
see:saw:seeing
eat:ate:eating
swim:swam:swimming
make:made:making
write:wrote:writing
jump:jumped:jumping
drink:drank:drinking
sing:sang:singing
come:came:coming
buy:bought:buying
fly:flew:flying
sit:sat:sitting
take:took:taking`).map(s=>s.split(':')),bad={go:'goed',run:'runned',see:'seed',eat:'eated',swim:'swimmed',make:'maked',write:'writed',drink:'drinked',sing:'singed',come:'comed',buy:'buyed',fly:'flied',sit:'sitted',take:'taked',play:'plaid',jump:'jumpt'},items=[];
 V.forEach(([a,b,c])=>items.push(it(a,'past','past',()=>MC(`Today I ${a}. Yesterday I...`,b,[bad[a],a],{n:3,why:/ed$/.test(b)?`Add *ed* for the past: *${b}*.`:`*${cap(a)}* is a rebel: the past is *${b}*, not *${bad[a]}*.`}))));
 lines(`Yesterday we [went] to the park.|go
Last night I [saw] a fox.|see
These days she [walks] to school.|walked
Look! The baby [is crying].|was crying
At six o'clock last night I [was eating] tea.|am eating
Right now, they [are playing] outside.|were playing
Last week he [broke] his arm.|breaks
While we [were sleeping], it snowed.|are sleeping
Long ago, dinosaurs [lived] on Earth.|live
Listen! Someone [is knocking] at the door.|was knocking
When I was two, I [had] a teddy.|have
The film [was] on yesterday.|is`).forEach((s,i)=>{const[t,o]=s.split('|'),w=t.match(/\[(.+?)\]/)[1];items.push(it('t'+i,'tense','tense',()=>MC('Which one fits the time?',w,[o],{gap:t.replace(/\[.+?\]/,'___'),two:1,why:/(Yesterday|Last|last night|While|Long|was two|yesterday)/.test(t)?`This happened in the past, so use *${w}*.`:`This happens now, so use *${w}*.`})))});
 lines(`I played football.|past
She is reading.|present
We were laughing.|past
He runs fast.|present
They sang a song.|past
I am hiding.|present
The wind blew.|past
It smells nice.|present
The dog was barking.|past
We like cheese.|present
Dad cooked dinner.|past
You are standing on my foot.|present`).forEach((s,i)=>{const[t,w]=s.split('|');items.push(it('p'+i,'when','when',()=>MC('Is this the past or the present?',w,[],{fixed:['past','present'],quote:t,why:w==='past'?'It has already happened, so it is the past.':'It is happening now, so it is the present.'})))});
 level('g7','Then and now',2,{t:'Verbs change to show time. *Walk* is now, *walked* is before now.',ex:[['I *play* → I *played*','add ed'],['I *go* → I *went*','a rebel verb'],['I *am* playing','happening right now'],['I *was* playing','going on in the past']]},items)}
{const S={statement:['The moon goes round the Earth.','My shoes are muddy.','We have two cats.','It is snowing.','Snakes have no legs.','The shop shuts at six.'],question:['Where is my other sock?','Do you like cheese?','How old are you?','Can penguins fly?','Who ate my cake?','What time is it?'],command:['Close the door.','Stir the soup.','Put your coat on.','Turn left at the lights.','Give me the map.','Wash your hands.'],exclamation:['What a huge spider that is!','How kind you are!','What a mess you have made!','How cold it is!','What big teeth you have!','How fast he runs!']},W={statement:'It tells you something.',question:'It asks something, so it needs a question mark.',command:'It tells someone to do something, and starts with a bossy verb.',exclamation:'It starts with *What* or *How* and shows strong feeling.'},T=Object.keys(S),items=[];
 T.forEach(t=>S[t].forEach((s,i)=>{items.push(it(t+i,'type',t,()=>MC('What kind of sentence is it?',t,T,{fixed:T,quote:s,why:W[t]})));items.push(it('f'+t+i,'find',t,()=>MC(`Which one is ${/^[aeiou]/.test(t)?'an':'a'} ${t}?`,s,T.filter(x=>x!==t).map(x=>pk(S[x])),{long:1,why:W[t]})))}));
 level('g8','Four kinds of sentence',2,{t:'There are four kinds of sentence.',ex:[['statement','It is raining.'],['question','Is it raining?'],['command','Fetch an umbrella.'],['exclamation','What a wet day it is!']]},items)}
{const why={_:'Read the whole sentence with the word in it. Only this one makes sense.',after:'*After* means later than.',before:'*Before* means earlier than.',while:'*While* means during the same time.',so:'*So* gives the result.',although:'*Although* shows a surprise.',because:'*Because* gives the reason.',until:'*Until* means up to that time.',during:'*During* means in the middle of an event.',under:'*Under* tells you the place: lower than.',therefore:'*Therefore* gives the result.'};
 const items=[...CONJ(`Wash your hands [before] you eat.|although,so
We cheered [after] our team won.|although,before
I read my book [while] I waited for the bus.|so,before
It was raining, [so] we stayed in.|before,although
We went out [although] it was raining.|so,until
Stay here [until] I come back.|so,although
The torch died, [so] we lit a candle.|although,until
She won the race [although] she fell over.|so,until
Brush your teeth [before] you go to bed.|although,so
The baby slept [while] we ate our tea.|although,so
He was tired [because] he had been up all night.|although,until
Wait [until] the paint is dry.|although,so`,'conj',why),
 ...CONJ(`The mouse hid [under] the bed.|during,since
Nobody spoke [during] the film.|under,above
The plane flew [above] the clouds.|during,since
We have lived here [since] 2020.|during,above
She walked [through] the tunnel.|during,since
The cat sat [between] the two chairs.|during,since
He was late [because of] the snow.|under,through
We ate popcorn [at] the cinema.|because of,since`,'prep',{_:'A preposition shows place, time or cause. Read it with the word in to check.'}),
 ...lines(`We went swimming [before] lunch.|time
The ball rolled [under] the car.|place
The match stopped [because of] the rain.|cause
The bats sleep [during] the day.|time
She hid [behind] the curtain.|place
He slipped [because] the floor was wet.|cause
[Next], add two eggs.|time
[Soon] it will be spring.|time
The path goes [through] the wood.|place
It was late, [so] we went home.|cause
The bird landed [on] the roof.|place
[Therefore], the lift was shut.|cause`).map((r,i)=>{const[s,t]=r.split('|');return it('k'+i,'job','job',()=>MC('What does the bold word show?',t,[],{fixed:['time','place','cause'],quote:s.replace('[','*').replace(']','*'),why:{time:'It tells you *when*.',place:'It tells you *where*.',cause:'It tells you *why*.'}[t]}))}),
 ...lines(`We|ate|our|lunch|under|a|tree.
I|was|happy|because|we|won.
The|dog|slept|while|we|worked.
We|waited|until|the|rain|stopped.
She|hid|her|key|under|a|stone./She|hid|a|key|under|her|stone.
He|smiled|although|he|was|tired.`).map((r,i)=>it('o'+i,'order','order',()=>ORDER(TR,r.split('/'),{why:'Find who or what the sentence is about first.'})))];
 level('g9','Time, place and cause',3,{t:'Some words tell you when, where or why.',ex:[['time','*before*, *after*, *while*, *soon*'],['place','*under*, *behind*, *through*'],['cause','*because*, *so*, *therefore*']]},items)}
{const N=lines(`apple:an
igloo:an
hour:an
umbrella:an
honest man:an
elephant:an
old car:an
orange scarf:an
egg:an
uniform:a
unicorn:a
house:a
yellow bag:a
one-eyed pirate:a
banana:a
useful tool:a
horse:a
young owl:a
big egg:a
ugly troll:an
heavy bag:a
empty jar:an`).map(s=>s.split(':')),items=[];const odd={hour:"The *h* is silent, so it starts with a vowel sound.",'honest man':"The *h* is silent, so it starts with a vowel sound.",uniform:'It starts with a "you" sound, not a vowel sound.',unicorn:'It starts with a "you" sound, not a vowel sound.','useful tool':'It starts with a "you" sound, not a vowel sound.','one-eyed pirate':'It starts with a "w" sound, not a vowel sound.'};
 N.forEach(([w,a])=>items.push(it(w,'aan',a,()=>MC('Which one fits: a or an?',a,[],{fixed:['a','an'],gap:`___ ${w}`,big:1,why:odd[w]||(a==='an'?`*${cap(w)}* starts with a vowel sound, so use *an*.`:`*${cap(w)}* starts with a consonant sound, so use *a*.`)}))));
 lines(`When the bell rang,|we ran outside.|0
Because it was late,|we went to bed.|0
I will help you|if you ask nicely.|1
The cat purred|while I stroked it.|1
Although he was small,|he was very strong.|0
We played cards|until the power came back.|1
If you see a shark,|stay calm.|0
She laughed|when the clown fell over.|1
Before you cross,|look both ways.|0
They kept walking|although they were tired.|1
After the storm passed,|the sun came out.|0
Dad was cross|because I broke a plate.|1`).forEach((r,i)=>{const[a,b,k]=r.split('|');const main=k==='0'?b:a,sub=k==='0'?a:b;items.push(it('m'+i,'clause','main',()=>MC('Which part is the main clause?',main,[sub],{quote:a+' '+b,long:1,two:1,why:'The main clause makes sense on its own as a sentence.'})));items.push(it('s'+i,'sub','sub',()=>TAP('Tap the joining word that starts the extra clause.',(a+' '+b).split(' ').map(w=>w===sub.split(' ')[0]?`[${w}]`:w).join(' '),{why:`*${cap(sub.split(' ')[0].toLowerCase())}* starts the clause that cannot stand on its own.`})))});
 level('g10','A, an and clauses',3,{t:'Use *an* before a vowel *sound*. A *clause* is a group of words with a verb. The main clause can stand on its own.',ex:[['*an* owl, *a* hat','vowel sound or not'],['*an* hour','the h is silent'],['*We ran home* when it rained.','main clause']]},items)}
{const items=[];lines(`I [have lost] my key, so I can't get in.|losed
She [has eaten] all the biscuits.|has ate
We [have been] to France twice.|have went
He [has broken] his leg.|has broke
They [have gone] out. Nobody is home.|have went
I [have seen] that film before.|have saw
The bird [has flown] away.|has flew
You [have grown] so tall!|have growed
Mum [has written] a letter.|has wrote
I [have done] my homework.|have did
We [have known] each other for years.|have knew
The lake [has frozen].|has froze
She [has taken] my pen.|has took
The bell [has rung].|has rang
I [have drunk] all my milk.|have drank
Somebody [has stolen] the crown!|has stole
We [have begun] the race.|have began
He [has given] me his ticket.|has gave
The baby [has fallen] asleep.|has fell
I [have chosen] the blue one.|have chose`).forEach((s,i)=>{const[t,o]=s.split('|'),w=t.match(/\[(.+?)\]/)[1],base=w.split(' ')[1];items.push(it('g'+i,'perf','perf',()=>MC('Which one is right?',w,[o],{gap:t.replace(/\[.+?\]/,'___'),two:1,why:`After *have* or *has*, use *${base}*.`})));
  items.push(it('t'+i,'find','find',()=>TAP('Tap the two words that make the verb.',t.replace(/\[(\w+) (\w+)\]/,'[$1] [$2]'),{why:`*${cap(w)}*: *have* or *has*, plus the verb.`})))});
 level('g11','Have you ever?',3,{t:'Use *have* or *has* with a verb to talk about something that still matters now.',ex:[['I *have lost* my key.','so I am still locked out'],['She *has gone* home.','so she is not here'],['go, went, *gone*','not "have went"']]},items)}
{const items=[];lines(`We [were] at the park.|was
I [was] tired.|were
They [were] singing.|was
You [were] right.|was
I [did] it yesterday.|done
She [saw] him last week.|seen
We [did] our best.|done
He [isn't] coming.|ain't
Those [are] mine.|is
I want [those] shoes.|them
She [came] home late.|come
Yesterday we [ran] all the way.|run
I [have] never been there.|has
You should [have] told me.|of
He could [have] won.|of
I don't want [any].|none
We didn't see [anything].|nothing
Tom and [I] went fishing.|me
It is for Sam and [me].|I
She sings [beautifully].|beautiful`).forEach((s,i)=>{const[t,o]=s.split('|'),w=t.match(/\[(.+?)\]/)[1];const why={have:'It sounds like "should of", but it is *have*.',any:"*Don't* already says no, so use *any*.",anything:"*Didn't* already says no, so use *anything*.",I:'Take Tom away: *I went fishing*.',me:'Take Sam away: *It is for me*.',those:'*Those* goes before a noun. *Them* does not.',beautifully:'It tells you how she sings, so use the adverb.'}[t.includes('never been')?'x':w]||`In Standard English we write *${t.replace(/[\[\]]/g,'').split(' ').slice(0,t.split(' ').findIndex(x=>x.includes('['))+1).join(' ').replace(/[.,]$/,'')}*.`;items.push(it('s'+i,'std','std',()=>MC('Which one is Standard English?',w,[o],{gap:t.replace(/\[.+?\]/,'___'),two:1,why})))});
 lines(`Mia lost [Mia's] hat.|her|his
The dog wagged [the dog's] tail.|its|it's
Ben and Zoe said [Ben and Zoe] were cold.|they|them
The teacher smiled at Raj and gave [Raj] a sticker.|him|he
I saw the twins and waved to [the twins].|them|they
My gran is kind. [My gran] bakes me cakes.|She|Her
The cup fell and [the cup] broke.|it|its
Dad and I cooked, then [Dad and I] ate.|we|us
Our team won, so the crowd cheered for [our team].|us|we
Leo found a key, but [Leo] lost it again.|he|him`).forEach((s,i)=>{const[t,a,b]=s.split('|');items.push(it('p'+i,'pron','pron',()=>MC('Which pronoun can replace the bold words?',a,[b],{quote:t.replace('[','*').replace(']','*'),two:1,why:`*${a}* stands in for the name, so you don't have to repeat it.`})));});
 lines(`The [children] were cold, so [they] went in.
Sam dropped [his] ice cream.
[She] lost [her] glasses.
The bird fed [its] chicks.
[We] waved, but [they] drove past.
Please pass [me] the salt.
Ella and Joe took [their] dog out.
[I] saw [you] at the shop.`.replace('[children]','children')).forEach((s,i)=>items.push(it('t'+i,'tap','tap',()=>TAP(s.split('[').length>2?'Tap the two pronouns.':'Tap the pronoun.',s,{why:'A pronoun stands in for a noun: *I*, *she*, *they*, *his*, *its*.'}))));
 level('g12','Standard English and pronouns',4,{t:'Standard English is the kind we use in writing. *Pronouns* stand in for nouns so we need not repeat them.',ex:[['We *were*, not we was','Standard English'],['should *have*, not should of','Standard English'],['Mia lost *her* hat.','pronoun']]},items)}
{const items=[];lines(`the dog|the small brown dog with muddy paws|the dog ran quickly
a house|a tall, crooked house on the hill|a house was sold
the teacher|the strict maths teacher with curly hair|the teacher shouted loudly
the sea|the wild grey sea beyond the harbour|the sea was cold
a tree|an ancient oak tree with twisted roots|a tree fell suddenly
the boat|the tiny wooden boat with a patched sail|the boat sank quickly
the monster|the hairy purple monster under my bed|the monster growled at me
a cake|a sticky chocolate cake with candles|a cake burned badly
my friend|my funny friend from Leeds|my friend laughed
the castle|the ruined castle by the lake|the castle crumbled
a coat|a long red coat with gold buttons|a coat was lost
the cat|the lazy ginger cat on the sofa|the cat slept well`).forEach((r,i)=>{const[a,b,c]=r.split('|');items.push(it('e'+i,'expand','expand',()=>MC(`Which one adds the most detail to "${a}" but is still only a noun phrase?`,b,[c,a],{long:1,n:3,why:'A noun phrase has no main verb. It adds adjectives before the noun and more detail after it.'})))});
 lines(`[The|old|clock] stopped.
We crossed [a|narrow|wooden|bridge].
[My|best|friend] moved to Spain.
I found [a|shiny|gold|coin].
[Those|noisy|geese] woke me.
She wore [a|bright|yellow|coat].
[The|hungry|crocodile] snapped.
He opened [the|heavy|iron|gate].
[Three|muddy|boots] stood outside.
They ate [some|delicious|hot|soup].`).forEach((s,i)=>items.push(it('t'+i,'tapnp','np',()=>TAP('Tap every word in the noun phrase.',s.replace(/\[(.+?)\]/,(_,x)=>x.split('|').map(w=>`[${w}]`).join(' ')),{why:'The noun phrase is the noun and all the words that go with it.'}))));
 lines(`[Later that day], we went home.|when
[In the distance], a wolf howled.|where
[Without a sound], she closed the door.|how
[Early in the morning], the milk arrived.|when
[Under the bridge], a troll was waiting.|where
[As quick as a flash], he grabbed the rope.|how
[Next to the river], there is a mill.|where
[With great care], Ali lifted the egg.|how
[After the match], we had chips.|when
[Behind the shed], I found a hedgehog.|where
[Slowly and sadly], he walked away.|how
[Every Saturday], they visit Gran.|when`).forEach((r,i)=>{const[s,t]=r.split('|');items.push(it('a'+i,'front','front',()=>MC('What does the bold part tell you?',t,[],{fixed:['when','where','how'],quote:s.replace('[','*').replace(']','*'),why:`It is a fronted adverbial. It comes first and tells you *${t}*.`})));items.push(it('b'+i,'frontpick','front',()=>{const f=s.replace(/[\[\]]/g,''),j=f.indexOf(',');const m=f.slice(j+2,-1);return MC('Which sentence starts with a fronted adverbial?',f,[cap(m)+' '+f.charAt(0).toLowerCase()+f.slice(1,j)+'.'],{long:1,two:1,why:'A fronted adverbial comes at the front, before the main clause, followed by a comma.'})}))});
 level('g14','Bigger, better sentences',4,{t:'Grow a noun phrase with detail. Move the when, where or how to the front for variety.',ex:[['the dog → the *muddy* dog *with one ear*','expanded noun phrase'],['*After lunch*, we played.','fronted adverbial']]},items)}
{const items=[];lines(`The girl [who] lives next door is a pilot.|which,where
This is the book [which] made me cry.|who,where
The park [where] we play is closed.|who,which
The boy [whose] bike was stolen is upset.|who,which
The dragon, [whose] fire had gone out, began to cry.|who,where
I met a man [who] had been to the Moon.|which,where
That is the house [where] I was born.|which,who
The woman [whose] dog ran off is my aunt.|who,which
The cake [that] Dad made has gone.|who,where
The doctor [who] helped me was kind.|which,where
We saw a painting [which] was upside down.|who,where
There is the day [when] we met.|who,which
The knight, [whose] sword was broken, ran away.|which,who
The town [where] she grew up is by the sea.|who,which`.replace(/There is the day \[when\] we met\.\|who,which\n/,`I remember the day [when] we met.|who,where\n`)).forEach((r,i)=>{const[s,o]=r.split('|'),w=s.match(/\[(.+?)\]/)[1];items.push(it('r'+i,'rel','rel',()=>MC('Which word starts the relative clause?',w,o.split(','),{gap:s.replace(/\[.+?\]/,'___'),n:3,why:{who:'Use *who* for people.',which:'Use *which* for things and animals.',where:'Use *where* for places.',whose:'Use *whose* for something that belongs to someone.',that:'*That* can be used for things.',when:'Use *when* for times.'}[w]})))});
 lines(`My brother, |who loves maths,| is ten.
The car, |which was very old,| broke down.
Mr Patel, |whose shop sells sweets,| waved at us.
The beach, |where we found crabs,| was empty.
Our cat, |who hates rain,| stayed in.
The bridge, |which was built in 1850,| is closed.
Leah, |who can juggle,| joined the circus.
The forest, |where wolves once lived,| is quiet now.
My gran, |whose garden is huge,| grows pumpkins.
The parcel, |which arrived today,| is for you.`).forEach((r,i)=>{const p=r.split('|');items.push(it('c'+i,'relfind','find',()=>MC('Which part is the relative clause?',p[1].replace(/,$/,''),[p[0].replace(/, $/,'')+p[2],p[2].trim().replace(/\.$/,'')],{quote:p.join(''),n:3,long:1,why:'A relative clause gives extra detail about the noun. You can lift it out and the sentence still works.'})));items.push(it('o'+i,'reltrain','order',()=>ORDER('Put the relative clause in the right place.',[`${p[0].trim()}|${p[1].trim()}|${p[2].trim()}`],{why:'The relative clause goes straight after the noun it describes.'})))});
 level('g15','Who, which, whose',5,{t:'A *relative clause* adds detail about a noun. It often starts with *who*, *which*, *where*, *whose* or *that*.',ex:[['The boy *who won* is my cousin.','which boy?'],['The hat, *which was green*, blew away.','extra detail']]},items)}
{const items=[];const cert=lines(`It [will] rain today.|It [might] rain today.
We [must] leave now.|We [could] leave now.
She is [definitely] coming.|She is [possibly] coming.
He [will] win.|He [may] win.
They are [certainly] lost.|They are [perhaps] lost.
You [must] wear a helmet.|You [could] wear a helmet.
The shop [will] be open.|The shop [might] be open.
I [shall] tell her.|I [might] tell her.
That is [surely] the answer.|That is [maybe] the answer.
It is [definitely] a wolf.|It is [possibly] a wolf.`);
 cert.forEach((r,i)=>{const[a,b]=r.split('|').map(s=>s.replace(/[\[\]]/g,'*')),up=i%2;items.push(it('c'+i,'cert','cert',()=>MC('Which one sounds more certain?',a,[b],{long:1,two:1,why:'Words like *will*, *must* and *definitely* are stronger than *might*, *could* and *possibly*.'})));items.push(it('d'+i,'uncert','cert',()=>MC('Which one sounds less certain?',b,[a],{long:1,two:1,why:'*Might*, *may*, *could* and *possibly* show that you are not sure.'})))});
 lines(`You [should] drink more water.
We [might] go camping.
She [can] speak French.
I [will] phone you later.
It [could] be a trap.
He [must] tidy his room.
You [may] leave the table.
They [would] love this.
We [ought] to go.
[Shall] we dance?
Birds [can] fly.
The team [should] win.`).forEach((s,i)=>items.push(it('t'+i,'tapmodal','modal',()=>TAP('Tap the modal verb.',s,{why:'Modal verbs show how possible, certain or necessary something is: *can, could, may, might, must, shall, should, will, would, ought*.'}))));
 lines(`Perhaps|the bus is late.
Maybe|she forgot.
Surely|you can swim.`).forEach((r,i)=>{const[a,b]=r.split('|');items.push(it('a'+i,'advposs','adv',()=>TAP('Tap the adverb of possibility.',`[${a}] ${b}`,{why:`*${a}* tells you how likely it is.`})))});
 level('g16','How sure are you?',5,{t:'*Modal verbs* show how certain or necessary something is.',ex:[['It *will* snow.','certain'],['It *might* snow.','not sure'],['You *must* stop.','you have to']]},items)}
{const items=[];lines(`[Dogs] chase cats.|Dogs
The [chef] burned the toast.|chef
My [uncle] painted the fence.|uncle
[Rain] ruined the picnic.|Rain
The [goalkeeper] saved the penalty.|goalkeeper
A [thief] stole the painting.|thief
The [astronauts] repaired the ship.|astronauts
[She] wrote a poem.|She
The [storm] damaged our roof.|storm
Tiny [ants] carried the crumbs.|ants`).forEach((r,i)=>items.push(it('s'+i,'subj','subject',()=>TAP('Tap the noun that is the subject: who or what does the action.',r.split('|')[0],{why:'The subject is who or what does the action of the verb.'}))));
 lines(`The dog chased the [ball].
Mum baked a [cake].
The waves smashed the [boat].
Zara kicked the [stone].
The farmer sold his [cow].
We watched the [film].
The wind shook the [windows].
The spider caught a [fly].
Grandad mended my [bike].
The class planted a [tree].`).forEach((s,i)=>items.push(it('o'+i,'obj','object',()=>TAP('Tap the object: who or what the action is done to.',s,{why:'The object is who or what the action is done to.'}))));
 lines(`The dog chased the cat.|The cat was chased by the dog.
Sam broke the window.|The window was broken by Sam.
The queen opened the hospital.|The hospital was opened by the queen.
A wave hit the ship.|The ship was hit by a wave.
Mr Shah teaches our class.|Our class is taught by Mr Shah.
Someone has stolen my bag.|My bag has been stolen.
Bees make honey.|Honey is made by bees.
The crowd cheered the winner.|The winner was cheered by the crowd.
A fox ate the pie.|The pie was eaten by a fox.
The Romans built this road.|This road was built by the Romans.
They cancelled the match.|The match was cancelled.
The judge awarded the prize.|The prize was awarded by the judge.`).forEach((r,i)=>{const[a,p]=r.split('|');items.push(it('p'+i,'voice','voice',()=>{const q=Math.random()<.5;return MC('Is it active or passive?',q?'passive':'active',[],{fixed:['active','passive'],quote:q?p:a,why:q?'The subject has the action done *to* it, so it is passive.':'The subject *does* the action, so it is active.'})}));items.push(it('q'+i,'turn','voice',()=>MC('Which sentence says the same thing in the passive?',p,[a,cert2(p)],{quote:a,long:1,n:3,why:'In the passive, the thing that has the action done to it comes first.'})))});
 function cert2(p){return p.replace(/ (was|is|has been) /,m=>m===' has been '?' has ':m===' is '?' ':' ').replace(/ by /,' with ')}
 level('g17','Who did it?',6,{t:'The *subject* does the action. The *object* has it done to it. In the *passive*, the object moves to the front.',ex:[['*Dogs* chase *cats*.','subject, then object'],['The dog chased the cat.','active'],['The cat was chased by the dog.','passive']]},items)}
{const items=[];lines(`I am writing to request a refund.|Hey, can I have my cash back?|formal
We regret that the event has been cancelled.|Sorry, it's off!|formal
Please ensure that all windows are closed.|Shut the windows, will you?|formal
The results were unexpected.|I was gobsmacked by the results.|formal
Children are not permitted to enter.|Kids can't come in.|formal
Thank you for your prompt reply.|Cheers for getting back to me!|formal
The vehicle was severely damaged.|The car got totally smashed up.|formal
I would be grateful for your assistance.|Give us a hand?|formal
The meal was excellent.|That grub was epic!|formal
Visitors must not feed the animals.|Don't go feeding the animals, OK?|formal`).forEach((r,i)=>{const[a,b]=r.split('|');items.push(it('f'+i,'formal','formal',()=>MC('Which one suits a formal letter or notice?',a,[b],{long:1,two:1,why:'Formal writing avoids slang, chatty phrases and short forms.'})));items.push(it('i'+i,'chat','formal',()=>MC('Which one suits a message to a friend?',b,[a],{long:1,two:1,why:'With friends we use chatty words and short forms.'})))});
 lines(`If I [were] you, I would say sorry.|was,am
If she [were] taller, she could reach it.|was,is
I wish I [were] an eagle.|was,am
The teacher asked that he [be] quiet.|is,was
It is vital that everyone [be] on time.|is,are
If the king [were] here, he would be furious.|was,is
We demand that he [leave] at once.|leaves,left
I suggest that she [see] a doctor.|sees,saw`).forEach((r,i)=>{const[s,o]=r.split('|'),w=s.match(/\[(.+?)\]/)[1];items.push(it('s'+i,'subj','subjunctive',()=>MC('Which word gives the most formal version?',w,o.split(','),{gap:s.replace(/\[.+?\]/,'___'),n:3,why:w==='were'?'In very formal English, use *were* for wishes and things that are not true.':`After words like *ask that* or *vital that*, very formal English uses the plain verb *${w}*.`})))});
 lines(`[However], the plan failed.|contrast
[In addition], we need more tents.|adding
[As a result], the road flooded.|result
[On the other hand], cats are quieter.|contrast
[Furthermore], it is free.|adding
[Consequently], the match was stopped.|result
[For example], owls hunt at night.|example
[Therefore], we must act now.|result
[In contrast], deserts are dry.|contrast
[For instance], bees dance to share news.|example
[Moreover], the food was cold.|adding
[Nevertheless], she kept climbing.|contrast`).forEach((r,i)=>{const[s,t]=r.split('|');items.push(it('l'+i,'link','link',()=>MC('What job does the bold phrase do?',{contrast:'shows a contrast',adding:'adds a point',result:'gives a result',example:'gives an example'}[t],['shows a contrast','adds a point','gives a result','gives an example'],{quote:s.replace('[','*').replace(']','*'),fixed:['adds a point','shows a contrast','gives a result','gives an example'],why:`*${s.match(/\[(.+?)\]/)[1]}* ${{contrast:'signals something different is coming',adding:'adds another point',result:'tells you what happened because of it',example:'introduces an example'}[t]}.`})))});
 level('g19','Formal and informal',6,{t:'Match your words to your reader. A letter to the council is not a chat with a friend.',ex:[['Kids can\'t come in.','informal'],['Children are not permitted to enter.','formal'],['*However*, ...','links ideas by contrast']]},items)}
/* ================= Punctuation Pass ================= */
const PU=(rows,ask,marks,why,o={})=>lines(rows).map((s,i)=>it((o.k||'p')+i,'pun',o.g||'p',()=>PUN(ask,s,marks,Object.assign({why:typeof why==='function'?why(s):why},o.q))));
const PICK=(rows,ask,why,o={})=>lines(rows).map((r,i)=>{const[a,...b]=r.split('|');return it((o.k||'c')+i,o.ty||'spot',o.g||'c',()=>MC(ask,a,b,Object.assign({long:1,n:3,why:typeof why==='function'?why(r):why},o.q)))});
const CAPS=(rows,ask,why,o={})=>lines(rows).map((s,i)=>it('k'+i,'caps','caps',()=>TAP(ask,s,Object.assign({capit:1,why},o))));
level('u1','Start and stop',0,{t:'Start with a capital letter. Stop with a full stop.',ex:[['The pig is big.','T at the start, . at the end','The pig is big.']]},[
 ...PU(`I can hop{.}
The cat is wet{.}
We ran up{.}
Dad has a hat{.}
It is hot{.}
The bug is red{.}
My bag is big{.}
She had a nap{.}
The hen is fat{.}
We got on the bus{.}`,'Put the full stop in the right place.',['.'],'The full stop goes at the very end of the sentence.',{q:{say:['Put the full stop in the right place.']}}),
 ...CAPS(`[the] dog ran.
[we] can jump.
[my] cat is black.
[it] is wet.
[she] fed the duck.
[look] at the moon.
[he] sat on the mat.
[dad] is at the shop.
[can] I come?
[they] went in.`,'Tap the word that needs a capital letter.','A sentence always starts with a capital letter.',{say:['Tap the word that needs a capital letter.']}),
 ...PICK(`The sun is up.|the sun is up.|The sun is up
I can see you.|i can see you.|I can see you
We had fun.|we had fun.|We had fun
It is my pen.|it is my pen.|It is my pen
The duck is wet.|the duck is wet.|The duck is wet
Mum is at work.|mum is at work.|Mum is at work
She has a red bag.|she has a red bag.|She has a red bag
He got up.|he got up.|He got up
The van is big.|the van is big.|The van is big
My dog digs.|my dog digs.|My dog digs`,'Which one is right?','It needs a capital letter at the start and a full stop at the end.',{q:{say:['Which one is right?']}}),
 ...'a:A b:B d:D e:E g:G h:H m:M n:N q:Q r:R t:T f:F'.split(' ').map(x=>{const[a,b]=x.split(':');return it(a,'letter','letter',()=>MC('Find the capital letter for this one.',b,mix('ABDEGHMNQRTF'.split('')).filter(c=>c!==b),{word:a,big:1,say:['Find the capital letter for this one.'],why:`The capital of *${a}* is *${b}*.`}))})]);
level('u2','Capital names',1,{t:'Names of people, places, days and months get a capital letter. So does the word *I*.',ex:[['Sam','a person'],['London','a place'],['Monday','a day'],['I','always a capital']]},[
 ...CAPS(`[my] friend [sam] is six.
[we] went to [london].
[on] [monday] we swim.
[can] [i] have a turn?
[her] name is [priya].
[his] birthday is in [june].
[last] [sunday] we saw [gran].
[mum] and [i] made a cake.
[the] train goes to [leeds].
[is] [omar] at school?
[we] fly to [spain] in [july].
[today] is [friday].
[did] [zara] see the bus?
[i] live in [wales].`,'Tap every word that needs a capital letter.','The first word, names, places, days, months and *I* all need a capital.'),
 ...PICK(`We play on Tuesday.|We play on tuesday.|we play on Tuesday.
Ben and I ran.|Ben and i ran.|ben and I ran.
Ruby lives in Paris.|Ruby lives in paris.|ruby lives in Paris.
It snowed in January.|It snowed in january.|it snowed in January.
My dog is called Rex.|My dog is called rex.|my dog is called Rex.
I like Mr Hill.|I like mr hill.|i like Mr Hill.
The river is wide.|The River is wide.|the river is Wide.
A cat sat on Leo.|A Cat sat on leo.|A cat sat on leo.`,'Which one is right?','Names, places, days, months and *I* need capitals. Ordinary words do not.'),
 ...'Emma:table,happy;Friday:garden,quickly;Scotland:mountain,village;March:winter,season;Mr Khan:teacher,man;Africa:country,lion;Oscar:boy,brother;Wednesday:weekend,week;Bristol:city,town;August:summer,month'.split(';').map(x=>{const[a,b]=x.split(':');return it(a,'name','name',()=>MC('Which one always needs a capital letter?',a.toLowerCase(),b.split(','),{n:3,why:`*${a}* is the name of a person, place, day or month.`}))})]);
{const E=[['.','It tells you something, so it ends with a full stop.'],['?','It asks something, so it ends with a question mark.'],['!','It starts with *What* or *How* and shows strong feeling, so it ends with an exclamation mark.']],S={'.':['The cat is asleep','We went to the park','I have two sisters','It is Monday today','My coat is blue','The bus was late','Fish live in water','He likes pears'],'?':['Where is my hat','What is your name','Can you swim','Who is at the door','When is lunch','How old is your cat','Why are you sad','Do you like jam'],'!':['What a big dog that is','How tall you are','What a lovely day it is','How funny that was','What sharp teeth it has','How fast she can run','What a mess you made','How cold it is in here']},items=[];
 E.forEach(([m,why])=>S[m].forEach((s,i)=>{items.push(it(m+i,'end',m,()=>MC('How should it end?',m,['.','?','!'],{fixed:['.','?','!'],quote:s+' ___',big:1,why,say:['How should it end?']})));items.push(it('f'+m+i,'spot',m,()=>MC('Which one is right?',s+m,E.filter(e=>e[0]!==m).map(e=>s+e[0]),{long:1,n:3,why,say:['Which one is right?']})))}));
 level('u3','Asking and shouting',1,{t:'Pick the right mark to end the sentence.',ex:[['.','I am here.'],['?','Where are you?'],['!','What a loud noise that was!']]},items)}
level('u4','Commas in a list',2,{t:'Use commas between things in a list. Before the last one, write *and* instead.',ex:[['eggs, milk and jam','one comma, then and'],['a red, blue, green and gold kite','commas, then and']]},[
 ...PU(`I bought eggs{,} milk and bread.
We saw lions{,} tigers and bears.
Pack a hat{,} a towel and a drink.
She likes red{,} blue and green.
He has a dog{,} a cat and a snake.
We need glue{,} paper{,} paint and scissors.
The soup has peas{,} carrots{,} beans and onions.
I play football{,} tennis{,} chess and cards.
Tom{,} Ava{,} Leo and Mei came to tea.
We went to Rome{,} Paris{,} Berlin and Madrid.
The robot can walk{,} talk{,} dance and sing.
My bag is big{,} blue and heavy.
Bring a pen{,} a ruler and a book.
We ran{,} jumped{,} hopped and skipped.
Owls{,} bats and foxes come out at night.`,'Put in the missing commas.',[','],'Put a comma between the things in the list, but not before the *and*.'),
 ...PICK(`I like jam, honey and cheese.|I like, jam honey and cheese.|I like jam honey, and cheese.
We saw a cow, a pig and a hen.|We saw a cow a pig, and a hen.|We, saw a cow a pig and a hen.
He is tall, kind and funny.|He is tall kind, and funny.|He is, tall kind and funny.
Get a spoon, a cup and a plate.|Get, a spoon a cup and a plate.|Get a spoon a cup, and a plate.
She sang, danced and laughed.|She sang danced, and laughed.|She, sang danced and laughed.
Buy apples, pears, plums and figs.|Buy apples pears plums, and figs.|Buy, apples pears, plums and figs.
Max, Isla and Omar won.|Max Isla, and Omar won.|Max Isla and Omar, won.
The flag is red, white and blue.|The flag is, red white and blue.|The flag is red white, and blue.`,'Which list is right?','A comma goes between the things, and *and* goes before the last one.'),
 ...lines(`I ate toast, eggs and beans.|3
She has pens, paper, glue and tape.|4
We met Sam, Zoe, Finn, Ada and Raj.|5
He owns a cat and a dog.|2
Bring a coat, a hat and boots.|3
I can skip, hop, run and swim.|4`).map((r,i)=>{const[s,n]=r.split('|');return it('n'+i,'howmany','n',()=>MC('How many things are in the list?',n,['2','3','4','5'],{fixed:['2','3','4','5'],quote:s,big:1,why:'Count each thing between the commas and the *and*.'}))}),
 ...lines(`Dad packed|a torch,|a map|and some snacks.
We heard|drums,|flutes|and bells.
The witch had|a cat,|a hat|and a broom.
I can see|the sea,|the sand|and a boat.
At the zoo we saw|zebras,|monkeys|and penguins.`).map((r,i)=>it('o'+i,'order','o',()=>ORDER('Put the list sentence in order.',[r],{why:'The comma comes after the first thing, and *and* comes before the last.'})))]);
{const C=lines(`do not:don't:dont,do'nt
cannot:can't:cant,ca'nt
is not:isn't:is'nt,isnt
I am:I'm:Im,Iam'
it is:it's:its,its'
we will:we'll:well,wel'l
did not:didn't:did'nt,didnt
she is:she's:shes,shes'
they are:they're:theyr'e,theyre
I have:I've:Ive,Iv'e
you are:you're:youre,your'e
could not:couldn't:could'nt,couldnt
he will:he'll:hell,hel'l
has not:hasn't:has'nt,hasnt
let us:let's:lets,lets'
was not:wasn't:was'nt,wasnt
will not:won't:wo'nt,willn't
we are:we're:were,wer'e`).map(s=>s.split(':'));const items=[];
 C.forEach(([f,c,b],i)=>{const why=f==='will not'?'*Will not* is odd: it becomes *won\'t*.':`The apostrophe shows where letters are missing: *${f}* becomes *${c}*.`;
  items.push(it(c,'short','short',()=>MC(`What is the short way to write "${f}"?`,c,b.split(','),{n:3,word:f,why})));
  items.push(it(c,'long','long',()=>MC(`What does "${c}" stand for?`,f,[C[(i+3)%C.length][0],C[(i+7)%C.length][0]],{n:3,word:c,why})))});
 for(let i=0;i+4<=C.length;i+=4)items.push(it('m'+i,'match','m',()=>MATCH('Match the short form to the long form.',C.slice(i,i+4).map(x=>[x[1],x[0]]),{why:'The apostrophe takes the place of the missing letters.'})));
 level('u5','Squashed words',2,{t:'When two words are squashed together, an apostrophe shows where letters have gone.',ex:[["do not → don't",'the o has gone'],["it is → it's",'the i has gone'],["we will → we'll",'the wi has gone']]},items)}
{const O=lines(`the girl:hat
the dog:bowl
Megan:bike
my dad:car
the king:crown
the cat:tail
Sam:lunch
the teacher:desk
the bird:nest
the farmer:cow
Ravi:shoe
the baby:cot
my sister:room
the robot:arm`).map(s=>s.split(':')),items=[];
 O.forEach(([a,b])=>{const n=a.split(' ').pop();items.push(it(a,'own','own',()=>MC(`The ${b} belongs to ${a}. How do we write it?`,`${a}'s ${b}`,[`${a}s ${b}`,`${a}s' ${b}`],{n:3,why:`There is one ${/^[A-Z]/.test(a)?'owner':n}, so add *'s*: *${a}'s ${b}*.`})));
  items.push(it(a,'why','use',()=>MC('Why is there an apostrophe?','to show belonging',['to show belonging','to show missing letters'],{fixed:['to show belonging','to show missing letters'],quote:`${cap(a)}'s ${b} is new.`,why:`The ${b} belongs to ${a}.`})))});
 lines(`It's raining again.
She's my best friend.
He's late for tea.
Don't touch the paint.
I'm nearly seven.
We'll be home soon.
They're in the garden.
That's a big spider.`).forEach((s,i)=>items.push(it('l'+i,'why','use',()=>MC('Why is there an apostrophe?','to show missing letters',[],{fixed:['to show belonging','to show missing letters'],quote:s,why:`It is two words squashed together.`}))));
 lines(`The dogs are asleep.|The dog's are asleep.
I ate two apples.|I ate two apple's.
The cars are fast.|The car's are fast.
We have three cats.|We have three cat's.
Bananas are yellow.|Banana's are yellow.
Two boys sat down.|Two boy's sat down.`).forEach((r,i)=>{const[a,b]=r.split('|');items.push(it('p'+i,'spot','plural',()=>MC('Which one is right?',a,[b],{two:1,long:1,why:'There is just more than one. Nothing belongs to anyone, so there is no apostrophe.'})))});
 level('u6',"Whose is it?",2,{t:"Add *'s* to show that something belongs to someone.",ex:[["Megan's book",'the book belongs to Megan'],["the dog's bone",'the bone belongs to the dog'],['two dogs','just more than one: no apostrophe']]},items)}
level('u7','Speech marks',3,{t:'Speech marks hug the exact words someone says.',ex:[['“I am hungry,” said Ben.','Ben said: I am hungry'],['Mum shouted, “Hurry up!”','Mum said: Hurry up']]},[
 ...PU(`{“}I am tired,{”} said Tom.
{“}Come here!{”} shouted Mum.
{“}Where is my shoe?{”} asked Zara.
Dad said, {“}Dinner is ready.{”}
The witch cried, {“}I will be back!{”}
{“}It is snowing,{”} whispered Leo.
Gran asked, {“}Who wants cake?{”}
{“}Stop that at once!{”} yelled the guard.
{“}I found a key,{”} said the girl.
The robot said, {“}I need a new battery.{”}
{“}Can we go home?{”} begged Finn.
The giant roared, {“}Who is in my garden?{”}
{“}My tooth fell out,{”} said Mei.
She replied, {“}I have never seen it.{”}`,'Put the speech marks around the spoken words.',['“','”'],'Speech marks open before the first spoken word. They close after the last one and its punctuation.'),
 ...lines(`“I love frogs,” said Ava.|I love frogs|said Ava|Ava said frogs
Jack shouted, “Look out!”|Look out!|Jack shouted|Jack
“Is it time?” asked Priya.|Is it time?|asked Priya|time asked Priya
The king said, “Bring me my crown.”|Bring me my crown.|The king said|The king
“We won!” screamed the team.|We won!|screamed the team|the team
Omar whispered, “It is behind you.”|It is behind you.|Omar whispered|Omar
“This soup is cold,” moaned Dad.|This soup is cold|moaned Dad|Dad
The parrot squawked, “Pieces of eight!”|Pieces of eight!|The parrot squawked|The parrot`).map((r,i)=>{const[q,a,b,c]=r.split('|');return it('w'+i,'who','w',()=>MC('Which words were spoken?',a,[b,c],{quote:q,n:3,long:1,why:'The spoken words are the ones between the speech marks.'}))}),
 ...PICK(`“I can swim,” said Max.|“I can swim, said Max.”|I can swim, “said Max.”
“Where are you?” asked Mum.|“Where are you? asked Mum.”|Where are you? “asked Mum.”
Isla said, “It is mine.”|“Isla said, It is mine.”|Isla said, “It is” mine.
“Run!” yelled Theo.|“Run! yelled” Theo.|Run! “yelled Theo.”
The man said, “Follow me.”|“The man said,” Follow me.|The man “said, Follow me.”
“I am lost,” sobbed the boy.|I am lost, “sobbed the boy.”|“I am lost, sobbed the boy.”
“Good night,” said the owl.|“Good night, said the owl.”|“Good” night, said the owl.
Ruby asked, “May I play?”|“Ruby asked, May I play?”|Ruby “asked, May I play?”`,'Which one is right?','Only the words that come out of the speaker\'s mouth go inside speech marks.'),
 ...lines(`Put it down!|shouted|whispered
Shh, the baby is asleep.|whispered|yelled
Where are we going?|asked|replied
Please, please let me go!|begged|muttered
I'm so tired.|yawned|cheered
We won the cup!|cheered|sobbed
I broke it. Sorry.|admitted|laughed
Yes, that is right.|agreed|asked`).map((r,i)=>{const[q,a,b]=r.split('|');return it('v'+i,'saidword','v',()=>MC('Which word fits best instead of "said"?',a,[b],{gap:`“${q.replace(/\.$/,',')}” she ___.`,two:1,why:`The spoken words sound like something you would say when you *${{shouted:'shout',whispered:'whisper',asked:'ask',begged:'beg',yawned:'yawn',cheered:'cheer',admitted:'admit something',agreed:'agree'}[a]}*.`}))})]);
level('u8','Speech experts',4,{t:'A comma, question mark or exclamation mark goes *inside* the closing speech marks. If the speaker comes first, put a comma before the speech.',ex:[['“Sit down,” said Miss Lee.','comma inside'],['Miss Lee said, “Sit down.”','comma before, full stop inside']]},[
 ...PU(`“I am ready{,}” said Isla.
“It is too dark{,}” whispered Finn.
“We are late{,}” said Dad.
“That is my seat{,}” said the bear.
“The bridge is broken{,}” called the scout.
Omar said{,} “I will help you.”
The queen replied{,} “You may go.”
Ava shouted{,} “The boat is sinking!”
The doctor asked{,} “Where does it hurt?”
Grandad laughed and said{,} “You win again.”
“There is a letter for you{,}” said Mum.
Theo whispered{,} “Do not move.”
“My torch has gone out{,}” said Mei.
The guide warned{,} “Stay on the path.”`,'Where does the comma go?',[','],'The comma separates the spoken words from the rest. It goes before the closing or the opening speech marks.'),
 ...PICK(`“Help me,” said Leo.|“Help me” said Leo.|“Help me”, said Leo.
“Are you there?” asked Ruby.|“Are you there” asked Ruby?|“Are you there”? asked Ruby.
Jack said, “Let's go.”|Jack said “Let's go”.|Jack said “let's go.”
“Watch out!” cried Amara.|“Watch out” cried Amara!|“Watch out”! cried Amara.
Mum asked, “Is it raining?”|Mum asked “Is it raining”?|Mum asked, “is it raining?”
“I found it,” said Sam.|“I found it.” said Sam.|“I found it”, said Sam.
The thief said, “I am innocent.”|The thief said, “i am innocent.”|The thief said “I am innocent”.
“Is this yours?” said the man.|“Is this yours,?” said the man.|“Is this yours” said the man?
“Come in,” called Gran.|“come in,” called Gran.|“Come in” called Gran.
Zara replied, “It was not me.”|Zara replied, “It was not me”.|Zara, replied “It was not me.”`,'Which one is right?','Punctuation goes inside the closing speech marks, and the speech starts with a capital letter.'),
 ...lines(`Ben said he was cold.|“I am cold,” said Ben.|“He was cold,” said Ben.
Mia asked if we were ready.|“Are you ready?” asked Mia.|“If we were ready?” asked Mia.
Dad told us to hurry.|“Hurry up!” said Dad.|“Told us to hurry!” said Dad.
The girl said she had won.|“I have won,” said the girl.|“She had won,” said the girl.
The guard told him to stop.|“Stop!” said the guard.|“Told him to stop!” said the guard.
Raj asked where the bus was.|“Where is the bus?” asked Raj.|“Where the bus was?” asked Raj.
Gran said she loved the card.|“I love the card,” said Gran.|“She loved the card,” said Gran.
The coach asked who was next.|“Who is next?” asked the coach.|“Who was next to ask?” said the coach.`).map((r,i)=>{const[q,a,b]=r.split('|');return it('d'+i,'direct','direct',()=>MC('Turn it into direct speech.',a,[b],{quote:q,long:1,two:1,why:'Direct speech uses the exact words the person said.'}))}),
 ...lines(`Two people are talking. A new person starts to speak.|Start a new line.|Use a capital for every word.|Leave out the speech marks.
The speech is a question.|Put the question mark inside the speech marks.|Put it at the end of the whole sentence.|Use a comma as well.
The speech starts in the middle of a sentence.|Start the speech with a capital letter.|Start it with a small letter.|Start a new page.`).map((r,i)=>{const[q,a,b,c]=r.split('|');return it('r'+i,'rule','rule',()=>MC('What should you do?',a,[b,c],{quote:q,long:1,n:3,why:a}))})]);
{const O=lines(`the girls:bags:more than one girl
the dogs:bowls:more than one dog
my parents:car:both parents
the teachers:room:lots of teachers
the birds:nests:more than one bird
the twins:party:two twins
the players:shirts:the whole team
the farmers:market:many farmers
the pirates:ship:a crew of pirates
the monkeys:tree:lots of monkeys`).map(s=>s.split(':')),IR=lines(`the children:toys
the women:race
the men:hats
the people:queen
the mice:hole
the sheep:field
the geese:pond`).map(s=>s.split(':')),items=[];
 O.forEach(([a,b,c])=>{const one=a.replace(/s$/,'');items.push(it(a,'own','own',()=>MC(`The ${b} belong${/s$/.test(b)?'':'s'} to ${a}. How do we write it?`,`${a}' ${b}`,[`${one}'s ${b}`,`${a} ${b}`,`${a}'s ${b}`],{n:4,why:`*${cap(a.split(' ').pop())}* already ends in *s*, so just add an apostrophe after it.`})));
  items.push(it(a,'howmany','count',()=>{const many=Math.random()<.5;return MC('How many owners are there?',many?'more than one':'one',[],{fixed:['one','more than one'],quote:many?`${a}' ${b}`:`${one}'s ${b}`,why:many?"The apostrophe comes after the *s*, so there is more than one owner.":"It is *'s*, so there is just one owner."})}))});
 IR.forEach(([a,b])=>items.push(it(a,'irr','irr',()=>MC(`The ${b} belong${/s$/.test(b)?'':'s'} to ${a}. How do we write it?`,`${a}'s ${b}`,[`${a}s' ${b}`,`${a}s ${b}`],{n:3,why:`*${cap(a.split(' ').pop())}* does not end in *s*, so add *'s*.`}))));
 lines(`The boys' coats were wet.|The boys coats were wet.|The boy's' coats were wet.
All the horses' tails swished.|All the horses tails swished.|All the horse's tails swished.
The children's books are here.|The childrens' books are here.|The childrens books are here.
Both babies' cots are blue.|Both babies cots are blue.|Both baby's cots are blue.
The three witches' hats blew away.|The three witch's hats blew away.|The three witches hats blew away.
One bee's sting is enough.|One bees' sting is enough.|One bees sting is enough.
The men's team won.|The mens' team won.|The mens team won.
Two foxes' dens were empty.|Two fox's dens were empty.|Two foxes dens were empty.
That lion's roar scared me.|That lions' roar scared me.|That lions roar scared me.
Many artists' paintings were sold.|Many artist's paintings were sold.|Many artists paintings were sold.`).forEach((r,i)=>{const[a,...b]=r.split('|');items.push(it('s'+i,'spot','spot',()=>MC('Which one is right?',a,b,{n:3,long:1,why:"Write the owner or owners first. If it ends in *s* because there are many, add just an apostrophe. If not, add *'s*."})))});
 level('u9','Lots of owners',4,{t:"First write the owners. If the word ends in *s*, add only an apostrophe. If it doesn't, add *'s*.",ex:[["the girl's bags",'one girl'],["the girls' bags",'more than one girl'],["the children's bags",'children has no s']]},items)}
level('u10','Commas after openers',4,{t:'When a sentence opens with a when, where or how phrase, put a comma after it.',ex:[['After lunch*,* we played.','comma after the opener'],['In the cave*,* it was dark.','comma after the opener']]},[
 ...PU(`After the storm{,} the sky was clear.
In the middle of the night{,} an owl hooted.
Without a word{,} he left the room.
Last summer{,} we went to Wales.
Under the old bridge{,} a troll was snoring.
As fast as she could{,} Mei ran home.
Before breakfast{,} I fed the rabbits.
At the top of the hill{,} there is a windmill.
With a loud bang{,} the balloon burst.
Every Friday{,} we have fish and chips.
Later that day{,} the police arrived.
Deep in the forest{,} a wolf howled.
Slowly and carefully{,} he opened the lid.
All of a sudden{,} the lights went out.
During the match{,} it began to snow.
Beside the river{,} two swans were sleeping.`,'Where does the comma go?',[','],'The comma goes after the opening phrase, before the main part of the sentence.'),
 ...PICK(`After tea, we watched a film.|After, tea we watched a film.|After tea we, watched a film.
In the garden, a robin sang.|In the garden a robin, sang.|In, the garden a robin sang.
With a sigh, she sat down.|With a sigh she, sat down.|With, a sigh she sat down.
Early one morning, the ship set sail.|Early one morning the ship, set sail.|Early, one morning the ship set sail.
On the other side, a light glowed.|On the other side a light, glowed.|On, the other side a light glowed.
Once a week, Dad bakes bread.|Once a week Dad, bakes bread.|Once, a week Dad bakes bread.
Shaking with fear, he crept inside.|Shaking with fear he, crept inside.|Shaking, with fear he crept inside.
Near the station, there is a bakery.|Near the station there, is a bakery.|Near, the station there is a bakery.
At midnight, the clock struck twelve.|At midnight the clock, struck twelve.|At, midnight the clock struck twelve.
Two days later, a parcel came.|Two days, later a parcel came.|Two days later a parcel, came.`,'Which one is right?','The comma goes straight after the opening phrase.'),
 ...lines(`After the party|we cleaned up.|the party after.
Behind the sofa|I found a coin.|the sofa behind.
In the winter|many birds fly south.|cold and snowy.
With a grin|she took the last cake.|a wide grin.
Before the race|the runners stretched.|running very fast.
High above us|a kite was dancing.|the sky above.
At the end of the lane|there is an empty house.|the long lane.
Quick as a flash|the lizard hid.|a flash of light.`).map((r,i)=>{const[a,b,c]=r.split('|');return it('m'+i,'main','main',()=>MC('Which ending makes a whole sentence?',b,[c],{quote:a+', ...',long:1,two:1,why:'After the opener you need a main clause, with someone or something doing an action.'}))}),
 ...lines(`After lunch,|we|went|swimming.
In the attic,|Raj|found|a|map.
Last night,|it|rained|heavily.
With great care,|she|lifted|the|egg.
Beneath the waves,|a|shark|was|waiting.
Every morning,|the|cockerel|wakes|us.`).map((r,i)=>it('o'+i,'order','order',()=>ORDER('Start with the opener. Put the train in order.',[r],{why:'The opener comes first, with its comma, then the main clause.'})))]);
level('u11','Brackets and extra bits',5,{t:'You can tuck extra information inside brackets, or between two commas or two dashes. Lift it out and the sentence still works.',ex:[['The hat (a red one) blew away.','brackets'],['The hat, a red one, blew away.','commas'],['The hat – a red one – blew away.','dashes']]},[
 ...PU(`My uncle {(}a baker{)} makes our cakes.
The Nile {(}a river in Africa{)} is very long.
Our cat {(}the ginger one{)} is asleep.
Ben Nevis {(}in Scotland{)} is the UK's highest mountain.
The match {(}our first this year{)} was a draw.
Mr Fox {(}our head teacher{)} can juggle.
The bus {(}number 42{)} stops here.
Saturn {(}the planet with bright rings{)} is huge.`,'Put brackets around the extra information.',['(',')'],'The brackets go around the part you can lift out.',{k:'b'}),
 ...PU(`My sister{,} who is ten{,} plays the drums.
The dog{,} a small terrier{,} barked all night.
London{,} the capital of England{,} is on the Thames.
Our teacher{,} Miss Chen{,} has a parrot.
The cake{,} which I made myself{,} was delicious.
The captain{,} tired and cold{,} steered for home.
Leo{,} my best friend{,} is moving away.
The museum{,} built in 1890{,} is closed today.`,'Put commas around the extra information.',[','],'You need a comma before *and* after the extra part.',{k:'m',g:'m'}),
 ...lines(`Our car, |an old red Mini,| broke down.
The queen |(who was ninety)| waved.
My friend |– a brilliant swimmer –| won the race.
The shop, |which sells kites,| is closing.
Jupiter |(the largest planet)| has many moons.
The boy, |soaked to the skin,| shivered.
Her brother |– the noisy one –| is asleep.
The lighthouse, |built long ago,| still shines.
Tigers |(like most cats)| hunt alone.
The mayor, |a cheerful man,| cut the ribbon.`).map((r,i)=>{const p=r.split('|');return it('x'+i,'extra','x',()=>MC('Which part is the extra information?',p[1].replace(/^[(–, ]+|[)–, ]+$/g,''),[(p[0].replace(/[, ]+$/,'')+' '+p[2].trim()).replace(/\.$/,''),p[2].trim().replace(/\.$/,'')],{quote:p.join(''),n:3,long:1,why:'Lift it out and the sentence still makes sense.'}))}),
 ...PICK(`My gran, who is eighty, skis.|My gran, who is eighty skis.|My gran who is eighty, skis.
The film (a comedy) was long.|The film (a comedy was long.)|The (film a comedy) was long.
Rome, a very old city, is beautiful.|Rome a very old city, is beautiful.|Rome, a very old city is beautiful.
Our dog, Biscuit, loves cheese.|Our dog, Biscuit loves cheese.|Our dog Biscuit, loves cheese.
The whale (a mammal) breathes air.|The whale (a mammal breathes) air.|The (whale) a mammal breathes air.
The boy, cold and hungry, knocked.|The boy cold and hungry, knocked.|The boy, cold and hungry knocked.
Mount Etna (in Italy) is a volcano.|Mount Etna (in Italy is) a volcano.|Mount (Etna in Italy) is a volcano.
The house, empty for years, creaked.|The house, empty for years creaked.|The house empty, for years, creaked.`,'Which one is right?','Extra information needs a mark on both sides, unless it ends the sentence.')]);
level('u12','Commas that save lives',5,{t:'A comma can change what a sentence means. *Let\'s eat, Grandad* is an invitation. *Let\'s eat Grandad* is a disaster!',ex:[["Let's eat, Grandad.",'talking to Grandad'],["Let's eat Grandad.",'oh no!']]},[
 ...lines(`Let's eat, Gran.|You are asking Gran to eat.|You want to eat Gran.
Let's paint Mum.|Mum is getting painted.|You are asking Mum to paint.
Stop clubbing, seals!|You are telling seals to stop dancing.|You want people to be kind to seals.
Let's cook, Dad.|You are asking Dad to cook with you.|Dad is going in the oven.
I like cooking, my dogs and my family.|There are three things I like.|I cook my dogs.
Can we help, Tom?|You are asking Tom if you can help.|You want to help Tom.
Watch out for that elephant, Ravi.|Ravi is being warned.|Ravi is an elephant's name.
Shoot, Ella!|Ella is being told to shoot the ball.|Someone wants to shoot Ella.
No dogs, please.|Dogs are not allowed.|Dogs do not please anyone.
She ate chicken, soup and cake.|She ate three things.|She ate two things.
She ate chicken soup and cake.|She ate two things.|She ate three things.
I have a lemon, pie and a drink.|I have three things.|I have two things.`.replace(/^Shoot.*\n/m,`Pass, Ella!|Ella is being told to pass the ball.|Someone went past Ella.\n`).replace(/^Stop clubbing.*\n/m,`I don't know, Alex.|You are telling Alex you don't know.|You have never met Alex.\n`)).map((r,i)=>{const[s,a,b]=r.split('|');return it('w'+i,'means','w',()=>MC('What does this sentence mean?',a,[b],{quote:s,long:1,two:1,why:'Look where the comma is, or where it is missing. It changes how the words group together.'}))}),
 ...PU(`Come and sit down{,} Ella.
When we had eaten{,} the dog lay down.
As the lion ate{,} the tourists took photos.
Do you want to play{,} Omar?
While Dad was cooking{,} the cat stole a sausage.
After we washed{,} the car was clean.
Thank you{,} everyone.
If you can't see{,} the board is over there.
Before we left{,} the house was tidy.
Hurry up{,} Jack.
Once it had stopped raining{,} the match began.
Because it was dark{,} they used a torch.`,'Add one comma to make the meaning clear.',[','],'The comma shows where to pause, so the reader does not join up the wrong words.'),
 ...PICK(`When I run, my dog runs too.|When I run my dog, runs too.|When, I run my dog runs too.
While we ate, the baby slept.|While we ate the baby, slept.|While, we ate the baby slept.
Goodbye, Mr Lee.|Goodbye Mr, Lee.|Good, bye Mr Lee.
If it rains, we will stay in.|If it rains we, will stay in.|If, it rains we will stay in.
As he sang, the glass cracked.|As he sang the glass, cracked.|As, he sang the glass cracked.
Yes, I would love to.|Yes I would, love to.|Yes I, would love to.
After she won, the crowd cheered.|After she won the crowd, cheered.|After, she won the crowd cheered.
Sit down, please.|Sit, down please.|Sit down please,
Since you asked, I will tell you.|Since you asked I will, tell you.|Since, you asked I will tell you.
Finn, where are you?|Finn where, are you?|Finn where are, you?`,'Which one is clearest?','The comma separates the first part, or the person\'s name, from the rest.'),
 ...lines(`Goodnight, children.|name
Have you seen my key, Mum?|name
Ali, your tea is ready.|name
If it snows, we will sledge.|opener
At noon, the bell rang.|opener
After school, I have judo.|opener
I need rope, tape and a torch.|list
We sang, danced and laughed.|list
Bring paper, pens and glue.|list`).map((r,i)=>{const[s,t]=r.split('|'),T={name:'to show who is being spoken to',opener:'to mark off the opening part',list:'to separate things in a list'};return it('j'+i,'job','job',()=>MC('What is the comma for?',T[t],[],{fixed:Object.values(T),quote:s,long:1,why:`Here the comma is used ${T[t]}.`}))})]);
level('u13','Colons',6,{t:'A colon says "here it comes". The words before it must make a complete sentence.',ex:[['You need three things: a rope, a lamp and luck.','introduces a list'],['He had one fear: spiders.','introduces an explanation']]},[
 ...PU(`You will need three things{:} a rope, a lamp and a map.
There was only one problem{:} the bridge had gone.
I have two pets{:} a gecko and a hen.
She knew what she wanted{:} a treehouse.
We visited four cities{:} Rome, Oslo, Cairo and Lima.
He had one great fear{:} spiders.
Pack the following{:} boots, socks and a hat.
The answer was simple{:} she had lied.
The rules are clear{:} no running and no shouting.
One animal scared him most{:} the shark.
The menu has two choices{:} soup or salad.
It was a perfect day{:} warm, sunny and still.
Remember this{:} never open the red door.
The robot had three buttons{:} red, green and blue.`,'Where does the colon go?',[':'],'The colon comes after a complete sentence, just before the list or explanation.'),
 ...PICK(`I need two things: a pen and paper.|I need: two things a pen and paper.|I need two things a pen: and paper.
He was good at one sport: judo.|He was good: at one sport judo.|He was good at: one sport judo.
My bag holds three things: keys, coins and gum.|My bag holds: three things keys, coins and gum.|My bag: holds three things keys, coins and gum.
There is one rule: be kind.|There is: one rule be kind.|There: is one rule be kind.
We saw it at last: the sea.|We saw: it at last the sea.|We: saw it at last the sea.
Two people were missing: Sam and Ada.|Two people: were missing Sam and Ada.|Two: people were missing Sam and Ada.
She told me her secret: she could fly.|She told me: her secret she could fly.|She told: me her secret she could fly.
The shop sells one thing: hats.|The shop sells one: thing hats.|The shop: sells one thing hats.`,'Which one is right?','The part before the colon must be a complete sentence.'),
 ...lines(`How can you introduce a bullet list?|With a sentence that ends in a colon|With a question in brackets|With a row of commas
What should bullet points in one list do?|All start in the same way|All be different lengths|All rhyme
What is a colon good for?|Introducing a list|Ending a question|Showing missing letters
What must come before a colon?|A complete sentence|A single word|A question mark
When are bullet points most useful?|For a list of short points|For a conversation|For a poem's title`).map((r,i)=>{const[q,a,b,c]=r.split('|');return it('q'+i,'rule','rule',()=>MC(q,a,[b,c],{n:3,long:1,why:'Colons introduce. Bullet points then set out a list clearly, one point to a line.'}))}),
 ...lines(`Bring the following|a tent, a torch and food.|because it is raining.
I have one wish|to see the Northern Lights.|and a star.
There were three suspects|the cook, the maid and the butler.|who ran away quickly.
He gave me some advice|always check your knots.|with a smile.
Only one runner was left|Zara.|on the track.
The recipe needs four things|eggs, milk, flour and salt.|in a big bowl.
She had a clever idea|they could build a raft.|for the party.
The sign had two words|keep out.|on the gate.`).map((r,i)=>{const[a,b,c]=r.split('|');return it('e'+i,'after','after',()=>MC('Which one could follow the colon?',b,[c],{quote:a+': ...',two:1,long:1,why:'After a colon comes the list or the explanation you were promised.'}))})]);
level('u14','Semi-colons',6,{t:'A semi-colon joins two complete sentences that belong together. It is stronger than a comma and softer than a full stop.',ex:[['It was late; everyone was asleep.','two linked sentences'],['I love tea; my brother hates it.','two linked sentences']]},[
 ...PU(`It was late{;} everyone was asleep.
I love tea{;} my brother hates it.
The door was open{;} nobody was home.
Snow fell all night{;} the school was shut.
Some birds fly south{;} others stay all winter.
She was exhausted{;} she had run ten miles.
The film was long{;} it lasted three hours.
Cats like sleeping{;} dogs like walks.
The tide was out{;} we collected shells.
He is brave{;} his sister is wise.
The lights failed{;} we lit candles.
Summer is hot{;} winter is cold.
We must hurry{;} the train leaves at six.
The baby laughed{;} the clown bowed.`,'Where does the semi-colon go?',[';'],'It goes between the two complete sentences.'),
 ...PICK(`The sun set; the bats came out.|The sun; set the bats came out.|The sun set; and bats.
I called her; she didn't answer.|I called; her she didn't answer.|I called her she; didn't answer.
My feet hurt; my shoes are too small.|My feet; hurt my shoes are too small.|My feet hurt; too small shoes.
The road was icy; the bus slid.|The road; was icy the bus slid.|The road was icy; sliding.
He sings; she plays the piano.|He; sings she plays the piano.|He sings; the piano.
It never rains here; the land is dry.|It never; rains here the land is dry.|It never rains here; very dry.
The cake burned; we ate fruit.|The cake; burned we ate fruit.|The cake burned; fruit instead.
The dog growled; I stepped back.|The dog; growled I stepped back.|The dog growled; stepping back.`,'Which one is right?','There must be a complete sentence on both sides of a semi-colon.'),
 ...lines(`We visited Paris, France; Rome, Italy; and Madrid, Spain.|We visited Paris; France, Rome; Italy, and Madrid; Spain.
On the shelf were a tall, red vase; a cracked, dusty mirror; and an old clock.|On the shelf were a tall; red vase, a cracked; dusty mirror, and an old clock.
The team is Ana, the captain; Luke, the goalkeeper; and Jo, the coach.|The team is Ana; the captain, Luke; the goalkeeper, and Jo; the coach.
I packed warm, thick socks; a small, bright torch; and a map.|I packed warm; thick socks, a small; bright torch, and a map.
We saw a lion, asleep; two zebras, drinking; and an elephant.|We saw a lion; asleep, two zebras; drinking, and an elephant.
The winners were Mia, aged ten; Omar, aged nine; and Beth, aged eleven.|The winners were Mia; aged ten, Omar; aged nine, and Beth; aged eleven.`).map((r,i)=>{const[a,b]=r.split('|');return it('l'+i,'pick','list',()=>MC('Which list uses semi-colons well?',a,[b],{long:1,two:1,why:'When the things in a list already have commas inside them, semi-colons keep each thing apart.'}))}),
 ...lines(`The lake froze;|we went skating.|very cold ice.
Whales are not fish;|they are mammals.|swimming in the sea.
The library was silent;|you could hear a pin drop.|because of quiet.
I don't like olives;|they are too salty.|green and black.
The team trained hard;|they deserved to win.|every single day.
Her phone rang;|she ignored it.|in her pocket.
The path split in two;|we went left.|through the wood.
Bees are vital;|they help plants grow.|yellow and black.`).map((r,i)=>{const[a,b,c]=r.split('|');return it('e'+i,'after','after',()=>MC('Which one could follow the semi-colon?',b,[c],{quote:a+' ...',two:1,long:1,why:'The words after a semi-colon must be a complete sentence, linked in meaning.'}))}),
 ...lines(`We packed three things ___ a tent, a stove and rope.|:
The rain stopped ___ the sun came out.|;
I have one question ___ who did it?|:
Dad cooked ___ we washed up.|;
There was one thing left in the box ___ hope.|:
Owls hunt at night ___ hawks hunt by day.|;
The team has two colours ___ red and white.|:
The shop was shut ___ we went home.|;`).map((r,i)=>{const[s,a]=r.split('|');return it('w'+i,'whichmark','which',()=>MC('Colon or semi-colon?',a===':'?'colon  :':'semi-colon  ;',[],{fixed:['colon  :','semi-colon  ;'],gap:s,why:a===':'?'A list or explanation is coming, so use a colon.':'It joins two complete, linked sentences, so use a semi-colon.'}))})]);
level('u15','Hyphens and dashes',6,{t:'A hyphen glues words together. A dash makes a dramatic pause. An ellipsis (three dots) leaves you waiting ...',ex:[['a man-eating shark','a shark that eats people'],['a man eating shark','a man having fish for tea'],['I opened the box – it was empty.','dash'],['The door creaked open ...','ellipsis']]},[
 ...lines(`a man-eating shark|a shark that eats people|a person having shark for tea
a man eating shark|a person having shark for tea|a shark that eats people
twenty-year-old trees|trees that are each twenty years old|twenty trees that are one year old
twenty year-old trees|twenty trees that are one year old|trees that are each twenty years old
a little-used car|a car that is hardly ever used|a small second-hand car
a little used car|a small second-hand car|a car that is hardly ever used
I must re-cover the sofa.|I must put a new cover on the sofa.|I must get the sofa back.
I must recover the sofa.|I must get the sofa back.|I must put a new cover on the sofa.
He has re-signed for the club.|He has signed another contract.|He has given up his place.
He has resigned from the club.|He has given up his place.|He has signed another contract.
three-minute songs|songs that last three minutes|a trio of very short songs
a hot-water bottle|a bottle for hot water|a water bottle that feels hot`).map((r,i)=>{const[s,a,b]=r.split('|');return it('h'+i,'means','hyphen',()=>MC('What does it mean?',a,[b],{quote:s,long:1,two:1,why:'The hyphen glues words together so they act as one. Check which words are joined.'}))}),
 ...lines(`a blue___eyed cat|-
my brother___in___law|-
We were nearly there ___ then the engine died.|–
She opened the letter ___ it was blank.|–
a well___known singer|-
I know who did it ___ you!|–
The footsteps came closer and closer|...
a sugar___free drink|-
He reached for the handle|...
There was only one way out ___ up.|–
I wonder what would happen if|...
a six___legged insect|-`).map((r,i)=>{const[s,m]=r.split('|'),N={'-':'hyphen','–':'dash','...':'ellipsis'};return it('m'+i,'whichmark','mark',()=>MC('Which mark is missing?',N[m],[],{fixed:m==='–'?['hyphen','dash']:m==='...'?['hyphen','ellipsis']:['hyphen','dash','ellipsis'],quote:m==='...'?s+' ___':s,why:{'-':'A hyphen joins words so they work as one.','–':'A dash marks a dramatic break before the last part.','...':'An ellipsis leaves the thought unfinished and builds suspense.'}[m]}))}),
 ...PU(`I opened the box {–} it was empty.
There was one person I trusted {–} my gran.
We ran and ran {–} but we were too late.
He had a secret {–} he could fly.
The cake was gone {–} every last crumb.
It was the best day ever {–} until it rained.
She looked up {–} the ceiling was moving.
The answer was obvious {–} the butler did it.`.replace(/(\S+) \{–\}/g,'$1{–}'),'Where does the dash go?',['–'],'The dash makes a pause just before the surprise or extra comment.'),
 ...PICK(`a cold-blooded reptile|a cold blooded-reptile|a-cold blooded reptile
a three-legged stool|a three legged-stool|a-three legged stool
an award-winning film|an award winning-film|an-award winning film
a ten-year-old girl|a ten year-old-girl|a-ten year old girl
a fast-moving river|a fast moving-river|a-fast moving river
a hard-working team|a hard working-team|a-hard working team
an ice-cold drink|an ice cold-drink|an-ice cold drink
a long-lost friend|a long lost-friend|a-long lost friend`,'Which one is right?','The hyphen joins the words that work together to describe the noun.')]);
/* ================= Story Cave ================= */
/* Reading level: texts, each "Title|picture" then the passage, then questions.
   R find it, I work it out, W word meaning, P what next, S sum up: ask|right|wrong|wrong|proof from the text
   T tap the sentence that proves it: ask|start of the sentence     O order: a > b > c */
{const D=lines(`The fox is in the box.|🦊📦|🦊🛏️|🐶📦
The cat is on the bed.|🐱🛏️|🐱🚗|🐷🛏️
A pig in a hat.|🐷🎩|🐷🧦|🐔🎩
The dog has a bone.|🐶🦴|🐱🦴|🐶⚽
A hen and an egg.|🐔🥚|🐔🍎|🦆🥚
The sun is hot.|☀️🔥|🌙⭐|☀️❄️
A bug on a leaf.|🐛🍃|🐛🌸|🐟🍃
The king has a ring.|🤴💍|🤴🎩|👧💍
A fish and a ship.|🐟🚢|🐟🚗|🦀🚢
The frog is in the rain.|🐸🌧️|🐸☀️|🐵🌧️
A red car and a van.|🚗🚐|🚗🚲|🚌🚐
The bee is on the bell.|🐝🔔|🐝🎁|🐞🔔
A goat on a boat.|🐐⛵|🐐🚂|🐑⛵
The sheep is asleep.|🐑😴|🐑😢|🐶😴
The moon and a star.|🌙⭐|🌙☁️|☀️⭐
The rat has a bag.|🐀👜|🐀🎩|🐰👜
A bug and a cup.|🐛☕|🐛🎩|🐟☕
A duck in the bath.|🦆🛁|🦆🌳|🐸🛁
I see a sock and a boot.|🧦👢|🧦🎩|🧤👢
The owl is in the tree.|🦉🌳|🦉🏠|🐿️🌳`),items=[];
 D.forEach((r,i)=>{const[s,a,b,c]=r.split('|');items.push(it('r'+i,'readpic','r',()=>MC('Read it. Tap the picture.',{e:a,t:''},[{e:b,t:''},{e:c,t:''}],{word:s,sm:1,nosay:1,after:s,n:3,why:`It says: *${s}*`})));
  items.push(it('p'+i,'readsent','p',()=>MC('Which words match the picture?',s,mix(D.filter((_,j)=>j!==i)).map(x=>x.split('|')[0]).slice(0,2),{pic:a,long:1,n:3,say:['Which words match the picture?'],why:`The picture shows: *${s}*`})))});
 level('c1','Read and see',0,{t:'Read every word, then find the picture that matches.',ex:[['A hen and an egg.','🐔🥚','A hen and an egg.'],['The dog has a bone.','🐶🦴','The dog has a bone.']]},items)}
/* do what it says: [objects] instruction = sequence */
{const D=lines(`🌳20,30 🏠70,28 🐶30,75 🐱72,75|Tap the dog.|2
🌳20,30 🏠70,28 🐶30,75 🐱72,75|Tap the cat, then tap the house.|3,1
🍎20,30 🍌50,30 🍇80,30 🥕20,75 🍕50,75 🍪80,75|Tap the food that is orange.|3
🍎20,30 🍌50,30 🍇80,30 🥕20,75 🍕50,75 🍪80,75|Tap the fruit that is yellow.|1
🍎20,30 🍌50,30 🍇80,30 🥕20,75 🍕50,75 🍪80,75|Tap the apple, then the pizza.|0,4
🐘25,30,big 🐭70,30 🦒25,75,big 🐜72,75,sml|Tap the smallest animal.|3
🐘25,30,big 🐭70,30 🦒25,75,big 🐜72,75,sml|Tap the animal with the long neck.|2
⭐15,30 ⭐50,30,big 🌙85,30 ☁️25,75 ☀️72,75|Tap the big star.|1
⭐15,30 ⭐50,30,big 🌙85,30 ☁️25,75 ☀️72,75|Tap the moon, then tap the sun.|2,4
🚗20,30 🚲55,30 🚂85,30 ⛵25,75 ✈️72,75|Tap the one that can fly.|4
🚗20,30 🚲55,30 🚂85,30 ⛵25,75 ✈️72,75|Tap the one that goes on the sea.|3
🚗20,30 🚲55,30 🚂85,30 ⛵25,75 ✈️72,75|Tap the bike, then the train, then the car.|1,2,0
🎩20,30 🧦50,30 👕80,30 👟30,75 🧥72,75|Tap what you put on your head.|0
🎩20,30 🧦50,30 👕80,30 👟30,75 🧥72,75|Tap your socks, then your shoes.|1,3
🐟20,75 🦆55,72 🐦25,25 🐝75,28|Tap the fish.|0
🐟20,75 🦆55,72 🐦25,25 🐝75,28|Tap the insect that can sting.|3
🥚20,30 🥛55,30 🧈85,30 🥣30,75,big 🍰75,75|Tap the egg, then tap the bowl.|0,3
🥚20,30 🥛55,30 🧈85,30 🥣30,75,big 🍰75,75|Tap the drink.|1
🐸15,75 🌸45,30 🍄80,30 🐌50,75 🦋82,72|Do not tap the frog. Tap the snail.|3
🐸15,75 🌸45,30 🍄80,30 🐌50,75 🦋82,72|Tap the flower before you tap the frog.|1,0
🐸15,75 🌸45,30 🍄80,30 🐌50,75 🦋82,72|Tap something that has wings.|4
🔔15,30 🎈50,30 🎁82,30 🕯️30,75 🎂70,75,big|Tap the bell, then the cake, then the gift.|0,4,2
🔔15,30 🎈50,30 🎁82,30 🕯️30,75 🎂70,75,big|Tap the balloon after you tap the candle.|3,1
🐔15,30 🐄50,30,big 🐖85,30 🐑25,75 🐴70,75,big|Tap the animal that lays eggs.|0
🐔15,30 🐄50,30,big 🐖85,30 🐑25,75 🐴70,75,big|Tap the sheep, then the pig.|3,2
🐔15,30 🐄50,30,big 🐖85,30 🐑25,75 🐴70,75,big|Tap the animal that gives us milk.|1
📖20,30 ✏️50,30 ✂️80,30 🎨30,75 🧩70,75|Tap the thing you read.|0
📖20,30 ✏️50,30 ✂️80,30 🎨30,75 🧩70,75|Tap the pencil, then the scissors.|1,2
📖20,30 ✏️50,30 ✂️80,30 🎨30,75 🧩70,75|Tap the thing that can cut.|2
☂️20,30 🕶️55,30 🧤85,30 👢30,75 🧣72,75|It is raining. Tap what keeps your head dry.|0
☂️20,30 🕶️55,30 🧤85,30 👢30,75 🧣72,75|Your hands are cold. Tap what you need.|2
☂️20,30 🕶️55,30 🧤85,30 👢30,75 🧣72,75|Tap the boot, then the scarf.|3,4
🌳18,30,big 🐿️50,30 🌰82,30 🦊25,75 🦉72,75|Tap the squirrel, then the nut.|1,2
🌳18,30,big 🐿️50,30 🌰82,30 🦊25,75 🦉72,75|Tap the bird that is awake at night.|4
🌳18,30,big 🐿️50,30 🌰82,30 🦊25,75 🦉72,75|Do not tap an animal. Tap the tree.|0
🥁20,30 🎺55,30 🎸85,30 🎻30,75 🎹72,75|Tap the one you hit with sticks.|0
🥁20,30 🎺55,30 🎸85,30 🎻30,75 🎹72,75|Tap the one you blow.|1
🥁20,30 🎺55,30 🎸85,30 🎻30,75 🎹72,75|Tap the drum, then the guitar.|0,2
👑20,30 💍55,30 🗝️85,30 📦30,75,big 🐉72,75,big|Tap the key, then tap the box.|2,3
👑20,30 💍55,30 🗝️85,30 📦30,75,big 🐉72,75,big|Stay away from the dragon! Tap the crown.|0`),items=D.map((r,i)=>{const[o,s,q]=r.split('|');const objs=o.split(' ').map(x=>{const m=x.match(/^(\D+?|\D+)(\d+),(\d+)(?:,(\w+))?$/);return[m[1],+m[2],+m[3],m[4]||'']}),seq=q.split(',').map(Number);
  return it('d'+i,'do',seq.length>1?'many':'one',()=>DO(s,objs,seq,{read:1,nosay:1,after:s,why:`It said: *${s}*`}))});
 level('c2','Do what it says',1,{t:'Read the message. Then do just what it says, in the right order.',ex:[['Tap the hat, then the shoe.','🎩 first, 👟 second']]},items)}
texts('c3','Tiny tales',1,2,'Read the story. Tap the speaker if you want to hear it. Then answer the questions. You can look back as often as you like.',`
The Lost Mitten|🧤
Anna had red mittens. She went out to play in the snow. When she came in, she had just one mitten! She looked under her bed. She looked in her bag. Then her dog ran in. He had a red thing in his mouth. It was the mitten!
R|What colour were the mittens?|red|blue|green|It says Anna had *red* mittens.
R|Where did Anna look first?|under her bed|in her bag|in the snow|She looked under her bed, *then* in her bag.
I|How do you think the dog got the mitten?|He found it in the snow.|He made it.|He got it from a shop in town.|Anna lost it when she was playing in the snow, so the dog found it there.
R|What did the dog have in his mouth?|the mitten|a bone|a ball|The red thing was the mitten.
O|Anna played in the snow > Anna looked for her mitten > The dog ran in

The Little Seed|🌱
Ben put a seed in a pot. He gave it water every day. He put the pot in the sun. For a week, he saw just mud. Ben was sad. Then one day he saw a green dot. “It is alive!” he said. Soon he had a big yellow flower.
R|What did Ben put in the pot?|a seed|a stone|a flower|It says Ben put a *seed* in a pot.
I|Why was Ben sad?|He thought the seed would not grow.|He lost his pot.|He did not like mud pies.|After a week he still saw just mud.
I|What was the green dot?|the plant starting to grow|a bug that was sitting on the mud|a drop of paint|Ben said “It is alive!” and soon there was a flower.
R|What colour was the flower?|yellow|red|blue|It was a big *yellow* flower.
O|Ben put a seed in a pot > Ben saw a green dot > The flower came out

Bath Time|🛁
Rex the dog was very muddy. “Bath time!” said Dad. Rex hid under the table. Dad held out a biscuit. Rex came out. Splash! In he went. There was foam on Rex and foam on the floor. Dad was as wet as Rex! Then Rex shook and shook.
R|Where did Rex hide?|under the table|in the bath|in the garden|Rex hid *under the table*.
I|Why did Rex hide?|He did not want a bath.|He was playing a game.|He was looking for food.|He hid as soon as Dad said “Bath time!”
R|What made Rex come out?|a biscuit|a ball|a bone|Dad held out a *biscuit*.
I|What happened when Rex shook?|Water went everywhere.|He fell asleep on the floor.|He got muddy again.|Rex was wet, so shaking made the water fly.

The Night Noise|🦔
Tap, tap, tap. Zoe sat up in bed. What was that? She got her torch and went to the window. She saw two little eyes in the dark. It was not a monster. It was a hedgehog, and he had his nose stuck in a pot! Zoe and Mum went out and helped him. “Good night,” said Zoe.
R|What did Zoe take to the window?|her torch|her teddy|a pot|She got her *torch*.
R|What did Zoe see?|a hedgehog|a monster|a cat|It was a *hedgehog*.
I|What was making the tapping noise?|the pot on the hedgehog's nose|the rain hitting her bedroom window|Zoe's torch|The hedgehog was stuck in a pot, so it tapped as he moved.
I|How did Zoe feel when she first heard the noise?|a bit scared|sleepy|cross|She sat up and asked “What was that?” She thought it might be a monster.

The Red Kite|🪁
Sam had a new kite. It was red with a long tail. He ran up the hill with Gran. The wind was strong. Up, up, up went the kite! Then the string broke. The kite flew into a tree. A tall man got it down with his stick. Sam gave him a big smile and said thank you.
R|Who went up the hill with Sam?|Gran|Mum|a tall man|He ran up the hill with *Gran*.
R|Where did the kite land?|in a tree|in a pond|on a roof|The kite flew into a *tree*.
I|Why did the kite fly away?|The string broke.|Sam let go.|The tall man cut it down.|The string broke, so nothing was holding it.
I|How did Sam feel at the end?|happy|cross|afraid|He gave the man a big smile.
O|Sam ran up the hill > The string broke > The man got the kite down

A Trip to the Shop|🛒
Dad and Mia went to the shop. They had a list: milk, eggs and bread. Mia got the milk. Dad got the bread. At home, Dad began to make a cake. “Oh no!” said Dad. “What did we forget?” Mia looked at the list and laughed. Then she ran next door to ask Mrs Hill for help.
R|What did Mia get in the shop?|the milk|the bread|the cake|Mia got the *milk*.
I|What did they forget?|the eggs|the milk|the bread|Eggs were on the list, but nobody got them.
P|What will Mia ask Mrs Hill for?|some eggs|a cake|a list|They need eggs to make the cake.
R|What did Dad want to make?|a cake|bread|a list|Dad began to make a *cake*.

The Snail Race|🐌
Three snails had a race. Speedy was first. Slimy was next. Dot was last. Then Speedy saw a lettuce leaf. Munch! Slimy saw it too. Munch, munch! But Dot did not stop. On and on she went. At last, Dot got to the end. “I am slow,” she said, “but I did not stop!”
R|Who was last at the start?|Dot|Speedy|Slimy|It says *Dot* was last.
R|Why did Speedy stop?|to eat a leaf|to have a nap|to wait for Dot|Speedy saw a lettuce leaf. *Munch!*
I|Who won the race?|Dot|Speedy|Slimy|Dot did not stop, so she got to the end first.
S|What does the story teach us?|Keep going and you can win.|Snails are fast.|You must never stop to eat leaves.|Dot was slow, but she did not stop.

Moon Boots|🚀
Kit made a rocket from a big box. He put on his boots and his hat. “Five, four, three, two, one!” said Kit. In his mind, he zoomed past the stars. He landed on the Moon and jumped very high. Then he smelled toast. “Time to go home,” said Kit, and he climbed out of the box.
R|What did Kit make his rocket from?|a big box|a hat|a bed|He made it from a *big box*.
I|Did Kit really go to the Moon?|No, he was pretending.|Yes, in a real rocket.|No, he was asleep in bed.|It says “*In his mind*, he zoomed past the stars.”
R|What did Kit smell?|toast|the Moon|smoke|He smelled *toast*.
I|Why did Kit go home?|He was hungry.|He was cold and wet.|He was lost.|He smelled toast and said it was time to go home.
`);
texts('c4','Story trail',2,2,'Read the story all the way through first. Then look back for the clues.',`
The Dragon Who Couldn't Roar|🐉
Ember was a small green dragon with a big problem. She could not roar. When the other dragons roared, the mountains shook. When Ember tried, all that came out was a tiny squeak.
“You will never scare anyone,” said her brother Flint.
One night, a thick fog rolled in and the young dragons lost their way home. They roared and roared, but the sound bounced off the rocks and came from everywhere at once. Nobody knew which way to go.
Then Ember squeaked. Her high, thin sound cut through the fog like a whistle. The young dragons followed it, one by one, all the way back to the cave.
Flint looked at his feet. “I'm glad you can't roar,” he mumbled.
R|What was Ember's problem?|She could not roar.|She was lost.|She was too big.|It says “She could not roar.”
R|What happened when the other dragons roared?|The mountains shook.|The fog came.|Ember ran away and cried.|“When the other dragons roared, the mountains shook.”
W|What does “mumbled” tell you about how Flint spoke?|quietly and not clearly|in a loud, proud voice|in a sing-song voice|To mumble is to speak quietly, without opening your mouth much.
I|Why did Flint look at his feet?|He was ashamed of what he had said.|He had hurt his foot.|He was looking for the path that went home.|He had been unkind to Ember, and then she saved them.
T|Tap the sentence that shows why the roars did not help.|They roared and roared
O|Ember could only squeak > Fog rolled in > The dragons followed the squeak
S|What is this story about?|Being different can be a strength.|Dragons are scary.|Fog is dangerous, so stay at home.|Ember's squeak, which Flint had teased her about, saved everyone.

The Lift to Nowhere|🛗
Kofi lived on the ninth floor. Every day he pressed the button marked 9. But today there was a new button. It was silver, and it had no number on it at all.
Kofi looked over his shoulder. Then he pressed it.
The lift hummed. Up it went, past nine, past ten, though the building only had ten floors! With a soft ping, the doors slid open.
Kofi saw a garden in the clouds. Birds with rainbow tails were asleep in the trees. An old lady was watering a rose. “You're early,” she said. “Your gran always came on Sundays.”
Kofi's eyes grew wide. “You knew my gran?”
“Knew her?” The old lady chuckled. “She planted this tree.”
R|Which floor did Kofi live on?|the ninth|the tenth|the first|“Kofi lived on the ninth floor.”
R|How was the new button different?|It had no number on it.|It was broken.|It was bigger than the others.|It was silver and had no number on it at all.
I|Why did Kofi look over his shoulder?|to check that nobody was watching|to see if his gran was coming to get in|because his neck hurt|He was about to do something he was not sure he should do.
I|What do we learn about Kofi's gran?|She had been to the garden many times.|She lived on the tenth floor.|She did not like birds.|The lady says she “always came on Sundays” and planted a tree.
W|What does “chuckled” mean?|laughed quietly|cried loudly|coughed over and over|To chuckle is to laugh softly.
T|Tap the sentence that shows the lift did something impossible.|Up it went
P|What will Kofi probably ask next?|“What was my gran like when she came here?”|“How much is that rose?”|“Which floor is the shop on?”|He is amazed that the lady knew his gran, so he will want to know more.

Pepper and the Postman|🐕
Pepper the dog hated the postman. Every morning at eight o'clock, she waited behind the door. As soon as the letters dropped, she barked until her ears shook.
“Silly dog,” said Mr Jones, the postman. He was never cross.
One frosty morning, eight o'clock came and no letters dropped. Pepper tilted her head. She heard a groan. She barked, but it was not her usual bark. It went on and on until Lucy opened the door.
Mr Jones was sitting on the icy path, holding his ankle. Lucy ran to phone for help. Pepper lay down beside him and rested her chin on his knee until the ambulance came.
Now, every morning at eight o'clock, a letter drops through the door. And so does a biscuit.
R|What time did the postman come?|eight o'clock|nine o'clock|seven o'clock|“Every morning at eight o'clock.”
I|What had happened to Mr Jones?|He had slipped on the ice.|He had lost his letters.|He was tired and stopped to rest.|The path was icy and he was holding his ankle.
I|Why did Pepper's bark sound different?|She was calling for help.|She had a cold and a sore throat.|She was playing.|She knew something was wrong, and barked until Lucy came.
W|What does “tilted her head” mean?|leaned it to one side|shook it hard from side to side|hid it|To tilt is to lean to one side.
I|Why does a biscuit come through the door now?|Mr Jones is thanking Pepper.|Lucy is hungry.|The postman drops his lunch by mistake.|Pepper helped him, so he brings her a treat.
O|Pepper barked at the letters > Mr Jones hurt his ankle > A biscuit came through the door

The Very Small Giant|🌻
Once there was a giant called Tom who was no taller than a daisy. The other giants stepped over him and forgot to ask him to tea.
One spring, the giants' river stopped flowing. The fields turned brown. The giants pulled up trees and pushed at rocks, but they could not find what was wrong.
“Let me look,” said Tom.
He slipped into a crack in the hillside, where no giant's finger could fit. Down in the dark he found a sleepy mole, curled up in the very hole where the water came out.
“Excuse me,” said Tom politely. “You are the plug.”
The mole blinked, said sorry and moved. Whoosh! Out rushed the river, with Tom riding on top.
That night there was a party, and Tom had the best seat: on the edge of the cake.
R|How tall was Tom?|as tall as a daisy|as tall as a tree|as tall as a giant's knee|He was “no taller than a daisy”.
R|What was blocking the river?|a mole|a rock|a tree|He found a sleepy *mole* in the hole where the water came out.
I|Why could only Tom solve the problem?|He was small enough to fit in the crack.|He was the strongest giant of them all.|He could talk to rivers.|No giant's finger could fit in there.
W|What does “politely” mean?|with good manners|in a rush|crossly|Tom says “Excuse me”, which shows good manners.
I|Why did Tom call the mole “the plug”?|He was stopping the water, like a bath plug.|His name was Plug.|He was small and round and made of rubber.|A plug stops water from flowing, and so did the mole.
I|How did the giants feel about Tom at the end?|They were grateful to him.|They were angry with him.|They forgot him again.|They gave a party and he had the best seat.
O|The river stopped > Tom found the mole > The giants had a party
`);
texts('c5','Fact finders',2,2,'These texts are full of facts. Read them to find things out. Headings and numbers can help you.',`
How Bees Make Honey|🍯
Bees make honey from nectar, a sweet juice inside flowers. A bee sucks up the nectar with a long tongue that works like a straw. She carries it home in a special honey stomach.
Back in the hive, she passes the nectar to other bees. They pass it from mouth to mouth until it gets thicker. Then they put it into tiny wax rooms with six sides.
The nectar is still too watery, so the bees flap their wings to dry it. When it is thick and sticky, it is honey. The bees close each room with a wax lid.
Why do they do it? Honey is their winter food. One bee makes only a tiny part of a teaspoon of honey in her whole life!
R|What is nectar?|a sweet juice inside flowers|a kind of wax|a type of bee that lives in flowers|“Nectar, a sweet juice inside flowers.”
R|How many sides do the wax rooms have?|six|four|eight|“Tiny wax rooms with six sides.”
R|Why do the bees flap their wings in the hive?|to dry the nectar|to keep warm|to scare other bees|The nectar is too watery, so they flap to dry it.
W|The tongue “works like a straw”. What does that mean?|It sucks up liquid.|It is made of paper.|It bends in the middle.|You suck a drink through a straw, and a bee sucks up nectar.
I|Why don't bees fly out for food in winter?|There are few flowers then.|They are too full.|They have no wings in winter.|Honey is their winter food because flowers are hard to find.
O|The bee sucks up nectar > Other bees pass it on > They flap their wings to dry it > They close the lid

Penguins|🐧
Penguins are birds, but they cannot fly. Their wings are like flippers, and they use them to zoom through the water.
Emperor penguins live in Antarctica, the coldest place on Earth. They keep warm with thick feathers and a layer of fat called blubber.
The mother lays one egg. Then she walks to the sea to find food. The father keeps the egg on his feet, under a warm flap of skin. He stands like this for about two months and eats nothing at all!
When the wind is icy, the penguins stand close together in a big group called a huddle. They take turns to be in the middle, where it is warmest.
R|What do penguins use their wings for?|swimming|flying|digging|They use them “to zoom through the water”.
R|What is blubber?|a layer of fat|a kind of feather|a penguin's egg|“A layer of fat called blubber.”
R|Who keeps the egg warm?|the father|the mother|the whole group|“The father keeps the egg on his feet.”
I|Why do they take turns in the middle?|so that everyone gets a chance to be warm|so that they can see over the others' heads|so that they can play|The middle is the warmest place, so taking turns is fair.
W|What is a “huddle”?|a group standing close together|a type of egg|a cold wind|“A big group called a huddle.”
T|Tap the sentence that tells you why the father must be very hungry.|He stands like this

A Day in the Life of a Lighthouse Keeper|🗼
Long ago, before lights worked by themselves, every lighthouse had a keeper.
At sunset, the keeper climbed the winding stairs, sometimes more than two hundred steps. He lit the great lamp and turned it on its wheels. All night long he checked that the flame was bright.
In fog, ships could not see the light. Then he had to ring a bell or sound a horn, again and again, until the fog had gone.
In the morning, he put out the lamp and polished the glass until it gleamed. A dirty lamp was a dim lamp, and a dim lamp could mean a shipwreck.
It could be a lonely job. In winter, the sea was too rough for boats, so no letters came for weeks.
R|When did the keeper light the lamp?|at sunset|in the morning|at lunchtime|“At sunset, the keeper climbed the winding stairs.”
R|What did he do when it was foggy?|He rang a bell or sounded a horn.|He went to bed until the fog had gone.|He polished the stairs.|Ships could not see the light in fog, so he made a noise.
W|What does “gleamed” mean?|shone brightly|broke|got dusty|He polished the glass so that it shone.
I|Why was it so important to clean the glass?|so that ships could see the light and stay safe|so that he could look at himself|because visitors were coming to look at the lamp|“A dim lamp could mean a shipwreck.”
R|Why did no letters come in winter?|The sea was too rough for boats.|Nobody wrote to him.|The postman was away on his holiday.|“The sea was too rough for boats.”
T|Tap the sentence that tells you how the keeper might have felt.|It could be a lonely job

How to Make a Paper Boat|⛵
You will need: one sheet of paper. That is all!
First, fold the paper in half from top to bottom. Next, fold the two top corners into the middle, so it looks like a house with a pointed roof. After that, fold up the strip at the bottom on each side. Now you have a paper hat!
Put your thumbs inside the hat and pull it open until it becomes a square. Then fold the bottom corner up on each side to make a triangle. Open it with your thumbs once more. Finally, pull the two top points apart gently, and your boat will appear.
Handy tip: colour your paper with wax crayon before you start. Wax keeps out water, so your boat will float for longer.
R|What do you need to make the boat?|one sheet of paper|glue and scissors|a hat|“You will need: one sheet of paper.”
R|What does the paper look like before it becomes a boat?|a hat|a bird|a star|“Now you have a paper hat!”
W|What does “gently” tell you to do?|be careful and soft|be quick|pull as hard as you can|Gently means softly, so the paper doesn't tear.
R|Why should you use wax crayon?|Wax keeps out water.|It smells nice.|It makes the paper fold.|“Wax keeps out water, so your boat will float for longer.”
I|What kind of writing is this?|instructions|a story|a poem|It tells you what to do, step by step: first, next, after that.
O|Fold the paper in half > Make a paper hat > Pull it open into a square > Pull the top points apart
`);
texts('c6','Clue hunters',3,1,'Good readers are detectives. The writer does not tell you everything, so look for clues and put them together.',`
The Clockmaker's Apprentice|🕰️
Nadia had worked for old Mr Finch for three weeks, and she had not touched a single clock.
“Sweep,” he would say, without looking up. “Listen. Sweep.”
So she swept, and because there was nothing else to do, she listened. After a while the ticking stopped being one big noise. The tall clock by the door had a deep, slow tock. The cuckoo clock was quick and light. The silver watch in the window whispered.
On Friday, a woman in a fur coat hurried in and banged a gold clock on the counter. “It keeps stopping!” she snapped. “Three people have tried to mend it.”
Mr Finch held it to his ear and frowned. He turned it over. He shook his head.
Nadia put down her broom. “It's limping,” she said.
The room went quiet.
“It goes tick, tock, tick... tock. One tooth must be bent on the little wheel.”
Mr Finch opened the back and peered in with his eyeglass. For a long moment he said nothing at all. Then he held out his smallest pair of tweezers. Not to the woman. To Nadia.
R|How long had Nadia worked for Mr Finch?|three weeks|three days|three years|“Nadia had worked for old Mr Finch for three weeks.”
R|What was wrong with the gold clock?|It kept stopping.|It was too loud.|It had lost its hands.|“It keeps stopping!” she snapped.
W|What does “snapped” tell you about the woman?|She was impatient.|She was sleepy.|She was joking with him.|To snap is to speak quickly and crossly.
I|Why had Mr Finch told Nadia to listen?|He was teaching her how clocks should sound.|He thought she was noisy.|He wanted her to hear customers coming to the door.|Listening is how she learned what each clock sounds like.
W|What does Nadia mean by “It's limping”?|The tick is uneven.|The clock has legs.|The clock is walking away.|Someone who limps walks unevenly, and the clock's beat is uneven too.
I|What does it show when Mr Finch gives her the tweezers?|He trusts her to mend the clock.|He wants her to put them away.|He is cross and wants her to leave the shop.|She was not allowed to touch a clock before, and now he hands her his tools.
T|Tap the sentence that shows Nadia had learned to tell the clocks apart.|After a while

Island for One|🏝️
Dear Diary,
Day four on the island. The rain has stopped at last and my shirt is almost dry.
I have made a list of what I have: one penknife, half a rope, a cooking pot and a very bad temper. I have also made a list of what I do not have, but it was too long to finish.
This morning I climbed the hill. There is sea on every side. I shouted “Hello!” and nobody answered, unless you count the parrot. He said “Hello!” back in my own voice, which was not much comfort.
I tried to catch a fish with my hands. The fish thought this was a splendid game. In the end I ate coconut again.
But here is the strange part. When I came back to camp, my pot had been moved. It was upside down, and on top of it, in a neat row, were five ripe bananas.
I did not put them there. And parrots, as far as I know, cannot count to five.
R|What is the weather like now?|The rain has stopped.|It is snowing.|There is a storm.|“The rain has stopped at last.”
R|What did the writer eat?|coconut|fish|parrot|“In the end I ate coconut again.”
I|Why was the parrot “not much comfort”?|It was only copying, so the writer was still alone.|It bit the writer.|It stole the coconut and flew off with it.|The writer hoped for a person, but it was just a parrot.
W|What does “splendid” mean?|very good|very wet|dangerous|The fish thought it was a very good game.
I|What does the writer think at the end?|Someone else is on the island.|The parrot has learned how to count to five.|The bananas fell from a tree.|The bananas were in a neat row, and the pot had been moved.
T|Tap the sentence that proves the bananas did not get there by accident.|It was upside down
I|Which word best describes the writer?|funny|boastful|cruel|The writer jokes about having “a very bad temper” and about the fish enjoying the game.

Sharks: Not So Scary|🦈
Many people are afraid of sharks. Films show them as monsters. But how dangerous are they really?
Very few people are hurt by sharks. There are about five hundred kinds, and only a few are thought to be dangerous to people. When it does happen, it is usually a mistake. From below, a surfer on a board can look a lot like a seal.
Sharks should be more afraid of us. People catch millions of sharks every year, often just for their fins.
Why does it matter? Sharks are at the top of the food chain. They eat fish that are weak or ill, which keeps the rest of the shoal healthy. Without sharks, some fish would grow in number and eat too much of the plants and tiny creatures below them. The whole sea would lose its balance.
Did you know? Sharks have no bones. Their skeletons are made of cartilage, the same bendy stuff that is in the tip of your nose. And they never run out of teeth: when one falls out, another moves forward to take its place.
R|About how many kinds of shark are there?|five hundred|five|five million|“There are about five hundred kinds.”
R|Why might a shark bite a surfer?|It thinks the surfer is a seal.|It hates the noise that people make.|It wants the surfboard.|“From below, a surfer on a board can look a lot like a seal.”
W|What does “at the top of the food chain” mean?|They hunt others, and almost nothing hunts them.|They always swim near the top of the sea.|They eat more food each day than any other fish.|Animals at the top of a food chain are the hunters, not the hunted.
I|Why does the writer say sharks should be afraid of us?|People kill far more sharks than sharks kill people.|People are bigger.|People can swim faster and further than most sharks can.|People catch millions of sharks every year.
R|What are shark skeletons made of?|cartilage|bone|teeth|“Their skeletons are made of cartilage.”
S|What is the writer's main message?|Sharks matter, and we should not fear them so much.|Sharks are monsters, and we should stay out of the sea.|Never go surfing.|The writer says attacks are rare, and that the sea needs sharks.
T|Tap the sentence that says what would happen to the sea without sharks.|The whole sea

The Bridge of Words|🌉
There was once a valley with a village on each side and a deep gorge between them. The people of Upper Hill and the people of Lower Hill had not spoken for a hundred years. Nobody could remember why.
One day a girl from Upper Hill called Suri tied a note to an arrow. It said, “What do you have for breakfast?” She fired it across the gorge.
Next morning an arrow was sticking out of her gate. “Porridge,” said the note. “With honey. What do you have?”
Suri had never tasted honey. There were no bees on her side. So she wrote back, and the next arrow carried a tiny jar.
Soon other people were writing notes. Arrows went to and fro all day, until it was dangerous to hang out the washing.
“This is silly,” said Suri's grandmother at last. “Someone will lose an ear. We had better build a bridge.”
And they did, starting from both sides. They met in the middle, where they stopped for breakfast.
R|What separated the two villages?|a deep gorge|a wall|a river of honey|“A deep gorge between them.”
R|What did Suri's first note ask?|What do you have for breakfast?|Can you build a bridge?|Why don't we speak?|Suri wrote, “What do you have for breakfast?”
W|What does “to and fro” mean?|backwards and forwards|slowly|up into the sky|The arrows went in both directions.
I|Why was it dangerous to hang out the washing?|Arrows were flying everywhere.|It was too windy.|The people of the two villages were still at war.|There were so many arrows with notes that you might be hit.
I|What does the story suggest about the villagers' quarrel?|There was no good reason for it.|Suri started it.|It was about who owned the bees and the honey.|“Nobody could remember why.”
I|Why is “The Bridge of Words” a good title?|Talking brought the villages together before the real bridge did.|The bridge was made of paper.|There were words carved into every stone of the bridge they built.|The notes joined people first. Then they built the bridge.
O|Suri fired a note > A jar of honey came > They built a bridge > They had breakfast together

The Coldest Hotel|🏨
In the far north of Sweden, there is a hotel that melts every spring.
Each winter, builders cut huge blocks of clear ice from the frozen river. They use them to make walls, pillars, beds and even lamps. Artists come from around the world to carve the rooms, so no two are the same. One year a room might have an ice elephant; the next, a frozen forest.
Inside, it is about five degrees below zero. Guests sleep in thick sleeping bags on reindeer skins. In the morning, someone wakes them with a cup of hot berry juice.
It sounds uncomfortable, and some visitors do give up at midnight and move to the warm rooms next door. But most say they would not have missed it. “It was so quiet,” wrote one guest. “The snow swallowed every sound.”
When April comes, the walls begin to drip. By summer the hotel has gone back to the river that it came from.
R|Where does the ice come from?|a frozen river|a factory|the sea|Builders cut ice “from the frozen river”.
R|What do guests get in the morning?|hot berry juice|ice cream|cold milk|“A cup of hot berry juice.”
W|“The snow swallowed every sound.” What does this mean?|You could not hear anything.|The snow was eating.|There was a loud gulp when the snow fell.|The snow made it silent, as if it had swallowed the noise.
I|Why do some visitors move next door?|They are too cold.|They want a bigger bed.|They are bored.|It is below zero, and the rooms next door are warm.
R|Why are no two rooms the same?|Different artists carve them.|The ice cracks.|Guests build their own rooms when they arrive.|“Artists come from around the world to carve the rooms.”
I|How can the hotel go “back to the river”?|It melts and the water runs into it.|It is carried on lorries.|It slides down a hill and lands in the water.|In spring the walls drip, and the ice turns back to water.
T|Tap the sentence that shows most guests were glad they stayed.|But most say
`);

texts('c7','Between the lines',4,1,'Sometimes the most important thing is never said. Notice what people do, and ask yourself why.',`
The Last Match|⚽
The rain had turned the pitch to soup. With two minutes left it was one-all, and Joss had not kicked the ball once.
He was used to it. He was the smallest in the squad, and Coach only put him on when somebody was hurt. Today it was Marcus, who sat on the bench with ice on his knee, staring at his boots.
Then the ball came skidding out of a tangle of legs and stopped, spinning, right in front of Joss.
Everything slowed down. The goal was open. He could hear his dad yelling. He could also see Priya, unmarked, closer, her arm in the air. She had run herself ragged all afternoon.
Joss drew back his foot, and passed.
The net bulged. The whistle blew. Priya disappeared under a heap of muddy shirts.
Joss stood on his own in the rain, grinning like a pumpkin. Then a shadow fell across him. It was Marcus, hopping on one leg.
“You had an open goal,” said Marcus.
“I know,” said Joss.
Marcus looked at him for a while. “Same time next week, then,” he said, and held out the captain's armband for Joss to carry.
R|What was the score with two minutes left?|one-all|two-one|nil-nil|“With two minutes left it was one-all.”
W|“The rain had turned the pitch to soup.” What does this tell us?|It was very muddy and wet.|Someone had spilled lunch.|It was warm.|The writer compares the wet mud to soup.
R|Why was Joss playing?|Marcus was hurt.|He was the captain.|He was the best player.|Coach only used him when somebody was hurt, and today it was Marcus.
I|Why did Joss pass to Priya?|She had a better chance and deserved it.|He was afraid that the ball would hurt his foot.|His dad told him to.|She was closer and unmarked, and had worked hard all afternoon.
W|What does “run herself ragged” mean?|worn herself out|torn her shirt|run in a zigzag across the pitch|It means to work so hard that you are exhausted.
I|Why did Marcus let Joss carry the armband?|He respected what Joss had done.|It was too heavy for him.|He was leaving the team to join a better one.|Joss put the team first, which is what a captain should do.
T|Tap the sentence that shows Joss was happy, though he had not scored.|Joss stood on his own

The Great Stink|🏛️
In the summer of 1858, London smelled so bad that people fainted in the street.
The trouble was the River Thames. More than two million people lived in the city, and almost everything they flushed or threw away ended up in the water. That year was scorching. As the river shrank in the heat, the filth on its banks began to cook.
Members of Parliament, whose windows looked over the river, soaked the curtains in chemicals to hide the smell. It did not work. Some ran from the building with handkerchiefs over their noses.
For years, people had been asking for proper sewers, and for years they had been told it would cost too much. Now the money was found in just eighteen days.
The engineer was Joseph Bazalgette. He planned more than a thousand miles of tunnels beneath the streets. When he worked out how wide the main pipes should be, he is said to have doubled the answer, just in case. “We're only going to do this once,” the story goes.
He was right to be careful. London has grown enormously since then, and many of his tunnels are still in use today.
R|What caused the smell?|waste in the River Thames|a fire|a chemical factory|“Almost everything they flushed or threw away ended up in the water.”
W|What does “scorching” mean?|extremely hot|very wet|windy|The river “shrank in the heat”, so it was very hot.
R|How long did it take to find the money?|eighteen days|two years|a summer|“Now the money was found in just eighteen days.”
I|Why was the money found so quickly in the end?|Parliament was suffering from the smell too.|Someone found treasure.|New machines made the sewers much cheaper to build.|Their windows looked over the river, so they could not ignore it any longer.
I|What does the doubling of the pipes tell us about Bazalgette?|He thought ahead.|He was bad at maths.|He wanted to waste money.|He planned for a bigger city in the future, “just in case”.
W|“The filth on its banks began to cook.” Why does the writer say “cook”?|to show how hot and horrible it was|because people used to cook their dinner on the banks|because there were fires|It was not real cooking. The heat made the waste smell worse.
S|Which sentence best sums up the text?|A terrible smell led London to build sewers that lasted.|The Thames is a long river.|Members of Parliament put chemicals on their curtains.|The smell forced the city to act, and Bazalgette's sewers are still used.

The Umbrella Seller|☂️
Everyone in Dustwater laughed at the umbrella seller, because in Dustwater it never rained.
“Umbrellas!” she called each morning, pushing her bright cart through streets the colour of biscuits. “Stripes! Spots! Handles carved like ducks!”
“Try selling snow boots next,” the baker shouted, and the whole queue hooted.
She only smiled. She slept beneath her cart, and at night, when the town was still, she would lick one finger and hold it up to the wind.
A boy named Idris was the only one who asked. “Why do you stay?”
“My grandmother came from a place like this,” she said. “She told me that the sky never forgets a town. It only gets distracted.”
Idris had three coins, saved for his mother's birthday. He looked at them for a long time. Then he bought the smallest umbrella on the cart, a yellow one, and gave it to his mother, who was too kind to say anything.
On the ninth of June, at a quarter past four, something went *plip* on the baker's nose.
R|Why did people laugh at the umbrella seller?|It never rained in Dustwater.|Her umbrellas were broken and full of holes.|She sang badly.|“In Dustwater it never rained.”
W|“Streets the colour of biscuits” suggests that the town is...|dry and dusty|full of bakeries|wet|Biscuits are pale brown, like dry earth, and the town is called Dustwater.
I|Why did the seller hold a wet finger up to the wind?|to check whether the weather was changing|to cool down|to wave to Idris without waking the whole town|A wet finger shows which way the wind blows. She was waiting for rain.
W|“The sky never forgets a town. It only gets distracted.” What does she mean?|Rain will come in the end.|The sky can think.|The town is too small for the sky to see.|She believes that the rain is late, not gone for ever.
I|How did Idris's mother feel about her present?|She thought it was useless but did not want to hurt him.|She was delighted because it had just started to rain outside.|She was furious.|She was “too kind to say anything”.
P|What will probably happen next?|The whole town will want umbrellas.|The baker will sell snow boots.|Idris will throw the umbrella away.|“Plip” is the first drop of rain!
T|Tap the sentence that shows it has begun to rain.|On the ninth of June

Why Do We Yawn?|🥱
Be warned: reading this may make you yawn.
Nobody is completely sure why we do it. For a long time, people believed that yawning brought extra oxygen into the body. It sounded sensible, so everyone repeated it. Then, in the 1980s, scientists tested the idea. They gave people air with extra oxygen, and the people yawned just as often as before. The theory was wrong.
Another idea is that yawning cools the brain. A big yawn stretches the jaw, moves blood around the head and pulls in cool air. In some experiments, people yawned less when they held something cold against their foreheads.
What we do know is that yawns are catching. If you see someone yawn, hear a yawn, or even read the word, you may do it too. Chimpanzees catch yawns from one another, and pet dogs sometimes seem to catch them from their owners. We are more likely to catch a yawn from a friend than from a stranger, which has led some scientists to think that it is linked to caring how others feel.
So if your friend yawns while you are telling a story, do not be offended. It might be a compliment.
R|What did people believe for a long time?|Yawning brings in extra oxygen.|Yawning is rude.|Yawning makes you fall asleep faster.|“People believed that yawning brought extra oxygen into the body.”
R|How did scientists test the idea?|They gave people extra oxygen.|They woke people up.|They watched dogs yawning with their owners.|People still yawned just as often, so the idea was wrong.
W|What does “theory” mean?|an idea that explains something|a machine|a kind of yawn|A theory is an idea to be tested.
W|“Yawns are catching.” What does this mean?|They spread from one person to another.|You hold them in your hand.|They make you ill.|If you see someone yawn, you may do it too.
R|Who are we most likely to catch a yawn from?|a friend|a stranger|a dog|“More likely to catch a yawn from a friend than from a stranger.”
I|Why might a friend's yawn be “a compliment”?|It could show that they feel close to you.|It shows that they are bored but too polite to say so.|It means they are cold.|Catching yawns may be linked to caring how others feel.
T|Tap the sentence that shows the writer is joking with the reader at the start.|Be warned

The Fox at the Bins|🦊
Moonlight silvers the empty street.
Out of the hedge, on silent feet,
Comes a flicker, a flame, a whisper of red,
While you and I are asleep in bed.
He reads the pavement with his nose:
Here went a cat; there, someone's toes.
He tips the lid with a careful paw.
Clang! He freezes. He waits. No more.
A window glows. A curtain stirs.
A small face looks at him; he looks at hers.
For the space of a breath they share the night,
The girl in pyjamas, the fox in the light.
Then he folds himself back into the dark,
Over the wall and across the park.
And she will tell them, and they will say,
“You must have dreamed it,” and turn away.
R|When does the poem take place?|at night|at noon|at breakfast time|There is moonlight, and people are asleep.
W|“A flicker, a flame, a whisper of red” describes...|the fox|a fire|the moon|The fox is red and moves quickly and quietly, like a flame.
W|“He reads the pavement with his nose.” What does this mean?|He finds out what has happened by smelling.|He can read words.|He keeps bumping into the ground because it is dark.|Smells tell him who has been there: “Here went a cat”.
I|Why does the fox freeze?|He is afraid that the noise has woken someone.|He is cold.|He sees a cat.|The lid went “Clang!”, and he waits to see if anyone comes.
I|Who sees the fox?|a girl|a cat|nobody|“A small face looks at him”, and it belongs to “the girl in pyjamas”.
W|“He folds himself back into the dark.” What picture does this give you?|He slips away and disappears smoothly.|He falls over.|He tidies his bed before he goes to sleep.|It is as if the dark were a cloth and he slides back inside it.
I|How might the girl feel at the end?|disappointed that nobody believes her|frightened of the dark|glad that the fox has gone|She tells them, but they say that she dreamed it.
`);
texts('c8','Deep readers',5,1,'Longer texts have layers. Find the facts, then ask what the writer wants you to think and feel.',`
The Map-Reader's Daughter|🗺️
Everyone on the *Petrel* knew that Wren could not read a map. This was awkward, since her father had drawn most of them.
“North is up,” he would say, tapping the parchment. “Always.”
But to Wren, north was not up. North was a smell of cold iron. East was the direction the gulls went grumbling at dawn. When she looked at her father's neat ink coastlines, she saw only spiders.
In the second week of October, a wave as tall as a church broke over the ship and took the chart room with it. When the water had drained away, there was nothing left of thirty years of maps but a blue stain on the boards.
Her father sat down on a coil of rope. Wren had never seen him sit during a watch.
“We're blind,” said the first mate.
The fog came down after that. For a day and a night they drifted, and the men spoke in low voices, listening for rocks. Wren stood at the bow with her eyes shut, for they were no use to her anyway.
“There's a river,” she said at last.
“Child, there's nothing. Look at it.”
“I'm not looking. I can smell cows.”
Somebody laughed, but her father lifted his head. He had taught her for nine years with ink and paper, and it had never once occurred to him to ask what she did instead. He walked to the wheel, moved the helmsman gently aside, and held out his hand to her.
“Which way?” he said.
R|What was Wren's father's job?|making and reading maps|farming cows|building ships and sailing them|Her father “had drawn most of them”.
W|“She saw only spiders.” What does this tell us about how the maps looked to Wren?|like a tangle of meaningless lines|as if insects lived in them|very neat and clear|The thin ink lines looked like spiders' legs. They made no sense to her.
R|What happened to the maps?|A wave washed them away.|Wren hid them.|They were burned in a fire on the ship.|The wave “took the chart room with it”.
I|Why does it matter that her father sat down?|It shows that he had lost hope.|He had hurt his leg.|He wanted to talk to Wren about the maps.|Wren “had never seen him sit during a watch”, so something was badly wrong.
W|When the first mate says “We're blind”, he means that...|they have no way of knowing where they are|they cannot open their eyes|it is night-time and there is no moon to steer by|Without maps they cannot find their way. He says it even before the fog comes.
I|How did Wren know that a river was near?|She smelled cows, so land must be close.|She saw it through the fog.|She found a map that showed the river.|“I can smell cows.” Cows live on land and drink fresh water.
I|How had her father changed by the end?|He trusted Wren's way of finding things out.|He was angry with her.|He had decided to teach her more about reading maps.|He realised he had never asked what she did instead. Then he asked her, “Which way?”
T|Tap the sentence that shows her father had been teaching her in only one way.|He had taught her

Should Homework Be Banned?|📚
It is seven o'clock on a sunny evening. Outside, a football thuds against a wall. Inside, a ten-year-old is staring at a worksheet. Is this really the best use of childhood?
Many people say no. Children are already at school for more than thirty hours a week. After that, they argue, they need time to play, rest and talk to their families. Homework can also be unfair. Some children have a quiet desk and a parent who can help; others share a noisy room and have to manage alone.
Supporters of homework disagree. Practising a skill for a few minutes at home, they say, helps it to stick. Homework lets parents see what their children are learning, and it teaches them to organise their own time, which they will need at secondary school.
What does the evidence say? Researchers have found that homework makes a clear difference for teenagers. For primary pupils, the effect seems to be much smaller, although reading at home is a strong exception.
Perhaps the question is not whether to ban homework, but what kind to set. Twenty minutes with a good book may be worth more than an hour of worksheets. And that football will still be there tomorrow.
R|How many hours a week are children at school, according to the text?|more than thirty|about twenty|ten in the week and ten more at home|“More than thirty hours a week.”
W|What does “supporters of homework” mean?|people who are in favour of it|people who set it and then mark it|people who hate it|To support an idea is to be in favour of it.
I|Why does the writer begin with a football and a sunny evening?|to make us feel what the child is missing|to tell us about sport|to prove that homework can be finished very quickly|It makes the reader feel sorry for the child stuck inside.
R|For which pupils does homework make a clear difference?|teenagers|primary pupils|teachers|“Homework makes a clear difference for teenagers.”
R|Which of these is given as a reason *for* homework?|It teaches children to organise their time.|It makes evenings sunny.|It is just as easy for every child to do at home.|“It teaches them to organise their own time.”
R|Which of these is an *opinion*?|Twenty minutes with a good book may be worth more than an hour of worksheets.|Researchers have found that homework makes a clear difference for teenagers.|Children go to school.|It is what the writer thinks. The words “may be worth more” give a clue.
S|What is the writer's final view?|The kind of homework matters more than whether to have any.|All homework should be banned.|Children in primary school need much more homework than they get.|“Perhaps the question is not whether to ban homework, but what kind to set.”
T|Tap the sentence that explains why homework can be unfair.|Some children have

The Woman Who Walked into Space|🧑‍🚀
On 11 October 1984, Kathryn Sullivan opened a hatch and floated out into nothing.
She was not the first person to leave a spacecraft, nor even the first woman; the Russian cosmonaut Svetlana Savitskaya had done that three months earlier. But she was the first American woman to do it, and for three and a half hours she worked outside the shuttle *Challenger*, testing whether a satellite could be refuelled in orbit.
As a girl, Sullivan had loved maps. She studied the rocks beneath the ocean, and it was only when a brother suggested it that she thought of applying to be an astronaut. NASA, she noticed, needed people who could solve problems a long way from help. That was exactly what she did at sea.
She flew three times. On her second mission she helped to launch the Hubble Space Telescope, which has shown us galaxies so distant that their light set out before the Earth existed.
Most people would have been satisfied. But in 2020, at the age of 68, Sullivan climbed into a tiny submarine and sank almost eleven kilometres to the Challenger Deep, the lowest known point in the ocean. When she came back up, she telephoned the astronauts on the International Space Station to compare notes.
No other person had been both to space and to the bottom of the sea.
R|What was Sullivan the first American woman to do?|walk in space|fly a plane|build a telescope|She was the first American woman to leave a spacecraft in space.
R|What was she testing outside the shuttle?|whether a satellite could be refuelled|whether people can swim|a new camera|“Testing whether a satellite could be refuelled in orbit.”
W|“Floated out into nothing.” Why does the writer use the word “nothing”?|to show how empty space is|because she forgot her tools|because the trip failed|It makes us imagine how vast and empty it was.
I|Why did her work at sea help her to become an astronaut?|She was used to solving problems far from help.|She could hold her breath for longer than anyone else.|The sea is above space.|NASA needed people who could do just that.
R|How deep did the submarine go?|almost eleven kilometres|sixty-eight metres|three and a half kilometres|“Almost eleven kilometres to the Challenger Deep.”
I|What does “Most people would have been satisfied. But...” suggest about Sullivan?|She always wanted to explore further.|She was never happy with anything that she did.|She was forgetful.|At 68 she still set off on a new adventure.
W|What does “compare notes” mean here?|share what they had each experienced|swap notebooks|sing together|It means to talk about and compare your experiences.
O|She studied ocean rocks > She walked in space > She helped to launch the Hubble telescope > She went to the bottom of the sea

The Orchard Thief|🍏
Someone was stealing Mrs Abara's apples, and she had made up her mind that it was the boy at number six.
She had evidence. There were footprints under the tree. There was a gap in the hedge just wide enough for a skinny child. And only yesterday she had seen him scuttle indoors with his jumper bulging.
“Dele,” she said, when he answered the door. “I should like a word about my apples.”
The boy turned as pale as flour. “I can explain,” he said.
“I am sure you can.”
“You'd better come and see.”
She had expected a pile of cores. Instead, Dele led her to the shed at the end of the garden, put a finger to his lips and eased open the door.
In a nest of old jumpers lay a deer, no bigger than a dog, with one leg wrapped in a tea towel. It gazed at Mrs Abara with enormous dark eyes, and went on chewing.
“She was by the main road,” whispered Dele. “The vet says two more weeks. I only took the ones on the ground. I was going to tell you, but everyone says you're...” He stopped.
“Everyone says I am what?” said Mrs Abara.
Dele studied his shoes.
Mrs Abara looked at the deer for some time. Then she cleared her throat. “The ones on the ground are bruised,” she said gruffly. “Tomorrow you will bring a ladder.”
R|What first made Mrs Abara suspect Dele?|clues such as footprints and a gap in the hedge|a letter from the vet|a pile of cores|“She had evidence. There were footprints under the tree.”
W|What does “scuttle” suggest about how Dele moved?|quickly, as if he did not want to be seen|slowly and proudly, with his head held high|noisily|To scuttle is to hurry with short, quick steps, like a crab.
I|Why was Dele's jumper bulging?|It was full of apples.|He had eaten too much.|He was hiding the deer.|He was carrying fallen apples to feed the deer.
R|Why was the deer in the shed?|It had been hurt near the road.|It was Dele's birthday present.|It lived there.|“She was by the main road”, and its leg was bandaged.
I|What was Dele going to say when he stopped?|that people think she is unkind or scary|that she is famous|that she is a vet|He stopped and studied his shoes because it would have been rude.
I|What does Mrs Abara mean by “Tomorrow you will bring a ladder”?|He may pick the good apples from the tree.|He must mend her roof to pay for the apples.|He is in trouble.|The ones on the ground are bruised, so she wants the deer to have better ones.
I|Which best describes Mrs Abara by the end?|kinder than she seems|as cross as before|as frightened as the deer|She speaks “gruffly”, but she helps him.
T|Tap the sentence that shows Dele tried not to do anything wrong.|I only took

The Secret Life of Trees|🌲
Stand in a wood and it seems silent. Beneath your feet, however, there is a great deal going on.
Tree roots do not work alone. Wrapped around them are fungi, whose threads are far finer than a human hair. A teaspoon of forest soil may hold several miles of them. The fungi bring the tree water and minerals; in return, the tree gives them sugar, which it makes from sunlight. Each partner gets something that it could not easily get by itself.
Because the threads of one fungus may touch many roots, trees can be linked in a vast underground web. In the 1990s, the scientist Suzanne Simard showed that carbon could pass between trees of different kinds. Some newspapers called it the “wood wide web” and wrote of mother trees feeding their young.
It is a lovely idea, but be careful. Other scientists point out that much of this work was done in pots and small plots. We do not yet know how much food moves in a real forest, or whether it helps the trees that receive it. A tree is not a kind aunt.
Even so, the discovery has changed the way that foresters think. Cut down every tree at once, and you may destroy the hidden partnership on which the next wood depends.
R|What do the fungi give to the tree?|water and minerals|sugar|sunlight|“The fungi bring the tree water and minerals.”
R|What does the tree give in return?|sugar|minerals|threads|“In return, the tree gives them sugar.”
W|What does “vast” mean?|extremely large|very old|broken|The web links many trees, so it is huge.
W|Why did newspapers call it the “wood wide web”?|It links trees as the internet links computers.|Spiders live there.|Scientists used computers to draw a map of the trees.|It is a play on “World Wide Web”.
I|What does the writer mean by “A tree is not a kind aunt”?|We should not treat trees as if they had human feelings.|Trees are cruel.|Trees do not live in families in the way that animals do.|The writer warns us not to get carried away by a lovely idea.
I|Why does the writer mention “pots and small plots”?|to show that the evidence has limits|to give gardening tips|to prove that the whole idea is completely false|What happens in a pot may not happen in a real forest.
S|Which sentence best sums up the text?|Trees and fungi are partners, but there is a lot we still do not know.|Mother trees always feed their young, and newspapers were right to say so.|Forests are silent places.|The partnership is certain, but how far trees feed each other is not.
T|Tap the sentence that explains why this matters when people cut down trees.|Cut down every tree
`);
texts('c9','Master readers',6,1,'These are as tricky as the reading test at the end of Year 6. Take your time, and prove every answer from the text.',`
The Listening Station|📡
The message came at 3.14 in the morning, on a night when Teodor should not have been there at all.
It was his mother's shift. She worked alone at the listening station on the moor, where forty white dishes stood in the heather with their faces tipped to the sky. For eleven years she had listened, and for eleven years there had been nothing but the hiss of the stars. Tonight, though, she had a fever, and Teodor had bicycled up the track in the dark with her pass around his neck and her sandwiches in his basket, so that nobody would find out.
“Touch nothing,” she had croaked from her bed. “Write down the numbers on the hour. There won't be anything. There never is.”
So when the hiss stopped, his first thought was that he had broken it.
The silence lasted four seconds. Then came two notes, low and clear, like someone blowing across the top of a bottle. Then three. Then five.
Teodor's pencil had stopped moving. *Seven*, he thought. *If it's seven*...
Seven.
He was not a boy who was good at much. His teachers used the word “dreamy” in a tone that made it sound like an illness. But he had always liked prime numbers, for the plain reason that nothing could be done to them; they were only ever themselves. And he knew, as surely as he knew his own name, that the wind did not count in primes.
The telephone was on the wall. Beside it, on a yellowing card, was the number to call. If he rang it, they would ask who was speaking.
He thought of his mother's face, and of her job. Outside, the dishes gleamed under the moon, all listening in the same direction. Eleven notes sounded in the dark.
Teodor picked up the receiver.
R|Why was Teodor at the station?|His mother was ill.|He worked there.|He was lost on the moor.|“Tonight, though, she had a fever.”
R|What did Teodor first think when the hiss stopped?|that he had broken something|that it was a message|that his mother had come|“His first thought was that he had broken it.”
W|“In a tone that made it sound like an illness.” What did his teachers think of him?|They thought his dreaming was a problem.|They were worried about his health.|They admired him.|They said “dreamy” as if there were something wrong with him.
I|How did Teodor know that the notes were a message?|They followed a pattern that nature would not make.|They were very loud.|His mother had told him that a message would come that night.|“The wind did not count in primes”: 2, 3, 5, 7, 11.
I|Why was he so slow to use the telephone?|His mother might lose her job.|He did not know the number.|The telephone was old and might not work.|They would ask who was speaking, and find out that he was there in her place.
W|“They were only ever themselves.” Why does this idea appeal to Teodor?|He would like to be accepted as he is.|He is better at sums than anybody else in his class.|He dislikes numbers.|People want to change him, but nothing can be done to a prime number.
I|What does picking up the receiver show about him?|He is brave enough to do what matters most.|He wants to order food.|He has not understood that he could be found out.|He knows what it may cost, but some things are too important to hide.
T|Tap the sentence that shows how long his mother had been waiting for a signal.|For eleven years

Plastic: Hero or Villain?|♻️
In 1907, a chemist in New York called Leo Baekeland mixed two smelly liquids under heat and pressure and made something that had never existed before. It did not burn, melt or rot. It could be moulded into any shape. He named it Bakelite, and within a few years it was in telephones, radios, bracelets and aeroplanes.
It is easy to forget that plastic was once welcomed as a friend of nature. Combs and piano keys had been made from tortoiseshell and ivory. The new materials promised to spare the elephant and the turtle. They were also cheap, so that things which had belonged only to the rich could belong to everybody.
Today the picture looks rather different. Because it does not rot, almost every piece of plastic ever thrown away still exists in some form. Around half of what we make is designed to be used once. Bags are mistaken for jellyfish by hungry turtles, the very creatures that plastic was supposed to save.
Yet it would be foolish to wish it all away. Plastic keeps blood safe in hospitals. It makes cars lighter, so that they burn less fuel. Wrapped cucumbers last far longer than unwrapped ones, and food that is wasted harms the planet too.
The problem, then, is not that plastic is bad. It is that we have taken a material that lasts for centuries and used it to make things we want for five minutes. Baekeland solved the puzzle of how to make something that would never disappear. The puzzle he left us is what to do with it now.
R|What was special about Bakelite?|It did not burn, melt or rot.|It smelled pleasant.|It came from elephants.|“It did not burn, melt or rot.”
R|Why was plastic “once welcomed as a friend of nature”?|It could replace ivory and tortoiseshell.|It rots quickly.|It could be turned into food for turtles and elephants.|The new materials “promised to spare the elephant and the turtle”.
W|What does “spare” mean in this text?|save from harm|have left over|swap|If combs were made of plastic, the animals would not be killed.
I|What is ironic about turtles eating plastic bags?|Plastic was meant to protect turtles.|Turtles do not eat.|Turtles make plastic.|They are “the very creatures that plastic was supposed to save”.
R|Why might wrapping a cucumber be a good thing?|It lasts longer, so less food is wasted.|It tastes better.|It becomes lighter, so lorries burn less fuel.|“Wrapped cucumbers last far longer”, and wasted food harms the planet.
W|What does “Yet” tell the reader at the start of the fourth paragraph?|The writer is about to give the other side.|The story is about to end.|The writer has changed the subject to something new.|“Yet” signals a contrast with what came before.
S|What is the writer's main argument?|We misuse plastic by making short-lived things from a long-lasting material.|All plastic should be banned at once, because it does nothing except harm to nature.|Plastic causes no problems.|“The problem, then, is not that plastic is bad.”
T|Tap the sentence that explains why old plastic is still with us.|Because it does not rot

The Portrait|🖼️
The painting had hung on the stairs for so long that nobody saw it any more. It showed a girl of about twelve in a grey dress, one hand on the back of a chair. There was a small brass plate, but it had been polished so often that the name had been rubbed away.
Cora, who had been sent to stay with her great-aunt until things were *settled* at home, saw it on the first night, and said good evening to it. It seemed rude not to.
Nobody at Halewick asked her how she was. They asked whether she had eaten, and whether she had a clean handkerchief. Letters came from her father with weather in them. So Cora fell into the habit of sitting on the ninth stair and telling the girl in the grey dress what was actually going on.
“They think I don't know,” she said, one wet Thursday. “They stop talking when I come in. As if I were a draught.”
The girl in the painting said nothing, but she said it kindly.
It was the following week that Cora noticed the hand. She was almost certain that it had been resting on the chair with the fingers together. Now they were a little apart, as though they had just let something go. And on the painted floor, where there had only been shadow, there was the corner of something white.
A handkerchief? No. An envelope.
Cora looked up the stairs, and down. The clock in the hall ticked on as if nothing were the matter. She leaned in until her nose was nearly touching the canvas.
On the envelope, in brushstrokes no thicker than an eyelash, somebody had written: *I know. They did it to me, too.*
R|Why could nobody tell who the girl was?|Her name had been rubbed off the plate.|The painting was too dark.|She had her back turned.|It had been “polished so often that the name had been rubbed away”.
W|Why is the word “settled” in a different style?|It is the word the adults use to avoid explaining.|It is the name of the house where her father now lives.|It is a spelling mistake.|Cora is repeating their word. It hides what is really happening.
W|“Letters came from her father with weather in them.” What does this suggest?|He wrote about dull things and avoided the truth.|The letters had been left out in the rain on the way.|He worked outdoors.|He mentions the weather instead of telling her what is going on.
W|What does Cora mean by “As if I were a draught”?|They treat her as an unwelcome interruption.|She is cold.|She has left a door open and made the house cold.|People stop and shut the door on a draught, just as they stop talking when she comes in.
I|Why does Cora talk to the painting?|She is lonely and needs somebody to listen.|She believes that the girl is really her own sister.|Her great-aunt told her to.|“Nobody at Halewick asked her how she was.”
R|What had changed in the painting?|the girl's fingers, and something on the floor|the colour of the dress|the size of the frame|The fingers were apart, and there was “the corner of something white”.
I|What does the message suggest about the girl in the painting?|Secrets had been kept from her as well.|She was angry with Cora.|She had never been taught how to write.|“They did it to me, too.” The adults had not told her the truth either.
T|Tap the sentence that shows Cora found the painting comforting.|The girl in the painting said nothing

The Race to the Bottom of the World|🧊
In the southern spring of 1911, two teams set out across Antarctica. Each hoped to be the first ever to stand at the South Pole.
The Norwegians were led by Roald Amundsen. He had lived among the Inuit people of the Arctic, and had paid attention. His men wore loose furs, which let sweat escape. They travelled on skis, with dogs to pull the sledges, and they marked their stores of food with long lines of flags so that they could find them in bad weather.
The British leader was Captain Robert Falcon Scott. He took motor sledges, ponies and a few dogs. The motors broke down; the ponies sank into the snow and suffered terribly in the cold. In the end his men dragged the heavy sledges themselves, often stopping to collect rocks and to make scientific notes.
Amundsen reached the Pole on 14 December. Scott's party of five arrived on 17 January to find a Norwegian flag already flying. “Great God! This is an awful place,” Scott wrote in his diary.
Worse was to come. The return journey met savage cold. One man died after a fall. Another, Captain Oates, whose feet were so badly frostbitten that he was slowing the others down, walked out of the tent into a blizzard. “I am just going outside,” he said, “and may be some time.” The last three died in their tent, only eleven miles from a store of food.
For decades, Scott was remembered as the greater hero. More recently, some historians have blamed him for poor planning, while others have shown that the weather that March was freakishly cold. But among the last things found on his sledge were sixteen kilograms of rocks, containing fossils which helped to show that Antarctica had once been warm and green. He had lost the race. He had not wasted the journey.
R|How did Amundsen's men find their stores of food?|They marked them with lines of flags.|They used maps of the stars.|The dogs smelled them.|“They marked their stores of food with long lines of flags.”
W|He “had lived among the Inuit... and had paid attention.” What does this suggest?|He learned useful skills from them.|He was a strict teacher who made people listen.|He was bored there.|He used what he had learned: furs, skis and dogs.
R|How did Scott learn that he had lost?|He saw a Norwegian flag at the Pole.|He received a letter from Amundsen's men in his tent.|Oates told him.|Scott's party arrived “to find a Norwegian flag already flying”.
I|Why did Oates walk out into the blizzard?|to give the others a better chance of survival|to look for food|to collect rocks|He was slowing them down, and he knew that he would not come back.
W|What does “freakishly” mean?|in a very unusual way|in a way that frightens everyone|slightly|The weather was far colder than anyone could have expected.
I|Why does the writer tell us they died “only eleven miles” from food?|to show how close they came to living|to show that they were lazy|to help us to find the place on a map of the Antarctic|“Only” makes us feel how near and how sad it was.
I|What does the writer think of Scott?|He made mistakes, but his journey had value.|He was a complete failure who should be forgotten.|He was better than Amundsen in every way.|“He had lost the race. He had not wasted the journey.”
O|Amundsen reached the Pole > Scott found the flag > Oates left the tent > The last three men died near a store of food

The Night Market|🏮
You will not find the Night Market on any map, and if you ask, people will tell you, with a slightly glassy look, that they have never heard of it. This is because they have been there.
It opens between midnight and one minute past, which is a good deal longer than it sounds. The stalls are lit by jars of something that is not quite fire. There are no prices. You pay with things you will not miss, or think you will not: the name of your first teacher, the taste of tangerines, an afternoon.
Bartholomew Pike had come to sell. He had brought with him, folded very small in his waistcoat pocket, the worst day of his life.
“I'll give you a silver whistle for it,” said the woman at the third stall. She wore a coat made entirely of buttons. “I'll be honest, there isn't much call for these. Everybody has one.”
Bartholomew hesitated. He had carried it for forty years, and it had worn a hole in the lining. He thought of how light he would be.
“May I look at it first?” he asked. “Once more?”
She shrugged, clicking softly. He unfolded it on the velvet. There was the hospital corridor, just as grey as ever. There was the clock. But he had forgotten, or perhaps had never noticed, what was at the edge: a boy of about his own age, a stranger, sliding along the bench, holding out half of a cheese sandwich.
Bartholomew stood there for what might have been a year.
“Not for sale,” he said at last. He folded it up, a good deal more carefully than before, and put it in the other pocket.
“They never are,” the woman sighed, “once they've had a proper look.” And she sold him a needle and thread.
I|Why do people say they have never heard of the Night Market?|They have paid with their memory of it.|They are too young.|It closed down before most of them were born.|“This is because they have been there”, and people pay with memories.
R|How do people pay at the market?|with memories and moments|with silver|with buttons|“The name of your first teacher, the taste of tangerines, an afternoon.”
R|What did Bartholomew want to sell?|the memory of the worst day of his life|a silver whistle that his sister had given him|a cheese sandwich|He had it “folded very small in his waistcoat pocket”.
W|“It had worn a hole in the lining.” What does this suggest about the memory?|It had troubled him for a long time.|It was sharp enough to cut through his coat.|His coat was cheap.|He had carried it for forty years, and it had slowly hurt him.
I|What made him change his mind?|He saw that someone had been kind to him that day.|The whistle that he wanted to buy turned out to be broken.|The woman was rude.|He noticed the stranger holding out half a sandwich.
I|Why did he fold it “more carefully than before”?|The memory had become precious to him.|It was so old that it was starting to tear.|He was in no hurry.|It held a kindness that he had never noticed.
I|Why did the woman sell him a needle and thread?|to mend the hole in his pocket|to make a coat of buttons|because she had nothing else|The memory had worn a hole. Now that he is keeping it, he can repair the lining.
S|What is the message of this story?|Even bad memories may hold something worth keeping.|Never go shopping at night.|It is always best to forget the sad things that have happened.|When he looked properly, the worst day also held a kindness.
`);
/* A second set of longer reading texts, so keen readers do not run out */
texts('c10','Curious readers',3,1,'Read once to enjoy it. Then read again like a detective. Every answer is hiding in the text.',`
The Lighthouse Cat|🐈
Nobody had asked the cat to live in the lighthouse. She had simply walked in one wet Tuesday, shaken each paw, and sat down by the stove.
“She can stay until the rain stops,” said Grandad. That was four years ago, and it had rained quite a lot since.
Grandad called her Biscuit. Maya called her Captain, because she walked round the top of the tower every evening as if she were in charge of it.
One night in March, Maya woke to a thump on her bed. It was Captain, and she was yowling. She jumped down, ran to the stairs and looked back. She did it again. And again.
“All right,” whispered Maya. “I'm coming.”
The cat led her up, up, up to the lamp room. It was dark. It should never have been dark. The great light had gone out, and far below, a small green lamp was moving towards the rocks.
Maya rang the bell with both hands until Grandad came running.
In the morning, a fisherman knocked at the door. He had a silver fish wrapped in newspaper. “For whoever rang the bell,” he said.
Maya looked at Captain. Captain looked at the fish.
R|How long had the cat lived at the lighthouse?|four years|four days|since Tuesday|“That was four years ago.”
R|Why did Maya call the cat Captain?|She walked round the tower as if she were in charge.|She had lived on a ship.|She wore a hat.|She walked round the top “as if she were in charge of it”.
I|What was the cat trying to tell Maya?|Something was wrong upstairs.|She wanted breakfast.|She was afraid of the dark.|She kept running to the stairs and looking back, so that Maya would follow.
I|What was the small green lamp?|a light on a boat|a star low in the sky|a lamp in a house on the beach|It was moving towards the rocks, and a fisherman came to say thank you.
W|What does “yowling” mean?|making a long, loud cry|purring softly|scratching at the door with both paws|It was loud enough to wake Maya and warn her.
I|Who do you think will get the fish?|the cat|the fisherman|Maya|Captain found the problem, and she is already looking at the fish.
O|The cat woke Maya > Maya saw that the lamp was out > Maya rang the bell > The fisherman brought a fish

Octopus: Master of Escape|🐙
What has eight arms, three hearts and blue blood? It sounds like a monster, but it is one of the cleverest animals in the sea.
An octopus has no bones at all. The only hard part of its body is its beak, which is a little like a parrot's. This means that a large octopus can squeeze through a gap not much bigger than its own beak.
At an aquarium in New Zealand, an octopus called Inky became famous for this. One night in 2016, the lid of his tank was left open a crack. Inky climbed out, slid across the floor and squeezed into a narrow pipe that led to the sea. All the keepers found in the morning was a wet trail.
Octopuses are also masters of disguise. Their skin can change colour in less than a second. It can even turn bumpy, to look like rock or seaweed. If that does not fool a hungry seal, the octopus squirts a cloud of dark ink and shoots away backwards.
Most kinds live for only one or two years. They have a great deal to learn in a very short time.
R|How many hearts does an octopus have?|three|eight|one|It has “eight arms, three hearts and blue blood”.
R|What is the only hard part of an octopus?|its beak|its arms|its skin|“The only hard part of its body is its beak.”
I|Why can an octopus fit through a tiny gap?|It has no bones to stop it.|It is always very small.|It can bite the hole and make it bigger.|With no bones, its body can squash down.
R|How did Inky reach the sea?|through a pipe|a keeper carried him there in a bucket|under the front door|He “squeezed into a narrow pipe that led to the sea”.
W|What is a “disguise”?|a way of hiding what you really are|a kind of ink|a race that only the fastest animals can win|An octopus changes its skin to look like rock or seaweed.
T|Tap the sentence that tells you how the keepers knew which way Inky had gone.|All the keepers found
R|What does an octopus do if its disguise fails?|It squirts ink and swims off.|It bites the seal.|It turns bumpy.|It “squirts a cloud of dark ink and shoots away backwards”.

The Boy Who Collected Sounds|🎧
Arun did not collect stamps or shells. He collected sounds.
He had an old recorder that had belonged to his aunt, and he took it everywhere. He had the squeak of the school gate. He had frost cracking under boots. He had his baby brother laughing at a spoon.
“What is the use of that?” asked his cousin Dev. “You can't even see them.”
In the spring, the family moved to a flat in the city, on a road that roared all day and all night. Their grandmother, Nani, came too. She sat at the window and did not say much.
“She misses the village,” said Mum. “She can't sleep.”
That evening, Arun looked through his boxes. He found the one he wanted and put the recorder by Nani's bed.
First there was a hush. Then came the drip of the well, a goat's bell, and the neighbour's cockerel, who had always been late. Nani closed her eyes.
Dev stood in the doorway. After a while he came in and sat down on the floor.
“Have you got the river?” he said.
R|What did Arun use to collect sounds?|his aunt's old recorder|a new phone|a box of shells|He had “an old recorder that had belonged to his aunt”.
I|Why could Nani not sleep?|She missed the village and the road was noisy.|She was afraid of Arun's recorder and of the city's tall flats.|Her bed was too small.|The road “roared all day and all night”, and Mum says that she misses the village.
W|“A road that roared.” What does the word “roared” suggest?|The traffic was very loud.|There were lions near the flat.|The road was angry with the family.|The writer makes the traffic sound like a wild animal.
R|Which animal had always been late?|the cockerel|the goat|the baby brother|It was “the neighbour's cockerel, who had always been late”.
I|How do Dev's feelings change?|He sees that the sounds are worth having.|He becomes cross with Arun.|He wants to go home.|At first he asks what use they are. At the end he asks for the river.
I|Where had Arun recorded the sounds that he played?|in the village|at school|in the new flat with the window wide open|Nani misses the village, and the sounds are of its well, goat and cockerel.
S|What is the story mainly about?|A sound can carry you home.|Old machines are better than new ones.|Never move house.|The sounds of the village comfort Nani in a strange place.
`);
texts('c11','Side by side',4,1,'Stories, facts and letters all hide clues. Think about who is telling you this, and why.',`
A Letter to the Council|✉️
Dear Councillor Bright,
My name is Leila Osman and I am nine. I am writing about the old bandstand in Marsh Park.
I have heard that you are going to knock it down and build a car park. I know that people need somewhere to put their cars. My dad drives round the block four times every evening, and by the fourth time he is not singing any more.
However, I counted the people who used the bandstand last week. On Monday it was nineteen. On Wednesday, when it poured, it was forty-one, because it is the only dry place in the park. On Saturday there was a wedding party, two dance classes and a man asleep.
You may say that it is old and the paint is peeling. That is true. But so is my grandfather, and nobody has suggested turning him into a car park.
I have an idea. There is an empty yard behind the library, with room for thirty cars. I have measured it. I enclose a map.
I would be happy to show you, any day after half past three.
Yours sincerely,
Leila Osman
R|What does the council want to build?|a car park|a library|a new bandstand with a better roof|They plan to “knock it down and build a car park”.
R|Why were there so many people at the bandstand on Wednesday?|It was raining hard.|There was a wedding party.|There was a concert.|It poured, and the bandstand is “the only dry place in the park”.
I|Why does Leila mention her dad's driving?|to show that she understands the problem|to complain about his singing|to prove that he is a bad driver|She admits that people need parking, which makes her sound fair.
W|What does “enclose” mean here?|put in with the letter|build a fence round|throw away once it has been read|She has put a map in the envelope with her letter.
I|Why does she compare the bandstand with her grandfather?|to joke that old things still have value|to say that he once built the bandstand by himself|to say that he is ill|It is a funny way to say that being old is no reason to get rid of something.
I|Which word best describes Leila's letter?|persuasive|frightened|spiteful|She uses facts, humour and a helpful idea to change the councillor's mind.
T|Tap the sentence that shows Leila has checked that her idea would work.|I have measured it

The Salt Road|🐪
The camels did not like the wind. They closed their nostrils, which camels can do, and knelt in a row with their backs to it.
“Down,” shouted Uncle Hassan, and Tariq dropped behind the biggest one and pulled his scarf over his face. Then the sand was everywhere, hissing like a thousand snakes.
It was his first crossing. For eleven days they had walked beside the camels, each one loaded with slabs of salt as big as doors. For eleven days Uncle Hassan had pointed at the ground and told him things. The ripples show you the wind. The wind shows you the north. Tariq had nodded, and thought about his supper.
When the storm had passed, the world was new. The dunes had moved. Every track had gone.
Uncle Hassan sat up and rubbed his eyes, and went on rubbing them. They were red and streaming. “I cannot see,” he said quietly.
Nobody spoke. The camels chewed.
Tariq looked down. The sand at his feet was covered with small, neat ripples, running all one way, like writing.
He read it twice, to be sure. Then he took hold of the first camel's rope.
R|What were the camels carrying?|salt|sand|doors|They were loaded with “slabs of salt as big as doors”.
W|“Hissing like a thousand snakes” describes...|the sand in the wind|the snakes|the camels|It is a simile for the noise of the blowing sand.
I|How carefully had Tariq listened during the walk?|not very carefully|He had written down every single word that his uncle said.|He had not heard any of it.|He “had nodded, and thought about his supper”.
I|Why was the storm so dangerous for the travellers?|It wiped out the tracks and hurt Uncle Hassan's eyes.|It frightened the camels away.|It melted the salt.|“Every track had gone”, and their guide could not see.
W|The ripples were “like writing”. What does this mean?|He could get information from them.|Somebody had left him a message with a stick.|They were neat.|He could “read” which way was north, as his uncle had taught him.
I|What is Tariq going to do at the end?|lead the way|wait for help|unload the salt|He knows which way to go, and he takes the first camel's rope.
O|Uncle Hassan taught Tariq about ripples > The storm came > Uncle Hassan could not see > Tariq took the rope

Why Is the Sky Blue?|🌤️
It is one of the first questions that children ask, and one that many adults cannot answer.
Start with sunlight. It looks white, but it is really a mixture of colours. You can see them when rain splits the light into a rainbow: red at one end, violet at the other.
Light travels in waves. Red light has long, lazy waves. Blue light has short, busy ones. When sunlight reaches the Earth, it has to pass through the air, which is full of tiny particles of gas. The long red waves mostly go straight through. The short blue waves bump into the particles and are scattered in every direction. So, wherever you look, some blue light is bouncing towards your eyes.
Then why is a sunset red? In the evening the Sun is low, and its light has to travel through much more air to reach you. By the time it arrives, most of the blue has been scattered away. The reds and oranges are what is left.
On Mars it is the other way round. The daytime sky is a dusty, butterscotch colour, and the sunsets are blue.
R|What splits sunlight into a rainbow?|rain|wind|the Moon|“Rain splits the light into a rainbow.”
R|How is blue light different from red light?|Its waves are shorter.|It is hotter.|It cannot travel through the air.|“Blue light has short, busy ones.”
W|What does “scattered” mean?|sent in many directions|joined together into one bright beam|painted|The blue waves bump into particles and bounce “in every direction”.
W|Why does the writer call red waves “lazy”?|to help us to imagine long, slow shapes|because red light is bad|because it has stopped|Waves cannot really be lazy. The word helps you to picture them.
R|Why does sunset light lose its blue?|It passes through more air.|The Sun changes colour.|Blue light sleeps at night.|It travels through “much more air”, and the blue is scattered on the way.
R|What is surprising about Mars?|Its sunsets are blue.|It has no Sun at all.|Its sky is just the same as ours in the daytime.|“The sunsets are blue.”
T|Tap the sentence that explains why we see blue wherever we look.|So, wherever you look
`);
texts('c12','Bold readers',5,1,'Look hard at the words a writer chooses. A small word can change everything.',`
The Understudy|🎭
For six weeks, Bea had known every line of the play, and nobody had asked her to say one of them.
She was the understudy. It meant that she sat in the dark at the back of the hall and moved her lips while Clementine Hart was brilliant. Clementine was always brilliant. She could cry whenever she liked, out of either eye.
“You never know,” said Mr Okafor kindly, every single week. “Someone might fall ill.” Bea had stopped looking hopeful about it, because it seemed rude.
On the night of the show, she was handing out programmes when she heard an odd noise from the costume cupboard. She opened the door. Clementine was sitting on a heap of cloaks with her crown in her lap. She was crying out of both eyes.
“I can't do it,” she said. “There are three hundred people. I looked.”
Bea thought about the lines, all six weeks of them, lined up inside her like birds on a wire. She thought about the front row, where her own mother was sitting with a programme that did not have Bea's name on it.
It would have been so easy.
She sat down on the cloaks. “I'll stand in the wings,” said Bea, “on the left, where you can see me. If you get lost, look at my mouth. I know every word.”
Clementine wiped her nose on a cloak. Then she put on the crown.
R|What does an understudy do?|learns a part in case the actor cannot play it|writes the play|sells programmes|Bea knew every line in case someone fell ill.
I|Why had Bea stopped looking hopeful?|It would seem as if she wanted someone to be ill.|She no longer liked the play.|Mr Okafor had told her to stop.|She would only get the part if Clementine were ill, so hoping “seemed rude”.
W|The lines were “like birds on a wire”. What does this suggest?|They were ready to take off at any moment.|They were noisy and hard to understand.|They had been written by hand.|Birds on a wire sit in a row, ready to fly. Bea is ready to speak.
W|“She could cry whenever she liked, out of either eye.” What is the tone?|humorous|frightened|tragic|The writer exaggerates to make us smile at how good Clementine is.
I|“It would have been so easy.” What would have been easy?|to take the part for herself|to find a seat beside her mother in the front row|to go home|Clementine did not want to go on, and Bea knew every word.
I|How is Clementine's crying different this time?|It is real.|It is louder, so that the audience can hear it.|She does it to win a prize.|Before, she cried out of either eye as an act. Now it is “both eyes”, because she is afraid.
S|What do we learn about Bea?|She is generous even when it costs her something.|She is too shy to act.|She is jealous.|She gives up her chance in order to help Clementine.

The Longitude Prize|🧭
In October 1707, four British warships struck the rocks near the Isles of Scilly. Well over a thousand sailors drowned. The weather was bad, but the real cause was simpler and more terrible: they did not know where they were.
Sailors could work out how far north or south they had travelled by looking at the Sun or the stars. Finding how far east or west they were, their longitude, was another matter. In 1714, Parliament offered a prize of £20,000, a vast fortune, to anyone who could solve the problem.
The key was time. The Earth turns once in twenty-four hours, so if you know the time at home and the time where you are, you can work out how far round the world you have gone. But no clock could keep good time at sea. The rolling of the ship, the damp and the changes in heat upset them all.
Many of the great scientists of the day were sure that the answer lay in the stars. John Harrison, a carpenter from the north of England who had taught himself to make clocks, thought otherwise. He spent more than forty years on the problem. His fourth sea clock, known as H4, looked like a large pocket watch. On a voyage to Jamaica that began in 1761, it lost only about five seconds.
Even then, the judges were slow to pay. They demanded more tests, and Harrison was an old man before King George III took his side. “By God, Harrison,” the King is said to have declared, “I will see you righted!”
R|What was the real cause of the disaster in 1707?|The sailors did not know where they were.|The ships were too old.|There was a battle.|“They did not know where they were.”
R|What is longitude?|how far east or west you are|how far north or south you are|how long a voyage has lasted|The text explains it as “how far east or west they were”.
R|Why did ordinary clocks fail at sea?|Movement, damp and heat upset them.|Sailors forgot to wind them up every morning.|They were too heavy.|“The rolling of the ship, the damp and the changes in heat upset them all.”
I|Why might the scientists have doubted Harrison?|He was a carpenter who had taught himself.|He had never been to London or met any of them.|He was too young.|They expected the answer to come from the stars, not from a carpenter with a clock.
W|What does “I will see you righted” mean?|I will make sure that you are treated fairly.|I will teach you to write.|I will turn your ship round.|To put someone right is to correct an injustice.
I|Why does the writer say that H4 “lost only about five seconds”?|to show how accurate it was|to show that it was not good enough to win|to explain how clocks work|Losing so little time on such a long voyage was an amazing result.
T|Tap the sentence that explains why knowing the time tells you where you are.|The Earth turns once

Sea Fever Town|🌊
The town had turned its back on the sea.
You could tell by the houses. The ones on the front had their curtains drawn on that side, and their doors opened inland, towards the bus stop and the hill. Nobody swam. Nobody sold ice cream. When Rowan asked why, the woman in the shop counted out the change twice and said that it looked like rain.
“It's a beach,” Rowan told Dad. “It's a whole beach, and they behave as if it's a rude word.”
Dad was painting a skirting board. “Perhaps they've got used to it.”
But you did not get used to things by never looking at them. Rowan knew about that. There was a box in the new house marked *Mum's desk*, and it had been carried from room to room for a week.
On Friday Rowan went down to the sand. At the far end of the beach stood a stone, taller than a person, with a list of names cut into it. There were twenty-six. The same few surnames came again and again: Pascoe, Pascoe, Pascoe, Hale. Under them was a single date, long ago.
The name over the shop was Pascoe.
Rowan stood there until the tide came in. Then she went home, carried the box to the table by the window, and asked Dad for the scissors.
R|Which way did the front doors open?|inland|towards the sea|onto the beach|“Their doors opened inland.”
W|“The town had turned its back on the sea.” What does this mean?|People ignored it on purpose.|The houses had been moved up the hill.|The sea had dried up.|The writer describes the town as if it were a person who refuses to look.
I|What does the stone tell Rowan?|Many people from the town died on one day.|The Pascoes owned the beach.|There were once twenty-six houses.|There are twenty-six names and “a single date”. It must have been a disaster at sea.
I|Why did the woman in the shop change the subject?|She had lost family and found it painful.|She was worried that Rowan would steal something.|She could not count.|The name over the shop is one of the names on the stone.
I|What do we learn about Rowan's mum?|She is no longer with them.|She is waiting for them in the new house.|She makes desks for a living.|Her box is moved around but nobody opens it, just as nobody looks at the sea.
W|“As if it's a rude word.” What does Rowan mean?|People avoid mentioning it.|People shout about it.|It is hard to spell.|A rude word is one that you are not supposed to say.
I|Why does Rowan ask for the scissors at the end?|to open the box at last|to cut the curtains|to help Dad with the painting|She has decided not to turn away from what hurts, as the town has done.
`);
texts('c13','Test champions',6,1,'Three more challenging texts. Read the question twice, then point to the words that prove your answer.',`
The Glass Harbour|🏺
My grandfather made ships that could never sail.
They stood on every shelf in the workshop: schooners, whalers and tea clippers, each no longer than my hand, and each made entirely of glass. He drew out the rigging in threads so fine that they trembled when a lorry passed. Collectors wrote to him from Tokyo and Toronto. He answered every letter, and he sold nothing.
“They are not finished,” he used to say.
I thought that this was modesty. Then I thought that it was stubbornness. By the time I was eleven, I had decided that it was simply fear, and because I was eleven, I told him so.
He did not get angry. He turned down the flame, and in the sudden quiet I could hear the real sea dragging at the shingle.
“When I was a boy,” he said, “I was on a ship called the *Halcyon*. She was not beautiful. She carried coal. There were fourteen of us, and I was the youngest, and one night I was the only one.”
I looked at the shelves. I had never counted them before.
Thirteen ships. On the bench, clamped in cork, was the beginning of another. The hull was thick and plain, and the glass had been smoked until it was almost black.
“I make a better one for each of them,” said my grandfather. “This last one is for her. But I can't get the funnel right. My hands are not what they were.”
He held out the tongs. They were still warm.
R|What were the model ships made of?|glass|coal|cork and wood from the beach|Each was “made entirely of glass”.
R|Why did he say that he would not sell the ships?|They were not finished.|Nobody had offered him enough money.|He had promised them to a museum.|“They are not finished,” he used to say.
W|What does “modesty” mean?|not boasting about your skill|refusing to obey|being afraid of what might happen|The narrator first thought he was too humble to say that they were good.
I|“One night I was the only one.” What does he mean?|The rest of the crew died.|The others were asleep, and he had to steer the ship.|He was the only boy on board.|There were fourteen of them, and one night only he was left.
I|Why are there thirteen ships on the shelves?|There is one for each man who was lost.|He had to stop because he had run out of glass.|It was the number that collectors had asked for.|Fourteen sailed and one survived, so thirteen were lost.
I|How is the last ship different from the others?|It looks like the plain coal ship he sailed on.|It is the most beautiful.|It is for a collector.|It is thick, plain and almost black. “This last one is for her”, the *Halcyon*.
I|What does holding out the tongs show?|He wants the narrator to help him finish.|He is cross.|He is giving up for good.|His hands are too weak now, so he offers the work to his grandchild.
T|Tap the sentence that shows how delicate the glass threads were.|He drew out the rigging

Should We Bring Back the Mammoth?|🦣
The last woolly mammoths died about four thousand years ago, on a lonely island in the Arctic. By then the pyramids of Giza had already been standing for centuries. Now some scientists want to bring them back, or something very like them.
The plan sounds like science fiction. Mammoth bodies have been found in frozen ground with hair, skin and even blood. From these, researchers have read much of the animal's genetic code. An Asian elephant's code is more than ninety-nine per cent the same. By editing elephant cells to add the genes for thick hair, small ears and a layer of fat, they hope to create an elephant that could live in the cold.
Those in favour say that such animals could help the Arctic. By trampling snow and knocking down trees, herds might keep the frozen ground cold and so slow the release of gases that warm the planet. What we learn could also help to save species that are still alive.
Others are not convinced. A herd large enough to change the Arctic would need thousands of animals and many decades. Elephants are clever and sociable; is it fair to create a creature with no mother of its own kind to teach it? And while money pours into the mammoth, its living cousins are disappearing. All three kinds of elephant are in danger.
There is something thrilling about undoing an extinction. But it may be worth asking a harder question first. If we could not share the world with the mammoth the last time, what has changed?
R|Where did the last mammoths live?|on an Arctic island|near the pyramids|in the forests of Asia, among the elephants|They died “on a lonely island in the Arctic”.
I|Why does the writer mention the pyramids?|to show that mammoths lived more recently than we might think|to show that the Egyptians kept them|to compare their size|The pyramids were already old when the last mammoths died.
R|How would the new animals differ from ordinary elephants?|They would have thick hair, small ears and more fat.|They would be much cleverer.|They would lay eggs.|Scientists would add “the genes for thick hair, small ears and a layer of fat”.
W|What does “sociable” mean?|liking to live with others|easy to train|able to remember things for a very long time|The writer worries that the animal would have no family of its own kind.
R|Which of these is an argument *against* the plan?|Living elephants need the money more.|Herds might cool the ground.|Mammoth bodies have been found in the ice with skin and hair.|“While money pours into the mammoth, its living cousins are disappearing.”
I|What does the writer's final question suggest?|People may not have learned to look after wild animals.|The mammoth would be bigger this time, and much more dangerous.|Mammoths were happy to die out.|The writer doubts that we would treat them any better now.
I|How does the writer treat the two sides?|gives both, but ends with doubts|supports the scientists|makes fun of everyone|Both arguments are explained, but the last paragraph raises “a harder question”.
T|Tap the sentence that explains how the animals might help to slow global warming.|By trampling snow

Night Train|🚂
The town lets go. The platform slides away
With all its lamps, like beads pulled off a string.
My own face rides beside me on the glass
And looks at me, and does not say a thing.
We rattle past the backs of people's lives:
A kitchen, yellow, someone at a sink,
A bicycle against a wall, a dog,
All there and gone before I've time to blink.
What do they hear? A rumble, then the rain.
They will not wonder who it was that passed.
I hold each lighted window like a coin
And spend it slowly, knowing it's the last.
For then the dark comes down, and there is only
The wheels' old song, *not far, not far, not far*,
And one farm on a hill, its single lamp
So small and sure I took it for a star.
And someone there, perhaps, puts down a book
And sees a bright thread stitched across the night,
And thinks of all the strangers sitting in it,
And lifts a hand, and then turns out the light.
R|What does the speaker see on the glass?|their own reflection|a stranger|a string of beads|“My own face rides beside me on the glass.”
W|“Like beads pulled off a string” describes...|the platform lamps slipping past|the rain on the window|the other passengers|One by one the lamps slide out of sight as the train leaves.
W|What are “the backs of people's lives”?|ordinary moments seen from behind the houses|things people have forgotten|people's coats|From a train you see back windows and gardens, not front doors.
I|Why does the speaker hold each window “like a coin”?|Each glimpse feels precious.|The windows are small, round and made of metal.|The tickets cost a lot.|You take care of a coin and spend it slowly, because you do not have many.
W|What is the “bright thread stitched across the night”?|the train|a line of stars above the farm|a road with lamps along it|It is how the lighted train looks to somebody far away on the hill.
I|How does the last verse change the poem?|It imagines how the train looks to someone else.|It explains where the train goes.|It tells us that the journey has ended.|Until then we look out from the train. Now somebody looks back at it.
W|How does the rhythm of “not far, not far, not far” help the poem?|It copies the sound of the wheels.|It tells us that the speaker is lost and very tired.|It shows that the train has stopped.|The repeated beat sounds like a train running over the rails.
`);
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
