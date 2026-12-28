/* Maths Mountain: adventure quests for the maths side.
   Six stories, each with three mini-games and a boss. Uses only window.MM from index.html.
   Everything won here is kept in profile.quests, so camps, stars and stickers are never touched. */
(function(){
'use strict';
const M=window.MM;if(!M)return;
const {$,R,pick,shuf,esc,F,fmt,fmtS}=M,app=M.app;
const LAST=6;
const r3=x=>Math.round(x*1000)/1000;
const num=n=>fmtS(r3(n));
const yrN=y=>y?'Year '+y:'Reception';
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);

/* ---------- saved progress ---------- */
function store(){const p=M.P();const q=p.quests=p.quests||{};q.done=q.done||{};q.at=q.at||{};q.off=q.off||0;return q}
const level=()=>Math.max(0,Math.min(LAST,M.P().year+store().off));
const isOpen=i=>{const p=M.P(),d=store().done;return p.unlockAll||i<2||!!d[QUESTS[i].id]||!!d[QUESTS[i-1].id]};

/* ---------- running things that can be stopped ---------- */
let run=0,cleanup=null,padKey=null;
function stop(){run++;padKey=null;if(cleanup){cleanup();cleanup=null}M.hush()}
/* a wait that never comes back once the child has left the screen */
const wait=ms=>{const r=run;return new Promise(ok=>setTimeout(()=>{if(r===run)ok()},ms))};
/* fractions are read as "3 over 4", which the game voice already knows */
const spoken=t=>t.replace(/(\d+)\/(\d+)/g,'$1 over $2');
let soon=0;
const talk=t=>{clearTimeout(soon);if(M.P().read)M.speak(spoken(t))};
/* "Well done!" and "Not quite." are said whenever sounds are on, just after the right or wrong sound */
const cheer=t=>{clearTimeout(soon);const p=M.P(),r=run;if(p.sound||p.read)soon=setTimeout(()=>{if(r===run)M.speak(spoken(t))},350)};
/* the reason after the cheer is only read out when reading aloud is on */
const cheerWhy=(c,why)=>cheer(M.P().read?c+' '+why:c);

/* ---------- pictures ---------- */
const svgBg=s=>`<svg class="qs-bg" viewBox="0 0 800 500" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${s}</svg>`;
const grad=(id,a,b)=>`<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="800" height="500" fill="url(#${id})"/>`;
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const BG={
 dragon:()=>svgBg(grad('qgA','#3b0f2b','#e8590c')+`<circle cx="620" cy="110" r="52" fill="#ffd8a8" opacity=".85"/><path d="M0 330L110 190 190 280 330 120 400 200 470 150 600 290 690 200 800 320V500H0Z" fill="#4a1230"/><path d="M330 120l-26 30 22-6 14 18 14-22 24 14z" fill="#ff922b"/><path d="M0 400Q130 350 260 395T520 390T800 380V500H0Z" fill="#2b0a1e"/><path d="M0 452q50-22 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0V500H0Z" fill="#ff6b1a"/><path d="M0 472q50-16 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0V500H0Z" fill="#ffd43b"/>`+many(9,i=>`<circle cx="${60+i*88}" cy="${330+(i*53)%90}" r="${3+i%3*2}" fill="#ffc078"/>`)),
 pirate:()=>svgBg(grad('qgB','#4dc3ff','#d6f5ff')+`<circle cx="130" cy="90" r="48" fill="#ffe066"/><g fill="#fff" opacity=".9"><ellipse cx="560" cy="80" rx="70" ry="20"/><ellipse cx="600" cy="64" rx="42" ry="24"/></g><path d="M0 290H800V500H0Z" fill="#1c8fc9"/><path d="M0 330q50-18 100 0t100 0 100 0 100 0 100 0 100 0 100 0 100 0" fill="none" stroke="#7fd4f5" stroke-width="6"/><path d="M80 500Q170 370 420 372T800 430V500Z" fill="#ffe0a0"/><path d="M80 500Q170 392 420 394T800 452V500Z" fill="#f2c879"/><path d="M640 400q14-90-8-170l16-2q26 84 14 172z" fill="#8a5a33"/><g fill="#2f9e44"><path d="M640 232q-70-44-110 10 60-22 110-6zM640 232q-30-70-92-54 56 14 88 58zM642 232q60-62 116-14-62-8-112 18zM642 232q74-14 92 48-42-42-94-44z"/></g>`),
 space:()=>svgBg(grad('qgC','#070414','#33206b')+many(60,i=>`<circle cx="${(i*137)%800}" cy="${(i*89)%420}" r="${1+i%3}" fill="#fff" opacity="${.4+i%4*.15}"/>`)+`<circle cx="150" cy="120" r="56" fill="#ff922b"/><ellipse cx="150" cy="120" rx="96" ry="17" fill="none" stroke="#ffd8a8" stroke-width="9" transform="rotate(-16 150 120)"/><circle cx="640" cy="90" r="34" fill="#63e6be"/><circle cx="628" cy="82" r="8" fill="#38b793"/><circle cx="650" cy="100" r="6" fill="#38b793"/><path d="M0 430Q200 360 420 408T800 390V500H0Z" fill="#8f7fc4"/><g fill="#7565ab"><ellipse cx="170" cy="446" rx="46" ry="12"/><ellipse cx="420" cy="466" rx="60" ry="13"/><ellipse cx="660" cy="438" rx="40" ry="10"/></g>`),
 dino:()=>svgBg(grad('qgD','#ffd8a8','#e9fac8')+`<path d="M470 330L600 110l34 0 130 220Z" fill="#a0714f"/><path d="M600 110l34 0 22 38-26-8-14 22-16-24-22 12z" fill="#ff6b35"/><ellipse cx="624" cy="78" rx="44" ry="20" fill="#adb5bd" opacity=".75"/><path d="M0 330Q150 250 330 310T800 300V500H0Z" fill="#74b816"/><path d="M0 400Q220 340 440 392T800 380V500H0Z" fill="#4c8a10"/>`+[60,170,300].map((x,i)=>`<g transform="translate(${x} ${300+i*14}) scale(${1.1-i*.18})"><path d="M-7 90Q2 40-4 0h12q4 44-2 90z" fill="#7a4a21"/><path d="M0 4q-60-34-88 14 48-18 88-8zM2 4q-24-58-74-40 44 8 70 44zM2 4q50-50 92-8-48-8-90 14zM2 4q62-8 72 44-34-36-74-38z" fill="#2b8a3e"/></g>`).join('')),
 sea:()=>svgBg(grad('qgE','#1aa3d8','#062a52')+`<g fill="#fff" opacity=".1"><path d="M120 0h70L90 500H-40zM330 0h90l-30 500H230zM560 0h70l110 500H600z"/></g>`+many(16,i=>`<circle cx="${40+(i*151)%740}" cy="${60+(i*97)%330}" r="${4+i%4*3}" fill="none" stroke="#c5f6fa" stroke-width="2.5" opacity=".6"/>`)+`<path d="M0 430Q200 390 400 425T800 415V500H0Z" fill="#e0c48a"/><g fill="none" stroke="#2f9e44" stroke-width="12" stroke-linecap="round"><path d="M60 460q-24-50 0-90t0-80M96 465q22-40 0-76t6-60M730 455q-22-50 0-94t-4-74"/></g><g fill="none" stroke="#ff8787" stroke-width="13" stroke-linecap="round"><path d="M650 450v-60M650 420l-28-28M650 412l28-32M622 392v-22M678 380v-24"/></g>`),
 robot:()=>svgBg(grad('qgF','#22314f','#5c7cfa')+`<g fill="none" stroke="#fff" opacity=".14" stroke-width="22"><circle cx="150" cy="150" r="70" stroke-dasharray="26 18"/><circle cx="650" cy="120" r="96" stroke-dasharray="34 22"/><circle cx="420" cy="90" r="44" stroke-dasharray="18 14"/></g><g fill="#1b2742"><path d="M0 250h90v-50h60v90h90v-60h50v270H0zM800 230h-80v-60h-50v110h-90v-40h-60v260h280z"/></g><g fill="#ffd43b">${many(14,i=>`<rect x="${i<7?20+i*38:560+(i-7)*34}" y="${300+i%3*30}" width="16" height="16" rx="3" opacity="${.4+i%3*.25}"/>`)}</g><path d="M0 430H800V500H0Z" fill="#3a4766"/><path d="M0 430H800v14H0Z" fill="#ffd43b"/>${many(20,i=>`<path d="M${i*42} 430h20l-12 14h-20z" fill="#1a2340"/>`)}`)};

/* eyes and mouth that change from cross to happy */
const face=(x1,x2,y,r,my,mw)=>`<g class="qs-mad"><circle cx="${x1}" cy="${y}" r="${r}" fill="#fff" stroke="#1a2340" stroke-width="3"/><circle cx="${x2}" cy="${y}" r="${r}" fill="#fff" stroke="#1a2340" stroke-width="3"/><circle cx="${x1-2}" cy="${y+2}" r="${r*.42}" fill="#1a2340"/><circle cx="${x2-2}" cy="${y+2}" r="${r*.42}" fill="#1a2340"/><path d="M${x1-r-3} ${y-r-5}L${x1+r+1} ${y-r+5}M${x2+r+3} ${y-r-5}L${x2-r-1} ${y-r+5}" stroke="#1a2340" stroke-width="6" stroke-linecap="round"/><path d="M${(x1+x2)/2-mw} ${my+7}q${mw} -16 ${mw*2} 0" fill="none" stroke="#1a2340" stroke-width="5" stroke-linecap="round"/></g>
<g class="qs-glad" fill="none" stroke="#1a2340" stroke-width="6" stroke-linecap="round"><path d="M${x1-r} ${y+3}q${r} -${r*1.4} ${r*2} 0M${x2-r} ${y+3}q${r} -${r*1.4} ${r*2} 0"/><path d="M${(x1+x2)/2-mw} ${my-4}q${mw} 24 ${mw*2} 0z" fill="#fff" stroke-width="4"/></g>`;
const O='stroke="#1a2340" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
const BOSS={
 dragon:`<path d="M58 92Q-4 40 6 118q22-10 32 10 12-14 30 0zM142 92q62-52 52 26-22-10-32 10-12-14-30 0z" fill="#c92a2a" ${O}/><path d="M146 170q42 8 44-26l-14 6 6-20q10 58-38 56z" fill="#2f9e44" ${O}/><ellipse cx="100" cy="142" rx="50" ry="46" fill="#37b24d" ${O}/><ellipse cx="100" cy="150" rx="29" ry="32" fill="#d8f5a2"/><path d="M80 134h40M76 148h48M80 162h40" stroke="#94d82d" stroke-width="4"/><path d="M66 38L54 8l24 18zM134 38l12-30-24 18z" fill="#ffe066" ${O}/><path d="M50 62q0-40 50-40t50 40-22 44H72Q50 100 50 62z" fill="#37b24d" ${O}/><path d="M92 22l8-16 8 16z" fill="#c92a2a" ${O}/><circle cx="90" cy="76" r="3" fill="#1a2340"/><circle cx="110" cy="76" r="3" fill="#1a2340"/>${face(78,122,54,12,90,17)}<ellipse cx="72" cy="186" rx="18" ry="9" fill="#37b24d" ${O}/><ellipse cx="128" cy="186" rx="18" ry="9" fill="#37b24d" ${O}/>`,
 pirate:`<path d="M44 122Q8 118 14 78M156 122q36-4 30-44" fill="none" stroke="#e8590c" stroke-width="12" stroke-linecap="round"/><path d="M14 84Q-8 58 12 40l6 18 14-14q12 30-18 40zM186 84q22-26 2-44l-6 18-14-14q-12 30 18 40z" fill="#ff6b35" ${O}/><path d="M52 164l-26 22M66 174l-14 20M148 164l26 22M134 174l14 20" stroke="#e8590c" stroke-width="9" stroke-linecap="round"/><path d="M80 96V74M120 96V74" stroke="#e8590c" stroke-width="7"/><ellipse cx="100" cy="134" rx="64" ry="46" fill="#ff6b35" ${O}/><path d="M56 60q44-62 88 0 14 4 18 14-62-16-124 0 4-10 18-14z" fill="#1a2340" ${O}/><circle cx="100" cy="42" r="8" fill="#fff"/><path d="M88 56l24-8M88 48l24 8" stroke="#fff" stroke-width="4" stroke-linecap="round"/>${face(80,120,98,14,146,20)}<path class="qs-mad" d="M106 86h28v18q-14 14-28 0z" fill="#1a2340"/>`,
 space:`<path d="M30 176Q10 120 40 80T100 34t62 48 10 94q-12 16-24 0-12 18-24 0-12 18-24 0-12 18-24 0-14 16-24 0-12 14-22 0z" fill="#51cf66" ${O}/><path d="M74 42Q60 20 50 10M126 42q12-24 24-32" fill="none" ${O}/><circle cx="48" cy="9" r="8" fill="#f783ac" ${O}/><circle cx="152" cy="9" r="8" fill="#f783ac" ${O}/><ellipse cx="62" cy="150" rx="9" ry="7" fill="#2f9e44"/><ellipse cx="146" cy="138" rx="11" ry="8" fill="#2f9e44"/><ellipse cx="58" cy="70" rx="12" ry="7" fill="#b2f2bb" transform="rotate(-40 58 70)"/>${face(76,124,92,16,130,22)}<circle class="qs-mad" cx="100" cy="68" r="11" fill="#fff" stroke="#1a2340" stroke-width="3"/><circle class="qs-mad" cx="99" cy="70" r="5" fill="#1a2340"/>`,
 dino:`<path d="M130 160q44 10 62-34-24 14-40-4z" fill="#7048e8" ${O}/><path d="M62 108q0-22 40-22t44 40-6 62h-22v-18H92v18H70q-14-34-8-80z" fill="#845ef7" ${O}/><ellipse cx="96" cy="138" rx="21" ry="28" fill="#e5dbff"/><path d="M62 122l-18 8 4 8 18-4M66 136" fill="#845ef7" ${O}/><path d="M34 58q0-34 48-36 60-4 66 30 2 34-26 42H64q-30-2-30-36z" fill="#845ef7" ${O}/><path d="M134 30l14-12 2 18 16-4-4 18 14 4-14 12" fill="#ffd43b" ${O}/><path class="qs-mad" d="M46 92l6 12 7-12 7 12 7-12 7 12 7-12 7 12 6-12z" fill="#fff" stroke="#1a2340" stroke-width="2.5"/><circle cx="46" cy="60" r="3.5" fill="#1a2340"/><circle cx="56" cy="58" r="3.5" fill="#1a2340"/>${face(80,118,50,12,80,20)}`,
 sea:`<g fill="none" stroke="#c2255c" stroke-width="17" stroke-linecap="round"><path d="M60 130Q16 140 18 184M76 146q-26 16-20 44M124 146q26 16 20 44M140 130q44 10 42 54M52 118Q8 110 8 72M148 118q44-8 44-46"/></g><g fill="#ffc9de"><circle cx="12" cy="86" r="4"/><circle cx="24" cy="106" r="4"/><circle cx="188" cy="86" r="4"/><circle cx="176" cy="106" r="4"/><circle cx="24" cy="160" r="4"/><circle cx="176" cy="160" r="4"/></g><path d="M46 92q0-76 54-76t54 76q0 60-54 60T46 92z" fill="#e64980" ${O}/><ellipse cx="74" cy="42" rx="12" ry="7" fill="#faa2c1" transform="rotate(-35 74 42)"/><circle cx="128" cy="40" r="5" fill="#a61e4d"/><circle cx="116" cy="30" r="4" fill="#a61e4d"/>${face(78,122,82,17,122,20)}`,
 robot:`<path d="M100 28V10" ${O}/><circle cx="100" cy="9" r="8" fill="#ff6b6b" ${O}/><path d="M30 118H12v34h14M170 118h18v34h-14" fill="none" stroke="#868e96" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 152l-10 16h22zM184 152l-12 16h22z" fill="#adb5bd" ${O}/><rect x="56" y="172" width="32" height="20" rx="5" fill="#495057" ${O}/><rect x="112" y="172" width="32" height="20" rx="5" fill="#495057" ${O}/><rect x="36" y="104" width="128" height="70" rx="12" fill="#b0683a" ${O}/><circle cx="76" cy="140" r="17" fill="#ffd43b" ${O}/><path d="M76 140V128M76 140l9 5" ${O}/><rect x="106" y="126" width="42" height="9" rx="4" fill="#1a2340"/><rect x="106" y="142" width="42" height="9" rx="4" fill="#1a2340"/><path d="M44 112l14 4M150 164l-14-4" stroke="#7a3f1a" stroke-width="5"/><rect x="46" y="28" width="108" height="76" rx="14" fill="#c97b45" ${O}/><circle cx="56" cy="38" r="3" fill="#1a2340"/><circle cx="144" cy="38" r="3" fill="#1a2340"/>${face(78,122,60,14,88,20)}`};
const bossSVG=(id,cls='')=>`<svg class="qs-boss ${cls}" viewBox="-4 -4 208 204" role="img" aria-label="${BOSSN[id]}">${BOSS[id]}</svg>`;

/* ---------- the six stories ---------- */
const QUESTS=[
 {id:'dragon',n:'The Golden Egg',c:'#c92a2a',c2:'#ffa94d',shot:'❄️',bad:'🔥',prize:['🥚','Golden egg'],
  boss:'Grumble the dragon',say:'Grumble the dragon has taken the golden egg. Climb into the volcano and win it back!',
  sc:[{g:'stones',e:'🌋',n:'Cross the lava',s:'The lava is hot! Jump only on the right stones.'},{g:'catch',e:'💎',n:'Falling gems',s:'Gems are falling from the roof. Catch the right ones!'},{g:'doors',e:'🕳️',n:'Dark tunnels',s:'Only one tunnel leads to the dragon. Use the clues to find it.'},{g:'boss',n:'Grumble',s:'Here is Grumble! Answer questions to throw snowballs.'}],
  end:'Grumble was only cold and lonely. Now you are friends, and the golden egg is safe.'},
 {id:'pirate',n:'Treasure Island',c:'#1971c2',c2:'#ffd43b',shot:'🥥',bad:'💦',prize:['👑','Pirate crown'],
  boss:'Captain Crab',say:'You found an old map! Follow it to the treasure before Captain Crab gets there.',
  sc:[{g:'dig',e:'🗺️',n:'Read the map',s:'Follow each clue on the map, then dig there.'},{g:'fuel',e:'🪙',n:'Fill the chest',s:'Fill the chest with exactly the right number of coins.',item:'🪙',tank:'💰',go:'✨',v:'Fill the chest'},{g:'stones',e:'🌊',n:'Hop to the ship',s:'The tide is coming in! Hop along the right rocks to the ship.'},{g:'boss',n:'Captain Crab',s:'Captain Crab wants your treasure! Answer questions to throw coconuts.'}],
  end:'Captain Crab gives up and shares his crown with you. What a pirate you are!'},
 {id:'space',n:'Rocket Rescue',c:'#5f3dc4',c2:'#63e6be',shot:'⭐',bad:'🫧',prize:['🛸','Flying saucer'],
  boss:'Gloop the space slime',say:'A little alien is lost in space. Fly your rocket to the rescue!',
  sc:[{g:'fuel',e:'🚀',n:'Fuel the rocket',s:'The rocket needs exactly the right amount of fuel.',item:'⛽',tank:'🚀',go:'🚀',v:'Fuel the rocket'},{g:'catch',e:'🌠',n:'Shooting stars',s:'Shooting stars light the way. Catch the right ones!'},{g:'dig',e:'🪐',n:'Land on the moon',s:'Follow each clue on the moon map to find the lost alien.'},{g:'boss',n:'Gloop',s:'Gloop has the little alien! Answer questions to throw stars.'}],
  end:'Gloop lets go with a big sticky hug. The little alien is on the way home!'},
 {id:'dino',n:'Dino Valley',c:'#5f3dc4',c2:'#a9e34b',shot:'🍉',bad:'🪨',prize:['🦕','Baby dinosaur'],
  boss:'Stomper',say:'A baby dinosaur has lost its family. Travel back in time and help it get home!',
  sc:[{g:'doors',e:'🪺',n:'Mystery eggs',s:'One egg belongs to the baby dinosaur. Use the clues to find it.',d:'🥚'},{g:'fuel',e:'🌿',n:'Feed the dinosaur',s:'This hungry dinosaur wants exactly the right number of leaves.',item:'🌿',tank:'🦕',go:'💚',v:'Feed the dinosaur'},{g:'stones',e:'🐊',n:'Cross the swamp',s:'The swamp is full of mud. Jump only on the right stones.'},{g:'boss',n:'Stomper',s:'Stomper is blocking the path! Answer questions to throw fruit.'}],
  end:'Stomper was just hungry! After all that fruit, Stomper carries the baby dinosaur home.'},
 {id:'sea',n:'The Sunken City',c:'#a61e4d',c2:'#66d9e8',shot:'🫧',bad:'🦑',prize:['🔱','Sea trident'],
  boss:'Inky the octopus',say:'The lights of the sunken city have gone out. Dive down and find out why!',
  sc:[{g:'catch',e:'🫧',n:'Magic bubbles',s:'Magic bubbles are floating by. Catch the right ones!'},{g:'dig',e:'⚓',n:'Search the wreck',s:'Follow each clue to search the old shipwreck.'},{g:'doors',e:'🐚',n:'Secret shells',s:'One shell hides the magic pearl. Use the clues to find it.',d:'🐚'},{g:'boss',n:'Inky',s:'Inky has turned out all the lights! Answer questions to throw bubbles.'}],
  end:'Inky was hiding because the dark felt safe. You are friends now, and the city shines again.'},
 {id:'robot',n:'Robot City',c:'#364fc7',c2:'#ffd43b',shot:'⚡',bad:'🔩',prize:['🤖','Robot helper'],
  boss:'Big Rust',say:'Big Rust has switched off Robot City. Get inside and turn the power back on!',
  sc:[{g:'doors',e:'🔐',n:'Crack the code',s:'One password opens the gate. Use the clues to find it.',d:'🔒'},{g:'catch',e:'🔩',n:'Flying bolts',s:'Bolts are flying everywhere. Catch the right ones!'},{g:'fuel',e:'🔋',n:'Power up',s:'The city needs exactly the right amount of power.',item:'🔋',tank:'🏙️',go:'💡',v:'Power the city'},{g:'boss',n:'Big Rust',s:'Big Rust is wide awake! Answer questions to send sparks.'}],
  end:'All Big Rust needed was some oil. Robot City is bright again, and it is all thanks to you.'}];
const BOSSN=Object.fromEntries(QUESTS.map(q=>[q.id,q.boss]));

/* ---------- mini-game questions: one maker for each school year ---------- */
/* stepping stones: a sequence with a steady step */
function stepSet(y){
 const up=Math.random()<[.75,.7,.65,.65,.6,.55,.55][y];let s,a;const n=6;
 if(y===0){s=1;a=up?R(1,4):R(7,10)}
 else if(y===1){s=pick([1,2,5,10]);a=up?s*R(0,4):s===1?R(12,20):s*R(7,9);if(s===1&&up)a=R(8,20)}
 else if(y===2){s=pick([2,3,5,10,10]);a=s===10?R(1,9)+(up?0:R(7,8)*10):up?s*R(0,8):s*R(8,12)}
 else if(y===3){s=pick([4,8,50,100]);a=s===100?R(1,3)*100+R(1,99)+(up?0:500):s*(up?R(0,6):R(7,12))}
 else if(y===4){s=pick([6,7,9,25,1000]);a=s===1000?R(1,3)*1000+R(1,999)+(up?0:5000):s*(up?R(0,6):R(7,12))}
 else if(y===5){s=pick([2,3,5,1000,10000]);if(s<10)a=up?-s*R(3,4)+R(0,1):s*R(2,3)+R(0,1);else a=(up?R(1,3):R(7,9))*10000+R(1,99)*100}
 else{s=pick([.2,.25,.5,1.5,4,7,.05]);a=s>=4?(up?-s*R(3,4)+R(1,3):s*R(2,3)+R(1,3)):s*(up?R(1,8):R(9,14))}
 a=r3(a);const d=up?1:-1,vals=range(0,n).map(i=>r3(a+d*s*i)),small=s<=100&&Number.isInteger(s);
 const rows=vals.slice(1).map((v,i)=>{const p0=vals[i],ok=x=>x!==v&&x!==p0&&(y>=5||x>=0);
  const c=[v+s,p0-d*s,v-d*(s>1?1:s*2),v+(s>=100?s/10:s<1?s/2:1),v+(s>=100?-s/10:10),v+2,v+3*s].map(r3).filter(ok),w=[...new Set(c)].slice(0,4);
  return{v,opts:shuf([v,...shuf(w).slice(0,2)]),why:`${num(s)} ${up?'more':'less'} than ${num(p0)} is ${num(v)}.`}});
 return{start:a,rule:`Count ${up?'up':'down'} in ${s===1?'ones':small?s+'s':'steps of '+num(s)}.`,rows}}

/* the running total: whole numbers, or 24ths written as a simple fraction */
const total24=s=>{const w=Math.floor(s/24),n=s%24,g=[12,8,6,4,3,2,1].find(d=>n%d===0&&24%d===0);return[w||!n?String(w):'',n?`${n/g}/${24/g}`:''].filter(Boolean).join(' and ')};
/* fill it up: choose things that add to exactly the target */
const TWF=[[12,1,2],[8,1,3],[6,1,4],[4,1,6],[3,1,8],[2,1,12],[16,2,3],[18,3,4],[9,3,8],[15,5,8],[10,5,12]];
function fuelSet(y){
 const fr=y===6&&Math.random()<.5;let k,mk,div=1;
 if(y===0){k=2;mk=()=>R(1,5)}else if(y===1){k=2;mk=()=>R(2,10)}
 else if(y===2){k=pick([2,3]);mk=()=>pick([R(1,5)*10,R(3,29)])}
 else if(y===3){k=pick([2,3]);mk=()=>pick([R(1,4)*100,R(2,30)*10,R(3,39)*5])}
 else if(y===4){k=3;mk=()=>pick([R(1,30)*100,R(5,60)*50,R(1,3)*1000])}
 else if(y===5){k=3;div=100;mk=()=>pick([R(1,30)*10,R(5,60)*5,R(1,3)*100])}
 else{k=3;div=1000;mk=()=>pick([R(1,30)*50,R(5,60)*25,R(1,3)*500])}
 const N=y<2?4:6;let its,target,good;
 if(fr){const ok=[];for(let a=0;a<TWF.length;a++)for(let b=a+1;b<TWF.length;b++)for(let c=b;c<TWF.length;c++){const x=TWF[a][0]+TWF[b][0]+(c>b?TWF[c][0]:0);if(x===24)ok.push(c>b?[a,b,c]:[a,b])}
  good=pick(ok).map(i=>TWF[i]);target=24;const rest=shuf(TWF.filter(t=>!good.includes(t))).slice(0,N-good.length);
  its=shuf([...good,...rest]).map(t=>({v:t[0],h:F(t[1],t[2]),t:`${t[1]}/${t[2]}`}))}
 else{let g=0;do{good=range(1,k).map(mk);target=good.reduce((a,b)=>a+b,0);its=good.slice();let h=0;while(its.length<N&&h++<300){const x=mk();if(!its.includes(x)&&(x<target||h>200&&x!==target))its.push(x)}}while((new Set(its).size<N||its.includes(target))&&g++<500);
  its=shuf(its).map(v=>({v,h:fmt(v/div),t:fmt(v/div)}))}
 return{target,its,sum:s=>fr?total24(s):fmt(r3(s/div)),tt:fr?'1 whole':fmt(target/div),dots:y===0,k:good.length}}

/* detective doors: clues that rule numbers out until one is left */
const isP=n=>{if(n<2)return false;for(let i=2;i*i<=n;i++)if(n%i===0)return false;return true};
const fac=n=>{for(let i=2;i<n;i++)if(n%i===0)return i;return 0};
const CL={
 gt:k=>({t:`It is more than ${fmt(k)}.`,f:n=>n>k,y:n=>`${fmt(n)} is more than ${fmt(k)}.`,x:n=>`${fmt(n)} is not more than ${fmt(k)}.`}),
 lt:k=>({t:`It is less than ${fmt(k)}.`,f:n=>n<k,y:n=>`${fmt(n)} is less than ${fmt(k)}.`,x:n=>`${fmt(n)} is not less than ${fmt(k)}.`}),
 even:o=>({t:`It is ${o?'an odd':'an even'} number.`,f:n=>n%2===(o?1:0),y:n=>`${fmt(n)} is ${n%2?'odd':'even'}.`,x:n=>`${fmt(n)} is ${n%2?'odd':'even'}.`}),
 count:m=>({top:m===3?36:0,t:`You say it when you count up from zero in ${m}s.`,f:n=>n%m===0,y:n=>`You do say ${n} when you count in ${m}s.`,x:n=>`You skip ${n} when you count in ${m}s.`}),
 ones:d=>({t:`It has ${d} in the ones place.`,f:n=>n%10===d,y:n=>`${fmt(n)} has ${n%10} in the ones place.`,x:n=>`${fmt(n)} has ${n%10} in the ones place.`}),
 tens:d=>({t:`It has ${d} in the tens place.`,f:n=>Math.floor(n/10)%10===d,y:n=>`${fmt(n)} has ${Math.floor(n/10)%10} in the tens place.`,x:n=>`${fmt(n)} has ${Math.floor(n/10)%10} in the tens place.`}),
 mult:m=>({top:12*m,t:`It is in the ${m} times table.`,f:n=>n%m===0,y:n=>`${n/m} × ${m} = ${n}.`,x:n=>`${m} does not go into ${n} exactly.`}),
 round:k=>({t:`It rounds to ${k} to the nearest 10.`,f:n=>Math.floor(n/10+.5)*10===k,y:n=>`${n} rounds to ${Math.floor(n/10+.5)*10}.`,x:n=>`${n} rounds to ${Math.floor(n/10+.5)*10}.`}),
 prime:()=>({t:'It is a prime number.',f:isP,y:n=>`${n} is prime.`,x:n=>n<2?'1 is not prime.':`${fac(n)} × ${n/fac(n)} = ${n}, so it is not prime.`}),
 square:()=>({t:'It is a square number.',f:n=>Number.isInteger(Math.sqrt(n)),y:n=>`${Math.sqrt(n)} × ${Math.sqrt(n)} = ${n}, so it is square.`,x:n=>`${n} is not a square number.`}),
 factor:k=>({t:`It is a factor of ${k}.`,f:n=>k%n===0,y:n=>`${n} × ${k/n} = ${k}.`,x:n=>`${n} does not go into ${k} exactly.`}),
 digits:k=>({t:`Its digits add up to ${k}.`,f:n=>dsum(n)===k,y:n=>`The digits of ${n} add up to ${dsum(n)}.`,x:n=>`The digits of ${n} add up to ${dsum(n)}.`})};
const dsum=n=>String(n).split('').reduce((a,b)=>a+ +b,0);
const DOORY=[
 {r:[1,10],c:x=>[CL.gt(R(1,8)),CL.lt(R(3,10)),CL.gt(R(1,8)),CL.lt(R(3,10))]},
 {r:[1,30],c:x=>[CL.gt(R(2,25)),CL.lt(R(6,30)),CL.count(pick([2,5,10]))]},
 {r:[10,99],c:x=>[CL.gt(R(2,8)*10),CL.lt(R(3,9)*10),CL.even(x%2),CL.count(pick([5,10,3])),CL.ones(x%10),CL.tens(Math.floor(x/10))]},
 {r:[100,999],c:x=>[CL.gt(R(2,8)*100),CL.lt(R(3,9)*100),CL.even(x%2),CL.ones(x%10),CL.tens(Math.floor(x/10)%10),CL.count(50)]},
 {r:[12,144],m:1,c:x=>[CL.mult(pick([3,4,6,7,8,9,11,12])),CL.mult(pick([3,4,6,7,8,9])),CL.gt(R(3,11)*10),CL.lt(R(5,14)*10),CL.round(Math.floor(x/10+.5)*10),CL.even(x%2)]},
 {r:[2,100],c:x=>[CL.prime(),CL.square(),CL.factor(pick([24,36,48,60,72,100])),CL.mult(pick([3,4,6,7,8,9])),CL.even(x%2),CL.gt(R(1,8)*10),CL.lt(R(2,9)*10)]},
 {r:[2,144],m:1,c:x=>[CL.prime(),CL.square(),CL.factor(pick([48,60,72,90,96,120,144])),CL.mult(pick([6,7,8,9,12])),CL.digits(dsum(x)),CL.gt(R(1,12)*10),CL.lt(R(2,14)*10),CL.even(x%2)]}];
/* times table clues are only used when every number that fits is within 12 times */
function doorSet(y){const D=DOORY[y],N=y?6:4,C=y?3:2;
 for(let g=0;g<20000;g++){const s=new Set();while(s.size<N)s.add(R(...D.r));const all=shuf([...s]),x=pick(all);let live=all.slice();const cl=[],seen=new Set();
  for(let i=0;i<C;i++){const left=C-1-i,c=shuf(D.c(x)).find(c=>{if(!c.f(x)||seen.has(c.t)||c.top&&all.some(n=>n>c.top&&c.f(n)))return false;const k=live.filter(c.f).length;return k<live.length&&(left?k>left:k===1)});if(!c)break;seen.add(c.t);cl.push(c);live=live.filter(c.f)}
  if(cl.length===C&&live.length===1)return{all,x,cl}}
 return{all:[2,5,8,9],x:5,cl:[CL.gt(3),CL.lt(8)]}}

/* catch: tap the ones that fit the rule */
const pf=(n,d)=>({h:F(n,d),v:n/d,t:`${n}/${d}`});
function catchSet(y){
 const K=(rule,yes,no)=>({rule,make:m=>m?yes():no()});
 if(y===0){const n=R(3,9);const show=x=>({h:Math.random()<.5?String(x):`<span class="qs-dots">${'<i></i>'.repeat(x)}</span>`,why:`That is ${x}.`});
  return K(`Catch every ${n}.`,()=>show(n),()=>{let x;do x=R(Math.max(1,n-3),Math.min(10,n+3));while(x===n);return show(x)})}
 const sumK=(T,lo)=>{const it=(a,b)=>({h:`${a} + ${b}`,sm:T>20,why:`${a} + ${b} = ${a+b}.`});
  return K(`Catch the sums that make ${T}.`,()=>{const a=R(lo,T-lo);return it(a,T-a)},()=>{const a=R(lo,T-lo);let d;do d=pick([-3,-2,-1,1,2,3]);while(T-a+d<0);return it(a,T-a+d)})};
 const tab=(m,mx=12)=>K(`Catch the numbers in the ${m} times table.`,()=>{const k=R(1,mx);return{h:String(k*m),why:`${k} × ${m} = ${k*m}.`}},()=>{let x;do x=R(m+1,m*mx);while(x%m===0);return{h:String(x),why:`${m} does not go into ${x} exactly.`}});
 const eq=(n,d,ms,extra=[])=>{const nm={'1/2':'one half','1/4':'one quarter','3/4':'three quarters','1/5':'one fifth','2/5':'two fifths','1/3':'one third','2/3':'two thirds','1/10':'one tenth'}[n+'/'+d];
  const v=n/d,oth=[[1,2],[1,3],[2,3],[1,4],[3,4],[1,5],[2,5],[3,5],[3,8],[5,8],[2,9],[5,6],[3,10]].filter(([a,b])=>Math.abs(a/b-v)>1e-9);
  return K(`Catch everything equal to ${nm}.`,()=>{if(extra.length&&Math.random()<.45){const e=pick(extra);return{h:e,why:`${e} is equal to ${nm}.`}}const m=pick(ms);return{...pf(n*m,d*m),why:`${n*m}/${d*m} is equal to ${nm}.`}},
   ()=>{const[a,b]=pick(oth);if(extra.length&&Math.random()<.45&&100*a%b===0){const h=Math.random()<.5?100*a/b+'%':String(r3(a/b));return{h,why:`${h} is not equal to ${nm}.`}}const m=R(1,3);return{...pf(a*m,b*m),why:`${a*m}/${b*m} is not equal to ${nm}.`}})};
 const parity=()=>{const o=Math.random()<.5,it=x=>({h:String(x),why:`${x} is ${x%2?'odd':'even'}.`});return K(`Catch the ${o?'odd':'even'} numbers.`,()=>it(2*R(1,24)+(o?1:0)),()=>it(2*R(1,24)+(o?0:1)))};
 const prod=T=>{const fs=range(2,12).filter(a=>T%a===0&&T/a<=12);return K(`Catch the times facts that make ${T}.`,()=>{const a=pick(fs);return{h:`${a} × ${T/a}`,why:`${a} × ${T/a} = ${T}.`}},()=>{let a,b;do{a=R(2,12);b=R(2,12)}while(a*b===T||Math.abs(a*b-T)>20);return{h:`${a} × ${b}`,why:`${a} × ${b} = ${a*b}.`}})};
 const primes=mx=>K('Catch the prime numbers.',()=>{let x;do x=R(2,mx);while(!isP(x));return{h:String(x),why:`${x} is prime.`}},()=>{let x;do x=R(4,mx);while(isP(x));return{h:String(x),why:CL.prime().x(x)}});
 const squares=()=>K('Catch the square numbers.',()=>{const a=R(1,12);return{h:String(a*a),why:`${a} × ${a} = ${a*a}.`}},()=>{let x;do x=R(2,140);while(Number.isInteger(Math.sqrt(x)));return{h:String(x),why:`${x} is not a square number.`}});
 const order=()=>{const T=R(14,30),mk=()=>{const a=R(1,12),b=R(2,6),c=R(2,6),k=R(0,2);return k===0?[`${a} + ${b} × ${c}`,a+b*c]:k===1?[`(${a} + ${b}) × ${c}`,(a+b)*c]:[`${b} × ${c} − ${a}`,b*c-a]};
  const f=ok=>()=>{for(let i=0;i<5000;i++){const[h,v]=mk();if(ok?v===T:v!==T&&v>0&&Math.abs(v-T)<14)return{h,sm:1,why:`${h} = ${v}.`}}return ok?{h:`${T-6} + 2 × 3`,sm:1,why:`${T-6} + 2 × 3 = ${T}.`}:{h:`${T} + 2 × 3`,sm:1,why:`${T} + 2 × 3 = ${T+6}.`}};return K(`Catch the sums that make ${T}.`,f(true),f(false))};
 return pick([
  [()=>sumK(10,0),()=>sumK(pick([6,7,8,9]),0),()=>tab(10,10)],
  [parity,()=>sumK(20,1),()=>tab(5),()=>tab(2)],
  [()=>tab(3),()=>tab(4),()=>tab(8),()=>sumK(100,11)],
  [()=>tab(pick([6,7,9])),()=>prod(pick([12,24,36,48,60,72])),()=>eq(1,2,range(2,8)),()=>eq(1,4,range(2,5))],
  [()=>primes(50),squares,()=>eq(1,2,range(2,9),['0.5','50%']),()=>eq(1,4,range(2,6),['0.25','25%'])],
  [()=>primes(80),order,()=>eq(3,4,range(2,8),['0.75','75%']),()=>eq(2,5,range(2,8),['0.4','40%']),()=>eq(1,5,range(2,9),['0.2','20%'])]][y-1])()}

/* maps: x runs right and y runs up, like real coordinates */
const steps=(n,w)=>`${n} ${w}`;
function digSet(y){
 if(y<=3){const N=[5,5,6,7][y],W=y===3?{r:'east',l:'west',u:'north',d:'south'}:{r:'right',l:'left',u:'up',d:'down'};
  for(;;){const s=[R(0,N-1),R(0,N-1)],legs=[];let p=s.slice(),path=[s.slice()];const n=[1,2,3,2][y],dirs=y<2?'rulud':'rlud';let last='';
   for(let i=0;i<n;i++){const d=pick(dirs.split('')),k=R(1,y===0?3:4);if((d==='r'||d==='l')===(last==='r'||last==='l')&&last)break;last=d;const q=[p[0]+(d==='r'?k:d==='l'?-k:0),p[1]+(d==='u'?k:d==='d'?-k:0)];if(q[0]<0||q[1]<0||q[0]>=N||q[1]>=N)break;p=q;path.push(q);legs.push(steps(k,W[d]))}
   if(legs.length!==n||(p[0]===s[0]&&p[1]===s[1]))continue;
   return{N,lo:0,cell:true,start:s,goal:p,path,W,clue:`Move ${legs.length>1?legs.slice(0,-1).join(', ')+' and '+legs[legs.length-1]:legs[0]}.`,why:'Start at your climber and count one square for each step.'}}}
 const f=p=>`(${fmtS(p[0])}, ${fmtS(p[1])})`;
 if(y===4){let g;do g=[R(1,7),R(1,7)];while(g[0]===g[1]);return{N:9,lo:0,goal:g,clue:`Find the point ${f(g)}.`,why:'The first number goes across. The second number goes up.'}}
 const neg=y===6,lo=neg?-5:0,hi=neg?5:8;
 for(;;){const a=[R(lo,hi),R(lo,hi)];if(neg&&Math.random()<.4){if(!a[0]||!a[1])continue;const ax=Math.random()<.5,g=ax?[a[0],-a[1]]:[-a[0],a[1]];
   return{N:hi-lo+1,lo,goal:g,path:[a,g],clue:`Start at ${f(a)}. Reflect it in the ${ax?'x':'y'}-axis.`,why:ax?'The x-axis is the mirror. Across stays the same, and up becomes down.':'The y-axis is the mirror. Up stays the same, and left becomes right.'}}
  const dx=pick([-4,-3,-2,2,3,4]),dy=pick([-4,-3,-2,2,3,4]),g=[a[0]+dx,a[1]+dy];if(g.some(v=>v<lo||v>hi))continue;
  return{N:hi-lo+1,lo,goal:g,path:[a,[g[0],a[1]],g],clue:`Start at ${f(a)}. Move ${Math.abs(dx)} ${dx>0?'right':'left'} and ${Math.abs(dy)} ${dy>0?'up':'down'}.`,why:'Find the start point first: across, then up. Then count the steps.'}}}

/* boss questions come from the camps of the child's own year, with a few from the year before */
function bossQs(y){const lv=yy=>Object.keys(M.TOP).filter(t=>t!=='kor'&&t!=='mix').flatMap(t=>M.TOP[t].L.map((l,i)=>({t,i,y:l[1],s:l[2]}))).filter(l=>l.y===yy&&l.s<=30);
 const now=lv(y),old=y?lv(y-1):now;let lastT='',lastK='';
 return()=>{for(let g=0;;g++){const l=pick(Math.random()<.72?now:old);if(l.t===lastT&&g<30)continue;const q=M.genQ(l.t,l.i);if(q.key===lastK&&g<60)continue;lastT=l.t;lastK=q.key;return{q,s:l.s}}}}

/* ---------- shared screen parts ---------- */
const bar=(title,extra='')=>{const p=M.P();return`<div class="qtop"><button class="ico" id="qsx" aria-label="Leave">${M.I.x}</button><div class="qtitle">${esc(title)}</div>${extra}<span class="chip">${M.I.coin}<b id="coins">${p.coins}</b></span></div>`};
const note=(t,c)=>{const n=$('#qsn');if(!n)return;n.className='qs-note '+(c||'');n.innerHTML=t};
const hero=()=>{const p=M.P();return M.avH(p.avatar)};
const petE=()=>{const p=M.P(),x=p.pet&&M.PETS.find(z=>z.id===p.pet);return x?x.e:''};
const setPips=(n,of)=>{const e=$('#qsp');if(e)e.innerHTML=many(of,i=>`<i class="${i<n?'on':''}"></i>`)};
let cur=null;/* the quest being played: {q,i,miss} */
function miss(){cur.miss++;M.snd('bad')}
const NEAR=['Not quite.','Nearly!','Good try!'];
const GOOD=['Well done!','Brilliant!','Super!','You got it!','Amazing!','Fantastic!','Spot on!'];
function good(n=2){M.snd('ok');M.addCoins(n);M.save()}
function setRule(t,top=''){const e=$('#qsr');if(e)e.innerHTML=(top?`<small style="display:block;color:var(--mute)">${top}</small>`:'')+t;cur.say=t;talk(t)}
function frame(sc,inner,first){
 M.show(`<div class="scr quiz qs-game" style="--tc:${cur.q.c};--qc:${cur.q.c};--qc2:${cur.q.c2}">${bar(sc.n)}
 <div class="qs-rule"><button class="qs-say" id="qss" aria-label="Read it out loud">${M.I.spk}</button><span id="qsr">${first||''}</span><div class="qs-pips" id="qsp"></div></div>
 <div class="qs-stage" id="qst">${BG[cur.q.id]()}${inner}</div><div class="qs-note" id="qsn" role="status">${sc.s}</div></div>`);
 $('#qsx').onclick=leave;$('#qss').onclick=()=>M.speak(cur.say||sc.s)}
function leave(){M.modal('<h3>Stop the quest?</h3><p>You can come back and carry on from this part of the map.</p>',[{t:'Keep playing',c:'go'},{t:'Stop',c:'red',f:()=>{const q=cur.q;stop();map(q)}}])}

/* ---------- mini-games: each one resolves when it is finished ---------- */
const GAMES={
 stones:sc=>new Promise(done=>{
  const y=level(),S=stepSet(y),XS=[20,50,80],n=S.rows.length;let at=0,busy=false;
  const rows=S.rows.map((r,i)=>r.opts.map((v,k)=>`<button class="qs-stone qs-far" data-r="${i}" data-k="${k}" style="left:${XS[k]}%;bottom:${(i+1)*32+5}%">?</button>`).join('')).join('');
  frame(sc,`<div class="qs-world" id="qsw"><div class="qs-stone qs-on" style="left:50%;bottom:5%">${num(S.start)}</div>${rows}<div class="qs-stone qs-end" style="left:50%;bottom:${(n+1)*32+5}%">🏁</div><div class="qs-hero" id="qsh" style="left:50%;bottom:21%">${hero()}</div></div>`);
  setRule(S.rule);setPips(0,n);
  const w=$('#qsw'),h=$('#qsh'),row=i=>[...w.querySelectorAll(`[data-r="${i}"]`)];
  const light=()=>{row(at).forEach(b=>{b.textContent=num(S.rows[at].opts[+b.dataset.k]);b.classList.remove('qs-far')})};light();
  w.onclick=async e=>{const b=e.target.closest('.qs-stone[data-r]');if(!b||busy||+b.dataset.r!==at)return;const r=S.rows[at],v=r.opts[+b.dataset.k];
   if(v!==r.v){miss();b.classList.add('qs-gone');const c=pick(NEAR);note(`<span><b>${c}</b> That stone sank. ${S.rule}</span>`,'bad');cheerWhy(c,S.rule);return}
   busy=true;good();b.classList.add('qs-on');row(at).forEach(x=>{if(x!==b)x.classList.add('qs-gone')});h.style.left=XS[+b.dataset.k]+'%';h.style.bottom=(at+1)*32+21+'%';const c=pick(GOOD);note(`<span><b>${c}</b> ${r.why}</span>`,'good');cheer(c);at++;setPips(at,n);
   await wait(560);w.style.transform=`translateY(${at*32}%)`;
   if(at<n){await wait(450);light();busy=false}
   else{await wait(500);h.style.left='50%';h.style.bottom=(n+1)*32+21+'%';await wait(900);done()}}}),

 fuel:async sc=>{const N=3,y=level();
  for(let k=0;k<N;k++){const S=fuelSet(y),on=new Set();
   frame(sc,`<div class="qs-fuel"><div class="qs-tankw"><b>${S.tt}</b><div class="qs-tank" id="qsk"><i></i><span>${sc.tank}</span></div></div><div class="qs-items" id="qsi">${S.its.map((t,i)=>`<button class="qs-item" data-i="${i}">${S.dots?`<span class="qs-dots">${'<i></i>'.repeat(t.v)}</span>`:`<small>${sc.item}</small>`}${t.h}</button>`).join('')}</div></div>`);
   setPips(k,N);setRule(S.tt==='1 whole'?`${sc.v}. Choose fractions that make one whole.`:`${sc.v}. Choose numbers that make exactly ${S.tt}.`);
   await new Promise(ok=>{let over=0,end=false;const tk=$('#qsk'),bar=tk.querySelector('i');
    $('#qsi').onclick=async e=>{const b=e.target.closest('.qs-item');if(!b||end)return;const i=+b.dataset.i;on.has(i)?on.delete(i):on.add(i);b.classList.toggle('on',on.has(i));M.snd('coin');
     const s=[...on].reduce((a,j)=>a+S.its[j].v,0),f=s/S.target;bar.style.height=Math.min(100,f*100)+'%';tk.classList.toggle('qs-over',f>1);
     const sum=[...on].map(j=>S.its[j].t).join(' + '),sofar=y>=3&&on.size?`${on.size>1?sum+' = ':'So far: '}${S.sum(s)}. You need ${S.tt}.`:'';
     if(s===S.target){end=true;tk.classList.add('qs-full');good(3);const c=pick(GOOD);note(`<span><b>${c}</b> ${sum} = ${S.tt==='1 whole'?1:S.tt}.</span>`,'good');cheer(c);const g=tk.querySelector('span');g.textContent=sc.go;g.style.transform=sc.go==='🚀'?'translateY(-160%)':'scale(1.35)';setPips(k+1,N);await wait(2100);ok()}
     else if(f>1){if(++over%3===0)cur.miss++;M.snd('bad');note(`<span><b>Not quite.</b> ${sofar} Too much! Tap one to take it out.</span>`,'bad');cheerWhy('Not quite.','Too much! Tap one to take it out.')}
     else note(on.size?sofar||'Not full yet. Add some more.':sc.s)}})}},

 doors:async sc=>{const N=2,y=level(),em=sc.d||'🕳️';
  for(let k=0;k<N;k++){const S=doorSet(y);let c=0,open=new Set(S.all),end=false;
   frame(sc,`<div class="qs-doors${S.all.length===4?' qs-four':''}" id="qsd">${S.all.map(v=>`<button class="qs-door" data-v="${v}"><em>${em}</em><b>${fmt(v)}</b></button>`).join('')}</div>`);
   const ask=()=>{setRule(S.cl[c].t,`Clue ${c+1} of ${S.cl.length}`);note('<span>Tap every one that does <b>not</b> fit the clue, to close it.</span>')};
   setPips(k,N);ask();
   await new Promise(ok=>{let busy=false;$('#qsd').onclick=async e=>{const b=e.target.closest('.qs-door');if(!b||busy||end)return;const v=+b.dataset.v,cl=S.cl[c];
    if(cl.f(v)){miss();b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');const c=pick(NEAR),t=`${cl.y(v)} It fits the clue, so keep it open.`;note(`<span><b>${c}</b> ${t}</span>`,'bad');cheerWhy(c,t);return}
    open.delete(v);b.classList.add('qs-shut');M.snd('ok');const g=pick(GOOD);note(`<span><b>${g}</b> ${cl.x(v)}</span>`,'good');cheerWhy(g,cl.x(v));
    if([...open].some(n=>!cl.f(n)))return;
    busy=true;good();await wait(M.P().read?3400:1300);
    if(++c<S.cl.length){ask();busy=false}
    else{end=true;const w=$(`#qsd [data-v="${S.x}"]`);w.classList.add('qs-win');w.querySelector('em').textContent='✨';M.snd('win');note(`<span><b>You found it!</b> Only ${fmt(S.x)} fits every clue.</span>`,'good');cheerWhy('You found it!',`Only ${S.x} fits every clue.`);setPips(k+1,N);await wait(2500);ok()}}})}},

 catch:sc=>new Promise(done=>{const y=level(),S=catchSet(y),N=y===0?6:8;let got=0,end=false,hold=0;const items=[];
  frame(sc,`<div class="qs-count" id="qsc">0 / ${N}</div>`);setRule(S.rule);setPips(0,0);
  const st=$('#qst'),slow=M.reduce;let W=st.clientWidth,H=st.clientHeight,t0=performance.now(),next=0,since=0,raf=0,seen=[];
  const size=innerWidth<=480?80:92,lanes=()=>Math.max(3,Math.min(6,Math.floor(W/(size+18))));
  const add=(lane,py)=>{const need=since>=2||items.filter(x=>x.m).length===0,m=need||Math.random()<.5;since=m?0:since+1;let q,g=0;do q=S.make(m);while(items.some(x=>x.q.h===q.h)&&g++<12);
   const b=document.createElement('button');b.className='qs-fall'+(q.sm?' qs-sm':'');b.innerHTML=q.h;const it={b,q,m,lane,x:(lane+.5)*W/lanes()-size/2,y:py==null?-size:py,w:Math.random()*6};st.appendChild(b);items.push(it);place(it);
   b.onpointerdown=e=>{e.preventDefault();hit(it)};b.onclick=()=>hit(it);return it};
  const place=i=>{i.b.style.transform=`translate(${(i.x+(slow?0:Math.sin(i.w)*8)).toFixed(1)}px,${i.y.toFixed(1)}px)`};
  const drop=i=>{i.b.remove();const k=items.indexOf(i);if(k>=0)items.splice(k,1)};
  const hit=async i=>{if(end||i.hit)return;i.hit=true;
   if(i.m){got++;i.b.classList.add('qs-ok');good(1);const c=pick(GOOD);note(`<span><b>${c}</b> ${i.q.why}</span>`,'good');cheer(c);$('#qsc').textContent=got+' / '+N;if(got>=N){end=true;await wait(1300);done();return}}
   else{miss();i.b.classList.add('qs-no');hold=performance.now()+900;const c=pick(NEAR);note(`<span><b>${c}</b> ${i.q.why} ${S.rule}</span>`,'bad');cheerWhy(c,i.q.why)}
   await wait(i.m?320:900);const{lane,y:yy}=i;drop(i);if(slow)add(lane,yy)};
  cleanup=()=>{end=true;cancelAnimationFrame(raf)};
  if(slow){const n=lanes(),r=Math.max(2,Math.floor(H/(size+16)));for(let a=0;a<n;a++)for(let b=0;b<Math.min(r,2);b++)add(a,20+b*(size+24));return}
  const speed=H/([10,9.5,9,8.5,8.5,8.5,9][y]),gap=[1500,1400,1250,1150,1150,1150,1250][y];
  const step=t=>{if(!st.isConnected||end)return;const dt=Math.min(50,t-t0);t0=t;const paused=t<hold||!$('#modal').hidden;
   if(!paused){W=st.clientWidth;H=st.clientHeight;next-=dt;if(next<=0){next=gap;const n=lanes(),free=range(0,n-1).filter(l=>!seen.includes(l)),l=pick(free.length?free:range(0,n-1));seen.push(l);if(seen.length>Math.min(2,n-2))seen.shift();add(l)}
    items.slice().forEach(i=>{if(i.hit)return;i.y+=speed*dt/1000;i.w+=dt/700;if(i.y>H)drop(i);else place(i)})}
   raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)}),

 dig:async sc=>{const N=4,y=level(),G=cur.q.id==='space'?['🪐','☄️','👽','🕳️']:cur.q.id==='sea'?['🐠','⚓','🦪','🫧']:['🌴','🪨','💰','🕳️'];
  for(let k=0;k<N;k++){const S=digSet(y),n=S.N,U=60,pad=S.cell?14:44,sz=(S.cell?n:n-1)*U+pad*2,X=v=>pad+(v-S.lo)*U,Y=v=>S.cell?pad+(n-1-v)*U:pad+(n-1-(v-S.lo))*U;let g='';
   if(S.cell){for(let a=0;a<n;a++)for(let b=0;b<n;b++)g+=`<g class="qs-cell" data-p="${a},${b}" tabindex="0" role="button" aria-label="Square ${a+1} across, ${b+1} up"><rect class="qs-cb" x="${X(a)+2}" y="${Y(b)+2}" width="${U-4}" height="${U-4}" rx="10" fill="${(a+b)%2?'#fff4d6':'#ffe8b0'}" stroke="#c79a4b" stroke-width="2"/></g>`;
    const free=shuf(range(0,n*n-1).map(i=>[i%n,Math.floor(i/n)]).filter(p=>!(p[0]===S.start[0]&&p[1]===S.start[1]))).slice(0,y===0?3:5);
    g+=free.map((p,i)=>`<text x="${X(p[0])+30}" y="${Y(p[1])+42}" font-size="30" text-anchor="middle" opacity=".55" pointer-events="none">${G[i%2]}</text>`).join('')}
   else{const lab=(x,yy,t)=>`<text x="${x}" y="${yy}" font-size="19" font-weight="700" fill="#5a3a12" text-anchor="middle" pointer-events="none">${t}</text>`,z=S.lo<0;g+=`<rect x="4" y="4" width="${sz-8}" height="${sz-8}" rx="22" fill="#fff4d6" stroke="#c79a4b" stroke-width="4"/>`;
    for(let v=S.lo;v<S.lo+n;v++){const ax=v===0;g+=`<path d="M${X(v)} ${Y(S.lo)}V${Y(S.lo+n-1)}M${X(S.lo)} ${Y(v)}H${X(S.lo+n-1)}" stroke="${ax?'#5a3a12':'#dcb870'}" stroke-width="${ax?4:2}"/>`}
    for(let v=S.lo;v<S.lo+n;v++){if(z&&v===0)continue;g+=lab(X(v),Y(0)+(z?21:28),fmtS(v))+lab(X(0)-(z?17:22),Y(v)+7,fmtS(v))}
    if(z)g+=lab(X(5)+26,Y(0)+7,'x')+lab(X(0),Y(5)-14,'y');
    for(let a=S.lo;a<S.lo+n;a++)for(let b=S.lo;b<S.lo+n;b++)g+=`<g class="qs-cell" data-p="${a},${b}" tabindex="0" role="button" aria-label="Point ${a}, ${b}"><rect x="${X(a)-30}" y="${Y(b)-30}" width="60" height="60" fill="transparent"/><circle class="qs-cb" cx="${X(a)}" cy="${Y(b)}" r="13" fill="transparent"/></g>`}
   const mid=p=>S.cell?[X(p[0])+30,Y(p[1])+30]:[X(p[0]),Y(p[1])],av=M.P().avatar,bot=/^bot:/.test(av);
   frame(sc,`<div class="qs-dig"><svg viewBox="0 0 ${sz} ${sz}" id="qsg">${g}<g id="qsm" pointer-events="none"></g>${S.start?(([a,b])=>`<circle cx="${a}" cy="${b}" r="27" fill="#ffd84d" stroke="#e0a100" stroke-width="4" pointer-events="none"/>${bot?`<svg x="${a-22}" y="${b-22}" width="44" height="44" viewBox="0 0 100 100" pointer-events="none">${(hero().match(/<svg[^>]*>([\s\S]*)<\/svg>/)||['',''])[1]}</svg>`:`<text x="${a}" y="${b+13}" font-size="36" text-anchor="middle" pointer-events="none">${av}</text>`}`)(mid(S.start)):''}${y===3?`<g pointer-events="none" font-size="17" font-weight="700" text-anchor="middle" fill="#fff" stroke="#1a2340" stroke-width="4" paint-order="stroke"><text x="${sz/2}" y="15">N</text><text x="${sz/2}" y="${sz-2}">S</text><text x="9" y="${sz/2+6}">W</text><text x="${sz-9}" y="${sz/2+6}">E</text></g>`:''}</svg></div>`);
   setPips(k,N);setRule(S.clue);
   await new Promise(ok=>{let tries=0,end=false;const svg=$('#qsg'),mk=$('#qsm'),put=(p,e)=>{const[a,b]=mid(p);mk.innerHTML+=`<text x="${a}" y="${b+13}" font-size="38" text-anchor="middle">${e}</text>`};
    const go=async e=>{const c=e.target.closest('.qs-cell');if(!c||end)return;const p=c.dataset.p.split(',').map(Number);
     if(p[0]===S.goal[0]&&p[1]===S.goal[1]){end=true;good(3);mk.innerHTML='';put(p,k===N-1?G[2]:'⭐');const w=pick(GOOD);cheer(w);note(`<span><b>${w}</b> ${S.cell?S.clue.replace(/^Move/,'You moved'):`This point is (${fmtS(p[0])}, ${fmtS(p[1])}).`}</span>`,'good');setPips(k+1,N);await wait(1700);ok();return}
     if(S.cell&&p[0]===S.start[0]&&p[1]===S.start[1])return note('That is where you start. Now follow the clue.');
     miss();tries++;put(p,G[3]);const w=pick(NEAR);if(!S.cell)note(`<span><b>${w}</b> You picked (${fmtS(p[0])}, ${fmtS(p[1])}). ${S.why}</span>`,'bad');else note(`<span><b>${w}</b> Nothing here. ${S.why}</span>`,'bad');cheerWhy(w,S.why);
     if(tries>=2){const pts=(S.path||[[0,0],[S.goal[0],0],S.goal]).map(mid);mk.innerHTML=`<path d="M${pts.map(q=>q.join(' ')).join('L')}" fill="none" stroke="#e03131" stroke-width="7" stroke-dasharray="4 14" stroke-linecap="round"/>`+(([a,b])=>`<circle cx="${a}" cy="${b}" r="22" fill="none" stroke="#e03131" stroke-width="6"/>`)(mid(S.goal));note(`<span><b>${w}</b> Follow the red line, then tap the end of it. ${S.why}</span>`,'bad')}};
    svg.onclick=go;svg.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go(e)}}})}},

 boss:sc=>new Promise(done=>{const y=level(),Q=cur.q,FULL=y===0?8:10,nextQ=bossQs(y);let hp=FULL,hearts=3,pow=0,q,s,inp='',tries=0,lock=false,t0=0;
  M.show(`<div class="scr quiz qs-game qs-bossg" style="--tc:${Q.c}">${bar(Q.boss)}<div class="qs-bgrid"><div class="qs-fight" id="qsf">${BG[Q.id]()}<div class="qs-hearts" id="qsl"></div><div class="qs-pow" id="qsw"></div><div class="qs-hp"><i id="qsb" style="width:100%"></i><b>${esc(Q.boss)}</b></div><div class="qs-hero">${hero()}<small>${petE()}</small></div>${bossSVG(Q.id)}</div>
  <div class="qs-side"><div class="qcard" id="qcard"><button class="say" id="qss" aria-label="Read the question out loud">${M.I.spk}</button><div class="qp" id="qsqp"></div><div class="qtext" id="qsqt"></div><div class="msg" id="qsm2" role="status"></div></div><div class="help" id="qshelp" hidden></div><div class="pad" id="qspad"></div></div></div></div>`);
  $('#qsx').onclick=leave;$('#qss').onclick=()=>M.speak(M.sayText(q));
  const bs=$('#qsf .qs-boss'),msg=(t,c)=>{const m=$('#qsm2');m.innerHTML=t;m.className='msg '+(c||'')};
  const hud=()=>{$('#qsl').textContent='❤️'.repeat(hearts)+'🤍'.repeat(3-hearts);$('#qsw').innerHTML=many(3,i=>`<i class="${i<pow?'on':''}"></i>`);$('#qsb').style.width=hp/FULL*100+'%'};
  const draw=st=>{const t=$('#qsqt'),c=$('#qcard');t.innerHTML=M.qHTML(q,inp,st);const len=Math.max(6,t.textContent.replace(/\s+/g,' ').trim().length+2);t.style.fontSize=Math.max(24,Math.min(innerWidth<=480?(q.p?38:54):q.p?54:74,(c.clientWidth-(innerWidth<=480?84:q.p?40:124))/(len*.6)))+'px'};
  const pad=()=>{const P=$('#qspad');if(q.ch){P.className='pad pick';P.innerHTML=q.ch.map((c,i)=>`<button class="k ch" data-k="p${i}">${c}</button>`).join('');return}
   P.className='pad';const ex=M.needR(q)?'r':q.dec?'.':q.neg?'-':'C';P.innerHTML=range(1,9).map(n=>`<button class="k" data-k="${n}">${n}</button>`).join('')+`<button class="k sm" data-k="${ex}" aria-label="${{C:'Clear',r:'Remainder','.':'Decimal point','-':'Minus'}[ex]}">${ex==='-'?'−':ex==='C'?'Clear':ex}</button><button class="k" data-k="0">0</button><button class="k" data-k="del" aria-label="Delete">${M.I.del}</button><button class="k go qs-throw" data-k="ok">Throw!</button>`};
  const shoot=async(e,back,mega)=>{const x=document.createElement('div');x.className='qs-shot'+(back?' qs-back':'')+(mega?' qs-mega':'');x.textContent=e;$('#qsf').appendChild(x);await wait(M.reduce?80:480);x.remove()};
  const ask=()=>{const n=nextQ();q=n.q;s=n.s;inp='';tries=0;lock=false;t0=performance.now();$('#qsqp').innerHTML=q.p||'';$('#qcard').classList.toggle('qs-bare',!q.p);$('#qshelp').hidden=true;$('#qshelp').innerHTML='';msg('');pad();draw();if(q.p)fit();app.scrollTop=0;talk(M.sayText(q))};
  /* on a short screen, shrink a tall picture until the last key is in view */
  const fit=()=>{const e=$('#qsqp'),P=$('#qspad');e.style.zoom='';for(let z=.92;z>=.5&&P.getBoundingClientRect().bottom+app.scrollTop>innerHeight-4;z-=.07)e.style.zoom=z};
  const tq=()=>(performance.now()-t0)/1000;
  const submit=async()=>{if(inp===''||lock)return;const p=M.P();lock=true;const ok=M.check(q,inp);
   if(ok){draw('ok');if(q.ch){const b=$(`#qspad [data-k="p${inp}"]`);b&&b.classList.add('yes')}$('#qshelp').hidden=true;let hit=1;
    if(tries===0){p.streak++;p.bestStreak=Math.max(p.bestStreak,p.streak);M.fixTricky(q);M.stat(q,true,tq());pow++;if(pow>=3){hit=2;pow=0}}
    good(tries?1:2);const w=tries?'You got it!':pick(GOOD);msg(w+(hit>1?' Mega throw, double hit!':' Direct hit!'),'good');cheer(w);hp=Math.max(0,hp-hit);
    await shoot(Q.shot,false,hit>1);bs.classList.add('qs-hit');M.snd('coin');hud();await wait(480);bs.classList.remove('qs-hit');
    if(hp<=0){bs.classList.add('qs-calm');M.snd('win');msg(`${esc(Q.boss)} gives up!`,'good');await wait(1500);done();return}
    await wait(300);ask();return}
   cur.miss++;pow=0;p.streak=0;M.snd('bad');if(q.ch){const b=$(`#qspad [data-k="p${inp}"]`);b&&b.classList.add('no')}
   if(tries===0){tries=1;M.addTricky(q);M.stat(q,false,tq());M.save();draw('bad');msg('Not quite. Here is a clue.','bad');cheer('Not quite. Here is a clue.');await shoot(Q.bad,true);hearts--;hud();
    if(hearts<=0){hp=Math.min(FULL,hp+1);await wait(300);hearts=3;hud();msg('Not quite. Here is a clue, and three fresh hearts!','bad')}
    inp='';draw();const h=$('#qshelp');h.innerHTML=M.help(q,false);h.hidden=false;lock=false;return}
   inp=M.revealStr(q);draw('bad');if(q.ch){const b=$(`#qspad [data-k="p${q.ans}"]`);b&&b.classList.add('yes')}msg("Good try! Let's see how it works.",'bad');cheer("Good try! Let's see how it works.");
   const h=$('#qshelp');h.innerHTML=`<div class="ht">The answer is ${M.ansHTML(q)}</div>${M.whyBox(q)}${M.help(q,true)}<button class="btn go" id="qsok">Got it</button>`;h.hidden=false;$('#qspad').innerHTML='';$('#qsok').onclick=ask;h.scrollIntoView({block:'nearest'})};
  padKey=k=>{if(lock||!k)return;if(k==='ok')return submit();if(q.ch){if(/^p\d$/.test(k)&&+k[1]<q.ch.length){inp=k[1];submit()}return}
   if(k==='del')inp=inp.slice(0,-1);else if(k==='C')inp='';else{if(inp.length>=8)return;if(k==='.'&&(!q.dec||inp.includes('.')))return;if(k==='r'&&(!M.needR(q)||!inp||inp.includes('r')))return;if(k==='-'&&(!q.neg||inp))return;if(!/^[\d.r-]$/.test(k))return;inp+=k}draw()};
  $('#qspad').onclick=e=>{const b=e.target.closest('button');if(b)padKey(b.dataset.k)};
  hud();ask()})};

