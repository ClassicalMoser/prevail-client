import type {
  Coordinate,
  GameState,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import type { SeatSelection } from '../core/types/seatSelection';
import { issueClickableCoordinates } from '../phases/issueCommand/issueClickableCoordinates';
import { rangedClickableCoordinates } from '../phases/ranged/rangedClickableCoordinates';

/**
 * The units the next click of a staged order or shot may pick, for the choice
 * the seat owes and its draft. Empty for any other choice, or when the draft
 * does not match the choice. Read by `computeHighlights` and the rail's hint
 * ("No eligible units").
 *
 * @param options - The choice the seat owes, if any
 * @param selection - The seat's draft
 * @param state - The game, if one has arrived
 * @returns The cells to light as legal
 */
function clickableUnitCoordinates(
  options: LegalPlayerChoiceOptions | undefined,
  selection: SeatSelection,
  state: GameState | undefined,
): Coordinate[] {
  // No game or no choice: nothing to pick.
  if (options === undefined || state === undefined) {
    return [];
  }
  if (
    options.choiceType === 'issueCommands' &&
    selection.kind === 'issueCommands'
  ) {
    return issueClickableCoordinates(options, selection, state);
  }
  if (
    options.choiceType === 'performRangedAttack' &&
    selection.kind === 'performRangedAttack'
  ) {
    return rangedClickableCoordinates(options, selection, state);
  }

  // Every other choice lights its cells from its options alone.
  return [];
}

export { clickableUnitCoordinates };
