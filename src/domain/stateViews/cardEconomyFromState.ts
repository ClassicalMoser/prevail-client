import type {
  GameState,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';

/**
 * How many cards one side holds in each place a card can be kept (§10.1).
 * Written by `cardEconomyFromState`, read by the card table's pile meters.
 */
interface SideCardEconomy {
  /** Cards in hand: the only ones that can be played or committed (§10.1.1). */
  hand: number;
  /** The played pile: earlier rounds' cards, back in hand at a rally (§10.1). */
  played: number;
  /** The discard pile: commitments, Morale payments and bids (§10.2). */
  discarded: number;
  /** Cards burnt: the only permanent loss, never returning (§10.1). */
  burnt: number;
}

/** Pile counts for each side. Keys are the rules sides, not a viewer's seat. */
type CardEconomyView = Record<PlayerSide, SideCardEconomy>;

/** A side with no cards anywhere, so the meter reads zero before a game arrives. */
const emptyEconomy = (): SideCardEconomy => ({
  hand: 0,
  played: 0,
  discarded: 0,
  burnt: 0,
});

/**
 * The pile sizes of one side's card state. Only lengths are taken, so a side
 * whose card identities are hidden from this seat still shows true counts.
 */
const countsFromPiles = (piles: {
  inHand: readonly unknown[];
  played: readonly unknown[];
  discarded: readonly unknown[];
  burnt: readonly unknown[];
}): SideCardEconomy => ({
  hand: piles.inHand.length,
  played: piles.played.length,
  discarded: piles.discarded.length,
  burnt: piles.burnt.length,
});

/**
 * Hand and pile counts for white and for black.
 * A hidden side still exposes pile lengths. It does not expose card identities.
 * The counts do not depend on which seat, if any, is looking.
 */
function cardEconomyFromState(state?: GameState): CardEconomyView {
  // Before a game arrives the table shows empty piles rather than nothing.
  const empty: CardEconomyView = {
    white: emptyEconomy(),
    black: emptyEconomy(),
  };
  if (state === undefined) {
    // The caller gets zeros on both sides: no game, no cards to count.
    return empty;
  }

  // Both sides are counted from the same snapshot, whoever is looking, because
  // pile sizes are public to both players.
  const { cardState } = state;
  const economy: CardEconomyView = {
    white: countsFromPiles(cardState.white),
    black: countsFromPiles(cardState.black),
  };
  // The caller gets each side's hand, played, discard and burnt counts.
  return economy;
}

/**
 * One side's pile counts as a line of words for a meter or its accessible name.
 */
// TODO(composition): nothing outside @stateViews and the application/play re-export calls this; the card table reads the counts itself. Settle by finding a caller or removing it.
function formatCardEconomyMeter(economy: SideCardEconomy): string {
  // The caller gets one line naming all four places in the order a card travels.
  return `Hand ${economy.hand} · Played ${economy.played} · Discard ${economy.discarded} · Burnt ${economy.burnt}`;
}

export {
  type SideCardEconomy,
  type CardEconomyView,
  cardEconomyFromState,
  formatCardEconomyMeter,
};
