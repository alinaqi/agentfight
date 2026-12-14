import { describe, expect, it } from 'vitest'
import { createMatch } from '../game/state'
import { startAttack } from '../game/attacks'
import { ROSTER } from '../game/roster'
import { audioCues, createCueTracker, musicFor } from './cues'

function setup() {
  const s = createMatch(ROSTER[0], ROSTER[3])
  const tr = createCueTracker()
  return { s, tr }
}

describe('audio cues', () => {
  it('announces round one at the start of a match, then fight', () => {
    const { s, tr } = setup()
    expect(audioCues(tr, s)).toContain('vo-round1')
    expect(audioCues(tr, s)).toEqual([])
    s.state = 'fight'
    expect(audioCues(tr, s)).toContain('vo-fight')
  })

  it('plays an impact sound scaled by damage, and block/throw sounds', () => {
    const { s, tr } = setup()
    audioCues(tr, s)
    s.events.push({ type: 'hit', damage: 40 }, { type: 'hit', damage: 140 }, { type: 'block', damage: 5 }, { type: 'throw', damage: 130 })
    expect(audioCues(tr, s)).toEqual(['hit-light', 'hit-heavy', 'block', 'throw'])
  })

  it('plays swings, specials, projectiles and supers when attacks start', () => {
    const { s, tr } = setup()
    audioCues(tr, s)
    startAttack(s.fighters[0], 'light')
    expect(audioCues(tr, s)).toContain('swing')
    s.fighters[0].meter = 100
    startAttack(s.fighters[0], 'special')
    expect(audioCues(tr, s)).toEqual(expect.arrayContaining(['special', 'projectile']))
    s.fighters[1].meter = 100
    startAttack(s.fighters[1], 'super')
    expect(audioCues(tr, s)).toContain('super')
  })

  it('plays jump, dash and knockdown thuds on state changes', () => {
    const { s, tr } = setup()
    audioCues(tr, s)
    s.fighters[0].state = 'jump'
    s.fighters[0].onGround = false
    s.fighters[1].state = 'dash'
    expect(audioCues(tr, s)).toEqual(expect.arrayContaining(['jump', 'dash']))
    s.fighters[1].state = 'knockdown'
    expect(audioCues(tr, s)).toContain('land')
  })

  it('calls K.O., perfect, time and the winner', () => {
    const { s, tr } = setup()
    audioCues(tr, s)
    s.state = 'round_end'
    s.roundReason = 'ko'
    s.roundWinner = 0
    s.fighters[0].hp = 10
    expect(audioCues(tr, s)).toContain('vo-ko')
    s.state = 'intro'
    s.round = 2
    expect(audioCues(tr, s)).toContain('vo-round2')
    s.state = 'round_end'
    s.fighters[0].hp = s.fighters[0].char.health
    expect(audioCues(tr, s)).toContain('vo-perfect')
    s.state = 'match_end'
    s.winner = 0
    expect(audioCues(tr, s)).toContain('vo-win-claude')
  })

  it('resets when a new match object starts', () => {
    const { s, tr } = setup()
    audioCues(tr, s)
    const next = createMatch(ROSTER[1], ROSTER[2])
    expect(audioCues(tr, next)).toContain('vo-round1')
  })

  it('rings a parry clank when a counter triggers', () => {
    const { s, tr } = setup()
    audioCues(tr, s)
    s.events.push({ type: 'counter', attackerIndex: 0 })
    expect(audioCues(tr, s)).toEqual(['block'])
  })

  it('picks music by screen and stage city', () => {
    expect(musicFor('menu', 'San Francisco')).toBe('music-menu')
    expect(musicFor('select', 'Beijing')).toBe('music-menu')
    expect(musicFor('fight', 'San Francisco')).toBe('music-sf')
    expect(musicFor('pause', 'Beijing')).toBe('music-beijing')
  })
})
