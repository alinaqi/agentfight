import type { GameApp } from '../game/app'
import { renderGame } from '../game/app'

export const FIXED_STEP = 1 / 60
const MAX_STEPS_PER_FRAME = 5
const MAX_FRAME_TIME = 0.1

export interface LoopHooks {
  /** Read input / run the CPU right before each fixed simulation step. */
  beforeStep: () => void
  step: (app: GameApp, dt: number) => void
  afterRender?: () => void
}

export function setupCanvas(canvas: HTMLCanvasElement): void {
  canvas.width = 960
  canvas.height = 540
  canvas.style.width = 'min(100vw, 1100px)'
  canvas.style.aspectRatio = '16 / 9'
}

/** How many fixed steps fit in the accumulated time; leftovers carry to the next frame. */
export function drainSteps(accumulator: number): { steps: number; rest: number } {
  const steps = Math.min(MAX_STEPS_PER_FRAME, Math.floor(accumulator / FIXED_STEP + 1e-9))
  const rest = steps === MAX_STEPS_PER_FRAME ? 0 : accumulator - steps * FIXED_STEP
  return { steps, rest }
}

/** Fixed 60 Hz simulation, decoupled from display refresh (60/120/144 Hz all play the same). */
export function startLoop(app: GameApp, hooks: LoopHooks): () => void {
  let raf = 0
  let accumulator = 0
  const frame = (now: number): void => {
    const dt = Math.min(MAX_FRAME_TIME, Math.max(0, (now - app.lastTime) / 1000))
    app.lastTime = now
    if (app.mode === 'fight') {
      const { steps, rest } = drainSteps(accumulator + dt)
      accumulator = rest
      for (let i = 0; i < steps; i += 1) {
        hooks.beforeStep()
        hooks.step(app, FIXED_STEP)
      }
    }
    renderGame(app, dt)
    hooks.afterRender?.()
    raf = requestAnimationFrame(frame)
  }
  raf = requestAnimationFrame(frame)
  return () => cancelAnimationFrame(raf)
}
