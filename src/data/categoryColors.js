// src/data/categoryColors.js
import { HABIT_CATEGORIES } from './habits';

const CATEGORY_COLORS = {};
HABIT_CATEGORIES.forEach(c => {
  CATEGORY_COLORS[c.id] = c.color;
});

export default CATEGORY_COLORS;
