import { cardType, formatExact, judge } from '../lib/scoring'
import type { Pull, Standing } from '../lib/types'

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
  const mine = pulls
    .filter((p) => p.owner === owner)
    .slice()
    .sort(
      (a, b) => b.pulledAt.localeCompare(a.pulledAt) || (b.value ?? -1) - (a.value ?? -1),
    )

  return (
    <>
      <div className="section-head">
        <h3>{owner}</h3>
        <button className="btn-quiet" onClick={onBack}>
          Back to the table
        </button>
      </div>

      {standing && (
        <p className="person-total">
          <b>{formatExact(standing.total)}</b> coins from {standing.counted}{' '}
          {standing.counted === 1 ? 'card' : 'cards'}
        </p>
      )}

      {mine.length === 0 ? (
        <div className="empty">
          <strong>Nothing logged</strong>
          {owner} has no pulls on record yet.
        </div>
      ) : (
        <ul className="pulls">
          {mine.map((pull) => {
            const verdict = judge(pull.cardType, pull.value, pull.pulledAt)
            const classes = [
              'pull',
              verdict.pending ? 'pending' : verdict.counts ? 'counts' : 'rejected',
            ]
            if (pull.deleted) classes.push('gone')

            return (
              <li key={pull.id} className={classes.join(' ')}>
                <div>
                  <p className="pull-player">{pull.playerName}</p>
                  <p className="pull-meta">
                    {typeLabel(pull)}, {pull.tradeable ? 'tradeable' : 'untradeable'}
                  </p>
                </div>

                <div className="pull-right">
                  {formatExact(pull.value)}
                  {pull.estimated && <span className="guess">estimate</span>}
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
