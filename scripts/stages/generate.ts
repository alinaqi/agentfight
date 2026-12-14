// Painted stage backgrounds on Replicate (same method as scripts/sprites/generate.ts).
// Usage: node --env-file=<.env with REPLICATE_API_TOKEN> scripts/stages/generate.ts [stage-id ...]
import { mkdir, writeFile } from 'node:fs/promises'

const STYLE =
  'Wide side-on background for a 2D arcade fighting game stage: hand-painted, rich saturated colours, bold clean shapes, ' +
  'cel-shaded like classic 2D fighter backgrounds, matching crisp hand-painted character sprites. Camera at waist height looking ' +
  'straight ahead, horizon at about 60% of the image height. The bottom 18% of the image is EMPTY flat walkable ground ' +
  'spanning the full width, where the fight happens. No people, no characters, no animals, no text, no readable signs, ' +
  'no logos, no watermark.'

export const STAGES: Record<string, string> = {
  'golden-gate': 'San Francisco: the Golden Gate Bridge spans the background across the bay at golden-hour sunset, seen from the ' +
    'Crissy Field waterfront; foreground is a wide flat paved promenade with a low sea wall.',
  'california-street': 'San Francisco: a steep hilly street at dusk with a classic red cable car, colourful Victorian painted-lady ' +
    'houses climbing the hill, overhead cable-car wires and warm street lamps; foreground is a flat cobblestone intersection.',
  'temple-of-heaven': 'Beijing: the round three-tiered blue-roofed Hall of Prayer for Good Harvests at the Temple of Heaven at ' +
    'twilight, white marble terraces and carved balustrades, pine trees; foreground is a flat white marble plaza.',
  'forbidden-city': 'Beijing: a vast Forbidden City courtyard at sunset, deep red palace walls and gates, golden glazed roof tiles, ' +
    'bronze guardian lions, hanging red lanterns; foreground is a flat grey stone courtyard.'
}

const headers = { Authorization: `Bearer ${process.env.REPLICATE_API_TOKEN}`, 'Content-Type': 'application/json', Prefer: 'wait' }
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

const poll = async (url: string): Promise<string> => {
  const p = await (await fetch(url, { headers })).json()
  if (p.status === 'succeeded') return Array.isArray(p.output) ? p.output[0] : p.output
  if (p.status === 'failed' || p.status === 'canceled') throw new Error(`${p.status}: ${p.error}`)
  await sleep(4000)
  return poll(url)
}

const create = async (id: string): Promise<string> => {
  const input = { prompt: `${STAGES[id]} ${STYLE}`, aspect_ratio: '16:9', quality: 'high', output_format: 'png' }
  const res = await fetch('https://api.replicate.com/v1/models/openai/gpt-image-2/predictions', { method: 'POST', headers, body: JSON.stringify({ input }) })
  const p = await res.json()
  if (res.status === 429) return sleep(((p.retry_after ?? 5) + 1) * 1000).then(() => create(id))
  if (!p.urls) throw new Error(`${id}: ${JSON.stringify(p).slice(0, 300)}`)
  return p.status === 'succeeded' ? (Array.isArray(p.output) ? p.output[0] : p.output) : poll(p.urls.get)
}

if (!process.env.REPLICATE_API_TOKEN) throw new Error('REPLICATE_API_TOKEN missing')
await mkdir('art/raw', { recursive: true })
const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(STAGES)
const results = await Promise.allSettled(ids.map(async (id, i) => {
  await sleep(i * 3000)
  const url = await create(id)
  await writeFile(`art/raw/stage-${id}.png`, Buffer.from(await (await fetch(url)).arrayBuffer()))
  console.log(`done ${id}`)
}))
results.forEach((r) => r.status === 'rejected' && console.error(String(r.reason).slice(0, 300)))
