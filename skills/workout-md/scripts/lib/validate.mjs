// Validate a training plan. Zero dependencies: this mirrors schema/workout-md.schema.json,
// and test/engine.test.mjs keeps the two in step.

import { THEME_IDS } from '../themes/index.mjs';
import { PAPER_IDS } from './papers.mjs';
import { UNITS, percentOf } from './loads.mjs';
import { charCount } from './text.mjs';

export const LIMITS = { title: 80, kicker: 40, footer: 120 };
export const REQUIRED = ['title', 'days'];
export const LABEL_KEYS = ['session', 'week', 'plan', 'log', 'chart', 'set', 'reps', 'exercise', 'name', 'date', 'progression', 'rest', 'planned'];
const FIELDS = ['$schema', 'title', 'kicker', 'footer', 'units', 'plateStep', 'maxes', 'weeks', 'progression', 'days', 'labels', 'theme', 'paper', 'lang'];
const DAY_FIELDS = ['name', 'focus', 'exercises'];
const EX_FIELDS = ['name', 'sets', 'reps', 'time', 'load', 'max', 'rest', 'notes'];
const PROG_FIELDS = ['text', 'weeklyAdd', 'weeklyPercent'];
const LANG = /^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/;
export const MAX_DAYS = 7;
export const MAX_EXERCISES = 10;
export const MAX_SETS = 8;
export const MAX_WEEKS = 24;

const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const isText = (v) => typeof v === 'string' && v.trim() !== '';
const long = (s, max) => typeof s === 'string' && charCount(s) > max;

/** Check a document. Returns { errors, warnings }; errors block rendering. */
export function validate(doc) {
  const errors = [];
  const warnings = [];
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) {
    return { errors: ['the file must hold one JSON object'], warnings };
  }
  for (const key of Object.keys(doc)) {
    if (!FIELDS.includes(key)) errors.push(`unknown field "${key}" (allowed: ${FIELDS.slice(1).join(', ')})`);
  }
  if (!isText(doc.title)) errors.push('"title" is required and must be non-empty text');
  for (const key of ['$schema', 'kicker', 'footer', 'theme', 'paper', 'lang', 'units']) {
    if (doc[key] !== undefined && typeof doc[key] !== 'string') errors.push(`"${key}" must be text`);
  }
  for (const [key, max] of Object.entries(LIMITS)) {
    if (long(doc[key], max)) errors.push(`"${key}" has ${charCount(doc[key])} characters; the limit is ${max}`);
  }
  if (typeof doc.theme === 'string' && !THEME_IDS.includes(doc.theme)) errors.push(`"theme" is "${doc.theme}"; use one of: ${THEME_IDS.join(', ')}`);
  if (typeof doc.paper === 'string' && !PAPER_IDS.includes(doc.paper)) errors.push(`"paper" is "${doc.paper}"; use one of: ${PAPER_IDS.join(', ')}`);
  if (typeof doc.units === 'string' && !UNITS.includes(doc.units)) errors.push(`"units" is "${doc.units}"; use "kg" or "lb"`);
  if (typeof doc.lang === 'string' && !LANG.test(doc.lang)) errors.push(`"lang" is "${doc.lang}"; use a language tag such as "en", "pt-BR" or "ar"`);
  if (doc.plateStep !== undefined && !(isNum(doc.plateStep) && doc.plateStep > 0 && doc.plateStep <= 50)) {
    errors.push('"plateStep" must be a number above 0 and at most 50 (the smallest jump your plates allow, such as 2.5)');
  }
  if (doc.weeks !== undefined && !(Number.isInteger(doc.weeks) && doc.weeks >= 1 && doc.weeks <= MAX_WEEKS)) {
    errors.push(`"weeks" must be a whole number from 1 to ${MAX_WEEKS}`);
  }

  const maxes = doc.maxes;
  if (maxes !== undefined) {
    if (!maxes || typeof maxes !== 'object' || Array.isArray(maxes)) errors.push('"maxes" must be an object such as {"squat": 140}');
    else {
      for (const [k, v] of Object.entries(maxes)) {
        if (!(isNum(v) && v > 0)) errors.push(`maxes.${k} must be a number above 0`);
        if (charCount(k) > 30) errors.push(`maxes key "${k.slice(0, 12)}…" is longer than 30 characters`);
      }
    }
  }

  const prog = doc.progression;
  if (prog !== undefined) {
    if (!prog || typeof prog !== 'object' || Array.isArray(prog)) errors.push('"progression" must be an object such as {"text": "Add 2.5 kg a week", "weeklyAdd": 2.5}');
    else {
      for (const k of Object.keys(prog)) if (!PROG_FIELDS.includes(k)) errors.push(`progression: unknown field "${k}" (allowed: ${PROG_FIELDS.join(', ')})`);
      if (prog.text !== undefined && (typeof prog.text !== 'string' || charCount(prog.text) > 160)) errors.push('progression.text must be text of at most 160 characters');
      for (const k of ['weeklyAdd', 'weeklyPercent']) {
        if (prog[k] !== undefined && !(isNum(prog[k]) && prog[k] >= -50 && prog[k] <= 50)) errors.push(`progression.${k} must be a number from -50 to 50`);
      }
    }
  }

  if (doc.labels !== undefined) {
    if (!doc.labels || typeof doc.labels !== 'object' || Array.isArray(doc.labels)) errors.push('"labels" must be an object of text');
    else {
      for (const [k, v] of Object.entries(doc.labels)) {
        if (!LABEL_KEYS.includes(k)) errors.push(`labels: unknown key "${k}" (allowed: ${LABEL_KEYS.join(', ')})`);
        else if (typeof v !== 'string' || v.trim() === '' || charCount(v) > 30) errors.push(`labels.${k} must be text of 1 to 30 characters`);
      }
    }
  }

  if (!Array.isArray(doc.days) || doc.days.length === 0) errors.push(`"days" is required: a list of 1 to ${MAX_DAYS} training days`);
  else {
    if (doc.days.length > MAX_DAYS) errors.push(`"days" has ${doc.days.length} entries; the limit is ${MAX_DAYS}`);
    doc.days.forEach((day, i) => {
      const at = `days[${i}]`;
      if (!day || typeof day !== 'object' || Array.isArray(day)) return void errors.push(`${at} must be an object`);
      for (const k of Object.keys(day)) if (!DAY_FIELDS.includes(k)) errors.push(`${at}: unknown field "${k}" (allowed: ${DAY_FIELDS.join(', ')})`);
      if (!isText(day.name)) errors.push(`${at}.name is required and must be non-empty text`);
      else if (long(day.name, 40)) errors.push(`${at}.name is longer than 40 characters`);
      if (day.focus !== undefined && (typeof day.focus !== 'string' || charCount(day.focus) > 60)) errors.push(`${at}.focus must be text of at most 60 characters`);
      if (!Array.isArray(day.exercises) || day.exercises.length === 0) return void errors.push(`${at}.exercises is required: a list of 1 to ${MAX_EXERCISES} exercises`);
      if (day.exercises.length > MAX_EXERCISES) errors.push(`${at}.exercises has ${day.exercises.length} entries; the limit is ${MAX_EXERCISES}`);
      day.exercises.forEach((ex, j) => checkExercise(ex, `${at}.exercises[${j}]`, doc, errors));
    });
  }

  if (!errors.length && doc.weeks === undefined && (prog?.weeklyAdd || prog?.weeklyPercent)) {
    warnings.push('the progression adds load each week, but "weeks" is not set; the plan covers week 1 only');
  }
  return { errors, warnings };
}

