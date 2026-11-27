import { validatePlayerChoice } from '@classicalmoser/prevail-rules/domain';
import type {
  GameState,
  LegalPlayerChoiceOptionsFor,
} from '@classicalmoser/prevail-rules/domain';
import { handleCellClick } from '../../dispatch/handleCellClick';
import { selectionForOptions } from '../../dispatch/selectionForOptions';
import type { CellClickResult } from '../../core/types/cellClickResult';
import type { SeatSelection } from '../../core/types/seatSelection';
import { issueLinesScenario } from '../../testing/seatScenarios';
import { openLines } from './openOrders';
import { undoIssueCommand } from './undoIssueCommand';

/**
 * A lines command is picked a line at a time, each by its two ends (§4.3.3,
 * §4.3.5), and every line goes in the one choice the rules check.
 */

// Clicks both ends of the first line the rules still offer.
function clickFirstOpenLine(
  options: LegalPlayerChoiceOptionsFor<'issueCommands'>,
  selection: SeatSelection,
  state: GameState,
): CellClickResult {
  if (selection.kind !== 'issueCommands') {
    throw new Error('The draft left the issue kind');
  }
  const line = openLines(selection, options.issueCommands.player, state)
    .next[0];
  if (line === undefined) {
    throw new Error('The rules offer no line');
  }
  const [first, second] = line.ends;
  const started = handleCellClick({
    coordinate: first.placement.coordinate,
    options,
    selection,
    state,
  });
  return handleCellClick({
    coordinate: second.placement.coordinate,
    options,
    selection: started.selection,
    state,
  });
}

describe('handleCellClick on a lines command', () => {
  it('sends every picked line once the rules offer no more, and the rules accept it', () => {
    expect.hasAssertions();
    const { state, options } = issueLinesScenario();
    let result: CellClickResult = {
      selection: selectionForOptions(options),
    };
    // One click pair per line, until the orders are sent; the card's number
    // of lines bounds the loop.
    for (
      let line = 0;
      line < options.issueCommands.command.number &&
      result.submit === undefined;
      line += 1
    ) {
      result = clickFirstOpenLine(options, result.selection, state);
    }
    const sent = result.submit;
    if (sent === undefined) {
      throw new Error('The orders were never sent');
    }

    expect([
      sent.choiceType === 'issueCommands' &&
        sent.allocation.allocationType === 'lines' &&
        sent.allocation.lines.length > 0,
      validatePlayerChoice(sent, state),
    ]).toStrictEqual([true, { result: true }]);
  }, 1000);
});

describe('undoIssueCommand function', () => {
  it("takes back a line's first end before any line", () => {
    expect.hasAssertions();
    const { state, options } = issueLinesScenario();
    const selection = selectionForOptions(options);
    if (selection.kind !== 'issueCommands') {
      throw new Error('Expected an issue draft');
    }
    const line = openLines(selection, options.issueCommands.player, state)
      .next[0];
    if (line === undefined) {
      throw new Error('The rules offer no line');
    }
    // The player clicks one end of a line, then Undo.
    const started = handleCellClick({
      coordinate: line.ends[0].placement.coordinate,
      options,
      selection,
      state,
    }).selection;
    if (started.kind !== 'issueCommands') {
      throw new Error('Expected an issue draft');
    }

    expect(undoIssueCommand(started)).toStrictEqual(selection);
  }, 1000);
});
