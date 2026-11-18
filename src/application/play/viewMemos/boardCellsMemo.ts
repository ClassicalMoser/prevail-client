import { createMemo } from 'solid-js';
import type { Accessor } from 'solid-js';
import {
  commandedUnitsFromState,
  hideAnimatedUnit,
  markCommandedBoardCells,
  markFightingCell,
  movePreviewCoordinates,
  projectPlayBoardCells,
} from '@board';
import type { PlayBoardCellView } from '@board';
import { legalDestinationsForUnit, computeHighlights } from '@selection';
import type { PlayHighlights } from '@selection';
import type { SeatPlayViewMemoArgs } from './seatPlayViewMemoTypes';

interface BoardCellsMemo {
  /** Selection marks. The hand reads `cardIds` from the same object. */
  highlights: Accessor<PlayHighlights>;
  /**
   * Every cell as drawn: marks, hover range, commanded units, replayed move.
   */
  boardCells: Accessor<Readonly<Partial<Record<string, PlayBoardCellView>>>>;
}

/** A hover range with no cells, for when there is nothing to preview. */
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
  // What the choice and the draft light up. One map serves the board and the
  // hand, so a card and a cell are never lit by different rules.
  const highlights = createMemo(() =>
    computeHighlights(args.legalOptions(), args.selection(), args.gameState()),
  );

  // Hover range. Idle, and any choice that is not move-unit, paints nothing.
  const movePreview = createMemo((): ReadonlySet<string> => {
    const options = args.legalOptions();
    const hovered = args.movePreviewCoordinate();

    // Only while the player is choosing which unit to move does hovering show
    // where a unit could go.
    if (options === undefined || options.choiceType !== 'chooseMovingUnit') {
      const none = emptyPreview();
      return none;
    }
    // No snapshot, or the pointer is on nothing: nothing to preview.
    const state = args.gameState();
    if (state === undefined || hovered === undefined) {
      const none = emptyPreview();
      return none;
    }
    // Only a unit the rules say may move shows a range; hovering any other cell
    // paints nothing.
    const unit = options.moveUnits.units.find(
      (entry) => entry.placement.coordinate === hovered,
    );
    if (unit === undefined) {
      const none = emptyPreview();
      return none;
    }
    // Where the unit could end its move (§5.3), so the player can compare units
    // before choosing one.
    const destinations = legalDestinationsForUnit(unit, state).map(
      (placement) => placement.coordinate,
    );
    const coordinates = movePreviewCoordinates({
      hoveredCoordinate: hovered,
      selectedCoordinate: undefined,
      destinations,
    });
    const preview = new Set(coordinates);

    // The cells to tint while the pointer rests on the unit.
    return preview;
  });

  // The painted board is rebuilt from the game, the marks and the preview, so
  // the page draws cells and decides nothing.
  const boardCells = createMemo(() => {
    const painted = projectPlayBoardCells({
      board: args.board(),
      highlights: highlights(),
      selection: args.selection(),
      previewCoordinates: movePreview(),
    });
    // Both sides' issued units stay marked after the choice rail has moved on.
    const commands = commandedUnitsFromState(args.gameState());
    const marked = markCommandedBoardCells(painted, commands);
    // The space of a melee or engagement being resolved wears red.
    const fighting = markFightingCell(marked, args.gameState());
    // A move being replayed travels as a token; its resting cell waits.
    const shown = hideAnimatedUnit(fighting, args.movePlayback());

    // The cells the board draws now.
    return shown;
  });

  // The hand takes the highlights; the page takes the cells.
  const memo: BoardCellsMemo = {
    highlights,
    boardCells,
  };
  return memo;
}

export { createBoardCellsMemo };
