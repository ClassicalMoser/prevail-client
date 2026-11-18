import type { CommandCard } from '@classicalmoser/prevail-rules/domain';

/**
 * One command card in the seat's hand strip.
 * Highlight is UI state from the current selection.
 */
interface PlayHandCardView {
  /** The rules' card, shown by the hand strip. */
  card: CommandCard;
  /** Whether the card may be picked now, is picked, or is neither. */
  highlight: 'legal' | 'selected' | 'none';
}

export type { PlayHandCardView };
