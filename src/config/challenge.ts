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
  /** Minimum market value, in coins, for a pull of this type to count. */
  minValue: number
}

/**
 * Thresholds as agreed in Discord: 25,000 from 4 October, with Hero and Icon
 * raised on 18 October. Promo cards use the standard 25,000 bar unless you
 * split them out here.
 */
export const CARD_TYPES: CardType[] = [
  { id: 'standard', label: 'Standard', short: 'STD', minValue: 25_000 },
  { id: 'inform', label: 'Inform', short: 'IF', minValue: 25_000 },
  { id: 'promo', label: 'Promo', short: 'PROMO', minValue: 25_000 },
  { id: 'hero', label: 'Hero', short: 'HERO', minValue: 250_000 },
  { id: 'icon', label: 'Icon', short: 'ICON', minValue: 400_000 },
]

export const UNTRADEABLE_RULE =
  'Pulled from a pack and sold on the market? It counts, even if your copy is untradeable. Cards that only come from Squad Building Challenges or objectives do not.'

export const CHALLENGE_NAME = 'Pack Luck'
