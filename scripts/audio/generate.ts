// Music, SFX and announcer lines from ElevenLabs (same APIs as halloween-video/scripts).
// Usage: node --env-file=<.env with ELEVENLABS_ALI_API_KEY> scripts/audio/generate.ts   (skips files that exist)
import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'

const KEY = process.env.ELEVENLABS_ALI_API_KEY ?? ''
const ANNOUNCER = 'SOYHLrjzK2X1ezoPC6cr' // "Harry - Fierce Warrior" premade voice
const DIR = 'public/audio'

interface Job { file: string; url: string; body: Record<string, unknown> }

const music = (file: string, prompt: string, seconds: number): Job =>
  ({ file, url: 'https://api.elevenlabs.io/v1/music', body: { prompt, music_length_ms: seconds * 1000, force_instrumental: true } })
const sfx = (file: string, text: string, seconds: number): Job =>
  ({ file, url: 'https://api.elevenlabs.io/v1/sound-generation', body: { text, duration_seconds: seconds, prompt_influence: 0.6 } })
const say = (file: string, text: string): Job => ({
  file, url: `https://api.elevenlabs.io/v1/text-to-speech/${ANNOUNCER}?output_format=mp3_44100_128`,
  body: { text, model_id: 'eleven_v3', voice_settings: { stability: 0.4 }, seed: 11 }
})

const LOOP = 'Seamless loop: the ending flows straight back into the beginning, no fade in, no fade out, no intro, no outro.'

export const JOBS: Job[] = [
  music('music-menu', 'Arcade fighting game character-select theme. 128 BPM, punchy synthwave with driving bass, bright lead synth, ' +
    'energetic but leaves room for UI sounds. ' + LOOP, 60),
  music('music-sf', 'Arcade fighting game stage theme for San Francisco at sunset: 140 BPM, high-energy funk-rock fused with retro ' +
    'synth, slap bass, crunchy guitar riffs, tight drums, heroic brass stabs, 90s arcade fighter feel. ' + LOOP, 75),
  music('music-beijing', 'Arcade fighting game stage theme for Beijing: 138 BPM, high-energy fusion of traditional Chinese instruments ' +
    '(erhu lead melody, pipa, guzheng runs, taiko-like war drums, gongs) with driving electronic beat and bass, 90s arcade fighter feel. ' + LOOP, 75),
  sfx('hit-light', 'Quick punchy fighting game jab impact, short snappy hit, arcade', 0.5),
  sfx('hit-medium', 'Solid fighting game kick impact, meaty thwack, arcade', 0.6),
  sfx('hit-heavy', 'Huge fighting game heavy punch impact, deep bass crunch, arcade', 0.8),
  sfx('block', 'Fighting game guard block sound, sharp deflected clank with short shield shimmer', 0.5),
  sfx('swing', 'Fast martial arts swing whoosh, fist cutting through air', 0.5),
  sfx('swing-heavy', 'Heavy powerful whoosh of a big swinging strike, deep air cut', 0.6),
  sfx('throw', 'Fighting game throw: cloth grab then a heavy body slammed onto the ground', 1),
  sfx('land', 'Body hitting the floor hard after being knocked down, heavy thud with slight bounce', 0.8),
  sfx('jump', 'Light quick jump whoosh with soft sneaker scuff', 0.5),
  sfx('dash', 'Fast dash, quick sneaker skid and air rush', 0.5),
  sfx('projectile', 'Energy blast fired from the hands, bright crackling magical projectile launch, arcade fighting game', 1),
  sfx('special', 'Fighting game special move power-up, rising energy charge with a sparkle burst', 1),
  sfx('super', 'Epic fighting game super move activation, dramatic rising power surge with an explosive cinematic boom', 1.8),
  sfx('ko', 'Final knockout impact in a fighting game, massive slow-motion bass hit with long reverb tail', 2),
  sfx('select', 'Arcade menu cursor select blip, short and bright', 0.5),
  sfx('confirm', 'Arcade menu confirm sound, punchy bright chime with a small whoosh', 0.7),
  say('vo-round1', '[shouting] Round one!'),
  say('vo-round2', '[shouting] Round two!'),
  say('vo-final', '[shouting] Final round!'),
  say('vo-fight', '[shouting] Fight!'),
  say('vo-ko', '[shouting] K. O.!'),
  say('vo-perfect', '[shouting] Perfect!'),
  say('vo-time', '[shouting] Time!'),
  say('vo-draw', '[shouting] Draw game!'),
  say('vo-win-claude', '[shouting] Claude Code wins!'),
  say('vo-win-codex', '[shouting] Codex wins!'),
  say('vo-win-antigravity', '[shouting] Antigravity wins!'),
  say('vo-win-kimi', '[shouting] Kimi wins!'),
  say('vo-win-zcode', '[shouting] Z code wins!'),
  say('vo-win-t3', '[shouting] T three wins!')
]

async function run(job: Job): Promise<void> {
  const res = await fetch(job.url, { method: 'POST', headers: { 'xi-api-key': KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(job.body) })
  if (!res.ok) throw new Error(`${job.file}: ${res.status} ${(await res.text()).slice(0, 200)}`)
  await writeFile(`${DIR}/${job.file}.mp3`, Buffer.from(await res.arrayBuffer()))
  console.log(`done ${job.file}`)
}

if (!KEY) throw new Error('ELEVENLABS_ALI_API_KEY missing')
await mkdir(DIR, { recursive: true })
const todo = JOBS.filter((j) => !existsSync(`${DIR}/${j.file}.mp3`))
for (let i = 0; i < todo.length; i += 2) {
  const results = await Promise.allSettled(todo.slice(i, i + 2).map(run))
  results.forEach((r) => r.status === 'rejected' && console.error(String(r.reason)))
}
