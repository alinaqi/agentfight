// Slice art/raw/<id>-{a,b}.png into public/sprites/<id>.webp + <id>.json using headless Chrome.
// Usage: node scripts/sprites/process.cjs <path to playwright-core> [id ...]
const fs = require('node:fs')
const path = require('node:path')
const { chromium } = require(process.argv[2])
const POSES_A = ['idle', 'walk', 'crouch', 'jump', 'jab', 'kick', 'heavy', 'block']
const POSES_B = ['hit', 'down', 'win', 'special', 'super', 'sweep', 'grab', 'dash']
const KEY = { codex: '#FF00FF' }
const IDS = process.argv.slice(3).length ? process.argv.slice(3) : ['claude', 'codex', 'antigravity', 'kimi', 'zcode', 't3']
const TARGET = 340 // idle pose height in atlas px (drawn ~170 px tall: crisp at 2x DPR)
const uri = (f) => `data:image/png;base64,${fs.readFileSync(f).toString('base64')}`

;(async () => {
  const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true })
  const page = await browser.newPage()
  await page.setContent('<html><body></body></html>')
  await page.addScriptTag({ path: path.join(__dirname, 'slice.page.js') })
  fs.mkdirSync('public/sprites', { recursive: true })
  for (const id of IDS) {
    const key = KEY[id] ?? '#00FF00'
    const sheets = [
      { src: uri(`art/raw/${id}-a.png`), key, names: POSES_A },
      { src: uri(`art/raw/${id}-b.png`), key, names: POSES_B }
    ]
    const { webp, portrait, frames, missing } = await page.evaluate((args) => window.buildAtlas(args), { sheets, target: TARGET })
    fs.writeFileSync(`public/sprites/${id}.webp`, Buffer.from(webp, 'base64'))
    fs.writeFileSync(`public/sprites/${id}-portrait.webp`, Buffer.from(portrait, 'base64'))
    fs.writeFileSync(`public/sprites/${id}.json`, JSON.stringify({ target: TARGET, frames }, null, 1))
    console.log(id, Object.keys(frames).length, 'poses', missing.length ? `missing ${missing}` : '', `${Math.round(fs.statSync(`public/sprites/${id}.webp`).size / 1024)}KB`)
  }
  await browser.close()
})()
