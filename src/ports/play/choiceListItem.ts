import type { PlayerChoiceEvent } from '@classicalmoser/prevail-rules/domain';

/**
 * A player-facing choice button on the play rail.
 * `event` is the rules choice. `id` and `label` are UI.
 * The button calls `onChoiceItem(id)`; application submits `event`.
 */
interface PlayChoiceListItem {
  /** The event the rules listed for this button; submitted as it is. */
  event: PlayerChoiceEvent;
  /** Key for the button; the page sends it back through `onChoiceItem`. */
  id: string;
  /** What the player reads on the button. */
  label: string;
}

export type { PlayChoiceListItem };
