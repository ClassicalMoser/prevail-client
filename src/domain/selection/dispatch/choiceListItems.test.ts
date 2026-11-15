import { choiceListItems } from './choiceListItems';
import {
  chooseCardScenario,
  commitToMovementScenario,
  moveCommanderScenario,
} from '../testing/seatScenarios';

describe('choiceListItems function', () => {
  it('offers no buttons when no choice is owed to the seat', () => {
    expect.hasAssertions();

    expect(choiceListItems(undefined)).toStrictEqual([]);
  }, 1000);

  it('offers a button for each card the player may play, worded by the card name', () => {
    expect.hasAssertions();
    const { options } = chooseCardScenario();

    const items = choiceListItems(options);

    // Both hands hold three cards and the rules list each, so six.
    expect(items).toHaveLength(6);
    expect(items.map((item) => item.event.choiceType)).toStrictEqual(
      Array.from({ length: 6 }, () => 'chooseCard'),
    );
  }, 1000);

  it('offers each committable card and a decline for a commitment', () => {
    expect.hasAssertions();
    const { state, options } = commitToMovementScenario();

    const items = choiceListItems(options, state);

    expect(items.map((item) => item.label)).toStrictEqual([
      'Swift',
      'Supple',
      "Don't commit",
    ]);
  }, 1000);

  it('offers no buttons for a choice made on the board', () => {
    expect.hasAssertions();
    const { state, options } = moveCommanderScenario();

    expect(choiceListItems(options, state)).toStrictEqual([]);
  }, 1000);
});
