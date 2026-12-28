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