addEventListener('keydown',e=>{if(!padKey||!$('#modal').hidden||!$('#qspad'))return;const g=$('#qsok');if(e.key==='Enter'){e.preventDefault();return g?g.click():padKey('ok')}
 if(e.key==='Backspace'){e.preventDefault();return padKey('del')}if($('#qspad').classList.contains('pick')){if(/^[1-4]$/.test(e.key))padKey('p'+(e.key-1));return}if(/^[\d.r-]$/.test(e.key))padKey(e.key)});

/* ---------- playing a quest ---------- */
async function play(q,i){stop();const s=store(),a=s.at[q.id]||{i:0,miss:0};if(i==null)i=a.i;cur={q,i,miss:a.miss||0};const sc=q.sc[i];
 talk(sc.s);
 M.modal(`<div style="font-size:64px;line-height:1">${sc.g==='boss'?bossSVG(q.id).replace('<svg ','<svg width="150" height="150" '):sc.e}</div><h3>${esc(sc.n)}</h3><p>${sc.s}</p>`,[{t:'Go!',c:'go',f:async()=>{const r=run;await GAMES[sc.g](sc);if(r!==run)return;cleanup&&cleanup();cleanup=null;after()}},{t:'Not yet',c:'alt',f:()=>map(q)}])}
function after(){const{q,i,miss}=cur,s=store();padKey=null;
 if(i<q.sc.length-1){s.at[q.id]={i:i+1,miss};M.addCoins(5);M.save();M.snd('win');map(q,true);return}
 win()}
