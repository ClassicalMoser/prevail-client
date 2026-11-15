import { unitFacings } from '@classicalmoser/prevail-rules/domain';
import type { UnitFacing } from '@classicalmoser/prevail-rules/domain';

// The facing arrow pad offers this list when no facing is ruled out (§2.3.1:
// every unit faces one of eight directions).
/** Every facing a unit can take, in the rules' order: the facings a control offers when none is ruled out. */
const everyUnitFacing: readonly UnitFacing[] = unitFacings;

export { everyUnitFacing };
