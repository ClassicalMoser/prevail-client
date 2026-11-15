# Domain

There is no `@domain` alias. Each inner layer below has its own.

Pure functions and types: no state, no I/O, no Solid. The client's own logic of the game and of the player's view of it lives here, built on the rules package. Application calls it with plain values; nothing here knows about ports, adapters, or the page.

This directory depends on the rules package only. It does not import `@application`, `@ports`, `@infrastructure`, or `@interface`, and lint forbids `solid-js` and TanStack here.

## Inner layers

Each folder is a layer with its own alias. A layer imports only the ones above it in this list ([`boundaries.ts`](../../boundaries.ts)); across layers it imports through the layer's `index.ts`, and within one it imports by relative path.

| Layer        | Alias         | What it answers                                                                                     |
| ------------ | ------------- | --------------------------------------------------------------------------------------------------- |
| `utils`      | `@utils`      | Generic helpers with no game in them (`cloneDraft`).                                                |
| `gameState`  | `@gameState`  | Readings of a game state: a unit's identity, a cell's view, the outcome, the phase, sides in words. |
| `authoring`  | `@authoring`  | Card and army drafts: defaults, recovery, validation, army costs and limits.                        |
| `cards`      | `@cards`      | The card browser's filters, marks, and face details.                                                |
| `botVsBot`   | `@botVsBot`   | When a bot-vs-bot watch may step, and what its last step says.                                      |
| `stateViews` | `@stateViews` | Views of the table other than the board and rail: economy, combat, card slots, orders.              |
| `selection`  | `@selection`  | The seat's staged draft: what a click does, what is highlighted, the choice it builds.              |
| `board`      | `@board`      | The play board's cells, command marks, and move and card replays.                                   |
| `hints`      | `@hints`      | What the rail tells the player to do next.                                                          |
| `labels`     | `@labels`     | Player-facing phrases outside the rail.                                                             |

The rules package's `GameRunner` is not built here: it holds state and runs on ports, so application constructs it (`createCore`). The engine's port types are in `@ports`.

## What stays out

Legality, validation of play, expected events, procedures, and state transitions stay in `prevail-rules`. The client submits a player choice and ingests the snapshot. See [`DESIGN.md`](../../DESIGN.md).

## Related

- [`LAYERS.md`](../../LAYERS.md)
- [`DESIGN.md`](../../DESIGN.md)
- [`ARCHITECTURE.md`](../ARCHITECTURE.md)
