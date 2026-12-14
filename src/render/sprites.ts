import { FLOOR, type FighterState } from '../game/state'
import { spritePose } from './sprite-pose'

interface Frame { x: number; y: number; w: number; h: number; ax: number }
interface Sheet { img: HTMLImageElement; white: HTMLCanvasElement; frames: Record<string, Frame>; target: number }

type Ctx = CanvasRenderingContext2D

/** On-screen height of the idle pose. Bigger characters stand taller. */
const DRAW_HEIGHT: Record<string, number> = { zcode: 188, t3: 176 }
const DEFAULT_HEIGHT = 172
const sheets = new Map<string, Sheet | 'loading' | 'failed'>()
const base = (): string => (typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL) || '/'

export function spriteUrl(id: string, kind: 'atlas' | 'portrait' | 'meta'): string {
  const file = kind === 'atlas' ? `${id}.webp` : kind === 'portrait' ? `${id}-portrait.webp` : `${id}.json`
  return `${base()}sprites/${file}`
}

/** White silhouette of the atlas, built once, for hit flashes. */
function silhouette(img: HTMLImageElement): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = img.width
  c.height = img.height
  const g = c.getContext('2d')
  if (!g) return c
  g.drawImage(img, 0, 0)
  g.globalCompositeOperation = 'source-in'
  g.fillStyle = '#ffffff'
  g.fillRect(0, 0, c.width, c.height)
  return c
}

async function load(id: string): Promise<void> {
  sheets.set(id, 'loading')
  try {
    const meta = await (await fetch(spriteUrl(id, 'meta'))).json() as { target: number; frames: Record<string, Frame> }
    const img = new Image()
    img.src = spriteUrl(id, 'atlas')
    await img.decode()
    sheets.set(id, { img, white: silhouette(img), frames: meta.frames, target: meta.target })
  } catch {
    sheets.set(id, 'failed')
  }
}

/** Start loading the illustrated atlases for these characters (only what a match needs). */
export function preloadSprites(ids: readonly string[]): void {
  if (typeof document === 'undefined') return
  for (const id of ids) if (!sheets.has(id)) void load(id)
}

function ready(id: string): Sheet | null {
  const sheet = sheets.get(id)
  return sheet && sheet !== 'loading' && sheet !== 'failed' ? sheet : null
}

interface Motion { dx: number; sx: number; sy: number; alpha: number; flash: boolean }

/** Small procedural motion layered on the still poses so they feel alive. */
function motion(f: FighterState, t: number): Motion {
  const m: Motion = { dx: 0, sx: 1, sy: 1, alpha: 1, flash: false }
  if (f.state === 'idle' || f.state === 'block') m.sy = 1 + Math.sin(t * 3.2 + f.index) * 0.012
  if (f.attackPhase === 'startup') m.sx = 0.97
  if (f.attackPhase === 'active') m.dx = 6
  const hurt = f.state === 'hitstun' || f.state === 'juggle' || f.state === 'blockstun'
  if (hurt && f.stateTime < 0.16) m.dx = Math.sin(f.stateTime * 120) * 4 - 4
  m.flash = (f.state === 'hitstun' || f.state === 'juggle') && f.stateTime < 0.08
  if (f.invuln > 0 && f.state !== 'knockdown' && Math.floor(f.invuln * 16) % 2 === 0) m.alpha = 0.55
  return m
}

function shadow(ctx: Ctx, f: FighterState, width: number): void {
  const lift = Math.min(1, -f.y / 260)
  ctx.fillStyle = `rgba(0,0,0,${0.35 * (1 - lift * 0.6)})`
  ctx.beginPath()
  ctx.ellipse(f.x, FLOOR + 2, width * (1 - lift * 0.4), 12 * (1 - lift * 0.4), 0, 0, Math.PI * 2)
  ctx.fill()
}

function aura(ctx: Ctx, f: FighterState, t: number): void {
  if (f.state !== 'special' && f.state !== 'super') return
  const r = (f.state === 'super' ? 120 : 90) + Math.sin(t * 30) * 6
  const cy = FLOOR + f.y - 90
  const g = ctx.createRadialGradient(f.x, cy, 10, f.x, cy, r)
  g.addColorStop(0, `${f.char.color}aa`)
  g.addColorStop(1, `${f.char.color}00`)
  ctx.fillStyle = g
  ctx.fillRect(f.x - r, cy - r, r * 2, r * 2)
}

interface Blit { sheet: Sheet; frame: Frame; scale: number; m: Motion }

function blit(ctx: Ctx, f: FighterState, b: Blit, x = f.x): void {
  ctx.save()
  ctx.translate(x + b.m.dx * f.facing, FLOOR + f.y)
  ctx.scale(f.facing * b.scale * b.m.sx, b.scale * b.m.sy)
  const { frame } = b
  ctx.drawImage(b.sheet.img, frame.x, frame.y, frame.w, frame.h, -frame.ax, -frame.h, frame.w, frame.h)
  if (b.m.flash) {
    ctx.globalAlpha = 0.75
    ctx.drawImage(b.sheet.white, frame.x, frame.y, frame.w, frame.h, -frame.ax, -frame.h, frame.w, frame.h)
  }
  ctx.restore()
}

/** Speedsters leave afterimages while dashing or striking. */
function afterimages(ctx: Ctx, f: FighterState, b: Blit): void {
  const fast = f.state === 'dash' || (f.char.id === 't3' && f.attackPhase === 'active')
  if (!fast) return
  for (const i of [2, 1]) {
    ctx.globalAlpha = 0.18 * (3 - i) * b.m.alpha
    blit(ctx, f, { ...b, m: { ...b.m, flash: false } }, f.x - f.facing * i * 22)
  }
  ctx.globalAlpha = 1
}

/** Draw the illustrated sprite. Returns false while the art is still loading. */
export function drawSpriteFighter(ctx: Ctx, f: FighterState, t: number): boolean {
  const sheet = ready(f.char.id)
  if (!sheet) return false
  const frame = sheet.frames[spritePose(f)] ?? sheet.frames.idle
  const scale = (DRAW_HEIGHT[f.char.id] ?? DEFAULT_HEIGHT) / sheet.target
  const b: Blit = { sheet, frame, scale, m: motion(f, t) }
  shadow(ctx, f, 52)
  aura(ctx, f, t)
  afterimages(ctx, f, b)
  ctx.globalAlpha = b.m.alpha
  blit(ctx, f, b)
  ctx.globalAlpha = 1
  return true
}
