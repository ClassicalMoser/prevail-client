import type { Restrictions } from '@classicalmoser/prevail-rules/domain';
import {
  isRestrictionType,
  restrictionsWithFilter,
  restrictionsWithInspirationRange,
  restrictionsWithTrait,
  restrictionsWithUnitTypes,
  unitRestrictionIdsFromInput,
} from './restrictionDraft';

const rangedTraits = (): Restrictions => ({
  restrictionType: 'trait',
  inspirationRangeRestriction: 2,
  traitRestrictions: ['missile'],
});

describe('restriction drafts', () => {
  it('keeps the trait filter when the inspiration range changes', () => {
    expect.hasAssertions();
    const next = restrictionsWithInspirationRange(rangedTraits(), -1);

    expect(next).toStrictEqual({
      restrictionType: 'trait',
      inspirationRangeRestriction: -1,
      traitRestrictions: ['missile'],
    });
  }, 1000);

  it('drops traits when the filter switches to unit types', () => {
    expect.hasAssertions();
    const next = restrictionsWithFilter(rangedTraits(), 'unitType');

    expect(next).toStrictEqual({
      restrictionType: 'unitType',
      inspirationRangeRestriction: 2,
      unitRestrictions: [],
    });
  }, 1000);

  it('drops unit types when the filter switches to traits', () => {
    expect.hasAssertions();
    const current: Restrictions = {
      restrictionType: 'unitType',
      inspirationRangeRestriction: 1,
      unitRestrictions: ['00000000-0000-4000-8000-000000000001'],
    };
    const next = restrictionsWithFilter(current, 'trait');

    expect(next).toStrictEqual({
      restrictionType: 'trait',
      inspirationRangeRestriction: 1,
      traitRestrictions: [],
    });
  }, 1000);

  it('keeps the listed traits when the filter stays on traits', () => {
    expect.hasAssertions();
    const next = restrictionsWithFilter(rangedTraits(), 'trait');

    expect(next).toStrictEqual(rangedTraits());
  }, 1000);

  it('drops both filters when the filter is cleared', () => {
    expect.hasAssertions();
    const next = restrictionsWithFilter(rangedTraits(), 'none');

    expect(next).toStrictEqual({
      restrictionType: 'none',
      inspirationRangeRestriction: 2,
    });
  }, 1000);

  it('adds a trait without keeping a unit-type filter', () => {
    expect.hasAssertions();
    const current: Restrictions = {
      restrictionType: 'unitType',
      inspirationRangeRestriction: -1,
      unitRestrictions: ['00000000-0000-4000-8000-000000000001'],
    };
    const next = restrictionsWithTrait(current, 'phalanx', true);

    expect(next).toStrictEqual({
      restrictionType: 'trait',
      inspirationRangeRestriction: -1,
      traitRestrictions: ['phalanx'],
    });
  }, 1000);

  it('does not list the same trait twice', () => {
    expect.hasAssertions();
    const next = restrictionsWithTrait(rangedTraits(), 'missile', true);

    expect(next).toStrictEqual(rangedTraits());
  }, 1000);

  it('removes a trait and stays on the trait filter', () => {
    expect.hasAssertions();
    const next = restrictionsWithTrait(rangedTraits(), 'missile', false);

    expect(next).toStrictEqual({
      restrictionType: 'trait',
      inspirationRangeRestriction: 2,
      traitRestrictions: [],
    });
  }, 1000);

  it('stores unit type ids and drops traits', () => {
    expect.hasAssertions();
    const id = '00000000-0000-4000-8000-000000000001';
    const next = restrictionsWithUnitTypes(rangedTraits(), [id]);

    expect(next).toStrictEqual({
      restrictionType: 'unitType',
      inspirationRangeRestriction: 2,
      unitRestrictions: [id],
    });
  }, 1000);

  it('reads no unit type ids from a blank field', () => {
    expect.hasAssertions();
    const ids = unitRestrictionIdsFromInput('  ');

    expect(ids).toStrictEqual([]);
  }, 1000);

  it('splits and trims a comma-separated unit type field', () => {
    expect.hasAssertions();
    const ids = unitRestrictionIdsFromInput(
      ' 00000000-0000-4000-8000-000000000001, 00000000-0000-4000-8000-000000000002 ',
    );

    expect(ids).toStrictEqual([
      '00000000-0000-4000-8000-000000000001',
      '00000000-0000-4000-8000-000000000002',
    ]);
  }, 1000);

  it('recognizes the three restriction filters', () => {
    expect.hasAssertions();

    expect(isRestrictionType('none')).toBe(true);
    expect(isRestrictionType('trait')).toBe(true);
    expect(isRestrictionType('unitType')).toBe(true);
    expect(isRestrictionType('both')).toBe(false);
  }, 1000);
});
