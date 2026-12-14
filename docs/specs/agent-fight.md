# Agent Fight

A browser-based 1v1 fighting game starring coding agents.

## Requirements

- FR-1: Six selectable agents (Claude Code, Codex, Antigravity, Kimi, Zcode, T3).
- FR-2: Local 2P and versus-CPU modes; CPU difficulty selectable.
- FR-3: Rounds, timer, scoreboard, win and rematch flow.
- FR-4: Walk, jump, crouch.
- FR-5: Light/medium/heavy attacks with hitstun, knockback and combos.
- FR-6: Blocking with chip damage and block stun.
- FR-7: Power meter that gains on hits, drains when hit, and gates specials/supers.
- FR-8: Unique character specials and supers with move lists.
- FR-9: CPU finite-state opponent tuned by difficulty.
- FR-10: Independent local P1/P2 controls.
- FR-11: Buffered keyboard input with action priority.
- FR-12: Hit sparks, screen shake, hitstop, damage numbers and reduced-motion support.
- FR-13: Pause, help and move list.

## Acceptance criteria

- Engine tests prove damage, block chip, meter gain/drain, hitstun, jump/crouch and KO.
- Roster tests prove six unique agents and valid special/super data.
- CPU tests prove difficulty affects decision latency.
- Keyboard tests prove P1/P2 independence and action mapping.
- Build stays under 80 KB gzip JS; measured by Vite output.
- Accessibility probes report no axe violations, one main landmark, visible focus and 24 px+ targets.

## Links

- Tests: `src/game/engine.test.ts`, `src/game/characters.test.ts`, `src/game/cpu.test.ts`, `src/input/keyboard*.test.ts`
- Implementation: `src/game/engine.ts`, `src/game/roster.ts`, `src/game/cpu.ts`
