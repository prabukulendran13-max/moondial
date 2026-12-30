// Everything you can unlock, earn or find. Tune the game from this file.
export const RANKS=['New hire','Sweeper','Dust hand','Crater hand','Night porter','Groundskeeper','Head groundskeeper','Surveyor','Senior surveyor','Dial keeper','Master keeper','Warden of the crater','Moon warden','Keeper of hours','Legend of the dust'];
// the first five ranks come quickly, then each one takes about half as much again
export const rankXP=r=>r<=5?Math.round(70*Math.pow(r,1.85)):Math.round(1375*Math.pow(1.55,r-5));
export const oldRankXP=r=>Math.round(70*Math.pow(r,1.85));
// id, group, name, what it does, cost of each level, rank needed for level 1 (+1 rank per later level when step=1)
export const UPS=[
 {id:'width',g:'Brush',n:'Wider brush',d:'Sweep a broader path with every pass. Widens the vacuum too.',c:[25,70,180,520,1600],r:0},
 {id:'grit',g:'Brush',n:'Harder bristles',d:'Cuts tougher crust, and opens new sections. The bristles change colour.',c:[90,380,1300,5200,18000],r:1},
 {id:'power',g:'Brush',n:'Spin motor',d:'Motors on the brush head. Every one makes it clean faster, most of all on tough crust.',c:[60,200,800,3200],r:1},
 {id:'tank',g:'Suit',n:'Bigger tank',d:'Carry more dust before you have to sell.',c:[30,90,240,800,2600,8500],r:0},
 {id:'boots',g:'Suit',n:'Spring boots',d:'Walk faster and jump higher.',c:[45,160,600,2400],r:0},
 {id:'jet',g:'Suit',n:'Jetpack',d:'Hold Space in the air to fly. Each level adds fuel.',c:[220,900,3600],r:3},
 {id:'lamp',g:'Suit',n:'Helmet lamp',d:'Press L. Lights your way in dark places.',c:[80],r:2},
 {id:'scan',g:'Suit',n:'Relic scanner',d:'Shows buried relics on your map. Level 2 widens its reach.',c:[260,1500],r:4},
 {id:'vac',g:'Machines',n:'Dust vacuum',d:'Press 2. Pulls in loose dust from metres away, much faster than the broom. Slow on hard crust.',c:[320,900,3200,11000],r:3},
 {id:'thump',g:'Machines',n:'Dust blaster',d:'Press Q. Breaks any crust around you, even crust your bristles cannot cut.',c:[450,1800,6500],r:4},
 {id:'cannon',g:'Machines',n:'Cargo cannon',d:'Press F. Fires your full tank to the lander from anywhere.',c:[380],r:3},
 {id:'rover',g:'Machines',n:'Sweeper rover',d:'Drive it. Sells as it sweeps. Levels widen the roller.',c:[1600,5200,17000],r:6},
 {id:'drone',g:'Machines',n:'Sweeper drone',d:'A small robot that sweeps and sells by itself, lane by lane. Own up to five. They have names.',c:[700,1900,5200,14000,36000],r:5},
 {id:'dspeed',g:'Machines',n:'Drone tuning',d:'Every drone flies and cleans faster.',c:[900,4200,18000],r:6},
 {id:'feet',g:'Suit',n:'Sweeping boots',d:'Dust jumps into your tank as you walk over it. Levels widen the trail.',c:[4500,13000,32000],r:8},
 {id:'autof',g:'Machines',n:'Self-firing cannon',d:'Sends every full tank home by itself. Needs the cargo cannon.',c:[16000],r:10},
 // big builds: 'rim' names the model in models.js, 'at' is [direction, distance, size], 'where' tells the player where to look
 {id:'rlight',g:'The rim',n:'Rim lights',d:'Sixty lamps around the edge, at every stage.',c:[24000],r:8,rim:'rimLights',where:'The rim lights are on. Look along the edge of the dial.'},
 {id:'garden',g:'The rim',n:'Glass garden',d:'A dome full of green plants, close to the lander.',c:[60000],r:9,rim:'garden',at:[.62,58,5.1],where:'The glass garden is open. Follow the arrow to see it.'},
 {id:'scope',g:'The rim',n:'Observatory',d:'A turning dome with a telescope inside.',c:[130000],r:10,rim:'observatory',at:[-.75,59,4],where:'The observatory is open. Follow the arrow to see it.'},
 {id:'house',g:'The rim',n:'Lighthouse',d:'Fifteen metres tall, with a slow turning light.',c:[260000],r:11,rim:'lighthouse',at:[2.5,60,2.7],where:'The lighthouse is lit. Follow the arrow to see it.'},
 {id:'rail',g:'The rim',n:'Crater railway',d:'A small train that circles the whole crater.',c:[480000],r:12,rim:'railway',where:'The railway is running. Look up at the crater wall.'},
 {id:'halo',g:'The rim',n:'Halo',d:'A gold ring above the crater, lit in the colour of your dial.',c:[900000],r:14,rim:'halo',where:'The halo is up. Look at the sky.'},
 {id:'price',g:'Business',n:'Refinery',d:'Dust sells for 20% more per level.',c:[80,260,900,3400,13000],r:1},
 {id:'bonus',g:'Business',n:'Job contracts',d:'Jobs pay 50% more per level.',c:[300,1400,6000],r:4}];
