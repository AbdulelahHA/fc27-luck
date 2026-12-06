import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Pull, PullAction } from './types'

/**
 * The one place pulls live: a Supabase table everyone reads and writes.
 *
 * There is deliberately no local fallback. A browser-local copy would let the
 * app look like it worked while four people each kept their own private
 * table, and nothing on screen would say so. Without
 * VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY the app reports that it is
 * unconfigured instead of quietly storing anything in the browser.
 */
export interface Store {
  list(): Promise<Pull[]>
  save(pull: Pull): Promise<void>
  remove(id: string, by: string): Promise<void>
  restore(id: string, by: string): Promise<void>
}

export function stamp(by: string, action: PullAction, detail?: string) {
  return { at: new Date().toISOString(), by, action, detail }
}

interface Row {
  id: string
  owner: string
  player_name: string
  card_type: string
  special_type: string | null
  value: number | null
  estimated: boolean
  pack: string
  tradeable: boolean
  pulled_at: string
  deleted: boolean
  history: Pull['history']
}

const toPull = (r: Row): Pull => ({
  id: r.id,
  owner: r.owner,
  playerName: r.player_name,
  cardType: r.card_type,
  specialType: r.special_type ?? undefined,
  value: r.value,
  estimated: r.estimated ?? false,
  pack: r.pack ?? 'normal',
  tradeable: r.tradeable,
  pulledAt: r.pulled_at,
  deleted: r.deleted,
  history: r.history ?? [],
})

const toRow = (p: Pull): Row => ({
  id: p.id,
  owner: p.owner,
  player_name: p.playerName,
  card_type: p.cardType,
  special_type: p.specialType ?? null,
  value: p.value,
  estimated: p.estimated,
  pack: p.pack,
  tradeable: p.tradeable,
  pulled_at: p.pulledAt,
  deleted: p.deleted,
  history: p.history,
})

class SupabaseStore implements Store {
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

/** Null when the database is not configured; the app says so rather than guessing. */
export function openStore(): Store | null {
  const url = import.meta.env.VITE_SUPABASE_URL
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY
  if (!url || !key) return null
  return new SupabaseStore(createClient(url, key))
}
