import {
  tempCommandCards,
  tempUnits,
} from '@classicalmoser/prevail-rules/sampleValues';
import {
  commandCardFaceDetail,
  unitCardFaceDetail,
  unitRosterFaceDetail,
} from './cardFaceDetail';

describe('commandCardFaceDetail, unitCardFaceDetail and unitRosterFaceDetail functions', () => {
  it('names a command card initiative and cost', () => {
    expect.hasAssertions();
    const card = { ...tempCommandCards[0], initiative: 3, cost: 4 };
    const detail = commandCardFaceDetail(card);

    expect(detail).toBe('Initiative 3 · 4 cost');
  }, 1000);

  it('names a unit card cost and morale', () => {
    expect.hasAssertions();
    const unit = { ...tempUnits[0], cost: 7, morale: 2 };
    const detail = unitCardFaceDetail(unit);

    expect(detail).toBe('7 cost · morale 2');
  }, 1000);

  it('adds the copy count for a unit already in an army', () => {
    expect.hasAssertions();
    const unit = { ...tempUnits[0], cost: 7, morale: 2 };
    const detail = unitRosterFaceDetail(unit, 3);

    expect(detail).toBe('7 cost · morale 2 · ×3');
  }, 1000);
});
