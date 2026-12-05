import { colourOf, PLAYERS } from '../config/challenge'
import { formatCoins, formatMonth } from '../lib/scoring'
import type { MonthSplit } from '../lib/scoring'

/** A segment gets its name written in it once it is wide enough to hold it. */
const LABEL_AT = 0.18

/**
 * One bar per month, newest first, each the full width: the segments are how
 * that month's coins split between people, and the month's own size is the
 * figure beside it.
 *
 * Length and share were encoded in the same bar before, which made a quiet
 * month a row of unreadable slivers. Splitting them means every month reads
 * the same way, whatever it was worth.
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
            <span className="run-bar">
              {month.shares.map((s) => {
                const share = s.total / month.total
                return (
                  <button
                    type="button"
                    key={s.owner}
                    className="run-seg"
                    style={{ flexGrow: s.total, background: colourOf(s.owner) }}
                    title={`${s.owner}, ${formatCoins(s.total)}`}
                    onClick={() => onPick(s.owner)}
                  >
                    {share >= LABEL_AT && <span>{s.owner}</span>}
                  </button>
                )
              })}
            </span>
          </li>
        ))}
      </ol>
    </>
  )
}
