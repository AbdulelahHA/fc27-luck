export type PullAction = 'created' | 'edited' | 'deleted' | 'restored'

export interface PullEvent {
  at: string
  by: string
  action: PullAction
  detail?: string
}

export interface Pull {
  id: string
  /** Which friend pulled the card. */
  owner: string
  /** The footballer on the card. */
  playerName: string
  /** `CardType.id` from the challenge config. */
  cardType: string
  /** Which special, when the type is 'special'. Free text: Thunder, Red, UEFA. */
  specialType?: string
  /**
   * Market value in coins, frozen at the moment of the pull.
   * Null means nobody has looked the price up yet — the pull is on record but
   * scores nothing until a value is filled in.
   */
  value: number | null
  /**
   * True while the value is a stand-in rather than a price anyone looked up.
   * Estimates score like any other value, but are marked everywhere they show,
   * so they can be found and replaced with real FUTBIN figures later.
   */
  estimated: boolean
  /** `Pack.id` from the challenge config. */
  pack: string
  /** Whether the copy can be traded. Recorded only; never affects the score. */
  tradeable: boolean
  /**
   * When it was pulled, as YYYY-MM-DD for a known day or YYYY-MM when only the
   * month is known — which is how the back catalogue was recorded.
   */
  pulledAt: string
  deleted: boolean
  /** Append-only audit trail, so a group vote has something to look at. */
  history: PullEvent[]
}

export interface Standing {
  owner: string
  rank: number
  total: number
  counted: number
  rejected: number
  /** Logged, but still waiting for someone to look up the price. */
  pending: number
}
