/** Accessible name for the opponent hand strip. */
function opponentHandLabel(count: number): string {
  const cards = count === 1 ? 'card' : 'cards';
  const label = `Opponent hand, ${count} ${cards}`;
  return label;
}

/** Accessible name for a facedown pile with a visible label and count. */
function cardStackAriaLabel(label: string, count: number): string {
  const aria = `${label}: ${count}`;
  return aria;
}

export { opponentHandLabel, cardStackAriaLabel };
