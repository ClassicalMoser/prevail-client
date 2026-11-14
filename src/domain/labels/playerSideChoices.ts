import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';

/** The lobby's side control. White and black are the only seats the rules know. */
const playerSideChoices: readonly { value: PlayerSide; label: string }[] = [
  { value: 'white', label: 'White' },
  { value: 'black', label: 'Black' },
];

export { playerSideChoices };
