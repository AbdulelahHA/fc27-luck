import { BACKLOG, estimateValue } from '../config/backlog'
import type { Pull } from './types'
import { stamp, type Store } from './storage'

const newId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`

/**
 * Turns the transcribed Discord record into pulls, giving each one a stand-in
 * price flagged as an estimate.
 */
export function backlogToPulls(by: string): Pull[] {
  return BACKLOG.map((entry, index) => ({
    id: newId(),
    owner: entry.owner,
    playerName: entry.name,
    cardType: entry.type,
    specialType: entry.special,
    value: estimateValue(entry, index),
    estimated: true,
    pack: entry.pack ?? 'normal',
    tradeable: entry.tradeable,
    pulledAt: entry.month,
    deleted: false,
    history: [stamp(by, 'created', 'imported from the Discord record')],
  }))
}

export async function importBacklog(store: Store, by: string): Promise<number> {
  const pulls = backlogToPulls(by)
  for (const pull of pulls) await store.save(pull)
  return pulls.length
}
