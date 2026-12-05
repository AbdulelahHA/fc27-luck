import { stepAt } from '../config/challenge'
import { formatCoins } from '../lib/scoring'
import type { Standing } from '../lib/types'

/**
 * Every contender as a column on a shared baseline, tallest first, height
 * proportional to total coins. One hue in four ordinal steps: a taller bar is
 * a darker one, so tone and height say the same thing rather than competing.
 * Each column opens that person's record.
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
      {rows.map((row, place) => (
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
              background: stepAt(place),
            }}
          >
            <span className="rung-rank">{row.rank}</span>
          </span>
        </button>
      ))}
    </div>
  )
}
