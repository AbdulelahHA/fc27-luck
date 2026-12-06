import { BACKLOG, estimateValue, type BacklogEntry } from '../config/backlog'
import { lookedUpPrice } from './realPrices'
import type { Pull } from './types'
import { stamp, type Store } from './storage'

/**
 * A backlog row's id comes from the entry itself, never from a random source.
 * The table is shared, so without this a second press of Import — by anyone,
 * on any device — would write ninety-six fresh rows and double the record.
 */
function backlogId(entry: BacklogEntry, index: number): string {
  const seed = [
    index,
    entry.owner,
    entry.name,
    entry.type,
    entry.special ?? '',
    entry.month,
    entry.tradeable,
  ].join('|')
  let a = 0x811c9dc5
  let b = 0x01000193
  let c = 0x9e3779b9
  let d = 0x85ebca6b
  for (let i = 0; i < seed.length; i++) {
    const ch = seed.charCodeAt(i)
    a = Math.imul(a ^ ch, 16777619)
    b = Math.imul(b ^ (ch + i), 2246822519)
    c = Math.imul(c ^ (ch * 3), 3266489917)
    d = Math.imul(d ^ (ch + a), 668265263)
  }
  const hex = (n: number) => (n >>> 0).toString(16).padStart(8, '0')
  const h = hex(a) + hex(b) + hex(c) + hex(d)
  // Shaped as a UUID so Postgres accepts it; the digits are the hash.
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-5${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`
}

/**
 * Turns the transcribed Discord record into pulls. An entry whose price has
 * been looked up carries that figure; the rest keep a stand-in flagged as an
 * estimate, so the two are never confused.
 */
export function backlogToPulls(by: string): Pull[] {
  return BACKLOG.map((entry, index) => {
    const looked = lookedUpPrice(entry)
    return {
      id: backlogId(entry, index),
      owner: entry.owner,
      playerName: entry.name,
      cardType: entry.type,
      specialType: entry.special,
      value: looked ? looked.value : estimateValue(entry, index),
      estimated: looked === null,
      pack: entry.pack ?? 'normal',
      tradeable: entry.tradeable,
      pulledAt: entry.month,
      deleted: false,
      history: [
        stamp(
          by,
          'created',
          looked
            ? `imported, price from ${looked.source}`
            : 'imported from the Discord record',
        ),
      ],
    }
  })
}

/**
 * Writes only the entries the table does not already hold, and reports how
 * many that was. Anything someone has since edited or removed is left alone:
 * an import must never undo a decision the group made.
 */
export async function importBacklog(store: Store, by: string): Promise<number> {
  const already = new Set((await store.list()).map((p) => p.id))
  const missing = backlogToPulls(by).filter((p) => !already.has(p.id))
  for (const pull of missing) await store.save(pull)
  return missing.length
}
