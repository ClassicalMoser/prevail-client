# Game state

The one copy of the game the local table shows: the authoritative `GameState` for the subscribed game, and the read-only views the pages draw from it.

State: one Solid store inside `createGameStateStore`, holding the game id, the mode, and the `GameState`. Only the store writes it. The writers are `setSubscribedGame`, `ingest`, and `clear`. `ingest` is the single path a snapshot takes in. The engine reaches it through `engineSubscriber`, a port listener the store hands to `createCore`. The seat session reaches it through `core.ingestGameState`. Nothing else holds a setter.

Ports: none called from here. The store is handed to the rules engine as a `GameStateSubscriber` (`@ports`), and that is all.

## Where to look

What is the current game, and who may change it

- `createGameStateStore` — the store, its three writers, and the accessors `state`, `gameId`, `gameMode`
- `plainGameState` — unwrap a store value into a plain clone before it reaches the rules package

What the page reads

- `createGameStateProjections` — memos over any game state accessor: `board`, `boardCells`, `roundNumber`, `initiative`, `phaseLabel`, `outcome`, `hasGameState`, `cardEconomy`, `playCardSlots`, and the routed units and lost commanders. `core.game` is built over the store; a bot-vs-bot watch builds its own over its state
- `GameStateProjections` — the shape `core.game` has, and every table's game views

What `index.ts` re-exports

- Board cells and labels from `@gameState`: `projectBoardCells`, `phaseLabel`, `playerSideLabel`, `gameOutcomeFromState`, `boardCellAccessibleName`, and the rest of that list. They are domain functions. This folder does not define them.

## What stays out

- Rules. Phase, outcome, and cell views are computed in `@gameState`; the projections only call them.
- Sockets and HTTP. A snapshot arrives already read; this folder never sees the wire.
- Display strings are computed here so a view renders them as given. A view does not rebuild them.

## As it is now

- `ingest` adopts a game id or mode it was not told about and logs that with `console.error`. It does not refuse.
- The engine listener's `onError` only logs.
