# Bot vs bot

A table where both seats are bots. The player watches, and presses Step to ask the server to play one bot choice. There is no choice rail and nothing is selected.

State owned here: the `GameState` signal in `useBotVsBotTable`, not the core store, plus the step status, the refusal text, and whether a step is in flight. Socket status, stream fault, and motion come from `createTableStream`, the same as a seat. Ports reached: `GameBotVsBot` through `useGameBotVsBot`, and the token through `useAuth`.

## Where to look

How the table is driven

- `useBotVsBotTable` — the hook the page calls; its result is `UseBotVsBotTableResult`
- `createBotVsBotSession` — the watch's side of `tableStreamSession` in `../session`, the socket every table runs: Step is its send, a bot's choice answers the step, and `stepRejected` is its refusal. Connecting, folding, snapshots and reconnecting a dropped watch are the shared session's

What the page reads

- `useBotVsBotTable` returns `game`, the same `GameStateProjections` a seat reads as `core.game` (board, round, phase, initiative, outcome, card counts, cards in play), built over the watch's own state; plus board cells (with the commanded units marked), both hands, `stepLabel`, `canStep`, `stepError`, and the replay accessors
- `botVsBotStepLabel` and `canStepBotVsBot` come from `@botVsBot`

## What stays out

- Rules. The fold is `foldStreamEvent` in `../session`, which applies the rules package's `applyEvent`.
- Choosing. Hands are drawn by `handCardViews`, as a seat's are, with no highlights.

## As it is now

- A fold that throws is logged, the step settles and a snapshot is requested; once the snapshot lands, the header says the board was reloaded and the rules may differ (`tableStreamSession`, the same for a seat).
- A failed connect keeps its reason only in the console; the page says the game is not available.
- The state is its own signal here and does not go through `GameStateStore.ingest`; the views over it are the same `GameStateProjections` a seat reads.
