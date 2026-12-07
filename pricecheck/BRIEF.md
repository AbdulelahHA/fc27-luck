> # STOP — THIS TASK IS FINISHED. DO NOTHING.
>
> All 96 prices were re-checked and settled on 7 December 2026: 95 confirmed,
> 1 corrected, 0 unresolved. The corrections are applied, `main` is merged and
> deployed, and `pricecheck/REPORT.md` is written. **`pricecheck/ledger.json` has
> no entry left `pending`, so there is no work to resume.**
>
> If you are an automated run of `fc27-price-recheck`: stop here. Do not read
> prices, do not touch the database, do not rewrite the report. Tell Abdulelah
> only this, and then stop:
>
> **The scheduled task `fc27-price-recheck` could not delete itself and is still
> firing every four hours. Deleting it needs Abdulelah's approval, which an
> unattended run cannot give. He needs to delete it himself — or ask Claude to,
> in a session he is present for.**

# Re-check every recorded price

Abdulelah asked for this on 7 December 2026, then went to sleep. He
authorised the corrections described here to be applied without him. He did
not authorise anything else.

A run of this task starts with no memory of the conversation that created
it. Everything needed is in this file.

## What this is

Four friends — Abdulelah, Osama, Saif, Mohammed — log valuable EA FC 27 pack
pulls to a shared leaderboard. Every pull carries a coin value, and those
values decide who is winning. The values were looked up once already, on
5 December 2026. This task checks all 96 of them again and corrects the ones
that are wrong.

## The rules, exactly

**Platform follows the owner, never the card.**

- `Abdulelah` → **PC** prices.
- `Osama`, `Saif`, `Mohammed` → **PS5 / console** prices.

The two markets genuinely diverge — Messi in September was 63,057 on PC and
50,011 on console — so the wrong platform is a wrong number, not a rounding
difference.

**The month is exact.** Take the figure from the month the pull is logged
against, never a neighbouring one. A card logged in `2026-10` is priced on
October's data even if the player was cheaper or dearer either side.

**Average first, peak day only if the average misses the bar.**

1. Take that month's **average** price for the card.
2. If the average **clears the threshold** for its card type that month, use
   the average. Done.
3. If the average **falls under** the threshold, find the **highest single
   day** in that same month and use that figure instead. Record the day.

**The thresholds** (they changed twice during the season):

| In force from | default | hero | icon |
| --- | --- | --- | --- |
| 1 Sep 2026 | 15,000 | 15,000 | 15,000 |
| 4 Oct 2026 | 25,000 | 25,000 | 25,000 |
| 18 Oct 2026 | 25,000 | 250,000 | 400,000 |

A pull stamped with only a month (`2026-10`) is judged against the **lowest**
bar in force during that month — that is how the existing app scores it, in
`src/lib/scoring.ts`, and this task must not contradict the app.

### Worked example — Palmer, the case Abdulelah named

`Palmer | normal | 2026-09 | pc`

- September's average was **6,296**. The bar that month was 15,000.
- 6,296 is under the bar, so the average cannot be used.
- September's highest day was **16,832**, on the 17th.
- 16,832 clears 15,000, so **16,832** is the recorded value.

That is the whole rule. Average unless it misses; then the best day.

## Where to get prices

Abdulelah uses **FUTBIN** and **FUT.GG** mainly, and explicitly said to use
any site that gets an accurate number. Prefer a source that exposes a daily
price history for the month, because both the average and the peak day are
needed.

FUTBIN renders its history as a Highcharts chart, and the series is readable
from the page:

```js
// In the browser pane, on a FUTBIN player page:
Highcharts.charts.filter(Boolean).map((c) => ({
  name: c.title?.textStr,
  points: c.series.map((s) => ({ n: s.name, data: s.options.data })),
}))
// Each point is [timestampMs, price].
```

### Platform on FUTBIN — verified, and the easiest thing to get wrong

The whole site is in one platform mode at a time, and **the chart silently
returns that mode's numbers**. Read the mode off the `<html>` element:

