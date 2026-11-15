import type {
  Army,
  CommandCard,
  GameModeName,
  UnitCount,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';
import {
  canAddCommandCard,
  canAddUnitType,
  maxCopiesForUnit,
} from './armyEditLimits';

/**
 * Whether the roster can take another type. A type already listed cannot be added again.
 * The mode's slot cap is {@link canAddUnitType}.
 */
// Called by `unitCardAction`, for the first copy of a type only.
function armyCanAddUnit(
  army: Army,
  mode: GameModeName,
  unitType: UnitType,
): boolean {
  // No unit type may be listed twice (§3.1.5); more copies go through the count.
  const alreadyListed = army.units.some(
    (unit) => unit.unitType.id === unitType.id,
  );
  if (alreadyListed) {
    return false;
  }

  // A new type takes one of the mode's unit-type slots (§3.1.3).
  const allowed = canAddUnitType(army, mode);

  // The caller gets whether a new type fits.
  return allowed;
}

/** Rename. The rest of the army is unchanged. */
// Called by `useArmyEditor` as the author types the army's name.
function armyWithName(army: Army, name: string): Army {
  const next: Army = { ...army, name };

  // The caller gets a new army; the draft it was given is untouched.
  return next;
}

/**
 * Set one unit type's copy count, clamped to the type's maximum.
 * Zero removes the type. A new type is refused when the mode's slot cap is full,
 * and this returns undefined so the caller leaves the draft alone.
 */
function armyWithUnitCount(args: {
  army: Army;
  mode: GameModeName;
  unitType: UnitType;
  count: number;
}): Army | undefined {
  // Whether the type is listed decides if this is a change or an addition.
  const existing = args.army.units.find(
    (unit) => unit.unitType.id === args.unitType.id,
  );

  // A unit's printed limit caps its copies (§3.1.4); a count below zero is none.
  const clamped = Math.max(
    0,
    Math.min(args.count, maxCopiesForUnit(args.unitType)),
  );

  let units: UnitCount[] = args.army.units;
  if (clamped === 0) {
    // Zero copies is the type leaving the list, which frees its slot.
    units = args.army.units.filter(
      (unit) => unit.unitType.id !== args.unitType.id,
    );
  } else if (existing === undefined) {
    // A type not yet listed needs a free slot in the mode (§3.1.3); without
    // one the edit is refused and the draft stays as it was.
    if (!canAddUnitType(args.army, args.mode)) {
      return undefined;
    }
    units = [...args.army.units, { unitType: args.unitType, count: clamped }];
  } else {
    // A listed type keeps its place in the roster; only its count changes.
    units = args.army.units.map((unit) => {
      if (unit.unitType.id !== args.unitType.id) {
        return unit;
      }
      const updated: UnitCount = { unitType: args.unitType, count: clamped };
      return updated;
    });
  }
  const next: Army = { ...args.army, units };

  // The caller gets the changed army.
  return next;
}

/** Drop one unit type. Other types stay in their current order. */
// Called by `useArmyEditor` when the author removes a unit type outright.
function armyWithoutUnit(army: Army, unitTypeId: string): Army {
  // Removal never needs a mode check: fewer types always fit.
  const units = army.units.filter((unit) => unit.unitType.id !== unitTypeId);
  const next: Army = { ...army, units };

  // The caller gets the army without that type.
  return next;
}

/**
 * Append a command card when the mode still allows it.
 * Undefined means the cap refused the card and the draft must not change.
 */
function armyWithCommandCard(
  army: Army,
  mode: GameModeName,
  card: CommandCard,
): Army | undefined {
  // A card already listed (§3.1.5) or past the mode's cap (§3.1.3) is refused,
  // and `undefined` tells the caller to leave the draft alone.
  if (!canAddCommandCard(army, mode, card)) {
    return undefined;
  }
  const commandCards = [...army.commandCards, card];
  const next: Army = { ...army, commandCards };

  // The caller gets the army with the card appended.
  return next;
}

/** Remove the command card at a list index. Other cards stay in order. */
// Called by `useArmyEditor` with the `listIndex` from a `CommandCardAction`.
// A `listIndex` of -1 (a card not in the army) removes nothing.
function armyWithoutCommandCard(army: Army, listIndex: number): Army {
  // Removal is by position because the browser's display order differs from
  // the stored order.
  const commandCards = army.commandCards.filter(
    (_, index) => index !== listIndex,
  );
  const next: Army = { ...army, commandCards };

  // The caller gets the army without that card.
  return next;
}

export {
  armyCanAddUnit,
  armyWithCommandCard,
  armyWithName,
  armyWithUnitCount,
  armyWithoutCommandCard,
  armyWithoutUnit,
};
