// Everything you can unlock, earn or find. Tune the game from this file.
export const RANKS=['New hire','Sweeper','Dust hand','Crater hand','Night porter','Groundskeeper','Head groundskeeper','Surveyor','Senior surveyor','Dial keeper','Master keeper','Warden of the crater','Moon warden','Keeper of hours','Legend of the dust'];
// the first five ranks come quickly, then each one takes about half as much again
export const rankXP=r=>r<=5?Math.round(70*Math.pow(r,1.85)):Math.round(1375*Math.pow(1.55,r-5));
export const oldRankXP=r=>Math.round(70*Math.pow(r,1.85));
// id, group, name, what it does, cost of each level, rank needed for level 1 (+1 rank per later level when step=1)
export const UPS=[
 {id:'width',g:'Brush',n:'Wider brush',d:'Sweep a broader path with every pass. Widens the vacuum too.',c:[25,70,180,520,1600],r:0},
 {id:'grit',g:'Brush',n:'Harder bristles',d:'Cuts tougher crust. Works for every tool you own.',c:[90,380,1300,5200,18000],r:1},
 {id:'power',g:'Brush',n:'Spin motor',d:'Cleans faster. Helps most on crust your bristles are too soft for.',c:[60,200,800,3200],r:1},
 {id:'tank',g:'Suit',n:'Bigger tank',d:'Carry more dust before you have to sell.',c:[30,90,240,800,2600,8500],r:0},
 {id:'boots',g:'Suit',n:'Spring boots',d:'Walk faster and jump higher.',c:[45,160,600,2400],r:0},
 {id:'jet',g:'Suit',n:'Jetpack',d:'Hold Space in the air to fly. Each level adds fuel.',c:[220,900,3600],r:3},
 {id:'lamp',g:'Suit',n:'Helmet lamp',d:'Press L. Lights your way on the dark day.',c:[80],r:2},
 {id:'scan',g:'Suit',n:'Relic scanner',d:'Shows buried relics on your map. Level 2 widens its reach.',c:[260,1500],r:4},
 {id:'vac',g:'Machines',n:'Dust vacuum',d:'Press 2. Pulls dust from metres away. Levels add reach.',c:[320,900,3200,11000],r:3},
 {id:'thump',g:'Machines',n:'Dust blaster',d:'Press Q. Clears all the dust around you in one go, straight into your tank.',c:[450,1800,6500],r:4},
 {id:'cannon',g:'Machines',n:'Cargo cannon',d:'Press F. Fires your full tank to the lander from anywhere.',c:[380],r:3},
 {id:'rover',g:'Machines',n:'Sweeper rover',d:'Drive it. Sells as it sweeps. Levels widen the roller.',c:[1600,5200,17000],r:6},
 {id:'drone',g:'Machines',n:'Sweeper drone',d:'Cleans by itself, lane by lane, one section at a time. Own up to five.',c:[700,1900,5200,14000,36000],r:5},
 {id:'dspeed',g:'Machines',n:'Drone tuning',d:'Every drone flies and cleans faster.',c:[900,4200,18000],r:6},
 {id:'feet',g:'Suit',n:'Sweeping boots',d:'Dust jumps into your tank as you walk over it. Levels widen the trail.',c:[4500,13000,32000],r:8},
 {id:'autof',g:'Machines',n:'Self-firing cannon',d:'Sends every full tank home by itself. Needs the cargo cannon.',c:[16000],r:10},
 // big builds: 'rim' names the model in models.js, 'at' is [direction, distance, size], 'where' tells the player where to look
 {id:'rlight',g:'The rim',n:'Rim lights',d:'Sixty lamps around the edge of the dial.',c:[24000],r:8,rim:'rimLights',where:'The rim lights are on. Look along the edge of the dial.'},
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
 ['Find a relic','relics',1,80],['Wake your first section','woken',1,120],['Collect 500 kg','kg',500,140],['Buy 6 upgrades','bought',6,120],
 ['Walk 2 km','walk',2000,150],['Vacuum 250 kg','vackg',250,220],['Find 3 relics','relics',3,250],['Fire 5 cargo shots','shots',5,220],
 ['Wake 3 sections','woken',3,350],['Use Blast 15 times','thumps',15,320],['Collect 3,000 kg','kg',3000,450],['Drones clean 400 kg','dronekg',400,500],
 ['Find 6 relics','relics',6,600],['Drive 3 km','drive',3000,700],['Buy 20 upgrades','bought',20,700],['Rover sweeps 1,500 kg','rovkg',1500,900],
 ['Turn the dial','days',1,1200],['Find 12 relics','relics',12,1200],['Collect 12,000 kg','kg',12000,1500],['Buy 35 upgrades','bought',35,2000],
 ['Turn the dial 3 times','days',3,3000],['Find all 24 relics','relics',24,5000],['Collect 40,000 kg','kg',40000,8000],['Wake 25 sections','woken',25,9000],['Drones clean 15,000 kg','dronekg',15000,9000],['Rover sweeps 15,000 kg','rovkg',15000,9000],
 ['Spend 20 minutes off the ground','air',1200,8000],['Walk 42 km, a full marathon','walk',42000,12000],[`Buy all ${UPTOTAL} upgrades`,'bought',UPTOTAL,20000],['Use Blast 300 times','thumps',300,15000],['Turn the dial 10 times','days',10,40000],['Collect 150,000 kg','kg',150000,60000]].map(([n,k,t,pay])=>({n,k,t,pay,u:{air:'jet',vackg:'vac',shots:'cannon',thumps:'thump',dronekg:'drone',drive:'rover',rovkg:'rover'}[k]}));// u: the upgrade it needs
