import { getBoardSpace } from '@classicalmoser/prevail-rules/domain';
import type {
  GameState,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';

/**
 * Whether the mover's own commander stands in its space, and so may ride
 * along or stay behind (§4.3.10). Only then does the player have a choice.
 */
// A reader, not a `find*`: it answers false for every absence rather than
// throwing. Called by `moveActions.onToggleBringCommander` and
// `choicePresentationMemo`.
export function commanderWithMovingUnit(
  options: LegalPlayerChoiceOptions | undefined,
  state: GameState | undefined,
): boolean {
  if (
    options === undefined ||
    state === undefined ||
    options.choiceType !== 'moveUnit' ||
    options.movingUnit === null
  ) {
    // No unit is being moved (or no snapshot), so there is no commander to
    // bring.
    return false;
  }

  // The commander can ride only if it stands in the moving unit's space at the
  // start (§4.3.10).
  const { unit, placement } = options.movingUnit;
  const space = getBoardSpace(state.boardState, placement.coordinate);

  // The player is offered the ride only when the unit's own commander is there;
  // an enemy commander in the space is with its own unit and is not offered
  // (§4.3.10).
  return space.commanders.includes(unit.playerSide);
}
