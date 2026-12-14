// Character pose-sheet jobs for Replicate (same method as halloween-video/scripts/image.ts).
export interface SheetJob { name: string; prompt: string; refs: string[] }

export const POSES_A = ['idle', 'walk', 'crouch', 'jump', 'jab', 'kick', 'heavy', 'block'] as const
export const POSES_B = ['hit', 'down', 'win', 'special', 'super', 'sweep', 'grab', 'dash'] as const

/** Chroma key per character: never a colour the character wears. */
export const KEY: Record<string, string> = { codex: '#FF00FF' }
export const keyOf = (id: string): string => KEY[id] ?? '#00FF00'

const CHARACTERS: Record<string, string> = {
  claude: 'a calm warrior-monk sage: warm terracotta orange #D97757 martial-arts robe with cream cloth wraps on forearms and shins, ' +
    'a softly glowing cream starburst halo of short rays floating behind the head, short dark hair, serene focused face, cloth sandals',
  codex: 'a street hacker brawler: emerald green #10A37F zip hoodie with the hood up, black tactical joggers, chunky white sneakers, ' +
    'a sleek black visor across the eyes glowing with mint-green code lines, fingerless black gloves, lean athletic build',
  antigravity: 'an aerial martial artist: magenta #FF4FD8 and white flight suit with a sharp fin-crested helmet and cyan visor, ' +
    'chunky jet boots with small thruster nozzles at the heels, light agile build, confident grin',
  kimi: 'a scholar fighter: deep blue #3D7BFF long belted coat over a white shirt, a very long flowing golden-yellow scarf, ' +
    'round thin glasses, neat dark hair, calm thoughtful face, elegant martial stance',
  zcode: 'a huge horned brute: violet #8B5CF6 heavy plate armour, massive spiked shoulder pads, oversized gauntlet fists, ' +
    'two short curved horns on a dark helmet, glowing yellow eyes, towering broad build',
  t3: 'a slim speedster: crimson #FF3B5C aerodynamic racing suit with a yellow lightning stripe, a smooth helmet with a dark visor, ' +
    'lightweight running shoes, wiry fast build, leaning eager stance'
}

const STYLE =
  'Original character art for a 2D arcade fighting game: hand-painted sprite style, bold clean dark outlines, cel shading, ' +
  'vibrant saturated colours, appealing stylised proportions (about 6 heads tall), full body always visible head to toe. '

const LAYOUT = (key: string, poses: string): string =>
  'A sprite pose sheet of ONE character: exactly 8 full-body poses arranged as a 4-column by 2-row grid, each pose entirely ' +
  'inside its own cell with generous empty space between poses so nothing touches or overlaps. Every pose is in side profile ' +
  `facing RIGHT. All poses at the same scale. Poses in reading order: ${poses}. ` +
  'No energy effects, no projectiles, no motion lines, no props, no floor, no cast shadows. ' +
  `Background: perfectly flat solid pure ${key} chroma-key colour everywhere, no gradient, no texture. No text, no labels, no numbers, no logos.`

const A = '1 fighting stance ready to fight, 2 walking forward mid-step, 3 crouching low guard, 4 mid-air jump with knees tucked, ' +
  '5 quick straight jab punch with the front arm fully extended at head height, 6 front kick with the leg fully extended straight forward at waist height, ' +
  '7 heavy lunging power punch with the whole body behind it, 8 standing block with both forearms raised in front of the face'
const B = '1 hurt recoil with head snapped back and body bent backwards, 2 knocked out lying flat on the back on the ground, ' +
  '3 triumphant victory pose with a fist raised, 4 special move thrusting both open palms forward, ' +
  '5 ultimate super attack in a dramatic full-power lunging strike, 6 crouching low sweep kick with the leg extended along the ground, ' +
  '7 grabbing forward with both arms to throw the opponent, 8 dashing forward leaning low and fast'

const sheet = (id: string, which: 'a' | 'b'): SheetJob => {
  const who = `The character is ${CHARACTERS[id]}. `
  if (which === 'b') {
    return { name: `${id}-b`, refs: [`art/raw/${id}-a.png`],
      prompt: 'Image 1 is this character\'s existing pose sheet: keep the character design, colours, proportions and art style EXACTLY the same. ' + who + STYLE + LAYOUT(keyOf(id), B) }
  }
  const refs = process.env.STYLE_REF && id !== 'claude' ? ['art/raw/claude-a.png'] : []
  const styleRef = refs.length ? 'Image 1 is ONLY a style reference: match its rendering, outline weight, shading and scale, but draw a completely different character. ' : ''
  return { name: `${id}-a`, refs, prompt: styleRef + who + STYLE + LAYOUT(keyOf(id), A) }
}

export const IDS = Object.keys(CHARACTERS)
export const jobsFor = (which: 'a' | 'b', ids: string[] = IDS): SheetJob[] => ids.map((id) => sheet(id, which))
