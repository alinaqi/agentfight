import { FLOOR, type FighterState } from '../game/state'
import { drawBackExtra, drawBackHand, drawFoot, drawFrontExtra, drawHead, type Palette, type PartSpec } from './accessories'
import { lookFor, type Look } from './looks'
import { attackDef, createJoints, jointPositions, poseFor, strikeTarget, type Joints, type Point } from './pose'

type Ctx = CanvasRenderingContext2D

const J = createJoints()
const FLASH: Palette = { primary: '#ffffff', secondary: '#ffffff', skin: '#ffffff', accent: '#ffffff', outline: '#ffffff' }
const GROUNDED_HOVER = new Set(['idle', 'walk', 'crouch', 'block', 'blockstun', 'attack', 'special', 'super', 'win'])

function limb(ctx: Ctx, pts: [Point, Point, Point], style: { width: number; color: string; outline: string }): void {
  ctx.beginPath()
  ctx.moveTo(pts[0].x, pts[0].y)
  ctx.lineTo(pts[1].x, pts[1].y)
  ctx.lineTo(pts[2].x, pts[2].y)
  ctx.strokeStyle = style.outline
  ctx.lineWidth = style.width + 6
  ctx.stroke()
  ctx.strokeStyle = style.color
  ctx.lineWidth = style.width
  ctx.stroke()
}

function torso(ctx: Ctx, s: PartSpec): void {
  const { hip, shoulder } = s.j
  ctx.beginPath()
  ctx.moveTo(hip.x, hip.y)
  ctx.lineTo(shoulder.x, shoulder.y + 4)
  ctx.strokeStyle = s.pal.outline
  ctx.lineWidth = s.look.torsoWidth + 6
  ctx.stroke()
  ctx.strokeStyle = s.pal.primary
  ctx.lineWidth = s.look.torsoWidth
  ctx.stroke()
  ctx.strokeStyle = s.pal.accent
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(hip.x + 6, hip.y - 8)
  ctx.lineTo((hip.x + shoulder.x) / 2 + 8, (hip.y + shoulder.y) / 2)
  ctx.stroke()
}

function drawRig(ctx: Ctx, s: PartSpec): void {
  const { j, look, pal } = s
  const back = { width: look.arm, color: pal.secondary, outline: pal.outline }
  drawBackExtra(ctx, s)
  limb(ctx, [j.shoulder, j.elbowB, j.handB], back)
  drawBackHand(ctx, s)
  limb(ctx, [j.hip, j.kneeB, j.footB], { ...back, width: look.leg })
  drawFoot(ctx, s, false)
  torso(ctx, s)
  limb(ctx, [j.hip, j.kneeF, j.footF], { width: look.leg, color: pal.primary, outline: pal.outline })
  drawFoot(ctx, s, true)
  drawHead(ctx, s)
  limb(ctx, [j.shoulder, j.elbowF, j.handF], { width: look.arm, color: pal.primary, outline: pal.outline })
  drawFrontExtra(ctx, s)
}

function silhouette(ctx: Ctx, j: Joints, style: { color: string; width: number }): void {
  ctx.strokeStyle = style.color
  ctx.lineWidth = style.width
  ctx.beginPath()
  for (const [a, b, c] of [[j.hip, j.kneeF, j.footF], [j.hip, j.kneeB, j.footB], [j.shoulder, j.elbowF, j.handF], [j.hip, j.shoulder, j.head]]) {
    ctx.moveTo(a.x, a.y)
    ctx.lineTo(b.x, b.y)
    ctx.lineTo(c.x, c.y)
  }
  ctx.stroke()
}

function afterimages(ctx: Ctx, f: FighterState, look: Look): void {
  const moving = f.state === 'dash' || f.state === 'backdash' || f.attackPhase === 'active' || f.state === 'super'
  if (look.extra !== 'trail' || !moving) return
  const dir = f.state === 'backdash' ? 1 : -1
  for (const [offset, alpha] of [[26, 0.28], [52, 0.13]]) {
    ctx.save()
    ctx.globalAlpha *= alpha
    ctx.translate(offset * dir, 0)
    silhouette(ctx, J, { color: look.primary, width: look.leg + 4 })
    ctx.restore()
  }
}

