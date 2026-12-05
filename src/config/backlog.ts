/**
 * The record so far, transcribed from the Discord thread.
 *
 * TWO THINGS HERE ARE GUESSES and want checking:
 *  - Spellings were read off a screenshot. Some were already shorthand.
 *  - Card types are inferred from the brackets and from who the player is.
 *    A card with no bracket in the record is 'normal'.
 *
 * Prices are not here at all. They are generated as stand-ins by
 * `estimateValue` below and flagged as estimates everywhere they appear, so
 * real FUTBIN figures can replace them without hunting.
 */

export interface BacklogEntry {
  owner: string
  /** YYYY-MM. The record is kept by month, not by day. */
  month: string
  name: string
  type: 'normal' | 'special' | 'inform' | 'hero' | 'icon'
  /** The trailing "+" in the record. */
  tradeable: boolean
  quantity?: number
  pack?: string
  note?: string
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
  e('Abdulelah', '2026-09', 'Chawinga', 'normal', false),
  e('Abdulelah', '2026-09', 'Bruno', 'normal', false),
  e('Abdulelah', '2026-09', 'Rodrygo', 'normal', false),
  e('Abdulelah', '2026-09', 'Chawinga', 'normal', false, { note: 'Listed twice in the record' }),
  e('Abdulelah', '2026-10', 'Eric Garcia', 'normal', false),
  e('Abdulelah', '2026-10', 'Lamine Yamal', 'normal', true),
  e('Abdulelah', '2026-10', 'Doue', 'normal', false),
  e('Abdulelah', '2026-10', 'Joan Garcia', 'normal', false, { quantity: 2 }),
  e('Abdulelah', '2026-10', 'Odegaard', 'inform', false),
  e('Abdulelah', '2026-10', 'Park Ji Sung', 'icon', false, { quantity: 2, pack: 'SBC pack' }),
  e('Abdulelah', '2026-10', 'Bonmati', 'normal', true),
  e('Abdulelah', '2026-10', 'Ramires', 'hero', false, { note: 'Gallery level 10' }),
  e('Abdulelah', '2026-10', 'Bellingham', 'special', false, { note: 'Red' }),
  e('Abdulelah', '2026-10', 'Kvara', 'normal', false),
  e('Abdulelah', '2026-11', 'Le Tissier', 'inform', false),
  e('Abdulelah', '2026-11', 'Elena Julve', 'special', false, { note: 'Thunder' }),
  e('Abdulelah', '2026-11', 'Zaire Emery', 'special', false, { note: 'Thunder' }),
  e('Abdulelah', '2026-12', 'Valencia', 'hero', false, { note: 'Hall of Fut' }),

  // ---- Osama ----
  e('Osama', '2026-09', 'Kvara', 'normal', false),
  e('Osama', '2026-09', 'Hincapie', 'normal', false),
  e('Osama', '2026-09', 'Mariona', 'normal', false, { quantity: 2 }),
  e('Osama', '2026-09', 'Saliba', 'normal', true),
  e('Osama', '2026-09', 'Chawinga', 'normal', true),
  e('Osama', '2026-09', 'Messi', 'normal', false),
  e('Osama', '2026-09', 'Rodri', 'normal', false, { quantity: 2 }),
  e('Osama', '2026-09', 'Donnarumma', 'normal', false),
  e('Osama', '2026-09', 'Schlotterbeck', 'normal', false),
  e('Osama', '2026-10', 'Khadija', 'normal', false),
  e('Osama', '2026-10', 'Gyokeres', 'normal', true),
  e('Osama', '2026-10', 'James', 'normal', false),
  e('Osama', '2026-10', 'Kika', 'normal', true),
  e('Osama', '2026-10', 'Joao Neves', 'normal', false),
  e('Osama', '2026-10', 'Diomande', 'normal', true),
  e('Osama', '2026-10', 'Gosens', 'normal', true),
  e('Osama', '2026-10', 'De Jong', 'normal', true),
  e('Osama', '2026-10', 'Stanway', 'normal', true, { quantity: 2 }),
  e('Osama', '2026-10', 'Buhl', 'special', false, { note: 'Red' }),
  e('Osama', '2026-11', 'Hakimi', 'normal', true, { quantity: 2 }),
  e('Osama', '2026-11', 'Lammens', 'normal', false),
  e('Osama', '2026-11', 'Gordon', 'special', false),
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
  e('Saif', '2026-10', 'Laudehr', 'normal', false),
  e('Saif', '2026-10', 'Rashford', 'normal', false),
  e('Saif', '2026-10', 'De Jong', 'normal', true),
  e('Saif', '2026-10', 'Shaw', 'normal', false),
  e('Saif', '2026-10', 'Cisse', 'normal', false),
  e('Saif', '2026-10', 'Dumornay', 'normal', true),
  e('Saif', '2026-10', 'Osimhen', 'inform', true),
  e('Saif', '2026-10', 'Osimhen', 'special', false, { note: 'Red' }),
  e('Saif', '2026-11', 'Patri', 'normal', false),
  e('Saif', '2026-11', 'Haaland', 'normal', false),
  e('Saif', '2026-11', 'Dumornay', 'normal', true),
  e('Saif', '2026-11', 'Soule', 'special', false, { note: 'UEFA' }),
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
  e('Mohammed', '2026-10', 'Maza', 'normal', false),
  e('Mohammed', '2026-10', 'Marmoush', 'inform', false),
  e('Mohammed', '2026-10', 'De Bruyne', 'inform', true),
  e('Mohammed', '2026-10', 'Marchisio', 'hero', false),
  e('Mohammed', '2026-10', 'Mariona', 'normal', true),
  e('Mohammed', '2026-10', 'Gilberto Silva', 'hero', false),
  e('Mohammed', '2026-10', 'Joan Garcia', 'normal', true),
  e('Mohammed', '2026-10', 'Juan Garcia', 'normal', false),
  e('Mohammed', '2026-10', 'Dumornay', 'normal', false),
  e('Mohammed', '2026-11', 'Hakimi', 'normal', false),
  e('Mohammed', '2026-11', 'Lammens', 'normal', true),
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
export function estimateValue(entry: BacklogEntry): number {
  const seed = `${entry.owner}|${entry.month}|${entry.name}|${entry.type}`
  let hash = 2166136261
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  const [low, high] = RANGES[entry.type]
  const fraction = ((hash >>> 0) % 10_000) / 10_000
  return Math.round((low + fraction * (high - low)) / 1_000) * 1_000
}
