import { bufferAttack, interruptAttack } from './attacks'
import { resolveCombat, separate, type ImpactFn } from './combat'
import { faceOpponent, stepFighter } from './movement'
import { ROUND_TIME, createFighter, setState, type EngineState, type FighterInput } from './state'

export const ROUND_END_TIME = 2.6
const KO_SLOWMO = { time: 0.8, scale: 0.3 }
const CELEBRATE_AFTER = 1.1
const ROUNDS_TO_WIN = 2
const NEUTRAL = new Set(['idle', 'walk', 'crouch', 'block', 'jump'])
const IDLE: FighterInput = { left: false, right: false, up: false, down: false, light: false, medium: false, heavy: false, block: false, special: false, super: false }

/** Advance the whole match one fixed step. Pure: no DOM, no rendering. */
export function stepMatch(s: EngineState, inputs: readonly [FighterInput, FighterInput], dt: number, onImpact?: ImpactFn): void {
  if (s.state === 'match_end') return
  if (s.hitstop > 0) {
    s.hitstop = Math.max(0, s.hitstop - dt)
    s.fighters.forEach((f, i) => bufferAttack(f, inputs[i], 0))
    if (s.hitstop > 1e-6) return
  }
  if (s.state === 'round_end') return stepRoundEnd(s, dt)
  if (s.introTimer > 0) {
    s.introTimer -= dt
    return
  }
  s.state = 'fight'
  stepFighters(s, inputs, dt, onImpact)
  s.timeLeft = Math.max(0, s.timeLeft - dt)
  if (s.fighters.some((f) => f.hp <= 0)) beginRoundEnd(s, 'ko')
  else if (s.timeLeft === 0) beginRoundEnd(s, 'time')
}

function stepFighters(s: EngineState, inputs: readonly [FighterInput, FighterInput], dt: number, onImpact?: ImpactFn): void {
  const [a, b] = s.fighters
  faceOpponent(a, b)
  faceOpponent(b, a)
  const aWasLeft = a.x === b.x ? a.facing > 0 : a.x < b.x
  stepFighter(a, inputs[0], dt, true)
  stepFighter(b, inputs[1], dt, true)
  separate(a, b, aWasLeft)
  resolveCombat(s, dt, onImpact)
  s.shake = Math.max(0, s.shake - dt * 40)
  s.impactTime += dt
}

function beginRoundEnd(s: EngineState, reason: 'ko' | 'time'): void {
  const [p1, p2] = s.fighters
  s.roundWinner = p1.hp === p2.hp ? -1 : p1.hp > p2.hp ? 0 : 1
  s.roundReason = s.roundWinner === -1 ? 'draw' : reason
  s.state = 'round_end'
  s.roundEndTimer = ROUND_END_TIME
  if (reason === 'time') s.events.push({ type: 'timer' })
}

function stepRoundEnd(s: EngineState, dt: number): void {
  const elapsed = ROUND_END_TIME - s.roundEndTimer
  s.timeScale = s.roundReason === 'ko' && elapsed < KO_SLOWMO.time ? KO_SLOWMO.scale : 1
  const scaled = dt * s.timeScale
  for (const f of s.fighters) stepFighter(f, IDLE, scaled, true)
  s.projectiles.length = 0
  s.shake = Math.max(0, s.shake - dt * 30)
  s.impactTime += dt
  if (elapsed > CELEBRATE_AFTER) celebrate(s)
  s.roundEndTimer -= dt
  if (s.roundEndTimer <= 0) awardRound(s)
}

function celebrate(s: EngineState): void {
  const winner = s.roundWinner === null || s.roundWinner < 0 ? null : s.fighters[s.roundWinner]
  if (!winner || !winner.onGround || winner.attackKind || !NEUTRAL.has(winner.state)) return
  if (winner.hitstun > 0 || winner.blockstun > 0) return
  interruptAttack(winner)
  winner.vx = 0
  setState(winner, 'win')
}

function awardRound(s: EngineState): void {
  const winner = s.roundWinner ?? -1
  if (winner === -1) {
    s.scores[0] += 1
    s.scores[1] += 1
  } else s.scores[winner] += 1
  s.events.push({ type: 'round', round: s.round, winner })
  const [a, b] = s.scores
  if (Math.max(a, b) >= ROUNDS_TO_WIN) return endMatch(s)
  s.round += 1
  resetRound(s)
}

function endMatch(s: EngineState): void {
  const [a, b] = s.scores
  s.winner = a === b ? null : a > b ? 0 : 1
  s.state = 'match_end'
  s.events.push({ type: 'match', winner: s.winner ?? -1 })
}

export function resetRound(s: EngineState): void {
  s.timeLeft = ROUND_TIME
  s.state = 'intro'
  s.introTimer = 1
  s.hitstop = 0
  s.timeScale = 1
  s.lastHit = null
  s.projectiles = []
  s.roundWinner = null
  s.roundReason = null
  s.fighters[0] = createFighter(s.fighters[0].char, 360, 1, 0)
  s.fighters[1] = createFighter(s.fighters[1].char, 600, -1, 1)
}
