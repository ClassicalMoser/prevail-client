import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';

/**
 * The lobby side control posts the raw select string.
 * White and black are the only seats the rules know.
 * Anything else stays on white, which is also the form's initial side.
 */
function playerSideFromSelect(value: string): PlayerSide {
  if (value === 'black') {
    return 'black';
  }
  return 'white';
}

export { playerSideFromSelect };
