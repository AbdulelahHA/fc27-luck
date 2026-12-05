import { useEffect, useMemo, useState } from 'react'
import { CARD_TYPES, PLAYERS, UNTRADEABLE_RULE } from '../config/challenge'
import { judge } from '../lib/scoring'
import type { Pull } from '../lib/types'

const today = () => new Date().toISOString().slice(0, 10)

interface Draft {
  owner: string
  playerName: string
  rating: string
  cardType: string
  value: string
  packName: string
  tradeable: boolean
  pulledAt: string
  note: string
}

const blank = (owner: string): Draft => ({
  owner,
  playerName: '',
  rating: '',
  cardType: CARD_TYPES[0].id,
  value: '',
  packName: '',
  tradeable: true,
  pulledAt: today(),
  note: '',
})

const fromPull = (p: Pull): Draft => ({
  owner: p.owner,
  playerName: p.playerName,
  rating: String(p.rating),
  cardType: p.cardType,
  value: String(p.value),
  packName: p.packName ?? '',
  tradeable: p.tradeable,
  pulledAt: p.pulledAt,
  note: p.note ?? '',
})

export function LogForm({
  me,
  editing,
  knownPlayers,
  knownPacks,
  onSubmit,
  onCancel,
}: {
  me: string
  editing: Pull | null
  knownPlayers: string[]
  knownPacks: string[]
  onSubmit: (draft: Omit<Pull, 'id' | 'deleted' | 'history'>) => Promise<void>
  onCancel: () => void
}) {
  const [draft, setDraft] = useState<Draft>(() => (editing ? fromPull(editing) : blank(me)))
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    setDraft(editing ? fromPull(editing) : blank(me))
  }, [editing, me])

  const set = <K extends keyof Draft>(key: K, v: Draft[K]) =>
    setDraft((d) => ({ ...d, [key]: v }))

  const value = Number(draft.value.replace(/[,\s]/g, ''))
  const rating = Number(draft.rating)
  const valid =
    draft.playerName.trim().length > 0 &&
    Number.isFinite(value) &&
    value > 0 &&
    Number.isFinite(rating) &&
    rating >= 1 &&
    rating <= 99

  const verdict = useMemo(
    () => (Number.isFinite(value) && value > 0 ? judge(draft.cardType, value) : null),
    [draft.cardType, value],
  )

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!valid || busy) return
    setBusy(true)
    try {
      await onSubmit({
        owner: draft.owner,
        playerName: draft.playerName.trim(),
        rating,
        cardType: draft.cardType,
        value,
        packName: draft.packName.trim() || undefined,
        tradeable: draft.tradeable,
        pulledAt: draft.pulledAt,
        note: draft.note.trim() || undefined,
      })
      setDraft(blank(draft.owner))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit}>
      <div className="section-head">
        <h3>{editing ? 'Edit this pull' : 'Log a pull'}</h3>
        {editing && (
          <button type="button" className="btn-quiet" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>

      <p className="banner">{UNTRADEABLE_RULE}</p>

      <label className="field-group">
        <span>Who pulled it</span>
        <select value={draft.owner} onChange={(e) => set('owner', e.target.value)}>
          {PLAYERS.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </label>

      <label className="field-group">
        <span>Player</span>
        <input
          list="known-players"
          value={draft.playerName}
          onChange={(e) => set('playerName', e.target.value)}
          placeholder="Mbappé"
          autoComplete="off"
        />
        <datalist id="known-players">
          {knownPlayers.map((n) => (
            <option key={n} value={n} />
          ))}
        </datalist>
      </label>

      <div className="pair">
        <label className="field-group">
          <span>Rating</span>
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={99}
            value={draft.rating}
            onChange={(e) => set('rating', e.target.value)}
            placeholder="91"
          />
        </label>
        <label className="field-group">
          <span>Date</span>
          <input
            type="date"
            value={draft.pulledAt}
            max={today()}
            onChange={(e) => set('pulledAt', e.target.value)}
          />
        </label>
      </div>

      <label className="field-group">
        <span>Card type</span>
        <select value={draft.cardType} onChange={(e) => set('cardType', e.target.value)}>
          {CARD_TYPES.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </select>
      </label>

      <label className="field-group">
        <span>
          Market value <span className="hint">in coins, as it was on the day</span>
        </span>
        <input
          inputMode="numeric"
          value={draft.value}
          onChange={(e) => set('value', e.target.value)}
          placeholder="120000"
        />
      </label>

      {verdict && (
        <p className={`verdict ${verdict.counts ? 'counts' : 'rejected'}`}>
          {verdict.counts ? `This counts. ${verdict.reason}.` : `${verdict.reason}. Logged, but not scored.`}
        </p>
      )}

      <label className="field-group">
        <span>
          Pack <span className="hint">optional</span>
        </span>
        <input
          list="known-packs"
          value={draft.packName}
          onChange={(e) => set('packName', e.target.value)}
          placeholder="Rare Players Pack"
          autoComplete="off"
        />
        <datalist id="known-packs">
          {knownPacks.map((n) => (
            <option key={n} value={n} />
          ))}
        </datalist>
      </label>

      <label className="check">
        <input
          type="checkbox"
          checked={draft.tradeable}
          onChange={(e) => set('tradeable', e.target.checked)}
        />
        My copy is tradeable
      </label>

      <label className="field-group">
        <span>
          Note <span className="hint">optional</span>
        </span>
        <textarea
          rows={2}
          value={draft.note}
          onChange={(e) => set('note', e.target.value)}
          placeholder="Walkout from a free pack"
        />
      </label>

      <button type="submit" className="btn btn-primary" disabled={!valid || busy}>
        {busy ? 'Saving' : editing ? 'Save changes' : 'Log the pull'}
      </button>
    </form>
  )
}
