import { CARD_TYPES, SEASON, THRESHOLDS } from '../config/challenge'
import type { Pull, Standing } from './types'

export function cardType(id: string) {
  return CARD_TYPES.find((t) => t.id === id)
}

/**
 * The rule a pull is judged by.
 *
 * A pull carries only a month, and a bar can rise part-way through one: 25k
 * arrived mid-October. The month alone cannot say which side of that rise a
 * card was pulled on, so the month's OPENING bar applies — the one everyone
 * was playing to when the month began.
 *
 * This used to take the month's closing bar, which read every October pull as
 * though it had been made on the 31st. That rejected five cards logged in good
 * faith under the 15k bar then in force, Saif's Laudehr among them. Nobody
 * logs a card they know will not count, so where the month is ambiguous the
 * benefit goes to the pull.
 */
export function ruleFor(stamp: string) {
  const day = /^\d{4}-\d{2}$/.test(stamp) ? `${stamp}-01` : stamp
  let rule = THRESHOLDS[0]
  for (const candidate of THRESHOLDS) {
    if (candidate.from <= day) rule = candidate
  }
  return rule
}

export function thresholdFor(cardTypeId: string, stamp: string): number {
  const rule = ruleFor(stamp)
  /*
   * The same guard as in lookFor. ?? only catches null and undefined, and an
   * inherited member such as "constructor" is neither: the lookup would hand
   * back a function, every comparison against it would be false, and the card
   * would quietly never count. A silently uncounted card is worse than a
   * visible error, because nobody would go looking for it.
   */
  const own = Object.hasOwn(rule.minValue, cardTypeId)
    ? rule.minValue[cardTypeId]
    : undefined
  return own ?? rule.minValue.default
}

/** The rules as they stand now. */
export function currentRule() {
  return THRESHOLDS[THRESHOLDS.length - 1]
}

export interface Verdict {
  counts: boolean
  /** True when the pull is on record but has no price yet. */
  pending: boolean
  /** Plain-language reason, shown live in the form and next to each entry. */
  reason: string
}

/**
 * A pull counts when its value clears the threshold that applied on the day it
 * was pulled.
 */
export function judge(cardTypeId: string, value: number | null, stamp: string): Verdict {
  const type = cardType(cardTypeId)
  if (!type) return { counts: false, pending: false, reason: 'Unknown card type' }
  if (value === null) {
    return { counts: false, pending: true, reason: 'Waiting on a price' }
  }
  const bar = thresholdFor(cardTypeId, stamp)
  if (value >= bar) {
    return { counts: true, pending: false, reason: `Clears ${formatCoins(bar)}` }
  }
  return { counts: false, pending: false, reason: `${type.label} needed ${formatCoins(bar)}` }
}

export function live(pulls: Pull[]): Pull[] {
  return pulls.filter((p) => !p.deleted)
}

/** The YYYY-MM a pull belongs to. */
export function monthOf(pull: Pull): string {
  return pull.pulledAt.slice(0, 7)
}

/** Every month that has a pull in it, newest first. */
export function monthsOf(pulls: Pull[]): string[] {
  return [...new Set(live(pulls).map(monthOf))].sort().reverse()
}

/**
 * The month it is where the person is.
 *
 * Not toISOString(), which is UTC: at 01:00 on the first of a month in Riyadh
 * that still reads as the month before, so for the first few hours of every
 * month the app would offer and default to the wrong one — and a pull made at
 * 1am on the 1st could not be logged to the month it happened in at all.
 */
export function currentMonth(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

/** The season's months, newest first: September through March. */
export function seasonMonths(): string[] {
  const months: string[] = []
  let [y, m] = SEASON.from.split('-').map(Number)
  for (let guard = 0; guard < 240; guard += 1) {
    const key = `${y}-${String(m).padStart(2, '0')}`
    months.push(key)
    if (key === SEASON.to) break
    m += 1
    if (m > 12) {
      m = 1
      y += 1
    }
  }
  return months.reverse()
}

/** The month to start on: the one it is now, or the season's last if it has ended. */
export function defaultMonth(): string {
  const now = currentMonth()
  const months = seasonMonths()
  return months.includes(now) ? now : months[0]
}

export function formatMonth(month: string): string {
  const d = new Date(`${month}-01T00:00:00`)
  if (Number.isNaN(d.getTime())) return month
  return d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })
}

/**
 * @param month a YYYY-MM to score one month alone, or null for the whole run.
 */
export function standings(pulls: Pull[], owners: string[], month: string | null): Standing[] {
  const pool = live(pulls).filter((p) => month === null || monthOf(p) === month)

  const rows: Standing[] = owners.map((owner) => {
    const mine = pool.filter((p) => p.owner === owner)
    let total = 0
    let counted = 0
    let rejected = 0
    let pending = 0

    for (const pull of mine) {
      const verdict = judge(pull.cardType, pull.value, pull.pulledAt)
      if (verdict.pending) pending += 1
      else if (verdict.counts) {
        counted += 1
        total += pull.value ?? 0
      } else rejected += 1
    }

    return { owner, rank: 0, total, counted, rejected, pending }
  })

  rows.sort((a, b) => b.total - a.total || b.counted - a.counted)

  // Equal totals share a rank; the next rank skips accordingly.
  let lastTotal: number | null = null
  let lastRank = 0
  rows.forEach((row, i) => {
    if (row.total !== lastTotal) {
      lastRank = i + 1
      lastTotal = row.total
    }
    row.rank = lastRank
  })

  return rows
}

export interface MonthSplit {
  month: string
  /** Everyone's coins that month, which is the bar's length. */
  total: number
  /** Each person's coins that month, largest first. */
  shares: { owner: string; total: number }[]
}

/**
 * How each month's coins split between everyone, newest first. A month where
 * nothing scored is dropped, since an empty bar says nothing.
 */
export function monthSplits(pulls: Pull[], owners: string[]): MonthSplit[] {
  return monthsOf(pulls)
    .map((month) => {
      const rows = standings(pulls, owners, month)
      return {
        month,
        total: rows.reduce((sum, r) => sum + r.total, 0),
        shares: rows
          .filter((r) => r.total > 0)
          .map((r) => ({ owner: r.owner, total: r.total })),
      }
    })
    .filter((m) => m.total > 0)
}

/**
 * Coins, short. Decimal places are fixed per unit rather than trimmed, so a
 * column of figures lines up: 1.10m sits under 1.13m, not 1.1m.
 */
export function formatCoins(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}m`
  if (value >= 1_000) return `${Math.round(value / 1_000)}k`
  return String(value)
}

export function formatExact(value: number | null): string {
  return value === null ? 'no price' : value.toLocaleString('en-US')
}

/** Handles both a full date and a month-only record. */
export function formatDate(stamp: string): string {
  if (/^\d{4}-\d{2}$/.test(stamp)) return formatMonth(stamp)
  const d = new Date(`${stamp}T00:00:00`)
  if (Number.isNaN(d.getTime())) return stamp
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}
