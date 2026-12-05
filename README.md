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
- **Packs only.** A card you pulled counts even if your copy is untradeable, as
  long as that card is sold on the market. Cards that only come from Squad
  Building Challenges or objectives have no market value and cannot be logged.
- **Duplicates count in full.**
- **One running table.** No resets, no per-pack normalisation.
- **Nothing is hard-deleted.** Removing an entry hides it from the table but
  keeps it visible and restorable, with an audit trail, so a group vote has the
  full record.

## Running it locally

```
npm install
npm run dev
```

With no database configured the app saves to your browser only. That is useful
for trying it out, but each person would see their own private table.

## Sharing one table with everyone

1. Create a free project at [supabase.com](https://supabase.com).
2. Open the SQL editor and run [`supabase-schema.sql`](supabase-schema.sql).
3. In Project settings, Data API, copy the project URL and the `anon` key.
4. Copy `.env.example` to `.env` and paste both in, then restart `npm run dev`.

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

If that ever changes, the lookup is isolated: the app reads values through one
module, so adding a price source means changing one file rather than the app.