// name, note, shape. Eight are buried on each of the first three days.
export const RELICS=[
 ['Bent spoon','Someone had soup here. Nobody has ever had soup here.','spoon'],['Golf ball','Still travelling, technically.','ball'],['Brass gear','Eleven teeth. The dial is missing none.','gear'],['Stopped watch','Both hands point at Earth.','watch'],
 ['Tiny lighthouse','A model. The lamp is warm.','tower'],['Glass bead','Made by an impact older than fish.','gem'],['Tin robot','Its key is still turning.','robot'],['Teacup','No handle. No gravity to miss it.','cup'],
 ['Moon key','It fits nothing you have found so far.','key'],['Survey peg','Stamped with tomorrow\u2019s date.','tower'],['Blue marble','It looks familiar.','gem'],['Broken star','Fell off the pattern. The pattern grew another.','star'],
 ['Pocket orrery','Ten planets.','rings'],['Toy rover','Same scratches as yours.','robot'],['Silver bell','Silent up here. Bring it home.','bell'],['Dust jar','Sealed. Contains a smaller crater.','cup'],
 ['Green comet','Cold enough to stick to your glove.','gem'],['Clock hand','Twelve metres of shadow from one of these.','key'],['Compass','Points straight up.','watch'],['Chess rook','White to move.','tower'],
 ['Paper crane','Folded from a page of your contract.','star'],['Second gear','The dial was missing one after all.','gear'],['Small sun','Do not put it in your pocket.','rings'],['Name badge','It has your job title on it, and a very old photo.','badge']];
export const FINISHES=[['Brass','#ffb454',0],['Copper','#ff7a4d',3],['Mint','#5effc0',5],['Ice','#7cc8ff',7],['Rose','#ff6f9f',9],['Violet','#b58cff',11],['White gold','#fff0d0',13]];
export const SUITS=[['Work white','#8d8c89',0],['Rust','#8a4a2c',4],['Moss','#55663f',6],['Deep blue','#2f4468',8],['Plum','#5d3a5a',10],['Charcoal','#2c2d31',12],['Gold thread','#a07c34',14]];
export const DAYS=[
 {n:'Morning',sun:[-.80,.30,-.42],i:11.5,col:'#fff3e2',amb:.55,earth:.5},
 {n:'High noon',sun:[-.45,.80,.25],i:6.5,col:'#ffffff',amb:.7,earth:.4},
 {n:'Dusk',sun:[.88,.15,-.40],i:17,col:'#ffe0c0',amb:.45,earth:.7},
 {n:'Earthlit night',sun:[.2,-.5,.8],i:0,col:'#ffffff',amb:.5,earth:3.4}];
export const WAKE=['The first line lights. Something under you ticks once.','A second ring lifts. The shadow on the floor moves by itself.','The dial has started counting. It does not say from what.','Four rings turning. Earth seems to be listening.','Your footprints from this morning are pointing the other way.','One more. The whole crater is humming through your boots.','Every ring is awake. Go to the centre and turn the dial.'];
// First-time tips, shown once when something is bought. [title, phone text, keyboard text]
export const TIPS={vac:['Dust vacuum','Tap Tool to swap to it. Look at dust and it pulls it in from a distance, faster than your broom.','Press 2, then hold the left button.'],jet:['Jetpack','Jump and keep holding Jump to fly. The white bar is your fuel.','Hold Space in the air.'],lamp:['Helmet lamp','It comes on by itself on the dark day. Tap Lamp to use it any time.','Press L.'],scan:['Relic scanner','Yellow dots on the map are buried relics. Sweep there to dig them up.',''],thump:['Dust blaster','Tap Blast to clear all the dust around you in one go. It lands in your tank. Then it recharges for a few seconds.','Press Q.'],cannon:['Cargo cannon','When your tank is full, tap Fire. No more walking back to sell.','Press F when your tank is full.'],rover:['Sweeper rover','It is parked by the lander. Follow the arrow, walk up to it and tap Drive.','Walk up to it and press E.'],feet:['Sweeping boots','Just walk. Dust under your feet goes straight into your tank.',''],autof:['Self-firing cannon','Your cannon now fires by itself whenever the tank fills up.',''],drone:['Sweeper drone','It cleans lane by lane, finishes one section, then starts the next. It sells on its own. Blue dots on the map are your drones.',''],grit:['Harder bristles','Darker sections of the map have tough crust. Some of them just opened up to you.','']};
export const HARD=['Loose dust','Packed dust','Crust','Glassed crust','Black glass','Star iron'];
