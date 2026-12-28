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
