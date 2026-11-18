import { getPlayerUnitsWithPlacementOnBoard } from '@classicalmoser/prevail-rules/domain';
import type {
  GameState,
  LegalPlayerChoiceOptions,
  UnitWithPlacement,
} from '@classicalmoser/prevail-rules/domain';
import { unitKey } from '@gameState';
import type { SeatSelection } from '../../core/types/seatSelection';

/**
 * The rallying player's units on the board that the draft has not yet given a
 * place under any unit support (§10.4.4): the ones that rout if the check
 * ended now. Empty outside the support check, or with no snapshot to read the
 * board from. Read by `applySupportHighlights`, which marks them, and by
 * `unsupportedUnitCount`, which counts them.
 */
function unitsWithoutSupport(
  options: LegalPlayerChoiceOptions | undefined,
  selection: SeatSelection,
  state: GameState | undefined,
): UnitWithPlacement[] {
  // Not the support check, or no board to read: nobody is waiting on a place.
  if (options?.choiceType !== 'assignUnitSupport' || state === undefined) {
    return [];
  }

  // A unit holds a place once any assignment in the draft names it.
  const covered = new Set(
    selection.kind === 'assignUnitSupport'
      ? selection.assignments.flatMap((assignment) =>
          assignment.units.map(unitKey),
        )
      : [],
  );
  const units = [
    ...getPlayerUnitsWithPlacementOnBoard(
      state,
      options.assignUnitSupport.player,
    ),
  ].filter(({ unit }) => !covered.has(unitKey(unit)));

  // The caller gets every unit still without a place, where it stands.
  return units;
}

/** How many of the rallying player's units still have no place (§10.4.4). */
function unsupportedUnitCount(
  options: LegalPlayerChoiceOptions | undefined,
  selection: SeatSelection,
  state: GameState | undefined,
): number {
  const count = unitsWithoutSupport(options, selection, state).length;

  // The caller gets the number the support bar shows.
  return count;
}

export { unitsWithoutSupport, unsupportedUnitCount };
