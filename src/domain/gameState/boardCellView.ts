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

interface BoardUnitView {
  label: string;
  facing: UnitFacing;
  /** Frame and name plate. Artwork is a separate slot in the banner. */
  template: UnitMarkTemplate;
  /** Banner illustration. The unit type's image URL, or null when it has none. */
  imageUrl: string | null;
  playerSide: PlayerSide;
  /**
   * This unit was issued a command this round.
   * Omitted when it was not. The board draws a stroke; the cell name says the command.
   */
  commanded?: boolean;
  /** Published unit card identity for hover stat preview. */
  unitTypeId: string;
  unitTypeVersion: string;
  unitTypeName: string;
  /** Half of an engaged pair. The two tokens share one octagon. */
  engaged: boolean;
}

interface BoardCellView {
  coordinate: string;
  commanders: PlayerSide[];
  units: BoardUnitView[];
  /** Screen-reader name. Built here so the board does not assemble one. */
  accessibleName: string;
}

/** Player-facing unit name: side and type, no instance number. */
function unitInstanceLabel(unit: UnitInstance): string {
  const side = playerSideLabel(unit.playerSide);
  const name = unit.unitType.name;
  const label = `${side} ${name}`;
  return label;
}

/** One token: label, facing, printed template, and the banner illustration. */
function boardUnitView(
  unit: UnitInstance,
  facing: UnitFacing,
  engaged: boolean,
): BoardUnitView {
  const template = unitMarkTemplate(unit.playerSide);
  const imageUrl = unit.unitType.imageUrl;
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
  return view;
}

const boardSpaceToCellView = (
  coordinate: string,
  space: BoardSpace,
): BoardCellView => {
  const units: BoardUnitView[] = [];
  const presence = space.unitPresence;

  if (hasSingleUnit(presence)) {
    units.push(boardUnitView(presence.unit, presence.facing, false));
  } else if (hasEngagedUnits(presence)) {
    const secondaryFacing = getOppositeFacing(presence.primaryFacing);
    units.push(
      boardUnitView(presence.primaryUnit, presence.primaryFacing, true),
      boardUnitView(presence.secondaryUnit, secondaryFacing, true),
    );
  }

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
  return view;
};

/**
 * Builds a coordinate → cell view map from board state for dumb board rendering.
 * Each cell carries its accessible name. The board reads that string.
 */
const projectBoardCells = (
  board: Board | undefined,
): Readonly<Partial<Record<string, BoardCellView>>> => {
  if (!board) {
    const empty: Readonly<Partial<Record<string, BoardCellView>>> = {};
    return empty;
  }

  const cells: Partial<Record<string, BoardCellView>> = {};
  for (const [coordinate, space] of Object.entries(board.board)) {
    if (space !== undefined) {
      cells[coordinate] = boardSpaceToCellView(coordinate, space);
    }
  }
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
