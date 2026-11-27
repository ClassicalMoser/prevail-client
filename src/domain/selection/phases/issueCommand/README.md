# Issue commands

The issue-commands choice: a player spends their card's command in one choice, on units or on lines (§4.3). The phase index re-exports these. A click handler does not also build the submit event.

| File                                                        | Job                                                                      |
| ----------------------------------------------------------- | ------------------------------------------------------------------------ |
| `issueSelection`                                            | The draft's type                                                         |
| `initialSelection` / `ensureIssueSelection`                 | The draft that exists when options arrive                                |
| `openOrders`                                                | The units or lines the rules still offer after the draft's picks         |
| `clickIssueUnits`                                           | Toggle a unit for a units command                                        |
| `pickLineStart` / `pickLineEnd`                             | The two clicks that add a line to a lines command                        |
| `lineEnds`                                                  | Which lines end at a unit, and their other end                           |
| `handleIssueCommandCellClick`                               | Which of those a board click is; sends the orders once nothing more fits |
| `issueClickableCoordinates` / `applyIssueCommandHighlights` | Legal and selected cells for the draft                                   |
| `buildIssueCommandSubmit` / `buildNoOrdersSubmit`           | The player-choice events: the staged orders, or none                     |
| `undoIssueCommand`                                          | Take back the last pick: a line's first end, a line, or a unit           |

The rules decide which units and lines are legal (`getLegalUnitsToOrder`, `getLegalLinesToOrder`). These files only stage the seat's picks.
