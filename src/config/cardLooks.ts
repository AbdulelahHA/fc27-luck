/**
 * How each kind of card looks, taken from the cards themselves on FUTBIN
 * rather than invented: Thunderstruck is near-black under amber lightning,
 * Hall of FUT Unleashed is deep crimson, a Hero is violet shot with magenta,
 * a Team of the Week card is black with gold trim, UCL Road to the Knockouts
 * is deep indigo, Star Performer is a warm orange burst, Destined for Glory
 * is dark teal with gold, and a standard card is plain FUT gold.
 */

export interface CardLook {
  /** What the plaque says. */
  label: string
  /** The plaque's own background. */
  background: string
  /** Ink that reads on it. */
  ink: string
  /** Which overlay the plaque draws: see the `look-*` rules in the stylesheet. */
  effect: 'lightning' | 'burst' | 'sheen' | 'trophy' | 'starball' | 'flat'
}

export const LOOKS: Record<string, CardLook> = {
  thunderstruck: {
    label: 'Thunderstruck',
    background: 'linear-gradient(150deg, #1b1206 0%, #30200a 45%, #120c05 100%)',
    ink: '#f6c667',
    effect: 'lightning',
  },
  hallOfFut: {
    label: 'Hall of FUT',
    background: 'linear-gradient(150deg, #6d0f1c 0%, #a3192b 50%, #4a0a14 100%)',
    ink: '#ffe3e3',
    effect: 'sheen',
  },
  hero: {
    label: 'Hero',
    background: 'linear-gradient(150deg, #3a1a6b 0%, #7b2d9c 55%, #2a1150 100%)',
    ink: '#f3dcff',
    effect: 'sheen',
  },
  inform: {
    label: 'Team of the Week',
    background: 'linear-gradient(150deg, #121212 0%, #2a2418 55%, #0b0b0b 100%)',
    ink: '#e7c66a',
    effect: 'sheen',
  },
  red: {
    label: 'Red',
    background: 'linear-gradient(150deg, #4a0a0f 0%, #8d1420 55%, #2c060a 100%)',
    ink: '#ffd9d9',
    effect: 'sheen',
  },
  uclRttk: {
    label: 'UCL Road to the Knockouts',
    background: 'linear-gradient(150deg, #0c1a4a 0%, #1b3182 55%, #070f2e 100%)',
    ink: '#dbe4ff',
    effect: 'starball',
  },
  starPerformer: {
    label: 'Star Performer',
    background: 'linear-gradient(150deg, #7a3406 0%, #d4761a 55%, #51210b 100%)',
    ink: '#fff0d8',
    effect: 'burst',
  },
  destinedForGlory: {
    label: 'Destined for Glory',
    background: 'linear-gradient(150deg, #06302c 0%, #0d5349 55%, #04201d 100%)',
    ink: '#f2dca0',
    effect: 'trophy',
  },
  icon: {
    label: 'Icon',
    background: 'linear-gradient(150deg, #d9d4c6 0%, #fbf8f0 55%, #bdb6a4 100%)',
    ink: '#2a2620',
    effect: 'sheen',
  },
  normal: {
    label: 'Standard',
    background: 'linear-gradient(150deg, #7a6322 0%, #c9a94a 55%, #5d4a18 100%)',
    ink: '#2a2208',
    effect: 'flat',
  },
}

/** The special names the record actually uses, mapped to a look. */
const BY_SPECIAL: Record<string, keyof typeof LOOKS> = {
  Thunder: 'thunderstruck',
  'Hall of Fut': 'hallOfFut',
  Red: 'red',
  'UCL RTTK': 'uclRttk',
  UEFA: 'uclRttk',
  'Star Performer': 'starPerformer',
  'Destined for Glory': 'destinedForGlory',
}

/**
 * A card's look. The special it was logged under wins, since that is the
 * event the card came from; otherwise the card type decides.
 */
export function lookFor(cardType: string, specialType?: string): CardLook {
  /*
   * Object.hasOwn, not a bare truthy test. "Which special" is a free text
   * field, and a plain object answers to "constructor", "toString" and
   * "valueOf" with inherited values that are perfectly truthy — so those
   * typed as a special would look up a nonexistent entry, return undefined
   * from here, and throw on the first property read in the list. The record
   * is shared, so one person typing it would white-screen that page for
   * everyone and keep it that way until the row was repaired.
   */
  if (specialType && Object.hasOwn(BY_SPECIAL, specialType)) {
    return LOOKS[BY_SPECIAL[specialType]]
  }
  if (cardType === 'hero') return LOOKS.hero
  if (cardType === 'icon') return LOOKS.icon
  if (cardType === 'inform') return LOOKS.inform
  if (cardType === 'special') return LOOKS.starPerformer
  return LOOKS.normal
}
