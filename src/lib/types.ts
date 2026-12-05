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
  /** Null when the card has no rating recorded. */
  rating: number | null
  /** `CardType.id` from the challenge config. */
  cardType: string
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
  /** How many copies of this card were packed. The record writes these as "2x". */
  quantity: number
  /** Which pack it came out of, if anyone remembers. */
  packName?: string
  /**
   * Whether the copy can be traded. The Discord record marks these with a
   * trailing "+". Does not affect eligibility.
   */
  tradeable: boolean
  /**
   * When it was pulled, as YYYY-MM-DD for a known day or YYYY-MM when only the
   * month is known — which is how the back catalogue was recorded.
   */
  pulledAt: string
  note?: string
  deleted: boolean
  /** Append-only audit trail, so a group vote has something to look at. */
  history: PullEvent[]
}

export interface Standing {
  owner: string
  rank: number
  total: number
  /** Cards counted, each copy of a duplicate counted separately. */
  counted: number
  rejected: number
  /** Logged, but still waiting for someone to look up the price. */
  pending: number
}
