require('dotenv').config({ path: ['.env.local', '.env'], quiet: true });
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const Recipe = require('./models/Recipe');
const { seedOnFirstRun } = require('./seed');

const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/hearthbook';

const app = express();
const redact = (uri) => uri.replace(/\/\/([^:/@]+):[^@]*@/,'//$1:****@');

app.get('/healthz', (req, res) => res.send('ok'));

// Optional single-user login via HTTP Basic Auth (any username, APP_PASSWORD as password).
const APP_PASSWORD = process.env.APP_PASSWORD;
if (APP_PASSWORD) {
  const crypto = require('crypto');
  const expected = crypto.createHash('sha256').update(APP_PASSWORD).digest();
  app.use((req, res, next) => {
    const [scheme, encoded] = (req.headers.authorization || '').split(' ');
    const pass = scheme === 'Basic' && encoded ? Buffer.from(encoded, 'base64').toString().split(':').slice(1).join(':') : '';
    const given = crypto.createHash('sha256').update(pass).digest();
    if (crypto.timingSafeEqual(given, expected)) return next();
    res.set('WWW-Authenticate', 'Basic realm="Hearthbook"').status(401).send('Login required.');
  });
}
app.use(express.json({ limit: '100kb' }));
app.use(express.static(path.join(__dirname, 'public')));

const cleanLines = (a) => (Array.isArray(a) ? a.map((s) => String(s).trim()).filter(Boolean) : []);

// Only accept known fields from the client.
function pickRecipe(b = {}) {
  return {
    title: typeof b.title === 'string' ? b.title : undefined,
    icon: b.icon,
    time: typeof b.time === 'string' ? b.time : '',
    servings: b.servings === '' || b.servings == null ? undefined : Number(b.servings),
    difficulty: b.difficulty == null ? 1 : Math.round(Number(b.difficulty)),
    ingredients: cleanLines(b.ingredients),
    steps: cleanLines(b.steps),
    notes: typeof b.notes === 'string' ? b.notes : '',
  };
}

const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

app.get('/api/recipes', wrap(async (req, res) => {
  res.json(await Recipe.find().sort({ createdAt: 1 }));
}));

app.get('/api/recipes/:id', wrap(async (req, res) => {
  const recipe = await Recipe.findById(req.params.id);
  if (!recipe) return res.status(404).json({ error: 'Recipe not found.' });
  res.json(recipe);
}));

app.post('/api/recipes', wrap(async (req, res) => {
  const recipe = await Recipe.create(pickRecipe(req.body));
  res.status(201).json(recipe);
}));

app.put('/api/recipes/:id', wrap(async (req, res) => {
  const recipe = await Recipe.findById(req.params.id);
  if (!recipe) return res.status(404).json({ error: 'Recipe not found.' });
  recipe.set(pickRecipe(req.body));
  await recipe.save();
  res.json(recipe);
}));

app.delete('/api/recipes/:id', wrap(async (req, res) => {
  const recipe = await Recipe.findByIdAndDelete(req.params.id);
  if (!recipe) return res.status(404).json({ error: 'Recipe not found.' });
  res.status(204).end();
}));

app.use('/api', (req, res) => res.status(404).json({ error: 'No such API route.' }));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON.' });
  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: Object.values(err.errors).map((e) => e.message).join(' ') });
  }
  if (err.name === 'CastError') return res.status(404).json({ error: 'Recipe not found.' });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong in the kitchen.' });
});

(async () => {
  try {
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
    console.log(`Connected to MongoDB at ${redact(MONGODB_URI)}`);
    await seedOnFirstRun();
  } catch (err) {
    console.error(`Could not connect to MongoDB at ${redact(MONGODB_URI)}\n${err.message}`);
    console.error('Is mongod running? Set MONGODB_URI in .env to point elsewhere.');
    process.exit(1);
  }
  app.listen(PORT, () => console.log(`Hearthbook is open at http://localhost:${PORT}`));
})();
