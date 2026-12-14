import type { MusicTrack } from './cues'

const VOLUME: Record<string, number> = { swing: 0.45, 'swing-heavy': 0.55, jump: 0.4, dash: 0.5, select: 0.5, land: 0.7 }
const MUSIC_VOLUME = 0.32
const MUTE_KEY = 'agentfight-muted'

let ctx: AudioContext | null = null
let master: GainNode | null = null
const raw = new Map<string, Promise<ArrayBuffer>>()
const decoded = new Map<string, AudioBuffer>()
let music: HTMLAudioElement | null = null
let track: MusicTrack | null = null
let muted = typeof localStorage !== 'undefined' && localStorage.getItem(MUTE_KEY) === '1'

/** Every sound the game asks for, with wall-clock time: lets recordings be scored afterwards. */
export const audioLog: Array<{ kind: 'sfx' | 'music'; name: string | null; t: number }> = []

const url = (name: string): string => `${import.meta.env?.BASE_URL ?? '/'}audio/${name}.mp3`

function fetchRaw(name: string): Promise<ArrayBuffer> {
  let p = raw.get(name)
  if (!p) {
    p = fetch(url(name)).then((r) => r.arrayBuffer())
    raw.set(name, p)
  }
  return p
}

/** Browsers only allow audio after a user gesture: call from the first key press or click. */
export function unlockAudio(): void {
  if (!ctx) {
    ctx = new AudioContext()
    master = ctx.createGain()
    master.gain.value = muted ? 0 : 1
    master.connect(ctx.destination)
  }
  void ctx.resume()
  if (music && music.paused && !muted) void music.play().catch(() => undefined)
}

async function buffer(name: string): Promise<AudioBuffer | null> {
  const hit = decoded.get(name)
  if (hit || !ctx) return hit ?? null
  const data = await fetchRaw(name)
  const audio = await ctx.decodeAudioData(data.slice(0))
  decoded.set(name, audio)
  return audio
}

/** Fire-and-forget one-shot. Slight pitch jitter keeps repeated hits from sounding robotic. */
export function playSfx(name: string): void {
  audioLog.push({ kind: 'sfx', name, t: Date.now() })
  if (!ctx || !master || muted) return
  void buffer(name).then((b) => {
    if (!b || !ctx || !master) return
    const src = ctx.createBufferSource()
    const gain = ctx.createGain()
    src.buffer = b
    if (!name.startsWith('vo-')) src.playbackRate.value = 0.96 + Math.random() * 0.08
    gain.gain.value = VOLUME[name] ?? 0.85
    src.connect(gain).connect(master)
    src.start()
  }).catch(() => undefined)
}

/** Warm the network cache for sounds a match will need. */
export function prefetchSfx(names: readonly string[]): void {
  if (typeof fetch === 'undefined') return
  for (const n of names) void fetchRaw(n).catch(() => undefined)
}

export function setMusic(next: MusicTrack | null): void {
  if (next === track) return
  track = next
  audioLog.push({ kind: 'music', name: next, t: Date.now() })
  music?.pause()
  if (!next) return
  music = new Audio(url(next))
  music.loop = true
  music.volume = MUSIC_VOLUME
  if (ctx && !muted) void music.play().catch(() => undefined)
}

export function toggleMute(): boolean {
  muted = !muted
  localStorage.setItem(MUTE_KEY, muted ? '1' : '0')
  if (master) master.gain.value = muted ? 0 : 1
  if (muted) music?.pause()
  else if (ctx) void music?.play().catch(() => undefined)
  return muted
}
