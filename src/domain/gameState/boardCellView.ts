// TODO(composition): this module projects `BoardSpace` into a board cell (a
// view model) and builds player-facing words (`unitInstanceLabel`); the
// `@board` README claims the projection and `@labels` exists for the words.
// What would settle it: decide the owner, then move `boardCellView`,
// `boardCellAccessibleName` and `unitInstanceLabel` together. `@board`'s
// `playBoardProjection` already calls into it from the other side.
import {
  getOppositeFacing,
  hasEngagedUnits,
  hasSingleUnit,
} from '@classicalmoser/prevail-rules/domain';
import type {
  Board,
  BoardSpace,
  PlayerSide,
  UnitFacing,
  UnitInstance,
} from '@classicalmoser/prevail-rules/domain';
import { boardCellAccessibleName } from './boardCellAccessibleName';
import { playerSideLabel } from './playerSideLabel';
import { unitMarkTemplate } from './unitMarkTemplate';
import type { UnitMarkTemplate } from './unitMarkTemplate';

/**
 * One unit token on the board as the board draws it. Written by
 * `boardUnitView`, read by the board cell and the hover stat preview.
 */
interface BoardUnitView {
  /** The unit named by side and type, shared with the issued-commands list. */
  label: string;
  /** Which way the token points (§2.3.1). */
  facing: UnitFacing;
  /** Frame and name plate. Artwork is a separate slot in the banner. */
  template: UnitMarkTemplate;
  /** Banner illustration. The unit type's image URL, or null when it has none. */
  imageUrl: string | null;
  /** Whose unit it is, which decides the token's ink. */
  playerSide: PlayerSide;
  /**
   * This unit was issued a command this round.
   * Omitted when it was not. The board draws a stroke; the cell name says the command.
   */
  commanded?: boolean;
  /** Published unit card identity for hover stat preview. */
  unitTypeId: string;
  /** The version of the published card, so the preview shows the right stats. */
  unitTypeVersion: string;
  /** The unit type's own name, without the side. */
  unitTypeName: string;
  /** Half of an engaged pair. The two tokens share one octagon. */
  engaged: boolean;
}

/**
 * One board cell as the board draws it. Written by `boardSpaceToCellView`
 * for a committed board and by the play-board projection for a staged one;
 * read by the board component.
 */
interface BoardCellView {
  /** The cell's address as the board keys it. */
  coordinate: string;
  /** Sides whose commander stands here; commanders take no space (§2.2.2). */
  commanders: PlayerSide[];
  /** Zero, one, or two (an engaged pair, §2.2.1) tokens. */
  units: BoardUnitView[];
  /** Screen-reader name. Built here so the board does not assemble one. */
  accessibleName: string;
}

/** Player-facing unit name: side and type, no instance number. */
function unitInstanceLabel(unit: UnitInstance): string {
  // Side first, because the player tells their units from the enemy's by it.
  const side = playerSideLabel(unit.playerSide);
  const name = unit.unitType.name;
  const label = `${side} ${name}`;

  // The caller gets the name the board and the issued-commands list share.
  return label;
}

/** One token: label, facing, printed template, and the banner illustration. */
function boardUnitView(
  unit: UnitInstance,
  facing: UnitFacing,
  engaged: boolean,
): BoardUnitView {
  // The token's ink follows its side; the artwork is the unit type's own.
  const template = unitMarkTemplate(unit.playerSide);
  const imageUrl = unit.unitType.imageUrl;

  // The card identity rides along so hovering a token can show its card.
  const view: BoardUnitView = {
    label: unitInstanceLabel(unit),
    facing,
    template,
    imageUrl,
    playerSide: unit.playerSide,
    unitTypeId: unit.unitType.id,
    unitTypeVersion: unit.unitType.version,
    unitTypeName: unit.unitType.name,
    engaged,
  };

  // The caller gets everything the board needs to draw one token.
  return view;
}

/**
 * The view of one board cell. Total: a space with no unit gives a cell with
 * no tokens. Callers: `projectBoardCells`, and the play-board projection
 * when it lays staged moves over a committed cell.
 */
const boardSpaceToCellView = (
  coordinate: string,
  space: BoardSpace,
): BoardCellView => {
  const units: BoardUnitView[] = [];
  const presence = space.unitPresence;

  // A lone unit gets one token. It is not engaged.
  if (hasSingleUnit(presence)) {
    units.push(boardUnitView(presence.unit, presence.facing, false));
  } else if (hasEngagedUnits(presence)) {
    // An engaged pair stand face to face (§6.1), so the second unit faces
    // opposite the first and the two tokens share the cell.
    const secondaryFacing = getOppositeFacing(presence.primaryFacing);
    units.push(
      boardUnitView(presence.primaryUnit, presence.primaryFacing, true),
      boardUnitView(presence.secondaryUnit, secondaryFacing, true),
    );
  }

  // The cell's spoken name is built with the cell so the board need not.
  const commanders = space.commanders;
  const accessibleName = boardCellAccessibleName({
    coordinate,
    units,
    commanders,
  });
  const view: BoardCellView = {
    coordinate,
    commanders,
    units,
    accessibleName,
  };

  // The caller gets one cell, ready to draw and to read aloud.
  return view;
};

/**
 * Builds a coordinate → cell view map from board state for dumb board rendering.
 * Each cell carries its accessible name. The board reads that string.
 *
 * Total: no board yet (before play starts) gives an empty map.
 */
const projectBoardCells = (
  board: Board | undefined,
): Readonly<Partial<Record<string, BoardCellView>>> => {
  // Before the board exists the table draws nothing rather than a guess.
  if (!board) {
    const empty: Readonly<Partial<Record<string, BoardCellView>>> = {};

    // The caller gets no cells.
    return empty;
  }

  // Each space the board holds becomes one cell, keyed by its address.
  const cells: Partial<Record<string, BoardCellView>> = {};
  for (const [coordinate, space] of Object.entries(board.board)) {
    if (space !== undefined) {
      cells[coordinate] = boardSpaceToCellView(coordinate, space);
    }
  }

  // The caller gets every cell the board has, ready for the table to draw.
  return cells;
};

export {
  type BoardUnitView,
  type BoardCellView,
  boardUnitView,
  boardSpaceToCellView,
  projectBoardCells,
  unitInstanceLabel,
};
