# Agent Fight architecture

## Containers

A single static browser application. No server, database or accounts.

- `src/main.ts` — mounts the app, wires input, CPU, HUD and menu.
- `src/game/` — pure-ish fight simulation (engine, roster, CPU, session).
- `src/input/` — keyboard bindings and event dispatch.
- `src/render/` — Canvas 2D drawing and the requestAnimationFrame loop.
- `src/ui/` — HTML menu/select screens and HUD text.

## Data and flow

1. `createApp` builds an `EngineState` with two `FighterState` objects.
2. Keyboard or CPU produces `FighterInput` for each player.
3. The loop advances the simulation at a fixed 1/60 s step, resolves active attacks,
   applies damage/meter/block/hitstun, and prunes particles.
4. The renderer draws arena, fighters, HUD, particles and effects from the same
   live engine state. Gameplay has no network dependency.

## Key decisions

- Canvas 2D over WebGL: lower setup cost and tiny bundle while still hitting 60 fps
  for two fighters.
- Decoupled engine: combat state is testable without a DOM or canvas.
- Fixed timestep with render interpolation: stable feel independent of display rate.
- Static Vite app: no server/DB keeps the runtime footprint minimal.

## Tests

- `src/game/engine.test.ts` — damage, meter, blocking, movement, states, combos.
- `src/game/characters.test.ts` — roster invariants and move list.
- `src/game/cpu.test.ts` — CPU decisions and difficulty.
- `src/game/session.test.ts` — input application.
- `src/input/keyboard*.test.ts` — key mapping and event wiring.

Run with `npm run coverage`. The Vitest config measures `src/game/**` and
`src/input/**` with an 80% floor for statements, branches, functions and lines.
