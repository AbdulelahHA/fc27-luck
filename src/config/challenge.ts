/**
 * The challenge rules. This is the only file you need to edit to change how
 * the leaderboard behaves — everything else reads from here.
 */

/** Everyone taking part. Order does not matter; the leaderboard sorts by total. */
export const PLAYERS: string[] = [
  'Abdulelah',
  'Friend 2',
  'Friend 3',
  'Friend 4',
]

export interface CardType {
  /** Stable key stored in the database. Changing this orphans existing entries. */
  id: string
  /** What people see in the picker. */
  label: string
  /** Up to five characters, shown on the rating badge. */
  short: string
  /**
   * Minimum market value, in coins, for a pull of this type to count.
   * `null` means every card of this type counts regardless of value.
   */
  minValue: number | null
  /** Badge colour for this type. */
  accent: string
}

/**
 * PLACEHOLDER THRESHOLDS — replace the `minValue` numbers with the ones you
 * agreed in Discord. The card types themselves are a guess at FC's line-up too,
 * so add, remove or rename freely.
 */
export const CARD_TYPES: CardType[] = [
  { id: 'gold_rare', label: 'Gold rare', short: 'RARE', minValue: 50_000, accent: '#D8B450' },
  { id: 'inform', label: 'Inform / Team of the Week', short: 'TOTW', minValue: 25_000, accent: '#1A1A1A' },
  { id: 'hero', label: 'Hero', short: 'HERO', minValue: null, accent: '#8E6BC4' },
  { id: 'icon', label: 'Icon', short: 'ICON', minValue: null, accent: '#CFCFCF' },
  { id: 'promo', label: 'Promo', short: 'PROMO', minValue: 100_000, accent: '#2E8FD4' },
  { id: 'other', label: 'Something else', short: 'OTHER', minValue: 75_000, accent: '#4A6B5E' },
]

/**
 * Cards that only exist as Squad Building Challenge or objective rewards have no
 * market value, so they cannot be logged. A card pulled from a pack is eligible
 * even if your copy is untradeable, as long as the card is sold on the market —
 * log the market value of the tradeable version.
 */
export const UNTRADEABLE_RULE =
  'Pulled from a pack and sold on the market? It counts, even if your copy is untradeable. Cards that only come from Squad Building Challenges or objectives do not.'

export const CHALLENGE_NAME = 'Pack Luck'
export const CHALLENGE_BLURB = 'Who the game actually likes, measured in coins.'
