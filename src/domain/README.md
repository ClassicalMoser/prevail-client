# Domain

Import as `@domain`.

Pure functions and types: no state, no I/O, no Solid. The client's own logic of the game and of the player's view of it lives here, built on the rules package. Application calls it with plain values; nothing here knows about ports, adapters, or the page.

This directory depends on the rules package only. It does not import `@application`, `@ports`, `@infrastructure`, or `@interface`.

The rules package's `GameRunner` is not built here: it holds state and runs on ports, so application constructs it (`createCore`). The engine's port types are in `@ports`.

## What stays out

Legality, validation of play, expected events, procedures, and state transitions stay in `prevail-rules`. The client submits a player choice and ingests the snapshot. See [`DESIGN.md`](../../DESIGN.md).

## Related

- [`LAYERS.md`](../../LAYERS.md)
- [`DESIGN.md`](../../DESIGN.md)
- [`ARCHITECTURE.md`](../ARCHITECTURE.md)
