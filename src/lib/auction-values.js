export function selectCompletedAuctionDraft(drafts = [], season) {
  return drafts
    .filter((draft) => (
      draft?.type === 'auction'
      && draft?.status === 'complete'
      && String(draft?.season) === String(season)
    ))
    .sort((left, right) => Number(right?.created ?? 0) - Number(left?.created ?? 0))[0]
    ?? null
}

export function buildAuctionValues(picks = []) {
  return picks.reduce((values, pick) => {
    const playerId = String(pick?.player_id ?? '')
    const amount = Number(pick?.metadata?.amount)
    if (playerId && Number.isFinite(amount) && amount >= 0) {
      values[playerId] = amount
    }
    return values
  }, {})
}
