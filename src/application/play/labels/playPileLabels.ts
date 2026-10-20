import { playerSideLabel } from '@application/gameState';
import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';

/** Accessible name for one side's hand count. */
function sideHandLabel(side: PlayerSide, count: number): string {
  const name = playerSideLabel(side);
  const cards = count === 1 ? 'card' : 'cards';
  const label = `${name} hand, ${count} ${cards}`;
  return label;
}

/** Accessible name for a facedown pile with a visible label and count. */
function cardStackAriaLabel(label: string, count: number): string {
  const aria = `${label}: ${count}`;
  return aria;
}

export { sideHandLabel, cardStackAriaLabel };
