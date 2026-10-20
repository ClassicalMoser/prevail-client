import {
  boardCellAccessibleName,
  boardSpaceToCellView,
  boardUnitView,
} from '@application/gameState';
import type { BoardUnitView } from '@application/gameState';
import type {
  Board,
  UnitFacing,
  UnitWithPlacement,
} from '@classicalmoser/prevail-rules/domain';
import type { PlayBoardCellView, PlayBoardUnitView } from './playBoardCell';
import type {
  CellHighlight,
  PlayHighlights,
  SeatSelection,
} from '../selection';

function markedHighlight(
  highlights: PlayHighlights,
  coordinate: string,
): CellHighlight | 'none' {
  const marked = highlights.cells[coordinate];
  if (marked === undefined) {
    return 'none';
  }
  return marked;
}

function facingsFor(
  highlights: PlayHighlights,
  coordinate: string,
): readonly UnitFacing[] {
  const facings = highlights.facingPickerFacings[coordinate];
  if (facings === undefined) {
    return [];
  }
  return facings;
}

function pendingOn(
  selection: SeatSelection,
  coordinate: string,
): readonly UnitWithPlacement[] {
  if (selection.kind !== 'setup') {
    return [];
  }
  const placements = selection.placements.filter(
    (entry) => entry.placement.coordinate === coordinate,
  );
  return placements;
}

/** Published token. `pending` is false because the space already holds it. */
function committedChip(unit: BoardUnitView): PlayBoardUnitView {
  const chip: PlayBoardUnitView = {
    ...unit,
    pending: false,
  };
  return chip;
}

/** Staged setup token. Same chip as a published unit, not yet on the space. */
function pendingChip(entry: UnitWithPlacement): PlayBoardUnitView {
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
 */
function projectPlayBoardCells(args: {
  board: Board | undefined;
  highlights: PlayHighlights;
  selection: SeatSelection;
  /** Destination cells of a unit being inspected, not the unit being moved. */
  previewCoordinates?: ReadonlySet<string>;
}): Readonly<Partial<Record<string, PlayBoardCellView>>> {
  const source = args.board;
  if (source === undefined) {
    const empty: Readonly<Partial<Record<string, PlayBoardCellView>>> = {};
    return empty;
  }

  const cells: Partial<Record<string, PlayBoardCellView>> = {};
  for (const [coordinate, space] of Object.entries(source.board)) {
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
    const enabledFacings = facingPicker
      ? facingsFor(args.highlights, coordinate)
      : [];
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
  return projected;
}

export { projectPlayBoardCells };
