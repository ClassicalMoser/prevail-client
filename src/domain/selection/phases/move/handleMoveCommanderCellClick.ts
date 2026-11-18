import { PLAYER_CHOICE_EVENT_TYPE } from '@classicalmoser/prevail-rules/domain';
import type {
  Coordinate,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import type { CellClickResult } from '../../core/types/cellClickResult';
import type { SeatSelection } from '../../core/types/seatSelection';

/**
 * A click on a cell for the commander's move (§4.2): a cell the rules listed
 * sends the move at once. Called by `handleCellClick`.
 */
export function handleMoveCommanderCellClick(args: {
  coordinate: Coordinate;
  options: Extract<LegalPlayerChoiceOptions, { choiceType: 'moveCommander' }>;
  selection: SeatSelection;
}): CellClickResult {
  const { coordinate, options, selection } = args;
  // A commander moves only to a space the rules listed (§4.2.4).
  if (!options.destinations.includes(coordinate)) {
    return { selection };
  }

  // Choosing the destination is the whole choice, so the click sends the move
  // from where the commander stands, as the side the rules asked.
  return {
    selection,
    submit: {
      eventType: PLAYER_CHOICE_EVENT_TYPE,
      choiceType: 'moveCommander',
      player: options.playerSource,
      from: options.startingCoordinate,
      to: coordinate,
    },
  };
}
