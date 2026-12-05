import { CARD_TYPES } from '../config/challenge'
import { currentRule, formatCoins } from '../lib/scoring'

/**
 * The bar each card type has to clear, grouped so the types that share a
 * figure share a row, and ordered highest first. The bars are the figures to
 * scale, which is the whole point: an Icon has to be worth sixteen times a
 * normal card to count at all.
 */
export function Tiers() {
  const rule = currentRule()

  const grouped = new Map<number, string[]>()
  for (const type of CARD_TYPES) {
    const bar = rule.minValue[type.id] ?? rule.minValue.default
    grouped.set(bar, [...(grouped.get(bar) ?? []), type.label])
  }

  const tiers = [...grouped.entries()].sort((a, b) => b[0] - a[0])
  const ceiling = tiers[0]?.[0] ?? 1

  return (
    <div className="tiers">
      {tiers.map(([bar, labels]) => (
        <div className="tier" key={bar}>
          <span className="tier-types">{labels.join(', ')}</span>
          <span className="tier-bar-figure">{formatCoins(bar)}</span>
          <span className="tier-track">
            <i style={{ width: `${Math.max((bar / ceiling) * 100, 3)}%` }} />
          </span>
        </div>
      ))}
    </div>
  )
}
