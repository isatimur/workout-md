# workout-md

[![CI](https://github.com/isatimur/workout-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/workout-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/workout-md)](https://github.com/isatimur/workout-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-17181b)](https://isatimur.github.io/workout-md/)

Give your agent your training plan. Get workout cards and a log to print.

![A black session card and a white training log, rendered by the engine](site/shots/iron-card.jpg)

workout-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/workout-md/

## What it does

- Turns a training plan into a small JSON file, and the JSON into one print-ready HTML file.
- Prints four kinds of page: a weekly plan sheet, one card per session, one log sheet per session with boxes for the reps and the load, and a progress chart grid.
- Works out percentage loads from your maxes, rounds them to your plate step, and adds your weekly progression. Units are kg or lb.
- Fits the text to the page: A5, A4 or US Letter.
- Ships five themes, each with its own type, palette and layout.
- Escapes all user text, and sets right-to-left pages for Arabic, Hebrew, Persian and Urdu.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/workout-md
/plugin install workout-md@workout-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/workout-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/workout-md render plan.json --out plan.html
```

## Ask your agent

> Six weeks, push pull legs. Bench 100, squat 140. Bench at 80 percent, add 2.5 kilos a week. I own 2.5 kilo plates.

The skill will:

1. Ask for the details it does not have yet.
2. Write `plan.json` next to your notes.
3. Validate it and fix every problem it finds.
4. Show your plan in every theme, so you can pick one.
5. Render the pages and open them for you to print.

The skill never invents exercises or loads. The engine does the sums.

## Percentage loads

```json
{ "name": "Back squat", "sets": 4, "reps": 6, "load": "78%", "max": "squat" }
```

With `"maxes": {"squat": 140}` and a 2.5 kg plate step, 78 percent is 109.2 kg, and the card shows **110 kg**. Halves round up. With `"progression": {"weeklyAdd": 2.5}`, week 4 shows 117.5 kg. Print one week with `--week 4`.

## Themes

| | | |
| --- | --- | --- |
| ![Iron theme](site/shots/iron-card.jpg) **iron**: gym floor, black cards, lime | ![Chalkboard theme](site/shots/chalk-card.jpg) **chalk**: coach's chalkboard | ![Lab theme](site/shots/lab-card.jpg) **lab**: graph-paper notebook |
| ![Varsity theme](site/shots/varsity-card.jpg) **varsity**: navy and gold team sheet | ![Studio theme](site/shots/studio-card.jpg) **studio**: class poster, hot pink | |

More in [skills/workout-md/references/themes.md](skills/workout-md/references/themes.md).

## Use the CLI

Run `npx github:isatimur/workout-md <command>`. From a clone, run `node cli/workout-md.mjs <command>`.

```text
workout-md validate <plan.json>
workout-md render   <plan.json> [--part all|plan|cards|log|chart] [--week <n>] [--theme iron|chalk|lab|varsity|studio] [--paper a5|a4|letter] [--out plan.html]
workout-md preview  <plan.json> [--themes a,b] [--out previews.html]
workout-md pdf      <plan.html> [--out plan.pdf]    # only when Playwright is installed
workout-md themes
```

The input format is in [skills/workout-md/references/schema.md](skills/workout-md/references/schema.md) and [schema/workout-md.schema.json](schema/workout-md.schema.json). The plans in [examples/](examples/) are invented.

## A note on health

workout-md lays out the plan you give it. It gives no advice and makes no claims about results or health. Check any new training with a qualified coach or doctor.

## Develop

Run `npm install` once. It fetches [skill-kit](https://github.com/isatimur/skill-kit), which runs the checks below.

```bash
npm test             # engine, load maths, XSS, CLI and repo tests (node --test)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper prints on its expected pages (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
