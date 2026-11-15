import { playerSideLabel } from '@gameState';
import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';

/** Accessible name for one side's hand count. */
// Called by the opponent-hand component; the hand is the army's will to fight
// (§11), so its size is what a listener asks about.
function sideHandLabel(side: PlayerSide, count: number): string {
  // The side is named so the name says whose hand it is.
  const name = playerSideLabel(side);
  const cards = count === 1 ? 'card' : 'cards';
  const label = `${name} hand, ${count} ${cards}`;

  // The caller gets the hand's spoken name and size.
  return label;
}

/** Accessible name for the group of one side's piles: "White card piles". */
// Called by the seat-piles component; the two seats' piles are told apart by
// side, since both groups hold a discard, a burnt and a played pile.
function seatPilesLabel(side: PlayerSide): string {
  // The side is named so the two groups are not alike to a listener.
  const label = `${playerSideLabel(side)} card piles`;

  // The caller gets the group's spoken name.
  return label;
}

/** Accessible name for a facedown pile with a visible label and count. */
// Called by the card stack component for each pile on the table (§10.1).
function cardStackAriaLabel(label: string, count: number): string {
  // The visible label already names the pile; the count follows it so the
  // spoken name matches what the eye reads.
  const aria = `${label}: ${count}`;

  // The caller gets the pile's spoken name.
  return aria;
}

export { sideHandLabel, cardStackAriaLabel, seatPilesLabel };