function win(){const{q,miss}=cur,s=store(),p=M.P(),d=s.done[q.id],first=!d,st=miss<=2?3:miss<=7?2:1,bonus=first?30:10;
 const all0=QUESTS.every(x=>s.done[x.id]);s.done[q.id]={st:Math.max(st,d?d.st:0),n:(d?d.n:0)+1,y:Math.max(level(),d?d.y||0:0),at:Date.now()};delete s.at[q.id];M.addCoins(bonus);M.markDay(p);M.save();stop();
 const all=!all0&&QUESTS.every(x=>s.done[x.id]),k=QUESTS.indexOf(q),nx=QUESTS[k+1];
 M.show(`<div class="scr" style="--tc:${q.c}"><div class="card qs-end"><div class="qs-story" style="width:100%">${BG[q.id]()}<div class="qs-hero">${hero()}</div>${bossSVG(q.id,'qs-calm')}</div><h2>Quest complete!</h2><p style="font-size:20px;font-weight:500">${q.end}</p>
 <div class="qs-treasure">${q.prize[0]}</div><b style="font-size:22px">${first?'New treasure: ':''}${q.prize[1]}</b><div class="bigstars">${[0,1,2].map(z=>`<span class="${z<st?'on':''}" style="animation-delay:${.3+z*.25}s">${M.star(z<st)}</span>`).join('').replace(/class="i"/g,'')}</div>
 <p class="small">${st===3?'Only a slip or two. Superb!':'Fewer slips earn more stars. Every try helps your brain grow!'} You also won ${bonus} coins.</p>${all?'<h3>🏅 You finished all six quests! You are a Quest Champion!</h3>':''}
 <div class="rbtns">${nx&&!s.done[nx.id]?`<button class="btn go" id="qsnx">Next quest: ${esc(nx.n)}</button>`:''}<button class="btn alt" id="qsagain">Play again</button><button class="btn alt" id="qshome">All quests</button></div></div></div>`);
 M.snd('win');M.confetti();talk(q.end);
 const n=$('#qsnx');n&&(n.onclick=()=>map(nx));$('#qsagain').onclick=()=>map(q);$('#qshome').onclick=open}

