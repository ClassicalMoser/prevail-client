# Seat session

Signals and the socket for one seat. `useSeatPlaySession` is the only Solid entry.

| File                 | Job                                                         |
| -------------------- | ----------------------------------------------------------- |
| `useSeatPlaySession` | Signals, then the pieces below                              |
| `watchSeatStream`    | Open and close the socket when the game or side changes     |
| `seatStreamSession`  | The socket itself, without Solid                            |
| `gameStateIngest`    | Write a snapshot or a folded state into the core store      |
| `seatSelectionSync`  | Reset the staged draft when the legal options change        |
| `submitPlayerChoice` | Send one choice and remember it for retry                   |
| `activateHandCard`   | Turn a hand click into the selection action for this choice |
| `logSeatStream`      | Dev logging for the socket                                  |
