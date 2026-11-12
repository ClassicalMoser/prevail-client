import type {
  GameState,
  PlayerSide,
} from '@classicalmoser/prevail-rules/domain';

interface SideCardEconomy {
  hand: number;
  played: number;
  discarded: number;
  burnt: number;
}

/** Pile counts for each side. Keys are the rules sides, not a viewer's seat. */
type CardEconomyView = Record<PlayerSide, SideCardEconomy>;

const emptyEconomy = (): SideCardEconomy => ({
  hand: 0,
  played: 0,
  discarded: 0,
  burnt: 0,
});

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
  const empty: CardEconomyView = {
    white: emptyEconomy(),
    black: emptyEconomy(),
  };
  if (state === undefined) {
    return empty;
  }

  const { cardState } = state;
  const economy: CardEconomyView = {
    white: countsFromPiles(cardState.white),
    black: countsFromPiles(cardState.black),
  };
  return economy;
}

function formatCardEconomyMeter(economy: SideCardEconomy): string {
  return `Hand ${economy.hand} · Played ${economy.played} · Discard ${economy.discarded} · Burnt ${economy.burnt}`;
}

export {
  type SideCardEconomy,
  type CardEconomyView,
  cardEconomyFromState,
  formatCardEconomyMeter,
};
