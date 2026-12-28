/* ================= Sentence Express ================= */
const lines=s=>s.trim().split('\n').map(x=>x.trim());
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
