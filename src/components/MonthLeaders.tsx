import { formatCoins, formatMonth } from '../lib/scoring'
import type { MonthLeader } from '../lib/scoring'

/**
 * One row per month, newest first: who led it and by how much, with the bars
 * on a shared scale so a big month reads as a long bar. Horizontal against
 * the ladder's columns, so the two never look like the same chart twice.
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
  const ceiling = Math.max(...months.map((m) => m.total), 1)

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
                  <i style={{ width: `${Math.max((month.total / ceiling) * 100, 2)}%` }} />
                </span>
              </>
            )}
          </li>
        )
      })}
    </ol>
  )
}
