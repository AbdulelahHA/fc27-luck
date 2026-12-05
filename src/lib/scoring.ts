import { CARD_TYPES } from '../config/challenge'
import type { Pull, Standing } from './types'

export function cardType(id: string) {
  return CARD_TYPES.find((t) => t.id === id)
}

export interface Verdict {
  counts: boolean
  /** True when the pull is on record but has no price yet. */
  pending: boolean
  /** Plain-language reason, shown live in the form and next to each entry. */
  reason: string
}

/** A pull counts when its value clears the threshold agreed for its card type. */
export function judge(cardTypeId: string, value: number | null): Verdict {
  const type = cardType(cardTypeId)
  if (!type) return { counts: false, pending: false, reason: 'Unknown card type' }
  if (value === null) {
    return { counts: false, pending: true, reason: 'Waiting on a price' }
  }
  if (value >= type.minValue) {
    return { counts: true, pending: false, reason: `Clears ${formatCoins(type.minValue)}` }
  }
  return {
    counts: false,
    pending: false,
    reason: `${type.label} needs ${formatCoins(type.minValue)}`,
  }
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
      const verdict = judge(pull.cardType, pull.value)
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

export function formatCoins(value: number): string {
  if (value >= 1_000_000) {
    const m = value / 1_000_000
    return `${m % 1 === 0 ? m : m.toFixed(2).replace(/0$/, '')}m`
  }
  if (value >= 1_000) {
    const k = value / 1_000
    return `${k % 1 === 0 ? k : k.toFixed(1)}k`
  }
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
