# 3. Frame-data combat model with hitbox/hurtbox collision

Date: 2026-12-14

## Status

Accepted

## Context

The first version resolved attacks with a single distance check against `range`, had no
pushbox, let fighters turn their back by walking away, and ended rounds instantly. It felt
too basic for a game meant to stand next to Street Fighter. A time-over draw also never
ended the round.

## Decision

- **Pure, fixed-step simulation.** `stepMatch(state, inputs, dt)` in `src/game/match.ts`
  advances the whole match at 60 Hz with no DOM access. The render loop uses an
  accumulator, so 60/120/144 Hz displays all play the same speed. Everything is unit-tested
  by driving inputs frame by frame.
- **Move data is frame data.** Each `AttackDef` has startup/active/recovery, a hitbox
  (`range` × `height` band), a guard level (`mid`/`low`/`overhead`), and optional `lunge`,
  `launch`, `knockdown`, `armor`, `throw` and `projectile`. Crouching normals are derived
  low variants; crouching heavy is a knockdown sweep.
- **Boxes.** The hurtbox shrinks when crouching, airborne or floored; the pushbox stops
  walk-throughs (jumps can cross over); hitboxes only exist during active frames.
  Contacts are collected before they are applied, so simultaneous hits trade.
- **State machine.** Fighters move through neutral → attack / dash / jump, and on being hit
  into hitstun, blockstun, juggle → knockdown → wakeup (invulnerable). KO plays out in a
  `round_end` phase with slow motion before the round is awarded.
- **Fundamentals.** Hold-back blocking, chain cancels on contact, throws with tech, dashes
  and backdashes, corner pushback onto the attacker, combo scaling, projectile clashes.
- **Rendering is separate.** `src/render/pose.ts` maps `FighterState` to a skeleton pose
  (pure and tested); `fighter.ts` draws it with per-character `looks.ts`. The renderer
  reads the same `attackOf()` data the engine collides with, so visuals match hitboxes.

## Consequences

- Balance changes are data edits in `roster.ts`; mechanics live in small modules
  (`attacks`, `movement`, `hits`, `combat`, `projectiles`, `match`).
- No motion inputs (quarter-circle) yet: specials and supers are on dedicated buttons.
- Hurtboxes are one box per fighter; per-limb hurtboxes could come later if needed.
