import { tempCommandCards } from '@classicalmoser/prevail-rules/sampleValues';
import type { LegalPlayerChoiceOptionsFor } from '@classicalmoser/prevail-rules/domain';
import { createUnitWithPlacement } from '@classicalmoser/prevail-rules/testing';
import type { SeatSelection } from '../../core/types/seatSelection';
import { ensureIssueSelection } from './ensureIssueSelection';

type IssueOptions = LegalPlayerChoiceOptionsFor<'issueCommands'>;

// White owes the orders of its card's command.
const command = tempCommandCards[0].command;
const options = {
  choiceType: 'issueCommands',
  issueCommands: { player: 'white', command },
} as unknown as IssueOptions; // Only issueCommands is read.

describe('ensureIssueSelection function', () => {
  it("puts the card's command, with nothing picked, in place of another kind of draft", () => {
    expect.hasAssertions();

    expect(ensureIssueSelection(options, { kind: 'idle' })).toStrictEqual({
      kind: 'issueCommands',
      command,
      units: [],
      lines: [],
      lineStart: undefined,
    });
  }, 1000);

  it('keeps the picks of an issue draft', () => {
    expect.hasAssertions();
    // One unit already picked, so a fresh draft would show.
    const staged: SeatSelection = {
      kind: 'issueCommands',
      command,
      units: [createUnitWithPlacement()],
      lines: [],
      lineStart: undefined,
    };

    expect(ensureIssueSelection(options, staged)).toBe(staged);
  }, 1000);
});
