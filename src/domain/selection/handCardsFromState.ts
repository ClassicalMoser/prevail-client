import { findOwnedPlayerCardState } from '@classicalmoser/prevail-rules/domain';
import type {
  CommandCard,
  GameState,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';

/**
 * The cards in a side's hand, as this view of the game can see them.
 * A seat sees its own hand and a bot-vs-bot watch sees both. A hand this view
 * cannot see, or no snapshot yet, is an empty hand: there is nothing to show.
 */
export function handCardsFromState(
  state: GameState | undefined,
  side: PlayerSide,
): CommandCard[] {
  if (state === undefined) {
    return [];
  }
  // A hidden hand is ordinary for a seat (the opponent's), so ask rather than insist.
  const owned = findOwnedPlayerCardState(state.cardState, side);
  const hand = owned?.inHand ?? [];
  return hand;
}
