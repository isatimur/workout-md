// Engine tests: validation, load maths, rendering, direction, schema agreement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validate, LIMITS, REQUIRED } from '../skills/workout-md/scripts/lib/validate.mjs';
import { renderPlan, renderPreview, pageCount, axis, PARTS } from '../skills/workout-md/scripts/lib/render.mjs';
import { loadFor, roundTo, percentOf, fmtNum, fmtScheme, fmtTime, plateStep, hasLoads } from '../skills/workout-md/scripts/lib/loads.mjs';
import { textDir, langDir, esc } from '../skills/workout-md/scripts/lib/text.mjs';
import { PAPERS, PAPER_IDS } from '../skills/workout-md/scripts/lib/papers.mjs';
import { THEMES, THEME_IDS } from '../skills/workout-md/scripts/themes/index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = fs.readdirSync(path.join(root, 'examples')).filter((f) => f.endsWith('.json'));
const load = (f) => JSON.parse(fs.readFileSync(path.join(root, 'examples', f), 'utf8'));
const count = (html, re) => (html.match(re) || []).length;
const base = { title: 'Base block', days: [{ name: 'Day', exercises: [{ name: 'Squat', sets: 3, reps: 5, load: 100 }] }] };
const withEx = (ex, extra = {}) => ({ ...base, ...extra, days: [{ name: 'Day', exercises: [ex] }] });

test('there are at least five examples, and every one is valid', () => {
  assert.ok(examples.length >= 5);
  for (const f of examples) assert.deepEqual(validate(load(f)).errors, [], f);
});

test('validate: required fields, unknown fields, limits, enums', () => {
  assert.deepEqual(validate(base), { errors: [], warnings: [] });
  assert.match(validate({ days: base.days }).errors.join(), /"title" is required/);
  assert.match(validate({ title: 'x' }).errors.join(), /"days" is required/);
  assert.match(validate({ ...base, colour: 'red' }).errors.join(), /unknown field "colour"/);
  assert.match(validate({ ...base, title: 'x'.repeat(81) }).errors.join(), /81 characters; the limit is 80/);
  assert.match(validate({ ...base, theme: 'neon' }).errors.join(), /"theme" is "neon"/);
  assert.match(validate({ ...base, paper: 'a3' }).errors.join(), /"paper" is "a3"/);
  assert.match(validate({ ...base, units: 'st' }).errors.join(), /"units" is "st"/);
  assert.match(validate({ ...base, lang: 'english!' }).errors.join(), /"lang"/);
  assert.match(validate({ ...base, weeks: 0 }).errors.join(), /"weeks"/);
  assert.match(validate({ ...base, plateStep: 0 }).errors.join(), /"plateStep"/);
  assert.match(validate([]).errors.join(), /one JSON object/);
  assert.match(validate(null).errors.join(), /one JSON object/);
});

test('validate: days and exercises name the exact place of the problem', () => {
  assert.match(validate(withEx({ name: 'Squat', sets: 3 })).errors.join(), /days\[0\]\.exercises\[0\] needs exactly one of "reps" or "time"/);
  assert.match(validate(withEx({ name: 'Squat', sets: 3, reps: 5, time: 30 })).errors.join(), /exactly one of/);
  assert.match(validate(withEx({ name: 'Squat', sets: 0, reps: 5 })).errors.join(), /sets must be a whole number from 1 to 8/);
  assert.match(validate(withEx({ name: '', sets: 3, reps: 5 })).errors.join(), /name is required/);
  assert.match(validate(withEx({ name: 'S', sets: 3, reps: 5, speed: 1 })).errors.join(), /unknown field "speed"/);
  assert.match(validate({ ...base, days: [] }).errors.join(), /"days" is required/);
  assert.match(validate({ ...base, days: [{ name: 'D', exercises: [] }] }).errors.join(), /exercises is required/);
});

