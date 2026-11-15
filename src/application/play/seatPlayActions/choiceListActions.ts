import type { ChoiceListItem } from '@selection';
import type { SeatPlayActionsDeps } from './types';

/**
 * The handler for a list button on the rail (rally, retreat, melee, card):
 * the button is the whole choice, so it is sent as it is.
 */
export function createChoiceListActions(deps: SeatPlayActionsDeps): {
  onChoiceItem: (item: ChoiceListItem) => void;
} {
  return {
    onChoiceItem: (item) => {
      // The rules listed this event for this button, so there is nothing to
      // stage or check.
      deps.submit(item.event);
    },
  };
}
