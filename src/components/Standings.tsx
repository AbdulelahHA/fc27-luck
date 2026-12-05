import { CARD_TYPES } from '../config/challenge'
import { formatCoins, formatExact } from '../lib/scoring'
import type { Standing } from '../lib/types'

function ordinal(n: number) {
  const suffix =
    n % 10 === 1 && n !== 11
      ? 'st'
      : n % 10 === 2 && n !== 12
        ? 'nd'
        : n % 10 === 3 && n !== 13
          ? 'rd'
          : 'th'
  return `${n}${suffix}`
}

function tally(counted: number, rejected: number) {
  const cards = `${counted} ${counted === 1 ? 'card' : 'cards'}`
  return rejected > 0 ? `${cards}, ${rejected} under the line` : cards
}

export function Standings({
  rows,
  me,
  highlight,
}: {
  rows: Standing[]
  me: string
  highlight: string | null
}) {
  const leader = rows[0]
  const anyone = rows.some((r) => r.counted > 0)

  if (!anyone) {
    return (
      <div className="empty">
        <strong>Nothing logged yet</strong>
        Log the first pull and this becomes a leaderboard.
      </div>
    )
  }

  const chasers = rows.slice(1)
  const top = leader.total || 1

  return (
    <>
      <div className="walkout">
        <p className="walkout-rank">Leading the challenge</p>
        <h2>{leader.owner}</h2>
        <div className="walkout-total">
          <span className="num">{formatCoins(leader.total)}</span>
          <span>coins from {tally(leader.counted, leader.rejected)}</span>
        </div>
        {leader.best && (
          <p className="walkout-best">
            Best pull: <strong>{leader.best.playerName}</strong> {leader.best.rating}, worth{' '}
            {formatExact(leader.best.value)}
          </p>
        )}
      </div>

      {chasers.length > 0 && (
        <ul className="rows">
          {chasers.map((row) => {
            const classes = ['row']
            if (row.owner === me) classes.push('is-you')
            if (row.owner === highlight) classes.push('just-moved')
            return (
              <li key={row.owner} className={classes.join(' ')}>
                <span className="row-rank">{ordinal(row.rank)}</span>
                <span className="row-name">{row.owner}</span>
                <span className="row-total">
                  <span className="num">{formatCoins(row.total)}</span>
                </span>
                <span className="row-sub">{tally(row.counted, row.rejected)}</span>
                <span className="row-bar">
                  <i style={{ width: `${Math.max((row.total / top) * 100, 1)}%` }} />
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}

export function Rulebook() {
  return (
    <div className="rulebook">
      {CARD_TYPES.map((type) => (
        <div key={type.id}>
          <span>{type.label}</span>
          {type.minValue === null ? (
            <em>always counts</em>
          ) : (
            <span className="num">{formatCoins(type.minValue)}</span>
          )}
        </div>
      ))}
    </div>
  )
}
