// TODO(composition): this module builds player-facing words
// (`unitInstanceLabel`) beside the token, and `@labels` exists for the words.
// The cell itself is `@board`'s. What would settle it: move
// `unitInstanceLabel` and `boardCellAccessibleName` to `@labels` together.
import {
  getOppositeFacing,
  hasEngagedUnits,
  hasSingleUnit,
} from '@classicalmoser/prevail-rules/domain';
import type {
  BoardSpace,
  UnitFacing,
  UnitInstance,
} from '@classicalmoser/prevail-rules/domain';
import { playerSideLabel } from './playerSideLabel';
import { unitMarkTemplate } from './unitMarkTemplate';
import type { UnitMarkTemplate } from './unitMarkTemplate';

/**
 * One unit token on the board as the board draws it. Written by
 * `boardUnitView`, read by the board cell and the hover stat preview.
 */
interface BoardUnitView {
  /** The unit itself, as the rules hold it: side, type, and which one it is. */
  unit: UnitInstance;
  /** Which way the token points (§2.3.1). */
  facing: UnitFacing;
  /** The unit named by side and type, shared with the issued-commands list. */
  label: string;
  /** Frame and name plate. Artwork is the unit type's own image. */
  template: UnitMarkTemplate;
  /**
   * This unit was issued a command this round. The board draws a stroke; the
   * cell name says the command.
   */
  commanded: boolean;
  /** Half of an engaged pair. The two tokens share one octagon. */
  engaged: boolean;
  /** A setup placement staged on the cell and not yet published (§3.5.1). */
  pending: boolean;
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

/**
 * One token: the unit, its facing, its label and its printed template. It is
 * neither commanded nor staged; the painter marks those.
 */
function boardUnitView(
  unit: UnitInstance,
  facing: UnitFacing,
  engaged: boolean,
): BoardUnitView {
  // The token's ink follows its side; the unit rides along whole, so the
  // artwork and the hover card are read from its type.
  const template = unitMarkTemplate(unit.playerSide);
  const view: BoardUnitView = {
    unit,
    facing,
    label: unitInstanceLabel(unit),
    template,
    commanded: false,
    engaged,
    pending: false,
  };

  // The caller gets everything the board needs to draw one token.
  return view;
}

/**
 * The tokens standing on one space, as the rules hold it. Total: a space with
 * no unit gives no tokens. Read by `@board`'s `paintBoardCells`.
 */
function boardSpaceUnits(space: BoardSpace): BoardUnitView[] {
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

  // The caller gets the space's tokens, none, one or an engaged pair.
  return units;
}

export {
  type BoardUnitView,
  boardSpaceUnits,
  boardUnitView,
  unitInstanceLabel,
};
