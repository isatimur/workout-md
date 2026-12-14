// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import iron from './iron.mjs';
import chalk from './chalk.mjs';
import lab from './lab.mjs';
import varsity from './varsity.mjs';
import studio from './studio.mjs';

export const THEMES = Object.fromEntries([iron, chalk, lab, varsity, studio].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'iron';
