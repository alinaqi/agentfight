import { ROSTER } from '../game/roster'
import { spriteUrl } from '../render/sprites'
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
      <p class="legend">P1: A/D move · W jump · S crouch · E block · F/G/H light/medium/heavy · Q special · R super
P2: Arrows move · ↑ jump · ↓ crouch · Numpad0 or ; block · Numpad1/2/3 or , . / attacks · Numpad4 or ' special · Numpad5 or ] super
Hold back to block · tap forward twice to dash · light+medium throws · down+heavy sweeps · N mutes sound</p>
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
  const p1Char = ROSTER[p1]
  const p2Char = ROSTER[p2]
  root.innerHTML = ''
  root.className = 'screen select'
  root.innerHTML = `
    <div class="select-main">
      <h1>Choose your agent</h1>
      <div class="select-grid">
        ${ROSTER.map((c, i) => `<button class="agent ${i === p1 ? 'p1' : ''} ${i === p2 ? 'p2' : ''}" data-index="${i}" style="--agent: ${c.color}"><img class="portrait" src="${spriteUrl(c.id, 'portrait')}" alt=""/><strong>${c.name}</strong><span class="type">${c.archetype}</span><small>${c.tagline}</small></button>`).join('')}
      </div>
      <div class="select-dossiers">
        ${[
          { label: 'P1', char: p1Char, cls: 'p1' },
          { label: 'P2', char: p2Char, cls: 'p2' }
        ].map(({ label, char, cls }) => `
          <article class="move-card dossier ${cls}" style="--agent: ${char.color}">
            <header><span class="glyph">${char.glyph}</span><strong>${label}: ${char.name}</strong><small><span class="type">${char.archetype}</span> · ${char.tagline}</small></header>
            <p class="story">${char.story}</p>
            <dl>
              <dt>Special</dt><dd>${char.moveList.special}</dd>
              <dt>Super</dt><dd>${char.moveList.super}</dd>
            </dl>
          </article>
        `).join('')}
      </div>
      <p class="pick">P1: ${p1Char.name} (${p1Char.archetype}) · P2: ${p2Char.name} (${p2Char.archetype})</p>
      <button class="card primary" data-start>Start Fight</button>
    </div>
  `
  root.querySelectorAll<HTMLButtonElement>('[data-index]').forEach((btn) => {
    btn.addEventListener('click', () => onPick(Number(btn.dataset.index) === p1 ? 1 : 0, Number(btn.dataset.index)))
  })
  root.querySelector<HTMLButtonElement>('[data-start]')?.addEventListener('click', onStart)
}

export function renderMoveList(root: HTMLElement, onBack: () => void): void {
  root.innerHTML = ''
  root.className = 'screen movelist'
  root.innerHTML = `
    <div class="movelist-main">
      <button class="back" data-back>← Back</button>
      <h1>Controls & Move List</h1>
      <section class="controls">
        <h2>Controls</h2>
        <div class="control-grid">
          <div class="control-col">
            <h3>Player 1</h3>
            <ul>
              <li><kbd>A</kbd> / <kbd>D</kbd> — Move left / right</li>
              <li><kbd>W</kbd> — Jump</li>
              <li><kbd>S</kbd> — Crouch</li>
              <li><kbd>E</kbd> — Block</li>
              <li><kbd>F</kbd> — Light attack</li>
              <li><kbd>G</kbd> — Medium attack</li>
              <li><kbd>H</kbd> — Heavy attack</li>
              <li><kbd>Q</kbd> — Special (uses 25 meter)</li>
              <li><kbd>R</kbd> — Super (uses full meter)</li>
            </ul>
          </div>
          <div class="control-col">
            <h3>Player 2</h3>
            <ul>
              <li><kbd>←</kbd> / <kbd>→</kbd> — Move left / right</li>
              <li><kbd>↑</kbd> — Jump</li>
              <li><kbd>↓</kbd> — Crouch</li>
              <li><kbd>Numpad 0</kbd> or <kbd>;</kbd> — Block</li>
              <li><kbd>Numpad 1</kbd> or <kbd>,</kbd> — Light attack</li>
              <li><kbd>Numpad 2</kbd> or <kbd>.</kbd> — Medium attack</li>
              <li><kbd>Numpad 3</kbd> or <kbd>/</kbd> — Heavy attack</li>
              <li><kbd>Numpad 4</kbd> or <kbd>'</kbd> — Special (uses 25 meter)</li>
              <li><kbd>Numpad 5</kbd> or <kbd>]</kbd> — Super (uses full meter)</li>
            </ul>
          </div>
        </div>
        <p class="hint">Meter builds when you land hits and drains a little when you get hit. <kbd>Esc</kbd> pauses. <kbd>Enter</kbd> rematches after a match ends.</p>
      </section>
      <section class="controls">
        <h2>Fundamentals</h2>
        <ul class="fundamentals">
          <li><strong>Block</strong>: hold <em>back</em> (away from your opponent) or the block key. Hold <em>down-back</em> for lows; stand to block overheads and jump-ins.</li>
          <li><strong>Chain combos</strong>: if a light or medium connects, press a stronger button to cancel into it: light → medium → heavy → special → super.</li>
          <li><strong>Throw</strong>: light + medium together up close. Beats blocking; can't grab a jumping or reeling opponent. Throw at the same time to tech.</li>
          <li><strong>Dash</strong>: tap forward twice. Backdash (tap back twice) is briefly invulnerable.</li>
          <li><strong>Crouching attacks</strong> hit low; down + heavy is a sweep that knocks down.</li>
          <li><strong>Juggles</strong>: launchers and air hits pop the opponent up. Keep hitting until they land, then they're floored and invulnerable while they get up.</li>
          <li><strong>Corners</strong>: hits on a cornered opponent push <em>you</em> back instead.</li>
        </ul>
      </section>
      <section class="moves">
        <h2>Agent Files — types, powers &amp; stories</h2>
        <div class="move-grid">
          ${ROSTER.map((c) => `
            <article class="move-card" style="--agent: ${c.color}">
              <header><span class="glyph">${c.glyph}</span><strong>${c.name}</strong><small><span class="type">${c.archetype}</span> · ${c.tagline}</small></header>
              <p class="story">${c.story}</p>
              <dl>
                <dt>Special</dt><dd>${c.moveList.special}</dd>
                <dt>Super</dt><dd>${c.moveList.super}</dd>
              </dl>
            </article>
          `).join('')}
        </div>
      </section>
    </div>
  `
  root.querySelector<HTMLButtonElement>('[data-back]')?.addEventListener('click', onBack)
}
