/* ================= Story Cave ================= */
/* Reading level: texts, each "Title|picture" then the passage, then questions.
   R find it, I work it out, W word meaning, P what next, S sum up: ask|right|wrong|wrong|proof from the text
   T tap the sentence that proves it: ask|start of the sentence     O order: a > b > c */
const TX={};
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
function texts(id,n,y,per,les,raw){const T=raw.trim().split(/\n\s*\n/).map((b,bi)=>{const L=b.split('\n'),[title,pic]=L[0].split('|'),ps=[],qs=[];L.slice(1).forEach(l=>/^[RIWPST O]\|/.test(l)?qs.push(l):ps.push(l));
  const sents=ps.map(p=>p.replace(/([.!?]+[”"*]?)\s+(?=[“*A-Z])/g,'$1\u0001').split('\u0001'));const tid=id+'t'+bi;TX[tid]={title,pic,ps:sents};return{tid,qs}});
 const items=[];T.forEach(({tid,qs})=>qs.forEach((q,qi)=>{const[k,...f]=q.split('|');
  items.push(Object.assign(it(tid+'-'+qi,{R:'find',I:'infer',W:'word',P:'predict',S:'sum',T:'proof',O:'inorder'}[k],k,()=>{
   if(k==='T'){const all=TX[tid].ps.flat(),i=all.findIndex(s=>s.startsWith(f[1]));return{t:'proof',ask:f[0],tx:tid,a:i,why:`The proof is: “${all[i]}”`}}
   if(k==='O'){const l=f[0].split(' > ');return LADDER('What happened first? Put them in order, starting at the top.',l,{tx:tid,top:1,why:`First: “${l[0]}”. Last: “${l[l.length-1]}”.`})}
   return MC(f[0],f[1],f.slice(2,-1),{tx:tid,long:1,n:4,why:f[f.length-1]})}),{tx:tid,ord:qi}))}));
 const l={t:les,ex:[]};level(id,n,y,l,items);BY[id].per=per;BY[id].tids=T.map(t=>t.tid)}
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

