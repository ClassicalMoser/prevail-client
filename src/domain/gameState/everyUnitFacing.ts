import { unitFacings } from '@classicalmoser/prevail-rules/domain';
import type { UnitFacing } from '@classicalmoser/prevail-rules/domain';

/** Every facing a unit can take, in the rules' order: the facings a control offers when none is ruled out. */
const everyUnitFacing: readonly UnitFacing[] = unitFacings;

export { everyUnitFacing };
