# Play pages

The three ways into a game: the lobby that starts one, a seat at a table, and a watch of two bots.

Reads from application: `useOwnedArmiesQuery`, `useCreateVsBotGameMutation`, and `useCreateBotVsBotGameMutation` in the lobby, and `useOpenRoomsQuery`, `useCreateRoomMutation`, and `useJoinRoomMutation` in its player-vs-player form. `useSeatPlaySession` and `core.game` in `PlayPage`. `useBotVsBotTable` in `BotVsBotPage`. Each page places what the hook returns. It does not read `LegalPlayerChoiceOptions` for anything but the choice type, and it does not rebuild a board cell.

## Where to look

Start a game

- `PlayLobbyPage` — a tab per kind of game, the armies that meet the chosen mode, and Create. A bot game goes to the seat or to the watch.
- `PlayLobbyRooms` — the player-vs-player form: open a room and wait at the seat, or join one another player has open. The seat's address carries `room=true` for the player who opened it, and `PlayPage` says it waits for an opponent until the game arrives
- `PlayLobbyArmyField` — one army select

Sit at a table

- `focusIfLost` — returns focus to a named place when an action took the focused control away
- `PlayPage` — header, the board, hands, piles, and the action bar for one seat
- `PlayHeader` — `TableHeader` (connection status, round, phase, outcome, Leave) with the seat's losses, wait and hint
- `PlayActionBar` — the choice controls, the stream fault, and the rejection with Retry
- `playPageHelpers` — `parseSide`, which reads the route's side

Watch two bots

- `BotVsBotPage` — the same table without a rail; `BotVsBotHeader` has Step

Around the board

- `choices/` — the rail for each rules choice type; `PlayChoicePanel` picks one
- `table/` — hands, piles, in-play row. Has its own README.
- `chrome/` — small status marks. Has its own README.

## What stays out

- Sockets and drafts. The session hook owns them.
- Wording of rules text. Presenters in application write it.

## As it is now

- `PlayPage` opens the session with `side() ?? 'white'`. An invalid side shows a dead end, but the session behind it still runs as White.
