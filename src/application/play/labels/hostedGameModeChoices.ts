import type { CreateVsBotGameBody } from '@classicalmoser/prevail-contracts';

/** The lobby's mode control. Mini and standard are the modes these HTTP games start. */
const hostedGameModeChoices: readonly {
  value: CreateVsBotGameBody['gameMode'];
  label: string;
}[] = [
  { value: 'standard', label: 'Standard' },
  { value: 'mini', label: 'Mini' },
];

export { hostedGameModeChoices };
