# Hearthbook 🍲

A cozy, indie-game styled recipe book. Flip pages in 3D, tick off ingredients, and write new recipes. Recipes are stored in MongoDB.

## Run

```bash
npm install
npm start          # or: npm run dev  (auto-restarts on changes)
```

Open http://localhost:3000.

MongoDB defaults to `mongodb://127.0.0.1:27017/hearthbook`. To change it, copy `.env.example` to `.env` and edit `MONGODB_URI`.
On the very first run, four starter recipes are added.

## Controls

- **← / →** (or PageUp/PageDown): turn pages. **Home**: contents. **End**: new recipe.
- Click the **curled page corners**, the **◀ ▶** buttons, or the **bookmark tabs** on the right.
- Click an entry in **Contents** to riffle straight to that recipe.
- **+ New** tab → fill in the fresh page → **Ink it in!**
- On a recipe: **Revise** edits it, **Tear out** deletes it.

## Structure

```
server.js          Express API + static hosting
models/Recipe.js   Mongoose schema & validation
seed.js            starter recipes (first run only)
public/            the book UI: index.html, style.css, app.js
```

API: `GET/POST /api/recipes`, `GET/PUT/DELETE /api/recipes/:id`.

All pixel art is drawn in code (`ICONS` in `public/app.js`), and the sounds are synthesized with WebAudio, so there are no asset files.
