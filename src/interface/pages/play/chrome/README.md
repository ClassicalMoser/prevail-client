# Seat chrome

Small status marks around the board.

| File                 | Job                                                                                                                     |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `PlayInitiativeMark` | Which edge holds the initiative, in the seat's frame                                                                    |
| `PlayLiveRegion`     | The page's one hidden polite live region                                                                                |
| `TableHeader`        | Every table's status line: round and phase, who sits here and the socket, outcome, Leave; each table adds its own items |
| `BotVsBotHeader`     | `TableHeader` with the step sentence, the Step button and a second row, for a bot-vs-bot watch                          |

The header draws the outcome and the engagement line itself.
