// Runs inside headless Chrome: key out the background, split an 8-pose sheet (4x2) into trimmed poses.
window.sliceSheet = async ({ src, key }) => {
  const img = new Image()
  img.src = src
  await img.decode()
  const W = img.width, H = img.height
  const c = new OffscreenCanvas(W, H)
  const g = c.getContext('2d', { willReadFrequently: true })
  g.drawImage(img, 0, 0)
  const data = g.getImageData(0, 0, W, H)
  const px = data.data
  const magenta = key.toUpperCase() === '#FF00FF'
  for (let i = 0; i < px.length; i += 4) {
    const r = px[i], gr = px[i + 1], b = px[i + 2]
    const keyness = magenta ? Math.min(r, b) - gr : gr - Math.max(r, b)
    const a = 1 - Math.min(1, Math.max(0, (keyness - 45) / 50))
    if (magenta) { const spill = Math.max(0, Math.min(r, b) - gr); px[i] = r - spill * 0.9; px[i + 2] = b - spill * 0.9 }
    else { const spill = Math.max(0, gr - Math.max(r, b)); px[i + 1] = gr - spill * 0.9 }
    px[i + 3] = Math.round(a * 255)
  }
  g.putImageData(data, 0, 0)
  const solid = (x, y) => px[(y * W + x) * 4 + 3] > 140
  const rowOcc = new Array(H).fill(0), colOccByRow = [new Array(W).fill(0), new Array(W).fill(0)]
  for (let y = 0; y < H; y += 1) for (let x = 0; x < W; x += 2) if (solid(x, y)) rowOcc[y] += 1
  const gaps = (occ, lo, hi, limit = 2) => {
    const runs = []
    let start = -1
    for (let i = lo; i < hi; i += 1) {
      const empty = occ[i] <= limit
      if (empty && start < 0) start = i
      if ((!empty || i === hi - 1) && start >= 0) { runs.push({ start, end: i, len: i - start }); start = -1 }
    }
    return runs.filter((r) => r.start > lo && r.end < hi - 1)
  }
  const rowGap = gaps(rowOcc, Math.floor(H * 0.3), Math.floor(H * 0.7)).sort((a, b) => b.len - a.len)[0]
  const split = rowGap ? Math.round((rowGap.start + rowGap.end) / 2) : Math.round(H / 2)
  const bands = [[0, split], [split, H]]
  bands.forEach(([y0, y1], r) => { for (let y = y0; y < y1; y += 1) for (let x = 0; x < W; x += 1) if (solid(x, y)) colOccByRow[r][x] += 1 })
  const cells = []
  bands.forEach(([y0, y1], r) => {
    const occ = colOccByRow[r]
    let found = []
    for (const limit of [2, 6, 14, 30, 60]) {
      found = gaps(occ, 0, W, limit).filter((g) => g.len >= 3)
      if (found.length >= 3) break
    }
    let cuts = found.sort((a, b) => b.len - a.len).slice(0, 3).map((g) => Math.round((g.start + g.end) / 2)).sort((a, b) => a - b)
    if (cuts.length < 3) {
      // Poses overlap: cut at the emptiest column near each grid line instead.
      const near = (x) => { let best = x; for (let i = x - W / 10; i < x + W / 10; i += 1) if (occ[Math.round(i)] < occ[best]) best = Math.round(i); return best }
      cuts = [1, 2, 3].map((k) => cuts.find((c) => Math.abs(c - (k * W) / 4) < W / 8) ?? near(Math.round((k * W) / 4)))
    }
    const edges = [0, ...cuts, W]
    for (let k = 0; k < 4; k += 1) cells.push({ x0: edges[k] ?? 0, x1: edges[k + 1] ?? W, y0, y1 })
  })
  return cells.map((cell) => {
    let minX = W, minY = H, maxX = -1, maxY = -1, mass = 0, sumX = 0
    for (let y = cell.y0; y < cell.y1; y += 1) for (let x = cell.x0; x < cell.x1; x += 1) {
      if (!solid(x, y)) continue
      minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); mass += 1; sumX += x
    }
    if (maxX < 0) return null
    const w = maxX - minX + 1, h = maxY - minY + 1
    const out = new OffscreenCanvas(w, h)
    out.getContext('2d').drawImage(c, minX, minY, w, h, 0, 0, w, h)
    return { canvas: out, w, h, ax: sumX / mass - minX, sheetH: H }
  })
}

/** Pack all poses (already sliced) into one strip atlas scaled so the idle pose is `target` px tall. */
window.buildAtlas = async ({ sheets, target }) => {
  const poses = []
  for (const s of sheets) {
    const cells = await window.sliceSheet(s)
    cells.forEach((cell, i) => poses.push({ name: s.names[i], cell }))
  }
  const idle = poses.find((p) => p.name === 'idle').cell
  // Sheets can come back at different resolutions: normalise by sheet height.
  const base = target / idle.h * idle.sheetH
  const pad = 4
  let x = 0
  const frames = {}
  for (const p of poses) {
    if (!p.cell) continue
    const scale = base / p.cell.sheetH
    const w = Math.ceil(p.cell.w * scale), h = Math.ceil(p.cell.h * scale)
    frames[p.name] = { x, y: 0, w, h, ax: Math.round(p.cell.ax * scale) }
    p.scale = scale
    x += w + pad
  }
  const H = Math.max(...Object.values(frames).map((f) => f.h))
  const atlas = new OffscreenCanvas(x, H)
  const g = atlas.getContext('2d')
  g.imageSmoothingQuality = 'high'
  for (const p of poses) {
    const f = frames[p.name]
    if (f) g.drawImage(p.cell.canvas, f.x, f.y, f.w, f.h)
  }
  const blob = await atlas.convertToBlob({ type: 'image/webp', quality: 0.86 })
  const buf = new Uint8Array(await blob.arrayBuffer())
  let bin = ''
  for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000))
  const missing = poses.filter((p) => !p.cell).map((p) => p.name)
  const f = frames.idle
  const portrait = new OffscreenCanvas(f.w, f.h)
  portrait.getContext('2d').drawImage(atlas, f.x, f.y, f.w, f.h, 0, 0, f.w, f.h)
  const pbuf = new Uint8Array(await (await portrait.convertToBlob({ type: 'image/webp', quality: 0.86 })).arrayBuffer())
  let pbin = ''
  for (let i = 0; i < pbuf.length; i += 0x8000) pbin += String.fromCharCode(...pbuf.subarray(i, i + 0x8000))
  return { webp: btoa(bin), portrait: btoa(pbin), frames, missing }
}
