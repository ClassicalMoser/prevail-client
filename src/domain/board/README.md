# Board projection

What the grid draws, built from the rules board. `BoardCellView` is the one cell every table draws: chips, highlight, facing picker, the fight being resolved, and a name. `paintBoardCells` is its one painter: a seat passes its marks, a watch passes none, and both may pass a move being replayed. The interface folder `board/` draws those cells and does not read a `BoardSpace`.

`boardGridLayout` lays the cells out in rows, from the rules' coordinate layout. `boardOrientation` is the seat frame (canonical or half turn). `movePreviewCoordinates` is the hover range for a move, not a selection.