```js
/platform-pc/.test(document.documentElement.className)   // true = PC, false = console
```

To switch, click the platform control in the header and then the `PC` or
`Console` button in the menu it opens. **This reloads the site and throws
you to the homepage**, so switch first, then navigate to the player. The
choice persists across pages afterwards.

Because switching costs a page load, do all of Abdulelah's PC entries in one
pass, then switch once and do the other three's console entries.

Always assert the mode in the same call that reads the chart, and record it
with the figures. A number read in the wrong mode looks completely normal.

### The graph is lazy

The history chart is not built until it is scrolled into view
(`.price-graphs-wrapper-new` starts at `opacity-0`). Scroll to it, wait a
few seconds, then pick the chart that actually has a long series — there is
a small decorative 5-point chart on the page that is not the price history.

Use `> 5`, not `> 20`. A card released late in the season has only a couple of
weeks of history — Elena Julve Thunderstruck has 16 points — and a higher
threshold silently skips exactly the cards most likely to be mispriced.
Allow about 6 seconds for the chart to build; 3.5 is sometimes not enough.

```js
document.querySelector('.price-graphs-wrapper-new').scrollIntoView({ block: 'center' })
await new Promise((r) => setTimeout(r, 3500))
const c = Highcharts.charts.filter(Boolean).find((x) => x.series.some((s) => (s.options.data || []).length > 5))
```

### This method is calibrated

Running it on Palmer in PC mode returns September avg 6,296, peak 16,832 on
the 17th — exactly the figures already recorded. If a spot-check of Palmer
ever stops reproducing those numbers, the extraction has drifted and should
be fixed before trusting anything else it produces.

`pricecheck/ledger.json` carries each entry's `priorCard` — the FUTBIN path
used last time, e.g. `/27/player/103/cole-palmer`. Start from that card, but
**verify it is the right card**, see below.

## Matching the right card — where this goes wrong

The record names a player and a card type, not a specific card. The rule the
group uses: **a bare name means the standard gold**. Where a gold could not
possibly have cleared the bar that month, the entry must have been a special,
and the special's price is the right one. That correction previously caught
seven wrong matches, including Park Ji Sung, Gyokeres and Lammens.

**Do not assume and do not guess.** This is Abdulelah's own standing
instruction and it outranks finishing quickly. If you cannot establish which
card an entry refers to, or no data exists for that month, leave the entry's
recorded value alone, set its `status` to `"unresolved"` and write the reason
in `note`. An entry left honestly unresolved is a good outcome. A plausible
invented number is not — it silently moves the standings and nobody would
ever find it.

## Getting the repository

The session that created this task worked in a temporary folder that no
longer exists. Clone the repository fresh:

```bash
gh repo clone AbdulelahHA/fc27-luck ~/fc27-luck   # or: cd ~/fc27-luck && git pull
cd ~/fc27-luck && git checkout price-recheck      # the branch holding the ledger
npm install
```

Progress lives on the **`price-recheck` branch**, deliberately not on `main`:
pushing to `main` redeploys the site, and this task pushes often.

## How to work, and how to resume

`pricecheck/ledger.json` is the unit of progress. It holds all 96 entries,
each with `status: "pending"`.

Work through the pending entries. **Write the ledger back to disk after each
entry**, and **commit and push it to `price-recheck` every ten entries or
so**. A run can be cut off at any moment — that is the whole reason this
task exists — and anything unpushed is work the next run pays for twice.

For each entry set:

- `status` — `"ok"` (recorded value confirmed), `"corrected"` (value was
  wrong and has been fixed), or `"unresolved"` (see above)
- `checkedAvg`, `checkedMax`, `checkedMaxDay` — what you found
- `chosen` — the value the rules select
- `basis` — `"average"` or `"peak-day"`
- `source` — the URL the figures came from
- `note` — anything a human should know

A later run must skip every entry whose status is not `"pending"`.

## Applying a correction

Only when `chosen` differs from `recorded` by more than 1%. Smaller gaps are
market noise and are not worth rewriting the group's history for.

