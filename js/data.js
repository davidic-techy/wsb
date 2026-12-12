/* WSB Supermarket — sample catalogue, aisles and delivery zones.
   All prices are sample prices in Nigerian Naira for the prototype. */

window.WSB = window.WSB || {};

WSB.aisles = [
  { id: 'fresh',      name: 'Fresh produce',      img: 'assets/img/tomatoes-close.jpg', blurb: 'Tomatoes, peppers, yam, plantain and greens' },
  { id: 'meat',       name: 'Meat and poultry',   img: 'assets/img/beef-board.webp',    blurb: 'Beef and chicken, cut and chilled' },
  { id: 'dairy',      name: 'Dairy and eggs',     img: 'assets/img/eggs.jpg',           blurb: 'Milk, yoghurt, butter, cheese, eggs' },
  { id: 'bakery',     name: 'Bakery',             img: 'assets/img/bread-board.webp',   blurb: 'Bread and pastries baked each morning' },
  { id: 'pantry',     name: 'Pantry and grains',  img: 'assets/img/rice.jpg',           blurb: 'Rice, beans, garri, oils and pasta' },
  { id: 'drinks',     name: 'Beverages',          img: 'assets/img/juice-pair.jpg',     blurb: 'Juice, water, coffee and tea' },
  { id: 'snacks',     name: 'Snacks',             img: 'assets/img/cookies.jpg',        blurb: 'Chips, biscuits and chocolate' },
  { id: 'toiletries', name: 'Toiletries',         img: 'assets/img/toothpaste.jpg',     blurb: 'Soap, oral care and tissue' },
  { id: 'household',  name: 'Household',          img: 'assets/img/sponge-pair.jpg',    blurb: 'Cleaning and kitchen supplies' }
];

