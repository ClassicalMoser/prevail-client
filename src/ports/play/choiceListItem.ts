import type { PlayerChoiceEvent } from '@classicalmoser/prevail-rules/domain';

/**
 * A player-facing choice button on the play rail.
 * `event` is the rules choice. `id` and `label` are UI.
 * The button calls `onChoiceItem(id)`; application submits `event`.
 */
interface PlayChoiceListItem {
  event: PlayerChoiceEvent;
  id: string;
  label: string;
}

export type { PlayChoiceListItem };
