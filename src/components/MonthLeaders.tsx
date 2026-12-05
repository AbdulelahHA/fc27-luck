import { stepAt } from '../config/challenge'
import { formatCoins, formatMonth } from '../lib/scoring'
import type { MonthSplit } from '../lib/scoring'

/**
 * Each month as its own small ranking: everyone who scored, in order, with a
 * bar against that month's leader and what they took.
 *
 * The bars are scaled within the month, not across the season, so every month
 * reads the same way whatever it was worth — a quiet month shows its order
 * just as clearly as a loud one. The month's own size is the figure beside
 * its heading.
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
    <div className="runs">
      {months.map((month) => {
        const top = month.shares[0]?.total ?? 1
        return (
          <section className="run" key={month.month}>
            <h4>
              {formatMonth(month.month)}
              <span>{formatCoins(month.total)}</span>
            </h4>
            <ol>
              {month.shares.map((share, place) => (
                <li key={share.owner}>
                  <button type="button" onClick={() => onPick(share.owner)}>
                    {share.owner}
                  </button>
                  <span className="run-track">
                    <i
                      style={{
                        width: `${Math.max((share.total / top) * 100, 2)}%`,
                        background: stepAt(place),
                      }}
                    />
                  </span>
                  <span className="run-value">{formatCoins(share.total)}</span>
                </li>
              ))}
            </ol>
          </section>
        )
      })}
    </div>
  )
}
