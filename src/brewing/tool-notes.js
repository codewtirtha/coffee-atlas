// What each instrument is and how it works: shared by the hover cards, the tool pages and the
// brewing table.
import { esc } from '../engine/core.js';
import { th } from '../art/card-pictures.js';
// general notes, written for this game. What a country does with a tool comes from its own record.
const L = {
  cezve: [
    'Long-handled pot',
    'Very fine coffee, water and sugar heat together. The narrow neck holds the foam, and the long handle keeps your hand off the fire.',
  ],
  briki: [
    'Steel long-handled pot',
    'Works like a copper cezve. Steel is lighter and easier to clean, and heats a little less evenly.',
  ],
  kanaka: [
    'Brass long-handled pot',
    'Brass holds its heat, so the coffee rises slowly. The narrow neck traps the foam.',
  ],
  rakwe: [
    'Tall spouted pot',
    'Boils enough for a table. The coffee is lifted off the heat as it rises, then poured from the lip.',
  ],
  jebena: [
    'Clay coffee pot',
    'Boils water and ground coffee in its round belly. The long neck slows the boil, and the grounds settle before pouring.',
  ],
  jabana: [
    'Small clay flask',
    'Boils a few small cups at a time. A plug of plant fibre in the mouth holds back the grounds.',
  ],
  jebenaneck: [
    'Clay pot with a long neck',
    'Coffee is boiled and poured through the same neck. A twist of fibre in the top strains it.',
  ],
  dallah: [
    'Beaked coffee pot',
    'Keeps light, spiced coffee hot. The curved beak pours a thin, exact stream into tiny cups.',
  ],
  gumgum: ['Large copper pot', 'Boils and rests big batches of strong, bitter coffee.'],
  buli: [
    'Brass pot with a long spout',
    'Sits on charcoal and stays hot for hours. The long spout pours from a height into small cups.',
  ],
  finjan: [
    'Small cup without a handle',
    'Holds two or three sips. It is only part filled, so the rim stays cool enough to hold.',
  ],
  demitasse: ['Half-size cup', 'Thick walls keep a short, strong coffee hot.'],
  smallcups: [
    'Set of small cups',
    'Small cups are for sharing: everyone drinks at once, and the pot goes round again.',
  ],
  widecup: ['Wide cup and saucer', 'The wide mouth leaves room for milk foam and lets the smell open up.'],
  greencup: ['Thick cup and saucer', 'Heavy porcelain holds the heat of strong coffee poured over condensed milk.'],
  bowl: ['Coffee bowl', 'A breakfast bowl for milky coffee, held in both hands and wide enough for dipping bread.'],
  piala: ['Tea bowl', 'A small bowl with no handle, filled only partway as a sign of welcome.'],
  mug: ['Cup', 'Any everyday cup for the finished coffee.'],
  tinmug: ['Enamel mug', 'Steel under a glassy coat. Light, hard to break and happy beside a campfire.'],
  metalcup: ['Metal cup', 'Light and tough. It gets hot fast, so hold it by the handle.'],
  claycup: ['Clay cup', 'Keeps coffee hot and adds a faint smell of earth.'],
  woodmug: ['Wooden cup', 'Wood does not get hot to the touch and never chips.'],
  kuksa: ['Carved birch cup', 'Carved from a knot of birch. It hangs from a belt or bag and does not burn the lips.'],
  calabash: ['Gourd bowl', 'A dried gourd, cut and cleaned to make a light bowl.'],
  gourdcup: ['Gourd cup', 'A dried gourd shell, cut, scraped and polished into a cup or scoop.'],
  milkcan: ['Reused milk tin', 'An empty condensed milk tin on a string becomes a cup for takeaway coffee.'],
  foamcup: [
    'Sharing cup with thimbles',
    'One cup of strong, sweet coffee comes with tiny cups, to split between friends.',
  ],
  bottle: ['Reused bottle', 'Holds iced coffee for the road.'],
  cupping: [
    'Tasting cups',
    'Tasters pour water on coarse grounds, break the crust with a spoon, then slurp and score.',
  ],
  glass: ['Glass', 'Shows the layers and lets you watch the grounds sink.'],
  spoonglass: ['Glass and spoon', 'Coffee is brewed straight in the glass, stirred, and left until the grounds sink.'],
  waterglass: ['Glass of water', 'Served beside the coffee to clear the mouth first.'],
  istikan: ['Tulip glass', 'The pinched waist keeps the lower half hot while you hold the cooler rim.'],
  irish: ['Stemmed glass mug', 'Hot coffee, spirit and sugar sit under a layer of cool cream.'],
  coupe: ['Stemmed glass', 'Wide and shallow, for cold coffee drinks.'],
  bicerin: ['Layer glass', 'A small footed glass that shows the layers of chocolate, coffee and cream.'],
  holderglass: ['Glass in a metal holder', 'The holder has a handle, so the glass can be filled with boiling water.'],
  handleglass: ['Glass mug', 'Clear, heatproof and easy to hold. It shows off the coffee under the cream.'],
  jarrito: [
    'Small handled glass',
    'Bigger than a pocillo, smaller than a full cup. The handle stays cool while you hold it.',
  ],
  phin: [
    'Drip filter',
    'Sits on the glass. A press plate holds the grounds down, and hot water drips through one slow drop at a time.',
  ],
  moka: ['Stove pot', 'Water boils in the base. Steam pushes it up through the coffee and into the top.'],
  espresso: ['Espresso machine', 'A pump forces hot water through a tight puck of fine coffee in about half a minute.'],
  portafilter: ['Filter handle', 'Holds the basket of packed coffee and locks it into the machine.'],
  sock: [
    'Cloth filter on a stand',
    'A cotton bag hangs over the cup. Pour hot water over the grounds and it drips through.',
  ],
  colador: [
    'Cloth filter on a ring',
    'A cotton bag on a hoop. Cloth lets the oils through, so the cup is fuller than with paper.',
  ],
  kopisock: [
    'Long cloth filter',
    'Coffee steeps in the long sock inside a tall can, then is pulled up and poured again for strength.',
  ],
  guayoyera: [
    'Wire stand with a cloth filter',
    'The stand holds the bag open over a pot, leaving both hands free to pour and stir.',
  ],
  nel: [
    'Flannel filter',
    'Thick cloth and a very slow pour give a dense, silky cup. The cloth is kept wet between uses.',
  ],
  palmfilter: ['Palm fibre plug', 'A twist of clean fibre goes in the spout and holds back the grounds.'],
  kaapi: [
    'Two-part steel filter',
    'Coffee sits in the upper cup and drips overnight or for an hour into the lower one, making a strong decoction.',
  ],
  davara: ['Tumbler and bowl', 'The coffee is poured back and forth between the two to cool it and raise a froth.'],
  v60: [
    'Paper filter cone',
    'Water runs through a paper filter. Paper catches oils and dust, so the cup is clear and light.',
  ],
  chemex: ['Glass filter flask', 'Cone and jug in one piece of glass. Thick paper makes a very clean cup.'],
  server: ['Glass jug', 'Catches the coffee under a filter and shows how much has run through.'],
  press: [
    'Plunger pot',
    'Coarse coffee steeps for about four minutes. Then a metal mesh pushes the grounds to the bottom.',
  ],
  siphon: [
    'Vacuum pot',
    'Vapour pushes the water up to the coffee. When the flame goes out, the cooling flask pulls it back down through a filter.',
  ],
  cuccumella: ['Flip pot', 'Water boils in the lower half. Turn the whole pot over and it filters through the coffee.'],
  aeropress: ['Air press', 'Coffee steeps in a tube, then your hand pushes it through a small paper filter.'],
  colddrip: ['Cold drip tower', 'Iced water falls one drop at a time through the grounds, for many hours.'],
  dripmachine: ['Drip machine', 'Heats water, sprinkles it on a filter of grounds and fills a jug.'],
  percolator: ['Percolator', 'Boiling water rises up a tube and falls over the grounds again and again.'],
  lagreg: [
    'Two-level drip pot',
    'Coffee is packed in the pierced top. Hot water is added by the spoonful and drips down.',
  ],
  karlsbad: [
    'Porcelain drip pot',
    'All porcelain, even the double sieve. Without paper or metal, nothing changes the taste.',
  ],
  madambla: [
    'Enamel pot with a coffee bag',
    'A cloth bag hangs in the collar. Water is poured through it and the coffee stays hot in the tall pot.',
  ],
  dropelmina: [
    'Pot with a tap',
    'A pewter urn on three legs. Grounds settle at the bottom, and the tap sits just above them.',
  ],
  scale: ['Scale', 'Weighs coffee and water so that a good cup can be made again.'],
  olla: ['Clay cooking pot', 'Coffee simmers with sugar or spice. The clay warms slowly and adds its own smell.'],
  matka: ['Round clay pot', 'Heats gently over coals and keeps the coffee warm for a long time.'],
  sieu: ['Clay kettle', 'A clay pot with a side handle, kept on low charcoal so the coffee stays hot.'],
  saucepan: ['Saucepan', 'Water and coffee boil together. Leave it to settle, or strain it into cups.'],
  coffeepot: ['Enamel coffee pot', 'Coffee boils or stays warm on the stove. The low spout leaves the grounds behind.'],
  enamelpot: ['Enamel serving pot', 'Catches the filtered coffee and keeps it warm at the edge of the stove.'],
  copperpot: ['Copper coffee pot', 'Copper heats fast. Coarse coffee boils in it, then rests until the grounds sink.'],
  olleta: ['Tall metal jug', 'Coffee is boiled, covered and rested. The height keeps the grounds away from the lip.'],
  tincan: ['Tin with a handle', 'Boils a small amount of water quickly on the coals.'],
  kettle: ['Kettle', 'Boils the water. Let it stand for half a minute before pouring on ground coffee.'],
  gooseneck: [
    'Pouring kettle',
    'The thin, curved spout gives a slow, steady stream, so you choose where the water lands.',
  ],
  ekettle: ['Electric kettle', 'Boils water with no stove and switches itself off.'],
  thermos: ['Vacuum flask', 'Two walls with nothing between them keep coffee hot for hours.'],
  teapot: ['Porcelain teapot', 'Used for tea and coffee alike, and poured into small bowls.'],
  porcelainpot: ['Porcelain pot', 'Keeps the brew warm at the table.'],
  samovar: ['Samovar', 'A metal urn with a fire inside. Hot water runs from the tap all day.'],
  mortar: [
    'Mortar and pestle',
    'Pounds roasted beans to a coarse powder. The beat tells the neighbours that coffee is coming.',
  ],
  mihbaj: ['Carved wooden mortar', 'A tall mortar with a long pestle. It is played like a drum while the beans break.'],
  pilon: ['Tall wooden mortar', 'Cut from one log. A long, heavy pestle breaks the beans with its own weight.'],
  hawan: ['Brass mortar', 'Rings like a bell as it crushes beans and cardamom.'],
  stonemortar: ['Stone mortar', 'Heavy stone grinds the beans as well as pounding them.'],
  metate: ['Grinding stone', 'Beans are crushed on a sloping stone with a stone roller.'],
  handmill: ['Brass hand mill', 'Turn the crank and steel burrs grind the beans to a fine powder.'],
  boxmill: ['Box mill', 'Beans go in the bowl. Turn the crank, and the grounds fall into the little drawer.'],
  grinder: ['Electric grinder', 'Spinning burrs cut every bean to nearly the same size.'],
  pulper: ['Coffee pulper', 'A rough drum tears the red skin off the cherries, leaving the beans.'],
  grater: ['Grater', 'Rubs a hard block of cocoa or spice into fine shavings.'],
  pan: ['Roasting pan', 'Green beans are kept moving over the fire until they turn brown and crack.'],
  menkeshkesh: [
    'Flat roasting pan',
    'A thin iron plate on a long handle. Shake it all the time so that no bean burns.',
  ],
  mihmas: ['Long-handled roaster', 'A small iron dish with a rod to stir the beans over an open fire.'],
  comal: ['Clay griddle', 'A flat clay plate over the fire, for beans and tortillas alike.'],
  claypan: ['Clay roasting pan', 'Clay heats slowly, so the beans brown evenly.'],
  kazan: ['Iron cauldron', 'Heavy iron holds steady heat, for roasting beans or boiling a big batch.'],
  drum: ['Drum roaster', 'A turning drum tumbles the beans in hot air so they roast on every side.'],
  popper: ['Pressure popcorn roaster', 'A sealed iron drum turned over a flame. It opens with a bang.'],
  brazier: ['Charcoal stove', 'Glowing coals give a low, steady heat that suits slow brewing.'],
  fire: ['Open fire', 'Three stones and some wood. The oldest stove of all.'],
  lamp: ['Spirit lamp', 'A small, clean flame for heating glass.'],
  sand: ['Tray of hot sand', 'Pots sink into hot sand, which heats them evenly from every side.'],
  spoon: ['Spoon', 'Measures the coffee and stirs the cup.'],
  woodspoon: ['Wooden spoon', 'Stirs without scratching the pot.'],
  ladle: ['Long ladle', 'Lifts hot water or coffee out of a deep pot.'],
  stick: ['Bamboo stick', 'Stirs the grounds in a siphon without marking the glass.'],
  bombilla: ['Straw with a filter', 'The pierced end keeps leaves and grounds out of your mouth.'],
  molinillo: ['Wooden whisk', 'Spin the handle between your palms and the carved head raises a foam.'],
  whisk: ['Whisk', 'Beats air into coffee, sugar, milk or cream.'],
  frother: ['Milk frother', 'A tiny spinning coil whips air into milk or instant coffee.'],
  handmixer: ['Hand mixer', 'Whips cream to a soft foam that floats on the coffee.'],
  strainer: ['Strainer', 'Holds back the grounds as you pour.'],
  sieve: ['Fine sieve', 'A wire mesh that catches the grounds between pot and cup.'],
  pitcher: ['Jug', 'Steams milk, or throws coffee through the air to cool it and raise a froth.'],
  shaker: ['Shaker', 'Shakes hot coffee with ice until it is cold and foamy.'],
  tray: ['Serving tray', 'Carries pot, cups, water and something sweet to the guest.'],
  stand: ['Woven ring', 'Holds a round pot upright and protects the table.'],
  sugar: ['Sugar bowl', 'Sugar on the side, to bite, dip or stir in.'],
  basket: ['Basket tray', 'Tosses beans in the wind to blow the husks away, and carries them to the guests to smell.'],
  sack: ['Cloth sack', 'Holds beans while they rest, dry or travel.'],
  tongs: ['Tongs', 'Moves glowing charcoal under the pot.'],
  beds: ['Drying beds', 'Air moves above and below the beans, so they dry evenly.'],
  sachet: ['Instant coffee packet', 'Brewed coffee that has been dried. Just add hot water.'],
};
// places to touch on a model: name, what it does, and where it is
const P = {
  cezve: [
    ['Neck', 'Narrow, to hold the foam in.', 0.52, 1.18, 0.1],
    ['Handle', 'Long, so your hand stays away from the heat.', 1.7, 1.55, 0],
    ['Belly', 'Wide, to catch the heat.', 0, 0.5, 0.8],
  ],
  jebena: [
    ['Belly', 'Water and coffee boil here.', 0, 0.7, 1.03],
    ['Neck', 'Slows the boil and lets the grounds settle.', 0, 2.05, 0.22],
    ['Spout', 'Pours a thin stream from high up.', 1.32, 1.8, 0],
    ['Woven ring', 'Keeps the round pot from rolling.', 0, 0.05, 0.82],
  ],
  dallah: [
    ['Beak', 'Pours a thin stream.', 1.55, 2.05, 0],
    ['Lid spire', 'Stays cool enough to lift the lid.', 0, 2.75, 0.06],
    ['Handle', 'Curves far out from the hot metal.', -1.28, 1.5, 0],
  ],
  phin: [
    ['Lid', 'Keeps the heat in, then turns over to catch drips.', 0, 2.05, 0.4],
    ['Chamber', 'Holds the coffee under a press plate.', 0, 1.6, 0.54],
    ['Plate', 'Rests on the rim of the glass.', 0.6, 1.26, 0.5],
    ['Glass', 'Condensed milk waits at the bottom.', 0, 0.5, 0.56],
  ],
  moka: [
    ['Base', 'Fill with water up to the valve.', 0, 0.35, 0.78],
    ['Valve', 'Lets steam out if the pressure climbs too high.', 0, 0.62, 0.8],
    ['Basket', 'The coffee sits here, level and not packed.', 0.55, 1.02, 0.4],
    ['Top', 'The finished coffee gurgles up into it.', 0, 1.7, 0.76],
  ],
  espresso: [
    ['Group head', 'Hot water comes down here.', 0, 2.1, 1.18],
    ['Portafilter', 'Holds the packed coffee.', 0, 1.8, 2.0],
    ['Steam wand', 'Heats and foams milk.', 1.4, 1.5, 0.9],
    ['Cup rail', 'Keeps the cups warm.', -0.6, 2.85, 0],
  ],
  sock: [
    ['Stand', 'Holds the filter at the right height.', -1.12, 1.7, 0.12],
    ['Cloth bag', 'Fill it with coffee, then pour in water.', 0, 2.3, 0.46],
    ['Pot', 'Catches the coffee.', 0, 0.6, 0.75],
  ],
  colador: [
    ['Hoop', 'Keeps the bag open.', 0, 2.36, 0.53],
    ['Cloth bag', 'Rinse it with water only, never soap.', 0, 1.75, 0.4],
    ['Handle', 'Lets you lift the bag when it has drained.', 1.35, 2.42, 0],
  ],
  kopisock: [
    ['Long sock', 'Dark from years of coffee. It hangs right down into the can.', 0, 2.7, 0.42],
    ['Handle', 'Lifts the sock from one can to the next.', -1.4, 3.3, 0],
    ['Tall can', 'Coffee steeps in it and is poured from it.', 0, 0.8, 0.62],
  ],
  kaapi: [
    ['Upper cup', 'Coffee goes in, then hot water.', 0, 1.5, 0.54],
    ['Lower cup', 'The strong decoction gathers here.', 0, 0.5, 0.57],
    ['Davara', 'Pour back and forth to cool.', 1.75, 0.4, 1.1],
  ],
  v60: [
    ['Cone', 'Its ridges let air out as the water runs down.', 0, 2.1, 0.62],
    ['Paper', 'Rinse it first to wash away the paper taste.', 0, 2.6, 0.8],
    ['Jug', 'Shows how much has run through.', 0, 0.5, 0.82],
  ],
  chemex: [
    ['Filter', 'Thick paper, folded into a cone.', 0, 2.2, 0.72],
    ['Wooden collar', 'Lets you hold the hot glass.', 0, 1.3, 0.44],
    ['Flask', 'Holds the finished coffee.', 0, 0.4, 0.83],
  ],
  press: [
    ['Plunger', 'Push down slowly after four minutes.', 0, 3.4, 0.1],
    ['Mesh', 'Lets oil through and stops the grounds.', 0, 1.7, 0.6],
    ['Glass', 'Coffee steeps here.', 0, 0.9, 0.64],
  ],
  siphon: [
    ['Upper bowl', 'Coffee and water meet here.', 0, 2.8, 0.58],
    ['Lower flask', 'Water boils here, and coffee returns to it.', 0, 1.25, 0.7],
    ['Flame', 'Take it away and the coffee is pulled down.', 0, 0.55, 0.22],
  ],
  cuccumella: [
    ['Lower half', 'Water boils here first.', 0, 0.6, 0.62],
    ['Upper half', 'After the flip, coffee gathers here.', 0, 1.7, 0.6],
    ['Spout', 'It points down until the pot is turned.', 0.8, 1.85, 0],
  ],
  aeropress: [
    ['Plunger', 'Lean on it slowly.', 0, 2.8, 0.36],
    ['Tube', 'Coffee steeps for a minute or two.', 0, 1.8, 0.42],
    ['Filter cap', 'Holds a small disc of paper.', 0, 1.2, 0.7],
  ],
  mortar: [
    ['Pestle', 'Let its weight do the work.', 0.35, 2.4, 0.1],
    ['Bowl', 'Fill it one third, so the beans do not jump out.', 0, 1.4, 0.84],
  ],
  mihbaj: [
    ['Pestle', 'Strikes the bottom, then the side, for rhythm.', 0.3, 3.2, 0.1],
    ['Brass studs', 'Decoration, and pride of the house.', 0, 1.46, 0.72],
    ['Bowl', 'Narrow at the top to keep beans in.', 0, 2.2, 0.56],
  ],
  pilon: [
    ['Pestle', 'Held in both hands.', 0.5, 3.6, 0.1],
    ['Bowl', 'Hollowed from one log.', 0, 1.6, 0.92],
  ],
  hawan: [
    ['Pestle', 'Rings against the side.', 0.4, 2.1, 0.1],
    ['Bowl', 'Brass does not hold old smells.', 0, 1.0, 0.74],
  ],
  handmill: [
    ['Crank', 'Folds away inside the mill for travel.', 0.6, 2.7, 0],
    ['Top chamber', 'Takes one spoon of beans at a time.', 0, 1.7, 0.44],
    ['Bottom chamber', 'Pull it off to pour out the powder.', 0, 0.6, 0.44],
  ],
  boxmill: [
    ['Crank', 'One turn grinds a few beans.', 0.5, 2.25, 0.3],
    ['Bowl', 'Beans go in here.', 0, 1.7, 0.55],
    ['Drawer', 'Catches the grounds.', 0, 0.53, 0.8],
  ],
  pan: [
    ['Pan', 'One layer of beans, never more.', 0, 0.25, 1.3],
    ['Handle', 'Shake it the whole time.', 2.3, 0.45, 0],
  ],
  menkeshkesh: [
    ['Plate', 'Thin iron, so it heats at once.', 0, 0.12, 1.2],
    ['Handle', 'Long enough to sit back from the smoke.', 2.6, 0.38, 0],
  ],
  mihmas: [
    ['Dish', 'Holds a handful of green beans.', 0, 0.3, 0.95],
    ['Stirring rod', 'Keeps the beans turning.', 2.2, 0.85, 0.55],
  ],
  sand: [
    ['Hot sand', 'Push the pot deeper for more heat.', 0, 0.5, 1.3],
    ['Pot', 'Lift it as the foam climbs.', -0.7, 1.1, 0.1],
  ],
  samovar: [
    ['Tap', 'Runs hot water into the cup.', 0, 0.95, 1.4],
    ['Teapot', 'Strong brew keeps warm on top.', 0, 3.1, 0.3],
    ['Body', 'Coals burn in a tube inside.', 0, 1.5, 1.0],
  ],
  percolator: [
    ['Glass knob', 'Watch the colour of the coffee jump up.', 0, 2.0, 0.1],
    ['Pot', 'Water boils at the bottom.', 0, 0.6, 0.76],
  ],
  colddrip: [
    ['Water bowl', 'Holds iced water and a tiny valve.', 0, 3.1, 0.5],
    ['Coffee tube', 'The grounds sit here for hours.', 0, 1.6, 0.36],
    ['Flask', 'Fills one drop at a time.', 0, 0.5, 0.58],
  ],
  karlsbad: [
    ['Water spreader', 'Lets the water fall gently.', 0, 1.95, 0.52],
    ['Porcelain sieve', 'Two layers of fine slits replace the paper.', 0, 1.5, 0.5],
    ['Pot', 'Keeps the coffee warm.', 0, 0.6, 0.87],
  ],
  madambla: [
    ['Collar', 'The cloth bag hangs inside.', 0, 2.1, 0.55],
    ['Swan neck', 'Pours without a drip.', 1.4, 1.65, 0],
    ['Enamel', 'Glass baked onto steel.', 0, 0.8, 0.74],
  ],
  dropelmina: [
    ['Tap', 'Sits above the grounds, and drips if they clog it.', 0, 0.98, 1.05],
    ['Legs', 'Leave room for a small burner.', 0.85, 0.3, 0],
    ['Body', 'Pewter keeps its heat.', 0, 1.6, 0.78],
  ],
  gooseneck: [
    ['Spout', 'Thin and curved, for a slow pour.', 1.2, 0.8, 0],
    ['Handle', 'Set far back for balance.', -1.18, 0.55, 0],
  ],
};
const same = { briki: 'cezve', kanaka: 'cezve' };
export const base = (k) => k.split('~')[0]; // a shape without its material
export const learn = (key) => {
  const k = base(key);
  return L[k] || [k[0].toUpperCase() + k.slice(1), ''];
};
export const parts = (key) => {
  const k = base(key);
  return P[k] || P[same[k]] || [];
};
let index;
export const tools = async () =>
  (index ??= await fetch('data/tools.json')
    .then((r) => r.json())
    .catch(() => ({})));
