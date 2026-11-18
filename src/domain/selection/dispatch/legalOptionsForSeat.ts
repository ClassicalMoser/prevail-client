import {
  getLegalPlayerChoiceOptions,
  isSideAsked,
} from '@classicalmoser/prevail-rules/domain';
import type {
  GameState,
  LegalPlayerChoiceOptions,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';

/**
 * Read the engine's legal choice and drop its null.
 * The rules answer null when nothing is owed a choice (the game is over, or the
 * engine applies the next effect itself). A throw is an enumerator's fault and
 * is left to reach the page.
 */
function legalOptionsFromEngine(
  state: GameState,
): LegalPlayerChoiceOptions | undefined {
  // Ask the rules for the choice they expect next.
  const options = getLegalPlayerChoiceOptions(state);
  // Null and undefined both mean "no choice"; the seat speaks only undefined.
  if (options === null) {
    return undefined;
  }
  // A choice is owed.
  return options;
}

/**
 * Legal options when it is this seat's turn.
 * Undefined means there is nothing for this seat to choose. Callers get one
 * absence value. The rules engine's null does not pass this function.
 */
function legalOptionsForSeat(
  state: GameState | undefined,
  humanSide: PlayerSide,
): LegalPlayerChoiceOptions | undefined {
  // No snapshot yet, so there is no choice to offer.
  if (state === undefined) {
    return undefined;
  }
  // Ask the rules what is owed; they answer for the whole table, not this seat.
  const engineOptions = legalOptionsFromEngine(state);
  // No engine choice, or the choice is not asked of this seat. Choosing cards
  // is asked of both sides at once (§4.1.1).
  if (
    engineOptions === undefined ||
    !isSideAsked(engineOptions.playerSource, humanSide)
  ) {
    return undefined;
  }
  // The seat is owed this choice, so it gets the options as the rules gave
  // them.
  return engineOptions;
}

export { legalOptionsForSeat };
