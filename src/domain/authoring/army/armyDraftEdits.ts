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
function armyCanAddUnit(
  army: Army,
  mode: GameModeName,
  unitType: UnitType,
): boolean {
  const alreadyListed = army.units.some(
    (unit) => unit.unitType.id === unitType.id,
  );
  if (alreadyListed) {
    return false;
  }
  const allowed = canAddUnitType(army, mode);
  return allowed;
}

/** Rename. The rest of the army is unchanged. */
function armyWithName(army: Army, name: string): Army {
  const next: Army = { ...army, name };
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
  const existing = args.army.units.find(
    (unit) => unit.unitType.id === args.unitType.id,
  );
  const clamped = Math.max(
    0,
    Math.min(args.count, maxCopiesForUnit(args.unitType)),
  );

  let units: UnitCount[] = args.army.units;
  if (clamped === 0) {
    units = args.army.units.filter(
      (unit) => unit.unitType.id !== args.unitType.id,
    );
  } else if (existing === undefined) {
    if (!canAddUnitType(args.army, args.mode)) {
      return undefined;
    }
    units = [...args.army.units, { unitType: args.unitType, count: clamped }];
  } else {
    units = args.army.units.map((unit) => {
      if (unit.unitType.id !== args.unitType.id) {
        return unit;
      }
      const updated: UnitCount = { unitType: args.unitType, count: clamped };
      return updated;
    });
  }
  const next: Army = { ...args.army, units };
  return next;
}

/** Drop one unit type. Other types stay in their current order. */
function armyWithoutUnit(army: Army, unitTypeId: string): Army {
  const units = army.units.filter((unit) => unit.unitType.id !== unitTypeId);
  const next: Army = { ...army, units };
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
  if (!canAddCommandCard(army, mode, card)) {
    return undefined;
  }
  const commandCards = [...army.commandCards, card];
  const next: Army = { ...army, commandCards };
  return next;
}

/** Remove the command card at a list index. Other cards stay in order. */
function armyWithoutCommandCard(army: Army, listIndex: number): Army {
  const commandCards = army.commandCards.filter(
    (_, index) => index !== listIndex,
  );
  const next: Army = { ...army, commandCards };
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
