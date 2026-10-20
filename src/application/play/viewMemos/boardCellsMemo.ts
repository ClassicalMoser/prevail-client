import { createMemo } from 'solid-js';
import type { Accessor } from 'solid-js';
import { commandedUnitsFromState } from '../board/commandedUnitsFromState';
import { markCommandedBoardCells } from '../board/markCommandedBoardCells';
import { movePreviewCoordinates } from '../board/movePreviewCoordinates';
import type { PlayBoardCellView } from '../board/playBoardCell';
import { projectPlayBoardCells } from '../board/playBoardProjection';
import { legalDestinationsForUnit } from '../selection/phases/move/legalDestinationsForUnit';
import { computeHighlights } from '../selection';
import type { PlayHighlights } from '../selection';
import type { SeatPlayViewMemoArgs } from './seatPlayViewMemoTypes';

interface BoardCellsMemo {
  /** Selection marks. The hand reads `cardIds` from the same object. */
  highlights: Accessor<PlayHighlights>;
  boardCells: Accessor<Readonly<Partial<Record<string, PlayBoardCellView>>>>;
}

function emptyPreview(): ReadonlySet<string> {
  const none = new Set<string>();
  return none;
}

/**
 * Painted board for the seat, plus the highlight map the hand shares.
 * Preview coordinates are destinations of the unit under the pointer.
 * They are not the unit already selected to move.
 */
function createBoardCellsMemo(args: SeatPlayViewMemoArgs): BoardCellsMemo {
  const highlights = createMemo(() =>
    computeHighlights(
      args.legalOptions(),
      args.selection(),
      args.readGameState(),
    ),
  );

  // Hover range. Idle, and any choice that is not move-unit, paints nothing.
  const movePreview = createMemo((): ReadonlySet<string> => {
    const options = args.legalOptions();
    const hovered = args.movePreviewCoordinate();
    if (options === undefined || options.choiceType !== 'moveUnit') {
      const none = emptyPreview();
      return none;
    }
    const state = args.readGameState();
    if (state === undefined || hovered === undefined) {
      const none = emptyPreview();
      return none;
    }
    const unit = options.moveUnits.units.find(
      (entry) => entry.placement.coordinate === hovered,
    );
    if (unit === undefined) {
      const none = emptyPreview();
      return none;
    }
    const selection = args.selection();
    const selectedCoordinate =
      selection.kind === 'moveUnit'
        ? selection.unit?.placement.coordinate
        : undefined;
    const destinations = legalDestinationsForUnit(unit, state).map(
      (placement) => placement.coordinate,
    );
    const coordinates = movePreviewCoordinates({
      hoveredCoordinate: hovered,
      selectedCoordinate,
      destinations,
    });
    const preview = new Set(coordinates);
    return preview;
  });

  const boardCells = createMemo(() => {
    const painted = projectPlayBoardCells({
      board: args.board(),
      highlights: highlights(),
      selection: args.selection(),
      previewCoordinates: movePreview(),
    });
    // Both sides' issued units stay marked after the choice rail has moved on.
    const commands = commandedUnitsFromState(args.readGameState());
    const marked = markCommandedBoardCells(painted, args.board(), commands);
    return marked;
  });

  const memo: BoardCellsMemo = {
    highlights,
    boardCells,
  };
  return memo;
}

export { createBoardCellsMemo };
