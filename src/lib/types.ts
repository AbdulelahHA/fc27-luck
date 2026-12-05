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
  /** Which pack it came out of, if anyone remembers. */
  packName?: string
  /** Whether this particular copy can be traded. Does not affect eligibility. */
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
  counted: number
  rejected: number
  /** Logged, but still waiting for someone to look up the price. */
  pending: number
}
