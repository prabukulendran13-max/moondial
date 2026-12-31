// All words and numbers. Voice: short, plain, dry. No exclamation marks.
export const N='Nell';
// the light of each sea. ice: clean floor is slippery. dark: night, only clean floor glows and the keeper carries a lamp
export const SEAS=[
{n:'Warm sea',dust:'#f3e6cf',sun:[1.9,1.55,1.12],am:['#6a5fb0','#a9a0e0'],sky:['#7d5aa8','#14123c']},
{n:'Cold sea',ice:1,dust:'#e6efff',sun:[1.75,1.62,1.5],am:['#4a66b8','#9cc2ee'],sky:['#6b90dc','#0f1d48']},
{n:'Deep sea',dark:1,dust:'#b9b3e6',sun:[.30,.36,.80],am:['#23225f','#3f3f96'],sky:['#2b2874','#090920']},
{n:'The last bed',dust:'#ffe6cc',sun:[2.2,1.38,.92],am:['#83589e','#dba3ba'],sky:['#d9796a','#2a1a4c']}];
export const LEVELS=[
{a:'crab',sea:0,thick:.8,things:['cup','duck','cone','cup','duck','clock'],rocks:5,glass:3,start:'The sea has stopped. I think you are standing on the reason.',eye:'That was an eye. Keep going. It seems fine about it.',wake:'Crab awake. Mood: sideways.',news:'The beach at home just moved. One centimetre. I counted it twice.'},
{a:'star',sea:0,thick:.9,things:['spoon','robot','duck','cone','case','clock','cup'],rocks:7,glass:3,start:'Next bed. Five lumps, all pointing away from each other.',eye:'It looked at you. Starfish are not supposed to do that.',wake:'Starfish awake. Five arms, no plan.',news:'We have a wave. A small one. People brought chairs.'},
{a:'turtle',sea:0,thick:1,things:['clock','robot','flag','case','cone','duck','guitar','spoon','cup'],rocks:9,glass:4,start:'This one snores. You can feel it in the dust.',eye:'One eye open. Be polite, it is older than the Moon.',wake:'Turtle awake. It asked what year it is. I said it was fine.',news:'The tide came in. Everyone ran. Then everyone clapped.'},
{a:'jelly',sea:0,thick:1,things:['tv','robot','case','flag','clock','guitar','cup','duck','umbrella'],rocks:9,glass:4,start:'Soft ground ahead. Roll gently. Or do not, it has no bones.',eye:'Two eyes. I was told jellyfish have none. I will write to someone.',wake:'Jellyfish awake. It is all hair.',news:'The Atlantic is back to its old colour. The gulls are furious with joy.'},
{a:'ray',sea:0,thick:1.1,things:['tv','umbrella','guitar','bell','flag','robot','case','clock','cone','duck'],rocks:11,glass:4,start:'Flat and very wide. Someone left the lights on under this one.',eye:'It winked. I saw that from here.',wake:'Ray awake. It has been dreaming of birds.',news:'Surf in Portugal. I am not saying cancel work. I am saying surf.'},
{a:'octo',sea:0,thick:1.1,things:['tub','tv','piano','umbrella','bell','guitar','flag','robot','case','cup','anchor'],rocks:12,glass:5,start:'I count eight long bumps. I would be nice to all of them.',eye:'It is watching both of us. I am on the radio. How is it watching me.',wake:'Octopus awake. It shook my hand. I am not there.',news:'Harbours are full. So are the boats. Somebody proposed.'},
{a:'whale',sea:0,thick:1.25,things:['piano','phone','boat','tub','sat','tv','anchor','car','umbrella','light','bell','guitar','flag','robot'],rocks:14,glass:5,start:'This is the big one. I can see it from my kitchen.',eye:'Hello. We have been waiting for you. Sorry about the broom.',wake:'Whale awake.',news:'Listen. No, really. Open a window. That is the sea.'},
{a:'seal',sea:1,thick:1.15,things:['spoon','tv','anchor','sat','cup','piano','guitar','tub','clock','bell','boat','cone'],rocks:14,glass:5,start:'START',eye:'EYE',wake:'WAKE',news:'SEA'},
{a:'penguin',sea:1,thick:1.2,things:['clock','anchor','boat','guitar','tub','tv','duck','umbrella','spoon','cup','light','flag'],rocks:14,glass:5,start:'START',eye:'EYE',wake:'WAKE',news:'SEA'},
{a:'squid',sea:1,thick:1.2,things:['tv','case','tub','light','cone','boat','umbrella','piano','guitar','phone','bell','cup','spoon'],rocks:15,glass:5,start:'START',eye:'EYE',wake:'WAKE',news:'SEA'},
{a:'walrus',sea:1,thick:1.3,things:['flag','spoon','case','car','umbrella','sat','clock','tv','bell','anchor','piano','cone','boat'],rocks:15,glass:5,start:'START',eye:'EYE',wake:'WAKE',news:'SEA'},
{a:'narwhal',sea:1,thick:1.3,things:['tub','umbrella','cup','anchor','piano','cone','phone','robot','duck','case','spoon','car','bell','tv'],rocks:16,glass:5,start:'START',eye:'EYE',wake:'WAKE',news:'SEA'},
{a:'horse',sea:2,thick:1.2,things:['umbrella','anchor','spoon','boat','bell','cone','guitar','piano','light','phone','cup','robot','car','case'],rocks:16,glass:5,start:'START',eye:'EYE',wake:'WAKE',news:'SEA'},
{a:'puff',sea:2,thick:1.25,things:['anchor','tub','cup','piano','spoon','flag','umbrella','car','guitar','light','cone','clock','duck','phone','boat'],rocks:17,glass:5,start:'START',eye:'EYE',wake:'WAKE',news:'SEA'},
{a:'naut',sea:2,thick:1.3,things:['phone','anchor','sat','light','tv','tub','guitar','duck','umbrella','case','robot','cup','flag','boat','spoon'],rocks:17,glass:5,start:'START',eye:'EYE',wake:'WAKE',news:'SEA'},
{a:'eel',sea:2,thick:1.3,things:['bell','sat','anchor','robot','spoon','light','car','tv','duck','phone','case','boat','cone','flag','cup','piano'],rocks:18,glass:5,start:'START',eye:'EYE',wake:'WAKE',news:'SEA'},
{a:'angler',sea:2,thick:1.35,things:['umbrella','boat','case','duck','cone','spoon','tv','flag','cup','clock','phone','car','robot','bell','piano','tub'],rocks:18,glass:5,start:'START',eye:'EYE',wake:'WAKE',news:'SEA'},
{a:'lob',sea:2,thick:1.35,things:['robot','duck','light','boat','bell','piano','clock','cone','anchor','umbrella','tub','flag','car','guitar','phone','sat','tv'],rocks:19,glass:5,start:'START',eye:'EYE',wake:'WAKE',news:'SEA'},
{a:'hammer',sea:2,thick:1.4,things:['duck','piano','umbrella','robot','phone','boat','car','cone','tv','guitar','bell','case','light','tub','flag','clock','sat'],rocks:19,glass:5,start:'START',eye:'EYE',wake:'WAKE',news:'SEA'},
{a:'cat',sea:3,thick:1.6,things:['robot','clock','tub','case','boat','piano','sat','cone','duck','guitar','spoon','tv','phone','cup','car','umbrella','flag','anchor'],rocks:20,glass:5,start:'START',eye:'EYE',wake:'WAKE',news:'SEA'}];
export const TITLE=['Moondial','Slide to roll'];
// upgrades: name, what one step does, the values, first price and how fast it climbs
export const UPS=[
{id:'size',n:'Bigger ball',v:[1.5,1.8,2.15,2.5,2.9,3.3,3.75,4.2,4.7],p:110,k:2,d:(a,b)=>`Grows to ${(b*2).toFixed(1)} m`},
{id:'speed',n:'Faster boots',v:[6.6,7.4,8.2,9,9.8,10.6,11.4],p:80,k:2.1,d:(a,b)=>`+${Math.round((b/a-1)*100)}% speed`},
{id:'grip',n:'Stickier dust',v:[.42,.55,.7,.88,1.1,1.35,1.65],p:95,k:2.1,d:(a,b)=>`Ball grows ${Math.round((b/a-1)*100)}% faster`},
{id:'worth',n:'Better prices',v:[1,1.3,1.65,2.05,2.5,3,3.6,4.3],p:170,k:2.1,d:(a,b)=>`Dust pays +${Math.round((b/a-1)*100)}%`},
{id:'kick',n:'Harder kick',v:[11,14,17.5,21.5],p:130,k:2.6,d:(a,b)=>`Kicked balls go ${Math.round((b*b/(a*a)-1)*100)}% further`}];
// what each animal does when it comes along
export const POWER={crab:['Sweeps a lane right beside you'],star:['Spins across the bed every time a ball drops'],turtle:['Smashes rocks you are too small for'],jelly:['Pulls in glass and lost things'],ray:['Kicked balls turn towards the dust'],octo:['A full ball drops: eight arms sweep all around you'],whale:['Every third ball: belly flop'],
seal:['Kicked balls pay one step more'],penguin:['Every new ball starts bigger'],squid:['Kicked balls sweep twice as wide'],walrus:['A full ball pays x8'],narwhal:['Kicked balls never slow down'],
horse:['On clean floor you run much faster'],puff:['Kicked balls burst where they stop'],naut:['Every fifth ball is a gold ball'],eel:['Zaps small leftovers'],angler:['Shows the glass under the dust, and it pays x5'],lob:['Cuts a wide lane on your other side'],hammer:['A full ball: charges ahead to the edge'],cat:['Purrs. Everything pays double']};
export const HATS=[['none','No hat',0],['party','Party hat',4],['prop','Propeller',9],['top','Top hat',15],['chef','Chef',22],['crown','Crown',30]];
