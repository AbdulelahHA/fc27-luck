import { BACKLOG, estimateValue } from '../config/backlog'
import { lookedUpPrice } from './realPrices'
import type { Pull } from './types'
import { stamp, type Store } from './storage'

const newId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`

/**
 * Turns the transcribed Discord record into pulls. An entry whose price has
 * been looked up carries that figure; the rest keep a stand-in flagged as an
 * estimate, so the two are never confused.
 */
export function backlogToPulls(by: string): Pull[] {
  return BACKLOG.map((entry, index) => {
    const looked = lookedUpPrice(entry)
    return {
    id: newId(),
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

export async function importBacklog(store: Store, by: string): Promise<number> {
  const pulls = backlogToPulls(by)
  for (const pull of pulls) await store.save(pull)
  return pulls.length
}
