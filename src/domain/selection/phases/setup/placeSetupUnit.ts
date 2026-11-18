import type {
  Coordinate,
  LegalPlayerChoiceOptionsFor,
  UnitFacing,
  UnitWithPlacement,
} from '@classicalmoser/prevail-rules/domain';
import { unitKey } from '@gameState';
import type { CellClickResult } from '../../core/types/cellClickResult';
import type { SeatSelection } from '../../core/types/seatSelection';

/**
 * Sets the selected unit on a cell with a facing, and moves on to the next
 * unplaced unit of the same type, else the first unplaced unit, or, when none
 * is left, to waiting for the commander's cell.
 * Called by `handleSetupCellClick` and `handleSetupFacingClick`. A click the
 * deployment cannot take (no unit selected, a cell outside the zone, a cell
 * already holding a unit) leaves the draft as it was.
 */
export function placeSetupUnit(args: {
  coordinate: Coordinate;
  facing: UnitFacing;
  options: LegalPlayerChoiceOptionsFor<'setupUnits'>;
  selection: Extract<SeatSelection, { kind: 'setup' }>;
}): CellClickResult {
  const { coordinate, facing, options, selection } = args;
  // There must be a unit in hand to place.
  if (selection.selectedUnit === undefined) {
    return { selection };
  }

  // A unit goes only on a cell the rules listed for deployment (§3.5.1).
  if (!options.setupUnits.coordinates.includes(coordinate)) {
    return { selection };
  }

  // One unit to a space (§3.5.1), so a cell that already holds a staged unit
  // refuses another.
  if (
    selection.unitPlacements.some((p) => p.placement.coordinate === coordinate)
  ) {
    return { selection };
  }

  // The unit stands where it was clicked, facing as chosen.

  const placement: UnitWithPlacement = {
    unit: selection.selectedUnit,
    placement: { coordinate, facing },
  };
  const placements = [...selection.unitPlacements, placement];

  // The next unit to place is the first one not yet down.
  const remaining = options.setupUnits.units.filter(
    (unit) => !placements.some((p) => unitKey(p.unit) === unitKey(unit)),
  );

  // Every unit is down: the draft turns to the commander's cell (§3.5.3).
  if (remaining.length === 0) {
    // The draft waiting for the commander's cell, with no unit selected.
    return {
      selection: {
        kind: 'setup',
        selectedUnit: undefined,
        unitPlacements: placements,
        awaitingCommander: true,
        commanderCoordinate: undefined,
      },
    };
  }

  // The player keeps the type they chose: the next unit is another of the
  // same type while one is left, and only then the first unit not yet down.
  const placedType = selection.selectedUnit.unitType.id;
  const next =
    remaining.find((unit) => unit.unitType.id === placedType) ?? remaining[0];

  // Units remain: the draft with this one down and the next one selected.
  return {
    selection: {
      kind: 'setup',
      selectedUnit: next,
      unitPlacements: placements,
      awaitingCommander: false,
      commanderCoordinate: undefined,
    },
  };
}
