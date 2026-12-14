// Build the website assets from the real engine. Never hand-draw a sample.
//   site/examples/<example>-<theme>.html  every example in every theme (the full set of pages)
//   site/shots/<theme>-<page>.jpg          plan, card, log and chart of the hero example, per theme
//   site/shots/ex-<example>.jpg            the first session card of every example, in its own theme
//   site/sitemap.xml                       the home page plus every example page
// Run: npm run site            (shots need Playwright and skill-kit; skip them with --no-shots)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderPlan, pageCount } from '../skills/workout-md/scripts/lib/render.mjs';
import { validate } from '../skills/workout-md/scripts/lib/validate.mjs';
import { THEME_IDS } from '../skills/workout-md/scripts/themes/index.mjs';

const SITE_URL = 'https://isatimur.github.io/workout-md/';
const HERO = 'push-pull-legs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const site = path.join(root, 'site');
const exDir = path.join(site, 'examples');
const shotDir = path.join(site, 'shots');
rmSync(exDir, { recursive: true, force: true });
rmSync(shotDir, { recursive: true, force: true });
for (const d of [exDir, shotDir]) mkdirSync(d, { recursive: true });

const examples = readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json')).sort();
const docs = {};
const pages = [];
for (const file of examples) {
  const name = path.basename(file, '.json');
  const doc = JSON.parse(readFileSync(path.join(root, 'examples', file), 'utf8'));
  const { errors } = validate(doc);
  if (errors.length) throw new Error(`${file}: ${errors.join('; ')}`);
  docs[name] = doc;
  for (const theme of THEME_IDS) {
    const out = path.join(exDir, `${name}-${theme}.html`);
    writeFileSync(out, renderPlan(doc, { theme }));
    pages.push({ out, name, theme });
  }
}
console.log(`rendered ${pages.length} pages into site/examples/`);

const today = new Date().toISOString().slice(0, 10);
const urls = [`  <url><loc>${SITE_URL}</loc><lastmod>${today}</lastmod></url>`]
  .concat(pages.map((p) => `  <url><loc>${SITE_URL}examples/${path.basename(p.out)}</loc></url>`));
writeFileSync(
  path.join(site, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
console.log(`wrote site/sitemap.xml: ${urls.length} URLs`);

if (!process.argv.includes('--no-shots')) {
  const { withBrowser } = await import('skill-kit');
  await withBrowser(async ({ page, open }) => {
    for (const p of pages) {
      const isHero = p.name === HERO;
      const isOwn = docs[p.name].theme === p.theme;
      if (!isHero && !isOwn) continue;
      await open(p.out);
      const fit = await page.evaluate(() => document.documentElement.dataset.fit);
      if (fit !== 'ok') throw new Error(`${p.out}: the text does not fit the page`);
      const els = await page.$$('.page');
      const n = docs[p.name].days.length;
      if (els.length !== pageCount(docs[p.name])) throw new Error(`${p.out}: expected ${pageCount(docs[p.name])} pages, found ${els.length}`);
      const shot = async (el, file) => {
        await el.screenshot({ path: path.join(shotDir, file), type: 'jpeg', quality: 86 });
        console.log(`shot site/shots/${file}`);
      };
      if (isHero) {
        await shot(els[0], `${p.theme}-plan.jpg`);
        await shot(els[1], `${p.theme}-card.jpg`);
        await shot(els[1 + n], `${p.theme}-log.jpg`);
        await shot(els[els.length - 1], `${p.theme}-chart.jpg`);
      }
      if (isOwn) await shot(els[1], `ex-${p.name}.jpg`);
    }
  }, { viewport: { width: 900, height: 1000 }, deviceScaleFactor: 2 });
}
