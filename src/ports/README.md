# Ports

Import as `@ports`.

Interfaces for connecting with external infrastructure and presentation adapters live here.

Composition builds each adapter in `@infrastructure` once and hands it to application through the port it implements. Application builds the `play/` values and interface renders them. This directory defines contracts only, with no implementations.

## What lives here

- `auth/` — `AuthPort`: session state, `subscribe`, access tokens, login, logout
- `server/` — `ServerPorts` for armies, unit cards, command cards, games, the game seat and the bot-vs-bot watch
- `engine/` — `EngineStorage`, where the local rules engine keeps a game; the store interfaces are the rules package's own
- `play/` — seat play views other than the board. The board cell is built in domain (`@gameState`, `@board`: unit chips, highlight, accessible name) and is not a port. Each remaining value holds a rules object (`LegalPlayerChoiceOptions`, `CommandCard`, `Command`, `UnitType`, `PlayerChoiceEvent`) and required UI traits. Idle state is `'none'`, `false`, `''`, or `[]`. Application builds these values; a 2D or 3D interface renders them

A port is a function bag or a Solid-free DTO. It does not fetch, and it does not touch Solid. Adapters in `@infrastructure` implement the outbound function bags. Application produces `play/` presentation values; interface adapters consume them.

`RouteResponseError` is the error a server call throws when a route rejects. It is a value the contract needs, not an HTTP client.

## Related

- [`../infrastructure/README.md`](../infrastructure/README.md)
- [`../composition/README.md`](../composition/README.md)
- [`DESIGN.md`](../../DESIGN.md)
- [`UI.md`](../../UI.md) — player-facing semantics; presentation DTOs live under `play/`
