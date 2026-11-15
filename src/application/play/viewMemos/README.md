# Seat view memos

Derived play views for one seat. `createSeatPlayViewMemos` is the only entry. It does not own signals. The session passes accessors in, and each file below returns memos for one cluster:

| File                     | Job                                                             |
| ------------------------ | --------------------------------------------------------------- |
| `boardCellsMemo`         | Highlight map and painted cells, including hover range          |
| `choiceItemsMemo`        | Resolve-list rows that still carry the rules event              |
| `choiceGatesMemo`        | Which rail buttons are enabled                                  |
| `setupStripMemo`         | Setup roster grouped by unit type                               |
| `handCardsMemo`          | Hand cards with legal/selected marks                            |
| `cardTableMemo`          | Economy, combat, slots, issued and remaining commands           |
| `seatStatusMemo`         | Wait line, pressure chip, rejection text                        |
| `choicePresentationMemo` | The play rail, via `presentPlayChoice`                          |
| `seatPlayViewMemoTypes`  | The accessors the session passes in, and the memos it gets back |

The interface reads these accessors. It does not rebuild them.
