# Board projection

What the grid draws, built from the rules board. `PlayBoardCellView` is chips plus highlight. The interface folder `board/` paints those chips and does not read a `BoardSpace`.

`boardOrientation` is the seat frame (canonical or half turn). `movePreviewCoordinates` is the hover range for a move, not a selection.
