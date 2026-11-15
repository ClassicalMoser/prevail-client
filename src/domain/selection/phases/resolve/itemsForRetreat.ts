import type {
  GameState,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import { retreatDestination } from './retreatDestination';
import type { ChoiceListItem } from '@selection/core/types/choiceListItem';

/**
 * The buttons for a retreat (§9.1.3): one per legal retreat, worded by where it
 * ends. Called by `choiceListItems`. Without a snapshot the ending is unknown
 * and the button says only "Retreat".
 */
function itemsForRetreatOption(
  options: Extract<
    LegalPlayerChoiceOptions,
    { choiceType: 'chooseRetreatOption' }
  >,
  state?: GameState,
): ChoiceListItem[] {
  return options.events.map((event) => {
    // The player picks a retreat by where it ends, which the path alone does
    // not say.
    const destination =
      state === undefined ? undefined : retreatDestination(state, event);
    return {
      id: `retreat-${event.path.join('-')}`,
      label:
        destination === undefined ? 'Retreat' : `Retreat to ${destination}`,
      event,
    };
  });
}

/**
 * The buttons for a defender offered a retreat from a front engagement
 * (§6.3.2): fall back, or stay and fight. Called by `choiceListItems`.
 */
function itemsForWhetherToRetreat(
  options: Extract<
    LegalPlayerChoiceOptions,
    { choiceType: 'chooseWhetherToRetreat' }
  >,
): ChoiceListItem[] {
  // Either answer is a legal event; the label says which, and the id includes
  // the answer so the two keys differ.
  return options.events.map((event, index) => ({
    id: `retreat-${index}-${String(event.choosesToRetreat)}`,
    label: event.choosesToRetreat ? 'Retreat' : 'Stay',
    event,
  }));
}

export { itemsForRetreatOption, itemsForWhetherToRetreat };
