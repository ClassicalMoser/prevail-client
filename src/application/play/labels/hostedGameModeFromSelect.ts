import type { CreateVsBotGameBody } from '@classicalmoser/prevail-contracts';

/**
 * The lobby mode control posts the raw select string.
 * Mini and standard are the modes these HTTP games start.
 * Anything else stays on standard, which is also the form's initial mode.
 */
function hostedGameModeFromSelect(
  value: string,
): CreateVsBotGameBody['gameMode'] {
  if (value === 'mini') {
    return 'mini';
  }
  const standard: CreateVsBotGameBody['gameMode'] = 'standard';
  return standard;
}

export { hostedGameModeFromSelect };
