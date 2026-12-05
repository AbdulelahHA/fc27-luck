import { useEffect, useState } from 'react'
import { stepAt } from '../config/challenge'
import { formatCoins, formatMonth } from '../lib/scoring'
import type { MonthSplit } from '../lib/scoring'

const thisMonth = () => new Date().toISOString().slice(0, 7)

/** The month now, when it has anything in it; otherwise the latest that has. */
function openOn(months: MonthSplit[]): string {
  const now = thisMonth()
  return months.some((m) => m.month === now) ? now : (months[0]?.month ?? now)
}

/**
 * One month at a time: pick it above, and read the order inside it below.
 *
 * Bars are scaled to that month's leader, so a quiet month shows its order as
 * plainly as a loud one. The month's own size sits beside the heading, which
 * is the only place magnitude is stated.
 */
export function MonthLeaders({
  months,
  onPick,
}: {
  months: MonthSplit[]
  onPick: (owner: string) => void
}) {
  const [selected, setSelected] = useState(() => openOn(months))

  // A newly logged pull can open a month that did not exist a moment ago.
  useEffect(() => {
    if (months.length > 0 && !months.some((m) => m.month === selected)) {
      setSelected(openOn(months))
    }
  }, [months, selected])

  if (months.length === 0) return null
  const month = months.find((m) => m.month === selected) ?? months[0]
  const top = month.shares[0]?.total ?? 1

  return (
    <>
      <div className="months">
        {months.map((m) => (
          <button
            key={m.month}
            type="button"
            className="chip"
            aria-pressed={m.month === month.month}
            onClick={() => setSelected(m.month)}
          >
            {formatMonth(m.month)}
          </button>
        ))}
      </div>

      <section className="run" key={month.month}>
        <h4>
          Month total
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
    </>
  )
}
