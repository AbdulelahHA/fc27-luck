import { CARD_TYPES } from '../config/challenge'
import { currentRule, formatCoins } from '../lib/scoring'
import type { Standing } from '../lib/types'

/**
 * Every contender as a column on a shared baseline, tallest first, height
 * proportional to total coins. One hue: the top three take the ordinal steps,
 * everyone below shares the last one, so tone never contradicts height.
 * Each column opens that person's pulls.
 */
export function Ladder({
  rows,
  me,
  onPick,
}: {
  rows: Standing[]
  me: string
  onPick: (owner: string) => void
}) {
  const ceiling = Math.max(...rows.map((r) => r.total), 1)

  return (
    <div className="ladder">
      {rows.map((row) => (
        <button
          type="button"
          className={`rung${row.owner === me ? ' is-you' : ''}`}
          data-rank={Math.min(row.rank, 4)}
          key={row.owner}
          onClick={() => onPick(row.owner)}
        >
          <span className="rung-name">{row.owner}</span>
          <span className="rung-value">{formatCoins(row.total)}</span>
          <span
            className="rung-bar"
            style={{ height: `${Math.max((row.total / ceiling) * 100, 8)}%` }}
          >
            <span className="rung-rank">{row.rank}</span>
          </span>
        </button>
      ))}
    </div>
  )
}

export function Rulebook() {
  const rule = currentRule()
  return (
    <div className="rulebook">
      {CARD_TYPES.map((type) => (
        <div key={type.id}>
          <span>{type.label}</span>
          <span>{formatCoins(rule.minValue[type.id] ?? rule.minValue.default)}</span>
        </div>
      ))}
    </div>
  )
}
