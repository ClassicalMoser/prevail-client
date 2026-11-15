# Seat chrome

Small status marks around the board.

| File                 | Job                                                              |
| -------------------- | ---------------------------------------------------------------- |
| `PlayInitiativeMark` | Which edge holds the initiative, in the seat's frame             |
| `PlayLiveRegion`     | The page's one hidden polite live region                         |
| `BotVsBotHeader`     | Round, step sentence, and the Step button for a bot-vs-bot watch |
| `CombatContextPanel` | Melee commitments. Present, not mounted by `PlayPage`            |
| `PlayGameOverBanner` | Outcome headline and detail. Present, not mounted by `PlayPage`  |

The header draws the outcome and the engagement line itself. These two panels are the same words in a block, ready for a layout that wants them separate.
