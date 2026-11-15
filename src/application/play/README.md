# Play

Everything a seat or a watcher needs to sit at a table: the socket, the staged draft, the click handlers, and the views the page draws. The table itself is read from `core.game` in `../gameState`.

State owned here: the signals in `useSeatPlaySession` (the staged selection, the move preview, the send function), `createSeatSubmission` (the choice in flight), and `createTableStream` (socket status, stream fault, motion). `useBotVsBotTable` keeps its own `GameState` signal, apart from the core store. Ports reached: `GameSeat` and `GameBotVsBot` through `useGameSeat` and `useGameBotVsBot`, and the token through `useAuth`. The seat's state goes into the core store through `ingestSeatSnapshot` and `ingestFoldedGameState`.

## Where to look

- `session/` — one seat's socket and signals; `useSeatPlaySession` is the entry. Has its own README.
- `seatPlayActions/` — a click becomes the next selection or a submitted choice.
- `viewMemos/` — memos for the board, hand, rail, and card table. Has its own README.
- `presentChoice/` — one rail view per rules choice type. Has its own README.
- `botVsBot/` — the watch page's socket session and table hook.
- `labels/` — `connectionStatusLabel`, `hostedGameModeChoices`.
- `stateViews/` — `handStripControl`, which says when the hand is the control.
- `index.ts` — what `@application` exposes for play.

## What stays out

- Rules and legality. Legal options come from `legalOptionsForSeat`; validation stays in the rules package.
- Rendering. The page reads the accessors and draws them.

## As it is now

- `index.ts` re-exports many pure functions from `@selection`, `@board`, `@stateViews`, `@hints`, and `@labels`. Those are domain packages; this folder does not define them.
- `board/`, `hints/`, `selection/`, and `stateViews/playVisibility/` are empty directories.
