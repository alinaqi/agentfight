# Changelog

All notable changes to this project are documented here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Six distinct super types: Claude counter stance (Request Changes), Codex six-hit barrage (Ship It Rush), Antigravity gravity-well pull (Zero Gravity Review), Kimi piercing four-hit beam (Long Horizon), Zcode armored unblockable command grab (Force Push), T3 invulnerable teleport cross-up (T3 Realtime). Data-driven via `style`/`hits`/`invuln` on moves (`src/game/supers.ts`). The CPU only spends each super where it works, and counters get a "COUNTER!" callout and parry sound.
- Agent files on the move list and select screen: each coding agent now has a distinct fighting type (All-Rounder, Rushdown, Aerialist, Zoner, Bruiser, Speedster) and a one-paragraph backstory, alongside its special and super powers.
- Painted stage backgrounds at real locations (Golden Gate Bridge, California Street in San Francisco; Temple of Heaven, Forbidden City in Beijing). Matches with Kimi or Zcode are fought in Beijing, otherwise P1 hosts. Generator: `scripts/stages/`.
- ElevenLabs soundtrack (menu, San Francisco and Beijing themes), 17 sound effects and announcer calls (rounds, Fight, K.O., Perfect, Time, Draw, winner). Pure cue director (`src/audio/cues.ts`) plus a lazy Web Audio player. N mutes. Generator: `scripts/audio/`.
- "developed with palgu>" watermark on every frame.
- Illustrated characters: 16 hand-painted-style poses per agent (stance, walk, crouch, jump, jab, kick, heavy, block, hit, down, win, special, super, sweep, grab, dash) generated on Replicate (gpt-image-2 + nano-banana), chroma-keyed and packed into one WebP atlas per character by `scripts/sprites/`. Loaded on demand for the two fighters in a match, with breathing, hit shake, hit flash, aura and afterimages layered on top; the vector rig remains as the loading fallback. Select screen shows character portraits.

- Articulated, animated fighters with a distinct look per agent (halo sage, hooded hacker, jet-boot flier, scarf scholar, horned brute, afterimage speedster), poses for every state.
- Real fighting-game fundamentals: hitbox/hurtbox/pushbox collision, hold-back blocking (down-back for lows), chain cancels, throws and throw techs, dashes and invulnerable backdashes, crouching lows and knockdown sweeps, juggles, knockdown and wakeup, corner pushback, projectile clashes.
- KO slow motion, round/fight/K.O./PERFECT/TIME announcer, winner poses, round pips, combo counter, red damage trail on health bars.
- Strategic CPU that guards at the right height, anti-airs, punishes whiffs, throws blockers, chains combos and zones with projectiles.
- Numpad-free P2 bindings (`, . / ; ' ]`) and a Fundamentals section in the move list.
- ADR 0003 documenting the combat model.
- Browser-based 1v1 fighting game with six coding-agent fighters.
- Local two-player and versus-computer modes with three CPU difficulties.
- Health, blocking, chip damage, hitstun, combos, power meter, specials and supers.
- Canvas 2D arena with HUD, particles, hit feedback and fixed-step simulation.

### Changed

- Simulation moved into a pure `stepMatch` and split into focused modules; rematch is now Enter (R is P1's super).

### Fixed

- Key taps shorter than one frame were dropped (input was only sampled from held keys); presses are now latched per player until the next simulation step.
- Time-over draws soft-locked the round; walking backwards turned fighters around (making blocking impossible); the game ran double speed on 120 Hz displays; the match simulated behind the menu; a white overlay flashed every frame; landed hits were counted as blockstun.
