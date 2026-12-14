import { attackOf } from './attacks'
import type { Difficulty } from './app'
import type { FighterInput, FighterState, Projectile } from './state'
import type { MoveStyle } from './types'

type Press = Partial<FighterInput>

interface Step { press: Press; time: number }

export interface CpuState {
  difficulty: Difficulty
  thinkTimer: number
  plan: Step[]
  hold: Press
  /** Which reactions the CPU will "see" this decision window. */
  reads: { guard: boolean; antiAir: boolean; punish: boolean }
  rng: () => number
}

export interface CpuView {
  me: FighterState
  opp: FighterState
  projectiles: readonly Projectile[]
}

const TUNING = {
  easy: { think: 0.42, guard: 0.25, antiAir: 0.15, punish: 0.2, aggression: 0.35 },
  normal: { think: 0.24, guard: 0.6, antiAir: 0.5, punish: 0.55, aggression: 0.55 },
  hard: { think: 0.12, guard: 0.9, antiAir: 0.85, punish: 0.9, aggression: 0.7 }
} as const

const IDLE: FighterInput = { left: false, right: false, up: false, down: false, light: false, medium: false, heavy: false, block: false, special: false, super: false }
const TAP = 1 / 30

export function createCpu(difficulty: Difficulty = 'normal', rng: () => number = Math.random): CpuState {
  return { difficulty, thinkTimer: 0, plan: [], hold: {}, reads: { guard: false, antiAir: false, punish: false }, rng }
}

export function cpuInput(cpu: CpuState, view: CpuView, dt: number): FighterInput {
  cpu.thinkTimer -= dt
  if (cpu.thinkTimer <= 0) think(cpu, view)
  const reaction = react(cpu, view)
  if (reaction) return { ...IDLE, ...reaction }
  if (cpu.plan.length) return { ...IDLE, ...runPlan(cpu, dt) }
  return { ...IDLE, ...cpu.hold }
}

function think(cpu: CpuState, view: CpuView): void {
  const tune = TUNING[cpu.difficulty]
  cpu.thinkTimer = tune.think * (0.7 + cpu.rng() * 0.6)
  cpu.reads = { guard: cpu.rng() < tune.guard, antiAir: cpu.rng() < tune.antiAir, punish: cpu.rng() < tune.punish }
  if (!cpu.plan.length) cpu.hold = decide(cpu, view)
}

function runPlan(cpu: CpuState, dt: number): Press {
  const step = cpu.plan[0]
  step.time -= dt
  if (step.time <= 0) cpu.plan.shift()
  return step.press
}

function toward(view: CpuView): Press {
  return view.opp.x > view.me.x ? { right: true } : { left: true }
}

function away(view: CpuView): Press {
  return view.opp.x > view.me.x ? { left: true } : { right: true }
}

/** Instant reactions (rolled once per threat): guard, anti-air, punish. */
function react(cpu: CpuState, view: CpuView): Press | null {
  const { me, opp } = view
  if (!me.onGround || me.hitstun > 0 || me.state === 'knockdown') return null
  const gap = Math.abs(opp.x - me.x)
  if (threatened(view) && cpu.reads.guard) return superFits(view, 'threat') ? { super: true } : { ...away(view), down: lowThreat(view) }
  if (!opp.onGround && opp.state !== 'juggle' && gap < 150 && cpu.reads.antiAir) return { heavy: true }
  if (opp.attackPhase === 'recovery' && gap < 130 && cpu.reads.punish) return punish(cpu, view)
  return null
}

type Moment = 'threat' | 'punish' | 'close' | 'far'

/** Where each kind of super is worth its meter (a counter only works against an incoming strike). */
const SUPER_MOMENTS: Record<MoveStyle, readonly Moment[]> = {
  counter: ['threat'], barrage: ['punish', 'close'], pull: ['far', 'punish'],
  beam: ['far', 'punish'], grab: ['punish', 'close'], teleport: ['far', 'punish']
}

function superFits(view: CpuView, moment: Moment): boolean {
  const style = view.me.char.superMove.style
  return view.me.meter >= 100 && !!style && SUPER_MOMENTS[style].includes(moment)
}

function threatened(view: CpuView): boolean {
  const { me, opp } = view
  const move = attackOf(opp)
  const gap = Math.abs(opp.x - me.x)
  if (move && opp.attackPhase !== 'recovery' && !move.throw && gap < move.range + 60) return true
  return view.projectiles.some((p) => p.owner === opp.index && Math.abs(p.x - me.x) < 140)
}

function lowThreat(view: CpuView): boolean {
  const move = attackOf(view.opp)
  const projectile = view.projectiles.find((p) => p.owner === view.opp.index)
  return move?.guard === 'low' || projectile?.attack.guard === 'low'
}

function punish(cpu: CpuState, view: CpuView): Press {
  if (superFits(view, 'punish')) return { super: true }
  cpu.plan = [{ press: {}, time: TAP }, { press: { heavy: true }, time: TAP }]
  return { medium: true }
}

/** Neutral game: footsies, pressure, zoning. */
function decide(cpu: CpuState, view: CpuView): Press {
  const { me, opp } = view
  const gap = Math.abs(opp.x - me.x)
  const roll = cpu.rng()
  const tune = TUNING[cpu.difficulty]
  if (opp.state === 'knockdown' || opp.state === 'wakeup') return gap > 90 ? toward(view) : {}
  if (gap > 260) return zone(cpu, view, roll)
  if (gap > 110) return roll < tune.aggression ? dashIn(cpu, view) : roll < 0.85 ? toward(view) : { down: true }
  if (opp.state === 'block' || opp.blockstun > 0) return roll < 0.5 ? throwIt(cpu) : chain(cpu)
  if (roll < tune.aggression) return superFits(view, 'close') && roll < 0.2 ? { super: true } : chain(cpu)
  return roll < 0.85 ? { ...away(view), down: roll < 0.75 } : { down: true, heavy: true }
}

function zone(cpu: CpuState, view: CpuView, roll: number): Press {
  const { me } = view
  if (superFits(view, 'far') && roll < 0.25) return { super: true }
  if (me.char.special.projectile && me.meter >= 25 && roll < 0.45) return { special: true }
  if (roll < 0.15) return { up: true, ...toward(view) }
  return roll < 0.35 ? dashIn(cpu, view) : toward(view)
}

function dashIn(cpu: CpuState, view: CpuView): Press {
  const dir = toward(view)
  cpu.plan = [{ press: {}, time: TAP }, { press: dir, time: TAP }, { press: {}, time: 0.2 }]
  return dir
}

/** Light into medium into heavy, cancelling on contact. */
function chain(cpu: CpuState): Press {
  const gap = { press: {}, time: TAP }
  cpu.plan = [gap, { press: { medium: true }, time: TAP }, gap, { press: { heavy: true }, time: TAP }, { press: {}, time: 0.3 }]
  return { light: true }
}

function throwIt(cpu: CpuState): Press {
  cpu.plan = [{ press: {}, time: 0.4 }]
  return { light: true, medium: true }
}
