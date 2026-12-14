// Generate pose sheets on Replicate.
// Usage: node --env-file=<path to .env with REPLICATE_API_TOKEN> scripts/sprites/generate.ts <a|b> [id ...]
import { mkdir, writeFile } from 'node:fs/promises'
import { readFileSync } from 'node:fs'
import { IDS, jobsFor, type SheetJob } from './jobs.ts'

const MODEL = process.env.SPRITE_MODEL ?? 'openai/gpt-image-2'
const headers = { Authorization: `Bearer ${process.env.REPLICATE_API_TOKEN}`, 'Content-Type': 'application/json', Prefer: 'wait' }
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
const dataUri = (f: string) => `data:image/png;base64,${readFileSync(f).toString('base64')}`

const poll = async (url: string): Promise<string> => {
  const p = await (await fetch(url, { headers })).json()
  if (p.status === 'succeeded') return Array.isArray(p.output) ? p.output[0] : p.output
  if (p.status === 'failed' || p.status === 'canceled') throw new Error(`${p.status}: ${p.error}`)
  await sleep(4000)
  return poll(url)
}

const create = async (j: SheetJob): Promise<string> => {
  const input = MODEL === 'openai/gpt-image-2'
    ? { prompt: j.prompt, aspect_ratio: '3:2', quality: 'high', output_format: 'png', ...(j.refs.length && { input_images: j.refs.map(dataUri) }) }
    : { prompt: j.prompt, aspect_ratio: '3:2', resolution: '2K', output_format: 'png', ...(j.refs.length && { image_input: j.refs.map(dataUri) }) }
  const res = await fetch(`https://api.replicate.com/v1/models/${MODEL}/predictions`, { method: 'POST', headers, body: JSON.stringify({ input }) })
  const p = await res.json()
  if (res.status === 429) return sleep(((p.retry_after ?? 5) + 1) * 1000).then(() => create(j))
  if (!p.urls) throw new Error(`${j.name}: ${JSON.stringify(p).slice(0, 300)}`)
  return p.status === 'succeeded' ? (Array.isArray(p.output) ? p.output[0] : p.output) : poll(p.urls.get)
}

if (!process.env.REPLICATE_API_TOKEN) throw new Error('REPLICATE_API_TOKEN missing')
const [which, ...ids] = process.argv.slice(2) as ['a' | 'b', ...string[]]
await mkdir('art/raw', { recursive: true })
const jobs = jobsFor(which, ids.length ? ids : IDS)
const results = await Promise.allSettled(jobs.map(async (j, i) => {
  await sleep(i * 3000)
  const url = await create(j)
  await writeFile(`art/raw/${j.name}.png`, Buffer.from(await (await fetch(url)).arrayBuffer()))
  console.log(`done ${j.name}`)
}))
results.forEach((r) => r.status === 'rejected' && console.error(String(r.reason).slice(0, 300)))
