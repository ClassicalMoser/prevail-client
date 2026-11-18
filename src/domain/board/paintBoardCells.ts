import {
  boardCellAccessibleName,
  boardSpaceUnits,
  boardUnitView,
  unitKey,
} from '@gameState';
import type { BoardUnitView } from '@gameState';
import {
  getBoardCoordinates,
  getBoardSpace,
} from '@classicalmoser/prevail-rules/domain';
import type {
  Coordinate,
  GameState,
  UnitFacing,
  UnitWithPlacement,
} from '@classicalmoser/prevail-rules/domain';
import type { CellHighlight, PlayHighlights, SeatSelection } from '@selection';
import type { BoardCellView } from './boardCellView';
import { commandedUnitsFromState } from './commandedUnitsFromState';
import { fightCoordinate } from './fightCoordinate';
import { hideAnimatedUnit } from './hideAnimatedUnit';
import type { MovePlayback } from './movePlayback';

/**
 * What a seat lays over the board for its own choice: the selection marks, the
 * draft (whose staged setup placements stand on their cells), and the range of
 * the unit under the pointer. A table where nobody chooses has none.
 */
interface SeatBoardMarks {
  /** The seat's highlights: cell marks and open facing pickers. */
  highlights: PlayHighlights;
  /** The seat's draft, for its staged setup placements. */
  selection: SeatSelection;
  /** Destination cells of a unit being inspected, not the unit being moved. */
  previewCoordinates: ReadonlySet<Coordinate>;
}

/**
 * The selection mark on a cell, from the seat's highlights.
 * A cell the selection does not mark answers `'none'`.
 */
function markedHighlight(
  highlights: PlayHighlights,
  coordinate: Coordinate,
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
  coordinate: Coordinate,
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
  coordinate: Coordinate,
): readonly UnitWithPlacement[] {
  // Outside setup, no unit stands on a cell without being on the board.
  if (selection.kind !== 'setup') {
    return [];
  }

  // The player sees their staged units on the cells they picked.
  const placements = selection.unitPlacements.filter(
    (entry) => entry.placement.coordinate === coordinate,
  );
  return placements;
}

/**
 * A published token, marked commanded when its unit was issued an order this
 * round (§4.3), with the order's words for the cell's name.
 */
function publishedChip(
  unit: BoardUnitView,
  commands: ReadonlyMap<string, string>,
): { chip: BoardUnitView; commandLabel: string | undefined } {
  const commandLabel = commands.get(unitKey(unit.unit));

  // Not ordered this round: the token stands as the space holds it.
  if (commandLabel === undefined) {
    return { chip: unit, commandLabel };
  }

  // Ordered: the board strokes it and the name says the order.
  const chip: BoardUnitView = { ...unit, commanded: true };
  return { chip, commandLabel };
}

/** Staged setup token. Same chip as a published unit, not yet on the space. */
function pendingChip(entry: UnitWithPlacement): BoardUnitView {
  // It looks like a published unit so the player sees where it will stand,
  // and is flagged pending so the board can tell it apart.
  const mark = boardUnitView(entry.unit, entry.placement.facing, false);
  const chip: BoardUnitView = {
    ...mark,
    pending: true,
  };
  return chip;
}

/**
 * Paint one cell per board space, the one way every table draws its board.
 * Each cell carries its tokens (an ordered unit marked commanded, a staged
 * setup placement marked pending), the seat's highlight and facing picker,
 * whether the fight being resolved is there, and a screen-reader name built
 * once from all of it. A move being replayed is lifted from its resting cell,
 * so it shows once, in motion.
 *
 * Read by `createGameStateProjections` (no marks), the bot-vs-bot watch (no
 * marks, a replay) and the seat's `boardCellsMemo` (marks and a replay).
 *
 * @param args.state - The game; no game gives no cells
 * @param args.marks - The seat's selection marks; omitted where nobody chooses
 * @param args.movePlayback - The move being replayed, if any
 * @returns Every cell the board has, keyed by coordinate
 */
function paintBoardCells(args: {
  state: GameState | undefined;
  marks?: SeatBoardMarks;
  movePlayback?: MovePlayback;
}): Readonly<Partial<Record<Coordinate, BoardCellView>>> {
  const { state, marks } = args;

  // No game has arrived, so there is nothing to paint.
  if (state === undefined) {
    const empty: Readonly<Partial<Record<Coordinate, BoardCellView>>> = {};
    return empty;
  }

  // Read once for the whole board: who was ordered this round, and where a
  // fight is being resolved.
  const commands = commandedUnitsFromState(state);
  const fight = fightCoordinate(state);

  const cells: Partial<Record<Coordinate, BoardCellView>> = {};
  // The player gets one cell per space, so the grid is always complete.
  // The rules list the board's spaces, so every one is present.
  for (const coordinate of getBoardCoordinates(state.boardState)) {
    const space = getBoardSpace(state.boardState, coordinate);
    // Published occupants, then the seat's staged setup placements, which
    // have been ordered nothing.
    const published = boardSpaceUnits(space).map((unit) =>
      publishedChip(unit, commands),
    );
    const staged =
      marks === undefined ? [] : pendingOn(marks.selection, coordinate);
    const units = [
      ...published.map((entry) => entry.chip),
      ...staged.map((entry) => pendingChip(entry)),
    ];

    // Selection marks win. A hovered destination is preview only while the cell is idle.
    let highlight: BoardCellView['highlight'] =
      marks === undefined
        ? 'none'
        : markedHighlight(marks.highlights, coordinate);
    let facingPicker =
      marks !== undefined && marks.highlights.facingPickerCells.has(coordinate);

    // The preview must not hide a real selection or an open facing picker.
    const previewing =
      highlight === 'none' &&
      !facingPicker &&
      marks?.previewCoordinates.has(coordinate) === true;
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
    const enabledFacings =
      facingPicker && marks !== undefined
        ? facingsFor(marks.highlights, coordinate)
        : [];

    // The screen-reader name says what the eye sees: units with their orders,
    // commanders and the highlight, with an idle cell saying nothing about one.
    const nameUnits = [
      ...published.map(({ chip, commandLabel }) => ({
        label: chip.label,
        facing: chip.facing,
        commandLabel,
      })),
      ...staged.map((entry) => pendingChip(entry)),
    ];
    const nameHighlight = highlight === 'none' ? undefined : highlight;
    const accessibleName = boardCellAccessibleName({
      coordinate,
      units: nameUnits,
      commanders: space.commanders,
      highlight: nameHighlight,
      facingPicker,
    });
    const view: BoardCellView = {
      commanders: space.commanders,
      units,
      highlight,
      facingPicker,
      enabledFacings,
      fighting: coordinate === fight,
      accessibleName,
    };
    cells[coordinate] = view;
  }

  // The caller gets every space as a cell, with a replayed move's token
  // lifted from where it will come to rest.
  const shown = hideAnimatedUnit(cells, args.movePlayback);
  return shown;
}

export { type SeatBoardMarks, paintBoardCells };
