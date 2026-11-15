import type {
  Coordinate,
  GameState,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import { retreatDestination } from './retreatDestination';
import type { CellClickResult } from '@selection/core/types/cellClickResult';
import type { SeatSelection } from '@selection/core/types/seatSelection';

/**
 * A click on the cell a retreat ends on chooses that retreat (§9.1.3). Called
 * by `handleCellClick`. Two retreats that end on one cell with different
 * facings are two choices (§9.1.3), and this click picks the first listed.
 */
// TODO(wrong): the cell does not tell the two apart, so the player cannot choose between equally small retreats to one space that end in different facings. Settle by offering the list buttons (`itemsForRetreatOption`) for those, or an arrow picker as for a move; check whether the rules ever list such a tie.
export function chooseRetreatCellClick(args: {
  coordinate: Coordinate;
  options: Extract<
    LegalPlayerChoiceOptions,
    { choiceType: 'chooseRetreatOption' }
  >;
  selection: SeatSelection;
  state: GameState;
}): CellClickResult {
  const { coordinate, options, selection, state } = args;
  // The retreat is chosen by where it ends; the rules listed the paths, and the
  // cell is the click.
  const event = options.events.find(
    (e) => retreatDestination(state, e) === coordinate,
  );
  if (event === undefined) {
    // The cell is no retreat ending; the draft stays.
    return { selection };
  }

  // The rules' own retreat event is sent.
  return { selection, submit: event };
}
