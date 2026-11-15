import type {
  Coordinate,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import type { CellClickResult } from '@selection/core/types/cellClickResult';
import type { SeatSelection } from '@selection/core/types/seatSelection';

/**
 * A click on an engaged space chooses that fight to resolve next (§4.4.2).
 * Called by `handleCellClick`.
 */
export function chooseMeleeCellClick(args: {
  coordinate: Coordinate;
  options: Extract<
    LegalPlayerChoiceOptions,
    { choiceType: 'chooseMeleeResolution' }
  >;
  selection: SeatSelection;
}): CellClickResult {
  const { coordinate, options, selection } = args;
  // Only a space the rules listed as an engagement to fight is a choice.
  const event = options.events.find((e) => e.space === coordinate);
  if (event === undefined) {
    // The cell holds no fight to choose; the draft stays.
    return { selection };
  }

  // The choice is the click, so the rules' own event for that space is sent.
  return { selection, submit: event };
}
