import { useEffect, useMemo, useState } from 'react'
import { CHALLENGE_NAME, PLAYERS } from './config/challenge'
import { LogForm } from './components/LogForm'
import { PersonPulls } from './components/PersonPulls'
import { MonthLeaders } from './components/MonthLeaders'
import { Tiers } from './components/Tiers'
import { Ladder } from './components/Podium'
import { monthSplits, standings } from './lib/scoring'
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
  // Who is making a change, for the audit trail. The form asks who pulled a card.
  const [me] = useState(() => localStorage.getItem(ME_KEY) ?? PLAYERS[0])
  const [tab, setTab] = useState<Tab>('table')
  const [viewing, setViewing] = useState<string | null>(null)
  const [editing, setEditing] = useState<Pull | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [importing, setImporting] = useState(false)
  /*
   * Whether the table has answered yet. Without this the first render — with
   * no pulls in hand — is indistinguishable from an empty table, so the page
   * announced "Nothing logged yet" and offered to re-import the record every
   * single time anyone opened it. Telling someone their record is gone, and
   * handing them an Import button, is the worst possible thing to say while
   * you are still asking.
   */
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    localStorage.setItem(ME_KEY, me)
  }, [me])

  const reload = () =>
    store
      ?.list()
      .then(setPulls)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoaded(true))

  useEffect(() => {
    void reload()
  }, [])

  // Moving between views should start at the top.
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [tab, viewing])

  const rows = useMemo(() => standings(pulls, PLAYERS, null), [pulls])
  const months = useMemo(() => monthSplits(pulls, PLAYERS), [pulls])

  async function handleSubmit(draft: Omit<Pull, 'id' | 'deleted' | 'history'>) {
    setError(null)
    try {
      const pull: Pull = editing
        ? { ...editing, ...draft, history: [...editing.history, stamp(me, 'edited')] }
        : { ...draft, id: newId(), deleted: false, history: [stamp(me, 'created')] }

      if (!store) return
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
      if (!store) return
      await store.remove(pull.id, me)
      await reload()
    } catch (e) {
      setError((e as Error).message)
    }
  }

  async function handleRestore(pull: Pull) {
    try {
      if (!store) return
      await store.restore(pull.id, me)
      await reload()
    } catch (e) {
      setError((e as Error).message)
    }
  }


  const scored = rows.some((r) => r.counted > 0)

  async function handleImport() {
    setImporting(true)
    try {
      if (!store) return
      await importBacklog(store, me)
      await reload()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setImporting(false)
    }
  }

  if (!store) {
    return (
      <>
        <header className="masthead">
          <h1>{CHALLENGE_NAME}</h1>
        </header>
        <div className="shell">
          <div className="empty">
            <strong>No database connected</strong>
            Pulls are never kept in this browser, so there is nothing to show
            until the shared table is set up. The readme has the four steps.
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <header className="masthead">
        <h1>{CHALLENGE_NAME}</h1>
      </header>

      <div className="shell">
        {error && <p className="banner error">{error}</p>}

        {tab === 'table' && viewing === null && (
          <div className="view">
            {!loaded ? (
              <section className="panel waiting" aria-busy="true">
                <p className="waiting-word" dir="rtl" lang="ar">
                  ول يا حظك
                </p>
                {/* Said aloud for anyone who cannot see the animation. */}
                <p className="vh">Loading the record</p>
              </section>
            ) : scored ? (
              <>
                <section className="panel">
                  <Ladder rows={rows} onPick={setViewing} />
                </section>

                {months.length > 0 && (
                  <section className="panel">
                    <div className="section-head">
                      <h3>Month by month</h3>
                    </div>
                    <MonthLeaders months={months} onPick={setViewing} />
                  </section>
                )}
              </>
            ) : (
              <div className="empty">
                <strong>Nothing logged yet</strong>
                Log a pull, or bring in what is already written down.
                <button
                  className="btn"
                  style={{ marginTop: '1rem' }}
                  onClick={handleImport}
                  disabled={importing}
                >
                  {importing ? 'Importing' : 'Import the Discord record'}
                </button>
              </div>
            )}

            <p className="standing">Shared with everyone</p>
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
            <Tiers />
            <div className="rule-gap" />
            <section className="panel">
              <LogForm
                me={me}
                editing={editing}
                onSubmit={handleSubmit}
                onCancel={() => {
                  setEditing(null)
                  setTab('table')
                }}
              />
            </section>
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
