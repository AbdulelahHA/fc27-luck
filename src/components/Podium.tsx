import { colourOf } from '../config/challenge'
import { formatCoins } from '../lib/scoring'
import type { Standing } from '../lib/types'

/**
 * Every contender as a column on a shared baseline, tallest first, height
 * proportional to total coins. Each column takes that person's own colour,
 * so the ladder and the month chart name the same people the same way, and
 * reordering the table never repaints anyone. Each column opens their record.
 */
export function Ladder({
  rows,
  onPick,
}: {
  rows: Standing[]
  onPick: (owner: string) => void
}) {
  const ceiling = Math.max(...rows.map((r) => r.total), 1)

  return (
    <div className="ladder">
      {rows.map((row) => (
        <button
          type="button"
          className="rung"
          key={row.owner}
          onClick={() => onPick(row.owner)}
        >
          <span className="rung-name">{row.owner}</span>
          <span className="rung-value">{formatCoins(row.total)}</span>
          <span
            className="rung-bar"
            style={{
              height: `${Math.max((row.total / ceiling) * 100, 8)}%`,
              background: colourOf(row.owner),
            }}
          >
            <span className="rung-rank">{row.rank}</span>
          </span>
        </button>
      ))}
    </div>
  )
}
