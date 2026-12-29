/* ================= words ================= */
const L=s=>s.trim().split('\n').map(x=>x.trim().split('|'));
/* word|meaning|sentence with the [word] in it */
function vocab(id,n,y,les,raw){const W=L(raw).map(([w,m,s])=>({w,m,s,f:s.match(/\[(.+?)\]/)[1]})),items=[];
 W.forEach((x,i)=>{const oth=()=>mix(W.filter(z=>z!==x));
  items.push(it(x.w,'mean','m',()=>MC(`What does “${x.w}” mean?`,x.m,oth().map(z=>z.m),{sent:x.s.replace(/\[|\]/g,'*'),n:4,long:1,why:`*${cap(x.w)}* means ${x.m}.`})));
  items.push(it(x.w,'which','w',()=>MC('Which word means this?',x.w,oth().map(z=>z.w),{quote:cap(x.m)+'.',why:`*${cap(x.w)}* means ${x.m}.`})));
  items.push(it(x.w,'fill','f',()=>MC('Which word fits the gap?',x.f,oth().map(z=>z.f),{gap:x.s.replace(/\[.+?\]/,'___'),n:4,quote2:`Clue: it means ${x.m}.`,why:`*${cap(x.w)}* means ${x.m}.`})))});
 for(let i=0;i+4<=W.length;i+=4)items.push(it('m'+i,'match','x',()=>MATCH('Match each word to its meaning.',W.slice(i,i+4).map(x=>[x.w,x.m]),{why:W.slice(i,i+4).map(x=>`*${cap(x.w)}* means ${x.m}.`).join(' ')})));
 level(id,n,y,les,items);tag(id)}
/* s|word|closest in meaning|wrong|wrong|wrong     o|word|opposite|wrong|wrong|wrong (put the tempting one in) */
function pairs(id,n,y,les,raw){const items=L(raw).map(([k,w,a,...x])=>it(k+w,k==='s'?'same':'opp',k,()=>MC(k==='s'?`Which word means nearly the same as “${w}”?`:`Which word means the opposite of “${w}”?`,a,x,{word:w,sm:1,why:k==='s'?`*${cap(w)}* and *${a}* mean nearly the same.`:`*${cap(w)}* and *${a}* are opposites.`})));level(id,n,y,les,items);tag(id)}
/* odd one out: odd|a|b|c|what the others are */
function oddOne(id,n,y,les,raw){const items=L(raw).map(([o,a,b,c,w])=>it(o+a,'odd',o,()=>MC('Which word is the odd one out?',o,[a,b,c],{why:`*${cap(a)}*, *${b}* and *${c}* are all ${w}. *${cap(o)}* is not.`})));level(id,n,y,les,items);tag(id)}
/* best word for the gap: sentence with ___|right|wrong|wrong|wrong|why */
function gaps(id,n,y,les,raw){const items=L(raw).map(([s,a,b,c,d,w],i)=>it('g'+i,'gap','g'+i%4,()=>MC('Which word fits best?',a,[b,c,d],{gap:s,why:w})));level(id,n,y,les,items);tag(id)}

