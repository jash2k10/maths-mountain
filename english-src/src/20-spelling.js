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
