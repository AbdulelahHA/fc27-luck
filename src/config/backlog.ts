/**
 * The record so far, transcribed from the Discord thread.
 *
 * A "Red" card is the FUT Champions reward version of a Team of the Week
 * card, so it is recorded as an inform with Red as its name.
 *
 * Spellings were read off a screenshot and some were already shorthand, so
 * they want checking. Card types are a first guess and are expected to be
 * corrected from FUTBIN along with the prices.
 *
 * Prices are not here. They are generated as stand-ins by `estimateValue`
 * below and flagged as estimates everywhere they appear.
 */

export interface BacklogEntry {
  owner: string
  /** YYYY-MM. The record is kept by month, not by day. */
  month: string
  name: string
  type: 'normal' | 'special' | 'inform' | 'hero' | 'icon'
  /** Which special, where the record said. */
  special?: string
  /** The trailing "+" in the record. */
  tradeable: boolean
  pack?: string
}

const e = (
  owner: string,
  month: string,
  name: string,
  type: BacklogEntry['type'],
  tradeable: boolean,
  extra: Partial<BacklogEntry> = {},
): BacklogEntry => ({ owner, month, name, type, tradeable, ...extra })

export const BACKLOG: BacklogEntry[] = [
  // ---- Abdulelah ----
  e('Abdulelah', '2026-09', 'Messi', 'normal', false),
  e('Abdulelah', '2026-09', 'Saliba', 'normal', false),
  e('Abdulelah', '2026-09', 'Joao Neves', 'normal', false),
  e('Abdulelah', '2026-09', 'Palmer', 'normal', false),
  e('Abdulelah', '2026-09', 'Marquinhos', 'normal', false),
  e('Abdulelah', '2026-09', 'Pickford', 'normal', true),
  e('Abdulelah', '2026-09', 'Temwa Chawinga', 'normal', false),
  e('Abdulelah', '2026-09', 'Tabitha Chawinga', 'normal', false),
  e('Abdulelah', '2026-09', 'Bruno', 'normal', false),
  e('Abdulelah', '2026-09', 'Rodrygo', 'normal', false),
  e('Abdulelah', '2026-10', 'Eric Garcia', 'normal', false),
  e('Abdulelah', '2026-10', 'Lamine Yamal', 'normal', true),
  e('Abdulelah', '2026-10', 'Doue', 'normal', false),
  e('Abdulelah', '2026-10', 'Joan Garcia', 'normal', false),
  e('Abdulelah', '2026-10', 'Joan Garcia', 'normal', false),
  e('Abdulelah', '2026-10', 'Odegaard', 'inform', false),
  e('Abdulelah', '2026-10', 'Park Ji Sung', 'hero', false, { pack: 'guaranteed' }),
  e('Abdulelah', '2026-10', 'Park Ji Sung', 'hero', false, { pack: 'guaranteed' }),
  e('Abdulelah', '2026-10', 'Bonmati', 'normal', true),
  e('Abdulelah', '2026-10', 'Ramires', 'hero', false),
  e('Abdulelah', '2026-10', 'Bellingham', 'inform', false, { special: 'Red' }),
  e('Abdulelah', '2026-10', 'Kvara', 'normal', false),
  e('Abdulelah', '2026-11', 'Le Tissier', 'inform', false),
  e('Abdulelah', '2026-11', 'Elena Julve', 'special', false, { special: 'Thunder' }),
  e('Abdulelah', '2026-11', 'Zaire Emery', 'special', false, { special: 'Thunder' }),
  e('Abdulelah', '2026-12', 'Valencia', 'hero', false, { special: 'Hall of Fut' }),

  // ---- Osama ----
  e('Osama', '2026-09', 'Kvara', 'normal', false),
  e('Osama', '2026-09', 'Hincapie', 'normal', false),
  e('Osama', '2026-09', 'Mariona', 'normal', false),
  e('Osama', '2026-09', 'Mariona', 'normal', false),
  e('Osama', '2026-09', 'Saliba', 'normal', true),
  e('Osama', '2026-09', 'Tabitha Chawinga', 'normal', true),
  e('Osama', '2026-09', 'Messi', 'normal', false),
  e('Osama', '2026-09', 'Rodri', 'normal', false),
  e('Osama', '2026-09', 'Rodri', 'normal', false),
  e('Osama', '2026-09', 'Donnarumma', 'normal', false),
  e('Osama', '2026-09', 'Schlotterbeck', 'normal', false),
  e('Osama', '2026-10', 'Khadija Shaw', 'normal', false),
  e('Osama', '2026-10', 'Gyokeres', 'inform', true),
  e('Osama', '2026-10', 'Lauren James', 'normal', false),
  e('Osama', '2026-10', 'Kika', 'normal', true),
  e('Osama', '2026-10', 'Joao Neves', 'normal', false),
  e('Osama', '2026-10', 'Diomande', 'normal', true),
  e('Osama', '2026-10', 'Gosens', 'special', true, { special: 'Destined for Glory' }),
  e('Osama', '2026-10', 'De Jong', 'normal', true),
  e('Osama', '2026-10', 'Stanway', 'normal', true),
  e('Osama', '2026-10', 'Stanway', 'normal', true),
  e('Osama', '2026-10', 'Buhl', 'inform', false, { special: 'Red' }),
  e('Osama', '2026-11', 'Hakimi', 'normal', true),
  e('Osama', '2026-11', 'Hakimi', 'normal', true),
  e('Osama', '2026-11', 'Lammens', 'special', false, { special: 'UCL RTTK' }),
  // Named, because the card is one: FUTBIN has 24712 as Gordon's Star
  // Performer. It was logged as a bare special and only looked like one
  // because unnamed specials used to fall through to that art by accident.
  e('Osama', '2026-11', 'Gordon', 'special', false, { special: 'Star Performer' }),
  e('Osama', '2026-12', 'Donnarumma', 'inform', false),

  // ---- Saif ----
  e('Saif', '2026-09', 'Courtois', 'normal', false),
  e('Saif', '2026-09', 'Doue', 'normal', false),
  e('Saif', '2026-09', 'Stanway', 'normal', false),
  e('Saif', '2026-09', 'Russo', 'normal', false),
  e('Saif', '2026-10', 'Bruno Fernandes', 'normal', true),
  e('Saif', '2026-10', 'Vitinha', 'normal', true),
  e('Saif', '2026-10', 'Gabriel', 'normal', true),
  e('Saif', '2026-10', 'Yamal', 'normal', false),
  e('Saif', '2026-10', 'Kika', 'normal', false),
  e('Saif', '2026-10', 'Kerkez', 'inform', true),
  e('Saif', '2026-10', 'Saliba', 'normal', true),
  // The month was queried and confirmed as October. She only failed to score
  // there while October was being judged at the 250,000 hero bar; at the
  // 15,000 bar actually in force she clears it on the month average.
  e('Saif', '2026-10', 'Laudehr', 'hero', false),
  e('Saif', '2026-10', 'Rashford', 'normal', false),
  e('Saif', '2026-10', 'De Jong', 'normal', true),
  e('Saif', '2026-10', 'Khadija Shaw', 'normal', false),
  e('Saif', '2026-10', 'Cisse', 'special', false, { special: 'Star Performer' }),
  e('Saif', '2026-10', 'Dumornay', 'normal', true),
  e('Saif', '2026-10', 'Osimhen', 'inform', true),
  e('Saif', '2026-10', 'Osimhen', 'inform', false, { special: 'Red' }),
  e('Saif', '2026-11', 'Patri', 'normal', false),
  e('Saif', '2026-11', 'Haaland', 'normal', false),
  e('Saif', '2026-11', 'Dumornay', 'normal', true),
  e('Saif', '2026-11', 'Soule', 'special', false, { special: 'UEFA' }),
  e('Saif', '2026-11', 'Olise', 'normal', false),

  // ---- Mohammed ----
  e('Mohammed', '2026-09', 'Mbeumo', 'normal', false),
  e('Mohammed', '2026-09', 'Bonmati', 'normal', false),
  e('Mohammed', '2026-09', 'Schlotterbeck', 'normal', false),
  e('Mohammed', '2026-09', 'Saliba', 'normal', false),
  e('Mohammed', '2026-09', 'Gabriel', 'normal', false),
  e('Mohammed', '2026-09', 'Joao Neves', 'normal', false),
  e('Mohammed', '2026-10', 'Karchaoui', 'normal', false),
  e('Mohammed', '2026-10', 'Doku', 'normal', false),
  e('Mohammed', '2026-10', 'Maza', 'special', false, { special: 'Destined for Glory' }),
  e('Mohammed', '2026-10', 'Marmoush', 'inform', false),
  e('Mohammed', '2026-10', 'De Bruyne', 'inform', true),
  e('Mohammed', '2026-10', 'Marchisio', 'hero', false),
  e('Mohammed', '2026-10', 'Mariona', 'normal', true),
  e('Mohammed', '2026-10', 'Gilberto Silva', 'hero', false),
  e('Mohammed', '2026-10', 'Joan Garcia', 'normal', true),
  // CHECK: written "juan garcia" right after "Joan Garcia+". The only Juan
  // Garcias in FC 27 are a 71 and a 61, neither of which could have qualified,
  // so this is read as a second Joan Garcia.
  e('Mohammed', '2026-10', 'Joan Garcia', 'normal', false),
  e('Mohammed', '2026-10', 'Dumornay', 'normal', false),
  e('Mohammed', '2026-11', 'Hakimi', 'normal', false),
  e('Mohammed', '2026-11', 'Lammens', 'special', true, { special: 'UCL RTTK' }),
]

/** Plausible coin ranges per card type, used only for the stand-in prices. */
const RANGES: Record<BacklogEntry['type'], [number, number]> = {
  normal: [26_000, 160_000],
  special: [40_000, 420_000],
  inform: [28_000, 210_000],
  hero: [260_000, 720_000],
  icon: [420_000, 1_900_000],
}

/**
 * A stand-in price. Deterministic, so the table does not reshuffle on every
 * reload, and rounded to the nearest 1,000 so it never looks like a real
 * market figure. These are invented numbers — replace them.
 */
export function estimateValue(entry: BacklogEntry, index: number): number {
  const seed = `${entry.owner}|${entry.month}|${entry.name}|${entry.type}|${index}`
  let hash = 2166136261
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  const [low, high] = RANGES[entry.type]
  const fraction = ((hash >>> 0) % 10_000) / 10_000
  return Math.round((low + fraction * (high - low)) / 1_000) * 1_000
}
