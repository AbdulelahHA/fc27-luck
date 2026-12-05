import { CARD_TYPES } from '../config/challenge'
import { formatCoins } from '../lib/scoring'
import type { Standing } from '../lib/types'

/**
 * Three columns on a shared baseline, height proportional to total coins.
 * One hue in three ordinal steps — brightest is first — so height and tone
 * both encode the same magnitude. Every value is labelled directly, which is
 * why there is no legend and no hover tooltip to reveal.
 */
export function Podium({ rows }: { rows: Standing[] }) {
  const top = rows.slice(0, 3)
  const ceiling = Math.max(...top.map((r) => r.total), 1)

  // Podium order: second, first, third.
  const arranged = [top[1], top[0], top[2]].filter(Boolean)

  return (
    <div className="podium" role="img" aria-label={top.map((r) => `${r.rank}. ${r.owner}, ${r.total.toLocaleString('en-US')} coins`).join('. ')}>
      {arranged.map((row) => {
        const share = row.total / ceiling
        return (
          <div className="plinth" key={row.owner} data-rank={row.rank}>
            <p className="plinth-name">{row.owner}</p>
            <p className="plinth-value">{formatCoins(row.total)}</p>
            <div className="plinth-bar" style={{ height: `${Math.max(share * 100, 13)}%` }}>
              <span className="plinth-rank">{row.rank}</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export function Field({ rows, me }: { rows: Standing[]; me: string }) {
  const rest = rows.slice(3)
  if (rest.length === 0) return null
  const ceiling = Math.max(rows[0]?.total ?? 1, 1)

  return (
    <ul className="field">
      {rest.map((row) => (
        <li className={`field-row${row.owner === me ? ' is-you' : ''}`} key={row.owner}>
          <span className="field-rank">{row.rank}</span>
          <span className="field-name">{row.owner}</span>
          <span className="field-value">{formatCoins(row.total)}</span>
          <span className="field-track">
            <i style={{ width: `${Math.max((row.total / ceiling) * 100, 0.5)}%` }} />
          </span>
        </li>
      ))}
    </ul>
  )
}

export function Rulebook() {
  return (
    <div className="rulebook">
      {CARD_TYPES.map((type) => (
        <div key={type.id}>
          <span>{type.label}</span>
          <span>{type.minValue === null ? 'always counts' : formatCoins(type.minValue)}</span>
        </div>
      ))}
    </div>
  )
}
