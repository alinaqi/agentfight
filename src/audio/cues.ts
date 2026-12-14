import type { EngineState, FighterState } from '../game/state'

/** What the audio director remembers between frames to detect changes. */
export interface CueTracker {
  match: EngineState | null
  events: number
  phase: string
  round: number
  fighters: Array<{ state: string; attack: string | null; onGround: boolean }>
}

export function createCueTracker(): CueTracker {
  return { match: null, events: 0, phase: '', round: 0, fighters: [] }
}

function impact(damage: number): string {
  if (damage < 70) return 'hit-light'
  return damage < 110 ? 'hit-medium' : 'hit-heavy'
}

function eventCues(tr: CueTracker, s: EngineState, out: string[]): void {
  for (const e of s.events.slice(tr.events)) {
    if (e.type === 'hit') out.push(impact(e.damage ?? 0))
    else if (e.type === 'block' || e.type === 'tech' || e.type === 'counter') out.push('block')
    else if (e.type === 'throw') out.push('throw')
    else if (e.type === 'ko') out.push('ko')
  }
  tr.events = s.events.length
}

function attackCues(f: FighterState, out: string[]): void {
  const kind = f.attackKind
  if (kind === 'special') out.push('special', ...(f.char.special.projectile ? ['projectile'] : []))
  else if (kind === 'super') out.push('super', ...(f.char.superMove.projectile ? ['projectile'] : []))
  else if (kind === 'heavy') out.push('swing-heavy')
  else if (kind === 'light' || kind === 'medium') out.push('swing')
}

function fighterCues(tr: CueTracker, s: EngineState, out: string[]): void {
  s.fighters.forEach((f, i) => {
    const prev = tr.fighters[i] ?? { state: f.state, attack: null, onGround: true }
    if (f.attackKind && f.attackKind !== prev.attack) attackCues(f, out)
    if (f.state !== prev.state) {
      if (f.state === 'jump' && prev.onGround && !f.onGround) out.push('jump')
      if (f.state === 'dash' || f.state === 'backdash') out.push('dash')
      if (f.state === 'knockdown') out.push('land')
    }
    if (f.state === 'ko' && f.onGround && !prev.onGround) out.push('land')
    tr.fighters[i] = { state: f.state, attack: f.attackKind, onGround: f.onGround }
  })
}

function roundEndLine(s: EngineState): string {
  if (s.roundReason === 'draw') return 'vo-draw'
  if (s.roundReason === 'time') return 'vo-time'
  const w = s.roundWinner === null || s.roundWinner < 0 ? null : s.fighters[s.roundWinner]
  return w && w.hp === w.char.health ? 'vo-perfect' : 'vo-ko'
}

function announcerCues(tr: CueTracker, s: EngineState, out: string[]): void {
  const entered = s.state !== tr.phase
  if (s.state === 'intro' && (entered || s.round !== tr.round)) {
    out.push(s.round >= 3 ? 'vo-final' : s.round === 2 ? 'vo-round2' : 'vo-round1')
  }
  if (entered && s.state === 'fight' && tr.phase === 'intro') out.push('vo-fight')
  if (entered && s.state === 'round_end') out.push(roundEndLine(s))
  if (entered && s.state === 'match_end') out.push(s.winner === null ? 'vo-draw' : `vo-win-${s.fighters[s.winner].char.id}`)
  tr.phase = s.state
  tr.round = s.round
}

/** Sounds to play for what changed since the last call. Pure apart from updating the tracker. */
export function audioCues(tr: CueTracker, s: EngineState): string[] {
  if (tr.match !== s) Object.assign(tr, createCueTracker(), { match: s })
  const out: string[] = []
  announcerCues(tr, s, out)
  eventCues(tr, s, out)
  fighterCues(tr, s, out)
  return out
}

export type MusicTrack = 'music-menu' | 'music-sf' | 'music-beijing'

export function musicFor(mode: string, city: string): MusicTrack {
  if (mode !== 'fight' && mode !== 'pause') return 'music-menu'
  return city === 'Beijing' ? 'music-beijing' : 'music-sf'
}
