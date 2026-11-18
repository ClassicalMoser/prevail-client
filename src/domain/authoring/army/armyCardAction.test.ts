import {
  tempCommandCards,
  tempUnits,
  whiteMiniStarterArmy,
} from '@classicalmoser/prevail-rules/sampleValues';
import { armyCompositionByMode } from '@classicalmoser/prevail-rules/domain';
import type {
  Army,
  CommandCard,
  UnitType,
} from '@classicalmoser/prevail-rules/domain';

import {
  armyCardAction,
  commandCardAction,
  unitCardAction,
} from './armyCardAction';

const unitNamed = (name: string, cost: number, limit: number): UnitType => {
  const unit: UnitType = {
    ...tempUnits[0],
    id: name,
    name,
    cost,
    limit,
  };
  return unit;
};

describe('armyCardAction function', () => {
  it('starts a missing unit at zero and allows the first copy while a slot is open', () => {
    expect.hasAssertions();
    const unit = unitNamed('Hastati', 8, 2);
    const army: Army = {
      ...whiteMiniStarterArmy,
      units: [],
    };
    const action = unitCardAction(army, 'mini', unit);

    expect(action).toStrictEqual({
      kind: 'unit',
      id: unit.id,
      name: unit.name,
      cost: 8,
      count: 0,
      canDecrease: false,
      canIncrease: true,
      decreaseName: 'Remove one Hastati',
      increaseName: 'Add one Hastati',
    });
  }, 1000);

  it('increases a listed unit until that type’s own limit', () => {
    expect.hasAssertions();
    const unit = unitNamed('Hastati', 8, 2);
    const army: Army = {
      ...whiteMiniStarterArmy,
      units: [{ unitType: unit, count: 1 }],
    };
    const open = unitCardAction(army, 'mini', unit);
    const fullArmy: Army = {
      ...army,
      units: [{ unitType: unit, count: 2 }],
    };
    const full = unitCardAction(fullArmy, 'mini', unit);

    expect(open.canIncrease).toBe(true);
    expect(open.canDecrease).toBe(true);
    expect(full.canIncrease).toBe(false);
    expect(full.count).toBe(2);
  }, 1000);

  it('refuses the first copy when every unit slot is taken', () => {
    expect.hasAssertions();
    const rules = armyCompositionByMode.mini;
    const target = unitNamed('Target', 4, 1);
    const fillers = Array.from({ length: rules.maxUnitTypeCount }, (_, index) =>
      unitNamed(`Filler ${index}`, 3, 1),
    );
    const army: Army = {
      ...whiteMiniStarterArmy,
      units: fillers.map((unitType) => ({ unitType, count: 1 })),
    };
    const action = unitCardAction(army, 'mini', target);

    expect(action.count).toBe(0);
    expect(action.canIncrease).toBe(false);
  }, 1000);

  it('reports a command card by its stored list index', () => {
    expect.hasAssertions();
    const first = tempCommandCards[0];
    const second: CommandCard = {
      ...first,
      id: `${first.id}-other`,
      name: 'Other',
    };
    const army: Army = {
      ...whiteMiniStarterArmy,
      commandCards: [first, second],
    };
    const action = commandCardAction(army, 'mini', second);

    expect(action.inArmy).toBe(true);
    expect(action.canAdd).toBe(false);
    expect(action.listIndex).toBe(1);
    expect(action.cost).toBe(second.cost);
    expect(action.toggleName).toBe('Remove Other from the army');
  }, 1000);

  it('allows a command card that is not in the army', () => {
    expect.hasAssertions();
    const card = tempCommandCards[0];
    const army: Army = {
      ...whiteMiniStarterArmy,
      commandCards: [],
    };
    const action = commandCardAction(army, 'mini', card);

    expect(action).toMatchObject({
      kind: 'command',
      id: card.id,
      inArmy: false,
      canAdd: true,
      listIndex: -1,
      toggleName: `Add ${card.name} to the army`,
    });
  }, 1000);

  it('reads the army’s unit before the catalog', () => {
    expect.hasAssertions();
    const catalogUnit = unitNamed('Hastati', 5, 3);
    const armyUnit: UnitType = { ...catalogUnit, cost: 9 };
    const army: Army = {
      ...whiteMiniStarterArmy,
      units: [{ unitType: armyUnit, count: 2 }],
    };
    const action = armyCardAction({
      army,
      mode: 'mini',
      kind: 'unit',
      id: catalogUnit.id,
      catalogs: { units: [catalogUnit], commands: undefined },
    });

    expect(action).toMatchObject({ kind: 'unit', count: 2, cost: 9 });
  }, 1000);

  it('returns nothing when neither the army nor the catalog has the card', () => {
    expect.hasAssertions();
    const army: Army = {
      ...whiteMiniStarterArmy,
      units: [],
      commandCards: [],
    };
    const action = armyCardAction({
      army,
      mode: 'mini',
      kind: 'command',
      id: 'missing',
      catalogs: { units: undefined, commands: tempCommandCards },
    });

    expect(action).toBeUndefined();
  }, 1000);
});
