import type { PlayerChoiceEvent } from '@classicalmoser/prevail-rules/domain';

/**
 * One button in a choice that is a list, not a board gesture: the commit,
 * rally, retreat, melee and card choices. Built by `choiceListItems` and shown
 * by the choice rail, which submits `event` when the player picks it.
 */
export interface ChoiceListItem {
  /**
   * A stable key for the button, so the rail does not remount it between
   * renders.
   */
  id: string;
  /** What the player reads on the button. */
  label: string;
  /**
   * The event the rules listed for this option; picking the button submits it
   * as it is.
   */
  event: PlayerChoiceEvent;
}
