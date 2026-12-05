import data from '../config/prices.json'
import type { BacklogEntry } from '../config/backlog'
import { platformOf } from '../config/challenge'
import { thresholdFor } from './scoring'

interface MonthPrice {
  /** The month's mean of FUTBIN's daily averages. */
  avg: number
  /** The month's peak daily average, and the day it fell on. */
  max: number
  maxDay: string
  /** The FUTBIN card page the figures came from. */
  card: string
}

export interface PriceRecord {
  value: number
  /** Which figure was used, and why. */
  basis: 'month-average' | 'qualifying-day'
  day?: string
  source: string
}

const PRICES = (data as { prices: Record<string, MonthPrice> }).prices

export function priceKey(entry: BacklogEntry): string {
  return `${entry.name}|${entry.type}|${entry.month}|${platformOf(entry.owner)}`
}

/**
 * The looked-up price for an entry, or null while it still has none.
 *
 * The month's average is used where it clears that month's threshold. Where it
 * does not, the month's peak day is used instead, on the rule that the card
 * was logged because it qualified at the time. That mixes two kinds of figure
 * in one column, so `basis` records which was taken.
 */
export function lookedUpPrice(entry: BacklogEntry): PriceRecord | null {
  const month = PRICES[priceKey(entry)]
  if (!month) return null

  const bar = thresholdFor(entry.type, entry.month)
  if (month.avg >= bar) {
    return { value: month.avg, basis: 'month-average', source: month.card }
  }
  return { value: month.max, basis: 'qualifying-day', day: month.maxDay, source: month.card }
}
