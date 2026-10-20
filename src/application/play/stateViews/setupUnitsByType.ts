import type { UnitInstance } from '@classicalmoser/prevail-rules/domain';
import { unitKey } from '../selection/core';

interface SetupUnitTypeGroup {
  typeId: string;
  version: string;
  name: string;
  remaining: number;
  total: number;
  /** Accessible name for the remaining-count badge. */
  countLabel: string;
  /** Accessible name for the select control. */
  selectLabel: string;
  /** Next instance to select: first unplaced, else first of type (reposition). */
  pick: UnitInstance;
}

function setupGroupLabels(
  name: string,
  remaining: number,
  total: number,
): { countLabel: string; selectLabel: string } {
  const countLabel = `${remaining} of ${total} remaining`;
  if (total > 1) {
    const selectLabel = `${name}, ${remaining} remaining`;
    return { countLabel, selectLabel };
  }
  const selectLabel = name;
  return { countLabel, selectLabel };
}

/**
 * Collapse setup roster to one row per unit type with remaining-to-place count.
 */
function recordAnotherUnitOfType(
  group: SetupUnitTypeGroup,
  unit: UnitInstance,
  placedKeys: ReadonlySet<string>,
): void {
  group.total += 1;
  const placed = placedKeys.has(unitKey(unit));
  if (!placed) {
    group.remaining += 1;
    if (placedKeys.has(unitKey(group.pick))) {
      group.pick = unit;
    }
  }
  const labels = setupGroupLabels(group.name, group.remaining, group.total);
  group.countLabel = labels.countLabel;
  group.selectLabel = labels.selectLabel;
}

function setupUnitsByType(
  units: readonly UnitInstance[],
  placed: readonly UnitInstance[],
): SetupUnitTypeGroup[] {
  const placedKeys = new Set(placed.map((unit) => unitKey(unit)));
  const groups: SetupUnitTypeGroup[] = [];
  const indexByType = new Map<string, number>();

  for (const unit of units) {
    const typeId = unit.unitType.id;
    const existing = indexByType.get(typeId);
    if (existing === undefined) {
      indexByType.set(typeId, groups.length);
      const remaining = placedKeys.has(unitKey(unit)) ? 0 : 1;
      const labels = setupGroupLabels(unit.unitType.name, remaining, 1);
      groups.push({
        typeId,
        version: unit.unitType.version,
        name: unit.unitType.name,
        remaining,
        total: 1,
        countLabel: labels.countLabel,
        selectLabel: labels.selectLabel,
        pick: unit,
      });
    } else {
      const group = groups[existing];
      if (group !== undefined) {
        recordAnotherUnitOfType(group, unit, placedKeys);
      }
    }
  }

  return groups;
}

export { type SetupUnitTypeGroup, setupUnitsByType };
