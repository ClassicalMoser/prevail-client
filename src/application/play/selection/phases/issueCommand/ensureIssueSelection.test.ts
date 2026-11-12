import { tempCommandCards } from '@classicalmoser/prevail-rules/sampleValues';
import { createEmptyGameState } from '@classicalmoser/prevail-rules/domain';
import type { LegalPlayerChoiceOptions } from '@classicalmoser/prevail-rules/domain';
import type { SeatSelection } from '@application/play/selection/core/types';
import { initialIssueCommandSelection } from './initialSelection';
import { ensureIssueSelection } from './ensureIssueSelection';

type IssueOptions = Extract<
  LegalPlayerChoiceOptions,
  { choiceType: 'issueCommand' }
>;

describe('offered issue command', () => {
  it('takes the first remaining command when several slots are the same offer', () => {
    expect.hasAssertions();
    const command = tempCommandCards[0].command;
    const options = {
      choiceType: 'issueCommand',
      issueCommands: {
        player: 'white',
        commands: [command, { ...command }],
      },
    } as unknown as IssueOptions; // Only issueCommands is read.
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
    const selection = ensureIssueSelection(
      options,
      staged,
      createEmptyGameState('mini'),
    );

    expect(selection.command).toBe(command);
  }, 1000);
});
