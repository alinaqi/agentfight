import { stageLabel, type StageId } from '../game/stages'

/** Painted backgrounds (scripts/stages/), served from public/stages. */
const urlOf = (id: StageId): string => `${import.meta.env?.BASE_URL ?? '/'}stages/${id}.webp`
const images = new Map<StageId, HTMLImageElement>()

/** Reuse the same local artwork for the preview and the match. */
export function preloadArena(id: StageId): void {
  if (typeof Image === 'undefined' || images.has(id)) return
  const image = new Image()
  image.src = urlOf(id)
  images.set(id, image)
}

export function drawArena(ctx: CanvasRenderingContext2D, w: number, h: number, id: StageId): void {
  const image = images.get(id)
  if (image?.complete && image.naturalWidth > 0) {
    ctx.drawImage(image, 0, 0, w, h)
  } else {
    // A first frame (or a failed asset load) should still clear the canvas.
    ctx.fillStyle = '#252138'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#161825'
    ctx.fillRect(0, h * 0.84, w, h * 0.16)
  }
}

export function drawStageLabel(ctx: CanvasRenderingContext2D, w: number, h: number, id: StageId): void {
  const label = stageLabel(id)
  ctx.save()
  ctx.font = '700 12px SFMono-Regular, ui-monospace, monospace'
  ctx.textAlign = 'center'
  const width = ctx.measureText(label).width + 22
  ctx.fillStyle = 'rgba(12,13,20,0.8)'
  ctx.fillRect((w - width) / 2, h - 27, width, 20)
  ctx.fillStyle = '#fff'
  ctx.fillText(label, w / 2, h - 12)
  ctx.restore()
}

/** Watermark, bottom-right on every frame (also lands in recordings). */
export function drawWatermark(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.save()
  ctx.font = '700 13px SFMono-Regular, ui-monospace, monospace'
  ctx.textAlign = 'right'
  ctx.textBaseline = 'bottom'
  ctx.fillStyle = 'rgba(12,13,20,0.55)'
  const text = 'developed with palgu>'
  const width = ctx.measureText(text).width
  ctx.fillRect(w - width - 22, h - 26, width + 14, 20)
  ctx.fillStyle = 'rgba(255,255,255,0.9)'
  ctx.fillText('developed with ', w - 15 - ctx.measureText('palgu>').width, h - 9)
  ctx.fillStyle = '#00d4ff'
  ctx.fillText('palgu>', w - 15, h - 9)
  ctx.restore()
}
