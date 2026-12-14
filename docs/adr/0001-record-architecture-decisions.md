# 1. Record architecture decisions

Date: 2026-12-14

## Status

Accepted

## Context

We need to record the architectural decisions made on this project, with the reasons behind them, so that people who join later can see why the system is the way it is.

## Decision Drivers

- Decisions and their reasons must outlive the people and chats that made them.
- A decision must be findable next to the code it governs, and reviewable in a pull request.

## Considered Options

- **Architecture Decision Records in the repository** (chosen)
  - Pros: Versioned with the code; reviewed like code; one decision per file.
  - Cons: Needs the discipline to write one per real decision.
- **A wiki or chat history**
  - Pros: No files to maintain.
  - Cons: Drifts from the code; reasons get lost; not reviewed.
- **No record**
  - Pros: No effort.
  - Cons: The same questions are argued again; reasons are lost.

## Decision

We will use Architecture Decision Records, as described by Michael Nygard in [Documenting architecture decisions](http://thinkrelevance.com/blog/2011/11/15/documenting-architecture-decisions).

## Consequences

- Positive: Each decision gets one numbered file in this folder, listed in the README index; a decision that changes is superseded by a new record, never rewritten.
- Negative: Each real decision costs a short write-up.
- Risks: Records go stale if a change is made without a new record superseding the old one.

## Links

- [Documenting architecture decisions](http://thinkrelevance.com/blog/2011/11/15/documenting-architecture-decisions)
- [Index](README.md)
