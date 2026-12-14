/** Public engine surface: re-exports the focused modules. */
export * from './state'
export { advanceHitstun, faceOpponent, stepFighter } from './movement'
export { attackOf, bufferAttack, startAttack, THROW } from './attacks'
export { applyBlock, applyCleanHit, applyHit, isBlocking, type HitResult, type HitSpec } from './hits'
export { stepMatch, resetRound } from './match'
