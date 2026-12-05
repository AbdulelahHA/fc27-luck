import { useEffect, useMemo, useState } from 'react'
import { CARD_TYPES, PLAYERS, UNTRADEABLE_RULE } from '../config/challenge'
import { judge } from '../lib/scoring'
import type { Pull } from '../lib/types'

const today = () => new Date().toISOString().slice(0, 10)
const thisMonth = () => new Date().toISOString().slice(0, 7)

interface Draft {
  owner: string
  playerName: string
  rating: string
  cardType: string
  value: string
  quantity: string
  packName: string
  tradeable: boolean
  /** 'day' records an exact date; 'month' is for back-filling the old record. */
  precision: 'day' | 'month'
  day: string
  month: string
  note: string
}

const blank = (owner: string): Draft => ({
  owner,
  playerName: '',
  rating: '',
  cardType: CARD_TYPES[0].id,
  value: '',
  quantity: '1',
  packName: '',
  tradeable: true,
  precision: 'day',
  day: today(),
  month: thisMonth(),
  note: '',
})

const fromPull = (p: Pull): Draft => {
  const monthOnly = /^\d{4}-\d{2}$/.test(p.pulledAt)
  return {
    owner: p.owner,
    playerName: p.playerName,
    rating: p.rating === null ? '' : String(p.rating),
    cardType: p.cardType,
    value: p.value === null ? '' : String(p.value),
    quantity: String(p.quantity),
    packName: p.packName ?? '',
    tradeable: p.tradeable,
    precision: monthOnly ? 'month' : 'day',
    day: monthOnly ? today() : p.pulledAt,
    month: monthOnly ? p.pulledAt : p.pulledAt.slice(0, 7),
    note: p.note ?? '',
  }
}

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

  // The date decides which threshold applies, so resolve it before judging.
  const stamp = draft.precision === 'month' ? draft.month : draft.day
  const rawValue = draft.value.replace(/[,\s]/g, '')
  const value = rawValue === '' ? null : Number(rawValue)
  const rating = draft.rating === '' ? null : Number(draft.rating)
  const quantity = Number(draft.quantity)

  const valid =
    draft.playerName.trim().length > 0 &&
    (value === null || (Number.isFinite(value) && value > 0)) &&
    (rating === null || (Number.isFinite(rating) && rating >= 1 && rating <= 99)) &&
    Number.isFinite(quantity) &&
    quantity >= 1

  const verdict = useMemo(
    () => judge(draft.cardType, value, stamp),
    [draft.cardType, value, stamp],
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
        estimated: false,
        quantity,
        packName: draft.packName.trim() || undefined,
        tradeable: draft.tradeable,
        pulledAt: stamp,
        note: draft.note.trim() || undefined,
      })
      setDraft({ ...blank(draft.owner), precision: draft.precision, month: draft.month })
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
          placeholder="Lamine Yamal"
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
          <span>
            Rating <span className="hint">optional</span>
          </span>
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
          <span>Card type</span>
          <select value={draft.cardType} onChange={(e) => set('cardType', e.target.value)}>
            {CARD_TYPES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="field-group">
        <span>When</span>
        <div className="segmented">
          <button
            type="button"
            aria-pressed={draft.precision === 'day'}
            onClick={() => set('precision', 'day')}
          >
            A date
          </button>
          <button
            type="button"
            aria-pressed={draft.precision === 'month'}
            onClick={() => set('precision', 'month')}
          >
            A month
          </button>
        </div>
        {draft.precision === 'day' ? (
          <input
            type="date"
            value={draft.day}
            max={today()}
            onChange={(e) => set('day', e.target.value)}
          />
        ) : (
          <input
            type="month"
            value={draft.month}
            max={thisMonth()}
            onChange={(e) => set('month', e.target.value)}
          />
        )}
      </div>

      <div className="pair">
        <label className="field-group">
          <span>
            Market value <span className="hint">blank to look up later</span>
          </span>
          <input
            inputMode="numeric"
            value={draft.value}
            onChange={(e) => set('value', e.target.value)}
            placeholder="120000"
          />
        </label>
        <label className="field-group">
          <span>
            Copies <span className="hint">each scores in full</span>
          </span>
          <input
            type="number"
            inputMode="numeric"
            min={1}
            value={draft.quantity}
            onChange={(e) => set('quantity', e.target.value)}
          />
        </label>
      </div>

      <p
        className={`verdict ${verdict.pending ? 'pending' : verdict.counts ? 'counts' : 'rejected'}`}
      >
        {verdict.pending
          ? 'On record, scoring nothing until a price is filled in.'
          : verdict.counts
            ? `This counts. ${verdict.reason}.`
            : `${verdict.reason}. Logged, but not scored.`}
      </p>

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
        Tradeable copy <span className="hint">the “+” in the record</span>
      </label>

      <label className="field-group">
        <span>
          Note <span className="hint">optional</span>
        </span>
        <textarea
          rows={2}
          value={draft.note}
          onChange={(e) => set('note', e.target.value)}
          placeholder="Red pick, Thunder, SBC…"
        />
      </label>

      <button type="submit" className="btn btn-primary" disabled={!valid || busy}>
        {busy ? 'Saving' : editing ? 'Save changes' : 'Log the pull'}
      </button>
    </form>
  )
}
