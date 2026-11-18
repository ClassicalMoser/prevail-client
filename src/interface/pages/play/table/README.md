# Table pieces

What sits around the board. `PlayPage` places these. They read accessors and draw.

| File                             | Job                                                                        |
| -------------------------------- | -------------------------------------------------------------------------- |
| `PlayOpponentHand`               | Face-down count of the other seat's hand                                   |
| `PlayHandStrip`                  | This seat's cards. A card is still a rules `CommandCard`                   |
| `PlaySetupUnitStrip`             | Setup roster. Each group still holds its `UnitType`                        |
| `PlaySeatPiles`                  | Draw, discard, and removed piles for one seat                              |
| `PlayCardStack` / `CardBackPile` | One pile of card backs                                                     |
| `PlayInPlayRow`                  | The card each seat has selected or revealed                                |
| `PlayTableStrip`                 | Remaining and issued commands. Not mounted by the page yet                 |
| `handDock`                       | Shared layout classes for the strips along the bottom and top              |
| `PlayTableFrame`                 | The two columns under the header: the rail, and the hands around the board |
| `useCardFlights`                 | Cards flying between piles, hands and slots as events land                 |
| `TablePlaceholder`               | What a seat or a watch shows in place of the table until a game is on it   |
