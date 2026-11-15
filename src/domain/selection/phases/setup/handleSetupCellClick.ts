import type {
  Coordinate,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import { defaultFacingForSide } from '@selection/core/defaultFacingForSide';
import type { CellClickResult } from '@selection/core/types/cellClickResult';
import type { SeatSelection } from '@selection/core/types/seatSelection';
import { buildSetupSubmit } from './buildSetupSubmit';
import { placeSetupUnit } from './placeSetupUnit';
import { selectSetupUnit } from './selectSetupUnit';

/**
 * What a cell click does during deployment (§3.5). Before all units are down: a
 * click on a placed unit lifts it, and a click on a free zone cell places the
 * selected unit facing its side's default. After: a click on a zone cell puts
 * the commander there and sends the whole deployment. Called by
 * `handleCellClick`.
 */
export function handleSetupCellClick(args: {
  coordinate: Coordinate;
  options: Extract<LegalPlayerChoiceOptions, { choiceType: 'setupUnits' }>;
  selection: SeatSelection;
}): CellClickResult {
  const { coordinate, options, selection } = args;
  // The draft is not a deployment, so the click has no use.
  if (selection.kind !== 'setup') {
    return { selection };
  }

  if (!selection.awaitingCommander) {
    // A staged unit can be taken back off the board by clicking it, to place it
    // again elsewhere.
    const staged = selection.placements.find(
      (p) => p.placement.coordinate === coordinate,
    );
    if (staged !== undefined) {
      // The unit is lifted and selected again, ready for a new cell.
      return {
        selection: selectSetupUnit(selection, staged.unit),
      };
    }
    // A unit goes only on a cell of its own zone (§3.5.1), and only if one is
    // selected.
    if (
      selection.selectedUnit === undefined ||
      !options.setupUnits.coordinates.includes(coordinate)
    ) {
      // The click is outside the zone, or there is no unit to place; the draft
      // stays.
      return { selection };
    }

    // A click without an arrow deploys the unit facing the enemy's edge; an
    // arrow overrides it.
    // The draft with the unit placed, and the next unit selected.
    return placeSetupUnit({
      coordinate,
      facing: defaultFacingForSide(options.setupUnits.player),
      options,
      selection,
    });
  }
  // The commander stands on any cell of the zone (§3.5.3), so a click outside
  // it is not the commander.
  if (!options.setupUnits.coordinates.includes(coordinate)) {
    return { selection };
  }

  // The deployment is complete; the commander's cell is the last pick, so this
  // click sends it all.
  return {
    selection,
    submit: buildSetupSubmit(options, selection.placements, coordinate),
  };
}
