import { CARD_TYPES } from '../config/challenge'
import { currentRule, formatCoins } from '../lib/scoring'

/**
 * The bar each card type has to clear, as three figures. Types sharing a
 * figure share a tile, highest first.
 */
export function Tiers() {
  const rule = currentRule()

  const grouped = new Map<number, string[]>()
  for (const type of CARD_TYPES) {
    const bar = rule.minValue[type.id] ?? rule.minValue.default
    grouped.set(bar, [...(grouped.get(bar) ?? []), type.label])
  }

  const tiers = [...grouped.entries()].sort((a, b) => b[0] - a[0])

  return (
    <div className="tiers">
      {tiers.map(([bar, labels]) => (
        <div className="tier" key={bar}>
          <p className="tier-figure">{formatCoins(bar)}</p>
          <p className="tier-types">{labels.join(', ')}</p>
        </div>
      ))}
    </div>
  )
}
