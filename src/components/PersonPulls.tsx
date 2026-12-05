import { useState } from 'react'
import { lookFor } from '../config/cardLooks'
import { cardType, formatCoins, formatExact, judge } from '../lib/scoring'
import type { Pull, Standing } from '../lib/types'

type Order = 'recent' | 'price'

/** The card type, naming the special where there is one. */
function typeLabel(pull: Pull): string {
  if (pull.specialType) return pull.specialType
  return cardType(pull.cardType)?.label ?? pull.cardType
}

export function PersonPulls({
  owner,
  standing,
  pulls,
  onBack,
  onEdit,
  onDelete,
  onRestore,
}: {
  owner: string
  standing: Standing | undefined
  pulls: Pull[]
  onBack: () => void
  onEdit: (pull: Pull) => void
  onDelete: (pull: Pull) => void
  onRestore: (pull: Pull) => void
}) {
  const [order, setOrder] = useState<Order>('recent')

  const mine = pulls
    .filter((p) => p.owner === owner)
    .slice()
    .sort((a, b) =>
      order === 'price'
        ? (b.value ?? -1) - (a.value ?? -1)
        : b.pulledAt.localeCompare(a.pulledAt) || (b.value ?? -1) - (a.value ?? -1),
    )

  return (
    <>
      <div className="section-head">
        <h3>{owner}</h3>
        <button className="back" onClick={onBack}>
          Table
        </button>
      </div>

      {standing && (
        <p className="person-total">
          <b>{formatExact(standing.total)}</b> coins from {standing.counted}{' '}
          {standing.counted === 1 ? 'card' : 'cards'}
        </p>
      )}

      <div className="seg" style={{ ['--pos' as string]: order === 'price' ? 1 : 0 }}>
        <span className="seg-pill" aria-hidden="true" />
        <button type="button" aria-pressed={order === 'recent'} onClick={() => setOrder('recent')}>
          Newest first
        </button>
        <button type="button" aria-pressed={order === 'price'} onClick={() => setOrder('price')}>
          Biggest first
        </button>
      </div>

      {mine.length === 0 ? (
        <div className="empty">
          <strong>Nothing logged</strong>
          {owner} has no pulls on record yet.
        </div>
      ) : (
        <ul className="pulls">
          {mine.map((pull) => {
            const look = lookFor(pull.cardType, pull.specialType)
            const verdict = judge(pull.cardType, pull.value, pull.pulledAt)
            const classes = [
              'pull',
              verdict.pending ? 'pending' : verdict.counts ? 'counts' : 'rejected',
            ]
            if (pull.deleted) classes.push('gone')

            return (
              <li key={pull.id} className={classes.join(' ')}>
                <span
                  className={`plaque look-${look.effect}`}
                  style={{ background: look.background, color: look.ink }}
                  title={look.label}
                >
                  <b>{formatCoins(pull.value ?? 0)}</b>
                  <small>{look.label}</small>
                </span>

                <div className="pull-body">
                  <p className="pull-player">{pull.playerName}</p>
                  <p className="pull-meta">
                    {typeLabel(pull)}, {pull.tradeable ? 'tradeable' : 'untradeable'}
                  </p>
                  {pull.estimated && <p className="guess">estimate</p>}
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
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