/* the path across one quest */
const STOPS=[[13,76],[37,56],[60,72],[84,42]];
function map(q,moved){stop();const s=store(),a=s.at[q.id]||{i:0},i=a.i,p=M.P();
 M.show(`<div class="scr" style="--tc:${q.c}"><div class="bar"><button class="ico" id="qsx" aria-label="Back">${M.I.back}</button><h2>${esc(q.n)}</h2><span class="sp"></span><span class="chip">${M.I.coin}<b id="coins">${p.coins}</b></span></div>
 <div class="qs-rule"><button class="qs-say" id="qss" aria-label="Read it out loud">${M.I.spk}</button><span>${i?`Well done! Next: ${esc(q.sc[i].n)}.`:q.say}</span></div>
 <div class="qs-map">${BG[q.id]()}<svg class="qs-path" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M${STOPS.map(x=>x.join(' ')).join('L')}" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="1 15" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>
 ${q.sc.map((c,k)=>`<button class="qs-stop ${k<i?'qs-done':k===i?'qs-now':'qs-lk'}${c.g==='boss'?' qs-big':''}" data-k="${k}" style="left:${STOPS[k][0]}%;top:${STOPS[k][1]}%" aria-label="${esc(c.n)}${k>i?' (locked)':''}"><i>${c.g==='boss'?bossSVG(q.id):k<i?'✓':c.e}</i><span>${esc(c.n)}</span></button>`).join('')}
 <div class="qs-walker" style="left:${STOPS[i][0]+(i===3?-11:0)}%;top:${STOPS[i][1]-(i===3?-6:9)}%">${hero()}</div></div>
 <button class="btn go" id="qsgo">${i?'Carry on':'Start the quest'}</button></div>`);
 $('#qsx').onclick=open;$('#qsgo').onclick=()=>play(q,i);$('#qss').onclick=()=>M.speak(i?q.sc[i].s:q.say);if(!i&&!moved)talk(q.say);
 app.querySelectorAll('.qs-stop').forEach(b=>b.onclick=()=>{const k=+b.dataset.k;if(k===i)play(q,i);else if(k<i)M.modal('<h3>You did this part!</h3><p>Finish the quest, then you can play it all again.</p>',[{t:'OK'}]);else M.modal('<h3>Not there yet</h3><p>Finish the part before it to open the path.</p>',[{t:'OK'}])})}

