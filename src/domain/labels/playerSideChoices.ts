import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';

/** The lobby's side control. White and black are the only seats the rules know. */
// TODO(composition): repeats the words in `playerSideLabel` ('White', 'Black')
// as literals, so the lobby and the table can drift. `label` could be
// `playerSideLabel(value)`; `@labels` already imports `@gameState`.
// Called by the lobby page's side control, which yields `value`, a rules side.
const playerSideChoices: readonly { value: PlayerSide; label: string }[] = [
  { value: 'white', label: 'White' },
  { value: 'black', label: 'Black' },
];

export { playerSideChoices };
