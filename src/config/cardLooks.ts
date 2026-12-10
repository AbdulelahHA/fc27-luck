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
  effect: 'lightning' | 'burst' | 'sheen' | 'trophy' | 'starball' | 'surge' | 'flat'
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
  /*
   * Barclaysmen, the Premier League promo. Colours read off the card art
   * itself (FUTBIN's 18_pl_barclaysmen_hero): deep navy at the foot rising
   * through a vivid blue to the bright cyan band across the middle.
   */
  barclaysmen: {
    label: 'Barclaysmen',
    background: 'linear-gradient(150deg, #0a2a86 0%, #007bfb 44%, #00c8fe 62%, #061a6a 100%)',
    ink: '#eef8ff',
    effect: 'surge',
  },
  /* The Icon version of the same promo is the inverse: pale ivory and aqua
     rather than navy, so it takes dark ink. */
  barclaysmenIcon: {
    label: 'Barclaysmen Icon',
    background: 'linear-gradient(150deg, #f1f1e6 0%, #adeee8 48%, #8fd6e5 76%, #96c3ea 100%)',
    ink: '#0d3448',
    effect: 'sheen',
  },
  /*
   * A special this file has no art for.
   *
   * Grey on purpose, and a neutral grey rather than a tinted one: every
   * other look here carries an event's colours, so the one that means "a
   * special, and we do not know which" must not read as any of them. FC 27
   * ships a new promo most weeks, so this is the common case over time, not
   * an edge case — the list above is art this app happens to have, never a
   * list of the specials that exist.
   *
   * Its label is replaced at lookup with whatever was actually typed.
   */
  specialOther: {
    label: 'Special',
    background: 'linear-gradient(150deg, #24262a 0%, #3b3e43 52%, #191b1d 100%)',
    ink: '#e6e8ea',
    effect: 'sheen',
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
/**
 * What people type in "which special", and the art it means.
 *
 * Matched on a flattened form — lower case, letters and digits only — so
 * "UCL RTTK", "ucl rttk" and "uclrttk" are one key, and a stray capital or
 * space cannot drop a card to the grey plaque. Several spellings of the same
 * promo are listed on purpose: this is a free text field typed on a phone,
 * usually straight after opening a pack.
 */
const BY_SPECIAL: Record<string, keyof typeof LOOKS> = {
  Thunder: 'thunderstruck',
  Thunderstruck: 'thunderstruck',
  'Hall of Fut': 'hallOfFut',
  'Hall of FUT Unleashed': 'hallOfFut',
  Red: 'red',
  'UCL RTTK': 'uclRttk',
  UEFA: 'uclRttk',
  'UCL Road to the Knockouts': 'uclRttk',
  'Star Performer': 'starPerformer',
  'Destined for Glory': 'destinedForGlory',
  // The Premier League promo, December 2026.
  Barclaysmen: 'barclaysmen',
  Barclaysman: 'barclaysmen',
  Barclays: 'barclaysmen',
  'Barclaysmen Hero': 'barclaysmen',
  'PL Barclaysmen': 'barclaysmen',
  'Barclaysmen Icon': 'barclaysmenIcon',
  'Barclaysmen Icons': 'barclaysmenIcon',
}

/** Letters and digits only, lower case: "Hall of FUT!" and "halloffut" meet here. */
const flatten = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')

/* A Map, not an object: it has no inherited keys, so a special typed as
   "constructor" or "toString" finds nothing instead of finding Object's. */
const SPECIAL_INDEX = new Map(
  Object.entries(BY_SPECIAL).map(([typed, look]) => [flatten(typed), look]),
)

/**
 * A card's look. The special it was logged under wins, since that is the
 * event the card came from; otherwise the card type decides.
 */
export function lookFor(cardType: string, specialType?: string): CardLook {
  /*
   * Looked up on the flattened form, through a Map rather than an object.
   * "Which special" is free text, and a plain object answers to
   * "constructor", "toString" and "valueOf" with inherited values that are
   * perfectly truthy — those once returned undefined from here and threw on
   * the first property read in the list. The record is shared, so one person
   * typing it white-screened that page for everyone.
   */
  const key = specialType ? SPECIAL_INDEX.get(flatten(specialType)) : undefined
  if (key) return LOOKS[key]
  if (cardType === 'hero') return LOOKS.hero
  if (cardType === 'icon') return LOOKS.icon
  if (cardType === 'inform') return LOOKS.inform

  /*
   * A special outside the seven above.
   *
   * This used to fall through to Star Performer, which meant a card typed as
   * anything else — a new promo, a test — was shown in Star Performer's
   * orange and labelled "Star Performer" on the plaque, while the line
   * beneath it read what was actually typed. The row contradicted itself and
   * claimed an event the pull had nothing to do with.
   *
   * It now takes a neutral plaque and is labelled with the typed name. The
   * list above is a list of art we happen to have, not a list of specials
   * that exist, and the app should not pretend otherwise.
   */
  if (cardType === 'special') {
    const named = specialType?.trim()
    return named ? { ...LOOKS.specialOther, label: named } : LOOKS.specialOther
  }
  return LOOKS.normal
}