test('validate: a percentage load needs a max that exists', () => {
  assert.match(validate(withEx({ name: 'S', sets: 3, reps: 5, load: '80%' })).errors.join(), /max is required with a percentage load/);
  assert.match(validate(withEx({ name: 'S', sets: 3, reps: 5, load: '80%', max: 'squat' })).errors.join(), /"squat" is not in "maxes"/);
  assert.deepEqual(validate(withEx({ name: 'S', sets: 3, reps: 5, load: '80%', max: 'squat' }, { maxes: { squat: 140 } })).errors, []);
  assert.match(validate(withEx({ name: 'S', sets: 3, reps: 5, load: 'heavy' })).errors.join(), /load must be a number/);
  assert.match(validate(withEx({ name: 'S', sets: 3, reps: 5, max: 'squat' }, { maxes: { squat: 140 } })).errors.join(), /no effect without a percentage/);
  assert.match(validate({ ...base, maxes: { squat: -5 } }).errors.join(), /maxes\.squat/);
});

test('validate: warns when a weekly progression has no weeks', () => {
  assert.equal(validate({ ...base, progression: { weeklyAdd: 2.5 } }).warnings.length, 1);
  assert.equal(validate({ ...base, weeks: 6, progression: { weeklyAdd: 2.5 } }).warnings.length, 0);
});

test('limits count characters, not UTF-16 units', () => {
  assert.deepEqual(validate({ ...base, kicker: '🏋'.repeat(40) }).errors, []);
  assert.equal(validate({ ...base, kicker: '🏋'.repeat(41) }).errors.length, 1);
});

test('the skill copy of the schema matches schema/, and both match the engine', () => {
  const a = fs.readFileSync(path.join(root, 'schema/workout-md.schema.json'), 'utf8');
  const b = fs.readFileSync(path.join(root, 'skills/workout-md/schema.json'), 'utf8');
  assert.equal(b, a, 'copy schema/workout-md.schema.json to skills/workout-md/schema.json');
  const schema = JSON.parse(a);
  assert.deepEqual(schema.properties.theme.enum, THEME_IDS);
  assert.deepEqual(schema.properties.paper.enum, PAPER_IDS);
  assert.deepEqual(schema.required, REQUIRED);
  for (const [k, max] of Object.entries(LIMITS)) assert.equal(schema.properties[k].maxLength, max, k);
});

test('roundTo rounds to the plate step, halves up, without float noise', () => {
  assert.equal(roundTo(46.875, 2.5), 47.5);
  assert.equal(roundTo(113.4, 2.5), 112.5);
  assert.equal(roundTo(113.75, 2.5), 115);
  assert.equal(roundTo(143.5, 5), 145);
  assert.equal(roundTo(141, 5), 140);
  assert.equal(roundTo(0.1 + 0.2, 0.1), 0.3);
  assert.equal(roundTo(20, 1.25), 20);
  assert.equal(roundTo(33.3, 1), 33);
});

test('percentage loads come from the max and round to the plate step', () => {
  const doc = { units: 'kg', plateStep: 2.5, maxes: { squat: 140, bench: 100 } };
  assert.equal(loadFor({ load: '80%', max: 'bench' }, doc), 80);
  assert.equal(loadFor({ load: '78%', max: 'squat' }, doc), 110); // 109.2 -> 110
  assert.equal(loadFor({ load: '82.5%', max: 'squat' }, doc), 115); // 115.5 -> 115
  assert.equal(loadFor({ load: '67%', max: 'bench' }, doc), 67.5); // 67 -> 67.5
  assert.equal(loadFor({ load: '72.5%', max: 'squat' }, { ...doc, plateStep: 5 }), 100); // 101.5 -> 100
  assert.equal(loadFor({ load: 62.5 }, doc), 62.5);
  assert.equal(loadFor({ load: 62 }, doc), 62.5, 'absolute loads round too');
  assert.equal(loadFor({}, doc), null, 'no load means bodyweight');
  assert.equal(loadFor({ load: '80%', max: 'missing' }, doc), null);
});

test('plate step defaults: 2.5 kg and 5 lb; lb plans round to 5', () => {
  assert.equal(plateStep({}), 2.5);
  assert.equal(plateStep({ units: 'lb' }), 5);
  assert.equal(plateStep({ units: 'lb', plateStep: 2.5 }), 2.5);
  const doc = { units: 'lb', maxes: { squat: 315 } };
  assert.equal(loadFor({ load: '75%', max: 'squat' }, doc), 235); // 236.25 -> 235
  assert.equal(loadFor({ load: '72.5%', max: 'squat' }, doc), 230); // 228.375 -> 230
});

