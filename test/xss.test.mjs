// Every piece of user text must reach the page escaped. Two layers:
//   1. known attack strings in every text field, theme and paper;
//   2. a seeded property test with random hostile text (replay with the seed).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderPlan, renderPreview } from '../skills/workout-md/scripts/lib/render.mjs';
import { THEME_IDS } from '../skills/workout-md/scripts/themes/index.mjs';
import { PAPER_IDS } from '../skills/workout-md/scripts/lib/papers.mjs';

const ATTACKS = [
  '<script>alert(1)</script>',
  '<img src=x onerror=alert(1)>',
  '"><svg onload=alert(1)>',
  "'><iframe src=javascript:alert(1)>",
  '</title><script>alert(1)</script>',
  '</style><script>alert(1)</script>',
  '- <b onmouseover=alert(1)>list item</b>',
  '&lt;script&gt; already escaped &amp; stays text',
];

/** A plan where one text slot holds the attack. `slot` names the field. */
function plan(slot, text) {
  const t = (name, fallback) => (slot === name ? text : fallback);
  return {
    title: t('title', 'Title'),
    kicker: t('kicker', 'Kicker'),
    footer: t('footer', 'Footer'),
    weeks: 3,
    maxes: { [t('maxkey', 'squat')]: 140 },
    progression: { text: t('progtext', 'Add weight'), weeklyAdd: 2.5 },
    labels: { session: t('label', 'Session') },
    days: [
      {
        name: t('dayname', 'Day'),
        focus: t('focus', 'Focus'),
        exercises: [
          { name: t('exname', 'Squat'), sets: 3, reps: t('reps', 5), load: '80%', max: t('maxkey', 'squat'), rest: t('rest', 90), notes: t('notes', 'Notes') },
          { name: 'Plank', sets: 2, time: t('time', 30) },
        ],
      },
    ],
  };
}
const SLOTS = ['title', 'kicker', 'footer', 'progtext', 'label', 'dayname', 'focus', 'exname', 'reps', 'rest', 'notes', 'time', 'maxkey'];

/** The only <script> in a page is the fit script; no tag carries an on* handler. */
function assertSafe(html, label) {
  assert.equal((html.match(/<script\b/gi) || []).length, 1, `${label}: one script only`);
  // Look at attribute names only: drop quoted values, which hold escaped text.
  for (const [tag] of html.matchAll(/<[a-z][^>]*>/gi)) {
    const bare = tag.replace(/"[^"]*"/g, '""');
    assert.doesNotMatch(bare, /\son[a-z]+\s*=/i, `${label}: event handler attribute in ${tag.slice(0, 80)}`);
    assert.doesNotMatch(bare, /javascript:/i, `${label}: javascript: URL in ${tag.slice(0, 80)}`);
  }
  // The engine writes <svg> and <b> itself; those never carry attacker attributes (checked above).
  assert.doesNotMatch(html, /<(img|iframe)\b/i, `${label}: injected tag`);
  assert.doesNotMatch(html, /<b [^>]*onmouse/i, `${label}: injected b tag`);
  assert.doesNotMatch(html, /<[^>]*>[^<]*<script>alert/i, `${label}: injected script`);
}

test('attack strings in every text field, theme and paper are escaped', () => {
  for (const attack of ATTACKS) {
    for (const slot of SLOTS) {
      const doc = plan(slot, attack);
      for (const theme of THEME_IDS) {
        for (const paper of PAPER_IDS) assertSafe(renderPlan(doc, { theme, paper }), `${slot}/${theme}/${paper}: ${attack}`);
      }
    }
  }
});

test('the lang attribute cannot break out of its quotes', () => {
  const html = renderPlan({ ...plan('title', 'T'), lang: 'en" onload="alert(1)' });
  assert.match(html, /lang="en&quot; onload=&quot;alert\(1\)"/);
  assertSafe(html, 'lang');
});

test('chart aria-labels and captions escape exercise names', () => {
  const html = renderPlan(plan('exname', '"><svg onload=alert(1)>'), { part: 'chart' });
  assert.match(html, /aria-label="&quot;&gt;&lt;svg onload=alert\(1\)&gt;"/);
  assertSafe(html, 'chart');
});

test('preview escapes too', () => {
  assertSafe(renderPreview(plan('title', ATTACKS[0])), 'preview title');
  assertSafe(renderPreview(plan('exname', ATTACKS[2])), 'preview exercise');
});

// mulberry32: small, fast, deterministic.
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PIECES = ['<', '>', '"', "'", '&', '/', '=', 'script', 'onerror', ' ', '\n', '- ', 'مرحبا', 'שלום', '種', '🏋', 'é', 'x', String.fromCharCode(0x202e), String.fromCharCode(0)];

test('property: random hostile text never injects markup', () => {
  const SEED = 20261214;
  const CASES = 200;
  const r = rng(SEED);
  const text = (max) => Array.from({ length: 1 + Math.floor(r() * max) }, () => PIECES[Math.floor(r() * PIECES.length)]).join('');
  for (let i = 0; i < CASES; i++) {
    const slot = SLOTS[i % SLOTS.length];
    const doc = plan(slot, text(30));
    const theme = THEME_IDS[i % THEME_IDS.length];
    try {
      assertSafe(renderPlan(doc, { theme }), `case ${i}`);
    } catch (e) {
      e.message += `\n(seed ${SEED}, case ${i}, slot ${slot})`;
      throw e;
    }
  }
});
