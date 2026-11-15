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
// TODO(composition): this reads the snapshot and stages nothing, so it is not a selection concern. Settle by moving it to `@gameState` (beside `findOwnedPlayerCardState` uses) or `@stateViews`; `toggleRoutDiscardCard` reads the hand the same way inline.
export function handCardsFromState(
  state: GameState | undefined,
  side: PlayerSide,
): CommandCard[] {
  // No snapshot yet, so there is no hand to show.
  if (state === undefined) {
    return [];
  }
  // A hidden hand is ordinary for a seat (the opponent's), so ask rather than insist.
  const owned = findOwnedPlayerCardState(state.cardState, side);
  const hand = owned?.inHand ?? [];
  // The side's hand as the seat sees it; empty when this view cannot see it.
  return hand;
}