test('progression: weeklyAdd and weeklyPercent', () => {
  const doc = { plateStep: 2.5, maxes: { bench: 100 }, progression: { weeklyAdd: 2.5 } };
  assert.equal(loadFor({ load: 60 }, doc, 1), 60);
  assert.equal(loadFor({ load: 60 }, doc, 4), 67.5);
  assert.equal(loadFor({ load: '80%', max: 'bench' }, doc, 3), 85);
  const pct = { plateStep: 2.5, maxes: { bench: 100 }, progression: { weeklyPercent: 2.5 } };
  assert.equal(loadFor({ load: '80%', max: 'bench' }, pct, 1), 80);
  assert.equal(loadFor({ load: '80%', max: 'bench' }, pct, 3), 85);
  assert.equal(loadFor({ load: '80%', max: 'bench' }, { maxes: { bench: 100 } }, 5), 80, 'no progression, no change');
});

test('formats and helpers', () => {
  assert.equal(percentOf('75%'), 75);
  assert.equal(percentOf(' 72.5 % '), 72.5);
  assert.equal(percentOf('75'), null);
  assert.equal(percentOf(75), null);
  assert.equal(fmtNum(82.5), '82.5');
  assert.equal(fmtNum(80), '80');
  assert.equal(fmtScheme({ sets: 4, reps: 5 }), '4 × 5');
  assert.equal(fmtScheme({ sets: 3, time: 45 }), '3 × 45 s');
  assert.equal(fmtScheme({ sets: 3, reps: '8-10' }), '3 × 8-10');
  assert.equal(fmtTime(120), '2 min');
  assert.equal(fmtTime(90), '90 s');
  assert.equal(fmtTime('1 min'), '1 min');
  assert.equal(hasLoads(base), true);
  assert.equal(hasLoads(withEx({ name: 'Plank', sets: 3, time: 40 })), false);
});

test('chart axis covers the planned loads with room', () => {
  const a = axis([80, 82.5, 85, 87.5, 90, 92.5], 2.5);
  assert.equal(a.lo, 77.5);
  assert.ok(a.lo + a.unit * a.rows >= 92.5 + 2.5);
  assert.equal(a.unit % 2.5, 0);
  assert.equal(axis([5], 2.5).lo, 2.5);
  assert.equal(axis([0], 2.5).lo, 0);
});

