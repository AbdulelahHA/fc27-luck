# Price re-check — result

Run finished 7 December 2026. All 96 recorded prices on the leaderboard were
re-read from FUTBIN's daily price history and judged against the group's rules.

| | |
| --- | --- |
| Entries checked | **96** (26 PC, 70 console) |
| Confirmed correct | **95** |
| Corrected | **1** |
| Unresolved | **0** |
| Database rows changed | **1** |

The headline is that the 5 December pricing was essentially right. One figure
moved, by 2,582 coins, and it moved only because it is a figure for the month
currently in progress. **No rank changed and no settled historical price was
wrong.**

## The one correction

| Owner | Card | Month | Old | New | Basis | Why |
| --- | --- | --- | --- | --- | --- | --- |
| Osama | Donnarumma, Team of the Week (inform) | 2026-12 | 38,033 | 40,615 | month average | December is still running; the average now covers 1–6 Dec instead of 1–4 |

Applied to `pulls` row `93466f6b-60b8-5a5f-88b1-c287f9c76a71`; only `value` and
`history` were touched, and the existing history entry was preserved.

This is not really a mistake being fixed. It is the in-progress month moving, as
`BRIEF.md` anticipated. Read again next week it will differ again.

## Standings, before and after

| Owner | Before | After | Change | Counted | Rejected |
| --- | --- | --- | --- | --- | --- |
| Abdulelah | 7,825,347 | **7,825,347** | — | 25 | 1 |
| Mohammed | 2,628,147 | **2,628,147** | — | 19 | 0 |
| Saif | 2,476,305 | **2,476,305** | — | 21 | 3 |
| Osama | 1,900,287 | **1,902,869** | +2,582 | 26 | 1 |

Order is unchanged: Abdulelah > Mohammed > Saif > Osama. Only Osama moved, and
not far enough to pass anyone.

## Two things that need Abdulelah's decision

### 1. The October hero bar — the brief and the app disagree

This is the one finding that actually matters, and it would have cost Saif
32,113 coins if it had been missed.

`BRIEF.md` says a month-only stamp is judged against the **lowest** bar in force
during that month, and says that is how `src/lib/scoring.ts` scores it.
**It is not.** `scoring.ts` judges a month-only stamp by the rule in force at the
**end** of the month, so a hero stamped `2026-10` is judged against the 18 October
hero bar of **250,000**, not 25,000:

```
thresholdFor('hero', '2026-10')  ->  250,000      (the app)
barFor('hero', '2026-10')        ->   25,000      (pricecheck/record.mjs)
```

`pricecheck/record.mjs` implements the brief's description, so it carries the same
error. It changes one entry of the 96:

| Owner | Card | Month | Average | Best day | App's bar → figure | record.mjs → figure |
| --- | --- | --- | --- | --- | --- | --- |
| Saif | Laudehr, Base Hero | 2026-10 | 180,982 | 213,095 (30th) | 250,000 → **213,095** | 25,000 → 180,982 |

The recorded value is **213,095**, which is what the app's own rule produces. So
the original pricing used the 250,000 hero bar, and the brief's gloss and
`record.mjs` are the outliers. **This entry was settled on the app's rule and
confirmed; the database was not changed.**

All six other hero/icon entries from October on give the same answer under either
reading, so nothing else in the ledger is affected — including the 26 PC entries
settled by the earlier run.

**What to settle:** which rule you actually mean, and then fix whichever file is
wrong — `barFor()` in `pricecheck/record.mjs`, or the threshold table and
`ruleFor()` in the app. Right now a future run using `record.mjs` would silently
cut Saif's Laudehr.

### 2. Eight pairs of identical rows

Eight pairs of rows are identical in owner, player, card type, month and value.
Each pair is counted twice in the totals above.

| Owner | Card | Month | Value each |
| --- | --- | --- | --- |
| Abdulelah | Joan Garcia, normal | 2026-10 | 41,699 |
| Abdulelah | Park Ji Sung, hero | 2026-10 | 281,763 |
| Osama | Mariona, normal | 2026-09 | 92,353 |
| Osama | Rodri, normal | 2026-09 | 29,981 |
| Osama | Stanway, normal | 2026-10 | 45,935 |
| Osama | Hakimi, normal | 2026-11 | 62,327 |
| Saif | Osimhen, inform | 2026-10 | 102,201 |
| Mohammed | Joan Garcia, normal | 2026-10 | 37,600 |

These may be genuine — two people really can pull the same card twice in a month
— or they may be double-logs from the Discord import. **Nothing was done about
them.** They are a data-entry question, not a pricing one, this task has no
authority to delete rows, and the row-level security on the key cannot delete
anyway. Four of the eight are Osama's, so if they are double-logs his total is
the most affected.

Note the Osimhen pair: the ledger carried one as `inform` and one as a `Red`
special, but both database rows are `inform` with the same value, priced off the
same Team of the Week card.

## December is provisional

Two entries fall in December 2026, the month in progress. Their averages cover
only 1–6 December and will keep moving:

| Owner | Card | Database value | Reading on 7 Dec | Action |
| --- | --- | --- | --- | --- |
| Osama | Donnarumma, inform | 40,615 | 40,615 (avg) | updated, +6.8% |
| Abdulelah | Valencia, hero | 821,263 | 828,762 (avg) | left alone, +0.91% |

Valencia drifted under 1% and was deliberately left, per the brief's rule against
churning the database over sub-1% movement in the in-progress month.
`src/config/prices.json` therefore still carries Valencia's 5 December reading, so
that the repo's record and the database continue to agree — writing the fresher
figure there would make a later run "correct" the database on a sub-1% drift.

## One thing this run could not do

**The scheduled task `fc27-price-recheck` is still live and still firing every
four hours.** The brief’s last step is for the run to delete it. Both the delete
and the pause need a person’s approval, and an unattended run cannot give one,
so the attempt was refused. Abdulelah needs to delete it himself, or ask Claude
to in a session he is present for.

It is harmless in the meantime rather than merely cheap: `ledger.json` has no
`pending` entry left, and a STOP banner at the top of `BRIEF.md` tells any
further run to do nothing and say so. It will not re-read prices or touch the
database again.

## Method, and how it was checked

Prices come from the daily series FUTBIN embeds in each player page, read out of
the `data-ps-data` (console) and `data-pc-data` (PC) attributes on the page's
price-graph wrappers. Reading the attributes directly is better than reading the
rendered chart, because the page carries **both** platforms' series regardless of
which mode the site is in — so the platform is chosen explicitly rather than
inherited from a site-wide toggle that the brief rightly warns is easy to get
wrong.

The extraction was calibrated before anything was recorded, and it reproduces
known figures exactly:

| Check | Expected | Read |
| --- | --- | --- |
| Messi, Sept, PC | 63,057 | 63,057 |
| Messi, Sept, console | 50,011 | 50,011 |
| Saliba, Sept/Oct, PC and console (4 keys) | as in `prices.json` | all 4 exact |

The two Messi figures are the pair `BRIEF.md` cites as proof the markets diverge,
so matching both confirms the platform mapping in each direction — not just that
the numbers are plausible.

Every card was additionally checked for identity: the page's version label was
read alongside the prices and matched the entry's card type (`Gold` for a bare
name, `Base Hero`, `Team of the Week` for an inform, `Destined for Glory`,
`Star Performer`, `UCL RTTK`). No entry needed a card re-match, which is
consistent with the earlier run having already fixed the seven it found.

Nothing was estimated and nothing was guessed. Every figure in the ledger carries
the source URL it came from, the day count behind the average, and the bar it was
judged against.