export const UPTOTAL=UPS.reduce((a,u)=>a+u.c.length,0);
export const JOBS=[
 ['Collect 25 kg of dust','kg',25,30],['Sell your first load','sold',1,20],['Collect 120 kg','kg',120,50],['Spend 30 seconds off the ground','air',30,60],
 ['Find a relic','relics',1,80],['Clean a whole section','woken',1,120],['Collect 500 kg','kg',500,140],['Buy 6 upgrades','bought',6,120],
 ['Walk 2 km','walk',2000,150],['Vacuum 250 kg','vackg',250,220],['Find 3 relics','relics',3,250],['Fire 5 cargo shots','shots',5,220],
 ['Clean 3 sections','woken',3,350],['Use Blast 15 times','thumps',15,320],['Collect 3,000 kg','kg',3000,450],['Drones clean 400 kg','dronekg',400,500],
 ['Find 6 relics','relics',6,600],['Drive 3 km','drive',3000,700],['Buy 20 upgrades','bought',20,700],['Rover sweeps 1,500 kg','rovkg',1500,900],
 ['Finish a stage','days',1,1200],['Find 12 relics','relics',12,1200],['Collect 12,000 kg','kg',12000,1500],['Buy 35 upgrades','bought',35,2000],
 ['Finish 3 stages','days',3,3000],['Find all 24 relics','relics',24,5000],['Collect 40,000 kg','kg',40000,8000],['Clean 25 sections','woken',25,9000],['Drones clean 15,000 kg','dronekg',15000,9000],['Rover sweeps 15,000 kg','rovkg',15000,9000],
 ['Spend 20 minutes off the ground','air',1200,8000],['Walk 42 km, a full marathon','walk',42000,12000],[`Buy all ${UPTOTAL} upgrades`,'bought',UPTOTAL,20000],['Use Blast 300 times','thumps',300,15000],['Finish all 5 stages','days',5,40000],['Collect 150,000 kg','kg',150000,60000]].map(([n,k,t,pay])=>({n,k,t,pay,u:{air:'jet',vackg:'vac',shots:'cannon',thumps:'thump',dronekg:'drone',drive:'rover',rovkg:'rover'}[k]}));// u: the upgrade it needs
// name, note, shape. STAGES says which ones are buried where.
export const RELICS=[
 ['Bent spoon','It says ELEVEN on the handle, in red nail polish.','spoon'],['Golf ball','Still travelling, technically.','ball'],['Brass gear','Eleven teeth. The dial is missing none, so where is it from?','gear'],['Stopped watch','It stopped nine nights ago. So did the sea.','watch'],
 ['Tiny lighthouse','A model. The lamp is still warm.','tower'],['Glass bead','Made by an impact older than fish.','gem'],['Tin robot','Its key is turning. Somebody wound it this week.','robot'],['Teacup','Keeper Eleven\u2019s. Never washed.','cup'],
 ['Moon key','The label says: not the front door.','key'],['Survey peg','Stamped with tomorrow\u2019s date.','tower'],['Blue marble','It looks familiar. It used to be bluer.','gem'],['Broken star','Fell off a map of the sky. The map is further on.','star'],
 ['Pocket orrery','Ten planets.','rings'],['Toy rover','Same scratches as yours.','robot'],['Silver bell','You cannot hear it up here. Something under the ice can.','bell'],['Dust jar','Sealed. Contains a smaller crater.','cup'],
 ['Green comet','Cold enough to stick to your glove.','gem'],['Clock hand','From the dial. Somebody used it as a crowbar.','key'],['Compass','Points straight down.','watch'],['Chess rook','Eleven played Nell by radio. It has been White\u2019s move for nine nights.','tower'],
 ['Paper crane','Folded from the manual. The page about the far side.','star'],['Second gear','Twelve teeth. Your number.','gear'],['Small sun','Do not put it in your pocket.','rings'],['Name badge','It says KEEPER THIRTEEN. There is no photo yet.','badge']];
