import type { Look } from './looks'
import type { Joints, Point } from './skeleton'
import { HEAD_R } from './skeleton'

export interface Palette {
  primary: string
  secondary: string
  skin: string
  accent: string
  outline: string
}

export interface PartSpec {
  j: Joints
  look: Look
  pal: Palette
  t: number
}

type Ctx = CanvasRenderingContext2D

function disc(ctx: Ctx, p: Point, spec: { r: number; fill: string; stroke?: string }): void {
  ctx.beginPath()
  ctx.arc(p.x, p.y, spec.r, 0, Math.PI * 2)
  ctx.fillStyle = spec.fill
  ctx.fill()
  if (!spec.stroke) return
  ctx.strokeStyle = spec.stroke
  ctx.lineWidth = 3
  ctx.stroke()
}

function poly(ctx: Ctx, pts: number[], fill: string): void {
  ctx.beginPath()
  ctx.moveTo(pts[0], pts[1])
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1])
  ctx.closePath()
  ctx.fillStyle = fill
  ctx.fill()
}

function halo(ctx: Ctx, s: PartSpec): void {
  const { x, y } = s.j.head
  ctx.strokeStyle = s.pal.accent
  ctx.lineWidth = 3
  ctx.beginPath()
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + s.t * 0.8
    const r1 = i % 2 ? 22 : 20
    ctx.moveTo(x - 6 + Math.cos(a) * r1, y + Math.sin(a) * r1)
    ctx.lineTo(x - 6 + Math.cos(a) * (r1 + 9), y + Math.sin(a) * (r1 + 9))
  }
  ctx.stroke()
}

function face(ctx: Ctx, s: PartSpec, color: string): void {
  const { x, y } = s.j.head
  ctx.fillStyle = color
  ctx.fillRect(x + 4, y - 4, 10, 4)
}

function hood(ctx: Ctx, s: PartSpec): void {
  const { x, y } = s.j.head
  poly(ctx, [x - 22, y + 14, x - 14, y - 18, x + 4, y - 22, x + 18, y - 10, x + 20, y + 10], s.pal.secondary)
  ctx.fillStyle = s.pal.skin
  ctx.fillRect(x - 2, y - 8, 20, 18)
  ctx.fillStyle = s.pal.primary
  ctx.fillRect(x + 2, y - 3, 15, 5)
}

function aero(ctx: Ctx, s: PartSpec): void {
  const { x, y } = s.j.head
  poly(ctx, [x - 6, y - 14, x - 34, y - 6, x - 10, y + 2], s.pal.secondary)
  disc(ctx, s.j.head, { r: HEAD_R + 1, fill: s.pal.primary, stroke: s.pal.outline })
  ctx.fillStyle = s.pal.accent
  ctx.fillRect(x + 2, y - 5, 15, 7)
}

function scholar(ctx: Ctx, s: PartSpec): void {
  const { x, y } = s.j.head
  ctx.fillStyle = s.pal.secondary
  ctx.beginPath()
  ctx.arc(x - 2, y - 3, HEAD_R + 1, Math.PI * 0.95, Math.PI * 2.05)
  ctx.fill()
  ctx.strokeStyle = s.pal.accent
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.arc(x + 9, y, 4.5, 0, Math.PI * 2)
  ctx.moveTo(x + 2, y)
  ctx.lineTo(x - 4, y - 1)
  ctx.stroke()
}

function horns(ctx: Ctx, s: PartSpec): void {
  const { x, y } = s.j.head
  poly(ctx, [x - 10, y - 10, x - 20, y - 34, x - 2, y - 14], s.pal.accent)
  poly(ctx, [x + 2, y - 14, x + 10, y - 36, x + 12, y - 8], s.pal.accent)
  face(ctx, s, s.pal.accent)
}

