const { Schema, model } = require('mongoose');

// Must match the pixel icons defined in public/app.js
const ICONS = ['pot', 'bread', 'cake', 'fish', 'salad', 'meat', 'potion', 'egg', 'mushroom', 'pie'];

const line = (max) => ({ type: String, trim: true, maxlength: [max, `Each line can be at most ${max} characters.`] });

const recipeSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, 'Every recipe needs a name.'],
      trim: true,
      maxlength: [60, 'Recipe names can be at most 60 characters.'],
    },
    icon: { type: String, enum: { values: ICONS, message: 'Unknown icon.' }, default: 'pot' },
    time: { type: String, trim: true, maxlength: [20, 'Time can be at most 20 characters.'], default: '' },
    servings: { type: Number, min: [1, 'Serves at least 1.'], max: [99, 'Serves at most 99.'] },
    difficulty: { type: Number, min: 1, max: 5, default: 1 },
    ingredients: [line(120)],
    steps: [line(500)],
    notes: { type: String, trim: true, maxlength: [300, 'Notes can be at most 300 characters.'], default: '' },
  },
  { timestamps: true }
);

recipeSchema.path('ingredients').validate((a) => a.length > 0, 'Add at least one ingredient.');
recipeSchema.path('ingredients').validate((a) => a.length <= 40, 'Too many ingredients (max 40).');
recipeSchema.path('steps').validate((a) => a.length > 0, 'Add at least one step.');
recipeSchema.path('steps').validate((a) => a.length <= 30, 'Too many steps (max 30).');

module.exports = model('Recipe', recipeSchema);
module.exports.ICONS = ICONS;