vocab('s2w1','Word treasure',2,{t:'Good readers collect words. Look at the sentence around a new word: it often gives you a clue.',ex:[['The *timid* mouse hid.','it hid, so it must be shy'],['a *damp* towel','a little bit wet']]},`
timid|shy and easily scared|The [timid] mouse hid behind the clock.
damp|a little bit wet|My coat is still [damp] from the rain.
sturdy|strong and hard to break|We need a [sturdy] box for the books.
grumble|to complain in a cross way|Please do not [grumble] about bedtime.
swift|very fast|The [swift] rabbit got away from the fox.
creak|to make a long squeaky sound|The old stairs [creak] when you step on them.
steep|going up or down sharply|The hill was so [steep] that we had to rest.
hollow|empty inside|An owl lives in the [hollow] tree.
nibble|to eat with tiny bites|Mice love to [nibble] cheese.
startled|suddenly surprised|The loud bang [startled] the baby.
cosy|warm and comfortable|The kitten slept in its [cosy] basket.
dazzling|so bright it is hard to look at|The sun on the snow was [dazzling].
drowsy|sleepy|The warm fire made Grandpa [drowsy].
stroll|to walk slowly for fun|On Sundays we [stroll] by the river.
generous|happy to give and share|It was [generous] of Lily to share her sweets.
mend|to fix something broken|Dad can [mend] the hole in my sock.
peculiar|strange or odd|There was a [peculiar] smell in the cellar.
feast|a very big, special meal|The king held a [feast] with ten kinds of pie.`);
pairs('s2w2','Word twins',2,{t:'Word twins mean nearly the same thing. Try swapping one for the other in a sentence.',ex:[['big and large','a *big* dog, a *large* dog'],['shut and close','*shut* the door, *close* the door']]},`
s|begin|start|stop|run|wait
s|quick|fast|slow|loud|thick
s|shout|yell|whisper|sing|listen
s|unhappy|sad|glad|angry|sleepy
s|tiny|small|huge|round|heavy
s|jump|leap|crawl|fall|sit
s|present|gift|party|card|box
s|correct|right|wrong|easy|long
s|clever|smart|silly|kind|tall
s|frightened|scared|brave|tired|hungry
s|finish|end|begin|try|open
s|rich|wealthy|poor|greedy|happy
s|noisy|loud|quiet|busy|messy
s|angry|cross|calm|sorry|bored
s|pull|tug|push|hold|drop
s|look|peek|hide|point|hear
s|chilly|cold|hot|windy|wet
s|speak|talk|hear|think|write
s|laugh|giggle|cry|sneeze|frown
s|throw|toss|catch|kick|carry`);
vocab('s2w3','More word treasure',2,{t:'Here are more words to collect. When you learn one, try to use it before bedtime.',ex:[['*soar* like an eagle','fly high'],['a *vast* desert','very, very big']]},`
soar|to fly high in the air|Eagles [soar] above the mountains.
vast|very, very big|The ship sailed across the [vast] ocean.
crumble|to break into tiny pieces|Dry cake will [crumble] in your hand.
gleam|to shine softly|She rubbed the lamp to make it [gleam].
stubborn|not willing to change your mind|The [stubborn] donkey would not move.
shelter|a place that keeps you safe or dry|We ran to the [shelter] when the storm came.
precious|worth a lot, or loved a lot|Grandma keeps her [precious] ring in a box.
scatter|to throw or spread all around|We [scatter] seeds for the birds.
scarce|hard to find because there is little of it|Water is [scarce] in the desert.
wander|to walk about with no plan|The goats [wander] all over the hill.
ripe|ready to be picked and eaten|The [ripe] plums fell off the tree.
plead|to ask for something as if you really need it|The children [plead] for one more story.
flutter|to move with quick, light flaps|Butterflies [flutter] around the garden.
spotless|perfectly clean|After an hour of mopping, the floor was [spotless].
bold|not afraid to do things|The [bold] robin hopped onto my hand.
murmur|to speak in a low, soft voice|I heard them [murmur] in the next room.
tangled|twisted up in knots|The kite string was all [tangled].
exhausted|very, very tired|After the race, the runners were [exhausted].`);
pairs('s2w4','Opposites attract',2,{t:'An opposite turns the meaning right round. Watch out: one of the wrong words may mean the same thing!',ex:[['full ↔ empty','a full cup, an empty cup'],['early ↔ late','not *early* and *soon*']]},`
o|empty|full|hollow|open|small
o|early|late|soon|quick|first
o|wide|narrow|broad|long|deep
o|rough|smooth|bumpy|hard|dirty
o|ancient|new|old|tall|broken
o|arrive|leave|come|wait|travel
o|remember|forget|think|know|learn
o|lose|find|miss|drop|look
o|deep|shallow|low|wide|wet
o|polite|rude|kind|quiet|shy
o|strong|weak|heavy|brave|big
o|above|below|over|beside|far
o|always|never|often|now|again
o|tight|loose|thin|firm|short
o|bold|shy|brave|loud|bright
o|cheap|expensive|small|poor|free
o|sharp|blunt|pointed|flat|shiny
o|build|destroy|make|paint|lift
o|asleep|awake|tired|dreaming|quiet
o|save|waste|keep|help|count`);
oddOne('s2w5','Odd word out',2,{t:'Three words belong together. Say what they have in common, and the odd one will stand out.',ex:[['rose, daisy, *carrot*, tulip','three are flowers']]},`
carrot|rose|daisy|tulip|flowers
hammer|lion|tiger|leopard|big cats
river|lorry|van|bus|things that drive on roads
whisper|run|skip|gallop|ways to move
spoon|cup|mug|glass|things you drink from
glad|cross|angry|furious|words for feeling angry
pencil|violin|drum|flute|musical instruments
thunder|puddle|lake|pond|water you can find on the ground
sock|cap|helmet|crown|things for your head
butterfly|robin|owl|duck|birds
cake|kitchen|bedroom|bathroom|rooms in a house
tiny|huge|enormous|gigantic|words for very big
Friday|March|June|October|months
nurse|castle|cottage|palace|buildings to live in
shout|see|spot|notice|words for using your eyes
sand|oak|pine|willow|trees
bread|milk|juice|water|drinks
calf|cow|sheep|pig|grown-up animals
winter|sunny|rainy|foggy|kinds of weather
slowly|jump|climb|swim|things you do
elbow|coat|scarf|glove|clothes
cold|boiling|hot|warm|words for heat`);
gaps('s2w6','Fill the gap',2,{t:'Read the whole sentence before you choose. Every word in it is a clue.',ex:[['It was dark, *so* we lit a lamp.','the dark is the reason']]},`
It was raining, ___ we stayed indoors.|so|but|or|if|The rain is the reason, so we need *so*.
I wanted to play, ___ my friend was ill.|but|so|because|if|*But* shows the second part goes against the first.
Take an umbrella ___ it looks cloudy.|because|but|or|so|The clouds are the reason, so we need *because*.
Would you like peas ___ beans?|or|but|so|because|You are choosing one, so we need *or*.
The path was icy, so we walked very ___.|carefully|loudly|happily|quickly|You could slip on ice, so you walk with care.
The puppy was so hungry that it ___ its dinner.|gobbled|nibbled|ignored|carried|*Gobbled* means ate fast, as a very hungry puppy would.
“I won!” she shouted ___.|proudly|sadly|quietly|sleepily|Winning feels good, and she shouted, so *proudly* fits.
The bag was so ___ that nobody could lift it.|heavy|light|empty|pretty|Nobody could lift it, so it was heavy.
He tiptoed past the door so that he would not ___ the baby.|wake|feed|see|hear|You tiptoe to stay quiet, so the baby stays asleep.
The old bridge looked ___, so we did not cross it.|unsafe|unkind|unfair|untidy|*Unsafe* means not safe.
We could not see the hills because the fog was too ___.|thick|thin|warm|quiet|Thick fog is hard to see through.
The sunflower was ___ than my little brother.|taller|tall|tallest|tallness|Two things are compared, so add *er*.
Of all the runners, Kofi was the ___.|fastest|faster|fast|quickly|More than two are compared, so add *est*.
The kind doctor was gentle and ___.|careful|careless|carefully|cares|*Careful* means full of care, which goes with gentle.
The lamp was broken, so the room stayed ___.|dark|bright|clean|small|With no lamp there is no light.
Yesterday we ___ a sandcastle on the beach.|built|build|building|builds|*Yesterday* tells you it already happened.
“Hurry up, or we will ___ the train!”|miss|catch|ride|find|If you are slow, the train goes without you.
Tom had never seen snow before, so he was ___.|amazed|bored|early|hungry|Something new and special makes you amazed.
The knight was ___ and did not run from the dragon.|fearless|fearful|careless|helpless|*Fearless* means without fear.
Before you cross the road, ___ both ways.|look|looked|looking|looks|It is a command, so we say *look*.`);
oddOne('s2w7','Odd word out: harder',2,{t:'Some words seem to belong but do not. Think about exactly what each word means.',ex:[['sprint, dash, *stroll*, race','three are fast']]},`
stroll|sprint|dash|race|fast ways to go
grin|sob|weep|cry|to do with tears
peel|slice|chop|snip|ways to cut into pieces
hotel|nest|burrow|den|homes that animals make
minute|clock|watch|timer|things that show time
captain|ship|canoe|ferry|boats
cloud|breeze|gale|gust|kinds of wind
feather|wool|fur|hair|things that grow on mammals
gentle|cruel|mean|unkind|words for not being kind
paw|horn|antler|tusk|hard, pointed parts of animals
question|yell|scream|bellow|very loud sounds people make
soil|emerald|ruby|diamond|precious stones
author|poem|story|diary|things you can write
drizzle|flood|downpour|storm|very heavy or wild weather
frozen|soaked|damp|drenched|words for wet
aunt|brother|uncle|grandad|men and boys in a family
seldom|often|usually|always|words for a lot of the time
chapter|novel|atlas|dictionary|kinds of book
melt|freeze|harden|set|ways to turn solid
orchard|forest|wood|jungle|places where trees grow wild`);

