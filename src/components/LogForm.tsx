import { useEffect, useState } from 'react'
import { CARD_TYPES, PACKS, PLAYERS } from '../config/challenge'
import { judge } from '../lib/scoring'
import type { Pull } from '../lib/types'

const today = () => new Date().toISOString().slice(0, 10)
const thisMonth = () => new Date().toISOString().slice(0, 7)

interface Draft {
  owner: string
  playerName: string
  cardType: string
  specialType: string
  value: string
  pack: string
  /** Null until one of the two ticks is chosen. */
  tradeable: boolean | null
  /** 'day' records an exact date; 'month' is for back-filling the old record. */
  precision: 'day' | 'month'
  day: string
  month: string
}

const blank = (owner: string): Draft => ({
  owner,
  playerName: '',
  cardType: CARD_TYPES[0].id,
  specialType: '',
  value: '',
  pack: PACKS[0].id,
  tradeable: null,
  precision: 'day',
  day: today(),
  month: thisMonth(),
})

const fromPull = (p: Pull): Draft => {
  const monthOnly = /^\d{4}-\d{2}$/.test(p.pulledAt)
  return {
    owner: p.owner,
    playerName: p.playerName,
    cardType: p.cardType,
    specialType: p.specialType ?? '',
    value: p.value === null ? '' : String(p.value),
    pack: p.pack,
    tradeable: p.tradeable,
    precision: monthOnly ? 'month' : 'day',
    day: monthOnly ? today() : p.pulledAt,
    month: monthOnly ? p.pulledAt : p.pulledAt.slice(0, 7),
  }
}

export function LogForm({
  me,
  editing,
  knownPlayers,
  onSubmit,
  onCancel,
}: {
  me: string
  editing: Pull | null
  knownPlayers: string[]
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

  const stamp = draft.precision === 'month' ? draft.month : draft.day
  const rawValue = draft.value.replace(/[,\s]/g, '')
  const value = rawValue === '' ? null : Number(rawValue)

  const valid =
    draft.playerName.trim().length > 0 &&
    draft.tradeable !== null &&
    (value === null || (Number.isFinite(value) && value > 0))

  const verdict = judge(draft.cardType, value, stamp)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!valid || busy) return
    setBusy(true)
    try {
      await onSubmit({
        owner: draft.owner,
        playerName: draft.playerName.trim(),
        cardType: draft.cardType,
        specialType:
          draft.cardType === 'special' && draft.specialType.trim()
            ? draft.specialType.trim()
            : undefined,
        value,
        estimated: false,
        pack: draft.pack,
        tradeable: draft.tradeable === true,
        pulledAt: stamp,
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

      {draft.cardType === 'special' && (
        <label className="field-group">
          <span>Which special</span>
          <input
            value={draft.specialType}
            onChange={(e) => set('specialType', e.target.value)}
            placeholder="Thunder, Red, UEFA…"
            autoComplete="off"
          />
        </label>
      )}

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

      <label className="field-group">
        <span>Market value</span>
        <input
          inputMode="numeric"
          value={draft.value}
          onChange={(e) => set('value', e.target.value)}
          placeholder="120000"
        />
      </label>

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
        <span>Pack</span>
        <select value={draft.pack} onChange={(e) => set('pack', e.target.value)}>
          {PACKS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>
      </label>

      <div className="field-group">
        <span>Copy</span>
        <div className="segmented">
          <button
            type="button"
            aria-pressed={draft.tradeable === true}
            onClick={() => set('tradeable', true)}
          >
            Tradeable
          </button>
          <button
            type="button"
            aria-pressed={draft.tradeable === false}
            onClick={() => set('tradeable', false)}
          >
            Untradeable
          </button>
        </div>
      </div>

      <button type="submit" className="btn btn-primary" disabled={!valid || busy}>
        {busy ? 'Saving' : editing ? 'Save changes' : 'Log the pull'}
      </button>
    </form>
  )
}
