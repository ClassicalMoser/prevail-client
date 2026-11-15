# Issue a command

One step of the issue-command choice. The phase index re-exports these. A click handler does not also build the submit event.

| File                                                 | Job                                                              |
| ---------------------------------------------------- | ---------------------------------------------------------------- |
| `initialSelection` / `ensureIssueSelection`          | The draft that exists when options arrive                        |
| `selectIssueCommand`                                 | The command the seat is filling in                               |
| `clickIssueUnits` / `clickIssueLines`                | Toggles for a units-sized or lines-sized command                 |
| `pickLineStart` / `pickLineEnd`                      | The two clicks that make a line                                  |
| `handleIssueCommandCellClick`                        | Which of those a board click is                                  |
| `applyIssueCommandHighlights`                        | Legal and selected cells for that draft                          |
| `canConfirmIssueCommand`                             | Whether the staged command may be sent                           |
| `buildIssueCommandSubmit` / `buildDoneIssuingSubmit` | The player-choice events                                         |
| `undoIssueCommand`                                   | Clear every pick on the same command                             |
| `issueCommandLabels`                                 | Words for the command buttons. The `Command` stays on the option |

The rules decide which commands and units are legal. These files only stage the seat's picks.