function strikeTrail(ctx: Ctx, f: FighterState, look: Look): void {
  if (f.attackPhase !== 'active' || f.attackKind === 'throw') return
  const a = attackDef(f)
  if (!a || a.projectile) return
  const from = J.footF.x > J.handF.x ? J.footF : J.handF
  const to = strikeTarget(f, a)
  const endX = Math.max(from.x, a.range)
  ctx.globalAlpha *= 0.55
  ctx.strokeStyle = look.accent
  ctx.lineWidth = f.attackKind === 'super' ? 18 : f.attackKind === 'heavy' ? 12 : 8
  ctx.beginPath()
  ctx.moveTo(from.x, from.y)
  ctx.lineTo(endX, -to.h)
  ctx.stroke()
  ctx.globalAlpha /= 0.55
}

function auras(ctx: Ctx, f: FighterState, spec: { look: Look; t: number }): void {
  const midY = (J.hip.y + J.head.y) / 2
  if (f.state === 'super' || f.state === 'special') {
    ctx.globalAlpha *= 0.25 + 0.15 * Math.sin(spec.t * 30)
    ctx.fillStyle = spec.look.primary
    ctx.beginPath()
    ctx.ellipse(J.hip.x, midY, f.state === 'super' ? 70 : 52, 100, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalAlpha = f.invuln > 0 ? 0.45 : 1
  }
  if (!f.armor) return
  ctx.strokeStyle = '#ffd166'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.ellipse(J.hip.x, midY, 46, 92, 0, 0, Math.PI * 2)
  ctx.stroke()
}

function guardShield(ctx: Ctx, f: FighterState): void {
  if (f.state !== 'block' && f.state !== 'blockstun') return
  const low = f.guard === 'low' || f.crouching
  ctx.strokeStyle = low ? '#38bdf8' : '#ffffff'
  ctx.lineWidth = 5
  ctx.globalAlpha *= f.state === 'blockstun' ? 0.95 : 0.5
  ctx.beginPath()
  ctx.arc(10, low ? -48 : -98, low ? 48 : 70, -0.9, 0.9)
  ctx.stroke()
}

function shadow(ctx: Ctx, f: FighterState): void {
  const scale = Math.max(0.35, 1 + f.y / 300)
  ctx.fillStyle = 'rgba(0,0,0,0.35)'
  ctx.beginPath()
  ctx.ellipse(f.x, FLOOR + 4, 50 * scale, 11 * scale, 0, 0, Math.PI * 2)
  ctx.fill()
}

function hoverLift(f: FighterState, look: Look, t: number): number {
  if (!look.hover || !f.onGround || !GROUNDED_HOVER.has(f.state)) return 0
  return look.hover * (0.7 + 0.3 * Math.sin(t * 3))
}

function paletteFor(f: FighterState, look: Look): Palette {
  const hurt = (f.state === 'hitstun' || f.state === 'juggle') && f.stateTime < 0.08
  return hurt ? FLASH : look
}

/** Draws an articulated fighter: pose solved from engine state, styled per agent. */
export function drawFighter(ctx: Ctx, f: FighterState, t: number): void {
  const look = lookFor(f.char.id)
  jointPositions(poseFor(f, t), J)
  shadow(ctx, f)
  ctx.save()
  ctx.translate(f.x, FLOOR + f.y - hoverLift(f, look, t))
  ctx.scale(f.facing, 1)
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.globalAlpha = f.invuln > 0 && Math.floor(t * 30) % 2 ? 0.45 : 1
  afterimages(ctx, f, look)
  auras(ctx, f, { look, t })
  drawRig(ctx, { j: J, look, pal: paletteFor(f, look), t })
  strikeTrail(ctx, f, look)
  guardShield(ctx, f)
  ctx.restore()
}