WSB.products = [
  // Fresh produce
  { id: 'tomatoes',  name: 'Fresh tomatoes',          aisle: 'fresh', unit: '1 kg basket',     price: 3500,  was: 4200, img: 'assets/img/tomatoes.jpg',  popular: 1, best: 1, desc: 'Firm, ripe tomatoes for stew and jollof, picked over by hand so you get no soft ones.' },
  { id: 'peppers',   name: 'Red bell pepper (tatashe)', aisle: 'fresh', unit: '1 kg',          price: 4000,  img: 'assets/img/peppers.jpg',   popular: 1, desc: 'Sweet red tatashe with thick walls, the base of a rich, deep-coloured stew.' },
  { id: 'plantain',  name: 'Ripe plantain',           aisle: 'fresh', unit: 'Bunch of 6',      price: 4500,  img: 'assets/img/plantain.jpg',  popular: 1, best: 1, desc: 'Yellow, just-ripe plantain for dodo. Ready to fry in a day or two.' },
  { id: 'plantain-green', name: 'Unripe plantain',    aisle: 'fresh', unit: 'Bunch of 6',      price: 4200,  img: 'assets/img/plantain-green.jpg', desc: 'Firm green plantain for boiling, porridge or chips.' },
  { id: 'yam',       name: 'Yam tuber',               aisle: 'fresh', unit: 'Medium, about 2.5 kg', price: 6500, was: 7500, img: 'assets/img/yam.jpg', best: 1, desc: 'A sound, medium tuber with no soft spots. Good for boiling, frying or pounding.' },
  { id: 'onions',    name: 'Red onions',              aisle: 'fresh', unit: '1 kg',            price: 2200,  img: 'assets/img/onions.jpg',    desc: 'Dry, firm red onions that keep well in a cool cupboard.' },
  { id: 'oranges',   name: 'Sweet oranges',           aisle: 'fresh', unit: '6 pieces',        price: 2500,  img: 'assets/img/oranges.jpg',   popular: 1, desc: 'Juicy oranges for eating or squeezing.' },
  { id: 'avocado',   name: 'Avocado',                 aisle: 'fresh', unit: '3 pieces',        price: 3000,  was: 3600, img: 'assets/img/avocado.jpg', desc: 'Creamy avocados, firm on delivery and ready to eat in two or three days.' },
  { id: 'greens',    name: 'Fresh ugwu leaves',       aisle: 'fresh', unit: 'Large bunch',     price: 1000,  img: 'assets/img/greens.jpg',    desc: 'Bright, tender ugwu for egusi, edikaikong and vegetable soup.' },

  // Meat and poultry
  { id: 'chicken',   name: 'Chicken thighs',          aisle: 'meat', unit: '1 kg',             price: 7500,  img: 'assets/img/chicken.jpg',   popular: 1, best: 1, desc: 'Skin-on chicken thighs, cleaned and chilled. Delivered in an insulated bag.' },
  { id: 'beef',      name: 'Beef ribeye',             aisle: 'meat', unit: '1 kg',             price: 14500, img: 'assets/img/beef.jpg',      desc: 'Well-marbled ribeye from our butcher counter, cut to order.' },
  { id: 'beef-stew', name: 'Stewing beef',            aisle: 'meat', unit: '1 kg',             price: 9500,  was: 10500, img: 'assets/img/beef-board.webp', desc: 'Lean cubes of beef for stew and pepper soup.' },

  // Dairy and eggs
  { id: 'eggs',      name: 'Farm eggs',               aisle: 'dairy', unit: 'Crate of 30',     price: 6800,  img: 'assets/img/eggs.jpg',      popular: 1, best: 1, desc: 'Large brown eggs from farms around Ibadan, packed in a full crate.' },
  { id: 'milk',      name: 'Fresh full-cream milk',   aisle: 'dairy', unit: '1 litre',         price: 3200,  img: 'assets/img/milk.jpg',      desc: 'Pasteurised full-cream milk. Keep chilled.' },
  { id: 'yoghurt',   name: 'Greek-style yoghurt',     aisle: 'dairy', unit: '500 g',           price: 3800,  was: 4500, img: 'assets/img/yoghurt.jpg', desc: 'Thick, plain yoghurt with no added sugar.' },
  { id: 'butter',    name: 'Salted butter',           aisle: 'dairy', unit: '250 g',           price: 4500,  img: 'assets/img/butter.jpg',    desc: 'Creamy salted butter for bread and baking.' },
  { id: 'cheese',    name: 'Cheddar slices',          aisle: 'dairy', unit: '200 g, 10 slices', price: 5200, img: 'assets/img/cheese.jpg',    desc: 'Mild cheddar, sliced for sandwiches.' },

  // Bakery
  { id: 'bread',     name: 'Sliced white bread',      aisle: 'bakery', unit: 'Large loaf',     price: 1800,  img: 'assets/img/bread.jpg',     popular: 1, best: 1, desc: 'Soft sliced bread from our in-store bakery, baked before 6am.' },
  { id: 'wheat-bread', name: 'Wholewheat loaf',       aisle: 'bakery', unit: 'Large loaf',     price: 2300,  img: 'assets/img/bread-board.webp', desc: 'A hearty wholewheat loaf with a crisp crust.' },
  { id: 'croissant', name: 'Butter croissants',       aisle: 'bakery', unit: 'Pack of 4',      price: 4000,  img: 'assets/img/croissant.jpg', desc: 'Flaky all-butter croissants, baked in store every morning.' },

  // Pantry and grains
  { id: 'rice',      name: 'Long-grain parboiled rice', aisle: 'pantry', unit: '5 kg bag',     price: 12500, was: 13900, img: 'assets/img/rice.jpg',  popular: 1, best: 1, desc: 'Stone-free, long-grain parboiled rice that cooks up separate and fluffy.' },
  { id: 'beans',     name: 'Red beans',               aisle: 'pantry', unit: '2 kg',           price: 6000,  img: 'assets/img/beans.jpg',     best: 1, desc: 'Clean, sorted red beans for porridge and moi moi.' },
  { id: 'garri',     name: 'Yellow garri',            aisle: 'pantry', unit: '2 kg',           price: 3600,  img: 'assets/img/garri.jpg',     desc: 'Crisp, sour yellow garri for soaking or eba.' },
  { id: 'palm-oil',  name: 'Red palm oil',            aisle: 'pantry', unit: '2 litres',       price: 6500,  was: 7200, img: 'assets/img/palm-oil.jpg', best: 1, desc: 'Pure, unadulterated red palm oil for soups and stews.' },
  { id: 'veg-oil',   name: 'Vegetable oil',           aisle: 'pantry', unit: '3 litres',       price: 9800,  img: 'assets/img/veg-oil.jpg',   desc: 'Refined vegetable oil for frying and cooking.' },
  { id: 'spaghetti', name: 'Spaghetti',               aisle: 'pantry', unit: '500 g',          price: 1300,  img: 'assets/img/spaghetti.jpg', popular: 1, desc: 'Durum wheat spaghetti that holds its bite.' },
  { id: 'honey',     name: 'Pure honey',              aisle: 'pantry', unit: '500 g jar',      price: 5500,  img: 'assets/img/honey.webp',     desc: 'Raw honey from beekeepers in Oyo State.' },
  { id: 'oats',      name: 'Rolled oats',             aisle: 'pantry', unit: '1 kg',           price: 4800,  img: 'assets/img/oats.jpg',      desc: 'Whole rolled oats for porridge and baking.' },

  // Beverages
  { id: 'juice',     name: 'Orange juice',            aisle: 'drinks', unit: '1 litre',        price: 2900,  img: 'assets/img/juice.jpg',     popular: 1, desc: '100% orange juice with no added sugar.' },
  { id: 'water',     name: 'Table water',             aisle: 'drinks', unit: '12 × 75 cl',     price: 3000,  img: 'assets/img/water.jpg',     best: 1, desc: 'A pack of twelve 75 cl bottles of purified table water.' },
  { id: 'coffee',    name: 'Whole coffee beans',      aisle: 'drinks', unit: '500 g',          price: 9000,  was: 10500, img: 'assets/img/coffee.jpg', desc: 'Medium-roast arabica beans from the Mambilla Plateau.' },
  { id: 'tea',       name: 'Black tea',               aisle: 'drinks', unit: '50 bags',        price: 2200,  img: 'assets/img/tea.jpg',       desc: 'A strong, bright black tea.' },

  // Snacks
  { id: 'plantain-chips', name: 'Plantain chips',     aisle: 'snacks', unit: '150 g',          price: 900,   img: 'assets/img/plantain-chips.jpg', popular: 1, desc: 'Thin, crunchy plantain chips, lightly salted.' },
  { id: 'chocolate', name: 'Dark chocolate',          aisle: 'snacks', unit: '100 g bar',      price: 3000,  img: 'assets/img/chocolate.jpg', desc: '70% dark chocolate made with Nigerian cocoa.' },
  { id: 'cookies',   name: 'Chocolate chip cookies',  aisle: 'snacks', unit: 'Pack of 12',     price: 2500,  was: 3000, img: 'assets/img/cookies.jpg', desc: 'Chewy cookies baked in our bakery.' },

  // Toiletries
  { id: 'soap',      name: 'Bathing soap',            aisle: 'toiletries', unit: '4 bars',     price: 2800,  img: 'assets/img/soap.jpg',      desc: 'Gentle, lightly scented soap bars.' },
  { id: 'toothpaste', name: 'Toothpaste and brush set', aisle: 'toiletries', unit: '140 g + brush', price: 2400, img: 'assets/img/toothpaste.jpg', desc: 'Fluoride toothpaste with a soft-bristle brush.' },
  { id: 'tissue',    name: 'Toilet tissue',           aisle: 'toiletries', unit: '12 rolls',   price: 6500,  was: 7400, img: 'assets/img/toilet-roll.jpg', best: 1, desc: 'Soft two-ply toilet tissue.' },

  // Household
  { id: 'sponges',   name: 'Scrub sponges',           aisle: 'household', unit: 'Pack of 5',   price: 1800,  img: 'assets/img/sponges.webp',  desc: 'Two-sided sponges for dishes and pots.' },
  { id: 'sponge-pair', name: 'Kitchen sponge cloths', aisle: 'household', unit: 'Pack of 3',  price: 1500,  img: 'assets/img/sponge-pair.jpg', desc: 'Soft sponge cloths for wiping counters.' },

  // Bundle shown in the promotion
  { id: 'market-box', name: 'Saturday market box',    aisle: 'fresh', unit: 'Feeds 4 for a week', price: 18500, was: 22400, img: 'assets/img/tomato-stall.jpg', hidden: 1,
    desc: 'Tomatoes, tatashe, red onions, ripe plantain, a yam tuber and two bunches of ugwu, packed together.' }
];

