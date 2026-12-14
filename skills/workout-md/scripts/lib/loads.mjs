// Loads: percentages of a max, plate rounding, weekly progression, and number formats.
// All load maths lives here so the tests can pin it down.

export const UNITS = ['kg', 'lb'];
export const DEFAULT_STEP = { kg: 2.5, lb: 5 };
const PERCENT = /^\s*(\d+(?:\.\d+)?)\s*%\s*$/;

/** The plate step for a document: the user's number, or 2.5 kg / 5 lb. */
export function plateStep(doc) {
  return doc.plateStep ?? DEFAULT_STEP[doc.units || 'kg'];
}

/** Round to the nearest multiple of step. Halves round up. Kills float noise. */
export function roundTo(value, step) {
  const r = Math.round(value / step + 1e-9) * step;
  return Math.round(r * 1000) / 1000;
}

/** The number in "75%", or null when the load is not a percentage. */
export function percentOf(load) {
  if (typeof load !== 'string') return null;
  const m = PERCENT.exec(load);
  return m ? Number(m[1]) : null;
}

/**
 * The load for one exercise in one week (week 1 is the first), rounded to the plate step.
 * Numbers are used as given. "NN%" is NN percent of doc.maxes[exercise.max].
 * Progression: weeklyAdd adds that much each week after the first; for a percentage load,
 * weeklyPercent adds percentage points instead when it is set.
 * Returns null for an exercise with no load (bodyweight or timed work).
 */
export function loadFor(ex, doc, week = 1) {
  if (ex.load === undefined || ex.load === null) return null;
  const step = plateStep(doc);
  const prog = doc.progression || {};
  const w = Math.max(0, week - 1);
  const pct = percentOf(ex.load);
  let raw;
  if (pct !== null) {
    const max = doc.maxes?.[ex.max];
    if (typeof max !== 'number') return null;
    raw = prog.weeklyPercent !== undefined ? (max * (pct + prog.weeklyPercent * w)) / 100 : (max * pct) / 100 + (prog.weeklyAdd || 0) * w;
  } else {
    raw = ex.load + (prog.weeklyAdd || 0) * w;
  }
  return Math.max(0, roundTo(raw, step));
}

/** 80 -> "80", 82.5 -> "82.5". */
export function fmtNum(n) {
  return String(Math.round(n * 100) / 100);
}

/** "4 × 5" or "3 × 45 s". */
export function fmtScheme(ex) {
  const amount = ex.time !== undefined ? fmtTime(ex.time) : String(ex.reps);
  return `${ex.sets} × ${amount}`;
}

/** Seconds (number) or text. 90 -> "90 s", 120 -> "2 min". */
export function fmtTime(t) {
  if (typeof t !== 'number') return String(t);
  return t % 60 === 0 ? `${t / 60} min` : `${t} s`;
}

export const fmtRest = fmtTime;

/** True when at least one exercise has a numeric load, so a progress chart makes sense. */
export function hasLoads(doc) {
  return doc.days.some((d) => d.exercises.some((ex) => loadFor(ex, doc, 1) !== null));
}