/* ---- Year 3 ---- */
vocab('s3w1','Word treasure',3,{t:'A new word in a story is a puzzle. Read the words around it, make a guess, then check.',ex:[['a *reluctant* swimmer','not keen to jump in']]},`
reluctant|not keen to do something|He was [reluctant] to jump into the cold pool.
glimpse|a very quick look|We caught a [glimpse] of a deer before it ran.
barren|with nothing growing|Nothing lived on the [barren] island.
cautious|careful to avoid danger|Be [cautious] when you cross the ice.
abandon|to leave behind for good|They had to [abandon] the sinking boat.
eager|keen and excited|The [eager] pupils put up their hands.
conceal|to hide|She tried to [conceal] the present behind her back.
fierce|wild and frightening|The [fierce] guard dog growled.
predict|to say what will happen next|Can you [predict] how the story ends?
ordinary|normal, not special|It looked like an [ordinary] box, but it was magic.
accuse|to say someone did something wrong|Do not [accuse] me of eating the cake!
ravenous|very, very hungry|After the long walk we were [ravenous].
plunge|to dive or drop suddenly|Watch the penguins [plunge] into the sea.
murky|dark and hard to see through|We could not see fish in the [murky] water.
persuade|to get someone to agree|I will [persuade] Mum to let us stay.
isolated|far away from others|The [isolated] farm had no neighbours for miles.`);
pairs('s3w2','Twins and opposites',3,{t:'Read the question carefully. Does it want a word that is the same, or the opposite?',ex:[['brave: same','courageous'],['brave: opposite','cowardly']]},`
s|brave|courageous|cowardly|strong|famous
s|silent|quiet|noisy|secret|empty
s|error|mistake|answer|terror|lesson
s|assist|help|hinder|sit|visit
s|odd|strange|even|usual|single
s|observe|watch|obey|ignore|serve
s|reply|answer|ask|repeat|letter
s|vacant|empty|busy|holiday|silent
s|sly|cunning|honest|shy|slow
s|combine|join|split|collect|comb
s|purchase|buy|sell|chase|steal
o|include|exclude|contain|conclude|involve
o|accept|refuse|agree|receive|expect
o|victory|defeat|win|battle|medal
o|expand|shrink|grow|explain|stretch
o|guilty|innocent|sorry|naughty|gentle
o|increase|decrease|add|crease|improve
o|vanish|appear|disappear|varnish|hide
o|temporary|permanent|short|modern|ordinary
o|shallow|deep|low|hollow|narrow
o|flexible|stiff|bendy|thin|breakable
o|failure|success|mistake|effort|problem`);
gaps('s3w3','The best word',3,{t:'Several words may seem to fit. Pick the one that matches every clue in the sentence.',ex:[['She *crept* past the sleeping giant.','slow and silent']]},`
She ___ past the sleeping giant without a sound.|crept|stamped|marched|charged|*Crept* means moved slowly and silently.
___ it was late, nobody wanted to go home.|Although|Because|Unless|So|*Although* shows that the second part is a surprise.
You will not finish on time ___ you start now.|unless|because|although|so|*Unless* means “if you do not”.
The thief was caught ___ he was climbing out of the window.|while|until|unless|so|Both things happened at the same time.
The hikers were lost, so they ___ the map again.|studied|glanced|folded|painted|Lost people look closely, and *studied* means looked closely.
The soup was ___, so we waited for it to cool.|scalding|lukewarm|chilled|tasty|*Scalding* means hot enough to burn.
The judge gave a ___ decision that pleased both sides.|fair|unfair|fairly|fairness|It describes the decision and pleased both sides.
The crowd ___ when the magician vanished.|gasped|yawned|dozed|argued|People gasp when they are amazed.
Dinosaurs have been ___ for millions of years.|extinct|asleep|exact|exiting|*Extinct* means that no more are alive.
The desert is so ___ that few plants survive.|dry|damp|fertile|crowded|Plants need water, and deserts have little.
He apologised because he ___ his behaviour.|regretted|enjoyed|repeated|admired|You say sorry when you *regret* something.
The two brothers are ___: nobody can tell them apart.|identical|different|identity|similarity|*Identical* means exactly the same.
There were ___ biscuits left, so we shared the last two.|few|many|much|less|Only two were left, so there were *few*.
The rope was ___, and it soon snapped.|frayed|sturdy|knotted|coiled|A *frayed* rope has worn threads, so it breaks.
Mia ___ her brother that the spider was harmless.|reassured|warned|threatened|asked|*Reassured* means made someone feel less worried.
The scientist wrote down each ___ in a notebook.|observation|observe|observed|observing|After *each* we need a noun, a naming word.
The road was closed, so the bus took a different ___.|route|root|rout|roof|A *route* is the way you go. A *root* belongs to a plant.
The ___ of the mountain was hidden in cloud.|peak|peek|pick|pique|A *peak* is the top. To *peek* is to look quickly.`);
oddOne('s3w4','Odd word out',3,{t:'Check what kind of word each one is, as well as what it means.',ex:[['gallop, trot, *saddle*, canter','three are ways a horse moves']]},`
saddle|gallop|trot|canter|ways a horse moves
whale|shark|trout|salmon|fish
applause|thunderstorm|blizzard|hurricane|kinds of wild weather
sculptor|statue|painting|sketch|works of art
kettle|stool|bench|sofa|things to sit on
cheerful|gloomy|miserable|sorrowful|words for sad
beneath|swiftly|gently|bravely|words that tell you how
kilogram|metre|mile|centimetre|units of length
spider|ant|beetle|wasp|insects
village|knight|squire|archer|people from the time of castles
glide|flour|sugar|butter|things you bake with
demand|murmur|whisper|mumble|quiet ways to speak
valley|summit|peak|ridge|high parts of a mountain
Italy|London|Paris|Rome|capital cities
pebble|copper|iron|silver|metals
triangle|cube|sphere|cone|solid shapes
eagle|penguin|ostrich|emu|birds that cannot fly
prologue|lawyer|dentist|chef|jobs`);