/* Delivery zones in Ibadan: fee in Naira. */
WSB.zones = [
  { id: 'bodija',   name: 'Bodija',          fee: 1000 },
  { id: 'agodi',    name: 'Agodi GRA',       fee: 1000 },
  { id: 'jericho',  name: 'Jericho',         fee: 1500 },
  { id: 'iyaganku', name: 'Iyaganku GRA',    fee: 1500 },
  { id: 'ringroad', name: 'Ring Road',       fee: 1500 },
  { id: 'mokola',   name: 'Mokola',          fee: 1500 },
  { id: 'samonda',  name: 'Samonda and UI',  fee: 1500 },
  { id: 'oluyole',  name: 'Oluyole Estate',  fee: 2000 },
  { id: 'challenge', name: 'Challenge',      fee: 2000 },
  { id: 'akobo',    name: 'Akobo',           fee: 2500 }
];

WSB.freeDeliveryOver = 30000;
WSB.sameDayCutoff = 14; // order before 2pm for same-day delivery
WSB.slots = [
  { id: '9',  label: '9–11am',  start: 9 },
  { id: '11', label: '11am–1pm', start: 11 },
  { id: '13', label: '1–3pm',   start: 13 },
  { id: '15', label: '3–5pm',   start: 15 },
  { id: '17', label: '5–7pm',   start: 17 }
];
