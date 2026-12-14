import './styles.css'
import { createApp, stepGame, restartMatch, changeCharacters, setMode, type Mode, type Difficulty } from './game/app'
import { setupCanvas, startLoop, setGameStep } from './render/loop'
import { attachKeyboard, type Action } from './input/keyboard'
import { applyAction, cpuTick, createSession, resetPressed, type Session } from './game/session'
import { ROSTER } from './game/roster'
import { renderHud } from './ui/hud'
import { renderMenu, renderSelect } from './ui/menu'

const appRoot = document.querySelector<HTMLDivElement>('#app')
if (!appRoot) throw new Error('missing #app')

appRoot.innerHTML = `
  <main id="app-main">
    <div class="frame">
      <canvas id="arena" width="960" height="540" aria-label="Agent Fight arena"></canvas>
      <div id="hud" class="hud" role="status" aria-live="polite"></div>
    </div>
    <div id="menu" class="menu-host"></div>
  </main>
`

const canvas = document.querySelector<HTMLCanvasElement>('#arena')
const hud = document.querySelector<HTMLDivElement>('#hud')
const menuHost = document.querySelector<HTMLDivElement>('#menu')
if (!canvas || !hud || !menuHost) throw new Error('missing game elements')
const menu = menuHost
const hudEl = hud

setupCanvas(canvas)
const app = createApp(canvas)
let session: Session = createSession(app, 'normal', ROSTER[0].id, ROSTER[1].id)
let mode: Mode = 'menu'
let difficulty: Difficulty = 'normal'
let p1Index = 0
let p2Index = 1
let paused = false

setGameStep(stepGame)
startLoop(app)

attachKeyboard()
attachKeyboardListener((action, player) => {
  if (mode === 'fight' && !paused) {
    applyAction(app, action, player)
  }
})

function attachKeyboardListener(fn: (action: Action, player: number) => void): void {
  window.addEventListener('keydown', (event) => {
    if (event.code === 'Escape' && mode === 'fight') {
      paused = !paused
      setMode(app, paused ? 'pause' : 'fight')
      return
    }
    if (event.code === 'KeyR' && app.state.state === 'match_end') {
      restartMatch(app)
      session = createSession(app, difficulty, ROSTER[p1Index].id, ROSTER[p2Index].id)
      return
    }
  })
  window.addEventListener('keyup', () => {
    if (mode === 'fight' && !paused) resetPressed(app)
  })
  const handler = (action: Action, player: number): void => fn(action, player)
  window.addEventListener('agentfight-action', handler as unknown as EventListener)
  void handler
}

function renderMenuScreen(): void {
  renderMenu(menu, { mode, difficulty, p1: p1Index, p2: p2Index }, (next) => {
    if (next === 'pause') {
      mode = 'fight'
      startFight()
      setMode(app, 'pause')
      paused = true
      return
    }
    mode = 'select'
    renderSelectScreen()
  }, (d) => {
    difficulty = d
    renderMenuScreen()
  })
}

function renderSelectScreen(): void {
  renderSelect(menu, p1Index, p2Index, (player, index) => {
    if (player === 0) p1Index = index
    else p2Index = index
    renderSelectScreen()
  }, () => {
    startFight()
  })
}

function startFight(): void {
  menu.innerHTML = ''
  changeCharacters(app, ROSTER[p1Index].id, ROSTER[p2Index].id)
  session = createSession(app, difficulty, ROSTER[p1Index].id, ROSTER[p2Index].id)
  mode = 'fight'
  paused = false
  setMode(app, 'fight')
}

function frame(): void {
  if (mode === 'fight' && !paused) {
    if (difficulty === 'normal' || difficulty === 'easy' || difficulty === 'hard') {
      cpuTick(session, 1 / 60)
      app.input[0] = mergeInput(app.input[0], { ...app.input[0] })
      app.input[1] = mergeInput(app.input[1], { ...app.input[1] })
    }
  }
  renderHud(app, hudEl)
  requestAnimationFrame(frame)
}

function mergeInput<T>(_a: T, b: T): T {
  return b
}

requestAnimationFrame(frame)
renderMenuScreen()