test('render: pages per part, page size, theme CSS, fit script', () => {
  const doc = load('push-pull-legs.json');
  for (const theme of THEME_IDS) {
    for (const paper of PAPER_IDS) {
      const html = renderPlan(doc, { theme, paper });
      const p = PAPERS[paper];
      assert.match(html, new RegExp(`@page\\{size:${p.w}mm ${p.h}mm;margin:0\\}`));
      assert.equal(count(html, /<article class="page /g), pageCount(doc));
      assert.match(html, new RegExp(`theme-${theme}`));
      assert.match(html, /data-fit="pending"/);
    }
  }
  assert.equal(pageCount(doc), 8);
  for (const part of PARTS) assert.equal(count(renderPlan(doc, { part }), /<article class="page /g), pageCount(doc, part), part);
  assert.equal(pageCount(doc, 'plan'), 1);
  assert.equal(pageCount(doc, 'cards'), 3);
});

test('render: a plan with no loads has no chart page', () => {
  const doc = load('home-bodyweight.json');
  assert.equal(hasLoads(doc), false);
  assert.equal(pageCount(doc), 7);
  assert.doesNotMatch(renderPlan(doc), /<article class="page k-chart/);
  assert.equal(count(renderPlan(doc), /<article class="page /g), 7);
});

test('render: the computed loads reach the page, and --week moves them', () => {
  const doc = load('push-pull-legs.json');
  const w1 = renderPlan(doc, { part: 'cards', week: 1 });
  const w4 = renderPlan(doc, { part: 'cards', week: 4 });
  assert.match(w1, /80 kg/);
  assert.match(w4, /87.5 kg/);
  assert.match(w1, /Week 1 \/ 6/);
  assert.match(w4, /Week 4 \/ 6/);
  assert.throws(() => renderPlan(doc, { week: 7 }), /outside the plan/);
  assert.throws(() => renderPlan(doc, { week: 0 }), /outside the plan/);
});

test('render: options override the document; unknown theme, paper and part throw', () => {
  const doc = { ...load('push-pull-legs.json'), theme: 'chalk' };
  assert.match(renderPlan(doc), /theme-chalk/);
  assert.doesNotMatch(renderPlan(doc, { theme: 'iron' }), /theme-chalk/);
  assert.throws(() => renderPlan(doc, { theme: 'neon' }), /unknown theme/);
  assert.throws(() => renderPlan(doc, { paper: 'a3' }), /unknown paper/);
  assert.throws(() => renderPlan(doc, { part: 'cover' }), /unknown part/);
  assert.doesNotMatch(renderPlan(doc, { webfonts: false }), /fonts\.googleapis/);
  assert.match(renderPlan(doc), /fonts\.googleapis/);
});

test('preview: a card and a log sheet per theme, with labels', () => {
  const doc = load('push-pull-legs.json');
  const html = renderPreview(doc);
  assert.equal(count(html, /<figure class="preview">/g), THEME_IDS.length);
  assert.equal(count(html, /<article class="page /g), THEME_IDS.length * 2);
  for (const id of THEME_IDS) assert.match(html, new RegExp(`${id} <span>· ${esc(THEMES[id].label)}`));
  assert.equal(count(renderPreview(doc, { themes: ['iron'] }), /<figure/g), 1);
});

test('right-to-left and non-Latin text', () => {
  assert.equal(textDir('مرحبا'), 'rtl');
  assert.equal(textDir('שלום'), 'rtl');
  assert.equal(textDir('123 hello'), 'ltr');
  assert.equal(langDir('ar'), 'rtl');
  assert.equal(langDir('fa-IR'), 'rtl');
  assert.equal(langDir('pt-BR'), 'ltr');
  const doc = load('arabic-strength.json');
  assert.deepEqual(validate(doc).errors, []);
  const html = renderPlan(doc);
  assert.match(html, /<html lang="ar" dir="rtl"/);
  assert.match(html, /<h1 class="p-title" dir="auto">خطة القوة الأسبوعية<\/h1>/);
  assert.match(html, /الحصة 01/, 'labels are replaced');
  assert.match(html, /ضغط البنش/);
  const jp = renderPlan({ title: 'スクワット週間', days: [{ name: '脚の日', exercises: [{ name: 'スクワット', sets: 3, reps: 5 }] }] });
  assert.match(jp, /スクワット週間/);
  assert.match(jp, /<html lang="en" dir="ltr"/);
  const ru = renderPlan({ title: 'Силовой блок', days: [{ name: 'Ноги', exercises: [{ name: 'Присед', sets: 3, reps: 5 }] }] });
  assert.match(ru, /Присед/);
});

test('labels: unknown keys and long values are rejected', () => {
  assert.match(validate({ ...base, labels: { sessions: 'x' } }).errors.join(), /unknown key "sessions"/);
  assert.match(validate({ ...base, labels: { session: 'x'.repeat(31) } }).errors.join(), /labels\.session/);
});

test('every theme has an id, label, mood, fonts and scoped CSS', () => {
  assert.equal(THEME_IDS.length, 5);
  for (const [id, t] of Object.entries(THEMES)) {
    assert.equal(t.id, id);
    for (const k of ['label', 'mood', 'css']) assert.equal(typeof t[k], 'string', `${id}.${k}`);
    assert.ok(Array.isArray(t.fonts) && t.fonts.length);
    for (const rule of t.css.split('}').map((r) => r.trim()).filter(Boolean)) {
      assert.match(rule, new RegExp(`^\\.theme-${id}`), `${id}: scope every rule to .theme-${id}: ${rule.slice(0, 60)}`);
    }
  }
});
