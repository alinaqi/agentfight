import './styles.css'
import { createApp, stepGame, restartMatch, changeCharacters, setMode, type Difficulty } from './game/app'
import { setupCanvas, startLoop } from './render/loop'
import { attachKeyboard, readHeldInput } from './input/keyboard'
import { cpuTick, createSession, type Session } from './game/session'
import { ROSTER } from './game/roster'
import { renderHud } from './ui/hud'
import { renderMenu, renderMoveList, renderSelect } from './ui/menu'
import { audioCues, createCueTracker, musicFor } from './audio/cues'
import { audioLog, playSfx, prefetchSfx, setMusic, toggleMute, unlockAudio } from './audio/player'
import { STAGES } from './game/stages'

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
setMode(app, 'menu')
if (import.meta.env.DEV) Object.assign(window, { __agentFight: app, __audioLog: audioLog })
const ui = { difficulty: 'normal' as Difficulty, vsCpu: true, p1: 0, p2: 1 }
let session: Session = createSession(app, ui.difficulty)

startLoop(app, {
  beforeStep: () => {
    app.input[0] = readHeldInput(0)
    if (ui.vsCpu) cpuTick(session, 1 / 60)
    else app.input[1] = readHeldInput(1)
  },
  step: stepGame,
  afterRender: () => {
    renderHud(app, hudEl)
    directAudio()
  }
})

const cues = createCueTracker()
prefetchSfx(['hit-light', 'hit-medium', 'hit-heavy', 'block', 'swing', 'swing-heavy', 'vo-round1', 'vo-fight', 'vo-ko'])

/** Turn what changed in the match into sound, and keep the right music playing. */
function directAudio(): void {
  setMusic(musicFor(app.mode, STAGES[app.stage].city))
  if (app.mode !== 'fight') return
  for (const cue of audioCues(cues, app.state)) playSfx(cue)
}

window.addEventListener('keydown', unlockAudio)
window.addEventListener('pointerdown', unlockAudio)
document.addEventListener('click', (event) => {
  const button = (event.target as HTMLElement).closest('button')
  if (button) playSfx(button.matches('[data-start],[data-mode]') ? 'confirm' : 'select')
})
attachKeyboard()

window.addEventListener('keydown', (event) => {
  if (event.code === 'KeyN') {
    toggleMute()
    return
  }
  if (app.mode === 'menu' || app.mode === 'select') return
  if (app.state.state === 'match_end') return onMatchEndKey(event.code)
  if (event.code === 'Escape') setMode(app, app.mode === 'pause' ? 'fight' : 'pause')
  else if (event.code === 'KeyM' && app.mode === 'pause') showMenu()
})

function onMatchEndKey(code: string): void {
  if (code === 'Enter') {
    restartMatch(app)
    session = createSession(app, ui.difficulty, ROSTER[ui.p1].id, ROSTER[ui.p2].id)
  } else if (code === 'Escape') showMenu()
}

function showMenu(): void {
  setMode(app, 'menu')
  renderMenu(menu, { mode: 'menu', difficulty: ui.difficulty, p1: ui.p1, p2: ui.p2 }, (next) => {
    if (next === 'pause') return renderMoveList(menu, showMenu)
    ui.vsCpu = next === 'select'
    showSelect()
  }, (d) => {
    ui.difficulty = d
    showMenu()
  })
}

function showSelect(): void {
  setMode(app, 'select')
  renderSelect(menu, ui.p1, ui.p2, (player, index) => {
    if (player === 0) ui.p1 = index
    else ui.p2 = index
    showSelect()
  }, startFight)
}

function startFight(): void {
  menu.innerHTML = ''
  menu.className = 'menu-host'
  changeCharacters(app, ROSTER[ui.p1].id, ROSTER[ui.p2].id)
  session = createSession(app, ui.difficulty, ROSTER[ui.p1].id, ROSTER[ui.p2].id)
  setMode(app, 'fight')
}

showMenu()
