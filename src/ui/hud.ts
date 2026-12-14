import type { GameApp } from '../game/app'

export interface HudState {
  fps: number
  memory: number
  mode: string
  score: string
}

export function renderHud(app: GameApp, hud: HTMLElement): void {
  const state: HudState = {
    fps: app.fps,
    memory: app.memory,
    mode: app.mode,
    score: `${app.state.scores[0]} - ${app.state.scores[1]}`
  }
  hud.dataset.fps = String(Math.round(state.fps))
  hud.dataset.memory = state.memory.toFixed(1)
  hud.dataset.mode = state.mode
  hud.dataset.score = state.score
}
