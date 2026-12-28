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
