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
  rating: number
  /** `CardType.id` from the challenge config. */
  cardType: string
  /** Market value in coins, frozen at the moment of the pull. Never recalculated. */
  value: number
  /** Which pack it came out of, if anyone remembers. */
  packName?: string
  /** Whether this particular copy can be traded. Does not affect eligibility. */
  tradeable: boolean
  /** Date of the pull, as YYYY-MM-DD. */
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
  best: Pull | null
}
