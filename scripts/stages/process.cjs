// Convert art/raw/stage-<id>.png into public/stages/<id>.webp (1280x720) using headless Chrome.
// Usage: node scripts/stages/process.cjs <path to playwright-core>
const fs = require('node:fs')
const { chromium } = require(process.argv[2])
const IDS = ['golden-gate', 'california-street', 'temple-of-heaven', 'forbidden-city']
;(async () => {
  const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true })
  const page = await browser.newPage()
  for (const id of IDS) {
    const src = `data:image/png;base64,${fs.readFileSync(`art/raw/stage-${id}.png`).toString('base64')}`
    const b64 = await page.evaluate(async (src) => {
      const img = new Image(); img.src = src; await img.decode()
      const c = new OffscreenCanvas(1280, 720)
      const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'
      const scale = Math.max(1280 / img.width, 720 / img.height)
      g.drawImage(img, (1280 - img.width * scale) / 2, (720 - img.height * scale) / 2, img.width * scale, img.height * scale)
      const buf = new Uint8Array(await (await c.convertToBlob({ type: 'image/webp', quality: 0.82 })).arrayBuffer())
      let bin = ''; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000))
      return btoa(bin)
    }, src)
    fs.writeFileSync(`public/stages/${id}.webp`, Buffer.from(b64, 'base64'))
    console.log(id, Math.round(fs.statSync(`public/stages/${id}.webp`).size / 1024) + 'KB')
  }
  await browser.close()
})()
