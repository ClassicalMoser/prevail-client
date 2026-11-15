import type {
  GameState,
  LegalPlayerChoiceOptions,
} from '@classicalmoser/prevail-rules/domain';
import type { ChoiceListItem } from '../core/types/choiceListItem';
import { itemsForCommit } from '../phases/commit/itemsForCommit';
import { itemsForChooseCard } from '../phases/resolve/itemsForChooseCard';
import { itemsForMeleeResolution } from '../phases/resolve/itemsForMeleeResolution';
import { itemsForRally } from '../phases/resolve/itemsForRally';
import {
  itemsForRetreatOption,
  itemsForWhetherToRetreat,
} from '../phases/resolve/itemsForRetreat';

/**
 * The buttons a list-style choice offers, from the options the rules gave.
 * Empty when there are no options or the choice is staged on the board
 * (cell, facing, hand) and so has no list. Called by `choiceItemsMemo` for the
 * rail and by `commitActions` to find the event for a picked card.
 */
export function choiceListItems(
  options: LegalPlayerChoiceOptions | undefined,
  state?: GameState,
): ChoiceListItem[] {
  // No choice is owed to this seat, so the rail has nothing to list.
  if (options === undefined) {
    return [];
  }

  // Each choice that is a list is worded by its own phase: cards, the melee to
  // fight (§4.4.2), whether and how to retreat (§6.3.2), rally (§10.3), commit
  // (§8).
  switch (options.choiceType) {
    case 'chooseCard': {
      // The buttons for this choice, one per event the rules listed.
      return itemsForChooseCard(options);
    }
    case 'chooseMeleeResolution': {
      // The buttons for this choice, one per event the rules listed.
      return itemsForMeleeResolution(options, state?.boardState);
    }
    case 'chooseRally': {
      // The buttons for this choice, one per event the rules listed.
      return itemsForRally(options);
    }
    case 'chooseRetreatOption': {
      // The buttons for this choice, one per event the rules listed.
      return itemsForRetreatOption(options, state);
    }
    case 'chooseWhetherToRetreat': {
      // The buttons for this choice, one per event the rules listed.
      return itemsForWhetherToRetreat(options);
    }
    case 'commitToMelee':
    case 'commitToMovement':
    case 'commitToRangedAttack':
    case 'commitToRangedDefense': {
      // The buttons for this choice, one per event the rules listed.
      return itemsForCommit(options);
    }
    default: {
      // A choice staged on the board or in the hand has no buttons.
      return [];
    }
  }
}
