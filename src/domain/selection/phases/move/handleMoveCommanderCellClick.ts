import { PLAYER_CHOICE_EVENT_TYPE } from '@classicalmoser/prevail-rules/domain';
import type {
  Coordinate,
  GameState,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import { concretePlayer } from '@selection/core/concretePlayer';
import type { CellClickResult } from '@selection/core/types/cellClickResult';
import type { SeatSelection } from '@selection/core/types/seatSelection';

/**
 * A click on a cell for the commander's move (§4.2): a cell the rules listed
 * sends the move at once. Called by `handleCellClick`.
 */
export function handleMoveCommanderCellClick(args: {
  coordinate: Coordinate;
  options: Extract<LegalPlayerChoiceOptions, { choiceType: 'moveCommander' }>;
  selection: SeatSelection;
  state: GameState;
}): CellClickResult {
  const { coordinate, options, selection, state } = args;
  // A commander moves only to a space the rules listed (§4.2.4); with no
  // starting space there is nothing to move.
  if (
    options.startingCoordinate === null ||
    !options.destinations.includes(coordinate)
  ) {
    return { selection };
  }

  // Choosing the destination is the whole choice, so the click sends the move
  // from where the commander stands.
  return {
    selection,
    submit: {
      eventType: PLAYER_CHOICE_EVENT_TYPE,
      choiceType: 'moveCommander',
      player: concretePlayer(options, state),
      from: options.startingCoordinate,
      to: coordinate,
    },
  };
}
