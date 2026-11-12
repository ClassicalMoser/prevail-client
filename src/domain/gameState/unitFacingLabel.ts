import type { UnitFacing } from '@classicalmoser/prevail-rules/domain';

const FACING_LABELS: Record<UnitFacing, string> = {
  north: 'north',
  northEast: 'northeast',
  east: 'east',
  southEast: 'southeast',
  south: 'south',
  southWest: 'southwest',
  west: 'west',
  northWest: 'northwest',
};

/** Player-facing facing name. The camelCase enum key stays in the rules types. */
function unitFacingLabel(facing: UnitFacing): string {
  const label = FACING_LABELS[facing];
  return label;
}

export { unitFacingLabel };