function helmet(ctx: Ctx, s: PartSpec): void {
  const { x, y } = s.j.head
  disc(ctx, s.j.head, { r: HEAD_R + 1, fill: s.pal.primary, stroke: s.pal.outline })
  ctx.fillStyle = s.pal.outline
  ctx.fillRect(x + 1, y - 5, 17, 8)
  ctx.fillStyle = s.pal.accent
  ctx.fillRect(x + 3, y - 3, 13, 3)
  poly(ctx, [x - 4, y - 17, x - 22, y - 12, x - 8, y - 9], s.pal.accent)
}

const HEADS: Record<Look['head'], (ctx: Ctx, s: PartSpec) => void> = {
  halo: (ctx, s) => face(ctx, s, s.pal.secondary),
  hood, aero, scholar, horns, helmet
}

/** Accessory drawn behind the body (halo, cape, scarf, robe). */
export function drawBackExtra(ctx: Ctx, s: PartSpec): void {
  const { hip, shoulder, kneeF, kneeB } = s.j
  const sway = Math.sin(s.t * 5) * 5
  if (s.look.head === 'halo') halo(ctx, s)
  if (s.look.extra === 'robe') poly(ctx, [hip.x - 20, hip.y - 6, hip.x + 20, hip.y - 6, kneeF.x + 12, kneeF.y + 14, kneeB.x - 12, kneeB.y + 14], s.pal.secondary)
  if (s.look.extra === 'cloak') poly(ctx, [shoulder.x - 8, shoulder.y, shoulder.x - 34 + sway, hip.y + 34, hip.x - 4, hip.y + 18], s.pal.secondary)
  if (s.look.extra === 'scarf') scarf(ctx, s, sway)
  if (s.look.extra === 'thrusters') thrusters(ctx, s)
}

function scarf(ctx: Ctx, s: PartSpec, sway: number): void {
  const n = s.j.shoulder
  ctx.strokeStyle = s.pal.accent
  ctx.lineWidth = 7
  ctx.beginPath()
  ctx.moveTo(n.x, n.y - 4)
  ctx.quadraticCurveTo(n.x - 30, n.y - 10 + sway, n.x - 58, n.y + 8 - sway)
  ctx.moveTo(n.x, n.y - 2)
  ctx.quadraticCurveTo(n.x - 24, n.y + 6 - sway, n.x - 46, n.y + 26 + sway)
  ctx.stroke()
}

function thrusters(ctx: Ctx, s: PartSpec): void {
  const flick = 8 + Math.sin(s.t * 40) * 4
  for (const foot of [s.j.footB, s.j.footF]) {
    poly(ctx, [foot.x - 6, foot.y + 2, foot.x + 6, foot.y + 2, foot.x, foot.y + 6 + flick], s.pal.accent)
  }
}

/** Head plus the style-specific headgear. */
export function drawHead(ctx: Ctx, s: PartSpec): void {
  disc(ctx, s.j.head, { r: HEAD_R, fill: s.pal.skin, stroke: s.pal.outline })
  HEADS[s.look.head](ctx, s)
}

/** Front-layer accessories: gauntlets, shoulder pads, fists. */
export function drawFrontExtra(ctx: Ctx, s: PartSpec): void {
  const big = s.look.extra === 'gauntlets'
  if (big) disc(ctx, s.j.shoulder, { r: 15, fill: s.pal.secondary, stroke: s.pal.outline })
  disc(ctx, s.j.handF, { r: big ? 12 : 7, fill: s.pal.accent, stroke: s.pal.outline })
}

export function drawFoot(ctx: Ctx, s: PartSpec, front: boolean): void {
  const foot = front ? s.j.footF : s.j.footB
  disc(ctx, foot, { r: s.look.leg / 2 + 3, fill: front ? s.pal.secondary : s.pal.outline, stroke: s.pal.outline })
}

export function drawBackHand(ctx: Ctx, s: PartSpec): void {
  disc(ctx, s.j.handB, { r: s.look.extra === 'gauntlets' ? 11 : 6, fill: s.pal.secondary, stroke: s.pal.outline })
}