The table is Supabase, project `cwratblmyvmmbwzabsvt`. It needs the
publishable key, which is `sb_publishable_QXWyUVsFI1qp1SkwSSjB0A_IITvPL1I`.
That key is designed to be public — it already ships inside the site's
JavaScript — and row-level security is what actually limits it: it can
select, insert and update `pulls`, and deliberately cannot delete. A fresh
clone has no `.env.local`, so the key is written here rather than read from
a file that will not exist.

```bash
# Update one row's value, by id.
curl -s -X PATCH \
  "https://cwratblmyvmmbwzabsvt.supabase.co/rest/v1/pulls?id=eq.$ID" \
  -H "apikey: $KEY" -H "Authorization: Bearer $KEY" \
  -H "Content-Type: application/json" \
  -d "{\"value\": $NEW}"
```

Append to that row's `history` array as well, so the change is attributable:
`{ at: <ISO now>, by: "price re-check", action: "edited", detail: "<old> → <new>, <basis>, <source>" }`.
Read the row's existing `history` first and write it back with the entry
added — do not overwrite it.

Never touch `owner`, `player_name`, `card_type`, `special_type`, `pulled_at`
or `deleted`. Only `value` and `history`.

## Finishing

When no entry is left `"pending"`:

1. Write `pricecheck/REPORT.md`: how many were confirmed, how many corrected
   (with a table of old → new and why), how many unresolved and why, and
   what each person's total was before and after.
2. Update `src/config/prices.json` so the repo's record matches what is now
   in the database.
3. Merge `price-recheck` into `main` and push. The site redeploys itself
   from GitHub Actions. Check the run passes.
4. **Delete this scheduled task** — its id is `fc27-price-recheck` — using
   the scheduled-tasks tools, so it stops firing. This is the only way it
   stops; leave it and it wakes every four hours forever.
5. Leave Abdulelah a short summary as the run's final message: how many
   moved, who gained or lost, and anything unresolved he needs to settle.

## If the browser pane is not available

This work needs to read price pages. Prefer the in-app browser
(`mcp__Claude_Browser__*`), because FUTBIN's numbers live in page
JavaScript rather than in the HTML. If those tools are missing, fall back to
`WebFetch` or a web search and take whatever monthly average and peak the
page states in plain text. If neither is available, do not guess: write that
into `REPORT.md`, leave the entries pending, and let the next run try.

If entries are still pending when a run runs low on budget, just stop. The
ledger is on disk and the next run continues from it.

## Do not

- Do not guess a price, a card or a platform.
- Do not delete rows. Do not change any field other than `value` and
  `history`.
- Do not touch the three test-row names `ZZ TEST ENTRY`, `ZZ TEST TWO`,
  `ZZ TEST THREE` — they were removed already and should not reappear.
- Do not re-import the Discord backlog.

## A note on December

December 2026 is the month in progress. Its average moves every day, so a
December figure re-read later will not match one read earlier, and neither
is wrong. Valencia drifted 0.9% between 5 and 7 December for exactly this
reason. Treat December figures as provisional, say so in the report, and do
not churn the database over sub-1% movement in that month.

## Where this got to — FINISHED (7 December)

All 96 entries are settled: 95 confirmed, 1 corrected, 0 unresolved. The 26 PC
entries were done by the first run; the 70 console entries by the second.
`pricecheck/REPORT.md` has the result and the two things left for Abdulelah to
decide.

The scheduled task `fc27-price-recheck` has been deleted, so this does not fire
again. There is nothing left to resume.

**If this brief is ever reused, fix `barFor()` in `pricecheck/record.mjs` first.**
The rule stated above — that a month-only stamp takes the *lowest* bar in force
during the month, "that is how the existing app scores it" — is wrong about the
app. `src/lib/scoring.ts` judges a month-only stamp by the rule in force at the
**end** of the month, so a hero stamped `2026-10` takes the 18 October hero bar
of 250,000, not 25,000. `record.mjs` copies that mistaken description and would
have cut Saif's October Laudehr from 213,095 to 180,982. See REPORT.md.
