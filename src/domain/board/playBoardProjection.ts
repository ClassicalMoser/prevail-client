import {
  boardCellAccessibleName,
  boardSpaceToCellView,
  boardUnitView,
} from '@gameState';
import type { BoardUnitView } from '@gameState';
import type {
  Board,
  UnitFacing,
  UnitWithPlacement,
} from '@classicalmoser/prevail-rules/domain';
import type { PlayBoardCellView, PlayBoardUnitView } from './playBoardCell';
import type { CellHighlight, PlayHighlights, SeatSelection } from '@selection';

/**
 * The selection mark on a cell, from the seat's highlights.
 * A cell the selection does not mark answers `'none'`.
 */
function markedHighlight(
  highlights: PlayHighlights,
  coordinate: string,
): CellHighlight | 'none' {
  const marked = highlights.cells[coordinate];

  // The selection does not touch this cell, so it draws idle.
  if (marked === undefined) {
    return 'none';
  }

  // The caller gets what the selection says about this cell.
  return marked;
}

/**
 * The facings the picker offers on a cell, from the seat's highlights.
 * A cell with no facings listed answers an empty list.
 */
function facingsFor(
  highlights: PlayHighlights,
  coordinate: string,
): readonly UnitFacing[] {
  const facings = highlights.facingPickerFacings[coordinate];

  // No facings were offered here, so none can be picked.
  if (facings === undefined) {
    return [];
  }

  // The caller gets the facings the player may choose on this cell.
  return facings;
}

/**
 * The setup placements staged on a cell: units the player has put down in
 * deployment (§3.5) and not yet sent. Only setup stages anything on a cell.
 */
function pendingOn(
  selection: SeatSelection,
  coordinate: string,
): readonly UnitWithPlacement[] {
  // Outside setup, no unit stands on a cell without being on the board.
  if (selection.kind !== 'setup') {
    return [];
  }

  // The player sees their staged units on the cells they picked.
  const placements = selection.placements.filter(
    (entry) => entry.placement.coordinate === coordinate,
  );
  return placements;
}

/** Published token. `pending` is false because the space already holds it. */
function committedChip(unit: BoardUnitView): PlayBoardUnitView {
  // The space holds it, so it is not pending.
  const chip: PlayBoardUnitView = {
    ...unit,
    pending: false,
  };
  return chip;
}

/** Staged setup token. Same chip as a published unit, not yet on the space. */
function pendingChip(entry: UnitWithPlacement): PlayBoardUnitView {
  // It looks like a published unit so the player sees where it will stand,
  // and is flagged pending so the board can tell it apart.
  const mark = boardUnitView(entry.unit, entry.placement.facing, false);
  const chip: PlayBoardUnitView = {
    ...mark,
    pending: true,
  };
  return chip;
}

/**
 * Paint one cell per board space for the seat.
 * Each `BoardSpace` is read once, through `boardSpaceToCellView` and `boardUnitView`.
 * The result is chips, highlight, and an accessible name. The space is not returned.
 * A highlight whose coordinate is not on the board is omitted.
 * No board gives no cells. Read by `boardCellsMemo` for the seat's board.
 */
// TODO(composition): the cell view, its accessible name and the pending chips are projected here, in `boardSpaceToCellView` in @gameState and again in `markCommandedBoardCells`; three layers each own part of one cell. Settle by one projection that takes selection, highlights and commands and builds each cell once.
function projectPlayBoardCells(args: {
  board: Board | undefined;
  highlights: PlayHighlights;
  selection: SeatSelection;
  /** Destination cells of a unit being inspected, not the unit being moved. */
  previewCoordinates?: ReadonlySet<string>;
}): Readonly<Partial<Record<string, PlayBoardCellView>>> {
  const source = args.board;

  // No board has arrived, so there is nothing to paint.
  if (source === undefined) {
    const empty: Readonly<Partial<Record<string, PlayBoardCellView>>> = {};
    return empty;
  }

  const cells: Partial<Record<string, PlayBoardCellView>> = {};
  // The player gets one cell per space, so the grid is always complete.
  for (const [coordinate, space] of Object.entries(source.board)) {
    // TODO(composition): `Object.entries` on a record typed with optional values forces this guard; a space is never absent from a board. Settle by typing the board's spaces as present.
    if (space === undefined) {
      continue;
    }
    // Committed occupants come from the shared cell view. Pending setup is the same chip.
    const committed = boardSpaceToCellView(coordinate, space);
    const staged = pendingOn(args.selection, coordinate);
    const committedUnits = committed.units.map((unit) => {
      const chip = committedChip(unit);
      return chip;
    });
    const stagedUnits = staged.map((entry) => {
      const chip = pendingChip(entry);
      return chip;
    });
    const units = [...committedUnits, ...stagedUnits];

    // Selection marks win. A hovered destination is preview only while the cell is idle.
    let highlight: PlayBoardCellView['highlight'] = markedHighlight(
      args.highlights,
      coordinate,
    );
    let facingPicker = args.highlights.facingPickerCells.has(coordinate);

    // The preview must not hide a real selection or an open facing picker.
    const previewing =
      highlight === 'none' &&
      !facingPicker &&
      args.previewCoordinates?.has(coordinate) === true;
    if (previewing) {
      highlight = 'preview';
    }
    // A staged placement is the selected cell. The facing picker waits until it is published.
    if (staged.length > 0) {
      if (highlight === 'none') {
        highlight = 'selected';
      }
      facingPicker = false;
    }

    // Only an open picker lists facings; otherwise none can be chosen here.
    const enabledFacings = facingPicker
      ? facingsFor(args.highlights, coordinate)
      : [];

    // The screen-reader name says what the eye sees: units, commanders and
    // the highlight, with an idle cell saying nothing about one.
    const nameHighlight = highlight === 'none' ? undefined : highlight;
    const accessibleName = boardCellAccessibleName({
      coordinate,
      units,
      commanders: committed.commanders,
      highlight: nameHighlight,
      facingPicker,
    });
    const view: PlayBoardCellView = {
      commanders: committed.commanders,
      units,
      highlight,
      facingPicker,
      enabledFacings,
      accessibleName,
    };
    cells[coordinate] = view;
  }

  const projected: Readonly<Partial<Record<string, PlayBoardCellView>>> = cells;
  // The caller gets every space as a cell the board can draw without reading the rules board.
  return projected;
}

export { projectPlayBoardCells };
