# Adapters

One adapter per server port. Each takes what it needs and returns the port's own type, so application never sees an envelope or a socket.

## Where to look

HTTP ports (take a resource set, unwrap each response)

- `createArmiesAdapter` — `Armies`
- `createCardCatalogAdapter` — `UnitCards` and `CommandCards`, one adapter over either kind's resources
- `createGamesAdapter` — `Games`; both creates return the game id

Socket ports (take the WebSocket base URL)

- `openTableSocket` — the one browser socket every table opens: token, URL, listeners, the buffer before the first subscriber, status, `requestGameSnapshot`, and a `send` each adapter wraps
- `createGameSeatAdapter` — `GameSeat`: `openTableSocket` at the seat's path, with `sendChoice`
- `createGameBotVsBotAdapter` — `GameBotVsBot`: `openTableSocket` at the watch's path, with `step`
- `waitForWebSocketOpen` — resolves when open, rejects if the socket closes or errors first

Reading a frame

- `readFrame` — text to `{ type, payload }`, or the fault
- `parseGameSeatOutbound`, `parseGameBotVsBotOutbound` — validate a payload against the contract and answer a typed message
- `unreadableFrameFault`, `schemaIssuesDetail` — the `streamFault` text, naming what arrived and the first few fields that failed

## Where faults become values

- A frame that is not JSON, has no envelope, has an unknown type, or fails its schema becomes a `streamFault` message with a reason.
- An unreadable `choiceRejected` or `stepRejected` becomes a synthetic rejection with a fixed message.
- Messages that arrive before anyone subscribes are queued and delivered on subscribe.
- A connect with no token throws. A socket that fails to open rejects `connect`.

## What stays out

- Folding events into state. Application does that with what it is handed.
- Reconnecting. A closed table socket, seat or watch, reports `closed`, or `refused` when the server closed it with 1008 (a refusal it would repeat); the table's session decides whether to open another.

## As it is now

- An unreadable frame is also written with `console.error`, as well as becoming a `streamFault`. An unreadable `stepRejected` is not logged.
- Sending on a socket that is not open logs and answers `false`. The caller decides what that means.
- An unreadable `choiceRejected` is turned into a rejection the player can retry. That is a server fault shown as a rejection.
