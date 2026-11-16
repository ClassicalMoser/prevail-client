import { validatePlayerChoice } from '@classicalmoser/prevail-rules/domain';
import type {
  GameState,
  PlayerChoiceEvent,
  ValidationResult,
} from '@classicalmoser/prevail-rules/domain';

import { handleCellClick } from '../../dispatch/handleCellClick';
import { selectionForOptions } from '../../dispatch/selectionForOptions';
import { issueCommandScenario } from '../../testing/seatScenarios';
import { buildDoneIssuingSubmit } from './buildDoneIssuingSubmit';
import { buildIssueCommandSubmit } from './buildIssueCommandSubmit';

/**
 * Each case builds the event the seat would send from a real choice, and asks
 * the rules package whether it would accept it. The client's shape of an order
 * is the rules' shape, or the server refuses it.
 */
/** What the rules say of a built event; building none is the spec's fault. */
function rulesVerdict(
  event: PlayerChoiceEvent | undefined,
  state: GameState,
): ValidationResult {
  if (event === undefined) {
    throw new Error('The seat built no event to send');
  }
  return validatePlayerChoice(event, state);
}

describe('buildIssueCommandSubmit function', () => {
  it('builds an order for the staged unit that the rules accept', () => {
    expect.hasAssertions();
    const { state, options } = issueCommandScenario();

    // Black's commander stands on E-5, so the unit there is in range.
    const staged = handleCellClick({
      coordinate: 'E-5',
      options,
      selection: selectionForOptions(options),
      state,
    }).selection;
    const event = buildIssueCommandSubmit(options, staged);

    expect(rulesVerdict(event, state)).toStrictEqual({ result: true });
  }, 1000);

  it('builds nothing while no unit is staged', () => {
    expect.hasAssertions();
    const { options } = issueCommandScenario();

    expect(
      buildIssueCommandSubmit(options, selectionForOptions(options)),
    ).toBeUndefined();
  }, 1000);
});

describe('buildDoneIssuingSubmit function', () => {
  it('builds a stop, an issueCommand with no order, that the rules accept', () => {
    expect.hasAssertions();
    const { state, options } = issueCommandScenario();
    const event = buildDoneIssuingSubmit(options);

    expect([event?.order, rulesVerdict(event, state)]).toStrictEqual([
      null,
      { result: true },
    ]);
  }, 1000);

  it('builds nothing when no choice is owed', () => {
    expect.hasAssertions();

    expect(buildDoneIssuingSubmit(undefined)).toBeUndefined();
  }, 1000);
});