export const lk = (t) => t.l || t.m; // the shape to draw for a country's tool
// true size: the tool on a ruler, beside a 7 cm coffee cup or a grown person, from the measures its
// source gives
const cm = (v) =>
    v >= 100
      ? `${(v / 100).toFixed(1).replace('.0', '')} m`
      : `${v % 1 && v < 30 ? v.toFixed(1).replace('.0', '') : Math.round(v)} cm`,
  vol = (v) => (v >= 1000 ? `${(v / 1000).toFixed(1).replace('.0', '')} litres` : `${Math.round(v)} ml`);
const BODY = {
  waist: [95, 'reaches the waist'],
  knee: [50, 'reaches the knee'],
  chest: [125, 'reaches the chest'],
  palm: [9, 'fits in the palm of a hand'],
  thimble: [4, 'no bigger than a thimble'],
  egg: [6, 'as big as an egg'],
};
const CUPV =
    '<svg class="ref" viewBox="0 0 92 70" aria-hidden="true"><path d="M8 4h58l-6 48q-2 12-14 12H28q-12 0-14-12z" fill="#fbf4e2" stroke="#3a2414" stroke-width="3" stroke-linejoin="round"/><path d="M65 14h8q14 0 12 15t-20 15" fill="none" stroke="#3a2414" stroke-width="4"/><path d="M2 67h70" stroke="#3a2414" stroke-width="4" stroke-linecap="round"/></svg>',
  MANV =
    '<svg class="ref" viewBox="0 0 60 165" aria-hidden="true"><path d="M30 2a11 11 0 110 23 11 11 0 010-23zM17 30q13-6 26 0 8 4 9 16l3 36q0 5-4 5t-5-5l-4-28-1 44 2 60q0 6-6 6t-6-6l-1-50-1 50q0 6-6 6t-6-6l2-60-1-44-4 28q-1 5-5 5t-4-5l3-36q1-12 9-16z" fill="#8a6a46"/></svg>';
