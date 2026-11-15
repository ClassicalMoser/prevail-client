# Utils

Import as `@utils`.

Small helpers with no game in them. They answer a question about a plain value, not about a unit or a round. Today there is one.

Callers: `selection` (`preflightPlayerChoice`, `buildSetupSubmit`, and the move and ranged click handlers) clones a choice before it is staged or sent. `application/authoring/useCardEditor` clones a card it has read from a query before the author edits it.

This layer imports nothing from the client. Anything that names a unit, a facing, a phase, or a side belongs in `gameState` or above.

## Where to look

- `cloneDraft` — a deep copy of query data or a staged choice, made plain first so a TanStack Query proxy is not cloned

## Conventions

- A helper here is generic. If it needs a rules type to say what it does, it is not a util.
