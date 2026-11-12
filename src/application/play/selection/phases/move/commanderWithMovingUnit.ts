import { getBoardSpace } from '@classicalmoser/prevail-rules/domain';
import type {
  GameState,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';

/**
 * Whether the mover's own commander stands in its space, and so may ride
 * along or stay behind (§4.3.10). Only then does the player have a choice.
 */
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
    return false;
  }
  const { unit, placement } = options.movingUnit;
  const space = getBoardSpace(state.boardState, placement.coordinate);
  return space.commanders.includes(unit.playerSide);
}