export const FINISHES=[['As built','',0],['Copper','#ff7a4d',3],['Mint','#5effc0',5],['Ice','#7cc8ff',7],['Rose','#ff6f9f',9],['Violet','#b58cff',11],['White gold','#fff0d0',13]];
export const SUITS=[['Work white','#8d8c89',0],['Rust','#8a4a2c',4],['Moss','#55663f',6],['Deep blue','#2f4468',8],['Plum','#5d3a5a',10],['Charcoal','#2c2d31',12],['Gold thread','#a07c34',14]];
/* ---- the story. Five places, one machine. Each stage has its own floor, dust, light and shape of sections.
 hard: how tough each of the 7 sections is, 0 to 5 (HARD in the same order). relics: which ones are buried here.
 say: what you hear on the radio, [who, words]. in: on arrival, then one line for every section you finish. ---- */
const N='Nell, Tide Office',E='Keeper Eleven',I='Ida, Keeper Eleven',X='Unknown voice';
export const INTRO=[
 {d:'Nine nights ago, the sea stopped moving. No waves. No tides. Ships just sit there.'},
 {d:'The Moon moves the sea. Nobody ever asked how. The answer is up here, under the dust, and it has fallen asleep.'},
 {d:'Keeper Eleven went up to fix it. Then the radio went quiet.'},
 {d:'You are Keeper Twelve. Clean the machine, start it again, and find Eleven.'},
 {d:'The budget covered a broom.',b:'Take the broom'}];
