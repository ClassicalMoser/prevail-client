import type {
  Board,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import type { ChoiceListItem } from '@selection/core/types/choiceListItem';
import { engagementLabelAtCoordinate } from '@stateViews';

/**
 * The buttons for choosing the next fight (§4.4.2): one per engagement, worded
 * by who stands there so the player can tell them apart. Called by
 * `choiceListItems`. With no board the label has no names to give.
 */
export function itemsForMeleeResolution(
  options: Extract<
    LegalPlayerChoiceOptions,
    { choiceType: 'chooseMeleeResolution' }
  >,
  board?: Board,
): ChoiceListItem[] {
  // An engagement is keyed and named by its space, which is also the cell that
  // lights.
  return options.events.map((event) => ({
    id: event.space,
    label: engagementLabelAtCoordinate(board, event.space),
    event,
  }));
}
