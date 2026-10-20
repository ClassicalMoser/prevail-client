# Table visibility

What the seat can see of cards and commands, read from `GameState`.

| File                      | Job                                              |
| ------------------------- | ------------------------------------------------ |
| `oppositeSide`            | The other `PlayerSide`                           |
| `formatCommandLabel`      | A `Command` in words                             |
| `playCardSlotsFromState`  | White and black slots, honoring card visibility  |
| `issuedCommandsFromState` | This round's issued commands, from folded events |
| `remainingCommandsBySide` | Commands not yet issued, keyed by side           |

Slots keep the rules `CommandCard` when the snapshot allows it. A hidden selection is not a card.
