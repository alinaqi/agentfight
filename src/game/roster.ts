import type { CharacterDef } from './types'

export const ROSTER: CharacterDef[] = [
  {
    id: 'claude',
    name: 'Claude Code',
    glyph: 'λ',
    color: '#e0a45c',
    health: 1000,
    walkSpeed: 330,
    jumpVelocity: -880,
    tagline: 'The careful one',
    attacks: {
      light: { damage: 55, range: 72, hitstun: 0.16, blockstun: 0.09, knockback: 90, meterGain: 8, startup: 0.06, active: 0.08, recovery: 0.12 },
      medium: { damage: 88, range: 84, hitstun: 0.23, blockstun: 0.13, knockback: 150, meterGain: 12, startup: 0.1, active: 0.09, recovery: 0.18 },
      heavy: { damage: 138, range: 98, hitstun: 0.34, blockstun: 0.2, knockback: 230, meterGain: 18, startup: 0.16, active: 0.1, recovery: 0.26 }
    },
    special: { damage: 118, range: 215, hitstun: 0.32, blockstun: 0.18, knockback: 300, meterGain: 0, startup: 0.12, active: 0.14, recovery: 0.22, chipRatio: 0.22 },
    superMove: { damage: 330, range: 280, hitstun: 0.55, blockstun: 0.3, knockback: 470, meterGain: 0, startup: 0.2, active: 0.24, recovery: 0.38 },
    moveList: {
      special: 'Prompt Injection — QCF + L',
      super: 'Context Window Crash — QCF QCF + H'
    }
  },
  {
    id: 'codex',
    name: 'Codex',
    glyph: '⌘',
    color: '#10b981',
    health: 950,
    walkSpeed: 355,
    jumpVelocity: -860,
    tagline: 'The shipper',
    attacks: {
      light: { damage: 48, range: 74, hitstun: 0.15, blockstun: 0.08, knockback: 80, meterGain: 7, startup: 0.05, active: 0.08, recovery: 0.11 },
      medium: { damage: 80, range: 88, hitstun: 0.21, blockstun: 0.12, knockback: 140, meterGain: 11, startup: 0.09, active: 0.09, recovery: 0.16 },
      heavy: { damage: 128, range: 102, hitstun: 0.32, blockstun: 0.18, knockback: 215, meterGain: 17, startup: 0.15, active: 0.11, recovery: 0.24 }
    },
    special: { damage: 105, range: 250, hitstun: 0.28, blockstun: 0.15, knockback: 330, meterGain: 0, startup: 0.1, active: 0.14, recovery: 0.2 },
    superMove: { damage: 300, range: 320, hitstun: 0.5, blockstun: 0.26, knockback: 440, meterGain: 0, startup: 0.16, active: 0.26, recovery: 0.32 },
    moveList: {
      special: 'Sandbox Escape — QCF + M',
      super: 'Merge Conflict — QCF QCF + H'
    }
  },
  {
    id: 'antigravity',
    name: 'Antigravity',
    glyph: '⤴',
    color: '#f472b6',
    health: 900,
    walkSpeed: 375,
    jumpVelocity: -960,
    tagline: 'The riser',
    attacks: {
      light: { damage: 42, range: 70, hitstun: 0.14, blockstun: 0.08, knockback: 70, meterGain: 7, startup: 0.05, active: 0.08, recovery: 0.1 },
      medium: { damage: 72, range: 82, hitstun: 0.2, blockstun: 0.12, knockback: 130, meterGain: 11, startup: 0.08, active: 0.1, recovery: 0.15 },
      heavy: { damage: 118, range: 96, hitstun: 0.3, blockstun: 0.18, knockback: 205, meterGain: 16, startup: 0.14, active: 0.1, recovery: 0.22 }
    },
    special: { damage: 96, range: 235, hitstun: 0.26, blockstun: 0.14, knockback: 360, meterGain: 0, startup: 0.1, active: 0.14, recovery: 0.18 },
    superMove: { damage: 280, range: 300, hitstun: 0.48, blockstun: 0.24, knockback: 520, meterGain: 0, startup: 0.14, active: 0.24, recovery: 0.3 },
    moveList: {
      special: 'Terminal Loop — QCB + L',
      super: 'Zero Gravity Review — QCB QCB + H'
    }
  },
  {
    id: 'kimi',
    name: 'Kimi',
    glyph: '⚙',
    color: '#60a5fa',
    health: 980,
    walkSpeed: 335,
    jumpVelocity: -840,
    tagline: 'The long thinker',
    attacks: {
      light: { damage: 52, range: 76, hitstun: 0.16, blockstun: 0.09, knockback: 85, meterGain: 8, startup: 0.06, active: 0.08, recovery: 0.12 },
      medium: { damage: 84, range: 90, hitstun: 0.22, blockstun: 0.13, knockback: 145, meterGain: 12, startup: 0.1, active: 0.1, recovery: 0.17 },
      heavy: { damage: 132, range: 106, hitstun: 0.33, blockstun: 0.19, knockback: 220, meterGain: 18, startup: 0.17, active: 0.1, recovery: 0.25 }
    },
    special: { damage: 110, range: 260, hitstun: 0.3, blockstun: 0.16, knockback: 310, meterGain: 0, startup: 0.12, active: 0.14, recovery: 0.22 },
    superMove: { damage: 320, range: 340, hitstun: 0.52, blockstun: 0.28, knockback: 450, meterGain: 0, startup: 0.18, active: 0.26, recovery: 0.34 },
    moveList: {
      special: 'Context Window — QCF + L',
      super: 'Long Horizon — QCF QCF + H'
    }
  },
  {
    id: 'zcode',
    name: 'Zcode',
    glyph: '⧉',
    color: '#a78bfa',
    health: 940,
    walkSpeed: 350,
    jumpVelocity: -900,
    tagline: 'The zen brute',
    attacks: {
      light: { damage: 50, range: 72, hitstun: 0.15, blockstun: 0.08, knockback: 82, meterGain: 7, startup: 0.06, active: 0.08, recovery: 0.11 },
      medium: { damage: 82, range: 86, hitstun: 0.22, blockstun: 0.13, knockback: 150, meterGain: 12, startup: 0.1, active: 0.09, recovery: 0.16 },
      heavy: { damage: 130, range: 100, hitstun: 0.34, blockstun: 0.2, knockback: 235, meterGain: 18, startup: 0.16, active: 0.11, recovery: 0.24 }
    },
    special: { damage: 112, range: 220, hitstun: 0.3, blockstun: 0.17, knockback: 320, meterGain: 0, startup: 0.11, active: 0.14, recovery: 0.2 },
    superMove: { damage: 310, range: 290, hitstun: 0.5, blockstun: 0.27, knockback: 480, meterGain: 0, startup: 0.18, active: 0.24, recovery: 0.32 },
    moveList: {
      special: 'Zen Commit — QCB + M',
      super: 'Force Push — QCB QCB + H'
    }
  },
  {
    id: 't3',
    name: 'T3',
    glyph: '∴',
    color: '#fb7185',
    health: 910,
    walkSpeed: 345,
    jumpVelocity: -880,
    tagline: 'The fast replier',
    attacks: {
      light: { damage: 44, range: 72, hitstun: 0.15, blockstun: 0.08, knockback: 78, meterGain: 8, startup: 0.05, active: 0.08, recovery: 0.1 },
      medium: { damage: 76, range: 86, hitstun: 0.22, blockstun: 0.13, knockback: 138, meterGain: 12, startup: 0.09, active: 0.09, recovery: 0.15 },
      heavy: { damage: 122, range: 100, hitstun: 0.32, blockstun: 0.19, knockback: 210, meterGain: 17, startup: 0.15, active: 0.1, recovery: 0.22 }
    },
    special: { damage: 100, range: 240, hitstun: 0.28, blockstun: 0.15, knockback: 340, meterGain: 0, startup: 0.1, active: 0.13, recovery: 0.19 },
    superMove: { damage: 290, range: 310, hitstun: 0.5, blockstun: 0.26, knockback: 430, meterGain: 0, startup: 0.16, active: 0.24, recovery: 0.3 },
    moveList: {
      special: 'Latency Spike — QCF + L',
      super: 'T3 Realtime — QCF QCF + H'
    }
  }
]

export function getCharacter(id: string): CharacterDef | undefined {
  const key = id.toLowerCase()
  return ROSTER.find((c) => c.id === key)
}

export function moveList(char: CharacterDef): string {
  return `${char.name} — ${char.tagline}\nSpecial: ${char.moveList.special}\nSuper: ${char.moveList.super}`
}
