# Board

The grid draws chips it is given. Application paints them (`BoardCellView` at home, `PlayBoardCellView` at the table). This folder does not read a `BoardSpace`.

| File              | Job                                                                 |
| ----------------- | ------------------------------------------------------------------- |
| `BoardComponent`  | Frame, grid, hover card                                             |
| `BoardCell`       | One cell control: a button, or a div when facing arrows are showing |
| `BoardCellBody`   | Tile, commanders, unit chips, facing pad                            |
| `boardGridLayout` | Sort coordinates into rows                                          |
| `boardCellClass`  | Highlight wash and cell chrome                                      |
| `useUnitHover`    | Delayed unit-card preview                                           |
| `commanderIcon`   | Side icon for a commander marker                                    |
| `BoardMoveToken`  | The unit sliding and turning along a move as it is replayed         |
| `types`           | The props the board shares with its cells                           |
