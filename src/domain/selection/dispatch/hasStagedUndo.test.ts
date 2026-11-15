import { tempCommandCards } from '@classicalmoser/prevail-rules/sampleValues';
import type { SeatSelection } from '../core/types/seatSelection';
import { hasStagedUndo } from './hasStagedUndo';

describe('hasStagedUndo function', () => {
  it('ignores the offered issue command until units are staged', () => {
    expect.hasAssertions();
    // The first sample command stands in for any offered order: only that a
    // command is chosen, with no unit picked, matters here.
    const selection: SeatSelection = {
      kind: 'issueCommand',
      command: tempCommandCards[0].command,
      selected: [],
      lineStart: undefined,
      legalUnitCoordinates: [],
    };

    expect(hasStagedUndo(selection)).toBe(false);
  }, 1000);

  it('ignores the default support category until a unit is assigned', () => {
    expect.hasAssertions();
    const selection: SeatSelection = {
      kind: 'assignUnitSupport',
      // A generic place of one is the default category a fresh draft starts on;
      // no unit is in it, so Undo has nothing to take back.
      activeSupport: { count: 1, supportType: 'generic' },
      assignments: [],
    };

    expect(hasStagedUndo(selection)).toBe(false);
  }, 1000);
});
