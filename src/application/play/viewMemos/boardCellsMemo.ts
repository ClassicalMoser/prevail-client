import type { Coordinate } from '@classicalmoser/prevail-rules/domain';
import { createMemo } from 'solid-js';
import type { Accessor } from 'solid-js';
import { movePreviewCoordinates, paintBoardCells } from '@board';
import type { BoardCellView } from '@board';
import { legalDestinationsForUnit, computeHighlights } from '@selection';
import type { PlayHighlights } from '@selection';
import type { SeatPlayViewMemoArgs } from './seatPlayViewMemoTypes';

interface BoardCellsMemo {
  /** Selection marks. The hand reads `cardIds` from the same object. */
  highlights: Accessor<PlayHighlights>;
  /**
   * Every cell as drawn: marks, hover range, commanded units, replayed move.
   */
  boardCells: Accessor<Readonly<Partial<Record<Coordinate, BoardCellView>>>>;
}

/** A hover range with no cells, for when there is nothing to preview. */
function emptyPreview(): ReadonlySet<Coordinate> {
  const none = new Set<Coordinate>();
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
  const movePreview = createMemo((): ReadonlySet<Coordinate> => {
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
    // The one painter every table uses, with this seat's marks laid on. It
    // keeps both sides' issued units marked after the choice rail has moved
    // on, wears red where a fight is being resolved, and lifts a replayed
    // move's token from its resting cell.
    const painted = paintBoardCells({
      state: args.gameState(),
      marks: {
        highlights: highlights(),
        selection: args.selection(),
        previewCoordinates: movePreview(),
      },
      movePlayback: args.movePlayback(),
    });

    // The cells the board draws now.
    return painted;
  });

  // The hand takes the highlights; the page takes the cells.
  const memo: BoardCellsMemo = {
    highlights,
    boardCells,
  };
  return memo;
}

export { createBoardCellsMemo };
