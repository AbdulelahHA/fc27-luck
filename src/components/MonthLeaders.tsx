import { formatCoins, formatMonth } from '../lib/scoring'
import type { MonthSplit } from '../lib/scoring'

/**
 * Who took each month, newest first, with what they took it with and what the
 * month was worth in all.
 *
 * This was a split bar, which answered how a month divided — a question
 * nobody was asking. The month has one winner, so the row names them.
 */
export function MonthLeaders({
  months,
  onPick,
}: {
  months: MonthSplit[]
  onPick: (owner: string) => void
}) {
  if (months.length === 0) return null

  return (
    <ol className="runs">
      {months.map((month) => {
        const winner = month.shares[0]
        return (
          <li className="run" key={month.month}>
            <span className="run-month">{formatMonth(month.month)}</span>
            <button type="button" className="run-winner" onClick={() => onPick(winner.owner)}>
              {winner.owner}
            </button>
            <span className="run-total">{formatCoins(winner.total)}</span>
          </li>
        )
      })}
    </ol>
  )
}
