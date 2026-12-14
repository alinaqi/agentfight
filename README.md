# Agent Fight

A fast, funny 1v1 browser fighting game where coding agents settle the stack war:
Claude Code, Codex, Antigravity, Kimi, Zcode and T3.

- Local two-player on one keyboard, or versus the computer.
- Health, power meter, blocking, chip damage, hitstun, combos, specials and supers.
- Canvas 2D renderer, fixed-step simulation, no server, no accounts, no network.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:5173.

## Test

```bash
npm test
npm run coverage
npm run typecheck
```

## Build

```bash
npm run build
```

## Controls

- P1: `A`/`D` move · `W` jump · `S` crouch · `E` block · `F`/`G`/`H` light/medium/heavy · `Q` special · `R` super
- P2: `←`/`→` move · `↑` jump · `↓` crouch · `Numpad0` block · `Numpad1`/`2`/`3` light/medium/heavy · `Numpad4` special · `Numpad5` super
- `Esc` pause/unpause · `R` rematch after a match ends

## Character moves

| Agent | Special | Super |
|---|---|---|
| Claude Code | Prompt Injection — QCF + L | Context Window Crash — QCF QCF + H |
| Codex | Sandbox Escape — QCF + M | Merge Conflict — QCF QCF + H |
| Antigravity | Terminal Loop — QCB + L | Zero Gravity Review — QCB QCB + H |
| Kimi | Context Window — QCF + L | Long Horizon — QCF QCF + H |
| Zcode | Zen Commit — QCB + M | Force Push — QCB QCB + H |
| T3 | Latency Spike — QCF + L | T3 Realtime — QCF QCF + H |

## Architecture

See `docs/architecture.md`. Core fight logic lives in `src/game/` and is unit-tested
independently of the canvas renderer.
