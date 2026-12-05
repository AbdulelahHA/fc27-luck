import { CARD_TYPES } from '../config/challenge'
import type { Pull, Standing } from './types'

export function cardType(id: string) {
  return CARD_TYPES.find((t) => t.id === id)
}

export interface Verdict {
  counts: boolean
  /** Plain-language reason, shown live in the form and next to each entry. */
  reason: string
}

/**
 * A pull counts when its value clears the threshold agreed for its card type.
 * Types with a `minValue` of null always count.
 */
export function judge(cardTypeId: string, value: number): Verdict {
  const type = cardType(cardTypeId)
  if (!type) return { counts: false, reason: 'Unknown card type' }
  if (type.minValue === null) {
    return { counts: true, reason: `Every ${type.label.toLowerCase()} counts` }
  }
  if (value >= type.minValue) {
    return { counts: true, reason: `Clears the ${formatCoins(type.minValue)} mark` }
  }
  return {
    counts: false,
    reason: `${type.label} needs ${formatCoins(type.minValue)}`,
  }
}

export function live(pulls: Pull[]): Pull[] {
  return pulls.filter((p) => !p.deleted)
}

export function standings(pulls: Pull[], owners: string[]): Standing[] {
  const rows = owners.map((owner) => {
    const mine = live(pulls).filter((p) => p.owner === owner)
    const counting = mine.filter((p) => judge(p.cardType, p.value).counts)
    const best = counting.reduce<Pull | null>(
      (top, p) => (top === null || p.value > top.value ? p : top),
      null,
    )
    return {
      owner,
      rank: 0,
      total: counting.reduce((sum, p) => sum + p.value, 0),
      counted: counting.length,
      rejected: mine.length - counting.length,
      best,
    }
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

export function formatExact(value: number): string {
  return value.toLocaleString('en-US')
}

export function formatDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00`)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}
