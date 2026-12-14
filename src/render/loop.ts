import type { GameApp } from '../game/app'
import { renderGame, setMode } from '../game/app'
import { setPressed } from '../input/keyboard'

export function setupCanvas(canvas: HTMLCanvasElement): void {
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  canvas.width = 960
  canvas.height = 540
  canvas.style.width = 'min(100vw, 1100px)'
  canvas.style.aspectRatio = '16 / 9'
  void dpr
}

export function startLoop(app: GameApp): void {
  let raf = 0
  const frame = (now: number): void => {
    const dt = Math.min(0.05, (now - app.lastTime) / 1000)
    app.lastTime = now
    if (app.mode === 'fight') {
      const fixed = 1 / 60
      let steps = Math.round(dt / fixed)
      steps = Math.max(1, Math.min(3, steps))
      for (let i = 0; i < steps; i += 1) {
        importStep(app, fixed)
      }
    }
    renderGame(app, dt)
    raf = requestAnimationFrame(frame)
  }
  raf = requestAnimationFrame(frame)
  window.addEventListener('beforeunload', () => cancelAnimationFrame(raf))
}

function importStep(app: GameApp, dt: number): void {
  const { stepGame } = requireGameStep()
  stepGame(app, dt)
}

function requireGameStep(): { stepGame: (app: GameApp, dt: number) => void } {
  return { stepGame: (app, dt) => stepGameNow(app, dt) }
}

function stepGameNow(app: GameApp, dt: number): void {
  const { stepGame } = gameStepModule
  stepGame(app, dt)
}

let gameStepModule: { stepGame: (app: GameApp, dt: number) => void } = {
  stepGame: (_app, _dt) => undefined
}

export function setGameStep(step: (app: GameApp, dt: number) => void): void {
  gameStepModule = { stepGame: step }
}

export { renderGame, setMode, setPressed }