function checkExercise(ex, at, doc, errors) {
  if (!ex || typeof ex !== 'object' || Array.isArray(ex)) return void errors.push(`${at} must be an object`);
  for (const k of Object.keys(ex)) if (!EX_FIELDS.includes(k)) errors.push(`${at}: unknown field "${k}" (allowed: ${EX_FIELDS.join(', ')})`);
  if (!isText(ex.name)) errors.push(`${at}.name is required and must be non-empty text`);
  else if (long(ex.name, 60)) errors.push(`${at}.name is longer than 60 characters`);
  if (!(Number.isInteger(ex.sets) && ex.sets >= 1 && ex.sets <= MAX_SETS)) errors.push(`${at}.sets must be a whole number from 1 to ${MAX_SETS}`);
  const hasReps = ex.reps !== undefined;
  const hasTime = ex.time !== undefined;
  if (hasReps === hasTime) errors.push(`${at} needs exactly one of "reps" or "time"`);
  if (hasReps && !((Number.isInteger(ex.reps) && ex.reps >= 1 && ex.reps <= 200) || (isText(ex.reps) && charCount(ex.reps) <= 12))) {
    errors.push(`${at}.reps must be a whole number or short text such as "8-10" or "AMRAP"`);
  }
  if (hasTime && !((isNum(ex.time) && ex.time > 0 && ex.time <= 3600) || (isText(ex.time) && charCount(ex.time) <= 12))) {
    errors.push(`${at}.time must be seconds (a number) or short text such as "45 s"`);
  }
  if (ex.rest !== undefined && !((isNum(ex.rest) && ex.rest >= 0 && ex.rest <= 3600) || (isText(ex.rest) && charCount(ex.rest) <= 12))) {
    errors.push(`${at}.rest must be seconds (a number) or short text such as "2 min"`);
  }
  if (ex.notes !== undefined && (typeof ex.notes !== 'string' || charCount(ex.notes) > 120)) errors.push(`${at}.notes must be text of at most 120 characters`);
  if (ex.load !== undefined) {
    const pct = percentOf(ex.load);
    if (pct !== null) {
      if (!(pct > 0 && pct <= 150)) errors.push(`${at}.load "${ex.load}" must be a percentage from above 0 to 150`);
      if (!isText(ex.max)) errors.push(`${at}.max is required with a percentage load: name a key in "maxes"`);
      else if (!(doc.maxes && isNum(doc.maxes[ex.max]))) errors.push(`${at}.max "${ex.max}" is not in "maxes"; add it, for example "maxes": {"${ex.max}": 100}`);
    } else if (!(isNum(ex.load) && ex.load >= 0 && ex.load <= 1000)) {
      errors.push(`${at}.load must be a number (in ${doc.units || 'kg'}) or a percentage such as "75%"`);
    }
  } else if (ex.max !== undefined) {
    errors.push(`${at}.max has no effect without a percentage "load"`);
  }
}
