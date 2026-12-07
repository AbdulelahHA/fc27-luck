/**
 * Write one FUTBIN reading into the ledger and judge it against the rules.
 *
 * Usage:
 *   node pricecheck/record.mjs '<json>'
 *
 * where <json> is { card, plat, months } exactly as the browser snippet in
 * BRIEF.md returns it. Every ledger row whose priorCard matches `card` and
 * whose platform matches `plat` is resolved from the same reading, so one
 * page visit settles every month and every duplicate it covers.
 *
 * The verdict follows the group's rule and nothing else: the month's average
 * if it clears that month's bar, otherwise the month's best single day. The
 * bar is the lowest one in force during the month, which is how the app
 * itself scores a month-only stamp (see src/lib/scoring.ts).
 */
import { readFileSync, writeFileSync } from 'node:fs'

const LEDGER = 'pricecheck/ledger.json'

/**
 * The bar a month-only stamp is judged against — taken from the app, not from
 * a gloss of it.
 *
 * An earlier version of this file said the lowest bar in force during the
 * month applied. That is wrong: src/lib/scoring.ts walks the rules and keeps
 * the last one whose start date is on or before the END of the month, so a
 * hero stamped 2026-10 meets the 18 October hero bar of 250,000, not 25,000.
 *
 * The difference is not academic. Under the wrong reading Saif's Laudehr —
 * October average 180,982, best day 213,095 — would have been written down to
 * the average and cost him 32,113 coins, because 180,982 clears 25,000 but
 * misses 250,000. The recorded 213,095 is what the app's own rule produces.
 */
function barFor(cardType, month) {
  if (month <= '2026-09') return 15_000 // the 4 Oct rise had not happened
  if (month === '2026-10') {
    // By 31 October the hero and icon bars are in force.
    if (cardType === 'hero') return 250_000
    if (cardType === 'icon') return 400_000
    return 25_000
  }
  if (cardType === 'hero') return 250_000
  if (cardType === 'icon') return 400_000
  return 25_000
}

const reading = JSON.parse(process.argv[2])
const { card, plat, months } = reading
if (!card || !plat || !months) throw new Error('reading needs card, plat and months')

const db = JSON.parse(readFileSync(LEDGER, 'utf8'))
let touched = 0
const lines = []

for (const e of db.entries) {
  if (e.status !== 'pending') continue
  if (e.priorCard !== card || e.platform !== plat) continue

  const m = months[e.month]
  if (!m) {
    e.status = 'unresolved'
    e.note = `no price data for ${e.month} on ${plat} at ${card}`
    touched++
    lines.push(`  UNRESOLVED ${e.name} ${e.month} — no data that month`)
    continue
  }

  const bar = barFor(e.cardType, e.month)
  const useAvg = m.avg >= bar
  const chosen = useAvg ? m.avg : m.max

  e.checkedAvg = m.avg
  e.checkedMax = m.max
  e.checkedMaxDay = m.maxDay
  e.checkedDays = m.days
  e.bar = bar
  e.chosen = chosen
  e.basis = useAvg ? 'average' : 'peak-day'
  e.source = `https://www.futbin.com${card}`
  e.checkedAt = new Date().toISOString()

  const drift = e.recorded ? Math.abs(chosen - e.recorded) / e.recorded : 1
  if (drift <= 0.01) {
    e.status = 'ok'
    lines.push(`  ok         ${e.name} ${e.month} ${e.basis} ${chosen}`)
  } else {
    e.status = 'corrected'
    e.wasRecorded = e.recorded
    lines.push(
      `  CORRECT    ${e.name} ${e.month} ${e.recorded} -> ${chosen} (${e.basis}, ${(drift * 100).toFixed(1)}% out)`,
    )
  }
  touched++
}

writeFileSync(LEDGER, JSON.stringify(db, null, 2))

const left = db.entries.filter((e) => e.status === 'pending').length
console.log(lines.join('\n') || '  (nothing pending matched this reading)')
console.log(`  [${touched} settled, ${left} still pending]`)
