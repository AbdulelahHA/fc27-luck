import { useEffect, useMemo, useState } from 'react'
import { CHALLENGE_NAME, PLAYERS } from './config/challenge'
import { LogForm } from './components/LogForm'
import { PersonPulls } from './components/PersonPulls'
import { Ladder, Rulebook } from './components/Podium'
import { formatMonth, live, monthsOf, standings } from './lib/scoring'
import { importBacklog } from './lib/importBacklog'
import { openStore, stamp } from './lib/storage'
import type { Pull } from './lib/types'

type Tab = 'table' | 'log'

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
  const [viewing, setViewing] = useState<string | null>(null)
  const [editing, setEditing] = useState<Pull | null>(null)
  const [month, setMonth] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [importing, setImporting] = useState(false)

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

  // Moving between views should start at the top.
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [tab, viewing])

  const rows = useMemo(() => standings(pulls, PLAYERS, month), [pulls, month])
  const months = useMemo(() => monthsOf(pulls), [pulls])
  const awaiting = useMemo(() => live(pulls).filter((p) => p.value === null).length, [pulls])

  async function handleSubmit(draft: Omit<Pull, 'id' | 'deleted' | 'history'>) {
    setError(null)
    try {
      const pull: Pull = editing
        ? { ...editing, ...draft, history: [...editing.history, stamp(me, 'edited')] }
        : { ...draft, id: newId(), deleted: false, history: [stamp(me, 'created')] }

      await store.save(pull)
      await reload()
      setEditing(null)
      setTab('table')
      setViewing(pull.owner)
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

  const knownPlayers = useMemo(
    () => [...new Set(pulls.map((p) => p.playerName))].sort(),
    [pulls],
  )
  const knownPacks = useMemo(
    () => [...new Set(pulls.map((p) => p.packName).filter((n): n is string => !!n))].sort(),
    [pulls],
  )

  const scored = rows.some((r) => r.counted > 0)
  const estimates = useMemo(() => live(pulls).filter((p) => p.estimated).length, [pulls])

  async function handleImport() {
    setImporting(true)
    try {
      await importBacklog(store, me)
      await reload()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setImporting(false)
    }
  }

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

      {tab === 'table' && viewing === null && (
        <>
          {months.length > 0 && (
            <div className="months">
              <button className="chip" aria-pressed={month === null} onClick={() => setMonth(null)}>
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

          {scored ? (
            <Ladder rows={rows} me={me} onPick={setViewing} />
          ) : (
            <div className="empty">
              <strong>{months.length > 0 ? 'Nothing scored here yet' : 'Nothing logged yet'}</strong>
              {months.length > 0 ? (
                'No pull in this month has cleared its threshold.'
              ) : (
                <>
                  Log a pull, or bring in what is already written down.
                  <button
                    className="btn"
                    style={{ marginTop: '1rem' }}
                    onClick={handleImport}
                    disabled={importing}
                  >
                    {importing ? 'Importing' : 'Import the Discord record'}
                  </button>
                </>
              )}
            </div>
          )}

          <p className="footnote">
            Tap a name to see everything they packed.
            {awaiting > 0 && ` ${awaiting} still waiting on a price.`}
            {estimates > 0 && ` ${estimates} prices are stand-ins, not looked up.`}
          </p>
        </>
      )}

      {tab === 'table' && viewing !== null && (
        <PersonPulls
          owner={viewing}
          standing={rows.find((r) => r.owner === viewing)}
          pulls={pulls}
          onBack={() => setViewing(null)}
          onEdit={(pull) => {
            setEditing(pull)
            setTab('log')
          }}
          onDelete={handleDelete}
          onRestore={handleRestore}
        />
      )}

      {tab === 'log' && (
        <>
          <LogForm
            me={me}
            editing={editing}
            knownPlayers={knownPlayers}
            knownPacks={knownPacks}
            onSubmit={handleSubmit}
            onCancel={() => {
              setEditing(null)
              setTab('table')
            }}
          />
          <div className="section-head" style={{ marginTop: '2rem' }}>
            <h3>What counts now</h3>
          </div>
          <Rulebook />
        </>
      )}

      <nav className="tabs">
        <button
          className="tab"
          aria-current={tab === 'table'}
          onClick={() => {
            setViewing(null)
            setTab('table')
          }}
        >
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
      </nav>
    </div>
  )
}
