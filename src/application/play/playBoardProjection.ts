import {
  boardCellAccessibleName,
  boardSpaceToCellView,
  unitInstanceLabel,
} from '@application/gameState';
import type {
  Board,
  UnitFacing,
  UnitWithPlacement,
} from '@classicalmoser/prevail-rules/domain';
import type { PlayBoardCellView } from '@ports';
import type { PlayHighlights, SeatSelection } from './selection';

type CellHighlight = PlayBoardCellView['highlight'];

function highlightFor(
  highlights: PlayHighlights,
  coordinate: string,
): CellHighlight {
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

/**
 * Merge each board space with selection highlights and pending setup placements.
 * A highlight whose coordinate is not on the board is omitted: the view does not invent a space.
 */
function projectPlayBoardCells(args: {
  board: Board | undefined;
  highlights: PlayHighlights;
  selection: SeatSelection;
  /** Destination cells of a unit being inspected, not the unit being moved. */
  previewCoordinates?: ReadonlySet<string>;
}): Readonly<Partial<Record<string, PlayBoardCellView>>> {
  const board = args.board;
  if (board === undefined) {
    const empty: Readonly<Partial<Record<string, PlayBoardCellView>>> = {};
    return empty;
  }

  const cells: Partial<Record<string, PlayBoardCellView>> = {};
  for (const [coordinate, space] of Object.entries(board.board)) {
    if (space === undefined) {
      continue;
    }
    const pendingPlacements = pendingOn(args.selection, coordinate);
    let highlight = highlightFor(args.highlights, coordinate);
    let facingPicker = args.highlights.facingPickerCells.has(coordinate);
    if (
      highlight === 'none' &&
      !facingPicker &&
      args.previewCoordinates?.has(coordinate) === true
    ) {
      highlight = 'preview';
    }
    if (pendingPlacements.length > 0) {
      if (highlight === 'none') {
        highlight = 'selected';
      }
      facingPicker = false;
    }
    const enabledFacings = facingPicker
      ? facingsFor(args.highlights, coordinate)
      : [];
    const committed = boardSpaceToCellView(coordinate, space);
    const pendingNames = pendingPlacements.map((entry) => {
      const occupant = {
        label: unitInstanceLabel(entry.unit),
        facing: entry.placement.facing,
      };
      return occupant;
    });
    const nameHighlight = highlight === 'none' ? undefined : highlight;
    const accessibleName = boardCellAccessibleName({
      coordinate,
      units: [...committed.units, ...pendingNames],
      commanders: space.commanders,
      highlight: nameHighlight,
      facingPicker,
    });
    const view: PlayBoardCellView = {
      space,
      pendingPlacements,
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
