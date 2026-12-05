import { useEffect, useMemo, useState } from 'react'
import { CHALLENGE_NAME, PLAYERS } from './config/challenge'
import { LogForm } from './components/LogForm'
import { PullList } from './components/PullList'
import { Field, Podium, Rulebook } from './components/Podium'
import { formatMonth, live, monthsOf, standings } from './lib/scoring'
import { openStore, stamp } from './lib/storage'
import type { Pull } from './lib/types'

type Tab = 'table' | 'log' | 'pulls'

const ME_KEY = 'pack-luck.me'
const store = openStore()

const newId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`

export default function App() {
  const [pulls, setPulls] = useState<Pull[]>([])
  const [me, setMe] = useState(() => localStorage.getItem(ME_KEY) ?? PLAYERS[0])
  const [tab, setTab] = useState<Tab>('table')
  const [editing, setEditing] = useState<Pull | null>(null)
  const [highlight, setHighlight] = useState<string | null>(null)
  const [month, setMonth] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    localStorage.setItem(ME_KEY, me)
  }, [me])

  const reload = () =>
    store
      .list()
      .then(setPulls)
      .catch((e: Error) => setError(e.message))

  useEffect(() => {
    void reload()
  }, [])

  // Switching view should start at the top, not wherever the last view was scrolled to.
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [tab])

  useEffect(() => {
    if (!highlight) return
    const t = setTimeout(() => setHighlight(null), 1400)
    return () => clearTimeout(t)
  }, [highlight])

  const rows = useMemo(() => standings(pulls, PLAYERS, month), [pulls, month])
  const months = useMemo(() => monthsOf(pulls), [pulls])
  const awaiting = useMemo(
    () => live(pulls).filter((p) => p.value === null).length,
    [pulls],
  )

  const knownPlayers = useMemo(
    () => [...new Set(pulls.map((p) => p.playerName))].sort(),
    [pulls],
  )
  const knownPacks = useMemo(
    () => [...new Set(pulls.map((p) => p.packName).filter((n): n is string => !!n))].sort(),
    [pulls],
  )

  async function handleSubmit(draft: Omit<Pull, 'id' | 'deleted' | 'history'>) {
    setError(null)
    try {
      const pull: Pull = editing
        ? {
            ...editing,
            ...draft,
            history: [...editing.history, stamp(me, 'edited')],
          }
        : { ...draft, id: newId(), deleted: false, history: [stamp(me, 'created')] }

      await store.save(pull)
      await reload()
      setEditing(null)
      setHighlight(pull.owner)
      setTab('table')
    } catch (e) {
      setError((e as Error).message)
    }
  }

  async function handleDelete(pull: Pull) {
    const ok = window.confirm(
      `Remove ${pull.playerName} from ${pull.owner}'s record? It stays visible as removed, so you can put it back.`,
    )
    if (!ok) return
    try {
      await store.remove(pull.id, me)
      await reload()
    } catch (e) {
      setError((e as Error).message)
    }
  }

  async function handleRestore(pull: Pull) {
    try {
      await store.restore(pull.id, me)
      await reload()
    } catch (e) {
      setError((e as Error).message)
    }
  }

  const liveCount = live(pulls).length

  return (
    <div className="shell">
      <header className="masthead">
        <h1>{CHALLENGE_NAME}</h1>
        <label className="whoami">
          <select
            value={me}
            onChange={(e) => setMe(e.target.value)}
            aria-label="Which player are you"
            style={{ border: 'none', background: 'none', padding: 0, width: 'auto' }}
          >
            {PLAYERS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>
      </header>

      {error && <p className="banner error">{error}</p>}

      {tab === 'table' && (
        <>
          {months.length > 0 && (
            <div className="months">
              <button
                className="chip"
                aria-pressed={month === null}
                onClick={() => setMonth(null)}
              >
                All time
              </button>
              {months.map((m) => (
                <button
                  key={m}
                  className="chip"
                  aria-pressed={month === m}
                  onClick={() => setMonth(m)}
                >
                  {formatMonth(m)}
                </button>
              ))}
            </div>
          )}

          {rows.some((r) => r.counted > 0) ? (
            <>
              <Podium rows={rows} />
              <Field rows={rows} me={me} />
            </>
          ) : (
            <div className="empty">
              <strong>{months.length > 0 ? 'Nothing scored here yet' : 'Nothing logged yet'}</strong>
              {months.length > 0
                ? 'No pull in this month has cleared its threshold.'
                : 'Log the first pull and this becomes a leaderboard.'}
            </div>
          )}

          {awaiting > 0 && (
            <p className="footnote">
              {awaiting} {awaiting === 1 ? 'pull is' : 'pulls are'} waiting on a price and
              score nothing yet.
            </p>
          )}
          {!store.shared && (
            <p className="footnote">Saved on this device only. See the readme to share one table.</p>
          )}
        </>
      )}

      {tab === 'log' && (
        <LogForm
          me={me}
          editing={editing}
          knownPlayers={knownPlayers}
          knownPacks={knownPacks}
          onSubmit={handleSubmit}
          onCancel={() => {
            setEditing(null)
            setTab('pulls')
          }}
        />
      )}

      {tab === 'log' && (
        <>
          <div className="section-head">
            <h3>What counts</h3>
            <span className="count">{liveCount} pulls on record</span>
          </div>
          <Rulebook />
        </>
      )}

      {tab === 'pulls' && (
        <PullList
          pulls={pulls}
          onEdit={(pull) => {
            setEditing(pull)
            setTab('log')
          }}
          onDelete={handleDelete}
          onRestore={handleRestore}
        />
      )}

      <nav className="tabs">
        <button className="tab" aria-current={tab === 'table'} onClick={() => setTab('table')}>
          Table
        </button>
        <button
          className="tab"
          aria-current={tab === 'log'}
          onClick={() => {
            setEditing(null)
            setTab('log')
          }}
        >
          Log a pull
        </button>
        <button className="tab" aria-current={tab === 'pulls'} onClick={() => setTab('pulls')}>
          Every pull
        </button>
      </nav>
    </div>
  )
}
