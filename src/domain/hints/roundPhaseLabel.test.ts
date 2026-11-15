import { roundPhaseLabel } from './roundPhaseLabel';

describe('roundPhaseLabel function', () => {
  it('says the round and the phase with a pause between them', () => {
    expect.hasAssertions();
    const line = roundPhaseLabel(3, 'Issue commands');

    expect(line).toBe('Round 3, Issue commands');
  }, 1000);

  it('says only the round before a phase has begun', () => {
    expect.hasAssertions();
    const line = roundPhaseLabel(1, '—');

    expect(line).toBe('Round 1');
  }, 1000);

  it('says only the phase when the round is not known', () => {
    expect.hasAssertions();
    const line = roundPhaseLabel(undefined, 'Melee');

    expect(line).toBe('Melee');
  }, 1000);

  it('says nothing before the first snapshot', () => {
    expect.hasAssertions();
    const line = roundPhaseLabel(undefined, '—');

    expect(line).toBeUndefined();
  }, 1000);
});