export const STAGES=[
 {n:'The Dial',where:'Tycho crater',d:'A clock 92 metres wide, with six sea animals where the numbers should be. Each one pulls a sea. They are all asleep.',act:'Turn the dial',woke:'Awake',go:'Centre of the dial',
  hard:[0,0,1,2,2,1,3],relics:[0,1,2,3,4],hn:['Loose dust','Packed dust','Crust','Glassed crust','Black glass','Star iron'],
  sun:[-.80,.30,-.42],i:11.5,col:'#fff3e2',eye:[.30,.42,-.86],amb:.55,earth:.5,tint:[1,1,1],sa:[.020,.026,.046],sb:[.040,.050,.078],ink:'#ffb454',
  parts:[['The Whale','It pulls the Atlantic.'],['The Turtle','It pulls the Indian Ocean. Slowly.'],['The Octopus','It pulls the Pacific. It needs all eight arms.'],['The Crab','It looks after the beaches. Every beach, everywhere.'],['The Ray','It pulls the warm seas, and it likes to show off.'],['The Jellyfish','It looks after the deep. Nobody has told it about the accident.'],['The Clockwork','It tells the animals when to pull, and when to rest.']],
  in:[[N,'You made it. I am Nell. There is a picture in every part of that floor. Clear one and tell me what it is. Start where the map is pale grey.']],
  say:[[N,'Did a picture just get up and swim away? I am writing "yes".'],[N,'A fisherman says his boat moved. One centimetre. He cried.'],[N,'If you dig up a teacup, that is Eleven\u2019s. Do not drink from it.'],[N,'Harbour lights are swinging again. Small swings. Real ones.'],[N,'Eleven\u2019s last report says: the animals are only the face of it. The face of what, nobody asked.'],[N,'One more. The whole office is standing up.'],[N,'They are all up. Go to the centre and turn the dial.']],
  end:'The dial turns. Far away under the dust, something heavy answers.'},
 {n:'The Gearworks',where:'Copernicus crater',d:'Seven gears, the biggest 34 metres wide. They wind up the animals. No winding, no pulling.',act:'Pull the lever',woke:'Turning',go:'Centre of the gears',
  hard:[1,1,2,2,3,3,3],relics:[5,6,7,8,9],hn:['Rust powder','Loose rust','Rust cake','Hard rust','Fused rust','Star iron'],
  sun:[-.45,.80,.25],i:6.8,col:'#fff1dd',eye:[-.42,.46,-.78],amb:.62,earth:.4,tint:[1.12,.50,.29],sa:[.030,.026,.026],sb:[.062,.054,.052],ink:'#ffb454',
  parts:[['The Whale\u2019s Gear','It winds up the whale. The shaft carries the push.'],['The Turtle\u2019s Gear','It has the lowest gear there is.'],['The Octopus\u2019s Gear','It winds eight arms at once.'],['The Crab\u2019s Gear','It only turns sideways.'],['The Ray\u2019s Gear','The smoothest one. The ray would settle for nothing else.'],['The Jellyfish\u2019s Gear','Nobody knows if the jellyfish needs it. It hums.'],['The Great Wheel','It drives all the others.']],
  in:[[N,'So this is what winds them up. Clear a gear and it should start to turn. You can ride on it. I would.']],
  say:[[N,'The first gear is turning. I can feel it in my tea.'],[N,'I found Eleven\u2019s time sheet. It says: oiling gears, 4,000 hours.'],[N,'We have waves. Ankle high. Children are being very brave about it.'],[N,'That red stuff is rust. Rust needs water. There is no water on the Moon. Do not ask me.'],[N,'Eleven wrote on the tool shed wall: it is not broken, it is tired.'],[N,'One gear left. Stand clear when it goes.'],[N,'All seven. Go to the centre and pull the lever.']],
  end:'Seven gears turn together. The push runs south, to where it is always cold.'},
 {n:'The Frozen Sea',where:'Shackleton crater, south pole',d:'The Moon has a sea of its own, under ice. This is where a tide begins.',act:'Ring the bell',woke:'Up for air',go:'The bell',
  hard:[1,2,2,3,3,4,4],relics:[10,11,12,13,14],hn:['Powder snow','Snow','Frost','Hard frost','Blue ice','Star ice'],
  sun:[.88,.17,-.40],i:13,col:'#ffe2c4',eye:[-.16,.17,-.97],amb:.7,earth:1.5,tint:[1.75,2.10,2.55],sa:[.004,.030,.044],sb:[.008,.055,.075],ink:'#8fefff',
  parts:[['Gerald','He came up for air. Nell has a file on him.'],['Big Susan','She is not that big. Do not mention it.'],['Morse','He sings in long and short.'],['The Colonel','He swims in straight lines.'],['Doris','She was asleep. She would like to go back to it.'],['Pudding','The small one. It has been following you around.'],['The Choir','Everyone else, all at once.']],
  in:[[N,'It is snowing dust on ice. Eleven was here, there are boot prints. Clear a window so we can look down.']],
  say:[[N,'Is that water? Under the ice? Keep sweeping.'],[N,'Something just swam past your feet. I am writing "equipment" in the log.'],[N,'It is singing. We put it on the speaker. Nobody here is doing any work.'],[N,'The whales at home have started to sing. Same song.'],[N,'A note was frozen in: they do the pushing, the gears only help. Eleven\u2019s handwriting.'],[N,'High tide in Venice. They are furious. It is wonderful.'],[N,'All clear. Ring the bell in the centre, so they know somebody came.']],
  end:'The bell makes no sound. Under the ice, everything turns to listen.'},
 {n:'The Far Side',where:'Behind the Moon, no radio',d:'A map of the sky in black glass. The whales steer by it.',act:'Light the map',woke:'Lit',go:'Centre of the map',dark:1,
  hard:[2,3,3,3,4,4,5],relics:[15,16,17,18,19],hn:['Soot','Loose soot','Packed soot','Tar','Black glass','Star iron'],
  sun:[.2,-.5,.8],i:0,col:'#ffffff',eye:[.3,-.9,.3],amb:.55,earth:2.2,ecol:'#b7a8ff',tint:[.62,.60,.78],sa:[.004,.004,.010],sb:[.010,.009,.022],ink:'#c8b6ff',
  parts:[['The Plough','It points north. Whales start here.'],['Orion','Three stars in a belt. You cannot miss it.'],['Cassiopeia','A crooked W. Turn left for warm water.'],['The Swan','It flies down the middle of the Milky Way.'],['The Scorpion','Red heart, long tail. Keep your distance.'],['The Lion','It means spring, and spring means fish.'],['The Southern Cross','It points south. Whales turn around here.']],
  in:[[N,'You are going behind the Moon now. The radio will not re'],['','No Earth in the sky. No Nell. Just your lamp, and a map somebody drew in the floor.']],
  say:[[X,'...hello? Is somebody sweeping?'],[X,'Do not stop. I can hear your broom through the floor. Best sound in nine nights.'],[E,'I am Eleven. My name is Ida. I am not lost. I am stuck, which is different.'],[I,'The heart of the machine stopped, so I have been turning it by hand. If I let go, the sea stops for good.'],[I,'I called and called. Nobody can hear you on this side. It is in the manual. I made a paper crane out of the manual.'],[I,'When this map is lit, the heart can find its own way. Then I can let go.'],[I,'That is the last one. Light the map. Then come and find me. I am under the Dial. I was always under the Dial.']],
  end:'The map lights up, and for the first time in nine nights the whales know where they are going.'},
 {n:'The Heart',where:'Under the Dial',d:'The part that beats. Ida has been turning it by hand for nine nights.',act:'Wind the heart',woke:'Beating',go:'The heart',roof:1,
  hard:[2,3,3,4,4,5,5],relics:[20,21,22,23],hn:['Gold dust','Loose gold','Gold cake','Hard gold','Fused gold','Star iron'],
  sun:[.16,.96,.14],i:3.6,wall:.34,col:'#ffc98a',eye:[0,-1,.02],amb:.5,earth:.9,ecol:'#ff9a5a',tint:[1.35,.98,.52],sa:[.040,.014,.012],sb:[.075,.026,.020],ink:'#ff6a3c',
  parts:[['The First Ring','10 beats a minute.'],['The Second Ring','20 beats a minute. Ida can feel it in the handle.'],['The Third Ring','30. Slow, like something asleep.'],['The Fourth Ring','40. The lamps in the lander stopped flickering.'],['The Fifth Ring','50. It is nearly turning by itself.'],['The Sixth Ring','60. One beat for every second.'],['The Keyhole','70 beats a minute. Yours is probably faster.']],
  in:[[I,'Hello, Twelve. You brought the whole lander down here? Of course you did. Work from the outside in. Every ring you clear, it turns easier.']],
  say:[[I,'That was a beat. A real one. That was not me.'],[N,'I have you both on the radio. Both. Nobody touch anything. No, sorry, keep sweeping.'],[I,'Is that my teacup in your bag?'],[N,'Every harbour on Earth is watching the water.'],[I,'My arms are done. Two more rings.'],[I,'One more. When it is clear, I am going to let go. Do not tell Nell.'],[I,'Now, Twelve. Come to the centre and wind it. I am letting go.']],
  end:'She lets go. The heart beats.'}];
