import type { CharacterDef } from './types'

export const ROSTER: CharacterDef[] = [
  {
    id: 'claude',
    name: 'Claude Code',
    glyph: 'λ',
    color: '#ffb45c',
    health: 1000,
    walkSpeed: 330,
    jumpVelocity: -880,
    tagline: 'The careful one',
    attacks: {
      light: { damage: 55, range: 72, hitstun: 0.16, blockstun: 0.09, knockback: 45, meterGain: 8, startup: 0.06, active: 0.08, recovery: 0.12, height: [90, 128], guard: 'mid' },
      medium: { damage: 88, range: 86, hitstun: 0.23, blockstun: 0.13, knockback: 65, meterGain: 12, startup: 0.1, active: 0.09, recovery: 0.18, height: [56, 118], guard: 'mid', lunge: 90 },
      heavy: { damage: 138, range: 100, hitstun: 0.34, blockstun: 0.2, knockback: 95, meterGain: 18, startup: 0.16, active: 0.1, recovery: 0.26, height: [48, 124], guard: 'mid', lunge: 130 }
    },
    special: { damage: 118, range: 460, hitstun: 0.32, blockstun: 0.18, knockback: 90, meterGain: 0, startup: 0.12, active: 0.14, recovery: 0.22, chipRatio: 0.22, guard: 'mid', projectile: { speed: 620, height: 88, radius: 16 } },
    superMove: { damage: 330, range: 185, hitstun: 0.55, blockstun: 0.3, knockback: 150, meterGain: 0, startup: 0.18, active: 0.24, recovery: 0.36, height: [20, 148], guard: 'mid', lunge: 260, launch: 520 },
    moveList: {
      special: 'Prompt Injection — Q (25 meter, ranged beam)',
      super: 'Context Window Crash — R (100 meter, lunging launcher)'
    }
  },
  {
    id: 'codex',
    name: 'Codex',
    glyph: '⌘',
    color: '#2bff9b',
    health: 950,
    walkSpeed: 355,
    jumpVelocity: -860,
    tagline: 'The shipper',
    attacks: {
      light: { damage: 48, range: 74, hitstun: 0.15, blockstun: 0.08, knockback: 40, meterGain: 7, startup: 0.05, active: 0.08, recovery: 0.11, height: [92, 126], guard: 'mid' },
      medium: { damage: 80, range: 90, hitstun: 0.21, blockstun: 0.12, knockback: 60, meterGain: 11, startup: 0.09, active: 0.09, recovery: 0.16, height: [54, 114], guard: 'mid', lunge: 140 },
      heavy: { damage: 128, range: 104, hitstun: 0.32, blockstun: 0.18, knockback: 90, meterGain: 17, startup: 0.15, active: 0.11, recovery: 0.24, height: [8, 52], guard: 'low', lunge: 160 }
    },
    special: { damage: 105, range: 145, hitstun: 0.28, blockstun: 0.15, knockback: 110, meterGain: 0, startup: 0.09, active: 0.16, recovery: 0.2, height: [40, 120], guard: 'mid', lunge: 420 },
    superMove: { damage: 300, range: 195, hitstun: 0.5, blockstun: 0.26, knockback: 140, meterGain: 0, startup: 0.15, active: 0.26, recovery: 0.32, height: [24, 140], guard: 'mid', lunge: 380, launch: 460 },
    moveList: {
      special: 'Sandbox Escape — Q (25 meter, rushing dash strike)',
      super: 'Merge Conflict — R (100 meter, full-speed blitz)'
    }
  },
  {
    id: 'antigravity',
    name: 'Antigravity',
    glyph: '⤴',
    color: '#ff5bd0',
    health: 900,
    walkSpeed: 375,
    jumpVelocity: -960,
    tagline: 'The riser',
    attacks: {
      light: { damage: 42, range: 70, hitstun: 0.14, blockstun: 0.08, knockback: 38, meterGain: 7, startup: 0.05, active: 0.08, recovery: 0.1, height: [94, 130], guard: 'mid' },
      medium: { damage: 72, range: 84, hitstun: 0.2, blockstun: 0.12, knockback: 55, meterGain: 11, startup: 0.08, active: 0.1, recovery: 0.15, height: [72, 145], guard: 'overhead', lunge: 110 },
      heavy: { damage: 118, range: 96, hitstun: 0.3, blockstun: 0.18, knockback: 75, meterGain: 16, startup: 0.14, active: 0.1, recovery: 0.22, height: [40, 155], guard: 'mid', launch: 540 }
    },
    special: { damage: 96, range: 130, hitstun: 0.28, blockstun: 0.14, knockback: 85, meterGain: 0, startup: 0.09, active: 0.15, recovery: 0.18, height: [30, 165], guard: 'overhead', lunge: 240, launch: 620 },
    superMove: { damage: 280, range: 190, hitstun: 0.48, blockstun: 0.24, knockback: 130, meterGain: 0, startup: 0.14, active: 0.24, recovery: 0.3, height: [16, 175], guard: 'overhead', lunge: 300, launch: 740 },
    moveList: {
      special: 'Terminal Loop — Q (25 meter, anti-air overhead lift)',
      super: 'Zero Gravity Review — R (100 meter, skyward launch)'
    }
  },
  {
    id: 'kimi',
    name: 'Kimi',
    glyph: '⚙',
    color: '#55b6ff',
    health: 980,
    walkSpeed: 335,
    jumpVelocity: -840,
    tagline: 'The long thinker',
    attacks: {
      light: { damage: 52, range: 82, hitstun: 0.16, blockstun: 0.09, knockback: 48, meterGain: 8, startup: 0.06, active: 0.08, recovery: 0.12, height: [88, 124], guard: 'mid' },
      medium: { damage: 84, range: 102, hitstun: 0.22, blockstun: 0.13, knockback: 72, meterGain: 12, startup: 0.1, active: 0.1, recovery: 0.17, height: [56, 116], guard: 'mid' },
      heavy: { damage: 132, range: 122, hitstun: 0.33, blockstun: 0.19, knockback: 105, meterGain: 18, startup: 0.17, active: 0.1, recovery: 0.25, height: [48, 122], guard: 'mid' }
    },
    special: { damage: 110, range: 540, hitstun: 0.3, blockstun: 0.16, knockback: 95, meterGain: 0, startup: 0.12, active: 0.14, recovery: 0.22, guard: 'mid', projectile: { speed: 540, height: 82, radius: 20 } },
    superMove: { damage: 320, range: 640, hitstun: 0.52, blockstun: 0.28, knockback: 160, meterGain: 0, startup: 0.18, active: 0.26, recovery: 0.34, guard: 'mid', projectile: { speed: 760, height: 86, radius: 28 } },
    moveList: {
      special: 'Context Window — Q (25 meter, long-horizon orb)',
      super: 'Long Horizon — R (100 meter, full-screen beam cannon)'
    }
  },
  {
    id: 'zcode',
    name: 'Zcode',
    glyph: '⧉',
    color: '#c49bff',
    health: 1060,
    walkSpeed: 325,
    jumpVelocity: -870,
    tagline: 'The zen brute',
    attacks: {
      light: { damage: 54, range: 74, hitstun: 0.16, blockstun: 0.09, knockback: 50, meterGain: 7, startup: 0.06, active: 0.08, recovery: 0.11, height: [88, 126], guard: 'mid' },
      medium: { damage: 90, range: 88, hitstun: 0.23, blockstun: 0.14, knockback: 78, meterGain: 12, startup: 0.1, active: 0.09, recovery: 0.16, height: [52, 118], guard: 'mid', lunge: 100 },
      heavy: { damage: 148, range: 104, hitstun: 0.36, blockstun: 0.22, knockback: 125, meterGain: 18, startup: 0.16, active: 0.11, recovery: 0.24, height: [44, 132], guard: 'overhead', armor: true, lunge: 120 }
    },
    special: { damage: 126, range: 138, hitstun: 0.32, blockstun: 0.19, knockback: 135, meterGain: 0, startup: 0.11, active: 0.15, recovery: 0.2, height: [32, 134], guard: 'mid', armor: true, lunge: 280 },
    superMove: { damage: 345, range: 185, hitstun: 0.54, blockstun: 0.29, knockback: 180, meterGain: 0, startup: 0.18, active: 0.24, recovery: 0.32, height: [16, 150], guard: 'mid', armor: true, lunge: 320, launch: 560 },
    moveList: {
      special: 'Zen Commit — Q (25 meter, armored shoulder charge)',
      super: 'Force Push — R (100 meter, armored earth-shatter)'
    }
  },
  {
    id: 't3',
    name: 'T3',
    glyph: '∴',
    color: '#ff5f7a',
    health: 910,
    walkSpeed: 385,
    jumpVelocity: -890,
    tagline: 'The fast replier',
    attacks: {
      light: { damage: 44, range: 74, hitstun: 0.16, blockstun: 0.08, knockback: 35, meterGain: 9, startup: 0.04, active: 0.08, recovery: 0.09, height: [90, 126], guard: 'mid', lunge: 70 },
      medium: { damage: 76, range: 88, hitstun: 0.22, blockstun: 0.13, knockback: 52, meterGain: 13, startup: 0.08, active: 0.09, recovery: 0.14, height: [8, 48], guard: 'low', lunge: 150 },
      heavy: { damage: 122, range: 100, hitstun: 0.32, blockstun: 0.19, knockback: 82, meterGain: 18, startup: 0.13, active: 0.1, recovery: 0.2, height: [50, 124], guard: 'mid', lunge: 180 }
    },
    special: { damage: 100, range: 440, hitstun: 0.28, blockstun: 0.15, knockback: 75, meterGain: 0, startup: 0.08, active: 0.13, recovery: 0.17, guard: 'low', projectile: { speed: 740, height: 32, radius: 14 } },
    superMove: { damage: 290, range: 210, hitstun: 0.5, blockstun: 0.26, knockback: 135, meterGain: 0, startup: 0.13, active: 0.24, recovery: 0.28, height: [20, 144], guard: 'mid', lunge: 440, launch: 500 },
    moveList: {
      special: 'Latency Spike — Q (25 meter, low-skimming packet)',
      super: 'T3 Realtime — R (100 meter, instant cross-arena burst)'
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
