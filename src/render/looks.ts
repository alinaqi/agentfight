export type HeadStyle = 'halo' | 'hood' | 'helmet' | 'scholar' | 'horns' | 'aero'
export type Extra = 'robe' | 'cloak' | 'thrusters' | 'scarf' | 'gauntlets' | 'trail' | 'none'

export interface Look {
  id: string
  primary: string
  secondary: string
  skin: string
  accent: string
  outline: string
  /** Limb thickness in px for arms / legs. */
  arm: number
  leg: number
  torsoWidth: number
  head: HeadStyle
  extra: Extra
  /** Idle hover height in px (Antigravity floats). */
  hover: number
}

const BASE: Omit<Look, 'id' | 'primary' | 'secondary' | 'skin' | 'accent' | 'head' | 'extra'> = {
  outline: '#0b0c14', arm: 15, leg: 19, torsoWidth: 42, hover: 0
}

const LOOKS: Record<string, Look> = {
  claude: { ...BASE, id: 'claude', primary: '#ff9e4a', secondary: '#c4622a', skin: '#ffe0c2', accent: '#fff1c9', head: 'halo', extra: 'robe' },
  codex: { ...BASE, id: 'codex', primary: '#22e58b', secondary: '#127a4c', skin: '#0d1f17', accent: '#b6ffd9', head: 'hood', extra: 'cloak', arm: 14 },
  antigravity: { ...BASE, id: 'antigravity', primary: '#ff4fc8', secondary: '#8f2a85', skin: '#ffd6f2', accent: '#7af3ff', head: 'aero', extra: 'thrusters', arm: 13, leg: 16, torsoWidth: 36, hover: 7 },
  kimi: { ...BASE, id: 'kimi', primary: '#4aa8ff', secondary: '#24548f', skin: '#e8f2ff', accent: '#ffd36b', head: 'scholar', extra: 'scarf' },
  zcode: { ...BASE, id: 'zcode', primary: '#b88cff', secondary: '#5b3a9e', skin: '#2a1d45', accent: '#ffe066', head: 'horns', extra: 'gauntlets', arm: 21, leg: 24, torsoWidth: 56 },
  t3: { ...BASE, id: 't3', primary: '#ff4d6a', secondary: '#99223a', skin: '#fff0f2', accent: '#ffe14d', head: 'helmet', extra: 'trail', arm: 13, leg: 17, torsoWidth: 34 }
}

const FALLBACK: Look = { ...BASE, id: 'unknown', primary: '#cfd3e6', secondary: '#6b7088', skin: '#f2f3f8', accent: '#ffffff', head: 'helmet', extra: 'none' }

export function lookFor(id: string): Look {
  return LOOKS[id] ?? FALLBACK
}