/* all six quests */
function open(){stop();const p=M.P(),s=store(),y=level();document.body.dataset.sky=p.sky;
 M.show(`<div class="scr"><div class="bar"><button class="ico" id="qsx" aria-label="Back">${M.I.back}</button><h2>Quests</h2><span class="sp"></span><span class="chip">${M.I.coin}<b id="coins">${p.coins}</b></span></div>
 <div class="qs-grid">${QUESTS.map((q,i)=>{const u=isOpen(i),d=s.done[q.id],a=s.at[q.id];return`<button class="qs-tile ${u?'':'qs-lk'}" data-i="${i}">${BG[q.id]().replace(/qg([A-F])/g,'qt$1')}${bossSVG(q.id,d?'qs-calm':'')}${d?`<span class="qs-prize">${q.prize[0]}</span>`:''}<span class="qs-cap"><b>${esc(q.n)}</b><span>${!u?`Finish ${esc(QUESTS[i-1].n)} to open`:d?[0,1,2].map(z=>M.star(z<d.st)).join('')+(a?' · playing again':''):a?`Part ${a.i+1} of ${q.sc.length}: ${esc(q.sc[a.i].n)}`:'New adventure!'}</span></span></button>`}).join('')}</div>
 <div class="card" style="display:grid;gap:12px"><div class="qs-shelf"><b>Treasures</b>${QUESTS.map(q=>s.done[q.id]?`<i title="${q.prize[1]}">${q.prize[0]}</i>`:'<i class="qs-no">?</i>').join('')}</div>
 <div class="qs-lvl"><b>Questions</b>${[[-1,'Easier'],[0,'Just right'],[1,'Harder']].filter(([o])=>p.year+o>=0&&p.year+o<=LAST).map(([o,t])=>`<button data-o="${o}" class="${level()===p.year+o?'on':''}">${t}</button>`).join('')}<span class="small">${yrN(y)} maths</span></div></div></div>`);
 $('#qsx').onclick=()=>{stop();(M.mathsHome||M.home)()};
 app.querySelectorAll('.qs-tile').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(!isOpen(i))return M.modal(`<h3>${esc(QUESTS[i].n)} is locked</h3><p>Finish ${esc(QUESTS[i-1].n)} to open this quest.</p>`,[{t:'OK'}]);map(QUESTS[i])});
 app.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{s.off=+b.dataset.o;M.save();open()})}

window.Quests={open,
 card(p){const d=(p.quests&&p.quests.done)||{},n=QUESTS.filter(q=>d[q.id]).length;return`<button class="qs-card" id="qsCard"><b>Quests</b><span class="qs-em" aria-hidden="true">🐲🚀🦖</span><span>${n===6?'You have all 6 treasures! Play again?':n?`${n} of 6 treasures found`:'Dragons, pirates and space! Play maths games to win treasure.'}</span></button>`},
 wire(){const b=$('#qsCard');if(b)b.onclick=open},
 test:{spoken,stepSet,fuelSet,doorSet,catchSet,digSet,bossQs,QUESTS,GAMES,GOOD,NEAR,play,map}};
})();
