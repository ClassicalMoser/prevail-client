import { tempCommandCards } from '@classicalmoser/prevail-rules/sampleValues';
import { createEmptyGameState } from '@classicalmoser/prevail-rules/domain';
import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';
import type { SeatSelection } from '@selection/core/types/seatSelection';
import { initialIssueCommandSelection } from './initialSelection';
import { ensureIssueSelection } from './ensureIssueSelection';

type IssueOptions = Extract<
  LegalPlayerChoiceOptions,
  { choiceType: 'issueCommand' }
>;

describe('ensureIssueSelection function', () => {
  it('takes the first remaining command when several slots are the same offer', () => {
    expect.hasAssertions();
    const command = tempCommandCards[0].command;
    // The second slot is a copy of the first: the remaining slots are one offer
    // (§4.3.3), so the first is the one taken. Identity is compared, so the
    // copy cannot be mistaken for it.
    const options = {
      choiceType: 'issueCommand',
      issueCommands: {
        player: 'white',
        commands: [command, { ...command }],
      },
    } as unknown as IssueOptions; // Only issueCommands is read.
    // An empty board is enough: the test reads only the chosen command, not the
    // cells lit for it.
    const selection = ensureIssueSelection(
      options,
      initialIssueCommandSelection(),
      createEmptyGameState('mini'),
    );

    expect(selection.command).toBe(command);
  }, 1000);

  it('keeps a command that is already staged', () => {
    expect.hasAssertions();
    const command = tempCommandCards[0].command;
    // A second command that differs from the staged one, so a swap would show.
    const other = tempCommandCards[1].command;
    const options = {
      choiceType: 'issueCommand',
      issueCommands: {
        player: 'white',
        commands: [other],
      },
    } as unknown as IssueOptions; // Only issueCommands is read.
    const staged: SeatSelection = {
      kind: 'issueCommand',
      command,
      selected: [],
      lineStart: undefined,
      legalUnitCoordinates: [],
    };
    // The player's chosen command is kept even though the offer lists another
    // first.
    const selection = ensureIssueSelection(
      options,
      staged,
      createEmptyGameState('mini'),
    );

    expect(selection.command).toBe(command);
  }, 1000);
});
