import type {
  UnitInstance,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';
import { unitKey } from '@gameState';

/**
 * One row of the setup roster: a unit type with how many of it are still to be
 * placed (§3.5). Written by `setupUnitsByType`, read by the setup strip.
 */
interface SetupUnitTypeGroup {
  /** The rules' unit type the row stands for. */
  unitType: UnitType;
  /** How many of this type are not yet on the board. */
  remaining: number;
  /** How many of this type the army holds. */
  total: number;
  /** Accessible name for the remaining-count badge. */
  countLabel: string;
  /** Accessible name for the select control. */
  selectLabel: string;
  /** Next instance to select: first unplaced, else first of type (reposition). */
  pick: UnitInstance;
  /** Whether the unit in hand is of this type, so the row shows pressed. */
  selected: boolean;
}

/**
 * The two accessible names of a roster row. A single unit's select needs no
 * count in its name, because there is nothing to tell apart.
 */
function setupGroupLabels(
  name: string,
  remaining: number,
  total: number,
): { countLabel: string; selectLabel: string } {
  const countLabel = `${remaining} of ${total} remaining`;

  // Several of one type: the select's name carries the count a listener needs.
  if (total > 1) {
    const selectLabel = `${name}, ${remaining} remaining`;
    return { countLabel, selectLabel };
  }

  // A lone unit is named by its type alone.
  const selectLabel = name;
  return { countLabel, selectLabel };
}

/**
 * Collapse setup roster to one row per unit type with remaining-to-place count.
 */
// TODO(misleading): the header above describes `setupUnitsByType`, not this helper, which adds one more unit of a type already seen to its row. Settle by moving the sentence down and giving this helper its own.
function recordAnotherUnitOfType(
  group: SetupUnitTypeGroup,
  unit: UnitInstance,
  placedKeys: ReadonlySet<string>,
): void {
  // One more unit in the army of this type.
  group.total += 1;
  const placed = placedKeys.has(unitKey(unit));

  // An unplaced unit is still owed a place on the board (§3.5).
  if (!placed) {
    group.remaining += 1;

    // The row's button should offer an unplaced unit, not one already down;
    // so when the current pick is placed, this one replaces it.
    if (placedKeys.has(unitKey(group.pick))) {
      group.pick = unit;
    }
  }

  // The accessible names follow the new counts so a screen reader hears them.
  const labels = setupGroupLabels(
    group.unitType.name,
    group.remaining,
    group.total,
  );
  group.countLabel = labels.countLabel;
  group.selectLabel = labels.selectLabel;
}

/**
 * The setup roster, one row per unit type, in the order types first appear.
 * Read by `setupStripMemo` for the setup strip. Empty input gives no rows.
 * The row of the unit in hand, if any, is the selected one.
 */
function setupUnitsByType(
  units: readonly UnitInstance[],
  placed: readonly UnitInstance[],
  inHand?: UnitInstance,
): SetupUnitTypeGroup[] {
  // Placement is told by unit instance, since two units of one type look alike.
  const placedKeys = new Set(placed.map((unit) => unitKey(unit)));
  const groups: SetupUnitTypeGroup[] = [];
  const indexByType = new Map<string, number>();

  // The strip lists each type once, so a type with three units shows one row
  // with a count of three.
  for (const unit of units) {
    const typeId = unit.unitType.id;
    const existing = indexByType.get(typeId);
    if (existing === undefined) {
      indexByType.set(typeId, groups.length);
      const remaining = placedKeys.has(unitKey(unit)) ? 0 : 1;
      const labels = setupGroupLabels(unit.unitType.name, remaining, 1);
      groups.push({
        unitType: unit.unitType,
        remaining,
        total: 1,
        countLabel: labels.countLabel,
        selectLabel: labels.selectLabel,
        pick: unit,
        selected: inHand?.unitType.id === typeId,
      });
    } else {
      const group = groups[existing];
      // TODO(composition): `existing` came from `indexByType`, which is filled beside each push, so the group always exists; this guard is for the type checker, not the roster. Settle by holding groups in a Map keyed by type id.
      if (group !== undefined) {
        recordAnotherUnitOfType(group, unit, placedKeys);
      }
    }
  }

  // The caller gets the rows to draw: each type once, with what is left to place.
  return groups;
}

export { type SetupUnitTypeGroup, setupUnitsByType };