/* ---- Year 4 ---- */
vocab('s4w1','Word treasure',4,{t:'Look inside a new word. Parts like *un*, *mis*, *re* and *less* can tell you what it means.',ex:[['*un*certain','not certain'],['merci*less*','without mercy']]},`
abundant|more than enough|Berries were [abundant] that autumn.
solitary|alone, or living alone|The leopard is a [solitary] animal.
diminish|to get smaller or weaker|The noise began to [diminish] as the crowd left.
hostile|unfriendly and ready to fight|The strangers met a [hostile] crowd.
meagre|too small an amount|The prisoner was given a [meagre] meal of bread.
tranquil|calm and peaceful|We sat beside the [tranquil] lake.
hazardous|dangerous|Ice made the road [hazardous].
elated|extremely happy|She was [elated] when she won first prize.
scorn|a feeling that something is not worth respect|He looked at my muddy shoes with [scorn].
feeble|very weak|The lamp gave a [feeble] glow.
linger|to stay longer than you need to|They like to [linger] at the table after dinner.
prosper|to do well and grow rich|Shops [prosper] when the town is busy.
obstinate|refusing to change your mind|The [obstinate] child would not put on a coat.
baffled|completely puzzled|The detective was [baffled] by the missing clue.
flourish|to grow well|Roses [flourish] in this sunny garden.
wary|careful because there may be danger|Birds are [wary] of cats.`);
pairs('s4w2','Twins and opposites',4,{t:'Watch for the trap: often one wrong answer is the opposite, and another only looks or sounds similar.',ex:[['rapid: same','swift'],['rapid: opposite','slow']]},`
s|rapid|swift|slow|rabid|steady
s|weary|tired|wary|lively|worn
s|commence|begin|finish|comment|command
s|humorous|funny|serious|human|humble
s|gigantic|colossal|minute|generous|ancient
s|essential|necessary|optional|special|expensive
s|reveal|show|hide|revel|repeat
s|fortunate|lucky|unlucky|wealthy|famous
s|genuine|real|fake|genius|gentle
s|drowsy|sleepy|alert|dreary|drenched
s|mischief|naughtiness|goodness|mistake|chief
o|ascend|descend|climb|attend|depend
o|maximum|minimum|most|average|medium
o|ally|enemy|friend|alley|soldier
o|transparent|opaque|clear|glassy|parental
o|scarce|plentiful|rare|scary|empty
o|humble|proud|modest|humid|poor
o|artificial|natural|false|artistic|official
o|compulsory|optional|required|competitive|complete
o|encourage|discourage|support|courageous|enrage
o|rural|urban|country|royal|remote
o|praise|criticise|applaud|raise|prize`);
gaps('s4w3','The best word',4,{t:'Read to the end, choose, then read it again with your word in place. Does it sound right and make sense?',ex:[['The witness was *truthful*.','a describing word is needed']]},`
The explorers were ___ by the heat, but they carried on.|exhausted|refreshed|delighted|exhaled|*But they carried on* tells you it was hard for them.
The team played well; ___, they lost the match.|however|therefore|because|similarly|*However* links two ideas that pull against each other.
The bridge had collapsed. ___, the travellers had to turn back.|Consequently|However|Meanwhile|Otherwise|*Consequently* means “as a result”.
The queen's speech was so ___ that many people fell asleep.|tedious|thrilling|brief|witty|*Tedious* means long and boring.
The new rule will ___ everyone in the school.|affect|effect|afford|infect|*Affect* is the verb: to change something.
“I ___ have won if I had trained harder,” said Leo.|might|will|can|shall|It did not happen, so we need *might have*.
The old man was so ___ that he never spent a penny he did not have to.|miserly|generous|careless|wealthy|A miser hates to spend money.
Only a ___ amount of rain fell, so the river stayed low.|scant|torrential|sufficient|heavy|*Scant* means hardly any.
We need your parents' ___ before you can go on the trip.|permission|permit|permissive|permitted|After *your parents'* we need a noun.
The sailors could see the ___ glow of a lighthouse far away.|faint|feint|fierce|faded|*Faint* means weak. A *feint* is a trick move.
She ___ the plan because it was far too risky.|rejected|approved|reflected|adored|Too much risk is a reason to say no.
The ___ of the story is that honesty pays.|moral|morale|mortal|model|A *moral* is a lesson. *Morale* is how cheerful a group feels.
Neither the cat nor the dog ___ been fed.|has|have|are|were|With *neither ... nor* and one animal each, use *has*.
His ___ answer left us none the wiser.|vague|precise|detailed|clear|*None the wiser* means we still did not know.
The fox was ___ enough to open the gate by itself.|cunning|clumsy|timid|curiously|Opening a gate takes clever tricks.
The museum has a ___ collection of over a million insects.|vast|sparse|vest|meagre|Over a million is a huge number.
The twins ___ over who should sit by the window.|quarrelled|agreed|whispered|chuckled|Two people both wanting one seat will argue.
The desert plant stores water so that it can ___ long droughts.|survive|revive|avoid|cause|*Survive* means stay alive.`);

