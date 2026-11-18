# Seat session

Signals and the socket for one seat. `useSeatPlaySession` is the only Solid entry.

| File                   | Job                                                                                                                        |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `useSeatPlaySession`   | Signals, then the pieces below                                                                                             |
| `watchSeatStream`      | Open and close the socket when the game or side changes                                                                    |
| `seatStreamSession`    | The socket itself, without Solid; reconnects a dropped seat while the player is signed in                                  |
| `createTableStream`    | Owns what a table shows about its socket: status, fault, the motion still playing; shared with a bot-vs-bot watch          |
| `foldStreamEvent`      | Fold one event the server applied onto the table's state, with its replay and card flights; shared with a bot-vs-bot watch |
| `createSeatSubmission` | Owns the choice in flight: pending, rejection, the last attempt; changed only through named transitions                    |
| `gameStateIngest`      | Write a snapshot or a folded state into the core store                                                                     |
| `createSeatSend`       | Owns the socket's send function: `ready` when it opens, `lost` when it goes                                                |
| `createSeatDraft`      | Owns the staged draft: stage, undo, restart, realign; changed only through those transitions                               |
| `realignSelection`     | Pure: the draft that fits the choice owed, or keep                                                                         |
| `seatSelectionSync`    | One effect: restart the draft when the choice changes, realign it otherwise                                                |
| `submitPlayerChoice`   | Have the rules check one choice, send it, and remember it for retry                                                        |
| `activateHandCard`     | Turn a hand click into the selection action for this choice                                                                |
| `logSeatStream`        | Dev logging for the socket                                                                                                 |