export const ENDING=[
 {d:'Down on Earth, the sea breathes in.'},
 {d:'At the first high tide in every harbour, people stood in it with their shoes on.'},
 {d:'Ida flew home on the next lander. She left you the teacup. She had washed it.'}];
// the drones, in the order you buy them
export const CREW=['Dusty','Pip','Moss','Biscuit','Captain'];
// First-time tips, shown once when something is bought. [title, phone text, keyboard text]
export const TIPS={vac:['Dust vacuum','Tap Tool to swap. The vacuum pulls in loose dust from far away. The broom is better on hard crust.','Press 2, then hold the left button.'],jet:['Jetpack','Jump and keep holding Jump to fly. The white bar is your fuel.','Hold Space in the air.'],lamp:['Helmet lamp','Tap Lamp to switch it on or off. You will need it where the sun never shines.','Press L.'],scan:['Relic scanner','Yellow dots on the map are buried relics. Sweep there to dig them up.',''],thump:['Dust blaster','Tap Blast to break all the crust around you, even the kind your broom cannot cut. Then it recharges for a few seconds.','Press Q.'],cannon:['Cargo cannon','When your tank is full, tap Fire. No more walking back to sell.','Press F when your tank is full.'],rover:['Sweeper rover','It is parked by the lander. Follow the arrow, walk up to it and tap Drive.','Walk up to it and press E.'],feet:['Sweeping boots','Just walk. Dust under your feet goes straight into your tank.',''],autof:['Self-firing cannon','Your cannon now fires by itself whenever the tank fills up.',''],glass:['Moon glass','Little crystals hide in the dust. Walk close to one and it flies to you. The Tide Office pays cash for it.','Little crystals hide in the dust. Walk close to one and it flies to you. The Tide Office pays cash for it.'],drone:['Sweeper drone','It cleans lane by lane, finishes one section, then starts the next. It sells on its own. Blue dots on the map are your drones.',''],grit:['Harder bristles','Darker sections of the map have tough crust. Some of them just opened up to you.','']};
