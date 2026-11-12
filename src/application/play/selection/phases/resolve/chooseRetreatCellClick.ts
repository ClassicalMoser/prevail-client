import type {
  Coordinate,
  GameState,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import { retreatDestination } from './retreatDestination';
import type {
  CellClickResult,
  SeatSelection,
} from '@application/play/selection/core/types';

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
  const event = options.events.find(
    (e) => retreatDestination(state, e) === coordinate,
  );
  if (event === undefined) {
    return { selection };
  }
  return { selection, submit: event };
}
