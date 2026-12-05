import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Pull, PullAction } from './types'

/**
 * One interface, two backends. The app only ever talks to this.
 *
 * Without Supabase credentials the app runs entirely in the browser's local
 * storage, which is perfect for trying it out but private to one device.
 * Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY and the same app shares a
 * table across everyone, with no other code change.
 */
export interface Store {
  readonly shared: boolean
  list(): Promise<Pull[]>
  save(pull: Pull): Promise<void>
  remove(id: string, by: string): Promise<void>
  restore(id: string, by: string): Promise<void>
}

export function stamp(by: string, action: PullAction, detail?: string) {
  return { at: new Date().toISOString(), by, action, detail }
}

const KEY = 'pack-luck.pulls.v1'

class LocalStore implements Store {
  readonly shared = false

  async list(): Promise<Pull[]> {
    try {
      const raw = localStorage.getItem(KEY)
      return raw ? (JSON.parse(raw) as Pull[]) : []
    } catch {
      return []
    }
  }

  private async write(pulls: Pull[]) {
    localStorage.setItem(KEY, JSON.stringify(pulls))
  }

  async save(pull: Pull) {
    const pulls = await this.list()
    const i = pulls.findIndex((p) => p.id === pull.id)
    if (i === -1) pulls.push(pull)
    else pulls[i] = pull
    await this.write(pulls)
  }

  async remove(id: string, by: string) {
    const pulls = await this.list()
    const target = pulls.find((p) => p.id === id)
    if (!target) return
    target.deleted = true
    target.history = [...target.history, stamp(by, 'deleted')]
    await this.write(pulls)
  }

  async restore(id: string, by: string) {
    const pulls = await this.list()
    const target = pulls.find((p) => p.id === id)
    if (!target) return
    target.deleted = false
    target.history = [...target.history, stamp(by, 'restored')]
    await this.write(pulls)
  }
}

interface Row {
  id: string
  owner: string
  player_name: string
  rating: number | null
  card_type: string
  value: number | null
  quantity: number
  estimated: boolean
  pack_name: string | null
  tradeable: boolean
  pulled_at: string
  note: string | null
  deleted: boolean
  history: Pull['history']
}

const toPull = (r: Row): Pull => ({
  id: r.id,
  owner: r.owner,
  playerName: r.player_name,
  rating: r.rating,
  cardType: r.card_type,
  value: r.value,
  quantity: r.quantity ?? 1,
  estimated: r.estimated ?? false,
  packName: r.pack_name ?? undefined,
  tradeable: r.tradeable,
  pulledAt: r.pulled_at,
  note: r.note ?? undefined,
  deleted: r.deleted,
  history: r.history ?? [],
})

const toRow = (p: Pull): Row => ({
  id: p.id,
  owner: p.owner,
  player_name: p.playerName,
  rating: p.rating,
  card_type: p.cardType,
  value: p.value,
  quantity: p.quantity,
  estimated: p.estimated,
  pack_name: p.packName ?? null,
  tradeable: p.tradeable,
  pulled_at: p.pulledAt,
  note: p.note ?? null,
  deleted: p.deleted,
  history: p.history,
})

class SupabaseStore implements Store {
  readonly shared = true
  constructor(private db: SupabaseClient) {}

  async list(): Promise<Pull[]> {
    const { data, error } = await this.db.from('pulls').select('*')
    if (error) throw new Error(error.message)
    return (data as Row[]).map(toPull)
  }

  async save(pull: Pull) {
    const { error } = await this.db.from('pulls').upsert(toRow(pull))
    if (error) throw new Error(error.message)
  }

  private async flag(id: string, deleted: boolean, by: string, action: PullAction) {
    const { data, error } = await this.db.from('pulls').select('history').eq('id', id).single()
    if (error) throw new Error(error.message)
    const history = [...((data?.history as Pull['history']) ?? []), stamp(by, action)]
    const { error: writeError } = await this.db
      .from('pulls')
      .update({ deleted, history })
      .eq('id', id)
    if (writeError) throw new Error(writeError.message)
  }

  async remove(id: string, by: string) {
    await this.flag(id, true, by, 'deleted')
  }

  async restore(id: string, by: string) {
    await this.flag(id, false, by, 'restored')
  }
}

export function openStore(): Store {
  const url = import.meta.env.VITE_SUPABASE_URL
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY
  if (url && key) return new SupabaseStore(createClient(url, key))
  return new LocalStore()
}
