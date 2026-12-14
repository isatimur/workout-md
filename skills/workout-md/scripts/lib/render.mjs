// Render a training plan to one self-contained HTML file, print-ready.
// Pages: a weekly plan sheet, one card per session, one log sheet per session,
// and a progress chart grid. @page matches the paper, and a small inline script
// shrinks the text of each page until it fits (data-fit="ok" on <html>).

import { esc, langDir } from './text.mjs';
import { PAPERS, DEFAULT_PAPER } from './papers.mjs';
import { THEMES, THEME_IDS, DEFAULT_THEME } from '../themes/index.mjs';
import { loadFor, fmtNum, fmtScheme, fmtRest, plateStep, hasLoads, percentOf } from './loads.mjs';

export const PARTS = ['all', 'plan', 'cards', 'log', 'chart'];

export const LABELS = {
  session: 'Session',
  week: 'Week',
  plan: 'Weekly plan',
  log: 'Training log',
  chart: 'Progress chart',
  set: 'Set',
  reps: 'reps',
  exercise: 'Exercise',
  name: 'Name',
  date: 'Date',
  progression: 'Progression',
  rest: 'Rest',
  planned: 'Planned',
};

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact;-webkit-text-size-adjust:100%}
body{background:#d9d9d4;min-height:100vh;display:flex;flex-wrap:wrap;gap:36px;justify-content:center;align-items:flex-start;padding:36px 16px}
.page{--bg:#fff;--ink:#111;--acc:#c00;--acc-ink:#fff;--acc-text:var(--acc);--mute:#666;--rule:#111;--hair:rgba(0,0,0,.25);--hf:Georgia,serif;--bf:system-ui,sans-serif;
  position:relative;flex:none;width:var(--w);height:var(--h);overflow:hidden;display:flex;flex-direction:column;background:var(--bg);color:var(--ink);font-family:var(--bf);
  font-size:calc(var(--k) * var(--scale, 1) * 9.5pt);line-height:1.25;padding:calc(var(--k)*9mm);box-shadow:0 1px 2px rgba(0,0,0,.1),0 14px 36px rgba(0,0,0,.18);overflow-wrap:anywhere}
.page.k-plan,.page.k-log,.page.k-chart{--bg:var(--sheet,#fff);--ink:var(--sheet-ink,#111);--rule:var(--sheet-rule,#111);--mute:var(--sheet-mute,#666);--hair:var(--sheet-hair,rgba(0,0,0,.22));--acc-text:var(--sheet-acc-text,var(--acc))}
.p-head{flex:none;position:relative}
.p-kicker{font-family:var(--lf,var(--bf));font-size:.78em;letter-spacing:.14em;text-transform:uppercase;color:var(--mute);font-weight:600}
.p-title{font-family:var(--hf);font-weight:var(--hw,700);font-style:var(--hs,normal);text-transform:var(--ht,none);font-size:2.5em;line-height:1;letter-spacing:var(--hls,0);margin-top:.15em}
.k-card .p-title{font-size:3.7em;line-height:.92}
.p-meta{font-size:.84em;margin-top:.55em;color:var(--mute)}
.p-tag{display:inline-block;margin-top:.7em;background:var(--acc);color:var(--acc-ink);font-family:var(--hf);font-weight:var(--hw,700);font-style:var(--hs,normal);text-transform:var(--ht,none);font-size:1.45em;line-height:1;padding:.32em .7em .26em}
.p-body{flex:1 1 auto;min-height:0;overflow:hidden;margin-top:calc(var(--k)*4.5mm)}
.p-foot{flex:none;display:flex;justify-content:space-between;gap:1em;margin-top:calc(var(--k)*3mm);padding-top:calc(var(--k)*2mm);border-top:.3mm solid var(--rule);font-size:.74em;color:var(--mute)}
.days{display:grid;grid-template-columns:repeat(var(--cols,1),minmax(0,1fr));gap:calc(var(--k)*4.2mm) calc(var(--k)*6mm)}
.day-h{display:flex;align-items:baseline;gap:.5em;font-family:var(--hf);font-weight:var(--hw,700);font-style:var(--hs,normal);text-transform:var(--ht,none);font-size:1.18em;line-height:1.1;border-bottom:.45mm solid var(--rule);padding-bottom:.22em;margin-bottom:.15em}
.day-h b{color:var(--acc-text);font-weight:inherit}
.day-h i{font:normal 600 .62em var(--bf);text-transform:uppercase;letter-spacing:.1em;color:var(--mute);margin-inline-start:auto;text-align:end}
table.ex{width:100%;border-collapse:collapse;font-size:.88em}
table.ex td{padding:.3em .3em;border-bottom:.2mm solid var(--hair);vertical-align:top}
.ex td.nm{width:100%}
.ex .nm small{display:block;color:var(--mute);font-size:.8em;line-height:1.2}
.ex .sc,.ex .ld,.ex .rs{white-space:nowrap;text-align:end}
.ex .sc,.ex .ld{font-weight:700}
.ex .rs{color:var(--mute);font-size:.9em}
.prog{margin-top:calc(var(--k)*4.5mm);font-size:.88em;line-height:1.4}
.prog b{font-family:var(--hf);text-transform:uppercase;letter-spacing:.08em;margin-inline-end:.5em;color:var(--acc-text)}
.lifts{list-style:none;height:100%;display:flex;flex-direction:column}
.lifts li{flex:1 1 auto;max-height:calc(var(--k)*25mm);display:grid;grid-template-columns:1.7em minmax(0,1fr) auto;gap:0 .7em;align-items:center;padding:.62em 0;border-bottom:.25mm solid var(--hair)}
.lifts .n{font-family:var(--hf);font-weight:var(--hw,700);font-style:var(--hs,normal);font-size:1.7em;line-height:1;color:var(--acc-text)}
.lifts .nm{font-weight:700;font-size:1.2em;line-height:1.1;text-transform:var(--nt,none)}
.lifts .nm small{display:block;font-weight:400;text-transform:none;color:var(--mute);font-size:.72em;margin-top:.25em;line-height:1.25}
.lifts .sc{text-align:end;font-family:var(--hf);font-weight:var(--hw,700);font-style:var(--hs,normal);font-size:1.4em;line-height:1.05;white-space:nowrap}
.lifts .sc span{display:block;font:600 .62em var(--bf);font-style:normal;color:var(--mute);margin-top:.2em;letter-spacing:.04em}
.fields{display:flex;gap:1.4em;margin-bottom:.9em;font-size:.86em}
.fields span{flex:1;border-bottom:.3mm solid var(--rule);padding-bottom:1em;color:var(--mute)}
table.log{width:100%;border-collapse:collapse;table-layout:fixed;font-size:.82em}
.log th,.log td{border:.25mm solid var(--rule)}
.log thead th{font-family:var(--hf);font-weight:var(--hw,700);font-style:var(--hs,normal);text-transform:uppercase;font-size:.95em;padding:.4em .2em;background:var(--lh-bg,var(--ink));color:var(--lh-ink,var(--bg));letter-spacing:.04em}
.log th.lx{width:31%;text-align:start;padding:.35em .45em;font-weight:700;vertical-align:middle}
.log thead th.lx{text-align:start}
.log th.lx small{display:block;font-weight:400;color:var(--mute);font-size:.8em;margin-top:.15em}
.log td.sb{height:calc(var(--k)*var(--rowh,12)*1mm);padding:0}
.sb i{display:block;height:50%;font:normal .62em/1 var(--bf);color:var(--mute);padding:.2em .3em;text-align:start}
.sb i+i{border-top:.2mm dashed var(--hair)}
.sb.off{background:repeating-linear-gradient(135deg,transparent 0 .9mm,var(--hair) .9mm 1.1mm)}
.sb.off i{visibility:hidden}
.charts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:calc(var(--k)*4.5mm) calc(var(--k)*5mm)}
.pc{margin:0}
.pc figcaption{display:flex;justify-content:space-between;align-items:baseline;gap:.6em;font-family:var(--hf);font-weight:var(--hw,700);font-style:var(--hs,normal);text-transform:var(--ht,none);font-size:.98em;line-height:1.1;margin-bottom:.3em}
.pc figcaption span{font:600 .7em var(--bf);font-style:normal;color:var(--mute);letter-spacing:.08em;text-transform:uppercase;white-space:nowrap}
.pc svg{display:block;width:100%;height:auto}
.pc .g{stroke:var(--hair);stroke-width:.4}
.pc .ax{stroke:var(--rule);stroke-width:.8}
.pc text{font:6.4px var(--bf);fill:var(--mute)}
.pc .pl{fill:none;stroke:var(--ink);stroke-width:.9;stroke-dasharray:2.2 1.6}
.pc .dt{fill:var(--bg);stroke:var(--ink);stroke-width:.9}
.preview{display:flex;flex-direction:column;align-items:center;gap:12px}
.preview-pages{display:flex;gap:22px;flex-wrap:wrap;justify-content:center}
.preview figcaption{font:500 14px/1.3 system-ui,-apple-system,"Segoe UI",sans-serif;color:#26282c}
.preview figcaption span{color:#5f6368;font-weight:400}
@media print{
  html,body{width:auto;height:auto}
  body{background:none;padding:0;display:block;min-height:0}
  .page{box-shadow:none;height:calc(var(--h) - .4mm);break-after:page;page-break-after:always}
  article.page:last-of-type{break-after:auto;page-break-after:auto}
}`;

// Shrink each page's text in small steps until the body fits. Runs again after
// web fonts load and before printing. Sets data-fit on <html> for the checks.
const FIT_SCRIPT = `(function(){function fit(){var bad=0;document.querySelectorAll('.page').forEach(function(c){var b=c.querySelector('.p-body');var s=1;c.style.setProperty('--scale','1');while(b&&b.scrollHeight>b.clientHeight+1&&s>0.56){s=Math.round((s-0.03)*100)/100;c.style.setProperty('--scale',String(s));}c.setAttribute('data-scale',String(s));if(b&&b.scrollHeight>b.clientHeight+1)bad++;});document.documentElement.setAttribute('data-fit',bad?'overflow':'ok');}
fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener('load',fit);addEventListener('beforeprint',fit);})();`;

function pickTheme(id) {
  const theme = THEMES[id];
  if (!theme) throw new Error(`unknown theme "${id}"; use one of: ${THEME_IDS.join(', ')}`);
  return theme;
}

function pickPaper(id) {
  const paper = PAPERS[id];
  if (!paper) throw new Error(`unknown paper "${id}"; use one of: ${Object.keys(PAPERS).join(', ')}`);
  return paper;
}

function pickPart(part) {
  if (!PARTS.includes(part)) throw new Error(`unknown part "${part}"; use one of: ${PARTS.join(', ')}`);
  return part;
}

function fontLink(themes) {
  const families = [...new Set(themes.flatMap((t) => t.fonts || []))];
  if (!families.length) return '';
  return `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?${families.map((f) => `family=${f}`).join('&amp;')}&amp;display=swap">`;
}

const pad2 = (n) => String(n).padStart(2, '0');
const weeksOf = (doc) => doc.weeks ?? 1;
const unitsOf = (doc) => doc.units || 'kg';

/** How many pages a part renders. The print check uses this for its expected count. */
export function pageCount(doc, part = 'all') {
  const n = doc.days.length;
  const chart = hasLoads(doc) ? 1 : 0;
  return { plan: 1, cards: n, log: n, chart, all: 1 + 2 * n + chart }[pickPart(part)];
}

/** One page shell. Every user string reaches it already escaped. */
function shell(kind, theme, paper, { head, body, foot }) {
  const k = (paper.w / 148).toFixed(4);
  return `<article class="page k-${kind} theme-${theme.id}" style="--w:${paper.w}mm;--h:${paper.h}mm;--k:${k}">
<header class="p-head">${head}</header>
<div class="p-body">${body}</div>
<footer class="p-foot">${foot}</footer>
</article>`;
}

const head = (kicker, title, meta, tag) =>
  `${kicker ? `<p class="p-kicker" dir="auto">${esc(kicker)}</p>` : ''}<h1 class="p-title" dir="auto">${esc(title)}</h1>${tag ? `<p class="p-tag" dir="auto">${esc(tag)}</p>` : ''}${meta ? `<p class="p-meta" dir="auto">${esc(meta)}</p>` : ''}`;

const foot = (doc, right) => `<span dir="auto">${esc(doc.footer || doc.title)}</span><span dir="auto">${esc(right)}</span>`;

function loadText(ex, doc, week) {
  const v = loadFor(ex, doc, week);
  return v === null ? '' : `${fmtNum(v)} ${unitsOf(doc)}`;
}

/** Numbers and units stay left to right inside right-to-left pages. */
const ltr = (text) => `<bdi dir="ltr">${esc(text)}</bdi>`;

/** The notes and the rest time: the small print under an exercise. */
function sub(ex, doc, L, { rest = true } = {}) {
  const bits = [];
  if (ex.notes) bits.push(esc(ex.notes));
  if (rest && ex.rest !== undefined) bits.push(`${esc(L.rest)} ${ltr(fmtRest(ex.rest))}`);
  return bits.length ? `<small dir="auto">${bits.join(' · ')}</small>` : '';
}

function progressionText(doc, L) {
  const p = doc.progression;
  if (!p) return '';
  const auto = [];
  if (p.weeklyPercent) auto.push(`${p.weeklyPercent > 0 ? '+' : ''}${fmtNum(p.weeklyPercent)}% a week`);
  else if (p.weeklyAdd) auto.push(`${p.weeklyAdd > 0 ? '+' : ''}${fmtNum(p.weeklyAdd)} ${unitsOf(doc)} a week`);
  return p.text || auto.join(', ');
}

function planPage(doc, theme, paper, L) {
  const n = doc.days.length;
  const days = doc.days
    .map((d, i) => {
      const rows = d.exercises
        .map((ex, j) => {
          const load = loadText(ex, doc, 1);
          return `<tr><td class="nm" dir="auto">${esc(ex.name)}${sub(ex, doc, L, { rest: false })}</td><td class="sc">${ltr(fmtScheme(ex))}</td><td class="ld">${load ? ltr(load) : ''}</td><td class="rs">${ex.rest !== undefined ? ltr(fmtRest(ex.rest)) : ''}</td></tr>`;
        })
        .join('');
      return `<section class="day"><h2 class="day-h" dir="auto"><b>${pad2(i + 1)}</b><span>${esc(d.name)}</span>${d.focus ? `<i>${esc(d.focus)}</i>` : ''}</h2><table class="ex"><tbody>${rows}</tbody></table></section>`;
    })
    .join('');
  const prog = progressionText(doc, L);
  const meta = [`${n} ${n === 1 ? 'day' : 'days'}`, `${weeksOf(doc)} ${weeksOf(doc) === 1 ? 'week' : 'weeks'}`, `${L.week} 1 · ${unitsOf(doc)} · ${fmtNum(plateStep(doc))} ${unitsOf(doc)} plates`].join(' · ');
  return shell('plan', theme, paper, {
    head: head(doc.kicker, doc.title, meta),
    body: `<div class="days" style="--cols:${n > 4 ? 2 : 1}">${days}</div>${prog ? `<p class="prog" dir="auto"><b>${esc(L.progression)}</b>${esc(prog)}</p>` : ''}`,
    foot: foot(doc, L.plan),
  });
}

function cardPage(doc, day, i, theme, paper, L, week) {
  const items = day.exercises
    .map((ex, j) => {
      const load = loadText(ex, doc, week);
      const pct = percentOf(ex.load);
      const small = pct !== null ? `${fmtNum(pct)}% ${ex.max}` : '';
      return `<li><span class="n">${j + 1}</span><div class="nm" dir="auto">${esc(ex.name)}${sub(ex, doc, L)}</div><div class="sc">${ltr(fmtScheme(ex))}${load ? `<span>${ltr(load)}${small ? ` · <bdi dir="auto">${esc(small)}</bdi>` : ''}</span>` : ''}</div></li>`;
    })
    .join('');
  const prog = progressionText(doc, L);
  return shell('card', theme, paper, {
    head: head(doc.title, `${L.session} ${pad2(i + 1)}`, `${L.week} ${week} / ${weeksOf(doc)}${day.focus ? ` · ${day.focus}` : ''}`, day.name),
    body: `<ol class="lifts">${items}</ol>`,
    foot: foot({ footer: prog || doc.footer || doc.title }, `${L.session} ${pad2(i + 1)}`),
  });
}

function logPage(doc, day, i, theme, paper, L, week) {
  const cols = Math.max(...day.exercises.map((e) => e.sets));
  const th = Array.from({ length: cols }, (_, c) => `<th scope="col">${c + 1}</th>`).join('');
  const rows = day.exercises
    .map((ex) => {
      const load = loadText(ex, doc, week);
      const cells = Array.from({ length: cols }, (_, c) =>
        c < ex.sets ? `<td class="sb"><i>${esc(L.reps)}</i><i>${esc(unitsOf(doc))}</i></td>` : '<td class="sb off"><i></i><i></i></td>',
      ).join('');
      return `<tr><th scope="row" class="lx" dir="auto">${esc(ex.name)}<small>${ltr(fmtScheme(ex) + (load ? ` @ ${load}` : ''))}</small></th>${cells}</tr>`;
    })
    .join('');
  return shell('log', theme, paper, {
    head: head(doc.title, L.log, `${L.session} ${pad2(i + 1)} · ${day.name}`),
    body: `<div class="fields"><span>${esc(L.name)}</span><span>${esc(L.date)}</span><span>${esc(L.week)}</span></div><table class="log" style="--rowh:${day.exercises.length <= 5 ? 18 : day.exercises.length <= 7 ? 14 : 10}"><thead><tr><th scope="col" class="lx">${esc(L.exercise)} · ${esc(L.set)}</th>${th}</tr></thead><tbody>${rows}</tbody></table>`,
    foot: foot(doc, `${L.session} ${pad2(i + 1)}`),
  });
}

/** Axis from the planned loads: a low line, a step that is a multiple of the plate step, six rows. */
export function axis(values, step, rows = 6) {
  const lo0 = Math.min(...values);
  const hi0 = Math.max(...values);
  const lo = Math.max(0, Math.floor((lo0 - step) / step + 1e-9) * step);
  const unit = Math.max(step, Math.ceil((hi0 + step - lo) / rows / step - 1e-9) * step);
  return { lo, unit, rows };
}

function chartSvg(name, values, doc) {
  const W = weeksOf(doc);
  const { lo, unit, rows } = axis(values, plateStep(doc));
  const x0 = 24, x1 = 196, y0 = 6, y1 = 112;
  const cw = (x1 - x0) / W;
  const xAt = (w) => x0 + (w - 0.5) * cw;
  const yAt = (v) => y1 - ((v - lo) / (unit * rows)) * (y1 - y0);
  const h = [], vl = [], tl = [];
  for (let r = 0; r <= rows; r++) {
    const y = y1 - (r * (y1 - y0)) / rows;
    h.push(`<line class="${r === 0 ? 'ax' : 'g'}" x1="${x0}" y1="${y.toFixed(1)}" x2="${x1}" y2="${y.toFixed(1)}"/>`);
    tl.push(`<text x="${x0 - 3}" y="${(y + 1.8).toFixed(1)}" text-anchor="end">${esc(fmtNum(lo + r * unit))}</text>`);
  }
  const every = Math.ceil(W / 12);
  for (let w = 0; w <= W; w++) vl.push(`<line class="${w === 0 ? 'ax' : 'g'}" x1="${(x0 + w * cw).toFixed(1)}" y1="${y0}" x2="${(x0 + w * cw).toFixed(1)}" y2="${y1}"/>`);
  for (let w = 1; w <= W; w++) if ((w - 1) % every === 0) tl.push(`<text x="${xAt(w).toFixed(1)}" y="${y1 + 7}" text-anchor="middle">${w}</text>`);
  const pts = values.map((v, i) => `${xAt(i + 1).toFixed(1)},${yAt(v).toFixed(1)}`);
  const dots = values.map((v, i) => `<circle class="dt" cx="${xAt(i + 1).toFixed(1)}" cy="${yAt(v).toFixed(1)}" r="2"/>`).join('');
  return `<svg viewBox="0 0 200 122" dir="ltr" role="img" aria-label="${esc(name)}">${h.join('')}${vl.join('')}${W > 1 ? `<polyline class="pl" points="${pts.join(' ')}"/>` : ''}${dots}${tl.join('')}</svg>`;
}

function chartPage(doc, theme, paper, L) {
  const seen = new Set();
  const lifts = [];
  for (const d of doc.days) {
    for (const ex of d.exercises) {
      const key = ex.name.toLowerCase();
      if (seen.has(key) || loadFor(ex, doc, 1) === null) continue;
      seen.add(key);
      lifts.push(ex);
    }
  }
  const panels = lifts.slice(0, 6).map((ex) => {
    const values = Array.from({ length: weeksOf(doc) }, (_, w) => loadFor(ex, doc, w + 1));
    return `<figure class="pc"><figcaption dir="auto">${esc(ex.name)}<span>${esc(unitsOf(doc))} · ${esc(L.week)}</span></figcaption>${chartSvg(ex.name, values, doc)}</figure>`;
  });
  return shell('chart', theme, paper, {
    head: head(doc.title, L.chart, `${L.planned}: ${weeksOf(doc)} ${weeksOf(doc) === 1 ? 'week' : 'weeks'}`),
    body: `<div class="charts">${panels.join('')}</div>`,
    foot: foot(doc, L.chart),
  });
}

/** The pages of one part for one theme, as HTML. */
function pagesFor(doc, theme, paper, part, week) {
  const L = { ...LABELS, ...(doc.labels || {}) };
  const out = [];
  if (part === 'all' || part === 'plan') out.push(planPage(doc, theme, paper, L));
  if (part === 'all' || part === 'cards') doc.days.forEach((d, i) => out.push(cardPage(doc, d, i, theme, paper, L, week)));
  if (part === 'all' || part === 'log') doc.days.forEach((d, i) => out.push(logPage(doc, d, i, theme, paper, L, week)));
  if ((part === 'all' || part === 'chart') && hasLoads(doc)) out.push(chartPage(doc, theme, paper, L));
  return out;
}

function page({ doc, themes, paper, body, webfonts }) {
  const lang = doc.lang || 'en';
  return `<!doctype html>
<html lang="${esc(lang)}" dir="${langDir(lang)}" data-fit="pending">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(doc.title)}</title>
${webfonts ? fontLink(themes) : ''}
<style>
@page{size:${paper.w}mm ${paper.h}mm;margin:0}
${BASE_CSS}
${themes.map((t) => t.css).join('\n')}
</style>
</head>
<body>
${body}
<script>${FIT_SCRIPT}</script>
</body>
</html>
`;
}

function weekOf(doc, week) {
  const w = week === undefined ? 1 : week;
  if (!Number.isInteger(w) || w < 1 || w > weeksOf(doc)) throw new Error(`week ${w} is outside the plan: it runs from 1 to ${weeksOf(doc)}`);
  return w;
}

/** Render the plan pages. Options override the document's theme and paper. */
export function renderPlan(doc, { theme, paper, part = 'all', week, webfonts = true } = {}) {
  const t = pickTheme(theme || doc.theme || DEFAULT_THEME);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  const pages = pagesFor(doc, t, p, pickPart(part), weekOf(doc, week));
  return page({ doc, themes: [t], paper: p, body: pages.join('\n'), webfonts });
}

/** Render the first session card and its log sheet in several themes, for the user to pick one. */
export function renderPreview(doc, { themes = THEME_IDS, paper, webfonts = true } = {}) {
  const list = themes.map(pickTheme);
  const p = pickPaper(paper || doc.paper || DEFAULT_PAPER);
  const L = { ...LABELS, ...(doc.labels || {}) };
  const body = list
    .map((t) => `<figure class="preview"><div class="preview-pages">${cardPage(doc, doc.days[0], 0, t, p, L, 1)}${logPage(doc, doc.days[0], 0, t, p, L, 1)}</div><figcaption>${esc(t.id)} <span>· ${esc(t.label)}</span></figcaption></figure>`)
    .join('\n');
  return page({ doc, themes: list, paper: p, body, webfonts });
}
