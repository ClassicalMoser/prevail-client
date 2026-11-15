import { tempUnits } from '@classicalmoser/prevail-rules/sampleValues';
import type { UnitType } from '@classicalmoser/prevail-rules/domain';
import {
  armyUnitBrowseActiveLabels,
  browseArmyUnits,
  openArmyUnitBrowse,
} from './browseArmyUnits';

const unitNamed = (name: string, cost: number): UnitType => {
  const unit: UnitType = {
    ...tempUnits[0],
    id: name,
    name,
    cost,
  };
  return unit;
};

describe('browseArmyUnits function', () => {
  it('sorts by name', () => {
    expect.hasAssertions();
    const units = [unitNamed('Velites', 8), unitNamed('Hastati', 11)];
    const browsed = browseArmyUnits(units, new Set(), openArmyUnitBrowse);

    expect(browsed.map((unit) => unit.name)).toStrictEqual([
      'Hastati',
      'Velites',
    ]);
  }, 1000);

  it('sorts cost high to low and breaks ties by name', () => {
    expect.hasAssertions();
    const units = [
      unitNamed('Velites', 8),
      unitNamed('Principes', 11),
      unitNamed('Hastati', 11),
    ];
    const browsed = browseArmyUnits(units, new Set(), {
      ...openArmyUnitBrowse,
      sort: 'cost-desc',
    });

    expect(browsed.map((unit) => unit.name)).toStrictEqual([
      'Hastati',
      'Principes',
      'Velites',
    ]);
  }, 1000);

  it('keeps only units already in the army', () => {
    expect.hasAssertions();
    const units = [unitNamed('Hastati', 11), unitNamed('Velites', 8)];
    const browsed = browseArmyUnits(units, new Set(['Hastati']), {
      ...openArmyUnitBrowse,
      roster: 'in-army',
    });

    expect(browsed.map((unit) => unit.name)).toStrictEqual(['Hastati']);
  }, 1000);

  it('drops units already in the army', () => {
    expect.hasAssertions();
    const units = [unitNamed('Hastati', 11), unitNamed('Velites', 8)];
    const browsed = browseArmyUnits(units, new Set(['Hastati']), {
      ...openArmyUnitBrowse,
      roster: 'available',
    });

    expect(browsed.map((unit) => unit.name)).toStrictEqual(['Velites']);
  }, 1000);
});

describe('armyUnitBrowseActiveLabels function', () => {
  it('names no filter when the roster is open, and never the sort', () => {
    expect.hasAssertions();
    const labels = armyUnitBrowseActiveLabels(openArmyUnitBrowse);

    expect(labels).toStrictEqual([]);
  }, 1000);

  it('names the roster when it narrows the catalog', () => {
    expect.hasAssertions();
    const labels = armyUnitBrowseActiveLabels({
      ...openArmyUnitBrowse,
      sort: 'cost-desc',
      roster: 'in-army',
    });

    expect(labels).toStrictEqual(['In this army']);
  }, 1000);
});
