# Plan JSON

One plan is one JSON object. The JSON Schema is in [../schema.json](../schema.json). Any field not listed here is an error.

## Top level

| Field | Required | Type | Limit | What it holds |
| --- | --- | --- | --- | --- |
| `title` | yes | text | 80 characters | The plan name. |
| `days` | yes | list | 1 to 7 days | The training days. See below. |
| `kicker` | no | text | 40 characters | A short label above the title, such as a gym or a block name. |
| `footer` | no | text | 120 characters | One line at the foot of every page. |
| `units` | no | `kg` or `lb` | | Default `kg`. |
| `plateStep` | no | number | 0 to 50 | The smallest load jump. Default 2.5 for kg and 5 for lb. |
| `maxes` | no | object | | Named maxes in the plan's units, for percentage loads: `{"squat": 140}`. |
| `weeks` | no | whole number | 1 to 24 | Default 1. Drives the progress chart and `--week`. |
| `progression` | no | object | | `text` (160 characters, printed on the sheets), `weeklyAdd`, `weeklyPercent`. |
| `labels` | no | object | 30 characters each | Replace the English page labels. Keys: `session`, `week`, `plan`, `log`, `chart`, `set`, `reps`, `exercise`, `name`, `date`, `progression`, `rest`, `planned`. |
| `theme` | no | `iron`, `chalk`, `lab`, `varsity` or `studio` | | Default `iron`. See [themes.md](themes.md). |
| `paper` | no | `a5`, `a4` or `letter` | | Default `a5`. Portrait. |
| `lang` | no | language tag | | Default `en`. `ar`, `he`, `fa` and `ur` set the page right to left. |
| `$schema` | no | URL | | Lets editors check the file. |

## Day

| Field | Required | What it holds |
| --- | --- | --- |
| `name` | yes | The day, up to 40 characters: "Push", "Day A". |
| `focus` | no | A short note, up to 60 characters: "Chest, shoulders". |
| `exercises` | yes | 1 to 10 exercises. |

## Exercise

| Field | Required | What it holds |
| --- | --- | --- |
| `name` | yes | Up to 60 characters. |
| `sets` | yes | A whole number from 1 to 8. |
| `reps` or `time` | one of the two | `reps`: a number, or short text such as `"8-10"` or `"AMRAP"`. `time`: seconds as a number, or short text such as `"45 s"`. |
| `load` | no | A number in the plan's units, or a percentage such as `"75%"`. Leave it out for bodyweight and timed work. |
| `max` | with a `%` load | A key in `maxes`. |
| `rest` | no | Seconds as a number, or short text such as `"2 min"`. |
| `notes` | no | Up to 120 characters. |

## How loads are computed

- A number is used as given, then rounded to the plate step.
- `"75%"` with `"max": "squat"` is 75 percent of `maxes.squat`, rounded to the plate step. Halves round up. 75 percent of 140 kg at a 2.5 kg step is 105 kg. 78 percent of 140 kg is 109.2, which becomes 110 kg.
- Each week after the first, `progression.weeklyAdd` adds that many units to every load. For a percentage load, `weeklyPercent` adds percentage points instead, when it is set.
- `render --week 3` prints the loads for week 3. Cards and logs show that week; the plan sheet shows week 1; the chart shows every week.
- The progress chart has one small chart for each loaded exercise (the first six), with the planned load for each week as a dot. A plan with no loads has no chart page.

## Pages

`render` writes one HTML file: the weekly plan (1 page), a card for each day, a log sheet for each day, and the progress chart. `--part plan|cards|log|chart` writes only one kind.

## Example

```json
{
  "title": "Push Pull Legs",
  "kicker": "Block one",
  "units": "kg",
  "plateStep": 2.5,
  "weeks": 6,
  "maxes": { "bench": 100 },
  "progression": { "text": "Add 2.5 kg a week.", "weeklyAdd": 2.5 },
  "days": [
    {
      "name": "Push",
      "focus": "Chest, shoulders",
      "exercises": [
        { "name": "Bench press", "sets": 4, "reps": 5, "load": "80%", "max": "bench", "rest": 150 },
        { "name": "Plank", "sets": 3, "time": 40, "rest": 30 }
      ]
    }
  ],
  "theme": "iron",
  "paper": "a5"
}
```
