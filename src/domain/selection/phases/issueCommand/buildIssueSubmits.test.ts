import {
  getLegalUnitsToOrder,
  getPositionOfUnit,
  validatePlayerChoice,
} from '@classicalmoser/prevail-rules/domain';
import type {
  GameState,
  PlayerChoiceEvent,
  ValidationResult,
} from '@classicalmoser/prevail-rules/domain';
import type { CellClickResult } from '../../core/types/cellClickResult';

import { handleCellClick } from '../../dispatch/handleCellClick';
import { selectionForOptions } from '../../dispatch/selectionForOptions';
import { issueCommandScenario } from '../../testing/seatScenarios';
import type { SeatSelection } from '../../core/types/seatSelection';
import { ensureIssueSelection } from './ensureIssueSelection';
import { buildIssueCommandSubmit } from './buildIssueCommandSubmit';
import { buildNoOrdersSubmit } from './buildNoOrdersSubmit';

/**
 * Each case builds the event the seat would send from a real choice, and asks
 * the rules package whether it would accept it. The client's shape of the
 * orders is the rules' shape, or the server refuses it.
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
  it('builds orders for the staged unit that the rules accept', () => {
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

/**
 * Clicks each unit the rules still offer to the scenario's command, one at a
 * time, until they offer none, and returns each click's result in turn.
 */
function clickUntilFull(): {
  state: GameState;
  results: CellClickResult[];
} {
  const { state, options } = issueCommandScenario();
  let selection: SeatSelection = ensureIssueSelection(
    options,
    selectionForOptions(options),
  );
  const { command, player } = options.issueCommands;
  const results: CellClickResult[] = [];
  // The rules offer a unit at a time, given those picked so far (§4.3.2); the
  // loop stops once they offer none, or once the orders are sent.
  for (let pick = 0; pick <= command.number; pick += 1) {
    if (selection.kind !== 'issueCommands') {
      throw new Error('The draft left the issue kind');
    }
    const chosen = selection.units.map((entry) => entry.unit);
    const next = getLegalUnitsToOrder(command, player, state, chosen).next[0];
    if (next === undefined || results.at(-1)?.submit !== undefined) {
      break;
    }
    const result = handleCellClick({
      coordinate: getPositionOfUnit(state, next).coordinate,
      options,
      selection,
      state,
    });
    results.push(result);
    selection = result.selection;
  }
  return { state, results };
}

describe('handleCellClick on issue orders', () => {
  it('sends the orders on the click that fills them, and not before', () => {
    expect.hasAssertions();
    const { state, results } = clickUntilFull();
    const last = results.at(-1);

    expect([
      results.slice(0, -1).every((result) => result.submit === undefined),
      rulesVerdict(last?.submit, state),
    ]).toStrictEqual([true, { result: true }]);
  }, 1000);
});

describe('buildNoOrdersSubmit function', () => {
  it('builds orders naming nobody, which the rules accept', () => {
    expect.hasAssertions();
    const { state, options } = issueCommandScenario();
    const event = buildNoOrdersSubmit(options);

    expect([event?.allocation, rulesVerdict(event, state)]).toStrictEqual([
      { allocationType: 'units', units: [] },
      { result: true },
    ]);
  }, 1000);

  it('builds nothing when no choice is owed', () => {
    expect.hasAssertions();

    expect(buildNoOrdersSubmit(undefined)).toBeUndefined();
  }, 1000);
});
