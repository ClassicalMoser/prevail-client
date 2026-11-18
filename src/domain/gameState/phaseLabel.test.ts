import { phaseLabel } from './phaseSummary';

describe('phaseLabel function', () => {
  it('uses a dash when there is no game', () => {
    expect.hasAssertions();
    const label = phaseLabel();

    expect(label).toBe('—');
  }, 1000);

  it('calls the pre-phase Preparing', () => {
    expect.hasAssertions();
    const label = phaseLabel('none');

    expect(label).toBe('Preparing');
  }, 1000);

  it('names a phase and its step in words', () => {
    expect.hasAssertions();
    const label = phaseLabel({
      phase: 'playCards',
      step: 'chooseCards',
    });

    expect(label).toBe('Play cards · Choose cards');
  }, 1000);
});
