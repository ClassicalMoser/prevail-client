# Board

The grid draws chips it is given. Application paints them, one `BoardCellView` at every table. This folder does not read a `BoardSpace`.

| File             | Job                                                                                    |
| ---------------- | -------------------------------------------------------------------------------------- |
| `BoardComponent` | Frame and grid                                                                         |
| `BoardCell`      | One gridcell: a button, or a named div when facing arrows show or the board is watched |
| `BoardCellBody`  | Tile, commanders, unit chips, facing pad                                               |
| `boardCellClass` | Highlight wash and cell chrome                                                         |
| `boardTile`      | The ground tile, shrunk ahead of time so it does not stripe                            |
| `commanderIcon`  | Side icon for a commander marker                                                       |
| `BoardMoveToken` | The unit sliding and turning along a move as it is replayed                            |
