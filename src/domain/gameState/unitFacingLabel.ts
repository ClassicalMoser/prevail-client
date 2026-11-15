import type { UnitFacing } from '@classicalmoser/prevail-rules/domain';

// TODO(composition): a player-facing label living in `gameState`; `@labels`
// exists for these.
// The eight facings of §2.3.1, spelled for a listener ("northeast", one word).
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
  // Facing is open information and the whole game turns on it (§2.3.1), so
  // a unit's name always carries it. Every `UnitFacing` has an entry.
  const label = FACING_LABELS[facing];

  // The caller gets the word for the facing; the facing arrow pad and the
  // board cell name both use it.
  return label;
}

export { unitFacingLabel };
