/**
 * The challenge rules. This is the only file you need to edit to change how
 * the leaderboard behaves — everything else reads from here.
 */

/**
 * Everyone taking part, as the names appear in the Discord record.
 * CHECK THESE: they were read off a screenshot and transliterated.
 */
export const PLAYERS: string[] = ['Abdulelah', 'Osama', 'Saif', 'Mohammed']

export interface CardType {
  /** Stable key stored in the database. Changing this orphans existing entries. */
  id: string
  /** What people see in the picker. */
  label: string
  /** Up to five characters, shown on the rating badge. */
  short: string
}

/**
 * A plain card carries no bracket in the Discord record; everything else is a
 * special of some kind. Hero and Icon are listed separately only because the
 * thresholds below single them out.
 */
export const CARD_TYPES: CardType[] = [
  { id: 'normal', label: 'Normal', short: 'NORM' },
  { id: 'special', label: 'Special', short: 'SPCL' },
  { id: 'inform', label: 'Inform', short: 'IF' },
  { id: 'hero', label: 'Hero', short: 'HERO' },
  { id: 'icon', label: 'Icon', short: 'ICON' },
]

/**
 * The ordinal step for a place in a ranking, counting from 0. One hue, so the
 * step encodes magnitude and nothing else — which is what a single series
 * sorted by size should say.
 */
export function stepAt(place: number): string {
  return `var(--s${Math.min(place, 3) + 1})`
}

export type Platform = 'pc' | 'console'

/**
 * Which market each person's prices are read from. Abdulelah plays on PC;
 * the rest are taken as console. PC and console prices diverge — Saliba's
 * October average was 46k on PC against 57k on console — so this decides
 * which figure a pull is scored with.
 */
export const PLATFORMS: Record<string, Platform> = {
  Abdulelah: 'pc',
}

export const DEFAULT_PLATFORM: Platform = 'console'

export function platformOf(owner: string): Platform {
  return PLATFORMS[owner] ?? DEFAULT_PLATFORM
}

export interface Pack {
  id: string
  label: string
}

/** Every pull comes out of one of these. */
export const PACKS: Pack[] = [
  { id: 'normal', label: 'Normal package' },
  { id: 'guaranteed', label: 'Guaranteed pack' },
  { id: 'pick', label: 'Pick player pack' },
]

/**
 * The months the challenge runs over, inclusive. The form offers exactly
 * these, so a month that has not arrived yet can still be picked — that is
 * deliberate, not an oversight.
 */
export const SEASON = { from: '2026-09', to: '2027-03' }

export interface ThresholdRule {
  /** In force from this date onwards, as YYYY-MM-DD. */
  from: string
  /** Why it changed. Shown in the app. */
  note: string
  /** Minimum value in coins per card type; `default` covers the rest. */
  minValue: { default: number } & Partial<Record<string, number>>
}

/**
 * The bar has moved twice. Each rule applies to pulls from its date until the
 * next one starts, so an old pull is always judged by the rule that was in
 * force when it was pulled.
 *
 * A pull recorded with only a month, as the back catalogue is, is judged by the
 * rule in force at the END of that month.
 */
export const THRESHOLDS: ThresholdRule[] = [
  {
    from: '2026-09-01',
    note: 'Opening bar',
    minValue: { default: 15_000 },
  },
  {
    from: '2026-10-04',
    note: 'Raised to 25,000',
    minValue: { default: 25_000 },
  },
  {
    from: '2026-10-18',
    note: 'Hero and Icon raised',
    minValue: { default: 25_000, hero: 250_000, icon: 400_000 },
  },
]

export const CHALLENGE_NAME = 'FC 27 Luck'
