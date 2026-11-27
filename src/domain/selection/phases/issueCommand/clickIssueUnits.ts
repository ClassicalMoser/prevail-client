import {
  findPlayerUnitWithPosition,
  isSameUnitInstance,
} from '@classicalmoser/prevail-rules/domain';
import type {
  Coordinate,
  GameState,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';
import type { IssueSelection } from './issueSelection';
import { openUnits } from './openOrders';

/**
 * A click on a board cell for a units command (§4.3.2): the draft with the
 * unit added to the order, or taken out if already picked. Called by
 * `handleIssueCommandCellClick`.
 */
export function clickIssueUnits(args: {
  coordinate: Coordinate;
  player: PlayerSide;
  issueSelection: IssueSelection;
  state: GameState;
}): IssueSelection {
  const { coordinate, player, issueSelection, state } = args;
  // Only the player's own unit can be ordered (§4.3.4).
  const hit = findPlayerUnitWithPosition(state.boardState, coordinate, player);
  if (hit === undefined) {
    // The cell holds none of the player's units, so the draft stays.
    return issueSelection;
  }

  // Clicking a picked unit takes it back out of the order.
  const already = issueSelection.units.some((entry) =>
    isSameUnitInstance(entry.unit, hit.unit),
  );
  if (already) {
    // The order without that unit.
    return {
      ...issueSelection,
      units: issueSelection.units.filter(
        (entry) => !isSameUnitInstance(entry.unit, hit.unit),
      ),
    };
  }

  // Only a unit the rules still offer after the picks so far can be added:
  // the order's restrictions, and its number as a ceiling (§4.3.2, §4.3.4).
  const { next } = openUnits(issueSelection, player, state);
  if (!next.some((unit) => isSameUnitInstance(unit, hit.unit))) {
    // The unit may not take this order now, so the draft stays.
    return issueSelection;
  }

  // The order with the unit added.
  return {
    ...issueSelection,
    units: [...issueSelection.units, hit],
  };
}
