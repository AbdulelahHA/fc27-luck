import { formatCoins, formatMonth } from '../lib/scoring'
import type { MonthLeader } from '../lib/scoring'

/**
 * One row per month, newest first: who led it, by how much, and how much of
 * that month's coins they took. The track is the month's whole haul, so the
 * bar is filling something real rather than running at an invented ceiling.
 * Horizontal against the ladder's columns, so the two never read alike.
 */
export function MonthLeaders({
  months,
  me,
  onPick,
}: {
  months: MonthLeader[]
  me: string
  onPick: (owner: string) => void
}) {
  if (months.length === 0) return null

  return (
    <ol className="runs">
      {months.map((month) => {
        const name = month.leaders.join(' and ')
        const mine = month.leaders.includes(me)
        return (
          <li className="run" key={month.month}>
            <span className="run-month">{formatMonth(month.month)}</span>
            {month.leaders.length === 0 ? (
              <span className="run-none">nothing scored</span>
            ) : (
              <>
                <button
                  type="button"
                  className={`run-name${mine ? ' is-you' : ''}`}
                  onClick={() => onPick(month.leaders[0])}
                >
                  {name}
                </button>
                <span className="run-value">{formatCoins(month.total)}</span>
                <span className="run-track">
                  <i
                    style={{
                      width: `${Math.round((month.total / Math.max(month.monthTotal, 1)) * 100)}%`,
                    }}
                  />
                </span>
              </>
            )}
          </li>
        )
      })}
    </ol>
  )
}
