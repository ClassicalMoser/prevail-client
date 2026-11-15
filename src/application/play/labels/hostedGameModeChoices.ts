import type { CreateVsBotGameBody } from '@classicalmoser/prevail-contracts';

/** The lobby's mode control. Mini and standard are the modes these HTTP games start. */
// TODO(composition): the labels 'Standard' and 'Mini' repeat `gameModeLabel`, which the armies pages use for the same modes. Settle by building the choices from it, so a renamed mode is renamed once.
const hostedGameModeChoices: readonly {
  value: CreateVsBotGameBody['gameMode'];
  label: string;
}[] = [
  // Standard first: it is the mode a new player is most likely to want.
  { value: 'standard', label: 'Standard' },
  { value: 'mini', label: 'Mini' },
];

export { hostedGameModeChoices };
