import type {
  Board,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import type { ChoiceListItem } from '@selection/core/types/choiceListItem';
import { engagementLabelAtCoordinate } from '@stateViews';

export function itemsForMeleeResolution(
  options: Extract<
    LegalPlayerChoiceOptions,
    { choiceType: 'chooseMeleeResolution' }
  >,
  board?: Board,
): ChoiceListItem[] {
  return options.events.map((event) => ({
    id: event.space,
    label: engagementLabelAtCoordinate(board, event.space),
    event,
  }));
}
