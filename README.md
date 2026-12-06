# Pack Luck

A leaderboard for the pack-luck challenge: everyone logs the valuable cards they
pull, and the table decides who the game actually likes.

## How scoring works

A pull counts when its market value clears the threshold agreed for its card
type. Thresholds live in [`src/config/challenge.ts`](src/config/challenge.ts) —
that one file is the rulebook.

- **The value is frozen at the moment of the pull.** Prices fall across a
  season, so recalculating would quietly rewrite history. What you log is what
  stands.
- **Whether your copy is tradeable makes no difference to the score.** An
  untradeable 500k card scores 500k. The record marks tradeable copies with a
  `+`; that is a note, not a rule.
- **The bar has moved.** Thresholds are dated, so an old pull is judged by the
  rule that was in force when it was pulled: 15,000 from September, 25,000 from
  4 October, and Hero 250,000 / Icon 400,000 from 18 October.
- **A pull may be logged without a price.** It goes on record and scores
  nothing until a value is filled in.
- **Pulls are dated by month**, which is how the Discord record was always
  kept.
- **Packs only.** A card you pulled counts even if your copy is untradeable, as
  long as that card is sold on the market. Cards that only come from Squad
  Building Challenges or objectives have no market value and cannot be logged.
- **One card per entry.** Two copies of the same player are two entries.
- **One running table.** No resets, no per-pack normalisation. The ladder at
  the top is always the whole run; the month list under it is a read on the
  same figures, not a separate contest.
- **Nothing is hard-deleted.** Removing an entry hides it from the table but
  keeps it visible and restorable, with an audit trail, so a group vote has the
  full record.

## The look

[`src/theme.css`](src/theme.css) holds the whole identity: colours for light
and dark, the display and UI fonts, the corner radius, the header band and the
page pattern. Nothing else in the app knows a hex, so changing the look means
editing that one file.

It is built the way [AFC2027](https://github.com/AbdulelahHA/AFC2027) builds
its regional styles, and it borrows that project's motion: everything
pressable settles under the finger, the segmented control slides its pill, and
views fade in rather than snapping. The subject is the pitch — the page is mown
turf, panels are chalked surfaces on it, the header carries a strip of goal
net, and the ladder stands on a touchline.

What counts is drawn to scale rather than listed: card types sharing a
figure share a row, highest first, and the bars are the thresholds
themselves — so an Icon's bar runs sixteen times the length of a normal
card's, which is the rule stated better than a number can.

Two chart shapes, deliberately unalike: the all-time ladder is columns on a
touchline, and the month-by-month leaders are horizontal bars on a shared
scale, so neither is mistaken for the other at a glance.

The ladder's four bars are one hue in four ordinal steps, the accent mixed
100 / 80 / 64 / 50 percent toward the page. Both modes pass the ordinal
checks: single hue, monotone lightness, visible gaps between steps, and the
faintest bar clearing the page behind it.

## The database is required

Pulls are never kept in the browser. There is no local fallback, on purpose: a
browser-local copy lets the app look like it is working while four people each
keep a private table, and nothing on screen says so. Without the two
environment variables the app reports that it is unconfigured and shows
nothing.

The only thing kept locally is which name signs an edit, which is a preference
of the device rather than part of the record.

## Running it locally

```
npm install
npm run dev
```

You will need `.env` filled in first — see below.

## Setting the database up

1. Create a free project at [supabase.com](https://supabase.com).
2. Open the SQL editor and run [`supabase-schema.sql`](supabase-schema.sql).
3. In Project settings, Data API, copy the project URL and the `anon` key.
4. Copy `.env.example` to `.env` and paste both in, then restart `npm run dev`.
5. For the deployed site, add the same two as repository secrets under
   Settings, Secrets and variables, Actions — named exactly
   `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.

The `anon` key is meant to be public and ships inside the built JavaScript.
The table's security policy lets anyone with the link read and write, which
matches how you already run this on Discord — it is a trust-based scoreboard,
not a bank.

## Putting it online

The repository deploys itself to GitHub Pages on every push to `main`.

1. In the repository, under Settings, Pages, set the source to **GitHub Actions**.
2. Under Settings, Secrets and variables, Actions, add `VITE_SUPABASE_URL` and
   `VITE_SUPABASE_ANON_KEY`.
3. Push to `main`. The workflow in
   [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) builds and
   publishes it.

## Before you invite anyone

Two things in [`src/config/challenge.ts`](src/config/challenge.ts) are
placeholders and need your real values:

- `PLAYERS` — everyone taking part.
- `CARD_TYPES` — the card types you actually distinguish, and the minimum value
  each one needs to count. The numbers in there now are guesses.

## Market values are entered by hand

There is no free public API for Ultimate Team prices. FUTBIN and FUT.GG show
them on their own sites but publish no API, and a static site could not call
their internal endpoints anyway. So you type the value you saw.

## The imported record carries invented prices

[`src/config/backlog.ts`](src/config/backlog.ts) holds the Discord history,
transcribed. The record never had prices, so each entry is given a stand-in
generated from its card type — a plausible number, rounded to the nearest
thousand, deterministic so the table does not reshuffle on reload. Card types
in that file are first guesses and are expected to be corrected from FUTBIN
along with the prices.

**None of those numbers is real.** Every one is flagged `estimated`, shown as
"estimate" beside the value, and counted on the leaderboard, so they can all be
found and replaced once real FUTBIN figures are available. Spellings and card
types in that file are transcriptions and guesses; correct them freely.

## Where this stands

Everything in the Discord record is logged and priced. The leaderboard runs on
real FUTBIN figures, not estimates.

Four things are open, all small and all deliberate rather than forgotten:

- **Osimhen, Red, October.** Saif logged both a Red and an inform Osimhen. The
  Red takes the same Team of the Week figure, which is an approximation agreed
  in conversation — the two are separate items in the game with their own
  prices. Noted on the entry in `src/config/prices.json`.
- **"juan garcia", October.** Written straight after "Joan Garcia+". The only
  Juan Garcias in FC 27 are a 71 and a 61, neither of which could have
  qualified, so it is read as a second Joan Garcia. Marked `CHECK` in
  [`src/config/backlog.ts`](src/config/backlog.ts).
- **"burno", September.** Read as Bruno Fernandes; Bruno Guimaraes also
  exists. The assumption is recorded on the figure.
- **A special whose gold also clears the bar** cannot be detected by the
  threshold check and would be recorded as the cheaper gold. Saif's Vitinha is
  the likeliest case. See the `method` block in `src/config/prices.json`.

Nothing has been pushed to GitHub yet; the repository is local only.
