import { useState } from 'react'
import { PLAYERS } from '../config/challenge'
import { cardType, formatDate, formatExact, judge } from '../lib/scoring'
import type { Pull } from '../lib/types'

export function PullList({
  pulls,
  onEdit,
  onDelete,
  onRestore,
}: {
  pulls: Pull[]
  onEdit: (pull: Pull) => void
  onDelete: (pull: Pull) => void
  onRestore: (pull: Pull) => void
}) {
  const [owner, setOwner] = useState('everyone')

  const shown = pulls
    .filter((p) => owner === 'everyone' || p.owner === owner)
    .slice()
    .sort((a, b) => b.pulledAt.localeCompare(a.pulledAt) || b.value - a.value)

  return (
    <>
      <div className="section-head">
        <h3>Every pull</h3>
        <span className="count">{shown.length} logged</span>
      </div>

      <label className="field">
        <span>Show</span>
        <select value={owner} onChange={(e) => setOwner(e.target.value)}>
          <option value="everyone">Everyone</option>
          {PLAYERS.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </label>

      {shown.length === 0 ? (
        <div className="empty">
          <strong>Nothing here</strong>
          No pulls logged for this filter yet.
        </div>
      ) : (
        <ul className="pulls">
          {shown.map((pull) => {
            const type = cardType(pull.cardType)
            const verdict = judge(pull.cardType, pull.value)
            const classes = ['pull', verdict.counts ? 'counts' : 'rejected']
            if (pull.deleted) classes.push('gone')

            return (
              <li key={pull.id} className={classes.join(' ')}>
                <span
                  className="badge"
                  style={{ ['--badge-accent' as string]: type?.accent ?? 'var(--line)' }}
                >
                  <span className="num">{pull.rating}</span>
                  <small>{type?.short ?? '?'}</small>
                </span>

                <div>
                  <p className="pull-player">{pull.playerName}</p>
                  <p className="pull-meta">
                    {pull.owner}, {formatDate(pull.pulledAt)}
                    {pull.packName && ` from a ${pull.packName}`}
                    {!pull.tradeable && ', untradeable copy'}
                  </p>
                  <p className="pull-verdict">
                    {pull.deleted
                      ? 'Removed by group decision'
                      : verdict.counts
                        ? verdict.reason
                        : verdict.reason}
                  </p>
                </div>

                <div className="pull-right">
                  <span className="num">{formatExact(pull.value)}</span>
                </div>

                <div className="pull-actions">
                  {pull.deleted ? (
                    <button className="btn-quiet" onClick={() => onRestore(pull)}>
                      Put it back
                    </button>
                  ) : (
                    <>
                      <button className="btn-quiet" onClick={() => onEdit(pull)}>
                        Edit
                      </button>
                      <button className="btn-quiet" onClick={() => onDelete(pull)}>
                        Remove
                      </button>
                    </>
                  )}
                </div>

                {pull.note && <p className="pull-note">{pull.note}</p>}

                {pull.history.length > 1 && (
                  <details className="pull-history">
                    <summary>{pull.history.length} changes</summary>
                    <ol>
                      {pull.history.map((event, i) => (
                        <li key={i}>
                          {event.action} by {event.by},{' '}
                          {new Date(event.at).toLocaleString('en-GB')}
                          {event.detail && ` — ${event.detail}`}
                        </li>
                      ))}
                    </ol>
                  </details>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
