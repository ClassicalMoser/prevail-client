import type { PlayerSide } from '@classicalmoser/prevail-rules/domain';

function parseSide(raw: string): PlayerSide | undefined {
  if (raw === 'white' || raw === 'black') {
    return raw;
  }
  return undefined;
}

export { parseSide };
