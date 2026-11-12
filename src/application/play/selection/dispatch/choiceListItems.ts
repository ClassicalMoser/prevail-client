import type {
  GameState,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import type { ChoiceListItem } from '../core/types';
import { itemsForCommit } from '../phases/commit';
import {
  itemsForChooseCard,
  itemsForMeleeResolution,
  itemsForRally,
  itemsForRetreatOption,
  itemsForWhetherToRetreat,
} from '../phases/resolve';

export function choiceListItems(
  options: LegalPlayerChoiceOptions | undefined,
  state?: GameState,
): ChoiceListItem[] {
  if (options === undefined) {
    return [];
  }

  switch (options.choiceType) {
    case 'chooseCard': {
      return itemsForChooseCard(options);
    }
    case 'chooseMeleeResolution': {
      return itemsForMeleeResolution(options, state?.boardState);
    }
    case 'chooseRally': {
      return itemsForRally(options);
    }
    case 'chooseRetreatOption': {
      return itemsForRetreatOption(options, state);
    }
    case 'chooseWhetherToRetreat': {
      return itemsForWhetherToRetreat(options);
    }
    case 'commitToMelee':
    case 'commitToMovement':
    case 'commitToRangedAttack':
    case 'commitToRangedDefense': {
      return itemsForCommit(options);
    }
    default: {
      return [];
    }
  }
}
