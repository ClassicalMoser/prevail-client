import {
  routDiscardCardIds,
  routDiscardScenario,
} from '../../testing/seatScenarios';
import { initialRoutSelection } from './initialSelection';
import { toggleRoutDiscardCard } from './toggleRoutDiscardCard';

/**
 * White's unit routed and its Morale is 2, so white owes two cards from a hand
 * of five (§9.3.2).
 */
describe('toggleRoutDiscardCard function', () => {
  it('stages the first card picked and sends nothing while more are owed', () => {
    expect.hasAssertions();
    const { state, options } = routDiscardScenario();
    const { first } = routDiscardCardIds(options);

    const result = toggleRoutDiscardCard(
      options,
      initialRoutSelection(),
      first,
      state,
    );

    expect(result).toStrictEqual({
      selection: { kind: 'routDiscard', selectedCardIds: [first] },
    });
  }, 1000);

  it('sends the discard of both cards once the second is picked', () => {
    expect.hasAssertions();
    const { state, options } = routDiscardScenario();
    const { first, second } = routDiscardCardIds(options);
    const afterFirst = toggleRoutDiscardCard(
      options,
      initialRoutSelection(),
      first,
      state,
    );

    const result = toggleRoutDiscardCard(
      options,
      afterFirst.selection,
      second,
      state,
    );

    expect(result.submit).toMatchObject({
      eventType: 'playerChoice',
      choiceType: 'chooseRoutDiscard',
      player: 'white',
      cards: [{ id: first }, { id: second }],
    });
  }, 1000);

  it('takes a picked card back when it is picked again', () => {
    expect.hasAssertions();
    const { state, options } = routDiscardScenario();
    const { first } = routDiscardCardIds(options);
    const afterFirst = toggleRoutDiscardCard(
      options,
      initialRoutSelection(),
      first,
      state,
    );

    const result = toggleRoutDiscardCard(
      options,
      afterFirst.selection,
      first,
      state,
    );

    expect(result).toStrictEqual({
      selection: { kind: 'routDiscard', selectedCardIds: [] },
    });
  }, 1000);

  it('ignores a card that is not in the hand the rules listed', () => {
    expect.hasAssertions();
    const { state, options } = routDiscardScenario();

    const result = toggleRoutDiscardCard(
      options,
      initialRoutSelection(),
      'not-a-card-in-hand',
      state,
    );

    expect(result).toStrictEqual({ selection: initialRoutSelection() });
  }, 1000);
});
