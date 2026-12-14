export const STAGES = {
  'golden-gate': { name: 'Golden Gate Bridge', city: 'San Francisco' },
  'california-street': { name: 'California Street', city: 'San Francisco' },
  'temple-of-heaven': { name: 'Temple of Heaven', city: 'Beijing' },
  'forbidden-city': { name: 'Forbidden City', city: 'Beijing' },
} as const

export type StageId = keyof typeof STAGES

/** Beijing stages take precedence in either player slot. Otherwise P1 hosts. */
export function stageFor(p1: string, p2: string): StageId {
  if (p1 === 'zcode' && p2 === 'kimi') return 'forbidden-city'
  if (p1 === 'kimi' || p2 === 'kimi') return 'temple-of-heaven'
  if (p1 === 'zcode' || p2 === 'zcode') return 'forbidden-city'
  return p1 === 'codex' || p1 === 't3' ? 'california-street' : 'golden-gate'
}

export function stageLabel(id: StageId): string {
  const { name, city } = STAGES[id]
  return `${name} · ${city}`
}