export function trueSize(t) {
  const o = t.look?.length > 2 ? t.look[1] : null;
  if (!o) return '';
  const B = BODY[o.b],
    up =
      { pilon: 2.27, mortar: 1.6, mihbaj: 1.74, hawan: 1.6, stonemortar: 1.6 }[base(lk(t))] ||
      1 /* the pestle stands out above the bowl */,
    H = (o.h || B?.[0]) * up || 0,
    L = o.l,
    W = o.w,
    big = Math.max(H || 0, L || 0, W || 0),
    holds = o.ml ? `holds about ${vol(o.ml)}` : '';
  if (!big) return holds ? `<p class="tsh"><b>Size</b> ${holds[0].toUpperCase() + holds.slice(1)}.</p>` : '';
  const man = big > 62,
    ref = man ? 165 : 7,
    top = Math.max(big, ref),
    S = 122 / top,
    step = top <= 16 ? 5 : top <= 70 ? 10 : 50,
    K = lk(t),
    n = Math.floor(top / step + 0.001),
    h = L && !(o.h * up > L) ? null : H,
    pic = h
      ? `height:${(h * S).toFixed(1)}px`
      : L
        ? `width:${(L * S).toFixed(1)}px;height:${(L * S).toFixed(1)}px;object-fit:contain;object-position:50% 100%`
        : `width:${(W * S).toFixed(1)}px`;
  const say = [
      B && !o.h ? B[1] : '',
      o.h ? `${cm(o.h)} tall` : '',
      L ? `${cm(L)} long` : '',
      W ? `${cm(W)} across` : '',
      holds,
    ].filter(Boolean),
    first = say[0];
  return `<figure class="tsz"><div class="fit"><div class="szr"><svg class="rul" width="44" height="126" viewBox="0 0 44 126" aria-hidden="true">${Array.from(
    { length: n + 1 },
    (_, i) => {
      const y = (124 - i * step * S).toFixed(1);
      return `<path d="M30 ${y}h12" stroke="#7a5a38" stroke-width="1.5"/>${i && (n < 7 || i % 2 === 0) ? `<text x="27" y="${Math.max(9, +y + 3.5).toFixed(1)}" text-anchor="end">${i * step}</text>` : ''}`;
    },
  ).join(
    '',
  )}<path d="M42 ${(124 - n * step * S).toFixed(1)}V124" stroke="#7a5a38" stroke-width="1.5"/></svg><img class="th" data-th="z:${K}" alt="" style="${pic}">${(man ? MANV : CUPV).replace('<svg', `<svg style="height:${(ref * S).toFixed(1)}px"`)}</div></div><figcaption><b>True size</b> ${(B && !o.h) || /^\d/.test(first) === false ? first[0].toUpperCase() + first.slice(1) : 'About ' + first}${say.length > 1 ? ', ' + say.slice(1).join(', ') : ''}. ${man ? 'Beside it stands a person of 1.65 m.' : 'The cup beside it is 7 cm tall.'}</figcaption></figure>`;
}
// small things stand beside a big cup: when the row is wider than the card, everything on it gets
// smaller together, so the sizes stay true
export function fitSize(f) {
  const b = f.querySelector('.fit'),
    q = b?.firstElementChild;
  if (!q || !b.clientWidth) return;
  q.style.transform = '';
  const k = Math.min(
    1,
    b.clientWidth / q.offsetWidth,
    126 / Math.max(...[...q.children].map((e) => e.getBoundingClientRect().height)),
  );
  if (k < 1) q.style.transform = `scale(${k.toFixed(3)})`;
  q.style.setProperty('--f', Math.min(18, 10 / k).toFixed(1) + 'px');
}
document.addEventListener(
  'load',
  (e) => {
    const f = e.target.closest?.('.tsz');
    if (f) fitSize(f);
  },
  true,
);
addEventListener('resize', () => document.querySelectorAll('.tsz').forEach(fitSize));
// the card that appears on hover, on tap and on the brewing table
export function learnCard(k, t, o = {}) {
  const [n, how] = k.includes(':') ? ['', ''] : learn(k),
    N = new Set((index?.[base(k)] || []).map((x) => x[0])).size;
  return `${o.pic === false ? '' : th(k.includes(':') ? k : 't:' + k)}<div><small>${esc(!n ? 'The cup' : t && t.n !== n ? n : 'Instrument')}</small><strong>${esc(t?.n || n)}</strong>${t?.use ? `<p>${esc(t.use)}</p>` : ''}${how ? `<p class="how"><b>How it works</b> ${esc(how)}</p>` : ''}${N > 1 ? `<em>Used in ${N} countries</em>` : ''}${o.more || ''}</div>`;
}