/* ---- Year 5 ---- */
vocab('s5w1','Word treasure',5,{t:'These words turn up in older books and in tests. Learn each one with a sentence of your own.',ex:[['*benevolent*','bene means good, as in *benefit*']]},`
benevolent|kind and wanting to help|The [benevolent] owner gave every worker a gift.
arduous|very hard and tiring|It was an [arduous] climb to the summit.
candid|honest and direct|Thank you for your [candid] reply.
futile|with no chance of working|It was [futile] to argue with the storm.
meticulous|very careful about small details|She kept [meticulous] notes on every bird.
ominous|making you feel something bad will happen|An [ominous] silence fell over the forest.
placid|calm and not easily upset|The [placid] horse let the children pat it.
resilient|able to recover from hard times|The [resilient] town was rebuilt within a year.
eloquent|able to speak clearly and well|Her [eloquent] speech changed our minds.
frugal|careful not to waste money or food|The [frugal] cook used every scrap.
lament|to feel or show great sadness|The people [lament] the loss of their king.
obsolete|no longer used, because there is something newer|Typewriters are almost [obsolete] now.
perilous|full of danger|They made a [perilous] crossing in a tiny boat.
sceptical|not sure that something is true|I was [sceptical] about his tale of a sea monster.
tentative|unsure and careful|The fawn took a few [tentative] steps.
unanimous|agreed by everyone|The vote was [unanimous]: all thirty said yes.`);
pairs('s5w2','Twins and opposites',5,{t:'Decide on your own answer before you look at the choices. Then the tempting ones will not fool you.',ex:[['abrupt: same','sudden'],['abrupt: opposite','gradual']]},`
s|abrupt|sudden|gradual|erupt|smooth
s|concise|brief|wordy|precise|sincere
s|adversary|opponent|partner|adverb|anniversary
s|desolate|deserted|crowded|dissolved|delicate
s|inquisitive|curious|uninterested|requested|clever
s|jubilant|overjoyed|miserable|jumbled|ancient
s|mundane|ordinary|exciting|muddy|Monday
s|notorious|infamous|unknown|noticeable|glorious
s|prohibit|forbid|allow|provide|exhibit
s|tenacious|determined|hesitant|tense|spacious
s|reckless|rash|cautious|helpless|restless
o|optimistic|pessimistic|hopeful|optical|realistic
o|conceal|reveal|hide|congeal|cancel
o|trivial|important|small|travelling|tricky
o|vertical|horizontal|upright|vertebrate|diagonal
o|voluntary|compulsory|willing|voluminous|unpaid
o|lenient|strict|gentle|lengthy|leaning
o|extravagant|thrifty|wasteful|extra|elegant
o|coarse|fine|rough|course|harsh
o|deteriorate|improve|worsen|determine|decorate
o|novice|expert|beginner|novel|notice
o|hinder|assist|obstruct|hint|follow`);
gaps('s5w3','The best word',5,{t:'Small words such as *despite* and *whereas* steer a whole sentence. Notice which way they turn it.',ex:[['*Despite* the rain, we played.','the rain did not stop us']]},`
___ the freezing wind, the crowd stayed until the end.|Despite|Because of|During|Without|The wind did not stop them, so we need *despite*.
Leopards live alone, ___ lions live in groups.|whereas|because|therefore|until|*Whereas* compares two things that are different.
Had I known you were coming, I ___ a cake.|would have baked|will bake|had baked|bake|It is an *if* that did not happen, so use *would have*.
The witness gave a ___ account that left out nothing.|thorough|through|sketchy|though|*Thorough* means complete and careful.
The politician tried to ___ the question by changing the subject.|evade|invade|answer|erode|*Evade* means avoid.
The ___ of the medicine surprised the doctors.|effect|affect|effective|infect|After *the* we need the noun *effect*.
The path ___ through the hills like a dropped ribbon.|wound|marched|crashed|sprinted|A dropped ribbon curls about. *Wound* means twisted and turned.
“There is no point,” she said in a ___ voice.|resigned|jubilant|furious|resident|*Resigned* means accepting something bad because you cannot change it.
The number of visitors ___ from ninety to nine.|dwindled|soared|doubled|dawdled|*Dwindled* means became fewer and fewer.
It was a ___ victory: they won by a single point.|narrow|resounding|broad|shallow|Winning by one point is only just winning.
The committee ___ decided to plant more trees.|has|have been|were being|having|One committee, so *has decided*.
Her handwriting was so poor that the note was ___.|illegible|legible|eligible|illegal|*Illegible* means impossible to read.
The dog, ___ owner was in the shop, waited by the door.|whose|who's|which|that|The owner belongs to the dog, so use *whose*.
His excuse was ___, so nobody believed it.|implausible|plausible|impressive|convincing|*Implausible* means hard to believe.
The invention made the task easier and ___ saved hours of work.|thereby|however|nevertheless|whereas|*Thereby* means “in that way”.
Rather than ___ her sister, Zara praised her.|criticise|criticism|critic|critical|After *rather than* we need a verb.
The ancient scroll was so ___ that it was kept behind glass.|fragile|agile|robust|futile|It is protected, because it could break easily.
A few people objected, but the ___ agreed.|majority|minority|maturity|quantity|Only a few were against, so most people agreed.`);
