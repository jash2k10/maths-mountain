/* ================= reading ================= (the line format is explained at the top of english-src/src/60-stories.js) */
const LOOK='Read it all the way through first. Then go back and find the words that prove your answer. Tap the speaker to hear it.';
function read(id,n,y,raw,les){texts(id,n,y,1,les||LOOK,raw.replace(/"([^"\n]*)"/g,'“$1”'));tag(id,6)}
read('s2r1','Stories with secrets',2,`
The Wrong Coat|🧥
It was home time. Omar took his blue coat from the peg and ran out to meet Gran.
On the way home, his hands felt cold. He put them in his pockets. In one pocket there was a red whistle. In the other there was half a biscuit.
Omar stopped. "I don't have a whistle," he said. "And I would never leave half a biscuit!"
Gran looked at the name inside the coat. It said Theo.
They turned around. Theo was standing by the school gate in a coat that was much too small. When he saw them, he began to laugh.
R|Where was Omar's coat meant to be?|on a peg|on a chair|at Gran's house|Omar “took his blue coat from the peg”.
R|What did Omar find in the pockets?|a whistle and half a biscuit|a whistle and some sweets|a pair of gloves|There was “a red whistle” in one pocket and “half a biscuit” in the other.
I|How did Omar first know something was wrong?|The things in the pockets were not his.|The coat was the wrong colour.|Gran told him off.|He said, “I don't have a whistle.”
I|Whose coat was Theo wearing?|Omar's coat|Gran's coat|his own coat|The two coats got mixed up, so Theo had Omar's.
I|What do we learn about Omar's size?|Omar is smaller than Theo.|Omar is bigger than Theo.|They are the same size.|Omar's coat was “much too small” for Theo.
O|Omar took a coat > He felt in the pockets > Gran read the name > They went back to school

Mr Pocket's Shop|🔧
Mr Pocket mends things. His shop is so full that you have to walk sideways.
One wet morning, a girl called Lily came in with a clock. "It has lost its tick," she said.
Mr Pocket held it to his ear. He shook it. He took off the back with a tiny screwdriver. Out fell a ladybird! It walked across the table and flew to the window.
"There," said Mr Pocket. "She was asleep on the wheel."
Lily held the clock to her ear and grinned. Tick, tock, tick, tock.
"How much is it?" she asked.
"Nothing," said Mr Pocket. "I only opened a door for a friend."
R|What was wrong with the clock?|It did not tick.|It was too loud.|It had no hands.|Lily said, “It has lost its tick.”
I|Why do you walk sideways in the shop?|There is not much room.|The floor is wet.|It is a game.|The shop is very full, so the gaps are thin.
R|What was inside the clock?|a ladybird|a key|a tiny screwdriver|“Out fell a ladybird!”
I|How do we know the clock was mended?|It went tick, tock.|Lily paid for it.|The hands fell off.|Lily held it to her ear and heard it tick.
I|Who is the “friend” Mr Pocket means?|the ladybird|Lily|the clock maker|He opened the clock and let the ladybird out.
W|“Lily grinned.” What does “grinned” mean?|gave a big smile|began to cry|looked cross|To grin is to smile widely.`);
read('s2r2','True facts',2,`
Hedgehogs at Night|🦔
Hedgehogs wake up when we go to bed. They sleep all day in a nest of leaves. At night they come out to look for food.
A hedgehog cannot see very well. It uses its nose to find beetles, worms and caterpillars. In one night it may walk as far as two kilometres!
A grown-up hedgehog has about five thousand spines. When it is scared, it rolls up into a tight ball. Then a fox cannot bite it.
In winter there is not much to eat. The hedgehog finds a safe place and goes into a very long, deep sleep. It wakes up in spring, thin and very hungry.
You can help hedgehogs. Leave a small gap under your fence so that they can get from garden to garden.
R|When do hedgehogs look for food?|at night|in the morning|at lunch time|“At night they come out to look for food.”
R|What does a hedgehog use to find food?|its nose|its eyes|its spines|“It uses its nose to find beetles, worms and caterpillars.”
I|Why does a hedgehog roll into a ball?|to keep itself safe|to keep warm|to go down hills faster|It rolls up when it is scared, and “then a fox cannot bite it”.
I|Why is the hedgehog thin in spring?|It has not eaten all winter.|It has walked too far.|It has lost its spines.|It sleeps through the winter, so it does not eat.
R|How can you help a hedgehog?|leave a gap under the fence|wake it up in winter|give it a bath|“Leave a small gap under your fence.”
T|Tap the sentence that tells you how many spines a hedgehog has.|A grown-up hedgehog

Why Do We Have Post Boxes?|📮
Long ago in Britain, sending a letter was hard work. You had to take it to a post office, and that could be a long way off.
Then a man called Anthony Trollope had an idea. He had seen boxes by the road in France. People could drop a letter in at any time. Why not try it here?
The first ones were put up on the island of Jersey in 1852. They were such a success that soon there were boxes all over Britain.
Many of the early boxes were green. The trouble was that people kept walking past them, because they were hard to see! So they were painted bright red.
Today there are more than one hundred thousand post boxes. Look at the letters on the front. They tell you who was king or queen when the box was made.
R|Where did Anthony Trollope see boxes by the road?|in France|in Jersey|in a post office|“He had seen boxes by the road in France.”
I|Why was sending a letter hard work long ago?|The post office could be far away.|Pens were heavy.|Nobody could write.|You had to take it to a post office, “and that could be a long way off”.
I|Why were the boxes painted red?|so that people could see them|because green paint ran out|because the queen liked red|The green ones “were hard to see”.
W|“They were such a success.” What does this mean?|They worked very well.|They were very big.|They broke quickly.|Something that is a success works well, so more were made.
R|What do the letters on a post box tell you?|who was king or queen|who made the paint|which street you are in|“They tell you who was king or queen when the box was made.”
O|Letters went to the post office > Boxes were put up in Jersey > Boxes were painted red`);
read('s2r3','Poems and pictures',2,`
The Wind's Busy Day|🍃
The wind got up early and rattled my door,
It tipped over buckets and swept the wet floor.
It borrowed a hat from a man in the park,
And chased a brown dog till it started to bark.
It danced with the washing, it whistled a song,
It carried the kites and the crisp leaves along.
But when the sun set and the sky turned to red,
The wind gave a sigh, and it crept off to bed.
R|What did the wind do first?|rattled the door|chased a dog|whistled a song|The first line says it “rattled my door”.
I|What really happened to the man's hat?|It blew off.|He gave it away.|A dog took it.|The wind “borrowed” it. That means it blew away.
R|Which word rhymes with “park”?|bark|dog|hat|“Park” and “bark” end with the same sound.
I|What was the weather like at the end of the day?|calm|stormy|snowy|The wind “crept off to bed”, so it stopped blowing.
W|“It crept off to bed.” What does “crept” mean?|moved quietly|ran fast|shouted|To creep is to move slowly and quietly.
I|The poem makes the wind seem like what?|a person|a kettle|a mountain|It gets up, dances, whistles and goes to bed, just as a person does.

Snail's Long Journey|🐌
Snail set off on Monday to visit the wall.
On Tuesday, the wall did not look close at all.
On Wednesday he rested beneath a wide leaf,
And hid from a blackbird, a hungry old thief.
On Thursday it rained, and he slid through the wet.
On Friday he said, "I am nowhere near yet!"
On Saturday night he climbed up, brick by brick,
And there was his cousin. "Hello! You were quick!"
R|Where was Snail going?|to the wall|to a leaf|to the shop|He “set off on Monday to visit the wall”.
R|On which day did it rain?|Thursday|Tuesday|Saturday|“On Thursday it rained.”
I|Why did Snail hide from the blackbird?|It might eat him.|It was asleep.|It was his cousin.|The blackbird was hungry, and blackbirds eat snails.
I|How long did the journey take?|nearly a week|one day|a month|He left on Monday and got there on Saturday.
I|Why is the last line funny?|Snail was very slow.|Snail was very fast.|His cousin was a bird.|Six days is not quick at all! It only seems quick to another snail.
W|“Beneath a wide leaf.” What does “beneath” mean?|under|on top of|far from|Beneath means under.`);
read('s2r4','What is she thinking?',2,`
The New Girl|🎒
Hana stood at the classroom door and held on to her bag with both hands. Twenty-six faces looked up.
"This is Hana," said Miss Bell. "She has just moved here from Japan."
Hana looked at her shoes.
At playtime she stood by the wall. A ball rolled over and bumped her foot. A boy with curly hair ran up. He pointed at the ball, then at Hana, then at the goal.
Hana put down her bag. She took three steps back. Then she kicked the ball so hard that it flew past everyone and into the net.
For a second nobody spoke. Then the boy yelled, "She's on our team!"
Hana did not look at her shoes again all day.
R|Where had Hana moved from?|Japan|France|the next street|Miss Bell said, “She has just moved here from Japan.”
I|How did Hana feel at the classroom door?|shy and nervous|cross|sleepy|She held her bag with both hands and looked at her shoes.
I|Why did the boy point instead of talking?|He was not sure she knew English.|He had lost his voice.|He was being rude.|She was new from Japan, so he showed her what he meant.
I|Why did nobody speak for a second?|They were amazed by the kick.|They were cross with her.|The bell rang.|It flew past everyone and into the net, so they were surprised.
I|What does the last sentence tell us?|Hana felt happier.|Hana lost her shoes.|Hana got new shoes.|She looked at her shoes when she was shy. Now she was not shy.
O|Hana came to the classroom > She stood by the wall > She kicked the ball > The boy wanted her on the team

The Last Pancake|🥞
There was one pancake left. Ravi looked at it. His sister Asha looked at it.
"You have it," said Ravi. He put his hands under the table and sat on them.
"No, you have it," said Asha. She pushed the plate a tiny bit. It did not go very far.
"I am quite full," said Ravi. His tummy made a long, loud rumble.
Asha began to giggle. She picked up a knife and cut the pancake down the middle. One piece came out bigger. She looked at it for a long time.
Then she put the bigger piece on Ravi's plate.
"Thanks," said Ravi. He tore a bit off and gave it back. "Now they are the same."
I|Did Ravi really want the pancake?|Yes, but he was being kind.|No, he was full.|No, he hates pancakes.|He sat on his hands and his tummy rumbled, so he was still hungry.
I|What shows that Asha wanted it too?|She only pushed the plate a tiny bit.|She said she was hungry.|She ate it quickly.|“It did not go very far” tells us she did not really want to give it away.
R|What made the loud noise?|Ravi's tummy|the plate|Asha's chair|“His tummy made a long, loud rumble.”
R|Who got the bigger piece first?|Ravi|Asha|nobody|“She put the bigger piece on Ravi's plate.”
I|Why did Ravi give a bit back?|to make it fair|because it tasted bad|because he dropped it|He said, “Now they are the same.”
S|What is this story mostly about?|sharing kindly|cooking pancakes|eating too much|Each of them tries to be fair to the other.`);
read('s2r5','Clues in the text',2,`
Who Took the Buns?|🕵️
Six buns were cooling by the kitchen window. When Dad came back, there were only four.
"It was not me," said Zara. She held out her clean hands.
"It was not me," said little Jin. There was jam on his chin, but there was no jam in the buns.
Dad looked at the floor. He saw crumbs. They went from the table to the back door in a wobbly line. He looked at the window. It was shut.
Dad opened the back door. There, on the step, sat Biscuit the dog. He was licking his nose, and his tail went thump, thump, thump.
"Biscuit," said Dad, "I think you had better come to dog school."
R|How many buns were taken?|two|four|six|There were six, and then only four. Six take away four is two.
I|How do we know the jam on Jin's chin was not from the buns?|The buns had no jam in them.|Jin does not like jam.|Jin was asleep.|“There was no jam in the buns.”
I|Why does it matter that the window was shut?|Nobody could reach in from outside.|The room was too hot.|Dad could not see out.|The thief had to go through the door instead.
I|Who took the buns?|Biscuit|Zara|Dad|The crumbs led to the back door, and Biscuit was licking his nose.
R|Where did the crumbs go?|to the back door|to the window|up the stairs|“They went from the table to the back door.”
W|“A wobbly line.” What does “wobbly” mean here?|not straight|very neat|very long|A wobbly line bends from side to side.

The Silver Key|🗝️
Every summer Ella stayed with Grandad by the sea. Every summer she asked about the little door under the stairs.
"I lost the key before you were born," Grandad always said.
This year, a storm blew in on the very first night. In the morning the beach was covered in seaweed. Ella and Grandad went to look for shells. Something silver winked at her from a rock pool.
It was a key. It was old, and it had a tiny boat on it.
Grandad went very quiet. Then he took Ella's hand and they walked home, faster and faster.
The key turned. Inside the little cupboard was a model ship, with every sail and every rope in place.
"My father made it," whispered Grandad. "I have not seen it for forty years."
R|Where was the little door?|under the stairs|on the beach|in the garden|She “asked about the little door under the stairs”.
R|Where did Ella find the key?|in a rock pool|in a cupboard|in a shell|It “winked at her from a rock pool”.
I|What probably brought the key back?|the storm|a seagull|the postman|The storm threw seaweed and other things on to the beach.
W|“Something silver winked at her.” What does this mean?|It shone in the light.|It had an eye.|It made a noise.|Shiny things flash in the sun, a bit like a wink.
I|Why did Grandad go very quiet?|He knew which key it was.|He was cross with Ella.|He was cold.|It was the key he had lost long ago, and he was full of feeling.
I|Why did they walk faster and faster?|They were excited to open the door.|It began to rain.|They were late for lunch.|They wanted to try the key.`);
read('s2r6','How things work',2,`
How a Bee Tells a Secret|🐝
A honey bee has found a field full of flowers. It is a long way from the hive. How can she tell the others? Bees cannot talk, so she dances!
Back in the hive, it is dark and crowded. The bee walks in a straight line and waggles her body from side to side. Then she goes round in a loop and does it again.
The other bees crowd close and feel the dance. The line shows them which way to fly. If the waggle is long, the flowers are far away. If it is short, they are near.
Soon hundreds of bees are zooming to the right field. They bring back a sweet juice called nectar, and turn it into honey.
So next time you have honey on toast, say thank you to a dancer.
R|What has the bee found?|a field of flowers|a new hive|a jar of honey|“A honey bee has found a field full of flowers.”
I|Why do the other bees feel the dance instead of watching it?|It is dark in the hive.|They are asleep.|They have no eyes.|“It is dark and crowded”, so they cannot see it well.
R|What does a long waggle mean?|The flowers are far away.|The flowers are near.|The bee is tired.|“If the waggle is long, the flowers are far away.”
R|What is nectar?|a sweet juice|a kind of bee|a dance|“A sweet juice called nectar.”
I|Who is the “dancer” in the last line?|the bee|the writer|the reader|The bee dances to tell the others where the flowers are.
T|Tap the sentence that tells you how the bees know which way to go.|The line shows

Why Boats Float|⛵
Drop a stone in the bath and it sinks. Drop in a cork and it floats. But a ship is much heavier than a stone. So why does it stay up?
When you put something in water, the water pushes back. You can feel this. Try to push a ball under the water in the bath. It pops up again!
A lump of metal is small, so there is not much water pushing on it. It sinks. But a ship is made in a wide, hollow shape. It pushes lots of water out of the way, and all that water pushes back hard. That holds the ship up.
You can test it at home. Roll some clay into a ball and put it in water. Then make the same clay into a bowl shape and try again. What do you think will happen?
R|What does a cork do in the bath?|It floats.|It sinks.|It melts.|“Drop in a cork and it floats.”
W|“A wide, hollow shape.” What does “hollow” mean?|empty inside|made of wood|very heavy|Something hollow has a space inside, like a bowl.
R|What shape is a ship made in?|wide and hollow|small and round|tall and thin|“A ship is made in a wide, hollow shape.”
I|What will the ball of clay do?|It will sink.|It will float.|It will fly.|It is a small lump, like the lump of metal.
I|What will the bowl of clay most likely do?|It will float.|It will sink faster.|It will turn to metal.|It is wide and hollow, like a ship.
I|Why does the writer talk about the bath?|because you can try it yourself|because ships are kept in baths|because baths are deep|It helps you feel how water pushes back.`);

read('s3r1','The lighthouse',3,`
The Night the Light Went Out|🗼
Nobody on Gull Island had ever seen the lighthouse dark. For ninety years its beam had swept across the bay, as steady as a heartbeat.
So when Kofi woke in the night and saw only blackness at his window, he knew something was badly wrong. His mother, the keeper, had gone to the mainland that morning. The storm had kept her there.
He dragged on his boots and ran up the one hundred and twelve steps. At the top, the great lamp was cold. A pane of glass had blown in, and rain was pouring over everything.
Far out in the bay, a small light bobbed up and down. A boat! It was heading straight for the rocks.
Kofi's hands shook, but his mind was clear. He could not mend the lamp. What could he do? He looked at the tall brass bell that hung outside the door. It had not been rung since his grandmother was a girl.
He seized the rope and pulled. The sound rolled out over the waves. Again and again he rang it, until his arms burned.
The little light stopped. Then, slowly, it began to turn away.
R|How long had the lighthouse been shining?|ninety years|one hundred and twelve years|one night|“For ninety years its beam had swept across the bay.”
R|Why was Kofi's mother not there?|The storm had kept her on the mainland.|She was asleep.|She was on the small boat.|She had gone to the mainland, and “the storm had kept her there”.
W|“As steady as a heartbeat.” What does this tell us about the beam?|It was regular and never stopped.|It was red.|It was very loud.|A heartbeat goes on and on in an even rhythm.
I|What had put the lamp out?|Wind and rain came through the broken glass.|Kofi had turned it off.|It had run out of oil.|“A pane of glass had blown in, and rain was pouring over everything.”
I|Why did Kofi ring the bell?|to warn the boat about the rocks|to wake his grandmother|to call for his dinner|The boat could not see the light, but it could hear the bell.
I|How do we know that his plan worked?|The boat's light turned away.|His mother came home.|The lamp came back on.|The boat had been heading for the rocks, and then “it began to turn away”.`);
read('s3r2','The first balloon trip',3,`
Up, Up and Away|🎈
In 1783, three very unusual travellers went up in a basket under a balloon. They were a sheep, a duck and a cockerel.
The balloon was made by two French brothers, Joseph and Étienne Montgolfier. Their family owned a paper factory. Joseph had noticed that hot air rises, and the brothers began to wonder. If they trapped enough hot air in a big bag, would it lift something heavy?
Nobody knew whether it was safe to breathe so high above the ground. That is why the animals went first. A huge crowd, including the king and queen of France, watched them float into the sky. The flight lasted about eight minutes, and the animals landed safely in a wood.
Two months later, it was the turn of people. Two men flew over Paris for about twenty-five minutes. They had to keep feeding a fire to make the air hot, and they used wet sponges to put out any sparks that landed on the balloon!
Today, hot air balloons use gas burners instead of straw fires. But the idea is still the same as the one the brothers had long ago.
R|Which animals flew in the balloon?|a sheep, a duck and a cockerel|a sheep, a dog and a hen|a duck, a cat and a cow|“They were a sheep, a duck and a cockerel.”
R|What had Joseph noticed?|that hot air rises|that paper burns|that birds can fly|“Joseph had noticed that hot air rises.”
I|Why did the animals go before any people?|to find out whether it was safe|because the king disliked people|because animals are lighter than paper|“Nobody knew whether it was safe to breathe so high above the ground.”
I|Why was the men's flight dangerous?|Sparks could set the balloon on fire.|They had no basket.|It was too cold to fly.|They needed wet sponges to put out the sparks.
R|What has changed since the first balloons?|how the air is heated|the idea that hot air rises|the need for a balloon|“Balloons use gas burners instead of straw fires.”
O|Joseph noticed hot air rising > Three animals flew > Two men flew over Paris > Balloons began to use gas burners`);
read('s3r3','The market',3,`
The Honest Scales|⚖️
In the market town of Tarn there was a merchant named Brask, who sold rice. Brask was rich, and everybody knew why. His scales were not honest. When he said "one kilo", the bag was always a little light.
One morning, an old woman set up a stall beside his. She sold only one thing: small grey stones.
"Who would buy a stone?" laughed Brask.
"Each one weighs exactly one kilo," she said. "They cost one penny."
A baker bought a stone. He walked over to Brask's stall and asked for a kilo of rice. Then he put his stone on the other side of the scales. The rice flew up in the air.
Brask turned as red as a beetroot. "A mistake!" he cried, and added two more scoops.
By noon, everyone in Tarn had a stone in their pocket. By evening, Brask had thrown his old scales in the river and bought new ones.
The old woman packed up her empty stall. "That," she said, "was the best rice I ever sold."
R|What did the old woman sell?|stones|rice|scales|“She sold only one thing: small grey stones.”
I|What does “the bag was always a little light” mean?|It had less rice than it should.|It was a pale colour.|It was easy to open.|Brask cheated by giving people too little.
I|Why did the rice fly up in the air?|It weighed less than the stone.|The wind blew it.|Brask threw it.|On scales, the lighter side goes up.
I|Why did Brask turn red?|He had been caught cheating.|He was too hot.|He was allergic to rice.|The stone showed everyone that he gave too little.
I|Why did Brask buy new scales?|He could not cheat any more.|His old ones were lost.|The old woman gave him the money.|Everybody now had a stone to check with.
S|What is the message of the story?|Cheats get found out in the end.|Never buy rice.|Stones are worth a lot.|Brask's trick was shown up, and he had to be honest.`);

read('s4r1','The island',4,`
Footprints|🏝️
The sand was perfect, and that was what troubled her.
Every morning for eleven days, Ines had walked the length of the beach to look for a sail. Every morning the tide had wiped away her footprints from the day before, and she had made a fresh trail in the smooth, wet sand.
But this morning there was already a trail.
Ines stood quite still. The prints were deep and far apart, and they came out of the trees and went down to the sea. They did not come back.
She was not alone, then. Or rather, she had not been. She crouched and laid her own foot beside the nearest print. It would have held both of her feet, with room to spare.
All at once, the island she had begun to think of as her own seemed to be holding its breath. A parrot shrieked, and she almost screamed.
"Think," she told herself. Somebody large, and in a hurry. Somebody who had passed within twenty steps of the shelter where she lay asleep, and had not woken her. Was that kindness, or had they simply not noticed?
She looked at the trees. Then she looked at the sea. Then she picked up her stick and followed the footprints backwards.
R|How long had Ines been walking the beach each morning?|eleven days|twenty days|one day|“Every morning for eleven days.”
I|Why did she look for a sail?|She hoped a ship would rescue her.|She wanted to go fishing.|She was making a tent.|She is alone on an island, so she is watching for a ship.
I|What tells us that the person was in a hurry?|The prints were deep and far apart.|There were two sets of prints.|The prints were small.|Running makes deep prints with long gaps between them.
W|“The island seemed to be holding its breath.” What feeling does this create?|tension, as if something is about to happen|peace and quiet|sleepiness|We hold our breath when we are waiting for something or are afraid.
I|How big was the stranger?|much bigger than Ines|the same size as Ines|smaller than Ines|The print “would have held both of her feet, with room to spare”.
I|What does her final action show about Ines?|She is brave and curious.|She is careless and silly.|She has given up hope.|She is frightened, but she goes to find out where the prints came from.`);
read('s4r2','The deep sea',4,`
Life in the Dark|🐡
Sunlight cannot travel far through water. If you sank down through the ocean, the blue around you would grow dimmer and dimmer, until at about one thousand metres there would be no light from the sun at all.
You might expect to find nothing alive down there. The water is close to freezing. The weight of the sea above would crush an ordinary submarine. There are no plants, because plants need light.
And yet there is life. Many deep-sea animals make their own light. The female anglerfish carries a glowing lure on the end of a rod that grows from her head. Smaller fish come to investigate, and they do not swim away again.
Food is scarce, so nothing is wasted. Most of it drifts down from above in the form of tiny scraps, which scientists call "marine snow". Now and then a dead whale sinks to the bottom, and a single whale can feed a whole community of creatures for decades.
We have better maps of the surface of Mars than of the floor of our own oceans. Each time scientists send a robot down, it seems to come back with pictures of something nobody has seen before.
R|At about what depth does sunlight run out?|one thousand metres|one hundred metres|ten thousand metres|“At about one thousand metres there would be no light from the sun at all.”
R|Why are there no plants in the deep sea?|Plants need light.|Fish eat them all.|The water is too salty.|“There are no plants, because plants need light.”
W|What does “come to investigate” mean here?|come to have a closer look|come to attack|come to hide|To investigate is to try to find out about something.
I|What happens to the fish that visit the lure?|The anglerfish eats them.|They learn to glow.|They swim back up.|“They do not swim away again” is a hint that they are eaten.
I|Why is the name “marine snow” a good one?|White scraps drift down like snowflakes.|It is freezing cold and wet.|It only falls in winter.|The tiny scraps float down slowly from above.
I|What does the last paragraph suggest?|There is still a lot to discover.|Mars is more interesting than the sea.|Scientists should stop exploring.|Each trip finds “something nobody has seen before”.`);
read('s4r3','The violin',4,`
Second Violin|🎻
The list was pinned to the music room door. Theo read it from the top. Then he read it from the bottom, in case that helped.
First violin: Ava Lane. Second violin: Theo Marsh.
"Well done!" said Ava. "We're both in!"
"Yes," said Theo. "Brilliant." He became very busy with the strap of his bag.
At the first practice, he played the notes on the page and nothing more. The first violins had the tune. The seconds had what sounded to him like the bits that were left over.
Mr Adeyemi stopped the orchestra. "First violins only, please."
The tune rose up, sweet and thin, like a thread with nothing sewn to it.
"Now the seconds as well."
Theo played. This time he listened. His low, plain notes slid in beneath the tune, and all at once it had a floor to stand on. The hairs rose on the back of his neck.
Mr Adeyemi was looking straight at him. "You see?" he said.
On the way out, Ava groaned about the high part in the middle. "You're lucky," she said.
Theo swung his bag on to his shoulder. "I know," he said, and this time he meant it.
I|How does Theo feel when he reads the list?|disappointed|delighted|confused by the spelling|He reads it twice, hoping that it will say something different.
I|Why did he become “very busy with the strap of his bag”?|to hide his feelings from Ava|because the strap was broken|because he was in a hurry|He did not want Ava to see that he was upset.
W|The tune was “like a thread with nothing sewn to it”. What does this suggest?|It sounded as if something was missing.|It was played on a string.|It was much too loud.|A thread on its own is thin and does not hold anything.
I|What does the tune's “floor to stand on” mean?|the low notes that support it|the stage in the hall|the music stand|Theo's notes “slid in beneath the tune” and held it up.
I|What did Mr Adeyemi want Theo to understand?|The second part matters just as much.|He must practise more.|Ava plays better than he does.|He let everyone hear the tune without the seconds, and then with them.
I|“This time he meant it.” What does this tell us about the time before?|His “Brilliant” was not really true.|He had not heard Ava.|He was telling a joke.|At the start he said “Brilliant”, but he did not feel it.`);

read('s5r1','A famous poem',5,`
The Eagle|🦅
A poem by Alfred, Lord Tennyson
He clasps the crag with crooked hands;
Close to the sun in lonely lands,
Ring'd with the azure world, he stands.
The wrinkled sea beneath him crawls;
He watches from his mountain walls,
And like a thunderbolt he falls.
R|Where is the eagle at the start of the poem?|high on a rocky cliff|on a beach|in a nest in a tree|He “clasps the crag”, and a crag is a steep, rocky cliff.
W|“Ring'd with the azure world.” What does “azure” mean?|bright blue|very cold|made of gold|He is surrounded by blue sky and sea.
I|Why does the sea look “wrinkled”?|He sees the waves from very far above.|The water is old.|The sea is frozen.|From a great height, big waves look like tiny creases.
I|Why does the poet say “hands” and not “claws”?|to make the eagle seem like a person|because eagles have hands|because “claws” is hard to spell|Giving an animal human parts is called personification.
I|What does “like a thunderbolt” tell us about how he falls?|suddenly, fast and with power|slowly and softly|by accident|A thunderbolt strikes in an instant.
I|What is the eagle most likely doing in the last line?|diving to catch prey|falling asleep|running away|He “watches” first, and then drops at great speed.`,'A poem packs a lot into a few words. Read it aloud twice, and picture what you see. Then look closely at the words the poet chose.');
read('s5r2','For and against',5,`
Should Every School Have a Garden?|🥕
Dear Editor,
Last week your newspaper asked whether schools should spend money on gardens. I believe that they should, and I hope to persuade your readers.
First, a garden teaches things that a textbook cannot. A child who has watered a bean for six weeks understands patience. A child who has lost that bean to slugs understands disappointment, and usually plants another.
Secondly, gardens are good for us. Many pupils live in flats and have nowhere to dig. Time outdoors helps them to concentrate when they return to the classroom.
Critics will say that gardens are expensive. It is true that tools and soil cost money. However, our own school began with twelve old tyres and a bag of potatoes, and last autumn we sold enough soup to pay for a greenhouse.
Others complain that lessons will suffer. I would invite them to watch Year 4 measure a pumpkin. That is mathematics, even if it is muddy.
A garden is not a luxury. It is a classroom with the roof taken off.
Yours faithfully,
Mrs J. Okoro, Head Teacher
R|Who wrote the letter?|a head teacher|a newspaper editor|a Year 4 pupil|It is signed by “Mrs J. Okoro, Head Teacher”.
I|What is the main purpose of the letter?|to persuade|to give instructions|to tell a story|The writer says, “I hope to persuade your readers.”
I|Why does the writer mention the tyres and potatoes?|to show that a garden can start cheaply|to give a recipe|to complain about rubbish|She is answering people who say that gardens are expensive.
W|What does “critics” mean in this letter?|people who disagree|people who write books|very important people|The critics are the ones who say that gardens cost too much.
I|“That is mathematics, even if it is muddy.” What is the writer's point?|Pupils still learn when they are in the garden.|Mathematics is a dirty subject.|Pumpkins should be washed.|She is answering the complaint that “lessons will suffer”.
I|What does “a classroom with the roof taken off” mean?|a place to learn outdoors|a building that needs repair|a room with a big window|It is a metaphor: the garden is a place for learning, but outside.`);
read('s5r3','The clockmaker',5,`
The Clockmaker's Apprentice|🕰️
"You are late," said Master Fenn, without looking up.
Four hundred clocks agreed with him. They ticked from every wall and shelf of the narrow shop, and not one of them, Nell noticed, showed exactly the same time as its neighbour.
"By which clock, sir?" she asked.
It was out before she could stop it. Behind the counter the senior apprentice, a pale boy named Crispin, drew in his breath.
Master Fenn laid down his tweezers. He was a small man, and he unfolded slowly, like something that had been kept in a drawer. He considered her muddy boots, her darned sleeves and her chin, which was up.
"Eleven people have come about this position," he said. "All of them were early. All of them admired my clocks. Can you guess how many mentioned that they were wrong?"
Nell suspected that she could.
"A clock that is wrong and knows it can be mended," said the old man. "It is the ones that everybody is too polite to mention that do the harm." He pushed a stool towards her with his foot. "Sit. Crispin, find her an apron, and do close your mouth."
R|How many people had come about the job before Nell?|eleven|four hundred|one|“Eleven people have come about this position.”
I|What was cheeky about Nell's question?|It pointed out that his clocks did not agree.|It was about money.|She asked it in a whisper.|He said she was late, but the clocks all showed different times.
I|Why did Crispin draw in his breath?|He was shocked by what she had said.|He was about to sing.|He had hurt his hand.|Nobody spoke to Master Fenn like that.
W|“He unfolded slowly, like something that had been kept in a drawer.” What does this suggest?|He was stiff and old.|He was very tidy.|He was made of paper.|It describes a bent old man standing up straight, bit by bit.
I|What do Nell's boots and sleeves tell us about her?|She was poor.|She was a sailor.|She was vain.|Her boots are muddy and her sleeves have been mended.
I|Why does Master Fenn give Nell the job?|She was honest enough to speak up.|She arrived first.|She praised his clocks.|The others were too polite to say that the clocks were wrong.`);

/* the order of the path: a mix of the three kinds, year by year */
{const O='2p1 2w1 2r1 2p2 2w2 2p3 2r2 2w3 2p4 2p5 2r3 2w4 2p6 2p7 2r4 2w5 2p8 2p9 2r5 2w6 2p10 2w7 2r6 3p1 3w1 3r1 3p2 3w2 3p3 3r2 3w3 3p4 3w4 3p5 3r3 4p1 4w1 4r1 4p2 4p3 4w2 4r2 4p4 4w3 4p5 4r3 5p1 5w1 5r1 5p2 5w2 5p3 5r2 5p4 5w3 5p5 5r3'.split(' ').map(x=>'s'+x);
 if(O.length!==LV.length||O.some(x=>!BY[x]))throw Error('path order does not match the levels');LV.sort((a,b)=>O.indexOf(a.id)-O.indexOf(b.id))}
