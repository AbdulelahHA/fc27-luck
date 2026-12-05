import { useEffect, useMemo, useState } from 'react'
import { CHALLENGE_NAME, PLAYERS } from './config/challenge'
import { LogForm } from './components/LogForm'
import { PersonPulls } from './components/PersonPulls'
import { Ladder, Rulebook } from './components/Podium'
import { formatMonth, monthsOf, standings } from './lib/scoring'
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

  const scored = rows.some((r) => r.counted > 0)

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
    <>
      <header className="masthead">
        <h1>{CHALLENGE_NAME}</h1>
        <label className="whoami">
          <select
            value={me}
            onChange={(e) => setMe(e.target.value)}
            aria-label="Which player are you"
          >
            {PLAYERS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>
      </header>

      <div className="shell">
        {error && <p className="banner error">{error}</p>}

        {tab === 'table' && viewing === null && (
          <div className="view">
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
          </div>
        )}

        {tab === 'table' && viewing !== null && (
          <div className="view">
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
          </div>
        )}

        {tab === 'log' && (
          <div className="view">
            <div className="section-head">
              <h3>What counts now</h3>
            </div>
            <Rulebook />
            <div className="rule-gap" />
            <LogForm
              me={me}
              editing={editing}
              knownPlayers={knownPlayers}
              onSubmit={handleSubmit}
              onCancel={() => {
                setEditing(null)
                setTab('table')
              }}
            />
          </div>
        )}

      </div>

      <nav className="tabs">
        <div className="tabs-in">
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
        </div>
      </nav>
    </>
  )
}
