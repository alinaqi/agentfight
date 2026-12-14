import { ROSTER } from '../game/roster'
import type { Mode } from '../game/app'

export interface MenuOptions {
  mode: Mode
  difficulty: 'easy' | 'normal' | 'hard'
  p1: number
  p2: number
}

export function renderMenu(root: HTMLElement, options: MenuOptions, onMode: (mode: Mode) => void, onDifficulty: (d: 'easy' | 'normal' | 'hard') => void): void {
  root.innerHTML = ''
  root.className = 'screen menu'
  root.innerHTML = `
    <div class="menu-main">
      <h1 class="brand">AGENT FIGHT</h1>
      <p class="sub">The stack war, settled 1v1.</p>
      <div class="menu-grid">
        <button class="card primary" data-mode="fight">Local 2P</button>
        <button class="card play" data-mode="select">Vs Computer</button>
        <button class="card utility" data-mode="pause">Move List</button>
      </div>
      <p class="touch-note">Keyboard-first build. Touch controls are not available in this version; use a desktop keyboard.</p>
      <div class="difficulty" role="group" aria-label="CPU difficulty">
        <span class="difficulty-label">CPU difficulty for Vs Computer</span>
        ${(['easy', 'normal', 'hard'] as const).map((d) => `<button class="chip ${options.difficulty === d ? 'selected' : ''}" data-difficulty="${d}">${d}</button>`).join('')}
      </div>
      <p class="legend">${controlsText()}</p>
    </div>
  `
  root.querySelectorAll<HTMLButtonElement>('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => onMode(btn.dataset.mode as Mode))
  })
  root.querySelectorAll<HTMLButtonElement>('[data-difficulty]').forEach((btn) => {
    btn.addEventListener('click', () => onDifficulty(btn.dataset.difficulty as 'easy' | 'normal' | 'hard'))
  })
}

export function renderSelect(root: HTMLElement, p1: number, p2: number, onPick: (player: number, index: number) => void, onStart: () => void): void {
  root.innerHTML = ''
  root.className = 'screen select'
  root.innerHTML = `
    <div class="select-main">
      <h1>Choose your agent</h1>
      <div class="select-grid">
        ${ROSTER.map((c, i) => `<button class="agent ${i === p1 ? 'p1' : ''} ${i === p2 ? 'p2' : ''}" data-index="${i}"><span class="glyph">${c.glyph}</span><strong>${c.name}</strong><small>${c.tagline}</small></button>`).join('')}
      </div>
      <p class="pick">P1: ${ROSTER[p1].name} · P2: ${ROSTER[p2].name}</p>
      <button class="card primary" data-start>Start Fight</button>
    </div>
  `
  root.querySelectorAll<HTMLButtonElement>('[data-index]').forEach((btn) => {
    btn.addEventListener('click', () => onPick(Number(btn.dataset.index) === p1 ? 1 : 0, Number(btn.dataset.index)))
  })
  root.querySelector<HTMLButtonElement>('[data-start]')?.addEventListener('click', onStart)
}

export function controlsText(): string {
  return 'P1: A/D move · W jump · S crouch · E block · F/G/H attack · Q special · R super\nP2: Arrows move · ↑ jump · ↓ crouch · Numpad0 block · Numpad1/2/3 attack · Numpad4 special · Numpad5 super'
}
