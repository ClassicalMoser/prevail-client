import type { UnitSupport } from '@classicalmoser/prevail-rules/domain';

/** Identity of a summed support category. Count is a budget, not part of the kind. */
export function supportKind(unitSupport: UnitSupport): string {
  // Stacks of cards naming the same thing are one category (§10.4.3), so a
  // category is told apart by what it steadies (any unit, a trait, a unit type)
  // and not by how many places it has. Called to match a draft's category to
  // the rules' own.
  switch (unitSupport.supportType) {
    case 'generic': {
      return 'generic';
    }
    case 'trait': {
      // One category per trait.
      return `trait:${unitSupport.trait}`;
    }
    case 'unitType': {
      // One category per named unit type.
      return `unitType:${unitSupport.unitTypeId}`;
    }
    default: {
      const _exhaustive: never = unitSupport;
      return _exhaustive;
    }
  }
}
