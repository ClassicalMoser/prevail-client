import type {
  GameState,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import { retreatDestination } from './retreatDestination';
import type { ChoiceListItem } from '@application/play/selection/core/types';

function itemsForRetreatOption(
  options: Extract<
    LegalPlayerChoiceOptions,
    { choiceType: 'chooseRetreatOption' }
  >,
  state?: GameState,
): ChoiceListItem[] {
  return options.events.map((event) => {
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

function itemsForWhetherToRetreat(
  options: Extract<
    LegalPlayerChoiceOptions,
    { choiceType: 'chooseWhetherToRetreat' }
  >,
): ChoiceListItem[] {
  return options.events.map((event, index) => ({
    id: `retreat-${index}-${String(event.choosesToRetreat)}`,
    label: event.choosesToRetreat ? 'Retreat' : 'Stay',
    event,
  }));
}

export { itemsForRetreatOption, itemsForWhetherToRetreat };
