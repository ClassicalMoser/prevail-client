import { phaseLabel } from './phaseSummary';
import type { PhaseSummary } from './phaseSummary';

describe('phaseLabel function', () => {
  it('uses a dash when there is no summary', () => {
    expect.hasAssertions();
    const label = phaseLabel();

    expect(label).toBe('—');
  }, 1000);

  it('calls the pre-phase Preparing', () => {
    expect.hasAssertions();
    const summary: PhaseSummary = { kind: 'none' };
    const label = phaseLabel(summary);

    expect(label).toBe('Preparing');
  }, 1000);

  it('names a known phase and step in words', () => {
    expect.hasAssertions();
    // TODO(wrong): `chooseCard` is not a step of the rules package (it is
    // `chooseCards`), so this case checks a table entry that no state reaches.
    const summary: PhaseSummary = {
      kind: 'phase',
      phase: 'playCards',
      step: 'chooseCard',
    };
    const label = phaseLabel(summary);

    expect(label).toBe('Play cards · Choose card');
  }, 1000);
});
