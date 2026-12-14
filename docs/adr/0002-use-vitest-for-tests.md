# 2. Use Vitest for tests

Date: 2026-12-14

## Status

Accepted

Recorded retroactively on 2026-12-14 from package.json:20 (vitest ^3.2.4).

## Context

The tests is evident in the code, but no decision record explains it. package.json:20 declares `vitest` `^3.2.4`, and 9 source files import it.

## Decision

We will use Vitest for tests.

## Consequences

- New code follows the Vitest conventions already used in the repository.
- Replacing Vitest is a new ADR that supersedes this one.
