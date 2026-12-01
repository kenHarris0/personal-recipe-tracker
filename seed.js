const mongoose = require('mongoose');
const Recipe = require('./models/Recipe');

const STARTERS = [
  {
    title: 'Hearthside Stew',
    icon: 'pot',
    time: '1 hr 45 min',
    servings: 4,
    difficulty: 2,
    ingredients: [
      '600 g beef chuck, cubed',
      '2 tbsp flour',
      '2 tbsp olive oil',
      '1 onion, chopped',
      '2 cloves garlic',
      '3 carrots, in chunks',
      '3 potatoes, in chunks',
      '2 tbsp tomato paste',
      '1 L beef stock',
      '2 sprigs thyme, 1 bay leaf',
      'salt & pepper',
    ],
    steps: [
      'Toss the beef in flour, salt and pepper.',
      'Brown the beef in oil in a heavy pot, in batches. Set aside.',
      'Soften the onion and garlic in the same pot, then stir in the tomato paste.',
      'Return the beef, pour in the stock, add thyme and bay. Simmer covered for 1 hour.',
      'Add carrots and potatoes; simmer 30–40 min more until tender.',
      'Season to taste and serve with crusty bread.',
    ],
    notes: 'Even better the next day, once the flavours have had a long nap.',
  },
  {
    title: 'Forest Mushroom Toast',
    icon: 'mushroom',
    time: '20 min',
    servings: 2,
    difficulty: 1,
    ingredients: [
      '250 g mixed mushrooms, sliced',
      '2 tbsp butter',
      '1 clove garlic, minced',
      '1 tsp fresh thyme',
      'splash of cream (optional)',
      '2 thick slices sourdough',
      'salt, pepper, parsley',
    ],
    steps: [
      'Toast the bread until golden and crisp.',
      "Melt butter in a hot pan and add mushrooms in one layer. Don't stir for 2 minutes.",
      'Add garlic and thyme; cook until the mushrooms are browned.',
      'Splash in cream, season, and pile onto the toast. Scatter parsley.',
    ],
    notes: "Don't crowd the pan. Crowded mushrooms steam instead of sizzle.",
  },
  {
    title: 'Honey Oat Bread',
    icon: 'bread',
    time: '3 hr',
    servings: 10,
    difficulty: 3,
    ingredients: [
      '500 g bread flour',
      '80 g rolled oats',
      '7 g instant yeast',
      '10 g salt',
      '3 tbsp honey',
      '350 ml warm water',
      '2 tbsp butter, melted',
    ],
    steps: [
      'Mix flour, oats, yeast and salt in a large bowl.',
      'Add honey, warm water and butter; bring together into a shaggy dough.',
      'Knead for 10 minutes until smooth and springy.',
      'Cover and let rise 1–1.5 hours until doubled.',
      'Shape into a loaf, place in a greased tin and rise 45 minutes more.',
      'Bake at 200°C / 400°F for 30–35 minutes, until it sounds hollow when tapped.',
    ],
    notes: "Brush the top with honey while it's still warm.",
  },
  {
    title: 'Moonberry Potion',
    icon: 'potion',
    time: '5 min',
    servings: 1,
    difficulty: 1,
    ingredients: ['1 cup frozen blueberries', '1 banana', '½ cup yogurt', '½ cup milk', '1 tsp honey', 'pinch of cinnamon'],
    steps: ['Add everything to a blender.', 'Blend until smooth and violet.', 'Pour into your fanciest bottle and drink before sunrise.'],
    notes: 'Grants +2 energy. Side effects may include a purple moustache.',
  },
];

// Seeds starter recipes only on the very first run, so deleting them all doesn't bring them back.
async function seedOnFirstRun() {
  const meta = mongoose.connection.db.collection('meta');
  const already = await meta.findOne({ _id: 'seeded' });
  if (already) return;
  if ((await Recipe.countDocuments()) === 0) {
    for (const r of STARTERS) await Recipe.create(r); // sequential so createdAt order is stable
    console.log(`Seeded ${STARTERS.length} starter recipes.`);
  }
  await meta.insertOne({ _id: 'seeded', at: new Date() });
}

module.exports = { seedOnFirstRun };
