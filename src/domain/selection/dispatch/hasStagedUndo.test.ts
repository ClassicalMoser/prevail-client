import { tempCommandCards } from '@classicalmoser/prevail-rules/sampleValues';
import type { SeatSelection } from '../core/types/seatSelection';
import { hasStagedUndo } from './hasStagedUndo';

describe('staged undo', () => {
  it('ignores the offered issue command until units are staged', () => {
    expect.hasAssertions();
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
      activeSupport: { count: 1, supportType: 'generic' },
      assignments: [],
    };

    expect(hasStagedUndo(selection)).toBe(false);
  }, 1000);
});
