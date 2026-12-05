import { colourOf, PLAYERS } from '../config/challenge'
import { formatCoins, formatMonth } from '../lib/scoring'
import type { MonthSplit } from '../lib/scoring'

/**
 * One bar per month, newest first, split by person: each segment is that
 * person's coins, so the bar's length is the month's whole haul and the
 * widest segment is who led it. Months share one scale, so a big month reads
 * long — which the earlier single bar could not show at all.
 *
 * Segments are separated by a 2px gap of the surface rather than a stroke,
 * and the legend above names every colour, so identity never rests on hue.
 */
export function MonthLeaders({
  months,
  onPick,
}: {
  months: MonthSplit[]
  onPick: (owner: string) => void
}) {
  if (months.length === 0) return null
  const ceiling = Math.max(...months.map((m) => m.total), 1)

  return (
    <>
      <ul className="legend">
        {PLAYERS.map((p) => (
          <li key={p}>
            <i style={{ background: colourOf(p) }} />
            {p}
          </li>
        ))}
      </ul>

      <ol className="runs">
        {months.map((month) => (
          <li className="run" key={month.month}>
            <span className="run-month">{formatMonth(month.month)}</span>
            <span className="run-total">{formatCoins(month.total)}</span>
            <span className="run-bar" style={{ width: `${(month.total / ceiling) * 100}%` }}>
              {month.shares
                .filter((s) => s.total > 0)
                .map((s) => (
                  <button
                    type="button"
                    key={s.owner}
                    title={`${s.owner}, ${formatCoins(s.total)}`}
                    style={{
                      flexGrow: s.total,
                      background: colourOf(s.owner),
                    }}
                    onClick={() => onPick(s.owner)}
                  />
                ))}
            </span>
          </li>
        ))}
      </ol>
    </>
  )
}
