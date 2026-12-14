import { ROUND_END_TIME } from '../game/match'
import type { EngineState } from '../game/state'

const FONT = 'SFMono-Regular, ui-monospace, monospace'

/** Big centred call-out with a punchy scale-in. */
function callout(ctx: CanvasRenderingContext2D, text: string, view: { w: number; h: number; age: number; color?: string }): void {
  const scale = 1 + Math.max(0, 0.25 - view.age) * 3
  ctx.save()
  ctx.translate(view.w / 2, view.h / 2 - 40)
  ctx.scale(scale, scale)
  ctx.font = `italic 900 84px ${FONT}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineWidth = 10
  ctx.strokeStyle = '#0c0d14'
  ctx.strokeText(text, 0, 0)
  ctx.fillStyle = view.color ?? '#ffd166'
  ctx.fillText(text, 0, 0)
  ctx.restore()
}

function subtitle(ctx: CanvasRenderingContext2D, text: string, w: number, y: number): void {
  ctx.font = `700 18px ${FONT}`
  ctx.textAlign = 'center'
  ctx.fillStyle = '#ffffff'
  ctx.fillText(text, w / 2, y)
}

function roundEndText(state: EngineState): string {
  if (state.roundReason === 'draw') return 'DRAW'
  if (state.roundReason === 'time') return 'TIME'
  const winner = state.roundWinner === null || state.roundWinner < 0 ? null : state.fighters[state.roundWinner]
  return winner && winner.hp === winner.char.health ? 'PERFECT' : 'K.O.'
}

const COUNTER_SHOW = 0.9

/** A counter just landed: which side pulled it off, and how long ago. */
export function counterFlash(state: EngineState): { side: number; age: number } | null {
  if (state.impactTime > COUNTER_SHOW) return null
  const recent = state.events.slice(-3).find((e) => e.type === 'counter')
  return recent ? { side: recent.attackerIndex ?? 0, age: state.impactTime } : null
}

/** Smaller side callout over the fighter who countered. */
export function drawCounter(ctx: CanvasRenderingContext2D, state: EngineState, w: number): void {
  const flash = counterFlash(state)
  if (!flash) return
  ctx.save()
  ctx.globalAlpha = Math.min(1, (COUNTER_SHOW - flash.age) * 4)
  ctx.translate(flash.side === 0 ? w * 0.25 : w * 0.75, 150)
  ctx.scale(1 + Math.max(0, 0.15 - flash.age) * 4, 1 + Math.max(0, 0.15 - flash.age) * 4)
  ctx.font = `italic 900 46px ${FONT}`
  ctx.textAlign = 'center'
  ctx.lineWidth = 8
  ctx.strokeStyle = '#0c0d14'
  ctx.strokeText('COUNTER!', 0, 0)
  ctx.fillStyle = '#5ce1ff'
  ctx.fillText('COUNTER!', 0, 0)
  ctx.restore()
}

export function drawAnnouncer(ctx: CanvasRenderingContext2D, state: EngineState, view: { w: number; h: number }): void {
  if (state.state === 'match_end') return matchEnd(ctx, state, view)
  drawCounter(ctx, state, view.w)
  if (state.state === 'round_end') {
    const age = ROUND_END_TIME - state.roundEndTimer
    callout(ctx, roundEndText(state), { ...view, age, color: '#ff5f7a' })
    if (age > 1.1 && state.roundWinner !== null && state.roundWinner >= 0) {
      subtitle(ctx, `${state.fighters[state.roundWinner].char.name.toUpperCase()} TAKES THE ROUND`, view.w, view.h / 2 + 40)
    }
    return
  }
  if (state.state === 'intro' && state.introTimer > 0.35) {
    callout(ctx, state.round >= 3 ? 'FINAL ROUND' : `ROUND ${state.round}`, { ...view, age: 1 - state.introTimer })
  } else if (state.introTimer > 0 || (state.state === 'fight' && state.timeLeft > 98.4 && state.round > 0)) {
    callout(ctx, 'FIGHT!', { ...view, age: Math.max(0, 99 - state.timeLeft) })
  }
}

function matchEnd(ctx: CanvasRenderingContext2D, state: EngineState, view: { w: number; h: number }): void {
  ctx.fillStyle = 'rgba(12,13,20,0.6)'
  ctx.fillRect(0, 0, view.w, view.h)
  const text = state.winner === null ? 'DRAW GAME' : `${state.fighters[state.winner].char.name.toUpperCase()} WINS`
  callout(ctx, text, { ...view, age: 1 })
  subtitle(ctx, 'Press Enter to rematch · Esc for menu', view.w, view.h / 2 + 50)
}
