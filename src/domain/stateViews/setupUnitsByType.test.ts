import { tempUnits } from '@classicalmoser/prevail-rules/sampleValues';
import { createUnitInstance } from '@classicalmoser/prevail-rules/domain';
import type { UnitInstance } from '@classicalmoser/prevail-rules/domain';

import { setupUnitsByType } from './setupUnitsByType';

// Two unit types, with the instance number varied, are enough to prove rows
// group by type and that placement is told by instance.
const equites = (n: number): UnitInstance =>
  createUnitInstance('black', tempUnits[0], n);
const velites = (n: number): UnitInstance =>
  createUnitInstance('black', tempUnits[1], n);

describe('setupUnitsByType function', () => {
  it('groups by unit type id in first-seen order', () => {
    expect.hasAssertions();
    const units = [equites(1), equites(2), velites(1), equites(3)];
    const groups = setupUnitsByType(units, []);

    expect(groups.map((g) => g.unitType.id)).toStrictEqual([
      equites(1).unitType.id,
      velites(1).unitType.id,
    ]);
    expect(groups[0]?.remaining).toBe(3);
    expect(groups[0]?.total).toBe(3);
    expect(groups[1]?.remaining).toBe(1);
  }, 1000);

  it('names the select control with remaining when a type has copies', () => {
    expect.hasAssertions();
    const units = [equites(1), equites(2), velites(1)];
    const groups = setupUnitsByType(units, []);

    expect(groups[0]?.selectLabel).toBe(
      `${equites(1).unitType.name}, 2 remaining`,
    );
    expect(groups[0]?.countLabel).toBe('2 of 2 remaining');
    expect(groups[1]?.selectLabel).toBe(velites(1).unitType.name);
  }, 1000);

  it('subtracts placed instances from remaining', () => {
    expect.hasAssertions();
    const units = [equites(1), equites(2), velites(1)];
    const groups = setupUnitsByType(units, [equites(1), equites(2)]);

    expect(groups[0]?.remaining).toBe(0);
    expect(groups[1]?.remaining).toBe(1);
  }, 1000);

  it('picks the first unplaced instance, else the first placed', () => {
    expect.hasAssertions();
    const units = [equites(1), equites(2), velites(1)];
    const withRemaining = setupUnitsByType(units, [equites(1)]);
    expect(withRemaining[0]?.pick.instanceNumber).toBe(2);

    const allPlaced = setupUnitsByType(units, [
      equites(1),
      equites(2),
      velites(1),
    ]);
    expect(allPlaced[0]?.pick.instanceNumber).toBe(1);
  }, 1000);

  it('presses the row of the unit in hand', () => {
    expect.hasAssertions();
    const units = [equites(1), velites(1)];
    const groups = setupUnitsByType(units, [], velites(1));

    expect(groups.map((g) => g.selected)).toStrictEqual([false, true]);
  }, 1000);
});
