function stringList(value) {
  return Array.isArray(value)
    ? value.filter((item) => typeof item === 'string' && item.trim())
    : []
}

export function parseTeamSummaryResponse(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('Team summary response must be an object')
  }
  const summary = value.summary
  if (!summary || typeof summary !== 'object' || Array.isArray(summary)) {
    throw new Error('Team summary response is missing summary')
  }
  if (typeof summary.identity !== 'string' || !summary.identity.trim()) {
    throw new Error('Team summary response is missing identity')
  }

  const generatedAt = Number(value.generated_at)
  const opportunitiesGeneratedAt = Number(value.opportunities_generated_at)
  const opportunitiesRefreshAfter = Number(value.opportunities_refresh_after)
  const serverTime = Number(value.server_time)
  if (![
    generatedAt,
    opportunitiesGeneratedAt,
    opportunitiesRefreshAfter,
    serverTime,
  ].every(Number.isFinite)) {
    throw new Error('Team summary response has invalid timestamps')
  }

  const targetPositions = new Set()
  const targets = Array.isArray(summary.targets)
    ? summary.targets.filter((target) => {
      const position = String(target?.position ?? '').toUpperCase()
      if (
        !target
        || typeof target !== 'object'
        || typeof target.player_id !== 'string'
        || typeof target.name !== 'string'
        || typeof target.reason !== 'string'
        || !position
        || targetPositions.has(position)
      ) return false
      targetPositions.add(position)
      return true
    })
    : []

  return {
    summary: {
      identity: summary.identity.trim(),
      strengths: stringList(summary.strengths),
      gaps: stringList(summary.gaps),
      targets,
      strategy: stringList(summary.strategy),
    },
    generatedAt,
    opportunitiesGeneratedAt,
    opportunitiesRefreshAfter,
    serverTime,
    model: typeof value.model === 'string' ? value.model : null,
    cached: Boolean(value.cached),
    cooldownActive: Boolean(value.cooldown_active),
    receivedAt: Date.now(),
  }
}

export function teamSummaryCooldownSeconds(summaryResponse, now = Date.now()) {
  if (!summaryResponse) return 0
  const elapsedSinceResponse = Math.max(0, now - summaryResponse.receivedAt)
  const adjustedNow = summaryResponse.serverTime * 1000 + elapsedSinceResponse
  return Math.max(
    0,
    Math.ceil((summaryResponse.opportunitiesRefreshAfter * 1000 - adjustedNow) / 1000),
  )
}
